// 50 Progressive Unique Enemy Ship Variants + 20 High-Detail Sector Bosses for SOUL BREAKER

export type EnemyAnimStyle =
  | 'wing-flap'
  | 'spin-core'
  | 'hover-bob'
  | 'phase-flicker'
  | 'pincer-snap'
  | 'helix-sway'
  | 'ring-orbit'
  | 'pulse-glow'
  | 'jitter-warp'
  | 'segmented-wave';

export type EnemyMovePattern =
  | 'sine-dive'
  | 'strafe-hover'
  | 'zigzag-hunter'
  | 'figure-eight'
  | 'orbit-stalker'
  | 'blink-skirmisher'
  | 'dash-rammer'
  | 'fortress-anchor'
  | 'helix-sway';

export type EnemyAbility =
  | 'aimed-shot'
  | 'radial-bloom'
  | 'telegraph-laser'
  | 'triple-fan'
  | 'spiral-stream'
  | 'homing-orb'
  | 'splitter'
  | 'orbital-guard'
  | 'frontal-shield'
  | 'mine-layer'
  | 'boomerang-arc'
  | 'gravity-vortex'
  | 'ricochet-orb'
  | 'regen-siphon'
  | 'cloak-ambush'
  | 'cross-nova'
  | 'cryo-burst'
  | 'mortar-cluster'
  | 'twin-rail'
  | 'chain-bolt';

export type EnemyThrusterStyle =
  | 'twin-lance'
  | 'trident-triple'
  | 'wingtip-jets'
  | 'halo-ring'
  | 'void-helix'
  | 'plasma-needle'
  | 'heavy-core'
  | 'stealth-split'
  | 'synth-bars'
  | 'arc-sparks'
  | 'solar-ribbon';

export type EnemyAuraStyle =
  | 'none'
  | 'wing-trail'
  | 'prism-halo'
  | 'chrono-ghost'
  | 'electric-arc'
  | 'solar-flare'
  | 'void-ring'
  | 'bio-spores'
  | 'hex-shield'
  | 'glitch-scan';

export interface EnemySkinFx {
  thrusterStyle: EnemyThrusterStyle;
  auraStyle: EnemyAuraStyle;
  thrusterOuter: string;
  thrusterCore: string;
  iridescent?: boolean;
  trimCycle?: boolean;
}

export interface EnemyVariantSpec {
  index: number;
  id: string;
  name: string;
  unlockWave: number;
  tier: 1 | 2 | 3 | 4 | 5;
  baseHp: number;
  radius: number;
  speed: number;
  fireCd: number;
  matrix: string[];
  palette: Record<string, string>;
  animStyle: EnemyAnimStyle;
  movePattern: EnemyMovePattern;
  ability: EnemyAbility;
  abilityLabel: string;
  bulletColor: string;
  skinFx: EnemySkinFx;
}

export type BossTurretRole = 'twin-lance' | 'arc-spread' | 'bolt-fan' | 'rail-burst';

export interface BossSpec {
  index: number;
  id: string;
  name: string;
  title: string;
  lairName: string;
  lairAccent: string;
  turretRole: BossTurretRole;
  minionRole: string;
  abilityName: string;
  abilityDesc: string;
  companionName: string;
  fourthWallEffectName: string;
  threatColor: string;
  accentColor: string;
  animStyle: EnemyAnimStyle;
  matrix: string[];
  palette: Record<string, string>;
  baseHp: number;
  radius: number;
  skinFx: EnemySkinFx;
  signature:
    | 'vortex-ring'
    | 'corona-flare'
    | 'cryo-shatter'
    | 'chrono-blink'
    | 'siege-mortar'
    | 'hydra-stream'
    | 'phantom-scythe'
    | 'tesla-ricochet'
    | 'swarm-hatch'
    | 'prism-cross'
    | 'bastion-orbs'
    | 'magma-cluster'
    | 'glitch-grid'
    | 'valkyrie-dive'
    | 'singularity-pull'
    | 'eclipse-spiral'
    | 'paradox-cage'
    | 'starforge-turret'
    | 'kraken-lash'
    | 'soul-shatter'
    | 'astral-labyrinth'
    | 'reactor-overmind'
    | 'sandstorm-obelisk'
    | 'zero-paradox'
    | 'plasma-tempest'
    | 'glacial-rift'
    | 'time-fracture'
    | 'valkyrie-barrage'
    | 'bio-assault'
    | 'mirror-phantom'
    | 'siege-citadel'
    | 'comet-tail'
    | 'orbital-pulsar'
    | 'virus-corruption'
    | 'gemini-twins'
    | 'depth-crusher'
    | 'forge-overclock'
    | 'web-matrix'
    | 'magnet-storm'
    | 'phoenix-rebirth'
    | 'warden-lock'
    | 'crystal-resonance'
    | 'rift-portal'
    | 'omega-genesis';
}

// =============================================================================
// 50 UNIQUE HIGH-DETAIL ENEMY SHIP / ALIEN MATRICES (13-15 cols x 10-13 rows)
// Legend: D = Dark Pixel Outline, G = Shaded Hull, S = Primary Hull,
//         W = Specular Armor/Highlight, C = Glowing Core/Canopy, K = Trim/Optics,
//         O = Secondary Accent / Wingtip Trim
// =============================================================================

// #01 VOID WASP — Sleek swept-wing hornet interceptor with needle antennae & stinger
const M_E01_SCOUT = [
  '..D.........D..',
  '..DSD.....DSD..',
  '.DSSD.DDD.DSSD.',
  'DGSWSDSSSDSWSGD',
  'DKSWWSCWCWSWSKD',
  '.DDSWWCCCWWSDD.',
  '..DGSSWWWGSSD..',
  '...DGSSWSSGD...',
  '....DGSCSGD....',
  '.....DGKGD.....',
  '......DDD......',
];

// #02 PULSE ORB — Suspended gyro-reactor inside twin curved stabilizer crescents
const M_E02_DRONE = [
  '...DDDDDDD...',
  '..DGSSSSSGD..',
  '.DGS..D..SGD.',
  'DGS.DCCCD.SGD',
  'DGS.DCWCD.SGD',
  'DGK.DCKCD.KGD',
  'DGS.DCWCD.SGD',
  'DGS.DCCCD.SGD',
  '.DGS..D..SGD.',
  '..DGSSSSSGD..',
  '...DDDDDDD...',
];

// #03 ACID DART — Razor forward-swept delta dart with twin glowing acid rails
const M_E03_DART = [
  '.D...........D.',
  '.DKD.......DKD.',
  '.DSSD.....DSSD.',
  'DGSWSD...DSWSGD',
  'DGSKSSD.DSSKSGD',
  'DGSSWWDDDWWSSGD',
  '.DGSWCCCCCWSGD.',
  '..DGSWWKWWGGD..',
  '...DGSWWWSGD...',
  '....DGSCSGD....',
  '.....DDDDD.....',
];

// #04 CRIMSON LANCER — Long twin-prong sniper rail-fighter with central crimson optic
const M_E04_LANCE = [
  '..DD.....DD..',
  '..DCD...DCD..',
  '..DSD...DSD..',
  '.DSSD.D.DSSD.',
  '.DGSWDDDWSGD.',
  'DGSSWWCWWSSGD',
  'DKSWWCKCWWOKD',
  '.DGSSWWWSGGD.',
  '..DGSSCSSGD..',
  '...DGSWSGD...',
  '....DGOGD....',
  '.....DDD.....',
];

// #05 PHASE MOTH — Wide scalloped moth wings with glowing twin eye-spots
const M_E05_BLINKER = [
  '..DDD.....DDD..',
  '.DGSSD...DSSGD.',
  'DGSKWS.D.SWKSGD',
  'DGSKWSDWDSWKSGD',
  'DGSSWWCCCWWSSGD',
  '.DGSSWCWCWSSGD.',
  '.DGGSWWWWSGGGD.',
  '..DGS.DDD.SGD..',
  '..DGD.....DGD..',
  '.DKD.......DKD.',
  '.DD.........DD.',
];

// #06 MITOSIS CELL — Twin-nucleus dividing bio-crystal prism
const M_E06_SHARDER = [
  '....DDDDD....',
  '..DDGSSSGDD..',
  '.DGSSWKWSSGD.',
  'DGSWCW.WCWSGD',
  'DGSCCW.WCCSGD',
  'DGSSWWWWWSSGD',
  'DGSSWCKCWSSGD',
  '.DGSWWWWWGGD.',
  '..DGSSSSSGD..',
  '...DDGGGDD...',
  '....D...D....',
];

// #07 EMBER CORVETTE — Broad armored gunship hull with twin forward sponsons
const M_E07_CRUISER = [
  '..DDD.....DDD..',
  '.DKKSDDDDDKSKD.',
  '.DGSSWWWWWSGGD.',
  'DGSSSWCCCWSSSGD',
  'DOSWWCKWKCWWSOD',
  'DGSSWWWWWWWSSGD',
  '.DGGSSOOOSSGGD.',
  '.DGSGDDDDDGSGD.',
  '..DGD.DDD.DGD..',
  '..DD.......DD..',
];

// #08 HALO SENTRY — Diamond core anchored inside an open octagonal halo chassis
const M_E08_ORBITER = [
  '....DDDDDDD....',
  '..DDGSSSSSGDD..',
  '.DGSD..D..DSGD.',
  'DGSD..DCD..DSGD',
  'DKD..DCWCD..DKD',
  'DGD.DCWKWCD.DGD',
  'DKD..DCWCD..DKD',
  'DGSD..DCD..DSGD',
  '.DGSD..D..DSGD.',
  '..DDGSSSSSGDD..',
  '....DDDDDDD....',
];

// #09 IRON URCHIN — Spiked 6-legged mechanical mine-layer arachnid
const M_E09_MINER = [
  'D..D.......D..D',
  '.D.DGDDDDDGD.D.',
  '..DGSSKKKSSGD..',
  'D.DGSWCCCWSGD.D',
  '.DDGSWCKCWSGDD.',
  '..DGSSWWWSSGD..',
  '.DDGGSOOOSGGDD.',
  'D..DGD.D.DGD..D',
  '...DD..D..DD...',
  '.......D.......',
];

// #10 AEGIS TURTLE — Heavy beveled siege-shield dome cruiser with thick prow
const M_E10_PHALANX = [
  '...DDDDDDDDD...',
  '.DDGWWWWWWWGDD.',
  'DGSSWWWWWWWSSGD',
  'DGSWCCCCCCCKSGD',
  'DGSWWSSSSSWWSGD',
  'DGGSSGGGGGGSGGD',
  'DGSSGGGGGGGSSGD',
  '.DGGGGDDDDGGGGD',
  '.DGD.D....D.DGD',
  '.DD..........DD',
];

// #11 HOUND SATELLITE — Four-finned X-wing hunter probe with crimson target eye
const M_E11_SEEKER = [
  'DD.........DD',
  'DKD.......DKD',
  '.DSD.DDD.DSD.',
  '..DSDGSGDSD..',
  '..DGWWCWGGD..',
  '.DGSWCKCWSGD.',
  '..DGWWCWGGD..',
  '..DSDGSGDSD..',
  '.DSD.DDD.DSD.',
  'DKD.......DKD',
  'DD.........DD',
];

// #12 CRESCENT BLADE — Wide curved razor-wing boomerang glider
const M_E12_BOOMER = [
  'DD...........DD',
  'DKSD.......DSKD',
  '.DGSSD...DSSGD.',
  '..DGSSW.WSSGD..',
  '..DGSWWCWWGGD..',
  '.DGSSWCKCWSSGD.',
  'DGSWSSWWWSSWSGD',
  'DKSD.DGGGD.DSKD',
  'DD....DDD....DD',
];

// #13 CRIMSON JAW — Twin serrated mandible rams flanking a ferocious maw core
const M_E13_RAMMER = [
  '.DD.........DD.',
  'DKSD.......DSKD',
  'DGWSD.....DSWGD',
  'DGWSSD.D.DSSWGD',
  '.DGSWSDWDSWSGD.',
  '.DGSSWCCCWSSGD.',
  '..DGSWCKCWSGD..',
  '..DGGSWWWSGGD..',
  '...DGSGGGSGD...',
  '....DGDDGGD....',
  '.....D...D.....',
];

// #14 NEBULA KRAKEN — Domed bio-cephalopod with 4 sinuous tentacles
const M_E14_SQUID = [
  '....DDDDD....',
  '..DDGSSSGDD..',
  '.DGSWWWWWSGD.',
  '.DGWKCCCWKGD.',
  'DGSWCCCCCWSGD',
  'DGSSSWWWSSSGD',
  '.DGGGGGGGGGD.',
  '.DS.DS.SD.SD.',
  'DS..D...D..SD',
  'DK..D...D..KD',
  'D...........D',
];

// #15 WRAITH SHROUD — Hooded spectral cowl craft with tattered twin cloak fins
const M_E15_PHANTOM = [
  '.....DDDDD.....',
  '...DDGSSSGDD...',
  '..DGSWWWWWSGD..',
  '.DGSWKKCKKWSGD.',
  '.DGSSWCCCWSSGD.',
  'DGSSGGGGGGGSSGD',
  'DGSGDSSSSSDGSGD',
  'DKSGD.DDD.DGSKD',
  'DGD.D.....D.DGD',
  'DD...........DD',
];

// #16 GLACIER SPIRE — Tall 6-pointed crystalline ice crown & prism spire
const M_E16_CRYO = [
  '......D......',
  '.....DWD.....',
  '....DWCWD....',
  '.D..DWKWD..D.',
  'DWD.DSWSD.DWD',
  'DWSWSSCSSWSWD',
  '.DGSWCCCWSGD.',
  '..DGSSWSSGD..',
  '.DGD.DWD.DGD.',
  '.DD..DWD..DD.',
  '.....DDD.....',
];

// #17 PINBALL CORE — Armored bumper disc with four cardinal kinetic pads
const M_E17_RICOCHET = [
  '.....DDDDD.....',
  '...DDGKKKGDD...',
  '..DGSSWWWSSGD..',
  '.DKSWWCCCWWSKD.',
  'DKGSWCKCKCWSGKD',
  'DKGSWWCCCWWSGKD',
  '.DKSWWCCCWWSKD.',
  '..DGSSWWWSSGD..',
  '...DDGKKKGDD...',
  '.....DDDDD.....',
];

// #18 BLOOD LEECH — Fanged bat-wing bio-skiff with crimson siphon spine
const M_E18_VAMP = [
  'D.............D',
  'DKD...DDD...DKD',
  'DGSD.DGWGD.DSGD',
  'DGWSDGWKWGDGSGD',
  'DGWSSWCCCWSSWGD',
  '.DGSWWCKCWWSGD.',
  '..DGGSWWWSGGD..',
  '...DGSSCSSGD...',
  '..DGD.DDD.DGD..',
  '..DD.......DD..',
];

// #19 SINGULARITY POD — Dark-matter obelisk cradled by twin gravity brackets
const M_E19_GRAV = [
  '..DD..DDD..DD..',
  '.DKD.DGWGD.DKD.',
  'DGD..DWCWD..DGD',
  'DGD.DWCKCWD.DGD',
  'DKD.DWCWCWD.DKD',
  'DGD.DGWWWDG.DGD',
  'DGD..DGWGD..DGD',
  '.DKD.DGOGD.DKD.',
  '..DD..DDD..DD..',
];

// #20 ARC WEAVER — Twin capacitor pylons bridged by a crackling central arc core
const M_E20_TESLA = [
  '.DDD.......DDD.',
  'DKWSD.....DSWKD',
  'DGWSD.DDD.DSWGD',
  'DGWSDDWKWDDSWGD',
  'DGSSSWCCCWSSSGD',
  'DGWSDDWKWDDSWGD',
  'DGWSD.DDD.DSWGD',
  'DKWSD.....DSWKD',
  '.DDD.......DDD.',
];

// #21 RADIANT SERAPH — Four-winged angelic star-cruiser with gilded halo crown
const M_E21_CROSS = [
  '.....DDDDD.....',
  '..D..DKKKD..D..',
  '.DWD..DWD..DWD.',
  'DWSWDDWCWDDWSWD',
  'DGSSWWCKCWWSSGD',
  '.DGGSWCCCWSGGD.',
  'DGSWSWWWWWWSWGD',
  'DKD..DGSGD..DKD',
  '.D...DGSGD...D.',
  '......DWD......',
  '......DDD......',
];

// #22 SIEGE HOWITZER — Wide heavy artillery barge with dual mortar tubes
const M_E22_MORTAR = [
  '...DDD...DDD...',
  '..DKOKD.DKOKD..',
  '.DDGSWDDDWGGDD.',
  'DGSSWWCCCWWSSGD',
  'DGSWWCKCKCWWSGD',
  'DGGGGWWWWGGGGGD',
  'DOSGGOOOOOGGSOD',
  '.DGGGGDDDDGGGGD',
  '..DGGD...DGGD..',
  '..DDD.....DDD..',
];

// #23 DREAD SKULL — Bone-plated reaper skull gunship with glowing eyes & jaw fangs
const M_E23_SKULL = [
  '...DDDDDDD...',
  '..DSWWWWWSGD.',
  '.DSWWWWWWWSGD',
  'DSWDDWWWDDWSD',
  'DSWKKWWWKKWSD',
  'DSWWWWWWWWWSG',
  '.DSWWDDDWWSGD',
  '.DGSWKWKWKSGD',
  '..DGDGDGDGGD.',
  '...D.D.D.DD..',
];

// #24 VIPER SERPENT — Sinuous twin-fanged cobra-hood starfighter
const M_E24_HYDRA_PUP = [
  '...DDD...DDD...',
  '..DGWSD.DSWGD..',
  '.DGWSWDDDWWSGD.',
  'DGSWKKCCCWKKWGD',
  'DGSSWCCCCCWSSGD',
  '.DGGSWWWWWSSGD.',
  '..DGSSGGSSGGD..',
  '...DGSWWWSGD...',
  '..DGS.DDD.SGD..',
  '..DKD.....DKD..',
];

// #25 CHRONO LANCER — Asymmetric hourglass-winged needle rail-ship
const M_E25_WARP_LANCE = [
  '......DDD......',
  '.....DWCWD.....',
  '.DD..DWKWD..DD.',
  'DKWSDDWCWDDWSKD',
  '.DGSSWCCCWSSGD.',
  '..DGGSWWSGGGD..',
  '.DGSSWCKCWSSGD.',
  'DKWSD.DWD.DSWKD',
  '.DD...DWD...DD.',
  '......DDD......',
];

// #26 CYBER ARACHNID — Neon-veined 8-legged cyber-weaver with dual visor optics
const M_E26_NEON_SPIDER = [
  'D..DD.....DD..D',
  '.D.DGD...DGD.D.',
  'D.DGSWDDDWGGD.D',
  '.DDGSWKKKWSGDD.',
  '..DGWWCCCWWGD..',
  '.DDGSWCKCWSGDD.',
  'D.DGSSOOOSSGD.D',
  '.D.DGD.D.DGD.D.',
  'D..DD..D..DD..D',
];

// #27 DIAMOND BASTION — Twin floating crystal shield plates flanking a prism core
const M_E27_PRISM_GUARD = [
  '......DDD......',
  '.DD..DWCWD..DD.',
  'DKSDDWCKCWDDWKD',
  'DGSDDWCWCWDDWGD',
  'DGSDDWKKKWDDWGD',
  'DGSDDWCWCWDDWGD',
  'DKSDDWCKCWDDWKD',
  '.DD..DWCWD..DD.',
  '......DDD......',
];

// #28 HYPER HORNET — Twin-engine supersonic yellowjacket fighter with razor canards
const M_E28_PLASMA_WASP = [
  '.D...........D.',
  '.DWD.......DWD.',
  'DGSWD.DDD.DWSGD',
  'DGSWSDWCWDSWSGD',
  'DKKSSWCCCWSSKKD',
  '.DGSSWWWWWSSGD.',
  '..DGSSCKCSSGD..',
  '..DGW.DDD.WGD..',
  '.DGD.......DGD.',
  '.DD.........DD.',
];

// #29 TEMPEST RING — Swirling 4-blade pinwheel cyclone turbine
const M_E29_VOID_SQUALL = [
  '....DDDDDD.....',
  '...DGSSSSWDD...',
  '..DGSWDDDWSGD..',
  '.DGD..DCD..DSD.',
  'DGSD.DCWCD.DSSD',
  'DGKDDCWKWCDDKGD',
  'DSSD.DCWCD.DSGD',
  '.DSD..DCD..DGD.',
  '..DGSWDDDWSGD..',
  '...DDWSSSSGD...',
  '.....DDDDDD....',
];

// #30 TITAN TORTOISE — Hex-plated heavy emerald dreadnought turtle
const M_E30_SHELL_TANK = [
  '...DDDDDDDDD...',
  '.DDGSSWWWSSGDD.',
  'DGSWSGKKKGSWSGD',
  'DGSWSSCCCSSWSGD',
  'DGGSWWWWWWWGGGD',
  'DGSGGGGGGGGGSGD',
  'DGSSGGKKKGGSSGD',
  '.DGGGDDDDDGGGD.',
  '.DKD.......DKD.',
  '.DD.........DD.',
];

// #31 REAPER BLADE — Hooked crescent-scythe warcraft with glowing crimson edge
const M_E31_SPECTRAL_SCYTHE = [
  'DDD.........DDD',
  'DKWSD.....DSWKD',
  '.DGWSD...DSWGD.',
  '..DGWSDDDWSGD..',
  '..DGSSWCKWSSGD.',
  '.DGSSWCCCWWSSGD',
  'DGSWSSDWDSSWSGD',
  'DKWSD..D..DSWKD',
  'DDD.........DDD',
];

// #32 CORONA SERAPH — Sunburst-winged solar butterfly with blazing wingtips
const M_E32_SOLAR_MOTH = [
  'DDD.........DDD',
  'DKOSD.....DSOKD',
  'DGOWSD.D.DSWOGD',
  'DGSWWSDWDSWWSGD',
  '.DGSSWCCCWSSGD.',
  '.DGSSWCKCWSSGD.',
  'DGSWSSWWWSSWSGD',
  'DKOD.DGWGD.DOKD',
  '.DD...DDD...DD.',
];

// #33 BROOD CAPSULE — Ribbed organic bio-chrysalis pod with pulsing spore sacs
const M_E33_HIVE_POD = [
  '....DDDDD....',
  '..DDGSSSGDD..',
  '.DGSWKKKWSGD.',
  'DGSWKCCCKWSGD',
  'DGGSWCCCWSGGD',
  'DKSGGWWWGGSKD',
  'DGGSWCKCWSGGD',
  '.DGSWKKKWSGD.',
  '..DDGSSSGDD..',
  '...D.DDD.D...',
];

// #34 ABYSSAL NAUTILUS — Spiral-shelled deep-space nautilus with bioluminescent arms
const M_E34_ABYSS_SQUID = [
  '....DDDDDDD....',
  '..DDGSSSSSGDD..',
  '.DGSWWWWWWWSGD.',
  'DGSWCCDDDCCWSGD',
  'DGSWCKCWCKCWSGD',
  '.DGSSWWWWWSSGD.',
  '..DGGGGGGGGGD..',
  '.DSD.DS.SD.DSD.',
  'DKD..D...D..DKD',
  'D....D...D....D',
];

// #35 THUNDER MONOLITH — Floating storm anvil with 4 lightning-rod spires
const M_E35_STORM_CORE = [
  '.D...........D.',
  'DKD..DDDDD..DKD',
  'DGD.DGWWWGD.DGD',
  '.DDGSWCCCWSGDD.',
  '..DGSWCKCWSGD..',
  '.DDGSWCCCWSGDD.',
  'DGD.DGWWWGDDGD.',
  'DKD..DDDDD..DKD',
  '.D...........D.',
];

// #36 FROST RELIC — Layered 6-pointed snowflake relic with ice spurs
const M_E36_CRYSTAL_HEX = [
  '......DDD......',
  '..D...DWD...D..',
  '.DWD.DWCWD.DWD.',
  '..DWSDWKWDWSD..',
  'DWSWSSCCCSSWSWD',
  '.DGSWCKCKWSGD..',
  'DWSWSSCCCSSWSWD',
  '..DWSDWKWDWSD..',
  '.DWD.DWCWD.DWD.',
  '..D...DWD...D..',
  '......DDD......',
];

// #37 NULL SPECTRE — Hollow-ringed ghost phantom with detached shoulder blades
const M_E37_VOID_GHOST = [
  '.....DDDDD.....',
  '.DD.DGSSSGD.DD.',
  'DKSDGSWWWGSDSKD',
  'DGD.GWKKKWG.DGD',
  'DGD.GWCCCWG.DGD',
  'DKD.GSWWWGS.DKD',
  '.DD.DGSCSGD.DD.',
  '....DGD.DGD....',
  '...DKD...DKD...',
];

// #38 HELLHOUND SKULL — Horned demon-hound skull gunship with flaring magma nostrils
const M_E38_CRIMSON_SKULL = [
  'DD...........DD',
  'DKSD.......DSKD',
  '.DGSDDDDDDDSGD.',
  '.DGSWWWWWWWSGD.',
  'DGSWKKWWWKKWSGD',
  'DGSWWWWWWWWWSGD',
  '.DGSWDDWDDWSGD.',
  '.DGSOKWWWKOSSD.',
  '..DGSWDWDWSGD..',
  '...D.D.D.D.D...',
];

// #39 MIRROR KINETIC — Twin angled mirror-chevron wings cradling a kinetic core
const M_E39_BOUNCE_PRISM = [
  '.DD.........DD.',
  'DKKD.......DKKD',
  'DGWSD.DDD.DSWGD',
  'DGWSDDCWCDDSWGD',
  'DGSSWCKCKCWSSGD',
  'DGWSDDCWCDDSWGD',
  'DGWSD.DDD.DSWGD',
  'DKKD.......DKKD',
  '.DD.........DD.',
];

// #40 OBSIDIAN VALKYRIE — Reverse-swept stealth interceptor with twin dark-rail spears
const M_E40_DARK_LANCE = [
  '...D.......D...',
  '..DWD.....DWD..',
  '..DSSD...DSSD..',
  '.DGSWSD.DSWSGD.',
  'DGSWWSDWDSWWSGD',
  'DKSSWWCCCWWSSKD',
  'DGDGGWCKCWGGDGD',
  'DD.DGSWWWSGD.DD',
  '....DGSSSGD....',
  '.....DGOGD.....',
  '......DDD......',
];

// #41 NOSFERATU COIL — Coiled crimson dragon-wing serpent with glowing blood fangs
const M_E41_VAMPIRE_VIPER = [
  '.DD.........DD.',
  'DKWSD.....DSWKD',
  'DGWSSD.D.DSSWGD',
  '.DGSWSDWDSWSGD.',
  '.DGSWWCCCWWSGD.',
  'DGSWSWCKCWSWSGD',
  'DKD.DGSWSGD.DKD',
  '.D...DGSGD...D.',
  '....DGSCSGD....',
  '...DKD...DKD...',
];

// #42 NOVA SERAPHIM — 8-pointed astral star-emblem flagship with iridescent tips
const M_E42_ASTRAL_STAR = [
  '......DDD......',
  '.....DWCWD.....',
  '..DD.DWKWD.DD..',
  '.DKWSDWCWDSWKD.',
  '..DGSSWKWSSGD..',
  'DWSWSSCCCSSWSWD',
  'DWCWSCKCKCSWCWD',
  'DWSWSSCCCSSWSWD',
  '..DGSSWKWSSGD..',
  '.DKWSDWCWDSWKD.',
  '..DD.DWKWD.DD..',
  '.....DWCWD.....',
  '......DDD......',
];

// #43 WIDOW WEAVER — Hourglass-marked black-widow dread-arachnid with scythe legs
const M_E43_APEX_SPIDER = [
  'D..DD.....DD..D',
  'DK.DGD...DGD.KD',
  '.DDGSWDDDWGGDD.',
  '..DGSSKKKSSGD..',
  '.DGGSWCKCWSGGD.',
  'D.DGSWCCCWSGD.D',
  '.D.DGSWKWSGD.D.',
  'D..DGD.D.DGD..D',
  '...DD..D..DD...',
];

// #44 DREAD CORVETTE — Heavy triple-prow assault carrier with dual plasma wing-bays
const M_E44_OMEGA_CRUISER = [
  '..DD..DDD..DD..',
  '.DKSDDGSGDDWKD.',
  '.DGSWDWCWDWSGD.',
  'DGSSWWCKCWWSSGD',
  'DOSWWWWCWWWWOSD',
  'DGSSSWWWWWSSSGD',
  '.DGGGSOOOSGGGD.',
  '.DGSGD.D.DGSGD.',
  '..DD...D...DD..',
];

// #45 GLITCH WRAITH — Fragmented digital glitch-silhouette with floating bit-shards
const M_E45_BINARY_PHANTOM = [
  '.DD..DDDDD..DD.',
  'DKD.DGSWSGD.DKD',
  '.D.DGSKKKSGD.D.',
  '..DGSWCCCWSGD..',
  'D.DGSWCKCWSGD.D',
  'DK.DGSSWSSGD.KD',
  '..DGD.DDD.DGD..',
  '.DKD.......DKD.',
  '.DD.........DD.',
];

// #46 AURIC CITADEL — Crowned golden temple-fortress ship with twin turret bastions
const M_E46_GOLD_BASTION = [
  '..DDD.DDD.DDD..',
  '.DKWSDWCWDSWKD.',
  '.DGSSWWKWWSSGD.',
  'DGSSSWCCCWSSSGD',
  'DKSWWCKCKCWWSKD',
  'DGSSWWWWWWWSSGD',
  'DGGGGSOOOSGGGGD',
  '.DGGDDDDDDDGGD.',
  '..DD.......DD..',
];

// #47 OBELISK ZERO — Tall stepped obsidian obelisk with levitating side rune-pillars
const M_E47_GRAV_MONOLITH = [
  '.....DDD.....',
  '....DWCWD....',
  '.D..DWKWD..D.',
  'DKD.DWCWD.DKD',
  'DGD.DWKWD.DGD',
  'DGD.DWCWD.DGD',
  'DKD.DWWWD.DKD',
  'DGD.DGWGD.DGD',
  '.D..DGOGD..D.',
  '....DGSGD....',
  '.....DDD.....',
];

// #48 HELLFIRE MANTIS — Dual blazing magma-scythe arms & horned inferno crest
const M_E48_INFERNO_MANTIS = [
  'DDD.........DDD',
  'DKWSD.....DSWKD',
  '.DGWSD.D.DSWGD.',
  '.DGSWSDWDSWSGD.',
  '..DGSWCCCWSGD..',
  '.DGSSWCKCWSSGD.',
  'DKSWSSWWWSSWSKD',
  'DD.DGSGGGSGD.DD',
  '....DGSCSGD....',
  '.....DDDDD.....',
];

// #49 FRACTAL SHARD — Shattered multi-facet kaleidoscope crystal cluster
const M_E49_PRISM_SPLITTER = [
  '....DD...DD....',
  '...DWCW.DWCW...',
  '.DDGWWSDDWWGDD.',
  'DKWSSWCKCWSSWKD',
  '.DGSSWCCCWSSGD.',
  '..DGSWWKWWGGD..',
  '.DKWDGWWWGDWKD.',
  '..DD..DWD..DD..',
  '......DDD......',
];

// #50 APEX SOUL HERALD — Iconic crowned Void-09 flagship rival with soul-heart core
const M_E50_SOUL_HERALD = [
  '.D.....D.....D.',
  'DKD...DWD...DKD',
  'DWSD.DWCWD.DSWD',
  'DGWSDWCKCWDSWGD',
  'DGSWWCCCCCWWSGD',
  '.DGSSWCCCWSSGD.',
  'DGSSSWWCWWSSSGD',
  'DKWSGGWWWGGSWKD',
  '.DGGSDWWWDGSGD.',
  '..DGD.DWD.DGD..',
  '..DD...D...DD..',
];

const ENEMY_DEFINITIONS: Omit<EnemyVariantSpec, 'index'>[] = [
  // WAVE 1+ (Tier 1)
  {
    id: 'E01_SCOUT',
    name: 'VOID WASP',
    unlockWave: 1,
    tier: 1,
    baseHp: 2,
    radius: 13,
    speed: 120,
    fireCd: 1.75,
    matrix: M_E01_SCOUT,
    palette: { W: '#FFFFFF', S: '#4ADE80', G: '#16A34A', D: '#052E16', K: '#FEF08A', C: '#FACC15', O: '#FB923C' },
    animStyle: 'wing-flap',
    movePattern: 'sine-dive',
    ability: 'aimed-shot',
    abilityLabel: 'SINE SWOOP',
    bulletColor: '#4ADE80',
    skinFx: { thrusterStyle: 'twin-lance', auraStyle: 'wing-trail', thrusterOuter: '#16A34A', thrusterCore: '#FEF08A' },
  },
  {
    id: 'E02_DRONE',
    name: 'PULSE ORB',
    unlockWave: 1,
    tier: 1,
    baseHp: 3,
    radius: 14,
    speed: 85,
    fireCd: 1.9,
    matrix: M_E02_DRONE,
    palette: { W: '#FFFFFF', S: '#38E8FF', G: '#0284C7', D: '#082F49', K: '#BAE6FD', C: '#38E8FF', O: '#FACC15' },
    animStyle: 'spin-core',
    movePattern: 'strafe-hover',
    ability: 'radial-bloom',
    abilityLabel: '6-PETAL PULSE',
    bulletColor: '#38E8FF',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'void-ring', thrusterOuter: '#0284C7', thrusterCore: '#FFFFFF' },
  },
  {
    id: 'E03_DART',
    name: 'ACID DART',
    unlockWave: 1,
    tier: 1,
    baseHp: 2,
    radius: 12,
    speed: 150,
    fireCd: 1.45,
    matrix: M_E03_DART,
    palette: { W: '#ECFCCB', S: '#A3E635', G: '#4D7C0F', D: '#1A2E05', K: '#FEF08A', C: '#84CC16', O: '#FACC15' },
    animStyle: 'hover-bob',
    movePattern: 'zigzag-hunter',
    ability: 'aimed-shot',
    abilityLabel: 'ZIGZAG STING',
    bulletColor: '#A3E635',
    skinFx: { thrusterStyle: 'plasma-needle', auraStyle: 'wing-trail', thrusterOuter: '#4D7C0F', thrusterCore: '#ECFCCB' },
  },

  // WAVE 2+ (Tier 1-2)
  {
    id: 'E04_LANCE',
    name: 'CRIMSON LANCER',
    unlockWave: 2,
    tier: 2,
    baseHp: 4,
    radius: 14,
    speed: 95,
    fireCd: 1.8,
    matrix: M_E04_LANCE,
    palette: { W: '#FFFFFF', S: '#EC4899', G: '#9D174D', D: '#500724', K: '#FBCFE8', C: '#38E8FF', O: '#FB7185' },
    animStyle: 'pulse-glow',
    movePattern: 'strafe-hover',
    ability: 'telegraph-laser',
    abilityLabel: 'SNIPER RAIL',
    bulletColor: '#EC4899',
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'wing-trail', thrusterOuter: '#EC4899', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E05_BLINKER',
    name: 'PHASE MOTH',
    unlockWave: 2,
    tier: 2,
    baseHp: 4,
    radius: 13,
    speed: 100,
    fireCd: 1.7,
    matrix: M_E05_BLINKER,
    palette: { W: '#F5D0FE', S: '#C084FC', G: '#7E22CE', D: '#2E1065', K: '#38E8FF', C: '#E879F9', O: '#F0ABFC' },
    animStyle: 'phase-flicker',
    movePattern: 'blink-skirmisher',
    ability: 'triple-fan',
    abilityLabel: 'BLINK WARP',
    bulletColor: '#E879F9',
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'chrono-ghost', thrusterOuter: '#7E22CE', thrusterCore: '#F5D0FE' },
  },
  {
    id: 'E06_SHARDER',
    name: 'MITOSIS CELL',
    unlockWave: 2,
    tier: 2,
    baseHp: 5,
    radius: 14,
    speed: 90,
    fireCd: 1.85,
    matrix: M_E06_SHARDER,
    palette: { W: '#FEF9C3', S: '#FDE047', G: '#CA8A04', D: '#422006', K: '#FFFFFF', C: '#FB923C', O: '#F59E0B' },
    animStyle: 'pulse-glow',
    movePattern: 'figure-eight',
    ability: 'splitter',
    abilityLabel: 'SPLIT ON DEATH',
    bulletColor: '#FACC15',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'bio-spores', thrusterOuter: '#CA8A04', thrusterCore: '#FEF9C3' },
  },

  // WAVE 3+
  {
    id: 'E07_CRUISER',
    name: 'EMBER CORVETTE',
    unlockWave: 3,
    tier: 2,
    baseHp: 7,
    radius: 17,
    speed: 75,
    fireCd: 1.5,
    matrix: M_E07_CRUISER,
    palette: { W: '#FFFFFF', S: '#FB923C', G: '#C2410C', D: '#431407', K: '#FEF08A', C: '#EF4444', O: '#F97316' },
    animStyle: 'hover-bob',
    movePattern: 'strafe-hover',
    ability: 'triple-fan',
    abilityLabel: '3-WAY VOLLEY',
    bulletColor: '#FB923C',
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'solar-flare', thrusterOuter: '#EA580C', thrusterCore: '#FEF08A' },
  },
  {
    id: 'E08_ORBITER',
    name: 'HALO SENTRY',
    unlockWave: 3,
    tier: 2,
    baseHp: 6,
    radius: 15,
    speed: 82,
    fireCd: 1.65,
    matrix: M_E08_ORBITER,
    palette: { W: '#FFFFFF', S: '#67E8F9', G: '#0E7490', D: '#083344', K: '#FACC15', C: '#22D3EE', O: '#38BDF8' },
    animStyle: 'ring-orbit',
    movePattern: 'orbit-stalker',
    ability: 'orbital-guard',
    abilityLabel: 'ORBITAL SHIELD',
    bulletColor: '#22D3EE',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#0E7490', thrusterCore: '#FACC15' },
  },
  {
    id: 'E09_MINER',
    name: 'IRON URCHIN',
    unlockWave: 3,
    tier: 2,
    baseHp: 6,
    radius: 15,
    speed: 72,
    fireCd: 2.0,
    matrix: M_E09_MINER,
    palette: { W: '#F8FAFC', S: '#94A3B8', G: '#475569', D: '#0F172A', K: '#EF4444', C: '#F97316', O: '#FB923C' },
    animStyle: 'pincer-snap',
    movePattern: 'strafe-hover',
    ability: 'mine-layer',
    abilityLabel: 'PROXIMITY MINES',
    bulletColor: '#F97316',
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'hex-shield', thrusterOuter: '#F97316', thrusterCore: '#FEF08A' },
  },

  // WAVE 4+
  {
    id: 'E10_PHALANX',
    name: 'AEGIS TURTLE',
    unlockWave: 4,
    tier: 2,
    baseHp: 9,
    radius: 17,
    speed: 62,
    fireCd: 1.6,
    matrix: M_E10_PHALANX,
    palette: { W: '#FFFFFF', S: '#93C5FD', G: '#1D4ED8', D: '#1E3A8A', K: '#FEF08A', C: '#38BDF8', O: '#60A5FA' },
    animStyle: 'hover-bob',
    movePattern: 'fortress-anchor',
    ability: 'frontal-shield',
    abilityLabel: 'FRONTAL ARMOR',
    bulletColor: '#60A5FA',
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#1D4ED8', thrusterCore: '#BAE6FD' },
  },
  {
    id: 'E11_SEEKER',
    name: 'HOUND SATELLITE',
    unlockWave: 4,
    tier: 2,
    baseHp: 5,
    radius: 13,
    speed: 108,
    fireCd: 1.85,
    matrix: M_E11_SEEKER,
    palette: { W: '#FFF1F2', S: '#FB7185', G: '#BE123C', D: '#4C0519', K: '#FDE047', C: '#F43F5E', O: '#FDA4AF' },
    animStyle: 'spin-core',
    movePattern: 'figure-eight',
    ability: 'homing-orb',
    abilityLabel: 'HOMING PLASMA',
    bulletColor: '#FB7185',
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'void-ring', thrusterOuter: '#BE123C', thrusterCore: '#FDE047' },
  },
  {
    id: 'E12_BOOMER',
    name: 'CRESCENT BLADE',
    unlockWave: 4,
    tier: 2,
    baseHp: 6,
    radius: 14,
    speed: 118,
    fireCd: 1.75,
    matrix: M_E12_BOOMER,
    palette: { W: '#FFFFFF', S: '#FBBF24', G: '#B45309', D: '#451A03', K: '#BAE6FD', C: '#F59E0B', O: '#FDE68A' },
    animStyle: 'wing-flap',
    movePattern: 'zigzag-hunter',
    ability: 'boomerang-arc',
    abilityLabel: 'BOOMERANG ARC',
    bulletColor: '#FBBF24',
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'wing-trail', thrusterOuter: '#D97706', thrusterCore: '#FFFFFF' },
  },

  // WAVE 5+
  {
    id: 'E13_RAMMER',
    name: 'CRIMSON JAW',
    unlockWave: 5,
    tier: 3,
    baseHp: 7,
    radius: 14,
    speed: 135,
    fireCd: 1.9,
    matrix: M_E13_RAMMER,
    palette: { W: '#FEF2F2', S: '#EF4444', G: '#991B1B', D: '#450A0A', K: '#FEF08A', C: '#FACC15', O: '#F87171' },
    animStyle: 'pincer-snap',
    movePattern: 'dash-rammer',
    ability: 'aimed-shot',
    abilityLabel: 'PREDATOR LUNGE',
    bulletColor: '#EF4444',
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'solar-flare', thrusterOuter: '#DC2626', thrusterCore: '#FEF08A' },
  },
  {
    id: 'E14_SQUID',
    name: 'NEBULA KRAKEN',
    unlockWave: 5,
    tier: 3,
    baseHp: 8,
    radius: 15,
    speed: 88,
    fireCd: 1.45,
    matrix: M_E14_SQUID,
    palette: { W: '#F0FDFA', S: '#2DD4BF', G: '#0F766E', D: '#042F2E', K: '#FACC15', C: '#5EEAD4', O: '#14B8A6' },
    animStyle: 'segmented-wave',
    movePattern: 'helix-sway',
    ability: 'spiral-stream',
    abilityLabel: 'INK SPIRAL',
    bulletColor: '#2DD4BF',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'bio-spores', thrusterOuter: '#0F766E', thrusterCore: '#5EEAD4' },
  },
  {
    id: 'E15_PHANTOM',
    name: 'WRAITH SHROUD',
    unlockWave: 5,
    tier: 3,
    baseHp: 6,
    radius: 14,
    speed: 112,
    fireCd: 1.8,
    matrix: M_E15_PHANTOM,
    palette: { W: '#E2E8F0', S: '#A855F7', G: '#581C87', D: '#090D16', K: '#38E8FF', C: '#D8B4FE', O: '#9333EA' },
    animStyle: 'phase-flicker',
    movePattern: 'orbit-stalker',
    ability: 'cloak-ambush',
    abilityLabel: 'PHASE CLOAK',
    bulletColor: '#A855F7',
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'chrono-ghost', thrusterOuter: '#7E22CE', thrusterCore: '#38E8FF' },
  },

  // WAVE 6+
  {
    id: 'E16_CRYO',
    name: 'GLACIER SPIRE',
    unlockWave: 6,
    tier: 3,
    baseHp: 8,
    radius: 15,
    speed: 80,
    fireCd: 1.7,
    matrix: M_E16_CRYO,
    palette: { W: '#FFFFFF', S: '#E0F2FE', G: '#38BDF8', D: '#0C4A6E', K: '#FFFFFF', C: '#BAE6FD', O: '#7DD3FC' },
    animStyle: 'spin-core',
    movePattern: 'strafe-hover',
    ability: 'cryo-burst',
    abilityLabel: 'CRYO SHATTER',
    bulletColor: '#BAE6FD',
    skinFx: { thrusterStyle: 'plasma-needle', auraStyle: 'prism-halo', thrusterOuter: '#38BDF8', thrusterCore: '#FFFFFF' },
  },
  {
    id: 'E17_RICOCHET',
    name: 'PINBALL CORE',
    unlockWave: 6,
    tier: 3,
    baseHp: 7,
    radius: 14,
    speed: 115,
    fireCd: 1.6,
    matrix: M_E17_RICOCHET,
    palette: { W: '#FFFFFF', S: '#FACC15', G: '#EA580C', D: '#431407', K: '#38E8FF', C: '#FDE047', O: '#FB923C' },
    animStyle: 'ring-orbit',
    movePattern: 'figure-eight',
    ability: 'ricochet-orb',
    abilityLabel: 'WALL RICOCHET',
    bulletColor: '#FDE047',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'electric-arc', thrusterOuter: '#EA580C', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E18_VAMP',
    name: 'BLOOD LEECH',
    unlockWave: 6,
    tier: 3,
    baseHp: 9,
    radius: 15,
    speed: 96,
    fireCd: 1.55,
    matrix: M_E18_VAMP,
    palette: { W: '#FFE4E6', S: '#DC2626', G: '#7F1D1D', D: '#180505', K: '#FEF08A', C: '#F43F5E', O: '#BE123C' },
    animStyle: 'segmented-wave',
    movePattern: 'zigzag-hunter',
    ability: 'regen-siphon',
    abilityLabel: 'HULL REGEN',
    bulletColor: '#F43F5E',
    skinFx: { thrusterStyle: 'twin-lance', auraStyle: 'bio-spores', thrusterOuter: '#991B1B', thrusterCore: '#FDA4AF' },
  },

  // WAVE 7+
  {
    id: 'E19_GRAV',
    name: 'SINGULARITY POD',
    unlockWave: 7,
    tier: 3,
    baseHp: 10,
    radius: 16,
    speed: 68,
    fireCd: 1.9,
    matrix: M_E19_GRAV,
    palette: { W: '#F5D0FE', S: '#8B5CF6', G: '#4C1D95', D: '#0F0720', K: '#38E8FF', C: '#C084FC', O: '#A855F7' },
    animStyle: 'pulse-glow',
    movePattern: 'fortress-anchor',
    ability: 'gravity-vortex',
    abilityLabel: 'GRAVITY WELL',
    bulletColor: '#C084FC',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#6D28D9', thrusterCore: '#38E8FF' },
  },
  {
    id: 'E20_TESLA',
    name: 'ARC WEAVER',
    unlockWave: 7,
    tier: 3,
    baseHp: 8,
    radius: 15,
    speed: 105,
    fireCd: 1.5,
    matrix: M_E20_TESLA,
    palette: { W: '#FFFFFF', S: '#38E8FF', G: '#2563EB', D: '#0F172A', K: '#FEF08A', C: '#67E8F9', O: '#3B82F6' },
    animStyle: 'jitter-warp',
    movePattern: 'strafe-hover',
    ability: 'chain-bolt',
    abilityLabel: 'CHAIN LIGHTNING',
    bulletColor: '#67E8F9',
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'electric-arc', thrusterOuter: '#2563EB', thrusterCore: '#FEF08A', trimCycle: true },
  },
  {
    id: 'E21_CROSS',
    name: 'RADIANT SERAPH',
    unlockWave: 7,
    tier: 3,
    baseHp: 8,
    radius: 15,
    speed: 92,
    fireCd: 1.65,
    matrix: M_E21_CROSS,
    palette: { W: '#FFFBEB', S: '#FCD34D', G: '#D97706', D: '#78350F', K: '#FFFFFF', C: '#FACC15', O: '#F59E0B' },
    animStyle: 'wing-flap',
    movePattern: 'orbit-stalker',
    ability: 'cross-nova',
    abilityLabel: 'SOLAR CROSS',
    bulletColor: '#FCD34D',
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'solar-flare', thrusterOuter: '#F59E0B', thrusterCore: '#FFFFFF' },
  },

  // WAVE 8+
  {
    id: 'E22_MORTAR',
    name: 'SIEGE HOWITZER',
    unlockWave: 8,
    tier: 4,
    baseHp: 11,
    radius: 17,
    speed: 65,
    fireCd: 1.95,
    matrix: M_E22_MORTAR,
    palette: { W: '#FEF3C7', S: '#B45309', G: '#78350F', D: '#271406', K: '#EF4444', C: '#F97316', O: '#FACC15' },
    animStyle: 'hover-bob',
    movePattern: 'fortress-anchor',
    ability: 'mortar-cluster',
    abilityLabel: 'CLUSTER SHELL',
    bulletColor: '#F97316',
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#B45309', thrusterCore: '#FEF08A' },
  },
  {
    id: 'E23_SKULL',
    name: 'DREAD SKULL',
    unlockWave: 8,
    tier: 4,
    baseHp: 10,
    radius: 16,
    speed: 100,
    fireCd: 1.55,
    matrix: M_E23_SKULL,
    palette: { W: '#FFFFFF', S: '#E2E8F0', G: '#64748B', D: '#090D16', K: '#EF4444', C: '#EF4444', O: '#F87171' },
    animStyle: 'jitter-warp',
    movePattern: 'blink-skirmisher',
    ability: 'twin-rail',
    abilityLabel: 'TWIN DEATH RAY',
    bulletColor: '#EF4444',
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'void-ring', thrusterOuter: '#EF4444', thrusterCore: '#FFFFFF' },
  },
  {
    id: 'E24_HYDRA_PUP',
    name: 'VIPER SERPENT',
    unlockWave: 8,
    tier: 4,
    baseHp: 9,
    radius: 15,
    speed: 120,
    fireCd: 1.4,
    matrix: M_E24_HYDRA_PUP,
    palette: { W: '#DCFCE7', S: '#22C55E', G: '#15803D', D: '#052E16', K: '#FACC15', C: '#4ADE80', O: '#86EFAC' },
    animStyle: 'segmented-wave',
    movePattern: 'sine-dive',
    ability: 'triple-fan',
    abilityLabel: 'VENOM SPREAD',
    bulletColor: '#4ADE80',
    skinFx: { thrusterStyle: 'twin-lance', auraStyle: 'bio-spores', thrusterOuter: '#15803D', thrusterCore: '#FACC15' },
  },

  // WAVE 9+
  {
    id: 'E25_WARP_LANCE',
    name: 'CHRONO LANCER',
    unlockWave: 9,
    tier: 4,
    baseHp: 9,
    radius: 14,
    speed: 125,
    fireCd: 1.5,
    matrix: M_E25_WARP_LANCE,
    palette: { W: '#FFFFFF', S: '#818CF8', G: '#4338CA', D: '#1E1B4B', K: '#38E8FF', C: '#22D3EE', O: '#A5B4FC' },
    animStyle: 'phase-flicker',
    movePattern: 'blink-skirmisher',
    ability: 'telegraph-laser',
    abilityLabel: 'BLINK SNIPER',
    bulletColor: '#818CF8',
    skinFx: { thrusterStyle: 'plasma-needle', auraStyle: 'chrono-ghost', thrusterOuter: '#4338CA', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E26_NEON_SPIDER',
    name: 'CYBER ARACHNID',
    unlockWave: 9,
    tier: 4,
    baseHp: 10,
    radius: 16,
    speed: 112,
    fireCd: 1.65,
    matrix: M_E26_NEON_SPIDER,
    palette: { W: '#FBCFE8', S: '#EC4899', G: '#701A75', D: '#1E1B4B', K: '#22D3EE', C: '#38E8FF', O: '#F472B6' },
    animStyle: 'pincer-snap',
    movePattern: 'dash-rammer',
    ability: 'mine-layer',
    abilityLabel: 'WEB MINES',
    bulletColor: '#EC4899',
    skinFx: { thrusterStyle: 'synth-bars', auraStyle: 'glitch-scan', thrusterOuter: '#EC4899', thrusterCore: '#22D3EE' },
  },
  {
    id: 'E27_PRISM_GUARD',
    name: 'DIAMOND BASTION',
    unlockWave: 9,
    tier: 4,
    baseHp: 12,
    radius: 17,
    speed: 78,
    fireCd: 1.6,
    matrix: M_E27_PRISM_GUARD,
    palette: { W: '#FFFFFF', S: '#F0ABFC', G: '#06B6D4', D: '#1E1B4B', K: '#FACC15', C: '#38E8FF', O: '#E879F9' },
    animStyle: 'ring-orbit',
    movePattern: 'orbit-stalker',
    ability: 'orbital-guard',
    abilityLabel: 'PRISM SHIELD',
    bulletColor: '#F0ABFC',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#06B6D4', thrusterCore: '#F0ABFC', iridescent: true },
  },

  // WAVE 10+
  {
    id: 'E28_PLASMA_WASP',
    name: 'HYPER HORNET',
    unlockWave: 10,
    tier: 4,
    baseHp: 8,
    radius: 14,
    speed: 148,
    fireCd: 1.35,
    matrix: M_E28_PLASMA_WASP,
    palette: { W: '#FFFFFF', S: '#FACC15', G: '#CA8A04', D: '#18181B', K: '#38E8FF', C: '#38E8FF', O: '#FDE047' },
    animStyle: 'wing-flap',
    movePattern: 'zigzag-hunter',
    ability: 'homing-orb',
    abilityLabel: 'STINGER SEEKER',
    bulletColor: '#FACC15',
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'wing-trail', thrusterOuter: '#FACC15', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E29_VOID_SQUALL',
    name: 'TEMPEST RING',
    unlockWave: 10,
    tier: 4,
    baseHp: 11,
    radius: 16,
    speed: 95,
    fireCd: 1.4,
    matrix: M_E29_VOID_SQUALL,
    palette: { W: '#E0F2FE', S: '#0EA5E9', G: '#1E3A8A', D: '#090D16', K: '#FFFFFF', C: '#38E8FF', O: '#7DD3FC' },
    animStyle: 'spin-core',
    movePattern: 'figure-eight',
    ability: 'spiral-stream',
    abilityLabel: 'CYCLONE SPIRAL',
    bulletColor: '#38E8FF',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#0EA5E9', thrusterCore: '#FFFFFF' },
  },
  {
    id: 'E30_SHELL_TANK',
    name: 'TITAN TORTOISE',
    unlockWave: 10,
    tier: 4,
    baseHp: 15,
    radius: 18,
    speed: 58,
    fireCd: 1.75,
    matrix: M_E30_SHELL_TANK,
    palette: { W: '#ECFDF5', S: '#10B981', G: '#047857', D: '#022C22', K: '#FACC15', C: '#34D399', O: '#6EE7B7' },
    animStyle: 'hover-bob',
    movePattern: 'fortress-anchor',
    ability: 'frontal-shield',
    abilityLabel: 'HEAVY DEFLECT',
    bulletColor: '#34D399',
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#047857', thrusterCore: '#FACC15' },
  },

  // WAVE 11+
  {
    id: 'E31_SPECTRAL_SCYTHE',
    name: 'REAPER BLADE',
    unlockWave: 11,
    tier: 4,
    baseHp: 10,
    radius: 15,
    speed: 130,
    fireCd: 1.45,
    matrix: M_E31_SPECTRAL_SCYTHE,
    palette: { W: '#F8FAFC', S: '#94A3B8', G: '#334155', D: '#020617', K: '#EF4444', C: '#EF4444', O: '#DC2626' },
    animStyle: 'phase-flicker',
    movePattern: 'orbit-stalker',
    ability: 'boomerang-arc',
    abilityLabel: 'SOUL SCYTHE',
    bulletColor: '#EF4444',
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'chrono-ghost', thrusterOuter: '#DC2626', thrusterCore: '#F8FAFC' },
  },
  {
    id: 'E32_SOLAR_MOTH',
    name: 'CORONA SERAPH',
    unlockWave: 11,
    tier: 4,
    baseHp: 11,
    radius: 15,
    speed: 108,
    fireCd: 1.5,
    matrix: M_E32_SOLAR_MOTH,
    palette: { W: '#FFFBEB', S: '#FB923C', G: '#DC2626', D: '#450A0A', K: '#FEF08A', C: '#FACC15', O: '#F97316' },
    animStyle: 'wing-flap',
    movePattern: 'figure-eight',
    ability: 'cross-nova',
    abilityLabel: 'FLARE CROSS',
    bulletColor: '#FB923C',
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'solar-flare', thrusterOuter: '#DC2626', thrusterCore: '#FEF08A', trimCycle: true },
  },
  {
    id: 'E33_HIVE_POD',
    name: 'BROOD CAPSULE',
    unlockWave: 11,
    tier: 4,
    baseHp: 12,
    radius: 16,
    speed: 78,
    fireCd: 1.75,
    matrix: M_E33_HIVE_POD,
    palette: { W: '#ECFCCB', S: '#84CC16', G: '#3F6212', D: '#1A2E05', K: '#F43F5E', C: '#A3E635', O: '#BEF264' },
    animStyle: 'pulse-glow',
    movePattern: 'strafe-hover',
    ability: 'splitter',
    abilityLabel: 'BROOD SPLIT',
    bulletColor: '#84CC16',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'bio-spores', thrusterOuter: '#3F6212', thrusterCore: '#F43F5E' },
  },

  // WAVE 12+
  {
    id: 'E34_ABYSS_SQUID',
    name: 'ABYSSAL NAUTILUS',
    unlockWave: 12,
    tier: 4,
    baseHp: 12,
    radius: 16,
    speed: 92,
    fireCd: 1.45,
    matrix: M_E34_ABYSS_SQUID,
    palette: { W: '#E0E7FF', S: '#6366F1', G: '#312E81', D: '#090D16', K: '#38E8FF', C: '#A5B4FC', O: '#818CF8' },
    animStyle: 'segmented-wave',
    movePattern: 'orbit-stalker',
    ability: 'gravity-vortex',
    abilityLabel: 'DEEP TIDE PULL',
    bulletColor: '#818CF8',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#312E81', thrusterCore: '#38E8FF' },
  },
  {
    id: 'E35_STORM_CORE',
    name: 'THUNDER MONOLITH',
    unlockWave: 12,
    tier: 4,
    baseHp: 13,
    radius: 16,
    speed: 86,
    fireCd: 1.4,
    matrix: M_E35_STORM_CORE,
    palette: { W: '#FFFFFF', S: '#FACC15', G: '#0284C7', D: '#082F49', K: '#FFFFFF', C: '#38E8FF', O: '#FDE047' },
    animStyle: 'jitter-warp',
    movePattern: 'strafe-hover',
    ability: 'chain-bolt',
    abilityLabel: 'VOLT SURGE',
    bulletColor: '#FDE047',
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'electric-arc', thrusterOuter: '#0284C7', thrusterCore: '#FDE047', trimCycle: true },
  },
  {
    id: 'E36_CRYSTAL_HEX',
    name: 'FROST RELIC',
    unlockWave: 12,
    tier: 4,
    baseHp: 11,
    radius: 15,
    speed: 98,
    fireCd: 1.55,
    matrix: M_E36_CRYSTAL_HEX,
    palette: { W: '#FFFFFF', S: '#A5F3FC', G: '#0891B2', D: '#083344', K: '#FFFFFF', C: '#67E8F9', O: '#22D3EE' },
    animStyle: 'spin-core',
    movePattern: 'figure-eight',
    ability: 'cryo-burst',
    abilityLabel: 'ICE NOVA',
    bulletColor: '#67E8F9',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#0891B2', thrusterCore: '#FFFFFF' },
  },

  // WAVE 13-15 (Tier 5 Elite)
  {
    id: 'E37_VOID_GHOST',
    name: 'NULL SPECTRE',
    unlockWave: 13,
    tier: 5,
    baseHp: 12,
    radius: 15,
    speed: 122,
    fireCd: 1.45,
    matrix: M_E37_VOID_GHOST,
    palette: { W: '#FFFFFF', S: '#CBD5E1', G: '#475569', D: '#020617', K: '#38E8FF', C: '#38E8FF', O: '#94A3B8' },
    animStyle: 'phase-flicker',
    movePattern: 'blink-skirmisher',
    ability: 'cloak-ambush',
    abilityLabel: 'SHADOW BLINK',
    bulletColor: '#38E8FF',
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'chrono-ghost', thrusterOuter: '#475569', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E38_CRIMSON_SKULL',
    name: 'HELLHOUND SKULL',
    unlockWave: 13,
    tier: 5,
    baseHp: 14,
    radius: 17,
    speed: 116,
    fireCd: 1.35,
    matrix: M_E38_CRIMSON_SKULL,
    palette: { W: '#FEF2F2', S: '#F87171', G: '#991B1B', D: '#2A0505', K: '#FACC15', C: '#EF4444', O: '#FB923C' },
    animStyle: 'pincer-snap',
    movePattern: 'dash-rammer',
    ability: 'mortar-cluster',
    abilityLabel: 'HELLFIRE BURST',
    bulletColor: '#F87171',
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'solar-flare', thrusterOuter: '#991B1B', thrusterCore: '#FACC15' },
  },
  {
    id: 'E39_BOUNCE_PRISM',
    name: 'MIRROR KINETIC',
    unlockWave: 14,
    tier: 5,
    baseHp: 13,
    radius: 15,
    speed: 118,
    fireCd: 1.4,
    matrix: M_E39_BOUNCE_PRISM,
    palette: { W: '#FFFFFF', S: '#F472B6', G: '#DB2777', D: '#500724', K: '#FEF08A', C: '#38E8FF', O: '#F9A8D4' },
    animStyle: 'ring-orbit',
    movePattern: 'orbit-stalker',
    ability: 'ricochet-orb',
    abilityLabel: 'MIRROR BOUNCE',
    bulletColor: '#F472B6',
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'prism-halo', thrusterOuter: '#DB2777', thrusterCore: '#38E8FF', iridescent: true },
  },
  {
    id: 'E40_DARK_LANCE',
    name: 'OBSIDIAN VALKYRIE',
    unlockWave: 14,
    tier: 5,
    baseHp: 13,
    radius: 15,
    speed: 132,
    fireCd: 1.4,
    matrix: M_E40_DARK_LANCE,
    palette: { W: '#E2E8F0', S: '#475569', G: '#1E293B', D: '#020617', K: '#F43F5E', C: '#EC4899', O: '#A855F7' },
    animStyle: 'wing-flap',
    movePattern: 'zigzag-hunter',
    ability: 'twin-rail',
    abilityLabel: 'DUAL VOID RAIL',
    bulletColor: '#EC4899',
    skinFx: { thrusterStyle: 'plasma-needle', auraStyle: 'wing-trail', thrusterOuter: '#A855F7', thrusterCore: '#F43F5E' },
  },
  {
    id: 'E41_VAMPIRE_VIPER',
    name: 'NOSFERATU COIL',
    unlockWave: 15,
    tier: 5,
    baseHp: 15,
    radius: 16,
    speed: 112,
    fireCd: 1.35,
    matrix: M_E41_VAMPIRE_VIPER,
    palette: { W: '#FFFFFF', S: '#E11D48', G: '#881337', D: '#1F030B', K: '#FACC15', C: '#FB7185', O: '#BE123C' },
    animStyle: 'segmented-wave',
    movePattern: 'figure-eight',
    ability: 'regen-siphon',
    abilityLabel: 'CRIMSON SIPHON',
    bulletColor: '#FB7185',
    skinFx: { thrusterStyle: 'twin-lance', auraStyle: 'bio-spores', thrusterOuter: '#E11D48', thrusterCore: '#FACC15' },
  },
  {
    id: 'E42_ASTRAL_STAR',
    name: 'NOVA SERAPHIM',
    unlockWave: 15,
    tier: 5,
    baseHp: 14,
    radius: 16,
    speed: 105,
    fireCd: 1.35,
    matrix: M_E42_ASTRAL_STAR,
    palette: { W: '#FFFFFF', S: '#FDE047', G: '#7C3AED', D: '#2E1065', K: '#38E8FF', C: '#FACC15', O: '#C084FC' },
    animStyle: 'spin-core',
    movePattern: 'strafe-hover',
    ability: 'radial-bloom',
    abilityLabel: 'STARBLOOM RING',
    bulletColor: '#FDE047',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'solar-flare', thrusterOuter: '#7C3AED', thrusterCore: '#FDE047', iridescent: true },
  },

  // WAVE 16-20 (Tier 5 Apex)
  {
    id: 'E43_APEX_SPIDER',
    name: 'WIDOW WEAVER',
    unlockWave: 16,
    tier: 5,
    baseHp: 15,
    radius: 16,
    speed: 124,
    fireCd: 1.4,
    matrix: M_E43_APEX_SPIDER,
    palette: { W: '#FEF2F2', S: '#EF4444', G: '#18181B', D: '#09090B', K: '#FACC15', C: '#EF4444', O: '#DC2626' },
    animStyle: 'pincer-snap',
    movePattern: 'blink-skirmisher',
    ability: 'mine-layer',
    abilityLabel: 'CLUSTER MINES',
    bulletColor: '#EF4444',
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'hex-shield', thrusterOuter: '#DC2626', thrusterCore: '#FACC15' },
  },
  {
    id: 'E44_OMEGA_CRUISER',
    name: 'DREAD CORVETTE',
    unlockWave: 16,
    tier: 5,
    baseHp: 18,
    radius: 18,
    speed: 82,
    fireCd: 1.35,
    matrix: M_E44_OMEGA_CRUISER,
    palette: { W: '#FFFFFF', S: '#A855F7', G: '#581C87', D: '#1E1B4B', K: '#FACC15', C: '#38E8FF', O: '#EC4899' },
    animStyle: 'pulse-glow',
    movePattern: 'fortress-anchor',
    ability: 'mortar-cluster',
    abilityLabel: 'SIEGE SALVO',
    bulletColor: '#EC4899',
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'void-ring', thrusterOuter: '#581C87', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E45_BINARY_PHANTOM',
    name: 'GLITCH WRAITH',
    unlockWave: 17,
    tier: 5,
    baseHp: 14,
    radius: 15,
    speed: 132,
    fireCd: 1.3,
    matrix: M_E45_BINARY_PHANTOM,
    palette: { W: '#DCFCE7', S: '#22C55E', G: '#14532D', D: '#022C22', K: '#FFFFFF', C: '#4ADE80', O: '#86EFAC' },
    animStyle: 'jitter-warp',
    movePattern: 'blink-skirmisher',
    ability: 'cloak-ambush',
    abilityLabel: 'BINARY GLITCH',
    bulletColor: '#4ADE80',
    skinFx: { thrusterStyle: 'synth-bars', auraStyle: 'glitch-scan', thrusterOuter: '#22C55E', thrusterCore: '#FFFFFF', trimCycle: true },
  },
  {
    id: 'E46_GOLD_BASTION',
    name: 'AURIC CITADEL',
    unlockWave: 17,
    tier: 5,
    baseHp: 20,
    radius: 18,
    speed: 65,
    fireCd: 1.45,
    matrix: M_E46_GOLD_BASTION,
    palette: { W: '#FFFFFF', S: '#FACC15', G: '#A16207', D: '#422006', K: '#38E8FF', C: '#FEF08A', O: '#F59E0B' },
    animStyle: 'ring-orbit',
    movePattern: 'fortress-anchor',
    ability: 'orbital-guard',
    abilityLabel: 'GILDED AEGIS',
    bulletColor: '#FACC15',
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#A16207', thrusterCore: '#38E8FF', iridescent: true },
  },
  {
    id: 'E47_GRAV_MONOLITH',
    name: 'OBELISK ZERO',
    unlockWave: 18,
    tier: 5,
    baseHp: 19,
    radius: 17,
    speed: 74,
    fireCd: 1.4,
    matrix: M_E47_GRAV_MONOLITH,
    palette: { W: '#FFFFFF', S: '#38E8FF', G: '#1E293B', D: '#020617', K: '#EC4899', C: '#38E8FF', O: '#818CF8' },
    animStyle: 'pulse-glow',
    movePattern: 'orbit-stalker',
    ability: 'gravity-vortex',
    abilityLabel: 'ZERO-G CORE',
    bulletColor: '#38E8FF',
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#818CF8', thrusterCore: '#38E8FF', trimCycle: true },
  },
  {
    id: 'E48_INFERNO_MANTIS',
    name: 'HELLFIRE MANTIS',
    unlockWave: 18,
    tier: 5,
    baseHp: 15,
    radius: 15,
    speed: 138,
    fireCd: 1.3,
    matrix: M_E48_INFERNO_MANTIS,
    palette: { W: '#FEF08A', S: '#F97316', G: '#B91C1C', D: '#2A0505', K: '#FFFFFF', C: '#FACC15', O: '#EF4444' },
    animStyle: 'pincer-snap',
    movePattern: 'dash-rammer',
    ability: 'cross-nova',
    abilityLabel: 'MAGMA SCYTHE',
    bulletColor: '#F97316',
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'solar-flare', thrusterOuter: '#B91C1C', thrusterCore: '#FEF08A' },
  },
  {
    id: 'E49_PRISM_SPLITTER',
    name: 'FRACTAL SHARD',
    unlockWave: 19,
    tier: 5,
    baseHp: 16,
    radius: 16,
    speed: 112,
    fireCd: 1.35,
    matrix: M_E49_PRISM_SPLITTER,
    palette: { W: '#FFFFFF', S: '#F472B6', G: '#38E8FF', D: '#1E1B4B', K: '#FACC15', C: '#FACC15', O: '#A855F7' },
    animStyle: 'spin-core',
    movePattern: 'figure-eight',
    ability: 'splitter',
    abilityLabel: 'FRACTAL SPLIT',
    bulletColor: '#F472B6',
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#38E8FF', thrusterCore: '#F472B6', iridescent: true },
  },
  {
    id: 'E50_SOUL_HERALD',
    name: 'APEX SOUL HERALD',
    unlockWave: 20,
    tier: 5,
    baseHp: 22,
    radius: 18,
    speed: 115,
    fireCd: 1.2,
    matrix: M_E50_SOUL_HERALD,
    palette: { W: '#FFFFFF', S: '#38E8FF', G: '#7C3AED', D: '#090D16', K: '#FACC15', C: '#EC4899', O: '#FACC15' },
    animStyle: 'ring-orbit',
    movePattern: 'orbit-stalker',
    ability: 'homing-orb',
    abilityLabel: 'SOUL SEEKERS',
    bulletColor: '#EC4899',
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'prism-halo', thrusterOuter: '#7C3AED', thrusterCore: '#38E8FF', iridescent: true, trimCycle: true },
  },
];

export const ENEMY_VARIANTS: EnemyVariantSpec[] = ENEMY_DEFINITIONS.map((spec, idx) => ({
  index: idx + 1,
  ...spec,
}));

export function getEnemyPoolForWave(wave: number): EnemyVariantSpec[] {
  const unlocked = ENEMY_VARIANTS.filter((e) => e.unlockWave <= wave);
  return unlocked.length > 0 ? unlocked : ENEMY_VARIANTS.slice(0, 3);
}

// =============================================================================
// 20 HIGH-DETAIL SCULPTED BOSS MATRICES (18-20 cols x 11-12 rows, uniform widths)
// =============================================================================

const B_LEVIATHAN = [
  'DD....................DD',
  'DSSD..................DS',
  'DSWWSD....DDDDDD....DSWS',
  '.DSSWWSD.SWWWWWWS.DSWSSD',
  '..DGSSWWDCCCCCCCCDWWSSGD',
  '...DGGSSWWKKKKKKWWSSGGD.',
  '....DDGGSSCCCCCCSSGGDD..',
  '......DDDSSSSSSSSDDD....',
  '........DSW.CC.WSD......',
  '.......DC...DD...CD.....',
  '......CC..........CC....',
];

const B_SERAPH = [
  '........DDDDD........',
  '......DDWCCCWDD......',
  '....DD..DWKWD..DD....',
  '.WWSD....DWD....DSWW.',
  'WWSSWD.DSWWWS..DWSSWW',
  '.DSSWWDWWCCCWWDWWSSD.',
  '..DGGWWWCWKWCWWWGGD..',
  '....DDGSWWCWWSGDD....',
  '...WWSD.DWKWD.DSWW...',
  '..WW....DWCWD....WW..',
  '........DWCWD........',
  '.........DWD.........',
  '.........DWD.........',
  '..........W..........',
  '..........D..........',
];

const B_MONARCH = [
  '.........D.........',
  '........DWD........',
  '..D....DWCWD....D..',
  '.DWD..DSWKWSD..DWD.',
  '..DWSDSSCCCWSDWSD..',
  '...DWWWCWWWSCWWD...',
  'D..DGSWWCKCWWSGD..D',
  'WWD.DGSWCCCWSGD.DWW',
  '.WWSSDWWCKCWWWDSSW.',
  'WWD.DGSWCCCWSGD.DWW',
  'D..DGSWWCKCWWSGD..D',
  '...DWWWCWWWSCWWD...',
  '..DWSDSSCCCWSDWSD..',
  '.DWD..DSWKWSD..DWD.',
  '..D....DWCWD....D..',
  '........DWD........',
  '.........D.........',
];

const B_CHRONO = [
  '..DDDDDDDDDDDDD..',
  '.DWCCCCCCCCCCCWD.',
  'DWWSSKKKKKKKSSWWD',
  '.DGGSWWWWWWWWSGD.',
  '..DDGGSSCCCSSGDD.',
  '....DDGWCKCWGD...',
  '......DWCCCWD....',
  '.......DWKWD.....',
  '......DWCCCWD....',
  '....DDGWCKCWGD...',
  '..DDGGSSCCCSSGDD.',
  '.DGGSWWWWWWWWSGD.',
  'DWWSSKKKKKKKSSWWD',
  '.DWCCCCCCCCCCCWD.',
  '..DDDDDDDDDDDDD..',
];

const B_JUGGERNAUT = [
  '..DDDD............DDDD..',
  '.DKOOKD..DDDDDD..DKOOKD.',
  '.DGGGGSDSSSSSSSSDSGGGGD.',
  'DGSSSSSWCCCCCCCCWSSSSSGD',
  'DSOKKKKKWWWWWWWWKKKKKOSD',
  'DGGGGGGCCCCCCCCCCGGGGGGD',
  'DDDDGGSSWWWWWWWWSSGGDDDD',
  '...DGGOO.KKKKKK.OOGGD...',
  '...DGGG..DDDDDD..GGGD...',
  '...DDD............DDD...',
];

const B_HYDRA = [
  '.DDD.....DDDD.....DDD.',
  'DKCKD...DWCWCD...DKCKD',
  'DSWWD...DSWKWD...DWWSD',
  '.DGSD....DGSD....DSGD.',
  '..DSSD...DSSD...DSSD..',
  '...DSSSDDSSWSDDSSSD...',
  '....DGGSWCCCCWSGGD....',
  '.....DGGSWWWWSGGD.....',
  '......DDGSSSSGDD......',
  '.......DGSCCSGD.......',
  '........DGWGGD........',
  '.........DGSD.........',
  '........DGSD..........',
  '.......DSGD...........',
  '.......DDD............',
];

const B_REAPER = [
  '.....DDDDDDDDDDDDDDD.',
  '...DDSSSSSSSSSSSSWCCD',
  '..DSWWWWWWWWWWKKKKWCD',
  '.DSWWSSDDDDDDDDWWCCCD',
  'DSWSD....DDDD....DDD.',
  'DSWD...DDGGGGDD......',
  'DCW...DGWKKKKWGD.....',
  'DCW..DGSWCCCCWSGD....',
  'DCW..DGGSWWWWSGGD....',
  '.DC...DDGSSSSGDD.....',
  '..C....DGSCCSGD......',
  '........DGGGGD.......',
  '.........DGGD........',
  '..........DD.........',
];

const B_TESLA = [
  'K..DDD........DDD..K',
  'W.DWCWD......DWCWD.W',
  '.DDWKWD......DWKWDD.',
  '.DGSWSDCCCCCCDSWSGD.',
  '.DGSWWKKKKKKKKWWSGD.',
  '.DGSWSD..WW..DSWSGD.',
  '.DGSWSDCCCCCCDSWSGD.',
  '.DGGSSD..KK..DSSGGD.',
  '.DGGSSDCCCCCCDSSGGD.',
  '.DGSSGD......DGSSGD.',
  '.DGSSGD......DGSSGD.',
  '.DGGGGD......DGGGGD.',
  '..DDDD........DDDD..',
];

const B_MATRIARCH = [
  'D........DDDD........D',
  '.D..D...DGWWGD...D..D.',
  '..DDKD.DGWCCWGD.DKDD..',
  'D..DGSDGSWKKWSGDSGD..D',
  '.DDGGSWWCCCCCCWWSGGDD.',
  '..DGGSSWWWWWWWWSSGGD..',
  'D.DGGSWWCCCCCCWWSGGD.D',
  '.DD.DGGSWWWWWWSGGD.DD.',
  '....DDGGSSCCSSGGDD....',
  '..D..DDDGGGGGGDDD..D..',
  '.DKD....DGGGGD....DKD.',
  'D.......D.CC.D.......D',
  '.........DDDD.........',
];

const B_PRISM = [
  '.........D.........',
  '........DWD........',
  '.......DWCWD.......',
  '......DWSDWSD......',
  '.....DWS...SWD.....',
  '....DWS..C..SWD....',
  '...DWS..CWK..SWD...',
  '..DWS..CWWWC..SWD..',
  '.DWS..CWKKKWC..SWD.',
  '..DWS..CWWWC..SWD..',
  '...DWS..KWK..SWD...',
  '....DWS..C..SWD....',
  '.....DWS...SWD.....',
  '......DWSDWSD......',
  '.......DWCWD.......',
  '........DWD........',
  '.........D.........',
];

const B_COLOSSUS = [
  '.....DDDDDDDDDD.....',
  '...DDWWWWWWWWWWDD...',
  '..DSGGGGKKKKGGGGSD..',
  '.DSG..DCCCCCCCD..GSD',
  'DSG..DWWWWWWWWWD..GS',
  'DSG.DWKKKKKKKKKWD.GS',
  'DSG.DWCCCCCCCCCWD.GS',
  'DSG..DWWWWWWWWWD..GS',
  '.DSG..DCCCCCCCD..GSD',
  '..DSGGGGKKKKGGGGSD..',
  '...DDSSSSSSSSSSDD...',
  '.....DDDDDDDDDD.....',
];

const B_MAGMA = [
  '....RR..........RR....',
  '...RYYR........RYYR...',
  '..RYSSYR..DD..RYSSYR..',
  '..DSSWWD.DYYD.DWWSSD..',
  '.DGGGWWSDWCCWDSWWGGGD.',
  'DGGGSSWWCCCCCCWWSSGGGD',
  'DGGSSOKKKKKKKKKKOSSGGD',
  'DGGGGSSWWWWWWWWSSGGGGD',
  'DDGGGGDDDDDDDDDDGGGGDD',
  '.DDDDD..RRRRRR..DDDDD.',
  '........RYYYYR........',
  '.........RRRR.........',
];

const B_BINARY = [
  'CC..DDD..CCCC..DDD..CC',
  '....DWD..WWWW..DWD....',
  '.CC.DGD.SWWWWS.DGD.CC.',
  '.WW.DKD.SWKCKS.DKD.WW.',
  '....DGD.SWCCCS.DGD....',
  'CC..DGD..SSSS..DGD..CC',
  '.GG.DGD.WWWWWW.DGD.GG.',
  '.KK.DKD.CCCCCC.DKD.KK.',
  '....DGD.DDDDDD.DGD....',
  'CC..DWD...CC...DWD..CC',
  '....DDD...CC...DDD....',
  '..........DD..........',
];

const B_VALKYRIE = [
  '..........DD..........',
  '.........DWW..........',
  '........DWWWD.........',
  '.......DSWCWSD........',
  '..W...DSWWKWWSD...W...',
  '.WW..DSWWCCCWWSD..WW..',
  'SWW.DSWWSWWWWSWSD.WWS.',
  'DSSWDSSGGGGGGSSWDWSSD.',
  '.DGGSWWWWWWWWWWWSGGD..',
  '..DDGGSSCCCCCCSSGGDD..',
  '....DD..DWKWD..DD.....',
  '........DWCWD.........',
  '.........DWD..........',
  '.........DWD..........',
  '..........W...........',
];

const B_GRAVITON = [
  '.....CCCCCCCCCC.....',
  '...CCWWWWWWWWWWCC...',
  '..CWSDDDDDDDDDDSWC..',
  '.CWS..CCCCCCCC..SWC.',
  'CWS..CKKKKKKKKC..SWC',
  'CW..D..........D..WC',
  'CW..D....PP....D..WC',
  'CW..D...PWWP...D..WC',
  'CW..D....PP....D..WC',
  'CW..D..........D..WC',
  'CWS..CKKKKKKKKC..SWC',
  '.CWS..CCCCCCCC..SWC.',
  '..CWSDDDDDDDDDDSWC..',
  '...CCWWWWWWWWWWCC...',
  '.....CCCCCCCCCC.....',
];

const B_ECLIPSE = [
  '.....CCCCCCCCCC....',
  '...CCWWWWWWWWWWCC..',
  '..CWSSDDDDDDDDDWC..',
  '.CWS....RRRRR......',
  'CWS....RWWWWWR.....',
  'CW....RWKKKKKWR....',
  'CW....RWCWWWCKR....',
  'CW....RWKKKKKWR....',
  'CWS....RWWWWWR.....',
  '.CWS....RRRRR......',
  '..CWSSDDDDDDDDDWC..',
  '...CCWWWWWWWWWWCC..',
  '.....CCCCCCCCCC....',
];

const B_SPHINX = [
  '..........W..........',
  '.........DWD.........',
  '........DWCWD........',
  '.......DSWKWSD.......',
  '......DSWWCWWSD......',
  '.....DSWWKKKWWSD.....',
  '....DGSWCCCCCWSGD....',
  '...DGGSWWWWWWWWSGD...',
  '.DDGGSSKKKKKKKKSSGDD.',
  'DCCGGSWWWWWWWWWWSGGCC',
  '.DDGGGGCCCCCCCCGGGGD.',
  '....DDDDSSSSSSDDDD...',
  '........DWWWW........',
  '.........CCCC........',
];

const B_STARFORGE = [
  'DDDDDDDDDDDDDDDDDDDDDD',
  'DGGGGWWWWWWWWWWWWGGGGD',
  '.DDGGSSKKKKKKKKSSGGDD.',
  '...DDGSCCCCCCCCSGDD...',
  '.....DGWWWWWWWWGD.....',
  '.....DGWCCCCCCWGD.....',
  '.....DGWCKKKKCWGD.....',
  '.....DGWWWWWWWWGD.....',
  '...DDGGSSSSSSSSGGDD...',
  '.DDGGSOOOOOOOOOSGGDD..',
  'DGGGGWWWWWWWWWWWWGGGGD',
  'DDDDDDDDDDDDDDDDDDDDDD',
];

const B_KRAKEN = [
  '......DDDDDDDD......',
  '....DDSSSSSSSSDD....',
  '...DGSWWWWWWWWGGD...',
  '..DGSWKKKKKKKKWSGD..',
  '..DGWCCCCCCCCCCWGD..',
  '..DGSWCCCCCCCCWSGD..',
  '...DDGGGGGGGGGGDD...',
  '..DS.DS.DS..SD.SD.S.',
  '.DS..D..DS..SD..D..S',
  'DS..DS..D....D..SD.D',
  'D...D..DS....SD..D..',
  '.C.....D......D....C',
  '........C....C......',
];

const B_SOULBREAKER = [
  '..CC....DDDD....CC..',
  '.CWWD..DWCCWD..DWWC.',
  'CWSWWSDWCCCCWDSWWCWC',
  'CKSWWWWWCCCCWWWWWSKC',
  '.CCSSWWWWKKWWWWSSCC.',
  '..PPGGSWCCCCCWSGGPP.',
  '...PPGGSWCCCWSGGPP..',
  '....DDGGSWCWSGGDD...',
  '.....DDGGSWGSGGD....',
  '......DDGSCSGDD.....',
  '.......DDGWGGD......',
  '........DDGDD.......',
  '.........DDD........',
];

const B_TEMPEST = [
  '..DDDDDDDDDDDDDDDDDDDD..',
  '.DGGGGSSWWWWWWWWSSGGGGD.',
  'DGGSSWWCCCCCCCCCCWWSSGGD',
  '.DDGWWKKKKKKKKKKKKWWGDD.',
  '..DGGSSWWWWWWWWWWSSGGD..',
  '...DDD.C...YY...C.DDD...',
  '......C...YWWY...C......',
  '.....C...YY..YY...C.....',
  '....C...Y......Y...C....',
  '...Y..............Y.....',
];

const B_GLACIAL = [
  '......DDDDDDD......',
  '....DDWWWWWWWDD....',
  '...DGSWCCCCCCWSD...',
  '..DGSWKKKKKKKKWSD..',
  '...DDDGGGGGGSSSD...',
  '.......DDDDGSSSD...',
  '......DDGSWWWWSD...',
  '....DDGSWWCCCCSD...',
  '...DGSWWKKKKWSD....',
  '..DGSWWCCCCWSD.....',
  '..DGSWWSSGGDD......',
  '...DDGSWWSD........',
  '.....DGSWWSD.......',
  '......DGSWSD.......',
  '.......DGSWD.......',
  '........DWD........',
  '.........D.........',
];

const B_CHRONO_REAPER = [
  'WW................WW',
  'WCCD............DCCW',
  '.SSWD..........DWSS.',
  '..SSWD..CCCC..DWSS..',
  '...SSWDWKKKKWDWSS...',
  '....SSWCCCCCCWSS....',
  '.....DWKKKKKKWD.....',
  '......DWWCCWWD......',
  '.....DWKKKKKKWD.....',
  '....SSWCCCCCCWSS....',
  '...SSWDWKKKKWDWSS...',
  '..SSWD..CCCC..DWSS..',
  '.SSWD..........DWSS.',
  'WCCD............DCCW',
  'WW................WW',
];

const B_VALKYRIE_II = [
  '.WW..............WW.',
  'DWWSD..........DSWWD',
  'DSWWD..........DWWSD',
  'DSWSSD...DD...DSSWSD',
  'DSWKWSD.DKKD.DSWKWSD',
  'DSWCCWSDWCCWSDWCCWSD',
  'DGGSWWWWWWWWWWWWSGGD',
  'DGGSSGGGGGGGGGGSSGGD',
  '.DGSD..DDDDDD..DSGD.',
  '.DWD............DWD.',
  '.DCD............DCD.',
  '..D..............D..',
];

const B_HIVE_MOTHER = [
  '....WW..........WW....',
  '..WWWWSD......DSWWWW..',
  '.WWWWWSSD.DD.DSSWWWWW.',
  'WWWWWSSSWDKKDWSSSWWWWW',
  '.DDDDGGSWCCCCWSGGDDDD.',
  '...DDGGSWWWWWWSGGDD...',
  '..DGGSWWCCCCCCWWSGGD..',
  '..DGGSWWWWWWWWWWSGGD..',
  '...DGGSWWKKKKWWSGGD...',
  '....DDGGSSSSSSGGDD....',
  '.....DDGGGGGGGGDD.....',
  '.......DDPPPPDD.......',
  '.........DDDD.........',
];

const B_QUANTUM_MIRAGE = [
  '..DD......DD......DD..',
  '.DWCWD...DWWWD...DWCWD',
  'DWSKWSD.DWCWCWD.DWSKWS',
  'DWCWCWSDWKCKCKWSDWCWCW',
  'DWSKWSD.DWCWCWD.DWSKWS',
  '.DWCWD...DWWWD...DWCWD',
  '..DD......DWD......DD.',
  '..CC......DWD......CC.',
  '..........CCC.........',
];

const B_DREAD_ENGINE = [
  'DDDD..DDDD..DDDD..DDDD',
  'DKOKD.DKOKD.DKOKD.DKOK',
  'DGGGD.DGGGD.DGGGD.DGGG',
  'DGGGSDGGGGSDGGGGSDGGGD',
  'DGSSWWWWWWWWWWWWWWSSGD',
  'DGSWKKKKCCCCCCKKKKWSGD',
  'DGGSWWWWWWWWWWWWWWSGGD',
  'DDDDGGSSDDDDDDSSGGDDDD',
  '...DGGS..RRRR..SGGD...',
  '...DDD..........DDD...',
];

const B_COMET_WYRM = [
  '.......DDDDD.......',
  '.....DDWWWWWDD.....',
  '....DWWCCCCCCWWD...',
  '...DWWKKKKKKKKWWD..',
  '..DGSWWWWWWWWWWSD..',
  '.DGGSSCCCCCCCCSSGD.',
  'DGGGSSWWWWWWWWSSGGD',
  '.DDGGSDDDDDDDDGGDD.',
  '..OOR..........ROO.',
  '.OOR............ROO',
  '.RR..............RR',
];

const B_GRAVITY_SOVEREIGN = [
  'PP......DDDDD......PP',
  'PWD....DWCWCWD....DWP',
  'PWD...DWWKKKWWD...DWP',
  'PWD..DWWCCCCCWWD..DWP',
  '.D...DGSWWWWWSGD...D.',
  '.....DDGSCCCWSGD.....',
  'PP....DDGSWSGDD....PP',
  'PWD....DDGWGD.....DWP',
  'PWD.....DDGDD.....DWP',
  '.D.......DDD.......D.',
];

const B_GLITCH_VIRUS = [
  'CC...DDDDD......CC...',
  '.C..DGWWWSGD..CC..R..',
  '...DGSWKKKWSGD..R....',
  'C.DGSWCCCCCWSGDR..CC.',
  '..DGSSWWWWWWSSGD.....',
  '.C.DGGDDDDDDGGD..R.C.',
  '...DGSWCCCCWSGD......',
  '.R..DGSSWWSSGD..CC...',
  '....DD..DD..DD.....R.',
  '..CC........RR.......',
];

const B_GEMINI_SOL = [
  '..YYYY..........PPPP..',
  '.YWWWWY........PWWWWP.',
  'YWWKKWWY......PWWKKWWP',
  'YWWCCWWYDDDDDDPWWCCWWP',
  'YWWKKWWYWWWWWWPWWKKWWP',
  '.YWWWWY.CCCCCC.PWWWWP.',
  '..YYYY..DDDDDD..PPPP..',
  '..YY..............PP..',
];

const B_ABYSS_CRUSHER = [
  'DDDDDDDD........DDDDDDDD',
  'DGGGGSSSD......DSSGGGGGD',
  'DWWKKKKWSDDDDDDSWKKKKWWD',
  '.DGGSWWWCCCCCCCCWWWSGGD.',
  '..DDGGSSWWWWWWWWSSGGDD..',
  '.....DDGGSSSSSSGGDD.....',
  '......DDGGGGGGGGDD......',
  '.......DGGSDDGGSD.......',
  '........DGSDDGSD........',
  '........CC....CC........',
];

const B_STARFORGE_COLOSSUS = [
  '.....YYYYYYYYY.....',
  '...YYWWWWWWWWWYY...',
  '..YWS.DDDDDDD.SWY..',
  '.YWS..DWWWWWD..SWY.',
  'YWS..DWCCCCWD...SWY',
  'YW..DWCKKKKCWD...WY',
  'YW..DWCWWWWCWD...WY',
  'YW..DWCKKKKCWD...WY',
  'YWS..DWCCCCWD...SWY',
  '.YWS..DWWWWWD..SWY.',
  '..YWS.DDDDDDD.SWY..',
  '...YYWWWWWWWWWYY...',
  '.....YYYYYYYYY.....',
];

const B_ARACHNID = [
  'P.....................P',
  '.P.D.....DDDDD.....D.P.',
  '..DGD...DGWWWG....DGD..',
  'P.DGS..DGSKKKSD..SGD.P.',
  '.DDGSWDGSWCCCWSDWSGDD..',
  '..DGSSWSSWCKCWSSWSSGD..',
  'P.DGD.DGGSWWWSGGD.DGD.P',
  '.D..D..DDGSSSGDD..D..D.',
  'D.......D.PPP.D.......D',
  '.........D...D.........',
];

const B_MAGNETAR = [
  '.CCCC............RRRR.',
  'CWWWWC..........RWWWWR',
  'CWWKKC..........RKKWWR',
  'CGGGGD..........DGGGGR',
  'CGGGGD..........DGGGGR',
  'CGGGGD..........DGGGGR',
  '.CGGGGDDDDDDDDDDGGGGR.',
  '..CCGGSSWWWWWWSSGGRR..',
  '...CCGGCCCCCCCCGGRR...',
  '....CCDDDDDDDDDDRR....',
];

const B_PHOENIX = [
  'Y......................Y',
  'YY....................YY',
  'YOYW......DDDD......WOYY',
  'ROYYW....DSWWSD....WYYOR',
  '.ROYYW..DSWCCWSD..WYYOR.',
  '..RROWWWSWWKKWWWSWWORR..',
  '...DDGGSWWCCCCWWSGGDD...',
  '.....DDGGSWWWWSGGDD.....',
  '.......DDGSCCSGDD.......',
  '......Y..DGWGGD..Y......',
  '.....R..YY.CC.YY..R.....',
  '.......R...YY...R.......',
];

const B_WARDEN = [
  '..RRRR..RRRR..RRRR..',
  '.DSSWWDDSWWWDDSWWSD.',
  '.DGGGGGGGGGGGGGGGGD.',
  '.DGG.D.DCCCCD.D.GGD.',
  '.DGG.D.DWKKWD.D.GGD.',
  '.DGG.D.DCCCCD.D.GGD.',
  '.DGG.D.DDDDDD.D.GGD.',
  '.DGG.D.DWWWW.D.DGGD.',
  '.DGGGGGGGGGGGGGGGGD.',
  '.DGG.D.DCCCCD.D.GGD.',
  '.DGG.D.DWWWW.D.DGGD.',
  '.DDDDDDDDDDDDDDDDDD.',
];

const B_SERAPHIM = [
  '........CCCC........',
  '......CCWWWWCC......',
  '....CCSWKKKKWSCC....',
  '...CSWWCCCCCCWWSC...',
  '..CSWWDWWWWWWWDWSC..',
  '.CWWD..DWKKWD..DWWC.',
  '.CWD....DWCWD...DWC.',
  '..DD....DWCWD...DD..',
  '........DWCWD.......',
  '.......DSWWWSD......',
  '......DSWCCCWSD.....',
  '.....DDGGGGGGGDD....',
  '........CCCCC.......',
];

const B_RIFT_LORD = [
  '...PP..........CC....',
  '..PWWSD......DSWWC...',
  '.PGGWSSD.DD.DSSWGGC..',
  'PGGSWWWSDKKDSWWWSGGC.',
  'PG..SWW......WWS..GC.',
  'P...GW........WG...C.',
  'P...GW...WW...WG...C.',
  'P...GW..WKKW..WG...C.',
  'P...SW...WW...WS...C.',
  '.P..DWW......WWD..C..',
  '..P..DGGGGGGGGD..C...',
  '...P..DDDDDDDD..C....',
];

const B_OMEGA_GENESIS = [
  '.........YYY.........',
  '...YY...YWWWY...YY...',
  '..YWWY..DWCWD..YWWY..',
  '...DWSWDWKKKWDWSWD...',
  '.YY.DGSWCCCCCWSGD.YY.',
  'YWWSDGSWCKWKCWSGDSWWY',
  '.YY.DGSWCCCCCWSGD.YY.',
  '...DWSWDWKKKWDWSWD...',
  '..YWWY..DWCWD..YWWY..',
  '...YY...YWWWY...YY...',
  '.........YYY.........',
];

const BOSS_DEFINITIONS: Omit<BossSpec, 'index'>[] = [
  {
    id: 'B01_LEVIATHAN',
    name: 'VOID LEVIATHAN',
    title: 'SECTOR ABYSSAL DREADNOUGHT',
    lairName: 'ABYSSAL RIFT TRENCH',
    lairAccent: '#38E8FF',
    turretRole: 'twin-lance',
    minionRole: 'BORDER FLANKERS',
    abilityName: 'ABYSSAL VORTEX',
    abilityDesc: 'Alternates inward gravity tides and outward repulse rings with rotating safe lanes.',
    companionName: 'ABYSSAL MAW PODS',
    fourthWallEffectName: 'WARP HORIZON HALO',
    threatColor: '#EC4899',
    accentColor: '#38E8FF',
    animStyle: 'pulse-glow',
    matrix: B_LEVIATHAN,
    palette: { W: '#FFFFFF', S: '#94A3B8', G: '#475569', D: '#0F172A', K: '#FACC15', C: '#38E8FF', O: '#EC4899', R: '#EF4444', Y: '#FACC15', P: '#A855F7' },
    baseHp: 145,
    radius: 34,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'void-ring', thrusterOuter: '#EC4899', thrusterCore: '#38E8FF', trimCycle: true },
    signature: 'vortex-ring',
  },
  {
    id: 'B02_SERAPH',
    name: 'SOLAR SERAPH',
    title: 'CORONA ARCH-ANGEL',
    lairName: 'HELIOSPHERE DYSON CRUCIBLE',
    lairAccent: '#FACC15',
    turretRole: 'bolt-fan',
    minionRole: 'CORRIDOR PINNERS',
    abilityName: 'CORONA FLARE',
    abilityDesc: 'Sweeps rotating twin solar cross-lasers across the arena while raining sun-sparks.',
    companionName: 'SERAPH WING DRONES',
    fourthWallEffectName: 'CORONA SUNFLARE RAYS',
    threatColor: '#FACC15',
    accentColor: '#FB923C',
    animStyle: 'wing-flap',
    matrix: B_SERAPH,
    palette: { W: '#FFFBEB', S: '#FDE047', G: '#D97706', D: '#78350F', K: '#FFFFFF', C: '#FB923C', O: '#FACC15', R: '#EF4444', Y: '#FEF08A', P: '#F97316' },
    baseHp: 165,
    radius: 34,
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'solar-flare', thrusterOuter: '#FB923C', thrusterCore: '#FFFBEB' },
    signature: 'corona-flare',
  },
  {
    id: 'B03_MONARCH',
    name: 'CRYO MONARCH',
    title: 'SUBZERO GLACIAL SOVEREIGN',
    lairName: 'PERMAFROST CRYSTAL CATHEDRAL',
    lairAccent: '#67E8F9',
    turretRole: 'arc-spread',
    minionRole: 'FLANK ICE NEEDLES',
    abilityName: 'ABSOLUTE ZERO',
    abilityDesc: 'Drops chilling frost crystals that slow movement nearby and shatter into 6-way snowflakes.',
    companionName: 'GLACIAL SPIRE TURRETS',
    fourthWallEffectName: 'PERMAFROST CRYSTAL FRAME',
    threatColor: '#67E8F9',
    accentColor: '#BAE6FD',
    animStyle: 'spin-core',
    matrix: B_MONARCH,
    palette: { W: '#FFFFFF', S: '#E0F2FE', G: '#0284C7', D: '#082F49', K: '#FFFFFF', C: '#38E8FF', O: '#7DD3FC', R: '#38BDF8', Y: '#BAE6FD', P: '#22D3EE' },
    baseHp: 185,
    radius: 35,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#0284C7', thrusterCore: '#FFFFFF' },
    signature: 'cryo-shatter',
  },
  {
    id: 'B04_CHRONO',
    name: 'CHRONO WEAVER',
    title: 'TEMPORAL PARADOX PHANTOM',
    lairName: 'CLOCKWORK PENDULUM ASTROLABE',
    lairAccent: '#C084FC',
    turretRole: 'rail-burst',
    minionRole: 'PHASE INTERCEPTORS',
    abilityName: 'TEMPORAL ECHO',
    abilityDesc: 'Time-jumps leaving Echo Clones and freezes bullets mid-air before snapping them at you.',
    companionName: 'TEMPORAL ECHO CLONES',
    fourthWallEffectName: 'CHRONO CLOCKWORK RINGS',
    threatColor: '#A855F7',
    accentColor: '#38E8FF',
    animStyle: 'phase-flicker',
    matrix: B_CHRONO,
    palette: { W: '#FFFFFF', S: '#C084FC', G: '#6B21A8', D: '#1E1B4B', K: '#38E8FF', C: '#E879F9', O: '#A855F7', R: '#F472B6', Y: '#FDE047', P: '#38E8FF' },
    baseHp: 195,
    radius: 33,
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'chrono-ghost', thrusterOuter: '#A855F7', thrusterCore: '#38E8FF', trimCycle: true },
    signature: 'chrono-blink',
  },
  {
    id: 'B05_JUGGERNAUT',
    name: 'IRON JUGGERNAUT',
    title: 'ARMORED SIEGE FORTRESS',
    lairName: 'BASTION RAILYARD BUNKER',
    lairAccent: '#F97316',
    turretRole: 'arc-spread',
    minionRole: 'SPOTTER SUPPRESSORS',
    abilityName: 'SIEGE BARRAGE',
    abilityDesc: 'Targets floor artillery zones that erupt in shrapnel while firing heavy twin rail slugs.',
    companionName: 'SIEGE RAIL BATTERIES',
    fourthWallEffectName: 'HYDRAULIC IRON CLAMPS',
    threatColor: '#F97316',
    accentColor: '#EF4444',
    animStyle: 'hover-bob',
    matrix: B_JUGGERNAUT,
    palette: { W: '#F8FAFC', S: '#94A3B8', G: '#475569', D: '#0F172A', K: '#FACC15', C: '#F97316', O: '#EF4444', R: '#DC2626', Y: '#FACC15', P: '#FB923C' },
    baseHp: 225,
    radius: 36,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#EF4444', thrusterCore: '#FACC15' },
    signature: 'siege-mortar',
  },
  {
    id: 'B06_HYDRA',
    name: 'NEBULA HYDRA',
    title: 'THREE-HEADED VOID SERPENT',
    lairName: 'CAUSTIC MIASMA BASIN',
    lairAccent: '#4ADE80',
    turretRole: 'bolt-fan',
    minionRole: 'HERDING DART VENTS',
    abilityName: 'TRI-HEAD VOLLEY',
    abilityDesc: 'Spits lingering toxic acid pools onto the arena floor alongside undulating venom ribbons.',
    companionName: 'AUXILIARY HYDRA HEADS',
    fourthWallEffectName: 'TOXIC SPORE VENTILATION',
    threatColor: '#4ADE80',
    accentColor: '#A3E635',
    animStyle: 'segmented-wave',
    matrix: B_HYDRA,
    palette: { W: '#ECFDF5', S: '#4ADE80', G: '#15803D', D: '#052E16', K: '#FACC15', C: '#A3E635', O: '#22C55E', R: '#EF4444', Y: '#FEF08A', P: '#84CC16' },
    baseHp: 220,
    radius: 35,
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'bio-spores', thrusterOuter: '#15803D', thrusterCore: '#A3E635' },
    signature: 'hydra-stream',
  },
  {
    id: 'B07_REAPER',
    name: 'PHANTOM REAPER',
    title: 'SPECTRAL VOID HARVESTER',
    lairName: 'CRIMSON SHATTER OSSUARY',
    lairAccent: '#F43F5E',
    turretRole: 'twin-lance',
    minionRole: 'WALL LOCK SNIPERS',
    abilityName: 'VOID SCYTHE',
    abilityDesc: 'Telegraphs diagonal ambush dashes through the arena leaving curving boomerang scythes.',
    companionName: 'SPECTRAL SCYTHE WRAITHS',
    fourthWallEffectName: 'CRIMSON SLASH RUPTURES',
    threatColor: '#F43F5E',
    accentColor: '#CBD5E1',
    animStyle: 'phase-flicker',
    matrix: B_REAPER,
    palette: { W: '#F8FAFC', S: '#64748B', G: '#1E293B', D: '#020617', K: '#F43F5E', C: '#EF4444', O: '#E11D48', R: '#BE123C', Y: '#FDA4AF', P: '#F43F5E' },
    baseHp: 215,
    radius: 34,
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'chrono-ghost', thrusterOuter: '#F43F5E', thrusterCore: '#FFFFFF' },
    signature: 'phantom-scythe',
  },
  {
    id: 'B08_TESLA',
    name: 'TESLA ARCHON',
    title: 'HIGH-VOLTAGE OVERLORD',
    lairName: 'ARC-COIL STORM DYNAMO',
    lairAccent: '#38E8FF',
    turretRole: 'rail-burst',
    minionRole: 'PULSE SWEEP COILS',
    abilityName: 'ARC OVERLOAD',
    abilityDesc: 'Deploys live electric pylon nodes inside the arena that snap high-voltage laser fences.',
    companionName: 'TESLA PYLON COILS',
    fourthWallEffectName: 'HIGH-VOLTAGE ARC CORNERS',
    threatColor: '#38E8FF',
    accentColor: '#FACC15',
    animStyle: 'jitter-warp',
    matrix: B_TESLA,
    palette: { W: '#FFFFFF', S: '#38BDF8', G: '#1D4ED8', D: '#090D16', K: '#FACC15', C: '#38E8FF', O: '#FDE047', R: '#60A5FA', Y: '#FACC15', P: '#22D3EE' },
    baseHp: 235,
    radius: 35,
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'electric-arc', thrusterOuter: '#1D4ED8', thrusterCore: '#FACC15', trimCycle: true },
    signature: 'tesla-ricochet',
  },
  {
    id: 'B09_MATRIARCH',
    name: 'VENOM MATRIARCH',
    title: 'BIO-HIVE BROODMOTHER',
    lairName: 'CHITIN RIBBED HIVE NEST',
    lairAccent: '#A3E635',
    turretRole: 'arc-spread',
    minionRole: 'BORDER ESCORT WASPS',
    abilityName: 'SWARM SPAWNER',
    abilityDesc: 'Drops shootable Bio-Egg Sacs onto the field that hatch into armored hive-mites if left alive.',
    companionName: 'BROOD CARRIER PODS',
    fourthWallEffectName: 'BIO-HIVE SPORE CLUSTERS',
    threatColor: '#A3E635',
    accentColor: '#D946EF',
    animStyle: 'pincer-snap',
    matrix: B_MATRIARCH,
    palette: { W: '#ECFCCB', S: '#A3E635', G: '#3F6212', D: '#1A2E05', K: '#D946EF', C: '#E879F9', O: '#84CC16', R: '#F43F5E', Y: '#BEF264', P: '#D946EF' },
    baseHp: 250,
    radius: 36,
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'bio-spores', thrusterOuter: '#3F6212', thrusterCore: '#D946EF' },
    signature: 'swarm-hatch',
  },
  {
    id: 'B10_PRISM',
    name: 'PRISM OVERLORD',
    title: 'SPECTRUM REFRACTION ENGINE',
    lairName: 'KALEIDOSCOPE MIRROR VAULT',
    lairAccent: '#F472B6',
    turretRole: 'bolt-fan',
    minionRole: 'LANE PRESSURE NODES',
    abilityName: 'REFRACTION BEAM',
    abilityDesc: 'Spins 3-way rotating prism beams while firing wall-refracting RGB spectrum bursts.',
    companionName: 'ORBITAL PRISM SATELLITES',
    fourthWallEffectName: 'RGB SPECTRUM REFRACTION',
    threatColor: '#F472B6',
    accentColor: '#38E8FF',
    animStyle: 'ring-orbit',
    matrix: B_PRISM,
    palette: { W: '#FFFFFF', S: '#FDE047', G: '#06B6D4', D: '#1E1B4B', K: '#F472B6', C: '#38E8FF', O: '#EC4899', R: '#EF4444', Y: '#FACC15', P: '#A855F7' },
    baseHp: 265,
    radius: 34,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#EC4899', thrusterCore: '#38E8FF', iridescent: true },
    signature: 'prism-cross',
  },
  {
    id: 'B11_COLOSSUS',
    name: 'OBSIDIAN COLOSSUS',
    title: 'UNBREAKABLE STAR BASTION',
    lairName: 'BASALT MONOLITH CITADEL',
    lairAccent: '#C084FC',
    turretRole: 'rail-burst',
    minionRole: 'FLAK BREAKER NODES',
    abilityName: 'BASTION ORBIT',
    abilityDesc: 'Armored rotating Bastion Orbs physically block shots—thread bolts cleanly through the gaps.',
    companionName: 'BASTION FLAK NODES',
    fourthWallEffectName: 'OBSIDIAN ARMOR PLATES',
    threatColor: '#C084FC',
    accentColor: '#94A3B8',
    animStyle: 'ring-orbit',
    matrix: B_COLOSSUS,
    palette: { W: '#E2E8F0', S: '#475569', G: '#1E293B', D: '#020617', K: '#C084FC', C: '#A855F7', O: '#38E8FF', R: '#EC4899', Y: '#F0ABFC', P: '#8B5CF6' },
    baseHp: 280,
    radius: 36,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#475569', thrusterCore: '#C084FC' },
    signature: 'bastion-orbs',
  },
  {
    id: 'B12_MAGMA',
    name: 'MAGMA BEHEMOTH',
    title: 'CORE-FORGE TITAN',
    lairName: 'TECTONIC CALDERA RIFT',
    lairAccent: '#FB923C',
    turretRole: 'arc-spread',
    minionRole: 'CINDER NEEDLE PODS',
    abilityName: 'VOLCANIC ERUPTION',
    abilityDesc: 'Slams the hull to trigger rising bottom lava geysers while lobbing splitting magma boulders.',
    companionName: 'VOLCANIC MORTAR PODS',
    fourthWallEffectName: 'MOLTEN MAGMA FISSURES',
    threatColor: '#FB923C',
    accentColor: '#FEF08A',
    animStyle: 'pulse-glow',
    matrix: B_MAGMA,
    palette: { W: '#FEF9C3', S: '#EA580C', G: '#9A3412', D: '#2A0A04', K: '#FFFFFF', C: '#FACC15', O: '#F97316', R: '#EF4444', Y: '#FEF08A', P: '#FB923C' },
    baseHp: 295,
    radius: 36,
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'solar-flare', thrusterOuter: '#EA580C', thrusterCore: '#FEF08A' },
    signature: 'magma-cluster',
  },
  {
    id: 'B13_BINARY',
    name: 'BINARY SENTINEL',
    title: 'CORRUPTED MAINFRAME CORE',
    lairName: 'FRACTURED FIREWALL MATRIX',
    lairAccent: '#4ADE80',
    turretRole: 'twin-lance',
    minionRole: 'BIT-PACKET FLANKERS',
    abilityName: 'GLITCH MATRIX',
    abilityDesc: 'Snaps across 4 digital columns firing full-lane firewall beams with cascading bit rain.',
    companionName: 'CORRUPTED BIT-HACKERS',
    fourthWallEffectName: 'DIGITAL TEAR SCANLINES',
    threatColor: '#4ADE80',
    accentColor: '#22C55E',
    animStyle: 'jitter-warp',
    matrix: B_BINARY,
    palette: { W: '#DCFCE7', S: '#22C55E', G: '#15803D', D: '#022C22', K: '#FFFFFF', C: '#4ADE80', O: '#86EFAC', R: '#FACC15', Y: '#BBF7D0', P: '#10B981' },
    baseHp: 285,
    radius: 34,
    skinFx: { thrusterStyle: 'synth-bars', auraStyle: 'glitch-scan', thrusterOuter: '#22C55E', thrusterCore: '#FFFFFF', trimCycle: true },
    signature: 'glitch-grid',
  },
  {
    id: 'B14_VALKYRIE',
    name: 'AETHER VALKYRIE',
    title: 'SUPERSONIC WAR-MAIDEN',
    lairName: 'STRATOSPHERE JET CANYON',
    lairAccent: '#38E8FF',
    turretRole: 'bolt-fan',
    minionRole: 'TAIL-LOCK SWEEPERS',
    abilityName: 'SPEAR DIVE',
    abilityDesc: 'Executes supersonic lateral bombing passes across mid-arena dropping chevron lance formations.',
    companionName: 'WINGMAN INTERCEPTORS',
    fourthWallEffectName: 'SONIC BOOM CHEVRONS',
    threatColor: '#38E8FF',
    accentColor: '#FFFFFF',
    animStyle: 'wing-flap',
    matrix: B_VALKYRIE,
    palette: { W: '#FFFFFF', S: '#E2E8F0', G: '#0EA5E9', D: '#0F172A', K: '#FACC15', C: '#38E8FF', O: '#BAE6FD', R: '#EC4899', Y: '#FEF08A', P: '#38BDF8' },
    baseHp: 300,
    radius: 34,
    skinFx: { thrusterStyle: 'plasma-needle', auraStyle: 'wing-trail', thrusterOuter: '#0EA5E9', thrusterCore: '#FFFFFF' },
    signature: 'valkyrie-dive',
  },
  {
    id: 'B15_GRAVITON',
    name: 'GRAVITON TITAN',
    title: 'EVENT HORIZON ARCHITECT',
    lairName: 'COLLAPSING SINGULARITY WELL',
    lairAccent: '#818CF8',
    turretRole: 'rail-burst',
    minionRole: 'ANCHOR VECTOR DRONES',
    abilityName: 'SINGULARITY CORE',
    abilityDesc: 'Spawns a mobile black hole mid-arena that bends both your ship and curving orbital bullets.',
    companionName: 'SINGULARITY ANCHORS',
    fourthWallEffectName: 'ACCRETION EVENT HORIZON',
    threatColor: '#818CF8',
    accentColor: '#F472B6',
    animStyle: 'spin-core',
    matrix: B_GRAVITON,
    palette: { W: '#FFFFFF', S: '#818CF8', G: '#3730A3', D: '#090D16', K: '#F472B6', C: '#38E8FF', O: '#6366F1', R: '#EC4899', Y: '#C7D2FE', P: '#A855F7' },
    baseHp: 325,
    radius: 36,
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#3730A3', thrusterCore: '#F472B6' },
    signature: 'singularity-pull',
  },
  {
    id: 'B16_ECLIPSE',
    name: 'BLOOD ECLIPSE',
    title: 'CRIMSON HARBINGER',
    lairName: 'BLOOD MOON PENUMBRA TEMPLE',
    lairAccent: '#EF4444',
    turretRole: 'twin-lance',
    minionRole: 'PENUMBRA RAY CHANTERS',
    abilityName: 'CRIMSON MOON',
    abilityDesc: 'Alternates Solar Burst and Total Eclipse phases weaving counter-rotating 5-petal blood spirals.',
    companionName: 'CRIMSON MOON RITUALISTS',
    fourthWallEffectName: 'BLOOD ECLIPSE CORONA',
    threatColor: '#EF4444',
    accentColor: '#FACC15',
    animStyle: 'pulse-glow',
    matrix: B_ECLIPSE,
    palette: { W: '#FFE4E6', S: '#DC2626', G: '#7F1D1D', D: '#180505', K: '#FACC15', C: '#F87171', O: '#EF4444', R: '#B91C1C', Y: '#FACC15', P: '#FB7185' },
    baseHp: 340,
    radius: 36,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'solar-flare', thrusterOuter: '#B91C1C', thrusterCore: '#FACC15' },
    signature: 'eclipse-spiral',
  },
  {
    id: 'B17_SPHINX',
    name: 'QUANTUM SPHINX',
    title: 'ENIGMA GUARDIAN',
    lairName: 'QUANTUM PYRAMID OBSERVATORY',
    lairAccent: '#FDE047',
    turretRole: 'arc-spread',
    minionRole: 'OBELISK FLANK NEEDLES',
    abilityName: 'PARADOX CAGE',
    abilityDesc: 'Snaps laser tripwire cages across the arena while firing sideways-teleporting quantum bolts.',
    companionName: 'PARADOX GATE PYLONS',
    fourthWallEffectName: 'QUANTUM OBELISK CORNERS',
    threatColor: '#FDE047',
    accentColor: '#38E8FF',
    animStyle: 'hover-bob',
    matrix: B_SPHINX,
    palette: { W: '#FFFFFF', S: '#FACC15', G: '#1E3A8A', D: '#090D16', K: '#38E8FF', C: '#FDE047', O: '#F59E0B', R: '#38E8FF', Y: '#FEF9C3', P: '#0EA5E9' },
    baseHp: 355,
    radius: 35,
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'prism-halo', thrusterOuter: '#1E3A8A', thrusterCore: '#FDE047', iridescent: true },
    signature: 'paradox-cage',
  },
  {
    id: 'B18_STARFORGE',
    name: 'STARFORGE TITAN',
    title: 'CELESTIAL FOUNDRY',
    lairName: 'ORBITAL ANVIL FOUNDRY',
    lairAccent: '#FACC15',
    turretRole: 'rail-burst',
    minionRole: 'SPARK WELD INTERCEPTORS',
    abilityName: 'SUPERNOVA FORGE',
    abilityDesc: 'Constructs destructible Anvil Auto-Turrets inside the arena while hammering shockwave spreads.',
    companionName: 'AUTO-FORGE GUNSHIPS',
    fourthWallEffectName: 'ANVIL SPARK FOUNDRY',
    threatColor: '#FACC15',
    accentColor: '#FFFFFF',
    animStyle: 'ring-orbit',
    matrix: B_STARFORGE,
    palette: { W: '#FFFFFF', S: '#FDE047', G: '#B45309', D: '#271406', K: '#38E8FF', C: '#FEF08A', O: '#F59E0B', R: '#FB923C', Y: '#FFFFFF', P: '#FACC15' },
    baseHp: 370,
    radius: 36,
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'solar-flare', thrusterOuter: '#B45309', thrusterCore: '#FFFFFF' },
    signature: 'starforge-turret',
  },
  {
    id: 'B19_KRAKEN',
    name: 'CYBER KRAKEN',
    title: 'ABYSSAL MAINFRAME BEAST',
    lairName: 'SUNKEN BIO-CABLE MAELSTROM',
    lairAccent: '#2DD4BF',
    turretRole: 'bolt-fan',
    minionRole: 'TRENCH PINNER NODES',
    abilityName: 'TENTACLE LASH',
    abilityDesc: 'Sweeps articulated pixel tentacle whips across the playfield while laying proximity ink mines.',
    companionName: 'CYBER TENTACLE WHIPS',
    fourthWallEffectName: 'COILING ABYSS TENTACLES',
    threatColor: '#2DD4BF',
    accentColor: '#EC4899',
    animStyle: 'segmented-wave',
    matrix: B_KRAKEN,
    palette: { W: '#F0FDFA', S: '#2DD4BF', G: '#0F766E', D: '#042F2E', K: '#EC4899', C: '#5EEAD4', O: '#14B8A6', R: '#F43F5E', Y: '#FACC15', P: '#EC4899' },
    baseHp: 390,
    radius: 37,
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'bio-spores', thrusterOuter: '#0F766E', thrusterCore: '#EC4899', trimCycle: true },
    signature: 'kraken-lash',
  },
  {
    id: 'B21_ASTRAL_HYDRA',
    name: 'ASTRAL HYDRA-X',
    title: 'COSMIC CATACLYSM ARCHITECT',
    lairName: 'STARLIGHT PRISM LABYRINTH',
    lairAccent: '#38E8FF',
    turretRole: 'arc-spread',
    minionRole: 'PRISM MIRROR PILLARS',
    abilityName: 'PRISM MAZE SHIFT',
    abilityDesc: 'Erects destructible mirror pillars that reflect beam volleys diagonally across the starlight labyrinth.',
    companionName: 'PRISM REFLECTION DRONES',
    fourthWallEffectName: 'ASTRAL PRISM BORDER SHIFT',
    threatColor: '#38E8FF',
    accentColor: '#F472B6',
    animStyle: 'spin-core',
    matrix: [
      '.........CCC.........',
      '........CKWKC........',
      '...KK...CWWWC...KK...',
      '..KWWK..DGSGD..KWWK..',
      'CCWCCWWSDWWWDSSWWCCWC',
      '.CCSSWWWWKKKWWWWSSCC.',
      '...DDGGSWCCCWSGGDD...',
      '..KKDGGSWWWWWWSGGDKK.',
      '.KWWKD..DGSGD..DKWWK.',
      '..KK...DWS.SWD...KK..',
      '......DWC...CWD......',
      '.....DCC.....CCD.....',
    ],
    palette: { W: '#FFFFFF', S: '#38E8FF', G: '#0284C7', D: '#030712', K: '#F472B6', C: '#FACC15', O: '#38E8FF', R: '#EF4444', Y: '#FACC15', P: '#A855F7' },
    baseHp: 435,
    radius: 38,
    skinFx: { thrusterStyle: 'twin-lance', auraStyle: 'prism-halo', thrusterOuter: '#0284C7', thrusterCore: '#38E8FF', iridescent: true },
    signature: 'astral-labyrinth',
  },
  {
    id: 'B22_NEMESIS',
    name: 'NEMESIS CORE',
    title: 'BIOMECH OVERMIND ENGINE',
    lairName: 'NEURAL REACTOR SANCTUM',
    lairAccent: '#EF4444',
    turretRole: 'rail-burst',
    minionRole: 'REACTOR SHIELD TETHERS',
    abilityName: 'OVERMIND PLASMALINK',
    abilityDesc: 'Tethers invulnerable armor shield pylon nodes that vent horizontal plasma sweep lanes until destroyed.',
    companionName: 'NEURAL OVERMIND HARBINGERS',
    fourthWallEffectName: 'REACTOR OVERMIND PULSE GRID',
    threatColor: '#EF4444',
    accentColor: '#FACC15',
    animStyle: 'pulse-glow',
    matrix: [
      '......DDDDDDDD......',
      '....DDWWWWWWWWDD....',
      '...DWWKKWWWWKKWWD...',
      '..DWWWWCCCCCCCCWWSD.',
      '.DSG.DWCKKKKKKCWDGSD',
      'DSG..DWCCCCCCCCWD.GS',
      '.DS..DDGWWWWWWGDD.SD',
      'DS...DG.DCCCCD.GD..S',
      '.D..DG..DWKKWD..GD..',
      '....D...DCCCCD...D..',
      '........DWKKWD......',
      '.........DDDD.......',
    ],
    palette: { W: '#FFF1F2', S: '#EF4444', G: '#991B1B', D: '#450A0A', K: '#FACC15', C: '#FFFFFF', O: '#F97316', R: '#DC2626', Y: '#FACC15', P: '#B91C1C' },
    baseHp: 450,
    radius: 39,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'electric-arc', thrusterOuter: '#991B1B', thrusterCore: '#FFFFFF' },
    signature: 'reactor-overmind',
  },
  {
    id: 'B23_PHARAOH',
    name: 'SOLAR PHARAOH',
    title: 'ETERNAL SANDS SOVEREIGN',
    lairName: 'GOLDEN OBELISK CITADEL',
    lairAccent: '#FACC15',
    turretRole: 'bolt-fan',
    minionRole: 'SHIELDING OBELISK GATES',
    abilityName: 'SANDSTORM CORRIDOR',
    abilityDesc: 'Unleashes alternating wind gusts that drift the ship alongside closing twin obelisk corridor barriers.',
    companionName: 'OBELISK SCARAB SWARM',
    fourthWallEffectName: 'GOLDEN OBELISK MIRAGE GLOW',
    threatColor: '#FACC15',
    accentColor: '#FB923C',
    animStyle: 'hover-bob',
    matrix: [
      '.......CCCCCC.......',
      '......CWWWWWWC......',
      '.WWWW.SWKKKKWS.WWWW.',
      'WWSSWWDWWWWWWWDWWSSW',
      '.GGSSWCCCCCCCCWSSGG.',
      '..DDGSWWWWWWWWWSGDD.',
      '.D..DGSWKKKKKWSGD..D',
      'D...DGSWCCCCCWSGD..D',
      '.....DGGSSSSSGGD....',
      '....D..DGWWGD..D....',
      '.......DCCCCD.......',
      '........DDDD........',
    ],
    palette: { W: '#FEF08A', S: '#FACC15', G: '#B45309', D: '#451A03', K: '#FFFFFF', C: '#38E8FF', O: '#FB923C', R: '#EF4444', Y: '#FACC15', P: '#D97706' },
    baseHp: 465,
    radius: 39,
    skinFx: { thrusterStyle: 'solar-ribbon', auraStyle: 'solar-flare', thrusterOuter: '#B45309', thrusterCore: '#FACC15' },
    signature: 'sandstorm-obelisk',
  },
  {
    id: 'B24_ZERO_GOD',
    name: 'ZERO SINGULARITY',
    title: 'VOID-99 PARADOX DEITY',
    lairName: 'ZERO-POINT EVENT HORIZON',
    lairAccent: '#38E8FF',
    turretRole: 'rail-burst',
    minionRole: 'DUAL POLARITY WELLS',
    abilityName: 'ZERO PARADOX SHIFT',
    abilityDesc: 'Cycles white-hole repulsor and black-hole attractor anomaly wells that warp reality and curve bullets.',
    companionName: 'ZERO PARADOX OMNI-ORBS',
    fourthWallEffectName: 'EVENT HORIZON DISTORTION',
    threatColor: '#38E8FF',
    accentColor: '#C084FC',
    animStyle: 'ring-orbit',
    matrix: [
      '.....CCCCCCCCCC.....',
      '...CCWWWWWWWWWWCC...',
      '..CWSDDDDDDDDDDSWC..',
      '.CWS..PPPPPPPP..SWC.',
      'CWS..PDDDDDDDDP..SWC',
      'CW..PD..KKKK..DP..WC',
      'CW..PD.KWWWWK.DP..WC',
      'CW..PD..KKKK..DP..WC',
      'CWS..PDDDDDDDDP..SWC',
      '.CWS..PPPPPPPP..SWC.',
      '..CWSDDDDDDDDDDSWC..',
      '...CCWWWWWWWWWWCC...',
      '.....CCCCCCCCCC.....',
    ],
    palette: { W: '#FFFFFF', S: '#C084FC', G: '#4338CA', D: '#030712', K: '#FACC15', C: '#38E8FF', O: '#EC4899', R: '#EF4444', Y: '#FACC15', P: '#818CF8' },
    baseHp: 500,
    radius: 40,
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#7C3AED', thrusterCore: '#38E8FF', iridescent: true, trimCycle: true },
    signature: 'zero-paradox',
  },
  {
    id: 'B25_TEMPEST',
    name: 'TEMPEST CARRIER',
    title: 'SKY-FORTRESS OVERLORD',
    lairName: 'IONOSPHERE STORM DECK',
    lairAccent: '#38BDF8',
    turretRole: 'rail-burst',
    minionRole: 'ION LIGHTNING RODS',
    abilityName: 'ARC LIGHTNING CAGE',
    abilityDesc: 'Deploys paired Ion Lightning Rods inside the arena that chain high-voltage arcs until destroyed.',
    companionName: 'STORM RAIL DRONES',
    fourthWallEffectName: 'IONOSPHERE ARC BORDER',
    threatColor: '#38BDF8',
    accentColor: '#FACC15',
    animStyle: 'wing-flap',
    matrix: B_TEMPEST,
    palette: { W: '#F0F9FF', S: '#38BDF8', G: '#0369A1', D: '#082F49', K: '#FACC15', C: '#7DD3FC', O: '#0284C7', R: '#EF4444', Y: '#FDE047', P: '#818CF8' },
    baseHp: 350,
    radius: 36,
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'electric-arc', thrusterOuter: '#0369A1', thrusterCore: '#FACC15' },
    signature: 'plasma-tempest',
  },
  {
    id: 'B26_CRYO_WYRM',
    name: 'CRYO-VOID LEVIATHAN',
    title: 'PERMAFROST ABYSS DRAGON',
    lairName: 'SUB-ZERO GLACIER CHASM',
    lairAccent: '#67E8F9',
    turretRole: 'arc-spread',
    minionRole: 'GLACIAL RIFT FISSURES',
    abilityName: 'ABSOLUTE RIFT SHATTER',
    abilityDesc: 'Opens creeping permafrost fissures that slow thrusters nearby and burst into ricochet ice spears.',
    companionName: 'CRYO LANCE FINS',
    fourthWallEffectName: 'FROSTBITTEN PERIMETER SHARDS',
    threatColor: '#67E8F9',
    accentColor: '#FFFFFF',
    animStyle: 'segmented-wave',
    matrix: B_GLACIAL,
    palette: { W: '#FFFFFF', S: '#67E8F9', G: '#0E7490', D: '#083344', K: '#BAE6FD', C: '#22D3EE', O: '#06B6D4', R: '#38BDF8', Y: '#E0F2FE', P: '#A5F3FC' },
    baseHp: 365,
    radius: 37,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#0E7490', thrusterCore: '#FFFFFF' },
    signature: 'glacial-rift',
  },
  {
    id: 'B27_CHRONO_REAPER',
    name: 'CHRONO-REAPER MK-X',
    title: 'PARADOX SCYTHE EXECUTIONER',
    lairName: 'BROKEN CLOCKWORK HORIZON',
    lairAccent: '#A855F7',
    turretRole: 'twin-lance',
    minionRole: 'TICKING TIME-BOMBS',
    abilityName: 'TEMPORAL FREEZE HARVEST',
    abilityDesc: 'Plants Chrono Time-Bombs that freeze mid-flight before snapping radially alongside shadow scythe sweeps.',
    companionName: 'CHRONO PHANTOM WISPS',
    fourthWallEffectName: 'FRACTURED CLOCKWORK DIAL',
    threatColor: '#A855F7',
    accentColor: '#FDE047',
    animStyle: 'phase-flicker',
    matrix: B_CHRONO_REAPER,
    palette: { W: '#F3E8FF', S: '#A855F7', G: '#6B21A8', D: '#1E1B4B', K: '#FDE047', C: '#E879F9', O: '#7E22CE', R: '#F43F5E', Y: '#FACC15', P: '#C084FC' },
    baseHp: 375,
    radius: 36,
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'chrono-ghost', thrusterOuter: '#6B21A8', thrusterCore: '#FDE047' },
    signature: 'time-fracture',
  },
  {
    id: 'B28_VALKYRIE_II',
    name: 'VALKYRIE MK-II',
    title: 'ORBITAL INTERCEPTOR WING',
    lairName: 'ORBITAL CARRIER RUNWAY',
    lairAccent: '#F472B6',
    turretRole: 'bolt-fan',
    minionRole: 'RUNWAY STRAFE LANES',
    abilityName: 'SONIC RUNWAY BARRAGE',
    abilityDesc: 'Calls telegraphed bombing runway lanes before diving diagonally across the arena with chevron spreads.',
    companionName: 'VALKYRIE WINGMEN',
    fourthWallEffectName: 'AFTERBURNER RUNWAY RAILS',
    threatColor: '#F472B6',
    accentColor: '#38E8FF',
    animStyle: 'wing-flap',
    matrix: B_VALKYRIE_II,
    palette: { W: '#FFFFFF', S: '#F472B6', G: '#BE185D', D: '#1E1B4B', K: '#38E8FF', C: '#FBCFE8', O: '#EC4899', R: '#F43F5E', Y: '#FDE047', P: '#C084FC' },
    baseHp: 380,
    radius: 35,
    skinFx: { thrusterStyle: 'plasma-needle', auraStyle: 'wing-trail', thrusterOuter: '#BE185D', thrusterCore: '#38E8FF' },
    signature: 'valkyrie-barrage',
  },
  {
    id: 'B29_HIVE_MOTHER',
    name: 'BIOMECH HIVE MOTHER',
    title: 'XENO BROOD SOVEREIGN',
    lairName: 'CORROSIVE CHITIN NURSERY',
    lairAccent: '#84CC16',
    turretRole: 'arc-spread',
    minionRole: 'INCUBATING BIO-COCOONS',
    abilityName: 'CHITIN BROOD SWARM',
    abilityDesc: 'Spawns armored Bio-Cocoons that hatch aggressive hornet drones while spilling corrosive acid pools.',
    companionName: 'BROOD SPITTER HORNETS',
    fourthWallEffectName: 'LIVING CHITIN MEMBRANE',
    threatColor: '#84CC16',
    accentColor: '#C026D3',
    animStyle: 'pulse-glow',
    matrix: B_HIVE_MOTHER,
    palette: { W: '#ECFCCB', S: '#84CC16', G: '#3F6212', D: '#1A2E05', K: '#D946EF', C: '#A3E635', O: '#65A30D', R: '#EC4899', Y: '#FEF08A', P: '#C026D3' },
    baseHp: 395,
    radius: 38,
    skinFx: { thrusterStyle: 'trident-triple', auraStyle: 'bio-spores', thrusterOuter: '#3F6212', thrusterCore: '#D946EF' },
    signature: 'bio-assault',
  },
  {
    id: 'B30_QUANTUM_MIRAGE',
    name: 'QUANTUM MIRAGE',
    title: 'HOLOGRAPHIC PHANTOM CORE',
    lairName: 'HALL OF FRACTURED MIRRORS',
    lairAccent: '#2DD4BF',
    turretRole: 'twin-lance',
    minionRole: 'HOLOGRAPHIC BOSS DECOYS',
    abilityName: 'PHANTOM MIRAGE SWAP',
    abilityDesc: 'Projects holographic clones that mirror fire; shatter a decoy to stagger the real core mid-teleport.',
    companionName: 'PHANTOM MIRROR NODES',
    fourthWallEffectName: 'PRISMATIC MIRAGE REFLECTION',
    threatColor: '#2DD4BF',
    accentColor: '#E879F9',
    animStyle: 'jitter-warp',
    matrix: B_QUANTUM_MIRAGE,
    palette: { W: '#F0FDFA', S: '#2DD4BF', G: '#0F766E', D: '#042F2E', K: '#E879F9', C: '#5EEAD4', O: '#14B8A6', R: '#F472B6', Y: '#FDE047', P: '#D946EF' },
    baseHp: 390,
    radius: 36,
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'chrono-ghost', thrusterOuter: '#0F766E', thrusterCore: '#E879F9', iridescent: true },
    signature: 'mirror-phantom',
  },
  {
    id: 'B31_DREAD_ENGINE',
    name: 'OBSIDIAN DREAD-ENGINE',
    title: 'FORTRESS BASTION MK-IV',
    lairName: 'IRON SIEGE BASTION WALL',
    lairAccent: '#F97316',
    turretRole: 'rail-burst',
    minionRole: 'FRONTAL BASTION PLATES',
    abilityName: 'IRON BASTION SIEGE',
    abilityDesc: 'Erects destructible armor plates in front of its hull while shelling the arena with cluster mortars.',
    companionName: 'SIEGE HOWITZER PODS',
    fourthWallEffectName: 'RIVETED IRON BULWARK',
    threatColor: '#F97316',
    accentColor: '#94A3B8',
    animStyle: 'hover-bob',
    matrix: B_DREAD_ENGINE,
    palette: { W: '#E2E8F0', S: '#64748B', G: '#334155', D: '#0F172A', K: '#FACC15', C: '#F97316', O: '#EA580C', R: '#EF4444', Y: '#FEF08A', P: '#94A3B8' },
    baseHp: 425,
    radius: 39,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#334155', thrusterCore: '#F97316' },
    signature: 'siege-citadel',
  },
  {
    id: 'B32_COMET_WYRM',
    name: 'ASTRAL COMET WYRM',
    title: 'STELLAR SERPENT DEVOURER',
    lairName: 'BLAZING METEOR STREAM',
    lairAccent: '#FB923C',
    turretRole: 'bolt-fan',
    minionRole: 'METEOR IMPACT ZONES',
    abilityName: 'SOLAR COMET SHOWER',
    abilityDesc: 'Weaves figure-8 serpent sweeps trailing glowing tail orbs while calling blazing meteor strike zones.',
    companionName: 'COMET SPRINTER FINS',
    fourthWallEffectName: 'BLAZING COMET WAKE',
    threatColor: '#FB923C',
    accentColor: '#38E8FF',
    animStyle: 'helix-sway',
    matrix: B_COMET_WYRM,
    palette: { W: '#FFF7ED', S: '#FB923C', G: '#C2410C', D: '#431407', K: '#38E8FF', C: '#FDBA74', O: '#F97316', R: '#EF4444', Y: '#FEF08A', P: '#38BDF8' },
    baseHp: 405,
    radius: 37,
    skinFx: { thrusterStyle: 'solar-ribbon', auraStyle: 'solar-flare', thrusterOuter: '#C2410C', thrusterCore: '#38E8FF' },
    signature: 'comet-tail',
  },
  {
    id: 'B33_GRAVITY_SOVEREIGN',
    name: 'GRAVITY SOVEREIGN',
    title: 'PULSAR BELT MONARCH',
    lairName: 'BINARY PULSAR RING SYSTEM',
    lairAccent: '#818CF8',
    turretRole: 'arc-spread',
    minionRole: 'ORBITAL BELT SHIELDS',
    abilityName: 'PULSAR ORBITAL BELT',
    abilityDesc: 'Surrounds itself with orbiting asteroid shield stones while sweeping twin rotating pulsar beams.',
    companionName: 'PULSAR ORBITER RINGS',
    fourthWallEffectName: 'ORBITAL PULSAR RING',
    threatColor: '#818CF8',
    accentColor: '#FACC15',
    animStyle: 'ring-orbit',
    matrix: B_GRAVITY_SOVEREIGN,
    palette: { W: '#EEF2FF', S: '#818CF8', G: '#3730A3', D: '#1E1B4B', K: '#FACC15', C: '#A5B4FC', O: '#6366F1', R: '#EC4899', Y: '#FDE047', P: '#C084FC' },
    baseHp: 415,
    radius: 37,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'void-ring', thrusterOuter: '#3730A3', thrusterCore: '#FACC15' },
    signature: 'orbital-pulsar',
  },
  {
    id: 'B34_GLITCH_VIRUS',
    name: 'NEON GLITCH-VIRUS',
    title: 'MALWARE KERNEL CORRUPTOR',
    lairName: 'OVERFLOW HEX MEMORY GRID',
    lairAccent: '#10B981',
    turretRole: 'twin-lance',
    minionRole: 'SECTOR LOCKDOWN TILES',
    abilityName: 'KERNEL CORRUPTION LOCK',
    abilityDesc: 'Infects rectangular floor sectors with glitch-lockdown tiles while teleporting mines across lanes.',
    companionName: 'TROJAN PACKET HACKERS',
    fourthWallEffectName: 'CORRUPTED HEX OVERFLOW',
    threatColor: '#10B981',
    accentColor: '#F43F5E',
    animStyle: 'jitter-warp',
    matrix: B_GLITCH_VIRUS,
    palette: { W: '#ECFDF5', S: '#10B981', G: '#047857', D: '#022C22', K: '#F43F5E', C: '#34D399', O: '#059669', R: '#FB7185', Y: '#FDE047', P: '#F43F5E' },
    baseHp: 400,
    radius: 36,
    skinFx: { thrusterStyle: 'synth-bars', auraStyle: 'glitch-scan', thrusterOuter: '#047857', thrusterCore: '#F43F5E', trimCycle: true },
    signature: 'virus-corruption',
  },
  {
    id: 'B35_GEMINI_SOL',
    name: 'TWIN SOLAR GEMINI',
    title: 'BINARY STAR ARCHONS',
    lairName: 'BINARY TWIN-SUN CORONA',
    lairAccent: '#FACC15',
    turretRole: 'twin-lance',
    minionRole: 'MIRROR TWIN AVATAR',
    abilityName: 'BINARY CROSS CONVERGENCE',
    abilityDesc: 'Projects an active Mirror Twin Avatar on the opposite flank firing synchronized converging cross-beams.',
    companionName: 'BINARY FLARE SENTINELS',
    fourthWallEffectName: 'TWIN SOLAR CORONA',
    threatColor: '#FACC15',
    accentColor: '#EC4899',
    animStyle: 'spin-core',
    matrix: B_GEMINI_SOL,
    palette: { W: '#FFFBEB', S: '#FACC15', G: '#B45309', D: '#451A03', K: '#EC4899', C: '#FDE047', O: '#F59E0B', R: '#F43F5E', Y: '#FEF08A', P: '#EC4899' },
    baseHp: 420,
    radius: 37,
    skinFx: { thrusterStyle: 'twin-lance', auraStyle: 'solar-flare', thrusterOuter: '#B45309', thrusterCore: '#EC4899' },
    signature: 'gemini-twins',
  },
  {
    id: 'B36_ABYSS_CRUSHER',
    name: 'ABYSSAL LEVIATHAN-X',
    title: 'TRENCH PRESSURE DREADNOUGHT',
    lairName: 'HADAL PRESSURE TRENCH',
    lairAccent: '#0EA5E9',
    turretRole: 'rail-burst',
    minionRole: 'PRESSURE CRUSH WALLS',
    abilityName: 'HADAL PRESSURE CRUSH',
    abilityDesc: 'Closes twin abyssal pressure currents inward from both flanks while pulsing expanding sonar rings.',
    companionName: 'TRENCH TORPEDO DRONES',
    fourthWallEffectName: 'HADAL DEPTH PRESSURE',
    threatColor: '#0EA5E9',
    accentColor: '#2DD4BF',
    animStyle: 'hover-bob',
    matrix: B_ABYSS_CRUSHER,
    palette: { W: '#E0F2FE', S: '#0EA5E9', G: '#0369A1', D: '#082F49', K: '#2DD4BF', C: '#38BDF8', O: '#0284C7', R: '#F43F5E', Y: '#5EEAD4', P: '#14B8A6' },
    baseHp: 435,
    radius: 38,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'void-ring', thrusterOuter: '#0369A1', thrusterCore: '#2DD4BF' },
    signature: 'depth-crusher',
  },
  {
    id: 'B37_STARFORGE_COLOSSUS',
    name: 'STARFORGE COLOSSUS',
    title: 'SOLAR ANVIL OVERCLOCK',
    lairName: 'MOLTEN DYSON FORGE CORE',
    lairAccent: '#F59E0B',
    turretRole: 'rail-burst',
    minionRole: 'ANVIL LASER SATELLITES',
    abilityName: 'DYSON FORGE OVERCLOCK',
    abilityDesc: 'Launches Anvil Satellites that cross-sweep molten slag lasers while hammering wide radial shockwaves.',
    companionName: 'FORGE WELDER PODS',
    fourthWallEffectName: 'MOLTEN DYSON SPARKS',
    threatColor: '#F59E0B',
    accentColor: '#FFFFFF',
    animStyle: 'ring-orbit',
    matrix: B_STARFORGE_COLOSSUS,
    palette: { W: '#FFFFFF', S: '#F59E0B', G: '#92400E', D: '#271406', K: '#38E8FF', C: '#FDE047', O: '#D97706', R: '#EF4444', Y: '#FEF08A', P: '#FB923C' },
    baseHp: 445,
    radius: 38,
    skinFx: { thrusterStyle: 'arc-sparks', auraStyle: 'solar-flare', thrusterOuter: '#92400E', thrusterCore: '#FFFFFF' },
    signature: 'forge-overclock',
  },
  {
    id: 'B38_ARACHNID',
    name: 'SPECTRAL ARACHNID',
    title: 'CYBER-SILK WEAVER',
    lairName: 'LASER SILK SPIDER-WEB',
    lairAccent: '#E879F9',
    turretRole: 'bolt-fan',
    minionRole: 'SILK LASER WEB ANCHORS',
    abilityName: 'GEOMETRIC WEB MATRIX',
    abilityDesc: 'Spins linked cyber-silk laser anchors across mid-arena while releasing agile homing spider-drones.',
    companionName: 'SILK SPINNER NODES',
    fourthWallEffectName: 'CYBER-SILK WEB CORNERS',
    threatColor: '#E879F9',
    accentColor: '#22D3EE',
    animStyle: 'pincer-snap',
    matrix: B_ARACHNID,
    palette: { W: '#FAE8FF', S: '#E879F9', G: '#86198F', D: '#2E1065', K: '#22D3EE', C: '#F0ABFC', O: '#C026D3', R: '#F43F5E', Y: '#67E8F9', P: '#A855F7' },
    baseHp: 430,
    radius: 37,
    skinFx: { thrusterStyle: 'stealth-split', auraStyle: 'hex-shield', thrusterOuter: '#86198F', thrusterCore: '#22D3EE' },
    signature: 'web-matrix',
  },
  {
    id: 'B39_MAGNETAR',
    name: 'MAGNETAR TITAN',
    title: 'FERRO-MAGNETIC COLOSSUS',
    lairName: 'MAGNETIC FLUX COLLIDER',
    lairAccent: '#38BDF8',
    turretRole: 'arc-spread',
    minionRole: 'BIPOLAR FLUX COILS',
    abilityName: 'MAGNETIC POLARITY STORM',
    abilityDesc: 'Alternates North/South magnetic polarity surges that pull your hull sideways and boomerang metal shards.',
    companionName: 'BIPOLAR FLUX COILS',
    fourthWallEffectName: 'MAGNETIC FLUX ARCS',
    threatColor: '#38BDF8',
    accentColor: '#EF4444',
    animStyle: 'spin-core',
    matrix: B_MAGNETAR,
    palette: { W: '#FFFFFF', S: '#94A3B8', G: '#334155', D: '#0F172A', K: '#FACC15', C: '#38BDF8', O: '#0284C7', R: '#EF4444', Y: '#FDE047', P: '#EC4899' },
    baseHp: 455,
    radius: 38,
    skinFx: { thrusterStyle: 'wingtip-jets', auraStyle: 'electric-arc', thrusterOuter: '#0284C7', thrusterCore: '#EF4444' },
    signature: 'magnet-storm',
  },
  {
    id: 'B40_PHOENIX',
    name: 'PYRO-PHOENIX SOVEREIGN',
    title: 'ETERNAL SOLAR ASH-WING',
    lairName: 'SOLAR CALDERA ASCENSION',
    lairAccent: '#FB7185',
    turretRole: 'bolt-fan',
    minionRole: 'EMBER FEATHER MINES',
    abilityName: 'SUPERNOVA WING REBIRTH',
    abilityDesc: 'Dives across mid-arena scattering igniting ember feathers that erupt in cross-flames at half health.',
    companionName: 'EMBER FALCON WINGS',
    fourthWallEffectName: 'PHOENIX FEATHER INFERNO',
    threatColor: '#FB7185',
    accentColor: '#FDE047',
    animStyle: 'wing-flap',
    matrix: B_PHOENIX,
    palette: { W: '#FFF1F2', S: '#FB7185', G: '#BE123C', D: '#4C0519', K: '#FDE047', C: '#FDA4AF', O: '#F97316', R: '#EF4444', Y: '#FEF08A', P: '#EC4899' },
    baseHp: 460,
    radius: 38,
    skinFx: { thrusterStyle: 'solar-ribbon', auraStyle: 'wing-trail', thrusterOuter: '#BE123C', thrusterCore: '#FDE047' },
    signature: 'phoenix-rebirth',
  },
  {
    id: 'B41_WARDEN',
    name: 'VOID WARDEN',
    title: 'SECURITY LOCKDOWN SENTINEL',
    lairName: 'MAX-SEC ORBITAL PRISON',
    lairAccent: '#F43F5E',
    turretRole: 'rail-burst',
    minionRole: 'SECURITY LASER CAGES',
    abilityName: 'SECURITY LOCKDOWN CAGE',
    abilityDesc: 'Projects shrinking laser perimeter cells around your fighter while sniper searchlights lock your escape lane.',
    companionName: 'WARDEN SNIPER TURRETS',
    fourthWallEffectName: 'SECURITY SCANNER GRID',
    threatColor: '#F43F5E',
    accentColor: '#38E8FF',
    animStyle: 'pulse-glow',
    matrix: B_WARDEN,
    palette: { W: '#FFF1F2', S: '#F43F5E', G: '#881337', D: '#090D16', K: '#38E8FF', C: '#FB7185', O: '#E11D48', R: '#DC2626', Y: '#FACC15', P: '#38BDF8' },
    baseHp: 470,
    radius: 38,
    skinFx: { thrusterStyle: 'heavy-core', auraStyle: 'hex-shield', thrusterOuter: '#881337', thrusterCore: '#38E8FF' },
    signature: 'warden-lock',
  },
  {
    id: 'B42_SERAPHIM',
    name: 'CRYSTAL SERAPHIM',
    title: 'HARMONIC RESONANCE ANGEL',
    lairName: 'CHORAL CRYSTAL CATHEDRAL',
    lairAccent: '#A5F3FC',
    turretRole: 'arc-spread',
    minionRole: 'HARMONIC RESONATORS',
    abilityName: 'CHORAL CRYSTAL RESONANCE',
    abilityDesc: 'Summons floating Crystal Resonators that link into shimmering harmonic laser chords until shattered.',
    companionName: 'SERAPH CHIME DRONES',
    fourthWallEffectName: 'CRYSTAL CATHEDRAL HALO',
    threatColor: '#A5F3FC',
    accentColor: '#F472B6',
    animStyle: 'wing-flap',
    matrix: B_SERAPHIM,
    palette: { W: '#FFFFFF', S: '#A5F3FC', G: '#0891B2', D: '#164E63', K: '#F472B6', C: '#ECFEFF', O: '#22D3EE', R: '#EC4899', Y: '#FDE047', P: '#C084FC' },
    baseHp: 480,
    radius: 38,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#0891B2', thrusterCore: '#F472B6', iridescent: true },
    signature: 'crystal-resonance',
  },
  {
    id: 'B43_RIFT_LORD',
    name: 'DIMENSIONAL RIFT-LORD',
    title: 'WORMHOLE ARCHITECT',
    lairName: 'TORN SPACETIME NEXUS',
    lairAccent: '#C084FC',
    turretRole: 'twin-lance',
    minionRole: 'PAIRED WORMHOLE PORTALS',
    abilityName: 'WORMHOLE FLANK WARP',
    abilityDesc: 'Opens paired spatial portals mid-arena that teleport incoming enemy shots to flank from unexpected angles.',
    companionName: 'RIFT CASTER ACOLYTES',
    fourthWallEffectName: 'TORN SPACETIME BORDER',
    threatColor: '#C084FC',
    accentColor: '#2DD4BF',
    animStyle: 'phase-flicker',
    matrix: B_RIFT_LORD,
    palette: { W: '#FAF5FF', S: '#C084FC', G: '#6B21A8', D: '#090D16', K: '#2DD4BF', C: '#E879F9', O: '#9333EA', R: '#EC4899', Y: '#5EEAD4', P: '#7C3AED' },
    baseHp: 495,
    radius: 39,
    skinFx: { thrusterStyle: 'void-helix', auraStyle: 'void-ring', thrusterOuter: '#6B21A8', thrusterCore: '#2DD4BF', trimCycle: true },
    signature: 'rift-portal',
  },
  {
    id: 'B44_OMEGA_GENESIS',
    name: 'OMEGA GENESIS CORE',
    title: 'APEX SINGULARITY ARCHITECT',
    lairName: 'PRIME GENESIS SINGULARITY',
    lairAccent: '#FACC15',
    turretRole: 'rail-burst',
    minionRole: 'TRI-STANCE GUARDIAN BITS',
    abilityName: 'OMEGA GENESIS PROTOCOL',
    abilityDesc: 'Cycles Solar Cage, Wormhole Warp, Polarity Vortex, and Hyper-Spiral stances with tri-edge escort bits.',
    companionName: 'GENESIS HYPER-GUARDIANS',
    fourthWallEffectName: 'PRIME GENESIS CORONA',
    threatColor: '#FACC15',
    accentColor: '#38E8FF',
    animStyle: 'ring-orbit',
    matrix: B_OMEGA_GENESIS,
    palette: { W: '#FFFFFF', S: '#FACC15', G: '#4338CA', D: '#030712', K: '#38E8FF', C: '#FDE047', O: '#EC4899', R: '#EF4444', Y: '#FEF08A', P: '#A855F7' },
    baseHp: 540,
    radius: 40,
    skinFx: { thrusterStyle: 'halo-ring', auraStyle: 'prism-halo', thrusterOuter: '#4338CA', thrusterCore: '#FACC15', iridescent: true, trimCycle: true },
    signature: 'omega-genesis',
  },
];

export const BOSS_ROSTER: BossSpec[] = BOSS_DEFINITIONS.map((spec, idx) => ({
  index: idx + 1,
  ...spec,
}));

export function getBossById(id: string): BossSpec {
  return BOSS_ROSTER.find((b) => b.id === id) ?? BOSS_ROSTER[0];
}

export function getBossForWave(wave: number, isBossRush = false): BossSpec {
  const bossIdx = isBossRush
    ? (wave - 1) % BOSS_ROSTER.length
    : (Math.max(0, Math.floor(wave / 3) - 1)) % BOSS_ROSTER.length;
  return BOSS_ROSTER[bossIdx];
}

export function pickRandomizedBossForWave(opts: {
  wave: number;
  isBossRush?: boolean;
  rng?: () => number;
  usedBossIds?: Set<string>;
  lastBossId?: string | null;
  practiceBossId?: string | null;
}): BossSpec {
  if (opts.practiceBossId) {
    return getBossById(opts.practiceBossId);
  }

  // Sector 60 Loop 1 Finale reserves Zero Singularity as the ultimate Sovereign climax
  if (!opts.isBossRush && opts.wave === 60 && !opts.usedBossIds?.has('B24_ZERO_GOD')) {
    return getBossById('B24_ZERO_GOD');
  }

  const rng = opts.rng ?? Math.random;
  const used = opts.usedBossIds ?? new Set<string>();
  const reserveOmegaForFinale = !opts.isBossRush && opts.wave < 60;

  let candidates = BOSS_ROSTER.filter((b) => {
    if (used.has(b.id)) return false;
    if (reserveOmegaForFinale && b.id === 'B24_ZERO_GOD') return false;
    return true;
  });

  if (candidates.length === 0) {
    // Cycle exhausted -> reset pool while avoiding back-to-back repeat
    candidates = BOSS_ROSTER.filter((b) => b.id !== opts.lastBossId);
  }

  const pickIdx = Math.floor(rng() * candidates.length);
  return candidates[Math.max(0, Math.min(candidates.length - 1, pickIdx))] ?? BOSS_ROSTER[0];
}

export interface StageBossTuning {
  stageRank: number;
  maxHp: number;
  fireRateMult: number;
  bulletSpeedMult: number;
  specialRateMult: number;
  extraSpread: number;
}

export function getStageBossTuning(opts: {
  wave: number;
  boss: BossSpec;
  difficulty: 'STANDARD' | 'VOID-HARD';
  isBossRush?: boolean;
  isPractice?: boolean;
  loopCount?: number;
}): StageBossTuning {
  // Stage rank 1..24 across regular sectors, softly capped in Practice/Loop 2+ so bosses never become tedious sponges
  const baseStage = opts.isPractice
    ? Math.max(2, Math.min(18, Math.round(opts.boss.index * 0.45)))
    : opts.isBossRush
      ? Math.max(1, opts.wave)
      : Math.max(1, Math.round(opts.wave / 3));
  const loopBoost = Math.max(0, (opts.loopCount ?? 1) - 1) * 6;
  const stageRank = baseStage + loopBoost;

  // Personality weight keeps tankier bosses slightly meatier (~0.9x..1.14x) without inflating fights
  const personalityWeight = 0.9 + ((opts.boss.baseHp - 145) / (540 - 145)) * 0.24;

  // Snappy, well-paced HP curve (~120 HP early -> ~290 mid -> ~420 late cap) for brisk ~15-26s boss fights
  const cappedLinear = Math.min(stageRank, 14) * 38 + Math.max(0, stageRank - 14) * 16;
  const stageTargetHp = Math.min(1250, 260 + cappedLinear);
  const rushFactor = opts.isBossRush ? 0.9 : 1;
  const diffFactor = opts.difficulty === 'VOID-HARD' ? 1.18 : 1;
  const maxHp = Math.max(
    105,
    Math.round(stageTargetHp * personalityWeight * rushFactor * diffFactor)
  );

  const clampedProgress = Math.min(1.4, Math.max(0, (stageRank - 1) / Math.max(1, BOSS_ROSTER.length - 1)));
  const hardMult = opts.difficulty === 'VOID-HARD' ? 1.12 : 1;

  const fireRateMult = (0.98 + clampedProgress * 0.62) * hardMult;
  const bulletSpeedMult = (0.96 + clampedProgress * 0.36) * (opts.difficulty === 'VOID-HARD' ? 1.1 : 1);
  const specialRateMult = (1.02 + clampedProgress * 0.5) * hardMult;
  const extraSpread = stageRank >= 11 ? 2 : stageRank >= 4 ? 1 : 0;

  return {
    stageRank,
    maxHp,
    fireRateMult,
    bulletSpeedMult,
    specialRateMult,
    extraSpread,
  };
}
