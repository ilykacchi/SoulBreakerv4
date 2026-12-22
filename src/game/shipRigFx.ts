import { ShipSkin } from './hubState';

export type EngineLayout =
  | 'mono'
  | 'twin'
  | 'wide-twin'
  | 'triple'
  | 'quad'
  | 'ring-hover'
  | 'rainbow-nyan';

export type ShipRigStyle =
  | 'vanguard-rails'
  | 'talon-fins'
  | 'mantis-mandibles'
  | 'needle-mach-cone'
  | 'solar-sail-mast'
  | 'trident-prongs'
  | 'triplane-prop'
  | 'crystal-facets'
  | 'stealth-radar-chevron'
  | 'arcade-8bit-brackets'
  | 'bat-echolocation'
  | 'scorpion-stinger'
  | 'gull-wing-stabilizers'
  | 'lunar-scythe-arc'
  | 'viper-dual-lances'
  | 'cyber-circuit-rails'
  | 'xfoil-quad-tips'
  | 'ufo-rim-beacons'
  | 'anvil-furnace-vents'
  | 'arwing-gdiffuser'
  | 'katana-plasma-edge'
  | 'cryo-snowflake-halo'
  | 'phoenix-fire-pinions'
  | 'catamaran-rift-bridge'
  | 'tesla-prong-arc'
  | 'seraph-feather-wings'
  | 'omega-triple-barrels'
  | 'eclipse-umbra-ring'
  | 'nebula-spiral-wake'
  | 'falcon-turbo-intakes'
  | 'supernova-8ray-corona'
  | 'chronos-clock-dial'
  | 'astral-compass-rose'
  | 'blackhole-accretion'
  | 'seraphim-six-halo'
  | 'cathedral-spires'
  | 'hyperion-rail-fork'
  | 'god-crown-orbit'
  | 'aegis-hex-bulwark'
  | 'nyan-star-sparkle'
  | 'kraken-bio-tentacles'
  | 'hammerhead-ram-bumper'
  | 'shiver-icicle-trail'
  | 'basilisk-serpent-coil'
  | 'wraith-scythe-mist'
  | 'meteor-slag-orbit'
  | 'butterfly-glasswings'
  | 'monolith-rune-slit'
  | 'zenith-floating-halo'
  | 'r9-force-wave-nose'
  | 'quantum-atomic-rings'
  | 'solstice-twin-crescents'
  | 'aether-boomerang-tip'
  | 'vortex-shuriken-spin'
  | 'carrier-twin-prows'
  | 'knight-royal-crest'
  | 'harpoon-hydro-wake'
  | 'hourglass-chrono-pendulum'
  | 'sunburst-ray-fan'
  | 'tuning-fork-resonance'
  | 'cyclotron-orbit-beads'
  | 'quasar-beam-emitter'
  | 'mothership-triple-domes'
  | 'lightning-bolt-zaps'
  | 'tesseract-rotating-cube'
  | 'scissor-stiletto-blades'
  | 'triad-link-beams'
  | 'wyvern-horned-crest'
  | 'buster-cannon-charge'
  | 'singularity-dual-shells'
  | 'greatsword-aura-blade'
  | 'infinity-lemniscate-loop'
  | 'saturn-tilted-ring'
  | 'ankh-solar-cross'
  | 'trilobite-chitin-spines'
  | 'double-helix-strands';

export interface ShipRigSpec {
  rig: ShipRigStyle;
  engines: EngineLayout;
}

export const SHIP_RIG_MAP: Record<string, ShipRigSpec> = {
  'OMEGA GENESIS': { rig: 'omega-triple-barrels', engines: 'triple' },
  'ASTRAL HYDRA': { rig: 'wyvern-horned-crest', engines: 'triple' },
  'VOID KRAKEN': { rig: 'kraken-bio-tentacles', engines: 'triple' },
  'SOLAR TITAN': { rig: 'hammerhead-ram-bumper', engines: 'wide-twin' },
  'CHRONO WARDEN': { rig: 'chronos-clock-dial', engines: 'ring-hover' },
  'AETHER SOVEREIGN': { rig: 'seraphim-six-halo', engines: 'quad' },
  VANGUARD: { rig: 'vanguard-rails', engines: 'twin' },
  CRIMSON: { rig: 'talon-fins', engines: 'twin' },
  EMERALD: { rig: 'mantis-mandibles', engines: 'twin' },
  COBALT: { rig: 'needle-mach-cone', engines: 'mono' },
  SOLAR: { rig: 'solar-sail-mast', engines: 'twin' },
  TRIDENT: { rig: 'trident-prongs', engines: 'triple' },
  'RED BARON': { rig: 'triplane-prop', engines: 'mono' },
  AMETHYST: { rig: 'crystal-facets', engines: 'mono' },
  NIGHTHAWK: { rig: 'stealth-radar-chevron', engines: 'twin' },
  'INVADER-78': { rig: 'arcade-8bit-brackets', engines: 'twin' },
  PHANTOM: { rig: 'bat-echolocation', engines: 'twin' },
  VENOM: { rig: 'scorpion-stinger', engines: 'mono' },
  GOLDWING: { rig: 'gull-wing-stabilizers', engines: 'twin' },
  'BLOOD MOON': { rig: 'lunar-scythe-arc', engines: 'twin' },
  'VIC VIPER': { rig: 'viper-dual-lances', engines: 'twin' },
  CYBERPUNK: { rig: 'cyber-circuit-rails', engines: 'twin' },
  'X-STRIKER': { rig: 'xfoil-quad-tips', engines: 'quad' },
  'AREA 51': { rig: 'ufo-rim-beacons', engines: 'ring-hover' },
  INFERNO: { rig: 'anvil-furnace-vents', engines: 'wide-twin' },
  'ARWING-64': { rig: 'arwing-gdiffuser', engines: 'quad' },
  RONIN: { rig: 'katana-plasma-edge', engines: 'mono' },
  FROSTBITE: { rig: 'cryo-snowflake-halo', engines: 'triple' },
  PHOENIX: { rig: 'phoenix-fire-pinions', engines: 'triple' },
  VOIDWALKER: { rig: 'catamaran-rift-bridge', engines: 'wide-twin' },
  'ARC VOLT': { rig: 'tesla-prong-arc', engines: 'twin' },
  VALKYRIE: { rig: 'seraph-feather-wings', engines: 'quad' },
  OMEGA: { rig: 'omega-triple-barrels', engines: 'triple' },
  ECLIPSE: { rig: 'eclipse-umbra-ring', engines: 'ring-hover' },
  NEBULA: { rig: 'nebula-spiral-wake', engines: 'twin' },
  'BLUE FALCON': { rig: 'falcon-turbo-intakes', engines: 'wide-twin' },
  SUPERNOVA: { rig: 'supernova-8ray-corona', engines: 'triple' },
  CHRONOS: { rig: 'chronos-clock-dial', engines: 'ring-hover' },
  ASTRAL: { rig: 'astral-compass-rose', engines: 'mono' },
  BLACKHOLE: { rig: 'blackhole-accretion', engines: 'ring-hover' },
  SERAPHIM: { rig: 'seraphim-six-halo', engines: 'quad' },
  CELESTIAL: { rig: 'cathedral-spires', engines: 'twin' },
  HYPERION: { rig: 'hyperion-rail-fork', engines: 'twin' },
  'STAR GOD': { rig: 'god-crown-orbit', engines: 'triple' },
  'SOUL GUARD': { rig: 'aegis-hex-bulwark', engines: 'wide-twin' },
  'NYAN CAT': { rig: 'nyan-star-sparkle', engines: 'rainbow-nyan' },
  KRAKEN: { rig: 'kraken-bio-tentacles', engines: 'triple' },
  SUNBREAKER: { rig: 'hammerhead-ram-bumper', engines: 'wide-twin' },
  SHIVER: { rig: 'shiver-icicle-trail', engines: 'mono' },
  BASILISK: { rig: 'basilisk-serpent-coil', engines: 'mono' },
  SPECTRE: { rig: 'wraith-scythe-mist', engines: 'wide-twin' },
  METEOR: { rig: 'meteor-slag-orbit', engines: 'twin' },
  PRISMATIC: { rig: 'butterfly-glasswings', engines: 'quad' },
  OBSIDIAN: { rig: 'monolith-rune-slit', engines: 'wide-twin' },
  ZENITH: { rig: 'zenith-floating-halo', engines: 'twin' },
  'R-9A ARROW': { rig: 'r9-force-wave-nose', engines: 'twin' },
  'NEO-VIPER': { rig: 'viper-dual-lances', engines: 'triple' },
  QUANTUM: { rig: 'quantum-atomic-rings', engines: 'ring-hover' },
  SOLSTICE: { rig: 'solstice-twin-crescents', engines: 'wide-twin' },
  AETHER: { rig: 'aether-boomerang-tip', engines: 'triple' },
  VORTEX: { rig: 'vortex-shuriken-spin', engines: 'ring-hover' },
  'TITAN-51': { rig: 'carrier-twin-prows', engines: 'wide-twin' },
  VALIANT: { rig: 'knight-royal-crest', engines: 'wide-twin' },
  NEPTUNE: { rig: 'harpoon-hydro-wake', engines: 'mono' },
  'SUPERNOVA-X': { rig: 'xfoil-quad-tips', engines: 'quad' },
  'SAMUS GUNSHIP': { rig: 'aegis-hex-bulwark', engines: 'wide-twin' },
  'CHRONOS-X': { rig: 'hourglass-chrono-pendulum', engines: 'mono' },
  SOLARIS: { rig: 'sunburst-ray-fan', engines: 'twin' },
  'VOID-STRIKER': { rig: 'stealth-radar-chevron', engines: 'wide-twin' },
  AEON: { rig: 'tuning-fork-resonance', engines: 'mono' },
  STELAR: { rig: 'astral-compass-rose', engines: 'twin' },
  PULSAR: { rig: 'cyclotron-orbit-beads', engines: 'ring-hover' },
  QUASAR: { rig: 'quasar-beam-emitter', engines: 'wide-twin' },
  'SUPER-SAUCER': { rig: 'mothership-triple-domes', engines: 'ring-hover' },
  'HYPER-KATANA': { rig: 'katana-plasma-edge', engines: 'twin' },
  'PAC-CHOMP': { rig: 'arcade-8bit-brackets', engines: 'ring-hover' },
  'TITAN-X': { rig: 'carrier-twin-prows', engines: 'wide-twin' },
  GOLIATH: { rig: 'anvil-furnace-vents', engines: 'wide-twin' },
  'VANGUARD-X': { rig: 'vanguard-rails', engines: 'quad' },
  'STORM-BREAKER': { rig: 'lightning-bolt-zaps', engines: 'mono' },
  'GRAVITY-SLUG': { rig: 'blackhole-accretion', engines: 'triple' },
  DIMENSION: { rig: 'tesseract-rotating-cube', engines: 'ring-hover' },
  INTERLOPER: { rig: 'scissor-stiletto-blades', engines: 'triple' },
  NEXUS: { rig: 'triad-link-beams', engines: 'wide-twin' },
  'APEX-WYVERN': { rig: 'wyvern-horned-crest', engines: 'wide-twin' },
  'BLUE BOMBER': { rig: 'buster-cannon-charge', engines: 'wide-twin' },
  SINGULARITY: { rig: 'singularity-dual-shells', engines: 'ring-hover' },
  'EVENT-HORIZON': { rig: 'eclipse-umbra-ring', engines: 'ring-hover' },
  'COSMIC-BLADE': { rig: 'greatsword-aura-blade', engines: 'mono' },
  'STAR-FORGE': { rig: 'anvil-furnace-vents', engines: 'quad' },
  SUPERLUMINAL: { rig: 'needle-mach-cone', engines: 'twin' },
  TACHYON: { rig: 'lightning-bolt-zaps', engines: 'wide-twin' },
  'QUANTUM-CORE': { rig: 'quantum-atomic-rings', engines: 'ring-hover' },
  'OMEGA-PRISM': { rig: 'crystal-facets', engines: 'quad' },
  'ZENITH-PRIME': { rig: 'zenith-floating-halo', engines: 'triple' },
  'EPOCH JET': { rig: 'chronos-clock-dial', engines: 'wide-twin' },
  SOVEREIGN: { rig: 'god-crown-orbit', engines: 'triple' },
  'GOD-SLAYER': { rig: 'greatsword-aura-blade', engines: 'mono' },
  INFINITY: { rig: 'infinity-lemniscate-loop', engines: 'ring-hover' },
  ETERNITY: { rig: 'saturn-tilted-ring', engines: 'mono' },
  IMMORTAL: { rig: 'ankh-solar-cross', engines: 'mono' },
  PRIMORDIAL: { rig: 'trilobite-chitin-spines', engines: 'triple' },
  GENESIS: { rig: 'double-helix-strands', engines: 'wide-twin' },
  'ASTRAL-LORD': { rig: 'god-crown-orbit', engines: 'twin' },
  'COSMIC-SOVEREIGN': { rig: 'seraphim-six-halo', engines: 'triple' },
  'SOUL BREAKER': { rig: 'seraphim-six-halo', engines: 'quad' },
};

export function getShipRigSpec(skinId: string): ShipRigSpec {
  return SHIP_RIG_MAP[skinId] ?? { rig: 'vanguard-rails', engines: 'twin' };
}

/**
 * Renders animated structural ship hardware, energy halos, wings, rails, or tendrils
 * seamlessly integrated onto the ship hull in the ship's exact palette.
 */
export function renderSkinStructuralRig(
  ctx: CanvasRenderingContext2D,
  skin: ShipSkin,
  time: number,
  px: number,
  layer: 'under' | 'over'
) {
  const { rig } = getShipRigSpec(skin.id);
  const cols = skin.matrix[0]?.length ?? 15;
  const rows = skin.matrix.length;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const primary = skin.palette.W;
  const sec = skin.palette.S;
  const core = skin.palette.C;
  const trim = skin.palette.R;

  ctx.save();
  if (layer === 'under') {
    switch (rig) {
      case 'phoenix-fire-pinions':
      case 'seraph-feather-wings':
      case 'butterfly-glasswings': {
        const flap = Math.sin(time * 7) * 0.14;
        ctx.strokeStyle = trim;
        ctx.fillStyle = `${sec}44`;
        ctx.lineWidth = Math.max(1.2, px * 0.55);
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.scale(dir, 1);
          ctx.rotate(flap);
          ctx.beginPath();
          ctx.moveTo(hw * 0.45, -hh * 0.15);
          ctx.lineTo(hw * 1.32, -hh * 0.48);
          ctx.lineTo(hw * 1.18, hh * 0.28);
          ctx.lineTo(hw * 0.52, hh * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        break;
      }
      case 'seraphim-six-halo':
      case 'god-crown-orbit':
      case 'zenith-floating-halo': {
        ctx.strokeStyle = core;
        ctx.lineWidth = Math.max(1.3, px * 0.55);
        ctx.globalAlpha = 0.62 + Math.sin(time * 5) * 0.18;
        ctx.beginPath();
        ctx.arc(0, 0, hw * 1.15, time * 0.9, time * 0.9 + Math.PI * 1.55);
        ctx.stroke();
        ctx.strokeStyle = trim;
        ctx.beginPath();
        ctx.arc(0, 0, hw * 1.15, time * 0.9 + Math.PI, time * 0.9 + Math.PI * 2.55);
        ctx.stroke();
        break;
      }
      case 'chronos-clock-dial':
      case 'hourglass-chrono-pendulum': {
        ctx.strokeStyle = trim;
        ctx.lineWidth = Math.max(1.2, px * 0.5);
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, hw * 1.12, 0, Math.PI * 2);
        ctx.stroke();
        for (let t = 0; t < 12; t++) {
          const ang = (t / 12) * Math.PI * 2 + time * 0.3;
          const r1 = hw * 0.98;
          const r2 = hw * 1.16;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
        break;
      }
      case 'blackhole-accretion':
      case 'singularity-dual-shells':
      case 'eclipse-umbra-ring': {
        ctx.save();
        ctx.rotate(Math.sin(time * 1.4) * 0.16);
        ctx.strokeStyle = sec;
        ctx.lineWidth = Math.max(1.6, px * 0.7);
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.ellipse(0, 0, hw * 1.28, hh * 0.42, -0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = core;
        ctx.lineWidth = Math.max(1, px * 0.4);
        ctx.beginPath();
        ctx.ellipse(0, 0, hw * 1.12, hh * 0.34, -0.22, time * 2, time * 2 + Math.PI * 1.4);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'saturn-tilted-ring':
      case 'quantum-atomic-rings': {
        for (const tilt of [-0.52, 0.52]) {
          ctx.strokeStyle = tilt < 0 ? core : trim;
          ctx.lineWidth = Math.max(1.1, px * 0.45);
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.ellipse(0, 0, hw * 1.24, hh * 0.38, tilt + Math.sin(time * 2) * 0.08, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'kraken-bio-tentacles':
      case 'basilisk-serpent-coil':
      case 'scorpion-stinger': {
        ctx.strokeStyle = sec;
        ctx.lineWidth = Math.max(1.6, px * 0.7);
        ctx.lineCap = 'round';
        for (const dir of [-1, 0, 1]) {
          if (rig === 'scorpion-stinger' && dir !== 0) continue;
          const ox = dir * hw * 0.45;
          const sway = Math.sin(time * 7 + dir * 1.8) * px * 2.1;
          ctx.beginPath();
          ctx.moveTo(ox, hh * 0.68);
          ctx.quadraticCurveTo(ox + sway * 0.6, hh * 1.02, ox - sway, hh * 1.32);
          ctx.stroke();
        }
        break;
      }
      case 'aether-boomerang-tip':
      case 'lunar-scythe-arc':
      case 'solstice-twin-crescents': {
        ctx.strokeStyle = trim;
        ctx.lineWidth = Math.max(1.3, px * 0.55);
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(0, hh * 0.15, hw * 1.12, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
        break;
      }
      case 'tesseract-rotating-cube': {
        ctx.save();
        ctx.rotate(time * 1.1);
        ctx.strokeStyle = core;
        ctx.lineWidth = Math.max(1.1, px * 0.45);
        ctx.globalAlpha = 0.55;
        const side = hw * 1.55;
        ctx.strokeRect(-side * 0.5, -side * 0.5, side, side);
        ctx.restore();
        break;
      }
      default:
        break;
    }
    ctx.restore();
    return;
  }

  // OVER LAYER — sharp front spears, Tesla arcs, spinning props, UFO beacons, rail barrels
  switch (rig) {
    case 'triplane-prop': {
      // High-RPM spinning brass/ivory propeller disc right on the biplane nose
      const propW = Math.max(3, Math.abs(Math.cos(time * 38)) * px * 5.2);
      ctx.fillStyle = trim;
      ctx.fillRect(Math.round(-propW * 0.5), Math.round(-hh - px * 0.9), Math.round(propW), Math.max(2, Math.round(px * 0.7)));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(-px * 0.4), Math.round(-hh - px * 1.0), Math.max(2, Math.round(px * 0.8)), Math.max(2, Math.round(px * 0.8)));
      break;
    }
    case 'tesla-prong-arc':
    case 'lightning-bolt-zaps': {
      // Crackling electric arc snapping across front prongs / hull
      const flicker = Math.floor(time * 24) % 2 === 0;
      ctx.strokeStyle = flicker ? '#FFFFFF' : core;
      ctx.lineWidth = Math.max(1.2, px * 0.52);
      ctx.beginPath();
      ctx.moveTo(-hw * 0.62, -hh * 0.78);
      ctx.lineTo(-hw * 0.2, -hh * (0.85 + Math.sin(time * 42) * 0.12));
      ctx.lineTo(hw * 0.2, -hh * (0.72 + Math.cos(time * 37) * 0.12));
      ctx.lineTo(hw * 0.62, -hh * 0.78);
      ctx.stroke();
      break;
    }
    case 'ufo-rim-beacons':
    case 'mothership-triple-domes': {
      // Rotating alien saucer rim lights across the wide equator
      const numLights = 5;
      const activeIdx = Math.floor(time * 10) % numLights;
      for (let i = 0; i < numLights; i++) {
        const lx = (-0.7 + (i / (numLights - 1)) * 1.4) * hw;
        const ly = -hh * 0.04;
        ctx.fillStyle = i === activeIdx ? '#FFFFFF' : i % 2 === 0 ? trim : core;
        ctx.globalAlpha = i === activeIdx ? 1 : 0.65;
        ctx.fillRect(Math.round(lx - px * 0.4), Math.round(ly - px * 0.4), Math.max(2, Math.round(px * 0.85)), Math.max(2, Math.round(px * 0.85)));
      }
      break;
    }
    case 'vortex-shuriken-spin':
    case 'cyclotron-orbit-beads': {
      // Rotating orbital energy nodes around the hull rim
      for (let i = 0; i < 3; i++) {
        const ang = time * 4.5 + (i * Math.PI * 2) / 3;
        const ox = Math.cos(ang) * hw * 1.02;
        const oy = Math.sin(ang) * hh * 1.02;
        ctx.fillStyle = i % 2 === 0 ? core : trim;
        ctx.beginPath();
        ctx.arc(ox, oy, Math.max(1.5, px * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'katana-plasma-edge':
    case 'greatsword-aura-blade':
    case 'scissor-stiletto-blades': {
      // Gleaming laser blade highlight traveling up the edge
      const glintProg = (time * 1.8) % 1;
      const gy = hh * 0.6 - glintProg * hh * 1.6;
      ctx.strokeStyle = core;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = Math.max(1.2, px * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -hh * 1.08);
      ctx.lineTo(0, -hh * 0.45);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-Math.round(px * 0.4), Math.round(gy), Math.max(2, Math.round(px * 0.8)), Math.max(2, Math.round(px * 1.4)));
      break;
    }
    case 'aegis-hex-bulwark':
    case 'knight-royal-crest':
    case 'hammerhead-ram-bumper': {
      // Luminous forward Aegis deflector arc
      ctx.strokeStyle = core;
      ctx.globalAlpha = 0.52 + Math.sin(time * 5) * 0.16;
      ctx.lineWidth = Math.max(1.3, px * 0.55);
      ctx.beginPath();
      ctx.arc(0, 0, hw * 1.05, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
      break;
    }
    case 'needle-mach-cone':
    case 'arwing-gdiffuser':
    case 'r9-force-wave-nose': {
      // Crisp supersonic bow Mach shockwave chevron
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = Math.max(1, px * 0.45);
      ctx.beginPath();
      ctx.moveTo(-hw * 0.55, -hh * 0.45);
      ctx.lineTo(0, -hh * 1.08);
      ctx.lineTo(hw * 0.55, -hh * 0.45);
      ctx.stroke();
      break;
    }
    case 'infinity-lemniscate-loop':
    case 'double-helix-strands':
    case 'triad-link-beams': {
      // Pulsing energy bridge linking the disconnected pods/loops
      ctx.strokeStyle = core;
      ctx.globalAlpha = 0.65 + Math.sin(time * 8) * 0.22;
      ctx.lineWidth = Math.max(1.2, px * 0.5);
      ctx.beginPath();
      ctx.moveTo(-hw * 0.42, 0);
      ctx.lineTo(hw * 0.42, 0);
      ctx.stroke();
      break;
    }
    case 'supernova-8ray-corona':
    case 'sunburst-ray-fan':
    case 'crystal-facets':
    case 'ankh-solar-cross': {
      // Rotating starlight glint flare at cockpit core
      ctx.save();
      ctx.rotate(time * 1.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.65;
      const r = px * 2.2;
      ctx.fillRect(-r, -px * 0.25, r * 2, px * 0.5);
      ctx.fillRect(-px * 0.25, -r, px * 0.5, r * 2);
      ctx.restore();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}
