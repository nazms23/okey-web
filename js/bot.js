/**
 * Smart AI Bot for Klasik Düz Okey (2, 3, and 4 players)
 */
(function (global) {
  'use strict';

  const BOT_NAMES = ['Ahmet Usta', 'Zeynep', 'Mert', 'Elif'];

  function evaluateHandPotential(tiles, okey, declaredCifte) {
    const E = global.OkeyEngine;
    const wilds = [];
    const normals = [];

    for (const t of tiles) {
      if (E.isRealOkey(t, okey)) wilds.push(t);
      else normals.push(t);
    }

    // 1. Pairs potential
    const buckets = new Map();
    for (const t of normals) {
      const eff = E.toEffectiveTile(t, okey);
      const key = eff.color + '_' + eff.number;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
    let pairCount = 0;
    for (const cnt of buckets.values()) {
      pairCount += Math.floor(cnt / 2);
    }
    const pairsScore = pairCount * 88 + wilds.length * 120;

    if (declaredCifte) {
      return pairsScore;
    }

    // 2. Standard Melds potential
    const melds = E.extractMaxConcreteMelds(normals, okey);
    const usedIds = new Set();
    let meldTileCount = 0;
    for (const m of melds) {
      meldTileCount += m.length;
      for (const t of m) usedIds.add(t.id);
    }

    const leftovers = normals.filter(t => !usedIds.has(t.id)).map(t => E.toEffectiveTile(t, okey));
    let connectorScore = 0;

    // Evaluate 2-tile synergies among leftovers
    for (let i = 0; i < leftovers.length; i++) {
      const a = leftovers[i];
      // Slight preference for flexible middle numbers (4..10)
      if (a.number >= 4 && a.number <= 10) connectorScore += 3;

      for (let j = i + 1; j < leftovers.length; j++) {
        const b = leftovers[j];
        if (a.color === b.color) {
          const diff = Math.abs(a.number - b.number);
          if (diff === 1) connectorScore += 28;
          else if (diff === 2) connectorScore += 16;
          else if ((a.number === 13 && b.number === 1) || (a.number === 1 && b.number === 13)) connectorScore += 24;
          else if ((a.number === 12 && b.number === 1) || (a.number === 1 && b.number === 12)) connectorScore += 13;
          else if (diff === 0) connectorScore -= 8; // duplicate tile outside pairs is less flexible
        } else if (a.number === b.number) {
          connectorScore += 25;
        }
      }
    }

    const stdScore = meldTileCount * 105 + wilds.length * 145 + connectorScore;
    // If bot naturally has 5+ pairs, allow pairs score to compete
    return pairCount >= 5 ? Math.max(stdScore, pairsScore) : stdScore;
  }

  /**
   * Decides whether the bot should claim Gösterge on its first turn.
   */
  function shouldClaimGosterge(hand, roundState, seatIndex) {
    const E = global.OkeyEngine;
    if (roundState.gostergeClaimedBy !== null) return false;
    if (!roundState.firstTurnFlags[seatIndex]) return false;
    return hand.some(t => E.isGostergeMatch(t, roundState.gosterge));
  }

  /**
   * Decides whether the bot should draw from 'discard' (previous player's top tile) or 'deck'.
   */
  function decideDrawSource(hand14, topDiscardTile, roundState, seatIndex, difficulty) {
    const E = global.OkeyEngine;
    if (!topDiscardTile) return 'deck';

    const okey = roundState.okey;
    const declaredCifte = roundState.declaredCifte[seatIndex];

    // Always grab a real Okey if an opponent ever discarded one!
    if (E.isRealOkey(topDiscardTile, okey)) {
      return 'discard';
    }

    // Check if taking topDiscardTile allows an immediate win!
    const test15 = hand14.concat([topDiscardTile]);
    const winMove = findWinningDiscard(test15, okey, declaredCifte);
    if (winMove) return 'discard';

    const baseScore = evaluateHandPotential(hand14, okey, declaredCifte);

    // Best 14-tile score after taking topDiscardTile and discarding the worst tile
    let bestWithDiscard = -Infinity;
    for (let i = 0; i < test15.length; i++) {
      if (test15[i].id === topDiscardTile.id) continue; // wouldn't take just to throw it back
      const rem14 = test15.filter((_, idx) => idx !== i);
      const sc = evaluateHandPotential(rem14, okey, declaredCifte);
      if (sc > bestWithDiscard) bestWithDiscard = sc;
    }

    const threshold = difficulty === 'normal' ? 65 : 48;
    if (bestWithDiscard - baseScore >= threshold) {
      return 'discard';
    }

    return 'deck';
  }

  /**
   * Checks if any discard among 15 tiles wins the round immediately.
   * Prefers discarding a Real Okey if another 14 tiles already win (for 2x points!).
   */
  function findWinningDiscard(hand15, okey, declaredCifte) {
    const E = global.OkeyEngine;
    if (!hand15 || hand15.length !== 15) return null;

    let bestWin = null;
    for (let i = 0; i < hand15.length; i++) {
      const candidateDiscard = hand15[i];
      const rem14 = hand15.filter((_, idx) => idx !== i);
      const res = E.validateWinAttempt(rem14, candidateDiscard, okey, {
        declaredCifte: declaredCifte
      });
      if (res.valid) {
        if (!bestWin || res.penaltyPoints > bestWin.result.penaltyPoints) {
          bestWin = {
            tile: candidateDiscard,
            result: res
          };
        }
      }
    }
    return bestWin;
  }

  /**
   * Picks the best tile to discard from 15 tiles when not finishing yet.
   */
  function chooseDiscardTile(hand15, roundState, seatIndex, difficulty) {
    const E = global.OkeyEngine;
    const okey = roundState.okey;
    const declaredCifte = roundState.declaredCifte[seatIndex];

    // 1. Check if we can finish and win!
    const winMove = findWinningDiscard(hand15, okey, declaredCifte);
    if (winMove) {
      return { action: 'finish', tile: winMove.tile, winResult: winMove.result };
    }

    // 2. Otherwise pick the tile whose removal leaves the strongest 14-tile hand
    let bestTile = hand15[0];
    let bestScore = -Infinity;

    for (let i = 0; i < hand15.length; i++) {
      const discarded = hand15[i];
      const rem14 = hand15.filter((_, idx) => idx !== i);
      let score = evaluateHandPotential(rem14, okey, declaredCifte);

      // Never casually throw away a Real Okey
      if (E.isRealOkey(discarded, okey)) {
        score -= 500;
      }

      if (difficulty === 'normal') {
        // Add tiny noise on normal difficulty so normal bots aren't robotic
        score += (Math.random() * 14 - 7);
      }

      if (score > bestScore) {
        bestScore = score;
        bestTile = discarded;
      }
    }

    return { action: 'discard', tile: bestTile };
  }

  global.OkeyBot = {
    BOT_NAMES,
    evaluateHandPotential,
    shouldClaimGosterge,
    decideDrawSource,
    findWinningDiscard,
    chooseDiscardTile
  };
})(typeof window !== 'undefined' ? window : globalThis);
