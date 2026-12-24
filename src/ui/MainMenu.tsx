import { useGame } from '../game/store';
import { GameButton, KeyHint } from './primitives';
import { countPyqs } from '../data/questions';

const MENU_ITEMS = [
  { id: 'start', label: 'Start Game', icon: '▶' },
  { id: 'difficulty', label: 'Select Difficulty', icon: '◆' },
  { id: 'chapter', label: 'Chapter-wise Practice', icon: '📖' },
  { id: 'pyq', label: 'Previous Year Questions', icon: '🏆' },
  { id: 'progress', label: 'My Progress', icon: '📊' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
  { id: 'exit', label: 'Exit Game', icon: '✕' },
] as const;

export function MainMenu() {
  const setScreen = useGame((s) => s.setScreen);
  const beginRound = useGame((s) => s.beginRound);
  const progress = useGame((s) => s.progress);

  const handle = (id: (typeof MENU_ITEMS)[number]['id']) => {
    switch (id) {
      case 'start':
        setScreen('difficulty');
        break;
      case 'difficulty':
        setScreen('difficulty');
        break;
      case 'chapter':
        setScreen('chapter-select');
        break;
      case 'pyq':
        beginRound('pyq');
        break;
      case 'progress':
        setScreen('progress');
        break;
      case 'settings':
        setScreen('settings');
        break;
      case 'exit':
        setScreen('exit');
        break;
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-stretch">
      {/* Left: title block */}
      <div className="pointer-events-auto flex w-full flex-col justify-center px-6 sm:px-12 lg:w-[52%] lg:px-16">
        <div className="animate-slide-up">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-400" />
            <span className="font-ui text-[10px] uppercase tracking-[0.42em] text-gold-300">CBSE Class X · English Language &amp; Literature</span>
          </div>
          <h1 className="font-display text-5xl font-bold leading-[1.04] tracking-wide text-ivory-50 text-shadow-deep sm:text-6xl lg:text-7xl">
            ENGLISH
            <br />
            <span className="bg-gradient-to-r from-gold-100 via-gold-300 to-gold-500 bg-clip-text text-transparent text-shadow-gold">
              MASTERY
            </span>
          </h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="h-px w-8 bg-gold-500/70" />
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.36em] text-ivory-100/90 sm:text-sm">
              The Classroom Challenge
            </p>
          </div>
          <p className="mt-5 max-w-md font-display text-sm italic leading-relaxed text-ivory-200/75 sm:text-base">
            “Step inside a real classroom. Mrs. Anushree Agrawal is waiting to examine you —
            across every chapter of First Flight and Footprints Without Feet.”
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3 animate-fade-in">
          <span className="hud-chip">{progress.totalAnswered} answered</span>
          <span className="hud-chip">Best {progress.bestScore}</span>
          <span className="hud-chip">{countPyqs()} PYQs</span>
        </div>
      </div>

      {/* Right: menu buttons */}
      <div className="pointer-events-auto hidden w-[48%] items-center justify-start px-4 lg:flex">
        <div className="glass w-full max-w-sm animate-slide-up rounded-2xl p-4" style={{ animationDelay: '120ms' }}>
          <div className="mb-3 flex items-center justify-between px-2">
            <span className="font-ui text-[10px] uppercase tracking-[0.3em] text-gold-300/90">Main Menu</span>
            <span className="font-ui text-[10px] tracking-widest text-ivory-200/50">v1.0</span>
          </div>
          <nav className="flex flex-col gap-2">
            {MENU_ITEMS.map((item, i) => (
              <GameButton
                key={item.id}
                variant={i === 0 ? 'primary' : 'ghost'}
                className="!justify-start !px-4 !py-3 text-left"
                onClick={() => handle(item.id)}
              >
                <span className="w-5 text-center text-base">{item.icon}</span>
                <span className="flex-1 !tracking-[0.14em]">{item.label}</span>
                {item.id === 'start' && <KeyHint keys={['Enter']} />}
              </GameButton>
            ))}
          </nav>
          <p className="mt-3 px-2 font-ui text-[10px] leading-relaxed text-ivory-200/50">
            Keys: <KeyHint keys={['1', '2', '3', '4']} /> or <KeyHint keys={['A', 'B', 'C', 'D']} /> to answer ·{' '}
            <KeyHint keys={['Esc']} /> to pause
          </p>
        </div>
      </div>

      {/* Mobile menu (below title) */}
      <div className="pointer-events-auto absolute inset-x-4 bottom-4 z-10 grid grid-cols-2 gap-2 lg:hidden">
        {MENU_ITEMS.map((item) => (
          <GameButton key={item.id} variant="ghost" className="!py-2.5 !text-[10px]" onClick={() => handle(item.id)}>
            <span>{item.label}</span>
          </GameButton>
        ))}
      </div>
    </div>
  );
}
