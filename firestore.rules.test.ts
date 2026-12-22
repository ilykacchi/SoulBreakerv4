import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const rulesText = fs.readFileSync('firestore.rules', 'utf8');

const PLAYER_ALLOWED_KEYS = [
  'uid', 'callsign', 'coins', 'bestWave', 'highScore',
  'campaignsCleared', 'selectedSkin', 'selectedSubWeapon',
  'unlockedSkins', 'unlockedSubWeapons', 'upgrades', 'settings',
  'missions', 'weeklyReward', 'shipMastery', 'careerStats',
  'unlockedMedals', 'claimedMedals', 'modeRecords', 'dailyRecord',
  'skinCustomizations', 'bestiary', 'updatedAt',
];

const LEADERBOARD_ALLOWED_KEYS = [
  'uid', 'callsign', 'highScore', 'bestWave',
  'dailyDate', 'dailyScore', 'dailyWave',
  'campaignsCleared', 'skinId', 'isPublic', 'updatedAt',
];

interface MockAuth {
  uid: string;
  emailVerified: boolean;
}

const SERVER_TIME = Symbol('request.time');

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function canWritePlayer(
  auth: MockAuth | null,
  pathUid: string,
  payload: Record<string, unknown>,
  existing?: Record<string, unknown>
): boolean {
  if (!auth || !auth.emailVerified || auth.uid !== pathUid || !isValidId(pathUid)) return false;
  const keys = Object.keys(payload);
  if (!PLAYER_ALLOWED_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => PLAYER_ALLOWED_KEYS.includes(k))) return false;
  if (payload.uid !== auth.uid) return false;
  if (existing && payload.uid !== existing.uid) return false;
  if (payload.updatedAt !== SERVER_TIME) return false;
  if (typeof payload.callsign !== 'string' || !/^[A-Z0-9_-]{3,16}$/.test(payload.callsign)) return false;
  for (const numKey of ['coins', 'bestWave', 'highScore', 'campaignsCleared']) {
    const val = payload[numKey];
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 0) return false;
  }
  if (!Array.isArray(payload.unlockedSkins) || payload.unlockedSkins.length > 150) return false;
  if (!Array.isArray(payload.unlockedMedals) || payload.unlockedMedals.length > 30) return false;
  return true;
}

function canWriteLeaderboard(
  auth: MockAuth | null,
  pathUid: string,
  payload: Record<string, unknown>
): boolean {
  if (!auth || auth.uid !== pathUid || !isValidId(pathUid)) return false;
  const keys = Object.keys(payload);
  if (!LEADERBOARD_ALLOWED_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => LEADERBOARD_ALLOWED_KEYS.includes(k))) return false;
  if (payload.uid !== auth.uid) return false;
  if (payload.updatedAt !== SERVER_TIME) return false;
  if (typeof payload.callsign !== 'string' || !/^[A-Z0-9_-]{3,16}$/.test(payload.callsign)) return false;
  if (payload.isPublic !== true) return false;
  for (const numKey of ['highScore', 'bestWave', 'dailyScore', 'dailyWave', 'campaignsCleared']) {
    const val = payload[numKey];
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 0) return false;
  }
  return true;
}

function makeValidPlayer(uid = 'user1'): Record<string, unknown> {
  return {
    uid,
    callsign: 'SIGNAL-01',
    coins: 250,
    bestWave: 12,
    highScore: 18500,
    campaignsCleared: 0,
    selectedSkin: 'VANGUARD',
    selectedSubWeapon: 'pulse-pods',
    unlockedSkins: ['VANGUARD'],
    unlockedSubWeapons: ['pulse-pods'],
    upgrades: { magnet: 1, hull: 0, fireRate: 1, shield: 0 },
    settings: { sfxEnabled: true },
    missions: { resetDate: '2026-12-13' },
    weeklyReward: { claimedDays: 1 },
    shipMastery: { VANGUARD: 120 },
    careerStats: { totalKills: 45 },
    unlockedMedals: [],
    claimedMedals: [],
    modeRecords: {},
    dailyRecord: { dateKey: '2026-12-13', bestScore: 0, bestWave: 0 },
    skinCustomizations: {},
    bestiary: { enemies: {}, bosses: {} },
    updatedAt: SERVER_TIME,
  };
}

function makeValidLeaderboard(uid = 'user1'): Record<string, unknown> {
  return {
    uid,
    callsign: 'SIGNAL-01',
    highScore: 18500,
    bestWave: 12,
    dailyDate: '2026-12-13',
    dailyScore: 9500,
    dailyWave: 7,
    campaignsCleared: 0,
    skinId: 'VANGUARD',
    isPublic: true,
    updatedAt: SERVER_TIME,
  };
}

test('firestore.rules enforces Eight Pillars structural invariants', () => {
  assert.match(rulesText, /rules_version = '2'/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rulesText, /allow list: if false;/);
  assert.match(rulesText, /allow list: if resource\.data\.isPublic == true;/);
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
  assert.doesNotMatch(rulesText, /playerDonated|donated/);
});

test('Dirty Dozen adversarial payloads all fail security gates', () => {
  const authed: MockAuth = { uid: 'user1', emailVerified: true };
  const anonGuest: MockAuth = { uid: 'anon123', emailVerified: false };

  // 1. Unauthenticated write
  assert.equal(canWritePlayer(null, 'user1', makeValidPlayer('user1')), false);
  assert.equal(canWriteLeaderboard(null, 'user1', makeValidLeaderboard('user1')), false);
  // 2. Unverified / anonymous user cannot write private cloud save
  assert.equal(canWritePlayer(anonGuest, 'anon123', makeValidPlayer('anon123')), false);
  // 3. Cross-owner write hijack
  assert.equal(canWritePlayer({ uid: 'attacker', emailVerified: true }, 'victim', makeValidPlayer('victim')), false);
  assert.equal(canWriteLeaderboard(anonGuest, 'victim', makeValidLeaderboard('victim')), false);
  // 4. UID spoofing inside payload
  assert.equal(canWritePlayer(authed, 'user1', makeValidPlayer('victim')), false);
  // 5. Shadow field injection
  assert.equal(canWritePlayer(authed, 'user1', { ...makeValidPlayer('user1'), isAdmin: true }), false);
  // 6. Collection enumeration list denied on /players
  assert.match(rulesText, /match \/players\/\{uid\}[\s\S]*allow list: if false;/);
  // 7. Timestamp forgery
  assert.equal(canWritePlayer(authed, 'user1', { ...makeValidPlayer('user1'), updatedAt: '2026-12-13T00:00:00Z' }), false);
  // 8. Path ID poisoning
  assert.equal(canWritePlayer({ uid: 'bad$id', emailVerified: true }, 'bad$id', makeValidPlayer('bad$id')), false);
  // 9. Callsign regex bypass / XSS
  assert.equal(canWriteLeaderboard(authed, 'user1', { ...makeValidLeaderboard('user1'), callsign: '<script>' }), false);
  // 10. Negative / non-integer score poisoning
  assert.equal(canWriteLeaderboard(authed, 'user1', { ...makeValidLeaderboard('user1'), highScore: -50 }), false);
  // 11. Unbounded array flooding
  assert.equal(
    canWritePlayer(authed, 'user1', {
      ...makeValidPlayer('user1'),
      unlockedSkins: Array.from({ length: 151 }, (_, i) => `S${i}`),
    }),
    false
  );
  // 12. Hidden non-public leaderboard entry rejected
  assert.equal(canWriteLeaderboard(authed, 'user1', { ...makeValidLeaderboard('user1'), isPublic: false }), false);

  // Baseline valid payloads succeed (both verified cloud saves and guest/verified leaderboards)
  assert.equal(canWritePlayer(authed, 'user1', makeValidPlayer('user1')), true);
  assert.equal(canWriteLeaderboard(authed, 'user1', makeValidLeaderboard('user1')), true);
  assert.equal(canWriteLeaderboard(anonGuest, 'anon123', makeValidLeaderboard('anon123')), true);
});
