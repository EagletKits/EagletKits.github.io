import * as T from 'three';
import { group, flexWire } from './parts.js';
import { lift, spread } from './motion.js';

// A kit is a set of rigid groups. Each has a home, an offset while the lid lifts (up) and an offset
// while the parts spread (out). Wires, labels and the camera frame all follow those same numbers,
// so nothing can come loose from the part it belongs to.
export function rig(root, { lid = false, pivot = 34, ground }) {
  const groups = {};
  const wires = [];
  const routes = [];
  const guides = [];
  const anchors = {};
  let bounds;
  const phase = (open) => (lid ? [lift(open), spread(open)] : [0, open]);
  const at = (g, open) => {
    const [u, o] = phase(open);
    return g.home.map((h, k) => h + g.up[k] * u + g.out[k] * o);
  };
  const api = {
    root, lid, ground, groups, wires, routes,
    part(name, home = [0, 0, 0], { out = [0, 0, 0], up = [0, 0, 0], round } = {}) {
      const node = group(root, ...home);
      groups[name] = { node, home, out, up, round };
      return node;
    },
    // points: [group, x, y, z] in that group's own space.
    wire(colour, r, ...points) {
      routes.push(points);
      wires.push(flexWire(root, colour, points, r));
    },
    // Several wires side by side. place(i, k) returns the points of wire i, k being its offset from the middle.
    loom: (colours, r, gap, place) => colours.forEach((c, i) => api.wire(c, r, ...place((i - (colours.length - 1) / 2) * gap, i))),
    anchor: (id, name, x, y, z) => (anchors[id] = [name, x, y, z]),
    guide: (a, b) => guides.push({ a, b, line: dashed(root) }),
    pivot: (open) => pivot + phase(open)[0] * 36,
    phase,
    pose(open) {
      const shift = {};
      for (const [name, g] of Object.entries(groups)) {
        shift[name] = at(g, open);
        g.node.position.set(...shift[name]);
      }
      wires.forEach((w) => w.update(shift));
      guides.forEach(({ a, b, line }) => {
        const p = a.slice(1).map((v, k) => v + shift[a[0]][k]);
        const q = b.slice(1).map((v, k) => v + shift[b[0]][k]);
        line.between(p, q, Math.hypot(...p.map((v, k) => v - q[k])) > 14);
      });
    },
    anchors(open) {
      const out = {};
      for (const [id, [name, ...p]] of Object.entries(anchors)) out[id] = at(groups[name], open).map((v, k) => v + p[k]);
      return out;
    },
    // Every group's extreme points for a pose, for framing. Wheels are round, everything else a box.
    corners(open) {
      bounds ||= Object.values(groups).map((g) => {
        const was = g.node.position.clone();
        g.node.position.set(0, 0, 0);
        root.updateWorldMatrix(true, false);
        g.node.updateWorldMatrix(false, true);
        const b = new T.Box3().setFromObject(g.node, true);
        const inv = root.matrixWorld.clone().invert();
        b.applyMatrix4(inv);
        g.node.position.copy(was);
        const pts = [];
        if (b.isEmpty()) return [g, pts];
        const c = b.getCenter(new T.Vector3());
        const r = (b.max.y - b.min.y) / 2;
        for (const x of [b.min.x, b.max.x]) {
          if (g.round) for (let k = 0; k < 16; k++) pts.push([x, c.y + r * Math.sin((k * Math.PI) / 8), c.z + r * Math.cos((k * Math.PI) / 8)]);
          else for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push([x, y, z]);
        }
        return [g, pts];
      });
      const all = bounds.flatMap(([g, pts]) => {
        const p = at(g, open);
        return pts.map((q) => q.map((v, k) => v + p[k]));
      });
      // Tall loops of wire count too.
      for (const path of routes) for (const [name, ...q] of path) all.push(at(groups[name], open).map((v, k) => v + q[k]));
      return all;
    },
    lidY: (open) => (lid ? at(groups.lid, open)[1] + 4 : 0),
  };
  return api;
}

function dashed(root) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
  const line = new T.LineSegments(geo, new T.LineDashedMaterial({ color: 0xffffff, dashSize: 4, gapSize: 3.4 }));
  line.frustumCulled = false;
  root.add(line);
  return {
    between(a, b, show) {
      line.visible = show;
      if (!show) return;
      geo.attributes.position.array.set([...a, ...b]);
      geo.attributes.position.needsUpdate = true;
      line.computeLineDistances();
    },
  };
}
