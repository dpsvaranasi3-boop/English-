import { create } from 'zustand';
import type { Difficulty, Question } from '../data/types';
import { chaptersFor, chapterById, type BookScope } from '../data/syllabus';
import { buildRound, type BuiltRound, type GameMode } from './engine';
import { applyRound, loadProgress, saveProgress, clearProgress, type ProgressState } from './progress';
import {
  MODE_INTROS, pick, WELCOME_LINES, CORRECT_LINES, INCORRECT_LINES,
  NEXT_QUESTION_LINES, STREAK_LINES, ROUND_END_LINES, ENCOURAGEMENT_LINES,
} from './dialogues';
import {
  configureAudio, initAudio, startAmbience, stopAmbience, startMusic, stopMusic,
  sfxClick, sfxCorrect, sfxWrong, sfxWhoosh, sfxStreak, sfxAchievement, sfxHover,
} from './audio';
import { setSpeakingEnabled, speak, stopSpeaking, initSpeech } from './speech';

export type Screen =
  | 'loading' | 'menu' | 'difficulty' | 'chapter-select' | 'playing'
  | 'paused' | 'results' | 'review' | 'settings' | 'progress' | 'exit';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export interface Settings {
  graphics: GraphicsQuality;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  subtitles: boolean;
  voiceEnabled: boolean;
  session: string;
  scope: BookScope;
}

export interface AnswerLog extends ReturnType<() => RoundAnswerBase> {
  question: Question;
}
interface RoundAnswerBase {
  questionId: string;
  chapter: string;
  difficulty: Question['difficulty'];
  sourceKind: string;
  selected: number;
  correct: number;
  isCorrect: boolean;
  timeMs: number;
}

export interface RoundState {
  mode: GameMode;
  label: string;
  questions: Question[];
  index: number;
  score: number;
  streak: number;
  bestStreak: number;
  answers: AnswerLog[];
  selected: number | null;
  phase: 'asking' | 'revealed' | 'transition';
  startedAt: number;
  questionStartedAt: number;
  timeTakenMs: number;
}

export interface Toast {
  id: number;
  title: string;
  body: string;
  icon: string;
}

export interface GameState {
  screen: Screen;
  previousScreen: Screen;
  settings: Settings;
  progress: ProgressState;
  usedIds: Set<string>;
  usageByChapter: Record<string, number>;
  round: RoundState | null;
  difficulty: Difficulty;
  teacherLine: string;
  subtitleVisible: boolean;
  toasts: Toast[];
  newAchievements: string[];
  cameraShot: 'establishing' | 'medium' | 'closeup';
  teacherMood: 'idle' | 'speaking' | 'happy' | 'thinking' | 'sad';

  setScreen: (s: Screen) => void;
  goBack: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  beginRound: (mode: GameMode, chapterId?: string, difficulty?: Difficulty) => void;
  selectAnswer: (idx: number) => void;
  advance: () => void;
  replayRound: () => void;
  practiseWeak: () => void;
  resetProgress: () => void;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;
  setCameraShot: (s: GameState['cameraShot']) => void;
  togglePause: () => void;
}

const defaultSettings: Settings = {
  graphics: 'high',
  masterVolume: 0.8,
  musicVolume: 0.45,
  sfxVolume: 0.9,
  muted: false,
  subtitles: true,
  voiceEnabled: true,
  session: '2026-27',
  scope: 'both',
};

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem('english-mastery-settings-v1');
    if (raw) return { ...defaultSettings, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch { /* ignore */ }
  return defaultSettings;
}

function persistSettings(s: Settings) {
  try { localStorage.setItem('english-mastery-settings-v1', JSON.stringify(s)); } catch { /* ignore */ }
}

const initialSettings = loadSettings();
configureAudio({
  master: initialSettings.masterVolume,
  music: initialSettings.musicVolume,
  sfx: initialSettings.sfxVolume,
  muted: initialSettings.muted,
});

let toastSeq = 1;

function makeRound(built: BuiltRound): RoundState {
  return {
    mode: built.mode,
    label: built.label,
    questions: built.questions,
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    answers: [],
    selected: null,
    phase: 'asking',
    startedAt: Date.now(),
    questionStartedAt: Date.now(),
    timeTakenMs: 0,
  };
}

export const useGame = create<GameState>((set, get) => ({
  screen: 'loading',
  previousScreen: 'menu',
  settings: initialSettings,
  progress: loadProgress(),
  usedIds: new Set<string>(),
  usageByChapter: {},
  round: null,
  difficulty: 'medium',
  teacherLine: '',
  subtitleVisible: initialSettings.subtitles,
  toasts: [],
  newAchievements: [],
  cameraShot: 'establishing',
  teacherMood: 'idle',

  setScreen: (s) => {
    const cur = get().screen;
    if (cur === s) return;
    set({ previousScreen: cur, screen: s });
  },

  goBack: () => set({ screen: get().previousScreen }),

  updateSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    persistSettings(settings);
    configureAudio({
      master: settings.masterVolume,
      music: settings.musicVolume,
      sfx: settings.sfxVolume,
      muted: settings.muted,
    });
    set({ settings, subtitleVisible: settings.subtitles });
    if (patch.voiceEnabled !== undefined) setSpeakingEnabled(patch.voiceEnabled);
  },

  beginRound: (mode, chapterId, difficulty) => {
    initAudio();
    initSpeech();
    setSpeakingEnabled(get().settings.voiceEnabled);
    const diff = difficulty ?? get().difficulty;
    const st = get().settings;
    const chapters = chaptersFor(st.session, st.scope).map((c) => c.id);
    if (chapters.length === 0) {
      get().pushToast({ title: 'No chapters selected', body: 'Check your syllabus settings.', icon: '⚠️' });
      return;
    }
    const built = buildRound(
      { mode, difficulty: diff, chapterId, chapters, usedIds: get().usedIds },
      get().usageByChapter,
    );
    if (built.questions.length === 0) {
      get().pushToast({ title: 'No questions available', body: 'Adjust your syllabus settings and try again.', icon: '⚠️' });
      return;
    }

    sfxClick();
    sfxWhoosh();

    const chapter = chapterId ? chapterById(chapterId) : undefined;
    const line = chapter
      ? `Let's practise "${chapter.title}". Give me your best answers!`
      : mode === 'full-exam' || mode === 'pyq' || mode === 'teacher-challenge' || mode === 'quick-revision'
        ? MODE_INTROS[mode] ?? pick(WELCOME_LINES)
        : pick(WELCOME_LINES);

    // Track ids immediately so later rounds in this session never repeat them.
    const used = new Set(get().usedIds);
    built.questions.forEach((q) => used.add(q.id));

    set({
      screen: 'playing',
      previousScreen: get().screen,
      round: makeRound(built),
      difficulty: diff,
      teacherLine: line,
      cameraShot: 'medium',
      teacherMood: 'speaking',
      newAchievements: [],
      usedIds: used,
    });
    speak(line);
  },

  selectAnswer: (idx) => {
    const { round } = get();
    if (!round || round.phase !== 'asking' || round.selected !== null) return;
    const q = round.questions[round.index];
    if (!q) return;
    const isCorrect = idx === q.answer;
    const timeMs = Date.now() - round.questionStartedAt;

    const streak = isCorrect ? round.streak + 1 : 0;
    const streakBonus = isCorrect && streak >= 2 ? Math.min(150, (streak - 1) * 25) : 0;
    const gained = isCorrect ? 100 + streakBonus : 0;

    if (isCorrect) {
      sfxCorrect();
      if (streak >= 3 && streak % 3 === 0) sfxStreak();
    } else {
      sfxWrong();
    }

    const answerLog: AnswerLog = {
      question: q,
      questionId: q.id,
      chapter: q.chapter,
      difficulty: q.difficulty,
      sourceKind: q.source.kind,
      selected: idx,
      correct: q.answer,
      isCorrect,
      timeMs,
    };

    const line = isCorrect
      ? streak >= 3 && Math.random() < 0.55
        ? pick(STREAK_LINES)
        : pick(CORRECT_LINES)
      : pick(INCORRECT_LINES);

    set({
      round: {
        ...round,
        score: round.score + gained,
        streak,
        bestStreak: Math.max(round.bestStreak, streak),
        answers: [...round.answers, answerLog],
        selected: idx,
        phase: 'revealed',
        timeTakenMs: round.timeTakenMs + timeMs,
      },
      teacherLine: line,
      teacherMood: isCorrect ? 'happy' : 'sad',
      cameraShot: 'closeup',
      usageByChapter: {
        ...get().usageByChapter,
        [q.chapter]: (get().usageByChapter[q.chapter] ?? 0) + 1,
      },
    });
    speak(line);
  },

  advance: () => {
    const { round } = get();
    if (!round || round.phase === 'asking') return;

    const isLast = round.index >= round.questions.length - 1;
    if (isLast) {
      const { next, unlocked } = applyRound(get().progress, round.answers, round.score, round.bestStreak);
      saveProgress(next);
      if (unlocked.length > 0) sfxAchievement();
      const endLine = pick(ROUND_END_LINES);
      set({
        progress: next,
        screen: 'results',
        previousScreen: 'playing',
        round: { ...round, phase: 'transition' },
        teacherLine: endLine,
        teacherMood: 'idle',
        cameraShot: 'medium',
        newAchievements: unlocked,
      });
      speak(endLine);
      sfxWhoosh();
      return;
    }

    const nextIndex = round.index + 1;
    const line = Math.random() < 0.45 ? pick(NEXT_QUESTION_LINES) : pick(ENCOURAGEMENT_LINES);
    set({
      round: {
        ...round,
        index: nextIndex,
        selected: null,
        phase: 'asking',
        questionStartedAt: Date.now(),
      },
      teacherLine: line,
      teacherMood: 'speaking',
      cameraShot: 'medium',
    });
    speak(line);
  },

  replayRound: () => {
    const r = get().round;
    if (!r) return;
    get().beginRound(r.mode, r.mode === 'chapter' ? r.questions[0]?.chapter : undefined);
  },

  practiseWeak: () => {
    const { progress, settings } = get();
    const allowed = chaptersFor(settings.session, settings.scope).map((c) => c.id);
    const weak = Object.entries(progress.byChapter)
      .filter(([id, s]) => s.attempted > 0 && s.correct / s.attempted < 0.6 && allowed.includes(id))
      .map(([id]) => id);
    if (weak.length === 0) {
      get().pushToast({
        title: 'No weak chapters yet',
        body: 'Play a round first — your performance map will appear here.',
        icon: '🌱',
      });
      return;
    }
    const chapterId = weak[Math.floor(Math.random() * weak.length)];
    get().beginRound('chapter', chapterId);
  },

  resetProgress: () => {
    const p = clearProgress();
    saveProgress(p);
    set({ progress: p, usedIds: new Set(), usageByChapter: {}, newAchievements: [] });
  },

  pushToast: (t) => {
    const id = toastSeq++;
    set({ toasts: [...get().toasts, { ...t, id }] });
    window.setTimeout(() => get().dismissToast(id), 5200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

  setCameraShot: (s) => set({ cameraShot: s }),

  togglePause: () => {
    const { screen, round } = get();
    if (screen === 'playing' && round) {
      stopSpeaking();
      set({ screen: 'paused', previousScreen: 'playing' });
      sfxClick();
    } else if (screen === 'paused') {
      set({ screen: 'playing' });
      sfxClick();
    }
  },
}));

// ── Ambient audio lifecycle ──
let audioStarted = false;
export function ensureAmbientAudio() {
  if (audioStarted) return;
  audioStarted = true;
  initAudio();
  startAmbience();
  startMusic();
}
export function shutdownAudio() {
  audioStarted = false;
  stopMusic();
  stopAmbience();
}
export { sfxHover, sfxClick, sfxWhoosh };
