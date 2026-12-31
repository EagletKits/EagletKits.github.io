/**
 * Renders src/assets/kit3d/top.webp: the V3.6 kit from straight above, front to the right. The homepage
 * game and the wall lesson both drive this picture around.
 *
 * The picture is shown small, so the engraving is cut heavier here than on the 3D models and the lid gets
 * the burnt edge that a straight-down view can't see. The shapes are the models' own.
 *
 *   npx astro dev --port 4399      (in another terminal)
 *   node scripts/render-top.mjs [http://localhost:4399/]
 */
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:4399/';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
page.on('pageerror', (e) => console.log('page error:', e.message));

const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`render-top: "${from}" is no longer in the model`);
  return text.replace(from, to);
};
const patch = (file, edits) =>
  page.route(new RegExp(`/kit3d/${file}\\.js`), async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: edits.reduce((t, [a, b]) => swap(t, a, b), await res.text()) });
  });
await patch('hardware', [['c.lineWidth = 9;', 'c.lineWidth = 21;'], ['c.lineWidth = 2.4;', 'c.lineWidth = 6;']]);

await page.goto(base);
await page.locator('#kit-view').focus(); // loads the 3D
await page.waitForSelector('.hero.live');
await page.evaluate(() => {
  const k = window.eaglets.kit;
  k.show('v36', 0);
  k.goTo(0, true);
  k.yaw = -Math.PI / 2;
  k.pitch = 1.5707;
  k.item.shadow.visible = false;
  k.item.contacts.forEach((c) => (c.visible = false));
  k.wake();
});
await page.waitForTimeout(1200);
const url = await page.$eval('#kit-view', (c) => c.toDataURL('image/png'));
await browser.close();

const robot = await sharp(Buffer.from(url.split(',')[1], 'base64')).trim().toBuffer({ resolveWithObject: true });
console.log('rendered at', robot.info.width, 'x', robot.info.height);
const W = 720;
const { data, info } = await sharp(robot.data).resize({ width: W }).png().toBuffer({ resolveWithObject: true });

// Find the lid's outline from the picture: it spans the full width, between the tyres.
const raw = await sharp(data).ensureAlpha().raw().toBuffer();
const lidAt = (x, y) => { const i = (y * info.width + x) * 4; return raw[i + 3] > 200 && raw[i] > 190 && raw[i] > raw[i + 2] + 25; };
const span = (x) => { const ys = []; for (let y = 0; y < info.height; y++) if (lidAt(x, y)) ys.push(y); return [ys[0], ys.at(-1)]; };
const [top, bottom] = span(W / 2);
const [noseTop, noseBottom] = span(W - 3);
let clip = W - 3;
while (span(clip)[0] > top + 1) clip--;
const o = 3;
const edge = `M${o} ${top + o}H${clip}L${W - o} ${noseTop}V${noseBottom}L${clip} ${bottom - o}H${o}z`;
const burnt = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${info.width}" height="${info.height}"><path d="${edge}" fill="none" stroke="#5b3518" stroke-width="6" stroke-linejoin="round"/></svg>`);
const out = await sharp(data).composite([{ input: burnt }]).webp({ quality: 86, alphaQuality: 90 }).toFile(new URL('../src/assets/kit3d/top.webp', import.meta.url).pathname.replaceAll('%20', ' '));
console.log('wrote top.webp', out.width, 'x', out.height, out.size, 'bytes');
