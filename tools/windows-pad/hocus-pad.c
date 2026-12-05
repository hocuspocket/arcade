/* Hocus Pad: a Windows app that plays the console over its USB cable.
 *
 * A picture of the console's controls, a list of which keyboard key drives
 * which button, and the same serial lines tools/serial-pad.py sends:
 * "~" and four hex digits, bits as in firmware/main/hal_input.c. The firmware
 * drops a mask not refreshed for 400 ms, so a held mask is sent again every
 * 100 ms and a dead app cannot leave a button down.
 *
 * This is emulator chrome, outside the console API. The game runs on the board
 * and shows on the board's screen; nothing here knows what a cartridge is.
 *
 * Everything is drawn into one window with no child controls, because a
 * focused dropdown or checkbox would eat the arrow keys and Enter that belong
 * to the console. Keys are polled on the IO thread so a press reaches the
 * board within a few milliseconds of the keyboard seeing it.
 *
 * Build: make -C tools/windows-pad (needs mingw-w64). */
#ifndef UNICODE
#define UNICODE
#endif
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <mmsystem.h>
#include <setupapi.h>
#include <shellapi.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <wchar.h>

/* ---- The console's inputs -------------------------------------------- */

enum { I_UP, I_DOWN, I_LEFT, I_RIGHT, I_A, I_B, I_C, I_D, I_START, I_SELECT, I_HOME, I_MUTE, I_COUNT };

typedef struct {
    const wchar_t *id;    /* key in the settings file */
    const wchar_t *name;  /* in the list */
    const wchar_t *held;  /* on the picture's screen */
    uint16_t bit;         /* in the serial line */
    WORD def_vk;
} input_t;

static const input_t INPUTS[I_COUNT] = {
    { L"up",     L"D-pad up",    L"UP",     1u << 0,  VK_UP },
    { L"down",   L"D-pad down",  L"DOWN",   1u << 1,  VK_DOWN },
    { L"left",   L"D-pad left",  L"LEFT",   1u << 2,  VK_LEFT },
    { L"right",  L"D-pad right", L"RIGHT",  1u << 3,  VK_RIGHT },
    { L"a",      L"A",           L"A",      1u << 4,  'Z' },
    { L"b",      L"B",           L"B",      1u << 5,  'X' },
    { L"c",      L"C",           L"C",      1u << 6,  'C' },
    { L"d",      L"D",           L"D",      1u << 9,  'V' },
    { L"start",  L"Start",       L"START",  1u << 7,  VK_RETURN },
    { L"select", L"Select",      L"SELECT", 1u << 8,  VK_BACK },
    { L"home",   L"Home",        L"HOME",   1u << 12, VK_ESCAPE },
    { L"mute",   L"Mute",        L"MUTE",   1u << 13, 'M' },
};

#define RESEND_MS 100
#define IDLE_SEND_MS 1000
#define RETRY_MS 1500
#define ALIVE_MS 2500   /* the firmware prints a stats line every second */
#define WM_APP_REFRESH (WM_APP + 1)

/* ---- State shared by the two threads -----------------------------------
 * Single words the UI thread writes and the IO thread reads, or the reverse;
 * the strings live behind g_lock. */

enum { LINK_SEARCHING, LINK_MISSING, LINK_BUSY, LINK_FAILED, LINK_OPEN };

static HWND g_hwnd;
static volatile WORD g_vk[I_COUNT];
static volatile LONG g_mouse_mask;
static volatile LONG g_held;
static volatile LONG g_suspend;      /* remapping or a menu is open: no key is a button */
static volatile LONG g_background;
static volatile LONG g_ignore_vk;    /* the key just bound, until it is released */
static volatile LONG g_port_gen;
static volatile LONG g_stop;

static CRITICAL_SECTION g_lock;
static struct {
    wchar_t choice[16];  /* "" is auto-detect */
    wchar_t port[16];    /* the one open, or last tried */
    wchar_t game[32];
    int link, alive, tps, fps;
} g_st;

static FILE *g_log;

/* ---- Finding the board ----------------------------------------------- */

/* GUID_DEVINTERFACE_COMPORT */
static const GUID COMPORT_GUID = { 0x86E0D1E0, 0x8089, 0x11D0, { 0x9C, 0xE4, 0x08, 0x00, 0x3E, 0x30, 0x1F, 0x73 } };

/* The present COM port whose USB vendor is Espressif (303A), the ESP32-S3's
   own USB serial port. Only this is opened without being asked: opening some
   other port, a Bluetooth one say, can hang or disturb what is on it. */
static int detect_console(wchar_t *out, size_t cap)
{
    int found = 0;
    HDEVINFO set = SetupDiGetClassDevsW(&COMPORT_GUID, NULL, NULL, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
    if (set == INVALID_HANDLE_VALUE) return 0;
    SP_DEVINFO_DATA dev;
    dev.cbSize = sizeof dev;
    for (DWORD i = 0; !found && SetupDiEnumDeviceInfo(set, i, &dev); i++) {
        wchar_t ids[512];
        if (!SetupDiGetDeviceRegistryPropertyW(set, &dev, SPDRP_HARDWAREID, NULL, (BYTE *)ids, sizeof ids - 4, NULL))
            continue;
        ids[510] = ids[511] = 0;
        _wcsupr(ids);
        if (!wcsstr(ids, L"VID_303A")) continue;
        HKEY key = SetupDiOpenDevRegKey(set, &dev, DICS_FLAG_GLOBAL, 0, DIREG_DEV, KEY_READ);
        if (key == INVALID_HANDLE_VALUE) continue;
        DWORD size = (DWORD)(cap * sizeof(wchar_t)) - sizeof(wchar_t), type = 0;
        memset(out, 0, cap * sizeof(wchar_t));
        if (RegQueryValueExW(key, L"PortName", NULL, &type, (BYTE *)out, &size) == ERROR_SUCCESS && type == REG_SZ && out[0])
            found = 1;
        RegCloseKey(key);
    }
    SetupDiDestroyDeviceInfoList(set);
    return found;
}

static int port_number(const wchar_t *name) { return _wtoi(name + 3); }

static int compare_ports(const void *a, const void *b)
{
    return port_number((const wchar_t *)a) - port_number((const wchar_t *)b);
}

/* Every COM port the machine has, in number order, for the menu. */
#define MAX_PORTS 32
static int list_ports(wchar_t ports[MAX_PORTS][16])
{
    int n = 0;
    HKEY key;
    if (RegOpenKeyExW(HKEY_LOCAL_MACHINE, L"HARDWARE\\DEVICEMAP\\SERIALCOMM", 0, KEY_READ, &key) == ERROR_SUCCESS) {
        for (DWORD i = 0; n < MAX_PORTS; i++) {
            wchar_t name[128], data[16];
            DWORD nlen = 128, dlen = sizeof data - sizeof(wchar_t), type;
            memset(data, 0, sizeof data);
            if (RegEnumValueW(key, i, name, &nlen, NULL, &type, (BYTE *)data, &dlen) != ERROR_SUCCESS) break;
            if (type == REG_SZ && wcsncmp(data, L"COM", 3) == 0) wcscpy(ports[n++], data);
        }
        RegCloseKey(key);
    }
    if (n == 0) {
        for (int i = 1; i <= 64 && n < MAX_PORTS; i++) {
            wchar_t name[16], target[256];
            _snwprintf(name, 16, L"COM%d", i);
            if (QueryDosDeviceW(name, target, 256)) wcscpy(ports[n++], name);
        }
    }
    qsort(ports, (size_t)n, sizeof ports[0], compare_ports);
    return n;
}

/* ---- The IO thread: keys, the serial line, what the board prints ------- */

static void refresh(void) { if (g_hwnd) PostMessageW(g_hwnd, WM_APP_REFRESH, 0, 0); }

static void set_link(int link, const wchar_t *port)
{
    EnterCriticalSection(&g_lock);
    g_st.link = link;
    if (port) wcscpy(g_st.port, port);
    if (link != LINK_OPEN) { g_st.alive = 0; g_st.tps = g_st.fps = 0; g_st.game[0] = 0; }
    LeaveCriticalSection(&g_lock);
    refresh();
}

static HANDLE open_port(const wchar_t *port, DWORD *err)
{
    wchar_t path[32];
    _snwprintf(path, 32, L"\\\\.\\%ls", port);
    HANDLE h = CreateFileW(path, GENERIC_READ | GENERIC_WRITE, 0, NULL, OPEN_EXISTING, 0, NULL);
    if (h == INVALID_HANDLE_VALUE) { *err = GetLastError(); return h; }
    DCB dcb;
    memset(&dcb, 0, sizeof dcb);
    dcb.DCBlength = sizeof dcb;
    GetCommState(h, &dcb);
    dcb.BaudRate = CBR_115200;
    dcb.ByteSize = 8;
    dcb.Parity = NOPARITY;
    dcb.StopBits = ONESTOPBIT;
    dcb.fBinary = TRUE;
    dcb.fParity = FALSE;
    dcb.fOutxCtsFlow = dcb.fOutxDsrFlow = dcb.fDsrSensitivity = FALSE;
    dcb.fOutX = dcb.fInX = FALSE;
    /* The ESP32-S3's USB serial port resets the chip when RTS is high with DTR
       low (esptool's hard reset). DTR on with RTS off can never be that. */
    dcb.fDtrControl = DTR_CONTROL_ENABLE;
    dcb.fRtsControl = RTS_CONTROL_DISABLE;
    SetCommState(h, &dcb);
    /* Reads return at once with whatever is there; a write cannot hang the
       thread that also reads the keys. */
    COMMTIMEOUTS t = { MAXDWORD, 0, 0, 0, 100 };
    SetCommTimeouts(h, &t);
    return h;
}

static int send_mask(HANDLE h, unsigned mask)
{
    char line[8];
    DWORD done = 0;
    int n = snprintf(line, sizeof line, "~%04x\n", mask & 0x7FFFu);
    return WriteFile(h, line, (DWORD)n, &done, NULL) != 0;
}

static unsigned read_keys(void)
{
    if (g_suspend) return 0;
    if (!g_background && GetForegroundWindow() != g_hwnd) return 0;
    unsigned mask = 0;
    LONG ignore = g_ignore_vk;
    if (ignore && !(GetAsyncKeyState((int)ignore) & 0x8000)) { g_ignore_vk = 0; ignore = 0; }
    for (int i = 0; i < I_COUNT; i++) {
        WORD vk = g_vk[i];
        if (vk && (LONG)vk != ignore && (GetAsyncKeyState(vk) & 0x8000)) mask |= INPUTS[i].bit;
    }
    return mask;
}

static const struct { const char *id; const wchar_t *title; } GAMES[] = {
    { "red-tape", L"Red Tape" },
    { "paper-storm", L"Paper Storm" },
    { "mileage",     L"Mileage Allowance" },
    { "shoebox",      L"Shoebox" },
    { "goal-seek",   L"Goal Seek" },
};

/* The stats line and the shell's own lines (firmware/main/main.c, shell.c). */
static void parse_line(const char *line)
{
    int ticks, frames;
    if (sscanf(line, "tick %*u frame %*u: %d tps %d fps", &ticks, &frames) == 2) {
        EnterCriticalSection(&g_lock);
        g_st.tps = ticks;
        g_st.fps = frames;
        LeaveCriticalSection(&g_lock);
        refresh();
        return;
    }
    if (strncmp(line, "shell: ", 7) != 0) return;
    const char *what = line + 7;
    wchar_t title[32] = L"";
    if (strncmp(what, "menu", 4) == 0) wcscpy(title, L"Cartridge menu");
    else if (strncmp(what, "boot", 4) == 0) wcscpy(title, L"Starting up");
    else if (strncmp(what, "running \"", 9) == 0) {
        const char *id = what + 9, *end = strchr(id, '"');
        size_t len = end ? (size_t)(end - id) : 0;
        for (size_t i = 0; i < sizeof GAMES / sizeof GAMES[0]; i++)
            if (strlen(GAMES[i].id) == len && strncmp(GAMES[i].id, id, len) == 0) wcscpy(title, GAMES[i].title);
        if (!title[0]) wcscpy(title, L"A cartridge");
    } else return;
    EnterCriticalSection(&g_lock);
    wcscpy(g_st.game, title);
    LeaveCriticalSection(&g_lock);
    refresh();
}

static DWORD WINAPI io_thread(void *arg)
{
    (void)arg;
    HANDLE port = INVALID_HANDLE_VALUE;
    ULONGLONG next_try = 0, last_send = 0, last_rx = 0;
    LONG gen = -1;
    unsigned sent = 0;
    static char line[256];
    size_t fill = 0;
    timeBeginPeriod(1);

    while (!g_stop) {
        ULONGLONG now = GetTickCount64();

        if (gen != g_port_gen) {       /* the user chose another port */
            gen = g_port_gen;
            if (port != INVALID_HANDLE_VALUE) {
                send_mask(port, 0);
                CloseHandle(port);
                port = INVALID_HANDLE_VALUE;
            }
            next_try = 0;
        }

        if (port == INVALID_HANDLE_VALUE && now >= next_try) {
            wchar_t choice[16], name[16];
            EnterCriticalSection(&g_lock);
            wcscpy(choice, g_st.choice);
            LeaveCriticalSection(&g_lock);
            next_try = now + RETRY_MS;
            if (choice[0]) wcscpy(name, choice);
            else if (!detect_console(name, 16)) { set_link(LINK_MISSING, L""); name[0] = 0; }
            if (name[0]) {
                DWORD err = 0;
                port = open_port(name, &err);
                if (port != INVALID_HANDLE_VALUE) {
                    set_link(LINK_OPEN, name);
                    sent = 0;
                    last_rx = 0;
                    fill = 0;
                } else if (err == ERROR_ACCESS_DENIED || err == ERROR_SHARING_VIOLATION) set_link(LINK_BUSY, name);
                else if (err == ERROR_FILE_NOT_FOUND || err == ERROR_PATH_NOT_FOUND) set_link(LINK_MISSING, name);
                else set_link(LINK_FAILED, name);
            }
        }

        unsigned mask = read_keys() | (unsigned)g_mouse_mask;
        if ((LONG)mask != g_held) { g_held = (LONG)mask; refresh(); }

        if (port != INVALID_HANDLE_VALUE) {
            int ok = 1;
            /* The idle line presses nothing. It is how an unplugged cable is
               noticed, since a read from a dead port may just return nothing. */
            if (mask != sent || now - last_send >= (mask ? RESEND_MS : IDLE_SEND_MS)) {
                ok = send_mask(port, mask);
                sent = mask;
                last_send = now;
            }
            char buf[1024];
            DWORD got = 0;
            if (ok && !ReadFile(port, buf, sizeof buf, &got, NULL)) ok = 0;
            if (got) {
                last_rx = now;
                if (g_log) { fwrite(buf, 1, got, g_log); fflush(g_log); }
                for (DWORD i = 0; i < got; i++) {
                    if (buf[i] == '\n' || buf[i] == '\r') {
                        line[fill] = 0;
                        if (fill) parse_line(line);
                        fill = 0;
                    } else if (fill < sizeof line - 1) line[fill++] = buf[i];
                }
            }
            int alive = last_rx && now - last_rx < ALIVE_MS;
            EnterCriticalSection(&g_lock);
            int was = g_st.alive;
            g_st.alive = alive;
            LeaveCriticalSection(&g_lock);
            if (was != alive) refresh();
            if (!ok) {                 /* unplugged, or the board re-enumerated */
                CloseHandle(port);
                port = INVALID_HANDLE_VALUE;
                next_try = now + RETRY_MS;
                set_link(LINK_SEARCHING, NULL);
            }
        }
        Sleep(2);
    }
    if (port != INVALID_HANDLE_VALUE) {
        send_mask(port, 0);
        CloseHandle(port);
    }
    timeEndPeriod(1);
    return 0;
}

/* ---- Settings: %APPDATA%\HocusPad\pad.ini --------------------------- */

static wchar_t g_ini[MAX_PATH];

static void settings_path(void)
{
    wchar_t dir[MAX_PATH];
    DWORD n = GetEnvironmentVariableW(L"APPDATA", dir, MAX_PATH);
    if (n == 0 || n >= MAX_PATH - 32) { wcscpy(g_ini, L".\\pad.ini"); return; }
    wcscat(dir, L"\\HocusPad");
    CreateDirectoryW(dir, NULL);
    _snwprintf(g_ini, MAX_PATH, L"%ls\\pad.ini", dir);
}

static void settings_load(void)
{
    for (int i = 0; i < I_COUNT; i++)
        g_vk[i] = (WORD)GetPrivateProfileIntW(L"keys", INPUTS[i].id, INPUTS[i].def_vk, g_ini);
    GetPrivateProfileStringW(L"app", L"port", L"", g_st.choice, 16, g_ini);
    g_background = GetPrivateProfileIntW(L"app", L"background", 0, g_ini) != 0;
}

static void settings_save(void)
{
    wchar_t num[16];
    for (int i = 0; i < I_COUNT; i++) {
        _snwprintf(num, 16, L"%d", (int)g_vk[i]);
        WritePrivateProfileStringW(L"keys", INPUTS[i].id, num, g_ini);
    }
    WritePrivateProfileStringW(L"app", L"background", g_background ? L"1" : L"0", g_ini);
}

/* ---- Key names ---------------------------------------------------------- */

static const struct { WORD vk; const wchar_t *full, *brief; } KEY_NAMES[] = {
    { VK_UP, L"Up arrow", L"Up" }, { VK_DOWN, L"Down arrow", L"Down" },
    { VK_LEFT, L"Left arrow", L"Left" }, { VK_RIGHT, L"Right arrow", L"Right" },
    { VK_RETURN, L"Enter", L"Enter" }, { VK_BACK, L"Backspace", L"Bksp" },
    { VK_ESCAPE, L"Esc", L"Esc" }, { VK_SPACE, L"Space", L"Space" }, { VK_TAB, L"Tab", L"Tab" },
    { VK_SHIFT, L"Shift", L"Shift" }, { VK_CONTROL, L"Ctrl", L"Ctrl" }, { VK_MENU, L"Alt", L"Alt" },
    { VK_CAPITAL, L"Caps Lock", L"Caps" }, { VK_PRIOR, L"Page Up", L"PgUp" }, { VK_NEXT, L"Page Down", L"PgDn" },
    { VK_HOME, L"Home", L"Home" }, { VK_END, L"End", L"End" }, { VK_INSERT, L"Insert", L"Ins" },
    { VK_DELETE, L"Delete", L"Del" }, { VK_LWIN, L"Windows", L"Win" }, { VK_RWIN, L"Windows", L"Win" },
    { VK_APPS, L"Menu", L"Menu" }, { VK_PAUSE, L"Pause", L"Pause" }, { VK_SNAPSHOT, L"Print Screen", L"PrtSc" },
    { VK_NUMLOCK, L"Num Lock", L"NumLk" }, { VK_SCROLL, L"Scroll Lock", L"ScrLk" },
    { VK_MULTIPLY, L"Keypad *", L"Num*" }, { VK_ADD, L"Keypad +", L"Num+" }, { VK_SUBTRACT, L"Keypad -", L"Num-" },
    { VK_DECIMAL, L"Keypad .", L"Num." }, { VK_DIVIDE, L"Keypad /", L"Num/" },
};

static void key_name(WORD vk, int brief, wchar_t *out, size_t cap)
{
    if (vk == 0) { wcscpy(out, L"-"); return; }
    for (size_t i = 0; i < sizeof KEY_NAMES / sizeof KEY_NAMES[0]; i++)
        if (KEY_NAMES[i].vk == vk) {
            _snwprintf(out, cap, L"%ls", brief ? KEY_NAMES[i].brief : KEY_NAMES[i].full);
            return;
        }
    if (vk >= VK_F1 && vk <= VK_F24) { _snwprintf(out, cap, L"F%d", vk - VK_F1 + 1); return; }
    if (vk >= VK_NUMPAD0 && vk <= VK_NUMPAD9) {
        _snwprintf(out, cap, brief ? L"Num%d" : L"Keypad %d", vk - VK_NUMPAD0);
        return;
    }
    /* Letters, digits and punctuation as this keyboard's layout prints them. */
    UINT ch = MapVirtualKeyW(vk, MAPVK_VK_TO_CHAR) & 0x7FFFFFFFu;
    if (ch >= 33) { _snwprintf(out, cap, L"%lc", (wint_t)ch); return; }
    _snwprintf(out, cap, L"Key %d", vk);
}

/* ---- The picture ---------------------------------------------------------
 * Coordinates are logical pixels of a W by H window. Shapes are drawn SS times
 * too large and averaged down, since GDI has no anti-aliasing; text goes on
 * afterwards, at the real size, so it stays sharp. */

#define W 900
#define H 540

#define C_PAGE    RGB(0x0F, 0x13, 0x11)
#define C_PANEL   RGB(0x17, 0x1C, 0x19)
#define C_RULE    RGB(0x2A, 0x32, 0x2D)
#define C_INK     RGB(0xE6, 0xEB, 0xE3)
#define C_MUTED   RGB(0x97, 0xA3, 0x9A)
#define C_ACCENT  RGB(0x46, 0xB5, 0x7C)
#define C_ACCENT2 RGB(0x17, 0x29, 0x1F)
#define C_AMBER   RGB(0xE0, 0xA8, 0x3C)
#define C_RED     RGB(0xE0, 0x62, 0x55)
#define C_CASE    RGB(0x2A, 0x2F, 0x31)
#define C_CASE_HI RGB(0x3B, 0x42, 0x45)
#define C_CASE_LO RGB(0x1B, 0x1F, 0x21)
#define C_BEZEL   RGB(0x10, 0x13, 0x14)
#define C_BTN     RGB(0x45, 0x4C, 0x50)
#define C_BTN_LO  RGB(0x2E, 0x34, 0x37)
#define C_LABEL   RGB(0x8C, 0x9A, 0x93)
#define C_SCREEN  RGB(0x08, 0x0C, 0x0A)
#define C_DARK    RGB(0x0B, 0x12, 0x0E)

typedef struct { int x, y, w, h; } box_t;

/* Where each input sits on the picture. */
#define DPAD_X 130
#define DPAD_Y 370
#define ARM_W 44
#define ARM_L 52
#define FACE_X 420
#define FACE_Y 370
#define FACE_GAP 58
#define FACE_R 25

static const box_t PIC[I_COUNT] = {
    [I_UP]     = { DPAD_X - ARM_W / 2, DPAD_Y - ARM_W / 2 - ARM_L, ARM_W, ARM_L },
    [I_DOWN]   = { DPAD_X - ARM_W / 2, DPAD_Y + ARM_W / 2, ARM_W, ARM_L },
    [I_LEFT]   = { DPAD_X - ARM_W / 2 - ARM_L, DPAD_Y - ARM_W / 2, ARM_L, ARM_W },
    [I_RIGHT]  = { DPAD_X + ARM_W / 2, DPAD_Y - ARM_W / 2, ARM_L, ARM_W },
    [I_A]      = { FACE_X - FACE_R, FACE_Y + FACE_GAP - FACE_R, FACE_R * 2, FACE_R * 2 },
    [I_B]      = { FACE_X + FACE_GAP - FACE_R, FACE_Y - FACE_R, FACE_R * 2, FACE_R * 2 },
    [I_C]      = { FACE_X - FACE_GAP - FACE_R, FACE_Y - FACE_R, FACE_R * 2, FACE_R * 2 },
    [I_D]      = { FACE_X - FACE_R, FACE_Y - FACE_GAP - FACE_R, FACE_R * 2, FACE_R * 2 },
    [I_START]  = { 293, 452, 62, 22 },
    [I_SELECT] = { 205, 452, 62, 22 },
    [I_HOME]   = { 32, 70, 66, 26 },
    [I_MUTE]   = { 462, 70, 66, 26 },
};

#define PANEL_X 560
#define PANEL_W 320
#define ROW_Y 128
#define ROW_H 28
#define CHIP_W 118

static const box_t B_PORT = { PANEL_X + 150, 18, 170, 26 };
static const box_t B_CHECK = { PANEL_X, 472, 210, 24 };
static const box_t B_RESET = { PANEL_X + 226, 472, 94, 24 };

/* Hit codes: a list row, then a picture button, then the rest. */
enum { HIT_NONE = -1, HIT_ROW = 0, HIT_PIC = 100, HIT_PORT = 200, HIT_CHECK, HIT_RESET };

static int g_rebinding = -1;
static int g_hover = HIT_NONE;
static wchar_t g_msg[128];
static double g_scale = 1.0;
static int g_ss = 3;
static HFONT F_TITLE, F_BODY, F_SMALL, F_FACE, F_MONO, F_MONO_BIG, F_MARK;

static HDC g_big, g_small;
static HBITMAP g_big_bmp, g_small_bmp;
static uint8_t *g_big_px, *g_small_px;
static int g_cw, g_ch;

#define SX(v) ((int)((v) * g_scale * g_ss + 0.5))
#define PX(v) ((int)((v) * g_scale + 0.5))

static HDC make_surface(int w, int h, HBITMAP *bmp, uint8_t **px)
{
    BITMAPINFO bi;
    memset(&bi, 0, sizeof bi);
    bi.bmiHeader.biSize = sizeof bi.bmiHeader;
    bi.bmiHeader.biWidth = w;
    bi.bmiHeader.biHeight = -h;
    bi.bmiHeader.biPlanes = 1;
    bi.bmiHeader.biBitCount = 32;
    bi.bmiHeader.biCompression = BI_RGB;
    HDC dc = CreateCompatibleDC(NULL);
    void *bits = NULL;
    *bmp = CreateDIBSection(dc, &bi, DIB_RGB_COLORS, &bits, NULL, 0);
    *px = bits;
    SelectObject(dc, *bmp);
    return dc;
}

static void shape_begin(COLORREF c, HBRUSH *brush)
{
    *brush = CreateSolidBrush(c);
    SelectObject(g_big, *brush);
    SelectObject(g_big, GetStockObject(NULL_PEN));
}

static void shape_end(HBRUSH brush)
{
    SelectObject(g_big, GetStockObject(NULL_BRUSH));
    DeleteObject(brush);
}

static void s_round(int x, int y, int w, int h, int r, COLORREF c)
{
    HBRUSH b;
    shape_begin(c, &b);
    RoundRect(g_big, SX(x), SX(y), SX(x + w) + 1, SX(y + h) + 1, SX(r * 2), SX(r * 2));
    shape_end(b);
}

static void s_circle(int cx, int cy, int r, COLORREF c)
{
    HBRUSH b;
    shape_begin(c, &b);
    Ellipse(g_big, SX(cx - r), SX(cy - r), SX(cx + r) + 1, SX(cy + r) + 1);
    shape_end(b);
}

static void s_triangle(int x1, int y1, int x2, int y2, int x3, int y3, COLORREF c)
{
    HBRUSH b;
    POINT p[3] = { { SX(x1), SX(y1) }, { SX(x2), SX(y2) }, { SX(x3), SX(y3) } };
    shape_begin(c, &b);
    Polygon(g_big, p, 3);
    shape_end(b);
}

static void text_at(const wchar_t *s, int x, int y, int w, int h, COLORREF c, HFONT f, UINT flags)
{
    RECT r = { PX(x), PX(y), PX(x + w), PX(y + h) };
    SelectObject(g_small, f);
    SetTextColor(g_small, c);
    DrawTextW(g_small, s, -1, &r, flags | DT_NOPREFIX);
}

#define T_CENTER (DT_CENTER | DT_VCENTER | DT_SINGLELINE)
#define T_LEFT (DT_LEFT | DT_VCENTER | DT_SINGLELINE)
#define T_RIGHT (DT_RIGHT | DT_VCENTER | DT_SINGLELINE)

static void draw_case_shapes(unsigned held)
{
    s_round(0, 0, W, H, 0, C_PAGE);
    s_round(PANEL_X - 20, 0, W - PANEL_X + 20, H, 0, C_PANEL);

    /* the case, with a lit top edge and a shadow under it */
    s_round(20, 24, 520, 496, 34, C_CASE_LO);
    s_round(20, 20, 520, 494, 34, C_CASE_HI);
    s_round(20, 22, 520, 492, 33, C_CASE);

    /* the screen */
    s_round(110, 38, 340, 214, 12, C_BEZEL);
    s_round(120, 48, 320, 194, 4, C_SCREEN);

    /* the D-pad: a lip, then the cross, then whichever arm is down */
    s_round(DPAD_X - ARM_W / 2 - 2, DPAD_Y - ARM_W / 2 - ARM_L - 2 + 3, ARM_W + 4, ARM_W + ARM_L * 2 + 4, 8, C_BTN_LO);
    s_round(DPAD_X - ARM_W / 2 - ARM_L - 2, DPAD_Y - ARM_W / 2 - 2 + 3, ARM_W + ARM_L * 2 + 4, ARM_W + 4, 8, C_BTN_LO);
    s_round(DPAD_X - ARM_W / 2, DPAD_Y - ARM_W / 2 - ARM_L, ARM_W, ARM_W + ARM_L * 2, 7, C_BTN);
    s_round(DPAD_X - ARM_W / 2 - ARM_L, DPAD_Y - ARM_W / 2, ARM_W + ARM_L * 2, ARM_W, 7, C_BTN);
    for (int i = I_UP; i <= I_RIGHT; i++) {
        const box_t *b = &PIC[i];
        COLORREF c;
        if (held & INPUTS[i].bit) c = C_ACCENT;
        else if (g_hover == HIT_PIC + i) c = C_CASE_HI;
        else continue;
        s_round(b->x, b->y, b->w, b->h, 7, c);
    }
    {
        COLORREF up = held & INPUTS[I_UP].bit ? C_DARK : C_LABEL, dn = held & INPUTS[I_DOWN].bit ? C_DARK : C_LABEL;
        COLORREF lf = held & INPUTS[I_LEFT].bit ? C_DARK : C_LABEL, rt = held & INPUTS[I_RIGHT].bit ? C_DARK : C_LABEL;
        int l = ARM_W / 2 + ARM_L - 7;
        s_triangle(DPAD_X, DPAD_Y - l, DPAD_X - 7, DPAD_Y - l + 8, DPAD_X + 7, DPAD_Y - l + 8, up);
        s_triangle(DPAD_X, DPAD_Y + l, DPAD_X - 7, DPAD_Y + l - 8, DPAD_X + 7, DPAD_Y + l - 8, dn);
        s_triangle(DPAD_X - l, DPAD_Y, DPAD_X - l + 8, DPAD_Y - 7, DPAD_X - l + 8, DPAD_Y + 7, lf);
        s_triangle(DPAD_X + l, DPAD_Y, DPAD_X + l - 8, DPAD_Y - 7, DPAD_X + l - 8, DPAD_Y + 7, rt);
    }

    /* the diamond */
    for (int i = I_A; i <= I_D; i++) {
        const box_t *b = &PIC[i];
        int cx = b->x + FACE_R, cy = b->y + FACE_R, down = (held & INPUTS[i].bit) != 0;
        s_circle(cx, cy + 3, FACE_R, C_BTN_LO);
        s_circle(cx, cy + (down ? 2 : 0), FACE_R, down ? C_ACCENT : (g_hover == HIT_PIC + i ? C_CASE_HI : C_BTN));
    }

    /* the pills */
    for (int i = I_START; i <= I_MUTE; i++) {
        const box_t *b = &PIC[i];
        int down = (held & INPUTS[i].bit) != 0;
        s_round(b->x, b->y + 3, b->w, b->h, b->h / 2, C_BTN_LO);
        s_round(b->x, b->y + (down ? 2 : 0), b->w, b->h, b->h / 2,
                down ? C_ACCENT : (g_hover == HIT_PIC + i ? C_CASE_HI : C_BTN));
    }

    /* the panel */
    s_round(PANEL_X, 120, PANEL_W, 1, 0, C_RULE);
    s_round(PANEL_X, 464, PANEL_W, 1, 0, C_RULE);
    s_round(B_PORT.x, B_PORT.y, B_PORT.w, B_PORT.h, 6, g_hover == HIT_PORT ? C_CASE_HI : C_RULE);
    s_triangle(B_PORT.x + B_PORT.w - 20, B_PORT.y + 11, B_PORT.x + B_PORT.w - 10, B_PORT.y + 11,
               B_PORT.x + B_PORT.w - 15, B_PORT.y + 17, C_MUTED);

    for (int i = 0; i < I_COUNT; i++) {
        int y = ROW_Y + i * ROW_H;
        int rebinding = g_rebinding == i, down = (held & INPUTS[i].bit) != 0;
        if (g_hover == HIT_ROW + i || g_hover == HIT_PIC + i) s_round(PANEL_X - 8, y, PANEL_W + 16, ROW_H, 5, C_ACCENT2);
        s_round(PANEL_X + PANEL_W - CHIP_W, y + 3, CHIP_W, ROW_H - 6, 5,
                rebinding ? C_AMBER : down ? C_ACCENT : C_RULE);
    }

    /* the checkbox and the reset button */
    s_round(B_CHECK.x, B_CHECK.y + 4, 16, 16, 3, g_hover == HIT_CHECK ? C_CASE_HI : C_RULE);
    if (g_background) s_round(B_CHECK.x + 4, B_CHECK.y + 8, 8, 8, 2, C_ACCENT);
    s_round(B_RESET.x, B_RESET.y, B_RESET.w, B_RESET.h, 6, g_hover == HIT_RESET ? C_CASE_HI : C_RULE);
}

static void downsample(void)
{
    const int ss = g_ss, area = ss * ss, big_stride = g_cw * ss * 4;
    for (int y = 0; y < g_ch; y++) {
        uint8_t *out = g_small_px + (size_t)y * g_cw * 4;
        const uint8_t *row = g_big_px + (size_t)y * ss * big_stride;
        for (int x = 0; x < g_cw; x++) {
            int b = 0, g = 0, r = 0;
            const uint8_t *line = row + (size_t)x * ss * 4;
            for (int j = 0; j < ss; j++) {
                const uint8_t *p = line;
                for (int i = 0; i < ss; i++) { b += p[0]; g += p[1]; r += p[2]; p += 4; }
                line += big_stride;
            }
            out[0] = (uint8_t)(b / area);
            out[1] = (uint8_t)(g / area);
            out[2] = (uint8_t)(r / area);
            out[3] = 255;
            out += 4;
        }
    }
}

static void draw_screen_text(unsigned held)
{
    wchar_t game[32], line[96];
    int link, alive, tps, fps;
    EnterCriticalSection(&g_lock);
    wcscpy(game, g_st.game);
    link = g_st.link; alive = g_st.alive; tps = g_st.tps; fps = g_st.fps;
    LeaveCriticalSection(&g_lock);

    text_at(L"HOCUS POCKET ARCADE", 120, 58, 320, 20, C_ACCENT, F_MONO, T_CENTER);
    if (link == LINK_OPEN && alive) {
        text_at(game[0] ? game : L"Connected", 120, 100, 320, 34, C_INK, F_MONO_BIG, T_CENTER);
        if (fps) {
            _snwprintf(line, 96, L"%d TICKS  %d FRAMES A SECOND", tps, fps);
            text_at(line, 120, 136, 320, 20, C_MUTED, F_MONO, T_CENTER);
        }
    } else if (link == LINK_OPEN) {
        text_at(L"Waiting for the board", 120, 100, 320, 34, C_AMBER, F_MONO_BIG, T_CENTER);
        text_at(L"THE PORT IS OPEN BUT IT IS SILENT", 120, 136, 320, 20, C_MUTED, F_MONO, T_CENTER);
    } else {
        text_at(L"No console", 120, 100, 320, 34, C_MUTED, F_MONO_BIG, T_CENTER);
        text_at(L"PLUG IT IN WITH A USB CABLE", 120, 136, 320, 20, C_MUTED, F_MONO, T_CENTER);
    }
    line[0] = 0;
    for (int i = 0; i < I_COUNT; i++)
        if (held & INPUTS[i].bit) {
            if (wcslen(line) + wcslen(INPUTS[i].held) + 2 >= 96) break;
            if (line[0]) wcscat(line, L" ");
            wcscat(line, INPUTS[i].held);
        }
    text_at(line, 124, 204, 312, 24, C_ACCENT, F_MONO, T_CENTER);
}

static void draw_text_layer(unsigned held)
{
    wchar_t name[32];
    SetBkMode(g_small, TRANSPARENT);
    draw_screen_text(held);

    text_at(L"HOCUS POCKET", 200, 262, 160, 20, C_LABEL, F_MARK, T_CENTER);

    for (int i = I_UP; i <= I_RIGHT; i++) {
        const box_t *b = &PIC[i];
        int down = (held & INPUTS[i].bit) != 0;
        key_name(g_vk[i], 1, name, 32);
        if (g_rebinding == i) wcscpy(name, L"?");
        COLORREF c = g_rebinding == i ? C_AMBER : down ? C_DARK : C_INK;
        if (i == I_UP) text_at(name, b->x, b->y + 18, b->w, b->h - 18, c, F_SMALL, T_CENTER);
        if (i == I_DOWN) text_at(name, b->x, b->y, b->w, b->h - 18, c, F_SMALL, T_CENTER);
        if (i == I_LEFT) text_at(name, b->x + 16, b->y, b->w - 14, b->h, c, F_SMALL, T_CENTER);
        if (i == I_RIGHT) text_at(name, b->x - 2, b->y, b->w - 14, b->h, c, F_SMALL, T_CENTER);
    }
    for (int i = I_A; i <= I_D; i++) {
        const box_t *b = &PIC[i];
        int down = (held & INPUTS[i].bit) != 0, off = down ? 2 : 0;
        key_name(g_vk[i], 1, name, 32);
        if (g_rebinding == i) wcscpy(name, L"?");
        text_at(INPUTS[i].name, b->x, b->y + 5 + off, b->w, 24, down ? C_DARK : C_INK, F_FACE, T_CENTER);
        text_at(name, b->x, b->y + 27 + off, b->w, 16, g_rebinding == i ? C_AMBER : down ? C_DARK : C_LABEL, F_SMALL, T_CENTER);
    }
    for (int i = I_START; i <= I_MUTE; i++) {
        const box_t *b = &PIC[i];
        int down = (held & INPUTS[i].bit) != 0, off = down ? 2 : 0;
        key_name(g_vk[i], 1, name, 32);
        if (g_rebinding == i) wcscpy(name, L"?");
        text_at(INPUTS[i].name, b->x, b->y + off, b->w, b->h, down ? C_DARK : C_INK, F_SMALL, T_CENTER);
        text_at(name, b->x - 8, b->y + b->h + 4, b->w + 16, 16, g_rebinding == i ? C_AMBER : C_LABEL, F_SMALL, T_CENTER);
    }

    /* the panel */
    text_at(L"Hocus Pad", PANEL_X, 16, 148, 30, C_INK, F_TITLE, T_LEFT);

    wchar_t choice[16], port[16], chip[48], status[128];
    int link, alive;
    EnterCriticalSection(&g_lock);
    wcscpy(choice, g_st.choice);
    wcscpy(port, g_st.port);
    link = g_st.link; alive = g_st.alive;
    LeaveCriticalSection(&g_lock);

    if (choice[0]) _snwprintf(chip, 48, L"%ls", choice);
    else if (link == LINK_OPEN || link == LINK_BUSY) _snwprintf(chip, 48, L"Auto: %ls", port);
    else wcscpy(chip, L"Auto-detect");
    text_at(chip, B_PORT.x + 10, B_PORT.y, B_PORT.w - 30, B_PORT.h, C_INK, F_BODY, T_LEFT);

    COLORREF sc = C_RED;
    if (link == LINK_OPEN && alive) {
        sc = C_ACCENT;
        _snwprintf(status, 128, L"Connected on %ls, and the board is talking.", port);
    } else if (link == LINK_OPEN) {
        sc = C_AMBER;
        _snwprintf(status, 128, L"%ls is open, but the board has said nothing yet. Press its reset button if this stays.", port);
    } else if (link == LINK_BUSY) {
        _snwprintf(status, 128, L"%ls is in use by another program. Close any serial monitor or flash tool.", port);
    } else if (link == LINK_FAILED) {
        _snwprintf(status, 128, L"Could not open %ls.", port);
    } else if (choice[0]) {
        _snwprintf(status, 128, L"%ls is not there. Check the cable, or pick another port.", choice);
    } else {
        wcscpy(status, L"Looking for the console. Plug it in with a USB data cable.");
    }
    text_at(status, PANEL_X, 54, PANEL_W, 60, sc, F_BODY, DT_LEFT | DT_TOP | DT_WORDBREAK);

    for (int i = 0; i < I_COUNT; i++) {
        int y = ROW_Y + i * ROW_H, down = (held & INPUTS[i].bit) != 0;
        text_at(INPUTS[i].name, PANEL_X + 2, y, 150, ROW_H, C_INK, F_BODY, T_LEFT);
        if (g_rebinding == i) {
            text_at(L"Press a key", PANEL_X + PANEL_W - CHIP_W, y, CHIP_W, ROW_H, C_DARK, F_BODY, T_CENTER);
        } else {
            key_name(g_vk[i], 0, name, 32);
            text_at(name, PANEL_X + PANEL_W - CHIP_W, y, CHIP_W, ROW_H, down ? C_DARK : C_INK, F_BODY, T_CENTER);
        }
    }

    text_at(L"Keys work in the background", B_CHECK.x + 22, B_CHECK.y, B_CHECK.w - 22, B_CHECK.h, C_MUTED, F_SMALL, T_LEFT);
    text_at(L"Reset keys", B_RESET.x, B_RESET.y, B_RESET.w, B_RESET.h, C_INK, F_SMALL, T_CENTER);
    text_at(g_msg, PANEL_X, 500, PANEL_W, 36, C_MUTED, F_SMALL, DT_LEFT | DT_TOP | DT_WORDBREAK);
}

static void paint(HDC dc)
{
    unsigned held = (unsigned)g_held;
    draw_case_shapes(held);
    downsample();
    draw_text_layer(held);
    BitBlt(dc, 0, 0, g_cw, g_ch, g_small, 0, 0, SRCCOPY);
}

/* ---- The window ------------------------------------------------------- */

static int in_box(const box_t *b, int x, int y) { return x >= b->x && y >= b->y && x < b->x + b->w && y < b->y + b->h; }

static int hit_test(LPARAM lp)
{
    int x = (int)(((short)LOWORD(lp)) / g_scale), y = (int)(((short)HIWORD(lp)) / g_scale);
    if (in_box(&B_PORT, x, y)) return HIT_PORT;
    if (in_box(&B_CHECK, x, y)) return HIT_CHECK;
    if (in_box(&B_RESET, x, y)) return HIT_RESET;
    for (int i = 0; i < I_COUNT; i++) {
        if (in_box(&PIC[i], x, y)) return HIT_PIC + i;
        box_t row = { PANEL_X - 8, ROW_Y + i * ROW_H, PANEL_W + 16, ROW_H };
        if (in_box(&row, x, y)) return HIT_ROW + i;
    }
    return HIT_NONE;
}

static void redraw(void) { InvalidateRect(g_hwnd, NULL, FALSE); }

static const wchar_t HINT[] = L"Click a key above to change it. Hold a button on the picture to press it with the mouse; right-click it to change its key.";

static void set_msg(const wchar_t *s) { _snwprintf(g_msg, 128, L"%ls", s); }

static void rebind_begin(int i)
{
    g_rebinding = i;
    g_suspend = 1;
    wchar_t m[128];
    _snwprintf(m, 128, L"Press the key for %ls. Click anywhere to cancel.", INPUTS[i].name);
    set_msg(m);
}

static void rebind_end(void)
{
    g_rebinding = -1;
    g_suspend = 0;
}

static void rebind_to(WORD vk)
{
    int i = g_rebinding;
    wchar_t key[32], m[128];
    key_name(vk, 0, key, 32);
    _snwprintf(m, 128, L"%ls now drives %ls.", key, INPUTS[i].name);
    for (int j = 0; j < I_COUNT; j++)
        if (j != i && g_vk[j] == vk) {
            g_vk[j] = 0;
            _snwprintf(m, 128, L"%ls now drives %ls, so %ls has no key.", key, INPUTS[i].name, INPUTS[j].name);
        }
    g_vk[i] = vk;
    g_ignore_vk = vk;          /* or this very press would reach the console */
    rebind_end();
    set_msg(m);
    settings_save();
}

static int key_is_mapped(WORD vk)
{
    for (int i = 0; i < I_COUNT; i++) if (g_vk[i] == vk) return 1;
    return 0;
}

static void port_menu(HWND hwnd)
{
    static wchar_t ports[MAX_PORTS][16];
    wchar_t esp[16] = L"", label[48], choice[16];
    int n = list_ports(ports);
    detect_console(esp, 16);
    EnterCriticalSection(&g_lock);
    wcscpy(choice, g_st.choice);
    LeaveCriticalSection(&g_lock);

    HMENU menu = CreatePopupMenu();
    AppendMenuW(menu, MF_STRING | (choice[0] ? 0 : MF_CHECKED), 1, L"Auto-detect the console");
    if (n) AppendMenuW(menu, MF_SEPARATOR, 0, NULL);
    for (int i = 0; i < n; i++) {
        _snwprintf(label, 48, wcscmp(ports[i], esp) == 0 ? L"%ls (the console)" : L"%ls", ports[i]);
        AppendMenuW(menu, MF_STRING | (wcscmp(ports[i], choice) == 0 ? MF_CHECKED : 0), (UINT_PTR)(2 + i), label);
    }
    POINT p = { PX(B_PORT.x), PX(B_PORT.y + B_PORT.h) };
    ClientToScreen(hwnd, &p);
    g_suspend = 1;             /* the menu's own arrow keys are not the D-pad's */
    int cmd = TrackPopupMenu(menu, TPM_RETURNCMD | TPM_LEFTALIGN | TPM_TOPALIGN, p.x, p.y, 0, hwnd, NULL);
    g_suspend = 0;
    DestroyMenu(menu);
    if (cmd >= 1) {
        EnterCriticalSection(&g_lock);
        if (cmd == 1) g_st.choice[0] = 0;
        else wcscpy(g_st.choice, ports[cmd - 2]);
        WritePrivateProfileStringW(L"app", L"port", g_st.choice, g_ini);
        LeaveCriticalSection(&g_lock);
        InterlockedIncrement(&g_port_gen);
    }
    redraw();
}

static void make_fonts(void)
{
    #define FONT(px, weight, face) CreateFontW(-PX(px), 0, 0, 0, weight, 0, 0, 0, DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, \
        CLIP_DEFAULT_PRECIS, CLEARTYPE_QUALITY, DEFAULT_PITCH, face)
    F_TITLE = FONT(20, FW_SEMIBOLD, L"Segoe UI");
    F_BODY = FONT(13, FW_NORMAL, L"Segoe UI");
    F_SMALL = FONT(11, FW_NORMAL, L"Segoe UI");
    F_FACE = FONT(18, FW_BOLD, L"Segoe UI");
    F_MARK = FONT(13, FW_BOLD, L"Segoe UI");
    F_MONO = FONT(12, FW_NORMAL, L"Consolas");
    F_MONO_BIG = FONT(20, FW_BOLD, L"Consolas");
    #undef FONT
}

static LRESULT CALLBACK wnd_proc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp)
{
    switch (msg) {
    case WM_APP_REFRESH:
        redraw();
        return 0;
    case WM_ERASEBKGND:
        return 1;
    case WM_PAINT: {
        PAINTSTRUCT ps;
        HDC dc = BeginPaint(hwnd, &ps);
        paint(dc);
        EndPaint(hwnd, &ps);
        return 0;
    }
    case WM_KEYDOWN:
    case WM_SYSKEYDOWN:
        if (g_rebinding >= 0) {
            WORD vk = (WORD)wp;
            /* Ctrl and Shift arrive once as themselves; a held key repeats. */
            if (!(lp & (1 << 30)) && vk != VK_PROCESSKEY) { rebind_to(vk); redraw(); }
            return 0;
        }
        if (key_is_mapped((WORD)wp)) return 0;   /* so F10 and Alt do not open the system menu */
        break;
    case WM_SYSKEYUP:
    case WM_SYSCHAR:
        if (g_rebinding >= 0 || key_is_mapped(msg == WM_SYSKEYUP ? (WORD)wp : VK_MENU)) return 0;
        break;
    case WM_MOUSEMOVE: {
        int hit = hit_test(lp);
        if (hit != g_hover) {
            g_hover = hit;
            redraw();
            TRACKMOUSEEVENT t = { sizeof t, TME_LEAVE, hwnd, 0 };
            TrackMouseEvent(&t);
        }
        return 0;
    }
    case WM_MOUSELEAVE:
        if (g_hover != HIT_NONE) { g_hover = HIT_NONE; redraw(); }
        return 0;
    case WM_SETCURSOR:
        if (LOWORD(lp) == HTCLIENT) {
            SetCursor(LoadCursor(NULL, g_hover == HIT_NONE ? IDC_ARROW : IDC_HAND));
            return TRUE;
        }
        break;
    case WM_LBUTTONDOWN: {
        int hit = hit_test(lp);
        if (g_rebinding >= 0) {        /* a click cancels, and does nothing else */
            int row = g_rebinding;
            rebind_end();
            set_msg(HINT);
            if (hit >= HIT_ROW && hit < HIT_ROW + I_COUNT && hit != HIT_ROW + row) rebind_begin(hit - HIT_ROW);
            redraw();
            return 0;
        }
        if (hit >= HIT_ROW && hit < HIT_ROW + I_COUNT) rebind_begin(hit - HIT_ROW);
        else if (hit >= HIT_PIC && hit < HIT_PIC + I_COUNT) {
            g_mouse_mask = INPUTS[hit - HIT_PIC].bit;
            SetCapture(hwnd);
        } else if (hit == HIT_PORT) port_menu(hwnd);
        else if (hit == HIT_CHECK) {
            g_background = !g_background;
            set_msg(g_background ? L"Keys reach the console even when another window is in front. Take care when typing elsewhere."
                                 : L"Keys reach the console only while this window is in front.");
            settings_save();
        } else if (hit == HIT_RESET) {
            for (int i = 0; i < I_COUNT; i++) g_vk[i] = INPUTS[i].def_vk;
            set_msg(L"Keys back to the emulator's: arrows, Z X C V, Enter, Backspace, Esc, M.");
            settings_save();
        }
        redraw();
        return 0;
    }
    case WM_LBUTTONUP:
        if (g_mouse_mask) { g_mouse_mask = 0; ReleaseCapture(); redraw(); }
        return 0;
    case WM_CAPTURECHANGED:
        g_mouse_mask = 0;
        return 0;
    case WM_RBUTTONDOWN: {
        int hit = hit_test(lp);
        if (hit >= HIT_PIC && hit < HIT_PIC + I_COUNT) { rebind_begin(hit - HIT_PIC); redraw(); }
        return 0;
    }
    case WM_ACTIVATE:
        if (LOWORD(wp) == WA_INACTIVE) {
            g_mouse_mask = 0;
            if (g_rebinding >= 0) { rebind_end(); set_msg(HINT); }
            redraw();
        }
        break;                         /* DefWindowProc gives the window the keyboard focus back */
    case WM_DESTROY:
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hwnd, msg, wp, lp);
}

int WINAPI wWinMain(HINSTANCE inst, HINSTANCE prev, PWSTR cmd, int show)
{
    (void)prev; (void)cmd;
    SetProcessDPIAware();
    InitializeCriticalSection(&g_lock);
    settings_path();
    settings_load();
    set_msg(HINT);

    /* --port COM5 overrides the saved choice for this run; --log keeps what
       the board prints, as tools/serial-pad.py's does. */
    int argc = 0;
    wchar_t **argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    for (int i = 1; argv && i + 1 < argc; i += 2) {
        if (wcscmp(argv[i], L"--port") == 0) _snwprintf(g_st.choice, 16, L"%ls", argv[i + 1]);
        else if (wcscmp(argv[i], L"--log") == 0) g_log = _wfopen(argv[i + 1], L"ab");
    }

    HDC screen = GetDC(NULL);
    g_scale = GetDeviceCaps(screen, LOGPIXELSX) / 96.0;
    ReleaseDC(NULL, screen);
    if (g_scale < 1.0) g_scale = 1.0;
    g_ss = g_scale >= 1.5 ? 2 : 3;     /* the same smoothness, a quarter of the work */
    g_cw = PX(W);
    g_ch = PX(H);
    g_big = make_surface(g_cw * g_ss, g_ch * g_ss, &g_big_bmp, &g_big_px);
    g_small = make_surface(g_cw, g_ch, &g_small_bmp, &g_small_px);
    make_fonts();

    WNDCLASSEXW wc;
    memset(&wc, 0, sizeof wc);
    wc.cbSize = sizeof wc;
    wc.lpfnWndProc = wnd_proc;
    wc.hInstance = inst;
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    wc.hIcon = LoadIconW(inst, MAKEINTRESOURCEW(1));
    wc.hIconSm = wc.hIcon;
    wc.lpszClassName = L"HocusPad";
    RegisterClassExW(&wc);

    DWORD style = WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX;
    RECT r = { 0, 0, g_cw, g_ch };
    AdjustWindowRect(&r, style, FALSE);
    g_hwnd = CreateWindowExW(0, wc.lpszClassName, L"Hocus Pad", style, CW_USEDEFAULT, CW_USEDEFAULT,
                             r.right - r.left, r.bottom - r.top, NULL, NULL, inst, NULL);
    ShowWindow(g_hwnd, show);

    HANDLE io = CreateThread(NULL, 0, io_thread, NULL, 0, NULL);

    MSG m;
    while (GetMessageW(&m, NULL, 0, 0) > 0) {
        TranslateMessage(&m);
        DispatchMessageW(&m);
    }
    g_stop = 1;
    if (io) WaitForSingleObject(io, 1000);
    if (g_log) fclose(g_log);
    return 0;
}
