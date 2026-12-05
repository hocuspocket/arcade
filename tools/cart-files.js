#!/usr/bin/env node
/* Write, or check, the "files" list in each game's cart.json: the files beyond
   assets.js and game.js that the game needs to run, which the Hocus Pocket
   portal fetches, checks and hands to its player (see tools/hocus-carts.js).

     node tools/cart-files.js            write it for every game in hocus.json
     node tools/cart-files.js <id>       write it for one game
     node tools/cart-files.js --check    fail if any list is behind (npm test)

   "scripts": the game's own script tags in index.html, before game.js, other
              than assets.js. "load": the registration's `load` list. "media":
              every .mp3, .ogg, .wav and .png under the game's audio/ and img/. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const carts = require("./hocus-carts.js");
const ROOT = carts.ROOT;

function registration(id, pre) {
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array, Uint16Array: Uint16Array,
    Uint32Array: Uint32Array, Int8Array: Int8Array, Error: Error, String: String, Array: Array, Object: Object, JSON: JSON, Number: Number };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "runtime/console-shim.js"), "utf8"), ctx, { filename: "console-shim.js" });
  ctx.window = { ROM: { font: { glyphs: {} } } };
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  const dir = "games/" + id + "/";
  const scripts = pre.concat(fs.existsSync(path.join(ROOT, dir, "assets.js")) ? ["assets.js"] : [], ["game.js"]);
  for (const rel of scripts) vm.runInContext(fs.readFileSync(path.join(ROOT, dir, rel), "utf8"), ctx, { filename: dir + rel });
  if (defs.length !== 1) throw new Error(id + ": the scripts registered " + defs.length + " cartridges");
  return defs[0];
}

function files(id) {
  const dir = "games/" + id + "/";
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const tags = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  const mine = tags.filter((s) => s.startsWith(dir)).map((s) => s.slice(dir.length));
  const at = mine.indexOf("game.js");
  if (at < 0) throw new Error(id + ": index.html has no script tag for " + dir + "game.js");
  const scripts = mine.slice(0, at).filter((s) => s !== "assets.js");
  const def = registration(id, scripts);
  const load = Array.isArray(def.load) ? def.load.map(String) : [];
  const media = [];
  for (const sub of ["audio", "img"]) {
    const walk = (rel) => {
      const abs = path.join(ROOT, dir, rel);
      if (!fs.existsSync(abs)) return;
      for (const name of fs.readdirSync(abs).sort()) {
        const r = rel + "/" + name;
        if (fs.statSync(path.join(abs, name)).isDirectory()) walk(r);
        else if (/\.(mp3|ogg|wav|png)$/.test(name)) media.push(r);
      }
    };
    walk(sub);
  }
  for (const rel of scripts.concat(load, media)) {
    if (!/^[a-z0-9][a-z0-9._/-]*$/.test(rel) || rel.includes("..")) throw new Error(id + ": unexpected file name " + rel);
    if (!fs.existsSync(path.join(ROOT, dir, rel))) throw new Error(id + ": " + dir + rel + " is missing");
  }
  const out = {};
  if (scripts.length) out.scripts = scripts;
  if (load.length) out.load = load;
  if (media.length) out.media = media;
  return out;
}

const args = process.argv.slice(2);
const check = args.includes("--check");
const ids = args.filter((a) => !a.startsWith("--"));
let bad = 0;
for (const id of ids.length ? ids : carts.list()) {
  const file = path.join(ROOT, "games", id, "cart.json");
  if (!fs.existsSync(file)) { console.error("cart-files: " + id + " has no cart.json"); bad++; continue; }
  const cart = JSON.parse(fs.readFileSync(file, "utf8"));
  const want = files(id);
  const same = JSON.stringify(cart.files || {}) === JSON.stringify(want);
  if (check) {
    if (!same) { console.error("cart-files: games/" + id + "/cart.json lists other files than the game needs. Run node tools/cart-files.js " + id); bad++; }
    continue;
  }
  if (Object.keys(want).length) cart.files = want; else delete cart.files;
  fs.writeFileSync(file, JSON.stringify(cart, null, 2) + "\n");
  console.log("cart-files " + id + ": " + ["scripts", "load", "media"].map((k) => (want[k] || []).length + " " + k).join(", "));
}
if (check && !bad) console.log("cart-files: every cart.json lists the files its game needs");
process.exit(bad ? 1 : 0);
