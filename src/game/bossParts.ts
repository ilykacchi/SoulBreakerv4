import type { BossSpec } from './enemyCatalog';

export type BossPartShape =
  | 'mandible-claw'
  | 'halo-wing'
  | 'cryo-spire'
  | 'chrono-gear'
  | 'siege-pauldron'
  | 'hydra-fang'
  | 'scythe-horn'
  | 'tesla-coil'
  | 'chitin-pod'
  | 'prism-wing'
  | 'bastion-bulwark'
  | 'magma-vent'
  | 'firewall-blade'
  | 'jet-canard'
  | 'gravity-fin'
  | 'eclipse-crescent'
  | 'obelisk-pylon'
  | 'anvil-cannon'
  | 'kraken-pod'
  | 'reactor-bay'
  | 'spider-leg'
  | 'magnet-prong'
  | 'phoenix-plume'
  | 'warden-turret'
  | 'crystal-chord'
  | 'wormhole-horn'
  | 'genesis-fin';

export type BossPartBulletKind = 'standard' | 'ricochet' | 'homing' | 'boomerang';

export interface BossPartBlueprint {
  id: string;
  label: string;
  shape: BossPartShape;
  /** Flush attachment offset relative to boss center (seated right onto the boss sprite!) */
  offsetX: number;
  offsetY: number;
  /** Inner seam anchor inside the boss hull so there is zero floating gap */
  mountX: number;
  mountY: number;
  /** Hitbox radius for direct aiming at this integrated part */
  hitRadius: number;
  /** Boss HP ratio (0..1) at which this part automatically fractures off if not already broken */
  breakAtHpRatio: number;
  /** Relative local armor durability before breaking early from direct hits */
  armorScale: number;
  /** Visual scale multiplier for the integrated part */
  scale: number;
  /** Weapon signature when this integrated part fires */
  weapon: {
    fireCd: number;
    bulletSpeed: number;
    spreadCount: number;
    spreadArc: number;
    bulletKind: BossPartBulletKind;
    bulletSize: number;
    bulletLength: number;
    leadFactor: number;
    colorOverride?: string;
  };
}

interface BossPartSeed {
  pairLabel: [string, string];
  upperPairLabel?: [string, string];
  centerLabel?: string;
  shape: BossPartShape;
  upperShape?: BossPartShape;
  centerShape?: BossPartShape;
  /** Primary pair horizontal/vertical offsets flush with boss silhouette */
  x1: number;
  y1: number;
  mx1: number;
  my1: number;
  /** Optional upper/secondary pair offsets */
  x2?: number;
  y2?: number;
  mx2?: number;
  my2?: number;
  /** Optional 3rd center/tail part */
  hasCenter?: boolean;
  cx?: number;
  cy?: number;
  cmx?: number;
  cmy?: number;
  scale?: number;
  weapon1: BossPartBlueprint['weapon'];
  weapon2?: BossPartBlueprint['weapon'];
}

const BOSS_PART_TABLE: Record<string, BossPartSeed> = {
  B01_LEVIATHAN: {
    pairLabel: ['PORT ABYSSAL MANDIBLE', 'STARBOARD ABYSSAL MANDIBLE'],
    upperPairLabel: ['PORT VORTEX THRUSTER', 'STARBOARD VORTEX THRUSTER'],
    shape: 'mandible-claw',
    upperShape: 'gravity-fin',
    x1: 23,
    y1: 11,
    mx1: 12,
    my1: 6,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -8,
    scale: 1.05,
    weapon1: { fireCd: 1.95, bulletSpeed: 225, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 12, leadFactor: 0.55 },
    weapon2: { fireCd: 2.3, bulletSpeed: 195, spreadCount: 1, spreadArc: 0, bulletKind: 'homing', bulletSize: 7, bulletLength: 8, leadFactor: 0.45 },
  },
  B02_SERAPH: {
    pairLabel: ['LEFT CORONA WING', 'RIGHT CORONA WING'],
    upperPairLabel: ['LEFT HALO PINION', 'RIGHT HALO PINION'],
    shape: 'halo-wing',
    upperShape: 'phoenix-plume',
    x1: 25,
    y1: 4,
    mx1: 13,
    my1: 2,
    x2: 20,
    y2: -14,
    mx2: 10,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.85, bulletSpeed: 220, spreadCount: 3, spreadArc: 0.22, bulletKind: 'standard', bulletSize: 6, bulletLength: 10, leadFactor: 0.5 },
    weapon2: { fireCd: 2.25, bulletSpeed: 240, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 5, bulletLength: 13, leadFactor: 0.6 },
  },
  B03_MONARCH: {
    pairLabel: ['LEFT GLACIAL SPIRE', 'RIGHT GLACIAL SPIRE'],
    upperPairLabel: ['LEFT FROST CROWN', 'RIGHT FROST CROWN'],
    shape: 'cryo-spire',
    upperShape: 'crystal-chord',
    x1: 24,
    y1: 8,
    mx1: 13,
    my1: 4,
    x2: 19,
    y2: -14,
    mx2: 10,
    my2: -9,
    scale: 1.05,
    weapon1: { fireCd: 2.05, bulletSpeed: 200, spreadCount: 3, spreadArc: 0.24, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 8, leadFactor: 0.48 },
    weapon2: { fireCd: 2.2, bulletSpeed: 245, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 14, leadFactor: 0.65 },
  },
  B04_CHRONO: {
    pairLabel: ['LEFT PENDULUM ESCAPEMENT', 'RIGHT PENDULUM ESCAPEMENT'],
    upperPairLabel: ['LEFT CHRONO DIAL', 'RIGHT CHRONO DIAL'],
    shape: 'chrono-gear',
    upperShape: 'wormhole-horn',
    x1: 23,
    y1: 7,
    mx1: 12,
    my1: 4,
    x2: 19,
    y2: -13,
    mx2: 10,
    my2: -8,
    scale: 1.02,
    weapon1: { fireCd: 1.9, bulletSpeed: 265, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 15, leadFactor: 0.72 },
    weapon2: { fireCd: 2.35, bulletSpeed: 205, spreadCount: 2, spreadArc: 0.2, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 9, leadFactor: 0.52 },
  },
  B05_JUGGERNAUT: {
    pairLabel: ['PORT SIEGE SPONSON', 'STARBOARD SIEGE SPONSON'],
    upperPairLabel: ['PORT MORTAR CASEMATE', 'STARBOARD MORTAR CASEMATE'],
    shape: 'siege-pauldron',
    upperShape: 'anvil-cannon',
    x1: 25,
    y1: 8,
    mx1: 14,
    my1: 4,
    x2: 22,
    y2: -12,
    mx2: 12,
    my2: -7,
    scale: 1.12,
    weapon1: { fireCd: 1.95, bulletSpeed: 260, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 14, leadFactor: 0.62 },
    weapon2: { fireCd: 2.25, bulletSpeed: 195, spreadCount: 3, spreadArc: 0.24, bulletKind: 'standard', bulletSize: 7, bulletLength: 9, leadFactor: 0.5 },
  },
  B06_HYDRA: {
    pairLabel: ['LEFT VENOM FANG-HEAD', 'RIGHT VENOM FANG-HEAD'],
    centerLabel: 'DORSAL ACID CREST',
    shape: 'hydra-fang',
    centerShape: 'chitin-pod',
    x1: 25,
    y1: 12,
    mx1: 14,
    my1: 6,
    hasCenter: true,
    cx: 0,
    cy: -19,
    cmx: 0,
    cmy: -10,
    scale: 1.08,
    weapon1: { fireCd: 1.75, bulletSpeed: 215, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 6, bulletLength: 11, leadFactor: 0.55 },
  },
  B07_REAPER: {
    pairLabel: ['LEFT SCYTHE PAWL', 'RIGHT SCYTHE PAWL'],
    upperPairLabel: ['LEFT SHROUD CREST', 'RIGHT SHROUD CREST'],
    shape: 'scythe-horn',
    upperShape: 'mandible-claw',
    x1: 24,
    y1: 10,
    mx1: 13,
    my1: 5,
    x2: 20,
    y2: -14,
    mx2: 10,
    my2: -8,
    scale: 1.08,
    weapon1: { fireCd: 1.85, bulletSpeed: 220, spreadCount: 2, spreadArc: 0.28, bulletKind: 'boomerang', bulletSize: 7, bulletLength: 9, leadFactor: 0.56 },
    weapon2: { fireCd: 2.1, bulletSpeed: 255, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 5, bulletLength: 14, leadFactor: 0.7 },
  },
  B08_TESLA: {
    pairLabel: ['LEFT DYNAMO COIL', 'RIGHT DYNAMO COIL'],
    upperPairLabel: ['LEFT CAPACITOR SPIRE', 'RIGHT CAPACITOR SPIRE'],
    shape: 'tesla-coil',
    upperShape: 'magnet-prong',
    x1: 24,
    y1: 6,
    mx1: 13,
    my1: 3,
    x2: 20,
    y2: -15,
    mx2: 10,
    my2: -9,
    scale: 1.08,
    weapon1: { fireCd: 1.75, bulletSpeed: 265, spreadCount: 2, spreadArc: 0.16, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 12, leadFactor: 0.64 },
    weapon2: { fireCd: 2.15, bulletSpeed: 280, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 5, bulletLength: 15, leadFactor: 0.72 },
  },
  B09_MATRIARCH: {
    pairLabel: ['LEFT CHITIN OVIPOSITOR', 'RIGHT CHITIN OVIPOSITOR'],
    upperPairLabel: ['LEFT BROOD MANDIBLE', 'RIGHT BROOD MANDIBLE'],
    shape: 'chitin-pod',
    upperShape: 'spider-leg',
    x1: 25,
    y1: 9,
    mx1: 14,
    my1: 4,
    x2: 21,
    y2: -12,
    mx2: 11,
    my2: -7,
    scale: 1.08,
    weapon1: { fireCd: 2.05, bulletSpeed: 185, spreadCount: 2, spreadArc: 0.22, bulletKind: 'homing', bulletSize: 7, bulletLength: 8, leadFactor: 0.48 },
    weapon2: { fireCd: 1.95, bulletSpeed: 215, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 6, bulletLength: 10, leadFactor: 0.56 },
  },
  B10_PRISM: {
    pairLabel: ['LEFT REFRACTION WING', 'RIGHT REFRACTION WING'],
    upperPairLabel: ['LEFT SPECTRUM FACET', 'RIGHT SPECTRUM FACET'],
    shape: 'prism-wing',
    upperShape: 'crystal-chord',
    x1: 25,
    y1: 5,
    mx1: 13,
    my1: 2,
    x2: 19,
    y2: -14,
    mx2: 10,
    my2: -8,
    scale: 1.06,
    weapon1: { fireCd: 1.9, bulletSpeed: 220, spreadCount: 3, spreadArc: 0.24, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.52 },
    weapon2: { fireCd: 2.1, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.15, bulletKind: 'standard', bulletSize: 6, bulletLength: 12, leadFactor: 0.62 },
  },
  B11_COLOSSUS: {
    pairLabel: ['LEFT BASTION PAULDRON', 'RIGHT BASTION PAULDRON'],
    upperPairLabel: ['LEFT MONOLITH TURRET', 'RIGHT MONOLITH TURRET'],
    shape: 'bastion-bulwark',
    upperShape: 'siege-pauldron',
    x1: 26,
    y1: 7,
    mx1: 14,
    my1: 3,
    x2: 22,
    y2: -14,
    mx2: 12,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 2.0, bulletSpeed: 275, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 7, bulletLength: 15, leadFactor: 0.72 },
    weapon2: { fireCd: 2.2, bulletSpeed: 210, spreadCount: 3, spreadArc: 0.22, bulletKind: 'standard', bulletSize: 6, bulletLength: 9, leadFactor: 0.54 },
  },
  B12_MAGMA: {
    pairLabel: ['LEFT CALDERA VENT', 'RIGHT CALDERA VENT'],
    upperPairLabel: ['LEFT SLAG CANNON', 'RIGHT SLAG CANNON'],
    shape: 'magma-vent',
    upperShape: 'anvil-cannon',
    x1: 25,
    y1: 9,
    mx1: 14,
    my1: 5,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -7,
    scale: 1.1,
    weapon1: { fireCd: 1.95, bulletSpeed: 205, spreadCount: 3, spreadArc: 0.24, bulletKind: 'standard', bulletSize: 7, bulletLength: 9, leadFactor: 0.5 },
    weapon2: { fireCd: 2.15, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 12, leadFactor: 0.62 },
  },
  B13_BINARY: {
    pairLabel: ['LEFT FIREWALL BLADE', 'RIGHT FIREWALL BLADE'],
    upperPairLabel: ['LEFT KERNEL RELAY', 'RIGHT KERNEL RELAY'],
    shape: 'firewall-blade',
    upperShape: 'warden-turret',
    x1: 24,
    y1: 6,
    mx1: 13,
    my1: 3,
    x2: 20,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.06,
    weapon1: { fireCd: 1.75, bulletSpeed: 255, spreadCount: 2, spreadArc: 0.12, bulletKind: 'standard', bulletSize: 5, bulletLength: 13, leadFactor: 0.65 },
    weapon2: { fireCd: 2.05, bulletSpeed: 235, spreadCount: 2, spreadArc: 0.2, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.55 },
  },
  B14_VALKYRIE: {
    pairLabel: ['LEFT SUPERSONIC CANARD', 'RIGHT SUPERSONIC CANARD'],
    upperPairLabel: ['LEFT AFTERBURNER POD', 'RIGHT AFTERBURNER POD'],
    shape: 'jet-canard',
    upperShape: 'halo-wing',
    x1: 25,
    y1: 8,
    mx1: 13,
    my1: 4,
    x2: 20,
    y2: -12,
    mx2: 10,
    my2: -6,
    scale: 1.08,
    weapon1: { fireCd: 1.65, bulletSpeed: 255, spreadCount: 2, spreadArc: 0.15, bulletKind: 'standard', bulletSize: 5, bulletLength: 14, leadFactor: 0.66 },
    weapon2: { fireCd: 2.0, bulletSpeed: 230, spreadCount: 2, spreadArc: 0.18, bulletKind: 'homing', bulletSize: 6, bulletLength: 10, leadFactor: 0.55 },
  },
  B15_GRAVITON: {
    pairLabel: ['LEFT ACCRETION FIN', 'RIGHT ACCRETION FIN'],
    upperPairLabel: ['LEFT HORIZON STABILIZER', 'RIGHT HORIZON STABILIZER'],
    shape: 'gravity-fin',
    upperShape: 'wormhole-horn',
    x1: 25,
    y1: 6,
    mx1: 13,
    my1: 3,
    x2: 20,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.08,
    weapon1: { fireCd: 1.9, bulletSpeed: 270, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 15, leadFactor: 0.7 },
    weapon2: { fireCd: 2.15, bulletSpeed: 200, spreadCount: 2, spreadArc: 0.24, bulletKind: 'boomerang', bulletSize: 7, bulletLength: 9, leadFactor: 0.5 },
  },
  B16_ECLIPSE: {
    pairLabel: ['LEFT PENUMBRA CRESCENT', 'RIGHT PENUMBRA CRESCENT'],
    upperPairLabel: ['LEFT BLOOD RITUAL HORN', 'RIGHT BLOOD RITUAL HORN'],
    shape: 'eclipse-crescent',
    upperShape: 'scythe-horn',
    x1: 25,
    y1: 7,
    mx1: 13,
    my1: 3,
    x2: 20,
    y2: -14,
    mx2: 10,
    my2: -8,
    scale: 1.08,
    weapon1: { fireCd: 1.8, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.64 },
    weapon2: { fireCd: 2.05, bulletSpeed: 215, spreadCount: 3, spreadArc: 0.24, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 9, leadFactor: 0.5 },
  },
  B17_SPHINX: {
    pairLabel: ['LEFT OBELISK WING-PYLON', 'RIGHT OBELISK WING-PYLON'],
    upperPairLabel: ['LEFT QUANTUM CROWN', 'RIGHT QUANTUM CROWN'],
    shape: 'obelisk-pylon',
    upperShape: 'prism-wing',
    x1: 25,
    y1: 8,
    mx1: 13,
    my1: 4,
    x2: 19,
    y2: -14,
    mx2: 10,
    my2: -8,
    scale: 1.06,
    weapon1: { fireCd: 1.9, bulletSpeed: 225, spreadCount: 3, spreadArc: 0.22, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.58 },
    weapon2: { fireCd: 2.1, bulletSpeed: 260, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 14, leadFactor: 0.7 },
  },
  B18_STARFORGE: {
    pairLabel: ['LEFT FOUNDRY CANNON', 'RIGHT FOUNDRY CANNON'],
    upperPairLabel: ['LEFT ANVIL FURNACE', 'RIGHT ANVIL FURNACE'],
    shape: 'anvil-cannon',
    upperShape: 'magma-vent',
    x1: 25,
    y1: 7,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.85, bulletSpeed: 280, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 15, leadFactor: 0.74 },
    weapon2: { fireCd: 2.1, bulletSpeed: 215, spreadCount: 2, spreadArc: 0.2, bulletKind: 'standard', bulletSize: 7, bulletLength: 10, leadFactor: 0.56 },
  },
  B19_KRAKEN: {
    pairLabel: ['LEFT TENTACLE POD', 'RIGHT TENTACLE POD'],
    upperPairLabel: ['LEFT SIPHON GLAND', 'RIGHT SIPHON GLAND'],
    shape: 'kraken-pod',
    upperShape: 'mandible-claw',
    x1: 26,
    y1: 11,
    mx1: 14,
    my1: 6,
    x2: 22,
    y2: -12,
    mx2: 12,
    my2: -7,
    scale: 1.1,
    weapon1: { fireCd: 1.7, bulletSpeed: 225, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 6, bulletLength: 11, leadFactor: 0.58 },
    weapon2: { fireCd: 2.15, bulletSpeed: 190, spreadCount: 2, spreadArc: 0.24, bulletKind: 'homing', bulletSize: 7, bulletLength: 8, leadFactor: 0.46 },
  },
  B21_ASTRAL_HYDRA: {
    pairLabel: ['LEFT ASTRAL PRISM-HEAD', 'RIGHT ASTRAL PRISM-HEAD'],
    upperPairLabel: ['LEFT MIRROR CREST', 'RIGHT MIRROR CREST'],
    shape: 'hydra-fang',
    upperShape: 'prism-wing',
    x1: 26,
    y1: 9,
    mx1: 14,
    my1: 4,
    x2: 21,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.8, bulletSpeed: 220, spreadCount: 3, spreadArc: 0.22, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.55 },
    weapon2: { fireCd: 2.0, bulletSpeed: 255, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.66 },
  },
  B22_NEMESIS: {
    pairLabel: ['LEFT BIOMECH RAIL-ARM', 'RIGHT BIOMECH RAIL-ARM'],
    upperPairLabel: ['LEFT OVERMIND NODE', 'RIGHT OVERMIND NODE'],
    shape: 'reactor-bay',
    upperShape: 'siege-pauldron',
    x1: 26,
    y1: 6,
    mx1: 14,
    my1: 2,
    x2: 21,
    y2: -15,
    mx2: 11,
    my2: -9,
    scale: 1.12,
    weapon1: { fireCd: 1.75, bulletSpeed: 290, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 16, leadFactor: 0.74 },
    weapon2: { fireCd: 2.05, bulletSpeed: 220, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 6, bulletLength: 11, leadFactor: 0.58 },
  },
  B23_PHARAOH: {
    pairLabel: ['LEFT SOLAR ANKH PYLON', 'RIGHT SOLAR ANKH PYLON'],
    upperPairLabel: ['LEFT SUN-DISK WING', 'RIGHT SUN-DISK WING'],
    shape: 'obelisk-pylon',
    upperShape: 'halo-wing',
    x1: 26,
    y1: 6,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.75, bulletSpeed: 230, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 6, bulletLength: 11, leadFactor: 0.6 },
    weapon2: { fireCd: 2.1, bulletSpeed: 195, spreadCount: 2, spreadArc: 0.22, bulletKind: 'homing', bulletSize: 7, bulletLength: 8, leadFactor: 0.48 },
  },
  B24_ZERO_GOD: {
    pairLabel: ['WHITE-HOLE SINGULARITY FIN', 'BLACK-HOLE SINGULARITY FIN'],
    upperPairLabel: ['PORT PARADOX CROWN', 'STARBOARD PARADOX CROWN'],
    shape: 'genesis-fin',
    upperShape: 'gravity-fin',
    x1: 27,
    y1: 7,
    mx1: 14,
    my1: 3,
    x2: 22,
    y2: -15,
    mx2: 12,
    my2: -9,
    scale: 1.14,
    weapon1: { fireCd: 1.65, bulletSpeed: 285, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 15, leadFactor: 0.74 },
    weapon2: { fireCd: 1.9, bulletSpeed: 220, spreadCount: 3, spreadArc: 0.24, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.58 },
  },
  B25_TEMPEST: {
    pairLabel: ['LEFT CARRIER RAIL-BAY', 'RIGHT CARRIER RAIL-BAY'],
    upperPairLabel: ['LEFT ION STORM FIN', 'RIGHT ION STORM FIN'],
    shape: 'jet-canard',
    upperShape: 'tesla-coil',
    x1: 26,
    y1: 8,
    mx1: 14,
    my1: 4,
    x2: 22,
    y2: -13,
    mx2: 12,
    my2: -7,
    scale: 1.1,
    weapon1: { fireCd: 1.75, bulletSpeed: 280, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 15, leadFactor: 0.72 },
    weapon2: { fireCd: 2.0, bulletSpeed: 235, spreadCount: 2, spreadArc: 0.16, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 11, leadFactor: 0.6 },
  },
  B26_CRYO_WYRM: {
    pairLabel: ['LEFT PERMAFROST JAW', 'RIGHT PERMAFROST JAW'],
    upperPairLabel: ['LEFT GLACIAL DORSAL FIN', 'RIGHT GLACIAL DORSAL FIN'],
    shape: 'cryo-spire',
    upperShape: 'mandible-claw',
    x1: 25,
    y1: 10,
    mx1: 14,
    my1: 5,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.85, bulletSpeed: 210, spreadCount: 3, spreadArc: 0.24, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 9, leadFactor: 0.52 },
    weapon2: { fireCd: 2.05, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.64 },
  },
  B27_CHRONO_REAPER: {
    pairLabel: ['LEFT PARADOX SCYTHE', 'RIGHT PARADOX SCYTHE'],
    upperPairLabel: ['LEFT HOURGLASS COIL', 'RIGHT HOURGLASS COIL'],
    shape: 'scythe-horn',
    upperShape: 'chrono-gear',
    x1: 25,
    y1: 9,
    mx1: 14,
    my1: 4,
    x2: 20,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.75, bulletSpeed: 235, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.64 },
    weapon2: { fireCd: 2.05, bulletSpeed: 210, spreadCount: 2, spreadArc: 0.26, bulletKind: 'boomerang', bulletSize: 7, bulletLength: 9, leadFactor: 0.52 },
  },
  B28_VALKYRIE_II: {
    pairLabel: ['LEFT INTERCEPTOR WINGPOD', 'RIGHT INTERCEPTOR WINGPOD'],
    upperPairLabel: ['LEFT RUNWAY THRUSTER', 'RIGHT RUNWAY THRUSTER'],
    shape: 'jet-canard',
    upperShape: 'firewall-blade',
    x1: 26,
    y1: 7,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -12,
    mx2: 11,
    my2: -6,
    scale: 1.08,
    weapon1: { fireCd: 1.65, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 5, bulletLength: 14, leadFactor: 0.65 },
    weapon2: { fireCd: 1.95, bulletSpeed: 220, spreadCount: 2, spreadArc: 0.18, bulletKind: 'homing', bulletSize: 6, bulletLength: 10, leadFactor: 0.56 },
  },
  B29_HIVE_MOTHER: {
    pairLabel: ['LEFT CHITIN CARAPACE', 'RIGHT CHITIN CARAPACE'],
    upperPairLabel: ['LEFT SPORE GLAND', 'RIGHT SPORE GLAND'],
    shape: 'chitin-pod',
    upperShape: 'hydra-fang',
    x1: 26,
    y1: 8,
    mx1: 15,
    my1: 4,
    x2: 22,
    y2: -13,
    mx2: 12,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 1.85, bulletSpeed: 195, spreadCount: 3, spreadArc: 0.24, bulletKind: 'homing', bulletSize: 6, bulletLength: 8, leadFactor: 0.5 },
    weapon2: { fireCd: 2.0, bulletSpeed: 225, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 6, bulletLength: 11, leadFactor: 0.6 },
  },
  B30_QUANTUM_MIRAGE: {
    pairLabel: ['LEFT HOLO-EMITTER', 'RIGHT HOLO-EMITTER'],
    upperPairLabel: ['LEFT MIRAGE PRISM', 'RIGHT MIRAGE PRISM'],
    shape: 'prism-wing',
    upperShape: 'firewall-blade',
    x1: 25,
    y1: 6,
    mx1: 13,
    my1: 3,
    x2: 20,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.08,
    weapon1: { fireCd: 1.75, bulletSpeed: 235, spreadCount: 2, spreadArc: 0.16, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 12, leadFactor: 0.62 },
    weapon2: { fireCd: 2.05, bulletSpeed: 255, spreadCount: 2, spreadArc: 0.12, bulletKind: 'standard', bulletSize: 5, bulletLength: 13, leadFactor: 0.68 },
  },
  B31_DREAD_ENGINE: {
    pairLabel: ['PORT CITADEL CASEMATE', 'STARBOARD CITADEL CASEMATE'],
    upperPairLabel: ['PORT BULWARK BATTERY', 'STARBOARD BULWARK BATTERY'],
    shape: 'bastion-bulwark',
    upperShape: 'anvil-cannon',
    x1: 27,
    y1: 8,
    mx1: 15,
    my1: 4,
    x2: 23,
    y2: -14,
    mx2: 13,
    my2: -8,
    scale: 1.15,
    weapon1: { fireCd: 1.75, bulletSpeed: 285, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 7, bulletLength: 16, leadFactor: 0.74 },
    weapon2: { fireCd: 2.05, bulletSpeed: 215, spreadCount: 3, spreadArc: 0.24, bulletKind: 'standard', bulletSize: 6, bulletLength: 10, leadFactor: 0.56 },
  },
  B32_COMET_WYRM: {
    pairLabel: ['LEFT COMET WAKE-FIN', 'RIGHT COMET WAKE-FIN'],
    upperPairLabel: ['LEFT METEOR MANDIBLE', 'RIGHT METEOR MANDIBLE'],
    shape: 'phoenix-plume',
    upperShape: 'hydra-fang',
    x1: 25,
    y1: 8,
    mx1: 14,
    my1: 4,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -7,
    scale: 1.1,
    weapon1: { fireCd: 1.7, bulletSpeed: 240, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 6, bulletLength: 12, leadFactor: 0.64 },
    weapon2: { fireCd: 2.0, bulletSpeed: 205, spreadCount: 2, spreadArc: 0.22, bulletKind: 'boomerang', bulletSize: 7, bulletLength: 9, leadFactor: 0.5 },
  },
  B33_GRAVITY_SOVEREIGN: {
    pairLabel: ['LEFT PULSAR GYRO-POD', 'RIGHT PULSAR GYRO-POD'],
    upperPairLabel: ['LEFT GRAVITY WELL-ARM', 'RIGHT GRAVITY WELL-ARM'],
    shape: 'gravity-fin',
    upperShape: 'chrono-gear',
    x1: 26,
    y1: 6,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.85, bulletSpeed: 215, spreadCount: 3, spreadArc: 0.24, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 9, leadFactor: 0.54 },
    weapon2: { fireCd: 2.05, bulletSpeed: 260, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 14, leadFactor: 0.7 },
  },
  B34_GLITCH_VIRUS: {
    pairLabel: ['LEFT MALWARE PAYLOAD', 'RIGHT MALWARE PAYLOAD'],
    upperPairLabel: ['LEFT OVERFLOW BUS', 'RIGHT OVERFLOW BUS'],
    shape: 'firewall-blade',
    upperShape: 'warden-turret',
    x1: 25,
    y1: 7,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -8,
    scale: 1.08,
    weapon1: { fireCd: 1.7, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.66 },
    weapon2: { fireCd: 1.95, bulletSpeed: 215, spreadCount: 2, spreadArc: 0.22, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.56 },
  },
  B35_GEMINI_SOL: {
    pairLabel: ['GOLD GEMINI FLARE-WING', 'CRIMSON GEMINI FLARE-WING'],
    upperPairLabel: ['SOLAR CORONA HORN', 'BINARY ECLIPSE HORN'],
    shape: 'eclipse-crescent',
    upperShape: 'halo-wing',
    x1: 26,
    y1: 6,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.1,
    weapon1: { fireCd: 1.7, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.66 },
    weapon2: { fireCd: 2.0, bulletSpeed: 225, spreadCount: 2, spreadArc: 0.2, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 10, leadFactor: 0.56 },
  },
  B36_ABYSS_CRUSHER: {
    pairLabel: ['PORT TORPEDO SPONSON', 'STARBOARD TORPEDO SPONSON'],
    upperPairLabel: ['PORT HADAL CRUSHER', 'STARBOARD HADAL CRUSHER'],
    shape: 'kraken-pod',
    upperShape: 'bastion-bulwark',
    x1: 26,
    y1: 9,
    mx1: 14,
    my1: 4,
    x2: 22,
    y2: -14,
    mx2: 12,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 1.8, bulletSpeed: 280, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 7, bulletLength: 15, leadFactor: 0.72 },
    weapon2: { fireCd: 2.05, bulletSpeed: 200, spreadCount: 2, spreadArc: 0.22, bulletKind: 'homing', bulletSize: 7, bulletLength: 9, leadFactor: 0.48 },
  },
  B37_STARFORGE_COLOSSUS: {
    pairLabel: ['LEFT DYSON WELDER-ARM', 'RIGHT DYSON WELDER-ARM'],
    upperPairLabel: ['LEFT SOLAR SLAG BAY', 'RIGHT SOLAR SLAG BAY'],
    shape: 'anvil-cannon',
    upperShape: 'reactor-bay',
    x1: 27,
    y1: 7,
    mx1: 15,
    my1: 3,
    x2: 22,
    y2: -14,
    mx2: 12,
    my2: -8,
    scale: 1.14,
    weapon1: { fireCd: 1.75, bulletSpeed: 290, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 16, leadFactor: 0.74 },
    weapon2: { fireCd: 2.0, bulletSpeed: 225, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 7, bulletLength: 11, leadFactor: 0.6 },
  },
  B38_ARACHNID: {
    pairLabel: ['LEFT FORE-SPINNERET', 'RIGHT FORE-SPINNERET'],
    upperPairLabel: ['LEFT CYBER-MANDIBLE', 'RIGHT CYBER-MANDIBLE'],
    shape: 'spider-leg',
    upperShape: 'mandible-claw',
    x1: 26,
    y1: 10,
    mx1: 14,
    my1: 5,
    x2: 23,
    y2: -12,
    mx2: 12,
    my2: -7,
    scale: 1.12,
    weapon1: { fireCd: 1.75, bulletSpeed: 225, spreadCount: 2, spreadArc: 0.2, bulletKind: 'boomerang', bulletSize: 7, bulletLength: 9, leadFactor: 0.56 },
    weapon2: { fireCd: 1.95, bulletSpeed: 235, spreadCount: 2, spreadArc: 0.14, bulletKind: 'homing', bulletSize: 6, bulletLength: 9, leadFactor: 0.54 },
  },
  B39_MAGNETAR: {
    pairLabel: ['NORTH POLARITY PRONG', 'SOUTH POLARITY PRONG'],
    upperPairLabel: ['LEFT FLUX CAPACITOR', 'RIGHT FLUX CAPACITOR'],
    shape: 'magnet-prong',
    upperShape: 'tesla-coil',
    x1: 25,
    y1: 9,
    mx1: 14,
    my1: 4,
    x2: 22,
    y2: -13,
    mx2: 12,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 1.8, bulletSpeed: 215, spreadCount: 3, spreadArc: 0.24, bulletKind: 'boomerang', bulletSize: 6, bulletLength: 10, leadFactor: 0.54 },
    weapon2: { fireCd: 2.05, bulletSpeed: 255, spreadCount: 2, spreadArc: 0.14, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 12, leadFactor: 0.64 },
  },
  B40_PHOENIX: {
    pairLabel: ['LEFT SOLAR ASH-WING', 'RIGHT SOLAR ASH-WING'],
    upperPairLabel: ['LEFT EMBER CREST', 'RIGHT EMBER CREST'],
    shape: 'phoenix-plume',
    upperShape: 'halo-wing',
    x1: 26,
    y1: 6,
    mx1: 14,
    my1: 2,
    x2: 21,
    y2: -13,
    mx2: 11,
    my2: -7,
    scale: 1.14,
    weapon1: { fireCd: 1.7, bulletSpeed: 235, spreadCount: 2, spreadArc: 0.18, bulletKind: 'standard', bulletSize: 6, bulletLength: 12, leadFactor: 0.62 },
    weapon2: { fireCd: 2.0, bulletSpeed: 215, spreadCount: 3, spreadArc: 0.22, bulletKind: 'standard', bulletSize: 6, bulletLength: 10, leadFactor: 0.54 },
  },
  B41_WARDEN: {
    pairLabel: ['LEFT LOCKDOWN SNIPER', 'RIGHT LOCKDOWN SNIPER'],
    upperPairLabel: ['LEFT SCANNER SEARCHLIGHT', 'RIGHT SCANNER SEARCHLIGHT'],
    shape: 'warden-turret',
    upperShape: 'siege-pauldron',
    x1: 26,
    y1: 7,
    mx1: 14,
    my1: 3,
    x2: 22,
    y2: -14,
    mx2: 12,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 1.7, bulletSpeed: 295, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 16, leadFactor: 0.76 },
    weapon2: { fireCd: 1.95, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 5, bulletLength: 13, leadFactor: 0.68 },
  },
  B42_SERAPHIM: {
    pairLabel: ['LEFT CHORAL CRYSTAL-WING', 'RIGHT CHORAL CRYSTAL-WING'],
    upperPairLabel: ['LEFT HARMONIC SPIRE', 'RIGHT HARMONIC SPIRE'],
    shape: 'crystal-chord',
    upperShape: 'halo-wing',
    x1: 26,
    y1: 6,
    mx1: 14,
    my1: 3,
    x2: 21,
    y2: -14,
    mx2: 11,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 1.8, bulletSpeed: 220, spreadCount: 3, spreadArc: 0.22, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 11, leadFactor: 0.56 },
    weapon2: { fireCd: 2.05, bulletSpeed: 250, spreadCount: 2, spreadArc: 0.14, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.66 },
  },
  B43_RIFT_LORD: {
    pairLabel: ['LEFT WORMHOLE HORN', 'RIGHT WORMHOLE HORN'],
    upperPairLabel: ['LEFT SPACETIME PYLON', 'RIGHT SPACETIME PYLON'],
    shape: 'wormhole-horn',
    upperShape: 'gravity-fin',
    x1: 26,
    y1: 8,
    mx1: 14,
    my1: 4,
    x2: 22,
    y2: -14,
    mx2: 12,
    my2: -8,
    scale: 1.12,
    weapon1: { fireCd: 1.7, bulletSpeed: 245, spreadCount: 2, spreadArc: 0.16, bulletKind: 'standard', bulletSize: 6, bulletLength: 13, leadFactor: 0.66 },
    weapon2: { fireCd: 2.0, bulletSpeed: 210, spreadCount: 2, spreadArc: 0.22, bulletKind: 'ricochet', bulletSize: 7, bulletLength: 10, leadFactor: 0.54 },
  },
  B44_OMEGA_GENESIS: {
    pairLabel: ['LEFT GENESIS HYPER-WING', 'RIGHT GENESIS HYPER-WING'],
    upperPairLabel: ['LEFT APEX RAIL-TURRET', 'RIGHT APEX RAIL-TURRET'],
    shape: 'genesis-fin',
    upperShape: 'anvil-cannon',
    x1: 28,
    y1: 7,
    mx1: 15,
    my1: 3,
    x2: 23,
    y2: -15,
    mx2: 13,
    my2: -9,
    scale: 1.16,
    weapon1: { fireCd: 1.6, bulletSpeed: 295, spreadCount: 1, spreadArc: 0, bulletKind: 'standard', bulletSize: 6, bulletLength: 16, leadFactor: 0.76 },
    weapon2: { fireCd: 1.85, bulletSpeed: 230, spreadCount: 3, spreadArc: 0.22, bulletKind: 'ricochet', bulletSize: 6, bulletLength: 11, leadFactor: 0.6 },
  },
};

export function getBossPartLoadout(boss: BossSpec, stageRank: number, isBossRush = false): BossPartBlueprint[] {
  const seed = BOSS_PART_TABLE[boss.id] ?? BOSS_PART_TABLE.B01_LEVIATHAN;
  const scale = seed.scale ?? 1;
  const hasSecondary = !seed.hasCenter && (stageRank >= 2 || isBossRush || boss.index >= 4);

  if (seed.hasCenter) {
    // 3-part asymmetric/tri-head boss (e.g., 3-Headed Nebula Hydra)
    return [
      {
        id: `${boss.id}_L1`,
        label: seed.pairLabel[0],
        shape: seed.shape,
        offsetX: -seed.x1,
        offsetY: seed.y1,
        mountX: -seed.mx1,
        mountY: seed.my1,
        hitRadius: 14,
        breakAtHpRatio: 0.74,
        armorScale: 0.32,
        scale,
        weapon: seed.weapon1,
      },
      {
        id: `${boss.id}_R1`,
        label: seed.pairLabel[1],
        shape: seed.shape,
        offsetX: seed.x1,
        offsetY: seed.y1,
        mountX: seed.mx1,
        mountY: seed.my1,
        hitRadius: 14,
        breakAtHpRatio: 0.48,
        armorScale: 0.34,
        scale,
        weapon: seed.weapon1,
      },
      {
        id: `${boss.id}_C1`,
        label: seed.centerLabel ?? 'DORSAL CREST',
        shape: seed.centerShape ?? seed.shape,
        offsetX: seed.cx ?? 0,
        offsetY: seed.cy ?? -18,
        mountX: seed.cmx ?? 0,
        mountY: seed.cmy ?? -10,
        hitRadius: 14,
        breakAtHpRatio: 0.24,
        armorScale: 0.36,
        scale,
        weapon: seed.weapon2 ?? seed.weapon1,
      },
    ];
  }

  const parts: BossPartBlueprint[] = [
    {
      id: `${boss.id}_L1`,
      label: seed.pairLabel[0],
      shape: seed.shape,
      offsetX: -seed.x1,
      offsetY: seed.y1,
      mountX: -seed.mx1,
      mountY: seed.my1,
      hitRadius: 14,
      breakAtHpRatio: hasSecondary ? 0.78 : 0.65,
      armorScale: hasSecondary ? 0.28 : 0.45,
      scale,
      weapon: seed.weapon1,
    },
    {
      id: `${boss.id}_R1`,
      label: seed.pairLabel[1],
      shape: seed.shape,
      offsetX: seed.x1,
      offsetY: seed.y1,
      mountX: seed.mx1,
      mountY: seed.my1,
      hitRadius: 14,
      breakAtHpRatio: hasSecondary ? 0.58 : 0.32,
      armorScale: hasSecondary ? 0.28 : 0.45,
      scale,
      weapon: seed.weapon1,
    },
  ];

  if (hasSecondary && seed.upperPairLabel && seed.x2 !== undefined && seed.y2 !== undefined) {
    const w2 = seed.weapon2 ?? seed.weapon1;
    parts.push(
      {
        id: `${boss.id}_L2`,
        label: seed.upperPairLabel[0],
        shape: seed.upperShape ?? seed.shape,
        offsetX: -seed.x2,
        offsetY: seed.y2,
        mountX: -(seed.mx2 ?? Math.round(seed.x2 * 0.55)),
        mountY: seed.my2 ?? Math.round(seed.y2 * 0.55),
        hitRadius: 13,
        breakAtHpRatio: 0.38,
        armorScale: 0.26,
        scale: scale * 0.94,
        weapon: w2,
      },
      {
        id: `${boss.id}_R2`,
        label: seed.upperPairLabel[1],
        shape: seed.upperShape ?? seed.shape,
        offsetX: seed.x2,
        offsetY: seed.y2,
        mountX: seed.mx2 ?? Math.round(seed.x2 * 0.55),
        mountY: seed.my2 ?? Math.round(seed.y2 * 0.55),
        hitRadius: 13,
        breakAtHpRatio: 0.18,
        armorScale: 0.26,
        scale: scale * 0.94,
        weapon: w2,
      }
    );
  }

  return parts;
}

export interface IntegratedPartRenderOpts {
  x: number;
  y: number;
  mountX: number;
  mountY: number;
  bossX: number;
  bossY: number;
  bossTilt: number;
  sideSign: number; // -1 left, +1 right, 0 center
  shape: BossPartShape;
  scale: number;
  aimAngle: number;
  recoil: number;
  flash: boolean;
  hpRatio: number; // 0..1 local integrity
  bossHpRatio: number;
  palette: Record<string, string>;
  threatColor: string;
  accentColor: string;
  nowSec: number;
}

function drawBossPartGeometry(
  ctx: CanvasRenderingContext2D,
  shape: BossPartShape,
  opts: {
    hull: string;
    dark: string;
    mid: string;
    trim: string;
    glow: string;
    nowSec: number;
  }
) {
  const { hull, dark, mid, trim, glow, nowSec } = opts;

  const drawArmorPoly = (pts: Array<[number, number]>, fill: string, stroke: string, lw = 1.6) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  };

  switch (shape) {
    case 'mandible-claw':
    case 'hydra-fang': {
      drawArmorPoly([[-5, -7], [5, -6], [10, 2], [5, 11], [-2, 13], [-4, 4]], hull, dark, 1.8);
      drawArmorPoly([[-1, -3], [6, 1], [3, 9], [-2, 7]], mid, trim, 1.2);
      ctx.fillStyle = trim;
      ctx.fillRect(-1, 8, 4, 5);
      break;
    }
    case 'halo-wing':
    case 'phoenix-plume': {
      drawArmorPoly([[-5, -8], [10, -5], [14, 1], [6, 9], [-4, 7]], hull, dark, 1.7);
      drawArmorPoly([[-2, -4], [9, -2], [11, 2], [3, 5]], trim, glow, 1.1);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 6, 4, 4);
      break;
    }
    case 'cryo-spire':
    case 'crystal-chord': {
      drawArmorPoly([[-4, -10], [4, -6], [9, 3], [2, 13], [-5, 4]], hull, dark, 1.7);
      drawArmorPoly([[0, -6], [6, 2], [2, 9], [-2, 2]], trim, glow, 1.2);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 9, 3, 4);
      break;
    }
    case 'chrono-gear': {
      ctx.fillStyle = dark;
      ctx.strokeStyle = hull;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + nowSec * 1.4;
        const r = i % 2 === 0 ? 10.5 : 7.2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.fillRect(-2, 4, 4, 8);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'siege-pauldron':
    case 'bastion-bulwark': {
      drawArmorPoly([[-6, -9], [8, -8], [10, 6], [4, 11], [-6, 8]], hull, dark, 2.0);
      drawArmorPoly([[-3, -5], [5, -5], [6, 4], [-3, 4]], mid, trim, 1.3);
      ctx.fillStyle = dark;
      ctx.fillRect(-1, 6, 5, 7);
      ctx.fillStyle = trim;
      ctx.fillRect(0, 9, 3, 4);
      break;
    }
    case 'anvil-cannon':
    case 'reactor-bay': {
      drawArmorPoly([[-5, -8], [7, -6], [8, 7], [-5, 9]], mid, dark, 1.8);
      ctx.fillStyle = hull;
      ctx.fillRect(-3, -5, 8, 8);
      ctx.fillStyle = trim;
      ctx.fillRect(-1, 5, 4, 8);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 10, 2, 3);
      break;
    }
    case 'scythe-horn':
    case 'wormhole-horn': {
      drawArmorPoly([[-5, -8], [9, -11], [12, -2], [6, 9], [-3, 12], [-2, 2]], hull, dark, 1.7);
      drawArmorPoly([[0, -5], [8, -6], [5, 4], [-1, 5]], trim, glow, 1.1);
      break;
    }
    case 'tesla-coil':
    case 'magnet-prong': {
      drawArmorPoly([[-4, -10], [5, -8], [6, 9], [-4, 8]], mid, dark, 1.7);
      ctx.fillStyle = trim;
      ctx.fillRect(-3, -6, 9, 3);
      ctx.fillRect(-3, 0, 9, 3);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(2, 9, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'chitin-pod':
    case 'kraken-pod': {
      drawArmorPoly([[-5, -7], [5, -8], [9, 0], [6, 10], [-4, 8]], hull, dark, 1.8);
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(2, 1, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = glow;
      ctx.fillRect(0, 8, 3, 4);
      break;
    }
    case 'prism-wing': {
      drawArmorPoly([[-5, -9], [11, -3], [8, 8], [-4, 9]], hull, glow, 1.5);
      drawArmorPoly([[-1, -4], [7, -1], [4, 5], [-2, 5]], trim, dark, 1.2);
      break;
    }
    case 'magma-vent': {
      drawArmorPoly([[-6, -7], [7, -6], [9, 6], [3, 10], [-5, 7]], mid, dark, 1.8);
      ctx.fillStyle = trim;
      ctx.fillRect(-2, -3, 7, 4);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-1, 5, 5, 5);
      break;
    }
    case 'firewall-blade':
    case 'warden-turret': {
      drawArmorPoly([[-5, -8], [8, -8], [8, 2], [2, 11], [-5, 7]], dark, hull, 1.7);
      ctx.fillStyle = trim;
      ctx.fillRect(-2, -4, 7, 3);
      ctx.fillRect(0, 3, 3, 9);
      break;
    }
    case 'jet-canard':
    case 'genesis-fin': {
      drawArmorPoly([[-5, -9], [12, -2], [9, 6], [-1, 10], [-5, 5]], hull, dark, 1.7);
      drawArmorPoly([[-1, -4], [8, 0], [5, 4], [-2, 4]], trim, glow, 1.1);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 6, 3, 5);
      break;
    }
    case 'gravity-fin':
    case 'eclipse-crescent': {
      drawArmorPoly([[-4, -10], [8, -6], [10, 3], [3, 11], [-3, 6]], hull, dark, 1.7);
      ctx.strokeStyle = trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, 1, 5.5, -1.1, 1.1);
      ctx.stroke();
      break;
    }
    case 'obelisk-pylon': {
      drawArmorPoly([[-4, -11], [5, -11], [7, 7], [0, 12], [-5, 7]], hull, dark, 1.7);
      ctx.fillStyle = trim;
      ctx.fillRect(-1, -6, 3, 12);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 8, 2, 4);
      break;
    }
    case 'spider-leg': {
      drawArmorPoly([[-5, -5], [8, -9], [12, 2], [6, 12], [1, 11], [5, 2], [-4, 2]], hull, dark, 1.7);
      ctx.fillStyle = trim;
      ctx.fillRect(3, 8, 3, 4);
      break;
    }
  }
}

/**
 * Renders a flush, sprite-integrated armor/weapon part directly anchored into the boss hull
 * using the boss's exact color palette, with recoil, aim articulation, and progressive fracture cracks.
 */
export function renderIntegratedBossPart(
  ctx: CanvasRenderingContext2D,
  opts: IntegratedPartRenderOpts
) {
  const {
    x,
    y,
    mountX,
    mountY,
    sideSign,
    shape,
    scale,
    aimAngle,
    recoil,
    flash,
    hpRatio,
    palette,
    threatColor,
    accentColor,
    nowSec,
  } = opts;

  const hull = flash ? '#FFFFFF' : palette.S ?? accentColor;
  const dark = flash ? '#FFFFFF' : palette.D ?? '#0B1220';
  const mid = flash ? '#FFFFFF' : palette.G ?? '#334155';
  const trim = flash ? '#FFFFFF' : palette.K ?? threatColor;
  const glow = flash ? '#FFFFFF' : palette.W ?? '#FFFFFF';

  // Flush armored weld joint bridging inner chassis seam to the integrated part (no floating gaps!)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark;
  ctx.lineWidth = 8.5 * scale;
  ctx.beginPath();
  ctx.moveTo(mountX, mountY);
  ctx.lineTo(x, y);
  ctx.stroke();

  ctx.strokeStyle = mid;
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.moveTo(mountX, mountY);
  ctx.lineTo(x, y);
  ctx.stroke();

  ctx.strokeStyle = hull;
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.moveTo(mountX, mountY);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.restore();

  // Integrated Part Chassis oriented with boss tilt + subtle aim tracking & recoil kick
  const aimTilt = Math.max(-0.55, Math.min(0.55, (aimAngle - Math.PI / 2) * 0.55));
  const kick = recoil * 3.5;

  ctx.save();
  ctx.translate(
    Math.round(x - Math.cos(aimAngle) * kick),
    Math.round(y - Math.sin(aimAngle) * kick)
  );
  ctx.rotate(opts.bossTilt + aimTilt * 0.45);
  const sx = sideSign < 0 ? -scale : scale;
  ctx.scale(sx, scale);

  drawBossPartGeometry(ctx, shape, { hull, dark, mid, trim, glow, nowSec });

  // Integrated damage fractures & sparks directly on the armor when weakened (< 55% local durability)
  if (hpRatio < 0.55) {
    ctx.strokeStyle = hpRatio < 0.28 ? '#EF4444' : '#FACC15';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3, -4);
    ctx.lineTo(1, 0);
    ctx.lineTo(-2, 4);
    ctx.lineTo(4, 7);
    ctx.stroke();
    if (Math.floor(nowSec * 14) % 3 === 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, -1, 2, 2);
    }
  }

  ctx.restore();
}

/**
 * Renders a charred, sparking armor scar directly embedded onto the boss's chassis
 * at the exact socket where an integrated part broke off.
 */
export function renderBossBrokenScar(
  ctx: CanvasRenderingContext2D,
  opts: {
    bossX: number;
    bossY: number;
    mountX: number;
    mountY: number;
    offsetX: number;
    offsetY: number;
    cosT: number;
    sinT: number;
    color: string;
    seedIdx: number;
    nowSec: number;
  }
) {
  const { bossX, bossY, mountX, mountY, offsetX, offsetY, cosT, sinT, color, seedIdx, nowSec } = opts;
  const mx = bossX + (mountX * cosT - mountY * sinT);
  const my = bossY + (mountY * cosT + mountX * sinT);
  const stubX = bossX + (offsetX * 0.68 * cosT - offsetY * 0.68 * sinT);
  const stubY = bossY + (offsetY * 0.68 * cosT + offsetX * 0.68 * sinT);

  ctx.save();
  // Jagged scorched shear edge
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(mx, my);
  ctx.lineTo(stubX, stubY);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx, my);
  ctx.lineTo(stubX, stubY);
  ctx.stroke();

  // Exposed sparking power conduit pixels
  const flicker = Math.floor(nowSec * 15 + seedIdx * 3) % 4;
  ctx.fillStyle = flicker === 0 ? '#FFFFFF' : flicker === 1 ? '#FACC15' : '#F97316';
  ctx.fillRect(Math.round(stubX - 2), Math.round(stubY - 2), 4, 4);

  if (flicker <= 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(stubX, stubY);
    ctx.lineTo(
      stubX + Math.cos(nowSec * 22 + seedIdx) * 6,
      stubY + Math.sin(nowSec * 19 + seedIdx) * 6
    );
    ctx.stroke();
  }
  ctx.restore();
}

export interface SeveredPartDebris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  scale: number;
  shape: BossPartShape;
  sideSign: number;
  palette: Record<string, string>;
  threatColor: string;
  accentColor: string;
  life: number;
  maxLife: number;
}

export function renderSeveredBossPart(ctx: CanvasRenderingContext2D, d: SeveredPartDebris, nowSec: number) {
  const alpha = Math.max(0, Math.min(1, d.life / Math.max(0.2, d.maxLife * 0.55)));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(d.x), Math.round(d.y));
  ctx.rotate(d.rot);
  const sx = d.sideSign < 0 ? -d.scale : d.scale;
  ctx.scale(sx, d.scale);

  const hull = d.palette.S ?? d.accentColor;
  const dark = d.palette.D ?? '#0F172A';
  const mid = d.palette.G ?? '#334155';
  const trim = d.palette.K ?? d.threatColor;
  const glow = d.palette.W ?? '#FFFFFF';

  drawBossPartGeometry(ctx, d.shape, { hull, dark, mid, trim, glow, nowSec });

  // Scorched break seam + sparks on the severed edge
  if (Math.floor(nowSec * 16) % 2 === 0) {
    ctx.fillStyle = '#F97316';
    ctx.fillRect(-5, 1, 4, 4);
  }
  ctx.restore();
}
