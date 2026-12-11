import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Scale,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  HOURLY_1933,
  HOURLY_2027,
  INCOME_1933,
  INCOME_2027,
  analyzeItem,
  formatMultiplier,
  formatPercent,
  formatPrice,
  formatWorkTime,
} from '../utils/gameMath.js';
import { getCategoryMeta, getItemVisual } from '../utils/itemIcons.js';

export default function GameCard({
  item,
  roundLabel,
  guess,
  onGuess,
  onNext,
  nextLabel = 'Next Item',
}) {
  if (!item) return null;

  const isRevealed = guess === '1933' || guess === '2027';
  const analysis = analyzeItem(item);
  const visual = getItemVisual(item);
  const categoryMeta = getCategoryMeta(item.category);

  const work1933 = formatWorkTime(analysis.minutes1933);
  const work2027 = formatWorkTime(analysis.minutes2027);

  const isCorrect = isRevealed && guess === analysis.computedWinner;
  const winnerIs1933 = analysis.computedWinner === '1933';
  const winnerLabel = winnerIs1933 ? '1933 Cost More' : '2027 Cost More';
  const isMonthlyExpense = /^monthly\b/i.test(item.item);
  const monthlyPct1933 = analysis.pct1933 * 12;
  const monthlyPct2027 = analysis.pct2027 * 12;

  const hourly1933Text = `~$${HOURLY_1933.toFixed(2)}/hr`;
  const hourly2027Text = `~$${HOURLY_2027.toFixed(2)}/hr`;

  const handlePick = (era, e) => {
    if (isRevealed) return;
    if (e?.currentTarget) {
      e.currentTarget.blur();
    }
    onGuess(era);
  };

  return (
    <div className="w-full max-w-3xl mx-auto flip-scene animate-card-enter">
      <div className={`flip-card ${isRevealed ? 'is-flipped' : ''}`}>
        {/* ================= FRONT FACE (QUESTION) ================= */}
        <article
          aria-hidden={isRevealed}
          className={`flip-face flip-face-front rounded-2xl bg-[#FFFDF7] border-2 border-[#C8921A]/55 shadow-[0_18px_40px_-20px_rgba(68,42,8,0.35)] overflow-hidden flex flex-col ${
            isRevealed ? 'absolute inset-x-0 top-0 pointer-events-none select-none z-0' : 'relative z-10'
          }`}
        >
          <div>
            {/* Top Meta Bar */}
            <div className="px-4 py-3 sm:px-6 bg-[#FAF2E1] border-b border-[#C8921A]/25 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryMeta.badgeClass}`}
              >
                {item.category}
              </span>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-stone-600">
                {roundLabel}
              </span>
            </div>

            {/* Item Header with Retro Brass-Rimmed Emoji Badge */}
            <div className="px-4 pt-5 pb-4 sm:px-6 sm:pt-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-[#FFF7E2] border-2 border-[#C8921A] shadow-[inset_0_0_0_3px_#FFFDF7,0_6px_14px_-6px_rgba(140,95,8,0.45)] mb-3">
                <span className="text-3xl sm:text-4xl leading-none" role="img" aria-label={visual.shortLabel}>
                  {visual.emoji}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight leading-snug max-w-xl mx-auto">
                {item.item}
              </h2>
            </div>

            {/* Price Tag Showdown: 1933 Vintage vs 2027 Digital */}
            <div className="px-4 sm:px-6 pb-5">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
                {/* 1933 VINTAGE PRICE TAG */}
                <div className="vintage-tag rounded-xl px-4 pt-4 pb-5 text-center flex flex-col items-center justify-between h-full">
                  <div className="vintage-tag-hole mb-2.5" aria-hidden="true" />
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#C8921A]/15 border border-[#C8921A]/45 text-[#7A4F04] font-poster text-[11px] uppercase tracking-[0.14em] font-semibold">
                    1933 • Great Depression
                  </div>

                  <p className="mt-3 font-poster text-4xl sm:text-[2.75rem] font-bold tracking-tight text-[#23190D] tabular-nums leading-none">
                    {formatPrice(item.price_1933)}
                  </p>

                  <div className="mt-4 pt-2.5 w-full border-t border-dashed border-[#C8921A]/45 text-xs text-stone-700 font-mono">
                    Avg. Pay:{' '}
                    <strong className="text-[#6B4304]">{formatPrice(INCOME_1933)}/yr</strong>
                    <span className="block text-[11px] text-stone-600 mt-0.5">({hourly1933Text})</span>
                  </div>
                </div>

                {/* BRASS VS MEDALLION */}
                <div className="flex items-center justify-center -my-1.5 sm:my-0 z-10" aria-hidden="true">
                  <div className="brass-medallion w-11 h-11 rounded-full border-2 border-[#FFF9EB] flex items-center justify-center">
                    <span className="font-poster text-sm font-bold tracking-wider text-[#1F1507]">
                      VS
                    </span>
                  </div>
                </div>

                {/* 2027 DIGITAL PRICE TAG */}
                <div className="digital-tag rounded-xl px-4 pt-4 pb-5 text-center flex flex-col items-center justify-between h-full text-white">
                  {/* Sleek digital telemetry status bar */}
                  <div className="flex items-center gap-1.5 mb-2.5" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    <span className="w-8 h-1 rounded-full bg-slate-700 overflow-hidden">
                      <span className="block w-5 h-full bg-gradient-to-r from-emerald-400 to-sky-400" />
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[11px] uppercase tracking-[0.12em] font-semibold">
                    2027 • Modern Era
                  </div>

                  <p className="mt-3 font-mono text-3xl sm:text-[2.5rem] font-bold tracking-tight text-white tabular-nums leading-none">
                    {formatPrice(item.price_2027)}
                  </p>

                  <div className="mt-4 pt-2.5 w-full border-t border-slate-700/80 text-xs text-slate-300 font-mono">
                    Avg. Pay:{' '}
                    <strong className="text-sky-300">{formatPrice(INCOME_2027)}/yr</strong>
                    <span className="block text-[11px] text-slate-400 mt-0.5">({hourly2027Text})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Prompt & Tactile Buzzer Buttons */}
          <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-3 ticket-divider bg-[#FAF4E6]/70">
            <p className="text-center text-sm sm:text-base font-semibold text-stone-800 mb-3.5">
              Which price took a larger % of average annual income?
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 1933 Buzzer */}
              <button
                type="button"
                disabled={isRevealed}
                tabIndex={isRevealed ? -1 : 0}
                onClick={(e) => handlePick('1933', e)}
                className="group relative inline-flex items-center justify-between gap-3 px-5 py-3.5 rounded-xl bg-gradient-to-b from-[#9B6208] to-[#7B4B04] hover:from-[#AE6F0B] hover:to-[#8A5405] active:translate-y-0.5 text-[#FFFDF7] border-2 border-[#E3B143] border-b-4 border-b-[#4F2F02] shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8921A]"
              >
                <span className="flex flex-col items-start text-left">
                  <span className="font-poster text-lg sm:text-xl uppercase tracking-wide leading-tight">
                    1933 Cost More
                  </span>
                  <span className="text-[11px] text-amber-200/95 font-medium">
                    Great Depression era
                  </span>
                </span>
                <kbd className="font-mono text-xs font-bold px-2 py-1 rounded-md bg-black/25 border border-amber-300/40 text-amber-100 group-hover:bg-black/35">
                  1
                </kbd>
              </button>

              {/* 2027 Buzzer */}
              <button
                type="button"
                disabled={isRevealed}
                tabIndex={isRevealed ? -1 : 0}
                onClick={(e) => handlePick('2027', e)}
                className="group relative inline-flex items-center justify-between gap-3 px-5 py-3.5 rounded-xl bg-gradient-to-b from-[#0F172A] to-[#091020] hover:from-[#16223C] hover:to-[#0F172A] active:translate-y-0.5 text-white border-2 border-emerald-400/75 border-b-4 border-b-emerald-600 shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                <span className="flex flex-col items-start text-left">
                  <span className="font-poster text-lg sm:text-xl uppercase tracking-wide leading-tight text-white">
                    2027 Cost More
                  </span>
                  <span className="text-[11px] text-emerald-300 font-medium">
                    Modern paycheck era
                  </span>
                </span>
                <kbd className="font-mono text-xs font-bold px-2 py-1 rounded-md bg-emerald-400/15 border border-emerald-400/40 text-emerald-200 group-hover:bg-emerald-400/25">
                  2
                </kbd>
              </button>
            </div>
          </div>
        </article>

        {/* ================= BACK FACE (REVEAL) ================= */}
        <article
          aria-hidden={!isRevealed}
          className={`flip-face flip-face-back rounded-2xl bg-[#FFFDF7] border-2 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.35)] overflow-hidden flex flex-col ${
            isCorrect ? 'border-emerald-600/70' : 'border-rose-700/65'
          } ${!isRevealed ? 'absolute inset-x-0 top-0 pointer-events-none select-none z-0' : 'relative z-10'}`}
        >
          <div>
            {/* Result Header Banner */}
            <div
              className={`px-4 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-2 border-b-2 ${
                isCorrect
                  ? 'bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white border-amber-400/75'
                  : 'bg-gradient-to-r from-rose-950 via-rose-900 to-[#3B1219] text-white border-amber-400/65'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-300 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <p className="font-poster text-xl sm:text-2xl uppercase tracking-wider leading-none">
                    {isCorrect ? 'CORRECT!' : 'NOT QUITE!'}
                  </p>
                  <p className="text-xs sm:text-sm text-white/90 font-medium mt-0.5">
                    <strong className="text-amber-300">{winnerLabel}</strong>
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-black/30 border border-white/20 text-amber-200">
                <Scale className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{formatMultiplier(analysis.relativeRatio)} costlier relative to pay</span>
              </span>
            </div>

            {/* Item Mini-Header for Context */}
            <div className="px-4 py-3 sm:px-6 bg-[#FAF2E1]/85 border-b border-[#C8921A]/20 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-full bg-[#FFF9EB] border border-[#C8921A]/60 inline-flex items-center justify-center text-lg shrink-0"
                  aria-hidden="true"
                >
                  {visual.emoji}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-bold text-stone-900 leading-tight truncate">
                    {item.item}
                  </h3>
                  <p className="font-mono text-[11px] text-stone-600">
                    1933: <strong className="text-stone-900">{formatPrice(item.price_1933)}</strong>{' '}
                    vs. 2027:{' '}
                    <strong className="text-stone-900">{formatPrice(item.price_2027)}</strong>
                  </p>
                </div>
              </div>

              {isRevealed && (
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-stone-200/80 text-stone-700 shrink-0">
                  Your pick: <strong>{guess}</strong>
                </span>
              )}
            </div>

            {/* Revealed Metrics Grid */}
            <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-4">
              {/* Metric Block 1 — Exact % of Annual Income */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-poster text-xs uppercase tracking-[0.14em] text-stone-600">
                    Share of Average Annual Income
                  </h4>
                  <span className="font-mono text-[11px] text-stone-500">
                    $1,350 vs. $66,000
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* 1933 Income Share */}
                  <div
                    className={`rounded-xl p-3 border-2 transition-colors ${
                      winnerIs1933
                        ? 'bg-[#FFF7E2] border-[#C8921A] shadow-xs'
                        : 'bg-[#FFFDF8] border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-poster text-xs uppercase tracking-wider text-[#7A4F04]">
                        1933 Paycheck
                      </span>
                      {winnerIs1933 && (
                        <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#C8921A] text-white">
                          Higher Share
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xl sm:text-2xl font-bold text-stone-900 tabular-nums">
                        {formatPercent(analysis.pct1933)}
                      </span>
                      <span className="font-mono text-[11px] text-stone-500">
                        {formatPrice(item.price_1933)} of {formatPrice(INCOME_1933)}
                      </span>
                    </div>

                    {isMonthlyExpense && (
                      <p className="mt-0.5 font-mono text-[11px] text-[#7A4F04]">
                        = <strong>{monthlyPct1933.toFixed(1)}%</strong> of monthly pay (×12/yr)
                      </p>
                    )}

                    <div
                      className="mt-2 h-2.5 w-full rounded-full bg-amber-950/10 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="bar-fill-transition h-full rounded-full bg-gradient-to-r from-[#D99B1E] to-[#A46808]"
                        style={{
                          width: isRevealed ? `${Math.max(4, analysis.barPct1933)}%` : '0%',
                          transition: 'width 680ms cubic-bezier(0.22, 1, 0.36, 1) 180ms',
                        }}
                      />
                    </div>
                  </div>

                  {/* 2027 Income Share */}
                  <div
                    className={`rounded-xl p-3 border-2 transition-colors ${
                      !winnerIs1933
                        ? 'bg-[#0F172A] border-emerald-400 text-white shadow-xs'
                        : 'bg-[#172133] border-slate-700 text-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-wider text-emerald-300">
                        2027 Paycheck
                      </span>
                      {!winnerIs1933 && (
                        <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950">
                          Higher Share
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                        {formatPercent(analysis.pct2027)}
                      </span>
                      <span className="font-mono text-[11px] text-slate-300">
                        {formatPrice(item.price_2027)} of {formatPrice(INCOME_2027)}
                      </span>
                    </div>

                    {isMonthlyExpense && (
                      <p className="mt-0.5 font-mono text-[11px] text-emerald-300">
                        = <strong>{monthlyPct2027.toFixed(1)}%</strong> of monthly pay (×12/yr)
                      </p>
                    )}

                    <div
                      className="mt-2 h-2.5 w-full rounded-full bg-slate-700/80 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="bar-fill-transition h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400"
                        style={{
                          width: isRevealed ? `${Math.max(4, analysis.barPct2027)}%` : '0%',
                          transition: 'width 680ms cubic-bezier(0.22, 1, 0.36, 1) 180ms',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Metric Block 2 — Minutes of Work Required */}
              <div className="rounded-xl bg-stone-100/85 border border-stone-200/90 p-3 sm:p-3.5">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Clock className="w-3.5 h-3.5 text-stone-600" aria-hidden="true" />
                  <h4 className="font-poster text-xs uppercase tracking-[0.14em] text-stone-700">
                    Minutes of Work Required
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="rounded-lg bg-[#FFFDF8] border border-[#C8921A]/35 px-3 py-2 flex items-center justify-between gap-2 sm:block">
                    <div>
                      <p className="font-mono text-[11px] text-[#7A4F04] font-semibold">
                        1933 ({hourly1933Text})
                      </p>
                      <p className="mt-0.5 font-mono text-base sm:text-lg font-bold text-stone-900">
                        {work1933.primary}
                      </p>
                    </div>
                    <p className="font-mono text-[11px] text-stone-600 text-right sm:text-left shrink-0">
                      Exact: <strong className="text-stone-800">{work1933.exactMinutes}</strong>
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#0F172A] border border-slate-700 px-3 py-2 text-white flex items-center justify-between gap-2 sm:block">
                    <div>
                      <p className="font-mono text-[11px] text-sky-300 font-semibold">
                        2027 ({hourly2027Text})
                      </p>
                      <p className="mt-0.5 font-mono text-base sm:text-lg font-bold text-white">
                        {work2027.primary}
                      </p>
                    </div>
                    <p className="font-mono text-[11px] text-slate-300 text-right sm:text-left shrink-0">
                      Exact: <strong className="text-emerald-300">{work2027.exactMinutes}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Metric Block 3 — Multiplier Badge */}
              <div className="rounded-xl bg-[#201810] text-[#FFF9EB] border border-[#C8921A]/55 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <TrendingUp className="w-4 h-4 text-[#F4CA64] shrink-0" aria-hidden="true" />
                  <span className="font-mono">
                    <strong className="text-[#F4CA64]">
                      {formatMultiplier(analysis.priceMultiplier)}
                    </strong>{' '}
                    price vs.{' '}
                    <strong className="text-sky-300">
                      {formatMultiplier(analysis.wageMultiplier)}
                    </strong>{' '}
                    wage growth
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    winnerIs1933
                      ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                      : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                  }`}
                >
                  {winnerIs1933 ? (
                    <>
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Prices rose slower than wages</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Prices outpaced wages</span>
                    </>
                  )}
                </span>
              </div>

              {/* Metric Block 4 — Historical Explanation Note */}
              <div className="rounded-xl bg-[#FAF3E3] border border-[#C8921A]/35 border-l-4 border-l-[#C8921A] px-3.5 py-3">
                <div className="flex items-center gap-1.5 text-[11px] font-poster uppercase tracking-[0.14em] text-[#7A4F04] mb-1">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Historical Ledger Note</span>
                </div>
                <p className="text-sm text-stone-800 leading-relaxed">{item.note}</p>
              </div>
            </div>
          </div>

          {/* Primary Next CTA */}
          <div className="px-4 sm:px-6 pb-5 pt-2">
            <button
              type="button"
              disabled={!isRevealed}
              tabIndex={!isRevealed ? -1 : 0}
              onClick={onNext}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-gradient-to-b from-[#2A2014] to-[#1A130B] hover:from-[#3A2C1B] hover:to-[#241B10] active:translate-y-0.5 text-[#FFF9EB] border-2 border-[#C8921A] border-b-4 border-b-[#8C5F08] shadow-md font-poster text-lg uppercase tracking-wider transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8921A]"
            >
              <span>{nextLabel}</span>
              <ArrowRight className="w-5 h-5 text-[#F4CA64]" aria-hidden="true" />
              <kbd className="ml-1 hidden sm:inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white/10 border border-[#C8921A]/45 text-[#F4CA64] normal-case tracking-normal">
                Enter
              </kbd>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
