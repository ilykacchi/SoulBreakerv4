import type { BossSpec } from './enemyCatalog';
import { RAINBOW_FLAME_COLORS } from './hubState';
import { soundEngine } from './soundEngine';

export interface BossDeathProfile {
  signature: BossSpec['signature'];
  id: string;
  title: string;
  bannerText: string;
  primaryColor: string;
  secondaryColor: string;
  coreColor: string;
  duration: number;
  explosionWindow: number;
  preBurstInterval: number;
  detonationShake: number;
}

export interface BossDeathParticleDesc {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  shape: 'shard' | 'square' | 'spark' | 'diamond' | 'plus';
  drag?: number;
  glow?: boolean;
  hotCore?: boolean;
  shrink?: boolean;
}

export interface BossDeathShockwaveDesc {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
}

export interface BossDeathEdgeRippleDesc {
  edge: 'top' | 'bottom' | 'left' | 'right';
  normPos: number;
  color: string;
}

export type DrawBossMatrixFn = (
  ctx: CanvasRenderingContext2D,
  flashWhite: boolean,
  offsetX: number,
  offsetY: number,
  rot: number,
  scaleX: number,
  scaleY: number,
  alpha: number
) => void;

export const BOSS_DEATH_PROFILES: Record<BossSpec['signature'], BossDeathProfile> = {
  'vortex-ring': {
    signature: 'vortex-ring',
    id: 'death-vortex-ring',
    title: 'ABYSSAL MAELSTROM',
    bannerText: 'MAELSTROM COLLAPSE!',
    primaryColor: '#EC4899',
    secondaryColor: '#38E8FF',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.14,
    detonationShake: 0.52,
  },
  'corona-flare': {
    signature: 'corona-flare',
    id: 'death-corona-flare',
    title: 'SOLAR ASCENSION',
    bannerText: 'CORONA SUPERNOVA!',
    primaryColor: '#FACC15',
    secondaryColor: '#FB923C',
    coreColor: '#FFFBEB',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.15,
    detonationShake: 0.54,
  },
  'cryo-shatter': {
    signature: 'cryo-shatter',
    id: 'death-cryo-shatter',
    title: 'ABSOLUTE ZERO SHATTER',
    bannerText: 'GLACIAL SHATTER!',
    primaryColor: '#67E8F9',
    secondaryColor: '#BAE6FD',
    coreColor: '#FFFFFF',
    duration: 2.3,
    explosionWindow: 0.5,
    preBurstInterval: 0.14,
    detonationShake: 0.48,
  },
  'chrono-blink': {
    signature: 'chrono-blink',
    id: 'death-chrono-blink',
    title: 'TIMELINE PARADOX',
    bannerText: 'TIMELINE SEVERED!',
    primaryColor: '#A855F7',
    secondaryColor: '#38E8FF',
    coreColor: '#FDE047',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.13,
    detonationShake: 0.5,
  },
  'siege-mortar': {
    signature: 'siege-mortar',
    id: 'death-siege-mortar',
    title: 'MAGAZINE COOK-OFF',
    bannerText: 'BUNKER DETONATION!',
    primaryColor: '#F97316',
    secondaryColor: '#EF4444',
    coreColor: '#FEF08A',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.13,
    detonationShake: 0.62,
  },
  'hydra-stream': {
    signature: 'hydra-stream',
    id: 'death-hydra-stream',
    title: 'TRI-SERPENT OVERLOAD',
    bannerText: 'HYDRA VAPORIZED!',
    primaryColor: '#4ADE80',
    secondaryColor: '#A3E635',
    coreColor: '#ECFCCB',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.15,
    detonationShake: 0.52,
  },
  'phantom-scythe': {
    signature: 'phantom-scythe',
    id: 'death-phantom-scythe',
    title: 'CRIMSON HARVEST',
    bannerText: 'SOUL CLEAVED!',
    primaryColor: '#F43F5E',
    secondaryColor: '#CBD5E1',
    coreColor: '#FFE4E6',
    duration: 2.3,
    explosionWindow: 0.52,
    preBurstInterval: 0.16,
    detonationShake: 0.54,
  },
  'tesla-ricochet': {
    signature: 'tesla-ricochet',
    id: 'death-tesla-ricochet',
    title: 'HIGH-VOLTAGE ARCSTORM',
    bannerText: 'GRID OVERLOADED!',
    primaryColor: '#38E8FF',
    secondaryColor: '#FACC15',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.11,
    detonationShake: 0.55,
  },
  'swarm-hatch': {
    signature: 'swarm-hatch',
    id: 'death-swarm-hatch',
    title: 'BROOD HIVE RUPTURE',
    bannerText: 'HIVE RUPTURED!',
    primaryColor: '#A3E635',
    secondaryColor: '#D946EF',
    coreColor: '#FEF08A',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.13,
    detonationShake: 0.5,
  },
  'prism-cross': {
    signature: 'prism-cross',
    id: 'death-prism-cross',
    title: 'SPECTRUM REFRACTION',
    bannerText: 'PRISM SHATTERED!',
    primaryColor: '#F472B6',
    secondaryColor: '#38E8FF',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.54,
    preBurstInterval: 0.14,
    detonationShake: 0.52,
  },
  'bastion-orbs': {
    signature: 'bastion-orbs',
    id: 'death-bastion-orbs',
    title: 'BASTION IMPLOSION',
    bannerText: 'CITADEL CRUSHED!',
    primaryColor: '#C084FC',
    secondaryColor: '#94A3B8',
    coreColor: '#F3E8FF',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.15,
    detonationShake: 0.58,
  },
  'magma-cluster': {
    signature: 'magma-cluster',
    id: 'death-magma-cluster',
    title: 'CALDERA MELTDOWN',
    bannerText: 'VOLCANIC MELTDOWN!',
    primaryColor: '#FB923C',
    secondaryColor: '#FEF08A',
    coreColor: '#FFFFFF',
    duration: 2.4,
    explosionWindow: 0.55,
    preBurstInterval: 0.12,
    detonationShake: 0.6,
  },
  'glitch-grid': {
    signature: 'glitch-grid',
    id: 'death-glitch-grid',
    title: 'KERNEL PANIC // 0xDEAD',
    bannerText: 'SYSTEM PURGED!',
    primaryColor: '#4ADE80',
    secondaryColor: '#22C55E',
    coreColor: '#DCFCE7',
    duration: 2.3,
    explosionWindow: 0.5,
    preBurstInterval: 0.11,
    detonationShake: 0.48,
  },
  'valkyrie-dive': {
    signature: 'valkyrie-dive',
    id: 'death-valkyrie-dive',
    title: 'MACH-9 TAILSPIN',
    bannerText: 'SONIC BREAKUP!',
    primaryColor: '#38E8FF',
    secondaryColor: '#FFFFFF',
    coreColor: '#E0F2FE',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.13,
    detonationShake: 0.52,
  },
  'singularity-pull': {
    signature: 'singularity-pull',
    id: 'death-singularity-pull',
    title: 'SINGULARITY COLLAPSE',
    bannerText: 'HORIZON COLLAPSE!',
    primaryColor: '#818CF8',
    secondaryColor: '#F472B6',
    coreColor: '#FFFFFF',
    duration: 2.45,
    explosionWindow: 0.55,
    preBurstInterval: 0.15,
    detonationShake: 0.58,
  },
  'eclipse-spiral': {
    signature: 'eclipse-spiral',
    id: 'death-eclipse-spiral',
    title: 'BLOOD TOTALITY',
    bannerText: 'ECLIPSE BROKEN!',
    primaryColor: '#EF4444',
    secondaryColor: '#FACC15',
    coreColor: '#FEE2E2',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.14,
    detonationShake: 0.56,
  },
  'paradox-cage': {
    signature: 'paradox-cage',
    id: 'death-paradox-cage',
    title: 'ENIGMA SEAL BROKEN',
    bannerText: 'CIPHER UNRAVELED!',
    primaryColor: '#FDE047',
    secondaryColor: '#38E8FF',
    coreColor: '#FEF9C3',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.14,
    detonationShake: 0.52,
  },
  'starforge-turret': {
    signature: 'starforge-turret',
    id: 'death-starforge-turret',
    title: 'CRUCIBLE OVERHEATED',
    bannerText: 'FORGE ANNIHILATED!',
    primaryColor: '#FACC15',
    secondaryColor: '#FB923C',
    coreColor: '#FFFFFF',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.14,
    detonationShake: 0.6,
  },
  'kraken-lash': {
    signature: 'kraken-lash',
    id: 'death-kraken-lash',
    title: 'ABYSSAL INK CLOUD',
    bannerText: 'LEVIATHAN SUNK!',
    primaryColor: '#2DD4BF',
    secondaryColor: '#EC4899',
    coreColor: '#CCFBF1',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.14,
    detonationShake: 0.55,
  },
  'soul-shatter': {
    signature: 'soul-shatter',
    id: 'death-soul-shatter',
    title: 'SOVEREIGN SOUL SHATTER',
    bannerText: 'SOULBREAKER VANQUISHED!',
    primaryColor: '#38E8FF',
    secondaryColor: '#EC4899',
    coreColor: '#FACC15',
    duration: 2.7,
    explosionWindow: 0.65,
    preBurstInterval: 0.12,
    detonationShake: 0.72,
  },
  'astral-labyrinth': {
    signature: 'astral-labyrinth',
    id: 'death-astral-labyrinth',
    title: 'PRISM MAZE COLLAPSE',
    bannerText: 'LABYRINTH SHATTERED!',
    primaryColor: '#38E8FF',
    secondaryColor: '#F472B6',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.14,
    detonationShake: 0.52,
  },
  'reactor-overmind': {
    signature: 'reactor-overmind',
    id: 'death-reactor-overmind',
    title: 'CORE OVERMIND MELTDOWN',
    bannerText: 'REACTORS PURGED!',
    primaryColor: '#EF4444',
    secondaryColor: '#FACC15',
    coreColor: '#FEF08A',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.13,
    detonationShake: 0.62,
  },
  'sandstorm-obelisk': {
    signature: 'sandstorm-obelisk',
    id: 'death-sandstorm-obelisk',
    title: 'ETERNAL SANDS FADE',
    bannerText: 'CITADEL CRUMBLED!',
    primaryColor: '#FACC15',
    secondaryColor: '#FB923C',
    coreColor: '#FFFFFF',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.14,
    detonationShake: 0.56,
  },
  'zero-paradox': {
    signature: 'zero-paradox',
    id: 'death-zero-paradox',
    title: 'SINGULARITY NULLIFICATION',
    bannerText: 'PARADOX ERASED!',
    primaryColor: '#38E8FF',
    secondaryColor: '#C084FC',
    coreColor: '#FFFFFF',
    duration: 2.6,
    explosionWindow: 0.6,
    preBurstInterval: 0.12,
    detonationShake: 0.68,
  },
  'plasma-tempest': {
    signature: 'plasma-tempest',
    id: 'death-plasma-tempest',
    title: 'IONOSPHERE DISCHARGE',
    bannerText: 'TEMPEST GROUNDED!',
    primaryColor: '#38BDF8',
    secondaryColor: '#FACC15',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.12,
    detonationShake: 0.55,
  },
  'glacial-rift': {
    signature: 'glacial-rift',
    id: 'death-glacial-rift',
    title: 'PERMAFROST FRACTURE',
    bannerText: 'GLACIER SHATTERED!',
    primaryColor: '#67E8F9',
    secondaryColor: '#BAE6FD',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.14,
    detonationShake: 0.5,
  },
  'time-fracture': {
    signature: 'time-fracture',
    id: 'death-time-fracture',
    title: 'CLOCKWORK REWIND SNAP',
    bannerText: 'CHRONO SEVERED!',
    primaryColor: '#A855F7',
    secondaryColor: '#FDE047',
    coreColor: '#FFFFFF',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.13,
    detonationShake: 0.54,
  },
  'valkyrie-barrage': {
    signature: 'valkyrie-barrage',
    id: 'death-valkyrie-barrage',
    title: 'AFTERBURNER FLAMEOUT',
    bannerText: 'WINGMAN DOWNED!',
    primaryColor: '#F472B6',
    secondaryColor: '#38E8FF',
    coreColor: '#FFFFFF',
    duration: 2.3,
    explosionWindow: 0.5,
    preBurstInterval: 0.13,
    detonationShake: 0.52,
  },
  'bio-assault': {
    signature: 'bio-assault',
    id: 'death-bio-assault',
    title: 'CHITIN BROOD RUPTURE',
    bannerText: 'BROOD ERADICATED!',
    primaryColor: '#84CC16',
    secondaryColor: '#C026D3',
    coreColor: '#ECFCCB',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.13,
    detonationShake: 0.54,
  },
  'mirror-phantom': {
    signature: 'mirror-phantom',
    id: 'death-mirror-phantom',
    title: 'HOLOGRAPHIC DESYNC',
    bannerText: 'MIRAGE SHATTERED!',
    primaryColor: '#2DD4BF',
    secondaryColor: '#E879F9',
    coreColor: '#FFFFFF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.13,
    detonationShake: 0.5,
  },
  'siege-citadel': {
    signature: 'siege-citadel',
    id: 'death-siege-citadel',
    title: 'BASTION AMMO COOK-OFF',
    bannerText: 'CITADEL BREACHED!',
    primaryColor: '#F97316',
    secondaryColor: '#94A3B8',
    coreColor: '#FEF08A',
    duration: 2.48,
    explosionWindow: 0.58,
    preBurstInterval: 0.13,
    detonationShake: 0.64,
  },
  'comet-tail': {
    signature: 'comet-tail',
    id: 'death-comet-tail',
    title: 'METEORIC CORE SUPERNOVA',
    bannerText: 'COMET OBLITERATED!',
    primaryColor: '#FB923C',
    secondaryColor: '#38E8FF',
    coreColor: '#FFF7ED',
    duration: 2.35,
    explosionWindow: 0.54,
    preBurstInterval: 0.13,
    detonationShake: 0.55,
  },
  'orbital-pulsar': {
    signature: 'orbital-pulsar',
    id: 'death-orbital-pulsar',
    title: 'PULSAR RING COLLAPSE',
    bannerText: 'ORBIT CRUSHED!',
    primaryColor: '#818CF8',
    secondaryColor: '#FACC15',
    coreColor: '#FFFFFF',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.14,
    detonationShake: 0.56,
  },
  'virus-corruption': {
    signature: 'virus-corruption',
    id: 'death-virus-corruption',
    title: 'KERNEL QUARANTINE PURGE',
    bannerText: 'VIRUS PURGED!',
    primaryColor: '#10B981',
    secondaryColor: '#F43F5E',
    coreColor: '#ECFDF5',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.11,
    detonationShake: 0.52,
  },
  'gemini-twins': {
    signature: 'gemini-twins',
    id: 'death-gemini-twins',
    title: 'BINARY STAR COLLISION',
    bannerText: 'TWINS ECLIPSED!',
    primaryColor: '#FACC15',
    secondaryColor: '#EC4899',
    coreColor: '#FFFFFF',
    duration: 2.42,
    explosionWindow: 0.55,
    preBurstInterval: 0.13,
    detonationShake: 0.58,
  },
  'depth-crusher': {
    signature: 'depth-crusher',
    id: 'death-depth-crusher',
    title: 'HADAL IMPLOSION WAVE',
    bannerText: 'TRENCH CLEARED!',
    primaryColor: '#0EA5E9',
    secondaryColor: '#2DD4BF',
    coreColor: '#E0F2FE',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.14,
    detonationShake: 0.6,
  },
  'forge-overclock': {
    signature: 'forge-overclock',
    id: 'death-forge-overclock',
    title: 'DYSON THERMAL MELTDOWN',
    bannerText: 'ANVIL OVERLOADED!',
    primaryColor: '#F59E0B',
    secondaryColor: '#FFFFFF',
    coreColor: '#FEF08A',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.13,
    detonationShake: 0.6,
  },
  'web-matrix': {
    signature: 'web-matrix',
    id: 'death-web-matrix',
    title: 'SILK MATRIX UNRAVEL',
    bannerText: 'WEB UNRAVELED!',
    primaryColor: '#E879F9',
    secondaryColor: '#22D3EE',
    coreColor: '#FAE8FF',
    duration: 2.35,
    explosionWindow: 0.52,
    preBurstInterval: 0.13,
    detonationShake: 0.52,
  },
  'magnet-storm': {
    signature: 'magnet-storm',
    id: 'death-magnet-storm',
    title: 'BIPOLAR QUENCH EXPLOSION',
    bannerText: 'MAGNET QUENCHED!',
    primaryColor: '#38BDF8',
    secondaryColor: '#EF4444',
    coreColor: '#FFFFFF',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.13,
    detonationShake: 0.58,
  },
  'phoenix-rebirth': {
    signature: 'phoenix-rebirth',
    id: 'death-phoenix-rebirth',
    title: 'ASHES OF THE SUPERNOVA',
    bannerText: 'PHOENIX EXTINGUISHED!',
    primaryColor: '#FB7185',
    secondaryColor: '#FDE047',
    coreColor: '#FFF1F2',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.13,
    detonationShake: 0.58,
  },
  'warden-lock': {
    signature: 'warden-lock',
    id: 'death-warden-lock',
    title: 'SECURITY CELL OVERRIDE',
    bannerText: 'WARDEN UNLOCKED!',
    primaryColor: '#F43F5E',
    secondaryColor: '#38E8FF',
    coreColor: '#FFFFFF',
    duration: 2.4,
    explosionWindow: 0.54,
    preBurstInterval: 0.12,
    detonationShake: 0.56,
  },
  'crystal-resonance': {
    signature: 'crystal-resonance',
    id: 'death-crystal-resonance',
    title: 'HARMONIC CATHEDRAL SHATTER',
    bannerText: 'CHORUS SILENCED!',
    primaryColor: '#A5F3FC',
    secondaryColor: '#F472B6',
    coreColor: '#FFFFFF',
    duration: 2.45,
    explosionWindow: 0.56,
    preBurstInterval: 0.14,
    detonationShake: 0.54,
  },
  'rift-portal': {
    signature: 'rift-portal',
    id: 'death-rift-portal',
    title: 'WORMHOLE RIFT COLLAPSE',
    bannerText: 'RIFT SEALED!',
    primaryColor: '#C084FC',
    secondaryColor: '#2DD4BF',
    coreColor: '#FAF5FF',
    duration: 2.5,
    explosionWindow: 0.58,
    preBurstInterval: 0.13,
    detonationShake: 0.62,
  },
  'omega-genesis': {
    signature: 'omega-genesis',
    id: 'death-omega-genesis',
    title: 'OMEGA GENESIS TERMINATION',
    bannerText: 'GENESIS CONQUERED!',
    primaryColor: '#FACC15',
    secondaryColor: '#38E8FF',
    coreColor: '#FFFFFF',
    duration: 2.75,
    explosionWindow: 0.65,
    preBurstInterval: 0.11,
    detonationShake: 0.74,
  },
};

export function getBossDeathProfile(signature?: BossSpec['signature']): BossDeathProfile {
  if (signature && BOSS_DEATH_PROFILES[signature]) {
    return BOSS_DEATH_PROFILES[signature];
  }
  return BOSS_DEATH_PROFILES['vortex-ring'];
}

function drawMatrixSlice(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  px: number,
  x: number,
  y: number,
  rowSliceOffset: (rowIdx: number, rows: number) => { dx: number; dy: number; colorOverride?: string },
  flashWhite: boolean,
  alpha = 1
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 14;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.globalAlpha = alpha;
  for (let r = 0; r < rows; r++) {
    const mod = rowSliceOffset(r, rows);
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      ctx.fillStyle = flashWhite ? '#FFFFFF' : mod.colorOverride ?? palette[ch] ?? '#FFFFFF';
      ctx.fillRect(
        Math.round(-hw + c * px + mod.dx),
        Math.round(-hh + r * px + mod.dy),
        step,
        step
      );
    }
  }
  ctx.restore();
}

function drawPolygonOutline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sides: number,
  radius: number,
  rot: number,
  strokeStyle: string,
  lineWidth: number
) {
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export function spawnBossDeathTickFx(
  signature: BossSpec['signature'] | undefined,
  bossX: number,
  bossY: number,
  bossRadius: number,
  preProg: number,
  accent: string,
  secondary: string
): {
  particles: BossDeathParticleDesc[];
  shockwaves: BossDeathShockwaveDesc[];
  playSfx: () => void;
} {
  const sig = signature ?? 'vortex-ring';
  const particles: BossDeathParticleDesc[] = [];
  const shockwaves: BossDeathShockwaveDesc[] = [];
  const p = Math.max(0, Math.min(1, preProg));

  const ox = (Math.random() - 0.5) * bossRadius * 1.4;
  const oy = (Math.random() - 0.5) * bossRadius * 1.15;

  switch (sig) {
    case 'vortex-ring': {
      // Spiral inward suction sparks
      for (let i = 0; i < 12; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = bossRadius * (1.2 + Math.random() * 0.9);
        const speed = 130 + Math.random() * 90;
        particles.push({
          x: bossX + Math.cos(ang) * dist,
          y: bossY + Math.sin(ang) * dist,
          vx: -Math.cos(ang) * speed + Math.sin(ang) * 90,
          vy: -Math.sin(ang) * speed - Math.cos(ang) * 90,
          color: i % 2 === 0 ? accent : secondary,
          size: 3.5,
          life: 0.45,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: bossRadius * (1.7 - p * 0.6),
        maxRadius: 12,
        color: secondary,
        life: 0.25,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(420 - p * 220, 140, 0.14, 'sine', 0.045);
          soundEngine.noise(0.06, 0.03, 900);
        },
      };
    }

    case 'corona-flare': {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + p * 2;
        const spd = 95 + Math.random() * 140;
        particles.push({
          x: bossX + ox * 0.4,
          y: bossY + oy * 0.4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary,
          size: 4,
          life: 0.5,
          shape: 'plus',
          glow: true,
          hotCore: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 10,
        maxRadius: 72 + p * 36,
        color: accent,
        life: 0.28,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(440 + p * 440, 660 + p * 440, 0.12, 'triangle', 0.045);
        },
      };
    }

    case 'cryo-shatter': {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 80 + Math.random() * 110;
        particles.push({
          x: bossX + ox * 0.5,
          y: bossY + oy * 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#FFFFFF' : accent,
          size: 4.5,
          life: 0.48,
          shape: 'diamond',
          drag: 0.94,
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX + ox * 0.3,
        y: bossY + oy * 0.3,
        radius: 6,
        maxRadius: 56,
        color: secondary,
        life: 0.24,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(1180 + p * 680, 1780, 0.08, 'triangle', 0.042);
          soundEngine.noise(0.05, 0.025, 2600);
        },
      };
    }

    case 'chrono-blink': {
      for (let i = 0; i < 10; i++) {
        const ang = ((i * 30) * Math.PI) / 180;
        particles.push({
          x: bossX + Math.cos(ang) * 32,
          y: bossY + Math.sin(ang) * 32,
          vx: Math.cos(ang) * 120,
          vy: Math.sin(ang) * 120,
          color: i % 2 === 0 ? '#A855F7' : '#38E8FF',
          size: 3.5,
          life: 0.4,
          shape: 'square',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 8,
        maxRadius: 68,
        color: '#FDE047',
        life: 0.22,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          const tickPitch = 620 + Math.floor(p * 8) * 95;
          soundEngine.tone(tickPitch, tickPitch * 0.72, 0.05, 'square', 0.04);
        },
      };
    }

    case 'siege-mortar': {
      for (let i = 0; i < 14; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        particles.push({
          x: bossX + side * (16 + Math.random() * 14),
          y: bossY + (Math.random() - 0.5) * 20,
          vx: side * (120 + Math.random() * 140),
          vy: -80 - Math.random() * 130,
          color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#F97316' : '#EF4444',
          size: 5,
          life: 0.52,
          shape: 'shard',
          hotCore: true,
        });
      }
      shockwaves.push({
        x: bossX + ox,
        y: bossY + oy,
        radius: 8,
        maxRadius: 72,
        color: '#F97316',
        life: 0.28,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(135, 48, 0.16, 'sawtooth', 0.06);
          soundEngine.noise(0.11, 0.055, 720);
        },
      };
    }

    case 'hydra-stream': {
      const headOffsets = [-32, 0, 32];
      const hx = bossX + headOffsets[Math.floor(p * 6) % 3];
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 135;
        particles.push({
          x: hx,
          y: bossY + (Math.random() - 0.5) * 16,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#4ADE80' : '#A3E635',
          size: 4.5,
          life: 0.5,
          shape: 'spark',
          glow: true,
        });
      }
      shockwaves.push({
        x: hx,
        y: bossY,
        radius: 8,
        maxRadius: 62,
        color: '#A3E635',
        life: 0.28,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(290 + p * 180, 95, 0.14, 'sawtooth', 0.048);
          soundEngine.noise(0.08, 0.04, 1400);
        },
      };
    }

    case 'phantom-scythe': {
      for (let i = 0; i < 12; i++) {
        const slashAng = i % 2 === 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
        const dir = i < 6 ? 1 : -1;
        particles.push({
          x: bossX,
          y: bossY,
          vx: Math.cos(slashAng) * dir * (130 + Math.random() * 130),
          vy: Math.sin(slashAng) * dir * (130 + Math.random() * 130),
          color: i % 3 === 0 ? '#FFFFFF' : '#F43F5E',
          size: 4,
          life: 0.42,
          shape: 'shard',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 6,
        maxRadius: 64,
        color: '#F43F5E',
        life: 0.22,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(920, 1840, 0.09, 'triangle', 0.042);
          soundEngine.noise(0.06, 0.03, 2100);
        },
      };
    }

    case 'tesla-ricochet': {
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 160 + Math.random() * 180;
        particles.push({
          x: bossX + ox * 0.5,
          y: bossY + oy * 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#38E8FF' : '#FACC15',
          size: 3.5,
          life: 0.34,
          shape: 'spark',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX + ox * 0.4,
        y: bossY + oy * 0.4,
        radius: 6,
        maxRadius: 66,
        color: '#38E8FF',
        life: 0.2,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(1120 + Math.random() * 440, 320, 0.07, 'sawtooth', 0.042);
          soundEngine.noise(0.04, 0.03, 2800);
        },
      };
    }

    case 'swarm-hatch': {
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 115;
        particles.push({
          x: bossX + ox * 0.7,
          y: bossY + oy * 0.7,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#A3E635' : '#D946EF',
          size: 4.5,
          life: 0.55,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX + ox * 0.5,
        y: bossY + oy * 0.5,
        radius: 5,
        maxRadius: 52,
        color: '#D946EF',
        life: 0.26,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(240 + Math.random() * 180, 520, 0.09, 'square', 0.036);
          soundEngine.noise(0.06, 0.035, 1100);
        },
      };
    }

    case 'prism-cross': {
      for (let i = 0; i < RAINBOW_FLAME_COLORS.length * 2; i++) {
        const ang = (i / (RAINBOW_FLAME_COLORS.length * 2)) * Math.PI * 2 + p * 1.8;
        const spd = 110 + Math.random() * 110;
        particles.push({
          x: bossX,
          y: bossY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: RAINBOW_FLAME_COLORS[i % RAINBOW_FLAME_COLORS.length],
          size: 4,
          life: 0.48,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 8,
        maxRadius: 74,
        color: RAINBOW_FLAME_COLORS[Math.floor(p * 12) % RAINBOW_FLAME_COLORS.length],
        life: 0.26,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
          const f = notes[Math.floor(p * 10) % notes.length];
          soundEngine.tone(f, f * 1.25, 0.1, 'triangle', 0.04);
        },
      };
    }

    case 'bastion-orbs': {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 6) * Math.PI * 2 + p * 2.5;
        const spd = 90 + Math.random() * 90;
        particles.push({
          x: bossX + ox * 0.4,
          y: bossY + oy * 0.4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#C084FC' : '#94A3B8',
          size: 5,
          life: 0.46,
          shape: 'square',
          drag: 0.92,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 7,
        maxRadius: 60,
        color: '#C084FC',
        life: 0.25,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(160, 75, 0.14, 'square', 0.05);
          soundEngine.noise(0.08, 0.04, 650);
        },
      };
    }

    case 'magma-cluster': {
      for (let i = 0; i < 16; i++) {
        const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
        const spd = 95 + Math.random() * 145;
        particles.push({
          x: bossX + ox * 0.5,
          y: bossY + Math.random() * 12,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 40,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FB923C' : '#FEF08A',
          size: 4.5,
          life: 0.54,
          shape: 'shard',
          hotCore: true,
        });
      }
      shockwaves.push({
        x: bossX + ox * 0.4,
        y: bossY + oy * 0.4,
        radius: 6,
        maxRadius: 68,
        color: '#FB923C',
        life: 0.26,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(180, 62, 0.15, 'sawtooth', 0.055);
          soundEngine.noise(0.1, 0.05, 820);
        },
      };
    }

    case 'glitch-grid': {
      for (let i = 0; i < 14; i++) {
        const rowY = bossY + (Math.random() - 0.5) * bossRadius * 1.6;
        const dir = i % 2 === 0 ? 1 : -1;
        particles.push({
          x: bossX + (Math.random() - 0.5) * 24,
          y: rowY,
          vx: dir * (140 + Math.random() * 160),
          vy: (Math.random() - 0.5) * 30,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#4ADE80' : '#22C55E',
          size: 4,
          life: 0.38,
          shape: 'square',
          glow: true,
        });
      }
      return {
        particles,
        shockwaves,
        playSfx: () => {
          const g = 280 + Math.floor(Math.random() * 9) * 140;
          soundEngine.tone(g, g * 0.48, 0.06, 'square', 0.042);
        },
      };
    }

    case 'valkyrie-dive': {
      for (let i = 0; i < 12; i++) {
        const ang = Math.PI * 0.5 + (i % 2 === 0 ? -0.45 : 0.45) + (Math.random() - 0.5) * 0.2;
        const spd = 150 + Math.random() * 120;
        particles.push({
          x: bossX + (i % 2 === 0 ? -18 : 18),
          y: bossY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#38E8FF' : '#FFFFFF',
          size: 4,
          life: 0.42,
          shape: 'spark',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 10,
        maxRadius: 72,
        color: '#FFFFFF',
        life: 0.24,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(860 - p * 460, 260, 0.12, 'sawtooth', 0.04);
          soundEngine.noise(0.07, 0.035, 1900);
        },
      };
    }

    case 'singularity-pull': {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = bossRadius * (1.4 + Math.random() * 1.1);
        particles.push({
          x: bossX + Math.cos(ang) * dist,
          y: bossY + Math.sin(ang) * dist,
          vx: -Math.cos(ang) * 185,
          vy: -Math.sin(ang) * 185,
          color: i % 2 === 0 ? '#818CF8' : '#F472B6',
          size: 3.5,
          life: 0.42,
          shape: 'spark',
          glow: true,
        });
      }
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(170 - p * 90, 42, 0.18, 'sine', 0.065);
        },
      };
    }

    case 'eclipse-spiral': {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + p * 3.1;
        const spd = 110 + Math.random() * 90;
        particles.push({
          x: bossX + Math.cos(ang) * 18,
          y: bossY + Math.sin(ang) * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#EF4444' : '#FACC15',
          size: 4,
          life: 0.48,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 12,
        maxRadius: 76,
        color: '#EF4444',
        life: 0.28,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(220, 196, 0.16, 'sawtooth', 0.046);
          soundEngine.tone(329.63, 293.66, 0.16, 'triangle', 0.036);
        },
      };
    }

    case 'paradox-cage': {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 4) * Math.PI * 2 + p * Math.PI;
        const spd = 85 + Math.random() * 95;
        particles.push({
          x: bossX + Math.cos(ang) * 24,
          y: bossY + Math.sin(ang) * 24,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#FDE047' : '#38E8FF',
          size: 4,
          life: 0.45,
          shape: 'plus',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 10,
        maxRadius: 68,
        color: '#FDE047',
        life: 0.26,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(740 + p * 360, 520, 0.11, 'sine', 0.044);
        },
      };
    }

    case 'starforge-turret': {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 145;
        particles.push({
          x: bossX,
          y: bossY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 35,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FACC15' : '#FB923C',
          size: 4,
          life: 0.48,
          shape: 'spark',
          hotCore: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 8,
        maxRadius: 82,
        color: '#FFFFFF',
        life: 0.24,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          // Metallic anvil strike!
          soundEngine.tone(980, 310, 0.14, 'square', 0.05);
          soundEngine.tone(1470, 580, 0.12, 'triangle', 0.04);
          soundEngine.noise(0.06, 0.04, 1500);
        },
      };
    }

    case 'kraken-lash': {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 6) * Math.PI * 2 + Math.sin(p * 8) * 0.4;
        const spd = 80 + Math.random() * 110;
        particles.push({
          x: bossX + ox * 0.5,
          y: bossY + oy * 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? '#2DD4BF' : '#EC4899',
          size: 4.5,
          life: 0.5,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 10,
        maxRadius: 74,
        color: '#2DD4BF',
        life: 0.28,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(540, 260, 0.14, 'sine', 0.048);
          soundEngine.noise(0.07, 0.035, 950);
        },
      };
    }

    case 'astral-labyrinth': {
      // Diagonal prism mirror shards refracting off labyrinth walls
      const diagAngles = [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75];
      for (let i = 0; i < 16; i++) {
        const ang = diagAngles[i % 4] + (Math.random() - 0.5) * 0.28;
        const spd = 115 + Math.random() * 145;
        particles.push({
          x: bossX + ox * 0.35,
          y: bossY + oy * 0.35,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#38E8FF' : '#F472B6',
          size: 4.5,
          life: 0.48,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 8,
        maxRadius: 78,
        color: Math.floor(p * 8) % 2 === 0 ? '#38E8FF' : '#F472B6',
        life: 0.24,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          const chime = [659.25, 783.99, 987.77, 1318.51];
          const f = chime[Math.floor(p * 10) % chime.length];
          soundEngine.tone(f, f * 1.4, 0.1, 'triangle', 0.042);
        },
      };
    }

    case 'reactor-overmind': {
      // Pressurized horizontal plasma vents + crimson reactor core embers
      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const spd = 160 + Math.random() * 170;
        particles.push({
          x: bossX + side * 14,
          y: bossY + (Math.random() - 0.5) * 18,
          vx: side * spd,
          vy: (Math.random() - 0.5) * 55,
          color: i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#EF4444' : '#FACC15',
          size: 4.5,
          life: 0.44,
          shape: 'square',
          hotCore: true,
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX + ox * 0.3,
        y: bossY + oy * 0.3,
        radius: 10,
        maxRadius: 84,
        color: '#EF4444',
        life: 0.26,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(190 + p * 120, 72, 0.14, 'sawtooth', 0.052);
          soundEngine.noise(0.09, 0.045, 860);
        },
      };
    }

    case 'sandstorm-obelisk': {
      // Sweeping east/west golden sandstorm motes + cyan hieroglyph sparks
      const windDir = Math.floor(p * 8) % 2 === 0 ? 1 : -1;
      for (let i = 0; i < 16; i++) {
        particles.push({
          x: bossX - windDir * (12 + Math.random() * 24) + ox * 0.4,
          y: bossY + (Math.random() - 0.5) * bossRadius * 1.3,
          vx: windDir * (150 + Math.random() * 165),
          vy: -35 + (Math.random() - 0.5) * 70,
          color: i % 4 === 0 ? '#38E8FF' : i % 2 === 0 ? '#FACC15' : '#FB923C',
          size: 4,
          life: 0.5,
          shape: i % 4 === 0 ? 'diamond' : 'spark',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 10,
        maxRadius: 72,
        color: '#FACC15',
        life: 0.26,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(330 + (windDir > 0 ? 60 : -30), 220, 0.13, 'triangle', 0.044);
          soundEngine.noise(0.11, 0.04, 1650);
        },
      };
    }

    case 'zero-paradox': {
      // Cycles between White-Hole outward burst and Black-Hole inward collapse
      const isWhitePulse = Math.floor(p * 10) % 2 === 0;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + p * 2.6;
        const dist = isWhitePulse ? 10 : bossRadius * (1.5 + Math.random() * 0.9);
        const spd = 155 + Math.random() * 105;
        const dir = isWhitePulse ? 1 : -1;
        particles.push({
          x: bossX + Math.cos(ang) * dist,
          y: bossY + Math.sin(ang) * dist,
          vx: Math.cos(ang) * spd * dir - Math.sin(ang) * 55,
          vy: Math.sin(ang) * spd * dir + Math.cos(ang) * 55,
          color: isWhitePulse ? (i % 2 === 0 ? '#FFFFFF' : '#38E8FF') : i % 2 === 0 ? '#C084FC' : '#EC4899',
          size: 4.2,
          life: 0.44,
          shape: isWhitePulse ? 'plus' : 'diamond',
          glow: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: isWhitePulse ? 8 : bossRadius * 1.75,
        maxRadius: isWhitePulse ? 86 : 10,
        color: isWhitePulse ? '#38E8FF' : '#C084FC',
        life: 0.24,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          if (isWhitePulse) {
            soundEngine.tone(480, 1220, 0.11, 'sine', 0.046);
          } else {
            soundEngine.tone(880, 110, 0.14, 'sine', 0.054);
          }
        },
      };
    }

    case 'soul-shatter':
    default: {
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + p * 2.4;
        const spd = 115 + Math.random() * 145;
        particles.push({
          x: bossX + ox * 0.4,
          y: bossY + oy * 0.4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 3 === 0 ? '#FACC15' : i % 2 === 0 ? '#38E8FF' : '#EC4899',
          size: 4.5,
          life: 0.54,
          shape: 'plus',
          glow: true,
          hotCore: true,
        });
      }
      shockwaves.push({
        x: bossX,
        y: bossY,
        radius: 10,
        maxRadius: 95,
        color: p > 0.55 ? '#EC4899' : '#38E8FF',
        life: 0.28,
      });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          const chord = [440, 554.37, 659.25, 880];
          const n = chord[Math.floor(p * 12) % chord.length];
          soundEngine.tone(n, n * 1.12, 0.14, 'triangle', 0.048);
          soundEngine.noise(0.07, 0.04, 1300);
        },
      };
    }

    case 'plasma-tempest':
    case 'magnet-storm': {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + p * 3.1;
        const spd = 125 + Math.random() * 145;
        particles.push({
          x: bossX + ox,
          y: bossY + oy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? accent : secondary,
          size: 3.8,
          life: 0.42,
          shape: 'spark',
          glow: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: 10, maxRadius: 88, color: secondary, life: 0.24 });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(620 + p * 380, 1480, 0.09, 'sawtooth', 0.042);
          soundEngine.noise(0.05, 0.04, 1800);
        },
      };
    }

    case 'glacial-rift':
    case 'crystal-resonance': {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + p * 1.4;
        const spd = 110 + Math.random() * 120;
        particles.push({
          x: bossX + ox * 0.5,
          y: bossY + oy * 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary,
          size: 4.4,
          life: 0.48,
          shape: 'diamond',
          glow: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: 12, maxRadius: 78, color: accent, life: 0.26 });
      return {
        particles,
        shockwaves,
        playSfx: () => soundEngine.tone(880 + (Math.floor(p * 8) % 4) * 140, 1760, 0.12, 'triangle', 0.046),
      };
    }

    case 'time-fracture':
    case 'mirror-phantom':
    case 'rift-portal': {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 - p * 4;
        const r = bossRadius * (1.2 - p * 0.4);
        particles.push({
          x: bossX + Math.cos(ang) * r,
          y: bossY + Math.sin(ang) * r,
          vx: -Math.cos(ang) * 95 - Math.sin(ang) * 75,
          vy: -Math.sin(ang) * 95 + Math.cos(ang) * 75,
          color: i % 2 === 0 ? accent : secondary,
          size: 4,
          life: 0.45,
          shape: 'plus',
          glow: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: bossRadius * 1.6, maxRadius: 12, color: accent, life: 0.24 });
      return {
        particles,
        shockwaves,
        playSfx: () => soundEngine.tone(740, 290 + p * 300, 0.12, 'sine', 0.048),
      };
    }

    case 'valkyrie-barrage':
    case 'comet-tail':
    case 'phoenix-rebirth': {
      for (let i = 0; i < 14; i++) {
        const spread = (Math.random() - 0.5) * 2.2;
        const spd = 140 + Math.random() * 140;
        particles.push({
          x: bossX + ox * 0.6,
          y: bossY + oy * 0.4,
          vx: Math.sin(spread) * spd,
          vy: -Math.cos(spread) * spd * 0.8 + 40,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary,
          size: 4.5,
          life: 0.46,
          shape: 'shard',
          glow: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: 10, maxRadius: 84, color: accent, life: 0.22 });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.tone(480, 210, 0.12, 'sawtooth', 0.044);
          soundEngine.noise(0.06, 0.04, 1100);
        },
      };
    }

    case 'bio-assault':
    case 'web-matrix':
    case 'depth-crusher': {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + p * 1.9;
        const spd = 100 + Math.random() * 125;
        particles.push({
          x: bossX + ox * 0.4,
          y: bossY + oy * 0.4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 2 === 0 ? accent : secondary,
          size: 4.3,
          life: 0.46,
          shape: 'square',
          glow: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: 10, maxRadius: 76, color: secondary, life: 0.24 });
      return {
        particles,
        shockwaves,
        playSfx: () => soundEngine.tone(240 + p * 180, 120, 0.13, 'triangle', 0.05),
      };
    }

    case 'siege-citadel':
    case 'forge-overclock':
    case 'warden-lock': {
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 135 + Math.random() * 165;
        particles.push({
          x: bossX + ox,
          y: bossY + oy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary,
          size: 4.6,
          life: 0.48,
          shape: 'shard',
          hotCore: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: 12, maxRadius: 92, color: accent, life: 0.25 });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          soundEngine.noise(0.08, 0.055, 650);
          soundEngine.tone(180, 75, 0.14, 'square', 0.048);
        },
      };
    }

    case 'orbital-pulsar':
    case 'gemini-twins':
    case 'virus-corruption':
    case 'omega-genesis': {
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + p * 3.2;
        const spd = 130 + Math.random() * 140;
        particles.push({
          x: bossX + ox * 0.35,
          y: bossY + oy * 0.35,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary,
          size: 4.5,
          life: 0.5,
          shape: sig === 'virus-corruption' ? 'square' : 'plus',
          glow: true,
          hotCore: true,
        });
      }
      shockwaves.push({ x: bossX, y: bossY, radius: 10, maxRadius: 96, color: p > 0.5 ? secondary : accent, life: 0.26 });
      return {
        particles,
        shockwaves,
        playSfx: () => {
          const note = 440 + ((Math.floor(p * 14) % 5) * 110);
          soundEngine.tone(note, note * 1.25, 0.13, 'triangle', 0.05);
          soundEngine.noise(0.05, 0.038, 1400);
        },
      };
    }
  }
}

export function spawnBossDeathDetonationFx(
  signature: BossSpec['signature'] | undefined,
  bossX: number,
  bossY: number,
  accent: string,
  secondary: string
): {
  particles: BossDeathParticleDesc[];
  shockwaves: BossDeathShockwaveDesc[];
  edgeRipples: BossDeathEdgeRippleDesc[];
  popupText: string;
  popupColor: string;
  playSfx: () => void;
} {
  const sig = signature ?? 'vortex-ring';
  const profile = getBossDeathProfile(sig);
  const particles: BossDeathParticleDesc[] = [];
  const shockwaves: BossDeathShockwaveDesc[] = [
    { x: bossX, y: bossY, radius: 16, maxRadius: 345, color: accent, life: 0.54 },
    { x: bossX, y: bossY, radius: 10, maxRadius: 240, color: '#FFFFFF', life: 0.44 },
  ];
  const edgeRipples: BossDeathEdgeRippleDesc[] = [
    { edge: 'top', normPos: 0.5, color: accent },
    { edge: 'bottom', normPos: 0.5, color: accent },
    { edge: 'left', normPos: 0.5, color: secondary },
    { edge: 'right', normPos: 0.5, color: secondary },
  ];

  // Tailored particle bursts & extra shockwaves per boss
  const count = sig === 'soul-shatter' ? 68 : 48;
  for (let i = 0; i < count; i++) {
    const baseAng = (i / count) * Math.PI * 2;
    let vx = Math.cos(baseAng) * (140 + Math.random() * 210);
    let vy = Math.sin(baseAng) * (140 + Math.random() * 210);
    let color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary;
    let shape: BossDeathParticleDesc['shape'] = 'shard';
    let size = 4 + Math.random() * 3.5;

    if (sig === 'cryo-shatter') {
      shape = 'diamond';
      size = 5 + Math.random() * 3;
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#67E8F9' : '#BAE6FD';
    } else if (sig === 'prism-cross') {
      color = RAINBOW_FLAME_COLORS[i % RAINBOW_FLAME_COLORS.length];
      shape = 'diamond';
    } else if (sig === 'glitch-grid') {
      shape = 'square';
      vx = (i % 2 === 0 ? 1 : -1) * (180 + Math.random() * 240);
      vy = (Math.random() - 0.5) * 140;
      color = i % 3 === 0 ? '#FFFFFF' : '#4ADE80';
    } else if (sig === 'magma-cluster') {
      const fAng = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.35;
      const spd = 160 + Math.random() * 230;
      vx = Math.cos(fAng) * spd;
      vy = Math.sin(fAng) * spd;
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FB923C' : '#FEF08A';
    } else if (sig === 'siege-mortar') {
      // Heavy vertical bunker buster plume + side shrapnel
      if (i % 3 !== 0) {
        vx = (Math.random() - 0.5) * 110;
        vy = (i % 2 === 0 ? -1 : 1) * (180 + Math.random() * 220);
      }
      color = i % 2 === 0 ? '#F97316' : '#EF4444';
    } else if (sig === 'phantom-scythe') {
      const diag = i % 2 === 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
      const sgn = i % 4 < 2 ? 1 : -1;
      const spd = 180 + Math.random() * 220;
      vx = Math.cos(diag) * sgn * spd + (Math.random() - 0.5) * 45;
      vy = Math.sin(diag) * sgn * spd + (Math.random() - 0.5) * 45;
      color = i % 3 === 0 ? '#CBD5E1' : '#F43F5E';
    } else if (sig === 'tesla-ricochet') {
      shape = 'spark';
      color = i % 2 === 0 ? '#38E8FF' : '#FACC15';
    } else if (sig === 'astral-labyrinth') {
      const diag = ((i % 4) * Math.PI) / 2 + Math.PI / 4;
      const spd = 175 + Math.random() * 215;
      vx = Math.cos(diag) * spd + (Math.random() - 0.5) * 50;
      vy = Math.sin(diag) * spd + (Math.random() - 0.5) * 50;
      shape = 'diamond';
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#38E8FF' : '#F472B6';
    } else if (sig === 'reactor-overmind') {
      if (i % 2 === 0) {
        vx = (i % 4 === 0 ? 1 : -1) * (220 + Math.random() * 240);
        vy = (Math.random() - 0.5) * 75;
      }
      shape = i % 3 === 0 ? 'square' : 'shard';
      color = i % 3 === 0 ? '#FEF08A' : i % 2 === 0 ? '#EF4444' : '#FACC15';
    } else if (sig === 'sandstorm-obelisk') {
      shape = i % 3 === 0 ? 'diamond' : 'spark';
      vx += (i % 2 === 0 ? 1 : -1) * 95;
      color = i % 5 === 0 ? '#38E8FF' : i % 2 === 0 ? '#FACC15' : '#FB923C';
    } else if (sig === 'zero-paradox') {
      shape = i % 2 === 0 ? 'plus' : 'diamond';
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#38E8FF' : '#C084FC';
    } else if (sig === 'soul-shatter' || sig === 'omega-genesis') {
      shape = i % 2 === 0 ? 'plus' : 'diamond';
      color = i % 3 === 0 ? '#FACC15' : i % 2 === 0 ? '#38E8FF' : '#EC4899';
    } else if (sig === 'plasma-tempest' || sig === 'magnet-storm') {
      shape = 'spark';
      color = i % 2 === 0 ? accent : secondary;
    } else if (sig === 'glacial-rift' || sig === 'crystal-resonance') {
      shape = 'diamond';
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary;
    } else if (sig === 'virus-corruption') {
      shape = 'square';
      vx = (i % 2 === 0 ? 1 : -1) * (190 + Math.random() * 220);
      vy = (Math.random() - 0.5) * 150;
      color = i % 2 === 0 ? '#10B981' : '#F43F5E';
    } else if (sig === 'siege-citadel' || sig === 'forge-overclock') {
      shape = i % 2 === 0 ? 'shard' : 'square';
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary;
    } else {
      shape = i % 2 === 0 ? 'diamond' : 'shard';
      color = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? accent : secondary;
    }

    particles.push({
      x: bossX,
      y: bossY,
      vx,
      vy,
      color,
      size,
      life: 0.72 + Math.random() * 0.3,
      shape,
      drag: 0.96,
      glow: true,
      hotCore:
        sig === 'corona-flare' ||
        sig === 'magma-cluster' ||
        sig === 'starforge-turret' ||
        sig === 'reactor-overmind' ||
        sig === 'zero-paradox' ||
        sig === 'soul-shatter',
      shrink: true,
    });
  }

  if (sig === 'soul-shatter' || sig === 'zero-paradox') {
    shockwaves.push({
      x: bossX,
      y: bossY,
      radius: 22,
      maxRadius: sig === 'zero-paradox' ? 390 : 430,
      color: sig === 'zero-paradox' ? '#C084FC' : '#FACC15',
      life: 0.65,
    });
  } else if (
    sig === 'vortex-ring' ||
    sig === 'singularity-pull' ||
    sig === 'eclipse-spiral' ||
    sig === 'astral-labyrinth' ||
    sig === 'reactor-overmind'
  ) {
    shockwaves.push({
      x: bossX,
      y: bossY,
      radius: 14,
      maxRadius: 295,
      color: secondary,
      life: 0.58,
    });
  }

  const playSfx = () => {
    soundEngine.playBossDefeat();
    soundEngine.noise(0.32, 0.095, 950);
    switch (sig) {
      case 'cryo-shatter':
        soundEngine.tone(1760, 2640, 0.18, 'triangle', 0.055);
        soundEngine.tone(1320, 1980, 0.22, 'sine', 0.045, 0.06);
        break;
      case 'chrono-blink':
        soundEngine.tone(1240, 310, 0.35, 'sawtooth', 0.055);
        break;
      case 'tesla-ricochet':
        soundEngine.tone(1580, 180, 0.28, 'sawtooth', 0.06);
        soundEngine.tone(920, 140, 0.24, 'square', 0.04, 0.08);
        break;
      case 'prism-cross':
      case 'astral-labyrinth':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
          soundEngine.tone(f, f * 1.04, 0.22, 'triangle', 0.04, idx * 0.045);
        });
        break;
      case 'reactor-overmind':
        soundEngine.tone(220, 48, 0.42, 'sawtooth', 0.065);
        soundEngine.tone(440, 96, 0.3, 'square', 0.04, 0.05);
        break;
      case 'sandstorm-obelisk':
        soundEngine.tone(392, 196, 0.36, 'triangle', 0.055);
        soundEngine.tone(587.33, 293.66, 0.32, 'sine', 0.042, 0.06);
        break;
      case 'zero-paradox':
        soundEngine.tone(960, 42, 0.5, 'sine', 0.07);
        soundEngine.tone(180, 1140, 0.34, 'triangle', 0.045, 0.08);
        break;
      case 'singularity-pull':
        soundEngine.tone(320, 34, 0.48, 'sine', 0.075);
        break;
      case 'starforge-turret':
        soundEngine.tone(1100, 320, 0.26, 'square', 0.055);
        break;
      case 'soul-shatter':
        [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, idx) => {
          soundEngine.tone(f, f * 1.02, 0.28, 'triangle', 0.05, idx * 0.05);
        });
        break;
      default:
        soundEngine.tone(240, 52, 0.35, 'sawtooth', 0.055);
        break;
    }
  };

  return {
    particles,
    shockwaves,
    edgeRipples,
    popupText: profile.bannerText,
    popupColor: profile.primaryColor,
    playSfx,
  };
}

export function renderBossDeathPreExplosion(
  ctx: CanvasRenderingContext2D,
  opts: {
    signature?: BossSpec['signature'];
    x: number;
    y: number;
    radius: number;
    prog: number; // 0 -> 1 across pre-explosion phase
    nowSec: number;
    accent: string;
    secondary: string;
    matrix: string[];
    palette: Record<string, string>;
    pxSize?: number;
    drawMatrix: DrawBossMatrixFn;
  }
) {
  const sig = opts.signature ?? 'vortex-ring';
  const { x, y, radius, prog, nowSec, accent, secondary, matrix, palette, drawMatrix } = opts;
  const px = opts.pxSize ?? 3.25;
  const strobeWhite = Math.floor(nowSec * 28) % 2 === 0;
  const lateCompress = prog > 0.84 ? Math.max(0.18, 1 - ((prog - 0.84) / 0.16) * 0.82) : 1;
  const jitter = (prog > 0.7 ? 9 : 4.5) * (0.6 + prog * 0.6);
  const jx = (Math.random() - 0.5) * jitter;
  const jy = (Math.random() - 0.5) * jitter;

  switch (sig) {
    // #01 VOID LEVIATHAN — Whirlpool spin-suck with shrinking spiral accretion rings
    case 'vortex-ring': {
      const spin = prog * prog * 11;
      const suckScale = Math.max(0.22, 1 - prog * 0.68);
      ctx.save();
      for (let arm = 0; arm < 4; arm++) {
        ctx.strokeStyle = arm % 2 === 0 ? accent : secondary;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        for (let step = 0; step <= 20; step++) {
          const t = step / 20;
          const r = (1 - t) * (radius * 2.1 * (1 - prog * 0.45));
          const a = spin * 0.7 + (arm / 4) * Math.PI * 2 + t * 2.8;
          const vx = x + Math.cos(a) * r;
          const vy = y + Math.sin(a) * r;
          if (step === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      }
      ctx.restore();
      drawMatrix(ctx, strobeWhite && prog > 0.5, jx, jy, spin, suckScale, suckScale, 1);
      break;
    }

    // #02 SOLAR SERAPH — Ascends into a blazing halo with unfurling solar light wings
    case 'corona-flare': {
      const liftY = -prog * 18;
      ctx.save();
      ctx.translate(x, y + liftY);
      const wingSpan = radius * (1.2 + prog * 1.4);
      ctx.globalAlpha = 0.45 + prog * 0.45;
      for (let s = -1; s <= 1; s += 2) {
        for (let f = 0; f < 3; f++) {
          ctx.fillStyle = f === 0 ? '#FFFFFF' : f === 1 ? accent : secondary;
          ctx.beginPath();
          ctx.moveTo(s * 12, -4 + f * 6);
          ctx.lineTo(s * (wingSpan - f * 12), -24 + f * 14 - prog * 14);
          ctx.lineTo(s * (wingSpan * 0.68), 8 + f * 10);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -radius * 0.55, 16 + prog * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawMatrix(ctx, prog > 0.65 || strobeWhite, jx * 0.6, liftY + jy * 0.6, 0, lateCompress, lateCompress, 1);
      break;
    }

    // #03 CRYO MONARCH — Encased in expanding crystalline ice prism + spiderweb frost cracks
    case 'cryo-shatter': {
      const hullShake = Math.sin(nowSec * 55) * (2 + prog * 4);
      drawMatrix(ctx, false, hullShake, 0, 0, lateCompress, lateCompress, 1);
      ctx.save();
      ctx.translate(x, y);
      const iceR = radius * (1.1 + prog * 0.35) * lateCompress;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
      ctx.strokeStyle = strobeWhite ? '#FFFFFF' : '#67E8F9';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const px0 = Math.cos(a) * iceR;
        const py0 = Math.sin(a) * iceR;
        if (i === 0) ctx.moveTo(px0, py0);
        else ctx.lineTo(px0, py0);
      }
      ctx.fill();
      ctx.stroke();
      // Spiderweb frost fracture lines
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      for (let c = 0; c < 6; c++) {
        const a = (c / 6) * Math.PI * 2 + 0.25;
        const reach = iceR * Math.min(1, prog * 1.4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * reach * 0.55 + Math.sin(c * 4) * 5, Math.sin(a) * reach * 0.55);
        ctx.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #04 CHRONO WEAVER — Splits into 3 out-of-phase time echoes inside a spinning clock dial
    case 'chrono-blink': {
      const spread = Math.sin(prog * Math.PI) * 34;
      drawMatrix(ctx, false, -spread, Math.sin(nowSec * 12) * 5, -0.1, 0.92, 0.92, 0.42);
      drawMatrix(ctx, false, spread, -Math.sin(nowSec * 12) * 5, 0.1, 0.92, 0.92, 0.42);
      drawMatrix(ctx, strobeWhite, jx * 0.5, jy * 0.5, 0, lateCompress, lateCompress, 0.95);

      ctx.save();
      ctx.translate(x, y);
      const clockR = radius * 1.45;
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, clockR, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2;
        ctx.strokeStyle = t % 3 === 0 ? '#FDE047' : '#38E8FF';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (clockR - 7), Math.sin(a) * (clockR - 7));
        ctx.lineTo(Math.cos(a) * clockR, Math.sin(a) * clockR);
        ctx.stroke();
      }
      // Rapidly rewinding hands
      const handAng = -prog * Math.PI * 8;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(handAng) * (clockR * 0.85), Math.sin(handAng) * (clockR * 0.85));
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(handAng * 0.25) * (clockR * 0.55), Math.sin(handAng * 0.25) * (clockR * 0.55));
      ctx.stroke();
      ctx.restore();
      break;
    }

    // #05 IRON JUGGERNAUT — Armor plates blow off left/right while twin furnaces erupt
    case 'siege-mortar': {
      const ejectDist = prog * 54;
      drawMatrix(ctx, strobeWhite && Math.random() < 0.35, jx, jy, Math.sin(nowSec * 22) * 0.05, lateCompress, lateCompress, 1);
      ctx.save();
      // Flying blown-off armor slabs
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.translate(x + side * (22 + ejectDist), y - prog * 18);
        ctx.rotate(side * prog * 2.4);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.fillRect(-10, -14, 20, 28);
        ctx.strokeRect(-10, -14, 20, 28);
        ctx.restore();

        // Diagonal furnace flame vents
        ctx.strokeStyle = side < 0 ? '#F97316' : '#EF4444';
        ctx.lineWidth = 6 + prog * 5;
        ctx.beginPath();
        ctx.moveTo(x + side * 8, y - 6);
        ctx.lineTo(x + side * (24 + prog * 36), y - (24 + prog * 36));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #06 NEBULA HYDRA — Three serpent necks whip wildly & ignite sequentially
    case 'hydra-stream': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx, jy, Math.sin(nowSec * 16) * 0.08, lateCompress, lateCompress, 1);
      ctx.save();
      const heads = [-1, 0, 1];
      for (let hi = 0; hi < heads.length; hi++) {
        const hDir = heads[hi];
        const whip = Math.sin(nowSec * 20 + hi * 2.1) * 18;
        const neckLen = radius * (1.2 + prog * 0.7);
        const hx = x + hDir * 24 + whip;
        const hy = y - neckLen * 0.65 + Math.cos(nowSec * 15 + hi) * 14;
        ctx.strokeStyle = hi === 1 ? '#A3E635' : '#4ADE80';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + hDir * 10, y);
        ctx.quadraticCurveTo(x + hDir * 20 - whip * 0.5, y - neckLen * 0.3, hx, hy);
        ctx.stroke();

        ctx.fillStyle = prog > (hi + 1) * 0.28 ? '#FFFFFF' : '#A3E635';
        ctx.beginPath();
        ctx.arc(hx, hy, 6 + (prog > (hi + 1) * 0.28 ? 4 : 0), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // #07 PHANTOM REAPER — Crimson X-scythe cleaves boss into two sliding halves
    case 'phantom-scythe': {
      const cleaveProg = Math.max(0, (prog - 0.45) / 0.55);
      const slide = cleaveProg * 28;
      if (cleaveProg <= 0) {
        drawMatrix(ctx, strobeWhite, jx * 0.6, jy * 0.6, 0, 1, 1, 1);
      } else {
        // Left & right cleaved sprite halves sliding apart diagonally
        const cols = matrix[0]?.length ?? 16;
        const midCol = Math.floor(cols / 2);
        const rows = matrix.length;
        const hw = (cols * px) / 2;
        const hh = (rows * px) / 2;
        const step = Math.ceil(px);
        for (let half = 0; half < 2; half++) {
          const dir = half === 0 ? -1 : 1;
          ctx.save();
          ctx.translate(x + dir * slide, y + dir * slide * 0.45);
          ctx.rotate(dir * cleaveProg * 0.24);
          ctx.globalAlpha = Math.max(0.25, 1 - cleaveProg * 0.6);
          for (let r = 0; r < rows; r++) {
            for (let c = half === 0 ? 0 : midCol; c < (half === 0 ? midCol : cols); c++) {
              const ch = matrix[r][c];
              if (ch === '.') continue;
              ctx.fillStyle = strobeWhite ? '#FFFFFF' : palette[ch] ?? '#FFFFFF';
              ctx.fillRect(Math.round(-hw + c * px), Math.round(-hh + r * px), step, step);
            }
          }
          ctx.restore();
        }
      }
      // Sweeping crimson slash crescent
      ctx.save();
      ctx.translate(x, y);
      const slashLen = radius * (1.4 + prog * 1.4);
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-slashLen, -slashLen * 0.65);
      ctx.lineTo(slashLen, slashLen * 0.65);
      ctx.stroke();
      if (prog > 0.35) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-slashLen * 0.85, slashLen * 0.65);
        ctx.lineTo(slashLen * 0.85, -slashLen * 0.65);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #08 TESLA ARCHON — High-voltage jagged lightning arcs crackling outward
    case 'tesla-ricochet': {
      drawMatrix(ctx, Math.random() < 0.45, jx * 1.2, jy * 1.2, 0, lateCompress, lateCompress, 1);
      ctx.save();
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2 + nowSec * 5;
        const reach = radius * (1.4 + prog * 1.5);
        ctx.strokeStyle = b % 2 === 0 ? '#38E8FF' : '#FACC15';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let seg = 1; seg <= 4; seg++) {
          const frac = seg / 4;
          const perp = (Math.random() - 0.5) * 26;
          ctx.lineTo(
            x + Math.cos(ang) * reach * frac - Math.sin(ang) * perp,
            y + Math.sin(ang) * reach * frac + Math.cos(ang) * perp
          );
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #09 VENOM MATRIARCH — Swelling bio-hive sac bulging & pulsing before rupture
    case 'swarm-hatch': {
      const swell = 1 + Math.sin(prog * Math.PI * 5) * 0.14 + prog * 0.24;
      drawMatrix(ctx, strobeWhite && prog > 0.72, jx * 0.5, jy * 0.5, 0, swell * lateCompress, swell * lateCompress, 1);
      ctx.save();
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + nowSec * 3;
        const r = radius * (0.7 + Math.sin(nowSec * 9 + i) * 0.25);
        ctx.fillStyle = i % 2 === 0 ? '#A3E635' : '#D946EF';
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 5 + prog * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // #10 PRISM OVERLORD — RGB chromatic split ghosts + rotating 7-ray rainbow refraction
    case 'prism-cross': {
      const rgbShift = 4 + prog * 24;
      drawMatrix(ctx, false, -rgbShift, 0, -prog * 0.2, lateCompress, lateCompress, 0.45);
      drawMatrix(ctx, false, rgbShift, 0, prog * 0.2, lateCompress, lateCompress, 0.45);
      drawMatrix(ctx, strobeWhite, jx * 0.4, jy * 0.4, 0, lateCompress, lateCompress, 0.95);
      ctx.save();
      ctx.translate(x, y);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + prog * 2.2;
        ctx.strokeStyle = RAINBOW_FLAME_COLORS[i % RAINBOW_FLAME_COLORS.length];
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (radius * (1.2 + prog * 1.4)), Math.sin(a) * (radius * (1.2 + prog * 1.4)));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #11 OBSIDIAN COLOSSUS — 6 hexagonal bastion shields slam inward to crush the hull
    case 'bastion-orbs': {
      const crush = Math.max(0.28, 1 - prog * 0.65);
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.5, jy * 0.5, 0, crush, crush, 1);
      const orbitR = radius * (1.65 - prog * 1.1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + prog * 2.1;
        drawPolygonOutline(
          ctx,
          x + Math.cos(a) * orbitR,
          y + Math.sin(a) * orbitR,
          6,
          12,
          a,
          i % 2 === 0 ? '#C084FC' : '#94A3B8',
          2.5
        );
      }
      break;
    }

    // #12 MAGMA BEHEMOTH — Molten hull glow & dripping lava streams
    case 'magma-cluster': {
      drawMatrix(ctx, Math.random() < 0.35 + prog * 0.4, jx, jy, 0, lateCompress, lateCompress, 1);
      ctx.save();
      for (let d = 0; d < 7; d++) {
        const dx = x + ((d - 3) / 3) * (radius * 0.9);
        const dropLen = 14 + ((prog * 90 + d * 17) % 52);
        ctx.strokeStyle = d % 2 === 0 ? '#FB923C' : '#FEF08A';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(dx, y + 6);
        ctx.lineTo(dx, y + 6 + dropLen);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #13 BINARY SENTINEL — Horizontal CRT scanline row tearing & digital hex corruption
    case 'glitch-grid': {
      drawMatrixSlice(
        ctx,
        matrix,
        palette,
        px,
        x,
        y,
        (rowIdx) => {
          const tear = Math.sin(nowSec * 42 + rowIdx * 1.9) > 0.25 ? (rowIdx % 2 === 0 ? 1 : -1) * (8 + prog * 28) : 0;
          return {
            dx: tear,
            dy: 0,
            colorOverride: Math.random() < prog * 0.45 ? (rowIdx % 2 === 0 ? '#4ADE80' : '#FFFFFF') : undefined,
          };
        },
        false,
        1
      );
      ctx.save();
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const bw = radius * (1.2 + Math.random() * 1.4);
        const bh = 6 + Math.random() * 10;
        ctx.strokeRect(
          x - bw * 0.5 + (Math.random() - 0.5) * 20,
          y + (Math.random() - 0.5) * radius * 1.5,
          bw,
          bh
        );
      }
      ctx.restore();
      break;
    }

    // #14 AETHER VALKYRIE — High-speed barrel roll spiral + Mach V-cone shockwaves
    case 'valkyrie-dive': {
      const spinRoll = Math.cos(prog * Math.PI * 10);
      const tilt = prog * Math.PI * 2.5;
      drawMatrix(ctx, strobeWhite && prog > 0.65, jx * 0.5, jy * 0.5, tilt, Math.max(0.18, Math.abs(spinRoll)) * lateCompress, lateCompress, 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 1.35);
      ctx.lineTo(-radius * 1.4, radius * 1.1);
      ctx.moveTo(0, -radius * 1.35);
      ctx.lineTo(radius * 1.4, radius * 1.1);
      ctx.stroke();
      ctx.restore();
      break;
    }

    // #15 GRAVITON TITAN — Compresses into pitch-black event horizon orb with accretion ring
    case 'singularity-pull': {
      const pinch = Math.max(0.1, 1 - prog * 0.9);
      drawMatrix(ctx, false, jx * 0.3, jy * 0.3, prog * 5, pinch, pinch, Math.max(0.25, 1 - prog * 0.6));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(nowSec * 3.5);
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1.7 - prog * 0.9), radius * (0.45 - prog * 0.2), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#03030A';
      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8 + prog * 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    // #16 BLOOD ECLIPSE — Crimson moon slides across blazing solar corona disc
    case 'eclipse-spiral': {
      ctx.save();
      ctx.translate(x, y);
      const sunR = radius * (1.05 + prog * 0.3);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, sunR, 0, Math.PI * 2);
      ctx.fill();
      const moonOffX = (1 - Math.min(1, prog * 1.15)) * (sunR * 1.4);
      ctx.fillStyle = '#0B040A';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(moonOffX, 0, sunR * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawMatrix(ctx, strobeWhite && prog > 0.75, jx * 0.4, jy * 0.4, prog * 0.5, lateCompress, lateCompress, 0.9);
      break;
    }

    // #17 QUANTUM SPHINX — Counter-rotating golden pyramid runes constricting inward
    case 'paradox-cage': {
      drawMatrix(ctx, strobeWhite && prog > 0.65, jx * 0.5, jy * 0.5, 0, lateCompress, lateCompress, 1);
      const cageR = radius * (1.75 - prog * 0.85);
      drawPolygonOutline(ctx, x, y, 3, cageR, prog * 3.2, '#FDE047', 2.6);
      drawPolygonOutline(ctx, x, y, 3, cageR * 0.92, -prog * 3.2 + Math.PI, '#38E8FF', 2.2);
      drawPolygonOutline(ctx, x, y, 4, cageR * 0.72, prog * 4.5, '#FFFFFF', 1.8);
      break;
    }

    // #18 STARFORGE TITAN — Twin orbital forge hammers strike the glowing white-hot hull
    case 'starforge-turret': {
      const hammerBeat = Math.abs(Math.sin(prog * Math.PI * 4));
      const anvilFlash = hammerBeat > 0.86;
      drawMatrix(ctx, anvilFlash || strobeWhite, jx * 0.7, jy * 0.7, 0, lateCompress, lateCompress, 1);
      ctx.save();
      ctx.translate(x, y);
      for (let side = -1; side <= 1; side += 2) {
        const swing = side * (1 - hammerBeat) * 32;
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.fillRect(side * 10 + swing - 7, -26, 14, 22);
        ctx.strokeRect(side * 10 + swing - 7, -26, 14, 22);
      }
      if (anvilFlash) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    // #21 ASTRAL HYDRA-X — Concentric labyrinth walls rotate & refract diagonal prism beams off 4 mirror nodes
    case 'astral-labyrinth': {
      const splitShift = 3 + prog * 14;
      drawMatrix(ctx, false, -splitShift, -splitShift * 0.35, 0, lateCompress, lateCompress, 0.38);
      drawMatrix(ctx, false, splitShift, splitShift * 0.35, 0, lateCompress, lateCompress, 0.38);
      drawMatrix(ctx, strobeWhite && prog > 0.62, jx * 0.5, jy * 0.5, Math.sin(prog * 9) * 0.08, lateCompress, lateCompress, 1);
      ctx.save();
      ctx.translate(x, y);
      // Rotating nested octagon/square maze cages
      for (let tier = 0; tier < 3; tier++) {
        const cageR = radius * (1.85 - tier * 0.36 - prog * 0.45);
        const rot = (tier % 2 === 0 ? 1 : -1) * prog * Math.PI * (1.4 + tier * 0.5);
        drawPolygonOutline(
          ctx,
          0,
          0,
          4,
          Math.max(12, cageR),
          rot + Math.PI / 4,
          tier % 2 === 0 ? '#38E8FF' : '#F472B6',
          2.4
        );
      }
      // 4 Mirror Pillar diamonds bouncing laser rays diagonally
      const mirrorR = radius * (1.45 - prog * 0.5);
      for (let m = 0; m < 4; m++) {
        const a = (m / 4) * Math.PI * 2 + Math.PI / 4 + prog * 1.2;
        const mx = Math.cos(a) * mirrorR;
        const my = Math.sin(a) * mirrorR;
        ctx.strokeStyle = m % 2 === 0 ? '#38E8FF' : '#F472B6';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx + Math.cos(a + 0.8) * 32, my + Math.sin(a + 0.8) * 32);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(mx, my - 7);
        ctx.lineTo(mx + 6, my);
        ctx.lineTo(mx, my + 7);
        ctx.lineTo(mx - 6, my);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // #22 NEMESIS CORE — Shield tethers snap while pressurized horizontal plasma vents burst outward
    case 'reactor-overmind': {
      const throb = 1 + Math.sin(prog * Math.PI * 10) * 0.09;
      drawMatrix(ctx, strobeWhite || prog > 0.76, jx * 1.1, jy * 1.1, 0, throb * lateCompress, throb * lateCompress, 1);
      ctx.save();
      // 3 orbital shield tether nodes snapping outward as containment fails
      for (let n = 0; n < 3; n++) {
        const a = (n / 3) * Math.PI * 2 + prog * 2.4;
        const dist = radius * (1.35 + (prog > 0.5 ? (prog - 0.5) * 1.1 : 0));
        const nx = x + Math.cos(a) * dist;
        const ny = y + Math.sin(a) * dist;
        if (prog < 0.78) {
          ctx.strokeStyle = strobeWhite ? '#FACC15' : '#EF4444';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        drawPolygonOutline(ctx, nx, ny, 6, 9, a, '#EF4444', 2.2);
      }
      // Venting horizontal plasma sweep beams from left/right reactors
      ctx.translate(x, y);
      const ventLen = radius * (1.2 + prog * 2.1);
      const ventH = 4 + prog * 7;
      for (const dir of [-1, 1]) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.fillRect(dir > 0 ? 10 : -10 - ventLen, -ventH * 0.5, ventLen, ventH);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(dir > 0 ? 10 : -10 - ventLen * 0.85, -ventH * 0.2, ventLen * 0.85, ventH * 0.4);
      }
      ctx.restore();
      break;
    }

    // #23 SOLAR PHARAOH — Closing twin Obelisk Gates crush inward while sandstorm erodes hull rows
    case 'sandstorm-obelisk': {
      drawMatrixSlice(
        ctx,
        matrix,
        palette,
        px,
        x,
        y,
        (rowIdx, rows) => {
          const dissolve = Math.max(0, prog - (rowIdx / rows) * 0.55);
          const windDir = rowIdx % 2 === 0 ? 1 : -1;
          return {
            dx: windDir * dissolve * 42 + jx * 0.4,
            dy: -dissolve * 14,
            colorOverride: dissolve > 0.35 ? (rowIdx % 3 === 0 ? '#FEF08A' : '#FACC15') : undefined,
          };
        },
        strobeWhite && prog > 0.75,
        Math.max(0.25, 1 - prog * 0.45)
      );
      ctx.save();
      // Closing twin golden obelisk gates + radiant pyramid seal
      const gateSep = radius * (1.85 - prog * 1.15);
      for (const side of [-1, 1]) {
        const gx = x + side * gateSep;
        ctx.fillStyle = 'rgba(120, 53, 15, 0.78)';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(gx, y - 34);
        ctx.lineTo(gx + 11, y - 16);
        ctx.lineTo(gx + 14, y + 28);
        ctx.lineTo(gx - 14, y + 28);
        ctx.lineTo(gx - 11, y - 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38E8FF';
        ctx.beginPath();
        ctx.arc(gx, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawPolygonOutline(ctx, x, y, 3, radius * (1.2 + prog * 0.5), -Math.PI / 2, '#FB923C', 2.2);
      ctx.restore();
      break;
    }

    // #24 ZERO SINGULARITY — Dual White-Hole & Black-Hole polarity wells spiral & collide at core
    case 'zero-paradox': {
      const pz = Math.max(0.14, (1 - prog * 0.86) * (1 + Math.sin(prog * Math.PI * 8) * 0.14));
      drawMatrix(ctx, prog > 0.85, jx * 0.4, jy * 0.4, prog * 5, pz, pz, Math.max(0.28, 1 - prog * 0.55));
      ctx.save();
      ctx.translate(x, y);
      const orbitDist = radius * (1.85 * (1 - prog * 0.88));
      const orbitAng = prog * Math.PI * 4.5;
      // White-Hole Repulsor vs Black-Hole Attractor spiraling inward
      for (let w = 0; w < 2; w++) {
        const a = orbitAng + w * Math.PI;
        const wx = Math.cos(a) * orbitDist;
        const wy = Math.sin(a) * orbitDist;
        const isWhite = w === 0;
        ctx.strokeStyle = isWhite ? '#38E8FF' : '#C084FC';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(wx, wy, 15 + Math.sin(nowSec * 10 + w) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isWhite ? '#FFFFFF' : '#05020F';
        ctx.beginPath();
        ctx.arc(wx, wy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isWhite ? '#38E8FF' : '#EC4899';
        ctx.stroke();
      }
      // Tilted paradox event horizon rings
      ctx.rotate(-nowSec * 4.5);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1.7 - prog * 0.7), radius * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(Math.PI * 0.5);
      ctx.strokeStyle = '#38E8FF';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1.5 - prog * 0.6), radius * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    // #19 CYBER KRAKEN — 6 bioluminescent tentacles lash outward + sonar depth rings
    case 'kraken-lash': {
      ctx.save();
      for (let t = 0; t < 6; t++) {
        const baseA = (t / 6) * Math.PI * 2 + prog * 1.4;
        ctx.strokeStyle = t % 2 === 0 ? '#2DD4BF' : '#EC4899';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let seg = 1; seg <= 4; seg++) {
          const dist = (seg / 4) * radius * (1.4 + prog * 0.8);
          const wave = Math.sin(nowSec * 16 + t * 1.5 + seg * 1.2) * 14;
          ctx.lineTo(
            x + Math.cos(baseA) * dist - Math.sin(baseA) * wave,
            y + Math.sin(baseA) * dist + Math.cos(baseA) * wave
          );
        }
        ctx.stroke();
      }
      ctx.restore();
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.7, jy * 0.7, Math.sin(nowSec * 14) * 0.12, lateCompress, lateCompress, 1);
      break;
    }

    case 'plasma-tempest': {
      drawMatrix(ctx, strobeWhite && prog > 0.45, jx * 1.1, jy * 1.1, 0, lateCompress, lateCompress, 1);
      ctx.save();
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2 + nowSec * 6;
        const r = radius * (1.2 + prog * 1.3);
        ctx.strokeStyle = b % 2 === 0 ? '#38BDF8' : '#FACC15';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * r * 0.55 + (Math.random() - 0.5) * 18, y + Math.sin(a) * r * 0.55);
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'glacial-rift': {
      drawMatrix(ctx, strobeWhite && prog > 0.65, jx * 0.5, jy * 0.5, 0, lateCompress, lateCompress, 1);
      for (let c = 0; c < 6; c++) {
        const a = (c / 6) * Math.PI * 2 + prog * 1.8;
        drawPolygonOutline(ctx, x + Math.cos(a) * (radius * (1.1 + prog * 0.6)), y + Math.sin(a) * (radius * (1.1 + prog * 0.6)), 4, 12, a, c % 2 === 0 ? '#67E8F9' : '#FFFFFF', 2);
      }
      break;
    }

    case 'time-fracture': {
      drawMatrix(ctx, strobeWhite && prog > 0.55, jx * 0.4, jy * 0.4, -prog * 0.25, lateCompress, lateCompress, 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FDE047';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-nowSec * 9) * radius * 1.25, Math.sin(-nowSec * 9) * radius * 1.25);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'valkyrie-barrage': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.8, jy * 0.8, Math.sin(nowSec * 18) * 0.14, lateCompress, lateCompress, 1);
      ctx.save();
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 2.5;
      for (let w = 1; w <= 3; w++) {
        ctx.beginPath();
        ctx.arc(x, y, radius * (0.8 + w * 0.35), Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'bio-assault': {
      const throb = 1 + Math.sin(prog * Math.PI * 6) * 0.14 + prog * 0.22;
      drawMatrix(ctx, strobeWhite && prog > 0.72, jx * 0.5, jy * 0.5, 0, throb * lateCompress, throb * lateCompress, 1);
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + nowSec * 3.5;
        ctx.fillStyle = i % 2 === 0 ? '#84CC16' : '#C026D3';
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * radius * 1.1, y + Math.sin(a) * radius * 1.1, 6 + prog * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'mirror-phantom': {
      const split = 6 + prog * 36;
      drawMatrix(ctx, false, -split, 0, 0, lateCompress, lateCompress, 0.45);
      drawMatrix(ctx, false, split, 0, 0, lateCompress, lateCompress, 0.45);
      drawMatrix(ctx, strobeWhite, jx * 0.4, jy * 0.4, 0, lateCompress, lateCompress, 1);
      break;
    }

    case 'siege-citadel': {
      drawMatrix(ctx, strobeWhite && prog > 0.5, jx, jy, 0, 1 + prog * 0.1, 1 - prog * 0.12, 1);
      for (let i = -1; i <= 1; i += 2) {
        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + i * 18, y);
        ctx.lineTo(x + i * (36 + prog * 28), y - 24 - prog * 28);
        ctx.stroke();
      }
      break;
    }

    case 'comet-tail': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.7, jy * 0.7, prog * 0.8, lateCompress, lateCompress, 1);
      for (let i = 0; i < 5; i++) {
        const a = nowSec * 5 + (i / 5) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#FB923C' : '#38E8FF';
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * radius * 1.25, y + Math.sin(a) * radius * 1.25, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'orbital-pulsar': {
      const shrink = Math.max(0.32, 1 - prog * 0.62);
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.4, jy * 0.4, prog * 1.2, shrink, shrink, 1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + prog * 4;
        const r = radius * (1.7 - prog * 1.1);
        drawPolygonOutline(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 5, 10, a, i % 2 === 0 ? '#818CF8' : '#FACC15', 2.2);
      }
      break;
    }

    case 'virus-corruption': {
      drawMatrixSlice(ctx, matrix, palette, px, x, y, (r) => ({
        dx: ((r % 2 === 0 ? 1 : -1) * Math.sin(nowSec * 36 + r) * (5 + prog * 22)),
        dy: 0,
        colorOverride: Math.random() < prog * 0.4 ? (r % 2 === 0 ? '#10B981' : '#F43F5E') : undefined,
      }), strobeWhite, 1);
      break;
    }

    case 'gemini-twins': {
      const sep = prog * 28;
      drawMatrix(ctx, strobeWhite, -sep, 0, -prog * 0.2, lateCompress, lateCompress, 0.8);
      drawMatrix(ctx, strobeWhite, sep, 0, prog * 0.2, lateCompress, lateCompress, 0.8);
      break;
    }

    case 'depth-crusher': {
      const sq = Math.max(0.35, 1 - prog * 0.55);
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.5, jy * 0.5, 0, sq, 1 + prog * 0.25, 1);
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius * (1.8 - prog * 1.1), 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'forge-overclock': {
      drawMatrix(ctx, strobeWhite && prog > 0.55, jx, jy, 0, lateCompress, lateCompress, 1);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + nowSec * 4;
        ctx.fillStyle = i % 2 === 0 ? '#F59E0B' : '#FFFFFF';
        ctx.fillRect(x + Math.cos(a) * radius * 1.2 - 3, y + Math.sin(a) * radius * 1.2 - 3, 6, 6);
      }
      break;
    }

    case 'web-matrix': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.6, jy * 0.6, 0, lateCompress, lateCompress, 1);
      ctx.save();
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * radius * (1.3 + prog * 0.8), y + Math.sin(a) * radius * (1.3 + prog * 0.8));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'magnet-storm': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.8, jy * 0.8, Math.sin(nowSec * 20) * 0.08, lateCompress, lateCompress, 1);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x - 24, y, radius * 0.9, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.strokeStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(x + 24, y, radius * 0.9, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      break;
    }

    case 'phoenix-rebirth': {
      drawMatrix(ctx, strobeWhite && prog > 0.65, jx * 0.5, jy * 0.5, 0, 1 + prog * 0.25, lateCompress, 1);
      for (let side of [-1, 1]) {
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + side * radius * 1.1, y - 35 - prog * 28, x + side * radius * 1.7, y + 10);
        ctx.stroke();
      }
      break;
    }

    case 'warden-lock': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.7, jy * 0.7, 0, lateCompress, lateCompress, 1);
      const box = radius * (1.5 - prog * 0.75);
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - box, y - box, box * 2, box * 2);
      break;
    }

    case 'crystal-resonance': {
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.4, jy * 0.4, prog * 0.4, lateCompress, lateCompress, 1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + prog * 2.5;
        drawPolygonOutline(ctx, x + Math.cos(a) * radius * 1.2, y + Math.sin(a) * radius * 1.2, 3, 13, a, i % 2 === 0 ? '#A5F3FC' : '#F472B6', 2.2);
      }
      break;
    }

    case 'rift-portal': {
      const spin = prog * 2.4;
      drawMatrix(ctx, strobeWhite && prog > 0.6, jx * 0.5, jy * 0.5, spin, lateCompress, lateCompress, 1);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius * (1.4 - prog * 0.6), 0, Math.PI * 1.6);
      ctx.stroke();
      break;
    }

    case 'omega-genesis': {
      drawMatrix(ctx, strobeWhite && prog > 0.68, jx, jy, Math.sin(nowSec * 22) * 0.08, lateCompress, lateCompress, 1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + prog * 4;
        const dist = radius * (1.85 - prog * 0.9);
        drawPolygonOutline(ctx, x + Math.cos(a) * dist, y + Math.sin(a) * dist, 6, 12, a, i % 2 === 0 ? '#FACC15' : '#38E8FF', 2.5);
      }
      break;
    }

    // #20 OMEGA SOULBREAKER — 4 Soul Pillars converge toward cracking full-spectrum Pixel Heart core
    case 'soul-shatter':
    default: {
      drawMatrix(ctx, strobeWhite && prog > 0.75, jx, jy, Math.sin(nowSec * 24) * 0.06, lateCompress, lateCompress, 1);
      ctx.save();
      const pillarDist = radius * (2.2 * (1 - prog * 0.85));
      for (let pIdx = 0; pIdx < 4; pIdx++) {
        const a = (pIdx / 4) * Math.PI * 2 + prog * 3.8;
        const px0 = x + Math.cos(a) * pillarDist;
        const py0 = y + Math.sin(a) * pillarDist;
        ctx.strokeStyle = pIdx % 2 === 0 ? '#38E8FF' : '#EC4899';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(px0, py0);
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(px0, py0, 6 + prog * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glowing pixel-heart emblem pulsing at center
      const hs = 6 + prog * 14;
      ctx.fillStyle = strobeWhite ? '#FFFFFF' : '#38E8FF';
      ctx.beginPath();
      ctx.arc(x - hs * 0.45, y - hs * 0.2, hs * 0.55, 0, Math.PI * 2);
      ctx.arc(x + hs * 0.45, y - hs * 0.2, hs * 0.55, 0, Math.PI * 2);
      ctx.moveTo(x - hs * 0.95, y);
      ctx.lineTo(x + hs * 0.95, y);
      ctx.lineTo(x, y + hs * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
  }
}

export function renderBossDeathExplosion(
  ctx: CanvasRenderingContext2D,
  opts: {
    signature?: BossSpec['signature'];
    x: number;
    y: number;
    radius: number;
    boomProg: number; // 0 -> 1 across explosion phase
    nowSec: number;
    accent: string;
    secondary: string;
    arenaWidth: number;
    arenaHeight: number;
  }
) {
  const sig = opts.signature ?? 'vortex-ring';
  const { x, y, boomProg, accent, secondary, arenaWidth, arenaHeight } = opts;
  const fade = Math.max(0, 1 - boomProg);

  // Subtle base screen flash scaled to each boss's vibe
  ctx.save();
  ctx.globalAlpha =
    fade *
    (sig === 'soul-shatter' || sig === 'zero-paradox'
      ? 0.54
      : sig === 'singularity-pull'
        ? 0.25
        : 0.42);
  ctx.fillStyle =
    sig === 'glitch-grid'
      ? '#4ADE80'
      : sig === 'eclipse-spiral' || sig === 'reactor-overmind'
        ? '#FCA5A5'
        : sig === 'sandstorm-obelisk'
          ? '#FEF08A'
          : sig === 'zero-paradox'
            ? '#E9D5FF'
            : '#FFFFFF';
  ctx.fillRect(0, 0, arenaWidth, arenaHeight);

  // Core radial gradient
  const maxR = 24 + boomProg * (sig === 'soul-shatter' ? 320 : 250);
  const coreGrad = ctx.createRadialGradient(x, y, 4, x, y, maxR);
  coreGrad.addColorStop(0, '#FFFFFF');
  coreGrad.addColorStop(0.32, accent);
  coreGrad.addColorStop(0.7, secondary);
  coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = fade * 0.85;
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(x, y, maxR, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y);
  ctx.globalAlpha = fade;

  switch (sig) {
    case 'vortex-ring': {
      // Twin counter-rotating abyssal spiral ribbons
      for (let dir = -1; dir <= 1; dir += 2) {
        ctx.strokeStyle = dir < 0 ? accent : secondary;
        ctx.lineWidth = 4 * fade;
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const t = i / 28;
          const r = 12 + t * (40 + boomProg * 210);
          const a = dir * (boomProg * 4 + t * 5.2);
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.stroke();
      }
      break;
    }

    case 'corona-flare': {
      // 8-ray radiant solar cross flare
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + boomProg * 0.4;
        const rayLen = (i % 2 === 0 ? 290 : 190) * (0.25 + boomProg * 0.85);
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#FACC15';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a + 0.08) * 8, Math.sin(a + 0.08) * 8);
        ctx.lineTo(Math.cos(a) * rayLen, Math.sin(a) * rayLen);
        ctx.lineTo(Math.cos(a - 0.08) * 8, Math.sin(a - 0.08) * 8);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'cryo-shatter': {
      // 6-point snowflake + flying diamond ice crystals
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const len = 36 + boomProg * 195;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
        // Flying ice diamond at tip
        ctx.save();
        ctx.translate(Math.cos(a) * len, Math.sin(a) * len);
        ctx.rotate(a);
        ctx.fillStyle = '#67E8F9';
        ctx.fillRect(-6, -6, 12, 12);
        ctx.restore();
      }
      break;
    }

    case 'chrono-blink': {
      // Expanding broken clockface dials
      const r = 30 + boomProg * 210;
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2 - boomProg * 1.4;
        ctx.strokeStyle = t % 3 === 0 ? '#FDE047' : '#38E8FF';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14));
        ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
        ctx.stroke();
      }
      break;
    }

    case 'siege-mortar': {
      // Twin vertical bunker-buster flame pillars
      const colH = 60 + boomProg * 320;
      const colW = (1 - boomProg * 0.45) * 44;
      ctx.fillStyle = '#F97316';
      ctx.fillRect(-colW * 0.5, -colH, colW, colH * 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-colW * 0.25, -colH * 0.9, colW * 0.5, colH * 1.8);
      break;
    }

    case 'hydra-stream': {
      // 3 diverging toxic serpentine rings
      for (let h = -1; h <= 1; h++) {
        ctx.strokeStyle = h === 0 ? '#A3E635' : '#4ADE80';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(h * (20 + boomProg * 85), -boomProg * 35, 18 + boomProg * 145, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'phantom-scythe': {
      // Colossal crimson X-slash afterimage across arena
      const reach = 90 + boomProg * 260;
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 10 * fade;
      ctx.beginPath();
      ctx.moveTo(-reach, -reach * 0.72);
      ctx.lineTo(reach, reach * 0.72);
      ctx.moveTo(-reach, reach * 0.72);
      ctx.lineTo(reach, -reach * 0.72);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5 * fade;
      ctx.stroke();
      break;
    }

    case 'tesla-ricochet': {
      // 12-branch EMP lightning star web
      for (let b = 0; b < 12; b++) {
        const a = (b / 12) * Math.PI * 2;
        const reach = 35 + boomProg * 250;
        ctx.strokeStyle = b % 2 === 0 ? '#38E8FF' : '#FACC15';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let s = 1; s <= 4; s++) {
          const frac = s / 4;
          const j = Math.sin(b * 7 + s * 5 + boomProg * 20) * 16;
          ctx.lineTo(
            Math.cos(a) * reach * frac - Math.sin(a) * j,
            Math.sin(a) * reach * frac + Math.cos(a) * j
          );
        }
        ctx.stroke();
      }
      break;
    }

    case 'swarm-hatch': {
      // Swarm of 18 outward-buzzing bio-spores
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + Math.sin(boomProg * 9 + i) * 0.25;
        const r = 24 + boomProg * (140 + (i % 3) * 45);
        ctx.fillStyle = i % 2 === 0 ? '#A3E635' : '#D946EF';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 5 * fade + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'prism-cross': {
      // 7-beam rainbow spectrum blast
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + boomProg * 0.65;
        ctx.strokeStyle = RAINBOW_FLAME_COLORS[i % RAINBOW_FLAME_COLORS.length];
        ctx.lineWidth = 6 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (45 + boomProg * 270), Math.sin(a) * (45 + boomProg * 270));
        ctx.stroke();
      }
      break;
    }

    case 'bastion-orbs': {
      // 6 spinning ejected hexagon shield plates
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const dist = 25 + boomProg * 210;
        drawPolygonOutline(
          ctx,
          Math.cos(a) * dist,
          Math.sin(a) * dist,
          6,
          16,
          a + boomProg * 5,
          i % 2 === 0 ? '#C084FC' : '#94A3B8',
          3
        );
      }
      break;
    }

    case 'magma-cluster': {
      // Volcanic parabolic meteor shower arcs
      for (let i = 0; i < 12; i++) {
        const spread = (i - 5.5) * 28;
        const mx = spread * boomProg * 1.4;
        const my = -boomProg * 190 + boomProg * boomProg * 260 + (i % 3) * 18;
        ctx.fillStyle = i % 2 === 0 ? '#FB923C' : '#FEF08A';
        ctx.beginPath();
        ctx.arc(mx, my, 6 * fade + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'glitch-grid': {
      // Terminal green horizontal scanline matrix purge
      for (let row = -8; row <= 8; row++) {
        const w = (1 - Math.abs(row) / 10) * (90 + boomProg * 260);
        const shift = ((row % 2 === 0 ? 1 : -1) * boomProg * 65);
        ctx.fillStyle = row % 3 === 0 ? '#FFFFFF' : '#4ADE80';
        ctx.fillRect(-w * 0.5 + shift, row * 12, w, 4);
      }
      break;
    }

    case 'valkyrie-dive': {
      // Twin sonic Mach-ring V-shockwaves
      for (let r = 0; r < 3; r++) {
        ctx.strokeStyle = r === 0 ? '#FFFFFF' : '#38E8FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 28 + boomProg * (220 - r * 42), 14 + boomProg * (110 - r * 20), -0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'singularity-pull': {
      // Violet-pink Hawking radiation donut around pitch-black core
      const ringR = 26 + boomProg * 215;
      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 10 * fade;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 4 * fade;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#020208';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, 22 * fade), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'eclipse-spiral': {
      // Opposing golden sun & crimson moon crescent halves flying apart
      const sep = boomProg * 140;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-sep, 0, 48 * (0.6 + boomProg * 0.5), Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(sep, 0, 48 * (0.6 + boomProg * 0.5), -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();
      break;
    }

    case 'paradox-cage': {
      // Shattered golden pyramid triangles flying outward
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const d = 24 + boomProg * 210;
        drawPolygonOutline(
          ctx,
          Math.cos(a) * d,
          Math.sin(a) * d,
          3,
          18,
          a + boomProg * 4,
          i % 2 === 0 ? '#FDE047' : '#38E8FF',
          2.6
        );
      }
      break;
    }

    case 'starforge-turret': {
      // Cascading golden forge spark fountain
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const d = 30 + boomProg * 230;
        ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#FFFFFF';
        ctx.fillRect(Math.cos(a) * d - 3, Math.sin(a) * d - 3 + boomProg * 45, 6, 6);
      }
      break;
    }

    case 'kraken-lash': {
      // Abyssal dark ink ring surrounded by glowing teal suction bubbles
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 24 + boomProg * 205, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + boomProg * 1.8;
        const d = 32 + boomProg * 165;
        ctx.strokeStyle = i % 2 === 0 ? '#2DD4BF' : '#EC4899';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 7 * fade + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'astral-labyrinth': {
      // 6-way refracted cyan/magenta prism laser rays + spinning shattered mirror diamonds
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6 + boomProg * 0.5;
        const rayLen = 45 + boomProg * 265;
        ctx.strokeStyle = i % 2 === 0 ? '#38E8FF' : '#F472B6';
        ctx.lineWidth = 4.5 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * rayLen, Math.sin(a) * rayLen);
        ctx.stroke();
      }
      for (let d = 0; d < 8; d++) {
        const a = (d / 8) * Math.PI * 2 - boomProg * 0.8;
        const dist = 28 + boomProg * 195;
        drawPolygonOutline(
          ctx,
          Math.cos(a) * dist,
          Math.sin(a) * dist,
          4,
          14 * fade + 4,
          a + boomProg * 4,
          d % 2 === 0 ? '#FFFFFF' : '#38E8FF',
          2.4
        );
      }
      break;
    }

    case 'reactor-overmind': {
      // Twin horizontal Overmind plasma sweep lanes + red-gold reactor shock ring
      const sweepW = 80 + boomProg * 340;
      const sweepH = 26 * fade + 3;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-sweepW, -sweepH * 0.5, sweepW * 2, sweepH);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-sweepW * 0.9, -sweepH * 0.2, sweepW * 1.8, sweepH * 0.4);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4.5 * fade;
      ctx.beginPath();
      ctx.arc(0, 0, 28 + boomProg * 235, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'sandstorm-obelisk': {
      // Shattering golden solar pyramid + spiraling east/west desert dune gusts
      drawPolygonOutline(ctx, 0, 0, 3, 42 + boomProg * 230, -Math.PI / 2, '#FACC15', 4.5 * fade + 1);
      drawPolygonOutline(ctx, 0, 0, 3, 28 + boomProg * 170, Math.PI / 2, '#FB923C', 3 * fade + 1);
      for (let i = 0; i < 12; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const sx = dir * (25 + boomProg * 240);
        const sy = ((i - 5.5) * 24) * (0.4 + boomProg * 0.7);
        ctx.strokeStyle = i % 3 === 0 ? '#38E8FF' : '#FACC15';
        ctx.lineWidth = 3 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(sx - dir * 32, sy);
        ctx.lineTo(sx + dir * 32, sy);
        ctx.stroke();
      }
      break;
    }

    case 'zero-paradox': {
      // Dual White-Hole / Black-Hole reality inversion rings + 4-way paradox fracture cross
      const ringR = 24 + boomProg * 265;
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 8 * fade;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 4 * fade;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + boomProg * 0.35;
        const len = 55 + boomProg * 280;
        ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : '#EC4899';
        ctx.lineWidth = 5 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.fillStyle = '#05020F';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, 24 * fade), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'plasma-tempest':
    case 'magnet-storm': {
      for (let b = 0; b < 10; b++) {
        const a = (b / 10) * Math.PI * 2;
        const len = 35 + boomProg * 240;
        ctx.strokeStyle = b % 2 === 0 ? accent : secondary;
        ctx.lineWidth = 3 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len * 0.5 + Math.sin(b * 4) * 14, Math.sin(a) * len * 0.5);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      break;
    }

    case 'glacial-rift':
    case 'crystal-resonance': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + boomProg * 0.4;
        const d = 28 + boomProg * 215;
        drawPolygonOutline(ctx, Math.cos(a) * d, Math.sin(a) * d, 4, 16 * fade + 4, a, i % 2 === 0 ? accent : secondary, 2.5);
      }
      break;
    }

    case 'time-fracture':
    case 'mirror-phantom':
    case 'rift-portal': {
      const r = 24 + boomProg * 235;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5 * fade + 1;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 - boomProg * 1.2;
        ctx.strokeStyle = secondary;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
        ctx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15);
        ctx.stroke();
      }
      break;
    }

    case 'valkyrie-barrage':
    case 'comet-tail':
    case 'phoenix-rebirth': {
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 === 0 ? accent : secondary;
        ctx.lineWidth = 4 * fade + 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26 + boomProg * (240 - i * 35), 14 + boomProg * (110 - i * 16), i * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'bio-assault':
    case 'web-matrix':
    case 'depth-crusher': {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const d = 24 + boomProg * 210;
        drawPolygonOutline(ctx, Math.cos(a) * d, Math.sin(a) * d, 6, 12 * fade + 3, a + boomProg * 3, i % 2 === 0 ? accent : secondary, 2.5);
      }
      break;
    }

    case 'siege-citadel':
    case 'forge-overclock':
    case 'warden-lock':
    case 'virus-corruption':
    case 'orbital-pulsar':
    case 'gemini-twins': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + boomProg * 0.3;
        const len = 45 + boomProg * 255;
        ctx.strokeStyle = i % 2 === 0 ? accent : secondary;
        ctx.lineWidth = 5 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      drawPolygonOutline(ctx, 0, 0, 6, 30 + boomProg * 190, boomProg * 1.5, accent, 3.5 * fade + 1);
      break;
    }

    case 'omega-genesis':
    case 'soul-shatter':
    default: {
      // Colossal expanding Soul-Heart Supernova + rainbow 8-ray pillars
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + boomProg * 0.5;
        const rayLen = 60 + boomProg * 310;
        ctx.strokeStyle = i % 2 === 0 ? '#38E8FF' : '#EC4899';
        ctx.lineWidth = 5 * fade + 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * rayLen, Math.sin(a) * rayLen);
        ctx.stroke();
      }
      const hs = 18 + boomProg * 145;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-hs * 0.42, -hs * 0.18, hs * 0.48, Math.PI, 0);
      ctx.arc(hs * 0.42, -hs * 0.18, hs * 0.48, Math.PI, 0);
      ctx.lineTo(0, hs * 0.95);
      ctx.closePath();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
