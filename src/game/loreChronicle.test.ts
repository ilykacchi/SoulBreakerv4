import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActiveChapterIndex,
  LORE_CHAPTERS,
  stepLoreCrawl,
} from './loreChronicle';

test('LORE_CHAPTERS defines 5 ordered lore stanzas matching the transmission crawl', () => {
  assert.equal(LORE_CHAPTERS.length, 5);
  assert.deepEqual(
    LORE_CHAPTERS.map((c) => c.motif),
    ['silence', 'erasure', 'static', 'pulse', 'ignition']
  );
  assert.equal(LORE_CHAPTERS[0].lines[0].text, 'FIRST, THE OUTER COLONIES');
  assert.equal(LORE_CHAPTERS[0].hasHeartDivider, true);
  assert.equal(LORE_CHAPTERS[4].lines[1].text, 'TAKE BACK THE SKY.');
});

test('stepLoreCrawl advances upward scroll smoothly and clamps dt', () => {
  const res = stepLoreCrawl({
    scrollTop: 100,
    maxScroll: 1000,
    dtSeconds: 0.25, // clamped to 0.05s
    paused: false,
    speedMultiplier: 1,
    baseSpeedPxPerSec: 40,
  });

  assert.equal(res.nextScrollTop, 102);
  assert.equal(res.progress, 0.102);
  assert.equal(res.reachedEnd, false);
});

test('stepLoreCrawl stops advancing when paused and clamps at maxScroll', () => {
  const pausedRes = stepLoreCrawl({
    scrollTop: 250,
    maxScroll: 1000,
    dtSeconds: 0.05,
    paused: true,
    speedMultiplier: 2,
    baseSpeedPxPerSec: 50,
  });
  assert.equal(pausedRes.nextScrollTop, 250);
  assert.equal(pausedRes.reachedEnd, false);

  const endRes = stepLoreCrawl({
    scrollTop: 999.5,
    maxScroll: 1000,
    dtSeconds: 0.05,
    paused: false,
    speedMultiplier: 2,
    baseSpeedPxPerSec: 50,
  });
  assert.equal(endRes.nextScrollTop, 1000);
  assert.equal(endRes.progress, 1);
  assert.equal(endRes.reachedEnd, true);
});

test('getActiveChapterIndex maps scroll progress across stanzas accurately', () => {
  assert.equal(getActiveChapterIndex(0), 0);
  assert.equal(getActiveChapterIndex(0.25), 1);
  assert.equal(getActiveChapterIndex(0.5), 2);
  assert.equal(getActiveChapterIndex(0.75), 3);
  assert.equal(getActiveChapterIndex(1), 4);
});
