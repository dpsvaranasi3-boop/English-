import { useGame, type GraphicsQuality } from '../game/store';
import { SYLLABUS_SESSIONS, BOOK_SCOPES, type BookScope } from '../data/syllabus';
import { GameButton, GlassPanel, SectionTitle } from './primitives';
import { isSpeechSupported } from '../game/speech';

const GRAPHICS: { id: GraphicsQuality; label: string; desc: string }[] = [
  { id: 'low', label: 'Low', desc: 'No shadows · light dust · 0.75× resolution' },
  { id: 'medium', label: 'Medium', desc: '1024 shadows · soft dust · 1–1.5×' },
  { id: 'high', label: 'High', desc: '2048 shadows · full atmosphere · 1–2×' },
  { id: 'ultra', label: 'Ultra', desc: '4096 shadows · dense particles · 2.5×' },
];

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-1.5 flex justify-between font-ui text-[11px] uppercase tracking-[0.16em] text-ivory-200/75">
        <span>{label}</span>
        <span className="text-gold-300">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#c99a3b]"
      />
    </label>
  );
}

function Toggle({ label, desc, on, onChange }: { label: string; desc?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-gold-400/50"
    >
      <div>
        <p className="font-ui text-[13px] font-semibold text-ivory-100">{label}</p>
        {desc && <p className="font-ui text-[11px] text-ivory-200/60">{desc}</p>}
      </div>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-gold-500' : 'bg-white/20'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`}
        />
      </span>
    </button>
  );
}

export function SettingsScreen() {
  const settings = useGame((s) => s.settings);
  const updateSettings = useGame((s) => s.updateSettings);
  const goBack = useGame((s) => s.goBack);
  const resetProgress = useGame((s) => s.resetProgress);
  const pushToast = useGame((s) => s.pushToast);

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-navy-950/82 backdrop-blur-[3px]">
      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
        <SectionTitle sub="Graphics · Audio · Syllabus">Settings</SectionTitle>

        {/* Graphics */}
        <GlassPanel className="mb-5 p-5">
          <h3 className="mb-3 font-display text-lg font-semibold text-ivory-50">Graphics Quality</h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {GRAPHICS.map((g) => (
              <button
                key={g.id}
                onClick={() => updateSettings({ graphics: g.id })}
                className={`rounded-xl border p-3 text-center transition-all ${
                  settings.graphics === g.id
                    ? 'border-gold-400 bg-gold-500/15 shadow-gold-sm'
                    : 'border-white/12 bg-white/[0.04] hover:border-gold-400/50'
                }`}
              >
                <p className={`font-display text-base font-bold ${settings.graphics === g.id ? 'text-gold-200' : 'text-ivory-100'}`}>
                  {g.label}
                </p>
                <p className="mt-1 font-ui text-[10px] leading-snug text-ivory-200/60">{g.desc}</p>
              </button>
            ))}
          </div>
        </GlassPanel>

        {/* Audio */}
        <GlassPanel className="mb-5 space-y-4 p-5">
          <h3 className="font-display text-lg font-semibold text-ivory-50">Audio &amp; Voice</h3>
          <Slider label="Master volume" value={settings.masterVolume} onChange={(v) => updateSettings({ masterVolume: v })} />
          <Slider label="Music" value={settings.musicVolume} onChange={(v) => updateSettings({ musicVolume: v })} />
          <Slider label="Sound effects" value={settings.sfxVolume} onChange={(v) => updateSettings({ sfxVolume: v })} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Toggle label="Mute all" desc="Silence every sound instantly" on={settings.muted} onChange={(v) => updateSettings({ muted: v })} />
            <Toggle label="Subtitles" desc="Show teacher dialogue on screen" on={settings.subtitles} onChange={(v) => updateSettings({ subtitles: v })} />
            <Toggle
              label="Teacher voice-over"
              desc={isSpeechSupported() ? 'Spoken dialogue via Indian-English TTS' : 'Not supported by this browser'}
              on={settings.voiceEnabled && isSpeechSupported()}
              onChange={(v) => updateSettings({ voiceEnabled: v })}
            />
          </div>
        </GlassPanel>

        {/* Syllabus */}
        <GlassPanel className="mb-5 p-5">
          <h3 className="mb-1 font-display text-lg font-semibold text-ivory-50">Syllabus Selection</h3>
          <p className="mb-3 font-ui text-[11px] leading-relaxed text-ivory-200/65">
            Questions are limited to the selections prescribed for your academic session. Rationalised-out chapters
            (The Hundred Dresses I &amp; II, Animals, The Hack Driver) are excluded.
          </p>

          <p className="mb-2 font-ui text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">Academic session</p>
          <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SYLLABUS_SESSIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => updateSettings({ session: s.id })}
                className={`rounded-xl border p-3.5 text-left transition-all ${
                  settings.session === s.id
                    ? 'border-gold-400 bg-gold-500/15 shadow-gold-sm'
                    : 'border-white/12 bg-white/[0.04] hover:border-gold-400/50'
                }`}
              >
                <p className={`font-ui text-[13px] font-bold ${settings.session === s.id ? 'text-gold-200' : 'text-ivory-100'}`}>
                  {s.label}
                </p>
                <p className="mt-1 font-ui text-[11px] leading-snug text-ivory-200/65">{s.description}</p>
              </button>
            ))}
          </div>

          <p className="mb-2 font-ui text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">Portions included</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {BOOK_SCOPES.map((b) => (
              <button
                key={b.id}
                onClick={() => updateSettings({ scope: b.id as BookScope })}
                className={`rounded-xl border p-3 text-center transition-all ${
                  settings.scope === b.id
                    ? 'border-gold-400 bg-gold-500/15 shadow-gold-sm'
                    : 'border-white/12 bg-white/[0.04] hover:border-gold-400/50'
                }`}
              >
                <p className={`font-ui text-[12.5px] font-semibold ${settings.scope === b.id ? 'text-gold-200' : 'text-ivory-100'}`}>
                  {b.label}
                </p>
              </button>
            ))}
          </div>
        </GlassPanel>

        {/* Danger zone */}
        <GlassPanel className="mb-6 p-5">
          <h3 className="font-display text-lg font-semibold text-ivory-50">Player Data</h3>
          <p className="mt-1 font-ui text-[11px] text-ivory-200/65">
            Progress, scores and achievements are saved locally in this browser.
          </p>
          <div className="mt-3">
            <GameButton
              variant="ghost"
              className="!inline-flex !w-auto !border-rose-400/50 !text-rose-200 hover:!bg-rose-500/15"
              onClick={() => {
                resetProgress();
                pushToast({ title: 'Progress reset', body: 'All scores and achievements were cleared.', icon: '🧹' });
              }}
            >
              Reset all progress
            </GameButton>
          </div>
        </GlassPanel>

        <div className="pb-8">
          <GameButton onClick={goBack}>← Save &amp; Back</GameButton>
        </div>
      </div>
    </div>
  );
}
