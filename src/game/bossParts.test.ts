import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_ROSTER } from './enemyCatalog';
import { getBossPartLoadout } from './bossParts';

test('every boss in BOSS_ROSTER has bespoke flush integrated breakable parts', () => {
  assert.equal(BOSS_ROSTER.length, 43);

  const seenPartIds = new Set<string>();
  const seenPartLabels = new Set<string>();

  for (const boss of BOSS_ROSTER) {
    const stage1Parts = getBossPartLoadout(boss, 1, false);
    const stage3Parts = getBossPartLoadout(boss, 3, false);
    const rushParts = getBossPartLoadout(boss, 1, true);

    const isTriPart = boss.id === 'B06_HYDRA';
    const expectedStage1Count = isTriPart ? 3 : boss.index >= 4 ? 4 : 2;
    assert.equal(
      stage1Parts.length,
      expectedStage1Count,
      `${boss.id} stage 1 should mount ${expectedStage1Count} integrated parts`
    );
    const expectedFullCount = isTriPart ? 3 : 4;
    assert.equal(
      stage3Parts.length,
      expectedFullCount,
      `${boss.id} stage 3 should mount ${expectedFullCount} integrated parts`
    );
    assert.equal(
      rushParts.length,
      expectedFullCount,
      `${boss.id} boss rush should mount ${expectedFullCount} integrated parts`
    );

    const thresholds = stage3Parts.map((p) => p.breakAtHpRatio);
    assert.equal(
      new Set(thresholds).size,
      thresholds.length,
      `${boss.id} breakAtHpRatio milestones must be distinct so parts snap off progressively`
    );

    for (const part of stage3Parts) {
      assert.ok(!seenPartIds.has(part.id), `Duplicate boss part id: ${part.id}`);
      assert.ok(!seenPartLabels.has(part.label), `Duplicate boss part label: ${part.label}`);
      seenPartIds.add(part.id);
      seenPartLabels.add(part.label);

      // Flush integrated attachment directly onto the boss chassis (no detached floating gaps)
      assert.ok(
        Math.abs(part.offsetX) <= 30 && Math.abs(part.offsetY) <= 20,
        `${boss.id} part ${part.id} offset (${part.offsetX}, ${part.offsetY}) is too detached`
      );
      assert.ok(
        Math.abs(part.mountX) <= Math.abs(part.offsetX),
        `${boss.id} part ${part.id} inner seam mountX must anchor inside offsetX`
      );
      assert.ok(
        part.breakAtHpRatio > 0 && part.breakAtHpRatio < 1,
        `${boss.id} part ${part.id} breakAtHpRatio must lie strictly inside (0, 1)`
      );
      assert.ok(part.hitRadius >= 12 && part.armorScale > 0 && part.weapon.fireCd > 0);
    }
  }
});
