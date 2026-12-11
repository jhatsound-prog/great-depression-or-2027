import { Calculator, Check, Flame, Infinity as InfinityIcon, CalendarDays, Volume2, VolumeX } from 'lucide-react';

export default function Header({
  mode,
  onModeChange,
  dailyCompleted,
  dayNumber,
  endlessStreak,
  soundOn,
  onToggleSound,
  onOpenMath,
}) {
  return (
    <header className="w-full max-w-3xl mx-auto">
      {/* Art Deco Retro Game-Show Marquee */}
      <div className="marquee-frame rounded-2xl px-4 py-4 sm:px-6 sm:py-5 text-[#FFF9EB] relative overflow-hidden">
        {/* Subtle Art Deco corner ornaments */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-1.5 flex items-center justify-between text-[#E5B84B]/55 text-[10px]"
        >
          <span>◆</span>
          <span className="h-px flex-1 mx-2 bg-gradient-to-r from-[#E5B84B]/50 via-[#E5B84B]/20 to-[#E5B84B]/50" />
          <span>◆</span>
        </div>

        <div className="pt-1.5 text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#F4CA64]">
            <span>1933 Ledger</span>
            <span aria-hidden="true" className="text-[#C8921A]">
              •
            </span>
            <span className="text-emerald-300">2027 Index</span>
          </div>

          <h1 className="mt-1 font-poster text-2xl sm:text-4xl font-bold uppercase tracking-wider leading-none text-[#FFFDF7]">
            GREAT DEPRESSION{' '}
            <span className="font-display italic font-semibold lowercase text-[#F4CA64] text-xl sm:text-3xl px-0.5">
              or
            </span>{' '}
            <span className="text-emerald-300">2027</span>
          </h1>

          <p className="mt-1.5 text-xs sm:text-sm text-[#E7DAC0] max-w-lg mx-auto">
            Which era took a bigger bite out of an average paycheck?
          </p>
        </div>

        {/* Navigation & Utility Controls */}
        <div className="mt-4 pt-3.5 border-t border-[#C8921A]/30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {/* Segmented Mode Control */}
          <div
            role="tablist"
            aria-label="Game Mode"
            className="grid grid-cols-2 sm:inline-flex rounded-xl bg-[#120D08] p-1 border border-[#C8921A]/35 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'daily'}
              onClick={() => onModeChange('daily')}
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4CA64] ${
                mode === 'daily'
                  ? 'bg-gradient-to-b from-[#E3AA2F] to-[#C28812] text-[#1A1207] shadow-sm'
                  : 'text-[#DDD0B8] hover:text-white hover:bg-white/5'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Daily 5</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  mode === 'daily'
                    ? 'bg-[#1A1207]/20 text-[#1A1207]'
                    : 'bg-white/10 text-[#F4CA64]'
                }`}
              >
                #{dayNumber}
              </span>
              {dailyCompleted && (
                <span
                  title="Today's Daily 5 Completed"
                  aria-label="Completed"
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-600 text-white shrink-0"
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'endless'}
              onClick={() => onModeChange('endless')}
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${
                mode === 'endless'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-[#DDD0B8] hover:text-white hover:bg-white/5'
              }`}
            >
              <InfinityIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Endless 30</span>
              {endlessStreak > 0 && (
                <span
                  className={`inline-flex items-center gap-0.5 font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    mode === 'endless'
                      ? 'bg-slate-950/35 text-amber-200'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  <Flame className="w-2.5 h-2.5" aria-hidden="true" />
                  {endlessStreak}
                </span>
              )}
            </button>
          </div>

          {/* Right-side Utility Controls */}
          <div className="flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={onOpenMath}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/15 text-[#FFF9EB] border border-[#C8921A]/35 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4CA64]"
            >
              <Calculator className="w-3.5 h-3.5 text-[#F4CA64] shrink-0" aria-hidden="true" />
              <span>How the Math Works</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundOn}
              title={soundOn ? 'Sound effects on (click to mute)' : 'Sound effects muted (click to enable)'}
              className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-9 rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4CA64] ${
                soundOn
                  ? 'bg-[#C8921A]/20 border-[#E5B84B]/50 text-[#F4CA64] hover:bg-[#C8921A]/30'
                  : 'bg-white/5 border-white/15 text-stone-400 hover:text-stone-200 hover:bg-white/10'
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
