import type { Question, BookId, Difficulty } from '../types';
import { firstFlightProseQuestions } from './firstFlightProse';
import { firstFlightPoetryQuestions } from './firstFlightPoetry';
import { footprintsQuestions } from './footprints';

export const ALL_QUESTIONS: Question[] = [
  ...firstFlightProseQuestions,
  ...firstFlightPoetryQuestions,
  ...footprintsQuestions,
];

export const QUESTIONS_BY_BOOK: Record<BookId, Question[]> = {
  'first-flight': [...firstFlightProseQuestions, ...firstFlightPoetryQuestions],
  footprints: footprintsQuestions,
};

/** Sanity check helpers (dev only). */
export function questionsByChapter(): Record<string, Question[]> {
  const map: Record<string, Question[]> = {};
  for (const q of ALL_QUESTIONS) {
    (map[q.chapter] ??= []).push(q);
  }
  return map;
}

export function filterQuestions(opts: {
  chapters: string[];
  difficulty?: Difficulty[] | null; // null = all
  pyqOnly?: boolean;
  excludeIds?: Set<string>;
}): Question[] {
  const chapterSet = new Set(opts.chapters);
  return ALL_QUESTIONS.filter((q) => {
    if (!chapterSet.has(q.chapter)) return false;
    if (opts.difficulty && opts.difficulty.length > 0 && !opts.difficulty.includes(q.difficulty)) return false;
    if (opts.pyqOnly && q.source.kind !== 'pyq') return false;
    if (opts.excludeIds && opts.excludeIds.has(q.id)) return false;
    return true;
  });
}

export function countPyqs(): number {
  return ALL_QUESTIONS.filter((q) => q.source.kind === 'pyq').length;
}
