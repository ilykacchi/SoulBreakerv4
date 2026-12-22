import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  detectCoarseTouchDevice,
  triggerHaptic,
  useGamepadMenu,
} from '../game/inputManager';
import { soundEngine } from '../game/soundEngine';
import {
  CyanPixelHeart,
  EXACT_CYAN_HEART_COLOR,
} from './CyanPixelHeart';
import { SoulBreakerLogo } from './SoulBreakerLogo';
import { TitleFlightCanvas } from './TitleFlightCanvas';

interface TitleScreenProps {
  onStart: () => void;
}

interface HeartLaunchGeometry {
  dx: number;
  dy: number;
  size: number;
  endScale: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  const [signalPhase, setSignalPhase] = useState(0);
  const [launching, setLaunching] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [isTouch, setIsTouch] = useState(() => detectCoarseTouchDevice());
  const [heartLaunch, setHeartLaunch] = useState<HeartLaunchGeometry | null>(null);
  const logoHeartRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSignalPhase((p) => (p + 1) % 6);
    }, 260);
    const onResize = () => setIsTouch(detectCoarseTouchDevice());
    window.addEventListener('resize', onResize);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', onResize);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerStart = useCallback(() => {
    if (launching) return;
    soundEngine.unlock();
    soundEngine.playTitleStart();
    triggerHaptic('dash', true);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = logoHeartRef.current?.getBoundingClientRect();
    const size = rect && rect.width > 0 ? Math.max(rect.width, rect.height) : 72;
    const centerX = rect ? rect.left + rect.width / 2 : vw / 2 - 42;
    const centerY = rect ? rect.top + rect.height / 2 : vh * 0.24;
    const endScale = Math.ceil((Math.hypot(vw, vh) * 2.75) / size);

    setHeartLaunch({
      dx: centerX - vw / 2,
      dy: centerY - vh / 2,
      size,
      endScale,
    });
    setLaunching(true);
    setBurstTrigger((b) => b + 1);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timerRef.current = window.setTimeout(
      () => {
        onStart();
      },
      prefersReducedMotion ? 240 : 830
    );
  }, [launching, onStart]);

  const gamepad = useGamepadMenu((action) => {
    if (action === 'CONFIRM' || action === 'START' || action === 'ALT') {
      triggerStart();
    }
  }, !launching);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        triggerStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerStart]);

  const baseBars = [2, 4, 6, 8, 10, 12, 14, 12, 8, 4];

  return (
    <div className="safe-area-pad relative h-[100dvh] w-full overflow-hidden bg-black select-none">
      {/* 2.5D Pixel Space Canvas with Boss Intruders interacting with the center logo */}
      <TitleFlightCanvas warpMode={launching} burstTrigger={burstTrigger} />

      {/* Subtle Retro CRT Scanlines */}
      <div className="crt-scanlines pointer-events-none absolute inset-0 z-10 opacity-30" />

      {/* Exact Cyan Heart Screen-Engulf Transition */}
      {launching && heartLaunch && (
        <div
          data-testid="heart-engulf-overlay"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          aria-hidden="true"
        >
          <CyanPixelHeart
            color={EXACT_CYAN_HEART_COLOR}
            className="animate-heart-engulf absolute left-1/2 top-1/2"
            style={
              {
                width: `${heartLaunch.size}px`,
                height: `${heartLaunch.size}px`,
                transformOrigin: '50% 44%',
                '--heart-dx': `${heartLaunch.dx}px`,
                '--heart-dy': `${heartLaunch.dy}px`,
                '--heart-end-scale': `${heartLaunch.endScale}`,
              } as React.CSSProperties
            }
          />
        </div>
      )}

      {/* Center Stack */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-center pb-10 sm:justify-start sm:pb-0">
        <div className="sm:mt-[17vh]">
          <SoulBreakerLogo splitting={launching} heartRef={logoHeartRef} />
        </div>

        {/* Pixelated START CTA (>= 48px touch target) */}
        <button
          type="button"
          onClick={triggerStart}
          style={{
            fontFamily: '"Jersey 10", monospace',
            textShadow: '0 3px 0 #422006, 0 0 18px rgba(250, 204, 21, 0.4)',
          }}
          className={`animate-start-pulse mt-[5vh] min-h-[52px] min-w-[180px] cursor-pointer px-8 py-3 text-3xl tracking-[0.22em] text-[#FACC15] transition-all duration-200 hover:scale-105 hover:text-[#FEF08A] hover:opacity-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-cyan-400 sm:text-4xl ${
            launching ? 'pointer-events-none scale-95 opacity-0' : 'opacity-100'
          }`}
        >
          START
        </button>

        {/* Pixelated Prompt adapting to Console Pad / Touch / Keyboard */}
        <p
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className={`mt-2.5 text-xs tracking-[0.2em] text-slate-300 transition-opacity duration-200 sm:text-sm ${
            launching ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {gamepad.connected
            ? `[PRESS ${gamepad.glyphs.confirm} OR ${gamepad.glyphs.pause}]`
            : isTouch
              ? '[TAP START TO LAUNCH]'
              : '[PRESS ENTER OR SPACE]'}
        </p>

        {gamepad.connected && (
          <div
            style={{ fontFamily: '"DotGothic16", monospace' }}
            className={`mt-2 border border-[#4ADE80]/50 bg-[#071812]/80 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#4ADE80] transition-opacity duration-200 ${
              launching ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {gamepad.glyphs.family} CONTROLLER LINKED
          </div>
        )}
      </div>

      {/* Bottom-Left HUD: SECTOR: VOID-09 */}
      <div
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))', left: 'max(1.25rem, env(safe-area-inset-left, 0px))' }}
        className={`pointer-events-none absolute z-20 flex items-center transition-opacity duration-200 ${
          launching ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className="text-xs tracking-[0.16em] text-[#38BDF8] sm:text-sm"
        >
          SECTOR: VOID-09
        </span>
      </div>

      {/* Bottom-Right HUD: Animated Signal Meter + SIGNAL: 01 */}
      <div
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))', right: 'max(1.25rem, env(safe-area-inset-right, 0px))' }}
        className={`pointer-events-none absolute z-20 flex flex-col items-end gap-1.5 transition-opacity duration-200 ${
          launching ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-end gap-[2px]" aria-hidden="true">
          {baseBars.map((h, i) => {
            const jitter = ((i + signalPhase) % 3 === 0 ? 2 : 0) - ((i + signalPhase) % 5 === 0 ? 2 : 0);
            const finalH = Math.max(2, h + jitter);
            return (
              <span
                key={i}
                className="block w-[3px] bg-[#38E8FF] transition-all duration-150"
                style={{ height: `${finalH}px` }}
              />
            );
          })}
        </div>
        <span
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className="text-xs tracking-[0.16em] text-[#38BDF8] sm:text-sm"
        >
          SIGNAL: 01
        </span>
      </div>
    </div>
  );
};
