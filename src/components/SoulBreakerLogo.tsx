import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BAYER_4X4,
  RgbColor,
  sampleBayerSphereStop,
  setBufPx,
} from '../game/planetPixelArt';

const TITLE_GLYPHS: Record<string, string[]> = {
  S: [
    '011111111',
    '111111111',
    '111000011',
    '111111100',
    '011111110',
    '000000111',
    '110000111',
    '111111111',
    '011111110',
  ],
  '@': [
    '000000000',
    '011000110',
    '111101111',
    '111111111',
    '111111111',
    '011111110',
    '001111100',
    '000111000',
    '000010000',
  ],
  U: [
    '00000000',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11111111',
    '01111110',
    '00000000',
  ],
  L: [
    '0000000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1111111',
    '1111111',
    '0000000',
  ],
  B: [
    '111111100',
    '111111110',
    '111000111',
    '111111110',
    '111111110',
    '111000111',
    '110000111',
    '111111110',
    '111111100',
  ],
  R: [
    '00000000',
    '11111110',
    '11100111',
    '11111110',
    '11111100',
    '11101110',
    '11100111',
    '11100111',
    '00000000',
  ],
  E: [
    '00000000',
    '11111111',
    '11100000',
    '11111110',
    '11111110',
    '11100000',
    '11111111',
    '11111111',
    '00000000',
  ],
  A: [
    '00000000',
    '01111110',
    '11100111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
    '00000000',
  ],
  K: [
    '00000000',
    '11100111',
    '11101110',
    '11111100',
    '11111000',
    '11111100',
    '11101110',
    '11100111',
    '00000000',
  ],
};

interface ClusterPixel {
  x: number;
  y: number;
  isHeart: boolean;
}

interface WordClusterData {
  width: number;
  height: number;
  pixels: ClusterPixel[];
}

function buildWordClusterData(wordStr: string, px: number, gap: number): WordClusterData {
  let cols = 0;
  for (let i = 0; i < wordStr.length; i++) {
    cols += TITLE_GLYPHS[wordStr[i]][0].length;
  }
  const width = cols * px + (wordStr.length - 1) * gap;
  const height = 9 * px;
  const pixels: ClusterPixel[] = [];

  let cx = 0;
  for (let idx = 0; idx < wordStr.length; idx++) {
    const ch = wordStr[idx];
    const glyph = TITLE_GLYPHS[ch];
    const cCount = glyph[0].length;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < cCount; c++) {
        if (glyph[r][c] === '1') {
          pixels.push({
            x: cx + c * px,
            y: r * px,
            isHeart: ch === '@',
          });
        }
      }
    }
    cx += cCount * px + gap;
  }

  return { width, height, pixels };
}

const STAGE_WIDTH = 460;
const STAGE_HEIGHT = 212;
const REF_Y = 56;
const CORE_CENTER_X = STAGE_WIDTH / 2;
const CORE_CENTER_Y = REF_Y + 48;

const SLASH_SEGMENTS = Array.from({ length: 57 }, (_, step) => ({
  step,
  x: step * 8,
  y: Math.floor(Math.sin(step * 0.12) * 3) + 6,
  color: step > 14 && step < 42 ? '#50F0FF' : '#2D87A5',
}));

const ORBITER_COUNT = 12;

const CORE_PLANET_SIZE = 68;
const CORE_PLANET_RADIUS = 29;
const VOID_CORE_STOPS: readonly RgbColor[] = [
  { r: 5, g: 4, b: 16 },
  { r: 9, g: 8, b: 28 },
  { r: 14, g: 15, b: 44 },
  { r: 22, g: 28, b: 74 },
  { r: 30, g: 64, b: 118 },
  { r: 38, g: 135, b: 185 },
  { r: 80, g: 240, b: 255 },
];
const VOID_RIM_GLOW: RgbColor = { r: 50, g: 205, b: 240 };

interface SoulBreakerLogoProps {
  compact?: boolean;
  splitting?: boolean;
  heartRef?: React.RefObject<HTMLDivElement | null>;
}

export const SoulBreakerLogo: React.FC<SoulBreakerLogoProps> = ({
  compact = false,
  splitting = false,
  heartRef,
}) => {
  const topCluster = useMemo(() => buildWordClusterData('S@UL', 8, 4), []);
  const botCluster = useMemo(() => buildWordClusterData('BREAKER', 7, 3), []);

  const orbiterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const coreCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heartPulse, setHeartPulse] = useState(false);

  useEffect(() => {
    const coreCanvas = coreCanvasRef.current;
    const coreCtx = coreCanvas?.getContext('2d') ?? null;
    const coreImg = coreCtx ? coreCtx.createImageData(CORE_PLANET_SIZE, CORE_PLANET_SIZE) : null;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastCoreDraw = 0;
    const start = performance.now();

    const drawVoidCore = (t: number) => {
      if (!coreCtx || !coreImg) return;
      const buf = coreImg.data;
      buf.fill(0);
      const cx = CORE_PLANET_SIZE / 2;
      const cy = CORE_PLANET_SIZE / 2;
      const r = CORE_PLANET_RADIUS;
      const spin = prefersReduced ? 0.5 : t * 0.28;

      // Subtle Bayer-dithered cyan outer corona
      const coronaMax = r + 3.8;
      for (let py = 0; py < CORE_PLANET_SIZE; py++) {
        for (let px = 0; px < CORE_PLANET_SIZE; px++) {
          const dx = px - cx + 0.5;
          const dy = py - cy + 0.5;
          const dist = Math.hypot(dx, dy);
          if (dist < r - 0.5 || dist > coronaMax) continue;
          const fade = 1 - (dist - r + 0.5) / (coronaMax - r + 0.5);
          const bayer = BAYER_4X4[py & 3][px & 3] / 16;
          if (fade * 0.8 > bayer + 0.14) {
            setBufPx(buf, CORE_PLANET_SIZE, CORE_PLANET_SIZE, px, py, VOID_RIM_GLOW, 115);
          }
        }
      }

      // 3D Bayer-dithered dark-indigo Void Core sphere with rotating tectonic grid lines
      for (let py = 0; py < CORE_PLANET_SIZE; py++) {
        for (let px = 0; px < CORE_PLANET_SIZE; px++) {
          const dx = px - cx + 0.5;
          const dy = py - cy + 0.5;
          const distSq = dx * dx + dy * dy;
          if (distSq > r * r) continue;

          const nx = dx / r;
          const ny = dy / r;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const lon = Math.atan2(nx, Math.max(0.001, nz)) + spin;
          const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

          const mer = Math.abs(Math.sin(lon * 3.0));
          const par = Math.abs(Math.sin(lat * 3.5));
          const vein = mer < 0.08 || par < 0.08;
          const albedoOffset = vein
            ? 0.14
            : Math.sin(lon * 2.1 + Math.cos(lat * 3.2)) * 0.1;

          const stopIdx = sampleBayerSphereStop({
            nx,
            ny,
            nz,
            px,
            py,
            albedoOffset,
            stopCount: VOID_CORE_STOPS.length,
          });

          const isRim = distSq > (r - 1.35) * (r - 1.35);
          const col =
            isRim && nx * -0.5 + ny * -0.5 + nz * 0.5 > -0.25
              ? VOID_RIM_GLOW
              : VOID_CORE_STOPS[stopIdx];
          setBufPx(buf, CORE_PLANET_SIZE, CORE_PLANET_SIZE, px, py, col, 232);
        }
      }

      coreCtx.putImageData(coreImg, 0, 0);
    };

    drawVoidCore(0);

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const pulse = Math.sin(t * 5.2) > 0.65;
      setHeartPulse((prev) => (prev !== pulse ? pulse : prev));

      if (!prefersReduced && now - lastCoreDraw >= 55) {
        lastCoreDraw = now;
        drawVoidCore(t);
      }

      for (let i = 1; i <= ORBITER_COUNT; i++) {
        const el = orbiterRefs.current[i - 1];
        if (!el) continue;
        const offset = (i / ORBITER_COUNT) * Math.PI * 2;
        const ang = t * 1.45 + offset;
        const z3d = Math.sin(ang);
        const sz = Math.floor(4 + (z3d + 1) * 2);
        const left = CORE_CENTER_X + Math.cos(ang) * 200 - sz / 2;
        const top = CORE_CENTER_Y + z3d * 36 - sz / 2;

        el.style.width = '8px';
        el.style.height = '8px';
        el.style.left = '0px';
        el.style.top = '0px';
        el.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${(sz / 8).toFixed(3)})`;
        el.style.zIndex = z3d > 0 ? '9' : '2';
        el.style.opacity = z3d > 0 ? '1' : '0.55';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const heartColor = heartPulse ? '#C3FFFF' : '#32E1FA';
  const heartXOffset = TITLE_GLYPHS.S[0].length * 8 + 4;
  const heartBoxSize = 9 * 8;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${
        compact ? 'scale-75 sm:scale-90' : 'scale-[0.74] sm:scale-100'
      }`}
      style={{
        width: `${STAGE_WIDTH}px`,
        height: `${STAGE_HEIGHT}px`,
      }}
    >
      {/* 1. Void Core 3D Bayer Pixel-Art Planet */}
      <canvas
        ref={coreCanvasRef}
        width={CORE_PLANET_SIZE}
        height={CORE_PLANET_SIZE}
        aria-hidden="true"
        className={`pointer-events-none absolute pixelated transition-all duration-300 ${
          splitting ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
        }`}
        style={{
          width: '204px',
          height: '204px',
          left: `${CORE_CENTER_X - 102}px`,
          top: `${CORE_CENTER_Y - 102}px`,
          imageRendering: 'pixelated',
          zIndex: 4,
        }}
      />

      {/* 2. 12 3D Orbiting Pixels Around Void Core */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
          splitting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {Array.from({ length: ORBITER_COUNT }, (_, idx) => {
          const i = idx + 1;
          return (
            <div
              key={i}
              ref={(el) => {
                orbiterRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute pixelated"
              style={{
                width: '5px',
                height: '5px',
                backgroundColor: i % 2 === 0 ? '#50F0FF' : '#AF78F5',
                zIndex: 2,
              }}
            />
          );
        })}
      </div>

      {/* 3. Top Word: "S@UL" (px = 8, gap = 4, yOffset = -14) */}
      <h1
        aria-label="SOUL BREAKER"
        className="pointer-events-none absolute inset-0 m-0 p-0"
      >
        {/* Flying white letters S, U, L */}
        <div
          className={`absolute transition-all duration-350 ease-out ${
            splitting ? '-translate-x-28 -translate-y-10 opacity-0' : 'translate-x-0 translate-y-0 opacity-100'
          }`}
          style={{
            width: `${topCluster.width}px`,
            height: `${topCluster.height}px`,
            left: `${(STAGE_WIDTH - topCluster.width) / 2}px`,
            top: `${REF_Y - 14}px`,
            zIndex: 7,
          }}
        >
          {/* Letter Shadows (#262246 at +3, +3) */}
          {topCluster.pixels.map((p, idx) =>
            p.isHeart ? null : (
              <div
                key={`ts-${idx}`}
                className="absolute"
                style={{
                  width: '8px',
                  height: '8px',
                  left: `${p.x + 3}px`,
                  top: `${p.y + 3}px`,
                  backgroundColor: '#262246',
                  zIndex: 6,
                }}
              />
            )
          )}
          {/* Foreground Letters (non-heart) */}
          {topCluster.pixels.map((p, idx) =>
            p.isHeart ? null : (
              <div
                key={`tf-${idx}`}
                className="absolute"
                style={{
                  width: '8px',
                  height: '8px',
                  left: `${p.x}px`,
                  top: `${p.y}px`,
                  backgroundColor: '#FFFFFF',
                  zIndex: 7,
                }}
              />
            )
          )}
        </div>

        {/* Dedicated Cyan Soul Heart Anchor */}
        <div
          ref={heartRef}
          className={`absolute ${splitting ? 'opacity-0' : 'opacity-100'}`}
          style={{
            width: `${heartBoxSize}px`,
            height: `${heartBoxSize}px`,
            left: `${(STAGE_WIDTH - topCluster.width) / 2 + heartXOffset}px`,
            top: `${REF_Y - 14}px`,
            zIndex: 9,
          }}
        >
          {topCluster.pixels.map((p, idx) =>
            p.isHeart ? (
              <div
                key={`th-${idx}`}
                className="absolute"
                style={{
                  width: '8px',
                  height: '8px',
                  left: `${p.x - heartXOffset}px`,
                  top: `${p.y}px`,
                  backgroundColor: heartColor,
                }}
              />
            ) : null
          )}
        </div>

        {/* 4. Stepped Sine-Wave Horizontal Slash Line (57 x 8x3px blocks) */}
        <div
          aria-hidden="true"
          className={`absolute transition-opacity duration-300 ${
            splitting ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            width: '460px',
            height: '20px',
            left: '0px',
            top: `${REF_Y + 48}px`,
            zIndex: 8,
          }}
        >
          {SLASH_SEGMENTS.map((seg) => (
            <div
              key={seg.step}
              className="absolute"
              style={{
                width: '8px',
                height: '3px',
                left: `${seg.x}px`,
                top: `${seg.y}px`,
                backgroundColor: splitting ? '#FFFFFF' : seg.color,
              }}
            />
          ))}
        </div>

        {/* 5. Bottom Word: "BREAKER" (px = 7, gap = 3, yOffset = 64) */}
        <div
          className={`absolute transition-all duration-500 ease-out ${
            splitting ? 'translate-x-44 translate-y-16 opacity-0' : 'translate-x-0 translate-y-0 opacity-100'
          }`}
          style={{
            width: `${botCluster.width}px`,
            height: `${botCluster.height}px`,
            left: `${(STAGE_WIDTH - botCluster.width) / 2}px`,
            top: `${REF_Y + 64}px`,
            zIndex: 7,
          }}
        >
          {/* Letter Shadows (#262246 at +3, +3) */}
          {botCluster.pixels.map((p, idx) => (
            <div
              key={`bs-${idx}`}
              className="absolute"
              style={{
                width: '7px',
                height: '7px',
                left: `${p.x + 3}px`,
                top: `${p.y + 3}px`,
                backgroundColor: '#262246',
                zIndex: 6,
              }}
            />
          ))}
          {/* Foreground Letters */}
          {botCluster.pixels.map((p, idx) => (
            <div
              key={`bf-${idx}`}
              className="absolute"
              style={{
                width: '7px',
                height: '7px',
                left: `${p.x}px`,
                top: `${p.y}px`,
                backgroundColor: '#FFFFFF',
                zIndex: 7,
              }}
            />
          ))}
        </div>
      </h1>
    </div>
  );
};

