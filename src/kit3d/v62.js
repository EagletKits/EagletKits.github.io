// The V6.2 kit. The base, posts and printed mounts are the real CAD, and every part sits where the
// kit's assembly file puts it. x is the CAD's -X, y its Z, z its Y. The numbers are millimetres.
import * as T from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { silver, black, gold, cyl, box, batch, mat } from './parts.js';
import * as h from './hardware.js';
import { rig } from './rig.js';
import { pcb, XH, QT, FEMALE } from './board.js';
import chassis from './v62/chassis.json';

const PINK = 0xf08d9b, BLUE = 0x2f62c8;
const K = { black: 0x1f2024, red: 0xd8322a, yellow: 0xf2c222, white: 0xf1efe8, blue: 0x2b5fd0 };
export const GROUND = -10.25;
export const BASE = { w: 152.4, z0: -107.44, z1: 108.46, t: 8 };
export const POSTS = [[-59.7, 91.95], [59.7, 91.95], [-59.7, -90.93], [59.7, -90.93]];
export const SHOULDER = 50.9;
export const WHEEL = [90, 22.25, -37.9];
export const DIAL = [57, 8, 14];
export const BOARD_AT = [0, 18.8, -17.74];

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
function cad(name) {
  const { p, i } = chassis[name];
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(p)), (v) => v / 100), 3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(i)), 1));
  const out = toCreasedNormals(geo, 0.6);
  out.setAttribute('uv', new T.BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2));
  return out;
}
function add(g, geo, m) {
  const o = new T.Mesh(geo, m);
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  return o;
}
// The CAD base, birch on its two faces and burnt along every laser cut.
function base(g) {
  const geo = cad('base');
  const { position: p, normal: n, uv } = geo.attributes;
  const face = [], edge = [];
  for (let i = 0; i < p.count; i += 3) (Math.abs(n.getY(i)) > 0.9 ? face : edge).push(i, i + 1, i + 2);
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / BASE.w + 0.5, (BASE.z1 - p.getZ(i)) / (BASE.z1 - BASE.z0));
  geo.setIndex([...face, ...edge]);
  geo.addGroup(0, face.length, 0);
  geo.addGroup(face.length, edge.length, 1);
  add(g, geo, [new T.MeshStandardMaterial({ map: h.birch(1000, 1417, { seed: 29 }), roughness: 0.82 }), new T.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.9 })]);
}

export function v62(root) {
  const k = rig(root, { lid: true, ground: GROUND, pivot: 28 });

  const frame = k.part('base');
  base(frame);
  for (const n of ['postFL', 'postFR', 'postRL', 'postRR', 'mountA', 'mountB']) add(frame, cad(n), mat(PINK));
  for (const n of ['bracket', 'insert', 'clip']) add(frame, cad(n), mat(BLUE));
  // The CAD stand is 7 mm too tall for these wheels, so this one is cut down until the robot sits level.
  add(frame, cad('stand').scale(1, -GROUND / 17.5, 1), mat(PINK));
  for (const s of [-1, 1]) box(frame, PINK, s * 21, 26, 92.5, 5, 36, 4, 0.6);
  for (const x of [-34.1, 34.1]) for (const z of [28.26, -63.74]) cyl(frame, gold, x, 13, z, 2.9, 10, 'y', 6);

  // The two slots the line-sensor cables drop through.
  for (const x of [-32, 32]) box(frame, 0x24170e, x, 7.96, 42.5, 11, 0.2, 7);

  const lid = k.part('lid', [0, SHOULDER, 0], { up: [0, 116, 0], out: [0, 26, 0] });
  const [W, H] = [1000, 1417];
  const cut = 12.7, hw = BASE.w / 2, { z0, z1 } = BASE;
  k.lidPlate = h.plate(lid, [[-hw, z0], [hw, z0], [hw, z1 - cut], [hw - cut, z1], [-hw + cut, z1], [-hw, z1 - cut]], 4, {
    holes: POSTS, hole: 7.9, w: BASE.w, z0, z1,
    // The face is seen from the front, so the hatchling stands the right way up for someone in front of it.
    map: h.birch(W, H, { paint: (c) => h.chick(c, W / 2, H * 0.52, 1.02) }),
  });

  for (const s of [-1, 1]) {
    h.motor(k.part('motor' + s, [s * 63.5, WHEEL[1], WHEEL[2]], { out: [s * 26, 0, 0] }), -1);
    h.wheel(k.part('wheel' + s, [s * WHEEL[0], WHEEL[1], WHEEL[2]], { out: [s * 60, 0, 0], round: true }));
  }

  const board = k.part('board', BOARD_AT, { out: [0, 26, 0] });
  pcb(board).rotation.y = Math.PI;
  for (const x of [4, 72.2]) for (const z of [4, 96]) cyl(board, silver, x - 38.1, 1.5, 50 - z, 2.7, 1.6, 'y', 28);
  // Board millimetres to this group's space.
  const b = ([x, z], y = 0, dx = 0, dz = 0) => ['board', 38.1 - x + dx, y, 50 - z + dz];
  for (const [x, z, n, run] of Object.values(XH)) h.xhPlug(board, 38.1 - x, 0.8, 50 - z, n, run);
  for (const [x, z] of [FEMALE.M1, FEMALE.M2]) box(board, black, 38.1 - x, 12.4, 50 - z, 5.1, 12, 2.5, 0.3);
  for (const [x, z] of Object.values(QT)) box(board, black, 38.1 - x, 2.4, 50 - z + 3.4, 4.8, 2.2, 3.6, 0.3);

  const sonar = k.part('sonar', [0, 34, 95.5], { out: [0, 0, 34] });
  h.sonar(sonar);
  box(sonar, 0xf2efe6, 0, -15.4, -2, 11, 6, 4.6, 0.4);

  const colour = k.part('colour', [45, 29, 73], { out: [-4, 4, 46] });
  h.stemma(h.at(colour, 0, 0, 0, 0, Math.PI / 2), 'APDS-9960', true);
  const tilt = k.part('tilt', [-15, 45.4, -20], { up: [0, 30, 0], out: [22, 26, -8] });
  h.stemma(h.at(tilt, 0, 0, 0, Math.PI), 'LSM6DS3TR-C', false);
  const ear = k.part('ear', [-54, 22.8, 13.26], { out: [-30, 26, 0] });
  h.ear(h.at(ear, 0, 0, 0, Math.PI));
  for (const s of [-1, 1]) h.lineEye(k.part('line' + s, [s * 18, -1.2, 90], { out: [s * 15, 0, 58] }));
  const lamps = k.part('lamps', [0, 9.4, 78], { out: [-8, 0, 0] });
  h.lights(lamps, [0xff4b3e, 0xff9d2e, 0xffd83a, 0x59d86b, 0x35c9d6, 0x3f86ff, 0x8a62ff, 0xff62b8]);
  const pack = k.part('pack', [-24, 8, -86], { out: [-6, 0, -44] });
  h.aaPack(pack);
  const push = k.part('push', [35, 8, -100], { out: [14, 0, -34] });
  h.push(push);
  // On the free patch of deck beside the board, next to its own connector and under the lid.
  h.dial(k.part('dial', DIAL, { out: [40, 0, 12] }), PINK);

  // Cables follow the assembly file's routes. Each control point rides on the part it belongs to.
  const cross = (n) => (n > 0 ? 1 : 0);
  k.loom([K.black, K.white, K.yellow, K.red], 0.62, 2.5, (d, i) => [b(XH.J1, 10, d), b(XH.J1, 17, d * 0.8, 3), ['base', d * 0.7, 30, 50], ['base', d * 0.6, 12.5 + cross(d), 68], ['sonar', d * 0.7, -22, -8], ['sonar', d, -18, -2]]);
  for (const s of [1, -1]) {
    const J = s > 0 ? XH.J7 : XH.J8;
    k.loom([K.black, K.red, K.yellow], 0.62, 2.5, (d) => [b(J, 10, d), b(J, 16, d * 0.8, 5), ['base', s * 32 + d * 0.6, 20, 41], ['base', s * 32 + d * 0.5, -1.6, 44], ['base', s * 22 + d * 0.6, -2.4, 62], ['line' + s, d, 0.6, -21], ['line' + s, d, 0.9, -15]]);
  }
  const qt = [K.black, K.red, K.blue, K.yellow];
  k.loom(qt, 0.5, 1, (d) => [b(QT.J5, 2.4, d, 4), b(QT.J5, 5, d, 12), ['base', 32 + d, 24, 52], ['colour', -22, d * 0.8, -8], ['colour', -17, d, -2.4], ['colour', -12, d, -2.4]]);
  k.loom(qt, 0.5, 1, (d) => [b(QT.J6, 2.4, d, 4), b(QT.J6, 8, d, 11), b(QT.J6, 20, d - 10, 14), ['tilt', -22, -6, d + 2], ['tilt', -17, -2, d], ['tilt', -12, -2.4, d]]);
  k.loom([K.black, K.red, K.white], 0.62, 2.5, (d) => [b(XH.J10, 10, d), b(XH.J10, 18, d * 0.7, 6), ['board', -28 + d * 0.6, 17, 34], ['base', -34 + d * 0.5, 24, 56], ['lamps', -30, 2, d * 0.8], ['lamps', -23.5, 0.9, d]]);
  k.loom([K.black, K.red], 0.75, 2.5, (d) => [b(XH.BT1, 10, d), b(XH.BT1, 20, d, -5), ['pack', 20 + d, 40, 12], ['pack', 28 + d, 32, 6], ['pack', 29, 26, d * 2]]);
  k.loom([K.black, K.red], 0.75, 2.5, (d) => [b(XH.SW1, 10, d), b(XH.SW1, 24, d, -7), ['base', 14 + d, 44, -74], ['push', -6 + d, 16, 12], ['push', d, 5, 9], ['push', d, 3, 4]]);
  for (const s of [1, -1]) {
    const M = s > 0 ? FEMALE.M1 : FEMALE.M2;
    k.loom([K.black, K.red], 0.7, 2.5, (d) => [b(M, 18, d), b(M, 28, d + s * 3, -3), ['motor' + s, -s * 14 + d, 22, -50], ['motor' + s, d * 1.4, 12, -57], ['motor' + s, d * 2.5, 0, -47]]);
  }
  k.loom([K.black, K.red, K.yellow], 0.62, 2, (d) => [b(XH.J11, 10, 0, d * 1.25), b(XH.J11, 17, -3, d + 3), ['dial', -14 + d * 0.4, 19, -24 + d], ['dial', d, 9, -21], ['dial', d, 4.8, -12.6]]);

  for (const [x, z] of POSTS) k.guide(['base', x, 58, z], ['lid', x, 0, z]);
  for (const s of [-1, 1]) k.guide(['motor' + s, s * 18, 0, 0], ['wheel' + s, -s * 14, 0, 0]);
  k.guide(['base', 0, 34, 97], ['sonar', 0, 0, -3]);

  k.anchor('board', 'board', 16, 4, -14);
  k.anchor('sonar', 'sonar', 13, 0, 12.8);
  k.anchor('colour', 'colour', 0, 0, 1);
  k.anchor('line', 'line1', 0, 1, 6);
  k.anchor('ear', 'ear', -11.4, 7, 0);
  k.anchor('tilt', 'tilt', 4, 1, 0);
  k.anchor('lamps', 'lamps', 6, 2.6, 0);
  k.anchor('dial', 'dial', 0, 28, 0);
  k.anchor('battery', 'pack', 20, 29, 11);
  k.anchor('motor', 'motor1', 0, 11, -8);

  for (const { node } of Object.values(k.groups)) batch(node);
  return k;
}
