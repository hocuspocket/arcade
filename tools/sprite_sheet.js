// Renders every Red Tape pose x palette at 4x, with anchor markers, to tools/sprite-sheet.png.
// Needs: npm i -D playwright && npx playwright install chromium
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
(async () => {
  const src = fs.readFileSync(path.resolve(__dirname, "../games/red-tape/game.js"), "utf8");
  const a = src.indexOf("  const POSES = {"), b = src.indexOf("5x7 FONT", a);
  const sprCode = src.slice(a, src.lastIndexOf("/* ====", b));
  const html = `<!doctype html><body style="background:#3a3f4b;margin:0"><canvas id=c width=1400 height=900></canvas><script>
    const document_ = document; ${sprCode}
    const ctx = document.getElementById('c').getContext('2d'); ctx.imageSmoothingEnabled = false;
    const names = Object.keys(POSES), pals = ['player', 'clerk', 'officer', 'notice'], SC = 4; let x = 10;
    names.forEach(function (n) {
      let y = 10;
      pals.forEach(function (p) { const s = getSprite(n, p, 1); ctx.drawImage(s.cv, x, y, s.w * SC, s.h * SC); ctx.fillStyle = '#ff0'; ctx.fillRect(x + s.ax * SC, y + s.h * SC - 2, SC, 4); y += 30 * SC + 10; });
      const f = getSprite(n, 'player', -1); ctx.drawImage(f.cv, x, y, f.w * SC, f.h * SC);
      ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.fillText(n, x, 890);
      x += (POSES[n].rows.reduce((m, r) => Math.max(m, r.length), 0) + 2) * SC + 14;
    });
  </script></body>`;
  const tmp = path.join(__dirname, "sprite-sheet.html");
  fs.writeFileSync(tmp, html);
  const b2 = await chromium.launch(); const p = await b2.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("file://" + tmp); await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(__dirname, "sprite-sheet.png") });
  fs.unlinkSync(tmp);
  await b2.close();
  console.log(errs.length ? errs.join("\n") : "wrote tools/sprite-sheet.png");
})();
