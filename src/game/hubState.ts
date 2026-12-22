import { SHIP_HULL_MAP } from './shipHulls';

export type SkinId = string;
export type DifficultyMode = 'STANDARD' | 'VOID-HARD';
export type GameModeId =
  | 'sector-run'
  | 'boss-rush'
  | 'glass-cannon'
  | 'score-blitz'
  | 'daily-seed'
  | 'boss-practice';

export interface GameModeSpec {
  id: GameModeId;
  name: string;
  tag: string;
  subtitle: string;
  rules: string;
  crMultiplier: string;
  accentColor: string;
}

export const GAME_MODES: GameModeSpec[] = [
  {
    id: 'sector-run',
    name: 'SECTOR RUN',
    tag: 'CLASSIC',
    subtitle: 'PROGRESSIVE WAVES // BOSS EVERY 3 SECTORS',
    rules: 'ROGUE PERKS · 2 REBORNS · FULL ARENA PROGRESSION',
    crMultiplier: '1.0X CR',
    accentColor: '#46EBFF',
  },
  {
    id: 'boss-rush',
    name: 'BOSS RUSH',
    tag: 'GAUNTLET',
    subtitle: 'ENDLESS BOSS GAUNTLET // SCALING DREADNOUGHTS',
    rules: 'PERK DRAFT AFTER EVERY BOSS · +35% CREDIT GAIN',
    crMultiplier: '1.35X CR',
    accentColor: '#FFD741',
  },
  {
    id: 'glass-cannon',
    name: 'GLASS CANNON',
    tag: '1-HEART',
    subtitle: '1 HEART MAX · 0 REBORNS · +25% FIRE RATE',
    rules: 'FASTER ENEMY SHOTS · NO HEALS · DOUBLE CREDITS',
    crMultiplier: '2.0X CR',
    accentColor: '#FF4B7D',
  },
  {
    id: 'score-blitz',
    name: 'SCORE BLITZ',
    tag: '3:00 SWARM',
    subtitle: '180S ENDLESS SWARM · +3S PER WAVE CLEAR',
    rules: 'NO BOSS PAUSES · COMBO RUSH · +25% CREDIT GAIN',
    crMultiplier: '1.25X CR',
    accentColor: '#C084FC',
  },
  {
    id: 'daily-seed',
    name: 'DAILY SEEDED RUN',
    tag: '24H SEED',
    subtitle: 'IDENTICAL WAVES & PERKS FOR ALL PILOTS TODAY',
    rules: '24H UTC SEED · DAILY LEADERBOARD · +50% CREDIT GAIN',
    crMultiplier: '1.5X CR',
    accentColor: '#22D3EE',
  },
];

export const BOSS_PRACTICE_MODE_SPEC: GameModeSpec = {
  id: 'boss-practice',
  name: 'BOSS PRACTICE',
  tag: 'SIMULATOR',
  subtitle: 'DIRECT DUEL VS ANY UNLOCKED OR SCOUTED SECTOR BOSS',
  rules: 'INSTANT BOSS ENGAGEMENT · STAGE-BALANCED · FULL MASTERY PRACTICE',
  crMultiplier: '0.5X CR',
  accentColor: '#EC4899',
};

export function getGameModeSpec(modeId: GameModeId): GameModeSpec {
  if (modeId === 'boss-practice') return BOSS_PRACTICE_MODE_SPEC;
  return GAME_MODES.find((m) => m.id === modeId) ?? GAME_MODES[0];
}

export type TouchDeckMode = 'AUTO' | 'GIMBAL' | 'DIRECT' | 'OFF';

export interface HubSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  crtScanlines: boolean;
  screenShake: boolean;
  autoFire: boolean;
  hapticsEnabled: boolean;
  touchDeck: TouchDeckMode;
  difficulty: DifficultyMode;
}

export type SubWeaponId = 'pulse-pods' | 'homing-missiles' | 'rail-lance' | 'orbit-saws';

export interface SubWeaponSpec {
  id: SubWeaponId;
  name: string;
  tag: string;
  desc: string;
  cost: number;
  color: string;
}

export const SUB_WEAPON_DEFS: SubWeaponSpec[] = [
  {
    id: 'pulse-pods',
    name: 'PULSE PODS',
    tag: 'STARTER',
    desc: 'TWIN CYAN FLANK BOLTS EVERY 3RD VOLLEY',
    cost: 0,
    color: '#38E8FF',
  },
  {
    id: 'homing-missiles',
    name: 'HOMING MISSILES',
    tag: 'SEEKER',
    desc: 'HEAT-SEEKING SWARM MISSILES LOCK NEAREST FOE',
    cost: 1200,
    color: '#FACC15',
  },
  {
    id: 'rail-lance',
    name: 'RAIL LANCE',
    tag: 'PIERCE',
    desc: 'HEAVY HYPER-BEAM PIERCES UP TO 4 HOSTILES',
    cost: 1800,
    color: '#EC4899',
  },
  {
    id: 'orbit-saws',
    name: 'ORBIT SAWS',
    tag: 'SHRED',
    desc: 'TWIN ROTATING BLADES SLICE FOES & PARRY SHOTS',
    cost: 2400,
    color: '#4ADE80',
  },
];

export function getSubWeaponById(id: SubWeaponId): SubWeaponSpec {
  return SUB_WEAPON_DEFS.find((w) => w.id === id) ?? SUB_WEAPON_DEFS[0];
}

export interface CareerStats {
  totalKills: number;
  totalBosses: number;
  maxRunGrazes: number;
  noHitBossClears: number;
  elitesDestroyed: number;
  asteroidsCleared: number;
}

export interface ShipMasteryInfo {
  xp: number;
  tier: 0 | 1 | 2 | 3;
  title: 'ROOKIE' | 'BRONZE ACE' | 'GOLD ACE' | 'VOID MASTER';
  color: string;
  crBonusPct: number;
  scoreBonusPct: number;
  prevThreshold: number;
  nextThreshold: number | null;
  progressPct: number;
}

export function getShipMasteryInfo(rawXp = 0): ShipMasteryInfo {
  const xp = Math.max(0, Math.floor(rawXp));
  if (xp >= 800) {
    return {
      xp,
      tier: 3,
      title: 'VOID MASTER',
      color: '#38E8FF',
      crBonusPct: 15,
      scoreBonusPct: 15,
      prevThreshold: 800,
      nextThreshold: null,
      progressPct: 100,
    };
  }
  if (xp >= 350) {
    return {
      xp,
      tier: 2,
      title: 'GOLD ACE',
      color: '#FFD741',
      crBonusPct: 10,
      scoreBonusPct: 10,
      prevThreshold: 350,
      nextThreshold: 800,
      progressPct: Math.min(100, Math.round(((xp - 350) / 450) * 100)),
    };
  }
  if (xp >= 100) {
    return {
      xp,
      tier: 1,
      title: 'BRONZE ACE',
      color: '#F59E0B',
      crBonusPct: 5,
      scoreBonusPct: 5,
      prevThreshold: 100,
      nextThreshold: 350,
      progressPct: Math.min(100, Math.round(((xp - 100) / 250) * 100)),
    };
  }
  return {
    xp,
    tier: 0,
    title: 'ROOKIE',
    color: '#94A3B8',
    crBonusPct: 0,
    scoreBonusPct: 0,
    prevThreshold: 0,
    nextThreshold: 100,
    progressPct: Math.min(100, Math.round((xp / 100) * 100)),
  };
}

export interface HubUpgrades {
  magnet: number;   // 0..4
  hull: number;     // 0..3
  fireRate: number; // 0..4
  shield: number;   // 0..1
}

export interface DailyMissionsState {
  resetDate: string; // YYYY-MM-DD in UTC
  kills: number;
  coinsCollected: number;
  bossesDefeated: number;
  claimed: {
    m1: boolean;
    m2: boolean;
    m3: boolean;
  };
}

export interface WaveRecord {
  id: string;
  name: string;
  wave: number;
  score?: number;
  isPlayer?: boolean;
}

export interface ScoreRecord {
  id: string;
  name: string;
  score: number;
  wave: number;
  isPlayer?: boolean;
}

export interface ShipPalette {
  O: string; // dark pixel outline
  W: string; // primary hull
  S: string; // shaded armor / secondary
  C: string; // cockpit / core energy
  R: string; // wingtip / trim accent
  B?: string; // Nyan biscuit crust
  T?: string; // Nyan toasted crust edge
  P?: string; // Nyan pastry pink
  G?: string; // Nyan cat grey
  E?: string; // Nyan eye dark
}

export type ShipPaletteThemeId =
  | 'stock'
  | 'cyber-cyan'
  | 'void-violet'
  | 'solar-gold'
  | 'crimson-core'
  | 'matrix-emerald'
  | 'arctic-frost'
  | 'prismatic-aura';

export type ThrusterOverrideId =
  | 'stock'
  | 'twin-lance'
  | 'solar-ribbon'
  | 'heavy-core'
  | 'void-helix'
  | 'halo-ring'
  | 'rainbow-nyan';

export type MuzzleOverrideId = 'stock' | 'star' | 'ring' | 'cross' | 'chevron' | 'burst' | 'rainbow';

export interface MuzzleOverrideSpec {
  id: MuzzleOverrideId;
  name: string;
}

export const MUZZLE_OVERRIDE_OPTIONS: MuzzleOverrideSpec[] = [
  { id: 'stock', name: 'FACTORY MUZZLE' },
  { id: 'star', name: 'STAR BURST' },
  { id: 'ring', name: 'PLASMA RING' },
  { id: 'cross', name: 'CROSS LASER' },
  { id: 'chevron', name: 'CHEVRON SPARK' },
  { id: 'burst', name: 'BREACH BURST' },
  { id: 'rainbow', name: 'PRISM SPECTRUM' },
];

export type TrailOverrideId = 'stock' | 'ion-sparks' | 'star-dust' | 'plasma-bubbles' | 'helix-ribbon' | 'glitch-pixels' | 'prism-wake';

export interface TrailOverrideSpec {
  id: TrailOverrideId;
  name: string;
}

export const TRAIL_OVERRIDE_OPTIONS: TrailOverrideSpec[] = [
  { id: 'stock', name: 'FACTORY TRAIL' },
  { id: 'ion-sparks', name: 'ION SPARKS' },
  { id: 'star-dust', name: 'STAR DUST' },
  { id: 'plasma-bubbles', name: 'PLASMA BUBBLES' },
  { id: 'helix-ribbon', name: 'HELIX RIBBON' },
  { id: 'glitch-pixels', name: 'GLITCH PIXELS' },
  { id: 'prism-wake', name: 'PRISM WAKE' },
];

export interface SkinCustomization {
  paletteTheme: ShipPaletteThemeId;
  thrusterStyle: ThrusterOverrideId;
  muzzleStyle?: MuzzleOverrideId;
  trailStyle?: TrailOverrideId;
}

export interface PaletteThemeSpec {
  id: ShipPaletteThemeId;
  name: string;
  swatch: [string, string, string];
  palette?: Partial<ShipPalette>;
  thrusterColor?: string;
}

export const SHIP_PALETTE_THEMES: PaletteThemeSpec[] = [
  { id: 'stock', name: 'FACTORY STOCK', swatch: ['#94A3B8', '#38E8FF', '#F8FAFC'] },
  {
    id: 'cyber-cyan',
    name: 'CYBER CYAN',
    swatch: ['#0284C7', '#38E8FF', '#F0ABFC'],
    palette: { W: '#E0F2FE', S: '#0284C7', C: '#38E8FF', R: '#F472B6' },
    thrusterColor: '#38E8FF',
  },
  {
    id: 'void-violet',
    name: 'VOID VIOLET',
    swatch: ['#4C1D95', '#C084FC', '#38E8FF'],
    palette: { W: '#E9D5FF', S: '#6D28D9', C: '#38E8FF', R: '#EC4899' },
    thrusterColor: '#C084FC',
  },
  {
    id: 'solar-gold',
    name: 'SOLAR GOLD',
    swatch: ['#B45309', '#FACC15', '#FFFFFF'],
    palette: { W: '#FEF9C3', S: '#D97706', C: '#38E8FF', R: '#FACC15' },
    thrusterColor: '#FACC15',
  },
  {
    id: 'crimson-core',
    name: 'CRIMSON CORE',
    swatch: ['#991B1B', '#EF4444', '#FDE047'],
    palette: { W: '#FFE4E6', S: '#BE123C', C: '#FDE047', R: '#FB7185' },
    thrusterColor: '#EF4444',
  },
  {
    id: 'matrix-emerald',
    name: 'MATRIX JADE',
    swatch: ['#15803D', '#4ADE80', '#38E8FF'],
    palette: { W: '#DCFCE7', S: '#15803D', C: '#38E8FF', R: '#4ADE80' },
    thrusterColor: '#4ADE80',
  },
  {
    id: 'arctic-frost',
    name: 'ARCTIC FROST',
    swatch: ['#0369A1', '#BAE6FD', '#FFFFFF'],
    palette: { W: '#FFFFFF', S: '#38BDF8', C: '#67E8F9', R: '#E0F2FE' },
    thrusterColor: '#BAE6FD',
  },
  {
    id: 'prismatic-aura',
    name: 'PRISMATIC EDGE',
    swatch: ['#EC4899', '#FACC15', '#38E8FF'],
    palette: { W: '#FFFFFF', S: '#7C3AED', C: '#38E8FF', R: '#EC4899' },
    thrusterColor: '#F472B6',
  },
];

export const THRUSTER_OVERRIDE_OPTIONS: { id: ThrusterOverrideId; name: string; color: string }[] = [
  { id: 'stock', name: 'SHIP DEFAULT', color: '#94A3B8' },
  { id: 'twin-lance', name: 'ION LANCE', color: '#38E8FF' },
  { id: 'solar-ribbon', name: 'CORONA RIBBON', color: '#FB923C' },
  { id: 'heavy-core', name: 'SIEGE PLUME', color: '#EF4444' },
  { id: 'void-helix', name: 'VOID HELIX', color: '#C084FC' },
  { id: 'halo-ring', name: 'HALO RING', color: '#4ADE80' },
  { id: 'rainbow-nyan', name: 'PRISM RAINBOW', color: '#FACC15' },
];

export interface BestiaryEntry {
  seen: number;
  kills: number;
}

export interface BestiaryState {
  enemies: Record<string, BestiaryEntry>;
  bosses: Record<string, BestiaryEntry>;
}

export function sanitizeCallsign(raw: string | undefined | null): string {
  const cleaned = (raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);
  if (cleaned.length >= 3) return cleaned;
  return 'SIGNAL-01';
}

export interface CloudLeaderboardRecord {
  uid: string;
  callsign: string;
  highScore: number;
  bestWave: number;
  dailyDate: string;
  dailyScore: number;
  dailyWave: number;
  campaignsCleared: number;
  skinId: string;
}

export const RAINBOW_FLAME_COLORS = [
  '#FF2D37',
  '#FFA023',
  '#FFF037',
  '#41EB5F',
  '#37AFFF',
  '#AF55FF',
] as const;

export interface ShipSkin {
  index: number;
  id: SkinId;
  name: string;
  subtitle: string;
  chassis: string;
  tribute?: string;
  weeklyExclusive?: boolean;
  rainbowThrust?: boolean;
  iridescent?: boolean;
  matrix: string[];
  palette: ShipPalette;
  thrusterColor: string;
  price: number;
  specialAbility?: { name: string; desc: string };
}

// 15 Distinct 15x14 Pixel-Art Chassis Grids (normalized '0' -> 'O')
const HULL_DEFAULT = [
  '.......O.......',
  '......OWO......',
  '......OWO......',
  '.....OWCWO.....',
  '.....OWCWO.....',
  '....OWCCCWO....',
  '...OOWWWWSOO...',
  '..OOWWWWWWROO..',
  '.OOWSWWWWWWSOO.',
  'OORWWWSWWSWWROO',
  'OCWWWWWWWWWWWCO',
  'OOWW.OWWWO.WWOO',
  'OO...OWWWO...OO',
  '......OOO......',
];

const HULL_HEAVY = [
  '.......O.......',
  '......OWO......',
  '....O.OWO.O....',
  '....OWCCCWO....',
  '...OOWCCCWOO...',
  '..OOWWWWWWWOO..',
  '.OOWSWWWWWWSOO.',
  'OORWWWSWWSWWROO',
  'OCWWWWWWWWWWWCO',
  'OCWWRWWWWWRWWCO',
  'OOWW.OWWWO.WWOO',
  'OO...OWWWO...OO',
  '.....O...O.....',
  '...............',
];

const HULL_NYAN = [
  '..OO.........OO..',
  '.OGSO.......OSGO.',
  '.OGGSOOOOOOOSGGO.',
  '.OGGGGGGGGGGGGGO.',
  '.OGGWEGGGGGGWEGO.',
  '.OGGEEGGEGGEEGGO.',
  '.OOSGGGEGEGGGSOO.',
  '..OTTTTTTTTTTTO..',
  '.OTBPPPPPPPPPBTO.',
  'OGBPPCPPRPPSPPBGO',
  'OOBPSPPPPPPPCRBOO',
  '.OBPPPRPPPSPPPBO.',
  '.OTBPPPPCPPPPBTO.',
  '..OTTTTTTTTTTTO..',
  '..OOGG.OOO.GGOO..',
  '...OO..OGO..OO...',
];

const HULL_INVADER = [
  '...O.......O...',
  '...OO.....OO...',
  '...OSOOOOOSO...',
  '..OSSWWWWWSSO..',
  '.OSSWCWWWCWSSO.',
  'OSSSWWWWWWWSSSO',
  'OS.OSSWWWSSO.SO',
  'O..OSSOOOSSO..O',
  '...O.......O...',
  '...O.OO.OO.O...',
  '..O..O...O..O..',
  '...............',
  '...............',
  '...............',
];

const HULL_VIPER = [
  '.O...........O.',
  '.OWO.......OWO.',
  '.OWCO.....OCWWO',
  '.OWWO.OOO.OWWWO',
  '..OWWOOWOOWWWO.',
  '..OWWSWWWSWWO..',
  '..OOWWWCWWWOO..',
  '...OOWWCWWOO...',
  '....OWWWWWO....',
  '....OOWWWOO....',
  '...OOW.O.WOO...',
  '...OO.....OO...',
  '...............',
  '...............',
];

const HULL_ARWING = [
  '.......O.......',
  '......OWO......',
  '.....OWCWO.....',
  '....OOWWWOO....',
  'O...OWWSWWO...O',
  'OC..OWWWWWO..CO',
  '.OWOOWWWWWOOWO.',
  '.OWWWWWCWWWWWO.',
  'OOWWSWWCWWWSWWO',
  'OWW..OWWWO..WWO',
  'OR...OWWWO...RO',
  'O....O.O.O....O',
  '...............',
  '...............',
];

const HULL_FALCON = [
  '......OOO......',
  '.....OWWWO.....',
  '.....OWCWO.....',
  '....OWCCCWO....',
  '...OOWWWWWOO...',
  '..OOWWSWSWWOO..',
  '.OOWWWWWWWWWOO.',
  'OORWWWWWWWWWR0O'.replace(/0/g, 'O'),
  'OWWWWWCWCWWWWWO',
  'OOWWWSWWWSWWWOO',
  'OO..OOWWWOO..OO',
  '.....O...O.....',
  '...............',
  '...............',
];

const HULL_TRIDENT = [
  '..O....O....O..',
  '..OC...W...CO..',
  '..OWO.OWO.OWO..',
  '.OWWOOWCWOWWWO.',
  '.OWSWWWWWWSWWO.',
  '.OWWWWWWWWWWWOO',
  '.OOWWSSSSSWWOO.',
  '..OOWWWCWWWOO..',
  '...OOWWWWWOO...',
  '....OOWWWOO....',
  '....OOWWWOO....',
  '...OOW.O.WOO...',
  '...OO.....OO...',
  '...............',
];

const HULL_SAUCER = [
  '...............',
  '....OOOOOOO....',
  '..OOWSSSSSWOO..',
  '.OWWCCCCCCWWWO.',
  'OWWCCWWWWWWCCWO',
  'OWWWWWWWWWWWWWO',
  'OOCWCWWWWWCWCOO',
  '.OOWWWWWWWWWOO.',
  '..OOOWWWWWOOO..',
  '....O.O.O.O....',
  '...............',
  '...............',
  '...............',
  '...............',
];

const HULL_PHOENIX = [
  '.......O.......',
  '..O...OWO...O..',
  '.OWO..OWO..OWO.',
  'OWWWOOWCWOOWWWO',
  'OWWWSWWCWWWSWWO',
  '.OWWWWWWWWWWWOO',
  '..OOWWCCCWWOO..',
  '.OOWWSWWWSWWOO.',
  'OWWW.OWWWO.WWWO',
  'OR...OWWWO...RO',
  'O....O...O....O',
  '...............',
  '...............',
  '...............',
];

const HULL_KATANA = [
  '.......O.......',
  '.......W.......',
  '......OWO......',
  '......OWO......',
  '.....OWCWO.....',
  '.....OWCWO.....',
  '.....OWWWO.....',
  '....OOWWWOO....',
  '....OWWCWWO....',
  '...OOWWWWWWOO..',
  '..OOWWWWWWWWOO.',
  '..OOW.OWO.WOO..',
  '..OO..OOO..OO..',
  '...............',
];

const HULL_STEALTH = [
  '.......O.......',
  '......OWO......',
  '.....OWCWO.....',
  '....OWCCCWO....',
  '...OOWWWWWOO...',
  '..OOWWSWSWWOO..',
  '.OOWWWWWWWWWOO.',
  'OORWWWWWWWWWR0O'.replace(/0/g, 'O'),
  'OWWWWWCWCWWWWWO',
  'OOWWWSWWWSWWWOO',
  'OO..OOWWWOO..OO',
  '.....O...O.....',
  '...............',
  '...............',
];

const HULL_WYVERN = [
  '.......O.......',
  '......OWO......',
  '..O...OWO...O..',
  '.OWO.OWCWO.OWO.',
  '.OWWOOWCWOOWWO.',
  'OOWWSWWCWWSWWOO',
  'ORWWWWWWWWWWWRO',
  'OOWSWWWWWWWSWOO',
  '.O..OWWSWWO..O.',
  '....OWWWWWO....',
  '...OOW.O.WOO...',
  '..OOW..O..WOO..',
  '..OO.......OO..',
  '...............',
];

const HULL_AEGIS = [
  '....O.....O....',
  '...OWO...OWO...',
  '...OWO.O.OWO...',
  '..OOWOOWOOWOO..',
  '..OWWWWWWWWWO..',
  '.OOWSWCCCWSWOO.',
  'OORWWCCCCCWWROO',
  'OCWWWWCCCWWWWCO',
  'OOWSWWWWWWWSWOO',
  '.OOWW.OWO.WWOO.',
  '.OOW..OWO..WOO.',
  '.OO...OOO...OO.',
  '...............',
  '...............',
];

const HULL_R9 = [
  '......OOO......',
  '.....OCCCO.....',
  '......OWO......',
  '.....OWWWO.....',
  '....OWCCCWO....',
  '...OOWCCCWOO...',
  '..OOWWSWSWWOO..',
  '.OORWWWWWWWROO.',
  'OORWWWWWWWWWROO',
  'OOWSWWWSWWWSWOO',
  '.OO.OWWWWWO.OO.',
  '....OWW.WWO....',
  '....OO...OO....',
  '...............',
];

const HULL_SAMUS = [
  '.....OOOOO.....',
  '....OSSSSSO....',
  '...OSWCCCWSO...',
  '..OOWCCCCCWOO..',
  '.OORWWWWWWWROO.',
  'OOSWWWSWSWWWSOO',
  'OOWWWWWWWWWWWOO',
  'OORWSSWWWSSWROO',
  '.OOWWWWWWWWWOO.',
  '.OOSWW.O.WWSOO.',
  '..OOW..O..WOO..',
  '..OOS..O..SOO..',
  '...OO.....OO...',
  '...............',
];

const HULL_PACMAN = [
  '....OOOOOOO....',
  '..OOWWWWWWWOO..',
  '.OWW.WWWWW.WWO.',
  '.OWW.WWWWW.WWO.',
  'OWWW.OWWWO.WWWO',
  'OWW..OWWWO..WWO',
  'OWW...OWO...WWO',
  'OWWS...O...SWWO',
  'OWWSS..C..SSWWO',
  '.OWSSSCCCSSSWO.',
  '.OOWSSRRRSSWOO.',
  '..OOWWWWWWWOO..',
  '...OOW...WOO...',
  '....OO...OO....',
];

const HULL_BOMBER = [
  '..O....O....O..',
  '..OC..OWO..CO..',
  '..OWOOWCWOOWO..',
  '.OOWOWCCCWOWOO.',
  '.OWSSWWWWWWSSWO',
  'OORWWWWWWWWWWRO',
  'OCWWWSWWWSWWWCO',
  'OOWWWWWWWWWWWOO',
  '.OOWSWWCWWSWOO.',
  '..OOWWWWWWWOO..',
  '...OOWWWWWWOO..',
  '...OOW.O.WOO...',
  '...OO.....OO...',
  '...............',
];

const HULL_EPOCH = [
  '..O.........O..',
  '..OR...O...RO..',
  '..OWO.OWO.OWO..',
  '.OWWSOWCWOSWWO.',
  '.OWWWWCCCWWWWO.',
  'OOWSWWWCWWWSWOO',
  'ORWWWWCCCWWWWRO',
  'OOWWWWWWWWWWWOO',
  '.OOWSWWWWWSWOO.',
  '..OOWSWWWWSOO..',
  '...OOWWWWWWOO..',
  '...OOW.O.WOO...',
  '....OO...OO....',
  '...............',
];

const HULL_SOULBREAKER = [
  '.O.....O.....O.',
  '.OR...OWO...RO.',
  '.OWO.OWCWO.OWO.',
  'OOWWOWCCCWOWWOO',
  'ORWWSWCCCWSWWRO',
  'OOWWWCCCCCWWWOO',
  '.OOWWWCCCWWWOO.',
  'OOWSWWWCWWWSWOO',
  'OCWWSSWWWSSWWCO',
  '.OOWWWWWWWWWOO.',
  '..OOWW.O.WWOO..',
  '..OOW..O..WOO..',
  '...OO.....OO...',
  '...............',
];

interface SkinSpec {
  id: string;
  name: string;
  subtitle: string;
  chassis: string;
  tribute?: string;
  weeklyExclusive?: boolean;
  rainbowThrust?: boolean;
  iridescent?: boolean;
  matrix: string[];
  palette: ShipPalette;
  thrusterColor: string;
  price: number;
  specialAbility?: { name: string; desc: string };
}

// 100-Skin Roster (Iconic #01 Flagship Starter + Every 10th Skin Tribute Legend)
const RAW_SKINS: SkinSpec[] = [
  // #01 ICONIC FLAGSHIP STARTER: VANGUARD
  {
    id: 'VANGUARD',
    name: 'VANGUARD',
    subtitle: 'SOULBREAKER FLAGSHIP MK-I',
    chassis: 'STARTER #01',
    matrix: HULL_DEFAULT,
    palette: { O: '#1D2C7A', W: '#F5FAFF', S: '#6C8BFF', C: '#00F5FF', R: '#FF2E6E' },
    thrusterColor: '#00F5FF',
    price: 0,
  },
  // #02 - #09 LAUNCH SQUADRON (HIGH-CONTRAST FLASHY DUO/TRI-TONES)
  {
    id: 'CRIMSON',
    name: 'CRIMSON',
    subtitle: 'RUBY & MOLTEN GOLD WING',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#5E0824', W: '#FF2153', S: '#FFB81C', C: '#2BFFF6', R: '#FFF9B8' },
    thrusterColor: '#FF4729',
    price: 320,
  },
  {
    id: 'EMERALD',
    name: 'EMERALD',
    subtitle: 'MINT JADE & FUCHSIA ION',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#074F3B', W: '#2BFF9C', S: '#009EFF', C: '#FFEE29', R: '#FF38B8' },
    thrusterColor: '#2BFF9C',
    price: 380,
  },
  {
    id: 'COBALT',
    name: 'COBALT',
    subtitle: 'SKY ELECTRIC & VIOLET PURSUIT',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#141A75', W: '#33D1FF', S: '#7A2EFF', C: '#FF9424', R: '#FFF599' },
    thrusterColor: '#56D6FF',
    price: 450,
  },
  {
    id: 'SOLAR',
    name: 'SOLAR',
    subtitle: 'TANGERINE & HOT ROSE FLARE',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#5E130B', W: '#FF8D1A', S: '#F01872', C: '#B8FF24', R: '#FFF99E' },
    thrusterColor: '#FFB428',
    price: 520,
  },
  {
    id: 'TRIDENT',
    name: 'TRIDENT',
    subtitle: 'AQUA REEF & CORAL LANCE',
    chassis: 'TRIDENT HULL',
    matrix: HULL_TRIDENT,
    palette: { O: '#084D61', W: '#45FFE8', S: '#FF4B6E', C: '#FFE233', R: '#D680FF' },
    thrusterColor: '#45FFE8',
    price: 620,
  },
  {
    id: 'RED BARON',
    name: 'RED BARON',
    subtitle: 'CHERRY SCARLET & IVORY ACE',
    chassis: 'ARWING HULL',
    matrix: HULL_ARWING,
    palette: { O: '#59081A', W: '#F21D41', S: '#FFE7BD', C: '#3CF0FF', R: '#FFCC29' },
    thrusterColor: '#FF9E2C',
    price: 720,
  },
  {
    id: 'AMETHYST',
    name: 'AMETHYST',
    subtitle: 'ORCHID PRISM & TURQUOISE',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#480C73', W: '#F26BFF', S: '#00C4EB', C: '#FFF452', R: '#5EFFAE' },
    thrusterColor: '#F26BFF',
    price: 850,
  },
  {
    id: 'NIGHTHAWK',
    name: 'NIGHTHAWK',
    subtitle: 'STEALTH OBSIDIAN & LASER RED',
    chassis: 'STEALTH HULL',
    matrix: HULL_STEALTH,
    palette: { O: '#0A0B14', W: '#28304D', S: '#D91448', C: '#FF2957', R: '#FFC400' },
    thrusterColor: '#FF2957',
    price: 950,
  },

  // #10 TRIBUTE 1: SPACE INVADERS (INVADER-78)
  {
    id: 'INVADER-78',
    name: 'INVADER-78',
    subtitle: 'ARCADE SECTOR 1978',
    chassis: 'TRIBUTE #10',
    tribute: 'SPACE INVADERS',
    matrix: HULL_INVADER,
    palette: { O: '#0E471E', W: '#F0FFF4', S: '#5EFF85', C: '#2BFF66', R: '#FFE140' },
    thrusterColor: '#4BFF7D',
    price: 6000,
    specialAbility: {
      name: 'ARCADE GRAZE',
      desc: 'Grazing enemy shots grants +40% Nova charge & +1 bonus CR.',
    },
  },

  // #11 - #19
  {
    id: 'PHANTOM',
    name: 'PHANTOM',
    subtitle: 'PERIWINKLE & NEON JADE',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#1E1866', W: '#A8BAFF', S: '#12D691', C: '#FF45C4', R: '#E6FFFF' },
    thrusterColor: '#12D691',
    price: 1050,
  },
  {
    id: 'VENOM',
    name: 'VENOM',
    subtitle: 'CHARTREUSE & PLUM VIPER',
    chassis: 'KATANA HULL',
    matrix: HULL_KATANA,
    palette: { O: '#300A54', W: '#CCFF1A', S: '#8017D6', C: '#FF1F92', R: '#24FFF0' },
    thrusterColor: '#CCFF1A',
    price: 1150,
  },
  {
    id: 'GOLDWING',
    name: 'GOLDWING',
    subtitle: 'IMPERIAL GOLD & SAPPHIRE',
    chassis: 'DEFAULT HULL',
    matrix: HULL_DEFAULT,
    palette: { O: '#613605', W: '#FFDA3D', S: '#1E55FF', C: '#FF2E63', R: '#FFFBE6' },
    thrusterColor: '#FFDA3D',
    price: 1350,
  },
  {
    id: 'BLOOD MOON',
    name: 'BLOOD MOON',
    subtitle: 'CRIMSON CORAL & PLUM ECLIPSE',
    chassis: 'VIPER HULL',
    matrix: HULL_VIPER,
    palette: { O: '#42051C', W: '#FF3662', S: '#5A1485', C: '#FFB940', R: '#C7FAFF' },
    thrusterColor: '#FF3662',
    price: 1450,
  },
  // #15 BONUS TRIBUTE: GRADIUS VIC VIPER
  {
    id: 'VIC VIPER',
    name: 'VIC VIPER',
    subtitle: 'DESTROY THEM ALL!',
    chassis: 'TRIBUTE #15',
    tribute: 'GRADIUS',
    matrix: HULL_VIPER,
    palette: { O: '#132763', W: '#F7FAFF', S: '#3885FF', C: '#FF2E4C', R: '#FFD93D' },
    thrusterColor: '#5AC3FF',
    price: 8500,
    specialAbility: {
      name: 'OPTION DRONE',
      desc: 'Deploys a Gradius Option orb that fires extra lasers every 2nd shot.',
    },
  },
  {
    id: 'CYBERPUNK',
    name: 'CYBERPUNK',
    subtitle: 'SYNTH MAGENTA & LASER LEMON',
    chassis: 'HEAVY HULL',
    iridescent: true,
    matrix: HULL_HEAVY,
    palette: { O: '#3B0659', W: '#FF1FA3', S: '#FFE600', C: '#00FFF5', R: '#6EFF2E' },
    thrusterColor: '#FF1FA3',
    price: 1550,
  },
  {
    id: 'X-STRIKER',
    name: 'X-STRIKER',
    subtitle: 'PEARL & TANGERINE SHOCK',
    chassis: 'ARWING HULL',
    matrix: HULL_ARWING,
    palette: { O: '#152B6E', W: '#F5FAFF', S: '#FF6F1F', C: '#14FFEC', R: '#FF294F' },
    thrusterColor: '#FF8A29',
    price: 1650,
  },
  {
    id: 'AREA 51',
    name: 'AREA 51',
    subtitle: 'CHROME LILAC & ALIEN NEON',
    chassis: 'SAUCER HULL',
    matrix: HULL_SAUCER,
    palette: { O: '#0D434D', W: '#C7D3F5', S: '#2BFF72', C: '#D9FF2E', R: '#FF4AD9' },
    thrusterColor: '#2BFF72',
    price: 1750,
  },
  {
    id: 'INFERNO',
    name: 'INFERNO',
    subtitle: 'MAGMA EMBER & FROST FLAME',
    chassis: 'HEAVY HULL',
    matrix: HULL_HEAVY,
    palette: { O: '#4D0E08', W: '#FF501A', S: '#1EB8FF', C: '#FFF45C', R: '#CA4DFF' },
    thrusterColor: '#FF6B1A',
    price: 1850,
  },

  // #20 TRIBUTE 3: STAR FOX 64 ARWING
  {
    id: 'ARWING-64',
    name: 'ARWING-64',
    subtitle: 'DO A BARREL ROLL!',
    chassis: 'TRIBUTE #20',
    tribute: 'STAR FOX 64',
    matrix: HULL_ARWING,
    palette: { O: '#152B6E', W: '#F8FBFF', S: '#2975FF', C: '#45EAFF', R: '#FF334B' },
    thrusterColor: '#50F0FF',
    price: 10500,
    specialAbility: {
      name: 'BARREL ROLL PULSE',
      desc: 'Dashing emits a 120px shockwave that clears nearby bullets & grazes close foes.',
    },
  },

  // #21 - #29
  {
    id: 'RONIN',
    name: 'RONIN',
    subtitle: 'SAKURA CREAM & VERMILION',
    chassis: 'KATANA HULL',
    matrix: HULL_KATANA,
    palette: { O: '#4A0C24', W: '#FFE8EE', S: '#FF2E54', C: '#42FFF2', R: '#FFD230' },
    thrusterColor: '#FF4772',
    price: 2100,
  },
  {
    id: 'FROSTBITE',
    name: 'FROSTBITE',
    subtitle: 'GLACIER MINT & BERRY ICE',
    chassis: 'HEAVY HULL',
    matrix: HULL_HEAVY,
    palette: { O: '#0A4469', W: '#BFFFFA', S: '#D94DFF', C: '#FFFFFF', R: '#FFE633' },
    thrusterColor: '#8CF7FF',
    price: 2250,
  },
  {
    id: 'PHOENIX',
    name: 'PHOENIX',
    subtitle: 'FIREBIRD GOLD & VIOLET PLUME',
    chassis: 'PHOENIX HULL',
    matrix: HULL_PHOENIX,
    palette: { O: '#59120A', W: '#FF941F', S: '#911EFF', C: '#FFF466', R: '#47FFD9' },
    thrusterColor: '#FF9E29',
    price: 2400,
  },
  {
    id: 'VOIDWALKER',
    name: 'VOIDWALKER',
    subtitle: 'OBSIDIAN & NEON ORCHID',
    chassis: 'HEAVY HULL',
    matrix: HULL_HEAVY,
    palette: { O: '#080412', W: '#221540', S: '#FF29D4', C: '#42FFFA', R: '#FFD429' },
    thrusterColor: '#FF29D4',
    price: 2550,
  },
  {
    id: 'ARC VOLT',
    name: 'ARC VOLT',
    subtitle: 'CANARY & ULTRAMARINE SPARK',
    chassis: 'TRIDENT HULL',
    matrix: HULL_TRIDENT,
    palette: { O: '#10226E', W: '#FFEE1A', S: '#0073FF', C: '#FF2E9C', R: '#4DFFAF' },
    thrusterColor: '#FFEE1A',
    price: 2700,
  },
  {
    id: 'VALKYRIE',
    name: 'VALKYRIE',
    subtitle: 'PEARL BLUSH & EMERALD WING',
    chassis: 'PHOENIX HULL',
    matrix: HULL_PHOENIX,
    palette: { O: '#52113B', W: '#FFF0F7', S: '#00D992', C: '#FFD94A', R: '#FF479D' },
    thrusterColor: '#FF70B8',
    price: 2850,
  },
  {
    id: 'OMEGA',
    name: 'OMEGA',
    subtitle: 'SILVER TITAN & CRIMSON GOLD',
    chassis: 'HEAVY HULL',
    matrix: HULL_HEAVY,
    palette: { O: '#2E1A59', W: '#E6F0FF', S: '#FF264E', C: '#FFE033', R: '#24FFF0' },
    thrusterColor: '#FF264E',
    price: 3000,
  },
  {
    id: 'ECLIPSE',
    name: 'ECLIPSE',
    subtitle: 'UMBRA CORONA & AMBER RING',
    chassis: 'VIPER HULL',
    matrix: HULL_VIPER,
    palette: { O: '#090612', W: '#1C1630', S: '#FF7A14', C: '#FFF478', R: '#29E8FF' },
    thrusterColor: '#FF8E26',
    price: 3200,
  },
  {
    id: 'NEBULA',
    name: 'NEBULA',
    subtitle: 'BUBBLEGUM & CARIBBEAN DRIFT',
    chassis: 'STEALTH HULL',
    iridescent: true,
    matrix: HULL_STEALTH,
    palette: { O: '#3D0F6E', W: '#FF75D8', S: '#00D4B8', C: '#FFF55A', R: '#9478FF' },
    thrusterColor: '#FF75D8',
    price: 3400,
  },

  // #30 TRIBUTE 4: F-ZERO BLUE FALCON
  {
    id: 'BLUE FALCON',
    name: 'BLUE FALCON',
    subtitle: 'YOU GOT BOOST POWER!',
    chassis: 'TRIBUTE #30',
    tribute: 'F-ZERO',
    matrix: HULL_FALCON,
    palette: { O: '#10226B', W: '#F7FAFF', S: '#1F5EFF', C: '#FFE138', R: '#FF2E54' },
    thrusterColor: '#FFE141',
    price: 12500,
    specialAbility: {
      name: 'BOOST MAGNET',
      desc: '1.6x pickup magnet, +20% bonus credits & +15% faster Dash recharge.',
    },
  },

  // #31 - #38
  {
    id: 'SUPERNOVA',
    name: 'SUPERNOVA',
    subtitle: 'CREAMSICLE & COSMIC TEAL',
    chassis: 'HEAVY HULL',
    matrix: HULL_HEAVY,
    palette: { O: '#4E1D0C', W: '#FFF2BD', S: '#FF5C33', C: '#14FFE8', R: '#FF38C7' },
    thrusterColor: '#FF7A33',
    price: 3800,
  },
  {
    id: 'CHRONOS',
    name: 'CHRONOS',
    subtitle: 'BRONZE COPPER & JADE DIAL',
    chassis: 'SAUCER HULL',
    matrix: HULL_SAUCER,
    palette: { O: '#542B0B', W: '#F2AE52', S: '#00C49A', C: '#4DF5FF', R: '#FF4778' },
    thrusterColor: '#00E6B4',
    price: 4100,
  },
  {
    id: 'ASTRAL',
    name: 'ASTRAL',
    subtitle: 'INDIGO & PEACH CONSTELLATION',
    chassis: 'ARWING HULL',
    matrix: HULL_ARWING,
    palette: { O: '#1B1D73', W: '#5C6EFF', S: '#FF9E75', C: '#F0FFFF', R: '#FFE63B' },
    thrusterColor: '#FF9E75',
    price: 4400,
  },
  {
    id: 'BLACKHOLE',
    name: 'BLACKHOLE',
    subtitle: 'EVENT HORIZON & ULTRAVIOLET',
    chassis: 'SAUCER HULL',
    matrix: HULL_SAUCER,
    palette: { O: '#06030D', W: '#140D24', S: '#9E29FF', C: '#FF3BE8', R: '#38FAFF' },
    thrusterColor: '#BE4BFF',
    price: 4700,
  },
  {
    id: 'SERAPHIM',
    name: 'SERAPHIM',
    subtitle: 'LILY WHITE & CITRUS ARCH',
    chassis: 'PHOENIX HULL',
    matrix: HULL_PHOENIX,
    palette: { O: '#193D7A', W: '#FFFFFF', S: '#A3FF47', C: '#FFD93D', R: '#FF47A3' },
    thrusterColor: '#A3FF47',
    price: 5100,
  },
  {
    id: 'CELESTIAL',
    name: 'CELESTIAL',
    subtitle: 'SEAFOAM & LAVENDER STARSHIP',
    chassis: 'HEAVY HULL',
    iridescent: true,
    matrix: HULL_HEAVY,
    palette: { O: '#1D2E75', W: '#7AFFDB', S: '#C878FF', C: '#FFFFFF', R: '#FFCF38' },
    thrusterColor: '#7AFFDB',
    price: 5500,
  },
  {
    id: 'HYPERION',
    name: 'HYPERION',
    subtitle: 'IRIDESCENT PRISM LANCE',
    chassis: 'TRIDENT HULL',
    iridescent: true,
    matrix: HULL_TRIDENT,
    palette: { O: '#3B0E6E', W: '#EAF2FF', S: '#FF36B2', C: '#24FFF5', R: '#FFE629' },
    thrusterColor: '#FF36B2',
    price: 6000,
  },
  {
    id: 'STAR GOD',
    name: 'STAR GOD',
    subtitle: 'SUN KING GOLD & RUBY PLUME',
    chassis: 'KATANA HULL',
    iridescent: true,
    matrix: HULL_KATANA,
    palette: { O: '#592808', W: '#FFE854', S: '#FF296D', C: '#47FFF3', R: '#C273FF' },
    thrusterColor: '#FFE854',
    price: 6500,
  },

  // #39 WEEKLY SUPPLY DROP SHIP
  {
    id: 'SOUL GUARD',
    name: 'SOUL GUARD',
    subtitle: 'WEEKLY DROP GUARDIAN',
    chassis: 'HEAVY HULL',
    weeklyExclusive: true,
    matrix: HULL_HEAVY,
    palette: { O: '#16316E', W: '#FFFFFF', S: '#47D1FF', C: '#38FFF2', R: '#FFD93D' },
    thrusterColor: '#4BF5FF',
    price: 0,
    specialAbility: {
      name: 'SOUL AEGIS',
      desc: 'Unlocked via Weekly Supply Drops. Starts each sector with brief phase shielding.',
    },
  },

  // #40 TRIBUTE 5: NYAN CAT
  {
    id: 'NYAN CAT',
    name: 'NYAN CAT',
    subtitle: 'NYA NYA NYA NYA NYA!',
    chassis: 'TRIBUTE #40',
    tribute: 'NYAN CAT',
    rainbowThrust: true,
    iridescent: true,
    matrix: HULL_NYAN,
    palette: {
      O: '#24143B',
      B: '#F8C97E',
      T: '#DC9242',
      P: '#FF9AD5',
      S: '#FF2E8B',
      G: '#A4AAB8',
      W: '#FFFFFF',
      E: '#11131C',
      C: '#38E8FF',
      R: '#FFE135',
    },
    thrusterColor: '#FFF037',
    price: 15000,
    specialAbility: {
      name: 'RAINBOW WARP',
      desc: 'Fires rainbow bolts with a triple prism burst every 3rd shot & a light spark trail.',
    },
  },

  // #41 - #49 ENDGAME SQUADRON
  {
    id: 'KRAKEN',
    name: 'KRAKEN',
    subtitle: 'BIOLUME TEAL & TENTACLE ROSE',
    chassis: 'AEGIS HULL',
    matrix: HULL_AEGIS,
    palette: { O: '#084D47', W: '#24FFD4', S: '#FF3697', C: '#FFEE47', R: '#9C70FF' },
    thrusterColor: '#24FFD4',
    price: 6800,
  },
  {
    id: 'SUNBREAKER',
    name: 'SUNBREAKER',
    subtitle: 'AMBER FORGE & ROYAL COBALT',
    chassis: 'WYVERN HULL',
    matrix: HULL_WYVERN,
    palette: { O: '#5C1B08', W: '#FFCF4D', S: '#2E5CFF', C: '#FF3654', R: '#73FFF3' },
    thrusterColor: '#FF9B24',
    price: 7300,
  },
  {
    id: 'SHIVER',
    name: 'SHIVER',
    subtitle: 'GLACIAL ICE & CORAL FROST',
    chassis: 'KATANA HULL',
    matrix: HULL_KATANA,
    palette: { O: '#0C3D6E', W: '#D9FBFF', S: '#FF6680', C: '#38FFF8', R: '#FFE84D' },
    thrusterColor: '#38FFF8',
    price: 7800,
  },
  {
    id: 'BASILISK',
    name: 'BASILISK',
    subtitle: 'ACID KIWI & CRIMSON FANG',
    chassis: 'WYVERN HULL',
    matrix: HULL_WYVERN,
    palette: { O: '#1F4A08', W: '#BFFF29', S: '#FF1F5A', C: '#FFE838', R: '#24F2FF' },
    thrusterColor: '#BFFF29',
    price: 8300,
  },
  {
    id: 'SPECTRE',
    name: 'SPECTRE',
    subtitle: 'MIST LILAC & SUNFLOWER PHASE',
    chassis: 'STEALTH HULL',
    matrix: HULL_STEALTH,
    palette: { O: '#2D1A69', W: '#E0C7FF', S: '#FFB829', C: '#38FFE6', R: '#FF3BA7' },
    thrusterColor: '#38FFE6',
    price: 8800,
  },
  {
    id: 'METEOR',
    name: 'METEOR',
    subtitle: 'COPPER BASALT & PLASMA LIME',
    chassis: 'AEGIS HULL',
    matrix: HULL_AEGIS,
    palette: { O: '#4D1C0B', W: '#D97B4A', S: '#FF2E2E', C: '#C2FF29', R: '#42EBFF' },
    thrusterColor: '#FF7024',
    price: 9300,
  },
  {
    id: 'PRISMATIC',
    name: 'PRISMATIC',
    subtitle: 'FULL-SPECTRUM CRYSTAL WING',
    chassis: 'PHOENIX HULL',
    iridescent: true,
    matrix: HULL_PHOENIX,
    palette: { O: '#441273', W: '#FFFFFF', S: '#FF47D1', C: '#24FFE8', R: '#FFE629' },
    thrusterColor: '#FF47D1',
    price: 9800,
  },
  {
    id: 'OBSIDIAN',
    name: 'OBSIDIAN',
    subtitle: 'DARK MONOLITH & RUBY LASER',
    chassis: 'AEGIS HULL',
    matrix: HULL_AEGIS,
    palette: { O: '#06070F', W: '#252B42', S: '#FF1F5A', C: '#33FFF0', R: '#FFD429' },
    thrusterColor: '#FF1F5A',
    price: 10400,
  },
  {
    id: 'ZENITH',
    name: 'ZENITH',
    subtitle: 'AURORA PEARL & VIOLET CROWN',
    chassis: 'WYVERN HULL',
    iridescent: true,
    matrix: HULL_WYVERN,
    palette: { O: '#2B157A', W: '#FFF8FF', S: '#8B38FF', C: '#29FFF0', R: '#FFB81C' },
    thrusterColor: '#FFB81C',
    price: 11200,
  },

  // #50 TRIBUTE 6: R-TYPE R-9A ARROWHEAD
  {
    id: 'R-9A ARROW',
    name: 'R-9A ARROW',
    subtitle: 'BLAST OFF THE BYDO!',
    chassis: 'TRIBUTE #50',
    tribute: 'R-TYPE',
    matrix: HULL_R9,
    palette: { O: '#4A1024', W: '#FAF4E8', S: '#ED263D', C: '#38F5FF', R: '#FFB829' },
    thrusterColor: '#4BF5FF',
    price: 18000,
    specialAbility: {
      name: 'FORCE WAVE',
      desc: 'Every 3rd volley fires a heavy Force Pod bolt piercing 3 foes for 1.8x dmg.',
    },
  },

  // #51 - #59 ADVANCED SQUADRON (10 MILLION WILD COLOR COMBOS!)
  { id: 'NEO-VIPER', name: 'NEO-VIPER', subtitle: 'HYPER ELECTRIC SKY & NEON CORAL', chassis: 'VIPER HULL', matrix: HULL_VIPER, palette: { O: '#132878', W: '#24D6FF', S: '#FF3665', C: '#FFF229', R: '#6BFF9C' }, thrusterColor: '#FF3665', price: 11600 },
  { id: 'QUANTUM', name: 'QUANTUM', subtitle: 'ULTRAVIOLET & CITRUS MINT', chassis: 'PHOENIX HULL', iridescent: true, matrix: HULL_PHOENIX, palette: { O: '#3B096E', W: '#C766FF', S: '#2BFF88', C: '#FFE61A', R: '#FF298D' }, thrusterColor: '#2BFF88', price: 11900 },
  { id: 'SOLSTICE', name: 'SOLSTICE', subtitle: 'MANGO SUNSET & DEEP TURQUOISE', chassis: 'ARWING HULL', matrix: HULL_ARWING, palette: { O: '#5E1D0A', W: '#FFB726', S: '#00C9B8', C: '#FF2E7A', R: '#FFF99E' }, thrusterColor: '#FFB726', price: 12200 },
  { id: 'AETHER', name: 'AETHER', subtitle: 'GLACIER SKY & RASPBERRY ION', chassis: 'TRIDENT HULL', matrix: HULL_TRIDENT, palette: { O: '#0E436E', W: '#8CF0FF', S: '#E8176E', C: '#D4FF29', R: '#FFFFFF' }, thrusterColor: '#8CF0FF', price: 12600 },
  { id: 'VORTEX', name: 'VORTEX', subtitle: 'SPEARMINT & TANGERINE GYRO', chassis: 'SAUCER HULL', matrix: HULL_SAUCER, palette: { O: '#094F3C', W: '#42FFA8', S: '#FF6A1A', C: '#A15CFF', R: '#FFF24D' }, thrusterColor: '#FF6A1A', price: 13000 },
  { id: 'TITAN-51', name: 'TITAN-51', subtitle: 'PLATINUM & HOT CRIMSON ARMOR', chassis: 'HEAVY HULL', matrix: HULL_HEAVY, palette: { O: '#421226', W: '#DCE8F5', S: '#FF214D', C: '#19FFEC', R: '#FFD01A' }, thrusterColor: '#FF214D', price: 13400 },
  { id: 'VALIANT', name: 'VALIANT', subtitle: 'ROYAL COBALT & BUTTERCUP AEGIS', chassis: 'AEGIS HULL', matrix: HULL_AEGIS, palette: { O: '#10247A', W: '#478CFF', S: '#FFE133', C: '#24FFF0', R: '#FF4794' }, thrusterColor: '#FFE133', price: 13800 },
  { id: 'NEPTUNE', name: 'NEPTUNE', subtitle: 'SEAWEED JADE & ORCHID BLADE', chassis: 'KATANA HULL', matrix: HULL_KATANA, palette: { O: '#06474D', W: '#14EBCC', S: '#D938FF', C: '#FFF447', R: '#FF6347' }, thrusterColor: '#D938FF', price: 14200 },
  { id: 'SUPERNOVA-X', name: 'SUPERNOVA-X', subtitle: 'PLASMA VERMILION & AZURE', chassis: 'WYVERN HULL', iridescent: true, matrix: HULL_WYVERN, palette: { O: '#590E08', W: '#FF5A1F', S: '#2E7BFF', C: '#FFF73D', R: '#47FFBE' }, thrusterColor: '#FF5A1F', price: 14600 },

  // #60 TRIBUTE 7: METROID (SAMUS GUNSHIP)
  {
    id: 'SAMUS GUNSHIP',
    name: 'SAMUS GUNSHIP',
    subtitle: 'THE BOUNTY HUNTER RETURNS!',
    chassis: 'TRIBUTE #60',
    tribute: 'METROID',
    matrix: HULL_SAMUS,
    palette: { O: '#591A08', W: '#FFAE2B', S: '#C93818', C: '#38F5FF', R: '#5EFFCC' },
    thrusterColor: '#FF9E2C',
    price: 21500,
    specialAbility: {
      name: 'MORPH BOMB TRAIL',
      desc: 'Dashing drops a plasma morph bomb that detonates into a 110px shockwave.',
    },
  },

  // #61 - #69 ELITE INTERCEPTORS
  { id: 'CHRONOS-X', name: 'CHRONOS-X', subtitle: 'LEMON ZEST & PLUM CLOCKWORK', chassis: 'DEFAULT HULL', matrix: HULL_DEFAULT, palette: { O: '#42166E', W: '#FFE838', S: '#9D2BFF', C: '#14FFF0', R: '#FF3874' }, thrusterColor: '#FFE838', price: 15000 },
  { id: 'SOLARIS', name: 'SOLARIS', subtitle: 'PEACH CORAL & EMERALD DAWN', chassis: 'PHOENIX HULL', matrix: HULL_PHOENIX, palette: { O: '#591624', W: '#FF7D91', S: '#00D483', C: '#FFE847', R: '#42E8FF' }, thrusterColor: '#FF7D91', price: 15400 },
  { id: 'VOID-STRIKER', name: 'VOID-STRIKER', subtitle: 'DARK GRAPE & CYAN LASER', chassis: 'STEALTH HULL', matrix: HULL_STEALTH, palette: { O: '#1D084D', W: '#5A29CC', S: '#00F0FF', C: '#FF2EA8', R: '#C2FF29' }, thrusterColor: '#00F0FF', price: 15800 },
  { id: 'AEON', name: 'AEON', subtitle: 'TROPIC AQUA & MARIGOLD', chassis: 'TRIDENT HULL', matrix: HULL_TRIDENT, palette: { O: '#084D47', W: '#4FFFD4', S: '#FF8C19', C: '#FFFFFF', R: '#FF389C' }, thrusterColor: '#FF8C19', price: 16200 },
  { id: 'STELAR', name: 'STELAR', subtitle: 'STARFLOWER BLUE & BUBBLEGUM', chassis: 'ARWING HULL', matrix: HULL_ARWING, palette: { O: '#142378', W: '#38AEFF', S: '#FF52C8', C: '#FFF452', R: '#FFFFFF' }, thrusterColor: '#FF52C8', price: 16600 },
  { id: 'PULSAR', name: 'PULSAR', subtitle: 'LILAC NEON & KEY LIME DISC', chassis: 'SAUCER HULL', iridescent: true, matrix: HULL_SAUCER, palette: { O: '#3B0E6E', W: '#DE8CFF', S: '#99FF1A', C: '#24FFF5', R: '#FF2E6E' }, thrusterColor: '#99FF1A', price: 17000 },
  { id: 'QUASAR', name: 'QUASAR', subtitle: 'GARNET RUBY & ELECTRIC TEAL', chassis: 'HEAVY HULL', matrix: HULL_HEAVY, palette: { O: '#590720', W: '#FF295C', S: '#00E0C6', C: '#FFE833', R: '#D685FF' }, thrusterColor: '#FF295C', price: 17400 },
  { id: 'SUPER-SAUCER', name: 'SUPER-SAUCER', subtitle: 'PISTACHIO & WATERMELON UFO', chassis: 'SAUCER HULL', matrix: HULL_SAUCER, palette: { O: '#0E4F28', W: '#7AFF9E', S: '#FF3877', C: '#FFF038', R: '#38D4FF' }, thrusterColor: '#7AFF9E', price: 17800 },
  { id: 'HYPER-KATANA', name: 'HYPER-KATANA', subtitle: 'ELECTRIC INDIGO & COPPER EDGE', chassis: 'KATANA HULL', matrix: HULL_KATANA, palette: { O: '#1D1A75', W: '#7A8AFF', S: '#FF6B2B', C: '#24FFF5', R: '#FFE638' }, thrusterColor: '#24FFF5', price: 18200 },

  // #70 TRIBUTE 8: PAC-MAN (PAC-CHOMP)
  {
    id: 'PAC-CHOMP',
    name: 'PAC-CHOMP',
    subtitle: 'WAKAKAKA WAKAKAKA!',
    chassis: 'TRIBUTE #70',
    tribute: 'PAC-MAN',
    matrix: HULL_PACMAN,
    palette: { O: '#593B04', W: '#FFEB24', S: '#FF9B0A', C: '#29C7FF', R: '#FF3888' },
    thrusterColor: '#FFEB3B',
    price: 25000,
    specialAbility: {
      name: 'POWER PELLET FRENZY',
      desc: 'Collecting pickups triggers a 4s power pellet frenzy with contact vaporizing foes.',
    },
  },

  // #71 - #79 APEX DREADNOUGHTS
  { id: 'TITAN-X', name: 'TITAN-X', subtitle: 'GUNMETAL & NEON APRICOT', chassis: 'AEGIS HULL', matrix: HULL_AEGIS, palette: { O: '#1E2D59', W: '#A8BDD9', S: '#FF7D29', C: '#24FFF5', R: '#FF2E7A' }, thrusterColor: '#FF7D29', price: 18600 },
  { id: 'GOLIATH', name: 'GOLIATH', subtitle: 'BURNT BRONZE & ACID CYAN', chassis: 'HEAVY HULL', matrix: HULL_HEAVY, palette: { O: '#572009', W: '#FF8D38', S: '#1A78FF', C: '#4DFFE8', R: '#FFF247' }, thrusterColor: '#1A78FF', price: 19000 },
  { id: 'VANGUARD-X', name: 'VANGUARD-X', subtitle: 'FROST WHITE & EMERALD MK-II', chassis: 'ARWING HULL', matrix: HULL_ARWING, palette: { O: '#132A73', W: '#EDF7FF', S: '#1AE68A', C: '#FF3374', R: '#FFD429' }, thrusterColor: '#1AE68A', price: 19400 },
  { id: 'STORM-BREAKER', name: 'STORM-BREAKER', subtitle: 'CERULEAN & CANARY WYVERN', chassis: 'WYVERN HULL', matrix: HULL_WYVERN, palette: { O: '#0E3970', W: '#5CE1FF', S: '#FFD619', C: '#FF33A3', R: '#FFFFFF' }, thrusterColor: '#FFD619', price: 19800 },
  { id: 'GRAVITY-SLUG', name: 'GRAVITY-SLUG', subtitle: 'NEON ORCHID & TANGERINE MASS', chassis: 'DEFAULT HULL', matrix: HULL_DEFAULT, palette: { O: '#4E0C5E', W: '#F266FF', S: '#FF7A24', C: '#24FFF5', R: '#B8FF29' }, thrusterColor: '#F266FF', price: 20200 },
  { id: 'DIMENSION', name: 'DIMENSION', subtitle: 'CANDY ROSE & ULTRA MARINE', chassis: 'SAUCER HULL', iridescent: true, matrix: HULL_SAUCER, palette: { O: '#590C41', W: '#FF5CE6', S: '#295CFF', C: '#4DFFF0', R: '#FFE838' }, thrusterColor: '#FF5CE6', price: 20600 },
  { id: 'INTERLOPER', name: 'INTERLOPER', subtitle: 'PINK FLAMINGO & MINT VIPER', chassis: 'VIPER HULL', matrix: HULL_VIPER, palette: { O: '#5E0B2D', W: '#FF75A8', S: '#2EFFB8', C: '#FFE129', R: '#42C7FF' }, thrusterColor: '#FF75A8', price: 21000 },
  { id: 'NEXUS', name: 'NEXUS', subtitle: 'LIMEADE & DEEP MAGENTA', chassis: 'AEGIS HULL', matrix: HULL_AEGIS, palette: { O: '#114D24', W: '#4FFF7A', S: '#D91EFF', C: '#FFE829', R: '#33F0FF' }, thrusterColor: '#4FFF7A', price: 21400 },
  { id: 'APEX-WYVERN', name: 'APEX-WYVERN', subtitle: 'MARIGOLD & CRIMSON WYVERN', chassis: 'WYVERN HULL', matrix: HULL_WYVERN, palette: { O: '#5C2208', W: '#FFD038', S: '#FF2453', C: '#24FFF5', R: '#FFFFFF' }, thrusterColor: '#FF2453', price: 21800 },

  // #80 TRIBUTE 9: MEGA MAN (BLUE BOMBER)
  {
    id: 'BLUE BOMBER',
    name: 'BLUE BOMBER',
    subtitle: 'FIGHT, MEGA MAN! FOR EVER!',
    chassis: 'TRIBUTE #80',
    tribute: 'MEGA MAN',
    matrix: HULL_BOMBER,
    palette: { O: '#0E246E', W: '#2EB8FF', S: '#1A52FF', C: '#87F7FF', R: '#FFE138' },
    thrusterColor: '#00E5FF',
    price: 29000,
    specialAbility: {
      name: 'CHARGED BUSTER SHOT',
      desc: 'Holding fire accumulates charge to release a piercing Mega Buster plasma bolt.',
    },
  },

  // #81 - #89 LEGENDARY SINGULARITY CRAFT
  { id: 'SINGULARITY', name: 'SINGULARITY', subtitle: 'VOID PLUM & LASER GOLD', chassis: 'SAUCER HULL', iridescent: true, matrix: HULL_SAUCER, palette: { O: '#1C053D', W: '#B05CFF', S: '#FF297B', C: '#FFFFFF', R: '#24FFF5' }, thrusterColor: '#B05CFF', price: 22400 },
  { id: 'EVENT-HORIZON', name: 'EVENT-HORIZON', subtitle: 'CRIMSON ROSE & AQUA ANOMALY', chassis: 'HEAVY HULL', iridescent: true, matrix: HULL_HEAVY, palette: { O: '#42082E', W: '#FF5277', S: '#1AE6FF', C: '#FFF247', R: '#D670FF' }, thrusterColor: '#1AE6FF', price: 22900 },
  { id: 'COSMIC-BLADE', name: 'COSMIC-BLADE', subtitle: 'ACID APPLE & COBALT KATANA', chassis: 'KATANA HULL', matrix: HULL_KATANA, palette: { O: '#1B4A0A', W: '#ADFF24', S: '#245CFF', C: '#FF2EA6', R: '#FFF478' }, thrusterColor: '#ADFF24', price: 23400 },
  { id: 'STAR-FORGE', name: 'STAR-FORGE', subtitle: 'SOLAR CHROME & RUBY CRUCIBLE', chassis: 'PHOENIX HULL', matrix: HULL_PHOENIX, palette: { O: '#5E2408', W: '#FFE642', S: '#FF296D', C: '#29FFF0', R: '#FFFFFF' }, thrusterColor: '#FF8A1A', price: 23900 },
  { id: 'SUPERLUMINAL', name: 'SUPERLUMINAL', subtitle: 'ICE BLUE & FUCHSIA WARP', chassis: 'ARWING HULL', matrix: HULL_ARWING, palette: { O: '#122475', W: '#66BDFF', S: '#FF2EC4', C: '#FFFFFF', R: '#B8FF29' }, thrusterColor: '#66BDFF', price: 24400 },
  { id: 'TACHYON', name: 'TACHYON', subtitle: 'CARIBBEAN TEAL & SUNSET CORAL', chassis: 'DEFAULT HULL', matrix: HULL_DEFAULT, palette: { O: '#084A52', W: '#29F0D4', S: '#FF5A38', C: '#FFF247', R: '#E870FF' }, thrusterColor: '#29F0D4', price: 24900 },
  { id: 'QUANTUM-CORE', name: 'QUANTUM-CORE', subtitle: 'ROYAL GRAPE & ELECTRIC CITRUS', chassis: 'AEGIS HULL', iridescent: true, matrix: HULL_AEGIS, palette: { O: '#2F0A6E', W: '#AE52FF', S: '#FFE61A', C: '#14FFF5', R: '#FF3888' }, thrusterColor: '#AE52FF', price: 25400 },
  { id: 'OMEGA-PRISM', name: 'OMEGA-PRISM', subtitle: 'HOT BERRY & TURQUOISE PRISM', chassis: 'PHOENIX HULL', iridescent: true, matrix: HULL_PHOENIX, palette: { O: '#520B59', W: '#FF5CE0', S: '#00F0D4', C: '#FFF438', R: '#6B8CFF' }, thrusterColor: '#FF5CE0', price: 25900 },
  { id: 'ZENITH-PRIME', name: 'ZENITH-PRIME', subtitle: 'HYPER INDIGO & MINT GOLD', chassis: 'WYVERN HULL', iridescent: true, matrix: HULL_WYVERN, palette: { O: '#1D1878', W: '#7A8FFF', S: '#2BFFAE', C: '#FF2E9C', R: '#FFE629' }, thrusterColor: '#7A8FFF', price: 26400 },

  // #90 TRIBUTE 10: CHRONO TRIGGER (EPOCH JET)
  {
    id: 'EPOCH JET',
    name: 'EPOCH JET',
    subtitle: 'WINGS OF TIME ACROSS AGES',
    chassis: 'TRIBUTE #90',
    tribute: 'CHRONO TRIGGER',
    matrix: HULL_EPOCH,
    palette: { O: '#133170', W: '#E8FAFF', S: '#1E6BFF', C: '#10E89E', R: '#FFB319' },
    thrusterColor: '#10E89E',
    price: 34000,
    specialAbility: {
      name: 'TIME GATE SHIFT',
      desc: 'Dodging or grazing enemy fire slows local time by 40% for 3 seconds.',
    },
  },

  // #91 - #99 MYTHIC SOVEREIGN STARFIGHTERS
  { id: 'SOVEREIGN', name: 'SOVEREIGN', subtitle: 'PLATINUM & IMPERIAL VIOLET', chassis: 'AEGIS HULL', matrix: HULL_AEGIS, palette: { O: '#211873', W: '#F2F7FF', S: '#9D33FF', C: '#24FFF5', R: '#FFD429' }, thrusterColor: '#9D33FF', price: 27000 },
  { id: 'GOD-SLAYER', name: 'GOD-SLAYER', subtitle: 'SCARLET & ELECTRIC EMERALD', chassis: 'HEAVY HULL', matrix: HULL_HEAVY, palette: { O: '#5E081C', W: '#FF365E', S: '#1AE67A', C: '#FFF23D', R: '#FFFFFF' }, thrusterColor: '#FF365E', price: 27600 },
  { id: 'INFINITY', name: 'INFINITY', subtitle: 'AURORA SKY & ROSE PRISM', chassis: 'SAUCER HULL', iridescent: true, matrix: HULL_SAUCER, palette: { O: '#0E396E', W: '#38CEFF', S: '#FF47C8', C: '#B8FF29', R: '#FFE638' }, thrusterColor: '#38CEFF', price: 28200 },
  { id: 'ETERNITY', name: 'ETERNITY', subtitle: 'LAVENDER STAR & AMBER GOLD', chassis: 'ARWING HULL', iridescent: true, matrix: HULL_ARWING, palette: { O: '#351073', W: '#CA80FF', S: '#FF9E1F', C: '#38FFF8', R: '#FF388D' }, thrusterColor: '#CA80FF', price: 28800 },
  { id: 'IMMORTAL', name: 'IMMORTAL', subtitle: 'TANGERINE FIRE & CYAN WING', chassis: 'PHOENIX HULL', matrix: HULL_PHOENIX, palette: { O: '#5E1A08', W: '#FF8529', S: '#00D9FF', C: '#FFF552', R: '#FFFFFF' }, thrusterColor: '#FF8529', price: 29400 },
  { id: 'PRIMORDIAL', name: 'PRIMORDIAL', subtitle: 'EMERALD & VOLCANIC CORAL', chassis: 'WYVERN HULL', matrix: HULL_WYVERN, palette: { O: '#0B4D33', W: '#2EFF9E', S: '#FF4738', C: '#24F0FF', R: '#FFE629' }, thrusterColor: '#2EFF9E', price: 30000 },
  { id: 'GENESIS', name: 'GENESIS', subtitle: 'DAWN BLUE & PEACH NEON', chassis: 'TRIDENT HULL', matrix: HULL_TRIDENT, palette: { O: '#132E7A', W: '#70B5FF', S: '#FF8C5A', C: '#FFEE29', R: '#38FFB2' }, thrusterColor: '#FF8C5A', price: 30600 },
  { id: 'ASTRAL-LORD', name: 'ASTRAL-LORD', subtitle: 'CROWN GOLD & ROYAL ORCHID', chassis: 'KATANA HULL', iridescent: true, matrix: HULL_KATANA, palette: { O: '#4F2407', W: '#FFD038', S: '#C238FF', C: '#24FFF5', R: '#FF2E7A' }, thrusterColor: '#FFD038', price: 31200 },
  { id: 'COSMIC-SOVEREIGN', name: 'COSMIC-SOVEREIGN', subtitle: 'STARLIGHT INDIGO & PRISM ROSE', chassis: 'AEGIS HULL', iridescent: true, matrix: HULL_AEGIS, palette: { O: '#1D1A75', W: '#9CA8FF', S: '#FF2EB8', C: '#FFE629', R: '#24FFF5' }, thrusterColor: '#FF2EB8', price: 32000 },

  // #100 TRIBUTE 11: SOUL BREAKER GOD-SHIP (ULTIMATE BREAKER)
  {
    id: 'SOUL BREAKER',
    name: 'SOUL BREAKER',
    subtitle: 'THE ULTIMATE AWAKENING OF SOULS',
    chassis: 'TRIBUTE #100',
    tribute: 'SOUL BREAKER',
    iridescent: true,
    matrix: HULL_SOULBREAKER,
    palette: { O: '#182475', W: '#F8FBFF', S: '#24EFFF', C: '#F05CFF', R: '#FFE129' },
    thrusterColor: '#24EFFF',
    price: 42000,
    specialAbility: {
      name: 'SOUL ANNIHILATION',
      desc: 'Every 4th volley fires a piercing Soul Crescent; Soul Nova sweeps a full annihilation beam.',
    },
  },
];

export const SHIP_SKINS: ShipSkin[] = RAW_SKINS.map((spec, idx) => {
  const hull = SHIP_HULL_MAP[spec.id];
  return {
    index: idx + 1,
    ...spec,
    chassis: hull?.chassis ?? spec.chassis,
    matrix: hull?.matrix ?? spec.matrix,
  };
});


export interface HubUpgradeDef {
  id: keyof HubUpgrades;
  title: string;
  desc: string;
  maxRank: number;
  costs: number[];
}

export const HUB_UPGRADE_DEFS: HubUpgradeDef[] = [
  {
    id: 'magnet',
    title: 'SALVAGE TRACTOR',
    desc: 'WIDER AUTO-COLLECT RADIUS',
    maxRank: 4,
    costs: [350, 900, 2200, 5200],
  },
  {
    id: 'hull',
    title: 'REINFORCED CORE',
    desc: '+1 PERMANENT STARTING HEART',
    maxRank: 3,
    costs: [750, 2400, 6500],
  },
  {
    id: 'fireRate',
    title: 'OVERCLOCK DRIVER',
    desc: '+6% PERMANENT FIRE RATE',
    maxRank: 4,
    costs: [500, 1400, 3400, 7500],
  },
  {
    id: 'shield',
    title: 'STARTING AEGIS',
    desc: 'DEPLOY WITH AEGIS SHIELD',
    maxRank: 1,
    costs: [2800],
  },
];

export interface DailyMissionDef {
  id: 'm1' | 'm2' | 'm3';
  progKey: 'kills' | 'coinsCollected' | 'bossesDefeated';
  title: string;
  desc: string;
  target: number;
  reward: number;
}

export const DAILY_MISSION_DEFS: DailyMissionDef[] = [
  {
    id: 'm1',
    progKey: 'kills',
    title: 'COMBAT PATROL',
    desc: 'ELIMINATE 45 ALIEN WARCRAFT',
    target: 45,
    reward: 120,
  },
  {
    id: 'm2',
    progKey: 'coinsCollected',
    title: 'SALVAGE HAUL',
    desc: 'COLLECT 250 CR IN COMBAT',
    target: 250,
    reward: 180,
  },
  {
    id: 'm3',
    progKey: 'bossesDefeated',
    title: 'APEX BOUNTY',
    desc: 'NEUTRALIZE 2 SECTOR BOSSES',
    target: 2,
    reward: 320,
  },
];

export function getUtcDateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function getMidnightUtcCountdown(now = new Date()): string {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} UTC`;
}

export interface WeeklyDayReward {
  day: number; // 1..7
  coins: number;
  shipId?: SkinId;
  title: string;
}

export const WEEKLY_CALENDAR_REWARDS: WeeklyDayReward[] = [
  { day: 1, coins: 60, title: 'DAY 1 SUPPLY' },
  { day: 2, coins: 90, title: 'DAY 2 CACHE' },
  { day: 3, coins: 140, title: 'DAY 3 SALVAGE' },
  { day: 4, coins: 200, title: 'DAY 4 BOUNTY' },
  { day: 5, coins: 300, title: 'DAY 5 RESERVE' },
  { day: 6, coins: 450, title: 'DAY 6 VAULT' },
  { day: 7, coins: 750, shipId: 'SOUL GUARD', title: 'DAY 7 GRAND DROP' },
];

export interface WeeklyRewardState {
  claimedDays: number;        // 0..7 in current 7-day cycle
  lastClaimDate: string | null; // YYYY-MM-DD UTC of last claimed day
}

export interface ModeRecord {
  bestScore: number;
  bestWave: number;
}

export type MedalId =
  | 'first-boss'
  | 'sector-slayer'
  | 'elite-breaker'
  | 'asteroid-miner'
  | 'graze-dancer'
  | 'solar-ghost'
  | 'void-survivor'
  | 'squadron-ace'
  | 'boss-genesis-slayer'
  | 'astral-hydra-tamer'
  | 'void-kraken-diver'
  | 'solar-titan-breaker'
  | 'omega-god-slayer'
  | 'aether-sovereign-master';

export interface MedalDef {
  id: MedalId;
  title: string;
  desc: string;
  reward: number;
  color: string;
  rewardSkinId?: string;
  getProgress: (store: HubStore) => { cur: number; target: number };
}

export const MEDAL_DEFS: MedalDef[] = [
  {
    id: 'first-boss',
    title: 'VOID INITIATE',
    desc: 'DEFEAT 1 SECTOR BOSS',
    reward: 200,
    color: '#38E8FF',
    getProgress: (s) => ({ cur: Math.min(1, s.careerStats.totalBosses), target: 1 }),
  },
  {
    id: 'sector-slayer',
    title: 'SECTOR SLAYER',
    desc: 'DESTROY 150 HOSTILES',
    reward: 250,
    color: '#FB923C',
    getProgress: (s) => ({ cur: Math.min(150, s.careerStats.totalKills), target: 150 }),
  },
  {
    id: 'elite-breaker',
    title: 'ELITE BREAKER',
    desc: 'DESTROY 5 ELITE GUNSHIPS',
    reward: 350,
    color: '#FACC15',
    getProgress: (s) => ({ cur: Math.min(5, s.careerStats.elitesDestroyed), target: 5 }),
  },
  {
    id: 'asteroid-miner',
    title: 'ASTEROID MINER',
    desc: 'SHATTER 20 SPACE ROCKS',
    reward: 250,
    color: '#94A3B8',
    getProgress: (s) => ({ cur: Math.min(20, s.careerStats.asteroidsCleared), target: 20 }),
  },
  {
    id: 'graze-dancer',
    title: 'BULLET DANCER',
    desc: '20 GRAZES IN ONE RUN',
    reward: 400,
    color: '#C084FC',
    getProgress: (s) => ({ cur: Math.min(20, s.careerStats.maxRunGrazes), target: 20 }),
  },
  {
    id: 'solar-ghost',
    title: 'SOLAR GHOST',
    desc: 'DEFEAT A BOSS HITLESS',
    reward: 650,
    color: '#4ADE80',
    getProgress: (s) => ({ cur: Math.min(1, s.careerStats.noHitBossClears), target: 1 }),
  },
  {
    id: 'void-survivor',
    title: 'VOID SURVIVOR',
    desc: 'REACH WAVE 09 IN ANY MODE',
    reward: 500,
    color: '#38BDF8',
    getProgress: (s) => ({ cur: Math.min(9, s.bestWave), target: 9 }),
  },
  {
    id: 'squadron-ace',
    title: 'SQUADRON ACE',
    desc: 'REACH GOLD ACE ON ANY SHIP',
    reward: 600,
    color: '#FFD741',
    getProgress: (s) => {
      const topXp = Math.max(0, ...Object.values(s.shipMastery ?? {}).map((v) => v ?? 0));
      return { cur: Math.min(350, topXp), target: 350 };
    },
  },
  {
    id: 'boss-genesis-slayer',
    title: 'GENESIS SLAYER',
    desc: 'DEFEAT OMEGA GENESIS BOSS',
    reward: 1200,
    color: '#FF2A6D',
    rewardSkinId: 'OMEGA GENESIS',
    getProgress: (s) => {
      const kills = s.bestiary?.bosses?.['B44_OMEGA_GENESIS']?.kills ?? (s.careerStats.totalBosses >= 3 ? 1 : 0);
      return { cur: Math.min(1, kills), target: 1 };
    },
  },
  {
    id: 'astral-hydra-tamer',
    title: 'HYDRA TAMER',
    desc: 'DEFEAT ASTRAL HYDRA BOSS',
    reward: 1400,
    color: '#22C55E',
    rewardSkinId: 'ASTRAL HYDRA',
    getProgress: (s) => {
      const kills = s.bestiary?.bosses?.['B21_ASTRAL_HYDRA']?.kills ?? (s.careerStats.totalBosses >= 5 ? 1 : 0);
      return { cur: Math.min(1, kills), target: 1 };
    },
  },
  {
    id: 'void-kraken-diver',
    title: 'KRAKEN DIVER',
    desc: 'DEFEAT KRAKEN DREADNOUGHT',
    reward: 1600,
    color: '#0284C7',
    rewardSkinId: 'VOID KRAKEN',
    getProgress: (s) => {
      const kills = s.bestiary?.bosses?.['B19_KRAKEN']?.kills ?? (s.careerStats.totalBosses >= 8 ? 1 : 0);
      return { cur: Math.min(1, kills), target: 1 };
    },
  },
  {
    id: 'solar-titan-breaker',
    title: 'TITAN BREAKER',
    desc: 'DEFEAT 10 SECTOR BOSSES',
    reward: 1800,
    color: '#F59E0B',
    rewardSkinId: 'SOLAR TITAN',
    getProgress: (s) => ({ cur: Math.min(10, s.careerStats.totalBosses), target: 10 }),
  },
  {
    id: 'omega-god-slayer',
    title: 'OMEGA GOD SLAYER',
    desc: 'DEFEAT 25 BOSSES & REACH WAVE 15',
    reward: 5000,
    color: '#FF477E',
    rewardSkinId: 'CHRONO WARDEN',
    getProgress: (s) => {
      const bossProg = Math.min(25, s.careerStats.totalBosses);
      const waveProg = Math.min(15, s.bestWave);
      return { cur: Math.min(25, bossProg + (waveProg >= 15 ? 10 : 0)), target: 25 };
    },
  },
  {
    id: 'aether-sovereign-master',
    title: 'AETHER SOVEREIGN',
    desc: 'UNLOCK ALL 12 MEDALS & MAX 3 SHIPS',
    reward: 10000,
    color: '#C084FC',
    rewardSkinId: 'AETHER SOVEREIGN',
    getProgress: (s) => {
      const unlockedCount = s.unlockedMedals.length;
      return { cur: Math.min(12, unlockedCount), target: 12 };
    },
  },
];

export interface DailyRecord {
  dateKey: string;
  bestScore: number;
  bestWave: number;
}

export interface HubStore {
  callsign: string;
  campaignsCleared: number;
  settings: HubSettings;
  upgrades: HubUpgrades;
  missions: DailyMissionsState;
  weeklyReward: WeeklyRewardState;
  selectedSkin: SkinId;
  selectedSubWeapon: SubWeaponId;
  unlockedSubWeapons: SubWeaponId[];
  shipMastery: Partial<Record<SkinId, number>>;
  careerStats: CareerStats;
  unlockedMedals: MedalId[];
  claimedMedals: MedalId[];
  bestWave: number;
  highScore: number;
  coins: number;
  unlockedSkins: SkinId[];
  modeRecords: Partial<Record<GameModeId, ModeRecord>>;
  dailyRecord?: DailyRecord;
  skinCustomizations: Partial<Record<SkinId, SkinCustomization>>;
  bestiary: BestiaryState;
  starterMigratedToVanguard?: boolean;
}

const STORAGE_KEY = 'soulbreaker_hub_state_v2';

function migrateSkinId(id: string | undefined): SkinId | undefined {
  if (!id) return undefined;
  const legacyMap: Record<string, string> = {
    CLASSIC: 'VANGUARD',
    'SUS-10': 'VIC VIPER',
    'ARWING-20': 'ARWING-64',
    'DOGE-30': 'BLUE FALCON',
    'SOUL-40': 'NYAN CAT',
    'NYAN-50': 'NYAN CAT',
    'SOUL-GUARD': 'SOUL GUARD',
    GOLDWING: 'GOLDWING',
    'GOLD-99': 'GOLDWING',
    BLOODMOON: 'BLOOD MOON',
    CHRONO: 'CHRONOS',
  };
  return legacyMap[id] ?? id;
}

function makeDefaultMissions(): DailyMissionsState {
  return {
    resetDate: getUtcDateKey(),
    kills: 0,
    coinsCollected: 0,
    bossesDefeated: 0,
    claimed: { m1: false, m2: false, m3: false },
  };
}

function makeDefaultCareerStats(): CareerStats {
  return {
    totalKills: 0,
    totalBosses: 0,
    maxRunGrazes: 0,
    noHitBossClears: 0,
    elitesDestroyed: 0,
    asteroidsCleared: 0,
  };
}

function makeDefaultBestiary(): BestiaryState {
  return {
    enemies: {},
    bosses: {},
  };
}

const DEFAULT_STORE: HubStore = {
  callsign: 'SIGNAL-01',
  campaignsCleared: 0,
  settings: {
    sfxEnabled: true,
    musicEnabled: true,
    crtScanlines: true,
    screenShake: true,
    autoFire: false,
    hapticsEnabled: true,
    touchDeck: 'AUTO',
    difficulty: 'STANDARD',
  },
  upgrades: {
    magnet: 0,
    hull: 0,
    fireRate: 0,
    shield: 0,
  },
  missions: makeDefaultMissions(),
  weeklyReward: {
    claimedDays: 0,
    lastClaimDate: null,
  },
  selectedSkin: 'VANGUARD',
  selectedSubWeapon: 'pulse-pods',
  unlockedSubWeapons: ['pulse-pods'],
  shipMastery: {},
  careerStats: makeDefaultCareerStats(),
  unlockedMedals: [],
  claimedMedals: [],
  bestWave: 0,
  highScore: 0,
  coins: 100, // starting welcome bonus coins
  unlockedSkins: ['VANGUARD'],
  modeRecords: {},
  skinCustomizations: {},
  bestiary: makeDefaultBestiary(),
  starterMigratedToVanguard: true,
};

export function hashSeedString(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seedStr: string): () => number {
  let state = hashSeedString(seedStr) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getSkinCost(skin: ShipSkin): number {
  return skin.price ?? 200;
}

function evaluateUnlockedMedals(store: HubStore): {
  unlockedMedals: MedalId[];
  newlyUnlocked: MedalDef[];
} {
  const existing = new Set<MedalId>(store.unlockedMedals);
  const newlyUnlocked: MedalDef[] = [];
  for (const m of MEDAL_DEFS) {
    const { cur, target } = m.getProgress(store);
    if (cur >= target && !existing.has(m.id)) {
      existing.add(m.id);
      newlyUnlocked.push(m);
    }
  }
  return { unlockedMedals: Array.from(existing), newlyUnlocked };
}

export function loadHubStore(): HubStore {
  if (typeof window === 'undefined') {
    return {
      ...DEFAULT_STORE,
      missions: makeDefaultMissions(),
      careerStats: makeDefaultCareerStats(),
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_STORE,
        missions: makeDefaultMissions(),
        careerStats: makeDefaultCareerStats(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<HubStore> & { groupPerkClaimed?: boolean };
    const migratedUnlocked = Array.isArray(parsed.unlockedSkins)
      ? parsed.unlockedSkins
          .map((id) => migrateSkinId(id))
          .filter((id): id is string => Boolean(id && SHIP_SKINS.some((s) => s.id === id)))
      : [];
    const needsStarterMigration = !parsed.starterMigratedToVanguard;
    const filteredUnlocked = needsStarterMigration
      ? migratedUnlocked.filter((id) => id !== 'INVADER-78')
      : migratedUnlocked;
    const unlocked = Array.from(new Set(['VANGUARD', ...filteredUnlocked]));
    if (parsed.groupPerkClaimed && !unlocked.includes('SOUL GUARD')) {
      unlocked.push('SOUL GUARD');
    }

    const todayUtc = getUtcDateKey();
    const rawMissions = parsed.missions;
    const missions: DailyMissionsState =
      rawMissions && rawMissions.resetDate === todayUtc
        ? {
            resetDate: todayUtc,
            kills: typeof rawMissions.kills === 'number' ? Math.max(0, rawMissions.kills) : 0,
            coinsCollected:
              typeof rawMissions.coinsCollected === 'number'
                ? Math.max(0, rawMissions.coinsCollected)
                : 0,
            bossesDefeated:
              typeof rawMissions.bossesDefeated === 'number'
                ? Math.max(0, rawMissions.bossesDefeated)
                : 0,
            claimed: {
              m1: Boolean(rawMissions.claimed?.m1),
              m2: Boolean(rawMissions.claimed?.m2),
              m3: Boolean(rawMissions.claimed?.m3),
            },
          }
        : makeDefaultMissions();

    let claimedDays =
      typeof parsed.weeklyReward?.claimedDays === 'number'
        ? Math.min(7, Math.max(0, Math.floor(parsed.weeklyReward.claimedDays)))
        : 0;
    const lastClaimDate =
      typeof parsed.weeklyReward?.lastClaimDate === 'string'
        ? parsed.weeklyReward.lastClaimDate
        : null;
    if (claimedDays >= 7 && lastClaimDate !== todayUtc) {
      claimedDays = 0;
    }

    const weeklyReward: WeeklyRewardState = {
      claimedDays,
      lastClaimDate,
    };

    const migratedSelected = migrateSkinId(parsed.selectedSkin);
    const resolvedSelected =
      migratedSelected &&
      SHIP_SKINS.some((s) => s.id === migratedSelected) &&
      !(needsStarterMigration && migratedSelected === 'INVADER-78')
        ? migratedSelected
        : 'VANGUARD';

    const validSubIds = new Set<SubWeaponId>(SUB_WEAPON_DEFS.map((w) => w.id));
    const unlockedSubWeapons: SubWeaponId[] = Array.from(
      new Set<SubWeaponId>([
        'pulse-pods',
        ...(Array.isArray(parsed.unlockedSubWeapons)
          ? parsed.unlockedSubWeapons.filter((id): id is SubWeaponId => validSubIds.has(id))
          : []),
      ])
    );
    const selectedSubWeapon: SubWeaponId =
      parsed.selectedSubWeapon && unlockedSubWeapons.includes(parsed.selectedSubWeapon)
        ? parsed.selectedSubWeapon
        : 'pulse-pods';

    const rawCareer = parsed.careerStats;
    const careerStats: CareerStats = {
      totalKills: typeof rawCareer?.totalKills === 'number' ? Math.max(0, rawCareer.totalKills) : 0,
      totalBosses:
        typeof rawCareer?.totalBosses === 'number' ? Math.max(0, rawCareer.totalBosses) : 0,
      maxRunGrazes:
        typeof rawCareer?.maxRunGrazes === 'number' ? Math.max(0, rawCareer.maxRunGrazes) : 0,
      noHitBossClears:
        typeof rawCareer?.noHitBossClears === 'number'
          ? Math.max(0, rawCareer.noHitBossClears)
          : 0,
      elitesDestroyed:
        typeof rawCareer?.elitesDestroyed === 'number'
          ? Math.max(0, rawCareer.elitesDestroyed)
          : 0,
      asteroidsCleared:
        typeof rawCareer?.asteroidsCleared === 'number'
          ? Math.max(0, rawCareer.asteroidsCleared)
          : 0,
    };

    const validMedalIds = new Set<MedalId>(MEDAL_DEFS.map((m) => m.id));
    const unlockedMedals = Array.isArray(parsed.unlockedMedals)
      ? parsed.unlockedMedals.filter((id): id is MedalId => validMedalIds.has(id))
      : [];
    const claimedMedals = Array.isArray(parsed.claimedMedals)
      ? parsed.claimedMedals.filter((id): id is MedalId => validMedalIds.has(id))
      : [];

    const rawDaily = parsed.dailyRecord;
    const dailyRecord: DailyRecord =
      rawDaily && rawDaily.dateKey === todayUtc
        ? {
            dateKey: todayUtc,
            bestScore: typeof rawDaily.bestScore === 'number' ? Math.max(0, rawDaily.bestScore) : 0,
            bestWave: typeof rawDaily.bestWave === 'number' ? Math.max(0, rawDaily.bestWave) : 0,
          }
        : { dateKey: todayUtc, bestScore: 0, bestWave: 0 };

    const sanitizeBestiaryMap = (
      rawMap: unknown
    ): Record<string, BestiaryEntry> => {
      if (!rawMap || typeof rawMap !== 'object') return {};
      const out: Record<string, BestiaryEntry> = {};
      for (const [k, v] of Object.entries(rawMap as Record<string, unknown>)) {
        if (!v || typeof v !== 'object') continue;
        const entry = v as { seen?: unknown; kills?: unknown };
        const seen = typeof entry.seen === 'number' ? Math.max(0, Math.round(entry.seen)) : 0;
        const kills = typeof entry.kills === 'number' ? Math.max(0, Math.round(entry.kills)) : 0;
        if (seen > 0 || kills > 0) {
          out[k] = { seen: Math.max(seen, kills), kills };
        }
      }
      return out;
    };

    const validThemeSet = new Set<string>(SHIP_PALETTE_THEMES.map((t) => t.id));
    const validThrusterSet = new Set<string>(THRUSTER_OVERRIDE_OPTIONS.map((t) => t.id));
    const validMuzzleSet = new Set<string>(MUZZLE_OVERRIDE_OPTIONS.map((t) => t.id));
    const validTrailSet = new Set<string>(TRAIL_OVERRIDE_OPTIONS.map((t) => t.id));
    const sanitizeCustomizations = (
      rawCustom: unknown
    ): Partial<Record<SkinId, SkinCustomization>> => {
      if (!rawCustom || typeof rawCustom !== 'object') return {};
      const out: Partial<Record<SkinId, SkinCustomization>> = {};
      for (const [k, v] of Object.entries(rawCustom as Record<string, unknown>)) {
        if (!v || typeof v !== 'object') continue;
        const item = v as { paletteTheme?: string; thrusterStyle?: string; muzzleStyle?: string; trailStyle?: string };
        const paletteTheme = validThemeSet.has(item.paletteTheme ?? '')
          ? (item.paletteTheme as ShipPaletteThemeId)
          : 'stock';
        const thrusterStyle = validThrusterSet.has(item.thrusterStyle ?? '')
          ? (item.thrusterStyle as ThrusterOverrideId)
          : 'stock';
        const muzzleStyle = validMuzzleSet.has(item.muzzleStyle ?? '')
          ? (item.muzzleStyle as MuzzleOverrideId)
          : 'stock';
        const trailStyle = validTrailSet.has(item.trailStyle ?? '')
          ? (item.trailStyle as TrailOverrideId)
          : 'stock';
        if (paletteTheme !== 'stock' || thrusterStyle !== 'stock' || muzzleStyle !== 'stock' || trailStyle !== 'stock') {
          out[k] = {
            paletteTheme,
            thrusterStyle,
            ...(muzzleStyle !== 'stock' ? { muzzleStyle } : {}),
            ...(trailStyle !== 'stock' ? { trailStyle } : {}),
          };
        }
      }
      return out;
    };

    const loadedBase: HubStore = {
      callsign: sanitizeCallsign(parsed.callsign),
      campaignsCleared:
        typeof parsed.campaignsCleared === 'number'
          ? Math.max(0, Math.round(parsed.campaignsCleared))
          : 0,
      settings: {
        ...DEFAULT_STORE.settings,
        ...(parsed.settings ?? {}),
      },
      upgrades: {
        magnet: Math.min(4, Math.max(0, parsed.upgrades?.magnet ?? 0)),
        hull: Math.min(3, Math.max(0, parsed.upgrades?.hull ?? 0)),
        fireRate: Math.min(4, Math.max(0, parsed.upgrades?.fireRate ?? 0)),
        shield: Math.min(1, Math.max(0, parsed.upgrades?.shield ?? 0)),
      },
      missions,
      weeklyReward,
      selectedSkin: resolvedSelected,
      selectedSubWeapon,
      unlockedSubWeapons,
      shipMastery:
        parsed.shipMastery && typeof parsed.shipMastery === 'object' ? parsed.shipMastery : {},
      careerStats,
      unlockedMedals,
      claimedMedals,
      bestWave: typeof parsed.bestWave === 'number' ? Math.max(0, Math.round(parsed.bestWave)) : 0,
      highScore: typeof parsed.highScore === 'number' ? Math.max(0, Math.round(parsed.highScore)) : 0,
      coins: typeof parsed.coins === 'number' ? Math.max(0, Math.round(parsed.coins)) : 100,
      unlockedSkins: unlocked,
      modeRecords:
        parsed.modeRecords && typeof parsed.modeRecords === 'object' ? parsed.modeRecords : {},
      dailyRecord,
      skinCustomizations: sanitizeCustomizations(parsed.skinCustomizations),
      bestiary: {
        enemies: sanitizeBestiaryMap(parsed.bestiary?.enemies),
        bosses: sanitizeBestiaryMap(parsed.bestiary?.bosses),
      },
      starterMigratedToVanguard: true,
    };

    const evalMedals = evaluateUnlockedMedals(loadedBase);
    const loaded: HubStore = {
      ...loadedBase,
      unlockedMedals: evalMedals.unlockedMedals,
    };
    if (needsStarterMigration) {
      saveHubStore(loaded);
    }
    return loaded;
  } catch {
    return {
      ...DEFAULT_STORE,
      missions: makeDefaultMissions(),
      careerStats: makeDefaultCareerStats(),
      bestiary: makeDefaultBestiary(),
    };
  }
}

export function saveHubStore(store: HubStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function mergeHubStores(local: HubStore, remote: Partial<HubStore>): HubStore {
  const validSubIds = new Set<SubWeaponId>(SUB_WEAPON_DEFS.map((w) => w.id));
  const validMedalIds = new Set<MedalId>(MEDAL_DEFS.map((m) => m.id));
  const validSkins = new Set<string>(SHIP_SKINS.map((s) => s.id));
  const todayUtc = getUtcDateKey();

  const mergedSkins = Array.from(
    new Set([
      ...local.unlockedSkins,
      ...(Array.isArray(remote.unlockedSkins) ? remote.unlockedSkins : []),
    ])
  ).filter((id) => validSkins.has(id));
  if (!mergedSkins.includes('VANGUARD')) mergedSkins.unshift('VANGUARD');

  const mergedSubWeapons = Array.from(
    new Set<SubWeaponId>([
      'pulse-pods',
      ...local.unlockedSubWeapons,
      ...(Array.isArray(remote.unlockedSubWeapons)
        ? remote.unlockedSubWeapons.filter((id): id is SubWeaponId => validSubIds.has(id))
        : []),
    ])
  );

  const mergedMastery: Partial<Record<SkinId, number>> = { ...local.shipMastery };
  if (remote.shipMastery && typeof remote.shipMastery === 'object') {
    for (const [k, v] of Object.entries(remote.shipMastery)) {
      if (typeof v === 'number') {
        mergedMastery[k] = Math.max(mergedMastery[k] ?? 0, Math.max(0, Math.round(v)));
      }
    }
  }

  const mergeBestiaryGroup = (
    a: Record<string, BestiaryEntry> = {},
    b: Record<string, BestiaryEntry> = {}
  ): Record<string, BestiaryEntry> => {
    const out: Record<string, BestiaryEntry> = {};
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of keys) {
      const ea = a[key];
      const eb = b[key];
      const seen = Math.max(ea?.seen ?? 0, eb?.seen ?? 0);
      const kills = Math.max(ea?.kills ?? 0, eb?.kills ?? 0);
      if (seen > 0 || kills > 0) {
        out[key] = { seen: Math.max(seen, kills), kills };
      }
    }
    return out;
  };

  const mergedModes: Partial<Record<GameModeId, ModeRecord>> = { ...local.modeRecords };
  if (remote.modeRecords && typeof remote.modeRecords === 'object') {
    for (const [k, rec] of Object.entries(remote.modeRecords)) {
      if (!rec) continue;
      const modeKey = k as GameModeId;
      const prev = mergedModes[modeKey] ?? { bestScore: 0, bestWave: 0 };
      mergedModes[modeKey] = {
        bestScore: Math.max(prev.bestScore, Math.round(rec.bestScore ?? 0)),
        bestWave: Math.max(prev.bestWave, Math.round(rec.bestWave ?? 0)),
      };
    }
  }

  const localDaily = local.dailyRecord?.dateKey === todayUtc ? local.dailyRecord : { dateKey: todayUtc, bestScore: 0, bestWave: 0 };
  const remoteDaily = remote.dailyRecord?.dateKey === todayUtc ? remote.dailyRecord : { dateKey: todayUtc, bestScore: 0, bestWave: 0 };

  const mergedDraft: HubStore = {
    ...local,
    callsign:
      remote.callsign && remote.callsign !== 'SIGNAL-01'
        ? sanitizeCallsign(remote.callsign)
        : local.callsign,
    campaignsCleared: Math.max(
      local.campaignsCleared,
      Math.round(remote.campaignsCleared ?? 0)
    ),
    coins: Math.max(local.coins, Math.round(remote.coins ?? 0)),
    bestWave: Math.max(local.bestWave, Math.round(remote.bestWave ?? 0)),
    highScore: Math.max(local.highScore, Math.round(remote.highScore ?? 0)),
    unlockedSkins: mergedSkins,
    unlockedSubWeapons: mergedSubWeapons,
    selectedSkin:
      local.selectedSkin !== 'VANGUARD'
        ? local.selectedSkin
        : remote.selectedSkin && mergedSkins.includes(remote.selectedSkin)
          ? remote.selectedSkin
          : local.selectedSkin,
    selectedSubWeapon:
      local.selectedSubWeapon !== 'pulse-pods'
        ? local.selectedSubWeapon
        : remote.selectedSubWeapon && mergedSubWeapons.includes(remote.selectedSubWeapon)
          ? remote.selectedSubWeapon
          : local.selectedSubWeapon,
    upgrades: {
      magnet: Math.min(4, Math.max(local.upgrades.magnet, Math.round(remote.upgrades?.magnet ?? 0))),
      hull: Math.min(3, Math.max(local.upgrades.hull, Math.round(remote.upgrades?.hull ?? 0))),
      fireRate: Math.min(4, Math.max(local.upgrades.fireRate, Math.round(remote.upgrades?.fireRate ?? 0))),
      shield: Math.min(1, Math.max(local.upgrades.shield, Math.round(remote.upgrades?.shield ?? 0))),
    },
    shipMastery: mergedMastery,
    careerStats: {
      totalKills: Math.max(local.careerStats.totalKills, Math.round(remote.careerStats?.totalKills ?? 0)),
      totalBosses: Math.max(local.careerStats.totalBosses, Math.round(remote.careerStats?.totalBosses ?? 0)),
      maxRunGrazes: Math.max(local.careerStats.maxRunGrazes, Math.round(remote.careerStats?.maxRunGrazes ?? 0)),
      noHitBossClears: Math.max(local.careerStats.noHitBossClears, Math.round(remote.careerStats?.noHitBossClears ?? 0)),
      elitesDestroyed: Math.max(local.careerStats.elitesDestroyed, Math.round(remote.careerStats?.elitesDestroyed ?? 0)),
      asteroidsCleared: Math.max(local.careerStats.asteroidsCleared, Math.round(remote.careerStats?.asteroidsCleared ?? 0)),
    },
    unlockedMedals: Array.from(
      new Set<MedalId>([
        ...local.unlockedMedals,
        ...(Array.isArray(remote.unlockedMedals)
          ? remote.unlockedMedals.filter((id): id is MedalId => validMedalIds.has(id))
          : []),
      ])
    ),
    claimedMedals: Array.from(
      new Set<MedalId>([
        ...local.claimedMedals,
        ...(Array.isArray(remote.claimedMedals)
          ? remote.claimedMedals.filter((id): id is MedalId => validMedalIds.has(id))
          : []),
      ])
    ),
    modeRecords: mergedModes,
    dailyRecord: {
      dateKey: todayUtc,
      bestScore: Math.max(localDaily.bestScore, Math.round(remoteDaily.bestScore ?? 0)),
      bestWave: Math.max(localDaily.bestWave, Math.round(remoteDaily.bestWave ?? 0)),
    },
    skinCustomizations: {
      ...(remote.skinCustomizations ?? {}),
      ...(local.skinCustomizations ?? {}),
    },
    bestiary: {
      enemies: mergeBestiaryGroup(local.bestiary?.enemies, remote.bestiary?.enemies),
      bosses: mergeBestiaryGroup(local.bestiary?.bosses, remote.bestiary?.bosses),
    },
  };

  const evalMedals = evaluateUnlockedMedals(mergedDraft);
  const merged: HubStore = {
    ...mergedDraft,
    unlockedMedals: evalMedals.unlockedMedals,
  };
  saveHubStore(merged);
  return merged;
}

export interface RunProgressMeta {
  skinId?: SkinId;
  maxRunGrazes?: number;
  noHitBossDelta?: number;
  elitesDelta?: number;
  asteroidsDelta?: number;
  campaignClearedDelta?: number;
  enemySeen?: Record<string, number>;
  enemyKills?: Record<string, number>;
  bossSeen?: Record<string, number>;
  bossKills?: Record<string, number>;
  onNewMedals?: (medals: MedalDef[]) => void;
}

export function recordRunProgress(
  wave: number,
  score: number,
  earnedCoins = 0,
  killsDelta = 0,
  bossesDelta = 0,
  modeId: GameModeId = 'sector-run',
  meta?: RunProgressMeta
): HubStore {
  const current = loadHubStore();
  const safeCoins = Math.max(0, Math.round(earnedCoins));
  const safeKills = Math.max(0, Math.round(killsDelta));
  const safeBosses = Math.max(0, Math.round(bossesDelta));
  const safeElites = Math.max(0, Math.round(meta?.elitesDelta ?? 0));
  const safeAsteroids = Math.max(0, Math.round(meta?.asteroidsDelta ?? 0));
  const safeNoHitBoss = Math.max(0, Math.round(meta?.noHitBossDelta ?? 0));
  const safeGrazes = Math.max(0, Math.round(meta?.maxRunGrazes ?? 0));
  const safeCampaignClears = Math.max(0, Math.round(meta?.campaignClearedDelta ?? 0));
  const prevModeRec = current.modeRecords?.[modeId] ?? { bestScore: 0, bestWave: 0 };

  const xpGain = safeKills + safeBosses * 15 + safeElites * 3;
  const activeSkin = meta?.skinId ?? current.selectedSkin;
  const nextMastery = { ...(current.shipMastery ?? {}) };
  if (xpGain > 0 && activeSkin) {
    nextMastery[activeSkin] = (nextMastery[activeSkin] ?? 0) + xpGain;
  }

  const todayUtc = getUtcDateKey();
  const prevDaily =
    current.dailyRecord && current.dailyRecord.dateKey === todayUtc
      ? current.dailyRecord
      : { dateKey: todayUtc, bestScore: 0, bestWave: 0 };
  const nextDaily: DailyRecord =
    modeId === 'daily-seed'
      ? {
          dateKey: todayUtc,
          bestScore: Math.max(prevDaily.bestScore, score),
          bestWave: Math.max(prevDaily.bestWave, wave),
        }
      : prevDaily;

  const nextEnemyBestiary = { ...(current.bestiary?.enemies ?? {}) };
  if (meta?.enemySeen) {
    for (const [id, count] of Object.entries(meta.enemySeen)) {
      const prev = nextEnemyBestiary[id] ?? { seen: 0, kills: 0 };
      const seen = prev.seen + Math.max(0, Math.round(count));
      nextEnemyBestiary[id] = { seen, kills: prev.kills };
    }
  }
  if (meta?.enemyKills) {
    for (const [id, count] of Object.entries(meta.enemyKills)) {
      const prev = nextEnemyBestiary[id] ?? { seen: 0, kills: 0 };
      const kills = prev.kills + Math.max(0, Math.round(count));
      nextEnemyBestiary[id] = { seen: Math.max(prev.seen, kills), kills };
    }
  }

  const nextBossBestiary = { ...(current.bestiary?.bosses ?? {}) };
  if (meta?.bossSeen) {
    for (const [id, count] of Object.entries(meta.bossSeen)) {
      const prev = nextBossBestiary[id] ?? { seen: 0, kills: 0 };
      const seen = prev.seen + Math.max(0, Math.round(count));
      nextBossBestiary[id] = { seen, kills: prev.kills };
    }
  }
  if (meta?.bossKills) {
    for (const [id, count] of Object.entries(meta.bossKills)) {
      const prev = nextBossBestiary[id] ?? { seen: 0, kills: 0 };
      const kills = prev.kills + Math.max(0, Math.round(count));
      nextBossBestiary[id] = { seen: Math.max(prev.seen, kills), kills };
    }
  }

  const isRankedProgress = modeId !== 'boss-practice';

  const draft: HubStore = {
    ...current,
    campaignsCleared: current.campaignsCleared + safeCampaignClears,
    bestWave: isRankedProgress ? Math.max(current.bestWave, wave) : current.bestWave,
    highScore: isRankedProgress ? Math.max(current.highScore, score) : current.highScore,
    coins: current.coins + safeCoins,
    shipMastery: nextMastery,
    careerStats: {
      totalKills: current.careerStats.totalKills + safeKills,
      totalBosses: current.careerStats.totalBosses + safeBosses,
      maxRunGrazes: Math.max(current.careerStats.maxRunGrazes, safeGrazes),
      noHitBossClears: current.careerStats.noHitBossClears + safeNoHitBoss,
      elitesDestroyed: current.careerStats.elitesDestroyed + safeElites,
      asteroidsCleared: current.careerStats.asteroidsCleared + safeAsteroids,
    },
    missions: {
      ...current.missions,
      kills: current.missions.kills + safeKills,
      coinsCollected: current.missions.coinsCollected + safeCoins,
      bossesDefeated: current.missions.bossesDefeated + safeBosses,
    },
    modeRecords: {
      ...(current.modeRecords ?? {}),
      [modeId]: {
        bestScore: Math.max(prevModeRec.bestScore, score),
        bestWave: Math.max(prevModeRec.bestWave, wave),
      },
    },
    dailyRecord: nextDaily,
    bestiary: {
      enemies: nextEnemyBestiary,
      bosses: nextBossBestiary,
    },
  };

  const medalEval = evaluateUnlockedMedals(draft);
  const next: HubStore = {
    ...draft,
    unlockedMedals: medalEval.unlockedMedals,
  };
  saveHubStore(next);
  if (medalEval.newlyUnlocked.length > 0) {
    meta?.onNewMedals?.(medalEval.newlyUnlocked);
  }
  return next;
}

export function getSkinById(id: SkinId): ShipSkin {
  return SHIP_SKINS.find((s) => s.id === id) ?? SHIP_SKINS[0];
}

export function getCustomizedSkin(
  skin: ShipSkin,
  custom?: SkinCustomization
): ShipSkin {
  if (!custom || (custom.paletteTheme === 'stock' && custom.thrusterStyle === 'stock')) {
    return skin;
  }
  const theme = SHIP_PALETTE_THEMES.find((t) => t.id === custom.paletteTheme);
  return {
    ...skin,
    palette: theme?.palette ? { ...skin.palette, ...theme.palette } : skin.palette,
    thrusterColor: theme?.thrusterColor ?? skin.thrusterColor,
    rainbowThrust: custom.thrusterStyle === 'rainbow-nyan' ? true : skin.rainbowThrust,
    iridescent:
      custom.paletteTheme === 'prismatic-aura' ? true : skin.iridescent,
  };
}

export function getWaveLeaderboard(
  store: HubStore,
  cloudEntries: CloudLeaderboardRecord[] = [],
  currentUid?: string | null
): WaveRecord[] {
  const base: WaveRecord[] = [
    { id: '1nonlyvon', name: '1NONLYV0N', wave: 14, score: 86400 },
    { id: '304souls', name: '304SOULS', wave: 9, score: 42800 },
    { id: 'nyanpilot', name: 'NYANPILOT', wave: 7, score: 29400 },
    { id: 'voidace', name: 'VOIDACE77', wave: 5, score: 18500 },
    { id: 'arwing', name: 'CORNERIA', wave: 3, score: 9200 },
  ];

  const byId = new Map<string, WaveRecord>();
  for (const row of base) byId.set(row.id, row);

  for (const entry of cloudEntries) {
    if (entry.bestWave <= 0 && entry.highScore <= 0) continue;
    const isMe = Boolean(currentUid && entry.uid === currentUid);
    byId.set(entry.uid, {
      id: entry.uid,
      name: entry.callsign,
      wave: Math.max(1, entry.bestWave),
      score: entry.highScore,
      isPlayer: isMe,
    });
  }

  if (store.bestWave > 0 || store.highScore > 0) {
    const localKey = currentUid || 'local-pilot';
    const existingMe = byId.get(localKey);
    byId.set(localKey, {
      id: localKey,
      name: sanitizeCallsign(store.callsign),
      wave: Math.max(existingMe?.wave ?? 0, Math.max(1, store.bestWave)),
      score: Math.max(existingMe?.score ?? 0, store.highScore),
      isPlayer: true,
    });
  }

  return Array.from(byId.values()).sort(
    (a, b) => b.wave - a.wave || (b.score ?? 0) - (a.score ?? 0)
  );
}

export function getScoreLeaderboard(
  store: HubStore,
  cloudEntries: CloudLeaderboardRecord[] = [],
  currentUid?: string | null
): ScoreRecord[] {
  const base: ScoreRecord[] = [
    { id: '1nonlyvon', name: '1NONLYV0N', score: 86400, wave: 14 },
    { id: '304souls', name: '304SOULS', score: 42800, wave: 9 },
    { id: 'nyanpilot', name: 'NYANPILOT', score: 29400, wave: 7 },
    { id: 'voidace', name: 'VOIDACE77', score: 18500, wave: 5 },
    { id: 'arwing', name: 'CORNERIA', score: 9200, wave: 3 },
  ];

  const byId = new Map<string, ScoreRecord>();
  for (const row of base) byId.set(row.id, row);

  for (const entry of cloudEntries) {
    if (entry.highScore <= 0 && entry.bestWave <= 0) continue;
    const isMe = Boolean(currentUid && entry.uid === currentUid);
    byId.set(entry.uid, {
      id: entry.uid,
      name: entry.callsign,
      score: entry.highScore,
      wave: Math.max(1, entry.bestWave),
      isPlayer: isMe,
    });
  }

  if (store.highScore > 0 || store.bestWave > 0) {
    const localKey = currentUid || 'local-pilot';
    const existingMe = byId.get(localKey);
    byId.set(localKey, {
      id: localKey,
      name: sanitizeCallsign(store.callsign),
      score: Math.max(existingMe?.score ?? 0, store.highScore),
      wave: Math.max(existingMe?.wave ?? 0, Math.max(1, store.bestWave)),
      isPlayer: true,
    });
  }

  return Array.from(byId.values()).sort((a, b) => b.score - a.score || b.wave - a.wave);
}

export function getDailyLeaderboard(
  store: HubStore,
  cloudEntries: CloudLeaderboardRecord[] = [],
  currentUid?: string | null
): ScoreRecord[] {
  const todayUtc = getUtcDateKey();
  const rng = createSeededRng(`daily-seed-lb-${todayUtc}`);
  const rivals = ['SEED-V0N', 'SOLAR-RX', 'CRYO-ACE', 'NEXUS-9', 'KRAIT-04'];
  const base: ScoreRecord[] = rivals.map((name, i) => {
    const wave = Math.max(2, 11 - i * 2 + Math.floor(rng() * 3));
    const score = Math.round((48000 - i * 8400 + rng() * 6200) / 50) * 50;
    return {
      id: `daily-rival-${i}`,
      name,
      score,
      wave,
    };
  });

  const byId = new Map<string, ScoreRecord>();
  for (const row of base) byId.set(row.id, row);

  for (const entry of cloudEntries) {
    if (entry.dailyDate !== todayUtc || (entry.dailyScore <= 0 && entry.dailyWave <= 0)) {
      continue;
    }
    const isMe = Boolean(currentUid && entry.uid === currentUid);
    byId.set(entry.uid, {
      id: entry.uid,
      name: entry.callsign,
      score: entry.dailyScore,
      wave: Math.max(1, entry.dailyWave),
      isPlayer: isMe,
    });
  }

  if (
    store.dailyRecord &&
    store.dailyRecord.dateKey === todayUtc &&
    (store.dailyRecord.bestScore > 0 || store.dailyRecord.bestWave > 0)
  ) {
    const localKey = currentUid || 'local-pilot';
    const existingMe = byId.get(localKey);
    byId.set(localKey, {
      id: localKey,
      name: sanitizeCallsign(store.callsign),
      score: Math.max(existingMe?.score ?? 0, store.dailyRecord.bestScore),
      wave: Math.max(existingMe?.wave ?? 0, Math.max(1, store.dailyRecord.bestWave)),
      isPlayer: true,
    });
  }

  return Array.from(byId.values()).sort((a, b) => b.score - a.score || b.wave - a.wave);
}
