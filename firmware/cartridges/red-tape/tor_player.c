/* Red Tape in C: PLAYER, the grab and the serve, hurting an agent.
   Included by red_tape.c. */

/* =====================================================================
   PLAYER
   ===================================================================== */
#define HELD(b) ((tor_con->held & BTN_BIT(b)) != 0)

static void startAttack(tor_player_t *p, int idx)
{
    p->state = PS_ATTACK; p->st = 0; p->atk = idx; p->atkHit = 0; p->chain = 0;
}

static void beginGrab(tor_player_t *p, int ei);

static void updatePlayer(tor_player_t *p)
{
    p->st++;
    if (p->invuln > 0) p->invuln--;
    if (p->flash > 0) p->flash--;
    const int mx = (HELD(BTN_RIGHT) ? 1 : 0) - (HELD(BTN_LEFT) ? 1 : 0);
    const int my = (HELD(BTN_DOWN) ? 1 : 0) - (HELD(BTN_UP) ? 1 : 0);
    const int lo = S.camLocked ? S.zone * ZONE_W + 7 : 7;
    const int hi = S.camLocked ? (S.zone + 1) * ZONE_W - 7 : WORLD_W - 7;

    switch (p->state) {
    case PS_IDLE:
    case PS_WALK: {
        if (mx) p->face = mx;
        p->x = clampd(p->x + mx * TUNE_SPEED_X, lo, hi);
        p->y = clampd(p->y + my * TUNE_SPEED_Y, FLOOR_TOP, FLOOR_BOT);
        p->state = (mx || my) ? PS_WALK : PS_IDLE;
        if (mx || my) p->anim++;
        if (bufHit) {
            bufHit = 0;
            /* grab if pressed into a grabbable agent */
            const int g = grabbable(p);
            if (g >= 0) beginGrab(p, g);
            else startAttack(p, 0);
        } else if (bufJump) {
            bufJump = 0; p->state = PS_JUMP; p->st = 0; p->vz = TUNE_JUMP_V; p->jumpAtk = 0; p->jumpHit = 0; p->vx = mx * TUNE_SPEED_X;
        } else if (bufServe) {
            bufServe = 0; p->state = PS_SERVE; p->st = 0; p->serveDone = 0;
        } else {
            /* walking into an agent also grabs */
            const int g = mx ? grabbable(p) : -1;
            if (g >= 0 && fabs(S.enemies[g].x - p->x) < (double)(p->w + S.enemies[g].w) / 2 - 2) beginGrab(p, g);
        }
        break;
    }
    case PS_ATTACK: {
        const tor_atk_t *a = &TOR_ATK[p->atk];
        const int t = p->st;
        if (t > a->startup && t <= a->startup + a->active && !p->atkHit) {
            const tor_box_t box = attackBox(p->x, p->w, p->y, p->z, p->face, a->reach, 0);
            int any = 0;
            /* bins */
            for (int i = 0; i < S.binN; i++) {
                tor_bin_t *b = &S.bins[i];
                if (b->alive && fabs(box.y - b->y) < 14 && box.x + box.w > b->x - 6 && box.x < b->x + 6) { breakBin(b); any = 1; }
            }
            const int n = S.enemyN;
            for (int i = 0; i < n; i++) {
                tor_enemy_t *e = &S.enemies[i];
                if (!targetable(e)) continue;
                if (boxHits(&box, e->x, e->w, e->y, e->z, e->h, 11)) {
                    if (guarded(e)) { blockHit(e, p->face); any = 1; continue; }
                    hurtEnemy(i, a->dmg, a->kb * p->face, a->knock); any = 1;
                }
            }
            if (any) p->atkHit = 1;
            else if (t == a->startup + 1) Snd_whiff();
        }
        if (bufHit && t > a->startup && p->atkHit && p->atk < 2) { p->chain = 1; bufHit = 0; }
        if (t >= a->startup + a->active + a->recover) {
            if (p->chain) startAttack(p, p->atk + 1);
            else { p->state = PS_IDLE; p->st = 0; }
        }
        break;
    }
    case PS_JUMP: {
        p->z += p->vz; p->vz -= TUNE_GRAVITY;
        p->x = clampd(p->x + p->vx, lo, hi);
        if (bufHit && !p->jumpAtk) { bufHit = 0; p->jumpAtk = 1; }
        if (p->jumpAtk && !p->jumpHit && p->z > 3) {
            const tor_box_t box = attackBox(p->x, p->w, p->y, p->z, p->face, JUMPKICK_REACH, 1);
            const int n = S.enemyN;
            for (int i = 0; i < n; i++) {
                tor_enemy_t *e = &S.enemies[i];
                if (!targetable(e)) continue;
                if (boxHits(&box, e->x, e->w, e->y, e->z, e->h, 11)) { hurtEnemy(i, JUMPKICK_DMG, JUMPKICK_KB * p->face, 1); p->jumpHit = 1; }
            }
        }
        if (p->z <= 0) { p->z = 0; p->vz = 0; p->state = PS_IDLE; p->st = 0; }
        break;
    }
    case PS_SERVE: {
        if (p->st == TUNE_SERVE_HIT_AT && !p->serveDone) {
            const int e = serveTarget(p);
            if (e >= 0) serve(e); else Snd_whiff();
            p->serveDone = 1;
        }
        if (p->st >= TUNE_SERVE_TICKS) { p->state = PS_IDLE; p->st = 0; }
        break;
    }
    case PS_HITSTUN: {
        p->x = clampd(p->x + p->vx, lo, hi); p->vx *= 0.8;
        if (p->st >= TUNE_PLAYER_HITSTUN) { p->state = PS_IDLE; p->st = 0; }
        break;
    }
    case PS_KNOCKDOWN: {
        p->z += p->vz; p->vz -= TUNE_GRAVITY; p->x = clampd(p->x + p->vx, lo, hi);
        if (p->z <= 0 && p->vz < 0) { p->z = 0; p->vz = 0; p->vx = 0; p->state = PS_LIE; p->st = 0; shake(2); }
        break;
    }
    case PS_LIE: {
        if (p->st >= TUNE_PLAYER_KNOCK_LIE) { p->state = PS_GETUP; p->st = 0; }
        break;
    }
    case PS_GETUP: {
        if (p->st >= TUNE_PLAYER_GETUP) { p->state = PS_IDLE; p->st = 0; p->invuln = TUNE_PLAYER_INVULN; }
        break;
    }
    case PS_GRAB: {
        if (p->held < 0 || S.enemies[p->held].state != ES_GRABBED) { p->state = PS_IDLE; p->st = 0; p->held = -1; break; }
        tor_enemy_t *e = &S.enemies[p->held];
        e->x = p->x + p->face * ((double)(p->w + e->w) / 2 - 3); e->y = p->y; e->face = -p->face;
        if (bufHit) {
            bufHit = 0;
            const int back = (p->face > 0 && HELD(BTN_LEFT)) || (p->face < 0 && HELD(BTN_RIGHT));
            if (back) { throwEnemy(e, -p->face); p->face = -p->face; p->state = PS_IDLE; p->st = 0; p->held = -1; }
            else {
                p->grabHits++;
                e->hp -= KNEE_DMG; e->flash = 4; hitstop(TUNE_HITSTOP); Snd_hit(); S.hitsLanded++; S.combo++; S.comboT = 90;
                popup(e->x, e->y - e->h - 4, "KNEE", C_WHITE, 20);
                if (p->grabHits >= 3 || e->hp <= 0) { throwEnemy(e, p->face); p->state = PS_IDLE; p->st = 0; p->held = -1; }
                else { p->st = 0; }
            }
        } else if (p->st >= TUNE_GRAB_BREAK) {
            /* he wriggles free and shoves you */
            e->state = ES_APPROACH; e->st = 0; e->cd = 40; p->held = -1;
            p->state = PS_HITSTUN; p->st = 0; p->vx = -p->face * 2.2; p->flash = 3;
            popup(p->x, p->y - p->h - 6, "BROKE FREE", C_DIM, 35);
        }
        break;
    }
    }
    /* nothing may leave Tally hanging: any state that is not itself airborne falls back to the floor */
    if (p->state != PS_JUMP && p->state != PS_KNOCKDOWN) {
        if (p->z > 0) { p->z += p->vz; p->vz -= TUNE_GRAVITY; }
        if (p->z <= 0) { p->z = 0; p->vz = 0; }
    }
}

static int grabbable(const tor_player_t *p)
{
    int best = -1;
    for (int i = 0; i < S.enemyN; i++) {
        const tor_enemy_t *e = &S.enemies[i];
        const tor_type_t *T = &TOR_TYPES[e->kind];
        if (e->state != ES_APPROACH && e->state != ES_IDLE) continue;
        if (T->thrower || T->noGrab) continue;
        if (!nearDepth(p->y, e->y, 8)) continue;
        if (fabs(e->x - p->x) > (double)(p->w + e->w) / 2 + 1) continue;
        if ((e->x - p->x) * p->face < 0) continue;   /* must be in front */
        if (best < 0 || fabs(e->x - p->x) < fabs(S.enemies[best].x - p->x)) best = i;
    }
    return best;
}
static void beginGrab(tor_player_t *p, int ei)
{
    tor_enemy_t *e = &S.enemies[ei];
    if (TOR_TYPES[e->kind].counters) {   /* the Investigator has read the manual: he turns the grab into a throw */
        popup(e->x, e->y - e->h - 6, "COUNTERED", C_RED, 35); e->cd = 40; e->face = p->x > e->x ? 1 : -1;
        playerHit(1, e->face, 0); Snd_hit();   /* a shove, not a slam: walking into him is easy to do by accident */
        return;
    }
    p->state = PS_GRAB; p->st = 0; p->held = ei; p->grabHits = 0;
    e->state = ES_GRABBED; e->st = 0; e->vx = 0; e->z = 0;
    Snd_grab();
}
static void throwEnemy(tor_enemy_t *e, int dir)
{
    e->state = ES_THROWN; e->st = 0; e->vx = THROW_VX * dir; e->vz = THROW_VZ; e->face = -dir; memset(e->splash, 0, sizeof e->splash);
    e->hp -= THROW_DMG; e->flash = 4;
    hitstop(TUNE_HITSTOP_HEAVY); shake(2); Snd_heavy(); S.hitsLanded++; S.combo++; S.comboT = 90;
    popup(e->x, e->y - e->h - 6, "THROWN", C_AMBER, 30);
}

static int targetable(const tor_enemy_t *e)
{
    return e->state != ES_SERVED && e->state != ES_THROWN && e->state != ES_GRABBED && e->state != ES_LIE && e->state != ES_GETUP && e->state != ES_KNOCKDOWN;
}
static int serveTarget(const tor_player_t *p)
{
    int best = -1;
    for (int i = 0; i < S.enemyN; i++) {
        const tor_enemy_t *e = &S.enemies[i];
        if (e->state != ES_STAGGER) continue;
        if (!nearDepth(p->y, e->y, 12)) continue;
        const double dx = fabs(e->x - p->x);
        if (dx > TUNE_SERVE_RANGE) continue;
        if (best < 0 || dx < fabs(S.enemies[best].x - p->x)) best = i;
    }
    return best;
}
static void serve(int ei)
{
    tor_enemy_t *e = &S.enemies[ei];
    const tor_type_t *T = &TOR_TYPES[e->kind];
    if (!e->summoned) S.returns++;
    S.comboT = 90;   /* serving keeps the flow going */
    Snd_serve(); hitstop(4);
    if (T->boss && e->servesLeft > 1) {
        char t[POPUP_TEXT];
        e->servesLeft--; e->phase++; e->hp = e->maxhp; e->state = ES_REBOOT; e->st = 0; e->timer = 110; e->bursts = 0;
        snprintf(t, sizeof t, "YEAR CLOSED  %d OPEN", e->servesLeft);
        popup(e->x, e->y - e->h - 8, t, C_GREEN, 60);
        return;
    }
    if (!T->boss) {   /* two kneelers filed inside four seconds: a chain, and the calendar pays for it */
        S.chain = S.tick - S.chainT <= 240 && S.chain > 0 ? S.chain + 1 : 1; S.chainT = S.tick;
        if (S.chain > 1) {
            char t[POPUP_TEXT], num[8];
            const double bonus = units(S.chain - 1 < 3 ? S.chain - 1 : 3);
            S.days = js_min(LV()->days, S.days + bonus);
            js_num(num, sizeof num, bonus);
            snprintf(t, sizeof t, "CHAIN x%d  +%s %s", S.chain, num, unitName());
            popup(S.player.x, S.player.y - S.player.h - 8, t, C_AMBER, 60);
        }
    }
    e->state = ES_SERVED; e->st = 0; e->face = S.player.face * -1;
    popup(e->x, e->y - e->h - 8, T->boss ? "NO FURTHER ACTION" : "FILED", C_GREEN, 55);
    if (T->boss) S.returns = S.returns > quota(S.level) ? S.returns : quota(S.level);   /* the boss is the finish line, whatever was skipped on the way */
    if (S.returns >= quota(S.level)) finishSeason();
}

/* a Compliance Officer on his feet holds his clipboard up: punches bounce off, jump kicks and grabs do not */
static int guarded(const tor_enemy_t *e)
{
    return e->kind == KIND_COMPLIANCE && (e->state == ES_APPROACH || e->state == ES_IDLE);
}
static void blockHit(tor_enemy_t *e, int dir)
{
    e->flash = 2; e->x += dir * 2; hitstop(2); Snd_whiff();
    popup(e->x, e->y - e->h - 4, "BLOCKED", C_DIM, 22);
    if (S.tipGuard == 0) { S.tipGuard = 1; popup(e->x, e->y - e->h - 14, "JUMP KICK OR GRAB", C_CYAN, 60); }
}

/* the JS passes a kind ("light" or "heavy") that hurtEnemy never reads; it is left out */
static void hurtEnemy(int ei, int dmg, double kb, int knock)
{
    tor_enemy_t *e = &S.enemies[ei];
    if (TOR_TYPES[e->kind].boss) {
        if (e->state == ES_STAGGER) { e->stag = e->stag > 60 ? e->stag : 60; e->flash = 3; hitstop(2); Snd_hit(); popup(e->x, e->y - e->h - 4, "STAY DOWN", C_DIM, 22); return; }
        if (e->state != ES_VENT) { popup(e->x, e->y - e->h - 4, "REJECTED", C_DIM, 22); Snd_whiff(); return; }
        e->hp -= dmg; e->flash = 4; S.hitsLanded++; S.combo++; S.comboT = 90; hitstop(TUNE_HITSTOP); Snd_hit();
        if (e->hp <= 0) { e->state = ES_STAGGER; e->st = 0; e->stag = 240; hitstop(TUNE_HITSTOP_HEAVY); Snd_heavy(); shake(2); popup(e->x, e->y - e->h - 8, "BLUE SCREEN", C_CYAN, 40); }
        return;
    }
    if (e->state == ES_STAGGER) {
        /* keep him down, but you don't get closer to serving */
        e->stag = TUNE_STAGGER_TICKS; e->flash = 3; e->vx = kb * 0.4;
        hitstop(2); Snd_hit(); popup(e->x, e->y - e->h - 4, "STAY DOWN", C_DIM, 22);
        return;
    }
    e->hp -= dmg; e->flash = 4; S.hitsLanded++; S.combo++; S.comboT = 90;
    if (e->state == ES_WINDUP || e->state == ES_STRIKE) popup(e->x, e->y - e->h - 4, "INTERRUPT", C_CYAN, 22);
    if (e->hp <= 0) { enterStagger(e, kb); hitstop(TUNE_HITSTOP_HEAVY); Snd_heavy(); shake(1); return; }
    if (knock) { e->state = ES_KNOCKDOWN; e->st = 0; e->vx = kb; e->vz = 2.2; hitstop(TUNE_HITSTOP_HEAVY); shake(1); Snd_heavy(); dropLoot(e); }
    else { e->state = ES_HITSTUN; e->st = 0; e->vx = kb; hitstop(TUNE_HITSTOP); Snd_hit(); }
}
static void enterStagger(tor_enemy_t *e, double kb)
{
    e->state = ES_STAGGER; e->st = 0; e->stag = TUNE_STAGGER_TICKS; e->vx = kb * 0.5; e->z = 0; e->vz = 0;
    popup(e->x, e->y - e->h - 8, "DOWN", C_AMBER, 30);
    dropLoot(e);
}
/* whatever the Bailiff seized comes back out when he hits the floor */
static void dropLoot(tor_enemy_t *e)
{
    while (e->loot > 0) {
        e->loot--;
        const double x = e->x + rnd(-14, 14);
        const double y = clampd(e->y + rnd(-6, 6), FLOOR_TOP, FLOOR_BOT);
        const int text = (int)(tor_rand() * TOR_EXCUSE_N);
        if (S.pickupN >= MAX_PICKUPS) { tor_overflow++; continue; }
        tor_pickup_t *k = &S.pickups[S.pickupN++];
        k->x = x; k->y = y; k->z = 12; k->vz = 2.2; k->text = text; k->t = 0;
    }
}
