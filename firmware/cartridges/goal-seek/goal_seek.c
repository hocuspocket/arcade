/* Goal Seek, cartridge 05, in C: the cartridge itself.

   games/goal-seek/game.js translated line by line against console.h and
   snd.h. This file is the one translation unit: the private header, then
   the parts in the order of the JavaScript's banners, then STEP, which is
   create() itself, the digest and the cart_t the shell launches. Every
   function in the parts is static and keeps its JavaScript name, so the
   two files can be read side by side. */
#define GS_UNITY 1
#include "gs.h"
#include "goal_seek.h"

#include "gs_rules.c"      /* COPY, MANUAL, PALETTE, PURE, COVER */
#include "gs_pitch.c"      /* ASSETS, SAVE, AUDIO, HELPERS */
#include "gs_paint.c"      /* PITCH, CAMERA */
#include "gs_ball.c"       /* BALL, the super shots */
#include "gs_players.c"    /* PLAYERS */
#include "gs_ai.c"         /* AI */
#include "gs_keepers.c"    /* KEEPERS, RULES */
#include "gs_match.c"      /* MATCH: the teams, kickoffs, set pieces and penalties */
#include "gs_match2.c"     /* MATCH: the shootout, the halves, the captain, the match's tick */
#include "gs_season.c"     /* SEASON, SCREENS, UPDATE */
#include "gs_draw.c"       /* DRAW: the match */
#include "gs_draw2.c"      /* DRAW: the frame and the screens */

/* =====================================================================
   STEP
   The dev entries. ?dev&start=match drops straight into a match, and
   away, venue, weather, seed, half, lineup, pens and month set it up;
   start=season with round=N starts a season part played on paper.
   ===================================================================== */
static int32_t argInt(const char *name)
{
    const char *v = con_arg(name);
    if (!v || !*v) return UNDEF;
    int32_t n = 0;
    for (const char *p = v; *p; p++) {
        const int d = (unsigned char)*p - 48;
        if (d < 0 || d > 9) return UNDEF;
        n = (int32_t)((uint32_t)n * 10u + (uint32_t)d);
    }
    return n;
}
/* list is one of the asset tables, read through its key field */
static int32_t argKey(const char *name, int count, const char *(*keyOf)(int))
{
    const char *v = con_arg(name);
    if (!v || !*v) return -1;
    char want[48];
    setText(want, v);
    for (int i = 0; i < count; i++) if (strcmp(keyOf(i), want) == 0) return i;
    const int32_t n = argInt(name);
    return n != UNDEF && n < count ? n : -1;
}
static const char *teamKey(int i) { return TEAMS[i].key; }
static const char *venueKey(int i) { return VENUES[i].key; }
static const char *weatherKey(int i) { return WEATHERS[i].key; }
static int argIs(const char *name, const char *want)
{
    const char *v = con_arg(name);
    return v && strcmp(v, want) == 0;
}
static int LINEUP_OK(void)
{
    uint8_t seen[12];
    memset(seen, 0, sizeof seen);
    for (int i = 0; i < 6; i++) { if (S.lineup[i] > 11 || seen[S.lineup[i]]) return 0; seen[S.lineup[i]] = 1; }
    return S.lineup[CAPTAIN_SLOT] == 0;
}
static void makeTeam(gs_team_s *t)
{
    memset(t, 0, sizeof *t);
    t->dir = 1; t->tactic = 1; t->passRate = 8; t->shootDist = 200; t->dirty = 2; t->press = 30; t->rush = 16; t->superUse = 8;
}
static void makePlayer(gs_player_s *p, int i)
{
    memset(p, 0, sizeof *p);
    p->i = i; p->team = i < 6 ? 0 : 1; p->slot = i % 6; p->tag = ""; p->face = 1; p->state = ST_NORMAL;
    p->spd = 8; p->pow = 8; p->ctl = 8; p->tkl = 8; p->kpr = 4; p->role = RO_HOLD; p->tapL = -99; p->tapR = -99; p->order = ORD_NONE;
}

/* create(): the console has just been reset by the shell, which loaded the
   save blob into c->save, the default palette and tick 0. Everything the
   JavaScript allocates in create() is static here and set again, because
   init runs on every launch from the menu; the pitch is con_alloc_big's,
   taken at the first launch and kept, and cleared as a new surface is. */
static void init(con_t *c)
{
    con = c;
    palDone = 0;
    loadPalette(con);

    /* ASSETS */
    assetsInit();
    memset(KIT, 0, sizeof KIT);

    /* STATE */
    memset(&S, 0, sizeof S);
    S.mode = MODE_TITLE; S.opp = 1; S.venue = -1; S.weather = -1; S.halfLen = 1;
    { static const uint8_t L0[6] = { 10, 6, 8, 4, 0, 1 }; memcpy(S.lineup, L0, 6); }
    S.seed = 0x60A1; S.musicSlot = -1; S.hitT = -1; S.kickT = -1; S.bounceT = -1;
    memset(&M, 0, sizeof M);
    M.phase = PH_WALKON; M.halfTicks = 9000; M.monthTicks = 1500; M.surf = &SURFACES[0]; M.wea = &WEATHERS[0];
    M.away = 1; M.restart = R_NONE; M.taker = -1; M.friendly = 1; M.kind = K_FRIENDLY; M.fixture = -1;
    M.so.winner = -1; M.so.kicker = -1; M.so.keeper = -1;
    makeTeam(&TM[0]); makeTeam(&TM[1]);
    for (int i = 0; i < 12; i++) makePlayer(&PL[i], i);
    memset(&B, 0, sizeof B);
    B.owner = -1; B.last = -1; B.passTo = -1; B.shot = -1; B.shooter = -1;
    memset(SHST, 0, sizeof SHST); memset(PRED, 0, sizeof PRED); memset(&PB, 0, sizeof PB); memset(&V, 0, sizeof V);
    memset(DUST, 0, sizeof DUST); memset(POPS, 0, sizeof POPS); memset(TRAIL, 0, sizeof TRAIL); memset(PUD, 0, sizeof PUD);
    for (int i = 0; i < 24; i++) { memset(&SCORERS[i], 0, sizeof SCORERS[i]); SCORERS[i].tag = ""; }
    nScorers = 0;
    memset(ORDER, 0, sizeof ORDER); memset(SKEY, 0, sizeof SKEY);
    memset(&STATS, 0, sizeof STATS);
    memset(ROWS, 0, sizeof ROWS); memset(ORDER8, 0, sizeof ORDER8); memset(QR, 0, sizeof QR); memset(CROSS, 0, sizeof CROSS); memset(PICK, 0, sizeof PICK);
    NEXT.home = 0; NEXT.away = 1; NEXT.venue = 0; NEXT.weather = 0; NEXT.kind = K_LEAGUE; NEXT.label[0] = 0; NEXT.fixture = -1;
    MENU_N = 0;
    titlePainted = 0;

    /* PITCH */
    if (!pitchData) pitchData = (uint8_t *)con_alloc_big((size_t)SURF_W * SURF_H);
    memset(pitchData, 0, (size_t)SURF_W * SURF_H);
    PITCH.w = SURF_W; PITCH.h = SURF_H; PITCH.data = pitchData;
    makeGoalSprite(&GOALF[0], LEFT_X - NET_D, LEFT_X);
    makeGoalSprite(&GOALF[1], RIGHT_X + NET_D, RIGHT_X);

    /* SAVE */
    memset(&SEA, 0, sizeof SEA);
    SEA.lineup = S.lineup; SEA.cupOpp = -1; SEA.otherSemi = -1; SEA.lastRound = -1;
    memcpy(SAVE, c->save, sizeof SAVE);
    if (SAVE[SV_MARK] != SAVE_MARK) { memset(SAVE, 0, sizeof SAVE); SAVE[SV_MARK] = SAVE_MARK; SAVE[SV_HALF] = 1; SAVE[SV_VERSION] = SAVE_VERSION; }
    S.halfLen = SAVE[SV_HALF] <= 2 ? SAVE[SV_HALF] : 1;
    unpackSeason(SAVE, &SEA);
    if (!SEA.on) { for (int i = 0; i < 28; i++) SEA.res[i] = -1; }
    if (!LINEUP_OK()) { static const uint8_t d[6] = { 10, 6, 8, 4, 0, 1 }; for (int i = 0; i < 6; i++) S.lineup[i] = d[i]; }

    /* STEP */
    if (con_dev()) {
        S.auto_ = argIs("auto", "1");
        S.over = argIs("over", "1");
        S.stayResult = argIs("stay", "1");
        const int32_t sd = argInt("seed");
        if (sd != UNDEF) S.seed = sd;
        const int32_t hl = argInt("half");
        if (hl != UNDEF && hl <= 2) S.halfLen = hl;
        /* lineup=GK,DEF,DEF,MID,FWD,FWD as squad indices; Sam Total (0) must be one of them */
        const char *lu = con_arg("lineup");
        if (lu && *lu) {
            int64_t pick[6];
            int np = 0, hasZero = 0, inRange = 1;
            const char *p = lu;
            while (np < 6) {
                int64_t n = 0;
                while (*p && *p != ',') { if (n < 1000000000000LL) n = n * 10 + ((unsigned char)*p - 48); p++; }
                pick[np++] = n;
                if (!*p) break;
                p++;
            }
            for (int i = 0; i < np; i++) { if (pick[i] == 0) hasZero = 1; if (!(pick[i] >= 0 && pick[i] < 12)) inRange = 0; }
            if (np == 6 && hasZero && inRange) for (int i = 0; i < 6; i++) S.lineup[i] = (uint8_t)pick[i];
        }
        S.autoSeason = argIs("autoseason", "1");
        if (argIs("start", "season")) {
            /* a fresh season; round=N plays the rounds before it on paper first */
            newSeason();
            const int32_t rd = argInt("round");
            if (rd != UNDEF) for (int r = 0; r < mn(rd, 7); r++) {
                const int f = r * 4, h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
                quickResult(fixtureSeed(f), TEAMS[h].rating, TEAMS[a].rating, QR);
                SEA.res[f] = (int16_t)((mn(QR[0], 15) << 4) | mn(QR[1], 15));
                simulateRound(r); SEA.round = r + 1; SEA.lastRound = r;
            }
            saveSeason();
            openLineup();
        }
        if (argIs("start", "match")) {
            int32_t away = argKey("away", GS_TEAM_COUNT, teamKey);
            if (away <= 0) away = 1;
            int32_t venue = argKey("venue", GS_VENUE_COUNT, venueKey);
            if (venue < 0) venue = TEAMS[away].venue;
            int32_t weather = argKey("weather", GS_WEATHER_COUNT, weatherKey);
            if (weather < 0) weather = VENUES[venue].weather;
            S.opp = away;
            const int pens = argIs("pens", "1");
            startMatch(0, away, venue, weather, (uint32_t)S.seed, pens ? K_PENALTIES : K_FRIENDLY);
            if (pens) startShootout();
            const int32_t mo = argInt("month");
            if (mo != UNDEF) { M.halfTicks = mx(600, mo * 6); M.monthTicks = fx_div(M.halfTicks, 6) >> 8; }
        }
    }
}

/* The digest the JavaScript hands HOCUS.run, slot for slot. */
static int digest(con_t *c, int32_t *DIGEST)
{
    (void)c;
    DIGEST[0] = S.mode; DIGEST[1] = M.phase; DIGEST[2] = M.t; DIGEST[3] = M.half; DIGEST[4] = M.clock; DIGEST[5] = M.month;
    DIGEST[6] = TM[0].score; DIGEST[7] = TM[1].score; DIGEST[8] = TM[0].points; DIGEST[9] = TM[1].points; DIGEST[10] = TM[0].allow; DIGEST[11] = TM[1].allow;
    DIGEST[12] = B.x; DIGEST[13] = B.y; DIGEST[14] = B.z; DIGEST[15] = B.vx; DIGEST[16] = B.vy; DIGEST[17] = B.vz; DIGEST[18] = B.owner;
    DIGEST[19] = (int32_t)(((uint32_t)B.shot << 8) | (uint32_t)(SHST[11] & 255)); DIGEST[20] = SHST[12]; DIGEST[21] = M.restart;
    DIGEST[22] = M.camX; DIGEST[23] = M.camY;
    int32_t states0 = 0, states1 = 0, sta0 = 0, sta1 = 0, air = 0, faces = 0;
    for (int i = 0; i < 12; i++) {
        const gs_player_s *p = &PL[i];
        DIGEST[24 + i * 2] = p->x; DIGEST[25 + i * 2] = p->y;
        if (i < 6) { states0 = states0 * 16 + p->state; sta0 += p->sta; } else { states1 = states1 * 16 + p->state; sta1 += p->sta; }
        if (p->z > 0) air |= (1 << i);
        if (p->face < 0) faces |= (1 << i);
    }
    DIGEST[48] = states0; DIGEST[49] = states1; DIGEST[50] = sta0; DIGEST[51] = sta1; DIGEST[52] = air; DIGEST[53] = faces;
    DIGEST[54] = B.passTo; DIGEST[55] = TM[0].tactic; DIGEST[56] = M.wx; DIGEST[57] = M.wy; DIGEST[58] = M.boltT; DIGEST[59] = STATS.fouls;
    DIGEST[60] = B.inNet; DIGEST[61] = TM[0].cleanT; DIGEST[62] = TM[1].cleanT; DIGEST[63] = S.tick;
    return 64;
}

void goal_seek_stats(goal_seek_stats_t *out)
{
    out->mode = S.mode; out->phase = M.phase; out->half = M.half; out->clock = M.clock;
    out->score[0] = TM[0].score; out->score[1] = TM[1].score;
    out->shots = STATS.shots; out->passes = STATS.passes; out->tackles = STATS.tackles; out->fouls = STATS.fouls;
    out->supers = STATS.supers; out->bolts = STATS.bolts; out->goals = STATS.goals; out->penalties = STATS.penalties;
    out->matches = STATS.matches; out->ticks = S.tick;
    out->seasonOn = SEA.on; out->round = SEA.round; out->cup = SEA.cup; out->champion = SEA.champion;
    out->so[0] = M.so.on ? M.so.goals[0] : -1; out->so[1] = M.so.on ? M.so.goals[1] : -1;
}

static void cover(con_t *c, int x, int y, int w, int h) { drawCover(c, x, y, w, h, (int)c->tick); }

const cart_t GOAL_SEEK_CART = {
    "goal-seek", TITLE, TAGLINE, BLURB,
    MANUAL, (int)(sizeof MANUAL / sizeof MANUAL[0]),
    init, update, draw, cover, digest,
};
