import { Flame, Layers, Shuffle, Target, Trophy } from 'lucide-react';

export default function EndlessHud({ stats, cardNumber, totalCards = 30, onReshuffle }) {
  const accuracy =
    stats.totalPlayed > 0
      ? `${Math.round((stats.totalCorrect / stats.totalPlayed) * 100)}%`
      : '—';

  return (
    <section
      aria-label="Endless Mode Statistics"
      className="w-full max-w-3xl mx-auto rounded-xl bg-[#FFFDF7]/90 border border-stone-300/90 px-3 py-2.5 sm:px-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 flex-1">
          {/* Current Streak */}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
              stats.currentStreak >= 3
                ? 'bg-amber-100 border-amber-400 text-amber-950'
                : 'bg-stone-100/90 border-stone-200 text-stone-800'
            }`}
          >
            <Flame
              className={`w-3.5 h-3.5 shrink-0 ${
                stats.currentStreak > 0 ? 'text-amber-600' : 'text-stone-400'
              }`}
              aria-hidden="true"
            />
            <span className="text-stone-600">Streak</span>
            <strong className="font-mono font-bold text-stone-950 ml-auto sm:ml-0">
              {stats.currentStreak}
            </strong>
          </div>

          {/* Best Streak */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100/90 border border-stone-200 text-xs font-medium text-stone-800">
            <Trophy className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
            <span className="text-stone-600">Best</span>
            <strong className="font-mono font-bold text-stone-950 ml-auto sm:ml-0">
              {stats.bestStreak}
            </strong>
          </div>

          {/* Accuracy */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100/90 border border-stone-200 text-xs font-medium text-stone-800">
            <Target className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
            <span className="text-stone-600">Accuracy</span>
            <strong className="font-mono font-bold text-stone-950 ml-auto sm:ml-0">
              {accuracy}
            </strong>
          </div>

          {/* Cards Seen */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100/90 border border-stone-200 text-xs font-medium text-stone-800">
            <Layers className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <span className="text-stone-600">Deck</span>
            <strong className="font-mono font-bold text-stone-950 ml-auto sm:ml-0">
              {cardNumber}/{totalCards}
            </strong>
          </div>
        </div>

        {/* Reshuffle Action */}
        <button
          type="button"
          onClick={onReshuffle}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F172A] hover:bg-slate-800 text-white border border-slate-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <Shuffle className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span>Reshuffle</span>
        </button>
      </div>
    </section>
  );
}
