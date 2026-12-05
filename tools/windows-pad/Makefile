# Builds Hocus Pad for 64-bit Windows from any machine with mingw-w64:
#   sudo apt install gcc-mingw-w64-x86-64    (or MSYS2's mingw-w64-x86_64-gcc on Windows)
#   make -C tools/windows-pad
# Statically linked, so the one .exe is all a Windows machine needs. The .exe
# is committed beside the source, so commit a rebuild along with the change.
CC = x86_64-w64-mingw32-gcc
WINDRES = x86_64-w64-mingw32-windres
CFLAGS = -std=c11 -O2 -Wall -Wextra -Werror -municode -mwindows -DWINVER=0x0601 -D_WIN32_WINNT=0x0601
LDLIBS = -lsetupapi -lwinmm -lgdi32 -luser32 -ladvapi32 -lshell32
LDFLAGS = -static -s

hocus-pad.exe: hocus-pad.c build/app.o | build
	$(CC) $(CFLAGS) -o $@ hocus-pad.c build/app.o $(LDFLAGS) $(LDLIBS)

build/app.o: app.rc ../../icon/favicon.ico | build
	$(WINDRES) app.rc -o $@

build:
	mkdir -p build

clean:
	rm -rf build

.PHONY: clean
