import React, { useEffect, useRef } from 'react';
import { PlanetKind, renderPixelPlanetToBuffer } from '../game/planetPixelArt';

export type PlanetBadgeKind =
  | 'ring-cyan'
  | 'amber-saturn'
  | 'ice-moon'
  | 'violet-giant'
  | 'crimson-void'
  | 'binary-moons'
  | 'orbital-station'
  | 'solar-core';

interface PlanetSpriteIconProps {
  kind: PlanetBadgeKind;
  lit?: boolean;
  className?: string;
}

const PLANET_COLORS: Record<
  PlanetBadgeKind,
  { core: string; highlight: string; ring: string; shadow: string }
> = {
  'ring-cyan': {
    core: '#0EA5E9',
    highlight: '#7CF3FF',
    ring: '#38E8FF',
    shadow: '#0B2942',
  },
  'amber-saturn': {
    core: '#D97706',
    highlight: '#FEF08A',
    ring: '#FACC15',
    shadow: '#3B230A',
  },
  'ice-moon': {
    core: '#60A5FA',
    highlight: '#E0F2FE',
    ring: '#93C5FD',
    shadow: '#172554',
  },
  'violet-giant': {
    core: '#8B5CF6',
    highlight: '#DDD6FE',
    ring: '#C084FC',
    shadow: '#2E1065',
  },
  'crimson-void': {
    core: '#EF4444',
    highlight: '#FCA5A5',
    ring: '#F87171',
    shadow: '#450A0A',
  },
  'binary-moons': {
    core: '#10B981',
    highlight: '#A7F3D0',
    ring: '#34D399',
    shadow: '#064E3B',
  },
  'orbital-station': {
    core: '#22D3EE',
    highlight: '#ECFEFF',
    ring: '#67E8F9',
    shadow: '#083344',
  },
  'solar-core': {
    core: '#F59E0B',
    highlight: '#FFFBEB',
    ring: '#FCD34D',
    shadow: '#451A03',
  },
};

// Crisp 12x12 pixel-art distant planet & ring badges
export const PlanetSpriteIcon: React.FC<PlanetSpriteIconProps> = ({
  kind,
  lit = true,
  className = 'h-[18px] w-[18px]',
}) => {
  const pal = lit
    ? PLANET_COLORS[kind]
    : {
        core: '#334155',
        highlight: '#475569',
        ring: '#475569',
        shadow: '#0F172A',
      };

  const hasRing =
    kind === 'ring-cyan' ||
    kind === 'amber-saturn' ||
    kind === 'violet-giant' ||
    kind === 'orbital-station';
  const isBinary = kind === 'binary-moons';

  return (
    <svg
      viewBox="0 0 12 12"
      className={`${className} shrink-0 transition-opacity duration-200`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {isBinary ? (
        <>
          <rect x="2" y="3" width="5" height="5" fill={pal.shadow} />
          <rect x="3" y="2" width="3" height="7" fill={pal.shadow} />
          <rect x="2" y="3" width="3" height="3" fill={pal.core} />
          <rect x="3" y="2" width="2" height="2" fill={pal.highlight} />
          <rect x="8" y="6" width="3" height="3" fill={pal.ring} />
          <rect x="8" y="6" width="1" height="1" fill={pal.highlight} />
        </>
      ) : (
        <>
          {hasRing && (
            <>
              <rect x="1" y="7" width="2" height="1" fill={pal.ring} opacity={0.75} />
              <rect x="9" y="4" width="2" height="1" fill={pal.ring} opacity={0.75} />
            </>
          )}
          <rect x="4" y="2" width="4" height="8" fill={pal.shadow} />
          <rect x="3" y="3" width="6" height="6" fill={pal.shadow} />
          <rect x="2" y="4" width="8" height="4" fill={pal.shadow} />
          <rect x="4" y="2" width="3" height="2" fill={pal.core} />
          <rect x="3" y="3" width="3" height="4" fill={pal.core} />
          <rect x="2" y="4" width="2" height="3" fill={pal.core} />
          <rect x="4" y="2" width="2" height="1" fill={pal.highlight} />
          <rect x="3" y="3" width="1" height="2" fill={pal.highlight} />
          {hasRing && (
            <>
              <rect x="0" y="7" width="3" height="1" fill={pal.ring} />
              <rect x="3" y="6" width="6" height="1" fill={pal.ring} />
              <rect x="9" y="5" width="3" height="1" fill={pal.ring} />
            </>
          )}
          {kind === 'orbital-station' && (
            <rect x="9" y="2" width="2" height="1" fill={pal.highlight} />
          )}
        </>
      )}
    </svg>
  );
};

interface HubPlanetsCanvasProps {
  activeIndex?: number;
  inOptions?: boolean;
  foregroundPlanetsMode?: boolean;
}

interface BgStar {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  color: string;
  speedX: number;
}

interface DistantPlanet {
  kind: PlanetKind;
  xFrac: number;
  yFrac: number;
  displayScale: number;
  driftAmp: number;
  driftSpeed: number;
}

interface DistantShooter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  color: string;
  life: number;
  maxLife: number;
}

const DISTANT_PLANETS: DistantPlanet[] = [
  { kind: 'ring-cyan', xFrac: 0.11, yFrac: 0.19, displayScale: 2.3, driftAmp: 5, driftSpeed: 0.32 },
  { kind: 'amber-saturn', xFrac: 0.89, yFrac: 0.18, displayScale: 1.9, driftAmp: 4, driftSpeed: 0.28 },
  { kind: 'ice-moon', xFrac: 0.1, yFrac: 0.81, displayScale: 1.8, driftAmp: 4, driftSpeed: 0.36 },
  { kind: 'violet-giant', xFrac: 0.9, yFrac: 0.82, displayScale: 2.4, driftAmp: 6, driftSpeed: 0.25 },
  { kind: 'binary-moons', xFrac: 0.05, yFrac: 0.51, displayScale: 1.35, driftAmp: 3, driftSpeed: 0.42 },
  { kind: 'crimson-void', xFrac: 0.95, yFrac: 0.5, displayScale: 1.4, driftAmp: 3, driftSpeed: 0.4 },
];

export const HubPlanetsCanvas: React.FC<HubPlanetsCanvasProps> = ({
  activeIndex = 0,
  inOptions = false,
  foregroundPlanetsMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ activeIndex, inOptions, foregroundPlanetsMode });

  useEffect(() => {
    stateRef.current = { activeIndex, inOptions, foregroundPlanetsMode };
  }, [activeIndex, inOptions, foregroundPlanetsMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d');

    const paintStaticBg = (w: number, h: number) => {
      if (!bgCtx || w === 0 || h === 0) return;
      bgCanvas.width = w;
      bgCanvas.height = h;
      const bg = bgCtx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#02040A');
      bg.addColorStop(0.55, '#040712');
      bg.addColorStop(1, '#02040A');
      bgCtx.fillStyle = bg;
      bgCtx.fillRect(0, 0, w, h);

      const neb1 = bgCtx.createRadialGradient(w * 0.22, h * 0.25, 10, w * 0.22, h * 0.25, w * 0.45);
      neb1.addColorStop(0, 'rgba(34, 211, 238, 0.065)');
      neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bgCtx.fillStyle = neb1;
      bgCtx.fillRect(0, 0, w, h);

      const neb2 = bgCtx.createRadialGradient(w * 0.82, h * 0.78, 10, w * 0.82, h * 0.78, w * 0.45);
      neb2.addColorStop(0, 'rgba(139, 92, 246, 0.06)');
      neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bgCtx.fillStyle = neb2;
      bgCtx.fillRect(0, 0, w, h);
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      paintStaticBg(canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-allocate 96x72 offscreen 3D pixel buffers for sub-tab background planets
    const SPRITE_W = 96;
    const SPRITE_H = 72;
    const planetSprites = DISTANT_PLANETS.map(() => {
      const c = document.createElement('canvas');
      c.width = SPRITE_W;
      c.height = SPRITE_H;
      const sctx = c.getContext('2d')!;
      const img = sctx.createImageData(SPRITE_W, SPRITE_H);
      return { canvas: c, ctx: sctx, img, lastUpdate: -1 };
    });

    const stars: BgStar[] = Array.from({ length: 165 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
      alpha: 0.25 + Math.random() * 0.72,
      twinkleSpeed: 1.2 + Math.random() * 2.5,
      twinkleOffset: Math.random() * Math.PI * 2,
      color: i % 8 === 0 ? '#7DD3FC' : i % 13 === 0 ? '#FEF08A' : '#E2E8F0',
      speedX: (0.0018 + (i % 4) * 0.0009) * (i % 2 === 0 ? 1 : 0.6),
    }));

    const shooters: DistantShooter[] = [];
    let shootTimer = 1.1;
    let time = 0;
    let last = performance.now();
    let lastDraw = 0;
    let rafId = 0;

    const spawnShooter = (w: number, h: number) => {
      const fromRight = Math.random() < 0.5;
      const ang = fromRight ? Math.PI * 0.76 : Math.PI * 0.22;
      const spd = 420 + Math.random() * 260;
      shooters.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.55,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 36 + Math.random() * 44,
        color: Math.random() < 0.45 ? '#38E8FF' : '#FACC15',
        life: 0.55,
        maxLife: 0.55,
      });
    };

    const drawPlanet = (p: DistantPlanet, idx: number, w: number, h: number) => {
      const sprite = planetSprites[idx];
      if (!sprite) return;
      const { activeIndex: curIdx } = stateRef.current;
      const isFocused = idx === curIdx % DISTANT_PLANETS.length;

      // Re-render each distant 3D pixel sprite smoothly (~12Hz staggered)
      if (sprite.lastUpdate < 0 || (!prefersReducedMotion && time - sprite.lastUpdate >= 0.08)) {
        sprite.lastUpdate = time;
        sprite.img.data.fill(0);
        renderPixelPlanetToBuffer(sprite.img.data, SPRITE_W, SPRITE_H, {
          kind: p.kind,
          cx: Math.floor(SPRITE_W / 2),
          cy: Math.floor(SPRITE_H / 2),
          radius: 17,
          time,
          spinOffset: idx * 1.3,
          lit: true,
          selected: isFocused,
          reducedMotion: prefersReducedMotion,
          showCorona: true,
          showMoons: true,
          showPhenomena: true,
        });
        sprite.ctx.putImageData(sprite.img, 0, 0);
      }

      const scaleFactor = Math.max(0.68, Math.min(1.18, Math.min(w, h) / 760));
      const drawW = Math.round(SPRITE_W * p.displayScale * scaleFactor * 0.75);
      const drawH = Math.round(SPRITE_H * p.displayScale * scaleFactor * 0.75);
      const bobY = prefersReducedMotion ? 0 : Math.sin(time * p.driftSpeed + idx * 1.4) * p.driftAmp;
      const cx = Math.round(p.xFrac * w);
      const cy = Math.round(p.yFrac * h + bobY);

      ctx.globalAlpha = isFocused ? 0.96 : 0.82;
      ctx.drawImage(sprite.canvas, cx - Math.round(drawW / 2), cy - Math.round(drawH / 2), drawW, drawH);
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }
      const dt = prefersReducedMotion ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      if (!prefersReducedMotion && lastDraw !== 0 && now - lastDraw < 33) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastDraw = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.imageSmoothingEnabled = false;

      if (bgCanvas.width > 0 && bgCanvas.height > 0) {
        ctx.drawImage(bgCanvas, 0, 0);
      } else {
        ctx.fillStyle = '#02040A';
        ctx.fillRect(0, 0, w, h);
      }

      // Twinkling parallax stars
      const stepDt = prefersReducedMotion ? 0 : Math.max(dt, 0.033);
      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x = (s.x + s.speedX * stepDt) % 1;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(time * s.twinkleSpeed + s.twinkleOffset);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.round(s.x * w), Math.round(s.y * h), s.size, s.size);
      }
      ctx.globalAlpha = 1;

      // Subtle shooting stars
      if (!prefersReducedMotion) {
        shootTimer -= stepDt;
        if (shootTimer <= 0) {
          spawnShooter(w, h);
          shootTimer = 2.4 + Math.random() * 2.8;
        }
      }
      for (let i = shooters.length - 1; i >= 0; i--) {
        const sh = shooters[i];
        sh.x += sh.vx * stepDt;
        sh.y += sh.vy * stepDt;
        sh.life -= stepDt;
        if (sh.life <= 0) {
          shooters.splice(i, 1);
          continue;
        }
        const spd = Math.hypot(sh.vx, sh.vy);
        const tx = sh.x - (sh.vx / spd) * sh.len;
        const ty = sh.y - (sh.vy / spd) * sh.len;
        ctx.globalAlpha = (sh.life / sh.maxLife) * 0.7;
        ctx.strokeStyle = sh.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sh.x, sh.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Faint orbital starmap rings or corner planets depending on foreground mode
      if (stateRef.current.foregroundPlanetsMode) {
        ctx.save();
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = Math.min(w, h);
        [0.28, 0.44, 0.62].forEach((frac, idx) => {
          ctx.strokeStyle = idx === 1 ? 'rgba(56, 232, 255, 0.10)' : 'rgba(148, 163, 184, 0.065)';
          ctx.lineWidth = 1;
          ctx.setLineDash(idx === 1 ? [6, 10] : [2, 12]);
          ctx.beginPath();
          ctx.ellipse(cx, cy, maxR * frac * 1.15, maxR * frac * 0.56, 0, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.restore();
      } else {
        for (let i = 0; i < DISTANT_PLANETS.length; i++) {
          drawPlanet(DISTANT_PLANETS[i], i, w, h);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && rafId === 0) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixelated pointer-events-none fixed inset-0 z-0 h-full w-full" />;
};
