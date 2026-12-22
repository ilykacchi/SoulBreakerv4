import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_ROSTER } from './enemyCatalog';
import {
  BOSS_DEATH_PROFILES,
  getBossDeathProfile,
  spawnBossDeathDetonationFx,
  spawnBossDeathTickFx,
} from './bossDeathFx';

test('every boss in BOSS_ROSTER has a unique die animation profile', () => {
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const seenBanners = new Set<string>();

  assert.equal(BOSS_ROSTER.length, 43);

  for (const boss of BOSS_ROSTER) {
    const profile = BOSS_DEATH_PROFILES[boss.signature];
    assert.ok(profile, `Missing death profile for boss ${boss.id} (${boss.signature})`);
    assert.equal(getBossDeathProfile(boss.signature).id, profile.id);
    assert.ok(!seenIds.has(profile.id), `Duplicate death profile id: ${profile.id}`);
    assert.ok(!seenTitles.has(profile.title), `Duplicate death title: ${profile.title}`);
    assert.ok(!seenBanners.has(profile.bannerText), `Duplicate bannerText: ${profile.bannerText}`);
    seenIds.add(profile.id);
    seenTitles.add(profile.title);
    seenBanners.add(profile.bannerText);

    assert.ok(profile.duration > profile.explosionWindow);
    const tickFx = spawnBossDeathTickFx(
      boss.signature,
      300,
      140,
      boss.radius,
      0.5,
      boss.threatColor,
      boss.accentColor
    );
    assert.ok(tickFx.particles.length > 0, `${boss.id} tick should emit particles`);

    const detFx = spawnBossDeathDetonationFx(
      boss.signature,
      300,
      140,
      boss.threatColor,
      boss.accentColor
    );
    assert.ok(detFx.particles.length >= 40, `${boss.id} detonation should emit rich burst`);
    assert.ok(detFx.shockwaves.length >= 2, `${boss.id} detonation should emit shockwaves`);
    assert.equal(detFx.popupText, profile.bannerText);
  }
});
