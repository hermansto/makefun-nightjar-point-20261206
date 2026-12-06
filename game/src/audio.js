// Sound, made from scratch: no audio files, just a few oscillator blips.
let ctx = null;

/** Lazily create the audio context; a browser that refuses one is fine. */
function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.06, when = 0) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** One short sound per kind of event. */
export function playSound(kind) {
  if (kind === 'click') tone(520, 0.06, 'square', 0.035);
  else if (kind === 'deny') tone(150, 0.18, 'sawtooth', 0.04);
  else if (kind === 'hiss') {
    const a = audio();
    if (!a) return;
    const len = Math.floor(a.sampleRate * 0.35);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    const amp = a.createGain();
    amp.gain.value = 0.05;
    src.buffer = buf;
    src.connect(amp).connect(a.destination);
    src.start();
  } else if (kind === 'light') {
    tone(320, 0.4, 'triangle', 0.05);
    tone(640, 0.5, 'sine', 0.03, 0.05);
  } else if (kind === 'bell') {
    tone(880, 0.9, 'sine', 0.06);
    tone(1320, 1.1, 'sine', 0.03, 0.02);
    tone(660, 1.3, 'sine', 0.04, 0.12);
  }
}
