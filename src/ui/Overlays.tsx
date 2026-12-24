import { useGame } from '../game/store';
import { GameButton, GlassPanel } from './primitives';
import { sfxAchievement } from '../game/audio';
import { useEffect } from 'react';

export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  return (
    <div className="pointer-events-none absolute right-3 top-20 z-[60] flex w-[min(340px,84vw)] flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="glass animate-slide-down rounded-xl p-3.5">
          <p className="font-ui text-[13px] font-bold text-gold-100">
            {t.icon} {t.title}
          </p>
          <p className="mt-0.5 font-ui text-[12px] leading-snug text-ivory-100/80">{t.body}</p>
        </div>
      ))}
    </div>
  );
}

export function ExitScreen() {
  const setScreen = useGame((s) => s.setScreen);

  useEffect(() => {
    try {
      window.close();
    } catch {
      /* browsers block scripted close of non-script-opened tabs */
    }
  }, []);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-navy-950/92 p-6">
      <div className="grain" aria-hidden />
      <GlassPanel gold className="max-w-md animate-scale-in p-8 text-center">
        <span className="text-5xl">🎓</span>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-wide text-ivory-50">THANK YOU</h2>
        <p className="mt-3 font-display text-sm italic leading-relaxed text-ivory-200/85">
          “Come back any time — the classroom door is always open. Keep reading, keep writing, keep mastering English.”
        </p>
        <p className="mt-4 font-ui text-[11px] leading-relaxed text-ivory-200/60">
          Your browser may keep this tab open for safety. You can close it now, or return to the game.
        </p>
        <div className="mt-5 space-y-2.5">
          <GameButton onClick={() => setScreen('menu')}>↩ Return to Main Menu</GameButton>
          <GameButton variant="ghost" onClick={() => window.close()}>
            Close Window
          </GameButton>
        </div>
      </GlassPanel>
    </div>
  );
}

/** Celebrates newly unlocked achievements from the results screen. */
export function AchievementBanner() {
  const newAchievements = useGame((s) => s.newAchievements);
  const pushToast = useGame((s) => s.pushToast);

  useEffect(() => {
    if (newAchievements.length > 0) {
      sfxAchievement();
      pushToast({
        title: `Achievement unlocked ×${newAchievements.length}`,
        body: 'Check My Progress to see your badges.',
        icon: '🏆',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newAchievements.length]);

  return null;
}
