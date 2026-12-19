/**
 * Klasik Düz Okey Game Engine & Exact Winning-Hand Solver
 * Supports 2, 3, and 4 players, Gösterge, Real Okey (Wildcard), Sahte Okey,
 * Runs (including 12-13-1 while forbidding 13-1-2), Sets, 7-Pairs (Çifte), and Rack Auto-Arrange.
 */
(function (global) {
  'use strict';

  const COLORS = ['red', 'yellow', 'blue', 'black'];
  const COLOR_NAMES_TR = {
    red: 'Kırmızı',
    yellow: 'Sarı',
    blue: 'Mavi',
    black: 'Siyah',
    joker: 'Sahte Okey'
  };

  function randomInt(max) {
    if (global.crypto && global.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      global.crypto.getRandomValues(arr);
      return arr[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /**
   * Creates the full 106-tile Turkish Okey set:
   * 4 colors x 13 numbers x 2 copies = 104 tiles + 2 False Jokers (Sahte Okey)
   */
  function createFullDeck() {
    const deck = [];
    let idCounter = 1;
    for (let copy = 1; copy <= 2; copy++) {
      for (const color of COLORS) {
        for (let num = 1; num <= 13; num++) {
          deck.push({
            id: 't' + (idCounter++),
            color: color,
            number: num,
            copy: copy,
            isFalseJoker: false
          });
        }
      }
    }
    for (let copy = 1; copy <= 2; copy++) {
      deck.push({
        id: 't' + (idCounter++),
        color: 'joker',
        number: 0,
        copy: copy,
        isFalseJoker: true
      });
    }
    return deck;
  }

  function computeOkeyFromGosterge(gosterge) {
    return {
      color: gosterge.color,
      number: (gosterge.number % 13) + 1
    };
  }

  function isRealOkey(tile, okey) {
    if (!tile || !okey || tile.isFalseJoker) return false;
    return tile.color === okey.color && tile.number === okey.number;
  }

  function isGostergeMatch(tile, gosterge) {
    if (!tile || !gosterge || tile.isFalseJoker) return false;
    return tile.color === gosterge.color && tile.number === gosterge.number;
  }

  /**
   * Maps a physical tile into its logical representation for hand validation:
   * - Real Okey -> isWild: true
   * - False Joker (Sahte Okey) -> concrete tile with (okey.color, okey.number)
   * - Normal tile -> concrete tile with (tile.color, tile.number)
   */
  function toEffectiveTile(tile, okey) {
    if (tile.isFalseJoker) {
      return {
        id: tile.id,
        color: okey.color,
        number: okey.number,
        isWild: false,
        raw: tile
      };
    }
    if (isRealOkey(tile, okey)) {
      return {
        id: tile.id,
        color: okey.color,
        number: okey.number,
        isWild: true,
        raw: tile
      };
    }
    return {
      id: tile.id,
      color: tile.color,
      number: tile.number,
      isWild: false,
      raw: tile
    };
  }

  /**
   * Validates a single contiguous group (size >= 3) as either a valid Set or a valid Run.
   */
  function isValidSingleMeld(groupTiles, okey) {
    const n = groupTiles.length;
    if (n < 3 || n > 14) return false;

    const eff = groupTiles.map(t => toEffectiveTile(t, okey));
    const wilds = eff.filter(t => t.isWild);
    const concretes = eff.filter(t => !t.isWild);

    if (concretes.length === 0) {
      return n >= 3;
    }

    // 1. Check Set (3 or 4 tiles, same number, distinct colors)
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
      if (setOk) return true;
    }

    // 2. Check Run (3..14 tiles, same color, fits inside interval [start, start + n - 1] subset of [1..14])
    // Note: number 1 can sit at position 1 or position 14 (allowing 12-13-1 while forbidding 13-1-2).
    const targetColor = concretes[0].color;
    for (const c of concretes) {
      if (c.color !== targetColor) return false;
    }

    for (let start = 1; start <= 15 - n; start++) {
      const end = start + n - 1; // <= 14
      // Check if every concrete tile can be assigned a distinct position in [start, end]
      const occupied = new Set();
      let onesCount = 0;
      let fits = true;

      for (const c of concretes) {
        if (c.number === 1) {
          onesCount++;
        } else {
          if (c.number < start || c.number > end || occupied.has(c.number)) {
            fits = false;
            break;
          }
          occupied.add(c.number);
        }
      }
      if (!fits) continue;

      if (onesCount > 0) {
        const canPos1 = start <= 1 && 1 <= end && !occupied.has(1);
        const canPos14 = start <= 14 && 14 <= end && !occupied.has(14);
        const availOneSlots = (canPos1 ? 1 : 0) + (canPos14 ? 1 : 0);
        if (onesCount > availOneSlots) continue;
      }

      // Remaining unoccupied slots in [start, end] are filled by wilds automatically
      // because concretes.length + wilds.length === n === (end - start + 1).
      return true;
    }

    return false;
  }

  /**
   * Checks if 14 tiles form 7 valid pairs (Çifte bitme).
   * Returns array of 7 pair arrays (raw tiles) if valid, else null.
   */
  function solveSevenPairs(tiles14, okey) {
    if (!tiles14 || tiles14.length !== 14) return null;
    const eff = tiles14.map(t => toEffectiveTile(t, okey));
    const wilds = eff.filter(t => t.isWild);
    const concretes = eff.filter(t => !t.isWild);

    const buckets = new Map();
    for (const c of concretes) {
      const key = c.color + '_' + c.number;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(c);
    }

    const pairs = [];
    const singletons = [];

    for (const list of buckets.values()) {
      let idx = 0;
      while (idx + 1 < list.length) {
        pairs.push([list[idx].raw, list[idx + 1].raw]);
        idx += 2;
      }
      if (idx < list.length) {
        singletons.push(list[idx]);
      }
    }

    if (singletons.length > wilds.length) return null;

    let wIdx = 0;
    for (const s of singletons) {
      pairs.push([s.raw, wilds[wIdx++].raw]);
    }
    while (wIdx + 1 < wilds.length) {
      pairs.push([wilds[wIdx].raw, wilds[wIdx + 1].raw]);
      wIdx += 2;
    }

    return pairs.length === 7 ? pairs : null;
  }

  /**
   * Exact backtracking solver for partitioning N tiles (normally 14) into valid Sets & Runs.
   * Returns array of meld arrays (raw tiles, ordered nicely) if valid, else null.
   */
  function solveStandardMelds(tiles, okey) {
    if (!tiles || tiles.length < 3) return null;
    const eff = tiles.map(t => toEffectiveTile(t, okey));
    const wilds = eff.filter(t => t.isWild);
    const concretes = eff.filter(t => !t.isWild).sort((a, b) => {
      if (a.color !== b.color) return COLORS.indexOf(a.color) - COLORS.indexOf(b.color);
      return a.number - b.number;
    });

    const used = new Array(concretes.length).fill(false);

    function backtrack(wildIdx) {
      // Find first unused concrete tile
      let firstIdx = -1;
      for (let i = 0; i < concretes.length; i++) {
        if (!used[i]) {
          firstIdx = i;
          break;
        }
      }

      const remWilds = wilds.length - wildIdx;

      // Base case: all concrete tiles placed
      if (firstIdx === -1) {
        if (remWilds === 0) return [];
        if (remWilds >= 3) {
          return [wilds.slice(wildIdx).map(w => w.raw)];
        }
        // Remaining 1 or 2 wildcards will try to attach to an existing meld below,
        // or are handled via wildcard consumption inside candidate melds!
        return null;
      }

      const first = concretes[firstIdx];
      used[firstIdx] = true;

      // --- CANDIDATE 1: SETS (same number, distinct colors, size 3 or 4) ---
      const otherColorIndices = [];
      const seenColor = new Set([first.color]);
      for (let i = firstIdx + 1; i < concretes.length; i++) {
        if (!used[i] && concretes[i].number === first.number && !seenColor.has(concretes[i].color)) {
          seenColor.add(concretes[i].color);
          otherColorIndices.push(i);
        }
      }

      const subsetCount = 1 << otherColorIndices.length;
      for (let mask = 0; mask < subsetCount; mask++) {
        const chosenIndices = [];
        for (let b = 0; b < otherColorIndices.length; b++) {
          if (mask & (1 << b)) chosenIndices.push(otherColorIndices[b]);
        }
        const concreteSize = 1 + chosenIndices.length;
        for (let w = 0; w <= remWilds; w++) {
          const totalSize = concreteSize + w;
          if (totalSize < 3 || totalSize > 4) continue;

          for (const idx of chosenIndices) used[idx] = true;
          const subResult = backtrack(wildIdx + w);
          for (const idx of chosenIndices) used[idx] = false;

          if (subResult !== null) {
            const meld = [first.raw];
            for (const idx of chosenIndices) meld.push(concretes[idx].raw);
            for (let k = 0; k < w; k++) meld.push(wilds[wildIdx + k].raw);
            used[firstIdx] = false;
            return [meld, ...subResult];
          }
        }
      }

      // --- CANDIDATE 2: RUNS (same color, consecutive interval [start, end] in [1..14]) ---
      // Map available unused tiles of first.color by number (1..13)
      const sameColorByNum = new Map();
      for (let i = firstIdx + 1; i < concretes.length; i++) {
        if (!used[i] && concretes[i].color === first.color) {
          const num = concretes[i].number;
          if (!sameColorByNum.has(num)) sameColorByNum.set(num, []);
          sameColorByNum.get(num).push(i);
        }
      }

      const candidateP0s = first.number === 1 ? [1, 14] : [first.number];

      for (const p0 of candidateP0s) {
        for (let start = 1; start <= p0; start++) {
          for (let end = Math.max(p0, start + 2); end <= 14; end++) {
            const len = end - start + 1;
            if (len < 3 || len > 14) continue;

            // Recursively assign positions start..end using concrete tiles or wildcards
            const assignedSlots = new Array(len);
            const tempUsedIndices = [];

            function tryFillRun(pos, wUsed) {
              if (pos > end) {
                const sub = backtrack(wildIdx + wUsed);
                if (sub !== null) {
                  return [assignedSlots.slice(), ...sub];
                }
                return null;
              }

              const slotIdx = pos - start;
              if (pos === p0) {
                assignedSlots[slotIdx] = first.raw;
                return tryFillRun(pos + 1, wUsed);
              }

              const targetNum = pos === 14 ? 1 : pos;
              const availList = sameColorByNum.get(targetNum);
              let concreteIdx = -1;
              if (availList) {
                for (const candIdx of availList) {
                  if (!used[candIdx]) {
                    concreteIdx = candIdx;
                    break;
                  }
                }
              }

              // Branch A: use matching concrete tile if available
              if (concreteIdx !== -1) {
                used[concreteIdx] = true;
                tempUsedIndices.push(concreteIdx);
                assignedSlots[slotIdx] = concretes[concreteIdx].raw;
                const res = tryFillRun(pos + 1, wUsed);
                tempUsedIndices.pop();
                used[concreteIdx] = false;
                if (res !== null) return res;
              }

              // Branch B: use a wildcard (needed even when concrete exists, in case that concrete belongs to a set!)
              if (wUsed < remWilds) {
                assignedSlots[slotIdx] = wilds[wildIdx + wUsed].raw;
                const res = tryFillRun(pos + 1, wUsed + 1);
                if (res !== null) return res;
              }

              return null;
            }

            const runSolution = tryFillRun(start, 0);
            if (runSolution !== null) {
              used[firstIdx] = false;
              return runSolution;
            }
          }
        }
      }

      used[firstIdx] = false;
      return null;
    }

    return backtrack(0);
  }

  /**
   * Checks if user's current explicit rack layout (contiguous non-null groups across the 2 rows,
   * excluding the discarded tile) is ALREADY composed entirely of valid melds or 7 pairs.
   */
  function checkExplicitRackGroups(rackSlots, discardTileId, okey) {
    const groups = [];
    for (let row = 0; row < 2; row++) {
      const start = row * 15;
      const end = start + 15;
      let current = [];
      for (let i = start; i < end; i++) {
        const t = rackSlots[i];
        if (t && t.id !== discardTileId) {
          current.push(t);
        } else if (current.length > 0) {
          groups.push(current);
          current = [];
        }
      }
      if (current.length > 0) groups.push(current);
    }

    const totalTiles = groups.reduce((acc, g) => acc + g.length, 0);
    if (totalTiles !== 14) return null;

    // Check explicit 7 pairs
    if (groups.length === 7 && groups.every(g => g.length === 2)) {
      const allValidPairs = groups.every(g => {
        const a = toEffectiveTile(g[0], okey);
        const b = toEffectiveTile(g[1], okey);
        return a.isWild || b.isWild || (a.color === b.color && a.number === b.number);
      });
      if (allValidPairs) {
        return { valid: true, winType: 'pairs', melds: groups };
      }
    }

    // Check explicit standard melds
    if (groups.every(g => isValidSingleMeld(g, okey))) {
      return { valid: true, winType: 'standard', melds: groups };
    }

    return null;
  }

  /**
   * Master validation function when a player attempts to finish by discarding `discardTile`
   * leaving `remaining14` tiles.
   * Respects `declaredCifte` if player explicitly locked into going for pairs?
   * Note: In Turkish Okey, declaring Çifte doubles penalties; some tables require finishing with pairs
   * if you declared Çifte, while anyone can finish with 7 pairs even without declaring!
   * Let's enforce: if player declared Çifte, they must finish with 7 pairs; if not declared, they can
   * finish with EITHER standard melds OR 7 pairs!
   */
  function validateWinAttempt(remaining14, discardTile, okey, options) {
    const opts = options || {};
    if (!remaining14 || remaining14.length !== 14 || !discardTile) {
      return { valid: false, reason: 'El bitirmek için 14 taş ıstakada kalmalı ve 15. taş atılmalıdır.' };
    }

    const discardedOkey = isRealOkey(discardTile, okey);

    // First check explicit rack layout if provided
    if (opts.rackSlots) {
      const explicit = checkExplicitRackGroups(opts.rackSlots, discardTile.id, okey);
      if (explicit) {
        if (opts.declaredCifte && explicit.winType !== 'pairs') {
          return { valid: false, reason: 'Çifte gittiğini ilan ettiğin için sadece 7 çift ile bitebilirsin!' };
        }
        return {
          valid: true,
          winType: explicit.winType,
          discardedOkey: discardedOkey,
          melds: explicit.melds,
          penaltyPoints: computeWinPenalty(explicit.winType, discardedOkey)
        };
      }
    }

    // Check 7 pairs solver
    const pairsMelds = solveSevenPairs(remaining14, okey);
    if (pairsMelds) {
      return {
        valid: true,
        winType: 'pairs',
        discardedOkey: discardedOkey,
        melds: pairsMelds,
        penaltyPoints: computeWinPenalty('pairs', discardedOkey)
      };
    }

    if (opts.declaredCifte) {
      return { valid: false, reason: 'Çifte ilan edildi: 7 geçerli çift tamamlanmadı.' };
    }

    // Check Standard Sets & Runs solver
    const stdMelds = solveStandardMelds(remaining14, okey);
    if (stdMelds) {
      return {
        valid: true,
        winType: 'standard',
        discardedOkey: discardedOkey,
        melds: stdMelds,
        penaltyPoints: computeWinPenalty('standard', discardedOkey)
      };
    }

    return {
      valid: false,
      reason: 'Kalan 14 taş geçerli per/seri veya 7 çift oluşturmuyor.'
    };
  }

  function computeWinPenalty(winType, discardedOkey) {
    // Classic Turkish Okey scoring:
    // Normal: 2, Okey discard: 4, Pairs (Çifte): 4, Pairs + Okey discard: 8
    let base = winType === 'pairs' ? 4 : 2;
    if (discardedOkey) base *= 2;
    return base;
  }

  /**
   * Extracts maximum-weight non-overlapping 2-tile near-melds ("ikili eksik perler"):
   * - Same color consecutive (e.g. Mavi 7 - Mavi 8, or 12-13, or 13-1 if allowWrap)
   * - Distinct color same number (e.g. Siyah 3 - Kırmızı 3!)
   * - Same color 1-gap middle wait (e.g. Sarı 4 - Sarı 6)
   */
  function extractNearMeldTwoGroups(tiles, okey, allowWrap13To1) {
    const n = tiles.length;
    if (n < 2) return { twoGroups: [], singletons: tiles.slice() };

    const eff = tiles.map(t => toEffectiveTile(t, okey));
    const pairEdges = [];

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = eff[i];
        const b = eff[j];
        let weight = 0;
        let ordered = [tiles[i], tiles[j]];

        if (a.color === b.color) {
          const diff = Math.abs(a.number - b.number);
          if (diff === 1) {
            weight = 30;
            ordered = a.number < b.number ? [tiles[i], tiles[j]] : [tiles[j], tiles[i]];
          } else if (allowWrap13To1 && ((a.number === 13 && b.number === 1) || (a.number === 1 && b.number === 13))) {
            weight = 28;
            ordered = a.number === 13 ? [tiles[i], tiles[j]] : [tiles[j], tiles[i]];
          } else if (diff === 2) {
            weight = 18;
            ordered = a.number < b.number ? [tiles[i], tiles[j]] : [tiles[j], tiles[i]];
          } else if (allowWrap13To1 && ((a.number === 12 && b.number === 1) || (a.number === 1 && b.number === 12))) {
            weight = 16;
            ordered = a.number === 12 ? [tiles[i], tiles[j]] : [tiles[j], tiles[i]];
          }
        } else if (a.number === b.number) {
          // Different colors, exact same number (e.g. Siyah 3 + Kırmızı 3)!
          weight = 26;
          ordered = COLORS.indexOf(a.color) < COLORS.indexOf(b.color)
            ? [tiles[i], tiles[j]]
            : [tiles[j], tiles[i]];
        }

        if (weight > 0) {
          pairEdges.push({ i, j, weight, ordered });
        }
      }
    }

    pairEdges.sort((x, y) => y.weight - x.weight);

    // Exact maximum-weight matching via fast backtracking (n <= 22)
    let bestScore = -1;
    let bestChosen = [];

    function matchSearch(edgeIdx, usedMask, curScore, chosen) {
      if (curScore > bestScore) {
        bestScore = curScore;
        bestChosen = chosen.slice();
      }
      if (edgeIdx >= pairEdges.length) return;

      // Upper bound pruning: remaining unused tiles / 2 * max remaining edge weight
      let unusedTiles = 0;
      for (let k = 0; k < n; k++) {
        if (!(usedMask & (1 << k))) unusedTiles++;
      }
      const maxPossibleAdd = Math.floor(unusedTiles / 2) * pairEdges[edgeIdx].weight;
      if (curScore + maxPossibleAdd <= bestScore) return;

      for (let e = edgeIdx; e < pairEdges.length; e++) {
        const edge = pairEdges[e];
        const bitI = 1 << edge.i;
        const bitJ = 1 << edge.j;
        if ((usedMask & bitI) || (usedMask & bitJ)) continue;
        chosen.push(edge);
        matchSearch(e + 1, usedMask | bitI | bitJ, curScore + edge.weight, chosen);
        chosen.pop();
      }
    }

    matchSearch(0, 0, 0, []);

    const matchedIndices = new Set();
    const twoGroups = [];
    // Sort matched 2-tile groups cleanly: same-number sets & lower numbers nicely ordered
    bestChosen.sort((a, b) => {
      if (b.weight !== a.weight) return b.weight - a.weight;
      const ea = toEffectiveTile(a.ordered[0], okey);
      const eb = toEffectiveTile(b.ordered[0], okey);
      return ea.number - eb.number;
    });

    for (const edge of bestChosen) {
      matchedIndices.add(edge.i);
      matchedIndices.add(edge.j);
      twoGroups.push(edge.ordered);
    }

    const singletons = [];
    for (let k = 0; k < n; k++) {
      if (!matchedIndices.has(k)) singletons.push(tiles[k]);
    }

    singletons.sort((a, b) => {
      const ea = toEffectiveTile(a, okey);
      const eb = toEffectiveTile(b, okey);
      if (ea.color !== eb.color) return COLORS.indexOf(ea.color) - COLORS.indexOf(eb.color);
      return ea.number - eb.number;
    });

    return { twoGroups, singletons };
  }

  /**
   * Smart Rack Organizer ("Seri Diz"):
   * 1) Complete 3+ Melds (Runs & Sets)
   * 2) 2-Tile Near-Melds (e.g. Siyah 3 + Kırmızı 3, Mavi 7 + Mavi 8, Sarı 4 + Sarı 6) with empty gaps!
   * 3) Leftover isolated singletons left-aligned after a gap, keeping bottom-right corner free for drawn tiles!
   */
  function autoArrangeRackRuns(tiles, okey) {
    const pool = tiles.slice();
    const wildTiles = [];
    const normalTiles = [];

    for (const t of pool) {
      if (isRealOkey(t, okey)) {
        wildTiles.push(t);
      } else {
        normalTiles.push(t);
      }
    }

    const bestGroups = extractMaxConcreteMelds(normalTiles, okey);
    const usedIds = new Set();
    for (const g of bestGroups) {
      for (const t of g) usedIds.add(t.id);
    }

    let leftovers = normalTiles.filter(t => !usedIds.has(t.id));

    // Use wildcards to complete 2-tile near-melds into full 3-tile melds if possible
    while (wildTiles.length > 0) {
      let pairedIdx = -1;
      let secondIdx = -1;
      for (let i = 0; i < leftovers.length && pairedIdx === -1; i++) {
        for (let j = i + 1; j < leftovers.length; j++) {
          const candidate = [leftovers[i], leftovers[j], wildTiles[0]];
          if (isValidSingleMeld(candidate, okey)) {
            pairedIdx = i;
            secondIdx = j;
            break;
          }
        }
      }
      if (pairedIdx !== -1) {
        const w = wildTiles.shift();
        const b = leftovers.splice(secondIdx, 1)[0];
        const a = leftovers.splice(pairedIdx, 1)[0];
        bestGroups.push(orderMeldNicely([a, b, w], okey));
      } else {
        break;
      }
    }

    const orderedFullMelds = bestGroups.map(g => orderMeldNicely(g, okey));
    const near = extractNearMeldTwoGroups(leftovers, okey, true);

    return packGroupsIntoRackSlots(
      orderedFullMelds.concat(near.twoGroups),
      near.singletons.concat(wildTiles),
      30,
      15
    );
  }

  function orderMeldNicely(group, okey) {
    const eff = group.map(t => toEffectiveTile(t, okey));
    const wilds = eff.filter(e => e.isWild);
    const conc = eff.filter(e => !e.isWild);
    if (conc.length <= 1) return group.slice();

    // If all same number -> Set
    if (conc.every(c => c.number === conc[0].number)) {
      conc.sort((a, b) => COLORS.indexOf(a.color) - COLORS.indexOf(b.color));
      return [...conc.map(c => c.raw), ...wilds.map(w => w.raw)];
    }

    // Run: find fitting interval [start, end] and slot wildcards in the gaps!
    const n = group.length;
    for (let start = 1; start <= 15 - n; start++) {
      const end = start + n - 1;
      const byPos = new Map();
      const ones = [];
      let ok = true;
      for (const c of conc) {
        if (c.number === 1) {
          ones.push(c);
        } else if (c.number >= start && c.number <= end && !byPos.has(c.number)) {
          byPos.set(c.number, c.raw);
        } else {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      for (const one of ones) {
        if (start <= 14 && 14 <= end && !byPos.has(14) && start > 1) {
          byPos.set(14, one.raw);
        } else if (start <= 1 && 1 <= end && !byPos.has(1)) {
          byPos.set(1, one.raw);
        } else if (start <= 14 && 14 <= end && !byPos.has(14)) {
          byPos.set(14, one.raw);
        } else {
          ok = false;
        }
      }
      if (!ok) continue;
      const out = [];
      let wIdx = 0;
      for (let p = start; p <= end; p++) {
        if (byPos.has(p)) out.push(byPos.get(p));
        else if (wIdx < wilds.length) out.push(wilds[wIdx++].raw);
      }
      if (out.length === n) return out;
    }

    return group.slice();
  }

  function popcount32(x) {
    x = x - ((x >>> 1) & 0x55555555);
    x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
    return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
  }

  function extractMaxConcreteMelds(normalTiles, okey) {
    // Generate all valid concrete-only runs (length 3..8) and sets (length 3..4), then pick max tile cover
    const eff = normalTiles.map(t => toEffectiveTile(t, okey));
    const n = eff.length;
    const rawCandidates = [];

    // Candidate Sets (by number)
    for (let num = 1; num <= 13; num++) {
      const byColor = new Map();
      for (let i = 0; i < n; i++) {
        if (eff[i].number === num && !byColor.has(eff[i].color)) {
          byColor.set(eff[i].color, i);
        }
      }
      const idxs = Array.from(byColor.values());
      if (idxs.length >= 3) {
        if (idxs.length === 4) {
          rawCandidates.push(idxs);
          for (let drop = 0; drop < 4; drop++) {
            rawCandidates.push(idxs.filter((_, k) => k !== drop));
          }
        } else {
          rawCandidates.push(idxs);
        }
      }
    }

    // Candidate Runs (by color)
    for (const col of COLORS) {
      const byPos = new Map();
      for (let i = 0; i < n; i++) {
        if (eff[i].color === col) {
          if (!byPos.has(eff[i].number)) byPos.set(eff[i].number, []);
          byPos.get(eff[i].number).push(i);
          if (eff[i].number === 1) {
            if (!byPos.has(14)) byPos.set(14, []);
            byPos.get(14).push(i);
          }
        }
      }
      for (let start = 1; start <= 12; start++) {
        for (let end = start + 2; end <= Math.min(14, start + 7); end++) {
          const runIdxs = [];
          let usedLocalMask = 0;
          let ok = true;
          for (let p = start; p <= end; p++) {
            const list = byPos.get(p);
            const pick = list ? list.find(idx => (usedLocalMask & (1 << idx)) === 0) : undefined;
            if (pick === undefined) {
              ok = false;
              break;
            }
            usedLocalMask |= (1 << pick);
            runIdxs.push(pick);
          }
          if (ok) rawCandidates.push(runIdxs);
        }
      }
    }

    if (rawCandidates.length === 0) return [];

    // Precompute bitmasks, deduplicate identical index masks, and sort larger melds first
    const seenMasks = new Set();
    const candidates = [];
    for (const idxs of rawCandidates) {
      let mask = 0;
      for (let k = 0; k < idxs.length; k++) mask |= (1 << idxs[k]);
      if (!seenMasks.has(mask)) {
        seenMasks.add(mask);
        candidates.push({ idxs, mask, len: idxs.length });
      }
    }
    candidates.sort((a, b) => b.len - a.len);

    // Precompute suffix union masks for O(1) admissible branch-and-bound pruning
    const suffixMasks = new Int32Array(candidates.length + 1);
    for (let i = candidates.length - 1; i >= 0; i--) {
      suffixMasks[i] = suffixMasks[i + 1] | candidates[i].mask;
    }

    const maxAchievable = popcount32(suffixMasks[0]);
    let bestCoverCount = 0;
    let bestPick = [];

    function search(cIdx, usedMask, currentPick, coveredCount) {
      if (coveredCount > bestCoverCount) {
        bestCoverCount = coveredCount;
        bestPick = currentPick.slice();
      }
      if (cIdx >= candidates.length || bestCoverCount >= maxAchievable) return;

      // Exact O(1) bitmask upper-bound pruning
      const remainingPossible = popcount32(suffixMasks[cIdx] & ~usedMask);
      if (coveredCount + remainingPossible <= bestCoverCount) return;

      for (let i = cIdx; i < candidates.length; i++) {
        const cand = candidates[i];
        if ((usedMask & cand.mask) !== 0) continue;

        if (coveredCount + popcount32(suffixMasks[i] & ~usedMask) <= bestCoverCount) break;

        currentPick.push(cand.idxs);
        search(i + 1, usedMask | cand.mask, currentPick, coveredCount + cand.len);
        currentPick.pop();
        if (bestCoverCount >= maxAchievable) return;
      }
    }

    search(0, 0, [], 0);
    return bestPick.map(idxs => idxs.map(i => normalTiles[i]));
  }

  /**
   * Smart Rack Organizer ("Çift Diz"):
   * Groups exact pairs together with spaces, followed by singletons and wildcards.
   */
  function autoArrangeRackPairs(tiles, okey) {
    const wilds = [];
    const buckets = new Map();

    for (const t of tiles) {
      if (isRealOkey(t, okey)) {
        wilds.push(t);
        continue;
      }
      const eff = toEffectiveTile(t, okey);
      const key = eff.color + '_' + eff.number;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(t);
    }

    const pairs = [];
    const singles = [];

    for (const list of buckets.values()) {
      let i = 0;
      while (i + 1 < list.length) {
        pairs.push([list[i], list[i + 1]]);
        i += 2;
      }
      if (i < list.length) singles.push(list[i]);
    }

    singles.sort((a, b) => {
      const ea = toEffectiveTile(a, okey);
      const eb = toEffectiveTile(b, okey);
      if (ea.color !== eb.color) return COLORS.indexOf(ea.color) - COLORS.indexOf(eb.color);
      return ea.number - eb.number;
    });

    // Pair wildcards with top singletons if helpful
    while (wilds.length > 0 && singles.length > 0) {
      pairs.push([singles.shift(), wilds.shift()]);
    }
    while (wilds.length >= 2) {
      pairs.push([wilds.shift(), wilds.shift()]);
    }

    return packGroupsIntoRackSlots(pairs, [...singles, ...wilds], 30, 15);
  }

  function packGroupsIntoRackSlots(groups, leftovers, totalSlotsArg, colsArg) {
    const totalSlots = totalSlotsArg || 30;
    const cols = colsArg || 15;
    const slots = new Array(totalSlots).fill(null);
    let row = 0;
    let col = 0;

    for (const grp of groups) {
      // Never split a group across row 0 -> row 1 boundary if row 1 can fit it cleanly
      if (row === 0 && col > 0 && col + grp.length > cols) {
        row = 1;
        col = 0;
      }
      for (const tile of grp) {
        let placed = false;
        while (row < 2) {
          if (col < cols) {
            slots[row * cols + col] = tile;
            col++;
            placed = true;
            break;
          } else {
            row++;
            col = 0;
          }
        }
        if (!placed) {
          const emptyIdx = slots.indexOf(null);
          if (emptyIdx !== -1) slots[emptyIdx] = tile;
        }
      }
      // Leave 1 empty gap slot after each group
      if (row < 2 && col > 0 && col < cols) {
        col++;
      }
    }

    // Place isolated singletons LEFT-aligned on row 1 (or after current group gap on row 1),
    // leaving the far bottom-right corner slots empty so drawn tiles never appear in the middle!
    if (leftovers.length > 0) {
      if (row === 0) {
        row = 1;
        col = 0;
      }
      for (const t of leftovers) {
        let idx = row < 2 && col < cols ? row * cols + col : -1;
        if (idx < 0 || idx >= totalSlots || slots[idx] !== null) {
          // Find first empty slot that isn't the very last draw corner unless necessary
          idx = slots.findIndex((v, sIdx) => v === null && sIdx < totalSlots - 1);
          if (idx === -1) idx = slots.indexOf(null);
        } else {
          col++;
        }
        if (idx !== -1) slots[idx] = t;
      }
    }

    return slots;
  }

  /**
   * Initializes a new round state for N players (2, 3, or 4).
   */
  function dealNewRound(players, dealerIndex, roundNumber) {
    const numPlayers = players.length;
    let deck = shuffle(createFullDeck());

    // Pick first non-false-joker tile from top as Gösterge
    let gostergeIdx = deck.findIndex(t => !t.isFalseJoker);
    const gosterge = deck.splice(gostergeIdx, 1)[0];
    const okey = computeOkeyFromGosterge(gosterge);

    const starterIndex = (dealerIndex + 1) % numPlayers;
    const hands = [];
    const discards = [];

    for (let i = 0; i < numPlayers; i++) {
      const count = i === starterIndex ? 15 : 14;
      hands.push(deck.splice(0, count));
      discards.push([]);
    }

    return {
      roundNumber: roundNumber || 1,
      dealerIndex: dealerIndex,
      turnIndex: starterIndex,
      phase: 'discard', // starter already has 15 tiles, so starts in 'discard' phase!
      firstTurnFlags: new Array(numPlayers).fill(true),
      gostergeClaimedBy: null,
      declaredCifte: new Array(numPlayers).fill(false),
      gosterge: gosterge,
      okey: okey,
      deck: deck, // remaining draw pile
      hands: hands,
      discards: discards,
      winnerIndex: null,
      winResult: null,
      isDraw: false
    };
  }

  global.OkeyEngine = {
    COLORS,
    COLOR_NAMES_TR,
    shuffle,
    createFullDeck,
    computeOkeyFromGosterge,
    isRealOkey,
    isGostergeMatch,
    toEffectiveTile,
    isValidSingleMeld,
    solveSevenPairs,
    solveStandardMelds,
    validateWinAttempt,
    computeWinPenalty,
    autoArrangeRackRuns,
    autoArrangeRackPairs,
    extractMaxConcreteMelds,
    extractNearMeldTwoGroups,
    packGroupsIntoRackSlots,
    dealNewRound
  };
})(typeof window !== 'undefined' ? window : globalThis);
