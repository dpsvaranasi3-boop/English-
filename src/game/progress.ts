import type { Difficulty } from '../data/types';
import { ACHIEVEMENTS, type AchievementState } from './achievements';

const KEY = 'english-mastery-progress-v1';

export interface ChapterStat {
  attempted: number;
  correct: number;
}

export interface ProgressState {
  gamesPlayed: number;
  totalAnswered: number;
  totalCorrect: number;
  totalScore: number;
  bestScore: number;
  bestStreak: number;
  roundsCompleted: number;
  perfectRounds: number;
  byChapter: Record<string, ChapterStat>;
  byDifficulty: Record<Difficulty, { attempted: number; correct: number }>;
  achievements: AchievementState;
  /** Lifetime correct answers per source category (achievement tracking). */
  ncertCorrect: number;
  poetryCorrect: number;
  pyqCorrect: number;
  /** Timestamp of last save. */
  savedAt: number;
}

export function freshProgress(): ProgressState {
  return {
    gamesPlayed: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    totalScore: 0,
    bestScore: 0,
    bestStreak: 0,
    roundsCompleted: 0,
    perfectRounds: 0,
    byChapter: {},
    byDifficulty: { easy: { attempted: 0, correct: 0 }, medium: { attempted: 0, correct: 0 }, hard: { attempted: 0, correct: 0 } },
    achievements: { unlocked: {} },
    ncertCorrect: 0,
    poetryCorrect: 0,
    pyqCorrect: 0,
    savedAt: Date.now(),
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { ...freshProgress(), ...parsed, achievements: { unlocked: parsed.achievements?.unlocked ?? {} } };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
  } catch {
    // Storage may be unavailable (private mode) — progress simply won't persist.
  }
}

export function clearProgress(): ProgressState {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return freshProgress();
}

export interface RoundAnswer {
  questionId: string;
  chapter: string;
  difficulty: Difficulty;
  sourceKind: string;
  selected: number;
  correct: number;
  isCorrect: boolean;
  timeMs: number;
}

/** Apply a finished round to persistent progress; returns newly unlocked achievement ids. */
export function applyRound(
  state: ProgressState,
  answers: RoundAnswer[],
  roundScore: number,
  bestStreakInRound: number,
): { next: ProgressState; unlocked: string[] } {
  const next: ProgressState = JSON.parse(JSON.stringify(state)) as ProgressState;
  const newlyUnlocked: string[] = [];

  const unlock = (id: string) => {
    if (!next.achievements.unlocked[id]) {
      next.achievements.unlocked[id] = Date.now();
      newlyUnlocked.push(id);
    }
  };

  next.gamesPlayed += 1;
  next.roundsCompleted += 1;
  next.totalScore += roundScore;
  next.bestScore = Math.max(next.bestScore, roundScore);
  next.bestStreak = Math.max(next.bestStreak, bestStreakInRound);

  for (const a of answers) {
    next.totalAnswered += 1;
    if (a.isCorrect) next.totalCorrect += 1;

    const ch = (next.byChapter[a.chapter] ??= { attempted: 0, correct: 0 });
    ch.attempted += 1;
    if (a.isCorrect) ch.correct += 1;

    const d = next.byDifficulty[a.difficulty];
    d.attempted += 1;
    if (a.isCorrect) d.correct += 1;
  }

  const accuracy = answers.length > 0 ? next.totalCorrect / Math.max(1, next.totalAnswered) : 0;
  void accuracy;

  // Achievement evaluation
  if (next.totalCorrect >= 1) unlock('first-correct');

  const ncertCorrect = answers.filter((a) => a.isCorrect && a.sourceKind === 'ncert').length;
  next.ncertCorrect += ncertCorrect;

  const poetryCorrect = answers.filter((a) => a.isCorrect && isPoetryChapter(a.chapter)).length;
  next.poetryCorrect += poetryCorrect;

  const pyqCorrect = answers.filter((a) => a.isCorrect && a.sourceKind === 'pyq').length;
  next.pyqCorrect += pyqCorrect;

  if (next.ncertCorrect >= 25) unlock('ncert-explorer');
  if (next.poetryCorrect >= 20) unlock('poetry-master');
  if (next.totalCorrect >= 100) unlock('literature-expert');
  if (next.pyqCorrect >= 15) unlock('pyq-champion');

  const roundAccuracy = answers.length >= 10 && answers.every((a) => a.isCorrect);
  if (roundAccuracy) {
    next.perfectRounds += 1;
    unlock('perfect-score');
  }

  // English Master: every chapter in the bank answered correctly at least once
  const allChapters = new Set(Object.keys(next.byChapter));
  const mastered = [...allChapters].every((id) => (next.byChapter[id]?.correct ?? 0) > 0);
  const expectedChapters = 28;
  if (allChapters.size >= expectedChapters && mastered) unlock('english-master');

  next.savedAt = Date.now();
  return { next, unlocked: newlyUnlocked };
}

const POETRY_CHAPTERS = new Set([
  'dust', 'fireice', 'tiger', 'wildanimals', 'ball', 'amanda', 'trees', 'fog', 'custard', 'annegregory',
]);

export function isPoetryChapter(id: string): boolean {
  return POETRY_CHAPTERS.has(id);
}

export function achievementList() {
  return ACHIEVEMENTS;
}
