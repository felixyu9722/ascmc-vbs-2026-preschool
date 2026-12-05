/* ==========================================================================
   VBS 2026 Custom Storybook Illustrated SVG Clipart, Jigsaw & Coloring Library
   NOTE: Zero `url(#id)` SVG gradient references so multiple instances in DOM
   NEVER suffer from duplicate-ID transparency bugs!
   ========================================================================== */

window.VBSSprites = (() => {
  'use strict';

  function icon3d(name, alt = '', cls = 'icon-3d') {
    return `<img src="icons/${name}.png" alt="${alt}" class="${cls}" draggable="false" />`;
  }

  const SVG = {
    // Smiling Chibi Jesus with Open Welcoming Arms (Solid multi-layer warm fills)
    jesus: `
      <svg viewBox="0 0 180 190" class="svg-sprite sprite-jesus" aria-hidden="true">
        <circle cx="90" cy="72" r="62" fill="#fff59d" opacity="0.48"/>
        <circle cx="90" cy="72" r="48" fill="#ffe066" opacity="0.35"/>
        <!-- Back Wavy Hair -->
        <path d="M52,58 C42,78 44,106 56,116 L124,116 C136,106 138,78 128,58 C122,36 58,36 52,58 Z" fill="#6b3e26" stroke="#4a2816" stroke-width="3.5"/>
        <!-- Open Welcoming Arms & White Robe -->
        <path d="M22,112 C34,98 56,102 68,108 L112,108 C124,102 146,98 158,112 C164,120 156,132 144,129 L122,124 L130,176 C130,181 125,184 118,184 L62,184 C55,184 50,181 50,176 L58,124 L36,129 C24,132 16,120 22,112 Z" fill="#fffdf9" stroke="#cfc6b8" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Hands -->
        <circle cx="20" cy="120" r="10" fill="#ffdfc4" stroke="#d49e7a" stroke-width="2.5"/>
        <circle cx="160" cy="120" r="10" fill="#ffdfc4" stroke="#d49e7a" stroke-width="2.5"/>
        <!-- Warm Red Sash -->
        <path d="M66,108 L84,108 L118,176 L98,178 Z" fill="#e6495c" stroke="#b82e3f" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Head & Kind Face -->
        <circle cx="90" cy="70" r="33" fill="#ffdfc4" stroke="#d49e7a" stroke-width="3"/>
        <path d="M56,64 C62,42 82,36 90,44 C98,36 118,42 124,64 C114,54 100,52 90,57 C80,52 66,54 56,64 Z" fill="#7c482b" stroke="#4a2816" stroke-width="3" stroke-linejoin="round"/>
        <!-- Gentle Beard & Smile -->
        <path d="M62,78 C64,96 76,105 90,105 C104,105 116,96 118,78 C111,86 102,88 90,88 C78,88 69,86 62,78 Z" fill="#7c482b" stroke="#4a2816" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M74,69 Q79,63 84,69" fill="none" stroke="#3b2314" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M96,69 Q101,63 106,69" fill="none" stroke="#3b2314" stroke-width="3.4" stroke-linecap="round"/>
        <ellipse cx="70" cy="76" rx="5.5" ry="3.5" fill="#ff8fa3" opacity="0.75"/>
        <ellipse cx="110" cy="76" rx="5.5" ry="3.5" fill="#ff8fa3" opacity="0.75"/>
        <path d="M82,81 Q90,89 98,81" fill="#ffffff" stroke="#3b2314" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`,

    // Baby Jesus in Manger SVG (for Day 2 Nativity Story)
    babyManger: `
      <svg viewBox="0 0 180 155" class="svg-sprite" aria-hidden="true">
        <circle cx="90" cy="74" r="56" fill="#fff3a1" opacity="0.55"/>
        <!-- Wooden Manger Legs -->
        <path d="M40,142 L68,94 M140,142 L112,94" stroke="#8b5a2b" stroke-width="11" stroke-linecap="round"/>
        <!-- Manger Trough -->
        <polygon points="30,90 150,90 132,126 48,126" fill="#ba7a3c" stroke="#6e431d" stroke-width="4" stroke-linejoin="round"/>
        <!-- Golden Hay -->
        <path d="M26,90 Q45,70 64,86 Q90,68 116,86 Q135,70 154,90 Z" fill="#ffd43b" stroke="#d99b00" stroke-width="3"/>
        <!-- Swaddled Baby Jesus -->
        <ellipse cx="90" cy="80" rx="34" ry="18" fill="#ffffff" stroke="#dcd6c8" stroke-width="3"/>
        <circle cx="76" cy="76" r="15" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
        <path d="M69,75 Q73,79 76,75 M79,75 Q83,79 86,75" fill="none" stroke="#4a2c18" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M74,82 Q78,86 82,82" fill="none" stroke="#c94a4a" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,

    // Happy Preschool Boy & Girl Pair
    kidsPair: `
      <svg viewBox="0 0 210 165" class="svg-sprite sprite-kids" aria-hidden="true">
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

    // FIXED SOLID GOLDEN CROSS (No duplicate gradient ID bug! Crisp bright gold everywhere!)
    goldenCross: `
      <svg viewBox="0 0 120 140" class="svg-sprite" aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="#fff3a1" opacity="0.55"/>
        <rect x="46" y="12" width="28" height="116" rx="9" fill="#f59f00" stroke="#ffffff" stroke-width="5"/>
        <rect x="18" y="38" width="84" height="26" rx="9" fill="#f59f00" stroke="#ffffff" stroke-width="5"/>
        <rect x="52" y="18" width="16" height="104" rx="5" fill="#ffda47"/>
        <rect x="24" y="43" width="72" height="16" rx="5" fill="#ffda47"/>
      </svg>`,

    holyBible: `
      <svg viewBox="0 0 130 130" class="svg-sprite" aria-hidden="true">
        <rect x="24" y="16" width="82" height="98" rx="14" fill="#d63b4b" stroke="#ffffff" stroke-width="4.5"/>
        <rect x="30" y="16" width="11" height="98" fill="#9e2330"/>
        <path d="M32,106 L102,106 C102,112 98,114 92,114 L32,114 Z" fill="#fff8e7"/>
        <rect x="62" y="34" width="13" height="48" rx="4" fill="#ffda47"/>
        <rect x="47" y="48" width="43" height="12" rx="4" fill="#ffda47"/>
      </svg>`,

    noahsArk: `
      <svg viewBox="0 0 150 135" class="svg-sprite" aria-hidden="true">
        <path d="M22,44 Q75,6 128,44" fill="none" stroke="#ff6b8b" stroke-width="7" stroke-linecap="round"/>
        <path d="M29,50 Q75,17 121,50" fill="none" stroke="#ffd43b" stroke-width="7" stroke-linecap="round"/>
        <path d="M36,56 Q75,28 114,56" fill="none" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/>
        <rect x="40" y="50" width="70" height="34" rx="8" fill="#deb887" stroke="#8b5a2b" stroke-width="3.5"/>
        <polygon points="32,54 75,28 118,54" fill="#e6495c" stroke="#9e2631" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M16,78 L134,78 C125,108 102,116 75,116 C48,116 25,108 16,78 Z" fill="#a86b36" stroke="#6e431d" stroke-width="4" stroke-linejoin="round"/>
        <path d="M10,116 Q38,106 66,116 T122,116 T140,116" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>
      </svg>`,

    footprints: `
      <svg viewBox="0 0 90 90" class="svg-sprite" aria-hidden="true">
        <g fill="#ffe066" stroke="#b86e00" stroke-width="2.5">
          <ellipse cx="30" cy="54" rx="11" ry="18" transform="rotate(-10 30 54)"/>
          <circle cx="21" cy="30" r="4"/><circle cx="29" cy="27" r="4.2"/><circle cx="38" cy="30" r="3.8"/>
          <ellipse cx="60" cy="40" rx="11" ry="18" transform="rotate(10 60 40)"/>
          <circle cx="52" cy="17" r="3.8"/><circle cx="61" cy="14" r="4.2"/><circle cx="69" cy="18" r="4"/>
        </g>
      </svg>`,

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
  // 4 BIBLE MAGIC TAP-TO-FILL COLORING TEMPLATES (Game 7 — Zero Out-of-Bounds!)
  // Every `.colorable` shape starts white `#ffffff` and fills on finger tap!
  // ==========================================================================
  const COLORING_PAGES = [
    {
      id: 'cross_hill',
      zh: '山坡上的十字架与爱心',
      en: 'The Cross of Love',
      svg: `
        <svg viewBox="0 0 500 360" class="coloring-svg">
          <!-- Sky -->
          <rect class="colorable" data-zone="0" x="0" y="0" width="500" height="360" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <!-- Sun -->
          <circle class="colorable" data-zone="1" cx="85" cy="75" r="42" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <!-- Cloud -->
          <path class="colorable" data-zone="2" d="M350,65 C350,45 380,40 392,55 C408,42 438,52 434,72 C450,76 446,98 426,98 L354,98 C334,98 334,70 350,65 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Floating Heart -->
          <path class="colorable" data-zone="3" d="M180,95 C180,75 150,75 150,95 C150,115 180,132 180,132 C180,132 210,115 210,95 C210,75 180,75 180,95 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Green Hill -->
          <path class="colorable" data-zone="4" d="M0,255 Q250,175 500,255 L500,360 L0,360 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <!-- Big Cross -->
          <path class="colorable" data-zone="5" d="M232,68 L268,68 L268,118 L318,118 L318,152 L268,152 L268,238 L232,238 L232,152 L182,152 L182,118 L232,118 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Flower Left & Right -->
          <circle class="colorable" data-zone="6" cx="110" cy="295" r="26" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <circle class="colorable" data-zone="7" cx="390" cy="295" r="26" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
        </svg>`
    },
    {
      id: 'noah_ark_color',
      zh: '挪亚方舟与彩虹',
      en: "Noah's Ark & Rainbow",
      svg: `
        <svg viewBox="0 0 500 360" class="coloring-svg">
          <rect class="colorable" data-zone="0" x="0" y="0" width="500" height="260" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <!-- Rainbow Outer & Inner -->
          <path class="colorable" data-zone="1" d="M80,190 A175,150 0 0,1 420,190 L385,190 A140,118 0 0,0 115,190 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <path class="colorable" data-zone="2" d="M115,190 A140,118 0 0,1 385,190 L350,190 A105,86 0 0,0 150,190 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <!-- Ark Cabin & Roof -->
          <rect class="colorable" data-zone="3" x="175" y="145" width="150" height="65" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <polygon class="colorable" data-zone="4" points="155,148 250,96 345,148" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Ark Hull -->
          <path class="colorable" data-zone="5" d="M105,205 L395,205 C378,272 325,292 250,292 C175,292 122,272 105,205 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Ocean Waves -->
          <path class="colorable" data-zone="6" d="M0,260 Q62,240 125,260 T250,260 T375,260 T500,260 L500,360 L0,360 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
        </svg>`
    },
    {
      id: 'love_crown',
      zh: '天父的皇冠与永不变的爱',
      en: "God's Crown & Unchanging Heart",
      svg: `
        <svg viewBox="0 0 500 360" class="coloring-svg">
          <rect class="colorable" data-zone="0" x="0" y="0" width="500" height="360" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <!-- Royal Crown -->
          <polygon class="colorable" data-zone="1" points="165,130 150,55 210,95 250,42 290,95 350,55 335,130" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Giant Heart -->
          <path class="colorable" data-zone="2" d="M250,185 C250,140 155,135 155,198 C155,255 250,315 250,315 C250,315 345,255 345,198 C345,135 250,140 250,185 Z" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Left & Right Stars -->
          <polygon class="colorable" data-zone="3" points="82,155 94,182 124,185 101,204 108,233 82,217 56,233 63,204 40,185 70,182" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <polygon class="colorable" data-zone="4" points="418,155 430,182 460,185 437,204 444,233 418,217 392,233 399,204 376,185 406,182" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
        </svg>`
    },
    {
      id: 'xmas_joy',
      zh: '欢庆圣诞树与礼物',
      en: 'Joyful Christmas Tree',
      svg: `
        <svg viewBox="0 0 500 360" class="coloring-svg">
          <rect class="colorable" data-zone="0" x="0" y="0" width="500" height="300" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <rect class="colorable" data-zone="1" x="0" y="295" width="500" height="65" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <rect class="colorable" data-zone="2" x="228" y="268" width="44" height="52" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <polygon class="colorable" data-zone="3" points="250,165 135,275 365,275" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <polygon class="colorable" data-zone="4" points="250,105 158,205 342,205" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <polygon class="colorable" data-zone="5" points="250,55 180,138 320,138" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Top Star -->
          <polygon class="colorable" data-zone="6" points="250,14 260,38 286,40 266,56 272,82 250,68 228,82 234,56 214,40 240,38" fill="#ffffff" stroke="#3b312b" stroke-width="5" stroke-linejoin="round"/>
          <!-- Two Gift Boxes -->
          <rect class="colorable" data-zone="7" x="95" y="255" width="60" height="55" rx="6" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
          <rect class="colorable" data-zone="8" x="345" y="255" width="60" height="55" rx="6" fill="#ffffff" stroke="#3b312b" stroke-width="5"/>
        </svg>`
    }
  ];

  // Exact pixel-space interlocking jigsaw piece path with symmetric round tabs
  function jigsawPiecePath(x, y, w, h, t, r, b, l) {
    const tab = Math.min(w, h) * 0.21;
    const neck = tab * 0.48;
    const cx = x + w / 2;
    const cy = y + h / 2;

    let d = `M ${x} ${y} `;
    if (t === 0) d += `L ${x + w} ${y} `;
    else {
      const dir = -t;
      d += `L ${cx - neck} ${y} C ${cx - neck * 0.8} ${y + dir * tab * 0.25}, ${cx - tab * 1.05} ${y + dir * tab}, ${cx} ${y + dir * tab} C ${cx + tab * 1.05} ${y + dir * tab}, ${cx + neck * 0.8} ${y + dir * tab * 0.25}, ${cx + neck} ${y} L ${x + w} ${y} `;
    }
    if (r === 0) d += `L ${x + w} ${y + h} `;
    else {
      const dir = r, rx = x + w;
      d += `L ${rx} ${cy - neck} C ${rx + dir * tab * 0.25} ${cy - neck * 0.8}, ${rx + dir * tab} ${cy - tab * 1.05}, ${rx + dir * tab} ${cy} C ${rx + dir * tab} ${cy + tab * 1.05}, ${rx + dir * tab * 0.25} ${cy + neck * 0.8}, ${rx} ${cy + neck} L ${rx} ${y + h} `;
    }
    if (b === 0) d += `L ${x} ${y + h} `;
    else {
      const dir = b, by = y + h;
      d += `L ${cx + neck} ${by} C ${cx + neck * 0.8} ${by + dir * tab * 0.25}, ${cx + tab * 1.05} ${by + dir * tab}, ${cx} ${by + dir * tab} C ${cx - tab * 1.05} ${by + dir * tab}, ${cx - neck * 0.8} ${by + dir * tab * 0.25}, ${cx - neck} ${by} L ${x} ${by} `;
    }
    if (l === 0) d += `L ${x} ${y} Z`;
    else {
      const dir = -l;
      d += `L ${x} ${cy + neck} C ${x + dir * tab * 0.25} ${cy + neck * 0.8}, ${x + dir * tab} ${cy + tab * 1.05}, ${x + dir * tab} ${cy} C ${x + dir * tab} ${cy - tab * 1.05}, ${x + dir * tab * 0.25} ${cy - neck * 0.8}, ${x} ${cy - neck} L ${x} ${y} Z`;
    }
    return d;
  }

  return { icon3d, SVG, COLORING_PAGES, jigsawPiecePath };
})();
