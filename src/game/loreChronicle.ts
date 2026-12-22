export type LoreMotif = 'silence' | 'erasure' | 'static' | 'pulse' | 'ignition';

export interface LoreLine {
  text: string;
  color: string;
}

export interface LoreChapter {
  id: string;
  lines: LoreLine[];
  hasHeartDivider?: boolean;
  accent: string;
  motif: LoreMotif;
}

export const LORE_CHAPTERS: LoreChapter[] = [
  {
    id: 'silence',
    lines: [
      { text: 'FIRST, THE OUTER COLONIES', color: '#F8FAFC' },
      { text: 'WENT DARK.', color: '#F8FAFC' },
    ],
    hasHeartDivider: true,
    accent: '#94A3B8',
    motif: 'silence',
  },
  {
    id: 'erasure',
    lines: [
      { text: 'THEN THE STARS', color: '#F8FAFC' },
      { text: 'BEGAN TO VANISH.', color: '#9D8DF1' },
    ],
    accent: '#9D8DF1',
    motif: 'erasure',
  },
  {
    id: 'static',
    lines: [
      { text: 'EVERY FLEET WE SENT', color: '#F8FAFC' },
      { text: 'NEVER CAME BACK.', color: '#E87070' },
    ],
    accent: '#E87070',
    motif: 'static',
  },
  {
    id: 'pulse',
    lines: [
      { text: 'ONLY ONE SIGNAL', color: '#38E8FF' },
      { text: 'STILL ANSWERS IN', color: '#F8FAFC' },
      { text: 'THE VOID.', color: '#38E8FF' },
    ],
    accent: '#38E8FF',
    motif: 'pulse',
  },
  {
    id: 'ignition',
    lines: [
      { text: 'IGNITE THE CORE.', color: '#FACC15' },
      { text: 'TAKE BACK THE SKY.', color: '#F8FAFC' },
    ],
    accent: '#FACC15',
    motif: 'ignition',
  },
];

export interface CrawlTickInput {
  scrollTop: number;
  maxScroll: number;
  dtSeconds: number;
  paused: boolean;
  speedMultiplier: number;
  baseSpeedPxPerSec?: number;
}

export interface CrawlTickResult {
  nextScrollTop: number;
  progress: number;
  reachedEnd: boolean;
}

export function stepLoreCrawl({
  scrollTop,
  maxScroll,
  dtSeconds,
  paused,
  speedMultiplier,
  baseSpeedPxPerSec = 40,
}: CrawlTickInput): CrawlTickResult {
  const safeMax = Math.max(0, maxScroll);
  const clampedDt = Math.max(0, Math.min(dtSeconds, 0.05));
  const speed = Math.max(0, speedMultiplier);

  if (safeMax === 0) {
    return {
      nextScrollTop: 0,
      progress: 1,
      reachedEnd: true,
    };
  }

  const delta = paused ? 0 : baseSpeedPxPerSec * speed * clampedDt;
  const nextScrollTop = Math.max(0, Math.min(safeMax, scrollTop + delta));
  const progress = Math.max(0, Math.min(1, nextScrollTop / safeMax));

  return {
    nextScrollTop,
    progress,
    reachedEnd: nextScrollTop >= safeMax - 1,
  };
}

export function getActiveChapterIndex(
  progress: number,
  chapterCount = LORE_CHAPTERS.length
): number {
  if (chapterCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(0.9999, progress));
  return Math.floor(clamped * chapterCount);
}
