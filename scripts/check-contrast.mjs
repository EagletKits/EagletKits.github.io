#!/usr/bin/env node
/**
 * WCAG 2.2 contrast verification for the Eaglets palette.
 *
 * Section 6.3 of the blueprint requires every published color combination to
 * pass AA. This script reads the real token values out of src/styles/global.css
 * and measures each pairing the site actually uses, so the claim is checked
 * against shipped code rather than a comment.
 *
 *   npm run check:contrast
 *
 * Exits non-zero if any required pairing fails, which is what makes it usable
 * as a CI gate.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const cssPath = resolve(here, '../src/styles/global.css');

/** Pull every `--color-*: #hex;` declaration out of the stylesheet. */
function readTokens(css) {
  const tokens = new Map();
  const re = /(--color-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  let match;
  while ((match = re.exec(css)) !== null) {
    tokens.set(match[1], match[2]);
  }
  return tokens;
}

/** The robot sections keep their own colours in kit.css, written as oklch(L% C H). */
function readKitTokens(css) {
  const tokens = new Map();
  for (const [, name, L, C, H] of css.matchAll(/--color-([a-z0-9-]+): oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\);/g)) {
    tokens.set(`kit:${name}`, oklchToHex(L / 100, +C, (H * Math.PI) / 180));
  }
  return tokens;
}

/** Oklab matrices from CSS Color 4, section 10. */
function oklchToHex(L, C, h) {
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const byte = (v) => {
    const c = Math.min(1, Math.max(0, v));
    const g = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(g * 255).toString(16).padStart(2, '0');
  };
  return `#${linear.map(byte).join('')}`;
}

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6); // ignore alpha
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** WCAG relative luminance. */
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Required minimums.
 *   text      4.5  normal body text
 *   large     3.0  >=24px, or >=18.66px bold
 *   ui        3.0  borders, icons, focus rings, other non-text indicators
 */
const MIN = { text: 4.5, large: 3.0, ui: 3.0 };

// Every pairing the site actually renders. Add a row here whenever a new
// foreground/background combination ships.
const PAIRS = [
  // Body and headings on the two light surfaces
  ['--color-midnight', '--color-warm-white', 'text', 'Body text on page background'],
  ['--color-midnight', '--color-white', 'text', 'Body text on card'],
  ['--color-midnight', '--color-sky', 'text', 'Body text on soft section'],
  ['--color-slate', '--color-warm-white', 'text', 'Secondary text on page background'],
  ['--color-slate', '--color-white', 'text', 'Secondary text on card'],
  ['--color-slate', '--color-sky', 'text', 'Secondary text on soft section'],

  // Interactive blue — the accessible sibling, not the raw brand hue
  ['--color-electric-ink', '--color-warm-white', 'text', 'Link on page background'],
  ['--color-electric-ink', '--color-white', 'text', 'Link on card'],
  ['--color-electric-ink', '--color-sky', 'text', 'Link on soft section'],
  ['--color-electric-ink-strong', '--color-warm-white', 'text', 'Link hover'],
  ['--color-white', '--color-electric-ink', 'text', 'Primary button label'],
  ['--color-white', '--color-electric-ink-strong', 'text', 'Primary button hover label'],

  // Dark sections and footer
  ['--color-white', '--color-midnight', 'text', 'Text on dark section'],
  ['--color-sky', '--color-midnight', 'text', 'Muted text on dark section'],
  ['--color-spark', '--color-midnight', 'large', 'Spark accent on dark'],
  ['--color-electric', '--color-midnight', 'ui', 'Brand blue accent on dark'],

  // Alerts
  ['--color-coral-ink', '--color-warm-white', 'text', 'Error text on page background'],
  ['--color-spark-ink', '--color-warm-white', 'text', 'Warning text on page background'],

  // Program status badges (Section 9.2)
  ['--color-status-open-ink', '--color-status-open-surface', 'text', 'Status: Open'],
  ['--color-status-soon-ink', '--color-status-soon-surface', 'text', 'Status: Coming Soon'],
  ['--color-status-waitlist-ink', '--color-status-waitlist-surface', 'text', 'Status: Waitlist'],
  ['--color-status-closed-ink', '--color-status-closed-surface', 'text', 'Status: Closed'],
  ['--color-status-live-ink', '--color-status-live-surface', 'text', 'Status: In Progress'],
  ['--color-status-done-ink', '--color-status-done-surface', 'text', 'Status: Completed'],
  ['--color-status-canceled-ink', '--color-status-canceled-surface', 'text', 'Status: Canceled'],

  // Non-text UI.
  // `--color-border` is deliberately absent: it draws a decorative hairline on
  // cards that are already distinguished by fill and shadow, so it is not
  // "required to identify a component" under WCAG 1.4.11. `--color-border-strong`
  // IS gated — it is the boundary that identifies a form input.
  ['--color-border-strong', '--color-white', 'ui', 'Input border on card'],
  ['--color-border-strong', '--color-warm-white', 'ui', 'Input border on page background'],
  ['--color-electric-ink', '--color-warm-white', 'ui', 'Focus ring on page background'],

  // Robot sections (src/styles/kit.css)
  ['kit:on-dark', 'kit:bracket', 'text', 'Hero: text'],
  ['kit:on-dark-2', 'kit:bracket', 'text', 'Hero: slider stops'],
  ['kit:on-dark', 'kit:bracket-deep', 'text', 'Hero: part labels'],
  ['kit:birch', 'kit:bracket', 'ui', 'Hero: slider handle'],
  ['kit:tyre', 'kit:motor', 'text', 'Yellow button, camp facts, selected label'],
  ['kit:tyre', 'kit:motor-2', 'text', 'Yellow button hover'],
  ['kit:tyre', 'kit:floor', 'text', 'Older kits: text'],
  ['kit:tyre', 'kit:post', 'text', 'Board lesson: text'],
  ['kit:tyre', 'kit:post-2', 'text', 'Board lesson: text in the lane'],
  ['kit:on-dark', 'kit:go', 'text', 'Game: green light'],
  ['kit:on-dark', 'kit:halt', 'text', 'Game: red light'],
];

// Documented failures of the raw blueprint hues. These are asserted to FAIL so
// that nobody silently reintroduces them as text colors; if one starts passing,
// the palette changed and this list should be revisited.
const KNOWN_UNSAFE_AS_TEXT = [
  ['--color-electric', '--color-warm-white', 'Raw Electric Blue as link text'],
  ['--color-white', '--color-electric', 'White label on raw Electric Blue fill'],
  ['--color-coral', '--color-warm-white', 'Raw Signal Coral as text'],
  ['--color-spark', '--color-warm-white', 'Raw Spark Yellow as text'],
];

const css = readFileSync(cssPath, 'utf8');
const kitCss = readFileSync(resolve(here, '../src/styles/kit.css'), 'utf8');
const tokens = new Map([...readTokens(css), ...readKitTokens(kitCss)]);

let failures = 0;
let surprises = 0;

console.log('\n  WCAG 2.2 contrast — Eaglets palette');
console.log('  ' + '-'.repeat(74));

for (const [fgToken, bgToken, level, label] of PAIRS) {
  const fg = tokens.get(fgToken);
  const bg = tokens.get(bgToken);
  if (!fg || !bg) {
    console.log(`  MISSING  ${label} (${!fg ? fgToken : bgToken} not found)`);
    failures++;
    continue;
  }
  const ratio = contrast(fg, bg);
  const min = MIN[level];
  const ok = ratio >= min;
  if (!ok) failures++;
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(
    `  ${mark}  ${ratio.toFixed(2).padStart(5)}:1  (min ${min.toFixed(1)})  ${label}`
  );
}

console.log('\n  Blueprint hues confirmed unsafe for text — kept decorative only');
console.log('  ' + '-'.repeat(74));

for (const [fgToken, bgToken, label] of KNOWN_UNSAFE_AS_TEXT) {
  const fg = tokens.get(fgToken);
  const bg = tokens.get(bgToken);
  if (!fg || !bg) continue;
  const ratio = contrast(fg, bg);
  const stillUnsafe = ratio < MIN.text;
  if (!stillUnsafe) surprises++;
  console.log(
    `  ${stillUnsafe ? 'noted' : 'CHANGED'}  ${ratio.toFixed(2).padStart(5)}:1  ${label}`
  );
}

console.log('');

if (surprises > 0) {
  console.log(
    `  Note: ${surprises} previously-unsafe pairing(s) now pass. The palette` +
      ` changed — revisit the policy comment in global.css.\n`
  );
}

if (failures > 0) {
  console.error(`  ${failures} required pairing(s) FAILED.\n`);
  process.exit(1);
}

console.log(`  All ${PAIRS.length} required pairings pass.\n`);
