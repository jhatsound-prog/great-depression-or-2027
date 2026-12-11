import { useEffect, useRef } from 'react';
import { Calculator, Clock, Database, Scale, X } from 'lucide-react';
import {
  HOURLY_1933,
  HOURLY_2027,
  INCOME_1933,
  INCOME_2027,
  WAGE_MULTIPLIER,
  WORK_HOURS_PER_YEAR,
  formatPrice,
} from '../utils/gameMath.js';

export default function MathModal({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button for keyboard accessibility
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="math-modal-title"
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#FFFDF7] border-2 border-[#C8921A]/75 shadow-2xl animate-modal-enter"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#231A11] text-[#FFF9EB] px-5 py-4 flex items-center justify-between gap-3 border-b border-[#C8921A]/45">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C8921A]/25 border border-[#E5B84B]/50 inline-flex items-center justify-center text-[#F4CA64]">
              <Calculator className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2
              id="math-modal-title"
              className="font-poster text-xl uppercase tracking-wider leading-none"
            >
              How the Math Works
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close How the Math Works modal"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#FFF9EB] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4CA64]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 text-sm text-stone-800 leading-relaxed">
          {/* 1. Benchmarks */}
          <section>
            <h3 className="font-poster text-xs uppercase tracking-[0.14em] text-[#7A4F04] mb-2.5">
              1. Full-Time Paycheck Benchmarks ({WORK_HOURS_PER_YEAR.toLocaleString('en-US')} hrs/yr)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FFF8E6] border border-[#C8921A]/55 p-3.5">
                <p className="font-poster text-xs uppercase tracking-wider text-[#7A4F04]">
                  1933 Great Depression
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-stone-900">
                  {formatPrice(INCOME_1933)}/year
                </p>
                <p className="mt-0.5 font-mono text-xs text-stone-600">
                  ~${HOURLY_1933.toFixed(2)}/hr (40 hrs/wk × 52 wks)
                </p>
              </div>

              <div className="rounded-xl bg-[#0F172A] border border-slate-700 p-3.5 text-white">
                <p className="font-mono text-xs uppercase tracking-wider text-emerald-300">
                  2027 Modern Era
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {formatPrice(INCOME_2027)}/year
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-300">
                  ~${HOURLY_2027.toFixed(2)}/hr (40 hrs/wk × 52 wks)
                </p>
              </div>
            </div>
          </section>

          {/* 2. The 48.9x Wage Multiplier */}
          <section className="rounded-xl bg-[#FAF3E3] border border-[#C8921A]/40 p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <Scale className="w-4 h-4 text-[#8C5F08]" aria-hidden="true" />
              <h3 className="font-poster text-xs uppercase tracking-[0.14em] text-[#7A4F04]">
                2. The {WAGE_MULTIPLIER.toFixed(1)}x Wage Multiplier Shortcut
              </h3>
            </div>

            <p className="text-stone-700">
              Average pay grew from <strong>$1,350</strong> to <strong>$66,000</strong> — a{' '}
              <strong className="font-mono text-stone-950">~{WAGE_MULTIPLIER.toFixed(2)}x</strong>{' '}
              increase. That creates an instant tipping point:
            </p>

            <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                <span>
                  If an item’s price jumped <strong>more than 48.9x</strong>,{' '}
                  <strong className="text-emerald-900">2027 cost more</strong> relative to income.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 w-2 h-2 rounded-full bg-[#C8921A] shrink-0" />
                <span>
                  If an item’s price jumped <strong>less than 48.9x</strong>,{' '}
                  <strong className="text-[#7A4F04]">1933 cost more</strong> relative to income.
                </span>
              </li>
            </ul>
          </section>

          {/* 3. Minutes of Work Formula + Worked Example */}
          <section>
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-stone-600" aria-hidden="true" />
              <h3 className="font-poster text-xs uppercase tracking-[0.14em] text-stone-700">
                3. Minutes of Work Formula
              </h3>
            </div>

            <div className="rounded-lg bg-stone-900 text-amber-200 font-mono text-xs sm:text-sm px-3.5 py-2.5 text-center">
              Minutes = (Price ÷ Hourly Wage) × 60
            </div>

            <div className="mt-3 rounded-xl bg-stone-100/90 border border-stone-200 p-3.5 space-y-2 text-xs sm:text-sm">
              <p className="font-semibold text-stone-900">
                Worked Example: 🥛 Whole Milk (1 Gallon) — $0.42 vs. $4.15
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                  <span className="text-[#7A4F04] font-bold">1933:</span> ($0.42 ÷ $0.65) × 60 ≈{' '}
                  <strong className="text-stone-950">39 min</strong>
                  <span className="block text-stone-500 mt-0.5">0.031% of annual pay</span>
                </div>
                <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                  <span className="text-emerald-700 font-bold">2027:</span> ($4.15 ÷ $31.73) × 60 ≈{' '}
                  <strong className="text-stone-950">7.8 min</strong>
                  <span className="block text-stone-500 mt-0.5">0.0063% of annual pay</span>
                </div>
              </div>
              <p className="text-stone-700 text-xs">
                Milk only rose <strong>9.9x</strong> (far below 48.9x), so{' '}
                <strong>1933 cost ~4.9x more</strong>. By contrast, a 🎟️{' '}
                <strong>Movie Ticket</strong> rose <strong>68.0x</strong> ($0.25 → $17.00), making{' '}
                <strong>2027 cost ~1.4x more</strong>.
              </p>
            </div>
          </section>

          {/* 4. Dataset Methodology */}
          <section className="rounded-xl bg-stone-50 border border-stone-200 p-3.5">
            <div className="flex items-center gap-2 mb-1">
              <Database className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
              <h3 className="font-poster text-xs uppercase tracking-[0.14em] text-stone-600">
                Methodology Note
              </h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              The 30-item catalog pairs historical 1933 U.S. retail, grocery, and mail-order catalog
              averages against projected 2027 U.S. consumer prices, balanced evenly (15 items where
              1933 took a larger paycheck share, 15 where 2027 does). It illustrates purchasing
              power rather than serving as a formal CPI index.
            </p>
          </section>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#231A11] hover:bg-[#342619] text-[#FFF9EB] font-poster text-base uppercase tracking-wider border border-[#C8921A]/60 transition-colors cursor-pointer"
          >
            Got It — Back to the Game
          </button>
        </div>
      </div>
    </div>
  );
}
