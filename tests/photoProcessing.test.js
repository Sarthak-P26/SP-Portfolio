import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeHeroWithinLimit, HERO_MAX_BYTES, heroEncodingLabel, photoDecision, photoQuality } from '../src/admin/photoProcessing.js';

test('keeps eligible original bytes and never upscales', () => {
  assert.deepEqual(photoDecision({ kind: 'profile', type: 'image/jpeg', size: 100, width: 4000, height: 3000 }),
    { original: true, scale: 1, outputType: 'image/webp' });
  assert.equal(photoDecision({ kind: 'profile', type: 'image/png', size: 4 * 1024 * 1024, width: 800, height: 600 }).scale, 1);
  assert.equal(photoDecision({ kind: 'profile', type: 'image/jpeg', size: 4 * 1024 * 1024, width: 4800, height: 3200 }).scale, 0.5);
});

test('hero processing prefers WebP without JPEG', () => {
  assert.equal(photoDecision({ kind: 'hero', type: 'image/png', size: 100, width: 4000, height: 3000 }).original, true);
  const decision = photoDecision({ kind: 'hero', type: 'image/webp', size: 4 * 1024 * 1024, width: 4800, height: 3200 });
  assert.equal(decision.original, false);
  assert.equal(decision.scale, 0.5);
  assert.equal(decision.outputType, 'image/webp');
  assert.equal(photoDecision({ kind: 'hero', type: 'image/jpeg', size: 100, width: 100, height: 100 }).original, false);
});

test('hero tries quality 1, then 0.95, then smaller sides', async () => {
  const calls = [];
  const result = await encodeHeroWithinLimit(4000, 3000, async (w, h, type, quality) => {
    calls.push([w, h, type, quality]);
    return { type, size: w > 2000 ? HERO_MAX_BYTES + 1 : 100 };
  });
  assert.deepEqual(calls.map(([w, , , q]) => [w, q]), [[2400, 1], [2400, 0.95], [2000, 1]]);
  assert.equal(result.height, 1500);
  assert.equal(result.format, 'WebP');
  assert.match(heroEncodingLabel({ side: 2000, format: 'WebP', quality: 1, bytes: 1024, downscaled: true }), /Downscaled to 2000px, lossless WebP/);
});

test('hero uses PNG only when WebP is unavailable and steps down to fit', async () => {
  const calls = [];
  const result = await encodeHeroWithinLimit(3000, 1500, async (w, h, type) => {
    calls.push([w, type]);
    return { type: 'image/png', size: w > 1600 ? HERO_MAX_BYTES + 1 : 100 };
  });
  assert.deepEqual(calls, [[2400, 'image/webp'], [2400, 'image/png'], [2000, 'image/png'], [1600, 'image/png']]);
  assert.equal(result.format, 'PNG');
  await assert.rejects(encodeHeroWithinLimit(900, 600, async (_, __, type) => ({ type, size: HERO_MAX_BYTES + 1 })));
});

test('quality uses the longest side at threshold boundaries', () => {
  assert.equal(photoQuality(1600, 900), 'Excellent');
  assert.equal(photoQuality(900, 1599), 'Good');
  assert.equal(photoQuality(1000, 500), 'Good');
  assert.equal(photoQuality(999, 999), 'Low');
});
