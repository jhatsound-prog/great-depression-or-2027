import { useCallback, useEffect, useMemo, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import items from '../data/items.json';
import DailyProgressBar from './components/DailyProgressBar.jsx';
import DailySummary from './components/DailySummary.jsx';
import EndlessHud from './components/EndlessHud.jsx';
import GameCard from './components/GameCard.jsx';
import Header from './components/Header.jsx';
import MathModal from './components/MathModal.jsx';
import {
  DAILY_COUNT,
  getDailyItems,
  getDayNumber,
  getTodayKey,
  shuffleItems,
} from './utils/dailySeed.js';
import { analyzeItem } from './utils/gameMath.js';
import {
  isSoundEnabled,
  playClick,
  playCorrect,
  playFanfare,
  playFlip,
  playWrong,
  setSoundEnabled,
} from './utils/sound.js';
import {
  loadDailyMeta,
  loadDailyState,
  loadEndlessStats,
  recordDailyCompletion,
  recordEndlessAnswer,
  saveDailyState,
} from './utils/storage.js';

export default function App() {
  const dateKey = useMemo(() => getTodayKey(), []);
  const dayNumber = useMemo(() => getDayNumber(dateKey), [dateKey]);
  const dailyItems = useMemo(() => getDailyItems(items, dateKey), [dateKey]);

  // Mode & UI state
  const [mode, setMode] = useState('daily');
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [mathModalOpen, setMathModalOpen] = useState(false);

  // Daily 5 state
  const [dailyState, setDailyState] = useState(() => {
    const loaded = loadDailyState(dateKey);
    const maxIdx = Math.max(0, dailyItems.length - 1);
    return {
      ...loaded,
      currentIndex: Math.min(Math.max(0, loaded.currentIndex), maxIdx),
    };
  });
  const [dailyMeta, setDailyMeta] = useState(() => loadDailyMeta());
  const [dailyView, setDailyView] = useState(() => (dailyState.completed ? 'summary' : 'play'));
  const [reviewIndex, setReviewIndex] = useState(0);

  // Endless 30 state
  const [endlessDeck, setEndlessDeck] = useState(() => shuffleItems(items));
  const [endlessDeckGen, setEndlessDeckGen] = useState(0);
  const [endlessIndex, setEndlessIndex] = useState(0);
  const [endlessGuess, setEndlessGuess] = useState(null);
  const [endlessStats, setEndlessStats] = useState(() => loadEndlessStats());

  // Derived active card values
  const isDailySummary = mode === 'daily' && dailyState.completed && dailyView === 'summary';
  const isDailyReview = mode === 'daily' && dailyState.completed && dailyView === 'review';

  const activeDailyIndex = isDailyReview ? reviewIndex : dailyState.currentIndex;
  const activeDailyItem = dailyItems[activeDailyIndex] || null;
  const activeDailyAnswer = dailyState.answers[activeDailyIndex] || null;

  const activeEndlessItem = endlessDeck[endlessIndex] || null;

  const activeItem = mode === 'daily' ? activeDailyItem : activeEndlessItem;
  const activeGuess = mode === 'daily' ? activeDailyAnswer?.guess ?? null : endlessGuess;
  const isRevealed = activeGuess === '1933' || activeGuess === '2027';

  // Handlers
  const handleModeChange = useCallback(
    (nextMode) => {
      if (nextMode === mode) return;
      playClick();
      setMode(nextMode);
    },
    [mode]
  );

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = setSoundEnabled(!prev);
      if (next) {
        playClick();
      }
      return next;
    });
  }, []);

  const handleOpenMath = useCallback(() => {
    playClick();
    setMathModalOpen(true);
  }, []);

  const handleCloseMath = useCallback(() => {
    playClick();
    setMathModalOpen(false);
  }, []);

  const handleDailyGuess = useCallback(
    (era) => {
      if (dailyView !== 'play') return;
      const idx = dailyState.currentIndex;
      const item = dailyItems[idx];
      if (!item || dailyState.answers[idx]) return;

      const analysis = analyzeItem(item);
      const correct = era === analysis.computedWinner;

      const nextAnswers = [...dailyState.answers];
      nextAnswers[idx] = {
        itemId: item.id,
        guess: era,
        correct,
      };

      const isFinalItem = nextAnswers.filter(Boolean).length >= dailyItems.length;
      const nextState = {
        dateKey,
        answers: nextAnswers,
        currentIndex: idx,
        completed: isFinalItem,
      };

      setDailyState(nextState);
      saveDailyState(nextState);

      playFlip();

      if (isFinalItem) {
        const updatedMeta = recordDailyCompletion(dateKey);
        setDailyMeta(updatedMeta);
        window.setTimeout(() => {
          playFanfare();
        }, 140);
      } else {
        window.setTimeout(() => {
          if (correct) {
            playCorrect();
          } else {
            playWrong();
          }
        }, 120);
      }
    },
    [dailyItems, dailyState, dailyView, dateKey]
  );

  const handleDailyNext = useCallback(() => {
    playClick();
    if (isDailyReview) {
      if (reviewIndex < dailyItems.length - 1) {
        setReviewIndex((prev) => prev + 1);
      } else {
        setDailyView('summary');
      }
      return;
    }

    const isLast = dailyState.currentIndex >= dailyItems.length - 1;
    if (isLast || dailyState.completed) {
      setDailyView('summary');
      return;
    }

    const nextIndex = dailyState.currentIndex + 1;
    const nextState = {
      ...dailyState,
      currentIndex: nextIndex,
    };
    setDailyState(nextState);
    saveDailyState(nextState);
  }, [dailyItems.length, dailyState, isDailyReview, reviewIndex]);

  const handleEndlessGuess = useCallback(
    (era) => {
      if (endlessGuess !== null || !activeEndlessItem) return;

      const analysis = analyzeItem(activeEndlessItem);
      const correct = era === analysis.computedWinner;

      setEndlessGuess(era);
      const updatedStats = recordEndlessAnswer(correct);
      setEndlessStats(updatedStats);

      playFlip();
      window.setTimeout(() => {
        if (correct) {
          playCorrect();
        } else {
          playWrong();
        }
      }, 120);
    },
    [activeEndlessItem, endlessGuess]
  );

  const handleEndlessReshuffle = useCallback(() => {
    playFlip();
    setEndlessDeck(shuffleItems(items));
    setEndlessDeckGen((g) => g + 1);
    setEndlessIndex(0);
    setEndlessGuess(null);
  }, []);

  const handleEndlessNext = useCallback(() => {
    if (endlessIndex >= endlessDeck.length - 1) {
      handleEndlessReshuffle();
      return;
    }
    playClick();
    setEndlessIndex((prev) => prev + 1);
    setEndlessGuess(null);
  }, [endlessDeck.length, endlessIndex, handleEndlessReshuffle]);

  const handleGuess = mode === 'daily' ? handleDailyGuess : handleEndlessGuess;
  const handleNext = mode === 'daily' ? handleDailyNext : handleEndlessNext;

  const handleReviewCards = useCallback((startIdx = 0) => {
    playClick();
    setReviewIndex(Math.min(Math.max(0, startIdx), Math.max(0, dailyItems.length - 1)));
    setDailyView('review');
  }, [dailyItems.length]);

  const handlePlayEndlessFromSummary = useCallback(() => {
    playClick();
    setMode('endless');
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (mathModalOpen) return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (isDailySummary) return;

      if (!isRevealed) {
        if (
          (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
          target instanceof HTMLElement &&
          target.closest('[role="tablist"]')
        ) {
          return;
        }
        if (e.key === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleGuess('1933');
        } else if (e.key === '2' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleGuess('2027');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        const interactive =
          target instanceof HTMLElement ? target.closest('button, a, [role="tab"]') : null;
        if (interactive && !(interactive instanceof HTMLButtonElement && interactive.disabled)) {
          return;
        }
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGuess, handleNext, isDailySummary, isRevealed, mathModalOpen]);

  // Round & Next button labels
  const roundLabel =
    mode === 'daily'
      ? `Round ${activeDailyIndex + 1} of ${dailyItems.length || DAILY_COUNT}`
      : `Card ${endlessIndex + 1} of ${endlessDeck.length}`;

  let nextLabel = 'Next Item';
  if (mode === 'daily') {
    if (isDailyReview) {
      nextLabel =
        reviewIndex >= dailyItems.length - 1 ? 'Back to Daily Scorecard' : 'Next Reviewed Card';
    } else if (dailyState.currentIndex >= dailyItems.length - 1 || dailyState.completed) {
      nextLabel = 'View Daily Scorecard';
    }
  } else if (endlessIndex >= endlessDeck.length - 1) {
    nextLabel = 'Play Fresh 30-Card Shuffle';
  }

  const cardKey =
    mode === 'daily'
      ? `daily-${dateKey}-${activeDailyIndex}-${activeItem?.id ?? 'x'}`
      : `endless-${endlessDeckGen}-${endlessIndex}-${activeItem?.id ?? 'x'}`;

  return (
    <div className="min-h-screen stage-bg flex flex-col px-3 py-4 sm:px-6 sm:py-6">
      <Header
        mode={mode}
        onModeChange={handleModeChange}
        dailyCompleted={dailyState.completed}
        dayNumber={dayNumber}
        endlessStreak={endlessStats.currentStreak}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onOpenMath={handleOpenMath}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto mt-3.5 sm:mt-4 space-y-3.5 sm:space-y-4">
        {mode === 'daily' ? (
          <>
            {!isDailySummary && (
              <DailyProgressBar
                total={dailyItems.length || DAILY_COUNT}
                answers={dailyState.answers}
                currentIndex={activeDailyIndex}
                dailyStreak={dailyMeta.dailyStreak}
                dayNumber={dayNumber}
                dateKey={dateKey}
                completed={dailyState.completed}
                reviewing={isDailyReview}
                onSelectReviewIndex={(idx) => {
                  playClick();
                  setReviewIndex(idx);
                }}
                onViewScorecard={() => {
                  playClick();
                  setDailyView('summary');
                }}
              />
            )}

            {isDailySummary ? (
              <DailySummary
                dateKey={dateKey}
                dayNumber={dayNumber}
                dailyItems={dailyItems}
                answers={dailyState.answers}
                dailyMeta={dailyMeta}
                onPlayEndless={handlePlayEndlessFromSummary}
                onReviewCards={handleReviewCards}
              />
            ) : (
              <GameCard
                key={cardKey}
                item={activeItem}
                roundLabel={roundLabel}
                guess={activeGuess}
                onGuess={handleGuess}
                onNext={handleNext}
                nextLabel={nextLabel}
              />
            )}
          </>
        ) : (
          <>
            <EndlessHud
              stats={endlessStats}
              cardNumber={endlessIndex + 1}
              totalCards={endlessDeck.length}
              onReshuffle={handleEndlessReshuffle}
            />

            <GameCard
              key={cardKey}
              item={activeItem}
              roundLabel={roundLabel}
              guess={activeGuess}
              onGuess={handleGuess}
              onNext={handleNext}
              nextLabel={nextLabel}
            />
          </>
        )}
      </main>

      {/* Subtle Footer with Keyboard Shortcut Legend */}
      <footer className="w-full max-w-3xl mx-auto mt-6 pt-3 border-t border-[#C8921A]/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-600">
        <p className="font-mono text-[11px]">
          1933 Avg. Pay: <strong className="text-stone-800">$1,350/yr</strong> • 2027 Avg. Pay:{' '}
          <strong className="text-stone-800">$66,000/yr</strong>
        </p>

        <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-stone-600">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/80 border border-stone-300 text-stone-800 font-semibold">
              1
            </kbd>{' '}
            /{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white/80 border border-stone-300 text-stone-800 font-semibold">
              ←
            </kbd>{' '}
            1933
          </span>
          <span aria-hidden="true">•</span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/80 border border-stone-300 text-stone-800 font-semibold">
              2
            </kbd>{' '}
            /{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white/80 border border-stone-300 text-stone-800 font-semibold">
              →
            </kbd>{' '}
            2027
          </span>
          <span aria-hidden="true">•</span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/80 border border-stone-300 text-stone-800 font-semibold">
              Enter
            </kbd>{' '}
            Next
          </span>
        </div>
      </footer>

      <MathModal isOpen={mathModalOpen} onClose={handleCloseMath} />
      <Analytics mode={import.meta.env.PROD ? 'production' : 'development'} />
    </div>
  );
}
