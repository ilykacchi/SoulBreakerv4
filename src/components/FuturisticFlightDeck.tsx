import React, { useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '../game/inputManager';

interface FuturisticFlightDeckProps {
  mode: 'GIMBAL' | 'DIRECT';
  onModeChange: (next: 'GIMBAL' | 'DIRECT') => void;
  dashCharge: number; // 0..1
  novaCharge: number; // 0..100
  dashColor: string;
  dashSecondary: string;
  novaColor: string;
  autoFire: boolean;
  onToggleAutoFire: () => void;
  hapticsEnabled: boolean;
  onMoveVector: (nx: number, ny: number) => void;
  onDirectDelta: (dx: number, dy: number) => void;
  onFireChange: (down: boolean) => void;
  onDash: () => void;
  onNova: () => void;
  parryReady?: boolean;
}

const MAX_GIMBAL_RADIUS = 46;

export const FuturisticFlightDeck: React.FC<FuturisticFlightDeckProps> = ({
  mode,
  onModeChange,
  dashCharge,
  novaCharge,
  dashColor,
  dashSecondary,
  novaColor,
  autoFire,
  onToggleAutoFire,
  hapticsEnabled,
  onMoveVector,
  onDirectDelta,
  onFireChange,
  onDash,
  onNova,
  parryReady = false,
}) => {
  const padZoneRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const firePointerIdRef = useRef<number | null>(null);
  const lastDirectPosRef = useRef<{ x: number; y: number } | null>(null);

  const [stickActive, setStickActive] = useState(false);
  const [anchorOffset, setAnchorOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [thumbOffset, setThumbOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [directTrail, setDirectTrail] = useState<{ x: number; y: number } | null>(null);
  const [firingPressed, setFiringPressed] = useState(false);

  // Release inputs cleanly if mode flips, tab hides, window blurs, or component unmounts
  useEffect(() => {
    const releaseAll = () => {
      stickPointerIdRef.current = null;
      firePointerIdRef.current = null;
      lastDirectPosRef.current = null;
      setStickActive(false);
      setAnchorOffset({ x: 0, y: 0 });
      setThumbOffset({ x: 0, y: 0 });
      setDirectTrail(null);
      setFiringPressed(false);
      onMoveVector(0, 0);
      onFireChange(false);
    };
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', releaseAll);
    return () => {
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', releaseAll);
      onMoveVector(0, 0);
      onFireChange(false);
    };
  }, [onFireChange, onMoveVector]);

  useEffect(() => {
    stickPointerIdRef.current = null;
    lastDirectPosRef.current = null;
    setStickActive(false);
    setAnchorOffset({ x: 0, y: 0 });
    setThumbOffset({ x: 0, y: 0 });
    setDirectTrail(null);
    onMoveVector(0, 0);
  }, [mode, onMoveVector]);

  const handleLeftPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerIdRef.current !== null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    stickPointerIdRef.current = e.pointerId;
    setStickActive(true);

    const rect = e.currentTarget.getBoundingClientRect();
    const homeCx = rect.left + 84;
    const homeCy = rect.bottom - 84;

    if (mode === 'GIMBAL') {
      // Snap gimbal origin comfortably near thumb touch inside the left zone
      const clampedAx = Math.max(-24, Math.min(72, e.clientX - homeCx));
      const clampedAy = Math.max(-72, Math.min(24, e.clientY - homeCy));
      setAnchorOffset({ x: clampedAx, y: clampedAy });
      setThumbOffset({ x: 0, y: 0 });
      onMoveVector(0, 0);
    } else {
      lastDirectPosRef.current = { x: e.clientX, y: e.clientY };
      setDirectTrail({
        x: Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left)),
        y: Math.max(24, Math.min(rect.height - 24, e.clientY - rect.top)),
      });
    }
    triggerHaptic('ui', hapticsEnabled);
  };

  const handleLeftPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();

    if (mode === 'GIMBAL') {
      const homeCx = rect.left + 84 + anchorOffset.x;
      const homeCy = rect.bottom - 84 + anchorOffset.y;
      const dx = e.clientX - homeCx;
      const dy = e.clientY - homeCy;
      const rawDist = Math.hypot(dx, dy);
      const dist = Math.min(MAX_GIMBAL_RADIUS, rawDist);
      const ang = Math.atan2(dy, dx);
      const ox = rawDist > 0.5 ? Math.cos(ang) * dist : 0;
      const oy = rawDist > 0.5 ? Math.sin(ang) * dist : 0;
      setThumbOffset({ x: ox, y: oy });
      onMoveVector(ox / MAX_GIMBAL_RADIUS, oy / MAX_GIMBAL_RADIUS);
    } else {
      const prev = lastDirectPosRef.current;
      if (prev) {
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        onDirectDelta(dx, dy);
      }
      lastDirectPosRef.current = { x: e.clientX, y: e.clientY };
      setDirectTrail({
        x: Math.max(20, Math.min(rect.width - 20, e.clientX - rect.left)),
        y: Math.max(20, Math.min(rect.height - 20, e.clientY - rect.top)),
      });
    }
  };

  const releaseLeftStick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerIdRef.current !== e.pointerId) return;
    stickPointerIdRef.current = null;
    lastDirectPosRef.current = null;
    setStickActive(false);
    setAnchorOffset({ x: 0, y: 0 });
    setThumbOffset({ x: 0, y: 0 });
    setDirectTrail(null);
    onMoveVector(0, 0);
  };

  const handleFireDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    firePointerIdRef.current = e.pointerId;
    setFiringPressed(true);
    onFireChange(true);
    triggerHaptic('ui', hapticsEnabled);
  };

  const handleFireUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (firePointerIdRef.current !== e.pointerId) return;
    firePointerIdRef.current = null;
    setFiringPressed(false);
    onFireChange(false);
  };

  const dashPct = Math.max(0, Math.min(1, dashCharge));
  const novaPct = Math.max(0, Math.min(1, novaCharge / 100));
  const novaReady = novaCharge >= 100;
  const dashReady = dashCharge >= 1;

  // Vector angle and intensity for Gimbal HUD beam
  const thrustMag = Math.min(1, Math.hypot(thumbOffset.x, thumbOffset.y) / MAX_GIMBAL_RADIUS);
  const thrustDeg = (Math.atan2(thumbOffset.y, thumbOffset.x) * 180) / Math.PI;

  // Octagonal SVG perimeter length approximation for dash/nova progress strokes
  const hexPerim = 240;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 select-none">
      {/* LEFT TACTICAL ZONE: Vector Thruster Gimbal or 1:1 Direct Flight Trackpad */}
      <div
        ref={padZoneRef}
        onPointerDown={handleLeftPointerDown}
        onPointerMove={handleLeftPointerMove}
        onPointerUp={releaseLeftStick}
        onPointerCancel={releaseLeftStick}
        style={{
          bottom: 'max(0.375rem, env(safe-area-inset-bottom, 0px))',
          left: 'max(0.375rem, env(safe-area-inset-left, 0px))',
        }}
        className="pointer-events-auto absolute h-[148px] w-[144px] touch-none sm:bottom-4 sm:left-4 sm:h-[208px] sm:w-[236px]"
        aria-label={mode === 'GIMBAL' ? 'Vector Thruster Gimbal' : 'Direct Flight Trackpad'}
      >
        {mode === 'GIMBAL' ? (
          <div
            className="absolute bottom-[14px] left-[14px] h-[106px] w-[106px] transition-transform duration-75 ease-out sm:bottom-[22px] sm:left-[22px] sm:h-[124px] sm:w-[124px]"
            style={{
              transform: `translate(${anchorOffset.x}px, ${anchorOffset.y}px)`,
            }}
          >
            {/* Outer Chamfered Octagonal Gimbal Bezel */}
            <svg
              viewBox="0 0 124 124"
              className="h-full w-full overflow-visible"
              aria-hidden="true"
            >
              {/* Dark translucent tactical housing */}
              <polygon
                points="24,4 100,4 120,24 120,100 100,120 24,120 4,100 4,24"
                fill="rgba(5, 9, 18, 0.72)"
                stroke={stickActive ? '#46EBFF' : 'rgba(56, 232, 255, 0.48)'}
                strokeWidth={stickActive ? 2 : 1.5}
              />
              {/* Inner vector reticle octagon */}
              <polygon
                points="34,18 90,18 106,34 106,90 90,106 34,106 18,90 18,34"
                fill="none"
                stroke="rgba(56, 232, 255, 0.2)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {/* Cardinal crosshair ticks */}
              <line x1="62" y1="8" x2="62" y2="20" stroke="#38E8FF" strokeWidth="1.5" opacity={0.65} />
              <line x1="62" y1="104" x2="62" y2="116" stroke="#38E8FF" strokeWidth="1.5" opacity={0.65} />
              <line x1="8" y1="62" x2="20" y2="62" stroke="#38E8FF" strokeWidth="1.5" opacity={0.65} />
              <line x1="104" y1="62" x2="116" y2="62" stroke="#38E8FF" strokeWidth="1.5" opacity={0.65} />

              {/* Corner lock brackets */}
              <polyline points="12,30 12,12 30,12" fill="none" stroke="#46EBFF" strokeWidth="2" />
              <polyline points="94,12 112,12 112,30" fill="none" stroke="#46EBFF" strokeWidth="2" />
              <polyline points="12,94 12,112 30,112" fill="none" stroke="#46EBFF" strokeWidth="2" />
              <polyline points="94,112 112,112 112,94" fill="none" stroke="#46EBFF" strokeWidth="2" />

              {/* Live Thrust Vector Line from center to puck */}
              {thrustMag > 0.04 && (
                <line
                  x1="62"
                  y1="62"
                  x2={62 + thumbOffset.x}
                  y2={62 + thumbOffset.y}
                  stroke="#46EBFF"
                  strokeWidth="2.5"
                  opacity={0.85}
                />
              )}
            </svg>

            {/* Holographic Diamond Control Puck */}
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 flex h-11 w-11 items-center justify-center"
              style={{
                transform: `translate(calc(-50% + ${thumbOffset.x}px), calc(-50% + ${thumbOffset.y}px)) rotate(${
                  thrustMag > 0.12 ? thrustDeg + 90 : 0
                }deg)`,
              }}
            >
              <svg viewBox="0 0 44 44" className="h-full w-full" aria-hidden="true">
                <polygon
                  points="22,2 40,14 34,38 10,38 4,14"
                  fill={stickActive ? 'rgba(56, 232, 255, 0.34)' : 'rgba(14, 34, 54, 0.85)'}
                  stroke={stickActive ? '#7DF3FF' : '#38E8FF'}
                  strokeWidth="2"
                />
                <polygon points="22,10 30,22 22,34 14,22" fill="#46EBFF" opacity={stickActive ? 0.95 : 0.6} />
              </svg>
            </div>

            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="pointer-events-none mt-1 text-center text-[9px] tracking-[0.16em] text-[#38E8FF]/80"
            >
              {stickActive ? `THRUST ${Math.round(thrustMag * 100)}%` : 'VECTOR GIMBAL'}
            </div>
          </div>
        ) : (
          /* 1:1 DIRECT FLIGHT TRACKPAD SURFACE */
          <div className="relative h-full w-full border border-[#38E8FF]/45 bg-[#050912]/65 backdrop-blur-[2px]">
            {/* Chamfered tactical corners */}
            <span className="pointer-events-none absolute -top-[2px] -left-[2px] h-3 w-3 border-t-2 border-l-2 border-[#46EBFF]" />
            <span className="pointer-events-none absolute -top-[2px] -right-[2px] h-3 w-3 border-t-2 border-r-2 border-[#46EBFF]" />
            <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] h-3 w-3 border-b-2 border-l-2 border-[#46EBFF]" />
            <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] h-3 w-3 border-b-2 border-r-2 border-[#46EBFF]" />

            {/* Subtle tactical grid lines */}
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #38E8FF 1px, transparent 1px), linear-gradient(to bottom, #38E8FF 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />

            {directTrail ? (
              <div
                className="pointer-events-none absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2"
                style={{ left: directTrail.x, top: directTrail.y }}
              >
                <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
                  <polygon
                    points="20,2 38,20 20,38 2,20"
                    fill="rgba(56, 232, 255, 0.25)"
                    stroke="#46EBFF"
                    strokeWidth="2"
                  />
                  <circle cx="20" cy="20" r="3" fill="#FFF56E" />
                </svg>
              </div>
            ) : (
              <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-1 px-3 text-center">
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[11px] tracking-[0.16em] text-[#46EBFF]"
                >
                  DIRECT FLIGHT PAD
                </span>
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[9px] tracking-[0.1em] text-slate-400"
                >
                  SLIDE THUMB 1:1 TO STEER
                </span>
              </div>
            )}
          </div>
        )}

        {/* Quick Mode Switcher docked cleanly above left zone */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute -top-9 left-0 flex items-center border border-[#2882AF]/75 bg-[#060A14]/90"
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('ui', hapticsEnabled);
              onModeChange('GIMBAL');
            }}
            style={{ fontFamily: '"DotGothic16", monospace' }}
            className={`min-h-[30px] cursor-pointer px-2.5 text-[10px] tracking-[0.12em] transition-colors ${
              mode === 'GIMBAL'
                ? 'bg-[#0E2A3F] text-[#46EBFF]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            GIMBAL
          </button>
          <span className="h-4 w-[1px] bg-[#2882AF]/50" />
          <button
            type="button"
            onClick={() => {
              triggerHaptic('ui', hapticsEnabled);
              onModeChange('DIRECT');
            }}
            style={{ fontFamily: '"DotGothic16", monospace' }}
            className={`min-h-[30px] cursor-pointer px-2.5 text-[10px] tracking-[0.12em] transition-colors ${
              mode === 'DIRECT'
                ? 'bg-[#0E2A3F] text-[#46EBFF]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            DIRECT
          </button>
        </div>
      </div>

      {/* RIGHT TACTICAL ZONE: Ergonomic Arc Trigger Cluster (NOVA · DASH · FIRE · AUTO) */}
      <div
        style={{
          bottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))',
          right: 'max(0.5rem, env(safe-area-inset-right, 0px))',
        }}
        className="pointer-events-auto absolute flex items-end gap-1.5 sm:right-5 sm:bottom-5 sm:gap-3.5"
      >
        {/* Stacked Secondary Tactical Arc: NOVA above DASH */}
        <div className="mb-1 flex flex-col items-end gap-1.5 sm:gap-2.5">
          {/* AUTO-FIRE Latch Switch */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              triggerHaptic('ui', hapticsEnabled);
              onToggleAutoFire();
            }}
            style={{ fontFamily: '"DotGothic16", monospace' }}
            className={`min-h-[28px] cursor-pointer border px-2 text-[9px] tracking-[0.1em] transition-colors sm:min-h-[32px] sm:px-2.5 sm:text-[10px] sm:tracking-[0.12em] ${
              autoFire
                ? 'border-[#FACC15] bg-[#221A08]/90 text-[#FACC15]'
                : 'border-[#2882AF]/70 bg-[#060A14]/90 text-slate-300'
            }`}
          >
            AUTO:{autoFire ? 'ON' : 'OFF'}
          </button>

          <div className="flex items-end gap-1.5 sm:gap-2.5">
            {/* SOUL NOVA Hex Trigger with Live Segmented Ring */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                if (novaReady) {
                  triggerHaptic('nova', hapticsEnabled);
                } else {
                  triggerHaptic('ui', hapticsEnabled);
                }
                onNova();
              }}
              className="relative flex h-[52px] w-[52px] cursor-pointer touch-none items-center justify-center active:scale-95 sm:h-[64px] sm:w-[64px]"
              aria-label="Trigger Soul Nova"
            >
              <svg viewBox="0 0 68 68" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <polygon
                  points="18,4 50,4 64,34 50,64 18,64 4,34"
                  fill={novaReady ? 'rgba(20, 32, 52, 0.92)' : 'rgba(6, 10, 18, 0.78)'}
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth="1.5"
                />
                <polygon
                  points="18,4 50,4 64,34 50,64 18,64 4,34"
                  fill="none"
                  stroke={novaReady ? novaColor : '#38BDF8'}
                  strokeWidth={novaReady ? 2.5 : 2}
                  strokeDasharray={hexPerim}
                  strokeDashoffset={hexPerim * (1 - novaPct)}
                />
              </svg>
              <div className="relative z-10 flex flex-col items-center leading-none">
                <span
                  style={{
                    fontFamily: '"Jersey 10", monospace',
                    color: novaReady ? novaColor : '#CBD5E1',
                  }}
                  className="text-base tracking-[0.12em]"
                >
                  NOVA
                </span>
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className={`text-[9px] tabular-nums ${
                    novaReady ? 'text-[#FACC15]' : 'text-slate-400'
                  }`}
                >
                  {novaReady ? 'READY' : `${Math.floor(novaCharge)}%`}
                </span>
              </div>
            </button>

            {/* PHASE DASH Chamfered Diamond Trigger with Live Recharge Arc */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                if (dashReady) triggerHaptic('dash', hapticsEnabled);
                onDash();
              }}
              className="relative flex h-[54px] w-[54px] cursor-pointer touch-none items-center justify-center active:scale-95 sm:h-[68px] sm:w-[68px]"
              aria-label="Trigger Phase Dash"
            >
              <svg viewBox="0 0 72 72" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <polygon
                  points="20,4 52,4 68,20 68,52 52,68 20,68 4,52 4,20"
                  fill={dashReady ? `${dashSecondary}BB` : 'rgba(6, 10, 18, 0.78)'}
                  stroke="rgba(148, 163, 184, 0.3)"
                  strokeWidth="1.5"
                />
                <polygon
                  points="20,4 52,4 68,20 68,52 52,68 20,68 4,52 4,20"
                  fill="none"
                  stroke={parryReady && dashReady ? '#FACC15' : dashReady ? dashColor : '#64748B'}
                  strokeWidth={dashReady ? 2.5 : 2}
                  strokeDasharray={hexPerim}
                  strokeDashoffset={hexPerim * (1 - dashPct)}
                />
              </svg>
              <div className="relative z-10 flex flex-col items-center leading-none">
                <span
                  style={{
                    fontFamily: '"Jersey 10", monospace',
                    color: parryReady && dashReady ? '#FACC15' : dashReady ? '#FFFFFF' : '#94A3B8',
                  }}
                  className="text-sm tracking-[0.12em] sm:text-base"
                >
                  {parryReady ? 'PARRY' : 'DASH'}
                </span>
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className={`text-[8px] tabular-nums sm:text-[9px] ${parryReady ? 'text-[#FACC15]' : 'text-[#7DF3FF]'}`}
                >
                  {dashReady ? (parryReady ? 'BURST' : 'ARMED') : `${Math.round(dashPct * 100)}%`}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* PRIMARY FIRE Heavy Octagonal Reactor Trigger */}
        <button
          type="button"
          onPointerDown={handleFireDown}
          onPointerUp={handleFireUp}
          onPointerCancel={handleFireUp}
          className="relative flex h-[72px] w-[72px] cursor-pointer touch-none items-center justify-center transition-transform duration-75 active:scale-95 sm:h-[88px] sm:w-[88px]"
          aria-label="Fire Weapons"
        >
          <svg viewBox="0 0 92 92" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <polygon
              points="26,4 66,4 88,26 88,66 66,88 26,88 4,66 4,26"
              fill={
                firingPressed
                  ? 'rgba(244, 63, 94, 0.78)'
                  : autoFire
                  ? 'rgba(225, 29, 72, 0.38)'
                  : 'rgba(159, 18, 57, 0.45)'
              }
              stroke={firingPressed ? '#FDA4AF' : '#FB7185'}
              strokeWidth={firingPressed ? 2.5 : 2}
            />
            <polygon
              points="31,14 61,14 78,31 78,61 61,78 31,78 14,61 14,31"
              fill="none"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="1"
            />
            {/* Corner ticks */}
            <line x1="46" y1="8" x2="46" y2="16" stroke="#FFE4E6" strokeWidth="2" />
            <line x1="46" y1="76" x2="46" y2="84" stroke="#FFE4E6" strokeWidth="2" />
            <line x1="8" y1="46" x2="16" y2="46" stroke="#FFE4E6" strokeWidth="2" />
            <line x1="76" y1="46" x2="84" y2="46" stroke="#FFE4E6" strokeWidth="2" />
          </svg>
          <div className="relative z-10 flex flex-col items-center leading-none">
            <span
              style={{ fontFamily: '"Jersey 10", monospace' }}
              className="text-2xl tracking-[0.14em] text-white"
            >
              FIRE
            </span>
            <span
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="text-[9px] tracking-[0.12em] text-rose-200"
            >
              {firingPressed ? 'ACTIVE' : autoFire ? 'LOCKED' : 'HOLD'}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
