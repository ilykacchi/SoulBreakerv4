import React, { useEffect, useRef } from 'react';
import { LoreMotif } from '../game/loreChronicle';
import { PlanetKind, renderPixelPlanetToBuffer } from '../game/planetPixelArt';

interface LoreBackdropCanvasProps {
  activeMotif: LoreMotif;
  progress: number;
}

interface StarParticle {
  nx: number;
  ny: number;
  size: number;
  twinkleOffset: number;
  baseAlpha: number;
  tint: string;
  vanishOrder: number;
}

interface ColonyBeacon {
  nx: number;
  ny: number;
  width: number;
  extinguishOrder: number;
  hasRing: boolean;
  kind: PlanetKind;
}

interface SquadronWing {
  startX: number;
  startY: number;
  vx: number;
  vy: number;
  phaseOffset: number;
  cycleDur: number;
  failAt: number;
}

const HEART_9X8 = [
  '011000110',
  '111101111',
  '111111111',
  '111111111',
  '011111110',
  '001111100',
  '000111000',
  '000010000',
];

const STAR_COLORS = ['#F8FAFC', '#E2E8F0', '#93C5FD', '#FDE68A', '#CBD5E1'];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export const LoreBackdropCanvas: React.FC<LoreBackdropCanvasProps> = ({
  activeMotif,
  progress,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const motifRef = useRef<LoreMotif>(activeMotif);
  const progressRef = useRef<number>(progress);

  useEffect(() => {
    motifRef.current = activeMotif;
    progressRef.current = progress;
  }, [activeMotif, progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resize();

    // 1. Stars across the deep sky that vanish during "THEN THE STARS BEGAN TO VANISH."
    const stars: StarParticle[] = Array.from({ length: 120 }, (_, i) => ({
      nx: ((i * 137 + 29) % 1000) / 1000,
      ny: ((i * 251 + 61) % 1000) / 1000,
      size: i % 12 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
      twinkleOffset: i * 0.85,
      baseAlpha: 0.4 + ((i * 31) % 55) / 100,
      tint: STAR_COLORS[i % STAR_COLORS.length],
      vanishOrder: ((i * 61 + 17) % 100) / 100,
    }));

    // 2. Outer colony worlds & city-light clusters that go dark during Stanza 1
    const colonies: ColonyBeacon[] = [
      { nx: 0.14, ny: 0.24, width: 34, extinguishOrder: 0.08, hasRing: true, kind: 'ring-cyan' },
      { nx: 0.84, ny: 0.22, width: 30, extinguishOrder: 0.2, hasRing: false, kind: 'ice-moon' },
      { nx: 0.22, ny: 0.72, width: 38, extinguishOrder: 0.34, hasRing: false, kind: 'binary-moons' },
      { nx: 0.78, ny: 0.68, width: 32, extinguishOrder: 0.48, hasRing: true, kind: 'amber-saturn' },
      { nx: 0.11, ny: 0.48, width: 26, extinguishOrder: 0.6, hasRing: false, kind: 'crimson-void' },
      { nx: 0.89, ny: 0.46, width: 28, extinguishOrder: 0.72, hasRing: false, kind: 'solar-core' },
      { nx: 0.34, ny: 0.19, width: 24, extinguishOrder: 0.82, hasRing: false, kind: 'ice-moon' },
      { nx: 0.66, ny: 0.78, width: 26, extinguishOrder: 0.9, hasRing: true, kind: 'violet-giant' },
    ];

    const COLONY_SPRITE_W = 64;
    const COLONY_SPRITE_H = 48;
    const buildColonySprite = (col: ColonyBeacon, idx: number, lit: boolean) => {
      const off = document.createElement('canvas');
      off.width = COLONY_SPRITE_W;
      off.height = COLONY_SPRITE_H;
      const octx = off.getContext('2d');
      if (!octx) return off;
      const img = octx.createImageData(COLONY_SPRITE_W, COLONY_SPRITE_H);
      const radius = Math.max(9, Math.round(col.width * 0.36));
      renderPixelPlanetToBuffer(img.data, COLONY_SPRITE_W, COLONY_SPRITE_H, {
        kind: col.kind,
        cx: COLONY_SPRITE_W / 2,
        cy: COLONY_SPRITE_H / 2,
        radius,
        time: 1.4 + idx * 0.65,
        spinOffset: idx * 1.1,
        lit,
        reducedMotion: true,
        showCorona: lit,
        showMoons: false,
        showPhenomena: false,
      });
      octx.putImageData(img, 0, 0);
      return off;
    };

    const colonySprites = colonies.map((col, idx) => ({
      lit: buildColonySprite(col, idx, true),
      dark: buildColonySprite(col, idx, false),
    }));

    // 3. Interceptor squadrons that fly out and fail in red during Stanza 3
    const squadrons: SquadronWing[] = Array.from({ length: 7 }, (_, i) => {
      const fromLeft = i % 2 === 0;
      return {
        startX: fromLeft ? 0.06 + (i % 3) * 0.06 : 0.94 - (i % 3) * 0.06,
        startY: 0.74 - (i % 4) * 0.11,
        vx: fromLeft ? 0.12 : -0.12,
        vy: -0.075,
        phaseOffset: (i * 0.7) % 4.2,
        cycleDur: 4.2,
        failAt: 0.46 + (i % 3) * 0.08,
      };
    });

    const drawPixelWingShip = (
      x: number,
      y: number,
      dirX: number,
      hullColor: string,
      coreColor: string,
      scale = 2
    ) => {
      const sx = dirX >= 0 ? 1 : -1;
      ctx.fillStyle = hullColor;
      ctx.fillRect(Math.round(x + sx * 2 * scale), Math.round(y - scale), 2 * scale, 2 * scale);
      ctx.fillRect(Math.round(x), Math.round(y - 2 * scale), 2 * scale, 4 * scale);
      ctx.fillRect(Math.round(x - sx * 2 * scale), Math.round(y - 3 * scale), 2 * scale, 2 * scale);
      ctx.fillRect(Math.round(x - sx * 2 * scale), Math.round(y + scale), 2 * scale, 2 * scale);
      ctx.fillStyle = coreColor;
      ctx.fillRect(Math.round(x - sx * scale), Math.round(y - scale), scale, 2 * scale);
    };

    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }
      if (!prefersReduced && now - lastDraw < 33 && lastDraw !== 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastDraw = now;

      const t = prefersReduced ? 1.2 : (now - startTime) / 1000;
      const p = progressRef.current;
      const motif = motifRef.current;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Determine star visibility based on current lore stage
      // Stanza 1 ('silence'): all stars shining brightly
      // Stanza 2 ('erasure'): stars flicker & vanish one by one until sky is almost empty
      // Stanza 3 & 4 ('static', 'pulse'): sky stays mostly dark/empty
      // Stanza 5 ('ignition'): stars progressively re-ignite behind the Soul Breaker!
      let vanishCutoff = 0;
      if (motif === 'silence') {
        vanishCutoff = 0;
      } else if (motif === 'erasure') {
        vanishCutoff = clamp01((p - 0.16) / 0.22) * 0.92;
      } else if (motif === 'static' || motif === 'pulse') {
        vanishCutoff = 0.92;
      } else if (motif === 'ignition') {
        vanishCutoff = Math.max(0.1, 0.92 - clamp01((p - 0.8) / 0.18) * 0.82);
      }

      // Draw stars (with brief shrink/blink right as they vanish in 'erasure')
      for (const s of stars) {
        const sx = Math.round(s.nx * width);
        const sy = Math.round(((s.ny * height + t * (2 + s.size * 2)) % (height + 8)) - 4);
        const distFromVanish = s.vanishOrder - vanishCutoff;

        if (distFromVanish < -0.06) {
          // Star has already vanished
          continue;
        }

        if (motif === 'erasure' && distFromVanish < 0.06) {
          // Moment of vanishing: quick flicker + shrink cross-flash
          const blink = Math.sin(t * 24 + s.twinkleOffset) > 0;
          if (blink) {
            ctx.globalAlpha = 0.8;
            ctx.fillStyle = '#9D8DF1';
            ctx.fillRect(sx - 3, sy, 7, 1);
            ctx.fillRect(sx, sy - 3, 1, 7);
          }
          continue;
        }

        const twinkle = prefersReduced
          ? 1
          : 0.65 + 0.35 * Math.sin(t * 2.3 + s.twinkleOffset);
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = motif === 'ignition' && s.vanishOrder > 0.5 ? '#FDE68A' : s.tint;
        ctx.fillRect(sx, sy, s.size, s.size);

        if (s.size >= 3) {
          ctx.globalAlpha = s.baseAlpha * twinkle * 0.45;
          ctx.fillRect(sx - 3, sy + 1, 7, 1);
          ctx.fillRect(sx + 1, sy - 3, 1, 7);
        }
      }
      ctx.globalAlpha = 1;

      // STAGE 1: "FIRST, THE OUTER COLONIES WENT DARK."
      // Distant 3D Bayer-dithered colony worlds flickering and losing power one by one
      if (motif === 'silence' || p < 0.24) {
        const stageAlpha = motif === 'silence' ? 1 : clamp01(1 - (p - 0.18) / 0.06);
        const blackoutPhase = clamp01(p / 0.2) * 0.55 + ((t * 0.14) % 1) * 0.45;
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;

        for (let i = 0; i < colonies.length; i++) {
          const col = colonies[i];
          const sprite = colonySprites[i];
          const cx = Math.round(col.nx * width);
          const cy = Math.round(col.ny * height);
          const drawW = COLONY_SPRITE_W * 2;
          const drawH = COLONY_SPRITE_H * 2;
          const dx = cx - Math.round(drawW / 2);
          const dy = cy - Math.round(drawH / 2);
          const diff = blackoutPhase - col.extinguishOrder;

          if (diff < 0) {
            // Lit 3D colony planet with flickering city-beacon clusters on surface
            ctx.globalAlpha = 0.92 * stageAlpha;
            ctx.drawImage(sprite.lit, dx, dy, drawW, drawH);

            ctx.fillStyle = '#FDE68A';
            ctx.fillRect(cx - 5, cy - 3, 3, 2);
            ctx.fillRect(cx + 2, cy + 2, 4, 2);
            ctx.fillStyle = '#38E8FF';
            ctx.fillRect(cx - 2, cy + 5, 2, 2);
            ctx.fillRect(cx + 5, cy - 5, 2, 2);
          } else if (diff < 0.12) {
            // Power loss surge: flicker between eclipsed & lit + stepped shockwave ring
            const k = diff / 0.12;
            const flickerLit = Math.sin(t * 28 + i) > 0.35 && k < 0.55;
            ctx.globalAlpha = 0.85 * stageAlpha;
            ctx.drawImage(flickerLit ? sprite.lit : sprite.dark, dx, dy, drawW, drawH);

            const ringR = Math.round(col.width * 0.38 * 2 + k * 24);
            ctx.globalAlpha = (1 - k) * 0.72 * stageAlpha;
            ctx.strokeStyle = '#94A3B8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            // Gone dark: eclipsed 3D Bayer silhouette in deep space
            ctx.globalAlpha = 0.68 * stageAlpha;
            ctx.drawImage(sprite.dark, dx, dy, drawW, drawH);
          }
        }
        ctx.imageSmoothingEnabled = prevSmooth;
        ctx.globalAlpha = 1;
      }

      // STAGE 3: "EVERY FLEET WE SENT NEVER CAME BACK."
      // V-formation squadrons flying into the sector, flashing red, and going dark
      if (motif === 'static' || (p >= 0.36 && p <= 0.68)) {
        const vis =
          motif === 'static'
            ? 1
            : p < 0.42
              ? clamp01((p - 0.36) / 0.06)
              : clamp01(1 - (p - 0.62) / 0.06);

        for (const wing of squadrons) {
          const cycle = ((t + wing.phaseOffset) % wing.cycleDur) / wing.cycleDur;
          const leadX = (wing.startX + wing.vx * cycle * wing.cycleDur) * width;
          const leadY = (wing.startY + wing.vy * cycle * wing.cycleDur) * height;
          const dir = wing.vx >= 0 ? 1 : -1;

          // 3-ship V-formation offsets
          const offsets = [
            { dx: 0, dy: 0 },
            { dx: -dir * 22, dy: 14 },
            { dx: -dir * 20, dy: -16 },
          ];

          if (cycle < wing.failAt) {
            // Active fleet flying forward with thruster wakes
            for (const off of offsets) {
              const sx = leadX + off.dx;
              const sy = leadY + off.dy;
              ctx.globalAlpha = 0.35 * vis;
              ctx.strokeStyle = '#38E8FF';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx - wing.vx * 160, sy - wing.vy * 160);
              ctx.stroke();

              ctx.globalAlpha = 0.9 * vis;
              drawPixelWingShip(sx, sy, wing.vx, '#E2E8F0', '#38E8FF', 2);
            }
          } else if (cycle < wing.failAt + 0.2) {
            // Lost contact: ships flash crimson with static bars & distress rings
            const k = (cycle - wing.failAt) / 0.2;
            for (const off of offsets) {
              const sx = leadX + off.dx;
              const sy = leadY + off.dy;
              ctx.globalAlpha = (1 - k) * 0.95 * vis;
              drawPixelWingShip(sx, sy, wing.vx, '#E87070', '#FFFFFF', 2);

              ctx.fillStyle = '#E87070';
              ctx.fillRect(Math.round(sx - 16 - k * 14), Math.round(sy), 32 + k * 28, 2);

              ctx.strokeStyle = '#EF4444';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.arc(sx, sy, 4 + k * 20, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // STAGE 4: "ONLY ONE SIGNAL STILL ANSWERS IN THE VOID."
      // Lone pulsing cyan pixel heart & sonar ripples in empty dark space
      if (motif === 'pulse' || (p >= 0.58 && p <= 0.86)) {
        const vis =
          motif === 'pulse'
            ? 1
            : p < 0.64
              ? clamp01((p - 0.58) / 0.06)
              : clamp01(1 - (p - 0.8) / 0.06);

        const beat = Math.pow(Math.max(0, Math.sin(t * 3.4)), 6);
        const hx = width * 0.5;
        const hy = height * 0.24;

        for (let r = 0; r < 3; r++) {
          const ringPhase = (t * 0.55 + r * 0.33) % 1;
          ctx.globalAlpha = (1 - ringPhase) * 0.5 * vis;
          ctx.strokeStyle = '#38E8FF';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(hx, hy, 18 + ringPhase * 175, 0, Math.PI * 2);
          ctx.stroke();
        }

        const px = 3 + beat * 0.5;
        const ox = hx - (9 * px) / 2;
        const oy = hy - (8 * px) / 2;
        ctx.globalAlpha = (0.8 + beat * 0.2) * vis;
        for (let row = 0; row < HEART_9X8.length; row++) {
          for (let col = 0; col < HEART_9X8[row].length; col++) {
            if (HEART_9X8[row][col] === '1') {
              ctx.fillStyle =
                row >= 2 && row <= 4 && col >= 2 && col <= 6 ? '#A5F8FF' : '#38E8FF';
              ctx.fillRect(
                Math.round(ox + col * px),
                Math.round(oy + row * px),
                Math.ceil(px),
                Math.ceil(px)
              );
            }
          }
        }

        // Cyan signal pulse line across lower horizon
        const waveY = height * 0.82;
        ctx.globalAlpha = 0.42 * vis;
        ctx.strokeStyle = '#38E8FF';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 10) {
          const distCenter = Math.abs(x - width * 0.5) / (width * 0.26);
          const env = Math.max(0, 1 - distCenter);
          const y = waveY + Math.sin(x * 0.045 - t * 6.5) * 14 * env * (0.4 + beat * 0.9);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // STAGE 5: "IGNITE THE CORE. TAKE BACK THE SKY."
      // Core ignition shockwave rings & golden-cyan sparks re-lighting the sky (no ship)
      if (motif === 'ignition' || p >= 0.78) {
        const vis = motif === 'ignition' ? 1 : clamp01((p - 0.78) / 0.06);
        const cx = width * 0.5;
        const cy = height * 0.24;

        for (let r = 0; r < 3; r++) {
          const wave = (t * 0.65 + r * 0.33) % 1;
          ctx.globalAlpha = (1 - wave) * 0.52 * vis;
          ctx.strokeStyle = r % 2 === 0 ? '#FACC15' : '#38E8FF';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 16 + wave * 240, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Radiant pixel sparks drifting outward from the ignited core
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + t * 0.25;
          const dist = ((t * 70 + i * 19) % 210) + 18;
          const sx = Math.round(cx + Math.cos(ang) * dist);
          const sy = Math.round(cy + Math.sin(ang) * dist);
          ctx.globalAlpha = (1 - dist / 240) * 0.85 * vis;
          ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#38E8FF';
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !prefersReduced && rafId === 0) {
        lastDraw = 0;
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (prefersReduced) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', resize);
    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="lore-backdrop-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 block h-full w-full bg-black"
    />
  );
};
