import React, { useEffect, useMemo, useRef, useState } from 'react';
import { auth } from '../firebase';
import { ARENA_HEIGHT, ARENA_WIDTH, ArenaEngine, ArenaHud, ArenaUpgrades, DEMO_MODE, ROGUE_PERKS } from '../game/arenaEngine';
import { flushCloudSync } from '../game/cloudSync';
import { BossSpec } from '../game/enemyCatalog';
import { OUTER_CANVAS_SIZE } from '../game/fourthWallBossFx';
import {
  GameModeId,
  getGameModeSpec,
  getSkinById,
  HubStore,
  loadHubStore,
  MedalDef,
  RAINBOW_FLAME_COLORS,
  recordRunProgress,
  saveHubStore,
  TouchDeckMode,
} from '../game/hubState';
import {
  detectCoarseTouchDevice,
  pollGamepads,
  triggerHaptic,
  useGamepadStatus,
} from '../game/inputManager';
import { getCustomizedSkinFx } from '../game/skinFx';
import { soundEngine } from '../game/soundEngine';
import { FuturisticFlightDeck } from './FuturisticFlightDeck';
import { PixelBitmapText } from './PixelBitmapText';

interface ArenaScreenProps {
  hubStore?: HubStore;
  mode?: GameModeId;
  bossRush?: boolean;
  practiceBossId?: string | null;
  onExitToHub: () => void;
  onExitToTitle: () => void;
}

const CYAN_HEART_ROWS = [
  '011000110',
  '111101111',
  '111111111',
  '111111111',
  '011111110',
  '001111100',
  '000111000',
  '000010000',
];

const CYAN_HEART_FULL_PATH = (() => {
  let d = '';
  for (let r = 0; r < CYAN_HEART_ROWS.length; r++) {
    const row = CYAN_HEART_ROWS[r];
    let runStart = -1;
    for (let c = 0; c <= row.length; c++) {
      const on = c < row.length && row[c] === '1';
      if (on && runStart === -1) runStart = c;
      else if (!on && runStart !== -1) {
        d += `M${runStart},${r}h${c - runStart}v1h-${c - runStart}z`;
        runStart = -1;
      }
    }
  }
  return d;
})();

const CYAN_HEART_HALF_PATH = (() => {
  let d = '';
  for (let r = 0; r < CYAN_HEART_ROWS.length; r++) {
    const row = CYAN_HEART_ROWS[r];
    let runStart = -1;
    for (let c = 0; c <= 4; c++) {
      const on = c < 4 && row[c] === '1';
      if (on && runStart === -1) runStart = c;
      else if (!on && runStart !== -1) {
        d += `M${runStart},${r}h${c - runStart}v1h-${c - runStart}z`;
        runStart = -1;
      }
    }
  }
  return d;
})();

const CyanHeartIcon: React.FC<{ state: 'full' | 'half' | 'empty'; sizeClass?: string }> = React.memo(({
  state,
  sizeClass = 'h-3.5 w-4',
}) => (
  <svg
    viewBox="0 0 9 8"
    className={sizeClass}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <path d={CYAN_HEART_FULL_PATH} fill={state === 'full' ? '#38E8FF' : '#1E293B'} />
    {state === 'half' && <path d={CYAN_HEART_HALF_PATH} fill="#38E8FF" />}
  </svg>
));

const BossPixelSprite: React.FC<{ boss: BossSpec }> = ({ boss }) => {
  const rows = boss.matrix.length;
  const cols = boss.matrix[0]?.length ?? 14;

  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      className="h-20 w-32 animate-logo-float sm:h-24 sm:w-36"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {boss.matrix.map((row, r) =>
        Array.from(row).map((ch, c) => {
          if (ch === '.') return null;
          return (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill={boss.palette[ch] ?? '#FFFFFF'}
            />
          );
        })
      )}
    </svg>
  );
};

export const ArenaScreen: React.FC<ArenaScreenProps> = ({
  hubStore,
  mode,
  bossRush = false,
  practiceBossId = null,
  onExitToHub,
  onExitToTitle,
}) => {
  const activeMode: GameModeId = mode ?? (bossRush ? 'boss-rush' : 'sector-run');
  const activeModeSpec = useMemo(() => getGameModeSpec(activeMode), [activeMode]);
  const initialStore = useMemo(() => hubStore ?? loadHubStore(), [hubStore]);
  const activeSkinCustomization = initialStore.skinCustomizations?.[initialStore.selectedSkin];
  const activeSkinFx = useMemo(
    () => getCustomizedSkinFx(getSkinById(initialStore.selectedSkin), activeSkinCustomization),
    [activeSkinCustomization, initialStore.selectedSkin]
  );
  const novaReadyColor = activeSkinFx.nova.rainbow
    ? RAINBOW_FLAME_COLORS[4]
    : activeSkinFx.nova.primary;
  const [medalToast, setMedalToast] = useState<MedalDef | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const engine = useMemo(
    () =>
      new ArenaEngine({
        skinId: initialStore.selectedSkin,
        skinCustomization: activeSkinCustomization,
        subWeaponId: initialStore.selectedSubWeapon,
        masteryXp: initialStore.shipMastery?.[initialStore.selectedSkin] ?? 0,
        sfxEnabled: initialStore.settings.sfxEnabled,
        musicEnabled: initialStore.settings.musicEnabled,
        screenShake: initialStore.settings.screenShake,
        autoFire: initialStore.settings.autoFire,
        hapticsEnabled: initialStore.settings.hapticsEnabled ?? true,
        permUpgrades: initialStore.upgrades,
        difficulty: initialStore.settings.difficulty,
        bossRush: activeMode === 'boss-rush',
        mode: activeMode,
        practiceBossId: activeMode === 'boss-practice' ? practiceBossId : null,
        onProgress: (sector, score, deltaCoins, deltaKills, deltaBosses, meta) => {
          const updated = recordRunProgress(sector, score, deltaCoins, deltaKills, deltaBosses, activeMode, {
            ...meta,
            onNewMedals: (medals) => {
              if (medals.length > 0) {
                soundEngine.playMedalUnlock();
                setMedalToast(medals[0]);
                if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
                toastTimerRef.current = window.setTimeout(() => setMedalToast(null), 3200);
              }
            },
          });
          if (deltaBosses > 0 || (meta?.campaignClearedDelta ?? 0) > 0) {
            void flushCloudSync(auth.currentUser, updated).catch(() => {});
          }
        },
      }),
    [activeMode, activeSkinCustomization, initialStore, practiceBossId]
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hud, setHud] = useState<ArenaHud>(() => engine.getHud());
  const novaBarBackground = activeSkinFx.nova.rainbow
    ? `linear-gradient(90deg, ${RAINBOW_FLAME_COLORS.join(', ')})`
    : hud.novaCharge >= 100
      ? activeSkinFx.nova.primary
      : activeSkinFx.nova.secondary;
  const [paused, setPaused] = useState(false);
  const [sfxOn, setSfxOn] = useState(initialStore.settings.sfxEnabled);
  const [musicOn, setMusicOn] = useState(initialStore.settings.musicEnabled);
  const [autoFireOn, setAutoFireOn] = useState(initialStore.settings.autoFire);
  const [hapticsOn, setHapticsOn] = useState(initialStore.settings.hapticsEnabled ?? true);
  const [touchDeckSetting, setTouchDeckSetting] = useState<TouchDeckMode>(
    initialStore.settings.touchDeck ?? 'AUTO'
  );
  const [upgrades, setUpgrades] = useState<ArenaUpgrades>({ ...engine.upgrades });
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectCoarseTouchDevice());
  const [perkCursor, setPerkCursor] = useState<number>(0);
  const [pauseCursor, setPauseCursor] = useState<number>(0);
  const [showCodex, setShowCodex] = useState<boolean>(false);
  const gamepadStatus = useGamepadStatus();

  useEffect(() => {
    if (!paused) setShowCodex(false);
  }, [paused]);

  const effectiveTouchDeck: 'GIMBAL' | 'DIRECT' | null =
    touchDeckSetting === 'OFF'
      ? null
      : touchDeckSetting === 'GIMBAL' || touchDeckSetting === 'DIRECT'
        ? touchDeckSetting
        : isTouchDevice && !gamepadStatus.connected
          ? 'GIMBAL'
          : null;

  useEffect(() => {
    const checkTouch = () => {
      if (detectCoarseTouchDevice()) setIsTouchDevice(true);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setIsTouchDevice(true);
      }
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('resize', checkTouch);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const hapticsOnRef = useRef(hapticsOn);
  hapticsOnRef.current = hapticsOn;
  const perkCursorRef = useRef(perkCursor);
  perkCursorRef.current = perkCursor;
  const pauseCursorRef = useRef(pauseCursor);
  pauseCursorRef.current = pauseCursor;
  const onExitToHubRef = useRef(onExitToHub);
  onExitToHubRef.current = onExitToHub;
  const onExitToTitleRef = useRef(onExitToTitle);
  onExitToTitleRef.current = onExitToTitle;

  useEffect(() => {
    soundEngine.setEnabled(sfxOn);
    soundEngine.setMusicEnabled(musicOn);
  }, [musicOn, sfxOn]);

  useEffect(() => {
    return () => {
      engine.flushProgress();
      void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
      soundEngine.stopBgm();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [engine]);

  useEffect(() => {
    if (hud.gameOver || hud.victory) {
      engine.flushProgress();
      void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
    }
  }, [engine, hud.gameOver, hud.victory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        e.preventDefault();
        setSfxOn((prev) => {
          const next = !prev;
          soundEngine.setEnabled(next);
          const cur = loadHubStore();
          saveHubStore({ ...cur, settings: { ...cur.settings, sfxEnabled: next } });
          if (next) soundEngine.playToggle(true);
          return next;
        });
        return;
      }
      if (e.code === 'KeyN') {
        e.preventDefault();
        setMusicOn((prev) => {
          const next = !prev;
          soundEngine.setMusicEnabled(next);
          const cur = loadHubStore();
          saveHubStore({ ...cur, settings: { ...cur.settings, musicEnabled: next } });
          soundEngine.playToggle(next);
          return next;
        });
        return;
      }

      const curHud = engine.getHud();

      // Modal 1: Game Over Keyboard Navigation
      if (engine.gameOver) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          handleRestart();
          return;
        }
        if (e.code === 'KeyR') {
          e.preventDefault();
          if (curHud.rebornsLeft > 0) {
            handleReborn();
          }
          return;
        }
        if (e.code === 'Escape' || e.code === 'KeyH' || e.code === 'KeyX' || e.code === 'Backspace') {
          e.preventDefault();
          soundEngine.playMenuBack();
          engine.flushProgress();
          void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
          onExitToHubRef.current();
          return;
        }
        return;
      }

      // Modal 2: Victory Keyboard Navigation
      if (engine.victory) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          if (DEMO_MODE || engine.demoComplete || activeMode === 'boss-practice') {
            handleRestart();
          } else {
            engine.continueEndlessLoop();
            setHud(engine.getHud());
          }
          return;
        }
        if (e.code === 'Escape' || e.code === 'KeyH' || e.code === 'KeyX' || e.code === 'Backspace') {
          e.preventDefault();
          soundEngine.playMenuBack();
          engine.flushProgress();
          void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
          onExitToHubRef.current();
          return;
        }
        return;
      }

      // Modal 3: Between-Wave Perk Draft Navigation
      if (curHud.perkChoices && curHud.perkChoices.length > 0) {
        const choices = curHud.perkChoices;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          setPerkCursor((c) => (c - 1 + choices.length) % choices.length);
          return;
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          setPerkCursor((c) => (c + 1) % choices.length);
          return;
        }
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          const pick = choices[perkCursorRef.current] ?? choices[0];
          if (pick) {
            engine.choosePerk(pick.id);
            setHud(engine.getHud());
          }
          return;
        }
        if ((e.code === 'Digit1' || e.code === 'Numpad1') && choices[0]) {
          e.preventDefault();
          engine.choosePerk(choices[0].id);
          setHud(engine.getHud());
          return;
        }
        if ((e.code === 'Digit2' || e.code === 'Numpad2') && choices[1]) {
          e.preventDefault();
          engine.choosePerk(choices[1].id);
          setHud(engine.getHud());
          return;
        }
        if ((e.code === 'Digit3' || e.code === 'Numpad3') && choices[2]) {
          e.preventDefault();
          engine.choosePerk(choices[2].id);
          setHud(engine.getHud());
          return;
        }
        return;
      }

      // Modal 4: Systems Pause Menu Keyboard Navigation
      if (engine.paused) {
        if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          engine.paused = false;
          engine.clearKeys();
          setPaused(false);
          soundEngine.playMenuSelect();
          return;
        }
        if (e.code === 'Tab') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          setShowCodex((prev) => !prev);
          return;
        }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          setPauseCursor((c) => (c - 1 + 5) % 5);
          return;
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          soundEngine.playMenuSelect();
          setPauseCursor((c) => (c + 1) % 5);
          return;
        }
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          const idx = pauseCursorRef.current;
          triggerHaptic('ui', hapticsOnRef.current);
          if (idx === 0) {
            if (engine.repairHull(35)) setHud(engine.getHud());
          } else if (idx === 1) {
            if (engine.buyUpgrade('blasterLevel', 110, 3)) {
              setUpgrades({ ...engine.upgrades });
              setHud(engine.getHud());
            }
          } else if (idx === 2) {
            if (engine.buyUpgrade('fireRateLevel', 75, 4)) {
              setUpgrades({ ...engine.upgrades });
              setHud(engine.getHud());
            }
          } else if (idx === 3) {
            if (engine.buyUpgrade('thrusterLevel', 65, 4)) {
              setUpgrades({ ...engine.upgrades });
              setHud(engine.getHud());
            }
          } else if (idx === 4) {
            engine.paused = false;
            engine.clearKeys();
            setPaused(false);
            soundEngine.playMenuSelect();
          }
          return;
        }
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          e.preventDefault();
          handleRepair();
          return;
        }
        if (e.code === 'Digit2' || e.code === 'Numpad2') {
          e.preventDefault();
          handleUpgrade('blasterLevel', 110, 3);
          return;
        }
        if (e.code === 'Digit3' || e.code === 'Numpad3') {
          e.preventDefault();
          handleUpgrade('fireRateLevel', 75, 4);
          return;
        }
        if (e.code === 'Digit4' || e.code === 'Numpad4') {
          e.preventDefault();
          handleUpgrade('thrusterLevel', 65, 4);
          return;
        }
        if (e.code === 'KeyH') {
          e.preventDefault();
          soundEngine.playMenuBack();
          engine.flushProgress();
          void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
          onExitToHubRef.current();
          return;
        }
        if (e.code === 'KeyT') {
          e.preventDefault();
          soundEngine.playMenuBack();
          engine.flushProgress();
          void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
          onExitToTitleRef.current();
          return;
        }
        return;
      }

      // Normal flight combat keys
      if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        if (curHud.bossKillCinematic) return;
        engine.paused = !engine.paused;
        engine.clearKeys();
        setPaused(engine.paused);
        if (engine.paused) soundEngine.playMenuBack();
        else soundEngine.playMenuSelect();
        return;
      }
      if (e.code === 'Space' || e.code.startsWith('Arrow')) {
        e.preventDefault();
      }
      engine.setKey(e.code, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engine.setKey(e.code, false);
    };

    const onBlur = () => engine.clearKeys();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [activeMode, engine]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;
    let lastHudKey = '';
    let cachedCanvas: HTMLCanvasElement | null = null;
    let cachedCtx: CanvasRenderingContext2D | null = null;
    let cachedOuterCanvas: HTMLCanvasElement | null = null;
    let cachedOuterCtx: CanvasRenderingContext2D | null = null;

    const prevPad = {
      dash: false,
      nova: false,
      start: false,
      confirm: false,
      back: false,
      alt: false,
      special: false,
      left: false,
      right: false,
      up: false,
      down: false,
    };

    const loop = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      // 60fps Gamepad / Console Controller Polling
      const pad = pollGamepads();
      if (pad.connected) {
        const upNow = pad.dpadUp || pad.moveY < -0.55;
        const downNow = pad.dpadDown || pad.moveY > 0.55;
        const leftNow = pad.dpadLeft || pad.moveX < -0.55;
        const rightNow = pad.dpadRight || pad.moveX > 0.55;

        const edgeConfirm = pad.confirmDown && !prevPad.confirm;
        const edgeBack = pad.backDown && !prevPad.back;
        const edgeAlt = pad.altDown && !prevPad.alt;
        const edgeSpecial = pad.specialDown && !prevPad.special;
        const edgeStart = pad.startDown && !prevPad.start;
        const edgeDash = pad.dashDown && !prevPad.dash;
        const edgeNova = pad.novaDown && !prevPad.nova;
        const edgeUp = upNow && !prevPad.up;
        const edgeDown = downNow && !prevPad.down;
        const edgeLeft = leftNow && !prevPad.left;
        const edgeRight = rightNow && !prevPad.right;

        const curHud = engine.getHud();

        if (edgeStart && !engine.gameOver && !engine.victory && !curHud.bossKillCinematic) {
          engine.paused = !engine.paused;
          engine.clearKeys();
          setPaused(engine.paused);
          triggerHaptic('ui', hapticsOnRef.current);
          if (engine.paused) soundEngine.playMenuBack();
          else soundEngine.playMenuSelect();
        } else if (engine.paused && !engine.gameOver && !engine.victory) {
          engine.setGamepadMove(0, 0);
          engine.setGamepadFire(false);
          if (edgeUp) {
            soundEngine.playMenuSelect();
            setPauseCursor((c) => (c - 1 + 5) % 5);
          } else if (edgeDown) {
            soundEngine.playMenuSelect();
            setPauseCursor((c) => (c + 1) % 5);
          } else if (edgeBack) {
            engine.paused = false;
            engine.clearKeys();
            setPaused(false);
            soundEngine.playMenuSelect();
          } else if (edgeSpecial) {
            soundEngine.playMenuBack();
            engine.flushProgress();
            void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
            onExitToHubRef.current();
          } else if (edgeConfirm) {
            const idx = pauseCursorRef.current;
            triggerHaptic('ui', hapticsOnRef.current);
            if (idx === 0) {
              if (engine.repairHull(35)) setHud(engine.getHud());
            } else if (idx === 1) {
              if (engine.buyUpgrade('blasterLevel', 110, 3)) {
                setUpgrades({ ...engine.upgrades });
                setHud(engine.getHud());
              }
            } else if (idx === 2) {
              if (engine.buyUpgrade('fireRateLevel', 75, 4)) {
                setUpgrades({ ...engine.upgrades });
                setHud(engine.getHud());
              }
            } else if (idx === 3) {
              if (engine.buyUpgrade('thrusterLevel', 65, 4)) {
                setUpgrades({ ...engine.upgrades });
                setHud(engine.getHud());
              }
            } else if (idx === 4) {
              engine.paused = false;
              engine.clearKeys();
              setPaused(false);
              soundEngine.playMenuSelect();
            }
          }
        } else if (engine.victory) {
          engine.setGamepadMove(0, 0);
          engine.setGamepadFire(false);
          if (edgeConfirm) {
            soundEngine.playMenuSelect();
            if (DEMO_MODE || curHud.demoComplete || curHud.mode === 'boss-practice') {
              engine.reset();
            } else {
              engine.continueEndlessLoop();
            }
            setPaused(false);
            setUpgrades({ ...engine.upgrades });
            setHud(engine.getHud());
          } else if (edgeBack) {
            soundEngine.playMenuBack();
            engine.flushProgress();
            void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
            onExitToHubRef.current();
          }
        } else if (engine.gameOver) {
          engine.setGamepadMove(0, 0);
          engine.setGamepadFire(false);
          if (edgeSpecial && curHud.rebornsLeft > 0) {
            if (engine.reborn()) {
              setPaused(false);
              setHud(engine.getHud());
              triggerHaptic('nova', hapticsOnRef.current);
            }
          } else if (edgeConfirm) {
            soundEngine.playMenuSelect();
            engine.reset();
            setPaused(false);
            setUpgrades({ ...engine.upgrades });
            setHud(engine.getHud());
          } else if (edgeBack) {
            soundEngine.playMenuBack();
            engine.flushProgress();
            void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
            onExitToHubRef.current();
          }
        } else if (curHud.perkChoices) {
          engine.setGamepadMove(0, 0);
          engine.setGamepadFire(false);
          const choices = curHud.perkChoices;
          if (edgeLeft) {
            soundEngine.playMenuSelect();
            setPerkCursor((c) => (c - 1 + choices.length) % choices.length);
          } else if (edgeRight) {
            soundEngine.playMenuSelect();
            setPerkCursor((c) => (c + 1) % choices.length);
          } else if (edgeAlt && choices[0]) {
            engine.choosePerk(choices[0].id);
            setHud(engine.getHud());
          } else if (edgeSpecial && choices[1]) {
            engine.choosePerk(choices[1].id);
            setHud(engine.getHud());
          } else if (edgeBack && choices[2]) {
            engine.choosePerk(choices[2].id);
            setHud(engine.getHud());
          } else if (edgeConfirm) {
            const pick = choices[perkCursorRef.current] ?? choices[0];
            if (pick) {
              engine.choosePerk(pick.id);
              setHud(engine.getHud());
            }
          }
        } else if (curHud.bossIntro) {
          engine.setGamepadMove(0, 0);
          engine.setGamepadFire(false);
          if (edgeConfirm || edgeAlt) {
            engine.dismissBossIntro();
          }
        } else {
          // Active Flight Combat!
          engine.setGamepadMove(pad.moveX, pad.moveY);
          engine.setGamepadFire(pad.fireDown);
          if (edgeDash) engine.triggerDash();
          if (edgeNova) engine.triggerNova();
        }

        prevPad.dash = pad.dashDown;
        prevPad.nova = pad.novaDown;
        prevPad.start = pad.startDown;
        prevPad.confirm = pad.confirmDown;
        prevPad.back = pad.backDown;
        prevPad.alt = pad.altDown;
        prevPad.special = pad.specialDown;
        prevPad.up = upNow;
        prevPad.down = downNow;
        prevPad.left = leftNow;
        prevPad.right = rightNow;
      } else {
        engine.setGamepadMove(0, 0);
        engine.setGamepadFire(false);
      }

      engine.update(dt);
      if (canvasRef.current !== cachedCanvas) {
        cachedCanvas = canvasRef.current;
        cachedCtx = cachedCanvas ? cachedCanvas.getContext('2d') : null;
      }
      if (cachedCtx) engine.render(cachedCtx);

      if (outerCanvasRef.current !== cachedOuterCanvas) {
        cachedOuterCanvas = outerCanvasRef.current;
        cachedOuterCtx = cachedOuterCanvas ? cachedOuterCanvas.getContext('2d') : null;
      }
      if (cachedOuterCtx) engine.renderOuterFourthWallCanvas(cachedOuterCtx);

      hudTick += dt;
      if (hudTick >= 0.08 && !engine.paused) {
        hudTick = 0;
        const nextHud = engine.getHud();
        const hudKey = `${nextHud.score}|${nextHud.credits}|${nextHud.hull}|${nextHud.sector}|${Math.round(nextHud.sectorProgress * 100)}|${Math.round(nextHud.novaCharge)}|${Math.ceil(nextHud.bossHp)}|${nextHud.combo}|${nextHud.gameOver}|${nextHud.victory}|${nextHud.demoComplete}|${nextHud.waveBanner ?? ''}|${nextHud.bossIntro?.id ?? ''}|${nextHud.perkChoices?.length ?? 0}|${nextHud.bossKillCinematic ? 1 : 0}|${nextHud.frenzyTimer > 0 ? Math.ceil(nextHud.frenzyTimer) : 0}|${nextHud.overdriveTimer > 0 ? Math.ceil(nextHud.overdriveTimer) : 0}|${nextHud.blitzTimeLeft ?? ''}|${nextHud.frameStress > 0.35 ? 1 : 0}|${nextHud.sectorHazardBanner ?? ''}`;
        if (hudKey !== lastHudKey) {
          lastHudKey = hudKey;
          setHud(nextHud);
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        engine.clearKeys();
        if (!engine.paused && !engine.gameOver && !engine.victory) {
          engine.paused = true;
          setPaused(true);
        }
      } else if (rafId === 0) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(loop);
    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [engine]);

  const toggleSystems = () => {
    if (engine.gameOver || engine.victory || engine.getHud().bossKillCinematic) return;
    engine.paused = !engine.paused;
    engine.clearKeys();
    setPaused(engine.paused);
    soundEngine.playPauseToggle(engine.paused);
  };

  const handleRepair = () => {
    if (engine.repairHull(35)) {
      setHud(engine.getHud());
    }
  };

  const handleUpgrade = (key: keyof ArenaUpgrades, cost: number, maxLv: number) => {
    if (engine.buyUpgrade(key, cost, maxLv)) {
      setUpgrades({ ...engine.upgrades });
      setHud(engine.getHud());
    }
  };

  const handleRestart = () => {
    soundEngine.playRestart();
    engine.reset();
    setPaused(false);
    setUpgrades({ ...engine.upgrades });
    setHud(engine.getHud());
  };

  const handleReborn = () => {
    if (engine.reborn()) {
      setPaused(false);
      setHud(engine.getHud());
    }
  };

  const toggleAutoFireSetting = () => {
    setAutoFireOn((prev) => {
      const next = !prev;
      engine.setAutoFire(next);
      const cur = loadHubStore();
      saveHubStore({ ...cur, settings: { ...cur.settings, autoFire: next } });
      soundEngine.playToggle(next);
      return next;
    });
  };

  const cycleTouchDeckMode = (next?: TouchDeckMode) => {
    const order: TouchDeckMode[] = ['AUTO', 'GIMBAL', 'DIRECT', 'OFF'];
    setTouchDeckSetting((prev) => {
      const target = next ?? order[(order.indexOf(prev) + 1) % order.length];
      const cur = loadHubStore();
      saveHubStore({ ...cur, settings: { ...cur.settings, touchDeck: target } });
      soundEngine.playTabSwitch();
      return target;
    });
  };

  const toggleHapticsSetting = () => {
    setHapticsOn((prev) => {
      const next = !prev;
      engine.setHapticsEnabled(next);
      const cur = loadHubStore();
      saveHubStore({ ...cur, settings: { ...cur.settings, hapticsEnabled: next } });
      soundEngine.playToggle(next);
      if (next) triggerHaptic('ui', true);
      return next;
    });
  };

  const totalHearts = Math.ceil(hud.maxHull / 2);
  const heartsNumLabel = `${Number((hud.hull / 2).toFixed(1))}/${totalHearts}`;

  return (
    <div className="safe-area-pad relative flex h-[100dvh] w-full flex-col items-center justify-between overflow-hidden bg-[#030409] px-2.5 py-2 select-none sm:px-4 sm:py-3">
      {initialStore.settings.crtScanlines && (
        <div className="crt-scanlines pointer-events-none fixed inset-0 z-40 opacity-25" />
      )}

      {/* Top Viewport HUD Strip — separate on top with no surrounding box so the arena stays dead center */}
      <div
        data-testid="arena-top-hud"
        className="relative z-30 flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-x-2.5 gap-y-1 sm:flex-nowrap"
      >
        {/* Left Telemetry: Mode · Hearts · Nova · Wave Progress */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 sm:flex-nowrap lg:gap-x-3">
          <span
            style={{
              fontFamily: '"DotGothic16", monospace',
              color: activeModeSpec.accentColor,
            }}
            className="whitespace-nowrap text-[10px] tracking-[0.08em] lg:text-[11px] lg:tracking-[0.12em]"
          >
            {activeModeSpec.name} · {activeModeSpec.crMultiplier}
          </span>

          <div className="flex shrink-0 items-center gap-1" aria-label={`Hearts: ${heartsNumLabel}`}>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: totalHearts }).map((_, i) => {
                const units = Math.max(0, Math.min(2, hud.hull - i * 2));
                const state = units >= 2 ? 'full' : units === 1 ? 'half' : 'empty';
                return <CyanHeartIcon key={i} state={state} sizeClass="h-3 w-3.5" />;
              })}
            </div>
            <span
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="whitespace-nowrap text-[10px] text-[#46EBFF] tabular-nums"
            >
              {heartsNumLabel}
            </span>
            <span
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="whitespace-nowrap border border-[#46EBFF]/35 bg-[#070E1A]/90 px-1 text-[9px] tracking-[0.08em] text-[#7CF3FF] md:hidden"
            >
              W{hud.sector}
            </span>
          </div>

          <button
            type="button"
            onClick={() => engine.triggerNova()}
            className="hidden shrink-0 cursor-pointer items-center gap-1.5 sm:flex"
            aria-label="Trigger Soul Nova"
          >
            <PixelBitmapText
              text={hud.novaCharge >= 100 ? 'NOVA[Q]' : 'NOVA'}
              color={hud.novaCharge >= 100 ? novaReadyColor : '#94A3B8'}
              scale={2}
              letterGap={1}
            />
            <div className="h-2.5 w-8 border border-[#2D82A5]/70 bg-[#070A12] p-[1px] lg:w-10">
              <div
                className="h-full transition-all duration-75"
                style={{
                  width: `${Math.min(100, Math.round(hud.novaCharge))}%`,
                  background: novaBarBackground,
                  opacity: hud.novaCharge >= 100 ? 1 : 0.72,
                }}
              />
            </div>
          </button>

          <div
            className="hidden shrink-0 items-center gap-1.5 md:flex"
            aria-label={`Wave ${hud.sector} Progress`}
          >
            <span
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="whitespace-nowrap text-[10px] tracking-[0.1em] text-[#46EBFF]"
            >
              WAVE {hud.sector}
            </span>
            <div className="h-2.5 w-16 border border-[#46EBFF]/70 bg-[#070A12] p-[1px] lg:w-24">
              <div
                className="h-full bg-gradient-to-r from-[#2882AF] to-[#46EBFF] transition-all duration-150"
                style={{ width: `${Math.min(100, Math.round(hud.sectorProgress * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Telemetry: Score · Blitz Timer · Credits · Pause (always right-aligned) */}
        <div
          data-testid="arena-right-hud"
          className="ml-auto flex shrink-0 items-center justify-end gap-x-2.5 whitespace-nowrap lg:gap-x-3.5"
        >
          <div data-testid="arena-score-bar" className="flex shrink-0 items-center gap-2">
            <PixelBitmapText text={`SCORE ${hud.score}`} color="#FFFFFF" scale={2} letterGap={1} />
            {hud.combo > 1 && (
              <PixelBitmapText text={`X${hud.combo}`} color="#FFD741" scale={2} letterGap={1} />
            )}
          </div>

          {hud.blitzTimeLeft !== null && (
            <div className="flex shrink-0 items-center gap-1">
              <PixelBitmapText
                text={`${String(Math.floor(hud.blitzTimeLeft / 60)).padStart(2, '0')}:${String(
                  hud.blitzTimeLeft % 60
                ).padStart(2, '0')}`}
                color={hud.blitzTimeLeft <= 15 ? '#FF4B7D' : '#E9D5FF'}
                scale={2}
                letterGap={1}
              />
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="inline-block h-2 w-2 bg-[#FFD741]" aria-hidden="true" />
            <PixelBitmapText text={`CR:${hud.credits}`} color="#FFD741" scale={2} letterGap={1} />
          </div>

          <button
            type="button"
            onClick={toggleSystems}
            className="flex min-h-[26px] shrink-0 cursor-pointer items-center px-1"
            aria-label="Open Systems"
          >
            <PixelBitmapText
              text={gamepadStatus.connected ? `[${gamepadStatus.glyphs.pause}]` : '[P]'}
              color="#46EBFF"
              scale={2}
              letterGap={1}
            />
          </button>
        </div>
      </div>

      {/* Dead-Center Shooter Bezel (only Boss HP Bar appears inside when boss is active) */}
      <div
        data-testid="arena-center-stage"
        className={`relative z-10 flex flex-1 items-center justify-center ${
          effectiveTouchDeck ? 'pb-[176px] sm:pb-0' : ''
        }`}
      >
        <div
          data-testid="arena-box"
          className={`relative aspect-square shrink-0 border border-white/10 bg-[#06080F] transition-transform duration-75 ${
            effectiveTouchDeck
              ? 'w-[min(94vw,54dvh,560px)] sm:w-[min(56vw,74dvh,640px)] md:w-[min(72vw,76dvh,640px)]'
              : 'w-[min(92vw,78dvh,640px)] sm:w-[min(78vw,78dvh,640px)]'
          } ${
            hud.frameStress > 0.35
              ? 'animate-frame-rattle shadow-[0_0_26px_rgba(244,63,94,0.32)]'
              : ''
          }`}
          style={
            hud.frameStress <= 0.35
              ? {
                  boxShadow:
                    hud.frenzyTimer > 0
                      ? '0 0 26px rgba(245,158,11,0.28)'
                      : `0 0 22px ${(hud.bossLairAccent ?? hud.biomeColor)}2b`,
                }
              : undefined
          }
        >
          {/* 4th-Wall Outer Canvas: renders offscreen boss companions, border effects & outer projectiles 1:1 */}
          <canvas
            ref={outerCanvasRef}
            width={OUTER_CANVAS_SIZE}
            height={OUTER_CANVAS_SIZE}
            className="pixelated pointer-events-none absolute -inset-[30%] z-20 h-[160%] w-[160%]"
          />

          {/* Top Inner Bezel Stack: only Boss HP Bar (when active), Sector Hazard, and Medal Toast */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col">
            {hud.bossMaxHp > 0 && hud.bossHp > 0 && !hud.bossIntro && (
              <div
                data-testid="boss-hp-bar"
                className="flex flex-col items-center gap-1 bg-gradient-to-b from-[#070A12]/90 via-[#070A12]/60 to-transparent px-4 pt-2 pb-1.5 sm:px-6"
              >
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="flex w-full items-center justify-between gap-2 text-[10px] tracking-[0.1em] text-rose-300 sm:text-[11px] sm:tracking-[0.12em]"
                >
                  <span className="min-w-0 truncate">
                    {hud.bossName ?? 'SECTOR DREADNOUGHT'}
                    {hud.bossLairName ? ` · ${hud.bossLairName}` : ''}
                    {hud.bossAbility ? ` · ${hud.bossAbility}` : ''}
                    {hud.bossStaggered
                      ? ' · STAGGERED!'
                      : hud.bossTurretsTotal > 0
                        ? ` · PARTS ${hud.bossTurretsLeft}/${hud.bossTurretsTotal}`
                        : ''}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {Math.ceil(hud.bossHp)}/{Math.ceil(hud.bossMaxHp)}
                  </span>
                </div>
                <div className="h-2 w-full border border-rose-500/80 bg-black/85">
                  <div
                    className={`h-full transition-all duration-100 ${
                      hud.bossStaggered ? 'bg-[#FACC15]' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.round((hud.bossHp / hud.bossMaxHp) * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {/* Sector Hazard / Elite Alert Banner */}
            {hud.sectorHazardBanner && !hud.waveBanner && !paused && !hud.gameOver && !hud.bossIntro && (
              <div className="mt-1.5 flex justify-center px-4">
                <div className="border border-amber-400/75 bg-black/85 px-3.5 py-1 text-center">
                  <span
                    style={{ fontFamily: '"DotGothic16", monospace' }}
                    className="text-xs tracking-[0.16em] text-amber-300"
                  >
                    {hud.sectorHazardBanner}
                  </span>
                </div>
              </div>
            )}

            {/* Achievement Medal Unlocked Toast */}
            {medalToast && !hud.gameOver && (
              <div className="mt-1.5 mr-3.5 self-end border border-[#FFD741] bg-[#0B1220]/95 px-2.5 py-1.5 text-right shadow-lg">
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[9px] tracking-[0.14em] text-[#FFD741]"
                >
                  MEDAL UNLOCKED!
                </div>
                <div
                  style={{ fontFamily: '"Jersey 10", monospace', color: medalToast.color }}
                  className="text-lg leading-tight tracking-[0.1em]"
                >
                  {medalToast.title} (+{medalToast.reward} CR)
                </div>
              </div>
            )}
          </div>

        {/* Active Tribute Ability, Sub-Weapon, Mastery, Biome & Rogue Perks Readout */}
        {!hud.gameOver && !hud.victory && !hud.bossIntro && !hud.perkChoices && !hud.bossKillCinematic && (
          <div
            style={{ fontFamily: '"DotGothic16", monospace' }}
            className="pointer-events-none absolute bottom-3 left-3.5 z-10 flex flex-col gap-0.5 text-[10px] tracking-[0.1em]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span style={{ color: hud.biomeColor }}>
                {hud.biomeName}
              </span>
              {hud.loopCount > 1 && (
                <span className="border border-[#FACC15]/60 bg-black/70 px-1 text-[#FACC15]">
                  LOOP {hud.loopCount}
                </span>
              )}
              {hud.mode === 'daily-seed' && hud.dailySeedDate && (
                <span className="text-[#22D3EE]">SEED {hud.dailySeedDate}</span>
              )}
              <span style={{ color: hud.masteryColor }}>
                [{hud.masteryTitle}]
              </span>
              <span style={{ color: hud.subWeaponColor }}>
                SUB: {hud.subWeaponName}
              </span>
            </div>
            {hud.activeAbilityLabel && (
              <span className="text-[#FACC15]">★ {hud.activeAbilityLabel}</span>
            )}
            {hud.overdriveTimer > 0 && (
              <span className="text-[#38E8FF]">OVERDRIVE {Math.ceil(hud.overdriveTimer)}S</span>
            )}
            {hud.frenzyTimer > 0 && (
              <span className="text-[#FACC15]">
                FRENZY {Math.ceil(hud.frenzyTimer)}S · 3X CR · NO HEAL
              </span>
            )}
            {hud.activePerks.length > 0 && (
              <div className="mt-0.5 flex flex-wrap gap-1.5">
                {hud.activePerks.map((perk) => (
                  <span
                    key={perk.id}
                    style={{ color: perk.color, borderColor: `${perk.color}66` }}
                    className="border bg-black/75 px-1.5 py-0.5 text-[9px]"
                  >
                    {perk.tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Incoming Wave Banner */}
        {hud.waveBanner && !paused && !hud.gameOver && !hud.victory && !hud.bossIntro && !hud.bossKillCinematic && (
          <div className="pointer-events-none absolute inset-x-0 top-1/3 z-10 flex justify-center px-4">
            <div className="border border-[#38E8FF]/60 bg-black/85 px-5 py-2 text-center">
              <span
                style={{ fontFamily: '"Jersey 10", monospace' }}
                className="text-2xl tracking-[0.16em] text-[#FACC15] sm:text-3xl"
              >
                {hud.waveBanner}
              </span>
            </div>
          </div>
        )}

        {/* Cinematic Boss Execution Letterbox & Detonation Banner */}
        {hud.bossKillCinematic && !paused && !hud.gameOver && !hud.victory && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
            <div
              className="flex h-10 w-full items-center justify-between border-b bg-black/90 px-4"
              style={{ borderColor: hud.bossKillCinematic.accentColor }}
            >
              <span
                style={{
                  fontFamily: '"DotGothic16", monospace',
                  color: hud.bossKillCinematic.accentColor,
                }}
                className="text-[10px] tracking-[0.2em]"
              >
                TARGET ANNIHILATED // {hud.bossKillCinematic.bossTitle}
              </span>
              <span
                style={{ fontFamily: '"Jersey 10", monospace' }}
                className="text-lg tracking-[0.16em] text-[#FFF578]"
              >
                {hud.bossKillCinematic.progress >= hud.bossKillCinematic.explosionRatio
                  ? hud.bossKillCinematic.deathTitle
                  : 'HULL BREACH CRITICAL'}
              </span>
            </div>
            <div
              className="flex h-9 w-full items-center justify-center border-t bg-black/90 px-4"
              style={{ borderColor: `${hud.bossKillCinematic.accentColor}88` }}
            >
              <span
                style={{ fontFamily: '"Jersey 10", monospace' }}
                className="text-xl tracking-[0.2em] text-white"
              >
                {hud.bossKillCinematic.bossName} OBLITERATED
              </span>
            </div>
          </div>
        )}

        {/* Styled Boss Introduction Screen */}
        {hud.bossIntro && !paused && !hud.gameOver && (
          <div
            onClick={() => engine.dismissBossIntro()}
            role="button"
            tabIndex={0}
            aria-label={`Boss Introduction: ${hud.bossIntro.name}`}
            className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center overflow-y-auto bg-black/92 px-4 py-4 text-center sm:px-6 sm:py-6"
          >
            {/* Top Hazard Bar */}
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="w-full border-y border-rose-500/80 bg-rose-950/40 py-1 text-xs tracking-[0.24em] text-rose-300"
            >
              WARNING // BOSS #{String(hud.bossIntro.index).padStart(2, '0')} APPROACHING
            </div>

            {/* Live Pixel Render of Boss */}
            <div className="my-4 flex items-center justify-center">
              <BossPixelSprite boss={hud.bossIntro} />
            </div>

            {/* Boss Title & Name */}
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="text-xs tracking-[0.18em] text-slate-400"
            >
              {hud.bossIntro.title}
            </div>
            <h2
              style={{
                fontFamily: '"Jersey 10", monospace',
                color: hud.bossIntro.threatColor,
                textShadow: `0 3px 0 #090D16, 0 0 22px ${hud.bossIntro.threatColor}66`,
              }}
              className="mt-1 text-4xl tracking-[0.14em] sm:text-5xl"
            >
              {hud.bossIntro.name}
            </h2>

            {/* Special Ability & Unique Lair Block */}
            <div
              className="mt-4 w-full max-w-md border bg-[#060913] px-4 py-3"
              style={{ borderColor: hud.bossIntro.accentColor }}
            >
              <div
                style={{
                  fontFamily: '"DotGothic16", monospace',
                  color: hud.bossIntro.lairAccent,
                }}
                className="mb-1 text-[10px] tracking-[0.18em]"
              >
                LAIR // {hud.bossIntro.lairName}
              </div>
              <div
                style={{
                  fontFamily: '"Jersey 10", monospace',
                  color: hud.bossIntro.accentColor,
                }}
                className="text-xl tracking-[0.14em]"
              >
                ABILITY: {hud.bossIntro.abilityName}
              </div>
              <p
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="mt-1 text-xs leading-relaxed tracking-[0.06em] text-slate-200"
              >
                {hud.bossIntro.abilityDesc}
              </p>
              <div
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="mt-2.5 border-t border-white/15 pt-2 text-[10px] tracking-[0.12em] text-slate-300"
              >
                OUTER ESCORT ({hud.bossIntro.minionRole.toUpperCase()}): {hud.bossIntro.companionName} · FX: {hud.bossIntro.fourthWallEffectName}
              </div>
            </div>

            {/* Bottom Prompt */}
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="mt-5 w-full border-t border-white/15 pt-3 text-[11px] tracking-[0.18em] text-[#FACC15]"
            >
              {gamepadStatus.connected
                ? `[${gamepadStatus.glyphs.confirm}] ENGAGE BOSS`
                : isTouchDevice
                  ? '[TAP OR SPACE] ENGAGE BOSS'
                  : '[SPACE OR CLICK] ENGAGE BOSS'}
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={ARENA_WIDTH}
          height={ARENA_HEIGHT}
          onMouseDown={(e) => {
            if (hud.bossIntro) {
              engine.dismissBossIntro();
              return;
            }
            if (e.button === 0) engine.setMouseFire(true);
            else if (e.button === 2) engine.triggerDash();
          }}
          onMouseUp={() => engine.setMouseFire(false)}
          onMouseLeave={() => engine.setMouseFire(false)}
          onContextMenu={(e) => e.preventDefault()}
          onTouchStart={(e) => {
            if (hud.bossIntro) {
              e.preventDefault();
              engine.dismissBossIntro();
              return;
            }
            if (!effectiveTouchDeck) {
              e.preventDefault();
              engine.setTouchFire(true);
            }
          }}
          onTouchEnd={() => {
            if (!effectiveTouchDeck) {
              engine.setTouchFire(false);
            }
          }}
          className="pixelated block h-full w-full cursor-crosshair"
        />

        {/* Bottom recessed cyan wave progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1.5 border-t border-[#2D82A5]/45 bg-[#070A12]">
          <div
            className="h-full bg-[#46EBFF] transition-all duration-150"
            style={{ width: `${Math.round(hud.sectorProgress * 100)}%` }}
          />
        </div>

        {/* Between-Wave Rogue Perk Draft Modal */}
        {hud.perkChoices && !paused && !hud.gameOver && !hud.victory && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-start overflow-y-auto bg-black/92 px-4 py-4 text-center sm:justify-center sm:px-5 sm:py-6">
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="text-xs tracking-[0.22em] text-[#FACC15]"
            >
              {hud.sector % 3 === 0 || activeMode === 'boss-rush'
                ? 'BOSS DEFEATED // SELECT SHIP MODIFIER'
                : `WAVE ${String(hud.sector).padStart(2, '0')} CLEAR // PROGRESSIVE ABILITY DRAFT`}
            </div>
            <h3
              style={{ fontFamily: '"Jersey 10", monospace' }}
              className="mt-1 text-3xl tracking-[0.14em] text-[#38E8FF]"
            >
              CHOOSE 1 ABILITY
            </h3>
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="mt-0.5 text-[10px] tracking-[0.16em] text-slate-400"
            >
              ABILITY POOL: {hud.unlockedAbilitiesCount}/{hud.totalAbilitiesCount} UNLOCKED
            </div>

            <div className="mt-4 grid w-full max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-3">
              {hud.perkChoices.map((perk, idx) => {
                const padFocused = gamepadStatus.connected && perkCursor === idx;
                const isNewUnlock = perk.unlockWave === hud.sector + 1;
                return (
                  <button
                    key={perk.id}
                    type="button"
                    onClick={() => {
                      engine.choosePerk(perk.id);
                      setHud(engine.getHud());
                    }}
                    style={{
                      borderColor: perk.color,
                      boxShadow: padFocused ? `0 0 18px ${perk.color}55` : undefined,
                    }}
                    className={`flex cursor-pointer flex-col justify-between border bg-[#050814] p-3 text-left transition-colors hover:bg-white/10 ${
                      padFocused ? 'ring-2 ring-white/80' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>[{idx + 1}]</span>
                        <span style={{ color: perk.color }}>{perk.tag}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[9px] font-mono tracking-[0.08em]">
                        <span className="text-slate-400">
                          W{perk.unlockWave} · {perk.category}
                        </span>
                        {isNewUnlock && (
                          <span className="border border-[#FACC15]/70 bg-[#FACC15]/15 px-1 text-[#FACC15]">
                            NEW UNLOCK!
                          </span>
                        )}
                      </div>
                      <div
                        style={{ fontFamily: '"Jersey 10", monospace', color: perk.color }}
                        className="mt-1 text-xl tracking-[0.1em]"
                      >
                        {perk.name}
                      </div>
                      <p
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="mt-1.5 text-[11px] leading-snug text-slate-200"
                      >
                        {perk.desc}
                      </p>
                    </div>
                    <div
                      style={{ fontFamily: '"DotGothic16", monospace', color: perk.color }}
                      className="mt-3 border-t border-white/10 pt-1.5 text-[10px] tracking-[0.12em]"
                    >
                      {padFocused
                        ? `PRESS [${gamepadStatus.glyphs.confirm}]`
                        : `SELECT [${idx + 1}]`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Systems Shop & Ability Codex Modal */}
        {paused && !hud.gameOver && !hud.victory && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-3 sm:p-4">
            <div
              className={`max-h-full w-full overflow-y-auto border border-[#22D3EE] bg-[#040711] p-3.5 font-mono text-xs text-slate-200 sm:p-5 ${
                showCodex ? 'max-w-md' : 'max-w-sm'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuSelect();
                      setShowCodex(false);
                    }}
                    className={`cursor-pointer border px-2 py-1 text-[11px] font-bold transition-colors ${
                      !showCodex
                        ? 'border-[#38E8FF] bg-[#38E8FF]/15 text-[#38E8FF]'
                        : 'border-slate-800 bg-black text-slate-400 hover:text-white'
                    }`}
                  >
                    SYSTEMS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuSelect();
                      setShowCodex(true);
                    }}
                    className={`cursor-pointer border px-2 py-1 text-[11px] font-bold transition-colors ${
                      showCodex
                        ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                        : 'border-slate-800 bg-black text-slate-400 hover:text-white'
                    }`}
                  >
                    CODEX ({hud.unlockedAbilitiesCount}/{hud.totalAbilitiesCount})
                  </button>
                </div>
                <span className="text-[#FACC15] tabular-nums">CR:{hud.credits}</span>
              </div>

              {!showCodex ? (
                <>
                  <div className="mt-3 space-y-2">
                    <button
                      type="button"
                      disabled={
                        activeMode === 'glass-cannon' ||
                        hud.frenzyTimer > 0 ||
                        hud.credits < 35 ||
                        hud.hull >= hud.maxHull
                      }
                      onClick={handleRepair}
                      className={`flex w-full cursor-pointer items-center justify-between border bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45 ${
                        gamepadStatus.connected && pauseCursor === 0
                          ? 'border-[#38E8FF] bg-[#0E2236]'
                          : 'border-slate-800'
                      }`}
                    >
                      <span>RESTORE HEARTS (+2)</span>
                      <span className="text-[#FACC15]">
                        {activeMode === 'glass-cannon'
                          ? '1-HP LOCK'
                          : hud.frenzyTimer > 0
                            ? 'NO HEAL'
                            : '35 CR'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={hud.credits < 110 || upgrades.blasterLevel >= 3}
                      onClick={() => handleUpgrade('blasterLevel', 110, 3)}
                      className={`flex w-full cursor-pointer items-center justify-between border bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45 ${
                        gamepadStatus.connected && pauseCursor === 1
                          ? 'border-[#38E8FF] bg-[#0E2236]'
                          : 'border-slate-800'
                      }`}
                    >
                      <span>BLASTER SPREAD (LV {upgrades.blasterLevel}/3)</span>
                      <span className="text-[#FACC15]">
                        {upgrades.blasterLevel >= 3 ? 'MAX' : '110 CR'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={hud.credits < 75 || upgrades.fireRateLevel >= 4}
                      onClick={() => handleUpgrade('fireRateLevel', 75, 4)}
                      className={`flex w-full cursor-pointer items-center justify-between border bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45 ${
                        gamepadStatus.connected && pauseCursor === 2
                          ? 'border-[#38E8FF] bg-[#0E2236]'
                          : 'border-slate-800'
                      }`}
                    >
                      <span>FIRE RATE (LV {upgrades.fireRateLevel}/4)</span>
                      <span className="text-[#FACC15]">
                        {upgrades.fireRateLevel >= 4 ? 'MAX' : '75 CR'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={hud.credits < 65 || upgrades.thrusterLevel >= 4}
                      onClick={() => handleUpgrade('thrusterLevel', 65, 4)}
                      className={`flex w-full cursor-pointer items-center justify-between border bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45 ${
                        gamepadStatus.connected && pauseCursor === 3
                          ? 'border-[#38E8FF] bg-[#0E2236]'
                          : 'border-slate-800'
                      }`}
                    >
                      <span>THRUSTERS & DASH (LV {upgrades.thrusterLevel}/4)</span>
                      <span className="text-[#FACC15]">
                        {upgrades.thrusterLevel >= 4 ? 'MAX' : '65 CR'}
                      </span>
                    </button>
                  </div>

                  {/* Quick Pad & Flight Deck Controls */}
                  <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-800 pt-2.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => cycleTouchDeckMode()}
                      className="cursor-pointer border border-slate-700 bg-black px-2 py-1.5 text-center text-[#38E8FF] hover:border-[#38E8FF]"
                    >
                      DECK: {touchDeckSetting}
                    </button>
                    <button
                      type="button"
                      onClick={toggleAutoFireSetting}
                      className="cursor-pointer border border-slate-700 bg-black px-2 py-1.5 text-center text-[#FACC15] hover:border-[#FACC15]"
                    >
                      AUTO: {autoFireOn ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={toggleHapticsSetting}
                      className="cursor-pointer border border-slate-700 bg-black px-2 py-1.5 text-center text-[#86EFAC] hover:border-[#86EFAC]"
                    >
                      RUMBLE: {hapticsOn ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between text-[10px] text-slate-400">
                    <span>EQUIPPED: {hud.activePerks.length}</span>
                    <span>CURRENT WAVE: {String(hud.sector).padStart(2, '0')}</span>
                  </div>
                  <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                    {ROGUE_PERKS.map((perk) => {
                      const isEquipped = hud.activePerks.some((p) => p.id === perk.id);
                      const isUnlocked = perk.unlockWave <= hud.sector;
                      return (
                        <div
                          key={perk.id}
                          style={{
                            borderColor: isEquipped
                              ? perk.color
                              : isUnlocked
                                ? `${perk.color}55`
                                : '#1E293B',
                          }}
                          className={`border bg-black/80 px-2.5 py-2 ${
                            isUnlocked ? 'opacity-100' : 'opacity-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="font-bold tracking-[0.06em]"
                                style={{ color: isUnlocked ? perk.color : '#64748B' }}
                              >
                                {perk.name}
                              </span>
                              <span className="text-[9px] text-slate-500">
                                {perk.category}
                              </span>
                            </div>
                            <span
                              className={`border px-1 text-[9px] ${
                                isEquipped
                                  ? 'border-[#4ADE80] bg-[#4ADE80]/15 text-[#4ADE80]'
                                  : isUnlocked
                                    ? 'border-[#38E8FF]/50 text-[#38E8FF]'
                                    : 'border-slate-700 text-slate-400'
                              }`}
                            >
                              {isEquipped
                                ? 'ACTIVE'
                                : isUnlocked
                                  ? `W${perk.unlockWave} UNLOCKED`
                                  : `LOCKED · W${String(perk.unlockWave).padStart(2, '0')}`}
                            </span>
                          </div>
                          <p className="mt-1 text-[10px] leading-snug text-slate-300">
                            {perk.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-3.5 flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuBack();
                      engine.flushProgress();
                      void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
                      onExitToHub();
                    }}
                    className="cursor-pointer border border-slate-700 px-3 py-1.5 text-slate-300 hover:border-[#38E8FF] hover:text-white"
                  >
                    {gamepadStatus.connected ? `HUB [${gamepadStatus.glyphs.special}]` : 'HUB'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuBack();
                      engine.flushProgress();
                      void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
                      onExitToTitle();
                    }}
                    className="cursor-pointer border border-slate-800 px-2.5 py-1.5 text-slate-400 hover:border-white hover:text-white"
                  >
                    TITLE
                  </button>
                </div>
                <button
                  type="button"
                  onClick={toggleSystems}
                  className={`cursor-pointer border px-4 py-1.5 font-bold text-[#38E8FF] hover:bg-[#38E8FF]/30 ${
                    gamepadStatus.connected && pauseCursor === 4
                      ? 'border-white bg-[#38E8FF]/30'
                      : 'border-[#38E8FF] bg-[#38E8FF]/15'
                  }`}
                >
                  RESUME {gamepadStatus.connected ? `[${gamepadStatus.glyphs.back}]` : '[P]'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Finale / Boss Practice / Demo Complete Victory Modal */}
        {hud.victory && !hud.gameOver && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/92 p-3 sm:p-5">
            {DEMO_MODE || hud.demoComplete ? (
              <div className="max-h-full w-full max-w-md overflow-y-auto border-2 border-[#FFD741] bg-[#050814] p-5 text-center font-mono text-xs shadow-[0_0_32px_rgba(250,204,21,0.34)] sm:p-6">
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.26em] text-[#38E8FF]"
                >
                  [DEMO BUILD] // SECTOR 1 BOSS DEFEATED
                </div>
                <h2
                  style={{ fontFamily: '"Jersey 10", monospace' }}
                  className="mt-2 text-3xl leading-[0.98] tracking-[0.1em] text-[#FFD741] sm:text-4xl"
                >
                  SECTOR CLEARED — DEMO COMPLETE
                </h2>
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="mt-2 text-[11px] tracking-[0.06em] text-slate-300"
                >
                  {hud.bossName ? `${hud.bossName} NEUTRALIZED` : 'SECTOR 1 GUARDIAN DESTROYED'}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 border border-[#FFD741]/35 bg-black/75 p-3 text-[11px]">
                  <div className="flex flex-col">
                    <span className="text-[9px] tracking-[0.12em] text-slate-400">FINAL SCORE</span>
                    <span className="mt-0.5 text-lg font-bold text-white tabular-nums">
                      {hud.score.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] tracking-[0.12em] text-slate-400">SHIP / CREDITS</span>
                    <span className="mt-0.5 text-lg font-bold text-[#FFD741] tabular-nums">
                      {hud.credits} CR
                    </span>
                  </div>
                </div>

                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="mt-3 border border-[#38E8FF]/30 bg-[#071525] px-3 py-2 text-[10px] tracking-[0.06em] text-[#8CEBFF]"
                >
                  MORE SHIPS, MODES &amp; SECTORS IN THE FULL VERSION
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuSelect();
                      handleRestart();
                    }}
                    className="w-full cursor-pointer whitespace-nowrap border-2 border-[#FFD741] bg-[#FFD741]/20 px-4 py-2.5 text-sm font-bold tracking-[0.14em] text-[#FFD741] hover:bg-[#FFD741]/35"
                  >
                    PLAY AGAIN
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuBack();
                      engine.flushProgress();
                      void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
                      onExitToHub();
                    }}
                    className="w-full cursor-pointer whitespace-nowrap border border-slate-700 bg-black px-4 py-2 text-slate-300 hover:border-[#38E8FF] hover:text-white"
                  >
                    RETURN TO HUB
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-h-full w-full max-w-sm overflow-y-auto border-2 border-[#FFD741] bg-[#050814] p-4 text-center font-mono text-xs shadow-[0_0_28px_rgba(250,204,21,0.28)] sm:p-5">
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="text-[10px] tracking-[0.22em] text-[#38E8FF]"
                >
                  {activeMode === 'boss-practice'
                    ? 'SIMULATION COMPLETE // ARCHIVE CLEAR'
                    : `SECTOR 60 LIBERATED // LOOP ${hud.loopCount} CLEAR`}
                </div>
                <h2
                  style={{ fontFamily: '"Jersey 10", monospace' }}
                  className="mt-1.5 text-3xl tracking-[0.14em] text-[#FFD741] sm:text-4xl"
                >
                  {activeMode === 'boss-practice' ? 'TARGET NEUTRALIZED' : 'VICTORY ACHIEVED'}
                </h2>
                <div
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="mt-1 text-[11px] text-slate-300"
                >
                  {activeMode === 'boss-practice'
                    ? `${hud.bossName ?? 'SECTOR BOSS'} DEFEATED`
                    : 'OMEGA-CLASS DREADNOUGHT DESTROYED'}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 border border-white/10 bg-black/60 p-3 text-[11px]">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-400">FINAL SCORE</span>
                    <span className="text-sm font-bold text-white tabular-nums">
                      {hud.score.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-400">
                      {activeMode === 'boss-practice' ? 'CREDITS' : 'WAVE REACHED'}
                    </span>
                    <span className="text-sm font-bold text-[#FFD741] tabular-nums">
                      {activeMode === 'boss-practice'
                        ? `${hud.credits} CR`
                        : `W${String(hud.sector).padStart(2, '0')} · LOOP ${hud.loopCount}`}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuSelect();
                      if (activeMode === 'boss-practice') {
                        handleRestart();
                      } else {
                        engine.continueEndlessLoop();
                        setHud(engine.getHud());
                      }
                    }}
                    className="w-full cursor-pointer whitespace-nowrap border border-[#FFD741] bg-[#FFD741]/15 px-4 py-2.5 font-bold tracking-[0.1em] text-[#FFD741] hover:bg-[#FFD741]/30"
                  >
                    {activeMode === 'boss-practice'
                      ? 'PRACTICE REMATCH'
                      : `ENTER LOOP ${hud.loopCount + 1} // ENDLESS+`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuBack();
                      engine.flushProgress();
                      void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
                      onExitToHub();
                    }}
                    className="w-full cursor-pointer whitespace-nowrap border border-slate-700 bg-black px-4 py-2 text-slate-300 hover:border-[#38E8FF] hover:text-white"
                  >
                    RETURN TO HUB
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Game Over & Reborn */}
        {hud.gameOver && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 p-3 sm:p-5">
            <div
              className={`max-h-full w-full max-w-xs overflow-y-auto border bg-[#050711] p-4 text-center font-mono text-xs sm:p-5 ${
                hud.blitzEnded ? 'border-[#C084FC]' : 'border-rose-500'
              }`}
            >
              <div className="flex justify-center">
                <CyanHeartIcon state={hud.blitzEnded ? 'full' : 'empty'} sizeClass="h-6 w-7" />
              </div>
              <div
                className={`mt-2 text-base font-bold ${
                  hud.blitzEnded ? 'text-[#C084FC]' : 'text-rose-400'
                }`}
              >
                {hud.blitzEnded ? 'BLITZ COMPLETE!' : 'SOUL SHATTERED'}
              </div>
              <div className="mt-1 text-[10px] tracking-[0.1em]" style={{ color: activeModeSpec.accentColor }}>
                {activeModeSpec.name} ({activeModeSpec.crMultiplier})
              </div>
              <div className="mt-2 text-slate-300 tabular-nums">SCORE: {hud.score}</div>
              <div className="mt-1 text-slate-400 tabular-nums">
                WAVE REACHED: {String(hud.sector).padStart(2, '0')}
              </div>

              {hud.rebornsLeft > 0 && (
                <button
                  type="button"
                  onClick={handleReborn}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border border-[#38E8FF] bg-[#38E8FF]/20 px-4 py-2 font-bold text-[#38E8FF] hover:bg-[#38E8FF]/35"
                >
                  <CyanHeartIcon state="full" sizeClass="h-3.5 w-4" />
                  <span>
                    REBORN {gamepadStatus.connected ? `[${gamepadStatus.glyphs.special}]` : '[R]'} (
                    {hud.rebornsLeft}/{hud.rebornsMax})
                  </span>
                </button>
              )}

              <div className="mt-3 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMenuBack();
                    engine.flushProgress();
                    void flushCloudSync(auth.currentUser, loadHubStore()).catch(() => {});
                    onExitToHub();
                  }}
                  className="cursor-pointer border border-slate-700 px-3 py-1.5 text-slate-300 hover:border-[#38E8FF] hover:text-white"
                >
                  MAIN HUB {gamepadStatus.connected ? `[${gamepadStatus.glyphs.back}]` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMenuSelect();
                    handleRestart();
                  }}
                  className="cursor-pointer border border-slate-600 bg-white/5 px-4 py-1.5 font-bold text-white hover:border-[#38E8FF]"
                >
                  RETRY {gamepadStatus.connected ? `[${gamepadStatus.glyphs.confirm}]` : ''}
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Futuristic Holographic Flight Deck for Mobile & Tablet/Pad */}
      {effectiveTouchDeck && !paused && !hud.gameOver && !hud.victory && !hud.bossIntro && !hud.perkChoices && !hud.bossKillCinematic && (
        <FuturisticFlightDeck
          mode={effectiveTouchDeck}
          onModeChange={(nextMode) => cycleTouchDeckMode(nextMode)}
          dashCharge={hud.dashCharge}
          novaCharge={hud.novaCharge}
          dashColor={activeSkinFx.dash.primary}
          dashSecondary={activeSkinFx.dash.secondary}
          novaColor={novaReadyColor}
          autoFire={autoFireOn}
          onToggleAutoFire={toggleAutoFireSetting}
          hapticsEnabled={hapticsOn}
          onMoveVector={(nx, ny) => engine.setTouchMove(nx, ny)}
          onDirectDelta={(dx, dy) => engine.setDirectTouchDelta(dx, dy)}
          onFireChange={(down) => engine.setTouchFire(down)}
          onDash={() => engine.triggerDash()}
          onNova={() => engine.triggerNova()}
          parryReady={hud.parryCharge >= 50}
        />
      )}

      {/* Bottom Controls Legend (Adapts to Console Gamepad vs Touch Deck vs Keyboard) */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 py-1 sm:gap-7">
        {gamepadStatus.connected ? (
          <>
            <PixelBitmapText
              text={`[${gamepadStatus.glyphs.family}] PAD LINKED`}
              color="#4ADE80"
              scale={1.8}
              letterGap={1}
            />
            <PixelBitmapText
              text="[LS/DPAD] THRUST"
              color="#BAE6FD"
              scale={1.9}
              letterGap={1}
              className="animate-control-glow"
            />
            <PixelBitmapText
              text={`[${gamepadStatus.glyphs.fire}] FIRE`}
              color="#BAE6FD"
              scale={1.9}
              letterGap={1}
              className="animate-control-glow"
            />
            <PixelBitmapText
              text={`[${gamepadStatus.glyphs.dash}] DASH`}
              color="#BAE6FD"
              scale={1.9}
              letterGap={1}
              className="animate-control-glow"
            />
            <PixelBitmapText
              text={`[${gamepadStatus.glyphs.nova}] NOVA`}
              color={hud.novaCharge >= 100 ? novaReadyColor : '#BAE6FD'}
              scale={1.9}
              letterGap={1}
              className="animate-control-glow"
            />
            <button type="button" onClick={toggleSystems} className="cursor-pointer">
              <PixelBitmapText
                text={`[${gamepadStatus.glyphs.pause}] SYSTEMS`}
                color="#BAE6FD"
                scale={1.9}
                letterGap={1}
                className="animate-control-glow"
              />
            </button>
          </>
        ) : effectiveTouchDeck ? (
          <div className="h-4 sm:h-5" aria-hidden="true" />
        ) : (
          <>
            <PixelBitmapText
              text="[WASD] STRAFE"
              color="#BAE6FD"
              scale={2}
              letterGap={1}
              className="animate-control-glow"
            />
            <PixelBitmapText
              text="[SPACE] FIRE"
              color="#BAE6FD"
              scale={2}
              letterGap={1}
              className="animate-control-glow"
            />
            <PixelBitmapText
              text="[SHIFT] DASH"
              color="#BAE6FD"
              scale={2}
              letterGap={1}
              className="animate-control-glow"
            />
            <PixelBitmapText
              text="[Q] NOVA"
              color={hud.novaCharge >= 100 ? novaReadyColor : '#BAE6FD'}
              scale={2}
              letterGap={1}
              className="animate-control-glow"
            />
            <button type="button" onClick={toggleSystems} className="cursor-pointer">
              <PixelBitmapText
                text="[P] SYSTEMS"
                color="#BAE6FD"
                scale={2}
                letterGap={1}
                className="animate-control-glow"
              />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
