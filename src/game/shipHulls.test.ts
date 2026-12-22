import test from 'node:test';
import assert from 'node:assert/strict';
import { SHIP_SKINS } from './hubState';
import { SHIP_HULL_MAP } from './shipHulls';
import { SHIP_RIG_MAP, getShipRigSpec } from './shipRigFx';
import { SKIN_FX_MAP, getSkinFx } from './skinFx';

test('all 100 player plane skins have unique non-repeating pixel matrices, rig specs, and valid palettes', () => {
  assert.equal(SHIP_SKINS.length, 100);

  const seenShapes = new Map<string, string>();

  for (const skin of SHIP_SKINS) {
    assert.ok(SHIP_HULL_MAP[skin.id], `Missing bespoke hull in SHIP_HULL_MAP for ${skin.id}`);
    assert.ok(SHIP_RIG_MAP[skin.id], `Missing rig spec in SHIP_RIG_MAP for ${skin.id}`);
    assert.ok(SKIN_FX_MAP[skin.id], `Missing FX profile in SKIN_FX_MAP for ${skin.id}`);

    const fx = getSkinFx(skin);
    assert.ok(fx.flame && fx.fire && fx.death, `Incomplete FX profile for ${skin.id}`);
    assert.ok(getShipRigSpec(skin.id).rig, `Missing rig style for ${skin.id}`);

    // Verify matrix structural integrity & palette coverage
    const rows = skin.matrix;
    assert.ok(rows.length >= 14 && rows.length <= 16, `${skin.id} row count ${rows.length} out of range`);
    const expectedCols = rows[0].length;
    assert.ok(expectedCols >= 15 && expectedCols <= 17, `${skin.id} col count ${expectedCols} out of range`);

    let solidCells = 0;
    const pal = skin.palette as unknown as Record<string, string | undefined>;
    for (let r = 0; r < rows.length; r++) {
      assert.equal(
        rows[r].length,
        expectedCols,
        `${skin.id} row ${r} length ${rows[r].length} !== ${expectedCols}`
      );
      for (const ch of rows[r]) {
        if (ch === '.') continue;
        solidCells += 1;
        assert.ok(pal[ch], `${skin.id} uses pixel token '${ch}' not defined in palette`);
      }
    }
    assert.ok(solidCells >= 40, `${skin.id} has too few hull pixels (${solidCells})`);

    // Canonical trimmed bounding box signature ensures NO two skins share a silhouette!
    const trimmed = rows
      .map((row) => row.replace(/^\.+|\.+$/g, ''))
      .filter((row) => row.length > 0)
      .join('|');
    const prevId = seenShapes.get(trimmed);
    assert.ok(!prevId, `Skin ${skin.id} shares an identical silhouette with ${prevId}`);
    seenShapes.set(trimmed, skin.id);
  }
});
