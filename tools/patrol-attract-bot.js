/* The player behind the attract tape: waits on the title, then steers for the nearest
   return, climbs or dives to its height, burns when it is far and fires when one is ahead.
   Reads the cartridge's own __bot hook. portlint lints games/, so it lives here; to rewrite the tape copy it
   to games/tax-patrol/bot.js, run node tools/tape.js tax-patrol --bot --ticks 4500, then delete the copy. */
"use strict";
module.exports = function (st, t) {
  if (!st) return {};
  if (st.mode !== 2) return t >= 150 && t % 30 === 0 ? { press: "start" } : {};
  const j = st.jet, M = st.map << 8;
  let best = null, bd = 1e9;
  st.rets.forEach(function (r) {
    if (!r.alive) return;
    let dx = r.x - j.x, dy = r.y - j.y;
    if (dx > M / 2) dx -= M; if (dx < -M / 2) dx += M;
    if (dy > M / 2) dy -= M; if (dy < -M / 2) dy += M;
    const d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = { dx: dx, dy: dy, dz: r.z - j.z, d: d }; }
  });
  if (!best) return {};
  const want = Math.atan2(best.dy, best.dx), have = j.yaw / 65536 * 2 * Math.PI;
  let e = want - have;
  while (e > Math.PI) e -= 2 * Math.PI;
  while (e < -Math.PI) e += 2 * Math.PI;
  if (best.d < 30 * 256 && Math.abs(e) > 1.0) e = 0;
  const hold = [];
  if (e > 0.12) hold.push("right"); else if (e < -0.12) hold.push("left");
  if (best.dz > 6 * 256) hold.push("up"); else if (best.dz < -6 * 256) hold.push("down");
  if (best.d > 60 * 256 && Math.abs(e) < 0.5) hold.push("a");
  const fire = Math.abs(e) < 0.3 && best.d < 160 * 256 && best.d > 40 * 256 && t % 50 === 0;
  return { hold: hold.join("+"), press: fire ? "b" : "" };
};
