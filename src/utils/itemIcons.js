/**
 * Retro emoji badges, concise tag labels, and category styling metadata
 * for all 30 items in data/items.json.
 */

export const ITEM_VISUALS = {
  1: { emoji: '🏢', shortLabel: 'Apartment Rent' },
  2: { emoji: '🎟️', shortLabel: 'Movie Ticket' },
  3: { emoji: '☕', shortLabel: 'Ground Coffee' },
  4: { emoji: '🥣', shortLabel: 'Corn Flakes' },
  5: { emoji: '🧺', shortLabel: 'Laundry Soap' },
  6: { emoji: '🍽️', shortLabel: 'Lunch Plate' },
  7: { emoji: '💈', shortLabel: "Men's Haircut" },
  8: { emoji: '🩺', shortLabel: 'Doctor Visit' },
  9: { emoji: '🦷', shortLabel: 'Dental Checkup' },
  10: { emoji: '👕', shortLabel: 'Cotton T-Shirt' },
  11: { emoji: '🥤', shortLabel: 'Bottled Soda' },
  12: { emoji: '📰', shortLabel: 'Daily Paper' },
  13: { emoji: '🎓', shortLabel: 'College Tuition' },
  14: { emoji: '🥓', shortLabel: 'Sliced Bacon' },
  15: { emoji: '🍫', shortLabel: 'Chocolate Bar' },
  16: { emoji: '🥛', shortLabel: 'Whole Milk' },
  17: { emoji: '🥚', shortLabel: 'Dozen Eggs' },
  18: { emoji: '🧈', shortLabel: 'Butter (1 lb)' },
  19: { emoji: '🍞', shortLabel: 'White Bread' },
  20: { emoji: '🧊', shortLabel: 'Refrigerator' },
  21: { emoji: '🔥', shortLabel: 'Kitchen Stove' },
  22: { emoji: '📻', shortLabel: 'Tabletop Radio' },
  23: { emoji: '🛁', shortLabel: 'Bath Towels' },
  24: { emoji: '📮', shortLabel: 'Postage Stamp' },
  25: { emoji: '👞', shortLabel: 'Leather Shoes' },
  26: { emoji: '🎨', shortLabel: 'House Paint' },
  27: { emoji: '⛽', shortLabel: 'Gasoline' },
  28: { emoji: '🚗', shortLabel: 'Standard Sedan' },
  29: { emoji: '🧵', shortLabel: 'Sewing Machine' },
  30: { emoji: '🧂', shortLabel: 'Sugar (5 lb)' },
};

/**
 * Category styling tokens tailored to the warm archival ledger / modern telemetry aesthetic.
 */
export const CATEGORY_META = {
  Housing: {
    badgeClass: 'bg-amber-100 text-amber-950 border-amber-300/80',
    iconBgClass: 'bg-amber-100/80 border-amber-300/70',
    accentHex: '#b45309',
  },
  Entertainment: {
    badgeClass: 'bg-rose-100 text-rose-950 border-rose-300/80',
    iconBgClass: 'bg-rose-100/80 border-rose-300/70',
    accentHex: '#be123c',
  },
  Groceries: {
    badgeClass: 'bg-emerald-100 text-emerald-950 border-emerald-300/80',
    iconBgClass: 'bg-emerald-100/80 border-emerald-300/70',
    accentHex: '#047857',
  },
  Household: {
    badgeClass: 'bg-sky-100 text-sky-950 border-sky-300/80',
    iconBgClass: 'bg-sky-100/80 border-sky-300/70',
    accentHex: '#0369a1',
  },
  Dining: {
    badgeClass: 'bg-orange-100 text-orange-950 border-orange-300/80',
    iconBgClass: 'bg-orange-100/80 border-orange-300/70',
    accentHex: '#c2410c',
  },
  Services: {
    badgeClass: 'bg-indigo-100 text-indigo-950 border-indigo-300/80',
    iconBgClass: 'bg-indigo-100/80 border-indigo-300/70',
    accentHex: '#4338ca',
  },
  Healthcare: {
    badgeClass: 'bg-teal-100 text-teal-950 border-teal-300/80',
    iconBgClass: 'bg-teal-100/80 border-teal-300/70',
    accentHex: '#0f766e',
  },
  Apparel: {
    badgeClass: 'bg-purple-100 text-purple-950 border-purple-300/80',
    iconBgClass: 'bg-purple-100/80 border-purple-300/70',
    accentHex: '#7e22ce',
  },
  Media: {
    badgeClass: 'bg-stone-200 text-stone-900 border-stone-400/70',
    iconBgClass: 'bg-stone-200/80 border-stone-400/60',
    accentHex: '#44403c',
  },
  Education: {
    badgeClass: 'bg-blue-100 text-blue-950 border-blue-300/80',
    iconBgClass: 'bg-blue-100/80 border-blue-300/70',
    accentHex: '#1d4ed8',
  },
  Appliances: {
    badgeClass: 'bg-cyan-100 text-cyan-950 border-cyan-300/80',
    iconBgClass: 'bg-cyan-100/80 border-cyan-300/70',
    accentHex: '#0e7490',
  },
  Electronics: {
    badgeClass: 'bg-violet-100 text-violet-950 border-violet-300/80',
    iconBgClass: 'bg-violet-100/80 border-violet-300/70',
    accentHex: '#6d28d9',
  },
  'Home Improvement': {
    badgeClass: 'bg-yellow-100 text-yellow-950 border-yellow-300/80',
    iconBgClass: 'bg-yellow-100/80 border-yellow-300/70',
    accentHex: '#a16207',
  },
  Transportation: {
    badgeClass: 'bg-red-100 text-red-950 border-red-300/80',
    iconBgClass: 'bg-red-100/80 border-red-300/70',
    accentHex: '#b91c1c',
  },
};

const DEFAULT_CATEGORY_META = {
  badgeClass: 'bg-stone-200 text-stone-900 border-stone-300',
  iconBgClass: 'bg-stone-100 border-stone-300',
  accentHex: '#57534e',
};

/**
 * Returns styling metadata for an item's category.
 * @param {string} category
 */
export function getCategoryMeta(category) {
  return CATEGORY_META[category] || DEFAULT_CATEGORY_META;
}

/**
 * Returns combined emoji badge, short label, and category styling for a game item.
 * @param {import('./gameMath.js').GameItem} item
 */
export function getItemVisual(item) {
  const visual = ITEM_VISUALS[item?.id] || {
    emoji: '🏷️',
    shortLabel: item?.item || 'Item',
  };
  const categoryMeta = getCategoryMeta(item?.category);
  return {
    ...visual,
    ...categoryMeta,
  };
}
