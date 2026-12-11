import { getTodayKey, parseDateKeyUTC } from './dailySeed.js';

/**
 * Safe localStorage persistence for Daily 5 progress, Daily streak history,
 * Endless Mode statistics, and user preferences.
 */

const STORAGE_KEYS = {
  DAILY_PROGRESS: 'gd2027:dailyProgress:v1',
  DAILY_META: 'gd2027:dailyMeta:v1',
  ENDLESS_STATS: 'gd2027:endlessStats:v1',
  PREFERENCES: 'gd2027:preferences:v1',
};

function safeRead(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks whether `nextDateKey` is exactly one calendar day after `prevDateKey`.
 * @param {string | null} prevDateKey
 * @param {string} nextDateKey
 * @returns {boolean}
 */
function isConsecutiveDay(prevDateKey, nextDateKey) {
  if (!prevDateKey) return false;
  const diffMs = parseDateKeyUTC(nextDateKey) - parseDateKeyUTC(prevDateKey);
  return Math.round(diffMs / 86_400_000) === 1;
}

/**
 * @typedef {Object} DailyAnswer
 * @property {number} itemId
 * @property {'1933' | '2027'} guess
 * @property {boolean} correct
 */

/**
 * @typedef {Object} DailyProgressState
 * @property {string} dateKey
 * @property {DailyAnswer[]} answers
 * @property {number} currentIndex
 * @property {boolean} completed
 */

/**
 * Loads saved Daily 5 progress for `dateKey`, or returns a fresh empty state.
 * @param {string} [dateKey=getTodayKey()]
 * @returns {DailyProgressState}
 */
export function loadDailyState(dateKey = getTodayKey()) {
  const defaultState = {
    dateKey,
    answers: [],
    currentIndex: 0,
    completed: false,
  };

  const saved = safeRead(STORAGE_KEYS.DAILY_PROGRESS, null);
  if (!saved || saved.dateKey !== dateKey || !Array.isArray(saved.answers)) {
    return defaultState;
  }

  const sanitizedAnswers = saved.answers
    .slice(0, 5)
    .map((entry) =>
      entry &&
      typeof entry === 'object' &&
      (entry.guess === '1933' || entry.guess === '2027')
        ? {
            itemId: Number(entry.itemId),
            guess: entry.guess,
            correct: Boolean(entry.correct),
          }
        : null
    )
    .filter(Boolean);

  const safeIndex = Number.isInteger(saved.currentIndex)
    ? Math.max(0, saved.currentIndex)
    : sanitizedAnswers.length;

  return {
    dateKey,
    answers: sanitizedAnswers,
    currentIndex: safeIndex,
    completed: Boolean(saved.completed) && sanitizedAnswers.length >= 5,
  };
}

/**
 * Persists Daily 5 progress state.
 * @param {DailyProgressState} state
 * @returns {boolean}
 */
export function saveDailyState(state) {
  return safeWrite(STORAGE_KEYS.DAILY_PROGRESS, {
    dateKey: state.dateKey,
    answers: Array.isArray(state.answers) ? state.answers : [],
    currentIndex: Number.isInteger(state.currentIndex) ? state.currentIndex : 0,
    completed: Boolean(state.completed),
  });
}

/**
 * @typedef {Object} DailyMetaStats
 * @property {number} dailyStreak
 * @property {number} bestDailyStreak
 * @property {string | null} lastCompletedDate
 * @property {number} totalDailyCompleted
 */

/**
 * Loads persistent daily streak metadata.
 * @returns {DailyMetaStats}
 */
export function loadDailyMeta() {
  const saved = safeRead(STORAGE_KEYS.DAILY_META, {});
  return {
    dailyStreak: Number.isFinite(saved.dailyStreak) ? saved.dailyStreak : 0,
    bestDailyStreak: Number.isFinite(saved.bestDailyStreak) ? saved.bestDailyStreak : 0,
    lastCompletedDate: typeof saved.lastCompletedDate === 'string' ? saved.lastCompletedDate : null,
    totalDailyCompleted: Number.isFinite(saved.totalDailyCompleted)
      ? saved.totalDailyCompleted
      : 0,
  };
}

/**
 * Records a completed Daily 5 challenge for `dateKey` (idempotent per dateKey).
 * Increments `dailyStreak` when completed on consecutive calendar days.
 * @param {string} [dateKey=getTodayKey()]
 * @returns {DailyMetaStats}
 */
export function recordDailyCompletion(dateKey = getTodayKey()) {
  const meta = loadDailyMeta();
  if (meta.lastCompletedDate === dateKey) {
    return meta;
  }

  const nextStreak = isConsecutiveDay(meta.lastCompletedDate, dateKey)
    ? meta.dailyStreak + 1
    : 1;

  const updated = {
    dailyStreak: nextStreak,
    bestDailyStreak: Math.max(meta.bestDailyStreak, nextStreak),
    lastCompletedDate: dateKey,
    totalDailyCompleted: meta.totalDailyCompleted + 1,
  };

  safeWrite(STORAGE_KEYS.DAILY_META, updated);
  return updated;
}

/**
 * @typedef {Object} EndlessStats
 * @property {number} currentStreak
 * @property {number} bestStreak
 * @property {number} totalPlayed
 * @property {number} totalCorrect
 */

/**
 * Loads Endless Mode statistics.
 * @returns {EndlessStats}
 */
export function loadEndlessStats() {
  const saved = safeRead(STORAGE_KEYS.ENDLESS_STATS, {});
  return {
    currentStreak: Number.isFinite(saved.currentStreak) ? saved.currentStreak : 0,
    bestStreak: Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0,
    totalPlayed: Number.isFinite(saved.totalPlayed) ? saved.totalPlayed : 0,
    totalCorrect: Number.isFinite(saved.totalCorrect) ? saved.totalCorrect : 0,
  };
}

/**
 * Persists Endless Mode statistics directly.
 * @param {EndlessStats} stats
 * @returns {boolean}
 */
export function saveEndlessStats(stats) {
  return safeWrite(STORAGE_KEYS.ENDLESS_STATS, stats);
}

/**
 * Updates Endless Mode stats after a single guess and persists them.
 * @param {boolean} isCorrect
 * @returns {EndlessStats}
 */
export function recordEndlessAnswer(isCorrect) {
  const stats = loadEndlessStats();
  const nextStreak = isCorrect ? stats.currentStreak + 1 : 0;
  const updated = {
    currentStreak: nextStreak,
    bestStreak: Math.max(stats.bestStreak, nextStreak),
    totalPlayed: stats.totalPlayed + 1,
    totalCorrect: stats.totalCorrect + (isCorrect ? 1 : 0),
  };
  saveEndlessStats(updated);
  return updated;
}

/**
 * @typedef {Object} UserPreferences
 * @property {boolean} soundEnabled
 */

/**
 * Loads user preferences (sound defaults to true).
 * @returns {UserPreferences}
 */
export function loadPreferences() {
  const saved = safeRead(STORAGE_KEYS.PREFERENCES, {});
  return {
    soundEnabled: typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : true,
  };
}

/**
 * Saves user preferences (merges with existing preferences).
 * @param {Partial<UserPreferences>} patch
 * @returns {UserPreferences}
 */
export function savePreferences(patch) {
  const current = loadPreferences();
  const updated = { ...current, ...patch };
  safeWrite(STORAGE_KEYS.PREFERENCES, updated);
  return updated;
}
