// Web Audio API notification chime for incoming orders on /admin.
// Works reliably across browsers without loading external MP3 files.
let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockOrderAudio() {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return true;
}

export function playNewOrderChime() {
  const ctx = getAudioContext();
  if (!ctx) return false;

  const now = ctx.currentTime;
  const notes = [
    { freq: 587.33, start: 0, duration: 0.22 }, // D5
    { freq: 783.99, start: 0.14, duration: 0.26 }, // G5
    { freq: 987.77, start: 0.3, duration: 0.42 }, // B5
  ];

  notes.forEach(({ freq, start, duration }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.18, now + start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + duration + 0.04);
  });

  return true;
}
