import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHIP_SKINS,
  getDailyLeaderboard,
  getScoreLeaderboard,
  getWaveLeaderboard,
  loadHubStore,
  mergeHubStores,
  sanitizeCallsign,
} from './hubState';
import { buildCloudPayload, buildLeaderboardPayload } from './cloudSync';
import { detectGamepadFamily, getGamepadGlyphs } from './inputManager';

test('ship skins use credit progression with zero Roblox or Robux fields', () => {
  assert.equal(SHIP_SKINS.length, 100);
  for (const skin of SHIP_SKINS) {
    assert.equal('robuxPrice' in skin, false, `Unexpected robuxPrice on skin ${skin.id}`);
    assert.equal(typeof skin.price, 'number');
    assert.ok(skin.price >= 0, `Invalid price for ${skin.id}`);
  }
});

test('hub store and cloud payloads omit Roblox donation state', () => {
  const store = loadHubStore();
  assert.equal('playerDonated' in store, false);
  assert.equal(store.callsign, 'SIGNAL-01');
  assert.equal(store.selectedSkin, 'VANGUARD');

  const merged = mergeHubStores(store, {
    highScore: 24000,
    bestWave: 8,
    unlockedSkins: ['VANGUARD', SHIP_SKINS[1].id],
  });
  assert.equal(merged.highScore, 24000);
  assert.equal(merged.bestWave, 8);
  assert.ok(merged.unlockedSkins.includes(SHIP_SKINS[1].id));
  assert.equal('playerDonated' in merged, false);

  const cloudPayload = buildCloudPayload('uid-1', merged);
  assert.equal('playerDonated' in cloudPayload, false);

  const lbPayload = buildLeaderboardPayload('uid-1', merged);
  assert.equal('donated' in lbPayload, false);
  assert.equal(lbPayload.highScore, 24000);
  assert.equal(lbPayload.bestWave, 8);
});

test('sanitizeCallsign enforces uppercase arcade callsigns', () => {
  assert.equal(sanitizeCallsign('  '), 'SIGNAL-01');
  assert.equal(sanitizeCallsign('ab'), 'SIGNAL-01');
  assert.equal(sanitizeCallsign('nova_01!@#'), 'NOVA_01');
  assert.equal(sanitizeCallsign('very-long-pilot-callsign-12345'), 'VERY-LONG-PILOT-');
});

test('score, wave, and daily leaderboards rank entries properly', () => {
  const base = loadHubStore();
  const active = { ...base, callsign: 'ITCHACE', highScore: 55000, bestWave: 11 };

  const scores = getScoreLeaderboard(active);
  assert.equal(scores[0].name, '1NONLYV0N');
  assert.equal(scores[1].name, 'ITCHACE');
  assert.equal(scores[1].isPlayer, true);

  const waves = getWaveLeaderboard(active);
  assert.equal(waves[0].wave, 14);
  assert.equal(waves[1].name, 'ITCHACE');
  assert.equal(waves[1].wave, 11);

  const daily = getDailyLeaderboard(active);
  assert.ok(daily.length >= 5);
  for (let i = 1; i < daily.length; i++) {
    assert.ok(daily[i - 1].score >= daily[i].score);
  }
});

test('gamepad family detection maps PlayStation, Nintendo, Xbox, and Generic controllers', () => {
  assert.equal(detectGamepadFamily('DualSense Wireless Controller (054C)'), 'PLAYSTATION');
  assert.equal(detectGamepadFamily('Nintendo Switch Pro Controller (057E)'), 'NINTENDO');
  assert.equal(detectGamepadFamily('Xbox Wireless Controller (STANDARD GAMEPAD)'), 'XBOX');
  assert.equal(detectGamepadFamily('Backbone One Mobile Controller'), 'XBOX');
  assert.equal(detectGamepadFamily('Unknown USB Pad'), 'GENERIC');

  assert.equal(getGamepadGlyphs('PLAYSTATION').confirm, '✕');
  assert.equal(getGamepadGlyphs('NINTENDO').confirm, 'B');
  assert.equal(getGamepadGlyphs('XBOX').confirm, 'A');
});
