import React, { useEffect, useRef } from 'react';
import {
  getCustomizedSkin,
  RAINBOW_FLAME_COLORS,
  ShipSkin,
  SkinCustomization,
} from '../game/hubState';
import {
  getCustomizedSkinFx,
  renderSkinFlame,
  renderSkinStructuralRig,
  renderStylizedPixelMatrix,
} from '../game/skinFx';

export interface FlightCoord {
  xPct: number;
  yPct: number;
}

interface RelayShipNavigatorProps {
  skin: ShipSkin;
  skinCustomization?: SkinCustomization;
  lockedCoord: FlightCoord;
  flightTarget: FlightCoord | null;
  flightDurationMs?: number;
  onArrive?: () => void;
  onCenterClick?: () => void;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export const RelayShipNavigator: React.FC<RelayShipNavigatorProps> = ({
  skin,
  skinCustomization,
  lockedCoord,
  flightTarget,
  flightDurationMs = 380,
  onArrive,
  onCenterClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    skin,
    skinCustomization,
    lockedCoord,
    flightTarget,
    flightDurationMs,
    onArrive,
  });
  const arrivalFiredRef = useRef(false);
  const flightElapsedRef = useRef(0);
  const prevTargetRef = useRef<FlightCoord | null>(null);

  useEffect(() => {
    stateRef.current = {
      skin,
      skinCustomization,
      lockedCoord,
      flightTarget,
      flightDurationMs,
      onArrive,
    };
    if (flightTarget && flightTarget !== prevTargetRef.current) {
      arrivalFiredRef.current = false;
      flightElapsedRef.current = 0;
    } else if (!flightTarget) {
      arrivalFiredRef.current = false;
      flightElapsedRef.current = 0;
    }
    prevTargetRef.current = flightTarget;
  }, [skin, skinCustomization, lockedCoord, flightTarget, flightDurationMs, onArrive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = Math.max(1, parent.clientWidth);
      canvas.height = Math.max(1, parent.clientHeight);
    };
    resize();
    window.addEventListener('resize', resize);

    const trail: TrailParticle[] = [];
    let currentAngle = 0;
    let time = 0;
    let last = performance.now();
    let rafId = 0;

    let isVisible = typeof document === 'undefined' || !document.hidden;

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const w = canvas.width;
      const h = canvas.height;
      const {
        skin: rawSkin,
        skinCustomization: curCustom,
        lockedCoord: curLocked,
        flightTarget: curTarget,
        flightDurationMs: curDurMs,
        onArrive: arriveCb,
      } = stateRef.current;
      const curSkin = getCustomizedSkin(rawSkin, curCustom);

      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      const startX = w * 0.5;
      const startY = h * 0.49;

      const showShip = Boolean(curTarget) || w >= 768;

      if (showShip) {
        // Subtle Relay Core docking ring at origin (50%, 49%)
        ctx.save();
        ctx.strokeStyle = curTarget ? 'rgba(56, 232, 255, 0.2)' : 'rgba(56, 232, 255, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(startX, startY, curTarget ? 16 : 26 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const activeDest = curTarget ?? curLocked;
      const destX = w * (activeDest.xPct / 100);
      const destY = h * (activeDest.yPct / 100);

      let shipX = startX;
      let shipY = startY + (prefersReducedMotion ? 0 : Math.sin(time * 2.6) * 2.5);
      let shipScale = 1;
      let shipAlpha = 1;
      let flameIntensity = 0.85;
      const directAngle = Math.atan2(destY - startY, destX - startX) + Math.PI / 2;

      if (curTarget) {
        if (prefersReducedMotion) {
          flightElapsedRef.current = curDurMs;
        } else {
          flightElapsedRef.current += dt * 1000;
        }
        const rawT = Math.min(1, flightElapsedRef.current / Math.max(100, curDurMs));
        // Straight-line pure thruster acceleration straight into the planet (no hop/arc)
        const speedT = Math.pow(rawT, 1.75);

        const dx = destX - startX;
        const dy = destY - startY;
        shipX = startX + dx * speedT;
        shipY = startY + dy * speedT;

        // Shrink & dive straight into the planet atmosphere in final third of approach
        if (rawT > 0.64) {
          const enterT = (rawT - 0.64) / 0.36;
          shipScale = Math.max(0.08, 1 - enterT * 0.92);
          shipAlpha = Math.max(0.12, 1 - enterT * 0.88);
        }
        flameIntensity = 2.15;

        // Emit tight high-speed exhaust stream directly behind the nose vector
        const fx = getCustomizedSkinFx(curSkin, curCustom);
        const tailDirX = -Math.sin(directAngle);
        const tailDirY = Math.cos(directAngle);
        const count = rawT > 0.85 ? 1 : 3;
        for (let p = 0; p < count; p++) {
          const col = curSkin.rainbowThrust
            ? RAINBOW_FLAME_COLORS[Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length)]
            : p === 0
              ? fx.dash.primary
              : fx.dash.secondary;
          trail.push({
            x: shipX + tailDirX * 10 * shipScale + (Math.random() - 0.5) * 5 * shipScale,
            y: shipY + tailDirY * 10 * shipScale + (Math.random() - 0.5) * 5 * shipScale,
            vx: tailDirX * (90 + Math.random() * 80),
            vy: tailDirY * (90 + Math.random() * 80),
            life: 0.22 + Math.random() * 0.12,
            maxLife: 0.34,
            size: rawT > 0.7 ? 2 : 3,
            color: col,
          });
        }

        // Crisp speedline streak from origin to speeding ship
        ctx.save();
        const grad = ctx.createLinearGradient(startX, startY, shipX, shipY);
        grad.addColorStop(0, 'rgba(56, 232, 255, 0)');
        grad.addColorStop(1, curSkin.thrusterColor || '#38E8FF');
        ctx.strokeStyle = grad;
        ctx.globalAlpha = 0.65 * shipAlpha;
        ctx.lineWidth = Math.max(1.5, 3 * shipScale);
        ctx.beginPath();
        ctx.moveTo(startX + dx * Math.max(0, speedT - 0.35), startY + dy * Math.max(0, speedT - 0.35));
        ctx.lineTo(shipX, shipY);
        ctx.stroke();

        // Atmospheric entry flash ring right as the ship dives into the planet
        if (rawT > 0.74) {
          const ringT = (rawT - 0.74) / 0.26;
          ctx.strokeStyle = '#FFFFFF';
          ctx.globalAlpha = (1 - ringT) * 0.9;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(destX, destY, 8 + ringT * 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        if (rawT >= 1 && !arrivalFiredRef.current) {
          arrivalFiredRef.current = true;
          arriveCb?.();
        }
      }

      // Snap/steer nose cleanly onto straight vector toward target planet
      let angleDiff = directAngle - currentAngle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      currentAngle = curTarget
        ? directAngle
        : currentAngle + angleDiff * Math.min(1, dt * 14);

      // Update & draw speed trail particles
      for (let i = trail.length - 1; i >= 0; i--) {
        const tp = trail[i];
        tp.x += tp.vx * dt;
        tp.y += tp.vy * dt;
        tp.life -= dt;
        if (tp.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, tp.life / tp.maxLife);
        ctx.fillStyle = tp.color;
        ctx.fillRect(Math.round(tp.x), Math.round(tp.y), tp.size, tp.size);
      }
      ctx.globalAlpha = 1;

      if (showShip) {
        // Render player's actual equipped pixel starfighter & skin thrusters
        const rows = curSkin.matrix.length;
        const cols = curSkin.matrix[0]?.length ?? 15;
        const pal = curSkin.palette as unknown as Record<string, string>;
        const px = 2.45 * (15 / Math.max(15, cols)) * shipScale;

        ctx.save();
        ctx.globalAlpha = shipAlpha;
        ctx.translate(Math.round(shipX), Math.round(shipY));
        ctx.rotate(currentAngle);

        renderSkinFlame(ctx, curSkin, time, px, rows, flameIntensity, curCustom);
        renderSkinStructuralRig(ctx, curSkin, time, px, 'under');
        renderStylizedPixelMatrix(ctx, curSkin.matrix, pal, px, {
          time,
          tribute: Boolean(curSkin.tribute),
          iridescent: Boolean(curSkin.iridescent),
        });
        renderSkinStructuralRig(ctx, curSkin, time, px, 'over');
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isVisible && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (isVisible) {
      rafId = requestAnimationFrame(tick);
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <canvas ref={canvasRef} className="pixelated block h-full w-full" />

      {/* Center clickable Relay Core ship button + label when docked */}
      {!flightTarget && (
        <button
          type="button"
          onClick={onCenterClick}
          title={`Launch ${skin.name} to locked planet`}
          className="pointer-events-auto absolute left-1/2 top-[49%] hidden -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-cyan-400 md:flex"
        >
          <span className="h-12 w-12" />
          <span
            style={{
              fontFamily: '"DotGothic16", monospace',
              textShadow: '0 2px 0 #000000',
            }}
            className="mt-1 border border-cyan-500/45 bg-[#030A16]/85 px-2 py-[1px] text-[9px] tracking-[0.18em] text-[#7CF3FF] transition-colors hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            {skin.name} · RELAY CORE
          </span>
        </button>
      )}
    </div>
  );
};
