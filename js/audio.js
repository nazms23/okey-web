/**
 * Real Sample + Web Audio Hybrid Sound & Live Radio Engine:
 * - Real recorded .ogg SFX in assets/sfx/ for Table Reactions & Tile Clacks (with Web Audio fallback)
 * - Real recorded Coffee Shop / Kahvehane Background Ambience
 * - Real Live Internet Radio Streaming (HTML5 Audio + HLS.js for TRT Nağme, TRT Türkü, Kral FM, SlowTürk, PowerTürk, JoyTürk, Fenomen, Lo-Fi + Live Radio Browser API Search!)
 */
(function (global) {
  'use strict';

  const VOL_KEY = 'okey_volumes_v2';

  const PRESET_RADIOS = [
    { id: 'off', name: 'Kapalı', shortName: 'Kapalı', freq: 87.5, url: '' },
    { id: 'trtturku', name: '🪕 TRT Türkü (Türkü)', shortName: 'TRT Türkü', freq: 91.2, url: 'https://rd-trtturku.medya.trt.com.tr/master_128.m3u8' },
    { id: 'trtnagme', name: '🎶 TRT Nağme (Sanat)', shortName: 'TRT Nağme', freq: 88.8, url: 'https://rd-trtnagme.medya.trt.com.tr/master.m3u8' },
    { id: 'kralfm', name: '👑 Kral FM (Damar)', shortName: 'Kral FM', freq: 92.0, url: 'https://dygedge2.radyotvonline.net/kralfm/playlist.m3u8' },
    { id: 'slowturk', name: '💛 SlowTürk', shortName: 'SlowTürk', freq: 95.3, url: 'https://stream.radyotvonline.net/hls/play/slowturk.m3u8' },
    { id: 'powerturk', name: '🎤 PowerTürk', shortName: 'PowerTürk', freq: 99.8, url: 'https://live.powerapp.com.tr/powerturk/abr/playlist.m3u8' },
    { id: 'joyturk', name: '🎸 JoyTürk', shortName: 'JoyTürk', freq: 89.0, url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK_SC?/' },
    { id: 'fenomen', name: '🔥 Radyo Fenomen', shortName: 'Fenomen', freq: 100.4, url: 'https://live.radyofenomen.com/fenomen/128/icecast.audio' },
    { id: 'trtfm', name: '📻 TRT FM', shortName: 'TRT FM', freq: 93.5, url: 'https://trt.radyotvonline.net/trtfm' },
    { id: 'lofi', name: '☕ Lo-Fi Chill 7/24', shortName: 'Lo-Fi Kahve', freq: 106.8, url: 'https://0nlineradio.radioho.st/0r-lo-fi' }
  ];

  const SFX_FILES = {
    knock: 'assets/sfx/table_thud.wav',
    clap: 'assets/sfx/clap.ogg',
    laugh: 'assets/sfx/laugh.ogg',
    rattle: 'assets/sfx/rattle.ogg',
    eyvah: 'assets/sfx/eyvah.ogg',
    boing: 'assets/sfx/boing.ogg',
    spoon: 'assets/sfx/tea_stir.wav',
    tile: 'assets/sfx/tile_hit.ogg',
    ambience: 'assets/sfx/coffee_shop.ogg'
  };

  let ctx = null;
  let enabled = true;

  const settings = Object.assign({
    master: 0.85,
    sfx: 0.9,
    ambience: 0.35,
    radio: 0.45,
    radioMuted: false,
    lastActiveStation: 'trtturku',
    ambienceOn: false,
    radioStation: 'off',
    customRadioName: '',
    customRadioUrl: ''
  }, loadSavedSettings());

  let ambienceAudio = null;
  let radioAudio = null;
  let hlsInstance = null;
  let radioStatusCb = null;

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

  function sfxVol(mult) {
    return Math.max(0, Math.min(1, settings.master * settings.sfx * (mult || 1)));
  }

  const SFX_POOL_SIZE = 4;
  const sfxPools = {};

  function acquirePooledAudio(key, src) {
    let pool = sfxPools[key];
    if (!pool) {
      pool = [];
      sfxPools[key] = pool;
    }
    for (let i = 0; i < pool.length; i++) {
      if (pool[i].el.paused || pool[i].el.ended) {
        return pool[i];
      }
    }
    if (pool.length < SFX_POOL_SIZE) {
      const el = new global.Audio(src);
      el.preload = 'auto';
      const entry = { el, stopTimer: null };
      pool.push(entry);
      return entry;
    }
    // Steal oldest voice cleanly
    const oldest = pool.shift();
    pool.push(oldest);
    return oldest;
  }

  /**
   * Plays a real recorded audio sample from assets/sfx/ using a pooled voice to avoid GC & re-decode spikes.
   */
  function playSample(key, opts) {
    if (!enabled) return false;
    const vol = sfxVol(opts && opts.vol ? opts.vol : 1);
    if (vol <= 0.005) return true;
    const src = SFX_FILES[key];
    if (!src || typeof global.Audio === 'undefined') return false;

    try {
      const voice = acquirePooledAudio(key, src);
      const a = voice.el;
      if (voice.stopTimer) {
        clearTimeout(voice.stopTimer);
        voice.stopTimer = null;
      }
      a.pause();
      a.volume = vol;
      const rate = (opts && opts.rate) ? opts.rate : 1;
      a.playbackRate = rate;
      if ('preservesPitch' in a) a.preservesPitch = rate === 1;
      a.currentTime = (opts && opts.offsetSec) ? opts.offsetSec : 0;

      const p = a.play();
      if (p && p.catch) p.catch(() => {});

      if (opts && opts.maxMs) {
        voice.stopTimer = setTimeout(() => {
          voice.stopTimer = null;
          try {
            a.pause();
          } catch (_) {}
        }, opts.maxMs);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  // Fallback subtle Web Audio wood clack if running in headless test
  function playSynthClack(freq, duration, volume) {
    const c = getCtx();
    if (!c) return;
    const vol = sfxVol(volume);
    if (vol <= 0.003) return;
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
  }

  function playRackSlide() {
    if (!playSample('tile', { vol: 0.42, rate: 1.18, maxMs: 280 })) {
      playSynthClack(520, 0.055, 0.2);
    }
  }

  function playDraw() {
    if (!playSample('tile', { vol: 0.58, rate: 1.06, maxMs: 320 })) {
      playSynthClack(640, 0.065, 0.24);
    }
  }

  function playDiscard() {
    if (!playSample('tile', { vol: 0.78, rate: 0.92, maxMs: 360 })) {
      playSynthClack(410, 0.085, 0.3);
    }
  }

  function playTurnChime() {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
    const now = c.currentTime;
    // Bright unmistakable 3-note rising chime when turn arrives!
    [523.25, 659.25, 987.77].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const t0 = now + idx * 0.075;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(sfxVol(0.22), t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.28);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.29);
    });
  }

  function playWinFanfare() {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const t0 = now + idx * 0.09;
      g.gain.setValueAtTime(sfxVol(0.2), t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.35);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  function playError() {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.16);
    g.gain.setValueAtTime(sfxVol(0.13), now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playTreatClink() {
    // Play the crisp rim-clink portion of tea_stir.wav
    playSample('spoon', { vol: 0.72, offsetSec: 0.62, maxMs: 320 });
  }

  function playCoinDing() {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
    const now = c.currentTime;
    [1046.5, 1318.5].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(sfxVol(0.15), t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  function playSipSound() {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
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
    g.gain.setValueAtTime(sfxVol(0.26), now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    noise.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    noise.start(now);
  }

  function playBiteSound() {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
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
      g.gain.setValueAtTime(sfxVol(0.25), t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.055);
      noise.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      noise.start(t0);
    });
  }

  function playTimerTick() {
    playSynthClack(880, 0.03, 0.14);
  }

  function playWheelTick() {
    playSample('tile', { vol: 0.35, rate: 1.45, maxMs: 140 });
  }

  /**
   * Tactile mechanical vintage radio push-button click + subtle 75ms FM tuning static whisper.
   */
  function playRadioSwitchClick(withStatic) {
    const c = getCtx();
    if (!c || sfxVol(1) <= 0.005) return;
    const now = c.currentTime;

    // Crisp mechanical button latch click
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.028);
    g.gain.setValueAtTime(sfxVol(0.18), now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.032);

    if (withStatic) {
      const len = Math.floor(c.sampleRate * 0.085);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.35;
      }
      const noise = c.createBufferSource();
      noise.buffer = buf;
      const filt = c.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1400, now + 0.015);
      filt.frequency.linearRampToValueAtTime(2600, now + 0.09);
      filt.Q.value = 1.8;
      const ng = c.createGain();
      ng.gain.setValueAtTime(sfxVol(0.12), now + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
      noise.connect(filt);
      filt.connect(ng);
      ng.connect(c.destination);
      noise.start(now + 0.015);
    }
  }

  // --- 6 REAL RECORDED TABLE SOUND REACTIONS ---
  function playTableReaction(id) {
    if (!enabled || sfxVol(1) <= 0.005) return;

    if (id === 'knock') {
      playSample('knock', { vol: 1.0 });
      return;
    }
    if (id === 'rattle') {
      playSample('rattle', { vol: 0.85, maxMs: 1200 });
      [0, 75, 145, 225, 310].forEach((ms, i) => {
        setTimeout(() => {
          playSample('tile', { vol: 0.72, rate: 0.88 + (i % 3) * 0.11, maxMs: 280 });
        }, ms);
      });
      return;
    }
    if (id === 'spoon') {
      playSample('spoon', { vol: 0.92 });
      return;
    }
    if (id === 'clap') {
      playSample('clap', { vol: 0.9, maxMs: 2200 });
      return;
    }
    if (id === 'laugh') {
      playSample('laugh', { vol: 0.9, maxMs: 2600 });
      return;
    }
    if (id === 'sigh') {
      playSample('boing', { vol: 0.85, maxMs: 1900 });
    }
  }

  // --- REAL RECORDED KAHVEHANE / COFFEE SHOP AMBIENCE ---
  function stopAmbience() {
    if (ambienceAudio) {
      try { ambienceAudio.pause(); } catch (_) {}
      ambienceAudio = null;
    }
  }

  function syncAmbience() {
    const vol = Math.max(0, Math.min(1, settings.master * settings.ambience));
    if (!enabled || !settings.ambienceOn || vol <= 0.005) {
      stopAmbience();
      return;
    }
    if (typeof global.Audio === 'undefined') return;

    if (!ambienceAudio) {
      ambienceAudio = new global.Audio(SFX_FILES.ambience);
      ambienceAudio.loop = true;
      ambienceAudio.preload = 'auto';
    }
    ambienceAudio.volume = vol;
    if (ambienceAudio.paused) {
      const p = ambienceAudio.play();
      if (p && p.catch) p.catch(() => {});
    }
  }

  // Resume saved ambience on first user interaction if browser blocked initial autoplay
  if (typeof global.document !== 'undefined') {
    const unlockOnce = () => {
      if (settings.ambienceOn) syncAmbience();
    };
    global.document.addEventListener('pointerdown', unlockOnce, { once: true });
  }

  // --- REAL LIVE INTERNET RADIO PLAYER (MP3 / AAC / HLS .m3u8) ---
  function notifyRadioStatus(text, isErr) {
    if (radioStatusCb) radioStatusCb(text, !!isErr);
  }

  function destroyHls() {
    if (hlsInstance) {
      try { hlsInstance.destroy(); } catch (_) {}
      hlsInstance = null;
    }
  }

  function stopRadio() {
    destroyHls();
    if (radioAudio) {
      try {
        radioAudio.pause();
        radioAudio.removeAttribute('src');
        radioAudio.load();
      } catch (_) {}
      radioAudio = null;
    }
  }

  function getActiveRadioTarget() {
    if (settings.radioStation === 'off') return null;
    if (settings.radioStation === 'custom' && settings.customRadioUrl) {
      const cName = settings.customRadioName || 'Canlı Radyo';
      return { id: 'custom', name: cName, shortName: cName.slice(0, 18), freq: 107.6, url: settings.customRadioUrl };
    }
    return PRESET_RADIOS.find(r => r.id === settings.radioStation) || null;
  }

  function getCurrentListeningInfo() {
    const target = getActiveRadioTarget();
    if (!enabled || settings.radioMuted || !target || !target.url || settings.radio <= 0.005) {
      return {
        active: false,
        stationId: settings.radioStation || 'off',
        shortName: '',
        fullName: 'Kapalı',
        freq: target ? target.freq : 87.5,
        url: target ? target.url : '',
        muted: !!settings.radioMuted
      };
    }
    return {
      active: true,
      stationId: target.id,
      shortName: target.shortName || target.name,
      fullName: target.name,
      freq: target.freq || 100.0,
      url: target.url,
      muted: false
    };
  }

  let currentPlayingUrl = '';

  function syncRadio() {
    const target = getActiveRadioTarget();
    if (target && target.id && target.id !== 'off') {
      settings.lastActiveStation = target.id;
    }
    const vol = settings.radioMuted ? 0 : Math.max(0, Math.min(1, settings.master * settings.radio));

    if (!enabled || settings.radioMuted || !target || !target.url) {
      currentPlayingUrl = '';
      stopRadio();
      notifyRadioStatus(settings.radioMuted && target ? `🔇 Sessizde: ${target.shortName || target.name}` : 'Radyo kapalı.');
      return;
    }

    if (typeof global.Audio === 'undefined') return;

    // If already streaming the exact same URL, just adjust volume smoothly!
    if (radioAudio && currentPlayingUrl === target.url) {
      radioAudio.volume = vol;
      if (radioAudio.paused && vol > 0.005) {
        radioAudio.play().catch(() => {});
      }
      return;
    }

    stopRadio();
    currentPlayingUrl = target.url;
    notifyRadioStatus(`📻 Bağlanıyor: ${target.name}...`);

    const audio = new global.Audio();
    audio.volume = vol;
    audio.preload = 'auto';
    radioAudio = audio;

    audio.addEventListener('playing', () => {
      notifyRadioStatus(`🟢 Canlı Yayında: ${target.name}`);
    });

    audio.addEventListener('error', () => {
      notifyRadioStatus(`⚠️ ${target.name} yayınına şu an ulaşılamadı, başka istasyon deneyin.`, true);
    });

    const isM3u8 = target.url.includes('.m3u8');
    if (isM3u8 && global.Hls && global.Hls.isSupported()) {
      const hls = new global.Hls({ enableWorker: true });
      hlsInstance = hls;
      hls.loadSource(target.url);
      hls.attachMedia(audio);
      hls.on(global.Hls.Events.MANIFEST_PARSED, () => {
        audio.play().catch(() => {
          notifyRadioStatus(`▶️ Çalmak için sayfaya veya istasyona tekrar tıklayın: ${target.name}`);
        });
      });
      hls.on(global.Hls.Events.ERROR, (_, data) => {
        if (data && data.fatal) {
          notifyRadioStatus(`⚠️ ${target.name} HLS bağlantısı kesildi.`, true);
        }
      });
    } else {
      audio.src = target.url;
      audio.play().catch(() => {
        notifyRadioStatus(`⚠️ ${target.name} başlatılamadı (başka bir radyo seçin).`, true);
      });
    }
  }

  /**
   * Searches real live HTTPS radio stations worldwide / in Turkey via Radio Browser API mirrors.
   */
  async function searchLiveRadios(queryText) {
    const q = encodeURIComponent(String(queryText || '').trim());
    const mirrors = [
      'https://de1.api.radio-browser.info',
      'https://fi1.api.radio-browser.info',
      'https://at1.api.radio-browser.info'
    ];
    const path = q
      ? `/json/stations/search?name=${q}&is_https=true&hidebroken=true&order=clickcount&reverse=true&limit=14`
      : `/json/stations/search?countrycode=TR&is_https=true&hidebroken=true&order=clickcount&reverse=true&limit=14`;

    for (const base of mirrors) {
      try {
        const res = await fetch(base + path);
        if (!res.ok) continue;
        const list = await res.json();
        if (Array.isArray(list)) {
          return list
            .filter(st => st.url_resolved && st.url_resolved.startsWith('https://'))
            .map(st => ({
              name: st.name.trim(),
              country: st.countrycode || '',
              url: st.url_resolved
            }));
        }
      } catch (_) {}
    }
    return [];
  }

  function playCustomRadioStream(name, url) {
    settings.radioStation = 'custom';
    settings.customRadioName = name;
    settings.customRadioUrl = url;
    currentPlayingUrl = '';
    saveSettings();
    syncRadio();
  }

  function onRadioStatus(fn) {
    radioStatusCb = fn;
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
    PRESET_RADIOS,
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
    playRadioSwitchClick,
    playTableReaction,
    searchLiveRadios,
    playCustomRadioStream,
    getCurrentListeningInfo,
    onRadioStatus,
    updateAudioSettings,
    getAudioSettings,
    syncAmbience,
    syncRadio,
    toggleSound,
    isSoundEnabled
  };
})(typeof window !== 'undefined' ? window : globalThis);
