/* Goal Seek in C: DRAW, the match's frame and every screen, in the order
   games/goal-seek/game.js has them. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_draw2.c is part of goal_seek.c and is compiled through it"
#endif

static void promptUp(const char *txt, int32_t up)
{
    const int32_t w = con_text_w(con, txt, 1), y = H - 37 - up;
    con_rect(con, 160 - (w >> 1) - 4, y, w + 8, 12, PAL.panel);
    con_text(con, txt, 160 - (w >> 1), y + 3, PAL.amber, 1);
}
static void prompt(const char *txt) { promptUp(txt, 0); }
static void drawMatch(void)
{
    const int32_t cx = M.camX, cy = M.camY;
    if (M.shake > 0) {
        const int32_t a = M.shake >> 2, s = (M.shake & 1) ? 1 : -1;
        M.camX = clamp(cx + s * a, 0, CAM_MAX_X); M.camY = clamp(cy - s * (a >> 1), 0, CAM_MAX_Y);
    }
    con_clip_off(con);
    con_layer(con, &PITCH, M.camX, M.camY, 0, HUD_H, W, VIEW_H);
    con_clip(con, 0, HUD_H, W, VIEW_H);
    drawShadows();
    drawFx();
    drawEntities();
    drawWeather();
    drawCursor();
    drawPops();
    drawMinimap();
    if (M.phase == PH_PEN && !M.aiCap) {
        const gs_player_s *k = &PL[M.taker];
        if (TM[k->team].human) prompt("UP OR DOWN TO AIM, A TO SHOOT");
        else if (TM[k->team ^ 1].human) prompt("HOLD UP OR DOWN TO DIVE THAT WAY");
    }
    if (M.phase == PH_KICKOFF && PL[M.taker].human) {
        prompt("B TO KICK OFF");
        if (M.intro && M.half == 0 && M.clock == 0 && TM[0].score + TM[1].score == 0) {
            promptUp("A SHOOT   B PASS   C JUMP", 14);
            promptUp("HOLD A DIRECTION WITH B TO PASS THAT WAY", 28);
        }
    }
    if (M.teach > 0 && M.phase == PH_PLAY) {
        promptUp("A SLIDES AT THE BALL, B CHARGES THE MAN", 14);
        promptUp("HIT THE BALL OR IT IS A FOUL: THE CARD COUNTS", 0);
    }
    if (M.cardT > 0) {
        const int32_t cx0 = M.cardX + (M.cardY >> 2) - M.camX - 3, cy0 = HUD_H + M.cardY - M.camY - 44;
        con_rect(con, cx0 - 1, cy0 - 1, 8, 11, PAL.ink); con_rect(con, cx0, cy0, 6, 9, M.cardCol);
    }
    if (M.goalFlash > 0) {
        const int32_t g = M.goalFlash, col = (g & 4) ? PAL.white : PAL.gold;
        for (int32_t k = 0; k < (g >> 3) + 1; k++) con_frame(con, k, HUD_H + k, W - 2 * k, H - HUD_H - 2 * k, col);
    }
    if (M.phase == PH_SET && PL[M.taker].human && M.restart != R_GOALKICK) prompt(M.restart == R_THROW ? "B TO THROW IT IN" : (M.restart == R_CORNER ? "UP OR DOWN AIMS  B CROSSES" : (goalDist(&PL[M.taker]) < FK_RANGE ? "UP OR DOWN BENDS IT  B SHOOTS" : "B TO PLAY IT")));
    con_clip_off(con);
    drawBanner();
    drawHud();
    if (S.paused) {
        con_rect(con, 96, 104, 128, 32, PAL.panel); con_frame(con, 96, 104, 128, 32, PAL.mint);
        con_text_c(con, "PAUSED", 160, 110, PAL.white, 2);
    }
    if (M.kind == K_DEMO && ((S.tick >> 5) & 1)) con_text_c(con, "DEMO  PRESS START", 160, H - 34, PAL.white, 1);
    if (S.over) drawDev();
    M.camX = cx; M.camY = cy;
}
static void drawDev(void)
{
    char buf[96];
    snprintf(buf, sizeof buf, "PH %d T %d CLK %d OWN %d PT %d SH %d", (int)M.phase, (int)M.t, (int)M.clock, (int)B.owner, (int)B.passTo, (int)B.shot);
    con_text(con, buf, 2, 22, PAL.white, 1);
    for (int i = 0; i < 12; i++) {
        const gs_player_s *p = &PL[i];
        const int32_t sx = screenX(p->x, p->y), sy = screenY(p->y, p->z);
        if (sx > 0 && sx < W - 8 && sy > 30 && sy < H) con_text(con, itos(p->role, buf), sx - 2, sy + 2, PAL.amber, 1);
    }
}
/* the title: the lawn at Hurlingham under the name, painted at the first
   title frame and kept; draw keeps this flag, as the JavaScript's does */
static int titlePainted;
static void drawTitle(void)
{
    if (!titlePainted) { M.venue = 2; paintPitch(2, 0, 7); loadScenery(con, 2, 256, 256, 256); titlePainted = 1; }
    const int32_t cx = 200 + (fx_sin((S.tick >> 2) & 255) >> 3);
    con_layer(con, &PITCH, cx, 0, 0, 0, W, H);
    con_rect(con, 0, 70, W, 74, PAL.panel);
    con_hline(con, 0, 70, W, PAL.mint); con_hline(con, 0, 143, W, PAL.mint);
    con_text_c(con, TITLE, 162, 82, PAL.ink, 4);
    con_text_c(con, TITLE, 160, 80, PAL.mint, 4);
    con_text_c(con, "HOCUS FC V THE SCHEMES", 160, 116, PAL.amber, 1);
    con_text_c(con, "CARTRIDGE 05", 160, 128, PAL.grey, 1);
    if ((S.tick >> 5) & 1) con_text_c(con, "PRESS START", 160, 186, PAL.white, 2);
    const int32_t run = (S.tick >> 3) & 3, x = ((S.tick * 2) % (W + 60)) - 30;
    kitRemap(KIT[0], 0, 0, -1, 0, 1);
    const gs_body_t *b = &BODY[F_RUN + run];
    con_blit(con, &b->s, x, 168, 0, KIT[0]);
    con_blit(con, &HEADS[1][0], x + (b->nx - b->s.ax), 168 + (b->ny - b->s.ay), 0, KIT[0]);
    con_blit(con, &SPR.ball[(S.tick >> 2) & 3], x + 10, 168, 0, NULL);
}
static void row(int y, const char *label, const char *value, int on)
{
    if (on) { con_rect(con, 30, y - 4, 260, 16, PAL.panelHi); con_frame(con, 30, y - 4, 260, 16, PAL.mint); }
    con_text(con, label, 40, y, on ? PAL.white : PAL.grey, 1);
    con_text_r(con, value, 280, y, on ? PAL.amber : PAL.white, 1);
}
static const char *const HALF_NAME[3] = { "SHORT", "STANDARD", "LONG" };
/* a weather or surface key, upper case as the JavaScript's toUpperCase makes it */
static const char *upper(const char *s, char *buf, size_t n)
{
    size_t i = 0;
    for (; s[i] && i + 1 < n; i++) buf[i] = (char)(s[i] >= 'a' && s[i] <= 'z' ? s[i] - 32 : s[i]);
    buf[i] = 0;
    return buf;
}
static void drawFriendly(void)
{
    char buf[TEXT_N * 2], up[TEXT_N];
    con_clear(con, PAL.panel);
    con_text_c(con, S.penMode ? "PENALTIES" : "FRIENDLY", 160, 24, PAL.mint, 2);
    con_text_c(con, S.penMode ? "FIVE EACH, THEN SUDDEN DEATH." : "A PRACTICE MATCH. NO POINTS, NO TABLE.", 160, 46, PAL.grey, 1);
    row(76, "OPPONENT", TEAMS[S.opp].name, S.row == 0);
    if (S.venue < 0) snprintf(buf, sizeof buf, "HOME GROUND: %s", VENUES[friendlyVenue()].name);
    row(96, "VENUE", S.venue < 0 ? buf : VENUES[S.venue].name, S.row == 1);
    if (S.weather < 0) snprintf(buf, sizeof buf, "USUAL: %s", upper(WEATHERS[friendlyWeather()].key, up, sizeof up));
    row(116, "WEATHER", S.weather < 0 ? buf : upper(WEATHERS[S.weather].key, up, sizeof up), S.row == 2);
    row(136, "HALVES", HALF_NAME[S.halfLen], S.row == 3);
    row(164, "", "KICK OFF", S.row == 4);
    con_text_c(con, "LEFT AND RIGHT CHANGE, START PLAYS, B GOES BACK", 160, 214, PAL.grey, 1);
}
static void drawFixture(void)
{
    char buf[TEXT_N * 2 + 4], u1[TEXT_N], u2[TEXT_N];
    con_clear(con, PAL.panel);
    const char *label;
    int home, away, v, we;
    if (S.fixtureNext) { nextTie(); label = NEXT.label; home = NEXT.home; away = NEXT.away; v = NEXT.venue; we = NEXT.weather; }
    else { label = S.penMode ? "PENALTIES" : "FRIENDLY"; home = 0; away = S.opp; v = friendlyVenue(); we = friendlyWeather(); }
    con_text_c(con, label, 160, 30, PAL.amber, 1);
    if (S.fixtureNext && SEA.late && SEA.cup > 0) con_text_c(con, "LATE APPEAL: THE TIE IS REHEARD", 160, 42, PAL.red, 1);
    con_text_c(con, TEAMS[home].name, 160, 62, home == 0 ? PAL.mint : PAL.white, 2);
    con_text_c(con, "V", 160, 86, PAL.grey, 1);
    con_text_c(con, TEAMS[away].name, 160, 100, away == 0 ? PAL.mint : PAL.white, 2);
    con_text_c(con, VENUES[v].name, 160, 140, PAL.white, 1);
    snprintf(buf, sizeof buf, "%s, %s", upper(SURFACES[VENUES[v].surface].key, u1, sizeof u1), upper(WEATHERS[we].key, u2, sizeof u2));
    con_text_c(con, buf, 160, 154, PAL.grey, 1);
    if (S.fixtureNext && SEA.cup > 0) con_text_c(con, "A DRAW GOES TO PENALTIES", 160, 168, PAL.grey, 1);
    if ((S.tick >> 5) & 1) con_text_c(con, "PRESS START", 160, 196, PAL.white, 2);
}
static const char *ordinal(int32_t n, char *buf, size_t size)
{
    snprintf(buf, size, "%d%s", (int)n, n == 1 ? "ST" : (n == 2 ? "ND" : (n == 3 ? "RD" : "TH")));
    return buf;
}
static void drawMenu(void)
{
    char buf[TEXT_N], ord[16];
    con_clear(con, PAL.panel);
    con_text_c(con, TITLE, 161, 21, PAL.ink, 3);
    con_text_c(con, TITLE, 160, 20, PAL.mint, 3);
    const int *rows = menuRows();
    for (int i = 0; i < MENU_N; i++) {
        const int it = rows[i], y = 64 + i * 22, on = S.row == i;
        const char *label, *value = "";
        if (it == 0) {
            label = "CONTINUE SEASON";
            if (SEA.lostTie) value = "LATE APPEAL";
            else if (SEA.cup > 0) value = SEASON.appeals[mn(SEA.cup, 3) - 1];
            else { snprintf(buf, sizeof buf, "ROUND %d OF 7", (int)(SEA.round + 1)); value = buf; }
        }
        else if (it == 1) { label = "NEW SEASON"; value = SEA.on ? "STARTS OVER" : "SEVEN ROUNDS AND THE APPEALS"; }
        else if (it == 2) { label = "FRIENDLY"; value = "ANY SIDE, ANY GROUND"; }
        else if (it == 3) { label = "PENALTIES"; value = "A SHOOTOUT ON ITS OWN"; }
        else { label = "HALVES"; value = HALF_NAME[S.halfLen]; }
        row(y, label, value, on);
    }
    const int best = SAVE[SV_BEST], cups = SAVE[SV_BESTCUP];
    char line[128];
    snprintf(line, sizeof line, "TROPHIES %d   BEST FINISH %s   BEST CUP RUN %s", (int)SAVE[SV_TROPHIES], best ? ordinal(best, ord, sizeof ord) : "-",
             cups ? SEASON.appeals[mn(cups, 3) - 1] : "-");
    con_text_c(con, line, 160, 196, PAL.grey, 1);
    con_text_c(con, "START CHOOSES, B GOES BACK", 160, 214, PAL.greyD, 1);
}
static void statBar(int x, int y, const char *label, int32_t v)
{
    con_text(con, label, x, y, PAL.grey, 1);
    con_rect(con, x + 22, y + 1, 45, 5, PAL.greyD);
    con_rect(con, x + 22, y + 1, v * 3, 5, v >= 12 ? PAL.mint : (v >= 9 ? PAL.green : PAL.amber));
}
static void drawLineup(void)
{
    static const char *const NAT[4] = { "GK", "DEF", "MID", "FWD" };
    char buf[128];
    con_clear(con, PAL.panel);
    nextTie();
    const int opp = oppOf();
    con_text(con, "LINEUP", 8, 6, PAL.mint, 2);
    con_text_r(con, NEXT.label, 312, 6, PAL.amber, 1);
    snprintf(buf, sizeof buf, "V %s%s", TEAMS[opp].name, NEXT.home == 0 ? ", AT HOME" : ", AWAY");
    con_text_r(con, buf, 312, 16, PAL.white, 1);
    const gs_pdef_t *squad = SQUADS[0];
    for (int i = 0; i < 6; i++) {
        const gs_pdef_t *d = &squad[S.lineup[i]];
        const int y = 36 + i * 18, on = S.row == i;
        if (on) { con_rect(con, 6, y - 4, 188, 16, PAL.panelHi); con_frame(con, 6, y - 4, 188, 16, PAL.mint); }
        con_text(con, SLOT_NAME[i], 12, y, PAL.grey, 1);
        con_text(con, d->name, 38, y, i == CAPTAIN_SLOT ? PAL.amber : PAL.white, 1);
        const char *nat = NAT[d->pos];
        if (strcmp(nat, SLOT_NAME[i]) != 0) { snprintf(buf, sizeof buf, "(%s)", nat); con_text_r(con, buf, 190, y, PAL.red, 1); }
    }
    const gs_pdef_t *d = &squad[S.lineup[S.row]];
    con_frame(con, 200, 32, 116, 106, PAL.greyD);
    con_text(con, d->tag, 206, 38, PAL.white, 1);
    statBar(206, 52, "SPD", d->spd); statBar(206, 62, "POW", d->pow); statBar(206, 72, "CTL", d->ctl);
    statBar(206, 82, "TKL", d->tkl); statBar(206, 92, "STA", d->sta); statBar(206, 102, "KPR", d->kpr);
    con_text(con, "SUPER SHOT", 206, 116, PAL.grey, 1);
    con_text(con, SHOTS.names[d->shot], 206, 126, PAL.gold, 1);
    char bench[160];
    size_t bl = 0;
    bench[0] = 0;
    for (int k = 0; k < 12; k++) {
        int used = 0;
        for (int i = 0; i < 6; i++) if (S.lineup[i] == k) used = 1;
        if (!used) bl += (size_t)snprintf(bench + bl, sizeof bench - bl, "%s%s", bl ? ", " : "", squad[k].tag);
        if (bl >= sizeof bench) bl = sizeof bench - 1;
    }
    con_text(con, "BENCH", 12, 150, PAL.grey, 1);
    con_text(con, bench, 12, 162, PAL.white, 1);
    if (S.row == CAPTAIN_SLOT) con_text_c(con, "THE CAPTAIN ALWAYS PLAYS UP FRONT", 160, 188, PAL.amber, 1);
    con_text_c(con, "UP, DOWN: A PLACE    LEFT, RIGHT: THE MAN", 160, 204, PAL.grey, 1);
    con_text_c(con, "START KICKS OFF, B FOR THE MENU", 160, 216, PAL.grey, 1);
}
static void drawConfetti(int n)
{
    const int CONF[4] = { PAL.gold, PAL.mint, PAL.red, PAL.white };
    for (int i = 0; i < n; i++) {
        const uint32_t h = hash2(i, 0, 0xC0F1);
        const int32_t x = (int32_t)((h >> 4) % 320), sp = 1 + (int32_t)(h & 3);
        const int32_t y = (int32_t)((((h >> 12) % 240) + (uint32_t)((S.tick * sp) >> 1)) % 240);
        con_rect(con, x, y, 2, 3, CONF[(h >> 20) & 3]);
    }
}
/* the standing strip under the table: place, points and the move since last week */
static void drawStanding(const uint8_t *order, int prev)
{
    char buf[48], ord[16];
    int pos = 0;
    for (int i = 0; i < 8; i++) if (order[i] == 0) pos = i;
    const int final = SEA.round >= 7, flash = S.hold > 0 && ((S.hold >> 2) & 1);
    const char *move;
    int bg = PAL.panelHi, fg = PAL.white;
    if (final) {
        move = pos == 0 ? "CHAMPIONS" : (pos < 4 ? "TOP FOUR" : "SEASON OVER");
        if (pos == 0) { bg = PAL.gold; fg = PAL.ink; } else if (pos < 4) { bg = PAL.mint; fg = PAL.ink; } else { bg = PAL.greyD; }
    } else if (SEA.lastRound == 0) move = "OPENING WEEK";
    else if (pos < prev) { snprintf(buf, sizeof buf, "UP %d", prev - pos); move = buf; bg = PAL.mint; fg = PAL.ink; }
    else if (pos > prev) { snprintf(buf, sizeof buf, "DOWN %d", pos - prev); move = buf; bg = PAL.red; }
    else move = "NO CHANGE";
    con_rect(con, 6, 178, 308, 18, flash ? PAL.white : bg);
    char line[64];
    snprintf(line, sizeof line, "%s  %d PTS", ordinal(pos + 1, ord, sizeof ord), (int)ROWS[0][7]);
    con_text(con, line, 12, 182, fg, 2);
    con_text_r(con, move, 308, 182, fg, 2);
}
static void drawTable(void)
{
    static const int COLS[7] = { 166, 184, 202, 220, 244, 268, 300 };
    static const char *const HEAD[7] = { "P", "W", "D", "L", "F", "A", "PTS" };
    char buf[64];
    con_clear(con, PAL.panel);
    const int prev = SEA.lastRound > 0 ? prevPosition() : -1;
    const uint8_t *order = table();
    if (SEA.round >= 7 && order[0] == 0 && ((S.tick >> 2) & 1)) drawConfetti(24);
    con_text(con, "LEAGUE TABLE", 8, 6, PAL.mint, 2);
    if (SEA.round >= 7) con_text_r(con, "FINAL TABLE", 312, 10, PAL.amber, 1);
    else { snprintf(buf, sizeof buf, "AFTER ROUND %d OF 7", (int)SEA.round); con_text_r(con, buf, 312, 10, PAL.amber, 1); }
    const int y0 = 30;
    con_text(con, "TEAM", 30, y0, PAL.grey, 1);
    for (int c = 0; c < 7; c++) con_text_r(con, HEAD[c], COLS[c], y0, PAL.grey, 1);
    for (int i = 0; i < 8; i++) {
        const int t = order[i], y = y0 + 12 + i * 12;
        const int32_t *R = ROWS[t];
        if (t == 0) con_rect(con, 6, y - 2, 308, 11, PAL.panelHi);
        con_text_r(con, itos(i + 1, buf), 22, y, i < 4 ? PAL.mint : PAL.grey, 1);
        con_text(con, TEAMS[t].name, 30, y, t == 0 ? PAL.amber : PAL.white, 1);
        for (int c = 0; c < 7; c++) con_text_r(con, itos(R[c + 1 == 7 ? 7 : c + 1], buf), COLS[c], y, c == 6 ? PAL.white : PAL.grey, 1);
        if (i == 3) con_hline(con, 6, y + 10, 308, PAL.mint);
    }
    if (SEA.lastRound >= 0) {
        const int r = SEA.lastRound;
        snprintf(buf, sizeof buf, "ROUND %d", r + 1);
        con_text(con, buf, 8, 142, PAL.grey, 1);
        /* form guide: Hocus's last five league results, oldest first */
        int form[28], nf = 0;
        for (int f = 0; f < 28 && f <= r * 4 + 3; f++) {
            const int res = SEA.res[f], fh = SEASON.fixtures[f * 2], fa = SEASON.fixtures[f * 2 + 1];
            if (res < 0 || (fh != 0 && fa != 0)) continue;
            const int us = fh == 0 ? (res >> 4) & 15 : res & 15, them = fh == 0 ? res & 15 : (res >> 4) & 15;
            form[nf++] = us > them ? 2 : (us == them ? 1 : 0);
        }
        const int nn = mn(nf, 5);
        con_text_r(con, "FORM", 312 - nn * 12 - 4, 142, PAL.grey, 1);
        for (int i = 0; i < nn; i++) {
            const int v = form[nf - nn + i];
            con_rect(con, 312 - (nn - i) * 12 + 2, 141, 10, 9, v == 2 ? PAL.mint : (v == 1 ? PAL.greyD : PAL.red));
            con_text(con, v == 2 ? "W" : (v == 1 ? "D" : "L"), 312 - (nn - i) * 12 + 4, 142, PAL.ink, 1);
        }
        for (int i = 0; i < 4; i++) {
            const int f = r * 4 + i, res = SEA.res[f];
            if (res < 0) continue;
            const int h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
            snprintf(buf, sizeof buf, "%s %d-%d %s", TEAMS[h].short_, (res >> 4) & 15, res & 15, TEAMS[a].short_);
            con_text(con, buf, 8 + (i & 1) * 156, 153 + (i >> 1) * 11, (h == 0 || a == 0) ? PAL.amber : PAL.white, 1);
        }
    }
    if (SEA.lastRound >= 0) drawStanding(order, prev);
    const char *foot = "PRESS START FOR THE NEXT ROUND";
    if (SEA.round >= 7) foot = SEA.cup > 0 ? "TOP FOUR: ON TO THE APPEALS" : "OUTSIDE THE TOP FOUR: THE SEASON IS OVER";
    con_text(con, "TOP FOUR: THE APPEALS", 8, 203, PAL.grey, 1);
    int top = -1;
    for (int k = 0; k < 12; k++) if (SEA.sc[k] > 0 && (top < 0 || SEA.sc[k] > SEA.sc[top])) top = k;
    if (top >= 0) { snprintf(buf, sizeof buf, "TOP SCORER %s %d", SQUADS[0][top].tag, (int)SEA.sc[top]); con_text_r(con, buf, 312, 203, PAL.gold, 1); }
    if ((S.tick >> 5) & 1) con_text_c(con, foot, 160, 223, PAL.white, 1);
}
static void bracketLine(int y, int a, int b, int winner, int decided)
{
    const int ca = decided ? (winner == a ? PAL.mint : PAL.greyD) : (a == 0 ? PAL.amber : PAL.white);
    const int cb = decided ? (winner == b ? PAL.mint : PAL.greyD) : (b == 0 ? PAL.amber : PAL.white);
    con_text_r(con, TEAMS[a].name, 150, y, ca, 1); con_text_c(con, "V", 160, y, PAL.grey, 1); con_text(con, TEAMS[b].name, 170, y, cb, 1);
}
static void drawBracket(void)
{
    char buf[96];
    con_clear(con, PAL.panel);
    const uint8_t *order = table();
    con_text(con, "THE APPEALS", 8, 6, PAL.mint, 2);
    const int us = 0;
    const int semiA[2] = { order[0], order[3] }, semiB[2] = { order[1], order[2] };
    const int *ourSemi = (semiA[0] == us || semiA[1] == us) ? semiA : semiB, *otherSemi = ourSemi == semiA ? semiB : semiA;
    const int wonSemi = SEA.cup >= 2 || (SEA.cup == 2 && !SEA.out), wonFinal = SEA.cup >= 3, champion = SEA.cup >= 4;
    con_text_c(con, SEASON.appeals[0], 160, 34, PAL.amber, 1);
    bracketLine(48, ourSemi[0], ourSemi[1], wonSemi ? us : (SEA.out && SEA.cup == 1 ? (ourSemi[0] == us ? ourSemi[1] : ourSemi[0]) : -1), wonSemi || (SEA.out && SEA.cup == 1));
    bracketLine(60, otherSemi[0], otherSemi[1], SEA.otherSemi, SEA.cup >= 1);
    con_text_c(con, SEASON.appeals[1], 160, 86, PAL.amber, 1);
    if (SEA.cup >= 2) bracketLine(100, us, SEA.otherSemi >= 0 ? SEA.otherSemi : otherSemi[0], wonFinal ? us : (SEA.out && SEA.cup == 2 ? SEA.otherSemi : -1), wonFinal || (SEA.out && SEA.cup == 2));
    else con_text_c(con, "THE WINNERS OF THE TWO TRIBUNALS", 160, 100, PAL.greyD, 1);
    snprintf(buf, sizeof buf, "%s, ON THE HMRC ROOF", SEASON.appeals[2]);
    con_text_c(con, buf, 160, 126, PAL.amber, 1);
    if (SEA.cup >= 3) bracketLine(140, us, SEASON.finalist, champion ? us : (SEA.out ? SEASON.finalist : -1), champion || (SEA.out && SEA.cup == 3));
    else bracketLine(140, SEA.cup >= 2 ? us : order[0], SEASON.finalist, -1, 0);
    if (SEA.on && SEA.cup >= 1 && SEA.cup <= 3) {
        nextTie();
        snprintf(buf, sizeof buf, "NEXT: %s V %s", NEXT.label, TEAMS[oppOf()].name);
        con_text_c(con, buf, 160, 176, PAL.white, 1);
        if ((S.tick >> 5) & 1) con_text_c(con, "PRESS START FOR THE LINEUP", 160, 210, PAL.white, 1);
    } else if ((S.tick >> 5) & 1) con_text_c(con, "PRESS START", 160, 210, PAL.white, 1);
}
static void drawEnd(void)
{
    char buf[96], ord[16];
    con_clear(con, PAL.panel);
    if (SEA.champion) {
        /* a cone of light, the cup on a plinth, confetti, and the shelf of every cup won */
        for (int r = 0; r < 12; r++) con_rect(con, 160 - 20 - r * 6, 36 + r * 10, 40 + r * 12, 10, (r & 1) ? PAL.panelHi : PAL.panel);
        con_text_c(con, "APPEAL ALLOWED", 160, 12, PAL.gold, 2);
        con_blit(con, &SPR.trophy[0], 160, 92 + (((S.tick >> 3) & 1) ? 0 : 1), 0, NULL);
        con_rect(con, 130, 112, 60, 8, PAL.gold); con_rect(con, 124, 120, 72, 6, PAL.amber);
        con_text_c(con, "HOCUS FC WIN AT THE SUPREME COURT", 160, 134, PAL.white, 1);
        con_text_c(con, "HMRC BEATEN ON THEIR OWN ROOF", 160, 146, PAL.grey, 1);
        if (SEA.finish) { snprintf(buf, sizeof buf, "LEAGUE: %s   APPEALS: ALL THREE WON", ordinal(SEA.finish, ord, sizeof ord)); con_text_c(con, buf, 160, 160, PAL.amber, 1); }
        const int n = mn(SAVE[SV_TROPHIES], 16), x0 = 160 - ((n * 16) >> 1);
        for (int i = 0; i < n; i++) {
            const int cx = x0 + i * 16 + 4;
            con_rect(con, cx, 174, 8, 6, PAL.gold); con_rect(con, cx + 3, 180, 2, 4, PAL.gold); con_rect(con, cx + 1, 184, 6, 2, PAL.amber);
        }
        snprintf(buf, sizeof buf, "TROPHIES %d", (int)SAVE[SV_TROPHIES]);
        con_text_c(con, buf, 160, 192, PAL.amber, 1);
        drawConfetti(48);
    } else if (SEA.lostTie) {
        con_text_c(con, "APPEAL DISMISSED", 160, 40, PAL.red, 2);
        snprintf(buf, sizeof buf, "%s: %d - %d V %s", SEASON.appeals[mn(SEA.cup, 3) - 1], (int)TM[0].score, (int)TM[1].score, TEAMS[TM[1].ti].name);
        con_text_c(con, buf, 160, 74, PAL.white, 1);
        con_text_c(con, "ONE LATE APPEAL IS ALLOWED A SEASON", 160, 104, PAL.grey, 1);
        con_text_c(con, "START: LATE APPEAL, THE TIE IS REHEARD", 160, 150, PAL.amber, 1);
        con_text_c(con, "B: ACCEPT THE DECISION", 160, 166, PAL.white, 1);
        return;
    } else {
        con_text_c(con, "SEASON OVER", 160, 40, PAL.white, 2);
        if (SEA.finish) { snprintf(buf, sizeof buf, "FINISHED %s IN THE LEAGUE", ordinal(SEA.finish, ord, sizeof ord)); con_text_c(con, buf, 160, 80, PAL.amber, 1); }
        if (SEA.cup > 0) { snprintf(buf, sizeof buf, "OUT AT THE %s", SEASON.appeals[mn(SEA.cup, 3) - 1]); con_text_c(con, buf, 160, 96, PAL.white, 1); }
        else con_text_c(con, "THE TOP FOUR GO TO THE APPEALS. NEXT YEAR.", 160, 96, PAL.grey, 1);
    }
    if ((S.tick >> 5) & 1) con_text_c(con, "PRESS START", 160, 210, PAL.white, 2);
}
static void drawResult(void)
{
    char buf[64];
    con_clear(con, PAL.panel);
    con_text_c(con, "FULL TIME", 160, 18, PAL.grey, 1);
    con_text_c(con, TEAMS[TM[0].ti].name, 90, 40, PAL.mint, 1);
    con_text_c(con, TEAMS[TM[1].ti].name, 230, 40, PAL.amber, 1);
    con_text_c(con, itos(TM[0].score, buf), 90, 54, PAL.white, 3);
    con_text_c(con, itos(TM[1].score, buf), 230, 54, PAL.white, 3);
    con_text_c(con, "-", 160, 58, PAL.grey, 2);
    if (M.so.on) { snprintf(buf, sizeof buf, "PENALTIES %d - %d", (int)M.so.goals[0], (int)M.so.goals[1]); con_text_c(con, buf, 160, 80, PAL.amber, 1); }
    int y0 = 94, y1 = 94;
    for (int i = 0; i < nScorers && i < 12; i++) {
        const gs_scorer_s *s = &SCORERS[i];
        snprintf(buf, sizeof buf, "%s %s%s", s->tag, SEASON.months[s->month], s->own ? " OG" : "");
        if (s->team == 0) { con_text_c(con, buf, 90, y0, PAL.white, 1); y0 += 10; } else { con_text_c(con, buf, 230, y1, PAL.white, 1); y1 += 10; }
    }
    const int r = 170;
    con_hline(con, 30, r - 8, 260, PAL.greyD);
    con_text_c(con, "SHOTS", 160, r, PAL.grey, 1); con_text_c(con, itos(TM[0].shots, buf), 90, r, PAL.white, 1); con_text_c(con, itos(TM[1].shots, buf), 230, r, PAL.white, 1);
    con_text_c(con, "FOULS", 160, r + 12, PAL.grey, 1); con_text_c(con, itos(TM[0].fouls, buf), 90, r + 12, PAL.white, 1); con_text_c(con, itos(TM[1].fouls, buf), 230, r + 12, PAL.white, 1);
    con_text_c(con, "SUPER SHOTS", 160, r + 24, PAL.grey, 1); con_text_c(con, itos(TM[0].supers, buf), 90, r + 24, PAL.white, 1); con_text_c(con, itos(TM[1].supers, buf), 230, r + 24, PAL.white, 1);
    if ((S.tick >> 5) & 1) con_text_c(con, "PRESS START", 160, 222, PAL.white, 1);
}
static void draw(con_t *c)
{
    con = c;
    con_clip_off(con);
    if (S.mode == MODE_MATCH) drawMatch();
    else if (S.mode == MODE_TITLE) drawTitle();
    else if (S.mode == MODE_FRIENDLY) drawFriendly();
    else if (S.mode == MODE_FIXTURE) drawFixture();
    else if (S.mode == MODE_RESULT) drawResult();
    else if (S.mode == MODE_MENU) drawMenu();
    else if (S.mode == MODE_LINEUP) drawLineup();
    else if (S.mode == MODE_TABLE) drawTable();
    else if (S.mode == MODE_BRACKET) drawBracket();
    else if (S.mode == MODE_END) drawEnd();
}
