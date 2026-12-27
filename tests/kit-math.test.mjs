// Each function in src/kit3d/motion.js is checked against maths it doesn't share code with: a differential
// equation, a closed form, a physical constant or an exhaustive table.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as M from '../src/kit3d/motion.js';

let seed = 20261226;
const rnd = (lo, hi) => ((seed = (seed * 48271) % 2147483647), lo + (seed / 2147483647) * (hi - lo));
const near = (a, b, e, msg) => assert(Math.abs(a - b) <= e, `${msg}: ${a} vs ${b}`);

test('spring solves x″ = −2ωx′ − ω²(x − target), checked by RK4', () => {
  for (let n = 0; n < 200; n++) {
    const [x0, v0, g, w, t] = [rnd(-2, 2), rnd(-6, 6), rnd(-2, 2), rnd(5, 20), rnd(0.005, 0.5)];
    let [x, v] = [x0, v0];
    const N = 2000, h = t / N, acc = (x, v) => -2 * w * v - w * w * (x - g);
    for (let i = 0; i < N; i++) {
      const a1 = acc(x, v), v2 = v + (h * a1) / 2, a2 = acc(x + (h * v) / 2, v2);
      const v3 = v + (h * a2) / 2, a3 = acc(x + (h * v2) / 2, v3), v4 = v + h * a3, a4 = acc(x + h * v3, v4);
      x += (h * (v + 2 * v2 + 2 * v3 + v4)) / 6;
      v += (h * (a1 + 2 * a2 + 2 * a3 + a4)) / 6;
    }
    const [ex, ev] = M.spring(x0, v0, g, w, t);
    near(ex, x, 1e-7, 'position'); near(ev, v, 1e-6, 'velocity');
  }
});
test('spring and glide give the same place however time is sliced', () => {
  for (let n = 0; n < 500; n++) {
    const [x, v, g, w, t, k] = [rnd(-2, 2), rnd(-6, 6), rnd(-2, 2), rnd(5, 20), rnd(0.01, 1), rnd(0.1, 0.9)];
    const s = M.spring(...M.spring(x, v, g, w, t * k), g, w, t * (1 - k)), whole = M.spring(x, v, g, w, t);
    near(s[0], whole[0], 1e-12, 'spring x'); near(s[1], whole[1], 1e-11, 'spring v');
    const a = M.glide(...M.glide(x, v, 0.32, t * k), 0.32, t * (1 - k)), b = M.glide(x, v, 0.32, t);
    near(a[0], b[0], 1e-12, 'glide x'); near(a[1], b[1], 1e-12, 'glide v');
  }
});
test('spring from rest never passes its target; peak speed is ωA/e at t = 1/ω', () => {
  for (let n = 0; n < 200; n++) {
    const [A, w] = [rnd(0.01, 2), rnd(5, 20)];
    let peak = 0;
    for (let i = 1; i <= 2000; i++) {
      const [x, v] = M.spring(A, 0, 0, w, i / 1000);
      assert(x >= 0, 'overshoot'); peak = Math.max(peak, -v);
    }
    const [, vp] = M.spring(A, 0, 0, w, 1 / w);
    near(-vp, (w * A) / Math.E, 1e-9, 'peak'); assert(peak <= (w * A) / Math.E + 1e-9);
  }
});
test('glide travels v·τ in total', () => near(M.glide(0, 5, 0.32, 60)[0], 1.6, 1e-12, 'distance'));
test('rubber is the identity inside, continuous at the edge, slope 0.55 there, and bounded', () => {
  for (let i = 0; i <= 100; i++) assert.equal(M.rubber(i / 100, 0, 1), i / 100);
  near((M.rubber(1 + 1e-7, 0, 1) - 1) / 1e-7, 0.55, 1e-5, 'slope');
  let last = 1;
  for (let x = 1.001; x < 50; x *= 1.05) { const y = M.rubber(x, 0, 1); assert(y > last && y < 1.35); near(M.rubber(1 - x, 0, 1), 1 - y, 1e-12, 'odd symmetry'); last = y; }
});
test('settle picks the nearest stop to the thrown position', () => {
  for (let i = 0; i <= 100; i++) for (let v = -6; v <= 6; v += 0.25) {
    const aim = Math.min(1, Math.max(0, i / 100 + v * 0.15)), got = M.settle(i / 100, v);
    const best = Math.min(...[0, 0.5, 1].map((s) => Math.abs(s - aim)));
    near(Math.abs(got - aim), best, 1e-12, 'distance'); assert([0, 0.5, 1].includes(got));
  }
});
test('a kit with no lid only stops shut or apart', () => {
  for (let i = 0; i <= 100; i++) assert.equal(M.settle(i / 100, 0, 0.15, [0, 1]), i > 50 ? 1 : 0);
});
test('label sides: columns never overflow, nothing flips inside the slack, few labels move', () => {
  for (let n = 0; n < 5000; n++) {
    const k = 1 + Math.floor(rnd(0, 10)), xs = Array.from({ length: k }, () => rnd(0, 1000)), cap = Math.ceil(k / 2) + Math.floor(rnd(0, 4));
    const first = M.sides(xs, 500, [], 60, cap), r = first.filter(Boolean).length;
    assert(r <= cap && k - r <= cap, 'overflow');
    const natural = xs.filter((x) => x > 500).length, moved = xs.filter((x, i) => x > 500 !== first[i]).length;
    assert.equal(moved, Math.max(0, natural - cap, k - natural - cap), 'moved more than it had to');
    const free = M.sides(xs, 500, [], 60), nudged = M.sides(xs.map((x) => x + rnd(-59, 59)), 500, free, 60);
    xs.forEach((x, i) => assert.equal(nudged[i], free[i], 'flicker'));
  }
});
// tests/Stack.lean proves this for every pair; here the shipped code meets a separate crossing test,
// which samples both paths as heights over x instead of intersecting segments.
test('leaders to parts below their labels never cross', () => {
  let tried = 0;
  for (let n = 0; n < 4000; n++) {
    const k = 2 + Math.floor(rnd(0, 5)), w = 150, items = Array.from({ length: k }, () => ({ x: rnd(700, 1100), y: rnd(330, 700), h: 44, w }));
    const top = M.tidy(items, 306, 6), l = top.map((t) => t + 22);
    if (items.some((p, i) => p.y < l[i] || p.x - 160 <= p.y - l[i])) continue;
    tried++;
    const f = (i, x) => Math.max(l[i], x + items[i].y - items[i].x);
    for (let i = 0; i < k; i++) for (let j = 0; j < i; j++) {
      const end = Math.min(items[i].x, items[j].x), s = Math.sign(l[i] - l[j]);
      for (let x = 160; x <= end; x += 5) assert((f(i, x) - f(j, x)) * s > -1e-9, 'crossed');
    }
  }
  assert(tried > 1000, 'only ' + tried);
});
test('clearance is the shortest distance to the path, checked by walking along it', () => {
  for (let n = 0; n < 500; n++) {
    const p = M.leader(rnd(0, 900), rnd(0, 900), rnd(0, 900), rnd(0, 900)), [x, y] = [rnd(0, 900), rnd(0, 900)];
    let d = Infinity, longest = 0;
    for (let i = 1; i < p.length; i++) { longest = Math.max(longest, Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); for (let k = 0; k <= 2000; k++) { const t = k / 2000; d = Math.min(d, Math.hypot(p[i - 1][0] + t * (p[i][0] - p[i - 1][0]) - x, p[i - 1][1] + t * (p[i][1] - p[i - 1][1]) - y)); } }
    const got = M.clearance(p, x, y);
    assert(got <= d + 1e-9 && d - got <= longest / 4000 + 1e-9, got + ' vs ' + d); // a sample is never more than half a step from the nearest point
  }
});
test('no leader skims a marker when one of the three orders avoids it', () => {
  // The hero at 1440 px as measured on 27 December, where the board's line ran through the battery's marker.
  const items = [[771, 545], [878, 443], [757, 440], [788, 691], [904, 634]].map(([x, y]) => ({ x: 1364 - x, y: y - 366, h: 44, w: 150 }));
  const top = M.tidy(items, 560, 6);
  items.forEach((k, i) => items.forEach((q, j) => { if (i !== j) assert(M.clearance(M.leader(k.w + 10, top[i] + 22, k.x, k.y), q.x, q.y) >= 12, i + ' skims ' + j); }));
});
// The KiCad project is not in this repository, so this one only runs on a computer that has it alongside.
const PCB = new URL('../../EagletsPCB-V6.2/EagletsPCB.kicad_pcb', import.meta.url);
test('the 3D board matches the KiCad layout to 0.05 mm', { skip: !existsSync(PCB) }, async () => {
  const src = readFileSync(new URL('../src/kit3d/board.js', import.meta.url), 'utf8'), pcb = readFileSync(PCB, 'utf8');
  // Centre of each connector's numbered pads, rotated into board space. KiCad turns clockwise on screen and starts at (100, 100).
  const centre = {};
  for (const f of pcb.split(/\n\s*\(footprint /).slice(1)) {
    const ref = f.match(/"Reference" "([^"]+)"/)?.[1], [, x, y, a = 0] = f.match(/\(at ([-\d.]+) ([-\d.]+)(?: ([-\d.]+))?\)/).map(Number), t = ((a || 0) * Math.PI) / 180;
    const pads = [...f.matchAll(/\(pad "(\d+)"[\s\S]*?\(at ([-\d.]+) ([-\d.]+)/g)].map((m) => [+m[2], +m[3]]);
    if (!pads.length) continue;
    const mid = [0, 1].map((k) => (Math.min(...pads.map((p) => p[k])) + Math.max(...pads.map((p) => p[k]))) / 2);
    centre[ref] = { x: x - 100 + mid[0] * Math.cos(t) + mid[1] * Math.sin(t), y: y - 100 - mid[0] * Math.sin(t) + mid[1] * Math.cos(t), n: pads.length };
  }
  let n = 0;
  for (const name of ['XH', 'FEMALE'])
    for (const [ref, [x, y, pins]] of Object.entries(Function('return ' + src.match(new RegExp(`const ${name} = (\\{.*?\\});`))[1])())) {
      const c = centre[ref]; near(x, c.x, 0.05, ref + ' x'); near(y, c.y, 0.05, ref + ' y'); assert.equal(pins, c.n, ref + ' pins'); n++;
    }
  assert.equal(n, 10);
});
test('lift finishes before spread starts, and together they cover the slider evenly', () => {
  for (let i = 0; i <= 1000; i++) { const o = i / 1000; near(M.lift(o) + M.spread(o), 2 * o, 1e-12, 'sum'); if (M.spread(o) > 0) assert.equal(M.lift(o), 1); }
});
// tests/Stack.lean proves these three for every input. This ties the proof to the shipped code.
test('stacked labels keep order, gap and bounds', () => {
  for (let n = 0; n < 5000; n++) {
    const gap = 6, items = Array.from({ length: 1 + Math.floor(rnd(0, 6)) }, () => ({ y: rnd(-200, 900), h: rnd(20, 50) }));
    const need = items.reduce((s, k) => s + k.h + gap, -gap), H = need + rnd(0, 400), top = M.stack(items, H, gap);
    const o = items.map((_, i) => i).sort((a, b) => items[a].y - items[b].y);
    assert(top[o[0]] >= -1e-9 && top[o.at(-1)] + items[o.at(-1)].h <= H + 1e-9, 'bounds');
    for (let i = 1; i < o.length; i++) assert(top[o[i]] - top[o[i - 1]] - items[o[i - 1]].h >= gap - 1e-9, 'gap');
  }
});
test('leaders end on their part, first leg level, second leg at 45°', () => {
  for (let n = 0; n < 5000; n++) {
    const [a, b, c, d] = [rnd(0, 1500), rnd(0, 900), rnd(0, 1500), rnd(0, 900)], p = M.leader(a, b, c, d);
    assert.deepEqual([p[0], p.at(-1)], [[a, b], [c, d]]);
    if (p.length === 3) { assert.equal(p[1][1], b); near(Math.abs(c - p[1][0]), Math.abs(d - b), 1e-9, 'rise = run'); assert((p[1][0] - a) * (c - a) >= 0, 'never doubles back'); }
    else assert(Math.abs(c - a) <= Math.abs(d - b));
  }
});
test('echo time is 2d / 343 m/s', () => { for (let cm = 2; cm <= 60; cm++) near(M.echoMs(cm), ((2 * cm) / 100 / 343) * 1000, 1e-12, cm + ' cm'); });
test('motors stop strictly below 10 cm', () => { for (let cm = 2; cm <= 60; cm++) assert.equal(M.motorsOn(cm), !(cm < 10)); });
test('challenge: all four programs, against a robot on a number line', () => {
  for (const g of [false, true]) for (const r of [false, true]) {
    const atLine = g ? 1 : 0, end = atLine + (r ? 1 : 0); // line at 1, one step per light
    const want = end > 1 ? 'passed' : end === 1 && !r ? 'won' : end === 0 ? 'stuck' : 'jumped';
    assert.equal(M.challenge(g, r), want);
  }
});
