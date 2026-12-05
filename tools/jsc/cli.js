#!/usr/bin/env node
/* jsc: the cartridge compiler, JavaScript to C for the console.

     npm run jsc -- tax-patrol              write firmware/cartridges/tax-patrol/ from games/tax-patrol/
     npm run jsc -- tax-patrol --out DIR    write somewhere else
     npm run jsc -- --all                   write every cartridge that has a config in tools/jsc/carts/
     npm run jsc -- --check-all             compile every cartridge with a config, write nothing (npm test); C that is
                                            behind its game.js is a warning, as the games are web first
     npm run jsc -- --check-all --strict    the same, failing on C that is behind

   A cartridge's settings are tools/jsc/carts/<id>.json. What the compiler accepts,
   and what it says when it does not, is in tools/jsc/README.md. */
"use strict";
const fs = require("fs");
const path = require("path");
const { Compiler, CompileError } = require("./compile.js");
const assets = require("./assets.js");
const card = require("./card.js");

const ROOT = path.resolve(__dirname, "..", "..");
const CARTS = path.join(__dirname, "carts");

function compile(id, opts) {
  const cfgPath = id.endsWith(".json") ? path.resolve(id) : path.join(CARTS, id + ".json");
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  id = cfg.id;
  /* "dir/*.js" in assets: every such file there, sorted, so a bank added later is not left out */
  cfg.assets = [].concat.apply([], cfg.assets.map((a) => {
    const m = /^(.*)\/\*\.js$/.exec(a);
    return m ? fs.readdirSync(path.join(ROOT, m[1])).filter((f) => f.endsWith(".js")).sort().map((f) => m[1] + "/" + f) : [a];
  }));
  const model = assets.load(ROOT, cfg);
  const src = fs.readFileSync(path.join(ROOT, cfg.source), "utf8");
  const comp = new Compiler(cfg, src, model);
  const out = comp.run();
  const files = {};
  files[cfg.game] = out.c;
  files[cfg.header] = out.h;
  files["assets.h"] = model.header(cfg.prefix.toUpperCase() + "_ASSETS_H").replace(/^/, "/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from " + cfg.assets.join(", ") + ". */\n");
  const cardFiles = {};
  Object.keys(cfg.assetGlobals).forEach((g) => {
    const head = "/* GENERATED FILE. DO NOT EDIT. Written by tools/jsc from " + model.globals[g].name + ". */\n";
    if (cfg.card && cfg.card[g]) {
      /* on the SD card: the C holds the keys, the card one image per value (card.js) */
      files[cfg.assetGlobals[g]] = head + card.source(model, g, cfg.card[g], "#include \"assets.h\"");
      if (!opts.check) { const im = card.images(model, g, opts.cardPtr || 4); Object.keys(im).forEach((f) => { cardFiles[cfg.card[g] + "/" + f] = im[f]; }); }
    } else files[cfg.assetGlobals[g]] = head + model.source(g, "#include \"assets.h\"");
  });
  if (opts.check) {
    /* the files on disk must be what the compiler writes now: a game.js changed without a
       recompile, or a generated file edited by hand, fails here */
    const dir = path.join(ROOT, cfg.out);
    const stale = Object.keys(files).filter((f) => !fs.existsSync(path.join(dir, f)) || fs.readFileSync(path.join(dir, f), "utf8") !== files[f]);
    /* web first is allowed: a stale C is a warning, unless --strict asks for a failure */
    if (stale.length && opts.strict) throw new CompileError("the C in " + cfg.out + " is not what game.js compiles to now (" + stale.join(", ") + "); run: npm run jsc -- " + id);
    return { cfg, files, dir, stale };
  }
  const dir = opts.out ? path.resolve(opts.out) : path.join(ROOT, cfg.out);
  fs.mkdirSync(dir, { recursive: true });
  Object.keys(files).forEach((f) => fs.writeFileSync(path.join(dir, f), files[f]));
  /* the card's images, outside git like the music: firmware/sdcard/hocus/<folder>/ unless opts.card says */
  const cardRoot = opts.card ? path.resolve(opts.card) : path.join(ROOT, "firmware", "sdcard", "hocus");
  Object.keys(cardFiles).forEach((f) => { fs.mkdirSync(path.dirname(path.join(cardRoot, f)), { recursive: true }); fs.writeFileSync(path.join(cardRoot, f), cardFiles[f]); });
  return { cfg, files, dir, cardFiles: Object.keys(cardFiles).length };
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  const opts = { check: argv.indexOf("--check") >= 0 || argv.indexOf("--check-all") >= 0, strict: argv.indexOf("--strict") >= 0 };
  const oi = argv.indexOf("--out");
  if (oi >= 0) opts.out = argv[oi + 1];
  let ids = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--out");
  if (argv.indexOf("--check-all") >= 0 || argv.indexOf("--all") >= 0) ids = fs.readdirSync(CARTS).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
  if (!ids.length) { console.error("usage: npm run jsc -- <cartridge id> [--out DIR] [--check] | --all | --check-all"); process.exit(2); }
  let bad = 0;
  for (const id of ids) {
    const t0 = Date.now();
    try {
      const r = compile(id, opts);
      const sizes = Object.keys(r.files).map((f) => f + " " + Math.round(r.files[f].length / 1024) + " KB").join(", ");
      if (r.stale && r.stale.length) console.log("jsc " + id + ": compiles, but the C in " + r.cfg.out + " is behind game.js (web first); to bring the console up to date: npm run jsc -- " + id);
      else console.log("jsc " + id + ": " + (opts.check ? "compiles" : "wrote " + path.relative(ROOT, r.dir) + "/") + " (" + sizes + ") in " + (Date.now() - t0) + " ms");
    } catch (e) {
      bad++;
      if (e instanceof CompileError) console.error("jsc " + id + ": " + e.message);
      else { console.error("jsc " + id + ": internal error"); console.error(e.stack); }
    }
  }
  process.exit(bad ? 1 : 0);
}

module.exports = { compile };
