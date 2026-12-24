/**
 * Core question-bank types for English Mastery – The Classroom Challenge.
 * Every question carries provenance metadata so the game can never
 * mislabel an original board-style question as an actual PYQ.
 */

export type Difficulty = 'easy' | 'medium' | 'hard';

export type BookId = 'first-flight' | 'footprints';

export type QuestionKind = 'prose' | 'poetry' | 'play' | 'supplementary';

/**
 * Provenance of a question.
 *  - 'pyq'      : question known from an actual CBSE board examination paper (year required)
 *  - 'sample'   : pattern taken from an official CBSE sample paper (original wording, labelled as such)
 *  - 'ncert'    : derived from in-text / exercise questions of the NCERT textbook
 *  - 'board'    : original board-style question written for this game (never labelled as PYQ)
 *  - 'competency': competency-based / case-based original question
 */
export type SourceKind = 'pyq' | 'sample' | 'ncert' | 'board' | 'competency';

export interface QuestionSource {
  kind: SourceKind;
  /** Examination year — required for 'pyq'. */
  year?: number;
  /** e.g. "CBSE Board Examination", "CBSE Sample Paper" */
  exam?: string;
  /** Free-form honesty note shown in review screens. */
  note?: string;
}

export interface Question {
  id: string;
  book: BookId;
  /** Stable chapter identifier (used for chapter-wise mode & progress). */
  chapter: string;
  chapterTitle: string;
  kind: QuestionKind;
  difficulty: Difficulty;
  question: string;
  /** Always exactly four options. */
  options: [string, string, string, string];
  /** Index of the single correct option (0–3). */
  answer: number;
  explanation: string;
  source: QuestionSource;
  /** Optional passage for extract/reference-to-context style questions. */
  extract?: string;
  /** Optional learning tag, e.g. "theme", "character", "literary-device". */
  tag?: string;
}

export interface ChapterDef {
  id: string;
  title: string;
  book: BookId;
  kind: QuestionKind;
  author: string;
  /** Order within its book for display. */
  order: number;
}

export function isPyq(q: Question): boolean {
  return q.source.kind === 'pyq';
}

export function sourceLabel(q: Question): string {
  const s = q.source;
  switch (s.kind) {
    case 'pyq':
      return `CBSE PYQ · ${s.year ?? ''} ${s.exam ?? 'Board Exam'}`.replace(/\s+/g, ' ').trim();
    case 'sample':
      return `CBSE Sample-Paper Pattern · ${s.exam ?? 'Official Sample Paper'}`;
    case 'ncert':
      return 'NCERT Textbook Based';
    case 'competency':
      return 'Competency-Based (Original)';
    default:
      return 'Board-Style Question (Original)';
  }
}
