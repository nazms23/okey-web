/**
 * Klasik & 101 Okey Web Application Controller
 * Supports:
 * - Klasik Düz Okey & 101 Okey (Yüzbir) for 2, 3, and 4 players
 * - Serverless WebRTC P2P Rooms (PeerJS) + Smart AI Bots
 * - 16 Interactive Click-to-Drink / Click-to-Eat Kahvehane Treats with Visual Depletion
 * - 48 Cosmetics across 5 Categories (Tables, Racks, Tile Shapes, Avatars/Frames, Throw Effects)
 */
(function (global) {
  'use strict';

  const E = global.OkeyEngine;
  const E101 = global.Okey101Engine;
  const Bot = global.OkeyBot;
  const AudioFX = global.OkeyAudio;

  // --- 16 KAHVEHANE & OCAKBAŞI CONSUMABLE TREATS ---
  const TREATS = [
    { id: 'cay', name: 'Tavşan Kanı Çay', emoji: '☕', cost: 10, kind: 'drink', portions: 3, verb: 'çay söyledi', sipText: 'Hüüp! ☕' },
    { id: 'demlik', name: 'Kaçak Demlik Çay', emoji: '🫖', cost: 25, kind: 'drink', portions: 5, verb: 'demlik çay açtı', sipText: 'Oh demli! ☕' },
    { id: 'kahve', name: 'Türk Kahvesi', emoji: '🍵', cost: 25, kind: 'drink', portions: 3, verb: 'Türk kahvesi söyledi', sipText: 'Köpüklü! 🍵' },
    { id: 'oralet', name: 'Portakallı Oralet', emoji: '🥤', cost: 15, kind: 'drink', portions: 3, verb: 'oralet söyledi', sipText: 'Mis oralet! 🥤' },
    { id: 'ayran', name: 'Yayık Ayranı', emoji: '🥛', cost: 15, kind: 'drink', portions: 3, verb: 'yayık ayranı yolladı', sipText: 'Ferah! 🥛' },
    { id: 'limonata', name: 'Taze Limonata', emoji: '🍋', cost: 20, kind: 'drink', portions: 3, verb: 'limonata ısmarladı', sipText: 'Buz gibi! 🍋' },
    { id: 'salgam', name: 'Acılı Şalgam', emoji: '🧃', cost: 20, kind: 'drink', portions: 3, verb: 'acılı şalgam yolladı', sipText: 'Ooh acılı! 🌶️' },
    { id: 'simit', name: 'Sıcak Simit', emoji: '🥯', cost: 15, kind: 'food', portions: 3, verb: 'sıcak simit attı', sipText: 'Kıtır kıtır! 🥯' },
    { id: 'cekirdek', name: 'Çekirdek Tabağı', emoji: '🌻', cost: 15, kind: 'food', portions: 5, verb: 'çekirdek tabağı koydu', sipText: 'Çıt çıt! 🌻' },
    { id: 'tost', name: 'Sanayi Karışık Tost', emoji: '🥪', cost: 30, kind: 'food', portions: 4, verb: 'karışık tost ısmarladı', sipText: 'Bol kaşarlı! 🥪' },
    { id: 'cigkofte', name: 'Çiğ Köfte Dürüm', emoji: '🥟', cost: 35, kind: 'food', portions: 3, verb: 'çiğ köfte dürüm attı', sipText: 'Bol nar ekşili! 😋' },
    { id: 'lahmacun', name: 'Fındık Lahmacun', emoji: '🫓', cost: 40, kind: 'food', portions: 3, verb: 'lahmacun yolladı', sipText: 'Çıtır lahmacun! 🫓' },
    { id: 'kuruyemis', name: 'Karışık Kuruyemiş', emoji: '🥜', cost: 45, kind: 'food', portions: 4, verb: 'kuruyemiş tabağı açtı', sipText: 'Kıtır çerez! 🥜' },
    { id: 'baklava', name: 'Fıstıklı Baklava', emoji: '🍯', cost: 50, kind: 'food', portions: 3, verb: 'tepsi baklavası açtı', sipText: 'Şerbetli! 🍯' },
    { id: 'durum', name: 'Adana Dürüm', emoji: '🥙', cost: 55, kind: 'food', portions: 4, verb: 'Adana dürüm ısmarladı', sipText: 'Acılı Adana! 🔥' },
    { id: 'kunefe', name: 'Sıcak Künefe', emoji: '🍨', cost: 65, kind: 'food', portions: 4, verb: 'sıcak künefe söyledi', sipText: 'Peyniri uzuyor! 😋' }
  ];

  const BOT_TREAT_REPLIES = [
    'Eyvallah usta, kesene bereket! 🙌',
    'Tam zamanında geldi, sağ olasın! 😋',
    'Kesen dert görmesin, afiyetle! ☕',
    'Ooo kralsın, eline sağlık! 🔥'
  ];

  // --- 48 COSMETICS ACROSS 5 SHOP CATEGORIES ---
  const SHOP_CATALOG = {
    tables: [
      { id: 'classic', name: 'Klasik Yeşil Çuha', desc: 'Geleneksel zümrüt yeşili çuha ve ceviz çerçeve.', cost: 0 },
      { id: 'bordo', name: 'Bordo Kadife Salon', desc: 'Asil koyu bordo kadife masa ve maun kenar.', cost: 0 },
      { id: 'aegean', name: 'Ege Gece Mavisi', desc: 'Derin safir lacivert çuha ve koyu ahşap çerçeve.', cost: 150 },
      { id: 'amber', name: 'Kehribar Ocakbaşı', desc: 'Sıcak bakır ve kehribar tonlu nostaljik masa.', cost: 250 },
      { id: 'picnic', name: 'Çınaraltı Ahşap Bahçe', desc: 'Açık hava çay bahçesi ahşap masa dokusu.', cost: 300 },
      { id: 'ottoman', name: 'Osmanlı Saray İşlemesi', desc: 'Altın şeritli, geometrik işlemeli lüks zümrüt masa.', cost: 400 },
      { id: 'amethyst', name: 'Mor Ametist Loca', desc: 'Asil mor kadife VIP salon masası.', cost: 450 },
      { id: 'dragon', name: 'Kızıl Ejder Loca', desc: 'Altın bordürlü koyu kızıl uzak doğu teması.', cost: 520 },
      { id: 'neon', name: 'Gece Neon VIP', desc: 'Parlayan turkuaz neon çerçeveli obsidyen masa.', cost: 600 },
      { id: 'bosphorus', name: 'Boğaz Mehtabı', desc: 'Yıldız parıltılı gece laciverti ve gümüş kenar.', cost: 750 },
      { id: 'goldpalace', name: 'Saf Altın Kraliyet', desc: 'Altın varak işlemeli şampiyonlar masası.', cost: 1000 }
    ],
    racks: [
      { id: 'walnut', name: 'Klasik Ceviz Istaka', desc: 'Doğal sıcak ceviz ağacı ıstaka.', cost: 0 },
      { id: 'oak', name: 'Açık Kayın Ahşap', desc: 'Ferah açık meşe ve kayın ağacı dokusu.', cost: 0 },
      { id: 'bamboo', name: 'Doğal Bambu', desc: 'Boğumlu hafif ve zarif bambu ıstaka.', cost: 160 },
      { id: 'ebony', name: 'Koyu Abanoz & Altın', desc: 'Siyah abanoz gövde ve altın şerit ayracı.', cost: 200 },
      { id: 'olive', name: 'Ege Zeytin Ağacı', desc: 'Kendine has yeşil-kahve zeytin ağacı dokusu.', cost: 280 },
      { id: 'mahogany', name: 'Sedefli Kızıl Maun', desc: 'Sedef şeritli kızıl maun usta ıstakası.', cost: 380 },
      { id: 'carbon', name: 'Karbon Fiber Spor', desc: 'Kırmızı şeritli mat siyah karbon dokusu.', cost: 450 },
      { id: 'marble', name: 'İtalyan Siyah Mermer', desc: 'Altın damarlı lüks siyah mermer VIP ıstaka.', cost: 550 },
      { id: 'ice', name: 'Buz Kristali Cam', desc: 'Yarı saydam buz mavisi kristal ıstaka.', cost: 700 },
      { id: 'sultan', name: 'Zümrüt & Altın Sultan', desc: 'Zümrüt gövde üzerine parlak altın işlemeli ıstaka.', cost: 950 }
    ],
    tiles: [
      { id: 'classic', name: 'Klasik Fildişi Taş', desc: 'Geleneksel krem taş ve yuvarlak çukur göbek.', cost: 0 },
      { id: 'capsule', name: 'Oval Porselen', desc: 'Yumuşak oval köşeli beyaz porselen ve elmas göbek.', cost: 0 },
      { id: 'retro', name: 'Keskin Köşe Antika Kemik', desc: 'Nostaljik keskin hatlı kemik taş ve tırnaklı rakamlar.', cost: 180 },
      { id: 'octagon', name: 'Sekizgen Elmas Kesim', desc: 'Köşeleri pahlı özel sekizgen taş formu.', cost: 260 },
      { id: 'quartz', name: 'Pembe Kuvars Taş', desc: 'Zarif gül kuvars mermer tonlu özel taşlar.', cost: 320 },
      { id: 'jade', name: 'Yeşim Taşı (Jade)', desc: 'Açık zümrüt yeşim dokulu pürüzsüz taşlar.', cost: 400 },
      { id: 'obsidian', name: 'Siyah Obsidyen (Gece)', desc: 'Mat siyah taş üzerinde yüksek kontrastlı rakamlar.', cost: 450 },
      { id: 'cyber', name: 'Siber Neon Taş', desc: 'Turkuaz neon çerçeveli koyu siber taş serisi.', cost: 600 },
      { id: 'royal', name: 'Altın Varaklı Kraliyet', desc: 'Altın çerçeveli sedefli fildişi VIP taş serisi.', cost: 750 },
      { id: 'diamond', name: 'Elmas Prizma Efsane', desc: 'Kristal ışıltılı mor-buz prizma taş tasarımı.', cost: 1100 }
    ],
    avatars: [
      { id: 'letter', name: 'Klasik Baş Harf', desc: 'İsminin baş harfiyle sade oyuncu rozeti.', cost: 0, icon: null, frame: '' },
      { id: 'tea', name: 'Çay Tiryakisi', desc: 'Masanın demli çay müdavimi (Online görünür).', cost: 0, icon: '☕', frame: '' },
      { id: 'nazar', name: 'Nazar Boncuğu', desc: 'Turkuaz neon çerçeveli nazarlık (Online görünür).', cost: 120, icon: '🧿', frame: 'avatar-frame-neon' },
      { id: 'simitci', name: 'Sıcak Simitçi', desc: 'Kahvehanenin neşesi çıtır simit rozeti.', cost: 150, icon: '🥯', frame: '' },
      { id: 'cat', name: 'Mahalle Kedisi', desc: 'Masanın uğurlu tekir kedisi rozeti.', cost: 200, icon: '🐱', frame: '' },
      { id: 'eagle', name: 'Usta Kartal', desc: 'Keskin gözlü taş takipçisi rozeti.', cost: 250, icon: '🦅', frame: '' },
      { id: 'lion', name: 'Aslan Yürek', desc: 'Cesur çifteci aslan rozeti.', cost: 350, icon: '🦁', frame: 'avatar-frame-gold' },
      { id: 'gentle', name: 'Salon Beyefendisi', desc: 'Şık silindir şapka unvan rozeti.', cost: 420, icon: '🎩', frame: 'avatar-frame-neon' },
      { id: 'crown', name: 'Okey Kralı', desc: 'Altın taç ve parlayan altın çerçeve.', cost: 500, icon: '👑', frame: 'avatar-frame-gold' },
      { id: 'fire', name: 'Seri Katili', desc: 'Alevli kor çerçeve ve ateş rozeti.', cost: 650, icon: '🔥', frame: 'avatar-frame-fire' },
      { id: 'bolt', name: 'Yıldırım Ustası', desc: 'Elektrik mor-mavi parlayan çerçeve.', cost: 800, icon: '⚡', frame: 'avatar-frame-electric' },
      { id: 'diamond', name: 'Elmas Efsane', desc: 'Prizma çerçeveli en üst seviye elmas rozet.', cost: 1200, icon: '💎', frame: 'avatar-frame-diamond' }
    ],
    effects: [
      { id: 'none', name: 'Klasik Sade', desc: 'Taş atarken ekstra görsel efekt kullanılmaz.', cost: 0, symbol: '—' },
      { id: 'gold', name: 'Altın Kıvılcım', desc: 'Taş attığında altın yıldız kıvılcımları saçılır.', cost: 250, symbol: '✨' },
      { id: 'fire', name: 'Alev İzi', desc: 'Taş masaya düştüğünde kor alev efekti çıkarır.', cost: 450, symbol: '🔥' },
      { id: 'ice', name: 'Buz Parıltısı', desc: 'Taş attığında buz kristali efekti belirir.', cost: 450, symbol: '❄️' },
      { id: 'lightning', name: 'Şimşek Çarpması', desc: 'Taş atarken elektrik şimşek efekti patlar.', cost: 700, symbol: '⚡' }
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
    const defaults = { tables: 'classic', racks: 'walnut', tiles: 'classic', avatars: 'letter', effects: 'none' };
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

    // Interactive Treats & Speech Bubbles
    treatTarget: 'self', // 'self' | 'all' | seatIndex
    seatTreats: {}, // seatIndex -> Array<{ uid, treatId, emoji, name, kind, sipText, remaining, total }>
    seatBubbles: {}, // seatIndex -> { text, expiresAt, timer }
    rewardedRoundKey: null,

    settings: {
      quickGameType: 'classic', // 'classic' | '101'
      quickPlayers: 4,
      quickScore: 20,
      quickRounds: 3,
      quickDifficulty: 'hard',
      hostGameType: 'classic',
      hostPlayers: 4,
      hostScore: 20,
      hostRounds: 3
    },

    net: new global.OkeyNetwork(),

    // Match Settings
    gameType: 'classic', // 'classic' | '101'
    capacity: 4,
    startScore: 20,
    totalRounds101: 3,
    botDifficulty: 'hard',
    seats: [],
    mySeatIndex: 0,
    matchOver: false,

    authRound: null,
    view: null,

    // Rack state (30 slots in Classic, 32 slots in 101)
    rackCols: 15,
    rackSlots: new Array(30).fill(null),
    rackRoundKey: null,
    selectedTileId: null,
    lastDrawnTileId: null,
    pendingDrawTargetSlot: null,
    hideRealOkey: false,
    dragSource: null,

    botTimer: null,
    botSipInterval: null,
    toastTimer: null
  };

  const dom = {};

  function cacheDom() {
    const ids = [
      'screen-home', 'screen-lobby', 'screen-game',
      'room-badge', 'room-code-text', 'btn-copy-code', 'btn-copy-link',
      'coin-wallet', 'coin-balance-text', 'btn-free-coins', 'btn-customize',
      'btn-rules', 'btn-sound', 'btn-leave',
      'input-nickname', 'input-room-code', 'home-status',
      'btn-how-101-quick', 'btn-how-101-host',
      'box-quick-score', 'box-quick-rounds', 'box-host-score', 'box-host-rounds',
      'btn-start-quick', 'btn-create-room', 'btn-join-room',
      'lobby-subtitle', 'lobby-room-code', 'lobby-seats', 'lobby-host-controls', 'lobby-guest-msg',
      'btn-fill-bots', 'btn-launch-online',
      'felt-table', 'board-101-melds', 'seat-top', 'seat-left', 'seat-right',
      'discard-top-left', 'discard-top-right', 'discard-bottom-left', 'discard-bottom-right',
      'gosterge-slot', 'deck-pile', 'deck-count', 'finish-stack-wrap', 'finish-dropzone',
      'round-label', 'okey-indicator-text', 'turn-status-text', 'table-toast', 'treat-fx-layer',
      'my-seat-info', 'my-name-label', 'my-score-label', 'my-cifte-badge', 'my-treats-tray',
      'badge-101-calc', 'btn-sort-runs', 'btn-sort-pairs', 'btn-flip-okey',
      'btn-gosterge', 'btn-cifte-declare',
      'btn-101-open-series', 'btn-101-open-pairs', 'btn-101-lay-more',
      'btn-discard-selected', 'btn-finish-selected',
      'wooden-rack', 'rack-row-0', 'rack-row-1',
      'btn-toggle-treats', 'treat-panel', 'btn-close-treats', 'treat-targets', 'treat-items-grid',
      'btn-toggle-chat', 'chat-unread', 'chat-panel', 'btn-close-chat',
      'chat-messages', 'chat-form', 'chat-input',
      'modal-result', 'result-title', 'result-subtitle', 'winning-hand-preview',
      'score-table-body', 'btn-next-round', 'btn-back-lobby',
      'modal-customize', 'shop-coin-text', 'btn-close-customize', 'shop-tabs', 'shop-items-grid',
      'modal-rules', 'btn-close-rules', 'rules-tabs',
      'rules-panel-classic', 'rules-panel-101', 'rules-panel-kahve'
    ];
    for (const id of ids) {
      dom[id] = document.getElementById(id);
    }
  }

  function init() {
    cacheDom();
    dom['input-nickname'].value = state.nickname;
    applyEquippedThemes();
    renderCoinBalance();

    bindMenuEvents();
    bindShopEvents();
    bindTableEvents();
    bindNetworkEvents();
    ensureRackSlotCapacity(15);

    // Periodic bot treat sipping so bots visibly drink/eat treats thrown to them!
    state.botSipInterval = setInterval(tickBotTreatConsumption, 4200);

    const params = new URLSearchParams(window.location.search);
    const invitedRoom = params.get('room');
    if (invitedRoom) {
      switchMenuTab('join');
      dom['input-room-code'].value = invitedRoom.trim().toUpperCase();
    }
  }

  function ensureRackSlotCapacity(cols) {
    if (state.rackCols === cols && dom['rack-row-0'].children.length === cols) return;
    state.rackCols = cols;
    const total = cols * 2;
    const oldTiles = state.rackSlots.filter(Boolean);
    state.rackSlots = new Array(total).fill(null);
    for (let i = 0; i < Math.min(oldTiles.length, total); i++) {
      state.rackSlots[i] = oldTiles[i];
    }
    dom['wooden-rack'].classList.toggle('rack-16', cols === 16);
    buildEmptyRackDOM(cols);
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

  function openRulesTab(tabId) {
    dom['rules-tabs'].querySelectorAll('.rules-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.rtab === tabId);
    });
    ['classic', '101', 'kahve'].forEach(k => {
      dom['rules-panel-' + k].classList.toggle('hidden', k !== tabId);
    });
    dom['modal-rules'].classList.remove('hidden');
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
          if (setting === 'quick-gametype') {
            state.settings.quickGameType = val;
            dom['box-quick-score'].classList.toggle('hidden', val === '101');
            dom['box-quick-rounds'].classList.toggle('hidden', val !== '101');
          }
          if (setting === 'quick-players') state.settings.quickPlayers = Number(val);
          if (setting === 'quick-score') state.settings.quickScore = Number(val);
          if (setting === 'quick-rounds') state.settings.quickRounds = Number(val);
          if (setting === 'quick-difficulty') state.settings.quickDifficulty = val;
          if (setting === 'host-gametype') {
            state.settings.hostGameType = val;
            dom['box-host-score'].classList.toggle('hidden', val === '101');
            dom['box-host-rounds'].classList.toggle('hidden', val !== '101');
          }
          if (setting === 'host-players') state.settings.hostPlayers = Number(val);
          if (setting === 'host-score') state.settings.hostScore = Number(val);
          if (setting === 'host-rounds') state.settings.hostRounds = Number(val);
        });
      });
    });

    dom['btn-how-101-quick'].addEventListener('click', () => openRulesTab('101'));
    dom['btn-how-101-host'].addEventListener('click', () => openRulesTab('101'));

    dom['rules-tabs'].querySelectorAll('.rules-tab').forEach(btn => {
      btn.addEventListener('click', () => openRulesTab(btn.dataset.rtab));
    });

    // Start Quick Bot Game
    dom['btn-start-quick'].addEventListener('click', () => {
      const name = getCleanNickname();
      state.mode = 'offline';
      state.net.destroy();
      state.gameType = state.settings.quickGameType;
      state.capacity = state.settings.quickPlayers;
      state.startScore = state.settings.quickScore;
      state.totalRounds101 = state.settings.quickRounds;
      state.botDifficulty = state.settings.quickDifficulty;
      state.mySeatIndex = 0;
      state.seats = [];

      const initScore = state.gameType === '101' ? 0 : state.startScore;
      for (let i = 0; i < state.capacity; i++) {
        if (i === 0) {
          state.seats.push({
            seatIndex: 0,
            name: name,
            type: 'human',
            peerId: 'local',
            score: initScore,
            avatarId: state.equipped.avatars || 'letter',
            effectId: state.equipped.effects || 'none'
          });
        } else {
          state.seats.push({
            seatIndex: i,
            name: Bot.BOT_NAMES[(i - 1) % Bot.BOT_NAMES.length] + ' (Bot)',
            type: 'bot',
            peerId: null,
            score: initScore,
            avatarId: 'letter',
            effectId: 'none'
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
        await state.net.createRoom();
        state.mode = 'host';
        state.gameType = state.settings.hostGameType;
        state.capacity = state.settings.hostPlayers;
        state.startScore = state.settings.hostScore;
        state.totalRounds101 = state.settings.hostRounds;
        state.botDifficulty = 'hard';
        state.mySeatIndex = 0;
        state.seats = [];

        const initScore = state.gameType === '101' ? 0 : state.startScore;
        for (let i = 0; i < state.capacity; i++) {
          if (i === 0) {
            state.seats.push({
              seatIndex: 0,
              name: name,
              type: 'human',
              peerId: 'host',
              score: initScore,
              avatarId: state.equipped.avatars || 'letter',
              effectId: state.equipped.effects || 'none'
            });
          } else {
            state.seats.push({
              seatIndex: i,
              name: 'Boş Koltuk',
              type: 'empty',
              peerId: null,
              score: initScore,
              avatarId: 'letter',
              effectId: 'none'
            });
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
        applyLobbyPayload(welcome.lobby);
        state.net.sendToHost({
          type: 'UPDATE_COSMETICS',
          avatarId: state.equipped.avatars || 'letter',
          effectId: state.equipped.effects || 'none'
        });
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

    dom['btn-fill-bots'].addEventListener('click', () => {
      if (state.mode !== 'host') return;
      fillRemainingSeatsWithBots();
      broadcastLobbyState();
      renderLobby();
    });

    dom['btn-launch-online'].addEventListener('click', () => {
      if (state.mode !== 'host') return;
      fillRemainingSeatsWithBots();
      broadcastLobbyState();
      startAuthoritativeMatch(true);
    });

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
      if (now - state.lastFreeCoinAt < 6000) {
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
      openRulesTab(state.gameType === '101' ? '101' : 'classic');
    });

    dom['btn-close-rules'].addEventListener('click', () => {
      dom['modal-rules'].classList.add('hidden');
    });

    dom['modal-rules'].addEventListener('click', (e) => {
      if (e.target === dom['modal-rules']) dom['modal-rules'].classList.add('hidden');
    });

    dom['btn-leave'].addEventListener('click', () => leaveToMainMenu());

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
      if (state.matchOver) startAuthoritativeMatch(true);
      else startNextAuthoritativeRound();
    });
  }

  function applyLobbyPayload(lobby) {
    state.gameType = lobby.gameType || 'classic';
    state.capacity = lobby.capacity;
    state.startScore = lobby.startScore;
    state.totalRounds101 = lobby.totalRounds101 || 3;
    state.seats = lobby.seats;
  }

  function fillRemainingSeatsWithBots() {
    let botNum = 0;
    const initScore = state.gameType === '101' ? 0 : state.startScore;
    for (let i = 0; i < state.seats.length; i++) {
      if (state.seats[i].type === 'empty') {
        const bName = Bot.BOT_NAMES[(i + botNum) % Bot.BOT_NAMES.length] + ' (Bot)';
        botNum++;
        state.seats[i] = {
          seatIndex: i,
          name: bName,
          type: 'bot',
          peerId: null,
          score: initScore,
          avatarId: 'letter',
          effectId: 'none'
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
    if (dom['coin-balance-text']) dom['coin-balance-text'].textContent = String(state.coins);
    if (dom['shop-coin-text']) dom['shop-coin-text'].textContent = String(state.coins);
    if (dom['treat-panel'] && !dom['treat-panel'].classList.contains('hidden')) renderTreatPanel();
    if (dom['modal-customize'] && !dom['modal-customize'].classList.contains('hidden')) renderShopItems();
  }

  function addCoins(delta) {
    state.coins = Math.max(0, Math.floor(state.coins + delta));
    localStorage.setItem('okey_coins', String(state.coins));
    renderCoinBalance();
  }

  function renderLobby() {
    dom['lobby-room-code'].textContent = state.net.roomCode || '------';
    const modeTitle = state.gameType === '101'
      ? `Mod: 101 Okey (${state.totalRounds101} El) · ${state.capacity} Kişilik`
      : `Mod: Klasik Düz Okey (${state.startScore} Puan) · ${state.capacity} Kişilik`;
    dom['lobby-subtitle'].textContent = modeTitle + ' — Arkadaşların oda koduyla katılabilir veya bot ekleyebilirsin.';

    const isHost = state.mode === 'host';
    dom['lobby-host-controls'].classList.toggle('hidden', !isHost);
    dom['lobby-guest-msg'].classList.toggle('hidden', isHost);

    const container = dom['lobby-seats'];
    container.innerHTML = '';
    const initScore = state.gameType === '101' ? 0 : state.startScore;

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
              score: initScore,
              avatarId: 'letter',
              effectId: 'none'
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
              score: initScore,
              avatarId: 'letter',
              effectId: 'none'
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

  // --- NETWORKING (HOST & GUEST) ---
  function bindNetworkEvents() {
    state.net.on('host_received', ({ peerId, data }) => {
      if (state.mode !== 'host' || !data) return;

      if (data.type === 'JOIN_REQUEST') {
        const guestName = String(data.nickname || 'Misafir').slice(0, 16);
        let targetIdx = state.seats.findIndex(s => s.type === 'empty');
        if (targetIdx === -1 && !state.authRound) {
          targetIdx = state.seats.findIndex((s, idx) => idx > 0 && s.type === 'bot');
        }
        if (targetIdx === -1) {
          state.net.sendToGuest(peerId, {
            type: 'JOIN_REJECTED',
            reason: 'Masa şu anda dolu (' + state.capacity + '/' + state.capacity + ').'
          });
          return;
        }

        const initScore = state.gameType === '101' ? 0 : state.startScore;
        state.seats[targetIdx] = {
          seatIndex: targetIdx,
          name: guestName,
          type: 'human',
          peerId: peerId,
          score: typeof state.seats[targetIdx].score === 'number' ? state.seats[targetIdx].score : initScore,
          avatarId: getAvatarMeta(data.avatarId).id,
          effectId: 'none'
        };

        state.net.sendToGuest(peerId, {
          type: 'JOIN_ACCEPTED',
          seatIndex: targetIdx,
          inGame: !!state.authRound,
          lobby: getLobbyPayload(),
          view: state.authRound ? buildPlayerView(targetIdx) : null
        });

        broadcastLobbyState();
        if (!state.authRound) renderLobby();
        else syncAllViews();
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
      } else if (data.type === 'TREAT_CONSUME') {
        handleHostTreatConsume(seat.seatIndex, data.uid);
      } else if (data.type === 'UPDATE_AVATAR' || data.type === 'UPDATE_COSMETICS') {
        if (data.avatarId) seat.avatarId = getAvatarMeta(data.avatarId).id;
        if (data.effectId) seat.effectId = getEffectMeta(data.effectId).id;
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
          score: state.gameType === '101' ? 0 : state.startScore,
          avatarId: 'letter',
          effectId: 'none'
        };
        broadcastLobbyState();
        renderLobby();
      } else {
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
        applyLobbyPayload(data.lobby);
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
      } else if (data.type === 'TREAT_CONSUME_BROADCAST') {
        applyLocalTreatConsume(data.seatIndex, data.uid);
      } else if (data.type === 'DISCARD_FX') {
        spawnDiscardBurst(data.seatIndex, data.effectId);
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
      gameType: state.gameType,
      capacity: state.capacity,
      startScore: state.startScore,
      totalRounds101: state.totalRounds101,
      seats: state.seats.map(s => ({
        seatIndex: s.seatIndex,
        name: s.name,
        type: s.type,
        score: s.score,
        avatarId: s.avatarId || 'letter',
        effectId: s.effectId || 'none'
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

  function broadcastDiscardFx(seatIndex, effectId) {
    if (!effectId || effectId === 'none') return;
    spawnDiscardBurst(seatIndex, effectId);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'DISCARD_FX', seatIndex, effectId });
    }
  }

  // --- AUTHORITATIVE GAME FLOW (CLASSIC & 101) ---
  function startAuthoritativeMatch(resetScores) {
    state.matchOver = false;
    const initScore = state.gameType === '101' ? 0 : state.startScore;
    if (resetScores) {
      for (const s of state.seats) s.score = initScore;
    }
    const randomDealer = Math.floor(Math.random() * state.seats.length);
    state.authRound = state.gameType === '101'
      ? E101.dealNew101Round(state.seats, randomDealer, 1, state.totalRounds101)
      : E.dealNewRound(state.seats, randomDealer, 1);

    showScreen('screen-game');
    syncAllViews();
    scheduleBotIfNeeded();
  }

  function startNextAuthoritativeRound() {
    if (!state.authRound) return;
    const nextDealer = (state.authRound.dealerIndex + 1) % state.seats.length;
    const nextRoundNum = state.authRound.roundNumber + 1;
    state.authRound = state.gameType === '101'
      ? E101.dealNew101Round(state.seats, nextDealer, nextRoundNum, state.totalRounds101)
      : E.dealNewRound(state.seats, nextDealer, nextRoundNum);

    syncAllViews();
    scheduleBotIfNeeded();
  }

  function buildPlayerView(viewerSeatIndex) {
    const r = state.authRound;
    const is101 = r.gameType === '101';

    return {
      gameType: is101 ? '101' : 'classic',
      roundKey: (is101 ? '101_' : 'cls_') + 'r' + r.roundNumber + '_d' + r.dealerIndex,
      roundNumber: r.roundNumber,
      totalRounds: r.totalRounds || null,
      numPlayers: state.seats.length,
      mySeatIndex: viewerSeatIndex,
      turnIndex: r.turnIndex,
      phase: r.phase,
      gosterge: r.gosterge,
      okey: r.okey,
      deckCount: r.deck.length,
      gostergeClaimedBy: r.gostergeClaimedBy,
      myFirstTurn: r.firstTurnFlags[viewerSeatIndex],
      declaredCifte: r.declaredCifte.slice(),
      openedModes: is101 ? r.openedModes.slice() : null,
      openedPoints: is101 ? r.openedPoints.slice() : null,
      tableMelds: is101 ? r.tableMelds.map(m => ({
        id: m.id,
        ownerSeat: m.ownerSeat,
        ownerName: state.seats[m.ownerSeat] ? state.seats[m.ownerSeat].name : '',
        kind: m.kind,
        points: m.points,
        tiles: m.tiles.slice()
      })) : [],
      myHand: r.hands[viewerSeatIndex].slice(),
      players: state.seats.map((s, idx) => ({
        seatIndex: idx,
        name: s.name,
        type: s.type,
        score: s.score,
        avatarId: s.avatarId || 'letter',
        effectId: s.effectId || 'none',
        tileCount: r.hands[idx].length,
        declaredCifte: r.declaredCifte[idx],
        openedMode: is101 ? r.openedModes[idx] : null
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

    const localView = buildPlayerView(state.mySeatIndex);
    applyGameView(localView);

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

    const is101 = r.gameType === '101';
    const numPlayers = state.seats.length;
    const hand = r.hands[seatIndex];

    // 1. Claim Gösterge
    if (action === 'claim_gosterge') {
      if (r.turnIndex !== seatIndex || !r.firstTurnFlags[seatIndex] || r.gostergeClaimedBy !== null) {
        sendActionError(seatIndex, 'Gösterge hakkı bu elde kullanılamaz.');
        return;
      }
      if (!hand.some(t => E.isGostergeMatch(t, r.gosterge))) {
        sendActionError(seatIndex, 'Elinde gösterge taşı bulunmuyor.');
        return;
      }
      r.gostergeClaimedBy = seatIndex;
      if (is101) {
        state.seats[seatIndex].score -= 10;
        broadcastToast('🎯 ' + state.seats[seatIndex].name + ' Gösterge gösterdi! (-10 ceza sildi)');
      } else {
        for (let i = 0; i < numPlayers; i++) {
          if (i !== seatIndex) state.seats[i].score -= 1;
        }
        broadcastToast('🎯 ' + state.seats[seatIndex].name + ' Gösterge gösterdi! (Rakipler -1 puan)');
      }
      syncAllViews();
      return;
    }

    // 2. Declare Çifte (Classic Mode)
    if (action === 'declare_cifte' && !is101) {
      if (r.turnIndex !== seatIndex || !r.firstTurnFlags[seatIndex] || r.declaredCifte[seatIndex]) return;
      r.declaredCifte[seatIndex] = true;
      broadcastToast('🔥 ' + state.seats[seatIndex].name + ' ÇİFTE gidiyor! (x2)');
      syncAllViews();
      return;
    }

    // Strict turn check
    if (r.turnIndex !== seatIndex) {
      sendActionError(seatIndex, 'Şu an sıra sende değil.');
      return;
    }

    // 3. Draw from Center Deck
    if (action === 'draw_deck') {
      if (r.phase !== 'draw' || (!is101 && hand.length !== 14)) {
        sendActionError(seatIndex, 'Şu an taş çekemezsin, taş atmalısın.');
        return;
      }
      if (r.deck.length === 0) {
        concludeDrawRound();
        return;
      }
      hand.push(r.deck.shift());
      r.phase = 'discard';
      syncAllViews();
      return;
    }

    // 4. Draw from Left Discard Pile
    if (action === 'draw_discard') {
      if (r.phase !== 'draw' || (!is101 && hand.length !== 14)) {
        sendActionError(seatIndex, 'Şu an yerden taş alamazsın.');
        return;
      }
      const prevIdx = (seatIndex - 1 + numPlayers) % numPlayers;
      const prevPile = r.discards[prevIdx];
      if (prevPile.length === 0) {
        sendActionError(seatIndex, 'Soldaki oyuncunun attığı taş yok.');
        return;
      }
      hand.push(prevPile.pop());
      r.phase = 'discard';
      syncAllViews();
      return;
    }

    // --- 101 OKEY SPECIFIC MELDING & PROCESSING ACTIONS ---
    if (is101 && action === 'open_101_series') {
      if (r.phase !== 'discard' || r.openedModes[seatIndex] !== null) {
        sendActionError(seatIndex, 'Elini zaten açtın veya sıra taş çekmede.');
        return;
      }

      let chosenMelds = null;
      let totalPts = 0;

      // Prefer explicit rack arrangement if player arranged >= 101 pts on rack!
      if (payload && Array.isArray(payload.rackSlotIds)) {
        const byId = new Map(hand.map(t => [t.id, t]));
        const explicitSlots = payload.rackSlotIds.map(id => (id ? byId.get(id) || null : null));
        const exp = E101.extractExplicitRack101Groups(explicitSlots, hand, r.okey);
        if (exp.meldPoints >= 101) {
          chosenMelds = exp.melds;
          totalPts = exp.meldPoints;
        }
      }

      if (!chosenMelds) {
        const solved = E101.findBest101SeriesMelds(hand, r.okey, true);
        if (solved.totalPoints >= 101) {
          chosenMelds = solved.melds;
          totalPts = solved.totalPoints;
        } else {
          sendActionError(seatIndex, `Seri açmak için en az 101 puan gerekiyor (Şu an en yüksek: ${solved.totalPoints} puan).`);
          return;
        }
      }

      removeMeldsFromHandOntoTable(r, seatIndex, chosenMelds, 'series', totalPts);
      broadcastToast(`🔥 ${state.seats[seatIndex].name} ${totalPts} puanla SERİ AÇTI!`);
      syncAllViews();
      return;
    }

    if (is101 && action === 'open_101_pairs') {
      if (r.phase !== 'discard' || r.openedModes[seatIndex] !== null) {
        sendActionError(seatIndex, 'Elini zaten açtın.');
        return;
      }
      const solved = E101.findBest101Pairs(hand, r.okey, true);
      if (solved.pairs.length < 5) {
        sendActionError(seatIndex, `Çift açmak için en az 5 çift gerekiyor (Şu an: ${solved.pairs.length} çift).`);
        return;
      }
      const pairMelds = solved.pairs.map(p => ({ kind: 'pair', points: 0, tiles: p }));
      removeMeldsFromHandOntoTable(r, seatIndex, pairMelds, 'pairs', 0);
      broadcastToast(`🔥 ${state.seats[seatIndex].name} ${pairMelds.length} çift ile ÇİFTE AÇTI! (x2)`);
      syncAllViews();
      return;
    }

    if (is101 && action === 'lay_101_more') {
      if (r.phase !== 'discard' || !r.openedModes[seatIndex]) {
        sendActionError(seatIndex, 'Önce 101 veya 5 çift barajıyla elini açmalısın.');
        return;
      }
      const didAny = autoLayAndProcess101ForSeat(r, seatIndex);
      if (!didAny) {
        sendActionError(seatIndex, 'İndirilecek yeni per veya işlek taş bulunamadı.');
        return;
      }
      syncAllViews();
      return;
    }

    if (is101 && action === 'process_101_tile') {
      if (r.phase !== 'discard' || r.openedModes[seatIndex] !== 'series') {
        sendActionError(seatIndex, 'Masadaki serilere taş işlemek için önce Seri Açmış olmalısın.');
        return;
      }
      const tIdx = hand.findIndex(t => t.id === (payload && payload.tileId));
      const meldObj = r.tableMelds.find(m => m.id === (payload && payload.meldId));
      if (tIdx === -1 || !meldObj) return;

      const tile = hand[tIdx];
      const attempt = E101.tryProcessTileOnTableMeld(tile, meldObj, r.okey);
      if (!attempt.canApply) {
        sendActionError(seatIndex, 'Bu taş seçilen seriye işlenemiyor.');
        return;
      }
      // Must keep >= 1 tile in hand to discard at end of turn (if swapping Okey, hand count doesn't drop!)
      if (!attempt.reclaimedOkey && hand.length <= 1) {
        sendActionError(seatIndex, 'Son taşını masaya işleyemezsin; eli bitirmek için son taşı sağa atmalısın!');
        return;
      }

      hand.splice(tIdx, 1);
      meldObj.tiles = attempt.newTiles;
      meldObj.points = attempt.newPoints;
      if (attempt.reclaimedOkey) {
        hand.push(attempt.reclaimedOkey);
        broadcastToast(`🎯 ${state.seats[seatIndex].name} yerdeki OKEY'i aldı!`);
      }
      syncAllViews();
      return;
    }

    // 5. Discard Tile (Classic & 101)
    if (action === 'discard') {
      if (r.phase !== 'discard' || (!is101 && hand.length !== 15) || (is101 && hand.length < 1)) {
        sendActionError(seatIndex, 'Şu an taş atamazsın.');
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
      broadcastDiscardFx(seatIndex, state.seats[seatIndex].effectId);

      // In 101 Mode, if discarding leaves 0 tiles in hand -> Player WINS the 101 round!
      if (is101 && hand.length === 0) {
        conclude101Win(seatIndex, discarded);
        return;
      }

      if (r.deck.length === 0) {
        concludeDrawRound();
        return;
      }

      r.turnIndex = (seatIndex + 1) % numPlayers;
      r.phase = 'draw';
      syncAllViews();
      scheduleBotIfNeeded();
      return;
    }

    // 6. Finish Hand ("Eli Bitir")
    if (action === 'finish') {
      if (r.phase !== 'discard') {
        sendActionError(seatIndex, 'Eli bitirmek için taş atma aşamasında olmalısın.');
        return;
      }
      const tileIdx = hand.findIndex(t => t.id === (payload && payload.tileId));
      if (tileIdx === -1) {
        sendActionError(seatIndex, 'Bitirilecek taş bulunamadı.');
        return;
      }

      if (is101) {
        // In 101: if player has 1 tile left, discarding it finishes!
        // Or if player can meld/process ALL remaining tiles except this 1 discardTile ("Elden Bitme" or final turn finish):
        const discardTile = hand[tileIdx];
        const others = hand.filter((_, idx) => idx !== tileIdx);

        if (others.length === 0 && r.openedModes[seatIndex]) {
          hand.splice(tileIdx, 1);
          r.discards[seatIndex].push(discardTile);
          broadcastDiscardFx(seatIndex, state.seats[seatIndex].effectId);
          conclude101Win(seatIndex, discardTile);
          return;
        }

        // Check if `others` can be completely melded right now!
        if (!r.openedModes[seatIndex]) {
          const stdMelds = E.solveStandardMelds(others, r.okey);
          // Re-verify under 101 no-wrap rules & >= 101 sum:
          if (stdMelds) {
            const checked = stdMelds.map(m => E101.analyze101Meld(m, r.okey));
            const sumPts = checked.reduce((s, c) => s + (c.valid ? c.points : 0), 0);
            if (checked.every(c => c.valid) && sumPts >= 101) {
              const formatted = checked.map(c => ({ kind: c.kind, points: c.points, tiles: c.orderedTiles }));
              removeMeldsFromHandOntoTable(r, seatIndex, formatted, 'series', sumPts);
              const dIdx = hand.findIndex(t => t.id === discardTile.id);
              if (dIdx !== -1) hand.splice(dIdx, 1);
              r.discards[seatIndex].push(discardTile);
              broadcastDiscardFx(seatIndex, state.seats[seatIndex].effectId);
              conclude101Win(seatIndex, discardTile);
              return;
            }
          }
        } else if (r.openedModes[seatIndex] === 'series') {
          const stdMelds = E.solveStandardMelds(others, r.okey);
          if (stdMelds) {
            const checked = stdMelds.map(m => E101.analyze101Meld(m, r.okey));
            if (checked.every(c => c.valid)) {
              const formatted = checked.map(c => ({ kind: c.kind, points: c.points, tiles: c.orderedTiles }));
              removeMeldsFromHandOntoTable(r, seatIndex, formatted, 'series', 0);
              const dIdx = hand.findIndex(t => t.id === discardTile.id);
              if (dIdx !== -1) hand.splice(dIdx, 1);
              r.discards[seatIndex].push(discardTile);
              broadcastDiscardFx(seatIndex, state.seats[seatIndex].effectId);
              conclude101Win(seatIndex, discardTile);
              return;
            }
          }
        }

        sendActionError(seatIndex, '101 Okey\'de bitmek için önce diğer tüm taşlarını masaya açıp/işleyip son 1 taşını atmalısın.');
        return;
      }

      // CLASSIC OKEY FINISH
      if (hand.length !== 15) {
        sendActionError(seatIndex, 'Eli bitirmek için elinde 15 taş olmalı.');
        return;
      }
      const discardTile = hand[tileIdx];
      const remaining14 = hand.filter((_, idx) => idx !== tileIdx);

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

      hand.splice(tileIdx, 1);
      broadcastDiscardFx(seatIndex, state.seats[seatIndex].effectId);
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

  function removeMeldsFromHandOntoTable(r, seatIndex, meldsList, modeName, addedPts) {
    const hand = r.hands[seatIndex];
    const removeIds = new Set();
    for (const m of meldsList) {
      for (const t of m.tiles) removeIds.add(t.id);
      r.tableMelds.push({
        id: r.nextMeldId++,
        ownerSeat: seatIndex,
        kind: m.kind,
        points: m.points || 0,
        tiles: m.tiles.slice()
      });
    }
    r.hands[seatIndex] = hand.filter(t => !removeIds.has(t.id));
    if (!r.openedModes[seatIndex]) {
      r.openedModes[seatIndex] = modeName;
    }
    r.openedPoints[seatIndex] += addedPts;
  }

  function autoLayAndProcess101ForSeat(r, seatIndex) {
    let changed = false;
    const mode = r.openedModes[seatIndex];
    if (!mode) return false;

    if (mode === 'pairs') {
      const pRes = E101.findBest101Pairs(r.hands[seatIndex], r.okey, true);
      if (pRes.pairs.length > 0) {
        const formatted = pRes.pairs.map(p => ({ kind: 'pair', points: 0, tiles: p }));
        removeMeldsFromHandOntoTable(r, seatIndex, formatted, 'pairs', 0);
        changed = true;
      }
      return changed;
    }

    // Series mode: 1) lay down any new 3+ melds while keeping >= 1 tile
    const sRes = E101.findBest101SeriesMelds(r.hands[seatIndex], r.okey, true);
    if (sRes.melds.length > 0) {
      removeMeldsFromHandOntoTable(r, seatIndex, sRes.melds, 'series', sRes.totalPoints);
      changed = true;
    }

    // 2) Process individual playable tiles onto existing table melds while keeping >= 1 tile
    let progress = true;
    while (progress && r.hands[seatIndex].length > 1) {
      progress = false;
      const hand = r.hands[seatIndex];
      for (let i = 0; i < hand.length; i++) {
        const tile = hand[i];
        for (const tm of r.tableMelds) {
          const res = E101.tryProcessTileOnTableMeld(tile, tm, r.okey);
          if (res.canApply) {
            hand.splice(i, 1);
            tm.tiles = res.newTiles;
            tm.points = res.newPoints;
            if (res.reclaimedOkey) {
              hand.push(res.reclaimedOkey);
            }
            changed = true;
            progress = true;
            break;
          }
        }
        if (progress) break;
      }
    }

    return changed;
  }

  function conclude101Win(winnerSeat, discardTile) {
    const r = state.authRound;
    const discardedOkey = E.isRealOkey(discardTile, r.okey);
    const winType = r.openedModes[winnerSeat] === 'pairs' ? 'pairs' : 'standard';

    r.winnerIndex = winnerSeat;
    r.winResult = {
      winType: winType,
      discardedOkey: discardedOkey,
      penaltyPoints: (discardedOkey || winType === 'pairs') ? 4 : 2,
      melds: r.tableMelds.filter(m => m.ownerSeat === winnerSeat).map(m => m.tiles),
      discardTile: discardTile
    };

    const deltas = E101.compute101RoundPenalties(r);
    for (let i = 0; i < state.seats.length; i++) {
      state.seats[i].score += deltas[i];
    }
    r.scoreDeltas = deltas;
    state.matchOver = r.roundNumber >= r.totalRounds;
    syncAllViews();
  }

  function concludeDrawRound() {
    const r = state.authRound;
    r.isDraw = true;
    if (r.gameType === '101') {
      const deltas = E101.compute101RoundPenalties(r);
      for (let i = 0; i < state.seats.length; i++) {
        state.seats[i].score += deltas[i];
      }
      r.scoreDeltas = deltas;
      state.matchOver = r.roundNumber >= r.totalRounds;
    } else {
      r.scoreDeltas = new Array(state.seats.length).fill(0);
    }
    syncAllViews();
  }

  // --- BOT TURN SCHEDULER (CLASSIC & 101) ---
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

    const is101 = r.gameType === '101';
    const hand = r.hands[botIdx];
    const numPlayers = state.seats.length;

    if (Bot.shouldClaimGosterge(hand, r, botIdx)) {
      handleAuthoritativeAction(botIdx, 'claim_gosterge');
    }

    if (r.phase === 'draw') {
      const prevIdx = (botIdx - 1 + numPlayers) % numPlayers;
      const prevPile = r.discards[prevIdx];
      const topDiscard = prevPile.length > 0 ? prevPile[prevPile.length - 1] : null;
      const source = is101
        ? E101.decide101BotDraw(hand, topDiscard, r, botIdx)
        : Bot.decideDrawSource(hand, topDiscard, r, botIdx, state.botDifficulty);

      handleAuthoritativeAction(botIdx, source === 'discard' ? 'draw_discard' : 'draw_deck');
      state.botTimer = setTimeout(() => executeBotStep(botIdx), 650);
      return;
    }

    if (r.phase === 'discard') {
      if (is101) {
        // 1. Try opening >= 101 series or >= 5 pairs if not opened yet
        if (!r.openedModes[botIdx]) {
          const sOpen = E101.findBest101SeriesMelds(r.hands[botIdx], r.okey, true);
          if (sOpen.totalPoints >= 101) {
            handleAuthoritativeAction(botIdx, 'open_101_series');
          } else {
            const pOpen = E101.findBest101Pairs(r.hands[botIdx], r.okey, true);
            if (pOpen.pairs.length >= 5) {
              handleAuthoritativeAction(botIdx, 'open_101_pairs');
            }
          }
        }
        // 2. If opened, lay down any extra melds & process playable tiles onto table!
        if (r.openedModes[botIdx] && r.hands[botIdx].length > 1) {
          autoLayAndProcess101ForSeat(r, botIdx);
        }
        // 3. Pick discard tile (if 1 tile left, discarding finishes and wins!)
        const curHand = r.hands[botIdx];
        const discardTile = E101.choose101BotDiscard(curHand, r, botIdx);
        handleAuthoritativeAction(botIdx, 'discard', { tileId: discardTile.id });
        return;
      }

      // Classic bot discard/finish
      const decision = Bot.chooseDiscardTile(hand, r, botIdx, state.botDifficulty);
      if (decision.action === 'finish') {
        handleAuthoritativeAction(botIdx, 'finish', { tileId: decision.tile.id });
      } else {
        handleAuthoritativeAction(botIdx, 'discard', { tileId: decision.tile.id });
      }
    }
  }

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

  // --- VIEW APPLICATION & RACK SYNC ---
  function applyGameView(v) {
    const oldView = state.view;
    state.view = v;
    state.gameType = v.gameType || 'classic';

    ensureRackSlotCapacity(state.gameType === '101' ? 16 : 15);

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
          addCoins(pts * 75);
        }
      }
    }

    syncRackWithHand(v);
    renderTable(v);
    renderRack(v);
    renderResultModalIfEnded(v);
  }

  function syncRackWithHand(v) {
    const totalSlots = state.rackCols * 2;
    if (state.rackRoundKey !== v.roundKey) {
      state.rackRoundKey = v.roundKey;
      state.selectedTileId = null;
      state.lastDrawnTileId = null;
      state.pendingDrawTargetSlot = null;
      state.rackSlots = v.gameType === '101'
        ? E101.autoArrange101Runs(v.myHand, v.okey, totalSlots)
        : E.autoArrangeRackRuns(v.myHand, v.okey);
      return;
    }

    const handById = new Map(v.myHand.map(t => [t.id, t]));
    const alreadyOnRack = new Set();

    for (let i = 0; i < totalSlots; i++) {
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

    for (const tile of v.myHand) {
      if (!alreadyOnRack.has(tile.id)) {
        state.lastDrawnTileId = tile.id;
        let placed = false;

        if (state.pendingDrawTargetSlot !== null && state.pendingDrawTargetSlot < totalSlots) {
          insertTileIntoRackSlot(tile, state.pendingDrawTargetSlot);
          state.pendingDrawTargetSlot = null;
          placed = true;
        }

        if (!placed) {
          for (let idx = totalSlots - 1; idx >= 0; idx--) {
            if (state.rackSlots[idx] === null) {
              state.rackSlots[idx] = tile;
              break;
            }
          }
        }
      }
    }
  }

  function insertTileIntoRackSlot(tile, targetIdx) {
    const cols = state.rackCols;
    if (state.rackSlots[targetIdx] === null) {
      state.rackSlots[targetIdx] = tile;
      return;
    }
    const rowStart = targetIdx < cols ? 0 : cols;
    const rowEnd = rowStart + cols - 1;

    for (let r = targetIdx + 1; r <= rowEnd; r++) {
      if (state.rackSlots[r] === null) {
        for (let k = r; k > targetIdx; k--) state.rackSlots[k] = state.rackSlots[k - 1];
        state.rackSlots[targetIdx] = tile;
        return;
      }
    }
    for (let l = targetIdx - 1; l >= rowStart; l--) {
      if (state.rackSlots[l] === null) {
        for (let k = l; k < targetIdx; k++) state.rackSlots[k] = state.rackSlots[k + 1];
        state.rackSlots[targetIdx] = tile;
        return;
      }
    }
    const anyEmpty = state.rackSlots.indexOf(null);
    if (anyEmpty !== -1) {
      state.rackSlots[anyEmpty] = state.rackSlots[targetIdx];
      state.rackSlots[targetIdx] = tile;
    }
  }

  function moveRackTile(fromSlot, toSlot) {
    const cols = state.rackCols;
    if (fromSlot === toSlot || fromSlot < 0 || toSlot < 0) return;
    const moving = state.rackSlots[fromSlot];
    if (!moving) return;

    state.rackSlots[fromSlot] = null;
    if (state.rackSlots[toSlot] === null) {
      state.rackSlots[toSlot] = moving;
    } else {
      const rowStart = toSlot < cols ? 0 : cols;
      const rowEnd = rowStart + cols - 1;
      let shifted = false;

      for (let r = toSlot + 1; r <= rowEnd; r++) {
        if (state.rackSlots[r] === null) {
          for (let k = r; k > toSlot; k--) state.rackSlots[k] = state.rackSlots[k - 1];
          state.rackSlots[toSlot] = moving;
          shifted = true;
          break;
        }
      }
      if (!shifted) {
        for (let l = toSlot - 1; l >= rowStart; l--) {
          if (state.rackSlots[l] === null) {
            for (let k = l; k < toSlot; k++) state.rackSlots[k] = state.rackSlots[k + 1];
            state.rackSlots[toSlot] = moving;
            shifted = true;
            break;
          }
        }
      }
      if (!shifted) {
        state.rackSlots[fromSlot] = state.rackSlots[toSlot];
        state.rackSlots[toSlot] = moving;
      }
    }
    AudioFX.playRackSlide();
  }

  // --- RENDER TABLE (CLASSIC & 101 FOR 2, 3, 4 PLAYERS) ---
  function renderTable(v) {
    const is101 = v.gameType === '101';
    const N = v.numPlayers;
    const myIdx = v.mySeatIndex;
    const isMyTurn = v.turnIndex === myIdx && v.winnerIndex === null && !v.isDraw;
    const canDraw = isMyTurn && v.phase === 'draw';
    const canDiscard = isMyTurn && v.phase === 'discard';

    const felt = dom['felt-table'];
    felt.classList.remove('players-2', 'players-3', 'players-4', 'mode-101');
    felt.classList.add('players-' + N);
    if (is101) felt.classList.add('mode-101');

    // Center info
    dom['round-label'].textContent = is101
      ? `101 · El ${v.roundNumber}/${v.totalRounds || 3}`
      : `El ${v.roundNumber}`;

    const okeyColorTr = E.COLOR_NAMES_TR[v.okey.color];
    dom['okey-indicator-text'].textContent = okeyColorTr + ' ' + v.okey.number;
    dom['okey-indicator-text'].style.color = getCssColorHex(v.okey.color);

    if (v.winnerIndex !== null) {
      dom['turn-status-text'].textContent = v.players[v.winnerIndex].name + ' eli bitirdi!';
    } else if (v.isDraw) {
      dom['turn-status-text'].textContent = 'Taş bitti';
    } else if (isMyTurn) {
      dom['turn-status-text'].textContent = canDraw ? 'Sıra Sende: Taş Çek' : 'Sıra Sende: Hamle / Taş At';
    } else {
      dom['turn-status-text'].textContent = 'Sıra: ' + v.players[v.turnIndex].name;
    }

    // Gösterge & Deck
    dom['gosterge-slot'].innerHTML = '';
    dom['gosterge-slot'].appendChild(createTileElement(v.gosterge, v.okey, { staticTile: true }));
    dom['deck-count'].textContent = v.deckCount;
    dom['deck-pile'].classList.toggle('can-draw', canDraw && v.deckCount > 0);
    dom['deck-pile'].draggable = canDraw && v.deckCount > 0;

    // Finish dropzone (always visible in Classic; in 101 visible if player wants Elden Bitme or last tile finish)
    dom['finish-dropzone'].classList.toggle('can-finish', canDiscard);

    // 101 Table Melds Board
    render101TableMeldsBoard(v, is101, canDiscard);

    // Bottom player (Me)
    const me = v.players[myIdx];
    const myAv = getAvatarMeta(me.avatarId || state.equipped.avatars);
    const myAvatarDot = dom['my-seat-info'].querySelector('.avatar-dot');
    if (myAvatarDot) {
      myAvatarDot.className = 'avatar-dot' + (myAv.frame ? ' ' + myAv.frame : '');
      myAvatarDot.textContent = myAv.icon || (me.name || 'S').charAt(0).toUpperCase();
    }
    dom['my-name-label'].textContent = me.name;
    dom['my-score-label'].textContent = is101 ? `${me.score} Ceza` : `${me.score} Puan`;
    dom['my-seat-info'].classList.toggle('active-turn', isMyTurn);
    dom['my-seat-info'].dataset.seatIndex = String(myIdx);

    if (is101) {
      const openedTag = me.openedMode === 'pairs' ? 'ÇİFT AÇTI (x2)' : me.openedMode === 'series' ? 'EL AÇTI ✓' : '';
      dom['my-cifte-badge'].textContent = openedTag;
      dom['my-cifte-badge'].classList.toggle('hidden', !openedTag);
    } else {
      dom['my-cifte-badge'].textContent = 'ÇİFTE (x2)';
      dom['my-cifte-badge'].classList.toggle('hidden', !me.declaredCifte);
    }

    renderSeatTreatsInto(dom['my-treats-tray'], myIdx);
    attachActiveBubbleIfAny(dom['my-seat-info'], myIdx);

    // Toolbar buttons for Classic vs 101
    const canClaimGosterge = isMyTurn && v.myFirstTurn && v.gostergeClaimedBy === null &&
      v.myHand.some(t => E.isGostergeMatch(t, v.gosterge));
    dom['btn-gosterge'].classList.toggle('hidden', !canClaimGosterge);
    dom['btn-gosterge'].textContent = is101 ? 'Gösterge (-10)' : 'Gösterge (+1)';

    const canDeclareCifte = !is101 && isMyTurn && v.myFirstTurn && !me.declaredCifte;
    dom['btn-cifte-declare'].classList.toggle('hidden', !canDeclareCifte);

    if (is101) {
      const myMode = v.openedModes ? v.openedModes[myIdx] : null;
      const sCalc = E101.findBest101SeriesMelds(v.myHand, v.okey, true);
      const pCalc = E101.findBest101Pairs(v.myHand, v.okey, true);

      dom['badge-101-calc'].classList.remove('hidden');
      if (!myMode) {
        const ready = sCalc.totalPoints >= 101 || pCalc.pairs.length >= 5;
        dom['badge-101-calc'].classList.toggle('ready', ready);
        dom['badge-101-calc'].textContent = `Seri: ${sCalc.totalPoints}/101 · Çift: ${pCalc.pairs.length}/5`;
      } else {
        dom['badge-101-calc'].classList.add('ready');
        dom['badge-101-calc'].textContent = myMode === 'pairs' ? 'Çift Açıldı ✓' : 'Seri Açıldı ✓ (Taş İşleyebilirsin)';
      }

      dom['btn-101-open-series'].classList.toggle('hidden', !(canDiscard && !myMode));
      dom['btn-101-open-series'].disabled = sCalc.totalPoints < 101;
      dom['btn-101-open-series'].textContent = `Seri Aç (${sCalc.totalPoints}p)`;

      dom['btn-101-open-pairs'].classList.toggle('hidden', !(canDiscard && !myMode));
      dom['btn-101-open-pairs'].disabled = pCalc.pairs.length < 5;
      dom['btn-101-open-pairs'].textContent = `Çift Aç (${pCalc.pairs.length})`;

      dom['btn-101-lay-more'].classList.toggle('hidden', !(canDiscard && !!myMode));
      dom['btn-finish-selected'].classList.add('hidden');
    } else {
      dom['badge-101-calc'].classList.add('hidden');
      dom['btn-101-open-series'].classList.add('hidden');
      dom['btn-101-open-pairs'].classList.add('hidden');
      dom['btn-101-lay-more'].classList.add('hidden');
      dom['btn-finish-selected'].classList.remove('hidden');
    }

    const hasSelection = !!state.selectedTileId && v.myHand.some(t => t.id === state.selectedTileId);
    dom['btn-discard-selected'].disabled = !(canDiscard && hasSelection);
    dom['btn-finish-selected'].disabled = !(canDiscard && hasSelection);

    // Opponent seats & discard zones
    ['seat-top', 'seat-left', 'seat-right', 'discard-top-left', 'discard-top-right'].forEach(id => {
      dom[id].classList.add('hidden');
    });

    if (N === 2) {
      const oppIdx = (myIdx + 1) % 2;
      renderOpponentSeat(dom['seat-top'], v.players[oppIdx], v.turnIndex === oppIdx, is101);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[oppIdx], 'Soldan Al', canDraw, false);
    } else if (N === 3) {
      const rightIdx = (myIdx + 1) % 3;
      const leftIdx = (myIdx + 2) % 3;
      renderOpponentSeat(dom['seat-right'], v.players[rightIdx], v.turnIndex === rightIdx, is101);
      renderOpponentSeat(dom['seat-left'], v.players[leftIdx], v.turnIndex === leftIdx, is101);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-top-right'], v.discards[rightIdx], v.players[rightIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[leftIdx], 'Soldan Al', canDraw, false);
    } else {
      const rightIdx = (myIdx + 1) % 4;
      const topIdx = (myIdx + 2) % 4;
      const leftIdx = (myIdx + 3) % 4;
      renderOpponentSeat(dom['seat-right'], v.players[rightIdx], v.turnIndex === rightIdx, is101);
      renderOpponentSeat(dom['seat-top'], v.players[topIdx], v.turnIndex === topIdx, is101);
      renderOpponentSeat(dom['seat-left'], v.players[leftIdx], v.turnIndex === leftIdx, is101);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-top-right'], v.discards[rightIdx], v.players[rightIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-top-left'], v.discards[topIdx], v.players[topIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[leftIdx], 'Soldan Al', canDraw, false);
    }
  }

  function render101TableMeldsBoard(v, is101, canDiscard) {
    const board = dom['board-101-melds'];
    if (!is101) {
      board.classList.add('hidden');
      return;
    }
    board.classList.remove('hidden');
    board.innerHTML = '';

    if (!v.tableMelds || v.tableMelds.length === 0) {
      board.innerHTML = '<div class="board-101-empty">Henüz masaya el açan olmadı (101 puan veya 5 çift ile açılır)</div>';
      return;
    }

    const myOpenedSeries = v.openedModes && v.openedModes[v.mySeatIndex] === 'series';
    const selTile = state.selectedTileId ? v.myHand.find(t => t.id === state.selectedTileId) : null;

    for (const m of v.tableMelds) {
      const chip = document.createElement('div');
      chip.className = 'table-meld-chip';
      chip.title = `${m.ownerName} açtı`;

      let processable = false;
      if (canDiscard && myOpenedSeries && selTile) {
        const check = E101.tryProcessTileOnTableMeld(selTile, m, v.okey);
        if (check.canApply && (check.reclaimedOkey || v.myHand.length > 1)) {
          processable = true;
          chip.classList.add('can-process');
          chip.title = check.reclaimedOkey
            ? 'Tıkla: Bu taşı işle ve yerdeki OKEY\'i eline al!'
            : 'Tıkla: Seçili taşını bu seriye işle!';
        }
      }

      for (const t of m.tiles) {
        chip.appendChild(createTileElement(t, v.okey, { staticTile: false, forceShowOkey: true }));
      }

      if (processable) {
        chip.addEventListener('click', () => {
          const tileId = selTile.id;
          state.selectedTileId = null;
          sendPlayerIntent('process_101_tile', { tileId: tileId, meldId: m.id });
        });
      }

      board.appendChild(chip);
    }
  }

  function renderOpponentSeat(el, player, isActive, is101) {
    el.classList.remove('hidden');
    el.classList.toggle('active-turn', isActive);
    el.dataset.seatIndex = String(player.seatIndex);
    const av = getAvatarMeta(player.avatarId);
    const badgeText = av.icon || (player.name || '?').charAt(0).toUpperCase();
    const frameCls = av.frame ? ' ' + av.frame : '';

    let tagHtml = '';
    if (is101 && player.openedMode) {
      tagHtml = player.openedMode === 'pairs'
        ? '<span class="cifte-tag">ÇİFT</span>'
        : '<span class="cifte-tag" style="background:rgba(16,185,129,0.22);border-color:#34d399;color:#a7f3d0">AÇTI</span>';
    } else if (!is101 && player.declaredCifte) {
      tagHtml = '<span class="cifte-tag">ÇİFTE</span>';
    }

    const scoreUnit = is101 ? 'Ceza' : 'Puan';
    el.innerHTML = `
      <div class="seat-avatar${frameCls}">${escapeHtml(badgeText)}</div>
      <div class="seat-details">
        <strong>${escapeHtml(player.name)}</strong>
        <small>${player.score} ${scoreUnit}</small>
      </div>
      ${tagHtml}
      <div class="seat-treats-tray"></div>
      <button type="button" class="seat-treat-btn" title="${escapeHtml(player.name)} oyuncusuna ikram gönder">☕</button>
    `;

    renderSeatTreatsInto(el.querySelector('.seat-treats-tray'), player.seatIndex);

    el.querySelector('.seat-treat-btn').addEventListener('click', (e) => {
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
      const tileEl = createTileElement(topTile, state.view.okey, { staticTile: !allowDrawFromHere });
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
      if (state.hideRealOkey && !options.forceShowOkey) {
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

  // --- WOODEN RACK DOM ---
  function buildEmptyRackDOM(cols) {
    const numCols = cols || state.rackCols;
    for (let row = 0; row < 2; row++) {
      const rowEl = dom['rack-row-' + row];
      rowEl.innerHTML = '';
      for (let col = 0; col < numCols; col++) {
        const slotIdx = row * numCols + col;
        const slotEl = document.createElement('div');
        slotEl.className = 'rack-slot';
        slotEl.dataset.slot = String(slotIdx);

        slotEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          slotEl.classList.add('drag-over');
        });
        slotEl.addEventListener('dragleave', () => slotEl.classList.remove('drag-over'));
        slotEl.addEventListener('drop', (e) => {
          e.preventDefault();
          slotEl.classList.remove('drag-over');
          handleDropOnRackSlot(slotIdx);
        });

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
    const cols = state.rackCols;
    const total = cols * 2;
    for (let idx = 0; idx < total; idx++) {
      const rowEl = idx < cols ? dom['rack-row-0'] : dom['rack-row-1'];
      const slotEl = rowEl.children[idx % cols];
      if (!slotEl) continue;
      slotEl.innerHTML = '';

      const tile = state.rackSlots[idx];
      if (!tile) continue;

      const tileEl = createTileElement(tile, v.okey);
      if (state.selectedTileId === tile.id) tileEl.classList.add('selected');
      if (state.lastDrawnTileId === tile.id) tileEl.classList.add('newly-drawn');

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
        state.selectedTileId = state.selectedTileId === tile.id ? null : tile.id;
        state.lastDrawnTileId = null;
        renderRack(v);
        renderTable(v);
      });

      tileEl.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if (v.turnIndex === v.mySeatIndex && v.phase === 'discard') {
          state.selectedTileId = null;
          sendPlayerIntent('discard', { tileId: tile.id });
        }
      });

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
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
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
      if (dropTarget.closest('#discard-bottom-right')) {
        sendPlayerIntent('discard', { tileId });
        return;
      }
      const meldChip = dropTarget.closest('.table-meld-chip.can-process');
      if (meldChip) {
        meldChip.click();
        return;
      }
      if (dropTarget.closest('#finish-dropzone')) {
        attemptFinishWithTile(tileId);
      }
    });
  }

  // --- TABLE & TOOLBAR INTERACTIONS ---
  function bindTableEvents() {
    dom['deck-pile'].addEventListener('click', () => {
      if (state.view && state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'draw') {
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

    dom['discard-bottom-left'].addEventListener('click', () => {
      if (state.view && state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'draw') {
        sendPlayerIntent('draw_discard');
      }
    });

    const myDiscardZone = dom['discard-bottom-right'];
    myDiscardZone.addEventListener('dragover', (e) => {
      if (state.dragSource && state.dragSource.kind === 'rack') {
        e.preventDefault();
        myDiscardZone.classList.add('drag-over');
      }
    });
    myDiscardZone.addEventListener('dragleave', () => myDiscardZone.classList.remove('drag-over'));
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

    const finishZone = dom['finish-dropzone'];
    finishZone.addEventListener('dragover', (e) => {
      if (state.dragSource && state.dragSource.kind === 'rack') {
        e.preventDefault();
        finishZone.classList.add('drag-over');
      }
    });
    finishZone.addEventListener('dragleave', () => finishZone.classList.remove('drag-over'));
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
        showTableToast('Bitirmek için son taşını buraya sürükle veya önce ıstakadan seç.');
      }
    });

    dom['btn-sort-runs'].addEventListener('click', () => {
      if (!state.view) return;
      state.rackSlots = state.view.gameType === '101'
        ? E101.autoArrange101Runs(state.view.myHand, state.view.okey, state.rackCols * 2)
        : E.autoArrangeRackRuns(state.view.myHand, state.view.okey);
      AudioFX.playRackSlide();
      renderRack(state.view);
    });

    dom['btn-sort-pairs'].addEventListener('click', () => {
      if (!state.view) return;
      state.rackSlots = state.view.gameType === '101'
        ? E101.autoArrange101Pairs(state.view.myHand, state.view.okey, state.rackCols * 2)
        : E.autoArrangeRackPairs(state.view.myHand, state.view.okey);
      AudioFX.playRackSlide();
      renderRack(state.view);
    });

    dom['btn-flip-okey'].addEventListener('click', () => {
      state.hideRealOkey = !state.hideRealOkey;
      dom['btn-flip-okey'].textContent = state.hideRealOkey ? 'Okey Göster' : 'Okey Gizle';
      if (state.view) renderRack(state.view);
    });

    dom['btn-gosterge'].addEventListener('click', () => sendPlayerIntent('claim_gosterge'));
    dom['btn-cifte-declare'].addEventListener('click', () => sendPlayerIntent('declare_cifte'));

    // 101 Toolbar Actions
    dom['btn-101-open-series'].addEventListener('click', () => {
      const rackSlotIds = state.rackSlots.map(t => (t ? t.id : null));
      sendPlayerIntent('open_101_series', { rackSlotIds });
    });

    dom['btn-101-open-pairs'].addEventListener('click', () => {
      sendPlayerIntent('open_101_pairs');
    });

    dom['btn-101-lay-more'].addEventListener('click', () => {
      sendPlayerIntent('lay_101_more');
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

    dom['btn-close-treats'].addEventListener('click', () => dom['treat-panel'].classList.add('hidden'));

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

    dom['btn-close-chat'].addEventListener('click', () => dom['chat-panel'].classList.add('hidden'));

    document.querySelectorAll('.quick-phrases button').forEach(btn => {
      btn.addEventListener('click', () => submitChatText(btn.dataset.msg));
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
    sendPlayerIntent('finish', { tileId, rackSlotIds });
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
      state.net.broadcastFromHost({ type: 'CHAT_BROADCAST', seatIndex, sender, text });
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
    if (seatIndex === state.view.mySeatIndex) return dom['my-seat-info'];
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
    if (seatEl) attachActiveBubbleIfAny(seatEl, seatIndex);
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

  // --- INTERACTIVE KAHVEHANE TREATS (THROW + CLICK TO DRINK/EAT & DEPLETE) ---
  function openTreatPanelFor(target) {
    state.treatTarget = target;
    dom['chat-panel'].classList.add('hidden');
    renderTreatPanel();
    dom['treat-panel'].classList.remove('hidden');
  }

  function getResolvedTreatTargets() {
    if (!state.view) return [];
    const allIndices = state.view.players.map(p => p.seatIndex);
    if (state.treatTarget === 'self') return [state.view.mySeatIndex];
    if (state.treatTarget === 'all') return allIndices;
    if (allIndices.includes(state.treatTarget)) return [state.treatTarget];
    state.treatTarget = 'self';
    return [state.view.mySeatIndex];
  }

  function renderTreatPanel() {
    if (!state.view) return;
    const myIdx = state.view.mySeatIndex;
    const opponents = state.view.players.filter(p => p.seatIndex !== myIdx);
    const targetsContainer = dom['treat-targets'];
    targetsContainer.innerHTML = '';

    // 1. "Kendime" button (so you can order yourself tea/tost/simit anytime!)
    const selfBtn = document.createElement('button');
    selfBtn.type = 'button';
    selfBtn.className = 'treat-target-pill' + (state.treatTarget === 'self' ? ' active' : '');
    selfBtn.textContent = 'Kendime';
    selfBtn.addEventListener('click', () => {
      state.treatTarget = 'self';
      renderTreatPanel();
    });
    targetsContainer.appendChild(selfBtn);

    // 2. "Tüm Masaya" button (everyone including yourself!)
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'treat-target-pill' + (state.treatTarget === 'all' ? ' active' : '');
    allBtn.textContent = 'Tüm Masaya';
    allBtn.addEventListener('click', () => {
      state.treatTarget = 'all';
      renderTreatPanel();
    });
    targetsContainer.appendChild(allBtn);

    // 3. Specific opponent buttons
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
      const unitWord = item.kind === 'drink' ? `${item.portions} yudum` : `${item.portions} lokma`;
      btn.innerHTML = `
        <span class="treat-emoji">${item.emoji}</span>
        <div class="treat-meta">
          <strong>${escapeHtml(item.name)}</strong>
          <small>🪙 ${totalCost} · ${unitWord}</small>
        </div>
      `;
      btn.addEventListener('click', () => triggerSendTreat(item.id));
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

    const validTargets = targets.filter(idx => idx >= 0 && idx < state.seats.length);
    if (validTargets.length === 0) return;

    const entries = validTargets.map(toSeat => ({
      toSeat: toSeat,
      uid: 'tr_' + Date.now() + '_' + toSeat + '_' + Math.floor(Math.random() * 9999)
    }));

    const event = {
      fromSeat,
      fromName,
      treatId: item.id,
      entries: entries
    };

    playTreatEvent(event);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'TREAT_BROADCAST', event });
    }

    const botRecipients = validTargets.filter(
      idx => idx !== fromSeat && state.seats[idx] && state.seats[idx].type === 'bot'
    );
    if (botRecipients.length > 0) {
      const responderIdx = botRecipients[Math.floor(Math.random() * botRecipients.length)];
      const reply = BOT_TREAT_REPLIES[Math.floor(Math.random() * BOT_TREAT_REPLIES.length)];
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

    const entries = ev.entries || [];
    const targetSeats = entries.map(e => e.toSeat);
    let whoLabel = '';
    if (targetSeats.length === 1 && targetSeats[0] === ev.fromSeat) {
      whoLabel = 'kendine';
    } else if (targetSeats.length >= state.view.numPlayers) {
      whoLabel = 'tüm masaya';
    } else {
      whoLabel = targetSeats
        .map(idx => (state.view.players[idx] ? state.view.players[idx].name : ''))
        .filter(Boolean)
        .join(', ') + ' oyuncusuna';
    }

    const msgLine = `${item.emoji} ${ev.fromName}, ${whoLabel} ${item.verb}! (İçmek/yemek için ikrama tıkla)`;
    showTableToast(`${item.emoji} ${ev.fromName}, ${whoLabel} ${item.verb}!`, 3200);
    appendChatMessage(null, '', msgLine, true);

    const fromEl = findSeatElement(ev.fromSeat);
    const fromRect = fromEl
      ? fromEl.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: 40, width: 40, height: 40 };

    const startX = fromRect.left + fromRect.width / 2 - 18;
    const startY = fromRect.top + fromRect.height / 2 - 18;

    entries.forEach((ent, i) => {
      const toSeat = ent.toSeat;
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
          flyer.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(1.25) rotate(12deg)`;
        });
      }, i * 80);

      setTimeout(() => {
        flyer.remove();
        addTreatToSeatTray(toSeat, item, ent.uid);
      }, 720 + i * 80);
    });
  }

  function addTreatToSeatTray(seatIndex, item, uid) {
    if (!state.seatTreats[seatIndex]) state.seatTreats[seatIndex] = [];
    state.seatTreats[seatIndex].push({
      uid: uid,
      treatId: item.id,
      emoji: item.emoji,
      name: item.name,
      kind: item.kind,
      sipText: item.sipText,
      remaining: item.portions,
      total: item.portions
    });
    if (state.seatTreats[seatIndex].length > 4) {
      state.seatTreats[seatIndex].shift();
    }
    refreshSingleSeatTray(seatIndex);
  }

  function requestConsumeMyTreat(uid) {
    if (!state.view) return;
    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'TREAT_CONSUME', uid });
    } else {
      handleHostTreatConsume(state.mySeatIndex, uid);
    }
  }

  function handleHostTreatConsume(seatIndex, uid) {
    applyLocalTreatConsume(seatIndex, uid);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({
        type: 'TREAT_CONSUME_BROADCAST',
        seatIndex,
        uid
      });
    }
  }

  function applyLocalTreatConsume(seatIndex, uid) {
    const list = state.seatTreats[seatIndex];
    if (!list) return;
    const item = list.find(x => x.uid === uid);
    if (!item) return;

    item.remaining = Math.max(0, item.remaining - 1);

    // Sound & floating pop visual!
    if (seatIndex === (state.view && state.view.mySeatIndex)) {
      if (item.kind === 'drink') AudioFX.playSipSound();
      else AudioFX.playBiteSound();
    }

    const seatEl = findSeatElement(seatIndex);
    if (seatEl) {
      const rect = seatEl.getBoundingClientRect();
      const pop = document.createElement('div');
      pop.className = 'consume-pop';
      pop.textContent = item.remaining === 0
        ? `Afiyet olsun! 😋`
        : `${item.sipText} (${item.remaining}/${item.total})`;
      pop.style.left = (rect.left + rect.width / 2) + 'px';
      pop.style.top = Math.max(24, rect.top - 6) + 'px';
      document.body.appendChild(pop);
      setTimeout(() => pop.remove(), 880);
    }

    if (item.remaining <= 0) {
      state.seatTreats[seatIndex] = list.filter(x => x.uid !== uid);
    }
    refreshSingleSeatTray(seatIndex);
  }

  function tickBotTreatConsumption() {
    if (state.mode === 'guest' || !state.authRound) return;
    for (const s of state.seats) {
      if (s.type !== 'bot') continue;
      const list = state.seatTreats[s.seatIndex];
      if (list && list.length > 0) {
        handleHostTreatConsume(s.seatIndex, list[0].uid);
      }
    }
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
    const list = state.seatTreats[seatIndex] || [];
    const isMine = state.view && seatIndex === state.view.mySeatIndex;

    for (const t of list) {
      const pct = Math.round((t.remaining / t.total) * 100);
      const wrap = document.createElement('div');
      wrap.className = 'interactive-treat-item' + (isMine ? ' mine-clickable' : '');
      const actionVerb = t.kind === 'drink' ? 'yudum al' : 'ısırık al';
      wrap.title = isMine
        ? `${t.name} (${t.remaining}/${t.total}) — Tıkla ve ${actionVerb}!`
        : `${t.name} (${t.remaining}/${t.total})`;

      wrap.innerHTML = `
        <span class="t-icon">${t.emoji}</span>
        <div class="treat-level-bar">
          <div class="treat-level-fill" style="width:${pct}%"></div>
        </div>
      `;

      if (isMine) {
        wrap.addEventListener('click', (e) => {
          e.stopPropagation();
          requestConsumeMyTreat(t.uid);
        });
      }

      trayEl.appendChild(wrap);
    }
  }

  // --- DISCARD PARTICLE BURST EFFECT ---
  function spawnDiscardBurst(seatIndex, effectId) {
    if (!state.view || !effectId || effectId === 'none') return;
    const eff = getEffectMeta(effectId);
    if (!eff || eff.id === 'none') return;

    // Locate target discard zone on screen for `seatIndex`
    const N = state.view.numPlayers;
    const myIdx = state.view.mySeatIndex;
    const rel = (seatIndex - myIdx + N) % N;

    let zoneEl = dom['discard-bottom-right'];
    if (N === 2) {
      zoneEl = rel === 0 ? dom['discard-bottom-right'] : dom['discard-bottom-left'];
    } else if (N === 3) {
      zoneEl = rel === 0 ? dom['discard-bottom-right'] : rel === 1 ? dom['discard-top-right'] : dom['discard-bottom-left'];
    } else {
      zoneEl = rel === 0
        ? dom['discard-bottom-right']
        : rel === 1
          ? dom['discard-top-right']
          : rel === 2
            ? dom['discard-top-left']
            : dom['discard-bottom-left'];
    }

    if (!zoneEl) return;
    const rect = zoneEl.getBoundingClientRect();
    const burst = document.createElement('div');
    burst.className = 'discard-fx-burst';
    burst.textContent = eff.symbol + ' ' + eff.symbol;
    burst.style.left = (rect.left + rect.width / 2) + 'px';
    burst.style.top = (rect.top + rect.height / 2) + 'px';
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 680);
  }

  // --- RESULT MODAL ---
  function renderResultModalIfEnded(v) {
    if (v.winnerIndex === null && !v.isDraw) {
      dom['modal-result'].classList.add('hidden');
      return;
    }

    const is101 = v.gameType === '101';
    const preview = dom['winning-hand-preview'];
    preview.innerHTML = '';

    if (v.isDraw) {
      dom['result-title'].textContent = is101 ? 'Taşlar Tükendi — El Hesaplandı!' : 'El Berabere Bitti!';
      dom['result-subtitle'].textContent = is101
        ? 'Ortada taş bitti: Açmayanlara +202, açanlara kalan taşları kadar ceza yazıldı.'
        : 'Ortadaki taşlar tükendi, kimseye ceza puanı yazılmadı.';
      preview.classList.add('hidden');
    } else {
      const winner = v.players[v.winnerIndex];
      const wr = v.winResult;

      let winDesc = '';
      if (is101) {
        if (wr.winType === 'pairs' && wr.discardedOkey) winDesc = '101 Çifte + Okey Atarak Bitiş! (-202 Sildi)';
        else if (wr.winType === 'pairs') winDesc = '101 Çifte Bitiş! (-202 Sildi)';
        else if (wr.discardedOkey) winDesc = '101 Okey Atarak Bitiş! (-202 Sildi)';
        else winDesc = '101 Normal Bitiş (-101 Sildi)';
      } else {
        if (wr.winType === 'pairs' && wr.discardedOkey) winDesc = 'Çifte + Okey Atarak Bitiş! (-8)';
        else if (wr.winType === 'pairs') winDesc = 'Çifte Bitiş! (-4)';
        else if (wr.discardedOkey) winDesc = 'Okey Atarak Bitiş! (-4)';
        else winDesc = 'Normal Per/Seri Bitiş (-2)';
      }

      dom['result-title'].textContent = v.matchOver
        ? '🏆 Maç Tamamlandı!'
        : '🎉 ' + winner.name + ' Eli Kazandı!';
      const myRewardNote = v.winnerIndex === v.mySeatIndex
        ? ` · +${(wr.penaltyPoints || 2) * 75} 🪙 Coin Kazandın!`
        : '';
      dom['result-subtitle'].textContent = winDesc + myRewardNote;

      if (wr.melds && wr.melds.length > 0) {
        preview.classList.remove('hidden');
        for (const meld of wr.melds) {
          const grp = document.createElement('div');
          grp.className = 'meld-group';
          for (const t of meld) {
            grp.appendChild(createTileElement(t, v.okey, { staticTile: false, forceShowOkey: true }));
          }
          preview.appendChild(grp);
        }
      } else {
        preview.classList.add('hidden');
      }
    }

    const tbody = dom['score-table-body'];
    tbody.innerHTML = '';
    // In 101 Okey, LOWEST penalty score ranks #1! In Classic Okey, HIGHEST remaining score ranks #1!
    const sorted = v.players.slice().sort((a, b) => (is101 ? a.score - b.score : b.score - a.score));

    sorted.forEach((p, rankIdx) => {
      const tr = document.createElement('tr');
      const delta = v.scoreDeltas ? v.scoreDeltas[p.seatIndex] : 0;
      let deltaStr = '0';
      if (is101) {
        if (delta < 0) deltaStr = `<span class="delta-win">${delta} ★</span>`;
        else if (delta > 0) deltaStr = `<span class="delta-neg">+${delta}</span>`;
      } else {
        if (p.seatIndex === v.winnerIndex) deltaStr = '<span class="delta-win">Kazandı ★</span>';
        else if (delta < 0) deltaStr = `<span class="delta-neg">${delta}</span>`;
      }

      const crown = v.matchOver && rankIdx === 0 ? '👑 ' : '';
      tr.innerHTML = `
        <td><strong>${crown}${escapeHtml(p.name)}</strong></td>
        <td>${deltaStr}</td>
        <td><strong>${p.score} ${is101 ? 'Ceza' : 'Puan'}</strong></td>
      `;
      tbody.appendChild(tr);
    });

    dom['btn-next-round'].textContent = v.matchOver ? 'Yeni Maç Başlat' : 'Sonraki Ele Geç';
    dom['modal-result'].classList.remove('hidden');
  }

  // --- CUSTOMIZATION SHOP (5 CATEGORIES, 48 ITEMS) ---
  function getAvatarMeta(avatarId) {
    return SHOP_CATALOG.avatars.find(a => a.id === avatarId) || SHOP_CATALOG.avatars[0];
  }

  function getEffectMeta(effectId) {
    return SHOP_CATALOG.effects.find(e => e.id === effectId) || SHOP_CATALOG.effects[0];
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

    const avId = state.equipped.avatars || 'letter';
    const efId = state.equipped.effects || 'none';
    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'UPDATE_COSMETICS', avatarId: avId, effectId: efId });
    } else if (state.seats && state.seats[state.mySeatIndex]) {
      state.seats[state.mySeatIndex].avatarId = avId;
      state.seats[state.mySeatIndex].effectId = efId;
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
      if (e.target === dom['modal-customize']) dom['modal-customize'].classList.add('hidden');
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
    if (category === 'effects') {
      return `<div style="font-size:32px">${escapeHtml(item.symbol)}</div>`;
    }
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

      card.querySelector('button').addEventListener('click', () => {
        if (isEquipped) return;
        if (owned) {
          state.equipped[cat] = item.id;
          saveShopState();
          AudioFX.playRackSlide();
          applyEquippedThemes();
          renderShopItems();
          return;
        }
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
