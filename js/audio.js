/**
 * Multi-Channel Synthesized Web Audio Engine:
 * - Granular Volume Mixer (Master, SFX, Kahvehane Ambience, Synth Radio)
 * - Tactile Okey Tile Sounds, Drink/Food Sip & Crunch, Wheel & Timer Ticks
 * - 6 Table Sound Reactions (Knock, Tile Rattle, Tea Spoon, Applause, Laugh, Eyvah)
 * - Procedural Kahvehane Room Ambience & 3-Station Mini Radio
 */
(function (global) {
  'use strict';

  const VOL_KEY = 'okey_volumes';
  let ctx = null;
  let enabled = true;

  const settings = Object.assign({
    master: 0.85,
    sfx: 0.9,
    ambience: 0.35,
    radio: 0.35,
    ambienceOn: false,
    radioStation: 'off' // 'off' | 'fasil' | 'lofi' | 'night'
  }, loadSavedSettings());

  let ambienceNodes = null;
  let ambienceDetailTimer = null;
  let radioTimer = null;
  let radioStep = 0;

  function loadSavedSettings() {
    try {
      return JSON.parse(localStorage.getItem(VOL_KEY) || '{}') || {};
    } catch (_) {
      return {};
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(VOL_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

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

  function sfxGain(base) {
    return Math.max(0.0001, base * settings.master * settings.sfx);
  }

  function ambGain(base) {
    return Math.max(0.0001, base * settings.master * settings.ambience);
  }

  function radioGain(base) {
    return Math.max(0.0001, base * settings.master * settings.radio);
  }

  function playWoodClack(freq, duration, volume, customScale) {
    const c = getCtx();
    if (!c) return;
    const scale = typeof customScale === 'number' ? customScale : settings.master * settings.sfx;
    if (scale <= 0.002) return;
    const vol = volume * scale;
    const now = c.currentTime;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + duration);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);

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
    nGain.gain.setValueAtTime(vol * 0.8, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(c.destination);
    noise.start(now);
  }

  function playRackSlide() { playWoodClack(520, 0.055, 0.2); }
  function playDraw() { playWoodClack(640, 0.065, 0.24); }
  function playDiscard() { playWoodClack(410, 0.085, 0.3); }

  function playTurnChime() {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;
    [587.33, 880].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t0 = now + idx * 0.08;
      g.gain.setValueAtTime(0.0008, t0);
      g.gain.linearRampToValueAtTime(sfxGain(0.13), t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  function playWinFanfare() {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const t0 = now + idx * 0.09;
      g.gain.setValueAtTime(sfxGain(0.18), t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.35);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  function playError() {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.16);
    g.gain.setValueAtTime(sfxGain(0.13), now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playTreatClink(scaleOverride) {
    const c = getCtx();
    if (!c) return;
    const sc = typeof scaleOverride === 'number' ? scaleOverride : settings.master * settings.sfx;
    if (sc <= 0.002) return;
    const now = c.currentTime;
    [2480, 2760].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.095;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t0 + 0.18);
      g.gain.setValueAtTime(0.14 * sc, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.19);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
  }

  function playCoinDing() {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;
    [1046.5, 1318.5].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(sfxGain(0.14), t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  function playSipSound() {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.16);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.5;
    const noise = c.createBufferSource();
    noise.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(650, now);
    filt.frequency.linearRampToValueAtTime(1450, now + 0.15);
    filt.Q.value = 3.5;
    const g = c.createGain();
    g.gain.setValueAtTime(sfxGain(0.24), now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    noise.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    noise.start(now);
  }

  function playBiteSound() {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;
    [0, 0.085].forEach((offset) => {
      const t0 = now + offset;
      const len = Math.floor(c.sampleRate * 0.055);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const noise = c.createBufferSource();
      noise.buffer = buf;
      const filt = c.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.value = 950;
      const g = c.createGain();
      g.gain.setValueAtTime(sfxGain(0.24), t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.055);
      noise.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      noise.start(t0);
    });
  }

  function playTimerTick() {
    playWoodClack(880, 0.03, 0.12);
  }

  function playWheelTick() {
    playWoodClack(1120, 0.025, 0.14);
  }

  // --- 6 TABLE SOUND REACTIONS ---
  function playTableReaction(id) {
    const c = getCtx();
    if (!c || settings.master * settings.sfx <= 0.002) return;
    const now = c.currentTime;

    if (id === 'knock') {
      // Double heavy fist/tile knock on wooden table ("TAK! TAK!")
      [0, 0.14].forEach(off => {
        const t0 = now + off;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(135, t0);
        osc.frequency.exponentialRampToValueAtTime(48, t0 + 0.11);
        g.gain.setValueAtTime(sfxGain(0.42), t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + 0.13);
      });
      return;
    }

    if (id === 'rattle') {
      [510, 630, 470, 690, 550].forEach((f, idx) => {
        setTimeout(() => playWoodClack(f, 0.045, 0.22), idx * 52);
      });
      return;
    }

    if (id === 'spoon') {
      [2520, 2820, 2600].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        const t0 = now + idx * 0.085;
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(sfxGain(0.16), t0);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.16);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + 0.17);
      });
      return;
    }

    if (id === 'clap') {
      [0, 0.09, 0.18, 0.28].forEach(off => {
        const t0 = now + off;
        const len = Math.floor(c.sampleRate * 0.06);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
        const src = c.createBufferSource();
        src.buffer = buf;
        const filt = c.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 1350;
        const g = c.createGain();
        g.gain.setValueAtTime(sfxGain(0.24), t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
        src.connect(filt);
        filt.connect(g);
        g.connect(c.destination);
        src.start(t0);
      });
      return;
    }

    if (id === 'laugh') {
      [580, 520, 470, 420].forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        const t0 = now + idx * 0.095;
        osc.frequency.setValueAtTime(f, t0);
        osc.frequency.exponentialRampToValueAtTime(f * 0.8, t0 + 0.075);
        g.gain.setValueAtTime(sfxGain(0.18), t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + 0.085);
      });
      return;
    }

    if (id === 'sigh') {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(155, now + 0.38);
      const filt = c.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 700;
      g.gain.setValueAtTime(sfxGain(0.14), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.41);
    }
  }

  // --- KAHVEHANE AMBIENCE GENERATOR ---
  function stopAmbience() {
    clearInterval(ambienceDetailTimer);
    ambienceDetailTimer = null;
    if (ambienceNodes) {
      try { ambienceNodes.src.stop(); } catch (_) {}
      try { ambienceNodes.gain.disconnect(); } catch (_) {}
      ambienceNodes = null;
    }
  }

  function syncAmbience() {
    if (!enabled || !settings.ambienceOn || settings.master * settings.ambience <= 0.005) {
      stopAmbience();
      return;
    }
    const c = getCtx();
    if (!c) return;

    if (!ambienceNodes) {
      // 3-second warm room murmur loop (lowpass brown noise)
      const len = c.sampleRate * 3;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        d[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = d[i];
        d[i] *= 1.8;
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filt = c.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 340;
      filt.Q.value = 0.7;

      const gain = c.createGain();
      gain.gain.value = ambGain(0.065);

      src.connect(filt);
      filt.connect(gain);
      gain.connect(c.destination);
      src.start();
      ambienceNodes = { src, gain };

      // Occasional distant kahvehane background clack or tea glass clink
      ambienceDetailTimer = setInterval(() => {
        if (!enabled || !settings.ambienceOn) return;
        const sc = settings.master * settings.ambience * 0.28;
        if (Math.random() < 0.55) {
          playWoodClack(440 + Math.random() * 160, 0.05, 0.16, sc);
        } else {
          playTreatClink(sc * 0.75);
        }
      }, 4800);
    } else {
      ambienceNodes.gain.gain.value = ambGain(0.065);
    }
  }

  // --- 3-STATION PROCEDURAL SYNTH MINI RADIO ---
  const RADIO_SCALES = {
    // Nihavend / Rast warm plucked intervals (D4, E4, F4, G4, A4, Bb4, C#5, D5)
    fasil: [293.66, 329.63, 349.23, 392.00, 440.00, 466.16, 554.37, 587.33],
    // Lo-fi cozy jazz chords
    lofi: [
      [293.66, 349.23, 440.00, 523.25], // Dm7
      [246.94, 349.23, 392.00, 493.88], // G7
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [220.00, 261.63, 329.63, 392.00]  // Am7
    ],
    // Dreamy acoustic night arpeggio
    night: [220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63]
  };

  function stopRadio() {
    clearInterval(radioTimer);
    radioTimer = null;
  }

  function syncRadio() {
    stopRadio();
    const st = settings.radioStation;
    if (!enabled || !st || st === 'off' || settings.master * settings.radio <= 0.005) return;

    radioStep = 0;
    const intervalMs = st === 'lofi' ? 1600 : st === 'fasil' ? 420 : 620;

    radioTimer = setInterval(() => {
      if (!enabled || settings.radioStation !== st) {
        stopRadio();
        return;
      }
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const vol = radioGain(0.055);
      if (vol <= 0.001) return;

      if (st === 'fasil') {
        const notes = RADIO_SCALES.fasil;
        const idx = [0, 2, 3, 4, 3, 2, 4, 6, 7, 4, 3, 1, 0, 4, 2, 0][radioStep % 16];
        radioStep++;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[idx], now);
        g.gain.setValueAtTime(vol * 1.1, now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.38);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.39);
      } else if (st === 'lofi') {
        const chord = RADIO_SCALES.lofi[radioStep % RADIO_SCALES.lofi.length];
        radioStep++;
        chord.forEach(freq => {
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.0005, now);
          g.gain.linearRampToValueAtTime(vol * 0.45, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0005, now + 1.5);
          osc.connect(g);
          g.connect(c.destination);
          osc.start(now);
          osc.stop(now + 1.55);
        });
      } else if (st === 'night') {
        const freq = RADIO_SCALES.night[radioStep % RADIO_SCALES.night.length];
        radioStep++;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(vol * 0.85, now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.58);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      }
    }, intervalMs);
  }

  function updateAudioSettings(partial) {
    Object.assign(settings, partial || {});
    saveSettings();
    syncAmbience();
    syncRadio();
  }

  function getAudioSettings() {
    return Object.assign({}, settings);
  }

  function toggleSound() {
    enabled = !enabled;
    if (!enabled) {
      stopAmbience();
      stopRadio();
    } else {
      syncAmbience();
      syncRadio();
    }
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
    playTimerTick,
    playWheelTick,
    playTableReaction,
    updateAudioSettings,
    getAudioSettings,
    syncAmbience,
    syncRadio,
    toggleSound,
    isSoundEnabled
  };
})(typeof window !== 'undefined' ? window : globalThis);
