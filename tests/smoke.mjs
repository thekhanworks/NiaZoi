// Smoke test end-to-end: buka game, buat profil anak 4 tahun, masuk kota, interaksi, screenshot.
// Jalankan: npm run dev (terminal lain), lalu: node tests/smoke.mjs [url]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const url = process.argv[2] ?? 'http://localhost:5173/?q=rendah&speed=4';
const out = 'tests/shots';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
const step = async (name, fn) => { try { await fn(); console.log('✔', name); } catch (e) { errors.push(`${name}: ${e.message}`); console.log('✘', name, e.message); } };

await page.goto(url);
await page.waitForFunction(() => window.game?.mode === 'menu', null, { timeout: 90000 });
await shot('01-profiles');
const year = String(new Date().getFullYear() - 4);
await step('buat profil anak', async () => {
  await page.click('.pcard.add');
  await page.click(`.years button:text-is("${year}")`);
  await page.fill('input.text', 'Khanha');
  await page.click('button:has-text("Lanjut")');
  await page.waitForSelector('.creator');
  await page.waitForTimeout(1500);
  await shot('02-creator');
  await page.click('.tab:has-text("Rambut")');
  await page.click('.chip:has-text("Kuncir")');
  await page.click('.tab:has-text("Baju")');
  await page.waitForTimeout(800);
  await shot('03-creator-baju');
  await page.click('.creator footer .btn.big');
  await page.waitForFunction(() => window.game?.mode === 'play');
});
await step('pembuka bab 1 dan langkah bab', async () => {
  await page.waitForSelector('.chapter', { timeout: 15000 });
  await shot('04a-bab-pembuka');
  while (await page.$('.chapter')) { await page.click('.chapter .btn.big'); await page.waitForTimeout(300); }
  await page.waitForSelector('.hud-chapter .st.next');
  await page.evaluate(() => window.game.chapterEvent(window.game.activeProfile, 'act:mandi'));
  await page.waitForFunction(() => document.querySelectorAll('.hud-chapter .st.done').length === 1);
});
await page.waitForTimeout(2500);
await shot('04-town');
const state = await page.evaluate(() => ({
  drawCalls: window.renderer.info.render.calls,
  triangles: window.renderer.info.render.triangles,
  sims: window.game.sims.length,
  missions: window.game.activeProfile.daily.missions.map((m) => m.id),
  interactables: window.game.town.interactables.length,
}));
console.log(JSON.stringify(state));
await step('jalan ke kulkas lewat aksi', async () => {
  await page.evaluate(() => { const g = window.game; const it = g.town.interactables.find((x) => x.kind === 'fridge'); g.activeSim.enqueue(it, 'camilan'); });
  await page.waitForFunction(() => window.game.activeSim.state === 'acting', null, { timeout: 30000 });
  await shot('05-acting');
});
await step('menu pie muncul saat klik TV', async () => {
  await page.evaluate(() => {
    const g = window.game; const it = g.town.interactables.find((x) => x.kind === 'tv');
    const p = it.object.getWorldPosition(g.gfx.camera.position.clone());
    g.follow = false; g.controls.target.copy(p); g.gfx.camera.position.set(p.x, p.y + 9, p.z + 9); g.controls.update();
  });
  await page.waitForTimeout(1500);
  const pos = await page.evaluate(() => { const g = window.game; const it = g.town.interactables.find((x) => x.kind === 'tv'); const v = it.object.getWorldPosition(new (g.gfx.camera.position.constructor)()); v.y += 1; v.project(g.gfx.camera); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight }; });
  const top = await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return `${e.tagName}.${e.className}`; }, pos);
  if (!top.startsWith('CANVAS')) console.log('  (elemen di atas kanvas:', top, ')');
  await page.mouse.click(pos.x, pos.y);
  await page.waitForSelector('.pie .opt', { timeout: 8000 });
  await shot('06-pie');
  await page.click('.pie .opt');
});
await step('mini game sekolah (koin, hitung, pola)', async () => {
  await page.evaluate(() => window.game.startWork(window.game.activeProfile, ['hitung', 'pola', 'koinPas'], 'Sekolah TK'));
  await page.waitForSelector('.mg');
  await shot('07-minigame');
  for (let k = 0; k < 3; k++) {
    const ans = await page.evaluate(() => window.__lastQ ?? null);
    void ans;
    // jawab dengan memilih tombol yang benar via data soal
    await page.evaluate(() => {
      const mg = document.querySelector('.mg');
      const choices = [...mg.querySelectorAll('.choice')];
      const pay = [...mg.querySelectorAll('button')].find((b) => b.textContent.includes('Bayar'));
      if (choices.length) choices.forEach((c) => c.click());
      else if (pay) { const coin = mg.querySelector('.coinbtn'); const price = Number(mg.querySelector('.grp')?.textContent.match(/\d+/)?.[0] ?? 1); for (let i = 0; i < price; i++) coin.click(); pay.click(); }
    });
    await page.waitForTimeout(1600);
  }
  await shot('08-minigame-end');
  await page.click('.mg .btn.big').catch(() => {});
});
await step('toko', async () => {
  await page.evaluate(() => { const g = window.game; g.handleSpecial('shop', g.activeSim, g.town.interactables.find((x) => x.kind === 'shop')); });
  await page.waitForSelector('.shop');
  await shot('09-shop');
  await page.click('.shop .close-x');
});
await step('malam hari', async () => {
  await page.evaluate(() => { window.game.clock.minutes = 21 * 60; });
  await page.waitForTimeout(2500);
  await shot('10-night');
});
await step('hujan', async () => {
  await page.evaluate(() => { const g = window.game; g.clock.minutes = 10 * 60; g.save.family.weather = 'hujan'; g.gfx.setWeather('hujan'); });
  await page.waitForTimeout(2500);
  await shot('11-rain');
});
console.log(JSON.stringify({ errors }, null, 1));
await browser.close();
process.exit(errors.length ? 1 : 0);
