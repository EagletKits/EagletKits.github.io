import * as T from 'three';
import { black, white, gold, silver, group, cyl, box, ring, texture, surface, batch } from './parts.js';
import top from './v62/board-top.webp?url';

// The board's own production artwork, drawn from its Gerber files by tools/board-art.mjs.
let art;
const loaded = new Promise((done) => {
  art = new T.TextureLoader().load(top, done, undefined, done);
});
art.colorSpace = T.SRGBColorSpace;
art.anisotropy = 8;
export const artwork = loaded;
// Where each part sits, in millimetres from the board's front left corner. From EagletsPCB.kicad_pcb.
export const XH = { J7: [13.5, 4.5, 3], J1: [38.1, 4.5, 4], J8: [62.5, 4.5, 3], J11: [5.4, 63.5, 3, 'z'], BT1: [41.25, 74, 2], SW1: [50.25, 74, 2], J10: [48.5, 64, 3] };
export const QT = { J5: [14, 15], J6: [60, 70] };
export const FEMALE = { J12: [9.85, 42, 6], M1: [6.27, 84, 2], M2: [68.27, 87.5, 2] };

function socket(g, x, z, n, dark = false) {
  const w = n * 2.5 + 2.3,
    m = dark ? black : white,
    h = dark ? 6 : 7;
  box(g, m, x, 1.9, z, w, 2.6, 5.8, 0.3);
  for (const s of [-1, 1]) {
    box(g, m, x + s * (w / 2 - 0.4), h / 2 + 0.9, z, 0.8, h, 5.8, 0.15);
    box(g, m, x, h / 2 + 0.9, z + s * 2.52, w, h, 0.76, 0.14);
  }
  if (!dark) box(g, white, x, 5, z + 3.2, w * 0.55, 1.8, 1, 0.22);
  for (let j = 0; j < n; j++) {
    const p = x + (j - (n - 1) / 2) * 2.5;
    box(g, dark ? 0x43454d : gold, p, 4.6, z, 0.61, 4.8, 0.61);
    if (dark) box(g, black, p - 1.18, 4.5, z, 0.73, 4, 5);
  }
}
function chip(g, x, y, z, w, d, n) {
  box(g, 0x14212a, x, y, z, w, 1.4, d, 0.28);
  cyl(g, 0x828686, x - w * 0.33, y + 0.71, z - d * 0.32, 0.32, 0.08);
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++)
      box(g, silver, x + s * (w / 2 + 0.32), y - 0.38, z + ((i - (n - 1) / 2) * d) / n, 1, 0.46, 0.34);
}
export function pcb(parent) {
  const board = group(parent);
  const g = group(board, -38.1, 0, -50);
  box(g, 0x08534a, 38.1, 0, 50, 76.2, 1.58, 100, 0.7);
  surface(g, art, 38.1, 0.81, 50, 76.2, 100);
  for (const x of [4, 72.2])
    for (const z of [4, 96]) {
      cyl(g, gold, x, 0.85, z, 2.82, 0.12);
      cyl(g, black, x, 1, z, 1.68, 0.24);
      ring(g, silver, x, 1, z, 1.74, 0.17);
    }
  for (const [x, z, n, run] of Object.values(XH)) {
    const s = group(g, x, 0, z);
    if (run) s.rotation.y = Math.PI / 2;
    socket(s, 0, 0, n);
  }
  for (const [x, z, n] of Object.values(FEMALE)) socket(g, x, z, n, true);
  // Right-angle socket for the sound sensor: its mouth opens over the board's right edge.
  box(g, black, 71.6, 4, 19, 8.5, 2.8, 9, 0.25);
  for (let i = 0; i < 3; i++) {
    box(g, 0x43454d, 75.9, 4, 19 + (i - 1) * 2.54, 0.1, 1.3, 1.3);
    box(g, silver, 66.6, 2.4, 19 + (i - 1) * 2.54, 2, 3.4, 0.6);
  }
  for (const [x, z] of Object.values(QT)) {
    box(g, 0xf0e9d8, x, 2.3, z, 6.2, 3, 4.6, 0.4);
    box(g, 0xb9ae95, x, 2.4, z - 2.35, 4.6, 1.6, 0.2);
  }
  for (const [x, z] of [[63.25, 80], [71, 62.75]]) {
    cyl(g, 0x234480, x, 5.6, z, 3.2, 9.6);
    cyl(g, silver, x, 10.48, z, 2.76, 0.25);
    for (const a of [0, Math.PI / 2]) box(g, black, x, 10.62, z, 4, 0.06, 0.14).rotation.y = a;
    box(g, 0xd6dbe6, x + 2.6, 5.6, z, 1.3, 8.6, 1.8);
  }
  // Two through-hole diodes and one flat one.
  for (const [x, z, r, l] of [[43.35, 85, 2.6, 8.9], [45.1, 19, 1.4, 5]]) {
    cyl(g, silver, x, r + 0.7, z, 0.5, r > 2 ? 12.7 : 10.2, 'x');
    for (const s of [-1, 1]) cyl(g, silver, x + s * (r > 2 ? 6.1 : 4.85), (r + 0.7) / 2 + 0.4, z, 0.5, r + 0.7);
    cyl(g, black, x, r + 0.7, z, r, l, 'x');
    cyl(g, silver, x - l * 0.34, r + 0.7, z, r + 0.04, 1.1, 'x');
  }
  box(g, black, 49, 2, 35, 4.4, 2.2, 2.7, 0.2);
  for (const s of [-1, 1]) box(g, silver, 49 + s * 2.4, 1.1, 35, 0.9, 0.5, 1.6);
  for (const [x, z] of [[8, 73.75], [57, 84.75]]) box(g, 0xd97727, x, 3.4, z, 2.4, 4.6, 5, 1.1);
  chip(g, 49, 1.6, 29, 3, 3, 4);
  chip(g, 38, 1.5, 63, 1.6, 2.9, 3);
  for (const [x, z] of [[54, 28], [44, 28], [44, 59.8], [36, 57], [38, 67]]) {
    box(g, silver, x, 1.2, z, 2, 0.8, 1.25);
    box(g, 0xae8155, x, 1.24, z, 1.1, 0.8, 1.26);
  }
  // DRV8833 motor driver on its two rows of pins.
  box(g, 0x1c50a5, 54.7, 5, 49.1, 25.4, 1.6, 17.8, 0.48);
  chip(g, 54.7, 6.5, 49.1, 4.4, 6.4, 7);
  for (const z of [42.7, 55.5])
    for (let k = 0; k < 8; k++) {
      const x = 45.8 + k * 2.54;
      box(g, black, x, 2.5, z, 2.54, 3.4, 2.54);
      cyl(g, gold, x, 5.83, z, 0.96, 0.21);
      box(g, silver, x, 6.44, z, 0.6, 1.4, 0.6);
    }
  for (const [x, z] of [[45.6, 48], [45.6, 51], [62.4, 47], [62.4, 50.4], [50, 46.6]]) {
    box(g, silver, x, 6.2, z, 2.2, 0.8, 1.3);
    box(g, 0xae8155, x, 6.24, z, 1.2, 0.8, 1.32);
  }
  // Raspberry Pi Pico 2, soldered flat, USB over the rear edge.
  box(g, 0x129560, 22, 1.62, 74, 21, 1.5, 51, 0.58);
  for (const x of [12.5, 31.5])
    for (let i = 0; i < 20; i++) {
      const z = 49.87 + i * 2.54;
      box(g, gold, x, 2.39, z, 2.12, 0.14, 1.78);
      cyl(g, black, x, 2.47, z, 0.54, 0.06, 'y', 12);
    }
  for (const x of [16.3, 27.7])
    for (const z of [50.7, 97.4]) {
      ring(g, gold, x, 2.48, z, 1.37, 0.39);
      cyl(g, black, x, 2.46, z, 1.1, 0.18);
    }
  chip(g, 22, 3.15, 73.6, 8, 8, 9);
  box(g, silver, 22, 3, 65.5, 3.8, 1.34, 2.55, 0.28);
  for (let i = 0; i < 9; i++) {
    box(g, silver, 15.4, 2.9, 59 + i * 3.88, 1.65, 0.85, 0.94);
    box(g, 0xdbc48c, 15.4, 2.96, 59 + i * 3.88, 0.91, 0.88, 0.94);
    box(g, i % 3 === 0 ? black : silver, 28.5, 2.93, 57 + i * 3.4, 1.5, 1, 1);
  }
  chip(g, 19, 3.1, 87, 3.5, 3.8, 4);
  chip(g, 24, 3.1, 82, 2.1, 3.4, 3);
  box(g, silver, 25, 2.9, 88.4, 3.6, 1, 4.7);
  cyl(g, white, 25, 3.8, 88.4, 1.36, 1.1);
  box(g, silver, 22, 4, 98.1, 8, 3.25, 6, 0.55);
  box(g, black, 22, 4, 101.18, 6.7, 2, 0.13);
  surface(
    g,
    texture(512, 320, (c) => {
      c.fillStyle = '#e9ffda';
      c.font = 'bold 63px Arial, sans-serif';
      c.textAlign = 'center';
      c.fillText('PICO  2', 256, 102);
      c.font = '40px Arial, sans-serif';
      c.fillText('Raspberry Pi', 256, 176);
    }),
    22,
    2.55,
    56.6,
    11,
    7,
  );
  return batch(board);
}
