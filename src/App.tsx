import { useEffect } from 'react';
import { useGame } from './game/store';
import { ensureAmbientAudio } from './game/store';
import { SceneRoot } from './scene/SceneRoot';
import { LoadingScreen } from './ui/LoadingScreen';
import { MainMenu } from './ui/MainMenu';
import { DifficultySelect } from './ui/DifficultySelect';
import { ChapterSelect } from './ui/ChapterSelect';
import { HUD } from './ui/HUD';
import { Results } from './ui/Results';
import { ReviewScreen } from './ui/ReviewScreen';
import { SettingsScreen } from './ui/SettingsScreen';
import { ProgressScreen } from './ui/ProgressScreen';
import { PauseMenu } from './ui/PauseMenu';
import { Toasts, ExitScreen, AchievementBanner } from './ui/Overlays';

export default function App() {
  const screen = useGame((s) => s.screen);
  const graphics = useGame((s) => s.settings.graphics);

  // Boot: start ambient audio on first interaction (browser autoplay policy)
  useEffect(() => {
    const start = () => {
      ensureAmbientAudio();
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, []);

  // Cinematic camera shots per screen
  useEffect(() => {
    const wide = ['menu', 'difficulty', 'chapter-select', 'progress', 'exit'] as string[];
    const close = ['playing', 'results', 'review'] as string[];
    if (wide.includes(screen)) useGame.getState().setCameraShot('establishing');
    else if (close.includes(screen)) useGame.getState().setCameraShot('medium');
  }, [screen]);

  // Global keyboard shortcuts for non-gameplay screens.
  // (Escape during play/pause is owned by the HUD to avoid double toggling.)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useGame.getState();
      if (e.key === 'Escape') {
        if (['settings', 'progress', 'chapter-select', 'difficulty'].includes(st.screen)) st.goBack();
        return;
      }
      if (e.key === 'Enter' && st.screen === 'menu') {
        st.setScreen('difficulty');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="no-select relative h-full w-full overflow-hidden bg-navy-950">
      {/* 3D classroom lives behind every screen */}
      <SceneRoot quality={graphics} />

      {/* Cinematic post-processing overlays */}
      <div className="vignette" aria-hidden />
      <div className="grain" aria-hidden />

      {/* Screens */}
      {screen === 'loading' && <LoadingScreen onDone={() => useGame.setState({ screen: 'menu' })} />}
      {screen === 'menu' && <MainMenu />}
      {screen === 'difficulty' && <DifficultySelect />}
      {screen === 'chapter-select' && <ChapterSelect />}
      {(screen === 'playing' || screen === 'paused') && <HUD />}
      {screen === 'paused' && <PauseMenu />}
      {screen === 'results' && <Results />}
      {screen === 'review' && <ReviewScreen />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'progress' && <ProgressScreen />}
      {screen === 'exit' && <ExitScreen />}

      {/* Global overlays */}
      <Toasts />
      <AchievementBanner />
    </div>
  );
}
