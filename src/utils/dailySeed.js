import { analyzeItem } from './gameMath.js';

/**
 * Deterministic daily seeding, balanced Daily 5 selection, Endless Mode shuffling,
 * and Wordle-style shareable scorecard generation.
 */

export const DAILY_EPOCH = '2026-01-01';
export const DAILY_COUNT = 5;

/**
 * Returns the local calendar date string in "YYYY-MM-DD" format.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a "YYYY-MM-DD" date key into a UTC timestamp (ms at midnight UTC)
 * to avoid daylight saving time off-by-one errors.
 * @param {string} dateKey
 * @returns {number}
 */
export function parseDateKeyUTC(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

/**
 * Returns the 1-indexed challenge day number since DAILY_EPOCH ("2026-01-01").
 * @param {string} [dateKey=getTodayKey()]
 * @returns {number}
 */
export function getDayNumber(dateKey = getTodayKey()) {
  const msPerDay = 86_400_000;
  const diff = Math.floor((parseDateKeyUTC(dateKey) - parseDateKeyUTC(DAILY_EPOCH)) / msPerDay);
  return Math.max(1, diff + 1);
}

/**
 * String hash generator (xmur3) producing a 32-bit unsigned seed function.
 * @param {string} str
 * @returns {() => number}
 */
export function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i += 1) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function nextSeed() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

/**
 * Deterministic 32-bit PRNG (Mulberry32) yielding floats in [0, 1).
 * @param {number} seed
 * @returns {() => number}
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Creates a deterministic RNG function from a string key.
 * @param {string} key
 * @returns {() => number}
 */
export function createSeededRng(key) {
  const seedGen = xmur3(`gd2027:${key}`);
  return mulberry32(seedGen());
}

/**
 * Fisher-Yates shuffle returning a new array without mutating the input.
 * @template T
 * @param {readonly T[]} items
 * @param {() => number} [rng=Math.random]
 * @returns {T[]}
 */
export function shuffleItems(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks `count` items from a pre-shuffled pool, strongly preferring categories
 * not yet present in `usedCategories`.
 * @param {import('./gameMath.js').GameItem[]} shuffledPool
 * @param {number} count
 * @param {Set<string>} usedCategories
 * @returns {import('./gameMath.js').GameItem[]}
 */
function pickDiverse(shuffledPool, count, usedCategories) {
  const picked = [];
  const remaining = [];

  for (const item of shuffledPool) {
    if (picked.length >= count) break;
    if (!usedCategories.has(item.category)) {
      picked.push(item);
      usedCategories.add(item.category);
    } else {
      remaining.push(item);
    }
  }

  for (const item of remaining) {
    if (picked.length >= count) break;
    picked.push(item);
  }

  return picked;
}

/**
 * Deterministically selects 5 balanced items for a given calendar date:
 *   - Either (3 from 2027 + 2 from 1933) or (2 from 2027 + 3 from 1933), seeded by dateKey.
 *   - Prefers diverse categories across the 5 items.
 *   - Deterministically shuffles the final 5-item order.
 *
 * @param {import('./gameMath.js').GameItem[]} items
 * @param {string} [dateKey=getTodayKey()]
 * @returns {import('./gameMath.js').GameItem[]}
 */
export function getDailyItems(items, dateKey = getTodayKey()) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const rng = createSeededRng(dateKey);
  const winners2027 = [];
  const winners1933 = [];

  for (const item of items) {
    const winner = analyzeItem(item).computedWinner;
    if (winner === '2027') {
      winners2027.push(item);
    } else {
      winners1933.push(item);
    }
  }

  const count2027 = rng() < 0.5 ? 3 : 2;
  const count1933 = DAILY_COUNT - count2027;

  const shuffled2027 = shuffleItems(winners2027, rng);
  const shuffled1933 = shuffleItems(winners1933, rng);

  const usedCategories = new Set();
  const pickedFirst =
    count2027 >= count1933
      ? pickDiverse(shuffled2027, count2027, usedCategories)
      : pickDiverse(shuffled1933, count1933, usedCategories);
  const pickedSecond =
    count2027 >= count1933
      ? pickDiverse(shuffled1933, count1933, usedCategories)
      : pickDiverse(shuffled2027, count2027, usedCategories);

  const combined = [...pickedFirst, ...pickedSecond].slice(0, DAILY_COUNT);
  return shuffleItems(combined, rng);
}

/**
 * Builds the Wordle-style shareable scorecard string for Daily 5 mode.
 * @param {{ dateKey?: string, results: Array<boolean | { correct: boolean }> }} params
 * @returns {string}
 */
export function buildShareText({ dateKey = getTodayKey(), results = [] }) {
  const normalized = results.map((entry) =>
    typeof entry === 'boolean' ? entry : Boolean(entry?.correct)
  );
  const score = normalized.filter(Boolean).length;
  const total = normalized.length || DAILY_COUNT;
  const tiles = normalized.map((ok) => (ok ? '🟩' : '🟥')).join('');
  const dayNum = getDayNumber(dateKey);

  return [
    `🛒 Great Depression or 2027 — ${score}/${total} ${tiles}`,
    `Daily Challenge #${dayNum} (${dateKey}) • 1933 ($1,350/yr) vs. 2027 ($66,000/yr)`,
    `https://great-depression-or-2027.vercel.app`,
  ].join('\n');
}
