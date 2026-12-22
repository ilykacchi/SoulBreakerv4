import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  ensureGuestLeaderboardAuth,
  FIREBASE_ENABLED,
  handleFirestoreError,
  OperationType,
  User,
} from '../firebase';
import {
  CloudLeaderboardRecord,
  getUtcDateKey,
  HubStore,
  loadHubStore,
  mergeHubStores,
  sanitizeCallsign,
  saveHubStore,
} from './hubState';

function nonNegInt(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

export function buildCloudPayload(uid: string, store: HubStore) {
  const todayUtc = getUtcDateKey();
  const dailyRec =
    store.dailyRecord && store.dailyRecord.dateKey === todayUtc
      ? {
          dateKey: todayUtc,
          bestScore: nonNegInt(store.dailyRecord.bestScore),
          bestWave: nonNegInt(store.dailyRecord.bestWave),
        }
      : { dateKey: todayUtc, bestScore: 0, bestWave: 0 };

  return {
    uid,
    callsign: sanitizeCallsign(store.callsign),
    coins: nonNegInt(store.coins),
    bestWave: nonNegInt(store.bestWave),
    highScore: nonNegInt(store.highScore),
    campaignsCleared: nonNegInt(store.campaignsCleared),
    selectedSkin: (store.selectedSkin || 'VANGUARD').slice(0, 40),
    selectedSubWeapon: store.selectedSubWeapon || 'pulse-pods',
    unlockedSkins: store.unlockedSkins.slice(0, 150),
    unlockedSubWeapons: store.unlockedSubWeapons.slice(0, 20),
    upgrades: {
      magnet: Math.min(4, nonNegInt(store.upgrades.magnet)),
      hull: Math.min(3, nonNegInt(store.upgrades.hull)),
      fireRate: Math.min(4, nonNegInt(store.upgrades.fireRate)),
      shield: Math.min(1, nonNegInt(store.upgrades.shield)),
    },
    settings: {
      sfxEnabled: Boolean(store.settings.sfxEnabled),
      musicEnabled: Boolean(store.settings.musicEnabled),
      crtScanlines: Boolean(store.settings.crtScanlines),
      screenShake: Boolean(store.settings.screenShake),
      autoFire: Boolean(store.settings.autoFire),
      hapticsEnabled: Boolean(store.settings.hapticsEnabled),
      touchDeck: store.settings.touchDeck || 'AUTO',
      difficulty: store.settings.difficulty || 'STANDARD',
    },
    missions: {
      resetDate: store.missions.resetDate || todayUtc,
      kills: nonNegInt(store.missions.kills),
      coinsCollected: nonNegInt(store.missions.coinsCollected),
      bossesDefeated: nonNegInt(store.missions.bossesDefeated),
      claimed: {
        m1: Boolean(store.missions.claimed?.m1),
        m2: Boolean(store.missions.claimed?.m2),
        m3: Boolean(store.missions.claimed?.m3),
      },
    },
    weeklyReward: {
      claimedDays: Math.min(7, nonNegInt(store.weeklyReward.claimedDays)),
      lastClaimDate: store.weeklyReward.lastClaimDate ?? null,
    },
    shipMastery: store.shipMastery ?? {},
    careerStats: {
      totalKills: nonNegInt(store.careerStats.totalKills),
      totalBosses: nonNegInt(store.careerStats.totalBosses),
      maxRunGrazes: nonNegInt(store.careerStats.maxRunGrazes),
      noHitBossClears: nonNegInt(store.careerStats.noHitBossClears),
      elitesDestroyed: nonNegInt(store.careerStats.elitesDestroyed),
      asteroidsCleared: nonNegInt(store.careerStats.asteroidsCleared),
    },
    unlockedMedals: store.unlockedMedals.slice(0, 30),
    claimedMedals: store.claimedMedals.slice(0, 30),
    modeRecords: store.modeRecords ?? {},
    dailyRecord: dailyRec,
    skinCustomizations: store.skinCustomizations ?? {},
    bestiary: {
      enemies: store.bestiary?.enemies ?? {},
      bosses: store.bestiary?.bosses ?? {},
    },
    updatedAt: new Date().toISOString(),
  };
}

export function buildLeaderboardPayload(uid: string, store: HubStore) {
  const todayUtc = getUtcDateKey();
  const isToday = store.dailyRecord?.dateKey === todayUtc;
  return {
    uid,
    callsign: sanitizeCallsign(store.callsign),
    highScore: nonNegInt(store.highScore),
    bestWave: nonNegInt(store.bestWave),
    dailyDate: todayUtc,
    dailyScore: isToday ? nonNegInt(store.dailyRecord?.bestScore) : 0,
    dailyWave: isToday ? nonNegInt(store.dailyRecord?.bestWave) : 0,
    campaignsCleared: nonNegInt(store.campaignsCleared),
    skinId: (store.selectedSkin || 'VANGUARD').slice(0, 40),
    isPublic: true as const,
    updatedAt: new Date().toISOString(),
  };
}

const lastFlushedPlayerFingerprint = new Map<string, string>();
const lastFlushedLbFingerprint = new Map<string, string>();
let syncTimer: number | null = null;
let cachedLeaderboardRows: CloudLeaderboardRecord[] = [];
let cachedLeaderboardAt = 0;
let inFlightLeaderboardFetch: Promise<CloudLeaderboardRecord[]> | null = null;

function hasShareableProgress(store: HubStore): boolean {
  return (
    nonNegInt(store.highScore) > 0 ||
    nonNegInt(store.bestWave) > 0 ||
    nonNegInt(store.dailyRecord?.bestScore) > 0 ||
    nonNegInt(store.dailyRecord?.bestWave) > 0
  );
}

export async function flushCloudSync(user: User | null, store: HubStore): Promise<void> {
  if (!FIREBASE_ENABLED || typeof window === 'undefined') return;

  let activeUser = user ?? auth.currentUser;
  if (!activeUser && hasShareableProgress(store)) {
    activeUser = await ensureGuestLeaderboardAuth();
  }
  if (!activeUser?.uid) return;

  const uid = activeUser.uid;
  const writes: Promise<void>[] = [];

  if (!activeUser.isAnonymous && activeUser.emailVerified !== false) {
    const playerPayload = buildCloudPayload(uid, store);
    const { updatedAt: _omitTs, ...fingerprintBody } = playerPayload;
    const fp = JSON.stringify(fingerprintBody);
    if (lastFlushedPlayerFingerprint.get(uid) !== fp) {
      const playerPath = `players/${uid}`;
      writes.push(
        setDoc(doc(db, 'players', uid), {
          ...playerPayload,
          updatedAt: serverTimestamp(),
        })
          .then(() => {
            lastFlushedPlayerFingerprint.set(uid, fp);
          })
          .catch((error) => handleFirestoreError(error, OperationType.WRITE, playerPath))
      );
    }
  }

  if (hasShareableProgress(store)) {
    const lbPayload = buildLeaderboardPayload(uid, store);
    const { updatedAt: _omitLbTs, ...lbFingerprintBody } = lbPayload;
    const lbFp = JSON.stringify(lbFingerprintBody);
    if (lastFlushedLbFingerprint.get(uid) !== lbFp) {
      const lbPath = `leaderboardEntries/${uid}`;
      writes.push(
        setDoc(doc(db, 'leaderboardEntries', uid), {
          ...lbPayload,
          updatedAt: serverTimestamp(),
        })
          .then(() => {
            lastFlushedLbFingerprint.set(uid, lbFp);
            cachedLeaderboardAt = 0;
          })
          .catch((error) => handleFirestoreError(error, OperationType.WRITE, lbPath))
      );
    }
  }

  if (writes.length > 0) {
    await Promise.all(writes);
  }
}

export function scheduleCloudSync(user: User | null, store: HubStore, delayMs = 1500): void {
  if (!FIREBASE_ENABLED || typeof window === 'undefined') return;
  if (syncTimer !== null) {
    window.clearTimeout(syncTimer);
  }
  const safeDelay = Math.max(1000, delayMs);
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    void flushCloudSync(user ?? auth.currentUser, store).catch(() => {});
  }, safeDelay);
}

export async function loadAndMergeCloudSave(user: User): Promise<HubStore> {
  const local = loadHubStore();
  if (!FIREBASE_ENABLED || !user?.uid || user.isAnonymous) {
    return local;
  }
  const playerPath = `players/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'players', user.uid));
    if (!snap.exists()) {
      await flushCloudSync(user, local);
      return local;
    }
    const remote = snap.data() as Partial<HubStore>;
    const merged = mergeHubStores(local, remote);
    saveHubStore(merged);
    await flushCloudSync(user, merged);
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, playerPath);
  }
}

export async function fetchGlobalLeaderboards(
  forceRefresh = false
): Promise<CloudLeaderboardRecord[]> {
  if (!FIREBASE_ENABLED || typeof window === 'undefined') return [];
  const now = Date.now();
  if (!forceRefresh && cachedLeaderboardRows.length > 0 && now - cachedLeaderboardAt < 30000) {
    return cachedLeaderboardRows;
  }
  if (!forceRefresh && inFlightLeaderboardFetch) {
    return inFlightLeaderboardFetch;
  }

  const path = 'leaderboardEntries';
  const task = (async () => {
    try {
      const q = query(
        collection(db, path),
        where('isPublic', '==', true),
        limit(150)
      );
      const snap = await getDocs(q);
      const rows: CloudLeaderboardRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (!d || d.isPublic !== true) return;
        rows.push({
          uid: typeof d.uid === 'string' ? d.uid : docSnap.id,
          callsign: sanitizeCallsign(typeof d.callsign === 'string' ? d.callsign : 'SIGNAL-01'),
          highScore: nonNegInt(d.highScore),
          bestWave: nonNegInt(d.bestWave),
          dailyDate: typeof d.dailyDate === 'string' ? d.dailyDate : '',
          dailyScore: nonNegInt(d.dailyScore),
          dailyWave: nonNegInt(d.dailyWave),
          campaignsCleared: nonNegInt(d.campaignsCleared),
          skinId: typeof d.skinId === 'string' ? d.skinId : 'VANGUARD',
        });
      });
      cachedLeaderboardRows = rows;
      cachedLeaderboardAt = Date.now();
      return rows;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      inFlightLeaderboardFetch = null;
    }
  })();

  inFlightLeaderboardFetch = task;
  return task;
}
