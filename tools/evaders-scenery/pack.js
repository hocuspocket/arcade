// The packing of a backdrop band for cartridge 02, Paper Storm.
//
// A band is 48 rows of 320 palette indices, 15,360 bytes, and the cartridge unpacks
// one into its ring every 48 pixels of scroll (unpackBand in games/paper-storm/game.js;
// unpack below is the same loop and the build checks every band through it). The
// format is LZ4's block: a token whose high four bits count literals and whose low
// four bits are a match length less four, the literals, a two byte distance back
// into the band's own output, the match. A count of fifteen carries on in following
// bytes for as long as they are 255. The band ends when its bytes are all out, after
// a run of literals or after a match. Bands are packed alone, with no reference to
// their neighbours, so the cartridge can unpack any band without the others.
"use strict";

const MIN = 4, HASH_BITS = 15, MAX_TRIES = 96;

function hash4(a, i) { return (Math.imul(a[i] | (a[i + 1] << 8) | (a[i + 2] << 16) | (a[i + 3] << 24), 2654435761) >>> (32 - HASH_BITS)); }

/* The longest match for position i among the earlier positions with the same four bytes. */
function longest(a, i, head, prev) {
  const n = a.length;
  let best = 0, at = -1, tries = MAX_TRIES;
  if (i + MIN > n) return null;
  for (let c = head[hash4(a, i)]; c >= 0 && tries > 0; c = prev[c], tries--) {
    if (a[c + best] !== a[i + best]) continue;
    let l = 0;
    while (i + l < n && a[c + l] === a[i + l]) l++;
    if (l > best) { best = l; at = c; if (i + l >= n) break; }
  }
  return best >= MIN ? { len: best, dist: i - at } : null;
}

function pack(a) {
  const n = a.length, out = [];
  const head = new Int32Array(1 << HASH_BITS).fill(-1), prev = new Int32Array(n).fill(-1);
  function insert(i) { if (i + MIN <= n) { const h = hash4(a, i); prev[i] = head[h]; head[h] = i; } }
  function count(v) { while (v >= 255) { out.push(255); v -= 255; } out.push(v); }
  function emit(litFrom, litTo, m) {
    const lits = litTo - litFrom, ml = m ? m.len - MIN : 0;
    out.push(((lits < 15 ? lits : 15) << 4) | (m ? (ml < 15 ? ml : 15) : 0));
    if (lits >= 15) count(lits - 15);
    for (let k = litFrom; k < litTo; k++) out.push(a[k]);
    if (!m) return;
    out.push(m.dist & 255, m.dist >> 8);
    if (ml >= 15) count(ml - 15);
  }
  let i = 0, anchor = 0;
  while (i < n) {
    let m = longest(a, i, head, prev);
    if (!m) { insert(i); i++; continue; }
    /* one step of laziness: a longer match starting a byte later is worth a literal */
    insert(i);
    const m2 = longest(a, i + 1, head, prev);
    if (m2 && m2.len > m.len + 1) { i++; continue; }
    emit(anchor, i, m);
    for (let k = i + 1; k < i + m.len; k++) insert(k);
    i += m.len; anchor = i;
  }
  if (anchor < n) emit(anchor, n, null);
  return Uint8Array.from(out);
}

/* The cartridge's loop. dst is filled from o for len bytes out of src at p. */
function unpack(src, p, dst, o, len) {
  const stop = o + len;
  while (o < stop) {
    const t = src[p++];
    let c = t >> 4;
    if (c === 15) { let x = 255; while (x === 255) { x = src[p++]; c += x; } }
    for (; c > 0; c--) dst[o++] = src[p++];
    if (o >= stop) break;
    let q = o - (src[p] | (src[p + 1] << 8)); p += 2;
    c = (t & 15) + 4;
    if (c === 19) { let x = 255; while (x === 255) { x = src[p++]; c += x; } }
    for (; c > 0; c--) dst[o++] = dst[q++];
  }
  return p;
}

module.exports = { pack: pack, unpack: unpack };
