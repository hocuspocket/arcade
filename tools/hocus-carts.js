/* The arcade's cart list and each game's files, for the Hocus Pocket tools
   (tools/tape.js, tools/golden.js) and for the portal.

   hocus.json names the games: "carts": [...]. Each is one folder, games/<id>/,
   holding cart.json, game.js, tape.json and golden.json, and usually assets.js.
   cart.json may list more files under "files":

     "scripts"  data scripts that run before assets.js and game.js, in order
     "load"     the scripts the game's registration asks for in `load`, which
                the web shell fetches at the first launch; they run after game.js
     "media"    music and pictures the game asks for by path, relative to its folder

   tools/cart-files.js writes and checks that list. */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

function canvas() { return (JSON.parse(fs.readFileSync(path.join(ROOT, "hocus.json"), "utf8")).canvas || []).slice(); }
function list() { return JSON.parse(fs.readFileSync(path.join(ROOT, "hocus.json"), "utf8")).carts.slice(); }
function cart(id) {
  const file = path.join(ROOT, "games", id, "cart.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
}
function config(id) {
  if (!ID.test(id) || !fs.existsSync(path.join(ROOT, "games", id, "game.js"))) throw new Error("no game called " + JSON.stringify(id));
  const dir = "games/" + id + "/", files = cart(id).files || {};
  const pre = (files.scripts || []).map((r) => dir + r);
  const assets = fs.existsSync(path.join(ROOT, dir, "assets.js")) ? [dir + "assets.js"] : [];
  return {
    id: id, dir: dir,
    assets: pre.concat(assets),            // what runs before game.js
    source: dir + "game.js",
    load: (files.load || []).map((r) => dir + r),
    media: (files.media || []).map((r) => dir + r),
    tape: dir + "tape.json", golden: dir + "golden.json",
    // every script, in the order the portal's player runs them
    scripts: function () { return this.assets.concat([this.source], this.load); }
  };
}
module.exports = { ROOT: ROOT, ID: ID, list: list, canvas: canvas, cart: cart, config: config };
