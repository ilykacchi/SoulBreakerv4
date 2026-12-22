export type PlanetKind =
  | 'ring-cyan'
  | 'amber-saturn'
  | 'ice-moon'
  | 'violet-giant'
  | 'crimson-void'
  | 'binary-moons'
  | 'orbital-station'
  | 'solar-core';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface PlanetRamp {
  /** 7-stop tonal ramp from deepest shadow to specular highlight */
  stops: [RgbColor, RgbColor, RgbColor, RgbColor, RgbColor, RgbColor, RgbColor];
  ringBack: RgbColor;
  ringFront: RgbColor;
  ringGlow: RgbColor;
  ringShadow: RgbColor;
  atmos: RgbColor;
  accentA: RgbColor;
  accentB: RgbColor;
  moonColor: RgbColor;
}

function hex(h: string): RgbColor {
  const clean = h.startsWith('#') ? h.slice(1) : h;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

/** Classic 4x4 Bayer ordered dithering threshold matrix normalized to [0..15] */
export const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export const RGB_WHITE: RgbColor = { r: 255, g: 255, b: 255 };
export const RGB_LASER_RED: RgbColor = { r: 255, g: 65, b: 95 };
export const RGB_EMBER: RgbColor = { r: 251, g: 146, b: 60 };
export const RGB_GOLD: RgbColor = { r: 250, g: 204, b: 21 };
export const RGB_ICE_MAGENTA: RgbColor = { r: 232, g: 121, b: 249 };
export const RGB_CYAN: RgbColor = { r: 56, g: 232, b: 255 };
export const RGB_CRIMSON_ALERT: RgbColor = { r: 248, g: 113, b: 113 };
export const RGB_STEEL: RgbColor = { r: 148, g: 163, b: 184 };
export const RGB_VOID_CORE: RgbColor = { r: 30, g: 8, b: 54 };
export const RGB_VOID_MID: RgbColor = { r: 88, g: 28, b: 135 };
export const RGB_STORM_CORE: RgbColor = { r: 255, g: 241, b: 242 };
export const RGB_STORM_RED: RgbColor = { r: 225, g: 29, b: 72 };
export const RGB_STORM_PURPLE: RgbColor = { r: 126, g: 34, b: 206 };
export const RGB_CRUST_DARK: RgbColor = { r: 32, g: 9, b: 12 };

export const PLANET_RAMPS: Record<PlanetKind, PlanetRamp> = {
  'ring-cyan': {
    stops: [
      hex('#020712'),
      hex('#051428'),
      hex('#08274A'),
      hex('#0E4F82'),
      hex('#1CA3D8'),
      hex('#4CEEFF'),
      hex('#E4FFFF'),
    ],
    ringBack: hex('#164E63'),
    ringFront: hex('#22D3EE'),
    ringGlow: hex('#A5F3FC'),
    ringShadow: hex('#082032'),
    atmos: hex('#38E8FF'),
    accentA: hex('#FF415F'),
    accentB: hex('#FB923C'),
    moonColor: hex('#BAE6FD'),
  },
  'amber-saturn': {
    stops: [
      hex('#110602'),
      hex('#281005'),
      hex('#51220A'),
      hex('#8C3D12'),
      hex('#C96A18'),
      hex('#F5B82E'),
      hex('#FEF9C3'),
    ],
    ringBack: hex('#78350F'),
    ringFront: hex('#F59E0B'),
    ringGlow: hex('#FDE68A'),
    ringShadow: hex('#2B1406'),
    atmos: hex('#FACC15'),
    accentA: hex('#FB923C'),
    accentB: hex('#FDE047'),
    moonColor: hex('#FDE68A'),
  },
  'solar-core': {
    stops: [
      hex('#1D0602'),
      hex('#430E05'),
      hex('#7E1F08'),
      hex('#C2410C'),
      hex('#F5820B'),
      hex('#FACC15'),
      hex('#FFFDF0'),
    ],
    ringBack: hex('#92400E'),
    ringFront: hex('#FBBF24'),
    ringGlow: hex('#FEF08A'),
    ringShadow: hex('#451A03'),
    atmos: hex('#FBBF24'),
    accentA: hex('#C084FC'),
    accentB: hex('#FFFBEB'),
    moonColor: hex('#FEF08A'),
  },
  'orbital-station': {
    stops: [
      hex('#020A10'),
      hex('#061D29'),
      hex('#0B3749'),
      hex('#165D73'),
      hex('#2794AB'),
      hex('#67E8F9'),
      hex('#ECFEFF'),
    ],
    ringBack: hex('#155E75'),
    ringFront: hex('#38BDF8'),
    ringGlow: hex('#FACC15'),
    ringShadow: hex('#082534'),
    atmos: hex('#67E8F9'),
    accentA: hex('#FACC15'),
    accentB: hex('#F87171'),
    moonColor: hex('#E2E8F0'),
  },
  'ice-moon': {
    stops: [
      hex('#040814'),
      hex('#0B1630'),
      hex('#152B5C'),
      hex('#285094'),
      hex('#4E87D4'),
      hex('#93C5FD'),
      hex('#F0F9FF'),
    ],
    ringBack: hex('#1E3A8A'),
    ringFront: hex('#60A5FA'),
    ringGlow: hex('#E0F2FE'),
    ringShadow: hex('#0F172A'),
    atmos: hex('#93C5FD'),
    accentA: hex('#E879F9'),
    accentB: hex('#38E8FF'),
    moonColor: hex('#E0F2FE'),
  },
  'violet-giant': {
    stops: [
      hex('#080314'),
      hex('#180833'),
      hex('#34116B'),
      hex('#5B21B6'),
      hex('#8B5CF6'),
      hex('#C084FC'),
      hex('#F5F3FF'),
    ],
    ringBack: hex('#4C1D95'),
    ringFront: hex('#A855F7'),
    ringGlow: hex('#F5D0FE'),
    ringShadow: hex('#1E0B3B'),
    atmos: hex('#C084FC'),
    accentA: hex('#FB7185'),
    accentB: hex('#E879F9'),
    moonColor: hex('#F5D0FE'),
  },
  'binary-moons': {
    stops: [
      hex('#020F0B'),
      hex('#05231B'),
      hex('#0A4234'),
      hex('#0F7159'),
      hex('#16A37E'),
      hex('#34D399'),
      hex('#ECFDF5'),
    ],
    ringBack: hex('#115E59'),
    ringFront: hex('#22D3EE'),
    ringGlow: hex('#A7F3D0'),
    ringShadow: hex('#042F2E'),
    atmos: hex('#34D399'),
    accentA: hex('#FACC15'),
    accentB: hex('#22D3EE'),
    moonColor: hex('#67E8F9'),
  },
  'crimson-void': {
    stops: [
      hex('#100205'),
      hex('#26060B'),
      hex('#4F0E15'),
      hex('#881920'),
      hex('#C8322E'),
      hex('#F87171'),
      hex('#FEF2F2'),
    ],
    ringBack: hex('#7F1D1D'),
    ringFront: hex('#EF4444'),
    ringGlow: hex('#FCA5A5'),
    ringShadow: hex('#2B090C'),
    atmos: hex('#F87171'),
    accentA: hex('#FACC15'),
    accentB: hex('#FFFBEB'),
    moonColor: hex('#FCA5A5'),
  },
};

export const ECLIPSED_RAMP: PlanetRamp = {
  stops: [
    hex('#03050A'),
    hex('#070B15'),
    hex('#0C1324'),
    hex('#142038'),
    hex('#1E2F4F'),
    hex('#334155'),
    hex('#64748B'),
  ],
  ringBack: hex('#0F172A'),
  ringFront: hex('#1E293B'),
  ringGlow: hex('#334155'),
  ringShadow: hex('#050811'),
  atmos: hex('#334155'),
  accentA: hex('#7F1D1D'),
  accentB: hex('#991B1B'),
  moonColor: hex('#475569'),
};

export interface SphereLightingInput {
  /** Normalized sphere x in [-1, 1] */
  nx: number;
  /** Normalized sphere y in [-1, 1] */
  ny: number;
  /** Normalized sphere z in [0, 1] */
  nz: number;
  /** Integer pixel coordinates for Bayer ordered dithering */
  px: number;
  py: number;
  /** Optional surface albedo perturbation in [-0.35, 0.35] */
  albedoOffset?: number;
  /** Optional darkening multiplier (e.g. ring shadow across globe) in [0.4, 1] */
  shadowFactor?: number;
  /** Number of tonal stops (default 7) */
  stopCount?: number;
}

/**
 * Computes a 3D-lit, Fresnel-rimmed tonal index [0..stopCount-1] using
 * a classic 4x4 Bayer ordered dither matrix for crisp retro depth.
 */
export function sampleBayerSphereStop(input: SphereLightingInput): number {
  const {
    nx,
    ny,
    nz,
    px,
    py,
    albedoOffset = 0,
    shadowFactor = 1,
    stopCount = 7,
  } = input;

  // Upper-left key light normalized vector (-0.56, -0.52, 0.645)
  const diffuse = Math.max(0, nx * -0.56 + ny * -0.52 + nz * 0.645);
  // Subtle half-vector specular highlight on curved dome
  const spec = Math.pow(Math.max(0, nx * -0.32 + ny * -0.30 + nz * 0.90), 10) * 0.36;
  // Atmospheric Fresnel rim scatter on lit limb
  const fresnel = Math.pow(Math.max(0, 1 - nz), 2.3) * (0.28 + diffuse * 0.42);
  // Ambient bounce on dark side so planet silhouette remains legible against #02040A space
  const ambient = 0.08 + nz * 0.06;

  const rawTone = Math.max(
    0,
    Math.min(1, (ambient + diffuse * 0.68 + spec + fresnel + albedoOffset) * shadowFactor)
  );

  const scaled = rawTone * (stopCount - 1);
  const baseIdx = Math.floor(scaled);
  const frac = scaled - baseIdx;
  const bx = ((px % 4) + 4) % 4;
  const by = ((py % 4) + 4) % 4;
  const threshold = (BAYER_4X4[by][bx] + 0.5) / 16;

  const idx = frac > threshold ? baseIdx + 1 : baseIdx;
  return Math.max(0, Math.min(stopCount - 1, idx));
}

export function planetHasRing(kind: PlanetKind): boolean {
  return (
    kind === 'ring-cyan' ||
    kind === 'amber-saturn' ||
    kind === 'violet-giant' ||
    kind === 'orbital-station'
  );
}

/**
 * Evaluates procedural 3D spherical surface detail (bands, craters, continents, seams)
 * using true spherical longitude/latitude coordinates so features wrap with 3D curvature.
 */
export function sampleSurfaceFeature(
  kind: PlanetKind,
  nx: number,
  ny: number,
  nz: number,
  spinRad: number
): { albedoOffset: number; glowType: 0 | 1 | 2 } {
  const lon = Math.atan2(nx, Math.max(0.001, nz)) + spinRad;
  const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

  if (kind === 'ring-cyan') {
    const cloud = Math.sin(lon * 2.4 + Math.cos(lat * 4.0) * 1.4) * Math.cos(lat * 3.1);
    const polarCap = Math.abs(lat) > 1.12 ? 0.28 : 0;
    const isNight = nx * -0.56 + ny * -0.52 + nz * 0.645 < 0.08;
    const city =
      isNight &&
      Math.abs(lat) < 0.72 &&
      Math.sin(lon * 11.0) > 0.86 &&
      Math.cos(lat * 13.0) > 0.82;
    return {
      albedoOffset: polarCap + (cloud > 0.25 ? 0.16 : cloud < -0.35 ? -0.14 : 0),
      glowType: city ? 2 : 0,
    };
  }

  if (kind === 'amber-saturn') {
    const band = Math.sin(lat * 9.5 + Math.sin(lon * 2.0) * 0.35);
    const subBand = Math.cos(lat * 17.0);
    return {
      albedoOffset: band * 0.14 + subBand * 0.05,
      glowType: 0,
    };
  }

  if (kind === 'ice-moon') {
    const c1 = Math.hypot(lon - Math.floor(lon / 6.28) * 6.28 - 0.55, lat + 0.25);
    const c2 = Math.hypot(((lon + 1.8) % 6.28) - 2.4, lat - 0.38);
    let offset = Math.sin(lat * 6.0 + lon * 1.5) * 0.06;
    if (c1 < 0.32) offset = c1 > 0.22 ? 0.24 : -0.22;
    else if (c2 < 0.26) offset = c2 > 0.18 ? 0.22 : -0.20;
    return { albedoOffset: offset, glowType: 0 };
  }

  if (kind === 'orbital-station') {
    const mer = Math.abs(Math.sin(lon * 4.0));
    const par = Math.abs(Math.sin(lat * 5.0));
    const seam = mer < 0.09 || par < 0.09;
    const lightNode = mer < 0.12 && Math.abs(lat) < 0.14;
    return {
      albedoOffset: seam
        ? -0.22
        : (Math.floor(lon * 2.5) + Math.floor(lat * 3)) % 2 === 0
          ? 0.08
          : -0.04,
      glowType: lightNode ? 1 : 0,
    };
  }

  if (kind === 'violet-giant') {
    const band = Math.sin(lat * 8.0 + Math.cos(lon * 2.2) * 0.45) * 0.15;
    const dx = Math.sin((lon - 0.2) * 0.5) * 2.0;
    const dy = lat - 0.12;
    const dEye = Math.hypot(dx * 0.75, dy);
    if (dEye < 0.34) {
      return { albedoOffset: 0.22, glowType: dEye < 0.16 ? 2 : 1 };
    }
    return { albedoOffset: band, glowType: 0 };
  }

  if (kind === 'binary-moons') {
    const cont = Math.sin(lon * 2.2 + lat * 1.4) + Math.cos(lon * 3.5 - lat * 2.6) * 0.6;
    const aurora = Math.abs(lat) > 1.0 && Math.sin(lon * 5.0) > 0.4;
    return {
      albedoOffset: cont > 0.3 ? 0.15 : -0.1,
      glowType: aurora ? 2 : 0,
    };
  }

  if (kind === 'solar-core') {
    const cell = Math.sin(lon * 4.5 + lat * 3.0) * Math.cos(lat * 5.2 - lon * 2.0);
    return {
      albedoOffset: cell * 0.24,
      glowType: cell > 0.68 ? 2 : 0,
    };
  }

  // crimson-void: organic 3D spherical obsidian plates with jagged magma rifts
  const riftA = Math.abs(Math.sin(lon * 2.3 + Math.sin(lat * 3.6) * 0.95));
  const riftB = Math.abs(Math.cos(lat * 2.7 - Math.sin(lon * 2.1) * 0.75));
  const minRift = Math.min(riftA, riftB);
  if (minRift < 0.17) {
    return { albedoOffset: 0.28, glowType: minRift < 0.075 ? 2 : 1 };
  }
  const plateTex = Math.sin(lon * 5.0 + lat * 4.0) * 0.07;
  return { albedoOffset: plateTex - 0.12, glowType: 0 };
}

/**
 * Checks whether a back-ring point lies inside the planet's cast anti-solar shadow cylinder.
 */
export function isRingInPlanetShadow(lx: number, ly: number, r: number): boolean {
  const proj = lx * 0.73 + ly * 0.68;
  if (proj <= 0) return false;
  const perp = Math.abs(lx * -0.68 + ly * 0.73);
  return perp < r * 0.92;
}

export function setBufPx(
  buf: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  col: RgbColor,
  alpha = 255
) {
  if (x < 0 || x >= width || y < 0 || y >= height) return;
  const idx = (y * width + x) * 4;
  if (alpha >= 255) {
    buf[idx] = col.r;
    buf[idx + 1] = col.g;
    buf[idx + 2] = col.b;
    buf[idx + 3] = 255;
  } else if (alpha > 0) {
    const inv = 255 - alpha;
    const prevA = buf[idx + 3];
    if (prevA === 0) {
      buf[idx] = col.r;
      buf[idx + 1] = col.g;
      buf[idx + 2] = col.b;
      buf[idx + 3] = alpha;
    } else {
      buf[idx] = Math.round((col.r * alpha + buf[idx] * inv) / 255);
      buf[idx + 1] = Math.round((col.g * alpha + buf[idx + 1] * inv) / 255);
      buf[idx + 2] = Math.round((col.b * alpha + buf[idx + 2] * inv) / 255);
      buf[idx + 3] = Math.min(255, prevA + alpha);
    }
  }
}

export interface RenderPixelPlanetOptions {
  kind: PlanetKind;
  cx: number;
  cy: number;
  radius: number;
  time: number;
  spinOffset?: number;
  lit?: boolean;
  selected?: boolean;
  incoming?: boolean;
  reducedMotion?: boolean;
  showCorona?: boolean;
  showMoons?: boolean;
  showPhenomena?: boolean;
}

/**
 * Renders a complete 3D Bayer-dithered pixel-art planet (corona, depth-sorted moons,
 * multi-band rings with Cassini gaps & cast shadows, rotating spherical globe, and scars)
 * directly into an RGBA Uint8ClampedArray buffer.
 */
export function renderPixelPlanetToBuffer(
  buf: Uint8ClampedArray,
  width: number,
  height: number,
  opts: RenderPixelPlanetOptions
): void {
  const {
    kind,
    cx,
    cy,
    radius: r,
    time,
    spinOffset = 0,
    lit = true,
    selected = false,
    incoming = false,
    reducedMotion = false,
    showCorona = true,
    showMoons = true,
    showPhenomena = true,
  } = opts;

  const activeLit = lit || selected || incoming;
  const ramp = activeLit ? PLANET_RAMPS[kind] : ECLIPSED_RAMP;

  const drawPixelMoon = (
    mx: number,
    my: number,
    mr: number,
    colLit: RgbColor,
    colDark: RgbColor,
    alpha = 255
  ) => {
    for (let dy = -mr; dy <= mr; dy++) {
      for (let dx = -mr; dx <= mr; dx++) {
        if (dx * dx + dy * dy > mr * mr + 0.3) continue;
        const isLit = dx * -0.6 + dy * -0.55 < 0.25;
        setBufPx(buf, width, height, mx + dx, my + dy, isLit ? colLit : colDark, alpha);
      }
    }
  };

  // 1. Dithered Retro Pixel Atmospheric Corona
  if (showCorona) {
    const coronaMax = r + (selected || incoming ? 7 : 5);
    for (let py = cy - coronaMax; py <= cy + coronaMax; py++) {
      for (let px = cx - coronaMax; px <= cx + coronaMax; px++) {
        const dist = Math.hypot(px - cx, py - cy);
        if (dist < r - 0.5 || dist > coronaMax) continue;
        const t = 1 - (dist - r + 0.5) / (coronaMax - r + 0.5);
        const bayer = BAYER_4X4[((py % 4) + 4) % 4][((px % 4) + 4) % 4] / 16;
        if (t * (activeLit ? 0.85 : 0.42) > bayer + 0.12) {
          const col = incoming
            ? RGB_GOLD
            : selected && dist > r + 2.5
              ? ramp.stops[6]
              : ramp.atmos;
          setBufPx(buf, width, height, px, py, col, activeLit ? (selected ? 175 : 115) : 55);
        }
      }
    }
  }

  const hasRing = planetHasRing(kind);
  const ringTilt =
    kind === 'amber-saturn' ? -0.34 : kind === 'orbital-station' ? 0.28 : -0.27;
  const cosT = Math.cos(ringTilt);
  const sinT = Math.sin(ringTilt);
  const outerRx = r + Math.round(r * 0.82);
  const outerRy = Math.max(4, r * 0.38);
  const innerRx = r + Math.round(r * 0.52);
  const innerRy = Math.max(2.6, r * 0.24);

  // Orbiting moon coordinates (depth-sorted)
  const moonOrbitAng = (reducedMotion ? 0.7 : time * 0.78) + spinOffset;
  const moonBehind = Math.sin(moonOrbitAng) < 0;
  const moonOrbitRx = r + (hasRing ? Math.round(r * 1.05) : Math.round(r * 0.62));
  const moonOrbitRy = hasRing ? outerRy * 1.18 : Math.max(3.5, r * 0.3);
  const moonX = Math.round(
    cx + Math.cos(moonOrbitAng) * moonOrbitRx * cosT - Math.sin(moonOrbitAng) * moonOrbitRy * sinT
  );
  const moonY = Math.round(
    cy + Math.cos(moonOrbitAng) * moonOrbitRx * sinT + Math.sin(moonOrbitAng) * moonOrbitRy * cosT
  );
  const moonRadius = kind === 'binary-moons' ? Math.max(2, Math.round(r * 0.22)) : Math.max(1, Math.round(r * 0.11));

  if (showMoons && moonBehind) {
    drawPixelMoon(
      moonX,
      moonY,
      moonRadius,
      ramp.moonColor,
      ramp.stops[1],
      activeLit ? 190 : 100
    );
  }

  // 2. Multi-Band Retro Rings (with Cassini gap & planet cast shadow)
  const drawRingLayer = (frontHalf: boolean) => {
    if (!hasRing) return;
    const bands = [
      { rx: innerRx, ry: innerRy, dense: 88 },
      { rx: innerRx + 2.0, ry: innerRy + 0.9, dense: 98 },
      { rx: outerRx - 1.2, ry: outerRy - 0.5, dense: 112 },
      { rx: outerRx, ry: outerRy, dense: 120 },
    ];

    for (let b = 0; b < bands.length; b++) {
      const band = bands[b];
      for (let i = 0; i < band.dense; i++) {
        const ang = (Math.PI * 2 * i) / band.dense;
        if ((Math.sin(ang) >= 0) !== frontHalf) continue;

        if (kind === 'ring-cyan' && ang > 5.05 && ang < 5.75) continue;
        if (kind === 'amber-saturn' && ang > 2.18 && ang < 4.05) {
          if (i % 5 === 0 && b % 2 === 1) {
            const lx = Math.cos(ang) * (band.rx - ((i * 3) % 4));
            const ly = Math.sin(ang) * (band.ry + (i % 2 === 0 ? 1.5 : -1.5));
            const gx = Math.round(cx + lx * cosT - ly * sinT);
            const gy = Math.round(cy + lx * sinT + ly * cosT);
            setBufPx(buf, width, height, gx, gy, RGB_EMBER, activeLit ? 225 : 110);
            setBufPx(buf, width, height, gx + 1, gy, ramp.ringFront, activeLit ? 190 : 90);
          }
          continue;
        }
        if (kind === 'orbital-station' && (ang > 5.5 || ang < 0.72)) {
          if (i % 8 === 0 && b === 3) {
            const lx = Math.cos(ang) * (band.rx + 1);
            const ly = Math.sin(ang) * (band.ry + 0.5);
            const gx = Math.round(cx + lx * cosT - ly * sinT);
            const gy = Math.round(cy + lx * sinT + ly * cosT);
            setBufPx(buf, width, height, gx, gy, RGB_CRIMSON_ALERT, activeLit ? 240 : 120);
          }
          continue;
        }

        const warpR =
          kind === 'violet-giant' ? band.rx + Math.sin(ang * 5 + time * 2.8) * 1.2 : band.rx;
        const lx = Math.cos(ang) * warpR;
        const ly = Math.sin(ang) * band.ry;
        const rx = Math.round(cx + lx * cosT - ly * sinT);
        const ry = Math.round(cy + lx * sinT + ly * cosT);

        const inShadow = !frontHalf && isRingInPlanetShadow(lx, ly, r);
        const wave = Math.sin(ang * 2 - time * 4.5) > 0.72;

        let col: RgbColor;
        let alpha: number;
        if (inShadow) {
          col = ramp.ringShadow;
          alpha = activeLit ? 150 : 75;
        } else if (wave && activeLit && b >= 2) {
          col = ramp.ringGlow;
          alpha = frontHalf ? 255 : 175;
        } else {
          col = frontHalf ? ramp.ringFront : ramp.ringBack;
          alpha = frontHalf
            ? activeLit
              ? b === 1 || b === 3
                ? 245
                : 195
              : 120
            : activeLit
              ? 165
              : 85;
        }
        setBufPx(buf, width, height, rx, ry, col, alpha);
      }
    }
  };

  drawRingLayer(false);

  // Solar-core animated corona flares
  if (showPhenomena && kind === 'solar-core' && activeLit) {
    const flarePulse = Math.floor(time * 7) % 4;
    for (let f = 0; f < 10; f++) {
      if (f === 8) continue;
      const ang = (Math.PI * 2 * f) / 10 + (reducedMotion ? 0 : time * 0.42);
      const len = r + 2 + ((f + flarePulse) % 4);
      const fx = Math.round(cx + Math.cos(ang) * len);
      const fy = Math.round(cy + Math.sin(ang) * len);
      setBufPx(buf, width, height, fx, fy, f % 2 === 0 ? ramp.stops[6] : ramp.stops[5], 235);
      setBufPx(
        buf,
        width,
        height,
        Math.round(cx + Math.cos(ang) * (len - 1)),
        Math.round(cy + Math.sin(ang) * (len - 1)),
        ramp.stops[4],
        210
      );
    }
  }

  // 3. 3D Bayer-Dithered Sphere with Rotating Surface & Cast Ring Shadow
  const spinRad = reducedMotion ? 0.4 + spinOffset : time * 0.34 + spinOffset;
  const quakeStep = reducedMotion ? 0 : Math.sin(time * 2.5) * 0.7;

  for (let py = -r - 2; py <= r + 2; py++) {
    for (let px = -r - 2; px <= r + 2; px++) {
      let sx = px;
      let sy = py;
      if (kind === 'ice-moon' && px - py > r * 0.14) {
        sx = px - r * 0.1;
        sy = py + r * 0.1;
      }

      const distSq = sx * sx + sy * sy;
      if (distSq > r * r + 0.6) continue;

      let carvedOut = false;
      let customRgb: RgbColor | null = null;

      if (showPhenomena) {
        const sScale = r / 17;
        if (kind === 'ring-cyan') {
          const trenchDist = Math.abs(px + py * 1.15 - 3.6 * sScale);
          if (px > -4 * sScale && py < 6 * sScale && trenchDist < 1.65 * sScale) carvedOut = true;
          else if (px > -5 * sScale && py < 7 * sScale && trenchDist < 2.75 * sScale) {
            customRgb = Math.floor(time * 8 + px) % 2 === 0 ? RGB_LASER_RED : RGB_EMBER;
          }
        } else if (kind === 'amber-saturn') {
          const gouge = Math.hypot(px + r - 2.2 * sScale, py - 0.8 * sScale);
          const jag = ((px * 7 + py * 13) & 3) * 0.42 * sScale;
          if (gouge < 6.2 * sScale + jag) carvedOut = true;
          else if (gouge < 7.6 * sScale + jag) customRgb = RGB_EMBER;
        } else if (kind === 'solar-core') {
          const dVoid = Math.hypot(px - 6.8 * sScale, py + 6.5 * sScale);
          if (dVoid < 4.7 * sScale) {
            customRgb =
              (px + py + Math.floor(time * 6)) % 3 === 0 ? RGB_VOID_MID : RGB_VOID_CORE;
          } else if (dVoid < 6.4 * sScale) {
            customRgb = Math.floor(time * 7) % 2 === 0 ? ramp.accentA : ramp.stops[2];
          }
        } else if (kind === 'orbital-station') {
          if (px >= 2 * sScale && py <= -2 * sScale && Math.hypot(px, py) > r * 0.54) {
            if (
              (Math.abs(px - Math.round(3 * sScale)) < 1 ||
                Math.abs(py + Math.round(3 * sScale)) < 1 ||
                Math.abs(px + py - Math.round(2 * sScale)) < 1) &&
              Math.hypot(px, py) < r - 0.6
            ) {
              customRgb =
                Math.floor(time * 6 + px) % 4 === 0 ? RGB_CRIMSON_ALERT : RGB_STEEL;
            } else {
              carvedOut = true;
            }
          }
        } else if (kind === 'ice-moon') {
          const crackLine = px - py;
          if (crackLine >= 0 && crackLine <= 2.4 * sScale) {
            if (Math.abs(px) % 3 === 1) {
              customRgb = Math.floor(time * 6 + py) % 2 === 0 ? RGB_ICE_MAGENTA : RGB_CYAN;
            } else {
              carvedOut = true;
            }
          }
        } else if (kind === 'violet-giant') {
          const dx = px - 3 * sScale;
          const dy = py + 1.5 * sScale;
          const dStorm = Math.hypot(dx, dy);
          const swirlAng = Math.atan2(dy, dx) + dStorm * 0.55 - time * 3.0;
          if (dStorm < 7.4 * sScale) {
            if (dStorm < 2.2 * sScale) {
              customRgb = Math.floor(time * 9) % 2 === 0 ? RGB_STORM_CORE : ramp.accentA;
            } else if (Math.sin(swirlAng * 3) > 0.15) {
              customRgb = RGB_STORM_RED;
            } else {
              customRgb = RGB_STORM_PURPLE;
            }
          }
        } else if (kind === 'binary-moons') {
          const dArc = Math.hypot(px - (r - 2.5 * sScale), py + 1.5 * sScale);
          if (dArc < 4.0 * sScale) {
            customRgb = Math.floor(time * 9 + py) % 2 === 0 ? RGB_GOLD : ramp.stops[1];
          }
        }
      }

      if (carvedOut) continue;

      const worldX = cx + px;
      const worldY = cy + py;

      if (customRgb) {
        setBufPx(buf, width, height, worldX, worldY, customRgb, activeLit ? 255 : 175);
        continue;
      }

      const nx = sx / r;
      const ny = sy / r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

      // Ring cast shadow across southern hemisphere of ringed planets
      let shadowFactor = 1;
      if (hasRing) {
        const ringProjY = -px * sinT + py * cosT;
        if (ringProjY > 0.4 && ringProjY < r * 0.22 && nz > 0.2) {
          shadowFactor = 0.66;
        }
      }

      const feat = sampleSurfaceFeature(kind, nx, ny, nz, spinRad);

      if (feat.glowType === 2 && activeLit) {
        const gCol =
          kind === 'crimson-void'
            ? Math.floor(time * 6 + px + py) % 2 === 0
              ? RGB_GOLD
              : RGB_WHITE
            : ramp.accentA;
        setBufPx(buf, width, height, worldX, worldY, gCol, 245);
        continue;
      }
      if (feat.glowType === 1 && activeLit) {
        const gCol = kind === 'crimson-void' ? RGB_EMBER : ramp.atmos;
        setBufPx(buf, width, height, worldX, worldY, gCol, 230);
        continue;
      }

      const stopIdx = sampleBayerSphereStop({
        nx,
        ny,
        nz,
        px: worldX,
        py: worldY,
        albedoOffset: feat.albedoOffset,
        shadowFactor,
      });

      const rimCol =
        kind === 'crimson-void' && distSq > (r - 1.1) * (r - 1.1)
          ? RGB_CRUST_DARK
          : ramp.stops[stopIdx];

      setBufPx(buf, width, height, worldX, worldY, rimCol, 255);
    }
  }

  // 4. Unique External Invasion Phenomena
  if (showPhenomena && r >= 12) {
    if (kind === 'ring-cyan') {
      const fx = cx + r + 5;
      const fy = cy - r + 2 + Math.round(quakeStep);
      for (let bx = -2; bx <= 3; bx++) {
        for (let by = 0; by <= 1; by++) {
          setBufPx(buf, width, height, fx + bx, fy + by, RGB_CRIMSON_ALERT);
        }
      }
      setBufPx(buf, width, height, fx, fy - 1, RGB_WHITE);
    } else if (kind === 'amber-saturn') {
      for (let b = 0; b < 4; b++) {
        const bx = Math.round(cx - r - 4 - b * 3 + Math.sin(time * 2 + b) * 1.4);
        const by = Math.round(cy - 3 + b * 3 + Math.cos(time * 2.2 + b) * 1.0);
        const col = b === 0 ? RGB_GOLD : ramp.stops[3];
        setBufPx(buf, width, height, bx, by, col);
        setBufPx(buf, width, height, bx + 1, by, col);
        setBufPx(buf, width, height, bx, by + 1, col);
      }
    } else if (kind === 'solar-core') {
      const sx = cx + r + 6;
      const sy = cy - r + 3 + Math.round(Math.sin(time * 3) * 1.5);
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          setBufPx(buf, width, height, sx + dx, sy + dy, ramp.accentA);
        }
      }
      setBufPx(buf, width, height, sx, sy, ramp.stops[6]);
    } else if (kind === 'orbital-station') {
      if (Math.floor(time * 6) % 2 === 0) {
        setBufPx(buf, width, height, cx + 5, cy - 5, RGB_CRIMSON_ALERT);
        setBufPx(buf, width, height, cx + 6, cy - 5, RGB_CRIMSON_ALERT);
        setBufPx(buf, width, height, cx + 5, cy - 4, RGB_CRIMSON_ALERT);
      }
    } else if (kind === 'violet-giant') {
      for (let d = 0; d < 3; d++) {
        const ang = time * 2.4 + (Math.PI * 2 * d) / 3;
        const dx = Math.round(cx + 3 + Math.cos(ang) * (r + 7));
        const dy = Math.round(cy - 1 + Math.sin(ang) * 9);
        const col = d % 2 === 0 ? ramp.accentA : RGB_ICE_MAGENTA;
        setBufPx(buf, width, height, dx - 1, dy, col);
        setBufPx(buf, width, height, dx, dy, col);
        setBufPx(buf, width, height, dx + 1, dy, col);
        setBufPx(buf, width, height, dx, dy - 1, col);
      }
    }
  }

  // 5. Front Rings
  drawRingLayer(true);

  // 6. Front Orbiting Moons
  if (showMoons && !moonBehind) {
    drawPixelMoon(
      moonX,
      moonY,
      moonRadius,
      ramp.moonColor,
      ramp.stops[2],
      activeLit ? 255 : 150
    );
  }
}
