/**
 * Player Progression, Titles/Badges, Quests, Achievements, Lucky Wheel (Çarkıfelek),
 * and Portable Profile Import / Export System.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'okey_profile_v2';

  const ACHIEVEMENTS = [
    { id: 'first_win', name: 'İlk Siftah', desc: 'İlk elini kazan.', reward: 150, title: 'Siftahçı', check: s => s.roundsWon >= 1 },
    { id: 'win_5', name: 'Seri Ustası', desc: 'Toplam 5 el kazan.', reward: 300, title: 'Seri Ustası', check: s => s.roundsWon >= 5 },
    { id: 'win_20', name: 'Kahvehane Efsanesi', desc: 'Toplam 20 el kazan.', reward: 1000, title: 'Kahvehane Efsanesi', check: s => s.roundsWon >= 20 },
    { id: 'okey_finish', name: 'Okey Avcısı', desc: 'Son taş olarak gerçek Okey atıp el bitir!', reward: 400, title: 'Okey Avcısı', check: s => s.okeyWins >= 1 },
    { id: 'pairs_finish', name: 'Çifte Bela', desc: 'Çifte giderek veya 7 çift / 101 çift ile el kazan.', reward: 350, title: 'Çifte Bela', check: s => s.pairWins >= 1 },
    { id: 'win_101', name: 'Yüzbir Profesörü', desc: '101 Okey modunda bir el kazan.', reward: 300, title: 'Yüzbir Profesörü', check: s => s.wins101 >= 1 },
    { id: 'high_101', name: 'Baraj Yıkan', desc: '101 modunda tek seferde 125+ puanla el aç.', reward: 350, title: 'Baraj Yıkan', check: s => s.best101Open >= 125 },
    { id: 'gosterge_3', name: 'Şanslı Göz', desc: 'Toplam 3 kez Gösterge göster.', reward: 200, title: 'Şanslı El', check: s => s.gostergeCount >= 3 },
    { id: 'treats_10', name: 'Ağa Kesesi', desc: 'Masaya toplam 10 kez ikram söyle/fırlat.', reward: 250, title: 'Masaların Ağası', check: s => s.treatsSent >= 10 },
    { id: 'consume_15', name: 'Çaykolik', desc: 'Toplam 15 yudum/lokma çay veya yiyecek tüket.', reward: 200, title: 'Çaykolik', check: s => s.portionsConsumed >= 15 },
    { id: 'pot_winner', name: 'Kasa Hükümdarı', desc: 'Ortaya coin konulan potlu bir maçı kazan.', reward: 450, title: 'Kasa Hükümdarı', check: s => s.potMatchesWon >= 1 },
    { id: 'team_winner', name: 'Ortak Ruh', desc: 'Eşli (2v2) modda takımınla maç kazan.', reward: 350, title: 'Baş Ortak', check: s => s.teamMatchesWon >= 1 }
  ];

  const BASE_TITLES = [
    { id: 'none', label: '' },
    { id: 'mudavim', label: 'Yeni Müdavim' },
    { id: 'usta_oyuncu', label: 'Masa Müdavimi', minLevel: 3 },
    { id: 'bas_usta', label: 'Baş Usta', minLevel: 6 },
    { id: 'kahve_krali', label: 'Okey Üstadı', minLevel: 10 }
  ];

  const QUEST_TEMPLATES = [
    { id: 'q_play3', desc: '3 El Okey Tamamla', metric: 'roundsPlayed', target: 3, reward: 160, xp: 60 },
    { id: 'q_win1', desc: '1 El Kazan', metric: 'roundsWon', target: 1, reward: 200, xp: 80 },
    { id: 'q_treat3', desc: '3 İkram Ismarla', metric: 'treatsSent', target: 3, reward: 140, xp: 50 },
    { id: 'q_consume6', desc: '6 Yudum/Lokma Tüket', metric: 'portionsConsumed', target: 6, reward: 120, xp: 45 },
    { id: 'q_open101', desc: '101 Modunda El Aç veya 2 El Kazan', metric: 'opens101OrWins', target: 1, reward: 220, xp: 85 }
  ];

  const WHEEL_SLICES = [
    { label: '100 🪙', coins: 100, color: '#1e3a8a' },
    { label: '250 🪙', coins: 250, color: '#065f46' },
    { label: '75 🪙', coins: 75, color: '#7c2d12' },
    { label: '400 🪙', coins: 400, color: '#581c87' },
    { label: '150 🪙', coins: 150, color: '#0f766e' },
    { label: '1000 🪙', coins: 1000, color: '#b45309' },
    { label: '200 🪙', coins: 200, color: '#991b1b' },
    { label: '500 🪙', coins: 500, color: '#1d4ed8' }
  ];

  function createDefaultProfile() {
    return {
      xp: 0,
      winStreak: 0,
      selectedTitle: 'Yeni Müdavim',
      unlockedAch: [],
      freeSpins: 1,
      lastWheelSpinAt: 0,
      stats: {
        roundsPlayed: 0,
        roundsWon: 0,
        matchesWon: 0,
        okeyWins: 0,
        pairWins: 0,
        wins101: 0,
        opens101: 0,
        opens101OrWins: 0,
        best101Open: 0,
        gostergeCount: 0,
        treatsSent: 0,
        portionsConsumed: 0,
        potMatchesWon: 0,
        teamMatchesWon: 0,
        totalCoinsEarned: 0
      },
      quests: QUEST_TEMPLATES.map(q => ({
        id: q.id,
        baseline: 0,
        claimedCount: 0
      }))
    };
  }

  function loadProfile() {
    const def = createDefaultProfile();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return def;
      const merged = Object.assign({}, def, raw);
      merged.stats = Object.assign({}, def.stats, raw.stats || {});
      if (!Array.isArray(merged.unlockedAch)) merged.unlockedAch = [];
      if (!Array.isArray(merged.quests) || merged.quests.length !== QUEST_TEMPLATES.length) {
        merged.quests = def.quests;
      }
      return merged;
    } catch (_) {
      return def;
    }
  }

  function saveProfile(prof) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prof));
  }

  function getLevelInfo(xp) {
    // Smooth curve: Level 1 = 0 XP, Level 2 = 150 XP, Level 3 = 350 XP, ...
    let level = 1;
    let req = 150;
    let rem = Math.max(0, Math.floor(xp || 0));
    while (rem >= req) {
      rem -= req;
      level++;
      req = 150 + (level - 1) * 75;
    }
    return {
      level,
      currentXp: rem,
      nextLevelXp: req,
      pct: Math.min(100, Math.round((rem / req) * 100))
    };
  }

  function getAvailableTitles(prof) {
    const lvl = getLevelInfo(prof.xp).level;
    const list = [];
    for (const b of BASE_TITLES) {
      if (!b.minLevel || lvl >= b.minLevel) {
        list.push({ label: b.label, display: b.label || '(Unvan Gizli)', source: b.minLevel ? `Seviye ${b.minLevel}` : 'Başlangıç' });
      }
    }
    const unlockedSet = new Set(prof.unlockedAch);
    for (const ach of ACHIEVEMENTS) {
      if (unlockedSet.has(ach.id) && ach.title) {
        list.push({ label: ach.title, display: '★ ' + ach.title, source: ach.name });
      }
    }
    return list;
  }

  /**
   * Evaluates newly unlocked achievements; returns array of newly unlocked ACHIEVEMENTS objects.
   */
  function checkNewAchievements(prof) {
    const unlocked = new Set(prof.unlockedAch);
    const newly = [];
    for (const ach of ACHIEVEMENTS) {
      if (!unlocked.has(ach.id) && ach.check(prof.stats)) {
        unlocked.add(ach.id);
        prof.unlockedAch.push(ach.id);
        newly.push(ach);
      }
    }
    if (newly.length > 0) saveProfile(prof);
    return newly;
  }

  function getQuestStates(prof) {
    return QUEST_TEMPLATES.map((tpl, idx) => {
      const qState = prof.quests[idx] || { id: tpl.id, baseline: 0, claimedCount: 0 };
      const curVal = Math.max(0, (prof.stats[tpl.metric] || 0) - qState.baseline);
      const ready = curVal >= tpl.target;
      return {
        index: idx,
        id: tpl.id,
        desc: tpl.desc,
        progress: Math.min(tpl.target, curVal),
        target: tpl.target,
        reward: tpl.reward,
        xp: tpl.xp,
        ready: ready
      };
    });
  }

  function claimQuest(prof, questIdx) {
    const tpl = QUEST_TEMPLATES[questIdx];
    const qState = prof.quests[questIdx];
    if (!tpl || !qState) return null;
    const curVal = (prof.stats[tpl.metric] || 0) - qState.baseline;
    if (curVal < tpl.target) return null;

    // Reset baseline for repeatable infinite progression!
    qState.baseline = prof.stats[tpl.metric] || 0;
    qState.claimedCount = (qState.claimedCount || 0) + 1;
    saveProfile(prof);
    return { coins: tpl.reward, xp: tpl.xp, desc: tpl.desc };
  }

  /**
   * Exports all localStorage player progress (Nickname, Coins, Owned Cosmetics, Equipped Themes, Profile/Stats/Achievements)
   * into a compact portable JSON & Base64 backup token.
   */
  function exportFullBackup() {
    const payload = {
      v: 2,
      ts: Date.now(),
      nickname: localStorage.getItem('okey_nickname') || 'Oyuncu',
      coins: Number(localStorage.getItem('okey_coins') || 500),
      owned: JSON.parse(localStorage.getItem('okey_owned_items') || '[]'),
      equipped: JSON.parse(localStorage.getItem('okey_equipped') || '{}'),
      volumes: JSON.parse(localStorage.getItem('okey_volumes_v2') || localStorage.getItem('okey_volumes') || '{}'),
      profile: loadProfile()
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return { jsonStr, code: 'OKEYV2:' + b64 };
  }

  function importFullBackup(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) throw new Error('Yedek verisi boş.');

    let obj = null;
    if (trimmed.startsWith('OKEYV2:')) {
      const b64 = trimmed.slice(7);
      const json = decodeURIComponent(escape(atob(b64)));
      obj = JSON.parse(json);
    } else {
      obj = JSON.parse(trimmed);
    }

    if (!obj || typeof obj !== 'object' || typeof obj.coins !== 'number' || !obj.profile) {
      throw new Error('Geçersiz yedek formatı.');
    }

    localStorage.setItem('okey_nickname', String(obj.nickname || 'Oyuncu').slice(0, 16));
    localStorage.setItem('okey_coins', String(Math.max(0, Math.floor(obj.coins))));
    localStorage.setItem('okey_owned_items', JSON.stringify(Array.isArray(obj.owned) ? obj.owned : []));
    localStorage.setItem('okey_equipped', JSON.stringify(obj.equipped || {}));
    if (obj.volumes && typeof obj.volumes === 'object') {
      localStorage.setItem('okey_volumes_v2', JSON.stringify(obj.volumes));
    }
    saveProfile(obj.profile);
    return obj;
  }

  global.OkeyProgression = {
    ACHIEVEMENTS,
    WHEEL_SLICES,
    loadProfile,
    saveProfile,
    getLevelInfo,
    getAvailableTitles,
    checkNewAchievements,
    getQuestStates,
    claimQuest,
    exportFullBackup,
    importFullBackup
  };
})(typeof window !== 'undefined' ? window : globalThis);
