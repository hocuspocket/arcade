# The cartridges, each a directory under ../cartridges, one translation unit
# each that includes its parts. Paper Storm is the jsc build in paper-storm-jsc;
# the frozen hand port in paper-storm stays for its evaders-c check.
set(CARTS ../cartridges)
idf_component_register(
    SRCS "main.c" "hal_video.c" "hal_audio.c" "hal_sd.c" "hal_input.c" "hal_kbd.c" "hid_map.c" "hal_save.c" "hal_i2c.c" "hal_mcp.c" "hal_power.c" "hal_batt.c" "batt_ui.c"
         "../console/console.c" "../console/shell.c" "../console/snd.c" "../console/adpcm.c" "../console/testcart.c"
         "../console/jsc_rt.c"
         "${CARTS}/paper-storm-jsc/paper_storm.c" "${CARTS}/paper-storm-jsc/assets.c" "${CARTS}/paper-storm-jsc/banks.c"
         "${CARTS}/mileage/mileage.c" "${CARTS}/mileage/assets.c"
         "${CARTS}/ledger-on-sea/ledger_on_sea.c" "${CARTS}/ledger-on-sea/assets.c"
         "${CARTS}/final-demand/final_demand.c" "${CARTS}/final-demand/assets.c" "${CARTS}/final-demand/banks.c"
         "${CARTS}/shoebox/shoebox.c" "${CARTS}/shoebox/assets.c"
         "${CARTS}/goal-seek/goal_seek.c" "${CARTS}/goal-seek/assets.c"
         "${CARTS}/red-tape/red_tape.c" "${CARTS}/red-tape/assets.c"
         "${CARTS}/tax-patrol/tax_patrol.c" "${CARTS}/tax-patrol/assets.c" "${CARTS}/tax-patrol/world.c"
    INCLUDE_DIRS "." "../console" "${CARTS}/paper-storm-jsc" "${CARTS}/mileage" "${CARTS}/ledger-on-sea" "${CARTS}/final-demand" "${CARTS}/shoebox"
                 "${CARTS}/red-tape" "${CARTS}/tax-patrol" "${CARTS}/goal-seek"
    PRIV_REQUIRES esp_lcd esp_driver_spi esp_driver_gpio esp_driver_i2s esp_driver_i2c esp_adc esp_driver_usb_serial_jtag esp_driver_sdmmc sdmmc fatfs vfs esp_rom esp_timer spi_flash nvs_flash bt)

# The two cartridges that keep the JavaScript's floating point are held to it
# bit for bit, so nothing may fuse a multiply and an add on the way.
set_source_files_properties("${CARTS}/red-tape/red_tape.c" "${CARTS}/shoebox/shoebox.c"
    PROPERTIES COMPILE_OPTIONS "-ffp-contract=off")

# Cartridges written by tools/jsc carry JavaScript's integer wrap: two's complement
# overflow is defined for them, as it is in the JavaScript they come from.
set_source_files_properties("${CARTS}/paper-storm-jsc/paper_storm.c" "${CARTS}/tax-patrol/tax_patrol.c" "${CARTS}/mileage/mileage.c" "${CARTS}/ledger-on-sea/ledger_on_sea.c" "${CARTS}/final-demand/final_demand.c" PROPERTIES COMPILE_OPTIONS "-fwrapv")
