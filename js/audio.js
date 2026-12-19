/**
 * Synthesized Web Audio API Tile & Table Sound Effects (Zero external assets)
 */
(function (global) {
  'use strict';

  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playWoodClack(freq, duration, volume) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;

    // Short percussive woody tone
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);

    // Crisp transient click burst
    const bufferSize = Math.floor(c.sampleRate * 0.018);
    const noiseBuffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }
    const noise = c.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq * 2.1;
    filter.Q.value = 2.2;

    const nGain = c.createGain();
    nGain.gain.setValueAtTime(volume * 0.8, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(c.destination);
    noise.start(now);
  }

  function playRackSlide() {
    playWoodClack(520, 0.055, 0.18);
  }

  function playDraw() {
    playWoodClack(640, 0.065, 0.22);
  }

  function playDiscard() {
    playWoodClack(410, 0.085, 0.28);
  }

  function playTurnChime() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    [587.33, 880].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t0 = now + idx * 0.08;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.12, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  function playWinFanfare() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const t0 = now + idx * 0.09;
      g.gain.setValueAtTime(0.16, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  function playError() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.16);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playTreatClink() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    // Double tea-glass & spoon metallic clink ("çın-çın!")
    [2480, 2760].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.095;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t0 + 0.18);
      g.gain.setValueAtTime(0.13, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.19);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
  }

  function playCoinDing() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    [1046.5, 1318.5].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.12, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  function playSipSound() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    // Soft liquid slurp ("hüüp") + gentle gulp tone
    const len = Math.floor(c.sampleRate * 0.16);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.5;
    }
    const noise = c.createBufferSource();
    noise.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(650, now);
    filt.frequency.linearRampToValueAtTime(1450, now + 0.15);
    filt.Q.value = 3.5;

    const g = c.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    noise.start(now);

    // Subtle gulp pop at the end
    const osc = c.createOscillator();
    const og = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.2);
    og.gain.setValueAtTime(0.09, now + 0.14);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(og);
    og.connect(c.destination);
    osc.start(now + 0.14);
    osc.stop(now + 0.22);
  }

  function playBiteSound() {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;
    // Double crunchy bite ("kıtır-kıtır!")
    [0, 0.085].forEach((offset) => {
      const t0 = now + offset;
      const len = Math.floor(c.sampleRate * 0.055);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      }
      const noise = c.createBufferSource();
      noise.buffer = buf;
      const filt = c.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.value = 950;
      const g = c.createGain();
      g.gain.setValueAtTime(0.22, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
      noise.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      noise.start(t0);
    });
  }

  function toggleSound() {
    enabled = !enabled;
    return enabled;
  }

  function isSoundEnabled() {
    return enabled;
  }

  global.OkeyAudio = {
    playRackSlide,
    playDraw,
    playDiscard,
    playTurnChime,
    playWinFanfare,
    playError,
    playTreatClink,
    playCoinDing,
    playSipSound,
    playBiteSound,
    toggleSound,
    isSoundEnabled
  };
})(typeof window !== 'undefined' ? window : globalThis);
