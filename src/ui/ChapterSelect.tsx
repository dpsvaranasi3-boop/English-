import { useGame } from '../game/store';
import { chaptersFor } from '../data/syllabus';
import { ALL_QUESTIONS } from '../data/questions';
import { GameButton, GlassPanel, SectionTitle } from './primitives';

export function ChapterSelect() {
  const beginRound = useGame((s) => s.beginRound);
  const setScreen = useGame((s) => s.setScreen);
  const settings = useGame((s) => s.settings);
  const progress = useGame((s) => s.progress);

  const chapters = chaptersFor(settings.session, settings.scope);
  const counts: Record<string, number> = {};
  for (const q of ALL_QUESTIONS) counts[q.chapter] = (counts[q.chapter] ?? 0) + 1;

  const ff = chapters.filter((c) => c.book === 'first-flight');
  const fw = chapters.filter((c) => c.book === 'footprints');

  const renderList = (list: typeof chapters, title: string) => (
    <div className="mb-6">
      <h3 className="mb-3 flex items-center gap-3 font-ui text-[11px] font-bold uppercase tracking-[0.28em] text-gold-300">
        <span className="h-px flex-1 bg-gradient-to-r from-gold-500/60 to-transparent" />
        {title}
        <span className="h-px flex-1 bg-gradient-to-l from-gold-500/60 to-transparent" />
      </h3>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {list.map((ch) => {
          const stat = progress.byChapter[ch.id];
          const pct = stat && stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
          return (
            <button
              key={ch.id}
              onClick={() => beginRound('chapter', ch.id)}
              onMouseEnter={() => import('../game/audio').then((m) => m.sfxHover())}
              className="group rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-400/60 hover:bg-gold-500/10 hover:shadow-gold-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold text-ivory-50">{ch.title}</p>
                  <p className="truncate font-ui text-[11px] text-ivory-200/60">{ch.author}</p>
                </div>
                <span className="shrink-0 rounded-md border border-gold-500/40 bg-gold-500/10 px-2 py-1 font-ui text-[10px] font-bold text-gold-200">
                  {counts[ch.id] ?? 0} Qs
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-ui text-[10px] uppercase tracking-wider text-ivory-200/50">
                  {ch.kind === 'poetry' ? 'Poem' : ch.kind === 'play' ? 'Drama' : ch.kind === 'supplementary' ? 'Supplementary' : 'Prose'}
                </span>
                {pct !== null ? (
                  <span className={`font-ui text-[11px] font-bold ${pct >= 70 ? 'text-emerald-300' : pct >= 50 ? 'text-amber-300' : 'text-rose-300'}`}>
                    {pct}% accuracy
                  </span>
                ) : (
                  <span className="font-ui text-[11px] text-ivory-200/40">not attempted</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-navy-950/80 backdrop-blur-[3px]">
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <SectionTitle sub="Pick any chapter from your prescribed syllabus">Chapter-wise Practice</SectionTitle>

        {/* Alternate quick modes */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <GlassPanel gold className="p-4">
            <p className="font-display text-lg font-bold text-gold-100">⚡ Quick Revision</p>
            <p className="mt-1 font-ui text-[12px] text-ivory-200/75">10 fresh questions across the whole syllabus.</p>
            <div className="mt-3">
              <GameButton className="!py-2.5 !text-[11px]" onClick={() => beginRound('quick-revision')}>
                Start · 10 Qs
              </GameButton>
            </div>
          </GlassPanel>
          <GlassPanel className="p-4">
            <p className="font-display text-lg font-bold text-ivory-50">📈 Teacher Challenge</p>
            <p className="mt-1 font-ui text-[12px] text-ivory-200/75">Difficulty ramps from easy to hard as you progress.</p>
            <div className="mt-3">
              <GameButton variant="ghost" className="!py-2.5 !text-[11px]" onClick={() => beginRound('teacher-challenge')}>
                Accept · 20 Qs
              </GameButton>
            </div>
          </GlassPanel>
          <GlassPanel className="p-4">
            <p className="font-display text-lg font-bold text-ivory-50">🏆 PYQ Challenge</p>
            <p className="mt-1 font-ui text-[12px] text-ivory-200/75">Past-board questions with their exam years.</p>
            <div className="mt-3">
              <GameButton variant="ghost" className="!py-2.5 !text-[11px]" onClick={() => beginRound('pyq')}>
                Begin · 20 Qs
              </GameButton>
            </div>
          </GlassPanel>
        </div>

        {ff.length > 0 && renderList(ff, 'Book 1 · First Flight')}
        {fw.length > 0 && renderList(fw, 'Book 2 · Footprints Without Feet')}

        <div className="pb-8">
          <GameButton variant="ghost" onClick={() => setScreen('menu')}>
            ← Back to Menu
          </GameButton>
        </div>
      </div>
    </div>
  );
}
