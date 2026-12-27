/*
  Runs the robot sections of a page. Everything here works on pictures first.
  stage.js, which holds three.js and the models, is fetched the first time a
  visitor touches a robot or its controls, so a page view costs no 3D at all.
*/
import { clamp, leader, echoMs, motorsOn, STOP_AT, challenge } from './motion.js';

const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wideView = matchMedia('(min-width: 60rem)');
const svg = (tag, attrs) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
};
const path = (points) => 'M' + points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L');
// True with no 3D at all, and while a lost graphics context is waiting to come back.
const flat = () => root.classList.contains('no-3d');

/* Loading */
const sections = [];
let loading = null;
function giveUp() {
  root.classList.add('no-3d');
  sections.forEach((s) => s.flatten());
}
function load3d() {
  loading ||= import('./stage.js')
    .then((stage) => {
      const engine = stage.createEngine(giveUp, () => root.classList.remove('no-3d'));
      sections.forEach((s) => s.build(stage, engine));
    })
    .catch((err) => {
      console.info('3D is unavailable, showing pictures instead.', err.message);
      giveUp();
    });
  return loading;
}
function loadOn(el) {
  for (const type of ['pointerdown', 'focusin']) el.addEventListener(type, load3d, { once: true });
  // Scrolling slides a robot under a still cursor, and browsers report that as pointing. Wait for the mouse to move.
  let last = null;
  const point = (e) => {
    if (last && (last[0] !== e.screenX || last[1] !== e.screenY)) {
      el.removeEventListener('pointermove', point);
      load3d();
    }
    last = [e.screenX, e.screenY];
  };
  el.addEventListener('pointermove', point);
  el.addEventListener('pointerleave', () => (last = null));
}

// Leader lines between a view's parts and its labels. nodes are the labels, in the order of items.
function leadLines(parent) {
  const sets = [];
  return (view, nodes, { wide, edge, chosen, dots }) => {
    while (sets.length < nodes.length)
      // A dark line under each white one keeps it readable over the pale lid.
      sets.push({ under: svg('path', { class: 'case' }), over: svg('path', {}), dot: svg('circle', { r: 4 }) });
    if (parent.childElementCount < sets.length * 3) parent.replaceChildren(...sets.map((k) => k.under), ...sets.map((k) => k.over), ...sets.map((k) => k.dot));
    sets.forEach((k, i) => i >= nodes.length && [k.under, k.over, k.dot].forEach((n) => (n.style.display = 'none')));
    const items = nodes.map((b) => ({ part: b.dataset.part, h: b.offsetHeight, w: b.offsetWidth }));
    view.leaders(items).forEach((k, i) => {
      const { under, over, dot } = sets[i];
      const on = k.part === chosen;
      under.style.display = over.style.display = wide ? '' : 'none';
      if (wide) {
        const x = k.right ? view.w - edge - k.w : edge;
        nodes[i].style.transform = `translate(${x}px, ${k.top}px)`;
        const d = path(leader(k.right ? x - 10 : x + k.w + 10, k.top + k.h / 2, k.x, k.y));
        over.setAttribute('d', d);
        under.setAttribute('d', d);
      } else nodes[i].style.transform = '';
      dot.setAttribute('cx', k.x);
      dot.setAttribute('cy', k.y);
      dot.setAttribute('r', on ? (wide ? 7 : 8) : 5);
      dot.style.display = wide || (on && dots) ? '' : 'none';
      over.classList.toggle('on', on);
    });
  };
}

/* The latest robot */
function setUpHero(hero) {
  const facts = {
    board: 'A Pico 2 runs your program. All the sensors plug in around it.',
    sonar: 'Sends a sound too high to hear and listens for its echo.',
    colour: 'Sees colors and a hand moving in front of it.',
    line: 'Two sensors watch the floor so the robot can follow a line.',
    ear: 'A microphone lets your program react to a clap.',
    tilt: 'Feels when the robot turns, tips or gets bumped.',
    lamps: 'Eight lights in a row. Your program picks the colors.',
    dial: 'Turn the dial to change the number your program reads. Use it to set the speed.',
    battery: 'Four AAs power the robot. The red button beside them switches it on and off.',
    motor: 'One per wheel. Different speeds make the robot turn.',
  };
  const slider = $('#lid');
  const say = $('#say');
  const stops = all('.stops button');
  const labels = all('#labels button');
  const heading = hero.querySelector('h1');
  const back = $('#turn-back');
  const pitch = hero.querySelector('.pitch');
  const panel = hero.querySelector('.panel');
  const posters = all('#stage .poster');
  const draw = leadLines($('#leads'));
  // A finger on the robot turns it or scrolls the page, so only a mouse can lift the lid directly.
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  let part = null;
  let kit = null;
  let resting = 0.5;
  let fingers = false;

  function tell() {
    if (part) say.textContent = facts[part];
    else if (resting === 0) say.textContent = !flat() && mouse.matches ? 'Pull up the lid or use the slider.' : 'Slide the lid off.';
    else if (resting === 0.5) say.textContent = 'V6.2 is our latest prototype.';
    else say.textContent = 'Pick a part to learn what it does.';
  }
  function showStop(open) {
    resting = open;
    slider.setAttribute('aria-valuetext', open < 0.25 ? 'Lid on' : open < 0.75 ? 'Lid off' : 'Apart');
    stops.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.open === open));
    if (open === 0) selectPart(null);
    else tell();
    const name = open === 0 ? 'kit' : open === 1 ? 'apart' : 'off';
    posters.forEach((i) => (i.hidden = i.dataset.poster !== name));
  }
  function selectPart(name) {
    part = name;
    labels.forEach((b) => b.setAttribute('aria-pressed', b.dataset.part === name));
    tell();
    kit?.wake();
  }
  function openTo(open, instant) {
    showStop(open);
    kit?.goTo(open, instant);
    if (!kit || flat()) slider.value = open * 100;
  }
  stops.forEach((b) => (b.onclick = () => openTo(+b.dataset.open)));
  labels.forEach((b) => {
    b.onclick = () => {
      // Half the parts hide under something until they're spread out.
      if (resting < 1) openTo(1);
      selectPart(part === b.dataset.part ? null : b.dataset.part);
    };
  });
  slider.addEventListener('pointerdown', () => (fingers = true));
  slider.addEventListener('input', (e) => {
    const open = slider.value / 100;
    if (kit && !flat()) kit.scrubTo(open, e.timeStamp);
    else showStop([0, 0.5, 1].reduce((a, s) => (Math.abs(s - open) < Math.abs(a - open) ? s : a)));
  });
  const release = (e) => {
    if (!fingers) return;
    fingers = false;
    if (kit) {
      kit.letGo(e.timeStamp);
      showStop(kit.goal);
    }
    if (!kit || flat()) slider.value = resting * 100;
  };
  // A mouse that wandered off the slider still has to let go of the lid.
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  // Keys move between the three stops at once: something pressed over and over shouldn't animate.
  slider.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 0.5, ArrowUp: 0.5, PageUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageDown: -0.5, Home: -1, End: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    openTo(clamp(resting + step, 0, 1), true);
  });
  back.onclick = () => {
    kit.home();
    $('#kit-view').focus({ preventScroll: true });
  };
  wideView.addEventListener('change', tell);
  loadOn(hero);

  function after(view, open) {
    hero.classList.add('live');
    slider.value = open * 100;
    if (view.scrub === false && view.goal !== resting) showStop(view.goal);
    const out = view.robot.phase(open)[1];
    const show = clamp((out - 0.55) / 0.4, 0, 1);
    const wide = wideView.matches;
    heading.style.opacity = wide ? clamp(1 - out * 1.35, 0, 1) : '';
    heading.style.transform = wide && !reduced.matches ? `translateY(${-28 * out}px)` : '';
    hero.style.setProperty('--labels', show);
    hero.classList.toggle('named', show > 0);
    back.classList.toggle('on', view.turned && view.mode !== 'home');
    if (show || !wide) draw(view, labels, { wide, edge: pitch.offsetLeft - 12, chosen: part, dots: resting });
  }
  return {
    get view() {
      return kit;
    },
    build({ KitView }, engine) {
      const goal = resting;
      kit = new KitView(engine, $('#kit-view'), {
        model: 'v62',
        // Starts where the picture was, then moves to whatever was asked for while loading.
        open: goal,
        after,
        // Space the page's own text leaves for the robot, in pixels.
        inset(w, h, open) {
          if (!wideView.matches) return { top: 10, bottom: 74, left: 14, right: 14 };
          const out = clamp(open * 2 - 1, 0, 1);
          const closed = heading.offsetTop + heading.offsetHeight + 6;
          return {
            top: closed + (24 - closed) * out,
            bottom: 34,
            left: pitch.offsetLeft + pitch.offsetWidth * 0.95,
            right: w - panel.offsetLeft + 12,
          };
        },
        edge: () => pitch.offsetLeft - 12,
        // Labels stay above the text in both lower corners.
        column: (h) => ({ top: 24, bottom: h - Math.min(pitch.offsetTop, panel.offsetTop) + 8 }),
      });
      kit.goTo(goal, true);
      reduced.addEventListener('change', () => kit.wake());
    },
    flatten() {
      hero.classList.remove('live', 'named');
      heading.style.opacity = heading.style.transform = '';
      slider.value = resting * 100;
      tell();
    },
  };
}

/* The older kits */
function setUpLibrary(library) {
  const box = $('#case');
  const picks = all('.shelf input');
  const cards = all('#kits article');
  const posters = all('#case .poster');
  const take = $('#take');
  const back = $('#lib-back');
  const names = $('#lib-labels');
  const draw = leadLines($('#lib-leads'));
  let shelf = null;
  let picked = picks[0].value;
  let goalShown = null;
  const card = (id) => cards.find((c) => c.dataset.kit === id);
  // Kits with a lid arrive with it lifted, so what's inside is on show.
  const arrive = (id) => (card(id).querySelector('[data-part=lid]') ? 0.5 : 0);
  function paintTake() {
    take.textContent = shelf && shelf.goal === 1 ? 'Put together' : 'Take it apart';
  }
  function pickKit(id) {
    picked = id;
    cards.forEach((c) => (c.hidden = c.dataset.kit !== id));
    posters.forEach((p) => (p.hidden = p.dataset.kit !== id));
    names.replaceChildren(...[...card(id).querySelectorAll('.names li')].map((li) => li.cloneNode(true)));
    $('#lib-view').setAttribute('aria-label', `${card(id).querySelector('h3').textContent} in 3D. Drag or use arrow keys to turn it. Press Home to reset.`);
    shelf?.show(id, arrive(id));
    paintTake();
  }
  picks.forEach((p) => (p.onchange = () => pickKit(p.value)));
  take.onclick = async () => {
    await load3d();
    if (!shelf || flat()) return;
    shelf.goTo(shelf.goal === 1 ? 0 : 1);
    paintTake();
  };
  back.onclick = () => {
    shelf.home();
    $('#lib-view').focus({ preventScroll: true });
  };
  loadOn(library);
  pickKit((picks.find((p) => p.checked) || picks[0]).value);

  function after(view, open) {
    box.classList.add('live');
    const show = wideView.matches ? clamp((view.robot.phase(open)[1] - 0.55) / 0.4, 0, 1) : 0;
    box.style.setProperty('--labels', show);
    box.classList.toggle('named', show > 0);
    back.classList.toggle('on', view.turned && view.mode !== 'home');
    if (view.goal !== goalShown) {
      goalShown = view.goal;
      paintTake();
    }
    if (show) draw(view, [...names.children], { wide: true, edge: 0 });
  }
  return {
    get view() {
      return shelf;
    },
    build({ KitView }, engine) {
      shelf = new KitView(engine, $('#lib-view'), {
        lazy: true,
        model: picked,
        open: arrive(picked),
        after,
        inset(w, h, open) {
          const spread = wideView.matches ? clamp(open * 2 - 1, 0, 1) : 0;
          const side = 40 + (spread && spread * (0.98 * Math.max(...[...names.children].map((li) => li.offsetWidth)) - 26));
          return { top: 14, bottom: 36, left: side, right: side };
        },
        edge: () => 0,
        column: () => ({ top: 8, bottom: 8 }),
      });
      reduced.addEventListener('change', () => shelf.wake());
    },
    flatten: () => box.classList.remove('live', 'named'),
  };
}

/* The board lesson */
function setUpLesson(lesson) {
  const wall = $('#wall');
  const bench = $('#bench');
  const wires = $('#wires');
  const steps = all('.path li');
  const lines = steps.map(() => wires.appendChild(svg('path', {})));
  const dots = steps.map(() => wires.appendChild(svg('circle', { r: 5 })));
  let board = null;
  function measure() {
    const cm = +wall.value;
    const go = motorsOn(cm);
    $('#r-distance').textContent = cm + '\u00a0cm away';
    $('#r-echo').textContent = `The echo returned in ${echoMs(cm).toFixed(1)}\u00a0ms.`;
    $('#r-ask').textContent = `Is ${cm} less than ${STOP_AT}?`;
    $('#r-answer').textContent = go ? 'No. Keep driving.' : 'Yes. Stop.';
    $('#r-motors').textContent = go ? 'Motors on' : 'Motors off';
    $('#r-power').textContent = go ? 'Both wheels get power.' : 'Neither wheel gets power.';
    wall.setAttribute('aria-valuetext', `${cm} centimetres, motors ${go ? 'on' : 'off'}`);
    lesson.dataset.motors = go ? 'on' : 'off';
  }
  wall.addEventListener('input', measure);
  measure();
  loadOn(lesson);

  function after(view) {
    bench.classList.add('live');
    const area = bench.getBoundingClientRect();
    const c = view.canvas.getBoundingClientRect();
    view.anchors().forEach(([ax, ay], i) => {
      const x = ax + c.left - area.left;
      const y = ay + c.top - area.top;
      dots[i].setAttribute('cx', x);
      dots[i].setAttribute('cy', y);
      if (!wideView.matches) return lines[i].setAttribute('d', '');
      const r = steps[i].querySelector('h3').getBoundingClientRect();
      const left = r.left < c.left + c.width / 2;
      const from = (left ? r.right : r.left) - area.left + (left ? 14 : -14);
      lines[i].setAttribute('d', path(leader(from, r.top + r.height / 2 - area.top, x, y)));
    });
  }
  return {
    get view() {
      return board;
    },
    build({ BoardView }, engine) {
      board = new BoardView(engine, $('#board-view'), { after });
    },
    flatten: () => bench.classList.remove('live'),
  };
}

/* Red light, green light */
function setUpGame() {
  const road = $('#road');
  const car = $('#car');
  const lamp = $('#lamp');
  const result = $('#result');
  const run = $('#run');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const endings = {
    won: 'The robot stopped at the line.',
    passed: 'It drove through red. Try stopping on red.',
    stuck: 'It didn’t move. Try driving on green.',
    jumped: 'It waited on green and drove on red. Swap the rules.',
  };
  function drive(to, ms) {
    car.style.transition = ms ? `transform ${ms}ms linear` : 'none';
    car.style.transform = `translateX(${to}px)`;
  }
  run.onclick = async () => {
    const onGreen = $('#green').value === 'go';
    const onRed = $('#red').value === 'go';
    const controls = [run, $('#green'), $('#red')];
    controls.forEach((c) => (c.disabled = true));
    const leg = reduced.matches ? 0 : 900;
    const line = road.querySelector('.line').offsetLeft - car.offsetWidth - car.offsetLeft - 8;
    const end = road.clientWidth - car.offsetWidth - car.offsetLeft * 2;
    drive(0, 0);
    car.getBoundingClientRect();
    lamp.dataset.light = 'green';
    lamp.textContent = 'Green';
    result.textContent = onGreen ? 'Green. Driving.' : 'Green. Waiting.';
    if (onGreen) drive(line, leg);
    await wait(leg + 150);
    lamp.dataset.light = 'red';
    lamp.textContent = 'Red';
    result.textContent = onRed ? 'Red. Still driving.' : 'Red. Stopped.';
    if (onRed) drive(onGreen ? end : line * 0.55, leg * 0.7);
    await wait(leg * 0.7 + 150);
    result.textContent = endings[challenge(onGreen, onRed)];
    controls.forEach((c) => (c.disabled = false));
    run.focus({ preventScroll: true });
  };
  addEventListener('resize', () => {
    if (!run.disabled) drive(0, 0);
  });
}

const setUp = { kit: setUpHero, board: setUpLesson, shelf: setUpLibrary };
const found = {};
for (const [name, sel] of [['kit', '#kit'], ['shelf', '#library'], ['board', '#lesson']]) {
  const el = $(sel);
  if (el) sections.push((found[name] = setUp[name](el)));
}
if ($('#challenge')) setUpGame();

// Read-only handle for scripts/check-kit.mjs.
window.eaglets = {
  get kit() { return found.kit?.view; },
  get board() { return found.board?.view; },
  get shelf() { return found.shelf?.view; },
};
