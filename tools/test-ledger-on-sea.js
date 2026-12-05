// Unit checks for cartridge 07, Ledger-on-Sea: the generated assets, the map, the car's rules
// run under node, and headless drives with the real shim (tools/sim-common.js).
//
//   node tools/test-ledger-on-sea.js
"use strict";
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const A = require(path.join(ROOT, "games", "ledger-on-sea", "assets.js"));
const SIM = require("./sim-ledger-on-sea.js");
const SG = require("./sim-common.js");
const D = require(path.join(ROOT, "games", "ledger-on-sea", "src", "district1.js"));

let passed = 0, failed = 0;
function ok(name, cond, detail) { if (cond) passed++; else { failed++; console.log("FAIL  " + name + (detail ? "  " + detail : "")); } }
function eq(name, got, want) { ok(name, got === want, "got " + got + ", expected " + want); }

/* ---------- assets ---------- */
const N = A.district.size, M = A.district;
eq("palette: 256 colours", A.palette.length, 768);
ok("palette: the cover's range 96 to 119 is left empty", (function () { for (let i = 96 * 3; i < 120 * 3; i++) if (A.palette[i]) return false; return true; })());
eq("the map is 128 tiles a side", N, 128);
["floor", "bh", "bt", "gt", "fd", "lane", "prop"].forEach(function (k) { eq("map layer " + k + " covers the map", M[k].length, N * N); });
eq("ground textures: 16 x 16 each", A.floors.full.length, A.floors.count * 256);
eq("ground textures: 4 x 4 each for the middle distance", A.floors.mid.length, A.floors.count * 16);
eq("wall textures: 32 x 32 each", A.walls.full.length, A.walls.count * 1024);
eq("wall textures: 8 x 8 each for the middle distance", A.walls.mid.length, A.walls.count * 64);
ok("every tile's ground is a texture there is", Array.from(M.floor).every(function (f) { return f < A.floors.count; }));
ok("every building wears a wall texture, and its blank wall follows it", (function () {
  for (let i = 0; i < N * N; i++) if (M.bh[i] && (M.bt[i] < 1 || M.bt[i] + 1 >= A.walls.count || M.gt[i] >= A.walls.count)) return false;
  return true;
})());
ok("no building is lower than the camera can see over (two storeys at least)", (function () { for (let i = 0; i < N * N; i++) if (M.bh[i] === 1) return false; return true; })());
eq("the sine: 1024 steps", A.sin.length, 1024);
eq("the sine: a quarter turn is one", A.sin[256], 16384);
eq("five vehicles", A.vehicles.length, 5);
A.vehicles.forEach(function (v) { eq(v.name + ": a sprite for every heading at every size", v.sprites.length, A.carHeadings * A.carSizes.length); });
ok("every vehicle is drawn in the first paint, for the game to recolour", A.vehicles.every(function (v) {
  return v.sprites.every(function (sp) { for (let i = 0; i < sp.data.length; i++) if (sp.data[i] >= A.idx.paint + 4 && sp.data[i] < A.idx.paint + 24) return false; return true; });
}));
eq("the townsfolk: seven sprites at every size", A.people.sprites.length, A.people.sizes.length * A.people.per);
eq("smoke: two tones at every radius", A.smoke.sprites.length, A.smoke.radii.length * 2);
ok("the heading table names a sprite for every angle", A.headIdx.length === 256 && Array.from(A.headIdx).every(function (k) { return (k & 127) < A.carHeadings; }));
ok("the heading table is fine astern: a new sprite at least every 6 degrees within 24", (function () {
  let run = 0, worst = 0, last = -1;
  for (let a = 0; a <= 17; a++) { if (A.headIdx[a] === last) run++; else { worst = Math.max(worst, run); run = 1; last = A.headIdx[a]; } }
  return Math.max(worst, run) <= 5;
})());
ok("a car seen from the left is the mirror of the same car from the right", (A.headIdx[20] & 127) === (A.headIdx[236] & 127) && (A.headIdx[20] & 128) === 0 && (A.headIdx[236] & 128) === 128);
A.props.forEach(function (p) {
  eq("street furniture, the " + p.name + ": a sprite at every heading and size", p.sprites.length, p.heads * p.nsz);
  eq("the " + p.name + ": its count of sizes is its sizes", p.nsz, p.sizes.length);
});
eq("street furniture is counted", A.propCount, A.props.length);
{
  const lamp = A.props[0];
  ok("a lamp post is a column the game draws and a head that turns to hang over the road", lamp.name === "lamp" && lamp.pole > 256 && lamp.heads === 9 && lamp.dbl === 0);
  ok("nothing else stands on a column", A.props.every(function (p, k) { return k === 0 || p.pole === 0; }));
  /* a lamp's head from the side reaches out further than from behind */
  ok("the lamp's arm reaches out sideways when seen from the side", lamp.sprites[4 * lamp.nsz + lamp.nsz - 1].w > lamp.sprites[lamp.nsz - 1].w * 2);
  const VS = require(path.join(ROOT, "games", "ledger-on-sea", "src", "vehicles.js"));
  A.vehicles.forEach(function (v, k) {
    const S = VS.list[k].shape, NS = A.carSizes.length, astern = v.sprites[NS - 1], abeam = v.sprites[12 * NS + NS - 1];
    /* dead astern a car is its own mirror image, edge for edge */
    let skew = 0;
    for (let y = 0; y < astern.h; y++) {
      let l = -1, r = -1;
      for (let x = 0; x < astern.w; x++) if (astern.data[y * astern.w + x]) { if (l < 0) l = x; r = x; }
      if (l >= 0) skew = Math.max(skew, Math.abs((astern.ax - l) - (r - astern.ax)));
    }
    ok(v.name + " astern is the same left and right", skew <= 1, "out by " + skew);
    ok(v.name + " is as long abeam as its shape says, at a quarter of a pixel a centimetre", Math.abs(abeam.w - (S.front - S.rear) / 4) <= 5, abeam.w + " px for " + (S.front - S.rear) + " cm");
    ok(v.name + " stands on its wheels: tyre under the body abeam", (function () { let n = 0; for (let x = 0; x < abeam.w; x++) { const c = abeam.data[(abeam.h - 3) * abeam.w + x]; if (c === A.idx.car || c === A.idx.car + 1) n++; } return n >= 6; })());
    ok(v.name + "'s wheels are inside its length", S.wheels.every(function (w) { return w[0] - w[1] > S.rear && w[0] + w[1] < S.front; }));
  });
}

/* ---------- the sprite stacks ---------- */
{
  const SR = require("./stack-render.js"), STK = require(path.join(ROOT, "games", "ledger-on-sea", "src", "stacks.js"));
  const HEADS = [1, 3, 5, 9], TURN = { round: 0, quad: 1, half: 2, mirror: 3 };
  ok("the turn tables name a sprite each kind of stack has, for every angle", A.turnIdx.length === 1024 && Array.from(A.turnIdx).every(function (v, i) { return (v & 127) < HEADS[i >> 8]; }));
  eq("a round thing is one sprite from anywhere", Array.from(A.turnIdx.subarray(0, 256)).every(function (v) { return v === 0; }), true);
  /* a mirrored stack: from behind, from the front, and the two sides as one sprite and its mirror */
  eq("a stack seen from behind is its first heading", A.turnIdx[3 * 256], 0);
  eq("seen from the front, its last", A.turnIdx[3 * 256 + 128], 8);
  ok("seen from the left it is the mirror of itself from the right", A.turnIdx[3 * 256 + 64] === 4 && A.turnIdx[3 * 256 + 192] === (4 | 128) && A.turnIdx[3 * 256 + 40] === (A.turnIdx[3 * 256 + 216] ^ 128));
  ok("a thing the same from four sides repeats every quarter turn", [0, 20, 37, 50].every(function (a) { return A.turnIdx[256 + a] === A.turnIdx[256 + a + 64] && A.turnIdx[256 + a] === A.turnIdx[256 + a + 192]; }));
  ok("the arctangent table runs from minus to plus 63 degrees", A.atan.length === 257 && A.atan[128] === 0 && A.atan[64] === -8192 && A.atan[192] === 8192 && A.atan[256] > 11000 && A.atan[0] === -A.atan[256]);
  STK.list.forEach(function (st) {
    let err = "";
    const P = SR.parse(st, function (m) { err = m; });
    ok("the " + st.name + " is a well formed stack", !err && P.h >= 2, err);
    if (err) return;
    const prop = A.props.filter(function (p) { return p.name === st.name; })[0];
    ok("the " + st.name + " is in the game, turning as its source says", prop && prop.stack === 1 && prop.turn === TURN[st.turn] && prop.heads === HEADS[TURN[st.turn]]);
    ok("the " + st.name + " is no more than a tile across and three metres tall", P.w <= st.vox && P.d <= st.vox && P.h * 4 <= st.vox * 3, P.w + " by " + P.d + " by " + P.h + " at " + st.vox + " a tile");
    /* what its symmetry promises, in where it is solid: the baked headings stand in for the rest */
    const solid = function (c, r, z) { return P.grid[(z * P.d + r) * P.w + c] !== 0; };
    let mirror = true, quarter = P.w === P.d;
    for (let z = 0; z < P.h; z++) for (let r = 0; r < P.d; r++) for (let c = 0; c < P.w; c++) {
      if (solid(c, r, z) !== solid(P.w - 1 - c, r, z)) mirror = false;
      if (quarter && solid(c, r, z) !== solid(P.d - 1 - r, c, z)) quarter = false;
    }
    if (st.turn === "mirror" || st.turn === "quad" || st.turn === "round") ok("the " + st.name + " is the same left and right", mirror);
    if (st.turn === "quad" || st.turn === "round") ok("the " + st.name + " is the same from all four sides", quarter);
    /* a largest sprite about the size its voxels say, and something drawn at its smallest */
    const big = prop.sprites[prop.nsz - 1], small = prop.sprites[0], top = prop.sizes[prop.nsz - 1];
    ok("the " + st.name + " baked at its largest is about as tall as its slices", Math.abs(big.h - P.h * top / st.vox) <= P.d * top / st.vox * 0.3 + 4, big.h + " px for " + P.h + " slices");
    ok("the " + st.name + " is still something at its smallest", Array.from(small.data).some(function (v) { return v !== 0; }));
    ok("the " + st.name + " changes as it turns", prop.heads === 1 || Buffer.compare(Buffer.from(prop.sprites[prop.nsz - 1].data), Buffer.from(prop.sprites[2 * prop.nsz - 1].data)) !== 0);
  });
}

/* ---------- the town ---------- */
const lanes = [];
for (let i = 0; i < N * N; i++) if (M.lane[i]) lanes.push(i);
ok("there are roads", lanes.length > 1500, lanes.length + " lane tiles");
ok("no lane runs under a building", lanes.every(function (i) { return M.bh[i] === 0; }));
ok("every lane can be reached from the start by road", (function () {
  const start = D.start[1] * N + D.start[0], seen = new Uint8Array(N * N), q = [start];
  if (!M.lane[start]) return false;
  seen[start] = 1;
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % N, y = (i / N) | 0;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      const xx = x + d[0], yy = y + d[1];
      if (xx < 0 || yy < 0 || xx >= N || yy >= N) return;
      const j = yy * N + xx;
      if (M.lane[j] && !seen[j]) { seen[j] = 1; q.push(j); }
    });
  }
  return q.length === lanes.length;
})());
ok("traffic keeps left: on the quay road the northern lane runs east", M.lane[101 * N + 40] === 2 && M.lane[102 * N + 40] === 4);
ok("Ledger House stands over the High Street, fourteen storeys", (function () {
  const m = M.marks.ledgerHouse;
  return m && M.bh[(m[1] - 2) * N + m[0]] === D.ledgerHouse.storeys;
})());
ok("the park is grass", M.marks.park && M.floor[(M.marks.park[1] + 2) * N + M.marks.park[0] + 2] === A.floorId.grass);
ok("the sea lies to the south and the pier runs into it", M.floor[120 * N + 10] === A.floorId.water && M.floor[120 * N + D.pier.x + 2] === A.floorId.planks);
{
  const kinds = Array.from(M.prop).map(function (v) { return v & 63; });
  ok("every tile's street furniture is a kind there is", kinds.every(function (k) { return k <= A.propCount; }));
  A.props.forEach(function (p, k) { ok("the town has a " + p.name + " somewhere", kinds.indexOf(k + 1) >= 0); });
  /* on the pavements: lamps at their steady pace, benches with their backs to the road, nothing on a lane */
  const F = A.floorId, toStreet = {}, id = function (n) { return A.props.findIndex(function (p) { return p.name === n; }) + 1; };
  toStreet[F.kerb0] = 0; toStreet[F.kerb1] = 1; toStreet[F.kerb2] = 2; toStreet[F.kerb3] = 3;
  let lampsOff = 0, benchWrong = 0, binWrong = 0, onLane = 0, kerbBenches = 0;
  for (let i = 0; i < N * N; i++) {
    const v = M.prop[i], k = v & 63, face = v >> 6, st = toStreet[M.floor[i]];
    if (k && M.lane[i]) onLane++;
    if (k && M.bh[i]) onLane++;
    if (st === undefined) continue;
    if (k === id("lamp") && face !== st) lampsOff++;
    if (k === id("bench")) { kerbBenches++; if (face !== ((st + 2) & 3)) benchWrong++; }
    if (k === id("wheelieBin") && face !== st) binWrong++;
  }
  eq("nothing stands in a lane or inside a building", onLane, 0);
  eq("every lamp post leans over its street", lampsOff, 0);
  ok("benches by the road turn their backs on it", kerbBenches > 5 && benchWrong === 0, benchWrong + " of " + kerbBenches);
  eq("wheelie bins face the street", binWrong, 0);
}

/* ---------- the rules ---------- */
const boot = SIM.boot({}, {});
const P = boot.def.pure, fx = boot.emu.fx, K = P.K, V = A.vehicles[0], TS = P.TS;
function car(x, y, h) { return { x: (x << TS) + 2048, y: (y << TS) + 2048, vx: 0, vy: 0, h: h, speed: 0, slide: 0, veh: 0 }; }
eq("the manual has its heads", P.manualHeads.every(function (h) { return P.manualLines.indexOf(h) >= 0; }), true);
ok("the manual's lines fit the console's screen and its font", P.manualLines.every(function (l) { return l.length <= 50 && /^[0-9A-Z #.,:\/\-!+'?]*$/.test(l); }));
ok("a building is solid, a road is not, the sea is", P.solidAt(4 << TS, 4 << TS) && !P.solidAt(40 << TS, 101 << TS) && P.solidAt(10 << TS, 120 << TS));
{
  const c = car(20, 101, 0);
  for (let t = 0; t < 400; t++) P.carStep(c, K.GAS, V, fx);
  ok("flat out on the quay road the car reaches its top speed and no more", c.speed > V.top - 12 && c.speed <= V.top, "speed " + c.speed);
  ok("and has gone east in a straight line", (c.y >> TS) === 101 && (c.x >> TS) > 40);
  const x0 = c.x;
  let t = 0;
  while (c.speed > 4 && t < 300) { P.carStep(c, K.BRAKE, V, fx); t++; }
  ok("the brake stops it inside two seconds and thirty metres", t < 120 && c.x - x0 < (8 << TS), t + " ticks, " + ((c.x - x0) >> TS) + " tiles");
  for (let k = 0; k < 120; k++) P.carStep(c, K.BRAKE, V, fx);
  ok("held, the brake reverses, slowly", c.speed < -20 && c.speed > -(V.top >> 1), "speed " + c.speed);
}
{
  const c = car(20, 101, 0);
  for (let t = 0; t < 30; t++) P.carStep(c, K.LEFT, V, fx);
  eq("a car that is not moving cannot be steered", c.h, 0);
  for (let t = 0; t < 60; t++) P.carStep(c, K.GAS, V, fx);
  const h0 = c.h;
  for (let t = 0; t < 30; t++) P.carStep(c, K.GAS | K.RIGHT, V, fx);
  ok("steering right turns the heading clockwise", P.wrapA(c.h - h0) > 2000, "turned " + P.wrapA(c.h - h0));
}
{
  /* into the terrace north of the quay road: it stops at the wall and is not inside it */
  const c = car(20, 101, 49152);
  let worst = 0;
  for (let t = 0; t < 200; t++) { const hit = P.carStep(c, K.GAS, V, fx); if (hit > worst) worst = hit; }
  ok("driven at a wall the car stops outside it", !P.boxHits(c.x, c.y, V.radius) && (c.y >> TS) >= 99, "tile " + (c.x >> TS) + ", " + (c.y >> TS));
  ok("and the hit is felt", worst > 60, "hardest " + worst);
}
{
  const a = car(40, 54, 0), b = car(40, 54, 0);
  for (let t = 0; t < 150; t++) { P.carStep(a, K.GAS, V, fx); P.carStep(b, K.GAS, V, fx); }
  let slideA = 0, slideB = 0;
  for (let t = 0; t < 40; t++) { P.carStep(a, K.GAS | K.RIGHT, V, fx); P.carStep(b, K.RIGHT | K.HAND, V, fx); slideA = Math.max(slideA, a.slide); slideB = Math.max(slideB, b.slide); }
  ok("the handbrake lets the back step out further than steering alone", slideB > slideA * 2, "slide " + slideA + " against " + slideB);
}
eq("the dial: top speed reads in the sixties", P.mphOf(V.top) > 55 && P.mphOf(V.top) < 70, true);

/* ---------- the roads' rules ---------- */
eq("left of north is west, right of west is north", P.leftOf(1) * 10 + P.rightOf(4), 41);
ok("a lane tile says which way it runs, and off the map is no lane", P.laneAt(40, 101) === 2 && P.laneAt(40, 102) === 4 && P.laneAt(-1, 5) === 0 && P.laneAt(4, 4) === 0);
{
  /* the quay road (east in its northern lane at y 101) meets Accrual Avenue (x 30: north in its west lane 31, south in its east lane 32) */
  ok("the crossing is a junction", P.laneAt(31, 101) === 5 && P.laneAt(32, 101) === 5);
  ok("heading east, the left turn north is taken from the first junction tile", P.canTurn(31, 101, 1) && !P.canTurn(32, 101, 1));
  ok("the quay road has nothing to its south, so there is no right turn there", !P.canTurn(31, 101, 3) && !P.canTurn(32, 101, 3));
  /* the High Street (y 52, four lanes) and Accrual Avenue: southbound is the east lane, x 32 */
  ok("a right turn crosses to the far lane", !P.canTurn(31, 53, 3) && P.canTurn(32, 53, 3));
}
ok("people walk the pavements and the park's paths, not the road", P.paveAt(40, 100) && !P.paveAt(40, 101) && P.paveAt(M.marks.park[0], M.marks.park[1]));
ok("in the path: ahead and near the line, not behind, not wide", P.inPath(0, 0, 0, 5000, 500, 7000, 2000) && !P.inPath(0, 0, 0, -5000, 0, 7000, 2000) && !P.inPath(0, 0, 0, 5000, 3000, 7000, 2000) && P.inPath(0, 0, 16384, 300, 5000, 7000, 2000));

/* ---------- the living town ---------- */
function town(cfg) { return SIM.boot(Object.assign({ start: "drive" }, cfg || {})); }
function tick(inst, n, v) { for (let t = 0; t < n; t++) { SG.feed(inst.input, typeof v === "function" ? v(t) : (v || 0)); inst.game.update(); } }
const press = function (k) { return (1 << SG.KEY[k]) << 16; }, hold = function (k) { return 1 << SG.KEY[k]; };
{
  /* a minute parked on the High Street: the traffic goes about its business round you */
  const inst = town({ x: "60", y: "54", h: "0" });
  let n = 0, onLane = 0, straight = 0, withLane = 0, inWall = 0;
  for (let t = 0; t < 3600; t++) {
    tick(inst, 1, 0);
    inst.game.__bot().cars.forEach(function (c) {
      if (!c.on || !c.ai) return;
      n++;
      const l = P.laneAt(c.x >> TS, c.y >> TS);
      if (l) onLane++;
      if (P.solidAt(c.x, c.y)) inWall++;
      if (l >= 1 && l <= 4) { straight++; if (Math.abs(P.wrapA(c.h - P.DIR_A[l])) < 8192) withLane++; }
    });
  }
  const s = inst.cap.stats(), me = inst.game.__bot().car;
  ok("there is traffic", s.cars >= 6, s.cars + " cars");
  ok("traffic stays on the road", onLane >= n * 0.99, onLane + " of " + n);
  ok("traffic keeps left: it faces the way its lane runs", withLane >= straight * 0.98, withLane + " of " + straight);
  eq("no traffic car is ever in a wall", inWall, 0);
  ok("a car parked in the road is waited behind, not shoved", s.damage === 0 && Math.abs(me.speed) < 4 && (me.x >> TS) === 60, "damage " + s.damage + ", tile " + (me.x >> TS));
  ok("there are people about, all on the pavements", s.people >= 6 && inst.game.__bot().peds.every(function (p) { return !p.on || p.st !== 0 || P.paveAt(p.x >> TS, p.y >> TS); }), s.people + " people");
}
{
  /* drive straight at someone on the pavement: they dive clear and are never reached */
  const inst = town({});
  tick(inst, 5, 0);
  const st = inst.game.__bot(), p = st.peds.filter(function (q) { return q.on && q.st === 0; })[0], c = st.car;
  ok("someone to drive at", !!p);
  if (p) {
    c.x = p.x - 20000; c.y = p.y; c.h = 0; c.vx = 400; c.vy = 0;
    let nearest = 1e9, dived = false;
    for (let t = 0; t < 80; t++) { tick(inst, 1, hold("a")); nearest = Math.min(nearest, Math.hypot(p.x - c.x, p.y - c.y)); if (p.st === 1) dived = true; }
    ok("they dive out of the way", dived && inst.cap.stats().dives >= 1);
    ok("and the car never reaches them", nearest > 1000, "nearest " + Math.round(nearest) + " of 4096 a tile");
  }
}
{
  /* out of the car, a walk, back in; then someone else's */
  const inst = town({ x: "40", y: "101", h: "0" });
  tick(inst, 10, 0);
  tick(inst, 1, press("d"));
  let s = inst.cap.stats();
  const st = inst.game.__bot();
  ok("D gets you out, standing beside the car and not in a wall", s.onFoot === 1 && !P.boxHits(st.me.x, st.me.y, 360) && Math.hypot(st.me.x - st.cars[0].x, st.me.y - st.cars[0].y) < 5000);
  const x0 = st.me.x;
  tick(inst, 60, hold("up"));
  ok("you walk", st.me.x - x0 > 2000, "moved " + (st.me.x - x0));
  tick(inst, 60, hold("down"));
  tick(inst, 1, press("d"));
  eq("D beside your car gets you back in", inst.cap.stats().onFoot, 0);
  /* a moving car cannot be left */
  tick(inst, 120, hold("a"));
  tick(inst, 1, press("d"));
  eq("you cannot get out at speed", inst.cap.stats().onFoot, 0);
  tick(inst, 200, hold("b") | 0);
  let n = 0;
  while (Math.abs(st.cars[0].speed) > 50 && n++ < 300) tick(inst, 1, 0);
  tick(inst, 1, press("d"));
  eq("stopped, you can", inst.cap.stats().onFoot, 1);
  /* stand beside a traffic car and take it */
  let other = null;
  for (let t = 0; t < 2000 && !other; t++) { tick(inst, 1, 0); other = st.cars.filter(function (c) { return c.on && c.ai; })[0] || null; }
  ok("there is a traffic car to take", !!other);
  if (other) {
    st.me.x = other.x + 1800; st.me.y = other.y + 1800;
    tick(inst, 1, press("d"));
    s = inst.cap.stats();
    ok("D beside traffic takes the car, and it is yours to drive", s.onFoot === 0 && s.taken === 1 && other.ai === 0 && inst.game.__bot().car === other);
    ok("its driver is left on the road, unhurt", st.peds.some(function (p) { return p.on && p.st === 2; }));
  }
}
{
  /* damage: walls hurt, a write-off will not drive, and you can walk away from it */
  const inst = town({ x: "20", y: "101", h: "49152" });
  tick(inst, 150, hold("a"));
  const d1 = inst.cap.stats().damage;
  ok("driving into a wall damages the car", d1 > 0, "damage " + d1);
  for (let k = 0; k < 5; k++) inst.game.key({ key: "h" });
  eq("enough of it writes the car off", inst.cap.stats().damage, 100);
  eq("and it is counted", inst.cap.stats().wrecks, 1);
  const c = inst.game.__bot().car;
  tick(inst, 60, 0);
  tick(inst, 120, hold("a"));
  ok("a write-off will not drive", Math.abs(c.speed) < 10, "speed " + c.speed);
  tick(inst, 1, press("d"));
  eq("you get out of it", inst.cap.stats().onFoot, 1);
  tick(inst, 1, press("d"));
  eq("and cannot get back in", inst.cap.stats().onFoot, 1);
}

/* ---------- headless drives ---------- */
function drive(cfg, ticks, bot) {
  const inst = SIM.boot(Object.assign({ start: "drive" }, cfg));
  let worstWall = 0, worstFloor = 0, worstSprite = 0, worstSteps = 0, far = 0;
  const x0 = inst.cap.stats().x, y0 = inst.cap.stats().y;
  for (let t = 0; t < ticks; t++) {
    SG.feed(inst.input, bot ? SIM.botKeys(inst, t) : (1 << SG.KEY.a));
    inst.game.update();
    if ((t % 15) === 0) {
      inst.game.draw();
      const s = inst.cap.stats();
      worstWall = Math.max(worstWall, s.wallPx); worstFloor = Math.max(worstFloor, s.floor); worstSprite = Math.max(worstSprite, s.spritePx); worstSteps = Math.max(worstSteps, s.steps);
      far = Math.max(far, Math.abs(s.x - x0) + Math.abs(s.y - y0));
    }
  }
  return { inst: inst, wall: worstWall, floor: worstFloor, sprite: worstSprite, steps: worstSteps, far: far, stats: inst.cap.stats() };
}
{
  const r = drive({}, 1800, true);
  ok("the bot drives the town for half a minute and gets somewhere", r.far > 20, "furthest " + r.far + " tiles from the start");
  ok("and is still on the map and not in a wall", r.stats.x >= 0 && r.stats.x < N && r.stats.y >= 0 && r.stats.y < N && M.bh[r.stats.y * N + r.stats.x] === 0);
  /* what the console's draw scales with: the pixels of wall, the samples of ground, the grid steps, the sprite pixels */
  ok("a frame's walls stay inside the screen above the ground", r.wall <= 320 * 240, "worst " + r.wall);
  ok("a frame's ground is at most the 160 columns under the horizon", r.floor <= 160 * 140, "worst " + r.floor);
  ok("a frame's grid walk stays under 40,000 steps", r.steps < 40000, "worst " + r.steps);
  ok("a frame's sprites stay under 30,000 pixels", r.sprite < 30000, "worst " + r.sprite);
  console.log("draw cost, worst of the bot's drive: walls " + r.wall + " px, ground " + r.floor + " samples, grid " + r.steps + " steps, sprites " + r.sprite + " px");
}
{
  const a = drive({ x: "60", y: "54", h: "0" }, 400, true).inst.cap.digest, b = drive({ x: "60", y: "54", h: "0" }, 400, true).inst.cap.digest;
  const da = Array.from(a(new Int32Array(64))), db = Array.from(b(new Int32Array(64)));
  ok("two drives with the same keys end in the same state", JSON.stringify(da) === JSON.stringify(db));
}
{
  const inst = SIM.boot({});
  for (let t = 0; t < 60; t++) { SG.feed(inst.input, 0); inst.game.update(); }
  inst.game.draw();
  eq("the cartridge opens on its title", inst.cap.stats().mode, 0);
  SG.feed(inst.input, (1 << SG.KEY.start) << 16); inst.game.update();
  eq("Start puts you in the car", inst.cap.stats().mode, 1);
  ok("start=race from the smoke test's URL is not read as anything", SIM.boot({ start: "race" }).cap.stats().mode === 0);
}

console.log("test-ledger-on-sea: " + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
