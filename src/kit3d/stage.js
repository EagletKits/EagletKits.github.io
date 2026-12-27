import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { group, texture } from './parts.js';
import { MODELS } from './models.js';
import { pcb, artwork } from './board.js';
import { clamp, spring, glide, rubber, settle, tidy, sides } from './motion.js';

const DIST = 900;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// One hidden WebGL context renders every view. Each view copies its picture on to a plain 2D
// canvas, so adding a second model to the page never adds a second context.
export function createEngine(onLost, onRestored) {
  const gl = document.createElement('canvas');
  const renderer = new T.WebGLRenderer({ canvas: gl, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setPixelRatio(1);
  const views = new Set();
  let frame = 0;
  let last = 0;
  let lost = false;
  // Nothing is drawn until the board's artwork has decoded, so it never flashes up blank.
  let ready = false;
  artwork.then(() => {
    ready = true;
    for (const v of views) v.wake();
  });
  function environment() {
    const pm = new T.PMREMGenerator(renderer);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    for (const v of views) v.scene.environment = env;
    return env;
  }
  let env = null;
  gl.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    frame = 0;
    onLost();
  });
  gl.addEventListener('webglcontextrestored', () => {
    lost = false;
    env = environment();
    onRestored();
    for (const v of views) v.wake();
  });
  function tick(now) {
    frame = 0;
    if (lost) return;
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    let busy = false;
    for (const v of views) if (v.awake && v.visible && v.W && v.H) busy = v.step(dt) || busy;
    if (busy) request();
  }
  function request() {
    if (!frame && !lost && ready) {
      if (performance.now() - last > 60) last = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    }
  }
  return {
    gl,
    renderer,
    request,
    add(view) {
      views.add(view);
      if (!env) env = environment();
      view.scene.environment = env;
    },
    paint(view, W, H) {
      const size = renderer.getSize(new T.Vector2());
      if (size.x < W || size.y < H) renderer.setSize(Math.max(size.x, W), Math.max(size.y, H), false);
      const full = renderer.getSize(size);
      renderer.setViewport(0, 0, W, H);
      renderer.setScissor(0, 0, W, H);
      renderer.setScissorTest(true);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(view.scene, view.camera);
      view.ctx.clearRect(0, 0, W, H);
      view.ctx.drawImage(gl, 0, full.y - H, W, H, 0, 0, W, H);
    },
  };
}

function lights(scene) {
  const key = new T.DirectionalLight(0xfff4e2, 1.5);
  key.position.set(-230, 420, 190);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -240, right: 240, top: 250, bottom: -240, near: 10, far: 1000 });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.6;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 4;
  const rim = new T.DirectionalLight(0xd6e6ff, 0.8);
  rim.position.set(160, 200, -240);
  scene.add(key, rim, new T.HemisphereLight(0xffffff, 0xb8c4dc, 0.22));
  scene.environmentIntensity = 0.46;
}

let blob;
function shade(parent, w, d, x, z) {
  blob ||= texture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, '#060d1ccc');
    g.addColorStop(0.5, '#060d1c66');
    g.addColorStop(1, '#060d1c00');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const o = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }),
  );
  o.position.set(x, 0, z);
  o.rotation.x = -Math.PI / 2;
  parent.add(o);
  return o;
}

// Shared behaviour: orbit by drag, coast after a flick, spring home.
class View {
  constructor(engine, canvas, rest, lazy = false) {
    this.engine = engine;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scene = new T.Scene();
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2400);
    lights(this.scene);
    this.rest = rest;
    this.yaw = rest.yaw;
    this.pitch = rest.pitch;
    this.vy = this.vp = 0;
    this.mode = 'rest'; // rest | held | coast | home
    this.visible = !lazy;
    this.awake = true;
    this.pointer = null;
    this.listen();
    engine.add(this);
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.wake();
    }).observe(canvas);
    new ResizeObserver(() => this.resize()).observe(canvas);
  }
  wake() {
    this.awake = true;
    this.engine.request();
  }
  resize() {
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2, 2600 / Math.max(this.w, 1));
    this.W = Math.round(this.w * dpr);
    this.H = Math.round(this.h * dpr);
    if (!this.W || !this.H) return;
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    // Resizing clears a canvas, so repaint in the same frame rather than flash empty.
    if (this.painted && this.visible) this.step(0.001);
    this.wake();
  }
  // Camera for a pose. It turns about (0, cy, 0); ox and oy slide the picture without moving that
  // pivot. Takes everything it needs, so pointer maths can ask "where would this land?".
  aim({ span, cy, ox = 0, oy = 0 }, camera = this.camera) {
    const { yaw, pitch } = this;
    const r = this.w / this.h;
    Object.assign(camera, { top: oy + span / 2, bottom: oy - span / 2, right: ox + (span * r) / 2, left: ox - (span * r) / 2 });
    camera.position.set(
      DIST * Math.sin(yaw) * Math.cos(pitch),
      cy + DIST * Math.sin(pitch),
      DIST * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, cy, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  project(p, camera = this.camera) {
    const v = new T.Vector3(...p).project(camera);
    return [((1 + v.x) * this.w) / 2, ((1 - v.y) * this.h) / 2];
  }
  turn(dt) {
    const [lo, hi] = this.rest.limits;
    if (this.mode === 'coast') {
      if (reduced.matches) {
        this.pitch = clamp(this.pitch, lo, hi);
        this.vy = this.vp = 0;
      } else {
        [this.yaw, this.vy] = glide(this.yaw, this.vy, 0.32, dt);
        const inside = this.pitch >= lo && this.pitch <= hi;
        if (inside) [this.pitch, this.vp] = glide(this.pitch, this.vp, 0.2, dt);
        else [this.pitch, this.vp] = spring(this.pitch, this.vp, clamp(this.pitch, lo, hi), 16, dt);
      }
      const still = Math.abs(this.vy) + Math.abs(this.vp) < 0.004;
      if (still && this.pitch > lo - 0.001 && this.pitch < hi + 0.001) this.mode = 'rest';
    } else if (this.mode === 'home') {
      const turns = Math.round((this.yaw - this.rest.yaw) / (2 * Math.PI)) * 2 * Math.PI;
      const goal = this.rest.yaw + turns;
      if (reduced.matches) {
        this.yaw = this.rest.yaw;
        this.pitch = this.rest.pitch;
      } else {
        [this.yaw, this.vy] = spring(this.yaw, this.vy, goal, 11, dt);
        [this.pitch, this.vp] = spring(this.pitch, this.vp, this.rest.pitch, 11, dt);
      }
      if (Math.abs(this.yaw - goal) + Math.abs(this.pitch - this.rest.pitch) + Math.abs(this.vy) < 0.002) {
        this.yaw = this.rest.yaw;
        this.pitch = this.rest.pitch;
        this.vy = this.vp = 0;
        this.mode = 'rest';
      }
    }
    return this.mode === 'coast' || this.mode === 'home';
  }
  get turned() {
    return Math.abs(this.yaw - this.rest.yaw) + Math.abs(this.pitch - this.rest.pitch) > 0.02;
  }
  home() {
    this.mode = 'home';
    this.wake();
  }
  nudge(yaw, pitch) {
    this.mode = 'rest';
    this.vy = this.vp = 0;
    this.yaw += yaw;
    this.pitch = clamp(this.pitch + pitch, ...this.rest.limits);
    this.wake();
  }
  local(e) {
    const r = this.canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  listen() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      if (this.pointer || (e.pointerType === 'mouse' && e.button)) return;
      const [x, y] = this.local(e);
      this.pointer = { id: e.pointerId, x, y, yaw: this.yaw, pitch: this.pitch, trail: [], grab: this.pick(x, y, e), axis: null };
      c.setPointerCapture(e.pointerId);
      if (this.pointer.grab) this.catch();
      this.mode = 'held';
      this.vy = this.vp = 0;
      c.dataset.held = '';
      this.track(e, this.yaw, this.pitch);
    });
    c.addEventListener('pointermove', (e) => {
      const p = this.pointer;
      if (!p) return this.hover?.(e);
      if (e.pointerId !== p.id) return;
      const [x, y] = this.local(e);
      const dx = x - p.x;
      const dy = y - p.y;
      if (p.grab && !p.axis) {
        if (Math.hypot(dx, dy) < 5) return;
        p.axis = Math.abs(dy) > Math.abs(dx) ? 'pull' : 'turn';
        if (p.axis === 'pull') this.pullStart(p);
      }
      if (p.axis === 'pull') this.pull(x, y, e.timeStamp);
      else {
        this.yaw = p.yaw - dx * 0.0085;
        // Touch keeps vertical movement for scrolling the page.
        if (e.pointerType !== 'touch') this.pitch = rubber(p.pitch + dy * 0.0065, ...this.rest.limits);
        this.track(e, this.yaw, this.pitch);
      }
      this.wake();
    });
    const end = (e) => {
      const p = this.pointer;
      if (!p || e.pointerId !== p.id) return;
      this.pointer = null;
      delete c.dataset.held;
      if (p.axis === 'pull') this.letGo(e.timeStamp);
      else {
        if (p.grab) this.uncatch();
        const t = p.trail.filter((k) => e.timeStamp - k[0] < 90);
        const [a, b] = [t[0], t[t.length - 1]];
        const span = a && b ? (b[0] - a[0]) / 1000 : 0;
        if (span > 0.008 && e.type !== 'pointercancel') {
          this.vy = clamp((b[1] - a[1]) / span, -9, 9);
          this.vp = clamp((b[2] - a[2]) / span, -5, 5);
        }
      }
      this.mode = 'coast';
      this.wake();
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('lostpointercapture', end);
    c.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key];
      if (step) this.nudge(...step);
      else if (e.key === 'Home') {
        this.yaw = this.rest.yaw;
        this.pitch = this.rest.pitch;
        this.mode = 'rest';
        this.wake();
      } else return;
      e.preventDefault();
    });
  }
  track(e, yaw, pitch) {
    this.pointer.trail.push([e.timeStamp, yaw, pitch]);
    if (this.pointer.trail.length > 12) this.pointer.trail.shift();
  }
  pick() {
    return false;
  }
  catch() {}
  uncatch() {}
}

// Shows one kit at a time from MODELS. Kits are built the first time they're asked for.
export class KitView extends View {
  constructor(engine, canvas, opts) {
    super(engine, canvas, { yaw: 0.88, pitch: 0.56, limits: [0.1, 1.5] }, opts.lazy);
    this.opts = opts;
    this.shelf = {};
    this.id = opts.model;
    this.open = opts.open;
    this.vo = 0;
    this.goal = opts.open;
    this.scrub = false;
    this.drop = 0;
    this.vd = 0;
    this.side = {};
    this.ray = new T.Raycaster();
    this.probe = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2400);
  }
  get item() {
    return (this.shelf[this.id] ||= this.stock(this.id));
  }
  get robot() {
    return this.item.robot;
  }
  stock(id) {
    const node = group(this.scene);
    const kit = group(node);
    const robot = MODELS[id](kit);
    robot.pose(0);
    // Soft shadows on the floor, sized from the kit itself.
    const pts = robot.corners(0);
    const span = (k) => [Math.min(...pts.map((p) => p[k])), Math.max(...pts.map((p) => p[k]))];
    const [x, z] = [span(0), span(2)];
    const floor = group(node, 0, robot.ground, 0);
    const shadow = shade(floor, (x[1] - x[0]) * 1.3, (z[1] - z[0]) * 1.3, (x[0] + x[1]) / 2, (z[0] + z[1]) / 2);
    const wheels = ['wheel-1', 'wheel1'].map((n) => robot.groups[n]);
    const contacts = wheels.map((g) => shade(floor, 54, 90, g.home[0], g.home[2]));
    return { node, kit, robot, shadow, contacts, wheels };
  }
  // Swap in another kit. It starts just above the floor and settles; swapping again mid-fall keeps
  // the height it has reached, so quick switching never jumps.
  show(id, open = 0) {
    if (id === this.id) return;
    this.id = id;
    this.side = {};
    this.scrub = false;
    this.open = this.goal = open;
    this.vo = 0;
    if (!reduced.matches) {
      this.drop = Math.max(this.drop, 34);
      this.vd = Math.min(this.vd, 0);
    }
    this.wake();
  }
  // Frame the kit so every pose fits, wide or tall.
  framing(open) {
    const free = this.opts.inset(this.w, this.h, open);
    const cy = this.robot.pivot(open);
    const { yaw, pitch } = this.rest;
    // Project the kit's outer corners on to the screen axes of the resting view.
    let l = Infinity, r = -Infinity, b = Infinity, t = -Infinity;
    for (const [x, y, z] of this.robot.corners(open)) {
      const u = x * Math.cos(yaw) - z * Math.sin(yaw);
      const v = (y - cy) * Math.cos(pitch) - (x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.sin(pitch);
      l = Math.min(l, u);
      r = Math.max(r, u);
      b = Math.min(b, v);
      t = Math.max(t, v);
    }
    const fw = Math.max(160, this.w - free.left - free.right);
    const fh = Math.max(120, this.h - free.top - free.bottom);
    const unit = Math.max((r - l) / fw, (t - b) / fh); // world units per pixel
    return {
      span: unit * this.h,
      cy,
      ox: (l + r) / 2 - (free.left + fw / 2 - this.w / 2) * unit,
      oy: (b + t) / 2 + (free.top + fh / 2 - this.h / 2) * unit,
    };
  }
  goTo(open, instant) {
    this.goal = open;
    this.scrub = false;
    if (instant || reduced.matches) {
      this.open = open;
      this.vo = 0;
    }
    this.wake();
  }
  scrubTo(open, stamp = performance.now()) {
    this.scrub = true;
    this.mark(open, stamp);
    this.open = this.goal = open;
    this.wake();
  }
  mark(open, stamp) {
    this.trail = (this.trail || []).filter((k) => stamp - k[0] < 90);
    this.trail.push([stamp, open]);
  }
  // Only movement in the last 90 ms counts as a throw. Holding still and then letting go is not one.
  letGo(stamp = performance.now()) {
    const t = (this.trail || []).filter((k) => stamp - k[0] < 90);
    const span = t.length > 1 ? (t[t.length - 1][0] - t[0][0]) / 1000 : 0;
    this.vo = span > 0.008 ? clamp((t[t.length - 1][1] - t[0][1]) / span, -6, 6) : 0;
    this.trail = [];
    this.goTo(settle(this.open, this.vo, 0.15, this.robot.lid ? undefined : [0, 1]));
  }
  pick(x, y, e) {
    if (e.pointerType === 'touch' || !this.robot.lid) return false;
    return this.overLid(x, y);
  }
  overLid(x, y) {
    this.ray.setFromCamera(new T.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    const hits = this.ray.intersectObject(this.item.kit, true);
    return hits.length > 0 && hits[0].object === this.robot.lidPlate;
  }
  hover(e) {
    if (e.pointerType !== 'mouse') return;
    const over = this.robot.lid && this.overLid(...this.local(e));
    if (over) this.canvas.dataset.lid = '';
    else delete this.canvas.dataset.lid;
  }
  lidScreenY(open) {
    this.aim(this.framing(open), this.probe);
    return this.project([0, this.robot.lidY(open), 0], this.probe)[1];
  }
  pullStart(p) {
    p.open = this.open;
    p.from = this.lidScreenY(Math.min(this.open, 0.5));
    this.trail = [];
  }
  // Pressing on a moving lid stops it in the hand. If the press turns out to be a click or a turn,
  // the lid carries on to where it was going.
  catch() {
    this.caught = this.goal;
    this.scrub = true;
    this.vo = 0;
  }
  uncatch() {
    this.goTo(this.caught);
  }
  // Keep the lid under the pointer: solve for the opening whose lid lands at the pointer's height.
  pull(x, y, stamp) {
    const p = this.pointer;
    const dy = y - p.y;
    const want = p.from + dy + (p.open > 0.5 ? (p.open - 0.5) * -260 : 0);
    let lo = 0;
    let hi = 0.5;
    const top = this.lidScreenY(0.5);
    let open;
    if (want >= this.lidScreenY(0)) open = 0;
    else if (want <= top) open = clamp(0.5 + (top - want) / 260, 0.5, 1);
    else {
      for (let i = 0; i < 22; i++) {
        const mid = (lo + hi) / 2;
        if (this.lidScreenY(mid) > want) lo = mid;
        else hi = mid;
      }
      open = (lo + hi) / 2;
    }
    this.scrubTo(open, stamp);
  }
  step(dt) {
    let busy = this.turn(dt);
    if (!this.scrub && (this.open !== this.goal || this.vo)) {
      [this.open, this.vo] = spring(this.open, this.vo, this.goal, 8.5, dt);
      if (Math.abs(this.open - this.goal) < 0.0006 && Math.abs(this.vo) < 0.004) {
        this.open = this.goal;
        this.vo = 0;
      } else busy = true;
    }
    if (this.drop) {
      [this.drop, this.vd] = spring(this.drop, this.vd, 0, 17, dt);
      if (this.drop < 0.05) this.drop = this.vd = 0;
      else busy = true;
    }
    const open = clamp(this.open, 0, 1);
    const now = this.item;
    for (const k of Object.values(this.shelf)) k.node.visible = k === now;
    now.robot.pose(open);
    now.kit.position.y = this.drop;
    const [up, out] = now.robot.phase(open);
    const near = 1 - this.drop / 80;
    now.shadow.material.opacity = (0.9 - up * 0.2) * near;
    now.contacts.forEach((o, i) => {
      o.position.x = now.wheels[i].home[0] + now.wheels[i].out[0] * out;
      o.material.opacity = near;
    });
    this.aim(this.framing(open));
    this.engine.paint(this, this.W, this.H);
    this.painted = true;
    this.opts.after(this, open);
    this.awake = busy;
    return busy;
  }
  // Leader lines for the visible labels. Sides stick until a part is clearly past the middle, so
  // labels don't flicker while the robot turns.
  leaders(items) {
    const at = this.robot.anchors(clamp(this.open, 0, 1));
    const { top, bottom } = this.opts.column(this.h);
    const spots = items.map((it) => this.project(at[it.part]));
    const cap = Math.floor((this.h - top - bottom + 6) / (Math.max(...items.map((it) => it.h)) + 6));
    const right = sides(spots.map((p) => p[0]), this.w / 2, items.map((it) => this.side[it.part]), this.w * 0.06, cap);
    const list = items.map((it, i) => {
      this.side[it.part] = right[i];
      return { ...it, x: spots[i][0], y: spots[i][1] - top, right: right[i] };
    });
    for (const right of [false, true]) {
      const col = list.filter((k) => k.right === right);
      const edge = this.opts.edge();
      const tops = tidy(col.map((k) => ({ ...k, x: (right ? this.w - k.x : k.x) - edge })), this.h - top - bottom, 6);
      col.forEach((k, i) => (k.top = tops[i] + top));
    }
    list.forEach((k) => (k.y += top));
    return list;
  }
}

// A plain view with no page around it, for tools/look.mjs.
export class Bare extends View {
  constructor(engine, canvas, model) {
    super(engine, canvas, { yaw: 0.88, pitch: 0.56, limits: [-1.6, 1.6] });
    this.robot = model(group(this.scene));
    this.resize();
  }
  show(yaw, pitch, open, zoom, cx, cy) {
    Object.assign(this, { yaw, pitch });
    this.robot.pose(open);
    this.aim({ span: 330 / zoom, cy: this.robot.pivot(open), ox: cx, oy: cy });
    this.engine.paint(this, this.W, this.H);
  }
  step() {
    return false;
  }
}

export class BoardView extends View {
  constructor(engine, canvas, opts) {
    super(engine, canvas, { yaw: -0.32, pitch: 1.02, limits: [0.25, 1.52] });
    this.opts = opts;
    this.board = pcb(this.scene);
    const floor = group(this.scene, 0, -9, 0);
    shade(floor, 96, 118, 2, 3).material.opacity = 0.55;
  }
  anchors() {
    // Ultrasonic socket, Pico, motor driver: positions come from the KiCad layout.
    return [[0, 8, -45], [-16, 5, 24], [17, 8, -1]].map((p) => this.project(p));
  }
  step(dt) {
    const busy = this.turn(dt);
    const r = this.w / this.h;
    this.aim({ span: Math.max(120, 112 / r), cy: 0 });
    this.engine.paint(this, this.W, this.H);
    this.painted = true;
    this.opts.after(this);
    this.awake = busy;
    return busy;
  }
}
