/* Hocus Pocket Arcade: the console's firmware.

   Boot, banner, the devkit LED, then the console loop: a 60 Hz tick from
   esp_timer, the test cartridge's update once per tick and its draw once per
   frame, the frame pushed to the display, and the numbers the roadmap asks
   for printed once a second over the USB serial console. */
#include <stdio.h>
#include <inttypes.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"
#include "esp_chip_info.h"
#include "esp_flash.h"
#include "esp_heap_caps.h"
#include "esp_mac.h"
#include "esp_random.h"
#include "esp_timer.h"
#include "esp_log.h"
#include "led_strip.h"
#include "console.h"
#include "cart.h"
#include "shell.h"
#include "testcart.h"
#include "paper_storm.h"
#include "mileage.h"
#include "ledger_on_sea.h"
#include "final_demand.h"
#include "goal_seek.h"
#include "shoebox.h"
#include "tax_patrol.h"
#include "red_tape.h"
#include "pins.h"
#include "hal_video.h"
#include "hal_audio.h"
#include "hal_sd.h"
#include "hal_input.h"
#include "hal_kbd.h"
#include "hal_save.h"
#include "hal_power.h"
#include "hal_batt.h"
#include "batt_ui.h"
#include "snd.h"

static const char *TAG = "hocus";

#define TICK_US     16667           /* 60 Hz, the console's only clock */
#define SLEEP_HOLD_US (3 * 1000 * 1000)   /* Select held alone this long: sleep */
#define MAX_CATCHUP 4               /* ticks run for one late frame before time is dropped */

/* The slots, in the emulator's order: Final Demand (05, since 2026-12-03, its
   banks on the SD card), Shoebox (06), Ledger-on-Sea (07) and Goal Seek
   (08, back on both since 2026-12-03, when the limit of six went). SHELL_SLOTS
   in console/shell.h is how many the menu can hold. The console test has no
   slot of its own; a build with HOCUS_TEST_CART set (menuconfig, Hocus Pocket
   console) puts it in slot 01 in place of Red Tape, for bringing up a
   board. */
static const cart_t *const SLOTS[] = {
#if CONFIG_HOCUS_TEST_CART
    &TESTCART,
#else
    &RED_TAPE_CART,
#endif
    &PAPER_STORM_CART, &MILEAGE_CART, &TAX_PATROL_CART, &FINAL_DEMAND_CART, &SHOEBOX_CART,
    &LEDGER_ON_SEA_CART, &GOAL_SEEK_CART,
};
#define NSLOTS (sizeof(SLOTS) / sizeof(SLOTS[0]))

static led_strip_handle_t leds[2];
static TaskHandle_t loop_task;
static volatile uint32_t ticks_due;
static uint8_t *framebuffer;
static con_t con;

void *con_alloc_big(size_t bytes)
{
    void *p = heap_caps_malloc(bytes, MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
    if (!p) { ESP_LOGE(TAG, "no PSRAM for a %u byte surface", (unsigned)bytes); abort(); }
    return p;
}

/* con_parallel: part 0 on a helper task on core 0, part 1 here on core 1.
   Semaphores, not task notifications: the loop task's notifications are the
   tick. Below the present task (5) and the music reader (4), so a paint never
   holds up the screen or the stream; the helper is made on first use. */
static void (*par_fn)(void *arg, int part);
static void *par_arg;
static SemaphoreHandle_t par_go, par_done;
static volatile unsigned par_spare;
static void par_task(void *unused)
{
    (void)unused;
    for (;;) {
        xSemaphoreTake(par_go, portMAX_DELAY);
        par_fn(par_arg, 0);
        par_spare = uxTaskGetStackHighWaterMark(NULL);
        xSemaphoreGive(par_done);
    }
}
void con_parallel(void (*fn)(void *arg, int part), void *arg)
{
    if (!par_go) {
        par_go = xSemaphoreCreateBinary();
        par_done = xSemaphoreCreateBinary();
        if (!par_go || !par_done ||
            xTaskCreatePinnedToCore(par_task, "parallel", 2048, NULL, 3, NULL, 0) != pdPASS) {
            ESP_LOGE(TAG, "no helper task for con_parallel");
            abort();
        }
    }
    par_fn = fn;
    par_arg = arg;
    xSemaphoreGive(par_go);
    fn(arg, 1);
    xSemaphoreTake(par_done, portMAX_DELAY);
    static int told;
    if (!told) { told = 1; printf("parallel: %u bytes of the helper's stack never used\n", par_spare); }
}

static led_strip_handle_t led_init(int gpio)
{
    if (gpio < 0) return NULL;
    led_strip_config_t strip = {
        .strip_gpio_num = gpio,
        .max_leds = 1,
        .led_model = LED_MODEL_WS2812,
        .color_component_format = LED_STRIP_COLOR_COMPONENT_FMT_GRB,
        .flags.invert_out = false,
    };
    led_strip_rmt_config_t rmt = {
        .clk_src = RMT_CLK_SRC_DEFAULT,
        .resolution_hz = 10 * 1000 * 1000,
        .flags.with_dma = false,
    };
    led_strip_handle_t h = NULL;
    if (led_strip_new_rmt_device(&strip, &rmt, &h) != ESP_OK) {
        ESP_LOGW(TAG, "no LED strip on GPIO %d", gpio);
        return NULL;
    }
    return h;
}

static void led_set(int on)
{
#if !CONFIG_HOCUS_LED_HEARTBEAT
    on = 0;                       /* menuconfig: the LED stays dark */
#endif
    for (int i = 0; i < 2; i++) {
        if (!leds[i]) continue;
        if (on) led_strip_set_pixel(leds[i], 0, 8, 40, 20);   /* a dim mint, the console's own colour */
        else led_strip_clear(leds[i]);
        led_strip_refresh(leds[i]);
    }
}

static void load_save(const char *id, uint8_t *blob)
{
    /* The shell calls this just before a cartridge's init, which makes it
       the place to give the generator a start no two sessions share. A
       cartridge that seeds for itself is unaffected; the two that came
       from Math.random would otherwise draw the same numbers every time. */
    con_seed(&con, esp_random());
    int found = hal_save_read(id, blob);
    printf("save: %s blob for \"%s\" in NVS\n", found ? "found a" : "no", id);
}

/* The frame as the console drew it, over the serial port: the palette as
   RGB565 in hex, then the 76,800 indices in base64. tools/board-shot.py turns
   it into a PNG. A second or so of printing; the game waits. */
static void print_frame(void)
{
    static const char B64[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    char line[81];
    printf("SHOT BEGIN %d %d\nP ", CON_W, CON_H);
    for (int i = 0; i < 256; i++) printf("%04x", con.pal[i]);
    printf("\n");
    for (int i = 0; i < CON_PIXELS; i += 60) {
        int n = 0;
        for (int k = i; k < i + 60; k += 3) {
            uint32_t v = ((uint32_t)con.fb[k] << 16) | ((uint32_t)con.fb[k + 1] << 8) | con.fb[k + 2];
            line[n++] = B64[v >> 18]; line[n++] = B64[(v >> 12) & 63]; line[n++] = B64[(v >> 6) & 63]; line[n++] = B64[v & 63];
        }
        line[n] = 0;
        printf("%s\n", line);
        /* The USB port drops what the computer has not taken in time, so
           the frame goes out no faster than it can be read. */
        if ((i / 60) % 4 == 3) { fflush(stdout); vTaskDelay(pdMS_TO_TICKS(20)); }
    }
    printf("SHOT END\n");
}

static void on_tick(void *arg)
{
    ticks_due++;
    if (loop_task) xTaskNotifyGive(loop_task);
}

static void console_loop(void *arg)
{
    uint32_t ticks_done = 0, frames = 0, ticks_sec = 0, frames_sec = 0;
    uint32_t push_max = 0, present_max = 0, draw_max = 0, update_max = 0, strips_sec = 0;
    int64_t sec_start = esp_timer_get_time();
    int last_mode = -1, save_pending = 0, seconds = 0;
    int64_t last_save = 0;
    shell_stats_t st = {0};
#if CONFIG_HOCUS_SLEEP
    int64_t last_input = esp_timer_get_time(), select_since = 0;
    int standby = 0, standby_armed = 0, standby_muted = 0, swallow = 0;
    /* Woken from deep sleep by a charger: straight into standby, the boot
       screen waiting behind it. */
    if (hal_power_charge_wake()) {
        standby = 1;
        standby_muted = snd_muted();
        snd_set_muted(1);
        hal_batt_quiet(3000);
        batt_ui_standby();
    }
#endif
    for (;;) {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        uint32_t due = ticks_due - ticks_done;
        if (due == 0) continue;
        if (due > MAX_CATCHUP) { ticks_done = ticks_due - MAX_CATCHUP; due = MAX_CATCHUP; }
        /* One physical read per frame, applied to every tick of a catch-up
           burst: two reads microseconds apart would defeat the debounce. */
        uint16_t held = hal_input_read();
        if (hal_input_take_home()) shell_request_home();
        if (hal_input_take_mute()) snd_set_muted(!snd_muted());
        if (hal_input_take_shot()) print_frame();
#if CONFIG_HOCUS_SLEEP
        /* Sleep: from the menu's Select, Select held alone, or no button for
           HOCUS_SLEEP_IDLE_MIN minutes. Anything pending is saved first. On the
           battery that is deep sleep. Plugged in it is standby: the game
           stops where it is, the screen shows the charge, a button brings
           the game back; unplugged or charged there, it is deep sleep. */
        {
            int64_t now = esp_timer_get_time();
            const char *why = NULL;
            if (standby) {
                if (!held) standby_armed = 1;
                if (held && standby_armed) {
                    standby = 0;
                    swallow = 1;
                    batt_ui_clear();
                    snd_set_muted(standby_muted);
                    hal_batt_quiet(3000);
                    last_input = now;
                    printf("power: out of standby\n");
                } else {
                    if (!hal_batt_plugged()) why = "unplugged in standby";
                    else if (hal_batt_full()) why = "charged";
                    if (why) hal_power_sleep(why);
                    batt_ui_standby();
                    hal_video_present(con.fb, con.pal, 0);
                    ticks_done = ticks_due;
                    continue;
                }
            }
            if (swallow) { if (held) held = 0; else swallow = 0; }
            if (held) last_input = now;
            if (held == BTN_BIT(BTN_SELECT)) { if (!select_since) select_since = now; }
            else select_since = 0;
            if (shell_take_sleep()) why = "the menu";
            else if (select_since && now - select_since >= SLEEP_HOLD_US) why = "Select held";
            else if (CONFIG_HOCUS_SLEEP_IDLE_MIN > 0 && now - last_input >= (int64_t)CONFIG_HOCUS_SLEEP_IDLE_MIN * 60 * 1000000)
                why = "no button pressed";
            if (why) {
                if ((save_pending || con.save_dirty) && shell_save_id()) hal_save_write(shell_save_id(), con.save);
                save_pending = 0;
                con.save_dirty = 0;
                if (hal_batt_present() && hal_batt_plugged() && !hal_batt_full()) {
                    printf("power: standby (%s), %d mV %d%%\n", why, hal_batt_mv(), hal_batt_pct());
                    standby = 1;
                    standby_armed = 0;
                    select_since = 0;
                    standby_muted = snd_muted();
                    snd_set_muted(1);
                    hal_batt_quiet(3000);
                    batt_ui_clear();
                    batt_ui_standby();
                    hal_video_present(con.fb, con.pal, 0);
                    ticks_done = ticks_due;
                    continue;
                }
                led_set(0);
                hal_power_sleep(why);
            }
        }
#endif
#if CONFIG_HOCUS_BATTERY
        /* The cut-off: save, say why for two seconds, sleep before the
           regulator lets the rail sag. */
        if (hal_batt_empty()) {
            printf("power: battery empty, %d mV\n", hal_batt_mv());
            if ((save_pending || con.save_dirty) && shell_save_id()) hal_save_write(shell_save_id(), con.save);
            snd_set_muted(1);
            batt_ui_clear();
            batt_ui_empty();
            hal_video_present(con.fb, con.pal, 0);
            led_set(0);
            vTaskDelay(pdMS_TO_TICKS(2000));
            hal_power_sleep("battery empty");
        }
        batt_ui_frame(frames);
#endif
        while (due--) {
            con_input_sample(&con, held);
            int64_t u0 = esp_timer_get_time();
            shell_update(&con);
            uint32_t update_us = (uint32_t)(esp_timer_get_time() - u0);
            if (update_us > update_max) update_max = update_us;
            ticks_done++;
            ticks_sec++;
        }
        if (shell_mode() != last_mode) {
            static const char *const NAMES[] = { "boot", "menu", "how to play", "game" };
            const cart_t *g = shell_running();
            last_mode = shell_mode();
            if (g) printf("shell: running \"%s\", save blob boot %u\n", g->id,
                          (unsigned)(con.save[4] | (con.save[5] << 8) | (con.save[6] << 16) | (con.save[7] << 24)));
            else printf("shell: %s\n", NAMES[last_mode]);
        }
        int64_t d0 = esp_timer_get_time();
        shell_draw(&con);
        uint32_t draw_us = (uint32_t)(esp_timer_get_time() - d0);
        hal_video_present(con.fb, con.pal, con.pal_dirty);
        con.pal_dirty = 0;
        /* A commit is written under the id whose blob this is, at most once
           a second while the cartridge runs and at once when it has gone
           home: an NVS write stalls both cores for a few milliseconds, and
           a page erase every sixty or so versions for tens. */
        if (con.save_dirty) { con.save_dirty = 0; save_pending = 1; }
        if (save_pending && shell_save_id() &&
            (!shell_running() || esp_timer_get_time() - last_save >= 1000000)) {
            hal_save_write(shell_save_id(), con.save);
            save_pending = 0;
            last_save = esp_timer_get_time();
        }
        frames++;
        frames_sec++;
        uint32_t push_us = hal_video_last_us();
        if (push_us > push_max) push_max = push_us;
        if (draw_us > draw_max) draw_max = draw_us;
        const uint32_t strips_now = hal_video_strips_since();
        strips_sec += strips_now;
        if (hal_video_loop_us() > present_max) present_max = hal_video_loop_us();
        st.push_us = (int)push_us;
        st.draw_us = (int)draw_us;
        st.strips = (int)strips_now;
        st.strips_of = hal_video_strips();

        int64_t now = esp_timer_get_time();
        if (now - sec_start >= 1000000) {
            /* Normalised to the window's real length: a frame can overrun the
               second, and a raw count would then read 62 for a 60 Hz tick. */
            uint32_t window_us = (uint32_t)(now - sec_start);
            st.fps = (int)((frames_sec * 1000000ull + window_us / 2) / window_us);
            st.tps = (int)((ticks_sec * 1000000ull + window_us / 2) / window_us);
            st.free_kb = (int)(heap_caps_get_free_size(MALLOC_CAP_INTERNAL) / 1024);
            led_set(frames & 1);
            if (++seconds % 10 == 0) hal_kbd_report();
            printf("tick %" PRIu32 " frame %" PRIu32 ": %d tps %d fps, update %" PRIu32 " us max, draw %" PRIu32 " us max, push %" PRIu32 " us max, %" PRIu32 " strips of %" PRIu32 ", held %03x, free %d KB internal, battery %d mV %d%%%s, present %" PRIu32 " us max\n",
                   con.tick, frames, st.tps, st.fps, update_max, draw_max, push_max, strips_sec, frames_sec * (uint32_t)hal_video_strips(), con.held, st.free_kb,
                   hal_batt_mv(), hal_batt_pct(), hal_batt_plugged() ? (hal_batt_full() ? " full" : " plugged") : "", present_max);
            ticks_sec = 0; frames_sec = 0; push_max = 0; present_max = 0; draw_max = 0; update_max = 0; strips_sec = 0;
            sec_start = now;
        }
        shell_set_stats(&st);
    }
}

void app_main(void)
{
    hal_input_serial_init();
    hal_power_boot();
    esp_chip_info_t chip;
    esp_chip_info(&chip);
    uint32_t flash = 0;
    esp_flash_get_size(NULL, &flash);
    uint8_t mac[6] = {0};
    esp_read_mac(mac, ESP_MAC_WIFI_STA);

    printf("\nHOCUS POCKET ARCADE console firmware\n");
    printf("chip: ESP32-S3 rev %d, %d core(s), flash %" PRIu32 " MB, PSRAM %u KB free of %u KB\n",
           chip.revision, chip.cores, flash / (1024 * 1024),
           (unsigned)(heap_caps_get_free_size(MALLOC_CAP_SPIRAM) / 1024),
           (unsigned)(heap_caps_get_total_size(MALLOC_CAP_SPIRAM) / 1024));
    printf("mac: %02x:%02x:%02x:%02x:%02x:%02x\n", mac[0], mac[1], mac[2], mac[3], mac[4], mac[5]);
    printf("board: %s\n", HOCUS_BOARD_NAME);
    printf("led: WS2812 on GPIO %d and GPIO %d (-1: none), blinking mint once a second on whichever the board has (unless HOCUS_LED_HEARTBEAT is off)\n", PIN_LED_A, PIN_LED_B);

    leds[0] = led_init(PIN_LED_A);
    leds[1] = led_init(PIN_LED_B);
    led_set(1);

    /* The framebuffer lives in internal RAM: 76.8 KB, read 60 times a second
       by the present and written by every blit. */
    framebuffer = heap_caps_malloc(CON_PIXELS, MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT);
    if (!framebuffer) { ESP_LOGE(TAG, "no internal RAM for the framebuffer"); abort(); }
    con_init(&con, framebuffer);
    hal_save_init();
    shell_init(&con, SLOTS, NSLOTS, load_save);
    shell_autostart(HOCUS_AUTOSTART_SLOT, HOCUS_AUTOSTART_TICKS);

    hal_input_init();
    hal_video_init();
    /* The battery's ADC before the codec: set up after it, on USB power, it
       left the console silent (the franken ES3C28P, 2026-12-03; on the
       battery hal_power_boot had already set the ADC up first, which is why
       it went unseen). ADC1's channels share pins with the I2S lines. */
    hal_batt_init();
    hal_audio_init();
    hal_sd_init();
    /* After NVS is up, which is where the keyboard's bond lives. */
    hal_kbd_init();
    shell_set_note(hal_kbd_note());
#if CONFIG_HOCUS_SLEEP
    shell_enable_sleep(1);
#endif
    int filled = 0;
    for (unsigned i = 0; i < NSLOTS; i++) if (SLOTS[i]) filled++;
    printf("screen: 320x240 indexed, palette RGB565; shell with %d of %d slots filled\n", filled, (int)NSLOTS);

    /* The loop runs on core 1; the tick timer, the USB console and the SPI
       completion callbacks stay on core 0. */
    xTaskCreatePinnedToCore(console_loop, "console", 8192, NULL, 5, &loop_task, 1);
    esp_timer_handle_t tick;
    const esp_timer_create_args_t args = { .callback = on_tick, .name = "tick" };
    ESP_ERROR_CHECK(esp_timer_create(&args, &tick));
    ESP_ERROR_CHECK(esp_timer_start_periodic(tick, TICK_US));
    printf("tick: %d us from esp_timer, loop on core 1\n", TICK_US);
}
