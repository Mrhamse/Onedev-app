import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../src/styles/palette.css', import.meta.url), 'utf8');
const palette = new Map([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(match => match.slice(1)));

function luminance(name) {
  const hex = palette.get(name);
  assert.ok(hex, 'Finner ikke fargen ' + name + ' i paletten.');
  // Gjør RGB-verdiene lineære før vi regner ut lysstyrken.
  const [red, green, blue] = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function checkContrast(pairs, minimum, context) {
  let lowest = Infinity;
  for (const [foreground, background] of pairs) {
    const first = luminance(foreground);
    const second = luminance(background);
    const ratio = (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
    assert.ok(ratio >= minimum, foreground + ' mot ' + background + ' har ' + ratio.toFixed(2) + ':1');
    lowest = Math.min(lowest, ratio);
  }
  context.diagnostic(pairs.length + ' kombinasjoner. Laveste måling ' + lowest.toFixed(2) + ':1.');
}

test('Tekst og statusbrikker har minst 4,5:1 kontrast', context => {
  checkContrast([
    ['ink', 'paper'],
    ['ink', 'surface'],
    ['muted', 'paper'],
    ['muted', 'surface'],
    ['surface', 'brand'],
    ['surface', 'brand-hover'],
    ['brand', 'brand-soft'],
    ['brand', 'brand-soft-hover'],
    ['muted', 'brand-soft'],
    ['rail-text', 'rail'],
    ['rail-muted', 'rail'],
    ['surface', 'rail-hover'],
    ['success-ink', 'success-surface'],
    ['warning-ink', 'warning-surface'],
    ['danger-ink', 'danger-surface'],
    ['danger-ink', 'surface'],
  ], 4.5, context);
});

test('Feltkanter, fokus og kartmarkører har minst 3:1 kontrast', context => {
  checkContrast([
    ['control-border', 'surface'],
    ['control-border', 'paper'],
    ['rail-border', 'rail'],
    ['rail-muted', 'rail-hover'],
    ['focus', 'surface'],
    ['focus', 'paper'],
    ['focus-on-rail', 'rail'],
    ['focus-on-rail', 'rail-hover'],
    ['success', 'paper'],
    ['focus', 'map-surface'],
    ['brand', 'map-surface'],
    ['brand', 'surface'],
    ['position', 'surface'],
    ['position', 'map-surface'],
  ], 3, context);
});
