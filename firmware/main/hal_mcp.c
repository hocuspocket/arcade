/* The expander button pad, an MCP23017 or a PCF8575 (menuconfig
   HOCUS_PAD_CHIP). The expander sits on the board's I2C bus with the codec;
   every pin is an input with a pull-up, and a button pulls its pin to
   ground. A task on core 0 reads both ports every few milliseconds,
   so the console loop on core 1 never waits on I2C; it only reads the last
   mask. A failed read drops the mask at once, so a pad pulled out cannot
   leave a button down, and the task looks for the expander again once a
   second, so it can be plugged in after boot. */
#include "sdkconfig.h"
#include "hal_mcp.h"

#if CONFIG_HOCUS_MCP23017_PAD
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "console.h"
#include "pins.h"
#include "hal_i2c.h"

static const char *TAG = "input";

/* 100 kHz is plenty for ten buttons a hundred times a second (a read is
   about 0.4 ms, on core 0). With 5 ms the IDF driver times out transactions
   the expander answers, so every one gets 20. */
#define MCP_HZ        100000
#define MCP_TIMEOUT   20         /* ms a transaction may take */
#define PROBE_TIMEOUT 20
#define REG_IODIRA    0x00       /* IODIRA, IODIRB, IPOLA, IPOLB follow in sequential mode */
#define REG_GPINTENA  0x04       /* GPINTENA/B, DEFVALA/B, INTCONA/B, IOCON follow */
#define REG_GPPUA     0x0C       /* GPPUA, GPPUB */
#define REG_GPIOA     0x12       /* GPIOA, GPIOB */

/* The expander bit of each console button, in BTN_ order. */
static const int8_t MCP_PINS[BTN_COUNT] = {
    MCP_PIN_UP, MCP_PIN_DOWN, MCP_PIN_LEFT, MCP_PIN_RIGHT,
    MCP_PIN_A, MCP_PIN_B, MCP_PIN_C, MCP_PIN_START, MCP_PIN_SELECT, MCP_PIN_D,
};

static i2c_master_bus_handle_t bus;
static i2c_master_dev_handle_t dev;
static volatile uint16_t mcp_mask;
static volatile int mcp_present;
static volatile uint8_t home_ev;

#if CONFIG_HOCUS_PAD_CHIP_PCF8575
#define CHIP "PCF8575"
#else
#define CHIP "MCP23017"
#endif

/* Every pin an input, no inversion, every pull-up on. Then the interrupt,
   for waking from deep sleep (hal_power.c): every wired button compared
   against high (INTCON set, DEFVAL 0xFF), so INT is low while any of them
   is down, and MIRROR set in IOCON so ITA and ITB both carry all sixteen
   pins and either can be the wire. INT is push-pull and active low, the
   defaults. IOCON keeps BANK and SEQOP clear: the registers stay paired
   and the reads stay sequential. */
static int mcp_setup(void)
{
#if CONFIG_HOCUS_PAD_CHIP_PCF8575
    /* No registers: the two bytes written are the two ports, P00 to P07 then
       P10 to P17. All high makes every pin an input with its weak pull-up,
       and arms INT, which goes low on any change until the next read. */
    const uint8_t high[] = { 0xFF, 0xFF };
    return i2c_master_transmit(dev, high, sizeof high, MCP_TIMEOUT) == ESP_OK;
#else
    const uint8_t dir[] = { REG_IODIRA, 0xFF, 0xFF, 0x00, 0x00 };
    const uint8_t pu[] = { REG_GPPUA, 0xFF, 0xFF };
    uint16_t wired = 0;
    for (int b = 0; b < BTN_COUNT; b++) if (MCP_PINS[b] >= 0) wired |= (uint16_t)(1u << MCP_PINS[b]);
#if MCP_PIN_HOME >= 0
    wired |= (uint16_t)(1u << MCP_PIN_HOME);
#endif
    const uint8_t irq[] = {
        REG_GPINTENA,
        (uint8_t)wired, (uint8_t)(wired >> 8),    /* GPINTENA, GPINTENB */
        0xFF, 0xFF,                               /* DEFVALA, DEFVALB */
        (uint8_t)wired, (uint8_t)(wired >> 8),    /* INTCONA, INTCONB */
        0x40,                                     /* IOCON: MIRROR */
    };
    return i2c_master_transmit(dev, dir, sizeof dir, MCP_TIMEOUT) == ESP_OK
        && i2c_master_transmit(dev, pu, sizeof pu, MCP_TIMEOUT) == ESP_OK
        && i2c_master_transmit(dev, irq, sizeof irq, MCP_TIMEOUT) == ESP_OK;
#endif
}

/* Both ports, port A (P0) in the low byte. */
static int mcp_read(uint8_t port[2])
{
#if CONFIG_HOCUS_PAD_CHIP_PCF8575
    return i2c_master_receive(dev, port, 2, MCP_TIMEOUT) == ESP_OK;
#else
    const uint8_t reg = REG_GPIOA;
    return i2c_master_transmit_receive(dev, &reg, 1, port, 2, MCP_TIMEOUT) == ESP_OK;
#endif
}

/* The driver logs an error for every probe nobody answers; looking for the
   expander once a second would fill the log with them. */
static esp_err_t quiet_probe(uint16_t addr)
{
    esp_log_level_set("i2c.master", ESP_LOG_NONE);
    esp_err_t e = i2c_master_probe(bus, addr, PROBE_TIMEOUT);
    esp_log_level_set("i2c.master", ESP_LOG_INFO);
    return e;
}

/* Once, when the expander is not where it is expected: every address that
   answers, so a board with its address pads set otherwise says where it is. */
static void scan(void)
{
    char list[128];
    int n = 0;
    list[0] = 0;
    for (uint16_t a = 0x08; a < 0x78; a++)
        if (quiet_probe(a) == ESP_OK && n < (int)sizeof list - 6) n += snprintf(list + n, sizeof list - n, " 0x%02x", a);
    ESP_LOGW(TAG, "I2C bus scan, these answer:%s", n ? list : " none");
}

static void mcp_task(void *arg)
{
    TickType_t poll = pdMS_TO_TICKS(4);
    if (poll == 0) poll = 1;                     /* at the default 100 Hz FreeRTOS tick: every 10 ms */
    int present = 0, warned = 0, scanned = 0;
    for (;;) {
        if (!present) {
            if (quiet_probe(CONFIG_HOCUS_MCP23017_ADDR) == ESP_OK && mcp_setup()) {
                present = 1;
                mcp_present = 1;
                warned = 0;
                ESP_LOGI(TAG, CHIP " at 0x%02x found: the button pad is on", CONFIG_HOCUS_MCP23017_ADDR);
            } else {
                if (!warned) {
                    ESP_LOGW(TAG, CHIP " at 0x%02x not answering, looking again once a second", CONFIG_HOCUS_MCP23017_ADDR);
                    if (!scanned) { scanned = 1; scan(); }
                }
                warned = 1;
                vTaskDelay(pdMS_TO_TICKS(1000));
                continue;
            }
        }
        uint8_t port[2];
        if (!mcp_read(port)) {
            mcp_mask = 0;
            present = 0;
            mcp_present = 0;
            ESP_LOGW(TAG, CHIP " stopped answering: the button pad is off");
            continue;
        }
        uint16_t low = (uint16_t)~(port[0] | (port[1] << 8));   /* a press reads low */
        uint16_t m = 0;
        for (int b = 0; b < BTN_COUNT; b++)
            if (MCP_PINS[b] >= 0 && (low & (1u << MCP_PINS[b]))) m |= BTN_BIT(b);
        mcp_mask = m;
        /* Home is an event, as Esc is on the keyboard: once per press. */
        static int home_was;
#if MCP_PIN_HOME >= 0
        int home = (low & (1u << MCP_PIN_HOME)) != 0;
#else
        int home = 0;
#endif
        if (home && !home_was) home_ev = 1;
        home_was = home;
        vTaskDelay(poll);
    }
}

void hal_mcp_init(void)
{
    bus = hal_i2c_bus();
    if (!bus) { ESP_LOGW(TAG, "no I2C bus: no " CHIP " button pad"); return; }
    i2c_device_config_t cfg = {
        .dev_addr_length = I2C_ADDR_BIT_LEN_7,
        .device_address = CONFIG_HOCUS_MCP23017_ADDR,
        .scl_speed_hz = MCP_HZ,
    };
    if (i2c_master_bus_add_device(bus, &cfg, &dev) != ESP_OK) {
        ESP_LOGW(TAG, CHIP ": could not add the device to the I2C bus");
        return;
    }
    xTaskCreatePinnedToCore(mcp_task, "mcppad", 3072, NULL, 2, NULL, 0);
}

uint16_t hal_mcp_buttons(void) { return mcp_mask; }
int hal_mcp_present(void) { return mcp_present; }
int hal_mcp_take_home(void) { int e = home_ev; home_ev = 0; return e; }

#else
void hal_mcp_init(void) {}
uint16_t hal_mcp_buttons(void) { return 0; }
int hal_mcp_present(void) { return 0; }
int hal_mcp_take_home(void) { return 0; }
#endif
