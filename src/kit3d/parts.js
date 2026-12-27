import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const black = 0x1d1e24,
  white = 0xfaf7ee,
  gold = 0xf6b441,
  silver = 0xbcc8da,
  rubber = 0x1c1c1c;
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const materials = new Map();
export function mat(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c)) {
    const metal = c === gold || c === silver;
    materials.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: metal ? 0.32 : 0.65,
        metalness: metal ? 0.63 : 0.04,
      }),
    );
  }
  return materials.get(c);
}
export function texture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function mesh(g, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat(m));
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
export function box(g, m, x, y, z, w, h, d, r = 0) {
  return mesh(g, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z);
}
export function cyl(g, m, x, y, z, r, h, axis = 'y', sides = 32) {
  const a = mesh(g, new T.CylinderGeometry(r, r, h, sides), m, x, y, z);
  if (axis === 'x') a.rotation.z = Math.PI / 2;
  if (axis === 'z') a.rotation.x = Math.PI / 2;
  return a;
}
export function ring(g, m, x, y, z, r, t, axis = 'y') {
  const a = mesh(g, new T.TorusGeometry(r, t, 10, 56), m, x, y, z);
  if (axis === 'x') a.rotation.y = Math.PI / 2;
  if (axis === 'y') a.rotation.x = Math.PI / 2;
  return a;
}
// A hollow round section, turned about the x axis. points: [radius, x] pairs.
export function turned(g, m, points, sides = 72) {
  const o = mesh(g, new T.LatheGeometry(points.map((p) => new T.Vector2(...p)), sides), m);
  o.rotation.z = -Math.PI / 2;
  return o;
}
export function surface(g, map, x, y, z, w, d) {
  const plane = mesh(
    g,
    new T.PlaneGeometry(w, d),
    new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.64 }),
    x,
    y,
    z,
  );
  plane.rotation.x = -Math.PI / 2;
  plane.castShadow = false;
  return plane;
}
// A tube whose control points can each follow a different part. Geometry is rewritten in place.
export function flexWire(root, colour, points, r) {
  const N = 34, S = 7;
  const pos = new Float32Array((N + 1) * S * 3);
  const normal = new Float32Array((N + 1) * S * 3);
  const index = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < S; j++) {
      const a = i * S + j, b = i * S + ((j + 1) % S), c = a + S, d = b + S;
      index.push(a, b, c, b, d, c);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.BufferAttribute(normal, 3));
  geo.setIndex(index);
  const m = mesh(root, geo, colour);
  m.frustumCulled = false;
  const vectors = points.map(() => new T.Vector3());
  const curve = new T.CatmullRomCurve3(vectors, false, 'centripetal');
  const p = new T.Vector3(), t = new T.Vector3(), n = new T.Vector3(), b = new T.Vector3();
  return {
    mesh: m,
    update(shift) {
      points.forEach(([part, x, y, z], i) => {
        const s = shift[part];
        vectors[i].set(x + s[0], y + s[1], z + s[2]);
      });
      n.set(0.31, 0.2, 0.93);
      for (let i = 0; i <= N; i++) {
        curve.getPoint(i / N, p);
        curve.getTangent(i / N, t);
        // Carry the previous ring's normal along so the tube never twists.
        n.addScaledVector(t, -n.dot(t)).normalize();
        b.crossVectors(t, n);
        for (let j = 0; j < S; j++) {
          const a = (j / S) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * S + j) * 3;
          for (const [o, axis] of [[0, 'x'], [1, 'y'], [2, 'z']]) {
            const v = n[axis] * c + b[axis] * s;
            normal[k + o] = v;
            pos[k + o] = p[axis] + v * r;
          }
        }
      }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    },
  };
}
// Batch static hardware within each moving subassembly.
export function batch(g) {
  const batches = new Map();
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material) || o.material.transparent) return;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!batches.has(o.material)) batches.set(o.material, []);
    batches.get(o.material).push({ geo, o });
  });
  for (const [m, items] of batches) {
    const merged = mergeGeometries(items.map((i) => i.geo));
    if (!merged) throw new Error('Incompatible part geometry');
    items.forEach(({ o, geo }) => {
      o.removeFromParent();
      geo.dispose();
    });
    mesh(g, merged, m);
  }
  return g;
}
