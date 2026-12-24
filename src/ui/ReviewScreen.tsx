import { useMemo, useState } from 'react';
import { useGame } from '../game/store';
import { chapterById } from '../data/syllabus';
import { sourceLabel } from '../data/types';
import { GameButton, GlassPanel, SectionTitle } from './primitives';

const LETTERS = ['A', 'B', 'C', 'D'];

export function ReviewScreen() {
  const round = useGame((s) => s.round);
  const setScreen = useGame((s) => s.setScreen);
  const [onlyWrong, setOnlyWrong] = useState(true);

  const items = useMemo(() => {
    if (!round) return [];
    return round.answers
      .map((a, i) => ({ ...a, qno: i + 1 }))
      .filter((a) => (onlyWrong ? !a.isCorrect : true));
  }, [round, onlyWrong]);

  if (!round) {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-navy-950/85 p-6">
        <div className="text-center">
          <p className="font-ui text-sm text-ivory-200/80">No round to review yet.</p>
          <div className="mt-4 w-56">
            <GameButton onClick={() => setScreen('menu')}>Main Menu</GameButton>
          </div>
        </div>
      </div>
    );
  }

  const wrongCount = round.answers.filter((a) => !a.isCorrect).length;

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-navy-950/80 backdrop-blur-[3px]">
      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
        <SectionTitle sub={wrongCount === 0 ? 'Perfect round — nothing to review!' : `${wrongCount} answers to revisit`}>
          Review Mistakes
        </SectionTitle>

        <div className="mb-5 flex items-center justify-center gap-2">
          <GameButton variant={onlyWrong ? 'primary' : 'ghost'} className="!px-4 !py-2 !text-[11px]" onClick={() => setOnlyWrong(true)}>
            Incorrect only
          </GameButton>
          <GameButton variant={!onlyWrong ? 'primary' : 'ghost'} className="!px-4 !py-2 !text-[11px]" onClick={() => setOnlyWrong(false)}>
            Show all
          </GameButton>
        </div>

        <div className="space-y-4 pb-8">
          {items.length === 0 && (
            <GlassPanel className="p-6 text-center">
              <p className="font-display text-lg text-ivory-50">🎉 {wrongCount === 0 ? 'You answered everything correctly!' : 'Nothing here.'}</p>
            </GlassPanel>
          )}
          {items.map((a) => {
            const q = a.question;
            const chapter = chapterById(q.chapter);
            return (
              <GlassPanel key={a.qno} className="p-4" gold={!a.isCorrect}>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="hud-chip">Q{a.qno}</span>
                  <span className="hud-chip max-w-[60%] truncate">{chapter?.title}</span>
                  <span
                    className={`rounded-md px-2 py-1 font-ui text-[10px] font-bold uppercase tracking-wider ${
                      a.isCorrect ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'
                    }`}
                  >
                    {a.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                  <span className="rounded-md border border-white/15 bg-white/5 px-2 py-1 font-ui text-[10px] uppercase tracking-wider text-ivory-200/70">
                    {sourceLabel(q)}
                  </span>
                </div>

                <p className="font-display text-[15px] font-semibold leading-snug text-ivory-50">{q.question}</p>

                <div className="mt-3 space-y-1.5">
                  {q.options.map((opt, i) => {
                    const isAns = i === q.answer;
                    const isPick = i === a.selected;
                    return (
                      <div
                        key={i}
                        className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 font-ui text-[13px] ${
                          isAns
                            ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100'
                            : isPick
                              ? 'border-rose-400/70 bg-rose-500/15 text-rose-100'
                              : 'border-white/8 bg-white/[0.03] text-ivory-100/60'
                        }`}
                      >
                        <span className="font-bold">{LETTERS[i]}.</span>
                        <span className="flex-1">{opt}</span>
                        {isAns && <span className="text-emerald-300">✓</span>}
                        {isPick && !isAns && <span className="text-rose-300">your pick</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-lg border-l-2 border-gold-500/70 bg-black/30 p-3">
                  <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-gold-300">Explanation</p>
                  <p className="mt-1 font-ui text-[13px] leading-relaxed text-ivory-100/90">{q.explanation}</p>
                </div>
              </GlassPanel>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 pb-8 sm:flex-row">
          <GameButton onClick={() => setScreen('results')} className="sm:flex-1">
            ← Back to Results
          </GameButton>
          <GameButton variant="ghost" onClick={() => setScreen('menu')} className="sm:flex-1">
            Main Menu
          </GameButton>
        </div>
      </div>
    </div>
  );
}
