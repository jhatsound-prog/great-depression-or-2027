import { loadPreferences, savePreferences } from './storage.js';

/**
 * Zero-dependency Web Audio API retro game-show sound synthesizer.
 * Lazily initializes and resumes AudioContext on user gesture, and degrades
 * silently if Web Audio is unsupported or muted.
 */

let audioCtx = null;
let soundEnabled = loadPreferences().soundEnabled;

function getAudioContext() {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Returns whether game sound effects are currently enabled.
 * @returns {boolean}
 */
export function isSoundEnabled() {
  return soundEnabled;
}

/**
 * Enables or mutes sound effects and persists the preference.
 * @param {boolean} enabled
 * @returns {boolean}
 */
export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
  savePreferences({ soundEnabled });
  return soundEnabled;
}

function scheduleTone(ctx, { freq, endFreq, type = 'triangle', startOffset = 0, duration = 0.14, gain = 0.12 }) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (typeof endFreq === 'number') {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.015, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Crisp mechanical price-tag click for UI buttons and mode switches.
 */
export function playClick() {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freq: 520,
    endFreq: 260,
    type: 'triangle',
    duration: 0.04,
    gain: 0.07,
  });
}

/**
 * Tactile retro card-flip swoosh when revealing prices or advancing to the next item.
 */
export function playFlip() {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    freq: 280,
    endFreq: 620,
    type: 'sine',
    duration: 0.09,
    gain: 0.08,
  });
  scheduleTone(ctx, {
    freq: 440,
    endFreq: 740,
    type: 'triangle',
    startOffset: 0.035,
    duration: 0.08,
    gain: 0.05,
  });
}

/**
 * Bright retro cash-register / game-show ding for a correct guess.
 */
export function playCorrect() {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, { freq: 523.25, type: 'triangle', startOffset: 0, duration: 0.14, gain: 0.11 });
  scheduleTone(ctx, { freq: 659.25, type: 'triangle', startOffset: 0.065, duration: 0.16, gain: 0.11 });
  scheduleTone(ctx, { freq: 783.99, type: 'sine', startOffset: 0.13, duration: 0.24, gain: 0.13 });
}

/**
 * Classic warm game-show low buzz for an incorrect guess.
 */
export function playWrong() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(195, now);
  osc.frequency.linearRampToValueAtTime(142, now + 0.24);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(620, now);
  filter.frequency.exponentialRampToValueAtTime(240, now + 0.26);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.3);
}

/**
 * Celebratory game-show fanfare for finishing a Daily 5 challenge.
 */
export function playFanfare() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [
    { freq: 523.25, offset: 0.0, duration: 0.16, gain: 0.1 },
    { freq: 659.25, offset: 0.09, duration: 0.16, gain: 0.1 },
    { freq: 783.99, offset: 0.18, duration: 0.18, gain: 0.11 },
    { freq: 1046.5, offset: 0.28, duration: 0.42, gain: 0.13 },
    { freq: 783.99, offset: 0.28, duration: 0.38, gain: 0.06 },
  ];

  for (const n of notes) {
    scheduleTone(ctx, {
      freq: n.freq,
      type: 'triangle',
      startOffset: n.offset,
      duration: n.duration,
      gain: n.gain,
    });
  }
}
