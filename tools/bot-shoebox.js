#!/usr/bin/env node
/* A competent scripted Shoebox player, run outside the cartridge against the real game.js
   (through sim-shoebox's headless runner). It takes the nearest receipt by breadth first
   search, refuses any tile an inspector can reach before it can, heads for a deduction pellet
   when an inspector is close, and chases frightened inspectors it can still catch.
   Not a tape: it plays closed loop, so it measures difficulty rather than guarding the C.

   node tools/bot-shoebox.js [seeds=12] [level=1] [margin=1.5] [ticks=216000] [verbose=1]
   Prints, per seed: years cleared, lives lost, which inspector took each life, ticks played;
   then a summary by year (deaths, and who killed). */
"use strict";
const sim = require("./sim-shoebox.js");
const KEY = sim.KEY;
const DXS = [0, -1, 0, 1], DYS = [-1, 0, 1, 0], DIRKEY = [KEY.up, KEY.left, KEY.down, KEY.right];
const NAMES = ["Assessor", "Algorithm", "Junior", "Compliance"];
const press = function (k) { return (1 << k) | (1 << (16 + k)); };

function passable(grid, c, r) {
  if (r < 0 || r >= 17) return false;
  const ch = grid[r][((c % 26) + 26) % 26];
  return ch !== "#" && ch !== "-";
}
/* is the way straight ahead a wall? then turning back is the only way out of a dead end */
function blocked(grid, pt, d) { return d < 0 || !passable(grid, ((pt[0] + DXS[d]) % 26 + 26) % 26, pt[1] + DYS[d]); }
function bfs(grid, c0, r0, ok) {
  const dist = new Int16Array(26 * 17).fill(-1), first = new Int8Array(26 * 17).fill(-1), q = [r0 * 26 + c0];
  dist[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const at = q[qi], c = at % 26, r = (at / 26) | 0;
    for (let d = 0; d < 4; d++) {
      const nc = ((c + DXS[d]) % 26 + 26) % 26, nr = r + DYS[d];
      if (!passable(grid, nc, nr)) continue;
      const k = nr * 26 + nc;
      if (dist[k] >= 0) continue;
      if (ok && !ok(k, dist[at] + 1)) continue;
      dist[k] = dist[at] + 1; first[k] = at === r0 * 26 + c0 ? d : first[at];
      q.push(k);
    }
  }
  return { dist: dist, first: first };
}
const tileOf = function (o) { return [((Math.floor(o.x / 12) % 26) + 26) % 26, Math.floor(o.y / 12)]; };
function nextCentre(p) {
  const c = Math.floor(p.x / 12), r = Math.floor(p.y / 12), off = (p.x - (c * 12 + 6)) * DXS[p.dir] + (p.y - (r * 12 + 6)) * DYS[p.dir];
  return off > 0 ? [((c + DXS[p.dir]) % 26 + 26) % 26, r + DYS[p.dir]] : [((c % 26) + 26) % 26, r];
}

function aim(T, opt, at, margin, ctx) {
  const S = T.S, grid = T.grid, p = S.pac;
  const gs = Math.min(1.70, 1.34 + (S.level - 1) * 0.05), ratio = p.speed / gs;  // my tiles per ghost tile
  const threats = ctx.threats, reach = ctx.reach;
  /* a tile is safe if I get there at least `margin` tiles before any threat does */
  function safe(k, md) {
    for (let i = 0; i < reach.length; i++) {
      const gd = reach[i] && reach[i][k];
      if (gd >= 0 && md * (1 / ratio) + margin > gd) return false;
    }
    return true;
  }
  const b = bfs(grid, at[0], at[1], safe);
  const nearest = threats.reduce(function (m, g) { return Math.min(m, Math.hypot(g.x - p.x, g.y - p.y) / 12); }, 99);
  let best = -1, bestD = 1e9;
  /* chase a frightened inspector it can reach while the window lasts */
  if (S.frightT > 60) S.ghosts.forEach(function (g) {
    if (!g.fright || g.state !== "out") return;
    const t = tileOf(g), k = t[1] * 26 + t[0];
    if (b.dist[k] > 0 && b.dist[k] < bestD && b.dist[k] * 12 / p.speed < S.frightT - 30 && b.dist[k] < 12) { bestD = b.dist[k]; best = k; }
  });
  /* an inspector is close: a deduction pellet is worth a detour */
  if (best < 0 && nearest < opt.pelletRange) for (let k = 0; k < b.dist.length; k++) {
    if (grid[(k / 26) | 0][k % 26] === "o" && b.dist[k] > 0 && b.dist[k] < bestD) { bestD = b.dist[k]; best = k; }
  }
  if (best < 0) {
    /* the nearest receipt, minus a price for ending the trip with an inspector close behind */
    let bestScore = 1e9;
    for (let k = 0; k < b.dist.length; k++) {
      const ch = grid[(k / 26) | 0][k % 26];
      if (!((ch === "." || (ch === "o" && nearest < 99)) && b.dist[k] > 0)) continue;
      let pen = 0;
      for (let i = 0; i < reach.length; i++) { const gd = reach[i] && reach[i][k]; if (gd >= 0) pen += Math.max(0, opt.slack - (gd - b.dist[k] / ratio)) * opt.slackW; }
      if (b.dist[k] + pen < bestScore) { bestScore = b.dist[k] + pen; best = k; }
    }
  }
  if (best >= 0) return b.first[best];
  return -1;
}

/* plan from the next tile centre; a thinner lead beats being boxed in */
function choose(T, opt) {
  const grid = T.grid, p = T.S.pac;
  const at = nextCentre(p);
  if (!passable(grid, at[0], at[1])) return p.dir;
  const threats = T.S.ghosts.filter(function (g) { return g.state === "out" && !g.fright; });
  const ctx = { threats: threats, reach: threats.map(function (g) { const t = tileOf(g); return passable(grid, t[0], t[1]) ? bfs(grid, t[0], t[1], null).dist : null; }) };
  let d = -1;
  for (const m of [opt.margin - opt.stall, (opt.margin - opt.stall) / 2, 0 - opt.stall]) { d = aim(T, opt, at, m, ctx); if (d >= 0) break; }
  if (d < 0) d = flee(T, at, ctx, p);
  /* hold the heading until the centre is close, so a queued turn is not taken early */
  const px = Math.abs(at[0] * 12 + 6 - p.x) + Math.abs(at[1] * 12 + 6 - p.y);
  return px > 2 ? p.dir : d;
}
/* boxed in: the way out with the most room, judged by how many tiles I can still reach before an inspector */
function flee(T, at, ctx, p) {
  const grid = T.grid, S = T.S, ratio = p.speed / Math.min(1.70, 1.34 + (S.level - 1) * 0.05);
  let pick = p.dir, bestScore = -1e9;
  for (let d = 0; d < 4; d++) {
    const nc = ((at[0] + DXS[d]) % 26 + 26) % 26, nr = at[1] + DYS[d];
    if (!passable(grid, nc, nr)) continue;
    const k0 = nr * 26 + nc;
    const b = bfs(grid, nc, nr, function (k, md) {
      for (let i = 0; i < ctx.reach.length; i++) { const gd = ctx.reach[i] && ctx.reach[i][k]; if (gd >= 0 && (md + 1) / ratio > gd) return false; }
      return true;
    });
    let room = 0;
    for (let k = 0; k < b.dist.length; k++) if (b.dist[k] >= 0) room++;
    let lead = 99;
    for (let i = 0; i < ctx.reach.length; i++) if (ctx.reach[i] && ctx.reach[i][k0] >= 0) lead = Math.min(lead, ctx.reach[i][k0]);
    const score = room * 3 + lead;
    if (score > bestScore) { bestScore = score; pick = d; }
  }
  return pick;
}

/* ---- look ahead: play each way on a copy of the game for a second or two and keep the best ---- */
const OPP = [2, 3, 0, 1];
function snapshot(inst) {
  return { S: JSON.stringify(inst.T.S), grid: inst.T.grid.map(function (r) { return r.slice(); }), rng: inst.rng.state() };
}
function restore(inst, snap) {
  const S = inst.T.S, o = JSON.parse(snap.S);
  Object.keys(o).forEach(function (k) { S[k] = o[k]; });
  for (let r = 0; r < snap.grid.length; r++) for (let c = 0; c < snap.grid[r].length; c++) inst.T.grid[r][c] = snap.grid[r][c];
  inst.rng.set(snap.rng);
}
/* distance from every tile to the nearest receipt, to steer the rollout between the first move and the horizon */
function dotMap(grid) {
  const dist = new Int16Array(26 * 17).fill(-1), q = [];
  for (let r = 0; r < 17; r++) for (let c = 0; c < 26; c++) if (grid[r][c] === "." || grid[r][c] === "o") { dist[r * 26 + c] = 0; q.push(r * 26 + c); }
  for (let qi = 0; qi < q.length; qi++) {
    const at = q[qi], c = at % 26, r = (at / 26) | 0;
    for (let d = 0; d < 4; d++) {
      const nc = ((c + DXS[d]) % 26 + 26) % 26, nr = r + DYS[d];
      if (!passable(grid, nc, nr) || dist[nr * 26 + nc] >= 0) continue;
      dist[nr * 26 + nc] = dist[at] + 1; q.push(nr * 26 + nc);
    }
  }
  return dist;
}
function rollout(inst, snap, first, opt, dm) {
  const T = inst.T, S = T.S;
  restore(inst, snap);
  let prev = S.score, early = 0, outcome = 0, t = 0;
  for (; t < opt.horizon; t++) {
    let d = first;
    if (t >= opt.hold) {
      const pt = tileOf(S.pac);
      let best = -1, bd = 1e9;
      // an inspector inside six tiles: run for the open side instead of the nearest receipt
      let near = false;
      for (let i = 0; i < S.ghosts.length; i++) {
        const g = S.ghosts[i];
        if (g.state === "out" && !g.fright && Math.hypot(g.x - S.pac.x, g.y - S.pac.y) < 72) near = true;
      }
      for (let k = 0; k < 4; k++) {
        if (k === OPP[S.pac.dir] && S.pac.dir >= 0 && !near && !blocked(T.grid, pt, S.pac.dir)) continue;
        const nc = ((pt[0] + DXS[k]) % 26 + 26) % 26, nr = pt[1] + DYS[k];
        if (!passable(T.grid, nc, nr)) continue;
        let v = dm[nr * 26 + nc];
        if (near) {
          let m = 1e9;
          for (let i = 0; i < S.ghosts.length; i++) {
            const g = S.ghosts[i];
            if (g.state === "out" && !g.fright) m = Math.min(m, Math.hypot(g.x - (nc * 12 + 6), g.y - (nr * 12 + 6)));
          }
          v = -m + (v < 0 ? 40 : v) * 0.3;
        }
        if (v < bd || best < 0) { bd = v; best = k; }
      }
      d = best < 0 ? S.pac.dir : best;
    }
    sim.feed(inst.input, 1 << DIRKEY[d]);
    inst.game.update();
    early += (S.score - prev) * (1 + (opt.horizon - t) / opt.horizon); prev = S.score;
    if (S.mode === "dying") { outcome = -3000 + t * 4; break; }
    if (S.mode === "cleared") { outcome = 3000; break; }
    if (S.mode !== "play") break;
  }
  const gain = early;
  if (!outcome) { const pt = tileOf(S.pac), dd = dm[pt[1] * 26 + pt[0]]; outcome = gain + t * 2 - 6 * (dd < 0 ? 40 : dd); }
  inst.calls.length = 0; inst.tones.length = 0;
  return outcome;
}
function lookahead(inst, opt) {
  const T = inst.T, p = T.S.pac, grid = T.grid;
  const at = nextCentre(p);
  const snap = snapshot(inst), dm = dotMap(grid);
  let pick = p.dir, bestV = -1e9;
  const vals = [];
  for (let d = 0; d < 4; d++) {
    if (d !== p.dir && d !== OPP[p.dir]) { const nc = ((at[0] + DXS[d]) % 26 + 26) % 26; if (!passable(grid, nc, at[1] + DYS[d])) continue; }
    else if (d === p.dir && !passable(grid, ((at[0] + DXS[d]) % 26 + 26) % 26, at[1] + DYS[d]) && at[0] === tileOf(p)[0] && at[1] === tileOf(p)[1] && false) continue;
    let v = 0;
    for (let n = 0; n < opt.samples; n++) v += rollout(inst, snap, d, opt, dm);
    v = v / opt.samples + (d === p.dir ? 3 : 0) - (d === OPP[p.dir] ? 25 : 0);
    vals.push(d + ":" + v.toFixed(0));
    if (v > bestV) { bestV = v; pick = d; }
  }
  restore(inst, snap);
  return pick;
}

function play(seed, opt) {
  const inst = sim.boot({ seed: seed });
  const out = { seed: seed, cleared: 0, deaths: [], ticks: 0, over: false, score: 0 };
  let waited = 20;
  const T = inst.T;
  let lastDots = -1, lastAt = 0;
  const memoD = { d: 0, has: false };
  for (let i = 0; i < opt.ticks; i++) {
    inst.clock.tick = i; inst.runTimers();
    const S = T.S;
    let v = 0;
    if (S.mode === "attract") { if (--waited <= 0) { v = press(KEY.start); waited = 30; } }
    else if (S.mode === "play" && opt.look) {
      if (S.dots !== lastDots) { lastDots = S.dots; lastAt = i; }
      if (i - lastAt > 420) {   // standoff: no receipt for 7 s, so walk the shortest way to one and take the risk
        const dm = dotMap(T.grid), pt = tileOf(S.pac);
        let best = S.pac.dir, bd = 1e9;
        for (let k = 0; k < 4; k++) {
          if (k === OPP[S.pac.dir] && S.pac.dir >= 0 && !blocked(T.grid, pt, S.pac.dir)) continue;
          const nc = ((pt[0] + DXS[k]) % 26 + 26) % 26, nr = pt[1] + DYS[k];
          if (!passable(T.grid, nc, nr)) continue;
          const dv = dm[nr * 26 + nc];
          if (dv >= 0 && dv < bd) { bd = dv; best = k; }
        }
        memoD.d = best; memoD.has = true;
      } else if (i % opt.every === 0 || !memoD.has) { memoD.d = lookahead(inst, opt); memoD.has = true; }
      v = 1 << DIRKEY[memoD.d];
    }
    else if (S.mode === "play") {
      if (S.dots !== lastDots) { lastDots = S.dots; lastAt = i; }
      opt.stall = Math.floor((i - lastAt) / 180);   // getting impatient: thin the lead it demands
      v = 1 << DIRKEY[choose(T, opt)];
    }
    sim.feed(inst.input, v);
    const was = S.mode, lvl = S.level;
    inst.game.update();
    if (opt.level > 1 && (was === "attract" || was === "over") && S.mode === "ready") { S.level = opt.level; T.buildGrid(); }
    if (was === "play" && S.mode === "dying") {
      let killer = -1, nd = 1e9;
      S.ghosts.forEach(function (g, k) { const d = Math.hypot(g.x - S.pac.x, g.y - S.pac.y); if (g.state === "out" && !g.fright && d < nd) { nd = d; killer = k; } });
      out.deaths.push({ level: lvl, by: killer, owed: S.owed });
    }
    if (was !== "cleared" && S.mode === "cleared") out.cleared++;
    if (S.mode === "over") { out.over = true; out.ticks = i; break; }
  }
  if (!out.over) out.ticks = opt.ticks;
  out.score = T.S.score; out.level = T.S.level;
  if (opt.dump) { const S = T.S; console.error("dots", S.dots, "pac", S.pac.x, S.pac.y, S.pac.dir, "mode", S.mode, S.ghosts.map(function (g) { return g.state + ":" + (g.x | 0) + "," + (g.y | 0); }).join(" ")); T.grid.forEach(function (r) { console.error(r.join("")); }); }
  return out;
}

if (require.main === module) {
  const cfg = {};
  process.argv.slice(2).forEach(function (a) { const m = /^([\w-]+)=(.*)$/.exec(a); if (m) cfg[m[1]] = m[2]; });
  const opt = { seeds: +(cfg.seeds || 12), level: +(cfg.level || 1), margin: +(cfg.margin || 1.5), pelletRange: +(cfg.pellet || 6), look: cfg.look !== "0", horizon: +(cfg.horizon || 90), hold: +(cfg.hold || 14), samples: 1, every: +(cfg.every || 3), slack: +(cfg.slack || 6), slackW: +(cfg.slackw || 2), ticks: +(cfg.ticks || 216000), dump: !!cfg.dump };
  const byYear = {}, killers = [0, 0, 0, 0];
  let cleared = 0, ticks = 0, lives = 0;
  const rows = [];
  for (let s = +(cfg.from || 1); s < +(cfg.from || 1) + opt.seeds; s++) {
    const r = play(s, opt);
    if (cfg.json) { console.log("JSON " + JSON.stringify(r)); continue; }
    rows.push(r);
    cleared += r.cleared; ticks += r.ticks; lives += r.deaths.length;
    r.deaths.forEach(function (d) { byYear[d.level] = (byYear[d.level] || 0) + 1; if (d.by >= 0) killers[d.by]++; });
    if (cfg.verbose) console.log("seed " + s + ": cleared " + r.cleared + ", ended year " + r.level + (r.over ? " (game over)" : " (tick cap)") + ", " + (r.ticks / 60 | 0) + "s, score " + r.score +
      ", deaths " + r.deaths.map(function (d) { return "y" + d.level + ":" + (d.by >= 0 ? NAMES[d.by][0] : "?"); }).join(" "));
  }
  console.log("bot, " + opt.seeds + " seeds from year " + opt.level + " (margin " + opt.margin + "): years cleared avg " + (cleared / opt.seeds).toFixed(1) +
    ", avg play " + (ticks / opt.seeds / 60 | 0) + "s, lives lost avg " + (lives / opt.seeds).toFixed(1));
  console.log("  deaths by year: " + Object.keys(byYear).map(function (y) { return "y" + y + "=" + byYear[y]; }).join(" "));
  console.log("  killers: " + NAMES.map(function (n, i) { return n + " " + killers[i]; }).join(", "));
}
module.exports = { play: play, choose: choose, lookahead: lookahead };
