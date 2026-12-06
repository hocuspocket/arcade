/* Shoebox in C: UPDATE. Part of shoebox.c. */
#ifndef TM_UNITY
#error "tm_update.c is part of shoebox.c and is compiled through it"
#endif

/* =====================================================================
   UPDATE
   ===================================================================== */
static void update(void)
{
    S.tick++;
    S.t++;

    if (S.mode == M_ATTRACT) return;

    if (S.mode == M_READY) {
        if (S.t > 130) { S.mode = M_PLAY; S.t = 0; }
        return;
    }

    if (S.mode == M_DYING) {
        S.pac.dead++;
        if (S.pac.dead > 100) {
            S.lives--;
            if (S.lives <= 0) { S.mode = M_OVER; S.t = 0; Bgm_stop(500); if (S.score > S.best) { S.best = S.score; saveBest(); } }
            else { resetActors(); S.mode = M_READY; S.t = 0; }
        }
        return;
    }

    if (S.mode == M_CLEARED) {
        S.flash = (S.t / 8) % 2;
        if (S.t > 150) { S.level++; startLevel(); }
        return;
    }

    if (S.mode == M_OVER) {
        if (S.t > 260) { S.mode = M_ATTRACT; S.t = 0; resetActors(); buildGrid(); Bgm_play(); }
        return;
    }

    /* --- playing --- */
    {
        int w = 0;
        for (int i = 0; i < S.npopups; i++) { popup_t *p = &S.popups[i]; p->t--; if (p->t > 0) S.popups[w++] = *p; }
        S.npopups = w;
    }
    if (S.freeze > 0) { S.freeze--; return; }

    S.modeT++;
    if (S.tell > 0) S.tell--;
    const int deskBefore = atDesk();

    if (S.frightT > 0) {
        S.frightT--;
        if (S.frightT == 0) {
            for (int i = 0; i < 4; i++) S.ghosts[i].fright = 0;
            S.frightChain = 0;
        }
    }

    /* player: the walk cycle only advances while he actually moves */
    const double px = S.pac.m.x, py = S.pac.m.y;
    steer();
    advance(&S.pac.m, S.pac.speed, pacCentre);
    if (S.pac.m.x != px || S.pac.m.y != py) S.pac.anim++;

    int pt[2];
    tileOf(&S.pac.m, pt);
    const char cell = grid[pt[1]][pt[0]];
    if (cell == '.' || cell == 'o') {
        grid[pt[1]][pt[0]] = ' ';
        S.dots--; S.dotsEaten++;
        const int val = cell == '.' ? 10 : 50;
        addScore(val);
        const int sur0 = surcharge();
        S.owed = S.owed - val > 0 ? S.owed - val : 0;
        if (surcharge() > sur0) Snd_sting();
        if (cell == 'o') {
            Snd_power();
            const int secs = frightSecs();
            if (secs > 0) {
                S.frightT = secs * 60;
                S.frightChain = 0;
                for (int i = 0; i < 4; i++) { ghost_t *g = &S.ghosts[i]; if (g->state == G_OUT) { g->fright = 1; g->m.dir = OPP[g->m.dir]; } }
            }
        } else if (S.dotsEaten % 2 == 0) Snd_waka();

        if (S.dotsEaten == 44 || S.dotsEaten == 124) { S.bonusT = 9 * 60; }
        if (S.dots <= 0) {
            S.mode = M_CLEARED; S.t = 0; Snd_filed();
            if (!S.lost) addScore(1000);          /* a clean year: no life lost */
            return;
        }
    }

    /* bonus */
    if (S.bonusT > 0) {
        S.bonusT--;
        const int bx = 13 * T + T / 2, by = 15 * T + T / 2;
        if (fabs(S.pac.m.x - bx) < 8 && fabs(S.pac.m.y - by) < 8) {
            const int v = bonusValue();
            addScore(v); S.bonusT = 0;
            pushPopup(bx, by, 70, v, TM_C_envFlap);
            Snd_bonus();
        }
    }

    /* ghosts */
    for (int i = 0; i < 4; i++) stepGhost(&S.ghosts[i]);
    if (atDesk() != deskBefore) {
        reverseAll();
        if (deskBefore) { S.tell = 75; Snd_hunt(); }
    }

    /* collisions */
    for (int i = 0; i < 4; i++) {
        ghost_t *g = &S.ghosts[i];
        if (g->state != G_OUT) continue;
        if (fabs(g->m.x - S.pac.m.x) > 8 || fabs(g->m.y - S.pac.m.y) > 8) continue;
        if (g->fright) {
            S.frightChain = S.frightChain < 3 ? S.frightChain : 3;
            const int v = 200 << S.frightChain;   /* 200 * Math.pow(2, chain), chain 0..3: exact either way */
            S.frightChain++;
            addScore(v);
            g->fright = 0; g->state = G_EYES; g->eaten = 1;
            pushPopup(g->m.x, g->m.y, 55, v, TM_C_cyan);
            if (S.frightChain == 4) {             /* all four in one deduction: a bonus */
                addScore(1000);
                pushPopup(g->m.x, g->m.y - 11, 70, -2, TM_C_pac);   /* text -2 is "ALL 4" */
            }
            S.freeze = 30;
            Snd_eat();
        } else {
            S.mode = M_DYING; S.t = 0; S.pac.dead = 0; S.bonusT = 0; S.lost = 1;
            Snd_die();
            return;
        }
    }
}
