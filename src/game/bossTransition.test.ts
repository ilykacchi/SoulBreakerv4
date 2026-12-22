import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBossDominanceTarget,
  computeWaveProgress,
  lerpCssColor,
  lerpHexColor,
  stepBossDominance,
} from './bossTransition';

test('computeBossDominanceTarget gradually weakens as boss HP drops', () => {
  const intro = computeBossDominanceTarget(0, 0, true);
  const full = computeBossDominanceTarget(200, 200, false);
  const half = computeBossDominanceTarget(100, 200, false);
  const low = computeBossDominanceTarget(20, 200, false);
  const dead = computeBossDominanceTarget(0, 200, false);

  assert.equal(intro, 1);
  assert.equal(full, 1);
  assert.ok(half > 0.45 && half < 0.65, `expected mid dominance near 0.55, got ${half}`);
  assert.ok(low > 0.05 && low < half);
  assert.equal(dead, 0);
});

test('stepBossDominance eases smoothly without jumping instantaneously', () => {
  const afterStep = stepBossDominance(1.0, 0.0, 0.05);
  assert.ok(afterStep > 0.7 && afterStep < 0.95, `expected gradual decay, got ${afterStep}`);

  let cur = 1.0;
  for (let i = 0; i < 60; i++) {
    cur = stepBossDominance(cur, 0.0, 0.05);
  }
  assert.equal(cur, 0);
});

test('lerpHexColor and lerpCssColor interpolate cleanly across endpoints', () => {
  assert.equal(lerpHexColor('#000000', '#ffffff', 0), '#000000');
  assert.equal(lerpHexColor('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(lerpHexColor('#000000', '#ffffff', 0.5), '#808080');

  const cssMid = lerpCssColor('rgba(0, 100, 200, 0.2)', 'rgba(200, 100, 0, 0.8)', 0.5);
  assert.equal(cssMid, 'rgba(100, 100, 100, 0.5)');
});

test('computeWaveProgress increases smoothly as boss HP decreases', () => {
  assert.equal(computeWaveProgress(0, 1, 200, 200), 0);
  assert.equal(computeWaveProgress(0, 1, 150, 200), 0.25);
  assert.equal(computeWaveProgress(0, 1, 100, 200), 0.5);
  assert.equal(computeWaveProgress(0, 1, 20, 200), 0.9);
  assert.equal(computeWaveProgress(1, 1, 0, 0), 1);
  assert.equal(computeWaveProgress(4, 10, 0, 0), 0.4);
});

