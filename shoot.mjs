// Ramen Rush screenshot + playtest driver. Serves repo/game/, takes the four
// staged shots at 1280x720, then playtests the live game for console errors.
// Usage: node shoot.mjs [shots|playtest|all]
import puppeteer from 'puppeteer';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = here;
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const mode = process.argv[2] || 'all';
const PORT = 8124;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: repo, stdio: 'pipe' });
await sleep(1200);

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

if (mode === 'shots' || mode === 'all') {
  for (const shot of shots) {
    await page.goto(`http://localhost:${PORT}/${shot.query}`, { waitUntil: 'networkidle0' });
    // Headless SwiftShader renders ~1 frame a second: wait for real frames.
    await sleep(3000);
    const info = await page.evaluate(() => window.__ramenShot);
    await page.screenshot({ path: join(repo, 'screenshots', shot.name), type: 'jpeg', quality: 85 });
    console.log(shot.name, JSON.stringify(info));
  }
}

if (mode === 'playtest' || mode === 'all') {
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle0' });
  await sleep(1500);
  const state = () => page.evaluate(() => {
    const w = window.__ramen.world;
    return { started: w.state, score: Math.floor(w.score), lives: w.lives, wave: w.wave, served: w.served, items: w.items.length, screen: window.__ramen.screen };
  });
  console.log('title:', JSON.stringify(await state()));
  await page.keyboard.press('Space');
  await sleep(3000);
  console.log('after Space (start):', JSON.stringify(await state()));
  // Mechanics, driven deterministically through the live world: feed the
  // bowl the ticket's three ingredients and watch a serve happen.
  const mechanics = await page.evaluate(() => {
    const w = window.__ramen.world;
    const log = [];
    const bowlCenter = () => w.bowlX + 95;
    // Drop one ingredient above the bowl and step until it is caught.
    const drop = (kind, radius) => {
      w.items.push({ kind, x: bowlCenter(), y: 560, radius, speed: 200, spin: 0, angle: 0, caught: false });
      for (let i = 0; i < 120; i += 1) {
        const last = w.items[w.items.length - 1];
        if (last.caught) break;
        w.step(1 / 60, 0);
      }
    };
    for (const kind of [...w.ticket.kinds]) {
      drop(kind, 28);
      log.push({ kind, progress: w.ticket.progress, score: Math.floor(w.score), served: w.served });
    }
    // One bad ingredient straight into the bowl.
    drop('bone', 30);
    log.push({ spoil: true, lives: w.lives, combo: w.combo, progress: w.ticket.progress });
    // Golden egg arms the triple.
    drop('golden', 32);
    log.push({ goldenArmed: w.goldenArmed });
    return log;
  });
  console.log('mechanics:', JSON.stringify(mechanics));
  console.log('after mechanics:', JSON.stringify(await state()));
  // Force three spoils to reach game over and check the restart.
  await page.evaluate(() => {
    const w = window.__ramen.world;
    for (let i = 0; i < 3; i += 1) w.spoilBowl();
  });
  await sleep(2500);
  console.log('after 3 spoils:', JSON.stringify(await state()));
  await page.keyboard.press('KeyR');
  await sleep(3000);
  console.log('after R (restart):', JSON.stringify(await state()));
  console.log('console errors:', JSON.stringify(errors));
}

await browser.close();
server.kill();
console.log('DONE errors=', JSON.stringify(errors));
