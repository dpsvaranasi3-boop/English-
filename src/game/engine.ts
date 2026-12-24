import type { Difficulty, Question } from '../data/types';
import { ALL_QUESTIONS } from '../data/questions';

export type GameMode = 'full-exam' | 'chapter' | 'pyq' | 'teacher-challenge' | 'quick-revision';

export interface RoundConfig {
  mode: GameMode;
  difficulty: Difficulty;
  chapterId?: string;
  chapters: string[]; // allowed chapters (session + scope)
  usedIds: Set<string>; // ids already seen this session
}

export interface BuiltRound {
  questions: Question[];
  mode: GameMode;
  label: string;
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Pick questions preferring chapters with the least coverage so far (chapter rotation). */
function balancedPick(pool: Question[], count: number, usage: Record<string, number>): Question[] {
  const byChapter = new Map<string, Question[]>();
  for (const q of pool) {
    const list = byChapter.get(q.chapter) ?? [];
    list.push(q);
    byChapter.set(q.chapter, list);
  }
  // Shuffle chapters by ascending usage (ties randomised), and questions inside each chapter.
  const chapterOrder = shuffle([...byChapter.keys()].sort((a, b) => (usage[a] ?? 0) - (usage[b] ?? 0)));
  for (const id of chapterOrder) byChapter.set(id, shuffle(byChapter.get(id)!));

  const picked: Question[] = [];
  let round = 0;
  while (picked.length < count && round < 200) {
    let added = false;
    for (const id of chapterOrder) {
      if (picked.length >= count) break;
      const list = byChapter.get(id)!;
      const q = list[round];
      if (q) {
        picked.push(q);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return picked;
}

export function buildRound(cfg: RoundConfig, usage: Record<string, number>): BuiltRound {
  const allowed = new Set(cfg.chapters);
  const base = ALL_QUESTIONS.filter((q) => allowed.has(q.chapter));

  const roundSize: Record<GameMode, number> = {
    'full-exam': 30,
    chapter: 12,
    pyq: 20,
    'teacher-challenge': 20,
    'quick-revision': 10,
  };

  if (cfg.mode === 'chapter' && cfg.chapterId) {
    const pool = shuffle(base.filter((q) => q.chapter === cfg.chapterId && !cfg.usedIds.has(q.id)));
    const fallback = base.filter((q) => q.chapter === cfg.chapterId);
    const questions = (pool.length > 0 ? pool : shuffle(fallback)).slice(0, 12);
    return { questions, mode: cfg.mode, label: 'Chapter Practice' };
  }

  if (cfg.mode === 'pyq') {
    const pool = base.filter((q) => q.source.kind === 'pyq');
    const fresh = pool.filter((q) => !cfg.usedIds.has(q.id));
    const questions = balancedPick(fresh.length >= 5 ? fresh : pool, roundSize.pyq, usage);
    return { questions, mode: cfg.mode, label: 'PYQ Challenge' };
  }

  // Difficulty pool
  const diffFor = (mode: GameMode, index: number, total: number): Difficulty[] => {
    if (mode === 'teacher-challenge') {
      const t = index / Math.max(1, total);
      if (t < 0.34) return ['easy'];
      if (t < 0.67) return ['medium'];
      return ['hard'];
    }
    if (mode === 'full-exam' || mode === 'quick-revision') {
      // Board-level rounds mix difficulties, leaning on the selected difficulty.
      return cfg.difficulty === 'easy'
        ? ['easy', 'medium']
        : cfg.difficulty === 'hard'
          ? ['hard', 'medium']
          : ['medium', 'easy', 'hard'];
    }
    return [cfg.difficulty];
  };

  const size = roundSize[cfg.mode];
  const chosen: Question[] = [];
  const usedInRound = new Set<string>();

  // Build the sequence difficulty-by-difficulty so Teacher Challenge ramps correctly.
  const buckets: { diffs: Difficulty[]; count: number }[] = [];
  if (cfg.mode === 'teacher-challenge') {
    buckets.push({ diffs: ['easy'], count: Math.floor(size * 0.34) });
    buckets.push({ diffs: ['medium'], count: Math.floor(size * 0.33) });
    buckets.push({ diffs: ['hard'], count: size - Math.floor(size * 0.34) - Math.floor(size * 0.33) });
  } else {
    buckets.push({ diffs: diffFor(cfg.mode, 0, size), count: size });
  }

  for (const bucket of buckets) {
    const pool = base.filter(
      (q) => bucket.diffs.includes(q.difficulty) && !cfg.usedIds.has(q.id) && !usedInRound.has(q.id),
    );
    const fallbackPool = base.filter((q) => bucket.diffs.includes(q.difficulty) && !usedInRound.has(q.id));
    const source = pool.length >= bucket.count ? pool : fallbackPool;
    const picked = balancedPick(source, bucket.count, usage);
    for (const q of picked) {
      if (!usedInRound.has(q.id)) {
        usedInRound.add(q.id);
        chosen.push(q);
      }
    }
  }

  // If still short (tiny pools), top up from anywhere allowed.
  if (chosen.length < size) {
    const topUp = balancedPick(
      base.filter((q) => !usedInRound.has(q.id)),
      size - chosen.length,
      usage,
    );
    chosen.push(...topUp);
  }

  const labels: Record<GameMode, string> = {
    'full-exam': 'Full Exam',
    chapter: 'Chapter Practice',
    pyq: 'PYQ Challenge',
    'teacher-challenge': 'Teacher Challenge',
    'quick-revision': 'Quick Revision',
  };

  return { questions: chosen, mode: cfg.mode, label: labels[cfg.mode] };
}
