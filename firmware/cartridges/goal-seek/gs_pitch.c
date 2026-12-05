/* Goal Seek in C: ASSETS, SAVE, AUDIO, HELPERS, PITCH and CAMERA, in the
   order games/goal-seek/game.js has them. STATE is gs.h and init in
   goal_seek.c. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_pitch.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   ASSETS
   Every read of the generated file goes through here.
   ===================================================================== */
static int32_t bodyIndex(const char *name)
{
    for (int i = 0; i < GS_BODY_FRAMES; i++) if (strcmp(SPR.bodyNames[i], name) == 0) return i;
    return 0;
}
static int32_t wideIndex(const char *name)
{
    for (int i = 0; i < GS_WIDE_FRAMES; i++) if (strcmp(SPR.wideNames[i], name) == 0) return i;
    return 0;
}
static void assetsInit(void)
{
    F_STAND = bodyIndex("stand"); F_RUN = bodyIndex("run0"); F_KICK0 = bodyIndex("kick0"); F_KICK1 = bodyIndex("kick1"); F_JUMP = bodyIndex("jump");
    F_HEADER = bodyIndex("header"); F_VOLLEY = bodyIndex("volley"); F_CHARGE = bodyIndex("charge"); F_THROW = bodyIndex("throw");
    F_CELEB0 = bodyIndex("celeb0"); F_CELEB1 = bodyIndex("celeb1"); F_GKREADY = bodyIndex("gkReady"); F_GKHOLD = bodyIndex("gkHold");
    F_GETUP = bodyIndex("getup"); F_SLUMP = bodyIndex("slump");
    WF_SLIDE = wideIndex("slide"); WF_FLAT = wideIndex("flat"); WF_KNOCK = wideIndex("knock"); WF_DIVE = wideIndex("dive");
    FLASH[0] = 0;
    for (int i = 1; i < 256; i++) FLASH[i] = PAL.white;
}

/* =====================================================================
   SAVE
   The layout is beside packSeason: the mark, the half length, the season
   in progress (round, seed, lineup, results, the cup) and the records.
   SAVE is the copy con.save.read() hands the JavaScript; a write puts it
   back in the blob and asks the shell to store it.
   ===================================================================== */
static void saveWrite(void)
{
    memcpy(con->save, SAVE, sizeof SAVE);
    con_save_commit(con);
}
static void saveOptions(void) { SAVE[SV_HALF] = (uint8_t)S.halfLen; saveWrite(); }
static void saveSeason(void) { packSeason(&SEA, SAVE); saveWrite(); }

/* =====================================================================
   AUDIO
   Rows of [dt, channel, frequency, length, volume, envelope]. Channels 0
   and 1 pulse, 2 the bright voice, 3 the noise. Six rows or fewer each.
   ===================================================================== */
#define SFX_ROWS(name, ...) static const snd_row_t SFX_##name##_R[] = { __VA_ARGS__ };
SFX_ROWS(kick, { 0, 3, 300, 2, 110, 1 }, { 0, 1, 180, 3, 90, 1 })
SFX_ROWS(pass, { 0, 3, 520, 2, 80, 1 })
SFX_ROWS(shot, { 0, 3, 200, 3, 140, 1 }, { 0, 0, 330, 4, 110, 1 })
SFX_ROWS(bounce, { 0, 2, 220, 2, 60, 1 })
SFX_ROWS(post, { 0, 0, 1320, 4, 120, 2 }, { 3, 0, 990, 6, 100, 2 })
SFX_ROWS(net, { 0, 3, 120, 8, 120, 1 })
SFX_ROWS(whistle, { 0, 0, 2093, 8, 110, 0 }, { 10, 0, 2093, 16, 110, 0 })
SFX_ROWS(pip, { 0, 0, 2093, 10, 110, 0 })
SFX_ROWS(final, { 0, 0, 2093, 8, 110, 0 }, { 10, 0, 2093, 8, 110, 0 }, { 10, 0, 2093, 28, 120, 0 })
SFX_ROWS(tackle, { 0, 3, 160, 4, 130, 1 })
SFX_ROWS(thud, { 0, 3, 80, 6, 140, 1 }, { 0, 1, 110, 6, 110, 1 })
SFX_ROWS(foul, { 0, 0, 2093, 6, 110, 0 }, { 8, 1, 220, 8, 120, 0 })
SFX_ROWS(point, { 0, 1, 440, 4, 110, 1 }, { 4, 1, 330, 8, 110, 1 })
SFX_ROWS(penalty, { 0, 0, 392, 8, 130, 0 }, { 8, 0, 330, 8, 130, 0 }, { 8, 0, 262, 16, 130, 0 })
SFX_ROWS(jump, { 0, 2, 330, 4, 90, 1 }, { 3, 2, 494, 4, 90, 1 })
SFX_ROWS(charge, { 0, 3, 240, 4, 120, 1 })
SFX_ROWS(super, { 0, 2, 523, 4, 130, 1 }, { 3, 2, 784, 4, 130, 1 }, { 3, 2, 1047, 4, 130, 1 }, { 3, 0, 1568, 10, 120, 2 }, { 0, 3, 300, 10, 120, 1 })
SFX_ROWS(save, { 0, 3, 260, 4, 120, 1 }, { 2, 1, 660, 6, 110, 1 })
SFX_ROWS(goal, { 0, 0, 523, 8, 140, 1 }, { 8, 1, 659, 8, 140, 1 }, { 8, 0, 784, 8, 140, 1 }, { 8, 1, 1047, 20, 150, 1 }, { 0, 3, 400, 30, 90, 0 })
SFX_ROWS(zap, { 0, 3, 900, 12, 150, 0 }, { 0, 1, 1760, 8, 120, 2 }, { 8, 3, 200, 16, 140, 1 })
SFX_ROWS(warn, { 0, 3, 60, 30, 90, 0 })
SFX_ROWS(splash, { 0, 3, 1400, 3, 70, 1 })
SFX_ROWS(move, { 0, 1, 880, 2, 80, 1 })
SFX_ROWS(confirm, { 0, 1, 880, 3, 100, 1 }, { 4, 1, 1320, 5, 110, 1 })
SFX_ROWS(back, { 0, 1, 660, 3, 90, 1 }, { 4, 1, 440, 5, 90, 1 })
SFX_ROWS(expire, { 0, 2, 784, 4, 100, 1 }, { 4, 2, 1047, 6, 110, 1 })
SFX_ROWS(signoff, { 0, 0, 440, 6, 110, 0 }, { 6, 0, 349, 6, 110, 0 }, { 6, 0, 262, 12, 110, 0 })
#define SFX_E(name) { SFX_##name##_R, (int)(sizeof SFX_##name##_R / sizeof SFX_##name##_R[0]) }
static const struct {
    gs_sfx_t kick, pass, shot, bounce, post, net, whistle, pip, final_, tackle, thud, foul, point, penalty, jump, charge, super_,
        save, goal, zap, warn, splash, move, confirm, back, expire, signoff;
} SFX = {
    SFX_E(kick), SFX_E(pass), SFX_E(shot), SFX_E(bounce), SFX_E(post), SFX_E(net), SFX_E(whistle), SFX_E(pip), SFX_E(final),
    SFX_E(tackle), SFX_E(thud), SFX_E(foul), SFX_E(point), SFX_E(penalty), SFX_E(jump), SFX_E(charge), SFX_E(super),
    SFX_E(save), SFX_E(goal), SFX_E(zap), SFX_E(warn), SFX_E(splash), SFX_E(move), SFX_E(confirm), SFX_E(back), SFX_E(expire), SFX_E(signoff)
};
static void play(gs_sfx_t rows) { snd_seq(rows.rows, rows.n); }
static void playKick(gs_sfx_t rows) { if (S.kickT == S.tick) return; S.kickT = S.tick; snd_seq(rows.rows, rows.n); }
static void playHit(gs_sfx_t rows) { if (S.hitT == S.tick) return; S.hitT = S.tick; snd_seq(rows.rows, rows.n); }
static const char *musicFile(int slot)
{
    const char *const *f = MUSIC.files;
    if (slot >= 0 && slot < GS_MUSIC_SLOTS && f[slot]) return f[slot];
    return f[MS_TITLE] ? f[MS_TITLE] : NULL;
}
static void wantMusic(int slot)
{
    const char *file = slot < 0 ? NULL : musicFile(slot);
    if (file == NULL) { if (S.musicOn) { snd_music_stop(30); S.musicOn = 0; S.musicSlot = -1; } return; }
    if (!S.musicOn || S.musicSlot != slot) { snd_music(file); S.musicOn = 1; S.musicSlot = slot; }
}

/* =====================================================================
   HELPERS
   ===================================================================== */
static int32_t mn(int32_t a, int32_t b) { return a < b ? a : b; }
static int32_t mx(int32_t a, int32_t b) { return a > b ? a : b; }
static int32_t clamp(int32_t v, int32_t lo, int32_t hi) { return v < lo ? lo : (v > hi ? hi : v); }
static int32_t sgn(int32_t v) { return v > 0 ? 1 : (v < 0 ? -1 : 0); }
static int32_t dirTo(int32_t dx, int32_t dy, int32_t speed)
{
    const int32_t d = fx_dist(dx, dy);
    if (d < 16) { V.x = 0; V.y = 0; return 0; }
    V.x = fx_div(fx_mul(dx, speed), d); V.y = fx_div(fx_mul(dy, speed), d);
    return d;
}
static int32_t speedOf(int32_t vx, int32_t vy) { return fx_dist(vx, vy); }
static int32_t ownLine(const gs_team_s *t) { return t->dir > 0 ? LEFT_X : RIGHT_X; }
static int32_t attackLine(const gs_team_s *t) { return t->dir > 0 ? RIGHT_X : LEFT_X; }
/* distance from a team's own goal line, in its own frame, px */
static int32_t uOf(const gs_team_s *t, int32_t x) { return t->dir > 0 ? (x >> 8) - LEFT_X : RIGHT_X - (x >> 8); }
static int32_t goalDist(const gs_player_s *p) { const gs_team_s *t = &TM[p->team]; return t->dir > 0 ? RIGHT_X - (p->x >> 8) : (p->x >> 8) - LEFT_X; }
/* inside the penalty area a team defends */
static int inOwnBox(int ti, int32_t x, int32_t y)
{
    const gs_team_s *t = &TM[ti];
    const int32_t px = x >> 8, py = y >> 8;
    if (py < BOX_Y0 || py > BOX_Y1) return 0;
    return t->dir > 0 ? (px >= LEFT_X - 4 && px <= LEFT_X + BOX_D) : (px <= RIGHT_X + 4 && px >= RIGHT_X - BOX_D);
}
static gs_player_s *keeperOf(int ti) { return &PL[ti * 6]; }
static int canAct(const gs_player_s *p) { return !p->off && (p->state == ST_NORMAL || p->state == ST_KICK); }
static int isDown(const gs_player_s *p)
{
    return p->off || p->state == ST_KNOCK || p->state == ST_LIE || p->state == ST_GETUP || p->state == ST_ZAP || p->state == ST_DIVE;
}
static int canTouch(const gs_player_s *p)
{
    return !p->off && p->nogo == 0 && (p->state == ST_NORMAL || p->state == ST_JUMP || p->state == ST_KICK || p->state == ST_CHARGE);
}
static gs_player_s *captainOf(void) { for (int i = 0; i < 6; i++) if (PL[i].captain) return &PL[i]; return &PL[4]; }
static int fromBehind(const gs_player_s *p, const gs_player_s *q) { return q->face * sgn(p->x - q->x) < 0; }
static void setText(char *dst, const char *src)
{
    size_t n = strlen(src);
    if (n > TEXT_N - 1) n = TEXT_N - 1;
    memcpy(dst, src, n);
    dst[n] = 0;
}
static void pop(int32_t x, int32_t y, const char *text, int32_t col)
{
    gs_pop_s *p = NULL;
    for (int i = 0; i < 12; i++) if (!POPS[i].alive) { p = &POPS[i]; break; }
    if (!p) { p = &POPS[0]; STATS.popOverflow++; for (int i = 1; i < 12; i++) if (POPS[i].t < p->t) p = &POPS[i]; }
    p->alive = 1; p->x = x; p->y = y; p->t = POP_T; setText(p->text, text); p->col = col;
}
static void dust(int32_t x, int32_t y, int32_t kind)
{
    gs_dust_s *d = NULL;
    for (int i = 0; i < 16; i++) if (!DUST[i].alive) { d = &DUST[i]; break; }
    if (!d) return;
    d->alive = 1; d->x = x; d->y = y; d->t = 18; d->kind = kind;
}
static void trail(int32_t x, int32_t y, int32_t z, int32_t kind)
{
    gs_trail_s *d = NULL;
    for (int i = 0; i < 24; i++) if (!TRAIL[i].alive) { d = &TRAIL[i]; break; }
    if (!d) return;
    d->alive = 1; d->x = x; d->y = y; d->z = z; d->t = 14; d->kind = kind;
}
static void banner(const char *text, int32_t col, const char *sub, int strip)
{
    setText(M.banner, text); M.bannerT = BANNER_T; M.bannerCol = col; setText(M.sub, sub ? sub : ""); M.strip = !!strip;
}
static int inPuddle(int32_t x, int32_t y)
{
    const int64_t px = x >> 8, py = y >> 8;
    for (int i = 0; i < M.pud; i++) {
        const int k = i * 4;
        const int64_t dx = px - PUD[k], dy = py - PUD[k + 1], rx = PUD[k + 2], ry = PUD[k + 3];
        if (dx * dx * ry * ry + dy * dy * rx * rx <= rx * rx * ry * ry) return 1;
    }
    return 0;
}
