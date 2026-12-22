import { useEffect, useRef, useState } from 'react';

export type GamepadFamily = 'XBOX' | 'PLAYSTATION' | 'NINTENDO' | 'GENERIC';

export interface GamepadGlyphs {
  family: GamepadFamily;
  confirm: string;
  back: string;
  alt: string;
  special: string;
  fire: string;
  dash: string;
  nova: string;
  pause: string;
  prevTab: string;
  nextTab: string;
}

export interface GamepadSnapshot {
  connected: boolean;
  id: string;
  family: GamepadFamily;
  moveX: number;
  moveY: number;
  dpadUp: boolean;
  dpadDown: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
  confirmDown: boolean; // A / Cross
  backDown: boolean; // B / Circle
  altDown: boolean; // X / Square
  specialDown: boolean; // Y / Triangle
  lbDown: boolean;
  rbDown: boolean;
  ltDown: boolean;
  rtDown: boolean;
  startDown: boolean;
  selectDown: boolean;
  fireDown: boolean;
  dashDown: boolean;
  novaDown: boolean;
}

export type GamepadMenuAction =
  | 'UP'
  | 'DOWN'
  | 'LEFT'
  | 'RIGHT'
  | 'CONFIRM'
  | 'BACK'
  | 'ALT'
  | 'SPECIAL'
  | 'LB'
  | 'RB'
  | 'START';

export function detectGamepadFamily(id: string): GamepadFamily {
  const lower = id.toLowerCase();
  if (
    lower.includes('dualsense') ||
    lower.includes('dualshock') ||
    lower.includes('playstation') ||
    lower.includes('sony') ||
    lower.includes('054c')
  ) {
    return 'PLAYSTATION';
  }
  if (
    lower.includes('nintendo') ||
    lower.includes('switch') ||
    lower.includes('joy-con') ||
    lower.includes('pro controller') ||
    lower.includes('057e')
  ) {
    return 'NINTENDO';
  }
  if (
    lower.includes('xbox') ||
    lower.includes('xinput') ||
    lower.includes('microsoft') ||
    lower.includes('045e') ||
    lower.includes('backbone') ||
    lower.includes('kishi')
  ) {
    return 'XBOX';
  }
  return 'GENERIC';
}

export function getGamepadGlyphs(family: GamepadFamily): GamepadGlyphs {
  if (family === 'PLAYSTATION') {
    return {
      family,
      confirm: '✕',
      back: '○',
      alt: '□',
      special: '△',
      fire: 'R2/✕',
      dash: 'L2/○',
      nova: '△/R1',
      pause: 'OPT',
      prevTab: 'L1',
      nextTab: 'R1',
    };
  }
  if (family === 'NINTENDO') {
    return {
      family,
      confirm: 'B',
      back: 'A',
      alt: 'Y',
      special: 'X',
      fire: 'ZR/B',
      dash: 'ZL/A',
      nova: 'X/R',
      pause: '+',
      prevTab: 'L',
      nextTab: 'R',
    };
  }
  return {
    family,
    confirm: 'A',
    back: 'B',
    alt: 'X',
    special: 'Y',
    fire: 'RT/A',
    dash: 'LT/B',
    nova: 'Y/RB',
    pause: 'MENU',
    prevTab: 'LB',
    nextTab: 'RB',
  };
}

const DEADZONE = 0.19;

function applyRadialDeadzone(rawX: number, rawY: number): { x: number; y: number } {
  const mag = Math.hypot(rawX, rawY);
  if (mag < DEADZONE) return { x: 0, y: 0 };
  const norm = Math.min(1, (mag - DEADZONE) / (1 - DEADZONE));
  return {
    x: (rawX / mag) * norm,
    y: (rawY / mag) * norm,
  };
}

function getActiveGamepads(): Gamepad[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  try {
    const raw = navigator.getGamepads();
    const list: Gamepad[] = [];
    for (let i = 0; i < raw.length; i++) {
      const pad = raw[i];
      if (pad && pad.connected) list.push(pad);
    }
    return list;
  } catch {
    return [];
  }
}

function isBtn(pad: Gamepad, idx: number, threshold = 0.35): boolean {
  const b = pad.buttons[idx];
  if (!b) return false;
  return b.pressed || b.value >= threshold;
}

export function pollGamepads(): GamepadSnapshot {
  const pads = getActiveGamepads();
  if (pads.length === 0) {
    return {
      connected: false,
      id: '',
      family: 'GENERIC',
      moveX: 0,
      moveY: 0,
      dpadUp: false,
      dpadDown: false,
      dpadLeft: false,
      dpadRight: false,
      confirmDown: false,
      backDown: false,
      altDown: false,
      specialDown: false,
      lbDown: false,
      rbDown: false,
      ltDown: false,
      rtDown: false,
      startDown: false,
      selectDown: false,
      fireDown: false,
      dashDown: false,
      novaDown: false,
    };
  }

  // Prefer the pad with active input, else the first connected pad
  let primary = pads[0];
  for (const p of pads) {
    const hasActivity =
      p.buttons.some((b) => b.pressed || b.value > 0.35) ||
      p.axes.some((a) => Math.abs(a) > 0.25);
    if (hasActivity) {
      primary = p;
      break;
    }
  }

  const stick = applyRadialDeadzone(primary.axes[0] ?? 0, primary.axes[1] ?? 0);
  const dpadUp = isBtn(primary, 12);
  const dpadDown = isBtn(primary, 13);
  const dpadLeft = isBtn(primary, 14);
  const dpadRight = isBtn(primary, 15);

  let moveX = stick.x;
  let moveY = stick.y;
  if (dpadLeft) moveX -= 1;
  if (dpadRight) moveX += 1;
  if (dpadUp) moveY -= 1;
  if (dpadDown) moveY += 1;

  const mag = Math.hypot(moveX, moveY);
  if (mag > 1) {
    moveX /= mag;
    moveY /= mag;
  }

  const confirmDown = isBtn(primary, 0);
  const backDown = isBtn(primary, 1);
  const altDown = isBtn(primary, 2);
  const specialDown = isBtn(primary, 3);
  const lbDown = isBtn(primary, 4);
  const rbDown = isBtn(primary, 5);
  const ltDown = isBtn(primary, 6, 0.28);
  const rtDown = isBtn(primary, 7, 0.28);
  const selectDown = isBtn(primary, 8);
  const startDown = isBtn(primary, 9);

  return {
    connected: true,
    id: primary.id,
    family: detectGamepadFamily(primary.id),
    moveX,
    moveY,
    dpadUp,
    dpadDown,
    dpadLeft,
    dpadRight,
    confirmDown,
    backDown,
    altDown,
    specialDown,
    lbDown,
    rbDown,
    ltDown,
    rtDown,
    startDown,
    selectDown,
    fireDown: rtDown || confirmDown || altDown,
    dashDown: ltDown || backDown || lbDown,
    novaDown: specialDown || rbDown,
  };
}

export type HapticPreset = 'ui' | 'fire' | 'dash' | 'nova' | 'hit' | 'death' | 'boss';

const HAPTIC_PARAMS: Record<
  HapticPreset,
  { duration: number; strong: number; weak: number; vibrateMs: number | number[] }
> = {
  ui: { duration: 28, strong: 0.08, weak: 0.22, vibrateMs: 12 },
  fire: { duration: 24, strong: 0.05, weak: 0.14, vibrateMs: 8 },
  dash: { duration: 85, strong: 0.35, weak: 0.65, vibrateMs: 22 },
  nova: { duration: 260, strong: 0.9, weak: 0.85, vibrateMs: [35, 25, 65] },
  hit: { duration: 150, strong: 0.65, weak: 0.45, vibrateMs: [28, 18, 36] },
  death: { duration: 380, strong: 1.0, weak: 0.85, vibrateMs: [60, 35, 95] },
  boss: { duration: 220, strong: 0.72, weak: 0.55, vibrateMs: [40, 25, 40] },
};

let lastHapticAt = 0;

export function triggerHaptic(preset: HapticPreset, enabled = true): void {
  if (!enabled || typeof window === 'undefined') return;
  const now = performance.now();
  if (preset === 'fire' && now - lastHapticAt < 90) return;
  if (preset === 'ui' && now - lastHapticAt < 45) return;
  lastHapticAt = now;

  const spec = HAPTIC_PARAMS[preset];

  // 1. Mobile / Tablet Vibration API
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(spec.vibrateMs);
    }
  } catch {
    // ignore unsupported vibration environments
  }

  // 2. Gamepad Dual-Rumble API
  const pads = getActiveGamepads();
  for (const pad of pads) {
    const actuator = (
      pad as Gamepad & {
        vibrationActuator?: {
          playEffect?: (
            type: string,
            params: {
              startDelay?: number;
              duration: number;
              weakMagnitude: number;
              strongMagnitude: number;
            }
          ) => Promise<string>;
        };
      }
    ).vibrationActuator;
    if (actuator && typeof actuator.playEffect === 'function') {
      try {
        void actuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: spec.duration,
          weakMagnitude: spec.weak,
          strongMagnitude: spec.strong,
        });
      } catch {
        // ignore unsupported actuator
      }
    }
  }
}

export function detectCoarseTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePrimary = window.matchMedia('(pointer: coarse)').matches;
  const hoverNone = window.matchMedia('(hover: none)').matches;
  const anyCoarseOnly =
    window.matchMedia('(any-pointer: coarse)').matches &&
    !window.matchMedia('(any-pointer: fine)').matches;
  return coarsePrimary || (hoverNone && navigator.maxTouchPoints > 0) || anyCoarseOnly;
}

export function useGamepadStatus(): {
  connected: boolean;
  family: GamepadFamily;
  glyphs: GamepadGlyphs;
} {
  const [status, setStatus] = useState<{ connected: boolean; family: GamepadFamily }>(() => {
    const snap = pollGamepads();
    return { connected: snap.connected, family: snap.family };
  });

  useEffect(() => {
    const refresh = () => {
      const snap = pollGamepads();
      setStatus((prev) =>
        prev.connected === snap.connected && prev.family === snap.family
          ? prev
          : { connected: snap.connected, family: snap.family }
      );
    };

    window.addEventListener('gamepadconnected', refresh);
    window.addEventListener('gamepaddisconnected', refresh);
    const id = window.setInterval(refresh, 750);
    return () => {
      window.removeEventListener('gamepadconnected', refresh);
      window.removeEventListener('gamepaddisconnected', refresh);
      window.clearInterval(id);
    };
  }, []);

  return {
    connected: status.connected,
    family: status.family,
    glyphs: getGamepadGlyphs(status.family),
  };
}

export function useGamepadMenu(
  onAction: (action: GamepadMenuAction, snapshot: GamepadSnapshot) => void,
  active = true
): { connected: boolean; family: GamepadFamily; glyphs: GamepadGlyphs } {
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;
  const status = useGamepadStatus();

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const prevButtons = {
      confirm: false,
      back: false,
      alt: false,
      special: false,
      lb: false,
      rb: false,
      start: false,
    };

    const dirState: Record<'UP' | 'DOWN' | 'LEFT' | 'RIGHT', { held: boolean; nextRepeatAt: number }> = {
      UP: { held: false, nextRepeatAt: 0 },
      DOWN: { held: false, nextRepeatAt: 0 },
      LEFT: { held: false, nextRepeatAt: 0 },
      RIGHT: { held: false, nextRepeatAt: 0 },
    };

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }
      const snap = pollGamepads();
      if (snap.connected) {
        const upNow = snap.dpadUp || snap.moveY < -0.52;
        const downNow = snap.dpadDown || snap.moveY > 0.52;
        const leftNow = snap.dpadLeft || snap.moveX < -0.52;
        const rightNow = snap.dpadRight || snap.moveX > 0.52;

        const dirs: Array<['UP' | 'DOWN' | 'LEFT' | 'RIGHT', boolean]> = [
          ['UP', upNow],
          ['DOWN', downNow],
          ['LEFT', leftNow],
          ['RIGHT', rightNow],
        ];

        for (const [dir, isDown] of dirs) {
          const st = dirState[dir];
          if (isDown) {
            if (!st.held) {
              st.held = true;
              st.nextRepeatAt = now + 310;
              onActionRef.current(dir, snap);
            } else if (now >= st.nextRepeatAt) {
              st.nextRepeatAt = now + 115;
              onActionRef.current(dir, snap);
            }
          } else {
            st.held = false;
          }
        }

        const edge = (key: keyof typeof prevButtons, nowVal: boolean, act: GamepadMenuAction) => {
          if (nowVal && !prevButtons[key]) {
            onActionRef.current(act, snap);
          }
          prevButtons[key] = nowVal;
        };

        edge('confirm', snap.confirmDown, 'CONFIRM');
        edge('back', snap.backDown, 'BACK');
        edge('alt', snap.altDown, 'ALT');
        edge('special', snap.specialDown, 'SPECIAL');
        edge('lb', snap.lbDown, 'LB');
        edge('rb', snap.rbDown, 'RB');
        edge('start', snap.startDown, 'START');
      } else {
        prevButtons.confirm = false;
        prevButtons.back = false;
        prevButtons.alt = false;
        prevButtons.special = false;
        prevButtons.lb = false;
        prevButtons.rb = false;
        prevButtons.start = false;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && rafId === 0) {
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [active]);

  return status;
}
