import { useMemo } from 'react';
import { useGame } from '../game/store';
import { chapterById } from '../data/syllabus';
import { GameButton, GlassPanel, SectionTitle } from './primitives';

function rankFor(accuracy: number, total: number): { rank: string; icon: string; note: string } {
  if (total >= 10 && accuracy === 1) return { rank: 'PERFECT', icon: '👑', note: 'Flawless round — English Master energy!' };
  if (accuracy >= 0.9) return { rank: 'DISTINCTION', icon: '🏅', note: 'Outstanding command of the syllabus.' };
  if (accuracy >= 0.75) return { rank: 'TOPPER', icon: '🎓', note: 'Strong performance — polish the gaps.' };
  if (accuracy >= 0.6) return { rank: 'SCHOLAR', icon: '📗', note: 'Good going. Revise the weaker chapters.' };
  if (accuracy >= 0.4) return { rank: 'Learner', icon: '📘', note: 'Solid foundation — more practice will lift you.' };
  return { rank: 'NOVICE', icon: '📙', note: 'Start with chapter-wise practice to build confidence.' };
}

export function Results() {
  const round = useGame((s) => s.round);
  const progress = useGame((s) => s.progress);
  const teacherLine = useGame((s) => s.teacherLine);
  const beginRound = useGame((s) => s.beginRound);
  const practiseWeak = useGame((s) => s.practiseWeak);
  const setScreen = useGame((s) => s.setScreen);
  const newAchievements = useGame((s) => s.newAchievements);
  const subtitles = useGame((s) => s.subtitleVisible);

  const stats = useMemo(() => {
    if (!round) return null;
    const total = round.answers.length;
    const correct = round.answers.filter((a) => a.isCorrect).length;
    const wrong = total - correct;
    const accuracy = total > 0 ? correct / total : 0;
    const seconds = Math.round(round.timeTakenMs / 1000);

    const byChapter = new Map<string, { correct: number; total: number }>();
    for (const a of round.answers) {
      const e = byChapter.get(a.chapter) ?? { correct: 0, total: 0 };
      e.total += 1;
      if (a.isCorrect) e.correct += 1;
      byChapter.set(a.chapter, e);
    }
    const chapters = [...byChapter.entries()].map(([id, v]) => ({ id, ...v, pct: v.correct / v.total }));
    const sorted = [...chapters].sort((a, b) => b.pct - a.pct);
    const strong = sorted.filter((c) => c.pct >= 0.7).slice(0, 4);
    const weak = [...sorted].reverse().filter((c) => c.pct < 0.7).slice(0, 4);

    return {
      total,
      correct,
      wrong,
      accuracy,
      seconds,
      minutes: Math.floor(seconds / 60),
      secs: seconds % 60,
      chapters,
      strong,
      weak,
      rank: rankFor(accuracy, total),
    };
  }, [round]);

  if (!round || !stats) return null;

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-navy-950/75 backdrop-blur-[3px]">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <div className="animate-slide-down text-center">
          <p className="font-ui text-[11px] uppercase tracking-[0.44em] text-gold-300">{round.label}</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-wide text-ivory-50 text-shadow-deep sm:text-5xl">
            EXAMINATION COMPLETED
          </h1>
        </div>

        {/* Teacher's closing line */}
        {subtitles && (
          <GlassPanel gold className="mx-auto mt-5 max-w-2xl animate-scale-in p-4 text-center">
            <span className="font-ui text-[10px] uppercase tracking-[0.3em] text-gold-300">Mrs. Anushree Agrawal</span>
            <p className="mt-1 font-display text-sm italic leading-relaxed text-ivory-50 sm:text-base">“{teacherLine}”</p>
          </GlassPanel>
        )}

        {/* Headline stats */}
        <div className="mt-6 grid animate-slide-up grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Player Score', value: `${round.score}`, sub: 'points', gold: true },
            { label: 'Accuracy', value: `${Math.round(stats.accuracy * 100)}%`, sub: `${stats.correct}/${stats.total} correct` },
            { label: 'Time Taken', value: `${stats.minutes}:${String(stats.secs).padStart(2, '0')}`, sub: 'mm:ss' },
            { label: 'Best Streak', value: `${round.bestStreak}`, sub: 'consecutive' },
          ].map((s) => (
            <GlassPanel key={s.label} gold={s.gold} className={`p-4 text-center ${s.gold ? '' : ''}`}>
              <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-ivory-200/60">{s.label}</p>
              <p className={`mt-1 font-display text-3xl font-bold ${s.gold ? 'text-gold-300 text-shadow-gold' : 'text-ivory-50'}`}>
                {s.value}
              </p>
              <p className="font-ui text-[10px] uppercase tracking-wider text-ivory-200/50">{s.sub}</p>
            </GlassPanel>
          ))}
        </div>

        {/* Rank */}
        <div className="mt-4 flex animate-scale-in items-center justify-center gap-4">
          <GlassPanel className="flex items-center gap-4 px-6 py-3">
            <span className="text-4xl">{stats.rank.icon}</span>
            <div className="text-left">
              <p className="font-ui text-[10px] uppercase tracking-[0.24em] text-ivory-200/60">Performance Rank</p>
              <p className="font-display text-2xl font-bold tracking-wider text-gold-300">{stats.rank.rank}</p>
              <p className="font-ui text-[11px] text-ivory-200/70">{stats.rank.note}</p>
            </div>
          </GlassPanel>
        </div>

        {/* Achievements unlocked this round */}
        {newAchievements.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2 animate-slide-up">
            {newAchievements.map((id) => {
              const def = ACHIEVEMENT_MAP[id];
              if (!def) return null;
              return (
                <span key={id} className="glass-gold rounded-full px-4 py-2 font-ui text-xs font-semibold text-gold-100">
                  {def.icon} Unlocked: {def.name}
                </span>
              );
            })}
          </div>
        )}

        {/* Chapter-wise performance */}
        <GlassPanel className="mt-6 p-5">
          <h3 className="font-display text-lg font-semibold text-ivory-50">Chapter-wise Performance</h3>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {stats.chapters.map((c) => {
              const def = chapterById(c.id);
              return (
                <div key={c.id} className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-ui text-[12.5px] text-ivory-100">{def?.title ?? c.id}</span>
                    <span className={`font-ui text-[11px] font-bold ${c.pct >= 0.7 ? 'text-emerald-300' : c.pct >= 0.5 ? 'text-amber-300' : 'text-rose-300'}`}>
                      {c.correct}/{c.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${c.pct >= 0.7 ? 'bg-emerald-400' : c.pct >= 0.5 ? 'bg-amber-400' : 'bg-rose-400'}`}
                      style={{ width: `${c.pct * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3">
              <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-emerald-200">Strongest chapters</p>
              <p className="mt-1 font-ui text-[13px] text-ivory-100">
                {stats.strong.length > 0 ? stats.strong.map((c) => chapterById(c.id)?.title ?? c.id).join(' · ') : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3">
              <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-rose-200">Needs more practice</p>
              <p className="mt-1 font-ui text-[13px] text-ivory-100">
                {stats.weak.length > 0 ? stats.weak.map((c) => chapterById(c.id)?.title ?? c.id).join(' · ') : 'None this round — keep it up!'}
              </p>
            </div>
          </div>
        </GlassPanel>

        {/* Lifetime progress snippet */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Games played', progress.gamesPlayed],
            ['Lifetime accuracy', `${progress.totalAnswered ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100) : 0}%`],
            ['Lifetime score', progress.totalScore],
            ['Achievements', `${Object.keys(progress.achievements.unlocked).length}/7`],
          ].map(([l, v]) => (
            <div key={String(l)} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
              <p className="font-ui text-[10px] uppercase tracking-wider text-ivory-200/60">{l}</p>
              <p className="mt-0.5 font-display text-xl font-bold text-ivory-50">{v}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-7 grid animate-slide-up grid-cols-1 gap-3 pb-6 sm:grid-cols-4">
          <GameButton onClick={() => beginRound(round.mode, round.mode === 'chapter' ? round.questions[0]?.chapter : undefined)}>
            ▶ Play Again
          </GameButton>
          <GameButton variant="ghost" onClick={() => setScreen('review')}>
            🔍 Review Mistakes
          </GameButton>
          <GameButton variant="ghost" onClick={practiseWeak}>
            🎯 Practise Weak Chapters
          </GameButton>
          <GameButton variant="ghost" onClick={() => setScreen('menu')}>
            🏠 Main Menu
          </GameButton>
        </div>
      </div>
    </div>
  );
}

import { ACHIEVEMENTS } from '../game/achievements';
const ACHIEVEMENT_MAP: Record<string, (typeof ACHIEVEMENTS)[number]> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

export { SectionTitle };
