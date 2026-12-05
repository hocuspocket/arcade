#!/usr/bin/env node
/* The C Paper Storm against the golden it was ported to. Builds
   firmware/cartridges/paper-storm/host with the laptop's C compiler, replays
   tools/replays/evaders-c.tape.json through it with the URL the browser
   golden had (?dev&start=stage&stage=1&replay=1), and compares its per tick
   pixel and state hashes with tools/replays/evaders-c.golden.json.

   The C port is frozen (2026-11-14). The JavaScript cartridge is being reworked
   on the web first and has its own golden, tools/replays/evaders-stage.*, which
   tools/replay-paper-storm.js remints. evaders-c.* are copies of that golden and
   tape as they stood when the port last matched the JavaScript, so this check
   still says whether the C or the console core under it moved. --sim and --wide
   compare the C with the JavaScript run headless and cannot match again until
   the port pass; they say so and exit 0. docs/PORTS.md, 02.

     node tools/host-replay-paper-storm.js [--query Q] [--ticks N]

   Prints the first diverging tick of each list, or "ok" with both rolls, and
   exits non-zero on a mismatch. The state hash is the shim's: FNV-1a over the
   digest slots and the generator's state; the pixel hash is FNV-1a over the
   framebuffer. State differs means the simulation moved; only pixels differ
   means the renderer did. Skips, with a note, on a machine with no make or cc,
   as tools/host-check.js does. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.join(__dirname, "..");
const hostDir = path.join(root, "firmware", "cartridges", "paper-storm", "host");
const TAPE = path.join(root, "tools", "replays", "evaders-c.tape.json");
const GOLDEN = path.join(root, "tools", "replays", "evaders-c.golden.json");

function argOf(name, dflt) { const i = process.argv.indexOf(name); return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : dflt; }
const QUERY = argOf("--query", "dev&start=stage&stage=1&replay=1");

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: (r.stdout || ""), err: (r.stderr || ""), error: r.error };
}
function roll(acc, v) {
  let h = acc >>> 0;
  const x = v >>> 0;
  h = Math.imul(h ^ (x & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((x >>> 8) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((x >>> 16) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((x >>> 24) & 255), 0x01000193) >>> 0;
  return h >>> 0;
}

/* Builds the harness and runs a tape through it; returns { pix, state, digests? } or a skip note. */
function replay(tape, query, ticks, digest) {
  const make = run("make", ["-s", "-C", hostDir, "evaders-replay"]);
  if (make.error && make.error.code === "ENOENT") return { skip: "no make on this machine" };
  if (!make.ok) {
    const all = make.out + make.err;
    if (/cc: not found|command not found|No such file/.test(all) && /cc|gcc/.test(all)) return { skip: "no C compiler on this machine" };
    return { fail: "the host build failed\n" + all };
  }
  const file = path.join(os.tmpdir(), "evaders-tape-" + process.pid + ".txt");
  fs.writeFileSync(file, tape.join("\n") + "\n");
  const args = ["--query", query, "--ticks", String(ticks)];
  if (digest) args.push("--digest");
  const bin = run(path.join(hostDir, "evaders-replay"), args, { input: fs.readFileSync(file) });
  fs.unlinkSync(file);
  if (!bin.ok) return { fail: "evaders-replay failed\n" + bin.err + bin.out.slice(-2000) };
  const pix = [], state = [], digests = [];
  for (const line of bin.out.split("\n")) {
    if (!line || line.startsWith("rolls")) continue;
    const f = line.split(" ");
    pix.push(Number(f[1]) >>> 0);
    state.push(Number(f[2]) >>> 0);
    if (digest) digests.push(f.slice(3));
  }
  return { pix: pix, state: state, digests: digests };
}

function firstDiff(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i;
  return a.length === b.length ? -1 : n;
}

/* ---- --sim: the C cartridge against the JS one run headless by tools/sim-paper-storm.js,
   for setups the browser golden does not cover: other quarters, god mode, long runs,
   the title. --tape is golden, seed:N (the replay tool's tape from seed N), none, and
   may add ,start:P to press Start every P ticks (appeals, pause, the title). ---- */
const SLOTS = ["drone.x", "drone.y", "wing.state", "wing.x", "score", "chain", "stage", "clients", "hp", "mode", "dist24", "bgPix", "cursor",
  "enemy mask", "boss.x", "boss.hp", "boss.state", "bullets", "shot mask", "pickup mask", "freezeT", "beamT", "invuln", "shotLvl", "speedLvl",
  "shieldT", "freezeStock", "bossPhase", "checkpoint", "appeals", "spawners", "respawnT", "rng"];
function simTape(SIM, spec, ticks) {
  const parts = String(spec || "golden").split(",");
  const tape = SIM.tapeFor(parts[0], ticks).slice();
  parts.slice(1).forEach(function (p) {
    const m = /^start:(\d+)$/.exec(p);
    if (!m) throw new Error("--tape: unknown part " + p);
    const every = parseInt(m[1], 10);
    while (tape.length < ticks) tape.push(0);
    for (let t = every; t < ticks; t += every) tape[t] = (tape[t] | (1 << 7) | (1 << 23)) >>> 0;
  });
  return tape;
}
function cfgOf(query) {
  const cfg = {};
  String(query).split("&").forEach(function (kv) { const i = kv.indexOf("="); if (i > 0) cfg[kv.slice(0, i)] = kv.slice(i + 1); });
  return cfg;
}
function againstSim(query, ticks, spec) {
  const SIM = require("./sim-paper-storm.js");
  const tape = simTape(SIM, spec, ticks);
  const js = SIM.run(SIM.boot(cfgOf(query)), ticks, tape, { dump: true });
  const c = replay(tape, query, ticks, true);
  if (c.skip) { console.log("host-replay-paper-storm skipped: " + c.skip); process.exit(0); }
  if (c.fail) { console.error("host-replay-paper-storm: " + c.fail); process.exit(2); }
  const ds = firstDiff(c.state, js.state), dp = firstDiff(c.pix, js.pix);
  const st = js.stats || {};
  const where = "mode " + st.mode + ", quarter " + st.stage + " at " + st.dist + " px, score " + st.score + ", filed " + st.filed + ", clients lost " + st.clientsLost + ", appeals " + st.appeals;
  const label = "?" + query + " --tape " + spec + ", " + ticks + " ticks";
  if (ds < 0 && dp < 0) { console.log("sim ok   " + label + ": state and pixels match the JS on every tick (JS ends " + where + ")"); return true; }
  console.log("sim FAIL " + label + " (JS ends " + where + ")");
  if (ds >= 0) {
    const a = c.digests[ds], b = js.lines[ds].split(" ").slice(3);
    const slots = [];
    for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) slots.push(SLOTS[k] + " C " + a[k] + " JS " + b[k]);
    console.log("  state diverges at tick " + ds + ": " + slots.join("; "));
  }
  if (dp >= 0) console.log("  pixels diverge at tick " + dp + (ds < 0 || dp < ds ? ", the state matching there, so this is rendering" : ""));
  return false;
}

/* --wide: the battery that covers what the golden does not, every mode and every boss:
   the four quarters in god mode through their bosses, the clear cards and the win, then
   without god with Start pressed now and then, so clients are lost, appeals spent, the
   game paused, sent back to the title and started again. Under two minutes. */
const WIDE = [
  ["dev&start=stage&stage=1&god=1", 20000, "seed:20260131"], ["dev&start=stage&stage=2&god=1", 20000, "seed:20260131"],
  ["dev&start=stage&stage=3&god=1", 20000, "seed:20260131"], ["dev&start=stage&stage=4&god=1", 20000, "seed:20260131"],
  ["dev&start=stage&stage=1", 30000, "seed:7,start:450"], ["dev&start=stage&stage=2", 30000, "seed:14,start:450"],
  ["dev&start=stage&stage=3", 30000, "seed:21,start:450"], ["dev&start=stage&stage=4", 30000, "seed:28,start:450"],
  ["dev", 30000, "seed:11,start:700"], ["dev&start=stage&stage=4", 40000, "none,start:300"],
  ["dev&start=stage&stage=3", 40000, "seed:4242,start:333"], ["dev&start=stage&stage=2&seed=99", 12000, "seed:5,start:1300"]
];

function main() {
  if (process.argv.indexOf("--wide") >= 0 || process.argv.indexOf("--sim") >= 0) {
    console.log("host-replay-paper-storm: the C port is frozen while the JavaScript is reworked, so --sim and --wide have nothing to match (docs/PORTS.md, 02)");
    process.exit(0);
  }
  if (process.argv.indexOf("--wide") >= 0) {
    let bad = 0;
    for (const w of WIDE) if (!againstSim(w[0], w[1], w[2])) bad++;
    console.log("host-replay-paper-storm --wide: " + (WIDE.length - bad) + " of " + WIDE.length + " setups match the JS on every tick");
    process.exit(bad ? 1 : 0);
  }
  if (process.argv.indexOf("--sim") >= 0) {
    const ok = againstSim(argOf("--sim", "dev&start=stage&stage=1"), parseInt(argOf("--ticks", "3600"), 10), argOf("--tape", "golden"));
    process.exit(ok ? 0 : 1);
  }
  const tape = JSON.parse(fs.readFileSync(TAPE, "utf8")).ticks;
  const want = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
  const ticks = parseInt(argOf("--ticks", String(want.ticks)), 10);
  const got = replay(tape, QUERY, ticks, false);
  if (got.skip) { console.log("host-replay-paper-storm skipped: " + got.skip); process.exit(0); }
  if (got.fail) { console.error("host-replay-paper-storm: " + got.fail); process.exit(2); }
  const wantPix = want.pix.slice(0, ticks), wantState = want.state.slice(0, ticks);
  const ds = firstDiff(got.state, wantState), dp = firstDiff(got.pix, wantPix);
  let pr = 0x811c9dc5, sr = 0x811c9dc5;
  for (let i = 0; i < got.pix.length; i++) { pr = roll(pr, got.pix[i]); sr = roll(sr, got.state[i]); }
  const n = got.state.length;
  if (ds < 0 && dp < 0) {
    const rolls = ticks === want.ticks ? " (golden " + want.pixRoll + " / " + want.stateRoll + ")" : "";
    console.log("host-replay-paper-storm ok: " + n + " ticks, state and pixels match the emulator's golden on every tick; pixel roll " + pr + ", state roll " + sr + rolls);
    if (ticks === want.ticks && (pr !== want.pixRoll || sr !== want.stateRoll)) { console.error("host-replay-paper-storm: the rolls differ from the golden's although every tick matched"); process.exit(1); }
    return;
  }
  console.log("host-replay-paper-storm FAILED over " + n + " ticks:");
  if (ds >= 0) console.log("  state diverges at tick " + ds + " (C " + got.state[ds] + ", golden " + wantState[ds] + "); " + (n - countSame(got.state, wantState)) + " of " + n + " ticks differ");
  else console.log("  state matches on all " + n + " ticks");
  if (dp >= 0) console.log("  pixels diverge at tick " + dp + " (C " + got.pix[dp] + ", golden " + wantPix[dp] + "); " + (n - countSame(got.pix, wantPix)) + " of " + n + " ticks differ" + (ds < 0 || dp < ds ? ", the state matching there, so this is rendering" : ""));
  else console.log("  pixels match on all " + n + " ticks");
  process.exit(1);
}
function countSame(a, b) { let k = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) k++; return k; }

if (require.main === module) main();
module.exports = { replay: replay, roll: roll, hostDir: hostDir };
