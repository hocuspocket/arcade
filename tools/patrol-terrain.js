#!/usr/bin/env node
/* Fetches a real place for Tax Patrol once and keeps it as source the build reads offline.

     node tools/patrol-terrain.js dorset            fetch and write games/tax-patrol/src/dorset/
     node tools/patrol-terrain.js dorset --cached   rasterise again from the downloads kept in
                                                    tools/patrol-terrain-cache/ (not in git)

   The place's settings are games/tax-patrol/src/<name>.js: a centre, a side in metres and
   the elevation tiles' zoom. It writes, 512 x 512 each, deflated:
     dem.bin    the ground's height in quarter metres, int16, the sea floor below zero;
     cover.bin  what is on it, one byte a texel (COVER below), from OpenStreetMap;
     roads.bin  1 where a main road runs, 2 a railway.
   Heights come from the Terrarium elevation tiles (Mapzen's open terrain, on AWS: SRTM,
   ETOPO1, EU-DEM and others), land cover, roads and the coastline from OpenStreetMap
   (ODbL, © OpenStreetMap contributors) through an Overpass server. The build credits both. */
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const https = require("https");

const ROOT = path.resolve(__dirname, "..");
const N = 512;
const UA = "patrol-terrain/1.0";
const OVERPASS = ["https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass-api.de/api/interpreter"];

/* the cover classes; later rules in RULES win over earlier ones where areas overlap */
const COVER = { land: 0, farm: 1, grass: 2, heath: 3, scrub: 4, wood: 5, wetland: 6, sand: 7, town: 8, works: 9, park: 10, water: 11, sea: 12, rock: 13 };
const RULES = [
  ["landuse", /^(farmland|farmyard|orchard|vineyard|allotments)$/, "farm"],
  ["landuse", /^(meadow|grass|recreation_ground|village_green|cemetery)$/, "grass"],
  ["natural", /^(grassland|fell)$/, "grass"],
  ["leisure", /^(park|golf_course|pitch|nature_reserve_ignore)$/, "park"],
  ["natural", /^heath$/, "heath"],
  ["natural", /^scrub$/, "scrub"],
  ["landuse", /^forest$/, "wood"],
  ["natural", /^wood$/, "wood"],
  ["natural", /^wetland$/, "wetland"],
  ["landuse", /^(residential|retail|commercial)$/, "town"],
  ["landuse", /^(industrial|railway|port|construction|brownfield)$/, "works"],
  ["landuse", /^(quarry|landfill)$/, "rock"],
  ["natural", /^(beach|sand|shingle)$/, "sand"],
  ["natural", /^(bare_rock|scree|cliff)$/, "rock"],
  ["natural", /^water$/, "water"],
  ["landuse", /^(reservoir|basin)$/, "water"]
];

function fail(m) { console.error("patrol-terrain: " + m); process.exit(1); }

function get(url, body) {
  return new Promise(function (res, rej) {
    const u = new URL(url);
    const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: body ? "POST" : "GET", family: 4, headers: Object.assign({ "User-Agent": UA }, body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}), timeout: 300000 }, function (r) {
      const parts = [];
      r.on("data", function (d) { parts.push(d); });
      r.on("end", function () { const b = Buffer.concat(parts); if (r.statusCode !== 200) rej(new Error(url + ": HTTP " + r.statusCode + " " + b.slice(0, 200))); else res(b); });
    });
    req.on("error", rej);
    req.on("timeout", function () { req.destroy(new Error(url + ": timed out")); });
    if (body) req.write(body);
    req.end();
  });
}

/* a minimal PNG reader: 8-bit RGB or RGBA, not interlaced, which is what the tiles are */
function readPNG(buf) {
  let p = 8, w = 0, h = 0, ct = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString("ascii", p + 4, p + 8), d = buf.slice(p + 8, p + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[12] !== 0) throw new Error("png: not 8-bit"); ct = d[9]; }
    else if (type === "IDAT") idat.push(d);
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : (ct === 2 ? 3 : 0);
  if (!bpp) throw new Error("png: colour type " + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(w * h * bpp), st = w * bpp;
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)], src = y * (st + 1) + 1, o = y * st;
    for (let x = 0; x < st; x++) {
      const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o - st + x] : 0, c = x >= bpp && y ? out[o - st + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : (pb <= pc ? b : c); }
      out[o + x] = v & 255;
    }
  }
  return { w: w, h: h, bpp: bpp, data: out };
}

/* the square on the ground: texel (x, y) to longitude and latitude, and back */
function frame(R) {
  const lat0 = R.centre.lat / 1000, lon0 = R.centre.lon / 1000;
  const dLat = R.span / 110574, dLon = R.span / (111320 * Math.cos(lat0 * Math.PI / 180));
  const S = lat0 - dLat / 2, Nn = lat0 + dLat / 2, W = lon0 - dLon / 2, E = lon0 + dLon / 2;
  return {
    S: S, N: Nn, W: W, E: E,
    lonAt: function (x) { return W + (x + 0.5) / N * dLon; },
    latAt: function (y) { return Nn - (y + 0.5) / N * dLat; },
    x: function (lon) { return (lon - W) / dLon * N - 0.5; },
    y: function (lat) { return (Nn - lat) / dLat * N - 0.5; }
  };
}

function tileX(lon, z) { return (lon + 180) / 360 * (1 << z); }
function tileY(lat, z) { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * (1 << z); }

async function cached(cache, name, fetcher) {
  const f = path.join(cache, name);
  if (fs.existsSync(f)) return fs.readFileSync(f);
  if (CACHED_ONLY) fail("no " + f + " to rasterise from; run without --cached");
  const b = await fetcher();
  fs.writeFileSync(f, b);
  return b;
}

async function dem(R, F, cache) {
  const z = R.zoom;
  const x0 = Math.floor(tileX(F.W, z)), x1 = Math.floor(tileX(F.E, z)), y0 = Math.floor(tileY(F.N, z)), y1 = Math.floor(tileY(F.S, z));
  const tiles = {};
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const name = "terrarium-" + z + "-" + tx + "-" + ty + ".png";
    const b = await cached(cache, name, function () { process.stdout.write("  " + name + "\n"); return get("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/" + z + "/" + tx + "/" + ty + ".png"); });
    tiles[tx + "," + ty] = readPNG(b);
  }
  const sample = function (px, py) {        // global pixel coordinates at zoom z
    const tx = Math.floor(px / 256), ty = Math.floor(py / 256), t = tiles[tx + "," + ty];
    if (!t) return 0;
    const o = ((py - ty * 256) * 256 + (px - tx * 256)) * t.bpp;
    return t.data[o] * 256 + t.data[o + 1] + t.data[o + 2] / 256 - 32768;
  };
  const out = new Int16Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const gx = tileX(F.lonAt(x), z) * 256 - 0.5, gy = tileY(F.latAt(y), z) * 256 - 0.5;
    const ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    const v = sample(ix, iy) * (1 - fx) * (1 - fy) + sample(ix + 1, iy) * fx * (1 - fy) + sample(ix, iy + 1) * (1 - fx) * fy + sample(ix + 1, iy + 1) * fx * fy;
    out[y * N + x] = Math.max(-32768, Math.min(32767, Math.round(v * 4)));
  }
  return out;
}

async function overpass(cache, name, q) {
  return JSON.parse(await cached(cache, name, async function () {
    let last;
    for (const host of OVERPASS) {
      try { process.stdout.write("  overpass " + name + " from " + new URL(host).hostname + "\n"); return await get(host, "data=" + encodeURIComponent(q)); }
      catch (e) { last = e; }
    }
    throw last;
  }));
}

/* even-odd fill of a set of rings (the segments are enough: a multipolygon's ways need not be joined) */
function fillRings(grid, rings, F, value) {
  const segs = [];
  rings.forEach(function (r) {
    for (let k = 0; k + 1 < r.length; k++) segs.push([F.x(r[k].lon), F.y(r[k].lat), F.x(r[k + 1].lon), F.y(r[k + 1].lat)]);
  });
  if (!segs.length) return;
  let ylo = N, yhi = -1;
  segs.forEach(function (s) { ylo = Math.min(ylo, s[1], s[3]); yhi = Math.max(yhi, s[1], s[3]); });
  ylo = Math.max(0, Math.ceil(ylo)); yhi = Math.min(N - 1, Math.floor(yhi));
  for (let y = ylo; y <= yhi; y++) {
    const xs = [];
    segs.forEach(function (s) {
      if ((s[1] <= y) !== (s[3] <= y)) xs.push(s[0] + (y - s[1]) / (s[3] - s[1]) * (s[2] - s[0]));
    });
    xs.sort(function (a, b) { return a - b; });
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.ceil(xs[k])), b = Math.min(N - 1, Math.floor(xs[k + 1]));
      for (let x = a; x <= b; x++) grid[y * N + x] = value;
    }
  }
}
function drawLine(grid, pts, F, value, thick) {
  for (let k = 0; k + 1 < pts.length; k++) {
    const ax = F.x(pts[k].lon), ay = F.y(pts[k].lat), bx = F.x(pts[k + 1].lon), by = F.y(pts[k + 1].lat);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2) + 1;
    for (let t = 0; t <= n; t++) {
      const x = Math.round(ax + (bx - ax) * t / n), y = Math.round(ay + (by - ay) * t / n);
      for (let dy = 0; dy < thick; dy++) for (let dx = 0; dx < thick; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < N && yy < N) grid[yy * N + xx] = value;
      }
    }
  }
}
function ringsOf(el) {
  if (el.type === "way") return el.geometry ? [el.geometry] : [];
  if (el.type === "relation") return (el.members || []).filter(function (m) { return m.type === "way" && m.geometry; }).map(function (m) { return m.geometry; });
  return [];
}

let CACHED_ONLY = false;
async function main() {
  const name = process.argv[2];
  CACHED_ONLY = process.argv.includes("--cached");
  if (!name) fail("which place? node tools/patrol-terrain.js dorset");
  const R = require(path.join(ROOT, "games", "tax-patrol", "src", name + ".js"));
  const F = frame(R);
  const cache = path.join(ROOT, "tools", "patrol-terrain-cache", name);
  fs.mkdirSync(cache, { recursive: true });
  const bbox = [F.S, F.W, F.N, F.E].map(function (v) { return v.toFixed(5); }).join(",");
  console.log(name + ": " + bbox + " (S,W,N,E), " + (R.span / N).toFixed(1) + " m a texel");

  const height = await dem(R, F, cache);

  const cover = new Uint8Array(N * N);
  const areas = await overpass(cache, "cover.json", "[out:json][timeout:240];(" +
    "way[landuse](" + bbox + ");relation[landuse](" + bbox + ");" +
    "way[natural](" + bbox + ");relation[natural](" + bbox + ");" +
    "way[leisure~\"^(park|golf_course|pitch)$\"](" + bbox + ");" +
    ");out geom;");
  /* bigger areas first, so a wood inside a heath, or a park inside a town, lands on top */
  const els = areas.elements.filter(function (e) { return e.tags && (e.type === "way" || e.type === "relation"); });
  const area = function (rings) { let a = 0; rings.forEach(function (r) { for (let k = 0; k + 1 < r.length; k++) a += r[k].lon * r[k + 1].lat - r[k + 1].lon * r[k].lat; }); return Math.abs(a); };
  const jobs = [];
  els.forEach(function (e) {
    if (e.tags.natural === "coastline" || e.tags.natural === "cliff" && e.type === "way" && !(e.geometry && e.geometry.length > 2 && e.geometry[0].lat === e.geometry[e.geometry.length - 1].lat)) return;
    let cls = null, rank = -1;
    RULES.forEach(function (r, k) { if (e.tags[r[0]] && r[1].test(e.tags[r[0]])) { cls = r[2]; rank = k; } });
    if (!cls) return;
    const rings = ringsOf(e);
    const closed = rings.length && (e.type === "relation" || (rings[0].length > 3 && rings[0][0].lat === rings[0][rings[0].length - 1].lat && rings[0][0].lon === rings[0][rings[0].length - 1].lon));
    if (!closed) return;
    jobs.push({ rings: rings, cls: COVER[cls], size: area(rings), rank: rank });
  });
  jobs.sort(function (a, b) { return b.size - a.size; });
  jobs.forEach(function (j) { fillRings(cover, j.rings, F, j.cls); });

  /* the sea: the coastline drawn as a wall, then flooded from the open water to the south */
  const coast = await overpass(cache, "coast.json", "[out:json][timeout:240];way[natural=coastline](" + bbox + ");out geom;");
  const wall = new Uint8Array(N * N);
  coast.elements.forEach(function (e) { if (e.geometry) drawLine(wall, e.geometry, F, 1, 1); });
  /* the flood is 4-connected and the wall a thin line, so walls are thickened diagonally */
  const w2 = Uint8Array.from(wall);
  for (let y = 0; y < N; y++) for (let x = 0; x + 1 < N; x++) if (wall[y * N + x] && y + 1 < N && wall[(y + 1) * N + x + 1] && !wall[y * N + x + 1]) w2[y * N + x + 1] = 1;
  const sea = new Uint8Array(N * N), stack = [];
  for (let x = 0; x < N; x++) if (!w2[(N - 1) * N + x] && height[(N - 1) * N + x] < 0) stack.push((N - 1) * N + x);
  while (stack.length) {
    const i = stack.pop();
    if (sea[i] || w2[i]) continue;
    sea[i] = 1;
    const x = i % N, y = (i / N) | 0;
    if (x > 0) stack.push(i - 1); if (x < N - 1) stack.push(i + 1); if (y > 0) stack.push(i - N); if (y < N - 1) stack.push(i + N);
  }
  let seaCount = 0;
  for (let i = 0; i < N * N; i++) if (sea[i]) { cover[i] = COVER.sea; seaCount++; }
  /* the coastline's own texels: water if the ground there is low, else they stay land */
  for (let i = 0; i < N * N; i++) if (w2[i] && !sea[i] && height[i] < 4) cover[i] = COVER.sea;
  if (seaCount > N * N * 0.8) fail("the sea flooded " + Math.round(seaCount * 100 / (N * N)) + "% of the map: the coastline has a gap");

  const roads = new Uint8Array(N * N);
  const ways = await overpass(cache, "roads.json", "[out:json][timeout:240];(way[highway~\"^(motorway|trunk|primary|secondary)$\"](" + bbox + ");way[railway=rail](" + bbox + "););out geom;");
  ways.elements.forEach(function (e) { if (e.geometry) drawLine(roads, e.geometry, F, e.tags && e.tags.railway ? 2 : 1, 1); });

  const out = path.join(ROOT, "games", "tax-patrol", "src", name);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "dem.bin"), zlib.deflateSync(Buffer.from(height.buffer), { level: 9 }));
  fs.writeFileSync(path.join(out, "cover.bin"), zlib.deflateSync(Buffer.from(cover), { level: 9 }));
  fs.writeFileSync(path.join(out, "roads.bin"), zlib.deflateSync(Buffer.from(roads), { level: 9 }));
  const counts = {};
  Object.keys(COVER).forEach(function (k) { counts[k] = 0; });
  const names = Object.keys(COVER);
  for (let i = 0; i < N * N; i++) counts[names[cover[i]]]++;
  const share = {};
  names.forEach(function (k) { if (counts[k]) share[k] = Math.round(counts[k] * 1000 / (N * N)) / 10 + "%"; });
  let hi = -1e9, lo = 1e9;
  for (let i = 0; i < N * N; i++) { hi = Math.max(hi, height[i]); lo = Math.min(lo, height[i]); }
  console.log("heights " + lo / 4 + " to " + hi / 4 + " m; cover " + JSON.stringify(share));
  console.log("wrote " + path.relative(ROOT, out) + "/dem.bin, cover.bin, roads.bin");
}

module.exports = { COVER: COVER, frame: frame, N: N };
if (require.main === module) main().catch(function (e) { fail(e.message || String(e.errors || e)); });
