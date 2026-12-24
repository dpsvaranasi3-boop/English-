import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '../game/store';
import { chapterById, bookLabel } from '../data/syllabus';
import { sourceLabel } from '../data/types';
import { GameButton, KeyHint } from './primitives';

const AUTO_ADVANCE_MS = 6500;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function HUD() {
  const round = useGame((s) => s.round);
  const teacherLine = useGame((s) => s.teacherLine);
  const subtitles = useGame((s) => s.subtitleVisible);
  const selectAnswer = useGame((s) => s.selectAnswer);
  const advance = useGame((s) => s.advance);
  const togglePause = useGame((s) => s.togglePause);

  const [countdown, setCountdown] = useState(1);
  const timerRef = useRef<number | null>(null);

  const question = round?.questions[round.index];
  const revealed = round?.phase === 'revealed';
  const selected = round?.selected ?? null;
  const chapter = question ? chapterById(question.chapter) : undefined;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Auto-advance after reveal
  useEffect(() => {
    if (!revealed) {
      setCountdown(1);
      clearTimer();
      return;
    }
    const start = Date.now();
    const tick = window.setInterval(() => {
      const left = 1 - (Date.now() - start) / AUTO_ADVANCE_MS;
      setCountdown(Math.max(0, left));
    }, 80);
    timerRef.current = window.setTimeout(() => {
      advance();
      window.clearInterval(tick);
    }, AUTO_ADVANCE_MS);
    return () => {
      window.clearInterval(tick);
      clearTimer();
    };
  }, [revealed, round?.index, advance]);

  const doAdvance = useCallback(() => {
    if (!revealed) return;
    clearTimer();
    setCountdown(0);
    advance();
  }, [revealed, advance]);

  // Keyboard controls — HUD is the single owner of Escape during play/pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const screen = useGame.getState().screen;
      if (key === 'escape') {
        if (screen === 'playing' || screen === 'paused') togglePause();
        return;
      }
      if (screen !== 'playing') return; // ignore answers while paused
      if (revealed) {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          doAdvance();
        }
        return;
      }
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (key in map) {
        e.preventDefault();
        selectAnswer(map[key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revealed, selectAnswer, doAdvance, togglePause]);

  if (!round || !question) return null;

  const total = round.questions.length;
  const current = round.index + 1;
  const correctCount = round.answers.filter((a) => a.isCorrect).length;
  const wrongCount = round.answers.length - correctCount;
  const progressPct = ((round.index + (revealed ? 1 : 0)) / total) * 100;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col">
      {/* ── Top bar ── */}
      <div className="flex items-start justify-between gap-2 p-3 sm:p-4">
        {/* left */}
        <div className="pointer-events-auto animate-slide-down space-y-1.5">
          <div className="hud-chip max-w-[46vw] truncate sm:max-w-none">
            📖 {chapter?.title ?? 'Mixed Syllabus'}
          </div>
          <div className="hud-chip !border-gold-500/40 !text-gold-100">
            Q {current} / {total} · {round.label}
          </div>
        </div>

        {/* center progress */}
        <div className="hidden flex-1 animate-slide-down pt-1 sm:block">
          <div className="mx-auto max-w-xl">
            <div className="mb-1 flex justify-between font-ui text-[10px] uppercase tracking-[0.24em] text-ivory-200/70">
              <span>{chapter ? bookLabel(chapter.book) : 'Full syllabus'}</span>
              <span>{Math.round(progressPct)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full border border-white/10 bg-navy-950/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-100 transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* right */}
        <div className="pointer-events-auto flex animate-slide-down flex-col items-end gap-1.5">
          <div className="hud-chip !border-gold-500/50 !text-gold-100">⭐ {round.score} pts</div>
          <div className="flex gap-1.5">
            <span className="hud-chip !border-emerald-500/40 !text-emerald-200">✔ {correctCount}</span>
            <span className="hud-chip !border-rose-500/40 !text-rose-200">✘ {wrongCount}</span>
          </div>
          {round.streak >= 2 && (
            <span className="hud-chip animate-breathe !border-orange-400/60 !text-orange-200">
              🔥 {round.streak} streak
            </span>
          )}
        </div>
      </div>

      {/* mobile progress */}
      <div className="px-3 sm:hidden">
        <div className="h-1.5 overflow-hidden rounded-full border border-white/10 bg-navy-950/80">
          <div className="h-full bg-gradient-to-r from-gold-600 to-gold-300" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* ── Centre: question card ── */}
      <div className="flex flex-1 items-start justify-center px-3 pt-2 sm:pt-4">
        <div
          key={question.id}
          className="glass pointer-events-auto w-full max-w-3xl animate-scale-in rounded-2xl p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-1 font-ui text-[10px] font-bold uppercase tracking-[0.14em] ${
                question.difficulty === 'easy'
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : question.difficulty === 'medium'
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                    : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
              }`}
            >
              {question.difficulty}
            </span>
            <span
              className={`rounded-md border px-2 py-1 font-ui text-[10px] font-bold uppercase tracking-[0.14em] ${
                question.source.kind === 'pyq'
                  ? 'border-gold-500/60 bg-gold-500/15 text-gold-100'
                  : 'border-white/20 bg-white/5 text-ivory-200/80'
              }`}
            >
              {sourceLabel(question)}
            </span>
            {question.tag && (
              <span className="rounded-md border border-white/15 bg-white/5 px-2 py-1 font-ui text-[10px] uppercase tracking-wider text-ivory-200/70">
                {question.tag}
              </span>
            )}
          </div>

          {question.extract && (
            <div className="mb-3 rounded-xl border-l-2 border-gold-500/70 bg-black/30 p-3 font-display text-sm italic leading-relaxed text-ivory-100/90">
              “{question.extract}”
            </div>
          )}

          <h2 className="font-display text-lg font-semibold leading-snug text-ivory-50 text-shadow-deep sm:text-xl">
            {question.question}
          </h2>

          {/* Options */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {question.options.map((opt, i) => {
              const isSelected = selected === i;
              const isCorrect = question.answer === i;
              let cls =
                'border-white/12 bg-white/[0.05] hover:border-gold-400/60 hover:bg-gold-500/10';
              if (revealed) {
                if (isCorrect) cls = 'border-emerald-400/80 bg-emerald-500/20 shadow-[0_0_24px_-8px_rgba(52,211,153,0.8)]';
                else if (isSelected) cls = 'border-rose-400/80 bg-rose-500/20 shadow-[0_0_24px_-8px_rgba(244,63,94,0.8)]';
                else cls = 'border-white/8 bg-white/[0.03] opacity-55';
              }
              return (
                <button
                  key={i}
                  disabled={revealed}
                  onClick={() => selectAnswer(i)}
                  className={`group flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${cls} ${
                    !revealed ? 'cursor-pointer active:scale-[0.985]' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-ui text-xs font-bold ${
                      revealed && isCorrect
                        ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100'
                        : revealed && isSelected
                          ? 'border-rose-300 bg-rose-400/25 text-rose-100'
                          : 'border-gold-500/40 bg-gold-500/10 text-gold-200 group-hover:bg-gold-500/25'
                    }`}
                  >
                    {revealed && isCorrect ? '✓' : revealed && isSelected ? '✗' : OPTION_LETTERS[i]}
                  </span>
                  <span className="font-ui text-[13.5px] leading-snug text-ivory-100 sm:text-sm">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Post-answer explanation */}
          {revealed && (
            <div className="mt-4 animate-slide-up rounded-xl border border-white/10 bg-black/35 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-2.5 py-1 font-ui text-[11px] font-bold uppercase tracking-wider ${
                    selected === question.answer ? 'bg-emerald-500/25 text-emerald-100' : 'bg-rose-500/25 text-rose-100'
                  }`}
                >
                  {selected === question.answer ? 'Correct +100' : 'Incorrect'}
                </span>
                <span className="font-ui text-[11px] uppercase tracking-wider text-gold-200">
                  Answer: {OPTION_LETTERS[question.answer]}. {question.options[question.answer]}
                </span>
              </div>
              <p className="mt-2 font-ui text-[13px] leading-relaxed text-ivory-100/85">{question.explanation}</p>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="font-ui text-[10px] uppercase tracking-[0.18em] text-ivory-200/50">
                  {question.source.note ?? 'Original board-style question'}
                </span>
                <div className="flex items-center gap-2">
                  <div className="relative h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="absolute inset-y-0 left-0 bg-gold-400"
                      style={{ width: `${countdown * 100}%`, transition: 'width 80ms linear' }}
                    />
                  </div>
                  <GameButton onClick={doAdvance} variant="gold" className="!px-4 !py-2 !text-[11px]">
                    {round.index === total - 1 ? 'Finish' : 'Next'} <KeyHint keys={['Enter']} />
                  </GameButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom: teacher dialogue subtitle ── */}
      <div className="px-3 pb-3 sm:px-4 sm:pb-4">
        {subtitles && (
          <div className="mx-auto mb-2.5 max-w-2xl animate-fade-in rounded-xl border border-white/10 bg-navy-950/85 px-4 py-2.5 text-center backdrop-blur-md">
            <span className="font-ui text-[10px] uppercase tracking-[0.26em] text-gold-300">Mrs. Anushree Agrawal</span>
            <p className="mt-0.5 font-display text-sm italic leading-snug text-ivory-50 sm:text-base">“{teacherLine}”</p>
          </div>
        )}
        <div className="flex items-center justify-center gap-3">
          <span className="font-ui text-[10px] uppercase tracking-[0.2em] text-ivory-200/50">
            {revealed ? 'Press Enter for next question' : 'Answer with keys'}
          </span>
          <KeyHint keys={revealed ? ['Enter'] : ['1', '2', '3', '4']} />
        </div>
      </div>
    </div>
  );
}
