import { BossSpec, EnemyAnimStyle } from './enemyCatalog';
import { clamp01, lerpHexColor } from './bossTransition';

export const ARENA_DIM = 600;
export const OUTER_PAD = 180;
export const OUTER_CANVAS_SIZE = ARENA_DIM + OUTER_PAD * 2; // 960 -> maps to inset-[-30%] w-[160%] h-[160%]

export type WallEdge = 'left' | 'right' | 'top' | 'bottom';

export type OuterCompanionWeaponKind =
  | 'corridor-beam'
  | 'prism-ray'
  | 'flank-spread'
  | 'pin-needle'
  | 'rail-snap'
  | 'shock-fan'
  | 'arc-sweep'
  | 'cross-barrage'
  | 'hive-wasp'
  | 'cluster-shard'
  | 'suppressor-lance'
  | 'orbit-dart'
  | 'mirror-prism'
  | 'overmind-rail'
  | 'scarab-swarm'
  | 'paradox-orb'
  | 'storm-rail-drone'
  | 'cryo-lance-fin'
  | 'chrono-wisp'
  | 'brood-spitter'
  | 'phantom-mirror'
  | 'siege-howitzer'
  | 'comet-sprinter'
  | 'pulsar-orbiter'
  | 'virus-trojan'
  | 'twin-flare'
  | 'trench-torpedo'
  | 'forge-welder'
  | 'silk-spinner'
  | 'flux-coil'
  | 'ember-falcon'
  | 'warden-sniper'
  | 'seraph-chime'
  | 'rift-caster'
  | 'omega-guardian';

export interface OuterCompanion {
  id: number;
  signature: BossSpec['signature'];
  edge: WallEdge;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  exitX: number;
  exitY: number;
  exitCtrlX: number;
  exitCtrlY: number;
  progress: number;
  enterDur: number;
  exitDur: number;
  aimAngle: number;
  heading: number;
  bank: number;
  fixedAngle: boolean;
  state: 'entering' | 'telegraph' | 'firing' | 'exiting';
  stateTimer: number;
  telegraphMax: number;
  phase: number;
  recoil: number;
  color: string;
  accentColor: string;
  animStyle: EnemyAnimStyle;
  matrix: string[];
  palette: Record<string, string>;
  hp: number;
  maxHp: number;
  flash: number;
  weaponKind: OuterCompanionWeaponKind;
}

export interface OuterBeam {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
  isTelegraph: boolean;
}

export interface OuterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface EdgeRipple {
  id: number;
  edge: WallEdge;
  pos: number;
  life: number;
  maxLife: number;
  color: string;
}

const COMP_MAW = [
  '.SS..SS.',
  'SDWCCWDS',
  'SWKKKKWS',
  'SDWCCWDS',
  '.SS..SS.',
];

const COMP_WING = [
  'W......W',
  'WW.CC.WW',
  '.SWWWS..',
  '..SGWS..',
  '...CC...',
];

const COMP_SPIRE = [
  '...WW...',
  '..WCCW..',
  '.WSSSSW.',
  '.SDWWDS.',
  '..CCCC..',
];

const COMP_RAIL = [
  '..DDDD..',
  'DSSWWSSD',
  'DCCCCCC.',
  'DSSWWSSD',
  '..DDDD..',
];

const COMP_SCYTHE = [
  '..SSSS..',
  '.SSWWSS.',
  'SS.KK.SS',
  'D..CC..D',
  '........',
];

const COMP_PYLON = [
  '..CCCC..',
  '.CWWWWC.',
  '.CDKKDC.',
  '.CSSSSC.',
  '..DDDD..',
];

const COMP_SPORE = [
  '.SSSSSS.',
  'SDWKKWDS',
  'SWCCCCWS',
  'SDWWWWDS',
  '.DD..DD.',
];

const COMP_PRISM = [
  '...WW...',
  '..WCCW..',
  '.WCKKCW.',
  '..WSSW..',
  '...DD...',
];

const COMP_TENTACLE = [
  '.SS..SS.',
  'SCW..WCS',
  '.SSCCSS.',
  '..SDDS..',
  '...SS...',
];

const COMP_HARBINGER = [
  'C..WW..C',
  '.CSKKSC.',
  '.SWCCWS.',
  '..DDDD..',
  '.C....C.',
];

const COMP_MIRROR_DRONE = [
  '..W..W..',
  '.WCWWCW.',
  'WCKSSKCW',
  '.WCSSCW.',
  '..D..D..',
];

const COMP_OVERMIND_HARBINGER = [
  'DD.WW.DD',
  'DSCKKCSD',
  'SWSSSSWS',
  'DDWCCWDD',
  '.D....D.',
];

const COMP_SCARAB = [
  'W..CC..W',
  'WSWWWWWS',
  'DSKKKKSD',
  '.DSSSSD.',
  '.D....D.',
];

const COMP_OMNI_ORB = [
  '..CCCC..',
  '.CWWWWC.',
  'CWKKKKWC',
  '.CWWWWC.',
  '..PPPP..',
];

const COMP_STORM_DRONE = [
  'C..WW..C',
  '.SWKKS..',
  'SSCCCCSS',
  '.DSSSSSD',
  '..Y..Y..',
];

const COMP_CRYO_FIN = [
  '...CC...',
  '..CWWC..',
  '.CSKKSC.',
  'WSSCCSSW',
  '..D..D..',
];

const COMP_CHRONO_WISP = [
  '.W....W.',
  'WC.KK.CW',
  '.SWCCWS.',
  '..DDDD..',
  '...YY...',
];

const COMP_HORNET = [
  'K......K',
  '.SWCCWS.',
  'SSKKKKSS',
  '.DSWWSD.',
  '...PP...',
];

const COMP_HOWITZER = [
  '.DDDDDD.',
  'DSWWWWSD',
  'DKKKKKKD',
  'DSSSSSSD',
  '..OOOO..',
];

const COMP_COMET_SPRINTER = [
  '...WW...',
  '..WCCW..',
  '.WCKKCW.',
  'OOSSSSOO',
  '.R....R.',
];

const COMP_SILK_SPINNER = [
  'P......P',
  '.S.CC.S.',
  'SSWKKWSS',
  '.SDDDDS.',
  'P......P',
];

const COMP_FLUX_COIL = [
  'CC....RR',
  'CSWWWWRS',
  'CKKKKKKR',
  '.DDDDDD.',
  '..Y..Y..',
];

const COMP_PHOENIX_WING = [
  'Y......Y',
  'OWWCCWWO',
  '.RWWWWRO',
  '..DSSD..',
  '...YY...',
];

const COMP_WARDEN_SNIPER = [
  '..DDDD..',
  'DRWWWWWD',
  'DKCCCCKD',
  '.DSSSSSD',
  '..R..R..',
];

const COMP_SERAPH_CHIME = [
  'W..CC..W',
  '.WSKKSW.',
  'WCCCCCCW',
  '.WSSSSW.',
  '...PP...',
];

const COMP_RIFT_ACOLYTE = [
  'P......C',
  '.PWKKWC.',
  '.SGCCGS.',
  '..DDDD..',
  '.P....C.',
];

const COMP_GENESIS_BIT = [
  'YY.WW.YY',
  '.CWKKWC.',
  'WCCCCCCW',
  '.PSSSSP.',
  '..Y..Y..',
];

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<[number, number]>,
  fill?: string,
  stroke?: string,
  lineWidth = 1.5
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawDiamondAt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  stroke?: string,
  lineWidth = 1.2
) {
  drawPoly(
    ctx,
    [
      [cx, cy - ry],
      [cx + rx, cy],
      [cx, cy + ry],
      [cx - rx, cy],
    ],
    fill,
    stroke,
    lineWidth
  );
}

function drawHexAt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rot: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1.4
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function getCompanionAppearance(boss: BossSpec): {
  matrix: string[];
  palette: Record<string, string>;
  animStyle: EnemyAnimStyle;
} {
  const sig = boss.signature;
  let matrix = COMP_PYLON;
  let animStyle: EnemyAnimStyle = boss.animStyle;

  switch (sig) {
    case 'vortex-ring':
    case 'singularity-pull':
      matrix = COMP_MAW;
      animStyle = 'pulse-glow';
      break;
    case 'corona-flare':
    case 'valkyrie-dive':
      matrix = COMP_WING;
      animStyle = 'wing-flap';
      break;
    case 'cryo-shatter':
    case 'paradox-cage':
      matrix = COMP_SPIRE;
      animStyle = 'spin-core';
      break;
    case 'chrono-blink':
    case 'glitch-grid':
      matrix = COMP_PRISM;
      animStyle = 'jitter-warp';
      break;
    case 'siege-mortar':
    case 'bastion-orbs':
    case 'starforge-turret':
      matrix = COMP_RAIL;
      animStyle = 'hover-bob';
      break;
    case 'hydra-stream':
    case 'kraken-lash':
      matrix = COMP_TENTACLE;
      animStyle = 'segmented-wave';
      break;
    case 'phantom-scythe':
    case 'eclipse-spiral':
      matrix = COMP_SCYTHE;
      animStyle = 'phase-flicker';
      break;
    case 'tesla-ricochet':
      matrix = COMP_PYLON;
      animStyle = 'jitter-warp';
      break;
    case 'swarm-hatch':
    case 'magma-cluster':
      matrix = COMP_SPORE;
      animStyle = 'pincer-snap';
      break;
    case 'prism-cross':
      matrix = COMP_PRISM;
      animStyle = 'ring-orbit';
      break;
    case 'soul-shatter':
      matrix = COMP_HARBINGER;
      animStyle = 'ring-orbit';
      break;
    case 'astral-labyrinth':
      matrix = COMP_MIRROR_DRONE;
      animStyle = 'spin-core';
      break;
    case 'reactor-overmind':
      matrix = COMP_OVERMIND_HARBINGER;
      animStyle = 'pulse-glow';
      break;
    case 'sandstorm-obelisk':
      matrix = COMP_SCARAB;
      animStyle = 'wing-flap';
      break;
    case 'zero-paradox':
      matrix = COMP_OMNI_ORB;
      animStyle = 'ring-orbit';
      break;
    case 'plasma-tempest':
      matrix = COMP_STORM_DRONE;
      animStyle = 'wing-flap';
      break;
    case 'glacial-rift':
      matrix = COMP_CRYO_FIN;
      animStyle = 'spin-core';
      break;
    case 'time-fracture':
      matrix = COMP_CHRONO_WISP;
      animStyle = 'phase-flicker';
      break;
    case 'valkyrie-barrage':
      matrix = COMP_WING;
      animStyle = 'wing-flap';
      break;
    case 'bio-assault':
      matrix = COMP_HORNET;
      animStyle = 'pincer-snap';
      break;
    case 'mirror-phantom':
      matrix = COMP_MIRROR_DRONE;
      animStyle = 'jitter-warp';
      break;
    case 'siege-citadel':
      matrix = COMP_HOWITZER;
      animStyle = 'hover-bob';
      break;
    case 'comet-tail':
      matrix = COMP_COMET_SPRINTER;
      animStyle = 'helix-sway';
      break;
    case 'orbital-pulsar':
      matrix = COMP_OMNI_ORB;
      animStyle = 'ring-orbit';
      break;
    case 'virus-corruption':
      matrix = COMP_PRISM;
      animStyle = 'jitter-warp';
      break;
    case 'gemini-twins':
      matrix = COMP_HARBINGER;
      animStyle = 'spin-core';
      break;
    case 'depth-crusher':
      matrix = COMP_TENTACLE;
      animStyle = 'hover-bob';
      break;
    case 'forge-overclock':
      matrix = COMP_RAIL;
      animStyle = 'pulse-glow';
      break;
    case 'web-matrix':
      matrix = COMP_SILK_SPINNER;
      animStyle = 'pincer-snap';
      break;
    case 'magnet-storm':
      matrix = COMP_FLUX_COIL;
      animStyle = 'spin-core';
      break;
    case 'phoenix-rebirth':
      matrix = COMP_PHOENIX_WING;
      animStyle = 'wing-flap';
      break;
    case 'warden-lock':
      matrix = COMP_WARDEN_SNIPER;
      animStyle = 'pulse-glow';
      break;
    case 'crystal-resonance':
      matrix = COMP_SERAPH_CHIME;
      animStyle = 'ring-orbit';
      break;
    case 'rift-portal':
      matrix = COMP_RIFT_ACOLYTE;
      animStyle = 'phase-flicker';
      break;
    case 'omega-genesis':
      matrix = COMP_GENESIS_BIT;
      animStyle = 'ring-orbit';
      break;
  }

  return {
    matrix,
    palette: boss.palette,
    animStyle,
  };
}

function drawMatrixAt(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  px: number,
  angle: number,
  animStyle: EnemyAnimStyle,
  phase: number,
  glowColor?: string,
  bank = 0,
  flashWhite = false,
  nowSec = 0
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 10;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);
  const rimH = Math.max(1, Math.round(px * 0.28));
  const coreGlintSz = Math.max(1, Math.round(px * 0.42));

  let scaleX = 1 - Math.min(0.22, Math.abs(bank) * 0.2);
  let scaleY = 1;
  let rot = angle + bank * 0.3;

  if (animStyle === 'wing-flap') {
    scaleX *= 0.89 + Math.sin(phase * 3.4) * 0.11;
  } else if (animStyle === 'spin-core') {
    rot += phase * 0.65;
  } else if (animStyle === 'pulse-glow') {
    const pulse = 1 + Math.sin(phase * 2.8) * 0.055;
    scaleX *= pulse;
    scaleY *= pulse;
  }

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  if (glowColor && !flashWhite) {
    ctx.save();
    ctx.globalAlpha = 0.24 + Math.sin(phase * 6) * 0.08;
    drawHexAt(ctx, 0, 0, Math.max(hw, hh) + 5, phase * 0.4, glowColor);
    ctx.restore();
  }

  // Layer 1: Crisp 1px under-hull drop shadow
  if (!flashWhite) {
    const dropY = Math.max(1, Math.round(px * 0.45));
    ctx.save();
    ctx.globalAlpha = 0.48;
    ctx.fillStyle = '#03050D';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (matrix[r][c] === '.') continue;
        ctx.fillRect(Math.round(-hw + c * px), Math.round(-hh + r * px) + dropY, step, step);
      }
    }
    ctx.restore();
  }

  // Layer 2: Primary cells + overhead rim highlight, lower bevel, shimmering core glints
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      const x0 = Math.round(-hw + c * px);
      const y0 = Math.round(-hh + r * px);
      ctx.fillStyle = flashWhite ? '#FFFFFF' : palette[ch] ?? '#FFFFFF';
      ctx.fillRect(x0, y0, step, step);

      if (flashWhite) continue;

      const up = r > 0 ? matrix[r - 1][c] : '.';
      const dn = r < rows - 1 ? matrix[r + 1][c] : '.';
      const isHull = ch !== 'D';

      if (isHull && (up === '.' || up === 'D')) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        ctx.fillRect(x0, y0, step, rimH);
      }
      if (isHull && (dn === '.' || dn === 'D')) {
        ctx.fillStyle = 'rgba(2, 4, 12, 0.42)';
        ctx.fillRect(x0, y0 + step - rimH, step, rimH);
      }
      if (ch === 'C' || ch === 'K' || ch === 'O') {
        const shimmer = 0.46 + 0.3 * Math.sin(nowSec * 6.5 + c * 0.7 + r * 0.5);
        ctx.fillStyle = `rgba(255, 255, 255, ${shimmer.toFixed(2)})`;
        ctx.fillRect(x0, y0, coreGlintSz, coreGlintSz);
      }
    }
  }
  ctx.restore();
}

function drawDynamicBorderChassis(
  ctx: CanvasRenderingContext2D,
  opts: {
    nowSec: number;
    biomeColor: string;
    boss: BossSpec | null;
    bossBlend?: number;
    frameStress: number;
    frenzy: boolean;
    overdrive: boolean;
    px: number;
    py: number;
  }
) {
  const { nowSec, biomeColor, boss, frameStress, frenzy, overdrive, px, py } = opts;
  const blend = clamp01(opts.bossBlend ?? (boss ? 1 : 0));
  const baseSecondary = overdrive ? '#38E8FF' : biomeColor;
  const primary = frenzy
    ? '#FACC15'
    : boss && blend > 0.002
      ? lerpHexColor(biomeColor, boss.threatColor, blend)
      : biomeColor;
  const secondary = frenzy
    ? '#EC4899'
    : boss && blend > 0.002
      ? lerpHexColor(baseSecondary, boss.accentColor, blend)
      : baseSecondary;
  const stressShake = frameStress > 0.25 ? Math.sin(nowSec * 42) * frameStress * 2.4 : 0;
  const pulse = 0.65 + Math.sin(nowSec * 3.2) * 0.2 + Math.min(0.35, frameStress * 0.4);

  ctx.save();
  ctx.translate(stressShake, stressShake * 0.7);

  // Outer chamfered octagonal-corner frame rails (replaces static rectangular border)
  const gap = 3 + frameStress * 2.5;
  const bev = 16;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.globalAlpha = Math.min(0.95, 0.62 + pulse * 0.35);
  ctx.beginPath();
  ctx.moveTo(bev, -gap);
  ctx.lineTo(ARENA_DIM - bev, -gap);
  ctx.lineTo(ARENA_DIM + gap, bev);
  ctx.lineTo(ARENA_DIM + gap, ARENA_DIM - bev);
  ctx.lineTo(ARENA_DIM - bev, ARENA_DIM + gap);
  ctx.lineTo(bev, ARENA_DIM + gap);
  ctx.lineTo(-gap, ARENA_DIM - bev);
  ctx.lineTo(-gap, bev);
  ctx.closePath();
  ctx.stroke();

  // Secondary recessed energy tracks on all 4 edges reacting to player coordinates
  const trackX = Math.max(48, Math.min(ARENA_DIM - 48, px));
  const trackY = Math.max(48, Math.min(ARENA_DIM - 48, py));

  // Tracking chevrons gliding along outer frame following ship telemetry
  ctx.fillStyle = secondary;
  ctx.globalAlpha = 0.85;
  drawPoly(
    ctx,
    [
      [trackX - 10, -gap - 6],
      [trackX + 10, -gap - 6],
      [trackX, -gap + 1],
    ],
    secondary
  );
  drawPoly(
    ctx,
    [
      [trackX - 10, ARENA_DIM + gap + 6],
      [trackX + 10, ARENA_DIM + gap + 6],
      [trackX, ARENA_DIM + gap - 1],
    ],
    secondary
  );
  drawPoly(
    ctx,
    [
      [-gap - 6, trackY - 10],
      [-gap - 6, trackY + 10],
      [-gap + 1, trackY],
    ],
    primary
  );
  drawPoly(
    ctx,
    [
      [ARENA_DIM + gap + 6, trackY - 10],
      [ARENA_DIM + gap + 6, trackY + 10],
      [ARENA_DIM + gap - 1, trackY],
    ],
    primary
  );

  // Sculpted angled corner pylon wings on all 4 corners
  const corners: ReadonlyArray<[number, number, number, number]> = [
    [-2, -2, -1, -1],
    [ARENA_DIM + 2, -2, 1, -1],
    [-2, ARENA_DIM + 2, -1, 1],
    [ARENA_DIM + 2, ARENA_DIM + 2, 1, 1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    drawPoly(
      ctx,
      [
        [cx - sx * 12, cy + sy * 8],
        [cx + sx * 14, cy - sy * 6],
        [cx + sx * 22, cy + sy * 12],
        [cx + sx * 6, cy + sy * 20],
      ],
      '#09101E',
      primary,
      1.6
    );
    drawDiamondAt(ctx, cx + sx * 8, cy + sy * 8, 4, 4, secondary);
  }

  ctx.restore();
}

function drawBossBorderEffect(
  ctx: CanvasRenderingContext2D,
  boss: BossSpec,
  nowSec: number,
  frameStress: number,
  enraged: boolean
) {
  const sig = boss.signature;
  const c1 = boss.threatColor;
  const c2 = boss.accentColor;
  const intensity = (enraged ? 1.35 : 0.95) + frameStress * 0.45;

  ctx.save();

  switch (sig) {
    case 'vortex-ring': {
      // Rotating octagonal abyssal warp rings radiating outside the perimeter
      for (let i = 0; i < 3; i++) {
        const pulse = (nowSec * 0.42 + i * 0.33) % 1;
        const rad = 398 + pulse * 72;
        ctx.save();
        ctx.translate(ARENA_DIM / 2, ARENA_DIM / 2);
        ctx.rotate(nowSec * (i % 2 === 0 ? 0.35 : -0.25));
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = (1 - pulse) * 0.48 * intensity;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const vx = Math.cos(a) * rad;
          const vy = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'corona-flare': {
      // Tapered golden sun-flare spear blades fanning outward around the frame
      ctx.globalAlpha = 0.52 * intensity;
      for (let i = 0; i < 16; i++) {
        const a = nowSec * 0.38 + (i / 16) * Math.PI * 2;
        const baseR = 308;
        const tipR = 356 + Math.sin(nowSec * 4.5 + i) * 24;
        const perp = a + Math.PI / 2;
        const bx = ARENA_DIM / 2 + Math.cos(a) * baseR;
        const by = ARENA_DIM / 2 + Math.sin(a) * baseR;
        const tx = ARENA_DIM / 2 + Math.cos(a) * tipR;
        const ty = ARENA_DIM / 2 + Math.sin(a) * tipR;
        drawPoly(
          ctx,
          [
            [bx + Math.cos(perp) * 5, by + Math.sin(perp) * 5],
            [tx, ty],
            [bx - Math.cos(perp) * 5, by - Math.sin(perp) * 5],
          ],
          i % 2 === 0 ? '#FACC15' : '#FB923C'
        );
      }
      break;
    }

    case 'cryo-shatter': {
      // Tapered crystalline permafrost ice fangs gripping outer edges & crystal stars at corners
      ctx.globalAlpha = 0.78;
      const spikes = [65, 180, 300, 420, 535];
      for (const s of spikes) {
        const h = 18 + Math.sin(nowSec * 2.2 + s) * 5;
        drawPoly(ctx, [[-2, s - 6], [-h, s], [-2, s + 6]], c2, '#FFFFFF', 1);
        drawPoly(ctx, [[ARENA_DIM + 2, s - 6], [ARENA_DIM + h, s], [ARENA_DIM + 2, s + 6]], c2, '#FFFFFF', 1);
        drawPoly(ctx, [[s - 6, -2], [s, -h], [s + 6, -2]], c1, '#FFFFFF', 1);
        drawPoly(ctx, [[s - 6, ARENA_DIM + 2], [s, ARENA_DIM + h], [s + 6, ARENA_DIM + 2]], c1, '#FFFFFF', 1);
      }
      for (const [cx, cy] of [
        [-16, -16],
        [ARENA_DIM + 16, -16],
        [-16, ARENA_DIM + 16],
        [ARENA_DIM + 16, ARENA_DIM + 16],
      ]) {
        drawDiamondAt(ctx, cx, cy, 7, 11, '#BAE6FD', '#FFFFFF', 1.2);
      }
      break;
    }

    case 'chrono-blink': {
      // Spinning temporal clockwork astrolabe arcs & diamond tick markers
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.58;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.translate(ARENA_DIM / 2, ARENA_DIM / 2);
        ctx.rotate(nowSec * (k === 0 ? 0.5 : -0.7));
        ctx.setLineDash([22, 14]);
        ctx.beginPath();
        ctx.arc(0, 0, 442 + k * 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let m = 0; m < 4; m++) {
          const a = (m * Math.PI) / 2;
          drawDiamondAt(ctx, Math.cos(a) * (442 + k * 24), Math.sin(a) * (442 + k * 24), 5, 8, c2);
        }
        ctx.restore();
      }
      break;
    }

    case 'siege-mortar': {
      // Sculpted trapezoidal hydraulic clamps & warning chevrons along flanks
      ctx.globalAlpha = 0.92;
      for (const y of [120, 300, 480]) {
        const recoil = Math.max(0, Math.sin(nowSec * 3.5 + y)) * 4;
        drawPoly(
          ctx,
          [[-2, y - 14], [-20 - recoil, y - 8], [-20 - recoil, y + 8], [-2, y + 14]],
          '#334155',
          c1,
          1.6
        );
        drawPoly(
          ctx,
          [[ARENA_DIM + 2, y - 14], [ARENA_DIM + 20 + recoil, y - 8], [ARENA_DIM + 20 + recoil, y + 8], [ARENA_DIM + 2, y + 14]],
          '#334155',
          c1,
          1.6
        );
      }
      break;
    }

    case 'hydra-stream': {
      // Organic spiked bio-vent pods undulating along left/right frame walls
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < 6; i++) {
        const y = 70 + i * 92;
        const r = 7 + Math.sin(nowSec * 5 + i) * 3;
        drawHexAt(ctx, -r - 5, y, r, nowSec + i, i % 2 === 0 ? '#4ADE80' : '#A3E635', '#052E16', 1.2);
        drawHexAt(ctx, ARENA_DIM + r + 5, y, r, -nowSec + i, i % 2 === 0 ? '#A3E635' : '#4ADE80', '#052E16', 1.2);
      }
      break;
    }

    case 'phantom-scythe': {
      // Curved crimson crescent scythe ruptures slicing outside flanks
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const y = 95 + i * 135 + Math.sin(nowSec * 3 + i) * 18;
        ctx.globalAlpha = 0.35 + Math.max(0, Math.sin(nowSec * 5 + i)) * 0.52;
        drawPoly(ctx, [[-48, y - 16], [-18, y - 4], [-2, y + 14], [-24, y + 2]], '#F43F5E');
        drawPoly(ctx, [[ARENA_DIM + 48, y - 16], [ARENA_DIM + 18, y - 4], [ARENA_DIM + 2, y + 14], [ARENA_DIM + 24, y + 2]], '#F43F5E');
      }
      break;
    }

    case 'tesla-ricochet': {
      // Live jagged electric lightning arcs leaping between angled corner capacitor horns
      ctx.strokeStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#38E8FF' : '#FACC15';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.88;
      const drawArc = (x1: number, y1: number, x2: number, y2: number) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let s = 1; s <= 6; s++) {
          const t = s / 7;
          ctx.lineTo(
            x1 + (x2 - x1) * t + (Math.random() - 0.5) * 15,
            y1 + (y2 - y1) * t + (Math.random() - 0.5) * 15
          );
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      drawArc(-16, 18, -16, ARENA_DIM - 18);
      drawArc(ARENA_DIM + 16, 18, ARENA_DIM + 16, ARENA_DIM - 18);
      drawArc(22, -16, ARENA_DIM - 22, -16);
      break;
    }

    case 'swarm-hatch': {
      // Hexagonal bio-hive spore pods pulsing around top, left, and right walls
      for (let i = 0; i < 8; i++) {
        const p = 52 + i * 70;
        const pulse = 6 + Math.sin(nowSec * 6 + i * 1.1) * 2.5;
        const col = i % 2 === 0 ? '#A3E635' : '#D946EF';
        ctx.globalAlpha = 0.78;
        drawHexAt(ctx, p, -pulse - 4, pulse, nowSec * 0.8 + i, col, '#1A2E05', 1.2);
        drawHexAt(ctx, -pulse - 4, p, pulse, nowSec * 0.8 + i, col, '#1A2E05', 1.2);
        drawHexAt(ctx, ARENA_DIM + pulse + 4, p, pulse, -nowSec * 0.8 + i, col, '#1A2E05', 1.2);
      }
      break;
    }

    case 'prism-cross': {
      // RGB chromatic refracted prism wedges & angled beams
      const cols = ['#EF4444', '#FACC15', '#4ADE80', '#38E8FF', '#EC4899'];
      for (let i = 0; i < cols.length; i++) {
        const offset = Math.sin(nowSec * 2 + i) * 26;
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.52;
        ctx.beginPath();
        ctx.moveTo(0, 115 + i * 85);
        ctx.lineTo(-98, 68 + i * 95 + offset);
        ctx.moveTo(ARENA_DIM, 115 + i * 85);
        ctx.lineTo(ARENA_DIM + 98, 68 + i * 95 - offset);
        ctx.stroke();
        drawDiamondAt(ctx, -10, 115 + i * 85, 5, 5, cols[i]);
        drawDiamondAt(ctx, ARENA_DIM + 10, 115 + i * 85, 5, 5, cols[i]);
      }
      break;
    }

    case 'bastion-orbs': {
      // Beveled trapezoidal obsidian battlements locking around the top & bottom borders
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 5; i++) {
        const x = 35 + i * 115;
        drawPoly(
          ctx,
          [[x + 8, -18], [x + 64, -18], [x + 72, -6], [x, -6]],
          '#1E293B',
          c1,
          1.5
        );
        drawPoly(
          ctx,
          [[x, ARENA_DIM + 6], [x + 72, ARENA_DIM + 6], [x + 64, ARENA_DIM + 18], [x + 8, ARENA_DIM + 18]],
          '#1E293B',
          c1,
          1.5
        );
      }
      break;
    }

    case 'magma-cluster': {
      // Tapered molten magma fangs & glowing ember chevrons erupting from the edges
      ctx.globalAlpha = 0.84;
      for (let i = 0; i < 10; i++) {
        const p = 35 + i * 56;
        const glow = 10 + Math.sin(nowSec * 5 + i) * 6;
        const col = i % 2 === 0 ? '#F97316' : '#FEF08A';
        drawPoly(ctx, [[-2, p - 4], [-glow - 4, p], [-2, p + 4]], col);
        drawPoly(ctx, [[ARENA_DIM + 2, p - 4], [ARENA_DIM + glow + 4, p], [ARENA_DIM + 2, p + 4]], col);
        drawPoly(ctx, [[p - 4, ARENA_DIM + 2], [p, ARENA_DIM + glow + 4], [p + 4, ARENA_DIM + 2]], col);
      }
      break;
    }

    case 'glitch-grid': {
      // Angled cyber glitch chevrons & torn slice polygons flickering outside edges
      for (let i = 0; i < 7; i++) {
        if (Math.sin(nowSec * 18 + i * 3) < 0.1) continue;
        const y = ((i * 89 + Math.floor(nowSec * 40)) % (ARENA_DIM - 40)) + 20;
        const w = 18 + ((i * 13) % 34);
        ctx.fillStyle = i % 2 === 0 ? '#4ADE80' : '#FFFFFF';
        ctx.globalAlpha = 0.72;
        drawPoly(ctx, [[-4, y - 3], [-w - 8, y - 1], [-w - 2, y + 4], [-4, y + 2]], ctx.fillStyle);
        drawPoly(ctx, [[ARENA_DIM + 4, ARENA_DIM - y - 3], [ARENA_DIM + w + 8, ARENA_DIM - y - 1], [ARENA_DIM + w + 2, ARENA_DIM - y + 4], [ARENA_DIM + 4, ARENA_DIM - y + 2]], ctx.fillStyle);
      }
      break;
    }

    case 'valkyrie-dive': {
      // Supersonic winged Mach chevrons racing along outer airstreams
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        const y = ((nowSec * 185 + i * 150) % (ARENA_DIM + 80)) - 40;
        ctx.globalAlpha = 0.65;
        drawPoly(ctx, [[-28, y - 11], [-10, y], [-28, y + 11], [-20, y]], '#38E8FF');
        drawPoly(ctx, [[ARENA_DIM + 28, y - 11], [ARENA_DIM + 10, y], [ARENA_DIM + 28, y + 11], [ARENA_DIM + 20, y]], '#38E8FF');
      }
      break;
    }

    case 'singularity-pull': {
      // Accretion horizon arcs + orbiting warped diamond shards
      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.56;
      ctx.beginPath();
      ctx.arc(-40, ARENA_DIM / 2, 72 + Math.sin(nowSec * 3) * 8, -0.75, 0.75);
      ctx.stroke();
      ctx.strokeStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(ARENA_DIM + 40, ARENA_DIM / 2, 72 + Math.sin(nowSec * 3) * 8, Math.PI - 0.75, Math.PI + 0.75);
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const a = nowSec * 1.4 + (k * Math.PI) / 2;
        drawDiamondAt(ctx, ARENA_DIM / 2 + Math.cos(a) * 340, ARENA_DIM / 2 + Math.sin(a) * 340, 5, 9, '#818CF8', '#F472B6');
      }
      break;
    }

    case 'eclipse-spiral': {
      // Giant shrouded crescent eclipse behind the top edge
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = '#090205';
      ctx.beginPath();
      ctx.arc(ARENA_DIM / 2, -26, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ARENA_DIM / 2, -26, 64 + Math.sin(nowSec * 4) * 3, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ARENA_DIM / 2, -26, 72, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      break;
    }

    case 'paradox-cage': {
      // Stepped golden & cyan quantum obelisk spires on all 4 corners
      const cs = 32;
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.85;
      const corners = [
        [-16, -16, 1, 1],
        [ARENA_DIM + 16, -16, -1, 1],
        [-16, ARENA_DIM + 16, 1, -1],
        [ARENA_DIM + 16, ARENA_DIM + 16, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        drawPoly(
          ctx,
          [
            [cx, cy],
            [cx + dx * cs, cy - dy * 4],
            [cx + dx * 8, cy + dy * 8],
            [cx - dx * 4, cy + dy * cs],
          ],
          'rgba(253, 224, 71, 0.2)',
          '#FDE047',
          1.8
        );
        drawDiamondAt(ctx, cx + dx * 12, cy + dy * 12, 4, 4, '#38E8FF');
      }
      break;
    }

    case 'starforge-turret': {
      // Hammering foundry spark diamonds shooting outward from flank anvils
      for (let i = 0; i < 8; i++) {
        const spark = (nowSec * 90 + i * 24) % 52;
        ctx.globalAlpha = Math.max(0, 1 - spark / 52) * 0.85;
        drawDiamondAt(ctx, -12 - spark, 95 + i * 56, 5, 2.5, '#FACC15', '#FFFFFF', 0.8);
        drawDiamondAt(ctx, ARENA_DIM + 12 + spark, 95 + i * 56, 5, 2.5, '#FB923C', '#FFFFFF', 0.8);
      }
      break;
    }

    case 'kraken-lash': {
      // Tapered segmented abyssal tentacles coiling outside left & right walls
      for (const side of [-1, 1]) {
        for (let t = 0; t < 2; t++) {
          const baseY = 180 + t * 230;
          for (let seg = 0; seg < 10; seg++) {
            const dist = seg * 12;
            const waveY = baseY + Math.sin(nowSec * 4.5 + seg * 0.6 + t) * 16;
            const sx = side < 0 ? -dist - 10 : ARENA_DIM + dist + 10;
            const rad = Math.max(2.5, 6.2 - seg * 0.38);
            ctx.globalAlpha = 0.88;
            drawHexAt(ctx, sx, waveY, rad, nowSec * 2 + seg, seg % 2 === 0 ? '#2DD4BF' : '#EC4899');
          }
        }
      }
      break;
    }

    case 'soul-shatter': {
      // Full 4th-wall reality fracture: shifted polygonal dual-hue frame + orbiting infinity shards
      const shift = Math.sin(nowSec * 8) * 3.5;
      const drawShiftedOct = (ox: number, col: string) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(14 + ox, -12);
        ctx.lineTo(ARENA_DIM - 14 + ox, -12);
        ctx.lineTo(ARENA_DIM + 12 + ox, 14);
        ctx.lineTo(ARENA_DIM + 12 + ox, ARENA_DIM - 14);
        ctx.lineTo(ARENA_DIM - 14 + ox, ARENA_DIM + 12);
        ctx.lineTo(14 + ox, ARENA_DIM + 12);
        ctx.lineTo(-12 + ox, ARENA_DIM - 14);
        ctx.lineTo(-12 + ox, 14);
        ctx.closePath();
        ctx.stroke();
      };
      drawShiftedOct(shift, '#38E8FF');
      drawShiftedOct(-shift, '#EC4899');
      for (let k = 0; k < 6; k++) {
        const a = nowSec * 1.1 + (k / 6) * Math.PI * 2;
        const fx = ARENA_DIM / 2 + Math.cos(a) * 355;
        const fy = ARENA_DIM / 2 + Math.sin(a) * 355;
        drawDiamondAt(ctx, fx, fy, 6, 9, k % 2 === 0 ? '#38E8FF' : '#FACC15', '#FFFFFF', 1);
      }
      break;
    }

    case 'astral-labyrinth': {
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.8;
      ctx.strokeRect(-8, -8, ARENA_DIM + 16, ARENA_DIM + 16);
      for (let i = 0; i < 8; i++) {
        const a = nowSec * 1.2 + (i / 8) * Math.PI * 2;
        drawHexAt(ctx, ARENA_DIM / 2 + Math.cos(a) * 340, ARENA_DIM / 2 + Math.sin(a) * 340, 10, a, '#38E8FF', '#FFFFFF', 1);
      }
      break;
    }

    case 'reactor-overmind': {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
      ctx.strokeRect(-10, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      for (let i = 0; i < 6; i++) {
        const spark = (nowSec * 110 + i * 50) % (ARENA_DIM + 100) - 50;
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(spark, -12, 16, 4);
      }
      break;
    }

    case 'sandstorm-obelisk': {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.8;
      ctx.strokeRect(-8, -8, ARENA_DIM + 16, ARENA_DIM + 16);
      for (let i = 0; i < 10; i++) {
        const sy = (nowSec * 140 + i * 60) % ARENA_DIM;
        ctx.fillStyle = '#FB923C';
        ctx.fillRect(-12, sy, 8, 3);
      }
      break;
    }

    case 'zero-paradox': {
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
      ctx.strokeRect(-12, -12, ARENA_DIM + 24, ARENA_DIM + 24);
      for (let i = 0; i < 8; i++) {
        const a = -nowSec * 1.5 + (i / 8) * Math.PI * 2;
        drawDiamondAt(ctx, ARENA_DIM / 2 + Math.cos(a) * 350, ARENA_DIM / 2 + Math.sin(a) * 350, 8, 12, '#38E8FF', '#FFFFFF', 1.2);
      }
      break;
    }

    case 'plasma-tempest': {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.85;
      ctx.strokeRect(-10, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      for (let i = 0; i < 6; i++) {
        const pos = ((nowSec * 140 + i * 110) % ARENA_DIM);
        drawDiamondAt(ctx, pos, -12, 7, 3, '#FACC15', '#FFFFFF', 0.9);
        drawDiamondAt(ctx, ARENA_DIM - pos, ARENA_DIM + 12, 7, 3, '#38BDF8', '#FFFFFF', 0.9);
      }
      break;
    }

    case 'glacial-rift': {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.82;
      for (let i = 0; i < 6; i++) {
        const p = 60 + i * 96;
        drawPoly(ctx, [[p - 12, -8], [p, -26], [p + 12, -8]], 'rgba(103, 232, 249, 0.35)', '#FFFFFF', 1.2);
        drawPoly(ctx, [[p - 12, ARENA_DIM + 8], [p, ARENA_DIM + 26], [p + 12, ARENA_DIM + 8]], 'rgba(103, 232, 249, 0.35)', '#FFFFFF', 1.2);
      }
      break;
    }

    case 'time-fracture': {
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.82;
      for (let t = 0; t < 12; t++) {
        const a = nowSec * 0.4 + (t / 12) * Math.PI * 2;
        const r = 335;
        drawDiamondAt(ctx, ARENA_DIM / 2 + Math.cos(a) * r, ARENA_DIM / 2 + Math.sin(a) * r, 4, 8, t % 3 === 0 ? '#FDE047' : '#A855F7', '#FFFFFF', 0.9);
      }
      break;
    }

    case 'valkyrie-barrage': {
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.84;
      for (let i = 0; i < 5; i++) {
        const sy = ((nowSec * 180 + i * 120) % ARENA_DIM);
        ctx.fillStyle = i % 2 === 0 ? '#38E8FF' : '#F472B6';
        ctx.fillRect(-14, sy, 8, 18);
        ctx.fillRect(ARENA_DIM + 6, sy, 8, 18);
      }
      break;
    }

    case 'bio-assault': {
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.8;
      for (let i = 0; i < 8; i++) {
        const p = 45 + i * 74;
        const throb = 5 + Math.sin(nowSec * 5 + i) * 2;
        drawHexAt(ctx, -12, p, throb, nowSec, '#C026D3', '#84CC16', 1.2);
        drawHexAt(ctx, ARENA_DIM + 12, p, throb, -nowSec, '#84CC16', '#ECFCCB', 1.2);
      }
      break;
    }

    case 'mirror-phantom': {
      const sh = Math.sin(nowSec * 6) * 4;
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 2;
      ctx.strokeRect(-10 + sh, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      ctx.strokeStyle = '#E879F9';
      ctx.strokeRect(-10 - sh, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      break;
    }

    case 'siege-citadel': {
      ctx.strokeStyle = '#94A3B8';
      ctx.fillStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.88;
      for (let i = 0; i < 5; i++) {
        const y = 55 + i * 110;
        ctx.fillRect(-16, y, 10, 44);
        ctx.strokeRect(-16, y, 10, 44);
        ctx.fillRect(ARENA_DIM + 6, y, 10, 44);
        ctx.strokeRect(ARENA_DIM + 6, y, 10, 44);
      }
      break;
    }

    case 'comet-tail': {
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 8; i++) {
        const a = nowSec * 1.8 + (i / 8) * Math.PI * 2;
        const x = ARENA_DIM / 2 + Math.cos(a) * 340;
        const y = ARENA_DIM / 2 + Math.sin(a) * 340;
        drawDiamondAt(ctx, x, y, 8, 5, i % 2 === 0 ? '#FB923C' : '#38E8FF', '#FFFFFF', 1);
      }
      break;
    }

    case 'orbital-pulsar': {
      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 6; i++) {
        const a = nowSec * 1.1 + (i / 6) * Math.PI * 2;
        drawHexAt(ctx, ARENA_DIM / 2 + Math.cos(a) * 345, ARENA_DIM / 2 + Math.sin(a) * 345, 9, a, '#FACC15', '#818CF8', 1.4);
      }
      break;
    }

    case 'virus-corruption': {
      ctx.globalAlpha = 0.84;
      for (let i = 0; i < 8; i++) {
        const pos = ((Math.floor(nowSec * 12) * 37 + i * 79) % ARENA_DIM);
        ctx.fillStyle = i % 2 === 0 ? '#10B981' : '#F43F5E';
        ctx.fillRect(pos, -12, 24, 4);
        ctx.fillRect(-12, pos, 4, 24);
      }
      break;
    }

    case 'gemini-twins': {
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-26, ARENA_DIM / 2, 54 + Math.sin(nowSec * 3) * 5, -0.7, 0.7);
      ctx.stroke();
      ctx.strokeStyle = '#EC4899';
      ctx.beginPath();
      ctx.arc(ARENA_DIM + 26, ARENA_DIM / 2, 54 + Math.cos(nowSec * 3) * 5, Math.PI - 0.7, Math.PI + 0.7);
      ctx.stroke();
      break;
    }

    case 'depth-crusher': {
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 3;
      const pinch = Math.sin(nowSec * 2.2) * 5;
      ctx.strokeRect(-14 + pinch, -10, ARENA_DIM + 28 - pinch * 2, ARENA_DIM + 20);
      break;
    }

    case 'forge-overclock': {
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 6; i++) {
        const p = 70 + i * 90;
        drawDiamondAt(ctx, -14, p, 9, 4, '#F59E0B', '#FFFFFF', 1);
        drawDiamondAt(ctx, ARENA_DIM + 14, p, 9, 4, '#FDE047', '#FFFFFF', 1);
      }
      break;
    }

    case 'web-matrix': {
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.78;
      for (const [cx, cy] of [[-12, -12], [ARENA_DIM + 12, -12], [-12, ARENA_DIM + 12], [ARENA_DIM + 12, ARENA_DIM + 12]]) {
        for (let r = 20; r <= 60; r += 20) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }

    case 'magnet-storm': {
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#38BDF8';
      ctx.strokeRect(-10, -10, ARENA_DIM / 2 + 10, ARENA_DIM + 20);
      ctx.strokeStyle = '#EF4444';
      ctx.strokeRect(ARENA_DIM / 2, -10, ARENA_DIM / 2 + 10, ARENA_DIM + 20);
      break;
    }

    case 'phoenix-rebirth': {
      ctx.globalAlpha = 0.88;
      for (let i = 0; i < 8; i++) {
        const rise = ARENA_DIM - ((nowSec * 150 + i * 75) % (ARENA_DIM + 40));
        drawDiamondAt(ctx, -12, rise, 4, 10, '#FB7185', '#FDE047', 1);
        drawDiamondAt(ctx, ARENA_DIM + 12, rise, 4, 10, '#FDE047', '#FB7185', 1);
      }
      break;
    }

    case 'warden-lock': {
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.86;
      ctx.setLineDash([14, 10]);
      ctx.strokeRect(-10, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      ctx.setLineDash([]);
      break;
    }

    case 'crystal-resonance': {
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 8; i++) {
        const a = nowSec * 0.9 + (i / 8) * Math.PI * 2;
        drawDiamondAt(ctx, ARENA_DIM / 2 + Math.cos(a) * 344, ARENA_DIM / 2 + Math.sin(a) * 344, 6, 11, i % 2 === 0 ? '#A5F3FC' : '#F472B6', '#FFFFFF', 1);
      }
      break;
    }

    case 'rift-portal': {
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(-12, -12, ARENA_DIM + 24, ARENA_DIM + 24);
      for (let i = 0; i < 4; i++) {
        const y = 110 + i * 125;
        drawHexAt(ctx, -18, y, 8, nowSec * 2 + i, '#C084FC', '#2DD4BF', 1.4);
        drawHexAt(ctx, ARENA_DIM + 18, y, 8, -nowSec * 2 + i, '#2DD4BF', '#C084FC', 1.4);
      }
      break;
    }

    case 'omega-genesis': {
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = Math.floor(nowSec * 4) % 2 === 0 ? '#FACC15' : '#38E8FF';
      ctx.lineWidth = 3;
      ctx.strokeRect(-12, -12, ARENA_DIM + 24, ARENA_DIM + 24);
      for (let i = 0; i < 10; i++) {
        const a = nowSec * 1.4 + (i / 10) * Math.PI * 2;
        drawDiamondAt(ctx, ARENA_DIM / 2 + Math.cos(a) * 354, ARENA_DIM / 2 + Math.sin(a) * 354, 7, 13, i % 2 === 0 ? '#FACC15' : '#38E8FF', '#FFFFFF', 1.2);
      }
      break;
    }
  }

  ctx.restore();
}

let bossBorderBlendCanvas: HTMLCanvasElement | null = null;

export function renderOuterFourthWall(
  ctx: CanvasRenderingContext2D,
  opts: {
    boss: BossSpec | null;
    bossBlend?: number;
    bossEnraged: boolean;
    companions: OuterCompanion[];
    beams: OuterBeam[];
    ripples: EdgeRipple[];
    particles: OuterParticle[];
    frameStress: number;
    nowSec: number;
    biomeColor?: string;
    frenzy?: boolean;
    overdrive?: boolean;
    px?: number;
    py?: number;
  }
) {
  const scale = ctx.canvas.width > 0 ? ctx.canvas.width / OUTER_CANVAS_SIZE : 1;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, OUTER_CANVAS_SIZE, OUTER_CANVAS_SIZE);

  const blend = clamp01(opts.bossBlend ?? (opts.boss ? 1 : 0));

  ctx.save();
  ctx.translate(OUTER_PAD, OUTER_PAD);

  // 0. Living chamfered arena border chassis synced with combat stress, biome/boss & player position
  drawDynamicBorderChassis(ctx, {
    nowSec: opts.nowSec,
    biomeColor: opts.biomeColor ?? '#2D82A5',
    boss: opts.boss,
    bossBlend: blend,
    frameStress: opts.frameStress,
    frenzy: Boolean(opts.frenzy),
    overdrive: Boolean(opts.overdrive),
    px: opts.px ?? ARENA_DIM / 2,
    py: opts.py ?? ARENA_DIM * 0.8,
  });

  // 1. Unique Boss 4th-Wall Border Special Effect (fades out cleanly as boss weakens)
  if (opts.boss && blend > 0.01) {
    if (blend >= 0.995 || typeof document === 'undefined') {
      drawBossBorderEffect(ctx, opts.boss, opts.nowSec, opts.frameStress, opts.bossEnraged);
    } else {
      if (!bossBorderBlendCanvas) {
        bossBorderBlendCanvas = document.createElement('canvas');
        bossBorderBlendCanvas.width = OUTER_CANVAS_SIZE;
        bossBorderBlendCanvas.height = OUTER_CANVAS_SIZE;
      }
      const bCtx = bossBorderBlendCanvas.getContext('2d');
      if (bCtx) {
        bCtx.setTransform(1, 0, 0, 1, 0, 0);
        bCtx.clearRect(0, 0, OUTER_CANVAS_SIZE, OUTER_CANVAS_SIZE);
        bCtx.save();
        bCtx.translate(OUTER_PAD, OUTER_PAD);
        drawBossBorderEffect(bCtx, opts.boss, opts.nowSec, opts.frameStress, opts.bossEnraged);
        bCtx.restore();

        ctx.save();
        ctx.globalAlpha = blend;
        ctx.drawImage(
          bossBorderBlendCanvas,
          -OUTER_PAD,
          -OUTER_PAD,
          OUTER_CANVAS_SIZE,
          OUTER_CANVAS_SIZE
        );
        ctx.restore();
      }
    }
  }

  // 2. Tapered Diamond Border Energy Ripples along frame edges
  for (const r of opts.ripples) {
    const alpha = Math.max(0.15, r.life / r.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (r.edge === 'top' || r.edge === 'bottom') {
      const rx = r.pos * ARENA_DIM;
      const ry = r.edge === 'top' ? -4 : ARENA_DIM + 4;
      drawDiamondAt(ctx, rx, ry, 28, 3, r.color, '#FFFFFF', 0.8);
    } else {
      const ry = r.pos * ARENA_DIM;
      const rx = r.edge === 'left' ? -4 : ARENA_DIM + 4;
      drawDiamondAt(ctx, rx, ry, 3, 28, r.color, '#FFFFFF', 0.8);
    }
    ctx.restore();
  }

  // 3. Outer Cross-Border Laser & Telegraph Beams (only the segment OUTSIDE the 0..600 square!)
  ctx.save();
  ctx.beginPath();
  ctx.rect(-OUTER_PAD, -OUTER_PAD, OUTER_CANVAS_SIZE, OUTER_CANVAS_SIZE);
  ctx.rect(1, 1, ARENA_DIM - 2, ARENA_DIM - 2);
  ctx.clip('evenodd');

  for (const b of opts.beams) {
    ctx.save();
    if (b.isTelegraph) {
      const blink = Math.floor(opts.nowSec * 22) % 2 === 0;
      ctx.strokeStyle = blink ? b.color : '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.78;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    } else {
      const ratio = Math.max(0.15, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = Math.max(2, b.width * ratio);
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, b.width * 0.35 * ratio);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Outside-the-Screen Boss Companions (smoothly swooping in on curved arcs & banking to aim!)
  for (const c of opts.companions) {
    const recoilOffX = -Math.cos(c.heading) * c.recoil * 8;
    const recoilOffY = -Math.sin(c.heading) * c.recoil * 8;
    const drawX = c.x + recoilOffX;
    const drawY = c.y + recoilOffY;
    const speed = Math.hypot(c.vx, c.vy);
    const thrustPower = c.state === 'entering' || c.state === 'exiting' ? Math.min(1.8, 0.7 + speed / 260) : 0.65;

    // Multi-layered realistic tapered plasma thruster plume behind companion tail
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(c.heading + Math.PI / 2);
    const flicker = 0.85 + Math.sin(opts.nowSec * 38 + c.id) * 0.18 + Math.cos(opts.nowSec * 61 + c.id * 2) * 0.08;
    const flameLen = (14 + thrustPower * 12) * flicker;
    const baseY = 7;

    // Nozzle heat bloom
    const glowGrad = ctx.createRadialGradient(0, baseY + 3, 0, 0, baseY + 3, 14 + thrustPower * 5);
    glowGrad.addColorStop(0, c.accentColor);
    glowGrad.addColorStop(0.45, c.color + '88');
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, baseY + 3, 14 + thrustPower * 5, 0, Math.PI * 2);
    ctx.fill();

    // Outer tapered plasma wake
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(-6, baseY);
    ctx.quadraticCurveTo(-5, baseY + flameLen * 0.45, 0, baseY + flameLen * 1.15);
    ctx.quadraticCurveTo(5, baseY + flameLen * 0.45, 6, baseY);
    ctx.closePath();
    ctx.fill();

    // Mid high-velocity ion plume
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = c.accentColor;
    ctx.beginPath();
    ctx.moveTo(-4, baseY);
    ctx.quadraticCurveTo(-3.2, baseY + flameLen * 0.38, 0, baseY + flameLen * 0.82);
    ctx.quadraticCurveTo(3.2, baseY + flameLen * 0.38, 4, baseY);
    ctx.closePath();
    ctx.fill();

    // White-hot diamond core + mach shock diamond
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-2, baseY);
    ctx.quadraticCurveTo(-1.5, baseY + flameLen * 0.22, 0, baseY + flameLen * 0.48);
    ctx.quadraticCurveTo(1.5, baseY + flameLen * 0.22, 2, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Hexagonal targeting lock ring when telegraphing or firing
    if (c.state === 'telegraph' || c.state === 'firing') {
      const chargePct =
        c.state === 'firing'
          ? 1
          : 1 - Math.max(0, c.stateTimer / Math.max(0.1, c.telegraphMax));
      ctx.save();
      ctx.globalAlpha = 0.35 + chargePct * 0.65;
      drawHexAt(
        ctx,
        drawX,
        drawY,
        21 - chargePct * 6,
        c.phase,
        undefined,
        c.state === 'firing' ? '#FFFFFF' : c.color,
        1.8
      );
      ctx.restore();
    }

    drawMatrixAt(
      ctx,
      c.matrix,
      c.palette,
      drawX,
      drawY,
      3.4,
      c.heading + Math.PI / 2,
      c.animStyle,
      c.phase,
      c.state === 'telegraph' ? c.color : undefined,
      c.bank,
      c.flash > 0,
      opts.nowSec
    );

    if (c.hp < c.maxHp && c.maxHp > 0) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(Math.round(drawX - 13), Math.round(drawY - 21), 26, 3);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(
        Math.round(drawX - 13),
        Math.round(drawY - 21),
        Math.max(2, Math.round((c.hp / c.maxHp) * 26)),
        3
      );
    }
  }

  // 5. Faceted Diamond & Shard Outer Particles (zero plain squares)
  for (const p of opts.particles) {
    const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
    const curSize = Math.max(1.4, p.size * (0.45 + ratio * 0.65));
    const ang = Math.atan2(p.vy, p.vx);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    ctx.globalAlpha = ratio * 0.28;
    drawDiamondAt(ctx, 0, 0, curSize * 1.9, curSize * 1.1, p.color);
    ctx.globalAlpha = ratio;
    drawDiamondAt(ctx, 0, 0, curSize * 1.1, curSize * 0.65, p.color);
    if (ratio > 0.45 && curSize >= 2) {
      drawDiamondAt(ctx, 0, 0, curSize * 0.5, curSize * 0.3, '#FFFFFF');
    }
    ctx.restore();
  }

  ctx.restore(); // end outer clip
  ctx.restore(); // end OUTER_PAD translate
}

export function renderInnerFourthWallBeams(
  ctx: CanvasRenderingContext2D,
  beams: OuterBeam[],
  nowSec: number
) {
  for (const b of beams) {
    ctx.save();
    if (b.isTelegraph) {
      const blink = Math.floor(nowSec * 22) % 2 === 0;
      ctx.strokeStyle = blink ? b.color : '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.72;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    } else {
      const ratio = Math.max(0.15, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = Math.max(2, b.width * ratio);
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, b.width * 0.35 * ratio);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
