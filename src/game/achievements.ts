/** Achievements — persisted in localStorage via progress.ts */

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji glyph used in UI
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-correct', name: 'First Correct Answer', description: 'Answer your first question correctly.', icon: '🎯' },
  { id: 'ncert-explorer', name: 'NCERT Explorer', description: 'Answer 25 NCERT-based questions correctly.', icon: '📖' },
  { id: 'poetry-master', name: 'Poetry Master', description: 'Answer 20 poetry questions correctly.', icon: '🌿' },
  { id: 'literature-expert', name: 'Literature Expert', description: 'Answer 100 questions correctly in total.', icon: '🎓' },
  { id: 'pyq-champion', name: 'PYQ Champion', description: 'Answer 15 previous-year questions correctly.', icon: '🏆' },
  { id: 'perfect-score', name: 'Perfect Score', description: 'Complete a round of 10+ questions with 100% accuracy.', icon: '💯' },
  { id: 'english-master', name: 'English Master', description: 'Answer at least one question correctly from every chapter of the syllabus.', icon: '👑' },
];

export type AchievementId = string;

export interface AchievementState {
  unlocked: Record<string, number>; // id -> timestamp
}

export function isUnlocked(state: AchievementState, id: string): boolean {
  return Boolean(state.unlocked[id]);
}
