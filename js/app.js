/**
 * Klasik Okey Web Application Controller
 * Handles UI state, 2/3/4-player perspective rendering, Drag & Drop + Touch rack controls,
 * Host-authoritative game state, AI bot scheduling, and WebRTC P2P synchronization.
 */
(function (global) {
  'use strict';

  const E = global.OkeyEngine;
  const Bot = global.OkeyBot;
  const AudioFX = global.OkeyAudio;

  const TREATS = [
    { id: 'cay', name: 'Tavşan Kanı Çay', emoji: '☕', cost: 10, verb: 'çay söyledi' },
    { id: 'simit', name: 'Sıcak Simit', emoji: '🥯', cost: 15, verb: 'sıcak simit attı' },
    { id: 'tost', name: 'Karışık Tost', emoji: '🥪', cost: 30, verb: 'karışık tost ısmarladı' },
    { id: 'ayran', name: 'Yayık Ayranı', emoji: '🥛', cost: 15, verb: 'köpüklü ayran yolladı' },
    { id: 'kahve', name: 'Türk Kahvesi', emoji: '🍵', cost: 25, verb: 'Türk kahvesi söyledi' },
    { id: 'baklava', name: 'Fıstıklı Baklava', emoji: '🍯', cost: 50, verb: 'tepsi baklavası açtı' }
  ];

  const BOT_TREAT_REPLIES = {
    cay: ['Eyvallah, çay harika geldi! ☕', 'Kesene bereket usta! ☕', 'Tavşan kanı olmuş, sağ olasın!'],
    simit: ['Ooo çıtır simit, eyvallah! 🥯', 'Çayın yanına ne giderdi be! 🥯', 'Sağ olasın usta, afiyetle!'],
    tost: ['Karışık tost can kurtardı 😋', 'Kesen dert görmesin! 🥪', 'Ooo bol kaşarlı, eyvallah!'],
    ayran: ['Buz gibi yayık ayranı, sağ ol! 🥛', 'İçim ferahladı valla! 🥛'],
    kahve: ['Kırk yıl hatırı var, sağ olasın! 🍵', 'Köpüğü de tam kıvamında!'],
    baklava: ['Ooo ağzımız tatlandı, kesene bereket! 🍯', 'Fıstıklı baklava ha, kralsın! 🍯']
  };

  const SHOP_CATALOG = {
    tables: [
      { id: 'classic', name: 'Klasik Yeşil Çuha', desc: 'Geleneksel zümrüt yeşili çuha ve ceviz çerçeve.', cost: 0 },
      { id: 'bordo', name: 'Bordo Kadife Salon', desc: 'Asil koyu bordo kadife masa ve maun kenar.', cost: 0 },
      { id: 'aegean', name: 'Ege Gece Mavisi', desc: 'Derin safir lacivert çuha ve koyu ahşap çerçeve.', cost: 150 },
      { id: 'amber', name: 'Kehribar Ocakbaşı', desc: 'Sıcak bakır ve kehribar tonlu nostaljik masa.', cost: 250 },
      { id: 'ottoman', name: 'Osmanlı Saray İşlemesi', desc: 'Altın şeritli, geometrik işlemeli lüks zümrüt masa.', cost: 400 },
      { id: 'neon', name: 'Gece Neon VIP', desc: 'Parlayan turkuaz neon çerçeveli obsidyen VIP salon.', cost: 600 }
    ],
    racks: [
      { id: 'walnut', name: 'Klasik Ceviz Istaka', desc: 'Doğal sıcak ceviz ağacı ıstaka.', cost: 0 },
      { id: 'oak', name: 'Açık Kayın Ahşap', desc: 'Ferah açık meşe ve kayın ağacı dokusu.', cost: 0 },
      { id: 'ebony', name: 'Koyu Abanoz & Altın', desc: 'Siyah abanoz gövde ve altın şerit ayracı.', cost: 200 },
      { id: 'mahogany', name: 'Sedefli Kızıl Maun', desc: 'Sedef şeritli kızıl maun usta ıstakası.', cost: 380 },
      { id: 'marble', name: 'İtalyan Siyah Mermer', desc: 'Altın damarlı lüks siyah mermer VIP ıstaka.', cost: 550 }
    ],
    tiles: [
      { id: 'classic', name: 'Klasik Fildişi Taş', desc: 'Geleneksel krem taş ve yuvarlak çukur göbek.', cost: 0 },
      { id: 'capsule', name: 'Oval Porselen', desc: 'Yumuşak oval köşeli beyaz porselen ve elmas göbek.', cost: 0 },
      { id: 'retro', name: 'Keskin Köşe Antika Kemik', desc: 'Nostaljik keskin hatlı kemik taş ve tırnaklı rakamlar.', cost: 180 },
      { id: 'obsidian', name: 'Siyah Obsidyen (Gece)', desc: 'Mat siyah taş üzerinde yüksek kontrastlı canlı rakamlar.', cost: 450 },
      { id: 'royal', name: 'Altın Varaklı Kraliyet', desc: 'Altın çerçeveli sedefli fildişi özel VIP taş serisi.', cost: 750 }
    ],
    avatars: [
      { id: 'letter', name: 'Klasik Baş Harf', desc: 'İsminin baş harfiyle sade oyuncu rozeti.', cost: 0, icon: null, frame: '' },
      { id: 'tea', name: 'Çay Tiryakisi', desc: 'Masanın demli çay müdavimi (Online görünür).', cost: 0, icon: '☕', frame: '' },
      { id: 'nazar', name: 'Nazar Boncuğu', desc: 'Turkuaz neon çerçeveli nazarlık (Online görünür).', cost: 120, icon: '🧿', frame: 'avatar-frame-neon' },
      { id: 'eagle', name: 'Usta Kartal', desc: 'Keskin gözlü taş takipçisi rozeti (Online görünür).', cost: 250, icon: '🦅', frame: '' },
      { id: 'crown', name: 'Okey Kralı', desc: 'Altın taç ve parlayan altın çerçeve (Online görünür).', cost: 500, icon: '👑', frame: 'avatar-frame-gold' },
      { id: 'fire', name: 'Seri Katili', desc: 'Alevli kor çerçeve ve ateş rozeti (Online görünür).', cost: 650, icon: '🔥', frame: 'avatar-frame-fire' }
    ]
  };

  function loadOwnedItems() {
    try {
      const parsed = JSON.parse(localStorage.getItem('okey_owned_items') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function loadEquippedItems() {
    const defaults = { tables: 'classic', racks: 'walnut', tiles: 'classic', avatars: 'letter' };
    try {
      const parsed = JSON.parse(localStorage.getItem('okey_equipped') || '{}');
      return Object.assign(defaults, parsed || {});
    } catch (_) {
      return defaults;
    }
  }

  function loadInitialCoins() {
    const raw = Number(localStorage.getItem('okey_coins'));
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 500;
  }

  // --- APPLICATION STATE ---
  const state = {
    mode: 'offline', // 'offline' | 'host' | 'guest'
    nickname: localStorage.getItem('okey_nickname') || 'Oyuncu',
    coins: loadInitialCoins(),
    ownedItems: new Set(loadOwnedItems()),
    equipped: loadEquippedItems(),
    activeShopCategory: 'tables',
    lastFreeCoinAt: 0,
    treatTarget: 'all', // 'all' | number (seatIndex)
    seatTreats: {}, // seatIndex -> Array<{ id, emoji, expiresAt }>
    seatBubbles: {}, // seatIndex -> { text, expiresAt, timer }
    rewardedRoundKey: null,
    settings: {
      quickPlayers: 4,
      quickScore: 20,
      quickDifficulty: 'hard',
      hostPlayers: 4,
      hostScore: 20
    },
    net: new global.OkeyNetwork(),

    // Lobby / Match participants
    capacity: 4,
    startScore: 20,
    botDifficulty: 'hard',
    seats: [], // { seatIndex, name, type: 'human'|'bot'|'empty', peerId: null|string, score: number }
    mySeatIndex: 0,
    matchOver: false,

    // Authoritative round state (present on offline & host)
    authRound: null,

    // Client view state (used for rendering on offline, host, and guest)
    view: null,

    // Local Player Rack UI state (30 slots: 2 rows x 15 cols)
    rackSlots: new Array(30).fill(null),
    rackRoundKey: null,
    selectedTileId: null,
    lastDrawnTileId: null,
    pendingDrawTargetSlot: null,
    hideRealOkey: false,

    // Dragging state
    dragSource: null, // { kind: 'rack'|'deck'|'discard', slotIndex?: number, tileId?: string }

    // Bot timer handle
    botTimer: null,
    toastTimer: null
  };

  // --- DOM REFERENCES ---
  const dom = {};

  function cacheDom() {
    const ids = [
      'screen-home', 'screen-lobby', 'screen-game',
      'room-badge', 'room-code-text', 'btn-copy-code', 'btn-copy-link',
      'coin-wallet', 'coin-balance-text', 'btn-free-coins', 'btn-customize',
      'btn-rules', 'btn-sound', 'btn-leave',
      'input-nickname', 'input-room-code', 'home-status',
      'btn-start-quick', 'btn-create-room', 'btn-join-room',
      'lobby-room-code', 'lobby-seats', 'lobby-host-controls', 'lobby-guest-msg',
      'btn-fill-bots', 'btn-launch-online',
      'felt-table', 'seat-top', 'seat-left', 'seat-right',
      'discard-top-left', 'discard-top-right', 'discard-bottom-left', 'discard-bottom-right',
      'gosterge-slot', 'deck-pile', 'deck-count', 'finish-dropzone',
      'round-label', 'okey-indicator-text', 'turn-status-text', 'table-toast', 'treat-fx-layer',
      'my-seat-info', 'my-name-label', 'my-score-label', 'my-cifte-badge', 'my-treats-tray',
      'btn-sort-runs', 'btn-sort-pairs', 'btn-flip-okey',
      'btn-gosterge', 'btn-cifte-declare', 'btn-discard-selected', 'btn-finish-selected',
      'rack-row-0', 'rack-row-1',
      'btn-toggle-treats', 'treat-panel', 'btn-close-treats', 'treat-targets', 'treat-items-grid',
      'btn-toggle-chat', 'chat-unread', 'chat-panel', 'btn-close-chat',
      'chat-messages', 'chat-form', 'chat-input',
      'modal-result', 'result-title', 'result-subtitle', 'winning-hand-preview',
      'score-table-body', 'btn-next-round', 'btn-back-lobby',
      'modal-customize', 'shop-coin-text', 'btn-close-customize', 'shop-tabs', 'shop-items-grid',
      'modal-rules', 'btn-close-rules'
    ];
    for (const id of ids) {
      dom[id] = document.getElementById(id);
    }
  }

  // --- INITIALIZATION ---
  function init() {
    cacheDom();
    dom['input-nickname'].value = state.nickname;
    applyEquippedThemes();
    renderCoinBalance();

    bindMenuEvents();
    bindShopEvents();
    bindTableEvents();
    bindNetworkEvents();
    buildEmptyRackDOM();

    // Check URL query parameter ?room=XXXXXX for instant invite joining
    const params = new URLSearchParams(window.location.search);
    const invitedRoom = params.get('room');
    if (invitedRoom) {
      switchMenuTab('join');
      dom['input-room-code'].value = invitedRoom.trim().toUpperCase();
    }
  }

  function showScreen(screenId) {
    ['screen-home', 'screen-lobby', 'screen-game'].forEach(id => {
      dom[id].classList.toggle('active', id === screenId);
    });
    const inSession = screenId !== 'screen-home';
    dom['btn-leave'].classList.toggle('hidden', !inSession);
    const showCode = inSession && state.net.roomCode;
    dom['room-badge'].classList.toggle('hidden', !showCode);
    if (showCode) {
      dom['room-code-text'].textContent = state.net.roomCode;
    }
  }

  function showHomeStatus(msg, isError) {
    const el = dom['home-status'];
    if (!msg) {
      el.classList.add('hidden');
      return;
    }
    el.textContent = msg;
    el.classList.toggle('error', !!isError);
    el.classList.remove('hidden');
  }

  function showTableToast(msg, durationMs) {
    const el = dom['table-toast'];
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, durationMs || 3200);
  }

  function getCleanNickname() {
    const raw = (dom['input-nickname'].value || '').trim();
    const clean = raw.slice(0, 16) || 'Oyuncu';
    state.nickname = clean;
    localStorage.setItem('okey_nickname', clean);
    return clean;
  }

  // --- MENU & LOBBY EVENTS ---
  function switchMenuTab(tabName) {
    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    ['quick', 'host', 'join'].forEach(t => {
      document.getElementById('tab-' + t).classList.toggle('active', t === tabName);
    });
    showHomeStatus('');
  }

  function bindMenuEvents() {
    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.addEventListener('click', () => switchMenuTab(btn.dataset.tab));
    });

    document.querySelectorAll('.segmented').forEach(group => {
      const setting = group.dataset.setting;
      group.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('button').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const val = btn.dataset.val;
          if (setting === 'quick-players') state.settings.quickPlayers = Number(val);
          if (setting === 'quick-score') state.settings.quickScore = Number(val);
          if (setting === 'quick-difficulty') state.settings.quickDifficulty = val;
          if (setting === 'host-players') state.settings.hostPlayers = Number(val);
          if (setting === 'host-score') state.settings.hostScore = Number(val);
        });
      });
    });

    // Start Quick Bot Game
    dom['btn-start-quick'].addEventListener('click', () => {
      const name = getCleanNickname();
      state.mode = 'offline';
      state.net.destroy();
      state.capacity = state.settings.quickPlayers;
      state.startScore = state.settings.quickScore;
      state.botDifficulty = state.settings.quickDifficulty;
      state.mySeatIndex = 0;
      state.seats = [];

      for (let i = 0; i < state.capacity; i++) {
        if (i === 0) {
          state.seats.push({
            seatIndex: 0,
            name: name,
            type: 'human',
            peerId: 'local',
            score: state.startScore,
            avatarId: state.equipped.avatars || 'letter'
          });
        } else {
          state.seats.push({
            seatIndex: i,
            name: Bot.BOT_NAMES[(i - 1) % Bot.BOT_NAMES.length] + ' (Bot)',
            type: 'bot',
            peerId: null,
            score: state.startScore,
            avatarId: 'letter'
          });
        }
      }
      startAuthoritativeMatch(true);
    });

    // Create Online P2P Room
    dom['btn-create-room'].addEventListener('click', async () => {
      const name = getCleanNickname();
      dom['btn-create-room'].disabled = true;
      showHomeStatus('WebRTC P2P odası oluşturuluyor...');
      try {
        const code = await state.net.createRoom();
        state.mode = 'host';
        state.capacity = state.settings.hostPlayers;
        state.startScore = state.settings.hostScore;
        state.botDifficulty = 'hard';
        state.mySeatIndex = 0;
        state.seats = [];
        for (let i = 0; i < state.capacity; i++) {
          if (i === 0) {
            state.seats.push({
              seatIndex: 0,
              name: name,
              type: 'human',
              peerId: 'host',
              score: state.startScore,
              avatarId: state.equipped.avatars || 'letter'
            });
          } else {
            state.seats.push({ seatIndex: i, name: 'Boş Koltuk', type: 'empty', peerId: null, score: state.startScore, avatarId: 'letter' });
          }
        }
        showHomeStatus('');
        renderLobby();
        showScreen('screen-lobby');
      } catch (err) {
        showHomeStatus(err.message, true);
      } finally {
        dom['btn-create-room'].disabled = false;
      }
    });

    // Join Online P2P Room
    dom['btn-join-room'].addEventListener('click', async () => {
      const name = getCleanNickname();
      const code = dom['input-room-code'].value;
      dom['btn-join-room'].disabled = true;
      showHomeStatus('Odaya bağlanılıyor...');
      try {
        const welcome = await state.net.joinRoom(code, name, state.equipped.avatars || 'letter');
        state.mode = 'guest';
        state.mySeatIndex = welcome.seatIndex;
        state.capacity = welcome.lobby.capacity;
        state.startScore = welcome.lobby.startScore;
        state.seats = welcome.lobby.seats;
        showHomeStatus('');
        if (welcome.inGame && welcome.view) {
          applyGameView(welcome.view);
          showScreen('screen-game');
        } else {
          renderLobby();
          showScreen('screen-lobby');
        }
      } catch (err) {
        showHomeStatus(err.message, true);
      } finally {
        dom['btn-join-room'].disabled = false;
      }
    });

    // Fill Empty Seats with Bots in Lobby
    dom['btn-fill-bots'].addEventListener('click', () => {
      if (state.mode !== 'host') return;
      fillRemainingSeatsWithBots();
      broadcastLobbyState();
      renderLobby();
    });

    // Launch Online Match from Lobby
    dom['btn-launch-online'].addEventListener('click', () => {
      if (state.mode !== 'host') return;
      // Automatically fill any remaining empty seats with bots so game starts cleanly
      fillRemainingSeatsWithBots();
      broadcastLobbyState();
      startAuthoritativeMatch(true);
    });

    // Topbar buttons
    dom['btn-copy-code'].addEventListener('click', () => {
      if (!state.net.roomCode) return;
      navigator.clipboard.writeText(state.net.roomCode).then(() => {
        dom['btn-copy-code'].textContent = 'Kopyalandı!';
        setTimeout(() => { dom['btn-copy-code'].textContent = 'Kopyala'; }, 1500);
      }).catch(() => {});
    });

    dom['btn-copy-link'].addEventListener('click', () => {
      if (!state.net.roomCode) return;
      const url = window.location.origin + window.location.pathname + '?room=' + state.net.roomCode;
      navigator.clipboard.writeText(url).then(() => {
        dom['btn-copy-link'].textContent = 'Kopyalandı!';
        setTimeout(() => { dom['btn-copy-link'].textContent = 'Link'; }, 1500);
      }).catch(() => {});
    });

    dom['btn-sound'].addEventListener('click', () => {
      const on = AudioFX.toggleSound();
      dom['btn-sound'].textContent = on ? '🔊 Ses' : '🔇 Sessiz';
    });

    dom['btn-free-coins'].addEventListener('click', () => {
      const now = Date.now();
      if (now - state.lastFreeCoinAt < 8000) {
        showTableToast('Birkaç saniye sonra tekrar ücretsiz coin alabilirsin 🪙');
        return;
      }
      state.lastFreeCoinAt = now;
      addCoins(250);
      AudioFX.playCoinDing();
      if (dom['screen-game'].classList.contains('active')) {
        showTableToast('🪙 Kahveci ikramı: +250 Coin cüzdanına eklendi!');
      } else {
        showHomeStatus('🪙 +250 ücretsiz Coin cüzdanına eklendi!');
      }
    });

    dom['btn-rules'].addEventListener('click', () => {
      dom['modal-rules'].classList.remove('hidden');
    });

    dom['btn-close-rules'].addEventListener('click', () => {
      dom['modal-rules'].classList.add('hidden');
    });

    dom['btn-leave'].addEventListener('click', () => {
      leaveToMainMenu();
    });

    dom['btn-back-lobby'].addEventListener('click', () => {
      dom['modal-result'].classList.add('hidden');
      leaveToMainMenu();
    });

    dom['btn-next-round'].addEventListener('click', () => {
      dom['modal-result'].classList.add('hidden');
      if (state.mode === 'guest') {
        state.net.sendToHost({ type: 'REQUEST_NEXT_ROUND' });
        return;
      }
      if (state.matchOver) {
        startAuthoritativeMatch(true);
      } else {
        startNextAuthoritativeRound();
      }
    });
  }

  function fillRemainingSeatsWithBots() {
    let botNum = 0;
    for (let i = 0; i < state.seats.length; i++) {
      if (state.seats[i].type === 'empty') {
        const bName = Bot.BOT_NAMES[(i + botNum) % Bot.BOT_NAMES.length] + ' (Bot)';
        botNum++;
        state.seats[i] = {
          seatIndex: i,
          name: bName,
          type: 'bot',
          peerId: null,
          score: state.startScore
        };
      }
    }
  }

  function leaveToMainMenu() {
    clearTimeout(state.botTimer);
    state.net.destroy();
    state.mode = 'offline';
    state.authRound = null;
    state.view = null;
    state.rackSlots.fill(null);
    state.rackRoundKey = null;
    state.seatTreats = {};
    state.seatBubbles = {};
    dom['modal-result'].classList.add('hidden');
    dom['chat-panel'].classList.add('hidden');
    dom['treat-panel'].classList.add('hidden');
    dom['chat-messages'].innerHTML = '';
    showScreen('screen-home');
  }

  function renderCoinBalance() {
    if (dom['coin-balance-text']) {
      dom['coin-balance-text'].textContent = String(state.coins);
    }
    if (dom['shop-coin-text']) {
      dom['shop-coin-text'].textContent = String(state.coins);
    }
    if (dom['treat-panel'] && !dom['treat-panel'].classList.contains('hidden')) {
      renderTreatPanel();
    }
    if (dom['modal-customize'] && !dom['modal-customize'].classList.contains('hidden')) {
      renderShopItems();
    }
  }

  function addCoins(delta) {
    state.coins = Math.max(0, Math.floor(state.coins + delta));
    localStorage.setItem('okey_coins', String(state.coins));
    renderCoinBalance();
  }

  function renderLobby() {
    dom['lobby-room-code'].textContent = state.net.roomCode || '------';
    const isHost = state.mode === 'host';
    dom['lobby-host-controls'].classList.toggle('hidden', !isHost);
    dom['lobby-guest-msg'].classList.toggle('hidden', isHost);

    const container = dom['lobby-seats'];
    container.innerHTML = '';

    state.seats.forEach((seat, idx) => {
      const card = document.createElement('div');
      card.className = 'lobby-seat-card' + (seat.type === 'empty' ? ' empty' : '');

      const roleLabel = idx === 0
        ? 'Masa Sahibi'
        : seat.type === 'human'
          ? 'Online Oyuncu'
          : seat.type === 'bot'
            ? 'Yapay Zeka Bot'
            : 'Oyuncu Bekleniyor...';

      const meta = document.createElement('div');
      meta.className = 'seat-meta';
      meta.innerHTML = `<strong>${escapeHtml(seat.name)}</strong><small>Koltuk ${idx + 1} · ${roleLabel}</small>`;
      card.appendChild(meta);

      if (isHost && idx > 0) {
        const btn = document.createElement('button');
        btn.className = 'icon-btn';
        if (seat.type === 'empty') {
          btn.textContent = '+ Bot Ekle';
          btn.addEventListener('click', () => {
            state.seats[idx] = {
              seatIndex: idx,
              name: Bot.BOT_NAMES[(idx - 1) % Bot.BOT_NAMES.length] + ' (Bot)',
              type: 'bot',
              peerId: null,
              score: state.startScore
            };
            broadcastLobbyState();
            renderLobby();
          });
        } else {
          btn.textContent = 'Kaldır';
          btn.addEventListener('click', () => {
            if (seat.type === 'human' && seat.peerId) {
              state.net.sendToGuest(seat.peerId, { type: 'KICKED' });
            }
            state.seats[idx] = {
              seatIndex: idx,
              name: 'Boş Koltuk',
              type: 'empty',
              peerId: null,
              score: state.startScore
            };
            broadcastLobbyState();
            renderLobby();
          });
        }
        card.appendChild(btn);
      }

      container.appendChild(card);
    });
  }

  // --- NETWORKING (HOST & GUEST HANDLERS) ---
  function bindNetworkEvents() {
    state.net.on('host_received', ({ peerId, data }) => {
      if (state.mode !== 'host' || !data) return;

      if (data.type === 'JOIN_REQUEST') {
        const guestName = String(data.nickname || 'Misafir').slice(0, 16);
        // Find an empty seat (or replace a bot seat if still in lobby!)
        let targetIdx = state.seats.findIndex(s => s.type === 'empty');
        if (targetIdx === -1 && !state.authRound) {
          targetIdx = state.seats.findIndex((s, idx) => idx > 0 && s.type === 'bot');
        }
        // Or allow reconnecting into a bot-replaced seat mid-game if desired
        if (targetIdx === -1) {
          state.net.sendToGuest(peerId, {
            type: 'JOIN_REJECTED',
            reason: 'Masa şu anda dolu (' + state.capacity + '/' + state.capacity + ').'
          });
          return;
        }

        state.seats[targetIdx] = {
          seatIndex: targetIdx,
          name: guestName,
          type: 'human',
          peerId: peerId,
          score: state.seats[targetIdx].score || state.startScore,
          avatarId: getAvatarMeta(data.avatarId).id
        };

        state.net.sendToGuest(peerId, {
          type: 'JOIN_ACCEPTED',
          seatIndex: targetIdx,
          inGame: !!state.authRound,
          lobby: getLobbyPayload(),
          view: state.authRound ? buildPlayerView(targetIdx) : null
        });

        broadcastLobbyState();
        if (!state.authRound) {
          renderLobby();
        } else {
          syncAllViews();
        }
        return;
      }

      const seat = state.seats.find(s => s.peerId === peerId);
      if (!seat) return;

      if (data.type === 'PLAYER_ACTION') {
        handleAuthoritativeAction(seat.seatIndex, data.action, data.payload);
      } else if (data.type === 'CHAT_MSG') {
        broadcastChatMessage(seat.seatIndex, seat.name, data.text);
      } else if (data.type === 'TREAT_SEND') {
        handleHostTreatSend(seat.seatIndex, seat.name, data.treatId, data.targets);
      } else if (data.type === 'UPDATE_AVATAR') {
        seat.avatarId = getAvatarMeta(data.avatarId).id;
        broadcastLobbyState();
        if (state.authRound) syncAllViews();
        else renderLobby();
      } else if (data.type === 'REQUEST_NEXT_ROUND') {
        if (state.authRound && (state.authRound.winnerIndex !== null || state.authRound.isDraw)) {
          if (state.matchOver) startAuthoritativeMatch(true);
          else startNextAuthoritativeRound();
        }
      }
    });

    state.net.on('guest_disconnected', ({ peerId }) => {
      if (state.mode !== 'host') return;
      const idx = state.seats.findIndex(s => s.peerId === peerId);
      if (idx === -1) return;

      const oldName = state.seats[idx].name;
      if (!state.authRound) {
        state.seats[idx] = {
          seatIndex: idx,
          name: 'Boş Koltuk',
          type: 'empty',
          peerId: null,
          score: state.startScore
        };
        broadcastLobbyState();
        renderLobby();
      } else {
        // Mid-game disconnect: seamlessly hand seat over to a Bot so match continues!
        state.seats[idx].type = 'bot';
        state.seats[idx].peerId = null;
        state.seats[idx].name = oldName + ' (Bot)';
        broadcastToast(oldName + ' ayrıldı, yerine Bot devam ediyor.');
        syncAllViews();
        scheduleBotIfNeeded();
      }
    });

    state.net.on('guest_received', (data) => {
      if (state.mode !== 'guest' || !data) return;

      if (data.type === 'LOBBY_UPDATE') {
        state.capacity = data.lobby.capacity;
        state.startScore = data.lobby.startScore;
        state.seats = data.lobby.seats;
        renderLobby();
      } else if (data.type === 'GAME_VIEW') {
        const wasLobby = !dom['screen-game'].classList.contains('active');
        applyGameView(data.view);
        if (wasLobby) showScreen('screen-game');
      } else if (data.type === 'ACTION_ERROR') {
        AudioFX.playError();
        showTableToast(data.reason || 'Geçersiz hamle!');
      } else if (data.type === 'TABLE_TOAST') {
        showTableToast(data.message);
      } else if (data.type === 'CHAT_BROADCAST') {
        appendChatMessage(data.seatIndex, data.sender, data.text);
      } else if (data.type === 'TREAT_BROADCAST') {
        playTreatEvent(data.event);
      } else if (data.type === 'KICKED') {
        alert('Masa sahibi tarafından odadan çıkarıldınız.');
        leaveToMainMenu();
      }
    });

    state.net.on('host_disconnected', () => {
      if (state.mode === 'guest') {
        alert('Masa sahibi ile bağlantı koptu.');
        leaveToMainMenu();
      }
    });
  }

  function getLobbyPayload() {
    return {
      capacity: state.capacity,
      startScore: state.startScore,
      seats: state.seats.map(s => ({
        seatIndex: s.seatIndex,
        name: s.name,
        type: s.type,
        score: s.score,
        avatarId: s.avatarId || 'letter'
      }))
    };
  }

  function broadcastLobbyState() {
    if (state.mode !== 'host') return;
    state.net.broadcastFromHost({
      type: 'LOBBY_UPDATE',
      lobby: getLobbyPayload()
    });
  }

  function broadcastToast(message) {
    showTableToast(message);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'TABLE_TOAST', message });
    }
  }

  // --- AUTHORITATIVE GAME FLOW (OFFLINE & HOST) ---
  function startAuthoritativeMatch(resetScores) {
    state.matchOver = false;
    if (resetScores) {
      for (const s of state.seats) {
        s.score = state.startScore;
      }
    }
    const randomDealer = Math.floor(Math.random() * state.seats.length);
    state.authRound = E.dealNewRound(state.seats, randomDealer, 1);
    showScreen('screen-game');
    syncAllViews();
    scheduleBotIfNeeded();
  }

  function startNextAuthoritativeRound() {
    if (!state.authRound) return;
    const nextDealer = (state.authRound.dealerIndex + 1) % state.seats.length;
    const nextRoundNum = state.authRound.roundNumber + 1;
    state.authRound = E.dealNewRound(state.seats, nextDealer, nextRoundNum);
    syncAllViews();
    scheduleBotIfNeeded();
  }

  /**
   * Builds a sanitized view for `viewerSeatIndex` so guests never receive opponents' hidden tiles.
   */
  function buildPlayerView(viewerSeatIndex) {
    const r = state.authRound;
    const numPlayers = state.seats.length;

    return {
      roundKey: 'r' + r.roundNumber + '_d' + r.dealerIndex,
      roundNumber: r.roundNumber,
      numPlayers: numPlayers,
      mySeatIndex: viewerSeatIndex,
      turnIndex: r.turnIndex,
      phase: r.phase,
      gosterge: r.gosterge,
      okey: r.okey,
      deckCount: r.deck.length,
      gostergeClaimedBy: r.gostergeClaimedBy,
      myFirstTurn: r.firstTurnFlags[viewerSeatIndex],
      declaredCifte: r.declaredCifte.slice(),
      myHand: r.hands[viewerSeatIndex].slice(),
      players: state.seats.map((s, idx) => ({
        seatIndex: idx,
        name: s.name,
        type: s.type,
        score: s.score,
        avatarId: s.avatarId || 'letter',
        tileCount: r.hands[idx].length,
        declaredCifte: r.declaredCifte[idx]
      })),
      discards: r.discards.map(pile => pile.slice()),
      winnerIndex: r.winnerIndex,
      winResult: r.winResult,
      isDraw: r.isDraw,
      matchOver: state.matchOver,
      scoreDeltas: r.scoreDeltas || null
    };
  }

  function syncAllViews() {
    if (state.mode === 'guest' || !state.authRound) return;

    // Update local host/offline view
    const localView = buildPlayerView(state.mySeatIndex);
    applyGameView(localView);

    // Send personalized views to each connected guest
    if (state.mode === 'host') {
      state.net.broadcastFromHost((peerId) => {
        const seat = state.seats.find(s => s.peerId === peerId);
        if (!seat) return null;
        return {
          type: 'GAME_VIEW',
          view: buildPlayerView(seat.seatIndex)
        };
      });
    }
  }

  function sendActionError(seatIndex, reason) {
    if (seatIndex === state.mySeatIndex) {
      AudioFX.playError();
      showTableToast(reason);
    } else if (state.mode === 'host') {
      const seat = state.seats[seatIndex];
      if (seat && seat.peerId) {
        state.net.sendToGuest(seat.peerId, { type: 'ACTION_ERROR', reason });
      }
    }
  }

  function handleAuthoritativeAction(seatIndex, action, payload) {
    const r = state.authRound;
    if (!r || r.winnerIndex !== null || r.isDraw) return;

    const numPlayers = state.seats.length;
    const hand = r.hands[seatIndex];

    // Special turn-start bonuses: Claim Gösterge or Declare Çifte
    if (action === 'claim_gosterge') {
      if (r.turnIndex !== seatIndex) {
        sendActionError(seatIndex, 'Gösterge sadece kendi ilk sıranızda gösterilebilir.');
        return;
      }
      if (!r.firstTurnFlags[seatIndex] || r.gostergeClaimedBy !== null) {
        sendActionError(seatIndex, 'Gösterge hakkı bu elde zaten kullanıldı veya geçti.');
        return;
      }
      const hasMatch = hand.some(t => E.isGostergeMatch(t, r.gosterge));
      if (!hasMatch) {
        sendActionError(seatIndex, 'Elinde gösterge taşı bulunmuyor.');
        return;
      }
      r.gostergeClaimedBy = seatIndex;
      for (let i = 0; i < numPlayers; i++) {
        if (i !== seatIndex) {
          state.seats[i].score -= 1;
        }
      }
      broadcastToast('🎯 ' + state.seats[seatIndex].name + ' Gösterge gösterdi! (Rakipler -1 puan)');
      syncAllViews();
      return;
    }

    if (action === 'declare_cifte') {
      if (r.turnIndex !== seatIndex || !r.firstTurnFlags[seatIndex]) {
        sendActionError(seatIndex, 'Çifte ilanı sadece ilk turunuzda yapılabilir.');
        return;
      }
      if (r.declaredCifte[seatIndex]) return;
      r.declaredCifte[seatIndex] = true;
      broadcastToast('🔥 ' + state.seats[seatIndex].name + ' ÇİFTE gidiyor! (x2)');
      syncAllViews();
      return;
    }

    // Strict turn check for draw / discard / finish
    if (r.turnIndex !== seatIndex) {
      sendActionError(seatIndex, 'Şu an sıra sende değil.');
      return;
    }

    if (action === 'draw_deck') {
      if (r.phase !== 'draw' || hand.length !== 14) {
        sendActionError(seatIndex, 'Şu an taş çekemezsin, taş atmalısın.');
        return;
      }
      if (r.deck.length === 0) {
        r.isDraw = true;
        r.scoreDeltas = new Array(numPlayers).fill(0);
        syncAllViews();
        return;
      }
      const drawn = r.deck.shift();
      hand.push(drawn);
      r.phase = 'discard';
      syncAllViews();
      return;
    }

    if (action === 'draw_discard') {
      if (r.phase !== 'draw' || hand.length !== 14) {
        sendActionError(seatIndex, 'Şu an yerden taş alamazsın.');
        return;
      }
      const prevIdx = (seatIndex - 1 + numPlayers) % numPlayers;
      const prevPile = r.discards[prevIdx];
      if (prevPile.length === 0) {
        sendActionError(seatIndex, 'Soldaki oyuncunun attığı taş yok.');
        return;
      }
      const taken = prevPile.pop();
      hand.push(taken);
      r.phase = 'discard';
      syncAllViews();
      return;
    }

    if (action === 'discard') {
      if (r.phase !== 'discard' || hand.length !== 15) {
        sendActionError(seatIndex, 'Taş atmak için önce 15 taşa sahip olmalısın.');
        return;
      }
      const tileIdx = hand.findIndex(t => t.id === (payload && payload.tileId));
      if (tileIdx === -1) {
        sendActionError(seatIndex, 'Atılacak taş elinde bulunamadı.');
        return;
      }
      const discarded = hand.splice(tileIdx, 1)[0];
      r.discards[seatIndex].push(discarded);
      r.firstTurnFlags[seatIndex] = false;

      // Check if draw pile ran out after discard
      if (r.deck.length === 0) {
        r.isDraw = true;
        r.scoreDeltas = new Array(numPlayers).fill(0);
        syncAllViews();
        return;
      }

      r.turnIndex = (seatIndex + 1) % numPlayers;
      r.phase = 'draw';
      syncAllViews();
      scheduleBotIfNeeded();
      return;
    }

    if (action === 'finish') {
      if (r.phase !== 'discard' || hand.length !== 15) {
        sendActionError(seatIndex, 'Eli bitirmek için elinde 15 taş olmalı.');
        return;
      }
      const tileIdx = hand.findIndex(t => t.id === (payload && payload.tileId));
      if (tileIdx === -1) {
        sendActionError(seatIndex, 'Bitirilecek taş bulunamadı.');
        return;
      }
      const discardTile = hand[tileIdx];
      const remaining14 = hand.filter((_, idx) => idx !== tileIdx);

      // Reconstruct optional rackSlots if local player sent slot order
      let explicitSlots = null;
      if (payload && Array.isArray(payload.rackSlotIds) && payload.rackSlotIds.length === 30) {
        const byId = new Map(hand.map(t => [t.id, t]));
        explicitSlots = payload.rackSlotIds.map(id => (id ? byId.get(id) || null : null));
      }

      const check = E.validateWinAttempt(remaining14, discardTile, r.okey, {
        declaredCifte: r.declaredCifte[seatIndex],
        rackSlots: explicitSlots
      });

      if (!check.valid) {
        sendActionError(seatIndex, check.reason);
        return;
      }

      // Valid Win!
      hand.splice(tileIdx, 1);
      r.winnerIndex = seatIndex;
      r.winResult = {
        winType: check.winType,
        discardedOkey: check.discardedOkey,
        penaltyPoints: check.penaltyPoints,
        melds: check.melds,
        discardTile: discardTile
      };

      const deltas = new Array(numPlayers).fill(0);
      let someoneZero = false;

      for (let i = 0; i < numPlayers; i++) {
        if (i === seatIndex) continue;
        // If loser had declared Çifte, loser takes 2x penalty
        const mult = r.declaredCifte[i] ? 2 : 1;
        const loss = check.penaltyPoints * mult;
        deltas[i] = -loss;
        state.seats[i].score -= loss;
        if (state.seats[i].score <= 0) someoneZero = true;
      }

      r.scoreDeltas = deltas;
      state.matchOver = someoneZero;

      syncAllViews();
    }
  }

  // --- BOT TURN SCHEDULER ---
  function scheduleBotIfNeeded() {
    clearTimeout(state.botTimer);
    if (state.mode === 'guest') return;
    const r = state.authRound;
    if (!r || r.winnerIndex !== null || r.isDraw) return;

    const activeSeat = state.seats[r.turnIndex];
    if (!activeSeat || activeSeat.type !== 'bot') return;

    state.botTimer = setTimeout(() => {
      executeBotStep(r.turnIndex);
    }, 650);
  }

  function executeBotStep(botIdx) {
    const r = state.authRound;
    if (!r || r.winnerIndex !== null || r.isDraw || r.turnIndex !== botIdx) return;

    const hand = r.hands[botIdx];
    const numPlayers = state.seats.length;

    // 1. Claim Gösterge on first turn if holding matching tile
    if (Bot.shouldClaimGosterge(hand, r, botIdx)) {
      handleAuthoritativeAction(botIdx, 'claim_gosterge');
    }

    // 2. If in 'draw' phase, choose 'discard' vs 'deck'
    if (r.phase === 'draw') {
      const prevIdx = (botIdx - 1 + numPlayers) % numPlayers;
      const prevPile = r.discards[prevIdx];
      const topDiscard = prevPile.length > 0 ? prevPile[prevPile.length - 1] : null;
      const source = Bot.decideDrawSource(hand, topDiscard, r, botIdx, state.botDifficulty);

      handleAuthoritativeAction(botIdx, source === 'discard' ? 'draw_discard' : 'draw_deck');

      // Pause briefly before bot discards so human players see the bot draw!
      state.botTimer = setTimeout(() => {
        executeBotStep(botIdx);
      }, 650);
      return;
    }

    // 3. In 'discard' phase (15 tiles): either finish or discard
    if (r.phase === 'discard') {
      const decision = Bot.chooseDiscardTile(hand, r, botIdx, state.botDifficulty);
      if (decision.action === 'finish') {
        handleAuthoritativeAction(botIdx, 'finish', { tileId: decision.tile.id });
      } else {
        handleAuthoritativeAction(botIdx, 'discard', { tileId: decision.tile.id });
      }
    }
  }

  // --- DISPATCH PLAYER INTENT (WORKS FOR OFFLINE, HOST, AND GUEST) ---
  function sendPlayerIntent(action, payload) {
    if (state.mode === 'guest') {
      state.net.sendToHost({
        type: 'PLAYER_ACTION',
        action: action,
        payload: payload || {}
      });
    } else {
      handleAuthoritativeAction(state.mySeatIndex, action, payload || {});
    }
  }

  // --- RENDERING & RACK SYNCHRONIZATION ---
  function applyGameView(prevOrNewView) {
    const oldView = state.view;
    const v = prevOrNewView;
    state.view = v;

    // Play subtle audio cues on turn/state changes
    if (oldView && oldView.roundKey === v.roundKey) {
      if (oldView.gostergeClaimedBy === null && v.gostergeClaimedBy === v.mySeatIndex) {
        addCoins(40);
        AudioFX.playCoinDing();
      }
      if (oldView.turnIndex !== v.turnIndex && v.turnIndex === v.mySeatIndex) {
        AudioFX.playTurnChime();
      } else if (v.myHand.length > oldView.myHand.length) {
        AudioFX.playDraw();
      } else if (oldView.turnIndex !== v.turnIndex || v.myHand.length < oldView.myHand.length) {
        AudioFX.playDiscard();
      }
    }

    if ((v.winnerIndex !== null || v.isDraw) && (!oldView || (oldView.winnerIndex === null && !oldView.isDraw))) {
      if (v.winnerIndex !== null) {
        AudioFX.playWinFanfare();
        if (v.winnerIndex === v.mySeatIndex && state.rewardedRoundKey !== v.roundKey) {
          state.rewardedRoundKey = v.roundKey;
          const pts = (v.winResult && v.winResult.penaltyPoints) || 2;
          addCoins(pts * 60);
        }
      }
    }

    syncRackWithHand(v);
    renderTable(v);
    renderRack(v);
    renderResultModalIfEnded(v);
  }

  function syncRackWithHand(v) {
    if (state.rackRoundKey !== v.roundKey) {
      // Fresh round: auto-arrange initial tiles nicely!
      state.rackRoundKey = v.roundKey;
      state.selectedTileId = null;
      state.lastDrawnTileId = null;
      state.pendingDrawTargetSlot = null;
      state.rackSlots = E.autoArrangeRackRuns(v.myHand, v.okey);
      return;
    }

    const handById = new Map(v.myHand.map(t => [t.id, t]));
    const alreadyOnRack = new Set();

    // Remove tiles that left our hand
    for (let i = 0; i < 30; i++) {
      const slotTile = state.rackSlots[i];
      if (slotTile) {
        if (!handById.has(slotTile.id)) {
          state.rackSlots[i] = null;
          if (state.selectedTileId === slotTile.id) state.selectedTileId = null;
        } else {
          state.rackSlots[i] = handById.get(slotTile.id);
          alreadyOnRack.add(slotTile.id);
        }
      }
    }

    // Place any newly drawn tile(s)
    for (const tile of v.myHand) {
      if (!alreadyOnRack.has(tile.id)) {
        state.lastDrawnTileId = tile.id;
        let placed = false;

        if (state.pendingDrawTargetSlot !== null) {
          insertTileIntoRackSlot(tile, state.pendingDrawTargetSlot);
          state.pendingDrawTargetSlot = null;
          placed = true;
        }

        if (!placed) {
          // Prefer last empty slot on row 1 so it stands out clearly as newly drawn
          for (let idx = 29; idx >= 0; idx--) {
            if (state.rackSlots[idx] === null) {
              state.rackSlots[idx] = tile;
              placed = true;
              break;
            }
          }
        }
      }
    }
  }

  /**
   * Inserts `tile` at `targetIdx` (0..29), shifting neighbors within the same 15-slot row if needed.
   */
  function insertTileIntoRackSlot(tile, targetIdx) {
    if (state.rackSlots[targetIdx] === null) {
      state.rackSlots[targetIdx] = tile;
      return;
    }
    const rowStart = targetIdx < 15 ? 0 : 15;
    const rowEnd = rowStart + 14;

    // Look for nearest empty slot to the right in the same row
    for (let r = targetIdx + 1; r <= rowEnd; r++) {
      if (state.rackSlots[r] === null) {
        for (let k = r; k > targetIdx; k--) {
          state.rackSlots[k] = state.rackSlots[k - 1];
        }
        state.rackSlots[targetIdx] = tile;
        return;
      }
    }
    // Look for nearest empty slot to the left in the same row
    for (let l = targetIdx - 1; l >= rowStart; l--) {
      if (state.rackSlots[l] === null) {
        for (let k = l; k < targetIdx; k++) {
          state.rackSlots[k] = state.rackSlots[k + 1];
        }
        state.rackSlots[targetIdx] = tile;
        return;
      }
    }
    // Entire row is full: place into first globally empty slot and swap
    const anyEmpty = state.rackSlots.indexOf(null);
    if (anyEmpty !== -1) {
      state.rackSlots[anyEmpty] = state.rackSlots[targetIdx];
      state.rackSlots[targetIdx] = tile;
    }
  }

  function moveRackTile(fromSlot, toSlot) {
    if (fromSlot === toSlot || fromSlot < 0 || toSlot < 0) return;
    const moving = state.rackSlots[fromSlot];
    if (!moving) return;

    state.rackSlots[fromSlot] = null;
    if (state.rackSlots[toSlot] === null) {
      state.rackSlots[toSlot] = moving;
    } else {
      // Try shifting within destination row; if destination row has empty slot (including fromSlot!), shift smoothly
      const rowStart = toSlot < 15 ? 0 : 15;
      const rowEnd = rowStart + 14;
      let shifted = false;

      for (let r = toSlot + 1; r <= rowEnd; r++) {
        if (state.rackSlots[r] === null) {
          for (let k = r; k > toSlot; k--) {
            state.rackSlots[k] = state.rackSlots[k - 1];
          }
          state.rackSlots[toSlot] = moving;
          shifted = true;
          break;
        }
      }

      if (!shifted) {
        for (let l = toSlot - 1; l >= rowStart; l--) {
          if (state.rackSlots[l] === null) {
            for (let k = l; k < toSlot; k++) {
              state.rackSlots[k] = state.rackSlots[k + 1];
            }
            state.rackSlots[toSlot] = moving;
            shifted = true;
            break;
          }
        }
      }

      if (!shifted) {
        // Swap with fromSlot
        state.rackSlots[fromSlot] = state.rackSlots[toSlot];
        state.rackSlots[toSlot] = moving;
      }
    }
    AudioFX.playRackSlide();
  }

  // --- RENDER TABLE FOR 2, 3, AND 4 PLAYERS ---
  function renderTable(v) {
    const N = v.numPlayers;
    const myIdx = v.mySeatIndex;
    const isMyTurn = v.turnIndex === myIdx && v.winnerIndex === null && !v.isDraw;
    const canDraw = isMyTurn && v.phase === 'draw';
    const canDiscard = isMyTurn && v.phase === 'discard';

    const felt = dom['felt-table'];
    felt.classList.remove('players-2', 'players-3', 'players-4');
    felt.classList.add('players-' + N);

    // Center info
    dom['round-label'].textContent = 'El ' + v.roundNumber;
    const okeyColorTr = E.COLOR_NAMES_TR[v.okey.color];
    dom['okey-indicator-text'].textContent = okeyColorTr + ' ' + v.okey.number;
    dom['okey-indicator-text'].style.color = getCssColorHex(v.okey.color);

    if (v.winnerIndex !== null) {
      dom['turn-status-text'].textContent = v.players[v.winnerIndex].name + ' eli bitirdi!';
    } else if (v.isDraw) {
      dom['turn-status-text'].textContent = 'Taş bitti (Berabere)';
    } else if (isMyTurn) {
      dom['turn-status-text'].textContent = canDraw ? 'Sıra Sende: Taş Çek' : 'Sıra Sende: Taş At';
    } else {
      dom['turn-status-text'].textContent = 'Sıra: ' + v.players[v.turnIndex].name;
    }

    // Gösterge & Deck
    dom['gosterge-slot'].innerHTML = '';
    dom['gosterge-slot'].appendChild(createTileElement(v.gosterge, v.okey, { staticTile: true }));
    dom['deck-count'].textContent = v.deckCount;
    dom['deck-pile'].classList.toggle('can-draw', canDraw && v.deckCount > 0);
    dom['deck-pile'].draggable = canDraw && v.deckCount > 0;

    // Finish dropzone
    dom['finish-dropzone'].classList.toggle('can-finish', canDiscard);

    // Bottom player (Me)
    const me = v.players[myIdx];
    const myAv = getAvatarMeta(me.avatarId || state.equipped.avatars);
    const myAvatarDot = dom['my-seat-info'].querySelector('.avatar-dot');
    if (myAvatarDot) {
      myAvatarDot.className = 'avatar-dot' + (myAv.frame ? ' ' + myAv.frame : '');
      myAvatarDot.textContent = myAv.icon || (me.name || 'S').charAt(0).toUpperCase();
    }
    dom['my-name-label'].textContent = me.name;
    dom['my-score-label'].textContent = me.score + ' Puan';
    dom['my-seat-info'].classList.toggle('active-turn', isMyTurn);
    dom['my-seat-info'].dataset.seatIndex = String(myIdx);
    dom['my-cifte-badge'].classList.toggle('hidden', !me.declaredCifte);
    renderSeatTreatsInto(dom['my-treats-tray'], myIdx);
    attachActiveBubbleIfAny(dom['my-seat-info'], myIdx);

    // Toolbar buttons
    const canClaimGosterge = isMyTurn && v.myFirstTurn && v.gostergeClaimedBy === null &&
      v.myHand.some(t => E.isGostergeMatch(t, v.gosterge));
    dom['btn-gosterge'].classList.toggle('hidden', !canClaimGosterge);

    const canDeclareCifte = isMyTurn && v.myFirstTurn && !me.declaredCifte;
    dom['btn-cifte-declare'].classList.toggle('hidden', !canDeclareCifte);

    const hasSelection = !!state.selectedTileId && v.myHand.some(t => t.id === state.selectedTileId);
    dom['btn-discard-selected'].disabled = !(canDiscard && hasSelection);
    dom['btn-finish-selected'].disabled = !(canDiscard && hasSelection);

    // Reset opponent seats & upper discard zones
    ['seat-top', 'seat-left', 'seat-right', 'discard-top-left', 'discard-top-right'].forEach(id => {
      dom[id].classList.add('hidden');
    });

    // Map opponents & discard piles according to N = 2, 3, or 4
    // Turn order is counter-clockwise: Me (0) -> Right (+1) -> ... -> Left (N-1)
    if (N === 2) {
      const oppIdx = (myIdx + 1) % 2;
      renderOpponentSeat(dom['seat-top'], v.players[oppIdx], v.turnIndex === oppIdx);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[oppIdx], 'Soldan Al', canDraw, false);
    } else if (N === 3) {
      const rightIdx = (myIdx + 1) % 3;
      const leftIdx = (myIdx + 2) % 3;
      renderOpponentSeat(dom['seat-right'], v.players[rightIdx], v.turnIndex === rightIdx);
      renderOpponentSeat(dom['seat-left'], v.players[leftIdx], v.turnIndex === leftIdx);

      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-top-right'], v.discards[rightIdx], v.players[rightIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[leftIdx], 'Soldan Al', canDraw, false);
    } else {
      // N === 4
      const rightIdx = (myIdx + 1) % 4;
      const topIdx = (myIdx + 2) % 4;
      const leftIdx = (myIdx + 3) % 4;
      renderOpponentSeat(dom['seat-right'], v.players[rightIdx], v.turnIndex === rightIdx);
      renderOpponentSeat(dom['seat-top'], v.players[topIdx], v.turnIndex === topIdx);
      renderOpponentSeat(dom['seat-left'], v.players[leftIdx], v.turnIndex === leftIdx);

      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-top-right'], v.discards[rightIdx], v.players[rightIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-top-left'], v.discards[topIdx], v.players[topIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[leftIdx], 'Soldan Al', canDraw, false);
    }
  }

  function renderOpponentSeat(el, player, isActive) {
    el.classList.remove('hidden');
    el.classList.toggle('active-turn', isActive);
    el.dataset.seatIndex = String(player.seatIndex);
    const av = getAvatarMeta(player.avatarId);
    const badgeText = av.icon || (player.name || '?').charAt(0).toUpperCase();
    const frameCls = av.frame ? ' ' + av.frame : '';
    const cifteHtml = player.declaredCifte ? '<span class="cifte-tag">ÇİFTE</span>' : '';
    el.innerHTML = `
      <div class="seat-avatar${frameCls}">${escapeHtml(badgeText)}</div>
      <div class="seat-details">
        <strong>${escapeHtml(player.name)}</strong>
        <small>${player.score} Puan</small>
      </div>
      ${cifteHtml}
      <div class="seat-treats-tray"></div>
      <button type="button" class="seat-treat-btn" title="${escapeHtml(player.name)} oyuncusuna çay/simit/tost ısmarla">☕</button>
    `;

    const tray = el.querySelector('.seat-treats-tray');
    renderSeatTreatsInto(tray, player.seatIndex);

    const treatBtn = el.querySelector('.seat-treat-btn');
    treatBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTreatPanelFor(player.seatIndex);
    });

    attachActiveBubbleIfAny(el, player.seatIndex);
  }

  function renderDiscardZone(zoneEl, pile, captionText, allowDrawFromHere, allowDiscardHere) {
    zoneEl.classList.remove('hidden');
    zoneEl.querySelector('.zone-caption').textContent = captionText;
    const hasTile = pile && pile.length > 0;
    zoneEl.classList.toggle('can-draw', !!(allowDrawFromHere && hasTile));
    zoneEl.classList.toggle('can-discard', !!allowDiscardHere);

    const slot = zoneEl.querySelector('.pile-slot');
    slot.innerHTML = '';
    if (hasTile) {
      const topTile = pile[pile.length - 1];
      const tileEl = createTileElement(topTile, state.view.okey, {
        staticTile: !allowDrawFromHere
      });
      if (allowDrawFromHere) {
        tileEl.draggable = true;
        tileEl.addEventListener('dragstart', (e) => {
          state.dragSource = { kind: 'discard' };
          e.dataTransfer.effectAllowed = 'move';
        });
      }
      slot.appendChild(tileEl);
    }
  }

  function createTileElement(tile, okey, opts) {
    const options = opts || {};
    const div = document.createElement('div');
    const realOkey = E.isRealOkey(tile, okey);

    let colorClass = 'color-' + tile.color;
    if (tile.isFalseJoker) colorClass = 'color-joker';

    div.className = 'okey-tile ' + colorClass;
    div.dataset.tileId = tile.id;

    if (realOkey && !options.staticTile) {
      div.classList.add('is-real-okey');
      if (state.hideRealOkey) {
        div.classList.add('flipped-okey');
      }
    }

    if (tile.isFalseJoker) {
      const repColor = getCssColorHex(okey.color);
      div.innerHTML = `
        <span class="tile-num">★</span>
        <span class="joker-sub" style="color:${repColor}">${okey.number}</span>
      `;
      div.title = 'Sahte Okey (' + E.COLOR_NAMES_TR[okey.color] + ' ' + okey.number + ' yerine geçer)';
    } else {
      div.innerHTML = `
        <span class="tile-num">${tile.number}</span>
        <span class="tile-dimple"></span>
      `;
    }

    return div;
  }

  // --- WOODEN RACK DOM & DRAG-AND-DROP / TOUCH ---
  function buildEmptyRackDOM() {
    for (let row = 0; row < 2; row++) {
      const rowEl = dom['rack-row-' + row];
      rowEl.innerHTML = '';
      for (let col = 0; col < 15; col++) {
        const slotIdx = row * 15 + col;
        const slotEl = document.createElement('div');
        slotEl.className = 'rack-slot';
        slotEl.dataset.slot = String(slotIdx);

        slotEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          slotEl.classList.add('drag-over');
        });

        slotEl.addEventListener('dragleave', () => {
          slotEl.classList.remove('drag-over');
        });

        slotEl.addEventListener('drop', (e) => {
          e.preventDefault();
          slotEl.classList.remove('drag-over');
          handleDropOnRackSlot(slotIdx);
        });

        // Click on empty slot moves currently selected tile there
        slotEl.addEventListener('click', (e) => {
          if (e.target === slotEl && state.selectedTileId) {
            const fromIdx = state.rackSlots.findIndex(t => t && t.id === state.selectedTileId);
            if (fromIdx !== -1) {
              moveRackTile(fromIdx, slotIdx);
              state.selectedTileId = null;
              if (state.view) {
                renderRack(state.view);
                renderTable(state.view);
              }
            }
          }
        });

        rowEl.appendChild(slotEl);
      }
    }
  }

  function renderRack(v) {
    for (let idx = 0; idx < 30; idx++) {
      const rowEl = idx < 15 ? dom['rack-row-0'] : dom['rack-row-1'];
      const slotEl = rowEl.children[idx % 15];
      slotEl.innerHTML = '';

      const tile = state.rackSlots[idx];
      if (!tile) continue;

      const tileEl = createTileElement(tile, v.okey);
      if (state.selectedTileId === tile.id) {
        tileEl.classList.add('selected');
      }
      if (state.lastDrawnTileId === tile.id) {
        tileEl.classList.add('newly-drawn');
      }

      tileEl.draggable = true;
      tileEl.addEventListener('dragstart', (e) => {
        state.dragSource = { kind: 'rack', slotIndex: idx, tileId: tile.id };
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', tile.id);
          e.dataTransfer.effectAllowed = 'move';
        }
      });

      tileEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.selectedTileId === tile.id) {
          state.selectedTileId = null;
        } else {
          state.selectedTileId = tile.id;
        }
        state.lastDrawnTileId = null;
        renderRack(v);
        renderTable(v);
      });

      // Double-click on a tile during discard phase discards it immediately
      tileEl.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if (v.turnIndex === v.mySeatIndex && v.phase === 'discard') {
          state.selectedTileId = null;
          sendPlayerIntent('discard', { tileId: tile.id });
        }
      });

      // Touch drag support for mobile / tablets
      attachTouchDrag(tileEl, idx, tile.id);

      slotEl.appendChild(tileEl);
    }
  }

  function handleDropOnRackSlot(targetSlotIdx) {
    const src = state.dragSource;
    state.dragSource = null;
    if (!src || !state.view) return;

    if (src.kind === 'rack') {
      moveRackTile(src.slotIndex, targetSlotIdx);
      state.lastDrawnTileId = null;
      renderRack(state.view);
    } else if (src.kind === 'deck') {
      state.pendingDrawTargetSlot = targetSlotIdx;
      sendPlayerIntent('draw_deck');
    } else if (src.kind === 'discard') {
      state.pendingDrawTargetSlot = targetSlotIdx;
      sendPlayerIntent('draw_discard');
    }
  }

  function attachTouchDrag(tileEl, slotIndex, tileId) {
    let ghost = null;
    let moved = false;
    let startX = 0;
    let startY = 0;

    tileEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      moved = false;
    }, { passive: true });

    tileEl.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      if (!moved && Math.hypot(t.clientX - startX, t.clientY - startY) > 10) {
        moved = true;
        ghost = tileEl.cloneNode(true);
        ghost.style.position = 'fixed';
        ghost.style.zIndex = '9999';
        ghost.style.pointerEvents = 'none';
        ghost.style.opacity = '0.9';
        ghost.style.width = '48px';
        ghost.style.height = '68px';
        document.body.appendChild(ghost);
      }
      if (moved && ghost) {
        e.preventDefault();
        ghost.style.left = (t.clientX - 24) + 'px';
        ghost.style.top = (t.clientY - 34) + 'px';
      }
    }, { passive: false });

    tileEl.addEventListener('touchend', (e) => {
      if (!moved) return;
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
      const t = e.changedTouches[0];
      const dropTarget = document.elementFromPoint(t.clientX, t.clientY);
      if (!dropTarget) return;

      const rackSlotEl = dropTarget.closest('.rack-slot');
      if (rackSlotEl) {
        moveRackTile(slotIndex, Number(rackSlotEl.dataset.slot));
        if (state.view) renderRack(state.view);
        return;
      }

      const myDiscardEl = dropTarget.closest('#discard-bottom-right');
      if (myDiscardEl) {
        sendPlayerIntent('discard', { tileId });
        return;
      }

      const finishEl = dropTarget.closest('#finish-dropzone');
      if (finishEl) {
        attemptFinishWithTile(tileId);
      }
    });
  }

  // --- TABLE INTERACTIONS & TOOLBAR ---
  function bindTableEvents() {
    // Draw from center deck (click or drag)
    dom['deck-pile'].addEventListener('click', () => {
      if (!state.view) return;
      if (state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'draw') {
        sendPlayerIntent('draw_deck');
      }
    });

    dom['deck-pile'].addEventListener('dragstart', (e) => {
      if (!state.view || state.view.turnIndex !== state.view.mySeatIndex || state.view.phase !== 'draw') {
        e.preventDefault();
        return;
      }
      state.dragSource = { kind: 'deck' };
      e.dataTransfer.effectAllowed = 'move';
    });

    // Draw from left discard pile (click)
    dom['discard-bottom-left'].addEventListener('click', () => {
      if (!state.view) return;
      if (state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'draw') {
        sendPlayerIntent('draw_discard');
      }
    });

    // Drop or click onto right discard pile ("Sağa Taş At")
    const myDiscardZone = dom['discard-bottom-right'];
    myDiscardZone.addEventListener('dragover', (e) => {
      if (state.dragSource && state.dragSource.kind === 'rack') {
        e.preventDefault();
        myDiscardZone.classList.add('drag-over');
      }
    });
    myDiscardZone.addEventListener('dragleave', () => {
      myDiscardZone.classList.remove('drag-over');
    });
    myDiscardZone.addEventListener('drop', (e) => {
      e.preventDefault();
      myDiscardZone.classList.remove('drag-over');
      if (state.dragSource && state.dragSource.kind === 'rack') {
        const tileId = state.dragSource.tileId;
        state.dragSource = null;
        state.selectedTileId = null;
        sendPlayerIntent('discard', { tileId });
      }
    });
    myDiscardZone.addEventListener('click', () => {
      if (state.selectedTileId && state.view && state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'discard') {
        const tileId = state.selectedTileId;
        state.selectedTileId = null;
        sendPlayerIntent('discard', { tileId });
      }
    });

    // Drop or click onto Finish Zone ("Eli Bitir")
    const finishZone = dom['finish-dropzone'];
    finishZone.addEventListener('dragover', (e) => {
      if (state.dragSource && state.dragSource.kind === 'rack') {
        e.preventDefault();
        finishZone.classList.add('drag-over');
      }
    });
    finishZone.addEventListener('dragleave', () => {
      finishZone.classList.remove('drag-over');
    });
    finishZone.addEventListener('drop', (e) => {
      e.preventDefault();
      finishZone.classList.remove('drag-over');
      if (state.dragSource && state.dragSource.kind === 'rack') {
        const tileId = state.dragSource.tileId;
        state.dragSource = null;
        attemptFinishWithTile(tileId);
      }
    });
    finishZone.addEventListener('click', () => {
      if (state.selectedTileId) {
        attemptFinishWithTile(state.selectedTileId);
      } else if (state.view && state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'discard') {
        showTableToast('Bitirmek için 15. taşını buraya sürükle veya önce ıstakadan seç.');
      }
    });

    // Rack Toolbar Buttons
    dom['btn-sort-runs'].addEventListener('click', () => {
      if (!state.view) return;
      state.rackSlots = E.autoArrangeRackRuns(state.view.myHand, state.view.okey);
      AudioFX.playRackSlide();
      renderRack(state.view);
    });

    dom['btn-sort-pairs'].addEventListener('click', () => {
      if (!state.view) return;
      state.rackSlots = E.autoArrangeRackPairs(state.view.myHand, state.view.okey);
      AudioFX.playRackSlide();
      renderRack(state.view);
    });

    dom['btn-flip-okey'].addEventListener('click', () => {
      state.hideRealOkey = !state.hideRealOkey;
      dom['btn-flip-okey'].textContent = state.hideRealOkey ? 'Okey Göster' : 'Okey Gizle';
      if (state.view) renderRack(state.view);
    });

    dom['btn-gosterge'].addEventListener('click', () => {
      sendPlayerIntent('claim_gosterge');
    });

    dom['btn-cifte-declare'].addEventListener('click', () => {
      sendPlayerIntent('declare_cifte');
    });

    dom['btn-discard-selected'].addEventListener('click', () => {
      if (!state.selectedTileId) return;
      const tileId = state.selectedTileId;
      state.selectedTileId = null;
      sendPlayerIntent('discard', { tileId });
    });

    dom['btn-finish-selected'].addEventListener('click', () => {
      if (!state.selectedTileId) return;
      attemptFinishWithTile(state.selectedTileId);
    });

    // Treat Panel
    dom['btn-toggle-treats'].addEventListener('click', () => {
      const opening = dom['treat-panel'].classList.contains('hidden');
      if (opening) {
        dom['chat-panel'].classList.add('hidden');
        renderTreatPanel();
        dom['treat-panel'].classList.remove('hidden');
      } else {
        dom['treat-panel'].classList.add('hidden');
      }
    });

    dom['btn-close-treats'].addEventListener('click', () => {
      dom['treat-panel'].classList.add('hidden');
    });

    // Chat Panel
    dom['btn-toggle-chat'].addEventListener('click', () => {
      const opening = dom['chat-panel'].classList.contains('hidden');
      if (opening) {
        dom['treat-panel'].classList.add('hidden');
        dom['chat-panel'].classList.remove('hidden');
        dom['chat-unread'].classList.add('hidden');
        scrollChatToBottom();
      } else {
        dom['chat-panel'].classList.add('hidden');
      }
    });

    dom['btn-close-chat'].addEventListener('click', () => {
      dom['chat-panel'].classList.add('hidden');
    });

    document.querySelectorAll('.quick-phrases button').forEach(btn => {
      btn.addEventListener('click', () => {
        submitChatText(btn.dataset.msg);
      });
    });

    dom['chat-form'].addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = dom['chat-input'].value.trim();
      if (!txt) return;
      dom['chat-input'].value = '';
      submitChatText(txt);
    });
  }

  function attemptFinishWithTile(tileId) {
    state.selectedTileId = null;
    const rackSlotIds = state.rackSlots.map(t => (t ? t.id : null));
    sendPlayerIntent('finish', {
      tileId: tileId,
      rackSlotIds: rackSlotIds
    });
  }

  // --- CHAT & SPEECH BUBBLES ---
  function submitChatText(text) {
    const clean = String(text || '').trim().slice(0, 120);
    if (!clean || !state.view) return;

    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'CHAT_MSG', text: clean });
    } else {
      const me = state.seats[state.mySeatIndex];
      broadcastChatMessage(state.mySeatIndex, me.name, clean);
    }
  }

  function broadcastChatMessage(seatIndex, sender, text) {
    appendChatMessage(seatIndex, sender, text);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({
        type: 'CHAT_BROADCAST',
        seatIndex,
        sender,
        text
      });
    }
  }

  function scrollChatToBottom() {
    const box = dom['chat-messages'];
    if (!box) return;
    box.scrollTop = box.scrollHeight;
    requestAnimationFrame(() => {
      box.scrollTop = box.scrollHeight;
      if (box.lastElementChild) {
        box.lastElementChild.scrollIntoView({ block: 'end' });
      }
    });
  }

  function findSeatElement(seatIndex) {
    if (!state.view) return null;
    if (seatIndex === state.view.mySeatIndex) {
      return dom['my-seat-info'];
    }
    return document.querySelector(`.table-seat[data-seat-index="${seatIndex}"]`);
  }

  function showSeatBubble(seatIndex, text, durationMs) {
    const prev = state.seatBubbles[seatIndex];
    if (prev && prev.timer) clearTimeout(prev.timer);

    const dur = durationMs || 4200;
    const expiresAt = Date.now() + dur;
    const timer = setTimeout(() => {
      delete state.seatBubbles[seatIndex];
      const seatEl = findSeatElement(seatIndex);
      if (seatEl) {
        const old = seatEl.querySelector('.speech-bubble');
        if (old) old.remove();
      }
    }, dur);

    state.seatBubbles[seatIndex] = { text, expiresAt, timer };
    const seatEl = findSeatElement(seatIndex);
    if (seatEl) {
      attachActiveBubbleIfAny(seatEl, seatIndex);
    }
  }

  function attachActiveBubbleIfAny(seatEl, seatIndex) {
    const old = seatEl.querySelector('.speech-bubble');
    if (old) old.remove();

    const entry = state.seatBubbles[seatIndex];
    if (!entry || entry.expiresAt <= Date.now()) return;

    const bub = document.createElement('div');
    bub.className = 'speech-bubble';
    bub.textContent = entry.text;
    seatEl.appendChild(bub);
  }

  function appendChatMessage(seatIndex, sender, text, isSystemLine) {
    const box = dom['chat-messages'];
    const row = document.createElement('div');
    row.className = 'chat-msg';
    if (isSystemLine) {
      row.innerHTML = `<span style="color:#fde68a">${escapeHtml(text)}</span>`;
    } else {
      row.innerHTML = `<strong>${escapeHtml(sender)}:</strong> ${escapeHtml(text)}`;
    }
    box.appendChild(row);
    scrollChatToBottom();

    if (dom['chat-panel'].classList.contains('hidden')) {
      dom['chat-unread'].classList.remove('hidden');
    }

    if (!isSystemLine && typeof seatIndex === 'number') {
      showSeatBubble(seatIndex, text, 4200);
    }
  }

  // --- KAHVEHANE TREATS (ÇAY, SİMİT, TOST, KAHVE, AYRAN, BAKLAVA) ---
  function openTreatPanelFor(targetSeatOrAll) {
    state.treatTarget = targetSeatOrAll;
    dom['chat-panel'].classList.add('hidden');
    renderTreatPanel();
    dom['treat-panel'].classList.remove('hidden');
  }

  function getResolvedTreatTargets() {
    if (!state.view) return [];
    const opponents = state.view.players
      .filter(p => p.seatIndex !== state.view.mySeatIndex)
      .map(p => p.seatIndex);

    if (state.treatTarget === 'all') return opponents;
    if (opponents.includes(state.treatTarget)) return [state.treatTarget];
    state.treatTarget = 'all';
    return opponents;
  }

  function renderTreatPanel() {
    if (!state.view) return;
    const opponents = state.view.players.filter(p => p.seatIndex !== state.view.mySeatIndex);
    const targetsContainer = dom['treat-targets'];
    targetsContainer.innerHTML = '';

    // Validate current selection
    if (state.treatTarget !== 'all' && !opponents.some(o => o.seatIndex === state.treatTarget)) {
      state.treatTarget = 'all';
    }

    if (opponents.length > 1) {
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'treat-target-pill' + (state.treatTarget === 'all' ? ' active' : '');
      allBtn.textContent = 'Masaya (Herkese)';
      allBtn.addEventListener('click', () => {
        state.treatTarget = 'all';
        renderTreatPanel();
      });
      targetsContainer.appendChild(allBtn);
    } else if (opponents.length === 1) {
      state.treatTarget = opponents[0].seatIndex;
    }

    for (const opp of opponents) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'treat-target-pill' + (state.treatTarget === opp.seatIndex ? ' active' : '');
      btn.textContent = opp.name;
      btn.addEventListener('click', () => {
        state.treatTarget = opp.seatIndex;
        renderTreatPanel();
      });
      targetsContainer.appendChild(btn);
    }

    const activeTargets = getResolvedTreatTargets();
    const count = Math.max(1, activeTargets.length);

    const grid = dom['treat-items-grid'];
    grid.innerHTML = '';
    for (const item of TREATS) {
      const totalCost = item.cost * count;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'treat-item-btn';
      btn.disabled = state.coins < totalCost;
      btn.innerHTML = `
        <span class="treat-emoji">${item.emoji}</span>
        <div class="treat-meta">
          <strong>${escapeHtml(item.name)}</strong>
          <small>🪙 ${totalCost} Coin</small>
        </div>
      `;
      btn.addEventListener('click', () => {
        triggerSendTreat(item.id);
      });
      grid.appendChild(btn);
    }
  }

  function triggerSendTreat(treatId) {
    if (!state.view) return;
    const item = TREATS.find(t => t.id === treatId);
    const targets = getResolvedTreatTargets();
    if (!item || targets.length === 0) return;

    const totalCost = item.cost * targets.length;
    if (state.coins < totalCost) {
      AudioFX.playError();
      showTableToast('Yeterli coin yok! Üstteki + butonundan ücretsiz coin alabilirsin 🪙');
      return;
    }

    addCoins(-totalCost);
    dom['treat-panel'].classList.add('hidden');

    if (state.mode === 'guest') {
      state.net.sendToHost({
        type: 'TREAT_SEND',
        treatId: item.id,
        targets: targets
      });
    } else {
      const me = state.seats[state.mySeatIndex];
      handleHostTreatSend(state.mySeatIndex, me.name, item.id, targets);
    }
  }

  function handleHostTreatSend(fromSeat, fromName, treatId, targets) {
    const item = TREATS.find(t => t.id === treatId);
    if (!item || !Array.isArray(targets) || targets.length === 0) return;

    const validTargets = targets.filter(idx => idx >= 0 && idx < state.seats.length && idx !== fromSeat);
    if (validTargets.length === 0) return;

    const event = {
      fromSeat,
      fromName,
      treatId: item.id,
      targets: validTargets
    };

    playTreatEvent(event);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({
        type: 'TREAT_BROADCAST',
        event
      });
    }

    // Friendly bot reaction if a bot received çay/simit/tost!
    const botRecipients = validTargets.filter(idx => state.seats[idx] && state.seats[idx].type === 'bot');
    if (botRecipients.length > 0) {
      const responderIdx = botRecipients[Math.floor(Math.random() * botRecipients.length)];
      const pool = BOT_TREAT_REPLIES[item.id] || ['Eyvallah kesene bereket!'];
      const reply = pool[Math.floor(Math.random() * pool.length)];
      setTimeout(() => {
        if (!state.authRound) return;
        broadcastChatMessage(responderIdx, state.seats[responderIdx].name, reply);
      }, 1050);
    }
  }

  function playTreatEvent(ev) {
    const item = TREATS.find(t => t.id === ev.treatId);
    if (!item || !state.view) return;

    AudioFX.playTreatClink();

    const targetNames = ev.targets
      .map(idx => (state.view.players[idx] ? state.view.players[idx].name : ''))
      .filter(Boolean);

    const whoLabel = ev.targets.length > 1 && ev.targets.length >= state.view.numPlayers - 1
      ? 'tüm masaya'
      : targetNames.join(', ') + ' oyuncusuna';

    const msgLine = `${item.emoji} ${ev.fromName}, ${whoLabel} ${item.verb}!`;
    showTableToast(msgLine, 3400);
    appendChatMessage(null, '', msgLine, true);

    const fromEl = findSeatElement(ev.fromSeat);
    const fromRect = fromEl
      ? fromEl.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 40, height: 40 };

    const startX = fromRect.left + fromRect.width / 2 - 18;
    const startY = fromRect.top + fromRect.height / 2 - 18;

    ev.targets.forEach((toSeat, i) => {
      const toEl = findSeatElement(toSeat);
      const toRect = toEl
        ? toEl.getBoundingClientRect()
        : { left: window.innerWidth / 2, top: 80, width: 40, height: 40 };

      const endX = toRect.left + toRect.width / 2 - 18;
      const endY = toRect.top + toRect.height / 2 - 18;

      const flyer = document.createElement('div');
      flyer.className = 'flying-treat';
      flyer.textContent = item.emoji;
      flyer.style.left = startX + 'px';
      flyer.style.top = startY + 'px';
      flyer.style.transform = 'translate(0px, 0px) scale(0.7) rotate(-15deg)';
      document.body.appendChild(flyer);

      setTimeout(() => {
        requestAnimationFrame(() => {
          const dx = endX - startX;
          const dy = endY - startY;
          flyer.style.transform = `translate(${dx}px, ${dy}px) scale(1.25) rotate(12deg)`;
        });
      }, i * 90);

      setTimeout(() => {
        flyer.remove();
        addTreatToSeatTray(toSeat, item);
      }, 730 + i * 90);
    });
  }

  function addTreatToSeatTray(seatIndex, item) {
    if (!state.seatTreats[seatIndex]) state.seatTreats[seatIndex] = [];
    const entry = {
      uid: Date.now() + '_' + Math.random(),
      emoji: item.emoji,
      name: item.name,
      expiresAt: Date.now() + 18000
    };
    state.seatTreats[seatIndex].push(entry);
    if (state.seatTreats[seatIndex].length > 3) {
      state.seatTreats[seatIndex].shift();
    }
    refreshSingleSeatTray(seatIndex);

    setTimeout(() => {
      if (!state.seatTreats[seatIndex]) return;
      state.seatTreats[seatIndex] = state.seatTreats[seatIndex].filter(x => x.uid !== entry.uid);
      refreshSingleSeatTray(seatIndex);
    }, 18100);
  }

  function refreshSingleSeatTray(seatIndex) {
    if (!state.view) return;
    if (seatIndex === state.view.mySeatIndex) {
      renderSeatTreatsInto(dom['my-treats-tray'], seatIndex);
    } else {
      const seatEl = findSeatElement(seatIndex);
      if (seatEl) {
        const tray = seatEl.querySelector('.seat-treats-tray');
        if (tray) renderSeatTreatsInto(tray, seatIndex);
      }
    }
  }

  function renderSeatTreatsInto(trayEl, seatIndex) {
    if (!trayEl) return;
    trayEl.innerHTML = '';
    const now = Date.now();
    const list = (state.seatTreats[seatIndex] || []).filter(t => t.expiresAt > now);
    state.seatTreats[seatIndex] = list;
    for (const t of list) {
      const span = document.createElement('span');
      span.className = 'table-treat-badge';
      span.textContent = t.emoji;
      span.title = t.name;
      trayEl.appendChild(span);
    }
  }

  // --- RESULT MODAL ---
  function renderResultModalIfEnded(v) {
    if (v.winnerIndex === null && !v.isDraw) {
      dom['modal-result'].classList.add('hidden');
      return;
    }

    const preview = dom['winning-hand-preview'];
    preview.innerHTML = '';

    if (v.isDraw) {
      dom['result-title'].textContent = 'El Berabere Bitti!';
      dom['result-subtitle'].textContent = 'Ortadaki taşlar tükendi, kimseye ceza puanı yazılmadı.';
      preview.classList.add('hidden');
    } else {
      preview.classList.remove('hidden');
      const winner = v.players[v.winnerIndex];
      const wr = v.winResult;

      let winDesc = 'Normal Bitiş';
      if (wr.winType === 'pairs' && wr.discardedOkey) winDesc = 'Çifte + Okey Atarak Bitiş! (-8)';
      else if (wr.winType === 'pairs') winDesc = 'Çifte Bitiş! (-4)';
      else if (wr.discardedOkey) winDesc = 'Okey Atarak Bitiş! (-4)';
      else winDesc = 'Normal Per/Seri Bitiş (-2)';

      dom['result-title'].textContent = v.matchOver
        ? '🏆 Maç Tamamlandı!'
        : '🎉 ' + winner.name + ' Eli Kazandı!';
      const myRewardNote = v.winnerIndex === v.mySeatIndex
        ? ` · +${(wr.penaltyPoints || 2) * 60} 🪙 Coin Kazandın!`
        : '';
      dom['result-subtitle'].textContent = winDesc + myRewardNote;

      // Render winning melds visually
      for (const meld of wr.melds) {
        const grp = document.createElement('div');
        grp.className = 'meld-group';
        for (const t of meld) {
          grp.appendChild(createTileElement(t, v.okey, { staticTile: false }));
        }
        preview.appendChild(grp);
      }
    }

    // Scoreboard rows
    const tbody = dom['score-table-body'];
    tbody.innerHTML = '';
    const sorted = v.players.slice().sort((a, b) => b.score - a.score);
    for (const p of sorted) {
      const tr = document.createElement('tr');
      const delta = v.scoreDeltas ? v.scoreDeltas[p.seatIndex] : 0;
      const deltaStr = p.seatIndex === v.winnerIndex
        ? '<span class="delta-win">Kazandı ★</span>'
        : delta < 0
          ? `<span class="delta-neg">${delta}</span>`
          : '0';

      tr.innerHTML = `
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>${deltaStr}</td>
        <td><strong>${p.score}</strong></td>
      `;
      tbody.appendChild(tr);
    }

    dom['btn-next-round'].textContent = v.matchOver ? 'Yeni Maç Başlat' : 'Sonraki Ele Geç';
    dom['modal-result'].classList.remove('hidden');
  }

  // --- CUSTOMIZATION SHOP (TABLES, RACKS, TILE SHAPES, AVATARS) ---
  function getAvatarMeta(avatarId) {
    return SHOP_CATALOG.avatars.find(a => a.id === avatarId) || SHOP_CATALOG.avatars[0];
  }

  function isShopItemOwned(category, item) {
    if (!item || item.cost === 0) return true;
    return state.ownedItems.has(category + ':' + item.id);
  }

  function saveShopState() {
    localStorage.setItem('okey_owned_items', JSON.stringify(Array.from(state.ownedItems)));
    localStorage.setItem('okey_equipped', JSON.stringify(state.equipped));
  }

  function applyEquippedThemes() {
    const b = document.body;
    SHOP_CATALOG.tables.forEach(t => b.classList.remove('theme-table-' + t.id));
    SHOP_CATALOG.racks.forEach(r => b.classList.remove('theme-rack-' + r.id));
    SHOP_CATALOG.tiles.forEach(tl => b.classList.remove('theme-tile-' + tl.id));

    b.classList.add('theme-table-' + (state.equipped.tables || 'classic'));
    b.classList.add('theme-rack-' + (state.equipped.racks || 'walnut'));
    b.classList.add('theme-tile-' + (state.equipped.tiles || 'classic'));

    // Sync avatar change live if already seated in a game or online room
    const avId = state.equipped.avatars || 'letter';
    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'UPDATE_AVATAR', avatarId: avId });
    } else if (state.seats && state.seats[state.mySeatIndex]) {
      state.seats[state.mySeatIndex].avatarId = avId;
      if (state.mode === 'host') broadcastLobbyState();
      if (state.authRound) syncAllViews();
    }

    if (state.view) {
      renderTable(state.view);
      renderRack(state.view);
    }
  }

  function bindShopEvents() {
    dom['btn-customize'].addEventListener('click', () => {
      renderShopItems();
      dom['shop-coin-text'].textContent = String(state.coins);
      dom['modal-customize'].classList.remove('hidden');
    });

    dom['btn-close-customize'].addEventListener('click', () => {
      dom['modal-customize'].classList.add('hidden');
    });

    dom['modal-customize'].addEventListener('click', (e) => {
      if (e.target === dom['modal-customize']) {
        dom['modal-customize'].classList.add('hidden');
      }
    });

    dom['shop-tabs'].querySelectorAll('.shop-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        dom['shop-tabs'].querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.activeShopCategory = tab.dataset.cat;
        renderShopItems();
      });
    });
  }

  function buildShopPreviewHTML(category, item) {
    if (category === 'tables') {
      return `<div class="shop-swatch-table swatch-${item.id}"></div>`;
    }
    if (category === 'racks') {
      return `<div class="shop-swatch-rack swatch-${item.id}"></div>`;
    }
    if (category === 'tiles') {
      return `
        <div class="okey-tile color-red preview-tile-${item.id}" style="cursor:default;transform:none">
          <span class="tile-num">13</span>
          <span class="tile-dimple"></span>
        </div>
      `;
    }
    // avatars
    const label = item.icon || (state.nickname || 'O').charAt(0).toUpperCase();
    const frameCls = item.frame ? ' ' + item.frame : '';
    return `<div class="seat-avatar${frameCls}" style="width:46px;height:46px;font-size:20px">${escapeHtml(label)}</div>`;
  }

  function renderShopItems() {
    const cat = state.activeShopCategory || 'tables';
    const items = SHOP_CATALOG[cat] || [];
    const grid = dom['shop-items-grid'];
    grid.innerHTML = '';

    for (const item of items) {
      const owned = isShopItemOwned(cat, item);
      const isEquipped = state.equipped[cat] === item.id;

      const card = document.createElement('div');
      card.className = 'shop-card' + (isEquipped ? ' equipped' : '');

      let btnClass = 'shop-action-btn ';
      let btnText = '';
      if (isEquipped) {
        btnClass += 'btn-equipped';
        btnText = '✓ Kullanımda';
      } else if (owned) {
        btnClass += 'btn-select';
        btnText = 'Seç ve Uygula';
      } else {
        btnClass += 'btn-buy';
        btnText = `🪙 ${item.cost} Coin · Satın Al`;
      }

      card.innerHTML = `
        <div>
          <div class="shop-preview-box">
            ${buildShopPreviewHTML(cat, item)}
          </div>
          <div class="shop-card-info" style="margin-top:9px">
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(item.desc)}</small>
          </div>
        </div>
        <button type="button" class="${btnClass}">${btnText}</button>
      `;

      const actionBtn = card.querySelector('button');
      actionBtn.addEventListener('click', () => {
        if (isEquipped) return;
        if (owned) {
          state.equipped[cat] = item.id;
          saveShopState();
          AudioFX.playRackSlide();
          applyEquippedThemes();
          renderShopItems();
          return;
        }
        // Purchase with coins
        if (state.coins < item.cost) {
          AudioFX.playError();
          alert(`Bu görünüm için ${item.cost} 🪙 Coin gerekiyor (Mevcut: ${state.coins} Coin). El kazanarak veya üstteki + butonuyla ücretsiz coin toplayabilirsin!`);
          return;
        }
        state.ownedItems.add(cat + ':' + item.id);
        state.equipped[cat] = item.id;
        saveShopState();
        addCoins(-item.cost);
        AudioFX.playWinFanfare();
        applyEquippedThemes();
        renderShopItems();
      });

      grid.appendChild(card);
    }
  }

  // --- HELPERS ---
  function getCssColorHex(color) {
    if (color === 'red') return '#f87171';
    if (color === 'yellow') return '#fbbf24';
    if (color === 'blue') return '#60a5fa';
    return '#e2e8f0';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('DOMContentLoaded', init);
})(typeof window !== 'undefined' ? window : globalThis);
