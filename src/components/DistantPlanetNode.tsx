import React, { useEffect, useRef } from 'react';
import {
  PLANET_RAMPS,
  ECLIPSED_RAMP,
  PlanetKind,
  PlanetRamp,
  renderPixelPlanetToBuffer,
  RGB_CRIMSON_ALERT,
  RGB_CYAN,
  RGB_EMBER,
  RGB_GOLD,
  RGB_ICE_MAGENTA,
  RGB_LASER_RED,
  RgbColor,
  setBufPx,
} from '../game/planetPixelArt';
import { PlanetBadgeKind } from './HubPlanetsCanvas';

export type PlanetUseKind =
  | 'gameplay'
  | 'missions'
  | 'medals'
  | 'upgrades'
  | 'settings'
  | 'leaderboards'
  | 'skins'
  | 'sfx'
  | 'music'
  | 'crt'
  | 'shake'
  | 'autofire'
  | 'haptics'
  | 'touch'
  | 'difficulty';

interface DistantPlanetNodeProps {
  kind: PlanetBadgeKind;
  useKind?: PlanetUseKind;
  title: string;
  subtitle?: string;
  badgeText?: string;
  badgeTone?: 'cyan' | 'gold' | 'green' | 'muted' | 'crimson';
  selected?: boolean;
  incoming?: boolean;
  lit?: boolean;
  hero?: boolean;
  sizePx?: number;
  floatDelaySec?: number;
  onClick: () => void;
  onMouseEnter?: () => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  rgb: RgbColor;
}

const LOGICAL_W = 96;
const LOGICAL_H = 72;

export const DistantPlanetNode: React.FC<DistantPlanetNodeProps> = ({
  kind,
  useKind,
  title,
  subtitle,
  badgeText,
  badgeTone = 'cyan',
  selected = false,
  incoming = false,
  lit = true,
  hero = false,
  sizePx,
  floatDelaySec = 0,
  onClick,
  onMouseEnter,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ kind, useKind, selected, incoming, lit, hero });
  const prevStateRef = useRef({ selected, lit });
  const burstNonceRef = useRef(0);

  useEffect(() => {
    stateRef.current = { kind, useKind, selected, incoming, lit, hero };
    if (
      (selected && !prevStateRef.current.selected) ||
      (lit && !prevStateRef.current.lit)
    ) {
      burstNonceRef.current += 1;
    }
    prevStateRef.current = { selected, lit };
  }, [kind, useKind, selected, incoming, lit, hero]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const imageData = ctx.createImageData(LOGICAL_W, LOGICAL_H);
    const buf = imageData.data;

    const sparks: Spark[] = [];
    let shockRadius = -1;
    let lastBurstSeen = burstNonceRef.current;
    let ambientTimer = 0.14;
    let time = floatDelaySec;
    let last = performance.now();
    let lastDraw = 0;
    let rafId = 0;

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      rgbA: RgbColor,
      rgbB: RgbColor,
      speedScale = 1
    ) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
        const spd = (18 + Math.random() * 26) * speedScale;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.4 + Math.random() * 0.35,
          maxLife: 0.75,
          rgb: i % 2 === 0 ? rgbA : rgbB,
        });
      }
    };

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }
      const dt = prefersReducedMotion ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      // Pace pixel-art rendering to ~24fps so simultaneous 3D planets run effortlessly
      if (!prefersReducedMotion && lastDraw !== 0 && now - lastDraw < 40) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastDraw = now;

      const {
        kind: k,
        selected: isSel,
        incoming: isIncoming,
        lit: isLit,
        hero: isHero,
      } = stateRef.current;

      const pKind = k as PlanetKind;
      const activeLit = isLit || isSel || isIncoming;
      const ramp: PlanetRamp = activeLit ? PLANET_RAMPS[pKind] : ECLIPSED_RAMP;

      const cx = Math.floor(LOGICAL_W / 2);
      const cy = Math.floor(LOGICAL_H / 2);
      const r = isHero ? 20 : 17;

      if (burstNonceRef.current !== lastBurstSeen) {
        lastBurstSeen = burstNonceRef.current;
        shockRadius = r + 2;
        spawnBurst(cx, cy, 16, ramp.stops[6], ramp.accentA, 1.2);
      }

      if (!prefersReducedMotion) {
        ambientTimer -= Math.max(dt, 0.04);
        if (ambientTimer <= 0) {
          ambientTimer = activeLit ? (isSel || isIncoming ? 0.14 : 0.26) : 0.6;
          if (pKind === 'ring-cyan') {
            sparks.push({
              x: cx + (Math.random() - 0.5) * 14,
              y: cy - 5 + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 20,
              vy: -10 - Math.random() * 12,
              life: 0.45,
              maxLife: 0.45,
              rgb: Math.random() < 0.5 ? RGB_LASER_RED : RGB_CYAN,
            });
          } else if (pKind === 'amber-saturn') {
            sparks.push({
              x: cx - r + 2,
              y: cy + (Math.random() - 0.5) * 8,
              vx: -12 - Math.random() * 10,
              vy: (Math.random() - 0.5) * 10,
              life: 0.55,
              maxLife: 0.55,
              rgb: Math.random() < 0.5 ? RGB_EMBER : RGB_GOLD,
            });
          } else if (pKind === 'solar-core') {
            sparks.push({
              x: cx + 7 + (Math.random() - 0.5) * 6,
              y: cy - 7 + (Math.random() - 0.5) * 6,
              vx: 15,
              vy: -15,
              life: 0.5,
              maxLife: 0.5,
              rgb: Math.random() < 0.5 ? ramp.accentA : RGB_GOLD,
            });
          } else if (pKind === 'orbital-station') {
            sparks.push({
              x: cx + r - 2,
              y: cy - r * 0.45,
              vx: 16 + Math.random() * 10,
              vy: -10 - Math.random() * 8,
              life: 0.5,
              maxLife: 0.5,
              rgb: Math.random() < 0.35 ? RGB_CRIMSON_ALERT : ramp.stops[6],
            });
          } else if (pKind === 'ice-moon') {
            sparks.push({
              x: cx + (Math.random() - 0.5) * 10,
              y: cy + (Math.random() - 0.5) * r,
              vx: (Math.random() - 0.5) * 10,
              vy: -9 - Math.random() * 8,
              life: 0.48,
              maxLife: 0.48,
              rgb: Math.random() < 0.45 ? RGB_ICE_MAGENTA : ramp.stops[6],
            });
          } else if (pKind === 'violet-giant') {
            const ang = Math.random() * Math.PI * 2;
            sparks.push({
              x: cx + Math.cos(ang) * (r + 8),
              y: cy + Math.sin(ang) * (r + 6),
              vx: -Math.cos(ang) * 14,
              vy: -Math.sin(ang) * 14,
              life: 0.45,
              maxLife: 0.45,
              rgb: Math.random() < 0.5 ? ramp.accentA : RGB_ICE_MAGENTA,
            });
          } else if (pKind === 'binary-moons') {
            sparks.push({
              x: cx + r * 0.85,
              y: cy - 4 + (Math.random() - 0.5) * 6,
              vx: 10 + Math.random() * 10,
              vy: (Math.random() - 0.5) * 12,
              life: 0.42,
              maxLife: 0.42,
              rgb: Math.random() < 0.5 ? RGB_GOLD : ramp.stops[5],
            });
          } else {
            const ang = Math.random() * Math.PI * 2;
            sparks.push({
              x: cx + Math.cos(ang) * (r * 0.55),
              y: cy + Math.sin(ang) * (r * 0.55),
              vx: Math.cos(ang) * 15,
              vy: Math.sin(ang) * 15,
              life: 0.55,
              maxLife: 0.55,
              rgb: Math.random() < 0.5 ? ramp.accentB : RGB_EMBER,
            });
          }
        }
      }

      buf.fill(0);
      renderPixelPlanetToBuffer(buf, LOGICAL_W, LOGICAL_H, {
        kind: pKind,
        cx,
        cy,
        radius: r,
        time,
        spinOffset: floatDelaySec,
        lit: isLit,
        selected: isSel,
        incoming: isIncoming,
        reducedMotion: prefersReducedMotion,
        showCorona: true,
        showMoons: true,
        showPhenomena: true,
      });

      if (shockRadius >= 0) {
        shockRadius += Math.max(dt, 0.04) * 52;
        if (shockRadius > 36) {
          shockRadius = -1;
        } else {
          const sr = Math.round(shockRadius);
          const a = Math.round(Math.max(0, 1 - (shockRadius - r) / 16) * 255);
          for (let i = 0; i < 32; i++) {
            const ang = (Math.PI * 2 * i) / 32;
            setBufPx(
              buf,
              LOGICAL_W,
              LOGICAL_H,
              Math.round(cx + Math.cos(ang) * sr),
              Math.round(cy + Math.sin(ang) * sr),
              ramp.stops[6],
              a
            );
          }
        }
      }

      const stepDt = prefersReducedMotion ? 0 : Math.max(dt, 0.04);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * stepDt;
        sp.y += sp.vy * stepDt;
        sp.life -= stepDt;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const a = Math.round(Math.min(1, sp.life / sp.maxLife) * 255);
        setBufPx(buf, LOGICAL_W, LOGICAL_H, Math.round(sp.x), Math.round(sp.y), sp.rgb, a);
      }

      ctx.putImageData(imageData, 0, 0);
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
    };
  }, [floatDelaySec]);

  const activeLit = lit || selected || incoming;
  const displayW = sizePx ? Math.round(sizePx * 1.48) : hero ? 142 : 118;
  const displayH = Math.round((displayW * LOGICAL_H) / LOGICAL_W);

  const badgeColorClass =
    badgeTone === 'gold'
      ? 'border-[#FFD741] bg-[#241B08]/95 text-[#FFD741]'
      : badgeTone === 'green'
        ? 'border-[#4ADE80] bg-[#0B2918]/95 text-[#86EFAC]'
        : badgeTone === 'crimson'
          ? 'border-[#F87171] bg-[#2A0B10]/95 text-[#FCA5A5]'
          : badgeTone === 'muted'
            ? 'border-slate-700 bg-[#0A0F1A]/90 text-slate-400'
            : 'border-[#38E8FF]/75 bg-[#061E2B]/95 text-[#7CF3FF]';

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`group relative flex min-h-[48px] cursor-pointer flex-col items-center justify-center p-1 text-center transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
        incoming
          ? 'z-30 scale-120'
          : selected
            ? 'z-20 scale-110'
            : 'z-10 hover:scale-105'
      }`}
    >
      {/* Crisp 96x72 Bayer-Dithered Pixel Planet Stage */}
      <div
        className="animate-logo-float relative flex items-center justify-center"
        style={{
          width: displayW,
          height: displayH,
          animationDelay: `${floatDelaySec}s`,
        }}
      >
        {/* Pixelated Target Lock Brackets */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-1 h-2.5 w-2.5 border-t-2 border-l-2 transition-opacity duration-150 ${
            incoming
              ? 'border-[#4ADE80] opacity-100'
              : selected
                ? 'border-[#FACC15] opacity-100'
                : 'border-[#38E8FF] opacity-0 group-hover:opacity-75'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 right-1 h-2.5 w-2.5 border-t-2 border-r-2 transition-opacity duration-150 ${
            incoming
              ? 'border-[#4ADE80] opacity-100'
              : selected
                ? 'border-[#FACC15] opacity-100'
                : 'border-[#38E8FF] opacity-0 group-hover:opacity-75'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0 left-1 h-2.5 w-2.5 border-b-2 border-l-2 transition-opacity duration-150 ${
            incoming
              ? 'border-[#4ADE80] opacity-100'
              : selected
                ? 'border-[#FACC15] opacity-100'
                : 'border-[#38E8FF] opacity-0 group-hover:opacity-75'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-1 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 transition-opacity duration-150 ${
            incoming
              ? 'border-[#4ADE80] opacity-100'
              : selected
                ? 'border-[#FACC15] opacity-100'
                : 'border-[#38E8FF] opacity-0 group-hover:opacity-75'
          }`}
        />

        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          className="pixelated h-full w-full"
          aria-hidden="true"
        />
      </div>

      {/* Retro Pixel Nameplate */}
      <div className="mt-0.5 flex flex-col items-center gap-0.5">
        <span
          style={{
            fontFamily: '"Jersey 10", monospace',
            textShadow: '0 2px 0 #000000',
          }}
          className={`text-xl leading-none tracking-[0.14em] transition-colors sm:text-2xl ${
            incoming
              ? 'text-[#4ADE80]'
              : selected
                ? 'text-[#FACC15]'
                : activeLit
                  ? 'text-white group-hover:text-[#7CF3FF]'
                  : 'text-slate-400 group-hover:text-slate-200'
          }`}
        >
          {title}
        </span>

        {badgeText && (
          <span
            style={{ fontFamily: '"DotGothic16", monospace' }}
            className={`border px-1.5 py-[1px] text-[9px] leading-tight tracking-[0.14em] ${badgeColorClass}`}
          >
            {badgeText}
          </span>
        )}

        {subtitle && (
          <span
            style={{
              fontFamily: '"DotGothic16", monospace',
              textShadow: '0 1px 0 #000000',
            }}
            className={`max-w-[165px] truncate text-[9px] tracking-[0.08em] ${
              selected ? 'text-cyan-200' : 'text-slate-400'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </button>
  );
};
