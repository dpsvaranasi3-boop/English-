import { useEffect } from 'react';
import { useGame } from '../game/store';
import { GameButton, GlassPanel } from './primitives';
import { stopSpeaking } from '../game/speech';

export function PauseMenu() {
  const togglePause = useGame((s) => s.togglePause);
  const setScreen = useGame((s) => s.setScreen);
  const round = useGame((s) => s.round);

  useEffect(() => {
    stopSpeaking();
  }, []);

  const quitToMenu = () => {
    useGame.setState({ round: null, screen: 'menu' });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-6 backdrop-blur-sm">
      <GlassPanel gold className="w-full max-w-sm animate-scale-in p-6 text-center">
        <span className="font-ui text-[10px] uppercase tracking-[0.34em] text-gold-300">Game Paused</span>
        <h2 className="mt-2 font-display text-3xl font-bold text-ivory-50 text-shadow-deep">PAUSED</h2>
        {round && (
          <p className="mt-2 font-ui text-[12px] text-ivory-200/70">
            Question {round.index + 1} of {round.questions.length} · {round.score} points
          </p>
        )}
        <div className="mt-5 space-y-2.5">
          <GameButton onClick={togglePause}>▶ Resume</GameButton>
          <GameButton variant="ghost" onClick={() => setScreen('settings')}>
            ⚙ Settings
          </GameButton>
          <GameButton variant="ghost" onClick={quitToMenu}>
            🏠 Quit to Main Menu
          </GameButton>
        </div>
        <p className="mt-4 font-ui text-[10px] uppercase tracking-[0.2em] text-ivory-200/50">Press Esc to resume</p>
      </GlassPanel>
    </div>
  );
}
