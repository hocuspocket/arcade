/* GENERATED FILE. DO NOT EDIT. Produced by tools/build-shoebox.js from
   games/shoebox/game.js, read out of the running cartridge: its tables, its
   sprites as its own compile() draws them, its palette and its sounds. Edit
   game.js and run the tool; a hand edit is overwritten and cannot be reviewed. */
#ifndef SHOEBOX_ASSETS_H
#define SHOEBOX_ASSETS_H
#include <stdint.h>
#include "console.h"
#include "snd.h"

/* create()'s constants */
#define TM_COLS 26
#define TM_ROWS 17
#define TM_T 12
#define TM_OX 4
#define TM_OY 20
#define TM_MW 312
#define TM_DOOR_X 150
#define TM_DOOR_Y 78
#define TM_HOUSE_Y 102
#define TM_LOGO_SC 3
#define TM_LOGO_W 173
#define TM_LOGO_H 33

/* the copy, and HOW TO PLAY from manual() */
extern const char tm_id[], tm_title[], tm_tagline[], tm_blurb[], tm_theme[];
#define TM_MANUAL_N 33
extern const char *const tm_manual[TM_MANUAL_N];

/* The palette: 65 entries from 1, the cover's 10 from 230, 0 black and unused.
   TM_C_<key> is C.<key>; TM_RGB_<hex> is the entry holding that colour, for the literals in draw code. */
#define TM_PAL_N 66
#define TM_COVER_BASE 230
#define TM_COVER_N 10
extern const uint8_t tm_palette[240 * 3];
#define TM_C_bg 230
#define TM_C_wallFill 231
#define TM_C_wallEdge 1
#define TM_C_wallFlash 2
#define TM_C_door 3
#define TM_C_pellet 239
#define TM_C_power 4
#define TM_C_powerLine 5
#define TM_C_pac 235
#define TM_C_amber 6
#define TM_C_dim 7
#define TM_C_white 8
#define TM_C_frightA 9
#define TM_C_frightB 10
#define TM_C_eyes 8
#define TM_C_pupil 9
#define TM_C_envelope 11
#define TM_C_envFlap 12
#define TM_C_red 13
#define TM_C_cyan 14
#define TM_C_violet 236
#define TM_C_teal 15
#define TM_C_silver 16
#define TM_C_brick 17
#define TM_RGB_16A86C 1
#define TM_RGB_EAF7EF 2
#define TM_RGB_C98BB0 3
#define TM_RGB_FFFFFF 4
#define TM_RGB_7E8C82 5
#define TM_RGB_FFD866 6
#define TM_RGB_6E8378 7
#define TM_RGB_EDF3EE 8
#define TM_RGB_2B4FD6 9
#define TM_RGB_E9EEF5 10
#define TM_RGB_9B7846 11
#define TM_RGB_C39C60 12
#define TM_RGB_E4463C 13
#define TM_RGB_4FD2E8 14
#define TM_RGB_3FD0A8 15
#define TM_RGB_C4CCD8 16
#define TM_RGB_C2623E 17
#define TM_RGB_1E1A16 18
#define TM_RGB_14181C 19
#define TM_RGB_F4F0E2 20
#define TM_RGB_F2EEE0 21
#define TM_RGB_12161A 22
#define TM_RGB_DCD6C4 23
#define TM_RGB_E0C271 24
#define TM_RGB_F2C9A0 25
#define TM_RGB_B85C2A 26
#define TM_RGB_C98E5F 27
#define TM_RGB_9AA3A8 28
#define TM_RGB_A9743F 29
#define TM_RGB_6E2018 30
#define TM_RGB_1B2E7A 31
#define TM_RGB_B03A2E 32
#define TM_RGB_B7C0C8 33
#define TM_RGB_6F787F 34
#define TM_RGB_4A3524 35
#define TM_RGB_6B4E33 36
#define TM_RGB_D8A93C 37
#define TM_RGB_FFF6C8 38
#define TM_RGB_FFEB8A 39
#define TM_RGB_FFDD55 40
#define TM_RGB_F5B01A 41
#define TM_RGB_E89A12 42
#define TM_RGB_D3830E 43
#define TM_RGB_B86A0C 44
#define TM_RGB_96520A 45
#define TM_RGB_031A10 46
#define TM_RGB_5C4526 47
#define TM_RGB_9EDCBC 48
#define TM_RGB_B9C4BC 49
#define TM_RGB_06120C 50
#define TM_RGB_071D13 51
#define TM_RGB_141A16 52
#define TM_RGB_1B201D 53
#define TM_RGB_1D191B 54
#define TM_RGB_20231D 55
#define TM_RGB_232725 56
#define TM_RGB_EFE1C1 57
#define TM_RGB_F4E4C1 58
#define TM_RGB_F8E8C1 59
#define TM_RGB_FCECC2 60
#define TM_RGB_FEEFC3 61
#define TM_RGB_FFF2C4 62
#define TM_RGB_FFF6CC 63
#define TM_RGB_FFF8D4 64
#define TM_RGB_FFF9DD 65
#define TM_RGB_050A07 230
#define TM_RGB_0A4A31 231
#define TM_RGB_4A3220 232
#define TM_RGB_2B211A 233
#define TM_RGB_E8B98C 234
#define TM_RGB_FFC21E 235
#define TM_RGB_A67CF0 236
#define TM_RGB_2F4A63 237
#define TM_RGB_232A33 238
#define TM_RGB_E7DCBE 239

/* The two translucent fills as remaps: index -> the entry for the fill over it.
   attract: rgba(5,10,7,0.88) over the maze, seen over 8 colours;
   sheen: rgba(255,250,225,0.85) over the logotype, seen over 9. */
extern const uint8_t tm_veil_attract[256], tm_veil_sheen[256];

/* MAZE_SRC, GHOST_DEFS (corner, releaseDots), DESK_PLAN, FRIGHT_SECS, BONUS_VALUE */
extern const char tm_maze_src[TM_ROWS][TM_COLS + 1];
extern const char tm_maze_b[TM_ROWS][TM_COLS + 1];
typedef struct { int8_t corner[2]; int16_t releaseDots; } tm_ghost_def_t;
extern const tm_ghost_def_t tm_ghost_defs[4];
#define TM_DESK_PLAN_N 8
extern const int32_t tm_desk_plan[8];
#define TM_FRIGHT_SECS_N 10
extern const int32_t tm_fright_secs[10];
#define TM_BONUS_VALUE_N 8
extern const int32_t tm_bonus_value[8];

/* Sprites, anchored where blit() puts them: (5, 6) for the people, the feet for the fall. */
extern const con_sprite_t tm_spr_pac[4][2];        /* pacSprite(dir, frame) */
extern const con_sprite_t tm_spr_ins[4][4][2];     /* insSprite(idx, dir, frame) */
extern const con_sprite_t tm_spr_fright[2][2];     /* frightSprite(flash, frame) */
extern const con_sprite_t tm_spr_case;             /* caseSprite() */
extern const con_sprite_t tm_spr_fall[5];          /* drawPacDown() at k = 0, 1/4, 1/2, 3/4, 1 */
extern const con_sprite_t tm_spr_logo;             /* buildLogo()'s logoCache */
extern const con_sprite_t tm_spr_envelope;         /* drawEnvelope(x, y), anchored on (x, y) */
typedef struct { uint8_t x, y, r; } tm_logo_px_t;  /* logoPixels */
#define TM_LOGO_PX_N 252
extern const tm_logo_px_t tm_logo_px[TM_LOGO_PX_N];

/* Snd's effects as chip rows; tm_sfx_waka[flip] */
typedef struct { const snd_row_t *rows; int n; } tm_sfx_t;
extern const tm_sfx_t tm_sfx_waka[2], tm_sfx_power, tm_sfx_eat, tm_sfx_bonus, tm_sfx_die, tm_sfx_clear, tm_sfx_start, tm_sfx_sting, tm_sfx_hunt, tm_sfx_filed;

/* cover(): the entries it draws with */
extern const uint8_t tm_cover_pal[TM_COVER_N];

#endif
