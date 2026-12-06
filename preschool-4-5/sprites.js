/* ==========================================================================
   VBS 2026 Custom Storybook Illustrated SVG Clipart, Jigsaw, Giant Rainbow &
   8-Page Bible Magic Tap-to-Fill Coloring Book Library
   ========================================================================== */

window.VBSSprites = (() => {
  'use strict';

  function icon3d(name, alt = '', cls = 'icon-3d') {
    return `<img src="icons/${name}.png" alt="${alt}" class="${cls}" draggable="false" />`;
  }

  const SVG = {
    jesus: `
      <svg viewBox="0 0 180 190" class="svg-sprite sprite-jesus" aria-hidden="true">
        <circle cx="90" cy="72" r="62" fill="#fff59d" opacity="0.48"/>
        <circle cx="90" cy="72" r="48" fill="#ffe066" opacity="0.35"/>
        <path d="M52,58 C42,78 44,106 56,116 L124,116 C136,106 138,78 128,58 C122,36 58,36 52,58 Z" fill="#6b3e26" stroke="#4a2816" stroke-width="3.5"/>
        <path d="M22,112 C34,98 56,102 68,108 L112,108 C124,102 146,98 158,112 C164,120 156,132 144,129 L122,124 L130,176 C130,181 125,184 118,184 L62,184 C55,184 50,181 50,176 L58,124 L36,129 C24,132 16,120 22,112 Z" fill="#fffdf9" stroke="#cfc6b8" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="20" cy="120" r="10" fill="#ffdfc4" stroke="#d49e7a" stroke-width="2.5"/>
        <circle cx="160" cy="120" r="10" fill="#ffdfc4" stroke="#d49e7a" stroke-width="2.5"/>
        <path d="M66,108 L84,108 L118,176 L98,178 Z" fill="#e6495c" stroke="#b82e3f" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="90" cy="70" r="33" fill="#ffdfc4" stroke="#d49e7a" stroke-width="3"/>
        <path d="M56,64 C62,42 82,36 90,44 C98,36 118,42 124,64 C114,54 100,52 90,57 C80,52 66,54 56,64 Z" fill="#7c482b" stroke="#4a2816" stroke-width="3" stroke-linejoin="round"/>
        <path d="M62,78 C64,96 76,105 90,105 C104,105 116,96 118,78 C111,86 102,88 90,88 C78,88 69,86 62,78 Z" fill="#7c482b" stroke="#4a2816" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M74,69 Q79,63 84,69" fill="none" stroke="#3b2314" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M96,69 Q101,63 106,69" fill="none" stroke="#3b2314" stroke-width="3.4" stroke-linecap="round"/>
        <ellipse cx="70" cy="76" rx="5.5" ry="3.5" fill="#ff8fa3" opacity="0.75"/>
        <ellipse cx="110" cy="76" rx="5.5" ry="3.5" fill="#ff8fa3" opacity="0.75"/>
        <path d="M82,81 Q90,89 98,81" fill="#ffffff" stroke="#3b2314" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`,

    babyManger: `
      <svg viewBox="0 0 180 155" class="svg-sprite" aria-hidden="true">
        <circle cx="90" cy="74" r="56" fill="#fff3a1" opacity="0.55"/>
        <path d="M40,142 L68,94 M140,142 L112,94" stroke="#8b5a2b" stroke-width="11" stroke-linecap="round"/>
        <polygon points="30,90 150,90 132,126 48,126" fill="#ba7a3c" stroke="#6e431d" stroke-width="4" stroke-linejoin="round"/>
        <path d="M26,90 Q45,70 64,86 Q90,68 116,86 Q135,70 154,90 Z" fill="#ffd43b" stroke="#d99b00" stroke-width="3"/>
        <ellipse cx="90" cy="80" rx="34" ry="18" fill="#ffffff" stroke="#dcd6c8" stroke-width="3"/>
        <circle cx="76" cy="76" r="15" fill="#ffe0c4" stroke="#d49e7a" stroke-width="2.5"/>
        <path d="M69,75 Q73,79 76,75 M79,75 Q83,79 86,75" fill="none" stroke="#4a2c18" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M74,82 Q78,86 82,82" fill="none" stroke="#c94a4a" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,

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
      <svg viewBox="0 0 380 265" class="svg-sprite realistic-ark-svg" aria-hidden="true">
        <!-- Soft Shadow on Ocean -->
        <ellipse cx="190" cy="236" rx="148" ry="18" fill="#04436e" opacity="0.42"/>
        <!-- Upper Cabin Timber House -->
        <path d="M98,136 L98,74 L282,74 L282,136 Z" fill="#c98a4b" stroke="#5c3412" stroke-width="4" stroke-linejoin="round"/>
        <!-- Vertical Cabin Wood Planks -->
        <g stroke="#8c531f" stroke-width="2" opacity="0.65">
          <line x1="124" y1="76" x2="124" y2="134"/><line x1="150" y1="76" x2="150" y2="134"/>
          <line x1="176" y1="76" x2="176" y2="134"/><line x1="204" y1="76" x2="204" y2="134"/>
          <line x1="230" y1="76" x2="230" y2="134"/><line x1="256" y1="76" x2="256" y2="134"/>
        </g>
        <!-- Warm Lit Cabin Windows + Smiling Noah! -->
        <rect x="114" y="88" width="32" height="30" rx="6" fill="#fff3b0" stroke="#5c3412" stroke-width="3.5"/>
        <line x1="130" y1="88" x2="130" y2="118" stroke="#5c3412" stroke-width="2.5"/>
        <rect x="234" y="88" width="32" height="30" rx="6" fill="#fff3b0" stroke="#5c3412" stroke-width="3.5"/>
        <line x1="250" y1="88" x2="250" y2="118" stroke="#5c3412" stroke-width="2.5"/>
        <!-- Center Arch Doorway with Noah waving -->
        <path d="M168,134 L168,94 A22,20 0 0,1 212,94 L212,134 Z" fill="#4a2810" stroke="#5c3412" stroke-width="3.5"/>
        <circle cx="190" cy="104" r="11" fill="#ffe0c4"/>
        <path d="M180,108 C182,120 198,120 200,108" fill="#e2e8f0"/>
        <path d="M185,103 Q190,107 195,103" fill="none" stroke="#3b2314" stroke-width="2" stroke-linecap="round"/>
        <!-- Shingled Timber Pitched Roof -->
        <polygon points="78,78 190,26 302,78" fill="#e09f3e" stroke="#5c3412" stroke-width="4.5" stroke-linejoin="round"/>
        <polygon points="88,76 190,32 292,76" fill="#f3b749"/>
        <path d="M112,66 L268,66 M136,54 L244,54 M162,42 L218,42" stroke="#9e6216" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="190" y1="26" x2="190" y2="76" stroke="#9e6216" stroke-width="3"/>
        <!-- Peace Dove with Olive Leaf on Roof -->
        <g transform="translate(262,18)">
          <ellipse cx="16" cy="16" rx="12" ry="8" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
          <path d="M10,12 Q4,2 18,6 Q24,2 22,12" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="24" cy="13" r="2" fill="#1e293b"/>
          <path d="M28,14 L34,12" stroke="#f59f00" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="33" cy="10" rx="4" ry="2" fill="#40c057" transform="rotate(-25 33 10)"/>
        </g>
        <!-- Curved Realistic Multi-Plank Wooden Hull -->
        <path d="M24,126 Q42,138 92,138 L288,138 Q338,138 356,126 C346,188 298,230 190,230 C82,230 34,188 24,126 Z" fill="#a4632b" stroke="#4a2608" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Lighter Upper Hull Strake -->
        <path d="M28,130 Q46,141 92,141 L288,141 Q334,141 352,130 L345,156 Q275,164 190,164 Q105,164 35,156 Z" fill="#bd783c"/>
        <!-- Deeper Lower Keel Shading -->
        <path d="M52,192 Q190,204 328,192 C304,218 258,230 190,230 C122,230 76,218 52,192 Z" fill="#7f4618"/>
        <!-- Curved Hull Plank Seam Lines & Wood Grain -->
        <path d="M36,156 Q190,168 344,156" fill="none" stroke="#5c3210" stroke-width="3"/>
        <path d="M44,176 Q190,188 336,176" fill="none" stroke="#5c3210" stroke-width="3"/>
        <path d="M56,196 Q190,208 324,196" fill="none" stroke="#4a2608" stroke-width="3"/>
        <!-- Top Carved Gunwale Rail & Bow/Stern Posts -->
        <path d="M18,118 Q38,134 92,134 L288,134 Q342,134 362,118 L356,130 Q336,142 288,142 L92,142 Q44,142 24,130 Z" fill="#deb068" stroke="#4a2608" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- 3 Brass Porthole Windows -->
        <circle cx="112" cy="172" r="14" fill="#3b2314" stroke="#f3b749" stroke-width="4"/>
        <circle cx="190" cy="176" r="14" fill="#3b2314" stroke="#f3b749" stroke-width="4"/>
        <circle cx="268" cy="172" r="14" fill="#3b2314" stroke="#f3b749" stroke-width="4"/>
        <!-- Frothy White Ocean Waterline Splash -->
        <path d="M42,218 Q68,206 94,220 T146,222 T198,222 T250,222 T302,220 Q324,208 340,218" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.92"/>
        <path d="M32,226 Q64,216 96,228 T160,228 T224,228 T288,228 T348,226" fill="none" stroke="#bef0ff" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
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
      </svg>`,

    // GIANT 7-COLOR LEFT-TO-RIGHT SWEEPING RAINBOW ARCH (Game 1 Finale!)
    giantRainbowArch: `
      <svg viewBox="0 0 1200 620" class="giant-rainbow-svg" aria-hidden="true">
        <g fill="none" stroke-linecap="round">
          <path class="rb-band" pathLength="100" d="M 80 560 A 520 460 0 0 1 1120 560" stroke="#ff4d6d" stroke-width="28"/>
          <path class="rb-band" pathLength="100" d="M 108 560 A 492 432 0 0 1 1092 560" stroke="#ff922b" stroke-width="28"/>
          <path class="rb-band" pathLength="100" d="M 136 560 A 464 404 0 0 1 1064 560" stroke="#ffd43b" stroke-width="28"/>
          <path class="rb-band" pathLength="100" d="M 164 560 A 436 376 0 0 1 1036 560" stroke="#51cf66" stroke-width="28"/>
          <path class="rb-band" pathLength="100" d="M 192 560 A 408 348 0 0 1 1008 560" stroke="#22b8cf" stroke-width="28"/>
          <path class="rb-band" pathLength="100" d="M 220 560 A 380 320 0 0 1 980 560"  stroke="#339af0" stroke-width="28"/>
          <path class="rb-band" pathLength="100" d="M 248 560 A 352 292 0 0 1 952 560"  stroke="#9775fa" stroke-width="28"/>
        </g>
        <!-- Fluffy End Clouds -->
        <g class="rb-clouds" fill="#ffffff" opacity="0">
          <circle cx="95" cy="545" r="46"/><circle cx="150" cy="540" r="56"/><circle cx="205" cy="552" r="42"/>
          <circle cx="995" cy="552" r="42"/><circle cx="1050" cy="540" r="56"/><circle cx="1105" cy="545" r="46"/>
        </g>
      </svg>`
  };

  // ==========================================================================
  // 8 CUTE STORYBOOK TAP-TO-FILL BIBLE COLORING PAGES (Simple & Adorable!)
  // ==========================================================================
  const COLORING_PAGES = [
    {
      id: 'creation_garden', zh: '创造花园', en: 'Creation Garden', icon: 'sun',
      clip: 'v_gen1_31', ref: '创世记 1章31节', refEn: 'Genesis 1:31',
      verse: '上帝看着一切所造的都甚好。', verseEn: 'God saw all that He had made, and it was very good.',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="255" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="1" d="M0,235 Q130,185 260,225 T520,220 L520,360 L0,360 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="2" d="M340,68 C340,46 372,40 388,56 C406,42 440,52 436,74 C454,78 448,104 426,104 L348,104 C326,104 326,74 340,68 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <circle class="colorable" data-zone="3" cx="98" cy="82" r="46" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="4" d="M150,285 L164,285 L164,340 L150,340 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="5" d="M120,205 C120,255 194,255 194,205 L176,222 L157,196 L138,222 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <circle class="colorable" data-zone="6" cx="370" cy="255" r="34" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="7" cx="370" cy="255" r="15" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5"/>
        <path class="colorable" data-zone="8" d="M245,126 C265,108 292,114 298,132 C285,150 258,150 245,126 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5" stroke-linejoin="round"/>
        <g pointer-events="none" fill="none" stroke="#3b2f28" stroke-width="4" stroke-linecap="round">
          <circle cx="84" cy="78" r="3" fill="#3b2f28"/><circle cx="112" cy="78" r="3" fill="#3b2f28"/>
          <path d="M88,92 Q98,102 108,92"/>
        </g>
      </svg>`
    },
    {
      id: 'noah_ark_color', zh: '挪亚方舟', en: "Noah's Ark", icon: 'rainbow',
      clip: 'v_gen9_13', ref: '创世记 9章13节', refEn: 'Genesis 9:13',
      verse: '我把虹放在云彩中，这就可作我与地立约的记号了。', verseEn: 'I have set My rainbow in the clouds as the sign of My promise.',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="265" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="1" d="M62,195 A198,168 0 0,1 458,195 L422,195 A162,134 0 0,0 98,195 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="2" d="M98,195 A162,134 0 0,1 422,195 L386,195 A126,100 0 0,0 134,195 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="3" d="M134,195 A126,100 0 0,1 386,195 L352,195 A92,68 0 0,0 168,195 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <rect class="colorable" data-zone="4" x="172" y="148" width="176" height="64" rx="8" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <polygon class="colorable" data-zone="5" points="148,152 260,94 372,152" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="6" d="M98,206 L422,206 C402,276 342,296 260,296 C178,296 118,276 98,206 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <circle class="colorable" data-zone="7" cx="215" cy="244" r="15" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5"/>
        <circle class="colorable" data-zone="8" cx="305" cy="244" r="15" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5"/>
        <path class="colorable" data-zone="9" d="M0,264 Q65,242 130,264 T260,264 T390,264 T520,264 L520,360 L0,360 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
      </svg>`
    },
    {
      id: 'nativity_star', zh: '马槽圣婴', en: 'Baby Jesus', icon: 'glowstar',
      clip: 'v_luk2_11', ref: '路加福音 2章11节', refEn: 'Luke 2:11',
      verse: '因今天在大卫的城里，为你们生了救主，就是主基督。', verseEn: 'Today in the town of David a Savior has been born to you; He is Christ the Lord.',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="278" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <rect class="colorable" data-zone="1" x="0" y="275" width="520" height="85" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <polygon class="colorable" data-zone="2" points="260,16 277,56 322,60 287,88 298,132 260,107 222,132 233,88 198,60 243,56" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="3" points="92,158 260,112 428,158 408,176 260,136 112,176" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="4" points="135,224 385,224 352,292 168,292" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="5" d="M126,226 Q172,186 214,214 Q260,180 306,214 Q348,186 394,226 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <ellipse class="colorable" data-zone="6" cx="268" cy="198" rx="58" ry="26" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="7" cx="232" cy="192" r="22" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <g pointer-events="none" fill="none" stroke="#3b2f28" stroke-width="3.5" stroke-linecap="round">
          <path d="M222,190 Q226,194 230,190 M235,190 Q239,194 243,190"/>
          <path d="M228,199 Q233,204 238,199"/>
        </g>
      </svg>`
    },
    {
      id: 'peace_boat', zh: '平静风浪', en: 'Peace Sailboat', icon: 'sailboat',
      clip: 'v_ps136_1', ref: '诗篇 136篇1节', refEn: 'Psalm 136:1',
      verse: '你们要称谢耶和华，因他本为善，他的慈爱永远长存！', verseEn: 'Give thanks to the Lord, for He is good! His faithful love endures forever!',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="264" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="1" cx="92" cy="72" r="40" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="2" d="M365,68 C365,48 395,42 408,58 C425,44 456,54 452,75 C468,78 464,102 444,102 L370,102 C350,102 350,74 365,68 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="3" points="252,44 252,68 298,56" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="4" points="246,66 246,206 130,206" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="5" points="260,82 260,206 378,206" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="6" d="M112,212 L408,212 C388,274 334,290 260,290 C186,290 132,274 112,212 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="7" d="M0,264 Q65,242 130,264 T260,264 T390,264 T520,264 L520,360 L0,360 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
      </svg>`
    },
    {
      id: 'cross_hill', zh: '救恩十字架', en: 'Cross of Love', icon: 'sparkheart',
      clip: 'v_jhn14_6', ref: '约翰福音 14章6节', refEn: 'John 14:6',
      verse: '耶稣说：我就是道路、真理、生命。', verseEn: 'Jesus said, "I am the way, the truth, and the life."',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="360" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="1" cx="260" cy="142" r="88" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5"/>
        <path class="colorable" data-zone="2" d="M98,108 C98,84 62,84 62,108 C62,132 98,154 98,154 C98,154 134,132 134,108 C134,84 98,84 98,108 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="3" d="M422,108 C422,84 386,84 386,108 C386,132 422,154 422,154 C422,154 458,132 458,108 C458,84 422,84 422,108 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="4" d="M0,256 Q260,176 520,256 L520,360 L0,360 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="5" d="M240,54 L280,54 L280,108 L334,108 L334,144 L280,144 L280,236 L240,236 L240,144 L186,144 L186,108 L240,108 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5.5" stroke-linejoin="round"/>
        <circle class="colorable" data-zone="6" cx="115" cy="296" r="30" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="7" cx="405" cy="296" r="30" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
      </svg>`
    },
    {
      id: 'good_lamb', zh: '好牧人小羊', en: 'Little Lamb', icon: 'sheep',
      clip: 'v_ps23_1', ref: '诗篇 23篇1节', refEn: 'Psalm 23:1',
      verse: '耶和华是我的牧者，我必不至缺乏。', verseEn: 'The Lord is my shepherd; I have everything I need.',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="250" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="1" d="M0,236 Q260,188 520,236 L520,360 L0,360 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="2" cx="430" cy="70" r="38" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="3" d="M98,84 C98,64 68,64 68,84 C68,104 98,122 98,122 C98,122 128,104 128,84 C128,64 98,64 98,84 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <rect class="colorable" data-zone="4" x="192" y="236" width="24" height="62" rx="11" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <rect class="colorable" data-zone="5" x="284" y="236" width="24" height="62" rx="11" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="6" d="M170,138 C138,122 118,164 144,194 C126,224 160,258 198,248 C224,266 276,266 302,248 C340,258 366,220 346,190 C364,154 328,120 294,134 C268,108 202,108 170,138 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5.5"/>
        <circle class="colorable" data-zone="7" cx="326" cy="168" r="38" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <g pointer-events="none">
          <circle cx="315" cy="164" r="5" fill="#3b2f28"/><circle cx="339" cy="164" r="5" fill="#3b2f28"/>
          <path d="M319,178 Q327,186 335,178" fill="none" stroke="#3b2f28" stroke-width="4" stroke-linecap="round"/>
        </g>
      </svg>`
    },
    {
      id: 'loaves_fish_color', zh: '五饼二鱼', en: 'Loaves & Fish', icon: 'fish',
      clip: 'v_jhn6_11', ref: '约翰福音 6章11节', refEn: 'John 6:11',
      verse: '耶稣拿起饼来，祝谢了，就分给那坐着的人。', verseEn: 'Jesus took the loaves, gave thanks, and shared them with everyone.',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="360" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="1" d="M260,52 C260,34 234,34 234,52 C234,70 260,86 260,86 C260,86 286,70 286,52 C286,34 260,34 260,52 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="4.5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="2" d="M116,86 C152,58 194,58 222,86 C194,114 152,114 116,86 L88,108 L88,64 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <path class="colorable" data-zone="3" d="M404,86 C368,58 326,58 298,86 C326,114 368,114 404,86 L432,108 L432,64 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <circle class="colorable" data-zone="4" cx="186" cy="164" r="38" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="5" cx="260" cy="150" r="40" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <circle class="colorable" data-zone="6" cx="334" cy="164" r="38" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <path class="colorable" data-zone="7" d="M112,190 L408,190 L368,318 L152,318 Z" fill="#ffffff" stroke="#3b2f28" stroke-width="5.5" stroke-linejoin="round"/>
        <g pointer-events="none" fill="#3b2f28">
          <circle cx="192" cy="82" r="4"/><circle cx="328" cy="82" r="4"/>
        </g>
      </svg>`
    },
    {
      id: 'xmas_joy', zh: '永爱圣诞树', en: 'Christmas Joy', icon: 'xmas_tree',
      clip: 'v_jer31_3', ref: '耶利米书 31章3节', refEn: 'Jeremiah 31:3',
      verse: '上帝说：我以永远的爱爱你，因此我以慈爱吸引你。', verseEn: 'God says, "I have loved you with an everlasting love!"',
      svg: `<svg viewBox="0 0 520 360" class="coloring-svg">
        <rect class="colorable" data-zone="0" x="0" y="0" width="520" height="298" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <rect class="colorable" data-zone="1" x="0" y="295" width="520" height="65" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <rect class="colorable" data-zone="2" x="236" y="266" width="48" height="54" rx="6" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <polygon class="colorable" data-zone="3" points="260,162 138,274 382,274" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="4" points="260,102 162,204 358,204" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="5" points="260,52 186,138 334,138" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <polygon class="colorable" data-zone="6" points="260,12 271,36 298,39 277,56 283,82 260,68 237,82 243,56 222,39 249,36" fill="#ffffff" stroke="#3b2f28" stroke-width="5" stroke-linejoin="round"/>
        <rect class="colorable" data-zone="7" x="88" y="252" width="66" height="58" rx="8" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
        <rect class="colorable" data-zone="8" x="366" y="252" width="66" height="58" rx="8" fill="#ffffff" stroke="#3b2f28" stroke-width="5"/>
      </svg>`
    }
  ];

  function jigsawPiecePath(x, y, w, h, t, r, b, l) {
    const tab = Math.min(w, h) * 0.21;
    const neck = tab * 0.48;
    const cx = x + w / 2, cy = y + h / 2;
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
