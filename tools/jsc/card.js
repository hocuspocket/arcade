/* jsc: asset data kept on the SD card rather than in flash.

   An asset global named in a cartridge's `card` setting, a dictionary such as Final Demand's
   banks (a fighter, a stage or a campaign panel each), is not written as C initializers.
   Each of its values becomes a file, an image of the very structs and arrays the C would
   have held, laid out as the C compiler lays them out for the target's pointer size, with
   every pointer written as an offset into the image and listed in a table after it. The
   runtime (jsc_bank_get in firmware/console/jsc_rt.c) reads a file into big memory the
   first time the game reads its key, adds the image's address to each listed pointer and
   hands back the root, so the game's C reads it exactly as it reads flash.

   The layout here must be the C compiler's: natural alignment, int16_t 2, int32_t 4, a
   pointer P (4 on the ESP32-S3, 8 on a laptop), a struct aligned to its widest member and
   padded to a multiple of that. The generated C checks every offset and size it relies
   on with offsetof at compile time, so a disagreement stops the build, not the game.

   An image file:
     "JSCB"  u32 version (1)  u32 pointer size  u32 layout hash  u32 root offset
     u32 data bytes  u32 pointers  then the data, then a u32 offset for each pointer. */
"use strict";
const { T, fname } = require("./types.js");

const ELEM_SIZE = { u8: 1, i8: 1, u16: 2, i16: 2, i32: 4, u32: 4 };

/* the slots of a struct in the order header() in assets.js writes its members */
function slots(model, def) {
  const ptrField = require("./assets.js").ptrField;
  const out = [];
  def.emitOrder().forEach((f) => {
    const t = def.fields.get(f) || T.nul;
    if (def.sprite && ["w", "h", "ax", "ay"].indexOf(f) >= 0) { out.push({ f, kind: "i16", name: f }); return; }
    if (def.sprite && f === "data") { out.push({ f, kind: "ptr", role: "value", t, name: "data" }, { f, kind: "i32", role: "len", name: "data_len" }); return; }
    if (ptrField(def, f)) { out.push({ f, kind: "ptr", role: "record", t, name: f }); return; }
    if (t.k === "st") out.push({ f, kind: "st", def: t.def, t, name: f });
    else if (t.k === "int" || t.k === "null" || t.k === "unknown") out.push({ f, kind: "i32", role: "value", t, name: f });
    else out.push({ f, kind: "ptr", role: "value", t, name: f });
    if (t.k === "dict") out.push({ f, kind: "ptr", role: "keys", name: f + "_keys" });
    if (t.k === "dict" && (t.of.k === "ta" || t.of.k === "arr")) out.push({ f, kind: "ptr", role: "lens", name: f + "_lens" });
    if (t.k === "ta" || t.k === "arr" || t.k === "dict") out.push({ f, kind: "i32", role: "len", name: f + "_len" });
  });
  return out;
}

/* offsets, size and alignment of a struct for pointer size P */
function layout(model, def, P, cache) {
  const key = def.name + "/" + P;
  if (cache.has(key)) return cache.get(key);
  let off = 0, align = 1;
  const sl = slots(model, def).map((s) => {
    let size, al;
    if (s.kind === "i16") { size = 2; al = 2; }
    else if (s.kind === "i32") { size = 4; al = 4; }
    else if (s.kind === "ptr") { size = P; al = P; }
    else { const L = layout(model, s.def, P, cache); size = L.size; al = L.align; }
    off = Math.ceil(off / al) * al;
    const o = Object.assign({}, s, { off, size });
    off += size; if (al > align) align = al;
    return o;
  });
  const L = { slots: sl, size: Math.max(align, Math.ceil(off / align) * align), align };
  cache.set(key, L);
  return L;
}

/* a short hash of every struct an image can hold, so an image made for another build is refused */
function layoutHash(model, def, P, cache) {
  const seen = new Set(), parts = [];
  (function walk(d) {
    if (seen.has(d.name)) return;
    seen.add(d.name);
    const L = layout(model, d, P, cache);
    parts.push(d.name + ":" + L.size + ":" + L.slots.map((s) => s.name + "@" + s.off + s.kind).join(","));
    L.slots.forEach((s) => {
      if (s.def) walk(s.def);
      const t = s.t;
      if (t && t.k === "st") walk(t.def);
      if (t && (t.k === "arr" || t.k === "dict") && t.of.k === "st") walk(t.of.def);
    });
  })(def);
  let h = 0x811c9dc5;
  const str = parts.sort().join(";");
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/* one value of the global as an image */
class Image {
  constructor(model, P, cache) { this.model = model; this.P = P; this.cache = cache; this.buf = Buffer.alloc(1 << 16); this.len = 0; this.ptrs = []; }
  alloc(size, align) {
    this.len = Math.ceil(this.len / align) * align;
    const at = this.len;
    this.len += Math.max(size, 0);
    if (this.len > this.buf.length) { const b = Buffer.alloc(Math.max(this.len, this.buf.length * 2)); this.buf.copy(b); this.buf = b; }
    return at;
  }
  ptr(at, target) {
    if (target === null) return;              // NULL: left zero and not listed
    if (this.P === 8) this.buf.writeBigUInt64LE(BigInt(target), at); else this.buf.writeUInt32LE(target, at);
    this.ptrs.push(at);
  }
  i32(at, v) { this.buf.writeInt32LE(typeof v === "boolean" ? (v ? 1 : 0) : (v | 0), at); }
  str(s) { const b = Buffer.from(s + "\0", "utf8"); const at = this.alloc(b.length, 1); b.copy(this.buf, at); return at; }
  /* a typed array of elem; as the C initializer, at least one element */
  ta(v, elem) {
    const n = v.length, sz = ELEM_SIZE[elem], at = this.alloc(Math.max(1, n) * sz, sz);
    for (let i = 0; i < n; i++) {
      let x = v[i]; if (typeof x === "boolean") x = x ? 1 : 0;
      const o = at + i * sz;
      if (elem === "u8") this.buf.writeUInt8(x & 255, o); else if (elem === "i8") this.buf.writeInt8((x << 24) >> 24, o);
      else if (elem === "u16") this.buf.writeUInt16LE(x & 65535, o); else if (elem === "i16") this.buf.writeInt16LE((x << 16) >> 16, o);
      else if (elem === "u32") this.buf.writeUInt32LE(x >>> 0, o); else this.buf.writeInt32LE(x | 0, o);
    }
    return at;
  }
  /* a value of type t that the C holds through a pointer: where it starts, or null */
  target(v, t) {
    if (v === null || v === undefined) return null;
    switch (t.k) {
      case "str": return this.str(v);
      case "ta": return this.ta(v, t.elem);
      case "arr": return this.arr(v, t);
      case "st": { const L = layout(this.model, t.def, this.P, this.cache); const at = this.alloc(L.size, L.align); this.struct(at, v, t.def); return at; }
      default: throw new Error("jsc: a card image cannot hold a " + t.k);
    }
  }
  /* an array, as init() in assets.js writes one: structs in a row, or pointers to each, or elements */
  arr(v, t) {
    const of = t.of, n = Math.max(1, v.length);
    if (of.k === "st") {
      const L = layout(this.model, of.def, this.P, this.cache);
      if (t.ptrs) {
        const at = this.alloc(n * this.P, this.P);
        v.forEach((x, i) => this.ptr(at + i * this.P, x === null || x === undefined ? null : this.target(x, of)));
        return at;
      }
      const at = this.alloc(n * L.size, L.align);
      v.forEach((x, i) => { if (x !== null && x !== undefined) this.struct(at + i * L.size, x, of.def); });
      return at;
    }
    if (of.k === "int" || of.k === "null" || of.k === "unknown") return this.ta(v, "i32");
    const at = this.alloc(n * this.P, this.P);
    v.forEach((x, i) => this.ptr(at + i * this.P, this.target(x, of)));
    return at;
  }
  struct(at, v, def) {
    const L = layout(this.model, def, this.P, this.cache);
    L.slots.forEach((s) => {
      const fv = v[s.f], o = at + s.off;
      if (s.kind === "i16") { this.buf.writeInt16LE(((fv | 0) << 16) >> 16, o); return; }
      if (fv === null || fv === undefined) return;     // zero: NULL, 0, length 0
      const t = s.t;
      if (s.role === "len") { this.i32(o, t && t.k === "dict" ? Object.keys(fv).length : fv.length); return; }
      if (s.role === "keys") { this.ptr(o, this.arr(Object.keys(fv), T.arr(T.str, true))); return; }
      if (s.role === "lens") { const ks = Object.keys(fv); this.ptr(o, this.ta(ks.map((k) => fv[k].length), "i32")); return; }
      if (s.role === "record") { this.ptr(o, this.target(fv, t)); return; }
      if (s.kind === "st") { this.struct(o, fv, s.def); return; }
      if (s.kind === "i32") { this.i32(o, fv); return; }
      if (t.k === "dict") { const ks = Object.keys(fv); this.ptr(o, this.arr(ks.map((k) => fv[k]), T.arr(t.of, true))); return; }
      if (s.f === "data" && def.sprite) { this.ptr(o, this.ta(fv, "u8")); return; }
      this.ptr(o, this.target(fv, t));
    });
  }
  file(rootAt, hash) {
    const head = Buffer.alloc(28);
    head.write("JSCB", 0, "ascii");
    head.writeUInt32LE(1, 4); head.writeUInt32LE(this.P, 8); head.writeUInt32LE(hash, 12);
    head.writeUInt32LE(rootAt, 16); head.writeUInt32LE(this.len, 20); head.writeUInt32LE(this.ptrs.length, 24);
    const rel = Buffer.alloc(this.ptrs.length * 4);
    this.ptrs.forEach((p, i) => rel.writeUInt32LE(p, i * 4));
    return Buffer.concat([head, this.buf.subarray(0, this.len), rel]);
  }
}

/* a key as a file name on the card: what FAT takes, ':' made '-' */
function fileOf(key) { return key.replace(/[^A-Za-z0-9_.-]/g, "-"); }

/* the card's files for global g (a dictionary): { name: Buffer }, one per key, for pointer size P */
function images(model, g, P) {
  const G = model.globals[g], of = G.type.def.fields.get("items").of, cache = new Map();
  const hash = layoutHash(model, of.def, P, cache), out = {};
  Object.keys(G.value.items).forEach((k) => {
    const im = new Image(model, P, cache), L = layout(model, of.def, P, cache);
    const root = im.alloc(L.size, L.align);
    im.struct(root, G.value.items[k], of.def);
    out[fileOf(k) + ".b" + (P * 8)] = im.file(root, hash);
  });
  return out;
}

/* the C for global g: its keys and the table the runtime fills, and the layout checked */
function source(model, g, folder, include) {
  const G = model.globals[g], of = G.type.def.fields.get("items").of, keys = Object.keys(G.value.items);
  const lines = [include, "#include <stddef.h>", "#include \"jsc_rt.h\"", ""];
  lines.push("static const char *const " + g + "_keys[" + keys.length + "] = { " + keys.map((k) => JSON.stringify(k)).join(", ") + " };");
  lines.push("static const char *const " + g + "_files[" + keys.length + "] = { " + keys.map((k) => JSON.stringify(fileOf(k))).join(", ") + " };");
  lines.push("static const void *" + g + "_ptrs[" + keys.length + "];");
  lines.push("static uint32_t " + g + "_used[" + keys.length + "];");
  lines.push("static uint32_t " + g + "_bytes[" + keys.length + "];");
  /* the C compiler's offsets for both pointer sizes, against the ones the images were laid out with */
  const checks = (P) => {
    const cache = new Map(), out = [], seen = new Set();
    (function walk(d) {
      if (seen.has(d.name)) return;
      seen.add(d.name);
      const L = layout(model, d, P, cache);
      out.push("JSC_LAYOUT(" + d.name + "_size, sizeof(struct " + d.name + ") == " + L.size + ");");
      L.slots.forEach((s) => {
        out.push("JSC_LAYOUT(" + d.name + "_" + s.name + ", offsetof(struct " + d.name + ", " + fname(s.name) + ") == " + s.off + ");");
        if (s.def) walk(s.def);
        const t = s.t;
        if (t && t.k === "st") walk(t.def);
        if (t && (t.k === "arr" || t.k === "dict") && t.of.k === "st") walk(t.of.def);
      });
    })(of.def);
    return { lines: out, hash: layoutHash(model, of.def, P, new Map()) };
  };
  const c4 = checks(4), c8 = checks(8);
  lines.push("#define JSC_LAYOUT(n, ok) typedef char jsc_layout_##n[(ok) ? 1 : -1]");
  lines.push("#if UINTPTR_MAX == 0xffffffffu");
  lines.push.apply(lines, c4.lines);
  lines.push("#define " + g + "_HASH " + c4.hash + "u");
  lines.push("#else");
  lines.push.apply(lines, c8.lines);
  lines.push("#define " + g + "_HASH " + c8.hash + "u");
  lines.push("#endif");
  lines.push("");
  lines.push("jsc_bankset_t " + g + "_CARD = { " + JSON.stringify(folder) + ", " + g + "_HASH, " + keys.length + ", " + g + "_keys, " + g + "_files, " + g + "_ptrs, " + g + "_used, " + g + "_bytes };");
  return lines.join("\n") + "\n";
}

module.exports = { images, source, layout, fileOf };
