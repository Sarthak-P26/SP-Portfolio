import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatNumber, widgetStatus } from './widgetState.js';

test('widget failures remain local to their dependencies', () => {
  const data = { visitors: { status: 'error' }, inbox: { status: 'ready' }, projects: { status: 'loading' } };
  assert.equal(widgetStatus(data, ['visitors']), 'error');
  assert.equal(widgetStatus(data, ['inbox']), 'ready');
  assert.equal(widgetStatus(data, ['projects']), 'loading');
  assert.equal(widgetStatus(data, ['projects', 'visitors']), 'error');
});

test('dashboard figures use thousands separators', () => {
  assert.equal(formatNumber(1234567), '1,234,567');
  assert.equal(formatNumber(0), '0');
});

test('dashboard text tokens meet 4.5:1 on their intended backgrounds', () => {
  const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
  const color = name => css.match(new RegExp(`--dashboard-${name}: #([0-9a-f]{6})`, 'i'))?.[1];
  function luminance(hex) {
    const [r, g, b] = hex.match(/../g).map(part => parseInt(part, 16) / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  for (const [foreground, background] of [
    ['text', 'surface'], ['text-muted', 'surface'], ['text-muted', 'surface-2'], ['text-muted', 'bg'],
    ['accent', 'accent-soft'], ['surface', 'accent'], ['success-text', 'success-soft'],
    ['warning-text', 'warning-soft'], ['danger-text', 'danger-soft']
  ]) {
    const a = luminance(color(foreground));
    const b = luminance(color(background));
    assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `${foreground} on ${background}`);
  }
});
