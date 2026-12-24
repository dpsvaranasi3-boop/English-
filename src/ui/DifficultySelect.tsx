import { useState } from 'react';
import { useGame } from '../game/store';
import { GameButton, GlassPanel, SectionTitle } from './primitives';
import { sfxWhoosh } from '../game/audio';
import type { Difficulty } from '../data/types';

interface DiffCard {
  id: Difficulty;
  eyebrow: string;
  title: string;
  accent: string;
  glow: string;
  border: string;
  icon: string;
  points: string[];
}

const CARDS: DiffCard[] = [
  {
    id: 'easy',
    eyebrow: 'Level 01',
    title: 'EASY',
    accent: 'from-emerald-400/25 to-emerald-900/30',
    glow: 'shadow-[0_0_50px_-12px_rgba(52,211,153,0.55)]',
    border: 'border-emerald-400/45',
    icon: '🌱',
    points: [
      'NCERT-based direct questions',
      'Character identification',
      'Basic chapter understanding',
      'Simple MCQs',
      'Basic literary concepts',
    ],
  },
  {
    id: 'medium',
    eyebrow: 'Level 02',
    title: 'MEDIUM',
    accent: 'from-amber-400/25 to-amber-900/30',
    glow: 'shadow-[0_0_50px_-12px_rgba(251,191,36,0.55)]',
    border: 'border-amber-400/50',
    icon: '⚖️',
    points: [
      'Actual CBSE PYQ-style questions',
      'Extract-based questions',
      'Character analysis & themes',
      'Inference-based questions',
      'Competency-based questions',
    ],
  },
  {
    id: 'hard',
    eyebrow: 'Level 03',
    title: 'HARD',
    accent: 'from-rose-500/25 to-rose-950/40',
    glow: 'shadow-[0_0_50px_-12px_rgba(244,63,94,0.55)]',
    border: 'border-rose-400/50',
    icon: '🔥',
    points: [
      'Challenging board-level questions',
      'Assertion & reasoning',
      'Deep literary interpretation',
      'Tricky distractor options',
      'Application-based questions',
    ],
  },
];

export function DifficultySelect() {
  const beginRound = useGame((s) => s.beginRound);
  const setScreen = useGame((s) => s.setScreen);
  const [hovered, setHovered] = useState<Difficulty | null>(null);

  const launch = (d: Difficulty) => {
    sfxWhoosh();
    beginRound('full-exam', undefined, d);
    void hovered;
  };

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-navy-950/55 backdrop-blur-[3px]">
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 py-8 sm:px-8">
        <div className="animate-slide-down">
          <SectionTitle sub="Choose your challenge">Select Difficulty</SectionTitle>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-3">
          {CARDS.map((card, i) => (
            <GlassPanel
              key={card.id}
              className={`relative flex flex-col p-6 transition-all duration-300 hover:-translate-y-1.5 ${card.glow} animate-slide-up`}
              gold={hovered === card.id}
            >
              <div className={`absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br ${card.accent} opacity-80`} />
              <span
                className={`absolute inset-0 -z-10 rounded-2xl border-2 ${card.border} ${hovered === card.id ? 'opacity-100' : 'opacity-40'} transition-opacity`}
                style={{ animationDelay: `${i * 90}ms` }}
              />
              <div className="flex items-start justify-between">
                <span className="font-ui text-[10px] uppercase tracking-[0.3em] text-gold-300/90">{card.eyebrow}</span>
                <span className="text-3xl drop-shadow-lg">{card.icon}</span>
              </div>
              <h3 className="mt-3 font-display text-4xl font-bold tracking-wider text-ivory-50 text-shadow-deep">{card.title}</h3>
              <div className={`mt-1 h-0.5 w-14 rounded ${card.id === 'easy' ? 'bg-emerald-400' : card.id === 'medium' ? 'bg-amber-400' : 'bg-rose-500'}`} />
              <ul className="mt-4 flex-1 space-y-2.5">
                {card.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 font-ui text-[13px] leading-snug text-ivory-100/85">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${card.id === 'easy' ? 'bg-emerald-400' : card.id === 'medium' ? 'bg-amber-400' : 'bg-rose-500'}`} />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                <GameButton
                  variant={card.id === 'medium' ? 'primary' : 'ghost'}
                  onMouseEnter={() => setHovered(card.id)}
                  onFocus={() => setHovered(card.id)}
                  onClick={() => launch(card.id)}
                  className="w-full"
                >
                  Play {card.title}
                </GameButton>
              </div>
              <span className="mt-3 text-center font-ui text-[10px] uppercase tracking-[0.24em] text-ivory-200/50">
                30 questions · Full Exam
              </span>
            </GlassPanel>
          ))}
        </div>

        <div className="mt-7 flex flex-col items-center gap-3 animate-fade-in sm:flex-row sm:justify-between">
          <GameButton variant="ghost" onClick={() => setScreen('menu')} className="sm:w-auto">
            ← Back to Menu
          </GameButton>
          <p className="max-w-md text-center font-ui text-[11px] leading-relaxed text-ivory-200/55 sm:text-left">
            Difficulty shapes the question mix; Teacher Challenge ramps from easy to hard automatically.
            Streaks earn bonus points beyond the base 100.
          </p>
        </div>
      </div>
    </div>
  );
}
