#!/bin/sh
# One build directory and one sdkconfig per board, so switching boards is not
# a full rebuild and never a stale pin.
#   ./build.sh es3n28p build
#   ./build.sh es3n28p -p /dev/ttyACM0 flash
#   ./build.sh devkitc build
# Needs the ESP-IDF environment: source ~/esp/esp-idf/export.sh
set -e
board="$1"
if [ -z "$board" ] || [ ! -f "sdkconfig.defaults.$board" ]; then
    echo "usage: ./build.sh <board> <idf.py arguments>" >&2
    echo "boards:" $(ls sdkconfig.defaults.* | sed 's/sdkconfig.defaults.//') >&2
    exit 2
fi
shift
# ESP-IDF reads the defaults only for settings sdkconfig.<board> lacks, so a
# changed default never reached a board that had been built before. The file is
# made from the defaults, so when they are newer it is made again.
for d in sdkconfig.defaults "sdkconfig.defaults.$board"; do
    if [ -f "sdkconfig.$board" ] && [ "$d" -nt "sdkconfig.$board" ]; then
        echo "build.sh: $d is newer than sdkconfig.$board, so that is made again from the defaults" >&2
        rm -f "sdkconfig.$board"
    fi
done
exec idf.py -B "build-$board" -D SDKCONFIG="sdkconfig.$board" \
    -D SDKCONFIG_DEFAULTS="sdkconfig.defaults;sdkconfig.defaults.$board" "$@"
