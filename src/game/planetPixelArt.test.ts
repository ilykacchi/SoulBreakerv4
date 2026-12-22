import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAYER_4X4,
  isRingInPlanetShadow,
  PLANET_RAMPS,
  planetHasRing,
  renderPixelPlanetToBuffer,
  sampleBayerSphereStop,
  sampleSurfaceFeature,
} from './planetPixelArt';

test('sampleBayerSphereStop maps bright lit surface higher than shadow terminator', () => {
  const litStop = sampleBayerSphereStop({
    nx: -0.55,
    ny: -0.5,
    nz: 0.66,
    px: 2,
    py: 2,
  });
  const shadowStop = sampleBayerSphereStop({
    nx: 0.65,
    ny: 0.6,
    nz: 0.46,
    px: 2,
    py: 2,
  });

  assert.ok(litStop >= 5, `expected bright stop >= 5, got ${litStop}`);
  assert.ok(shadowStop <= 2, `expected shadow stop <= 2, got ${shadowStop}`);
  assert.ok(litStop > shadowStop);
});

test('4x4 Bayer dithering produces ordered variation across adjacent pixels at mid-tone', () => {
  const stops = new Set<number>();
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      stops.add(
        sampleBayerSphereStop({
          nx: 0.0,
          ny: 0.0,
          nz: 1.0,
          px: x,
          py: y,
        })
      );
    }
  }
  assert.equal(BAYER_4X4.length, 4);
  assert.ok(stops.size >= 2, 'expected Bayer matrix to dither between adjacent tonal stops');
});

test('isRingInPlanetShadow casts anti-solar shadow toward lower-right quadrant', () => {
  assert.equal(isRingInPlanetShadow(14, 12, 16), true);
  assert.equal(isRingInPlanetShadow(-14, -12, 16), false);
});

test('sampleSurfaceFeature & planetHasRing cover all 8 planet kinds', () => {
  const kinds = Object.keys(PLANET_RAMPS) as (keyof typeof PLANET_RAMPS)[];
  assert.equal(kinds.length, 8);
  assert.equal(planetHasRing('amber-saturn'), true);
  assert.equal(planetHasRing('crimson-void'), false);

  for (const kind of kinds) {
    const feat = sampleSurfaceFeature(kind, 0.2, -0.3, 0.93, 0.5);
    assert.ok(Number.isFinite(feat.albedoOffset));
    assert.ok(feat.glowType === 0 || feat.glowType === 1 || feat.glowType === 2);
  }
});

test('renderPixelPlanetToBuffer draws opaque sphere pixels at center and keeps corners transparent', () => {
  const w = 96;
  const h = 72;
  const buf = new Uint8ClampedArray(w * h * 4);
  renderPixelPlanetToBuffer(buf, w, h, {
    kind: 'crimson-void',
    cx: 48,
    cy: 36,
    radius: 17,
    time: 1.5,
    lit: true,
  });

  // Top-left corner (0,0) must remain transparent
  assert.equal(buf[3], 0);
  // Center (48,36) must be opaque
  const centerIdx = (36 * w + 48) * 4;
  assert.equal(buf[centerIdx + 3], 255);
});
