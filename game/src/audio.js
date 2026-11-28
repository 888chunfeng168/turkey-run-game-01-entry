// All sound is synthesized with WebAudio: no audio files, no network.
// A gobble, a jump whoosh, pickup chirps, a thud, a dash zip, jingles for
// caught / escaped, and a small plucky Thanksgiving tune that loops.

export function createAudio() {
  const audio = {
    ctx: null,
    master: null,
    muted: false,
    musicTimer: null,
    musicStep: 0,
    enabled: false,
  };

  function ensure() {
    if (audio.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audio.ctx = new AC();
      audio.master = audio.ctx.createGain();
      audio.master.gain.value = 0.5;
      audio.master.connect(audio.ctx.destination);
      audio.enabled = true;
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!audio.enabled || audio.muted || !audio.ctx || audio.ctx.state !== 'running') return;
    const t0 = audio.ctx.currentTime + when;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(audio.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0, lowpass = 1200) {
    if (!audio.enabled || audio.muted || !audio.ctx || audio.ctx.state !== 'running') return;
    const t0 = audio.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(audio.ctx.sampleRate * dur));
    const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audio.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = lowpass;
    const gain = audio.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter); filter.connect(gain); gain.connect(audio.master);
    src.start(t0);
  }

  audio.unlock = function unlock() {
    if (ensure() && audio.ctx.state === 'suspended') audio.ctx.resume();
  };

  audio.toggleMute = function toggleMute() {
    audio.muted = !audio.muted;
    if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
    return audio.muted;
  };

  // The turkey's own voice: a quick wobbling gobble.
  audio.gobble = function gobble() {
    tone(320, 0.09, 'sawtooth', 0.16, 0, 180);
    tone(300, 0.09, 'sawtooth', 0.16, 0.09, 420);
    tone(340, 0.12, 'sawtooth', 0.16, 0.18, 200);
  };

  audio.jump = function jump() { noise(0.16, 0.12, 0, 2600); tone(280, 0.14, 'sine', 0.1, 0, 560); };
  audio.slide = function slide() { noise(0.22, 0.09, 0, 900); };
  audio.dash = function dash() { noise(0.28, 0.16, 0, 4200); tone(180, 0.25, 'square', 0.07, 0, 720); };
  audio.pickup = function pickup() { tone(880, 0.09, 'sine', 0.14); tone(1320, 0.12, 'sine', 0.12, 0.07); };
  audio.feather = function feather() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.12, 'triangle', 0.13, i * 0.06)); };
  audio.thud = function thud() { noise(0.2, 0.22, 0, 500); tone(90, 0.22, 'sine', 0.22, 0, 45); };
  audio.spotted = function spotted() { tone(220, 0.12, 'square', 0.12); tone(220, 0.12, 'square', 0.12, 0.14); tone(330, 0.2, 'square', 0.12, 0.28); };

  audio.caught = function caught() {
    [392, 370, 349, 311].forEach((f, i) => tone(f, 0.28, 'triangle', 0.16, i * 0.22));
    tone(233, 0.7, 'triangle', 0.16, 0.9);
  };

  audio.escaped = function escaped() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.16, i * 0.11));
    [784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, 0.5 + i * 0.12));
  };

  // A cheerful plucked loop: C major pentatonic walk, banjo-ish.
  const MELODY = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 587, 659, 0, 784, 880, 0];
  audio.startMusic = function startMusic() {
    if (!ensure() || audio.musicTimer) return;
    audio.musicTimer = window.setInterval(() => {
      if (audio.muted || !audio.ctx || audio.ctx.state !== 'running') return;
      const note = MELODY[audio.musicStep % MELODY.length];
      audio.musicStep += 1;
      if (note) tone(note, 0.22, 'triangle', 0.055);
      if (audio.musicStep % 8 === 0) tone(131, 0.4, 'sine', 0.06);
    }, 190);
  };

  audio.stopMusic = function stopMusic() {
    if (audio.musicTimer) { window.clearInterval(audio.musicTimer); audio.musicTimer = null; }
  };

  return audio;
}
