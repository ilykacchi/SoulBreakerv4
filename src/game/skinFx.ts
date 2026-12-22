import {
  MuzzleOverrideId,
  RAINBOW_FLAME_COLORS,
  SHIP_PALETTE_THEMES,
  ShipSkin,
  SkinCustomization,
  TrailOverrideId,
} from './hubState';
import { getShipRigSpec, renderSkinStructuralRig } from './shipRigFx';

export { getShipRigSpec, renderSkinStructuralRig };

export type FlameStyle =
  | 'twin-lance'
  | 'solar-ribbon'
  | 'stealth-split'
  | 'heavy-core'
  | 'needle-spike'
  | 'trident-triple'
  | 'void-helix'
  | 'halo-ring'
  | 'magma-drip'
  | 'cryo-shatter'
  | 'acid-drip'
  | 'synth-bars'
  | 'rainbow-nyan'
  | 'tribute-invader'
  | 'tribute-viper'
  | 'tribute-arwing'
  | 'tribute-falcon';

export type FireStyle =
  | 'twin-bolt'
  | 'solar-orb'
  | 'stealth-dart'
  | 'crimson-lance'
  | 'venom-fang'
  | 'trident-wave'
  | 'void-singularity'
  | 'halo-disc'
  | 'magma-meteor'
  | 'cryo-icicle'
  | 'lightning-arc'
  | 'rainbow-star'
  | 'invader-pulse'
  | 'viper-laser'
  | 'arwing-laser'
  | 'falcon-bolt';

export type MuzzleStyle = 'star' | 'ring' | 'cross' | 'chevron' | 'burst' | 'rainbow';

export type DeathStyle =
  | 'death-invader-78'
  | 'death-vanguard'
  | 'death-crimson'
  | 'death-emerald'
  | 'death-cobalt'
  | 'death-solar'
  | 'death-trident'
  | 'death-red-baron'
  | 'death-amethyst'
  | 'death-vic-viper'
  | 'death-nighthawk'
  | 'death-phantom'
  | 'death-venom'
  | 'death-goldwing'
  | 'death-blood-moon'
  | 'death-cyberpunk'
  | 'death-x-striker'
  | 'death-area-51'
  | 'death-inferno'
  | 'death-arwing-64'
  | 'death-ronin'
  | 'death-frostbite'
  | 'death-phoenix'
  | 'death-voidwalker'
  | 'death-arc-volt'
  | 'death-valkyrie'
  | 'death-omega'
  | 'death-eclipse'
  | 'death-nebula'
  | 'death-blue-falcon'
  | 'death-supernova'
  | 'death-chronos'
  | 'death-astral'
  | 'death-blackhole'
  | 'death-seraphim'
  | 'death-celestial'
  | 'death-hyperion'
  | 'death-star-god'
  | 'death-soul-guard'
  | 'death-nyan-cat'
  | 'death-kraken'
  | 'death-sunbreaker'
  | 'death-shiver'
  | 'death-basilisk'
  | 'death-spectre'
  | 'death-meteor'
  | 'death-prismatic'
  | 'death-obsidian'
  | 'death-zenith'
  | 'death-r9-arrow'
  | 'death-samus-gunship'
  | 'death-pac-chomp'
  | 'death-blue-bomber'
  | 'death-epoch-jet'
  | 'death-soul-breaker'
  | 'death-vortex-disc'
  | 'death-katana-slash'
  | 'death-aegis-shatter'
  | 'death-chrono-warp'
  | 'death-prism-flare'
  | 'death-void-pulse'
  | 'death-solar-nova';

export interface FlameFxSpec {
  style: FlameStyle;
  label: string;
  outer: string;    // Flame.O (outer plume)
  primary: string;  // Flame.M (mid plume)
  core: string;     // Flame.C (inner core)
  tip: string;      // Flame.T (exhaust tip)
  cycle?: boolean;  // Flame.Cycle (alternates O & T)
  rainbow?: boolean;// Flame.Rainbow (Nyan 6-stripe)
  frequency: number;
  spread: number;
  length: number;
  particleShape: 'square' | 'diamond' | 'bar' | 'ring' | 'rainbow';
}

export interface FireFxSpec {
  style: FireStyle;
  label: string;
  muzzleStyle: MuzzleStyle;
  ammoW: number;        // Ammo.Size.X
  ammoH: number;        // Ammo.Size.Y
  ammoColors: string[]; // Ammo.Colors
  primary: string;      // Ammo.Colors[0]
  secondary: string;    // Ammo.Colors[1] ?? Ammo.Colors[0]
  core: string;
  spinSpeed: number;
  trailRate: number;
  pitchStart: number;
  pitchEnd: number;
  wave: OscillatorType;
}

export interface DashFxSpec {
  primary: string;
  secondary: string;
  rainbow?: boolean;
}

export interface NovaFxSpec {
  primary: string;
  secondary: string;
  label: string;
  rainbow?: boolean;
}

export type TrailStyle =
  | 'ion-sparks'
  | 'star-dust'
  | 'plasma-bubbles'
  | 'helix-ribbon'
  | 'glitch-pixels'
  | 'prism-wake';

export interface TrailFxSpec {
  style: TrailStyle;
  label: string;
  primary: string;
  secondary: string;
  rainbow?: boolean;
}

export interface DeathFxSpec {
  style: DeathStyle;
  label: string;
  colors: [string, string, string];
  ringCount: number;
  shards: number;
  banner?: string;
}

export interface SkinFxProfile {
  flame: FlameFxSpec;
  fire: FireFxSpec;
  dash: DashFxSpec;
  nova: NovaFxSpec;
  death: DeathFxSpec;
  trail?: TrailFxSpec;
}

const F = (
  style: FlameStyle,
  label: string,
  outer: string,
  primary: string,
  core: string,
  tip: string,
  opts?: { cycle?: boolean; rainbow?: boolean; frequency?: number; spread?: number; length?: number; particleShape?: FlameFxSpec['particleShape'] }
): FlameFxSpec => ({
  style,
  label,
  outer,
  primary,
  core,
  tip,
  cycle: opts?.cycle,
  rainbow: opts?.rainbow,
  frequency: opts?.frequency ?? 32,
  spread: opts?.spread ?? 1.1,
  length: opts?.length ?? 1.1,
  particleShape: opts?.particleShape ?? 'square',
});

const A = (
  style: FireStyle,
  label: string,
  muzzleStyle: MuzzleStyle,
  ammoW: number,
  ammoH: number,
  ammoColors: string[],
  opts?: { spinSpeed?: number; trailRate?: number; pitchStart?: number; pitchEnd?: number; wave?: OscillatorType }
): FireFxSpec => ({
  style,
  label,
  muzzleStyle,
  ammoW,
  ammoH,
  ammoColors,
  primary: ammoColors[0],
  secondary: ammoColors[1] ?? ammoColors[0],
  core: '#FFFFFF',
  spinSpeed: opts?.spinSpeed ?? 0,
  trailRate: opts?.trailRate ?? 0.55,
  pitchStart: opts?.pitchStart ?? 700,
  pitchEnd: opts?.pitchEnd ?? 220,
  wave: opts?.wave ?? 'square',
});

export const SKIN_FX_MAP: Record<string, SkinFxProfile> = {
  'OMEGA GENESIS': {
    flame: F('heavy-core', 'OMEGA GENESIS JET', '#FF2A6D', '#38E8FF', '#FFFFFF', '#FFD741', { cycle: true }),
    fire: A('crimson-lance', 'GENESIS BEAM', 'burst', 4, 15, ['#FF2A6D', '#38E8FF'], { trailRate: 0.85, pitchStart: 420, pitchEnd: 110, wave: 'sawtooth' }),
    dash: { primary: '#FF2A6D', secondary: '#38E8FF' },
    nova: { primary: '#FF2A6D', secondary: '#FFD741', label: 'OMEGA GENESIS NOVA!' },
    death: { style: 'death-omega', label: 'GENESIS COLLAPSE', colors: ['#FF2A6D', '#38E8FF', '#FFD741'], ringCount: 4, shards: 40 },
  },
  'ASTRAL HYDRA': {
    flame: F('acid-drip', 'HYDRA VENOM JET', '#22C55E', '#38BDF8', '#FFFFFF', '#FACC15', { cycle: true }),
    fire: A('venom-fang', 'HYDRA FANGS', 'chevron', 4, 14, ['#22C55E', '#38BDF8'], { trailRate: 0.8, pitchStart: 720, pitchEnd: 240, wave: 'sawtooth' }),
    dash: { primary: '#22C55E', secondary: '#38BDF8' },
    nova: { primary: '#22C55E', secondary: '#FACC15', label: 'ASTRAL HYDRA NOVA!' },
    death: { style: 'death-basilisk', label: 'HYDRA COIL SPLIT', colors: ['#22C55E', '#38BDF8', '#FACC15'], ringCount: 3, shards: 34 },
  },
  'VOID KRAKEN': {
    flame: F('void-helix', 'ABYSSAL KRAKEN JET', '#0284C7', '#38E8FF', '#FFFFFF', '#EC4899', { cycle: true }),
    fire: A('void-singularity', 'KRAKEN INK', 'ring', 4, 14, ['#38E8FF', '#0284C7'], { trailRate: 0.8, pitchStart: 380, pitchEnd: 95, wave: 'sine' }),
    dash: { primary: '#38E8FF', secondary: '#0284C7' },
    nova: { primary: '#38E8FF', secondary: '#EC4899', label: 'VOID KRAKEN NOVA!' },
    death: { style: 'death-kraken', label: 'ABYSS LASH', colors: ['#38E8FF', '#0284C7', '#EC4899'], ringCount: 4, shards: 36 },
  },
  'SOLAR TITAN': {
    flame: F('solar-ribbon', 'SOLAR TITAN PLUME', '#F59E0B', '#EF4444', '#FFFFFF', '#FEF9C3', { cycle: true }),
    fire: A('solar-orb', 'TITAN FLARES', 'star', 4, 14, ['#F59E0B', '#EF4444'], { trailRate: 0.82, pitchStart: 560, pitchEnd: 160, wave: 'sawtooth' }),
    dash: { primary: '#F59E0B', secondary: '#EF4444' },
    nova: { primary: '#F59E0B', secondary: '#FEF9C3', label: 'SOLAR TITAN NOVA!' },
    death: { style: 'death-solar-nova', label: 'TITAN SUNFALL', colors: ['#F59E0B', '#EF4444', '#FEF9C3'], ringCount: 4, shards: 36 },
  },
  'CHRONO WARDEN': {
    flame: F('halo-ring', 'TEMPORAL WARDEN', '#D97706', '#10B981', '#FFFFFF', '#38BDF8', { cycle: true }),
    fire: A('halo-disc', 'CHRONO DIALS', 'ring', 4, 14, ['#10B981', '#D97706'], { trailRate: 0.8, pitchStart: 840, pitchEnd: 380, wave: 'sine' }),
    dash: { primary: '#10B981', secondary: '#D97706' },
    nova: { primary: '#10B981', secondary: '#38BDF8', label: 'CHRONO WARDEN NOVA!' },
    death: { style: 'death-chronos', label: 'TEMPORAL LOCK', colors: ['#10B981', '#D97706', '#38BDF8'], ringCount: 4, shards: 34 },
  },
  'AETHER SOVEREIGN': {
    flame: F('halo-ring', 'MYTHIC AETHER WINGS', '#C084FC', '#F472B6', '#FFFFFF', '#38E8FF', { cycle: true }),
    fire: A('lightning-arc', 'AETHER PRISM LANCE', 'star', 5, 16, ['#C084FC', '#F472B6', '#38E8FF'], { trailRate: 0.9, pitchStart: 980, pitchEnd: 320, wave: 'sawtooth' }),
    dash: { primary: '#C084FC', secondary: '#38E8FF' },
    nova: { primary: '#C084FC', secondary: '#F472B6', label: 'AETHER ANNIHILATION!' },
    death: { style: 'death-zenith', label: 'MYTHIC ASCENSION', colors: ['#C084FC', '#F472B6', '#38E8FF'], ringCount: 4, shards: 42 },
  },
  // #01 INVADER-78 (SPACE INVADERS TRIBUTE)
  'INVADER-78': {
    flame: F('tribute-invader', 'ARCADE ION 78', '#198C37', '#4BFF7D', '#FFFFFF', '#32DC5F', { frequency: 28 }),
    fire: A('invader-pulse', '78 PHOSPHOR', 'cross', 4, 13, ['#4BFF78'], { pitchStart: 660, pitchEnd: 210, wave: 'square' }),
    dash: { primary: '#4BFF7D', secondary: '#FFDC50' },
    nova: { primary: '#4BFF78', secondary: '#FFDC50', label: 'ARCADE NOVA!' },
    death: { style: 'death-invader-78', label: 'GAME OVER 1978', colors: ['#4BFF7D', '#FFFFFF', '#FFDC50'], ringCount: 2, shards: 24, banner: 'GAME OVER 1978' },
  },
  // #02 VANGUARD
  VANGUARD: {
    flame: F('twin-lance', 'ION LANCE', '#197DDC', '#46EBFF', '#FFFFFF', '#28AFFA'),
    fire: A('twin-bolt', 'PLASMA PULSE', 'cross', 3, 12, ['#5AF5FF'], { pitchStart: 700, pitchEnd: 230, wave: 'square' }),
    dash: { primary: '#46EBFF', secondary: '#FF415F' },
    nova: { primary: '#5AF5FF', secondary: '#FF415F', label: 'VANGUARD NOVA!' },
    death: { style: 'death-vanguard', label: 'WING SHEAR BEAM', colors: ['#46EBFF', '#FFFFFF', '#FF415F'], ringCount: 2, shards: 24 },
  },
  // #03 CRIMSON — Ruby & Molten Gold
  CRIMSON: {
    flame: F('heavy-core', 'SCARLET BURN', '#5E0824', '#FF2153', '#FFF9B8', '#FFB81C', { cycle: true, frequency: 28 }),
    fire: A('crimson-lance', 'BREACH LANCE', 'burst', 3, 12, ['#FF2153', '#FFB81C'], { pitchStart: 460, pitchEnd: 130, wave: 'sawtooth' }),
    dash: { primary: '#FF2153', secondary: '#FFB81C' },
    nova: { primary: '#FF2153', secondary: '#2BFFF6', label: 'CRIMSON NOVA!' },
    death: { style: 'death-crimson', label: 'CLUSTER DETONATE', colors: ['#FF2153', '#FFB81C', '#2BFFF6'], ringCount: 3, shards: 32 },
  },
  // #04 EMERALD — Mint Jade & Fuchsia Ion
  EMERALD: {
    flame: F('needle-spike', 'VERDANT JET', '#009EFF', '#2BFF9C', '#FFEE29', '#FF38B8', { cycle: true, frequency: 34 }),
    fire: A('venom-fang', 'EMERALD DARTS', 'chevron', 3, 12, ['#2BFF9C', '#FF38B8'], { pitchStart: 780, pitchEnd: 280, wave: 'triangle' }),
    dash: { primary: '#2BFF9C', secondary: '#FF38B8' },
    nova: { primary: '#2BFF9C', secondary: '#009EFF', label: 'EMERALD NOVA!' },
    death: { style: 'death-emerald', label: 'SPORE DISSOLVE', colors: ['#2BFF9C', '#FF38B8', '#FFEE29'], ringCount: 2, shards: 28 },
  },
  // #05 COBALT — Sky Electric & Violet
  COBALT: {
    flame: F('trident-triple', 'AZURE THRUST', '#7A2EFF', '#33D1FF', '#FFF599', '#FF9424', { cycle: true }),
    fire: A('trident-wave', 'COBALT BOLTS', 'ring', 3, 12, ['#33D1FF', '#7A2EFF'], { pitchStart: 620, pitchEnd: 250, wave: 'square' }),
    dash: { primary: '#33D1FF', secondary: '#FF9424' },
    nova: { primary: '#33D1FF', secondary: '#7A2EFF', label: 'COBALT NOVA!' },
    death: { style: 'death-cobalt', label: 'SONAR CRUSH', colors: ['#33D1FF', '#7A2EFF', '#FF9424'], ringCount: 4, shards: 26 },
  },
  // #06 SOLAR — Tangerine & Hot Rose
  SOLAR: {
    flame: F('solar-ribbon', 'CORONA RIBBON', '#F01872', '#FF8D1A', '#FFF99E', '#B8FF24', { cycle: true, frequency: 26, particleShape: 'diamond' }),
    fire: A('solar-orb', 'SOLAR FLARES', 'star', 3, 12, ['#FF8D1A', '#F01872'], { trailRate: 0.72, pitchStart: 540, pitchEnd: 165, wave: 'sawtooth' }),
    dash: { primary: '#FF8D1A', secondary: '#F01872' },
    nova: { primary: '#FF8D1A', secondary: '#B8FF24', label: 'SOLAR NOVA!' },
    death: { style: 'death-solar', label: 'CORONA RAYS', colors: ['#FF8D1A', '#F01872', '#B8FF24'], ringCount: 3, shards: 32 },
  },
  // #07 TRIDENT — Aqua Reef & Coral
  TRIDENT: {
    flame: F('trident-triple', 'HYDRO JETS', '#FF4B6E', '#45FFE8', '#FFFFFF', '#FFE233', { cycle: true }),
    fire: A('trident-wave', 'HYDRO LANCE', 'ring', 4, 13, ['#45FFE8', '#FF4B6E'], { pitchStart: 640, pitchEnd: 260, wave: 'square' }),
    dash: { primary: '#45FFE8', secondary: '#FF4B6E' },
    nova: { primary: '#45FFE8', secondary: '#FFE233', label: 'TRIDENT NOVA!' },
    death: { style: 'death-trident', label: 'TRIPLE PRONG SPLIT', colors: ['#45FFE8', '#FF4B6E', '#FFE233'], ringCount: 3, shards: 28 },
  },
  // #08 RED BARON — Cherry Scarlet & Ivory
  'RED BARON': {
    flame: F('twin-lance', 'BARON AFTERBURN', '#F21D41', '#FFCC29', '#FFFFFF', '#3CF0FF', { frequency: 28 }),
    fire: A('crimson-lance', 'ACE TRACERS', 'chevron', 3, 13, ['#F21D41', '#FFCC29'], { pitchStart: 580, pitchEnd: 190, wave: 'sawtooth' }),
    dash: { primary: '#F21D41', secondary: '#FFCC29' },
    nova: { primary: '#F21D41', secondary: '#3CF0FF', label: 'BARON NOVA!' },
    death: { style: 'death-red-baron', label: 'TAILSPIN PLUNGE', colors: ['#F21D41', '#FFCC29', '#FFE7BD'], ringCount: 3, shards: 30 },
  },
  // #09 AMETHYST — Orchid Prism & Turquoise
  AMETHYST: {
    flame: F('void-helix', 'CRYSTAL PLUME', '#00C4EB', '#F26BFF', '#FFF452', '#5EFFAE', { cycle: true, particleShape: 'diamond' }),
    fire: A('halo-disc', 'AMETHYST SHARDS', 'star', 3, 12, ['#F26BFF', '#00C4EB'], { pitchStart: 860, pitchEnd: 320, wave: 'triangle' }),
    dash: { primary: '#F26BFF', secondary: '#00C4EB' },
    nova: { primary: '#F26BFF', secondary: '#5EFFAE', label: 'AMETHYST NOVA!' },
    death: { style: 'death-amethyst', label: 'GEM OCTAHEDRON', colors: ['#F26BFF', '#00C4EB', '#FFF452'], ringCount: 3, shards: 28 },
  },
  // #10 VIC VIPER (GRADIUS TRIBUTE)
  'VIC VIPER': {
    flame: F('tribute-viper', 'OPTION THRUST', '#286EF5', '#5AC3FF', '#FFFFFF', '#FF4655', { frequency: 34 }),
    fire: A('viper-laser', 'GRADIUS LASER', 'chevron', 4, 14, ['#5FD2FF', '#FF4B5A'], { trailRate: 0.7, pitchStart: 840, pitchEnd: 260, wave: 'square' }),
    dash: { primary: '#5FD2FF', secondary: '#FF4B5A' },
    nova: { primary: '#5FD2FF', secondary: '#FF4B5A', label: 'VIPER NOVA!' },
    death: { style: 'death-vic-viper', label: 'OPTION EJECT', colors: ['#5FD2FF', '#FF4B5A', '#FFD741'], ringCount: 3, shards: 30, banner: 'OPTION EJECTED!' },
  },
  // #11 NIGHTHAWK — Stealth Obsidian & Laser Red
  NIGHTHAWK: {
    flame: F('stealth-split', 'BLACKOUT VENT', '#D91448', '#FF2957', '#FFC400', '#A51E2D', { frequency: 30, particleShape: 'bar' }),
    fire: A('stealth-dart', 'NIGHT DARTS', 'chevron', 3, 13, ['#FF2957', '#FFC400'], { pitchStart: 820, pitchEnd: 260, wave: 'triangle' }),
    dash: { primary: '#FF2957', secondary: '#FFC400' },
    nova: { primary: '#FF2957', secondary: '#FFC400', label: 'NIGHTHAWK NOVA!' },
    death: { style: 'death-nighthawk', label: 'STEALTH AMBUSH', colors: ['#FF2957', '#FFC400', '#28304D'], ringCount: 2, shards: 26 },
  },
  // #12 PHANTOM — Periwinkle & Neon Jade
  PHANTOM: {
    flame: F('stealth-split', 'WHISPER JETS', '#A8BAFF', '#12D691', '#E6FFFF', '#FF45C4', { cycle: true, frequency: 34, particleShape: 'bar' }),
    fire: A('stealth-dart', 'PHASE NEEDLES', 'chevron', 3, 13, ['#12D691', '#FF45C4'], { pitchStart: 920, pitchEnd: 340, wave: 'triangle' }),
    dash: { primary: '#12D691', secondary: '#FF45C4' },
    nova: { primary: '#12D691', secondary: '#A8BAFF', label: 'PHANTOM NOVA!' },
    death: { style: 'death-phantom', label: 'SIGNAL TEAR', colors: ['#12D691', '#FF45C4', '#A8BAFF'], ringCount: 2, shards: 26 },
  },
  // #13 VENOM — Chartreuse & Plum Viper
  VENOM: {
    flame: F('acid-drip', 'TOXIN KATANA JET', '#8017D6', '#CCFF1A', '#24FFF0', '#FF1F92', { cycle: true, particleShape: 'diamond' }),
    fire: A('venom-fang', 'VENOM EDGE', 'burst', 3, 13, ['#CCFF1A', '#FF1F92'], { pitchStart: 690, pitchEnd: 210, wave: 'sawtooth' }),
    dash: { primary: '#CCFF1A', secondary: '#8017D6' },
    nova: { primary: '#CCFF1A', secondary: '#FF1F92', label: 'VENOM NOVA!' },
    death: { style: 'death-venom', label: 'CAUSTIC DRIP', colors: ['#CCFF1A', '#8017D6', '#FF1F92'], ringCount: 3, shards: 30 },
  },
  // #14 GOLDWING — Imperial Gold & Sapphire
  GOLDWING: {
    flame: F('heavy-core', 'SOVEREIGN GOLD', '#1E55FF', '#FFDA3D', '#FFFBE6', '#FF2E63', { cycle: true, particleShape: 'diamond' }),
    fire: A('crimson-lance', 'GILDED LANCE', 'star', 3, 13, ['#FFDA3D', '#1E55FF'], { trailRate: 0.7, pitchStart: 760, pitchEnd: 320, wave: 'square' }),
    dash: { primary: '#FFDA3D', secondary: '#1E55FF' },
    nova: { primary: '#FFDA3D', secondary: '#FF2E63', label: 'MIDAS NOVA!' },
    death: { style: 'death-goldwing', label: 'GOLD SHOWER', colors: ['#FFDA3D', '#1E55FF', '#FF2E63'], ringCount: 4, shards: 34 },
  },
  // #15 BLOOD MOON — Crimson Coral & Plum
  'BLOOD MOON': {
    flame: F('solar-ribbon', 'CRIMSON ECLIPSE', '#5A1485', '#FF3662', '#FFB940', '#C7FAFF', { cycle: true, particleShape: 'diamond' }),
    fire: A('crimson-lance', 'BLOOD SCYTHE', 'chevron', 4, 13, ['#FF3662', '#FFB940'], { pitchStart: 480, pitchEnd: 130, wave: 'sawtooth' }),
    dash: { primary: '#FF3662', secondary: '#FFB940' },
    nova: { primary: '#FF3662', secondary: '#5A1485', label: 'CRIMSON ECLIPSE!' },
    death: { style: 'death-blood-moon', label: 'CRESCENT SLASH', colors: ['#FF3662', '#FFB940', '#5A1485'], ringCount: 3, shards: 30 },
  },
  // #16 CYBERPUNK — Synth Magenta & Laser Lemon
  CYBERPUNK: {
    flame: F('synth-bars', 'NEON OVERDRIVE', '#FFE600', '#FF1FA3', '#00FFF5', '#6EFF2E', { cycle: true, particleShape: 'bar' }),
    fire: A('lightning-arc', 'CYBER BOLTS', 'chevron', 4, 13, ['#FF1FA3', '#FFE600', '#00FFF5'], { trailRate: 0.76, pitchStart: 880, pitchEnd: 250, wave: 'sawtooth' }),
    dash: { primary: '#FF1FA3', secondary: '#00FFF5' },
    nova: { primary: '#FF1FA3', secondary: '#FFE600', label: 'CYBER NOVA!' },
    death: { style: 'death-cyberpunk', label: 'RGB FLATLINE', colors: ['#FF1FA3', '#FFE600', '#00FFF5'], ringCount: 3, shards: 30, banner: 'FLATLINED' },
  },
  // #17 X-STRIKER — Pearl & Tangerine Shock
  'X-STRIKER': {
    flame: F('twin-lance', 'SHOCK AFTERBURN', '#FF294F', '#FF6F1F', '#FFFFFF', '#14FFEC', { cycle: true }),
    fire: A('twin-bolt', 'STRIKER TWIN', 'cross', 4, 13, ['#FF6F1F', '#14FFEC'], { pitchStart: 720, pitchEnd: 240, wave: 'square' }),
    dash: { primary: '#FF6F1F', secondary: '#14FFEC' },
    nova: { primary: '#FF6F1F', secondary: '#14FFEC', label: 'X-STRIKE NOVA!' },
    death: { style: 'death-x-striker', label: 'X-CROSS FLARE', colors: ['#FF6F1F', '#14FFEC', '#FF294F'], ringCount: 3, shards: 28 },
  },
  // #18 AREA 51 — Chrome Lilac & Alien Neon
  'AREA 51': {
    flame: F('halo-ring', 'ROSWELL DRIVE', '#FF4AD9', '#2BFF72', '#FFFFFF', '#D9FF2E', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'ALIEN PLASMA', 'ring', 4, 13, ['#2BFF72', '#FF4AD9'], { pitchStart: 880, pitchEnd: 410, wave: 'sine' }),
    dash: { primary: '#2BFF72', secondary: '#FF4AD9' },
    nova: { primary: '#2BFF72', secondary: '#D9FF2E', label: 'UFO ABDUCT NOVA!' },
    death: { style: 'death-area-51', label: 'BEAM ABDUCTION', colors: ['#2BFF72', '#FF4AD9', '#D9FF2E'], ringCount: 3, shards: 28 },
  },
  // #19 INFERNO — Magma Ember & Frost Flame
  INFERNO: {
    flame: F('magma-drip', 'HELLFIRE CORE', '#1EB8FF', '#FF501A', '#FFF45C', '#CA4DFF', { cycle: true, frequency: 24 }),
    fire: A('magma-meteor', 'MAGMA SHELLS', 'burst', 4, 13, ['#FF501A', '#1EB8FF'], { trailRate: 0.8, pitchStart: 360, pitchEnd: 95, wave: 'sawtooth' }),
    dash: { primary: '#FF501A', secondary: '#1EB8FF' },
    nova: { primary: '#FF501A', secondary: '#FFF45C', label: 'INFERNO NOVA!' },
    death: { style: 'death-inferno', label: 'VOLCANIC ERUPT', colors: ['#FF501A', '#1EB8FF', '#FFF45C'], ringCount: 3, shards: 36 },
  },
  // #20 ARWING-64 (STAR FOX 64 TRIBUTE)
  'ARWING-64': {
    flame: F('tribute-arwing', 'G-DIFFUSER JET', '#1E78F5', '#50F0FF', '#FFFFFF', '#2DB9FF', { frequency: 34, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'HYPER TWIN LASER', 'chevron', 4, 14, ['#55EBFF', '#FFFFFF'], { trailRate: 0.65, pitchStart: 880, pitchEnd: 240, wave: 'square' }),
    dash: { primary: '#55EBFF', secondary: '#2D73F5' },
    nova: { primary: '#55EBFF', secondary: '#FF374B', label: 'ARWING NOVA!' },
    death: { style: 'death-arwing-64', label: 'SPIRAL CRASH', colors: ['#55EBFF', '#FF374B', '#FFFFFF'], ringCount: 3, shards: 28, banner: 'DO A BARREL ROLL!' },
  },
  // #21 RONIN — Sakura Cream & Vermilion
  RONIN: {
    flame: F('needle-spike', 'BLADE THRUST', '#FF2E54', '#FFE8EE', '#FFFFFF', '#42FFF2', { cycle: true, particleShape: 'diamond' }),
    fire: A('crimson-lance', 'KATANA SLASH', 'chevron', 3, 14, ['#FF2E54', '#42FFF2'], { pitchStart: 780, pitchEnd: 210, wave: 'triangle' }),
    dash: { primary: '#FF2E54', secondary: '#42FFF2' },
    nova: { primary: '#FF2E54', secondary: '#FFD230', label: 'IAIJUTSU NOVA!' },
    death: { style: 'death-ronin', label: 'KATANA BISECT', colors: ['#FF2E54', '#FFE8EE', '#42FFF2'], ringCount: 2, shards: 30 },
  },
  // #22 FROSTBITE — Glacier Mint & Berry Ice
  FROSTBITE: {
    flame: F('cryo-shatter', 'CRYO SHARDS', '#D94DFF', '#8CF7FF', '#FFFFFF', '#FFE633', { cycle: true, particleShape: 'diamond' }),
    fire: A('cryo-icicle', 'GLACIAL SPIKES', 'star', 4, 13, ['#BFFFFA', '#D94DFF'], { trailRate: 0.65, pitchStart: 1060, pitchEnd: 440, wave: 'triangle' }),
    dash: { primary: '#BFFFFA', secondary: '#D94DFF' },
    nova: { primary: '#8CF7FF', secondary: '#D94DFF', label: 'GLACIAL NOVA!' },
    death: { style: 'death-frostbite', label: 'CRYO SNOWFLAKE', colors: ['#BFFFFA', '#D94DFF', '#FFE633'], ringCount: 3, shards: 32 },
  },
  // #23 PHOENIX — Firebird Gold & Violet Plume
  PHOENIX: {
    flame: F('solar-ribbon', 'PHOENIX PLUME', '#911EFF', '#FF941F', '#FFF466', '#47FFD9', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'REBIRTH FLARES', 'star', 4, 13, ['#FF941F', '#911EFF'], { trailRate: 0.78, pitchStart: 590, pitchEnd: 185, wave: 'sawtooth' }),
    dash: { primary: '#FF941F', secondary: '#911EFF' },
    nova: { primary: '#FF941F', secondary: '#47FFD9', label: 'PHOENIX NOVA!' },
    death: { style: 'death-phoenix', label: 'FIERY REBIRTH', colors: ['#FF941F', '#911EFF', '#FFF466'], ringCount: 4, shards: 34 },
  },
  // #24 VOIDWALKER — Obsidian & Neon Orchid
  VOIDWALKER: {
    flame: F('void-helix', 'ABYSSAL RIFT', '#42FFFA', '#FF29D4', '#FFFFFF', '#FFD429', { cycle: true, particleShape: 'ring' }),
    fire: A('void-singularity', 'RIFT ORBS', 'ring', 4, 14, ['#FF29D4', '#42FFFA'], { trailRate: 0.7, pitchStart: 380, pitchEnd: 105, wave: 'sine' }),
    dash: { primary: '#FF29D4', secondary: '#42FFFA' },
    nova: { primary: '#FF29D4', secondary: '#FFD429', label: 'RIFT NOVA!' },
    death: { style: 'death-voidwalker', label: 'DIMENSIONAL RIFT', colors: ['#FF29D4', '#42FFFA', '#FFD429'], ringCount: 3, shards: 30 },
  },
  // #25 ARC VOLT — Canary & Ultramarine Spark
  'ARC VOLT': {
    flame: F('trident-triple', 'TESLA ARC', '#0073FF', '#FFEE1A', '#FFFFFF', '#FF2E9C', { cycle: true, frequency: 40, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'VOLT BOLTS', 'star', 4, 14, ['#FFEE1A', '#0073FF', '#FF2E9C'], { trailRate: 0.78, pitchStart: 1040, pitchEnd: 280, wave: 'sawtooth' }),
    dash: { primary: '#FFEE1A', secondary: '#0073FF' },
    nova: { primary: '#FFEE1A', secondary: '#FF2E9C', label: 'TESLA NOVA!' },
    death: { style: 'death-arc-volt', label: 'LIGHTNING FORK', colors: ['#FFEE1A', '#0073FF', '#FF2E9C'], ringCount: 4, shards: 30 },
  },
  // #26 VALKYRIE — Pearl Blush & Emerald Wing
  VALKYRIE: {
    flame: F('twin-lance', 'SERAPH WINGS', '#00D992', '#FF70B8', '#FFFFFF', '#FFD94A', { cycle: true, particleShape: 'diamond' }),
    fire: A('trident-wave', 'PEARL LANCES', 'star', 4, 14, ['#FF70B8', '#00D992'], { pitchStart: 900, pitchEnd: 380, wave: 'triangle' }),
    dash: { primary: '#FF70B8', secondary: '#00D992' },
    nova: { primary: '#FF70B8', secondary: '#FFD94A', label: 'VALKYRIE NOVA!' },
    death: { style: 'death-valkyrie', label: 'FEATHER HALO', colors: ['#FF70B8', '#00D992', '#FFD94A'], ringCount: 3, shards: 30 },
  },
  // #27 OMEGA — Silver Titan & Crimson Gold
  OMEGA: {
    flame: F('heavy-core', 'APEX REACTOR', '#24FFF0', '#FF264E', '#FFFFFF', '#FFE033', { cycle: true }),
    fire: A('crimson-lance', 'OMEGA CANNON', 'burst', 4, 14, ['#FF264E', '#FFE033', '#24FFF0'], { trailRate: 0.72, pitchStart: 420, pitchEnd: 115, wave: 'sawtooth' }),
    dash: { primary: '#FF264E', secondary: '#24FFF0' },
    nova: { primary: '#FF264E', secondary: '#FFE033', label: 'OMEGA NOVA!' },
    death: { style: 'death-omega', label: 'SIEGE BREACH', colors: ['#FF264E', '#FFE033', '#24FFF0'], ringCount: 4, shards: 34 },
  },
  // #28 ECLIPSE — Umbra Corona & Amber Ring
  ECLIPSE: {
    flame: F('solar-ribbon', 'UMBRA CORONA', '#29E8FF', '#FF7A14', '#FFF478', '#1C1630', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'CORONA DARTS', 'chevron', 4, 14, ['#FF7A14', '#29E8FF'], { pitchStart: 540, pitchEnd: 170, wave: 'sawtooth' }),
    dash: { primary: '#FF7A14', secondary: '#29E8FF' },
    nova: { primary: '#FF7A14', secondary: '#FFF478', label: 'UMBRA NOVA!' },
    death: { style: 'death-eclipse', label: 'UMBRA CORONA', colors: ['#FF7A14', '#FFF478', '#29E8FF'], ringCount: 3, shards: 30 },
  },
  // #29 NEBULA — Bubblegum & Caribbean Drift
  NEBULA: {
    flame: F('void-helix', 'COSMIC DRIFT', '#00D4B8', '#FF75D8', '#FFFFFF', '#FFF55A', { cycle: true, particleShape: 'diamond' }),
    fire: A('void-singularity', 'NEBULA PRISM', 'star', 4, 14, ['#FF75D8', '#00D4B8', '#FFF55A'], { trailRate: 0.78, pitchStart: 760, pitchEnd: 260, wave: 'sine' }),
    dash: { primary: '#FF75D8', secondary: '#00D4B8' },
    nova: { primary: '#FF75D8', secondary: '#00D4B8', label: 'NEBULA NOVA!' },
    death: { style: 'death-nebula', label: 'GALAXY SPIRAL', colors: ['#FF75D8', '#00D4B8', '#FFF55A'], ringCount: 4, shards: 34 },
  },
  // #30 BLUE FALCON (F-ZERO TRIBUTE)
  'BLUE FALCON': {
    flame: F('tribute-falcon', 'BOOST POWER JET', '#1E6EF5', '#FFE141', '#FFFFFF', '#4BD7FF', { frequency: 36, particleShape: 'diamond' }),
    fire: A('falcon-bolt', 'F-ZERO BOOST', 'chevron', 4, 14, ['#4BDCFF', '#FFE141'], { trailRate: 0.72, pitchStart: 820, pitchEnd: 240, wave: 'square' }),
    dash: { primary: '#FFE141', secondary: '#4BDCFF' },
    nova: { primary: '#4BDCFF', secondary: '#FFE141', label: 'BOOST NOVA!' },
    death: { style: 'death-blue-falcon', label: 'BOOST CRASH', colors: ['#4BDCFF', '#FFE141', '#FFFFFF'], ringCount: 3, shards: 30, banner: 'YOU LOST BOOST POWER!' },
  },
  // #31 SUPERNOVA — Creamsicle & Cosmic Teal
  SUPERNOVA: {
    flame: F('heavy-core', 'NOVA PULSE', '#14FFE8', '#FF5C33', '#FFF2BD', '#FF38C7', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'STARBURST TRI', 'star', 4, 14, ['#FF5C33', '#14FFE8', '#FF38C7'], { trailRate: 0.8, pitchStart: 690, pitchEnd: 220, wave: 'sawtooth' }),
    dash: { primary: '#FF5C33', secondary: '#14FFE8' },
    nova: { primary: '#FF5C33', secondary: '#FF38C7', label: 'HYPER SUPERNOVA!' },
    death: { style: 'death-supernova', label: 'WHITE DWARF BLAST', colors: ['#FF5C33', '#14FFE8', '#FF38C7'], ringCount: 4, shards: 36 },
  },
  // #32 CHRONOS — Bronze Copper & Jade Dial
  CHRONOS: {
    flame: F('halo-ring', 'TEMPORAL RINGS', '#F2AE52', '#00C49A', '#FFFFFF', '#FF4778', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'CHRONO DIALS', 'ring', 4, 14, ['#00E6B4', '#F2AE52', '#FF4778'], { pitchStart: 840, pitchEnd: 420, wave: 'sine' }),
    dash: { primary: '#00E6B4', secondary: '#F2AE52' },
    nova: { primary: '#00E6B4', secondary: '#FF4778', label: 'CHRONO NOVA!' },
    death: { style: 'death-chronos', label: 'CLOCKWORK REWIND', colors: ['#00E6B4', '#F2AE52', '#FF4778'], ringCount: 4, shards: 28, banner: 'TIME REWIND' },
  },
  // #33 ASTRAL — Indigo & Peach Constellation
  ASTRAL: {
    flame: F('twin-lance', 'STARLIGHT WAKE', '#5C6EFF', '#FF9E75', '#FFFFFF', '#FFE63B', { cycle: true, particleShape: 'diamond' }),
    fire: A('trident-wave', 'ASTRAL BEAMS', 'star', 4, 14, ['#FF9E75', '#5C6EFF'], { pitchStart: 920, pitchEnd: 370, wave: 'triangle' }),
    dash: { primary: '#FF9E75', secondary: '#5C6EFF' },
    nova: { primary: '#FF9E75', secondary: '#FFE63B', label: 'ASTRAL NOVA!' },
    death: { style: 'death-astral', label: 'CONSTELLATION', colors: ['#FF9E75', '#5C6EFF', '#FFE63B'], ringCount: 3, shards: 30 },
  },
  // #34 BLACKHOLE — Event Horizon & Ultraviolet
  BLACKHOLE: {
    flame: F('void-helix', 'EVENT HORIZON', '#38FAFF', '#9E29FF', '#FFFFFF', '#FF3BE8', { cycle: true, particleShape: 'ring' }),
    fire: A('void-singularity', 'SINGULARITY', 'ring', 4, 14, ['#9E29FF', '#FF3BE8', '#38FAFF'], { trailRate: 0.78, pitchStart: 320, pitchEnd: 85, wave: 'sine' }),
    dash: { primary: '#9E29FF', secondary: '#38FAFF' },
    nova: { primary: '#FF3BE8', secondary: '#38FAFF', label: 'SINGULARITY NOVA!' },
    death: { style: 'death-blackhole', label: 'EVENT HORIZON', colors: ['#9E29FF', '#FF3BE8', '#38FAFF'], ringCount: 4, shards: 34 },
  },
  // #35 SERAPHIM — Lily White & Citrus Arch
  SERAPHIM: {
    flame: F('halo-ring', 'RADIANT WINGS', '#FF47A3', '#A3FF47', '#FFFFFF', '#FFD93D', { cycle: true, particleShape: 'diamond' }),
    fire: A('trident-wave', 'SERAPH ARCS', 'star', 4, 14, ['#A3FF47', '#FF47A3'], { trailRate: 0.7, pitchStart: 960, pitchEnd: 410, wave: 'triangle' }),
    dash: { primary: '#A3FF47', secondary: '#FF47A3' },
    nova: { primary: '#A3FF47', secondary: '#FFD93D', label: 'SERAPH NOVA!' },
    death: { style: 'death-seraphim', label: 'LIGHT PILLARS', colors: ['#A3FF47', '#FF47A3', '#FFD93D'], ringCount: 4, shards: 32 },
  },
  // #36 CELESTIAL — Seafoam & Lavender Starship
  CELESTIAL: {
    flame: F('heavy-core', 'ASTRAL DRIVE', '#C878FF', '#7AFFDB', '#FFFFFF', '#FFCF38', { cycle: true, particleShape: 'diamond' }),
    fire: A('trident-wave', 'CELESTIAL TRI', 'star', 4, 14, ['#7AFFDB', '#C878FF', '#FFCF38'], { trailRate: 0.78, pitchStart: 880, pitchEnd: 330, wave: 'sine' }),
    dash: { primary: '#7AFFDB', secondary: '#C878FF' },
    nova: { primary: '#7AFFDB', secondary: '#FFCF38', label: 'CELESTIAL NOVA!' },
    death: { style: 'death-celestial', label: 'TRI-STAR SIGIL', colors: ['#7AFFDB', '#C878FF', '#FFCF38'], ringCount: 4, shards: 34 },
  },
  // #37 HYPERION — Iridescent Prism Lance
  HYPERION: {
    flame: F('synth-bars', 'PRISM LANCE JET', '#24FFF5', '#FF36B2', '#FFFFFF', '#FFE629', { cycle: true, particleShape: 'bar' }),
    fire: A('lightning-arc', 'HYPERION PRISM', 'chevron', 4, 14, ['#FF36B2', '#24FFF5', '#FFE629'], { trailRate: 0.75, pitchStart: 920, pitchEnd: 290, wave: 'sawtooth' }),
    dash: { primary: '#FF36B2', secondary: '#24FFF5' },
    nova: { primary: '#FF36B2', secondary: '#FFE629', label: 'HYPERION NOVA!' },
    death: { style: 'death-hyperion', label: 'PRISM REFRACT', colors: ['#FF36B2', '#24FFF5', '#FFE629'], ringCount: 4, shards: 32 },
  },
  // #38 STAR GOD — Sun King Gold & Ruby Plume
  'STAR GOD': {
    flame: F('needle-spike', 'CELESTIAL BLADE', '#FF296D', '#FFE854', '#FFFFFF', '#47FFF3', { cycle: true, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'DIVINE TRINITY', 'star', 4, 14, ['#FFE854', '#FF296D', '#47FFF3'], { trailRate: 0.85, pitchStart: 980, pitchEnd: 360, wave: 'triangle' }),
    dash: { primary: '#FFE854', secondary: '#FF296D' },
    nova: { primary: '#FFE854', secondary: '#47FFF3', label: 'DIVINE NOVA!' },
    death: { style: 'death-star-god', label: 'GODFALL RUNE', colors: ['#FFE854', '#FF296D', '#47FFF3'], ringCount: 4, shards: 38 },
  },
  // #39 SOUL GUARD (WEEKLY DROP)
  'SOUL GUARD': {
    flame: F('heavy-core', 'SOUL AEGIS JET', '#1E8CE1', '#4BF5FF', '#FFFFFF', '#FFD93D'),
    fire: A('twin-bolt', 'AEGIS BOLTS', 'cross', 4, 14, ['#4BF5FF', '#FFD93D'], { trailRate: 0.7, pitchStart: 760, pitchEnd: 250, wave: 'square' }),
    dash: { primary: '#4BF5FF', secondary: '#FFD93D' },
    nova: { primary: '#4BF5FF', secondary: '#FFD93D', label: 'AEGIS NOVA!' },
    death: { style: 'death-soul-guard', label: 'AEGIS HEX SHATTER', colors: ['#4BF5FF', '#FFD93D', '#FFFFFF'], ringCount: 3, shards: 30 },
  },
  // #40 NYAN CAT (NYAN CAT TRIBUTE)
  'NYAN CAT': {
    flame: F('rainbow-nyan', 'RAINBOW TRAIL', '#FF2D37', '#FFF037', '#FFFFFF', '#41EB5F', { rainbow: true, frequency: 28, spread: 1.35, length: 1.35, particleShape: 'rainbow' }),
    fire: A('rainbow-star', 'NYAN RAINBOW', 'rainbow', 4, 13, [...RAINBOW_FLAME_COLORS], { trailRate: 0.9, pitchStart: 980, pitchEnd: 520, wave: 'square' }),
    dash: { primary: '#FF2D37', secondary: '#37AFFF', rainbow: true },
    nova: { primary: '#FF2D37', secondary: '#FFF037', label: 'RAINBOW NOVA!', rainbow: true },
    death: { style: 'death-nyan-cat', label: 'NYAN PINWHEEL', colors: ['#FF2D37', '#FFF037', '#37AFFF'], ringCount: 3, shards: 36, banner: 'NYA NYA BOOOM!' },
  },
  // #41 KRAKEN — Biolume Teal & Tentacle Rose
  KRAKEN: {
    flame: F('acid-drip', 'ABYSSAL BIO-JET', '#FF3697', '#24FFD4', '#FFEE47', '#9C70FF', { cycle: true, frequency: 28, particleShape: 'diamond' }),
    fire: A('trident-wave', 'BIO-INK PULSE', 'ring', 4, 14, ['#24FFD4', '#FF3697'], { trailRate: 0.72, pitchStart: 520, pitchEnd: 170, wave: 'sine' }),
    dash: { primary: '#24FFD4', secondary: '#FF3697' },
    nova: { primary: '#24FFD4', secondary: '#FFEE47', label: 'KRAKEN NOVA!' },
    death: { style: 'death-kraken', label: 'TENTACLE LASH', colors: ['#24FFD4', '#FF3697', '#9C70FF'], ringCount: 3, shards: 32 },
  },
  // #42 SUNBREAKER — Amber Forge & Royal Cobalt
  SUNBREAKER: {
    flame: F('solar-ribbon', 'DAWN AFTERBURN', '#2E5CFF', '#FFCF4D', '#FFFFFF', '#FF3654', { cycle: true, frequency: 26, particleShape: 'diamond' }),
    fire: A('solar-orb', 'DAWNBREAKER FLARES', 'star', 4, 14, ['#FFCF4D', '#2E5CFF'], { trailRate: 0.78, pitchStart: 560, pitchEnd: 160, wave: 'sawtooth' }),
    dash: { primary: '#FFCF4D', secondary: '#2E5CFF' },
    nova: { primary: '#FFCF4D', secondary: '#FF3654', label: 'SUNBREAKER NOVA!' },
    death: { style: 'death-sunbreaker', label: 'SOLAR ANVIL', colors: ['#FFCF4D', '#2E5CFF', '#FF3654'], ringCount: 4, shards: 34 },
  },
  // #43 SHIVER — Glacial Ice & Coral Frost
  SHIVER: {
    flame: F('cryo-shatter', 'ZERO-KELVIN JET', '#FF6680', '#38FFF8', '#FFFFFF', '#FFE84D', { cycle: true, frequency: 36, particleShape: 'diamond' }),
    fire: A('cryo-icicle', 'FROST NEEDLES', 'chevron', 3, 15, ['#38FFF8', '#FF6680'], { trailRate: 0.68, pitchStart: 1120, pitchEnd: 460, wave: 'triangle' }),
    dash: { primary: '#38FFF8', secondary: '#FF6680' },
    nova: { primary: '#38FFF8', secondary: '#FFE84D', label: 'ABSOLUTE ZERO!' },
    death: { style: 'death-shiver', label: 'ICE PRISM SHATTER', colors: ['#38FFF8', '#FF6680', '#FFE84D'], ringCount: 3, shards: 36 },
  },
  // #44 BASILISK — Acid Kiwi & Crimson Fang
  BASILISK: {
    flame: F('acid-drip', 'VENOM WYVERN', '#FF1F5A', '#BFFF29', '#FFE838', '#24F2FF', { cycle: true, frequency: 32, particleShape: 'diamond' }),
    fire: A('venom-fang', 'VIPER FANGS', 'chevron', 4, 14, ['#BFFF29', '#FF1F5A'], { trailRate: 0.74, pitchStart: 710, pitchEnd: 215, wave: 'sawtooth' }),
    dash: { primary: '#BFFF29', secondary: '#FF1F5A' },
    nova: { primary: '#BFFF29', secondary: '#24F2FF', label: 'BASILISK NOVA!' },
    death: { style: 'death-basilisk', label: 'SERPENT COIL', colors: ['#BFFF29', '#FF1F5A', '#24F2FF'], ringCount: 4, shards: 32 },
  },
  // #45 SPECTRE — Mist Lilac & Sunflower Phase
  SPECTRE: {
    flame: F('stealth-split', 'SPECTRAL PHASE', '#FFB829', '#38FFE6', '#FFFFFF', '#FF3BA7', { cycle: true, frequency: 38, particleShape: 'bar' }),
    fire: A('stealth-dart', 'PHANTOM NEEDLES', 'chevron', 3, 14, ['#38FFE6', '#FFB829'], { trailRate: 0.72, pitchStart: 940, pitchEnd: 350, wave: 'triangle' }),
    dash: { primary: '#38FFE6', secondary: '#FFB829' },
    nova: { primary: '#38FFE6', secondary: '#FF3BA7', label: 'SPECTRE NOVA!' },
    death: { style: 'death-spectre', label: 'ECHO DISSOLVE', colors: ['#38FFE6', '#FFB829', '#FF3BA7'], ringCount: 3, shards: 28 },
  },
  // #46 METEOR — Copper Basalt & Plasma Lime
  METEOR: {
    flame: F('magma-drip', 'SLAG THRUSTER', '#FF2E2E', '#FF7024', '#C2FF29', '#42EBFF', { cycle: true, frequency: 24, spread: 1.25 }),
    fire: A('magma-meteor', 'METEOR SHELLS', 'burst', 5, 13, ['#FF7024', '#C2FF29'], { trailRate: 0.84, pitchStart: 340, pitchEnd: 90, wave: 'sawtooth' }),
    dash: { primary: '#FF7024', secondary: '#C2FF29' },
    nova: { primary: '#FF7024', secondary: '#42EBFF', label: 'METEOR IMPACT!' },
    death: { style: 'death-meteor', label: 'METEOR SHOWER', colors: ['#FF7024', '#C2FF29', '#42EBFF'], ringCount: 3, shards: 38 },
  },
  // #47 PRISMATIC — Full-Spectrum Crystal Wing
  PRISMATIC: {
    flame: F('synth-bars', 'CHROMA SPECTRUM', '#24FFE8', '#FF47D1', '#FFFFFF', '#FFE629', { cycle: true, frequency: 36, particleShape: 'diamond' }),
    fire: A('rainbow-star', 'PRISM BEAMS', 'star', 4, 14, ['#FF47D1', '#24FFE8', '#FFE629'], { trailRate: 0.84, pitchStart: 920, pitchEnd: 340, wave: 'triangle' }),
    dash: { primary: '#FF47D1', secondary: '#24FFE8' },
    nova: { primary: '#24FFE8', secondary: '#FF47D1', label: 'PRISM NOVA!' },
    death: { style: 'death-prismatic', label: 'SPECTRUM FAN', colors: ['#FF47D1', '#24FFE8', '#FFE629'], ringCount: 3, shards: 36 },
  },
  // #48 OBSIDIAN — Dark Monolith & Ruby Laser
  OBSIDIAN: {
    flame: F('heavy-core', 'MONOLITH BURN', '#33FFF0', '#FF1F5A', '#FFFFFF', '#FFD429', { cycle: true, frequency: 30, particleShape: 'bar' }),
    fire: A('crimson-lance', 'OBSIDIAN LANCES', 'burst', 4, 15, ['#FF1F5A', '#33FFF0'], { trailRate: 0.76, pitchStart: 460, pitchEnd: 135, wave: 'sawtooth' }),
    dash: { primary: '#FF1F5A', secondary: '#33FFF0' },
    nova: { primary: '#FF1F5A', secondary: '#FFD429', label: 'MONOLITH NOVA!' },
    death: { style: 'death-obsidian', label: 'GLASS MONOLITH', colors: ['#FF1F5A', '#33FFF0', '#FFD429'], ringCount: 4, shards: 34 },
  },
  // #49 ZENITH — Aurora Pearl & Violet Crown
  ZENITH: {
    flame: F('halo-ring', 'APEX CORONA', '#8B38FF', '#FFB81C', '#FFFFFF', '#29FFF0', { cycle: true, frequency: 36, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'APEX RADIANCE', 'star', 4, 15, ['#FFB81C', '#8B38FF', '#29FFF0'], { trailRate: 0.85, pitchStart: 980, pitchEnd: 360, wave: 'sine' }),
    dash: { primary: '#FFB81C', secondary: '#8B38FF' },
    nova: { primary: '#FFB81C', secondary: '#29FFF0', label: 'ZENITH NOVA!' },
    death: { style: 'death-zenith', label: 'APEX CROWN', colors: ['#FFB81C', '#8B38FF', '#29FFF0'], ringCount: 4, shards: 38 },
  },
  // #50 R-9A ARROW (R-TYPE TRIBUTE)
  'R-9A ARROW': {
    flame: F('tribute-viper', 'FORCE UNIT JET', '#ED263D', '#38F5FF', '#FFFFFF', '#FFB829', { frequency: 36, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'FORCE WAVE LASER', 'chevron', 4, 15, ['#38F5FF', '#FFB829'], { trailRate: 0.82, pitchStart: 860, pitchEnd: 240, wave: 'square' }),
    dash: { primary: '#38F5FF', secondary: '#FFB829' },
    nova: { primary: '#38F5FF', secondary: '#ED263D', label: 'FORCE WAVE NOVA!' },
    death: { style: 'death-r9-arrow', label: 'FORCE POD EJECT', colors: ['#38F5FF', '#FFB829', '#ED263D'], ringCount: 4, shards: 34, banner: 'FORCE POD LOST!' },
  },
  // #51 NEO-VIPER — Hyper Electric Sky & Neon Coral
  'NEO-VIPER': {
    flame: F('tribute-viper', 'HYPER COBALT JET', '#24D6FF', '#FF3665', '#FFF229', '#6BFF9C', { cycle: true, frequency: 36 }),
    fire: A('viper-laser', 'HYPER VIPER BEAM', 'chevron', 4, 14, ['#24D6FF', '#FF3665', '#FFF229'], { trailRate: 0.74, pitchStart: 860, pitchEnd: 250, wave: 'square' }),
    dash: { primary: '#FF3665', secondary: '#24D6FF' },
    nova: { primary: '#24D6FF', secondary: '#FF3665', label: 'NEO-VIPER NOVA!' },
    death: { style: 'death-vic-viper', label: 'WING CORE EJECT', colors: ['#24D6FF', '#FF3665', '#FFF229'], ringCount: 3, shards: 30 },
  },
  // #52 QUANTUM — Ultraviolet & Citrus Mint
  QUANTUM: {
    flame: F('void-helix', 'PHASE PRISM JET', '#C766FF', '#2BFF88', '#FFE61A', '#FF298D', { cycle: true, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'QUANTUM BOLTS', 'star', 4, 14, ['#2BFF88', '#C766FF', '#FF298D'], { trailRate: 0.8, pitchStart: 920, pitchEnd: 310, wave: 'triangle' }),
    dash: { primary: '#2BFF88', secondary: '#C766FF' },
    nova: { primary: '#2BFF88', secondary: '#FF298D', label: 'QUANTUM NOVA!' },
    death: { style: 'death-prism-flare', label: 'PHASE SHATTER', colors: ['#2BFF88', '#C766FF', '#FFE61A'], ringCount: 3, shards: 32 },
  },
  // #53 SOLSTICE — Mango Sunset & Deep Turquoise
  SOLSTICE: {
    flame: F('solar-ribbon', 'SUNSTONE THRUST', '#00C9B8', '#FFB726', '#FFF99E', '#FF2E7A', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'SOLSTICE FLARES', 'star', 4, 13, ['#FFB726', '#00C9B8'], { trailRate: 0.75, pitchStart: 640, pitchEnd: 210, wave: 'sawtooth' }),
    dash: { primary: '#FFB726', secondary: '#00C9B8' },
    nova: { primary: '#FFB726', secondary: '#FF2E7A', label: 'SOLSTICE NOVA!' },
    death: { style: 'death-solar-nova', label: 'EQUINOX FLARE', colors: ['#FFB726', '#00C9B8', '#FF2E7A'], ringCount: 3, shards: 32 },
  },
  // #54 AETHER — Glacier Sky & Raspberry Ion
  AETHER: {
    flame: F('trident-triple', 'SKYLINE ION', '#E8176E', '#8CF0FF', '#FFFFFF', '#D4FF29', { cycle: true, frequency: 34 }),
    fire: A('trident-wave', 'AETHER LANCES', 'ring', 4, 14, ['#8CF0FF', '#E8176E'], { pitchStart: 780, pitchEnd: 310, wave: 'triangle' }),
    dash: { primary: '#8CF0FF', secondary: '#E8176E' },
    nova: { primary: '#8CF0FF', secondary: '#D4FF29', label: 'AETHER NOVA!' },
    death: { style: 'death-trident', label: 'ION PRONG SPLIT', colors: ['#8CF0FF', '#E8176E', '#D4FF29'], ringCount: 3, shards: 30 },
  },
  // #55 VORTEX — Spearmint & Tangerine Gyro
  VORTEX: {
    flame: F('halo-ring', 'JADE GYRO DRIVE', '#42FFA8', '#FF6A1A', '#FFF24D', '#A15CFF', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'GYRO DISCS', 'ring', 4, 13, ['#42FFA8', '#FF6A1A'], { pitchStart: 820, pitchEnd: 340, wave: 'sine' }),
    dash: { primary: '#42FFA8', secondary: '#FF6A1A' },
    nova: { primary: '#FF6A1A', secondary: '#A15CFF', label: 'VORTEX NOVA!' },
    death: { style: 'death-vortex-disc', label: 'GYRO IMPLOSION', colors: ['#42FFA8', '#FF6A1A', '#A15CFF'], ringCount: 4, shards: 32 },
  },
  // #56 TITAN-51 — Platinum & Hot Crimson Armor
  'TITAN-51': {
    flame: F('heavy-core', 'SIEGE AFTERBURN', '#19FFEC', '#FF214D', '#FFFFFF', '#FFD01A', { cycle: true, frequency: 24 }),
    fire: A('crimson-lance', 'SIEGE CANNON', 'burst', 5, 14, ['#FF214D', '#19FFEC'], { trailRate: 0.72, pitchStart: 420, pitchEnd: 110, wave: 'sawtooth' }),
    dash: { primary: '#FF214D', secondary: '#19FFEC' },
    nova: { primary: '#FF214D', secondary: '#FFD01A', label: 'TITAN-51 NOVA!' },
    death: { style: 'death-omega', label: 'ARMOR DETONATE', colors: ['#FF214D', '#19FFEC', '#FFD01A'], ringCount: 3, shards: 34 },
  },
  // #57 VALIANT — Royal Cobalt & Buttercup Aegis
  VALIANT: {
    flame: F('heavy-core', 'ROYAL THRUST', '#478CFF', '#FFE133', '#FFFFFF', '#FF4794', { cycle: true, frequency: 32 }),
    fire: A('twin-bolt', 'ROYAL SALVO', 'cross', 4, 14, ['#FFE133', '#478CFF'], { pitchStart: 740, pitchEnd: 240, wave: 'square' }),
    dash: { primary: '#FFE133', secondary: '#478CFF' },
    nova: { primary: '#FFE133', secondary: '#FF4794', label: 'VALIANT NOVA!' },
    death: { style: 'death-aegis-shatter', label: 'AEGIS BASTION', colors: ['#FFE133', '#478CFF', '#24FFF0'], ringCount: 3, shards: 30 },
  },
  // #58 NEPTUNE — Seaweed Jade & Orchid Blade
  NEPTUNE: {
    flame: F('cryo-shatter', 'ABYSSAL TEAL', '#14EBCC', '#D938FF', '#FFF447', '#FF6347', { cycle: true, particleShape: 'diamond' }),
    fire: A('cryo-icicle', 'TRENCH DARTS', 'chevron', 3, 15, ['#14EBCC', '#D938FF'], { pitchStart: 960, pitchEnd: 380, wave: 'triangle' }),
    dash: { primary: '#D938FF', secondary: '#14EBCC' },
    nova: { primary: '#14EBCC', secondary: '#FFF447', label: 'NEPTUNE NOVA!' },
    death: { style: 'death-katana-slash', label: 'TIDAL BISECT', colors: ['#14EBCC', '#D938FF', '#FFF447'], ringCount: 3, shards: 30 },
  },
  // #59 SUPERNOVA-X — Plasma Vermilion & Azure
  'SUPERNOVA-X': {
    flame: F('magma-drip', 'CORONA WYVERN', '#2E7BFF', '#FF5A1F', '#FFF73D', '#47FFBE', { cycle: true, frequency: 26, particleShape: 'diamond' }),
    fire: A('solar-orb', 'CORONA VOLLEY', 'star', 4, 14, ['#FF5A1F', '#2E7BFF', '#FFF73D'], { trailRate: 0.82, pitchStart: 580, pitchEnd: 170, wave: 'sawtooth' }),
    dash: { primary: '#FF5A1F', secondary: '#2E7BFF' },
    nova: { primary: '#FF5A1F', secondary: '#47FFBE', label: 'SUPERNOVA-X!' },
    death: { style: 'death-solar-nova', label: 'WYVERN ERUPT', colors: ['#FF5A1F', '#2E7BFF', '#FFF73D'], ringCount: 4, shards: 36 },
  },
  // #60 SAMUS GUNSHIP (METROID TRIBUTE)
  'SAMUS GUNSHIP': {
    flame: F('heavy-core', 'CHOZO PLASMA', '#C93818', '#FFAE2B', '#FFFFFF', '#38F5FF', { frequency: 32, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'POWER BEAM', 'burst', 4, 14, ['#FFAE2B', '#38F5FF'], { trailRate: 0.8, pitchStart: 780, pitchEnd: 230, wave: 'square' }),
    dash: { primary: '#FF9E2C', secondary: '#38F5FF' },
    nova: { primary: '#FFAE2B', secondary: '#38F5FF', label: 'POWER BOMB NOVA!' },
    death: { style: 'death-samus-gunship', label: 'SUIT BREACH', colors: ['#FF9E2C', '#38F5FF', '#FFFFFF'], ringCount: 4, shards: 34, banner: 'MISSION FAILED!' },
  },
  // #61 CHRONOS-X — Lemon Zest & Plum Clockwork
  'CHRONOS-X': {
    flame: F('halo-ring', 'AMBER TEMPORAL', '#9D2BFF', '#FFE838', '#FFFFFF', '#14FFF0', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'TICK BOLTS', 'ring', 3, 13, ['#FFE838', '#9D2BFF'], { pitchStart: 860, pitchEnd: 390, wave: 'sine' }),
    dash: { primary: '#FFE838', secondary: '#9D2BFF' },
    nova: { primary: '#FFE838', secondary: '#FF3874', label: 'CHRONOS-X NOVA!' },
    death: { style: 'death-chrono-warp', label: 'TEMPORAL FRACTURE', colors: ['#FFE838', '#9D2BFF', '#14FFF0'], ringCount: 4, shards: 30 },
  },
  // #62 SOLARIS — Peach Coral & Emerald Dawn
  SOLARIS: {
    flame: F('solar-ribbon', 'CORAL PLUME', '#00D483', '#FF7D91', '#FFE847', '#42E8FF', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'DAWN CORAL', 'star', 4, 13, ['#FF7D91', '#00D483'], { trailRate: 0.76, pitchStart: 660, pitchEnd: 205, wave: 'sawtooth' }),
    dash: { primary: '#FF7D91', secondary: '#00D483' },
    nova: { primary: '#FF7D91', secondary: '#FFE847', label: 'SOLARIS NOVA!' },
    death: { style: 'death-solar-nova', label: 'CORAL FLARE', colors: ['#FF7D91', '#00D483', '#FFE847'], ringCount: 3, shards: 32 },
  },
  // #63 VOID-STRIKER — Dark Grape & Cyan Laser
  'VOID-STRIKER': {
    flame: F('stealth-split', 'PLUM RECON', '#5A29CC', '#00F0FF', '#FF2EA8', '#C2FF29', { cycle: true, frequency: 34, particleShape: 'bar' }),
    fire: A('stealth-dart', 'SHADOW DARTS', 'chevron', 3, 14, ['#00F0FF', '#FF2EA8'], { pitchStart: 910, pitchEnd: 330, wave: 'triangle' }),
    dash: { primary: '#00F0FF', secondary: '#FF2EA8' },
    nova: { primary: '#00F0FF', secondary: '#C2FF29', label: 'VOID-STRIKER NOVA!' },
    death: { style: 'death-void-pulse', label: 'SHADOW VANISH', colors: ['#00F0FF', '#FF2EA8', '#C2FF29'], ringCount: 3, shards: 30 },
  },
  // #64 AEON — Tropic Aqua & Marigold
  AEON: {
    flame: F('trident-triple', 'VERDIGRIS ION', '#4FFFD4', '#FF8C19', '#FFFFFF', '#FF389C', { cycle: true }),
    fire: A('trident-wave', 'AEON TRIDENT', 'ring', 4, 14, ['#FF8C19', '#4FFFD4'], { pitchStart: 720, pitchEnd: 290, wave: 'square' }),
    dash: { primary: '#FF8C19', secondary: '#4FFFD4' },
    nova: { primary: '#4FFFD4', secondary: '#FF389C', label: 'AEON NOVA!' },
    death: { style: 'death-trident', label: 'ETERNAL PRONG', colors: ['#4FFFD4', '#FF8C19', '#FF389C'], ringCount: 3, shards: 30 },
  },
  // #65 STELAR — Starflower Blue & Bubblegum
  STELAR: {
    flame: F('tribute-arwing', 'SAPPHIRE WING', '#38AEFF', '#FF52C8', '#FFFFFF', '#FFF452', { cycle: true, frequency: 34, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'STELAR LASER', 'chevron', 4, 14, ['#FF52C8', '#38AEFF'], { pitchStart: 850, pitchEnd: 270, wave: 'square' }),
    dash: { primary: '#FF52C8', secondary: '#38AEFF' },
    nova: { primary: '#FF52C8', secondary: '#FFF452', label: 'STELAR NOVA!' },
    death: { style: 'death-astral', label: 'STARLOCK BURST', colors: ['#FF52C8', '#38AEFF', '#FFF452'], ringCount: 3, shards: 30 },
  },
  // #66 PULSAR — Lilac Neon & Key Lime Disc
  PULSAR: {
    flame: F('void-helix', 'VIOLET PULSE', '#DE8CFF', '#99FF1A', '#FFFFFF', '#24FFF5', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'PULSAR RINGS', 'ring', 4, 14, ['#99FF1A', '#DE8CFF', '#FF2E6E'], { pitchStart: 890, pitchEnd: 350, wave: 'sine' }),
    dash: { primary: '#99FF1A', secondary: '#DE8CFF' },
    nova: { primary: '#99FF1A', secondary: '#24FFF5', label: 'PULSAR NOVA!' },
    death: { style: 'death-vortex-disc', label: 'PULSE RING BURST', colors: ['#99FF1A', '#DE8CFF', '#24FFF5'], ringCount: 4, shards: 32 },
  },
  // #67 QUASAR — Garnet Ruby & Electric Teal
  QUASAR: {
    flame: F('heavy-core', 'RUBY QUASAR', '#00E0C6', '#FF295C', '#FFE833', '#D685FF', { cycle: true, frequency: 26 }),
    fire: A('crimson-lance', 'QUASAR BEAM', 'burst', 5, 14, ['#FF295C', '#00E0C6'], { trailRate: 0.78, pitchStart: 500, pitchEnd: 140, wave: 'sawtooth' }),
    dash: { primary: '#FF295C', secondary: '#00E0C6' },
    nova: { primary: '#FF295C', secondary: '#FFE833', label: 'QUASAR NOVA!' },
    death: { style: 'death-solar-nova', label: 'QUASAR IGNITION', colors: ['#FF295C', '#00E0C6', '#FFE833'], ringCount: 4, shards: 34 },
  },
  // #68 SUPER-SAUCER — Pistachio & Watermelon UFO
  'SUPER-SAUCER': {
    flame: F('halo-ring', 'MINT SAUCER', '#FF3877', '#7AFF9E', '#FFFFFF', '#FFF038', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'SAUCER DISCS', 'ring', 4, 13, ['#7AFF9E', '#FF3877'], { pitchStart: 920, pitchEnd: 420, wave: 'sine' }),
    dash: { primary: '#7AFF9E', secondary: '#FF3877' },
    nova: { primary: '#7AFF9E', secondary: '#FFF038', label: 'SAUCER NOVA!' },
    death: { style: 'death-vortex-disc', label: 'BEAM LIFT', colors: ['#7AFF9E', '#FF3877', '#FFF038'], ringCount: 3, shards: 30 },
  },
  // #69 HYPER-KATANA — Electric Indigo & Copper Edge
  'HYPER-KATANA': {
    flame: F('needle-spike', 'INDIGO EDGE', '#7A8AFF', '#FF6B2B', '#FFFFFF', '#24FFF5', { cycle: true, particleShape: 'diamond' }),
    fire: A('crimson-lance', 'HYPER SLASH', 'chevron', 3, 15, ['#24FFF5', '#FF6B2B'], { pitchStart: 880, pitchEnd: 260, wave: 'triangle' }),
    dash: { primary: '#24FFF5', secondary: '#FF6B2B' },
    nova: { primary: '#24FFF5', secondary: '#FFE638', label: 'HYPER-BLADE NOVA!' },
    death: { style: 'death-katana-slash', label: 'PHASE SLASH', colors: ['#24FFF5', '#FF6B2B', '#7A8AFF'], ringCount: 3, shards: 32 },
  },
  // #70 PAC-CHOMP (PAC-MAN TRIBUTE)
  'PAC-CHOMP': {
    flame: F('halo-ring', 'PELLET EXHAUST', '#FF9B0A', '#FFEB24', '#FFFFFF', '#29C7FF', { cycle: true, frequency: 34 }),
    fire: A('halo-disc', 'POWER PELLETS', 'star', 4, 13, ['#FFEB24', '#29C7FF'], { trailRate: 0.72, pitchStart: 740, pitchEnd: 460, wave: 'square' }),
    dash: { primary: '#FFEB24', secondary: '#29C7FF' },
    nova: { primary: '#FFEB24', secondary: '#FF3888', label: 'POWER PELLET NOVA!' },
    death: { style: 'death-pac-chomp', label: 'WAKA COLLAPSE', colors: ['#FFEB24', '#29C7FF', '#FF3888'], ringCount: 3, shards: 32, banner: 'WAKA WAKA DOWN!' },
  },
  // #71 TITAN-X — Gunmetal & Neon Apricot
  'TITAN-X': {
    flame: F('heavy-core', 'COBALT CORE', '#A8BDD9', '#FF7D29', '#FFFFFF', '#24FFF5', { cycle: true, frequency: 28 }),
    fire: A('twin-bolt', 'AEGIS CANNONS', 'cross', 4, 14, ['#FF7D29', '#24FFF5'], { pitchStart: 580, pitchEnd: 185, wave: 'square' }),
    dash: { primary: '#FF7D29', secondary: '#24FFF5' },
    nova: { primary: '#FF7D29', secondary: '#FF2E7A', label: 'TITAN-X NOVA!' },
    death: { style: 'death-aegis-shatter', label: 'DREADNOUGHT FALL', colors: ['#FF7D29', '#24FFF5', '#A8BDD9'], ringCount: 4, shards: 34 },
  },
  // #72 GOLIATH — Burnt Bronze & Acid Cyan
  GOLIATH: {
    flame: F('magma-drip', 'COPPER FORGE', '#FF8D38', '#1A78FF', '#4DFFE8', '#FFF247', { cycle: true, frequency: 24 }),
    fire: A('magma-meteor', 'COPPER SHELLS', 'burst', 5, 14, ['#1A78FF', '#FF8D38'], { trailRate: 0.78, pitchStart: 390, pitchEnd: 105, wave: 'sawtooth' }),
    dash: { primary: '#1A78FF', secondary: '#FF8D38' },
    nova: { primary: '#FF8D38', secondary: '#4DFFE8', label: 'GOLIATH NOVA!' },
    death: { style: 'death-omega', label: 'FORGE BREACH', colors: ['#1A78FF', '#FF8D38', '#4DFFE8'], ringCount: 3, shards: 34 },
  },
  // #73 VANGUARD-X — Frost White & Emerald MK-II
  'VANGUARD-X': {
    flame: F('twin-lance', 'ESCORT ION MK-II', '#132A73', '#1AE68A', '#FFFFFF', '#FF3374', { cycle: true, frequency: 34 }),
    fire: A('twin-bolt', 'MK-II PULSE', 'cross', 4, 14, ['#1AE68A', '#FF3374'], { pitchStart: 750, pitchEnd: 240, wave: 'square' }),
    dash: { primary: '#1AE68A', secondary: '#FF3374' },
    nova: { primary: '#1AE68A', secondary: '#FFD429', label: 'VANGUARD-X NOVA!' },
    death: { style: 'death-vanguard', label: 'WING SHEAR MK-II', colors: ['#1AE68A', '#FF3374', '#EDF7FF'], ringCount: 3, shards: 30 },
  },
  // #74 STORM-BREAKER — Cerulean & Canary Wyvern
  'STORM-BREAKER': {
    flame: F('trident-triple', 'TEMPEST ARC', '#5CE1FF', '#FFD619', '#FFFFFF', '#FF33A3', { cycle: true, frequency: 38 }),
    fire: A('lightning-arc', 'TEMPEST BOLTS', 'star', 4, 14, ['#FFD619', '#5CE1FF'], { trailRate: 0.78, pitchStart: 990, pitchEnd: 270, wave: 'sawtooth' }),
    dash: { primary: '#FFD619', secondary: '#5CE1FF' },
    nova: { primary: '#FFD619', secondary: '#FF33A3', label: 'TEMPEST NOVA!' },
    death: { style: 'death-arc-volt', label: 'STORM DISCHARGE', colors: ['#FFD619', '#5CE1FF', '#FF33A3'], ringCount: 4, shards: 32 },
  },
  // #75 GRAVITY-SLUG — Neon Orchid & Tangerine Mass
  'GRAVITY-SLUG': {
    flame: F('void-helix', 'MAGENTA WELL', '#FF7A24', '#F266FF', '#FFFFFF', '#24FFF5', { cycle: true, particleShape: 'ring' }),
    fire: A('void-singularity', 'MASS ORBS', 'ring', 4, 14, ['#F266FF', '#FF7A24'], { pitchStart: 420, pitchEnd: 120, wave: 'sine' }),
    dash: { primary: '#F266FF', secondary: '#FF7A24' },
    nova: { primary: '#F266FF', secondary: '#B8FF29', label: 'GRAVITY NOVA!' },
    death: { style: 'death-void-pulse', label: 'MASS COLLAPSE', colors: ['#F266FF', '#FF7A24', '#24FFF5'], ringCount: 3, shards: 32 },
  },
  // #76 DIMENSION — Candy Rose & Ultra Marine
  DIMENSION: {
    flame: F('synth-bars', 'ORCHID WARP', '#295CFF', '#FF5CE6', '#FFFFFF', '#4DFFF0', { cycle: true, particleShape: 'bar' }),
    fire: A('lightning-arc', 'WARP SHARDS', 'chevron', 4, 14, ['#FF5CE6', '#295CFF', '#4DFFF0'], { trailRate: 0.78, pitchStart: 880, pitchEnd: 290, wave: 'triangle' }),
    dash: { primary: '#FF5CE6', secondary: '#4DFFF0' },
    nova: { primary: '#FF5CE6', secondary: '#FFE838', label: 'DIMENSION NOVA!' },
    death: { style: 'death-prism-flare', label: 'WARP FOLD', colors: ['#FF5CE6', '#295CFF', '#4DFFF0'], ringCount: 4, shards: 32 },
  },
  // #77 INTERLOPER — Pink Flamingo & Mint Viper
  INTERLOPER: {
    flame: F('tribute-viper', 'ROSE STRIKE', '#2EFFB8', '#FF75A8', '#FFFFFF', '#FFE129', { cycle: true, frequency: 34 }),
    fire: A('crimson-lance', 'ROSE LANCE', 'chevron', 4, 14, ['#FF75A8', '#2EFFB8'], { pitchStart: 690, pitchEnd: 195, wave: 'sawtooth' }),
    dash: { primary: '#FF75A8', secondary: '#2EFFB8' },
    nova: { primary: '#FF75A8', secondary: '#42C7FF', label: 'INTERLOPER NOVA!' },
    death: { style: 'death-vic-viper', label: 'VIPER BREACH', colors: ['#FF75A8', '#2EFFB8', '#FFE129'], ringCount: 3, shards: 30 },
  },
  // #78 NEXUS — Limeade & Deep Magenta
  NEXUS: {
    flame: F('acid-drip', 'BIOLUME NEXUS', '#D91EFF', '#4FFF7A', '#FFFFFF', '#33F0FF', { cycle: true, particleShape: 'diamond' }),
    fire: A('venom-fang', 'NEXUS BURST', 'cross', 4, 14, ['#4FFF7A', '#D91EFF'], { pitchStart: 780, pitchEnd: 260, wave: 'square' }),
    dash: { primary: '#4FFF7A', secondary: '#D91EFF' },
    nova: { primary: '#4FFF7A', secondary: '#FFE829', label: 'NEXUS NOVA!' },
    death: { style: 'death-aegis-shatter', label: 'CORE UNLINK', colors: ['#4FFF7A', '#D91EFF', '#33F0FF'], ringCount: 3, shards: 32 },
  },
  // #79 APEX-WYVERN — Marigold & Crimson Wyvern
  'APEX-WYVERN': {
    flame: F('solar-ribbon', 'BRONZE WYVERN', '#FFD038', '#FF2453', '#FFFFFF', '#24FFF5', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'APEX FLARE', 'star', 4, 14, ['#FF2453', '#FFD038'], { trailRate: 0.78, pitchStart: 610, pitchEnd: 180, wave: 'sawtooth' }),
    dash: { primary: '#FF2453', secondary: '#FFD038' },
    nova: { primary: '#FFD038', secondary: '#FF2453', label: 'APEX WYVERN NOVA!' },
    death: { style: 'death-solar-nova', label: 'WYVERN SUNFALL', colors: ['#FFD038', '#FF2453', '#24FFF5'], ringCount: 4, shards: 34 },
  },
  // #80 BLUE BOMBER (MEGA MAN TRIBUTE)
  'BLUE BOMBER': {
    flame: F('tribute-arwing', 'RUSH JET BOOST', '#1A52FF', '#2EB8FF', '#FFFFFF', '#FFE138', { frequency: 36, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'MEGA BUSTER', 'burst', 4, 14, ['#87F7FF', '#FFE138'], { trailRate: 0.8, pitchStart: 880, pitchEnd: 280, wave: 'square' }),
    dash: { primary: '#00E5FF', secondary: '#FFE138' },
    nova: { primary: '#00E5FF', secondary: '#FFE138', label: 'SUPER BUSTER NOVA!' },
    death: { style: 'death-blue-bomber', label: 'E-TANK OVERLOAD', colors: ['#87F7FF', '#FFE138', '#FFFFFF'], ringCount: 3, shards: 36, banner: 'READY? TELEPORT OUT!' },
  },
  // #81 SINGULARITY — Void Plum & Laser Gold
  SINGULARITY: {
    flame: F('void-helix', 'GRAV HORIZON', '#FF297B', '#B05CFF', '#FFFFFF', '#24FFF5', { cycle: true, particleShape: 'ring' }),
    fire: A('void-singularity', 'SINGULARITY ORB', 'ring', 4, 14, ['#B05CFF', '#FF297B', '#24FFF5'], { trailRate: 0.82, pitchStart: 350, pitchEnd: 95, wave: 'sine' }),
    dash: { primary: '#B05CFF', secondary: '#FF297B' },
    nova: { primary: '#B05CFF', secondary: '#24FFF5', label: 'SINGULARITY NOVA!' },
    death: { style: 'death-blackhole', label: 'ZERO POINT', colors: ['#B05CFF', '#FF297B', '#24FFF5'], ringCount: 4, shards: 36 },
  },
  // #82 EVENT-HORIZON — Crimson Rose & Aqua Anomaly
  'EVENT-HORIZON': {
    flame: F('void-helix', 'ROSE HORIZON', '#FF5277', '#1AE6FF', '#FFF247', '#D670FF', { cycle: true, particleShape: 'ring' }),
    fire: A('void-singularity', 'HORIZON PULSE', 'ring', 4, 14, ['#1AE6FF', '#FF5277', '#FFF247'], { trailRate: 0.78, pitchStart: 390, pitchEnd: 110, wave: 'sine' }),
    dash: { primary: '#1AE6FF', secondary: '#FF5277' },
    nova: { primary: '#1AE6FF', secondary: '#FFF247', label: 'HORIZON NOVA!' },
    death: { style: 'death-void-pulse', label: 'TIDAL TEAR', colors: ['#1AE6FF', '#FF5277', '#FFF247'], ringCount: 4, shards: 34 },
  },
  // #83 COSMIC-BLADE — Acid Apple & Cobalt Katana
  'COSMIC-BLADE': {
    flame: F('needle-spike', 'LIME KATANA', '#245CFF', '#ADFF24', '#FFFFFF', '#FF2EA6', { cycle: true, particleShape: 'diamond' }),
    fire: A('venom-fang', 'STAR BLADES', 'chevron', 3, 15, ['#ADFF24', '#FF2EA6'], { pitchStart: 860, pitchEnd: 260, wave: 'triangle' }),
    dash: { primary: '#ADFF24', secondary: '#245CFF' },
    nova: { primary: '#ADFF24', secondary: '#FF2EA6', label: 'COSMIC BLADE NOVA!' },
    death: { style: 'death-katana-slash', label: 'STARLIGHT CLEAVE', colors: ['#ADFF24', '#245CFF', '#FF2EA6'], ringCount: 3, shards: 32 },
  },
  // #84 STAR-FORGE — Solar Chrome & Ruby Crucible
  'STAR-FORGE': {
    flame: F('solar-ribbon', 'FORGE FLAME', '#FF296D', '#FFE642', '#FFFFFF', '#29FFF0', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'FORGE FLARES', 'star', 4, 14, ['#FFE642', '#FF296D'], { trailRate: 0.82, pitchStart: 620, pitchEnd: 185, wave: 'sawtooth' }),
    dash: { primary: '#FFE642', secondary: '#FF296D' },
    nova: { primary: '#FFE642', secondary: '#29FFF0', label: 'STAR-FORGE NOVA!' },
    death: { style: 'death-solar-nova', label: 'STELLAR CRUCIBLE', colors: ['#FFE642', '#FF296D', '#29FFF0'], ringCount: 4, shards: 36 },
  },
  // #85 SUPERLUMINAL — Ice Blue & Fuchsia Warp
  SUPERLUMINAL: {
    flame: F('tribute-arwing', 'FTL AFTERBURN', '#FF2EC4', '#66BDFF', '#FFFFFF', '#B8FF29', { cycle: true, frequency: 38, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'TACHYON LANCE', 'chevron', 4, 15, ['#66BDFF', '#FF2EC4'], { pitchStart: 940, pitchEnd: 300, wave: 'square' }),
    dash: { primary: '#66BDFF', secondary: '#FF2EC4' },
    nova: { primary: '#66BDFF', secondary: '#B8FF29', label: 'FTL NOVA!' },
    death: { style: 'death-astral', label: 'LIGHTSPEED BREAK', colors: ['#66BDFF', '#FF2EC4', '#B8FF29'], ringCount: 4, shards: 34 },
  },
  // #86 TACHYON — Caribbean Teal & Sunset Coral
  TACHYON: {
    flame: F('needle-spike', 'TURQUOISE JET', '#FF5A38', '#29F0D4', '#FFF247', '#E870FF', { cycle: true, frequency: 36 }),
    fire: A('lightning-arc', 'TACHYON NEEDLE', 'star', 3, 14, ['#29F0D4', '#FF5A38'], { pitchStart: 980, pitchEnd: 340, wave: 'triangle' }),
    dash: { primary: '#29F0D4', secondary: '#FF5A38' },
    nova: { primary: '#29F0D4', secondary: '#FFF247', label: 'TACHYON NOVA!' },
    death: { style: 'death-chrono-warp', label: 'PARTICLE FLASH', colors: ['#29F0D4', '#FF5A38', '#FFF247'], ringCount: 3, shards: 32 },
  },
  // #87 QUANTUM-CORE — Royal Grape & Electric Citrus
  'QUANTUM-CORE': {
    flame: F('heavy-core', 'UV REACTOR', '#FFE61A', '#AE52FF', '#14FFF5', '#FF3888', { cycle: true }),
    fire: A('lightning-arc', 'ENTANGLED BOLTS', 'cross', 4, 14, ['#AE52FF', '#FFE61A', '#14FFF5'], { trailRate: 0.8, pitchStart: 880, pitchEnd: 290, wave: 'square' }),
    dash: { primary: '#AE52FF', secondary: '#FFE61A' },
    nova: { primary: '#AE52FF', secondary: '#14FFF5', label: 'QUANTUM CORE NOVA!' },
    death: { style: 'death-aegis-shatter', label: 'CORE SPLIT', colors: ['#AE52FF', '#FFE61A', '#14FFF5'], ringCount: 4, shards: 34 },
  },
  // #88 OMEGA-PRISM — Hot Berry & Turquoise Prism
  'OMEGA-PRISM': {
    flame: F('synth-bars', 'FUCHSIA PRISM', '#00F0D4', '#FF5CE0', '#FFFFFF', '#FFF438', { cycle: true, particleShape: 'diamond' }),
    fire: A('rainbow-star', 'OMEGA REFRACT', 'star', 4, 14, ['#FF5CE0', '#00F0D4', '#FFF438'], { trailRate: 0.85, pitchStart: 940, pitchEnd: 350, wave: 'triangle' }),
    dash: { primary: '#FF5CE0', secondary: '#00F0D4' },
    nova: { primary: '#FF5CE0', secondary: '#FFF438', label: 'OMEGA PRISM NOVA!' },
    death: { style: 'death-prism-flare', label: 'PRISM SUPERNOVA', colors: ['#FF5CE0', '#00F0D4', '#FFF438'], ringCount: 4, shards: 38 },
  },
  // #89 ZENITH-PRIME — Hyper Indigo & Mint Gold
  'ZENITH-PRIME': {
    flame: F('halo-ring', 'ROYAL INDIGO', '#2BFFAE', '#7A8FFF', '#FFFFFF', '#FF2E9C', { cycle: true, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'PRIME RADIANCE', 'star', 4, 15, ['#7A8FFF', '#2BFFAE', '#FFE629'], { trailRate: 0.85, pitchStart: 960, pitchEnd: 340, wave: 'sine' }),
    dash: { primary: '#7A8FFF', secondary: '#2BFFAE' },
    nova: { primary: '#7A8FFF', secondary: '#FF2E9C', label: 'ZENITH PRIME NOVA!' },
    death: { style: 'death-zenith', label: 'PRIME CROWN', colors: ['#7A8FFF', '#2BFFAE', '#FFE629'], ringCount: 4, shards: 38 },
  },
  // #90 EPOCH JET (CHRONO TRIGGER TRIBUTE)
  'EPOCH JET': {
    flame: F('trident-triple', 'TIME GATE DRIVE', '#1E6BFF', '#10E89E', '#FFFFFF', '#FFB319', { cycle: true, frequency: 36, particleShape: 'diamond' }),
    fire: A('trident-wave', 'LUMINA PULSE', 'star', 4, 15, ['#10E89E', '#1E6BFF', '#FFB319'], { trailRate: 0.84, pitchStart: 920, pitchEnd: 380, wave: 'triangle' }),
    dash: { primary: '#10E89E', secondary: '#FFB319' },
    nova: { primary: '#10E89E', secondary: '#FFB319', label: 'TIME GATE NOVA!' },
    death: { style: 'death-epoch-jet', label: 'TIME GATE WARP', colors: ['#10E89E', '#1E6BFF', '#FFB319'], ringCount: 4, shards: 36, banner: 'TIME GATE COLLAPSED!' },
  },
  // #91 SOVEREIGN — Platinum & Imperial Violet
  SOVEREIGN: {
    flame: F('heavy-core', 'PLATINUM CROWN', '#24FFF5', '#9D33FF', '#FFFFFF', '#FFD429', { cycle: true, frequency: 34 }),
    fire: A('twin-bolt', 'SOVEREIGN LANCE', 'cross', 4, 15, ['#9D33FF', '#24FFF5', '#FFD429'], { trailRate: 0.78, pitchStart: 780, pitchEnd: 250, wave: 'square' }),
    dash: { primary: '#9D33FF', secondary: '#24FFF5' },
    nova: { primary: '#9D33FF', secondary: '#FFD429', label: 'SOVEREIGN NOVA!' },
    death: { style: 'death-aegis-shatter', label: 'CROWN SHATTER', colors: ['#9D33FF', '#24FFF5', '#FFD429'], ringCount: 4, shards: 36 },
  },
  // #92 GOD-SLAYER — Scarlet & Electric Emerald
  'GOD-SLAYER': {
    flame: F('magma-drip', 'CRIMSON ABYSS', '#1AE67A', '#FF365E', '#FFF23D', '#FFFFFF', { cycle: true, frequency: 28 }),
    fire: A('crimson-lance', 'SLAYER CLEAVE', 'burst', 5, 15, ['#FF365E', '#1AE67A', '#FFF23D'], { trailRate: 0.84, pitchStart: 440, pitchEnd: 115, wave: 'sawtooth' }),
    dash: { primary: '#FF365E', secondary: '#1AE67A' },
    nova: { primary: '#FF365E', secondary: '#FFF23D', label: 'GOD-SLAYER NOVA!' },
    death: { style: 'death-omega', label: 'ABYSS CLEAVE', colors: ['#FF365E', '#1AE67A', '#FFF23D'], ringCount: 4, shards: 38 },
  },
  // #93 INFINITY — Aurora Sky & Rose Prism
  INFINITY: {
    flame: F('halo-ring', 'AURORA RING', '#FF47C8', '#38CEFF', '#FFFFFF', '#B8FF29', { cycle: true, particleShape: 'ring' }),
    fire: A('halo-disc', 'INFINITY ORB', 'ring', 4, 14, ['#38CEFF', '#FF47C8', '#B8FF29'], { trailRate: 0.82, pitchStart: 900, pitchEnd: 380, wave: 'sine' }),
    dash: { primary: '#38CEFF', secondary: '#FF47C8' },
    nova: { primary: '#38CEFF', secondary: '#B8FF29', label: 'INFINITY NOVA!' },
    death: { style: 'death-vortex-disc', label: 'INFINITE LOOP', colors: ['#38CEFF', '#FF47C8', '#B8FF29'], ringCount: 4, shards: 36 },
  },
  // #94 ETERNITY — Lavender Star & Amber Gold
  ETERNITY: {
    flame: F('void-helix', 'LAVENDER STAR', '#FF9E1F', '#CA80FF', '#FFFFFF', '#38FFF8', { cycle: true, particleShape: 'diamond' }),
    fire: A('arwing-laser', 'ETERNAL BEAMS', 'star', 4, 15, ['#CA80FF', '#FF9E1F', '#38FFF8'], { trailRate: 0.8, pitchStart: 920, pitchEnd: 310, wave: 'triangle' }),
    dash: { primary: '#CA80FF', secondary: '#FF9E1F' },
    nova: { primary: '#CA80FF', secondary: '#38FFF8', label: 'ETERNITY NOVA!' },
    death: { style: 'death-chrono-warp', label: 'STAR ETERNITY', colors: ['#CA80FF', '#FF9E1F', '#38FFF8'], ringCount: 4, shards: 34 },
  },
  // #95 IMMORTAL — Tangerine Fire & Cyan Wing
  IMMORTAL: {
    flame: F('solar-ribbon', 'IMMORTAL PLUME', '#00D9FF', '#FF8529', '#FFF552', '#FFFFFF', { cycle: true, particleShape: 'diamond' }),
    fire: A('solar-orb', 'IMMORTAL FLAME', 'star', 4, 15, ['#FF8529', '#00D9FF', '#FFF552'], { trailRate: 0.85, pitchStart: 590, pitchEnd: 175, wave: 'sawtooth' }),
    dash: { primary: '#FF8529', secondary: '#00D9FF' },
    nova: { primary: '#FF8529', secondary: '#FFF552', label: 'IMMORTAL NOVA!' },
    death: { style: 'death-phoenix', label: 'ASHES TO STAR', colors: ['#FF8529', '#00D9FF', '#FFF552'], ringCount: 4, shards: 38 },
  },
  // #96 PRIMORDIAL — Emerald & Volcanic Coral
  PRIMORDIAL: {
    flame: F('acid-drip', 'FOREST WYVERN', '#FF4738', '#2EFF9E', '#FFFFFF', '#24F0FF', { cycle: true, particleShape: 'diamond' }),
    fire: A('venom-fang', 'PRIMORDIAL FANG', 'chevron', 4, 15, ['#2EFF9E', '#FF4738', '#FFE629'], { trailRate: 0.82, pitchStart: 760, pitchEnd: 230, wave: 'sawtooth' }),
    dash: { primary: '#2EFF9E', secondary: '#FF4738' },
    nova: { primary: '#2EFF9E', secondary: '#FFE629', label: 'PRIMORDIAL NOVA!' },
    death: { style: 'death-basilisk', label: 'ANCIENT COIL', colors: ['#2EFF9E', '#FF4738', '#FFE629'], ringCount: 4, shards: 36 },
  },
  // #97 GENESIS — Dawn Blue & Peach Neon
  GENESIS: {
    flame: F('trident-triple', 'AZURE DAWN', '#70B5FF', '#FF8C5A', '#FFEE29', '#38FFB2', { cycle: true, frequency: 36 }),
    fire: A('trident-wave', 'GENESIS PRONG', 'ring', 4, 15, ['#FF8C5A', '#70B5FF', '#38FFB2'], { trailRate: 0.82, pitchStart: 840, pitchEnd: 310, wave: 'square' }),
    dash: { primary: '#FF8C5A', secondary: '#70B5FF' },
    nova: { primary: '#FF8C5A', secondary: '#38FFB2', label: 'GENESIS NOVA!' },
    death: { style: 'death-trident', label: 'DAWN CREATION', colors: ['#FF8C5A', '#70B5FF', '#38FFB2'], ringCount: 4, shards: 36 },
  },
  // #98 ASTRAL-LORD — Crown Gold & Royal Orchid
  'ASTRAL-LORD': {
    flame: F('needle-spike', 'SUNLIT GOLD EDGE', '#C238FF', '#FFD038', '#FFFFFF', '#24FFF5', { cycle: true, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'SOVEREIGN BLADE', 'star', 4, 15, ['#FFD038', '#C238FF', '#24FFF5'], { trailRate: 0.86, pitchStart: 960, pitchEnd: 330, wave: 'triangle' }),
    dash: { primary: '#FFD038', secondary: '#C238FF' },
    nova: { primary: '#FFD038', secondary: '#FF2E7A', label: 'ASTRAL LORD NOVA!' },
    death: { style: 'death-katana-slash', label: 'SOLAR CLEAVE', colors: ['#FFD038', '#C238FF', '#24FFF5'], ringCount: 4, shards: 38 },
  },
  // #99 COSMIC-SOVEREIGN — Starlight Indigo & Prism Rose
  'COSMIC-SOVEREIGN': {
    flame: F('halo-ring', 'EMPEROR THRUST', '#9CA8FF', '#FF2EB8', '#FFE629', '#24FFF5', { cycle: true, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'IMPERIAL VOLLEY', 'star', 5, 15, ['#FF2EB8', '#9CA8FF', '#24FFF5'], { trailRate: 0.86, pitchStart: 920, pitchEnd: 290, wave: 'sine' }),
    dash: { primary: '#FF2EB8', secondary: '#24FFF5' },
    nova: { primary: '#FF2EB8', secondary: '#FFE629', label: 'EMPEROR NOVA!' },
    death: { style: 'death-zenith', label: 'IMPERIAL RUNE', colors: ['#FF2EB8', '#9CA8FF', '#24FFF5'], ringCount: 4, shards: 40 },
  },
  // #100 SOUL BREAKER (FINAL TRIBUTE GOD-SHIP)
  'SOUL BREAKER': {
    flame: F('halo-ring', 'SOUL AWAKENING', '#24EFFF', '#F05CFF', '#FFFFFF', '#FFE129', { cycle: true, frequency: 40, particleShape: 'diamond' }),
    fire: A('lightning-arc', 'SOUL ANNIHILATOR', 'star', 5, 16, ['#24EFFF', '#F05CFF', '#FFE129'], { trailRate: 0.9, pitchStart: 1040, pitchEnd: 340, wave: 'sawtooth' }),
    dash: { primary: '#24EFFF', secondary: '#F05CFF' },
    nova: { primary: '#24EFFF', secondary: '#F05CFF', label: 'SOUL ANNIHILATION!' },
    death: { style: 'death-soul-breaker', label: 'SOUL ASCENSION', colors: ['#24EFFF', '#F05CFF', '#FFE129'], ringCount: 4, shards: 44, banner: 'SOUL SHATTERED!' },
  },
};

const TRAIL_STYLE_LABELS: Record<TrailStyle, string> = {
  'ion-sparks': 'ION SPARKS',
  'star-dust': 'STARDUST',
  'plasma-bubbles': 'PLASMA ORBS',
  'helix-ribbon': 'VOID HELIX',
  'glitch-pixels': 'GLITCH BITS',
  'prism-wake': 'PRISM WAKE',
};

const MUZZLE_STYLE_LABELS: Record<MuzzleStyle, string> = {
  star: 'STARBURST',
  ring: 'SONIC HALO',
  cross: 'CROSS FLARE',
  chevron: 'V-CHEVRON',
  burst: 'PLASMA SPIKE',
  rainbow: 'PRISM FLASH',
};

function inferDefaultTrailStyle(flame: FlameFxSpec): TrailStyle {
  if (flame.rainbow || flame.style === 'rainbow-nyan') return 'prism-wake';
  if (flame.style === 'void-helix' || flame.style === 'cryo-shatter') return 'helix-ribbon';
  if (flame.style === 'halo-ring' || flame.style === 'magma-drip') return 'plasma-bubbles';
  if (flame.style === 'synth-bars' || flame.style === 'acid-drip') return 'glitch-pixels';
  if (flame.style === 'trident-triple' || flame.style === 'solar-ribbon' || flame.style === 'tribute-arwing') {
    return 'star-dust';
  }
  return 'ion-sparks';
}

export function getSkinFx(skin: ShipSkin): SkinFxProfile {
  const base = SKIN_FX_MAP[skin.id] ?? SKIN_FX_MAP['VANGUARD'];
  if (base.trail) return base;
  const defStyle = inferDefaultTrailStyle(base.flame);
  return {
    ...base,
    trail: {
      style: defStyle,
      label: TRAIL_STYLE_LABELS[defStyle],
      primary: base.flame.primary,
      secondary: base.flame.tip,
      rainbow: Boolean(base.flame.rainbow),
    },
  };
}

const THRUSTER_OVERRIDE_SPECS: Record<
  string,
  { style: FlameStyle; label: string; outer: string; primary: string; core: string; tip: string; rainbow?: boolean; particleShape?: FlameFxSpec['particleShape'] }
> = {
  'twin-lance': { style: 'twin-lance', label: 'ION LANCE', outer: '#0284C7', primary: '#38E8FF', core: '#FFFFFF', tip: '#22D3EE', particleShape: 'square' },
  'solar-ribbon': { style: 'solar-ribbon', label: 'CORONA RIBBON', outer: '#DC2626', primary: '#FB923C', core: '#FFFBEB', tip: '#FACC15', particleShape: 'diamond' },
  'heavy-core': { style: 'heavy-core', label: 'SIEGE PLUME', outer: '#7F1D1D', primary: '#EF4444', core: '#FEF08A', tip: '#FB923C', particleShape: 'bar' },
  'void-helix': { style: 'void-helix', label: 'VOID HELIX', outer: '#6D28D9', primary: '#C084FC', core: '#FFFFFF', tip: '#38E8FF', particleShape: 'diamond' },
  'halo-ring': { style: 'halo-ring', label: 'HALO RING', outer: '#15803D', primary: '#4ADE80', core: '#FFFFFF', tip: '#38E8FF', particleShape: 'ring' },
  'rainbow-nyan': { style: 'rainbow-nyan', label: 'PRISM RAINBOW', outer: '#FF2D37', primary: '#FFF037', core: '#FFFFFF', tip: '#41EB5F', rainbow: true, particleShape: 'rainbow' },
};

export function getCustomizedSkinFx(
  skin: ShipSkin,
  custom?: SkinCustomization
): SkinFxProfile {
  const base = getSkinFx(skin);
  if (
    !custom ||
    (custom.paletteTheme === 'stock' &&
      custom.thrusterStyle === 'stock' &&
      (!custom.muzzleStyle || custom.muzzleStyle === 'stock') &&
      (!custom.trailStyle || custom.trailStyle === 'stock'))
  ) {
    return base;
  }

  const theme = SHIP_PALETTE_THEMES.find((t) => t.id === custom.paletteTheme);
  const thrOverride =
    custom.thrusterStyle !== 'stock'
      ? THRUSTER_OVERRIDE_SPECS[custom.thrusterStyle]
      : undefined;

  const themedOuter = theme?.palette?.S ?? base.flame.outer;
  const themedPrimary = theme?.thrusterColor ?? base.flame.primary;
  const themedTip = theme?.palette?.R ?? base.flame.tip;

  const nextFlame = thrOverride
    ? {
        ...base.flame,
        style: thrOverride.style,
        label: thrOverride.label,
        outer: thrOverride.rainbow ? thrOverride.outer : theme?.palette?.S ?? thrOverride.outer,
        primary: thrOverride.rainbow ? thrOverride.primary : theme?.thrusterColor ?? thrOverride.primary,
        core: thrOverride.core,
        tip: thrOverride.rainbow ? thrOverride.tip : theme?.palette?.R ?? thrOverride.tip,
        rainbow: Boolean(thrOverride.rainbow),
        particleShape: thrOverride.particleShape ?? base.flame.particleShape,
      }
    : theme && theme.id !== 'stock'
      ? {
          ...base.flame,
          outer: themedOuter,
          primary: themedPrimary,
          tip: themedTip,
        }
      : base.flame;

  const muzzleOverride: MuzzleOverrideId = custom.muzzleStyle ?? 'stock';
  const nextMuzzleStyle: MuzzleStyle =
    muzzleOverride !== 'stock' ? muzzleOverride : base.fire.muzzleStyle;

  const baseFire =
    theme && theme.id !== 'stock'
      ? {
          ...base.fire,
          primary: themedPrimary,
          secondary: themedTip,
          ammoColors: [themedPrimary, themedTip],
        }
      : base.fire;

  const nextFire: FireFxSpec =
    muzzleOverride !== 'stock'
      ? {
          ...baseFire,
          muzzleStyle: nextMuzzleStyle,
          label: `${baseFire.label} // ${MUZZLE_STYLE_LABELS[nextMuzzleStyle]}`,
        }
      : baseFire;

  const trailOverride: TrailOverrideId = custom.trailStyle ?? 'stock';
  const baseTrail = base.trail ?? {
    style: inferDefaultTrailStyle(nextFlame),
    label: TRAIL_STYLE_LABELS[inferDefaultTrailStyle(nextFlame)],
    primary: nextFlame.primary,
    secondary: nextFlame.tip,
    rainbow: Boolean(nextFlame.rainbow),
  };
  const nextTrailStyle: TrailStyle =
    trailOverride !== 'stock' ? trailOverride : baseTrail.style;

  const nextTrail: TrailFxSpec = {
    style: nextTrailStyle,
    label: TRAIL_STYLE_LABELS[nextTrailStyle],
    primary:
      nextTrailStyle === 'prism-wake'
        ? '#FF2D37'
        : theme && theme.id !== 'stock'
          ? themedPrimary
          : thrOverride
            ? thrOverride.primary
            : baseTrail.primary,
    secondary:
      nextTrailStyle === 'prism-wake'
        ? '#38E8FF'
        : theme && theme.id !== 'stock'
          ? themedTip
          : thrOverride
            ? thrOverride.tip
            : baseTrail.secondary,
    rainbow: nextTrailStyle === 'prism-wake' || Boolean(nextFlame.rainbow),
  };

  return {
    flame: nextFlame,
    fire: nextFire,
    dash:
      theme && theme.id !== 'stock'
        ? { ...base.dash, primary: themedPrimary, secondary: themedTip }
        : base.dash,
    nova:
      theme && theme.id !== 'stock'
        ? { ...base.nova, primary: themedPrimary, secondary: themedTip }
        : base.nova,
    death:
      theme && theme.id !== 'stock'
        ? { ...base.death, colors: [themedPrimary, '#FFFFFF', themedTip] }
        : base.death,
    trail: nextTrail,
  };
}

export function getResolvedTrailFx(skin: ShipSkin, custom?: SkinCustomization): TrailFxSpec {
  const fx = getCustomizedSkinFx(skin, custom);
  return (
    fx.trail ?? {
      style: 'ion-sparks',
      label: 'ION SPARKS',
      primary: fx.flame.primary,
      secondary: fx.flame.tip,
      rainbow: Boolean(fx.flame.rainbow),
    }
  );
}

/**
 * Shared Stylized Retro Pixel Depth Renderer for all 100 Ship Skins.
 * Adds crisp 1px under-hull drop shadow, overhead specular rim highlight,
 * lower bevel armor shadow, and shimmering reactor/canopy core glints
 * while keeping pixel edges razor-sharp (zero blur).
 */
export function renderStylizedPixelMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  px: number,
  options?: {
    flashWhite?: boolean;
    time?: number;
    tribute?: boolean;
    iridescent?: boolean;
    overrideColor?: string;
    waveOffsetFn?: (r: number) => number;
  }
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 15;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);
  const flashWhite = Boolean(options?.flashWhite);
  const overrideColor = options?.overrideColor;
  const time = options?.time ?? 0;
  const isTribute = Boolean(options?.tribute);
  const isIridescent = Boolean(options?.iridescent);
  const rimH = Math.max(1, Math.round(px * 0.28));
  const coreGlintSz = Math.max(1, Math.round(px * 0.42));

  // Layer 1: Crisp 1px undercarriage depth drop-shadow beneath hull
  if (!flashWhite && !overrideColor) {
    const dropY = Math.max(1, Math.round(px * 0.48));
    ctx.save();
    ctx.globalAlpha = ctx.globalAlpha * 0.52;
    ctx.fillStyle = '#03050D';
    for (let r = 0; r < rows; r++) {
      const wave = options?.waveOffsetFn ? options.waveOffsetFn(r) : 0;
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
  const prismPhase = Math.floor(time * 9);
  for (let r = 0; r < rows; r++) {
    const wave = options?.waveOffsetFn ? options.waveOffsetFn(r) : 0;
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      const x0 = Math.round(-hw + c * px + wave);
      const y0 = Math.round(-hh + r * px);

      ctx.fillStyle = flashWhite ? '#FFFFFF' : overrideColor ?? palette[ch] ?? '#FFFFFF';
      ctx.fillRect(x0, y0, step, step);

      if (flashWhite || overrideColor) continue;

      const up = r > 0 ? matrix[r - 1][c] : '.';
      const dn = r < rows - 1 ? matrix[r + 1][c] : '.';
      const isHull = ch !== 'O' && ch !== 'E';

      if (isHull && (up === '.' || up === 'O')) {
        // Overhead starlight bevel highlight (prismatic shimmer on iridescent ships)
        if (isIridescent) {
          const prismIdx = (r + c + prismPhase) % RAINBOW_FLAME_COLORS.length;
          ctx.save();
          ctx.globalAlpha = ctx.globalAlpha * 0.68;
          ctx.fillStyle = RAINBOW_FLAME_COLORS[prismIdx];
          ctx.fillRect(x0, y0, step, rimH);
          ctx.restore();
        } else {
          ctx.fillStyle = isTribute ? 'rgba(255, 255, 255, 0.44)' : 'rgba(255, 255, 255, 0.34)';
          ctx.fillRect(x0, y0, step, rimH);
        }
      }
      if (isHull && (dn === '.' || dn === 'O')) {
        // Bottom edge metallic chassis shadow for 16-bit thickness
        ctx.fillStyle = 'rgba(2, 4, 12, 0.38)';
        ctx.fillRect(x0, y0 + step - rimH, step, rimH);
      }
      if (ch === 'C' || ch === 'R') {
        // Crisp canopy / trim / reactor specular pixel glint
        const shimmer = 0.48 + 0.28 * Math.sin(time * 6 + c * 0.7 + r * 0.5);
        if (isIridescent && ((r + c + prismPhase) % 3 === 0)) {
          const glintIdx = (r * 2 + c + prismPhase) % RAINBOW_FLAME_COLORS.length;
          ctx.fillStyle = RAINBOW_FLAME_COLORS[glintIdx];
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${shimmer.toFixed(2)})`;
        }
        ctx.fillRect(x0, y0, coreGlintSz, coreGlintSz);
      }
    }
  }
}

/**
 * Unified 4-layer Twin Pixel Thrusters + Nyan Cat 6-stripe oscillating rainbow trail.
 */
export function renderSkinFlame(
  ctx: CanvasRenderingContext2D,
  skin: ShipSkin,
  time: number,
  px: number,
  rows: number,
  intensity = 1,
  custom?: SkinCustomization
) {
  const fx = getCustomizedSkinFx(skin, custom).flame;
  const cols = skin.matrix[0]?.length ?? 15;
  let attachRow = rows - 1;
  const midStart = Math.max(0, Math.floor(cols / 2) - 4);
  const midEnd = Math.min(cols - 1, Math.floor(cols / 2) + 4);
  for (let r = rows - 1; r >= 0; r--) {
    let hasCell = false;
    for (let c = midStart; c <= midEnd; c++) {
      if (skin.matrix[r]?.[c] && skin.matrix[r][c] !== '.') {
        hasCell = true;
        break;
      }
    }
    if (hasCell) {
      attachRow = r;
      break;
    }
  }
  const baseY = (-rows / 2 + attachRow + 0.35) * px; // Seamlessly tucked into the engine bay with zero pixel gap
  const { engines } = getShipRigSpec(skin.id);

  if (fx.rainbow || skin.rainbowThrust || engines === 'rainbow-nyan') {
    const stripeW = Math.max(2, Math.round(1.4 * px));
    const stripeH = Math.max(10, Math.round(10.5 * px * intensity));
    const startX = -((RAINBOW_FLAME_COLORS.length * stripeW) / 2);
    const stepPhase = Math.floor(time * 12);
    RAINBOW_FLAME_COLORS.forEach((col, i) => {
      const waveStep = ((stepPhase + i) % 4 < 2 ? -0.6 : 0.6) * px;
      const sy = Math.round(baseY + waveStep);
      const sx = Math.round(startX + i * stripeW);
      ctx.fillStyle = col;
      ctx.fillRect(sx, sy, stripeW, stripeH);
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillRect(sx, sy + stripeH, stripeW, Math.max(2, Math.round(2.5 * px * intensity)));
      ctx.restore();
    });
    const glintX = Math.round(startX + ((stepPhase * 2) % RAINBOW_FLAME_COLORS.length) * stripeW);
    const glintY = Math.round(baseY + stripeH * 0.45 + ((stepPhase % 3) - 1) * 2 * px);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(glintX, glintY, Math.max(2, Math.round(px)), Math.max(2, Math.round(px)));
    return;
  }

  const flip = Math.floor(time * 10) % 2 === 0;
  const oCol = fx.cycle ? (flip ? fx.outer : fx.tip) : fx.outer;
  const mCol = fx.primary;
  const tCol = fx.cycle ? (flip ? fx.tip : fx.outer) : fx.tip;

  if (engines === 'ring-hover') {
    // Radial underside hover pulse ring tailored for discs, saucers, singularities, & orbs
    const pulseR = ((cols * px) * 0.34) + Math.sin(time * 24) * px * 0.45;
    const hoverY = baseY + px * 0.8;
    ctx.save();
    ctx.strokeStyle = oCol;
    ctx.lineWidth = Math.max(2, px * 0.9);
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(0, hoverY, pulseR, Math.max(2, px * 1.15 * intensity), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = mCol;
    ctx.lineWidth = Math.max(1.2, px * 0.5);
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, hoverY, pulseR * 0.68, Math.max(1.5, px * 0.68 * intensity), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-Math.round(px * 0.7), Math.round(hoverY - px * 0.35), Math.max(2, Math.round(px * 1.4)), Math.max(2, Math.round(px * 0.7)));
    ctx.restore();
    return;
  }

  let thrusterCols: number[];
  let nozzleScale = 1;
  switch (engines) {
    case 'mono':
      thrusterCols = [-1.25];
      nozzleScale = 1.35;
      break;
    case 'wide-twin':
      thrusterCols = cols >= 15 ? [-4.8, 2.8] : [-3.8, 2.0];
      break;
    case 'triple':
      thrusterCols = cols >= 15 ? [-4.3, -0.95, 2.4] : [-3.5, -0.85, 1.8];
      nozzleScale = 0.85;
      break;
    case 'quad':
      thrusterCols = cols >= 15 ? [-5.4, -2.8, 0.9, 3.5] : [-4.2, -2.0, 0.8, 3.0];
      nozzleScale = 0.74;
      break;
    case 'twin':
    default:
      thrusterCols = cols >= 15 ? [-3.0, 1.0] : [-2.2, 0.8];
      break;
  }

  const thW = Math.max(2, Math.round(2 * nozzleScale * px));
  const coreW = Math.max(1, Math.round(1 * nozzleScale * px));
  const baseThrust = 3.4 * px * intensity;

  thrusterCols.forEach((colOffset, idx) => {
    const isCenterTriple = engines === 'triple' && idx === 1;
    const lenBoost = isCenterTriple ? 1.25 : 1;
    const len = Math.max(
      4,
      Math.floor((baseThrust + Math.sin(time * 55 + idx * 2.1) * 1.15 * px) * lenBoost)
    );
    const midLen = Math.max(2, Math.floor(len * 0.72));
    const coreLen = Math.max(1, Math.floor(len * 0.42));
    const tipLen = Math.max(2, Math.floor(len * 0.35));
    const xPos = Math.round(colOffset * px);
    const coreX = Math.round(xPos + (thW - coreW) / 2);
    const topY = Math.round(baseY);

    ctx.fillStyle = oCol;
    ctx.fillRect(xPos, topY, thW, len);
    ctx.fillStyle = mCol;
    ctx.fillRect(xPos, topY, thW, midLen);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(coreX, topY, coreW, Math.max(2, coreLen));
    ctx.fillStyle = fx.core;
    ctx.fillRect(coreX, topY + 1, coreW, coreLen);
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = tCol;
    ctx.fillRect(coreX, topY + len, coreW, tipLen);
    ctx.restore();
  });
}

/**
 * Shared Layered Laser Bolt renderer matching in-game & ShooterBezel 1:1.
 */
export function renderSkinProjectile(
  ctx: CanvasRenderingContext2D,
  fire: FireFxSpec,
  _time: number,
  scale = 1,
  colorIndex = 0
) {
  ctx.save();
  const col = fire.ammoColors[colorIndex % fire.ammoColors.length] ?? fire.primary;
  const bw = Math.max(2, Math.round(fire.ammoW * scale));
  const bh = Math.max(8, Math.round(fire.ammoH * scale));
  const cw = bw >= 4 ? Math.max(2, Math.round(2 * scale)) : Math.max(1, Math.round(1 * scale));

  ctx.fillStyle = 'rgba(2, 3, 7, 0.28)';
  ctx.fillRect(Math.round(-bw * 0.5 + 7), Math.round(-bh * 0.5 + 15), bw, bh);

  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(-bw * 0.5 - 2), Math.round(-bh * 0.5 - 2), bw + 4, bh + 4);
  ctx.restore();

  ctx.fillStyle = col;
  ctx.fillRect(Math.round(-bw * 0.5), Math.round(-bh * 0.5), bw, bh);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(-cw * 0.5), Math.round(-bh * 0.5 + 1), cw, Math.max(4, bh - 3));

  ctx.save();
  ctx.globalAlpha = 0.58;
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(-cw * 0.5), Math.round(bh * 0.5), cw, Math.round(9 * scale));
  ctx.restore();

  ctx.restore();
}

export function renderSkinMuzzleFlash(
  ctx: CanvasRenderingContext2D,
  fire: FireFxSpec,
  x: number,
  y: number,
  angle: number,
  lifeRatio: number,
  colorIndex = 0
) {
  if (lifeRatio <= 0) return;
  const col = fire.ammoColors[colorIndex % fire.ammoColors.length] ?? fire.primary;
  const colAlt = fire.secondary || col;
  const f = 1 - Math.max(0, Math.min(1, lifeRatio));
  const fade = Math.max(0, 1 - f);
  const style = fire.muzzleStyle ?? 'star';

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);

  switch (style) {
    case 'ring': {
      const r1 = 3.5 + f * 9.5;
      const r2 = 2 + f * 5.5;
      ctx.globalAlpha = fade * 0.85;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.1 * fade + 0.6;
      ctx.beginPath();
      ctx.arc(0, -1, r1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = colAlt;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -2, r2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = fade;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -1, 2.4 * fade + 0.8, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + f * 1.1;
        ctx.fillStyle = k % 2 === 0 ? '#FFFFFF' : col;
        ctx.fillRect(Math.round(Math.cos(a) * r1 - 1), Math.round(Math.sin(a) * r1 - 2), 2, 2);
      }
      break;
    }

    case 'cross': {
      const horiz = 6 + f * 11;
      const vert = 5 + f * 9;
      ctx.globalAlpha = fade * 0.9;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-horiz, 0);
      ctx.lineTo(0, -2.5);
      ctx.lineTo(horiz, 0);
      ctx.lineTo(0, 2.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -vert * 1.25);
      ctx.lineTo(2.4, 0);
      ctx.lineTo(0, vert * 0.75);
      ctx.lineTo(-2.4, 0);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = fade;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.4 * fade + 0.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'chevron': {
      for (let c = 0; c < 2; c++) {
        const lift = -2 - f * (7 + c * 5);
        const span = 5.5 + f * 5 - c * 1.4;
        ctx.globalAlpha = fade * (c === 0 ? 0.95 : 0.65);
        ctx.strokeStyle = c === 0 ? '#FFFFFF' : col;
        ctx.lineWidth = c === 0 ? 2 : 1.8;
        ctx.beginPath();
        ctx.moveTo(-span, lift + 4.5);
        ctx.lineTo(0, lift - 2.5);
        ctx.lineTo(span, lift + 4.5);
        ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.globalAlpha = fade * 0.8;
      ctx.fillRect(-1.5, -3, 3, 5);
      break;
    }

    case 'burst': {
      const spikes = 7;
      ctx.globalAlpha = fade * 0.88;
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = -Math.PI + (i / (spikes * 2)) * Math.PI * 2 + colorIndex * 0.4;
        const r = i % 2 === 0 ? 7.5 + f * 6.5 : 2.6;
        const vx = Math.cos(a) * r;
        const vy = Math.sin(a) * r - f * 2;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = fade;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -1, 2.8 * fade + 0.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'rainbow': {
      const phase = colorIndex + Math.floor(f * 5);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + f * 1.4;
        const r = 5.5 + f * 7.5;
        ctx.globalAlpha = fade * 0.92;
        ctx.strokeStyle = RAINBOW_FLAME_COLORS[(i + phase) % RAINBOW_FLAME_COLORS.length];
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'star':
    default: {
      ctx.rotate(f * 0.85 + colorIndex * 0.25);
      ctx.globalAlpha = fade * 0.88;
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? 7.5 + f * 4.5 : 2.3;
        const a = (i * Math.PI) / 4;
        const vx = Math.cos(a) * rad;
        const vy = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = fade;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();

      const sparkDist = 4 + f * 9;
      ctx.fillStyle = colAlt;
      ctx.fillRect(Math.round(-sparkDist - 1), Math.round(-sparkDist * 0.6 - 1), 2, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(sparkDist - 1), Math.round(-sparkDist * 0.6 - 1), 2, 2);
      break;
    }
  }

  ctx.restore();
}

export interface CustomTrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  kind: TrailStyle;
  phase?: number;
}

export function spawnCustomTrailParticles(
  trail: TrailFxSpec,
  x: number,
  y: number,
  time: number,
  stepIdx: number
): CustomTrailParticle[] {
  const out: CustomTrailParticle[] = [];
  const colA = trail.rainbow
    ? RAINBOW_FLAME_COLORS[stepIdx % RAINBOW_FLAME_COLORS.length]
    : trail.primary;
  const colB = trail.rainbow
    ? RAINBOW_FLAME_COLORS[(stepIdx + 3) % RAINBOW_FLAME_COLORS.length]
    : trail.secondary;

  switch (trail.style) {
    case 'helix-ribbon': {
      const wave = Math.sin(time * 14) * 9;
      out.push(
        {
          x: x + wave,
          y,
          vx: Math.cos(time * 14) * 18,
          vy: 78,
          color: colA,
          size: 3.1,
          life: 0.38,
          maxLife: 0.38,
          kind: 'helix-ribbon',
          phase: time,
        },
        {
          x: x - wave,
          y,
          vx: -Math.cos(time * 14) * 18,
          vy: 78,
          color: colB,
          size: 2.8,
          life: 0.38,
          maxLife: 0.38,
          kind: 'helix-ribbon',
          phase: time + Math.PI,
        }
      );
      break;
    }
    case 'star-dust': {
      out.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 26,
        vy: 56 + Math.random() * 34,
        color: stepIdx % 3 === 0 ? '#FFFFFF' : stepIdx % 2 === 0 ? colA : colB,
        size: 3.4,
        life: 0.42,
        maxLife: 0.42,
        kind: 'star-dust',
        phase: Math.random() * 6,
      });
      break;
    }
    case 'plasma-bubbles': {
      out.push({
        x: x + (Math.random() - 0.5) * 12,
        y,
        vx: (Math.random() - 0.5) * 20,
        vy: 62 + Math.random() * 28,
        color: stepIdx % 2 === 0 ? colA : colB,
        size: 3.2 + Math.random() * 1.4,
        life: 0.4,
        maxLife: 0.4,
        kind: 'plasma-bubbles',
      });
      break;
    }
    case 'glitch-pixels': {
      out.push({
        x: x + (Math.random() < 0.5 ? -7 : 7) + (Math.random() - 0.5) * 6,
        y,
        vx: (stepIdx % 2 === 0 ? 1 : -1) * (14 + Math.random() * 22),
        vy: 72 + Math.random() * 32,
        color: stepIdx % 4 === 0 ? '#FFFFFF' : stepIdx % 2 === 0 ? colA : colB,
        size: 3.2,
        life: 0.34,
        maxLife: 0.34,
        kind: 'glitch-pixels',
        phase: stepIdx,
      });
      break;
    }
    case 'prism-wake': {
      const band = stepIdx % RAINBOW_FLAME_COLORS.length;
      out.push({
        x: x + (band - 2.5) * 2.4,
        y,
        vx: (band - 2.5) * 5,
        vy: 82 + Math.random() * 25,
        color: RAINBOW_FLAME_COLORS[band],
        size: 3.4,
        life: 0.36,
        maxLife: 0.36,
        kind: 'prism-wake',
      });
      break;
    }
    case 'ion-sparks':
    default: {
      out.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: (Math.random() - 0.5) * 24,
        vy: 74 + Math.random() * 38,
        color: stepIdx % 2 === 0 ? colA : colB,
        size: 2.8,
        life: 0.32,
        maxLife: 0.32,
        kind: 'ion-sparks',
      });
      break;
    }
  }
  return out;
}

export function renderCustomTrailParticle(
  ctx: CanvasRenderingContext2D,
  p: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    size: number;
    life: number;
    maxLife: number;
    kind?: TrailStyle;
    phase?: number;
  }
) {
  const ratio = Math.max(0, Math.min(1, p.life / Math.max(0.01, p.maxLife)));
  const sz = Math.max(1.2, p.size * (0.45 + ratio * 0.65));
  ctx.save();
  ctx.translate(p.x, p.y);

  switch (p.kind) {
    case 'plasma-bubbles': {
      const r = p.size * (1.35 - ratio * 0.45);
      ctx.globalAlpha = ratio * 0.32;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = ratio * 0.9;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1, -Math.round(r * 0.5), 1.5, 1.5);
      break;
    }
    case 'star-dust': {
      const tw = 0.7 + 0.3 * Math.sin((1 - ratio) * 14 + (p.phase ?? 0));
      ctx.globalAlpha = ratio * tw;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? sz * 1.25 : sz * 0.36;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      if (ratio > 0.5) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-1, -1, 2, 2);
      }
      break;
    }
    case 'helix-ribbon': {
      ctx.globalAlpha = ratio * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, sz * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = ratio;
      ctx.beginPath();
      ctx.arc(0, 0, sz * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, sz * 0.32, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'glitch-pixels': {
      const jitterX = Math.floor(ratio * 8) % 2 === 0 ? 1.5 : -1.5;
      ctx.globalAlpha = ratio * 0.9;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(-sz + jitterX), Math.round(-sz * 0.45), Math.round(sz * 2.1), Math.max(2, Math.round(sz * 0.85)));
      if (ratio > 0.55) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(-jitterX), -1, 2, 2);
      }
      break;
    }
    case 'prism-wake': {
      ctx.rotate((1 - ratio) * 2.4);
      ctx.globalAlpha = ratio * 0.92;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -sz * 0.95);
      ctx.lineTo(sz * 0.95, 0);
      ctx.lineTo(0, sz * 0.95);
      ctx.lineTo(-sz * 0.95, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'ion-sparks':
    default: {
      const ang = Math.atan2(p.vy, p.vx);
      ctx.rotate(ang);
      ctx.globalAlpha = ratio * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(sz * 1.4, 0);
      ctx.lineTo(0, sz * 0.45);
      ctx.lineTo(-sz * 1.2, 0);
      ctx.lineTo(0, -sz * 0.45);
      ctx.closePath();
      ctx.fill();
      if (ratio > 0.45) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-1, -1, 2, 2);
      }
      break;
    }
  }
  ctx.restore();
}

function drawDeathMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  pal: Record<string, string>,
  ox: number,
  oy: number,
  px: number,
  angle = 0,
  flashWhite = false,
  alpha = 1,
  overrideColor?: string
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 15;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      ctx.fillStyle = flashWhite ? '#FFFFFF' : overrideColor ?? pal[ch] ?? '#FFFFFF';
      ctx.fillRect(Math.round(-hw + c * px), Math.round(-hh + r * px), step, step);
    }
  }
  ctx.restore();
}

/**
 * 50 distinct, skin-unique 1.25s multi-stage death animations for both Arena & Hangar Preview.
 */
export function renderSkinDeathSequence(
  ctx: CanvasRenderingContext2D,
  skin: ShipSkin,
  x: number,
  y: number,
  rawPx: number,
  progress: number,
  custom?: SkinCustomization
) {
  const fx = getCustomizedSkinFx(skin, custom).death;
  const pal = skin.palette as unknown as Record<string, string>;
  const matrix = skin.matrix;
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 15;
  const px = rawPx * (15 / Math.max(15, cols));
  const [c1, c2, c3] = fx.colors;
  const halfW = (cols * px) / 2;
  const halfH = (rows * px) / 2;

  ctx.save();
  ctx.translate(x, y);

  // =========================================================================
  // STAGE 1: UNIQUE HULL BREAKUP / PRE-EXPLOSION CHOREOGRAPHY (0..0.44)
  // =========================================================================
  if (progress < 0.44) {
    const t = progress / 0.44;
    switch (fx.style) {
      case 'death-invader-78': {
        // Horizontal CRT scanline slice-apart
        for (let r = 0; r < rows; r++) {
          const shift = ((r % 2 === 0 ? 1 : -1) * t * 18) * (r > 3 ? 1 : 0.4);
          ctx.save();
          ctx.beginPath();
          ctx.rect(-halfW * 2, -halfH + r * px, halfW * 4, px + 0.5);
          ctx.clip();
          drawDeathMatrix(ctx, matrix, pal, shift, 0, px, 0, Math.floor(t * 10) % 2 === 1, 1 - t * 0.4);
          ctx.restore();
        }
        break;
      }
      case 'death-vanguard': {
        // Left & right wing halves shear outward horizontally
        const gap = t * 22;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-cols * px, -rows * px, cols * px, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, -gap, 0, px, -t * 0.25);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, -rows * px, cols * px, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, gap, 0, px, t * 0.25);
        ctx.restore();
        break;
      }
      case 'death-crimson': {
        // Rapid overheating scarlet pulse + bloat scale
        const pulse = 1 + Math.sin(t * Math.PI * 5) * 0.14;
        ctx.save();
        ctx.scale(pulse, pulse);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, false, 1, Math.floor(t * 14) % 2 === 0 ? '#FF4155' : undefined);
        ctx.restore();
        break;
      }
      case 'death-emerald': {
        // Acid melt downward row by row
        for (let r = 0; r < rows; r++) {
          const drop = t * t * (r + 1) * 2.8;
          ctx.save();
          ctx.beginPath();
          ctx.rect(-halfW * 2, -halfH + r * px, halfW * 4, px + 0.5);
          ctx.clip();
          drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 12 + r) * 2, drop, px, 0, false, 1 - t * 0.5);
          ctx.restore();
        }
        break;
      }
      case 'death-cobalt': {
        // Hydro compression pinch inward horizontally
        ctx.save();
        ctx.scale(Math.max(0.15, 1 - t * 0.85), 1 + t * 0.45);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.72);
        ctx.restore();
        break;
      }
      case 'death-solar': {
        // Swells brightly into pure white-gold plasma
        const sc = 1 + t * 0.35;
        ctx.save();
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.45);
        ctx.restore();
        break;
      }
      case 'death-trident': {
        // 3 prongs shoot away: left, center up, right
        const sp = t * 24;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-cols * px, -rows * px, cols * px * 0.75, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, -sp, sp * 0.4, px);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(-cols * px * 0.25, -rows * px, cols * px * 0.5, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, 0, -sp * 0.9, px);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(cols * px * 0.25, -rows * px, cols * px * 0.75, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, sp, sp * 0.4, px);
        ctx.restore();
        break;
      }
      case 'death-red-baron': {
        // Biplane nose-dive spiral with smoke puffs
        const diveY = t * 28;
        const diveX = Math.sin(t * 9) * 16;
        ctx.save();
        ctx.scale(1 - t * 0.35, 1 - t * 0.35);
        drawDeathMatrix(ctx, matrix, pal, diveX, diveY, px, t * Math.PI * 3, Math.floor(t * 10) % 2 === 0);
        ctx.restore();
        break;
      }
      case 'death-amethyst': {
        // Crystal freeze lavender then fracture tilt
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, Math.sin(t * 18) * 0.12, false, 1, t > 0.5 ? '#E879F9' : undefined);
        break;
      }
      case 'death-vic-viper': {
        // Eject upward-right leaving option ghosts behind
        for (let g = 1; g <= 3; g++) {
          const gt = Math.max(0, t - g * 0.14);
          drawDeathMatrix(ctx, matrix, pal, gt * 58, -gt * 28, px, gt * 4, false, 0.28, g % 2 === 0 ? c1 : c2);
        }
        drawDeathMatrix(ctx, matrix, pal, t * 58, -t * 28, px, t * 4, Math.floor(t * 12) % 2 === 0);
        break;
      }
      case 'death-nighthawk': {
        // Stealth cloak fade-out then sudden flash
        const alpha = t < 0.7 ? Math.max(0.1, 1 - t * 1.3) : 1;
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t >= 0.7, alpha);
        break;
      }
      case 'death-phantom': {
        // Horizontal VHS glitch jitter
        drawDeathMatrix(ctx, matrix, pal, Math.sin(progress * 70) * (5 + t * 12), Math.cos(progress * 45) * 3, px, 0, false, 0.85);
        break;
      }
      case 'death-venom': {
        // Toxic flicker between green and teal
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 45) * 2.5, Math.cos(t * 35) * 2, px, 0, false, 1, Math.floor(t * 12) % 2 === 0 ? c1 : undefined);
        break;
      }
      case 'death-goldwing': {
        // Turns pure gold then gleams white
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 10, px, t * 0.5, t > 0.72, 1, t > 0.25 && t <= 0.72 ? '#FFE14B' : undefined);
        break;
      }
      case 'death-blood-moon': {
        // Dark red umbra disc grows over hull
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, false, 1 - t * 0.5);
        ctx.fillStyle = '#140408';
        ctx.beginPath();
        ctx.arc(0, 0, t * halfW * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
      }
      case 'death-cyberpunk': {
        // RGB Chromatic offset split (magenta left, cyan right)
        const off = t * 14;
        drawDeathMatrix(ctx, matrix, pal, -off, 0, px, 0, false, 0.7, '#FF41B4');
        drawDeathMatrix(ctx, matrix, pal, off, 0, px, 0, false, 0.7, '#41F5FF');
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, Math.floor(t * 14) % 2 === 0, 0.85);
        break;
      }
      case 'death-x-striker': {
        // 4 diagonal corners split outward like an X
        const d = t * 16;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(sx < 0 ? -cols * px : 0, sy < 0 ? -rows * px : 0, cols * px, rows * px);
          ctx.clip();
          drawDeathMatrix(ctx, matrix, pal, sx * d, sy * d, px);
          ctx.restore();
        }
        break;
      }
      case 'death-area-51': {
        // Saucer wobbles & hovers upward into a green tractor beam
        ctx.fillStyle = 'rgba(95, 255, 135, 0.26)';
        ctx.beginPath();
        ctx.moveTo(-8, -70);
        ctx.lineTo(8, -70);
        ctx.lineTo(28, 34);
        ctx.lineTo(-28, 34);
        ctx.closePath();
        ctx.fill();
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 22) * 8, -t * 24, px, Math.sin(t * 16) * 0.28);
        break;
      }
      case 'death-inferno': {
        // Core turns molten orange & shakes violently
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 80) * 4, Math.cos(t * 70) * 4, px, 0, false, 1, t > 0.5 ? '#FF641E' : undefined);
        break;
      }
      case 'death-arwing-64': {
        // Fast Corneria barrel roll spiral
        const sc = 1 - t * 0.45;
        ctx.save();
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * Math.PI * 5, Math.floor(t * 10) % 2 === 0);
        ctx.restore();
        break;
      }
      case 'death-ronin': {
        // Clean diagonal katana slash divides hull into 2 sliding halves
        const slide = t > 0.35 ? (t - 0.35) * 38 : 0;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-cols * px, -rows * px);
        ctx.lineTo(cols * px, rows * px);
        ctx.lineTo(cols * px, -rows * px);
        ctx.closePath();
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, slide, -slide * 0.6, px);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-cols * px, -rows * px);
        ctx.lineTo(cols * px, rows * px);
        ctx.lineTo(-cols * px, rows * px);
        ctx.closePath();
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, -slide, slide * 0.6, px);
        ctx.restore();
        if (t < 0.6) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-40, -40);
          ctx.lineTo(40, 40);
          ctx.stroke();
        }
        break;
      }
      case 'death-frostbite': {
        // Freezes solid pale ice cyan then blinks white
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.68, 1, t > 0.2 ? '#A5F5FF' : undefined);
        break;
      }
      case 'death-phoenix': {
        // Ignites upward with rising heat elongation
        ctx.save();
        ctx.scale(1 - t * 0.25, 1 + t * 0.45);
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 14, px, 0, false, 1, Math.floor(t * 10) % 2 === 0 ? '#FF9128' : '#FFF06E');
        ctx.restore();
        break;
      }
      case 'death-voidwalker': {
        // Folds vertically into a razor thin purple line
        ctx.save();
        ctx.scale(Math.max(0.06, 1 - t * 0.94), 1 + t * 0.5);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.78);
        ctx.restore();
        break;
      }
      case 'death-arc-volt': {
        // High-frequency electrocution strobe + mini forks
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 95) * 4, Math.cos(t * 85) * 3, px, 0, Math.floor(t * 20) % 2 === 0);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-26, -10);
        ctx.lineTo(0, 0);
        ctx.lineTo(26, 10);
        ctx.stroke();
        break;
      }
      case 'death-valkyrie': {
        // Ascending glow silhouette
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 16, px, 0, t > 0.5, 1 - t * 0.3);
        break;
      }
      case 'death-omega': {
        // Red/gold warning blink + slight shudder
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 50) * 3, 0, px, 0, false, 1, Math.floor(t * 12) % 2 === 0 ? '#FF465F' : '#FFDC4B');
        break;
      }
      case 'death-eclipse': {
        // Total black shadow sphere covers center
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * 0.6);
        ctx.fillStyle = '#06040A';
        ctx.beginPath();
        ctx.arc(0, 0, t * 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3;
        ctx.stroke();
        break;
      }
      case 'death-nebula': {
        // Spin & diffuse opacity fade into cosmic purple
        ctx.save();
        const sc = 1 + t * 0.4;
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * 2.5, false, 1 - t * 0.65);
        ctx.restore();
        break;
      }
      case 'death-blue-falcon': {
        // F-Zero boost spinout
        const sc = 1 - t * 0.3;
        ctx.save();
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 12) * 10, -t * 12, px, t * Math.PI * 4.5, Math.floor(t * 12) % 2 === 0);
        ctx.restore();
        break;
      }
      case 'death-supernova': {
        // Shrinks to blazing pinpoint before exploding
        const sc = Math.max(0.18, 1 - t * 0.82);
        ctx.save();
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.4);
        ctx.restore();
        break;
      }
      case 'death-chronos': {
        // Sweeping clock dial freezes ship
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, -t * Math.PI * 2, false, 0.9);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(-t * Math.PI * 4) * 22, Math.sin(-t * Math.PI * 4) * 22);
        ctx.stroke();
        break;
      }
      case 'death-astral': {
        // Phase-fades into glowing violet/white star points
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * 0.8, true, 1 - t * 0.6);
        break;
      }
      case 'death-blackhole': {
        // Spaghettification twist vortex pull inward
        const shrink = Math.max(0.08, 1 - t * 0.92);
        ctx.save();
        ctx.scale(shrink, shrink * 1.35);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * 6.5, false, 1, c1);
        ctx.restore();
        break;
      }
      case 'death-seraphim': {
        // Radiant ascension flash
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 12, px, 0, true, 1 - t * 0.25);
        break;
      }
      case 'death-celestial': {
        // Orbits rapidly inside a rotating triangle
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * Math.PI * 2, t > 0.6);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const ang = t * 5 + (k / 3) * Math.PI * 2;
          const pxk = Math.cos(ang) * 28;
          const pyk = Math.sin(ang) * 28;
          if (k === 0) ctx.moveTo(pxk, pyk);
          else ctx.lineTo(pxk, pyk);
        }
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'death-hyperion': {
        // Twin vertical laser beams split hull cleanly
        const split = t * 14;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-cols * px, -rows * px, cols * px, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, -split, 0, px);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, -rows * px, cols * px, rows * px * 2);
        ctx.clip();
        drawDeathMatrix(ctx, matrix, pal, split, 0, px);
        ctx.restore();
        break;
      }
      case 'death-star-god': {
        // Golden divine glow halo intensifies
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(0, 0, 14 + t * 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.55);
        break;
      }
      case 'death-soul-guard': {
        // Visible cyan shield cracks before breaking
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 40) * 2, 0, px, 0, t > 0.7);
        ctx.strokeStyle = '#4BF5FF';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 26 + t * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case 'death-nyan-cat': {
        // Bounces playfully while spinning before rainbow pop
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 18) * 6, -Math.abs(Math.sin(t * 12)) * 12, px, t * Math.PI * 2.5);
        break;
      }
      case 'death-kraken': {
        // Bio-ink dark sphere ripples & contracts inward
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 28) * 4, 0, px, Math.sin(t * 8) * 0.25, false, 1 - t * 0.4, t > 0.55 ? '#2CE6C8' : undefined);
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const ang = (k / 4) * Math.PI * 2 + t * 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(Math.cos(ang + 0.5) * 18, Math.sin(ang + 0.5) * 18, Math.cos(ang) * (10 + t * 24), Math.sin(ang) * (10 + t * 24));
          ctx.stroke();
        }
        break;
      }
      case 'death-sunbreaker': {
        // Twin golden anvil shock-bars slam shut horizontally then flash bright
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.65, 1, t > 0.35 ? '#FFF35A' : undefined);
        const barX = (1 - t) * 32;
        ctx.fillStyle = c1;
        ctx.fillRect(-barX - 6, -16, 6, 32);
        ctx.fillRect(barX, -16, 6, 32);
        break;
      }
      case 'death-shiver': {
        // Instant crystalline ice freeze then micro-crack lines
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.72, 1, t > 0.15 ? '#78FFFA' : undefined);
        if (t > 0.3) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-16, -20);
          ctx.lineTo(0, 0);
          ctx.lineTo(18, -14);
          ctx.moveTo(0, 0);
          ctx.lineTo(-14, 22);
          ctx.stroke();
        }
        break;
      }
      case 'death-basilisk': {
        // Coiling S-wave slither upward with toxic lime glow
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 24) * 14, -t * 14, px, Math.sin(t * 12) * 0.45, false, 1 - t * 0.2, Math.floor(t * 10) % 2 === 0 ? '#B6FF3B' : undefined);
        break;
      }
      case 'death-spectre': {
        // 3 ghostly translucent echoes drift apart smoothly
        drawDeathMatrix(ctx, matrix, pal, -t * 20, -t * 8, px, 0, false, 0.35, c2);
        drawDeathMatrix(ctx, matrix, pal, t * 20, -t * 8, px, 0, false, 0.35, c1);
        drawDeathMatrix(ctx, matrix, pal, 0, t * 10, px, 0, false, 1 - t * 0.65);
        break;
      }
      case 'death-meteor': {
        // Superheats crimson-gold & tilts downward like falling meteor
        ctx.save();
        ctx.scale(1 + t * 0.15, 1 + t * 0.15);
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 60) * 3, t * 14, px, t * 0.65, false, 1, t > 0.45 ? '#FF7B24' : undefined);
        ctx.restore();
        break;
      }
      case 'death-prismatic': {
        // Cycles cyan / magenta / gold ghost frames spinning
        const tintCol = Math.floor(t * 9) % 3 === 0 ? '#72E8FF' : Math.floor(t * 9) % 3 === 1 ? '#FF6AE8' : '#FFE45C';
        drawDeathMatrix(ctx, matrix, pal, Math.cos(t * 18) * 6, Math.sin(t * 18) * 6, px, t * Math.PI, false, 0.9, tintCol);
        break;
      }
      case 'death-obsidian': {
        // Horizontal monolith fracture seams glow crimson before splitting
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, false, 1);
        ctx.fillStyle = '#FF2E63';
        ctx.fillRect(-halfW, -1, halfW * 2, 2 + t * 3);
        ctx.fillStyle = '#46F5FF';
        ctx.fillRect(-1, -halfH, 2, halfH * 2 * t);
        break;
      }
      case 'death-zenith': {
        // Levitates into a golden radiant diamond crown
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 12, px, 0, t > 0.6, 1 - t * 0.2);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        const dr = 14 + t * 18;
        ctx.beginPath();
        ctx.moveTo(0, -dr);
        ctx.lineTo(dr, 0);
        ctx.lineTo(0, dr);
        ctx.lineTo(-dr, 0);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'death-r9-arrow': {
        // Force Pod orb detaches upward while R-9A chassis banks & flashes
        drawDeathMatrix(ctx, matrix, pal, 0, t * 8, px, Math.sin(t * 10) * 0.25, Math.floor(t * 12) % 2 === 0);
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(0, -halfH - t * 30, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
      }
      case 'death-samus-gunship': {
        // Gunship drops flashing red/gold Power Bomb core while chassis shakes
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 45) * 3, -t * 6, px, t * 0.2, Math.floor(t * 14) % 2 === 0);
        ctx.fillStyle = Math.floor(t * 18) % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.arc(0, 6 + t * 14, 4 + t * 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'death-pac-chomp': {
        // Pixel Pac-Man arcade spin-shrink upward
        const sc = Math.max(0.25, 1 - t * 0.6);
        ctx.save();
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 10, px, t * Math.PI * 3, Math.floor(t * 12) % 2 === 0);
        ctx.restore();
        break;
      }
      case 'death-blue-bomber': {
        // Teleport pillar beam locks onto ship before bursting into energy spheres
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, t > 0.65, 1 - t * 0.3);
        ctx.fillStyle = c1;
        ctx.fillRect(-3, -60 * (1 - t), 6, 120 * (1 - t));
        break;
      }
      case 'death-epoch-jet': {
        // Time Gate emerald portal opens behind ship & pulls it in
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14 + t * 14, 24 + t * 6, t * 2, 0, Math.PI * 2);
        ctx.stroke();
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * 0.8, false, 1 - t * 0.45);
        break;
      }
      case 'death-soul-breaker': {
        // God-ship ascends with blazing triple-color soul aura
        const pulse = 1 + Math.sin(t * Math.PI * 4) * 0.14;
        ctx.save();
        ctx.scale(pulse, pulse);
        drawDeathMatrix(ctx, matrix, pal, 0, -t * 12, px, 0, Math.floor(t * 16) % 2 === 0);
        ctx.restore();
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -t * 12, 20 + t * 16, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'death-vortex-disc':
      case 'death-chrono-warp': {
        ctx.save();
        const sc = 1 + t * 0.18;
        ctx.scale(sc, sc);
        drawDeathMatrix(ctx, matrix, pal, 0, 0, px, t * Math.PI * 2.5, t > 0.72);
        ctx.restore();
        break;
      }
      case 'death-katana-slash':
      case 'death-aegis-shatter':
      case 'death-prism-flare':
      case 'death-void-pulse':
      case 'death-solar-nova': {
        drawDeathMatrix(ctx, matrix, pal, Math.sin(t * 36) * 2.5, 0, px, (fx.style === 'death-katana-slash' ? 1 : -1) * t * 0.35, Math.floor(t * 12) % 2 === 0, 1 - t * 0.25);
        break;
      }
    }
  }

  // =========================================================================
  // STAGE 2: UNIQUE EXPLOSION / SIGIL / BURST CHOREOGRAPHY (0.20..1.0)
  // =========================================================================
  if (progress >= 0.20) {
    const bt = Math.min(1, (progress - 0.20) / 0.80);
    const fade = Math.max(0, 1 - bt);

    // Base expanding rings (square/octagonal/circular depending on style)
    const isSquareRing = fx.style === 'death-invader-78' || fx.style === 'death-cyberpunk' || fx.style === 'death-omega';
    for (let ring = 0; ring < fx.ringCount; ring++) {
      const rt = Math.max(0, Math.min(1, bt * 1.35 - ring * 0.22));
      if (rt <= 0 || rt >= 1) continue;
      ctx.globalAlpha = (1 - rt) * 0.9;
      ctx.strokeStyle = ring === 0 ? c1 : ring === 1 ? c2 : c3;
      ctx.lineWidth = Math.max(1.5, 4 * (1 - rt));
      const rad = rt * (52 + ring * 18);
      if (isSquareRing) {
        ctx.strokeRect(Math.round(-rad), Math.round(-rad), Math.round(rad * 2), Math.round(rad * 2));
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Specialized Center & Radial Signature Effects for each skin
    ctx.globalAlpha = fade;
    switch (fx.style) {
      case 'death-invader-78': {
        const arm = 12 + bt * 58;
        ctx.fillStyle = Math.floor(bt * 12) % 2 === 0 ? c2 : c1;
        ctx.fillRect(Math.round(-arm), -2, Math.round(arm * 2), 4);
        ctx.fillRect(-2, Math.round(-arm), 4, Math.round(arm * 2));
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-4, -4, 8, 8);
        break;
      }
      case 'death-vanguard':
      case 'death-astral':
      case 'death-celestial': {
        const beamW = Math.max(2, (1 - bt) * 26);
        ctx.fillStyle = c1;
        ctx.fillRect(-beamW / 2, -130, beamW, 260);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-beamW / 4, -130, beamW / 2, 260);
        if (fx.style === 'death-astral') {
          // Constellation lines connecting outer stars
          ctx.strokeStyle = c1;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + bt * 0.5;
            const r = bt * 62;
            if (k === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          ctx.closePath();
          ctx.stroke();
        } else if (fx.style === 'death-celestial') {
          ctx.strokeStyle = c3;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            const ang = (k / 3) * Math.PI * 2 + bt * 4;
            const r = bt * 68;
            if (k === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          ctx.closePath();
          ctx.stroke();
        }
        break;
      }
      case 'death-crimson': {
        // 3 staggered secondary cluster explosions
        for (let b = 0; b < 3; b++) {
          const ang = b * 2.1 + 0.4;
          const dist = 18 + b * 10;
          const r = Math.max(0, (bt - b * 0.12) * 34);
          if (r > 0) {
            ctx.fillStyle = b % 2 === 0 ? c1 : c2;
            ctx.fillRect(Math.round(Math.cos(ang) * dist - r * 0.35), Math.round(Math.sin(ang) * dist - r * 0.35), Math.round(r * 0.7), Math.round(r * 0.7));
          }
        }
        break;
      }
      case 'death-emerald':
      case 'death-venom': {
        // Caustic spore/acid droplets drifting down with gravity
        for (let d = 0; d < 10; d++) {
          const ang = (d / 10) * Math.PI * 2;
          const dx = Math.cos(ang) * bt * 48;
          const dy = Math.sin(ang) * bt * 32 + bt * bt * 44;
          ctx.fillStyle = d % 2 === 0 ? c1 : c2;
          ctx.fillRect(Math.round(dx - 2), Math.round(dy - 2), 4, 7);
        }
        break;
      }
      case 'death-solar':
      case 'death-supernova': {
        // 8 spinning sunburst rays
        const rays = fx.style === 'death-supernova' ? 12 : 8;
        for (let i = 0; i < rays; i++) {
          const ang = (i / rays) * Math.PI * 2 + bt * 1.8;
          const len = (1 - bt * 0.3) * (30 + bt * 55);
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.lineWidth = Math.max(1.5, (1 - bt) * 5);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
          ctx.stroke();
        }
        break;
      }
      case 'death-trident': {
        // Three forward Hydro Lances shooting upward/diagonally
        for (const side of [-1, 0, 1]) {
          const lx = side * bt * 38;
          const ly = -bt * 72 + Math.abs(side) * 14;
          ctx.fillStyle = side === 0 ? '#FFFFFF' : c1;
          ctx.fillRect(Math.round(lx - 2), Math.round(ly - 10), 4, 20);
        }
        break;
      }
      case 'death-red-baron': {
        // Plume of dark smoke & twin iron cross sparks
        for (let p = 0; p < 5; p++) {
          const py = p * 10 - bt * 24;
          ctx.fillStyle = p % 2 === 0 ? '#475569' : c1;
          ctx.beginPath();
          ctx.arc(Math.sin(p + bt * 5) * 8, py, 6 + bt * 10, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'death-amethyst':
      case 'death-frostbite': {
        // 6-point crystal snowflake / gem star spears
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + (fx.style === 'death-amethyst' ? bt * 2 : 0);
          const r = 12 + bt * 58;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          ctx.stroke();
        }
        break;
      }
      case 'death-vic-viper': {
        // Horizontal Gradius Option laser blast
        const wBeam = 20 + bt * 120;
        ctx.fillStyle = c1;
        ctx.fillRect(Math.round(-wBeam), -3, Math.round(wBeam * 2), 6);
        ctx.fillStyle = c2;
        ctx.fillRect(Math.round(-wBeam * 0.7), -1, Math.round(wBeam * 1.4), 2);
        break;
      }
      case 'death-nighthawk':
      case 'death-x-striker': {
        // 4 razor diamond darts shooting at X diagonals
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const dist = bt * 68;
          ctx.fillStyle = c1;
          ctx.fillRect(Math.round(dx * dist - 4), Math.round(dy * dist - 4), 8, 8);
        }
        break;
      }
      case 'death-phantom':
      case 'death-cyberpunk':
      case 'death-hyperion': {
        // Horizontal glitch data bars flashing outward
        for (let g = 0; g < 8; g++) {
          const gy = -36 + g * 10;
          const gx = ((g % 2 === 0 ? 1 : -1) * bt * 54);
          ctx.fillStyle = g % 3 === 0 ? c1 : g % 3 === 1 ? c2 : c3;
          ctx.fillRect(Math.round(gx - 12), gy, 24, 3);
        }
        break;
      }
      case 'death-goldwing': {
        // Shower of vertical gold coin streaks
        for (let g = 0; g < 10; g++) {
          const gx = (g - 4.5) * 11;
          const gy = -20 + bt * 65 + (g % 3) * 8;
          ctx.fillStyle = g % 2 === 0 ? c1 : '#FFFFFF';
          ctx.fillRect(Math.round(gx), Math.round(gy), 4, 8);
        }
        break;
      }
      case 'death-blood-moon': {
        // Giant spinning blood crescent moon blades
        ctx.strokeStyle = c1;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, bt * 62, bt * 3, bt * 3 + Math.PI * 1.3);
        ctx.stroke();
        break;
      }
      case 'death-area-51': {
        // Glowing green plasma orbs orbiting outward
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 + bt * 5;
          const r = bt * 58;
          ctx.fillStyle = c1;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r, 5 * (1 - bt * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'death-inferno': {
        // Volcano geyser eruption upward
        for (let k = 0; k < 12; k++) {
          const vx = (k - 5.5) * 9;
          const vy = -bt * 85 + bt * bt * 65 + (k % 3) * 8;
          ctx.fillStyle = k % 2 === 0 ? c1 : c2;
          ctx.fillRect(Math.round(vx - 3), Math.round(vy), 6, 6);
        }
        break;
      }
      case 'death-ronin': {
        // Blinding white katana cross-slash + crimson mist
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3 * fade;
        ctx.beginPath();
        ctx.moveTo(-bt * 75, -bt * 75);
        ctx.lineTo(bt * 75, bt * 75);
        ctx.moveTo(bt * 75, -bt * 45);
        ctx.lineTo(-bt * 75, bt * 45);
        ctx.stroke();
        break;
      }
      case 'death-phoenix': {
        // Fiery Phoenix Wings silhouette flaring outward & upward
        for (const side of [-1, 1]) {
          ctx.fillStyle = c1;
          ctx.beginPath();
          ctx.moveTo(0, 10);
          ctx.lineTo(side * (24 + bt * 58), -20 - bt * 24);
          ctx.lineTo(side * (12 + bt * 34), 16);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'death-voidwalker':
      case 'death-blackhole': {
        // Swirling dark event horizon core + bright ring
        ctx.fillStyle = '#040208';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(4, (1 - bt) * 32), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3;
        ctx.stroke();
        break;
      }
      case 'death-arc-volt': {
        // Jagged branching lightning forks in 6 directions
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const midR = bt * 34;
          const endR = bt * 68;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang + 0.18) * midR, Math.sin(ang + 0.18) * midR);
          ctx.lineTo(Math.cos(ang - 0.12) * endR, Math.sin(ang - 0.12) * endR);
          ctx.stroke();
        }
        break;
      }
      case 'death-valkyrie': {
        // Descending golden & cyan angel feathers
        for (let f = 0; f < 8; f++) {
          const ang = (f / 8) * Math.PI * 2;
          const fxPos = Math.cos(ang) * bt * 52 + Math.sin(bt * 8 + f) * 6;
          const fyPos = Math.sin(ang) * bt * 34 + bt * 26;
          ctx.fillStyle = f % 2 === 0 ? c1 : c2;
          ctx.fillRect(Math.round(fxPos - 4), Math.round(fyPos - 1), 8, 3);
        }
        break;
      }
      case 'death-omega': {
        // Huge octagonal warning containment burst
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3.5 * fade;
        const rad = bt * 72;
        const cut = rad * 0.35;
        ctx.beginPath();
        ctx.moveTo(-rad + cut, -rad);
        ctx.lineTo(rad - cut, -rad);
        ctx.lineTo(rad, -rad + cut);
        ctx.lineTo(rad, rad - cut);
        ctx.lineTo(rad - cut, rad);
        ctx.lineTo(-rad + cut, rad);
        ctx.lineTo(-rad, rad - cut);
        ctx.lineTo(-rad, -rad + cut);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'death-eclipse': {
        // Blazing golden solar ring around dark eclipse core
        ctx.fillStyle = '#06040A';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 5 * fade;
        ctx.stroke();
        break;
      }
      case 'death-nebula': {
        // Twin cosmic spiral arms
        for (let arm = 0; arm < 2; arm++) {
          for (let d = 0; d < 10; d++) {
            const ang = arm * Math.PI + d * 0.45 + bt * 5;
            const r = d * 6.5 * (0.4 + bt);
            ctx.fillStyle = d % 2 === 0 ? c1 : c2;
            ctx.fillRect(Math.round(Math.cos(ang) * r - 2), Math.round(Math.sin(ang) * r - 2), 4, 4);
          }
        }
        break;
      }
      case 'death-chronos': {
        // 12 radial clock ticks exploding outward while hands spin
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        for (let h = 0; h < 12; h++) {
          const ang = (h / 12) * Math.PI * 2;
          const r1 = 22 + bt * 38;
          const r2 = r1 + 10;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
        break;
      }
      case 'death-seraphim': {
        // 5 vertical radiant light pillars rising up
        for (let p = -2; p <= 2; p++) {
          const pw = p === 0 ? 10 : 5;
          const ph = (1 - bt) * 110;
          ctx.fillStyle = p === 0 ? '#FFFFFF' : c1;
          ctx.fillRect(p * 14 - pw / 2, -ph, pw, ph * 1.4);
        }
        break;
      }
      case 'death-star-god': {
        // Concentric divine cross flare + diamond star points
        const flare = bt * 78;
        ctx.fillStyle = c1;
        ctx.fillRect(-flare, -2, flare * 2, 4);
        ctx.fillRect(-2, -flare, 4, flare * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-5, -5, 10, 10);
        break;
      }
      case 'death-soul-guard': {
        // Hex shield plates flying outward
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          const r = 18 + bt * 52;
          ctx.strokeStyle = k % 2 === 0 ? c1 : c2;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(Math.round(Math.cos(ang) * r - 5), Math.round(Math.sin(ang) * r - 5), 10, 10);
        }
        break;
      }
      case 'death-nyan-cat': {
        // Spinning 6-stripe rainbow pinwheel
        RAINBOW_FLAME_COLORS.forEach((col, i) => {
          const ang = (i / RAINBOW_FLAME_COLORS.length) * Math.PI * 2 + bt * 4.5;
          const dist = bt * 68;
          ctx.fillStyle = col;
          ctx.fillRect(Math.round(Math.cos(ang) * dist - 4), Math.round(Math.sin(ang) * dist - 4), 8, 8);
        });
        break;
      }
      case 'death-kraken': {
        // 8 curling bio-luminescent tentacles whipping outward
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + bt * 1.6;
          const len = bt * 70;
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.lineWidth = Math.max(1.5, 4 * fade);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(
            Math.cos(ang + 0.45) * len * 0.55,
            Math.sin(ang + 0.45) * len * 0.55,
            Math.cos(ang) * len,
            Math.sin(ang) * len
          );
          ctx.stroke();
        }
        break;
      }
      case 'death-sunbreaker': {
        // Giant solar cross-flare + molten anvil shockwave
        const fl = bt * 84;
        ctx.fillStyle = c1;
        ctx.fillRect(-fl, -3, fl * 2, 6);
        ctx.fillStyle = c2;
        ctx.fillRect(-3, -fl * 0.7, 6, fl * 1.4);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, (1 - bt) * 18), 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'death-shiver': {
        // 8 sharp crystal ice spears radiating symmetrically
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5 * fade;
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const r1 = bt * 18;
          const r2 = bt * 76;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
        break;
      }
      case 'death-basilisk': {
        // Double toxic helix spiraling outward
        for (let s = 0; s < 14; s++) {
          const ang = s * 0.55 + bt * 6;
          const r = bt * (16 + s * 4.2);
          ctx.fillStyle = s % 2 === 0 ? c1 : c2;
          ctx.fillRect(Math.round(Math.cos(ang) * r - 3), Math.round(Math.sin(ang) * r - 3), 6, 6);
        }
        break;
      }
      case 'death-spectre': {
        // Concentric ghostly diamond waves fading out
        for (let d = 0; d < 3; d++) {
          const r = bt * (34 + d * 20);
          ctx.strokeStyle = d % 2 === 0 ? c1 : c2;
          ctx.lineWidth = 2 * fade;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r, 0);
          ctx.closePath();
          ctx.stroke();
        }
        break;
      }
      case 'death-meteor': {
        // 6 blazing diagonal meteor boulders streaking downward-right
        for (let m = 0; m < 6; m++) {
          const off = (m - 2.5) * 14;
          const mx = off + bt * 58;
          const my = -34 + m * 6 + bt * 66;
          ctx.fillStyle = m % 2 === 0 ? c1 : c2;
          ctx.fillRect(Math.round(mx - 4), Math.round(my - 4), 8, 8);
          ctx.strokeStyle = c2;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx - 14, my - 16);
          ctx.stroke();
        }
        break;
      }
      case 'death-prismatic': {
        // 3-color RGB prism laser fan shooting upward & outward
        const cols = [c1, c2, c3];
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2 + bt * 2.2;
          ctx.strokeStyle = cols[p % 3];
          ctx.lineWidth = 3.5 * fade;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * bt * 78, Math.sin(ang) * bt * 78);
          ctx.stroke();
        }
        break;
      }
      case 'death-obsidian': {
        // Jagged black glass monolith triangles flying outward with crimson outline
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          const r = 14 + bt * 54;
          const ox = Math.cos(ang) * r;
          const oy = Math.sin(ang) * r;
          ctx.fillStyle = '#0B0D14';
          ctx.strokeStyle = k % 2 === 0 ? c1 : c2;
          ctx.lineWidth = 2;
          ctx.fillRect(Math.round(ox - 5), Math.round(oy - 5), 10, 10);
          ctx.strokeRect(Math.round(ox - 5), Math.round(oy - 5), 10, 10);
        }
        break;
      }
      case 'death-zenith': {
        // Royal expanding 8-point crown star sigil
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5 * fade;
        for (let k = 0; k < 2; k++) {
          const r = bt * (48 + k * 20);
          ctx.save();
          ctx.rotate(k * (Math.PI / 4) + bt * 1.5);
          ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
          ctx.restore();
        }
        break;
      }
      case 'death-r9-arrow': {
        // Piercing horizontal Force Wave sweeps across while Force Pod shoots up
        const waveW = 24 + bt * 110;
        ctx.fillStyle = c1;
        ctx.fillRect(Math.round(-waveW), -2, Math.round(waveW * 2), 4);
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.arc(0, -18 - bt * 68, 6 * fade + 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'death-samus-gunship': {
        // Huge expanding Morph Power Bomb dual-sphere wave
        ctx.fillStyle = c1;
        ctx.globalAlpha = fade * 0.35;
        ctx.beginPath();
        ctx.arc(0, 0, bt * 76, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = fade;
        ctx.strokeStyle = c2;
        ctx.lineWidth = 3 * fade;
        ctx.stroke();
        break;
      }
      case 'death-pac-chomp': {
        // 4 pixel arcade ghost bursts scattering to 4 corners
        const ghostCols = ['#FF4081', '#29B6F6', '#FFAB40', '#FF5252'];
        for (let g = 0; g < 4; g++) {
          const ang = (g / 4) * Math.PI * 2 + Math.PI * 0.25;
          const r = 14 + bt * 62;
          ctx.fillStyle = ghostCols[g];
          ctx.fillRect(Math.round(Math.cos(ang) * r - 4), Math.round(Math.sin(ang) * r - 4), 8, 8);
        }
        break;
      }
      case 'death-blue-bomber': {
        // Iconic 8-way Mega Man defeat energy spheres!
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const r = bt * 74;
          const bx = Math.cos(ang) * r;
          const by = Math.sin(ang) * r;
          ctx.fillStyle = i % 2 === 0 ? c1 : c2;
          ctx.beginPath();
          ctx.arc(bx, by, 5 * fade + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(bx, by, 2 * fade + 1, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'death-epoch-jet': {
        // Expanding Time Gate clockwork rings & emerald rays
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.5 * fade;
        for (let h = 0; h < 8; h++) {
          const ang = (h / 8) * Math.PI * 2 + bt * 1.4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (14 + bt * 18), Math.sin(ang) * (14 + bt * 18));
          ctx.lineTo(Math.cos(ang) * (24 + bt * 56), Math.sin(ang) * (24 + bt * 56));
          ctx.stroke();
        }
        break;
      }
      case 'death-soul-breaker': {
        // Full cross annihilation pillars + sacred diamond core
        const span = bt * 96;
        ctx.fillStyle = c1;
        ctx.fillRect(-span, -3, span * 2, 6);
        ctx.fillStyle = c2;
        ctx.fillRect(-3, -span, 6, span * 2);
        ctx.strokeStyle = c3;
        ctx.lineWidth = 3 * fade;
        ctx.strokeRect(Math.round(-bt * 46), Math.round(-bt * 46), Math.round(bt * 92), Math.round(bt * 92));
        break;
      }
      case 'death-vortex-disc':
      case 'death-chrono-warp': {
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + bt * 5;
          const r = bt * 68;
          ctx.fillStyle = k % 2 === 0 ? c1 : c2;
          ctx.fillRect(Math.round(Math.cos(ang) * r - 3), Math.round(Math.sin(ang) * r - 3), 6, 6);
        }
        break;
      }
      case 'death-katana-slash': {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3 * fade;
        ctx.beginPath();
        ctx.moveTo(-bt * 78, -bt * 54);
        ctx.lineTo(bt * 78, bt * 54);
        ctx.moveTo(bt * 78, -bt * 54);
        ctx.lineTo(-bt * 78, bt * 54);
        ctx.stroke();
        break;
      }
      case 'death-aegis-shatter':
      case 'death-prism-flare':
      case 'death-void-pulse':
      case 'death-solar-nova': {
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2 + bt * 2;
          ctx.strokeStyle = p % 3 === 0 ? c1 : p % 3 === 1 ? c2 : c3;
          ctx.lineWidth = 3 * fade;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * bt * 74, Math.sin(ang) * bt * 74);
          ctx.stroke();
        }
        break;
      }
      default:
        break;
    }

    // Crisp pixel hull fragments shared across styles with custom tints
    ctx.globalAlpha = fade;
    for (let s = 0; s < fx.shards; s++) {
      const seed = (s + 1) * 1.6180339;
      const angle = (s / fx.shards) * Math.PI * 2 + Math.sin(seed * 7) * 0.25;
      const speed = 42 + ((s * 29) % 52);
      const dist = bt * speed * 1.15;
      const sx = Math.cos(angle) * dist;
      const sy = Math.sin(angle) * dist;

      if (fx.style === 'death-nyan-cat') {
        ctx.fillStyle = RAINBOW_FLAME_COLORS[s % RAINBOW_FLAME_COLORS.length];
      } else {
        ctx.fillStyle = s % 3 === 0 ? c1 : s % 3 === 1 ? c2 : c3;
      }

      const sz = fx.style === 'death-invader-78' ? 5 : 4;
      ctx.fillRect(Math.round(sx - sz * 0.5), Math.round(sy - sz * 0.5), sz, sz);
    }

    if (fx.banner && bt < 0.85) {
      ctx.globalAlpha = Math.min(1, (1 - bt) * 1.4);
      ctx.font = 'bold 12px "DotGothic16", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.fillText(fx.banner, 1, -35);
      ctx.fillStyle = c2 === '#FFFFFF' ? c1 : '#FACC15';
      ctx.fillText(fx.banner, 0, -36);
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}
