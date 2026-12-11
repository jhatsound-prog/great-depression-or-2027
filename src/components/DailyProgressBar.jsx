import { Check, Flame, Trophy, X } from 'lucide-react';

export default function DailyProgressBar({
  total = 5,
  answers = [],
  currentIndex = 0,
  dailyStreak = 0,
  dayNumber = 1,
  dateKey = '',
  completed = false,
  reviewing = false,
  onSelectReviewIndex,
  onViewScorecard,
}) {
  const slots = Array.from({ length: total }, (_, idx) => idx);

  return (
    <section
      aria-label="Daily 5 Progress"
      className="w-full max-w-3xl mx-auto rounded-xl bg-[#FFFDF7]/90 border border-[#C8921A]/35 px-3.5 py-2.5 sm:px-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Daily badge & date */}
        <div className="flex items-center gap-2">
          <span className="font-poster text-xs uppercase tracking-wider px-2 py-0.5 rounded bg-[#251C12] text-[#F4CA64]">
            Daily #{dayNumber}
          </span>
          <span className="font-mono text-xs text-stone-600">{dateKey}</span>
        </div>

        {/* Center: 5 Wordle-style Progress Tiles */}
        <div className="flex items-center gap-1.5 sm:gap-2" role="group" aria-label="Round progress">
          {slots.map((idx) => {
            const answer = answers[idx];
            const isActive = idx === currentIndex;
            const isInteractive = completed && reviewing && typeof onSelectReviewIndex === 'function';

            let tileClasses =
              'bg-stone-200/75 border-stone-300 text-stone-500';
            let statusLabel = `Round ${idx + 1}: upcoming`;

            if (answer) {
              if (answer.correct) {
                tileClasses = 'bg-emerald-600 border-emerald-700 text-white shadow-xs';
                statusLabel = `Round ${idx + 1}: correct`;
              } else {
                tileClasses = 'bg-rose-600 border-rose-700 text-white shadow-xs';
                statusLabel = `Round ${idx + 1}: incorrect`;
              }
            } else if (isActive) {
              tileClasses =
                'bg-[#FFF9EB] border-[#C8921A] text-[#6B4605] font-bold';
              statusLabel = `Round ${idx + 1}: active`;
            }

            const ringClass = isActive
              ? 'ring-2 ring-[#C8921A] ring-offset-2 ring-offset-[#FFFDF7]'
              : '';

            const content = answer ? (
              answer.correct ? (
                <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
              ) : (
                <X className="w-4 h-4 stroke-[3]" aria-hidden="true" />
              )
            ) : (
              <span className="font-mono text-xs font-bold">{idx + 1}</span>
            );

            if (isInteractive) {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectReviewIndex(idx)}
                  aria-label={`Review ${statusLabel}`}
                  aria-current={isActive ? 'step' : undefined}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border-2 inline-flex items-center justify-center transition-all cursor-pointer hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8921A] ${tileClasses} ${ringClass}`}
                >
                  {content}
                </button>
              );
            }

            return (
              <div
                key={idx}
                aria-label={statusLabel}
                aria-current={isActive ? 'step' : undefined}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border-2 inline-flex items-center justify-center transition-all ${tileClasses} ${ringClass}`}
              >
                {content}
              </div>
            );
          })}
        </div>

        {/* Right: Streak or Scorecard return button */}
        {(dailyStreak > 0 || (completed && reviewing && typeof onViewScorecard === 'function')) && (
          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            {dailyStreak > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>
                  {dailyStreak} {dailyStreak === 1 ? 'day' : 'days'}
                </span>
              </span>
            )}

            {completed && reviewing && typeof onViewScorecard === 'function' && (
              <button
                type="button"
                onClick={onViewScorecard}
                className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#251C12] text-[#F4CA64] hover:bg-[#382A1B] transition-colors cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Scorecard</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
