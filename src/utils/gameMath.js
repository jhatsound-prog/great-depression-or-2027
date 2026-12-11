/**
 * Core economic math and formatting utilities for "Great Depression or 2027".
 *
 * Baseline annual income benchmarks (full-time worker: 40 hrs/wk × 52 wks = 2,080 hrs/yr):
 *   - 1933 (Great Depression): $1,350/yr  (~$0.6490/hr)
 *   - 2027 (Modern U.S.):      $66,000/yr (~$31.7308/hr)
 */

export const WORK_HOURS_PER_YEAR = 2080;
export const WORK_HOURS_PER_DAY = 8;

export const INCOME_1933 = 1350;
export const HOURLY_1933 = INCOME_1933 / WORK_HOURS_PER_YEAR;

export const INCOME_2027 = 66000;
export const HOURLY_2027 = INCOME_2027 / WORK_HOURS_PER_YEAR;

export const WAGE_MULTIPLIER = INCOME_2027 / INCOME_1933;

/**
 * @typedef {Object} GameItem
 * @property {number} id
 * @property {string} item
 * @property {string} category
 * @property {number} price_1933
 * @property {number} price_2027
 * @property {'1933' | '2027'} winner
 * @property {string} note
 */

/**
 * @typedef {Object} ItemAnalysis
 * @property {number} pct1933           Percentage of 1933 annual income (0-100 scale)
 * @property {number} pct2027           Percentage of 2027 annual income (0-100 scale)
 * @property {number} minutes1933       Minutes of 1933 labor required
 * @property {number} minutes2027       Minutes of 2027 labor required
 * @property {number} priceMultiplier   Nominal price ratio (price_2027 / price_1933)
 * @property {number} wageMultiplier    Nominal wage ratio (INCOME_2027 / INCOME_1933)
 * @property {'1933' | '2027'} computedWinner Era where item took a larger share of income
 * @property {number} relativeRatio     How many times costlier the winner era was relative to income
 * @property {number} barPct1933        Normalized 0-100 width for comparison bar (1933)
 * @property {number} barPct2027        Normalized 0-100 width for comparison bar (2027)
 */

/**
 * Computes full relative-affordability metrics for a single item.
 * @param {GameItem} item
 * @returns {ItemAnalysis}
 */
export function analyzeItem(item) {
  const pct1933 = (item.price_1933 / INCOME_1933) * 100;
  const pct2027 = (item.price_2027 / INCOME_2027) * 100;

  const minutes1933 = (item.price_1933 / HOURLY_1933) * 60;
  const minutes2027 = (item.price_2027 / HOURLY_2027) * 60;

  const priceMultiplier = item.price_2027 / item.price_1933;
  const computedWinner =
    item.price_2027 / INCOME_2027 > item.price_1933 / INCOME_1933 ? '2027' : '1933';

  const maxPct = Math.max(pct1933, pct2027);
  const minPct = Math.min(pct1933, pct2027);
  const relativeRatio = minPct > 0 ? maxPct / minPct : 1;

  const barPct1933 = maxPct > 0 ? (pct1933 / maxPct) * 100 : 0;
  const barPct2027 = maxPct > 0 ? (pct2027 / maxPct) * 100 : 0;

  return {
    pct1933,
    pct2027,
    minutes1933,
    minutes2027,
    priceMultiplier,
    wageMultiplier: WAGE_MULTIPLIER,
    computedWinner,
    relativeRatio,
    barPct1933,
    barPct2027,
  };
}

/**
 * Formats a USD dollar amount cleanly for price tags:
 *  - Prices < $100 always display 2 decimals ($0.03, $22.00, $68.25).
 *  - Prices >= $100 display thousands separators, omitting ".00" for whole dollars ($1,750, $24,500)
 *    while preserving non-zero cents ($1,450.50).
 * @param {number} amount
 * @returns {string}
 */
export function formatPrice(amount) {
  if (!Number.isFinite(amount)) return '$0.00';

  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);

  if (abs < 100) {
    return `${sign}$${abs.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  const hasCents = Math.round(abs * 100) % 100 !== 0;
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

/**
 * Formats an income percentage so even tiny Depression-era shares remain readable
 * instead of rounding down to "0.00%".
 * @param {number} pct Percentage value on 0-100 scale
 * @returns {string}
 */
export function formatPercent(pct) {
  if (!Number.isFinite(pct) || pct <= 0) return '0%';
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  if (pct >= 0.01) return `${pct.toFixed(3)}%`;
  return `${pct.toFixed(4)}%`;
}

/**
 * Formats a multiplier ratio such as price inflation or relative cost ratio.
 * @param {number} value
 * @returns {string}
 */
export function formatMultiplier(value) {
  if (!Number.isFinite(value)) return '1x';
  if (value < 1.2 && value > 0.8) {
    return `${value.toFixed(2)}x`;
  }
  return `${value.toFixed(1)}x`;
}

/**
 * @typedef {Object} FormattedWorkTime
 * @property {string} primary       Human-friendly duration ("23 min", "2h 15m", "18.5 workdays")
 * @property {string} exactMinutes  Exact minutes label ("2.8 min", "1,480 min")
 * @property {string} hoursLabel    Compact hours/minutes breakdown ("34h 12m")
 * @property {number} totalMinutes  Raw minute value
 * @property {number} workdays      Equivalent 8-hour workdays
 */

/**
 * Converts a duration in labor minutes into both an intuitive human label
 * and an exact minutes string.
 * @param {number} minutes
 * @returns {FormattedWorkTime}
 */
export function formatWorkTime(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return {
      primary: '< 1 min',
      exactMinutes: '< 1 min',
      hoursLabel: '0m',
      totalMinutes: 0,
      workdays: 0,
    };
  }

  const workdays = minutes / (WORK_HOURS_PER_DAY * 60);
  const roundedTotal = Math.round(minutes);
  const totalHours = Math.floor(roundedTotal / 60);
  const remMinutes = roundedTotal % 60;

  let exactMinutes;
  if (minutes < 1) {
    exactMinutes = '< 1 min';
  } else if (minutes < 10) {
    const cleanOneDecimal = Number(minutes.toFixed(1));
    exactMinutes = `${cleanOneDecimal} min`;
  } else {
    exactMinutes = `${roundedTotal.toLocaleString('en-US')} min`;
  }

  const hoursLabel =
    totalHours > 0
      ? remMinutes > 0
        ? `${totalHours.toLocaleString('en-US')}h ${remMinutes}m`
        : `${totalHours.toLocaleString('en-US')}h`
      : exactMinutes;

  let primary;
  if (minutes < 1) {
    primary = '< 1 min';
  } else if (minutes < 10) {
    primary = `${Number(minutes.toFixed(1))} min`;
  } else if (minutes < 60) {
    primary = `${roundedTotal} min`;
  } else if (minutes < WORK_HOURS_PER_DAY * 60) {
    primary = remMinutes > 0 ? `${totalHours}h ${remMinutes}m` : `${totalHours}h`;
  } else {
    const formattedDays = Number(workdays.toFixed(1));
    primary =
      formattedDays === 1
        ? '1 workday'
        : `${formattedDays.toLocaleString('en-US')} workdays`;
  }

  return {
    primary,
    exactMinutes,
    hoursLabel,
    totalMinutes: minutes,
    workdays,
  };
}
