/**
 * 101 Okey (Yüzbir Okey) Engine & Smart AI Bot
 * Supports 2, 3, and 4 players (21/22 tiles), >= 101 Series Opening, >= 5 Pairs Opening,
 * Post-open additional melds, Table Meld Processing (İşleme), and Classic 101 Penalty Scoring (-101 / +202).
 */
(function (global) {
  'use strict';

  const E = global.OkeyEngine;
  const COLORS = E.COLORS;

  /**
   * Validates a 101 Okey Meld (size >= 3) and computes its exact point value!
   * Note: In 101 Okey, numbers are strictly 1..13 (1 is worth 1 point, 12-13-1 wrap is NOT allowed in 101).
   * Wildcard (Real Okey) takes the exact number value of the slot it fills; when extending a run with a wildcard
   * where both ends are open (e.g. [10, 11, Wild]), it prefers the higher valid end (12 -> 33 pts) to maximize points!
   *
   * Returns { valid: boolean, kind: 'set'|'run', points: number, orderedTiles: Tile[], slots?: Array<{num,color,tile,isWild}> }
   */
  function analyze101Meld(groupTiles, okey) {
    if (!groupTiles || groupTiles.length < 3 || groupTiles.length > 13) {
      return { valid: false, points: 0 };
    }

    const n = groupTiles.length;
    const eff = groupTiles.map(t => E.toEffectiveTile(t, okey));
    const wilds = eff.filter(t => t.isWild);
    const concretes = eff.filter(t => !t.isWild);

    if (concretes.length === 0) {
      // Pure wilds (theoretically max 2 wilds exist in a 106-tile deck, so n>=3 always has >=1 concrete)
      return { valid: false, points: 0 };
    }

    // 1. Check Set (3 or 4 tiles of the same number, all distinct colors)
    if (n <= 4) {
      const targetNum = concretes[0].number;
      const seenColors = new Set();
      let setOk = true;
      for (const c of concretes) {
        if (c.number !== targetNum || seenColors.has(c.color)) {
          setOk = false;
          break;
        }
        seenColors.add(c.color);
      }
      if (setOk) {
        const missingColors = COLORS.filter(col => !seenColors.has(col));
        const slots = concretes.map(c => ({
          color: c.color,
          number: targetNum,
          tile: c.raw,
          isWild: false
        }));
        for (let w = 0; w < wilds.length; w++) {
          slots.push({
            color: missingColors[w] || COLORS[0],
            number: targetNum,
            tile: wilds[w].raw,
            isWild: true
          });
        }
        return {
          valid: true,
          kind: 'set',
          number: targetNum,
          points: targetNum * n,
          orderedTiles: slots.map(s => s.tile),
          slots: slots
        };
      }
    }

    // 2. Check Run (3..13 consecutive numbers in 1..13, same color — no 12-13-1 wrap in 101!)
    const targetColor = concretes[0].color;
    const byNum = new Map();
    for (const c of concretes) {
      if (c.color !== targetColor || byNum.has(c.number)) {
        return { valid: false, points: 0 };
      }
      byNum.set(c.number, c);
    }

    // Iterate from highest start downward so wildcards automatically pick the highest-value valid interval!
    for (let start = 14 - n; start >= 1; start--) {
      const end = start + n - 1; // <= 13
      if (end > 13) continue;

      let fits = true;
      for (const num of byNum.keys()) {
        if (num < start || num > end) {
          fits = false;
          break;
        }
      }
      if (!fits) continue;

      const slots = [];
      let wIdx = 0;
      let sum = 0;
      for (let num = start; num <= end; num++) {
        sum += num;
        if (byNum.has(num)) {
          slots.push({
            color: targetColor,
            number: num,
            tile: byNum.get(num).raw,
            isWild: false
          });
        } else {
          slots.push({
            color: targetColor,
            number: num,
            tile: wilds[wIdx++].raw,
            isWild: true
          });
        }
      }

      return {
        valid: true,
        kind: 'run',
        color: targetColor,
        startNum: start,
        endNum: end,
        points: sum,
        orderedTiles: slots.map(s => s.tile),
        slots: slots
      };
    }

    return { valid: false, points: 0 };
  }

  /**
   * Validates a 101 Pair (2 tiles of exact same color & number, or 1 tile + 1 Real Okey).
   */
  function isValid101Pair(pairTiles, okey) {
    if (!pairTiles || pairTiles.length !== 2) return false;
    const a = E.toEffectiveTile(pairTiles[0], okey);
    const b = E.toEffectiveTile(pairTiles[1], okey);
    return a.isWild || b.isWild || (a.color === b.color && a.number === b.number);
  }

  /**
   * Finds the maximum-point non-overlapping set of 101 melds from a hand of tiles
   * while guaranteeing AT LEAST 1 tile remains unmelded (so the player can still discard to end turn!).
   * Returns { melds: Array<{tiles, points, kind}>, totalPoints: number, leftoverTiles: Tile[] }
   */
  function findBest101SeriesMelds(handTiles, okey, mustKeepOneForDiscard) {
    const keepMin = mustKeepOneForDiscard ? 1 : 0;
    const maxUsable = handTiles.length - keepMin;
    if (maxUsable < 3) {
      return { melds: [], totalPoints: 0, leftoverTiles: handTiles.slice() };
    }

    const wilds = [];
    const normals = [];
    for (const t of handTiles) {
      if (E.isRealOkey(t, okey)) wilds.push(t);
      else normals.push(t);
    }

    const eff = normals.map(t => E.toEffectiveTile(t, okey));
    const n = eff.length;
    const candidates = []; // { idxs: number[], wildsNeeded: number, points: number, tilesBuilder }

    // 1. Concrete & 1-wild Sets (3 or 4 same number, distinct colors)
    for (let num = 1; num <= 13; num++) {
      const byCol = new Map();
      for (let i = 0; i < n; i++) {
        if (eff[i].number === num && !byCol.has(eff[i].color)) {
          byCol.set(eff[i].color, i);
        }
      }
      const idxs = Array.from(byCol.values());
      if (idxs.length >= 3) {
        if (idxs.length === 4) {
          candidates.push({ idxs: idxs, wildsNeeded: 0, points: num * 4 });
          for (let d = 0; d < 4; d++) {
            candidates.push({ idxs: idxs.filter((_, k) => k !== d), wildsNeeded: 0, points: num * 3 });
          }
        } else {
          candidates.push({ idxs: idxs, wildsNeeded: 0, points: num * 3 });
          if (wilds.length >= 1) {
            candidates.push({ idxs: idxs, wildsNeeded: 1, points: num * 4 });
          }
        }
      } else if (idxs.length === 2 && wilds.length >= 1) {
        candidates.push({ idxs: idxs, wildsNeeded: 1, points: num * 3 });
      }
    }

    // 2. Concrete & 1-wild Runs (length 3..8 in 1..13)
    for (const col of COLORS) {
      const byNum = new Map();
      for (let i = 0; i < n; i++) {
        if (eff[i].color === col) {
          if (!byNum.has(eff[i].number)) byNum.set(eff[i].number, []);
          byNum.get(eff[i].number).push(i);
        }
      }

      for (let start = 1; start <= 11; start++) {
        for (let end = start + 2; end <= Math.min(13, start + 7); end++) {
          const chosen = [];
          let missing = 0;
          let sum = 0;
          for (let num = start; num <= end; num++) {
            sum += num;
            const list = byNum.get(num);
            if (list && list.length > 0) {
              chosen.push(list[0]);
            } else {
              missing++;
            }
          }
          if (missing === 0) {
            candidates.push({ idxs: chosen, wildsNeeded: 0, points: sum });
            // If duplicate copies exist inside this run, also register alternate index choice
            const altChosen = [];
            let hasAlt = false;
            for (let num = start; num <= end; num++) {
              const list = byNum.get(num);
              if (list.length > 1) {
                altChosen.push(list[1]);
                hasAlt = true;
              } else {
                altChosen.push(list[0]);
              }
            }
            if (hasAlt) {
              candidates.push({ idxs: altChosen, wildsNeeded: 0, points: sum });
            }
          } else if (missing <= wilds.length && chosen.length >= 2) {
            candidates.push({ idxs: chosen, wildsNeeded: missing, points: sum });
          }
        }
      }
    }

    // Sort candidates by points descending
    candidates.sort((a, b) => b.points - a.points);

    let bestPoints = 0;
    let bestSelection = [];

    function search(cIdx, usedMask, wildsUsed, picked, currentPoints, tilesUsedCount) {
      if (currentPoints > bestPoints) {
        bestPoints = currentPoints;
        bestSelection = picked.slice();
      }
      if (cIdx >= candidates.length) return;

      // Optimistic upper-bound pruning
      const remTiles = maxUsable - tilesUsedCount;
      if (remTiles < 3) return;
      if (currentPoints + remTiles * 13 <= bestPoints) return;

      for (let i = cIdx; i < candidates.length; i++) {
        const cand = candidates[i];
        const candLen = cand.idxs.length + cand.wildsNeeded;
        if (tilesUsedCount + candLen > maxUsable) continue;
        if (wildsUsed + cand.wildsNeeded > wilds.length) continue;

        let mask = 0;
        let conflict = false;
        for (const idx of cand.idxs) {
          if (usedMask & (1 << idx)) {
            conflict = true;
            break;
          }
          mask |= (1 << idx);
        }
        if (conflict) continue;

        picked.push(cand);
        search(
          i + 1,
          usedMask | mask,
          wildsUsed + cand.wildsNeeded,
          picked,
          currentPoints + cand.points,
          tilesUsedCount + candLen
        );
        picked.pop();
      }
    }

    search(0, 0, 0, [], 0, 0);

    // Reconstruct actual meld objects with ordered tiles
    let wCursor = 0;
    const usedIds = new Set();
    const outMelds = [];

    for (const sel of bestSelection) {
      const rawGroup = sel.idxs.map(idx => normals[idx]);
      for (let k = 0; k < sel.wildsNeeded; k++) {
        rawGroup.push(wilds[wCursor++]);
      }
      for (const t of rawGroup) usedIds.add(t.id);
      const analyzed = analyze101Meld(rawGroup, okey);
      if (analyzed.valid) {
        outMelds.push({
          kind: analyzed.kind,
          points: analyzed.points,
          tiles: analyzed.orderedTiles
        });
      }
    }

    // If unused wildcards remain and we still have spare tile budget (>1 tile left for discard),
    // try attaching leftover wildcards to extend an existing meld for extra points!
    while (wCursor < wilds.length && (usedIds.size + 1) <= maxUsable && outMelds.length > 0) {
      const wTile = wilds[wCursor];
      let bestExtIdx = -1;
      let bestExtGain = 0;
      let bestExtAnalyzed = null;

      for (let m = 0; m < outMelds.length; m++) {
        const testTiles = outMelds[m].tiles.concat([wTile]);
        const an = analyze101Meld(testTiles, okey);
        if (an.valid && (an.points - outMelds[m].points) > bestExtGain) {
          bestExtGain = an.points - outMelds[m].points;
          bestExtIdx = m;
          bestExtAnalyzed = an;
        }
      }

      if (bestExtIdx !== -1) {
        wCursor++;
        usedIds.add(wTile.id);
        outMelds[bestExtIdx] = {
          kind: bestExtAnalyzed.kind,
          points: bestExtAnalyzed.points,
          tiles: bestExtAnalyzed.orderedTiles
        };
      } else {
        break;
      }
    }

    const totalPts = outMelds.reduce((s, m) => s + m.points, 0);
    const leftovers = handTiles.filter(t => !usedIds.has(t.id));

    return {
      melds: outMelds,
      totalPoints: totalPts,
      leftoverTiles: leftovers
    };
  }

  /**
   * Finds maximum valid pairs in hand while keeping >= 1 tile for discard.
   */
  function findBest101Pairs(handTiles, okey, mustKeepOneForDiscard) {
    const keepMin = mustKeepOneForDiscard ? 1 : 0;
    const maxPairs = Math.floor((handTiles.length - keepMin) / 2);
    if (maxPairs <= 0) return { pairs: [], leftoverTiles: handTiles.slice() };

    const wilds = [];
    const buckets = new Map();
    for (const t of handTiles) {
      if (E.isRealOkey(t, okey)) {
        wilds.push(t);
        continue;
      }
      const eff = E.toEffectiveTile(t, okey);
      const key = eff.color + '_' + eff.number;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(t);
    }

    const pairs = [];
    const singles = [];

    for (const list of buckets.values()) {
      let i = 0;
      while (i + 1 < list.length && pairs.length < maxPairs) {
        pairs.push([list[i], list[i + 1]]);
        i += 2;
      }
      while (i < list.length) singles.push(list[i++]);
    }

    // Sort singles descending by number so wildcards pair with highest numbers (reduces leftover penalty!)
    singles.sort((a, b) => {
      const ea = E.toEffectiveTile(a, okey);
      const eb = E.toEffectiveTile(b, okey);
      return eb.number - ea.number;
    });

    while (wilds.length > 0 && singles.length > 0 && pairs.length < maxPairs) {
      pairs.push([singles.shift(), wilds.shift()]);
    }
    while (wilds.length >= 2 && pairs.length < maxPairs) {
      pairs.push([wilds.shift(), wilds.shift()]);
    }

    const usedIds = new Set();
    for (const p of pairs) {
      usedIds.add(p[0].id);
      usedIds.add(p[1].id);
    }
    return {
      pairs: pairs,
      leftoverTiles: handTiles.filter(t => !usedIds.has(t.id))
    };
  }

  /**
   * Checks explicit rack groups arranged by the player on a 32-slot (2x16) rack.
   * Extracts all valid melds (or pairs) on the rack while leaving >= 1 tile for discard.
   */
  function extractExplicitRack101Groups(rackSlots, handTiles, okey) {
    const handIds = new Set(handTiles.map(t => t.id));
    const rowCols = rackSlots.length / 2;
    const rawGroups = [];

    for (let row = 0; row < 2; row++) {
      let cur = [];
      for (let c = 0; c < rowCols; c++) {
        const t = rackSlots[row * rowCols + c];
        if (t && handIds.has(t.id)) {
          cur.push(t);
        } else if (cur.length > 0) {
          rawGroups.push(cur);
          cur = [];
        }
      }
      if (cur.length > 0) rawGroups.push(cur);
    }

    const validMelds = [];
    const validPairs = [];
    let meldedCount = 0;

    for (const g of rawGroups) {
      if (g.length >= 3) {
        const an = analyze101Meld(g, okey);
        if (an.valid && (meldedCount + g.length) <= handTiles.length - 1) {
          validMelds.push({ kind: an.kind, points: an.points, tiles: an.orderedTiles });
          meldedCount += g.length;
        }
      } else if (g.length === 2 && isValid101Pair(g, okey)) {
        validPairs.push(g);
      }
    }

    return {
      melds: validMelds,
      meldPoints: validMelds.reduce((s, m) => s + m.points, 0),
      pairs: validPairs.slice(0, Math.floor((handTiles.length - 1) / 2))
    };
  }

  /**
   * Checks if a single `tile` can be processed ("işleme") onto an existing table meld!
   * Also supports swapping out a Real Okey from a table meld if `tile` matches the exact concrete slot the Okey occupies!
   * Returns { canApply: boolean, newTiles?: Tile[], reclaimedOkey?: Tile|null }
   */
  function tryProcessTileOnTableMeld(tile, tableMeld, okey) {
    if (!tile || !tableMeld || tableMeld.kind === 'pair') {
      return { canApply: false };
    }

    // 1. Check Okey Swap FIRST: if tableMeld currently contains a Real Okey wildcard, and `tile` (non-wild)
    // is the exact concrete tile that the Okey represents in that meld, swap `tile` in and return the Okey to player!
    if (!E.isRealOkey(tile, okey)) {
      const currentAn = analyze101Meld(tableMeld.tiles, okey);
      if (currentAn.valid && currentAn.slots) {
        const effTile = E.toEffectiveTile(tile, okey);
        const wildSlotIdx = currentAn.slots.findIndex(
          s => s.isWild && s.color === effTile.color && s.number === effTile.number
        );
        if (wildSlotIdx !== -1) {
          const reclaimed = currentAn.slots[wildSlotIdx].tile;
          const replacedTiles = currentAn.slots.map((s, idx) => (idx === wildSlotIdx ? tile : s.tile));
          const recheck = analyze101Meld(replacedTiles, okey);
          if (recheck.valid) {
            return {
              canApply: true,
              newTiles: recheck.orderedTiles,
              newKind: recheck.kind,
              newPoints: recheck.points,
              reclaimedOkey: reclaimed
            };
          }
        }
      }
    }

    // 2. Check direct extension (appending tile to tableMeld.tiles forms a valid meld!)
    const extended = analyze101Meld(tableMeld.tiles.concat([tile]), okey);
    if (extended.valid) {
      return {
        canApply: true,
        newTiles: extended.orderedTiles,
        newKind: extended.kind,
        newPoints: extended.points,
        reclaimedOkey: null
      };
    }

    return { canApply: false };
  }

  /**
   * Auto-arranges up to 22 tiles onto `numSlots` (e.g. 32 slots = 2 rows x 16 cols) for 101 Okey.
   */
  function autoArrange101Runs(tiles, okey, numSlots) {
    const totalSlots = numSlots || 32;
    const cols = totalSlots / 2;
    const best = findBest101SeriesMelds(tiles, okey, false);
    const groups = best.melds.map(m => m.tiles);

    const leftovers = best.leftoverTiles.slice().sort((a, b) => {
      if (E.isRealOkey(a, okey)) return 1;
      if (E.isRealOkey(b, okey)) return -1;
      const ea = E.toEffectiveTile(a, okey);
      const eb = E.toEffectiveTile(b, okey);
      if (ea.color !== eb.color) return COLORS.indexOf(ea.color) - COLORS.indexOf(eb.color);
      return ea.number - eb.number;
    });

    return packIntoSlots(groups, leftovers, totalSlots, cols);
  }

  function autoArrange101Pairs(tiles, okey, numSlots) {
    const totalSlots = numSlots || 32;
    const cols = totalSlots / 2;
    const best = findBest101Pairs(tiles, okey, false);
    const leftovers = best.leftoverTiles.slice().sort((a, b) => {
      const ea = E.toEffectiveTile(a, okey);
      const eb = E.toEffectiveTile(b, okey);
      if (ea.color !== eb.color) return COLORS.indexOf(ea.color) - COLORS.indexOf(eb.color);
      return ea.number - eb.number;
    });
    return packIntoSlots(best.pairs, leftovers, totalSlots, cols);
  }

  function packIntoSlots(groups, leftovers, totalSlots, cols) {
    const slots = new Array(totalSlots).fill(null);
    let row = 0;
    let col = 0;

    for (const grp of groups) {
      if (col > 0 && col + grp.length > cols && row === 0) {
        row = 1;
        col = 0;
      }
      for (const tile of grp) {
        let idx = row * cols + col;
        if (row >= 2 || idx >= totalSlots || slots[idx] !== null) {
          idx = slots.indexOf(null);
          if (idx !== -1) slots[idx] = tile;
        } else {
          slots[idx] = tile;
          col++;
          if (col >= cols) {
            row++;
            col = 0;
          }
        }
      }
      if (row < 2 && col > 0 && col < cols) col++; // 1 empty gap slot between melds
    }

    for (const t of leftovers) {
      // Place leftovers from end of row 1 backwards or next free slot
      let placed = false;
      if (row === 0 && leftovers.length <= cols) {
        row = 1;
        col = Math.max(0, cols - leftovers.length);
      }
      let idx = row < 2 ? row * cols + col : -1;
      if (idx >= 0 && idx < totalSlots && slots[idx] === null) {
        slots[idx] = t;
        col++;
        placed = true;
      }
      if (!placed) {
        const freeIdx = slots.indexOf(null);
        if (freeIdx !== -1) slots[freeIdx] = t;
      }
    }

    return slots;
  }

  /**
   * Checks if `tile` is an "işlek taş" (can directly extend an open table meld, or is a Real Okey).
   */
  function isTileIslekOnTable(tile, tableMelds, okey) {
    if (!tile) return false;
    if (E.isRealOkey(tile, okey)) return true;
    if (!tableMelds || tableMelds.length === 0) return false;
    for (const m of tableMelds) {
      const res = tryProcessTileOnTableMeld(tile, m, okey);
      if (res.canApply && !res.reclaimedOkey) {
        return true;
      }
    }
    return false;
  }

  /**
   * Deals a new 101 Okey round for 2, 3, or 4 players:
   * Starting player gets 22 tiles, all other players get 21 tiles.
   */
  function dealNew101Round(players, dealerIndex, roundNumber, totalRounds, opts) {
    const options = opts || {};
    const numPlayers = players.length;
    const rawDeck = E.createFullDeck();
    for (let i = rawDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = rawDeck[i];
      rawDeck[i] = rawDeck[j];
      rawDeck[j] = tmp;
    }

    const gIdx = rawDeck.findIndex(t => !t.isFalseJoker);
    const gosterge = rawDeck.splice(gIdx, 1)[0];
    const okey = E.computeOkeyFromGosterge(gosterge);

    const starterIndex = (dealerIndex + 1) % numPlayers;
    const hands = [];
    const discards = [];

    for (let i = 0; i < numPlayers; i++) {
      const cnt = i === starterIndex ? 22 : 21;
      hands.push(rawDeck.splice(0, cnt));
      discards.push([]);
    }

    return {
      gameType: '101',
      roundNumber: roundNumber || 1,
      totalRounds: totalRounds || 3,
      katlamali101: !!options.katlamali101,
      islekCeza101: !!options.islekCeza101,
      isPaired: !!(options.isPaired && numPlayers === 4),
      minSeriesOpen: 101,
      minPairsOpen: 5,
      extraPenalties: new Array(numPlayers).fill(0),
      dealerIndex: dealerIndex,
      turnIndex: starterIndex,
      phase: 'discard',
      firstTurnFlags: new Array(numPlayers).fill(true),
      gostergeClaimedBy: null,
      declaredCifte: new Array(numPlayers).fill(false),
      openedModes: new Array(numPlayers).fill(null),
      openedPoints: new Array(numPlayers).fill(0),
      tableMelds: [],
      nextMeldId: 1,
      gosterge: gosterge,
      okey: okey,
      deck: rawDeck,
      hands: hands,
      discards: discards,
      winnerIndex: null,
      winResult: null,
      isDraw: false,
      scoreDeltas: null
    };
  }

  /**
   * Computes authentic 101 Okey Penalty Deltas at the end of a round:
   * - If someone finished (winnerIndex !== null):
   *   - Winner gets -101 (-202 if finished with Real Okey discard OR Pairs finish!).
   *   - Opponents who NEVER opened: +202 penalty (+404 if winner finished with Okey/Pairs), plus +101 per Real Okey in hand.
   *   - Opponents who OPENED: sum of remaining tile numbers (Real Okey = 101), multiplied by x2 if they opened Pairs OR winner finished with Okey/Pairs.
   * - If deck ran out (isDraw === true, nobody finished):
   *   - Players who NEVER opened: +202 penalty.
   *   - Players who OPENED: sum of remaining tile numbers (x2 if opened Pairs).
   */
  function compute101RoundPenalties(roundState) {
    const numPlayers = roundState.hands.length;
    const okey = roundState.okey;
    const winnerIdx = roundState.winnerIndex;
    const winDouble = !!(
      roundState.winResult &&
      (roundState.winResult.discardedOkey || roundState.winResult.winType === 'pairs')
    );

    const deltas = new Array(numPlayers).fill(0);

    for (let i = 0; i < numPlayers; i++) {
      if (i === winnerIdx) {
        deltas[i] = winDouble ? -202 : -101;
        continue;
      }

      const hand = roundState.hands[i];
      const mode = roundState.openedModes[i];

      if (!mode) {
        let pen = winDouble ? 404 : 202;
        for (const t of hand) {
          if (E.isRealOkey(t, okey)) pen += 101;
        }
        deltas[i] = pen;
      } else {
        let sum = 0;
        for (const t of hand) {
          if (E.isRealOkey(t, okey)) {
            sum += 101;
          } else {
            const eff = E.toEffectiveTile(t, okey);
            sum += eff.number;
          }
        }
        let mult = 1;
        if (mode === 'pairs') mult *= 2;
        if (winDouble) mult *= 2;
        deltas[i] = sum * mult;
      }
    }

    return deltas;
  }

  // --- SMART 101 AI BOT HELPERS ---
  function decide101BotDraw(hand, topDiscard, roundState, seatIndex) {
    if (!topDiscard) return 'deck';
    const okey = roundState.okey;
    const mode = roundState.openedModes[seatIndex];
    const withTile = hand.concat([topDiscard]);
    const reqPts = roundState.minSeriesOpen || 101;
    const reqPairs = roundState.minPairsOpen || 5;

    if (!mode) {
      const after = findBest101SeriesMelds(withTile, okey, true);
      if (after.totalPoints >= reqPts && after.melds.some(m => m.tiles.some(t => t.id === topDiscard.id))) {
        return 'discard';
      }
      const pairsAfter = findBest101Pairs(withTile, okey, true);
      if (pairsAfter.pairs.length >= reqPairs && pairsAfter.pairs.some(p => p[0].id === topDiscard.id || p[1].id === topDiscard.id)) {
        return 'discard';
      }
      return 'deck';
    }

    // Already opened: only take discard if topDiscard is immediately melded or processed onto the table!
    if (mode === 'series') {
      const canProc = roundState.tableMelds.some(m => {
        const res = tryProcessTileOnTableMeld(topDiscard, m, okey);
        return res.canApply && !res.reclaimedOkey; // strictly reduces hand count!
      });
      if (canProc && hand.length >= 1) return 'discard';

      const beforeM = findBest101SeriesMelds(hand, okey, true);
      const afterM = findBest101SeriesMelds(withTile, okey, true);
      const beforeCount = beforeM.melds.reduce((s, m) => s + m.tiles.length, 0);
      const afterCount = afterM.melds.reduce((s, m) => s + m.tiles.length, 0);
      if (afterCount > beforeCount) return 'discard';
    } else if (mode === 'pairs') {
      const beforeP = findBest101Pairs(hand, okey, true);
      const afterP = findBest101Pairs(withTile, okey, true);
      if (afterP.pairs.length > beforeP.pairs.length) return 'discard';
    }

    return 'deck';
  }

  /**
   * Picks the best tile to discard in 101 Okey (throws high deadwood tiles that aren't part of melds/connectors).
   */
  function choose101BotDiscard(hand, roundState, seatIndex) {
    const okey = roundState.okey;
    if (hand.length === 1) return hand[0];

    const mode = roundState.openedModes[seatIndex];

    // Identify tiles locked in candidate melds or pairs so bot doesn't break them
    const protectedIds = new Set();
    if (mode === 'pairs') {
      const pRes = findBest101Pairs(hand, okey, true);
      for (const p of pRes.pairs) {
        protectedIds.add(p[0].id);
        protectedIds.add(p[1].id);
      }
    } else {
      const sRes = findBest101SeriesMelds(hand, okey, true);
      for (const m of sRes.melds) {
        for (const t of m.tiles) protectedIds.add(t.id);
      }
    }

    let candidates = hand.filter(t => !protectedIds.has(t.id) && !E.isRealOkey(t, okey));
    if (roundState.islekCeza101 && roundState.tableMelds && roundState.tableMelds.length > 0) {
      const safeNonIslek = candidates.filter(t => !isTileIslekOnTable(t, roundState.tableMelds, okey));
      if (safeNonIslek.length > 0) candidates = safeNonIslek;
    }
    if (candidates.length === 0) {
      candidates = hand.filter(t => !E.isRealOkey(t, okey));
    }
    if (candidates.length === 0) {
      return hand[0];
    }

    // Score each candidate: lower synergy & higher deadwood point penalty -> discard first!
    let worstTile = candidates[0];
    let lowestKeepValue = Infinity;

    for (const cand of candidates) {
      const ec = E.toEffectiveTile(cand, okey);
      let keepVal = 0;

      for (const other of hand) {
        if (other.id === cand.id || E.isRealOkey(other, okey)) continue;
        const eo = E.toEffectiveTile(other, okey);
        if (ec.color === eo.color) {
          const diff = Math.abs(ec.number - eo.number);
          if (diff === 1) keepVal += 28;
          else if (diff === 2) keepVal += 14;
          else if (diff === 0 && mode === 'pairs') keepVal += 45;
        } else if (ec.number === eo.number) {
          keepVal += 24;
        }
      }

      // If already opened, aggressively shed big numbers (10..13) to avoid penalty points;
      // if NOT opened yet, big numbers (9..13) actually help reach 101 if they have at least 1 neighbor!
      if (mode) {
        keepVal -= ec.number * 2.2;
      } else if (keepVal > 0) {
        keepVal += ec.number * 1.4;
      } else {
        keepVal -= ec.number * 0.5;
      }

      if (keepVal < lowestKeepValue) {
        lowestKeepValue = keepVal;
        worstTile = cand;
      }
    }

    return worstTile;
  }

  global.Okey101Engine = {
    analyze101Meld,
    isValid101Pair,
    findBest101SeriesMelds,
    findBest101Pairs,
    extractExplicitRack101Groups,
    tryProcessTileOnTableMeld,
    isTileIslekOnTable,
    autoArrange101Runs,
    autoArrange101Pairs,
    dealNew101Round,
    compute101RoundPenalties,
    decide101BotDraw,
    choose101BotDiscard
  };
})(typeof window !== 'undefined' ? window : globalThis);
