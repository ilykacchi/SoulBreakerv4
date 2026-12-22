import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  triggerHaptic,
  useGamepadMenu,
} from '../game/inputManager';
import {
  getActiveChapterIndex,
  LORE_CHAPTERS,
  stepLoreCrawl,
} from '../game/loreChronicle';
import { soundEngine } from '../game/soundEngine';
import {
  CyanPixelHeart,
  EXACT_CYAN_HEART_COLOR,
} from './CyanPixelHeart';
import { LoreBackdropCanvas } from './LoreBackdropCanvas';
import { PixelBitmapText } from './PixelBitmapText';

interface LoreScreenProps {
  onComplete: () => void;
  onBack: () => void;
}

export const LoreScreen: React.FC<LoreScreenProps> = ({ onComplete, onBack }) => {
  const [veilVisible, setVeilVisible] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollFloatRef = useRef(0);
  const lastProgrammaticScrollRef = useRef(0);
  const lastCueIdxRef = useRef(0);
  const completedRef = useRef(false);
  const userInteractingRef = useRef(false);

  const finishToHub = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    soundEngine.unlock();
    soundEngine.playMenuSelect();
    triggerHaptic('ui', true);
    onComplete();
  }, [onComplete]);

  const handleBack = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playMenuBack();
    triggerHaptic('ui', true);
    onBack();
  }, [onBack]);

  const playChapterCue = useCallback((step: number) => {
    if (step === 0) {
      soundEngine.tone(240, 140, 0.22, 'sine', 0.02);
    } else if (step === 1) {
      soundEngine.tone(340, 95, 0.25, 'triangle', 0.022);
    } else if (step === 2) {
      soundEngine.noise(0.08, 0.015, 900, 0.03);
      soundEngine.tone(180, 110, 0.18, 'sawtooth', 0.018);
    } else if (step === 3) {
      soundEngine.tone(523.25, 783.99, 0.24, 'sine', 0.03);
    } else if (step === 4) {
      soundEngine.playDetermination();
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setVeilVisible(false), 420);
    playChapterCue(0);
    return () => {
      window.clearTimeout(t);
    };
  }, [playChapterCue]);

  // Continuous bottom-to-top upward crawl
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    let endTimer = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const el = scrollRef.current;
      if (el) {
        const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
        if (userInteractingRef.current) {
          scrollFloatRef.current = el.scrollTop;
        }

        const result = stepLoreCrawl({
          scrollTop: scrollFloatRef.current,
          maxScroll,
          dtSeconds: dt,
          paused: prefersReduced || userInteractingRef.current,
          speedMultiplier: 1,
          baseSpeedPxPerSec: 42,
        });

        if (!prefersReduced && !userInteractingRef.current && maxScroll > 0) {
          scrollFloatRef.current = result.nextScrollTop;
          lastProgrammaticScrollRef.current = result.nextScrollTop;
          el.scrollTop = result.nextScrollTop;
        }

        const nextProgress =
          maxScroll > 0 ? Math.min(1, el.scrollTop / maxScroll) : 1;

        setScrollProgress((prev) =>
          Math.abs(prev - nextProgress) > 0.015 ? nextProgress : prev
        );

        const nextChapterIdx = getActiveChapterIndex(nextProgress);
        setActiveIdx((prev) => {
          if (prev !== nextChapterIdx) {
            if (nextChapterIdx > lastCueIdxRef.current) {
              lastCueIdxRef.current = nextChapterIdx;
              playChapterCue(nextChapterIdx);
            }
            return nextChapterIdx;
          }
          return prev;
        });

        if (result.reachedEnd && endTimer === 0 && !prefersReduced) {
          endTimer = window.setTimeout(() => {
            finishToHub();
          }, 900);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (endTimer !== 0) window.clearTimeout(endTimer);
    };
  }, [finishToHub, playChapterCue]);

  const handleManualScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (Math.abs(el.scrollTop - lastProgrammaticScrollRef.current) < 2) {
      return;
    }
    scrollFloatRef.current = el.scrollTop;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const p = Math.max(0, Math.min(1, el.scrollTop / maxScroll));
    setScrollProgress(p);
    const nextIdx = getActiveChapterIndex(p);
    setActiveIdx((prev) => (prev !== nextIdx ? nextIdx : prev));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        finishToHub();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        handleBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishToHub, handleBack]);

  useGamepadMenu((action) => {
    if (action === 'START' || action === 'CONFIRM') {
      finishToHub();
    } else if (action === 'BACK') {
      handleBack();
    }
  });

  const activeChapter = LORE_CHAPTERS[activeIdx] || LORE_CHAPTERS[0];

  return (
    <div
      onClick={finishToHub}
      className="safe-area-pad relative flex h-[100dvh] w-full cursor-pointer flex-col overflow-hidden bg-black select-none"
      role="region"
      aria-label="Incoming Transmission Void-09"
    >
      {/* Seamless Entrance Cyan Dissolve Overlay matching exact heart color */}
      {veilVisible && (
        <div
          className="animate-lore-cyan-dissolve pointer-events-none fixed inset-0 z-50"
          style={{ backgroundColor: EXACT_CYAN_HEART_COLOR }}
          aria-hidden="true"
        />
      )}

      {/* Stark Black Space Canvas with Vanishing Stars & Fleets */}
      <LoreBackdropCanvas
        activeMotif={activeChapter.motif}
        progress={scrollProgress}
      />

      {/* Top Centered Header matching Reference Screenshot */}
      <header className="relative z-20 flex flex-col items-center px-4 pt-6 pb-2 sm:pt-8">
        <PixelBitmapText
          text="INCOMING TRANSMISSION // VOID-09"
          color="#38E8FF"
          scale={1.5}
          className="h-auto max-w-[88vw]"
        />
        <div
          aria-hidden="true"
          className="mt-1.5 h-[1.5px] w-[320px] max-w-[84vw] bg-[#38E8FF]/85"
        />
      </header>

      {/* Single-Page Bottom-to-Top Rising Bitmap Crawl */}
      <main className="relative z-10 flex-1 overflow-hidden">
        <div
          ref={scrollRef}
          data-testid="lore-crawl-viewport"
          onScroll={handleManualScroll}
          onWheel={() => {
            userInteractingRef.current = true;
            window.setTimeout(() => {
              userInteractingRef.current = false;
            }, 900);
          }}
          onTouchStart={() => {
            userInteractingRef.current = true;
          }}
          onTouchEnd={() => {
            window.setTimeout(() => {
              userInteractingRef.current = false;
            }, 600);
          }}
          tabIndex={0}
          aria-label="Scrolling lore transmission"
          className="lore-crawl-scroll lore-stage-mask h-full w-full overflow-y-auto px-4 focus:outline-none"
        >
          <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
            {/* Initial rise offset so stanzas enter smoothly from bottom to top */}
            <div className="h-[34vh] sm:h-[38vh]" aria-hidden="true" />

            <div className="flex flex-col items-center gap-24 sm:gap-28">
              {LORE_CHAPTERS.map((stanza) => (
                <article
                  key={stanza.id}
                  data-testid={`lore-chapter-${stanza.id}`}
                  className="flex flex-col items-center"
                >
                  <div className="flex flex-col items-center gap-2.5 sm:gap-3">
                    {stanza.lines.map((line, i) => (
                      <PixelBitmapText
                        key={i}
                        text={line.text}
                        color={line.color}
                        scale={2.5}
                        className="h-auto max-w-[88vw]"
                      />
                    ))}
                  </div>

                  {/* Exact Cyan Heart inside Capsule Crest */}
                  {stanza.hasHeartDivider && (
                    <div
                      aria-hidden="true"
                      className="mt-4 flex h-6 w-12 items-center justify-center rounded-full border border-[#32E1FA]/85 bg-[#04141D]"
                    >
                      <CyanPixelHeart
                        color={EXACT_CYAN_HEART_COLOR}
                        className="h-4 w-4"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* Bottom exit padding so the final stanza rises smoothly off the top */}
            <div className="h-[58vh]" aria-hidden="true" />
          </div>
        </div>
      </main>

      {/* Bottom Centered Skip Prompt */}
      <footer className="relative z-20 flex justify-center px-4 pt-2 pb-4 sm:pb-8">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            finishToHub();
          }}
          aria-label="Skip to flight hub"
          className="min-h-[44px] cursor-pointer px-4 py-2 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <PixelBitmapText
            text="[TAP, ENTER OR SPACE TO SKIP]"
            color="#64748B"
            scale={1.5}
            className="h-auto max-w-[85vw]"
          />
        </button>
      </footer>
    </div>
  );
};
