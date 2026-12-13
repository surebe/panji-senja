// PANJI SENJA — tiny synthesized sound effects (WebAudio, no audio files).
'use strict';

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function tone(freq, dur, type, gain, slideTo) {
  if (!audioCtx || S.muted) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
  osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function sfx(name) {
  if (!audioCtx || S.muted) return;
  if (name === 'select') tone(660, 0.07, 'triangle', 0.05);
  else if (name === 'move') tone(320, 0.12, 'triangle', 0.04, 420);
  else if (name === 'hit') { tone(180, 0.16, 'sawtooth', 0.09, 70); tone(900, 0.05, 'square', 0.03); }
  else if (name === 'crit') { tone(1200, 0.2, 'sawtooth', 0.08, 300); tone(150, 0.25, 'square', 0.09, 60); }
  else if (name === 'miss') tone(900, 0.14, 'sine', 0.05, 1400);
  else if (name === 'heal') { tone(523, 0.18, 'sine', 0.06); setTimeout(() => tone(784, 0.22, 'sine', 0.06), 90); }
  else if (name === 'die') tone(300, 0.4, 'triangle', 0.08, 60);
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 140));
  else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.08), i * 170));
  else if (name === 'turn') tone(440, 0.08, 'triangle', 0.04);
}
