#!/usr/bin/env node
/**
 * Checks the 3D robot sections on the built site.
 *
 *   npm run build && npm run preview      # in one terminal
 *   BASE_URL=http://localhost:4322 npm run check:kit
 *
 * Expected values come from the rules themselves (speed of sound, the 10 cm
 * stop rule, the light rule), worked out here instead of read from page.js.
 */
import { chromium, webkit } from 'playwright-core';
import { existsSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:4322';
const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_PATH || (existsSync(mac) ? mac : undefined);
// ENGINE=webkit runs the same checks in Safari's engine.
const safari = process.env.ENGINE === 'webkit';
const browser = safari ? await webkit.launch() : await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const results = [];
const check = (name, ok, detail = '') => results.push([Boolean(ok), name, detail]);

async function open(path, options = {}, init) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const log = { errors: [], stage: 0 };
  page.on('console', (m) => m.type() === 'error' && log.errors.push(m.text()));
  page.on('pageerror', (e) => log.errors.push(e.message));
  page.on('request', (r) => /\/stage\.[^/]*js/.test(r.url()) && log.stage++);
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  return { page, log, close: () => context.close() };
}
// A real mouse sends many small moves, so this does too.
const point = async (page, sel) => {
  await page.locator(sel).hover();
  const { x, y, width, height } = await page.locator(sel).boundingBox();
  await page.mouse.move(x + width / 2 + 20, y + height / 2, { steps: 5 });
};
const live = (page, sel) => page.waitForSelector(`${sel}.live`, { timeout: 20000 });
const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const still = (page, view) => page.waitForFunction((v) => { const k = window.eaglets[v]; return Math.abs(k.open - k.goal) < 0.001 && !k.drop; }, view, { timeout: 15000 });

async function hero() {
  const { page, log, close } = await open('/');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
  check('home: reading the whole page downloads no 3D code', log.stage === 0, `${log.stage} requests`);
  // Rest the cursor on a section with no robot, then scroll every robot under it.
  await page.evaluate(() => document.querySelector('.camp-facts').scrollIntoView({ block: 'center' }));
  await page.mouse.move(700, 450);
  for (const y of [0, 0.25, 0.5, 0.75, 1, 0]) {
    await page.evaluate((f) => scrollTo(0, f * document.body.scrollHeight), y);
    await page.waitForTimeout(250);
  }
  check('home: scrolling a robot under a still cursor downloads no 3D code', log.stage === 0, `${log.stage} requests`);
  await page.mouse.move(720, 500, { steps: 5 });
  await live(page, '.hero');
  check('home: pointing at the robot loads it once', log.stage === 1, `${log.stage} requests`);
  await page.click('.stops [data-open="1"]');
  await still(page, 'kit');
  const boxes = await page.evaluate(() => {
    const box = (e) => { const { left, right, top, bottom } = e.getBoundingClientRect(); return { left, right, top, bottom }; };
    return { labels: [...document.querySelectorAll('#labels button')].map(box), text: ['.pitch', '.panel', '.hero'].map((s) => box(document.querySelector(s))) };
  });
  const [pitch, panel, frame] = boxes.text;
  const clash = boxes.labels.flatMap((a, i) => [...boxes.labels.slice(i + 1), pitch, panel].map((b) => overlap(a, b)));
  check('home: taken apart, no label covers another label or the text', Math.max(...clash) === 0, `${Math.max(...clash)} px²`);
  check('home: every label stays inside the hero', boxes.labels.every((b) => b.left >= 0 && b.right <= frame.right && b.top >= frame.top && b.bottom <= frame.bottom));
  const said = [];
  for (const b of await page.$$('#labels button')) { await b.click(); said.push(await page.textContent('#say')); }
  check('home: each part has its own explanation', new Set(said).size === said.length, `${new Set(said).size} of ${said.length}`);
  check('home: no console or policy errors', log.errors.length === 0, log.errors[0]);
  await close();
}

async function library() {
  const { page, log, close } = await open('/kit/evolution/');
  await point(page, '#library');
  await live(page, '#case');
  const wrong = [];
  for (const id of await page.$$eval('.shelf input', (n) => n.map((i) => i.value))) {
    await page.click(`label[for=pick-${id}]`);
    await still(page, 'shelf');
    const at = await page.evaluate(() => ({ model: window.eaglets.shelf.id, card: [...document.querySelectorAll('#kits article:not([hidden])')].map((a) => a.dataset.kit).join() }));
    if (at.model !== id || at.card !== id) wrong.push(id);
    await page.click('#take');
    await still(page, 'shelf');
    const end = await page.evaluate(() => window.eaglets.shelf.open);
    if (Math.abs(end - 1) > 0.01) wrong.push(id + ' apart');
  }
  check('older kits: each one shows its own model and card, and comes apart', wrong.length === 0, wrong.join(', '));
  check('older kits: no console or policy errors', log.errors.length === 0, log.errors[0]);
  await close();
}

async function lesson() {
  const { page, log, close } = await open('/kit/how-it-works/');
  const read = await page.evaluate(() => {
    const wall = document.querySelector('#wall');
    const out = [];
    for (let cm = 2; cm <= 60; cm++) {
      wall.value = cm;
      wall.dispatchEvent(new Event('input'));
      out.push([cm, ...['#r-distance', '#r-echo', '#r-ask', '#r-motors'].map((s) => document.querySelector(s).textContent)]);
    }
    return out;
  });
  // Sound covers 34.3 cm in a millisecond, there and back.
  const bad = read.filter(([cm, dist, echo, ask, motors]) => parseFloat(dist) !== cm || Math.abs(parseFloat(echo.match(/[\d.]+/)[0]) - (2 * cm) / 34.3) > 0.0501 || !ask.includes(`${cm} less than 10`) || motors !== (cm < 10 ? 'Motors off' : 'Motors on'));
  check('lesson: all 59 wall positions give the right echo, question and motors', read.length === 59 && bad.length === 0, bad[0]?.join(' | '));
  await point(page, '#board-view');
  await live(page, '#bench');
  check('lesson: the board loads in 3D', log.stage === 1);
  check('lesson: “Write your own rule” reaches the game', (await page.getAttribute('.note a', 'href')).endsWith('/#challenge'));
  check('lesson: no console or policy errors', log.errors.length === 0, log.errors[0]);
  await close();
}

async function game() {
  const { page, log, close } = await open('/', { reducedMotion: 'reduce' });
  const wrong = [];
  for (const green of ['go', 'stop'])
    for (const red of ['go', 'stop']) {
      await page.selectOption('#green', green);
      await page.selectOption('#red', red);
      await page.click('#run');
      await page.waitForFunction(() => !document.querySelector('#run').disabled);
      const at = await page.evaluate(() => {
        const car = document.querySelector('#car').getBoundingClientRect();
        return { car: [car.left, car.right], line: document.querySelector('.line').getBoundingClientRect().left, start: document.querySelector('#road').getBoundingClientRect().left + 12, text: document.querySelector('#result').textContent };
      });
      const moved = at.car[0] - at.start > 1;
      const past = at.car[1] > at.line;
      const won = green === 'go' && red === 'stop';
      if (moved !== (green === 'go' || red === 'go') || past !== (green === 'go' && red === 'go') || /stopped at the line/.test(at.text) !== won) wrong.push(`${green}/${red}`);
    }
  check('game: all four programs leave the robot where the rules say', wrong.length === 0, wrong.join(', '));
  check('game: no console or policy errors', log.errors.length === 0, log.errors[0]);
  await close();
}

async function phone() {
  const { page, log, close } = await open('/', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: !safari });
  await page.tap('.stops [data-open="1"]');
  await live(page, '.hero');
  await still(page, 'kit');
  check('phone: tapping Apart loads the robot and takes it apart', (await page.evaluate(() => window.eaglets.kit.open)) > 0.99);
  await page.tap('#labels [data-part=motor]');
  check('phone: tapping a part explains it', /wheel/i.test(await page.textContent('#say')));
  check('phone: nothing wider than the screen', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 390);
  check('phone: no console or policy errors', log.errors.length === 0, log.errors[0]);
  await close();
}

async function without() {
  const flat = await open('/', {}, () => { HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply: (f, self, args) => (/webgl/.test(args[0]) ? null : Reflect.apply(f, self, args)) }); });
  await flat.page.click('.stops [data-open="1"]');
  await flat.page.waitForSelector('html.no-3d');
  check('no WebGL: the picture follows the buttons', await flat.page.isVisible('.poster[data-poster=apart]') && !(await flat.page.isVisible('.poster[data-poster=off]')));
  await flat.close();
  // Each selector must exist on the page, so a check can't pass by looking in the wrong place.
  const pages = {
    '/': { seen: ['h1', '.pitch .btn', '.hero .poster[data-poster=off]', '.camp-facts'], dead: ['.panel', '#run', '#labels'] },
    '/kit/evolution/': { seen: ['#kits article:first-child h3', '#kits article:last-child h3', '#kits article:last-child img'], dead: ['.shelf', '#take'] },
    '/kit/how-it-works/': { seen: ['h1', '.lesson .poster', '#rule-title, .lesson h2'], dead: ['.lab-lane'] },
  };
  for (const [path, { seen, dead }] of Object.entries(pages)) {
    const { page, close } = await open(path, { javaScriptEnabled: false });
    const at = async (s) => ((await page.locator(s).count()) ? page.locator(s).first().isVisible() : 'missing');
    const show = await Promise.all(seen.map(at));
    const hide = await Promise.all(dead.map(at));
    check(`no JavaScript, ${path}: words and pictures show, dead controls don't`, show.every((v) => v === true) && hide.every((v) => v === false), `${show} / ${hide}`);
    await close();
  }
}

const parts = { hero, library, lesson, game, phone, without };
await Promise.all(Object.entries(parts).map(([name, run]) => run().catch((e) => check(`${name}: finished`, false, e.message.split('\n')[0]))));
await browser.close();
for (const [ok, name, detail] of results) console.log(`  ${ok ? 'pass' : 'FAIL'}  ${name}${ok || !detail ? '' : ` (${detail})`}`);
const failed = results.filter(([ok]) => !ok).length;
console.log(`\n  ${results.length - failed} of ${results.length} passed.`);
process.exit(failed ? 1 : 0);
