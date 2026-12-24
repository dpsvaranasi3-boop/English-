import { useEffect, useState } from 'react';

export function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('Preparing the classroom…');

  useEffect(() => {
    const phases = [
      'Preparing the classroom…',
      'Arranging desks and books…',
      'Waking up Mrs. Agrawal…',
      'Polishing the blackboard…',
      'Loading question bank…',
      'Calibrating sunlight…',
      'Almost ready…',
    ];
    let p = 0;
    const id = window.setInterval(() => {
      p = Math.min(100, p + 4 + Math.random() * 9);
      setProgress(p);
      setPhase(phases[Math.min(phases.length - 1, Math.floor((p / 100) * phases.length))]);
      if (p >= 100) {
        window.clearInterval(id);
        window.setTimeout(onDone, 450);
      }
    }, 130);
    return () => window.clearInterval(id);
  }, [onDone]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-navy-950">
      <div className="grain" aria-hidden />
      <div className="animate-slide-down text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 animate-breathe items-center justify-center rounded-2xl border border-gold-500/50 bg-gold-500/10 shadow-gold-sm">
          <span className="font-display text-4xl text-gold-300 text-shadow-gold">E</span>
        </div>
        <h1 className="font-display text-4xl font-bold tracking-[0.14em] text-ivory-50 text-shadow-deep sm:text-5xl">
          ENGLISH MASTERY
        </h1>
        <p className="mt-2 font-ui text-[11px] uppercase tracking-[0.42em] text-gold-300">The Classroom Challenge</p>
      </div>

      <div className="mt-12 w-72 sm:w-96">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-100 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between font-ui text-[11px] uppercase tracking-[0.2em] text-ivory-200/70">
          <span>{phase}</span>
          <span className="text-gold-300">{Math.round(progress)}%</span>
        </div>
      </div>

      <p className="mt-10 max-w-md px-6 text-center font-ui text-[11px] leading-relaxed tracking-wide text-ivory-200/40">
        CBSE Class X · English Language & Literature · First Flight &amp; Footprints Without Feet
      </p>
    </div>
  );
}
