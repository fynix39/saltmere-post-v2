// WebAudio: paper-and-sea SFX plus a slow harbour-bell loop. No assets,
// starts only after a real user gesture (autoplay policy + clean console).
let ctx = null, master = null, musicTimer = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startHarbourLoop();
  } catch { /* silent is fine */ }
}
function tone(freq, dur, type = 'sine', vol = 0.18, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + dur);
}
function noise(dur, vol = 0.12, freq = 1200) {
  if (!ctx) return;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filter); filter.connect(g); g.connect(master); src.start();
}
export const sfx = {
  play: () => { noise(0.12, 0.1, 2400); tone(660, 0.09, 'triangle', 0.1, 220); },
  hit: () => { noise(0.16, 0.16, 500); tone(140, 0.18, 'sawtooth', 0.1, -70); },
  block: () => tone(320, 0.14, 'square', 0.07, -60),
  soak: () => tone(880, 0.22, 'sine', 0.09, -420),
  tide: () => { noise(0.7, 0.07, 700); tone(196, 0.7, 'sine', 0.08, 60); },
  reward: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.12), i * 110)),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.12, -110),
  bell: () => { tone(392, 1.4, 'sine', 0.16); tone(587, 1.1, 'sine', 0.07); },
};
function startHarbourLoop() {
  // D-dorian bell tolls over a soft wave wash, every ~4.8s, seeded by nothing.
  const notes = [146.8, 220, 174.6, 261.6, 196, 220, 146.8, 130.8];
  let step = 0;
  const tick = () => {
    if (!ctx) return;
    tone(notes[step % notes.length], 2.4, 'sine', 0.055);
    if (step % 4 === 0) noise(2.2, 0.025, 600);
    step++;
    musicTimer = setTimeout(tick, 2400);
  };
  tick();
}
