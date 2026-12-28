/**
 * Synthesized Web Audio API warning chime for critical overcrowding alerts.
 * No external audio files are needed; works completely offline in the browser.
 */

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function playAlertSound({ force = false, enabled = true } = {}) {
  if (!force && !enabled) return false;

  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const tones = [
      { freq: 880, start: 0, duration: 0.14, gain: 0.18 },
      { freq: 660, start: 0.18, duration: 0.14, gain: 0.16 },
      { freq: 880, start: 0.36, duration: 0.22, gain: 0.2 },
    ];

    tones.forEach(({ freq, start, duration, gain }) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + start);

      vol.gain.setValueAtTime(0.0001, now + start);
      vol.gain.exponentialRampToValueAtTime(gain, now + start + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

      osc.connect(vol);
      vol.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + start + duration + 0.02);
    });

    return true;
  } catch {
    return false;
  }
}
