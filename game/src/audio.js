// Tiny WebAudio sound effects, synthesized live: no audio files,
// no network. A soft harbour ambience note plays under the action.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.05, 880),
  attack: () => { tone(180, 0.14, 'sawtooth', 0.06, 70); tone(90, 0.18, 'square', 0.04, 50, 0.02); },
  block: () => tone(240, 0.12, 'triangle', 0.07, 180),
  hurt: () => tone(140, 0.2, 'sawtooth', 0.07, 80),
  heal: () => { tone(523, 0.16, 'sine', 0.06); tone(784, 0.22, 'sine', 0.06, null, 0.1); },
  gold: () => { tone(988, 0.08, 'square', 0.03); tone(1319, 0.14, 'square', 0.03, null, 0.07); },
  turn: () => tone(392, 0.12, 'triangle', 0.05, 523),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.07, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.07, null, i * 0.16)),
  select: () => tone(740, 0.06, 'sine', 0.04),
};
