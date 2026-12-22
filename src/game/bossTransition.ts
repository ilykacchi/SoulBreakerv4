export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function parseColorRgba(color: string): RgbaColor {
  const trimmed = color.trim();
  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16) || 0;
      const g = parseInt(hex[1] + hex[1], 16) || 0;
      const b = parseInt(hex[2] + hex[2], 16) || 0;
      const a = hex.length === 4 ? (parseInt(hex[3] + hex[3], 16) || 0) / 255 : 1;
      return { r, g, b, a };
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16) || 0;
      const g = parseInt(hex.slice(2, 4), 16) || 0;
      const b = parseInt(hex.slice(4, 6), 16) || 0;
      const a = hex.length >= 8 ? (parseInt(hex.slice(6, 8), 16) || 0) / 255 : 1;
      return { r, g, b, a };
    }
  }

  const rgbaMatch = trimmed.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i
  );
  if (rgbaMatch) {
    return {
      r: Math.max(0, Math.min(255, Number(rgbaMatch[1]) || 0)),
      g: Math.max(0, Math.min(255, Number(rgbaMatch[2]) || 0)),
      b: Math.max(0, Math.min(255, Number(rgbaMatch[3]) || 0)),
      a: rgbaMatch[4] !== undefined ? clamp01(Number(rgbaMatch[4])) : 1,
    };
  }

  return { r: 45, g: 130, b: 165, a: 1 };
}

function toHexByte(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');
}

export function lerpHexColor(colorA: string, colorB: string, t: number): string {
  const k = clamp01(t);
  if (k <= 0.001) return colorA.startsWith('#') && colorA.length === 7 ? colorA : `#${toHexByte(parseColorRgba(colorA).r)}${toHexByte(parseColorRgba(colorA).g)}${toHexByte(parseColorRgba(colorA).b)}`;
  if (k >= 0.999) return colorB.startsWith('#') && colorB.length === 7 ? colorB : `#${toHexByte(parseColorRgba(colorB).r)}${toHexByte(parseColorRgba(colorB).g)}${toHexByte(parseColorRgba(colorB).b)}`;
  const a = parseColorRgba(colorA);
  const b = parseColorRgba(colorB);
  return `#${toHexByte(a.r + (b.r - a.r) * k)}${toHexByte(a.g + (b.g - a.g) * k)}${toHexByte(a.b + (b.b - a.b) * k)}`;
}

export function lerpCssColor(colorA: string, colorB: string, t: number): string {
  const k = clamp01(t);
  const a = parseColorRgba(colorA);
  const b = parseColorRgba(colorB);
  const r = Math.round(a.r + (b.r - a.r) * k);
  const g = Math.round(a.g + (b.g - a.g) * k);
  const bl = Math.round(a.b + (b.b - a.b) * k);
  const alpha = Number((a.a + (b.a - a.a) * k).toFixed(3));
  return `rgba(${r}, ${g}, ${bl}, ${alpha})`;
}

/**
 * Target dominance of a boss's lair and border corruption in [0..1].
 * At full HP (or during boss intro), dominance is 1.0; as the boss weakens toward 0 HP,
 * dominance gradually drops toward 0.0 so the arena and border restore smoothly before/at defeat.
 */
export function computeBossDominanceTarget(
  bossHp: number,
  bossMaxHp: number,
  inIntro: boolean
): number {
  if (inIntro) return 1;
  if (bossMaxHp <= 0 || bossHp <= 0) return 0;
  const hpRatio = clamp01(bossHp / bossMaxHp);
  return Math.pow(hpRatio, 0.85);
}

/**
 * Smoothly steps current boss lair dominance toward target dominance without snapping.
 */
export function stepBossDominance(current: number, target: number, dt: number): number {
  const safeCurrent = clamp01(current);
  const safeTarget = clamp01(target);
  const safeDt = Math.max(0, Math.min(0.1, dt));
  const rate = safeTarget < safeCurrent ? 3.0 : 2.6;
  const next = safeCurrent + (safeTarget - safeCurrent) * Math.min(1, safeDt * rate);
  if (Math.abs(next - safeTarget) < 0.002) return safeTarget;
  return clamp01(next);
}

/**
 * Computes normalized [0..1] wave progress. During boss fights, fractional progress
 * advances smoothly as the boss's HP decreases from full toward zero.
 */
export function computeWaveProgress(
  waveKills: number,
  waveTotal: number,
  bossHp: number,
  bossMaxHp: number
): number {
  const safeTotal = Math.max(1, waveTotal);
  const baseKills = Math.max(0, waveKills);
  const bossContribution =
    bossMaxHp > 0 && bossHp >= 0 ? clamp01(1 - bossHp / bossMaxHp) : 0;
  return clamp01((baseKills + bossContribution) / safeTotal);
}

