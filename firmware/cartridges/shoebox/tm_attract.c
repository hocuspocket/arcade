/* Shoebox in C: the title logotype and drawAttract(). Part of shoebox.c. */
#ifndef TM_UNITY
#error "tm_attract.c is part of shoebox.c and is compiled through it"
#endif

/* ---------- title logotype: 7x9 heavy display face, gold gradient, dark green outline, hard shadow ----------
   buildLogo() ran in the asset tool: tm_spr_logo is its logoCache and
   tm_logo_px its logoPixels. The sheen is an rgba fill over the letters in
   game.js; here each lit letter pixel goes through the sheen remap, whose
   entries are the gold rows under that fill. game.js lights a pixel when
   d = x - y * 0.6 - sweep has 0 <= d < 5; the tool checks that this is
   0 <= 5 (x - sweep) - 3 y < 25 for every pixel and every sweep, so the
   test is integer here. */
static void drawLogo(int x, int y)
{
    con_blit(con, &tm_spr_logo, x, y, 0, NULL);
    /* a sheen sweeps across the letters every few seconds */
    const int sweep = (int)(((int64_t)S.tick * 3) % 640) - 140;
    for (int i = 0; i < TM_LOGO_PX_N; i++) {
        const tm_logo_px_t *p = &tm_logo_px[i];
        const int k = 5 * (p->x - sweep) - 3 * p->y;
        if (k >= 0 && k < 25) veil(x + p->x, y + p->y, LOGO_SC, LOGO_SC, tm_veil_sheen);
    }
    /* a line of receipts under the name, eaten left to right and then laid out again */
    const int n = 20, sp = 8, x0 = x + js_round((LOGO_W - (n - 1) * sp) / 2.0), ly = y + LOGO_H + 2;
    const int eaten = (S.tick / 6) % (n + 8);
    for (int i = 0; i < n; i++) {
        if (i < eaten) continue;
        con_rect(con, x0 + i * sp, ly, 2, 2, (i == eaten) ? TM_C_power : TM_C_pellet);
    }
}

/* The rgba(5,10,7,0.88) fill over the maze becomes the attract veil: the
   maze and its receipts are remapped to the entries the asset tool baked
   for each of their colours under that fill. */
static void drawAttract(void)
{
    veil(OX, OY, MW, ROWS * T, tm_veil_attract);

    drawLogo(js_round(160 - LOGO_W / 2.0), 21);            /* letters 23..50, shadow to 53, receipts at 56 */
    drawTextC("SELF ASSESSMENT", 160, 64, TM_C_dim);
    if (!Bgm_playing() && !snd_muted()) drawTextC("TAP OR PRESS A KEY FOR MUSIC", 160, 212, TM_C_dim);

    const int frame = (S.tick / 9) % 2;
    static const char *const names[5] = { "TAXPAYER", "ASSESSOR", "ALGORITHM", "JUNIOR", "COMPLIANCE" };
    static const char *const desc[5] = { "THAT'S YOU", "BEHIND YOU", "THE MIRROR", "YOUR COLUMN", "GUARDS CORNER" };
    static const int cols[5] = { TM_C_pac, TM_C_violet, TM_C_teal, TM_C_silver, TM_C_brick };
    for (int i = 0; i < 5; i++) {
        const int y = 78 + i * 19;
        blit(i == 0 ? pacSprite(RIGHT, frame) : insSprite(i - 1, RIGHT, frame), 58, y + 3);
        drawText(names[i], 74, y, cols[i]);
        drawText(desc[i], 174, y, TM_C_dim);
    }

    const int blink = (S.tick / 24) % 2 == 0;
    if (blink) drawTextC("PRESS START", 160, 180, TM_C_white);
    char best[16], line[24];
    pad(best, sizeof best, S.best, 6);
    snprintf(line, sizeof line, "BEST  %s", best);
    drawTextC(line, 160, 197, TM_C_amber);
}
