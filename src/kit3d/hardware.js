// Real parts at real size, in millimetres. Up is y, the robot's front is +z. Each function builds
// into a group whose origin is noted beside it.
import * as T from 'three';
import { black, white, gold, silver, rubber, group, cyl, box, ring, texture, surface, mesh, turned, batch } from './parts.js';

export const yellow = 0xf5bd0c;
const label = (g, text, x, y, z, w, d, colour = '#f2f4ee', turn = 0, size = 60) => {
  const s = surface(g, texture(256, Math.round((256 * d) / w), (c, W, H) => {
    c.fillStyle = colour;
    c.font = `700 ${size}px Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, W / 2, H / 2);
  }), x, y, z, w, d);
  s.rotation.z = turn;
  return s;
};
export const at = (g, x, y, z, ry = 0, rx = 0) => {
  const o = group(g, x, y, z);
  o.rotation.set(rx, ry, 0, 'YXZ');
  return o;
};

// 65 mm wheel. Origin: its centre. The axle runs along x.
export function wheel(parent) {
  const g = group(parent);
  g.scale.setScalar(65 / 78);
  const R = 39;
  turned(g, rubber, [[27, -14.5], [R - 5, -14.5], [R - 3.2, -12], [R - 3.2, 12], [R - 5, 14.5], [27, 14.5], [27, -14.5]]);
  for (let j = 0; j < 22; j++)
    for (const k of [-1, 1]) {
      const row = group(g);
      row.rotation.x = ((j + (k > 0 ? 0.5 : 0)) * 2 * Math.PI) / 22;
      box(row, 0x232323, k * 7.3, R - 2.6, 0, 15.4, 5.2, 6.4, 1.1).rotation.y = k * 0.5;
    }
  for (const e of [-1, 1]) {
    ring(g, 0x34343a, e * 14.6, 0, 0, R - 8.4, 0.5, 'x');
    ring(g, yellow, e * 13, 0, 0, 25.6, 2.1, 'x');
    cyl(g, 0xc48a08, e * 3, 0, 0, 27, 1.4, 'x', 56);
    for (let k = 0; k < 5; k++) {
      const arm = group(g);
      arm.rotation.x = (k * 2 * Math.PI) / 5;
      box(arm, yellow, e * 11, 15.5, 0, 4.4, 21, 8, 1);
    }
    cyl(g, yellow, e * 12, 0, 0, 9.5, 5.4, 'x', 40);
    cyl(g, 0xf6f0de, e * 15, 0, 0, 3.2, 1.6, 'x');
  }
  return batch(g);
}

// Yellow TT gearmotor. Origin: on the shaft, gearbox centre. dir: which way the metal can points.
export function motor(g, dir = 1) {
  const z = (v) => v * dir;
  box(g, yellow, 0, 0, z(7), 18.6, 22.5, 36.6, 1.8);
  box(g, 0xe9b00a, 0, 0, z(26.5), 17.4, 20, 4, 1.2);
  box(g, yellow, 0, 0, z(-13), 5, 9, 4, 1.4);
  for (const s of [-1, 1]) {
    cyl(g, 0xd79f08, s * 9.3, 7.5, z(-7), 1.8, 0.7, 'x');
    cyl(g, 0xd79f08, s * 9.3, -7.5, z(20), 1.8, 0.7, 'x');
    box(g, 0xd9a609, s * 9.25, 0, z(9), 0.5, 1, 30);
  }
  cyl(g, white, 0, 0, 0, 2.7, 37, 'x');
  cyl(g, silver, 0, 0, z(36), 9.9, 16, 'z', 44);
  cyl(g, 0xeceae2, 0, 0, z(34), 10.3, 2.4, 'z', 44);
  cyl(g, black, 0, 0, z(45), 9.4, 2.6, 'z', 40);
  cyl(g, silver, 0, 0, z(46.8), 2.2, 1.4, 'z');
  for (const s of [-1, 1]) box(g, 0xcaa24e, s * 6.4, 0, z(46.8), 0.5, 3, 2);
}

// HC-SR04. Origin: middle of its board, sensing along +z. drop: where its four pins point.
export function sonar(g, colour = 0x1f4fae, pins = 'down') {
  box(g, colour, 0, 0, 0, 45, 20, 1.6);
  for (const s of [-1, 1]) {
    const o = at(g, s * 13, 0, 0.8);
    const can = turned(o, silver, [[7.3, 0], [8, 0], [8, 11.6], [7.7, 12], [6.4, 12], [6.4, 9.2], [7.3, 9.2]], 48);
    can.rotation.set(Math.PI / 2, 0, 0);
    cyl(o, 0x23262c, 0, 0, 9, 6.5, 0.6, 'z', 40);
    for (let k = -3; k <= 3; k++) {
      const h = 2 * Math.sqrt(41 - (k * 1.8) ** 2);
      box(o, 0x9aa0aa, k * 1.8, 0, 9.5, 0.22, h, 0.22);
      box(o, 0x9aa0aa, 0, k * 1.8, 9.6, h, 0.22, 0.22);
    }
    for (const y of [-8, 8]) cyl(g, 0xd9dcd6, s * 20.4, y, 0.86, 1.2, 0.2, 'z', 20);
  }
  box(g, silver, 0, 5.4, 2.6, 10.6, 3.6, 3.8, 1.6); // crystal
  for (const [x, w] of [[-11, 5], [1, 9], [12, 9]]) {
    box(g, 0x16191d, x, -1, -1.6, w, 4, 1.5);
    for (let i = 0; i < Math.round(w / 1.4); i++) for (const y of [-3.5, 1.5]) box(g, silver, x - w / 2 + 1 + i * 1.27, y, -1.1, 0.5, 1.3, 0.4);
  }
  for (let i = 0; i < 9; i++) box(g, i % 2 ? 0x1b1b1b : 0xb18a5a, -17 + i * 4.1, 6, -1.1, 1.8, 1.1, 0.6);
  const down = pins === 'down';
  box(g, black, 0, -8.2, -2, 10.2, 2.5, 2.5);
  for (let i = 0; i < 4; i++) box(g, gold, (i - 1.5) * 2.54, down ? -12 : -8.2, down ? -2 : -6, 0.6, down ? 6 : 0.6, down ? 0.6 : 6);
}

// Black female jumper housing, 14 mm long. Origin: the pin end. axis: the way the wire leaves.
export function dupont(g, x, y, z, n = 1, along = 'y', run = 'x') {
  const L = 14, w = n * 2.54, o = L / 2;
  const s = { x: 2.5, y: 2.5, z: 2.5 };
  const p = { x, y, z };
  const axis = along.replace('-', '');
  s[run] = w;
  s[axis] = L;
  p[axis] += along[0] === '-' ? -o : o;
  box(g, black, p.x, p.y, p.z, s.x, s.y, s.z, 0.25);
}

// Raspberry Pi Pico, 21 x 51 mm. Origin: middle of its board. The USB socket faces -z.
export function pico(g, headers = true) {
  box(g, 0x1c8259, 0, 0, 0, 21, 1.1, 51, 0.5);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      cyl(g, gold, s * 8.89, 0.58, (i - 9.5) * 2.54, 0.85, 0.12, 'y', 12);
      if (headers) box(g, silver, s * 8.89, 0.9, (i - 9.5) * 2.54, 0.6, 1.2, 0.6);
    }
    if (headers) box(g, black, s * 8.89, -1.8, 0, 2.5, 2.5, 50.8);
    for (const z of [-23.5, 23.5]) ring(g, gold, s * 5.7, 0.6, z, 1.3, 0.3);
  }
  box(g, silver, 0, 1.9, -24.2, 7.6, 2.7, 5.4, 0.5);
  box(g, black, 0, 1.9, -26.95, 6.2, 1.5, 0.1);
  box(g, 0x17191d, 0, 1, 1.4, 7, 0.9, 7, 0.2);
  cyl(g, 0x7d8287, -2.4, 1.48, 3.8, 0.4, 0.05);
  box(g, white, 3.6, 1.1, -13.4, 3, 1.4, 3.8, 0.3);
  box(g, silver, 0, 0.9, 10, 3.2, 0.9, 2.5, 0.2);
  box(g, 0x17191d, -3.4, 0.9, -13, 2.4, 0.8, 2.6);
  box(g, 0x17191d, -5, 0.9, -7, 1.6, 0.7, 3.4);
  for (const [x, z] of [[-6, -17], [-3, -17.6], [5.6, -4], [6, 4], [-6, 6], [5, 12], [-5, 14]]) box(g, 0xb99a6a, x, 0.85, z, 1.6, 0.6, 0.9);
  label(g, 'Raspberry Pi', 0, 0.62, 18, 13, 4, '#d8f0dc', 0, 40);
}

// PP3 battery, 48.5 x 26.5 x 17.5 mm. Origin: its middle. Long side on x, terminals at +x or -x.
export function nineVolt(g, { body = 0xc9ced8, wrap = 0x2c4fa0, end = 1, mark = '9V' } = {}) {
  box(g, body, 0, 0, 0, 46, 17.5, 26.5, 1.4);
  box(g, wrap, -end * 5, 0, 0, 30, 17.8, 26.8, 1.4);
  if (mark) label(g, mark, -end * 5, 8.95, 0, 24, 12, '#f5f5f2', 0, 70);
  box(g, black, end * 25.6, 0, 0, 4.6, 14, 25, 1.4);
  for (const s of [-1, 1]) cyl(g, 0x33353b, end * 28.4, 0, s * 6.4, 4, 1.4, 'x', 24);
}

// Snap-in rocker switch. Origin: middle of its face, facing +x.
export function rocker(g) {
  box(g, black, -7, 0, 0, 14, 13, 19, 0.8);
  box(g, 0x24262b, 0.4, 0, 0, 1.6, 15, 21, 0.8);
  box(g, 0x2f3238, 1.4, 0, 0, 2, 11, 15.6, 0.8).rotation.z = 0.14;
  box(g, 0xe9e9e4, 2.6, 2.8, 0, 0.1, 0.5, 4);
  ring(g, 0xe9e9e4, 2.35, -3.4, 0, 1.2, 0.18, 'x');
  for (const s of [-1, 1]) box(g, silver, -16, 0, s * 4, 5, 4.6, 0.8);
}

// 5 mm LED lying down, pointing along +x. Origin: the back of its lens.
export function led(g, colour) {
  const m = new T.MeshPhysicalMaterial({ color: colour, roughness: 0.16, clearcoat: 0.6 });
  cyl(g, m, 0.5, 0, 0, 2.9, 1, 'x', 28);
  cyl(g, m, 3.4, 0, 0, 2.5, 5.4, 'x', 28);
  mesh(g, new T.SphereGeometry(2.5, 24, 16), m, 6.1, 0, 0);
  for (const s of [-1, 1]) box(g, silver, -5, 0, s * 1.27, 10, 0.5, 0.5);
}

// Solderless breadboard, long side on z. Origin: middle of its underside.
export function breadboard(g, w = 55, l = 83, rows = 30) {
  box(g, 0xf4f2ec, 0, 4.4, 0, w, 8.8, l, 0.8);
  surface(g, texture(620, Math.round((620 * l) / w), (c, W, H) => {
    c.fillStyle = '#f5f3ed';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#d9d6cd';
    c.fillRect(W / 2 - 13, 0, 26, H);
    c.fillStyle = '#3f4249';
    const step = (H - 60) / rows;
    for (let r = 0; r < rows; r++) {
      for (const x of [140, 168, 196, 224, 252, 368, 396, 424, 452, 480]) c.fillRect(x - 5, 34 + r * step, 10, 10);
      if (r % 6 !== 5) for (const x of [36, 64, 556, 584]) c.fillRect(x - 5, 34 + r * step, 10, 10);
    }
    for (const [x, k] of [[14, '#cf3b35'], [88, '#2f62b5'], [532, '#cf3b35'], [606, '#2f62b5']]) {
      c.fillStyle = k;
      c.fillRect(x - 3, 20, 6, H - 40);
    }
  }), 0, 8.86, 0, w - 0.6, l - 0.6);
}

// Small blue Nano-style controller, 18 x 45 mm. Origin: middle of its board. USB faces +z.
export function nano(g) {
  box(g, 0x1d5fa8, 0, 0, 0, 18, 1.6, 45, 0.4);
  for (const s of [-1, 1]) {
    box(g, black, s * 7.62, -1.9, 0, 2.5, 2.2, 38);
    for (let i = 0; i < 15; i++) cyl(g, gold, s * 7.62, 0.85, (i - 7) * 2.54, 0.9, 0.12, 'y', 12);
    for (let i = 0; i < 15; i++) box(g, silver, s * 7.62, 1.2, (i - 7) * 2.54, 0.6, 1.2, 0.6);
  }
  box(g, silver, 0, 2.1, 20.6, 7.6, 2.8, 5.6, 0.5);
  box(g, black, 0, 2.1, 23.45, 6, 1.5, 0.1);
  const chip = at(g, 0, 1.4, -3, Math.PI / 4);
  box(chip, 0x17191d, 0, 0, 0, 7, 1, 7, 0.2);
  box(g, silver, 0, 1.6, 8, 4.4, 1.6, 3.4, 0.4);
  cyl(g, white, 0, 2.6, 8, 1.1, 0.8);
  for (const [x, z] of [[-4, 13], [4, 13], [-4, -12], [4, -12], [0, -16]]) box(g, 0xb99a6a, x, 1.1, z, 1.8, 0.7, 1.1);
}

// LM2596 step-down converter, 43 x 21 mm, long side on x. Origin: middle of its board.
export function buck(g) {
  box(g, 0x2350a8, 0, 0, 0, 43, 1.6, 21, 0.3);
  for (const s of [-1, 1]) {
    cyl(g, silver, s * 16, 5, 4, 4, 9);
    cyl(g, 0x23262c, s * 16, 9.55, 5.8, 3.2, 0.1, 'y', 3);
    for (const z of [-8.6, 8.6]) cyl(g, 0xd6d9dc, s * 19.6, 0.85, z, 1.2, 0.1);
  }
  box(g, black, -7, 2.9, -1, 10, 4.3, 9, 0.3);
  box(g, silver, -7, 1.6, -7.6, 10, 1.2, 4);
  for (let i = 0; i < 5; i++) box(g, silver, -10.4 + i * 1.7, 1.2, 6, 0.8, 0.6, 5);
  box(g, 0x2a2c31, 6, 4, 4, 12, 6.2, 12, 2.2);
  cyl(g, 0x17181b, 6, 7.2, 4, 4.4, 0.3);
  box(g, 0x2f6fd6, 6, 5.6, -6.6, 9.6, 9.6, 4.6, 0.4);
  cyl(g, gold, 9, 10.6, -6.6, 1.1, 0.8);
}

// Adafruit STEMMA QT breakout, 25.4 x 17.8 mm, black with gold rings. Origin: middle of its board, face up.
export function stemma(g, name, optic) {
  box(g, 0x1a1a1c, 0, 0, 0, 25.4, 1.6, 17.8, 0.7);
  for (const [x, z] of optic ? [[-10.2, -6.4], [10.2, -6.4], [-10.2, 6.4], [10.2, 6.4]] : [[-10.2, -6.4], [10.2, -6.4]]) {
    ring(g, gold, x, 0.82, z, 1.75, 0.42);
    cyl(g, 0x3a3428, x, 0.83, z, 1.3, 0.1);
  }
  for (let i = 0; i < (optic ? 6 : 8); i++) {
    ring(g, gold, (i - (optic ? 2.5 : 3.5)) * 2.54, 0.82, 7.2, 0.8, 0.24);
    cyl(g, 0x3a3428, (i - (optic ? 2.5 : 3.5)) * 2.54, 0.84, 7.2, 0.6, 0.08, 'y', 14);
  }
  for (const s of [-1, 1]) {
    box(g, 0xf0e9d8, s * 10.4, 2.4, 0, 4.4, 2.9, 6, 0.3);
    box(g, 0xb9ae95, s * 12.5, 2.5, 0, 0.3, 1.6, 4.6);
  }
  box(g, 0x0f1012, 0, 1.4, optic ? 1.5 : 0, optic ? 4 : 3, 1.3, optic ? 2.4 : 3, 0.2);
  if (optic) for (const x of [-1, 1]) cyl(g, 0x4a3d5e, x, 2.08, 1.5, 0.55, 0.08);
  for (const [x, z] of [[-5, -2], [-5, 1], [5, -2], [5, 2], [2, 4]]) {
    box(g, silver, x, 1.1, z, 2, 0.7, 1.1);
    box(g, 0xb08a5b, x, 1.12, z, 1, 0.74, 1.12);
  }
  label(g, name, 0, 0.84, -5.4, 15, 3.6, '#f5f5f2', 0, 46);
}

// Eight-pixel light stick, 51 x 10 mm. Origin: middle of its board, face up. lit: which are on.
export function lights(g, colours) {
  box(g, 0x151517, 0, 0, 0, 51.1, 1.6, 10.2, 0.3);
  colours.forEach((k, i) => {
    const x = (i - 3.5) * 6.37;
    box(g, 0xf3f1ea, x, 1.6, 0.6, 5, 1.6, 5, 0.3);
    const glow = new T.MeshStandardMaterial({ color: k, emissive: k, emissiveIntensity: 0.75, roughness: 0.4 });
    cyl(g, glow, x, 2.42, 0.6, 1.9, 0.12, 'y', 28);
    box(g, 0xb08a5b, x + 3.1, 1, -3.8, 1.8, 0.7, 1);
  });
}

// TCRT5000 line sensor, 32 x 14 mm. Origin: middle of its board, eye at +z facing down.
export function lineEye(g) {
  box(g, 0x1f56b4, 0, 0, 0, 14, 1.6, 32, 0.2);
  box(g, 0x141619, 0, -4.2, 10, 10.2, 7, 5.8, 0.5);
  cyl(g, 0x3b7fe0, -2.6, -7.6, 10, 2, 0.8);
  cyl(g, 0x0b0b0d, 2.6, -7.6, 10, 2, 0.8);
  box(g, 0x2f6fd6, 2.6, 2.6, -1, 6.6, 4, 6.6, 0.3);
  cyl(g, white, 2.6, 4.7, -1, 1.7, 0.4);
  box(g, 0x16191d, -3.6, 1.6, 0, 4, 1.4, 5);
  cyl(g, 0xe3e0d6, 0, 0.85, 4.6, 1.6, 0.1);
  for (const [x, z] of [[-4, 6], [4, 6], [-4, -6]]) box(g, 0xb08a5b, x, 1.1, z, 1.8, 0.7, 1);
  for (let i = 0; i < 3; i++) box(g, gold, (i - 1) * 2.54, 0.9, -18, 0.6, 0.6, 7);
  box(g, black, 0, 0.9, -14.8, 7.6, 2.5, 2.5);
}

// LM393 sound sensor, 32 x 15 mm. Origin: middle of its board, pins at -x, microphone at +x.
export function ear(g) {
  box(g, 0x1f56b4, 0, 0, 0, 32, 1.6, 15, 0.2);
  cyl(g, silver, 11.4, 3.8, 0, 4.9, 6, 'y', 40);
  cyl(g, 0x15161a, 11.4, 6.85, 0, 3.9, 0.14, 'y', 40);
  box(g, 0x2f6fd6, 1.6, 2.8, -3.2, 6.6, 4.4, 6.6, 0.3);
  cyl(g, gold, 1.6, 5.2, -3.2, 1.3, 0.5);
  box(g, 0x16191d, -5.6, 1.6, 2, 5, 1.4, 4);
  for (const [x, z] of [[-6, -4], [1, 4], [5, 4]]) box(g, 0xb08a5b, x, 1.1, z, 1.8, 0.7, 1);
  box(g, black, -14.6, 0.9, 0, 2.5, 2.5, 7.6);
  for (let i = 0; i < 3; i++) box(g, gold, -18.4, 0.9, (i - 1) * 2.54, 7, 0.6, 0.6);
}

// 4 x AA holder, two over two, 58 x 32 x 31.5 mm, long side on x. Origin: middle of its underside.
export function aaPack(g) {
  box(g, 0x1b1c1f, 0, 16, 0, 57, 1.8, 31.5, 0.4);
  for (const s of [-1, 1]) box(g, 0x1b1c1f, s * 28, 16, 0, 2.2, 32, 31.5, 0.6);
  for (const y of [8.2, 23.8])
    for (const s of [-1, 1]) {
      const z = s * 7.9, e = s * (y > 16 ? 1 : -1);
      cyl(g, 0x1d1f24, -e * 6, y, z, 7.2, 36, 'x', 40);
      cyl(g, 0xc98342, e * 18, y, z, 7.2, 12.4, 'x', 40);
      cyl(g, silver, e * 24.6, y, z, 6.4, 0.6, 'x', 36);
      cyl(g, silver, e * 25.4, y, z, 2.7, 1.4, 'x', 24);
      cyl(g, silver, -e * 24.4, y, z, 6.2, 0.6, 'x', 36);
    }
  for (const s of [-1, 1]) for (const y of [4, 28]) box(g, 0x1b1c1f, s * 14, y, s * 15.4, 5, 7, 0.9, 0.3);
}

// Latching push switch. Origin: middle of its underside.
export function push(g) {
  box(g, black, 0, 4.3, 0, 8.5, 8.6, 8.5, 0.5);
  cyl(g, silver, 0, 9.2, 0, 3, 1.4);
  cyl(g, 0xd8322a, 0, 12, 0, 2.7, 5);
}

// JST-XH plug pushed into its header. Origin: the board's surface. n contacts, 2.5 mm apart.
export function xhPlug(g, x, y, z, n, run = 'x') {
  const w = n * 2.5 + 2.2;
  const along = run === 'x';
  box(g, 0xf2efe6, x, y + 6.6, z, along ? w : 4.6, 6.6, along ? 4.6 : w, 0.4);
  for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * 2.5;
    box(g, 0x8d8a80, x + (along ? d : 0), y + 9.95, z + (along ? 0 : d), 1.7, 0.1, 1.7);
  }
}

// Potentiometer in a printed holder, screwed to the deck. Origin: middle of its underside. Wires leave at -z.
export function dial(g, colour) {
  box(g, colour, 0, 1.4, 0, 30, 2.8, 38, 1.2);
  box(g, colour, 0, 8, 0, 25, 13, 25, 2);
  box(g, black, 0, 4.8, -12.5, 9, 3.2, 0.4);
  for (const s of [-1, 1]) {
    cyl(g, silver, 0, 3.2, s * 15.9, 2.6, 1, 'y', 28);
    box(g, 0x55575d, 0, 3.74, s * 15.9, 3.4, 0.08, 0.7);
  }
  cyl(g, silver, 0, 14.8, 0, 6, 0.7, 'y', 36);
  cyl(g, silver, 0, 16, 0, 4.9, 2, 'y', 6);
  cyl(g, 0x26282e, 0, 17.6, 0, 9.4, 1.6, 'y', 44);
  cyl(g, 0x1a1b1f, 0, 22.8, 0, 7.8, 10, 'y', 44);
  for (let k = 0; k < 16; k++) box(g, 0x2b2d33, 7.7 * Math.cos((k * Math.PI) / 8), 22.6, 7.7 * Math.sin((k * Math.PI) / 8), 1, 9, 1);
  box(g, white, 2.6, 27.9, 2.6, 1, 0.3, 6).rotation.y = Math.PI / 4;
}

export function birch(W, H, { base = '#e3cda3', light = '#fff6dc30', dark = '#a9824a24', seed = 13, streaks = 2600, paint } = {}) {
  return texture(W, H, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, W, H);
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < streaks; i++) {
      const x = rand() * W, y = rand() * H, len = 30 + rand() * 260;
      c.strokeStyle = rand() < 0.55 ? light : dark;
      c.lineWidth = 0.6 + rand() * 1.8;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.sin(x * 0.02) * 7, y + len / 2, x + rand() * 5, y + len);
      c.stroke();
    }
    paint?.(c, W, H, rand);
  });
}
const CHICK = 'M-285 94 C-342 120 -386 89 -372 71 Q-416 41 -380 28 C-418 -9 -348 -58 -281 33 Q-255 -83 -167 -185 L-238 -161 Q0 -388 238 -161 L167 -185 Q255 -83 281 33 C348 -58 418 -9 380 28 Q416 41 372 71 C386 89 342 120 285 94 C268 415 -268 415 -285 94 Z M-167 -185 L-114 -144 -54 -195 0 -151 54 -195 114 -144 167 -185 M-285 94 L-224 46 -139 115 -74 52 0 107 74 52 139 115 224 46 285 94 M-138 -56 Q-110 -98 -82 -56 M138 -56 Q110 -98 82 -56 M-29 -26 L0 -43 29 -26 0 -6 Z';
export function chick(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.lineCap = c.lineJoin = 'round';
  const p = new Path2D(CHICK);
  c.strokeStyle = '#8a4d1a';
  c.lineWidth = 9;
  c.stroke(p);
  c.strokeStyle = '#d99a4e';
  c.lineWidth = 2.4;
  c.stroke(p);
  c.restore();
}
// Laser-cut plate from an outline of [x, z] points, with square holes. Origin: its underside.
export function plate(g, outline, t, { holes = [], hole = 7.6, map, edge = 0x3b2415, z0, z1, w } = {}) {
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)));
  for (const [x, z] of holes) {
    const h = hole / 2;
    shape.holes.push(new T.Path([[x - h, -z - h], [x - h, -z + h], [x + h, -z + h], [x + h, -z - h]].map((p) => new T.Vector2(...p))));
  }
  const geo = new T.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, (pos.getY(i) + z1) / (z1 - z0));
  const obj = new T.Mesh(geo, [
    new T.MeshStandardMaterial(map.isTexture ? { map, roughness: 0.82 } : { color: map, roughness: 0.62 }),
    new T.MeshStandardMaterial({ color: edge, roughness: 0.9 }),
  ]);
  obj.rotation.x = -Math.PI / 2;
  obj.castShadow = obj.receiveShadow = true;
  g.add(obj);
  return obj;
}
// Printed corner post with a square peg on top. Origin: the deck's surface.
export function post(g, x, z, colour, h = 44, sides = 10, r = 6) {
  cyl(g, colour, x, h / 2, z, r, h, 'y', sides);
  box(g, colour, x, h + 3.4, z, 7.4, 7, 7.4, 0.6);
}
export const blobOfGlue = (g, x, y, z, r) => {
  const o = mesh(g, new T.SphereGeometry(r, 20, 14), new T.MeshPhysicalMaterial({ color: 0xe9e4d6, roughness: 0.25, transmission: 0, opacity: 0.72, transparent: true }), x, y, z);
  o.scale.y = 0.42;
  o.castShadow = false;
  return o;
};
