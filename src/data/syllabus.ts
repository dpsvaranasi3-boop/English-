import type { ChapterDef, BookId } from './types';

/** All 28 selections prescribed by CBSE for Class 10 English Language & Literature (2025-26 and 2026-27 sessions). */
export const CHAPTERS: ChapterDef[] = [
  // ── Book 1: First Flight — Prose (incl. the play) ──
  { id: 'alg', title: 'A Letter to God', book: 'first-flight', kind: 'prose', author: 'G.L. Fuentes', order: 1 },
  { id: 'nelson', title: 'Nelson Mandela: Long Walk to Freedom', book: 'first-flight', kind: 'prose', author: 'Nelson Mandela', order: 2 },
  { id: 'flying', title: 'Two Stories About Flying', book: 'first-flight', kind: 'prose', author: "Liam O'Flaherty & Frederick Forsyth", order: 3 },
  { id: 'anne', title: 'From the Diary of Anne Frank', book: 'first-flight', kind: 'prose', author: 'Anne Frank', order: 4 },
  { id: 'glimpses', title: 'Glimpses of India', book: 'first-flight', kind: 'prose', author: 'Lucio Rodrigues, Lokesh Abrol & Arup Kumar Datta', order: 5 },
  { id: 'mijbil', title: 'Mijbil the Otter', book: 'first-flight', kind: 'prose', author: 'Gavin Maxwell', order: 6 },
  { id: 'madam', title: 'Madam Rides the Bus', book: 'first-flight', kind: 'prose', author: 'Vallikkannan', order: 7 },
  { id: 'sermon', title: 'The Sermon at Benares', book: 'first-flight', kind: 'prose', author: 'Betty Renshaw', order: 8 },
  { id: 'proposal', title: 'The Proposal', book: 'first-flight', kind: 'play', author: 'Anton Chekhov', order: 9 },
  // ── Book 1: First Flight — Poetry ──
  { id: 'dust', title: 'Dust of Snow', book: 'first-flight', kind: 'poetry', author: 'Robert Frost', order: 10 },
  { id: 'fireice', title: 'Fire and Ice', book: 'first-flight', kind: 'poetry', author: 'Robert Frost', order: 11 },
  { id: 'tiger', title: 'A Tiger in the Zoo', book: 'first-flight', kind: 'poetry', author: 'Leslie Norris', order: 12 },
  { id: 'wildanimals', title: 'How to Tell Wild Animals', book: 'first-flight', kind: 'poetry', author: 'Carolyn Wells', order: 13 },
  { id: 'ball', title: 'The Ball Poem', book: 'first-flight', kind: 'poetry', author: 'John Berryman', order: 14 },
  { id: 'amanda', title: 'Amanda!', book: 'first-flight', kind: 'poetry', author: 'Robin Klein', order: 15 },
  { id: 'trees', title: 'The Trees', book: 'first-flight', kind: 'poetry', author: 'Adrienne Rich', order: 16 },
  { id: 'fog', title: 'Fog', book: 'first-flight', kind: 'poetry', author: 'Carl Sandburg', order: 17 },
  { id: 'custard', title: 'The Tale of Custard the Dragon', book: 'first-flight', kind: 'poetry', author: 'Ogden Nash', order: 18 },
  { id: 'annegregory', title: 'For Anne Gregory', book: 'first-flight', kind: 'poetry', author: 'W.B. Yeats', order: 19 },
  // ── Book 2: Footprints Without Feet ──
  { id: 'triumph', title: 'A Triumph of Surgery', book: 'footprints', kind: 'supplementary', author: 'James Herriot', order: 1 },
  { id: 'thief', title: "The Thief's Story", book: 'footprints', kind: 'supplementary', author: 'Ruskin Bond', order: 2 },
  { id: 'midnight', title: 'The Midnight Visitor', book: 'footprints', kind: 'supplementary', author: 'Robert Arthur', order: 3 },
  { id: 'trust', title: 'A Question of Trust', book: 'footprints', kind: 'supplementary', author: 'Victor Canning', order: 4 },
  { id: 'footprintsch', title: 'Footprints Without Feet', book: 'footprints', kind: 'supplementary', author: 'H.G. Wells', order: 5 },
  { id: 'scientist', title: 'The Making of a Scientist', book: 'footprints', kind: 'supplementary', author: 'Robert W. Peterson', order: 6 },
  { id: 'necklace', title: 'The Necklace', book: 'footprints', kind: 'supplementary', author: 'Guy de Maupassant', order: 7 },
  { id: 'bholi', title: 'Bholi', book: 'footprints', kind: 'supplementary', author: 'K.A. Abbas', order: 8 },
  { id: 'bookearth', title: 'The Book That Saved the Earth', book: 'footprints', kind: 'supplementary', author: 'Claire Boiko', order: 9 },
];

export interface SyllabusSession {
  id: string;
  label: string;
  description: string;
  /** Chapter ids excluded for this session (none in force since rationalisation). */
  excludedChapters: string[];
}

/**
 * CBSE syllabus sessions. NCERT's rationalised content (2022-23) removed
 * "The Hundred Dresses I & II", the poem "Animals" and "The Hack Driver";
 * those are absent from both current sessions and from this question bank.
 * All 28 selections below are prescribed for 2025-26 and 2026-27 alike.
 */
export const SYLLABUS_SESSIONS: SyllabusSession[] = [
  {
    id: '2026-27',
    label: 'Session 2026–27 (Current)',
    description:
      'All 28 prescribed selections: 9 prose/drama + 10 poems in First Flight and 9 stories in Footprints Without Feet. Rationalised-out chapters (The Hundred Dresses, Animals, The Hack Driver) are excluded.',
    excludedChapters: [],
  },
  {
    id: '2025-26',
    label: 'Session 2025–26',
    description:
      'Identical prescribed list to the current session — the rationalised NCERT syllabus has been in force since 2022-23.',
    excludedChapters: [],
  },
];

export type BookScope = 'both' | 'first-flight' | 'footprints';

export const BOOK_SCOPES: { id: BookScope; label: string }[] = [
  { id: 'both', label: 'Both books (full syllabus)' },
  { id: 'first-flight', label: 'First Flight only' },
  { id: 'footprints', label: 'Footprints Without Feet only' },
];

export function chapterById(id: string): ChapterDef | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

export function chaptersFor(sessionId: string, scope: BookScope): ChapterDef[] {
  const session = SYLLABUS_SESSIONS.find((s) => s.id === sessionId) ?? SYLLABUS_SESSIONS[0];
  return CHAPTERS.filter(
    (c) => !session.excludedChapters.includes(c.id) && (scope === 'both' || c.book === scope),
  );
}

export function bookLabel(book: BookId): string {
  return book === 'first-flight' ? 'First Flight' : 'Footprints Without Feet';
}
