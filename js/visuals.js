/**
 * Visual FX Module:
 * 1. Dynamic SVG Drink & Food Illustrations (liquid drains down glass / crescent bite marks chomp food!)
 * 2. Smooth Tile Draw & Discard Flight Animations with Unlockable Throw Cosmetics
 */
(function (global) {
  'use strict';

  let svgMaskSeq = 1;

  /**
   * Generates an interactive SVG string showing realistic depletion:
   * - Drinks: liquid level physically drops inside the glass/cup, steam fades as it empties.
   * - Foods: actual semicircular bite cutouts chomp into the illustration step-by-step (or seeds deplete on plate).
   */
  function renderConsumableSVG(treatId, remaining, total) {
    svgMaskSeq = (svgMaskSeq % 100000) + 1;
    const uid = 'm' + svgMaskSeq;
    const ratio = Math.max(0, Math.min(1, remaining / Math.max(1, total)));
    const bitesTaken = Math.max(0, total - remaining);

    // --- DRINKS ---
    if (treatId === 'cay' || treatId === 'oralet') {
      const liqColor = treatId === 'cay' ? '#b91c1c' : '#fb923c';
      const liqTop = treatId === 'cay' ? '#ef4444' : '#fdba74';
      // Glass height spans y=10..41 (31px)
      const fillH = Math.round(29 * ratio);
      const fillY = 41 - fillH;
      const steam = ratio > 0.35
        ? `<path d="M18 7 Q16 3 19 1 M25 7 Q27 3 24 1" stroke="rgba(255,255,255,0.6)" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
        : '';
      return `
        <svg viewBox="0 0 44 48" width="40" height="44" class="treat-svg">
          <defs>
            <clipPath id="${uid}">
              <path d="M12 10 Q16 24 14 39 Q14 42 22 42 Q30 42 30 39 Q28 24 32 10 Z"/>
            </clipPath>
          </defs>
          ${steam}
          <ellipse cx="22" cy="43" rx="13" ry="3" fill="#dc2626" stroke="#fca5a5" stroke-width="1"/>
          <g clip-path="url(#${uid})">
            <rect x="8" y="9" width="28" height="35" fill="rgba(255,255,255,0.14)"/>
            ${fillH > 0 ? `<rect x="8" y="${fillY}" width="28" height="${fillH + 2}" fill="${liqColor}"/>
            <ellipse cx="22" cy="${fillY}" rx="10" ry="2" fill="${liqTop}"/>` : ''}
          </g>
          <path d="M12 10 Q16 24 14 39 Q14 42 22 42 Q30 42 30 39 Q28 24 32 10 Z" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.6"/>
          <path d="M15 13 Q17 24 16 36" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" fill="none"/>
        </svg>`;
    }

    if (treatId === 'demlik') {
      const fillH = Math.round(22 * ratio);
      const fillY = 39 - fillH;
      return `
        <svg viewBox="0 0 48 48" width="42" height="44" class="treat-svg">
          <defs>
            <clipPath id="${uid}"><ellipse cx="23" cy="29" rx="12" ry="11"/></clipPath>
          </defs>
          <path d="M34 25 Q42 20 43 15" stroke="#cbd5e1" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M12 22 Q5 24 8 33 Q10 36 13 34" stroke="#94a3b8" stroke-width="2.5" fill="none"/>
          <g clip-path="url(#${uid})">
            <rect x="10" y="17" width="26" height="24" fill="rgba(226,232,240,0.25)"/>
            ${fillH > 0 ? `<rect x="10" y="${fillY}" width="26" height="${fillH + 2}" fill="#991b1b"/>` : ''}
          </g>
          <ellipse cx="23" cy="29" rx="12" ry="11" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
          <ellipse cx="23" cy="17" rx="7" ry="2.5" fill="#cbd5e1"/>
          <circle cx="23" cy="14" r="2" fill="#f59e0b"/>
        </svg>`;
    }

    if (treatId === 'kahve') {
      const fillH = Math.round(18 * ratio);
      const fillY = 38 - fillH;
      return `
        <svg viewBox="0 0 44 48" width="40" height="44" class="treat-svg">
          <defs>
            <clipPath id="${uid}"><path d="M11 18 L14 37 Q22 40 30 37 L33 18 Z"/></clipPath>
          </defs>
          <ellipse cx="22" cy="40" rx="13" ry="3" fill="#e2e8f0"/>
          <path d="M32 22 Q39 22 38 28 Q37 33 31 32" fill="none" stroke="#f8fafc" stroke-width="2.2"/>
          <g clip-path="url(#${uid})">
            <rect x="10" y="18" width="24" height="22" fill="rgba(255,255,255,0.2)"/>
            ${fillH > 0 ? `<rect x="10" y="${fillY}" width="24" height="${fillH + 2}" fill="#451a03"/>
            <rect x="10" y="${fillY}" width="24" height="3" fill="#92400e"/>` : ''}
          </g>
          <path d="M11 18 L14 37 Q22 40 30 37 L33 18 Z" fill="none" stroke="#f8fafc" stroke-width="1.8"/>
        </svg>`;
    }

    if (treatId === 'ayran' || treatId === 'limonata' || treatId === 'salgam') {
      const colors = {
        ayran: { body: '#f8fafc', top: '#ffffff' },
        limonata: { body: '#facc15', top: '#fef08a' },
        salgam: { body: '#7f1d1d', top: '#b91c1c' }
      }[treatId];
      const fillH = Math.round(28 * ratio);
      const fillY = 41 - fillH;
      return `
        <svg viewBox="0 0 44 48" width="40" height="44" class="treat-svg">
          <defs>
            <clipPath id="${uid}"><path d="M12 11 L15 41 L29 41 L32 11 Z"/></clipPath>
          </defs>
          <g clip-path="url(#${uid})">
            <rect x="10" y="11" width="24" height="31" fill="rgba(255,255,255,0.13)"/>
            ${fillH > 0 ? `<rect x="10" y="${fillY}" width="24" height="${fillH + 2}" fill="${colors.body}"/>
            <ellipse cx="22" cy="${fillY}" rx="10" ry="2.2" fill="${colors.top}"/>` : ''}
          </g>
          <path d="M12 11 L15 41 L29 41 L32 11 Z" fill="none" stroke="rgba(255,255,255,0.78)" stroke-width="1.7"/>
        </svg>`;
    }

    // --- FOODS WITH BITE CUTOUT MASKS ---
    const biteCircles = [
      { cx: 34, cy: 14, r: 9 },
      { cx: 36, cy: 29, r: 10 },
      { cx: 14, cy: 13, r: 9 },
      { cx: 12, cy: 31, r: 10 }
    ].slice(0, bitesTaken);

    const maskDef = `
      <mask id="${uid}">
        <rect x="0" y="0" width="48" height="48" fill="white"/>
        ${biteCircles.map(b => `<circle cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="black"/>`).join('')}
      </mask>`;

    if (treatId === 'simit') {
      return `
        <svg viewBox="0 0 48 48" width="42" height="42" class="treat-svg">
          <defs>${maskDef}</defs>
          <g mask="url(#${uid})">
            <circle cx="24" cy="24" r="17" fill="none" stroke="#b45309" stroke-width="9"/>
            <circle cx="24" cy="24" r="17" fill="none" stroke="#f59e0b" stroke-width="6" stroke-dasharray="5 3"/>
            <circle cx="24" cy="9" r="1.2" fill="#fef3c7"/>
            <circle cx="36" cy="17" r="1.2" fill="#fef3c7"/>
            <circle cx="37" cy="29" r="1.2" fill="#fef3c7"/>
            <circle cx="24" cy="39" r="1.2" fill="#fef3c7"/>
            <circle cx="11" cy="28" r="1.2" fill="#fef3c7"/>
            <circle cx="12" cy="16" r="1.2" fill="#fef3c7"/>
          </g>
        </svg>`;
    }

    if (treatId === 'tost') {
      return `
        <svg viewBox="0 0 48 48" width="42" height="42" class="treat-svg">
          <defs>${maskDef}</defs>
          <g mask="url(#${uid})">
            <rect x="8" y="10" width="32" height="28" rx="5" fill="#d97706" stroke="#92400e" stroke-width="2"/>
            <path d="M10 24 L38 24" stroke="#facc15" stroke-width="3.5"/>
            <path d="M14 14 L22 34 M22 14 L30 34 M30 14 L36 30" stroke="#78350f" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
          </g>
        </svg>`;
    }

    if (treatId === 'lahmacun') {
      return `
        <svg viewBox="0 0 48 48" width="42" height="42" class="treat-svg">
          <defs>${maskDef}</defs>
          <g mask="url(#${uid})">
            <circle cx="24" cy="24" r="18" fill="#eab308" stroke="#a16207" stroke-width="2"/>
            <circle cx="24" cy="24" r="15" fill="#b91c1c"/>
            <circle cx="19" cy="19" r="1.6" fill="#22c55e"/>
            <circle cx="28" cy="22" r="1.6" fill="#22c55e"/>
            <circle cx="22" cy="29" r="1.6" fill="#22c55e"/>
            <circle cx="27" cy="16" r="1.4" fill="#fde047"/>
          </g>
        </svg>`;
    }

    if (treatId === 'durum' || treatId === 'cigkofte') {
      const fillCol = treatId === 'durum' ? '#991b1b' : '#7c2d12';
      return `
        <svg viewBox="0 0 48 48" width="42" height="42" class="treat-svg">
          <defs>${maskDef}</defs>
          <g mask="url(#${uid})">
            <g transform="rotate(-28 24 24)">
              <rect x="15" y="6" width="18" height="36" rx="7" fill="#f3e3ba" stroke="#b4853e" stroke-width="1.8"/>
              <ellipse cx="24" cy="9" rx="7" ry="3.5" fill="${fillCol}"/>
              <circle cx="22" cy="9" r="1.4" fill="#22c55e"/>
              <rect x="15" y="24" width="18" height="16" rx="4" fill="#e2e8f0" opacity="0.85"/>
            </g>
          </g>
        </svg>`;
    }

    if (treatId === 'baklava' || treatId === 'kunefe') {
      const isKunefe = treatId === 'kunefe';
      return `
        <svg viewBox="0 0 48 48" width="42" height="42" class="treat-svg">
          <defs>${maskDef}</defs>
          <g mask="url(#${uid})">
            ${isKunefe
              ? `<circle cx="24" cy="25" r="17" fill="#d97706" stroke="#cbd5e1" stroke-width="2.5"/>
                 <circle cx="24" cy="25" r="5.5" fill="#4ade80"/>`
              : `<polygon points="24,7 41,24 24,41 7,24" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
                 <ellipse cx="24" cy="24" rx="5" ry="3.5" fill="#22c55e"/>`}
          </g>
        </svg>`;
    }

    // Çekirdek / Kuruyemiş plate: individual seeds disappear as you click!
    const seedCoords = [
      [17, 18], [24, 16], [31, 19], [20, 24], [28, 25],
      [16, 29], [24, 31], [31, 29], [24, 22], [19, 14]
    ];
    const visibleSeeds = Math.max(1, Math.ceil(seedCoords.length * ratio));
    const seedColor = treatId === 'cekirdek' ? '#334155' : '#d97706';
    return `
      <svg viewBox="0 0 48 48" width="42" height="42" class="treat-svg">
        <ellipse cx="24" cy="26" rx="18" ry="13" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
        <ellipse cx="24" cy="26" rx="13" ry="9" fill="#e2e8f0"/>
        ${seedCoords.slice(0, visibleSeeds).map(([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2" transform="rotate(${(x * 17) % 180} ${x} ${y})" fill="${seedColor}" stroke="#fef3c7" stroke-width="0.6"/>`
        ).join('')}
      </svg>`;
  }

  /**
   * Animates a tile flying across the screen for Draw (deck/discard -> player) or Discard (player -> discard pile),
   * styled according to `throwAnimId` ('standard'|'spin'|'slam'|'gold_trail'|'fireball'|'ice_glide'|'lightning_warp').
   */
  function animateTileFlight(opts) {
    const { fromRect, toRect, tileHtml, faceDown, throwAnimId } = opts;
    if (!fromRect || !toRect) return;

    const animStyle = throwAnimId || 'standard';
    const el = document.createElement('div');
    el.className = 'flying-tile-fx anim-' + animStyle;

    if (faceDown || !tileHtml) {
      // Plain clean tile back (no star symbol!) for opponent secret draws
      el.innerHTML = `<div class="okey-tile plain-tile-back" style="width:42px;height:60px"></div>`;
    } else {
      el.innerHTML = tileHtml;
      const inner = el.firstElementChild;
      if (inner) {
        inner.style.width = '44px';
        inner.style.height = '62px';
      }
    }

    const startX = fromRect.left + fromRect.width / 2 - 22;
    const startY = fromRect.top + fromRect.height / 2 - 31;
    const endX = toRect.left + toRect.width / 2 - 22;
    const endY = toRect.top + toRect.height / 2 - 31;

    el.style.left = startX + 'px';
    el.style.top = startY + 'px';
    document.body.appendChild(el);

    const dx = endX - startX;
    const dy = endY - startY;

    let duration = faceDown ? 210 : 300;
    let endTransform = `translate(${dx}px, ${dy}px) scale(1)`;

    if (animStyle === 'spin') {
      duration = 430;
      endTransform = `translate(${dx}px, ${dy}px) rotate(360deg) scale(1)`;
    } else if (animStyle === 'slam') {
      duration = 390;
      el.style.transform = 'translate(0px, -24px) scale(1.38)';
      endTransform = `translate(${dx}px, ${dy}px) scale(1)`;
    } else if (animStyle === 'lightning_warp') {
      duration = 250;
      endTransform = `translate(${dx}px, ${dy}px) scale(1.06)`;
    }

    el.style.transition = `transform ${duration}ms cubic-bezier(0.2, 0.85, 0.32, 1), opacity ${duration}ms ease`;

    // Trail particles along path for themed throw cosmetics!
    const trailChar = {
      gold_trail: '✨',
      fireball: '🔥',
      ice_glide: '❄️',
      lightning_warp: '⚡'
    }[animStyle];

    if (trailChar) {
      [0.25, 0.55, 0.82].forEach((step, idx) => {
        setTimeout(() => {
          const p = document.createElement('div');
          p.className = 'tile-trail-particle';
          p.textContent = trailChar;
          p.style.left = (startX + dx * step + 12) + 'px';
          p.style.top = (startY + dy * step + 18) + 'px';
          document.body.appendChild(p);
          setTimeout(() => p.remove(), 460);
        }, idx * 70);
      });
    }

    requestAnimationFrame(() => {
      el.style.transform = endTransform;
    });

    setTimeout(() => {
      el.remove();
      if (animStyle === 'slam' || trailChar) {
        const ring = document.createElement('div');
        ring.className = 'tile-impact-ring impact-' + animStyle;
        ring.style.left = (endX + 22) + 'px';
        ring.style.top = (endY + 31) + 'px';
        document.body.appendChild(ring);
        setTimeout(() => ring.remove(), 450);
      }
    }, duration + 20);
  }

  global.OkeyVisuals = {
    renderConsumableSVG,
    animateTileFlight
  };
})(typeof window !== 'undefined' ? window : globalThis);
