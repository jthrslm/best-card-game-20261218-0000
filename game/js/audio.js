// Synthesized WebAudio sounds — no audio files, nothing loaded.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slide = 0) {
  try {
    const a = ac(), t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* sound is decoration; never break the game */ }
}
export const sfx = {
  deal()  { tone(520, 0.08, "triangle", 0.06, 0, 220); },
  flip()  { tone(340, 0.12, "triangle", 0.09, 0, 420); },
  clash() { tone(160, 0.22, "sawtooth", 0.10, 0, -90); tone(880, 0.14, "square", 0.05, 0.02, -300); },
  hurt()  { tone(220, 0.25, "sawtooth", 0.10, 0, -140); },
  heal()  { tone(523, 0.16, "sine", 0.09); tone(784, 0.22, "sine", 0.09, 0.1); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.12, i * 0.13)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, "triangle", 0.11, i * 0.15)); },
  select(){ tone(660, 0.06, "sine", 0.06); },
};
