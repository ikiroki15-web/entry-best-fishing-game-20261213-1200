// Tiny synthesized lake sounds: no files, just oscillators and filtered noise.
let ctx = null;
let master = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    startWaterBed();
  } catch { ctx = null; }
}

function tone(freq, dur, type = "sine", gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, freq, gain = 0.25, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startWaterBed() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = last * 0.96 + white * 0.04; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.16;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.05;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  cast: () => { noiseBurst(0.35, 1400, 0.12); tone(520, 0.3, "sine", 0.05, 180); },
  plop: () => { tone(300, 0.22, "sine", 0.22, 90); noiseBurst(0.18, 700, 0.2); },
  nibble: () => tone(880, 0.09, "triangle", 0.08),
  bite: () => { tone(1180, 0.16, "triangle", 0.2); tone(1560, 0.2, "triangle", 0.16, null, 0.09); noiseBurst(0.25, 900, 0.25); },
  reel: () => noiseBurst(0.07, 2400, 0.05),
  surge: () => tone(140, 0.4, "sawtooth", 0.05, 90),
  splash: () => { noiseBurst(0.5, 650, 0.35); noiseBurst(0.35, 1200, 0.18, 0.08); },
  land: () => { tone(392, 0.35, "triangle", 0.18); tone(523, 0.4, "triangle", 0.18, null, 0.12); tone(659, 0.55, "triangle", 0.2, null, 0.24); },
  coin: () => { tone(1568, 0.14, "square", 0.05); tone(2093, 0.3, "square", 0.05, null, 0.08); },
  snap: () => { noiseBurst(0.12, 3000, 0.3); tone(900, 0.25, "sawtooth", 0.08, 200); },
  deny: () => tone(196, 0.25, "triangle", 0.14, 147),
};
