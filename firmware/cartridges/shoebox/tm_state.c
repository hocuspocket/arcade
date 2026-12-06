/* Shoebox in C: AUDIO, MUSIC and STATE, in game.js's order. Part of shoebox.c. */
#ifndef TM_UNITY
#error "tm_state.c is part of shoebox.c and is compiled through it"
#endif

/* =====================================================================
   AUDIO
   The square-wave bleeper as chip rows. Each effect is the tones game.js
   plays, read from a recording AudioContext with their setTimeout delays and
   converted by tools/build-shoebox.js (its header has the rule). A lone tone
   with no delay is a note now; the rest are sequences the console schedules.
   Muting belongs to the shell (snd_set_muted).
   ===================================================================== */
static int wakaFlip;
static void play(const tm_sfx_t *s)
{
    const snd_row_t *r = s->rows;
    if (s->n == 1 && r->dt == 0) snd_note(r->ch, r->freq, r->len, r->vol, r->env);
    else snd_seq(r, s->n);
}
static void Snd_waka(void) { wakaFlip ^= 1; play(&tm_sfx_waka[wakaFlip]); }
static void Snd_power(void) { play(&tm_sfx_power); }
static void Snd_eat(void) { play(&tm_sfx_eat); }
static void Snd_bonus(void) { play(&tm_sfx_bonus); }
static void Snd_die(void) { play(&tm_sfx_die); }
static void Snd_clear(void) { play(&tm_sfx_clear); }
static void Snd_start(void) { play(&tm_sfx_start); }
static void Snd_sting(void) { play(&tm_sfx_sting); }
static void Snd_hunt(void) { play(&tm_sfx_hunt); }
static void Snd_filed(void) { play(&tm_sfx_filed); }

/* =====================================================================
   MUSIC
   One looping theme through the stream channel. bgm.paused is the <audio>
   element's flag, which drawAttract() reads for its hint; on a console
   nothing blocks playback, so the hint never shows, as in the emulator once
   a key has been pressed. Each call is the one snd_music call its JS twin
   stands for.
   ===================================================================== */
static struct { int wanted, paused; } bgm;
static void Bgm_play(void) { bgm.wanted = 1; bgm.paused = 0; snd_music(tm_theme); }
static void Bgm_stop(int ms)
{
    bgm.wanted = 0;
    snd_music_stop((ms * 3 + 25) / 50);          /* ms to ticks, rounded */
    bgm.paused = 1;
}
static void Bgm_pause(void) { snd_music_pause(); bgm.paused = 1; }
static void Bgm_resume(void) { snd_music_resume(); if (bgm.wanted) bgm.paused = 0; }
static int Bgm_playing(void) { return !bgm.paused; }

/* =====================================================================
   STATE
   The sprites were compiled by the asset tool; these are compile()'s cache
   lookups. blit() puts a sprite's (5, 6) on the rounded point.
   ===================================================================== */
static const con_sprite_t *pacSprite(int dir, int frame) { return &tm_spr_pac[dir][frame]; }
static const con_sprite_t *insSprite(int idx, int dir, int frame) { return &tm_spr_ins[idx][dir][frame]; }
static const con_sprite_t *frightSprite(int flash, int frame) { return &tm_spr_fright[flash ? 1 : 0][frame]; }
static const con_sprite_t *caseSprite(void) { return &tm_spr_case; }
static void blit(const con_sprite_t *s, double cx, double cy) { con_blit(con, s, js_round(cx), js_round(cy), 0, NULL); }

static int frightSecs(void)
{
    const int i = S.level - 1 < TM_FRIGHT_SECS_N - 1 ? S.level - 1 : TM_FRIGHT_SECS_N - 1;
    return tm_fright_secs[i];
}
static int bonusValue(void)
{
    const int i = S.level - 1 < TM_BONUS_VALUE_N - 1 ? S.level - 1 : TM_BONUS_VALUE_N - 1;
    return tm_bonus_value[i];
}
static double ghostSpeed(void)
{
    const double v = 1.20 + (S.level - 1) * 0.07;
    return v < 1.70 ? v : 1.70;
}
/* the last receipts of a return carry a surcharge: the Assessor stops going back to his desk and speeds up */
static int surcharge(void) { return S.owed <= 150 ? 2 : (S.owed <= 400 ? 1 : 0); }
static void addScore(int v)
{
    const int was = S.score;
    S.score += v;
    if ((was < 5000 && S.score >= 5000) || (was < 15000 && S.score >= 15000)) {
        S.lives++;
        pushPopup(S.pac.m.x, S.pac.m.y - 10, 80, -1, TM_C_pac);   /* text -1 is "1UP" */
        Snd_clear();
    }
}
static void taxYear(char *out, size_t n)
{
    const int a = 24 + (S.level - 1);
    char x[8], y[8];
    pad(x, sizeof x, a % 100, 2);
    pad(y, sizeof y, (a + 1) % 100, 2);
    snprintf(out, n, "%s/%s", x, y);
}

static int wrapCol(int c) { return ((c % COLS) + COLS) % COLS; }
static char at(int c, int r)
{
    if (r < 0 || r >= ROWS) return '#';
    return grid[r][wrapCol(c)];
}
static int isWall(int c, int r) { const char ch = at(c, r); return ch == '#' || ch == '-'; }

static void buildGrid(void)
{
    const char (*src)[TM_COLS + 1] = (S.level >= 3 && S.level % 2 == 1) ? tm_maze_b : tm_maze_src;
    for (int r = 0; r < ROWS; r++) memcpy(grid[r], src[r], COLS);
    mazeCacheFlash = -1;
    grid[12][13] = ' ';                          /* player start tile carries no receipt */
    S.dots = 0; S.owed = 0;
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS; c++) {
        if (grid[r][c] == '.') { S.dots++; S.owed += 10; }
        else if (grid[r][c] == 'o') { S.dots++; S.owed += 50; }
    }
    S.dotsEaten = 0;
}

static void mkPac(void)
{
    pac_t *p = &S.pac;
    p->m.x = 13 * T + T / 2; p->m.y = 12 * T + T / 2; p->m.dir = LEFT; p->m.want = LEFT;
    p->speed = 1.45; p->anim = 0; p->dead = 0;
}

static void mkGhosts(void)
{
    static const int seats[4][2] = { { DOOR_X, DOOR_Y }, { DOOR_X, HOUSE_Y }, { 10 * T + T / 2, HOUSE_Y }, { 15 * T + T / 2, HOUSE_Y } };
    for (int i = 0; i < 4; i++) {
        const tm_ghost_def_t *d = &tm_ghost_defs[i];
        ghost_t *g = &S.ghosts[i];
        g->idx = i; g->corner[0] = d->corner[0]; g->corner[1] = d->corner[1];
        g->m.x = seats[i][0]; g->m.y = seats[i][1];
        g->m.dir = i == 0 ? LEFT : UP; g->m.want = LEFT;
        g->state = i == 0 ? G_OUT : G_HOUSE;
        g->releaseDots = d->releaseDots;
        g->houseT = i == 1 ? 40 : 90 + i * 70;
        g->bob = tm_random() * 3.141592653589793 * 2;
        g->fright = 0; g->eaten = 0; g->phase = 0;
    }
}

static void resetActors(void)
{
    mkPac();
    mkGhosts();
    S.frightT = 0; S.frightChain = 0;
    S.modeIdx = 0; S.modeT = 0; S.tell = 0;
    S.npopups = 0; S.freeze = 0;
}

static void startLevel(void)
{
    buildGrid();
    resetActors();
    S.bonusT = 0; S.bonusShownAt = 0;
    S.lost = 0;
    S.mode = M_READY; S.t = 0;
}

static void newGame(void)
{
    /* Math.random has no seed in a browser, so every game there is new. On
       the console, outside a replay, the title's tick when the player starts
       is mixed into the generator for the same effect. */
    if (!con_dev()) con_seed(con, con->rng ^ ((uint32_t)S.tick * 2654435761u));
    S.score = 0; S.lives = 3; S.level = 1;
    /* ?dev&level=N starts every game in year N, so a replay reaches the later
       years' speeds and windows; game.js has no such switch and the headless
       runner sets S.level at the same point */
    if (con_dev()) {
        const char *lv = con_arg("level");
        int n = 0;
        for (const char *q = lv; q && *q >= '0' && *q <= '9'; q++) n = n * 10 + (*q - '0');
        if (n > 0) S.level = n;
    }
    startLevel();
    Snd_start(); Bgm_play();
}
