import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  HOURLY_1933,
  HOURLY_2027,
  INCOME_1933,
  INCOME_2027,
  WORK_HOURS_PER_YEAR,
  analyzeItem,
  formatMultiplier,
  formatPercent,
  formatPrice,
  formatWorkTime,
} from '../src/utils/gameMath.js';
import {
  DAILY_COUNT,
  buildShareText,
  getDailyItems,
  getDayNumber,
  shuffleItems,
} from '../src/utils/dailySeed.js';
import {
  CATEGORY_META,
  ITEM_VISUALS,
  getCategoryMeta,
  getItemVisual,
} from '../src/utils/itemIcons.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');

let checksPassed = 0;

function check(label, fn) {
  fn();
  checksPassed += 1;
  console.log(`  [PASS] ${label}`);
}

console.log('=== Great Depression or 2027 — Automated QA Verification ===\n');

// 1. Dataset parity check
const sourcePath = resolve(rootDir, 'gemini-code-1797014399772.json');
const appDataPath = resolve(rootDir, 'data/items.json');
const sourceItems = JSON.parse(readFileSync(sourcePath, 'utf8'));
const appItems = JSON.parse(readFileSync(appDataPath, 'utf8'));

check('Dataset parity: gemini-code-1797014399772.json === data/items.json (30 items)', () => {
  assert.ok(Array.isArray(sourceItems), 'sourceItems must be an array');
  assert.ok(Array.isArray(appItems), 'appItems must be an array');
  assert.equal(sourceItems.length, 30, 'sourceItems must contain exactly 30 items');
  assert.equal(appItems.length, 30, 'appItems must contain exactly 30 items');
  assert.deepStrictEqual(appItems, sourceItems, 'data/items.json must match source JSON identically');
});

// 2. Constants sanity check
check('Economic baseline constants match specification ($1,350 vs $66,000, 2,080 hrs/yr)', () => {
  assert.equal(INCOME_1933, 1350);
  assert.equal(INCOME_2027, 66000);
  assert.equal(WORK_HOURS_PER_YEAR, 2080);
  assert.ok(Math.abs(HOURLY_1933 - 1350 / 2080) < 1e-12);
  assert.ok(Math.abs(HOURLY_2027 - 66000 / 2080) < 1e-12);
});

// 3. Per-item math, winner, visual & category verification
let count2027 = 0;
let count1933 = 0;
const seenIds = new Set();

check('All 30 items: math formulas, winner accuracy, formatting, emojis & categories', () => {
  for (let idx = 0; idx < appItems.length; idx += 1) {
    const item = appItems[idx];
    assert.equal(item.id, idx + 1, `Item at index ${idx} should have id ${idx + 1}`);
    assert.ok(!seenIds.has(item.id), `Duplicate item id ${item.id}`);
    seenIds.add(item.id);

    assert.equal(typeof item.item, 'string');
    assert.ok(item.item.trim().length > 0, `Item #${item.id} has empty name`);
    assert.equal(typeof item.note, 'string');
    assert.ok(item.note.trim().length > 0, `Item #${item.id} has empty note`);
    assert.ok(item.price_1933 > 0, `Item #${item.id} price_1933 must be > 0`);
    assert.ok(item.price_2027 > 0, `Item #${item.id} price_2027 must be > 0`);

    const expectedWinner =
      item.price_2027 / 66000 > item.price_1933 / 1350 ? '2027' : '1933';
    const analysis = analyzeItem(item);

    assert.equal(
      item.winner,
      expectedWinner,
      `Item #${item.id} (${item.item}): item.winner="${item.winner}" !== expected "${expectedWinner}"`
    );
    assert.equal(
      analysis.computedWinner,
      expectedWinner,
      `Item #${item.id} (${item.item}): computedWinner="${analysis.computedWinner}" !== expected "${expectedWinner}"`
    );

    const expectedMinutes1933 = (item.price_1933 / (1350 / 2080)) * 60;
    const expectedMinutes2027 = (item.price_2027 / (66000 / 2080)) * 60;
    assert.ok(
      Math.abs(analysis.minutes1933 - expectedMinutes1933) < 1e-9,
      `Item #${item.id}: minutes1933 mismatch (${analysis.minutes1933} vs ${expectedMinutes1933})`
    );
    assert.ok(
      Math.abs(analysis.minutes2027 - expectedMinutes2027) < 1e-9,
      `Item #${item.id}: minutes2027 mismatch (${analysis.minutes2027} vs ${expectedMinutes2027})`
    );

    const expectedMultiplier = item.price_2027 / item.price_1933;
    assert.ok(
      Math.abs(analysis.priceMultiplier - expectedMultiplier) < 1e-12,
      `Item #${item.id}: priceMultiplier mismatch (${analysis.priceMultiplier} vs ${expectedMultiplier})`
    );

    // Visual & Category metadata
    assert.ok(
      Object.prototype.hasOwnProperty.call(ITEM_VISUALS, item.id),
      `Item #${item.id} missing explicit ITEM_VISUALS entry`
    );
    const visual = getItemVisual(item);
    assert.equal(typeof visual.emoji, 'string');
    assert.ok(visual.emoji.length > 0, `Item #${item.id} returned empty emoji`);

    assert.ok(
      Object.prototype.hasOwnProperty.call(CATEGORY_META, item.category),
      `Item #${item.id} category "${item.category}" missing explicit CATEGORY_META entry`
    );
    const catMeta = getCategoryMeta(item.category);
    assert.ok(catMeta && catMeta.badgeClass && catMeta.accentHex);

    // Formatters sanity
    const p33 = formatPrice(item.price_1933);
    const p27 = formatPrice(item.price_2027);
    const pct33 = formatPercent(analysis.pct1933);
    const pct27 = formatPercent(analysis.pct2027);
    const wt33 = formatWorkTime(analysis.minutes1933);
    const wt27 = formatWorkTime(analysis.minutes2027);
    const mult = formatMultiplier(analysis.priceMultiplier);

    for (const str of [p33, p27, pct33, pct27, wt33.primary, wt33.exactMinutes, wt27.primary, wt27.exactMinutes, mult]) {
      assert.ok(typeof str === 'string' && str.length > 0 && !str.includes('NaN'), `Invalid formatted string: "${str}"`);
    }
    assert.notEqual(pct33, '0.00%', `Item #${item.id} pct1933 rounded to 0.00%`);
    assert.notEqual(pct27, '0.00%', `Item #${item.id} pct2027 rounded to 0.00%`);

    if (item.winner === '2027') count2027 += 1;
    else count1933 += 1;
  }
});

// 4. Exact 15/15 split check
check('Exact 15/15 winner balance across 30 items', () => {
  assert.equal(count2027, 15, `Expected 15 items with winner === '2027', got ${count2027}`);
  assert.equal(count1933, 15, `Expected 15 items with winner === '1933', got ${count1933}`);
});

// 5. Daily 5 deterministic & balanced test across all 365 dates of 2026
check('Daily 5 across all 365 dates of 2026: deterministic, 5 unique items, 2/3 balanced', () => {
  const startUtc = Date.UTC(2026, 0, 1);
  const msPerDay = 86_400_000;
  let split3of2027 = 0;
  let split2of2027 = 0;
  const itemAppearances = new Set();
  const seenSequences = new Set();

  for (let dayOffset = 0; dayOffset < 365; dayOffset += 1) {
    const dt = new Date(startUtc + dayOffset * msPerDay);
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    const dateKey = `${yyyy}-${mm}-${dd}`;

    assert.equal(getDayNumber(dateKey), dayOffset + 1, `Day number mismatch for ${dateKey}`);

    const run1 = getDailyItems(appItems, dateKey);
    const run2 = getDailyItems(appItems, dateKey);

    assert.equal(run1.length, DAILY_COUNT, `Expected 5 daily items on ${dateKey}`);
    const ids1 = run1.map((i) => i.id);
    const ids2 = run2.map((i) => i.id);
    assert.deepStrictEqual(ids1, ids2, `Non-deterministic daily items on ${dateKey}`);

    const uniqueIds = new Set(ids1);
    assert.equal(uniqueIds.size, 5, `Duplicate item in daily selection on ${dateKey}: ${ids1.join(',')}`);

    const c2027 = run1.filter((i) => i.winner === '2027').length;
    const c1933 = run1.filter((i) => i.winner === '1933').length;
    assert.ok(
      (c2027 === 3 && c1933 === 2) || (c2027 === 2 && c1933 === 3),
      `Unbalanced daily split on ${dateKey}: ${c2027} (2027) vs ${c1933} (1933)`
    );

    if (c2027 === 3) split3of2027 += 1;
    else split2of2027 += 1;

    for (const id of ids1) itemAppearances.add(id);
    seenSequences.add(ids1.join(','));
  }

  assert.equal(itemAppearances.size, 30, 'All 30 items should appear across the 365 days of 2026');
  assert.ok(split3of2027 > 100 && split2of2027 > 100, `Expected healthy mix of 3/2 and 2/3 splits, got ${split3of2027}/${split2of2027}`);
  assert.ok(seenSequences.size > 350, `Expected high daily variety, got ${seenSequences.size} unique sequences`);
  console.log(`         (365-day split distribution: ${split3of2027} days 3×2027/2×1933, ${split2of2027} days 2×2027/3×1933; ${seenSequences.size} unique sequences)`);
});

// 6. Shuffle test (non-mutating, all 30 unique items)
check('shuffleItems(items) returns all 30 unique items without mutating input', () => {
  const snapshotBefore = JSON.stringify(appItems);
  const shuffled = shuffleItems(appItems);

  assert.equal(JSON.stringify(appItems), snapshotBefore, 'shuffleItems mutated the input array');
  assert.notEqual(shuffled, appItems, 'shuffleItems must return a new array');
  assert.equal(shuffled.length, 30, 'shuffled array must have length 30');

  const ids = new Set(shuffled.map((i) => i.id));
  assert.equal(ids.size, 30, 'shuffled array must contain all 30 unique IDs');
  for (let id = 1; id <= 30; id += 1) {
    assert.ok(ids.has(id), `shuffled array missing item id ${id}`);
  }
});

// 7. Wordle-style share text verification
check('buildShareText produces exact Wordle-style first line and metadata', () => {
  const share = buildShareText({
    dateKey: '2026-12-11',
    results: [true, true, false, true, true],
  });
  const lines = share.split('\n');
  assert.equal(
    lines[0],
    '🛒 Great Depression or 2027 — 4/5 🟩🟩🟥🟩🟩',
    `Unexpected first line: "${lines[0]}"`
  );
  assert.ok(lines[1]?.includes('2026-12-11'), 'Second line should include dateKey');
  assert.ok(lines[1]?.includes('#345'), 'Second line should include day number #345');

  // Also test object-style results array
  const objShare = buildShareText({
    dateKey: '2026-01-01',
    results: [
      { correct: false },
      { correct: false },
      { correct: false },
      { correct: false },
      { correct: false },
    ],
  });
  assert.equal(
    objShare.split('\n')[0],
    '🛒 Great Depression or 2027 — 0/5 🟥🟥🟥🟥🟥'
  );
});

console.log(`\nAll ${checksPassed} QA verification suites PASSED (0 failures).`);
