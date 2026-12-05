/* Goal Seek in C: DRAW, the match, from the shadows to the minimap, in the
   order games/goal-seek/game.js has it. Part of goal_seek.c. */
#ifndef GS_UNITY
#error "gs_draw.c is part of goal_seek.c and is compiled through it"
#endif

/* =====================================================================
   DRAW
   A number the JavaScript draws as "" + n is made by itos into a buffer
   of the caller's; a composed line with snprintf, once a frame at most.
   ===================================================================== */
static const char *itos(int32_t v, char *buf)
{
    char tmp[12];
    int n = 0, neg = v < 0;
    uint32_t u = neg ? 0u - (uint32_t)v : (uint32_t)v;
    do { tmp[n++] = (char)('0' + u % 10u); u /= 10u; } while (u);
    int k = 0;
    if (neg) buf[k++] = '-';
    while (n) buf[k++] = tmp[--n];
    buf[k] = 0;
    return buf;
}
static int32_t screenX(int32_t x, int32_t y) { return (x >> 8) + ((y >> 8) >> 2) - M.camX; }
static int32_t screenY(int32_t y, int32_t z) { return HUD_H + (y >> 8) - (z >> 8) - M.camY; }
static void drawShadows(void)
{
    for (int i = 0; i < 12; i++) {
        const gs_player_s *p = &PL[i];
        if (p->off && p->state == ST_OFF) continue;
        const int32_t sx = screenX(p->x, p->y), sy = screenY(p->y, 0);
        if (sx < -20 || sx > W + 20) continue;
        const int wide = p->state == ST_SLIDE || p->state == ST_LIE || p->state == ST_DIVE || (p->state == ST_KNOCK && p->z < 6 * ONE);
        const con_sprite_t *s = wide ? SPR.flatShadow : SPR.shadow;
        con_blit(con, &s[(sx + sy) & 1], sx, sy, 0, NULL);
    }
    if (B.owner < 0 || B.z > 0) {
        const int32_t sx = screenX(B.x, B.y), sy = screenY(B.y, 0);
        con_blit(con, &SPR.ballShadow[(sx + sy) & 1], sx, sy, 0, NULL);
    }
}
static void drawPlayer(const gs_player_s *p)
{
    const int32_t sx = screenX(p->x, p->y), sy = screenY(p->y, p->z);
    if (sx < -24 || sx > W + 24 || sy < -8 || sy > H + 40) return;
    const int flip = p->face < 0;
    const uint8_t *map = (p->flash > 0 && (S.tick & 2)) ? FLASH : KIT[p->i];
    int32_t wide = -1, f = F_STAND;
    switch (p->state) {
    case ST_NORMAL: {
        const int moving = fx_abs(p->vx) + fx_abs(p->vy) > 64;
        if (moving) f = F_RUN + ((p->anim >> 10) & 3);
        else if (p->pos == POS_GK && uOf(&TM[p->team], B.x) < 300) f = F_GKREADY;
        else if (p->captain && p->sta <= STA_SLUMP && p->sta <= 0) f = F_SLUMP;
        break;
    }
    case ST_KICK: f = p->airKick ? F_VOLLEY : (p->st > KICK_T - 3 ? F_KICK0 : F_KICK1); break;
    case ST_JUMP: f = p->airKick ? F_VOLLEY : (B.owner < 0 && fx_abs(B.x - p->x) < 12 * ONE && B.z > p->z + 10 * ONE ? F_HEADER : F_JUMP); break;
    case ST_SLIDE: wide = WF_SLIDE; break;
    case ST_CHARGE: f = F_CHARGE; break;
    case ST_KNOCK: wide = WF_KNOCK; break;
    case ST_LIE: wide = WF_FLAT; break;
    case ST_ZAP: wide = (S.tick & 4) ? WF_KNOCK : -1; f = F_JUMP; break;
    case ST_GETUP: f = F_GETUP; break;
    case ST_DIVE: wide = WF_DIVE; break;
    case ST_HOLD: f = F_GKHOLD; break;
    case ST_THROW: f = F_THROW; break;
    case ST_CELEB: f = ((p->st >> 3) & 1) ? F_CELEB0 : F_CELEB1; break;
    case ST_OFF: f = F_GETUP; break;
    }
    if (wide >= 0) {
        int wflip = flip;
        if (p->state == ST_DIVE) wflip = p->vy != 0 ? (TM[p->team].dir < 0) : flip;
        con_blit(con, &WIDE[wide], sx, sy, wflip, map);
        return;
    }
    const gs_body_t *b = &BODY[f];
    con_blit(con, &b->s, sx, sy, flip, map);
    const int v = b->hv >= 0 ? b->hv : p->view;
    const con_sprite_t *hs = &HEADS[p->head][v];
    const int dx = b->nx - b->s.ax;
    con_blit(con, hs, sx + (flip ? -dx : dx), sy + (b->ny - b->s.ay), flip && v == 0, map);
}
static void drawBall(void)
{
    if (B.shot >= 0 && (B.flags & GS_ASSET_SF_G) && ((S.tick >> 3) & 1)) return;
    const int32_t sx = screenX(B.x, B.y), sy = screenY(B.y, B.z);
    const int big = B.shot >= 0 && (B.flags & GS_ASSET_SF_B);
    if (big) con_blit(con, &SPR.bigball[(B.spin >> 11) & 1], sx, sy, 0, NULL);
    else con_blit(con, &SPR.ball[(B.spin >> 10) & 3], sx, sy, 0, NULL);
    if (B.shot >= 0 && (B.flags & GS_ASSET_SF_S)) {
        const int32_t g = SHOTS.ghosts[B.shot], w = SHST[17];
        for (int i = 1; i <= g; i++) {
            const int32_t gy = B.y - w * (i == 1 ? 2 : 1);
            con_blit(con, &SPR.ball[(B.spin >> 10) & 3], screenX(B.x, gy), screenY(gy, B.z), 0, NULL);
        }
    }
}
static void drawEntities(void)
{
    int n = 0;
    for (int i = 0; i < 12; i++) {
        const gs_player_s *p = &PL[i];
        ORDER[n] = (uint8_t)i; SKEY[n] = ((p->y >> 8) << 2) + 1; n++;
    }
    ORDER[n] = 12; SKEY[n] = ((B.y >> 8) << 2) + 2; n++;
    ORDER[n] = 13; SKEY[n] = (GOAL_Y1 << 2) + 3; n++;
    ORDER[n] = 14; SKEY[n] = (GOAL_Y1 << 2) + 3; n++;
    for (int i = 1; i < n; i++) {
        const uint8_t o = ORDER[i];
        const int32_t k = SKEY[i];
        int j = i - 1;
        while (j >= 0 && SKEY[j] > k) { ORDER[j + 1] = ORDER[j]; SKEY[j + 1] = SKEY[j]; j--; }
        ORDER[j + 1] = o; SKEY[j + 1] = k;
    }
    for (int i = 0; i < n; i++) {
        const int o = ORDER[i];
        if (o < 12) drawPlayer(&PL[o]);
        else if (o == 12) drawBall();
        else {
            const gs_goal_s *g = &GOALF[o - 13];
            con_blit(con, &g->s, g->line + (GOAL_Y1 >> 2) - M.camX, HUD_H + GOAL_Y1 - M.camY, 0, NULL);
        }
    }
}
static void drawFx(void)
{
    for (int i = 0; i < 24; i++) {
        const gs_trail_s *d = &TRAIL[i];
        if (!d->alive) continue;
        const int32_t sx = screenX(d->x, d->y), sy = screenY(d->y, d->z) - 3;
        const int c = d->kind == 1 ? (d->t > 8 ? FXC.fireHi : FXC.fire) : (d->kind == 2 ? (d->t > 8 ? FXC.iceHi : FXC.ice) : (d->kind == 3 ? FXC.spark : FXC.ghost));
        const int s = d->t > 8 ? 3 : 2;
        con_rect(con, sx - 1, sy - 1, s, s, c);
    }
    for (int i = 0; i < 16; i++) {
        const gs_dust_s *d = &DUST[i];
        if (!d->alive) continue;
        const con_sprite_t *spr = d->kind == 1 ? SPR.splash : SPR.dust;
        con_blit(con, &spr[d->t > 12 ? 0 : (d->t > 6 ? 1 : 2)], screenX(d->x, d->y), screenY(d->y, 0), 0, NULL);
    }
}
/* The rain and snow sums are JavaScript numbers that may pass 2^31 before
   the %, which keeps the dividend's sign; int64_t and C's % do the same. */
static void drawWeather(void)
{
    const gs_weather_t *we = M.wea;
    if (we->rain) {
        const int32_t lean = M.windStr > 0 ? sgn(fx_cos(M.windAng)) : 0;
        for (int i = 0; i < we->rain; i++) {
            const uint32_t h = hash2(i, 77, 3);
            const int32_t x = (int32_t)(((int64_t)h + (int64_t)S.tick * (3 + (h & 1)) * lean + i * 7) % (W + 16));
            const int32_t y = HUD_H + (int32_t)(((int64_t)(h >> 9) + (int64_t)S.tick * 7) % VIEW_H);
            con_vline(con, x - 8, y, 4, FXC.rain);
            if (lean) con_pixel(con, x - 8 - lean, y + 4, FXC.rain);
        }
    }
    if (we->snow) {
        const int32_t drift = M.windStr > 0 ? sgn(fx_cos(M.windAng)) * M.windStr : 0;
        for (int i = 0; i < we->snow; i++) {
            const uint32_t h = hash2(i, 91, 5);
            const int32_t x = (int32_t)(((int64_t)(h & 1023) + (int64_t)S.tick * drift + (fx_sin((S.tick + i * 23) & 255) >> 6)) % (W + 8));
            const int32_t y = HUD_H + (int32_t)(((int64_t)(h >> 10) + (int64_t)S.tick * (1 + (h & 1))) % VIEW_H);
            con_rect(con, x < 0 ? x + W : x, y, 2, 2, FXC.snow);
        }
    }
    if (M.flashT > 3) {
        const int32_t bx = (int32_t)(hash2(STATS.bolts, 5, 9) % 240) + 40;
        int32_t x = bx;
        for (int y = HUD_H; y < HUD_H + 140; y += 6) {
            const int32_t nx = x + ((int32_t)(hash2(y, STATS.bolts, 1) & 7) - 3);
            con_rect(con, mn(x, nx), y, fx_abs(nx - x) + 2, 6, FXC.bolt); x = nx;
        }
    }
}
static void drawCursor(void)
{
    const gs_player_s *p = captainOf();
    if (p->off) return;
    const int32_t sx = screenX(p->x, p->y), sy = screenY(p->y, p->z) - 28;
    if (sx >= 4 && sx < W - 4 && sy >= HUD_H + 2 && sy < H) con_blit(con, &SPR.cursor[0], sx, sy, 0, NULL);
    else {
        const int32_t ex = clamp(sx, 6, W - 7), ey = clamp(sy, HUD_H + 6, H - 8);
        con_rect(con, ex - 3, ey - 3, 7, 7, PAL.amber); con_frame(con, ex - 3, ey - 3, 7, 7, PAL.ink);
    }
}
static void drawPops(void)
{
    for (int i = 0; i < 12; i++) {
        const gs_pop_s *p = &POPS[i];
        if (!p->alive) continue;
        int32_t x, y;
        if (p->y < 0) { x = p->x; y = HUD_H + 4 + ((POP_T - p->t) >> 2); }
        else { x = p->x + (p->y >> 2) - M.camX; y = HUD_H + p->y - M.camY - 30; }
        const int32_t w = con_text_w(con, p->text, 1);
        x = clamp(x - (w >> 1), 2, W - w - 2);
        con_text(con, p->text, x + 1, y + 1, PAL.ink, 1);
        con_text(con, p->text, x, y, p->col, 1);
    }
}
static void drawBanner(void)
{
    if (M.bannerT <= 0 || !M.banner[0]) return;
    if (M.strip) {
        char txt[TEXT_N * 2 + 4];
        if (M.sub[0]) snprintf(txt, sizeof txt, "%s: %s", M.sub, M.banner); else snprintf(txt, sizeof txt, "%s", M.banner);
        const int32_t tw = con_text_w(con, txt, 1);
        con_rect(con, 160 - (tw >> 1) - 6, HUD_H + 2, tw + 12, 11, PAL.panel);
        con_frame(con, 160 - (tw >> 1) - 6, HUD_H + 2, tw + 12, 11, M.bannerCol);
        con_text(con, txt, 160 - (tw >> 1), HUD_H + 4, M.bannerCol, 1);
        return;
    }
    const int32_t w = con_text_w(con, M.banner, 2);
    const int32_t y = 64;
    con_rect(con, 0, y - 6, W, M.sub[0] ? 34 : 26, PAL.panel);
    con_hline(con, 0, y - 6, W, M.bannerCol); con_hline(con, 0, y + (M.sub[0] ? 27 : 19), W, M.bannerCol);
    con_text(con, M.banner, 160 - (w >> 1) + 1, y + 1, PAL.ink, 2);
    con_text(con, M.banner, 160 - (w >> 1), y, M.bannerCol, 2);
    if (M.sub[0]) con_text_c(con, M.sub, 160, y + 17, PAL.white, 1);
}
static int shirtOf(int side) { return A->kitBase + TM[side].ti * 12 + TM[side].kitSide * 6 + 1; }
static void drawHud(void)
{
    char buf[TEXT_N];
    con_rect(con, 0, 0, W, HUD_H, PAL.panel);
    con_hline(con, 0, HUD_H - 1, W, PAL.ink);
    for (int side = 0; side < 2; side++) {
        const gs_team_s *t = &TM[side];
        const int right = side == 1;
        const int sw = right ? W - 7 : 3;
        con_rect(con, sw, 3, 4, 13, shirtOf(side)); con_frame(con, sw - 1, 2, 6, 15, PAL.ink);
        const char *name = TEAMS[t->ti].short_;
        if (right) con_text_r(con, name, W - 10, 3, PAL.white, 1); else con_text(con, name, 10, 3, PAL.white, 1);
        for (int i = 0; i < SEASON.threshold; i++) {
            const int px = right ? W - 16 - i * 6 : 10 + i * 6;
            con_blit(con, &SPR.pip[i < t->points ? 1 : 0], px, 12, 0, NULL);
        }
        const char *sc = itos(t->score, buf);
        if (right) con_text_r(con, sc, W - 38, 3, PAL.amber, 2); else con_text(con, sc, 38, 3, PAL.amber, 2);
        for (int i = 0; i < t->allow; i++) {
            const int px = right ? W - 66 - i * 7 : 58 + i * 7;
            con_blit(con, &SPR.pip[2], px, 3, 0, NULL);
        }
        if (side == 0) {
            const gs_player_s *c = captainOf();
            const int32_t w = clamp(fx_div(mx(c->sta, 0) * 32, c->staMax) >> 8, 0, 32);
            con_rect(con, 58, 13, 32, 3, PAL.greyD); con_rect(con, 58, 13, w, 3, c->sta < 40 ? FXC.stamLo : FXC.stam);
        }
    }
    if (M.so.on) {
        snprintf(buf, sizeof buf, "PENALTIES %d-%d", (int)M.so.goals[0], (int)M.so.goals[1]);
        con_text_c(con, buf, 160, 3, PAL.amber, 1);
        for (int side = 0; side < 2; side++) {
            const int n = mx(5, mx(M.so.kicks[0], M.so.kicks[1]));
            for (int k = 0; k < n && k < 10; k++) {
                const int m = M.so.marks[side * 32 + k];
                const int x = side == 0 ? 156 - (k + 1) * 6 : 164 + k * 6;
                con_rect(con, x, 12, 5, 4, m == 1 ? PAL.mint : (m == 2 ? PAL.red : PAL.greyD));
            }
        }
        return;
    }
    const int mi = M.half * 6 + M.month;
    snprintf(buf, sizeof buf, "%s%s", M.half ? "H2 " : "H1 ", SEASON.months[mi]);
    con_text_c(con, buf, 160, 3, PAL.white, 1);
    for (int i = 0; i < 12; i++) {
        const int x = 124 + i * 6 + (i >= 6 ? 1 : 0);
        const int col = i < mi ? PAL.mint : (i == mi ? ((S.tick & 16) ? PAL.amber : PAL.mint) : PAL.greyD);
        con_rect(con, x, 12, 5, 4, col);
    }
    if (M.windStr > 0) {
        const int32_t ax = 160 + ((fx_cos(M.windAng) * M.windStr * (M.gustOn ? 2 : 1)) >> 7), ay = 18;
        con_hline(con, mn(160, ax), ay, fx_abs(ax - 160) + 1, PAL.blue);
    }
}
static void drawMinimap(void)
{
    const int x0 = W - 62, y0 = H - 22, w = 58, h = 20;
    con_rect(con, x0 - 1, y0 - 1, w + 2, h + 2, PAL.ink);
    con_rect(con, x0, y0, w, h, SC.ground0);
    con_frame(con, x0, y0, w, h, SC.line);
    con_vline(con, x0 + (w >> 1), y0, h, SC.line);
    for (int i = 0; i < 12; i++) {
        const gs_player_s *p = &PL[i];
        if (p->off) continue;
        const int32_t px = x0 + 1 + (((p->x >> 8) - LEFT_X) >> 4), py = y0 + 1 + (((p->y >> 8) - TOP_Y) >> 4);
        con_rect(con, clamp(px, x0, x0 + w - 2), clamp(py, y0, y0 + h - 2), 2, 2, p->captain ? PAL.amber : shirtOf(p->team));
    }
    const int32_t bx = x0 + 1 + (((B.x >> 8) - LEFT_X) >> 4), by = y0 + 1 + (((B.y >> 8) - TOP_Y) >> 4);
    con_pixel(con, clamp(bx, x0, x0 + w - 1), clamp(by, y0, y0 + h - 1), PAL.white);
}
