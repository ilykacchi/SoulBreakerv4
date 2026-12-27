export const DEMO_MODE = false;
export const DEMO_STARTER_SHIP_ID = 'VANGUARD' as const;
export const DEMO_STARTER_MODE = 'sector-run' as const;

if (typeof CanvasRenderingContext2D !== 'undefined' && !(CanvasRenderingContext2D.prototype as any).__safeArcPatched) {
  const origArc = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function (
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    anticlockwise?: boolean
  ) {
    origArc.call(this, x, y, Number.isFinite(radius) ? Math.max(0, radius) : 0, startAngle, endAngle, anticlockwise);
  };
  (CanvasRenderingContext2D.prototype as any).__safeArcPatched = true;
}

import {
  createSeededRng,
  DifficultyMode,
  GameModeId,
  getCustomizedSkin,
  getShipMasteryInfo,
  getSkinById,
  getSubWeaponById,
  getUtcDateKey,
  HubUpgrades,
  RAINBOW_FLAME_COLORS,
  RunProgressMeta,
  SkinCustomization,
  SkinId,
  SubWeaponId,
} from './hubState';
import {
  BOSS_ROSTER,
  BossSpec,
  ENEMY_VARIANTS,
  EnemyAnimStyle,
  EnemySkinFx,
  EnemyVariantSpec,
  getEnemyPoolForWave,
  getStageBossTuning,
  pickRandomizedBossForWave,
  StageBossTuning,
} from './enemyCatalog';
import {
  BossPartBlueprint,
  BossPartShape,
  getBossPartLoadout,
  renderBossBrokenScar,
  renderIntegratedBossPart,
  renderSeveredBossPart,
  SeveredPartDebris,
} from './bossParts';
import {
  renderBossLairBackdrop,
  renderDynamicBiomeBackdrop,
} from './bossLairs';
import {
  computeBossDominanceTarget,
  computeWaveProgress,
  lerpCssColor,
  lerpHexColor,
  stepBossDominance,
} from './bossTransition';
import {
  EdgeRipple,
  getCompanionAppearance,
  OUTER_PAD,
  OuterBeam,
  OuterCompanion,
  OuterCompanionWeaponKind,
  OuterParticle,
  renderInnerFourthWallBeams,
  renderOuterFourthWall,
  WallEdge,
} from './fourthWallBossFx';
import {
  CustomTrailParticle,
  getCustomizedSkinFx,
  getResolvedTrailFx,
  renderCustomTrailParticle,
  renderSkinDeathSequence,
  renderSkinFlame,
  renderSkinMuzzleFlash,
  renderSkinStructuralRig,
  renderStylizedPixelMatrix,
  spawnCustomTrailParticles,
} from './skinFx';
import {
  getBossDeathProfile,
  renderBossDeathExplosion,
  renderBossDeathPreExplosion,
  spawnBossDeathDetonationFx,
  spawnBossDeathTickFx,
} from './bossDeathFx';
import { triggerHaptic } from './inputManager';
import { soundEngine } from './soundEngine';

export const ARENA_SIZE = 600;
export const ARENA_WIDTH = ARENA_SIZE;
export const ARENA_HEIGHT = ARENA_SIZE;

export type RoguePerkId =
  | 'piercing-bolts'
  | 'wingman-drones'
  | 'chain-arc'
  | 'ricochet-bolts'
  | 'vampire-hull'
  | 'graze-magnet'
  // Wave 1 additional starters
  | 'split-muzzle'
  | 'swift-thrusters'
  | 'scrap-scavenger'
  | 'focus-lens'
  // Wave 2 unlocks
  | 'ember-rounds'
  | 'cryo-tips'
  | 'dash-spikes'
  | 'kinetic-armor'
  | 'combo-battery'
  // Wave 3 unlocks
  | 'seeker-micro'
  | 'parry-siphon'
  | 'asteroid-miner'
  | 'twin-stinger'
  | 'graze-overcharge'
  // Wave 4 unlocks
  | 'shrapnel-burst'
  | 'steady-aim'
  | 'overdrive-extender'
  | 'wall-turret-buster'
  | 'emergency-pulse'
  // Wave 5 unlocks
  | 'pulse-ring'
  | 'dash-reload'
  | 'credit-shield'
  | 'boss-slayer'
  | 'frost-dash'
  // Wave 6 unlocks
  | 'nova-echo'
  | 'orbital-shield-bit'
  | 'flak-cannon'
  | 'emp-crits'
  | 'laser-absorber'
  // Wave 7 unlocks
  | 'momentum-fire'
  | 'volatile-pickups'
  | 'executioner'
  | 'phantom-cloak'
  // Wave 8 unlocks
  | 'twin-arc-dash'
  | 'acid-splash'
  | 'hyper-regen-nova'
  | 'counter-barrage'
  // Wave 9 unlocks
  | 'blade-drone'
  | 'time-dilation'
  | 'stagger-master'
  | 'bloodlust-tempo'
  // Wave 10 unlocks
  | 'gravity-well-shot'
  | 'heavy-caliber'
  | 'mirror-decoy'
  | 'siphon-parry'
  // Wave 11-14 pinnacle unlocks
  | 'phoenix-spark'
  | 'prism-splitter'
  | 'quantum-echo'
  | 'radiant-aura'
  | 'zenith-harmony';

export type RoguePerkCategory = 'OFFENSE' | 'DEFENSE' | 'MOBILITY' | 'UTILITY';

export interface RoguePerkSpec {
  id: RoguePerkId;
  name: string;
  tag: string;
  desc: string;
  color: string;
  unlockWave: number;
  category: RoguePerkCategory;
}

export const ROGUE_PERKS: RoguePerkSpec[] = [
  // === WAVE 1 POOL (10 STARTER ABILITIES) ===
  {
    id: 'piercing-bolts',
    name: 'PHASE BOLTS',
    tag: 'PIERCE',
    desc: 'Shots pierce 1 extra enemy (at 65% bolt damage) with +10% bolt speed.',
    color: '#38E8FF',
    unlockWave: 1,
    category: 'OFFENSE',
  },
  {
    id: 'wingman-drones',
    name: 'WINGMAN PODS',
    tag: 'DRONES',
    desc: 'Twin flanking mini-pods fire synced bursts every 2nd volley.',
    color: '#4ADE80',
    unlockWave: 1,
    category: 'OFFENSE',
  },
  {
    id: 'chain-arc',
    name: 'TESLA COILS',
    tag: 'ARC',
    desc: 'Every 3rd hit arcs lightning into a nearby enemy for 0.65 dmg.',
    color: '#FACC15',
    unlockWave: 1,
    category: 'OFFENSE',
  },
  {
    id: 'ricochet-bolts',
    name: 'BORDER BOUNCE',
    tag: 'RICOCHET',
    desc: 'Player shots ricochet once off arena walls at 75% damage.',
    color: '#EC4899',
    unlockWave: 1,
    category: 'OFFENSE',
  },
  {
    id: 'vampire-hull',
    name: 'SOUL SIPHON',
    tag: 'SIPHON',
    desc: 'Restore +1/2 Heart for every 14 enemies destroyed.',
    color: '#38E8FF',
    unlockWave: 1,
    category: 'DEFENSE',
  },
  {
    id: 'graze-magnet',
    name: 'GRAZE CORE',
    tag: 'MAGNET',
    desc: '+40% Graze & pickup magnet radius plus +10% fire rate.',
    color: '#A855F7',
    unlockWave: 1,
    category: 'UTILITY',
  },
  {
    id: 'split-muzzle',
    name: 'FORK SHOT',
    tag: 'SPLIT',
    desc: 'Every 4th volley fires 2 angled wing bolts at 45% damage each.',
    color: '#38BDF8',
    unlockWave: 1,
    category: 'OFFENSE',
  },
  {
    id: 'swift-thrusters',
    name: 'AFTERBURNER',
    tag: 'THRUST',
    desc: '+12% flight speed & +15% faster Phase-Dash recharge.',
    color: '#22D3EE',
    unlockWave: 1,
    category: 'MOBILITY',
  },
  {
    id: 'scrap-scavenger',
    name: 'SCRAP MAGNET',
    tag: 'CREDITS',
    desc: '+20% bonus Credits from enemy kills & shattered asteroids.',
    color: '#FACC15',
    unlockWave: 1,
    category: 'UTILITY',
  },
  {
    id: 'focus-lens',
    name: 'FOCUS LENS',
    tag: 'CRIT',
    desc: 'Every 5th shot deals 1.45x critical damage with a spark burst.',
    color: '#F472B6',
    unlockWave: 1,
    category: 'OFFENSE',
  },

  // === WAVE 2 UNLOCKS ===
  {
    id: 'ember-rounds',
    name: 'SOLAR EMBER',
    tag: 'BURN',
    desc: 'Hits ignite foes for 0.6 burn damage over 2.0s (non-stacking).',
    color: '#FB923C',
    unlockWave: 2,
    category: 'OFFENSE',
  },
  {
    id: 'cryo-tips',
    name: 'CRYO ROUNDS',
    tag: 'SLOW',
    desc: 'Hits chill normal enemies, slowing movement by 28% for 1.8s.',
    color: '#67E8F9',
    unlockWave: 2,
    category: 'UTILITY',
  },
  {
    id: 'dash-spikes',
    name: 'PHASE CALTROPS',
    tag: 'DASH',
    desc: 'Dashing drops 3 lingering energy mines behind you (0.85 dmg each).',
    color: '#A78BFA',
    unlockWave: 2,
    category: 'MOBILITY',
  },
  {
    id: 'kinetic-armor',
    name: 'REACTIVE PLATING',
    tag: 'ARMOR',
    desc: 'Taking hull damage grants +0.45s extra invuln & clears nearby shots.',
    color: '#94A3B8',
    unlockWave: 2,
    category: 'DEFENSE',
  },
  {
    id: 'combo-battery',
    name: 'COMBO DYNAMO',
    tag: 'COMBO',
    desc: 'Combo timer lasts +1.4s longer & +10% score when combo is 4x+.',
    color: '#FBBF24',
    unlockWave: 2,
    category: 'UTILITY',
  },

  // === WAVE 3 UNLOCKS ===
  {
    id: 'seeker-micro',
    name: 'MICRO SEEKERS',
    tag: 'HOMING',
    desc: 'Every 6th volley launches 1 mini homing missile (0.9 dmg).',
    color: '#FDE047',
    unlockWave: 3,
    category: 'OFFENSE',
  },
  {
    id: 'parry-siphon',
    name: 'PARRY SIPHON',
    tag: 'PARRY',
    desc: 'Successful Bullet or Laser Parries restore +12% Nova & +8% Dash.',
    color: '#34D399',
    unlockWave: 3,
    category: 'UTILITY',
  },
  {
    id: 'asteroid-miner',
    name: 'CORE DRILL',
    tag: 'MINER',
    desc: '+65% damage vs Asteroids; shattered rocks have 35% chance for +6 CR.',
    color: '#CBD5E1',
    unlockWave: 3,
    category: 'UTILITY',
  },
  {
    id: 'twin-stinger',
    name: 'TAIL STINGER',
    tag: 'REAR',
    desc: 'Every 3rd volley fires a rear downward bolt (0.8 dmg) for flankers.',
    color: '#F97316',
    unlockWave: 3,
    category: 'OFFENSE',
  },
  {
    id: 'graze-overcharge',
    name: 'GRAZE CAPACITOR',
    tag: 'GRAZE',
    desc: 'Every 6 grazes releases a 55px spark & restores +12% Dash charge.',
    color: '#60A5FA',
    unlockWave: 3,
    category: 'MOBILITY',
  },

  // === WAVE 4 UNLOCKS ===
  {
    id: 'shrapnel-burst',
    name: 'SHRAPNEL POP',
    tag: 'BLAST',
    desc: 'Destroyed enemies pop into 3 short-range shrapnel shards (0.55 dmg).',
    color: '#FB7185',
    unlockWave: 4,
    category: 'OFFENSE',
  },
  {
    id: 'steady-aim',
    name: 'GYRO STABILIZER',
    tag: 'RANGE',
    desc: '+14% bolt speed and 12% tighter spread on multi-shot patterns.',
    color: '#2DD4BF',
    unlockWave: 4,
    category: 'OFFENSE',
  },
  {
    id: 'overdrive-extender',
    name: 'OVERDRIVE COIL',
    tag: 'BOOST',
    desc: 'Overdrive lasts +2.0s longer & speeds Dash recharge by +20% while active.',
    color: '#38E8FF',
    unlockWave: 4,
    category: 'UTILITY',
  },
  {
    id: 'wall-turret-buster',
    name: 'BREAKER ROUNDS',
    tag: 'WALL',
    desc: '+35% damage vs Boss Turrets, Boss Hazards, and Outside Companions.',
    color: '#F59E0B',
    unlockWave: 4,
    category: 'OFFENSE',
  },
  {
    id: 'emergency-pulse',
    name: 'SHOCK AEGIS',
    tag: 'AEGIS',
    desc: 'Taking hull damage emits a 135px pulse dealing 1.5 dmg & clearing shots.',
    color: '#818CF8',
    unlockWave: 4,
    category: 'DEFENSE',
  },

  // === WAVE 5 UNLOCKS ===
  {
    id: 'pulse-ring',
    name: 'SONIC PULSE',
    tag: 'PULSE',
    desc: 'Every 3.5s while firing, emits a 78px sonic wave (0.7 dmg to foes).',
    color: '#C084FC',
    unlockWave: 5,
    category: 'OFFENSE',
  },
  {
    id: 'dash-reload',
    name: 'SLIPSTREAM',
    tag: 'RELOAD',
    desc: 'Dashing resets fire cooldown & grants +25% fire rate for 1.2s.',
    color: '#38BDF8',
    unlockWave: 5,
    category: 'MOBILITY',
  },
  {
    id: 'credit-shield',
    name: 'GILDED CONVERTER',
    tag: 'GOLD',
    desc: 'Collecting Credit drops restores +2% Nova & +2% Parry charge.',
    color: '#EAB308',
    unlockWave: 5,
    category: 'UTILITY',
  },
  {
    id: 'boss-slayer',
    name: 'TITAN BANE',
    tag: 'BOSS',
    desc: '+12% weapon damage against Bosses and Elite Gunships.',
    color: '#F43F5E',
    unlockWave: 5,
    category: 'OFFENSE',
  },
  {
    id: 'frost-dash',
    name: 'CRYO WAKE',
    tag: 'CHILL',
    desc: 'Dashing chills enemies within 115px by 35% speed for 2.2s.',
    color: '#BAE6FD',
    unlockWave: 5,
    category: 'MOBILITY',
  },

  // === WAVE 6 UNLOCKS ===
  {
    id: 'nova-echo',
    name: 'NOVA ECHO',
    tag: 'NOVA',
    desc: 'Activating Soul Nova refunds 18% Nova charge & drops an Overdrive orb.',
    color: '#EC4899',
    unlockWave: 6,
    category: 'UTILITY',
  },
  {
    id: 'orbital-shield-bit',
    name: 'AEGIS SATELLITE',
    tag: 'ORBIT',
    desc: 'An orbiting shield bit blocks 1 enemy bullet (6.0s recharge).',
    color: '#38E8FF',
    unlockWave: 6,
    category: 'DEFENSE',
  },
  {
    id: 'flak-cannon',
    name: 'FLAK BURST',
    tag: 'FLAK',
    desc: 'Every 7th volley blasts a 3-pellet close-range flak fan (0.55 dmg each).',
    color: '#FB923C',
    unlockWave: 6,
    category: 'OFFENSE',
  },
  {
    id: 'emp-crits',
    name: 'EMP ROUNDS',
    tag: 'STUN',
    desc: 'Every 8th hit stuns normal foes for 0.45s (2.5s cooldown per target).',
    color: '#FACC15',
    unlockWave: 6,
    category: 'UTILITY',
  },
  {
    id: 'laser-absorber',
    name: 'PRISM CAPACITOR',
    tag: 'PRISM',
    desc: 'Laser Parries deal +35% counter damage and restore +20% Dash charge.',
    color: '#E879F9',
    unlockWave: 6,
    category: 'DEFENSE',
  },

  // === WAVE 7 UNLOCKS ===
  {
    id: 'momentum-fire',
    name: 'KINETIC SURGE',
    tag: 'SPEED',
    desc: 'High-speed flight grants up to +14% bonus fire rate.',
    color: '#22D3EE',
    unlockWave: 7,
    category: 'MOBILITY',
  },
  {
    id: 'volatile-pickups',
    name: 'MAGNET SHOCK',
    tag: 'SHOCK',
    desc: 'Collecting Repair or Overdrive drops fires a 95px spark wave (1.1 dmg).',
    color: '#A3E635',
    unlockWave: 7,
    category: 'UTILITY',
  },
  {
    id: 'executioner',
    name: 'MERCY BREAKER',
    tag: 'EXEC',
    desc: '+18% bonus damage against enemies below 35% HP.',
    color: '#EF4444',
    unlockWave: 7,
    category: 'OFFENSE',
  },
  {
    id: 'phantom-cloak',
    name: 'PHASE VEIL',
    tag: 'PHASE',
    desc: 'Dashing breaks enemy homing-missile tracking lock for 1.4s.',
    color: '#8B5CF6',
    unlockWave: 7,
    category: 'DEFENSE',
  },

  // === WAVE 8 UNLOCKS ===
  {
    id: 'twin-arc-dash',
    name: 'VOLT DASH',
    tag: 'VOLT',
    desc: 'Dashing zaps up to 2 enemies within 130px for 1.1 arc damage.',
    color: '#FDE047',
    unlockWave: 8,
    category: 'MOBILITY',
  },
  {
    id: 'acid-splash',
    name: 'CORROSIVE COAT',
    tag: 'ACID',
    desc: 'Hits corrode targets for 2.5s, making them take +10% extra damage.',
    color: '#4ADE80',
    unlockWave: 8,
    category: 'OFFENSE',
  },
  {
    id: 'hyper-regen-nova',
    name: 'PASSIVE REACTOR',
    tag: 'CHARGE',
    desc: 'Passively generates +1.6% Soul Nova charge per second in combat.',
    color: '#60A5FA',
    unlockWave: 8,
    category: 'UTILITY',
  },
  {
    id: 'counter-barrage',
    name: 'CROSSFIRE LINK',
    tag: 'LINK',
    desc: 'Counter-Bolts vs Outer Companions fly 20% faster & fire 1 bonus bolt.',
    color: '#F472B6',
    unlockWave: 8,
    category: 'OFFENSE',
  },

  // === WAVE 9 UNLOCKS ===
  {
    id: 'blade-drone',
    name: 'RAZOR ORBITAL',
    tag: 'BLADE',
    desc: 'An orbiting cyber-blade slices enemies & asteroids for 0.7 dmg.',
    color: '#10B981',
    unlockWave: 9,
    category: 'OFFENSE',
  },
  {
    id: 'time-dilation',
    name: 'CHRONO GRAZE',
    tag: 'CHRONO',
    desc: 'Grazing slows nearby enemy shots within 90px by 22% (3s cooldown).',
    color: '#818CF8',
    unlockWave: 9,
    category: 'DEFENSE',
  },
  {
    id: 'stagger-master',
    name: 'STAGGER AMP',
    tag: 'STAGGER',
    desc: 'Boss Stagger lasts +1.5s longer and takes +10% extra stagger damage.',
    color: '#FACC15',
    unlockWave: 9,
    category: 'OFFENSE',
  },
  {
    id: 'bloodlust-tempo',
    name: 'ADRENALINE',
    tag: 'TEMPO',
    desc: 'Killing a foe grants +12% fire rate for 1.6s (refreshes on kill).',
    color: '#FB7185',
    unlockWave: 9,
    category: 'MOBILITY',
  },

  // === WAVE 10 UNLOCKS ===
  {
    id: 'gravity-well-shot',
    name: 'MINI SINGULARITY',
    tag: 'GRAV',
    desc: 'Every 10th volley fires a gravity orb pulling normal foes inward (1.4 dmg).',
    color: '#A855F7',
    unlockWave: 10,
    category: 'OFFENSE',
  },
  {
    id: 'heavy-caliber',
    name: 'HEAVY SLUGS',
    tag: 'HEAVY',
    desc: '+16% shot damage & +2px bolt size, at -6% fire rate.',
    color: '#F97316',
    unlockWave: 10,
    category: 'OFFENSE',
  },
  {
    id: 'mirror-decoy',
    name: 'HOLO DECOY',
    tag: 'DECOY',
    desc: 'Dashing leaves a 1.5s holo decoy that intercepts 1 enemy bullet.',
    color: '#38E8FF',
    unlockWave: 10,
    category: 'DEFENSE',
  },
  {
    id: 'siphon-parry',
    name: 'SOUL PARRY',
    tag: 'VAMP',
    desc: 'Every 6th successful Parry restores +1/2 Heart.',
    color: '#2DD4BF',
    unlockWave: 10,
    category: 'DEFENSE',
  },

  // === WAVE 11-14 PINNACLE UNLOCKS ===
  {
    id: 'phoenix-spark',
    name: 'PHOENIX CORE',
    tag: 'REBORN',
    desc: 'Once per run, survive a fatal hit at 1/2 Heart with a mini-Nova blast.',
    color: '#FB923C',
    unlockWave: 11,
    category: 'DEFENSE',
  },
  {
    id: 'prism-splitter',
    name: 'PRISM REFRACT',
    tag: 'PRISM',
    desc: 'Piercing or Counter-Bolts refract 1 mini spark bolt (0.45 dmg) on hit.',
    color: '#EC4899',
    unlockWave: 12,
    category: 'OFFENSE',
  },
  {
    id: 'quantum-echo',
    name: 'ECHO VOLLEY',
    tag: 'ECHO',
    desc: '15% chance on fire to release a delayed ghost bolt (0.65 dmg) 0.12s later.',
    color: '#C084FC',
    unlockWave: 12,
    category: 'OFFENSE',
  },
  {
    id: 'radiant-aura',
    name: 'SOLAR CORONA',
    tag: 'AURA',
    desc: 'Scorches non-boss enemies within 72px of your ship for 0.9 dmg/sec.',
    color: '#FDE047',
    unlockWave: 13,
    category: 'DEFENSE',
  },
  {
    id: 'zenith-harmony',
    name: 'SOUL HARMONY',
    tag: 'ZENITH',
    desc: 'At full Hearts (or Glass Cannon), gain +10% score, fire rate & Dash.',
    color: '#38E8FF',
    unlockWave: 14,
    category: 'UTILITY',
  },
];

export type BiomeId =
  | 'deep-space-nebula'
  | 'crystal-asteroid-belt'
  | 'neon-cyber-grid'
  | 'void-nebula-core';

export interface BiomeSpec {
  id: BiomeId;
  name: string;
  bgColor: string;
  nebulaA: string;
  nebulaB: string;
  railColor: string;
  gridRgb: string;
  craterFill: string;
  craterStroke: string;
  starPrimary: string;
  starSecondary: string;
  borderColor: string;
}

export const BIOME_CYCLE: BiomeSpec[] = [
  {
    id: 'deep-space-nebula',
    name: 'DEEP SPACE NEBULA',
    bgColor: '#06080F',
    nebulaA: 'rgba(14, 116, 144, 0.16)',
    nebulaB: 'rgba(67, 56, 202, 0.14)',
    railColor: 'rgba(28, 56, 88, 0.22)',
    gridRgb: '36, 72, 110',
    craterFill: 'rgba(10, 14, 24, 0.68)',
    craterStroke: 'rgba(28, 52, 82, 0.60)',
    starPrimary: '#A5E1FF',
    starSecondary: '#7887A5',
    borderColor: '#2D82A5',
  },
  {
    id: 'crystal-asteroid-belt',
    name: 'CRYSTAL ASTEROID BELT',
    bgColor: '#060B11',
    nebulaA: 'rgba(13, 148, 136, 0.17)',
    nebulaB: 'rgba(56, 189, 248, 0.12)',
    railColor: 'rgba(20, 184, 166, 0.24)',
    gridRgb: '45, 212, 191',
    craterFill: 'rgba(12, 26, 36, 0.72)',
    craterStroke: 'rgba(45, 212, 191, 0.45)',
    starPrimary: '#99F6E4',
    starSecondary: '#67E8F9',
    borderColor: '#14B8A6',
  },
  {
    id: 'neon-cyber-grid',
    name: 'NEON CYBER GRID',
    bgColor: '#080513',
    nebulaA: 'rgba(192, 38, 211, 0.17)',
    nebulaB: 'rgba(124, 58, 237, 0.15)',
    railColor: 'rgba(217, 70, 239, 0.28)',
    gridRgb: '236, 72, 153',
    craterFill: 'rgba(24, 10, 42, 0.68)',
    craterStroke: 'rgba(217, 70, 239, 0.55)',
    starPrimary: '#F0ABFC',
    starSecondary: '#A855F7',
    borderColor: '#D946EF',
  },
  {
    id: 'void-nebula-core',
    name: 'VOID NEBULA CORE',
    bgColor: '#0D040B',
    nebulaA: 'rgba(225, 29, 72, 0.18)',
    nebulaB: 'rgba(245, 158, 11, 0.14)',
    railColor: 'rgba(244, 63, 94, 0.28)',
    gridRgb: '245, 158, 11',
    craterFill: 'rgba(32, 8, 22, 0.72)',
    craterStroke: 'rgba(244, 63, 94, 0.58)',
    starPrimary: '#FDE68A',
    starSecondary: '#FDA4AF',
    borderColor: '#F59E0B',
  },
];

export interface ArenaHud {
  hull: number;
  maxHull: number;
  rebornsLeft: number;
  rebornsMax: number;
  score: number;
  credits: number;
  sector: number;
  sectorProgress: number;
  combo: number;
  dashCharge: number; // 0..1
  novaCharge: number; // 0..100
  parryCharge: number; // 0..100
  grazeCount: number;
  companionsBroken: number;
  overdriveTimer: number;
  frenzyTimer: number;
  anomalyActive: boolean;
  waveBanner: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossName: string | null;
  bossLairName: string | null;
  bossLairAccent: string | null;
  bossAbility: string | null;
  bossIntro: BossSpec | null;
  bossEnraged: boolean;
  bossTurretsLeft: number;
  bossTurretsTotal: number;
  bossStaggered: boolean;
  activeAbilityLabel: string | null;
  determinationUsed: boolean;
  unlockedVariantsCount: number;
  activePerks: { id: RoguePerkId; tag: string; color: string; name: string; desc: string; unlockWave: number }[];
  perkChoices: RoguePerkSpec[] | null;
  unlockedAbilitiesCount: number;
  totalAbilitiesCount: number;
  frameStress: number;
  mode: GameModeId;
  dailySeedDate: string | null;
  biomeName: string;
  biomeColor: string;
  blitzTimeLeft: number | null;
  blitzEnded: boolean;
  subWeaponId: SubWeaponId;
  subWeaponName: string;
  subWeaponColor: string;
  masteryTier: 0 | 1 | 2 | 3;
  masteryTitle: string;
  masteryColor: string;
  sectorHazardBanner: string | null;
  gameOver: boolean;
  victory: boolean;
  demoComplete: boolean;
  loopCount: number;
  practiceBossId: string | null;
  bossKillCinematic: {
    bossName: string;
    bossTitle: string;
    deathTitle: string;
    progress: number;
    explosionRatio: number;
    accentColor: string;
  } | null;
}

export interface ArenaUpgrades {
  blasterLevel: number;
  fireRateLevel: number;
  thrusterLevel: number;
  hullPlatingLevel: number;
}

interface Star {
  x: number;
  baseX: number;
  y: number;
  size: number;
  speed: number;
  layer: number;
  color: string;
  alpha: number;
}

interface PerspectiveCrater {
  baseX: number;
  y: number;
  sz: number;
}

interface VolumetricCloud {
  x: number;
  y: number;
  radius: number;
  speed: number;
  alpha: number;
  color: string;
}

type BulletKind =
  | 'standard'
  | 'homing'
  | 'boomerang'
  | 'ricochet'
  | 'mine'
  | 'cryo'
  | 'mortar'
  | 'rainbow-trail';

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  color: string;
  w: number;
  h: number;
  dmg: number;
  kind?: BulletKind;
  life?: number;
  bounces?: number;
  age?: number;
  grazed?: boolean;
  piercesLeft?: number;
  piercedTargets?: Set<Enemy>;
  isCounterBolt?: boolean;
  freezeTimer?: number;
  freezeDelay?: number;
  snapOnUnfreeze?: boolean;
  quantumBlink?: boolean;
  isCrit?: boolean;
  isFlak?: boolean;
  isGravOrb?: boolean;
  isMiniSplit?: boolean;
  isRear?: boolean;
  isCaltrop?: boolean;
  splitDone?: boolean;
  chronoSlowed?: boolean;
  mirrored?: boolean;
  portalWarped?: boolean;
}

type BossHazardKind =
  | 'artillery-zone'
  | 'acid-pool'
  | 'lava-geyser'
  | 'black-hole'
  | 'pylon-node'
  | 'egg-sac'
  | 'anvil-turret'
  | 'frost-crystal'
  | 'mirror-pillar'
  | 'shield-tether'
  | 'obelisk-gate'
  | 'polarity-well'
  | 'lightning-rod'
  | 'ice-fissure'
  | 'time-bomb'
  | 'bio-cocoon'
  | 'mirage-decoy'
  | 'bastion-wall'
  | 'orbital-rock'
  | 'corrupt-tile'
  | 'gemini-avatar'
  | 'pressure-wall'
  | 'forge-satellite'
  | 'web-node'
  | 'magnet-coil'
  | 'ember-feather'
  | 'crystal-resonator'
  | 'wormhole-portal';

interface BossHazard {
  id: number;
  kind: BossHazardKind;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  flash: number;
  telegraph: number;
  maxTelegraph: number;
  life: number;
  maxLife: number;
  fireTimer: number;
  color: string;
  vx?: number;
  vy?: number;
  pairId?: number;
  polarity?: number;
  w?: number;
  h?: number;
  angle?: number;
}

interface ArenaLaser {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  color: string;
  telegraphTimer: number;
  activeTimer: number;
  maxActive: number;
  anchorBoss?: boolean;
  angle?: number;
  angularVel?: number;
  length?: number;
  reverseAt?: number;
  reversed?: boolean;
}

export type EnemyKind = 'variant' | 'mini' | 'boss';

export type MiniShardRole =
  | 'brood-mite'
  | 'forge-drone'
  | 'fractal-shard'
  | 'hive-wasp'
  | 'scarab-drone'
  | 'storm-spark'
  | 'bio-hornet'
  | 'web-spider'
  | 'omega-bit';

interface Enemy {
  kind: EnemyKind;
  variant?: EnemyVariantSpec;
  bossSpec?: BossSpec;
  miniRole?: MiniShardRole;
  x: number;
  y: number;
  anchorX: number;
  targetY: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  fireTimer: number;
  abilityTimer: number;
  telegraphTimer: number;
  telegraphX: number;
  phase: number;
  flash: number;
  patternStep: number;
  cloaked: boolean;
  shieldFront: boolean;
  orbitalCount: number;
  animStyle: EnemyAnimStyle;
  matrix: string[];
  palette: Record<string, string>;
  dashState?: 'idle' | 'telegraph' | 'dashing' | 'returning';
  dashTimer?: number;
  dashStartX?: number;
  dashStartY?: number;
  dashTargetX?: number;
  dashTargetY?: number;
  dashChainLeft?: number;
  specialTimer?: number;
  stance?: number;
  gridCol?: number;
  isElite?: boolean;
  sawHitCd?: number;
  burnTimer?: number;
  burnTickCd?: number;
  chillTimer?: number;
  stunTimer?: number;
  stunImmunity?: number;
  acidMarkTimer?: number;
  razorHitCd?: number;
  stageTuning?: StageBossTuning;
  brokenSockets?: { offsetX: number; offsetY: number; mountX: number; mountY: number; color: string }[];
}

interface BossTurret {
  id: number;
  label: string;
  shape: BossPartShape;
  sideSign: number;
  offsetX: number;
  offsetY: number;
  mountX: number;
  mountY: number;
  hitRadius: number;
  breakAtHpRatio: number;
  scale: number;
  x: number;
  y: number;
  aimAngle: number;
  recoil: number;
  hp: number;
  maxHp: number;
  flash: number;
  fireTimer: number;
  color: string;
  weapon: BossPartBlueprint['weapon'];
}

interface AnomalyGate {
  x: number;
  y: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  pulse: number;
}

interface Asteroid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  radius: number;
  hp: number;
  maxHp: number;
  flash: number;
  cracks: number[];
}

interface Pickup {
  x: number;
  y: number;
  vy: number;
  kind: 'credit' | 'repair' | 'overdrive';
  value: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  shape?: 'shard' | 'square' | 'spark' | 'diamond' | 'plus';
  drag?: number;
  glow?: boolean;
  hotCore?: boolean;
  shrink?: boolean;
}

interface DashGhost {
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
}

interface MuzzleFlashFX {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

interface BarrelSparkFX {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

const MINI_MATRICES: Record<MiniShardRole, string[]> = {
  'fractal-shard': [
    '..WW..',
    '.WCCW.',
    'WCSSCW',
    '.SCCW.',
    '..DD..',
  ],
  'brood-mite': [
    'S....S',
    '.SWWS.',
    'SSCCSS',
    '.SDDS.',
    'D....D',
  ],
  'hive-wasp': [
    'W....W',
    'WS..SW',
    '.WCCW.',
    '..SS..',
    '..DD..',
  ],
  'forge-drone': [
    '.DDDD.',
    'DSWWSD',
    'SSCCSS',
    '.SDDS.',
    '..CC..',
  ],
  'scarab-drone': [
    'W....W',
    'WS..SW',
    '.SKKS.',
    '.SDDS.',
    '..DD..',
  ],
  'storm-spark': [
    'C....C',
    '.CWKC.',
    'CCWWCC',
    '.SDDS.',
    '..CC..',
  ],
  'bio-hornet': [
    'K....K',
    'WS..SW',
    '.WKKW.',
    '.SDDS.',
    '..PP..',
  ],
  'web-spider': [
    'P....P',
    '.WKKW.',
    'PSWWSP',
    '.SDDS.',
    'P....P',
  ],
  'omega-bit': [
    '.WWWW.',
    'WCKKCW',
    'CCCCCC',
    '.PWWP.',
    '..YY..',
  ],
};

const CYAN_HEART_MATRIX = [
  '011000110',
  '111101111',
  '111111111',
  '111111111',
  '011111110',
  '001111100',
  '000111000',
  '000010000',
];

function drawAnimatedMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  x: number,
  y: number,
  px: number,
  angle: number,
  flashWhite: boolean,
  palette: Record<string, string>,
  animStyle: EnemyAnimStyle,
  phase: number,
  alpha = 1,
  bank = 0,
  skinFx?: EnemySkinFx,
  nowSec = 0,
  isElite = false
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 14;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);

  let scaleX = 1 - Math.min(0.24, Math.abs(bank) * 0.22);
  let scaleY = 1;
  let rot = angle + bank * 0.35;
  let jx = 0;
  let jy = 0;

  if (animStyle === 'wing-flap') {
    scaleX *= 0.89 + Math.sin(phase * 3.4) * 0.11;
  } else if (animStyle === 'spin-core') {
    rot += phase * 0.65;
  } else if (animStyle === 'hover-bob') {
    rot += Math.sin(phase * 1.35) * 0.032;
  } else if (animStyle === 'pincer-snap') {
    scaleX *= 1 + Math.max(0, Math.sin(phase * 3.6)) * 0.1;
    scaleY *= 1 - Math.max(0, Math.sin(phase * 3.6)) * 0.05;
  } else if (animStyle === 'pulse-glow') {
    const pulse = 1 + Math.sin(phase * 2.8) * 0.055;
    scaleX *= pulse;
    scaleY *= pulse;
  } else if (animStyle === 'jitter-warp' && Math.sin(phase * 14) > 0.78) {
    jx = (Math.random() - 0.5) * 2.4;
    jy = (Math.random() - 0.5) * 2.0;
  } else if (animStyle === 'helix-sway') {
    rot += Math.sin(phase * 2.2) * 0.16;
  }

  const rimH = Math.max(1, Math.round(px * 0.28));
  const coreGlintSz = Math.max(1, Math.round(px * 0.42));
  const isIridescent = Boolean(skinFx?.iridescent || isElite);
  const trimCycle = Boolean(skinFx?.trimCycle);
  const prismPhase = Math.floor(nowSec * 9);
  const cycleFlip = Math.floor(nowSec * 10) % 2 === 0;

  ctx.save();
  ctx.translate(Math.round(x + jx), Math.round(y + jy));
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = alpha;

  // Layer 1: Crisp 1px undercarriage depth drop-shadow beneath hull
  if (!flashWhite) {
    const dropY = Math.max(1, Math.round(px * 0.48));
    ctx.save();
    ctx.globalAlpha = alpha * 0.52;
    ctx.fillStyle = '#03050D';
    for (let r = 0; r < rows; r++) {
      const wave = animStyle === 'segmented-wave' ? Math.sin(phase * 4 + r * 0.6) * 1.4 : 0;
      for (let c = 0; c < cols; c++) {
        if (matrix[r][c] === '.') continue;
        ctx.fillRect(
          Math.round(-hw + c * px + wave),
          Math.round(-hh + r * px) + dropY,
          step,
          step
        );
      }
    }
    ctx.restore();
  }

  // Layer 2: Primary crisp pixel cells + retro directional bevels & glints
  for (let r = 0; r < rows; r++) {
    const wave = animStyle === 'segmented-wave' && !flashWhite ? Math.sin(phase * 4 + r * 0.6) * 1.4 : 0;
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      const x0 = Math.round(-hw + c * px + wave);
      const y0 = Math.round(-hh + r * px);

      let cellColor = palette[ch] ?? '#FFFFFF';
      if (!flashWhite && trimCycle && (ch === 'K' || ch === 'O') && cycleFlip && skinFx) {
        cellColor = skinFx.thrusterCore;
      }
      ctx.fillStyle = flashWhite ? '#FFFFFF' : cellColor;
      ctx.fillRect(x0, y0, step, step);

      if (flashWhite) continue;

      const up = r > 0 ? matrix[r - 1][c] : '.';
      const dn = r < rows - 1 ? matrix[r + 1][c] : '.';
      const isHull = ch !== 'D';

      if (isHull && (up === '.' || up === 'D')) {
        if (isIridescent) {
          const prismIdx = (r + c + prismPhase) % RAINBOW_FLAME_COLORS.length;
          ctx.save();
          ctx.globalAlpha = alpha * 0.68;
          ctx.fillStyle = RAINBOW_FLAME_COLORS[prismIdx];
          ctx.fillRect(x0, y0, step, rimH);
          ctx.restore();
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
          ctx.fillRect(x0, y0, step, rimH);
        }
      }
      if (isHull && (dn === '.' || dn === 'D')) {
        ctx.fillStyle = 'rgba(2, 4, 12, 0.42)';
        ctx.fillRect(x0, y0 + step - rimH, step, rimH);
      }
      if (ch === 'C' || ch === 'K' || ch === 'O') {
        const shimmer = 0.48 + 0.3 * Math.sin(nowSec * 6.5 + c * 0.7 + r * 0.5);
        if (isIridescent && (r + c + prismPhase) % 3 === 0) {
          const glintIdx = (r * 2 + c + prismPhase) % RAINBOW_FLAME_COLORS.length;
          ctx.fillStyle = RAINBOW_FLAME_COLORS[glintIdx];
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${shimmer.toFixed(2)})`;
        }
        ctx.fillRect(x0, y0, coreGlintSz, coreGlintSz);
      }
    }
  }
  ctx.restore();
}

const radialGlowSpriteCache = new Map<string, HTMLCanvasElement>();
function getCachedRadialGlow(color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  let sprite = radialGlowSpriteCache.get(color);
  if (sprite) return sprite;
  if (radialGlowSpriteCache.size >= 64) {
    const oldestKey = radialGlowSpriteCache.keys().next().value;
    if (oldestKey !== undefined) radialGlowSpriteCache.delete(oldestKey);
  }
  sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const gctx = sprite.getContext('2d');
  if (!gctx) return null;
  const grad = gctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 64, 64);
  radialGlowSpriteCache.set(color, sprite);
  return sprite;
}

function renderEnemySkinThrusters(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  nowSec: number,
  tilt: number,
  px: number,
  bank: number
) {
  const skinFx = e.bossSpec?.skinFx ?? e.variant?.skinFx;
  if (!skinFx || e.cloaked || e.kind === 'mini') return;

  const rows = e.matrix.length;
  const cols = e.matrix[0]?.length ?? 14;
  const halfH = (rows * px) / 2;
  const halfW = (cols * px) / 2;

  // Locate actual top nozzle row inside center engine bay so plumes tuck cleanly into chassis
  let attachRow = 0;
  const midStart = Math.max(0, Math.floor(cols / 2) - 4);
  const midEnd = Math.min(cols - 1, Math.floor(cols / 2) + 4);
  for (let r = 0; r < rows; r++) {
    let hasCell = false;
    for (let c = midStart; c <= midEnd; c++) {
      if (e.matrix[r]?.[c] && e.matrix[r][c] !== '.') {
        hasCell = true;
        break;
      }
    }
    if (hasCell) {
      attachRow = r;
      break;
    }
  }
  const topY = -halfH + (attachRow + 0.25) * px;
  const scaleX = 1 - Math.min(0.24, Math.abs(bank) * 0.22);

  const isBoss = e.kind === 'boss';
  const enraged = isBoss && e.hp < e.maxHp * 0.5;
  const flip = Math.floor(nowSec * 14) % 2 === 0;
  const outerCol = e.isElite
    ? '#F59E0B'
    : skinFx.trimCycle && flip
      ? skinFx.thrusterCore
      : skinFx.thrusterOuter;
  const midCol = e.isElite ? '#FACC15' : e.bossSpec?.accentColor ?? skinFx.thrusterCore;
  const coreCol = e.isElite ? '#FEF08A' : '#FFFFFF';
  const enrageBoost = enraged ? 1.32 : 1;
  const baseLen =
    ((isBoss ? 25 : 13) + Math.sin(nowSec * 46 + e.phase) * (isBoss ? 5.5 : 3)) * enrageBoost;
  const style = skinFx.thrusterStyle;

  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));
  ctx.rotate(tilt);
  ctx.scale(scaleX, 1);

  const drawJet = (jx: number, jy: number, w: number, len: number) => {
    const hw = Math.max(2.2, w * 0.62);
    const sway = Math.sin(nowSec * 38 + jx * 0.2 + e.phase) * (isBoss ? 1.8 : 1.0);
    const tipY = jy - len;

    // 1. Cached radial thermal nozzle bloom (zero per-frame gradient allocations)
    const bloomRad = hw * 2.15;
    ctx.globalAlpha = enraged ? 0.56 : 0.4;
    const bloomSprite = getCachedRadialGlow(outerCol);
    if (bloomSprite) {
      ctx.drawImage(bloomSprite, jx - bloomRad, jy - len * 0.12 - bloomRad, bloomRad * 2, bloomRad * 2);
    } else {
      ctx.fillStyle = outerCol;
      ctx.beginPath();
      ctx.arc(jx, jy - len * 0.12, bloomRad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Curved tapered outer plasma plume
    ctx.globalAlpha = 0.84;
    ctx.fillStyle = outerCol;
    ctx.beginPath();
    ctx.moveTo(jx - hw, jy + 1);
    ctx.quadraticCurveTo(jx - hw * 0.82, jy - len * 0.45, jx + sway, tipY);
    ctx.quadraticCurveTo(jx + hw * 0.82, jy - len * 0.45, jx + hw, jy + 1);
    ctx.closePath();
    ctx.fill();

    // 3. Mid hot ion cone
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = midCol;
    ctx.beginPath();
    ctx.moveTo(jx - hw * 0.62, jy + 0.5);
    ctx.quadraticCurveTo(jx - hw * 0.46, jy - len * 0.36, jx + sway * 0.55, jy - len * 0.74);
    ctx.quadraticCurveTo(jx + hw * 0.46, jy - len * 0.36, jx + hw * 0.62, jy + 0.5);
    ctx.closePath();
    ctx.fill();

    // 4. White-hot supersonic inner core
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(jx - hw * 0.34, jy);
    ctx.lineTo(jx + sway * 0.25, jy - len * 0.44);
    ctx.lineTo(jx + hw * 0.34, jy);
    ctx.closePath();
    ctx.fill();

    // 5. Mach shock diamonds for Bosses (matches realistic afterburner rings)
    if (isBoss) {
      const shockCount = enraged ? 3 : 2;
      for (let m = 1; m <= shockCount; m++) {
        const frac = m / (shockCount + 1.15);
        const sy = jy - len * frac * 0.82;
        const sx = jx + sway * frac * 0.55;
        const sr = hw * (1 - frac * 0.68) * 0.55;
        ctx.globalAlpha = 0.72 * (1 - frac * 0.45);
        ctx.fillStyle = m === 1 ? '#FFFFFF' : coreCol;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr * 1.15);
        ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx, sy + sr * 1.15);
        ctx.lineTo(sx - sr, sy);
        ctx.closePath();
        ctx.fill();
      }
    }
  };

  if (style === 'twin-lance') {
    const off = halfW * 0.34;
    drawJet(-off, topY, px * 1.5, baseLen);
    drawJet(off, topY, px * 1.5, baseLen);
  } else if (style === 'trident-triple') {
    const off = halfW * 0.5;
    drawJet(0, topY, px * 1.75, baseLen * 1.2);
    drawJet(-off, topY + 2, px * 1.2, baseLen * 0.88);
    drawJet(off, topY + 2, px * 1.2, baseLen * 0.88);
  } else if (style === 'wingtip-jets') {
    const off = halfW * 0.74;
    drawJet(-off, topY + 3, px * 1.35, baseLen * 1.05);
    drawJet(off, topY + 3, px * 1.35, baseLen * 1.05);
  } else if (style === 'halo-ring') {
    const r = Math.max(6, halfW * 0.42);
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = isBoss ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, topY - 4, r, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    drawJet(0, topY, px * 1.45, baseLen * 0.92);
  } else if (style === 'void-helix') {
    drawJet(0, topY, px * 1.35, baseLen * 0.9);
    for (let s = 0; s < 5; s++) {
      const wy = topY - s * (isBoss ? 5.2 : 3.6);
      const wx = Math.sin(nowSec * 16 + s * 1.1 + e.phase) * (px * 1.8);
      ctx.globalAlpha = 0.88 - s * 0.14;
      ctx.fillStyle = s % 2 === 0 ? outerCol : midCol;
      ctx.beginPath();
      ctx.arc(wx, wy, Math.max(2, px * (0.65 - s * 0.08)), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'plasma-needle') {
    drawJet(0, topY, px * 1.55, baseLen * 1.32);
  } else if (style === 'heavy-core') {
    drawJet(0, topY, px * 2.8, baseLen * 1.05);
    drawJet(-halfW * 0.56, topY + 2, px * 1.2, baseLen * 0.74);
    drawJet(halfW * 0.56, topY + 2, px * 1.2, baseLen * 0.74);
  } else if (style === 'stealth-split') {
    const off = halfW * 0.44;
    drawJet(-off, topY + 1, px * 1.25, baseLen * 1.05);
    drawJet(off, topY + 1, px * 1.25, baseLen * 1.05);
  } else if (style === 'synth-bars') {
    drawJet(-px * 2.0, topY, px * 1.0, baseLen * 0.78);
    drawJet(0, topY, px * 1.25, baseLen * 0.98);
    drawJet(px * 2.0, topY, px * 1.0, baseLen * 0.78);
  } else {
    drawJet(-halfW * 0.35, topY, px * 1.25, baseLen * 0.9);
    drawJet(halfW * 0.35, topY, px * 1.25, baseLen * 0.9);
    ctx.strokeStyle = midCol;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.4, topY - 3);
    ctx.lineTo(0, topY - 8 - Math.sin(nowSec * 36) * 4);
    ctx.lineTo(halfW * 0.4, topY - 3);
    ctx.stroke();
  }

  ctx.restore();
}

function renderEnemySkinAura(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  nowSec: number,
  tilt: number
) {
  const skinFx = e.bossSpec?.skinFx ?? e.variant?.skinFx;
  if (!skinFx || skinFx.auraStyle === 'none' || e.cloaked) return;

  const col1 = skinFx.thrusterOuter;
  const col2 = skinFx.thrusterCore;
  const r = e.radius;

  ctx.save();
  ctx.translate(e.x, e.y);

  switch (skinFx.auraStyle) {
    case 'wing-trail': {
      ctx.rotate(tilt);
      ctx.strokeStyle = col2;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.36;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * (r * 0.88), 2);
        ctx.lineTo(side * (r * 0.95), -r * 0.95 - Math.sin(nowSec * 18) * 3);
        ctx.stroke();
      }
      break;
    }
    case 'prism-halo': {
      ctx.rotate(nowSec * 1.6);
      ctx.strokeStyle = skinFx.iridescent
        ? RAINBOW_FLAME_COLORS[Math.floor(nowSec * 8) % RAINBOW_FLAME_COLORS.length]
        : col2;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.42;
      const hr = r + 6;
      ctx.beginPath();
      ctx.moveTo(0, -hr);
      ctx.lineTo(hr, 0);
      ctx.lineTo(0, hr);
      ctx.lineTo(-hr, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'chrono-ghost': {
      ctx.globalAlpha = 0.16 + Math.sin(nowSec * 10 + e.phase) * 0.08;
      ctx.strokeStyle = col2;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(-e.vx * 0.04, -e.vy * 0.03 - 4, r + 3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'electric-arc': {
      if (Math.sin(nowSec * 24 + e.phase) > 0.15) {
        ctx.strokeStyle = col2;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(-r - 2, -2);
        ctx.lineTo(-r * 0.5, -r * 0.75 + Math.sin(nowSec * 40) * 4);
        ctx.lineTo(r * 0.5, -r * 0.75 - Math.cos(nowSec * 40) * 4);
        ctx.lineTo(r + 2, -2);
        ctx.stroke();
      }
      break;
    }
    case 'solar-flare': {
      ctx.rotate(nowSec * 1.1);
      ctx.fillStyle = col2;
      ctx.globalAlpha = 0.55;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const dist = r + 5 + Math.sin(nowSec * 8 + k) * 2;
        const sx = Math.cos(a) * dist;
        const sy = Math.sin(a) * dist;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 2.5);
        ctx.lineTo(sx + 2.5, sy);
        ctx.lineTo(sx, sy + 2.5);
        ctx.lineTo(sx - 2.5, sy);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'void-ring': {
      ctx.rotate(-nowSec * 1.2);
      ctx.strokeStyle = col1;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.36;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'bio-spores': {
      ctx.globalAlpha = 0.65;
      for (let k = 0; k < 3; k++) {
        const a = nowSec * 2.4 + (k * Math.PI * 2) / 3 + e.phase;
        const sx = Math.cos(a) * (r + 5);
        const sy = Math.sin(a) * (r + 5);
        ctx.fillStyle = k % 2 === 0 ? col2 : col1;
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'hex-shield': {
      ctx.strokeStyle = col2;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.28 + Math.sin(nowSec * 5 + e.phase) * 0.1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const hx = Math.cos(a) * (r + 5);
        const hy = Math.sin(a) * (r + 5);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'glitch-scan': {
      if (Math.floor(nowSec * 14 + e.phase) % 3 === 0) {
        ctx.fillStyle = col2;
        ctx.globalAlpha = 0.45;
        const gy = ((Math.floor(nowSec * 30) % 5) - 2) * 5;
        ctx.fillRect(-r - 3, gy, (r + 3) * 2, 1.5);
      }
      break;
    }
  }

  ctx.restore();
}

export class ArenaEngine {
  public paused = false;
  public gameOver = false;
  public victory = false;
  public demoComplete = false;
  public bossRush = false;
  public mode: GameModeId = 'sector-run';

  // 5 Pop Illusions Runtime State
  private chromaticTimer = 0;
  private lensingWaves: Array<{ x: number; y: number; r: number; maxR: number; strength: number }> = [];
  private scanlineGlitchTimer = 0;
  private mirageEchoes: Array<{ x: number; y: number; angle: number; alpha: number; skin: any; custom: any }> = [];
  private phaseCloakTimer = 0;

  public upgrades: ArenaUpgrades = {
    blasterLevel: 1,
    fireRateLevel: 1,
    thrusterLevel: 1,
    hullPlatingLevel: 1,
  };

  private px = ARENA_WIDTH / 2;
  private py = ARENA_HEIGHT * 0.8;
  private pvx = 0;
  private pvy = 0;
  private bank = 0;
  private hull = 12;
  private maxHull = 12;
  private rebornsMax = 2;
  private rebornsUsed = 0;
  private invuln = 0;
  private fireCd = 0;

  private dashCharge = 1;
  private dashTimer = 0;
  private dashVx = 0;
  private dashVy = 0;
  private novaCharge = 0;
  private parryCharge = 0;
  private parryPopupCd = 0;
  private grazeCount = 0;
  private grazePopupCd = 0;
  private companionsBroken = 0;
  private killSiphonCount = 0;
  private counterBoltCd = 0;
  private overdriveTimer = 0;
  private frenzyTimer = 0;
  private anomalyGate: AnomalyGate | null = null;
  private anomalySpawnCd = 11.5;
  private determinationUsed = false;
  private nyanTrailCd = 0;
  private nyanShotCounter = 0;
  private wingmanShotParity = 0;
  private chainArcHitCounter = 0;
  private chilledTimer = 0;

  // Extended Ability Runtime State (50 Progressive Arena Abilities)
  private orbitalBitCd = 0;
  private orbitalBitAngle = 0;
  private razorOrbitalAngle = 0;
  private holoDecoys: { x: number; y: number; life: number; maxLife: number }[] = [];
  private delayedEchoes: { delay: number; x: number; y: number }[] = [];
  private pulseRingCd = 0;
  private dashReloadTimer = 0;
  private phaseVeilTimer = 0;
  private adrenalineTimer = 0;
  private chronoGrazeCd = 0;
  private chronoSlowTimer = 0;
  private parrySiphonCounter = 0;
  private phoenixUsed = false;
  private empHitCounter = 0;
  private grazeOverchargeCounter = 0;
  private solarCoronaTick = 0;
  private gravWells: { x: number; y: number; life: number; maxLife: number }[] = [];

  // Tribute #60 - #100 Special Ability Runtime State
  private samusBombs: { x: number; y: number; fuse: number; maxFuse: number }[] = [];
  private pacFrenzyTimer = 0;
  private busterCharge = 0;
  private epochTimeTimer = 0;
  private epochTimeCd = 0;

  private subWeaponId: SubWeaponId = 'pulse-pods';
  private baseMasteryXp = 0;
  private sawAngle = 0;
  private sawParryCd = 0;
  private asteroids: Asteroid[] = [];
  private hazardSpawnTimer = 0;
  private laserSweepTimer = 0;
  private eliteSpawnedThisWave = false;
  private sectorHazardBanner: string | null = null;
  private sectorHazardBannerTimer = 0;
  private bossNoHitEligible = false;
  private bossTurrets: BossTurret[] = [];
  private bossTurretTotal = 0;
  private severedParts: SeveredPartDebris[] = [];
  private bossStaggerTimer = 0;
  private terrainScroll = 0;
  private biomeTransitionTimer = 0;
  private bossLairBlend = 0;
  private activeLairBossSpec: BossSpec | null = null;
  private lairBlendCanvas: HTMLCanvasElement | null = null;

  private score = 0;
  private credits = 0;
  private combo = 1;
  private comboTimer = 0;
  private sector = 1;

  private runRng: () => number = Math.random;
  private dailySeedDate = getUtcDateKey();

  private waveTotal = 8;
  private waveSpawned = 0;
  private waveKills = 0;
  private spawnTimer = 0;
  private waveClearDelay = 0;
  private pendingPerkAfterBoss = false;
  private pendingPerkWave: number | null = null;
  private perkChoices: RoguePerkSpec[] | null = null;
  private activePerks = new Set<RoguePerkId>();
  private waveBanner: string | null = null;
  private waveBannerTimer = 0;
  private bossIntroSpec: BossSpec | null = null;
  private bossIntroTimer = 0;

  private stars: Star[] = [];
  private clouds: VolumetricCloud[] = [];
  private craters: PerspectiveCrater[] = [];
  private pHorizZ: number[] = [];
  private bullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private bossHazards: BossHazard[] = [];
  private arenaLasers: ArenaLaser[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private dashGhosts: DashGhost[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private floatingTexts: FloatingText[] = [];
  private lightningArcs: LightningArc[] = [];
  private outerCompanions: OuterCompanion[] = [];
  private outerBeams: OuterBeam[] = [];
  private outerParticles: OuterParticle[] = [];
  private edgeRipples: EdgeRipple[] = [];
  private nextFxId = 1;
  private companionSpawnCd = 3.2;
  private bossSupplyTimer = 22.0;
  private bossEnragedTriggered = false;
  private tetherPopupCd = 0;
  private frameStress = 0;
  private keys = new Set<string>();
  private mouseFire = false;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchFire = false;
  private gamepadMoveX = 0;
  private gamepadMoveY = 0;
  private gamepadFire = false;
  private directDeltaX = 0;
  private directDeltaY = 0;
  private hapticsEnabled = true;
  private skinId: SkinId = 'VANGUARD';
  private skinCustomization?: SkinCustomization;
  private practiceBossId: string | null = null;
  private usedBossIds = new Set<string>();
  private lastBossId: string | null = null;
  private currentWaveBossSpec: BossSpec | null = null;
  private loopCount = 1;
  private bossKillCinematic: {
    boss: Enemy;
    timer: number;
    maxTimer: number;
    explosionWindow: number;
    preBurstInterval: number;
    detonationShake: number;
    deathTitle: string;
    hitstop: number;
    burstCd: number;
    exploded: boolean;
  } | null = null;
  private difficulty: DifficultyMode = 'STANDARD';
  private shakeEnabled = true;
  private autoFire = false;
  private permUpgrades: HubUpgrades = { magnet: 0, hull: 0, fireRate: 0, shield: 0 };
  private runCreditsEarned = 0;
  private runKills = 0;
  private runBosses = 0;
  private runElites = 0;
  private runAsteroids = 0;
  private runNoHitBosses = 0;
  private runCampaignsCleared = 0;
  private runEnemySeen: Record<string, number> = {};
  private runEnemyKills: Record<string, number> = {};
  private runBossSeen: Record<string, number> = {};
  private runBossKills: Record<string, number> = {};
  private syncedCredits = 0;
  private syncedKills = 0;
  private syncedBosses = 0;
  private syncedElites = 0;
  private syncedAsteroids = 0;
  private syncedNoHitBosses = 0;
  private syncedCampaignsCleared = 0;
  private syncedEnemySeen: Record<string, number> = {};
  private syncedEnemyKills: Record<string, number> = {};
  private syncedBossSeen: Record<string, number> = {};
  private syncedBossKills: Record<string, number> = {};
  private shakeTime = 0;
  private dyingTimer = 0;
  private blitzTimeLeft = 180;
  private blitzEnded = false;
  private thrust = 5;
  private shotIndex = 0;
  private muzzleFlashes: MuzzleFlashFX[] = [];
  private barrelSparks: BarrelSparkFX[] = [];
  private customTrailParticles: CustomTrailParticle[] = [];
  private trailCd = 0;
  private onProgress?: (
    sector: number,
    score: number,
    deltaCoins: number,
    deltaKills: number,
    deltaBosses: number,
    meta?: RunProgressMeta
  ) => void;

  constructor(options?: {
    skinId?: SkinId;
    skinCustomization?: SkinCustomization;
    subWeaponId?: SubWeaponId;
    masteryXp?: number;
    sfxEnabled?: boolean;
    musicEnabled?: boolean;
    screenShake?: boolean;
    autoFire?: boolean;
    hapticsEnabled?: boolean;
    permUpgrades?: HubUpgrades;
    difficulty?: DifficultyMode;
    bossRush?: boolean;
    mode?: GameModeId;
    practiceBossId?: string | null;
    onProgress?: (
      sector: number,
      score: number,
      deltaCoins: number,
      deltaKills: number,
      deltaBosses: number,
      meta?: RunProgressMeta
    ) => void;
  }) {
    if (options?.skinId) this.skinId = options.skinId;
    if (options?.skinCustomization) this.skinCustomization = options.skinCustomization;
    if (options?.subWeaponId) this.subWeaponId = options.subWeaponId;
    if (typeof options?.masteryXp === 'number') this.baseMasteryXp = Math.max(0, options.masteryXp);
    if (typeof options?.sfxEnabled === 'boolean') soundEngine.setEnabled(options.sfxEnabled);
    if (typeof options?.musicEnabled === 'boolean') soundEngine.setMusicEnabled(options.musicEnabled);
    if (typeof options?.screenShake === 'boolean') this.shakeEnabled = options.screenShake;
    if (typeof options?.autoFire === 'boolean') this.autoFire = options.autoFire;
    if (typeof options?.hapticsEnabled === 'boolean') this.hapticsEnabled = options.hapticsEnabled;
    if (options?.permUpgrades) this.permUpgrades = { ...options.permUpgrades };
    if (options?.difficulty) this.difficulty = options.difficulty;
    if (options?.practiceBossId) this.practiceBossId = options.practiceBossId;
    if (DEMO_MODE) {
      this.skinId = DEMO_STARTER_SHIP_ID;
      this.mode = DEMO_STARTER_MODE;
      this.bossRush = false;
      this.practiceBossId = null;
    } else if (options?.mode) {
      this.mode = options.mode;
      this.bossRush = options.mode === 'boss-rush';
    } else if (typeof options?.bossRush === 'boolean') {
      this.bossRush = options.bossRush;
      this.mode = options.bossRush ? 'boss-rush' : 'sector-run';
    }
    this.onProgress = options?.onProgress;
    this.initStars();
    this.reset();
  }

  private initStars() {
    this.stars = Array.from({ length: 75 }, (_, i) => {
      const layer = (i % 3) + 1; // 1..3
      const baseX = 4 + Math.random() * (ARENA_WIDTH - 8);
      return {
        x: baseX,
        baseX,
        y: Math.random() * ARENA_HEIGHT,
        size: layer === 3 ? 2 : 1,
        speed: layer * 68,
        layer,
        color: layer === 3 ? '#A5E1FF' : '#7887A5',
        alpha: layer === 1 ? 0.55 : 0.85,
      };
    });

    this.pHorizZ = Array.from({ length: 10 }, (_, i) => 0.8 + i * 0.34);

    this.clouds = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * ARENA_WIDTH,
      y: Math.random() * ARENA_HEIGHT,
      radius: 90 + Math.random() * 110,
      speed: 32 + Math.random() * 54,
      alpha: 0.12 + Math.random() * 0.16,
      color: i % 2 === 0 ? 'rgba(56, 232, 255, 0.18)' : 'rgba(232, 121, 249, 0.15)',
    }));

    this.craters = Array.from({ length: 6 }, (_, i) => ({
      baseX: 85 + Math.random() * (ARENA_WIDTH - 170),
      y: i * 118 - 70,
      sz: 42 + (i % 3) * 22,
    }));
  }

  public setMuted(m: boolean) {
    soundEngine.setEnabled(!m);
  }

  public setMouseFire(down: boolean) {
    soundEngine.unlock();
    this.mouseFire = down;
  }

  public setTouchMove(x: number, y: number) {
    this.touchMoveX = Math.max(-1, Math.min(1, x));
    this.touchMoveY = Math.max(-1, Math.min(1, y));
  }

  public setTouchFire(down: boolean) {
    soundEngine.unlock();
    this.touchFire = down;
  }

  public setGamepadMove(x: number, y: number) {
    this.gamepadMoveX = Math.max(-1, Math.min(1, x));
    this.gamepadMoveY = Math.max(-1, Math.min(1, y));
  }

  public setGamepadFire(down: boolean) {
    if (down) soundEngine.unlock();
    this.gamepadFire = down;
  }

  public setDirectTouchDelta(dx: number, dy: number) {
    this.directDeltaX += dx;
    this.directDeltaY += dy;
  }

  public setAutoFire(on: boolean) {
    this.autoFire = on;
  }

  public setHapticsEnabled(on: boolean) {
    this.hapticsEnabled = on;
  }

  public configure(options: {
    skinId?: SkinId;
    skinCustomization?: SkinCustomization;
    sfxEnabled?: boolean;
    screenShake?: boolean;
    autoFire?: boolean;
    hapticsEnabled?: boolean;
    permUpgrades?: HubUpgrades;
    difficulty?: DifficultyMode;
    bossRush?: boolean;
    mode?: GameModeId;
    practiceBossId?: string | null;
  }) {
    if (options.skinId) this.skinId = options.skinId;
    if (options.skinCustomization !== undefined) this.skinCustomization = options.skinCustomization;
    if (typeof options.sfxEnabled === 'boolean') soundEngine.setEnabled(options.sfxEnabled);
    if (typeof options.screenShake === 'boolean') this.shakeEnabled = options.screenShake;
    if (typeof options.autoFire === 'boolean') this.autoFire = options.autoFire;
    if (typeof options.hapticsEnabled === 'boolean') this.hapticsEnabled = options.hapticsEnabled;
    if (options.permUpgrades) this.permUpgrades = { ...options.permUpgrades };
    if (options.difficulty) this.difficulty = options.difficulty;
    if (options.practiceBossId !== undefined) this.practiceBossId = options.practiceBossId;
    if (options.mode) {
      this.mode = options.mode;
      this.bossRush = options.mode === 'boss-rush';
    } else if (typeof options.bossRush === 'boolean') {
      this.bossRush = options.bossRush;
      this.mode = options.bossRush ? 'boss-rush' : 'sector-run';
    }
  }

  private getActiveSkin() {
    return getCustomizedSkin(getSkinById(this.skinId), this.skinCustomization);
  }

  private getActiveSkinFx() {
    return getCustomizedSkinFx(getSkinById(this.skinId), this.skinCustomization);
  }

  private isBossWaveFor(waveNum: number): boolean {
    if (this.mode === 'boss-practice') return true;
    if (this.mode === 'score-blitz') return false;
    return this.bossRush || waveNum % 3 === 0;
  }

  public continueEndlessLoop() {
    if (!this.victory) return;
    this.victory = false;
    this.loopCount += 1;
    this.usedBossIds.clear();
    if (this.mode !== 'glass-cannon') {
      this.hull = Math.min(this.maxHull, this.hull + 4);
    }
    this.addPopup(this.px, this.py - 32, `LOOP ${this.loopCount} // ENDLESS+`, '#38E8FF');
    soundEngine.playWaveStart();
    if (this.mode === 'boss-practice') {
      this.startWave(1);
    } else {
      this.openPerkDraft(this.sector + 1);
    }
  }

  private rand(): number {
    return this.runRng();
  }

  private getCurrentBiome(): BiomeSpec {
    const idx = this.bossRush
      ? (Math.max(1, this.sector) - 1) % BIOME_CYCLE.length
      : Math.floor((Math.max(1, this.sector) - 1) / 2) % BIOME_CYCLE.length;
    return BIOME_CYCLE[idx] ?? BIOME_CYCLE[0];
  }

  private getScoreMult(): number {
    let mult = this.frenzyTimer > 0 ? 3 : 1;
    if (this.activePerks.has('combo-battery') && this.combo >= 4) mult *= 1.1;
    if (
      this.activePerks.has('zenith-harmony') &&
      (this.hull >= this.maxHull || this.mode === 'glass-cannon')
    ) {
      mult *= 1.1;
    }
    return mult;
  }

  private getModeCreditMult(): number {
    let base = 1.0;
    if (this.mode === 'glass-cannon') base = 2.0;
    else if (this.mode === 'daily-seed') base = 1.5;
    else if (this.mode === 'boss-rush') base = 1.35;
    else if (this.mode === 'score-blitz') base = 1.25;
    return this.frenzyTimer > 0 ? base * 3 : base;
  }

  private getEnemyBulletCap(): number {
    const hasBoss = this.enemies.some((e) => e.kind === 'boss');
    const base = hasBoss ? 48 : 28;
    const diffAdj = this.difficulty === 'VOID-HARD' ? 8 : 0;
    const frenzyAdj = this.frenzyTimer > 0 ? 6 : 0;
    return base + diffAdj + frenzyAdj;
  }

  private pushEnemyBullet(b: Bullet): boolean {
    let enemyBullets = 0;
    for (let i = 0; i < this.bullets.length; i++) {
      if (!this.bullets[i].fromPlayer) enemyBullets += 1;
    }
    if (enemyBullets >= this.getEnemyBulletCap()) return false;
    this.bullets.push(b);
    return true;
  }

  public reset() {
    this.paused = false;
    this.gameOver = false;
    this.victory = false;
    this.demoComplete = false;
    this.loopCount = 1;
    this.usedBossIds.clear();
    this.lastBossId = null;
    this.currentWaveBossSpec = null;
    this.bossKillCinematic = null;
    this.blitzEnded = false;
    this.blitzTimeLeft = 180;
    this.upgrades = {
      blasterLevel: 1,
      fireRateLevel: 1,
      thrusterLevel: 1,
      hullPlatingLevel: 1,
    };
    if (this.mode === 'glass-cannon') {
      this.maxHull = 2; // 1 Heart max
      this.hull = 2;
      this.rebornsMax = 0;
    } else {
      this.maxHull = 12 + this.permUpgrades.hull * 2;
      this.hull = this.maxHull;
      this.rebornsMax = 2;
    }
    this.rebornsUsed = 0;
    this.px = ARENA_WIDTH / 2;
    this.py = Math.round(ARENA_HEIGHT * 0.88);
    this.pvx = 0;
    this.pvy = 0;
    this.bank = 0;
    this.thrust = 5;
    this.shotIndex = 0;
    this.invuln = Math.max(
      this.skinId === 'SOUL GUARD' ? 2.2 : 1.0,
      this.permUpgrades.shield > 0 ? 3.2 : 0
    );
    this.fireCd = 0;
    this.dashCharge = 1;
    this.dashTimer = 0;
    this.novaCharge = 0;
    this.parryCharge = 0;
    this.parryPopupCd = 0;
    this.grazeCount = 0;
    this.grazePopupCd = 0;
    this.companionsBroken = 0;
    this.killSiphonCount = 0;
    this.counterBoltCd = 0;
    this.overdriveTimer = 0;
    this.frenzyTimer = 0;
    this.anomalyGate = null;
    this.anomalySpawnCd = 10.5;
    this.determinationUsed = false;
    this.nyanTrailCd = 0;
    this.nyanShotCounter = 0;
    this.wingmanShotParity = 0;
    this.chainArcHitCounter = 0;
    this.chilledTimer = 0;
    this.orbitalBitCd = 0;
    this.orbitalBitAngle = 0;
    this.razorOrbitalAngle = 0;
    this.holoDecoys = [];
    this.delayedEchoes = [];
    this.pulseRingCd = 0;
    this.dashReloadTimer = 0;
    this.phaseVeilTimer = 0;
    this.adrenalineTimer = 0;
    this.chronoGrazeCd = 0;
    this.chronoSlowTimer = 0;
    this.parrySiphonCounter = 0;
    this.phoenixUsed = false;
    this.empHitCounter = 0;
    this.grazeOverchargeCounter = 0;
    this.solarCoronaTick = 0;
    this.gravWells = [];
    this.samusBombs = [];
    this.pacFrenzyTimer = 0;
    this.busterCharge = 0;
    this.epochTimeTimer = 0;
    this.epochTimeCd = 0;

    this.dailySeedDate = getUtcDateKey();
    this.runRng =
      this.mode === 'daily-seed'
        ? createSeededRng(`${this.dailySeedDate}-run`)
        : Math.random;

    this.score = 0;
    this.credits = 0;
    this.runCreditsEarned = 0;
    this.runKills = 0;
    this.runBosses = 0;
    this.runElites = 0;
    this.runAsteroids = 0;
    this.runNoHitBosses = 0;
    this.runCampaignsCleared = 0;
    this.runEnemySeen = {};
    this.runEnemyKills = {};
    this.runBossSeen = {};
    this.runBossKills = {};
    this.syncedCredits = 0;
    this.syncedKills = 0;
    this.syncedBosses = 0;
    this.syncedElites = 0;
    this.syncedAsteroids = 0;
    this.syncedNoHitBosses = 0;
    this.syncedCampaignsCleared = 0;
    this.syncedEnemySeen = {};
    this.syncedEnemyKills = {};
    this.syncedBossSeen = {};
    this.syncedBossKills = {};
    this.combo = 1;
    this.comboTimer = 0;
    this.sector = 1;
    this.pendingPerkAfterBoss = false;
    this.pendingPerkWave = null;
    this.perkChoices = null;
    this.activePerks.clear();
    this.bullets = [];
    this.enemies = [];
    this.bossTurrets = [];
    this.bossTurretTotal = 0;
    this.severedParts = [];
    this.bossStaggerTimer = 0;
    this.terrainScroll = 0;
    this.asteroids = [];
    this.bossHazards = [];
    this.arenaLasers = [];
    this.pickups = [];
    this.particles = [];
    this.dashGhosts = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.lightningArcs = [];
    this.outerCompanions = [];
    this.outerBeams = [];
    this.outerParticles = [];
    this.edgeRipples = [];
    this.frameStress = 0;
    this.bossEnragedTriggered = false;
    this.tetherPopupCd = 0;
    this.bossNoHitEligible = false;
    this.companionSpawnCd = 3.2;
    this.bossSupplyTimer = 22.0;
    this.hazardSpawnTimer = 2.6;
    this.laserSweepTimer = 7.5;
    this.eliteSpawnedThisWave = false;
    this.sectorHazardBanner = null;
    this.sectorHazardBannerTimer = 0;
    this.sawAngle = 0;
    this.sawParryCd = 0;
    this.dyingTimer = 0;
    this.muzzleFlashes = [];
    this.barrelSparks = [];
    this.bossIntroSpec = null;
    this.bossIntroTimer = 0;
    this.bossLairBlend = 0;
    this.activeLairBossSpec = null;
    this.startWave(1);
  }

  private addPopup(x: number, y: number, text: string, color: string) {
    if (this.floatingTexts.length > 14) this.floatingTexts.shift();
    this.floatingTexts.push({
      x: Math.max(42, Math.min(ARENA_WIDTH - 42, x)),
      y: Math.max(42, Math.min(ARENA_HEIGHT - 24, y)),
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  public choosePerk(id: RoguePerkId) {
    if (!this.perkChoices) return;
    this.activePerks.add(id);
    const chosen = this.perkChoices.find((p) => p.id === id);
    this.perkChoices = null;
    const nextWave = this.pendingPerkWave ?? this.sector + 1;
    this.pendingPerkWave = null;
    this.pendingPerkAfterBoss = false;
    soundEngine.playPurchase();
    this.burst(this.px, this.py, chosen?.color ?? '#38E8FF', 18);
    if (chosen) {
      this.addPopup(this.px, this.py - 28, `${chosen.tag} ONLINE`, chosen.color);
    }
    this.startWave(nextWave);
  }

  private openPerkDraft(nextWave: number) {
    const remaining = ROGUE_PERKS.filter(
      (p) => p.unlockWave <= nextWave && !this.activePerks.has(p.id)
    );
    if (remaining.length === 0) {
      this.pendingPerkAfterBoss = false;
      this.startWave(nextWave);
      return;
    }
    const newlyUnlocked = remaining.filter((p) => p.unlockWave === nextWave);
    const olderUnlocked = remaining.filter((p) => p.unlockWave < nextWave);
    const shuffle = <T,>(arr: T[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(this.rand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const newPool = shuffle(newlyUnlocked);
    const oldPool = shuffle(olderUnlocked);
    const picked: RoguePerkSpec[] = [];
    if (newPool.length > 0) {
      picked.push(newPool.shift()!);
    }
    const combinedRest = shuffle([...newPool, ...oldPool]);
    while (picked.length < 3 && combinedRest.length > 0) {
      picked.push(combinedRest.shift()!);
    }
    this.perkChoices = picked;
    this.pendingPerkWave = nextWave;
    this.clearKeys();
    soundEngine.playWaveStart();
  }

  private emitEdgeRipple(edge: WallEdge, pos: number, color: string) {
    if (this.edgeRipples.length > 16) this.edgeRipples.shift();
    this.edgeRipples.push({
      id: this.nextFxId++,
      edge,
      pos: Math.max(0.06, Math.min(0.94, pos)),
      life: 0.48,
      maxLife: 0.48,
      color,
    });
  }

  private emitOuterBurst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      const life = 0.25 + Math.random() * 0.3;
      this.outerParticles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: 3,
        life,
        maxLife: life,
      });
    }
  }

  public dismissBossIntro() {
    if (this.bossIntroTimer > 0) {
      this.bossIntroTimer = 0;
      this.bossIntroSpec = null;
      soundEngine.playMenuSelect();
    }
  }

  private startWave(waveNum: number) {
    this.sector = waveNum;
    this.biomeTransitionTimer = 2.2;
    if (this.mode === 'daily-seed') {
      this.runRng = createSeededRng(`${this.dailySeedDate}-w${waveNum}`);
    }
    this.waveSpawned = 0;
    this.waveKills = 0;
    this.waveClearDelay = 0;
    this.outerCompanions = [];
    this.outerBeams = [];
    this.bossHazards = [];
    this.arenaLasers = [];
    this.bossTurrets = [];
    this.bossTurretTotal = 0;
    this.severedParts = [];
    this.bossStaggerTimer = 0;
    this.anomalyGate = null;
    this.asteroids = [];
    this.bossEnragedTriggered = false;
    this.tetherPopupCd = 0;
    this.companionSpawnCd = 2.6;
    this.bossSupplyTimer = 22.0;
    this.eliteSpawnedThisWave = false;
    this.hazardSpawnTimer = 2.0 + this.rand() * 1.1;
    this.laserSweepTimer = 5.4;

    const isBossWave = this.isBossWaveFor(waveNum);
    this.bossNoHitEligible = isBossWave;
    this.waveTotal = isBossWave
      ? 1
      : this.mode === 'score-blitz'
        ? 8 + Math.min(16, waveNum * 2)
        : 6 + Math.min(14, waveNum * 2);
    this.spawnTimer = this.mode === 'score-blitz' ? 0.28 : 0.45;

    if (this.mode === 'score-blitz' && waveNum >= 2) {
      this.blitzTimeLeft = Math.min(240, this.blitzTimeLeft + 3);
      this.addPopup(this.px, this.py - 34, '+3S BLITZ EXTEND', '#C084FC');
    }

    // Soul Guard / Permanent Aegis brief sector grace
    if (
      (isBossWave && this.permUpgrades.shield > 0) ||
      this.skinId === 'SOUL GUARD'
    ) {
      this.invuln = Math.max(this.invuln, 1.5);
    }

    const biome = this.getCurrentBiome();
    if (isBossWave) {
      const boss = pickRandomizedBossForWave({
        wave: waveNum,
        isBossRush: this.bossRush,
        rng: () => this.rand(),
        usedBossIds: this.usedBossIds,
        lastBossId: this.lastBossId,
        practiceBossId: this.mode === 'boss-practice' ? this.practiceBossId : null,
      });
      this.currentWaveBossSpec = boss;
      this.bossIntroSpec = boss;
      this.bossIntroTimer = 2.9;
      this.waveBanner = null;
      this.waveBannerTimer = 0;
      this.emitEdgeRipple('top', 0.5, boss.threatColor);
      this.emitEdgeRipple('left', 0.5, boss.accentColor);
      this.emitEdgeRipple('right', 0.5, boss.accentColor);
      soundEngine.playBossIntro(boss.index);
      soundEngine.startBgm('boss');
    } else {
      this.currentWaveBossSpec = null;
      this.bossIntroSpec = null;
      this.bossIntroTimer = 0;
      const unlockedCount = getEnemyPoolForWave(waveNum).length;
      this.waveBanner =
        this.mode === 'score-blitz'
          ? `BLITZ WAVE ${String(waveNum).padStart(2, '0')} // ${biome.name}`
          : this.mode === 'daily-seed'
            ? `DAILY WAVE ${String(waveNum).padStart(2, '0')} // ${biome.name}`
            : waveNum === 1
              ? `WAVE 01 // ${biome.name} (${unlockedCount} FOES)`
              : `WAVE ${String(waveNum).padStart(2, '0')} // ${biome.name}`;
      this.waveBannerTimer = 2.0;
      this.emitEdgeRipple('top', 0.5, this.mode === 'score-blitz' ? '#C084FC' : biome.borderColor);
      soundEngine.playWaveStart();
      soundEngine.startBgm('arena');
    }

    if (waveNum >= 2 && this.mode !== 'boss-practice') {
      const unlockedHere = ROGUE_PERKS.filter((p) => p.unlockWave === waveNum);
      if (unlockedHere.length > 0) {
        this.sectorHazardBanner = `WAVE ${String(waveNum).padStart(2, '0')} UNLOCK // +${unlockedHere.length} ABILITIES ADDED TO DRAFT`;
        this.sectorHazardBannerTimer = 2.6;
      }
    }
  }

  public setKey(code: string, down: boolean) {
    if (down) {
      soundEngine.unlock();
      if (this.gameOver) {
        if (code === 'KeyR' && this.rebornsUsed < this.rebornsMax) {
          this.reborn();
        }
        return;
      }
      if (this.perkChoices) {
        if ((code === 'Digit1' || code === 'Numpad1') && this.perkChoices[0]) this.choosePerk(this.perkChoices[0].id);
        else if ((code === 'Digit2' || code === 'Numpad2') && this.perkChoices[1]) this.choosePerk(this.perkChoices[1].id);
        else if ((code === 'Digit3' || code === 'Numpad3') && this.perkChoices[2]) this.choosePerk(this.perkChoices[2].id);
        return;
      }
      if (this.bossIntroTimer > 0 && (code === 'Space' || code === 'Enter')) {
        this.dismissBossIntro();
        return;
      }
      const wasDown = this.keys.has(code);
      this.keys.add(code);
      if (!wasDown && (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE')) {
        this.triggerDash();
      } else if (!wasDown && code === 'KeyQ') {
        this.triggerNova();
      }
    } else {
      this.keys.delete(code);
    }
  }

  public clearKeys() {
    this.keys.clear();
    this.mouseFire = false;
    this.touchFire = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.gamepadFire = false;
    this.gamepadMoveX = 0;
    this.gamepadMoveY = 0;
    this.directDeltaX = 0;
    this.directDeltaY = 0;
  }

  public reborn(): boolean {
    if (!this.gameOver || this.rebornsUsed >= this.rebornsMax) return false;
    this.rebornsUsed += 1;
    this.gameOver = false;
    this.dyingTimer = 0;
    this.paused = false;
    this.hull = this.maxHull;
    this.invuln = 2.6;
    this.combo = 1;
    this.chilledTimer = 0;
    this.dashCharge = 1;
    this.px = ARENA_WIDTH / 2;
    this.py = ARENA_HEIGHT * 0.8;
    this.pvx = 0;
    this.pvy = 0;

    this.bullets = this.bullets.filter((b) => b.fromPlayer);
    this.arenaLasers = [];
    this.bossHazards = this.bossHazards.filter(
      (h) => h.kind !== 'artillery-zone' && h.kind !== 'lava-geyser' && h.kind !== 'acid-pool'
    );
    this.outerBeams = [];

    const boss = this.enemies.find((e) => e.kind === 'boss');
    if (boss) {
      boss.hp = Math.min(boss.maxHp, boss.hp + Math.round(boss.maxHp * 0.1));
    }

    this.shockwaves.push(
      {
        x: this.px,
        y: this.py,
        radius: 12,
        maxRadius: 340,
        color: '#38E8FF',
        life: 0.45,
        maxLife: 0.45,
      },
      {
        x: this.px,
        y: this.py,
        radius: 8,
        maxRadius: 220,
        color: '#FFFFFF',
        life: 0.32,
        maxLife: 0.32,
      }
    );
    this.emitEdgeRipple('top', 0.5, '#38E8FF');
    this.emitEdgeRipple('bottom', 0.5, '#38E8FF');
    this.emitEdgeRipple('left', 0.5, '#38E8FF');
    this.emitEdgeRipple('right', 0.5, '#38E8FF');
    this.burst(this.px, this.py, '#38E8FF', 24);
    this.waveBanner = `REBORN // HEARTS RESTORED (${this.rebornsMax - this.rebornsUsed} LEFT)`;
    this.waveBannerTimer = 2.2;
    this.addPopup(this.px, this.py - 28, 'REBORN!', '#38E8FF');
    soundEngine.playReborn();
    soundEngine.startBgm(boss ? 'boss' : 'arena');
    return true;
  }

  public triggerNova() {
    if (
      this.paused ||
      this.gameOver ||
      this.victory ||
      this.bossKillCinematic !== null ||
      this.dyingTimer > 0 ||
      this.bossIntroTimer > 0 ||
      this.perkChoices !== null
    ) {
      return;
    }
    if (this.novaCharge < 100) return;

    this.novaCharge = 0;
    this.invuln = Math.max(this.invuln, 1.15);
    this.frameStress = 1.0;
    if (this.shakeEnabled) this.shakeTime = 0.34;

    const nova = this.getActiveSkinFx().nova;
    const isRainbow = Boolean(nova.rainbow);
    const colA = isRainbow ? RAINBOW_FLAME_COLORS[0] : nova.primary;
    const colB = isRainbow ? RAINBOW_FLAME_COLORS[3] : nova.secondary;

    if (isRainbow) {
      this.shockwaves.push(
        {
          x: this.px,
          y: this.py,
          radius: 16,
          maxRadius: 460,
          color: RAINBOW_FLAME_COLORS[0],
          life: 0.48,
          maxLife: 0.48,
        },
        {
          x: this.px,
          y: this.py,
          radius: 12,
          maxRadius: 390,
          color: RAINBOW_FLAME_COLORS[2],
          life: 0.42,
          maxLife: 0.42,
        },
        {
          x: this.px,
          y: this.py,
          radius: 10,
          maxRadius: 320,
          color: RAINBOW_FLAME_COLORS[4],
          life: 0.36,
          maxLife: 0.36,
        }
      );
      this.emitEdgeRipple('top', 0.5, RAINBOW_FLAME_COLORS[0]);
      this.emitEdgeRipple('right', 0.5, RAINBOW_FLAME_COLORS[2]);
      this.emitEdgeRipple('bottom', 0.5, RAINBOW_FLAME_COLORS[3]);
      this.emitEdgeRipple('left', 0.5, RAINBOW_FLAME_COLORS[5]);
    } else {
      this.shockwaves.push(
        {
          x: this.px,
          y: this.py,
          radius: 16,
          maxRadius: 460,
          color: colA,
          life: 0.48,
          maxLife: 0.48,
        },
        {
          x: this.px,
          y: this.py,
          radius: 10,
          maxRadius: 320,
          color: colB,
          life: 0.36,
          maxLife: 0.36,
        }
      );
      this.emitEdgeRipple('top', 0.5, colA);
      this.emitEdgeRipple('bottom', 0.5, colA);
      this.emitEdgeRipple('left', 0.5, colB);
      this.emitEdgeRipple('right', 0.5, colB);
    }

    let cleared = 0;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (!b.fromPlayer && Math.hypot(b.x - this.px, b.y - this.py) < 260) {
        const bCol = isRainbow
          ? RAINBOW_FLAME_COLORS[cleared % RAINBOW_FLAME_COLORS.length]
          : cleared % 2 === 0
            ? colA
            : colB;
        this.burst(b.x, b.y, bCol, 2);
        this.bullets.splice(i, 1);
        cleared += 1;
      }
    }
    if (cleared > 0) {
      this.score += cleared * 15 * this.combo;
    }

    const isSoulBreaker = this.skinId === 'SOUL BREAKER';
    for (let h = this.bossHazards.length - 1; h >= 0; h--) {
      const hz = this.bossHazards[h];
      if (hz.maxHp > 0) {
        hz.hp -= isSoulBreaker ? 999 : 8;
        if (hz.hp <= 0) {
          this.burst(hz.x, hz.y, hz.color, 8);
          this.bossHazards.splice(h, 1);
        }
      }
    }

    for (let j = this.enemies.length - 1; j >= 0; j--) {
      const e = this.enemies[j];
      if (this.isBossShieldedByTether(e)) {
        this.notifyTetherShield(e.x, e.y);
        continue;
      }
      const baseNovaDmg = e.kind === 'boss' ? Math.min(18, Math.max(8, Math.round(e.maxHp * 0.14))) : 12;
      const soulBonus = isSoulBreaker
        ? e.kind === 'boss'
          ? Math.min(10, Math.round(e.maxHp * 0.08))
          : 10
        : 0;
      e.hp -= baseNovaDmg + soulBonus;
      e.flash = 0.14;
      const eCol = isRainbow
        ? RAINBOW_FLAME_COLORS[j % RAINBOW_FLAME_COLORS.length]
        : j % 2 === 0
          ? colA
          : colB;
      this.burst(e.x, e.y, eCol, isSoulBreaker ? 12 : 8);
      if (e.hp <= 0) this.killEnemy(j, true);
    }

    for (let t = this.bossTurrets.length - 1; t >= 0; t--) {
      this.damageBossTurret(t, isSoulBreaker ? 14 : 8);
    }

    for (let k = this.outerCompanions.length - 1; k >= 0; k--) {
      this.damageOuterCompanion(k, isSoulBreaker ? 9 : 5);
    }
    this.outerBeams = [];

    if (isSoulBreaker) {
      this.dashCharge = 1;
      this.parryCharge = Math.min(100, this.parryCharge + 25);
      for (const beamX of [this.px - 90, this.px, this.px + 90]) {
        const cx = Math.max(32, Math.min(ARENA_WIDTH - 32, beamX));
        this.shockwaves.push({
          x: cx,
          y: Math.max(90, this.py - 180),
          radius: 16,
          maxRadius: 210,
          color: '#E879F9',
          life: 0.38,
          maxLife: 0.38,
        });
        this.burst(cx, 180, '#38E8FF', 8);
      }
    }

    if (this.activePerks.has('nova-echo')) {
      this.novaCharge = Math.min(100, this.novaCharge + 18);
      this.pickups.push({
        x: Math.max(40, Math.min(ARENA_WIDTH - 40, this.px + (this.rand() - 0.5) * 60)),
        y: Math.max(60, this.py - 56),
        vy: 52,
        kind: 'overdrive',
        value: 20,
        life: 10,
      });
    }

    this.addPopup(this.px, this.py - 28, nova.label, colA);
    soundEngine.playNova();
    triggerHaptic('nova', this.hapticsEnabled);
  }

  public triggerDash() {
    if (
      this.paused ||
      this.gameOver ||
      this.victory ||
      this.bossKillCinematic !== null ||
      this.dyingTimer > 0 ||
      this.bossIntroTimer > 0 ||
      this.perkChoices
    ) {
      return;
    }
    if (this.dashCharge < 1 || this.dashTimer > 0) return;

    const velLen = Math.hypot(this.pvx, this.pvy);
    if (velLen > 20) {
      this.dashVx = (this.pvx / velLen) * 760;
      this.dashVy = (this.pvy / velLen) * 760;
    } else {
      let ix = this.touchMoveX + this.gamepadMoveX;
      let iy = this.touchMoveY + this.gamepadMoveY;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
      if (Math.hypot(ix, iy) < 0.08) {
        this.dashVx = 0;
        this.dashVy = -740;
      } else {
        const len = Math.max(1, Math.hypot(ix, iy));
        this.dashVx = (ix / len) * 760;
        this.dashVy = (iy / len) * 760;
      }
    }
    this.pvx = this.dashVx;
    this.pvy = this.dashVy;
    this.dashTimer = 0.24;
    this.invuln = Math.max(this.invuln, 0.34);
    this.chilledTimer = 0; // Dashing breaks Cryo chill!
    this.dashCharge = 0;
    this.lensingWaves.push({ x: this.px, y: this.py, r: 12, maxR: 320, strength: 1.5 });
    this.chromaticTimer = 0.35;
    this.phaseCloakTimer = 0.35;

    const isArwing = this.skinId === 'ARWING-64';
    const dashFx = this.getActiveSkinFx().dash;
    const dashCol = dashFx.rainbow
      ? RAINBOW_FLAME_COLORS[Math.floor(performance.now() / 110) % RAINBOW_FLAME_COLORS.length]
      : dashFx.primary;
    const dashEdgeCol = dashFx.rainbow ? RAINBOW_FLAME_COLORS[3] : dashFx.secondary;

    soundEngine.playDash(isArwing);
    triggerHaptic('dash', this.hapticsEnabled);
    this.burst(this.px, this.py, dashCol, 10);
    if (this.parryCharge >= 50) {
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 10,
        maxRadius: 44,
        color: '#FACC15',
        life: 0.22,
        maxLife: 0.22,
      });
    }
    this.emitEdgeRipple(
      this.px < ARENA_WIDTH / 2 ? 'left' : 'right',
      this.py / ARENA_HEIGHT,
      dashEdgeCol
    );

    // ARWING-64 Special Ability: BARREL ROLL PULSE (120px bullet clear + light graze)
    if (isArwing) {
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 12,
        maxRadius: 120,
        color: dashFx.primary,
        life: 0.3,
        maxLife: 0.3,
      });
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        if (!b.fromPlayer && Math.hypot(b.x - this.px, b.y - this.py) < 120) {
          this.burst(b.x, b.y, dashFx.secondary, 2);
          this.bullets.splice(i, 1);
        }
      }
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (Math.hypot(e.x - this.px, e.y - this.py) < 120) {
          e.hp -= 1.5;
          e.flash = 0.1;
          if (e.hp <= 0) this.killEnemy(j, true);
        }
      }
    }

    // SAMUS GUNSHIP Special Ability (#60): MORPH BOMB TRAIL
    if (this.skinId === 'SAMUS GUNSHIP') {
      if (this.samusBombs.length >= 4) this.samusBombs.shift();
      this.samusBombs.push({ x: this.px, y: this.py, fuse: 0.36, maxFuse: 0.36 });
      this.burst(this.px, this.py, '#4BF5FF', 5);
      this.addPopup(this.px, this.py - 28, 'MORPH BOMB!', '#4BF5FF');
    }

    // EPOCH JET Special Ability (#90): TIME GATE SHIFT on Dash
    if (this.skinId === 'EPOCH JET' && this.epochTimeCd <= 0) {
      this.epochTimeTimer = 3.0;
      this.epochTimeCd = 6.5;
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 14,
        maxRadius: 165,
        color: '#10B981',
        life: 0.32,
        maxLife: 0.32,
      });
      this.addPopup(this.px, this.py - 30, 'TIME GATE! 40% SLOW', '#10B981');
    }

    // === DASH ABILITY MODIFIERS ===
    if (this.activePerks.has('dash-reload')) {
      this.fireCd = 0;
      this.dashReloadTimer = 1.2;
    }

    if (this.activePerks.has('phantom-cloak')) {
      this.phaseVeilTimer = 1.4;
      this.addPopup(this.px, this.py - 32, 'PHASE VEIL', '#8B5CF6');
    }

    if (this.activePerks.has('mirror-decoy')) {
      if (this.holoDecoys.length >= 2) this.holoDecoys.shift();
      this.holoDecoys.push({ x: this.px, y: this.py, life: 1.5, maxLife: 1.5 });
    }

    if (this.activePerks.has('dash-spikes')) {
      for (const ox of [-12, 0, 12]) {
        this.bullets.push({
          x: this.px + ox,
          y: this.py + 8 + Math.abs(ox) * 0.4,
          vx: ox * 2.2,
          vy: 18,
          fromPlayer: true,
          isCaltrop: true,
          color: '#A78BFA',
          w: 7,
          h: 7,
          dmg: 0.85,
          life: 3.5,
        });
      }
    }

    if (this.activePerks.has('frost-dash')) {
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 10,
        maxRadius: 115,
        color: '#BAE6FD',
        life: 0.25,
        maxLife: 0.25,
      });
      for (const e of this.enemies) {
        if (!e.cloaked && e.kind !== 'boss' && Math.hypot(e.x - this.px, e.y - this.py) <= 115) {
          e.chillTimer = Math.max(e.chillTimer ?? 0, 2.2);
        }
      }
    }

    if (this.activePerks.has('twin-arc-dash')) {
      const nearFoes = this.enemies
        .map((e, idx) => ({ e, idx, d: Math.hypot(e.x - this.px, e.y - this.py) }))
        .filter((item) => !item.e.cloaked && item.d <= 130)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      const killedIndices: number[] = [];
      for (const item of nearFoes) {
        item.e.hp -= 1.1;
        item.e.flash = 0.09;
        this.lightningArcs.push({
          x1: this.px,
          y1: this.py,
          x2: item.e.x,
          y2: item.e.y,
          color: '#FDE047',
          life: 0.16,
          maxLife: 0.16,
        });
        if (item.e.hp <= 0) {
          killedIndices.push(item.idx);
        }
      }
      killedIndices.sort((a, b) => b - a);
      for (const idx of killedIndices) {
        this.killEnemy(idx, true);
      }
    }
  }

  private getCurrentMastery() {
    const runXp = this.runKills + this.runBosses * 15 + this.runElites * 3;
    return getShipMasteryInfo(this.baseMasteryXp + runXp);
  }

  public getHud(): ArenaHud {
    const boss = this.enemies.find((e) => e.kind === 'boss') ?? this.bossKillCinematic?.boss;
    const skin = this.getActiveSkin();
    const subSpec = getSubWeaponById(this.subWeaponId);
    const mastery = this.getCurrentMastery();
    const biome = this.getCurrentBiome();

    return {
      hull: this.hull,
      maxHull: this.maxHull,
      rebornsLeft: Math.max(0, this.rebornsMax - this.rebornsUsed),
      rebornsMax: this.rebornsMax,
      score: this.score,
      credits: this.credits,
      sector: this.sector,
      sectorProgress: computeWaveProgress(
        this.waveKills,
        this.waveTotal,
        boss && !this.bossKillCinematic ? boss.hp : 0,
        boss?.maxHp ?? 0
      ),
      combo: this.combo,
      dashCharge: this.dashCharge,
      novaCharge: Math.round(this.novaCharge),
      parryCharge: Math.round(this.parryCharge),
      grazeCount: this.grazeCount,
      companionsBroken: this.companionsBroken,
      overdriveTimer: this.overdriveTimer,
      frenzyTimer: this.frenzyTimer,
      anomalyActive: Boolean(this.anomalyGate),
      waveBanner: this.waveBannerTimer > 0 ? this.waveBanner : null,
      bossHp: boss && !this.bossKillCinematic ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      bossName: boss?.bossSpec?.name ?? null,
      bossLairName: boss?.bossSpec?.lairName ?? null,
      bossLairAccent:
        this.activeLairBossSpec && this.bossLairBlend > 0.01
          ? lerpHexColor(biome.borderColor, this.activeLairBossSpec.lairAccent, this.bossLairBlend)
          : null,
      bossAbility: boss?.bossSpec?.abilityName ?? null,
      bossIntro: this.bossIntroTimer > 0 ? this.bossIntroSpec : null,
      bossEnraged: Boolean(boss && boss.hp < boss.maxHp * 0.5),
      bossTurretsLeft: this.bossTurrets.length,
      bossTurretsTotal: this.bossTurretTotal,
      bossStaggered: this.bossStaggerTimer > 0,
      activeAbilityLabel: skin.specialAbility?.name ?? null,
      determinationUsed: this.determinationUsed,
      unlockedVariantsCount: getEnemyPoolForWave(this.sector).length,
      activePerks: Array.from(this.activePerks).map((id) => {
        const spec = ROGUE_PERKS.find((p) => p.id === id)!;
        return {
          id,
          tag: spec.tag,
          color: spec.color,
          name: spec.name,
          desc: spec.desc,
          unlockWave: spec.unlockWave,
        };
      }),
      perkChoices: this.perkChoices,
      unlockedAbilitiesCount: ROGUE_PERKS.filter((p) => p.unlockWave <= this.sector).length,
      totalAbilitiesCount: ROGUE_PERKS.length,
      frameStress: this.frameStress,
      mode: this.mode,
      dailySeedDate: this.mode === 'daily-seed' ? this.dailySeedDate : null,
      biomeName: biome.name,
      biomeColor: biome.borderColor,
      blitzTimeLeft: this.mode === 'score-blitz' ? Math.ceil(this.blitzTimeLeft) : null,
      blitzEnded: this.blitzEnded,
      subWeaponId: this.subWeaponId,
      subWeaponName: subSpec.name,
      subWeaponColor: subSpec.color,
      masteryTier: mastery.tier,
      masteryTitle: mastery.title,
      masteryColor: mastery.color,
      sectorHazardBanner: this.sectorHazardBannerTimer > 0 ? this.sectorHazardBanner : null,
      gameOver: this.gameOver,
      victory: this.victory,
      demoComplete: this.demoComplete,
      loopCount: this.loopCount,
      practiceBossId: this.practiceBossId,
      bossKillCinematic: this.bossKillCinematic
        ? {
            bossName: this.bossKillCinematic.boss.bossSpec?.name ?? 'SECTOR DREADNOUGHT',
            bossTitle: this.bossKillCinematic.boss.bossSpec?.title ?? 'HOSTILE CORE',
            deathTitle: this.bossKillCinematic.deathTitle,
            progress: Math.max(
              0,
              Math.min(1, 1 - this.bossKillCinematic.timer / this.bossKillCinematic.maxTimer)
            ),
            explosionRatio: Math.max(
              0.5,
              1 - this.bossKillCinematic.explosionWindow / this.bossKillCinematic.maxTimer
            ),
            accentColor: this.bossKillCinematic.boss.bossSpec?.threatColor ?? '#FACC15',
          }
        : null,
    };
  }

  public repairHull(cost: number): boolean {
    if (
      this.mode === 'glass-cannon' ||
      this.frenzyTimer > 0 ||
      this.credits < cost ||
      this.hull >= this.maxHull
    ) {
      soundEngine.playError();
      return false;
    }
    this.credits -= cost;
    this.hull = Math.min(this.maxHull, this.hull + 4);
    soundEngine.playPickup('repair');
    return true;
  }

  public buyUpgrade(key: keyof ArenaUpgrades, cost: number, maxLevel: number): boolean {
    if (this.mode === 'glass-cannon' && key === 'hullPlatingLevel') {
      soundEngine.playError();
      return false;
    }
    if (this.credits < cost || this.upgrades[key] >= maxLevel) {
      soundEngine.playError();
      return false;
    }
    this.credits -= cost;
    this.upgrades[key] += 1;
    if (key === 'hullPlatingLevel') {
      this.maxHull += 2;
      this.hull = Math.min(this.maxHull, this.hull + 2);
    }
    soundEngine.playPurchase();
    return true;
  }

  public update(dt: number) {
    const cdt = Math.min(dt, 0.05);
    const parallaxX = (ARENA_WIDTH * 0.5 - this.px) * 0.1;
    const terrainSpd = 58 + Math.max(0, Math.min(28, -this.pvy * 0.08));
    this.terrainScroll +=
      terrainSpd *
      (this.overdriveTimer > 0 ? 1.32 : 1) *
      (this.frenzyTimer > 0 ? 1.45 : 1) *
      cdt;

    for (let i = 0; i < this.pHorizZ.length; i++) {
      let z = this.pHorizZ[i] - terrainSpd * 0.014 * cdt;
      if (z <= 0.8) z += 3.4;
      this.pHorizZ[i] = z;
    }

    for (const cr of this.craters) {
      cr.y += terrainSpd * 0.9 * cdt;
      if (cr.y >= ARENA_HEIGHT + 40) {
        cr.y = -cr.sz - 20;
        cr.baseX = 85 + Math.random() * (ARENA_WIDTH - 170);
      }
    }

    for (const s of this.stars) {
      s.y += s.speed * cdt;
      if (s.y > ARENA_HEIGHT) {
        s.y = -4;
        s.baseX = 4 + Math.random() * (ARENA_WIDTH - 8);
      }
      s.x = s.baseX + parallaxX * (s.layer * 0.35);
    }

    for (const cl of this.clouds) {
      cl.y += cl.speed * cdt * 1.5;
      if (cl.y > ARENA_HEIGHT + cl.radius) {
        cl.y = -cl.radius;
        cl.x = Math.random() * ARENA_WIDTH;
      }
    }

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - cdt);
    if (this.frameStress > 0) this.frameStress = Math.max(0, this.frameStress - cdt * 1.4);
    for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
      this.muzzleFlashes[i].life -= cdt;
      if (this.muzzleFlashes[i].life <= 0) this.muzzleFlashes.splice(i, 1);
    }
    for (let i = this.barrelSparks.length - 1; i >= 0; i--) {
      const sp = this.barrelSparks[i];
      sp.life -= cdt;
      if (sp.life <= 0) {
        this.barrelSparks.splice(i, 1);
      } else {
        sp.x += sp.vx * cdt;
        sp.y += sp.vy * cdt;
      }
    }
    if (this.waveBannerTimer > 0) this.waveBannerTimer = Math.max(0, this.waveBannerTimer - cdt);

    for (let i = this.edgeRipples.length - 1; i >= 0; i--) {
      this.edgeRipples[i].life -= cdt;
      if (this.edgeRipples[i].life <= 0) this.edgeRipples.splice(i, 1);
    }
    for (let i = this.outerParticles.length - 1; i >= 0; i--) {
      const op = this.outerParticles[i];
      op.x += op.vx * cdt;
      op.y += op.vy * cdt;
      op.life -= cdt;
      if (op.life <= 0) this.outerParticles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 26 * cdt;
      ft.life -= cdt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= cdt;
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }

    if (this.biomeTransitionTimer > 0) {
      this.biomeTransitionTimer = Math.max(0, this.biomeTransitionTimer - cdt);
    }

    // 5 Pop Illusions update logic
    if (this.chromaticTimer > 0) this.chromaticTimer = Math.max(0, this.chromaticTimer - cdt);
    if (this.scanlineGlitchTimer > 0) this.scanlineGlitchTimer = Math.max(0, this.scanlineGlitchTimer - cdt);
    if (this.phaseCloakTimer > 0) this.phaseCloakTimer = Math.max(0, this.phaseCloakTimer - cdt);

    for (let i = this.lensingWaves.length - 1; i >= 0; i--) {
      const lw = this.lensingWaves[i];
      lw.r += (lw.maxR - lw.r) * 14 * cdt;
      if (lw.r >= lw.maxR - 2) this.lensingWaves.splice(i, 1);
    }

    for (let i = this.mirageEchoes.length - 1; i >= 0; i--) {
      const me = this.mirageEchoes[i];
      me.alpha -= cdt * 3.5;
      if (me.alpha <= 0) this.mirageEchoes.splice(i, 1);
    }

    if (this.dashTimer > 0 && Math.random() < 0.7) {
      this.mirageEchoes.push({
        x: this.px + (Math.random() - 0.5) * 16,
        y: this.py + (Math.random() - 0.5) * 16,
        angle: this.bank,
        alpha: 0.8,
        skin: this.getActiveSkin(),
        custom: this.skinCustomization,
      });
      this.chromaticTimer = Math.max(this.chromaticTimer, 0.28);
      this.phaseCloakTimer = Math.max(this.phaseCloakTimer, 0.3);
    }

    const activeBossCheck = this.enemies.find((e) => e.kind === 'boss');
    if (this.hull <= this.maxHull * 0.3 || (activeBossCheck && activeBossCheck.hp < activeBossCheck.maxHp * 0.4)) {
      if (Math.random() < 0.15) this.scanlineGlitchTimer = 0.2;
    }

    if (!this.paused) {
      const curBoss = this.enemies.find((e) => e.kind === 'boss');
      const targetSpec = curBoss?.bossSpec ?? (this.bossIntroTimer > 0 ? this.bossIntroSpec : null);
      if (targetSpec) {
        this.activeLairBossSpec = targetSpec;
      }
      const targetDominance = computeBossDominanceTarget(
        curBoss?.hp ?? 0,
        curBoss?.maxHp ?? 0,
        this.bossIntroTimer > 0
      );
      this.bossLairBlend = stepBossDominance(this.bossLairBlend, targetDominance, cdt);
      if (this.bossLairBlend <= 0 && !targetSpec) {
        this.activeLairBossSpec = null;
      }
    }

    if (this.paused || this.gameOver || this.victory || this.perkChoices !== null) return;

    // Dramatic Boss Introduction pause sequence
    if (this.bossIntroTimer > 0) {
      this.bossIntroTimer = Math.max(0, this.bossIntroTimer - cdt);
      if (this.bossIntroTimer <= 0) {
        this.bossIntroSpec = null;
      }
      return;
    }

    // Cinematic Multi-Stage Boss Kill Execution Sequence (~2.35s)
    if (this.bossKillCinematic) {
      const cin = this.bossKillCinematic;
      if (cin.hitstop > 0) {
        cin.hitstop = Math.max(0, cin.hitstop - cdt);
        return;
      }

      const slowDt = cdt * 0.28;
      this.updateParticles(slowDt);
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= slowDt * 1.4;
        if (sw.life <= 0) {
          this.shockwaves.splice(i, 1);
        } else {
          sw.radius = 12 + (sw.maxRadius - 12) * (1 - sw.life / sw.maxLife);
        }
      }

      cin.timer -= cdt;
      const b = cin.boss;
      const sig = b.bossSpec?.signature;
      const accent = b.bossSpec?.threatColor ?? '#FACC15';
      const secondary = b.bossSpec?.accentColor ?? '#38E8FF';
      const preDuration = Math.max(0.1, cin.maxTimer - cin.explosionWindow);
      const preProg = Math.max(
        0,
        Math.min(1, (cin.maxTimer - cin.timer) / preDuration)
      );

      if (cin.timer > cin.explosionWindow) {
        cin.burstCd -= cdt;
        if (cin.burstCd <= 0) {
          cin.burstCd = cin.preBurstInterval;
          const fx = spawnBossDeathTickFx(
            sig,
            b.x,
            b.y,
            b.radius,
            preProg,
            accent,
            secondary
          );
          for (const p of fx.particles) {
            this.particles.push({ ...p, maxLife: p.life });
          }
          if (this.particles.length > 260) {
            this.particles.splice(0, this.particles.length - 260);
          }
          for (const sw of fx.shockwaves) {
            this.shockwaves.push({ ...sw, maxLife: sw.life });
          }
          fx.playSfx();
          if (this.shakeEnabled) this.shakeTime = Math.max(this.shakeTime, 0.16);
        }
      } else if (!cin.exploded) {
        cin.exploded = true;
        soundEngine.playBossDefeat();
        if (this.mode !== 'boss-rush') {
          soundEngine.startBgm('arena');
        }
        const detFx = spawnBossDeathDetonationFx(sig, b.x, b.y, accent, secondary);
        detFx.playSfx();
        this.frameStress = 1.0;
        if (this.shakeEnabled) this.shakeTime = cin.detonationShake;
        for (const sw of detFx.shockwaves) {
          this.shockwaves.push({ ...sw, maxLife: sw.life });
        }
        for (const p of detFx.particles) {
          this.particles.push({ ...p, maxLife: p.life });
        }
        if (this.particles.length > 260) {
          this.particles.splice(0, this.particles.length - 260);
        }
        for (const er of detFx.edgeRipples) {
          this.emitEdgeRipple(er.edge, er.normPos, er.color);
        }
        this.addPopup(b.x, b.y - 36, detFx.popupText, detFx.popupColor);
        triggerHaptic('nova', this.hapticsEnabled);
      }

      if (cin.timer <= 0) {
        this.bossKillCinematic = null;
        this.pendingPerkAfterBoss = false;
        this.waveClearDelay = 0;
        const isDemoSector1Clear =
          DEMO_MODE &&
          this.mode !== 'boss-practice' &&
          this.mode !== 'score-blitz' &&
          (this.bossRush || this.sector >= 3);
        const isCampaignFinale =
          !this.bossRush &&
          this.mode !== 'score-blitz' &&
          this.mode !== 'boss-practice' &&
          this.sector === 60 &&
          this.loopCount === 1;
        if (isDemoSector1Clear || this.mode === 'boss-practice' || isCampaignFinale) {
          if (isDemoSector1Clear) {
            this.demoComplete = true;
          }
          if (isCampaignFinale) {
            this.runCampaignsCleared = 1;
          }
          this.flushProgress(this.sector);
          this.victory = true;
          soundEngine.playDetermination();
          soundEngine.stopBgm();
        } else {
          this.openPerkDraft(this.sector + 1);
        }
      }
      return;
    }

    // Play 1.25s skin-unique death animation before showing Game Over modal
    if (this.dyingTimer > 0) {
      this.dyingTimer = Math.max(0, this.dyingTimer - cdt);
      this.updateParticles(cdt);
      this.updateBullets(cdt);
      if (this.dyingTimer <= 0) {
        this.gameOver = true;
        soundEngine.stopBgm();
        this.flushProgress(this.sector);
      }
      return;
    }

    if (this.mode === 'score-blitz' && !this.blitzEnded) {
      this.blitzTimeLeft = Math.max(0, this.blitzTimeLeft - cdt);
      if (this.blitzTimeLeft <= 0) {
        this.blitzEnded = true;
        this.rebornsUsed = this.rebornsMax;
        this.bullets = this.bullets.filter((b) => b.fromPlayer);
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 16,
          maxRadius: 420,
          color: '#C084FC',
          life: 0.5,
          maxLife: 0.5,
        });
        this.addPopup(this.px, this.py - 28, 'TIME UP! BLITZ CLEAR', '#C084FC');
        this.gameOver = true;
        soundEngine.playDetermination();
        soundEngine.stopBgm();
        this.flushProgress(this.sector);
        return;
      }
    }

    if (this.invuln > 0) this.invuln -= cdt;
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - cdt);
    if (this.frenzyTimer > 0) {
      this.frenzyTimer = Math.max(0, this.frenzyTimer - cdt);
      if (this.frenzyTimer <= 0) {
        this.addPopup(this.px, this.py - 26, 'FRENZY COMPLETE', '#FACC15');
      }
    }
    if (this.parryPopupCd > 0) this.parryPopupCd = Math.max(0, this.parryPopupCd - cdt);
    if (this.chilledTimer > 0) this.chilledTimer = Math.max(0, this.chilledTimer - cdt);
    if (this.dashReloadTimer > 0) this.dashReloadTimer = Math.max(0, this.dashReloadTimer - cdt);
    if (this.phaseVeilTimer > 0) this.phaseVeilTimer = Math.max(0, this.phaseVeilTimer - cdt);
    if (this.adrenalineTimer > 0) this.adrenalineTimer = Math.max(0, this.adrenalineTimer - cdt);
    if (this.chronoGrazeCd > 0) this.chronoGrazeCd = Math.max(0, this.chronoGrazeCd - cdt);
    if (this.chronoSlowTimer > 0) this.chronoSlowTimer = Math.max(0, this.chronoSlowTimer - cdt);
    if (this.orbitalBitCd > 0) this.orbitalBitCd = Math.max(0, this.orbitalBitCd - cdt);
    if (this.pacFrenzyTimer > 0) this.pacFrenzyTimer = Math.max(0, this.pacFrenzyTimer - cdt);
    if (this.epochTimeTimer > 0) this.epochTimeTimer = Math.max(0, this.epochTimeTimer - cdt);
    if (this.epochTimeCd > 0) this.epochTimeCd = Math.max(0, this.epochTimeCd - cdt);

    // Tick SAMUS GUNSHIP Morph Bombs
    for (let bi = this.samusBombs.length - 1; bi >= 0; bi--) {
      const bomb = this.samusBombs[bi];
      bomb.fuse -= cdt;
      if (bomb.fuse <= 0) {
        this.samusBombs.splice(bi, 1);
        this.shockwaves.push(
          {
            x: bomb.x,
            y: bomb.y,
            radius: 10,
            maxRadius: 110,
            color: '#FFAE2B',
            life: 0.28,
            maxLife: 0.28,
          },
          {
            x: bomb.x,
            y: bomb.y,
            radius: 6,
            maxRadius: 68,
            color: '#4BF5FF',
            life: 0.22,
            maxLife: 0.22,
          }
        );
        this.burst(bomb.x, bomb.y, '#FFAE2B', 10);
        soundEngine.playEnemyKill(2);
        for (let eb = this.bullets.length - 1; eb >= 0; eb--) {
          const bul = this.bullets[eb];
          if (!bul.fromPlayer && Math.hypot(bul.x - bomb.x, bul.y - bomb.y) <= 72) {
            this.burst(bul.x, bul.y, '#4BF5FF', 2);
            this.bullets.splice(eb, 1);
          }
        }
        for (let ej = this.enemies.length - 1; ej >= 0; ej--) {
          const foe = this.enemies[ej];
          if (!foe.cloaked && Math.hypot(foe.x - bomb.x, foe.y - bomb.y) <= 110 + foe.radius) {
            if (this.isBossShieldedByTether(foe)) {
              this.notifyTetherShield(foe.x, foe.y);
              continue;
            }
            foe.hp -= 2.4;
            foe.flash = 0.09;
            if (foe.hp <= 0) this.killEnemy(ej, true);
          }
        }
        for (let ai = this.asteroids.length - 1; ai >= 0; ai--) {
          const ast = this.asteroids[ai];
          if (Math.hypot(ast.x - bomb.x, ast.y - bomb.y) <= 110 + ast.radius) {
            ast.hp -= 2.4;
            ast.flash = 0.08;
            if (ast.hp <= 0) this.shatterAsteroid(ai, true);
          }
        }
      }
    }

    if (this.activePerks.has('hyper-regen-nova') && this.enemies.length > 0 && this.novaCharge < 100) {
      this.novaCharge = Math.min(100, this.novaCharge + 1.6 * cdt);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= cdt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    // Recharge Phase-Dash (1.45s base, accelerated by Thrusters, perks & BLUE FALCON boost)
    if (this.dashCharge < 1) {
      const falconDashMult = this.skinId === 'BLUE FALCON' ? 1.15 : 1;
      const swiftMult = this.activePerks.has('swift-thrusters') ? 1.15 : 1;
      const odDashMult =
        this.activePerks.has('overdrive-extender') && this.overdriveTimer > 0 ? 1.2 : 1;
      const zenithDashMult =
        this.activePerks.has('zenith-harmony') &&
        (this.hull >= this.maxHull || this.mode === 'glass-cannon')
          ? 1.1
          : 1;
      const rechargeRate =
        (1 / 1.45) *
        (1 + (this.upgrades.thrusterLevel - 1) * 0.14) *
        falconDashMult *
        swiftMult *
        odDashMult *
        zenithDashMult;
      this.dashCharge = Math.min(1, this.dashCharge + rechargeRate * cdt);
    }

    // High-Speed Aerospace Flight Physics (Boosted responsiveness + Gamepad + Direct Flight Pad)
    let ix = this.touchMoveX + this.gamepadMoveX;
    let iy = this.touchMoveY + this.gamepadMoveY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
    const iMag = Math.hypot(ix, iy);
    if (iMag > 1) {
      ix /= iMag;
      iy /= iMag;
    }

    const isDashing = this.dashTimer > 0;
    const swiftMoveMult = this.activePerks.has('swift-thrusters') ? 1.12 : 1;
    const thrusterMult = (1 + (this.upgrades.thrusterLevel - 1) * 0.09) * swiftMoveMult;
    const chillMult = this.chilledTimer > 0 ? 0.68 : 1.0;
    const accel = (isDashing ? 5100 : 3450) * thrusterMult * chillMult;
    const maxSpd = (isDashing ? 690 : 415) * thrusterMult * chillMult;
    const drag = isDashing ? 4.6 : 7.8;

    this.pvx += ix * accel * cdt;
    this.pvy += iy * accel * cdt;
    const damp = Math.exp(-drag * cdt);
    this.pvx *= damp;
    this.pvy *= damp;

    const spdSq = this.pvx * this.pvx + this.pvy * this.pvy;
    if (spdSq > maxSpd * maxSpd) {
      const s = maxSpd / Math.sqrt(spdSq);
      this.pvx *= s;
      this.pvy *= s;
    }

    this.px += this.pvx * cdt;
    this.py += this.pvy * cdt;

    if (this.directDeltaX !== 0 || this.directDeltaY !== 0) {
      const gain = 2.6 * chillMult;
      const ddx = this.directDeltaX * gain;
      const ddy = this.directDeltaY * gain;
      this.px += ddx;
      this.py += ddy;
      this.pvx = Math.max(-maxSpd, Math.min(maxSpd, this.pvx + (ddx / Math.max(0.016, cdt)) * 0.22));
      this.directDeltaX = 0;
      this.directDeltaY = 0;
    }

    if (this.px < 24) {
      this.px = 24;
      this.pvx = 0;
    } else if (this.px > ARENA_WIDTH - 24) {
      this.px = ARENA_WIDTH - 24;
      this.pvx = 0;
    }
    if (this.py < 54) {
      this.py = 54;
      this.pvy = 0;
    } else if (this.py > ARENA_HEIGHT - 32) {
      this.py = ARENA_HEIGHT - 32;
      this.pvy = 0;
    }

    const targetBankRad = ((this.pvx / Math.max(1, maxSpd)) * 16 * Math.PI) / 180;
    this.bank += (targetBankRad - this.bank) * Math.min(1, cdt * 15);

    if (isDashing) {
      this.dashTimer = Math.max(0, this.dashTimer - cdt);
      this.dashGhosts.push({
        x: this.px,
        y: this.py,
        angle: this.bank,
        life: 0.18,
        maxLife: 0.18,
      });
    }

    for (let i = this.dashGhosts.length - 1; i >= 0; i--) {
      this.dashGhosts[i].life -= cdt;
      if (this.dashGhosts[i].life <= 0) this.dashGhosts.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= cdt;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
      } else {
        sw.radius = 12 + (sw.maxRadius - 12) * (1 - sw.life / sw.maxLife);
      }
    }

    const targetThrust =
      5 +
      Math.max(-2, Math.min(14, -this.pvy * 0.05)) +
      Math.abs(this.pvx) * 0.025 +
      (isDashing ? 12 : 0);
    this.thrust += (targetThrust - this.thrust) * Math.min(1, cdt * 14);

    // Custom Flight Trail Particles (from Ship Customizer / Skin)
    this.trailCd -= cdt;
    if (this.trailCd <= 0 && (Math.hypot(this.pvx, this.pvy) > 35 || this.dashTimer > 0)) {
      this.trailCd = 0.055;
      const trailFx = getResolvedTrailFx(this.skinId as any, this.skinCustomization);
      const newTrailParticles = spawnCustomTrailParticles(
        trailFx,
        this.px,
        this.py + 16,
        performance.now() / 1000,
        this.shotIndex
      );
      for (const tp of newTrailParticles) {
        this.customTrailParticles.push(tp);
      }
    }

    for (let i = this.customTrailParticles.length - 1; i >= 0; i--) {
      const p = this.customTrailParticles[i];
      p.x += p.vx * cdt;
      p.y += p.vy * cdt;
      p.life -= cdt;
      if (p.life <= 0) this.customTrailParticles.splice(i, 1);
    }

    // NYAN CAT Special Ability: Light Rainbow Spark Trail (rebalanced)
    if (this.skinId === 'NYAN CAT') {
      this.nyanTrailCd -= cdt;
      if (this.nyanTrailCd <= 0 && (Math.hypot(this.pvx, this.pvy) > 65 || this.dashTimer > 0)) {
        this.nyanTrailCd = 0.13;
        const col = RAINBOW_FLAME_COLORS[Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length)];
        this.bullets.push({
          x: this.px,
          y: this.py + 16,
          vx: (Math.random() - 0.5) * 20,
          vy: 140,
          fromPlayer: true,
          color: col,
          w: 6,
          h: 6,
          dmg: 0.4,
          kind: 'rainbow-trail',
          life: 0.4,
        });
      }
    }

    if (this.grazePopupCd > 0) this.grazePopupCd -= cdt;
    if (this.counterBoltCd > 0) this.counterBoltCd -= cdt;

    // Delayed Quantum Echo bolts
    for (let i = this.delayedEchoes.length - 1; i >= 0; i--) {
      const de = this.delayedEchoes[i];
      de.delay -= cdt;
      if (de.delay <= 0) {
        this.delayedEchoes.splice(i, 1);
        this.bullets.push({
          x: this.px,
          y: this.py - 16,
          vx: 0,
          vy: -720,
          fromPlayer: true,
          color: '#C084FC',
          w: 5,
          h: 13,
          dmg: 0.65,
        });
      }
    }

    // Fire upward on AUTO-FIRE, SPACE, ENTER, Z, Mouse Hold, or Touch Fire
    this.fireCd -= cdt;
    const manualFire =
      this.keys.has('Space') ||
      this.keys.has('Enter') ||
      this.keys.has('KeyZ') ||
      this.mouseFire ||
      this.touchFire ||
      this.gamepadFire;
    if (this.skinId === 'BLUE BOMBER') {
      if (this.autoFire || manualFire) {
        this.busterCharge = Math.min(1, this.busterCharge + cdt * 0.95);
      } else {
        this.busterCharge = Math.max(0, this.busterCharge - cdt * 0.6);
      }
    }
    if ((this.autoFire || manualFire) && this.fireCd <= 0) {
      this.fireWeapons();
      const odMult = this.overdriveTimer > 0 ? 1.28 : 1;
      const magnetRateMult = this.activePerks.has('graze-magnet') ? 1.1 : 1;
      const glassRateMult = this.mode === 'glass-cannon' ? 1.25 : 1;
      const dashReloadMult = this.dashReloadTimer > 0 ? 1.25 : 1;
      const adrenalineMult = this.adrenalineTimer > 0 ? 1.12 : 1;
      const momentumFrac = this.activePerks.has('momentum-fire')
        ? Math.min(1, Math.hypot(this.pvx, this.pvy) / 380)
        : 0;
      const momentumMult = 1 + momentumFrac * 0.14;
      const zenithRateMult =
        this.activePerks.has('zenith-harmony') &&
        (this.hull >= this.maxHull || this.mode === 'glass-cannon')
          ? 1.1
          : 1;
      const heavyRateMult = this.activePerks.has('heavy-caliber') ? 0.94 : 1;
      const permRateMult = 1 - this.permUpgrades.fireRate * 0.06;
      const upgRateMult = 1 / (1 + (this.upgrades.fireRateLevel - 1) * 0.14);
      this.fireCd =
        (0.16 * Math.max(0.55, permRateMult) * upgRateMult) /
        (odMult *
          magnetRateMult *
          glassRateMult *
          dashReloadMult *
          adrenalineMult *
          momentumMult *
          zenithRateMult *
          heavyRateMult);
    }

    // Sonic Pulse Ring (Wave 5 unlock): emits 78px wave every 3.5s while firing
    if (this.activePerks.has('pulse-ring') && (this.autoFire || manualFire)) {
      this.pulseRingCd -= cdt;
      if (this.pulseRingCd <= 0) {
        this.pulseRingCd = 3.5;
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 10,
          maxRadius: 78,
          color: '#C084FC',
          life: 0.24,
          maxLife: 0.24,
        });
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (!e.cloaked && Math.hypot(e.x - this.px, e.y - this.py) <= 78 + e.radius) {
            e.hp -= 0.7;
            e.flash = 0.07;
            if (e.hp <= 0) this.killEnemy(j, true);
          }
        }
      }
    }

    // Wave Spawner (Double spawns during Anomaly Frenzy Trial!)
    const isBossWaveNow = this.isBossWaveFor(this.sector);
    const frenzyActive = this.frenzyTimer > 0;
    if (frenzyActive && !isBossWaveNow && this.waveSpawned >= this.waveTotal && this.enemies.length < 8) {
      this.waveTotal += 1;
    }

    if (this.waveSpawned < this.waveTotal) {
      this.spawnTimer -= cdt * (frenzyActive ? 2.0 : 1.0);
      const baseMaxActive = Math.min(
        this.mode === 'score-blitz' ? 12 : 10,
        (this.mode === 'score-blitz' ? 5 : 4) + Math.floor(this.sector * 0.7)
      );
      const maxActive = frenzyActive ? baseMaxActive + 4 : baseMaxActive;
      if (this.spawnTimer <= 0 && this.enemies.length < maxActive) {
        this.spawnWaveEnemy();
        this.waveSpawned += 1;
        this.spawnTimer = isBossWaveNow
          ? 999
          : Math.max(
              this.mode === 'score-blitz' ? 0.26 : 0.38,
              (this.difficulty === 'VOID-HARD' ? 0.65 : this.mode === 'score-blitz' ? 0.62 : 0.85) -
                this.sector * 0.02
            );
      }
    } else if (this.enemies.length === 0) {
      this.waveClearDelay += cdt;
      if (this.waveClearDelay >= (this.mode === 'score-blitz' ? 0.65 : 1.1)) {
        const shouldDraft =
          this.pendingPerkAfterBoss ||
          (this.mode === 'score-blitz' ? this.sector % 2 === 0 : true);
        if (shouldDraft) {
          this.openPerkDraft(this.sector + 1);
        } else {
          this.startWave(this.sector + 1);
        }
      }
    }

    if (this.sectorHazardBannerTimer > 0) {
      this.sectorHazardBannerTimer = Math.max(0, this.sectorHazardBannerTimer - cdt);
    }
    if (this.tetherPopupCd > 0) {
      this.tetherPopupCd = Math.max(0, this.tetherPopupCd - cdt);
    }

    // Orbit Saws Sub-Weapon: rotating blades shred enemies & parry projectiles
    if (this.subWeaponId === 'orbit-saws') {
      this.sawAngle += cdt * 4.4;
      if (this.sawParryCd > 0) this.sawParryCd -= cdt;
      for (const e of this.enemies) {
        if (e.sawHitCd && e.sawHitCd > 0) e.sawHitCd -= cdt;
      }
      for (let b = 0; b < 2; b++) {
        const ang = this.sawAngle + b * Math.PI;
        const sx = this.px + Math.cos(ang) * 40;
        const sy = this.py + Math.sin(ang) * 40;

        for (let h = this.bossHazards.length - 1; h >= 0; h--) {
          const hz = this.bossHazards[h];
          if (hz.maxHp > 0 && Math.hypot(sx - hz.x, sy - hz.y) <= hz.radius + 11) {
            hz.hp -= 1.2 * cdt * 10;
            hz.flash = 0.06;
            if (hz.hp <= 0) {
              this.burst(hz.x, hz.y, '#FFFFFF', 10);
              this.bossHazards.splice(h, 1);
              soundEngine.playEnemyKill(2);
            }
          }
        }

        for (let t = this.bossTurrets.length - 1; t >= 0; t--) {
          const tur = this.bossTurrets[t];
          if (!tur) continue;
          if (Math.hypot(sx - tur.x, sy - tur.y) <= tur.hitRadius + 8) {
            this.damageBossTurret(t, 0.9 * cdt * 12);
          }
        }

        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (e.cloaked || (e.sawHitCd ?? 0) > 0) continue;
          if (Math.hypot(sx - e.x, sy - e.y) <= e.radius + 11) {
            e.sawHitCd = 0.2;
            if (this.isBossShieldedByTether(e)) {
              this.notifyTetherShield(sx, sy);
              continue;
            }
            e.hp -= 0.9;
            e.flash = 0.07;
            this.burst(sx, sy, '#4ADE80', 4);
            if (e.hp <= 0) {
              this.killEnemy(j, true);
            } else {
              soundEngine.playEnemyHit();
            }
          }
        }

        for (let aIdx = this.asteroids.length - 1; aIdx >= 0; aIdx--) {
          const ast = this.asteroids[aIdx];
          if (Math.hypot(sx - ast.x, sy - ast.y) <= ast.radius + 10) {
            ast.hp -= 1.2;
            ast.flash = 0.07;
            if (ast.hp <= 0) {
              this.shatterAsteroid(aIdx, true);
            }
          }
        }

        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const eb = this.bullets[bi];
          if (eb.fromPlayer || eb.kind === 'mine' || eb.kind === 'mortar') continue;
          if (Math.hypot(sx - eb.x, sy - eb.y) <= 13) {
            this.bullets.splice(bi, 1);
            this.burst(sx, sy, '#4ADE80', 3);
            this.score += 15 * this.combo * this.getScoreMult();
            if (this.sawParryCd <= 0) {
              this.sawParryCd = 0.14;
              soundEngine.playSawParry();
            }
          }
        }
      }
    }

    // Aegis Satellite Orbital Shield Bit (Wave 6 unlock)
    if (this.activePerks.has('orbital-shield-bit')) {
      this.orbitalBitAngle -= cdt * 2.6;
      if (this.orbitalBitCd <= 0) {
        const bx = this.px + Math.cos(this.orbitalBitAngle) * 30;
        const by = this.py + Math.sin(this.orbitalBitAngle) * 30;
        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const eb = this.bullets[bi];
          if (eb.fromPlayer) continue;
          if (Math.hypot(bx - eb.x, by - eb.y) <= 15 || Math.hypot(this.px - eb.x, this.py - eb.y) <= 17) {
            this.bullets.splice(bi, 1);
            this.orbitalBitCd = 6.0;
            this.burst(bx, by, '#38E8FF', 6);
            this.addPopup(this.px, this.py - 26, 'AEGIS BLOCK!', '#38E8FF');
            soundEngine.playSawParry();
            break;
          }
        }
      }
    }

    // Razor Orbital Cyber-Blade (Wave 9 unlock)
    if (this.activePerks.has('blade-drone')) {
      this.razorOrbitalAngle += cdt * 3.8;
      for (const e of this.enemies) {
        if (e.razorHitCd && e.razorHitCd > 0) e.razorHitCd -= cdt;
      }
      const rx = this.px + Math.cos(this.razorOrbitalAngle) * 46;
      const ry = this.py + Math.sin(this.razorOrbitalAngle) * 46;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (e.cloaked || (e.razorHitCd ?? 0) > 0) continue;
        if (Math.hypot(rx - e.x, ry - e.y) <= e.radius + 10) {
          e.razorHitCd = 0.35;
          if (this.isBossShieldedByTether(e)) {
            this.notifyTetherShield(rx, ry);
            continue;
          }
          e.hp -= 0.7;
          e.flash = 0.06;
          this.burst(rx, ry, '#10B981', 4);
          if (e.hp <= 0) this.killEnemy(j, true);
          else soundEngine.playEnemyHit();
        }
      }
      for (let aIdx = this.asteroids.length - 1; aIdx >= 0; aIdx--) {
        const ast = this.asteroids[aIdx];
        if (Math.hypot(rx - ast.x, ry - ast.y) <= ast.radius + 9) {
          ast.hp -= 0.9;
          ast.flash = 0.06;
          if (ast.hp <= 0) this.shatterAsteroid(aIdx, true);
        }
      }
    }

    // Solar Corona Scorch Aura (Wave 13 unlock)
    if (this.activePerks.has('radiant-aura')) {
      this.solarCoronaTick -= cdt;
      if (this.solarCoronaTick <= 0) {
        this.solarCoronaTick = 0.25;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (e.cloaked || e.kind === 'boss') continue;
          if (Math.hypot(e.x - this.px, e.y - this.py) <= 72 + e.radius) {
            e.hp -= 0.225;
            e.flash = 0.04;
            if (e.hp <= 0) this.killEnemy(j, true);
          }
        }
      }
    }

    // Holo Decoys (Wave 10 unlock)
    for (let hi = this.holoDecoys.length - 1; hi >= 0; hi--) {
      const dec = this.holoDecoys[hi];
      dec.life -= cdt;
      if (dec.life <= 0) {
        this.holoDecoys.splice(hi, 1);
        continue;
      }
      let absorbed = false;
      for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
        const eb = this.bullets[bi];
        if (eb.fromPlayer) continue;
        if (Math.hypot(dec.x - eb.x, dec.y - eb.y) <= 18) {
          this.bullets.splice(bi, 1);
          this.burst(dec.x, dec.y, '#38E8FF', 7);
          this.addPopup(dec.x, dec.y - 14, 'DECOY!', '#38E8FF');
          this.holoDecoys.splice(hi, 1);
          absorbed = true;
          break;
        }
      }
      if (absorbed) continue;
    }

    // Mini Singularity Gravity Wells (Wave 10 unlock)
    for (let gi = this.gravWells.length - 1; gi >= 0; gi--) {
      const gw = this.gravWells[gi];
      gw.life -= cdt;
      if (gw.life <= 0) {
        this.gravWells.splice(gi, 1);
        continue;
      }
      for (const e of this.enemies) {
        if (e.cloaked || e.kind === 'boss') continue;
        const dx = gw.x - e.x;
        const dy = gw.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14 && dist < 140) {
          e.x += (dx / dist) * 135 * cdt;
          e.y += (dy / dist) * 135 * cdt;
        }
      }
    }

    this.updateSectorHazards(cdt);
    this.updateEnemies(cdt);
    this.updateBossHazardsAndLasers(cdt);
    this.updateBoxBreakers(cdt);
    this.updateBullets(cdt);
    this.updatePickups(cdt);
    this.updateParticles(cdt);
  }

  private updateSectorHazards(dt: number) {
    const isBossWave = this.isBossWaveFor(this.sector);

    // Risk-Reward Anomaly Gate Spawner (Frenzy Trial) on non-boss waves
    if (!isBossWave && this.frenzyTimer <= 0 && !this.anomalyGate && this.waveSpawned < this.waveTotal) {
      this.anomalySpawnCd -= dt;
      if (this.anomalySpawnCd <= 0) {
        this.anomalySpawnCd = 16 + this.rand() * 8;
        this.anomalyGate = {
          x: 96 + this.rand() * (ARENA_WIDTH - 192),
          y: -26,
          vy: 36,
          radius: 22,
          life: 13.5,
          maxLife: 13.5,
          pulse: 0,
        };
        this.sectorHazardBanner = 'ANOMALY GATE DETECTED // FLY IN FOR FRENZY TRIAL';
        this.sectorHazardBannerTimer = 2.1;
        soundEngine.playWaveStart();
      }
    }

    if (this.anomalyGate) {
      const g = this.anomalyGate;
      g.y += g.vy * dt;
      g.life -= dt;
      g.pulse += dt * 4.5;
      if (g.y > ARENA_HEIGHT * 0.62) g.vy = 0; // Hover steadily in mid/lower zone for easy tactical choice
      if (g.life <= 0) {
        this.anomalyGate = null;
      } else if (this.dyingTimer <= 0 && Math.hypot(this.px - g.x, this.py - g.y) < g.radius + 14) {
        // Trigger 15-second FRENZY TRIAL: 2x spawns, 3x score & CR, no health regen!
        this.anomalyGate = null;
        this.frenzyTimer = 15.0;
        this.frameStress = 0.85;
        this.shockwaves.push({
          x: g.x,
          y: g.y,
          radius: 16,
          maxRadius: 280,
          color: '#FACC15',
          life: 0.45,
          maxLife: 0.45,
        });
        this.burst(g.x, g.y, '#EC4899', 24);
        this.emitEdgeRipple('top', 0.5, '#FACC15');
        this.emitEdgeRipple('left', 0.5, '#EC4899');
        this.emitEdgeRipple('right', 0.5, '#EC4899');
        this.sectorHazardBanner = 'FRENZY TRIAL (15S) // 2X SPAWNS · 3X CR & SCORE · NO HEAL';
        this.sectorHazardBannerTimer = 2.6;
        this.addPopup(this.px, this.py - 30, 'FRENZY TRIAL! 3X CR', '#FACC15');
        soundEngine.playDetermination();
        triggerHaptic('nova', this.hapticsEnabled);
      }
    }

    // Spawn Asteroid Showers & Laser Sweep Corridors on non-boss waves >= 2
    if (!isBossWave && this.sector >= 2 && this.waveSpawned < this.waveTotal) {
      this.hazardSpawnTimer -= dt;
      if (this.hazardSpawnTimer <= 0 && this.asteroids.length < 4) {
        this.hazardSpawnTimer = Math.max(1.75, 3.0 - this.sector * 0.08);
        const r = 13 + this.rand() * 8;
        const hp = 3 + Math.floor(this.sector * 0.35);
        this.asteroids.push({
          x: 45 + this.rand() * (ARENA_WIDTH - 90),
          y: -26,
          vx: (this.rand() - 0.5) * 48,
          vy: 105 + this.rand() * 45 + this.sector * 3,
          rot: this.rand() * Math.PI * 2,
          vRot: (this.rand() < 0.5 ? -1 : 1) * (1.2 + this.rand() * 1.4),
          radius: r,
          hp,
          maxHp: hp,
          flash: 0,
          cracks: Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2 + this.rand() * 0.3),
        });
      }

      if (this.sector >= 4) {
        this.laserSweepTimer -= dt;
        if (this.laserSweepTimer <= 0) {
          this.laserSweepTimer = Math.max(6.2, 9.0 - this.sector * 0.15);
          const sweepY = Math.max(240, Math.min(ARENA_HEIGHT - 75, this.py + (this.rand() - 0.5) * 90));
          const tilt = (this.rand() - 0.5) * 80;
          this.spawnBossLaser({
            x1: 0,
            y1: sweepY - tilt,
            x2: ARENA_WIDTH,
            y2: sweepY + tilt,
            width: 13,
            color: '#F59E0B',
            telegraph: 1.25,
            active: 0.68,
          });
          this.sectorHazardBanner = 'HAZARD // LASER SWEEP CORRIDOR';
          this.sectorHazardBannerTimer = 1.6;
          soundEngine.playHazardWarning();
        }
      }
    }

    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const ast = this.asteroids[i];
      ast.x += ast.vx * dt;
      ast.y += ast.vy * dt;
      ast.rot += ast.vRot * dt;
      if (ast.flash > 0) ast.flash = Math.max(0, ast.flash - dt);

      if (ast.y > ARENA_HEIGHT + 36 || ast.x < -40 || ast.x > ARENA_WIDTH + 40) {
        this.asteroids.splice(i, 1);
        continue;
      }

      if (this.dyingTimer <= 0 && Math.hypot(this.px - ast.x, this.py - ast.y) < ast.radius + 9) {
        this.hitPlayer();
        this.shatterAsteroid(i, false);
      }
    }
  }

  private shatterAsteroid(idx: number, rewardPlayer: boolean) {
    const ast = this.asteroids[idx];
    if (!ast) return;
    this.asteroids.splice(idx, 1);
    this.burst(ast.x, ast.y, '#94A3B8', 10);
    soundEngine.playEnemyKill(1);
    if (rewardPlayer) {
      this.runAsteroids += 1;
      const mastery = this.getCurrentMastery();
      const scavMult = this.activePerks.has('scrap-scavenger') ? 1.2 : 1;
      const crMult = this.getModeCreditMult() * (1 + mastery.crBonusPct / 100) * scavMult;
      const scoreMult = (1 + mastery.scoreBonusPct / 100) * this.getScoreMult();
      let crGain = Math.max(2, Math.round(3 * crMult));
      let minerBonus = false;
      if (this.activePerks.has('asteroid-miner') && this.rand() < 0.35) {
        crGain += Math.round(6 * this.getModeCreditMult());
        minerBonus = true;
      }
      this.credits += crGain;
      this.runCreditsEarned += crGain;
      this.score += Math.round(45 * this.combo * scoreMult);
      this.addPopup(
        ast.x,
        ast.y - 8,
        minerBonus ? `MINER +${crGain} CR` : `+${crGain} CR`,
        minerBonus ? '#FACC15' : '#CBD5E1'
      );
    }
  }

  private distPointToSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  private lerpAngle(from: number, to: number, t: number): number {
    let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return from + diff * Math.min(1, Math.max(0, t));
  }

  private updateBoxBreakers(dt: number) {
    const bulletMult = this.difficulty === 'VOID-HARD' ? 1.14 : 0.98;
    const safeDt = Math.max(0.001, dt);

    for (let i = this.outerBeams.length - 1; i >= 0; i--) {
      const bm = this.outerBeams[i];
      bm.life -= dt;
      if (!bm.isTelegraph && this.dyingTimer <= 0) {
        if (this.distPointToSegment(this.px, this.py, bm.x1, bm.y1, bm.x2, bm.y2) < 9) {
          if (this.dashTimer > 0) {
            this.triggerLaserParry(bm.x1, bm.y1);
          } else {
            this.hitPlayer(2);
          }
        }
      }
      if (bm.life <= 0) {
        this.outerBeams.splice(i, 1);
      }
    }

    for (let i = this.outerCompanions.length - 1; i >= 0; i--) {
      const c = this.outerCompanions[i];
      c.phase += dt * 3.0;
      if (c.recoil > 0) c.recoil = Math.max(0, c.recoil - dt * 4);
      if (c.flash > 0) c.flash = Math.max(0, c.flash - dt);

      if (c.state === 'entering') {
        c.progress = Math.min(1, c.progress + dt / c.enterDur);
        const u = 1 - Math.pow(1 - c.progress, 3); // cubic ease-out glide
        const omt = 1 - u;
        const nextX = omt * omt * c.startX + 2 * omt * u * c.ctrlX + u * u * c.targetX;
        const nextY = omt * omt * c.startY + 2 * omt * u * c.ctrlY + u * u * c.targetY;

        c.vx = (nextX - c.x) / safeDt;
        c.vy = (nextY - c.y) / safeDt;
        c.x = nextX;
        c.y = nextY;

        if (!c.fixedAngle) {
          c.aimAngle = Math.atan2(this.py - c.y, this.px - c.x);
        }

        const flightAng = Math.hypot(c.vx, c.vy) > 15 ? Math.atan2(c.vy, c.vx) : c.aimAngle;
        const aimBlend = Math.min(1, Math.max(0, (c.progress - 0.45) / 0.5));
        const desiredHeading = this.lerpAngle(flightAng, c.aimAngle, aimBlend);
        const prevHeading = c.heading;
        c.heading = this.lerpAngle(c.heading, desiredHeading, dt * 12);

        let hDiff = ((c.heading - prevHeading + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (hDiff < -Math.PI) hDiff += Math.PI * 2;
        const targetBank = Math.max(-0.9, Math.min(0.9, (hDiff / safeDt) * 0.12));
        c.bank += (targetBank - c.bank) * Math.min(1, dt * 10);

        // Directional thruster exhaust behind tail
        if (Math.random() < 0.65) {
          const tailA = c.heading + Math.PI;
          const jitter = (Math.random() - 0.5) * 0.35;
          this.outerParticles.push({
            x: c.x + Math.cos(tailA) * 14,
            y: c.y + Math.sin(tailA) * 14,
            vx: Math.cos(tailA + jitter) * (95 + Math.random() * 55),
            vy: Math.sin(tailA + jitter) * (95 + Math.random() * 55),
            color: Math.random() < 0.35 ? '#FFFFFF' : c.accentColor,
            size: 2.5,
            life: 0.24,
            maxLife: 0.24,
          });
        }

        if (c.progress >= 1) {
          c.x = c.targetX;
          c.y = c.targetY;
          c.vx = 0;
          c.vy = 0;
          c.state = 'telegraph';
          c.stateTimer = c.telegraphMax;
          this.emitEdgeRipple(
            c.edge,
            c.edge === 'left' || c.edge === 'right' ? c.y / ARENA_HEIGHT : c.x / ARENA_WIDTH,
            c.color
          );
          const isBeamKind =
            c.weaponKind === 'corridor-beam' ||
            c.weaponKind === 'prism-ray' ||
            c.weaponKind === 'rail-snap' ||
            c.weaponKind === 'warden-sniper' ||
            c.weaponKind === 'forge-welder';
          if (isBeamKind) {
            const endX = c.x + Math.cos(c.aimAngle) * 900;
            const endY = c.y + Math.sin(c.aimAngle) * 900;
            this.outerBeams.push({
              id: this.nextFxId++,
              x1: c.x,
              y1: c.y,
              x2: endX,
              y2: endY,
              color: c.color,
              life: c.telegraphMax,
              maxLife: c.telegraphMax,
              width: c.weaponKind === 'rail-snap' || c.weaponKind === 'warden-sniper' ? 8 : 10,
              isTelegraph: true,
            });
          }
          soundEngine.playEnemyAbility(isBeamKind ? 'laser' : 'split');
        }
      } else if (c.state === 'telegraph') {
        const isBeamKind =
          c.weaponKind === 'corridor-beam' ||
          c.weaponKind === 'prism-ray' ||
          c.weaponKind === 'rail-snap' ||
          c.weaponKind === 'warden-sniper' ||
          c.weaponKind === 'forge-welder';
        // Gentle aerodynamic micro-hover instead of freezing dead still (locked steady when charging a sniper beam)
        const hoverScale = isBeamKind ? 0 : 1.0;
        const desiredX = c.targetX + Math.cos(c.phase * 0.9) * 3.5 * hoverScale;
        const desiredY = c.targetY + Math.sin(c.phase * 1.4) * 4.5 * hoverScale;
        const prevX = c.x;
        const prevY = c.y;
        c.x += (desiredX - c.x) * Math.min(1, dt * 8);
        c.y += (desiredY - c.y) * Math.min(1, dt * 8);
        c.vx = (c.x - prevX) / safeDt;
        c.vy = (c.y - prevY) / safeDt;

        if (!c.fixedAngle && !isBeamKind) {
          c.aimAngle = this.lerpAngle(c.aimAngle, Math.atan2(this.py - c.y, this.px - c.x), dt * 9);
        }
        c.heading = this.lerpAngle(c.heading, c.aimAngle, dt * 10);
        c.bank += (0 - c.bank) * Math.min(1, dt * 8);

        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          this.fireOuterCompanionWeapon(c, bulletMult);
          c.state = 'firing';
          c.stateTimer = 0.4;
          c.recoil = 1;
        }
      } else if (c.state === 'firing') {
        c.heading = this.lerpAngle(c.heading, c.aimAngle, dt * 10);
        c.bank += (0 - c.bank) * Math.min(1, dt * 8);
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          c.state = 'exiting';
          c.progress = 0;
          c.stateTimer = c.exitDur;
        }
      } else {
        // Smooth curved peel-away bank offscreen
        c.progress = Math.min(1, c.progress + dt / c.exitDur);
        const u = c.progress * c.progress * (0.35 + 0.65 * c.progress); // accelerate smoothly away
        const omt = 1 - u;
        const nextX = omt * omt * c.targetX + 2 * omt * u * c.exitCtrlX + u * u * c.exitX;
        const nextY = omt * omt * c.targetY + 2 * omt * u * c.exitCtrlY + u * u * c.exitY;

        c.vx = (nextX - c.x) / safeDt;
        c.vy = (nextY - c.y) / safeDt;
        c.x = nextX;
        c.y = nextY;

        if (Math.hypot(c.vx, c.vy) > 12) {
          const prevHeading = c.heading;
          c.heading = this.lerpAngle(c.heading, Math.atan2(c.vy, c.vx), dt * 10);
          let hDiff = ((c.heading - prevHeading + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (hDiff < -Math.PI) hDiff += Math.PI * 2;
          const targetBank = Math.max(-0.9, Math.min(0.9, (hDiff / safeDt) * 0.14));
          c.bank += (targetBank - c.bank) * Math.min(1, dt * 10);
        }

        if (Math.random() < 0.7) {
          const tailA = c.heading + Math.PI;
          this.outerParticles.push({
            x: c.x + Math.cos(tailA) * 14,
            y: c.y + Math.sin(tailA) * 14,
            vx: Math.cos(tailA) * 120 + (Math.random() - 0.5) * 35,
            vy: Math.sin(tailA) * 120 + (Math.random() - 0.5) * 35,
            color: c.accentColor,
            size: 2.5,
            life: 0.22,
            maxLife: 0.22,
          });
        }

        if (c.progress >= 1) {
          this.outerCompanions.splice(i, 1);
        }
      }
    }
  }

  private fireOuterCompanionWeapon(c: OuterCompanion, bulletMult: number) {
    const posNorm = c.edge === 'left' || c.edge === 'right' ? c.y / ARENA_HEIGHT : c.x / ARENA_WIDTH;
    this.emitEdgeRipple(c.edge, posNorm, c.color);
    this.emitOuterBurst(c.x, c.y, c.color, 10);
    this.frameStress = Math.max(this.frameStress, 0.48);

    const a = c.aimAngle;
    const shoot = (ang: number, spd: number, kind: BulletKind, color: string, size = 7, life?: number) => {
      this.pushEnemyBullet({
        x: c.x + Math.cos(ang) * 14,
        y: c.y + Math.sin(ang) * 14,
        vx: Math.cos(ang) * spd * bulletMult,
        vy: Math.sin(ang) * spd * bulletMult,
        fromPlayer: false,
        color,
        w: size,
        h: size,
        dmg: 1,
        kind,
        bounces: kind === 'ricochet' ? 2 : 0,
        life,
      });
    };

    switch (c.weaponKind) {
      case 'corridor-beam': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: c.color,
          life: 0.28,
          maxLife: 0.28,
          width: 11,
          isTelegraph: false,
        });
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'prism-ray': {
        const cols = ['#EF4444', '#FACC15', '#38E8FF'];
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: cols[c.id % cols.length],
          life: 0.26,
          maxLife: 0.26,
          width: 9,
          isTelegraph: false,
        });
        for (const off of [-0.28, 0.28]) {
          shoot(a + off, 215, 'standard', cols[(c.id + 1) % cols.length], 6);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'rail-snap': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: c.accentColor,
          life: 0.22,
          maxLife: 0.22,
          width: 8,
          isTelegraph: false,
        });
        for (const off of [-0.26, 0.26]) {
          shoot(a + off, 235, 'standard', c.color, 6);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'flank-spread': {
        for (const off of [-0.26, 0, 0.26]) {
          shoot(a + off, 205, 'standard', c.color, 7);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'pin-needle': {
        for (let n = 0; n < 3; n++) {
          shoot(a + (n - 1) * 0.12, 245 + n * 18, 'standard', n === 1 ? '#FFFFFF' : c.accentColor, 5);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'shock-fan': {
        for (let s = -2; s <= 2; s++) {
          shoot(a + s * 0.16, 175 + Math.abs(s) * 14, 'standard', s === 0 ? c.accentColor : c.color, 6);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'arc-sweep': {
        for (let s = 0; s < 4; s++) {
          const sweepA = a + (s - 1.5) * 0.18;
          shoot(sweepA, 185 + s * 14, 'standard', s % 2 === 0 ? c.color : c.accentColor, 6);
        }
        soundEngine.playEnemyAbility('mine');
        break;
      }
      case 'cross-barrage': {
        const perp = a + Math.PI / 2;
        for (const off of [-14, 0, 14]) {
          this.pushEnemyBullet({
            x: c.x + Math.cos(perp) * off,
            y: c.y + Math.sin(perp) * off,
            vx: Math.cos(a) * 215 * bulletMult,
            vy: Math.sin(a) * 215 * bulletMult,
            fromPlayer: false,
            color: off === 0 ? '#FFFFFF' : c.color,
            w: 6,
            h: 12,
            dmg: 1,
            kind: 'standard',
          });
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'hive-wasp': {
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 5) {
          this.spawnMiniShard(spawnX, spawnY, c.color, c.x < ARENA_WIDTH / 2 ? 1 : -1, 'hive-wasp');
        }
        for (const off of [-0.15, 0.15]) {
          shoot(a + off, 195, 'standard', c.accentColor, 5);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'cluster-shard': {
        for (const off of [-0.22, 0.22]) {
          shoot(a + off, 185, 'ricochet', c.color, 7);
        }
        soundEngine.playEnemyAbility('shield');
        break;
      }
      case 'suppressor-lance': {
        for (const off of [-0.18, 0, 0.18]) {
          shoot(a + off, 250, 'standard', off === 0 ? '#FFFFFF' : c.accentColor, 5);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'orbit-dart': {
        for (const off of [-0.2, 0.2]) {
          shoot(a + off, 195, 'boomerang', c.color, 7, 2.8);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'mirror-prism': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: c.id % 2 === 0 ? c.color : c.accentColor,
          life: 0.24,
          maxLife: 0.24,
          width: 8,
          isTelegraph: false,
        });
        for (const off of [-0.3, 0.3]) {
          shoot(a + off, 210, 'ricochet', off < 0 ? c.color : c.accentColor, 6);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'overmind-rail': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: '#EF4444',
          life: 0.22,
          maxLife: 0.22,
          width: 9,
          isTelegraph: false,
        });
        shoot(a, 255, 'standard', '#FACC15', 6);
        for (const off of [-0.22, 0.22]) {
          shoot(a + off, 225, 'standard', '#EF4444', 6);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'scarab-swarm': {
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 5) {
          this.spawnMiniShard(spawnX, spawnY, c.color, c.x < ARENA_WIDTH / 2 ? 1 : -1, 'scarab-drone');
        }
        for (const off of [-0.24, 0.24]) {
          shoot(a + off, 172, 'homing', off < 0 ? '#FACC15' : '#FB923C', 7, 2.0);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'paradox-orb': {
        const isCyan = c.id % 2 === 0;
        for (const off of [-0.25, 0.25]) {
          this.pushEnemyBullet({
            x: c.x + Math.cos(a + off) * 14,
            y: c.y + Math.sin(a + off) * 14,
            vx: Math.cos(a + off) * 195 * bulletMult,
            vy: Math.sin(a + off) * 195 * bulletMult,
            fromPlayer: false,
            color: isCyan ? '#38E8FF' : '#C084FC',
            w: 7,
            h: 7,
            dmg: 1,
            kind: 'standard',
            freezeDelay: 0.26,
            freezeTimer: 0.45,
            snapOnUnfreeze: true,
          });
        }
        shoot(a, 185, 'boomerang', isCyan ? '#FFFFFF' : '#EC4899', 6, 2.6);
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'storm-rail-drone': {
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 5) {
          this.spawnMiniShard(spawnX, spawnY, '#38BDF8', c.x < ARENA_WIDTH / 2 ? 1 : -1, 'storm-spark');
        }
        for (const off of [-0.16, 0, 0.16]) {
          shoot(a + off, off === 0 ? 255 : 225, 'standard', off === 0 ? '#FACC15' : '#38BDF8', 6);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'cryo-lance-fin': {
        for (const off of [-0.24, 0, 0.24]) {
          shoot(a + off, 182, 'cryo', off === 0 ? '#FFFFFF' : '#67E8F9', 8, 1.0);
        }
        soundEngine.playEnemyAbility('shield');
        break;
      }
      case 'chrono-wisp': {
        for (const off of [-0.28, 0.28]) {
          this.pushEnemyBullet({
            x: c.x + Math.cos(a + off) * 14,
            y: c.y + Math.sin(a + off) * 14,
            vx: Math.cos(a + off) * 205 * bulletMult,
            vy: Math.sin(a + off) * 205 * bulletMult,
            fromPlayer: false,
            color: '#FDE047',
            w: 7,
            h: 7,
            dmg: 1,
            kind: 'standard',
            freezeDelay: 0.25,
            freezeTimer: 0.55,
            snapOnUnfreeze: true,
          });
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'brood-spitter': {
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 6) {
          this.spawnMiniShard(spawnX, spawnY, '#84CC16', c.x < ARENA_WIDTH / 2 ? 1 : -1, 'bio-hornet');
        }
        for (const off of [-0.22, 0.22]) {
          shoot(a + off, 175, 'homing', '#C026D3', 7, 1.9);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'phantom-mirror': {
        for (const off of [-0.24, 0.24]) {
          shoot(a + off, 215, 'ricochet', off < 0 ? '#2DD4BF' : '#E879F9', 7);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'siege-howitzer': {
        shoot(a, 155, 'mortar', '#F97316', 10, 1.05);
        for (const off of [-0.2, 0.2]) {
          shoot(a + off, 220, 'standard', '#94A3B8', 6);
        }
        soundEngine.playEnemyAbility('mine');
        break;
      }
      case 'comet-sprinter': {
        for (let k = -1; k <= 1; k++) {
          shoot(a + k * 0.14, 210 + Math.abs(k) * 20, 'standard', k === 0 ? '#38E8FF' : '#FB923C', 7);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'pulsar-orbiter': {
        for (let k = -2; k <= 2; k++) {
          shoot(a + k * 0.17, 185, 'standard', k % 2 === 0 ? '#818CF8' : '#FACC15', 6);
        }
        soundEngine.playEnemyAbility('gravity');
        break;
      }
      case 'virus-trojan': {
        for (const off of [-0.18, 0, 0.18]) {
          shoot(a + off, 235, off === 0 ? 'mine' : 'standard', off === 0 ? '#F43F5E' : '#10B981', 7, off === 0 ? 1.5 : undefined);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'twin-flare': {
        for (const off of [-0.14, 0.14]) {
          shoot(a + off, 230, 'standard', c.id % 2 === 0 ? '#FACC15' : '#EC4899', 7);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'trench-torpedo': {
        shoot(a, 175, 'homing', '#0EA5E9', 8, 2.2);
        shoot(a, 240, 'standard', '#2DD4BF', 6);
        soundEngine.playEnemyAbility('mine');
        break;
      }
      case 'forge-welder': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: '#F59E0B',
          life: 0.24,
          maxLife: 0.24,
          width: 9,
          isTelegraph: false,
        });
        if (this.enemies.length < 5) {
          this.spawnMiniShard(Math.max(24, Math.min(ARENA_WIDTH - 24, c.x)), Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y)), '#F59E0B', c.x < ARENA_WIDTH / 2 ? 1 : -1, 'forge-drone');
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'silk-spinner': {
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 6) {
          this.spawnMiniShard(spawnX, spawnY, '#E879F9', c.x < ARENA_WIDTH / 2 ? 1 : -1, 'web-spider');
        }
        for (const off of [-0.22, 0.22]) {
          shoot(a + off, 195, 'boomerang', '#E879F9', 7, 2.2);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'flux-coil': {
        for (const off of [-0.26, 0.26]) {
          shoot(a + off, 195, 'boomerang', off < 0 ? '#38BDF8' : '#EF4444', 7, 2.4);
        }
        soundEngine.playEnemyAbility('gravity');
        break;
      }
      case 'ember-falcon': {
        for (let k = -1; k <= 1; k++) {
          shoot(a + k * 0.2, 220, 'standard', k === 0 ? '#FDE047' : '#FB7185', 7);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'warden-sniper': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: '#F43F5E',
          life: 0.24,
          maxLife: 0.24,
          width: 8,
          isTelegraph: false,
        });
        shoot(a, 275, 'standard', '#FFFFFF', 6);
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'seraph-chime': {
        for (let k = -2; k <= 2; k++) {
          shoot(a + k * 0.19, 190, 'ricochet', k % 2 === 0 ? '#A5F3FC' : '#F472B6', 6);
        }
        soundEngine.playEnemyAbility('shield');
        break;
      }
      case 'rift-caster': {
        for (const off of [-0.14, 0, 0.14]) {
          shoot(a + off, 235, 'standard', off === 0 ? '#2DD4BF' : '#C084FC', 6);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'omega-guardian': {
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 6) {
          this.spawnMiniShard(spawnX, spawnY, '#FACC15', c.x < ARENA_WIDTH / 2 ? 1 : -1, 'omega-bit');
        }
        for (const off of [-0.2, 0, 0.2]) {
          shoot(a + off, 240, off === 0 ? 'ricochet' : 'standard', off === 0 ? '#FACC15' : '#38E8FF', 6);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
    }
  }

  private spawnBossCompanionWave(boss: BossSpec, enraged: boolean) {
    const app = getCompanionAppearance(boss);
    const sig = boss.signature;

    const addComp = (
      edge: WallEdge,
      along: number, // 0..600 along that edge
      weaponKind: OuterCompanionWeaponKind,
      fixedHorizontalOrVertical = false
    ) => {
      const distOut = 46;
      const offOut = 215;
      // Sweep inward on an angled flank trajectory and peel away outward cleanly
      const flankDir = along < ARENA_WIDTH / 2 ? -1 : 1;
      const entrySweep = flankDir * 115;
      const exitSweep = -flankDir * 135;
      let startX = 0;
      let startY = 0;
      let targetX = 0;
      let targetY = 0;
      let ctrlX = 0;
      let ctrlY = 0;
      let exitX = 0;
      let exitY = 0;
      let exitCtrlX = 0;
      let exitCtrlY = 0;

      if (edge === 'left') {
        startX = -offOut;
        startY = along + entrySweep;
        targetX = -distOut;
        targetY = along;
        ctrlX = -distOut - 95;
        ctrlY = along + entrySweep * 0.25;
        exitX = -offOut - 20;
        exitY = along + exitSweep;
        exitCtrlX = -distOut - 80;
        exitCtrlY = along + exitSweep * 0.35;
      } else if (edge === 'right') {
        startX = ARENA_WIDTH + offOut;
        startY = along + entrySweep;
        targetX = ARENA_WIDTH + distOut;
        targetY = along;
        ctrlX = ARENA_WIDTH + distOut + 95;
        ctrlY = along + entrySweep * 0.25;
        exitX = ARENA_WIDTH + offOut + 20;
        exitY = along + exitSweep;
        exitCtrlX = ARENA_WIDTH + distOut + 80;
        exitCtrlY = along + exitSweep * 0.35;
      } else if (edge === 'top') {
        startX = along + entrySweep;
        startY = -offOut;
        targetX = along;
        targetY = -distOut;
        ctrlX = along + entrySweep * 0.25;
        ctrlY = -distOut - 95;
        exitX = along + exitSweep;
        exitY = -offOut - 20;
        exitCtrlX = along + exitSweep * 0.35;
        exitCtrlY = -distOut - 80;
      } else {
        startX = along + entrySweep;
        startY = ARENA_HEIGHT + offOut;
        targetX = along;
        targetY = ARENA_HEIGHT + distOut;
        ctrlX = along + entrySweep * 0.25;
        ctrlY = ARENA_HEIGHT + distOut + 95;
        exitX = along + exitSweep;
        exitY = ARENA_HEIGHT + offOut + 20;
        exitCtrlX = along + exitSweep * 0.35;
        exitCtrlY = ARENA_HEIGHT + distOut + 80;
      }

      const aimAngle = fixedHorizontalOrVertical
        ? edge === 'left'
          ? 0
          : edge === 'right'
          ? Math.PI
          : edge === 'top'
          ? Math.PI / 2
          : -Math.PI / 2
        : Math.atan2(this.py - targetY, this.px - targetX);

      const initialHeading = Math.atan2(ctrlY - startY, ctrlX - startX);

      this.outerCompanions.push({
        id: this.nextFxId++,
        signature: sig,
        edge,
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        targetX,
        targetY,
        startX,
        startY,
        ctrlX,
        ctrlY,
        exitX,
        exitY,
        exitCtrlX,
        exitCtrlY,
        progress: 0,
        enterDur: 0.62,
        exitDur: 0.72,
        aimAngle,
        heading: initialHeading,
        bank: 0,
        fixedAngle: fixedHorizontalOrVertical,
        state: 'entering',
        stateTimer: 0.62,
        telegraphMax: enraged ? 0.92 : 1.12,
        phase: Math.random() * Math.PI * 2,
        recoil: 0,
        color: boss.threatColor,
        accentColor: boss.accentColor,
        animStyle: app.animStyle,
        matrix: app.matrix,
        palette: app.palette,
        hp: enraged ? 7 : 5,
        maxHp: enraged ? 7 : 5,
        flash: 0,
        weaponKind,
      });
    };

    const safePy = Math.max(160, Math.min(ARENA_HEIGHT - 75, this.py));
    const safePx = Math.max(85, Math.min(ARENA_WIDTH - 85, this.px));

    // Each boss's outer units perform a complementary flanking/pinning role distinct from the boss's own ability
    switch (sig) {
      case 'vortex-ring':
        addComp('left', safePy - 70, 'flank-spread');
        addComp('right', safePy + 50, 'flank-spread');
        break;
      case 'corona-flare':
        addComp('left', 135, 'corridor-beam', true);
        addComp('right', 435, 'corridor-beam', true);
        break;
      case 'cryo-shatter':
        addComp('left', 210, 'pin-needle');
        addComp('right', 210, 'pin-needle');
        break;
      case 'chrono-blink':
        addComp(Math.random() < 0.5 ? 'left' : 'right', safePy, 'rail-snap');
        addComp('top', safePx, 'flank-spread');
        break;
      case 'siege-mortar':
        addComp('left', Math.max(170, safePy - 90), 'shock-fan');
        if (enraged) addComp('right', Math.min(500, safePy + 60), 'shock-fan');
        break;
      case 'hydra-stream':
        addComp('left', 240, 'arc-sweep');
        addComp('right', 360, 'arc-sweep');
        break;
      case 'phantom-scythe':
        addComp('top', Math.max(95, safePx - 110), 'corridor-beam', true);
        addComp('top', Math.min(505, safePx + 110), 'corridor-beam', true);
        break;
      case 'tesla-ricochet':
        addComp('left', safePy, 'cross-barrage', true);
        addComp('right', Math.max(180, safePy - 120), 'cross-barrage', true);
        if (enraged) addComp('top', 300, 'pin-needle');
        break;
      case 'swarm-hatch':
        addComp('left', 140, 'hive-wasp');
        addComp('right', 140, 'hive-wasp');
        break;
      case 'prism-cross':
        addComp('left', 260, 'prism-ray');
        addComp('right', 260, 'prism-ray');
        break;
      case 'bastion-orbs':
        addComp('left', safePy - 50, 'cluster-shard');
        addComp('right', safePy + 30, 'cluster-shard');
        break;
      case 'magma-cluster':
        addComp('left', 430, 'pin-needle');
        addComp('right', 430, 'pin-needle');
        break;
      case 'glitch-grid':
        addComp('left', safePy, 'flank-spread', true);
        addComp('right', Math.max(165, safePy - 110), 'cross-barrage', true);
        break;
      case 'valkyrie-dive':
        addComp('left', 160, 'suppressor-lance');
        addComp('right', 160, 'suppressor-lance');
        break;
      case 'singularity-pull':
        addComp('left', 145, 'rail-snap', true);
        addComp('right', 465, 'rail-snap', true);
        break;
      case 'eclipse-spiral':
        addComp('top', 140, 'corridor-beam', true);
        addComp('top', 460, 'corridor-beam', true);
        break;
      case 'paradox-cage':
        addComp('left', safePy - 40, 'orbit-dart');
        addComp('right', safePy + 40, 'orbit-dart');
        break;
      case 'starforge-turret':
        addComp('left', 190, 'shock-fan');
        addComp('right', 290, 'shock-fan');
        break;
      case 'kraken-lash':
        addComp('left', 440, 'pin-needle');
        addComp('right', 440, 'pin-needle');
        break;
      case 'soul-shatter':
        addComp('left', safePy, 'prism-ray');
        addComp('right', safePy, 'cross-barrage');
        addComp('bottom', safePx, 'suppressor-lance');
        break;
      case 'astral-labyrinth':
        addComp('left', 195, 'mirror-prism');
        addComp('right', 195, 'mirror-prism');
        if (enraged) addComp('top', safePx, 'prism-ray');
        break;
      case 'reactor-overmind':
        addComp('left', Math.max(140, safePy - 70), 'overmind-rail', true);
        addComp('right', Math.min(480, safePy + 40), 'overmind-rail', true);
        if (enraged) addComp('top', safePx, 'overmind-rail');
        break;
      case 'sandstorm-obelisk':
        addComp('left', 155, 'scarab-swarm');
        addComp('right', 155, 'scarab-swarm');
        if (enraged) addComp('top', safePx, 'flank-spread');
        break;
      case 'zero-paradox':
        addComp('left', Math.max(140, safePy - 45), 'paradox-orb');
        addComp('right', Math.min(480, safePy + 45), 'paradox-orb');
        if (enraged) addComp('top', safePx, 'paradox-orb');
        break;
      case 'plasma-tempest':
        addComp('left', 175, 'storm-rail-drone');
        addComp('right', 175, 'storm-rail-drone');
        if (enraged) addComp('top', safePx, 'storm-rail-drone');
        break;
      case 'glacial-rift':
        addComp('left', 235, 'cryo-lance-fin');
        addComp('right', 235, 'cryo-lance-fin');
        break;
      case 'time-fracture':
        addComp('left', safePy, 'chrono-wisp');
        addComp('right', safePy, 'chrono-wisp');
        if (enraged) addComp('top', safePx, 'chrono-wisp');
        break;
      case 'valkyrie-barrage':
        addComp('left', 165, 'suppressor-lance');
        addComp('right', 165, 'suppressor-lance');
        break;
      case 'bio-assault':
        addComp('left', 150, 'brood-spitter');
        addComp('right', 150, 'brood-spitter');
        break;
      case 'mirror-phantom':
        addComp('left', safePy - 50, 'phantom-mirror');
        addComp('right', safePy + 50, 'phantom-mirror');
        if (enraged) addComp('top', safePx, 'phantom-mirror');
        break;
      case 'siege-citadel':
        addComp('left', Math.max(180, safePy - 60), 'siege-howitzer');
        addComp('right', Math.min(480, safePy + 60), 'siege-howitzer');
        break;
      case 'comet-tail':
        addComp('top', 140, 'comet-sprinter');
        addComp('top', 460, 'comet-sprinter');
        break;
      case 'orbital-pulsar':
        addComp('left', 260, 'pulsar-orbiter');
        addComp('right', 260, 'pulsar-orbiter');
        break;
      case 'virus-corruption':
        addComp('left', safePy, 'virus-trojan', true);
        addComp('right', Math.max(175, safePy - 95), 'virus-trojan', true);
        break;
      case 'gemini-twins':
        addComp('left', 280, 'twin-flare', true);
        addComp('right', 280, 'twin-flare', true);
        break;
      case 'depth-crusher':
        addComp('left', Math.max(195, safePy - 40), 'trench-torpedo', true);
        addComp('right', Math.min(495, safePy + 40), 'trench-torpedo', true);
        break;
      case 'forge-overclock':
        addComp('left', 240, 'forge-welder', true);
        addComp('right', 390, 'forge-welder', true);
        break;
      case 'web-matrix':
        addComp('left', 150, 'silk-spinner');
        addComp('right', 150, 'silk-spinner');
        break;
      case 'magnet-storm':
        addComp('left', safePy - 35, 'flux-coil');
        addComp('right', safePy + 35, 'flux-coil');
        break;
      case 'phoenix-rebirth':
        addComp('left', 190, 'ember-falcon');
        addComp('right', 190, 'ember-falcon');
        if (enraged) addComp('top', safePx, 'ember-falcon');
        break;
      case 'warden-lock':
        addComp('left', safePy, 'warden-sniper');
        addComp('right', safePy, 'warden-sniper');
        if (enraged) addComp('top', safePx, 'warden-sniper');
        break;
      case 'crystal-resonance':
        addComp('left', 210, 'seraph-chime');
        addComp('right', 210, 'seraph-chime');
        break;
      case 'rift-portal':
        addComp('left', safePy - 45, 'rift-caster');
        addComp('right', safePy + 45, 'rift-caster');
        break;
      case 'omega-genesis':
        addComp('left', Math.max(145, safePy - 50), 'omega-guardian');
        addComp('right', Math.min(480, safePy + 50), 'omega-guardian');
        addComp('top', safePx, 'omega-guardian');
        break;
    }
  }

  private isBossShieldedByTether(e: Enemy): boolean {
    return (
      e.kind === 'boss' &&
      e.bossSpec?.signature === 'reactor-overmind' &&
      this.bossHazards.some((h) => h.kind === 'shield-tether' && h.telegraph <= 0)
    );
  }

  private notifyTetherShield(x: number, y: number) {
    this.burst(x, y, '#EF4444', 3);
    soundEngine.playEnemyAbility('shield');
    if (this.tetherPopupCd <= 0) {
      this.tetherPopupCd = 1.45;
      this.addPopup(x, y - 24, 'DESTROY TETHERS!', '#FACC15');
    }
  }

  private damageOuterCompanion(idx: number, dmg: number) {
    const c = this.outerCompanions[idx];
    if (!c) return;
    c.hp -= dmg;
    c.flash = 0.08;
    this.emitOuterBurst(c.x, c.y, '#FFFFFF', 4);
    if (c.hp <= 0) {
      const dead = c;
      this.outerCompanions.splice(idx, 1);
      this.companionsBroken += 1;
      this.emitOuterBurst(dead.x, dead.y, '#FACC15', 18);
      this.emitEdgeRipple(
        dead.edge,
        dead.edge === 'left' || dead.edge === 'right' ? dead.y / ARENA_HEIGHT : dead.x / ARENA_WIDTH,
        '#FACC15'
      );
      // Cancel any active telegraph laser attached to this companion
      for (let b = this.outerBeams.length - 1; b >= 0; b--) {
        const bm = this.outerBeams[b];
        if (bm.isTelegraph && Math.hypot(bm.x1 - dead.x, bm.y1 - dead.y) < 34) {
          this.outerBeams.splice(b, 1);
        }
      }
      // Drop bonus credit or clutch cyan heart flying inside the arena
      const dropX = Math.max(32, Math.min(ARENA_WIDTH - 32, dead.x));
      const dropY = Math.max(48, Math.min(ARENA_HEIGHT - 80, dead.y));
      const dropHeart = this.hull < this.maxHull * 0.7 && Math.random() < 0.45;
      this.pickups.push({
        x: dropX,
        y: dropY,
        vy: 54,
        kind: dropHeart ? 'repair' : 'credit',
        value: dropHeart ? 2 : 18 + this.sector * 4,
        life: 12,
      });
      this.score += 650 * this.combo;
      this.novaCharge = Math.min(100, this.novaCharge + 14);
      this.addPopup(dropX, dropY, dropHeart ? 'COUNTER! +HEART' : 'COUNTER! +CR', dropHeart ? '#38E8FF' : '#FACC15');
      soundEngine.playEnemyKill(3);
    } else {
      soundEngine.playEnemyHit();
    }
  }

  private fireWeapons() {
    const hasPierce = this.activePerks.has('piercing-bolts');
    const hasBounce = this.activePerks.has('ricochet-bolts');
    const hasSteady = this.activePerks.has('steady-aim');
    const hasHeavy = this.activePerks.has('heavy-caliber');
    const odSpeedMult = this.overdriveTimer > 0 ? 1.15 : 1;
    const spd = 680 * (hasPierce ? 1.1 : 1) * (hasSteady ? 1.14 : 1) * odSpeedMult;
    const spreadScale = hasSteady ? 0.88 : 1;
    const dmgScale = hasHeavy ? 1.16 : 1;
    const isNyan = this.skinId === 'NYAN CAT';
    let nyanBonus = 0;
    if (isNyan) {
      this.nyanShotCounter = (this.nyanShotCounter + 1) % 3;
      if (this.nyanShotCounter === 0) nyanBonus = 1;
    }
    const lv = this.upgrades.blasterLevel + nyanBonus;
    const skin = this.getActiveSkin();
    const fireFx = this.getActiveSkinFx().fire;

    this.shotIndex += 1;
    const isCritVolley = this.activePerks.has('focus-lens') && this.shotIndex % 5 === 0;
    const ammoPalette =
      fireFx.ammoColors.length > 0 ? fireFx.ammoColors : [fireFx.primary];
    const boltW = (fireFx.ammoW || 4) + (hasHeavy ? 2 : 0);
    const boltH = (fireFx.ammoH || 13) + (hasHeavy ? 2 : 0);

    const spawnBarrelFx = (bx: number, by: number, col: string) => {
      this.muzzleFlashes.push({
        x: bx,
        y: by + 2,
        color: col,
        life: 0.065,
        maxLife: 0.065,
      });
      for (const side of [-1, 1]) {
        this.barrelSparks.push({
          x: bx,
          y: by + 2,
          vx: side * (35 + Math.random() * 45),
          vy: -(110 + Math.random() * 90),
          color: side === 1 ? '#FFFFFF' : col,
          life: 0.09,
          maxLife: 0.09,
        });
      }
    };

    const add = (offX: number, spread: number, color: string, dmg = 1, offY = -16, spawnFx = false) => {
      const a = -Math.PI / 2 + spread * spreadScale;
      const bx = this.px + offX;
      const by = this.py + offY;
      const finalDmg = dmg * dmgScale * (isCritVolley ? 1.45 : 1);
      this.bullets.push({
        x: bx,
        y: by,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        fromPlayer: true,
        color: isCritVolley ? '#F472B6' : color,
        w: isCritVolley ? boltW + 1 : boltW,
        h: isCritVolley ? boltH + 2 : boltH,
        dmg: finalDmg,
        isCrit: isCritVolley,
        piercesLeft: hasPierce ? 1 : 0,
        piercedTargets: hasPierce ? new Set() : undefined,
        bounces: hasBounce ? 1 : 0,
      });
      if (spawnFx) spawnBarrelFx(bx, by, isCritVolley ? '#F472B6' : color);
    };

    const pickCol = (offset: number) =>
      ammoPalette[(this.shotIndex + offset) % ammoPalette.length];

    if (lv <= 1) {
      add(-11, 0, pickCol(0), 1.18, -16, true);
      add(11, 0, pickCol(1), 1.18, -16, true);
    } else if (lv === 2) {
      add(-11, -0.055, pickCol(0), 1.0, -16, true);
      add(0, 0, isNyan ? RAINBOW_FLAME_COLORS[2] : pickCol(1), 1.08, -18, false);
      add(11, 0.055, pickCol(2), 1.0, -16, true);
    } else if (lv === 3) {
      add(-12, -0.09, pickCol(1), 0.88, -14, false);
      add(-4, -0.02, pickCol(0), 0.94, -16, true);
      add(4, 0.02, pickCol(0), 0.94, -16, true);
      add(12, 0.09, pickCol(1), 0.88, -14, false);
    } else {
      add(-14, -0.125, pickCol(1), 0.8, -14, false);
      add(-7, -0.038, pickCol(0), 0.86, -16, true);
      add(0, 0, isNyan ? RAINBOW_FLAME_COLORS[2] : pickCol(2), 0.92, -18, false);
      add(7, 0.038, pickCol(0), 0.86, -16, true);
      add(14, 0.125, pickCol(1), 0.8, -14, false);
    }

    // Subtle aerospace recoil nudge from SoulbreakerShooterUI
    this.pvy = Math.min(300, this.pvy + 10);

    // Fork Shot (Wave 1): every 4th volley fires 2 angled wing bolts at 45% dmg
    if (this.activePerks.has('split-muzzle') && this.shotIndex % 4 === 0) {
      for (const angOff of [-0.24, 0.24]) {
        const a = -Math.PI / 2 + angOff * spreadScale;
        this.bullets.push({
          x: this.px + (angOff < 0 ? -12 : 12),
          y: this.py - 12,
          vx: Math.cos(a) * spd * 0.94,
          vy: Math.sin(a) * spd * 0.94,
          fromPlayer: true,
          isMiniSplit: true,
          color: '#38BDF8',
          w: 3,
          h: 10,
          dmg: 0.45 * dmgScale,
          bounces: hasBounce ? 1 : 0,
        });
      }
    }

    // Tail Stinger (Wave 3): every 3rd volley fires a rear downward bolt
    if (this.activePerks.has('twin-stinger') && this.shotIndex % 3 === 0) {
      this.bullets.push({
        x: this.px,
        y: this.py + 16,
        vx: 0,
        vy: spd * 0.82,
        fromPlayer: true,
        isRear: true,
        color: '#F97316',
        w: 4,
        h: 11,
        dmg: 0.8 * dmgScale,
      });
    }

    // Micro Seekers (Wave 3): every 6th volley launches 1 mini homing missile
    if (this.activePerks.has('seeker-micro') && this.shotIndex % 6 === 0) {
      this.bullets.push({
        x: this.px,
        y: this.py - 16,
        vx: (this.shotIndex % 12 === 0 ? -1 : 1) * 75,
        vy: -360,
        fromPlayer: true,
        color: '#FDE047',
        w: 5,
        h: 10,
        dmg: 0.9 * dmgScale,
        kind: 'homing',
        life: 2.2,
      });
    }

    // Flak Burst (Wave 6): every 7th volley fires 3 short-range pellets
    if (this.activePerks.has('flak-cannon') && this.shotIndex % 7 === 0) {
      for (const angOff of [-0.22, 0, 0.22]) {
        const a = -Math.PI / 2 + angOff * spreadScale;
        this.bullets.push({
          x: this.px,
          y: this.py - 14,
          vx: Math.cos(a) * 520,
          vy: Math.sin(a) * 520,
          fromPlayer: true,
          isFlak: true,
          color: '#FB923C',
          w: 5,
          h: 6,
          dmg: 0.55 * dmgScale,
          life: 0.44,
        });
      }
    }

    // Mini Singularity (Wave 10): every 10th volley launches a gravity orb
    if (this.activePerks.has('gravity-well-shot') && this.shotIndex % 10 === 0) {
      this.bullets.push({
        x: this.px,
        y: this.py - 18,
        vx: 0,
        vy: -spd * 0.68,
        fromPlayer: true,
        isGravOrb: true,
        color: '#A855F7',
        w: 9,
        h: 9,
        dmg: 1.4 * dmgScale,
      });
    }

    // Echo Volley (Wave 12): 15% chance to queue a delayed ghost bolt
    if (this.activePerks.has('quantum-echo') && this.rand() < 0.15 && this.delayedEchoes.length < 6) {
      this.delayedEchoes.push({ delay: 0.12, x: this.px, y: this.py - 16 });
    }

    // R-9A ARROW Special Ability: FORCE WAVE (heavy piercing Force Pod bolt every 3rd volley)
    if (this.skinId === 'R-9A ARROW' && this.shotIndex % 3 === 0) {
      const fx = this.px;
      const fy = this.py - 20;
      this.bullets.push({
        x: fx,
        y: fy,
        vx: 0,
        vy: -spd * 1.22,
        fromPlayer: true,
        color: '#4BF5FF',
        w: 9,
        h: 20,
        dmg: 1.8 * dmgScale,
        piercesLeft: 3,
        piercedTargets: new Set(),
        bounces: hasBounce ? 1 : 0,
      });
      spawnBarrelFx(fx, fy, '#FFB830');
    }

    // VIC VIPER Special Ability: OPTION DRONE (extra Option laser every 2nd volley)
    if (this.skinId === 'VIC VIPER' && this.shotIndex % 2 === 0) {
      const nowT = performance.now() * 0.0035;
      const optOffX = Math.sin(nowT) * 24;
      const optOffY = 10 + Math.cos(nowT) * 4;
      add(optOffX, 0, '#5FD2FF', 0.72, optOffY - 12, true);
    }

    // BLUE BOMBER Special Ability (#80): CHARGED BUSTER SHOT
    if (this.skinId === 'BLUE BOMBER' && this.busterCharge >= 1) {
      this.busterCharge = 0;
      const bx = this.px;
      const by = this.py - 20;
      this.bullets.push({
        x: bx,
        y: by,
        vx: 0,
        vy: -spd * 1.18,
        fromPlayer: true,
        color: '#80F5FF',
        w: 12,
        h: 18,
        dmg: 2.6 * dmgScale,
        piercesLeft: 3,
        piercedTargets: new Set(),
        bounces: hasBounce ? 1 : 0,
      });
      spawnBarrelFx(bx, by, '#38B6FF');
      this.burst(bx, by, '#80F5FF', 5);
    }

    // SOUL BREAKER Special Ability (#100): Piercing Soul Crescent every 4th volley
    if (this.skinId === 'SOUL BREAKER' && this.shotIndex % 4 === 0) {
      const sx = this.px;
      const sy = this.py - 20;
      this.bullets.push({
        x: sx,
        y: sy,
        vx: 0,
        vy: -spd * 1.24,
        fromPlayer: true,
        color: '#E879F9',
        w: 16,
        h: 14,
        dmg: 1.85 * dmgScale,
        piercesLeft: 3,
        piercedTargets: new Set(),
        bounces: hasBounce ? 1 : 0,
      });
      spawnBarrelFx(sx, sy, '#38E8FF');
    }

    // Wingman Pods Rogue Perk: twin synced bursts every 2nd volley
    if (this.activePerks.has('wingman-drones')) {
      this.wingmanShotParity = (this.wingmanShotParity + 1) % 2;
      if (this.wingmanShotParity === 0) {
        add(-26, 0, '#4ADE80', 0.55, 0);
        add(26, 0, '#4ADE80', 0.55, 0);
      }
    }

    // Active Secondary Weapon Module
    if (this.subWeaponId === 'pulse-pods' && this.shotIndex % 3 === 0) {
      add(-18, -0.09, '#38E8FF', 0.72, -6, false);
      add(18, 0.09, '#38E8FF', 0.72, -6, false);
    } else if (this.subWeaponId === 'homing-missiles' && this.shotIndex % 4 === 0) {
      for (const side of [-14, 14]) {
        this.bullets.push({
          x: this.px + side,
          y: this.py - 8,
          vx: side * 5.5,
          vy: -360,
          fromPlayer: true,
          color: '#FACC15',
          w: 6,
          h: 11,
          dmg: 1.25 * dmgScale,
          kind: 'homing',
          life: 2.5,
          bounces: hasBounce ? 1 : 0,
        });
      }
      soundEngine.playMissileFire();
    } else if (this.subWeaponId === 'rail-lance' && this.shotIndex % 5 === 0) {
      this.bullets.push({
        x: this.px,
        y: this.py - 20,
        vx: 0,
        vy: -spd * 1.38,
        fromPlayer: true,
        color: '#EC4899',
        w: 7,
        h: 28,
        dmg: 1.95 * dmgScale,
        piercesLeft: 4,
        piercedTargets: new Set(),
        bounces: hasBounce ? 1 : 0,
      });
      spawnBarrelFx(this.px, this.py - 20, '#EC4899');
      soundEngine.playRailFire();
    }

    // 4th-Wall Counter-Bolt: lining up with an outside Left/Right/Bottom companion fires a cross-border counter shot!
    if (this.outerCompanions.length > 0 && this.counterBoltCd <= 0) {
      const aligned = this.outerCompanions.find(
        (c) =>
          (c.edge === 'left' && Math.abs(this.py - c.y) < 72) ||
          (c.edge === 'right' && Math.abs(this.py - c.y) < 72) ||
          (c.edge === 'bottom' && Math.abs(this.px - c.x) < 72)
      );
      if (aligned) {
        this.counterBoltCd = 0.2;
        const ang = Math.atan2(aligned.y - this.py, aligned.x - this.px);
        const hasCrossfire = this.activePerks.has('counter-barrage');
        const cbSpd = hasCrossfire ? 912 : 760;
        this.bullets.push({
          x: this.px + Math.cos(ang) * 14,
          y: this.py + Math.sin(ang) * 14,
          vx: Math.cos(ang) * cbSpd,
          vy: Math.sin(ang) * cbSpd,
          fromPlayer: true,
          color: '#38E8FF',
          w: 6,
          h: 12,
          dmg: 1.4 * dmgScale,
          isCounterBolt: true,
        });
        if (hasCrossfire) {
          const flankA = ang + (this.shotIndex % 2 === 0 ? 0.12 : -0.12);
          this.bullets.push({
            x: this.px + Math.cos(flankA) * 14,
            y: this.py + Math.sin(flankA) * 14,
            vx: Math.cos(flankA) * cbSpd,
            vy: Math.sin(flankA) * cbSpd,
            fromPlayer: true,
            color: '#F472B6',
            w: 5,
            h: 10,
            dmg: 0.9 * dmgScale,
            isCounterBolt: true,
          });
        }
      }
    }

    soundEngine.playPlayerFire(fireFx.pitchStart, fireFx.pitchEnd, fireFx.wave, lv);
  }

  private severBossPart(idx: number, bossOwner?: Enemy, staggerAllowed = true) {
    const tur = this.bossTurrets[idx];
    if (!tur) return;
    this.bossTurrets.splice(idx, 1);

    const owner = bossOwner ?? this.enemies.find((e) => e.kind === 'boss');
    if (owner) {
      if (!owner.brokenSockets) owner.brokenSockets = [];
      owner.brokenSockets.push({
        offsetX: tur.offsetX,
        offsetY: tur.offsetY,
        mountX: tur.mountX,
        mountY: tur.mountY,
        color: tur.color,
      });

      const dirX = tur.sideSign !== 0 ? tur.sideSign : Math.random() < 0.5 ? -1 : 1;
      this.severedParts.push({
        x: tur.x,
        y: tur.y,
        vx: dirX * (68 + Math.random() * 42) + owner.vx * 0.2,
        vy: 52 + Math.random() * 44,
        rot: 0,
        vRot: dirX * (4.2 + Math.random() * 3.5),
        scale: tur.scale,
        shape: tur.shape,
        sideSign: tur.sideSign,
        palette: owner.palette,
        threatColor: owner.bossSpec?.threatColor ?? tur.color,
        accentColor: owner.bossSpec?.accentColor ?? tur.color,
        life: 1.05,
        maxLife: 1.05,
      });
    }

    this.burst(tur.x, tur.y, '#FACC15', 16);
    this.burst(tur.x, tur.y, tur.color, 8);
    this.score += Math.round(300 * this.combo * this.getScoreMult());
    this.pickups.push({
      x: tur.x,
      y: tur.y,
      vy: 58,
      kind: 'credit',
      value: 12 + this.sector * 3,
      life: 11,
    });

    if (
      staggerAllowed &&
      this.bossTurrets.length === 0 &&
      this.bossTurretTotal > 0 &&
      (!owner || owner.hp > 0)
    ) {
      this.bossStaggerTimer = this.activePerks.has('stagger-master') ? 3.0 : 2.0;
      this.bullets = this.bullets.filter((b) => b.fromPlayer);
      this.arenaLasers = [];
      this.outerBeams = [];
      const bonusCr = Math.round((35 + this.sector * 8) * this.getModeCreditMult());
      this.credits += bonusCr;
      this.runCreditsEarned += bonusCr;
      this.score += Math.round(1200 * this.combo * this.getScoreMult());
      this.shockwaves.push({
        x: tur.x,
        y: tur.y,
        radius: 14,
        maxRadius: 320,
        color: '#FACC15',
        life: 0.45,
        maxLife: 0.45,
      });
      this.addPopup(tur.x, tur.y - 16, `ALL PARTS SHATTERED! +${bonusCr}CR`, '#FACC15');
      soundEngine.playDetermination();
      triggerHaptic('nova', this.hapticsEnabled);
    } else {
      this.addPopup(tur.x, tur.y - 12, `${tur.label} BROKEN!`, '#FACC15');
      soundEngine.playEnemyKill(2);
    }
  }

  private checkBossPartBreakThresholds(boss: Enemy) {
    if (boss.kind !== 'boss' || boss.hp <= 0 || this.bossTurrets.length === 0) return;
    const hpRatio = boss.hp / Math.max(1, boss.maxHp);
    for (let ti = this.bossTurrets.length - 1; ti >= 0; ti--) {
      if (hpRatio <= this.bossTurrets[ti].breakAtHpRatio) {
        this.severBossPart(ti, boss, true);
      }
    }
  }

  private damageBossTurret(idx: number, dmg: number) {
    const tur = this.bossTurrets[idx];
    if (!tur) return;
    const bossOwner = this.enemies.find((e) => e.kind === 'boss');
    if (bossOwner && this.isBossShieldedByTether(bossOwner)) {
      this.notifyTetherShield(tur.x, tur.y);
      return;
    }

    tur.hp -= dmg;
    tur.flash = 0.08;
    this.burst(tur.x, tur.y, '#FFFFFF', 3);

    // Direct hits on integrated boss parts damage the boss itself too (never wasted DPS!)
    if (bossOwner) {
      bossOwner.hp -= dmg * 1.08;
      bossOwner.flash = 0.06;
    }

    if (tur.hp <= 0) {
      this.severBossPart(idx, bossOwner, true);
    } else {
      soundEngine.playEnemyHit();
    }

    if (bossOwner && bossOwner.hp <= 0) {
      const bossIdx = this.enemies.indexOf(bossOwner);
      if (bossIdx !== -1) this.killEnemy(bossIdx, true);
    } else if (bossOwner) {
      this.checkBossPartBreakThresholds(bossOwner);
    }
  }

  private findNearestParryTarget(ox: number, oy: number): { x: number; y: number } {
    let bestX = ox;
    let bestY = 0;
    let bestD = Infinity;
    for (const e of this.enemies) {
      if (e.cloaked) continue;
      const d = Math.hypot(e.x - ox, e.y - oy);
      if (d < bestD) {
        bestD = d;
        bestX = e.x;
        bestY = e.y;
      }
    }
    for (const t of this.bossTurrets) {
      const d = Math.hypot(t.x - ox, t.y - oy);
      if (d < bestD) {
        bestD = d;
        bestX = t.x;
        bestY = t.y;
      }
    }
    for (const c of this.outerCompanions) {
      const d = Math.hypot(c.x - ox, c.y - oy);
      if (d < bestD) {
        bestD = d;
        bestX = c.x;
        bestY = c.y;
      }
    }
    return { x: bestX, y: bestY };
  }

  private applyParryPerks() {
    if (this.activePerks.has('parry-siphon')) {
      this.novaCharge = Math.min(100, this.novaCharge + 12);
      this.dashCharge = Math.min(1, this.dashCharge + 0.08);
    }
    if (this.activePerks.has('siphon-parry')) {
      this.parrySiphonCounter += 1;
      if (this.parrySiphonCounter >= 6) {
        this.parrySiphonCounter = 0;
        if (this.mode !== 'glass-cannon' && this.frenzyTimer <= 0 && this.hull < this.maxHull) {
          this.hull = Math.min(this.maxHull, this.hull + 1);
          this.addPopup(this.px, this.py - 34, 'SOUL PARRY +1/2 HEART', '#2DD4BF');
          soundEngine.playPickup('repair');
        }
      }
    }
  }

  private triggerBulletParry(b: Bullet) {
    const tgt = this.findNearestParryTarget(b.x, b.y);
    const baseA = Math.atan2(tgt.y - b.y, tgt.x - b.x);
    const cbSpdBoost = this.activePerks.has('counter-barrage') ? 1.2 : 1;
    const fireGoldBolt = (ang: number, spd = 780, dmg = 2.8) => {
      this.bullets.push({
        x: b.x,
        y: b.y,
        vx: Math.cos(ang) * spd * cbSpdBoost,
        vy: Math.sin(ang) * spd * cbSpdBoost,
        fromPlayer: true,
        isCounterBolt: true,
        color: '#FACC15',
        w: 7,
        h: 15,
        dmg,
        piercesLeft: 1,
        piercedTargets: new Set(),
      });
    };

    if (this.parryCharge >= 50) {
      this.parryCharge = Math.max(0, this.parryCharge - 50);
      for (const off of [-0.18, 0, 0.18]) {
        fireGoldBolt(baseA + off, 800, 3.0);
      }
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 12,
        maxRadius: 110,
        color: '#FACC15',
        life: 0.28,
        maxLife: 0.28,
      });
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const eb = this.bullets[i];
        if (!eb.fromPlayer && Math.hypot(eb.x - this.px, eb.y - this.py) <= 90) {
          this.burst(eb.x, eb.y, '#FACC15', 2);
          this.bullets.splice(i, 1);
        }
      }
      const crGain = Math.max(2, Math.round(2 * this.getModeCreditMult()));
      this.credits += crGain;
      this.runCreditsEarned += crGain;
      this.score += Math.round(80 * this.combo * this.getScoreMult());
      this.addPopup(this.px, this.py - 28, `PARRY BURST! +${crGain}CR`, '#FACC15');
    } else {
      fireGoldBolt(baseA, 780, 2.8);
      this.parryCharge = Math.min(100, this.parryCharge + 15);
      this.score += Math.round(40 * this.combo * this.getScoreMult());
      if (this.parryPopupCd <= 0) {
        this.parryPopupCd = 0.25;
        this.addPopup(this.px, this.py - 24, 'PARRY!', '#FACC15');
      }
    }
    this.applyParryPerks();
    this.burst(b.x, b.y, '#FACC15', 6);
    soundEngine.playSawParry();
    triggerHaptic('dash', this.hapticsEnabled);
  }

  private triggerLaserParry(ox: number, oy: number) {
    if (this.parryPopupCd > 0) return;
    this.parryPopupCd = 0.28;
    const tgt = this.findNearestParryTarget(this.px, this.py);
    const baseA = Math.atan2(tgt.y - this.py, tgt.x - this.px);
    const burstCount = this.parryCharge >= 50;
    const offsets = burstCount ? [-0.28, -0.14, 0, 0.14, 0.28] : [-0.16, 0, 0.16];
    const hasPrismCap = this.activePerks.has('laser-absorber');
    const prismDmgMult = hasPrismCap ? 1.35 : 1;
    const cbSpdBoost = this.activePerks.has('counter-barrage') ? 1.2 : 1;
    if (burstCount) {
      this.parryCharge = Math.max(0, this.parryCharge - 50);
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 14,
        maxRadius: 125,
        color: '#FACC15',
        life: 0.3,
        maxLife: 0.3,
      });
    } else {
      this.parryCharge = Math.min(100, this.parryCharge + 25);
    }
    for (const off of offsets) {
      this.bullets.push({
        x: this.px,
        y: this.py - 10,
        vx: Math.cos(baseA + off) * 800 * cbSpdBoost,
        vy: Math.sin(baseA + off) * 800 * cbSpdBoost,
        fromPlayer: true,
        isCounterBolt: true,
        color: hasPrismCap ? '#E879F9' : '#FACC15',
        w: 7,
        h: 15,
        dmg: (burstCount ? 3.0 : 2.6) * prismDmgMult,
        piercesLeft: 1,
        piercedTargets: new Set(),
      });
    }
    if (hasPrismCap) {
      this.dashCharge = Math.min(1, this.dashCharge + 0.2);
    }
    this.applyParryPerks();
    this.burst((this.px + ox) * 0.5, (this.py + oy) * 0.5, '#FACC15', 8);
    this.score += Math.round(110 * this.combo * this.getScoreMult());
    this.addPopup(this.px, this.py - 28, 'LASER PARRY!', '#FACC15');
    soundEngine.playSawParry();
    triggerHaptic('nova', this.hapticsEnabled);
  }

  private spawnWaveEnemy() {
    const isBoss = this.isBossWaveFor(this.sector);
    if (isBoss) {
      const bossSpec =
        this.currentWaveBossSpec ??
        pickRandomizedBossForWave({
          wave: this.sector,
          isBossRush: this.bossRush,
          rng: () => this.rand(),
          usedBossIds: this.usedBossIds,
          lastBossId: this.lastBossId,
          practiceBossId: this.mode === 'boss-practice' ? this.practiceBossId : null,
        });
      this.usedBossIds.add(bossSpec.id);
      this.lastBossId = bossSpec.id;
      this.runBossSeen[bossSpec.id] = (this.runBossSeen[bossSpec.id] ?? 0) + 1;

      const stageTuning = getStageBossTuning({
        wave: this.sector,
        boss: bossSpec,
        difficulty: this.difficulty,
        isBossRush: this.bossRush,
        isPractice: this.mode === 'boss-practice',
        loopCount: this.loopCount,
      });
      const bossHp = stageTuning.maxHp;
      const bossX = ARENA_WIDTH / 2;
      const bossY = -52;
      this.enemies.push({
        kind: 'boss',
        bossSpec,
        stageTuning,
        x: bossX,
        y: bossY,
        anchorX: bossX,
        targetY: 136,
        vx: 95,
        vy: 0,
        hp: bossHp,
        maxHp: bossHp,
        radius: bossSpec.radius,
        fireTimer: 0.7,
        abilityTimer: 1.8,
        telegraphTimer: 0,
        telegraphX: ARENA_WIDTH / 2,
        phase: 0,
        flash: 0,
        patternStep: 0,
        cloaked: false,
        shieldFront: false,
        orbitalCount: bossSpec.signature === 'bastion-orbs' ? 4 : 0,
        animStyle: bossSpec.animStyle,
        matrix: bossSpec.matrix,
        palette: bossSpec.palette,
        dashState: 'idle',
        dashTimer: 0,
        specialTimer: 1.6,
        stance: 0,
        gridCol: 1,
        brokenSockets: [],
      });

      const partLoadout = getBossPartLoadout(bossSpec, stageTuning.stageRank, this.bossRush);
      this.bossTurrets = partLoadout.map((part, idx) => {
        const partHp = Math.max(5, Math.round(bossHp * part.armorScale));
        return {
          id: this.nextFxId++,
          label: part.label,
          shape: part.shape,
          sideSign: part.offsetX < -1 ? -1 : part.offsetX > 1 ? 1 : 0,
          offsetX: part.offsetX,
          offsetY: part.offsetY,
          mountX: part.mountX,
          mountY: part.mountY,
          hitRadius: part.hitRadius,
          breakAtHpRatio: part.breakAtHpRatio,
          scale: part.scale,
          x: bossX + part.offsetX,
          y: bossY + part.offsetY,
          aimAngle: Math.PI / 2,
          recoil: 0,
          hp: partHp,
          maxHp: partHp,
          flash: 0,
          fireTimer: 1.05 + idx * 0.35,
          color: part.weapon.colorOverride ?? bossSpec.accentColor,
          weapon: part.weapon,
        };
      });
      this.bossTurretTotal = this.bossTurrets.length;
      this.bossStaggerTimer = 0;
      return;
    }

    const pool = getEnemyPoolForWave(this.sector);
    const spawnAsElite =
      this.sector >= 2 &&
      !this.eliteSpawnedThisWave &&
      this.waveSpawned === Math.floor(this.waveTotal * 0.5);

    const newer = pool.filter((e) => e.unlockWave >= Math.max(1, this.sector - 3));
    const elitePool = pool.filter((e) => e.tier >= 2);
    const chosenPool = spawnAsElite && elitePool.length > 0
      ? elitePool
      : newer.length > 0 && this.rand() < 0.65
      ? newer
      : pool;
    const variant = chosenPool[Math.floor(this.rand() * chosenPool.length)];
    this.runEnemySeen[variant.id] = (this.runEnemySeen[variant.id] ?? 0) + 1;
    const baseScaledHp = Math.round(
      variant.baseHp * (1 + (this.sector - 1) * 0.12) * (this.difficulty === 'VOID-HARD' ? 1.15 : 1)
    );
    const hp = spawnAsElite ? Math.round(baseScaledHp * 2.4) : baseScaledHp;
    const laneX = 56 + this.rand() * (ARENA_WIDTH - 112);
    const targetY =
      variant.movePattern === 'sine-dive' && !spawnAsElite
        ? ARENA_HEIGHT + 40
        : variant.movePattern === 'fortress-anchor'
        ? 85 + this.rand() * 55
        : 92 + this.rand() * 140;

    if (spawnAsElite) {
      this.eliteSpawnedThisWave = true;
      this.sectorHazardBanner = `ELITE DETECTED // ${variant.name}`;
      this.sectorHazardBannerTimer = 1.8;
      soundEngine.playHazardWarning();
    }

    this.enemies.push({
      kind: 'variant',
      variant,
      x: laneX,
      y: -30,
      anchorX: laneX,
      targetY,
      vx: (this.rand() < 0.5 ? -1 : 1) * variant.speed,
      vy: variant.speed,
      hp,
      maxHp: hp,
      radius: spawnAsElite ? variant.radius + 4 : variant.radius,
      fireTimer: 0.85 + this.rand() * 0.85,
      abilityTimer: 2.2 + this.rand() * 1.4,
      telegraphTimer: 0,
      telegraphX: laneX,
      phase: this.rand() * Math.PI * 2,
      flash: 0,
      patternStep: 0,
      cloaked: false,
      shieldFront: spawnAsElite || variant.ability === 'frontal-shield',
      orbitalCount: variant.ability === 'orbital-guard' ? 2 : 0,
      animStyle: variant.animStyle,
      matrix: variant.matrix,
      palette: variant.palette,
      isElite: spawnAsElite,
    });
  }

  private spawnMiniShard(
    x: number,
    y: number,
    color: string,
    vxSign: number,
    role: MiniShardRole = 'fractal-shard'
  ) {
    const fastFlier =
      role === 'hive-wasp' ||
      role === 'scarab-drone' ||
      role === 'bio-hornet' ||
      role === 'storm-spark' ||
      role === 'web-spider';
    this.enemies.push({
      kind: 'mini',
      miniRole: role,
      x,
      y,
      anchorX: x,
      targetY: y + 40,
      vx: vxSign * (fastFlier ? 172 : role === 'omega-bit' ? 160 : 145),
      vy: role === 'brood-mite' ? 115 : fastFlier ? 152 : 135,
      hp: role === 'brood-mite' || role === 'omega-bit' ? 3 : 2,
      maxHp: role === 'brood-mite' || role === 'omega-bit' ? 3 : 2,
      radius: 9,
      fireTimer: fastFlier || role === 'omega-bit' ? 0.78 : 0.95,
      abilityTimer: 99,
      telegraphTimer: 0,
      telegraphX: x,
      phase: Math.random() * Math.PI * 2,
      flash: 0.1,
      patternStep: 0,
      cloaked: false,
      shieldFront: false,
      orbitalCount: 0,
      animStyle: fastFlier
        ? 'wing-flap'
        : role === 'brood-mite'
          ? 'pincer-snap'
          : 'spin-core',
      matrix: MINI_MATRICES[role],
      palette: { W: '#FFFFFF', S: color, C: '#FACC15', D: '#1E293B', K: '#38E8FF', P: '#E879F9' },
    });
  }

  private fireEnemyPattern(e: Enemy, bulletMult: number) {
    const ability = e.variant?.ability ?? 'aimed-shot';
    const col = e.variant?.bulletColor ?? '#38E8FF';
    const tier = e.variant?.tier ?? 1;
    const baseA = tier >= 3 ? this.leadAngleToPlayer(e.x, e.y, 230 * bulletMult, 0.65) : Math.atan2(this.py - e.y, this.px - e.x);

    switch (ability) {
      case 'aimed-shot': {
        this.pushEnemyBullet({
          x: e.x,
          y: e.y + 8,
          vx: Math.cos(baseA) * 220 * bulletMult,
          vy: Math.sin(baseA) * 220 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 6,
          h: 6,
          dmg: 1,
        });
        break;
      }
      case 'radial-bloom': {
        for (let k = 0; k < 6; k++) {
          const a = e.phase + (k / 6) * Math.PI * 2;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 155 * bulletMult,
            vy: Math.sin(a) * 155 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
          });
        }
        break;
      }
      case 'orbital-guard': {
        for (const side of [-1, 1]) {
          const a = baseA + side * 0.34;
          this.pushEnemyBullet({
            x: e.x + side * 10,
            y: e.y + 8,
            vx: Math.cos(a) * 195 * bulletMult,
            vy: Math.sin(a) * 195 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 11,
            dmg: 1,
            kind: 'standard',
          });
        }
        break;
      }
      case 'triple-fan':
      case 'frontal-shield':
      case 'splitter': {
        for (let s = -1; s <= 1; s++) {
          const a = baseA + s * 0.24;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 205 * bulletMult,
            vy: Math.sin(a) * 205 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 7,
            dmg: 1,
          });
        }
        break;
      }
      case 'spiral-stream': {
        e.patternStep += 1;
        for (let arm = 0; arm < 2; arm++) {
          const a = e.patternStep * 0.45 + arm * Math.PI;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 175 * bulletMult,
            vy: Math.sin(a) * 175 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
          });
        }
        break;
      }
      case 'homing-orb': {
        this.pushEnemyBullet({
          x: e.x,
          y: e.y + 10,
          vx: Math.cos(baseA) * 165 * bulletMult,
          vy: Math.sin(baseA) * 165 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 8,
          h: 8,
          dmg: 1,
          kind: 'homing',
          life: 2.8,
        });
        break;
      }
      case 'mine-layer': {
        soundEngine.playEnemyAbility('mine');
        this.pushEnemyBullet({
          x: e.x,
          y: e.y + 12,
          vx: (Math.random() - 0.5) * 35,
          vy: 55,
          fromPlayer: false,
          color: col,
          w: 9,
          h: 9,
          dmg: 1,
          kind: 'mine',
          life: 2.2,
        });
        break;
      }
      case 'boomerang-arc': {
        for (const side of [-1, 1]) {
          this.pushEnemyBullet({
            x: e.x + side * 8,
            y: e.y + 8,
            vx: side * 195 * bulletMult,
            vy: 140 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 7,
            h: 7,
            dmg: 1,
            kind: 'boomerang',
            life: 3.0,
          });
        }
        break;
      }
      case 'ricochet-orb': {
        const a = baseA + (Math.random() - 0.5) * 0.5;
        this.pushEnemyBullet({
          x: e.x,
          y: e.y + 10,
          vx: Math.cos(a) * 235 * bulletMult,
          vy: Math.sin(a) * 235 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 7,
          h: 7,
          dmg: 1,
          kind: 'ricochet',
          bounces: 2,
        });
        break;
      }
      case 'cryo-burst': {
        // Distinct 4-way X-pattern frost needles (differs from Cryo Monarch's slow shattering frost bombs)
        const base = e.phase * 0.4 + Math.PI / 4;
        for (let k = 0; k < 4; k++) {
          const a = base + (k * Math.PI) / 2;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 185 * bulletMult,
            vy: Math.sin(a) * 185 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 5,
            h: 11,
            dmg: 1,
            kind: 'standard',
          });
        }
        break;
      }
      case 'cross-nova': {
        const rot = e.patternStep++ % 2 === 0 ? 0 : Math.PI / 4;
        for (let k = 0; k < 4; k++) {
          const a = rot + (k * Math.PI) / 2;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 210 * bulletMult,
            vy: Math.sin(a) * 210 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 12,
            dmg: 1,
          });
        }
        break;
      }
      case 'mortar-cluster': {
        // High-speed 3-way cinder barrage (distinct from boss siege-mortar bombs)
        for (const off of [-0.28, 0, 0.28]) {
          const a = baseA + off;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 225 * bulletMult,
            vy: Math.sin(a) * 225 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 12,
            dmg: 1,
            kind: 'standard',
          });
        }
        break;
      }
      case 'twin-rail': {
        for (const side of [-10, 10]) {
          this.pushEnemyBullet({
            x: e.x + side,
            y: e.y + 12,
            vx: 0,
            vy: 340 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 5,
            h: 15,
            dmg: 1,
          });
        }
        break;
      }
      case 'chain-bolt': {
        for (const off of [-0.35, 0, 0.35]) {
          const a = baseA + off;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 265 * bulletMult,
            vy: Math.sin(a) * 265 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 5,
            h: 13,
            dmg: 1,
            kind: 'ricochet',
            bounces: 1,
          });
        }
        break;
      }
      case 'cloak-ambush':
      case 'regen-siphon':
      case 'gravity-vortex': {
        for (let s = -1; s <= 1; s++) {
          const a = baseA + s * 0.2;
          this.pushEnemyBullet({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 195 * bulletMult,
            vy: Math.sin(a) * 195 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
          });
        }
        break;
      }
      default:
        break;
    }

    this.emitMuzzleSparks(e.x, e.y + 8, baseA, col, 3, 145);
  }

  private spawnBossLaser(opts: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width: number;
    color: string;
    telegraph: number;
    active: number;
    anchorBoss?: boolean;
    angle?: number;
    angularVel?: number;
    length?: number;
    reverseAt?: number;
  }) {
    this.arenaLasers.push({
      id: this.nextFxId++,
      x1: opts.x1,
      y1: opts.y1,
      x2: opts.x2,
      y2: opts.y2,
      width: opts.width,
      color: opts.color,
      telegraphTimer: opts.telegraph,
      activeTimer: opts.active,
      maxActive: opts.active,
      anchorBoss: opts.anchorBoss,
      angle: opts.angle,
      angularVel: opts.angularVel,
      length: opts.length,
      reverseAt: opts.reverseAt,
      reversed: false,
    });
  }

  private leadAngleToPlayer(x: number, y: number, bulletSpeed: number, lead = 0.72): number {
    const dist = Math.hypot(this.px - x, this.py - y);
    const t = Math.min(0.85, dist / Math.max(120, bulletSpeed));
    const tx = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + this.pvx * t * lead));
    const ty = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + this.pvy * t * lead));
    return Math.atan2(ty - y, tx - x);
  }

  private spawnStasisRingAroundPlayer(
    count: number,
    radius: number,
    color: string,
    freezeTime = 0.78,
    bulletMult = 1
  ) {
    const cx = Math.max(radius + 20, Math.min(ARENA_WIDTH - radius - 20, this.px));
    const cy = Math.max(radius + 54, Math.min(ARENA_HEIGHT - radius - 20, this.py));
    const rot = Math.random() * Math.PI * 2;
    const gapIdx = Math.floor(Math.random() * count);
    for (let k = 0; k < count; k++) {
      if (k === gapIdx) continue;
      const a = rot + (k / count) * Math.PI * 2;
      const bx = cx + Math.cos(a) * radius;
      const by = cy + Math.sin(a) * radius;
      const inA = Math.atan2(cy - by, cx - bx);
      this.pushEnemyBullet({
        x: bx,
        y: by,
        vx: Math.cos(inA) * 205 * bulletMult,
        vy: Math.sin(inA) * 205 * bulletMult,
        fromPlayer: false,
        color,
        w: 7,
        h: 10,
        dmg: 1,
        kind: 'standard',
        freezeDelay: 0.04,
        freezeTimer: freezeTime,
        snapOnUnfreeze: true,
      });
    }
    this.shockwaves.push({
      x: cx,
      y: cy,
      radius: radius * 0.4,
      maxRadius: radius + 16,
      color,
      life: 0.35,
      maxLife: 0.35,
    });
  }

  private fireBossPattern(e: Enemy, bulletMult: number) {
    const boss = e.bossSpec;
    if (!boss) return;
    const stageSpeedMult = e.stageTuning?.bulletSpeedMult ?? 1;
    const stageFireMult = e.stageTuning?.fireRateMult ?? 1;
    bulletMult *= stageSpeedMult;
    const enraged = e.hp < e.maxHp * 0.5;
    const sig = boss.signature;
    const baseA = Math.atan2(this.py - e.y, this.px - e.x);
    e.patternStep = (e.patternStep + 1) % 3;

    const shoot = (
      x: number,
      y: number,
      ang: number,
      spd: number,
      color: string,
      kind: BulletKind = 'standard',
      w = 7,
      h = 7,
      life?: number,
      extra?: Partial<Bullet>
    ) => {
      this.pushEnemyBullet({
        x,
        y,
        vx: Math.cos(ang) * spd * bulletMult,
        vy: Math.sin(ang) * spd * bulletMult,
        fromPlayer: false,
        color,
        w,
        h,
        dmg: 1,
        kind,
        bounces: kind === 'ricochet' ? 1 : 0,
        life,
        ...extra,
      });
      if (Math.random() < 0.7) {
        this.emitMuzzleSparks(x, y, ang, color, 1, 130);
      }
    };

    switch (sig) {
      case 'vortex-ring': {
        // Rotating gate ring + predictive Void Spear every 2nd volley
        const cnt = enraged ? 11 : 9;
        const skipIdx = Math.floor(e.phase * 1.7) % cnt;
        const skipIdx2 = (skipIdx + 1) % cnt;
        for (let k = 0; k < cnt; k++) {
          if (k === skipIdx || k === skipIdx2) continue;
          const col = (e.stance ?? 0) === 0 ? boss.threatColor : boss.accentColor;
          shoot(e.x, e.y + 8, e.phase * 0.55 + (k / cnt) * Math.PI * 2, 165, col);
        }
        if (e.patternStep !== 0) {
          const spearA = this.leadAngleToPlayer(e.x, e.y + 12, 260 * bulletMult, 0.75);
          shoot(e.x, e.y + 12, spearA, 260, '#FFFFFF', 'standard', 7, 14);
        }
        e.fireTimer = enraged ? 1.02 : 1.28;
        break;
      }
      case 'corona-flare': {
        // Tight predictive sun-spark burst + flanking flare bolts between cross-lasers
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 240 * bulletMult, 0.72);
        for (let f = -1; f <= 1; f++) {
          shoot(e.x, e.y + 14, leadA + f * 0.19, 235, f === 0 ? '#FFFFFF' : '#FB923C', 'standard', 7, 13);
        }
        if (enraged || e.patternStep === 1) {
          const rot = e.phase * 0.7;
          for (let k = 0; k < 4; k++) {
            shoot(e.x, e.y + 10, rot + (k / 4) * Math.PI * 2, 175, '#FACC15', 'standard', 6, 12);
          }
        }
        e.fireTimer = enraged ? 0.94 : 1.18;
        break;
      }
      case 'cryo-shatter': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 200 * bulletMult, 0.65);
        for (let f = -1; f <= 1; f++) {
          shoot(e.x, e.y + 12, leadA + f * 0.32, 180, boss.threatColor, 'cryo', 9, 9, 1.05);
        }
        if (enraged && e.patternStep === 2) {
          shoot(e.x, e.y + 14, leadA, 275, '#FFFFFF', 'standard', 6, 16);
        }
        e.fireTimer = enraged ? 1.05 : 1.32;
        break;
      }
      case 'chrono-blink': {
        // Corner teleport + player-surrounding stasis ring OR aimed chrono blades
        const corners = [
          { x: 115, y: 96 },
          { x: 485, y: 96 },
          { x: 300, y: 142 },
          { x: 140, y: 185 },
          { x: 460, y: 185 },
        ];
        if (e.patternStep === 1) {
          const pick = corners[Math.floor(Math.random() * corners.length)];
          this.burst(e.x, e.y, boss.accentColor, 10);
          e.x = pick.x;
          e.y = pick.y;
          e.targetY = pick.y;
          this.burst(e.x, e.y, boss.threatColor, 10);
          soundEngine.playEnemyAbility('warp');
          this.spawnStasisRingAroundPlayer(enraged ? 7 : 6, 132, boss.threatColor, enraged ? 0.68 : 0.78, bulletMult);
        } else {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 210 * bulletMult, 0.68);
          const arcCount = enraged ? 5 : 4;
          for (let k = 0; k < arcCount; k++) {
            const off = (k - (arcCount - 1) / 2) * 0.24;
            shoot(e.x, e.y + 12, leadA + off, 195, boss.threatColor, 'standard', 7, 11, undefined, {
              freezeDelay: 0.24,
              freezeTimer: 0.72,
              snapOnUnfreeze: true,
            });
          }
        }
        e.fireTimer = enraged ? 1.22 : 1.5;
        break;
      }
      case 'siege-mortar': {
        // High-velocity twin/triple predictive railguns + mortar shell
        const railA = this.leadAngleToPlayer(e.x, e.y + 18, 325 * bulletMult, 0.78);
        if (enraged) {
          for (let f = -1; f <= 1; f++) {
            shoot(e.x + f * 18, e.y + 18, railA + f * 0.11, 325, boss.accentColor, 'standard', 6, 16);
          }
        } else {
          for (const side of [-24, 24]) {
            shoot(e.x + side, e.y + 18, railA, 315, boss.accentColor, 'standard', 6, 15);
          }
        }
        shoot(e.x, e.y + 14, baseA, 155, boss.threatColor, 'mortar', 10, 10, 0.98);
        e.fireTimer = enraged ? 1.02 : 1.28;
        break;
      }
      case 'hydra-stream': {
        // Criss-crossing Double-Helix Venom Ribbons + central predictive fang
        for (const side of [-1, 1]) {
          const helixA = Math.PI / 2 + Math.sin(e.phase * 2.4) * 0.44 * side;
          shoot(e.x + side * 24, e.y + 14, helixA, 195, side < 0 ? boss.threatColor : boss.accentColor, 'standard', 7, 10);
        }
        if (e.patternStep === 1 || enraged) {
          const fangA = this.leadAngleToPlayer(e.x, e.y + 14, 245 * bulletMult, 0.7);
          shoot(e.x, e.y + 14, fangA, 245, '#FFFFFF', 'standard', 6, 14);
        }
        e.fireTimer = enraged ? 0.76 : 0.96;
        break;
      }
      case 'phantom-scythe': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 220 * bulletMult, 0.65);
        for (const side of [-1, 1]) {
          shoot(e.x + side * 20, e.y + 12, leadA + side * 0.45, 205, boss.threatColor, 'boomerang', 8, 8, 2.35);
        }
        e.fireTimer = enraged ? 0.98 : 1.25;
        break;
      }
      case 'tesla-ricochet': {
        // Fast bank-shot lightning zaps aimed cleanly at side angles + direct lead bolt
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 235 * bulletMult, 0.72);
        shoot(e.x, e.y + 12, leadA, 235, '#FFFFFF', 'standard', 6, 13);
        for (const bankOff of [-0.62, 0.62]) {
          shoot(e.x, e.y + 12, baseA + bankOff, 215, '#38E8FF', 'ricochet', 7, 7, undefined, { bounces: 2 });
        }
        if (enraged) {
          for (const bankOff of [-0.3, 0.3]) {
            shoot(e.x, e.y + 12, baseA + bankOff, 215, '#FACC15', 'ricochet', 7, 7, undefined, { bounces: 2 });
          }
        }
        e.fireTimer = enraged ? 1.06 : 1.32;
        break;
      }
      case 'swarm-hatch': {
        for (const side of [-24, 24]) {
          shoot(e.x + side, e.y + 14, baseA + side * 0.014, 162, boss.threatColor, 'homing', 8, 8, 2.0);
        }
        if (e.patternStep === 2) {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 225 * bulletMult, 0.65);
          shoot(e.x, e.y + 14, leadA, 225, '#FACC15', 'standard', 7, 11);
        }
        e.fireTimer = enraged ? 1.08 : 1.34;
        break;
      }
      case 'prism-cross': {
        const cols = ['#EF4444', '#FACC15', '#4ADE80', '#38E8FF', '#EC4899'];
        const count = enraged ? 5 : 4;
        for (let k = 0; k < count; k++) {
          shoot(e.x, e.y, e.phase * 0.72 + (k / count) * Math.PI * 2, 180, cols[k], 'ricochet', 6, 11, undefined, {
            bounces: 2,
          });
        }
        if (e.patternStep === 0) {
          const leadA = this.leadAngleToPlayer(e.x, e.y, 235 * bulletMult, 0.7);
          shoot(e.x, e.y, leadA, 235, '#FFFFFF', 'standard', 6, 14);
        }
        e.fireTimer = enraged ? 1.04 : 1.3;
        break;
      }
      case 'bastion-orbs': {
        // Alternating 5-way / 4-way shockwave + predictive center lance
        const leadA = this.leadAngleToPlayer(e.x, e.y + 16, 215 * bulletMult, 0.7);
        const odd = e.patternStep % 2 === 0;
        const spreadCount = odd ? 5 : 4;
        for (let k = 0; k < spreadCount; k++) {
          const off = (k - (spreadCount - 1) / 2) * 0.24;
          shoot(e.x, e.y + 16, leadA + off, 205, k % 2 === 0 ? boss.threatColor : boss.accentColor);
        }
        e.fireTimer = enraged ? 0.96 : 1.22;
        break;
      }
      case 'magma-cluster': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 16, 165 * bulletMult, 0.6);
        for (const side of [-24, 24]) {
          shoot(e.x + side, e.y + 16, leadA + side * 0.011, 155, boss.threatColor, 'mortar', 10, 10, 1.0);
        }
        if (enraged) {
          shoot(e.x, e.y + 16, leadA, 235, '#FEF08A', 'standard', 7, 13);
        }
        e.fireTimer = enraged ? 1.04 : 1.32;
        break;
      }
      case 'glitch-grid': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 255 * bulletMult, 0.7);
        for (const colOffset of [-32, 0, 32]) {
          shoot(e.x + colOffset, e.y + 14, colOffset === 0 ? leadA : Math.PI / 2, colOffset === 0 ? 255 : 240, boss.threatColor, 'standard', 5, 13);
        }
        e.fireTimer = enraged ? 0.94 : 1.22;
        break;
      }
      case 'valkyrie-dive': {
        // Tight V-chevron lances + horizontal cross-bolts at turnaround edges
        for (let f = -2; f <= 2; f++) {
          shoot(
            e.x + f * 12,
            e.y + 12 + Math.abs(f) * 5,
            Math.PI / 2 + f * 0.13,
            245,
            Math.abs(f) % 2 === 0 ? '#FFFFFF' : boss.threatColor,
            'standard',
            5,
            15
          );
        }
        if (Math.abs(e.vx) < 75 || enraged) {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 10, 260 * bulletMult, 0.72);
          shoot(e.x, e.y + 10, leadA, 260, boss.accentColor, 'standard', 6, 14);
        }
        e.fireTimer = enraged ? 0.68 : 0.86;
        break;
      }
      case 'singularity-pull': {
        for (let arm = 0; arm < 2; arm++) {
          for (let s = 0; s < 3; s++) {
            const a = e.phase + arm * Math.PI + s * 0.24;
            shoot(e.x, e.y, a, 165, arm === 0 ? boss.threatColor : boss.accentColor);
          }
        }
        if (enraged && e.patternStep === 1) {
          const leadA = this.leadAngleToPlayer(e.x, e.y, 235 * bulletMult, 0.68);
          shoot(e.x, e.y, leadA, 235, '#F472B6', 'standard', 7, 13);
        }
        e.fireTimer = enraged ? 0.98 : 1.25;
        break;
      }
      case 'eclipse-spiral': {
        if ((e.stance ?? 0) === 0) {
          // Solar Surge: 3-shot predictive golden sniper flares
          const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 250 * bulletMult, 0.75);
          for (let f = -1; f <= 1; f++) {
            shoot(e.x, e.y + 14, leadA + f * 0.16, 245, f === 0 ? '#FFFFFF' : '#FACC15', 'standard', 6, 14);
          }
          e.fireTimer = enraged ? 0.76 : 0.96;
        } else {
          // Total Eclipse: counter-rotating 5-petal crimson blood wheel
          const dir = e.patternStep % 2 === 0 ? 1 : -1;
          for (let k = 0; k < 5; k++) {
            shoot(
              e.x,
              e.y,
              dir * e.phase * 0.95 + (k / 5) * Math.PI * 2,
              168,
              k % 2 === 0 ? '#EF4444' : '#FCA5A5',
              'standard',
              7,
              7
            );
          }
          e.fireTimer = enraged ? 0.56 : 0.72;
        }
        break;
      }
      case 'paradox-cage': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 220 * bulletMult, 0.7);
        for (let f = -1; f <= 1; f++) {
          shoot(e.x, e.y + 12, leadA + f * 0.25, 215, boss.threatColor, 'ricochet', 7, 10, undefined, {
            quantumBlink: true,
          });
        }
        e.fireTimer = enraged ? 0.98 : 1.24;
        break;
      }
      case 'starforge-turret': {
        const odd = e.patternStep % 2 === 0;
        const n = odd ? 5 : 4;
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 210 * bulletMult, 0.65);
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * 0.23;
          shoot(e.x, e.y + 14, leadA + off, 200, '#FACC15', 'standard', 7, 11);
        }
        e.fireTimer = enraged ? 0.95 : 1.22;
        break;
      }
      case 'kraken-lash': {
        for (const side of [-28, 28]) {
          const lashA = Math.PI / 2 + Math.sin(e.phase * 2.2) * 0.45 * Math.sign(side);
          shoot(e.x + side, e.y + 16, lashA, 200, boss.threatColor);
        }
        if (e.patternStep === 1) {
          shoot(e.x, e.y + 18, Math.PI / 2, 78, boss.accentColor, 'mine', 9, 9, 2.0);
        } else if (enraged) {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 16, 240 * bulletMult, 0.7);
          shoot(e.x, e.y + 16, leadA, 240, '#FFFFFF', 'standard', 6, 13);
        }
        e.fireTimer = enraged ? 0.82 : 1.06;
        break;
      }
      case 'soul-shatter': {
        const stance = e.stance ?? 0;
        if (stance === 0) {
          // 4th-Wall Fracture ricochet ring + predictive Omega Lance
          for (let k = 0; k < 8; k++) {
            shoot(e.x, e.y, e.phase + (k / 8) * Math.PI * 2, 185, k % 2 === 0 ? '#38E8FF' : '#EC4899', 'ricochet');
          }
          const lanceA = this.leadAngleToPlayer(e.x, e.y + 10, 285 * bulletMult, 0.78);
          shoot(e.x, e.y + 10, lanceA, 285, '#FFFFFF', 'standard', 7, 16);
          e.fireTimer = enraged ? 0.86 : 1.06;
        } else if (stance === 1) {
          // Soul Stasis: player-surrounding freeze gate ring!
          this.spawnStasisRingAroundPlayer(enraged ? 8 : 7, 134, '#38E8FF', enraged ? 0.66 : 0.76, bulletMult);
          e.fireTimer = enraged ? 1.18 : 1.42;
        } else {
          // Omega Storm: dual spirals + predictive homing seekers
          for (const arm of [0, Math.PI]) {
            shoot(e.x, e.y, e.phase * 1.25 + arm, 175, '#EC4899', 'standard', 7, 7);
            shoot(e.x, e.y, -e.phase * 1.25 + arm + Math.PI / 2, 175, '#38E8FF', 'standard', 7, 7);
          }
          if (e.patternStep === 1) {
            const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 165 * bulletMult, 0.6);
            shoot(e.x - 24, e.y + 14, leadA - 0.22, 165, '#FACC15', 'homing', 8, 8, 2.0);
            shoot(e.x + 24, e.y + 14, leadA + 0.22, 165, '#FACC15', 'homing', 8, 8, 2.0);
          }
          e.fireTimer = enraged ? 0.6 : 0.76;
        }
        break;
      }
      case 'astral-labyrinth': {
        // Prismatic hydra fan + bolts aimed through active mirror pillars
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 235 * bulletMult, 0.7);
        const fanCount = enraged ? 7 : 5;
        const cols = ['#38E8FF', '#F472B6', '#FACC15', '#FFFFFF'];
        for (let k = 0; k < fanCount; k++) {
          const off = (k - (fanCount - 1) / 2) * 0.2;
          shoot(e.x, e.y + 14, leadA + off, 205 + Math.abs(k - (fanCount - 1) / 2) * 8, cols[k % cols.length], 'ricochet', 6, 11, undefined, {
            bounces: 1,
          });
        }
        const pillars = this.bossHazards.filter((h) => h.kind === 'mirror-pillar' && h.telegraph <= 0);
        for (const p of pillars) {
          const toPillar = Math.atan2(p.y - e.y, p.x - e.x);
          shoot(e.x, e.y + 12, toPillar, 240, '#38E8FF', 'standard', 7, 13);
        }
        if (e.patternStep === 0) {
          shoot(e.x, e.y + 14, leadA, 275, '#FFFFFF', 'standard', 7, 15);
        }
        e.fireTimer = enraged ? 0.92 : 1.18;
        break;
      }
      case 'reactor-overmind': {
        // Twin biomechanical rail bursts + gapped reactor core plasma ring
        const railA = this.leadAngleToPlayer(e.x, e.y + 16, 285 * bulletMult, 0.74);
        for (const side of [-24, 24]) {
          shoot(e.x + side, e.y + 16, railA, 285, '#FACC15', 'standard', 6, 15);
        }
        if (enraged) {
          shoot(e.x, e.y + 16, railA, 305, '#FFFFFF', 'standard', 6, 16);
        }
        if (e.patternStep === 1) {
          const cnt = enraged ? 10 : 8;
          const gapIdx = Math.floor(e.phase * 1.5) % cnt;
          for (let k = 0; k < cnt; k++) {
            if (k === gapIdx || k === (gapIdx + 1) % cnt) continue;
            shoot(e.x, e.y + 10, e.phase * 0.4 + (k / cnt) * Math.PI * 2, 165, k % 2 === 0 ? '#EF4444' : '#F97316', 'standard', 7, 7);
          }
        }
        e.fireTimer = enraged ? 0.94 : 1.2;
        break;
      }
      case 'sandstorm-obelisk': {
        // Solar Pharaoh: golden dune fan + homing obelisk scarab bolts
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 215 * bulletMult, 0.68);
        const fanCount = enraged ? 7 : 5;
        for (let k = 0; k < fanCount; k++) {
          const off = (k - (fanCount - 1) / 2) * 0.21;
          shoot(
            e.x,
            e.y + 14,
            leadA + off,
            195,
            k === Math.floor(fanCount / 2) ? '#38E8FF' : k % 2 === 0 ? '#FACC15' : '#FB923C',
            'standard',
            7,
            12
          );
        }
        if (e.patternStep !== 0) {
          for (const side of [-24, 24]) {
            shoot(e.x + side, e.y + 14, baseA + side * 0.015, 162, '#FACC15', 'homing', 8, 8, 1.95);
          }
        }
        e.fireTimer = enraged ? 0.96 : 1.22;
        break;
      }
      case 'zero-paradox': {
        // Cycles between White-Hole starburst lances and Black-Hole dual paradox spirals
        if ((e.stance ?? 0) === 0) {
          const ringCnt = enraged ? 10 : 8;
          for (let k = 0; k < ringCnt; k++) {
            shoot(e.x, e.y, e.phase * 0.55 + (k / ringCnt) * Math.PI * 2, 185, k % 2 === 0 ? '#38E8FF' : '#FFFFFF', 'standard', 7, 7);
          }
          const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 260 * bulletMult, 0.72);
          for (const off of [-0.14, 0, 0.14]) {
            shoot(e.x, e.y + 12, leadA + off, 255, off === 0 ? '#FFFFFF' : '#38E8FF', 'standard', 6, 14);
          }
          e.fireTimer = enraged ? 0.88 : 1.12;
        } else {
          for (const arm of [0, Math.PI]) {
            shoot(e.x, e.y, e.phase * 1.15 + arm, 172, '#C084FC', 'standard', 7, 7);
            shoot(e.x, e.y, -e.phase * 1.15 + arm + Math.PI * 0.5, 172, '#EC4899', 'standard', 7, 7);
          }
          if (e.patternStep === 1) {
            const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 165 * bulletMult, 0.6);
            shoot(e.x - 22, e.y + 14, leadA - 0.2, 165, '#FACC15', 'homing', 8, 8, 2.0);
            shoot(e.x + 22, e.y + 14, leadA + 0.2, 165, '#FACC15', 'homing', 8, 8, 2.0);
          }
          e.fireTimer = enraged ? 0.68 : 0.86;
        }
        break;
      }
      case 'plasma-tempest': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 240 * bulletMult, 0.7);
        for (let k = -2; k <= 2; k++) {
          shoot(e.x, e.y + 14, leadA + k * 0.18, 225, k === 0 ? '#FACC15' : '#38BDF8', k % 2 === 0 ? 'standard' : 'ricochet', 6, 13, undefined, { bounces: 1 });
        }
        e.fireTimer = enraged ? 0.88 : 1.14;
        break;
      }
      case 'glacial-rift': {
        // Staggered V-shaped avalanche ice-spear curtains
        const step = e.patternStep;
        const fan = enraged ? 6 : 5;
        for (let k = 0; k < fan; k++) {
          const off = (k - (fan - 1) / 2) * 0.21;
          const spd = 215 - Math.abs(k - (fan - 1) / 2) * 18;
          shoot(e.x + (k - (fan - 1) / 2) * 10, e.y + 14, Math.PI / 2 + off + (step === 1 ? 0.08 : -0.08), spd, k % 2 === 0 ? '#67E8F9' : '#FFFFFF', 'standard', 6, 15);
        }
        e.fireTimer = enraged ? 0.88 : 1.14;
        break;
      }
      case 'time-fracture': {
        // Accelerating reverse-spiral clockwork rings instead of chrono-blink freeze arcs
        const dir = e.patternStep % 2 === 0 ? 1 : -1;
        const arms = enraged ? 7 : 5;
        for (let k = 0; k < arms; k++) {
          const ang = dir * e.phase * 1.15 + (k / arms) * Math.PI * 2;
          shoot(e.x, e.y, ang, 185, k % 2 === 0 ? '#A855F7' : '#FDE047', 'standard', 7, 11);
        }
        e.fireTimer = enraged ? 0.72 : 0.94;
        break;
      }
      case 'valkyrie-barrage': {
        // High-altitude carrier seeker pods + staggered twin wingtip rail salvos
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 235 * bulletMult, 0.65);
        for (const side of [-34, 34]) {
          shoot(e.x + side, e.y + 10, leadA + side * 0.008, 225, '#38E8FF', 'homing', 7, 10, 1.65);
        }
        for (const off of [-0.14, 0.14]) {
          shoot(e.x, e.y + 14, Math.PI / 2 + off, 260, '#F472B6', 'standard', 5, 16);
        }
        e.fireTimer = enraged ? 0.76 : 0.98;
        break;
      }
      case 'bio-assault': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 190 * bulletMult, 0.62);
        for (const side of [-24, 24]) {
          shoot(e.x + side, e.y + 14, leadA + side * 0.015, 165, '#84CC16', 'homing', 8, 8, 1.9);
        }
        for (const off of [-0.25, 0.25]) {
          shoot(e.x, e.y + 14, leadA + off, 210, '#C026D3', 'standard', 7, 10);
        }
        e.fireTimer = enraged ? 0.96 : 1.24;
        break;
      }
      case 'mirror-phantom': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 225 * bulletMult, 0.68);
        for (const off of [-0.32, -0.1, 0.1, 0.32]) {
          shoot(e.x, e.y + 14, leadA + off, 215, Math.abs(off) < 0.2 ? '#2DD4BF' : '#E879F9', 'ricochet', 6, 12, undefined, { bounces: 1 });
        }
        e.fireTimer = enraged ? 0.92 : 1.18;
        break;
      }
      case 'siege-citadel': {
        // Alternating castle battlement broadsides sweeping diagonally across lanes
        const dir = e.patternStep % 2 === 0 ? 1 : -1;
        for (let k = -2; k <= 2; k++) {
          shoot(e.x + k * 20, e.y + 16, Math.PI / 2 + dir * 0.22 + k * 0.11, 220, Math.abs(k) === 1 ? '#F97316' : '#CBD5E1', 'standard', 7, 14);
        }
        e.fireTimer = enraged ? 0.92 : 1.18;
        break;
      }
      case 'comet-tail': {
        for (let k = -1; k <= 1; k++) {
          shoot(e.x, e.y + 12, baseA + k * 0.22, 225, k === 0 ? '#38E8FF' : '#FB923C', 'standard', 7, 13);
        }
        if (e.patternStep === 1) {
          for (let r = 0; r < 6; r++) {
            shoot(e.x, e.y, e.phase + (r / 6) * Math.PI * 2, 175, r % 2 === 0 ? '#FB923C' : '#FEF08A');
          }
        }
        e.fireTimer = enraged ? 0.8 : 1.02;
        break;
      }
      case 'orbital-pulsar': {
        const cnt = enraged ? 10 : 8;
        for (let k = 0; k < cnt; k++) {
          shoot(e.x, e.y, e.phase * 0.7 + (k / cnt) * Math.PI * 2, 175, k % 2 === 0 ? '#818CF8' : '#FACC15');
        }
        e.fireTimer = enraged ? 0.92 : 1.16;
        break;
      }
      case 'virus-corruption': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 245 * bulletMult, 0.7);
        for (const off of [-28, 0, 28]) {
          shoot(e.x + off, e.y + 14, off === 0 ? leadA : Math.PI / 2, 235, off === 0 ? '#F43F5E' : '#10B981', 'standard', 6, 13);
        }
        if (e.patternStep === 2) {
          shoot(e.x, e.y + 16, baseA, 92, '#F43F5E', 'mine', 9, 9, 1.8);
        }
        e.fireTimer = enraged ? 0.88 : 1.14;
        break;
      }
      case 'gemini-twins': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 235 * bulletMult, 0.72);
        for (const off of [-0.2, 0, 0.2]) {
          shoot(e.x, e.y + 14, leadA + off, 230, off === 0 ? '#FFFFFF' : '#FACC15', 'standard', 6, 13);
        }
        e.fireTimer = enraged ? 0.86 : 1.1;
        break;
      }
      case 'depth-crusher': {
        const cnt = enraged ? 8 : 6;
        for (let k = 0; k < cnt; k++) {
          shoot(e.x, e.y + 10, Math.PI * 0.2 + (k / (cnt - 1)) * Math.PI * 0.6, 195, k % 2 === 0 ? '#0EA5E9' : '#2DD4BF');
        }
        if (e.patternStep === 1) {
          shoot(e.x, e.y + 16, baseA, 155, '#2DD4BF', 'homing', 8, 8, 2.0);
        }
        e.fireTimer = enraged ? 0.94 : 1.2;
        break;
      }
      case 'forge-overclock': {
        const overheated = (e.stance ?? 0) === 1;
        if (overheated) {
          for (let k = 0; k < 8; k++) {
            shoot(e.x, e.y, e.phase * 1.1 + (k / 8) * Math.PI * 2, 185, k % 2 === 0 ? '#FFFFFF' : '#F59E0B', 'standard', 7, 11);
          }
          e.fireTimer = enraged ? 0.68 : 0.86;
        } else {
          const railA = this.leadAngleToPlayer(e.x, e.y + 16, 275 * bulletMult, 0.74);
          for (const off of [-0.14, 0, 0.14]) {
            shoot(e.x, e.y + 16, railA + off, 265, off === 0 ? '#FFFFFF' : '#F59E0B', 'standard', 6, 14);
          }
          e.fireTimer = enraged ? 0.88 : 1.12;
        }
        break;
      }
      case 'web-matrix': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 215 * bulletMult, 0.68);
        for (const side of [-1, 1]) {
          shoot(e.x + side * 20, e.y + 12, leadA + side * 0.4, 200, '#E879F9', 'boomerang', 8, 8, 2.2);
        }
        shoot(e.x, e.y + 14, leadA, 235, '#22D3EE', 'standard', 6, 12);
        e.fireTimer = enraged ? 0.9 : 1.15;
        break;
      }
      case 'magnet-storm': {
        // Opposing-pole crossing shrapnel from left cyan N-prong & right red S-prong
        for (let k = -1; k <= 1; k++) {
          shoot(e.x - 24, e.y + 14, Math.PI / 2 - 0.16 + k * 0.12, 215, '#38BDF8', 'boomerang', 7, 10, 2.2);
          shoot(e.x + 24, e.y + 14, Math.PI / 2 + 0.16 + k * 0.12, 215, '#EF4444', 'boomerang', 7, 10, 2.2);
        }
        e.fireTimer = enraged ? 0.94 : 1.2;
        break;
      }
      case 'phoenix-rebirth': {
        const cnt = enraged ? 7 : 5;
        for (let k = 0; k < cnt; k++) {
          const off = (k - (cnt - 1) / 2) * 0.22;
          shoot(e.x, e.y + 12, baseA + off, 215, k % 2 === 0 ? '#FB7185' : '#FDE047', 'standard', 7, 12);
        }
        e.fireTimer = enraged ? 0.82 : 1.06;
        break;
      }
      case 'warden-lock': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 285 * bulletMult, 0.75);
        for (const off of [-0.15, 0, 0.15]) {
          shoot(e.x, e.y + 14, leadA + off, 275, off === 0 ? '#FFFFFF' : '#F43F5E', 'standard', 6, 15);
        }
        e.fireTimer = enraged ? 0.84 : 1.08;
        break;
      }
      case 'crystal-resonance': {
        const cols = ['#A5F3FC', '#F472B6', '#FFFFFF'];
        const cnt = enraged ? 7 : 5;
        for (let k = 0; k < cnt; k++) {
          shoot(e.x, e.y + 10, baseA + (k - (cnt - 1) / 2) * 0.21, 205, cols[k % cols.length], 'ricochet', 6, 11, undefined, { bounces: 1 });
        }
        e.fireTimer = enraged ? 0.9 : 1.15;
        break;
      }
      case 'rift-portal': {
        const portals = this.bossHazards.filter((h) => h.kind === 'wormhole-portal' && h.telegraph <= 0);
        if (portals.length > 0) {
          for (const p of portals) {
            const pAng = Math.atan2(p.y - e.y, p.x - e.x);
            shoot(e.x, e.y + 12, pAng, 225, '#2DD4BF', 'standard', 7, 12);
          }
        }
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 235 * bulletMult, 0.7);
        for (const off of [-0.18, 0.18]) {
          shoot(e.x, e.y + 14, leadA + off, 230, '#C084FC', 'standard', 6, 13);
        }
        e.fireTimer = enraged ? 0.86 : 1.1;
        break;
      }
      case 'omega-genesis': {
        const st = e.stance ?? 0;
        if (st === 0 || st === 2) {
          for (const arm of [0, Math.PI]) {
            shoot(e.x, e.y, e.phase * 1.2 + arm, 180, st === 0 ? '#FACC15' : '#38E8FF', 'standard', 7, 7);
            shoot(e.x, e.y, -e.phase * 1.2 + arm + Math.PI * 0.5, 180, '#EC4899', 'standard', 7, 7);
          }
          e.fireTimer = enraged ? 0.56 : 0.74;
        } else {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 265 * bulletMult, 0.74);
          for (let k = -2; k <= 2; k++) {
            shoot(e.x, e.y + 14, leadA + k * 0.18, 250, k === 0 ? '#FFFFFF' : '#FACC15', k % 2 === 0 ? 'standard' : 'ricochet', 6, 13, undefined, { bounces: 1 });
          }
          e.fireTimer = enraged ? 0.78 : 0.98;
        }
        break;
      }
    }

    if (e.fireTimer > 0) {
      e.fireTimer = Math.max(0.3, (e.fireTimer * 0.94) / stageFireMult);
    }

    soundEngine.tone(260, 140, 0.05, 'square', 0.018);
  }

  private updateEnemies(dt: number) {
    const bulletMult =
      (this.difficulty === 'VOID-HARD' ? 1.18 : 1.04) *
      (this.mode === 'glass-cannon' ? 1.12 : 1);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e) continue;
      if (e.flash > 0) e.flash -= dt;
      if (e.burnTimer && e.burnTimer > 0) {
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        e.burnTickCd = (e.burnTickCd ?? 0) - dt;
        if ((e.burnTickCd ?? 0) <= 0) {
          e.burnTickCd = 0.4;
          e.hp -= 0.12;
          e.flash = 0.04;
          this.burst(e.x, e.y, '#FB923C', 2);
          if (e.hp <= 0) {
            this.killEnemy(i, true);
            continue;
          }
        }
      }
      if (e.chillTimer && e.chillTimer > 0) e.chillTimer = Math.max(0, e.chillTimer - dt);
      if (e.stunTimer && e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);
      if (e.stunImmunity && e.stunImmunity > 0) e.stunImmunity = Math.max(0, e.stunImmunity - dt);
      if (e.acidMarkTimer && e.acidMarkTimer > 0) e.acidMarkTimer = Math.max(0, e.acidMarkTimer - dt);
      const prevEx = e.x;
      const prevEy = e.y;
      e.phase += dt * ((e.stunTimer ?? 0) > 0 && e.kind !== 'boss' ? 0 : (e.chillTimer ?? 0) > 0 && e.kind !== 'boss' ? 1.85 : 2.6);

      if (e.kind === 'boss' && e.bossSpec) {
        this.checkBossPartBreakThresholds(e);
        const sig = e.bossSpec.signature;
        const enraged = e.hp < e.maxHp * 0.5;
        let customMoved = false;
        const staggered = this.bossStaggerTimer > 0;
        if (staggered) {
          this.bossStaggerTimer = Math.max(0, this.bossStaggerTimer - dt);
          if (Math.random() < 0.25) {
            this.emitMuzzleSparks(
              e.x + (Math.random() - 0.5) * 44,
              e.y + (Math.random() - 0.5) * 28,
              -Math.PI / 2,
              '#FACC15',
              1,
              90
            );
          }
        }

        // Custom Boss Movement & Unique Signature Mechanics
        if (!staggered && sig === 'phantom-scythe') {
          e.dashTimer = (e.dashTimer ?? 0) - dt;
          if (e.dashState === 'telegraph') {
            customMoved = true;
            e.vx *= 0.85;
            e.vy *= 0.85;
            if ((e.dashTimer ?? 0) <= 0) {
              e.dashState = 'dashing';
              e.dashTimer = 0.36;
              e.dashStartX = e.x;
              e.dashStartY = e.y;
              soundEngine.playDash(false);
            }
          } else if (e.dashState === 'dashing') {
            customMoved = true;
            const prog = 1 - Math.max(0, (e.dashTimer ?? 0) / 0.36);
            const sx = e.dashStartX ?? e.x;
            const sy = e.dashStartY ?? e.y;
            const tx = e.dashTargetX ?? this.px;
            const ty = e.dashTargetY ?? 430;
            const nx = sx + (tx - sx) * prog;
            const ny = sy + (ty - sy) * prog;
            e.vx = (nx - e.x) / Math.max(0.001, dt);
            e.vy = (ny - e.y) / Math.max(0.001, dt);
            e.x = nx;
            e.y = ny;
            if ((e.dashTimer ?? 0) <= 0) {
              for (const side of [-1, 1]) {
                this.pushEnemyBullet({
                  x: e.x,
                  y: e.y,
                  vx: side * 205 * bulletMult,
                  vy: 95 * bulletMult,
                  fromPlayer: false,
                  color: e.bossSpec.threatColor,
                  w: 8,
                  h: 8,
                  dmg: 1,
                  kind: 'boomerang',
                  life: 2.35,
                });
              }
              if ((e.dashChainLeft ?? 0) > 0) {
                e.dashChainLeft = (e.dashChainLeft ?? 1) - 1;
                e.dashState = 'telegraph';
                e.dashTimer = 0.42;
                e.dashTargetX = Math.max(60, Math.min(ARENA_WIDTH - 60, this.px + this.pvx * 0.2));
                e.dashTargetY = Math.max(250, Math.min(ARENA_HEIGHT - 105, this.py));
                soundEngine.playEnemyAbility('laser');
              } else {
                e.dashState = 'returning';
                e.dashTimer = 0.52;
              }
            }
          } else if (e.dashState === 'returning') {
            customMoved = true;
            const prog = 1 - Math.max(0, (e.dashTimer ?? 0) / 0.52);
            const tx = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.5) * 140;
            const ty = e.targetY;
            e.x += (tx - e.x) * Math.min(1, dt * 6);
            e.y += (ty - e.y) * Math.min(1, dt * 6);
            if (prog >= 1 || (e.dashTimer ?? 0) <= 0) {
              e.dashState = 'idle';
              e.specialTimer = enraged ? 3.1 : 4.0;
            }
          } else if (e.y >= e.targetY - 12) {
            e.specialTimer = (e.specialTimer ?? 3.8) - dt;
            if ((e.specialTimer ?? 0) <= 0) {
              e.dashState = 'telegraph';
              e.dashTimer = 0.62;
              e.dashChainLeft = enraged ? 1 : 0;
              e.dashTargetX = Math.max(65, Math.min(ARENA_WIDTH - 65, this.px + this.pvx * 0.18));
              e.dashTargetY = Math.max(250, Math.min(ARENA_HEIGHT - 115, this.py - 18));
              e.cloaked = false;
              soundEngine.playEnemyAbility('laser');
            }
          }
        }

        if (!customMoved) {
          if (e.y < e.targetY - 2 && sig !== 'chrono-blink') {
            const desiredVy = Math.max(48, (e.targetY - e.y) * 2.2);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 6);
            e.vx += (0 - e.vx) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
            e.x += e.vx * dt;
          } else if (sig === 'glitch-grid') {
            // Snaps across 4 digital columns
            const cols = [90, 230, 370, 510];
            const gx = cols[e.gridCol ?? 1];
            e.vx = (gx - e.x) * 8;
            e.x += e.vx * dt;
            e.y += (e.targetY - e.y) * Math.min(1, dt * 6);
          } else if (sig === 'valkyrie-dive' || sig === 'phoenix-rebirth') {
            // Wide supersonic lateral bombing passes diving low across mid-arena
            const desiredX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.78) * 225;
            const desiredY = 175 + Math.sin(e.phase * 1.56) * 76;
            e.vx += ((desiredX - e.x) * 4.5 - e.vx) * Math.min(1, dt * 8);
            e.vy += ((desiredY - e.y) * 4.5 - e.vy) * Math.min(1, dt * 8);
            e.x = Math.max(58, Math.min(ARENA_WIDTH - 58, e.x + e.vx * dt));
            e.y += e.vy * dt;
          } else if (sig === 'valkyrie-barrage') {
            // High carrier formation strafing horizontally while calling airstrike lanes
            const desiredX = ARENA_WIDTH / 2 + Math.cos(e.phase * 0.92) * 210;
            const desiredY = 112 + Math.sin(e.phase * 1.8) * 14;
            e.vx += ((desiredX - e.x) * 4.2 - e.vx) * Math.min(1, dt * 7);
            e.vy += ((desiredY - e.y) * 4.2 - e.vy) * Math.min(1, dt * 7);
            e.x = Math.max(66, Math.min(ARENA_WIDTH - 66, e.x + e.vx * dt));
            e.y += e.vy * dt;
          } else if (sig === 'hydra-stream' || sig === 'comet-tail') {
            // Tight S-curve / figure-8 serpentine slither
            const desiredX = ARENA_WIDTH / 2 + Math.sin(e.phase * (sig === 'comet-tail' ? 0.98 : 0.88)) * 195;
            const desiredY = e.targetY + Math.cos(e.phase * (sig === 'comet-tail' ? 1.96 : 1.76)) * 34;
            e.vx += ((desiredX - e.x) * 4.2 - e.vx) * Math.min(1, dt * 7);
            e.vy += ((desiredY - e.y) * 4.2 - e.vy) * Math.min(1, dt * 7);
            e.x = Math.max(66, Math.min(ARENA_WIDTH - 66, e.x + e.vx * dt));
            e.y += e.vy * dt;
          } else if (sig === 'chrono-blink' || sig === 'mirror-phantom') {
            // Hover steadily at teleported anchor
            e.vx *= Math.max(0, 1 - dt * 6);
            e.vy *= Math.max(0, 1 - dt * 6);
            e.y += (e.targetY - e.y) * Math.min(1, dt * 5);
          } else {
            const speedMult =
              sig === 'bastion-orbs' || sig === 'siege-mortar' || sig === 'siege-citadel'
                ? 0.62
                : sig === 'reactor-overmind' || sig === 'depth-crusher'
                  ? 0.72
                  : 1.0;
            const ampX = sig === 'swarm-hatch' || sig === 'bio-assault' ? 115 : sig === 'zero-paradox' || sig === 'omega-genesis' ? 185 : 168;
            const desiredX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.44 * speedMult) * ampX;
            const desiredY = e.targetY + Math.sin(e.phase * 0.88 * speedMult) * 20;
            e.vx += ((desiredX - e.x) * 3.8 - e.vx) * Math.min(1, dt * 6.5);
            e.vy += ((desiredY - e.y) * 3.8 - e.vy) * Math.min(1, dt * 6.5);
            e.x = Math.max(76, Math.min(ARENA_WIDTH - 76, e.x + e.vx * dt));
            e.y += e.vy * dt;
          }
        }

        // Boss Signature Special Timers & Passive Effects
        if (!staggered && e.y >= e.targetY - 14) {
          e.specialTimer = (e.specialTimer ?? 2.8) - dt * (e.stageTuning?.specialRateMult ?? 1);

          if (sig === 'vortex-ring') {
            // Alternating inward pull & outward push tide every 3.2s
            if ((e.specialTimer ?? 0) <= 0) {
              e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
              e.specialTimer = enraged ? 2.8 : 3.3;
              this.shockwaves.push({
                x: e.x,
                y: e.y,
                radius: 20,
                maxRadius: 210,
                color: e.stance === 1 ? e.bossSpec.accentColor : e.bossSpec.threatColor,
                life: 0.4,
                maxLife: 0.4,
              });
              soundEngine.playEnemyAbility('gravity');
            }
            const dx = e.x - this.px;
            const dy = e.y - this.py;
            const dist = Math.max(45, Math.hypot(dx, dy));
            const tide = (e.stance ?? 0) === 0 ? 28 : -24;
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * tide * dt));
            this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * tide * dt));
          } else if (sig === 'corona-flare' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.8 : 4.6;
            const baseRot = Math.random() * Math.PI;
            const angVel = (Math.random() < 0.5 ? 1 : -1) * (enraged ? 0.72 : 0.52);
            const laserOffsets = enraged ? [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3] : [0, Math.PI / 2];
            for (const off of laserOffsets) {
              this.spawnBossLaser({
                x1: e.x,
                y1: e.y,
                x2: e.x,
                y2: e.y,
                width: 11,
                color: '#FACC15',
                telegraph: 0.75,
                active: 2.35,
                anchorBoss: true,
                angle: baseRot + off,
                angularVel: angVel,
                length: 640,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'cryo-shatter' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.3 : 4.0;
            if (this.bossHazards.filter((h) => h.kind === 'frost-crystal').length < 2) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'frost-crystal',
                x: 90 + Math.random() * (ARENA_WIDTH - 180),
                y: 260 + Math.random() * 190,
                radius: 15,
                hp: 4,
                maxHp: 4,
                flash: 0,
                telegraph: 0.45,
                maxTelegraph: 0.45,
                life: 6.5,
                maxLife: 6.5,
                fireTimer: 99,
                color: '#67E8F9',
              });
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'siege-mortar' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.65 : 3.35;
            for (let z = 0; z < 3; z++) {
              const zx = Math.max(55, Math.min(ARENA_WIDTH - 55, this.px + this.pvx * 0.25 + (z - 1) * 88 + (Math.random() - 0.5) * 28));
              const zy = Math.max(220, Math.min(ARENA_HEIGHT - 55, this.py + this.pvy * 0.2 + (Math.random() - 0.5) * 75));
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'artillery-zone',
                x: zx,
                y: zy,
                radius: 34,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 1.1,
                maxTelegraph: 1.1,
                life: 0.25,
                maxLife: 0.25,
                fireTimer: 99,
                color: '#F97316',
              });
            }
            soundEngine.playEnemyAbility('mine');
          } else if (sig === 'hydra-stream' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.4 : 3.1;
            if (this.bossHazards.filter((h) => h.kind === 'acid-pool').length < 3) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'acid-pool',
                x: Math.max(55, Math.min(ARENA_WIDTH - 55, this.px + (Math.random() - 0.5) * 120)),
                y: Math.max(280, Math.min(ARENA_HEIGHT - 50, this.py + (Math.random() - 0.5) * 70)),
                radius: 28,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.65,
                maxTelegraph: 0.65,
                life: 5.0,
                maxLife: 5.0,
                fireTimer: 99,
                color: '#4ADE80',
              });
            }
          } else if (sig === 'phantom-scythe' && e.dashState === 'idle') {
            e.cloaked = Math.sin(e.phase * 0.9) > 0.72;
          } else if (sig === 'tesla-ricochet' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.3;
            const activePylons = this.bossHazards.filter((h) => h.kind === 'pylon-node');
            if (activePylons.length === 0) {
              const pairId = this.nextFxId++;
              const py = 260 + Math.random() * 170;
              const x1 = 90 + Math.random() * 150;
              const x2 = Math.min(ARENA_WIDTH - 90, x1 + 190 + Math.random() * 120);
              for (const px of [x1, x2]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'pylon-node',
                  x: px,
                  y: py + (Math.random() - 0.5) * 70,
                  radius: 13,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.8,
                  maxTelegraph: 0.8,
                  life: 6.5,
                  maxLife: 6.5,
                  fireTimer: 0.8,
                  color: '#38E8FF',
                  pairId,
                });
              }
              soundEngine.playEnemyAbility('laser');
            }
          } else if (sig === 'swarm-hatch' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.0 : 3.7;
            if (this.bossHazards.filter((h) => h.kind === 'egg-sac').length < 2) {
              for (const side of [-1, 1]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'egg-sac',
                  x: Math.max(60, Math.min(ARENA_WIDTH - 60, e.x + side * (75 + Math.random() * 70))),
                  y: 220 + Math.random() * 110,
                  radius: 15,
                  hp: 5,
                  maxHp: 5,
                  flash: 0,
                  telegraph: 0.4,
                  maxTelegraph: 0.4,
                  life: 4.3,
                  maxLife: 4.3,
                  fireTimer: 99,
                  color: '#A3E635',
                });
              }
              soundEngine.playEnemyAbility('split');
            }
          } else if (sig === 'prism-cross' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.0 : 4.8;
            const startAng = Math.random() * Math.PI * 2;
            const vel = (Math.random() < 0.5 ? 1 : -1) * (enraged ? 0.58 : 0.42);
            const cols = ['#EF4444', '#FACC15', '#38E8FF'];
            for (let k = 0; k < 3; k++) {
              this.spawnBossLaser({
                x1: e.x,
                y1: e.y,
                x2: e.x,
                y2: e.y,
                width: 9,
                color: cols[k],
                telegraph: 0.78,
                active: 2.35,
                anchorBoss: true,
                angle: startAng + (k * Math.PI * 2) / 3,
                angularVel: vel,
                length: 620,
                reverseAt: enraged ? 1.15 : undefined,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'magma-cluster' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.85 : 3.5;
            for (let g = 0; g < 2; g++) {
              const gx = g === 0 ? 75 + Math.random() * 180 : 345 + Math.random() * 180;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'lava-geyser',
                x: gx,
                y: ARENA_HEIGHT - 120,
                radius: 26,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.95,
                maxTelegraph: 0.95,
                life: 1.35,
                maxLife: 1.35,
                fireTimer: 99,
                color: '#FB923C',
              });
            }
            soundEngine.playEnemyAbility('mine');
          } else if (sig === 'glitch-grid' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 1.65 : 2.15;
            e.gridCol = ((e.gridCol ?? 0) + 1 + Math.floor(Math.random() * 2)) % 4;
            const cols = [90, 230, 370, 510];
            const gx = cols[e.gridCol];
            this.burst(e.x, e.y, '#4ADE80', 7);
            this.spawnBossLaser({
              x1: gx,
              y1: e.y + 16,
              x2: gx,
              y2: ARENA_HEIGHT,
              width: 24,
              color: '#4ADE80',
              telegraph: 0.65,
              active: 0.45,
            });
            if (enraged) {
              const secondCol = (e.gridCol + 2) % 4;
              const gx2 = cols[secondCol];
              this.spawnBossLaser({
                x1: gx2,
                y1: 0,
                x2: gx2,
                y2: ARENA_HEIGHT,
                width: 22,
                color: '#22C55E',
                telegraph: 0.72,
                active: 0.45,
              });
            }
            soundEngine.playEnemyAbility('warp');
          } else if (sig === 'singularity-pull') {
            // Ensure a mobile black-hole singularity core exists in mid-arena
            const hasHole = this.bossHazards.some((h) => h.kind === 'black-hole');
            if (!hasHole && (e.specialTimer ?? 0) <= 0) {
              e.specialTimer = 1.8;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'black-hole',
                x: ARENA_WIDTH / 2,
                y: 300,
                radius: 22,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.75,
                maxTelegraph: 0.75,
                life: 8.5,
                maxLife: 8.5,
                fireTimer: 0,
                color: '#818CF8',
              });
              soundEngine.playEnemyAbility('gravity');
            }
          } else if (sig === 'eclipse-spiral' && (e.specialTimer ?? 0) <= 0) {
            e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
            e.specialTimer = 3.5;
            this.shockwaves.push({
              x: e.x,
              y: e.y,
              radius: 22,
              maxRadius: 175,
              color: e.stance === 1 ? '#EF4444' : '#FACC15',
              life: 0.35,
              maxLife: 0.35,
            });
          } else if (sig === 'paradox-cage' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.05 : 3.8;
            const horizY = Math.max(210, Math.min(ARENA_HEIGHT - 80, this.py + (Math.random() - 0.5) * 80));
            const vertX = Math.max(80, Math.min(ARENA_WIDTH - 80, this.px + (Math.random() - 0.5) * 100));
            this.spawnBossLaser({
              x1: 0,
              y1: horizY,
              x2: ARENA_WIDTH,
              y2: horizY,
              width: 10,
              color: '#FDE047',
              telegraph: 0.78,
              active: 1.35,
            });
            this.spawnBossLaser({
              x1: vertX,
              y1: 0,
              x2: vertX,
              y2: ARENA_HEIGHT,
              width: 10,
              color: '#38E8FF',
              telegraph: 0.78,
              active: 1.35,
            });
            if (enraged) {
              this.spawnBossLaser({
                x1: 0,
                y1: Math.max(120, Math.min(ARENA_HEIGHT - 120, this.py - 160)),
                x2: ARENA_WIDTH,
                y2: Math.max(120, Math.min(ARENA_HEIGHT - 120, this.py + 160)),
                width: 9,
                color: '#F472B6',
                telegraph: 0.85,
                active: 1.25,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'starforge-turret' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.3;
            const turrets = this.bossHazards.filter((h) => h.kind === 'anvil-turret');
            if (turrets.length < 2) {
              const sideX = turrets.length === 0 || turrets[0].x > ARENA_WIDTH / 2 ? 95 : ARENA_WIDTH - 95;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'anvil-turret',
                x: sideX,
                y: 190 + Math.random() * 70,
                radius: 15,
                hp: 6,
                maxHp: 6,
                flash: 0,
                telegraph: 0.5,
                maxTelegraph: 0.5,
                life: 14,
                maxLife: 14,
                fireTimer: 1.1,
                color: '#FACC15',
              });
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'kraken-lash') {
            // Sweeping articulated pixel tentacle collision (longer & faster in Enrage)
            if (this.dyingTimer <= 0 && this.invuln <= 0) {
              const reach = enraged ? 182 : 155;
              const sweepRate = enraged ? 1.85 : 1.45;
              for (const side of [-1, 1]) {
                const bx = e.x + side * 26;
                const by = e.y + 14;
                const tipAng = Math.PI / 2 + side * (0.35 + Math.sin(e.phase * sweepRate + side) * 0.55);
                const tx = bx + Math.cos(tipAng) * reach;
                const ty = by + Math.sin(tipAng) * reach;
                if (this.distPointToSegment(this.px, this.py, bx, by, tx, ty) < 11) {
                  this.hitPlayer(2);
                }
              }
            }
          } else if (sig === 'soul-shatter' && (e.specialTimer ?? 0) <= 0) {
            e.stance = ((e.stance ?? 0) + 1) % 3;
            e.specialTimer = enraged ? 4.1 : 4.6;
            if (e.stance === 0) {
              // 4th-Wall diagonal X-shatter lasers
              for (const ang of [Math.PI * 0.25, Math.PI * 0.75]) {
                this.spawnBossLaser({
                  x1: e.x,
                  y1: e.y,
                  x2: e.x,
                  y2: e.y,
                  width: 12,
                  color: '#EC4899',
                  telegraph: 0.72,
                  active: 1.25,
                  anchorBoss: true,
                  angle: ang,
                  angularVel: enraged ? 0.24 : 0,
                  length: 660,
                });
              }
            }
            this.addPopup(e.x, e.y - 44, e.stance === 0 ? 'FRACTURE!' : e.stance === 1 ? 'STASIS!' : 'OMEGA STORM!', '#38E8FF');
            soundEngine.playEnemyAbility('warp');
          } else if (sig === 'astral-labyrinth' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.8 : 3.5;
            const maxPillars = enraged ? 3 : 2;
            const existing = this.bossHazards.filter((h) => h.kind === 'mirror-pillar');
            if (existing.length < maxPillars) {
              const slots = [
                { x: 165, y: 245 },
                { x: 435, y: 245 },
                { x: 300, y: 315 },
              ];
              for (const slot of slots) {
                if (this.bossHazards.filter((h) => h.kind === 'mirror-pillar').length >= maxPillars) break;
                const occupied = this.bossHazards.some(
                  (h) => h.kind === 'mirror-pillar' && Math.hypot(h.x - slot.x, h.y - slot.y) < 48
                );
                if (!occupied) {
                  this.bossHazards.push({
                    id: this.nextFxId++,
                    kind: 'mirror-pillar',
                    x: slot.x + (Math.random() - 0.5) * 24,
                    y: slot.y + (Math.random() - 0.5) * 20,
                    radius: 17,
                    hp: 5,
                    maxHp: 5,
                    flash: 0,
                    telegraph: 0.55,
                    maxTelegraph: 0.55,
                    life: 9.5,
                    maxLife: 9.5,
                    fireTimer: 1.9,
                    color: '#38E8FF',
                  });
                }
              }
              this.addPopup(e.x, e.y - 40, 'PRISM MAZE SHIFT!', '#38E8FF');
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'reactor-overmind' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.2 : 5.0;
            const activeTethers = this.bossHazards.filter((h) => h.kind === 'shield-tether');
            if (activeTethers.length === 0) {
              const positions = [
                { x: 112 + Math.random() * 44, y: 235 + Math.random() * 65 },
                { x: 488 - Math.random() * 44, y: 235 + Math.random() * 65 },
              ];
              positions.forEach((pos, idx) => {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'shield-tether',
                  x: pos.x,
                  y: pos.y,
                  radius: 15,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.65,
                  maxTelegraph: 0.65,
                  life: 9.5,
                  maxLife: 9.5,
                  fireTimer: 1.35 + idx * 1.15,
                  color: '#EF4444',
                });
              });
              this.addPopup(e.x, e.y - 42, 'OVERMIND PLASMALINK!', '#EF4444');
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'sandstorm-obelisk') {
            // Continuous alternating sandstorm wind drift
            const windDir = (e.stance ?? 0) === 0 ? 1 : -1;
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + windDir * (enraged ? 44 : 34) * dt));
            if ((e.specialTimer ?? 0) <= 0) {
              e.specialTimer = enraged ? 3.8 : 4.6;
              e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
              const gates = this.bossHazards.filter((h) => h.kind === 'obelisk-gate');
              if (gates.length === 0) {
                const gy = Math.max(295, Math.min(ARENA_HEIGHT - 95, this.py - 12));
                const pairId = this.nextFxId++;
                for (const side of [-1, 1]) {
                  this.bossHazards.push({
                    id: this.nextFxId++,
                    kind: 'obelisk-gate',
                    x: side < 0 ? 68 : ARENA_WIDTH - 68,
                    y: gy,
                    radius: 18,
                    hp: 4,
                    maxHp: 4,
                    flash: 0,
                    telegraph: 0.65,
                    maxTelegraph: 0.65,
                    life: 6.2,
                    maxLife: 6.2,
                    fireTimer: 99,
                    color: '#FACC15',
                    vx: side < 0 ? 44 : -44,
                    pairId,
                  });
                }
              }
              this.addPopup(
                e.x,
                e.y - 40,
                e.stance === 0 ? 'SANDSTORM EAST!' : 'SANDSTORM WEST!',
                '#FACC15'
              );
              soundEngine.playEnemyAbility('gravity');
            }
          } else if (sig === 'zero-paradox') {
            const wells = this.bossHazards.filter((h) => h.kind === 'polarity-well');
            if (wells.length < 2) {
              for (const sideIdx of [0, 1]) {
                if (wells.some((w) => w.pairId === sideIdx)) continue;
                const pol = sideIdx === 0 ? (e.stance === 0 ? 1 : -1) : e.stance === 0 ? -1 : 1;
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'polarity-well',
                  x: ARENA_WIDTH / 2 + (sideIdx === 0 ? -130 : 130),
                  y: 295,
                  radius: 21,
                  hp: 0,
                  maxHp: 0,
                  flash: 0,
                  telegraph: 0.68,
                  maxTelegraph: 0.68,
                  life: 11.5,
                  maxLife: 11.5,
                  fireTimer: 0,
                  color: pol > 0 ? '#38E8FF' : '#C084FC',
                  pairId: sideIdx,
                  polarity: pol,
                });
              }
            }
            if ((e.specialTimer ?? 0) <= 0) {
              e.specialTimer = enraged ? 2.8 : 3.5;
              e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
              for (const h of this.bossHazards) {
                if (h.kind === 'polarity-well') {
                  h.polarity = -(h.polarity ?? 1);
                  h.color = (h.polarity ?? 1) > 0 ? '#38E8FF' : '#C084FC';
                  this.shockwaves.push({
                    x: h.x,
                    y: h.y,
                    radius: 14,
                    maxRadius: 120,
                    color: h.color,
                    life: 0.34,
                    maxLife: 0.34,
                  });
                }
              }
              this.addPopup(e.x, e.y - 42, 'ZERO PARADOX SHIFT!', e.stance === 0 ? '#38E8FF' : '#C084FC');
              soundEngine.playEnemyAbility('gravity');
            }
          } else if (sig === 'plasma-tempest' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.3;
            const rods = this.bossHazards.filter((h) => h.kind === 'lightning-rod');
            if (rods.length === 0) {
              const pairId = this.nextFxId++;
              const ly = 240 + Math.random() * 140;
              for (const lx of [125 + Math.random() * 65, 410 + Math.random() * 65]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'lightning-rod',
                  x: lx,
                  y: ly,
                  radius: 14,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.72,
                  maxTelegraph: 0.72,
                  life: 7.5,
                  maxLife: 7.5,
                  fireTimer: 1.5,
                  color: '#38BDF8',
                  pairId,
                });
              }
              soundEngine.playEnemyAbility('laser');
            }
          } else if (sig === 'glacial-rift' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.2 : 4.0;
            const fissures = this.bossHazards.filter((h) => h.kind === 'ice-fissure');
            if (fissures.length < 3) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'ice-fissure',
                x: Math.max(75, Math.min(ARENA_WIDTH - 75, this.px + (Math.random() - 0.5) * 110)),
                y: Math.max(250, Math.min(ARENA_HEIGHT - 85, this.py - 15)),
                radius: 22,
                hp: 3,
                maxHp: 3,
                flash: 0,
                telegraph: 0.68,
                maxTelegraph: 0.68,
                life: 7.0,
                maxLife: 7.0,
                fireTimer: 99,
                color: '#67E8F9',
              });
              // Diagonal glacial frost rift laser lane
              const lx = Math.max(90, Math.min(ARENA_WIDTH - 90, this.px));
              this.spawnBossLaser({
                x1: lx - 120,
                y1: 0,
                x2: lx + 120,
                y2: ARENA_HEIGHT,
                width: 11,
                color: '#A5F3FC',
                telegraph: 0.78,
                active: 0.45,
              });
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'time-fracture' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.1 : 3.9;
            // Rotating clockwork pendulum laser + radial time-bomb
            const clockAng = Math.PI * 0.28 + (Math.random() < 0.5 ? 0 : Math.PI * 0.44);
            this.spawnBossLaser({
              x1: e.x,
              y1: e.y,
              x2: e.x,
              y2: e.y,
              width: 10,
              color: '#FDE047',
              telegraph: 0.75,
              active: 1.5,
              anchorBoss: true,
              angle: clockAng,
              angularVel: clockAng < Math.PI * 0.5 ? 0.48 : -0.48,
              length: 620,
            });
            const bombs = this.bossHazards.filter((h) => h.kind === 'time-bomb');
            if (bombs.length < 3) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'time-bomb',
                x: 90 + Math.random() * (ARENA_WIDTH - 180),
                y: 230 + Math.random() * 190,
                radius: 18,
                hp: 3,
                maxHp: 3,
                flash: 0,
                telegraph: 0.55,
                maxTelegraph: 0.55,
                life: 2.8,
                maxLife: 2.8,
                fireTimer: 99,
                color: '#FDE047',
              });
              soundEngine.playEnemyAbility('warp');
            }
          } else if (sig === 'valkyrie-barrage' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.5 : 3.2;
            const laneX = Math.max(70, Math.min(ARENA_WIDTH - 70, this.px));
            this.spawnBossLaser({
              x1: laneX - 28,
              y1: 0,
              x2: laneX - 28,
              y2: ARENA_HEIGHT,
              width: 12,
              color: '#F472B6',
              telegraph: 0.72,
              active: 0.42,
            });
            this.spawnBossLaser({
              x1: laneX + 28,
              y1: 0,
              x2: laneX + 28,
              y2: ARENA_HEIGHT,
              width: 12,
              color: '#38E8FF',
              telegraph: 0.72,
              active: 0.42,
            });
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'bio-assault' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.3;
            if (this.bossHazards.filter((h) => h.kind === 'bio-cocoon').length < 3) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'bio-cocoon',
                x: 85 + Math.random() * (ARENA_WIDTH - 170),
                y: 210 + Math.random() * 130,
                radius: 16,
                hp: 4,
                maxHp: 4,
                flash: 0,
                telegraph: 0.45,
                maxTelegraph: 0.45,
                life: 4.2,
                maxLife: 4.2,
                fireTimer: 99,
                color: '#84CC16',
              });
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'acid-pool',
                x: Math.max(60, Math.min(ARENA_WIDTH - 60, this.px)),
                y: Math.max(260, Math.min(ARENA_HEIGHT - 65, this.py)),
                radius: 26,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.72,
                maxTelegraph: 0.72,
                life: 4.8,
                maxLife: 4.8,
                fireTimer: 99,
                color: '#84CC16',
              });
              soundEngine.playEnemyAbility('split');
            }
          } else if (sig === 'mirror-phantom' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.2 : 5.0;
            const decoys = this.bossHazards.filter((h) => h.kind === 'mirage-decoy');
            if (decoys.length === 0) {
              const slots = [125, 300, 475];
              const realSlot = slots[Math.floor(Math.random() * slots.length)];
              e.x = realSlot;
              for (const sx of slots) {
                if (sx === realSlot) continue;
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'mirage-decoy',
                  x: sx,
                  y: e.targetY + 12,
                  radius: 24,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.4,
                  maxTelegraph: 0.4,
                  life: 7.0,
                  maxLife: 7.0,
                  fireTimer: 1.5,
                  color: '#2DD4BF',
                });
              }
              this.addPopup(e.x, e.y - 40, 'MIRAGE SWAP!', '#2DD4BF');
              soundEngine.playEnemyAbility('warp');
            }
          } else if (sig === 'siege-citadel' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.2 : 5.0;
            const walls = this.bossHazards.filter((h) => h.kind === 'bastion-wall');
            if (walls.length === 0) {
              for (const off of [-52, 52]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'bastion-wall',
                  x: e.x + off,
                  y: e.y + 46,
                  radius: 22,
                  hp: 5,
                  maxHp: 5,
                  flash: 0,
                  telegraph: 0.4,
                  maxTelegraph: 0.4,
                  life: 11,
                  maxLife: 11,
                  fireTimer: 99,
                  color: '#94A3B8',
                  vx: off,
                });
              }
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'comet-tail' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.4 : 3.1;
            this.bossHazards.push({
              id: this.nextFxId++,
              kind: 'artillery-zone',
              x: Math.max(58, Math.min(ARENA_WIDTH - 58, this.px + this.pvx * 0.25)),
              y: Math.max(240, Math.min(ARENA_HEIGHT - 58, this.py)),
              radius: enraged ? 46 : 40,
              hp: 0,
              maxHp: 0,
              flash: 0,
              telegraph: 0.78,
              maxTelegraph: 0.78,
              life: 0.65,
              maxLife: 0.65,
              fireTimer: 99,
              color: '#FB923C',
            });
            soundEngine.playEnemyAbility('mine');
          } else if (sig === 'orbital-pulsar' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.4 : 5.2;
            const rocks = this.bossHazards.filter((h) => h.kind === 'orbital-rock');
            if (rocks.length < 3) {
              for (let k = rocks.length; k < 4; k++) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'orbital-rock',
                  x: e.x,
                  y: e.y,
                  radius: 13,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.3,
                  maxTelegraph: 0.3,
                  life: 14,
                  maxLife: 14,
                  fireTimer: 99,
                  color: '#818CF8',
                  angle: (k / 4) * Math.PI * 2,
                });
              }
            }
            for (const ang of [Math.PI * 0.22, Math.PI * 0.78]) {
              this.spawnBossLaser({
                x1: e.x,
                y1: e.y,
                x2: e.x,
                y2: e.y,
                width: 10,
                color: '#FACC15',
                telegraph: 0.72,
                active: 1.4,
                anchorBoss: true,
                angle: ang,
                angularVel: enraged ? 0.35 : 0.25,
                length: 620,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'virus-corruption' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.5 : 3.2;
            if (this.bossHazards.filter((h) => h.kind === 'corrupt-tile').length < 3) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'corrupt-tile',
                x: Math.max(70, Math.min(ARENA_WIDTH - 70, this.px)),
                y: Math.max(250, Math.min(ARENA_HEIGHT - 70, this.py)),
                radius: 36,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.85,
                maxTelegraph: 0.85,
                life: 3.4,
                maxLife: 3.4,
                fireTimer: 99,
                color: '#F43F5E',
                w: 78,
                h: 78,
              });
              soundEngine.playEnemyAbility('warp');
            }
          } else if (sig === 'gemini-twins' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.0 : 4.8;
            if (this.bossHazards.filter((h) => h.kind === 'gemini-avatar').length === 0) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'gemini-avatar',
                x: ARENA_WIDTH - e.x,
                y: e.targetY + 25,
                radius: 22,
                hp: 5,
                maxHp: 5,
                flash: 0,
                telegraph: 0.5,
                maxTelegraph: 0.5,
                life: 9.0,
                maxLife: 9.0,
                fireTimer: 1.25,
                color: '#EC4899',
              });
              this.addPopup(e.x, e.y - 40, 'BINARY TWIN!', '#EC4899');
              soundEngine.playEnemyAbility('laser');
            }
          } else if (sig === 'depth-crusher' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.4 : 5.2;
            if (this.bossHazards.filter((h) => h.kind === 'pressure-wall').length === 0) {
              for (const side of [-1, 1]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'pressure-wall',
                  x: side < 0 ? 38 : ARENA_WIDTH - 38,
                  y: ARENA_HEIGHT / 2 + 40,
                  radius: 38,
                  hp: 0,
                  maxHp: 0,
                  flash: 0,
                  telegraph: 0.85,
                  maxTelegraph: 0.85,
                  life: 4.5,
                  maxLife: 4.5,
                  fireTimer: 99,
                  color: '#0EA5E9',
                  vx: side < 0 ? 22 : -22,
                  w: 76,
                  h: 520,
                });
              }
              this.addPopup(e.x, e.y - 40, 'TRENCH PRESSURE!', '#0EA5E9');
              soundEngine.playEnemyAbility('gravity');
            }
          } else if (sig === 'forge-overclock' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.2;
            e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
            if (e.stance === 1) {
              this.addPopup(e.x, e.y - 40, 'FORGE OVERCLOCK!', '#F59E0B');
              this.spawnBossLaser({
                x1: e.x,
                y1: e.y,
                x2: e.x,
                y2: e.y,
                width: 10,
                color: '#FDE047',
                telegraph: 0.65,
                active: 1.5,
                anchorBoss: true,
                angle: Math.PI * 0.35,
                angularVel: 0.42,
                length: 620,
              });
            }
            if (this.bossHazards.filter((h) => h.kind === 'forge-satellite').length < 2) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'forge-satellite',
                x: Math.random() < 0.5 ? 115 : ARENA_WIDTH - 115,
                y: 225 + Math.random() * 80,
                radius: 15,
                hp: 4,
                maxHp: 4,
                flash: 0,
                telegraph: 0.55,
                maxTelegraph: 0.55,
                life: 10,
                maxLife: 10,
                fireTimer: 1.5,
                color: '#F59E0B',
              });
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'web-matrix' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.8 : 4.6;
            const nodes = this.bossHazards.filter((h) => h.kind === 'web-node');
            if (nodes.length === 0) {
              const pairId = this.nextFxId++;
              const wy1 = 240 + Math.random() * 80;
              const wy2 = 340 + Math.random() * 80;
              for (const [wx, wy] of [[110, wy1], [490, wy2]]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'web-node',
                  x: wx,
                  y: wy,
                  radius: 14,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.65,
                  maxTelegraph: 0.65,
                  life: 8.5,
                  maxLife: 8.5,
                  fireTimer: 99,
                  color: '#E879F9',
                  pairId,
                });
              }
              soundEngine.playEnemyAbility('laser');
            }
          } else if (sig === 'magnet-storm') {
            const mDir = (e.stance ?? 0) === 0 ? 1 : -1;
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + mDir * (enraged ? 40 : 30) * dt));
            if ((e.specialTimer ?? 0) <= 0) {
              e.specialTimer = enraged ? 3.1 : 3.8;
              e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
              this.addPopup(e.x, e.y - 40, e.stance === 0 ? 'MAGNET PULL EAST!' : 'MAGNET PULL WEST!', e.stance === 0 ? '#38BDF8' : '#EF4444');
              soundEngine.playEnemyAbility('gravity');
            }
          } else if (sig === 'phoenix-rebirth' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.5 : 3.2;
            if (this.bossHazards.filter((h) => h.kind === 'ember-feather').length < 4) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'ember-feather',
                x: e.x + (Math.random() - 0.5) * 90,
                y: e.y + 30,
                radius: 13,
                hp: 3,
                maxHp: 3,
                flash: 0,
                telegraph: 0.45,
                maxTelegraph: 0.45,
                life: 3.4,
                maxLife: 3.4,
                fireTimer: 99,
                color: '#FDE047',
                vy: 62,
              });
              soundEngine.playEnemyAbility('mine');
            }
          } else if (sig === 'warden-lock' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.2 : 4.0;
            const cx = Math.max(105, Math.min(ARENA_WIDTH - 105, this.px));
            const cy = Math.max(245, Math.min(ARENA_HEIGHT - 95, this.py));
            const half = enraged ? 72 : 84;
            this.spawnBossLaser({ x1: cx - half, y1: cy - half, x2: cx + half, y2: cy - half, width: 8, color: '#F43F5E', telegraph: 0.78, active: 1.25 });
            this.spawnBossLaser({ x1: cx - half, y1: cy - half, x2: cx - half, y2: cy + half, width: 8, color: '#F43F5E', telegraph: 0.78, active: 1.25 });
            this.spawnBossLaser({ x1: cx + half, y1: cy - half, x2: cx + half, y2: cy + half, width: 8, color: '#38E8FF', telegraph: 0.78, active: 1.25 });
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'crystal-resonance' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.6 : 4.4;
            const res = this.bossHazards.filter((h) => h.kind === 'crystal-resonator');
            if (res.length === 0) {
              const pairId = this.nextFxId++;
              for (const [rx, ry] of [[140, 250], [460, 250]]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'crystal-resonator',
                  x: rx,
                  y: ry,
                  radius: 16,
                  hp: 5,
                  maxHp: 5,
                  flash: 0,
                  telegraph: 0.6,
                  maxTelegraph: 0.6,
                  life: 9.0,
                  maxLife: 9.0,
                  fireTimer: 1.8,
                  color: '#A5F3FC',
                  pairId,
                });
              }
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'rift-portal' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.4 : 5.2;
            if (this.bossHazards.filter((h) => h.kind === 'wormhole-portal').length === 0) {
              const pairId = this.nextFxId++;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'wormhole-portal',
                x: 135,
                y: 265,
                radius: 22,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.5,
                maxTelegraph: 0.5,
                life: 9.5,
                maxLife: 9.5,
                fireTimer: 99,
                color: '#C084FC',
                pairId,
                polarity: 0,
              });
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'wormhole-portal',
                x: 465,
                y: 345,
                radius: 22,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.5,
                maxTelegraph: 0.5,
                life: 9.5,
                maxLife: 9.5,
                fireTimer: 99,
                color: '#2DD4BF',
                pairId,
                polarity: 1,
              });
              this.addPopup(e.x, e.y - 40, 'WORMHOLE OPENED!', '#C084FC');
              soundEngine.playEnemyAbility('warp');
            }
          } else if (sig === 'omega-genesis' && (e.specialTimer ?? 0) <= 0) {
            e.stance = ((e.stance ?? 0) + 1) % 4;
            e.specialTimer = enraged ? 3.8 : 4.5;
            if (e.stance === 0) {
              for (const ang of [Math.PI * 0.25, Math.PI * 0.75]) {
                this.spawnBossLaser({
                  x1: e.x,
                  y1: e.y,
                  x2: e.x,
                  y2: e.y,
                  width: 11,
                  color: '#FACC15',
                  telegraph: 0.72,
                  active: 1.3,
                  anchorBoss: true,
                  angle: ang,
                  angularVel: enraged ? 0.28 : 0.18,
                  length: 650,
                });
              }
            } else if (e.stance === 1 && this.bossHazards.filter((h) => h.kind === 'wormhole-portal').length === 0) {
              const pairId = this.nextFxId++;
              this.bossHazards.push({ id: this.nextFxId++, kind: 'wormhole-portal', x: 140, y: 270, radius: 22, hp: 0, maxHp: 0, flash: 0, telegraph: 0.45, maxTelegraph: 0.45, life: 7.5, maxLife: 7.5, fireTimer: 99, color: '#FACC15', pairId, polarity: 0 });
              this.bossHazards.push({ id: this.nextFxId++, kind: 'wormhole-portal', x: 460, y: 340, radius: 22, hp: 0, maxHp: 0, flash: 0, telegraph: 0.45, maxTelegraph: 0.45, life: 7.5, maxLife: 7.5, fireTimer: 99, color: '#38E8FF', pairId, polarity: 1 });
            } else if (e.stance === 3) {
              this.spawnStasisRingAroundPlayer(enraged ? 8 : 6, 134, '#38E8FF', 0.72, bulletMult);
            }
            const labels = ['GENESIS CAGE!', 'WORMHOLE RIFT!', 'HYPER SPIRAL!', 'STASIS LOCK!'];
            this.addPopup(e.x, e.y - 42, labels[e.stance], e.stance % 2 === 0 ? '#FACC15' : '#38E8FF');
            soundEngine.playEnemyAbility('warp');
          }
        }

        // Periodic Boss Heart / Overdrive Supply Drop (rare clutch drops so boss damage sticks)
        this.bossSupplyTimer -= dt;
        if (this.bossSupplyTimer <= 0) {
          this.bossSupplyTimer = 22.0;
          const needHeal = this.hull <= Math.ceil(this.maxHull * 0.4);
          const isHeartDrop = needHeal && Math.random() < 0.45;
          this.pickups.push({
            x: 80 + Math.random() * (ARENA_WIDTH - 160),
            y: 36,
            vy: 64,
            kind: isHeartDrop ? 'repair' : 'overdrive',
            value: isHeartDrop ? 1 : 25,
            life: 12,
          });
        }

        // Boss Enrage (< 50% HP) rattles frame & drops clutch cyan heart or overdrive
        if (!this.bossEnragedTriggered && e.hp < e.maxHp * 0.5 && e.bossSpec) {
          this.bossEnragedTriggered = true;
          this.frameStress = 0.95;
          if (this.shakeEnabled) this.shakeTime = 0.3;
          if (e.bossSpec.signature === 'phoenix-rebirth') {
            const healAmt = Math.min(28, Math.round(e.maxHp * 0.06));
            e.hp = Math.min(e.maxHp, e.hp + healAmt);
            this.addPopup(e.x, e.y - 46, 'ASHEN REBIRTH!', '#FB7185');
            for (let k = 0; k < 8; k++) {
              const ang = (k / 8) * Math.PI * 2;
              this.pushEnemyBullet({
                x: e.x,
                y: e.y,
                vx: Math.cos(ang) * 195 * bulletMult,
                vy: Math.sin(ang) * 195 * bulletMult,
                fromPlayer: false,
                color: k % 2 === 0 ? '#FB7185' : '#FDE047',
                w: 8,
                h: 8,
                dmg: 1,
                kind: 'standard',
              });
            }
          }
          const isHeartDrop = this.hull < this.maxHull * 0.42;
          this.pickups.push({
            x: ARENA_WIDTH * (0.3 + Math.random() * 0.4),
            y: e.y + 18,
            vy: 56,
            kind: isHeartDrop ? 'repair' : 'overdrive',
            value: isHeartDrop ? 1 : 30,
            life: 12,
          });
          this.emitEdgeRipple('top', 0.5, e.bossSpec.threatColor);
          this.emitEdgeRipple('bottom', 0.5, e.bossSpec.threatColor);
          this.emitEdgeRipple('left', 0.5, e.bossSpec.accentColor);
          this.emitEdgeRipple('right', 0.5, e.bossSpec.accentColor);
          soundEngine.playEnemyAbility('gravity');
        }

        // 4th-Wall Outside-the-Border Boss Companions enter from offscreen & attack into the box!
        if (!staggered && e.y >= e.targetY - 12 && e.bossSpec) {
          this.companionSpawnCd -= dt;
          if (this.companionSpawnCd <= 0 && this.outerCompanions.length === 0) {
            this.spawnBossCompanionWave(e.bossSpec, enraged);
            this.companionSpawnCd = enraged ? 2.6 : 3.4;
          }
        }

        // Update Integrated Breakable Boss Parts tightly anchored onto the boss's hull & tilt
        const bossBank = Math.max(-0.22, Math.min(0.22, e.vx / 480));
        const bossTilt = bossBank + Math.sin(e.phase * 0.7) * 0.02;
        const cosT = Math.cos(bossTilt);
        const sinT = Math.sin(bossTilt);
        for (let ti = this.bossTurrets.length - 1; ti >= 0; ti--) {
          const tur = this.bossTurrets[ti];
          const rx = tur.offsetX;
          const ry = tur.offsetY;
          tur.x = e.x + (rx * cosT - ry * sinT);
          tur.y = e.y + (rx * sinT + ry * cosT);
          tur.aimAngle = this.lerpAngle(
            tur.aimAngle,
            Math.atan2(this.py - tur.y, this.px - tur.x),
            dt * 7.5
          );
          if (tur.recoil > 0) tur.recoil = Math.max(0, tur.recoil - dt * 5.5);
          if (tur.flash > 0) tur.flash = Math.max(0, tur.flash - dt);

          if (!staggered && e.y >= e.targetY - 14) {
            const turFireMult = (e.stageTuning?.fireRateMult ?? 1) * (enraged ? 1.24 : 1);
            const turBulletMult = bulletMult * (e.stageTuning?.bulletSpeedMult ?? 1);
            tur.fireTimer -= dt * turFireMult;
            if (tur.fireTimer <= 0) {
              tur.recoil = 1;
              const wp = tur.weapon;
              tur.fireTimer = wp.fireCd;
              const ta = this.leadAngleToPlayer(
                tur.x,
                tur.y,
                wp.bulletSpeed * turBulletMult,
                wp.leadFactor
              );
              const mx = tur.x + Math.cos(tur.aimAngle) * 8;
              const my = tur.y + Math.sin(tur.aimAngle) * 8;
              const cnt = Math.max(1, wp.spreadCount);

              for (let k = 0; k < cnt; k++) {
                const off = cnt === 1 ? 0 : (k - (cnt - 1) / 2) * wp.spreadArc;
                const ang = ta + off;
                this.pushEnemyBullet({
                  x: mx,
                  y: my,
                  vx: Math.cos(ang) * wp.bulletSpeed * turBulletMult,
                  vy: Math.sin(ang) * wp.bulletSpeed * turBulletMult,
                  fromPlayer: false,
                  color: tur.color,
                  w: wp.bulletSize,
                  h: wp.bulletLength,
                  dmg: 1,
                  kind: wp.bulletKind,
                  bounces: wp.bulletKind === 'ricochet' ? 1 : 0,
                  life: wp.bulletKind === 'homing' ? 1.95 : wp.bulletKind === 'boomerang' ? 2.2 : undefined,
                });
              }
              this.emitMuzzleSparks(mx, my, ta, tur.color, 3, 120);
            }
          }
        }

        // Boss plasma exhaust sparks trailing upward behind nozzles
        if (!e.cloaked && Math.random() < (enraged ? 0.65 : 0.35) && this.particles.length < 245) {
          const thrCol =
            enraged && Math.random() < 0.4
              ? '#FFFFFF'
              : e.bossSpec.skinFx.thrusterCore ?? e.bossSpec.accentColor;
          this.particles.push({
            x: e.x + (Math.random() - 0.5) * 26,
            y: e.y - e.radius * 0.72,
            vx: (Math.random() - 0.5) * 22,
            vy: -(75 + Math.random() * 65),
            color: thrCol,
            size: enraged ? 2.8 : 2.2,
            life: 0.18 + Math.random() * 0.12,
            maxLife: 0.3,
            shape: 'spark',
            drag: 4,
            glow: true,
            hotCore: true,
            shrink: true,
          });
        }

        e.fireTimer -= dt;
        if (
          !staggered &&
          e.fireTimer <= 0 &&
          e.y >= e.targetY - 14 &&
          e.dashState !== 'dashing' &&
          e.dashState !== 'telegraph'
        ) {
          this.fireBossPattern(e, bulletMult);
        }
      } else if ((e.stunTimer ?? 0) > 0) {
        // Stunned by EMP Rounds: briefly immobilized & silenced
      } else if (e.kind === 'mini') {
        const mRole = e.miniRole ?? 'fractal-shard';
        const swerveFreq = mRole === 'hive-wasp' || mRole === 'bio-hornet' || mRole === 'web-spider' ? 2.3 : mRole === 'brood-mite' ? 1.2 : 1.65;
        const swerveAmp = mRole === 'hive-wasp' || mRole === 'bio-hornet' ? 185 : mRole === 'web-spider' ? 195 : mRole === 'brood-mite' ? 105 : 145;
        const desiredVx = Math.sin(e.phase * swerveFreq) * swerveAmp;
        e.vx += (desiredVx - e.vx) * Math.min(1, dt * 4.8);
        e.x = Math.max(20, Math.min(ARENA_WIDTH - 20, e.x + e.vx * dt));
        e.y += e.vy * dt;
        if (e.y > ARENA_HEIGHT + 24) {
          this.enemies.splice(i, 1);
          continue;
        }
        e.fireTimer -= dt;
        if (e.fireTimer <= 0) {
          const a = Math.atan2(this.py - e.y, this.px - e.x);
          const mCol =
            mRole === 'brood-mite' || mRole === 'bio-hornet'
              ? '#84CC16'
              : mRole === 'hive-wasp'
                ? '#D946EF'
                : mRole === 'storm-spark'
                  ? '#38BDF8'
                  : mRole === 'web-spider'
                    ? '#E879F9'
                    : '#FACC15';
          this.pushEnemyBullet({
            x: e.x,
            y: e.y + 6,
            vx: Math.cos(a) * (mRole === 'hive-wasp' || mRole === 'storm-spark' ? 215 : 185) * bulletMult,
            vy: Math.sin(a) * (mRole === 'hive-wasp' || mRole === 'storm-spark' ? 215 : 185) * bulletMult,
            fromPlayer: false,
            color: mCol,
            w: 5,
            h: 9,
            dmg: 1,
          });
          e.fireTimer = mRole === 'hive-wasp' || mRole === 'bio-hornet' || mRole === 'storm-spark' ? 1.65 : 2.05;
        }
      } else if (e.variant) {
        const v = e.variant;
        // Smooth aerodynamic flight patterns (zero Pong wall bounces)
        if (v.movePattern === 'sine-dive') {
          const desiredVx = Math.sin(e.phase * 1.35) * 145;
          e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5.2);
          e.vy = v.speed + this.sector * 3;
          e.x = Math.max(26, Math.min(ARENA_WIDTH - 26, e.x + e.vx * dt));
          e.y += e.vy * dt;
          if (e.y > ARENA_HEIGHT + 30) {
            e.y = -24;
            e.x = 60 + this.rand() * (ARENA_WIDTH - 120);
          }
        } else if (v.movePattern === 'zigzag-hunter') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const targetX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.78) * (ARENA_WIDTH / 2 - 48);
            const desiredVx = (targetX - e.x) * 3.1;
            const desiredVy = Math.cos(e.phase * 1.56) * 26;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5.5);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 5.5);
            e.x = Math.max(32, Math.min(ARENA_WIDTH - 32, e.x + e.vx * dt));
            e.y = Math.min(ARENA_HEIGHT * 0.56, Math.max(52, e.y + e.vy * dt));
          }
        } else if (v.movePattern === 'figure-eight') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const targetX = Math.max(38, Math.min(ARENA_WIDTH - 38, e.anchorX + Math.sin(e.phase * 0.85) * 95));
            const targetY = e.targetY + Math.sin(e.phase * 1.7) * 28;
            e.vx += ((targetX - e.x) * 4.2 - e.vx) * Math.min(1, dt * 6);
            e.vy += ((targetY - e.y) * 4.2 - e.vy) * Math.min(1, dt * 6);
            e.x += e.vx * dt;
            e.y += e.vy * dt;
          }
        } else if (v.movePattern === 'helix-sway') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const desiredVx = Math.cos(e.phase * 1.4) * 110;
            const desiredVy = Math.sin(e.phase * 1.4) * 42;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5.5);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 5.5);
            e.x = Math.max(34, Math.min(ARENA_WIDTH - 34, e.x + e.vx * dt));
            e.y = Math.max(50, Math.min(ARENA_HEIGHT * 0.62, e.y + e.vy * dt));
          }
        } else if (v.movePattern === 'blink-skirmisher') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.2);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            e.vx += (Math.sin(e.phase * 0.9) * 35 - e.vx) * Math.min(1, dt * 4);
            e.x += e.vx * dt;
            e.abilityTimer -= dt;
            if (e.abilityTimer <= 0) {
              this.burst(e.x, e.y, v.bulletColor, 7);
              e.x = 50 + this.rand() * (ARENA_WIDTH - 100);
              e.y = 72 + this.rand() * 145;
              this.burst(e.x, e.y, '#FFFFFF', 7);
              soundEngine.playEnemyAbility('warp');
              e.abilityTimer = 2.6 + this.rand() * 1.2;
            }
          }
        } else if (v.movePattern === 'dash-rammer') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.2);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const desiredVx = Math.max(-135, Math.min(135, (this.px - e.x) * 1.35));
            const desiredVy = Math.sin(e.phase * 1.8) * 36;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 4.2);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 4.5);
            e.x = Math.max(30, Math.min(ARENA_WIDTH - 30, e.x + e.vx * dt));
            e.y = Math.max(50, Math.min(ARENA_HEIGHT * 0.65, e.y + e.vy * dt));
          }
        } else {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const span = v.movePattern === 'fortress-anchor' ? 75 : 155;
            const center = Math.max(span + 40, Math.min(ARENA_WIDTH - span - 40, e.anchorX));
            const targetX = center + Math.sin(e.phase * 0.72) * span;
            const targetY = e.targetY + Math.sin(e.phase * 1.35) * 16;
            e.vx += ((targetX - e.x) * 2.8 - e.vx) * Math.min(1, dt * 4.8);
            e.vy += ((targetY - e.y) * 3.0 - e.vy) * Math.min(1, dt * 4.8);
            e.x = Math.max(36, Math.min(ARENA_WIDTH - 36, e.x + e.vx * dt));
            e.y += e.vy * dt;
          }
        }

        // Special Passive Abilities
        if (v.ability === 'cloak-ambush') {
          e.cloaked = Math.sin(e.phase * 1.1) > 0.45;
        } else if (v.ability === 'regen-siphon') {
          if (e.hp < e.maxHp && Math.floor(e.phase * 2) !== Math.floor((e.phase - dt * 2.6) * 2)) {
            e.hp = Math.min(e.maxHp, e.hp + 1);
          }
        } else if (v.ability === 'gravity-vortex') {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const dist = Math.max(45, Math.hypot(dx, dy));
          if (dist < 260) {
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * 28 * dt));
            this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * 28 * dt));
          }
        }

        if (v.ability === 'telegraph-laser') {
          if (e.telegraphTimer > 0) {
            e.telegraphTimer -= dt;
            if (e.telegraphTimer <= 0) {
              this.pushEnemyBullet({
                x: e.x,
                y: e.y + 12,
                vx: 0,
                vy: 420 * bulletMult,
                fromPlayer: false,
                color: v.bulletColor,
                w: 5,
                h: 18,
                dmg: 1,
              });
              e.fireTimer = Math.max(1.0, v.fireCd * 1.18);
            }
          } else {
            e.fireTimer -= dt;
            if (e.fireTimer <= 0 && e.y >= Math.min(e.targetY - 15, 70)) {
              e.telegraphTimer = 0.55;
              e.telegraphX = e.x;
              soundEngine.playEnemyAbility('laser');
            }
          }
        } else {
          e.fireTimer -= dt;
          if (e.fireTimer <= 0 && e.y > 42 && e.y < ARENA_HEIGHT * 0.72) {
            this.fireEnemyPattern(e, bulletMult);
            e.fireTimer = Math.max(0.85, v.fireCd * (this.difficulty === 'VOID-HARD' ? 1.08 : 1.32));
          }
        }
      }

      if ((e.chillTimer ?? 0) > 0 && e.kind !== 'boss' && (e.stunTimer ?? 0) <= 0) {
        if (Math.hypot(e.x - prevEx, e.y - prevEy) < 42) {
          e.x = prevEx + (e.x - prevEx) * 0.72;
          e.y = prevEy + (e.y - prevEy) * 0.72;
        }
        e.fireTimer += dt * 0.22;
      }

      if (
        this.epochTimeTimer > 0 &&
        e.kind !== 'boss' &&
        (e.stunTimer ?? 0) <= 0 &&
        Math.hypot(e.x - this.px, e.y - this.py) < 165
      ) {
        if (Math.hypot(e.x - prevEx, e.y - prevEy) < 42) {
          e.x = prevEx + (e.x - prevEx) * 0.6;
          e.y = prevEy + (e.y - prevEy) * 0.6;
        }
        e.fireTimer += dt * 0.4;
      }

      if (!e.cloaked && Math.hypot(this.px - e.x, this.py - e.y) < e.radius + 6) {
        if (this.pacFrenzyTimer > 0 && e.kind !== 'boss') {
          this.score += Math.round(60 * this.combo * this.getScoreMult());
          this.burst(e.x, e.y, '#FFEB3B', 9);
          this.addPopup(e.x, e.y - 12, 'CHOMP! +60', '#FFEB3B');
          const curIdx = this.enemies.indexOf(e);
          if (curIdx !== -1) this.killEnemy(curIdx, true);
        } else {
          this.hitPlayer(e.kind === 'boss' ? 2 : 1);
          if (e.kind !== 'boss') {
            const curIdx = this.enemies.indexOf(e);
            if (curIdx !== -1) this.killEnemy(curIdx, false);
          }
        }
      }
    }
  }

  private updateBossHazardsAndLasers(dt: number) {
    const boss = this.enemies.find((e) => e.kind === 'boss');
    const nowSec = performance.now() / 1000;

    // Update Arena Lasers (rotating solar/prism beams, glitch columns, paradox cages, fracture beams)
    for (let i = this.arenaLasers.length - 1; i >= 0; i--) {
      const l = this.arenaLasers[i];
      if (!l) continue;
      if (l.anchorBoss && boss) {
        l.x1 = boss.x;
        l.y1 = boss.y;
        if (typeof l.angle === 'number' && typeof l.angularVel === 'number' && l.telegraphTimer <= 0) {
          l.angle += l.angularVel * dt;
        }
        const ang = l.angle ?? Math.PI / 2;
        const len = l.length ?? 620;
        l.x2 = l.x1 + Math.cos(ang) * len;
        l.y2 = l.y1 + Math.sin(ang) * len;
      }

      if (l.telegraphTimer > 0) {
        l.telegraphTimer -= dt;
      } else {
        l.activeTimer -= dt;
        if (
          typeof l.reverseAt === 'number' &&
          !l.reversed &&
          l.activeTimer <= l.maxActive - l.reverseAt &&
          typeof l.angularVel === 'number'
        ) {
          l.reversed = true;
          l.angularVel *= -1;
        }
        if (this.dyingTimer <= 0 && this.distPointToSegment(this.px, this.py, l.x1, l.y1, l.x2, l.y2) < l.width * 0.5 + 4) {
          if (this.dashTimer > 0) {
            this.triggerLaserParry(l.x1, l.y1);
          } else {
            this.hitPlayer(2);
          }
        }
        if (l.activeTimer <= 0) {
          const curLaserIdx = this.arenaLasers.indexOf(l);
          if (curLaserIdx !== -1) this.arenaLasers.splice(curLaserIdx, 1);
        }
      }
    }

    // Update Boss Hazards
    for (let i = this.bossHazards.length - 1; i >= 0; i--) {
      const h = this.bossHazards[i];
      if (!h) continue;
      if (h.flash > 0) h.flash = Math.max(0, h.flash - dt);

      if (h.telegraph > 0) {
        h.telegraph -= dt;
        if (h.telegraph <= 0) {
          if (h.kind === 'artillery-zone') {
            soundEngine.playEnemyAbility('mine');
            this.burst(h.x, h.y, '#F97316', 14);
            for (let k = 0; k < 4; k++) {
              const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
              this.pushEnemyBullet({
                x: h.x,
                y: h.y,
                vx: Math.cos(a) * 145,
                vy: Math.sin(a) * 145,
                fromPlayer: false,
                color: '#FB923C',
                w: 6,
                h: 6,
                dmg: 1,
              });
            }
          } else if (h.kind === 'pylon-node' && h.pairId) {
            const partner = this.bossHazards.find((other) => other !== h && other.pairId === h.pairId);
            if (partner && h.id < partner.id) {
              this.spawnBossLaser({
                x1: h.x,
                y1: h.y,
                x2: partner.x,
                y2: partner.y,
                width: 9,
                color: '#38E8FF',
                telegraph: 0.65,
                active: 1.85,
              });
            }
          }
        }
        continue;
      }

      h.life -= dt;

      if (h.kind === 'artillery-zone') {
        if (this.dyingTimer <= 0 && Math.hypot(this.px - h.x, this.py - h.y) < h.radius) {
          this.hitPlayer(2);
        }
      } else if (h.kind === 'acid-pool') {
        if (this.dyingTimer <= 0 && Math.hypot(this.px - h.x, this.py - h.y) < h.radius - 3) {
          this.hitPlayer(1);
        }
      } else if (h.kind === 'lava-geyser') {
        if (this.dyingTimer <= 0 && Math.abs(this.px - h.x) < h.radius * 0.72 && this.py > ARENA_HEIGHT - 230) {
          this.hitPlayer(2);
        }
      } else if (h.kind === 'frost-crystal') {
        if (Math.hypot(this.px - h.x, this.py - h.y) < 105) {
          this.chilledTimer = Math.max(this.chilledTimer, 0.25);
        }
      } else if (h.kind === 'black-hole') {
        h.x = ARENA_WIDTH / 2 + Math.cos(nowSec * 0.85) * 95;
        h.y = 300 + Math.sin(nowSec * 1.1) * 48;
        const dx = h.x - this.px;
        const dy = h.y - this.py;
        const dist = Math.max(36, Math.hypot(dx, dy));
        if (dist < 245) {
          this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * 44 * dt));
          this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * 44 * dt));
        }
        if (this.dyingTimer <= 0 && dist < h.radius + 3) {
          this.hitPlayer(2);
        }
      } else if (h.kind === 'anvil-turret') {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 1.65;
          const a = this.leadAngleToPlayer(h.x, h.y, 200, 0.7);
          this.pushEnemyBullet({
            x: h.x,
            y: h.y,
            vx: Math.cos(a) * 200,
            vy: Math.sin(a) * 200,
            fromPlayer: false,
            color: '#FACC15',
            w: 7,
            h: 7,
            dmg: 1,
          });
        }
      } else if (h.kind === 'mirror-pillar') {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 2.65;
          for (const diag of [-0.62, 0.62]) {
            const ang = Math.PI / 2 + diag;
            this.spawnBossLaser({
              x1: h.x,
              y1: h.y,
              x2: h.x + Math.cos(ang) * 230,
              y2: h.y + Math.sin(ang) * 230,
              width: 7,
              color: diag < 0 ? '#38E8FF' : '#F472B6',
              telegraph: 0.62,
              active: 0.38,
            });
          }
          soundEngine.playEnemyAbility('laser');
        }
      } else if (h.kind === 'shield-tether') {
        if (!boss || boss.bossSpec?.signature !== 'reactor-overmind') {
          h.life = 0;
        } else {
          h.fireTimer -= dt;
          if (h.fireTimer <= 0) {
            h.fireTimer = 2.5;
            const laneY = Math.max(225, Math.min(ARENA_HEIGHT - 55, h.y + 42 + (Math.random() - 0.5) * 90));
            this.spawnBossLaser({
              x1: 0,
              y1: laneY,
              x2: ARENA_WIDTH,
              y2: laneY,
              width: 12,
              color: '#EF4444',
              telegraph: 0.78,
              active: 0.72,
            });
            soundEngine.playEnemyAbility('laser');
          }
        }
      } else if (h.kind === 'obelisk-gate') {
        const vx = h.vx ?? 0;
        if (Math.abs(h.x - ARENA_WIDTH / 2) > 72) {
          h.x += vx * dt;
        }
        if (this.dyingTimer <= 0 && Math.hypot(this.px - h.x, this.py - h.y) < h.radius + 7) {
          this.hitPlayer(2);
        }
      } else if (h.kind === 'polarity-well') {
        if (!boss || boss.bossSpec?.signature !== 'zero-paradox') {
          h.life = 0;
        } else {
          const side = h.pairId === 0 ? -1 : 1;
          h.x = ARENA_WIDTH / 2 + side * (128 + Math.sin(nowSec * 0.9) * 28);
          h.y = 295 + Math.cos(nowSec * 1.15 + (h.pairId ?? 0) * Math.PI) * 52;
          const dx = h.x - this.px;
          const dy = h.y - this.py;
          const dist = Math.max(32, Math.hypot(dx, dy));
          const isWhite = (h.polarity ?? 1) > 0;
          if (dist < 190) {
            const force = isWhite ? -36 : 38;
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * force * dt));
            this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * force * dt));
          }
          if (this.dyingTimer <= 0 && dist < h.radius + 2) {
            this.hitPlayer(2);
          }
        }
      } else if (h.kind === 'lightning-rod') {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 2.4;
          const partner = this.bossHazards.find((o) => o !== h && o.kind === 'lightning-rod' && o.pairId === h.pairId);
          if (partner && h.id < partner.id) {
            this.spawnBossLaser({ x1: h.x, y1: h.y, x2: partner.x, y2: partner.y, width: 10, color: '#FACC15', telegraph: 0.6, active: 0.55 });
          } else {
            this.spawnBossLaser({ x1: h.x, y1: h.y, x2: h.x, y2: ARENA_HEIGHT, width: 8, color: '#38BDF8', telegraph: 0.65, active: 0.4 });
          }
          soundEngine.playEnemyAbility('laser');
        }
      } else if (h.kind === 'ice-fissure') {
        if (Math.hypot(this.px - h.x, this.py - h.y) < 92) {
          this.chilledTimer = Math.max(this.chilledTimer, 0.28);
        }
      } else if (h.kind === 'time-bomb' || h.kind === 'ember-feather') {
        if (h.kind === 'ember-feather') {
          h.y += (h.vy ?? 56) * dt;
        }
      } else if (h.kind === 'mirage-decoy') {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 1.6;
          const a = Math.atan2(this.py - h.y, this.px - h.x);
          for (const off of [-0.2, 0.2]) {
            this.pushEnemyBullet({ x: h.x, y: h.y + 10, vx: Math.cos(a + off) * 190, vy: Math.sin(a + off) * 190, fromPlayer: false, color: '#E879F9', w: 6, h: 10, dmg: 1 });
          }
        }
      } else if (h.kind === 'bastion-wall') {
        if (boss && boss.bossSpec?.signature === 'siege-citadel') {
          h.x += (boss.x + (h.vx ?? 0) - h.x) * Math.min(1, dt * 7);
          h.y += (boss.y + 48 - h.y) * Math.min(1, dt * 7);
        } else {
          h.life = 0;
        }
      } else if (h.kind === 'orbital-rock') {
        if (boss && boss.bossSpec?.signature === 'orbital-pulsar') {
          h.angle = (h.angle ?? 0) + dt * 1.45;
          h.x = boss.x + Math.cos(h.angle) * (boss.radius + 26);
          h.y = boss.y + Math.sin(h.angle) * (boss.radius + 26);
        } else {
          h.life = 0;
        }
      } else if (h.kind === 'corrupt-tile') {
        const hw = (h.w ?? 76) * 0.45;
        const hh = (h.h ?? 76) * 0.45;
        if (this.dyingTimer <= 0 && Math.abs(this.px - h.x) < hw && Math.abs(this.py - h.y) < hh) {
          this.hitPlayer();
        }
      } else if (h.kind === 'gemini-avatar') {
        if (boss && boss.bossSpec?.signature === 'gemini-twins') {
          h.x += (ARENA_WIDTH - boss.x - h.x) * Math.min(1, dt * 6);
          h.y += (boss.y + 24 - h.y) * Math.min(1, dt * 6);
          h.fireTimer -= dt;
          if (h.fireTimer <= 0) {
            h.fireTimer = 1.65;
            const a = this.leadAngleToPlayer(h.x, h.y, 215, 0.65);
            for (const off of [-0.18, 0.18]) {
              this.pushEnemyBullet({ x: h.x, y: h.y + 10, vx: Math.cos(a + off) * 215, vy: Math.sin(a + off) * 215, fromPlayer: false, color: '#EC4899', w: 6, h: 12, dmg: 1 });
            }
          }
        } else {
          h.life = 0;
        }
      } else if (h.kind === 'pressure-wall') {
        if (h.life > 1.2 && Math.abs(h.x - ARENA_WIDTH / 2) > 155) {
          h.x += (h.vx ?? 0) * dt;
        }
        const hw = (h.w ?? 72) * 0.46;
        if (this.dyingTimer <= 0 && Math.abs(this.px - h.x) < hw && this.py > 120) {
          this.hitPlayer(2);
        }
      } else if (h.kind === 'forge-satellite') {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 2.3;
          this.spawnBossLaser({ x1: 0, y1: h.y, x2: ARENA_WIDTH, y2: h.y, width: 9, color: '#F59E0B', telegraph: 0.65, active: 0.45 });
          soundEngine.playEnemyAbility('laser');
        }
      } else if (h.kind === 'web-node' && h.pairId) {
        const partner = this.bossHazards.find((o) => o !== h && o.kind === 'web-node' && o.pairId === h.pairId);
        if (partner && h.id < partner.id && this.dyingTimer <= 0 && this.distPointToSegment(this.px, this.py, h.x, h.y, partner.x, partner.y) < 8) {
          this.hitPlayer();
        }
      } else if (h.kind === 'crystal-resonator' && h.pairId) {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 2.5;
          const partner = this.bossHazards.find((o) => o !== h && o.kind === 'crystal-resonator' && o.pairId === h.pairId);
          if (partner && h.id < partner.id) {
            this.spawnBossLaser({ x1: h.x, y1: h.y, x2: partner.x, y2: partner.y, width: 10, color: '#F472B6', telegraph: 0.65, active: 0.55 });
            soundEngine.playEnemyAbility('laser');
          }
        }
      } else if (h.kind === 'wormhole-portal') {
        h.x += Math.sin(nowSec * 1.4 + (h.polarity ?? 0) * Math.PI) * 28 * dt;
      }

      if (h.life <= 0) {
        if (h.kind === 'frost-crystal' || h.kind === 'ice-fissure') {
          soundEngine.playEnemyAbility('shield');
          this.burst(h.x, h.y, '#BAE6FD', 8);
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            this.pushEnemyBullet({
              x: h.x,
              y: h.y,
              vx: Math.cos(a) * 145,
              vy: Math.sin(a) * 145,
              fromPlayer: false,
              color: '#BAE6FD',
              w: 6,
              h: 6,
              dmg: 1,
              kind: 'ricochet',
              bounces: 1,
            });
          }
        } else if (h.kind === 'egg-sac' || h.kind === 'bio-cocoon') {
          soundEngine.playEnemyAbility('split');
          this.burst(h.x, h.y, '#A3E635', 10);
          if (this.enemies.length < 7) {
            const mKind = h.kind === 'bio-cocoon' ? 'bio-hornet' : 'brood-mite';
            this.spawnMiniShard(h.x - 8, h.y, '#84CC16', -1, mKind);
            this.spawnMiniShard(h.x + 8, h.y, '#84CC16', 1, mKind);
          }
        } else if (h.kind === 'time-bomb' || h.kind === 'ember-feather') {
          soundEngine.playEnemyAbility(h.kind === 'time-bomb' ? 'warp' : 'mine');
          this.burst(h.x, h.y, h.color, 10);
          const cnt = h.kind === 'time-bomb' ? 6 : 4;
          for (let k = 0; k < cnt; k++) {
            const a = (k / cnt) * Math.PI * 2 + (h.kind === 'ember-feather' ? Math.PI / 4 : 0);
            this.pushEnemyBullet({
              x: h.x,
              y: h.y,
              vx: Math.cos(a) * 175,
              vy: Math.sin(a) * 175,
              fromPlayer: false,
              color: h.color,
              w: 6,
              h: 6,
              dmg: 1,
              kind: 'standard',
              freezeDelay: h.kind === 'time-bomb' ? 0.16 : undefined,
              freezeTimer: h.kind === 'time-bomb' ? 0.45 : undefined,
              snapOnUnfreeze: h.kind === 'time-bomb',
            });
          }
        }
        this.bossHazards.splice(i, 1);
      }
    }
  }

  private updateBullets(dt: number) {
    const fireFx = this.getActiveSkinFx().fire;
    const blackHoles = this.bossHazards.filter((h) => h.kind === 'black-hole' && h.telegraph <= 0);
    const polarityWells = this.bossHazards.filter((h) => h.kind === 'polarity-well' && h.telegraph <= 0);
    const mirrorPillars = this.bossHazards.filter((h) => h.kind === 'mirror-pillar' && h.telegraph <= 0);

    const bulletSnapshot = this.bullets.slice();
    for (let i = bulletSnapshot.length - 1; i >= 0; i--) {
      const b = bulletSnapshot[i];
      if (!b || !this.bullets.includes(b)) continue;
      const removeCurrentBullet = () => {
        const curIdx = this.bullets.indexOf(b);
        if (curIdx !== -1) this.bullets.splice(curIdx, 1);
      };
      b.age = (b.age ?? 0) + dt;

      if (typeof b.life === 'number') {
        b.life -= dt;
        if (b.life <= 0) {
          // Exploding Mines, Mortar Clusters, & Cryo Shatter crystals split mid-arena!
          if (!b.fromPlayer && (b.kind === 'mine' || b.kind === 'mortar' || b.kind === 'cryo')) {
            const count = b.kind === 'cryo' ? 6 : b.kind === 'mortar' ? 5 : 4;
            soundEngine.playEnemyAbility(b.kind === 'cryo' ? 'shield' : 'mine');
            for (let k = 0; k < count; k++) {
              const a = (k / count) * Math.PI * 2;
              this.pushEnemyBullet({
                x: b.x,
                y: b.y,
                vx: Math.cos(a) * 145,
                vy: Math.sin(a) * 145,
                fromPlayer: false,
                color: b.kind === 'cryo' ? '#BAE6FD' : b.color,
                w: 5,
                h: 5,
                dmg: 1,
                kind: b.kind === 'cryo' ? 'ricochet' : 'standard',
                bounces: b.kind === 'cryo' ? 1 : 0,
              });
            }
            this.burst(b.x, b.y, b.color, 6);
          }
          removeCurrentBullet();
          continue;
        }
      }

      // Chrono Weaver / Omega Stasis: freezeDelay -> freezeTimer -> snapOnUnfreeze
      let frozen = false;
      if (!b.fromPlayer) {
        if (typeof b.freezeDelay === 'number' && b.freezeDelay > 0) {
          b.freezeDelay -= dt;
        } else if (typeof b.freezeTimer === 'number' && b.freezeTimer > 0) {
          b.freezeTimer -= dt;
          frozen = true;
          if (b.freezeTimer <= 0 && b.snapOnUnfreeze) {
            const spd = Math.max(210, Math.hypot(b.vx, b.vy) * 1.15);
            const snapA = Math.atan2(this.py - b.y, this.px - b.x);
            b.vx = Math.cos(snapA) * spd;
            b.vy = Math.sin(snapA) * spd;
            b.snapOnUnfreeze = false;
            this.burst(b.x, b.y, '#FFFFFF', 4);
            soundEngine.playEnemyAbility('warp');
          }
        }
      }

      // Quantum Sphinx sideways blink
      if (!b.fromPlayer && b.quantumBlink && (b.age ?? 0) > 0.55) {
        b.quantumBlink = false;
        const shift = (Math.random() < 0.5 ? -1 : 1) * 72;
        b.x = Math.max(20, Math.min(ARENA_WIDTH - 20, b.x + shift));
        this.burst(b.x, b.y, '#38E8FF', 4);
      }

      // Special Bullet Trajectories
      if (b.fromPlayer && b.kind === 'homing') {
        let bestTarget: { x: number; y: number } | null = null;
        let bestDist = 520;
        for (const e of this.enemies) {
          if (e.cloaked) continue;
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = e;
          }
        }
        if (bestTarget) {
          const desiredA = Math.atan2(bestTarget.y - b.y, bestTarget.x - b.x);
          const curSpd = Math.min(480, Math.max(320, Math.hypot(b.vx, b.vy) + 120 * dt));
          const curA = Math.atan2(b.vy, b.vx);
          let diff = desiredA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = curA + Math.max(-7.5 * dt, Math.min(7.5 * dt, diff));
          b.vx = Math.cos(nextA) * curSpd;
          b.vy = Math.sin(nextA) * curSpd;
        }
      } else if (!b.fromPlayer && !frozen) {
        if (b.kind === 'homing' && (b.age ?? 0) < 1.15 && this.phaseVeilTimer <= 0) {
          const desiredA = Math.atan2(this.py - b.y, this.px - b.x);
          const curSpd = Math.max(115, Math.hypot(b.vx, b.vy));
          const curA = Math.atan2(b.vy, b.vx);
          let diff = desiredA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = curA + Math.max(-1.35 * dt, Math.min(1.35 * dt, diff));
          b.vx = Math.cos(nextA) * curSpd;
          b.vy = Math.sin(nextA) * curSpd;
        } else if (b.kind === 'boomerang') {
          b.vx -= Math.sign(b.vx || 1) * 140 * dt;
          b.vy += 80 * dt;
        }

        // Graviton Titan Black Hole orbital bullet curve
        for (const hole of blackHoles) {
          const hdx = hole.x - b.x;
          const hdy = hole.y - b.y;
          const hd = Math.hypot(hdx, hdy);
          if (hd > 18 && hd < 190) {
            const curve = 260 * (1 - hd / 190);
            b.vx += ((-hdy / hd) * curve + (hdx / hd) * curve * 0.35) * dt;
            b.vy += ((hdx / hd) * curve + (hdy / hd) * curve * 0.35) * dt;
          }
        }

        // Zero Singularity Dual Polarity Wells (white-hole repulsor / black-hole attractor bullet warp)
        for (const well of polarityWells) {
          const wdx = well.x - b.x;
          const wdy = well.y - b.y;
          const wd = Math.hypot(wdx, wdy);
          if (wd > 16 && wd < 185) {
            const isWhite = (well.polarity ?? 1) > 0;
            const curve = 235 * (1 - wd / 185);
            const radialSign = isWhite ? -0.52 : 0.42;
            const spinSign = isWhite ? -1 : 1;
            b.vx += (((-wdy / wd) * spinSign) * curve + (wdx / wd) * curve * radialSign) * dt;
            b.vy += (((wdx / wd) * spinSign) * curve + (wdy / wd) * curve * radialSign) * dt;
          }
        }

        // Astral Hydra-X Mirror Pillars reflect enemy projectiles diagonally
        if (!b.mirrored) {
          for (const pillar of mirrorPillars) {
            if (Math.hypot(b.x - pillar.x, b.y - pillar.y) <= pillar.radius + 4) {
              b.mirrored = true;
              const spd = Math.max(190, Math.hypot(b.vx, b.vy) * 1.08);
              const dirX = b.x < ARENA_WIDTH / 2 ? 1 : -1;
              const refA = Math.PI / 2 - dirX * 0.56 + (Math.random() - 0.5) * 0.2;
              b.vx = Math.cos(refA) * spd;
              b.vy = Math.sin(refA) * spd;
              b.color = '#F472B6';
              this.burst(pillar.x, pillar.y, '#38E8FF', 4);
              break;
            }
          }
        }

        // Dimensional Rift-Lord & Omega Genesis Wormhole Portals warp bullets across the arena
        if (!b.portalWarped) {
          const portals = this.bossHazards.filter((h) => h.kind === 'wormhole-portal' && h.telegraph <= 0);
          for (const portal of portals) {
            if (Math.hypot(b.x - portal.x, b.y - portal.y) <= portal.radius + 4) {
              const exitPortal = portals.find((other) => other !== portal && other.pairId === portal.pairId);
              if (exitPortal) {
                b.portalWarped = true;
                b.x = exitPortal.x;
                b.y = exitPortal.y;
                const spd = Math.max(195, Math.hypot(b.vx, b.vy));
                const flankA = Math.atan2(this.py - exitPortal.y, this.px - exitPortal.x) + (Math.random() - 0.5) * 0.22;
                b.vx = Math.cos(flankA) * spd;
                b.vy = Math.sin(flankA) * spd;
                b.color = '#2DD4BF';
                this.burst(portal.x, portal.y, '#C084FC', 4);
                this.burst(exitPortal.x, exitPortal.y, '#2DD4BF', 5);
                break;
              }
            }
          }
        }
      }

      const prevX = b.x;
      const prevY = b.y;
      if (!frozen) {
        const chronoFactor =
          !b.fromPlayer &&
          this.chronoSlowTimer > 0 &&
          Math.hypot(b.x - this.px, b.y - this.py) < 105
            ? 0.78
            : 1;
        const epochFactor =
          !b.fromPlayer &&
          this.epochTimeTimer > 0 &&
          Math.hypot(b.x - this.px, b.y - this.py) < 165
            ? 0.6
            : 1;
        const timeScale = Math.min(chronoFactor, epochFactor);
        b.x += b.vx * dt * timeScale;
        b.y += b.vy * dt * timeScale;
      }

      // Border Entry Ripple when an outside-companion shot pierces the arena box!
      if (!b.fromPlayer) {
        if (prevX < 0 && b.x >= 0) this.emitEdgeRipple('left', b.y / ARENA_HEIGHT, b.color);
        else if (prevX > ARENA_WIDTH && b.x <= ARENA_WIDTH)
          this.emitEdgeRipple('right', b.y / ARENA_HEIGHT, b.color);
        else if (prevY < 0 && b.y >= 0) this.emitEdgeRipple('top', b.x / ARENA_WIDTH, b.color);
        else if (prevY > ARENA_HEIGHT && b.y <= ARENA_HEIGHT)
          this.emitEdgeRipple('bottom', b.x / ARENA_WIDTH, b.color);
      }

      // Wall Ricochet (enemy ricochet OR player Border Bounce perk)
      const insideX = b.x >= 0 && b.x <= ARENA_WIDTH;
      const insideY = b.y >= 0 && b.y <= ARENA_HEIGHT;
      if (!b.fromPlayer && b.kind === 'ricochet' && (b.bounces ?? 0) > 0 && (b.age ?? 0) > 0.35 && insideX && insideY) {
        if (b.x < 10 || b.x > ARENA_WIDTH - 10) {
          const hitEdge = b.x < 10 ? 'left' : 'right';
          this.emitEdgeRipple(hitEdge, b.y / ARENA_HEIGHT, b.color);
          b.vx *= -1;
          b.x = Math.max(10, Math.min(ARENA_WIDTH - 10, b.x));
          b.bounces = (b.bounces ?? 1) - 1;
        } else if (b.y < 10) {
          this.emitEdgeRipple('top', b.x / ARENA_WIDTH, b.color);
          b.vy *= -1;
          b.y = 10;
          b.bounces = (b.bounces ?? 1) - 1;
        }
      } else if (b.fromPlayer && !b.isCounterBolt && (b.bounces ?? 0) > 0 && this.outerCompanions.length === 0) {
        if (b.x < 6 || b.x > ARENA_WIDTH - 6) {
          b.vx *= -1;
          b.x = Math.max(6, Math.min(ARENA_WIDTH - 6, b.x));
          b.bounces = (b.bounces ?? 1) - 1;
          b.dmg *= 0.75;
        } else if (b.y < 6) {
          b.vy *= -1;
          b.y = 6;
          b.bounces = (b.bounces ?? 1) - 1;
          b.dmg *= 0.75;
        }
      }

      const margin = b.fromPlayer
        ? this.outerCompanions.length > 0
          ? 135
          : 6
        : (b.age ?? 0) < 0.75
        ? 210
        : 18;
      if (
        b.x < -margin ||
        b.x > ARENA_WIDTH + margin ||
        b.y < -margin ||
        b.y > ARENA_HEIGHT + margin
      ) {
        removeCurrentBullet();
        continue;
      }

      if (b.fromPlayer) {
        if (b.kind !== 'rainbow-trail' && Math.random() < Math.max(0.28, fireFx.trailRate * 0.5)) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 3,
            y: b.y + 5,
            vx: (Math.random() - 0.5) * 26,
            vy: 38 + Math.random() * 22,
            color:
              fireFx.ammoColors[Math.floor(Math.random() * fireFx.ammoColors.length)] ??
              fireFx.primary,
            size: 2.5,
            life: 0.14,
            maxLife: 0.14,
            shape: 'diamond',
            glow: true,
            shrink: true,
            drag: 4,
          });
        }

        // Hit Outside-the-Border Boss Companions!
        const wallBusterMult = this.activePerks.has('wall-turret-buster') ? 1.35 : 1;
        let hitOuter = false;
        if (
          this.outerCompanions.length > 0 &&
          (b.x < 4 || b.x > ARENA_WIDTH - 4 || b.y < 4 || b.y > ARENA_HEIGHT - 4)
        ) {
          for (let k = this.outerCompanions.length - 1; k >= 0; k--) {
            const c = this.outerCompanions[k];
            if (Math.hypot(b.x - c.x, b.y - c.y) <= 23) {
              this.damageOuterCompanion(k, b.dmg * wallBusterMult);
              hitOuter = true;
              break;
            }
          }
        }
        if (hitOuter) {
          removeCurrentBullet();
          continue;
        }

        // Hit Shootable Boss Hazards (Egg Sacs, Anvil Turrets, Frost Crystals, Pylon Nodes)
        let hitHazard = false;
        for (let h = this.bossHazards.length - 1; h >= 0; h--) {
          const hz = this.bossHazards[h];
          if (hz.maxHp <= 0) continue;
          if (Math.hypot(b.x - hz.x, b.y - hz.y) <= hz.radius + 5) {
            hz.hp -= b.dmg * wallBusterMult;
            hz.flash = 0.08;
            this.burst(b.x, b.y, hz.color, 3);
            if (hz.hp <= 0) {
              this.burst(hz.x, hz.y, '#FFFFFF', 10);
              this.score += 180 * this.combo;
              const clearLabel =
                hz.kind === 'shield-tether'
                  ? 'TETHER DOWN!'
                  : hz.kind === 'mirror-pillar'
                    ? 'PRISM SHATTERED!'
                    : hz.kind === 'obelisk-gate'
                      ? 'GATE SHATTERED!'
                      : hz.kind === 'mirage-decoy'
                        ? 'DECOY SHATTERED!'
                        : hz.kind === 'bastion-wall'
                          ? 'ARMOR BREACHED!'
                          : 'CLEARED!';
              this.addPopup(hz.x, hz.y - 10, clearLabel, hz.color);
              if (hz.kind === 'mirage-decoy') {
                this.bossStaggerTimer = Math.max(this.bossStaggerTimer, 1.25);
              }
              if (hz.kind === 'pylon-node' && hz.pairId) {
                // Remove partner pylon fence if one node is destroyed
                for (let li = this.arenaLasers.length - 1; li >= 0; li--) {
                  const l = this.arenaLasers[li];
                  if (!l.anchorBoss && Math.hypot(l.x1 - hz.x, l.y1 - hz.y) < 12) {
                    this.arenaLasers.splice(li, 1);
                  }
                }
              }
              this.bossHazards.splice(h, 1);
              soundEngine.playEnemyKill(2);
            } else {
              soundEngine.playEnemyHit();
            }
            hitHazard = true;
            break;
          }
        }
        if (hitHazard) {
          removeCurrentBullet();
          continue;
        }

        // Hit Integrated Breakable Boss Wing/Core Parts
        let hitTurret = false;
        for (let ti = this.bossTurrets.length - 1; ti >= 0; ti--) {
          const tur = this.bossTurrets[ti];
          if (Math.hypot(b.x - tur.x, b.y - tur.y) <= tur.hitRadius) {
            this.damageBossTurret(ti, b.dmg * wallBusterMult);
            hitTurret = true;
            break;
          }
        }
        if (hitTurret) {
          if ((b.piercesLeft ?? 0) > 0) {
            b.piercesLeft = (b.piercesLeft ?? 1) - 1;
          } else {
            removeCurrentBullet();
            continue;
          }
        }

        // Hit Shootable Sector Asteroids
        const minerMult = this.activePerks.has('asteroid-miner') ? 1.65 : 1;
        let hitAsteroid = false;
        for (let ai = this.asteroids.length - 1; ai >= 0; ai--) {
          const ast = this.asteroids[ai];
          if (Math.hypot(b.x - ast.x, b.y - ast.y) <= ast.radius + 5) {
            ast.hp -= b.dmg * minerMult;
            ast.flash = 0.06;
            this.burst(b.x, b.y, '#CBD5E1', 3);
            if (ast.hp <= 0) {
              this.shatterAsteroid(ai, true);
            } else {
              soundEngine.playEnemyHit();
            }
            hitAsteroid = true;
            break;
          }
        }
        if (hitAsteroid) {
          if ((b.piercesLeft ?? 0) > 0) {
            b.piercesLeft = (b.piercesLeft ?? 1) - 1;
          } else {
            removeCurrentBullet();
            continue;
          }
        }

        // Obsidian Colossus Bastion Orbs physically block non-piercing shots
        let deflectedByOrb = false;
        if ((b.piercesLeft ?? 0) <= 0 && !b.isCounterBolt) {
          for (const boss of this.enemies) {
            if (boss.kind === 'boss' && boss.bossSpec?.signature === 'bastion-orbs' && boss.orbitalCount > 0) {
              const enraged = boss.hp < boss.maxHp * 0.5;
              const orbitR = boss.radius + 14 + (enraged ? Math.sin(boss.phase * 1.6) * 14 : 0);
              for (let k = 0; k < boss.orbitalCount; k++) {
                const oa = boss.phase * 1.4 + (k / boss.orbitalCount) * Math.PI * 2;
                const ox = boss.x + Math.cos(oa) * orbitR;
                const oy = boss.y + Math.sin(oa) * orbitR;
                if (Math.hypot(b.x - ox, b.y - oy) <= 11) {
                  this.burst(b.x, b.y, '#94A3B8', 3);
                  soundEngine.playEnemyAbility('shield');
                  deflectedByOrb = true;
                  break;
                }
              }
              if (deflectedByOrb) break;
            }
          }
        }
        if (deflectedByOrb) {
          removeCurrentBullet();
          continue;
        }

        let hit = false;
        let consumed = true;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (e.cloaked) continue;
          if (b.piercedTargets?.has(e)) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + 6) {
            if (this.isBossShieldedByTether(e)) {
              this.notifyTetherShield(b.x, b.y);
              hit = true;
              consumed = true;
              break;
            }
            let finalDmg = b.dmg;
            if (e.kind === 'boss' && this.bossStaggerTimer > 0) {
              finalDmg *= this.activePerks.has('stagger-master') ? 1.6 : 1.4;
            }
            if (this.activePerks.has('boss-slayer') && (e.kind === 'boss' || e.isElite)) {
              finalDmg *= 1.12;
            }
            if (this.activePerks.has('executioner') && e.hp / Math.max(1, e.maxHp) < 0.35) {
              finalDmg *= 1.18;
            }
            if (this.activePerks.has('acid-splash')) {
              if ((e.acidMarkTimer ?? 0) > 0) finalDmg *= 1.1;
              e.acidMarkTimer = 2.5;
            }
            if (e.shieldFront && b.y > e.y && Math.abs(b.x - e.x) < e.radius * 0.7) {
              finalDmg = Math.max(0.5, finalDmg * 0.5);
              soundEngine.playEnemyAbility('shield');
            }
            e.hp -= finalDmg;
            e.flash = 0.07;
            hit = true;
            this.emitMuzzleSparks(
              b.x,
              b.y,
              Math.atan2(-b.vy, -b.vx),
              b.isCrit ? '#F472B6' : b.color,
              b.isCrit ? 7 : 4,
              b.isCrit ? 195 : 155
            );

            if (this.activePerks.has('ember-rounds')) {
              e.burnTimer = 2.0;
              e.burnTickCd = e.burnTickCd && e.burnTickCd > 0 ? e.burnTickCd : 0.4;
            }
            if (this.activePerks.has('cryo-tips') && e.kind !== 'boss') {
              e.chillTimer = Math.max(e.chillTimer ?? 0, 1.8);
            }
            if (this.activePerks.has('emp-crits')) {
              this.empHitCounter = (this.empHitCounter + 1) % 8;
              if (this.empHitCounter === 0 && e.kind !== 'boss' && (e.stunImmunity ?? 0) <= 0) {
                e.stunTimer = 0.45;
                e.stunImmunity = 2.5;
                this.burst(e.x, e.y, '#FACC15', 6);
              }
            }

            if (b.isGravOrb) {
              if (this.gravWells.length >= 2) this.gravWells.shift();
              this.gravWells.push({ x: e.x, y: e.y, life: 1.6, maxLife: 1.6 });
              this.shockwaves.push({
                x: e.x,
                y: e.y,
                radius: 12,
                maxRadius: 96,
                color: '#A855F7',
                life: 0.28,
                maxLife: 0.28,
              });
            }

            if (
              this.activePerks.has('prism-splitter') &&
              (b.isCounterBolt || (b.piercesLeft ?? 0) > 0) &&
              !b.splitDone
            ) {
              b.splitDone = true;
              const sideAng = -Math.PI / 2 + (this.rand() < 0.5 ? -0.45 : 0.45);
              this.bullets.push({
                x: b.x,
                y: b.y,
                vx: Math.cos(sideAng) * 580,
                vy: Math.sin(sideAng) * 580,
                fromPlayer: true,
                isMiniSplit: true,
                splitDone: true,
                color: '#EC4899',
                w: 4,
                h: 9,
                dmg: 0.45,
                life: 0.55,
              });
            }

            // Tesla Coils Rogue Perk: arc lightning every 3rd hit
            if (this.activePerks.has('chain-arc')) {
              this.chainArcHitCounter = (this.chainArcHitCounter + 1) % 3;
              if (this.chainArcHitCounter === 0) {
                let bestIdx = -1;
                let bestDist = 145;
                for (let m = this.enemies.length - 1; m >= 0; m--) {
                  if (m === j || this.enemies[m].cloaked) continue;
                  const d = Math.hypot(this.enemies[m].x - e.x, this.enemies[m].y - e.y);
                  if (d < bestDist) {
                    bestDist = d;
                    bestIdx = m;
                  }
                }
                if (bestIdx >= 0) {
                  const target = this.enemies[bestIdx];
                  target.hp -= 0.65;
                  target.flash = 0.06;
                  this.lightningArcs.push({
                    x1: e.x,
                    y1: e.y,
                    x2: target.x,
                    y2: target.y,
                    color: '#FACC15',
                    life: 0.12,
                    maxLife: 0.12,
                  });
                  if (target.hp <= 0) {
                    this.killEnemy(bestIdx, true);
                    if (bestIdx < j) j -= 1;
                  }
                }
              }
            }

            if (e.hp <= 0) {
              const curEnemyIdx = this.enemies.indexOf(e);
              if (curEnemyIdx !== -1) this.killEnemy(curEnemyIdx, true);
            } else {
              soundEngine.playEnemyHit();
            }

            if ((b.piercesLeft ?? 0) > 0) {
              b.piercesLeft = (b.piercesLeft ?? 1) - 1;
              b.piercedTargets?.add(e);
              b.dmg *= 0.65;
              consumed = false;
            }
            break;
          }
        }
        if (hit && consumed) removeCurrentBullet();
      } else if (this.dyingTimer <= 0) {
        // Subtle luminous wake motes on special/high-speed enemy shots
        if (
          !frozen &&
          insideX &&
          insideY &&
          (b.kind === 'homing' ||
            b.kind === 'cryo' ||
            b.kind === 'mortar' ||
            b.kind === 'boomerang' ||
            b.kind === 'ricochet' ||
            Math.hypot(b.vx, b.vy) > 220) &&
          Math.random() < 0.32
        ) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 2,
            y: b.y + (Math.random() - 0.5) * 2,
            vx: -b.vx * 0.08 + (Math.random() - 0.5) * 18,
            vy: -b.vy * 0.08 + (Math.random() - 0.5) * 18,
            color: b.color,
            size: 2.2,
            life: 0.13,
            maxLife: 0.13,
            shape: 'diamond',
            glow: true,
            shrink: true,
            drag: 4,
          });
        }

        const distToPlayer = Math.hypot(b.x - this.px, b.y - this.py);
        if (this.dashTimer > 0 && distToPlayer < 32) {
          removeCurrentBullet();
          this.triggerBulletParry(b);
        } else if (distToPlayer < 5.5) {
          removeCurrentBullet();
          this.hitPlayer();
        } else if (!b.grazed) {
          const grazeRadius = this.activePerks.has('graze-magnet') ? 44 : 30;
          if (distToPlayer < grazeRadius) {
            b.grazed = true;
            this.grazeCount += 1;
            this.chronoSlowTimer = Math.max(this.chronoSlowTimer, 0.12);
            const prevNova = this.novaCharge;
            const prevParry = this.parryCharge;
            const isInvader = this.skinId === 'INVADER-78';
            this.novaCharge = Math.min(100, this.novaCharge + (isInvader ? 13 : 9));
            this.parryCharge = Math.min(100, this.parryCharge + (distToPlayer < 16 ? 18 : 12));
            this.score += Math.round(15 * this.combo * this.getScoreMult());
            const grazeCr = Math.round(
              ((this.mode === 'glass-cannon' ? 2 : 1) + (isInvader ? 1 : 0)) *
                (this.frenzyTimer > 0 ? 3 : 1)
            );
            this.credits += grazeCr;
            this.runCreditsEarned += grazeCr;
            this.comboTimer = Math.max(this.comboTimer, 2.2);
            if (this.activePerks.has('graze-overcharge')) {
              this.grazeOverchargeCounter += 1;
              if (this.grazeOverchargeCounter >= 6) {
                this.grazeOverchargeCounter = 0;
                this.dashCharge = Math.min(1, this.dashCharge + 0.12);
                this.shockwaves.push({
                  x: this.px,
                  y: this.py,
                  radius: 10,
                  maxRadius: 55,
                  color: '#60A5FA',
                  life: 0.2,
                  maxLife: 0.2,
                });
                for (let ej = this.enemies.length - 1; ej >= 0; ej--) {
                  const fo = this.enemies[ej];
                  if (!fo.cloaked && Math.hypot(fo.x - this.px, fo.y - this.py) <= 55 + fo.radius) {
                    fo.hp -= 0.6;
                    fo.flash = 0.06;
                    if (fo.hp <= 0) this.killEnemy(ej, true);
                  }
                }
              }
            }
            if (this.activePerks.has('time-dilation') && this.chronoGrazeCd <= 0) {
              this.chronoGrazeCd = 3.0;
              this.chronoSlowTimer = 1.5;
              this.shockwaves.push({
                x: this.px,
                y: this.py,
                radius: 14,
                maxRadius: 90,
                color: '#818CF8',
                life: 0.26,
                maxLife: 0.26,
              });
              this.addPopup(this.px, this.py - 30, 'CHRONO GRAZE!', '#818CF8');
            }
            if (this.skinId === 'EPOCH JET' && this.epochTimeCd <= 0) {
              this.epochTimeTimer = 3.0;
              this.epochTimeCd = 6.5;
              this.shockwaves.push({
                x: this.px,
                y: this.py,
                radius: 14,
                maxRadius: 165,
                color: '#10B981',
                life: 0.32,
                maxLife: 0.32,
              });
              this.addPopup(this.px, this.py - 30, 'TIME GATE! 40% SLOW', '#10B981');
            }
            const gx = (this.px + b.x) * 0.5;
            const gy = (this.py + b.y) * 0.5;
            for (let gp = 0; gp < 4; gp++) {
              const ga = Math.random() * Math.PI * 2;
              const gs = 60 + Math.random() * 85;
              this.particles.push({
                x: gx,
                y: gy,
                vx: Math.cos(ga) * gs,
                vy: Math.sin(ga) * gs,
                color: '#38E8FF',
                size: 2.8,
                life: 0.2,
                maxLife: 0.2,
                shape: gp === 0 ? 'plus' : 'spark',
                drag: 6,
                glow: true,
                hotCore: true,
                shrink: true,
              });
            }
            soundEngine.tone(980, 1460, 0.04, 'triangle', 0.025);
            if (prevParry < 50 && this.parryCharge >= 50) {
              this.addPopup(this.px, this.py - 34, 'PARRY ARMED [SHIFT]', '#FACC15');
            } else if (prevNova < 100 && this.novaCharge >= 100) {
              const novaCol = this.getActiveSkinFx().nova.primary;
              this.addPopup(this.px, this.py - 28, 'NOVA READY [Q]', novaCol);
              soundEngine.playWaveStart();
            } else if (this.grazePopupCd <= 0) {
              this.grazePopupCd = 0.45;
              this.addPopup(this.px, this.py - 22, `GRAZE +${grazeCr}CR`, '#38E8FF');
            }
          }
        }
      }
    }
  }

  private killEnemy(idx: number, rewardPlayer: boolean) {
    const e = this.enemies[idx];
    if (!e) return;
    this.enemies.splice(idx, 1);
    const isBoss = e.kind === 'boss';

    if (isBoss) {
      soundEngine.playEnemyKill(4);
      const bossAccent = e.bossSpec?.threatColor ?? '#FACC15';
      this.burst(e.x, e.y, bossAccent, 20);
      for (const c of this.outerCompanions) {
        this.emitOuterBurst(c.x, c.y, '#FACC15', 14);
      }
      // Dissolve all active enemy bullets into harmless sparks
      for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
        const eb = this.bullets[bi];
        if (!eb.fromPlayer) {
          this.burst(eb.x, eb.y, bossAccent, 2);
          this.bullets.splice(bi, 1);
        }
      }
      this.outerCompanions = [];
      this.outerBeams = [];
      this.bossHazards = [];
      this.arenaLasers = [];
      for (let ti = this.bossTurrets.length - 1; ti >= 0; ti--) {
        this.severBossPart(ti, e, false);
      }
      this.bossTurrets = [];
      this.bossTurretTotal = 0;
      this.bossStaggerTimer = 0;
      this.chilledTimer = 0;
      this.frameStress = 1.0;
      this.emitEdgeRipple('top', 0.5, bossAccent);
      this.emitEdgeRipple('bottom', 0.5, bossAccent);
      if (this.shakeEnabled) this.shakeTime = 0.25;
      this.pendingPerkAfterBoss = true;
      const deathProf = getBossDeathProfile(e.bossSpec?.signature);
      this.bossKillCinematic = {
        boss: { ...e, flash: 0.14 },
        timer: deathProf.duration,
        maxTimer: deathProf.duration,
        explosionWindow: deathProf.explosionWindow,
        preBurstInterval: deathProf.preBurstInterval,
        detonationShake: deathProf.detonationShake,
        deathTitle: deathProf.title,
        hitstop: 0.14,
        burstCd: 0.04,
        exploded: false,
      };
    } else {
      soundEngine.playEnemyKill(e.variant?.tier ?? 1);
      this.burst(e.x, e.y, e.variant?.bulletColor ?? '#FB923C', 12);
      if (e.x < 65) this.emitEdgeRipple('left', e.y / ARENA_HEIGHT, e.variant?.bulletColor ?? '#38E8FF');
      else if (e.x > ARENA_WIDTH - 65)
        this.emitEdgeRipple('right', e.y / ARENA_HEIGHT, e.variant?.bulletColor ?? '#38E8FF');
    }

    // Splitter ability spawns 2 mini shards (does not count toward waveKills)
    if (rewardPlayer && e.kind === 'variant' && e.variant?.ability === 'splitter') {
      soundEngine.playEnemyAbility('split');
      this.spawnMiniShard(e.x - 10, e.y, e.variant.bulletColor, -1);
      this.spawnMiniShard(e.x + 10, e.y, e.variant.bulletColor, 1);
    }

    if (e.kind !== 'mini') {
      this.waveKills += 1;
    }

    if (rewardPlayer) {
      const prevMasteryTier = this.getCurrentMastery().tier;
      this.runKills += 1;
      if (e.kind === 'variant' && e.variant) {
        this.runEnemyKills[e.variant.id] = (this.runEnemyKills[e.variant.id] ?? 0) + 1;
      }
      if (isBoss) {
        this.runBosses += 1;
        if (e.bossSpec) {
          this.runBossKills[e.bossSpec.id] = (this.runBossKills[e.bossSpec.id] ?? 0) + 1;
        }
        if (this.bossNoHitEligible) {
          this.runNoHitBosses += 1;
          this.addPopup(this.px, this.py - 34, 'HITLESS BOSS!', '#4ADE80');
        }
      }
      if (e.isElite) {
        this.runElites += 1;
      }
      const nextMastery = this.getCurrentMastery();
      if (nextMastery.tier > prevMasteryTier) {
        this.addPopup(this.px, this.py - 40, `${nextMastery.title}!`, nextMastery.color);
        soundEngine.playMedalUnlock();
      }
      this.combo = Math.min(8, this.combo + 1);
      this.comboTimer = this.activePerks.has('combo-battery') ? 5.0 : 3.6;
      if (this.activePerks.has('bloodlust-tempo')) {
        this.adrenalineTimer = 1.6;
      }
      if (this.activePerks.has('shrapnel-burst')) {
        for (const aOff of [-0.55, 0, 0.55]) {
          const sa = -Math.PI / 2 + aOff + (this.rand() - 0.5) * 0.35;
          this.bullets.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(sa) * 440,
            vy: Math.sin(sa) * 440,
            fromPlayer: true,
            isFlak: true,
            color: '#FB7185',
            w: 4,
            h: 6,
            dmg: 0.55,
            life: 0.26,
          });
        }
      }
      const basePts = isBoss
        ? 2500 + this.sector * 350
        : (120 + (e.variant?.tier ?? 1) * 45 + this.sector * 25) * (e.isElite ? 3 : 1);
      this.score += Math.round(
        basePts * this.combo * (1 + nextMastery.scoreBonusPct / 100) * this.getScoreMult()
      );

      // Soul Siphon Rogue Perk: heal +1/2 Heart every 14 kills (disabled in 1-heart Glass Cannon & Frenzy Trial)
      if (this.activePerks.has('vampire-hull') && this.mode !== 'glass-cannon' && this.frenzyTimer <= 0) {
        this.killSiphonCount += 1;
        if (this.killSiphonCount >= 14) {
          this.killSiphonCount = 0;
          if (this.hull < this.maxHull) {
            this.hull = Math.min(this.maxHull, this.hull + 1);
            this.addPopup(this.px, this.py - 24, 'SIPHON +1/2 HEART', '#38E8FF');
            soundEngine.playPickup('repair');
          }
        }
      }

      const roll = this.rand();
      const noHealMode = this.mode === 'glass-cannon' || this.frenzyTimer > 0;
      const dropKind: Pickup['kind'] = noHealMode
        ? roll < 0.16 || e.isElite
          ? 'overdrive'
          : 'credit'
        : isBoss || e.isElite || roll < 0.13
          ? 'repair'
          : roll < 0.24
            ? 'overdrive'
            : 'credit';

      const scavMult = this.activePerks.has('scrap-scavenger') ? 1.2 : 1;
      this.pickups.push({
        x: e.x,
        y: e.y,
        vy: 58,
        kind: dropKind,
        value:
          dropKind === 'repair'
            ? isBoss
              ? 2
              : 1
            : Math.round(
                (isBoss
                  ? 45 + this.sector * 12
                  : e.isElite
                    ? 20 + this.sector * 4
                    : 4 + (e.variant?.tier ?? 1) * 2 + Math.floor(this.sector * 1.2)) * scavMult
              ),
        life: 11,
      });

      if (isBoss || e.isElite) {
        this.pickups.push({
          x: Math.max(40, Math.min(ARENA_WIDTH - 40, e.x + 26)),
          y: e.y + 6,
          vy: 56,
          kind: 'credit',
          value: Math.round((isBoss ? 45 + this.sector * 12 : 18 + this.sector * 3) * scavMult),
          life: 11,
        });
      }

      if (isBoss) {
        this.flushProgress(this.mode === 'boss-practice' ? this.sector : this.sector + 1);
      } else if (this.waveKills >= this.waveTotal) {
        this.flushProgress(this.sector);
      }
    }
  }

  private diffBestiaryMap(
    totalMap: Record<string, number>,
    syncedMap: Record<string, number>
  ): Record<string, number> | undefined {
    const delta: Record<string, number> = {};
    let hasAny = false;
    for (const [id, total] of Object.entries(totalMap)) {
      const prev = syncedMap[id] ?? 0;
      const d = Math.max(0, total - prev);
      if (d > 0) {
        delta[id] = d;
        syncedMap[id] = total;
        hasAny = true;
      }
    }
    return hasAny ? delta : undefined;
  }

  public flushProgress(sectorOverride?: number) {
    const dCoins = Math.max(0, this.runCreditsEarned - this.syncedCredits);
    const dKills = Math.max(0, this.runKills - this.syncedKills);
    const dBosses = Math.max(0, this.runBosses - this.syncedBosses);
    const dElites = Math.max(0, this.runElites - this.syncedElites);
    const dAsteroids = Math.max(0, this.runAsteroids - this.syncedAsteroids);
    const dNoHitBoss = Math.max(0, this.runNoHitBosses - this.syncedNoHitBosses);
    const dCampaigns = Math.max(0, this.runCampaignsCleared - this.syncedCampaignsCleared);

    this.syncedCredits += dCoins;
    this.syncedKills += dKills;
    this.syncedBosses += dBosses;
    this.syncedElites += dElites;
    this.syncedAsteroids += dAsteroids;
    this.syncedNoHitBosses += dNoHitBoss;
    this.syncedCampaignsCleared += dCampaigns;

    this.onProgress?.(sectorOverride ?? this.sector, this.score, dCoins, dKills, dBosses, {
      skinId: this.skinId,
      maxRunGrazes: this.grazeCount,
      noHitBossDelta: dNoHitBoss,
      elitesDelta: dElites,
      asteroidsDelta: dAsteroids,
      campaignClearedDelta: dCampaigns,
      enemySeen: this.diffBestiaryMap(this.runEnemySeen, this.syncedEnemySeen),
      enemyKills: this.diffBestiaryMap(this.runEnemyKills, this.syncedEnemyKills),
      bossSeen: this.diffBestiaryMap(this.runBossSeen, this.syncedBossSeen),
      bossKills: this.diffBestiaryMap(this.runBossKills, this.syncedBossKills),
    });
  }

  private hitPlayer(dmg = 1) {
    if (this.invuln > 0 || this.dyingTimer > 0 || this.gameOver) return;
    this.bossNoHitEligible = false;
    // 1 internal unit = 0.5 Heart damage per hit (heavy boss lasers/dashes/cores deal 2 = 1 full Heart)
    this.hull = Math.max(0, this.hull - Math.max(1, dmg));
    this.combo = 1;
    this.invuln = 0.58 + (this.activePerks.has('kinetic-armor') ? 0.42 : 0);
    if (this.shakeEnabled) this.shakeTime = dmg > 1 ? 0.28 : 0.2;

    if (this.hull <= 0 && this.activePerks.has('phoenix-spark') && !this.phoenixUsed) {
      this.phoenixUsed = true;
      this.hull = 1;
      this.invuln = 1.8;
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 14,
        maxRadius: 190,
        color: '#FB923C',
        life: 0.36,
        maxLife: 0.36,
      });
      for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
        const eb = this.bullets[bi];
        if (!eb.fromPlayer && Math.hypot(eb.x - this.px, eb.y - this.py) <= 210) {
          this.bullets.splice(bi, 1);
        }
      }
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (!e.cloaked && Math.hypot(e.x - this.px, e.y - this.py) <= 185) {
          e.hp -= 4;
          e.flash = 0.1;
          if (e.hp <= 0) this.killEnemy(j, true);
        }
      }
      this.burst(this.px, this.py, '#FB923C', 22);
      this.addPopup(this.px, this.py - 30, 'PHOENIX CORE SAVED!', '#FB923C');
      soundEngine.playDetermination();
      triggerHaptic('nova', this.hapticsEnabled);
      return;
    }

    const fx = this.getActiveSkinFx();
    if (this.hull <= 0) {
      this.dyingTimer = 1.25;
      if (this.shakeEnabled) this.shakeTime = 0.48;
      soundEngine.playPlayerDeath();
      triggerHaptic('death', this.hapticsEnabled);
      this.burst(this.px, this.py, fx.death.colors[0], 18);
      this.burst(this.px, this.py, fx.death.colors[1], 14);
    } else {
      if (this.activePerks.has('kinetic-armor')) {
        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const eb = this.bullets[bi];
          if (!eb.fromPlayer && Math.hypot(eb.x - this.px, eb.y - this.py) <= 65) {
            this.bullets.splice(bi, 1);
          }
        }
      }
      if (this.activePerks.has('emergency-pulse')) {
        this.shockwaves.push({
          x: this.px,
          y: this.py,
          radius: 12,
          maxRadius: 135,
          color: '#818CF8',
          life: 0.28,
          maxLife: 0.28,
        });
        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const eb = this.bullets[bi];
          if (!eb.fromPlayer && Math.hypot(eb.x - this.px, eb.y - this.py) <= 135) {
            this.bullets.splice(bi, 1);
          }
        }
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (!e.cloaked && Math.hypot(e.x - this.px, e.y - this.py) <= 135 + e.radius) {
            e.hp -= 1.5;
            e.flash = 0.09;
            if (e.hp <= 0) this.killEnemy(j, true);
          }
        }
      }
      soundEngine.playPlayerHit();
      triggerHaptic('hit', this.hapticsEnabled);
      this.emitEdgeRipple('bottom', this.px / ARENA_WIDTH, '#EF4444');
      this.burst(this.px, this.py, '#EF4444', 12);
    }
  }

  private updatePickups(dt: number) {
    const isFalcon = this.skinId === 'BLUE FALCON';
    const baseRange = (isFalcon ? 215 : 130) + this.permUpgrades.magnet * 32;
    const magnetRange = this.activePerks.has('graze-magnet') ? baseRange * 1.4 : baseRange;
    const masteryCrBonus = 1 + this.getCurrentMastery().crBonusPct / 100;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      p.y += p.vy * dt;
      if (p.life <= 0 || p.y > ARENA_HEIGHT + 20) {
        this.pickups.splice(i, 1);
        continue;
      }
      const d = Math.hypot(this.px - p.x, this.py - p.y);
      if (d < magnetRange && d > 1) {
        p.x += ((this.px - p.x) / d) * (isFalcon ? 380 : 320) * dt;
        p.y += ((this.py - p.y) / d) * (isFalcon ? 380 : 320) * dt;
      }
      if (d < 22) {
        const modeCrMult = this.getModeCreditMult() * masteryCrBonus;
        if (p.kind === 'repair') {
          if (this.mode !== 'glass-cannon' && this.frenzyTimer <= 0) {
            const healUnits = p.value >= 2 ? 2 : 1;
            this.hull = Math.min(this.maxHull, this.hull + healUnits);
            this.addPopup(
              this.px,
              this.py - 24,
              healUnits >= 2 ? '+1 HEART' : '+1/2 HEART',
              '#38E8FF'
            );
          } else if (this.frenzyTimer > 0) {
            const bonusCr = Math.round(8 * modeCrMult);
            this.credits += bonusCr;
            this.runCreditsEarned += bonusCr;
            this.addPopup(this.px, this.py - 24, `NO HEAL · +${bonusCr}CR`, '#FACC15');
          }
          const gain = Math.round((isFalcon ? 6 : 5) * modeCrMult);
          this.credits += gain;
          this.runCreditsEarned += gain;
          soundEngine.playPickup('repair');
        } else if (p.kind === 'overdrive') {
          this.overdriveTimer = this.activePerks.has('overdrive-extender') ? 6.5 : 4.5;
          soundEngine.playPickup('overdrive');
        } else {
          const baseVal = isFalcon ? p.value * 1.2 : p.value;
          const gain = Math.max(1, Math.round(baseVal * modeCrMult));
          this.credits += gain;
          this.runCreditsEarned += gain;
          if (this.activePerks.has('credit-shield')) {
            this.novaCharge = Math.min(100, this.novaCharge + 2);
            this.parryCharge = Math.min(100, this.parryCharge + 2);
          }
          soundEngine.playPickup('credit');
        }
        if (
          this.activePerks.has('volatile-pickups') &&
          (p.kind === 'repair' || p.kind === 'overdrive')
        ) {
          this.shockwaves.push({
            x: this.px,
            y: this.py,
            radius: 10,
            maxRadius: 95,
            color: '#A3E635',
            life: 0.24,
            maxLife: 0.24,
          });
          for (let j = this.enemies.length - 1; j >= 0; j--) {
            const e = this.enemies[j];
            if (!e.cloaked && Math.hypot(e.x - this.px, e.y - this.py) <= 95 + e.radius) {
              e.hp -= 1.1;
              e.flash = 0.07;
              if (e.hp <= 0) this.killEnemy(j, true);
            }
          }
        }
        // PAC-CHOMP Special Ability (#70): POWER PELLET FRENZY
        if (this.skinId === 'PAC-CHOMP') {
          const prevPac = this.pacFrenzyTimer;
          this.pacFrenzyTimer = 4.0;
          if (prevPac <= 2.4 || p.kind !== 'credit') {
            this.shockwaves.push({
              x: this.px,
              y: this.py,
              radius: 10,
              maxRadius: 48,
              color: '#FFEB3B',
              life: 0.22,
              maxLife: 0.22,
            });
            this.addPopup(this.px, this.py - 32, 'POWER PELLET! 4S', '#FFEB3B');
          }
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private emitMuzzleSparks(x: number, y: number, ang: number, color: string, count: number, speed = 150) {
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.95;
      const a = ang + spread;
      const spd = speed * (0.55 + Math.random() * 0.65);
      const life = 0.12 + Math.random() * 0.1;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: 2.6 + Math.random() * 1.1,
        life,
        maxLife: life,
        shape: 'spark',
        drag: 7.2,
        glow: true,
        hotCore: true,
        shrink: true,
      });
    }
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 260);
    }
  }

  private burst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const isSpark = i % 2 === 0;
      const spd = isSpark ? 75 + Math.random() * 155 : 30 + Math.random() * 105;
      const life = isSpark ? 0.18 + Math.random() * 0.22 : 0.22 + Math.random() * 0.28;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: isSpark ? 3 : i % 3 === 0 ? 4 : 3.2,
        life,
        maxLife: life,
        shape: isSpark ? 'spark' : i % 3 === 0 ? 'diamond' : 'shard',
        drag: isSpark ? 5.5 : 3.2,
        glow: isSpark || i % 3 === 0,
        hotCore: isSpark,
        shrink: true,
      });
    }
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 260);
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.drag) {
        const d = Math.max(0, 1 - p.drag * dt);
        p.vx *= d;
        p.vy *= d;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.severedParts.length - 1; i >= 0; i--) {
      const d = this.severedParts[i];
      d.vy += 120 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vRot * dt;
      d.life -= dt;
      if (Math.random() < 0.45 && this.particles.length < 250) {
        this.particles.push({
          x: d.x,
          y: d.y,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 24,
          color: Math.random() < 0.5 ? '#F97316' : '#64748B',
          size: 2.4,
          life: 0.22,
          maxLife: 0.22,
          shape: 'spark',
          shrink: true,
        });
      }
      if (d.life <= 0) this.severedParts.splice(i, 1);
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    const scale = ctx.canvas.width > 0 ? ctx.canvas.width / ARENA_WIDTH : 1;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (this.shakeEnabled && this.shakeTime > 0) {
      const mag = 5 * (this.shakeTime / 0.2);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const biome = this.getCurrentBiome();
    const nowRenderSec = performance.now() / 1000;
    const activeBossEnemy = this.enemies.find((e) => e.kind === 'boss');
    const activeBossSpec = activeBossEnemy?.bossSpec ?? this.bossIntroSpec ?? null;
    const lairSpec = this.activeLairBossSpec ?? activeBossSpec;
    const lairBlend = lairSpec ? this.bossLairBlend : 0;
    const bossEnraged = Boolean(
      activeBossEnemy && activeBossEnemy.hp < activeBossEnemy.maxHp * 0.5
    );
    const parallaxX = (ARENA_WIDTH * 0.5 - this.px) * 0.1;

    if (!lairSpec || lairBlend < 0.995) {
      renderDynamicBiomeBackdrop(ctx, biome, {
        nowSec: nowRenderSec,
        sector: this.sector,
        px: this.px,
        py: this.py,
        vx: this.pvx,
        vy: this.pvy,
        frameStress: this.frameStress,
        frenzy: this.frenzyTimer,
        overdrive: this.overdriveTimer,
        scroll: this.terrainScroll,
        pHorizZ: this.pHorizZ,
      });
    }

    if (lairSpec && lairBlend > 0.005) {
      const lairOpts = {
        nowSec: nowRenderSec,
        px: this.px,
        py: this.py,
        vx: this.pvx,
        vy: this.pvy,
        frameStress: this.frameStress,
        enraged: bossEnraged,
        scroll: this.terrainScroll,
      };
      if (lairBlend >= 0.995 || typeof document === 'undefined') {
        renderBossLairBackdrop(ctx, lairSpec, lairOpts);
      } else {
        if (!this.lairBlendCanvas) {
          this.lairBlendCanvas = document.createElement('canvas');
          this.lairBlendCanvas.width = ARENA_WIDTH;
          this.lairBlendCanvas.height = ARENA_HEIGHT;
        }
        const lCtx = this.lairBlendCanvas.getContext('2d');
        if (lCtx) {
          lCtx.setTransform(1, 0, 0, 1, 0, 0);
          lCtx.clearRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
          renderBossLairBackdrop(lCtx, lairSpec, lairOpts);
          ctx.save();
          ctx.globalAlpha = lairBlend;
          ctx.drawImage(this.lairBlendCanvas, 0, 0, ARENA_WIDTH, ARENA_HEIGHT);
          ctx.restore();
        }
      }
    }

    if (this.biomeTransitionTimer > 0) {
      const prog = 1 - this.biomeTransitionTimer / 2.2;
      const rippleRad = prog * 750;
      ctx.save();
      ctx.strokeStyle = biome.borderColor;
      ctx.lineWidth = Math.max(1, 5 * (1 - prog));
      ctx.globalAlpha = Math.max(0, 0.75 * (1 - prog));
      ctx.beginPath();
      ctx.arc(ARENA_WIDTH * 0.5, ARENA_HEIGHT * 0.5, rippleRad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Deep-space sculpted craters / faceted terrain shards drifting in perspective
    const craterStroke =
      lairSpec && lairBlend > 0.01
        ? lerpCssColor(biome.craterStroke, `${lairSpec.lairAccent}66`, lairBlend)
        : biome.craterStroke;
    for (let ci = 0; ci < this.craters.length; ci++) {
      const cr = this.craters[ci];
      const pScale = 0.72 + (Math.max(0, Math.min(ARENA_HEIGHT, cr.y)) / ARENA_HEIGHT) * 0.45;
      const rx = cr.sz * pScale * 0.5;
      const ry = cr.sz * 0.68 * pScale * 0.5;
      const cx = cr.baseX + parallaxX * (0.35 + pScale * 0.25);
      ctx.save();
      ctx.beginPath();
      const sides = lairSpec && lairBlend > 0.4
        ? 5 + (lairSpec.index % 3)
        : biome.id === 'crystal-asteroid-belt'
          ? 4
          : biome.id === 'neon-cyber-grid'
            ? 6
            : 7;
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2 + ci * 0.35;
        const jitter = s % 2 === 0 ? 1 : 0.78;
        const vx = cx + Math.cos(a) * rx * jitter;
        const vy = cr.y + Math.sin(a) * ry * jitter;
        if (s === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fillStyle = biome.craterFill;
      ctx.fill();
      ctx.strokeStyle = craterStroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // Volumetric Atmospheric Cloud Depth Layers (cached radial haze sprites, zero per-frame allocations)
    ctx.save();
    for (const cl of this.clouds) {
      const cloudTint =
        lairSpec && lairBlend > 0.01
          ? lerpCssColor(cl.color, `${lairSpec.lairAccent}33`, lairBlend)
          : cl.color;
      ctx.globalAlpha = cl.alpha;
      const cloudSprite = getCachedRadialGlow(cloudTint);
      if (cloudSprite) {
        ctx.drawImage(cloudSprite, cl.x - cl.radius, cl.y - cl.radius, cl.radius * 2, cl.radius * 2);
      } else {
        ctx.fillStyle = cloudTint;
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3-layer parallax starfield tinted by current biome or gradually shifting boss lair
    const useLairTint = Boolean(lairSpec && lairBlend > 0.01);
    for (let si = 0; si < this.stars.length; si++) {
      const s = this.stars[si];
      ctx.globalAlpha = s.alpha;
      const biomeStarCol =
        s.layer === 3
          ? biome.starPrimary
          : si % 2 === 0
            ? biome.starSecondary
            : s.color;
      ctx.fillStyle = useLairTint && lairSpec
        ? si % 3 === 0
          ? lerpHexColor(biomeStarCol, lairSpec.lairAccent, lairBlend)
          : lerpHexColor(biomeStarCol, biome.starSecondary, lairBlend)
        : biomeStarCol;
      if (s.layer === 3) {
        // Distant pinpoint star diamond gleam
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 2.2);
        ctx.lineTo(s.x + 1.6, s.y);
        ctx.lineTo(s.x, s.y + 2.2);
        ctx.lineTo(s.x - 1.6, s.y);
        ctx.closePath();
        ctx.fill();
      } else {
        const sz = Math.max(1.5, s.size * 1.1);
        ctx.fillRect(s.x - sz * 0.5, s.y - sz * 0.5, sz, sz);
      }
    }
    ctx.restore();

    // Dynamic Frenzy / Combat-Stress Corner Chevron Brackets (never plain strokeRect!)
    if (this.frenzyTimer > 0 || this.frameStress > 0.45) {
      ctx.save();
      const warnCol =
        this.frenzyTimer > 0
          ? Math.floor(nowRenderSec * 12) % 2 === 0
            ? '#FACC15'
            : '#EC4899'
          : activeBossSpec?.threatColor ?? '#F43F5E';
      ctx.strokeStyle = warnCol;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = this.frenzyTimer > 0 ? 0.62 : Math.min(0.45, this.frameStress * 0.48);
      const inset = 7;
      const arm = 26;
      const bracketCorners: ReadonlyArray<[number, number, number, number]> = [
        [inset, inset, 1, 1],
        [ARENA_WIDTH - inset, inset, -1, 1],
        [inset, ARENA_HEIGHT - inset, 1, -1],
        [ARENA_WIDTH - inset, ARENA_HEIGHT - inset, -1, -1],
      ];
      for (const [bx, by, sx, sy] of bracketCorners) {
        ctx.beginPath();
        ctx.moveTo(bx + sx * arm, by);
        ctx.lineTo(bx + sx * 6, by);
        ctx.lineTo(bx, by + sy * 6);
        ctx.lineTo(bx, by + sy * arm);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Risk-Reward Anomaly Gate Wormhole Portal
    if (this.anomalyGate) {
      const g = this.anomalyGate;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.pulse);
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, g.radius + 5, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.rotate(-g.pulse * 2.1);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, g.radius - 2, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.fillStyle = 'rgba(236, 72, 153, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, g.radius - 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, -4.5);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(0, 4.5);
      ctx.lineTo(-4.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FACC15';
      ctx.fillText('ANOMALY GATE · 3X CR', Math.round(g.x), Math.round(g.y - g.radius - 10));
      ctx.restore();
    }

    // Shockwave Rings (Barrel Roll Pulse / Determination)
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Pickups (Iconic Cyan Pixel Heart for heart drops)
    const pickupNow = performance.now() / 1000;
    for (const p of this.pickups) {
      if (p.kind === 'repair') {
        const fullHeart = p.value >= 2;
        const unit = fullHeart ? 2 : 1.65;
        const pulse = 1 + Math.sin(pickupNow * 8 + p.x) * 0.08;
        const pw = unit * pulse;
        const ox = p.x - (CYAN_HEART_MATRIX[0].length * pw) / 2;
        const oy = p.y - (CYAN_HEART_MATRIX.length * pw) / 2;
        for (let r = 0; r < CYAN_HEART_MATRIX.length; r++) {
          for (let c = 0; c < CYAN_HEART_MATRIX[r].length; c++) {
            if (CYAN_HEART_MATRIX[r][c] === '0') continue;
            ctx.fillStyle = r === 1 && c === 2 ? '#FFFFFF' : '#38E8FF';
            ctx.fillRect(
              Math.round(ox + c * pw),
              Math.round(oy + r * pw),
              Math.ceil(pw),
              Math.ceil(pw)
            );
          }
        }
      } else {
        const col = p.kind === 'overdrive' ? '#38E8FF' : '#FACC15';
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(pickupNow * (p.kind === 'overdrive' ? 3.5 : 2.2) + p.x * 0.05);
        if (p.kind === 'overdrive') {
          // 4-point star crystal
          ctx.fillStyle = col;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const rad = i % 2 === 0 ? 7.5 : 3.2;
            const ang = (i * Math.PI) / 4;
            const vx = Math.cos(ang) * rad;
            const vy = Math.sin(ang) * rad;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Faceted hexagon credit gem
          ctx.fillStyle = col;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3;
            const vx = Math.cos(ang) * 6;
            const vy = Math.sin(ang) * 5.2;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(0, -2.5);
          ctx.lineTo(2.5, 0);
          ctx.lineTo(0, 2.5);
          ctx.lineTo(-2.5, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    const skin = this.getActiveSkin();
    const fx = this.getActiveSkinFx();
    const nowSec = performance.now() / 1000;

    // Skin-tinted Phase-Dash rounded afterimages
    for (let gi = 0; gi < this.dashGhosts.length; gi++) {
      const g = this.dashGhosts[gi];
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);
      ctx.globalAlpha = Math.max(0, (g.life / g.maxLife) * 0.48);
      ctx.fillStyle = fx.dash.rainbow
        ? RAINBOW_FLAME_COLORS[(gi + Math.floor(nowSec * 18)) % RAINBOW_FLAME_COLORS.length]
        : gi % 2 === 0
          ? fx.dash.primary
          : fx.dash.secondary;
      ctx.beginPath();
      ctx.roundRect(-15, -14, 30, 28, 4);
      ctx.fill();
      ctx.restore();
    }

    // Boss Floor & Mid-Arena Hazards (Artillery Zones, Acid Pools, Lava Geysers, Black Holes, Pylons, Egg Sacs, Turrets, Crystals)
    for (const h of this.bossHazards) {
      ctx.save();
      if (h.kind === 'artillery-zone') {
        const blink = Math.floor(nowSec * 18) % 2 === 0;
        ctx.strokeStyle = h.telegraph > 0 ? (blink ? '#F97316' : '#FEF08A') : '#EF4444';
        ctx.lineWidth = h.telegraph > 0 ? 2 : 3;
        ctx.globalAlpha = h.telegraph > 0 ? 0.65 : 0.9;
        ctx.setLineDash(h.telegraph > 0 ? [5, 5] : []);
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.stroke();
        if (h.telegraph > 0) {
          const fillRatio = 1 - h.telegraph / h.maxTelegraph;
          ctx.globalAlpha = 0.2;
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius * fillRatio, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = '#EF4444';
          ctx.fill();
        }
      } else if (h.kind === 'acid-pool') {
        ctx.globalAlpha = Math.min(0.45, h.life * 0.35);
        ctx.fillStyle = h.telegraph > 0 ? '#166534' : '#4ADE80';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = '#A3E635';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (h.kind === 'lava-geyser') {
        const baseW = h.radius * 0.85;
        const topW = h.radius * 0.42;
        if (h.telegraph > 0) {
          ctx.fillStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#FB923C' : '#FACC15';
          ctx.globalAlpha = 0.32;
          ctx.beginPath();
          ctx.moveTo(h.x - baseW, ARENA_HEIGHT);
          ctx.lineTo(h.x - topW, ARENA_HEIGHT - 235);
          ctx.lineTo(h.x + topW, ARENA_HEIGHT - 235);
          ctx.lineTo(h.x + baseW, ARENA_HEIGHT);
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.moveTo(h.x - baseW, ARENA_HEIGHT);
          ctx.lineTo(h.x, ARENA_HEIGHT - 16);
          ctx.lineTo(h.x + baseW, ARENA_HEIGHT);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = '#F97316';
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.moveTo(h.x - baseW, ARENA_HEIGHT);
          ctx.lineTo(h.x - topW * 1.15, ARENA_HEIGHT - 220);
          ctx.lineTo(h.x, ARENA_HEIGHT - 242);
          ctx.lineTo(h.x + topW * 1.15, ARENA_HEIGHT - 220);
          ctx.lineTo(h.x + baseW, ARENA_HEIGHT);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.moveTo(h.x - topW, ARENA_HEIGHT);
          ctx.lineTo(h.x - 3, ARENA_HEIGHT - 228);
          ctx.lineTo(h.x + 3, ARENA_HEIGHT - 228);
          ctx.lineTo(h.x + topW, ARENA_HEIGHT);
          ctx.closePath();
          ctx.fill();
        }
      } else if (h.kind === 'black-hole') {
        ctx.strokeStyle = '#818CF8';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius + 18 + Math.sin(nowSec * 6) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (h.kind === 'polarity-well') {
        const isWhite = (h.polarity ?? 1) > 0;
        const ringR = h.radius + 16 + (isWhite ? (nowSec * 22) % 14 : 14 - ((nowSec * 22) % 14));
        ctx.strokeStyle = isWhite ? '#38E8FF' : '#C084FC';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(h.x, h.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isWhite ? '#E0F2FE' : '#09021A';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isWhite ? '#FFFFFF' : '#EC4899';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = isWhite ? '#38E8FF' : '#C084FC';
        ctx.beginPath();
        ctx.arc(h.x, h.y, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Distinct sculpted shootable constructs (never plain squares!)
        const col = h.flash > 0 ? '#FFFFFF' : h.color;
        ctx.save();
        ctx.translate(Math.round(h.x), Math.round(h.y));
        if (h.kind === 'frost-crystal') {
          ctx.rotate(nowSec * 0.9);
          ctx.fillStyle = col;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const rad = i % 2 === 0 ? 15 : 7;
            const ang = (i * Math.PI) / 3;
            const vx = Math.cos(ang) * rad;
            const vy = Math.sin(ang) * rad;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.globalAlpha = 0.16;
          ctx.strokeStyle = '#67E8F9';
          ctx.beginPath();
          ctx.arc(0, 0, 105, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else if (h.kind === 'pylon-node') {
          ctx.fillStyle = '#0B1220';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + Math.PI / 6;
            const vx = Math.cos(ang) * 13;
            const vy = Math.sin(ang) * 13;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(0, -7);
          ctx.lineTo(6, 0);
          ctx.lineTo(0, 7);
          ctx.lineTo(-6, 0);
          ctx.closePath();
          ctx.fill();
        } else if (h.kind === 'egg-sac') {
          const pulse = 1 + Math.sin(nowSec * 7 + h.x) * 0.08;
          ctx.scale(pulse, pulse);
          ctx.fillStyle = col;
          ctx.strokeStyle = '#ECFCCB';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#14532D';
          ctx.beginPath();
          ctx.ellipse(0, 2, 5, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (h.kind === 'mirror-pillar') {
          ctx.fillStyle = h.flash > 0 ? '#FFFFFF' : '#082F49';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(13, -4);
          ctx.lineTo(10, 14);
          ctx.lineTo(0, 19);
          ctx.lineTo(-10, 14);
          ctx.lineTo(-13, -4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#F472B6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-6, -8);
          ctx.lineTo(6, 6);
          ctx.moveTo(-6, 5);
          ctx.lineTo(6, -9);
          ctx.stroke();
        } else if (h.kind === 'shield-tether') {
          const bossAnchor = this.enemies.find((e) => e.kind === 'boss' && e.bossSpec?.signature === 'reactor-overmind');
          if (bossAnchor && h.telegraph <= 0) {
            ctx.restore();
            ctx.save();
            ctx.strokeStyle = Math.floor(nowSec * 14) % 2 === 0 ? '#EF4444' : '#FACC15';
            ctx.lineWidth = 2.2;
            ctx.globalAlpha = 0.72;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(h.x, h.y);
            ctx.lineTo(bossAnchor.x, bossAnchor.y);
            ctx.stroke();
            ctx.restore();
            ctx.save();
            ctx.translate(Math.round(h.x), Math.round(h.y));
          }
          ctx.fillStyle = '#2A0808';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const vx = Math.cos(ang) * 14;
            const vy = Math.sin(ang) * 14;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.rotate(nowSec * 2.4);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(-5, -5, 10, 10);
        } else if (h.kind === 'obelisk-gate') {
          ctx.fillStyle = h.flash > 0 ? '#FFFFFF' : '#78350F';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -21);
          ctx.lineTo(12, -9);
          ctx.lineTo(15, 17);
          ctx.lineTo(-15, 17);
          ctx.lineTo(-12, -9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38E8FF';
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(5, 0);
          ctx.lineTo(0, 9);
          ctx.lineTo(-5, 0);
          ctx.closePath();
          ctx.fill();
        } else if (h.kind === 'corrupt-tile' || h.kind === 'pressure-wall') {
          const hw = (h.w ?? 76) * 0.5;
          const hh = (h.h ?? 76) * 0.5;
          ctx.fillStyle = h.telegraph > 0 ? 'rgba(16, 185, 129, 0.14)' : h.kind === 'pressure-wall' ? 'rgba(14, 165, 233, 0.3)' : 'rgba(244, 63, 94, 0.28)';
          ctx.strokeStyle = col;
          ctx.lineWidth = h.telegraph > 0 ? 1.8 : 2.5;
          if (h.telegraph > 0) ctx.setLineDash([6, 4]);
          ctx.fillRect(-hw, -hh, hw * 2, hh * 2);
          ctx.strokeRect(-hw, -hh, hw * 2, hh * 2);
          ctx.setLineDash([]);
        } else if (h.kind === 'wormhole-portal') {
          ctx.rotate((h.polarity === 0 ? 1 : -1) * nowSec * 2.4);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          for (let r = 8; r <= h.radius; r += 6) {
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 1.45);
            ctx.stroke();
          }
          ctx.fillStyle = '#090D16';
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
        } else if (h.kind === 'bastion-wall') {
          ctx.fillStyle = h.flash > 0 ? '#FFFFFF' : '#334155';
          ctx.strokeStyle = '#F97316';
          ctx.lineWidth = 2.2;
          ctx.fillRect(-24, -9, 48, 18);
          ctx.strokeRect(-24, -9, 48, 18);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(-16, -3, 32, 6);
        } else if (h.kind === 'mirage-decoy' || h.kind === 'gemini-avatar') {
          ctx.globalAlpha = h.kind === 'mirage-decoy' ? 0.55 + Math.sin(nowSec * 14) * 0.2 : 0.88;
          ctx.fillStyle = h.flash > 0 ? '#FFFFFF' : col;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(18, 0);
          ctx.lineTo(10, 16);
          ctx.lineTo(-10, 16);
          ctx.lineTo(-18, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (h.kind === 'web-node') {
          const partner = this.bossHazards.find((o) => o !== h && o.kind === 'web-node' && o.pairId === h.pairId);
          if (partner && h.id < partner.id) {
            ctx.restore();
            ctx.save();
            ctx.strokeStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#E879F9' : '#22D3EE';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(h.x, h.y);
            ctx.lineTo(partner.x, partner.y);
            ctx.stroke();
            ctx.restore();
            ctx.save();
            ctx.translate(Math.round(h.x), Math.round(h.y));
          }
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (h.kind === 'time-bomb') {
          ctx.strokeStyle = '#A855F7';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#FDE047';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(-nowSec * 8) * 12, Math.sin(-nowSec * 8) * 12);
          ctx.stroke();
        } else if (h.kind === 'lightning-rod' || h.kind === 'crystal-resonator' || h.kind === 'forge-satellite' || h.kind === 'ice-fissure' || h.kind === 'bio-cocoon' || h.kind === 'ember-feather' || h.kind === 'orbital-rock') {
          ctx.rotate(nowSec * 1.6);
          ctx.fillStyle = h.flash > 0 ? '#FFFFFF' : col;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let s = 0; s < 6; s++) {
            const ang = (s * Math.PI) / 3;
            const r = s % 2 === 0 ? h.radius : h.radius * 0.56;
            const vx = Math.cos(ang) * r;
            const vy = Math.sin(ang) * r;
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // anvil-turret: sculpted octagonal forge node + twin barrels aimed toward player
          ctx.fillStyle = '#18181B';
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4 + Math.PI / 8;
            const vx = Math.cos(ang) * 13;
            const vy = Math.sin(ang) * 13;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          const aim = Math.atan2(this.py - h.y, this.px - h.x);
          ctx.rotate(aim);
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.moveTo(15, -3);
          ctx.lineTo(4, -5);
          ctx.lineTo(4, 5);
          ctx.lineTo(15, 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        if (h.maxHp > 0 && h.hp < h.maxHp) {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(Math.round(h.x - 12), Math.round(h.y - 19), 24, 3);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(Math.round(h.x - 12), Math.round(h.y - 19), Math.max(2, Math.round((h.hp / h.maxHp) * 24)), 3);
        }
      }
      ctx.restore();
    }

    // Drifting Sector Asteroids
    for (const ast of this.asteroids) {
      ctx.save();
      ctx.translate(Math.round(ast.x), Math.round(ast.y));
      ctx.rotate(ast.rot);
      ctx.fillStyle = ast.flash > 0 ? '#FFFFFF' : '#475569';
      ctx.strokeStyle = ast.flash > 0 ? '#FFFFFF' : '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ast.cracks.forEach((a, idx) => {
        const rad = ast.radius * (idx % 2 === 0 ? 1.0 : 0.78);
        const vx = Math.cos(a) * rad;
        const vy = Math.sin(a) * rad;
        if (idx === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(-2, -1, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4th-Wall Cross-Border Beams & Telegraphs inside the square playfield
    renderInnerFourthWallBeams(ctx, this.outerBeams, nowSec);

    // Arena Boss Lasers (Solar Cross, Prism Beams, Glitch Columns, Pylon Fences, Paradox Cages, Soul Fractures)
    for (const l of this.arenaLasers) {
      ctx.save();
      if (l.telegraphTimer > 0) {
        ctx.strokeStyle = Math.floor(l.telegraphTimer * 22) % 2 === 0 ? l.color : '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = l.color;
        ctx.lineWidth = l.width;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, l.width * 0.38);
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Telegraphed enemy & Reaper dash beams
    for (const e of this.enemies) {
      if (e.telegraphTimer > 0) {
        ctx.save();
        ctx.strokeStyle = Math.floor(e.telegraphTimer * 24) % 2 === 0 ? '#EF4444' : '#FCA5A5';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y + 12);
        ctx.lineTo(e.x, ARENA_HEIGHT);
        ctx.stroke();
        ctx.restore();
      }
      if (e.kind === 'boss' && e.dashState === 'telegraph' && typeof e.dashTargetX === 'number' && typeof e.dashTargetY === 'number') {
        ctx.save();
        ctx.strokeStyle = Math.floor(nowSec * 24) % 2 === 0 ? '#F43F5E' : '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.dashTargetX, e.dashTargetY);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Projectiles
    for (const b of this.bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.kind === 'rainbow-trail') {
        ctx.rotate(nowSec * 6 + b.x * 0.05);
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(6, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(3, 0);
        ctx.lineTo(0, 3);
        ctx.lineTo(-3, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        continue;
      }
      if (!b.fromPlayer && typeof b.freezeTimer === 'number' && b.freezeTimer > 0 && (b.freezeDelay ?? 0) <= 0) {
        ctx.strokeStyle = '#38E8FF';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (b.fromPlayer) {
        ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
        const bw = b.w || 4;
        const bh = b.h || 13;
        const hw = bw * 0.65;
        const hh = bh * 0.55;
        // Tapered aerospace energy lance
        ctx.save();
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, -hh - 3);
        ctx.lineTo(hw + 2, 0);
        ctx.lineTo(0, hh + 5);
        ctx.lineTo(-hw - 2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, -hh);
        ctx.lineTo(hw, hh * 0.35);
        ctx.lineTo(0, hh);
        ctx.lineTo(-hw, hh * 0.35);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, -hh * 0.72);
        ctx.lineTo(hw * 0.42, hh * 0.25);
        ctx.lineTo(0, hh * 0.62);
        ctx.lineTo(-hw * 0.42, hh * 0.25);
        ctx.closePath();
        ctx.fill();
      } else {
        this.renderEnemyBullet(ctx, b, nowSec);
      }
      ctx.restore();
    }

    // Complex Animated Enemies & Bosses (with ground shadows, custom skin thrusters, 16-bit shading & skin auras)
    for (const e of this.enemies) {
      const bank =
        e.kind === 'boss'
          ? Math.max(-0.22, Math.min(0.22, e.vx / 480))
          : Math.max(-0.38, Math.min(0.38, e.vx / 260));
      const tilt = bank + Math.sin(e.phase * 0.7) * (e.kind === 'boss' ? 0.02 : 0.035);
      const cols = e.matrix[0]?.length ?? 14;
      const rows = e.matrix.length;
      const bossScale = Math.min(3.55, Math.max(2.65, 68 / Math.max(cols, rows)));
      const scalePx =
        e.kind === 'boss'
          ? bossScale
          : e.kind === 'mini'
            ? 2.5
            : (e.isElite ? 2.48 : 2.22) * (15 / Math.max(15, cols));
      const alpha = e.cloaked ? 0.25 : 1;
      const skinFx = e.bossSpec?.skinFx ?? e.variant?.skinFx;

      // Ground-plane aerospace shadow beneath enemy/boss ships (matching player fighter)
      if (!e.cloaked && e.kind !== 'mini') {
        const bankDeg = (bank * 180) / Math.PI;
        const shRx = e.kind === 'boss' ? 28 : 13;
        const shRy = e.kind === 'boss' ? 14 : 7.5;
        const shOffY = e.kind === 'boss' ? 26 : 16;
        ctx.save();
        ctx.translate(Math.round(e.x + 8 - bankDeg * 0.35), Math.round(e.y + shOffY));
        ctx.rotate(bank * 0.5);
        ctx.fillStyle = 'rgba(2, 3, 7, 0.54)';
        ctx.beginPath();
        ctx.ellipse(0, 0, shRx, shRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Bespoke Multi-Layer Enemy Skin Thrusters
      renderEnemySkinThrusters(ctx, e, nowSec, tilt, scalePx, bank);

      // Unique Enemy Skin Aura FX
      renderEnemySkinAura(ctx, e, nowSec, tilt);

      // Gravity well / Eclipse / Vortex aura ring
      if (
        e.variant?.ability === 'gravity-vortex' ||
        e.bossSpec?.signature === 'vortex-ring' ||
        e.bossSpec?.signature === 'singularity-pull' ||
        e.bossSpec?.signature === 'eclipse-spiral'
      ) {
        ctx.save();
        const auraCol =
          e.bossSpec?.signature === 'eclipse-spiral' && (e.stance ?? 0) === 1
            ? '#EF4444'
            : e.bossSpec?.threatColor ?? '#C084FC';
        ctx.strokeStyle = auraCol;
        ctx.globalAlpha = 0.28 + Math.sin(e.phase * 2) * 0.12;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 14 + Math.sin(e.phase * 3) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Cyber Kraken Articulated Diamond Tentacle Whips
      if (e.kind === 'boss' && e.bossSpec?.signature === 'kraken-lash') {
        const krakenEnraged = e.hp < e.maxHp * 0.5;
        const reach = krakenEnraged ? 182 : 155;
        const sweepRate = krakenEnraged ? 1.85 : 1.45;
        for (const side of [-1, 1]) {
          const bx = e.x + side * 26;
          const by = e.y + 14;
          const tipAng = Math.PI / 2 + side * (0.35 + Math.sin(e.phase * sweepRate + side) * 0.55);
          for (let seg = 1; seg <= 9; seg++) {
            const frac = seg / 9;
            const wiggle = Math.sin(e.phase * 3 + seg * 0.7) * 8 * frac;
            const sx = bx + Math.cos(tipAng) * (reach * frac) + wiggle;
            const sy = by + Math.sin(tipAng) * (reach * frac);
            const r = seg >= 8 ? 5 : 3.5;
            ctx.fillStyle = seg % 2 === 0 ? '#2DD4BF' : '#EC4899';
            ctx.beginPath();
            ctx.moveTo(sx, sy - r);
            ctx.lineTo(sx + r, sy);
            ctx.lineTo(sx, sy + r);
            ctx.lineTo(sx - r, sy);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // Frontal Armor Shield Arc
      if (e.shieldFront) {
        ctx.save();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(e.x, e.y + 4, e.radius + 5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // Nemesis Core Overmind Tether Invulnerable Shield Ring
      if (this.isBossShieldedByTether(e)) {
        ctx.save();
        ctx.strokeStyle = Math.floor(nowSec * 14) % 2 === 0 ? '#EF4444' : '#FACC15';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = nowSec * 1.4 + (k * Math.PI) / 3;
          const vx = e.x + Math.cos(ang) * (e.radius + 13);
          const vy = e.y + Math.sin(ang) * (e.radius + 13);
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Solar Pharaoh Sandstorm Wind Streaks
      if (e.kind === 'boss' && e.bossSpec?.signature === 'sandstorm-obelisk' && e.y >= e.targetY - 14) {
        const windDir = (e.stance ?? 0) === 0 ? 1 : -1;
        ctx.save();
        ctx.strokeStyle = '#FDE047';
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1.6;
        for (let s = 0; s < 14; s++) {
          const sy = 165 + ((s * 39) % (ARENA_HEIGHT - 190));
          const sxRaw = ((nowSec * 210 * windDir + s * 97) % ARENA_WIDTH + ARENA_WIDTH) % ARENA_WIDTH;
          ctx.beginPath();
          ctx.moveTo(sxRaw, sy);
          ctx.lineTo(sxRaw + windDir * 32, sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Astral Comet Wyrm Fiery Segmented Tail Spheres
      if (e.kind === 'boss' && e.bossSpec?.signature === 'comet-tail') {
        ctx.save();
        for (let seg = 1; seg <= 6; seg++) {
          const tx = e.x - e.vx * 0.045 * seg + Math.sin(e.phase * 4 + seg) * 6;
          const ty = e.y - 24 - seg * 12;
          ctx.fillStyle = seg % 2 === 0 ? '#FB923C' : '#38E8FF';
          ctx.globalAlpha = Math.max(0.2, 0.85 - seg * 0.1);
          ctx.beginPath();
          ctx.arc(tx, ty, Math.max(4, 14 - seg * 1.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Bespoke Boss Chassis Architectural Overlays (Gyro-Rings, Magnet Arcs, Gemini Bridge, Searchlights, Portals)
      if (e.kind === 'boss' && e.bossSpec) {
        const bSig = e.bossSpec.signature;
        ctx.save();
        if (bSig === 'orbital-pulsar' || bSig === 'forge-overclock' || bSig === 'omega-genesis') {
          ctx.translate(e.x, e.y);
          ctx.strokeStyle = bSig === 'omega-genesis' ? '#FACC15' : e.bossSpec.accentColor;
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = 0.55;
          ctx.save();
          ctx.rotate(nowSec * 1.4);
          ctx.beginPath();
          ctx.ellipse(0, 0, e.radius + 14, (e.radius + 14) * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.rotate(-nowSec * 1.1);
          ctx.strokeStyle = e.bossSpec.threatColor;
          ctx.beginPath();
          ctx.ellipse(0, 0, e.radius + 12, (e.radius + 12) * 0.38, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (bSig === 'magnet-storm') {
          ctx.strokeStyle = (e.stance ?? 0) === 0 ? '#38BDF8' : '#EF4444';
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.65;
          for (let arc = 0; arc < 2; arc++) {
            ctx.beginPath();
            ctx.moveTo(e.x - 24, e.y - 12);
            ctx.quadraticCurveTo(e.x, e.y - 26 - Math.sin(nowSec * 12 + arc * 2) * 12, e.x + 24, e.y - 12);
            ctx.stroke();
          }
        } else if (bSig === 'gemini-twins') {
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(e.x - 20, e.y, 17, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#EC4899';
          ctx.beginPath();
          ctx.arc(e.x + 20, e.y, 17, 0, Math.PI * 2);
          ctx.stroke();
        } else if (bSig === 'warden-lock') {
          const sweep = Math.PI * 0.5 + Math.sin(nowSec * 1.6) * 0.45;
          ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + Math.cos(sweep - 0.16) * 420, e.y + Math.sin(sweep - 0.16) * 420);
          ctx.lineTo(e.x + Math.cos(sweep + 0.16) * 420, e.y + Math.sin(sweep + 0.16) * 420);
          ctx.closePath();
          ctx.fill();
        } else if (bSig === 'rift-portal') {
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 2.4;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.ellipse(e.x, e.y + 4, 14, 22, Math.sin(nowSec * 3) * 0.15, 0, Math.PI * 2);
          ctx.stroke();
        } else if (bSig === 'chrono-blink' || bSig === 'time-fracture') {
          ctx.translate(e.x, e.y);
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 1.6;
          ctx.globalAlpha = 0.68;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(nowSec * 2.4) * 20, Math.sin(nowSec * 2.4) * 20);
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(-nowSec * 0.9) * 14, Math.sin(-nowSec * 0.9) * 14);
          ctx.stroke();
        }
        ctx.restore();
      }

      drawAnimatedMatrix(
        ctx,
        e.matrix,
        e.x,
        e.y,
        scalePx,
        tilt,
        e.flash > 0,
        e.palette,
        e.animStyle,
        e.phase,
        alpha,
        bank,
        skinFx,
        nowSec,
        Boolean(e.isElite)
      );

      // Orbital Shield Satellites tethered with filaments + faceted diamonds
      if (e.orbitalCount > 0) {
        const isBastion = e.bossSpec?.signature === 'bastion-orbs';
        const bastionEnraged = isBastion && e.hp < e.maxHp * 0.5;
        const orbitR = isBastion
          ? e.radius + 14 + (bastionEnraged ? Math.sin(e.phase * 1.6) * 14 : 0)
          : e.radius + 10;
        const orbRad = isBastion ? 7 : 4;
        const orbCol = e.bossSpec?.accentColor ?? '#38E8FF';
        for (let k = 0; k < e.orbitalCount; k++) {
          const oa = e.phase * 1.4 + (k / e.orbitalCount) * Math.PI * 2;
          const ox = e.x + Math.cos(oa) * orbitR;
          const oy = e.y + Math.sin(oa) * orbitR;
          ctx.save();
          ctx.strokeStyle = orbCol;
          ctx.globalAlpha = 0.25;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(ox, oy);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.translate(ox, oy);
          ctx.rotate(oa);
          ctx.fillStyle = orbCol;
          ctx.beginPath();
          ctx.moveTo(0, -orbRad);
          ctx.lineTo(orbRad, 0);
          ctx.lineTo(0, orbRad);
          ctx.lineTo(-orbRad, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Elite Gunship Aura & Label
      if (e.isElite) {
        ctx.save();
        ctx.strokeStyle = '#FFD741';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65 + Math.sin(nowSec * 9) * 0.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (e.hp < e.maxHp && e.kind !== 'boss') {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(Math.round(e.x - 14), Math.round(e.y - 22), 28, 3);
        ctx.fillStyle = e.isElite ? '#FFD741' : '#EF4444';
        ctx.fillRect(
          Math.round(e.x - 14),
          Math.round(e.y - 22),
          Math.max(2, Math.round((e.hp / e.maxHp) * 28)),
          3
        );
      }
      if (e.isElite) {
        ctx.save();
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFD741';
        ctx.fillText('ELITE', Math.round(e.x), Math.round(e.y - 26));
        ctx.restore();
      }

      if (e.kind === 'boss' && this.bossStaggerTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 16, nowSec * 3, nowSec * 3 + Math.PI * 2);
        ctx.stroke();
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FACC15';
        ctx.fillText('STAGGERED! +25% DMG', Math.round(e.x), Math.round(e.y - e.radius - 16));
        ctx.restore();
      }

      // Status effect visual rings for Burn, Chill, EMP Stun, Corrosive Coat
      if ((e.burnTimer ?? 0) > 0 || (e.chillTimer ?? 0) > 0 || (e.stunTimer ?? 0) > 0 || (e.acidMarkTimer ?? 0) > 0) {
        ctx.save();
        ctx.lineWidth = 1.5;
        if ((e.burnTimer ?? 0) > 0) {
          ctx.strokeStyle = '#FB923C';
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        if ((e.chillTimer ?? 0) > 0) {
          ctx.strokeStyle = '#67E8F9';
          ctx.globalAlpha = 0.72;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
        }
        if ((e.acidMarkTimer ?? 0) > 0) {
          ctx.strokeStyle = '#4ADE80';
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 8, Math.PI * 0.1, Math.PI * 0.9);
          ctx.stroke();
        }
        if ((e.stunTimer ?? 0) > 0) {
          ctx.save();
          ctx.translate(e.x, e.y);
          ctx.rotate(nowSec * 3);
          ctx.strokeStyle = '#FACC15';
          ctx.globalAlpha = 0.9;
          const r = e.radius + 4;
          ctx.beginPath();
          ctx.moveTo(0, -r - 3);
          ctx.lineTo(r + 3, 0);
          ctx.lineTo(0, r + 3);
          ctx.lineTo(-r - 3, 0);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // Integrated Breakable Boss Parts, Charred Socket Scars & Tumbling Severed Debris
    const connectedBoss = this.enemies.find((e) => e.kind === 'boss');
    if (connectedBoss && connectedBoss.bossSpec) {
      const bossBank = Math.max(-0.22, Math.min(0.22, connectedBoss.vx / 480));
      const bossTilt = bossBank + Math.sin(connectedBoss.phase * 0.7) * 0.02;
      const cosT = Math.cos(bossTilt);
      const sinT = Math.sin(bossTilt);
      const bossHpRatio = connectedBoss.hp / Math.max(1, connectedBoss.maxHp);

      if (connectedBoss.brokenSockets && connectedBoss.brokenSockets.length > 0) {
        for (let si = 0; si < connectedBoss.brokenSockets.length; si++) {
          const sock = connectedBoss.brokenSockets[si];
          renderBossBrokenScar(ctx, {
            bossX: connectedBoss.x,
            bossY: connectedBoss.y,
            mountX: sock.mountX,
            mountY: sock.mountY,
            offsetX: sock.offsetX,
            offsetY: sock.offsetY,
            cosT,
            sinT,
            color: sock.color,
            seedIdx: si,
            nowSec,
          });
        }
      }

      for (const tur of this.bossTurrets) {
        const mx = connectedBoss.x + (tur.mountX * cosT - tur.mountY * sinT);
        const my = connectedBoss.y + (tur.mountX * sinT + tur.mountY * cosT);
        renderIntegratedBossPart(ctx, {
          x: tur.x,
          y: tur.y,
          mountX: mx,
          mountY: my,
          bossX: connectedBoss.x,
          bossY: connectedBoss.y,
          bossTilt,
          sideSign: tur.sideSign,
          shape: tur.shape,
          scale: tur.scale,
          aimAngle: tur.aimAngle,
          recoil: tur.recoil,
          flash: tur.flash > 0 || connectedBoss.flash > 0,
          hpRatio: Math.max(0, tur.hp / Math.max(1, tur.maxHp)),
          bossHpRatio,
          palette: connectedBoss.palette,
          threatColor: connectedBoss.bossSpec.threatColor,
          accentColor: connectedBoss.bossSpec.accentColor,
          nowSec,
        });
      }
    }

    for (const debris of this.severedParts) {
      renderSeveredBossPart(ctx, debris, nowSec);
    }

    // Boss Kill Execution Cinematic (20 unique per-boss death animations)
    if (this.bossKillCinematic) {
      const cin = this.bossKillCinematic;
      const b = cin.boss;
      const sig = b.bossSpec?.signature;
      const accent = b.bossSpec?.threatColor ?? '#FACC15';
      const secondary = b.bossSpec?.accentColor ?? '#38E8FF';
      const preDuration = Math.max(0.1, cin.maxTimer - cin.explosionWindow);

      if (!cin.exploded) {
        const preProg = Math.max(0, Math.min(1, (cin.maxTimer - cin.timer) / preDuration));
        renderBossDeathPreExplosion(ctx, {
          signature: sig,
          x: b.x,
          y: b.y,
          radius: b.radius,
          prog: preProg,
          nowSec,
          accent,
          secondary,
          matrix: b.matrix,
          palette: b.palette,
          pxSize: 3.25,
          drawMatrix: (targetCtx, flashWhite, ox, oy, rot, sx, sy, alpha) => {
            targetCtx.save();
            targetCtx.translate(b.x + ox, b.y + oy);
            targetCtx.scale(sx, sy);
            drawAnimatedMatrix(
              targetCtx,
              b.matrix,
              0,
              0,
              3.25,
              rot,
              flashWhite,
              b.palette,
              b.animStyle,
              b.phase,
              alpha,
              0,
              b.bossSpec?.skinFx,
              nowSec,
              false
            );
            targetCtx.restore();
          },
        });
      } else {
        const boomProg = Math.min(
          1,
          (cin.explosionWindow - Math.max(0, cin.timer)) / Math.max(0.1, cin.explosionWindow)
        );
        renderBossDeathExplosion(ctx, {
          signature: sig,
          x: b.x,
          y: b.y,
          radius: b.radius,
          boomProg,
          nowSec,
          accent,
          secondary,
          arenaWidth: ARENA_WIDTH,
          arenaHeight: ARENA_HEIGHT,
        });
      }
    }

    // Player Ship (or 1.25s Death Sequence)
    if (this.dyingTimer > 0) {
      const deathProgress = 1 - this.dyingTimer / 1.25;
      renderSkinDeathSequence(ctx, skin, this.px, this.py, 3.2, deathProgress, this.skinCustomization);
    } else if (!this.gameOver) {
      const flickerHide = this.invuln > 0 && this.skinId !== 'SOUL GUARD' && Math.floor(this.invuln * 20) % 2 === 0;
      if (!flickerHide) {
        const bankDeg = (this.bank * 180) / Math.PI;
        // Ground-plane aerospace shadow beneath the fighter (SoulbreakerShooterUI)
        ctx.save();
        ctx.translate(
          Math.round(this.px + 9 - bankDeg * 0.4),
          Math.round(this.py + 22)
        );
        ctx.rotate(this.bank * 0.5);
        ctx.fillStyle = 'rgba(2, 3, 7, 0.60)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const shipScale = 2.15 * (15 / Math.max(15, skin.matrix[0]?.length ?? 15));

        // Mastery Ace Halo Ring beneath tier 1+ ships
        const activeMastery = this.getCurrentMastery();
        if (activeMastery.tier >= 1) {
          ctx.save();
          ctx.strokeStyle = activeMastery.color;
          ctx.lineWidth = activeMastery.tier === 3 ? 2 : 1.5;
          ctx.globalAlpha = 0.35 + Math.sin(nowSec * 6) * 0.14;
          if (activeMastery.tier >= 2) {
            ctx.setLineDash([5, 4]);
          }
          ctx.beginPath();
          ctx.arc(this.px, this.py, 21 + activeMastery.tier * 2, nowSec * 1.4, nowSec * 1.4 + Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Golden Parry-Ready Resonance Arc
        if (this.parryCharge >= 50) {
          ctx.save();
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.55 + Math.sin(nowSec * 10) * 0.25;
          ctx.beginPath();
          ctx.arc(this.px, this.py, 25, -Math.PI * 0.82, -Math.PI * 0.18);
          ctx.stroke();
          ctx.restore();
        }

        // Unified Stylized Retro Pixel Starfighter + Seamless Flush Thruster Flames
        const hoverBob = Math.sin(nowSec * 3 * 1.35) * 0.032;
        const playerScaleX = 1 - Math.min(0.24, Math.abs(this.bank) * 0.22);
        const playerRot = this.bank + hoverBob;

        ctx.save();
        ctx.translate(Math.round(this.px), Math.round(this.py));
        ctx.rotate(playerRot);
        ctx.scale(playerScaleX, 1);

        renderSkinFlame(
          ctx,
          skin,
          nowSec,
          shipScale,
          skin.matrix.length,
          Math.max(0.65, Math.min(2.1, this.thrust / 7)),
          this.skinCustomization
        );

        renderSkinStructuralRig(ctx, skin, nowSec, shipScale, 'under');

        renderStylizedPixelMatrix(
          ctx,
          skin.matrix,
          skin.palette as unknown as Record<string, string>,
          shipScale,
          {
            time: nowSec,
            tribute: Boolean(skin.tribute),
            iridescent: Boolean(skin.iridescent),
          }
        );

        renderSkinStructuralRig(ctx, skin, nowSec, shipScale, 'over');
        ctx.restore();

        // Orbit Saws Sub-Weapon Spinning Sawtooth Star Blades
        if (this.subWeaponId === 'orbit-saws') {
          for (let b = 0; b < 2; b++) {
            const ang = this.sawAngle + b * Math.PI;
            const sx = this.px + Math.cos(ang) * 40;
            const sy = this.py + Math.sin(ang) * 40;
            ctx.save();
            ctx.translate(Math.round(sx), Math.round(sy));
            ctx.rotate(nowSec * 15);
            ctx.fillStyle = '#4ADE80';
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const rad = i % 2 === 0 ? 8.5 : 3.2;
              const a = (i * Math.PI) / 4;
              const vx = Math.cos(a) * rad;
              const vy = Math.sin(a) * rad;
              if (i === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Wingman Pods Flanking Delta Mini-Fighters
        if (this.activePerks.has('wingman-drones')) {
          for (const side of [-26, 26]) {
            const dx = this.px + side;
            const dy = this.py + 4 + Math.sin(nowSec * 5 + side) * 2;
            ctx.save();
            ctx.translate(Math.round(dx), Math.round(dy));
            ctx.fillStyle = '#4ADE80';
            ctx.beginPath();
            ctx.moveTo(0, -6);
            ctx.lineTo(5, 5);
            ctx.lineTo(0, 2.5);
            ctx.lineTo(-5, 5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.moveTo(0, -4);
            ctx.lineTo(2, 0);
            ctx.lineTo(0, 2);
            ctx.lineTo(-2, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Aegis Satellite Orbital Hex-Shield Bit
        if (this.activePerks.has('orbital-shield-bit')) {
          const sx = this.px + Math.cos(this.orbitalBitAngle) * 30;
          const sy = this.py + Math.sin(this.orbitalBitAngle) * 30;
          ctx.save();
          ctx.translate(Math.round(sx), Math.round(sy));
          ctx.rotate(this.orbitalBitAngle + Math.PI / 2);
          ctx.globalAlpha = this.orbitalBitCd <= 0 ? 0.95 : 0.3;
          ctx.fillStyle = this.orbitalBitCd <= 0 ? '#38E8FF' : '#64748B';
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const vx = Math.cos(a) * 6;
            const vy = Math.sin(a) * 4.5;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Razor Orbital Cyber-Blade
        if (this.activePerks.has('blade-drone')) {
          const rx = this.px + Math.cos(this.razorOrbitalAngle) * 46;
          const ry = this.py + Math.sin(this.razorOrbitalAngle) * 46;
          ctx.save();
          ctx.translate(Math.round(rx), Math.round(ry));
          ctx.rotate(nowSec * 12);
          ctx.fillStyle = '#10B981';
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const rad = i % 2 === 0 ? 7.5 : 2.5;
            const a = (i * Math.PI) / 4;
            const vx = Math.cos(a) * rad;
            const vy = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Solar Corona Scorch Aura
        if (this.activePerks.has('radiant-aura')) {
          ctx.save();
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.24 + Math.sin(nowSec * 5) * 0.08;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.arc(this.px, this.py, 72, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Chrono Graze Dilation Field
        if (this.chronoSlowTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#818CF8';
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.25;
          ctx.beginPath();
          ctx.arc(this.px, this.py, 105, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Holo Decoys (wireframe delta-fighter hologram silhouettes)
        for (const dec of this.holoDecoys) {
          ctx.save();
          ctx.translate(Math.round(dec.x), Math.round(dec.y));
          ctx.globalAlpha = Math.max(0.2, (dec.life / dec.maxLife) * 0.65);
          ctx.strokeStyle = '#38E8FF';
          ctx.fillStyle = 'rgba(56, 232, 255, 0.24)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(11, 8);
          ctx.lineTo(0, 4);
          ctx.lineTo(-11, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Mini Singularity Gravity Wells
        for (const gw of this.gravWells) {
          ctx.save();
          ctx.strokeStyle = '#A855F7';
          ctx.lineWidth = 2;
          ctx.globalAlpha = Math.max(0.2, gw.life / gw.maxLife);
          ctx.beginPath();
          ctx.arc(gw.x, gw.y, 14 + Math.sin(nowSec * 12) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#0F0724';
          ctx.beginPath();
          ctx.arc(gw.x, gw.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // VIC VIPER Gradius Option Drone
        if (this.skinId === 'VIC VIPER') {
          const optT = performance.now() * 0.0035;
          const ox = this.px + Math.sin(optT) * 24;
          const oy = this.py + 10 + Math.cos(optT) * 4;
          ctx.fillStyle = '#FF4B5A';
          ctx.beginPath();
          ctx.arc(ox, oy, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#5FD2FF';
          ctx.beginPath();
          ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cryo Chill Frost Aura around Player
        if (this.chilledTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#67E8F9';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(this.px, this.py, 21, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // SOUL GUARD Visible Aegis Bubble Shield
        if (this.invuln > 0 && this.skinId === 'SOUL GUARD') {
          ctx.save();
          ctx.strokeStyle = '#38E8FF';
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(this.px, this.py, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // SAMUS GUNSHIP Morph Bombs (#60) as pulsing spiked star spheres
        for (const bomb of this.samusBombs) {
          const blink = Math.floor(nowSec * 18) % 2 === 0;
          ctx.save();
          ctx.translate(Math.round(bomb.x), Math.round(bomb.y));
          ctx.rotate(nowSec * 5);
          ctx.fillStyle = blink ? '#FFAE2B' : '#B43818';
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const rad = i % 2 === 0 ? 6.5 : 3.5;
            const a = (i * Math.PI) / 4;
            const vx = Math.cos(a) * rad;
            const vy = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = blink ? '#FFFFFF' : '#4BF5FF';
          ctx.beginPath();
          ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // PAC-CHOMP Power Pellet Frenzy Aura (#70)
        if (this.pacFrenzyTimer > 0) {
          ctx.save();
          ctx.strokeStyle = Math.floor(nowSec * 14) % 2 === 0 ? '#FFEB3B' : '#29B6F6';
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.arc(this.px, this.py, 24 + Math.sin(nowSec * 16) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // BLUE BOMBER Mega Buster Charge Nose Glow (#80)
        if (this.skinId === 'BLUE BOMBER' && this.busterCharge > 0.2) {
          const ready = this.busterCharge >= 1;
          const rad = 2.5 + this.busterCharge * 4.5;
          ctx.save();
          ctx.translate(this.px, this.py - 18);
          ctx.rotate(nowSec * 6);
          ctx.globalAlpha = ready ? 0.92 : 0.65;
          ctx.fillStyle = ready && Math.floor(nowSec * 16) % 2 === 0 ? '#FFE14D' : '#80F5FF';
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const sr = i % 2 === 0 ? rad : rad * 0.45;
            const a = (i * Math.PI) / 4;
            const vx = Math.cos(a) * sr;
            const vy = Math.sin(a) * sr;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // EPOCH JET Time Gate Field (#90)
        if (this.epochTimeTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#10B981';
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = 0.34;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(this.px, this.py, 165, nowSec * 1.2, nowSec * 1.2 + Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // SOUL BREAKER Sacred 8-Point Star Crest (#100)
        if (this.skinId === 'SOUL BREAKER') {
          ctx.save();
          ctx.translate(Math.round(this.px), Math.round(this.py));
          ctx.rotate(nowSec * 0.8);
          ctx.strokeStyle = Math.floor(nowSec * 6) % 2 === 0 ? '#38E8FF' : '#E879F9';
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.32;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const rad = i % 2 === 0 ? 31 : 21;
            const a = (i * Math.PI) / 8;
            const vx = Math.cos(a) * rad;
            const vy = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        // Custom Flight Trail Particles
        for (const p of this.customTrailParticles) {
          renderCustomTrailParticle(ctx, p);
        }

        // Custom Muzzle Flashes & Diagonal Barrel Sparks
        const fireFx = this.getActiveSkinFx().fire;
        for (const m of this.muzzleFlashes) {
          const ratio = Math.max(0, m.life / m.maxLife);
          renderSkinMuzzleFlash(ctx, fireFx, m.x, m.y, 0, ratio);
        }
        for (const sp of this.barrelSparks) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 1.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Crisp 26x2 Skin-Tinted Phase-Dash CD Bar directly beneath ship
        const dashReady = this.dashCharge >= 1;
        const barW = 26;
        const barH = 2;
        const bx = Math.round(this.px - barW * 0.5);
        const by = Math.round(this.py + 28);
        ctx.fillStyle = '#0F1928';
        ctx.fillRect(bx, by, barW, barH);
        const fillW = Math.max(0, Math.round(barW * Math.min(1, this.dashCharge)));
        if (fillW > 0) {
          const dashReadyCol = fx.dash.rainbow
            ? RAINBOW_FLAME_COLORS[Math.floor(nowSec * 12) % RAINBOW_FLAME_COLORS.length]
            : fx.dash.primary;
          ctx.save();
          if (!dashReady) ctx.globalAlpha = 0.42;
          ctx.fillStyle = dashReady ? dashReadyCol : fx.dash.secondary;
          ctx.fillRect(bx, by, fillW, barH);
          ctx.restore();
        }
      }
    }

    // Tesla Coils Lightning Arcs
    for (const arc of this.lightningArcs) {
      ctx.save();
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = Math.max(0.2, arc.life / arc.maxLife);
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo((arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 14, (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 14);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
      const sz = p.shrink ? Math.max(1.2, p.size * (0.35 + ratio * 0.75)) : p.size;
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.shape === 'spark') {
        const ang = Math.atan2(p.vy, p.vx);
        const spd = Math.hypot(p.vx, p.vy);
        const len = Math.max(sz * 1.5, Math.min(14, spd * 0.048 * (0.4 + ratio * 0.8)));
        ctx.rotate(ang);
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(len * 0.65, 0);
        ctx.lineTo(0, sz * 0.55);
        ctx.lineTo(-len * 0.65, 0);
        ctx.lineTo(0, -sz * 0.55);
        ctx.closePath();
        ctx.fill();
        if (p.hotCore && ratio > 0.4) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(len * 0.35, 0);
          ctx.lineTo(0, sz * 0.25);
          ctx.lineTo(-len * 0.25, 0);
          ctx.lineTo(0, -sz * 0.25);
          ctx.closePath();
          ctx.fill();
        }
      } else if (p.shape === 'diamond') {
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.24;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -sz * 0.8);
        ctx.lineTo(sz * 0.8, 0);
        ctx.lineTo(0, sz * 0.8);
        ctx.lineTo(-sz * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        if (p.hotCore && ratio > 0.45) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.shape === 'plus') {
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.26;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? sz * 1.2 : sz * 0.35;
          const a = (i * Math.PI) / 4;
          const vx = Math.cos(a) * rad;
          const vy = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        if (p.hotCore && ratio > 0.45) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Faceted angular shard polygon (never plain square!)
        ctx.rotate(Math.atan2(p.vy, p.vx) + ratio * 2.5);
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.24;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(sz * 0.85, 0);
        ctx.lineTo(-sz * 0.45, sz * 0.55);
        ctx.lineTo(-sz * 0.8, 0);
        ctx.lineTo(-sz * 0.45, -sz * 0.55);
        ctx.closePath();
        ctx.fill();
        if (p.hotCore && ratio > 0.45) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Crisp Floating Arcade Popups (GRAZE, COUNTER!, NOVA, SIPHON)
    if (this.floatingTexts.length > 0) {
      ctx.save();
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
        ctx.fillStyle = '#000000';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      }
      ctx.restore();
    }

    // 1. Mirage Phantom Decoy Echoes Rendering
    for (const me of this.mirageEchoes) {
      ctx.save();
      ctx.translate(me.x, me.y);
      ctx.rotate(me.angle);
      ctx.globalAlpha = me.alpha * 0.55;
      renderStylizedPixelMatrix(
        ctx,
        me.skin.matrix,
        me.skin.palette as unknown as Record<string, string>,
        0.92,
        { time: nowRenderSec, tribute: Boolean(me.skin.tribute), iridescent: true }
      );
      ctx.restore();
    }

    // 2. Gravitational Lensing Distortion Waves Rendering
    for (const lw of this.lensingWaves) {
      ctx.save();
      ctx.strokeStyle = '#46EBFF';
      ctx.lineWidth = Math.max(1, 3.5 * (1 - lw.r / lw.maxR));
      ctx.globalAlpha = Math.max(0, 0.65 * (1 - lw.r / lw.maxR));
      ctx.beginPath();
      ctx.arc(lw.x, lw.y, lw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FF38D1';
      ctx.beginPath();
      ctx.arc(lw.x, lw.y, lw.r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Prismatic Phase-Cloak Refraction Rendering
    if (this.phaseCloakTimer > 0) {
      ctx.save();
      ctx.translate(this.px, this.py);
      ctx.strokeStyle = '#46EBFF';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.75 + Math.sin(nowRenderSec * 25) * 0.25;
      ctx.strokeRect(-22, -22, 44, 44);
      ctx.strokeStyle = '#FFD741';
      for (let s = 0; s < 4; s++) {
        const ang = (s / 4) * Math.PI * 2 + nowRenderSec * 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 16, Math.sin(ang) * 16);
        ctx.lineTo(Math.cos(ang) * 32, Math.sin(ang) * 32);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Prismatic Chromatic Aberration Screen Edge Pulse
    if (this.chromaticTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.45, this.chromaticTimer * 1.5);
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, ARENA_WIDTH - 6, ARENA_HEIGHT - 6);
      ctx.strokeStyle = '#FF00A0';
      ctx.strokeRect(7, 7, ARENA_WIDTH - 14, ARENA_HEIGHT - 14);
      ctx.restore();
    }

    // 5. Holographic Scanline Glitch Interlacing
    if (this.scanlineGlitchTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.38;
      ctx.fillStyle = '#00FFFF';
      const sliceY = Math.floor((nowRenderSec * 240) % ARENA_HEIGHT);
      ctx.fillRect(0, sliceY, ARENA_WIDTH, 12);
      ctx.fillStyle = '#FF0055';
      ctx.fillRect(0, (sliceY + 140) % ARENA_HEIGHT, ARENA_WIDTH, 6);
      ctx.fillStyle = '#000000';
      for (let sy = 0; sy < ARENA_HEIGHT; sy += 4) {
        ctx.fillRect(0, sy, ARENA_WIDTH, 1);
      }
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  public renderOuterFourthWallCanvas(outerCtx: CanvasRenderingContext2D) {
    const bossEnemy = this.enemies.find((e) => e.kind === 'boss');
    const activeBoss =
      this.bossLairBlend > 0.005
        ? this.activeLairBossSpec ?? bossEnemy?.bossSpec ?? this.bossIntroSpec ?? null
        : null;
    const enraged = Boolean(bossEnemy && bossEnemy.hp < bossEnemy.maxHp * 0.5);
    const biome = this.getCurrentBiome();
    const nowSec = performance.now() / 1000;

    renderOuterFourthWall(outerCtx, {
      boss: activeBoss,
      bossBlend: this.bossLairBlend,
      bossEnraged: enraged,
      companions: this.outerCompanions,
      beams: this.outerBeams,
      ripples: this.edgeRipples,
      particles: this.outerParticles,
      frameStress: this.frameStress,
      nowSec,
      biomeColor: biome.borderColor,
      frenzy: this.frenzyTimer > 0,
      overdrive: this.overdriveTimer > 0,
      px: this.px,
      py: this.py,
    });

    // Also render BOTH enemy shots & player counter-bolts flying outside [0..600]!
    outerCtx.save();
    outerCtx.translate(OUTER_PAD, OUTER_PAD);
    for (const b of this.bullets) {
      if (b.x >= 0 && b.x <= ARENA_WIDTH && b.y >= 0 && b.y <= ARENA_HEIGHT) continue;
      if (b.fromPlayer && this.outerCompanions.length === 0) continue;
      outerCtx.save();
      outerCtx.translate(b.x, b.y);
      if (b.fromPlayer) {
        outerCtx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
        const hw = b.w * 0.7;
        const hh = b.h * 0.55;
        outerCtx.globalAlpha = 0.28;
        outerCtx.fillStyle = '#38E8FF';
        outerCtx.beginPath();
        outerCtx.moveTo(0, -hh - 3);
        outerCtx.lineTo(hw + 2.5, 0);
        outerCtx.lineTo(0, hh + 3);
        outerCtx.lineTo(-hw - 2.5, 0);
        outerCtx.closePath();
        outerCtx.fill();

        outerCtx.globalAlpha = 1;
        outerCtx.beginPath();
        outerCtx.moveTo(0, -hh);
        outerCtx.lineTo(hw, hh * 0.35);
        outerCtx.lineTo(0, hh);
        outerCtx.lineTo(-hw, hh * 0.35);
        outerCtx.closePath();
        outerCtx.fill();

        outerCtx.fillStyle = '#FFFFFF';
        outerCtx.beginPath();
        outerCtx.moveTo(0, -hh * 0.65);
        outerCtx.lineTo(hw * 0.45, hh * 0.2);
        outerCtx.lineTo(0, hh * 0.6);
        outerCtx.lineTo(-hw * 0.45, hh * 0.2);
        outerCtx.closePath();
        outerCtx.fill();
      } else {
        this.renderEnemyBullet(outerCtx, b, nowSec);
      }
      outerCtx.restore();
    }
    outerCtx.restore();
  }

  private renderEnemyBullet(ctx: CanvasRenderingContext2D, b: Bullet, nowSec: number) {
    const bw = b.w;
    const bh = b.h;
    const kind = b.kind ?? 'standard';

    if (kind === 'mine' || kind === 'mortar') {
      // Spiked naval mine / faceted octagonal mortar shell
      const pulse = 1 + Math.sin(nowSec * 16 + b.x * 0.1) * 0.16;
      const r = Math.max(bw, bh) * 0.7 * pulse;
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(nowSec * (kind === 'mortar' ? 5 : 2.5));
      ctx.fillStyle = Math.floor(nowSec * 14) % 2 === 0 ? b.color : '#FFFFFF';
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const rad = i % 2 === 0 ? r * 1.25 : r * 0.68;
        const a = (i * Math.PI) / 6;
        const vx = Math.cos(a) * rad;
        const vy = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (kind === 'boomerang') {
      // Spinning 3-bladed crescent glaive
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(nowSec * 14);
      ctx.fillStyle = b.color;
      for (let arm = 0; arm < 3; arm++) {
        ctx.save();
        ctx.rotate((arm * Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(bw * 1.05, -3.5);
        ctx.lineTo(bw * 0.65, 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (kind === 'cryo') {
      // 6-point crystalline frost star
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(nowSec * 5);
      ctx.fillStyle = b.color;
      const radOuter = Math.max(bw, bh) * 0.95;
      const radInner = radOuter * 0.42;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const rad = i % 2 === 0 ? radOuter : radInner;
        const a = (i * Math.PI) / 6;
        const vx = Math.cos(a) * rad;
        const vy = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (kind === 'homing') {
      // Swept delta seeker missile
      ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
      const pulse = 1 + Math.sin(nowSec * 18) * 0.14;
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.15 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(0, -bh * 0.95);
      ctx.lineTo(bw * 0.72, bh * 0.65);
      ctx.lineTo(0, bh * 0.35);
      ctx.lineTo(-bw * 0.72, bh * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, -bh * 0.6);
      ctx.lineTo(bw * 0.28, bh * 0.22);
      ctx.lineTo(-bw * 0.28, bh * 0.22);
      ctx.closePath();
      ctx.fill();
      return;
    }

    if (kind === 'ricochet') {
      // Faceted spinning diamond prism
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.05, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
      const rx = bw * 0.72;
      const ry = Math.max(bw, bh) * 0.95;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.lineTo(rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(-rx, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, -ry * 0.45);
      ctx.lineTo(rx * 0.45, 0);
      ctx.lineTo(0, ry * 0.45);
      ctx.lineTo(-rx * 0.45, 0);
      ctx.closePath();
      ctx.fill();
      return;
    }

    // Standard projectile: razor energy needle if elongated, glowing faceted hex-orb if compact
    ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
    if (bh > bw + 1) {
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, bw * 0.9, bh * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(0, -bh * 0.7);
      ctx.lineTo(bw * 0.62, bh * 0.22);
      ctx.lineTo(0, bh * 0.65);
      ctx.lineTo(-bw * 0.62, bh * 0.22);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, -bh * 0.48);
      ctx.lineTo(bw * 0.26, bh * 0.15);
      ctx.lineTo(0, bh * 0.36);
      ctx.lineTo(-bw * 0.26, bh * 0.15);
      ctx.closePath();
      ctx.fill();
    } else {
      const r = Math.max(bw, bh) * 0.56;
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const vx = Math.cos(a) * r;
        const vy = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export { BOSS_ROSTER, ENEMY_VARIANTS };
