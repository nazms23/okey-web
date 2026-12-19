/**
 * Klasik & 101 Okey Complete Web Application Controller (v3)
 * Features:
 * - 2, 3, 4 Players + Eşli (2v2 Teams) for both Classic Okey & 101 Okey
 * - Katlamalı & İşlek Cezalı (+101) 101 Rules, Optional Turn Timer, Coin Pot Stakes
 * - Serverless WebRTC P2P Multiplayer + Smart Bots
 * - Dynamic SVG Consumable Drinks & Foods (draining tea glasses & bite-marked simit/tost!)
 * - Smooth Flying Tile Draw & Discard Animations with 7 Unlockable Throw Cosmetics
 * - Table Sound Reactions (Knock, Tile Rattle, Tea Spoon, Applause, Laugh, Sigh)
 * - Audio Mixer, Kahvehane Room Ambience & 3-Station Procedural Radio
 * - XP/Levels, Selectable Titles under Player Names, Quests, Achievements, Lucky Wheel & Profile Backup
 */
(function (global) {
  'use strict';

  const E = global.OkeyEngine;
  const E101 = global.Okey101Engine;
  const Bot = global.OkeyBot;
  const AudioFX = global.OkeyAudio;
  const Vis = global.OkeyVisuals;
  const Prog = global.OkeyProgression;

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

  const REACTIONS_META = {
    knock: { icon: '👊', text: 'Masaya vurdu: GÜM!' },
    rattle: { icon: '🎲', text: 'Taşları şakırdattı!' },
    spoon: { icon: '🥄', text: 'Çayını karıştırdı: Çın çın!' },
    clap: { icon: '👏', text: 'Alkışladı: Helal olsun!' },
    laugh: { icon: '😂', text: 'Kahkaha attı!' },
    sigh: { icon: '😮', text: 'Eyvah çekti!' }
  };

  const BOT_TREAT_REPLIES = [
    'Eyvallah usta, kesene bereket! 🙌',
    'Tam zamanında geldi, sağ olasın! 😋',
    'Kesen dert görmesin, afiyetle! ☕',
    'Ooo kralsın, eline sağlık! 🔥'
  ];

  // --- 50 COSMETICS ACROSS 5 SHOP CATEGORIES (INCLUDING TILE FLIGHT / THROW ANIMATIONS) ---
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
      { id: 'tea', name: 'Çay Tiryakisi', desc: 'Masanın demli çay müdavimi.', cost: 0, icon: '☕', frame: '' },
      { id: 'nazar', name: 'Nazar Boncuğu', desc: 'Turkuaz neon çerçeveli nazarlık.', cost: 120, icon: '🧿', frame: 'avatar-frame-neon' },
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
    throws: [
      { id: 'standard', name: 'Klasik Kayış', desc: 'Doğal ve akıcı taş atma hareketi.', cost: 0, symbol: '🀄' },
      { id: 'spin', name: '360° Falsolu Atış', desc: 'Taş havada dönerek masaya falsolu iner (Online görünür).', cost: 200, symbol: '🌀' },
      { id: 'slam', name: 'Usta Vuruşu (Sert)', desc: 'Taş yükselip masaya şok dalgasıyla sertçe vurur!', cost: 320, symbol: '💥' },
      { id: 'gold_trail', name: 'Altın Kuyruklu Yıldız', desc: 'Uçuş boyunca altın yıldız izi bırakır.', cost: 450, symbol: '✨' },
      { id: 'fireball', name: 'Alev Topu Fırlatışı', desc: 'Taş alevler içinde süzülüp kor halkasıyla çarpar!', cost: 600, symbol: '🔥' },
      { id: 'ice_glide', name: 'Buzul Kayması', desc: 'Buz kristalleri saçarak masaya süzülür.', cost: 600, symbol: '❄️' },
      { id: 'lightning_warp', name: 'Şimşek Işınlaması', desc: 'Yıldırım hızında elektrik iziyle masaya çakar!', cost: 850, symbol: '⚡' }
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
    const defaults = { tables: 'classic', racks: 'walnut', tiles: 'classic', avatars: 'letter', throws: 'standard' };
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
    mode: 'offline',
    nickname: localStorage.getItem('okey_nickname') || 'Oyuncu',
    coins: loadInitialCoins(),
    profile: Prog.loadProfile(),
    ownedItems: new Set(loadOwnedItems()),
    equipped: loadEquippedItems(),
    activeShopCategory: 'tables',
    lastFreeCoinAt: 0,
    lastReactionAt: 0,
    wheelAngle: 0,
    wheelSpinning: false,

    activeQuickChatCat: 'muhabbet',
    quickDeckOpen: true,
    lastQuickChatAt: 0,

    radioSyncEnabled: true,
    radioCollapsed: false,
    appliedTableRadioRev: -1,
    tableRadio: {
      rev: 0,
      stationId: 'off',
      shortName: 'Kapalı',
      fullName: 'Kapalı',
      freq: 87.5,
      url: '',
      tunedBy: ''
    },

    treatTarget: 'self',
    seatTreats: {},
    seatBubbles: {},
    rewardedRoundKey: null,
    rewardedMatchKey: null,
    paidPotMatchKey: null,
    lastAnimatedActionSeq: 0,
    calc101CacheKey: null,
    calc101Series: null,
    calc101Pairs: null,
    timerIdleCleaned: false,
    lastDisplayedTimerSec: -1,

    settings: {
      quickGameType: 'classic',
      quickPlayers: 4,
      quickPaired: false,
      quickScore: 20,
      quickRounds: 3,
      quick101Variant: 'normal',
      quickTimer: 0,
      quickPot: 0,
      quickDifficulty: 'hard',

      hostGameType: 'classic',
      hostPlayers: 4,
      hostPaired: false,
      hostScore: 20,
      hostRounds: 3,
      host101Variant: 'normal',
      hostTimer: 35,
      hostPot: 0
    },

    net: new global.OkeyNetwork(),

    // Active Match Rules
    gameType: 'classic',
    capacity: 4,
    isPaired: false,
    startScore: 20,
    totalRounds101: 3,
    katlamali101: false,
    islekCeza101: false,
    turnSeconds: 0,
    potStake: 0,
    totalPot: 0,
    botDifficulty: 'hard',
    seats: [],
    mySeatIndex: 0,
    matchOver: false,
    matchId: 1,

    // Authoritative Round & Action Sequence
    authRound: null,
    actionSeq: 0,
    lastAction: null,
    turnDeadline: null,

    view: null,

    rackCols: 15,
    rackSlots: new Array(30).fill(null),
    rackRoundKey: null,
    selectedTileId: null,
    lastDrawnTileId: null,
    lastPlacedSlotIndex: null,
    lastDiscardedSlotRect: null,
    usedDirectDragDraw: false,
    pendingDrawTargetSlot: null,
    hideRealOkey: false,
    dragSource: null,

    botTimer: null,
    botSipInterval: null,
    turnTimerInterval: null,
    lastTickSec: -1,
    toastTimer: null
  };

  const dom = {};

  function cacheDom() {
    const ids = [
      'screen-home', 'screen-lobby', 'screen-game',
      'room-badge', 'room-code-text', 'btn-copy-code', 'btn-copy-link',
      'coin-wallet', 'coin-balance-text', 'btn-free-coins',
      'btn-wheel', 'wheel-ready-dot', 'btn-profile', 'quest-ready-dot',
      'btn-customize', 'btn-rules', 'btn-settings', 'btn-leave',
      'input-nickname', 'btn-quick-title', 'home-title-preview',
      'input-room-code', 'home-status',
      'btn-how-101-quick', 'btn-how-101-host',
      'box-quick-score', 'box-quick-rounds', 'box-quick-101rules',
      'box-host-score', 'box-host-rounds', 'box-host-101rules',
      'btn-start-quick', 'btn-create-room', 'btn-join-room',
      'lobby-subtitle', 'lobby-room-code', 'lobby-seats', 'lobby-host-controls', 'lobby-guest-msg',
      'btn-fill-bots', 'btn-launch-online',
      'felt-table',
      'table-radio-widget', 'btn-radio-power', 'radio-power-led', 'btn-radio-drawer', 'radio-listeners-count',
      'btn-radio-collapse', 'radio-dial-glass', 'radio-dial-needle', 'radio-station-title', 'radio-freq-badge',
      'radio-now-playing-box', 'radio-now-playing-text',
      'radio-tuned-by', 'radio-controls-body', 'btn-radio-prev', 'btn-radio-next', 'btn-radio-mute',
      'table-radio-vol', 'btn-radio-open-list', 'table-radio-popover', 'btn-close-radio-popover',
      'chk-radio-table-sync', 'table-radio-listeners-list', 'table-radio-presets',
      'table-radio-search-input', 'btn-table-radio-search', 'table-radio-search-results',
      'board-101-melds', 'seat-top', 'seat-left', 'seat-right',
      'discard-top-left', 'discard-top-right', 'discard-bottom-left', 'discard-bottom-right',
      'gosterge-slot', 'deck-pile', 'deck-count', 'finish-stack-wrap', 'finish-dropzone',
      'round-label', 'okey-indicator-text', 'turn-status-text',
      'turn-timer-pill', 'pot-info-pill', 'my-turn-banner', 'table-toast', 'treat-fx-layer',
      'my-seat-info', 'my-name-label', 'my-team-pill', 'my-title-label', 'my-score-label', 'my-radio-pill',
      'my-cifte-badge', 'my-treats-tray',
      'rack-actions-frame', 'badge-101-calc', 'btn-sort-runs', 'btn-sort-pairs', 'btn-flip-okey',
      'btn-gosterge', 'btn-cifte-declare',
      'btn-101-open-series', 'btn-101-open-pairs', 'btn-101-lay-more',
      'btn-discard-selected', 'btn-finish-selected',
      'wooden-rack', 'rack-row-0', 'rack-row-1',
      'btn-toggle-reactions', 'reaction-panel', 'btn-close-reactions',
      'btn-toggle-treats', 'treat-panel', 'btn-close-treats', 'treat-targets', 'treat-items-grid',
      'btn-toggle-chat', 'chat-unread', 'chat-panel', 'btn-toggle-quick-deck', 'btn-close-chat',
      'quick-chat-deck', 'quick-chat-tabs', 'quick-phrases-grid',
      'chat-messages', 'chat-form', 'chat-input',
      'modal-result', 'result-title', 'result-subtitle', 'winning-hand-preview',
      'score-table-body', 'btn-next-round', 'btn-back-lobby',
      'modal-customize', 'shop-coin-text', 'btn-close-customize', 'shop-tabs', 'shop-items-grid',
      'modal-wheel', 'wheel-status-text', 'btn-close-wheel', 'lucky-wheel-disc', 'wheel-result-banner', 'btn-spin-wheel',
      'modal-profile', 'btn-close-profile', 'prof-level-num', 'prof-name-text', 'select-player-title',
      'prof-xp-fill', 'prof-xp-label', 'profile-tabs',
      'prof-panel-quests', 'prof-panel-ach', 'prof-panel-stats', 'prof-panel-backup',
      'btn-export-file', 'btn-copy-backup', 'input-import-file', 'textarea-backup-code', 'btn-import-code', 'backup-status-msg',
      'modal-settings', 'btn-close-settings', 'slider-vol-master', 'slider-vol-sfx',
      'btn-toggle-ambience', 'slider-vol-ambience',
      'radio-live-status', 'radio-station-group', 'slider-vol-radio',
      'input-radio-search', 'btn-radio-search', 'radio-search-results',
      'btn-open-backup-shortcut',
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
    updateHomeTitlePreview();
    applyEquippedThemes();
    renderCoinBalance();
    refreshTopbarNotificationDots();
    buildLuckyWheelSVG();

    bindMenuEvents();
    bindShopEvents();
    bindWheelEvents();
    bindProfileAndBackupEvents();
    bindSettingsEvents();
    bindTableEvents();
    bindQuickChatDeckEvents();
    bindTableRadioEvents();
    bindNetworkEvents();
    ensureRackSlotCapacity(15);

    state.botSipInterval = setInterval(tickBotTreatConsumption, 4200);
    state.turnTimerInterval = setInterval(tickTurnTimer, 100);

    const params = new URLSearchParams(window.location.search);
    const invitedRoom = params.get('room');
    if (invitedRoom) {
      switchMenuTab('join');
      dom['input-room-code'].value = invitedRoom.trim().toUpperCase();
    }
  }

  function updateHomeTitlePreview() {
    if (dom['home-title-preview']) {
      dom['home-title-preview'].textContent = state.profile.selectedTitle || 'Yok';
    }
  }

  function refreshTopbarNotificationDots() {
    const canFreeSpin = state.profile.freeSpins > 0 || (Date.now() - (state.profile.lastWheelSpinAt || 0) >= 180000);
    if (dom['wheel-ready-dot']) dom['wheel-ready-dot'].classList.toggle('hidden', !canFreeSpin);

    const quests = Prog.getQuestStates(state.profile);
    const anyQuestReady = quests.some(q => q.ready);
    if (dom['quest-ready-dot']) dom['quest-ready-dot'].classList.toggle('hidden', !anyQuestReady);
  }

  function awardXp(amount) {
    const beforeLvl = Prog.getLevelInfo(state.profile.xp).level;
    state.profile.xp = (state.profile.xp || 0) + amount;
    const afterLvl = Prog.getLevelInfo(state.profile.xp).level;
    Prog.saveProfile(state.profile);
    if (afterLvl > beforeLvl) {
      const bonus = afterLvl * 150;
      addCoins(bonus);
      showTableToast(`🎉 Seviye Atladın! Seviye ${afterLvl} (+${bonus} 🪙 Ödül)`, 4000);
    }
    checkAndToastAchievements();
    refreshTopbarNotificationDots();
  }

  function checkAndToastAchievements() {
    const newly = Prog.checkNewAchievements(state.profile);
    for (const ach of newly) {
      addCoins(ach.reward);
      showTableToast(`🏅 Başarım Açıldı: ${ach.name} (+${ach.reward} 🪙 & '${ach.title}' Unvanı!)`, 4400);
    }
    refreshTopbarNotificationDots();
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
    if (showCode) dom['room-code-text'].textContent = state.net.roomCode;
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
    state.toastTimer = setTimeout(() => el.classList.add('hidden'), durationMs || 3200);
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
      if (!setting) return;
      group.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('button').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const val = btn.dataset.val;

          if (setting === 'quick-gametype') {
            state.settings.quickGameType = val;
            dom['box-quick-score'].classList.toggle('hidden', val === '101');
            dom['box-quick-rounds'].classList.toggle('hidden', val !== '101');
            dom['box-quick-101rules'].classList.toggle('hidden', val !== '101');
          } else if (setting === 'quick-players') {
            state.settings.quickPlayers = val === '4p' ? 4 : Number(val);
            state.settings.quickPaired = val === '4p';
          } else if (setting === 'quick-score') state.settings.quickScore = Number(val);
          else if (setting === 'quick-rounds') state.settings.quickRounds = Number(val);
          else if (setting === 'quick-101variant') state.settings.quick101Variant = val;
          else if (setting === 'quick-timer') state.settings.quickTimer = Number(val);
          else if (setting === 'quick-pot') state.settings.quickPot = Number(val);
          else if (setting === 'quick-difficulty') state.settings.quickDifficulty = val;

          else if (setting === 'host-gametype') {
            state.settings.hostGameType = val;
            dom['box-host-score'].classList.toggle('hidden', val === '101');
            dom['box-host-rounds'].classList.toggle('hidden', val !== '101');
            dom['box-host-101rules'].classList.toggle('hidden', val !== '101');
          } else if (setting === 'host-players') {
            state.settings.hostPlayers = val === '4p' ? 4 : Number(val);
            state.settings.hostPaired = val === '4p';
          } else if (setting === 'host-score') state.settings.hostScore = Number(val);
          else if (setting === 'host-rounds') state.settings.hostRounds = Number(val);
          else if (setting === 'host-101variant') state.settings.host101Variant = val;
          else if (setting === 'host-timer') state.settings.hostTimer = Number(val);
          else if (setting === 'host-pot') state.settings.hostPot = Number(val);
        });
      });
    });

    dom['btn-quick-title'].addEventListener('click', () => openProfileModal('ach'));
    dom['btn-how-101-quick'].addEventListener('click', () => openRulesTab('101'));
    dom['btn-how-101-host'].addEventListener('click', () => openRulesTab('101'));
    dom['rules-tabs'].querySelectorAll('.rules-tab').forEach(btn => {
      btn.addEventListener('click', () => openRulesTab(btn.dataset.rtab));
    });

    // Quick Bot Game
    dom['btn-start-quick'].addEventListener('click', () => {
      const stake = state.settings.quickPot;
      if (stake > 0 && state.coins < stake) {
        showHomeStatus(`Potlu masaya girmek için ${stake} 🪙 Coin gerekiyor (Çarkı çevir veya + ile coin al).`, true);
        return;
      }
      const name = getCleanNickname();
      state.mode = 'offline';
      state.net.destroy();
      state.gameType = state.settings.quickGameType;
      state.capacity = state.settings.quickPlayers;
      state.isPaired = state.settings.quickPaired && state.capacity === 4;
      state.startScore = state.settings.quickScore;
      state.totalRounds101 = state.settings.quickRounds;
      const v101 = state.settings.quick101Variant;
      state.katlamali101 = v101 === 'katlamali' || v101 === 'both';
      state.islekCeza101 = v101 === 'cezali' || v101 === 'both';
      state.turnSeconds = state.settings.quickTimer;
      state.potStake = stake;
      state.botDifficulty = state.settings.quickDifficulty;
      state.mySeatIndex = 0;
      state.seats = [];

      const initScore = state.gameType === '101' ? 0 : state.startScore;
      const botTitles = ['Masa Ustası', 'Seri Avcısı', 'Çay Tiryakisi', 'Eski Toprak'];
      for (let i = 0; i < state.capacity; i++) {
        if (i === 0) {
          state.seats.push({
            seatIndex: 0,
            name: name,
            type: 'human',
            peerId: 'local',
            score: initScore,
            avatarId: state.equipped.avatars || 'letter',
            throwAnimId: state.equipped.throws || 'standard',
            title: state.profile.selectedTitle || ''
          });
        } else {
          state.seats.push({
            seatIndex: i,
            name: Bot.BOT_NAMES[(i - 1) % Bot.BOT_NAMES.length] + ' (Bot)',
            type: 'bot',
            peerId: null,
            score: initScore,
            avatarId: 'letter',
            throwAnimId: 'standard',
            title: botTitles[(i - 1) % botTitles.length]
          });
        }
      }
      startAuthoritativeMatch(true);
    });

    // Host Online P2P Room
    dom['btn-create-room'].addEventListener('click', async () => {
      const stake = state.settings.hostPot;
      if (stake > 0 && state.coins < stake) {
        showHomeStatus(`Bu potlu odayı kurmak için en az ${stake} 🪙 Coin gerekli.`, true);
        return;
      }
      const name = getCleanNickname();
      dom['btn-create-room'].disabled = true;
      showHomeStatus('WebRTC P2P odası oluşturuluyor...');
      try {
        await state.net.createRoom();
        state.mode = 'host';
        state.gameType = state.settings.hostGameType;
        state.capacity = state.settings.hostPlayers;
        state.isPaired = state.settings.hostPaired && state.capacity === 4;
        state.startScore = state.settings.hostScore;
        state.totalRounds101 = state.settings.hostRounds;
        const v101 = state.settings.host101Variant;
        state.katlamali101 = v101 === 'katlamali' || v101 === 'both';
        state.islekCeza101 = v101 === 'cezali' || v101 === 'both';
        state.turnSeconds = state.settings.hostTimer;
        state.potStake = stake;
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
              throwAnimId: state.equipped.throws || 'standard',
              title: state.profile.selectedTitle || ''
            });
          } else {
            state.seats.push({
              seatIndex: i,
              name: 'Boş Koltuk',
              type: 'empty',
              peerId: null,
              score: initScore,
              avatarId: 'letter',
              throwAnimId: 'standard',
              title: ''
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
        const welcome = await state.net.joinRoom(code, name, state.equipped.avatars || 'letter', {
          throwAnimId: state.equipped.throws || 'standard',
          title: state.profile.selectedTitle || ''
        });
        state.mode = 'guest';
        state.mySeatIndex = welcome.seatIndex;
        applyLobbyPayload(welcome.lobby);
        reportMyListeningRadio();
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
    dom['btn-close-rules'].addEventListener('click', () => dom['modal-rules'].classList.add('hidden'));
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
    state.isPaired = !!lobby.isPaired;
    state.startScore = lobby.startScore;
    state.totalRounds101 = lobby.totalRounds101 || 3;
    state.katlamali101 = !!lobby.katlamali101;
    state.islekCeza101 = !!lobby.islekCeza101;
    state.turnSeconds = lobby.turnSeconds || 0;
    state.potStake = lobby.potStake || 0;
    if (lobby.tableRadio && typeof lobby.tableRadio === 'object') {
      state.tableRadio = lobby.tableRadio;
    }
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
          throwAnimId: 'standard',
          title: 'Masa Ustası'
        };
      }
    }
  }

  function leaveToMainMenu() {
    clearTimeout(state.botTimer);
    for (const k of Object.keys(state.seatBubbles)) {
      const bub = state.seatBubbles[k];
      if (bub && bub.timer) clearTimeout(bub.timer);
    }
    state.net.destroy();
    state.mode = 'offline';
    state.authRound = null;
    state.turnDeadline = null;
    state.view = null;
    state.paidPotMatchKey = null;
    state.calc101CacheKey = null;
    state.calc101Series = null;
    state.calc101Pairs = null;
    state.rackSlots.fill(null);
    state.rackRoundKey = null;
    state.seatTreats = {};
    state.seatBubbles = {};
    dom['modal-result'].classList.add('hidden');
    dom['chat-panel'].classList.add('hidden');
    dom['treat-panel'].classList.add('hidden');
    dom['reaction-panel'].classList.add('hidden');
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
    if (delta > 0) {
      state.profile.stats.totalCoinsEarned = (state.profile.stats.totalCoinsEarned || 0) + Math.floor(delta);
      Prog.saveProfile(state.profile);
    }
    state.coins = Math.max(0, Math.floor(state.coins + delta));
    localStorage.setItem('okey_coins', String(state.coins));
    renderCoinBalance();
  }

  function renderLobby() {
    dom['lobby-room-code'].textContent = state.net.roomCode || '------';
    const parts = [
      state.gameType === '101' ? `101 Okey (${state.totalRounds101} El)` : `Klasik Okey (${state.startScore}p)`,
      state.isPaired ? '4 Eşli (2v2)' : `${state.capacity} Kişilik`
    ];
    if (state.gameType === '101' && state.katlamali101) parts.push('Katlamalı');
    if (state.gameType === '101' && state.islekCeza101) parts.push('İşlek Cezalı');
    if (state.turnSeconds > 0) parts.push(`⏱ ${state.turnSeconds}sn`);
    if (state.potStake > 0) parts.push(`💰 Giriş: ${state.potStake} 🪙`);
    dom['lobby-subtitle'].textContent = parts.join(' · ');

    const isHost = state.mode === 'host';
    dom['lobby-host-controls'].classList.toggle('hidden', !isHost);
    dom['lobby-guest-msg'].classList.toggle('hidden', isHost);

    const container = dom['lobby-seats'];
    container.innerHTML = '';
    const initScore = state.gameType === '101' ? 0 : state.startScore;

    state.seats.forEach((seat, idx) => {
      const card = document.createElement('div');
      card.className = 'lobby-seat-card' + (seat.type === 'empty' ? ' empty' : '');

      const teamInfo = state.isPaired ? (idx % 2 === 0 ? ' · 🟢 A Takımı' : ' · 🟠 B Takımı') : '';
      const roleLabel = idx === 0
        ? 'Masa Sahibi'
        : seat.type === 'human'
          ? 'Online Oyuncu'
          : seat.type === 'bot'
            ? 'Yapay Zeka Bot'
            : 'Oyuncu Bekleniyor...';

      const meta = document.createElement('div');
      meta.className = 'seat-meta';
      meta.innerHTML = `<strong>${escapeHtml(seat.name)}</strong><small>Koltuk ${idx + 1}${teamInfo} · ${roleLabel}</small>`;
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
              throwAnimId: 'standard',
              title: 'Masa Ustası'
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
              throwAnimId: 'standard',
              title: ''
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
          throwAnimId: getThrowMeta(data.throwAnimId).id,
          title: String(data.title || '').slice(0, 24)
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
        const cleanText = String(data.text || '').trim().slice(0, 120);
        if (cleanText) broadcastChatMessage(seat.seatIndex, seat.name, cleanText);
      } else if (data.type === 'TABLE_REACTION') {
        handleHostTableReaction(seat.seatIndex, seat.name, data.rxId);
      } else if (data.type === 'TREAT_SEND') {
        handleHostTreatSend(seat.seatIndex, seat.name, data.treatId, data.targets);
      } else if (data.type === 'TREAT_CONSUME') {
        handleHostTreatConsume(seat.seatIndex, data.uid);
      } else if (data.type === 'CHANGE_TABLE_RADIO') {
        handleHostTableRadioChange(seat.seatIndex, seat.name, data.radio);
      } else if (data.type === 'UPDATE_RADIO_STATUS') {
        seat.radioInfo = sanitizeIncomingRadioInfo(data.radioInfo);
        if (state.authRound) syncAllViews();
        else broadcastLobbyState();
      } else if (data.type === 'UPDATE_COSMETICS') {
        if (data.avatarId) seat.avatarId = getAvatarMeta(data.avatarId).id;
        if (data.throwAnimId) seat.throwAnimId = getThrowMeta(data.throwAnimId).id;
        if (typeof data.title === 'string') seat.title = data.title.slice(0, 24);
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
          throwAnimId: 'standard',
          title: ''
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
        if (!data.view || typeof data.view !== 'object') return;
        const wasLobby = !dom['screen-game'].classList.contains('active');
        if (data.view.potStake > 0 && data.view.roundNumber === 1 && data.view.matchKey && state.paidPotMatchKey !== data.view.matchKey) {
          // Deduct guest pot entry once per match (including rematches!)
          state.paidPotMatchKey = data.view.matchKey;
          addCoins(-Math.min(state.coins, data.view.potStake));
        }
        applyGameView(data.view);
        if (wasLobby) showScreen('screen-game');
      } else if (data.type === 'ACTION_ERROR') {
        AudioFX.playError();
        showTableToast(data.reason || 'Geçersiz hamle!');
      } else if (data.type === 'TABLE_TOAST') {
        showTableToast(data.message);
      } else if (data.type === 'CHAT_BROADCAST') {
        appendChatMessage(data.seatIndex, data.sender, data.text);
      } else if (data.type === 'REACTION_BROADCAST') {
        playLocalTableReaction(data.seatIndex, data.sender, data.rxId);
      } else if (data.type === 'TREAT_BROADCAST') {
        playTreatEvent(data.event);
      } else if (data.type === 'TREAT_CONSUME_BROADCAST') {
        applyLocalTreatConsume(data.seatIndex, data.uid);
      } else if (data.type === 'TABLE_RADIO_BROADCAST') {
        if (data.tableRadio && typeof data.tableRadio === 'object') {
          applyIncomingTableRadio(data.tableRadio, false);
        }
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
      isPaired: state.isPaired,
      startScore: state.startScore,
      totalRounds101: state.totalRounds101,
      katlamali101: state.katlamali101,
      islekCeza101: state.islekCeza101,
      turnSeconds: state.turnSeconds,
      potStake: state.potStake,
      tableRadio: state.tableRadio,
      seats: state.seats.map(s => ({
        seatIndex: s.seatIndex,
        name: s.name,
        type: s.type,
        score: s.score,
        avatarId: s.avatarId || 'letter',
        throwAnimId: s.throwAnimId || 'standard',
        title: s.title || '',
        radioInfo: s.radioInfo || null
      }))
    };
  }

  function broadcastLobbyState() {
    if (state.mode !== 'host') return;
    state.net.broadcastFromHost({ type: 'LOBBY_UPDATE', lobby: getLobbyPayload() });
  }

  function broadcastToast(message) {
    showTableToast(message);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'TABLE_TOAST', message });
    }
  }

  // --- AUTHORITATIVE GAME FLOW ---
  function resetTurnDeadline() {
    if (state.turnSeconds > 0 && state.authRound && state.authRound.winnerIndex === null && !state.authRound.isDraw) {
      state.turnDeadline = Date.now() + state.turnSeconds * 1000;
    } else {
      state.turnDeadline = null;
    }
  }

  function startAuthoritativeMatch(resetScores) {
    state.matchOver = false;
    state.matchId++;
    state.lastAction = null;
    const initScore = state.gameType === '101' ? 0 : state.startScore;
    if (resetScores) {
      for (const s of state.seats) s.score = initScore;
      syncInitialTableRadioOnHost();
      const curMatchKey = 'm' + state.matchId;
      if (state.potStake > 0) {
        if (state.paidPotMatchKey !== curMatchKey) {
          state.paidPotMatchKey = curMatchKey;
          addCoins(-Math.min(state.coins, state.potStake));
        }
        state.totalPot = state.potStake * state.seats.length;
      } else {
        state.totalPot = 0;
      }
    }

    const randomDealer = Math.floor(Math.random() * state.seats.length);
    state.authRound = state.gameType === '101'
      ? E101.dealNew101Round(state.seats, randomDealer, 1, state.totalRounds101, {
          katlamali101: state.katlamali101,
          islekCeza101: state.islekCeza101,
          isPaired: state.isPaired
        })
      : E.dealNewRound(state.seats, randomDealer, 1);

    resetTurnDeadline();
    showScreen('screen-game');
    syncAllViews();
    scheduleBotIfNeeded();
  }

  function startNextAuthoritativeRound() {
    if (!state.authRound) return;
    state.lastAction = null;
    const nextDealer = (state.authRound.dealerIndex + 1) % state.seats.length;
    const nextRoundNum = state.authRound.roundNumber + 1;
    state.authRound = state.gameType === '101'
      ? E101.dealNew101Round(state.seats, nextDealer, nextRoundNum, state.totalRounds101, {
          katlamali101: state.katlamali101,
          islekCeza101: state.islekCeza101,
          isPaired: state.isPaired
        })
      : E.dealNewRound(state.seats, nextDealer, nextRoundNum);

    resetTurnDeadline();
    syncAllViews();
    scheduleBotIfNeeded();
  }

  function recordFlightAction(type, seatIndex, tile, fromSeat) {
    state.actionSeq++;
    state.lastAction = {
      seq: state.actionSeq,
      type: type, // 'draw_deck' | 'draw_discard' | 'discard'
      seatIndex: seatIndex,
      fromSeat: typeof fromSeat === 'number' ? fromSeat : null,
      tile: type === 'draw_deck' ? null : tile, // keep deck draw hidden!
      throwAnimId: (state.seats[seatIndex] && state.seats[seatIndex].throwAnimId) || 'standard'
    };
  }

  function buildPlayerView(viewerSeatIndex) {
    const r = state.authRound;
    const is101 = r.gameType === '101';

    return {
      matchKey: 'm' + state.matchId,
      gameType: is101 ? '101' : 'classic',
      isPaired: state.isPaired,
      potStake: state.potStake,
      totalPot: state.totalPot,
      tableRadio: state.tableRadio,
      turnSeconds: state.turnSeconds,
      turnRemainingMs: state.turnDeadline ? Math.max(0, state.turnDeadline - Date.now()) : null,
      roundKey: 'm' + state.matchId + '_' + (is101 ? '101_' : 'cls_') + 'r' + r.roundNumber + '_d' + r.dealerIndex,
      roundNumber: r.roundNumber,
      totalRounds: r.totalRounds || null,
      katlamali101: !!r.katlamali101,
      islekCeza101: !!r.islekCeza101,
      minSeriesOpen: r.minSeriesOpen || 101,
      minPairsOpen: r.minPairsOpen || 5,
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
        throwAnimId: s.throwAnimId || 'standard',
        title: s.title || '',
        radioInfo: s.radioInfo || null,
        tileCount: r.hands[idx].length,
        declaredCifte: r.declaredCifte[idx],
        openedMode: is101 ? r.openedModes[idx] : null
      })),
      discards: r.discards.map(pile => pile.slice()),
      lastAction: state.lastAction,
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
        return { type: 'GAME_VIEW', view: buildPlayerView(seat.seatIndex) };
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
      } else if (state.isPaired) {
        const myTeam = seatIndex % 2;
        for (let i = 0; i < numPlayers; i++) {
          if (i % 2 !== myTeam) state.seats[i].score -= 1;
        }
        broadcastToast('🎯 ' + state.seats[seatIndex].name + ' Gösterge gösterdi! (Rakip takım -1 puan)');
      } else {
        for (let i = 0; i < numPlayers; i++) {
          if (i !== seatIndex) state.seats[i].score -= 1;
        }
        broadcastToast('🎯 ' + state.seats[seatIndex].name + ' Gösterge gösterdi! (Rakipler -1 puan)');
      }
      syncAllViews();
      return;
    }

    // 2. Declare Çifte (Classic)
    if (action === 'declare_cifte' && !is101) {
      if (r.turnIndex !== seatIndex || !r.firstTurnFlags[seatIndex] || r.declaredCifte[seatIndex]) return;
      r.declaredCifte[seatIndex] = true;
      broadcastToast('🔥 ' + state.seats[seatIndex].name + ' ÇİFTE gidiyor! (x2)');
      syncAllViews();
      return;
    }

    if (r.turnIndex !== seatIndex) {
      sendActionError(seatIndex, 'Şu an sıra sende değil.');
      return;
    }

    // 3. Draw from Deck
    if (action === 'draw_deck') {
      if (r.phase !== 'draw' || (!is101 && hand.length !== 14)) {
        sendActionError(seatIndex, 'Şu an taş çekemezsin, taş atmalısın.');
        return;
      }
      if (r.deck.length === 0) {
        concludeDrawRound();
        return;
      }
      const drawn = r.deck.shift();
      hand.push(drawn);
      r.phase = 'discard';
      recordFlightAction('draw_deck', seatIndex, null, null);
      syncAllViews();
      return;
    }

    // 4. Draw from Left Discard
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
      const taken = prevPile.pop();
      hand.push(taken);
      r.phase = 'discard';
      recordFlightAction('draw_discard', seatIndex, taken, prevIdx);
      syncAllViews();
      return;
    }

    // --- 101 ACTIONS ---
    if (is101 && action === 'open_101_series') {
      if (r.phase !== 'discard' || r.openedModes[seatIndex] !== null) {
        sendActionError(seatIndex, 'Elini zaten açtın veya sıra taş çekmede.');
        return;
      }
      const reqPts = r.minSeriesOpen || 101;
      let chosenMelds = null;
      let totalPts = 0;

      if (payload && Array.isArray(payload.rackSlotIds)) {
        const byId = new Map(hand.map(t => [t.id, t]));
        const explicitSlots = payload.rackSlotIds.map(id => (id ? byId.get(id) || null : null));
        const exp = E101.extractExplicitRack101Groups(explicitSlots, hand, r.okey);
        if (exp.meldPoints >= reqPts) {
          chosenMelds = exp.melds;
          totalPts = exp.meldPoints;
        }
      }

      if (!chosenMelds) {
        const solved = E101.findBest101SeriesMelds(hand, r.okey, true);
        if (solved.totalPoints >= reqPts) {
          chosenMelds = solved.melds;
          totalPts = solved.totalPoints;
        } else {
          sendActionError(seatIndex, `Seri açmak için en az ${reqPts} puan gerekiyor (Şu an: ${solved.totalPoints}p).`);
          return;
        }
      }

      removeMeldsFromHandOntoTable(r, seatIndex, chosenMelds, 'series', totalPts);
      if (r.katlamali101) {
        r.minSeriesOpen = Math.max(r.minSeriesOpen, totalPts + 1);
        broadcastToast(`🔥 ${state.seats[seatIndex].name} ${totalPts}p ile açtı! Yeni Katlamalı Baraj: ${r.minSeriesOpen}p`);
      } else {
        broadcastToast(`🔥 ${state.seats[seatIndex].name} ${totalPts} puanla SERİ AÇTI!`);
      }
      syncAllViews();
      return;
    }

    if (is101 && action === 'open_101_pairs') {
      if (r.phase !== 'discard' || r.openedModes[seatIndex] !== null) {
        sendActionError(seatIndex, 'Elini zaten açtın.');
        return;
      }
      const reqPairs = r.minPairsOpen || 5;
      const solved = E101.findBest101Pairs(hand, r.okey, true);
      if (solved.pairs.length < reqPairs) {
        sendActionError(seatIndex, `Çift açmak için en az ${reqPairs} çift gerekiyor (Şu an: ${solved.pairs.length}).`);
        return;
      }
      const pairMelds = solved.pairs.map(p => ({ kind: 'pair', points: 0, tiles: p }));
      removeMeldsFromHandOntoTable(r, seatIndex, pairMelds, 'pairs', 0);
      if (r.katlamali101) {
        r.minPairsOpen = Math.max(r.minPairsOpen, pairMelds.length + 1);
      }
      broadcastToast(`🔥 ${state.seats[seatIndex].name} ${pairMelds.length} çift ile ÇİFTE AÇTI! (x2)`);
      syncAllViews();
      return;
    }

    if (is101 && action === 'lay_101_more') {
      if (r.phase !== 'discard' || !r.openedModes[seatIndex]) {
        sendActionError(seatIndex, 'Önce elini açmalısın.');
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

    // 5. Discard Tile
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
      recordFlightAction('discard', seatIndex, discarded, seatIndex);

      if (is101 && hand.length === 0) {
        conclude101Win(seatIndex, discarded);
        return;
      }

      // Check 101 İşlek Taş Penalty (+101)
      if (is101 && r.islekCeza101 && E101.isTileIslekOnTable(discarded, r.tableMelds, r.okey)) {
        state.seats[seatIndex].score += 101;
        r.extraPenalties[seatIndex] = (r.extraPenalties[seatIndex] || 0) + 101;
        broadcastToast(`⚠️ ${state.seats[seatIndex].name} işlek taş attı! (+101 Ceza)`);
      }

      if (r.deck.length === 0) {
        concludeDrawRound();
        return;
      }

      r.turnIndex = (seatIndex + 1) % numPlayers;
      r.phase = 'draw';
      resetTurnDeadline();
      syncAllViews();
      scheduleBotIfNeeded();
      return;
    }

    // 6. Finish Hand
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
        const discardTile = hand[tileIdx];
        const others = hand.filter((_, idx) => idx !== tileIdx);
        const reqPts = r.minSeriesOpen || 101;

        if (others.length === 0 && r.openedModes[seatIndex]) {
          hand.splice(tileIdx, 1);
          r.discards[seatIndex].push(discardTile);
          recordFlightAction('discard', seatIndex, discardTile, seatIndex);
          conclude101Win(seatIndex, discardTile);
          return;
        }

        if (!r.openedModes[seatIndex]) {
          const stdMelds = E.solveStandardMelds(others, r.okey);
          if (stdMelds) {
            const checked = stdMelds.map(m => E101.analyze101Meld(m, r.okey));
            const sumPts = checked.reduce((s, c) => s + (c.valid ? c.points : 0), 0);
            if (checked.every(c => c.valid) && sumPts >= reqPts) {
              const formatted = checked.map(c => ({ kind: c.kind, points: c.points, tiles: c.orderedTiles }));
              removeMeldsFromHandOntoTable(r, seatIndex, formatted, 'series', sumPts);
              const dIdx = hand.findIndex(t => t.id === discardTile.id);
              if (dIdx !== -1) hand.splice(dIdx, 1);
              r.discards[seatIndex].push(discardTile);
              recordFlightAction('discard', seatIndex, discardTile, seatIndex);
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
              recordFlightAction('discard', seatIndex, discardTile, seatIndex);
              conclude101Win(seatIndex, discardTile);
              return;
            }
          }
        } else if (r.openedModes[seatIndex] === 'pairs' && others.length % 2 === 0) {
          const pRes = E101.findBest101Pairs(others, r.okey, false);
          if (pRes.pairs.length * 2 === others.length) {
            const formatted = pRes.pairs.map(p => ({ kind: 'pair', points: 0, tiles: p }));
            removeMeldsFromHandOntoTable(r, seatIndex, formatted, 'pairs', 0);
            const dIdx = hand.findIndex(t => t.id === discardTile.id);
            if (dIdx !== -1) hand.splice(dIdx, 1);
            r.discards[seatIndex].push(discardTile);
            recordFlightAction('discard', seatIndex, discardTile, seatIndex);
            conclude101Win(seatIndex, discardTile);
            return;
          }
        }

        sendActionError(seatIndex, '101 Okey\'de bitmek için önce diğer taşlarını masaya açıp son 1 taşını atmalısın.');
        return;
      }

      // CLASSIC FINISH
      if (hand.length !== 15) {
        sendActionError(seatIndex, 'Eli bitirmek için elinde 15 taş olmalı.');
        return;
      }
      const discardTile = hand[tileIdx];
      const remaining14 = hand.filter((_, idx) => idx !== tileIdx);

      let explicitSlots = null;
      if (payload && Array.isArray(payload.rackSlotIds) && payload.rackSlotIds.length >= 30) {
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
      r.discards[seatIndex].push(discardTile);
      recordFlightAction('discard', seatIndex, discardTile, seatIndex);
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
      const winTeam = seatIndex % 2;
      const loseTeamDeclaredCifte = state.isPaired
        ? r.declaredCifte.some((val, idx) => (idx % 2 !== winTeam) && val)
        : false;

      for (let i = 0; i < numPlayers; i++) {
        if (state.isPaired) {
          if (i % 2 === winTeam) continue;
        } else if (i === seatIndex) {
          continue;
        }
        const mult = state.isPaired
          ? (loseTeamDeclaredCifte ? 2 : 1)
          : (r.declaredCifte[i] ? 2 : 1);
        const loss = check.penaltyPoints * mult;
        deltas[i] = -loss;
        state.seats[i].score -= loss;
        if (state.seats[i].score <= 0) someoneZero = true;
      }

      r.scoreDeltas = deltas;
      state.matchOver = someoneZero;
      state.turnDeadline = null;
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
    if (!r.openedModes[seatIndex]) r.openedModes[seatIndex] = modeName;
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

    const sRes = E101.findBest101SeriesMelds(r.hands[seatIndex], r.okey, true);
    if (sRes.melds.length > 0) {
      removeMeldsFromHandOntoTable(r, seatIndex, sRes.melds, 'series', sRes.totalPoints);
      changed = true;
    }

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
            if (res.reclaimedOkey) hand.push(res.reclaimedOkey);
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
    state.turnDeadline = null;
    syncAllViews();
  }

  function concludeDrawRound() {
    const r = state.authRound;
    r.isDraw = true;
    if (r.gameType === '101') {
      const deltas = E101.compute101RoundPenalties(r);
      for (let i = 0; i < state.seats.length; i++) state.seats[i].score += deltas[i];
      r.scoreDeltas = deltas;
      state.matchOver = r.roundNumber >= r.totalRounds;
    } else {
      r.scoreDeltas = new Array(state.seats.length).fill(0);
    }
    state.turnDeadline = null;
    syncAllViews();
  }

  // --- TURN COUNTDOWN TIMER (PILL + PERIMETER RING AROUND RACK ACTIONS + ACTIVE SEAT BAR) ---
  function tickTurnTimer() {
    const v = state.view;
    const frame = dom['rack-actions-frame'];
    const seatEls = [dom['seat-top'], dom['seat-left'], dom['seat-right']];

    if (!v || !v.turnSeconds || v.winnerIndex !== null || v.isDraw) {
      if (!state.timerIdleCleaned) {
        state.timerIdleCleaned = true;
        state.lastDisplayedTimerSec = -1;
        if (dom['turn-timer-pill']) dom['turn-timer-pill'].classList.add('hidden');
        if (frame) frame.classList.remove('timer-ring-on');
        for (let i = 0; i < seatEls.length; i++) {
          const el = seatEls[i];
          const tr = el ? el.querySelector('.seat-timer-track') : null;
          if (tr) tr.remove();
        }
      }
      return;
    }

    state.timerIdleCleaned = false;

    let remMs = 0;
    if (state.mode !== 'guest' && state.turnDeadline) {
      remMs = Math.max(0, state.turnDeadline - Date.now());
      if (remMs <= 0 && state.authRound && state.authRound.winnerIndex === null && !state.authRound.isDraw) {
        autoPlayExpiredTurn(state.authRound.turnIndex);
        return;
      }
    } else if (state.mode === 'guest' && state.guestLocalDeadline) {
      remMs = Math.max(0, state.guestLocalDeadline - Date.now());
    }

    const totalMs = Math.max(1000, v.turnSeconds * 1000);
    const pct = Math.max(0, Math.min(100, (remMs / totalMs) * 100));
    const sec = Math.ceil(remMs / 1000);

    let ringColor = '#2dd4bf';
    let glowColor = 'rgba(45, 212, 191, 0.38)';
    if (pct <= 25 || sec <= 6) {
      ringColor = '#ef4444';
      glowColor = 'rgba(239, 68, 68, 0.55)';
    } else if (pct <= 52) {
      ringColor = '#f59e0b';
      glowColor = 'rgba(245, 158, 11, 0.45)';
    }

    dom['turn-timer-pill'].classList.remove('hidden');
    if (sec !== state.lastDisplayedTimerSec) {
      state.lastDisplayedTimerSec = sec;
      dom['turn-timer-pill'].textContent = `⏱ ${sec}s`;
      dom['turn-timer-pill'].classList.toggle('urgent', sec <= 6);
    }

    const isMyTurn = v.turnIndex === v.mySeatIndex;
    if (frame) {
      frame.classList.toggle('timer-ring-on', isMyTurn);
      if (isMyTurn) {
        frame.style.setProperty('--timer-pct', pct.toFixed(1));
        frame.style.setProperty('--timer-ring-color', ringColor);
        frame.style.setProperty('--timer-glow-color', glowColor);
      }
    }

    // Update opponent seat bottom timer bar using cached seat elements
    for (let i = 0; i < seatEls.length; i++) {
      const seatEl = seatEls[i];
      if (!seatEl) continue;
      const sIdx = Number(seatEl.dataset.seatIndex);
      let track = seatEl.querySelector('.seat-timer-track');
      if (!isMyTurn && sIdx === v.turnIndex && !seatEl.classList.contains('hidden')) {
        if (!track) {
          track = document.createElement('div');
          track.className = 'seat-timer-track';
          track.innerHTML = '<div class="seat-timer-fill"></div>';
          seatEl.appendChild(track);
        }
        const fill = track.firstElementChild;
        fill.style.width = pct.toFixed(1) + '%';
        fill.style.background = ringColor;
      } else if (track) {
        track.remove();
      }
    }

    if (isMyTurn && sec <= 4 && sec > 0 && sec !== state.lastTickSec) {
      state.lastTickSec = sec;
      AudioFX.playTimerTick();
    }
  }

  function autoPlayExpiredTurn(seatIdx) {
    const r = state.authRound;
    if (!r) return;
    if (r.phase === 'draw') {
      handleAuthoritativeAction(seatIdx, 'draw_deck');
    }
    if (r.phase === 'discard' && r.turnIndex === seatIdx && r.hands[seatIdx].length > 0) {
      const hand = r.hands[seatIdx];
      const safeTile = r.gameType === '101'
        ? E101.choose101BotDiscard(hand, r, seatIdx)
        : Bot.chooseDiscardTile(hand, r, seatIdx, 'normal').tile;
      broadcastToast(`⏱ ${state.seats[seatIdx].name} süresi doldu, otomatik taş atıldı.`);
      handleAuthoritativeAction(seatIdx, 'discard', { tileId: safeTile.id });
    }
  }

  // --- BOT SCHEDULER ---
  function scheduleBotIfNeeded() {
    clearTimeout(state.botTimer);
    if (state.mode === 'guest') return;
    const r = state.authRound;
    if (!r || r.winnerIndex !== null || r.isDraw) return;

    const activeSeat = state.seats[r.turnIndex];
    if (!activeSeat || activeSeat.type !== 'bot') return;

    state.botTimer = setTimeout(() => executeBotStep(r.turnIndex), 700);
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
      state.botTimer = setTimeout(() => executeBotStep(botIdx), 700);
      return;
    }

    if (r.phase === 'discard') {
      if (is101) {
        const reqPts = r.minSeriesOpen || 101;
        const reqPairs = r.minPairsOpen || 5;
        if (!r.openedModes[botIdx]) {
          const sOpen = E101.findBest101SeriesMelds(r.hands[botIdx], r.okey, true);
          if (sOpen.totalPoints >= reqPts) {
            handleAuthoritativeAction(botIdx, 'open_101_series');
          } else {
            const pOpen = E101.findBest101Pairs(r.hands[botIdx], r.okey, true);
            if (pOpen.pairs.length >= reqPairs) {
              handleAuthoritativeAction(botIdx, 'open_101_pairs');
            }
          }
        }
        if (r.openedModes[botIdx] && r.hands[botIdx].length > 1) {
          autoLayAndProcess101ForSeat(r, botIdx);
        }
        const curHand = r.hands[botIdx];
        const discardTile = E101.choose101BotDiscard(curHand, r, botIdx);
        handleAuthoritativeAction(botIdx, 'discard', { tileId: discardTile.id });
        return;
      }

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
      state.net.sendToHost({ type: 'PLAYER_ACTION', action, payload: payload || {} });
    } else {
      handleAuthoritativeAction(state.mySeatIndex, action, payload || {});
    }
  }

  // --- APPLY VIEW, STATS TRACKING & TILE FLIGHT ANIMATIONS ---
  function applyGameView(v) {
    const oldView = state.view;
    state.view = v;
    state.gameType = v.gameType || 'classic';
    state.isPaired = !!v.isPaired;

    if (state.mode === 'guest' && typeof v.turnRemainingMs === 'number') {
      state.guestLocalDeadline = Date.now() + v.turnRemainingMs;
    }

    if (v.tableRadio && typeof v.tableRadio === 'object' && v.tableRadio.rev !== state.appliedTableRadioRev) {
      applyIncomingTableRadio(v.tableRadio, true);
    }

    ensureRackSlotCapacity(state.gameType === '101' ? 16 : 15);

    // Audio & Progression tracking on state transitions
    if (oldView && oldView.roundKey === v.roundKey) {
      if (oldView.gostergeClaimedBy === null && v.gostergeClaimedBy === v.mySeatIndex) {
        state.profile.stats.gostergeCount++;
        addCoins(50);
        awardXp(30);
        AudioFX.playCoinDing();
      }
      if (v.gameType === '101' && oldView.openedModes && !oldView.openedModes[v.mySeatIndex] && v.openedModes[v.mySeatIndex]) {
        state.profile.stats.opens101++;
        state.profile.stats.opens101OrWins++;
        const myPts = (v.openedPoints && v.openedPoints[v.mySeatIndex]) || 0;
        if (myPts > state.profile.stats.best101Open) state.profile.stats.best101Open = myPts;
        awardXp(45);
      }
      if (oldView.turnIndex !== v.turnIndex && v.turnIndex === v.mySeatIndex) {
        AudioFX.playTurnChime();
      } else if (v.myHand.length > oldView.myHand.length) {
        AudioFX.playDraw();
      } else if (oldView.turnIndex !== v.turnIndex || v.myHand.length < oldView.myHand.length) {
        AudioFX.playDiscard();
      }
    }

    // End of round rewards & stats!
    if ((v.winnerIndex !== null || v.isDraw) && state.rewardedRoundKey !== v.roundKey) {
      state.rewardedRoundKey = v.roundKey;
      state.profile.stats.roundsPlayed++;

      const didIWinRound = v.winnerIndex !== null && (
        v.winnerIndex === v.mySeatIndex ||
        (v.isPaired && (v.winnerIndex % 2 === v.mySeatIndex % 2))
      );

      if (v.winnerIndex !== null) AudioFX.playWinFanfare();

      if (didIWinRound) {
        state.profile.winStreak = (state.profile.winStreak || 0) + 1;
        if (v.winnerIndex === v.mySeatIndex) {
          state.profile.stats.roundsWon++;
          state.profile.stats.opens101OrWins++;
          if (v.gameType === '101') state.profile.stats.wins101++;
          if (v.winResult && v.winResult.discardedOkey) state.profile.stats.okeyWins++;
          if (v.winResult && v.winResult.winType === 'pairs') state.profile.stats.pairWins++;
        }
        const pts = (v.winResult && v.winResult.penaltyPoints) || 2;
        const streakMult = Math.min(2, 1 + (state.profile.winStreak - 1) * 0.25);
        const coinEarned = Math.round(pts * 75 * streakMult);
        addCoins(coinEarned);
        awardXp(130);
      } else {
        state.profile.winStreak = 0;
        awardXp(35);
      }

      if (v.matchOver && state.rewardedMatchKey !== v.matchKey) {
        state.rewardedMatchKey = v.matchKey;
        const amIChampion = checkIfMySideWonMatch(v);
        if (amIChampion) {
          state.profile.stats.matchesWon++;
          state.profile.freeSpins = (state.profile.freeSpins || 0) + 1;
          if (v.isPaired) state.profile.stats.teamMatchesWon++;
          if (v.totalPot > 0) {
            state.profile.stats.potMatchesWon++;
            const payout = v.isPaired ? Math.floor(v.totalPot / 2) : v.totalPot;
            addCoins(payout);
            showTableToast(`🏆 Maç Şampiyonu! Kasadan +${payout} 🪙 Coin ve +1 Çark Hakkı Kazandın!`, 5000);
          } else {
            showTableToast('🏆 Maç Şampiyonu! +1 Ücretsiz Şans Çarkı Hakkı Kazandın!', 4200);
          }
          awardXp(200);
        }
      }
      Prog.saveProfile(state.profile);
      checkAndToastAchievements();
    }

    // Sync rack & render FIRST so we know the exact destination corner slot rect for drawn tiles!
    syncRackWithHand(v);
    renderTable(v);
    renderRack(v);

    if (v.lastAction && v.lastAction.seq !== state.lastAnimatedActionSeq) {
      state.lastAnimatedActionSeq = v.lastAction.seq;
      triggerViewFlightAnimation(v, v.lastAction);
    }

    renderResultModalIfEnded(v);
  }

  function checkIfMySideWonMatch(v) {
    const is101 = v.gameType === '101';
    if (v.isPaired && v.players.length === 4) {
      const teamA = v.players[0].score + v.players[2].score;
      const teamB = v.players[1].score + v.players[3].score;
      const myTeam = v.mySeatIndex % 2;
      if (is101) return myTeam === 0 ? teamA <= teamB : teamB <= teamA;
      return myTeam === 0 ? teamA >= teamB : teamB >= teamA;
    }
    const sorted = v.players.slice().sort((a, b) => (is101 ? a.score - b.score : b.score - a.score));
    return sorted[0] && sorted[0].seatIndex === v.mySeatIndex;
  }

  function getDiscardZoneElForSeat(v, seatIndex) {
    const N = v.numPlayers;
    const rel = (seatIndex - v.mySeatIndex + N) % N;
    if (N === 2) return rel === 0 ? dom['discard-bottom-right'] : dom['discard-bottom-left'];
    if (N === 3) return rel === 0 ? dom['discard-bottom-right'] : rel === 1 ? dom['discard-top-right'] : dom['discard-bottom-left'];
    return rel === 0
      ? dom['discard-bottom-right']
      : rel === 1
        ? dom['discard-top-right']
        : rel === 2
          ? dom['discard-top-left']
          : dom['discard-bottom-left'];
  }

  function getRackSlotElement(slotIdx) {
    if (typeof slotIdx !== 'number' || slotIdx < 0) return null;
    const cols = state.rackCols;
    const rowEl = slotIdx < cols ? dom['rack-row-0'] : dom['rack-row-1'];
    return (rowEl && rowEl.children[slotIdx % cols]) || null;
  }

  function triggerViewFlightAnimation(v, act) {
    if (!dom['screen-game'].classList.contains('active')) return;

    const isMe = act.seatIndex === v.mySeatIndex;

    if (isMe && (act.type === 'draw_deck' || act.type === 'draw_discard')) {
      if (state.usedDirectDragDraw) {
        state.usedDirectDragDraw = false;
        return;
      }
      // Animate the ACTUAL face-up tile element directly inside its rack slot over 165ms!
      // Zero overlay, zero blank ★ back, and 100% instant visibility of the drawn tile's number & color!
      const destSlotEl = getRackSlotElement(state.lastPlacedSlotIndex);
      const realTileEl = destSlotEl ? destSlotEl.querySelector('.okey-tile') : null;
      const srcEl = act.type === 'draw_deck'
        ? dom['deck-pile']
        : getDiscardZoneElForSeat(v, act.fromSeat);

      if (realTileEl && srcEl && typeof realTileEl.animate === 'function') {
        const srcRect = srcEl.getBoundingClientRect();
        const dstRect = destSlotEl.getBoundingClientRect();
        const dx = (srcRect.left + srcRect.width / 2) - (dstRect.left + dstRect.width / 2);
        const dy = (srcRect.top + srcRect.height / 2) - (dstRect.top + dstRect.height / 2);
        realTileEl.style.zIndex = '40';
        const anim = realTileEl.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(0.88)` },
          { transform: 'translate(0px, 0px) scale(1)' }
        ], {
          duration: 165,
          easing: 'cubic-bezier(0.18, 0.9, 0.3, 1)'
        });
        anim.onfinish = () => { realTileEl.style.zIndex = ''; };
      }
      return;
    }

    let actorRect = null;
    if (isMe) {
      actorRect = state.lastDiscardedSlotRect;
      state.lastDiscardedSlotRect = null;
      if (!actorRect) {
        const fallbackSlot = getRackSlotElement(state.rackCols * 2 - 1);
        actorRect = fallbackSlot ? fallbackSlot.getBoundingClientRect() : dom['my-seat-info'].getBoundingClientRect();
      }
    } else {
      const oppSeat = findSeatElement(act.seatIndex);
      actorRect = oppSeat ? oppSeat.getBoundingClientRect() : null;
    }

    if (!actorRect) return;

    if (act.type === 'draw_deck') {
      Vis.animateTileFlight({
        fromRect: dom['deck-pile'].getBoundingClientRect(),
        toRect: actorRect,
        faceDown: true,
        throwAnimId: 'standard'
      });
    } else if (act.type === 'draw_discard') {
      const srcZone = getDiscardZoneElForSeat(v, act.fromSeat);
      if (!srcZone) return;
      const tileHtml = act.tile ? createTileElement(act.tile, v.okey, { staticTile: true }).outerHTML : null;
      Vis.animateTileFlight({
        fromRect: srcZone.getBoundingClientRect(),
        toRect: actorRect,
        tileHtml: tileHtml,
        faceDown: !tileHtml,
        throwAnimId: 'standard'
      });
    } else if (act.type === 'discard') {
      const dstZone = getDiscardZoneElForSeat(v, act.seatIndex);
      if (!dstZone) return;
      const tileHtml = act.tile ? createTileElement(act.tile, v.okey, { staticTile: true }).outerHTML : null;
      Vis.animateTileFlight({
        fromRect: actorRect,
        toRect: dstZone.getBoundingClientRect(),
        tileHtml: tileHtml,
        faceDown: false,
        throwAnimId: act.throwAnimId || 'standard'
      });
    }
  }

  // --- RACK SYNC ---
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
          const el = getRackSlotElement(i);
          if (el) state.lastDiscardedSlotRect = el.getBoundingClientRect();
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
          state.lastPlacedSlotIndex = state.pendingDrawTargetSlot;
          state.usedDirectDragDraw = true;
          insertTileIntoRackSlot(tile, state.pendingDrawTargetSlot);
          state.pendingDrawTargetSlot = null;
          placed = true;
        }
        if (!placed) {
          // Prefer rightmost corner of Row 1 (bottom-right), then rightmost corner of Row 0 (top-right),
          // scanning from right edge inward so drawn tiles NEVER appear in the middle of the rack!
          const cols = state.rackCols;
          const preferredOrder = [];
          for (let c = cols - 1; c >= 0; c--) {
            preferredOrder.push(cols + c); // Row 1 right-to-left
            preferredOrder.push(c);        // Row 0 right-to-left
          }
          for (const candIdx of preferredOrder) {
            if (state.rackSlots[candIdx] === null) {
              state.rackSlots[candIdx] = tile;
              state.lastPlacedSlotIndex = candIdx;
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

  // --- RENDER TABLE ---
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

    // Unmistakable "SIRA SENDE!" Callout Banner & Rack Aura
    const banner = dom['my-turn-banner'];
    dom['wooden-rack'].classList.toggle('my-turn-rack', isMyTurn);
    if (isMyTurn) {
      banner.classList.remove('hidden', 'phase-draw', 'phase-discard');
      if (canDraw) {
        banner.classList.add('phase-draw');
        banner.textContent = '⚡ SIRA SENDE — ORTADAN ÇEK VEYA SOLDAN AL!';
      } else {
        banner.classList.add('phase-discard');
        banner.textContent = is101
          ? '⚡ SIRA SENDE — PER AÇ / İŞLE VEYA SAĞA TAŞ AT!'
          : '⚡ SIRA SENDE — SAĞA TAŞ AT VEYA ELİ BİTİR!';
      }
    } else {
      banner.classList.add('hidden');
    }

    // Pot pill
    dom['pot-info-pill'].classList.toggle('hidden', !(v.totalPot > 0));
    if (v.totalPot > 0) dom['pot-info-pill'].textContent = `💰 Kasa: ${v.totalPot} 🪙`;

    dom['gosterge-slot'].innerHTML = '';
    dom['gosterge-slot'].appendChild(createTileElement(v.gosterge, v.okey, { staticTile: true }));
    dom['deck-count'].textContent = v.deckCount;
    dom['deck-pile'].classList.toggle('can-draw', canDraw && v.deckCount > 0);
    dom['deck-pile'].draggable = canDraw && v.deckCount > 0;
    dom['finish-dropzone'].classList.toggle('can-finish', canDiscard);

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
    dom['my-title-label'].textContent = me.title ? '★ ' + me.title : '';
    dom['my-title-label'].classList.toggle('hidden', !me.title);

    if (v.isPaired) {
      const isTeamA = myIdx % 2 === 0;
      dom['my-team-pill'].textContent = isTeamA ? 'A Takımı' : 'B Takımı';
      dom['my-team-pill'].className = 'team-pill ' + (isTeamA ? 'team-a' : 'team-b');
    } else {
      dom['my-team-pill'].classList.add('hidden');
    }

    dom['my-score-label'].textContent = is101 ? `${me.score} Ceza` : `${me.score} Puan`;
    if (dom['my-radio-pill']) {
      const myRad = me.radioInfo && me.radioInfo.active && me.radioInfo.shortName ? me.radioInfo.shortName : '';
      const mySong = me.radioInfo && me.radioInfo.nowPlaying ? me.radioInfo.nowPlaying : '';
      dom['my-radio-pill'].textContent = myRad ? (mySong ? `📻 ${myRad} · 🎵 ${mySong}` : `📻 ${myRad}`) : '';
      dom['my-radio-pill'].title = mySong ? `${myRad} — Şu an çalan: ${mySong}` : myRad;
      dom['my-radio-pill'].classList.toggle('hidden', !myRad);
    }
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

    // Toolbar buttons
    const canClaimGosterge = isMyTurn && v.myFirstTurn && v.gostergeClaimedBy === null &&
      v.myHand.some(t => E.isGostergeMatch(t, v.gosterge));
    dom['btn-gosterge'].classList.toggle('hidden', !canClaimGosterge);
    dom['btn-gosterge'].textContent = is101 ? 'Gösterge (-10)' : 'Gösterge (+1)';

    const canDeclareCifte = !is101 && isMyTurn && v.myFirstTurn && !me.declaredCifte;
    dom['btn-cifte-declare'].classList.toggle('hidden', !canDeclareCifte);

    if (is101) {
      const myMode = v.openedModes ? v.openedModes[myIdx] : null;
      const reqPts = v.minSeriesOpen || 101;
      const reqPairs = v.minPairsOpen || 5;
      const handSig = v.okey.color + v.okey.number + ':' + v.myHand.map(t => t.id).join(',');
      if (state.calc101CacheKey !== handSig) {
        state.calc101CacheKey = handSig;
        state.calc101Series = E101.findBest101SeriesMelds(v.myHand, v.okey, true);
        state.calc101Pairs = E101.findBest101Pairs(v.myHand, v.okey, true);
      }
      const sCalc = state.calc101Series;
      const pCalc = state.calc101Pairs;

      dom['badge-101-calc'].classList.remove('hidden');
      if (!myMode) {
        const ready = sCalc.totalPoints >= reqPts || pCalc.pairs.length >= reqPairs;
        dom['badge-101-calc'].classList.toggle('ready', ready);
        dom['badge-101-calc'].textContent = `Seri: ${sCalc.totalPoints}/${reqPts} · Çift: ${pCalc.pairs.length}/${reqPairs}`;
      } else {
        dom['badge-101-calc'].classList.add('ready');
        dom['badge-101-calc'].textContent = myMode === 'pairs' ? 'Çift Açıldı ✓' : 'Seri Açıldı ✓ (Taş İşle)';
      }

      dom['btn-101-open-series'].classList.toggle('hidden', !(canDiscard && !myMode));
      dom['btn-101-open-series'].disabled = sCalc.totalPoints < reqPts;
      dom['btn-101-open-series'].textContent = `Seri Aç (${sCalc.totalPoints}p)`;

      dom['btn-101-open-pairs'].classList.toggle('hidden', !(canDiscard && !myMode));
      dom['btn-101-open-pairs'].disabled = pCalc.pairs.length < reqPairs;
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

    ['seat-top', 'seat-left', 'seat-right', 'discard-top-left', 'discard-top-right'].forEach(id => {
      dom[id].classList.add('hidden');
    });

    if (N === 2) {
      const oppIdx = (myIdx + 1) % 2;
      renderOpponentSeat(dom['seat-top'], v.players[oppIdx], v.turnIndex === oppIdx, is101, v.isPaired);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[oppIdx], 'Soldan Al', canDraw, false);
    } else if (N === 3) {
      const rightIdx = (myIdx + 1) % 3;
      const leftIdx = (myIdx + 2) % 3;
      renderOpponentSeat(dom['seat-right'], v.players[rightIdx], v.turnIndex === rightIdx, is101, v.isPaired);
      renderOpponentSeat(dom['seat-left'], v.players[leftIdx], v.turnIndex === leftIdx, is101, v.isPaired);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-top-right'], v.discards[rightIdx], v.players[rightIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[leftIdx], 'Soldan Al', canDraw, false);
    } else {
      const rightIdx = (myIdx + 1) % 4;
      const topIdx = (myIdx + 2) % 4;
      const leftIdx = (myIdx + 3) % 4;
      renderOpponentSeat(dom['seat-right'], v.players[rightIdx], v.turnIndex === rightIdx, is101, v.isPaired);
      renderOpponentSeat(dom['seat-top'], v.players[topIdx], v.turnIndex === topIdx, is101, v.isPaired);
      renderOpponentSeat(dom['seat-left'], v.players[leftIdx], v.turnIndex === leftIdx, is101, v.isPaired);
      renderDiscardZone(dom['discard-bottom-right'], v.discards[myIdx], 'Sağa Taş At', false, canDiscard);
      renderDiscardZone(dom['discard-top-right'], v.discards[rightIdx], v.players[rightIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-top-left'], v.discards[topIdx], v.players[topIdx].name + ' Attı', false, false);
      renderDiscardZone(dom['discard-bottom-left'], v.discards[leftIdx], 'Soldan Al', canDraw, false);
    }

    renderTabletopRadio();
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
      const barInfo = v.katlamali101 ? `Katlamalı Baraj: ${v.minSeriesOpen}p` : '101 puan veya 5 çift';
      board.innerHTML = `<div class="board-101-empty">Henüz masaya el açan olmadı (${barInfo})</div>`;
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

  function renderOpponentSeat(el, player, isActive, is101, isPaired) {
    el.classList.remove('hidden');
    el.classList.toggle('active-turn', isActive);
    el.dataset.seatIndex = String(player.seatIndex);
    const av = getAvatarMeta(player.avatarId);
    const badgeText = av.icon || (player.name || '?').charAt(0).toUpperCase();
    const frameCls = av.frame ? ' ' + av.frame : '';

    let teamHtml = '';
    if (isPaired) {
      const isA = player.seatIndex % 2 === 0;
      teamHtml = `<span class="team-pill ${isA ? 'team-a' : 'team-b'}">${isA ? 'A' : 'B'}</span>`;
    }

    const titleHtml = player.title
      ? `<span class="player-title-tag">★ ${escapeHtml(player.title)}</span>`
      : '';

    let tagHtml = '';
    if (is101 && player.openedMode) {
      tagHtml = player.openedMode === 'pairs'
        ? '<span class="cifte-tag">ÇİFT</span>'
        : '<span class="cifte-tag" style="background:rgba(16,185,129,0.22);border-color:#34d399;color:#a7f3d0">AÇTI</span>';
    } else if (!is101 && player.declaredCifte) {
      tagHtml = '<span class="cifte-tag">ÇİFTE</span>';
    }

    const scoreUnit = is101 ? 'Ceza' : 'Puan';
    const oppRadio = player.radioInfo && player.radioInfo.active && player.radioInfo.shortName
      ? player.radioInfo
      : null;
    const oppSongTip = oppRadio && oppRadio.nowPlaying ? ` (🎵 ${oppRadio.nowPlaying})` : '';
    const oppPillText = oppRadio
      ? (oppRadio.nowPlaying ? `📻 ${oppRadio.shortName} · ${oppRadio.nowPlaying}` : `📻 ${oppRadio.shortName}`)
      : '';
    const radioPillHtml = oppRadio
      ? `<span class="seat-radio-pill clickable-radio" title="${escapeHtml(player.name)} şu an ${escapeHtml(oppRadio.shortName)} dinliyor${escapeHtml(oppSongTip)} — Aynı radyoyu açmak için tıkla!">${escapeHtml(oppPillText)}</span>`
      : '';

    el.innerHTML = `
      <div class="seat-avatar${frameCls}">${escapeHtml(badgeText)}</div>
      <div class="seat-details">
        <div class="name-team-line">
          <strong>${escapeHtml(player.name)}</strong>
          ${teamHtml}
        </div>
        ${titleHtml}
        <small>${player.score} ${scoreUnit}</small>
        ${radioPillHtml}
      </div>
      ${tagHtml}
      <div class="seat-treats-tray"></div>
      <button type="button" class="seat-treat-btn" title="${escapeHtml(player.name)} oyuncusuna ikram gönder">☕</button>
    `;

    const rPillEl = el.querySelector('.seat-radio-pill');
    if (rPillEl && oppRadio) {
      rPillEl.addEventListener('click', (e) => {
        e.stopPropagation();
        joinPlayerRadioStation(oppRadio, player.name);
      });
    }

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
      div.innerHTML = `<span class="tile-num">★</span><span class="joker-sub" style="color:${repColor}">${okey.number}</span>`;
      div.title = 'Sahte Okey (' + E.COLOR_NAMES_TR[okey.color] + ' ' + okey.number + ' yerine geçer)';
    } else {
      div.innerHTML = `<span class="tile-num">${tile.number}</span><span class="tile-dimple"></span>`;
    }
    return div;
  }

  // --- RACK DOM ---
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

        slotEl.addEventListener('dragover', (e) => { e.preventDefault(); slotEl.classList.add('drag-over'); });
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
              if (state.view) { renderRack(state.view); renderTable(state.view); }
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
      if (ghost) { ghost.remove(); ghost = null; }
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
      if (meldChip) { meldChip.click(); return; }
      if (dropTarget.closest('#finish-dropzone')) {
        attemptFinishWithTile(tileId);
      }
    });
  }

  // --- TABLE & REACTION EVENTS ---
  function closeSidePopoversExcept(keepId) {
    ['reaction-panel', 'treat-panel', 'chat-panel', 'table-radio-popover'].forEach(id => {
      if (id !== keepId && dom[id]) dom[id].classList.add('hidden');
    });
  }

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
      if (state.selectedTileId) attemptFinishWithTile(state.selectedTileId);
      else if (state.view && state.view.turnIndex === state.view.mySeatIndex && state.view.phase === 'discard') {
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
    dom['btn-101-open-series'].addEventListener('click', () => {
      const rackSlotIds = state.rackSlots.map(t => (t ? t.id : null));
      sendPlayerIntent('open_101_series', { rackSlotIds });
    });
    dom['btn-101-open-pairs'].addEventListener('click', () => sendPlayerIntent('open_101_pairs'));
    dom['btn-101-lay-more'].addEventListener('click', () => sendPlayerIntent('lay_101_more'));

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

    // Sound Reactions Popover
    dom['btn-toggle-reactions'].addEventListener('click', () => {
      const opening = dom['reaction-panel'].classList.contains('hidden');
      closeSidePopoversExcept('reaction-panel');
      dom['reaction-panel'].classList.toggle('hidden', !opening);
    });
    dom['btn-close-reactions'].addEventListener('click', () => dom['reaction-panel'].classList.add('hidden'));

    document.querySelectorAll('.reaction-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        triggerTableReaction(btn.dataset.rx);
        dom['reaction-panel'].classList.add('hidden');
      });
    });

    // Treat Panel
    dom['btn-toggle-treats'].addEventListener('click', () => {
      const opening = dom['treat-panel'].classList.contains('hidden');
      closeSidePopoversExcept('treat-panel');
      if (opening) {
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
      closeSidePopoversExcept('chat-panel');
      if (opening) {
        dom['chat-panel'].classList.remove('hidden');
        dom['chat-unread'].classList.add('hidden');
        scrollChatToBottom();
      } else {
        dom['chat-panel'].classList.add('hidden');
      }
    });
    dom['btn-close-chat'].addEventListener('click', () => dom['chat-panel'].classList.add('hidden'));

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

  // --- TABLE SOUND REACTIONS ---
  function triggerTableReaction(rxId) {
    if (!REACTIONS_META[rxId] || !state.view) return;
    const now = Date.now();
    if (now - state.lastReactionAt < 2000) return;
    state.lastReactionAt = now;

    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'TABLE_REACTION', rxId });
    } else {
      const me = state.seats[state.mySeatIndex];
      handleHostTableReaction(state.mySeatIndex, me.name, rxId);
    }
  }

  function handleHostTableReaction(seatIndex, sender, rxId) {
    if (!REACTIONS_META[rxId]) return;
    playLocalTableReaction(seatIndex, sender, rxId);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'REACTION_BROADCAST', seatIndex, sender, rxId });
    }
  }

  function playLocalTableReaction(seatIndex, sender, rxId) {
    const meta = REACTIONS_META[rxId];
    if (!meta) return;
    AudioFX.playTableReaction(rxId);
    showSeatBubble(seatIndex, `${meta.icon} ${meta.text}`, 3200);
    if (rxId === 'knock') {
      dom['felt-table'].classList.remove('table-shake');
      void dom['felt-table'].offsetWidth;
      dom['felt-table'].classList.add('table-shake');
    }
  }

  // --- CATEGORIZED QUICK CHAT DECK & TABLETOP INTERACTIVE RADIO ---
  const QUICK_CHAT_CATEGORIES = {
    muhabbet: [
      { icon: '👋', label: 'Selamün aleyküm!', msg: 'Selamün aleyküm beyler! 👋' },
      { icon: '🍀', label: 'İyi oyunlar, bol şans!', msg: 'İyi oyunlar, bol şans! 🍀' },
      { icon: '🤝', label: 'Elinize sağlık!', msg: 'Elinize sağlık! 🤝' },
      { icon: '☕', label: 'Çaylar benden!', msg: 'Çaylar benden, afiyet olsun! ☕' },
      { icon: '🙏', label: 'Eyvallah usta!', msg: 'Eyvallah usta, sağ olasın! 🙏' },
      { icon: '🎉', label: 'Hoş geldiniz!', msg: 'Hoş geldiniz masaya! 🎉' },
      { icon: '😄', label: 'Keyifler nasıl?', msg: 'Keyifler nasıl millet? 😄' },
      { icon: '📻', label: 'Radyo çok iyi!', msg: 'Radyo çok iyi gidiyor! 📻' }
    ],
    laf: [
      { icon: '👀', label: 'Taş saklama usta!', msg: 'Taş saklama usta, görüyoz! 👀' },
      { icon: '🔥', label: 'O taşı atma yanarsın!', msg: 'O taşı atma yanarsın! 🔥' },
      { icon: '😉', label: 'Okey bende zorlama!', msg: 'Okey bende, hiç zorlamayın 😉' },
      { icon: '⚡', label: 'Seri dön çay soğudu!', msg: 'Hadi seri dönelim, çay soğudu! ⚡' },
      { icon: '😎', label: 'Ağır ol şampiyon!', msg: 'Ağır ol şampiyon, el bizde! 😎' },
      { icon: '🎲', label: 'Şansın yaver gitti!', msg: 'Şansın yaver gitti bu el! 🎲' },
      { icon: '⚠️', label: 'İşlek atma ceza yersin!', msg: 'İşlek taş atma ceza yersin! ⚠️' },
      { icon: '💥', label: 'Yan masadan duyuldu!', msg: 'Yan masadan duyuldu o taş! 💥' }
    ],
    oyun: [
      { icon: '🚨', label: 'Tek taşa kaldım!', msg: 'Tek taşa kaldım, dikkat! 🚨' },
      { icon: '💣', label: 'Çifte gidiyorum!', msg: 'Çifte gidiyorum, kemerleri bağlayın! 💣' },
      { icon: '🤝', label: 'Ortak bende iş var!', msg: 'Ortak bende iş var, paslaşalım! 🤝' },
      { icon: '🛡️', label: 'Ortak elini bozma!', msg: 'Ortak sakın bozma elini! 🛡️' },
      { icon: '📈', label: 'Barajı geçtim açıyorum!', msg: 'Barajı geçtim, açıyorum! 📈' },
      { icon: '🧩', label: 'İşlek taşlara dikkat!', msg: 'El açıldı, işlek taşlara dikkat! 🧩' },
      { icon: '⭐', label: 'Gösterge bende!', msg: 'Gösterge bende, puanı kaptım! ⭐' },
      { icon: '🧱', label: 'Bu el bitmez!', msg: 'Bu el bitmez, ortada taş kalmadı! 🧱' }
    ],
    tepki: [
      { icon: '😅', label: 'Taş gelmiyor arkadaş!', msg: 'Eyvah taş gelmiyor arkadaş! 😅' },
      { icon: '😱', label: 'Nasıl bitti o el?!', msg: 'Nasıl bitti o el öyle?! 😱' },
      { icon: '🤦', label: 'Yanlış taşı attık...', msg: 'Yanlış taşı attık iyi mi... 🤦' },
      { icon: '🎯', label: 'Son taşta yakaladım!', msg: 'Son taşta yakaladım vallahi! 🎯' },
      { icon: '👏', label: 'Helal, usta işi bitiş!', msg: 'Helal olsun, usta işi bitiş! 👏' },
      { icon: '🔥', label: 'Elim yanıyor!', msg: 'Elim yanıyor, tutabilene aşk olsun! 🔥' },
      { icon: '👑', label: 'Okeyi attı, saygı!', msg: 'Okeyi attı adam, saygı duruşu! 👑' },
      { icon: '💪', label: 'Rövanşı alırım!', msg: 'Bir dahaki el rövanşı alırım! 💪' }
    ]
  };

  function renderQuickPhrasesGrid() {
    const grid = dom['quick-phrases-grid'];
    if (!grid) return;
    grid.innerHTML = '';
    const list = QUICK_CHAT_CATEGORIES[state.activeQuickChatCat] || QUICK_CHAT_CATEGORIES.muhabbet;
    for (const item of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qphrase-chip';
      btn.title = item.msg;
      btn.innerHTML = `<span class="qphrase-icon">${item.icon}</span><span class="qphrase-text">${escapeHtml(item.label)}</span>`;
      btn.addEventListener('click', () => {
        const now = Date.now();
        if (now - state.lastQuickChatAt < 450) return;
        state.lastQuickChatAt = now;
        AudioFX.playRackSlide();
        submitChatText(item.msg);
      });
      grid.appendChild(btn);
    }
  }

  function bindQuickChatDeckEvents() {
    renderQuickPhrasesGrid();

    if (dom['btn-toggle-quick-deck']) {
      dom['btn-toggle-quick-deck'].addEventListener('click', () => {
        state.quickDeckOpen = !state.quickDeckOpen;
        dom['btn-toggle-quick-deck'].classList.toggle('active', state.quickDeckOpen);
        dom['quick-chat-deck'].classList.toggle('hidden', !state.quickDeckOpen);
        scrollChatToBottom();
      });
    }

    if (dom['quick-chat-tabs']) {
      dom['quick-chat-tabs'].querySelectorAll('.qchat-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          state.activeQuickChatCat = tab.dataset.qcat || 'muhabbet';
          dom['quick-chat-tabs'].querySelectorAll('.qchat-tab').forEach(t => {
            t.classList.toggle('active', t === tab);
          });
          renderQuickPhrasesGrid();
        });
      });
    }
  }

  // --- TABLETOP VINTAGE KAHVEHANE RADIO & SHARED MULTIPLAYER LISTENING ---
  function sanitizeIncomingRadioInfo(info) {
    if (!info || typeof info !== 'object' || !info.active) {
      return { active: false, stationId: 'off', shortName: '', nowPlaying: '', url: '' };
    }
    return {
      active: true,
      stationId: String(info.stationId || 'custom').slice(0, 24),
      shortName: String(info.shortName || 'Canlı Radyo').slice(0, 22),
      freq: Number.isFinite(info.freq) ? info.freq : 100.0,
      nowPlaying: String(info.nowPlaying || '').slice(0, 90),
      url: String(info.url || '').startsWith('https://') ? String(info.url).slice(0, 320) : ''
    };
  }

  function syncBotsWithTableRadio() {
    if (state.mode === 'guest') return;
    const tr = state.tableRadio;
    const myListening = AudioFX.getCurrentListeningInfo();
    const sharedSong = (myListening.active && myListening.stationId === tr.stationId && myListening.nowPlaying)
      ? myListening.nowPlaying
      : '';
    const botRadio = (tr && tr.stationId !== 'off' && tr.url)
      ? { active: true, stationId: tr.stationId, shortName: tr.shortName, freq: tr.freq, nowPlaying: sharedSong, url: tr.url }
      : { active: false, stationId: 'off', shortName: '', nowPlaying: '', url: '' };
    for (const s of state.seats) {
      if (s.type === 'bot') {
        s.radioInfo = botRadio;
      }
    }
  }

  function syncInitialTableRadioOnHost() {
    const myInfo = AudioFX.getCurrentListeningInfo();
    if (state.seats[state.mySeatIndex]) {
      state.seats[state.mySeatIndex].radioInfo = sanitizeIncomingRadioInfo(myInfo);
    }
    if (myInfo.active && myInfo.url) {
      state.tableRadio = {
        rev: (state.tableRadio.rev || 0) + 1,
        stationId: myInfo.stationId,
        shortName: myInfo.shortName,
        fullName: myInfo.fullName,
        freq: myInfo.freq || 91.2,
        url: myInfo.url,
        tunedBy: state.nickname
      };
    } else if (!state.tableRadio || typeof state.tableRadio.rev !== 'number') {
      state.tableRadio = {
        rev: 1,
        stationId: 'off',
        shortName: 'Kapalı',
        fullName: 'Kapalı',
        freq: 87.5,
        url: '',
        tunedBy: ''
      };
    }
    state.appliedTableRadioRev = state.tableRadio.rev;
    syncBotsWithTableRadio();
  }

  function reportMyListeningRadio() {
    const myInfo = sanitizeIncomingRadioInfo(AudioFX.getCurrentListeningInfo());
    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'UPDATE_RADIO_STATUS', radioInfo: myInfo });
      if (state.view && state.view.players[state.view.mySeatIndex]) {
        state.view.players[state.view.mySeatIndex].radioInfo = myInfo;
      }
    } else {
      if (state.seats && state.seats[state.mySeatIndex]) {
        state.seats[state.mySeatIndex].radioInfo = myInfo;
      }
      syncBotsWithTableRadio();
      if (state.authRound) syncAllViews();
      else if (state.mode === 'host') broadcastLobbyState();
    }
    renderTabletopRadio();
  }

  function handleHostTableRadioChange(seatIndex, senderName, radioPayload) {
    if (!radioPayload || typeof radioPayload !== 'object') return;
    const stId = String(radioPayload.stationId || 'off').slice(0, 24);
    let nextRadio = null;

    if (stId === 'off') {
      nextRadio = {
        rev: (state.tableRadio.rev || 0) + 1,
        stationId: 'off',
        shortName: 'Kapalı',
        fullName: 'Kapalı',
        freq: 87.5,
        url: '',
        tunedBy: senderName
      };
    } else if (stId === 'custom') {
      const cleanUrl = String(radioPayload.url || '');
      if (!cleanUrl.startsWith('https://')) return;
      const cName = String(radioPayload.shortName || radioPayload.fullName || 'Canlı Radyo').slice(0, 22);
      nextRadio = {
        rev: (state.tableRadio.rev || 0) + 1,
        stationId: 'custom',
        shortName: cName,
        fullName: cName,
        freq: 107.6,
        url: cleanUrl.slice(0, 320),
        tunedBy: senderName
      };
    } else {
      const preset = AudioFX.PRESET_RADIOS.find(r => r.id === stId);
      if (!preset) return;
      nextRadio = {
        rev: (state.tableRadio.rev || 0) + 1,
        stationId: preset.id,
        shortName: preset.shortName || preset.name,
        fullName: preset.name,
        freq: preset.freq || 95.0,
        url: preset.url,
        tunedBy: senderName
      };
    }

    state.tableRadio = nextRadio;
    syncBotsWithTableRadio();

    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'TABLE_RADIO_BROADCAST', tableRadio: nextRadio });
    }

    const msg = nextRadio.stationId === 'off'
      ? `📻 ${senderName} masa radyosunu kapattı.`
      : `📻 ${senderName} masa radyosunu değiştirdi: ${nextRadio.shortName} (${nextRadio.freq.toFixed(1)} FM)`;
    broadcastToast(msg);

    applyIncomingTableRadio(nextRadio, false);
    if (state.authRound) syncAllViews();
  }

  function applyIncomingTableRadio(tr, silentClick) {
    state.tableRadio = tr;
    state.appliedTableRadioRev = tr.rev;

    if (state.radioSyncEnabled) {
      if (!silentClick) AudioFX.playRadioSwitchClick(tr.stationId !== 'off');
      if (tr.stationId === 'off') {
        AudioFX.updateAudioSettings({ radioStation: 'off' });
      } else if (tr.stationId === 'custom' && tr.url) {
        AudioFX.updateAudioSettings({ radioMuted: false });
        AudioFX.playCustomRadioStream(tr.shortName || 'Canlı Radyo', tr.url);
      } else {
        AudioFX.updateAudioSettings({ radioStation: tr.stationId, radioMuted: false });
      }
      reportMyListeningRadio();
    } else {
      renderTabletopRadio();
    }
  }

  function requestTableOrPersonalRadioTune(targetPayload) {
    AudioFX.playRadioSwitchClick(targetPayload.stationId !== 'off');
    if (state.radioSyncEnabled && state.view) {
      if (state.mode === 'guest') {
        state.net.sendToHost({ type: 'CHANGE_TABLE_RADIO', radio: targetPayload });
      } else {
        const myName = (state.seats[state.mySeatIndex] && state.seats[state.mySeatIndex].name) || state.nickname;
        handleHostTableRadioChange(state.mySeatIndex, myName, targetPayload);
      }
      return;
    }

    // Personal-only tune (Ortak Masa Radyosu unchecked, or currently on home menu)
    if (targetPayload.stationId === 'off') {
      AudioFX.updateAudioSettings({ radioStation: 'off' });
    } else if (targetPayload.stationId === 'custom' && targetPayload.url) {
      AudioFX.updateAudioSettings({ radioMuted: false });
      AudioFX.playCustomRadioStream(targetPayload.shortName || 'Canlı Radyo', targetPayload.url);
    } else {
      AudioFX.updateAudioSettings({ radioStation: targetPayload.stationId, radioMuted: false });
    }
    reportMyListeningRadio();
  }

  function joinPlayerRadioStation(oppRadio, ownerName) {
    if (!oppRadio || !oppRadio.active) return;
    AudioFX.playRadioSwitchClick(true);
    if (oppRadio.stationId === 'custom' && oppRadio.url) {
      AudioFX.updateAudioSettings({ radioMuted: false });
      AudioFX.playCustomRadioStream(oppRadio.shortName || 'Canlı Radyo', oppRadio.url);
    } else if (oppRadio.stationId && oppRadio.stationId !== 'off') {
      AudioFX.updateAudioSettings({ radioStation: oppRadio.stationId, radioMuted: false });
    }
    showTableToast(`🎧 ${ownerName} ile aynı radyoya geçildi: ${oppRadio.shortName}`);
    reportMyListeningRadio();
  }

  function stepRadioStation(dir) {
    const activePresets = AudioFX.PRESET_RADIOS.filter(r => r.id !== 'off');
    if (activePresets.length === 0) return;
    const curId = state.radioSyncEnabled && state.tableRadio && state.tableRadio.stationId !== 'off'
      ? state.tableRadio.stationId
      : AudioFX.getAudioSettings().radioStation;
    let idx = activePresets.findIndex(r => r.id === curId);
    if (idx === -1) {
      idx = dir >= 0 ? 0 : activePresets.length - 1;
    } else {
      idx = (idx + dir + activePresets.length) % activePresets.length;
    }
    requestTableOrPersonalRadioTune({ stationId: activePresets[idx].id });
  }

  function renderTabletopRadio() {
    const widget = dom['table-radio-widget'];
    if (!widget) return;

    const s = AudioFX.getAudioSettings();
    const myListening = AudioFX.getCurrentListeningInfo();
    const displaySource = state.radioSyncEnabled && state.view && state.tableRadio
      ? state.tableRadio
      : myListening;

    const isStationOn = state.radioSyncEnabled && state.view && state.tableRadio
      ? state.tableRadio.stationId !== 'off'
      : myListening.stationId !== 'off';
    const isAudibleHere = myListening.active;

    widget.classList.toggle('is-playing', isStationOn && isAudibleHere);
    widget.classList.toggle('collapsed', !!state.radioCollapsed);

    const freq = (isStationOn && displaySource.freq) ? displaySource.freq : 87.5;
    const pct = Math.max(3, Math.min(96, ((freq - 87.5) / (108.0 - 87.5)) * 93 + 3));
    dom['radio-dial-needle'].style.left = pct.toFixed(1) + '%';

    if (!isStationOn) {
      dom['radio-station-title'].textContent = 'RADYO KAPALI';
      dom['radio-freq-badge'].textContent = 'OFF';
    } else {
      const label = displaySource.shortName || displaySource.fullName || 'Canlı Radyo';
      dom['radio-station-title'].textContent = s.radioMuted ? `🔇 ${label}` : label;
      dom['radio-freq-badge'].textContent = `${freq.toFixed(1)}`;
    }

    // Count how many players at the table are actively listening to a radio & resolve live track
    const players = (state.view && state.view.players) || [];
    let activeListeners = 0;
    let peerSharedTrack = '';
    const curStId = isStationOn ? displaySource.stationId : 'off';

    for (const p of players) {
      if (p.radioInfo && p.radioInfo.active) {
        activeListeners++;
        if (!peerSharedTrack && p.radioInfo.stationId === curStId && p.radioInfo.nowPlaying) {
          peerSharedTrack = p.radioInfo.nowPlaying;
        }
      }
    }
    dom['radio-listeners-count'].textContent = String(activeListeners);

    // Update RDS Now-Playing Song Marquee on the radio dial glass!
    const liveTrack = (myListening.active && myListening.stationId === curStId && myListening.nowPlaying)
      ? myListening.nowPlaying
      : peerSharedTrack;

    if (!isStationOn) {
      dom['radio-now-playing-box'].classList.add('hidden');
      dom['radio-now-playing-text'].textContent = '';
      dom['radio-now-playing-text'].classList.remove('marquee-scroll');
    } else {
      dom['radio-now-playing-box'].classList.remove('hidden');
      const rdsText = liveTrack ? `🎵 ${liveTrack}` : '📡 Canlı Radyo Yayını';
      if (dom['radio-now-playing-text'].textContent !== rdsText) {
        dom['radio-now-playing-text'].textContent = rdsText;
        dom['radio-now-playing-text'].classList.toggle('marquee-scroll', rdsText.length > 21);
      }
      dom['radio-now-playing-box'].title = liveTrack ? `Şu an çalan: ${liveTrack}` : 'Canlı yayın devam ediyor';
    }

    if (!isStationOn) {
      dom['radio-tuned-by'].textContent = 'Açmak için ⏻ veya 1-5 tuşuna bas';
    } else if (!state.radioSyncEnabled) {
      dom['radio-tuned-by'].textContent = `🎧 Kişisel Mod · Masada ${activeListeners} kişi dinliyor`;
    } else if (state.tableRadio && state.tableRadio.tunedBy) {
      dom['radio-tuned-by'].textContent = `📻 ${state.tableRadio.tunedBy} açtı · ${activeListeners} kişi dinliyor`;
    } else {
      dom['radio-tuned-by'].textContent = `🎧 Ortak Masa · ${activeListeners} kişi dinliyor`;
    }

    // Sync latched 1..5 preset push-buttons
    widget.querySelectorAll('.preset-push').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.rpreset === curStId);
    });

    // Sync mute button & volume slider
    dom['btn-radio-mute'].textContent = (s.radioMuted || s.radio <= 0.01) ? '🔇' : '🔊';
    dom['table-radio-vol'].value = String(s.radioMuted ? 0 : Math.round(s.radio * 100));
    dom['chk-radio-table-sync'].checked = !!state.radioSyncEnabled;

    if (!dom['table-radio-popover'].classList.contains('hidden')) {
      renderTableRadioPopoverLists(curStId);
    }
  }

  function renderTableRadioPopoverLists(curStId) {
    // 1. Who is listening to what at the table
    const listWrap = dom['table-radio-listeners-list'];
    listWrap.innerHTML = '';
    const players = (state.view && state.view.players) || [];
    const myInfo = AudioFX.getCurrentListeningInfo();

    for (const p of players) {
      const row = document.createElement('div');
      row.className = 'radio-listener-row';
      const isMe = state.view && p.seatIndex === state.view.mySeatIndex;
      const rInfo = isMe ? myInfo : p.radioInfo;
      const active = rInfo && rInfo.active && rInfo.shortName;

      const leftSpan = document.createElement('span');
      leftSpan.innerHTML = `<strong>${escapeHtml(p.name)}${isMe ? ' (Sen)' : ''}</strong>`;
      row.appendChild(leftSpan);

      const rightWrap = document.createElement('div');
      rightWrap.style.display = 'flex';
      rightWrap.style.alignItems = 'center';
      rightWrap.style.gap = '6px';

      const metaCol = document.createElement('div');
      metaCol.className = 'radio-listener-meta';

      const stSpan = document.createElement('span');
      stSpan.className = 'radio-listener-station' + (active ? '' : ' muted');
      stSpan.textContent = active ? `📻 ${rInfo.shortName}` : '🔇 Kapalı';
      metaCol.appendChild(stSpan);

      if (active && rInfo.nowPlaying) {
        const songSub = document.createElement('span');
        songSub.className = 'radio-listener-song';
        songSub.textContent = `🎵 ${rInfo.nowPlaying}`;
        songSub.title = rInfo.nowPlaying;
        metaCol.appendChild(songSub);
      }
      rightWrap.appendChild(metaCol);

      const isDifferentFromMine = active && (!myInfo.active || (rInfo.url && rInfo.url !== myInfo.url) || (rInfo.stationId !== myInfo.stationId));
      if (!isMe && isDifferentFromMine) {
        const joinBtn = document.createElement('button');
        joinBtn.type = 'button';
        joinBtn.className = 'radio-join-btn';
        joinBtn.textContent = 'Katıl';
        joinBtn.addEventListener('click', () => joinPlayerRadioStation(rInfo, p.name));
        rightWrap.appendChild(joinBtn);
      }

      row.appendChild(rightWrap);
      listWrap.appendChild(row);
    }

    // 2. Preset station pills inside popover
    const pWrap = dom['table-radio-presets'];
    pWrap.innerHTML = '';
    for (const st of AudioFX.PRESET_RADIOS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'radio-preset-btn' + (curStId === st.id ? ' active' : '');
      const hasSongMeta = !!st.metaType;
      b.textContent = st.id === 'off'
        ? '⏹ Kapat'
        : `${st.shortName || st.name}${hasSongMeta ? ' 🎵' : ''}`;
      b.title = hasSongMeta ? `${st.name} (Anlık çalan şarkıyı gösterir)` : st.name;
      b.addEventListener('click', () => {
        requestTableOrPersonalRadioTune({ stationId: st.id });
      });
      pWrap.appendChild(b);
    }
  }

  function bindTableRadioEvents() {
    AudioFX.onNowPlaying(() => {
      reportMyListeningRadio();
    });

    dom['btn-radio-power'].addEventListener('click', () => {
      const s = AudioFX.getAudioSettings();
      const currentlyOn = state.radioSyncEnabled && state.view && state.tableRadio
        ? state.tableRadio.stationId !== 'off'
        : s.radioStation !== 'off';
      if (currentlyOn) {
        requestTableOrPersonalRadioTune({ stationId: 'off' });
      } else {
        const resumeId = (s.lastActiveStation && s.lastActiveStation !== 'off') ? s.lastActiveStation : 'trtturku';
        if (resumeId === 'custom' && s.customRadioUrl) {
          requestTableOrPersonalRadioTune({ stationId: 'custom', shortName: s.customRadioName || 'Canlı Radyo', url: s.customRadioUrl });
        } else {
          requestTableOrPersonalRadioTune({ stationId: resumeId });
        }
      }
    });

    dom['btn-radio-prev'].addEventListener('click', () => stepRadioStation(-1));
    dom['btn-radio-next'].addEventListener('click', () => stepRadioStation(1));
    dom['radio-dial-glass'].addEventListener('click', () => stepRadioStation(1));

    dom['table-radio-widget'].querySelectorAll('.preset-push').forEach(btn => {
      btn.addEventListener('click', () => {
        requestTableOrPersonalRadioTune({ stationId: btn.dataset.rpreset });
      });
    });

    dom['btn-radio-mute'].addEventListener('click', () => {
      const s = AudioFX.getAudioSettings();
      AudioFX.playRadioSwitchClick(false);
      if (s.radioMuted || s.radio <= 0.01) {
        const restoredVol = s.radio <= 0.01 ? 0.45 : s.radio;
        AudioFX.updateAudioSettings({ radioMuted: false, radio: restoredVol });
      } else {
        AudioFX.updateAudioSettings({ radioMuted: true });
      }
      reportMyListeningRadio();
    });

    dom['table-radio-vol'].addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      AudioFX.updateAudioSettings({ radio: val, radioMuted: val <= 0.005 });
      if (dom['slider-vol-radio']) dom['slider-vol-radio'].value = String(Math.round(val * 100));
      reportMyListeningRadio();
    });

    dom['btn-radio-collapse'].addEventListener('click', () => {
      state.radioCollapsed = !state.radioCollapsed;
      dom['btn-radio-collapse'].textContent = state.radioCollapsed ? '▴' : '▾';
      renderTabletopRadio();
    });

    const toggleRadioPopover = () => {
      const opening = dom['table-radio-popover'].classList.contains('hidden');
      closeSidePopoversExcept('table-radio-popover');
      dom['table-radio-popover'].classList.toggle('hidden', !opening);
      if (opening) renderTabletopRadio();
    };

    dom['btn-radio-drawer'].addEventListener('click', toggleRadioPopover);
    dom['btn-radio-open-list'].addEventListener('click', toggleRadioPopover);
    dom['btn-close-radio-popover'].addEventListener('click', () => dom['table-radio-popover'].classList.add('hidden'));

    dom['chk-radio-table-sync'].addEventListener('change', (e) => {
      state.radioSyncEnabled = !!e.target.checked;
      if (state.radioSyncEnabled && state.tableRadio) {
        applyIncomingTableRadio(state.tableRadio, false);
      } else {
        renderTabletopRadio();
      }
    });

    const runTableRadioSearch = async () => {
      const q = dom['table-radio-search-input'].value;
      const box = dom['table-radio-search-results'];
      box.classList.remove('hidden');
      box.innerHTML = '<small style="color:#fde68a">İstasyonlar aranıyor...</small>';
      const list = await AudioFX.searchLiveRadios(q);
      box.innerHTML = '';
      if (list.length === 0) {
        box.innerHTML = '<small style="color:#fca5a5">Sonuç bulunamadı.</small>';
        return;
      }
      for (const item of list) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'radio-preset-btn';
        b.textContent = `▶️ ${item.name}`;
        b.addEventListener('click', () => {
          requestTableOrPersonalRadioTune({
            stationId: 'custom',
            shortName: item.name,
            fullName: item.name,
            url: item.url
          });
        });
        box.appendChild(b);
      }
    };

    dom['btn-table-radio-search'].addEventListener('click', runTableRadioSearch);
    dom['table-radio-search-input'].addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runTableRadioSearch();
      }
    });

    renderTabletopRadio();
  }

  // --- CHAT & SPEECH BUBBLES ---
  function submitChatText(text) {
    const clean = String(text || '').trim().slice(0, 120);
    if (!clean || !state.view) return;
    if (state.mode === 'guest') state.net.sendToHost({ type: 'CHAT_MSG', text: clean });
    else broadcastChatMessage(state.mySeatIndex, state.seats[state.mySeatIndex].name, clean);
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
      if (box.lastElementChild) box.lastElementChild.scrollIntoView({ block: 'end' });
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
    const isMine = !isSystemLine && state.view && typeof seatIndex === 'number' && seatIndex === state.view.mySeatIndex;
    row.className = 'chat-msg ' + (isSystemLine ? 'system-msg' : (isMine ? 'mine' : 'theirs'));

    if (isSystemLine) {
      row.innerHTML = `<span style="color:#fde68a">${escapeHtml(text)}</span>`;
    } else {
      const now = new Date();
      const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      row.innerHTML = `<div class="chat-msg-head"><strong>${escapeHtml(sender)}</strong><span class="chat-time">${hhmm}</span></div><div>${escapeHtml(text)}</div>`;
    }
    box.appendChild(row);
    while (box.children.length > 80) {
      box.removeChild(box.firstElementChild);
    }
    scrollChatToBottom();

    if (dom['chat-panel'].classList.contains('hidden')) {
      dom['chat-unread'].classList.remove('hidden');
    }
    if (!isSystemLine && typeof seatIndex === 'number') {
      showSeatBubble(seatIndex, text, 4200);
    }
  }

  // --- SVG INTERACTIVE CONSUMABLE TREATS ---
  function openTreatPanelFor(target) {
    state.treatTarget = target;
    closeSidePopoversExcept('treat-panel');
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

    const selfBtn = document.createElement('button');
    selfBtn.type = 'button';
    selfBtn.className = 'treat-target-pill' + (state.treatTarget === 'self' ? ' active' : '');
    selfBtn.textContent = 'Kendime';
    selfBtn.addEventListener('click', () => { state.treatTarget = 'self'; renderTreatPanel(); });
    targetsContainer.appendChild(selfBtn);

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'treat-target-pill' + (state.treatTarget === 'all' ? ' active' : '');
    allBtn.textContent = 'Tüm Masaya';
    allBtn.addEventListener('click', () => { state.treatTarget = 'all'; renderTreatPanel(); });
    targetsContainer.appendChild(allBtn);

    for (const opp of opponents) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'treat-target-pill' + (state.treatTarget === opp.seatIndex ? ' active' : '');
      btn.textContent = opp.name;
      btn.addEventListener('click', () => { state.treatTarget = opp.seatIndex; renderTreatPanel(); });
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
      const unitWord = item.kind === 'drink' ? `${item.portions} yudum` : `${item.portions} ısırık`;
      btn.innerHTML = `
        <span class="treat-emoji">${Vis.renderConsumableSVG(item.id, item.portions, item.portions)}</span>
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
      showTableToast('Yeterli coin yok! Çarkı çevirebilir veya + butonunu kullanabilirsin 🪙');
      return;
    }

    addCoins(-totalCost);
    state.profile.stats.treatsSent += targets.length;
    awardXp(10);
    dom['treat-panel'].classList.add('hidden');

    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'TREAT_SEND', treatId: item.id, targets });
    } else {
      handleHostTreatSend(state.mySeatIndex, state.seats[state.mySeatIndex].name, item.id, targets);
    }
  }

  function handleHostTreatSend(fromSeat, fromName, treatId, targets) {
    const item = TREATS.find(t => t.id === treatId);
    if (!item || !Array.isArray(targets) || targets.length === 0) return;
    const validTargets = Array.from(new Set(targets)).filter(idx => Number.isInteger(idx) && idx >= 0 && idx < state.seats.length);
    if (validTargets.length === 0) return;

    const entries = validTargets.map(toSeat => ({
      toSeat,
      uid: 'tr_' + Date.now() + '_' + toSeat + '_' + Math.floor(Math.random() * 9999)
    }));

    const event = { fromSeat, fromName, treatId: item.id, entries };
    playTreatEvent(event);
    if (state.mode === 'host') state.net.broadcastFromHost({ type: 'TREAT_BROADCAST', event });

    const botRecipients = validTargets.filter(idx => idx !== fromSeat && state.seats[idx] && state.seats[idx].type === 'bot');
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
    if (targetSeats.length === 1 && targetSeats[0] === ev.fromSeat) whoLabel = 'kendine';
    else if (targetSeats.length >= state.view.numPlayers) whoLabel = 'tüm masaya';
    else {
      whoLabel = targetSeats
        .map(idx => (state.view.players[idx] ? state.view.players[idx].name : ''))
        .filter(Boolean)
        .join(', ') + ' oyuncusuna';
    }

    const msgLine = `${item.emoji} ${ev.fromName}, ${whoLabel} ${item.verb}!`;
    showTableToast(msgLine, 3200);
    appendChatMessage(null, '', msgLine, true);

    const fromEl = findSeatElement(ev.fromSeat);
    const fromRect = fromEl ? fromEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 40, width: 40, height: 40 };
    const startX = fromRect.left + fromRect.width / 2 - 20;
    const startY = fromRect.top + fromRect.height / 2 - 20;

    entries.forEach((ent, i) => {
      const toSeat = ent.toSeat;
      const toEl = findSeatElement(toSeat);
      const toRect = toEl ? toEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 80, width: 40, height: 40 };
      const endX = toRect.left + toRect.width / 2 - 20;
      const endY = toRect.top + toRect.height / 2 - 20;

      const flyer = document.createElement('div');
      flyer.className = 'flying-treat';
      flyer.innerHTML = Vis.renderConsumableSVG(item.id, item.portions, item.portions);
      flyer.style.left = startX + 'px';
      flyer.style.top = startY + 'px';
      flyer.style.transform = 'translate(0px, 0px) scale(0.7) rotate(-15deg)';
      document.body.appendChild(flyer);

      setTimeout(() => {
        requestAnimationFrame(() => {
          flyer.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(1.15) rotate(8deg)`;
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
      uid,
      treatId: item.id,
      name: item.name,
      kind: item.kind,
      sipText: item.sipText,
      remaining: item.portions,
      total: item.portions
    });
    if (state.seatTreats[seatIndex].length > 3) state.seatTreats[seatIndex].shift();
    refreshSingleSeatTray(seatIndex);
  }

  function requestConsumeMyTreat(uid) {
    if (!state.view) return;
    state.profile.stats.portionsConsumed++;
    awardXp(5);
    if (state.mode === 'guest') state.net.sendToHost({ type: 'TREAT_CONSUME', uid });
    else handleHostTreatConsume(state.mySeatIndex, uid);
  }

  function handleHostTreatConsume(seatIndex, uid) {
    applyLocalTreatConsume(seatIndex, uid);
    if (state.mode === 'host') {
      state.net.broadcastFromHost({ type: 'TREAT_CONSUME_BROADCAST', seatIndex, uid });
    }
  }

  function applyLocalTreatConsume(seatIndex, uid) {
    const list = state.seatTreats[seatIndex];
    if (!list) return;
    const item = list.find(x => x.uid === uid);
    if (!item) return;

    item.remaining = Math.max(0, item.remaining - 1);

    if (seatIndex === (state.view && state.view.mySeatIndex)) {
      if (item.kind === 'drink') AudioFX.playSipSound();
      else AudioFX.playBiteSound();
    }

    const seatEl = findSeatElement(seatIndex);
    if (seatEl) {
      const rect = seatEl.getBoundingClientRect();
      const pop = document.createElement('div');
      pop.className = 'consume-pop';
      pop.textContent = item.remaining === 0 ? 'Afiyet olsun! 😋' : item.sipText;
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
      if (list && list.length > 0) handleHostTreatConsume(s.seatIndex, list[0].uid);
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
      const wrap = document.createElement('div');
      wrap.className = 'treat-svg-card' + (isMine ? ' mine-clickable' : '');
      const actionVerb = t.kind === 'drink' ? 'yudum al' : 'ısırık al';
      wrap.title = isMine
        ? `${t.name} (${t.remaining}/${t.total} kaldı) — Tıkla ve ${actionVerb}!`
        : `${t.name} (${t.remaining}/${t.total} kaldı)`;

      // Dynamic SVG showing exact liquid level or bite marks!
      wrap.innerHTML = Vis.renderConsumableSVG(t.treatId, t.remaining, t.total);

      if (isMine) {
        wrap.addEventListener('click', (e) => {
          e.stopPropagation();
          requestConsumeMyTreat(t.uid);
        });
      }
      trayEl.appendChild(wrap);
    }
  }

  // --- RESULT MODAL (SUPPORTS SOLO & 2v2 TEAMS) ---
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
      let winDesc = is101
        ? ((wr.winType === 'pairs' || wr.discardedOkey) ? '101 Özel Bitiş (-202 Sildi)' : '101 Normal Bitiş (-101 Sildi)')
        : (wr.winType === 'pairs' && wr.discardedOkey ? 'Çifte + Okey Atarak Bitiş! (-8)'
          : wr.winType === 'pairs' ? 'Çifte Bitiş! (-4)'
          : wr.discardedOkey ? 'Okey Atarak Bitiş! (-4)'
          : 'Normal Per/Seri Bitiş (-2)');

      dom['result-title'].textContent = v.matchOver
        ? '🏆 Maç Tamamlandı!'
        : '🎉 ' + winner.name + ' Eli Kazandı!';
      dom['result-subtitle'].textContent = winDesc;

      if (wr.melds && wr.melds.length > 0) {
        preview.classList.remove('hidden');
        for (const meld of wr.melds) {
          const grp = document.createElement('div');
          grp.className = 'meld-group';
          for (const t of meld) grp.appendChild(createTileElement(t, v.okey, { staticTile: false, forceShowOkey: true }));
          preview.appendChild(grp);
        }
      } else {
        preview.classList.add('hidden');
      }
    }

    const tbody = dom['score-table-body'];
    tbody.innerHTML = '';

    if (v.isPaired && v.players.length === 4) {
      const teamAScore = is101 ? (v.players[0].score + v.players[2].score) : v.players[0].score;
      const teamBScore = is101 ? (v.players[1].score + v.players[3].score) : v.players[1].score;
      const dA = v.scoreDeltas ? (is101 ? v.scoreDeltas[0] + v.scoreDeltas[2] : v.scoreDeltas[0]) : 0;
      const dB = v.scoreDeltas ? (is101 ? v.scoreDeltas[1] + v.scoreDeltas[3] : v.scoreDeltas[1]) : 0;

      const teams = [
        { name: `🟢 A Takımı (${v.players[0].name} & ${v.players[2].name})`, delta: dA, score: teamAScore },
        { name: `🟠 B Takımı (${v.players[1].name} & ${v.players[3].name})`, delta: dB, score: teamBScore }
      ].sort((a, b) => (is101 ? a.score - b.score : b.score - a.score));

      teams.forEach((tm, idx) => {
        const tr = document.createElement('tr');
        const crown = v.matchOver && idx === 0 ? '👑 ' : '';
        const dHtml = tm.delta < 0
          ? `<span class="${is101 ? 'delta-win' : 'delta-neg'}">${tm.delta}</span>`
          : tm.delta > 0 ? `<span class="delta-neg">+${tm.delta}</span>` : '0';
        tr.innerHTML = `<td><strong>${crown}${escapeHtml(tm.name)}</strong></td><td>${dHtml}</td><td><strong>${tm.score} ${is101 ? 'Ceza' : 'Puan'}</strong></td>`;
        tbody.appendChild(tr);
      });
    } else {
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
        tr.innerHTML = `<td><strong>${crown}${escapeHtml(p.name)}</strong></td><td>${deltaStr}</td><td><strong>${p.score} ${is101 ? 'Ceza' : 'Puan'}</strong></td>`;
        tbody.appendChild(tr);
      });
    }

    dom['btn-next-round'].textContent = v.matchOver ? 'Yeni Maç Başlat' : 'Sonraki Ele Geç';
    dom['modal-result'].classList.remove('hidden');
  }

  // --- LUCKY WHEEL (ÇARKIFELEK) ---
  function buildLuckyWheelSVG() {
    const slices = Prog.WHEEL_SLICES;
    const n = slices.length;
    const r = 128;
    const cx = 128;
    const cy = 128;
    let paths = '';

    for (let i = 0; i < n; i++) {
      const a0 = ((i * 360) / n - 90) * (Math.PI / 180);
      const a1 = (((i + 1) * 360) / n - 90) * (Math.PI / 180);
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const midDeg = (i + 0.5) * (360 / n);
      paths += `<path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0,1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${slices[i].color}" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>`;
      paths += `<g transform="translate(${cx},${cy}) rotate(${midDeg})"><text x="0" y="-82" fill="#fff" font-size="12" font-weight="800" text-anchor="middle">${slices[i].label}</text></g>`;
    }
    dom['lucky-wheel-disc'].innerHTML = `<svg viewBox="0 0 256 256" width="100%" height="100%">${paths}<circle cx="128" cy="128" r="18" fill="#f5b942" stroke="#1c1102" stroke-width="3"/></svg>`;
  }

  function updateWheelModalUI() {
    const now = Date.now();
    const cooldownLeft = Math.max(0, 180000 - (now - (state.profile.lastWheelSpinAt || 0)));
    const tickets = state.profile.freeSpins || 0;

    if (tickets > 0) {
      dom['wheel-status-text'].textContent = `${tickets} adet Bonus Çevirme Biletin var!`;
      dom['btn-spin-wheel'].disabled = state.wheelSpinning;
      dom['btn-spin-wheel'].textContent = 'Ücretsiz Bilet ile Çevir!';
    } else if (cooldownLeft === 0) {
      dom['wheel-status-text'].textContent = 'Ücretsiz şans çarkı hakkın hazır!';
      dom['btn-spin-wheel'].disabled = state.wheelSpinning;
      dom['btn-spin-wheel'].textContent = 'Ücretsiz Çevir!';
    } else {
      const sec = Math.ceil(cooldownLeft / 1000);
      dom['wheel-status-text'].textContent = `Sonraki ücretsiz çarka ${sec} sn kaldı (veya 100 🪙 ile hemen çevir).`;
      dom['btn-spin-wheel'].disabled = state.wheelSpinning || state.coins < 100;
      dom['btn-spin-wheel'].textContent = '100 🪙 ile Hemen Çevir';
    }
    refreshTopbarNotificationDots();
  }

  function bindWheelEvents() {
    dom['btn-wheel'].addEventListener('click', () => {
      dom['wheel-result-banner'].classList.add('hidden');
      updateWheelModalUI();
      dom['modal-wheel'].classList.remove('hidden');
    });
    dom['btn-close-wheel'].addEventListener('click', () => dom['modal-wheel'].classList.add('hidden'));
    dom['modal-wheel'].addEventListener('click', (e) => {
      if (e.target === dom['modal-wheel']) dom['modal-wheel'].classList.add('hidden');
    });

    dom['btn-spin-wheel'].addEventListener('click', () => {
      if (state.wheelSpinning) return;
      const now = Date.now();
      const cooldownLeft = Math.max(0, 180000 - (now - (state.profile.lastWheelSpinAt || 0)));

      if ((state.profile.freeSpins || 0) > 0) {
        state.profile.freeSpins--;
      } else if (cooldownLeft === 0) {
        state.profile.lastWheelSpinAt = now;
      } else if (state.coins >= 100) {
        addCoins(-100);
      } else {
        return;
      }
      Prog.saveProfile(state.profile);

      state.wheelSpinning = true;
      dom['wheel-result-banner'].classList.add('hidden');
      updateWheelModalUI();

      const slices = Prog.WHEEL_SLICES;
      const winIdx = Math.floor(Math.random() * slices.length);
      const sliceDeg = 360 / slices.length;
      const targetMod = (360 - (winIdx + 0.5) * sliceDeg + 360) % 360;
      const currentMod = state.wheelAngle % 360;
      const extra = ((targetMod - currentMod + 360) % 360) + 360 * 5;
      state.wheelAngle += extra;

      dom['lucky-wheel-disc'].style.transform = `rotate(${state.wheelAngle}deg)`;

      // Peg ticks while spinning
      [250, 500, 800, 1150, 1550, 2000, 2500, 3100].forEach(ms => {
        setTimeout(() => AudioFX.playWheelTick(), ms);
      });

      setTimeout(() => {
        state.wheelSpinning = false;
        const prize = slices[winIdx];
        addCoins(prize.coins);
        AudioFX.playWinFanfare();
        dom['wheel-result-banner'].textContent = `🎉 Tebrikler! Çarktan +${prize.coins} 🪙 Coin Kazandın!`;
        dom['wheel-result-banner'].classList.remove('hidden');
        updateWheelModalUI();
      }, 3850);
    });
  }

  // --- PROFILE, SELECTABLE TITLES, QUESTS, ACHIEVEMENTS & BACKUP ---
  function openProfileModal(tabId) {
    renderProfileModal();
    switchProfileTab(tabId || 'quests');
    dom['modal-profile'].classList.remove('hidden');
  }

  function switchProfileTab(tabId) {
    dom['profile-tabs'].querySelectorAll('.rules-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.ptab === tabId);
    });
    ['quests', 'ach', 'stats', 'backup'].forEach(k => {
      dom['prof-panel-' + k].classList.toggle('hidden', k !== tabId);
    });
  }

  function renderProfileModal() {
    const lvl = Prog.getLevelInfo(state.profile.xp);
    dom['prof-level-num'].textContent = String(lvl.level);
    dom['prof-name-text'].textContent = state.nickname;
    dom['prof-xp-fill'].style.width = lvl.pct + '%';
    dom['prof-xp-label'].textContent = `${lvl.currentXp} / ${lvl.nextLevelXp} XP`;

    // Populate selectable titles dropdown
    const titles = Prog.getAvailableTitles(state.profile);
    const sel = dom['select-player-title'];
    sel.innerHTML = '';
    for (const t of titles) {
      const opt = document.createElement('option');
      opt.value = t.label;
      opt.textContent = `${t.display} (${t.source})`;
      if (t.label === (state.profile.selectedTitle || '')) opt.selected = true;
      sel.appendChild(opt);
    }

    // Quests
    const qPanel = dom['prof-panel-quests'];
    qPanel.innerHTML = '';
    for (const q of Prog.getQuestStates(state.profile)) {
      const row = document.createElement('div');
      row.className = 'quest-row';
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(q.desc)} (${q.progress}/${q.target})</strong>
          <small>Ödül: 🪙 ${q.reward} Coin + ${q.xp} XP</small>
        </div>
        <button type="button" class="${q.ready ? 'primary-btn' : 'secondary-btn'} sm-btn" ${q.ready ? '' : 'disabled'}>
          ${q.ready ? 'Ödülü Al!' : `${q.progress}/${q.target}`}
        </button>
      `;
      if (q.ready) {
        row.querySelector('button').addEventListener('click', () => {
          const res = Prog.claimQuest(state.profile, q.index);
          if (res) {
            addCoins(res.coins);
            awardXp(res.xp);
            AudioFX.playWinFanfare();
            renderProfileModal();
          }
        });
      }
      qPanel.appendChild(row);
    }

    // Achievements
    const aPanel = dom['prof-panel-ach'];
    aPanel.innerHTML = '';
    const unlockedSet = new Set(state.profile.unlockedAch);
    for (const ach of Prog.ACHIEVEMENTS) {
      const done = unlockedSet.has(ach.id);
      const row = document.createElement('div');
      row.className = 'ach-row' + (done ? ' unlocked' : '');
      row.innerHTML = `
        <div>
          <strong>${done ? '🏅 ' : '🔒 '}${escapeHtml(ach.name)} — Unvan: "${escapeHtml(ach.title)}"</strong>
          <small>${escapeHtml(ach.desc)} (Ödül: 🪙 ${ach.reward})</small>
        </div>
        <span style="font-size:12px;font-weight:700;color:${done ? '#34d399' : '#94a3b8'}">${done ? 'Açıldı ✓' : 'Kilitli'}</span>
      `;
      aPanel.appendChild(row);
    }

    // Stats Karne
    const s = state.profile.stats;
    const winRate = s.roundsPlayed > 0 ? Math.round((s.roundsWon / s.roundsPlayed) * 100) : 0;
    dom['prof-panel-stats'].innerHTML = `
      <div class="stats-grid">
        <div class="stat-tile"><strong>${s.roundsPlayed}</strong><small>Oynanan El</small></div>
        <div class="stat-tile"><strong>${s.roundsWon}</strong><small>Kazanılan El</small></div>
        <div class="stat-tile"><strong>%${winRate}</strong><small>Kazanma Oranı</small></div>
        <div class="stat-tile"><strong>${s.matchesWon}</strong><small>Maç Şampiyonluğu</small></div>
        <div class="stat-tile"><strong>${s.okeyWins}</strong><small>Okey Atarak Bitiş</small></div>
        <div class="stat-tile"><strong>${s.pairWins}</strong><small>Çifte Bitiş</small></div>
        <div class="stat-tile"><strong>${s.wins101}</strong><small>101 El Galibiyeti</small></div>
        <div class="stat-tile"><strong>${s.best101Open}p</strong><small>En Yüksek 101 Açılış</small></div>
        <div class="stat-tile"><strong>${s.treatsSent}</strong><small>Ismarlanan İkram</small></div>
      </div>
    `;
  }

  function bindProfileAndBackupEvents() {
    dom['btn-profile'].addEventListener('click', () => openProfileModal('quests'));
    dom['btn-close-profile'].addEventListener('click', () => dom['modal-profile'].classList.add('hidden'));
    dom['modal-profile'].addEventListener('click', (e) => {
      if (e.target === dom['modal-profile']) dom['modal-profile'].classList.add('hidden');
    });

    dom['profile-tabs'].querySelectorAll('.rules-tab').forEach(btn => {
      btn.addEventListener('click', () => switchProfileTab(btn.dataset.ptab));
    });

    dom['select-player-title'].addEventListener('change', () => {
      state.profile.selectedTitle = dom['select-player-title'].value;
      Prog.saveProfile(state.profile);
      updateHomeTitlePreview();
      applyEquippedThemes();
    });

    // Export JSON file
    dom['btn-export-file'].addEventListener('click', () => {
      const { jsonStr, code } = Prog.exportFullBackup();
      dom['textarea-backup-code'].value = code;
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `okey-profil-${state.nickname}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showBackupMsg('Profil yedek dosyan indirildi!', false);
    });

    // Copy Base64 Backup Code
    dom['btn-copy-backup'].addEventListener('click', () => {
      const { code } = Prog.exportFullBackup();
      dom['textarea-backup-code'].value = code;
      navigator.clipboard.writeText(code).then(() => {
        showBackupMsg('Yedek kodu panoya kopyalandı!', false);
      }).catch(() => {
        showBackupMsg('Kod kutuya yazıldı, kopyalayabilirsin.', false);
      });
    });

    // Import JSON File
    dom['input-import-file'].addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        applyImportedBackupString(String(reader.result || ''));
      };
      reader.readAsText(file);
    });

    // Import Pasted Code
    dom['btn-import-code'].addEventListener('click', () => {
      applyImportedBackupString(dom['textarea-backup-code'].value);
    });
  }

  function applyImportedBackupString(raw) {
    try {
      Prog.importFullBackup(raw);
      state.nickname = localStorage.getItem('okey_nickname') || 'Oyuncu';
      state.coins = loadInitialCoins();
      state.ownedItems = new Set(loadOwnedItems());
      state.equipped = loadEquippedItems();
      state.profile = Prog.loadProfile();
      try {
        const importedVols = JSON.parse(localStorage.getItem('okey_volumes_v2') || '{}');
        if (importedVols && typeof importedVols === 'object') AudioFX.updateAudioSettings(importedVols);
      } catch (_) {}
      dom['input-nickname'].value = state.nickname;
      updateHomeTitlePreview();
      renderCoinBalance();
      applyEquippedThemes();
      renderProfileModal();
      AudioFX.playWinFanfare();
      showBackupMsg('Profil, coinler, kozmetikler ve başarımlar başarıyla yüklendi!', false);
    } catch (err) {
      AudioFX.playError();
      showBackupMsg('Yükleme hatası: ' + err.message, true);
    }
  }

  function showBackupMsg(msg, isErr) {
    const el = dom['backup-status-msg'];
    el.textContent = msg;
    el.classList.toggle('error', !!isErr);
    el.classList.remove('hidden');
  }

  // --- AUDIO, AMBIENCE & LIVE TURKISH RADIO SETTINGS ---
  function bindSettingsEvents() {
    AudioFX.onRadioStatus((msg, isErr) => {
      if (!dom['radio-live-status']) return;
      dom['radio-live-status'].textContent = msg;
      dom['radio-live-status'].style.color = isErr ? '#fca5a5' : '#a7f3d0';
    });

    const renderPresetRadioButtons = () => {
      const s = AudioFX.getAudioSettings();
      const wrap = dom['radio-station-group'];
      wrap.innerHTML = '';
      for (const st of AudioFX.PRESET_RADIOS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'radio-preset-btn' + (s.radioStation === st.id ? ' active' : '');
        btn.textContent = st.name;
        btn.addEventListener('click', () => {
          requestTableOrPersonalRadioTune({ stationId: st.id });
          renderPresetRadioButtons();
        });
        wrap.appendChild(btn);
      }
      if (s.radioStation === 'custom' && s.customRadioName) {
        const cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.className = 'radio-preset-btn active';
        cBtn.textContent = '📻 ' + s.customRadioName;
        wrap.appendChild(cBtn);
      }
    };

    const syncSettingsUI = () => {
      const s = AudioFX.getAudioSettings();
      dom['slider-vol-master'].value = String(Math.round(s.master * 100));
      dom['slider-vol-sfx'].value = String(Math.round(s.sfx * 100));
      dom['slider-vol-ambience'].value = String(Math.round(s.ambience * 100));
      dom['slider-vol-radio'].value = String(Math.round(s.radio * 100));
      dom['btn-toggle-ambience'].textContent = s.ambienceOn ? '🔊 Açık' : 'Kapalı';
      renderPresetRadioButtons();
    };

    dom['btn-settings'].addEventListener('click', () => {
      syncSettingsUI();
      dom['modal-settings'].classList.remove('hidden');
    });
    dom['btn-close-settings'].addEventListener('click', () => dom['modal-settings'].classList.add('hidden'));
    dom['modal-settings'].addEventListener('click', (e) => {
      if (e.target === dom['modal-settings']) dom['modal-settings'].classList.add('hidden');
    });

    dom['slider-vol-master'].addEventListener('input', (e) => {
      AudioFX.updateAudioSettings({ master: Number(e.target.value) / 100 });
    });
    dom['slider-vol-sfx'].addEventListener('input', (e) => {
      AudioFX.updateAudioSettings({ sfx: Number(e.target.value) / 100 });
    });
    dom['slider-vol-ambience'].addEventListener('input', (e) => {
      AudioFX.updateAudioSettings({ ambience: Number(e.target.value) / 100 });
    });
    dom['slider-vol-radio'].addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      AudioFX.updateAudioSettings({ radio: val, radioMuted: val <= 0.005 });
      reportMyListeningRadio();
    });

    dom['btn-toggle-ambience'].addEventListener('click', () => {
      const cur = AudioFX.getAudioSettings();
      AudioFX.updateAudioSettings({ ambienceOn: !cur.ambienceOn });
      syncSettingsUI();
    });

    const runRadioSearch = async () => {
      const q = dom['input-radio-search'].value;
      const box = dom['radio-search-results'];
      box.classList.remove('hidden');
      box.innerHTML = '<small style="color:#fde68a">Canlı radyolar aranıyor...</small>';
      const list = await AudioFX.searchLiveRadios(q);
      box.innerHTML = '';
      if (list.length === 0) {
        box.innerHTML = '<small style="color:#fca5a5">Sonuç bulunamadı, farklı bir isim deneyin.</small>';
        return;
      }
      for (const item of list) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'radio-preset-btn';
        b.textContent = `▶️ ${item.name}` + (item.country ? ` (${item.country})` : '');
        b.addEventListener('click', () => {
          requestTableOrPersonalRadioTune({
            stationId: 'custom',
            shortName: item.name,
            fullName: item.name,
            url: item.url
          });
          renderPresetRadioButtons();
        });
        box.appendChild(b);
      }
    };

    dom['btn-radio-search'].addEventListener('click', runRadioSearch);
    dom['input-radio-search'].addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runRadioSearch();
      }
    });

    dom['btn-open-backup-shortcut'].addEventListener('click', () => {
      dom['modal-settings'].classList.add('hidden');
      openProfileModal('backup');
    });
  }

  // --- CUSTOMIZATION SHOP ---
  function getAvatarMeta(avatarId) {
    return SHOP_CATALOG.avatars.find(a => a.id === avatarId) || SHOP_CATALOG.avatars[0];
  }

  function getThrowMeta(throwId) {
    return SHOP_CATALOG.throws.find(t => t.id === throwId) || SHOP_CATALOG.throws[0];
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
    const thId = state.equipped.throws || 'standard';
    const myTitle = state.profile.selectedTitle || '';

    if (state.mode === 'guest') {
      state.net.sendToHost({ type: 'UPDATE_COSMETICS', avatarId: avId, throwAnimId: thId, title: myTitle });
    } else if (state.seats && state.seats[state.mySeatIndex]) {
      state.seats[state.mySeatIndex].avatarId = avId;
      state.seats[state.mySeatIndex].throwAnimId = thId;
      state.seats[state.mySeatIndex].title = myTitle;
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
    dom['btn-close-customize'].addEventListener('click', () => dom['modal-customize'].classList.add('hidden'));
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
    if (category === 'tables') return `<div class="shop-swatch-table swatch-${item.id}"></div>`;
    if (category === 'racks') return `<div class="shop-swatch-rack swatch-${item.id}"></div>`;
    if (category === 'tiles') {
      return `<div class="okey-tile shop-preview-tile color-red preview-tile-${item.id}" style="cursor:default;transform:none"><span class="tile-num">13</span><span class="tile-dimple"></span></div>`;
    }
    if (category === 'throws') return `<div style="font-size:32px">${escapeHtml(item.symbol)}</div>`;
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
      if (isEquipped) { btnClass += 'btn-equipped'; btnText = '✓ Kullanımda'; }
      else if (owned) { btnClass += 'btn-select'; btnText = 'Seç ve Uygula'; }
      else { btnClass += 'btn-buy'; btnText = `🪙 ${item.cost} Coin · Satın Al`; }

      card.innerHTML = `
        <div>
          <div class="shop-preview-box">${buildShopPreviewHTML(cat, item)}</div>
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
          alert(`Bu görünüm için ${item.cost} 🪙 Coin gerekiyor (Mevcut: ${state.coins}). Şans Çarkı, Görevler veya el galibiyetleriyle coin toplayabilirsin!`);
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
