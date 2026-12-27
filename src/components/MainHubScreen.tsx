import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  auth,
  ensureGuestLeaderboardAuth,
  isGuestAuthUnavailable,
  onAuthStateChanged,
  signInWithGoogle,
  signOutPilot,
  User,
} from '../firebase';
import {
  fetchGlobalLeaderboards,
  flushCloudSync,
  loadAndMergeCloudSave,
  scheduleCloudSync,
} from '../game/cloudSync';
import { DEMO_MODE, DEMO_STARTER_MODE, DEMO_STARTER_SHIP_ID } from '../game/arenaEngine';
import { BOSS_ROSTER, BossSpec, ENEMY_VARIANTS, EnemyVariantSpec } from '../game/enemyCatalog';
import {
  getBossDeathProfile,
  renderBossDeathExplosion,
  renderBossDeathPreExplosion,
} from '../game/bossDeathFx';
import {
  CloudLeaderboardRecord,
  DAILY_MISSION_DEFS,
  DifficultyMode,
  GAME_MODES,
  GameModeId,
  getCustomizedSkin,
  getDailyLeaderboard,
  getMidnightUtcCountdown,
  getScoreLeaderboard,
  getShipMasteryInfo,
  getSkinById,
  getSkinCost,
  getSubWeaponById,
  getUtcDateKey,
  getWaveLeaderboard,
  HUB_UPGRADE_DEFS,
  HubSettings,
  HubStore,
  loadHubStore,
  MEDAL_DEFS,
  MUZZLE_OVERRIDE_OPTIONS,
  MuzzleOverrideId,
  RAINBOW_FLAME_COLORS,
  sanitizeCallsign,
  saveHubStore,
  SHIP_PALETTE_THEMES,
  SHIP_SKINS,
  ShipPaletteThemeId,
  ShipSkin,
  SkinCustomization,
  SkinId,
  SUB_WEAPON_DEFS,
  THRUSTER_OVERRIDE_OPTIONS,
  ThrusterOverrideId,
  TRAIL_OVERRIDE_OPTIONS,
  TrailOverrideId,
  TouchDeckMode,
  WEEKLY_CALENDAR_REWARDS,
  WeeklyDayReward,
} from '../game/hubState';
import { triggerHaptic, useGamepadMenu } from '../game/inputManager';
import {
  CustomTrailParticle,
  getCustomizedSkinFx,
  getResolvedTrailFx,
  getShipRigSpec,
  renderCustomTrailParticle,
  renderSkinDeathSequence,
  renderSkinFlame,
  renderSkinMuzzleFlash,
  renderSkinProjectile,
  renderSkinStructuralRig,
  renderStylizedPixelMatrix,
  spawnCustomTrailParticles,
} from '../game/skinFx';
import { soundEngine } from '../game/soundEngine';
import { DistantPlanetNode, PlanetUseKind } from './DistantPlanetNode';
import { HubPlanetsCanvas, PlanetBadgeKind } from './HubPlanetsCanvas';
import { PixelBitmapText } from './PixelBitmapText';
import { FlightCoord, RelayShipNavigator } from './RelayShipNavigator';

export type HubMenuKey =
  | 'GAMEPLAY'
  | 'MISSIONS'
  | 'MEDALS'
  | 'UPGRADES'
  | 'SETTINGS'
  | 'LEADERBOARDS'
  | 'SKINS';

type HubTab = 'HUB' | HubMenuKey | 'ARCHIVE';
type LbMode = 'SCORE' | 'WAVE' | 'DAILY';
type HangarPreviewMode = 'FLAME' | 'FIRE' | 'DEATH';
type HangarBayTab = 'SPECS' | 'PAINT';
type BestiaryFilter = 'BOSSES' | 'ENEMIES';

const MENU_ITEMS: HubMenuKey[] = [
  'GAMEPLAY',
  'MISSIONS',
  'MEDALS',
  'UPGRADES',
  'SETTINGS',
  'LEADERBOARDS',
  'SKINS',
];

interface HubPlanetMeta {
  kind: PlanetBadgeKind;
  useKind: PlanetUseKind;
  xPct: number;
  yPct: number;
  subtitle: string;
  hero?: boolean;
}

const HUB_PLANET_CONSTELLATION: Record<HubMenuKey, HubPlanetMeta> = {
  GAMEPLAY: {
    kind: 'ring-cyan',
    useKind: 'gameplay',
    xPct: 16,
    yPct: 27,
    subtitle: 'DEPLOY COMBAT RUN',
    hero: true,
  },
  MISSIONS: {
    kind: 'amber-saturn',
    useKind: 'missions',
    xPct: 39,
    yPct: 18,
    subtitle: 'DAILY CONTRACTS',
  },
  MEDALS: {
    kind: 'solar-core',
    useKind: 'medals',
    xPct: 62,
    yPct: 20,
    subtitle: 'HONOR MEDALS',
  },
  UPGRADES: {
    kind: 'orbital-station',
    useKind: 'upgrades',
    xPct: 84,
    yPct: 29,
    subtitle: 'SYSTEMS & WEAPONS',
  },
  SETTINGS: {
    kind: 'ice-moon',
    useKind: 'settings',
    xPct: 24,
    yPct: 73,
    subtitle: 'SYSTEM OPTIONS',
  },
  LEADERBOARDS: {
    kind: 'violet-giant',
    useKind: 'leaderboards',
    xPct: 50,
    yPct: 78,
    subtitle: 'SECTOR RANKINGS',
  },
  SKINS: {
    kind: 'binary-moons',
    useKind: 'skins',
    xPct: 76,
    yPct: 73,
    subtitle: `${SHIP_SKINS.length} STARFIGHTERS`,
  },
};

const SETTINGS_PLANETS: PlanetBadgeKind[] = [
  'ring-cyan',
  'violet-giant',
  'ice-moon',
  'amber-saturn',
  'solar-core',
  'binary-moons',
  'orbital-station',
  'crimson-void',
];

const SETTINGS_USE_KINDS: PlanetUseKind[] = [
  'sfx',
  'music',
  'crt',
  'shake',
  'autofire',
  'haptics',
  'touch',
  'difficulty',
];

const CROWN_GRID = [
  '100010001',
  '110111011',
  '111111111',
  '111111111',
  '111111111',
];

interface MainHubScreenProps {
  onPlaySingleplayer: (
    store: HubStore,
    modeOrBossRush?: GameModeId | boolean,
    practiceBossId?: string | null
  ) => void;
  onBackToTitle: () => void;
}

const PixelCrownIcon: React.FC<{ className?: string }> = ({ className = 'h-[10px] w-[18px]' }) => (
  <svg viewBox="0 0 9 5" className={`${className} shrink-0`} shapeRendering="crispEdges" aria-hidden="true">
    {CROWN_GRID.map((row, r) =>
      Array.from(row).map((ch, c) =>
        ch === '1' ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#FFD732" /> : null
      )
    )}
  </svg>
);

const COIN_PIXEL_GRID = [
  '..YYYYYY..',
  '.YWWYYYYY.',
  'YWYYYYDDYY',
  'YYWWYYDDYY',
  'YYWWYYDDYY',
  'YYWWYYDDYY',
  'YYWWYYDDYY',
  'YYYYDDDDYY',
  '.YYYYDDYY.',
  '..DDDDDD..',
];

const PixelCoinBadge: React.FC<{ muted?: boolean; className?: string }> = ({
  muted = false,
  className = 'h-[26px] w-[26px]',
}) => {
  const palette: Record<string, string> = muted
    ? { W: '#94A3B8', Y: '#64748B', D: '#334155' }
    : { W: '#FFF8B8', Y: '#FFD741', D: '#C87D16' };

  return (
    <svg viewBox="0 0 10 10" className={`${className} shrink-0`} shapeRendering="crispEdges" aria-hidden="true">
      {COIN_PIXEL_GRID.map((row, r) =>
        Array.from(row).map((ch, c) =>
          ch !== '.' ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={palette[ch] ?? '#FFD741'} />
          ) : null
        )
      )}
    </svg>
  );
};

const CornerBrackets: React.FC<{ color?: string }> = ({ color = '#46EBFF' }) => (
  <>
    <span className="pointer-events-none absolute -top-[2px] -left-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -top-[2px] -left-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -top-[2px] -right-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -top-[2px] -right-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
  </>
);

const MiniShipIcon: React.FC<{
  skin: ShipSkin;
  customization?: SkinCustomization;
  className?: string;
  showThrust?: boolean;
}> = ({ skin, customization, className = 'h-7 w-8', showThrust = false }) => {
  const effectiveSkin = customization ? getCustomizedSkin(skin, customization) : skin;
  const rows = effectiveSkin.matrix.length;
  const cols = effectiveSkin.matrix[0]?.length ?? 15;
  const paletteMap = effectiveSkin.palette as unknown as Record<string, string>;
  let engineRow = rows - 1;
  while (engineRow > 0 && Array.from(effectiveSkin.matrix[engineRow]).every((c) => c === '.')) {
    engineRow -= 1;
  }

  return (
    <svg
      viewBox={`0 0 ${cols} ${rows + 2}`}
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Subtle dark drop silhouette for retro depth */}
      {effectiveSkin.matrix.map((row, r) =>
        Array.from(row).map((ch, c) => {
          if (ch === '.') return null;
          return (
            <rect
              key={`sh-${r}-${c}`}
              x={c}
              y={r + 0.45}
              width={1}
              height={1}
              fill="rgba(2, 4, 12, 0.55)"
            />
          );
        })
      )}
      {showThrust &&
        (effectiveSkin.rainbowThrust ? (
          RAINBOW_FLAME_COLORS.map((col, idx) => {
            const startCol = Math.max(0, Math.round((cols - RAINBOW_FLAME_COLORS.length) / 2));
            return (
              <rect
                key={`rb-${idx}`}
                x={startCol + idx}
                y={engineRow}
                width={1}
                height={idx % 2 === 0 ? 3 : 2}
                fill={col}
              />
            );
          })
        ) : (
          (() => {
            const { engines } = getShipRigSpec(effectiveSkin.id);
            if (engines === 'ring-hover') {
              return (
                <ellipse
                  cx={cols * 0.5}
                  cy={engineRow + 0.8}
                  rx={cols * 0.34}
                  ry={1}
                  fill="none"
                  stroke={effectiveSkin.thrusterColor}
                  strokeWidth={0.75}
                />
              );
            }
            const xs =
              engines === 'mono'
                ? [Math.floor(cols / 2) - 0.5]
                : engines === 'wide-twin'
                  ? [2.5, cols - 4.5]
                  : engines === 'triple'
                    ? [3, Math.floor(cols / 2) - 0.5, cols - 4]
                    : engines === 'quad'
                      ? [2, 4.5, cols - 5.5, cols - 3]
                      : cols >= 15
                        ? [5, 8]
                        : [4, 7];
            const w = engines === 'mono' ? 2.2 : engines === 'quad' ? 1.2 : 1.8;
            return (
              <>
                {xs.map((x, idx) => (
                  <rect
                    key={`th-${idx}`}
                    x={x}
                    y={engineRow}
                    width={w}
                    height={engines === 'triple' && idx === 1 ? 3.1 : 2.5}
                    fill={effectiveSkin.thrusterColor}
                  />
                ))}
              </>
            );
          })()
        ))}
      {effectiveSkin.matrix.map((row, r) =>
        Array.from(row).map((ch, c) => {
          if (ch === '.') return null;
          const up = r > 0 ? effectiveSkin.matrix[r - 1][c] : '.';
          const dn = r < rows - 1 ? effectiveSkin.matrix[r + 1][c] : '.';
          const isHull = ch !== 'O' && ch !== 'E';
          return (
            <React.Fragment key={`${r}-${c}`}>
              <rect
                x={c}
                y={r}
                width={1}
                height={1}
                fill={paletteMap[ch] ?? '#FFFFFF'}
              />
              {isHull && (up === '.' || up === 'O') && (
                <rect
                  x={c}
                  y={r}
                  width={1}
                  height={0.28}
                  fill={
                    effectiveSkin.iridescent
                      ? RAINBOW_FLAME_COLORS[(r + c) % RAINBOW_FLAME_COLORS.length]
                      : 'rgba(255,255,255,0.36)'
                  }
                  opacity={effectiveSkin.iridescent ? 0.72 : 1}
                />
              )}
              {isHull && (dn === '.' || dn === 'O') && (
                <rect x={c} y={r + 0.72} width={1} height={0.28} fill="rgba(2,4,12,0.38)" />
              )}
              {(ch === 'C' || ch === 'R') && (
                <rect
                  x={c}
                  y={r}
                  width={0.42}
                  height={0.42}
                  fill={
                    effectiveSkin.iridescent && (r + c) % 2 === 0
                      ? RAINBOW_FLAME_COLORS[(r * 2 + c) % RAINBOW_FLAME_COLORS.length]
                      : 'rgba(255,255,255,0.65)'
                  }
                />
              )}
            </React.Fragment>
          );
        })
      )}
    </svg>
  );
};

// Live animated fighter preview for the Inspection Bay in SKINS
const FighterHangarCanvas: React.FC<{
  skin: ShipSkin;
  customization?: SkinCustomization;
  mode: HangarPreviewMode;
  fxNonce: number;
}> = ({ skin, customization, mode, fxNonce }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const skinRef = useRef<ShipSkin>(skin);
  const customRef = useRef<SkinCustomization | undefined>(customization);
  const modeRef = useRef<HangarPreviewMode>(mode);
  const deathElapsedRef = useRef<number>(0);

  useEffect(() => {
    skinRef.current = skin;
    customRef.current = customization;
    deathElapsedRef.current = 0;
  }, [skin, customization]);

  useEffect(() => {
    modeRef.current = mode;
    deathElapsedRef.current = 0;
  }, [mode, fxNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getDpr = () => 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = getDpr();
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const trailParticles: CustomTrailParticle[] = [];
    const demoBullets: { x: number; y: number; vx: number; vy: number; life: number; colorIdx: number }[] = [];
    let fireCd = 0;
    let muzzleLife = 0;
    let trailCd = 0;
    let trailIdx = 0;
    let shotIndex = 0;
    let time = 0;
    let rafId = 0;
    let last = performance.now();
    let isVisible = typeof document === 'undefined' || !document.hidden;

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const dpr = getDpr();
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      const currentCustom = customRef.current;
      const currentSkin = getCustomizedSkin(skinRef.current, currentCustom);
      const currentMode = modeRef.current;
      const currentFx = getCustomizedSkinFx(currentSkin, currentCustom);
      const currentTrail = getResolvedTrailFx(currentSkin, currentCustom);
      const pal = currentSkin.palette as unknown as Record<string, string>;
      const matrix = currentSkin.matrix;
      const cx = w * 0.5;
      const cy = (currentMode === 'FIRE' ? h * 0.62 : h * 0.48) + Math.sin(time * 2.4) * 2.2;

      const rows = matrix.length;
      const cols = matrix[0]?.length ?? 15;
      const px = 3.8 * (15 / Math.max(15, cols));
      const ox = cx - (cols * px) / 2;
      const oy = cy - (rows * px) / 2;

      if (currentMode === 'DEATH') {
        deathElapsedRef.current += dt;
        const cycle = 1.65;
        const tInCycle = deathElapsedRef.current % cycle;
        const progress = Math.min(1, tInCycle / 1.25);
        renderSkinDeathSequence(ctx, currentSkin, cx, h * 0.5, 3.8, progress, currentCustom);
        rafId = requestAnimationFrame(tick);
        return;
      }

      trailCd -= dt;
      const interval =
        currentTrail.style === 'helix-ribbon' || currentTrail.style === 'prism-wake' ? 0.036 : 0.045;
      if (trailCd <= 0) {
        trailCd = interval;
        trailIdx += 1;
        const spawned = spawnCustomTrailParticles(
          currentTrail,
          cx,
          oy + rows * px - 2,
          time,
          trailIdx
        );
        trailParticles.push(...spawned);
        if (trailParticles.length > 72) {
          trailParticles.splice(0, trailParticles.length - 72);
        }
      }

      if (currentMode === 'FIRE') {
        fireCd -= dt;
        if (muzzleLife > 0) muzzleLife = Math.max(0, muzzleLife - dt);
        if (fireCd <= 0) {
          fireCd = 0.22;
          muzzleLife = 0.09;
          shotIndex += 1;
          demoBullets.push(
            { x: cx - 18, y: oy + 6, vx: 0, vy: -280, life: 0.5, colorIdx: shotIndex },
            { x: cx + 18, y: oy + 6, vx: 0, vy: -280, life: 0.5, colorIdx: shotIndex + 1 }
          );
        }
      } else {
        demoBullets.length = 0;
        muzzleLife = 0;
      }

      for (let i = demoBullets.length - 1; i >= 0; i--) {
        const b = demoBullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (b.life <= 0 || b.y < -16) {
          demoBullets.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        renderSkinProjectile(ctx, currentFx.fire, time, 1.0, b.colorIdx);
        ctx.restore();
      }

      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          trailParticles.splice(i, 1);
          continue;
        }
        renderCustomTrailParticle(ctx, p);
      }

      const bankAngle = currentMode === 'FIRE' ? Math.sin(time * 2.2) * 0.04 : Math.sin(time * 1.5) * 0.07;
      const squash = 1 - Math.abs(bankAngle) * 0.4;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(bankAngle);
      ctx.scale(squash, 1);
      renderSkinFlame(ctx, currentSkin, time, px, rows, 0.95, currentCustom);
      renderSkinStructuralRig(ctx, currentSkin, time, px, 'under');
      renderStylizedPixelMatrix(ctx, matrix, pal, px, {
        time,
        tribute: Boolean(currentSkin.tribute),
        iridescent: Boolean(currentSkin.iridescent),
      });
      renderSkinStructuralRig(ctx, currentSkin, time, px, 'over');
      ctx.restore();

      if (muzzleLife > 0) {
        renderSkinMuzzleFlash(ctx, currentFx.fire, cx - 18, oy + 6, -Math.PI / 2, muzzleLife / 0.09, shotIndex);
        renderSkinMuzzleFlash(ctx, currentFx.fire, cx + 18, oy + 6, -Math.PI / 2, muzzleLife / 0.09, shotIndex + 1);
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isVisible && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (isVisible) {
      rafId = requestAnimationFrame(tick);
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixelated block h-full w-full" />;
};

const MiniCatalogSprite: React.FC<{
  matrix: string[];
  palette: Record<string, string>;
  className?: string;
}> = ({ matrix, palette, className = 'h-[36px] w-[38px]' }) => {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 14;
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      {matrix.map((row, r) =>
        Array.from(row).map((ch, c) =>
          ch !== '.' ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={palette[ch] ?? '#FFFFFF'} />
          ) : null
        )
      )}
    </svg>
  );
};

const BestiaryPreviewCanvas: React.FC<{
  matrix: string[];
  palette: Record<string, string>;
  accentColor: string;
  thrusterColor: string;
  isBoss?: boolean;
  bossSignature?: BossSpec['signature'];
}> = ({ matrix, palette, accentColor, thrusterColor, isBoss = false, bossSignature }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const specRef = useRef({ matrix, palette, accentColor, thrusterColor, isBoss, bossSignature });
  specRef.current = { matrix, palette, accentColor, thrusterColor, isBoss, bossSignature };
  const deathTimerRef = useRef(0);

  useEffect(() => {
    deathTimerRef.current = 0;
  }, [bossSignature, matrix]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let rafId = 0;
    let last = performance.now();
    let time = 0;
    let isVisible = typeof document === 'undefined' || !document.hidden;

    const getDpr = () => 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = getDpr();
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      if (deathTimerRef.current > 0) {
        deathTimerRef.current = Math.max(0, deathTimerRef.current - dt);
      }
      const dpr = getDpr();
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      if (w > 0 && h > 0) {
        const cur = specRef.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = false;

        const cx = w * 0.5;
        const cy = h * 0.54 + Math.sin(time * 2.4) * 2.5;
        const rows = cur.matrix.length;
        const cols = cur.matrix[0]?.length ?? 14;
        const px = Math.min(4.2, (h * 0.62) / Math.max(rows, cols));
        const bodyH = rows * px;
        const bodyW = cols * px;

        if (cur.isBoss && cur.bossSignature && deathTimerRef.current > 0) {
          const prof = getBossDeathProfile(cur.bossSignature);
          const rem = deathTimerRef.current;
          const preDur = Math.max(0.1, prof.duration - prof.explosionWindow);
          const radius = Math.max(18, Math.max(bodyW, bodyH) * 0.48);

          if (rem > prof.explosionWindow) {
            const preProg = Math.max(0, Math.min(1, (prof.duration - rem) / preDur));
            renderBossDeathPreExplosion(ctx, {
              signature: cur.bossSignature,
              x: cx,
              y: cy,
              radius,
              prog: preProg,
              nowSec: time,
              accent: cur.accentColor,
              secondary: cur.thrusterColor,
              matrix: cur.matrix,
              palette: cur.palette,
              pxSize: px,
              drawMatrix: (targetCtx, flashWhite, ox, oy, rot, sx, sy, alpha) => {
                targetCtx.save();
                targetCtx.translate(cx + ox, cy + oy);
                targetCtx.rotate(rot);
                targetCtx.scale(sx, sy);
                targetCtx.globalAlpha = alpha;
                if (flashWhite) {
                  const flashPal: Record<string, string> = {};
                  for (const k of Object.keys(cur.palette)) flashPal[k] = '#FFFFFF';
                  renderStylizedPixelMatrix(targetCtx, cur.matrix, flashPal, px, { time, tribute: true });
                } else {
                  renderStylizedPixelMatrix(targetCtx, cur.matrix, cur.palette, px, { time, tribute: true });
                }
                targetCtx.restore();
              },
            });
          } else {
            const boomProg = Math.min(
              1,
              (prof.explosionWindow - rem) / Math.max(0.1, prof.explosionWindow)
            );
            renderBossDeathExplosion(ctx, {
              signature: cur.bossSignature,
              x: cx,
              y: cy,
              radius,
              boomProg,
              nowSec: time,
              accent: cur.accentColor,
              secondary: cur.thrusterColor,
              arenaWidth: w,
              arenaHeight: h,
            });
          }
        } else {
          // Ambient aura pulse
          const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(bodyW, bodyH) * 0.85);
          glow.addColorStop(0, `${cur.accentColor}44`);
          glow.addColorStop(1, `${cur.accentColor}00`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(bodyW, bodyH) * 0.85, 0, Math.PI * 2);
          ctx.fill();

          // Realistic top rear plasma plumes behind hostile ships
          const spread = Math.max(4, bodyW * 0.24);
          const flicker = Math.sin(time * 36) * 2.5 + Math.cos(time * 21) * 1.5;
          const plumeLen = (cur.isBoss ? 18 : 12) + flicker;
          for (const sx of [-spread, spread]) {
            const nx = cx + sx;
            const ny = cy - bodyH * 0.44;
            const grad = ctx.createRadialGradient(nx, ny - 2, 1, nx, ny - plumeLen * 0.3, plumeLen);
            grad.addColorStop(0, '#FFFFFF');
            grad.addColorStop(0.35, cur.thrusterColor);
            grad.addColorStop(1, `${cur.thrusterColor}00`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(nx - 3.6, ny);
            ctx.quadraticCurveTo(nx - 4.4, ny - plumeLen * 0.55, nx, ny - plumeLen);
            ctx.quadraticCurveTo(nx + 4.4, ny - plumeLen * 0.55, nx + 3.6, ny);
            ctx.closePath();
            ctx.fill();
          }

          ctx.save();
          ctx.translate(cx, cy);
          renderStylizedPixelMatrix(ctx, cur.matrix, cur.palette, px, {
            time,
            tribute: cur.isBoss,
          });
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isVisible && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (isVisible) {
      rafId = requestAnimationFrame(tick);
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', resize);
    };
  }, []);

  if (isBoss && bossSignature) {
    const prof = getBossDeathProfile(bossSignature);
    return (
      <button
        type="button"
        onClick={() => {
          deathTimerRef.current = prof.duration;
          soundEngine.tone(460, 880, 0.06, 'triangle', 0.03);
        }}
        title={`Preview Death FX: ${prof.title}`}
        className="group relative block h-full w-full cursor-pointer"
      >
        <canvas ref={canvasRef} className="pixelated block h-full w-full" />
        <span
          style={{ fontFamily: '"DotGothic16", monospace', color: accentColor }}
          className="pointer-events-none absolute right-1 bottom-0.5 bg-black/75 px-1 text-[7px] tracking-wider opacity-75 transition-opacity group-hover:opacity-100"
        >
          CLICK: DEATH FX
        </span>
      </button>
    );
  }

  return <canvas ref={canvasRef} className="pixelated block h-full w-full" />;
};

function trimName(s: string, maxLen: number): string {
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function rankColor(rank: number, isPlayer?: boolean): string {
  if (isPlayer) return '#46F0FF';
  if (rank === 1) return '#FFDC46';
  if (rank === 2) return '#CDDCEB';
  if (rank === 3) return '#DC914B';
  return '#D7E1F0';
}

export const MainHubScreen: React.FC<MainHubScreenProps> = ({
  onPlaySingleplayer,
  onBackToTitle,
}) => {
  const [store, setStore] = useState<HubStore>(() => {
    const loaded = loadHubStore();
    if (DEMO_MODE && loaded.selectedSkin !== DEMO_STARTER_SHIP_ID) {
      return { ...loaded, selectedSkin: DEMO_STARTER_SHIP_ID };
    }
    return loaded;
  });
  const [tab, setTab] = useState<HubTab>('HUB');
  const [sel, setSel] = useState<number>(0); // 0..7 for HUB options
  const [sub, setSub] = useState<number>(0); // 0-indexed item inside sub-tabs
  const [bMode, setBMode] = useState<LbMode>('SCORE');
  const [lbPage, setLbPage] = useState<number>(1);
  const [hangarMode, setHangarMode] = useState<HangarPreviewMode>('FLAME');
  const [hangarBayTab, setHangarBayTab] = useState<HangarBayTab>('SPECS');
  const [bestiaryFilter, setBestiaryFilter] = useState<BestiaryFilter>('BOSSES');
  const [fxNonce, setFxNonce] = useState<number>(0);
  const [utcCountdown, setUtcCountdown] = useState<string>(() => getMidnightUtcCountdown());
  const [weeklyOpen, setWeeklyOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const [hubScale, setHubScale] = useState<number>(1);
  const [weeklyScale, setWeeklyScale] = useState<number>(1);
  const [upgradeSubTab, setUpgradeSubTab] = useState<'SYSTEMS' | 'WEAPONS'>('SYSTEMS');
  const [flyingToPlanet, setFlyingToPlanet] = useState<HubMenuKey | null>(null);
  const [flightCoord, setFlightCoord] = useState<FlightCoord | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(() => auth.currentUser);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [cloudLeaderboards, setCloudLeaderboards] = useState<CloudLeaderboardRecord[]>([]);
  const [editingCallsign, setEditingCallsign] = useState<boolean>(false);
  const [callsignDraft, setCallsignDraft] = useState<string>(() => loadHubStore().callsign);
  const starMapRef = useRef<HTMLElement | null>(null);
  const mobilePlanetRefs = useRef<Partial<Record<HubMenuKey, HTMLDivElement | null>>>({});

  const todayUtc = getUtcDateKey();
  const effectiveClaimedDays =
    store.weeklyReward.claimedDays >= 7 && store.weeklyReward.lastClaimDate !== todayUtc
      ? 0
      : store.weeklyReward.claimedDays;
  const canClaimToday = store.weeklyReward.lastClaimDate !== todayUtc && effectiveClaimedDays < 7;
  const nextClaimableDay = canClaimToday ? effectiveClaimedDays + 1 : null;

  const claimableMissionsCount = useMemo(
    () =>
      DAILY_MISSION_DEFS.filter(
        (m) => store.missions[m.progKey] >= m.target && !store.missions.claimed[m.id]
      ).length,
    [store.missions]
  );

  const claimableMedalsCount = useMemo(
    () =>
      MEDAL_DEFS.filter(
        (m) => store.unlockedMedals.includes(m.id) && !store.claimedMedals.includes(m.id)
      ).length,
    [store.claimedMedals, store.unlockedMedals]
  );

  const playTone = useCallback(
    (f1: number, f2: number, dur = 0.055, vol = 0.035, type: OscillatorType = 'square') => {
      if (!store.settings.sfxEnabled) return;
      soundEngine.tone(f1, f2, dur, type, vol);
    },
    [store.settings.sfxEnabled]
  );

  // Responsive UIScale: fits desktop, tablet, and mobile portrait/landscape viewports cleanly
  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const stageW = tab === 'HUB' ? 900 : 540;
      const next = Math.min(1.18, (vw * 0.94) / stageW, (vh * 0.9) / 420);
      setHubScale(Math.max(0.35, next));
      const nextWeekly = Math.min(1, (vw * 0.94) / 690, (vh * 0.88) / 364);
      setWeeklyScale(Math.max(0.42, nextWeekly));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [tab]);

  // Live UTC countdown for Daily Contracts & 7-Day Rewards
  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcCountdown(getMidnightUtcCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(store.settings.sfxEnabled);
    soundEngine.setMusicEnabled(store.settings.musicEnabled);
    if (store.settings.musicEnabled) {
      soundEngine.startBgm('hub');
    } else {
      soundEngine.stopBgm();
    }
    return () => {
      soundEngine.stopBgm();
    };
  }, [store.settings.musicEnabled, store.settings.sfxEnabled]);

  const showFlash = useCallback((msg: string) => {
    setFlashMsg(msg);
    window.setTimeout(() => {
      setFlashMsg((curr) => (curr === msg ? null : curr));
    }, 1800);
  }, []);

  // Firebase Auth & Cloud Save Synchronization
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!active) return;
      setAuthUser(u);
      if (u) {
        try {
          if (!u.isAnonymous) {
            const merged = await loadAndMergeCloudSave(u);
            if (!active) return;
            saveHubStore(merged);
            setStore(merged);
            setCallsignDraft(merged.callsign);
          } else {
            await flushCloudSync(u, loadHubStore()).catch(() => {});
          }
          const lb = await fetchGlobalLeaderboards(true);
          if (active) setCloudLeaderboards(lb);
        } catch (err) {
          console.error('Cloud save sync failed:', err);
        }
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetchGlobalLeaderboards(tab === 'LEADERBOARDS')
      .then((rows) => {
        if (active) setCloudLeaderboards(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tab]);

  const updateStore = useCallback((updater: (prev: HubStore) => HubStore) => {
    setStore((prev) => {
      const next = updater(prev);
      saveHubStore(next);
      scheduleCloudSync(auth.currentUser, next);
      return next;
    });
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        const merged = await loadAndMergeCloudSave(user);
        saveHubStore(merged);
        setStore(merged);
        setCallsignDraft(merged.callsign);
        const lb = await fetchGlobalLeaderboards(true);
        setCloudLeaderboards(lb);
        playTone(540, 1280, 0.14, 0.045, 'triangle');
        showFlash(`CLOUD SYNCED: ${merged.callsign}`);
      }
    } catch (err: unknown) {
      playTone(170, 110, 0.08, 0.035, 'sawtooth');
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        showFlash('ADD DOMAIN IN FIREBASE AUTH');
      } else if (code === 'auth/popup-blocked') {
        showFlash('ALLOW POPUPS FOR GOOGLE SYNC');
      } else {
        showFlash('SIGN-IN CANCELLED');
      }
    } finally {
      setAuthBusy(false);
    }
  }, [authBusy, playTone, showFlash]);

  const handleSignOut = useCallback(async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      await flushCloudSync(auth.currentUser, store);
      await signOutPilot();
      playTone(260, 180, 0.06, 0.03, 'square');
      showFlash('SIGNED OUT // LOCAL MODE');
    } finally {
      setAuthBusy(false);
    }
  }, [authBusy, playTone, showFlash, store]);

  const handleSaveCallsign = useCallback(() => {
    const clean = sanitizeCallsign(callsignDraft);
    setCallsignDraft(clean);
    setEditingCallsign(false);
    soundEngine.playSaveCallsign();
    updateStore((prev) => {
      const next = { ...prev, callsign: clean };
      if (auth.currentUser) {
        void flushCloudSync(auth.currentUser, next)
          .then(() => fetchGlobalLeaderboards(true))
          .then((rows) => setCloudLeaderboards(rows))
          .catch(() => {});
      }
      return next;
    });
    showFlash(`CALLSIGN: ${clean}`);
  }, [callsignDraft, showFlash, updateStore]);

  const updateSkinCustomization = useCallback(
    (skinId: SkinId, patch: Partial<SkinCustomization> | null) => {
      soundEngine.playEquip();
      updateStore((prev) => {
        const nextMap = { ...(prev.skinCustomizations ?? {}) };
        if (!patch) {
          delete nextMap[skinId];
        } else {
          const cur: SkinCustomization = nextMap[skinId] ?? {
            paletteTheme: 'stock',
            thrusterStyle: 'stock',
          };
          nextMap[skinId] = { ...cur, ...patch };
        }
        return { ...prev, skinCustomizations: nextMap };
      });
    },
    [updateStore]
  );

  const launchShipToPlanet = useCallback(
    (targetName: HubMenuKey) => {
      if (flyingToPlanet) return;
      const targetIdx = MENU_ITEMS.indexOf(targetName);
      if (targetIdx >= 0) setSel(targetIdx);

      soundEngine.playShipLaunch();
      triggerHaptic('dash', store.settings.hapticsEnabled ?? true);

      let coord: FlightCoord = {
        xPct: HUB_PLANET_CONSTELLATION[targetName].xPct,
        yPct: HUB_PLANET_CONSTELLATION[targetName].yPct,
      };
      const mobileEl = mobilePlanetRefs.current[targetName];
      const mapEl = starMapRef.current;
      if (mobileEl && mobileEl.offsetParent !== null && mapEl) {
        const mr = mapEl.getBoundingClientRect();
        const pr = mobileEl.getBoundingClientRect();
        if (mr.width > 0 && mr.height > 0) {
          coord = {
            xPct: ((pr.left + pr.width * 0.5 - mr.left) / mr.width) * 100,
            yPct: ((pr.top + pr.height * 0.4 - mr.top) / mr.height) * 100,
          };
        }
      }

      setFlyingToPlanet(targetName);
      setFlightCoord(coord);
    },
    [flyingToPlanet, store.settings.hapticsEnabled]
  );

  const handleShipArrival = useCallback(() => {
    if (!flyingToPlanet) return;
    soundEngine.playPlanetArrive();
    setTab(flyingToPlanet);
    setSub(0);
    setLbPage(1);
    setFlyingToPlanet(null);
    setFlightCoord(null);
  }, [flyingToPlanet]);

  const openWeeklyPanel = useCallback(() => {
    soundEngine.playModalOpen();
    setWeeklyOpen(true);
  }, []);

  const claimCalendarDay = useCallback(
    (dayReward: WeeklyDayReward) => {
      if (dayReward.day <= effectiveClaimedDays) {
        soundEngine.playHover();
        showFlash(`DAY ${dayReward.day} ALREADY CLAIMED`);
        return;
      }
      if (nextClaimableDay === null) {
        soundEngine.playError();
        showFlash(`NEXT REWARD IN ${utcCountdown}`);
        return;
      }
      if (dayReward.day !== nextClaimableDay) {
        soundEngine.playError();
        showFlash(`CLAIM DAY ${nextClaimableDay} FIRST`);
        return;
      }

      const grantsShip = Boolean(dayReward.shipId && !store.unlockedSkins.includes(dayReward.shipId));
      const bonusIfOwned = dayReward.shipId && !grantsShip ? 250 : 0;
      const totalCr = dayReward.coins + bonusIfOwned;

      soundEngine.playClaimReward();
      updateStore((prev) => ({
        ...prev,
        coins: prev.coins + totalCr,
        weeklyReward: {
          claimedDays: dayReward.day,
          lastClaimDate: todayUtc,
        },
        unlockedSkins:
          dayReward.shipId && !prev.unlockedSkins.includes(dayReward.shipId)
            ? [...prev.unlockedSkins, dayReward.shipId]
            : prev.unlockedSkins,
      }));
      showFlash(grantsShip ? `+${dayReward.coins} CR & SOUL GUARD!` : `DAY ${dayReward.day}: +${totalCr} CR!`);
    },
    [
      effectiveClaimedDays,
      nextClaimableDay,
      showFlash,
      store.unlockedSkins,
      todayUtc,
      updateStore,
      utcCountdown,
    ]
  );

  const claimMission = useCallback(
    (idx: number) => {
      const m = DAILY_MISSION_DEFS[idx];
      if (!m) return;
      const prog = Math.min(m.target, store.missions[m.progKey]);
      const isDone = store.missions.claimed[m.id];
      if (prog >= m.target && !isDone) {
        soundEngine.playClaimReward();
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins + m.reward,
          missions: {
            ...prev.missions,
            claimed: {
              ...prev.missions.claimed,
              [m.id]: true,
            },
          },
        }));
        showFlash(`CONTRACT COMPLETE: +${m.reward} CR`);
      } else {
        soundEngine.playError();
      }
    },
    [showFlash, store.missions, updateStore]
  );

  const claimMedal = useCallback(
    (idx: number) => {
      const m = MEDAL_DEFS[idx];
      if (!m) return;
      const isUnlocked = store.unlockedMedals.includes(m.id);
      const isClaimed = store.claimedMedals.includes(m.id);
      if (isUnlocked && !isClaimed) {
        soundEngine.playMedalUnlock();
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins + m.reward,
          claimedMedals: Array.from(new Set([...prev.claimedMedals, m.id])),
        }));
        showFlash(`${m.title}: +${m.reward} CR!`);
      } else if (isClaimed) {
        soundEngine.playHover();
      } else {
        soundEngine.playError();
      }
    },
    [showFlash, store.claimedMedals, store.unlockedMedals, updateStore]
  );

  const buyOrEquipSubWeapon = useCallback(
    (idx: number) => {
      const spec = SUB_WEAPON_DEFS[idx];
      if (!spec) return;
      const isOwned = spec.cost === 0 || store.unlockedSubWeapons.includes(spec.id);
      if (isOwned) {
        soundEngine.playEquip();
        updateStore((prev) => ({ ...prev, selectedSubWeapon: spec.id }));
        showFlash(`EQUIPPED ${spec.name}`);
        return;
      }
      if (store.coins >= spec.cost) {
        soundEngine.playPurchase();
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins - spec.cost,
          unlockedSubWeapons: Array.from(new Set([...prev.unlockedSubWeapons, spec.id])),
          selectedSubWeapon: spec.id,
        }));
        showFlash(`UNLOCKED ${spec.name}!`);
      } else {
        soundEngine.playError();
        showFlash(`NEED ${spec.cost} CR`);
      }
    },
    [showFlash, store.coins, store.unlockedSubWeapons, updateStore]
  );

  const buyUpgrade = useCallback(
    (idx: number) => {
      const upg = HUB_UPGRADE_DEFS[idx];
      if (!upg) return;
      const curRank = store.upgrades[upg.id];
      if (curRank >= upg.maxRank) {
        soundEngine.playHover();
        return;
      }
      const nextCost = upg.costs[curRank];
      if (store.coins >= nextCost) {
        soundEngine.playPurchase();
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins - nextCost,
          upgrades: {
            ...prev.upgrades,
            [upg.id]: curRank + 1,
          },
        }));
        showFlash(`${upg.title} RANK ${curRank + 1}`);
      } else {
        soundEngine.playError();
        showFlash(`NEED ${nextCost} CR`);
      }
    },
    [showFlash, store.coins, store.upgrades, updateStore]
  );

  const toggleSettingAt = useCallback(
    (idx: number) => {
      const keys: (keyof HubSettings)[] = [
        'sfxEnabled',
        'musicEnabled',
        'crtScanlines',
        'screenShake',
        'autoFire',
        'hapticsEnabled',
        'touchDeck',
        'difficulty',
      ];
      const key = keys[idx];
      if (!key) return;
      updateStore((prev) => {
        if (key === 'difficulty') {
          soundEngine.playTabSwitch();
          const nextDiff: DifficultyMode =
            prev.settings.difficulty === 'STANDARD' ? 'VOID-HARD' : 'STANDARD';
          return {
            ...prev,
            settings: { ...prev.settings, difficulty: nextDiff },
          };
        }
        if (key === 'touchDeck') {
          soundEngine.playTabSwitch();
          const order: TouchDeckMode[] = ['AUTO', 'GIMBAL', 'DIRECT', 'OFF'];
          const curDeck = prev.settings.touchDeck ?? 'AUTO';
          const nextDeck = order[(order.indexOf(curDeck) + 1) % order.length];
          return {
            ...prev,
            settings: { ...prev.settings, touchDeck: nextDeck },
          };
        }
        const nextBool = !prev.settings[key];
        soundEngine.playToggle(nextBool);
        if (key === 'hapticsEnabled' && nextBool) {
          triggerHaptic('ui', true);
        }
        return {
          ...prev,
          settings: {
            ...prev.settings,
            [key]: nextBool,
          },
        };
      });
    },
    [updateStore]
  );

  const buyOrEquipSkin = useCallback(
    (skin: ShipSkin) => {
      if (DEMO_MODE && skin.id !== DEMO_STARTER_SHIP_ID) {
        soundEngine.playError();
        showFlash('[FULL VERSION ONLY]');
        return;
      }
      const isOwned =
        (!skin.weeklyExclusive && skin.price === 0) ||
        store.unlockedSkins.includes(skin.id);
      if (isOwned) {
        soundEngine.playEquip();
        updateStore((prev) => ({ ...prev, selectedSkin: skin.id }));
        return;
      }
      if (skin.weeklyExclusive) {
        openWeeklyPanel();
        return;
      }
      const cost = getSkinCost(skin);
      if (store.coins >= cost) {
        soundEngine.playPurchase();
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins - cost,
          unlockedSkins: Array.from(new Set([...prev.unlockedSkins, skin.id])),
          selectedSkin: skin.id,
        }));
        showFlash(`UNLOCKED ${skin.name}`);
      } else {
        soundEngine.playError();
        showFlash(`NEED ${cost} CR`);
      }
    },
    [openWeeklyPanel, showFlash, store.coins, store.unlockedSkins, updateStore]
  );

  const waveBoard = useMemo(
    () => getWaveLeaderboard(store, cloudLeaderboards, authUser?.uid ?? null),
    [authUser?.uid, cloudLeaderboards, store]
  );
  const scoreBoard = useMemo(
    () => getScoreLeaderboard(store, cloudLeaderboards, authUser?.uid ?? null),
    [authUser?.uid, cloudLeaderboards, store]
  );
  const dailyBoard = useMemo(
    () => getDailyLeaderboard(store, cloudLeaderboards, authUser?.uid ?? null),
    [authUser?.uid, cloudLeaderboards, store]
  );

  const activeLbRows = useMemo(() => {
    if (bMode === 'SCORE') {
      return scoreBoard.map((r, i) => ({
        rank: i + 1,
        name: r.name,
        valStr: String(r.score),
        isPlayer: r.isPlayer,
      }));
    }
    if (bMode === 'WAVE') {
      return waveBoard.map((r, i) => ({
        rank: i + 1,
        name: r.name,
        valStr: `W${r.wave}`,
        isPlayer: r.isPlayer,
      }));
    }
    return dailyBoard.map((r, i) => ({
      rank: i + 1,
      name: r.name,
      valStr: `W${r.wave}·${r.score.toLocaleString()}`,
      isPlayer: r.isPlayer,
    }));
  }, [bMode, dailyBoard, scoreBoard, waveBoard]);

  const myLbRank = useMemo(() => {
    const found = activeLbRows.find((r) => r.isPlayer);
    return found ? found.rank : null;
  }, [activeLbRows]);

  // Keyboard navigation matching SoulbreakerHubUI
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.code === 'Enter') {
          e.preventDefault();
          handleSaveCallsign();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          setEditingCallsign(false);
        }
        return;
      }

      if (profileOpen) {
        if (e.code === 'Escape' || e.code === 'KeyX') {
          e.preventDefault();
          playTone(260, 180, 0.05, 0.03, 'square');
          setProfileOpen(false);
        }
        return;
      }

      if (weeklyOpen) {
        if (e.code === 'Escape' || e.code === 'KeyX' || e.code === 'Backspace') {
          e.preventDefault();
          soundEngine.playModalClose();
          setWeeklyOpen(false);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          if (nextClaimableDay !== null) {
            const targetReward = WEEKLY_CALENDAR_REWARDS[nextClaimableDay - 1];
            if (targetReward) claimCalendarDay(targetReward);
          } else {
            soundEngine.playModalClose();
            setWeeklyOpen(false);
          }
        }
        return;
      }

      if (tab === 'HUB') {
        if (e.code === 'Escape') {
          e.preventDefault();
          playTone(220, 160, 0.06, 0.03, 'square');
          onBackToTitle();
          return;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSel((prev) => (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSel((prev) => (prev + 1) % MENU_ITEMS.length);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSel((prev) => (prev < 4 ? Math.min(MENU_ITEMS.length - 1, prev + 4) : prev - 4));
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          const opt = MENU_ITEMS[sel];
          launchShipToPlanet(opt);
        }
        return;
      }

      // Inside Sub-tabs
      if (e.code === 'KeyX' || e.code === 'Backspace' || e.code === 'Escape') {
        e.preventDefault();
        playTone(260, 180, 0.05, 0.03, 'square');
        setTab('HUB');
        return;
      }

      if (tab === 'GAMEPLAY') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((prev) => (prev - 1 + GAME_MODES.length) % GAME_MODES.length);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((prev) => (prev + 1) % GAME_MODES.length);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 2 + GAME_MODES.length) % GAME_MODES.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 2) % GAME_MODES.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          const chosen = GAME_MODES[sub] ?? GAME_MODES[0];
          if (DEMO_MODE && chosen.id !== DEMO_STARTER_MODE) {
            soundEngine.playError();
            showFlash('[FULL VERSION ONLY]');
            return;
          }
          playTone(620, 1240, 0.09, 0.045, 'triangle');
          onPlaySingleplayer(store, chosen.id);
        }
        return;
      }

      if (tab === 'MISSIONS') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((prev) => (prev - 1 + DAILY_MISSION_DEFS.length) % DAILY_MISSION_DEFS.length);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((prev) => (prev + 1) % DAILY_MISSION_DEFS.length);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 2 + DAILY_MISSION_DEFS.length) % DAILY_MISSION_DEFS.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 2) % DAILY_MISSION_DEFS.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          claimMission(sub);
        }
        return;
      }

      if (tab === 'MEDALS') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => (p - 1 + MEDAL_DEFS.length) % MEDAL_DEFS.length);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => (p + 1) % MEDAL_DEFS.length);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((p) => (p - 2 + MEDAL_DEFS.length) % MEDAL_DEFS.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((p) => (p + 2) % MEDAL_DEFS.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          claimMedal(sub);
        }
        return;
      }

      if (tab === 'UPGRADES') {
        const listLen = upgradeSubTab === 'WEAPONS' ? SUB_WEAPON_DEFS.length : HUB_UPGRADE_DEFS.length;
        if (e.code === 'Tab' || e.code === 'KeyQ' || e.code === 'KeyE') {
          e.preventDefault();
          playTone(440, 660, 0.04, 0.025, 'triangle');
          setUpgradeSubTab((prev) => (prev === 'SYSTEMS' ? 'WEAPONS' : 'SYSTEMS'));
          setSub(0);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((prev) => (prev - 1 + listLen) % listLen);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((prev) => (prev + 1) % listLen);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 2 + listLen) % listLen);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 2) % listLen);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          if (upgradeSubTab === 'WEAPONS') buyOrEquipSubWeapon(sub);
          else buyUpgrade(sub);
        }
        return;
      }

      if (tab === 'SETTINGS') {
        const count = 8;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 1 + count) % count);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 1) % count);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 4) % count);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          toggleSettingAt(sub);
        }
        return;
      }

      if (tab === 'LEADERBOARDS') {
        const maxPages = Math.max(1, Math.ceil(Math.min(100, activeLbRows.length) / 8));
        if (e.code === 'Tab') {
          e.preventDefault();
          playTone(440, 660, 0.04, 0.025, 'triangle');
          setBMode((m) =>
            m === 'SCORE' ? 'WAVE' : m === 'WAVE' ? 'DAILY' : 'SCORE'
          );
          setLbPage(1);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          soundEngine.playPageFlip();
          setLbPage((p) => Math.max(1, p - 1));
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          soundEngine.playPageFlip();
          setLbPage((p) => Math.min(maxPages, p + 1));
        }
        return;
      }

      if (tab === 'SKINS') {
        const SKINS_PER_PAGE = 8;
        const totalPages = Math.ceil(SHIP_SKINS.length / SKINS_PER_PAGE);
        const curPage = Math.floor(sub / SKINS_PER_PAGE) + 1;

        if (e.code === 'KeyQ') {
          e.preventDefault();
          playTone(380, 500, 0.04, 0.025, 'square');
          const nextPage = ((curPage - 2 + totalPages) % totalPages) + 1;
          setSub((nextPage - 1) * SKINS_PER_PAGE);
        } else if (e.code === 'KeyE') {
          e.preventDefault();
          playTone(380, 500, 0.04, 0.025, 'square');
          const nextPage = (curPage % totalPages) + 1;
          setSub((nextPage - 1) * SKINS_PER_PAGE);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.max(0, p - 1));
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.min(SHIP_SKINS.length - 1, p + 1));
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.max(0, p - 4));
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.min(SHIP_SKINS.length - 1, p + 4));
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          const sk = SHIP_SKINS[sub];
          if (sk) buyOrEquipSkin(sk);
        }
        return;
      }

      if (tab === 'ARCHIVE') {
        const listLen = bestiaryFilter === 'BOSSES' ? BOSS_ROSTER.length : ENEMY_VARIANTS.length;
        const perPage = 8;
        const totalPages = Math.ceil(listLen / perPage);
        const curPage = Math.floor(Math.min(sub, listLen - 1) / perPage) + 1;
        if (e.code === 'Tab') {
          e.preventDefault();
          playTone(440, 660, 0.04, 0.025, 'triangle');
          setBestiaryFilter((prev) => (prev === 'BOSSES' ? 'ENEMIES' : 'BOSSES'));
          setSub(0);
        } else if (e.code === 'KeyQ') {
          e.preventDefault();
          playTone(380, 500, 0.04, 0.025, 'square');
          const nextPage = ((curPage - 2 + totalPages) % totalPages) + 1;
          setSub((nextPage - 1) * perPage);
        } else if (e.code === 'KeyE') {
          e.preventDefault();
          playTone(380, 500, 0.04, 0.025, 'square');
          const nextPage = (curPage % totalPages) + 1;
          setSub((nextPage - 1) * perPage);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.max(0, p - 1));
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.min(listLen - 1, p + 1));
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.max(0, p - 4));
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.min(listLen - 1, p + 4));
        } else if (
          (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') &&
          bestiaryFilter === 'BOSSES'
        ) {
          e.preventDefault();
          if (DEMO_MODE) {
            soundEngine.playError();
            showFlash('[FULL VERSION ONLY]');
            return;
          }
          const boss = BOSS_ROSTER[Math.min(BOSS_ROSTER.length - 1, Math.max(0, sub))];
          if (boss) {
            playTone(620, 1240, 0.09, 0.045, 'triangle');
            onPlaySingleplayer(store, 'boss-practice', boss.id);
          }
        }
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeLbRows.length,
    bestiaryFilter,
    buyOrEquipSkin,
    buyOrEquipSubWeapon,
    buyUpgrade,
    claimCalendarDay,
    claimMedal,
    claimMission,
    handleSaveCallsign,
    launchShipToPlanet,
    nextClaimableDay,
    onBackToTitle,
    onPlaySingleplayer,
    playTone,
    profileOpen,
    sel,
    store,
    sub,
    tab,
    toggleSettingAt,
    upgradeSubTab,
    weeklyOpen,
  ]);

  // Full Console / Gamepad Menu Navigation across all Hub tabs & modals
  const gamepad = useGamepadMenu((action) => {
    const hapticsOn = store.settings.hapticsEnabled ?? true;
    if (weeklyOpen) {
      if (action === 'BACK') {
        soundEngine.playModalClose();
        setWeeklyOpen(false);
      } else if (action === 'CONFIRM' || action === 'START') {
        if (nextClaimableDay !== null) {
          const targetReward = WEEKLY_CALENDAR_REWARDS[nextClaimableDay - 1];
          if (targetReward) claimCalendarDay(targetReward);
        } else {
          soundEngine.playModalClose();
          setWeeklyOpen(false);
        }
      }
      return;
    }

    if (tab === 'HUB') {
      if (action === 'BACK') {
        playTone(220, 160, 0.06, 0.03, 'square');
        onBackToTitle();
      } else if (action === 'LEFT') {
        playTone(360, 480, 0.04, 0.025, 'square');
        triggerHaptic('ui', hapticsOn);
        setSel((p) => (p - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
      } else if (action === 'RIGHT') {
        playTone(360, 480, 0.04, 0.025, 'square');
        triggerHaptic('ui', hapticsOn);
        setSel((p) => (p + 1) % MENU_ITEMS.length);
      } else if (action === 'UP' || action === 'DOWN') {
        playTone(360, 480, 0.04, 0.025, 'square');
        triggerHaptic('ui', hapticsOn);
        setSel((p) => (p < 4 ? Math.min(MENU_ITEMS.length - 1, p + 4) : p - 4));
      } else if (action === 'CONFIRM' || action === 'START') {
        const opt = MENU_ITEMS[sel];
        launchShipToPlanet(opt);
      } else if (action === 'SPECIAL') {
        openWeeklyPanel();
      }
      return;
    }

    if (action === 'BACK') {
      playTone(260, 180, 0.05, 0.03, 'square');
      triggerHaptic('ui', hapticsOn);
      setTab('HUB');
      return;
    }

    if (tab === 'GAMEPLAY') {
      if (action === 'LEFT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p - 1 + GAME_MODES.length) % GAME_MODES.length);
      } else if (action === 'RIGHT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p + 1) % GAME_MODES.length);
      } else if (action === 'UP') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p - 2 + GAME_MODES.length) % GAME_MODES.length);
      } else if (action === 'DOWN') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p + 2) % GAME_MODES.length);
      } else if (action === 'CONFIRM' || action === 'START') {
        const chosen = GAME_MODES[sub] ?? GAME_MODES[0];
        if (DEMO_MODE && chosen.id !== DEMO_STARTER_MODE) {
          soundEngine.playError();
          showFlash('[FULL VERSION ONLY]');
          return;
        }
        playTone(620, 1240, 0.09, 0.045, 'triangle');
        triggerHaptic('dash', hapticsOn);
        onPlaySingleplayer(store, chosen.id);
      }
    } else if (tab === 'MISSIONS') {
      if (action === 'LEFT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p - 1 + DAILY_MISSION_DEFS.length) % DAILY_MISSION_DEFS.length);
      } else if (action === 'RIGHT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p + 1) % DAILY_MISSION_DEFS.length);
      } else if (action === 'UP') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p - 2 + DAILY_MISSION_DEFS.length) % DAILY_MISSION_DEFS.length);
      } else if (action === 'DOWN') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p + 2) % DAILY_MISSION_DEFS.length);
      } else if (action === 'CONFIRM') {
        claimMission(sub);
      }
    } else if (tab === 'MEDALS') {
      if (action === 'LEFT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p - 1 + MEDAL_DEFS.length) % MEDAL_DEFS.length);
      } else if (action === 'RIGHT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p + 1) % MEDAL_DEFS.length);
      } else if (action === 'UP') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p - 2 + MEDAL_DEFS.length) % MEDAL_DEFS.length);
      } else if (action === 'DOWN') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p + 2) % MEDAL_DEFS.length);
      } else if (action === 'CONFIRM') {
        claimMedal(sub);
      }
    } else if (tab === 'UPGRADES') {
      const listLen = upgradeSubTab === 'WEAPONS' ? SUB_WEAPON_DEFS.length : HUB_UPGRADE_DEFS.length;
      if (action === 'LB' || action === 'RB') {
        playTone(440, 660, 0.04, 0.025, 'triangle');
        setUpgradeSubTab((p) => (p === 'SYSTEMS' ? 'WEAPONS' : 'SYSTEMS'));
        setSub(0);
      } else if (action === 'LEFT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p - 1 + listLen) % listLen);
      } else if (action === 'RIGHT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => (p + 1) % listLen);
      } else if (action === 'UP') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p - 2 + listLen) % listLen);
      } else if (action === 'DOWN') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p + 2) % listLen);
      } else if (action === 'CONFIRM') {
        if (upgradeSubTab === 'WEAPONS') buyOrEquipSubWeapon(sub);
        else buyUpgrade(sub);
      }
    } else if (tab === 'SETTINGS') {
      const count = 8;
      if (action === 'LEFT') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p - 1 + count) % count);
      } else if (action === 'RIGHT') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p + 1) % count);
      } else if (action === 'UP' || action === 'DOWN') {
        playTone(360, 480, 0.04, 0.025, 'square');
        setSub((p) => (p + 4) % count);
      } else if (action === 'CONFIRM' || action === 'START') {
        toggleSettingAt(sub);
      }
    } else if (tab === 'LEADERBOARDS') {
      const maxPages = Math.max(1, Math.ceil(Math.min(100, activeLbRows.length) / 8));
      if (action === 'LB' || action === 'RB') {
        playTone(440, 660, 0.04, 0.025, 'triangle');
        setBMode((m) =>
          m === 'SCORE' ? 'WAVE' : m === 'WAVE' ? 'DAILY' : 'SCORE'
        );
        setLbPage(1);
      } else if (action === 'LEFT') {
        soundEngine.playPageFlip();
        setLbPage((p) => Math.max(1, p - 1));
      } else if (action === 'RIGHT') {
        soundEngine.playPageFlip();
        setLbPage((p) => Math.min(maxPages, p + 1));
      }
    } else if (tab === 'SKINS') {
      const SKINS_PER_PAGE = 8;
      const totalPages = Math.ceil(SHIP_SKINS.length / SKINS_PER_PAGE);
      const curPage = Math.floor(sub / SKINS_PER_PAGE) + 1;
      if (action === 'LB') {
        playTone(380, 500, 0.04, 0.025, 'square');
        const nextPage = ((curPage - 2 + totalPages) % totalPages) + 1;
        setSub((nextPage - 1) * SKINS_PER_PAGE);
      } else if (action === 'RB') {
        playTone(380, 500, 0.04, 0.025, 'square');
        const nextPage = (curPage % totalPages) + 1;
        setSub((nextPage - 1) * SKINS_PER_PAGE);
      } else if (action === 'LEFT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.max(0, p - 1));
      } else if (action === 'RIGHT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.min(SHIP_SKINS.length - 1, p + 1));
      } else if (action === 'UP') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.max(0, p - 4));
      } else if (action === 'DOWN') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.min(SHIP_SKINS.length - 1, p + 4));
      } else if (action === 'CONFIRM') {
        const sk = SHIP_SKINS[sub];
        if (sk) buyOrEquipSkin(sk);
      } else if (action === 'SPECIAL') {
        playTone(460, 680, 0.04, 0.02, 'triangle');
        setHangarMode((m) => (m === 'FLAME' ? 'FIRE' : m === 'FIRE' ? 'DEATH' : 'FLAME'));
        setFxNonce((n) => n + 1);
      }
    } else if (tab === 'ARCHIVE') {
      const listLen = bestiaryFilter === 'BOSSES' ? BOSS_ROSTER.length : ENEMY_VARIANTS.length;
      const perPage = 8;
      const totalPages = Math.ceil(listLen / perPage);
      const curPage = Math.floor(Math.min(sub, listLen - 1) / perPage) + 1;
      if (action === 'LB') {
        playTone(380, 500, 0.04, 0.025, 'square');
        const nextPage = ((curPage - 2 + totalPages) % totalPages) + 1;
        setSub((nextPage - 1) * perPage);
      } else if (action === 'RB') {
        playTone(380, 500, 0.04, 0.025, 'square');
        const nextPage = (curPage % totalPages) + 1;
        setSub((nextPage - 1) * perPage);
      } else if (action === 'LEFT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.max(0, p - 1));
      } else if (action === 'RIGHT') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.min(listLen - 1, p + 1));
      } else if (action === 'UP') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.max(0, p - 4));
      } else if (action === 'DOWN') {
        playTone(340, 440, 0.035, 0.02, 'square');
        setSub((p) => Math.min(listLen - 1, p + 4));
      } else if (action === 'SPECIAL') {
        playTone(440, 660, 0.04, 0.025, 'triangle');
        setBestiaryFilter((prev) => (prev === 'BOSSES' ? 'ENEMIES' : 'BOSSES'));
        setSub(0);
      } else if ((action === 'CONFIRM' || action === 'START') && bestiaryFilter === 'BOSSES') {
        if (DEMO_MODE) {
          soundEngine.playError();
          showFlash('[FULL VERSION ONLY]');
          return;
        }
        const boss = BOSS_ROSTER[Math.min(BOSS_ROSTER.length - 1, Math.max(0, sub))];
        if (boss) {
          playTone(620, 1240, 0.09, 0.045, 'triangle');
          onPlaySingleplayer(store, 'boss-practice', boss.id);
        }
      }
    }
  });

  const headerTitle =
    tab === 'HUB'
      ? 'SOULBREAKER // COMMAND'
      : tab === 'GAMEPLAY'
      ? 'GAMEPLAY // SELECT GAMEMODE'
      : tab === 'MISSIONS'
      ? 'COMMAND // DAILY CONTRACTS'
      : tab === 'MEDALS'
      ? 'COMMAND // ACHIEVEMENT MEDALS'
      : tab === 'UPGRADES'
      ? upgradeSubTab === 'WEAPONS'
        ? 'TECH LAB // SUB-WEAPONS'
        : 'TECH LAB // PERMANENT SYSTEMS'
      : tab === 'SETTINGS'
      ? 'SYSTEMS // OPTIONS'
      : tab === 'LEADERBOARDS'
      ? 'COMMAND // LEADERBOARDS'
      : tab === 'SKINS'
      ? `HANGAR // ${SHIP_SKINS.length}-PILOT SHIP MATRIX`
      : 'ARCHIVE // ENEMY & BOSS BESTIARY';

  const headerColor = '#46EBFF';

  // Skins pagination calculations
  const SKINS_PER_PAGE = 8;
  const totalSkinPages = Math.ceil(SHIP_SKINS.length / SKINS_PER_PAGE);
  const clampedSubSkin = Math.min(SHIP_SKINS.length - 1, Math.max(0, sub));
  const curSkinPage = Math.floor(clampedSubSkin / SKINS_PER_PAGE) + 1;
  const startSkinIdx = (curSkinPage - 1) * SKINS_PER_PAGE;
  const pageSkins = SHIP_SKINS.slice(startSkinIdx, startSkinIdx + SKINS_PER_PAGE);
  const selSkin = SHIP_SKINS[clampedSubSkin] ?? SHIP_SKINS[0];
  const selSkinCustom = store.skinCustomizations?.[selSkin.id];
  const selSkinCustomized = getCustomizedSkin(selSkin, selSkinCustom);
  const selSkinMastery = getShipMasteryInfo(store.shipMastery?.[selSkin.id] ?? 0);
  const isSelOwned =
    (!selSkin.weeklyExclusive && selSkin.price === 0) ||
    store.unlockedSkins.includes(selSkin.id);
  const isSelEq = store.selectedSkin === selSkin.id;

  // Bestiary Archive pagination calculations
  const archiveTotal = bestiaryFilter === 'BOSSES' ? BOSS_ROSTER.length : ENEMY_VARIANTS.length;
  const ARCHIVE_PER_PAGE = 8;
  const totalArchivePages = Math.ceil(archiveTotal / ARCHIVE_PER_PAGE);
  const clampedSubArchive = Math.min(archiveTotal - 1, Math.max(0, sub));
  const curArchivePage = Math.floor(clampedSubArchive / ARCHIVE_PER_PAGE) + 1;
  const startArchiveIdx = (curArchivePage - 1) * ARCHIVE_PER_PAGE;
  const pageArchiveBosses: BossSpec[] =
    bestiaryFilter === 'BOSSES'
      ? BOSS_ROSTER.slice(startArchiveIdx, startArchiveIdx + ARCHIVE_PER_PAGE)
      : [];
  const pageArchiveEnemies: EnemyVariantSpec[] =
    bestiaryFilter === 'ENEMIES'
      ? ENEMY_VARIANTS.slice(startArchiveIdx, startArchiveIdx + ARCHIVE_PER_PAGE)
      : [];
  const selArchiveBoss: BossSpec = BOSS_ROSTER[clampedSubArchive] ?? BOSS_ROSTER[0];
  const selArchiveEnemy: EnemyVariantSpec = ENEMY_VARIANTS[clampedSubArchive] ?? ENEMY_VARIANTS[0];
  const enemiesDiscovered = Object.values(store.bestiary?.enemies ?? {}).filter((e) => e.seen > 0).length;
  const bossesDiscovered = Object.values(store.bestiary?.bosses ?? {}).filter((b) => b.seen > 0).length;

  // Leaderboard pagination
  const totalLbEntries = Math.min(100, activeLbRows.length);
  const maxLbPages = Math.max(1, Math.ceil(totalLbEntries / 8));
  const safeLbPage = Math.min(maxLbPages, Math.max(1, lbPage));
  const lbSlice = activeLbRows.slice((safeLbPage - 1) * 8, safeLbPage * 8);

  const settingsPlanetItems = [
    {
      label: 'SOUND FX',
      desc: 'WEAPONS + SFX',
      isOn: store.settings.sfxEnabled,
      pillText: store.settings.sfxEnabled ? 'ON' : 'OFF',
      tone: store.settings.sfxEnabled ? ('cyan' as const) : ('muted' as const),
    },
    {
      label: 'ARCADE MUSIC',
      desc: 'HUB + BOSS SYNTH',
      isOn: store.settings.musicEnabled,
      pillText: store.settings.musicEnabled ? 'ON' : 'OFF',
      tone: store.settings.musicEnabled ? ('cyan' as const) : ('muted' as const),
    },
    {
      label: 'CRT FILTER',
      desc: 'RETRO SCANLINES',
      isOn: store.settings.crtScanlines,
      pillText: store.settings.crtScanlines ? 'ON' : 'OFF',
      tone: store.settings.crtScanlines ? ('cyan' as const) : ('muted' as const),
    },
    {
      label: 'SCREEN SHAKE',
      desc: 'CAMERA IMPACT',
      isOn: store.settings.screenShake,
      pillText: store.settings.screenShake ? 'ON' : 'OFF',
      tone: store.settings.screenShake ? ('gold' as const) : ('muted' as const),
    },
    {
      label: 'AUTO-FIRE',
      desc: 'AUTO WEAPONS',
      isOn: store.settings.autoFire,
      pillText: store.settings.autoFire ? 'ON' : 'OFF',
      tone: store.settings.autoFire ? ('gold' as const) : ('muted' as const),
    },
    {
      label: 'HAPTICS',
      desc: 'RUMBLE FEEDBACK',
      isOn: store.settings.hapticsEnabled ?? true,
      pillText: (store.settings.hapticsEnabled ?? true) ? 'ON' : 'OFF',
      tone: (store.settings.hapticsEnabled ?? true) ? ('green' as const) : ('muted' as const),
    },
    {
      label: 'FLIGHT DECK',
      desc: 'TOUCH OVERLAY',
      isOn: (store.settings.touchDeck ?? 'AUTO') !== 'OFF',
      pillText: store.settings.touchDeck ?? 'AUTO',
      tone: (store.settings.touchDeck ?? 'AUTO') !== 'OFF' ? ('cyan' as const) : ('muted' as const),
    },
    {
      label: 'DIFFICULTY',
      desc: 'COMBAT INTENSITY',
      isOn: store.settings.difficulty === 'VOID-HARD',
      pillText: store.settings.difficulty === 'VOID-HARD' ? 'VOID-HARD' : 'STD',
      tone: store.settings.difficulty === 'VOID-HARD' ? ('crimson' as const) : ('cyan' as const),
    },
  ];

  const activeHubPlanetName = MENU_ITEMS[sel] ?? 'GAMEPLAY';
  const activeHubPlanetMeta = HUB_PLANET_CONSTELLATION[activeHubPlanetName];

  return (
    <div
      data-tab={tab}
      className="safe-area-pad relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#02040A] select-none"
    >
      {/* Deep Space Distant Planets Backdrop matching Lore */}
      <HubPlanetsCanvas
        activeIndex={tab === 'HUB' ? sel : sub}
        inOptions={tab === 'SETTINGS'}
        foregroundPlanetsMode={tab === 'HUB' || tab === 'SETTINGS'}
      />

      {store.settings.crtScanlines && (
        <div className="crt-scanlines pointer-events-none fixed inset-0 z-50 opacity-25" />
      )}

      {/* INDIVIDUAL DISTANT PLANETS VIEW FOR HUB AND SETTINGS (OPTIONS) */}
      {(tab === 'HUB' || tab === 'SETTINGS') ? (
        <div className="relative z-10 flex h-full w-full flex-col justify-between px-3 py-3 sm:px-8 sm:py-5">
          {/* Top Deep-Space Telemetry Header */}
          <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 border-b border-cyan-500/30 pb-2 sm:gap-3 sm:pb-2.5">
            <div className="flex flex-col">
              <span
                style={{ fontFamily: '"Jersey 10", monospace' }}
                className="text-2xl leading-none tracking-[0.14em] text-[#38E8FF] sm:text-3xl"
              >
                {tab === 'HUB' ? 'SOULBREAKER STAR MAP' : 'SYSTEMS · PLANETARY OPTIONS'}
              </span>
              <span
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="mt-0.5 text-[10px] tracking-[0.16em] text-slate-400 sm:text-xs"
              >
                {tab === 'HUB'
                  ? `LOCKED WORLD: ${activeHubPlanetName} · ${activeHubPlanetMeta.subtitle}`
                  : `TARGET MODULE: ${settingsPlanetItems[sub]?.label ?? 'SOUND FX'} · CLICK ANY PLANET TO TOGGLE`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {flashMsg && (
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="border border-[#4ADE80]/50 bg-[#0A261A]/90 px-2 py-1 text-[10px] tracking-[0.1em] text-[#82FFAF]"
                >
                  {flashMsg}
                </span>
              )}

              {tab === 'HUB' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playTone(460, 820, 0.06, 0.035, 'triangle');
                      setTab('ARCHIVE');
                      setSub(0);
                    }}
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap border border-amber-400/50 bg-[#1B1206]/85 px-3 text-[11px] tracking-[0.12em] text-[#FFD741] transition-colors hover:border-[#FFD741]"
                  >
                    BESTIARY ({bossesDiscovered}/{BOSS_ROSTER.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTone(460, 740, 0.06, 0.035, 'triangle');
                      setCallsignDraft(store.callsign);
                      setProfileOpen(true);
                    }}
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap border px-3 text-[11px] tracking-[0.12em] transition-colors ${
                      authUser
                        ? 'border-emerald-400/55 bg-[#062218]/90 text-emerald-300 hover:border-emerald-300'
                        : 'border-cyan-500/45 bg-[#061824]/85 text-[#46F0FF] hover:border-cyan-400'
                    }`}
                  >
                    {authUser ? `CLOUD: ${store.callsign}` : `PILOT: ${store.callsign}`}
                  </button>
                  <button
                    type="button"
                    onClick={openWeeklyPanel}
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap border px-3 text-[11px] tracking-[0.12em] transition-colors ${
                      canClaimToday
                        ? 'border-[#FFD741] bg-[#241B08]/90 text-[#FFD741] hover:bg-[#36280C]'
                        : 'border-cyan-500/45 bg-[#061824]/85 text-[#46F0FF] hover:border-cyan-400'
                    }`}
                  >
                    {canClaimToday
                      ? `WEEKLY DROP ${nextClaimableDay}/7`
                      : `7-DAY ${effectiveClaimedDays}/7 · ${utcCountdown}`}
                  </button>
                </>
              )}

              <div className="flex min-h-[40px] items-center border border-[#FFD741]/45 bg-[#120F07]/85 px-3">
                <span
                  style={{ fontFamily: '"Jersey 10", monospace' }}
                  className="text-xl tracking-[0.12em] text-[#FFDC55]"
                >
                  CR:{store.coins}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (tab === 'HUB') {
                    playTone(240, 160, 0.05, 0.03, 'square');
                    onBackToTitle();
                  } else {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }
                }}
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap border border-slate-700 bg-black/75 px-3 text-xs tracking-[0.14em] text-slate-300 transition-colors hover:border-cyan-400 hover:text-white"
              >
                {tab === 'HUB'
                  ? gamepad.connected
                    ? `[${gamepad.glyphs.back}] TITLE`
                    : '[ESC] TITLE'
                  : gamepad.connected
                    ? `[${gamepad.glyphs.back}] STAR MAP`
                    : '[X] STAR MAP'}
              </button>
            </div>
          </header>

          {/* Center Distant-Planet Menu Stage */}
          {tab === 'HUB' ? (
            <main
              ref={starMapRef}
              className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden"
            >
              {/* Player's Equipped Ship stationed at the Relay Core — flies to whichever planet you select! */}
              <RelayShipNavigator
                skin={getSkinById(store.selectedSkin)}
                skinCustomization={store.skinCustomizations?.[store.selectedSkin]}
                lockedCoord={{
                  xPct: activeHubPlanetMeta.xPct,
                  yPct: activeHubPlanetMeta.yPct,
                }}
                flightTarget={flightCoord}
                onArrive={handleShipArrival}
                onCenterClick={() => launchShipToPlanet(activeHubPlanetName)}
              />

              {/* Desktop/Tablet Organic Deep-Space Constellation */}
              <div className="relative hidden h-full w-full md:block">
                {/* Faint Constellation Connection Lines */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <polyline
                    points="16,27 39,18 62,20 84,29"
                    fill="none"
                    stroke="rgba(56, 232, 255, 0.14)"
                    strokeWidth="0.25"
                    strokeDasharray="1.2 1.2"
                  />
                  <polyline
                    points="24,73 50,78 76,73"
                    fill="none"
                    stroke="rgba(167, 139, 250, 0.14)"
                    strokeWidth="0.25"
                    strokeDasharray="1.2 1.2"
                  />
                </svg>

                {MENU_ITEMS.map((name, idx) => {
                  const meta = HUB_PLANET_CONSTELLATION[name];
                  const active = idx === sel;
                  const readyCount =
                    name === 'MISSIONS'
                      ? claimableMissionsCount
                      : name === 'MEDALS'
                      ? claimableMedalsCount
                      : 0;
                  return (
                    <div
                      key={name}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${meta.xPct}%`, top: `${meta.yPct}%` }}
                    >
                      <DistantPlanetNode
                        kind={meta.kind}
                        useKind={meta.useKind}
                        title={name}
                        subtitle={meta.subtitle}
                        badgeText={
                          readyCount > 0
                            ? `+${readyCount} READY`
                            : name === 'GAMEPLAY'
                              ? 'LAUNCH'
                              : undefined
                        }
                        badgeTone={readyCount > 0 ? 'gold' : 'cyan'}
                        selected={active}
                        incoming={flyingToPlanet === name}
                        lit
                        hero={meta.hero}
                        floatDelaySec={idx * 0.45}
                        onMouseEnter={() => {
                          if (!flyingToPlanet && sel !== idx) {
                            playTone(340, 440, 0.03, 0.02, 'square');
                            setSel(idx);
                          }
                        }}
                        onClick={() => launchShipToPlanet(name)}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Mobile / Compact Planetary Grid */}
              <div className="grid h-full w-full grid-cols-2 place-items-center gap-3 overflow-y-auto py-3 sm:grid-cols-4 md:hidden">
                {MENU_ITEMS.map((name, idx) => {
                  const meta = HUB_PLANET_CONSTELLATION[name];
                  const active = idx === sel;
                  const readyCount =
                    name === 'MISSIONS'
                      ? claimableMissionsCount
                      : name === 'MEDALS'
                      ? claimableMedalsCount
                      : 0;
                  const isOddLast =
                    MENU_ITEMS.length % 2 === 1 && idx === MENU_ITEMS.length - 1;
                  return (
                    <div
                      key={name}
                      ref={(el) => {
                        mobilePlanetRefs.current[name] = el;
                      }}
                      className={isOddLast ? 'col-span-2 sm:col-span-1 justify-self-center' : ''}
                    >
                      <DistantPlanetNode
                        kind={meta.kind}
                        useKind={meta.useKind}
                        title={name}
                        subtitle={meta.subtitle}
                        badgeText={readyCount > 0 ? `+${readyCount} READY` : undefined}
                        badgeTone={readyCount > 0 ? 'gold' : 'cyan'}
                        selected={active}
                        incoming={flyingToPlanet === name}
                        lit
                        sizePx={58}
                        floatDelaySec={idx * 0.4}
                        onMouseEnter={() => {
                          if (!flyingToPlanet && sel !== idx) setSel(idx);
                        }}
                        onClick={() => launchShipToPlanet(name)}
                      />
                    </div>
                  );
                })}
              </div>
            </main>
          ) : (
            /* SETTINGS TAB: 8 INDIVIDUAL SYSTEM PLANETS IN DEEP SPACE */
            <main className="relative mx-auto flex w-full max-w-4xl flex-1 items-start justify-center overflow-y-auto px-1 pt-5 pb-6 sm:items-center">
              <div className="grid w-full grid-cols-2 place-items-center gap-4 sm:grid-cols-4 sm:gap-y-7">
                {settingsPlanetItems.map((item, idx) => (
                  <DistantPlanetNode
                    key={item.label}
                    kind={SETTINGS_PLANETS[idx] ?? 'ring-cyan'}
                    useKind={SETTINGS_USE_KINDS[idx]}
                    title={item.label}
                    subtitle={item.desc}
                    badgeText={item.pillText}
                    badgeTone={item.tone}
                    selected={idx === sub}
                    lit={idx === 7 ? true : item.isOn}
                    sizePx={76}
                    floatDelaySec={idx * 0.42}
                    onMouseEnter={() => {
                      if (sub !== idx) {
                        playTone(340, 440, 0.03, 0.02, 'square');
                        setSub(idx);
                      }
                    }}
                    onClick={() => {
                      setSub(idx);
                      toggleSettingAt(idx);
                    }}
                  />
                ))}
              </div>
            </main>
          )}

          {/* Bottom Deep-Space Telemetry Bar */}
          <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
            <span
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="text-[11px] tracking-[0.14em] text-slate-400"
            >
              {tab === 'HUB'
                ? gamepad.connected
                  ? `[${gamepad.glyphs.family}] DPAD ORBIT PLANETS · [${gamepad.glyphs.confirm}] LAND`
                  : '[WASD / ARROWS] ORBIT PLANETS · [ENTER / TAP] LAND ON PLANET'
                : gamepad.connected
                  ? `[${gamepad.glyphs.confirm}] TOGGLE SYSTEM PLANET · [${gamepad.glyphs.back}] BACK`
                  : '[CLICK / ENTER] TOGGLE SYSTEM PLANET · [X / ESC] RETURN TO STAR MAP'}
            </span>

            {tab === 'HUB' && waveBoard[0] ? (
              <button
                type="button"
                onClick={() => {
                  playTone(480, 720, 0.06, 0.035, 'triangle');
                  setTab('LEADERBOARDS');
                  setLbPage(1);
                }}
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="cursor-pointer text-[11px] tracking-[0.12em] text-cyan-300/85 hover:text-[#FFD741]"
              >
                TOP RECORD: #{1} {trimName(waveBoard[0].name, 11)} · W{waveBoard[0].wave}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTone(260, 180, 0.05, 0.03, 'square');
                  setTab('HUB');
                }}
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="min-h-[40px] cursor-pointer border border-cyan-500/50 bg-[#04141C]/90 px-4 text-xs tracking-[0.14em] text-[#38E8FF] hover:border-[#38E8FF]"
              >
                RETURN TO STAR MAP
              </button>
            )}
          </footer>
        </div>
      ) : (
        /* Centered Sub-Tab Stage (540x420) for GAMEPLAY, MISSIONS, MEDALS, UPGRADES, LEADERBOARDS, SKINS, DONATIONS */
        <div
          className="relative z-10 shrink-0"
          style={{
            width: 540,
            height: 420,
            transform: `scale(${hubScale})`,
            transformOrigin: 'center center',
          }}
        >
          <section
            className="absolute top-0 left-0 border-2 border-[#2882AF] bg-[#060913]/92"
            style={{
              width: 540,
              height: 420,
            }}
          >
            <CornerBrackets color="#46EBFF" />

            {/* Header Bar (536x44) */}
            <header className="relative flex h-[44px] w-full items-center justify-between border-b border-[#2878A5] bg-[#0A101D]/90 px-[18px]">
              <PixelBitmapText text={headerTitle} color={headerColor} scale={2} letterGap={1} />
              <div className="flex items-center gap-2">
                {flashMsg && (
                  <span
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className="bg-[#0E2236] px-1.5 py-0.5 text-[10px] tracking-[0.08em] text-[#82FFAF]"
                  >
                    {flashMsg}
                  </span>
                )}
                <PixelBitmapText text={`CR:${store.coins}`} color="#FFDC55" scale={2} letterGap={1} />
              </div>
            </header>

            {false && (
              <div />
            )}

          {/* 1B. GAMEPLAY MODE SELECT TAB */}
          {tab === 'GAMEPLAY' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={`MODES: ${DEMO_MODE ? 1 : GAME_MODES.length}/${GAME_MODES.length}`}
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  {getSkinById(store.selectedSkin).name} · {getSubWeaponById(store.selectedSubWeapon).name}
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-[4px] [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-[#1C2C44]">
                <div className="grid grid-cols-2 gap-[8px] pb-[10px]">
                  {GAME_MODES.map((modeSpec, idx) => {
                    const active = idx === sub;
                    const demoLocked = DEMO_MODE && modeSpec.id !== DEMO_STARTER_MODE;
                    const isPrimary = idx === 0;
                    const rec =
                      modeSpec.id === 'daily-seed'
                        ? store.dailyRecord?.dateKey === todayUtc
                          ? store.dailyRecord
                          : undefined
                        : store.modeRecords?.[modeSpec.id];
                    const bestLabel =
                      rec && (rec.bestScore > 0 || rec.bestWave > 0)
                        ? `BEST W${String(rec.bestWave).padStart(2, '0')} · ${rec.bestScore.toLocaleString()}`
                        : modeSpec.id === 'daily-seed'
                          ? `RESET ${utcCountdown}`
                          : modeSpec.crMultiplier;
                    return (
                      <button
                        key={modeSpec.id}
                        type="button"
                        onMouseEnter={() => {
                          if (sub !== idx) {
                            playTone(340, 440, 0.03, 0.02, 'square');
                            setSub(idx);
                          }
                        }}
                        onClick={() => {
                          if (demoLocked) {
                            soundEngine.playError();
                            showFlash('[FULL VERSION ONLY]');
                            return;
                          }
                          playTone(620, 1240, 0.09, 0.045, 'triangle');
                          onPlaySingleplayer(store, modeSpec.id);
                        }}
                        className={`relative flex h-[74px] items-center justify-between px-[10px] py-[6px] text-left transition-colors ${
                          isPrimary ? 'col-span-2' : ''
                        } ${
                          demoLocked
                            ? 'cursor-not-allowed bg-[#0B0910] opacity-80'
                            : active
                              ? 'cursor-pointer bg-[#0E2034]'
                              : 'cursor-pointer bg-[#090D16] hover:bg-[#0D1626]'
                        } ${
                          active
                            ? demoLocked
                              ? 'border-2 border-[#FF6B8A]'
                              : 'border-2 border-[#46EBFF]'
                            : demoLocked
                              ? 'border border-[#3B2430]'
                              : 'border border-[#1C2A41]'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-[3px] pr-2">
                          <span
                            style={{
                              fontFamily: '"Jersey 10", monospace',
                              color: demoLocked
                                ? '#B79CAE'
                                : active
                                  ? '#FFF564'
                                  : '#FFFFFF',
                            }}
                            className="truncate text-[16px] leading-none tracking-[0.07em]"
                          >
                            {modeSpec.name}
                          </span>
                          <span
                            style={{ fontFamily: '"DotGothic16", monospace' }}
                            className="truncate text-[9px] text-[#8CA5C3]"
                          >
                            {modeSpec.subtitle}
                          </span>
                          <div className="mt-[2px] flex items-center gap-[6px]">
                            <div className="h-[4px] flex-1 bg-[#121826]">
                              <div
                                className="h-full"
                                style={{
                                  width: demoLocked ? '0%' : '100%',
                                  backgroundColor: modeSpec.accentColor,
                                }}
                              />
                            </div>
                            <span
                              style={{
                                fontFamily: '"DotGothic16", monospace',
                                color: demoLocked ? '#FF9CB0' : '#A0B9D2',
                              }}
                              className="shrink-0 text-[8px] tracking-[0.04em] tabular-nums"
                            >
                              {demoLocked ? '[FULL VERSION ONLY]' : bestLabel}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`flex h-[28px] w-[72px] shrink-0 items-center justify-center border ${
                            demoLocked
                              ? 'border-[#572838] bg-[#1C0C14]'
                              : active
                                ? 'border-[#50F582] bg-[#16412D]'
                                : 'border-[#2882AF] bg-[#0C232A]'
                          }`}
                        >
                          <PixelBitmapText
                            text={demoLocked ? 'LOCKED' : 'DEPLOY'}
                            color={demoLocked ? '#FF8AA2' : active ? '#82FFAF' : '#46F0FF'}
                            scale={1.3}
                            letterGap={1}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex w-full items-center justify-between pb-[10px] pt-[6px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] DEPLOY MODE"
                  color="#788CA5"
                  scale={1.45}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(460, 820, 0.05, 0.03, 'triangle');
                    setBestiaryFilter('BOSSES');
                    setTab('ARCHIVE');
                    setSub(0);
                  }}
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="cursor-pointer whitespace-nowrap border border-[#FFD741]/60 bg-[#1B1306] px-2 py-0.5 text-[9px] tracking-[0.08em] text-[#FFD741] hover:border-[#FFD741]"
                >
                  BOSS ARCHIVE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 2. MISSIONS TAB */}
          {tab === 'MISSIONS' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={`CLAIMED: ${DAILY_MISSION_DEFS.filter((m) => store.missions.claimed[m.id]).length}/${DAILY_MISSION_DEFS.length}`}
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  RESETS IN {utcCountdown}
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-[4px] [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-[#1C2C44]">
                <div className="grid grid-cols-2 gap-[8px] pb-[10px]">
                  {DAILY_MISSION_DEFS.map((m, idx) => {
                    const prog = Math.min(m.target, store.missions[m.progKey]);
                    const isDone = store.missions.claimed[m.id];
                    const canClaim = prog >= m.target && !isDone;
                    const active = idx === sub;
                    const accent = canClaim ? '#FFD741' : '#46EBFF';

                    return (
                      <button
                        key={m.id}
                        type="button"
                        onMouseEnter={() => {
                          if (sub !== idx) setSub(idx);
                        }}
                        onClick={() => claimMission(idx)}
                        className={`relative flex h-[66px] cursor-pointer items-center justify-between px-[10px] py-[6px] text-left transition-colors ${
                          active ? 'bg-[#0E2034]' : 'bg-[#090D16]'
                        } ${
                          canClaim
                            ? 'border-2 border-[#FFD741]'
                            : active
                            ? 'border-2 border-[#46EBFF]'
                            : 'border border-[#1C2A41]'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-[3px] pr-2">
                          <span
                            style={{
                              fontFamily: '"Jersey 10", monospace',
                              color: canClaim ? '#FFF564' : isDone ? accent : '#FFFFFF',
                            }}
                            className="truncate text-[16px] leading-none tracking-[0.08em]"
                          >
                            {m.title}
                          </span>
                          <span
                            style={{ fontFamily: '"DotGothic16", monospace' }}
                            className="truncate text-[9px] text-[#8CA5C3]"
                          >
                            {m.desc}
                          </span>
                          <div className="mt-[2px] flex items-center gap-[6px]">
                            <div className="h-[4px] flex-1 bg-[#121826]">
                              <div
                                className="h-full"
                                style={{
                                  width: `${Math.min(100, Math.round((prog / m.target) * 100))}%`,
                                  backgroundColor: isDone ? '#46F0FF' : accent,
                                }}
                              />
                            </div>
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="text-[9px] text-[#A0B9D2] tabular-nums"
                            >
                              {prog}/{m.target}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`flex h-[28px] w-[72px] shrink-0 items-center justify-center border ${
                            canClaim
                              ? 'border-[#50F582] bg-[#16412D]'
                              : isDone
                              ? 'border-[#2882AF] bg-[#0C232A]'
                              : 'border-[#2D374B] bg-[#0E1420]'
                          }`}
                        >
                          <PixelBitmapText
                            text={isDone ? 'CLAIMED' : `+${m.reward}`}
                            color={isDone ? '#46F0FF' : canClaim ? '#82FFAF' : '#A0B4CD'}
                            scale={1.3}
                            letterGap={1}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex w-full items-center justify-between pb-[10px] pt-[6px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] CLAIM CONTRACT CR"
                  color="#788CA5"
                  scale={1.5}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 2B. ACHIEVEMENT MEDALS TAB */}
          {tab === 'MEDALS' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={`UNLOCKED: ${store.unlockedMedals.length}/${MEDAL_DEFS.length}`}
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  {claimableMedalsCount > 0
                    ? `${claimableMedalsCount} MEDAL REWARD READY`
                    : 'EARN MEDALS IN ANY MODE'}
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-[4px] [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-[#1C2C44]">
                <div className="grid grid-cols-2 gap-[8px] pb-[10px]">
                  {MEDAL_DEFS.map((m, idx) => {
                    const { cur, target } = m.getProgress(store);
                    const isUnlocked = store.unlockedMedals.includes(m.id);
                    const isClaimed = store.claimedMedals.includes(m.id);
                    const canClaim = isUnlocked && !isClaimed;
                    const active = idx === sub;

                    return (
                      <button
                        key={m.id}
                        type="button"
                        onMouseEnter={() => {
                          if (sub !== idx) setSub(idx);
                        }}
                        onClick={() => claimMedal(idx)}
                        className={`relative flex h-[66px] cursor-pointer items-center justify-between px-[10px] py-[6px] text-left transition-colors ${
                          active ? 'bg-[#0E2034]' : 'bg-[#090D16]'
                        } ${
                          canClaim
                            ? 'border-2 border-[#FFD741]'
                            : active
                            ? 'border-2 border-[#46EBFF]'
                            : 'border border-[#1C2A41]'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-[3px] pr-2">
                          <span
                            style={{
                              fontFamily: '"Jersey 10", monospace',
                              color: canClaim ? '#FFF564' : isClaimed ? m.color : '#FFFFFF',
                            }}
                            className="truncate text-[16px] leading-none tracking-[0.08em]"
                          >
                            {m.title}
                          </span>
                          <span
                            style={{ fontFamily: '"DotGothic16", monospace' }}
                            className="truncate text-[9px] text-[#8CA5C3]"
                          >
                            {m.desc}
                          </span>
                          <div className="mt-[2px] flex items-center gap-[6px]">
                            <div className="h-[4px] flex-1 bg-[#121826]">
                              <div
                                className="h-full"
                                style={{
                                  width: `${Math.min(100, Math.round((cur / target) * 100))}%`,
                                  backgroundColor: canClaim ? '#FFD741' : m.color,
                                }}
                              />
                            </div>
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="text-[9px] text-[#A0B9D2] tabular-nums"
                            >
                              {cur}/{target}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`flex h-[28px] w-[72px] shrink-0 items-center justify-center border ${
                            canClaim
                              ? 'border-[#50F582] bg-[#16412D]'
                              : isClaimed
                              ? 'border-[#2882AF] bg-[#0C232A]'
                              : 'border-[#2D374B] bg-[#0E1420]'
                          }`}
                        >
                          <PixelBitmapText
                            text={isClaimed ? 'EARNED' : `+${m.reward}`}
                            color={isClaimed ? '#46F0FF' : canClaim ? '#82FFAF' : '#A0B4CD'}
                            scale={1.3}
                            letterGap={1}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex w-full items-center justify-between pb-[10px] pt-[6px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] CLAIM MEDAL CR"
                  color="#788CA5"
                  scale={1.5}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 3. UPGRADES TAB (SYSTEMS + SECONDARY WEAPON MODULES) */}
          {tab === 'UPGRADES' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={
                    upgradeSubTab === 'SYSTEMS'
                      ? `RANKS: ${HUB_UPGRADE_DEFS.reduce((acc, u) => acc + store.upgrades[u.id], 0)}/${HUB_UPGRADE_DEFS.reduce((acc, u) => acc + u.maxRank, 0)}`
                      : `OWNED: ${SUB_WEAPON_DEFS.filter((w) => w.cost === 0 || store.unlockedSubWeapons.includes(w.id)).length}/${SUB_WEAPON_DEFS.length}`
                  }
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  {upgradeSubTab === 'SYSTEMS'
                    ? 'PERMANENT SHIP SYSTEMS'
                    : 'SECONDARY WEAPON MODULES'}
                </span>
              </div>

              {/* Sub-tab selector */}
              <div className="mb-[8px] flex w-full items-center gap-[8px]">
                {(
                  [
                    { key: 'SYSTEMS', label: 'SHIP SYSTEMS' },
                    { key: 'WEAPONS', label: 'SUB-WEAPONS' },
                  ] as const
                ).map((st) => {
                  const isAct = upgradeSubTab === st.key;
                  return (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => {
                        playTone(440, 660, 0.04, 0.025, 'triangle');
                        setUpgradeSubTab(st.key);
                        setSub(0);
                      }}
                      className={`flex h-[26px] flex-1 cursor-pointer items-center justify-center ${
                        isAct
                          ? 'border-[1.5px] border-[#46EBFF] bg-[#10283E]'
                          : 'border border-[#1C2C44] bg-[#0A0E18] hover:border-[#2882AF]'
                      }`}
                    >
                      <PixelBitmapText
                        text={st.label}
                        color={isAct ? '#FFF56E' : '#8296AF'}
                        scale={1.4}
                        letterGap={1}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-[4px] [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-[#1C2C44]">
                {upgradeSubTab === 'SYSTEMS' ? (
                  <div className="grid grid-cols-2 gap-[8px] pb-[10px]">
                    {HUB_UPGRADE_DEFS.map((upg, idx) => {
                      const active = idx === sub;
                      const curRank = store.upgrades[upg.id];
                      const isMax = curRank >= upg.maxRank;
                      const nextCost = isMax ? 0 : upg.costs[curRank];
                      const canBuy = !isMax && store.coins >= nextCost;

                      return (
                        <button
                          key={upg.id}
                          type="button"
                          onMouseEnter={() => {
                            if (sub !== idx) setSub(idx);
                          }}
                          onClick={() => {
                            setSub(idx);
                            buyUpgrade(idx);
                          }}
                          className={`relative flex h-[66px] cursor-pointer items-center justify-between px-[10px] py-[6px] text-left transition-colors ${
                            active ? 'bg-[#0E2034]' : 'bg-[#090D16]'
                          } ${
                            canBuy
                              ? 'border-2 border-[#FFD741]'
                              : active
                              ? 'border-2 border-[#46EBFF]'
                              : 'border border-[#1C2A41]'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-[3px] pr-2">
                            <span
                              style={{
                                fontFamily: '"Jersey 10", monospace',
                                color: canBuy ? '#FFF564' : isMax ? '#46F0FF' : '#FFFFFF',
                              }}
                              className="truncate text-[16px] leading-none tracking-[0.08em]"
                            >
                              {upg.title}
                            </span>
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="truncate text-[9px] text-[#8CA5C3]"
                            >
                              {upg.desc}
                            </span>
                            <div className="mt-[2px] flex items-center gap-[6px]">
                              <div className="h-[4px] flex-1 bg-[#121826]">
                                <div
                                  className="h-full"
                                  style={{
                                    width: `${Math.min(100, Math.round((curRank / upg.maxRank) * 100))}%`,
                                    backgroundColor: canBuy ? '#FFD741' : '#46F0FF',
                                  }}
                                />
                              </div>
                              <span
                                style={{ fontFamily: '"DotGothic16", monospace' }}
                                className="text-[9px] text-[#A0B9D2] tabular-nums"
                              >
                                {curRank}/{upg.maxRank}
                              </span>
                            </div>
                          </div>

                          <div
                            className={`flex h-[28px] w-[72px] shrink-0 items-center justify-center border ${
                              canBuy
                                ? 'border-[#50F582] bg-[#16412D]'
                                : isMax
                                ? 'border-[#2882AF] bg-[#0C232A]'
                                : 'border-[#2D374B] bg-[#0E1420]'
                            }`}
                          >
                            <PixelBitmapText
                              text={isMax ? 'MAXED' : `${nextCost}`}
                              color={isMax ? '#46F0FF' : canBuy ? '#82FFAF' : '#A0B4CD'}
                              scale={1.3}
                              letterGap={1}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-[8px] pb-[10px]">
                    {SUB_WEAPON_DEFS.map((wep, idx) => {
                      const active = idx === sub;
                      const isOwned = wep.cost === 0 || store.unlockedSubWeapons.includes(wep.id);
                      const isEquipped = store.selectedSubWeapon === wep.id;
                      const canBuy = !isOwned && store.coins >= wep.cost;

                      return (
                        <button
                          key={wep.id}
                          type="button"
                          onMouseEnter={() => {
                            if (sub !== idx) setSub(idx);
                          }}
                          onClick={() => {
                            setSub(idx);
                            buyOrEquipSubWeapon(idx);
                          }}
                          className={`relative flex h-[66px] cursor-pointer items-center justify-between px-[10px] py-[6px] text-left transition-colors ${
                            active ? 'bg-[#0E2034]' : 'bg-[#090D16]'
                          } ${
                            canBuy
                              ? 'border-2 border-[#FFD741]'
                              : active
                              ? 'border-2 border-[#46EBFF]'
                              : 'border border-[#1C2A41]'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-[3px] pr-2">
                            <span
                              style={{
                                fontFamily: '"Jersey 10", monospace',
                                color: canBuy ? '#FFF564' : isEquipped ? wep.color : '#FFFFFF',
                              }}
                              className="truncate text-[16px] leading-none tracking-[0.08em]"
                            >
                              {wep.name}
                            </span>
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="truncate text-[9px] text-[#8CA5C3]"
                            >
                              {wep.desc}
                            </span>
                            <div className="mt-[2px] flex items-center gap-[6px]">
                              <div className="h-[4px] flex-1 bg-[#121826]">
                                <div
                                  className="h-full"
                                  style={{
                                    width: isOwned ? '100%' : '0%',
                                    backgroundColor: isEquipped ? '#46F0FF' : wep.color,
                                  }}
                                />
                              </div>
                              <span
                                style={{ fontFamily: '"DotGothic16", monospace', color: wep.color }}
                                className="text-[9px] uppercase"
                              >
                                {wep.tag}
                              </span>
                            </div>
                          </div>

                          <div
                            className={`flex h-[28px] w-[72px] shrink-0 items-center justify-center border ${
                              isEquipped
                                ? 'border-[#2882AF] bg-[#0C232A]'
                                : isOwned || canBuy
                                ? 'border-[#50F582] bg-[#16412D]'
                                : 'border-[#2D374B] bg-[#0E1420]'
                            }`}
                          >
                            <PixelBitmapText
                              text={isEquipped ? 'EQUIPPED' : isOwned ? 'EQUIP' : `${wep.cost}`}
                              color={isEquipped ? '#46F0FF' : isOwned || canBuy ? '#82FFAF' : '#A0B4CD'}
                              scale={1.3}
                              letterGap={1}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex w-full items-center justify-between pb-[10px] pt-[6px]">
                <PixelBitmapText
                  text="[Q/E] TAB   [ENTER / CLICK] ACTION"
                  color="#788CA5"
                  scale={1.5}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* SETTINGS TAB IS RENDERED AS INDIVIDUAL PLANETS IN THE OUTER VIEW */}

          {/* 5. LEADERBOARDS TAB */}
          {tab === 'LEADERBOARDS' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              {/* 3 Leaderboard Mode Tabs */}
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={`RANK: ${myLbRank ? `#${myLbRank}` : 'UNRANKED'}`}
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  {bMode === 'DAILY'
                    ? `${todayUtc} · ${utcCountdown}`
                    : bMode === 'WAVE'
                      ? 'DEEPEST SECTOR RUNS'
                      : 'GLOBAL TOP 100 PILOTS'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-[8px]">
                {(
                  [
                    { key: 'SCORE', label: 'TOP 100' },
                    { key: 'WAVE', label: 'WAVES' },
                    { key: 'DAILY', label: 'DAILY' },
                  ] as const
                ).map((m) => {
                  const active = bMode === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => {
                        playTone(440, 660, 0.04, 0.025, 'triangle');
                        setBMode(m.key);
                        setLbPage(1);
                      }}
                      className={`flex h-[26px] flex-1 cursor-pointer items-center justify-center ${
                        active
                          ? 'border-[1.5px] border-[#46EBFF] bg-[#10283E]'
                          : 'border border-[#1C2C44] bg-[#0A0E18] hover:border-[#2882AF]'
                      }`}
                    >
                      <PixelBitmapText
                        text={m.label}
                        color={active ? '#FFF56E' : '#8296AF'}
                        scale={1.4}
                        letterGap={1}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-[8px] mb-[6px] flex items-center justify-between gap-2 px-[2px]">
                <div className="flex items-center gap-2">
                  {editingCallsign ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={callsignDraft}
                        maxLength={16}
                        autoFocus
                        onChange={(e) => setCallsignDraft(e.target.value.toUpperCase())}
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="h-[20px] w-[110px] border border-[#46EBFF] bg-[#060913] px-1.5 text-[10px] text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSaveCallsign}
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="h-[20px] cursor-pointer whitespace-nowrap border border-emerald-400 bg-emerald-950/60 px-1.5 text-[9px] text-emerald-300"
                      >
                        SAVE
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCallsignDraft(store.callsign);
                        setEditingCallsign(true);
                      }}
                      style={{ fontFamily: '"DotGothic16", monospace' }}
                      className="cursor-pointer whitespace-nowrap border border-[#2878A5] bg-[#0A1424] px-1.5 py-[1px] text-[9px] text-[#46EBFF] hover:border-[#46EBFF]"
                    >
                      PILOT: {store.callsign} [EDIT]
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {bMode === 'DAILY' && (
                    <span
                      style={{ fontFamily: '"DotGothic16", monospace' }}
                      className="text-[9px] tracking-[0.06em] text-[#22D3EE]"
                    >
                      {todayUtc} · {utcCountdown}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playTone(460, 720, 0.05, 0.03, 'triangle');
                      void (authUser ? Promise.resolve(authUser) : ensureGuestLeaderboardAuth())
                        .then((u) => flushCloudSync(u, store))
                        .catch(() => {})
                        .finally(() =>
                          fetchGlobalLeaderboards(true)
                            .then((rows) => {
                              setCloudLeaderboards(rows);
                              showFlash('GLOBAL RANKS SYNCED');
                            })
                            .catch(() => {})
                        );
                    }}
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className={`cursor-pointer border px-1.5 py-[1px] text-[9px] transition-colors ${
                      authUser && !authUser.isAnonymous
                        ? 'border-emerald-400/60 bg-emerald-950/45 text-emerald-300 hover:border-emerald-300'
                        : authUser?.isAnonymous
                          ? 'border-cyan-500/60 bg-cyan-950/45 text-[#46F0FF] hover:border-[#46EBFF]'
                          : isGuestAuthUnavailable()
                            ? 'border-amber-400/50 bg-amber-950/40 text-amber-300 hover:border-amber-300'
                            : 'border-cyan-500/50 bg-cyan-950/40 text-[#46F0FF] hover:border-[#46EBFF]'
                    }`}
                  >
                    {authUser && !authUser.isAnonymous
                      ? 'GLOBAL CLOUD [SYNC]'
                      : authUser?.isAnonymous
                        ? 'GLOBAL GUEST [SYNC]'
                        : isGuestAuthUnavailable()
                          ? 'GLOBAL VIEW [SYNC]'
                          : 'GLOBAL SYNC [↻]'}
                  </button>
                </div>
              </div>

              {/* 8 Rows Table */}
              <div className="min-h-0 flex-1 overflow-y-auto pr-[4px] [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-[#1C2C44]">
                <div className="flex flex-col gap-[4px] pb-[6px]">
                  {lbSlice.length === 0 ? (
                    <div className="flex h-[170px] items-center justify-center border border-[#1C2A41] bg-[#090D16]">
                      <PixelBitmapText text="NO RECORDS YET" color="#FFFFFF" scale={1.8} letterGap={1} />
                    </div>
                  ) : (
                    lbSlice.map((it) => {
                      const col = rankColor(it.rank, it.isPlayer);
                      return (
                        <div
                          key={`${bMode}-${it.rank}-${it.name}`}
                          className={`flex h-[26px] w-full items-center justify-between border px-[10px] ${
                            it.isPlayer
                              ? 'border-[#46EBFF] bg-[#0E2034]'
                              : 'border-[#1C2A41] bg-[#090D16]'
                          }`}
                        >
                          <div className="flex items-center gap-[12px]">
                            <div className="w-[44px]">
                              <PixelBitmapText text={`#${it.rank}`} color={col} scale={1.55} letterGap={1} />
                            </div>
                            <div className="w-[18px]">
                              {it.isPlayer ? <PixelCrownIcon /> : null}
                            </div>
                            <PixelBitmapText
                              text={trimName(it.name, 14)}
                              color={col}
                              scale={1.55}
                              letterGap={1}
                            />
                          </div>
                          <PixelBitmapText
                            text={it.valStr}
                            color={col}
                            scale={1.55}
                            letterGap={1}
                          />
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Pagination Footer */}
              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageFlip();
                    setLbPage((p) => Math.max(1, p - 1));
                  }}
                  className="flex h-[24px] w-[72px] cursor-pointer items-center justify-center bg-[#0E1626] hover:bg-[#172640]"
                >
                  <PixelBitmapText text="< [A]" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
                <div className="flex items-center gap-3">
                  <PixelBitmapText
                    text={`PAGE ${safeLbPage}/${maxLbPages}`}
                    color="#91A0B9"
                    scale={1.6}
                    letterGap={1}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      playTone(260, 180, 0.05, 0.03, 'square');
                      setTab('HUB');
                    }}
                    className="cursor-pointer bg-[#0E1626] px-2 py-0.5 hover:bg-[#172640]"
                  >
                    <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.6} letterGap={1} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPageFlip();
                    setLbPage((p) => Math.min(maxLbPages, p + 1));
                  }}
                  className="flex h-[24px] w-[72px] cursor-pointer items-center justify-center bg-[#0E1626] hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[D] >" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 6. SKINS TAB (4x2 Matrix Left + Inspection Bay Right) */}
          {tab === 'SKINS' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={`SHIPS: ${DEMO_MODE ? 1 : store.unlockedSkins.length}/${SHIP_SKINS.length}`}
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  {DEMO_MODE ? 'DEMO STARTER: VANGUARD' : 'SELECT OR CUSTOMIZE STARFIGHTER'}
                </span>
              </div>

              <div className="flex gap-[8px]">
                {/* Left 4x2 Paginated Grid (280x286) */}
                <div className="relative flex h-[286px] w-[280px] flex-col justify-between border border-[#1C2A41] bg-[#090D16] p-[10px]">
                  <div className="grid grid-cols-4 gap-x-[7px] gap-y-[10px]">
                    {pageSkins.map((sk, idx) => {
                      const absIdx = startSkinIdx + idx;
                      const demoLocked = DEMO_MODE && sk.id !== DEMO_STARTER_SHIP_ID;
                      const isOwned =
                        !demoLocked &&
                        ((!sk.weeklyExclusive && sk.price === 0) ||
                          store.unlockedSkins.includes(sk.id));
                      const isEquipped = !demoLocked && store.selectedSkin === sk.id;
                      const isSelected = clampedSubSkin === absIdx;
                      const isTribute = Boolean(sk.tribute);

                      const tagTxt = demoLocked
                        ? 'LOCK'
                        : isEquipped
                        ? 'EQ'
                        : isTribute
                        ? 'LEGEND'
                        : isOwned
                        ? 'OWN'
                        : sk.weeklyExclusive
                        ? 'WEEKLY'
                        : sk.price >= 1000
                        ? `${Math.floor(sk.price / 1000)}K`
                        : String(sk.price);

                      const tagCol = demoLocked
                        ? '#FF8AA2'
                        : isEquipped
                        ? '#3CEBFF'
                        : isOwned
                        ? '#50F58C'
                        : '#FFD741';

                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => {
                            playTone(340, 440, 0.035, 0.02, 'square');
                            setSub(absIdx);
                          }}
                          className={`relative flex h-[112px] w-[60px] cursor-pointer flex-col items-center justify-between px-[4px] py-[8px] ${
                            isSelected
                              ? demoLocked
                                ? 'border-2 border-[#FF6B8A] bg-[#210D17]'
                                : 'border-2 border-[#FFE155] bg-[#122A44]'
                              : demoLocked
                              ? 'border border-[#3B2430] bg-[#09080E] opacity-75 hover:border-[#784359]'
                              : isTribute
                              ? 'border border-[#FFD741] bg-[#0B101C]'
                              : isEquipped
                              ? 'border border-[#3CEBFF] bg-[#0B101C]'
                              : 'border border-[#1C2C44] bg-[#0B101C] hover:border-[#2882AF]'
                          }`}
                        >
                          {demoLocked && (
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="absolute top-[2px] left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#2D0E19]/95 px-[2px] text-[6px] leading-[8px] tracking-[0.02em] text-[#FF9CB0]"
                            >
                              [FULL ONLY]
                            </span>
                          )}
                          <MiniShipIcon
                            skin={sk}
                            customization={store.skinCustomizations?.[sk.id]}
                            className={`h-[34px] w-[36px] ${demoLocked ? 'grayscale opacity-70' : ''}`}
                            showThrust={!demoLocked}
                          />
                          <div className="w-full overflow-hidden flex justify-center">
                            <PixelBitmapText
                              text={trimName(sk.name, 7)}
                              color={demoLocked ? '#998290' : isSelected ? '#FFF564' : '#AFC3DC'}
                              scale={1.05}
                              letterGap={1}
                            />
                          </div>
                          <PixelBitmapText text={tagTxt} color={tagCol} scale={1.15} letterGap={1} />
                        </button>
                      );
                    })}
                  </div>

                  {/* Grid Footer (< [Q] PG X/Y [E] >) */}
                  <div className="flex items-center justify-between pt-[2px]">
                    <button
                      type="button"
                      onClick={() => {
                        playTone(380, 500, 0.04, 0.025, 'square');
                        const nextPage = ((curSkinPage - 2 + totalSkinPages) % totalSkinPages) + 1;
                        setSub((nextPage - 1) * SKINS_PER_PAGE);
                      }}
                      className="flex h-[24px] w-[64px] cursor-pointer items-center justify-center bg-[#0C1220] hover:bg-[#172640]"
                    >
                      <PixelBitmapText text="< [Q]" color="#8CC3E1" scale={1.35} letterGap={1} />
                    </button>
                    <PixelBitmapText
                      text={`PG ${curSkinPage}/${totalSkinPages}`}
                      color="#91A0B9"
                      scale={1.35}
                      letterGap={1}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        playTone(380, 500, 0.04, 0.025, 'square');
                        const nextPage = (curSkinPage % totalSkinPages) + 1;
                        setSub((nextPage - 1) * SKINS_PER_PAGE);
                      }}
                      className="flex h-[24px] w-[64px] cursor-pointer items-center justify-center bg-[#0C1220] hover:bg-[#172640]"
                    >
                      <PixelBitmapText text="[E] >" color="#8CC3E1" scale={1.35} letterGap={1} />
                    </button>
                  </div>
                </div>

                {/* Right Active Showcase Bay (214x290) */}
                <div className="relative flex h-[286px] w-[212px] flex-col items-center justify-between border border-[#1C2A41] bg-[#090D16] px-[12px] py-[10px]">
                  <CornerBrackets color={selSkin.tribute ? '#FFD741' : '#46EBFF'} />

                  <div className="flex w-full items-center justify-between gap-1">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          playTone(440, 620, 0.04, 0.02, 'triangle');
                          setHangarBayTab('SPECS');
                        }}
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className={`cursor-pointer border px-1.5 py-[1px] text-[9px] ${
                          hangarBayTab === 'SPECS'
                            ? 'border-[#46EBFF] bg-[#0E2236] text-[#46EBFF]'
                            : 'border-[#1C2A41] bg-[#0A0E18] text-slate-400 hover:text-white'
                        }`}
                      >
                        SPECS
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playTone(520, 760, 0.04, 0.02, 'triangle');
                          setHangarBayTab('PAINT');
                        }}
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className={`cursor-pointer border px-1.5 py-[1px] text-[9px] ${
                          hangarBayTab === 'PAINT'
                            ? 'border-[#FFD741] bg-[#241B08] text-[#FFD741]'
                            : 'border-[#1C2A41] bg-[#0A0E18] text-slate-400 hover:text-white'
                        }`}
                      >
                        PAINT
                      </button>
                    </div>
                    <PixelBitmapText
                      text={`#${String(selSkin.index).padStart(2, '0')}`}
                      color="#91A5C3"
                      scale={1.35}
                      letterGap={1}
                    />
                  </div>

                  {/* Animated Ship Showcase Canvas */}
                  <div className={`relative w-full ${hangarBayTab === 'PAINT' ? 'h-[66px]' : 'h-[78px]'}`}>
                    <FighterHangarCanvas
                      skin={selSkin}
                      customization={selSkinCustom}
                      mode={hangarMode}
                      fxNonce={fxNonce}
                    />
                    <div className="absolute right-0 bottom-0 flex gap-1">
                      {(['FLAME', 'FIRE', 'DEATH'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            playTone(460, 680, 0.04, 0.02, 'triangle');
                            setHangarMode(m);
                            setFxNonce((n) => n + 1);
                          }}
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className={`cursor-pointer border px-1 text-[9px] leading-[14px] ${
                            hangarMode === m
                              ? 'border-[#46EBFF] bg-[#0E2236] text-[#46EBFF]'
                              : 'border-[#1C2A41] bg-[#0A0E18] text-slate-400 hover:text-white'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {hangarBayTab === 'PAINT' ? (
                    <div className="flex w-[186px] flex-col gap-1 border border-[#1C2A41] bg-[#060912] p-1.5">
                      <div className="flex items-center justify-between">
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="text-[8px] text-[#FFD741]"
                        >
                          PALETTE THEME
                        </span>
                        <button
                          type="button"
                          onClick={() => updateSkinCustomization(selSkin.id, null)}
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="cursor-pointer text-[8px] text-slate-400 hover:text-white"
                        >
                          [RESET]
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {SHIP_PALETTE_THEMES.map((theme) => {
                          const activeTheme = (selSkinCustom?.paletteTheme ?? 'stock') === theme.id;
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              title={theme.name}
                              onClick={() =>
                                updateSkinCustomization(selSkin.id, {
                                  paletteTheme: theme.id as ShipPaletteThemeId,
                                })
                              }
                              className={`flex h-[16px] cursor-pointer items-center justify-center border p-[2px] ${
                                activeTheme
                                  ? 'border-white bg-[#132944]'
                                  : 'border-[#1C2C44] bg-[#0A0E18] hover:border-[#46EBFF]'
                              }`}
                            >
                              {theme.id === 'stock' ? (
                                <span
                                  style={{ fontFamily: '"DotGothic16", monospace' }}
                                  className="text-[7px] text-slate-300"
                                >
                                  STK
                                </span>
                              ) : (
                                <div className="flex h-full w-full">
                                  <span className="flex-1" style={{ backgroundColor: theme.swatch[0] }} />
                                  <span className="flex-1" style={{ backgroundColor: theme.swatch[1] }} />
                                  <span className="flex-1" style={{ backgroundColor: theme.swatch[2] }} />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <div
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="flex items-center justify-between text-[8px] text-[#46EBFF]"
                      >
                        <span>THRUSTER FX</span>
                        <button
                          type="button"
                          onClick={() => {
                            const curThruster = selSkinCustom?.thrusterStyle ?? 'stock';
                            const curIdx = THRUSTER_OVERRIDE_OPTIONS.findIndex((o) => o.id === curThruster);
                            const nextOpt =
                              THRUSTER_OVERRIDE_OPTIONS[(curIdx + 1) % THRUSTER_OVERRIDE_OPTIONS.length];
                            if (hangarMode === 'DEATH') setHangarMode('FLAME');
                            updateSkinCustomization(selSkin.id, {
                              thrusterStyle: nextOpt.id as ThrusterOverrideId,
                            });
                          }}
                          className="cursor-pointer border border-[#2882AF] bg-[#0E2236] px-1.5 py-[1px] text-[8px] text-white hover:border-[#46EBFF]"
                        >
                          {THRUSTER_OVERRIDE_OPTIONS.find(
                            (o) => o.id === (selSkinCustom?.thrusterStyle ?? 'stock')
                          )?.name ?? 'SHIP DEFAULT'}{' '}
                          ▸
                        </button>
                      </div>
                      <div
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="flex items-center justify-between text-[8px] text-[#FFD741]"
                      >
                        <span>MUZZLE FX</span>
                        <button
                          type="button"
                          onClick={() => {
                            const curMuzzle = selSkinCustom?.muzzleStyle ?? 'stock';
                            const curIdx = MUZZLE_OVERRIDE_OPTIONS.findIndex((o) => o.id === curMuzzle);
                            const nextOpt =
                              MUZZLE_OVERRIDE_OPTIONS[(curIdx + 1) % MUZZLE_OVERRIDE_OPTIONS.length];
                            setHangarMode('FIRE');
                            setFxNonce((n) => n + 1);
                            updateSkinCustomization(selSkin.id, {
                              muzzleStyle: nextOpt.id as MuzzleOverrideId,
                            });
                          }}
                          className="cursor-pointer border border-[#B45309] bg-[#241B08] px-1.5 py-[1px] text-[8px] text-white hover:border-[#FFD741]"
                        >
                          {MUZZLE_OVERRIDE_OPTIONS.find(
                            (o) => o.id === (selSkinCustom?.muzzleStyle ?? 'stock')
                          )?.name ?? 'SHIP DEFAULT'}{' '}
                          ▸
                        </button>
                      </div>
                      <div
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="flex items-center justify-between text-[8px] text-[#E879F9]"
                      >
                        <span>TRAIL FX</span>
                        <button
                          type="button"
                          onClick={() => {
                            const curTrail = selSkinCustom?.trailStyle ?? 'stock';
                            const curIdx = TRAIL_OVERRIDE_OPTIONS.findIndex((o) => o.id === curTrail);
                            const nextOpt =
                              TRAIL_OVERRIDE_OPTIONS[(curIdx + 1) % TRAIL_OVERRIDE_OPTIONS.length];
                            if (hangarMode === 'DEATH') setHangarMode('FLAME');
                            updateSkinCustomization(selSkin.id, {
                              trailStyle: nextOpt.id as TrailOverrideId,
                            });
                          }}
                          className="cursor-pointer border border-[#7E22CE] bg-[#1F0B33] px-1.5 py-[1px] text-[8px] text-white hover:border-[#E879F9]"
                        >
                          {TRAIL_OVERRIDE_OPTIONS.find(
                            (o) => o.id === (selSkinCustom?.trailStyle ?? 'stock')
                          )?.name ?? 'SHIP DEFAULT'}{' '}
                          ▸
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Per-Ship Mastery Progress Bar */}
                      <div className="flex w-[186px] flex-col gap-[2px] border border-[#1C2A41] bg-[#0A0E18] px-2 py-1">
                        <div
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="flex items-center justify-between text-[8px]"
                        >
                          <span style={{ color: selSkinMastery.color }}>
                            {selSkinMastery.title}
                            {selSkinMastery.crBonusPct > 0 ? ` +${selSkinMastery.crBonusPct}% CR` : ''}
                          </span>
                          <span className="text-[#94A3B8] tabular-nums">
                            {selSkinMastery.nextThreshold
                              ? `${selSkinMastery.xp}/${selSkinMastery.nextThreshold} XP`
                              : `${selSkinMastery.xp} XP`}
                          </span>
                        </div>
                        <div className="h-[3px] w-full bg-[#121826]">
                          <div
                            className="h-full"
                            style={{
                              width: `${selSkinMastery.progressPct}%`,
                              backgroundColor: selSkinMastery.color,
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-[2px] text-center">
                        <PixelBitmapText
                          text={trimName(selSkinCustomized.name, 15)}
                          color={
                            parseInt(selSkinCustomized.palette.W.slice(1, 3), 16) +
                              parseInt(selSkinCustomized.palette.W.slice(3, 5), 16) +
                              parseInt(selSkinCustomized.palette.W.slice(5, 7), 16) <
                            180
                              ? selSkinCustomized.palette.C
                              : selSkinCustomized.palette.W
                          }
                          scale={1.5}
                          letterGap={1}
                        />
                        <PixelBitmapText
                          text={`TYPE: ${
                            selSkin.tribute
                              ? 'RETRO TRIBUTE'
                              : selSkinCustomized.rainbowThrust
                              ? 'COSMIC'
                              : selSkin.chassis
                          }`}
                          color="#8CA5C3"
                          scale={1.0}
                          letterGap={1}
                        />
                        {selSkin.specialAbility && (
                          <div className="flex flex-col items-center gap-[1px]">
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="text-[9px] leading-tight text-[#46F0FF]"
                            >
                              {selSkin.specialAbility.name}
                            </span>
                            <span
                              style={{ fontFamily: '"DotGothic16", monospace' }}
                              className="line-clamp-2 text-[8px] leading-[10px] text-slate-300"
                            >
                              {selSkin.specialAbility.desc}
                            </span>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => buyOrEquipSkin(selSkin)}
                    className={`flex h-[34px] w-[186px] items-center justify-center border ${
                      DEMO_MODE && selSkin.id !== DEMO_STARTER_SHIP_ID
                        ? 'cursor-not-allowed border-[#FF6B8A]/80 bg-[#250E16]'
                        : isSelEq
                        ? 'cursor-pointer border-[#46F0DC] bg-[#12343E]'
                        : isSelOwned
                        ? 'cursor-pointer border-[#50F582] bg-[#12382A] hover:bg-[#194A38]'
                        : 'cursor-pointer border-[#FFD741] bg-[#101A2C] hover:bg-[#192842]'
                    }`}
                  >
                    {DEMO_MODE && selSkin.id !== DEMO_STARTER_SHIP_ID ? (
                      <span
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="text-[10px] font-bold tracking-[0.06em] text-[#FF9CB0]"
                      >
                        [FULL VERSION ONLY]
                      </span>
                    ) : (
                      <PixelBitmapText
                        text={
                          isSelEq
                            ? 'EQUIPPED'
                            : isSelOwned
                            ? 'EQUIP [ENTER]'
                            : selSkin.weeklyExclusive
                            ? 'WEEKLY DROP'
                            : `UNLOCK ${selSkin.price} CR`
                        }
                        color={isSelEq ? '#82FFEB' : isSelOwned ? '#78FFAA' : '#FFEB5F'}
                        scale={1.5}
                        letterGap={1}
                      />
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[10px] pt-[6px]">
                <PixelBitmapText
                  text="[CLICK / WASD] SELECT   [Q/E] PAGE"
                  color="#788CA5"
                  scale={1.5}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 6B. BESTIARY ARCHIVE & BOSS PRACTICE TAB */}
          {tab === 'ARCHIVE' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              <div className="mb-[8px] flex items-center justify-between">
                <PixelBitmapText
                  text={
                    bestiaryFilter === 'BOSSES'
                      ? `BOSSES: ${bossesDiscovered}/${BOSS_ROSTER.length}`
                      : `ENEMIES: ${enemiesDiscovered}/${ENEMY_VARIANTS.length}`
                  }
                  color="#91B4D2"
                  scale={1.45}
                  letterGap={1}
                />
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.08em] text-[#FFD741]"
                >
                  {bestiaryFilter === 'BOSSES' ? 'SECTOR DREADNOUGHT CODEX' : 'HOSTILE CRAFT DATABASE'}
                </span>
              </div>

              {/* Top Filter Strip */}
              <div className="mb-[8px] flex items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => {
                    playTone(440, 660, 0.04, 0.025, 'triangle');
                    setBestiaryFilter('BOSSES');
                    setSub(0);
                  }}
                  className={`flex h-[26px] flex-1 cursor-pointer items-center justify-center ${
                    bestiaryFilter === 'BOSSES'
                      ? 'border-[1.5px] border-[#46EBFF] bg-[#10283E]'
                      : 'border border-[#1C2C44] bg-[#0A0E18] hover:border-[#2882AF]'
                  }`}
                >
                  <PixelBitmapText
                    text={`BOSSES ${bossesDiscovered}/${BOSS_ROSTER.length}`}
                    color={bestiaryFilter === 'BOSSES' ? '#FFF56E' : '#8296AF'}
                    scale={1.35}
                    letterGap={1}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTone(440, 660, 0.04, 0.025, 'triangle');
                    setBestiaryFilter('ENEMIES');
                    setSub(0);
                  }}
                  className={`flex h-[26px] flex-1 cursor-pointer items-center justify-center ${
                    bestiaryFilter === 'ENEMIES'
                      ? 'border-[1.5px] border-[#46EBFF] bg-[#10283E]'
                      : 'border border-[#1C2C44] bg-[#0A0E18] hover:border-[#2882AF]'
                  }`}
                >
                  <PixelBitmapText
                    text={`ENEMIES ${enemiesDiscovered}/${ENEMY_VARIANTS.length}`}
                    color={bestiaryFilter === 'ENEMIES' ? '#FFF56E' : '#8296AF'}
                    scale={1.35}
                    letterGap={1}
                  />
                </button>
              </div>

              <div className="flex gap-[8px]">
                {/* Left 4x2 Paginated Matrix (280x256) */}
                <div className="relative flex h-[256px] w-[280px] flex-col justify-between border border-[#1C2A41] bg-[#090D16] p-[8px]">
                  <div className="grid grid-cols-4 gap-x-[7px] gap-y-[8px]">
                    {bestiaryFilter === 'BOSSES'
                      ? pageArchiveBosses.map((b, idx) => {
                          const absIdx = startArchiveIdx + idx;
                          const rec = store.bestiary?.bosses?.[b.id];
                          const isSelected = clampedSubArchive === absIdx;
                          const seenCount = rec?.seen ?? 0;
                          const killsCount = rec?.kills ?? 0;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => {
                                playTone(340, 440, 0.035, 0.02, 'square');
                                setSub(absIdx);
                              }}
                              className={`flex h-[106px] w-[60px] cursor-pointer flex-col items-center justify-between px-[4px] py-[6px] ${
                                isSelected
                                  ? 'border-2 border-[#FFE155] bg-[#122A44]'
                                  : killsCount > 0
                                    ? 'border border-[#46EBFF]/70 bg-[#0B101C]'
                                    : 'border border-[#1C2C44] bg-[#0B101C] hover:border-[#2882AF]'
                              }`}
                            >
                              <MiniCatalogSprite matrix={b.matrix} palette={b.palette} className="h-[34px] w-[38px]" />
                              <div className="flex w-full justify-center overflow-hidden">
                                <PixelBitmapText
                                  text={trimName(b.name, 7)}
                                  color={isSelected ? '#FFF564' : '#AFC3DC'}
                                  scale={1.0}
                                  letterGap={1}
                                />
                              </div>
                              <PixelBitmapText
                                text={killsCount > 0 ? `K:${killsCount}` : seenCount > 0 ? `S:${seenCount}` : `#${String(b.index).padStart(2, '0')}`}
                                color={killsCount > 0 ? '#50F58C' : seenCount > 0 ? '#3CEBFF' : '#FFD741'}
                                scale={1.1}
                                letterGap={1}
                              />
                            </button>
                          );
                        })
                      : pageArchiveEnemies.map((en, idx) => {
                          const absIdx = startArchiveIdx + idx;
                          const rec = store.bestiary?.enemies?.[en.id];
                          const isSelected = clampedSubArchive === absIdx;
                          const seenCount = rec?.seen ?? 0;
                          const killsCount = rec?.kills ?? 0;
                          return (
                            <button
                              key={en.id}
                              type="button"
                              onClick={() => {
                                playTone(340, 440, 0.035, 0.02, 'square');
                                setSub(absIdx);
                              }}
                              className={`flex h-[106px] w-[60px] cursor-pointer flex-col items-center justify-between px-[4px] py-[6px] ${
                                isSelected
                                  ? 'border-2 border-[#46EBFF] bg-[#122A44]'
                                  : killsCount > 0
                                    ? 'border border-[#4ADE80]/60 bg-[#0B101C]'
                                    : 'border border-[#1C2C44] bg-[#0B101C] hover:border-[#2882AF]'
                              }`}
                            >
                              <MiniCatalogSprite matrix={en.matrix} palette={en.palette} className="h-[34px] w-[38px]" />
                              <div className="flex w-full justify-center overflow-hidden">
                                <PixelBitmapText
                                  text={trimName(en.name, 7)}
                                  color={isSelected ? '#FFF564' : '#AFC3DC'}
                                  scale={1.0}
                                  letterGap={1}
                                />
                              </div>
                              <PixelBitmapText
                                text={killsCount > 0 ? `K:${killsCount}` : seenCount > 0 ? `S:${seenCount}` : `W${en.unlockWave}`}
                                color={killsCount > 0 ? '#50F58C' : seenCount > 0 ? '#3CEBFF' : '#788CA5'}
                                scale={1.1}
                                letterGap={1}
                              />
                            </button>
                          );
                        })}
                  </div>

                  {/* Pagination Footer */}
                  <div className="flex items-center justify-between pt-[2px]">
                    <button
                      type="button"
                      onClick={() => {
                        playTone(380, 500, 0.04, 0.025, 'square');
                        const nextPage = ((curArchivePage - 2 + totalArchivePages) % totalArchivePages) + 1;
                        setSub((nextPage - 1) * ARCHIVE_PER_PAGE);
                      }}
                      className="flex h-[22px] w-[64px] cursor-pointer items-center justify-center bg-[#0C1220] hover:bg-[#172640]"
                    >
                      <PixelBitmapText text="< [Q]" color="#8CC3E1" scale={1.3} letterGap={1} />
                    </button>
                    <PixelBitmapText
                      text={`PG ${curArchivePage}/${totalArchivePages}`}
                      color="#91A0B9"
                      scale={1.3}
                      letterGap={1}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        playTone(380, 500, 0.04, 0.025, 'square');
                        const nextPage = (curArchivePage % totalArchivePages) + 1;
                        setSub((nextPage - 1) * ARCHIVE_PER_PAGE);
                      }}
                      className="flex h-[22px] w-[64px] cursor-pointer items-center justify-center bg-[#0C1220] hover:bg-[#172640]"
                    >
                      <PixelBitmapText text="[E] >" color="#8CC3E1" scale={1.3} letterGap={1} />
                    </button>
                  </div>
                </div>

                {/* Right Bestiary Inspection Bay (214x274) */}
                <div className="relative flex h-[256px] w-[212px] flex-col items-center justify-between border border-[#1C2A41] bg-[#090D16] px-[10px] py-[8px]">
                  <CornerBrackets color={bestiaryFilter === 'BOSSES' ? selArchiveBoss.threatColor : selArchiveEnemy.bulletColor} />

                  {bestiaryFilter === 'BOSSES' ? (
                    <>
                      <div className="flex w-full items-center justify-between">
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace', color: selArchiveBoss.threatColor }}
                          className="text-[9px]"
                        >
                          BOSS #{String(selArchiveBoss.index).padStart(2, '0')}
                        </span>
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="text-[9px] text-slate-300 tabular-nums"
                        >
                          SEEN {store.bestiary?.bosses?.[selArchiveBoss.id]?.seen ?? 0} · SLAIN {store.bestiary?.bosses?.[selArchiveBoss.id]?.kills ?? 0}
                        </span>
                      </div>
                      <div className="h-[74px] w-full">
                        <BestiaryPreviewCanvas
                          matrix={selArchiveBoss.matrix}
                          palette={selArchiveBoss.palette}
                          accentColor={selArchiveBoss.threatColor}
                          thrusterColor={selArchiveBoss.skinFx.thrusterOuter}
                          isBoss
                          bossSignature={selArchiveBoss.signature}
                        />
                      </div>
                      <div className="flex w-full flex-col items-center gap-[2px] text-center">
                        <span
                          style={{ fontFamily: '"Jersey 10", monospace', color: selArchiveBoss.threatColor }}
                          className="text-[18px] leading-none tracking-[0.08em]"
                        >
                          {selArchiveBoss.name}
                        </span>
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace', color: selArchiveBoss.lairAccent }}
                          className="text-[8px]"
                        >
                          LAIR: {selArchiveBoss.lairName}
                        </span>
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="mt-0.5 line-clamp-3 text-[8px] leading-[11px] text-slate-300"
                        >
                          {selArchiveBoss.abilityName}: {selArchiveBoss.abilityDesc}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (DEMO_MODE) {
                            soundEngine.playError();
                            showFlash('[FULL VERSION ONLY]');
                            return;
                          }
                          playTone(620, 1240, 0.09, 0.045, 'triangle');
                          onPlaySingleplayer(store, 'boss-practice', selArchiveBoss.id);
                        }}
                        className={`flex h-[32px] w-[186px] items-center justify-center border ${
                          DEMO_MODE
                            ? 'cursor-not-allowed border-[#FF6B8A]/80 bg-[#250E16]'
                            : 'cursor-pointer border-[#FFD741] bg-[#241B08] hover:bg-[#3A2B0C]'
                        }`}
                      >
                        {DEMO_MODE ? (
                          <span
                            style={{ fontFamily: '"DotGothic16", monospace' }}
                            className="text-[10px] font-bold tracking-[0.06em] text-[#FF9CB0]"
                          >
                            [FULL VERSION ONLY]
                          </span>
                        ) : (
                          <PixelBitmapText
                            text="PRACTICE BOSS [ENTER]"
                            color="#FFD741"
                            scale={1.3}
                            letterGap={1}
                          />
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex w-full items-center justify-between">
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace', color: selArchiveEnemy.bulletColor }}
                          className="text-[9px]"
                        >
                          TIER {selArchiveEnemy.tier} · W{selArchiveEnemy.unlockWave}+
                        </span>
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="text-[9px] text-slate-300 tabular-nums"
                        >
                          SEEN {store.bestiary?.enemies?.[selArchiveEnemy.id]?.seen ?? 0} · SLAIN {store.bestiary?.enemies?.[selArchiveEnemy.id]?.kills ?? 0}
                        </span>
                      </div>
                      <div className="h-[80px] w-full">
                        <BestiaryPreviewCanvas
                          matrix={selArchiveEnemy.matrix}
                          palette={selArchiveEnemy.palette}
                          accentColor={selArchiveEnemy.bulletColor}
                          thrusterColor={selArchiveEnemy.skinFx.thrusterOuter}
                        />
                      </div>
                      <div className="flex w-full flex-col items-center gap-1 text-center">
                        <span
                          style={{ fontFamily: '"Jersey 10", monospace', color: selArchiveEnemy.bulletColor }}
                          className="text-[18px] leading-none tracking-[0.08em]"
                        >
                          {selArchiveEnemy.name}
                        </span>
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="text-[9px] text-[#46EBFF]"
                        >
                          ABILITY: {selArchiveEnemy.abilityLabel}
                        </span>
                        <span
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className="text-[8px] text-slate-400"
                        >
                          PATTERN: {selArchiveEnemy.movePattern.toUpperCase()} · HP {selArchiveEnemy.baseHp}
                        </span>
                      </div>
                      <div
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="flex h-[28px] w-[186px] items-center justify-center border border-[#1C2A41] bg-[#0A0E18] text-[9px] text-slate-400"
                      >
                        UNIT #{String(selArchiveEnemy.index).padStart(2, '0')} OF {ENEMY_VARIANTS.length}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[10px]">
                <PixelBitmapText
                  text="[TAB] FILTER   [WASD] SELECT   [Q/E] PAGE"
                  color="#788CA5"
                  scale={1.45}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          </section>
        </div>
      )}

      {/* PILOT PROFILE & CALLSIGN MODAL */}
      {profileOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#02040A]/85 p-4">
          <div className="relative max-h-[90dvh] w-full max-w-sm overflow-y-auto border-2 border-[#46EBFF] bg-[#070A12] p-5 font-mono text-xs text-slate-200">
            <CornerBrackets color={authUser ? '#4ADE80' : '#46EBFF'} />
            <div className="flex items-center justify-between border-b border-[#2878A5] pb-2">
              <PixelBitmapText text="PILOT DOSSIER // PROFILE" color="#46EBFF" scale={1.6} letterGap={1} />
              <button
                type="button"
                onClick={() => {
                  playTone(260, 180, 0.05, 0.03, 'square');
                  setProfileOpen(false);
                }}
                className="cursor-pointer bg-[#0E1626] px-2 py-0.5 hover:bg-[#172640]"
              >
                <PixelBitmapText text="[X]" color="#8CC3E1" scale={1.4} letterGap={1} />
              </button>
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="mb-1 text-[10px] tracking-[0.1em] text-slate-400"
                >
                  PILOT CALLSIGN (3-16 CHARS: A-Z, 0-9, _, -)
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={callsignDraft}
                    maxLength={16}
                    onChange={(e) => setCallsignDraft(e.target.value.toUpperCase())}
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className="flex-1 border border-[#2882AF] bg-[#04070E] px-2.5 py-1.5 text-xs tracking-[0.1em] text-white outline-none focus:border-[#46EBFF]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCallsign}
                    className="cursor-pointer whitespace-nowrap border border-[#46EBFF] bg-[#0E2236] px-3 py-1.5 font-bold text-[#46EBFF] hover:bg-[#173654]"
                  >
                    SAVE
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border border-white/10 bg-black/50 p-2.5 text-[10px]">
                <div>
                  <span className="text-slate-400">CAMPAIGNS CLEARED</span>
                  <div className="mt-0.5 text-sm font-bold text-[#FFD741] tabular-nums">
                    {store.campaignsCleared}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">BESTIARY CODEX</span>
                  <div className="mt-0.5 text-sm font-bold text-[#46EBFF] tabular-nums">
                    {enemiesDiscovered}/{ENEMY_VARIANTS.length} · {bossesDiscovered}/{BOSS_ROSTER.length}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <div className="flex flex-col gap-2 text-center">
                  <div
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className={`text-[10px] ${
                      authUser && !authUser.isAnonymous
                        ? 'text-emerald-300'
                        : authUser?.isAnonymous
                          ? 'text-cyan-300'
                          : 'text-amber-300'
                    }`}
                  >
                    {authUser && !authUser.isAnonymous
                      ? 'GOOGLE CLOUD SAVE + GLOBAL LEADERBOARD ACTIVE'
                      : authUser?.isAnonymous
                        ? 'GUEST GLOBAL LEADERBOARD + LOCAL SAVE ACTIVE'
                        : 'GLOBAL LEADERBOARD READ-ONLY // LOCAL SAVE ACTIVE'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {authUser && !authUser.isAnonymous
                      ? 'Progress, ships, and high scores sync across devices.'
                      : 'Scores post to the global board automatically. Link Google for cross-device cloud saves.'}
                  </div>
                  {authUser && !authUser.isAnonymous ? (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void handleSignOut()}
                      style={{ fontFamily: '"DotGothic16", monospace' }}
                      className="mt-1 cursor-pointer border border-rose-400/50 bg-rose-950/40 px-3 py-1.5 text-[10px] tracking-[0.08em] text-rose-200 hover:border-rose-300 disabled:opacity-50"
                    >
                      {authBusy ? 'SYNCING...' : 'SIGN OUT OF CLOUD SAVE'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void handleGoogleSignIn()}
                      style={{ fontFamily: '"DotGothic16", monospace' }}
                      className="mt-1 cursor-pointer border border-[#46EBFF]/60 bg-[#0A1D30] px-3 py-1.5 text-[10px] tracking-[0.08em] text-[#7CF3FF] hover:border-[#46EBFF] disabled:opacity-50"
                    >
                      {authBusy ? 'CONNECTING...' : 'LINK GOOGLE CLOUD SAVE'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7-DAY WEEKLY REWARD CALENDAR MODAL (Accessible over Planetary Hub) */}
      {weeklyOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#02040A]/85">
          <div
            className="relative flex h-[364px] w-[690px] shrink-0 flex-col border-2 border-[#46EBFF] bg-[#070A12]"
            style={{
              transform: `scale(${weeklyScale})`,
              transformOrigin: 'center center',
            }}
          >
            <CornerBrackets color={canClaimToday ? '#FFD741' : '#46EBFF'} />

            {/* Modal Header */}
            <div className="flex h-[40px] w-full items-center justify-between border-b border-[#2878A5] bg-[#0B101C] px-[16px]">
              <PixelBitmapText
                text="COMMAND // 7-DAY WEEKLY REWARDS"
                color={canClaimToday ? '#FFD741' : '#46EBFF'}
                scale={1.8}
                letterGap={1}
              />
              <div className="flex items-center gap-[10px]">
                <PixelBitmapText text={`CR:${store.coins}`} color="#FFDC55" scale={1.7} letterGap={1} />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playModalClose();
                    setWeeklyOpen(false);
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X]" color="#8CC3E1" scale={1.5} letterGap={1} />
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between px-[16px] py-[12px]">
              {/* Top Status Row */}
              <div className="flex w-full items-center justify-between px-[2px]">
                <PixelBitmapText
                  text={`PROGRESS: ${effectiveClaimedDays}/7 DAYS`}
                  color="#46F0FF"
                  scale={1.55}
                  letterGap={1}
                />
                <PixelBitmapText
                  text={
                    canClaimToday
                      ? `DAY ${nextClaimableDay} UNLOCKED // CLICK TO COLLECT`
                      : `NEXT DAY RESET: ${utcCountdown}`
                  }
                  color={canClaimToday ? '#FFD741' : '#91B4D2'}
                  scale={1.45}
                  letterGap={1}
                />
              </div>

              {/* 7-Day Grid (4 cols x 2 rows; Day 7 spans 2 cols) */}
              <div className="grid grid-cols-4 gap-[10px]">
                {WEEKLY_CALENDAR_REWARDS.map((item) => {
                  const isClaimed = item.day <= effectiveClaimedDays;
                  const isClaimable = item.day === nextClaimableDay;
                  const isTomorrow = item.day === effectiveClaimedDays + 1 && !canClaimToday;
                  const isGrand = item.day === 7;
                  const shipPreview = item.shipId ? getSkinById(item.shipId) : null;

                  const cardBorder = isClaimable
                    ? 'border-2 border-[#FFD741] bg-[#1D180B] hover:bg-[#2C2410]'
                    : isClaimed
                    ? 'border border-[#2882AF] bg-[#0B1A24]'
                    : 'border border-[#1C2A41] bg-[#0A0E18] hover:border-[#2C4166]';

                  const badgeText = isClaimed
                    ? 'CLAIMED'
                    : isClaimable
                    ? 'COLLECT'
                    : isTomorrow
                    ? 'TOMORROW'
                    : 'LOCKED';

                  const badgeStyle = isClaimed
                    ? 'bg-[#0C232A] text-[#46F0FF]'
                    : isClaimable
                    ? 'bg-[#16412D] text-[#82FFAF]'
                    : 'bg-[#101725] text-[#788CA5]';

                  return (
                    <button
                      key={item.day}
                      type="button"
                      onClick={() => claimCalendarDay(item)}
                      className={`relative flex h-[112px] cursor-pointer flex-col items-center justify-between px-[8px] py-[8px] transition-colors ${cardBorder} ${
                        isGrand ? 'col-span-2' : ''
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <PixelBitmapText
                          text={`DAY ${item.day}`}
                          color={isClaimable ? '#FFF56E' : isClaimed ? '#46F0FF' : '#8CA6C8'}
                          scale={1.45}
                          letterGap={1}
                        />
                        {isGrand && (
                          <PixelBitmapText
                            text="GRAND DROP"
                            color={isClaimable ? '#FFD741' : isClaimed ? '#46F0FF' : '#788CA5'}
                            scale={1.25}
                            letterGap={1}
                          />
                        )}
                      </div>

                      {isGrand && shipPreview ? (
                        <div className="flex items-center justify-center gap-[14px]">
                          <div className="flex items-center gap-[8px]">
                            <PixelCoinBadge muted={!isClaimable && !isClaimed} className="h-[28px] w-[28px]" />
                            <PixelBitmapText
                              text={`+${item.coins} CR`}
                              color={isClaimable ? '#FFF56E' : isClaimed ? '#9CCCE6' : '#8CA6C8'}
                              scale={1.6}
                              letterGap={1}
                            />
                          </div>
                          <span className="h-[28px] w-[1px] bg-[#2882AF]/40" />
                          <div className="flex items-center gap-[8px]">
                            <MiniShipIcon skin={shipPreview} className="h-[28px] w-[32px]" showThrust />
                            <div className="flex flex-col items-start gap-[3px]">
                              <PixelBitmapText
                                text="SOUL GUARD"
                                color={isClaimable ? '#FFD741' : isClaimed ? '#46F0FF' : '#9EB6D4'}
                                scale={1.3}
                                letterGap={1}
                              />
                              <PixelBitmapText
                                text="SHIP HULL"
                                color="#788CA5"
                                scale={1.1}
                                letterGap={1}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-[6px]">
                          <PixelCoinBadge muted={!isClaimable && !isClaimed} className="h-[26px] w-[26px]" />
                          <PixelBitmapText
                            text={`+${item.coins} CR`}
                            color={isClaimable ? '#FFF56E' : isClaimed ? '#9CCCE6' : '#8CA6C8'}
                            scale={1.55}
                            letterGap={1}
                          />
                        </div>
                      )}

                      <div className={`flex h-[20px] w-full items-center justify-center ${badgeStyle}`}>
                        <PixelBitmapText
                          text={badgeText}
                          color={isClaimed ? '#46F0FF' : isClaimable ? '#82FFAF' : '#788CA5'}
                          scale={1.25}
                          letterGap={1}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex h-[28px] w-full items-center justify-between pt-[2px]">
                <PixelBitmapText
                  text={
                    canClaimToday
                      ? '[CLICK GOLD DAY] OR [ENTER] TO COLLECT'
                      : 'CYCLE RESETS AFTER DAY 7'
                  }
                  color="#788CA5"
                  scale={1.3}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playModalClose();
                    setWeeklyOpen(false);
                  }}
                  className="flex h-[26px] w-[140px] cursor-pointer items-center justify-center border border-[#2882AF] bg-[#0C232A] hover:bg-[#112F38]"
                >
                  <PixelBitmapText text="CLOSE [X]" color="#46F0FF" scale={1.4} letterGap={1} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
