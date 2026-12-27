import * as T from 'three';
import { black, white, gold, silver, rubber, group, cyl, box, ring, texture, batch, mesh, surface, turned } from './parts.js';
import { rig } from './rig.js';

// The two builds photographed on 20 December 2026: V5 around a Pico, V4 around an Uno R3.

// Proportions come from the overhead V2 photo: the deck is 1.62 times as long as it is wide, and
// a 66 mm wheel is a little over half the deck's width. One unit is about 0.85 mm. Front is +z.
const DECK = { w: 148, l: 240 };
const AXLE = { y: 18, z: -78 };
const WHEEL_R = 39;
const GROUND = AXLE.y - WHEEL_R;
const LID_Y = 63;
const HW = DECK.w / 2;
const HL = DECK.l / 2;
const pink = 0xf08d9b;
const yellow = 0xf5bd0c;
const POSTS = [[-62, -104], [62, -104], [-56, 90], [56, 90]];

function birch(lid) {
  const W = 1000;
  const H = Math.round((W * DECK.l) / DECK.w);
  return texture(W, H, (c) => {
    c.fillStyle = '#e3cda3';
    c.fillRect(0, 0, W, H);
    let seed = 13;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const len = 30 + rand() * 260;
      c.strokeStyle = rand() < 0.55 ? '#fff6dc30' : '#a9824a24';
      c.lineWidth = 0.6 + rand() * 1.8;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.sin(x * 0.02) * 7, y + len / 2, x + rand() * 5, y + len);
      c.stroke();
    }
    if (lid) {
      c.save();
      c.translate(500, 660);
      c.scale(1.02, 1.02);
      c.lineCap = c.lineJoin = 'round';
      const path = new Path2D(
        'M-285 94 C-342 120 -386 89 -372 71 Q-416 41 -380 28 C-418 -9 -348 -58 -281 33 Q-255 -83 -167 -185 L-238 -161 Q0 -388 238 -161 L167 -185 Q255 -83 281 33 C348 -58 418 -9 380 28 Q416 41 372 71 C386 89 342 120 285 94 C268 415 -268 415 -285 94 Z M-167 -185 L-114 -144 -54 -195 0 -151 54 -195 114 -144 167 -185 M-285 94 L-224 46 -139 115 -74 52 0 107 74 52 139 115 224 46 285 94 M-138 -56 Q-110 -98 -82 -56 M138 -56 Q110 -98 82 -56 M-29 -26 L0 -43 29 -26 0 -6 Z',
      );
      c.strokeStyle = '#8a4d1a';
      c.lineWidth = 9;
      c.stroke(path);
      c.strokeStyle = '#d99a4e';
      c.lineWidth = 2.4;
      c.stroke(path);
      c.restore();
    } else {
      // Placement lines cut into the real base show where each part is glued.
      c.strokeStyle = '#8a5a2c70';
      c.lineWidth = 3;
      c.strokeRect(270, 180, 460, 720);
      c.strokeRect(330, H - 128, 340, 74);
    }
    for (const [x, z] of POSTS) {
      c.fillStyle = '#2b1a10';
      c.fillRect(((x + HW) / DECK.w) * W - 34, ((z + HL) / DECK.l) * H - 34, 68, 68);
    }
  });
}

function deck(g, lid) {
  const shape = new T.Shape();
  const cut = 17;
  // Two corners are cut at the front, as on every photographed base.
  [[-HW, HL], [HW, HL], [HW, -HL + cut], [HW - cut, -HL], [-HW + cut, -HL], [-HW, -HL + cut]].forEach(
    ([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)),
  );
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, { depth: 4.4, bevelEnabled: false });
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + HW) / DECK.w, (uv.getY(i) + HL) / DECK.l);
  const obj = new T.Mesh(geo, [
    new T.MeshStandardMaterial({ map: birch(lid), roughness: 0.82 }),
    new T.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.9 }),
  ]);
  obj.rotation.x = -Math.PI / 2;
  obj.castShadow = obj.receiveShadow = true;
  g.add(obj);
  return obj;
}

function tire(parent) {
  const g = group(parent);
  const R = WHEEL_R;
  // The tyre is a hollow ring, so the yellow hub shows through both faces.
  turned(g, rubber, [[27, -14.5], [R - 5, -14.5], [R - 3.2, -12], [R - 3.2, 12], [R - 5, 14.5], [27, 14.5], [27, -14.5]]);
  const lugs = 22;
  for (let j = 0; j < lugs; j++)
    for (const k of [-1, 1]) {
      const row = group(g);
      row.rotation.x = ((j + (k > 0 ? 0.5 : 0)) * 2 * Math.PI) / lugs;
      const t = box(row, 0x232323, k * 7.3, R - 2.6, 0, 15.4, 5.2, 6.4, 1.1);
      t.rotation.y = k * 0.5;
    }
  for (const e of [-1, 1]) {
    ring(g, 0x34343a, e * 14.6, 0, 0, R - 8.4, 0.5, 'x');
    ring(g, yellow, e * 13, 0, 0, 25.6, 2.1, 'x');
    cyl(g, 0xc48a08, e * 3, 0, 0, 27, 1.4, 'x', 56);
    // Five flat spokes, like the moulded hub in the photos.
    for (let k = 0; k < 5; k++) {
      const arm = group(g);
      arm.rotation.x = (k * 2 * Math.PI) / 5;
      box(arm, yellow, e * 11, 15.5, 0, 4.4, 21, 8, 1);
    }
    cyl(g, yellow, e * 12, 0, 0, 9.5, 5.4, 'x', 40);
    cyl(g, 0xf6f0de, e * 15, 0, 0, 3.2, 1.6, 'x');
  }
  batch(g);
  return g;
}

function motor(g, s) {
  const x = 58 * s;
  box(g, yellow, x, 18, AXLE.z + 8, 21, 25, 46, 2.2);
  box(g, yellow, x, 18, AXLE.z + 32, 18, 20, 6, 1.4);
  cyl(g, silver, x, 18, AXLE.z + 45, 10.4, 24, 'z');
  cyl(g, 0xe9e9e6, x, 18, AXLE.z + 51, 11.2, 3, 'z');
  cyl(g, black, x, 18, AXLE.z + 58.5, 9.2, 4, 'z');
  cyl(g, silver, x, 18, AXLE.z + 61, 2.6, 2.4, 'z');
  cyl(g, white, 74 * s, AXLE.y, AXLE.z, 3, 14, 'x');
  for (const z of [-6, 22]) cyl(g, 0xd79f08, x + s * 10.6, 24, AXLE.z + z, 1.8, 0.7, 'x');
}

function header(g, x, z, n, axis, y = 18) {
  for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * 3.05;
    const px = axis === 'x' ? x + d : x;
    const pz = axis === 'x' ? z : z + d;
    box(g, black, px, y, pz, 3, 8, 3);
    box(g, silver, px, y + 4.1, pz, 1.1, 0.4, 1.1);
  }
}

function picoCarrier(g) {
  box(g, 0xe6e8ee, 0, 12, -36, 62, 2, 108, 0.8);
  surface(
    g,
    texture(512, 890, (c, w, h) => {
      c.fillStyle = '#e6e8ee';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#9aa0ae';
      for (let x = 20; x < w; x += 25)
        for (let y = 20; y < h; y += 25) {
          c.beginPath();
          c.arc(x, y, 4, 0, 7);
          c.fill();
        }
    }),
    0, 13.06, -36, 60, 106,
  );
  for (const x of [-26, 26]) for (const z of [-84, 12]) {
    cyl(g, gold, x, 8.4, z, 2.4, 6, 'y', 6);
    cyl(g, silver, x, 13.8, z, 2.6, 1.6);
  }
  // Pico: 21 x 51 mm, USB facing the back of the robot.
  for (const s of [-1, 1]) header(g, s * 10.6, -57, 20, 'z', 16);
  box(g, 0x1c8259, 0, 21, -57, 25, 1.9, 61, 0.6);
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) cyl(g, gold, s * 10.6, 22, -57 + (i - 9.5) * 3.05, 1, 0.3, 'y', 12);
  box(g, silver, 0, 23.4, -86, 9.4, 3.4, 7, 0.6);
  box(g, black, 0, 22.7, -58, 8.4, 1.3, 8.4, 0.3);
  box(g, 0xf4f4f0, 5, 22.7, -76, 3.4, 1.3, 4.4, 0.4);
  box(g, silver, -1, 22.6, -40, 4, 1, 3, 0.2);
  // Regulator board and the pins the jumper wires push on to.
  box(g, 0x24469c, -4, 15, -6, 40, 1.8, 25, 0.5);
  box(g, 0x23252b, -14, 18, -6, 12, 5, 12, 1.4);
  cyl(g, silver, 6, 20, -10, 5, 9);
  cyl(g, 0x2c2f3a, 6, 24.7, -10, 4.4, 0.4);
  cyl(g, silver, 6, 19, 2, 4, 7);
  box(g, 0x2d5fd0, -3, 18, 3, 5, 5, 6, 0.4);
  header(g, 24, -18, 8, 'z');
  header(g, 2, 13, 9, 'x');
}

function unoAndBreadboard(g) {
  // Uno R3: 68.6 x 53.4 mm, sockets along both long edges.
  const u = group(g, 0, 0, -58);
  box(u, 0x171a20, 0, 12, 0, 63, 2.2, 81, 1);
  box(u, silver, 15, 19, -39, 14, 12.5, 19, 0.8);
  box(u, 0x3a3d44, 15, 19, -48.7, 10, 8.6, 0.4);
  box(u, black, -19, 18.6, -36, 10.6, 12, 17, 1);
  box(u, 0x25282f, -8, 15.6, 9, 10, 5, 43, 0.5);
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) box(u, silver, -8 + s * 5.6, 14.6, -9 + i * 2.8, 1.6, 3, 0.8);
  for (const [x, n, z] of [[-28.5, 18, 8], [28.5, 14, 12]])
    for (let i = 0; i < n; i++) {
      box(u, 0x202329, x, 17.6, z + (i - (n - 1) / 2) * 3, 4, 9.4, 3);
      box(u, 0x50545e, x, 22.4, z + (i - (n - 1) / 2) * 3, 1.3, 0.2, 1.3);
    }
  for (const z of [-20, -9]) cyl(u, silver, 12, 17, z, 3.6, 8.4);
  box(u, silver, 8, 14.4, 4, 5, 3, 11, 1.3);
  surface(
    u,
    texture(512, 200, (c) => {
      c.fillStyle = '#eef2f4';
      c.font = '700 96px sans-serif';
      c.textAlign = 'center';
      c.fillText('UNO R3', 256, 130);
    }),
    13, 13.3, 26, 26, 10,
  );
  // A half-size breadboard, set at the angle it sits in the photo.
  const b = group(g, 8, 12, 42);
  b.rotation.y = 0.3;
  box(b, 0xf7f6f1, 0, 0, 0, 62, 10, 94, 1);
  surface(
    b,
    texture(620, 940, (c, w, h) => {
      c.fillStyle = '#f7f6f1';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#dcdad2';
      c.fillRect(w / 2 - 12, 0, 24, h);
      c.fillStyle = '#4c4f58';
      for (let r = 0; r < 30; r++) {
        for (const x of [130, 160, 190, 220, 250, 370, 400, 430, 460, 490]) c.fillRect(x - 5, 34 + r * 30, 10, 10);
        if (r % 6 !== 5) for (const x of [32, 62, 558, 588]) c.fillRect(x - 5, 34 + r * 30, 10, 10);
      }
      for (const [x, k] of [[14, '#cf3b35'], [82, '#2f62b5'], [538, '#cf3b35'], [606, '#2f62b5']]) {
        c.fillStyle = k;
        c.fillRect(x - 3, 20, 6, h - 40);
      }
    }),
    0, 5.06, 0, 62, 94,
  );
  box(b, black, 0, 8.4, -8, 8, 6, 18, 0.5);
}

function battery(g, uno) {
  if (uno) {
    box(g, 0x6cb7e0, 0, 13, 0, 30, 17, 44, 2);
    box(g, black, 0, 13, -24, 24, 13, 4, 1);
    return;
  }
  box(g, 0x6a3fb0, -9, 15, 0, 38, 22, 34, 1.6);
  box(g, silver, 14, 15, 0, 20, 17, 27, 1.8);
  box(g, 0xeef0f6, 14, 15, 0, 13, 17.4, 27.4, 1.8);
  box(g, black, 24.4, 15, 0, 1.6, 15, 24, 0.6);
}

export function build(root, uno) {
  const k = rig(root, { lid: true, ground: GROUND, pivot: 30 });
  const frame = k.part('f');
  const lid = k.part('lid', [0, LID_Y, 0], { up: [0, 122, 0], out: [0, 26, 0] });
  deck(frame, false);
  k.lidPlate = deck(lid, true);
  for (const s of [-1, 1]) tire(k.part('wheel' + s, [s * 91, AXLE.y, AXLE.z], { out: [s * 46, 0, 0], round: true }));

  for (const [x, z] of POSTS) {
    cyl(frame, pink, x, 34, z, 7.6, 57, 'y', 10);
    box(frame, pink, x, 65.8, z, 9, 7.4, 9, 0.7);
  }
  for (const s of [-1, 1]) motor(frame, s);

  // Skid under the front edge.
  cyl(frame, 0xf2f2ee, 0, GROUND / 2 - 2, 82, 5, -GROUND - 5);
  mesh(frame, new T.SphereGeometry(6.4, 28, 18), silver, 0, GROUND + 6.4, 82);

  // Distance sensor in its white bracket.
  box(frame, 0xf6f6f2, 0, 9, 112, 60, 9, 10, 1);
  for (const s of [-1, 1]) box(frame, 0xf6f6f2, s * 28, 18, 112, 5, 24, 9, 0.8);
  box(frame, 0x1f4fae, 0, 20, 114, 53, 24, 2);
  for (const s of [-1, 1]) {
    cyl(frame, silver, s * 15, 20, 122, 9.6, 14, 'z', 44);
    cyl(frame, 0x3a3f48, s * 15, 20, 129.1, 7.8, 0.5, 'z', 40);
    ring(frame, 0xe6eaf0, s * 15, 20, 129, 8.7, 0.9, 'z');
  }
  box(frame, black, 0, 25, 106, 13, 5, 11, 0.6);

  // Rocker switch and the two indicator lights.
  box(frame, black, -61, 13, 52, 15, 15, 20, 1.2);
  const rocker = box(frame, 0x2d2d33, -69.4, 13, 52, 3, 10, 15, 1);
  rocker.rotation.z = 0.16;
  for (const [x, colour] of [[66, 0x37b35a], [-66, 0xe0483d]]) {
    cyl(frame, colour, x, 9, 76, 3.6, 8, 'x');
    mesh(frame, new T.SphereGeometry(3.6, 20, 14), colour, x + Math.sign(x) * 4, 9, 76);
  }

  const board = k.part('b', [0, 0, 0], { out: [0, 30, 0] });
  const [px, pz] = uno ? [-52, 24] : [-42, 26];
  const pack = k.part('p', [px, 0, pz], { out: [-26, 14, 0] });
  if (uno) unoAndBreadboard(board);
  else picoCarrier(board);
  battery(pack, uno);

  // Each control point rides on one part (f frame, b board, p battery), so wires bend with the kit
  // as it comes apart. Their ends never leave the pins.
  const ribbon = [0x7a4a2a, 0xe2382d, 0xf08a1d, 0xf2cf2f, 0x2f9c62, 0x2b51c4];
  const add = (id, colour, r, ...points) => id === (uno ? 'uno' : 'pico') && k.wire(colour, r, ...points);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.5;
    add('pico', ribbon[i], 1.25, ['f', x, 26, 101], ['f', x + 4, 40, 88], ['f', 30 + x, 50 + i * 0.6, 58], ['b', 24 + x, 52, 34], ['b', 4 + x, 38, 20], ['b', 2 + x * 1.2, 23, 13]);
    if (i < 4) add('uno', [0xf3f2ee, 0xc9cbd2, 0x4b3b8f, 0xe5b72a][i], 1.25, ['f', x, 26, 101], ['f', x, 46, 88], ['b', 6 + x, 50, 62], ['b', 8 + x * 2, 20, 48 - i * 5]);
  }
  for (const s of [-1, 1])
    for (const n of [0, 1]) {
      const c = n ? 0xd8322a : 0x26262b;
      add('pico', c, 1.2, ['f', s * 58, 19, -16], ['f', s * (50 - n * 3), 44, -10], ['b', s * 34, 46 + n * 4, -14], ['b', s > 0 ? 24 : -16 + n * 6, 23, s > 0 ? -24 - n * 6 : 10]);
      add('uno', c, 1.2, ['f', s * 58, 19, -16], ['f', s * 48, 46 + n * 4, 0], ['b', s * 26, 44, 20], ['b', 8 + s * 14, 20, 30 + n * 6]);
    }
  add('pico', 0xd8322a, 1.35, ['p', 25, 20, 4], ['p', 34, 40, 14], ['b', 14, 54, 26], ['b', -10, 40, 14], ['b', -18, 20, -4]);
  add('pico', 0x26262b, 1.35, ['p', 25, 20, -5], ['p', 32, 38, 0], ['b', 2, 46, 14], ['b', -12, 34, 6], ['b', -20, 20, -8]);
  add('pico', 0x2f9c62, 1.35, ['f', -60, 20, 50], ['f', -52, 44, 56], ['p', -4, 40, 12], ['b', 8, 50, 10], ['b', 24, 23, -8]);
  add('uno', 0xd8322a, 1.35, ['f', -60, 20, 50], ['f', -54, 44, 40], ['p', 6, 44, 0], ['b', -26, 40, -20], ['b', -28.5, 22, -44]);
  add('uno', 0x26262b, 1.35, ['p', 0, 18, -24], ['p', 8, 44, -26], ['b', -22, 46, -28], ['b', -28.5, 22, -56]);
  for (const n of [0, 1])
    for (const id of ['pico', 'uno'])
      add(id, n ? 0xf2cf2f : 0x7b4fb5, 1.1, ['f', 60, 10, 74 + n * 4], ['f', 50, 34 + n * 5, 64], ['b', 34, 42, 40], id === 'pico' ? ['b', 24, 23, -14 - n * 3] : ['b', 26, 20, 52 + n * 5]);
  for (const [x, z] of POSTS) k.guide(['f', x, 70, z], ['lid', x, 0, z]);
  for (const s of [-1, 1]) k.guide(['f', s * 81, AXLE.y, AXLE.z], ['wheel' + s, -s * 15, 0, 0]);
  k.anchor('lid', 'lid', -30, 5, 78);
  k.anchor('brain', 'b', uno ? 4 : 0, uno ? 20 : 24, uno ? -74 : -66);
  if (uno) k.anchor('bread', 'b', 8, 18, 58);
  k.anchor('battery', 'p', 0, 26, 0);
  k.anchor('motor', 'f', 58, 30, -40);
  k.anchor('switch', 'f', -66, 18, 52);
  k.anchor('eyes', 'f', 15, 20, 129);
  for (const { node } of Object.values(k.groups)) batch(node);
  return k;
}
