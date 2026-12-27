// Pure motion and layout maths. No DOM and no three.js, so tests/math.test.mjs can check every
// function against its closed form.

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Critically damped spring, solved exactly rather than integrated. Two half steps land in the same
// place as one whole step, so the motion is identical at 30, 60 or 120 Hz, and it can be handed a
// new target or a finger's velocity at any moment without a jump.
export function spring(x, v, target, omega, dt) {
  const a = x - target;
  const b = v + omega * a;
  const e = Math.exp(-omega * dt);
  return [target + (a + b * dt) * e, (b - omega * (a + b * dt)) * e];
}

// Free rotation after a flick: velocity decays with time constant tau.
export function glide(x, v, tau, dt) {
  const e = Math.exp(-dt / tau);
  return [x + v * tau * (1 - e), v * e];
}

// Resistance past a limit. Starts at slope c, never travels further than dim.
export function rubber(value, lo, hi, dim = 0.35, c = 0.55) {
  const edge = clamp(value, lo, hi);
  const over = Math.abs(value - edge);
  if (!over) return value;
  return edge + Math.sign(value - edge) * dim * (1 - 1 / ((over * c) / dim + 1));
}

// Where a release should settle: carry the throw forward, then take the nearest stop.
export const STOPS = [0, 0.5, 1];
export function settle(position, velocity, carry = 0.15, stops = STOPS) {
  const aim = clamp(position + velocity * carry, 0, 1);
  return stops.reduce((best, s) => (Math.abs(s - aim) < Math.abs(best - aim) ? s : best));
}

// One control runs two moves in order: the lid lifts, then the parts spread.
export const lift = (open) => clamp(open * 2, 0, 1);
export const spread = (open) => clamp(open * 2 - 1, 0, 1);

// Slide labels apart vertically. Keeps their order, their gap and the column's bounds while moving
// each as little as a single down-then-up pass allows. Returns the top of each label.
export function stack(items, height, gap = 8, key = (k) => k.y) {
  const order = items.map((_, i) => i).sort((a, b) => key(items[a]) - key(items[b]) || a - b);
  const top = [];
  let floor = 0;
  for (const i of order) {
    top[i] = Math.max(floor, items[i].y - items[i].h / 2);
    floor = top[i] + items[i].h + gap;
  }
  let ceiling = height;
  for (const i of [...order].reverse()) {
    top[i] = Math.min(top[i], ceiling - items[i].h);
    ceiling = top[i] - gap;
  }
  return top;
}

// Which side each label goes: true is right. A label keeps its side until its part is clearly past
// the middle, so nothing flickers while the robot turns. If a column would overflow, the labels
// nearest the middle move across.
export function sides(xs, mid, was = [], slack = 0, cap = Infinity) {
  const right = xs.map((x, i) => (was[i] === undefined ? x > mid : was[i] ? x > mid - slack : x > mid + slack));
  for (const s of [true, false]) {
    const crowd = xs.map((_, i) => i).filter((i) => right[i] === s).sort((a, b) => Math.abs(xs[a] - mid) - Math.abs(xs[b] - mid) || a - b);
    const room = Math.max(0, cap - (xs.length - crowd.length));
    crowd.slice(0, Math.min(room, Math.max(0, crowd.length - cap))).forEach((i) => (right[i] = !s));
  }
  return right;
}

// A leader runs level from its label, then meets the part at 45 degrees. When the part is too close
// for that, it goes straight there.
export function leader(x0, y0, x1, y1) {
  const dir = Math.sign(x1 - x0) || 1;
  const run = Math.abs(x1 - x0) - Math.abs(y1 - y0);
  return run > 0 ? [[x0, y0], [x0 + dir * run, y0], [x1, y1]] : [[x0, y0], [x1, y1]];
}

// Do two leaders cross? Each is a list of points joined by straight lines.
export function crosses(p, q) {
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 1; i < p.length; i++)
    for (let j = 1; j < q.length; j++) {
      const [a, b, c, d] = [p[i - 1], p[i], q[j - 1], q[j]];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
    }
  return false;
}
// How close a leader comes to a point.
export function clearance(path, x, y) {
  let d = Infinity;
  for (let i = 1; i < path.length; i++) {
    const [[a, b], [c, e]] = [path[i - 1], path[i]];
    const [u, v] = [c - a, e - b];
    const t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1), 0, 1);
    d = Math.min(d, Math.hypot(a + t * u - x, b + t * v - y));
  }
  return d;
}
// Stack one column of labels so their leaders cross as little as possible. items: { x, y, h, w },
// x measured inward from the column's edge. When every part sits below its label, ordering by y - x
// gives no crossings at all; when every part sits above, y + x does. tests/Stack.lean has the proof.
// A leader that skims past another part's marker looks like a crossing, so it counts as one.
export function tidy(items, height, gap = 8) {
  let best = null;
  for (const key of [(k) => k.y, (k) => k.y - k.x, (k) => k.y + k.x]) {
    const top = stack(items, height, gap, key);
    const paths = items.map((k, i) => leader(k.w + 10, top[i] + k.h / 2, k.x, k.y));
    let n = 0;
    paths.forEach((p, i) => paths.slice(0, i).forEach((q) => (n += crosses(p, q))));
    paths.forEach((p, i) => items.forEach((k, j) => j !== i && (n += clearance(p, k.x, k.y) < 12)));
    if (!best || n < best.n) best = { n, top };
  }
  return best.top;
}

// Sound covers the gap twice, out and back, at 343 m/s (34.3 cm per millisecond) in 20 °C air.
export const echoMs = (cm) => (2 * cm) / 34.3;
export const STOP_AT = 10;
export const motorsOn = (cm) => cm >= STOP_AT;

// Red light, green light. The robot scores only by moving on green and holding on red.
export function challenge(goOnGreen, goOnRed) {
  if (!goOnGreen) return goOnRed ? 'jumped' : 'stuck';
  return goOnRed ? 'passed' : 'won';
}
