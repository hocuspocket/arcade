# Hocus Pocket Arcade firmware for the ESP32-S3 console.
# Phase 0: bring-up. Prints a banner over the USB serial console and blinks
# the devkit's RGB LED so the board, the toolchain and the port are proven
# before the display is wired.
cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(hocus_console)
