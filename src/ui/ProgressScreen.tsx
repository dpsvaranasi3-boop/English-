import { useGame } from '../game/store';
import { ACHIEVEMENTS } from '../game/achievements';
import { CHAPTERS, chaptersFor } from '../data/syllabus';
import { GameButton, GlassPanel, SectionTitle } from './primitives';

export function ProgressScreen() {
  const progress = useGame((s) => s.progress);
  const setScreen = useGame((s) => s.setScreen);
  const settings = useGame((s) => s.settings);

  const accuracy = progress.totalAnswered > 0 ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100) : 0;
  const unlocked = progress.achievements.unlocked;
  const activeChapters = chaptersFor(settings.session, settings.scope);

  const mastered = CHAPTERS.filter((c) => (progress.byChapter[c.id]?.correct ?? 0) > 0).length;

  const stats = [
    { label: 'Games played', value: progress.gamesPlayed },
    { label: 'Questions answered', value: progress.totalAnswered },
    { label: 'Lifetime accuracy', value: `${accuracy}%` },
    { label: 'Lifetime score', value: progress.totalScore },
    { label: 'Best round score', value: progress.bestScore },
    { label: 'Best streak', value: progress.bestStreak },
    { label: 'Perfect rounds', value: progress.perfectRounds },
    { label: 'Chapters mastered', value: `${mastered}/${CHAPTERS.length}` },
  ];

  const diffs: { key: 'easy' | 'medium' | 'hard'; label: string; color: string }[] = [
    { key: 'easy', label: 'Easy', color: 'bg-emerald-400' },
    { key: 'medium', label: 'Medium', color: 'bg-amber-400' },
    { key: 'hard', label: 'Hard', color: 'bg-rose-400' },
  ];

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-navy-950/82 backdrop-blur-[3px]">
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <SectionTitle sub="Your journey to English mastery">My Progress</SectionTitle>

        {/* Stats grid */}
        <div className="grid animate-slide-up grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <GlassPanel key={s.label} className="p-3.5 text-center">
              <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-ivory-200/60">{s.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-ivory-50">{s.value}</p>
            </GlassPanel>
          ))}
        </div>

        {/* Difficulty breakdown */}
        <GlassPanel className="mt-5 p-5">
          <h3 className="font-display text-lg font-semibold text-ivory-50">Accuracy by Difficulty</h3>
          <div className="mt-3 space-y-3">
            {diffs.map((d) => {
              const s = progress.byDifficulty[d.key];
              const pct = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0;
              return (
                <div key={d.key}>
                  <div className="mb-1 flex justify-between font-ui text-[11px] uppercase tracking-wider">
                    <span className="text-ivory-200/80">{d.label}</span>
                    <span className="text-gold-300">
                      {s.correct}/{s.attempted} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full ${d.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassPanel>

        {/* Chapter map */}
        <GlassPanel className="mt-5 p-5">
          <h3 className="font-display text-lg font-semibold text-ivory-50">Chapter Map</h3>
          <p className="font-ui text-[11px] text-ivory-200/60">Green = answered correctly at least once · Gold = in your current scope</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CHAPTERS.map((c) => {
              const stat = progress.byChapter[c.id];
              const inScope = activeChapters.some((a) => a.id === c.id);
              const done = (stat?.correct ?? 0) > 0;
              return (
                <div
                  key={c.id}
                  title={c.title}
                  className={`rounded-lg border px-2.5 py-2 ${
                    done
                      ? 'border-emerald-400/50 bg-emerald-500/12'
                      : inScope
                        ? 'border-gold-500/30 bg-gold-500/8'
                        : 'border-white/8 bg-white/[0.03] opacity-50'
                  }`}
                >
                  <p className="truncate font-ui text-[11.5px] font-semibold text-ivory-100">{c.title}</p>
                  <p className="font-ui text-[10px] text-ivory-200/60">
                    {stat ? `${stat.correct}/${stat.attempted} correct` : inScope ? 'not attempted' : 'out of scope'}
                  </p>
                </div>
              );
            })}
          </div>
        </GlassPanel>

        {/* Achievements */}
        <GlassPanel className="mt-5 p-5">
          <h3 className="font-display text-lg font-semibold text-ivory-50">
            Achievements · {Object.keys(unlocked).length}/{ACHIEVEMENTS.length}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a) => {
              const has = Boolean(unlocked[a.id]);
              return (
                <div
                  key={a.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 ${
                    has ? 'border-gold-400/60 bg-gold-500/12' : 'border-white/8 bg-white/[0.03] opacity-60'
                  }`}
                >
                  <span className={`text-2xl ${has ? '' : 'grayscale'}`}>{a.icon}</span>
                  <div>
                    <p className={`font-ui text-[13px] font-bold ${has ? 'text-gold-100' : 'text-ivory-100'}`}>{a.name}</p>
                    <p className="font-ui text-[11px] leading-snug text-ivory-200/65">{a.description}</p>
                  </div>
                  {has && <span className="ml-auto text-emerald-300">✓</span>}
                </div>
              );
            })}
          </div>
        </GlassPanel>

        <div className="mt-6 pb-8">
          <GameButton onClick={() => setScreen('menu')}>← Back to Menu</GameButton>
        </div>
      </div>
    </div>
  );
}
