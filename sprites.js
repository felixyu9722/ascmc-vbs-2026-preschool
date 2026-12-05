/* ==========================================================================
   VBS 2026 Custom Storybook Illustrated SVG Clipart & Jigsaw Path Library
   Zero OS system emojis! Combines bespoke warm storybook vector characters
   with local 3D clay/plush icons (`icons/*.png`).
   ========================================================================== */

window.VBSSprites = (() => {
  'use strict';

  // Helper to render local 3D Fluent clay/plush PNG icon
  function icon3d(name, alt = '', cls = 'icon-3d') {
    return `<img src="icons/${name}.png" alt="${alt}" class="${cls}" draggable="false" />`;
  }

  // Hand-crafted Kawaii Storybook SVGs
  const SVG = {
    // Smiling Chibi Jesus with Open Welcoming Arms
    jesus: `
      <svg viewBox="0 0 180 190" class="svg-sprite sprite-jesus" aria-hidden="true">
        <defs>
          <radialGradient id="haloGrad" cx="50%" cy="42%" r="48%">
            <stop offset="0%" stop-color="#fff7b2" stop-opacity="0.95"/>
            <stop offset="70%" stop-color="#ffd43b" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#ffd43b" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="robeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#f1ede4"/>
          </linearGradient>
        </defs>
        <circle cx="90" cy="72" r="64" fill="url(#haloGrad)"/>
        <!-- Back Wavy Hair -->
        <path d="M52,58 C42,78 44,106 56,116 L124,116 C136,106 138,78 128,58 C122,36 58,36 52,58 Z" fill="#6b3e26" stroke="#4a2816" stroke-width="3.5"/>
        <!-- Open Welcoming Arms & White Robe -->
        <path d="M22,112 C34,98 56,102 68,108 L112,108 C124,102 146,98 158,112 C164,120 156,132 144,129 L122,124 L130,176 C130,181 125,184 118,184 L62,184 C55,184 50,181 50,176 L58,124 L36,129 C24,132 16,120 22,112 Z" fill="url(#robeGrad)" stroke="#d6cfc2" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Hands -->
        <circle cx="20" cy="120" r="10" fill="#ffdfc4" stroke="#d49e7a" stroke-width="2.5"/>
        <circle cx="160" cy="120" r="10" fill="#ffdfc4" stroke="#d49e7a" stroke-width="2.5"/>
        <!-- Warm Red Sash -->
        <path d="M66,108 L84,108 L118,176 L98,178 Z" fill="#e6495c" stroke="#b82e3f" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Head & Kind Face -->
        <circle cx="90" cy="70" r="33" fill="#ffdfc4" stroke="#d49e7a" stroke-width="3"/>
        <!-- Front Hair Wave -->
        <path d="M56,64 C62,42 82,36 90,44 C98,36 118,42 124,64 C114,54 100,52 90,57 C80,52 66,54 56,64 Z" fill="#7c482b" stroke="#4a2816" stroke-width="3" stroke-linejoin="round"/>
        <!-- Gentle Beard & Smile -->
        <path d="M62,78 C64,96 76,105 90,105 C104,105 116,96 118,78 C111,86 102,88 90,88 C78,88 69,86 62,78 Z" fill="#7c482b" stroke="#4a2816" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Happy Curved Eyes -->
        <path d="M74,69 Q79,63 84,69" fill="none" stroke="#3b2314" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M96,69 Q101,63 106,69" fill="none" stroke="#3b2314" stroke-width="3.4" stroke-linecap="round"/>
        <!-- Rosy Cheeks -->
        <ellipse cx="70" cy="76" rx="5.5" ry="3.5" fill="#ff8fa3" opacity="0.7"/>
        <ellipse cx="110" cy="76" rx="5.5" ry="3.5" fill="#ff8fa3" opacity="0.7"/>
        <!-- Warm Smile -->
        <path d="M82,81 Q90,89 98,81" fill="#ffffff" stroke="#3b2314" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`,

    // Happy Preschool Boy & Girl Pair
    kidsPair: `
      <svg viewBox="0 0 210 165" class="svg-sprite sprite-kids" aria-hidden="true">
        <!-- Boy (Left) -->
        <g transform="translate(8,12)">
          <path d="M22,92 C22,74 72,74 72,92 L76,138 L18,138 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="16" cy="96" r="8.5" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
          <circle cx="78" cy="96" r="8.5" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
          <circle cx="47" cy="54" r="29" fill="#ffe0c4" stroke="#d49e7a" stroke-width="3"/>
          <path d="M18,52 C18,26 76,26 76,52 C66,42 54,40 47,44 C38,39 26,42 18,52 Z" fill="#4a2c18" stroke="#2e1a0d" stroke-width="2.5"/>
          <circle cx="37" cy="55" r="3.6" fill="#2b1d12"/>
          <circle cx="57" cy="55" r="3.6" fill="#2b1d12"/>
          <ellipse cx="30" cy="62" rx="5" ry="3.2" fill="#ff8fa3" opacity="0.75"/>
          <ellipse cx="64" cy="62" rx="5" ry="3.2" fill="#ff8fa3" opacity="0.75"/>
          <path d="M39,64 Q47,73 55,64" fill="none" stroke="#2b1d12" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- Girl (Right) -->
        <g transform="translate(104,14)">
          <circle cx="16" cy="52" r="11" fill="#3d2314"/>
          <circle cx="80" cy="52" r="11" fill="#3d2314"/>
          <path d="M22,92 C24,74 72,74 74,92 L80,136 L16,136 Z" fill="#ff6b8b" stroke="#d63b5e" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="15" cy="95" r="8.5" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
          <circle cx="81" cy="95" r="8.5" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
          <circle cx="48" cy="54" r="28" fill="#ffe0c4" stroke="#d49e7a" stroke-width="3"/>
          <path d="M20,52 C20,25 76,25 76,52 C66,41 30,41 20,52 Z" fill="#3d2314"/>
          <circle cx="24" cy="46" r="5" fill="#ffd43b" stroke="#d99b00" stroke-width="2"/>
          <circle cx="72" cy="46" r="5" fill="#ffd43b" stroke="#d99b00" stroke-width="2"/>
          <circle cx="38" cy="55" r="3.6" fill="#2b1d12"/>
          <circle cx="58" cy="55" r="3.6" fill="#2b1d12"/>
          <ellipse cx="31" cy="62" rx="5" ry="3.2" fill="#ff8fa3" opacity="0.75"/>
          <ellipse cx="65" cy="62" rx="5" ry="3.2" fill="#ff8fa3" opacity="0.75"/>
          <path d="M40,64 Q48,73 56,64" fill="none" stroke="#2b1d12" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>`,

    // Single Cute Child Walking (for Day 2 Cross Bridge)
    singleChild: `
      <svg viewBox="0 0 110 145" class="svg-sprite sprite-child" aria-hidden="true">
        <ellipse cx="55" cy="134" rx="26" ry="7" fill="rgba(0,0,0,0.16)"/>
        <path d="M30,86 C30,68 80,68 80,86 L84,126 L26,126 Z" fill="#4ade80" stroke="#16a34a" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="23" cy="92" r="8.5" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
        <circle cx="87" cy="92" r="8.5" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
        <circle cx="55" cy="48" r="29" fill="#ffe0c4" stroke="#d49e7a" stroke-width="3"/>
        <path d="M26,46 C26,20 84,20 84,46 C72,35 38,35 26,46 Z" fill="#4a2c18" stroke="#2e1a0d" stroke-width="2.5"/>
        <circle cx="45" cy="50" r="3.8" fill="#2b1d12"/>
        <circle cx="65" cy="50" r="3.8" fill="#2b1d12"/>
        <ellipse cx="37" cy="57" rx="5" ry="3.2" fill="#ff8fa3" opacity="0.8"/>
        <ellipse cx="73" cy="57" rx="5" ry="3.2" fill="#ff8fa3" opacity="0.8"/>
        <path d="M46,59 Q55,68 64,59" fill="none" stroke="#2b1d12" stroke-width="3" stroke-linecap="round"/>
      </svg>`,

    // Glowing Golden Wooden Cross Clipart
    goldenCross: `
      <svg viewBox="0 0 120 140" class="svg-sprite" aria-hidden="true">
        <defs>
          <linearGradient id="crossGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffe875"/>
            <stop offset="55%" stop-color="#f59f00"/>
            <stop offset="100%" stop-color="#c97100"/>
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="46" fill="#fff3a8" opacity="0.55"/>
        <rect x="46" y="12" width="28" height="116" rx="9" fill="url(#crossGold)" stroke="#ffffff" stroke-width="4.5"/>
        <rect x="18" y="38" width="84" height="26" rx="9" fill="url(#crossGold)" stroke="#ffffff" stroke-width="4.5"/>
      </svg>`,

    // Illustrated Holy Bible with Golden Cross Cover
    holyBible: `
      <svg viewBox="0 0 130 130" class="svg-sprite" aria-hidden="true">
        <rect x="24" y="16" width="82" height="98" rx="14" fill="#c93b47" stroke="#ffffff" stroke-width="4.5"/>
        <rect x="30" y="16" width="10" height="98" fill="#9e2631"/>
        <path d="M32,106 L102,106 C102,112 98,114 92,114 L32,114 Z" fill="#fff8e7"/>
        <rect x="63" y="36" width="12" height="46" rx="4" fill="#ffd43b"/>
        <rect x="49" y="49" width="40" height="11" rx="4" fill="#ffd43b"/>
      </svg>`,

    // Cute Noah's Ark Clipart
    noahsArk: `
      <svg viewBox="0 0 140 130" class="svg-sprite" aria-hidden="true">
        <path d="M20,42 Q70,6 120,42" fill="none" stroke="#ff6b8b" stroke-width="7" stroke-linecap="round"/>
        <path d="M26,48 Q70,16 114,48" fill="none" stroke="#ffd43b" stroke-width="7" stroke-linecap="round"/>
        <path d="M32,54 Q70,26 108,54" fill="none" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/>
        <rect x="38" y="48" width="64" height="34" rx="8" fill="#deb887" stroke="#8b5a2b" stroke-width="3.5"/>
        <polygon points="30,52 70,28 110,52" fill="#e6495c" stroke="#9e2631" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M16,76 L124,76 C116,104 96,112 70,112 C44,112 24,104 16,76 Z" fill="#a06735" stroke="#6e431d" stroke-width="4" stroke-linejoin="round"/>
        <path d="M10,112 Q35,102 60,112 T110,112 T132,112" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>
      </svg>`,

    // Cute Glowing Footprints (for Day 2 Bridge)
    footprints: `
      <svg viewBox="0 0 90 90" class="svg-sprite" aria-hidden="true">
        <g fill="#ffe066" stroke="#c97a00" stroke-width="2.5">
          <ellipse cx="30" cy="54" rx="11" ry="18" transform="rotate(-10 30 54)"/>
          <circle cx="21" cy="30" r="4"/><circle cx="29" cy="27" r="4.2"/><circle cx="38" cy="30" r="3.8"/>
          <ellipse cx="60" cy="40" rx="11" ry="18" transform="rotate(10 60 40)"/>
          <circle cx="52" cy="17" r="3.8"/><circle cx="61" cy="14" r="4.2"/><circle cx="69" cy="18" r="4"/>
        </g>
      </svg>`,

    // Cute Fluffy Lamb Vector (with expressive eyes, great for silhouette & animated sheep!)
    fluffyLamb: `
      <svg viewBox="0 0 130 120" class="svg-sprite" aria-hidden="true">
        <rect x="38" y="84" width="9" height="24" rx="4.5" fill="#5c4332"/>
        <rect x="54" y="86" width="9" height="24" rx="4.5" fill="#422f22"/>
        <rect x="74" y="86" width="9" height="24" rx="4.5" fill="#422f22"/>
        <rect x="88" y="84" width="9" height="24" rx="4.5" fill="#5c4332"/>
        <path d="M36,44 C26,38 18,52 26,64 C18,74 30,90 44,86 C54,94 76,94 86,86 C102,90 112,74 104,62 C112,48 98,34 84,40 C74,30 48,30 36,44 Z" fill="#ffffff" stroke="#dce4ec" stroke-width="4"/>
        <ellipse cx="88" cy="54" rx="18" ry="16" fill="#ffe4cc" stroke="#cfa17e" stroke-width="3"/>
        <ellipse cx="72" cy="48" rx="9" ry="5" transform="rotate(-25 72 48)" fill="#f7c6a3"/>
        <ellipse cx="104" cy="48" rx="9" ry="5" transform="rotate(25 104 48)" fill="#f7c6a3"/>
        <path d="M78,38 C82,31 94,31 98,38 Z" fill="#ffffff"/>
        <circle cx="83" cy="53" r="2.8" fill="#2b1d12"/>
        <circle cx="95" cy="53" r="2.8" fill="#2b1d12"/>
        <ellipse cx="79" cy="58" rx="3.5" ry="2.2" fill="#ff8fa3" opacity="0.75"/>
        <ellipse cx="99" cy="58" rx="3.5" ry="2.2" fill="#ff8fa3" opacity="0.75"/>
        <path d="M86,59 Q89,63 92,59" fill="none" stroke="#2b1d12" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
  };

  // ==========================================================================
  // INTERLOCKING JIGSAW PUZZLE SVG PATHS (4-Piece 2x2 & 6-Piece 3x2!)
  // Generates crisp interlocking puzzle piece shapes with tabs & sockets!
  // ==========================================================================
  // Exact pixel-space interlocking jigsaw piece path with symmetric round tabs!
  function jigsawPiecePath(x, y, w, h, t, r, b, l) {
    const tab = Math.min(w, h) * 0.21;
    const neck = tab * 0.48;
    const cx = x + w / 2;
    const cy = y + h / 2;

    let d = `M ${x} ${y} `;

    // Top edge: (x, y) -> (x+w, y); t = +1 protrudes UP (y - tab), -1 indents DOWN (y + tab)
    if (t === 0) {
      d += `L ${x + w} ${y} `;
    } else {
      const dir = -t;
      d += `L ${cx - neck} ${y} ` +
           `C ${cx - neck * 0.8} ${y + dir * tab * 0.25}, ${cx - tab * 1.05} ${y + dir * tab}, ${cx} ${y + dir * tab} ` +
           `C ${cx + tab * 1.05} ${y + dir * tab}, ${cx + neck * 0.8} ${y + dir * tab * 0.25}, ${cx + neck} ${y} ` +
           `L ${x + w} ${y} `;
    }

    // Right edge: (x+w, y) -> (x+w, y+h); r = +1 protrudes RIGHT (x+w + tab)
    if (r === 0) {
      d += `L ${x + w} ${y + h} `;
    } else {
      const dir = r;
      const rx = x + w;
      d += `L ${rx} ${cy - neck} ` +
           `C ${rx + dir * tab * 0.25} ${cy - neck * 0.8}, ${rx + dir * tab} ${cy - tab * 1.05}, ${rx + dir * tab} ${cy} ` +
           `C ${rx + dir * tab} ${cy + tab * 1.05}, ${rx + dir * tab * 0.25} ${cy + neck * 0.8}, ${rx} ${cy + neck} ` +
           `L ${rx} ${y + h} `;
    }

    // Bottom edge: (x+w, y+h) -> (x, y+h); b = +1 protrudes DOWN (y+h + tab)
    if (b === 0) {
      d += `L ${x} ${y + h} `;
    } else {
      const dir = b;
      const by = y + h;
      d += `L ${cx + neck} ${by} ` +
           `C ${cx + neck * 0.8} ${by + dir * tab * 0.25}, ${cx + tab * 1.05} ${by + dir * tab}, ${cx} ${by + dir * tab} ` +
           `C ${cx - tab * 1.05} ${by + dir * tab}, ${cx - neck * 0.8} ${by + dir * tab * 0.25}, ${cx - neck} ${by} ` +
           `L ${x} ${by} `;
    }

    // Left edge: (x, y+h) -> (x, y); l = +1 protrudes LEFT (x - tab)
    if (l === 0) {
      d += `L ${x} ${y} Z`;
    } else {
      const dir = -l;
      d += `L ${x} ${cy + neck} ` +
           `C ${x + dir * tab * 0.25} ${cy + neck * 0.8}, ${x + dir * tab} ${cy + tab * 1.05}, ${x + dir * tab} ${cy} ` +
           `C ${x + dir * tab} ${cy - tab * 1.05}, ${x + dir * tab * 0.25} ${cy - neck * 0.8}, ${x} ${cy - neck} ` +
           `L ${x} ${y} Z`;
    }
    return d;
  }

  return { icon3d, SVG, jigsawPiecePath };
})();
