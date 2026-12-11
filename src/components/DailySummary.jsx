import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  Copy,
  Eye,
  Flame,
  Infinity as InfinityIcon,
  Trophy,
  X,
} from 'lucide-react';
import { buildShareText } from '../utils/dailySeed.js';
import { analyzeItem, formatPrice } from '../utils/gameMath.js';
import { getItemVisual } from '../utils/itemIcons.js';
import { playClick } from '../utils/sound.js';

function getRankTitle(score, total) {
  if (score === total) return 'Depression-Era Economist';
  if (score === total - 1) return 'Sharp Price-Check Pro';
  if (score >= 3) return 'Savvy Ledger Keeper';
  if (score === 2) return 'Bargain Time-Traveler';
  return 'Sticker-Shocked';
}

async function copyTextReliably(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy fallback
  }

  let textarea = null;
  try {
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    if (textarea && textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}

export default function DailySummary({
  dateKey,
  dayNumber,
  dailyItems = [],
  answers = [],
  dailyMeta,
  onPlayEndless,
  onReviewCards,
}) {
  const [copyStatus, setCopyStatus] = useState('idle');
  const sharePreRef = useRef(null);

  const total = dailyItems.length || 5;
  const score = answers.filter((a) => a?.correct).length;
  const shareText = buildShareText({ dateKey, results: answers });
  const rankTitle = getRankTitle(score, total);

  useEffect(() => {
    if (copyStatus === 'idle') return undefined;
    const timer = setTimeout(() => setCopyStatus('idle'), 2800);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const handleCopy = async () => {
    playClick();
    const ok = await copyTextReliably(shareText);
    if (ok) {
      setCopyStatus('copied');
    } else {
      setCopyStatus('fallback');
      try {
        if (sharePreRef.current && window.getSelection) {
          const selection = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(sharePreRef.current);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } catch {
        // Ignore selection errors in restricted environments
      }
    }
  };

  return (
    <section
      aria-label="Daily 5 Scorecard"
      className="w-full max-w-3xl mx-auto rounded-2xl bg-[#FFFDF7] border-2 border-[#C8921A]/60 shadow-[0_18px_40px_-20px_rgba(68,42,8,0.35)] overflow-hidden animate-card-enter"
    >
      {/* Top Celebration Banner */}
      <div className="bg-gradient-to-b from-[#251C12] to-[#1A130C] text-[#FFF9EB] px-5 py-6 sm:px-8 text-center border-b-2 border-[#C8921A]/60">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#F4CA64]">
          Daily Challenge #{dayNumber} Complete • {dateKey}
        </p>

        <div className="mt-2 flex items-baseline justify-center gap-2">
          <span className="font-poster text-5xl sm:text-6xl font-bold text-white leading-none tabular-nums">
            {score}
          </span>
          <span className="font-poster text-2xl sm:text-3xl text-[#E5B84B] leading-none">
            / {total}
          </span>
        </div>

        <p className="mt-1.5 font-display italic text-base sm:text-lg text-amber-200">
          “{rankTitle}”
        </p>

        {/* Big Emoji Strip */}
        <div
          className="mt-4 flex items-center justify-center gap-2 sm:gap-2.5"
          aria-label={`Results: ${score} out of ${total} correct`}
        >
          {answers.map((ans, idx) => (
            <span
              key={ans?.itemId ?? idx}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 inline-flex items-center justify-center text-lg shadow-sm ${
                ans?.correct
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-rose-600 border-rose-400 text-white'
              }`}
              title={`Round ${idx + 1}: ${ans?.correct ? 'Correct' : 'Incorrect'}`}
            >
              {ans?.correct ? (
                <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
              ) : (
                <X className="w-5 h-5 stroke-[3]" aria-hidden="true" />
              )}
            </span>
          ))}
        </div>

        {/* Streak Stats */}
        <div className="mt-5 grid grid-cols-3 gap-2 max-w-md mx-auto">
          <div className="rounded-xl bg-white/5 border border-[#C8921A]/35 px-2.5 py-2">
            <div className="inline-flex items-center justify-center gap-1 text-amber-300 text-xs font-mono">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Streak</span>
            </div>
            <p className="mt-0.5 font-mono text-xl font-bold text-white">
              {dailyMeta?.dailyStreak ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-white/5 border border-[#C8921A]/35 px-2.5 py-2">
            <div className="inline-flex items-center justify-center gap-1 text-[#F4CA64] text-xs font-mono">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Best</span>
            </div>
            <p className="mt-0.5 font-mono text-xl font-bold text-white">
              {dailyMeta?.bestDailyStreak ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-white/5 border border-[#C8921A]/35 px-2.5 py-2">
            <div className="inline-flex items-center justify-center gap-1 text-emerald-300 text-xs font-mono">
              <CalendarCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Played</span>
            </div>
            <p className="mt-0.5 font-mono text-xl font-bold text-white">
              {dailyMeta?.totalDailyCompleted ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* Share Box & Breakdown */}
      <div className="p-4 sm:p-6 space-y-5">
        {/* Shareable Text Preview + Copy Button */}
        <div className="rounded-xl bg-[#FAF3E3] border border-[#C8921A]/40 p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-poster text-xs uppercase tracking-[0.14em] text-[#7A4F04]">
              Share Your Daily Scorecard
            </span>
            <span className="font-mono text-[11px] text-stone-500">Spoiler-free</span>
          </div>

          <pre
            ref={sharePreRef}
            className="rounded-lg bg-[#FFFDF8] border border-stone-200 p-3 font-mono text-xs sm:text-[13px] text-stone-800 whitespace-pre-wrap break-words leading-relaxed select-all"
          >
            {shareText}
          </pre>

          <button
            type="button"
            onClick={handleCopy}
            className={`mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-poster text-base sm:text-lg uppercase tracking-wider border-2 border-b-4 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8921A] ${
              copyStatus === 'copied'
                ? 'bg-emerald-700 text-white border-emerald-500 border-b-emerald-900'
                : copyStatus === 'fallback'
                  ? 'bg-amber-900 text-[#FFF9EB] border-[#E5B84B] border-b-amber-950'
                  : 'bg-gradient-to-b from-[#D99B1E] to-[#B67A0D] hover:from-[#E5A728] hover:to-[#C28512] text-[#1A1207] border-[#F4CA64] border-b-[#7A4E04] shadow-sm'
            }`}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                <span>Copied to Clipboard!</span>
              </>
            ) : copyStatus === 'fallback' ? (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Selected — Press Ctrl+C</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Scorecard</span>
              </>
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copyStatus === 'copied'
              ? 'Daily scorecard copied to clipboard.'
              : copyStatus === 'fallback'
                ? 'Clipboard blocked. Scorecard text selected for manual copy.'
                : ''}
          </span>
        </div>

        {/* Today's 5-Item Breakdown */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="font-poster text-sm uppercase tracking-[0.14em] text-stone-700">
              Today’s 5-Item Breakdown
            </h3>
            <button
              type="button"
              onClick={() => onReviewCards(0)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C5F08] hover:text-[#634204] underline underline-offset-2 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Review Full Cards</span>
            </button>
          </div>

          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white overflow-hidden">
            {dailyItems.map((item, idx) => {
              const ans = answers[idx];
              const analysis = analyzeItem(item);
              const visual = getItemVisual(item);
              const winner1933 = analysis.computedWinner === '1933';

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onReviewCards(idx)}
                    className="w-full px-3 py-2.5 sm:px-3.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 text-left hover:bg-[#FAF4E8] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <span
                        className="w-9 h-9 rounded-full bg-[#FFF8E6] border border-[#C8921A]/50 inline-flex items-center justify-center text-lg shrink-0"
                        aria-hidden="true"
                      >
                        {visual.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-stone-900 truncate">
                          {item.item}
                        </p>
                        <p className="font-mono text-[11px] sm:text-xs text-stone-600 flex flex-wrap items-center gap-x-1.5">
                          <span>
                            1933: <strong className="text-stone-800">{formatPrice(item.price_1933)}</strong>
                          </span>
                          <span aria-hidden="true">•</span>
                          <span>
                            2027: <strong className="text-stone-800">{formatPrice(item.price_2027)}</strong>
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                          winner1933
                            ? 'bg-[#FFF7E2] text-[#7A4F04] border-[#C8921A]/60'
                            : 'bg-[#0F172A] text-emerald-300 border-slate-700'
                        }`}
                      >
                        {analysis.computedWinner}
                      </span>

                      <span
                        aria-label={ans?.correct ? 'Correct' : 'Incorrect'}
                        className={`w-6 h-6 rounded-full inline-flex items-center justify-center ${
                          ans?.correct
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {ans?.correct ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                        ) : (
                          <X className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bottom CTAs */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 pt-1">
          <button
            type="button"
            onClick={onPlayEndless}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 active:translate-y-0.5 text-white border-2 border-emerald-400/75 border-b-4 border-b-emerald-600 font-poster text-lg uppercase tracking-wider shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <InfinityIcon className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <span>Play Endless 30 Mode</span>
            <ArrowRight className="w-5 h-5 text-emerald-300" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onReviewCards(0)}
            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-[#FAF2E1] hover:bg-[#F3E6CC] text-stone-800 border border-[#C8921A]/45 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#8C5F08]" aria-hidden="true" />
            <span>Review Cards</span>
          </button>
        </div>
      </div>
    </section>
  );
}
