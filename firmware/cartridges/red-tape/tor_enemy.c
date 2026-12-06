/* Red Tape in C: THE ALGORITHM and the rooftop weather, ENEMIES, BINS,
   PICKUPS, PROJECTILES, WAVES AND CAMERA, UPDATE. Included by red_tape.c. */

/* =====================================================================
   THE ALGORITHM (final boss) and the rooftop weather
   A server rack on a trolley. It cannot be hit until it overheats after three
   bursts of notices; empty its bar in that window and it blue-screens, kneeling
   in the game's terms. Serve it once per open tax year. Each reboot is faster.
   ===================================================================== */
static double bossSpeed(const tor_enemy_t *e) { return 1 + e->phase * 0.25; }
static int projPush(const tor_proj_t *q)
{
    if (S.projN >= MAX_PROJ) { tor_overflow++; return -1; }
    S.projectiles[S.projN++] = *q;
    return 0;
}
/* back to the reboot bar, keeping the years already closed; a crashed rack comes back up on part of its bar, as when its blue screen times out */
static void rebootBoss(tor_enemy_t *e)
{
    if (e->hp <= 0) e->hp = (int)tor_round(e->maxhp * TUNE_STAGGER_RECOVER);
    e->state = ES_REBOOT; e->st = 0; e->timer = 110; e->bursts = 0;
}
static void callHelpers(const tor_enemy_t *e)
{
    int live = 0;
    for (int i = 0; i < S.enemyN; i++) if (!TOR_TYPES[S.enemies[i].kind].boss && S.enemies[i].state != ES_SERVED) live++;
    if (live >= 2) return;
    const int kinds[2] = { KIND_COMPLIANCE, e->phase >= 2 ? KIND_BAILIFF : KIND_COMPLIANCE };
    const double ex = e->x, ey = e->y; const int eh = e->h;   /* e may sit in the array the helpers join */
    for (int i = 0; i < 2 - live; i++) {
        const double x = i == 0 ? S.camX - 14 : S.camX + W + 14;
        const double y = rnd(FLOOR_TOP + 6, FLOOR_BOT - 6);
        tor_enemy_t h = mkEnemy(kinds[i], x, y);
        h.side = i == 0 ? -1 : 1; h.summoned = 1;   /* called by the rack: serving them does not count toward the quota */
        enemyPush(&h);
    }
    popup(ex, ey - eh - 16, "ESCALATING", C_AMBER, 30);
}
static void updateBoss(tor_enemy_t *e)
{
    const tor_player_t *p = &S.player;
    e->st++;
    if (e->flash > 0) e->flash--;
    e->face = p->x < e->x ? -1 : 1;
    switch (e->state) {
    case ES_ARRIVE:   /* wheeled on, screen booting */
        if (--e->timer <= 0) { e->state = ES_SCAN; e->st = 0; e->timer = 90; popup(e->x, e->y - e->h - 8, "CONNECT ONLINE", C_CYAN, 45); }
        break;
    case ES_SCAN:
        if (--e->timer <= 0) {
            e->bursts++; e->timer = (int)tor_round(110 / bossSpeed(e));
            const int dir = p->x < e->x ? -1 : 1;
            const double vx = dir * (2.4 + 0.3 * e->phase);
            for (int i = 0; i < 3; i++) {
                tor_proj_t q;
                q.x = e->x + dir * 22; q.y = clampd(p->y + rnd(-8, 8), FLOOR_TOP, FLOOR_BOT); q.z = 26; q.vx = vx;
                q.life = 150; q.w = 8; q.dmg = 1; q.kind = PK_NOTICE; q.delay = i * 9;
                projPush(&q);
            }
            Snd_paper(); popup(e->x, e->y - e->h - 8, "DISCREPANCY", C_RED, 30);
            if (e->bursts >= 3) { e->state = ES_VENT; e->st = 0; e->timer = (int)tor_round(300 / bossSpeed(e)); e->bursts = 0; popup(e->x, e->y - e->h - 8, "OVERHEATING", C_AMBER, 45); Snd_heavy(); shake(1); }
        }
        if (e->st == 40) callHelpers(e);   /* once per scan phase, so the rack itself is what you have to get through */
        break;
    case ES_VENT:   /* the only time hits land */
        if (--e->timer <= 0) { e->state = ES_SCAN; e->st = 0; e->timer = 60; popup(e->x, e->y - e->h - 8, "COOLED", C_DIM, 30); }
        break;
    case ES_STAGGER:   /* blue screen: serve it now */
        if (--e->stag <= 0) { e->hp = (int)tor_round(e->maxhp * TUNE_STAGGER_RECOVER); e->state = ES_REBOOT; e->st = 0; e->timer = 90; popup(e->x, e->y - e->h - 8, "RECALCULATING", C_DIM, 40); }
        break;
    case ES_REBOOT:
        if (--e->timer <= 0) { e->state = ES_SCAN; e->st = 0; e->timer = 60; }
        break;
    case ES_SERVED: break;
    default: rebootBoss(e); break;   /* an agent's state (approach, hitstun) would leave the rack deaf to every hit for good */
    }
}

/* wind: a gust every ten seconds or so shoves everyone down-screen toward the parapet for a second and a half.
   Get pinned against it and you go over for an hour. Snow streaks tell you it is coming. */
static void updateWind(void)
{
    if (S.gust > 0) {
        S.gust--;
        const double push = 0.32;
        tor_player_t *p = &S.player;
        if (p->state != PS_LIE && p->state != PS_GETUP && p->state != PS_KNOCKDOWN) p->y = js_min(FLOOR_BOT, p->y + push);
        for (int i = 0; i < S.enemyN; i++) {
            tor_enemy_t *e = &S.enemies[i];
            if (!TOR_TYPES[e->kind].boss && e->state != ES_SERVED && e->state != ES_LIE && e->state != ES_KNOCKDOWN) e->y = js_min(FLOOR_BOT, e->y + push);
        }
        if (S.edgeT >= 0) {
            if (p->y >= FLOOR_BOT - 0.5) {
                if (++S.edgeT > 24 && p->state != PS_KNOCKDOWN && p->state != PS_LIE) { popup(p->x, p->y - p->h - 16, "OVER THE PARAPET", C_RED, 50); playerHit(2, p->face, 1); S.edgeT = -150; }
            } else S.edgeT = 0;
        } else S.edgeT++;
    } else if (--S.windT <= 0) { S.gust = 90; S.windT = 540 + (int)(tor_rand() * 300); Snd_whiff(); }
}
static void updateSnow(void)
{
    if (snowN == 0)
        for (int i = 0; i < SNOW_N; i++) {
            tor_flake_t *f = &SNOW[snowN++];
            f->x = tor_rand() * W; f->y = tor_rand() * H; f->v = 0.4 + tor_rand() * 0.8; f->w = tor_rand() * 6.28;
        }
    const int gust = S.gust > 0 && S.gust < 80;
    for (int i = 0; i < snowN; i++) {
        tor_flake_t *f = &SNOW[i];
        f->w += 0.05; f->y += gust ? f->v * 3 : f->v; f->x += gust ? 3.2 : tor_sin(f->w) * 0.3;
        if (f->y > H) { f->y = -2; f->x = tor_rand() * W; }
        if (f->x > W + 2) f->x = -2;
    }
}

/* =====================================================================
   ENEMIES
   ===================================================================== */
static int attackersActive(void)
{
    int n = 0;
    for (int i = 0; i < S.enemyN; i++) if (S.enemies[i].state == ES_WINDUP || S.enemies[i].state == ES_STRIKE) n++;
    return n;
}

static void updateEnemy(int idx)
{
    tor_enemy_t *e = &S.enemies[idx];
    const tor_type_t *T = &TOR_TYPES[e->kind];
    if (T->boss) { updateBoss(e); return; }
    tor_player_t *p = &S.player;
    e->st++;
    if (e->flash > 0) e->flash--;
    if (e->cd > 0) e->cd--;

    switch (e->state) {
    case ES_APPROACH:
    case ES_IDLE: {
        e->face = p->x > e->x ? 1 : -1;
        e->thinkT++;
        if (e->thinkT > 100) {
            e->thinkT = 0; e->yoff = rnd(-7, 7);
            /* drift toward the emptier side of the player */
            int l = 0, r = 0;
            for (int i = 0; i < S.enemyN; i++) {
                const tor_enemy_t *o = &S.enemies[i];
                if (o != e && o->state != ES_SERVED) { if (o->x < p->x) l++; else r++; }
            }
            if (tor_rand() < 0.5) e->side = l < r ? -1 : 1;
        }
        const double tx = p->x + e->side * T->range;
        const double ty = clampd(p->y + e->yoff, FLOOR_TOP, FLOOR_BOT);
        const double dx = tx - e->x, dy = ty - e->y;
        const double dist = tor_hypot(dx, dy);
        int moving = 0;
        if (dist > 3) {
            const double sp = T->speed * (dist < 12 ? 0.6 : 1);
            e->x += (dx / dist) * sp; e->y += (dy / dist) * sp * 0.75; moving = 1; e->anim++;
        }
        e->state = moving ? ES_APPROACH : ES_IDLE;
        if (T->steals) {
            int w = 0;
            for (int i = 0; i < S.pickupN; i++) {
                tor_pickup_t *k = &S.pickups[i];
                if (k->z > 0 || fabs(k->x - e->x) > 10 || fabs(k->y - e->y) > 12) { S.pickups[w++] = *k; continue; }
                e->loot = e->loot + 1; popup(e->x, e->y - e->h - 8, "SEIZED", C_RED, 40); Snd_hit();
            }
            S.pickupN = w;
        }
        if (T->thrower) {
            if ((e->cd <= 0 || S.lull > TUNE_LULL) && fabs(p->y - e->y) < 9 && fabs(p->x - e->x) > 50) { e->state = ES_WINDUP; e->st = 0; }
        } else if (dist <= 6 && (e->cd <= 0 || S.lull > TUNE_LULL) && fabs(p->y - e->y) < 9 && attackersActive() < attackLimit() && p->state != PS_LIE && p->state != PS_GETUP) {
            e->state = ES_WINDUP; e->st = 0;
        }
        break;
    }
    case ES_WINDUP: {
        S.lull = 0;
        e->face = p->x > e->x ? 1 : -1;
        if (e->st >= T->windup) { e->state = ES_STRIKE; e->st = 0; e->hitDone = 0; }
        break;
    }
    case ES_STRIKE: {
        if (T->thrower) {
            if (!e->hitDone) {
                tor_proj_t q;
                e->hitDone = 1;
                q.x = e->x + e->face * 6; q.y = e->y; q.z = 14; q.vx = e->face * (T->projSpeed != 0 ? T->projSpeed : 2.3);
                q.life = 120; q.w = 8; q.dmg = T->dmgDays; q.kind = T->proj != PK_NONE ? T->proj : PK_PAPER; q.delay = 0;
                projPush(&q);
            }
        } else if (!e->hitDone) {
            const tor_box_t box = attackBox(e->x, e->w, e->y, e->z, e->face, T->reach, 0);
            if (p->invuln <= 0 && p->state != PS_LIE && p->state != PS_GETUP && p->state != PS_KNOCKDOWN && boxHits(&box, p->x, p->w, p->y, p->z, p->h, 11)) {
                e->hitDone = 1;
                playerHit(T->dmgDays, e->face, T->knock);
            }
        }
        if (e->st >= T->strike) { e->state = ES_RECOVER; e->st = 0; }
        break;
    }
    case ES_RECOVER: {
        if (e->st >= T->recover) { e->state = ES_APPROACH; e->st = 0; e->cd = rnd(T->cd0, T->cd1); }
        break;
    }
    case ES_HITSTUN: {
        e->x += e->vx; e->vx *= 0.78;
        if (e->st >= 14) { e->state = ES_APPROACH; e->st = 0; e->cd = js_max(e->cd, 25); }
        break;
    }
    case ES_KNOCKDOWN: {
        e->z += e->vz; e->vz -= TUNE_GRAVITY; e->x += e->vx; e->vx *= 0.96;
        if (e->z <= 0 && e->vz < 0) { e->z = 0; e->vz = 0; e->vx = 0; e->state = ES_LIE; e->st = 0; Snd_down(); }
        break;
    }
    case ES_THROWN: {
        e->z += e->vz; e->vz -= TUNE_GRAVITY; e->x += e->vx;
        /* bowl over anyone in the way */
        const int n = S.enemyN;
        for (int i = 0; i < n; i++) {
            tor_enemy_t *o = &S.enemies[i];
            if (o == e || o->state == ES_SERVED || o->state == ES_LIE || o->state == ES_KNOCKDOWN || o->state == ES_THROWN || o->state == ES_STAGGER) continue;
            if (TOR_TYPES[o->kind].boss || (e->splash[i >> 5] >> (i & 31) & 1u)) continue;
            if (fabs(o->x - e->x) < 12 && fabs(o->y - e->y) < 12) {
                e->splash[i >> 5] |= 1u << (i & 31);
                o->hp -= THROW_SPLASH; o->flash = 4;
                if (o->hp <= 0) enterStagger(o, e->vx * 0.5);
                else { o->state = ES_KNOCKDOWN; o->st = 0; o->vx = e->vx * 0.6; o->vz = 2; }
                hitstop(3); Snd_hit(); S.combo++; S.comboT = 90;
                popup(o->x, o->y - o->h - 4, "BOWLED", C_CYAN, 25);
            }
        }
        if (e->z <= 0 && e->vz < 0) {
            e->z = 0; e->vz = 0; e->vx = 0; shake(2); Snd_down();
            if (e->hp <= 0) enterStagger(e, 0); else { e->state = ES_LIE; e->st = 0; }
        }
        break;
    }
    case ES_LIE: {
        if (e->st >= 46) {
            if (e->hp <= 0) enterStagger(e, 0);
            else { e->state = ES_GETUP; e->st = 0; }
        }
        break;
    }
    case ES_GETUP: {
        if (e->st >= 16) { e->state = ES_APPROACH; e->st = 0; e->cd = rnd(30, 60); e->side = tor_rand() < 0.5 ? -1 : 1; }
        break;
    }
    case ES_STAGGER: {
        e->x += e->vx; e->vx *= 0.8;
        e->stag--;
        if (e->stag <= 0) {
            e->hp = (int)js_max(1, ceil(e->maxhp * TUNE_STAGGER_RECOVER));
            e->state = ES_GETUP; e->st = 0;
            popup(e->x, e->y - e->h - 6, "BACK UP", C_DIM, 30);
        }
        break;
    }
    default: break;   /* grabbed, served */
    }

    /* keep to the floor, and off each other; anyone airborne or down stays on screen so he can be served */
    const int onScreenOnly = e->state == ES_THROWN || e->state == ES_KNOCKDOWN || e->state == ES_LIE || e->state == ES_STAGGER || e->state == ES_GETUP;
    e->x = onScreenOnly ? clampd(e->x, S.camX + 10, S.camX + W - 10) : clampd(e->x, S.camX - 30, S.camX + W + 30);
    e->y = clampd(e->y, FLOOR_TOP, FLOOR_BOT);
    if (e->state == ES_APPROACH || e->state == ES_IDLE) {
        for (int i = 0; i < S.enemyN; i++) {
            const tor_enemy_t *o = &S.enemies[i];
            if (o == e || o->state == ES_SERVED || o->state == ES_GRABBED) continue;
            const double dx = e->x - o->x, dy = e->y - o->y;
            if (fabs(dx) < 12 && fabs(dy) < 8) { e->x += dx >= 0 ? 0.5 : -0.5; e->y += dy >= 0 ? 0.3 : -0.3; }
        }
    }
}

static void playerHit(double days, int dir, int knock)
{
    tor_player_t *p = &S.player;
    if (p->state == PS_GRAB && p->held >= 0) { S.enemies[p->held].state = ES_APPROACH; S.enemies[p->held].st = 0; p->held = -1; }
    p->flash = 4; S.combo = 0;
    if (p->z > 0) knock = 1;   /* hit out of the air: he comes down and lands flat rather than hanging in hitstun */
    if (knock) { p->state = PS_KNOCKDOWN; p->st = 0; p->vx = dir * 2.6; p->vz = p->z > 0 ? js_min(p->vz, 1.2) : 2.4; shake(3); Snd_heavy(); }   /* grounded: the usual hop; airborne: keep falling */
    else { p->state = PS_HITSTUN; p->st = 0; p->vx = dir * 2.0; Snd_hurt(); }
    hitstop(TUNE_HITSTOP);
    loseDays(days);
}

/* =====================================================================
   BINS, PICKUPS, PROJECTILES
   ===================================================================== */
static void breakBin(tor_bin_t *b)
{
    b->alive = 0; shake(1); Snd_bin();
    const double x = b->x + rnd(-6, 6);
    const int text = (int)(tor_rand() * TOR_EXCUSE_N);
    if (S.pickupN >= MAX_PICKUPS) { tor_overflow++; return; }
    tor_pickup_t *k = &S.pickups[S.pickupN++];
    k->x = x; k->y = b->y; k->z = 10; k->vz = 1.6; k->text = text; k->t = 0;
}
static void updatePickups(void)
{
    const tor_player_t *p = &S.player;
    int w = 0;
    for (int i = 0; i < S.pickupN; i++) {
        tor_pickup_t k = S.pickups[i];
        k.t++;
        if (k.z > 0 || k.vz > 0) { k.z += k.vz; k.vz -= 0.15; if (k.z < 0) { k.z = 0; k.vz = 0; } }
        if (k.z == 0 && fabs(p->x - k.x) < 10 && fabs(p->y - k.y) < 10 && p->state != PS_LIE) {
            char t[POPUP_TEXT], num[24];
            const double gain = units(TUNE_EXCUSE_DAYS);
            S.days = js_min(LV()->days, S.days + gain);
            js_num(num, sizeof num, gain);
            snprintf(t, sizeof t, "%s +%s %s", TOR_EXCUSES[k.text], num, unitName());
            popup(p->x, p->y - p->h - 8, t, C_GREEN, 70);
            Snd_pickup();
            continue;
        }
        if (k.t < 900) S.pickups[w++] = k;
    }
    S.pickupN = w;
}
static void updateProjectiles(void)
{
    tor_player_t *p = &S.player;
    int w = 0;
    for (int i = 0; i < S.projN; i++) {
        tor_proj_t q = S.projectiles[i];
        if (q.delay > 0) { q.delay--; S.projectiles[w++] = q; continue; }
        q.x += q.vx; q.life--;
        q.z = 14 + tor_sin(q.life * 0.3) * 1.5;
        if (p->invuln <= 0 && p->state != PS_LIE && p->state != PS_GETUP && p->state != PS_KNOCKDOWN && p->z < 20 &&
            fabs(q.x - p->x) < 8 && fabs(q.y - p->y) < 9) {
            playerHit(q.dmg ? q.dmg : TOR_TYPES[KIND_NOTICE].dmgDays, q.vx > 0 ? 1 : -1, 0); Snd_paper();
            popup(p->x, p->y - p->h - 14, q.kind == PK_BOX ? "BOX FILE" : q.kind == PK_NOTICE ? "DISCREPANCY" : "PAPERWORK", C_DIM, 30);
            continue;
        }
        if (q.life > 0 && q.x > S.camX - 20 && q.x < S.camX + W + 20) S.projectiles[w++] = q;
    }
    S.projN = w;
}

/* =====================================================================
   WAVES AND CAMERA
   ===================================================================== */
static void updateWave(void)
{
    const tor_player_t *p = &S.player;
    if (S.camLocked) {
        /* the camera pans inside the stretch with the player */
        const int camMin = S.zone * ZONE_W, camMax = camMin + ZONE_W - W;
        S.camX += (clampd(p->x - W / 2, camMin, camMax) - S.camX) * 0.12;
        /* spawn queue */
        S.waveT++;
        int w = 0;
        for (int i = 0; i < S.waveN; i++) {
            const tor_queued_t q = S.waveQueue[i];
            if (S.waveT >= q.t) {
                const double x = q.side > 0 ? S.camX + W + 14 : S.camX - 14;
                const double y = rnd(FLOOR_TOP + 6, FLOOR_BOT - 6);
                tor_enemy_t e = mkEnemy(q.type, x, y);
                e.side = q.side;
                if (TOR_TYPES[e.kind].boss) { e.x = S.zone * ZONE_W + 262; e.y = 188; e.state = ES_ARRIVE; e.st = 0; e.timer = 120; e.bursts = 0; e.phase = 0; e.servesLeft = TOR_TYPES[e.kind].serves; e.face = -1; }
                enemyPush(&e);
                continue;
            }
            S.waveQueue[w++] = q;
        }
        S.waveN = w;
        int live = 0;
        for (int i = 0; i < S.enemyN; i++) if (S.enemies[i].state != ES_SERVED) live++;
        if (S.waveN == 0 && live == 0 && S.waveSpawned) {
            S.waveSpawned = 0;
            if (S.zone < ZONES - 1) { S.camLocked = 0; Snd_go(); }
        }
    } else {
        /* camera follows until the next zone's edge, then locks and spawns */
        const double target = clampd(p->x - 110, S.zone * ZONE_W, (S.zone + 1) * ZONE_W);
        S.camX += (target - S.camX) * 0.12;
        if (S.camX > (S.zone + 1) * ZONE_W - 0.5) {
            S.camX = (S.zone + 1) * ZONE_W; S.zone++; S.camLocked = 1;
            /* served agents from the last street stay behind */
            int w = 0, held = -1;
            for (int i = 0; i < S.enemyN; i++) {
                if (S.enemies[i].state == ES_SERVED) continue;
                if (i == S.player.held) held = w;
                S.enemies[w++] = S.enemies[i];
            }
            S.enemyN = w; S.player.held = held;
            queueWave(S.zone);
            syncPanel();
        }
    }
}

/* =====================================================================
   UPDATE
   ===================================================================== */
static int attackLimit(void) { return LV()->maxAttackers ? LV()->maxAttackers : TUNE_MAX_ATTACKERS; }

static void update(void)
{
    S.tick++; S.t++;
    if (S.signOut) S.signT++;
    if (S.mode != MODE_PLAY) {
        /* nothing in the world moves off the pitch, but a shake and the popups still die away */
        if (S.shake > 0) S.shake = js_max(0, S.shake - 0.25);
        int w = 0;
        for (int i = 0; i < S.popupN; i++) {
            tor_popup_t *q = &S.popups[i];
            q->t--; q->y += q->vy;
            if (q->t > 0) { if (w != i) S.popups[w] = *q; w++; }
        }
        S.popupN = w;
        if (S.mode == MODE_STORY) updateStory();
        else if (S.mode == MODE_CARD) updateCard();
        else if (S.mode == MODE_CLEARED || S.mode == MODE_WON) updateCelebrate();
        else if (S.mode == MODE_FINAL) updateFinal();
        updatePapers();
        return;
    }

    int w = 0;
    for (int i = 0; i < S.popupN; i++) {
        tor_popup_t *q = &S.popups[i];
        q->t--; q->y += q->vy;
        if (q->t > 0) { if (w != i) S.popups[w] = *q; w++; }
    }
    S.popupN = w;
    if (S.comboT > 0) { S.comboT--; if (S.comboT == 0) S.combo = 0; }
    if (S.combo == 0) S.streakNext = 8;
    else if (S.combo >= S.streakNext) {   /* every eighth hit of a streak hands back a day */
        char t[POPUP_TEXT], num[8];
        const double gain = units(1);
        S.streakNext += 8;
        S.days = js_min(LV()->days, S.days + gain);
        js_num(num, sizeof num, gain);
        snprintf(t, sizeof t, "%d HIT STREAK  +%s %s", S.combo, num, unitName());
        popup(S.player.x, S.player.y - S.player.h - 8, t, C_CYAN, 60);
        Snd_pickup(); shake(1);
    }
    if (S.shake > 0) S.shake = js_max(0, S.shake - 0.25);

    if (S.freeze > 0) { S.freeze--; return; }
    S.lull++;
    if (S.tip == 0 && S.hitsLanded >= 3) S.tip = 1;
    else if (S.tip == 1 && (S.returns >= 1 || S.level > 0)) S.tip = 2;

    /* calendar */
    S.dayAcc++;
    if (LV()->dark) {
        if (S.lightOff > 0) S.lightOff--;
        else if (--S.lightT <= 0) { S.lightOff = 120; S.lightT = 480 + (int)(tor_rand() * 360); Snd_hit(); }
    }
    if (LV()->wind) updateWind();
    if (S.dayAcc >= LV()->dayTicks) { S.dayAcc = 0; S.days -= 1; if (S.days <= 0) { S.days = 0; S.mode = MODE_LOST; S.t = 0; Bgm_stop(24); Snd_lose(); return; } }

    if (bufHit > 0) bufHit--;
    if (bufJump > 0) bufJump--;
    if (bufServe > 0) bufServe--;

    updatePlayer(&S.player);
    if (S.mode != MODE_PLAY) return;
    for (int i = 0; i < S.enemyN; i++) updateEnemy(i);
    if (LV()->snow) updateSnow();
    updateProjectiles();
    updatePickups();
    updateWave();
    for (int i = 0; i < S.binN; i++) if (S.bins[i].wob > 0) S.bins[i].wob--;
}
