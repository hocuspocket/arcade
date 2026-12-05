#!/usr/bin/env node
/* Ledger-on-Sea in C, held to the browser, and timed.

     node tools/host-replay-ledger-on-sea.js            compile, replay the golden, report
     node tools/host-replay-ledger-on-sea.js check=1    the same on a build with -DJSC_CHECK, which stops at a
                                                     game.js line whose number int32 cannot hold

   Ledger-on-Sea is web first: there is no C of it in firmware/ yet. This compiles game.js with
   tools/jsc into a temporary folder, builds it with the laptop's C compiler on the generic
   replay harness (tools/jsc/host/replay_main.c), plays the browser golden's tape
   (tools/replays/ledger-drive.*, recorded by tools/replay-ledger-on-sea.js) and holds the C to
   the golden's state and pixels on every tick. So it answers two questions before the
   console is touched: does the game compile to C that behaves the same, and what does a
   frame cost in C. The timing is the laptop's, indicative only; it says how the draw
   compares with the cartridges that have been measured on the board.

   Skips, with a note, on a machine with no C compiler. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.join(__dirname, "..");
const cfg = {};
process.argv.slice(2).forEach(function (a) { const m = /^([\w-]+)=(.*)$/.exec(a); if (m) cfg[m[1]] = m[2]; });
const CHECK = cfg.check === "1";

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error) : ""), error: r.error };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ledger-on-sea-c-"));
const jsc = run("node", [path.join(root, "tools", "jsc", "cli.js"), "ledger-on-sea", "--out", tmp], { cwd: root });
if (!jsc.ok) { console.error("host-replay-ledger-on-sea: jsc could not compile the game\n" + jsc.out + jsc.err); process.exit(2); }

const con = path.join(root, "firmware", "console");
const bin = path.join(tmp, "ledger-on-sea-replay");
const cc = run(process.env.CC || "cc", ["-O2", "-std=c99", "-Wall", "-Wextra", "-fwrapv"].concat(CHECK ? ["-DJSC_CHECK"] : [], [
  "-DCART=LEDGER_ON_SEA_CART", "-DCART_H=\"ledger_on_sea.h\"", "-DSTATS=ledger_on_sea_stats", "-I" + con, "-I" + tmp, "-o", bin,
  path.join(root, "tools", "jsc", "host", "replay_main.c"), path.join(tmp, "ledger_on_sea.c"), path.join(tmp, "assets.c"),
  path.join(con, "console.c"), path.join(con, "snd.c"), path.join(con, "jsc_rt.c")
]));
if (cc.error && cc.error.code === "ENOENT") { console.log("host-replay-ledger-on-sea skipped: no C compiler on this machine"); process.exit(0); }
if (!cc.ok) { console.error("host-replay-ledger-on-sea: the C did not build\n" + cc.out + cc.err); process.exit(2); }
if (/warning/.test(cc.out + cc.err)) { console.error("host-replay-ledger-on-sea: the build is not warning clean\n" + cc.out + cc.err); process.exit(2); }

const golden = JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "ledger-drive.golden.json"), "utf8"));
const tape = JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "ledger-drive.tape.json"), "utf8")).ticks;
const buf = Buffer.alloc(tape.length * 4);
for (let i = 0; i < tape.length; i++) buf.writeUInt32LE(tape[i] >>> 0, i * 4);
const tapePath = path.join(tmp, "golden.tape");
fs.writeFileSync(tapePath, buf);

const t0 = Date.now();
const r = run(bin, [tapePath, "start=drive", String(golden.ticks), String(golden.sample), "1"]);
if (!r.ok) { console.error("host-replay-ledger-on-sea: the C stopped\n" + r.out.slice(-2000) + r.err.slice(-2000)); process.exit(1); }
let got;
try { got = JSON.parse(r.out); } catch (e) { console.error("host-replay-ledger-on-sea: no JSON from the harness\n" + r.out.slice(0, 2000)); process.exit(1); }

function firstDiff(want, have) {
  const n = Math.min(want.length, have.length);
  for (let i = 0; i < n; i++) if (want[i] !== have[i]) return { tick: i * golden.sample, want: want[i], got: have[i] };
  if (want.length !== have.length) return { tick: n * golden.sample, want: "length " + want.length, got: "length " + have.length };
  return null;
}
const st = firstDiff(golden.state, got.state), px = firstDiff(golden.pix, got.pix);
const ok = !st && !px && got.stateRoll === golden.stateRoll && got.pixRoll === golden.pixRoll;
const tm = got.timing;
console.log("host-replay-ledger-on-sea golden" + (CHECK ? " (JSC_CHECK)" : "") + ": " + got.ticks + " ticks in " + (Date.now() - t0) + " ms, " + (ok ? "ok" : "FAILED") +
  ", state " + (st ? "diverges at tick " + st.tick + " (browser " + st.want + ", C " + st.got + ")" : "ok over " + got.state.length + " samples") +
  ", pixels " + (px ? "diverge at tick " + px.tick + " (browser " + px.want + ", C " + px.got + ")" : "ok over " + got.pix.length + " samples"));
console.log("  host timing, indicative only: update " + tm.updateAvgUs.toFixed(1) + " us avg, " + tm.updateMaxUs.toFixed(1) + " us max; draw " +
  tm.drawAvgUs.toFixed(1) + " us avg, " + tm.drawMaxUs.toFixed(1) + " us max over " + tm.draws + " draws");
const size = fs.statSync(bin).size;
console.log("  the game's C is " + Math.round(fs.statSync(path.join(tmp, "ledger_on_sea.c")).size / 1024) + " KB of source; the host binary " + Math.round(size / 1024) + " KB with its assets");
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(ok ? 0 : 1);
