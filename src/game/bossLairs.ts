import { BossSpec } from './enemyCatalog';

export const LAIR_DIM = 600;

export interface LairRenderOpts {
  nowSec: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  frameStress: number;
  enraged: boolean;
  scroll: number;
}

export interface DynamicBiomeSpec {
  id: string;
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

export interface BiomeRenderOpts {
  nowSec: number;
  sector: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  frameStress: number;
  frenzy: number;
  overdrive: number;
  scroll: number;
  pHorizZ: number[];
}

function drawPolygon(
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

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot = 0,
  fill?: string,
  stroke?: string,
  lineWidth = 1.2
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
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

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1.2
) {
  drawPolygon(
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

function drawChevron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  stroke: string,
  lineWidth = 1.6,
  dir: 1 | -1 = 1
) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, cy - h * 0.5 * dir);
  ctx.lineTo(cx, cy + h * 0.5 * dir);
  ctx.lineTo(cx + w * 0.5, cy - h * 0.5 * dir);
  ctx.stroke();
}

const lairGlowSpriteCache = new Map<string, HTMLCanvasElement>();
function getCachedLairGlow(color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  let sprite = lairGlowSpriteCache.get(color);
  if (sprite) return sprite;
  if (lairGlowSpriteCache.size >= 32) {
    const oldest = lairGlowSpriteCache.keys().next().value;
    if (oldest !== undefined) lairGlowSpriteCache.delete(oldest);
  }
  sprite = document.createElement('canvas');
  sprite.width = 128;
  sprite.height = 128;
  const gctx = sprite.getContext('2d');
  if (!gctx) return null;
  const grad = gctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 128, 128);
  lairGlowSpriteCache.set(color, sprite);
  return sprite;
}

export function renderDynamicBiomeBackdrop(
  ctx: CanvasRenderingContext2D,
  biome: DynamicBiomeSpec,
  opts: BiomeRenderOpts
) {
  const { nowSec, px, vx, vy, frameStress, frenzy, overdrive, scroll, pHorizZ } = opts;
  const parallaxX = (LAIR_DIM * 0.5 - px) * 0.14;
  const velocityTilt = Math.max(-0.08, Math.min(0.08, -vx * 0.00025));
  const surgeBoost = frenzy > 0 ? 1.45 : overdrive > 0 ? 1.25 : 1 + Math.max(0, -vy) * 0.0014;
  const cx = LAIR_DIM * 0.5 + parallaxX * 0.45;
  const horizonY = 122;

  ctx.save();
  ctx.fillStyle = biome.bgColor;
  ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

  // Twin breathing cosmic nebulae responding to movement & combat stress (cached sprites)
  const pulse1 = Math.sin(nowSec * 2.2) * 38 + frameStress * 26;
  const nebA = getCachedLairGlow(biome.nebulaA);
  const nebB = getCachedLairGlow(biome.nebulaB);
  const r1 = 225 + pulse1;
  const r2 = 240 - pulse1 * 0.4;
  if (nebA) {
    ctx.drawImage(nebA, cx - 110 - r1, 165 - r1, r1 * 2, r1 * 2);
  }
  if (nebB) {
    ctx.drawImage(nebB, cx + 125 - r2, 410 - r2, r2 * 2, r2 * 2);
  }



  // Biome-distinct non-square backdrop accents (clean borders, no flank rocks)
  if (biome.id === 'neon-cyber-grid') {
    for (let k = 0; k < 7; k++) {
      const y = ((k * 105 + scroll * 1.4 * surgeBoost) % (LAIR_DIM + 80)) - 40;
      drawChevron(ctx, 18, y, 16, 12, 'rgba(240, 171, 252, 0.28)', 1.5, 1);
      drawChevron(ctx, LAIR_DIM - 18, y, 16, 12, 'rgba(217, 70, 239, 0.28)', 1.5, 1);
      drawHexagon(ctx, cx + (k % 2 === 0 ? -155 : 155), y, 12, 8, nowSec * 0.4 + k, undefined, 'rgba(168, 85, 247, 0.16)', 1);
    }
  } else if (biome.id === 'void-nebula-core') {
    // void-nebula-core: concentric diamond fracture rings + obsidian rift needles
    ctx.save();
    ctx.translate(cx, 165);
    ctx.rotate(nowSec * 0.22);
    for (let r = 1; r <= 3; r++) {
      const rad = 52 * r + Math.sin(nowSec * 2 + r) * 8;
      drawPolygon(
        ctx,
        Array.from({ length: 8 }, (_, idx) => {
          const a = (idx / 8) * Math.PI * 2;
          return [Math.cos(a) * rad, Math.sin(a) * rad * 0.72] as [number, number];
        }),
        undefined,
        r % 2 === 0 ? 'rgba(244, 63, 94, 0.18)' : 'rgba(245, 158, 11, 0.18)',
        1.2
      );
    }
    ctx.restore();
  }

  // Dynamic Cosmic Speed Streaks tied to ship thrust & overdrive
  ctx.lineWidth = 1.3;
  for (let c = 0; c < 4; c++) {
    const t = (scroll * (1.2 + c * 0.25) + c * 170) % (LAIR_DIM + 220);
    const sx = ((c * 149 + 70) % (LAIR_DIM - 80)) + 40 + parallaxX * 0.4;
    ctx.strokeStyle = biome.starPrimary;
    ctx.globalAlpha = 0.18 + Math.min(0.24, frameStress * 0.2);
    ctx.beginPath();
    ctx.moveTo(sx, t - 40);
    ctx.lineTo(sx - vx * 0.04, t - 40 - (18 + surgeBoost * 10));
    ctx.stroke();
  }

  ctx.restore();
}

export function renderBossLairBackdrop(
  ctx: CanvasRenderingContext2D,
  boss: BossSpec,
  opts: LairRenderOpts
) {
  const { nowSec, px, vx, frameStress, enraged, scroll } = opts;
  const parX = (LAIR_DIM * 0.5 - px) * 0.15;
  const cx = LAIR_DIM * 0.5 + parX * 0.45;
  const stress = Math.min(1.5, (enraged ? 1.25 : 0.9) + frameStress * 0.5);
  const sig = boss.signature;

  ctx.save();

  switch (sig) {
    case 'vortex-ring': {
      ctx.fillStyle = '#040611';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const g = ctx.createRadialGradient(cx, 190, 16, cx, 210, 320);
      g.addColorStop(0, 'rgba(236, 72, 153, 0.22)');
      g.addColorStop(0.5, 'rgba(56, 232, 255, 0.11)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Swirling octagonal abyssal trench contours
      for (let i = 0; i < 6; i++) {
        const phase = ((nowSec * 0.35 + i / 6) % 1);
        const rad = 36 + phase * 320;
        ctx.save();
        ctx.translate(cx, 200);
        ctx.rotate(nowSec * (i % 2 === 0 ? 0.28 : -0.22) + phase * 1.4);
        ctx.globalAlpha = (1 - phase) * 0.32 * stress;
        drawPolygon(
          ctx,
          Array.from({ length: 8 }, (_, k) => {
            const a = (k / 8) * Math.PI * 2;
            return [Math.cos(a) * rad, Math.sin(a) * rad * 0.75] as [number, number];
          }),
          undefined,
          i % 2 === 0 ? '#38E8FF' : '#EC4899',
          1.6
        );
        ctx.restore();
      }
      // Trench flank ribs
      for (let k = 0; k < 7; k++) {
        const y = ((k * 96 + scroll * 1.1) % (LAIR_DIM + 80)) - 40;
        drawChevron(ctx, 26, y, 22, 18, 'rgba(56, 232, 255, 0.25)', 1.5, 1);
        drawChevron(ctx, LAIR_DIM - 26, y, 22, 18, 'rgba(236, 72, 153, 0.25)', 1.5, 1);
      }
      break;
    }

    case 'corona-flare': {
      ctx.fillStyle = '#110803';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const sunG = ctx.createRadialGradient(cx, 120, 20, cx, 130, 340);
      sunG.addColorStop(0, 'rgba(250, 204, 21, 0.26)');
      sunG.addColorStop(0.5, 'rgba(249, 115, 22, 0.14)');
      sunG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sunG;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Rotating Dyson Crucible segmented arcs
      ctx.save();
      ctx.translate(cx, 125);
      for (let ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.rotate(nowSec * (ring % 2 === 0 ? 0.25 : -0.32));
        const r = 105 + ring * 58;
        ctx.strokeStyle = ring === 1 ? 'rgba(251, 146, 60, 0.28)' : 'rgba(250, 204, 21, 0.24)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([28, 18]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Rising solar flare diamond embers
      for (let i = 0; i < 12; i++) {
        const ey = LAIR_DIM - ((scroll * (1.2 + (i % 3) * 0.2) + i * 74) % (LAIR_DIM + 40));
        const ex = ((i * 53 + 35) % (LAIR_DIM - 70)) + 35 + Math.sin(nowSec * 3 + i) * 14;
        drawDiamond(ctx, ex, ey, 4, 7, 'rgba(253, 224, 71, 0.24)', 'rgba(251, 146, 60, 0.45)', 1);
      }
      break;
    }

    case 'cryo-shatter': {
      ctx.fillStyle = '#030C16';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const iceG = ctx.createRadialGradient(cx, 240, 15, cx, 260, 340);
      iceG.addColorStop(0, 'rgba(103, 232, 249, 0.18)');
      iceG.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = iceG;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Faceted crystalline floor prism lattice
      for (let i = 0; i < 6; i++) {
        const y = ((i * 115 + scroll * 0.65) % (LAIR_DIM + 80)) - 40;
        const x = 135 + ((i * 137) % 330) + parX * 0.3;
        drawPolygon(
          ctx,
          [
            [x, y - 22],
            [x + 16, y - 8],
            [x + 10, y + 20],
            [x - 12, y + 18],
            [x - 18, y - 6],
          ],
          'rgba(14, 165, 233, 0.08)',
          'rgba(125, 211, 252, 0.25)',
          1
        );
      }
      break;
    }

    case 'chrono-blink': {
      ctx.fillStyle = '#090616';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const cg = ctx.createRadialGradient(cx, 250, 12, cx, 250, 310);
      cg.addColorStop(0, 'rgba(168, 85, 247, 0.2)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Clockwork Astrolabe rings & sweeping pendulum hand
      ctx.save();
      ctx.translate(cx, 240);
      for (let r = 0; r < 3; r++) {
        ctx.save();
        ctx.rotate(nowSec * (r % 2 === 0 ? 0.35 : -0.52));
        const rad = 95 + r * 62;
        ctx.strokeStyle = r === 1 ? 'rgba(56, 232, 255, 0.24)' : 'rgba(192, 132, 252, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        for (let t = 0; t < 12; t++) {
          const a = (t / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (rad - 7), Math.sin(a) * (rad - 7));
          ctx.lineTo(Math.cos(a) * (rad + 7), Math.sin(a) * (rad + 7));
          ctx.stroke();
        }
        ctx.restore();
      }
      // Oscillating Chrono Pendulum
      const pendA = Math.sin(nowSec * 1.4) * 0.72 + Math.PI * 0.5;
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -180);
      ctx.lineTo(Math.cos(pendA) * 260, -180 + Math.sin(pendA) * 260);
      ctx.stroke();
      drawDiamond(ctx, Math.cos(pendA) * 260, -180 + Math.sin(pendA) * 260, 14, 22, 'rgba(56, 232, 255, 0.16)', 'rgba(192, 132, 252, 0.42)', 1.4);
      ctx.restore();
      break;
    }

    case 'siege-mortar': {
      ctx.fillStyle = '#0B0B0D';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Bastion Railyard armor deck hex-plates + caution chevrons
      for (let r = 0; r < 6; r++) {
        const y = ((r * 120 + scroll * 1.05) % (LAIR_DIM + 120)) - 60;
        for (const sideX of [85, LAIR_DIM - 85]) {
          drawHexagon(ctx, sideX + parX * 0.3, y, 36, 28, 0, 'rgba(30, 41, 59, 0.42)', 'rgba(249, 115, 22, 0.24)', 1.3);
          drawChevron(ctx, sideX + parX * 0.3, y, 24, 14, 'rgba(250, 204, 21, 0.22)', 1.8, -1);
        }
      }
      // Armored steel rail tracks
      for (const railX of [185, 415]) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(railX + parX * 0.2, 0);
        ctx.lineTo(railX + parX * 0.2, LAIR_DIM);
        ctx.stroke();
      }
      break;
    }

    case 'hydra-stream': {
      ctx.fillStyle = '#031108';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const vg = ctx.createRadialGradient(cx, 320, 20, cx, 320, 320);
      vg.addColorStop(0, 'rgba(74, 222, 128, 0.18)');
      vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Undulating caustic venom rivers + hexagonal bio-vats
      for (const side of [-1, 1]) {
        ctx.strokeStyle = 'rgba(163, 230, 53, 0.26)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let y = 0; y <= LAIR_DIM; y += 24) {
          const x = cx + side * 185 + Math.sin(y * 0.02 + nowSec * 2.2 + side) * 26;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const y = ((i * 115 + scroll * 0.95) % (LAIR_DIM + 90)) - 45;
        const x = i % 2 === 0 ? 78 : LAIR_DIM - 78;
        drawHexagon(ctx, x + parX * 0.35, y, 24, 18, nowSec * 0.5 + i, 'rgba(21, 128, 61, 0.22)', 'rgba(74, 222, 128, 0.34)', 1.2);
      }
      break;
    }

    case 'phantom-scythe': {
      ctx.fillStyle = '#0C0307';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Ghostly crescent scythe slash rifts in background sky
      for (let s = 0; s < 3; s++) {
        const sy = 150 + s * 145;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(nowSec + s) * 40, sy, 95, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      break;
    }

    case 'tesla-ricochet': {
      ctx.fillStyle = '#040814';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const tg = ctx.createRadialGradient(cx, 260, 20, cx, 260, 320);
      tg.addColorStop(0, 'rgba(56, 232, 255, 0.18)');
      tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Ambient background lightning arcs
      if (Math.sin(nowSec * 9) > 0.3) {
        ctx.strokeStyle = Math.floor(nowSec * 14) % 2 === 0 ? 'rgba(56, 232, 255, 0.22)' : 'rgba(250, 204, 21, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const ay = 130 + ((Math.floor(nowSec * 4) * 97) % 340);
        ctx.moveTo(26, ay);
        for (let s = 1; s <= 7; s++) {
          ctx.lineTo(26 + ((LAIR_DIM - 52) * s) / 8, ay + Math.sin(nowSec * 30 + s * 2) * 18);
        }
        ctx.lineTo(LAIR_DIM - 26, ay);
        ctx.stroke();
      }
      break;
    }

    case 'swarm-hatch': {
      ctx.fillStyle = '#080E05';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Scrolling hexagonal honeycomb brood nest
      const hexR = 34;
      const rowH = hexR * 1.5;
      const colW = hexR * Math.sqrt(3);
      const yOff = (scroll * 0.7) % (rowH * 2);
      for (let r = -1; r < 13; r++) {
        for (let c = 0; c < 11; c++) {
          if ((r + c) % 3 === 0) continue; // organic broken hive silhouette
          const hx = c * colW + (r % 2 === 0 ? 0 : colW * 0.5) + parX * 0.2;
          const hy = r * rowH + yOff;
          const distEdge = Math.min(hx, LAIR_DIM - hx);
          if (distEdge > 155 && hy > 90 && hy < 510) continue; // keep center clear for bullet clarity
          drawHexagon(
            ctx,
            hx,
            hy,
            hexR * 0.88,
            hexR * 0.88,
            Math.PI / 6,
            'rgba(63, 98, 18, 0.14)',
            (r + c) % 2 === 0 ? 'rgba(163, 230, 53, 0.2)' : 'rgba(217, 70, 239, 0.18)',
            1.1
          );
        }
      }
      break;
    }

    case 'prism-cross': {
      ctx.fillStyle = '#070614';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Diagonal refracted RGB spectrum ribbons
      const cols = ['#EF4444', '#FACC15', '#4ADE80', '#38E8FF', '#EC4899'];
      for (let i = 0; i < cols.length; i++) {
        const shift = Math.sin(nowSec * 1.4 + i) * 35;
        ctx.strokeStyle = cols[i];
        ctx.globalAlpha = 0.12;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(0, 75 + i * 95 + shift);
        ctx.lineTo(LAIR_DIM, 220 + i * 75 - shift);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (let k = 0; k < 6; k++) {
        const y = ((k * 120 + scroll * 0.9) % (LAIR_DIM + 80)) - 40;
        const x = 110 + ((k * 163) % 380) + parX * 0.4;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(nowSec * 0.6 + k);
        drawPolygon(ctx, [[0, -18], [16, 12], [-16, 12]], 'rgba(244, 114, 182, 0.09)', 'rgba(56, 232, 255, 0.28)', 1.2);
        ctx.restore();
      }
      break;
    }

    case 'bastion-orbs': {
      ctx.fillStyle = '#07060F';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Rotating amethyst citadel ring
      ctx.save();
      ctx.translate(cx, 250);
      ctx.rotate(nowSec * 0.18);
      drawHexagon(ctx, 0, 0, 175, 175, 0, undefined, 'rgba(168, 85, 247, 0.18)', 1.5);
      drawHexagon(ctx, 0, 0, 132, 132, Math.PI / 6, undefined, 'rgba(148, 163, 184, 0.16)', 1.2);
      ctx.restore();
      break;
    }

    case 'magma-cluster': {
      ctx.fillStyle = '#140502';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const mg = ctx.createLinearGradient(0, 0, 0, LAIR_DIM);
      mg.addColorStop(0, 'rgba(154, 52, 18, 0.12)');
      mg.addColorStop(1, 'rgba(249, 115, 22, 0.24)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Jagged glowing caldera fissure veins
      for (let f = 0; f < 4; f++) {
        const baseX = 90 + f * 140 + parX * 0.25;
        ctx.strokeStyle = f % 2 === 0 ? 'rgba(251, 146, 60, 0.28)' : 'rgba(254, 240, 138, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let y = 0; y <= LAIR_DIM; y += 30) {
          const jx = baseX + Math.sin((y + scroll * 0.8) * 0.03 + f * 2) * 18;
          if (y === 0) ctx.moveTo(jx, y);
          else ctx.lineTo(jx, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 'glitch-grid': {
      ctx.fillStyle = '#020B06';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // 4 Firewall Matrix lanes matching glitch-grid boss columns!
      const cols = [90, 230, 370, 510];
      for (let i = 0; i < cols.length; i++) {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.2)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(cols[i], 0);
        ctx.lineTo(cols[i], LAIR_DIM);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (let r = 0; r < 10; r++) {
        const y = ((r * 72 + scroll * 1.6) % (LAIR_DIM + 60)) - 30;
        const lane = cols[r % 4];
        drawChevron(ctx, lane, y, 22, 12, 'rgba(74, 222, 128, 0.24)', 1.5, 1);
      }
      break;
    }

    case 'valkyrie-dive': {
      ctx.fillStyle = '#040C18';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Supersonic Mach cones
      for (let m = 0; m < 4; m++) {
        const my = ((m * 175 + scroll * 2.4) % (LAIR_DIM + 120)) - 60;
        drawChevron(ctx, cx, my, 240, 48, 'rgba(226, 232, 240, 0.13)', 1.5, -1);
      }
      break;
    }

    case 'singularity-pull': {
      ctx.fillStyle = '#050512';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const sg = ctx.createRadialGradient(cx, 300, 12, cx, 300, 310);
      sg.addColorStop(0, 'rgba(129, 140, 248, 0.24)');
      sg.addColorStop(0.55, 'rgba(244, 114, 182, 0.08)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Tilted elliptical accretion rings & inward spiral rays
      ctx.save();
      ctx.translate(cx, 300);
      for (let r = 0; r < 4; r++) {
        ctx.save();
        ctx.rotate(nowSec * (r % 2 === 0 ? 0.3 : -0.25) + r * 0.4);
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(129, 140, 248, 0.25)' : 'rgba(244, 114, 182, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 110 + r * 56, 52 + r * 28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'eclipse-spiral': {
      ctx.fillStyle = '#0E0306';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Giant shrouded eclipse sun silhouette in the upper temple sky
      ctx.save();
      const ex = cx;
      const ey = 148;
      ctx.fillStyle = '#050103';
      ctx.beginPath();
      ctx.arc(ex, ey, 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = enraged ? 'rgba(239, 68, 68, 0.48)' : 'rgba(250, 204, 21, 0.36)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, ey, 75 + Math.sin(nowSec * 3) * 3, 0, Math.PI * 2);
      ctx.stroke();
      for (let r = 0; r < 10; r++) {
        const a = nowSec * 0.2 + (r / 10) * Math.PI * 2;
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(239, 68, 68, 0.16)' : 'rgba(250, 204, 21, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex + Math.cos(a) * 82, ey + Math.sin(a) * 82);
        ctx.lineTo(ex + Math.cos(a) * 280, ey + Math.sin(a) * 280);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'paradox-cage': {
      ctx.fillStyle = '#080A14';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Golden stepped obelisks & quantum triangle tessellation
      for (let k = 0; k < 5; k++) {
        const y = ((k * 135 + scroll * 0.8) % (LAIR_DIM + 90)) - 45;
        drawPolygon(ctx, [[10, y + 26], [34, y - 24], [58, y + 26]], 'rgba(250, 204, 21, 0.08)', 'rgba(253, 224, 71, 0.3)', 1.2);
        drawPolygon(ctx, [[LAIR_DIM - 58, y + 26], [LAIR_DIM - 34, y - 24], [LAIR_DIM - 10, y + 26]], 'rgba(56, 232, 255, 0.08)', 'rgba(56, 232, 255, 0.3)', 1.2);
      }
      ctx.save();
      ctx.translate(cx, 255);
      ctx.rotate(nowSec * 0.25);
      drawPolygon(ctx, [[0, -145], [126, 73], [-126, 73]], undefined, 'rgba(253, 224, 71, 0.2)', 1.5);
      ctx.rotate(Math.PI);
      drawPolygon(ctx, [[0, -145], [126, 73], [-126, 73]], undefined, 'rgba(56, 232, 255, 0.2)', 1.5);
      ctx.restore();
      break;
    }

    case 'starforge-turret': {
      ctx.fillStyle = '#120A03';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Rotating celestial foundry cogwheel silhouettes & gantry beams
      ctx.save();
      ctx.translate(cx, 205);
      ctx.rotate(nowSec * 0.25);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.2)';
      ctx.lineWidth = 2;
      for (let t = 0; t < 12; t++) {
        const a1 = (t / 12) * Math.PI * 2;
        const a2 = ((t + 0.45) / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(0, 0, 185, a1, a2);
        ctx.arc(0, 0, 165, a2, a1, true);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
      for (let i = 0; i < 6; i++) {
        const sy = ((scroll * 1.3 + i * 110) % (LAIR_DIM + 40)) - 20;
        drawDiamond(ctx, 45 + (i % 2) * 510, LAIR_DIM - sy, 4, 8, 'rgba(250, 204, 21, 0.32)', 'rgba(255, 255, 255, 0.4)', 1);
      }
      break;
    }

    case 'kraken-lash': {
      ctx.fillStyle = '#021012';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      const kg = ctx.createRadialGradient(cx, 240, 20, cx, 240, 320);
      kg.addColorStop(0, 'rgba(45, 212, 191, 0.16)');
      kg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = kg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);

      // Coiling sunken bio-cables swaying along abyssal flanks
      for (const side of [-1, 1]) {
        ctx.strokeStyle = side < 0 ? 'rgba(45, 212, 191, 0.28)' : 'rgba(236, 72, 153, 0.24)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let y = 0; y <= LAIR_DIM; y += 22) {
          const x = (side < 0 ? 44 : LAIR_DIM - 44) + Math.sin(y * 0.025 + nowSec * 2.4 + side) * 18;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Abyssal sonar sweep waves
      const pulse = (nowSec * 0.4) % 1;
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 1 - pulse;
      ctx.beginPath();
      ctx.arc(cx, 160, 40 + pulse * 300, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    }

    case 'soul-shatter': {
      ctx.fillStyle = '#060312';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Fractured infinity dimensional shards & 8-point Void Star
      ctx.save();
      ctx.translate(cx, 250);
      ctx.rotate(nowSec * 0.22);
      const starPts: [number, number][] = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 195 : 88;
        starPts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      drawPolygon(ctx, starPts, 'rgba(67, 56, 202, 0.08)', 'rgba(56, 232, 255, 0.24)', 1.5);
      ctx.rotate(-nowSec * 0.45);
      drawPolygon(
        ctx,
        starPts.map(([sx, sy]) => [sx * 0.62, sy * 0.62] as [number, number]),
        undefined,
        'rgba(236, 72, 153, 0.26)',
        1.4
      );
      ctx.restore();

      for (let i = 0; i < 8; i++) {
        const y = ((i * 88 + scroll * 1.15) % (LAIR_DIM + 80)) - 40;
        const x = (i % 2 === 0 ? 75 : LAIR_DIM - 75) + Math.sin(nowSec * 2 + i) * 16;
        drawPolygon(
          ctx,
          [[x, y - 18], [x + 14, y - 2], [x + 4, y + 18], [x - 14, y + 4]],
          i % 2 === 0 ? 'rgba(56, 232, 255, 0.12)' : 'rgba(236, 72, 153, 0.12)',
          i % 2 === 0 ? 'rgba(56, 232, 255, 0.34)' : 'rgba(236, 72, 153, 0.34)',
          1.1
        );
      }
      break;
    }

    case 'astral-labyrinth': {
      ctx.fillStyle = '#030A1C';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      ctx.save();
      ctx.translate(cx, 240);
      ctx.rotate(nowSec * 0.15);
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.18)';
      ctx.lineWidth = 1.5;
      for (let r = 50; r <= 260; r += 50) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 280, Math.sin(a) * 280);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'reactor-overmind': {
      ctx.fillStyle = '#110505';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      ctx.save();
      const rg = ctx.createRadialGradient(cx, 220, 20, cx, 220, 300);
      rg.addColorStop(0, 'rgba(239, 68, 68, 0.22)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      ctx.restore();
      for (let i = 0; i < 5; i++) {
        const lx = 80 + i * 110;
        const ly = ((scroll * 1.5 + i * 90) % (LAIR_DIM + 40)) - 20;
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, LAIR_DIM);
        ctx.stroke();
      }
      break;
    }

    case 'sandstorm-obelisk': {
      ctx.fillStyle = '#1A1205';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.08)';
      for (let i = 0; i < 6; i++) {
        const sy = ((scroll * 2.2 + i * 100) % (LAIR_DIM + 60)) - 30;
        ctx.fillRect(0, sy, LAIR_DIM, 18);
      }
      break;
    }

    case 'zero-paradox': {
      ctx.fillStyle = '#020208';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      ctx.save();
      ctx.translate(cx, 240);
      ctx.rotate(-nowSec * 0.3);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 150 + Math.sin(nowSec * 3) * 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'plasma-tempest': {
      ctx.fillStyle = '#030B18';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Swirling ionosphere storm bands + jagged vertical lightning corridors
      for (let i = 0; i < 7; i++) {
        const y = ((i * 95 + scroll * 1.6) % (LAIR_DIM + 90)) - 45;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(250, 204, 21, 0.05)';
        ctx.fillRect(0, y, LAIR_DIM, 28);
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 1.6;
      for (let c = 0; c < 4; c++) {
        const bx = 95 + c * 136;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        for (let seg = 1; seg <= 6; seg++) {
          ctx.lineTo(bx + Math.sin(nowSec * 5 + seg + c) * 22, seg * 100);
        }
        ctx.stroke();
      }
      break;
    }

    case 'glacial-rift': {
      ctx.fillStyle = '#02121A';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Jagged frosted fissure canyons & floating crystal stars
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.22)';
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 5; k++) {
        const x = 65 + k * 115;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (k % 2 === 0 ? 28 : -28), 220);
        ctx.lineTo(x - 14, 430);
        ctx.lineTo(x + 18, LAIR_DIM);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const sx = (i * 83 + Math.sin(nowSec + i) * 18) % LAIR_DIM;
        const sy = ((i * 90 + scroll * 0.9) % (LAIR_DIM + 40)) - 20;
        drawPolygon(ctx, [[sx, sy - 9], [sx + 7, sy], [sx, sy + 9], [sx - 7, sy]], 'rgba(224, 242, 254, 0.14)', 'rgba(103, 232, 249, 0.35)', 1);
      }
      break;
    }

    case 'time-fracture': {
      ctx.fillStyle = '#090314';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Giant clockwork rings & sweeping hands behind boss
      ctx.save();
      ctx.translate(cx, 250);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.24)';
      ctx.lineWidth = 2;
      for (const r of [90, 155, 225]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2 + nowSec * 0.08;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 145, Math.sin(a) * 145);
        ctx.lineTo(Math.cos(a) * 165, Math.sin(a) * 165);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.34)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(nowSec * 0.7) * 130, Math.sin(nowSec * 0.7) * 130);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-nowSec * 1.4) * 190, Math.sin(-nowSec * 1.4) * 190);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'valkyrie-barrage': {
      ctx.fillStyle = '#0D0614';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // High-speed orbital runway stripes & chevron boosters
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.24)';
      ctx.lineWidth = 2;
      for (let x of [110, 210, 390, 490]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, LAIR_DIM);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const cy = ((i * 110 + scroll * 2.5) % (LAIR_DIM + 80)) - 40;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 232, 255, 0.25)' : 'rgba(244, 114, 182, 0.25)';
        ctx.beginPath();
        ctx.moveTo(cx - 110, cy + 28);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + 110, cy + 28);
        ctx.stroke();
      }
      break;
    }

    case 'bio-assault': {
      ctx.fillStyle = '#071204';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Pulsing chitin hex nursery cells
      ctx.strokeStyle = 'rgba(132, 204, 22, 0.2)';
      ctx.lineWidth = 1.4;
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 5; col++) {
          const hx = col * 130 + (row % 2) * 65;
          const hy = ((row * 112 + scroll * 0.7) % (LAIR_DIM + 110)) - 55;
          const r = 42 + Math.sin(nowSec * 2.4 + row + col) * 4;
          const pts: [number, number][] = [];
          for (let s = 0; s < 6; s++) {
            const a = (s / 6) * Math.PI * 2;
            pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]);
          }
          drawPolygon(ctx, pts, 'rgba(192, 38, 211, 0.05)', 'rgba(132, 204, 22, 0.2)', 1.2);
        }
      }
      break;
    }

    case 'mirror-phantom': {
      ctx.fillStyle = '#031214';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Reflecting faceted glass panes
      for (let i = 0; i < 6; i++) {
        const px = 80 + i * 90;
        const py = ((i * 105 + scroll * 1.1) % (LAIR_DIM + 120)) - 60;
        drawPolygon(
          ctx,
          [[px, py - 45], [px + 34, py], [px, py + 45], [px - 34, py]],
          i % 2 === 0 ? 'rgba(45, 212, 191, 0.08)' : 'rgba(232, 121, 249, 0.07)',
          'rgba(45, 212, 191, 0.28)',
          1.4
        );
      }
      break;
    }

    case 'siege-citadel': {
      ctx.fillStyle = '#0D0E12';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Heavy iron bunker armor deck & furnace vents
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 2;
      for (let y = ((scroll * 0.8) % 90) - 90; y < LAIR_DIM; y += 90) {
        ctx.strokeRect(28, y, LAIR_DIM - 56, 74);
        ctx.fillStyle = 'rgba(249, 115, 22, 0.12)';
        ctx.fillRect(46, y + 28, 36, 18);
        ctx.fillRect(LAIR_DIM - 82, y + 28, 36, 18);
      }
      break;
    }

    case 'comet-tail': {
      ctx.fillStyle = '#120804';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Blazing diagonal meteor streaks
      for (let i = 0; i < 10; i++) {
        const mx = (i * 75 + nowSec * 190) % (LAIR_DIM + 140) - 70;
        const my = (i * 68 + nowSec * 240) % (LAIR_DIM + 140) - 70;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.34)' : 'rgba(56, 232, 255, 0.28)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - 42, my - 56);
        ctx.stroke();
      }
      break;
    }

    case 'orbital-pulsar': {
      ctx.fillStyle = '#07081C';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      ctx.save();
      ctx.translate(cx, 230);
      ctx.rotate(nowSec * 0.38);
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.24)';
      ctx.lineWidth = 2;
      for (const rx of [120, 190, 260]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * 0.44, 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'virus-corruption': {
      ctx.fillStyle = '#020F0A';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Overflow hex sector grid with flickering red/emerald corruption blocks
      const cell = 75;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const hash = ((r * 7 + c * 13 + Math.floor(nowSec * 3)) % 17);
          if (hash < 2) {
            ctx.fillStyle = hash === 0 ? 'rgba(16, 185, 129, 0.14)' : 'rgba(244, 63, 94, 0.15)';
            ctx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
          }
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
          ctx.strokeRect(c * cell, r * cell, cell, cell);
        }
      }
      break;
    }

    case 'gemini-twins': {
      ctx.fillStyle = '#140A05';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Twin orbiting solar coronas
      for (const side of [-1, 1]) {
        const sx = cx + side * (110 + Math.sin(nowSec * 1.4) * 35);
        const sy = 195 + Math.cos(nowSec * 1.4) * side * 24;
        const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, 145);
        g.addColorStop(0, side < 0 ? 'rgba(250, 204, 21, 0.24)' : 'rgba(236, 72, 153, 0.24)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      }
      break;
    }

    case 'depth-crusher': {
      ctx.fillStyle = '#020B16';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Deep ocean trench sonar waves & pressure walls
      for (let i = 0; i < 5; i++) {
        const rad = ((nowSec * 90 + i * 70) % 340) + 20;
        ctx.strokeStyle = `rgba(14, 165, 233, ${Math.max(0, 0.34 - rad / 1100)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, 180, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(45, 212, 191, 0.08)';
      ctx.fillRect(0, 0, 42, LAIR_DIM);
      ctx.fillRect(LAIR_DIM - 42, 0, 42, LAIR_DIM);
      break;
    }

    case 'forge-overclock': {
      ctx.fillStyle = '#140B02';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Concentric molten Dyson rings
      ctx.save();
      ctx.translate(cx, 210);
      for (let i = 0; i < 4; i++) {
        ctx.rotate((i % 2 === 0 ? 1 : -1) * nowSec * 0.22);
        const r = 72 + i * 54;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(245, 158, 11, 0.28)' : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 2;
        ctx.setLineDash([20, 14]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      break;
    }

    case 'web-matrix': {
      ctx.fillStyle = '#0E0414';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Geometric cyber-silk web strands
      ctx.save();
      ctx.translate(cx, 220);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.2)';
      ctx.lineWidth = 1.2;
      for (let s = 0; s < 10; s++) {
        const a = (s / 10) * Math.PI * 2 + Math.sin(nowSec * 0.6) * 0.04;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 420, Math.sin(a) * 420);
        ctx.stroke();
      }
      for (let ring = 60; ring <= 300; ring += 60) {
        ctx.beginPath();
        for (let s = 0; s <= 10; s++) {
          const a = (s / 10) * Math.PI * 2;
          const x = Math.cos(a) * ring;
          const y = Math.sin(a) * ring;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'magnet-storm': {
      ctx.fillStyle = '#070C18';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Bipolar cyan/red magnetic field flux arcs
      for (let i = 0; i < 5; i++) {
        const spread = 90 + i * 55 + Math.sin(nowSec * 2 + i) * 10;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, cx, spread, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.beginPath();
        ctx.arc(LAIR_DIM, cx, spread, Math.PI * 0.55, Math.PI * 1.45);
        ctx.stroke();
      }
      break;
    }

    case 'phoenix-rebirth': {
      ctx.fillStyle = '#180509';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Rising blazing feather arcs & ember sparks
      for (let i = 0; i < 8; i++) {
        const y = LAIR_DIM - ((nowSec * 120 + i * 85) % (LAIR_DIM + 60));
        const x = cx + Math.sin(nowSec * 2 + i) * 195;
        drawPolygon(ctx, [[x, y - 14], [x + 8, y], [x, y + 14], [x - 8, y]], 'rgba(253, 224, 71, 0.16)', 'rgba(251, 113, 133, 0.38)', 1.1);
      }
      break;
    }

    case 'warden-lock': {
      ctx.fillStyle = '#120408';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Sweeping prison searchlight cones & security bars
      for (let b = 0; b < 6; b++) {
        const x = 60 + b * 96;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, LAIR_DIM);
        ctx.stroke();
      }
      const scanA = Math.PI / 2 + Math.sin(nowSec * 1.7) * 0.52;
      ctx.fillStyle = 'rgba(244, 63, 94, 0.1)';
      ctx.beginPath();
      ctx.moveTo(cx, 80);
      ctx.lineTo(cx + Math.cos(scanA - 0.18) * 650, 80 + Math.sin(scanA - 0.18) * 650);
      ctx.lineTo(cx + Math.cos(scanA + 0.18) * 650, 80 + Math.sin(scanA + 0.18) * 650);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'crystal-resonance': {
      ctx.fillStyle = '#041219';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Cathedral stained crystal spires
      for (let i = 0; i < 6; i++) {
        const sx = 60 + i * 96;
        const h = 150 + (i % 2) * 70 + Math.sin(nowSec * 2 + i) * 18;
        drawPolygon(
          ctx,
          [[sx - 24, LAIR_DIM], [sx - 18, LAIR_DIM - h], [sx, LAIR_DIM - h - 36], [sx + 18, LAIR_DIM - h], [sx + 24, LAIR_DIM]],
          i % 2 === 0 ? 'rgba(165, 243, 252, 0.08)' : 'rgba(244, 114, 182, 0.08)',
          'rgba(165, 243, 252, 0.26)',
          1.2
        );
      }
      break;
    }

    case 'rift-portal': {
      ctx.fillStyle = '#0A0416';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Paired dimensional wormhole swirls on left and right horizon
      for (const [wx, col] of [[145, 'rgba(192, 132, 252, 0.28)'], [455, 'rgba(45, 212, 191, 0.28)']] as const) {
        ctx.save();
        ctx.translate(wx, 250);
        ctx.rotate((wx < 300 ? 1 : -1) * nowSec * 0.9);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        for (let r = 30; r <= 105; r += 25) {
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 1.45);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case 'omega-genesis': {
      ctx.fillStyle = '#05040E';
      ctx.fillRect(0, 0, LAIR_DIM, LAIR_DIM);
      // Grand multi-ring Genesis Mandala rotating at apex
      ctx.save();
      ctx.translate(cx, 235);
      for (let ring = 0; ring < 4; ring++) {
        ctx.rotate((ring % 2 === 0 ? 1 : -1) * nowSec * (0.2 + ring * 0.1));
        const r = 70 + ring * 58;
        ctx.strokeStyle = ring % 2 === 0 ? 'rgba(250, 204, 21, 0.26)' : 'rgba(56, 232, 255, 0.24)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let v = 0; v <= 8; v++) {
          const a = (v / 8) * Math.PI * 2;
          const vx = Math.cos(a) * r;
          const vy = Math.sin(a) * r;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
  }

  ctx.restore();
}
