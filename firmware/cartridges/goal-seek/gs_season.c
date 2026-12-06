/* Goal Seek in C: SEASON, SCREENS and UPDATE, in the order
   games/goal-seek/game.js has them. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_season.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   SEASON
   Seven rounds of the round robin; the other fixtures of a round are
   simulated from team ratings with their own generator, so the match
   generator never moves. The top four go to the appeals.
   ===================================================================== */
static int32_t ROWS[8][8];
static uint8_t ORDER8[8], ORDERP[8];
static int16_t PRES[28];
static int32_t QR[2];
static uint32_t fixtureSeed(int f) { return hash2((int32_t)SEA.seed, f + 1, 0x5EA5); }
static uint8_t *table(void)
{
    leagueTable(SEASON.fixtures, SEA.res, 28, ROWS, 8, SEASON.win, SEASON.draw, SEASON.loss);
    return tableSort(ROWS, ORDER8, 8);
}
/* where we stood before the round just played */
static int prevPosition(void)
{
    for (int f = 0; f < 28; f++) PRES[f] = SEA.res[f];
    for (int k = 0; k < 4; k++) PRES[SEA.lastRound * 4 + k] = -1;
    leagueTable(SEASON.fixtures, PRES, 28, ROWS, 8, SEASON.win, SEASON.draw, SEASON.loss);
    tableSort(ROWS, ORDERP, 8);
    for (int i = 0; i < 8; i++) if (ORDERP[i] == 0) return i;
    return 7;
}
static int positionOf(int team) { table(); for (int i = 0; i < 8; i++) if (ORDER8[i] == team) return i; return 7; }
static void newSeason(void)
{
    SEA.on = 1; SEA.late = 0; SEA.round = 0; SEA.cup = 0; SEA.cupOpp = -1; SEA.otherSemi = -1; for (int i = 0; i < 28; i++) SEA.res[i] = -1;
    memset(SEA.sc, 0, sizeof SEA.sc);
    SEA.seed = hash2(S.seed, S.tick, 0x51A7) | 1u; SEA.champion = 0; SEA.finish = 0; SEA.lastRound = -1; SEA.out = 0; SEA.lostTie = 0;
    SAVE[SV_SEASONS] = (uint8_t)mn(255, SAVE[SV_SEASONS] + 1);
    saveSeason();
}
/* the fixture Hocus plays next, as [home, away, venue, weather, kind, label] */
static struct { int32_t home, away, venue, weather, kind; char label[TEXT_N]; int32_t fixture; } NEXT = { 0, 1, 0, 0, K_LEAGUE, "", -1 };
static void nextTie(void)
{
    if (SEA.cup == 0) {
        const int f = SEA.round * 4, h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
        NEXT.home = h; NEXT.away = a; NEXT.venue = TEAMS[h].venue; NEXT.weather = VENUES[NEXT.venue].weather; NEXT.kind = K_LEAGUE; NEXT.fixture = f;
        snprintf(NEXT.label, sizeof NEXT.label, "LEAGUE, ROUND %d OF 7", (int)(SEA.round + 1));
    } else {
        const int opp = SEA.cup == 3 ? SEASON.finalist : SEA.cupOpp;
        NEXT.kind = K_CUP; NEXT.fixture = -1;
        setText(NEXT.label, SEASON.appeals[SEA.cup - 1]);
        if (SEA.cup == 3) { NEXT.home = opp; NEXT.away = 0; NEXT.venue = TEAMS[opp].venue; }
        else {
            const int usHigher = positionOf(0) < positionOf(opp);
            NEXT.home = usHigher ? 0 : opp; NEXT.away = usHigher ? opp : 0; NEXT.venue = TEAMS[NEXT.home].venue;
        }
        NEXT.weather = VENUES[NEXT.venue].weather;
    }
}
static int oppOf(void) { return NEXT.home == 0 ? NEXT.away : NEXT.home; }
static void playTie(void)
{
    nextTie();
    M.fixture = NEXT.fixture; M.cupStage = SEA.cup;
    startMatch(NEXT.home, NEXT.away, NEXT.venue, NEXT.weather, hash2((int32_t)SEA.seed, (SEA.round << 4) + SEA.cup + (SEA.late ? 99 : 0), 77), NEXT.kind);
}
/* the rest of a league round, played on paper */
static void simulateRound(int r)
{
    for (int i = 1; i < 4; i++) {
        const int f = r * 4 + i, h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
        quickResult(fixtureSeed(f), TEAMS[h].rating + 1, TEAMS[a].rating, QR);
        SEA.res[f] = (int16_t)((mn(QR[0], 15) << 4) | mn(QR[1], 15));
    }
}
static int quickTie(int a, int b, int salt)
{
    quickResult(fixtureSeed(100 + salt), TEAMS[a].rating, TEAMS[b].rating, QR);
    if (QR[0] != QR[1]) return QR[0] > QR[1] ? a : b;
    return (hash2((int32_t)SEA.seed, salt, 9) & 1) ? a : b;
}
/* what the result means for the season */
static void matchOver(void)
{
    S.mode = MODE_RESULT; S.hold = 40; play(SFX.confirm);
    const int32_t ours = TM[0].score, theirs = TM[1].score;
    int won = ours > theirs;
    if (M.so.on && M.so.winner >= 0) won = M.so.winner == 0;
    if (M.kind == K_LEAGUE && SEA.on) {
        const int32_t homeGoals = M.home == 0 ? ours : theirs, awayGoals = M.home == 0 ? theirs : ours;
        SEA.res[M.fixture] = (int16_t)((mn(homeGoals, 15) << 4) | mn(awayGoals, 15));
        simulateRound(SEA.round);
        SEA.lastRound = SEA.round;
        SEA.round++;
        if (SEA.round >= 7) {
            const int pos = positionOf(0);
            SEA.finish = pos + 1;
            if (!SAVE[SV_BEST] || SEA.finish < SAVE[SV_BEST]) SAVE[SV_BEST] = (uint8_t)SEA.finish;
            if (pos < 4) {
                int others[4], no = 0;
                SEA.cup = 1; SEA.cupOpp = ORDER8[3 - pos];
                for (int i = 0; i < 4; i++) if (ORDER8[i] != 0 && ORDER8[i] != SEA.cupOpp) others[no++] = ORDER8[i];
                SEA.otherSemi = quickTie(others[0], others[1], 1);
            }
            else SEA.on = 0;
        }
        saveSeason();
    } else if (M.kind == K_CUP && SEA.on) {
        if (won) {
            if (SEA.cup == 1) { SEA.cup = 2; SEA.cupOpp = SEA.otherSemi; }
            else if (SEA.cup == 2) { SEA.cup = 3; SEA.cupOpp = SEASON.finalist; }
            else { SEA.cup = 4; SEA.champion = 1; SEA.on = 0; SAVE[SV_TROPHIES] = (uint8_t)mn(255, SAVE[SV_TROPHIES] + 1); }
            if (SEA.cup > SAVE[SV_BESTCUP]) SAVE[SV_BESTCUP] = (uint8_t)SEA.cup;
        } else if (!SEA.late) SEA.lostTie = 1;
        else { SEA.on = 0; SEA.lostTie = 0; SEA.out = 1; }
        saveSeason();
    }
}
/* where the result screen leads */
static void afterResult(void)
{
    if (M.kind == K_DEMO) { toTitle(); return; }
    if (M.kind == K_LEAGUE) { S.mode = MODE_TABLE; S.hold = 30; return; }
    if (M.kind == K_CUP) {
        if (SEA.champion) { S.mode = MODE_END; S.hold = 60; return; }
        if (SEA.lostTie || SEA.out) { S.mode = MODE_END; S.hold = 40; return; }
        S.mode = MODE_BRACKET; S.hold = 30; return;
    }
    openMenu();
}

/* =====================================================================
   SCREENS
   ===================================================================== */
static void toTitle(void) { S.mode = MODE_TITLE; S.idle = 0; S.hold = 20; }
static int MENU_ROWS[5], MENU_N;
static int *menuRows(void)
{
    MENU_N = 0;
    if (SEA.on) MENU_ROWS[MENU_N++] = 0;
    MENU_ROWS[MENU_N++] = 1; MENU_ROWS[MENU_N++] = 2; MENU_ROWS[MENU_N++] = 3; MENU_ROWS[MENU_N++] = 4;
    return MENU_ROWS;
}
static void openMenu(void) { S.mode = MODE_MENU; S.row = 0; S.hold = 12; menuRows(); }
static void updateMenu(void)
{
    const int *rows = menuRows();
    const int n = MENU_N;
    if (TAKE(BTN_UP)) { S.row = (S.row + n - 1) % n; play(SFX.move); }
    if (TAKE(BTN_DOWN)) { S.row = (S.row + 1) % n; play(SFX.move); }
    const int item = rows[S.row];
    if (item == 4 && (TAKE(BTN_LEFT) || TAKE(BTN_RIGHT))) { S.halfLen = (S.halfLen + 1) % 3; saveOptions(); play(SFX.move); }
    if (TAKE(BTN_B)) { toTitle(); play(SFX.back); return; }
    if (!((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0)) return;
    play(SFX.confirm);
    if (item == 0) openSeasonStep();
    else if (item == 1) { newSeason(); openLineup(); }
    else if (item == 2) { S.penMode = 0; openFriendly(); }
    else if (item == 3) { S.penMode = 1; openFriendly(); }
    else { S.halfLen = (S.halfLen + 1) % 3; saveOptions(); }
}
/* back into a season where it was left */
static void openSeasonStep(void)
{
    if (SEA.lostTie) { S.mode = MODE_END; S.hold = 20; return; }
    if (SEA.cup > 0) { S.mode = MODE_BRACKET; S.hold = 20; return; }
    if (SEA.round > 0) { S.mode = MODE_TABLE; S.hold = 20; return; }
    openLineup();
}
static void openLineup(void) { S.mode = MODE_LINEUP; S.row = 0; S.hold = 12; }
static void updateLineup(void)
{
    if (TAKE(BTN_UP)) { S.row = (S.row + 5) % 6; play(SFX.move); }
    if (TAKE(BTN_DOWN)) { S.row = (S.row + 1) % 6; play(SFX.move); }
    const int l = TAKE(BTN_LEFT), r = TAKE(BTN_RIGHT);
    if ((l || r) && S.row != CAPTAIN_SLOT) {
        /* the next man not already picked */
        int n = S.lineup[S.row];
        for (int k = 0; k < 12; k++) {
            n = (n + (r ? 1 : 11)) % 12;
            int used = 0;
            for (int i = 0; i < 6; i++) if (i != S.row && S.lineup[i] == n) used = 1;
            if (!used) break;
        }
        S.lineup[S.row] = (uint8_t)n;
        saveSeason();
        play(SFX.move);
    }
    if (TAKE(BTN_B)) { openMenu(); play(SFX.back); return; }
    if (((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) || (S.auto_ && S.hold <= 0)) { S.fixtureNext = 1; openFixture(); play(SFX.confirm); }
}
enum { FR_ROWS = 5 };
static int friendlyVenue(void) { return S.venue < 0 ? TEAMS[S.opp].venue : S.venue; }
static int friendlyWeather(void) { return S.weather < 0 ? VENUES[friendlyVenue()].weather : S.weather; }
static void openFriendly(void) { S.mode = MODE_FRIENDLY; S.row = 0; S.hold = 10; S.fixtureNext = 0; }
/* the JavaScript names the next tie in the status line here, through nextTie */
static void openFixture(void) { S.mode = MODE_FIXTURE; S.hold = 20; if (S.fixtureNext) nextTie(); }
static void kickOff(void)
{
    if (S.fixtureNext) { playTie(); return; }
    if (S.penMode) { startMatch(0, S.opp, friendlyVenue(), friendlyWeather(), (uint32_t)S.seed + (uint32_t)S.tick, K_PENALTIES); startShootout(); return; }
    startMatch(0, S.opp, friendlyVenue(), friendlyWeather(), (uint32_t)S.seed + (uint32_t)S.tick, K_FRIENDLY);
}
static void updateFriendly(void)
{
    if (TAKE(BTN_UP)) { S.row = (S.row + FR_ROWS - 1) % FR_ROWS; play(SFX.move); }
    if (TAKE(BTN_DOWN)) { S.row = (S.row + 1) % FR_ROWS; play(SFX.move); }
    const int l = TAKE(BTN_LEFT), r = TAKE(BTN_RIGHT);
    if (l || r) {
        const int d = r ? 1 : -1;
        if (S.row == 0) { S.opp += d; if (S.opp < 1) S.opp = GS_TEAM_COUNT - 1; if (S.opp >= GS_TEAM_COUNT) S.opp = 1; }
        else if (S.row == 1) { S.venue += d; if (S.venue < -1) S.venue = GS_VENUE_COUNT - 1; if (S.venue >= GS_VENUE_COUNT) S.venue = -1; }
        else if (S.row == 2) { S.weather += d; if (S.weather < -1) S.weather = GS_WEATHER_COUNT - 1; if (S.weather >= GS_WEATHER_COUNT) S.weather = -1; }
        else if (S.row == 3) { S.halfLen = (S.halfLen + 3 + d) % 3; saveOptions(); }
        play(SFX.move);
    }
    if (TAKE(BTN_B)) { openMenu(); play(SFX.back); return; }
    if ((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) { openFixture(); play(SFX.confirm); }
}
static void updateTable(void)
{
    if (!(((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) || (S.auto_ && S.hold <= 0))) { if (TAKE(BTN_B)) openMenu(); return; }
    play(SFX.confirm);
    if (SEA.cup > 0) { S.mode = MODE_BRACKET; S.hold = 30; return; }
    if (!SEA.on) { S.mode = MODE_END; S.hold = 40; return; }
    openLineup();
}
static void updateBracket(void)
{
    if (!(((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) || (S.auto_ && S.hold <= 0))) { if (TAKE(BTN_B)) openMenu(); return; }
    play(SFX.confirm);
    if (SEA.on && SEA.cup >= 1 && SEA.cup <= 3) openLineup();
    else { S.mode = MODE_END; S.hold = 40; }
}
static void updateEnd(void)
{
    if (SEA.lostTie) {
        if ((TAKE(BTN_START) || TAKE(BTN_A) || (S.auto_ && S.hold <= 0)) && S.hold <= 0) { SEA.lostTie = 0; SEA.late = 1; saveSeason(); play(SFX.confirm); openLineup(); return; }
        if (TAKE(BTN_B) && S.hold <= 0) { SEA.lostTie = 0; SEA.on = 0; SEA.out = 1; saveSeason(); play(SFX.back); return; }
        return;
    }
    if (((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) || (S.auto_ && S.hold <= 0 && !S.stayResult)) { SEA.out = 0; SEA.champion = 0; play(SFX.confirm); toTitle(); }
}
/* the title's attract match: AI on both sides until a button */
static void startDemo(void)
{
    const int opp = 1 + (int)(hash2(S.tick, 3, 1) % 8);
    startMatch(0, opp, TEAMS[opp].venue, VENUES[TEAMS[opp].venue].weather, (uint32_t)S.tick * 7919u, K_DEMO);
    M.halfTicks = 1800; M.monthTicks = 300;
}

/* =====================================================================
   UPDATE
   The JavaScript ends each update with snd.tick(); on the console the
   shell ticks the sound after the cartridge's update, so it is not called.
   ===================================================================== */
static int anyButton(void) { return TAKE(BTN_START) || TAKE(BTN_A) || TAKE(BTN_B) || TAKE(BTN_C); }
static void update(con_t *c)
{
    con = c;
    S.tick++;
    if (S.hold > 0) S.hold--;
    if (S.mode == MODE_MATCH) {
        if (M.kind == K_DEMO) {
            if (anyButton()) { toTitle(); return; }
            if (M.phase == PH_FULL || (M.half == 1 && M.clock > 1200)) { toTitle(); return; }
        } else if (TAKE(BTN_START)) {
            S.paused = !S.paused;
            if (S.paused) snd_music_pause(); else snd_music_resume();
        }
        if (S.paused) return;
        if (M.kind != K_DEMO && TAKE(BTN_SELECT)) { gs_team_s *t = &TM[0]; t->tactic = (t->tactic + 1) % 3; pop(160, -1, TACTIC_NAME[t->tactic], PAL.mint); play(SFX.move); }
        updateMatch();
        wantMusic(M.kind == K_DEMO ? MS_TITLE : (M.final_ ? MS_FINAL : MS_MATCH));
    } else if (S.mode == MODE_TITLE) {
        S.idle++;
        wantMusic(MS_TITLE);
        if ((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) { openMenu(); play(SFX.confirm); }
        else if (S.auto_ && S.idle > 30) openMenu();
        else if (S.idle > 900 && !S.auto_) { S.idle = 0; startDemo(); }
    } else if (S.mode == MODE_MENU) {
        wantMusic(MS_TITLE);
        if (S.auto_ && S.hold <= 0) {
            /* the measuring bot plays the season if there is one, a friendly otherwise */
            if (S.autoSeason) { if (SEA.on) openSeasonStep(); else { newSeason(); openLineup(); } }
            else { S.penMode = 0; openFriendly(); }
        } else updateMenu();
    } else if (S.mode == MODE_LINEUP) {
        wantMusic(MS_TITLE);
        updateLineup();
    } else if (S.mode == MODE_FRIENDLY) {
        wantMusic(MS_TITLE);
        updateFriendly();
        if (S.auto_ && S.hold <= 0) openFixture();
    } else if (S.mode == MODE_FIXTURE) {
        if (TAKE(BTN_B)) { if (S.fixtureNext) openLineup(); else openFriendly(); play(SFX.back); }
        else if (((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) || (S.auto_ && S.hold <= 0)) { kickOff(); play(SFX.whistle); }
    } else if (S.mode == MODE_RESULT) {
        wantMusic(MS_TITLE);
        if (((TAKE(BTN_START) || TAKE(BTN_A)) && S.hold <= 0) || (S.auto_ && S.hold <= 0 && !S.stayResult)) { play(SFX.confirm); afterResult(); }
    } else if (S.mode == MODE_TABLE) { wantMusic(MS_TITLE); updateTable(); }
    else if (S.mode == MODE_BRACKET) { wantMusic(MS_TITLE); updateBracket(); }
    else if (S.mode == MODE_END) { wantMusic(MS_TITLE); updateEnd(); }
}
