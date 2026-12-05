/* jsc: the generated asset objects, as C.

   Loads a cartridge's generated asset scripts (assets.js and banks/*.js) in a vm,
   exactly as the emulator evaluates them, and walks each global object:
     numbers and booleans  int32 (the game code reads them folded to constants)
     strings               const char *
     typed arrays          const arrays of their own element type
     arrays of numbers     const int32_t arrays
     objects               structs; every object with w, h, ax, ay and data is the
                           one sprite struct, its first fields laid out as
                           con_sprite_t, so a sprite goes straight to con_blit
     arrays of the above   const arrays of them
   Every array field carries a <name>_len beside it, since the game code may ask a
   sprite's data for its length at run time.

   The result is a model the code compiler types against (globals[name].type and
   .value) and the C files: one header and one .c per asset global. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { T, StructDef, unify, ELEM_C, ELEM_OF_CTOR, fname } = require("./types.js");

function isTA(v) { return ArrayBuffer.isView(v) && !(v instanceof DataView); }
function elemOf(v) { return ELEM_OF_CTOR[v.constructor.name]; }
function isSpriteShape(o) { return ["w", "h", "ax", "ay", "data"].every((k) => Object.prototype.hasOwnProperty.call(o, k)); }
function cid(s) { return s.replace(/[^A-Za-z0-9_]/g, "_"); }
function placeOf(where) { return where.replace(/\[\d+\]/g, "[]"); }

class AssetModel {
  constructor(prefix, dicts, oneStruct, card) {
    this.card = card || {};             // asset globals kept on the SD card: name -> folder there
    this.prefix = prefix;               // C prefix for types and data, e.g. "tp"
    /* places whose records share one struct (a stage's finisher and a fighter's, read by the
       same code): each maps to the first of its group */
    this.alias = new Map();
    (oneStruct || []).forEach((g) => g.forEach((p) => this.alias.set(p, g[0])));
    this.dicts = new Set(dicts || []);  // places kept as dictionaries, e.g. "FINAL_DEMAND_ASSETS.fighters[].moves"
    this.dictsSeen = new Set();
    this.sprite = new StructDef(prefix + "_spr", true);
    this.structs = [this.sprite];
    this.bySig = new Map();
    this.globals = {};
    this.shapes = new Map();            // place in the tree (indices dropped) -> the field names seen there, in order
  }

  place(where) { const p = placeOf(where); return this.alias.get(p) || p; }

  /* Records of several shapes at one place in the tree (every fighter's specials,
     say, where one kind of special has fields the others lack) become one struct
     with every field any of them has; the ones a record lacks are written as zero,
     which is what the JavaScript reads as undefined. */
  prescan(v, where) {
    if (v === null || v === undefined || typeof v !== "object" || isTA(v)) return;
    if (Array.isArray(v)) { v.forEach((x) => this.prescan(x, where + "[]")); return; }
    if (this.dicts.has(this.place(where))) { Object.keys(v).forEach((k) => this.prescan(v[k], where + "[]")); return; }
    if (!isSpriteShape(v)) {
      let seen = this.shapes.get(this.place(where));
      if (!seen) this.shapes.set(this.place(where), seen = { keys: [], sigs: new Set() });
      const ks = Object.keys(v);
      seen.sigs.add(ks.join(","));
      ks.forEach((k) => { if (seen.keys.indexOf(k) < 0) seen.keys.push(k); });
    }
    Object.keys(v).forEach((k) => this.prescan(v[k], where + "." + k));
  }

  /* the type of a JS value, building struct definitions on the way */
  typeOf(v, where) {
    if (v === null || v === undefined) return T.nul;
    if (typeof v === "number") {
      if (!Number.isInteger(v)) throw new Error("jsc: " + where + " is " + v + ", not an integer");
      return T.int;
    }
    if (typeof v === "boolean") return T.int;
    if (typeof v === "string") return T.str;
    if (isTA(v)) { const e = elemOf(v); if (!e) throw new Error("jsc: " + where + " is a " + v.constructor.name); return T.ta(e, true); }
    if (Array.isArray(v)) {
      if (v.length && v.every((x) => typeof x === "number" || typeof x === "boolean")) return T.ta("i32", true);
      if (!v.length) { const t = T.ta("i32", true); t.empty = true; return t; }
      let of = T.unknown;
      v.forEach((x, i) => { of = unify(of, this.typeOf(x, where + "[" + i + "]"), where + "[]"); });
      const t = T.arr(of, true);
      /* structs with a missing entry among them: an array of pointers, NULL for the missing */
      if (of.k === "st" && v.some((x) => x === null || x === undefined)) t.ptrs = true;
      return t;
    }
    if (typeof v === "object" && this.dicts.has(this.place(where))) {
      /* a dictionary: its values as one array, every record the union of their fields */
      this.dictsSeen.add(this.place(where));
      let of = T.unknown;
      Object.keys(v).forEach((k) => { of = unify(of, this.typeOf(v[k], where + "[]"), where + "[" + JSON.stringify(k) + "]"); });
      if (Object.keys(v).some((k) => v[k] === null || v[k] === undefined)) throw new Error("jsc: the dictionary " + where + " holds a null; leave the key out instead");
      if (of.k === "unknown") throw new Error("jsc: the dictionary " + where + " is empty");
      return T.dict(of);
    }
    if (typeof v === "object") {
      const def = this.structFor(v, where);
      Object.keys(v).forEach((k) => def.field(k, this.typeOf(v[k], where + "." + k), where + "." + k));
      /* how many records there are and how many give each field a value: a record field that
         some leave null or out is held by pointer, NULL where it is missing */
      def.records = (def.records || 0) + 1;
      if (!def.given) def.given = new Map();
      Object.keys(v).forEach((k) => { if (v[k] !== null && v[k] !== undefined) def.given.set(k, (def.given.get(k) || 0) + 1); });
      return T.st(def, true);
    }
    throw new Error("jsc: " + where + " is a " + typeof v);
  }
  structFor(o, where) {
    if (isSpriteShape(o)) return this.sprite;
    const seen = this.shapes.get(this.place(where));
    const sig = seen && seen.sigs.size > 1 ? seen.keys.join(",") : Object.keys(o).join(",");
    if (this.bySig.has(sig)) return this.bySig.get(sig);
    const def = new StructDef(this.prefix + "_" + cid(this.place(where).replace(/\[\]|\[\d+\]/g, "").split(".").slice(1).join("_") || "root"), false);
    let n = def.name, k = 2;
    while (this.structs.some((s) => s.name === n)) n = def.name + "_" + (k++);
    def.name = n;
    def.flash = true;                   // only the assets are made of it: read only, wherever a pointer to one goes
    this.bySig.set(sig, def);
    this.structs.push(def);
    return def;
  }

  /* constant data a cartridge declares in its code: typed as the assets are, written into the game's file */
  addData(name, value) {
    if (this.dicts.has(name)) { this.addGlobal(name, value, null); this.globals[name].data = true; return; }
    this.prescan(value, name + (Array.isArray(value) || isTA(value) ? ".items" : ""));
    const wrap = Array.isArray(value) || isTA(value);
    let t;
    if (wrap) {
      /* each wrapper its own struct, whatever else has a field called items */
      const def = new StructDef(cid(name) + "_t", false);
      def.field("items", this.typeOf(value, name + ".items"));
      this.structs.push(def);
      t = T.st(def, true);
    } else t = this.typeOf(value, name);
    this.globals[name] = { name: name, type: t, value: wrap ? { items: value } : value, file: null, data: true, wrapped: wrap };
  }

  addGlobal(name, value, file) {
    if (this.dicts.has(name)) {
      /* the whole global a dictionary (banks by id, say): kept as its wrapper's items */
      this.dicts.add(name + ".items");
      this.dictsSeen.add(name);
      this.prescan(value, name + ".items");
      const def = new StructDef(cid(name).toLowerCase() + "_t", false);
      def.field("items", this.typeOf(value, name + ".items"));
      this.structs.push(def);
      this.globals[name] = { name: name, type: T.st(def, true), value: { items: value }, file: file, wrapped: true };
      return;
    }
    this.prescan(value, name);
    if (Array.isArray(value)) {
      /* a list of things (a world per bank, say): kept as the wrapper's items, as constant arrays are */
      const def = new StructDef(cid(name).toLowerCase() + "_t", false);
      def.field("items", this.typeOf(value, name + ".items"));
      this.structs.push(def);
      this.globals[name] = { name: name, type: T.st(def, true), value: { items: value }, file: file, wrapped: true };
      return;
    }
    const t = this.typeOf(value, name);
    if (t.k !== "st") throw new Error("jsc: the asset global " + name + " is not an object");
    this.globals[name] = { name: name, type: t, value: value, file: file };
  }

  /* ---------- C ---------- */
  ctype(t, fieldName) {
    switch (t.k) {
      case "int": case "null": case "unknown": return "int32_t";
      case "str": return "const char *";
      case "ta": return "const " + ELEM_C[t.elem] + " *";
      case "st": return "struct " + t.def.name;
      case "arr": case "dict": return this.elemPtr(t.of, t.ptrs);
      default: throw new Error("jsc: no C type for an asset " + t.k + " (" + fieldName + ")");
    }
  }
  /* the type of a pointer to an array of t */
  elemPtr(t, ptrs) {
    if (t.k === "st") return ptrs ? "const struct " + t.def.name + " *const *" : "const struct " + t.def.name + " *";
    return this.ctype(t) + " const *";
  }

  header(guard) {
    const out = [];
    out.push("#ifndef " + guard + "\n#define " + guard + "\n#include <stdint.h>\n#include \"console.h\"\n" + (Object.keys(this.card).length ? "#include \"jsc_rt.h\"\n" : ""));
    /* structs in dependency order: one that holds another by value comes after it */
    const done = new Set(), list = [];
    const visit = (def) => {
      if (done.has(def)) return;
      done.add(def);
      def.order.forEach((f) => { const t = def.fields.get(f); if (t.k === "st") visit(t.def); });
      list.push(def);
    };
    this.structs.forEach(visit);
    list.forEach((def) => {
      out.push("struct " + def.name + " {");
      def.emitOrder().forEach((f) => {
        const t = def.fields.get(f) || T.nul;
        if (def.sprite && ["w", "h", "ax", "ay"].indexOf(f) >= 0) { out.push("    int16_t " + f + ";"); return; }
        if (def.sprite && f === "data") { out.push("    const uint8_t *data;"); out.push("    int32_t data_len;"); return; }
        if (ptrField(def, f)) { out.push("    const struct " + t.def.name + " *" + fname(f) + ";"); return; }
        out.push("    " + this.ctype(t, f) + (this.ctype(t, f).endsWith("*") ? "" : " ") + fname(f) + ";");
        if (t.k === "dict") out.push("    const char *const *" + fname(f) + "_keys;");
        if (t.k === "dict" && (t.of.k === "ta" || t.of.k === "arr")) out.push("    const int32_t *" + fname(f) + "_lens;");
        if (t.k === "ta" || t.k === "arr" || t.k === "dict") out.push("    int32_t " + fname(f) + "_len;");
      });
      out.push("};");
    });
    Object.keys(this.globals).forEach((g) => {
      /* a global on the SD card is a table the runtime fills as the game reads it (card.js) */
      if (this.card[g]) out.push("extern jsc_bankset_t " + g + "_CARD;");
      else out.push("extern const struct " + this.globals[g].type.def.name + " " + g + ";");
    });
    out.push("\n#endif");
    return out.join("\n") + "\n";
  }

  /* one asset global as C: its arrays first, then the struct initializer */
  source(g, include) {
    const G = this.globals[g];
    const data = [];
    let n = 0;
    const self = this;
    function nums(a, per) {
      const out = [];
      for (let i = 0; i < a.length; i += per) out.push("    " + Array.prototype.slice.call(a, i, i + per).map((x) => (typeof x === "boolean" ? (x ? 1 : 0) : x)).join(",") + ",");
      return out.join("\n");
    }
    function str(s) { return JSON.stringify(s); }
    /* the C initializer of value v at type t */
    function init(v, t) {
      if (v === null || v === undefined) return t.k === "int" ? "0" : "0";
      switch (t.k) {
        case "int": return String(typeof v === "boolean" ? (v ? 1 : 0) : v);
        case "str": return str(v);
        case "ta": {
          const name = g + "_d" + (n++);
          const e = isTA(v) ? elemOf(v) : "i32";
          const ct = ELEM_C[t.elem];
          if (e !== t.elem && !(Array.isArray(v))) throw new Error("jsc: an array in " + g + " is " + e + " where " + t.elem + " was expected");
          data.push("static const " + ct + " " + name + "[" + Math.max(1, v.length) + "] = {\n" + (v.length ? nums(v, 32) : "    0,") + "\n};");
          return name;
        }
        case "arr": {
          const name = g + "_a" + (n++);
          const items = v.map((x) => init(x, t.of));
          const et = self.elemPtr(t.of).replace(/ \*$/, "").replace(/ const \*$/, " const");
          if (t.of.k === "st" && t.ptrs) {
            /* each entry its own struct, the array their addresses */
            const ptrs = v.map((x, i) => {
              if (x === null || x === undefined) return "NULL";
              const one = name + "_" + i;
              data.push("static const struct " + t.of.def.name + " " + one + " = " + items[i] + ";");
              return "&" + one;
            });
            data.push("static const struct " + t.of.def.name + " *const " + name + "[" + Math.max(1, ptrs.length) + "] = { " + ptrs.join(", ") + " };");
          } else if (t.of.k === "st") data.push("static const struct " + t.of.def.name + " " + name + "[" + Math.max(1, items.length) + "] = {\n    " + (items.join(",\n    ") || "{0}") + "\n};");
          else data.push("static " + self.ctype(t.of) + " const " + name + "[" + Math.max(1, items.length) + "] = {\n    " + (items.join(",\n    ") || "0") + "\n};");
          void et;
          return name;
        }
        case "st": {
          const def = t.def, parts = [];
          def.emitOrder().forEach((f) => {
            const ft = def.fields.get(f) || T.nul, fv = v[f];
            if (def.sprite && ["w", "h", "ax", "ay"].indexOf(f) >= 0) { parts.push("." + f + " = " + (fv | 0)); return; }
            if (fv === undefined || fv === null) return;      // left zero: NULL, 0, length 0
            if (ft.k === "dict") {
              const ks = Object.keys(fv), kn = g + "_k" + (n++);
              data.push("static const char *const " + kn + "[" + ks.length + "] = { " + ks.map(str).join(", ") + " };");
              parts.push("." + fname(f) + " = " + init(ks.map((k) => fv[k]), T.arr(ft.of, true)));
              parts.push("." + fname(f) + "_keys = " + kn);
              if (ft.of.k === "ta" || ft.of.k === "arr") {
                /* each value's length, for a value read by a key known only at run time */
                const ln = g + "_l" + (n++);
                data.push("static const int32_t " + ln + "[" + ks.length + "] = { " + ks.map((k) => fv[k].length).join(", ") + " };");
                parts.push("." + fname(f) + "_lens = " + ln);
              }
              parts.push("." + fname(f) + "_len = " + ks.length);
              return;
            }
            if (ptrField(def, f)) {
              const one = g + "_s" + (n++);
              data.push("static const struct " + ft.def.name + " " + one + " = " + init(fv, ft) + ";");
              parts.push("." + fname(f) + " = &" + one);
              return;
            }
            parts.push("." + fname(f) + " = " + init(fv, ft));
            if (ft.k === "ta" || ft.k === "arr") parts.push("." + fname(f) + "_len = " + fv.length);
          });
          return "{ " + parts.join(", ") + " }";
        }
        default: throw new Error("jsc: cannot write an asset " + t.k);
      }
    }
    const root = init(G.value, G.type);
    return include + "\n" + data.join("\n") + "\n\nconst struct " + G.type.def.name + " " + g + " = " + root + ";\n";
  }
}

/* a record field held by pointer: a struct that some of the records leave null or out */
function ptrField(def, f) {
  const t = def.fields.get(f);
  return !!(t && t.k === "st" && !def.sprite && def.records && (def.given.get(f) || 0) < def.records);
}

/* load the scripts in order in one context and pick the globals */
function load(root, cfg) {
  const ctx = {};
  vm.createContext(ctx);
  cfg.assets.forEach((rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), "utf8"), ctx, { filename: rel }));
  const model = new AssetModel(cfg.prefix, cfg.dicts, cfg.oneStruct, cfg.card);
  Object.keys(cfg.assetGlobals).forEach((g) => {
    const v = vm.runInContext("typeof " + g + " === 'undefined' ? undefined : " + g, ctx);
    if (v === undefined) throw new Error("jsc: the asset scripts define no " + g);
    model.addGlobal(g, v, cfg.assetGlobals[g]);
  });
  /* a name with no asset global in front is one of the game's own constants, checked when it compiles */
  (cfg.dicts || []).filter((d) => cfg.assetGlobals[d.split(/[.[]/)[0]] !== undefined).forEach((d) => { if (!model.dictsSeen.has(d)) throw new Error("jsc: the dictionary " + d + " named in the settings is not in the assets"); });
  return model;
}

module.exports = { load, AssetModel, isTA, ptrField };
