// The earlier kits, rebuilt from the photographs in kit-and-engineering. Sizes come from the parts
// themselves (a wheel is 65 mm, a Pico 51 mm, a 9V battery 48.5 mm), read across each photo.
import * as T from 'three';
import { black, white, gold, silver, group, cyl, box, ring, texture, surface, mesh, batch } from './parts.js';
import * as h from './hardware.js';
import { rig } from './rig.js';

const C = { black: 0x1f2024, red: 0xd8322a, orange: 0xf08a1d, yellow: 0xf2c222, green: 0x2f9c62, teal: 0x1f9d92, blue: 0x2b5fd0, purple: 0x7b4fb5, brown: 0x8a5a3a, white: 0xf1efe8, grey: 0xb9b6b4 };
const RIBBON = [C.brown, C.red, C.orange, C.yellow, C.green, C.blue];
const clear = new T.MeshStandardMaterial({ color: 0xdfe9ee, transparent: true, opacity: 0.42, roughness: 0.15 });

// A loose jumper wire: up from one pin, over in an arc, down to another. sway pushes the arc sideways.
function jump(k, colour, a, b, height, sway = [0, 0], r = 0.75) {
  const A = a.slice(1), B = b.slice(1);
  const ha = k.groups[a[0]].home, hb = k.groups[b[0]].home;
  // The arc's middle belongs half to each end, so split it into two points either side of the middle.
  const p = A.map((v, i) => v + ha[i]), q = B.map((v, i) => v + hb[i]);
  // Under a lid, wires flatten out instead of passing through it.
  const top = Math.min(Math.max(p[1], q[1]) + height, k.ceiling ?? Infinity);
  const rise = (y0, part) => Math.min(y0 + height * part, top);
  const via = (t, home, y) => [p[0] + (q[0] - p[0]) * t + sway[0], y, p[2] + (q[2] - p[2]) * t + sway[1]].map((v, i) => v - home[i]);
  k.wire(colour, r, a, [a[0], A[0] + sway[0] * 0.15, rise(p[1], 0.45) - ha[1], A[2] + sway[1] * 0.15], [a[0], ...via(0.32, ha, top)], [b[0], ...via(0.7, hb, top - height * 0.12)], [b[0], B[0] + sway[0] * 0.1, rise(q[1], 0.4) - hb[1], B[2] + sway[1] * 0.1], b);
}
function drive(k, { x, y, z, dir, wheelX, motorOut = 16, wheelOut = 52 }) {
  for (const s of [-1, 1]) {
    h.motor(k.part('motor' + s, [s * x, y, z], { out: [s * motorOut, 0, 0] }), dir);
    h.wheel(k.part('wheel' + s, [s * wheelX, y, z], { out: [s * wheelOut, 0, 0], round: true }));
    k.guide(['motor' + s, s * 18, 0, 0], ['wheel' + s, -s * 13, 0, 0]);
  }
}
function skid(g, colour, z, ground) {
  cyl(g, colour, 0, ground / 2 + 1, z, 4.5, -ground - 2, 'y', 10);
  mesh(g, new T.SphereGeometry(5, 24, 16), silver, 0, ground + 5, z);
}
// Bare circuit board with a grid of plated holes.
function protoboard(g, w, l, colour, mark) {
  box(g, colour, 0, 0, 0, w, 1.6, l, 0.6);
  surface(g, texture(512, Math.round((512 * l) / w), (c, W, H) => {
    const k = W / w;
    c.fillStyle = '#' + colour.toString(16).padStart(6, '0');
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#9ba3b1';
    for (let x = 3; x < w - 2; x += 2.54) for (let y = 3; y < l - 2; y += 2.54) {
      c.beginPath();
      c.arc(x * k, y * k, 0.55 * k, 0, 7);
      c.fill();
    }
    if (mark) {
      c.save();
      c.translate(W - 3.4 * k, H * 0.4);
      c.rotate(Math.PI / 2);
      c.fillStyle = '#' + colour.toString(16).padStart(6, '0');
      c.fillRect(-14 * k, -2.4 * k, 28 * k, 4.8 * k);
      c.fillStyle = '#39465e';
      c.font = `700 ${3.4 * k}px Arial, sans-serif`;
      c.textAlign = 'center';
      c.fillText(mark, 0, 1.2 * k);
      c.restore();
    }
  }), 0, 0.83, 0, w - 0.8, l - 0.8);
}
function dip(g, x, y, z, l = 20) {
  box(g, 0x17191d, x, y + 3, z, 6.4, 3.4, l, 0.4);
  for (const s of [-1, 1]) for (let i = 0; i < Math.round(l / 2.54); i++) box(g, silver, x + s * 3.8, y + 1.6, z + (i - (Math.round(l / 2.54) - 1) / 2) * 2.54, 0.4, 3.2, 0.9);
}
function resistor(g, x, y, z) {
  cyl(g, 0x5fa3cf, x, y + 1.4, z, 1.1, 6, 'x', 16);
  cyl(g, silver, x, y + 1.4, z, 0.3, 11, 'x', 10);
  for (const [d, c] of [[-1.6, 0x8a4a22], [0, 0x1b1b1b], [1.6, 0xd8322a]]) cyl(g, c, x + d, y + 1.4, z, 1.14, 0.6, 'x', 16);
}
const deckOutline = (w, l, cut) => (cut ? [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2 - cut], [w / 2 - cut, l / 2], [-w / 2 + cut, l / 2], [-w / 2, l / 2 - cut]] : [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]]);
const seal = (k) => {
  for (const { node } of Object.values(k.groups)) batch(node);
  return k;
};

/* V1: a black printed plate, a breadboard and a small blue controller. */
export function v1(root) {
  const t = 6, y = t + 11.25, ground = y - 32.5;
  const k = rig(root, { ground, pivot: 16 });
  const base = k.part('base');
  const nose = [];
  for (let i = 0; i <= 12; i++) {
    const a = (Math.PI * i) / 12;
    nose.push([58 * Math.cos(a), 52 + 33 * Math.sin(a)]);
  }
  h.plate(base, [[-46, -110], [46, -110], [46, 6], [58, 24], ...nose, [-58, 24], [-46, 6]], t, { map: new T.Color(0x202125), edge: 0x18191c, w: 116, z0: -110, z1: 85 });
  // Faint print lines across the plate.
  surface(base, texture(256, 512, (c, W, H) => {
    c.strokeStyle = '#ffffff10';
    for (let i = 0; i < 90; i++) {
      c.beginPath();
      c.moveTo(0, i * 6);
      c.lineTo(W, i * 6 - 60);
      c.stroke();
    }
  }), 0, t + 0.05, -52, 91, 114);
  skid(base, 0x202125, -88, ground);
  for (const s of [-1, 1]) box(base, 0x202125, s * 61.2, y, 45 - 5, 3, 26, 38, 0.8);
  drive(k, { x: 50, y, z: 45, dir: -1, wheelX: 79 });
  for (const s of [-1, 1]) for (const z of [-8, -24]) {
    const m = k.groups['motor' + s].node;
    for (const [px, py, w, hh] of [[0, 12, 21, 1.1], [0, -11.6, 21, 1], [10, 0, 1, 24], [-10, 0, 1, 24]]) box(m, s < 0 && z < -10 ? 0x2f9c62 : 0xf2f0ea, px, py, z, w, hh, 2.6);
  }

  const eyes = k.part('eyes', [0, t + 13, 72], { out: [0, 6, 34] });
  h.sonar(eyes, 0x1f4fae, 'back');
  box(eyes, 0x1f68d8, 0, 12.4, -1, 54, 3, 12, 0.8);
  box(eyes, 0x1f68d8, 0, -11.6, -1, 54, 3, 12, 0.8);
  for (const s of [-1, 1]) box(eyes, 0x1f68d8, s * 25.5, 0, -1, 3, 27, 12, 0.8);
  for (const [x, w] of [[-23, 4], [0, 9.6], [23, 4]]) box(eyes, 0x1f68d8, x, 0, 3.6, w, 22, 2.4, 0.3);
  for (const s of [-1, 1]) for (const e of [-1, 1]) box(eyes, 0x1f68d8, s * 13, e * 9.7, 3.6, 22, 3, 2.4, 0.3);
  for (let i = 0; i < 4; i++) h.dupont(eyes, (i - 1.5) * 2.54, -8.2, -7, 1, '-z');

  const bread = k.part('bread', [0, t, -18], { out: [0, 34, 0] });
  h.breadboard(bread);
  h.nano(h.at(bread, 3, 11.6, 8));
  for (const [x, z] of [[-17, 24], [-17, 14], [19, -8], [19, -24], [-14, -20]]) h.dupont(bread, x, 9, z, 1, 'y');
  dip(bread, 0, 8.8, -28, 18);

  const back = k.part('back', [0, t, -96], { out: [0, 0, -42] });
  box(back, 0x202125, 0, 25, -7, 66, 50, 3, 0.8);
  box(back, 0x202125, 0, 25, 7, 66, 3, 14, 0.6);
  box(back, 0x202125, 0, 1.5, 4, 66, 3, 22, 0.6);
  for (const s of [-1, 1]) box(back, 0x202125, s * 31.5, 18, 2, 3, 36, 18, 0.6);
  const cell = h.at(back, 2, 27, 6);
  cell.quaternion.setFromAxisAngle(new T.Vector3(1, 1, 1).normalize(), (2 * Math.PI) / 3);
  h.nineVolt(cell, { body: 0xb87333, wrap: 0x1c1c20 });
  box(back, black, 2, 56, 6, 24, 4, 14, 1.4);

  const box1 = k.part('switch', [-52, t, -46], { out: [-34, 0, -8] });
  box(box1, 0xf0eee8, 0, 8, 0, 13, 15, 38, 1.4);
  for (const [z, c] of [[-9, 0x6a4ca8], [1, 0xe4c23a], [13, 0x7fb6d8]]) box(box1, c, 0.1, 8, z, 13.3, 15.3, 7, 1.4);
  box(box1, black, -8, 11, -6, 5, 8, 10, 0.6);
  box(box1, 0x33353b, -12, 13.4, -6, 6, 3, 3, 0.8);

  const E = (i) => ['eyes', (i - 1.5) * 2.54, -8.2, -21];
  [C.brown, C.teal, C.white, C.orange].forEach((c, i) => jump(k, c, E(i), ['bread', i < 2 ? -17 : 19, 23, i % 2 ? 14 : -8 - i * 5], 34 + i * 6, [i < 2 ? -4 : 20 + i * 5, 0]));
  jump(k, C.teal, ['bread', 12, 10, -10], ['motor1', -4, 8, -48], 46, [26, 0]);
  jump(k, C.yellow, ['bread', 8, 10, -26], ['motor1', 4, 6, -48], 54, [30, -6]);
  jump(k, C.green, ['bread', -8, 10, -30], ['bread', 19, 23, -24], 44, [10, -6]);
  jump(k, C.red, ['back', -3, 57, 7], ['bread', -20, 10, -34], 10, [-20, 6]);
  jump(k, C.black, ['back', 6, 57, 7], ['switch', 0, 16, -14], 16, [-34, -4]);
  jump(k, C.grey, ['bread', -17, 23, 24], ['bread', 14, 10, -20], 22, [4, 0]);
  jump(k, C.orange, ['bread', -20, 10, -20], ['bread', 14, 10, -14], 14, [0, -4]);
  jump(k, C.black, ['switch', 4, 16, 6], ['bread', -14, 23, -20], 14);
  jump(k, C.red, ['bread', 21, 10, -30], ['bread', 21, 10, 18], 20, [12, 0]);
  jump(k, C.purple, ['motor-1', 4, 6, -48], ['bread', -20, 10, 8], 14);
  jump(k, C.grey, ['motor-1', -4, 6, -48], ['bread', -14, 10, 0], 18);
  k.guide(['base', 0, t + 13, 60], ['eyes', 0, 0, -4]);
  k.anchor('eyes', 'eyes', 13, 0, 12);
  k.anchor('brain', 'bread', 3, 14, 6);
  k.anchor('bread', 'bread', -20, 9, 36);
  k.anchor('battery', 'back', 2, 40, 15);
  k.anchor('switch', 'switch', -8, 14, -6);
  k.anchor('motor', 'motor1', 0, 11, 8);
  return seal(k);
}

/* V2: a pine board with glued corner posts, the first Eaglets circuit board and a Pico. */
export function v2(root) {
  const t = 7, y = t + 11.25, ground = y - 32.5, W = 126, L = 204;
  const k = rig(root, { ground, pivot: 22 });
  const base = k.part('base');
  h.plate(base, deckOutline(W, L), t, {
    w: W, z0: -L / 2, z1: L / 2, edge: 0xb98a55,
    map: h.birch(1000, 1619, { base: '#ecd2a0', light: '#fff0cc38', dark: '#b8702830', seed: 7, paint(c, w, hh, rand) {
      // Broad orange bands, like the grain in the photo.
      for (const [x, wide, a] of [[60, 90, 0.35], [250, 60, 0.22], [430, 30, 0.35], [620, 110, 0.3], [900, 100, 0.4]]) {
        c.strokeStyle = `rgba(206,128,58,${a})`;
        c.lineWidth = wide;
        c.beginPath();
        c.moveTo(x, -40);
        c.bezierCurveTo(x + 40, hh * 0.3, x - 50, hh * 0.6, x + 30, hh + 40);
        c.stroke();
      }
      c.fillStyle = '#24170e';
      for (const [x, z] of [[340, 340], [660, 340]]) {
        c.beginPath();
        c.arc(x, z, 13, 0, 7);
        c.fill();
      }
      for (const x of [408, 428, 572, 592]) c.fillRect(x, 170, 12, 16);
    } }),
  });
  skid(base, 0x1f2024, 88, ground);
  for (const [x, z] of [[-55, -94], [55, -94], [-55, 92], [55, 92]]) {
    const p = h.at(base, x, t, z);
    p.rotation.set(Math.sign(z) * 0.05, 0, -Math.sign(x) * 0.06);
    box(p, 0x232329, 0, 23, 0, 8.6, 46, 8.6, 1);
    cyl(p, 0x232329, 0, 49, 0, 3.6, 7, 'y', 12);
    h.blobOfGlue(base, x + 1, t + 1, z + 2, 11);
  }
  drive(k, { x: 53, y, z: -65, dir: 1, wheelX: 84 });
  for (const s of [-1, 1]) box(k.groups['motor' + s].node, clear, 0, 0, 39, 23, 21, 4, 1);

  const board = k.part('board', [-5.5, t + 6, 9.5], { out: [0, 40, 0] });
  protoboard(board, 45, 62, 0xc9d3e4, 'EAGLETS');
  h.pico(h.at(board, 3, 5.2, -3));
  dip(board, -15, 0.8, -15, 20);
  for (let i = 0; i < 5; i++) resistor(board, -14.5, 0.8, 6 + i * 3.4);
  for (const [x, z] of [[-19, 4], [-19, 24], [-10, 26]]) h.dupont(board, x, 0.8, z, 1, 'y');

  const nine = k.part('nine', [42, t + 9, 3], { out: [48, 0, 8] });
  h.nineVolt(nine, { body: 0xc9ced8, wrap: 0xe4572a, end: 1, mark: '' });
  box(nine, 0xe4572a, 3, 0, 0, 40, 18.2, 27.4, 1.2);
  box(nine, black, 31, 0, 0, 5, 12, 22, 1.4);
  const rock = k.part('rocker', [62, t + 8, 42], { out: [44, 0, 18] });
  h.rocker(rock);
  const step = k.part('buck', [32, t + 3, 64], { out: [34, 0, 44] });
  h.buck(step);
  const eyes = k.part('eyes', [0, t + 13, 97], { out: [-14, 0, 38] });
  h.sonar(eyes, 0x1c3f86, 'back');
  for (let i = 0; i < 4; i++) h.dupont(eyes, (i - 1.5) * 2.54, -8.2, -7, 1, '-z');

  const E = (i) => ['eyes', (i - 1.5) * 2.54, -8.2, -21];
  jump(k, C.green, E(0), ['board', 14, 7, 8], 30, [-22, 0]);
  jump(k, C.brown, E(1), ['board', -10, 15, 26], 18, [-14, 0]);
  jump(k, C.yellow, E(2), ['board', 14, 7, 14], 24, [14, 0]);
  jump(k, C.blue, E(3), ['board', -19, 15, 4], 32, [-42, 10], 0.9);
  jump(k, C.white, ['motor-1', -3, 6, 48], ['board', -19, 15, 24], 26, [-6, 0]);
  jump(k, C.purple, ['motor-1', 4, 6, 48], ['board', -15, 5, -18], 34, [6, -18]);
  jump(k, C.white, ['motor-1', 6, 4, 48], ['board', -12, 5, -26], 24, [4, -8]);
  jump(k, C.red, ['motor1', -4, 8, 48], ['board', 15, 2, -26], 40, [-2, -16]);
  jump(k, C.green, ['motor1', 2, 8, 48], ['board', 16, 2, -14], 32, [4, 4]);
  jump(k, C.orange, ['buck', -18, 2, 7], ['board', 17, 2, -20], 42, [10, 0]);
  jump(k, C.red, ['nine', 34, 0, 5], ['rocker', -18, 0, -4], 12, [12, 0], 1);
  jump(k, C.black, ['nine', 34, 0, -5], ['buck', 18, 2, -7], 18, [14, 0], 1);
  k.wire(C.red, 1.5, ['rocker', -18, 0, 4], ['base', 30, t + 5, 38], ['base', -30, t + 8, 44], ['base', -46, t + 9, 62], ['base', -26, t + 7, 86], ['buck', -26, 5, 14], ['buck', -18, 2, 8]);
  k.wire(C.black, 1.5, ['rocker', -18, 0, -4], ['base', 26, t + 10, 34], ['base', -26, t + 12, 40], ['base', -44, t + 12, 56], ['base', -30, t + 3, 82]);
  jump(k, C.black, ['buck', -18, 2, -8], ['board', -19, 2, 16], 26, [-14, 0], 1);
  k.anchor('brain', 'board', 3, 7, -2);
  k.anchor('eyes', 'eyes', 13, 0, 12);
  k.anchor('battery', 'nine', 2, 9, 6);
  k.anchor('switch', 'rocker', 1, 7, 0);
  k.anchor('power', 'buck', 6, 8, 4);
  k.anchor('motor', 'motor1', 0, 11, 4);
  return seal(k);
}

/* V3.2 and V3.6 share a laser-cut birch deck. */
const D = { w: 126, l: 204, cut: 14, t: 4 };
const POSTS = [[-52.5, -88], [52.5, -88], [-49, 82], [49, 82]];
function birchDeck(base, seed, paint) {
  h.plate(base, deckOutline(D.w, D.l, D.cut), D.t, { w: D.w, z0: -D.l / 2, z1: D.l / 2, map: h.birch(1000, 1619, { seed, paint }) });
}
const eyeBracket = (g, colour) => {
  box(g, colour, 0, -8, -1, 30, 5, 9, 0.8);
  for (const s of [-1, 1]) box(g, colour, s * 14, 1, -1, 3, 20, 7, 0.6);
};

export function v32(root) {
  const { t } = D, y = t + 11.25, ground = y - 32.5;
  const k = rig(root, { ground, pivot: 20 });
  const base = k.part('base');
  birchDeck(base, 41, (c, w, hh) => h.chick(c, w / 2, hh * 0.56, 0.86));
  skid(base, 0xf5cf2a, 84, ground);
  POSTS.forEach(([x, z], i) => {
    const p = h.at(base, x, t, z);
    h.post(p, 0, 0, i === 2 ? 0x2450a8 : 0xf0cf3a, 40, 8, 5);
    h.blobOfGlue(base, x, t + 0.6, z, 9);
  });
  drive(k, { x: 51, y, z: -66, dir: 1, wheelX: 82 });
  for (const s of [-1, 1]) box(k.groups['motor' + s].node, clear, 0, 0, 40, 23, 22, 9, 1);

  const board = k.part('board', [0, t + 6, -26], { out: [0, 40, 0] });
  protoboard(board, 62, 84, 0xf1f3f6);
  h.pico(h.at(board, 4, 8.4, -10));
  for (const s of [-1, 1]) box(board, black, 4 + s * 8.89, 4.6, -10, 2.5, 5.4, 50.8);
  for (let i = 0; i < 9; i++) h.dupont(board, -12, 0.8, -26 + i * 5, 1, 'y');
  for (let i = 0; i < 8; i++) h.dupont(board, -4 + i * 2.6, 0.8, 27, 1, 'y');
  for (let i = 0; i < 5; i++) h.dupont(board, 23, 0.8, -18 + i * 6, 1, 'y');

  const nine = k.part('nine', [34, t + 11, 44], { out: [54, 0, 10] });
  box(nine, 0x6f88a3, 0, -8.6, 0, 52, 3, 31, 0.8);
  for (const s of [-1, 1]) {
    box(nine, 0x6f88a3, 0, -3, s * 15, 52, 12, 2, 0.6);
    box(nine, 0x6f88a3, s * 26.4, -3, 0, 2, 12, 31, 0.6);
  }
  h.nineVolt(h.at(nine, 0, 2, 0), { body: 0xc3cad8, wrap: 0x27408f, end: -1 });
  const rock = k.part('rocker', [-63, t + 8, 40], { out: [-32, 0, 14] });
  h.rocker(h.at(rock, 0, 0, 0, Math.PI));
  const lamp = k.part('led', [-60, t + 5, 20], { out: [-34, 0, 0] });
  h.led(h.at(lamp, 0, 0, 0, Math.PI), 0x18a56a);
  const front = k.part('front', [0, t + 12, 96], { out: [0, 0, 36] });
  eyeBracket(front, 0x2352b4);
  box(front, 0x5b4632, 0, 2, 0, 25.4, 17.8, 1.6, 0.2);
  box(front, 0x16191d, 0, 3, 1.3, 4, 3, 1.2, 0.2);
  for (const x of [-9, 9]) ring(front, gold, x, 7, 0.9, 1.7, 0.4, 'z');
  for (let i = 0; i < 6; i++) h.dupont(front, (i - 2.5) * 2.54, -3, -2, 1, '-z');
  const eyes = k.part('eyes', [0, t + 14, -98], { out: [0, 4, -40] });
  h.sonar(h.at(eyes, 0, 0, 0, Math.PI), 0x1d1f25, 'back');
  const pane = box(eyes, clear, 0, 1, 2.4, 60, 30, 1.6, 0.4);
  pane.castShadow = false;
  box(eyes, clear, 0, -13, 8, 60, 1.6, 12, 0.4).castShadow = false;

  RIBBON.forEach((c, i) => {
    const d = (i - 2.5) * 1.7;
    k.wire(c, 0.8, ['front', (i - 2.5) * 2.54, -3, -16], ['front', d, 8 + i * 0.5, -34], ['base', -6 + d, 44 + i, 34], ['board', -8, 46 + i * 0.6, 26 + d], ['board', -10, 40, -4 + d], ['board', -12, 15, -26 + i * 5]);
  });
  const E = (i) => ['eyes', (1.5 - i) * 2.54, -8.2, 6];
  [C.purple, C.white, C.brown, C.grey].forEach((c, i) => jump(k, c, E(i), ['board', -12, 15, 4 + i * 5], 28 + i * 3, [-16 - i * 5, 0]));
  jump(k, C.teal, ['board', -4, 15, 27], ['board', -24, 2, -34], 34, [-18, 0]);
  jump(k, C.purple, ['motor1', -4, 6, 48], ['board', 23, 15, -12], 40, [4, 0]);
  jump(k, C.grey, ['motor1', 4, 6, 48], ['board', 23, 15, -6], 30, [8, 0]);
  jump(k, C.white, ['motor1', 0, 8, 48], ['nine', -20, 12, -14], 44, [10, 0]);
  jump(k, C.orange, ['motor1', 6, 6, 48], ['nine', 20, 10, 12], 50, [8, 0]);
  jump(k, C.orange, ['motor-1', 4, 6, 48], ['board', 6, 15, 27], 20, [-6, 10]);
  jump(k, C.yellow, ['motor-1', -4, 6, 48], ['board', 4, 15, 27], 28, [-14, 12]);
  jump(k, C.red, ['nine', -30, 4, 6], ['rocker', 18, 0, 4], 30, [0, 8]);
  jump(k, C.black, ['nine', -30, 4, -6], ['board', 14, 15, 27], 24);
  jump(k, C.white, ['led', 9, 0, 1.3], ['board', -4, 15, 27], 24, [0, 6]);
  jump(k, C.black, ['led', 9, 0, -1.3], ['board', -1.4, 15, 27], 18);
  jump(k, C.red, ['rocker', 18, 0, -4], ['board', 9, 15, 27], 26);
  jump(k, C.yellow, ['base', -20, t + 2, 72], ['board', 1, 15, 27], 26, [-8, 0]);
  jump(k, C.purple, ['base', -16, t + 2, 68], ['board', 3.8, 15, 27], 32, [-12, 0]);
  k.anchor('brain', 'board', 4, 11, -16);
  k.anchor('front', 'front', 0, 4, 1);
  k.anchor('eyes', 'eyes', 12, 11, 0);
  k.anchor('battery', 'nine', 4, 11, 4);
  k.anchor('switch', 'rocker', 0, 8, 0);
  k.anchor('light', 'led', -5, 3, 0);
  k.anchor('motor', 'motor1', 0, 11, 4);
  return seal(k);
}

export function v36(root) {
  const { t } = D, y = t + 11.25, ground = y - 32.5, pink = 0xf19aa8;
  const k = rig(root, { lid: true, ground, pivot: 26 });
  const base = k.part('base');
  birchDeck(base, 17, (c) => {
    c.strokeStyle = '#8a5a2ca0';
    c.lineWidth = 4;
    // Outlines burnt into the deck show where each part goes.
    for (const [x, z, w, l] of [[0, 90, 46, 14], [-34, 26, 54, 34], [-51, -46, 26, 76], [51, -46, 26, 76]]) c.strokeRect((x - w / 2 + 63) * (1000 / 126), (z - l / 2 + 102) * (1000 / 126), w * (1000 / 126), l * (1000 / 126));
  });
  skid(base, pink, 86, ground);
  for (const [x, z] of POSTS) h.post(h.at(base, x, t, z), 0, 0, pink, 44, 8, 5.6);
  const lid = k.part('lid', [0, t + 44, 0], { up: [0, 104, 0], out: [0, 20, 0] });
  k.lidPlate = h.plate(lid, deckOutline(D.w, D.l, D.cut), D.t, { holes: POSTS, hole: 8.6, w: D.w, z0: -D.l / 2, z1: D.l / 2, map: h.birch(1000, 1619, { seed: 23, paint: (c, w, hh) => h.chick(c, w / 2, hh * 0.5, 1.06) }) });
  for (const [x, z] of POSTS) k.guide(['base', x, t + 51, z], ['lid', x, 0, z]);
  k.ceiling = t + 40;
  drive(k, { x: 51, y, z: -66, dir: 1, wheelX: 82 });

  const board = k.part('board', [3, t + 6, -30], { out: [0, 26, 0] });
  protoboard(board, 52, 78, 0xeef0f5);
  h.pico(h.at(board, 0, 5.4, -14));
  for (let i = 0; i < 8; i++) h.dupont(board, -17 + i * 2.6, 0.8, 20, 1, 'y');
  for (let i = 0; i < 6; i++) h.dupont(board, 6 + i * 2.6, 0.8, 26, 1, 'y');
  for (let i = 0; i < 4; i++) resistor(board, -18, 0.8, -4 + i * 4);
  dip(board, 19, 0.8, 6, 20);

  const nine = k.part('nine', [-33, t + 9, 26], { out: [-54, 0, 6] });
  h.nineVolt(nine, { body: 0xc3cad8, wrap: 0x2c4fa0, end: -1 });
  const rock = k.part('rocker', [-60, t + 8, 52], { out: [-32, 0, 26] });
  h.rocker(h.at(rock, 0, 0, 0, Math.PI));
  const lamp = k.part('led', [60, t + 5, 46], { out: [36, 0, 8] });
  h.led(lamp, 0x24b36b);
  const front = k.part('front', [0, t + 11, 92], { out: [0, 0, 36] });
  eyeBracket(front, 0x2a5cc4);
  h.stemma(h.at(front, 0, 2, 0, 0, Math.PI / 2 - 0.25), 'APDS-9960', true);
  for (let i = 0; i < 6; i++) h.dupont(front, (i - 2.5) * 2.54, -2, -3, 1, '-z');
  for (const [x, z] of [[-22, 70], [18, 68], [30, 60], [26, 74]]) {
    h.dupont(base, x, t, z, 1, 'y');
    h.blobOfGlue(base, x, t + 0.4, z, 5);
  }

  RIBBON.forEach((c, i) => {
    const d = (i - 2.5) * 1.7;
    k.wire(c, 0.8, ['front', (i - 2.5) * 2.54, -2, -17], ['front', d, 8, -28], ['base', 14 + d, 34 + i, 40], ['board', 16 + d, 32 + i * 0.7, 20], ['board', 4 + d, 30 + i, 8], ['board', -17 + i * 2.6, 15, 20]);
  });
  jump(k, C.green, ['motor-1', 4, 6, 48], ['board', -18, 2, -26], 30, [-4, 0]);
  jump(k, C.black, ['motor-1', -4, 6, 48], ['board', -20, 2, -14], 22, [-6, 0]);
  jump(k, C.red, ['motor1', -4, 6, 48], ['board', 19, 6, -2], 30, [6, -10]);
  jump(k, C.blue, ['motor1', 4, 6, 48], ['board', 19, 6, 10], 36, [2, -14]);
  jump(k, C.red, ['nine', -30, 0, 5], ['rocker', 18, 0, 4], 18, [8, 0]);
  jump(k, C.black, ['nine', -30, 0, -5], ['board', -20, 2, 12], 20, [0, -8]);
  jump(k, C.black, ['rocker', 18, 0, -4], ['board', 6, 15, 26], 24);
  jump(k, C.green, ['led', -9, 0, 1.3], ['board', 11.2, 15, 26], 22, [0, 6]);
  jump(k, C.brown, ['led', -9, 0, -1.3], ['board', 13.8, 15, 26], 16);
  jump(k, C.orange, ['base', -22, t + 14, 70], ['board', 16.4, 15, 26], 14, [6, 10]);
  jump(k, C.red, ['base', 18, t + 14, 68], ['board', 19, 15, 26], 16);
  jump(k, C.blue, ['base', 26, t + 14, 74], ['base', 30, t + 14, 60], 12, [10, 0]);
  k.anchor('lid', 'lid', -34, D.t, 78);
  k.anchor('brain', 'board', 0, 8, -16);
  k.anchor('front', 'front', 0, 4, 1);
  k.anchor('battery', 'nine', 4, 9, 4);
  k.anchor('switch', 'rocker', 0, 8, 0);
  k.anchor('light', 'led', 5, 3, 0);
  k.anchor('motor', 'motor1', 0, 11, 4);
  return seal(k);
}
