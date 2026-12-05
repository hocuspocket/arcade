/* The expander button pad on the I2C bus (menuconfig HOCUS_MCP23017_PAD, an
   MCP23017 or a PCF8575): ten buttons and a home button, polled by a task
   on core 0. Without the option every call does nothing. */
#ifndef HOCUS_HAL_MCP_H
#define HOCUS_HAL_MCP_H
#include <stdint.h>

void hal_mcp_init(void);
uint16_t hal_mcp_buttons(void);   /* BTN_BIT mask, raw: hal_input_read debounces it */
int hal_mcp_present(void);        /* the expander answered its last read */
int hal_mcp_take_home(void);      /* the home button went down since the last call */

#endif
