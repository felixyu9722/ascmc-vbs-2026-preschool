/* ============================================================================
   2026 VBS Bible Salvation Jigsaw Studio Controller
   - 7 Salvation Plan Artworks + Custom Photo Upload
   - Multi-Tier Interactive SVG Jigsaw (4, 6, 9, 12, 16, 24 Pieces)
   - Dual Input: Smooth Drag-and-Snap + Mobile-Friendly Tap-Piece-Then-Tap-Board
   - Reference Picture Viewer + Interactive Seek-and-Count Bonus Checklist
   - Multi-Select A4 Reference Sheet & Cutout Card Printer + 300-DPI PDF 1.4 Exporter
   ============================================================================ */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'vbs2026_jigsaw_solved_v1';

  /* ==================== 7 SALVATION PLAN ARTWORKS DATA ==================== */
  const ARTWORKS = [
    {
      id: 'p1',
      badge: 'DAY 1',
      src: 'images/p01_creation_rainbow.jpg',
      shortZh: '01 创造与彩虹应许',
      shortEn: '01 Creation & Promise',
      titleZh: '第一天 · 上帝的创造与彩虹守约',
      titleEn: 'Day 1 · God’s Wonderful Creation & Rainbow Promise',
      printTitle: '第一天 · 上帝的创造与守约之爱 | Day 1 · God’s Creation & Promise',
      verseZh: '「上帝看着一切所造的都甚好。」—— 创世记 1:31',
      verseEn: '“God saw all that He had made, and it was very good.” — Genesis 1:31',
      isChallenge: false,
      selected: true,
      printPieces: '3x3'
    },
    {
      id: 'p2',
      badge: 'DAY 2',
      src: 'images/p02_nativity_bethlehem.jpg',
      shortZh: '02 耶稣降生伯利恒',
      shortEn: '02 Birth of Jesus',
      titleZh: '第二天 · 救主耶稣降生伯利恒',
      titleEn: 'Day 2 · Savior Jesus Born in Bethlehem',
      printTitle: '第二天 · 耶稣降生伯利恒：最棒的礼物 | Day 2 · Jesus Born in Bethlehem',
      verseZh: '「因今天在大卫的城里，为你们生了救主，就是主基督。」—— 路加福音 2:11',
      verseEn: '“Today in the town of David a Savior has been born to you; He is Christ the Lord.” — Luke 2:11',
      isChallenge: false,
      selected: true,
      printPieces: '3x3'
    },
    {
      id: 'p3',
      badge: 'DAY 3',
      src: 'images/p03_risen_shepherd.jpg',
      shortZh: '03 好牧人复活的爱',
      shortEn: '03 Risen Shepherd',
      titleZh: '第三天 · 复活的好牧人耶稣永远爱我',
      titleEn: 'Day 3 · Our Risen Good Shepherd Loves Us Forever',
      printTitle: '第三天 · 复活的好牧人耶稣永远爱我 | Day 3 · Risen Jesus Loves Me Forever',
      verseZh: '「我是好牧人，好牧人为羊舍命。」—— 约翰福音 10:11',
      verseEn: '“I am the good shepherd. The good shepherd lays down His life for the sheep.” — John 10:11',
      isChallenge: false,
      selected: true,
      printPieces: '3x3'
    },
    {
      id: 'p4',
      badge: 'STORY 4',
      src: 'images/p04_noahs_ark.jpg',
      shortZh: '04 挪亚方舟拯救',
      shortEn: '04 Noah’s Ark',
      titleZh: '奇妙拯救 · 挪亚方舟与彩虹立约',
      titleEn: 'God’s Rescue · Noah’s Ark & the Rainbow Covenant',
      printTitle: '挪亚方舟与上帝守约的拯救 | Noah’s Ark & God’s Rescue',
      verseZh: '「我把虹放在云彩中，这就可作我与地立约的记号了。」—— 创世记 9:13',
      verseEn: '“I have set My rainbow in the clouds, and it will be the sign of the covenant.” — Genesis 9:13',
      isChallenge: false,
      selected: true,
      printPieces: '3x3'
    },
    {
      id: 'p5',
      badge: 'STORY 5',
      src: 'images/p05_wise_men_star.jpg',
      shortZh: '05 东方博士献礼',
      shortEn: '05 Wise Men & Star',
      titleZh: '追随大星 · 东方博士献上黄金乳香没药',
      titleEn: 'Following the Star · Wise Men Worship Baby Jesus',
      printTitle: '东方博士追随大星敬拜小耶稣 | Wise Men Follow the Star',
      verseZh: '「他们看见那星，就大大地欢喜。」—— 马太福音 2:10',
      verseEn: '“When they saw the star, they were overjoyed.” — Matthew 2:10',
      isChallenge: false,
      selected: true,
      printPieces: '3x3'
    },
    {
      id: 'p6',
      badge: '⭐ 挑战 1',
      src: 'images/p06_salvation_panorama.jpg',
      shortZh: '06 ⭐救赎全景寻宝',
      shortEn: '06 ⭐Salvation Map',
      titleZh: '进阶挑战 · 上帝永不改变的救赎计划全景寻宝图',
      titleEn: 'Challenge 1 · Grand Panorama of God’s Salvation Plan',
      printTitle: '⭐ 进阶挑战款 · 上帝永不改变的救赎计划全景图 | Grand Plan of Salvation',
      verseZh: '「耶稣基督昨日、今日、一直到永远，是一样的。」—— 希伯来书 13:8',
      verseEn: '“Jesus Christ is the same yesterday and today and forever.” — Hebrews 13:8',
      isChallenge: true,
      selected: true,
      printPieces: '4x4',
      seekItems: [
        { zh: '🐑 找齐草地上的 5 只小白羊', en: '🐑 Spot all 5 white lambs' },
        { zh: '🕊️ 找齐天空飞翔的 3 只白鸽', en: '🕊️ Spot 3 flying white doves' },
        { zh: '🎁 找出博士的 3 样宝盒礼物', en: '🎁 Find the 3 royal treasure gifts' },
        { zh: '🦒 找出方舟上成双成对的动物', en: '🦒 Spot the animals on Noah’s Ark' },
        { zh: '✝️ 找出山顶发光十字架与空坟墓', en: '✝️ Spot the glowing Cross & Empty Tomb' },
        { zh: '🌈 找出横跨天际的七彩大彩虹', en: '🌈 Spot the 7-color covenant rainbow' }
      ]
    },
    {
      id: 'p7',
      badge: '🌙 挑战 2',
      src: 'images/p07_starlit_shepherd.jpg',
      shortZh: '07 🌙星夜好牧人',
      shortEn: '07 🌙Starlit Shepherd',
      titleZh: '高阶挑战 · 星夜真光：好牧人耶稣寻回迷羊',
      titleEn: 'Challenge 2 · Light in the Night: Good Shepherd Finds His Lambs',
      printTitle: '🌙 高阶挑战款 · 星夜真光：好牧人耶稣寻回迷羊 | Jesus Our Light',
      verseZh: '「我是世界的光。跟从我的，就不在黑暗里走，必要得着生命的光。」—— 约翰福音 8:12',
      verseEn: '“I am the light of the world. Whoever follows Me will never walk in darkness.” — John 8:12',
      isChallenge: true,
      selected: true,
      printPieces: '4x4',
      seekItems: [
        { zh: '🐑 找齐古橄榄林里的 7 只小羊（含肩上1只）', en: '🐑 Count all 7 lambs (including 1 on Jesus’ shoulder)' },
        { zh: '🏮 找出暖光小油灯与金光蝴蝶', en: '🏮 Find the glowing lantern & golden butterflies' },
        { zh: '🕊️ 找出天父荣光束中的洁白鸽子', en: '🕊️ Spot the white dove in the heavenly beam' },
        { zh: '⛺ 找出远方伯利恒城墙与牧人营火', en: '⛺ Spot distant Bethlehem & shepherds’ campfire' },
        { zh: '✝️ 找出远山晨曦中的三座十字架', en: '✝️ Spot the 3 crosses on the dawn horizon' },
        { zh: '🌸 找出石缝盛开的百合花与静水小溪', en: '🌸 Find the blooming white lilies & quiet stream' }
      ]
    }
  ];

  const PRINT_PIECE_OPTS = [
    { val: '2x2', label: '4片 (2×2 · 启蒙)' },
    { val: '3x2', label: '6片 (3×2 · 4岁)' },
    { val: '3x3', label: '9片 (3×3 · 5岁)' },
    { val: '4x3', label: '12片 (4×3 · 5-6岁)' },
    { val: '4x4', label: '16片 (4×4 · 进阶)' },
    { val: '5x4', label: '20片 (5×4 · 高手)' },
    { val: '6x4', label: '24片 (6×4 · 终极)' }
  ];

  /* ==================== STATE ==================== */
  let currentLang = 'both';
  let sfxEnabled = true;
  let audioCtx = null;

  let activeArtIdx = 0;
  let currentDims = '3x3';
  let showGhostGuide = true;
  let solvedIds = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) solvedIds = new Set(saved);
  } catch (_) {}

  let piecesState = []; // { idx, r, c, placed, piecePath, tx, ty, cellW, cellH, boardGroup, slotEl, trayBtn, svgMarkup }
  let selectedPieceIdx = null;
  let placedCount = 0;
  let totalPiecesCount = 9;
  let timerSeconds = 0;
  let timerHandle = null;
  let puzzleFinished = false;

  /* ==================== WEB AUDIO CHIMES & VOICE ==================== */
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, delay = 0, dur = 0.28, vol = 0.08, type = 'triangle') {
    if (!sfxEnabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function sfxSnap(step) {
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const f = scale[step % scale.length];
    playTone(f, 0, 0.22, 0.1, 'triangle');
    playTone(f * 1.5, 0.05, 0.26, 0.07, 'sine');
  }

  function sfxWrong() {
    playTone(240, 0, 0.16, 0.07, 'sine');
    playTone(195, 0.09, 0.2, 0.06, 'sine');
  }

  function sfxVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, i * 0.09, 0.48, 0.11, 'triangle'));
  }

  function speakCurrentVerse() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const art = ARTWORKS[activeArtIdx];
    if (!art) return;

    if (currentLang === 'en') {
      const u = new SpeechSynthesisUtterance(art.verseEn.replace(/[“”—]/g, ' '));
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } else {
      const u = new SpeechSynthesisUtterance(art.verseZh.replace(/[「」——]/g, ' '));
      u.lang = 'zh-CN';
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }
  }

  /* ==================== AMBIENT BACKGROUND & HEART BURST ==================== */
  function spawnBurstAt(x, y, count = 10) {
    const layer = $('studioBurstLayer');
    if (!layer) return;
    const SYMBOLS = ['❤️', '💖', '💛', '✨', '⭐', '🌟', '✝️'];
    const ring = document.createElement('span');
    ring.className = 'burst-ripple';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    layer.appendChild(ring);
    setTimeout(() => ring.remove(), 620);

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'burst-heart';
      p.textContent = SYMBOLS[i % SYMBOLS.length];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 36 + Math.random() * 58;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      p.style.setProperty('--dy', `${(Math.sin(angle) * dist - 18).toFixed(1)}px`);
      p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 55)}deg`);
      p.style.setProperty('--sz', `${(1.05 + Math.random() * 0.55).toFixed(2)}rem`);
      const dur = Math.round(740 + Math.random() * 320);
      p.style.setProperty('--dur', `${dur}ms`);
      layer.appendChild(p);
      setTimeout(() => p.remove(), dur + 50);
    }
  }

  function initBgCanvas() {
    const canvas = $('studioBgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 55 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.8 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.014 + Math.random() * 0.02
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(254, 249, 195, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();

    window.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, select, input, label, .tray-piece-btn, .board-slot-cell, .p-pic-card')) return;
      playTone(659.25, 0, 0.22, 0.05);
      spawnBurstAt(e.clientX, e.clientY, 8);
    });
  }

  /* ==================== EXACT INTERLOCKING JIGSAW SVG PATH ==================== */
  // Outward signs: top (+1 = outward -Y), right (+1 = outward +X), bottom (+1 = outward +Y), left (+1 = outward -X)
  function buildJigsawPiecePath(x, y, w, h, top, right, bottom, left) {
    const tab = Math.min(w, h) * 0.18;
    let d = `M ${x.toFixed(2)} ${y.toFixed(2)}`;

    // Top edge: (x, y) -> (x + w, y)
    if (top === 0) {
      d += ` L ${(x + w).toFixed(2)} ${y.toFixed(2)}`;
    } else {
      const dy = -top * tab;
      d += ` L ${(x + w * 0.35).toFixed(2)} ${y.toFixed(2)}`;
      d += ` C ${(x + w * 0.32).toFixed(2)} ${(y + dy).toFixed(2)}, ${(x + w * 0.68).toFixed(2)} ${(y + dy).toFixed(2)}, ${(x + w * 0.65).toFixed(2)} ${y.toFixed(2)}`;
      d += ` L ${(x + w).toFixed(2)} ${y.toFixed(2)}`;
    }

    // Right edge: (x + w, y) -> (x + w, y + h)
    if (right === 0) {
      d += ` L ${(x + w).toFixed(2)} ${(y + h).toFixed(2)}`;
    } else {
      const dx = right * tab;
      d += ` L ${(x + w).toFixed(2)} ${(y + h * 0.35).toFixed(2)}`;
      d += ` C ${(x + w + dx).toFixed(2)} ${(y + h * 0.32).toFixed(2)}, ${(x + w + dx).toFixed(2)} ${(y + h * 0.68).toFixed(2)}, ${(x + w).toFixed(2)} ${(y + h * 0.65).toFixed(2)}`;
      d += ` L ${(x + w).toFixed(2)} ${(y + h).toFixed(2)}`;
    }

    // Bottom edge: (x + w, y + h) -> (x, y + h)
    if (bottom === 0) {
      d += ` L ${x.toFixed(2)} ${(y + h).toFixed(2)}`;
    } else {
      const dy = bottom * tab;
      d += ` L ${(x + w * 0.65).toFixed(2)} ${(y + h).toFixed(2)}`;
      d += ` C ${(x + w * 0.68).toFixed(2)} ${(y + h + dy).toFixed(2)}, ${(x + w * 0.32).toFixed(2)} ${(y + h + dy).toFixed(2)}, ${(x + w * 0.35).toFixed(2)} ${(y + h).toFixed(2)}`;
      d += ` L ${x.toFixed(2)} ${(y + h).toFixed(2)}`;
    }

    // Left edge: (x, y + h) -> (x, y)
    if (left === 0) {
      d += ` Z`;
    } else {
      const dx = -left * tab;
      d += ` L ${x.toFixed(2)} ${(y + h * 0.65).toFixed(2)}`;
      d += ` C ${(x + dx).toFixed(2)} ${(y + h * 0.68).toFixed(2)}, ${(x + dx).toFixed(2)} ${(y + h * 0.32).toFixed(2)}, ${x.toFixed(2)} ${(y + h * 0.35).toFixed(2)}`;
      d += ` Z`;
    }

    return d;
  }

  /* ==================== TAB 1: ONLINE INTERACTIVE JIGSAW ENGINE ==================== */
  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startPuzzleTimer() {
    clearInterval(timerHandle);
    timerSeconds = 0;
    $('metricTimer').textContent = '⏱️ 00:00';
    timerHandle = setInterval(() => {
      if (!puzzleFinished) {
        timerSeconds++;
        $('metricTimer').textContent = `⏱️ ${formatTime(timerSeconds)}`;
      }
    }, 1000);
  }

  function updateSolvedBadgeUI() {
    const baseSolved = ARTWORKS.filter(a => !a.isCustom && solvedIds.has(a.id)).length;
    $('solvedCounterPill').textContent = `🏆 ${baseSolved} / 7`;
  }

  function renderPlayGallery() {
    const strip = $('playThumbStrip');
    strip.innerHTML = '';
    ARTWORKS.forEach((art, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'art-thumb-btn' + (idx === activeArtIdx ? ' active' : '');
      const isDone = solvedIds.has(art.id);
      btn.innerHTML = `
        <div class="art-thumb-img-box">
          <img src="${art.dataUrl || art.src}" alt="${art.shortZh}" loading="lazy" />
          ${art.isChallenge ? '<span class="thumb-chal-tag">⭐挑战</span>' : ''}
          ${isDone ? '<span class="thumb-done-badge">✓</span>' : ''}
        </div>
        <div class="art-thumb-label">
          <span class="t-zh">${art.shortZh}</span>
          <span class="t-en">${art.shortEn}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        activeArtIdx = idx;
        // Auto-suggest 16 pieces for challenge maps if still on 4/6, or keep user's choice
        playTone(659.25, 0, 0.18, 0.07);
        initOnlinePuzzle();
      });
      strip.appendChild(btn);
      if (idx === activeArtIdx) {
        setTimeout(() => btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }), 50);
      }
    });
    updateSolvedBadgeUI();
  }

  function clearTapSelection() {
    selectedPieceIdx = null;
    piecesState.forEach(p => p.trayBtn?.classList.remove('selected'));
    $('tapClueBanner').classList.add('hidden');
  }

  function selectPieceByTap(piece) {
    if (piece.placed) return;
    if (selectedPieceIdx === piece.idx) {
      clearTapSelection();
      return;
    }
    selectedPieceIdx = piece.idx;
    piecesState.forEach(p => p.trayBtn?.classList.toggle('selected', p.idx === piece.idx));
    $('tapClueBanner').classList.remove('hidden');
    playTone(587.33, 0, 0.16, 0.07);

    // On mobile vertical stack, gently scroll board into comfortable view
    if (window.innerWidth <= 980) {
      const boardRect = $('jigsawBoardWrap').getBoundingClientRect();
      if (boardRect.top < 70 || boardRect.bottom > window.innerHeight) {
        $('boardColumn').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function renderSeekChecklist(container, items) {
    container.innerHTML = '';
    if (!items || !items.length) return;
    items.forEach((it) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seek-item-chip';
      btn.innerHTML = `
        <span class="seek-box-ico">☐</span>
        <span class="bi-stack">
          <span class="t-zh">${it.zh}</span>
          <span class="t-en">${it.en}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        const on = btn.classList.toggle('found');
        btn.querySelector('.seek-box-ico').textContent = on ? '✅' : '☐';
        if (on) {
          sfxSnap(3);
          const r = btn.getBoundingClientRect();
          spawnBurstAt(r.left + r.width / 2, r.top + r.height / 2, 6);
        }
      });
      container.appendChild(btn);
    });
  }

  function placePieceSuccess(piece, burstX, burstY) {
    if (piece.placed) return;
    piece.placed = true;
    piece.trayBtn.classList.add('placed');
    piece.trayBtn.classList.remove('selected', 'dragging-out');
    piece.boardGroup.style.opacity = '1';
    piece.slotEl.style.pointerEvents = 'none';
    piece.slotEl.classList.remove('drag-near', 'hint-flash', 'selectable-hover');

    if (selectedPieceIdx === piece.idx) clearTapSelection();

    placedCount++;
    $('metricProgress').textContent = `🧩 ${placedCount} / ${totalPiecesCount}`;
    sfxSnap(placedCount);
    spawnBurstAt(burstX, burstY, 9);

    if (placedCount >= totalPiecesCount) {
      onPuzzleComplete();
    }
  }

  function onPuzzleComplete() {
    puzzleFinished = true;
    clearInterval(timerHandle);
    clearTapSelection();

    const art = ARTWORKS[activeArtIdx];
    solvedIds.add(art.id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...solvedIds]));
    } catch (_) {}

    // Fade out dashed cut outlines on the board to showcase pristine full artwork!
    const outlinesGroup = $('jigsawBoardSvg').querySelector('#boardCutOutlines');
    if (outlinesGroup) outlinesGroup.style.opacity = '0';
    const pieceBorders = $('jigsawBoardSvg').querySelectorAll('.placed-piece-border');
    pieceBorders.forEach(b => { b.style.opacity = '0'; });

    $('jigsawBoardWrap').classList.add('completed-glow');
    renderPlayGallery();
    sfxVictory();

    const br = $('jigsawBoardWrap').getBoundingClientRect();
    spawnBurstAt(br.left + br.width * 0.3, br.top + br.height * 0.4, 12);
    setTimeout(() => spawnBurstAt(br.left + br.width * 0.7, br.top + br.height * 0.4, 12), 220);

    // Populate Victory Card
    $('trayPanel').classList.add('hidden');
    $('victoryPanel').classList.remove('hidden');
    $('victoryStatsLine').textContent = `✨ 难度：${totalPiecesCount} 片 ｜ 用时：${formatTime(timerSeconds)}`;
    $('victoryVerseZh').textContent = art.verseZh;
    $('victoryVerseEn').textContent = art.verseEn;

    if (art.seekItems && art.seekItems.length) {
      $('victorySeekBox').classList.remove('hidden');
      renderSeekChecklist($('victorySeekList'), art.seekItems);
    } else {
      $('victorySeekBox').classList.add('hidden');
    }
  }

  function attachPieceInteraction(piece) {
    const btn = piece.trayBtn;
    let dragging = false;
    let ghostEl = null;
    let startX = 0, startY = 0;
    let activePtrId = null;

    function getTargetSlotCenter() {
      const r = piece.slotEl.getBoundingClientRect();
      return {
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        w: r.width,
        h: r.height,
        rect: r
      };
    }

    function cleanupDrag() {
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
      btn.classList.remove('dragging-out');
      piece.slotEl.classList.remove('drag-near');
      dragging = false;
      activePtrId = null;
    }

    btn.addEventListener('pointerdown', (e) => {
      if (piece.placed) return;
      e.preventDefault();
      activePtrId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragging = false;
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    });

    btn.addEventListener('pointermove', (e) => {
      if (activePtrId !== e.pointerId || piece.placed) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!dragging && Math.hypot(dx, dy) > 7) {
        dragging = true;
        clearTapSelection();
        btn.classList.add('dragging-out');

        const slotInfo = getTargetSlotCenter();
        ghostEl = document.createElement('div');
        ghostEl.className = 'floating-drag-piece';
        // Match board piece scale (plus 36% tab padding around cell)
        const gw = Math.max(84, slotInfo.w * 1.5);
        const gh = Math.max(68, slotInfo.h * 1.5);
        ghostEl.style.width = `${gw}px`;
        ghostEl.style.height = `${gh}px`;
        ghostEl.innerHTML = piece.svgMarkup.replace(/id="([^"]+)"/g, 'id="$1-drag"').replace(/url\(#([^)]+)\)/g, 'url(#$1-drag)');
        $('dragGhostLayer').appendChild(ghostEl);
      }

      if (dragging && ghostEl) {
        ghostEl.style.left = `${e.clientX}px`;
        ghostEl.style.top = `${e.clientY}px`;

        const slotInfo = getTargetSlotCenter();
        const dist = Math.hypot(e.clientX - slotInfo.cx, e.clientY - slotInfo.cy);
        const snapRadius = Math.max(slotInfo.w, slotInfo.h) * 0.68;
        piece.slotEl.classList.toggle('drag-near', dist <= snapRadius);
      }
    });

    function finishPointer(e) {
      if (activePtrId !== e.pointerId) return;
      try { btn.releasePointerCapture(e.pointerId); } catch (_) {}

      if (!dragging) {
        cleanupDrag();
        selectPieceByTap(piece);
        return;
      }

      const slotInfo = getTargetSlotCenter();
      const dist = Math.hypot(e.clientX - slotInfo.cx, e.clientY - slotInfo.cy);
      const snapRadius = Math.max(slotInfo.w, slotInfo.h) * 0.68;

      cleanupDrag();

      if (dist <= snapRadius) {
        placePieceSuccess(piece, slotInfo.cx, slotInfo.cy);
      } else {
        // Check if dropped inside the board but on a wrong spot
        const br = $('jigsawBoardWrap').getBoundingClientRect();
        if (e.clientX >= br.left && e.clientX <= br.right && e.clientY >= br.top && e.clientY <= br.bottom) {
          sfxWrong();
        }
      }
    }

    btn.addEventListener('pointerup', finishPointer);
    btn.addEventListener('pointercancel', cleanupDrag);
  }

  function syncGhostVisibility() {
    const ghostImg = $('jigsawBoardSvg').querySelector('#boardGhostImage');
    if (ghostImg) {
      ghostImg.setAttribute('opacity', showGhostGuide ? '0.28' : '0');
    }
    $('btnToggleGhost').classList.toggle('active', showGhostGuide);
    $('ghostEyeIcon').textContent = showGhostGuide ? '👁️' : '🙈';
    $('ghostTxtZh').textContent = showGhostGuide ? '底图浅影：开' : '底图浅影：关';
    $('ghostTxtEn').textContent = showGhostGuide ? 'Guide: ON' : 'Guide: OFF';
  }

  function initOnlinePuzzle() {
    const art = ARTWORKS[activeArtIdx];
    if (!art) return;

    puzzleFinished = false;
    placedCount = 0;
    clearTapSelection();

    const [cols, rows] = currentDims.split('x').map(Number);
    totalPiecesCount = cols * rows;

    // Header & Scripture Texts
    $('playStoryBadge').textContent = art.badge;
    $('playStoryTitleZh').textContent = art.titleZh;
    $('playStoryTitleEn').textContent = art.titleEn;
    $('playVerseZh').textContent = art.verseZh;
    $('playVerseEn').textContent = art.verseEn;
    $('metricProgress').textContent = `🧩 0 / ${totalPiecesCount}`;

    $('trayPanel').classList.remove('hidden');
    $('victoryPanel').classList.add('hidden');
    $('jigsawBoardWrap').classList.remove('completed-glow');

    // Sync Difficulty Pills & Gallery
    document.querySelectorAll('.diff-pill').forEach(b => {
      b.classList.toggle('active', b.dataset.dims === currentDims);
    });
    renderPlayGallery();

    // Build SVG Jigsaw Board (Exact 4:3 = 1200 x 900)
    const W = 1200, H = 900;
    const cellW = W / cols, cellH = H / rows;
    const imgHref = art.dataUrl || art.src;

    // Deterministic or randomized tab directions
    const hTabs = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols - 1 }, (__, c) => ((r + c) % 2 === 0 ? 1 : -1))
    );
    const vTabs = Array.from({ length: rows - 1 }, (_, r) =>
      Array.from({ length: cols }, (__, c) => ((r + c) % 2 === 0 ? -1 : 1))
    );

    const svg = $('jigsawBoardSvg');
    const hitGrid = $('boardHitGrid');
    const tray = $('piecesTrayGrid');
    tray.classList.toggle('dense-tray', totalPiecesCount >= 16);

    svg.innerHTML = '';
    hitGrid.innerHTML = '';
    tray.innerHTML = '';
    piecesState = [];

    const NS = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(NS, 'defs');
    svg.appendChild(defs);

    // 1. Ghost Guide Image
    const ghostImg = document.createElementNS(NS, 'image');
    ghostImg.setAttribute('id', 'boardGhostImage');
    ghostImg.setAttribute('href', imgHref);
    ghostImg.setAttribute('x', '0');
    ghostImg.setAttribute('y', '0');
    ghostImg.setAttribute('width', W);
    ghostImg.setAttribute('height', H);
    ghostImg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    ghostImg.setAttribute('opacity', showGhostGuide ? '0.28' : '0');
    svg.appendChild(ghostImg);

    // 2. Dashed Jigsaw Slot Outlines Group
    const outlinesGroup = document.createElementNS(NS, 'g');
    outlinesGroup.setAttribute('id', 'boardCutOutlines');
    outlinesGroup.style.transition = 'opacity 0.35s ease';
    svg.appendChild(outlinesGroup);

    // 3. Placed Pieces Layer
    const placedLayer = document.createElementNS(NS, 'g');
    svg.appendChild(placedLayer);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const top = r === 0 ? 0 : -vTabs[r - 1][c];
        const bottom = r === rows - 1 ? 0 : vTabs[r][c];
        const left = c === 0 ? 0 : -hTabs[r][c - 1];
        const right = c === cols - 1 ? 0 : hTabs[r][c];

        const tx = c * cellW;
        const ty = r * cellH;
        const piecePath = buildJigsawPiecePath(tx, ty, cellW, cellH, top, right, bottom, left);
        const clipId = `bclip-${activeArtIdx}-${cols}x${rows}-${idx}`;

        const clip = document.createElementNS(NS, 'clipPath');
        clip.setAttribute('id', clipId);
        const cp = document.createElementNS(NS, 'path');
        cp.setAttribute('d', piecePath);
        clip.appendChild(cp);
        defs.appendChild(clip);

        // Dashed slot guide on board
        const outline = document.createElementNS(NS, 'path');
        outline.setAttribute('d', piecePath);
        outline.setAttribute('fill', 'none');
        outline.setAttribute('stroke', 'rgba(248, 250, 252, 0.32)');
        outline.setAttribute('stroke-width', '4');
        outline.setAttribute('stroke-dasharray', '14 10');
        outlinesGroup.appendChild(outline);

        // Placed piece visual group (hidden until placed)
        const g = document.createElementNS(NS, 'g');
        g.style.opacity = '0';
        g.style.transition = 'opacity 0.22s ease';
        const im = document.createElementNS(NS, 'image');
        im.setAttribute('href', imgHref);
        im.setAttribute('x', '0');
        im.setAttribute('y', '0');
        im.setAttribute('width', W);
        im.setAttribute('height', H);
        im.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        im.setAttribute('clip-path', `url(#${clipId})`);

        const border = document.createElementNS(NS, 'path');
        border.setAttribute('class', 'placed-piece-border');
        border.setAttribute('d', piecePath);
        border.setAttribute('fill', 'none');
        border.setAttribute('stroke', 'rgba(255, 255, 255, 0.55)');
        border.setAttribute('stroke-width', '3.5');
        border.style.transition = 'opacity 0.4s ease';

        g.appendChild(im);
        g.appendChild(border);
        placedLayer.appendChild(g);

        // Interactive Hit Slot on Board (for Tap-to-Place)
        const slotEl = document.createElement('div');
        slotEl.className = 'board-slot-cell selectable-hover';
        slotEl.style.left = `${(c / cols) * 100}%`;
        slotEl.style.top = `${(r / rows) * 100}%`;
        slotEl.style.width = `${100 / cols}%`;
        slotEl.style.height = `${100 / rows}%`;

        slotEl.addEventListener('click', () => {
          if (selectedPieceIdx === null) return;
          const chosen = piecesState.find(p => p.idx === selectedPieceIdx);
          if (!chosen || chosen.placed) return;

          if (chosen.idx === idx) {
            const sr = slotEl.getBoundingClientRect();
            placePieceSuccess(chosen, sr.left + sr.width / 2, sr.top + sr.height / 2);
          } else {
            sfxWrong();
            slotEl.classList.remove('wrong-shake');
            void slotEl.offsetWidth;
            slotEl.classList.add('wrong-shake');
          }
        });

        hitGrid.appendChild(slotEl);

        // Tray Piece SVG Markup
        const pad = Math.min(cellW, cellH) * 0.25;
        const vx = tx - pad, vy = ty - pad, vw = cellW + pad * 2, vh = cellH + pad * 2;
        const tclip = `tclip-${activeArtIdx}-${cols}x${rows}-${idx}`;
        const svgMarkup = `
          <svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="xMidYMid meet">
            <defs><clipPath id="${tclip}"><path d="${piecePath}" /></clipPath></defs>
            <image href="${imgHref}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${tclip})" />
            <path d="${piecePath}" fill="none" stroke="#ffffff" stroke-width="8" stroke-linejoin="round" />
          </svg>`;

        const trayBtn = document.createElement('button');
        trayBtn.type = 'button';
        trayBtn.className = 'tray-piece-btn';
        trayBtn.setAttribute('aria-label', `拼图碎片 ${idx + 1}`);
        trayBtn.innerHTML = svgMarkup;

        const pieceObj = {
          idx, r, c, placed: false, piecePath, tx, ty, cellW, cellH,
          boardGroup: g, slotEl, trayBtn, svgMarkup
        };
        attachPieceInteraction(pieceObj);
        piecesState.push(pieceObj);
      }
    }

    // Shuffle pieces into tray
    shuffleTrayPieces();
    startPuzzleTimer();
  }

  function shuffleTrayPieces() {
    const tray = $('piecesTrayGrid');
    const unplaced = piecesState.filter(p => !p.placed);
    unplaced.sort(() => Math.random() - 0.5).forEach(p => tray.appendChild(p.trayBtn));
  }

  function giveOneHint() {
    const remaining = piecesState.filter(p => !p.placed);
    if (!remaining.length) return;
    const target = selectedPieceIdx !== null
      ? remaining.find(p => p.idx === selectedPieceIdx) || remaining[0]
      : remaining[Math.floor(Math.random() * remaining.length)];

    selectPieceByTap(target);
    target.trayBtn.classList.remove('hint-flash');
    target.slotEl.classList.remove('hint-flash');
    void target.slotEl.offsetWidth;
    target.trayBtn.classList.add('hint-flash');
    target.slotEl.classList.add('hint-flash');
    target.trayBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    playTone(880, 0, 0.25, 0.08);
  }

  function openReferenceModal() {
    const art = ARTWORKS[activeArtIdx];
    if (!art) return;
    $('refModalTitleZh').textContent = `🖼️ 完整参考图：${art.titleZh}`;
    $('refModalTitleEn').textContent = `Reference: ${art.titleEn}`;
    $('refModalImg').src = art.dataUrl || art.src;
    $('refModalVerse').innerHTML = `
      <span class="bi-stack">
        <span class="t-zh">📖 ${art.verseZh}</span>
        <span class="t-en">📖 ${art.verseEn}</span>
      </span>`;

    if (art.seekItems && art.seekItems.length) {
      $('refModalSeekWrap').classList.remove('hidden');
      renderSeekChecklist($('refModalSeekList'), art.seekItems);
    } else {
      $('refModalSeekWrap').classList.add('hidden');
    }

    $('refModalBackdrop').classList.remove('hidden');
    playTone(783.99, 0, 0.2, 0.07);
  }

  /* ==================== TAB 2: PRINT A4 REFERENCE & 300-DPI PDF EXPORTER ==================== */
  function getPrintImgSrc(art) {
    return art.dataUrl || art.src;
  }

  function countPiecesNum(dims) {
    const [c, r] = dims.split('x').map(Number);
    return c * r;
  }

  function renderPrintPicker() {
    const grid = $('printPickerGrid');
    grid.innerHTML = ARTWORKS.map((p, idx) => `
      <div class="p-pic-card ${p.selected ? 'selected' : ''}" data-pidx="${idx}">
        <div class="p-pic-thumb">
          <img src="${getPrintImgSrc(p)}" alt="${p.shortZh}" loading="lazy" />
          <span class="p-check-box">${p.selected ? '✓' : ''}</span>
        </div>
        <div class="p-pic-name">${p.shortZh}</div>
        <select class="p-piece-select" data-piece-idx="${idx}" title="单独设定这张图的切割片数">
          ${PRINT_PIECE_OPTS.map(o => `<option value="${o.val}" ${p.printPieces === o.val ? 'selected' : ''}>${o.label}</option>`).join('')}
        </select>
      </div>
    `).join('');

    grid.querySelectorAll('.p-pic-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.tagName === 'SELECT') return;
        const i = Number(card.dataset.pidx);
        ARTWORKS[i].selected = !ARTWORKS[i].selected;
        renderPrintPicker();
        renderPrintSheets();
      });
    });

    grid.querySelectorAll('.p-piece-select').forEach(sel => {
      sel.addEventListener('click', e => e.stopPropagation());
      sel.addEventListener('change', (e) => {
        const i = Number(e.target.dataset.pieceIdx);
        ARTWORKS[i].printPieces = e.target.value;
        renderPrintSheets();
      });
    });
  }

  function buildPrintCutSvg(dims, style, isMat) {
    if (style === 'none') return '';
    const [cols, rows] = dims.split('x').map(Number);
    const W = 1200, H = 900;
    const cw = W / cols, ch = H / rows;
    const strokeColor = isMat ? 'rgba(30,41,59,0.34)' : 'rgba(255,255,255,0.94)';
    const shadowColor = isMat ? 'none' : 'rgba(15,23,42,0.68)';
    let paths = '';

    if (style === 'line') {
      for (let c = 1; c < cols; c++) {
        const x = (c * cw).toFixed(1);
        paths += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" />`;
      }
      for (let r = 1; r < rows; r++) {
        const y = (r * ch).toFixed(1);
        paths += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" />`;
      }
    } else {
      for (let c = 1; c < cols; c++) {
        const x = c * cw;
        let d = `M ${x} 0`;
        for (let r = 0; r < rows; r++) {
          const y0 = r * ch;
          const dir = (r + c) % 2 === 0 ? 1 : -1;
          const tab = Math.min(cw, ch) * 0.16 * dir;
          d += ` L ${x} ${y0 + ch * 0.36}`;
          d += ` C ${x + tab} ${y0 + ch * 0.34}, ${x + tab} ${y0 + ch * 0.66}, ${x} ${y0 + ch * 0.64}`;
          d += ` L ${x} ${y0 + ch}`;
        }
        paths += `<path d="${d}" fill="none" />`;
      }
      for (let r = 1; r < rows; r++) {
        const y = r * ch;
        let d = `M 0 ${y}`;
        for (let c = 0; c < cols; c++) {
          const x0 = c * cw;
          const dir = (r + c) % 2 === 0 ? -1 : 1;
          const tab = Math.min(cw, ch) * 0.16 * dir;
          d += ` L ${x0 + cw * 0.36} ${y}`;
          d += ` C ${x0 + cw * 0.34} ${y + tab}, ${x0 + cw * 0.66} ${y + tab}, ${x0 + cw * 0.64} ${y}`;
          d += ` L ${x0 + cw} ${y}`;
        }
        paths += `<path d="${d}" fill="none" />`;
      }
    }

    return `
      <svg class="cut-overlay" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        ${shadowColor !== 'none' ? `<g stroke="${shadowColor}" stroke-width="5" stroke-dasharray="14 10" fill="none">${paths}</g>` : ''}
        <g stroke="${strokeColor}" stroke-width="2.6" stroke-dasharray="14 10" fill="none">${paths}</g>
      </svg>`;
  }

  function getActivePagesPlan() {
    const activePics = ARTWORKS.filter(p => p.selected);
    const wantRef = $('chkModeRef').checked;
    const wantCut = $('chkModeCut').checked;
    const wantMat = $('chkModeMat').checked;
    const refPerPage = Number($('selRefLayout').value);
    const cutStyle = $('selCutStyle').value;
    const withText = $('selHeaderMode').value === 'with_text';

    const pages = [];
    if (wantRef && activePics.length) {
      if (refPerPage === 1) {
        activePics.forEach(p => pages.push({ kind: 'ref1', item: p, withText }));
      } else {
        for (let i = 0; i < activePics.length; i += refPerPage) {
          pages.push({
            kind: 'refMulti',
            perPage: refPerPage,
            items: activePics.slice(i, i + refPerPage),
            withText
          });
        }
      }
    }

    activePics.forEach(p => {
      if (wantCut) pages.push({ kind: 'cut', item: p, dims: p.printPieces, cutStyle, withText });
      if (wantMat) pages.push({ kind: 'mat', item: p, dims: p.printPieces, cutStyle, withText });
    });

    return pages;
  }

  function renderPrintSheets() {
    ['Ref', 'Cut', 'Mat'].forEach(k => {
      const chk = $('chkMode' + k);
      $('boxMode' + k).classList.toggle('checked', chk.checked);
    });

    const pages = getActivePagesPlan();
    const selCount = ARTWORKS.filter(p => p.selected).length;
    $('printPreviewSummary').innerHTML = pages.length
      ? `<span>📋 已勾选 <strong>${selCount}</strong> 幅图画，共生成 <strong>${pages.length}</strong> 页 A4 横向印稿预览。</span><span>💡 提示：拿去打印店只需点绿色「输出高清 PDF」保存文件，交代「A4 横向原尺寸彩印」即可！</span>`
      : `<span style="color:#fca5a5;font-weight:800;">⚠️ 请至少勾选 1 幅图画与 1 种 A4 页面类型！</span>`;

    $('btnExportPdf').disabled = pages.length === 0;

    $('sheetsMount').innerHTML = pages.map(pg => {
      const bleedCls = pg.withText ? '' : 'full-bleed-mode';

      if (pg.kind === 'ref1') {
        const p = pg.item;
        return `
          <section class="a4-sheet ${bleedCls}">
            ${pg.withText ? `
              <div class="sheet-head">
                <div class="sheet-title">🖼️ 拼图完整参考图：${p.printTitle}</div>
                <div class="sheet-sub">亚罗士打华人卫理公会 · 2026 主日学圣经学校</div>
              </div>` : ''}
            <div class="sheet-puzzle-frame">
              <img src="${getPrintImgSrc(p)}" alt="${p.printTitle}" class="sheet-puzzle-img" />
            </div>
            ${pg.withText ? `
              <div class="sheet-foot">
                <span>📖 ${p.verseZh}</span>
                <span>👀 完整对照参考图（请勿剪裁，供学生对照拼图）</span>
              </div>` : ''}
          </section>`;
      }

      if (pg.kind === 'refMulti') {
        const colsCls = pg.perPage === 2 ? 'cols-2' : 'cols-4';
        return `
          <section class="a4-sheet ${bleedCls}">
            ${pg.withText ? `
              <div class="sheet-head">
                <div class="sheet-title">🖼️ 桌面拼图参考卡（1页${pg.perPage}张 · 可裁开分发对照）</div>
                <div class="sheet-sub">2026 主日学圣经学校《上帝永不改变的救赎计划》</div>
              </div>` : ''}
            <div class="ref-multi-grid ${colsCls}">
              ${pg.items.map(it => `
                <div class="ref-card-cell">
                  <div class="cell-img-box"><img src="${getPrintImgSrc(it)}" alt="${it.shortZh}" /></div>
                  ${pg.withText ? `<div class="cell-cap"><span>🖼️ ${it.shortZh}（参考图）</span><span>${it.verseZh.split('——')[1] || ''}</span></div>` : ''}
                </div>`).join('')}
            </div>
          </section>`;
      }

      if (pg.kind === 'cut') {
        const p = pg.item;
        const totalPcs = countPiecesNum(pg.dims);
        return `
          <section class="a4-sheet ${bleedCls}">
            ${pg.withText ? `
              <div class="sheet-head">
                <div class="sheet-title">✂️ 剪裁用拼图卡（${totalPcs}片）：${p.printTitle}</div>
                <div class="sheet-sub">亚罗士打华人卫理公会 · 2026 主日学圣经学校</div>
              </div>` : ''}
            <div class="sheet-puzzle-frame">
              <img src="${getPrintImgSrc(p)}" alt="${p.printTitle}" class="sheet-puzzle-img" />
              ${buildPrintCutSvg(pg.dims, pg.cutStyle, false)}
            </div>
            ${pg.withText ? `
              <div class="sheet-foot">
                <span>📖 ${p.verseZh}</span>
                <span>✂️ 建议 200g–250g 卡纸打印并过塑后沿虚线剪成 ${totalPcs} 片</span>
              </div>` : ''}
          </section>`;
      }

      const p = pg.item;
      const totalPcs = countPiecesNum(pg.dims);
      return `
        <section class="a4-sheet ${bleedCls}">
          ${pg.withText ? `
            <div class="sheet-head">
              <div class="sheet-title">🧩 拼图对位底板（${totalPcs}格）：${p.printTitle}</div>
              <div class="sheet-sub">上帝永不改变的救赎计划 · 2026 主日学圣经学校</div>
            </div>` : ''}
          <div class="sheet-puzzle-frame">
            <img src="${getPrintImgSrc(p)}" alt="${p.printTitle}" class="sheet-puzzle-img faded-mat" />
            ${buildPrintCutSvg(pg.dims, pg.cutStyle, true)}
          </div>
          ${pg.withText ? `
            <div class="sheet-foot">
              <span>📖 ${p.verseZh}</span>
              <span>🌟 此页不剪开！请把剪好的 ${totalPcs} 片彩色拼图块摆在底板上对位</span>
            </div>` : ''}
        </section>`;
    }).join('');
  }

  /* ==================== 300-DPI CANVAS & NATIVE PDF 1.4 BINARY EXPORTER ==================== */
  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('图片加载失败: ' + src.slice(0, 60)));
      img.src = src;
    });
  }

  function drawCoverImage(ctx, img, x, y, w, h, alpha = 1) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.globalAlpha = alpha;
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let dw = w, dh = h, dx = x, dy = y;
    if (ir > br) {
      dh = h;
      dw = h * ir;
      dx = x - (dw - w) / 2;
    } else {
      dw = w;
      dh = w / ir;
      dy = y - (dh - h) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function strokeCutLinesCanvas(ctx, x, y, w, h, dims, cutStyle, isMat, scale) {
    if (cutStyle === 'none') return;
    const [cols, rows] = dims.split('x').map(Number);
    const cw = w / cols, ch = h / rows;

    function traceAllPaths() {
      ctx.beginPath();
      if (cutStyle === 'line') {
        for (let c = 1; c < cols; c++) {
          const lx = x + c * cw;
          ctx.moveTo(lx, y);
          ctx.lineTo(lx, y + h);
        }
        for (let r = 1; r < rows; r++) {
          const ly = y + r * ch;
          ctx.moveTo(x, ly);
          ctx.lineTo(x + w, ly);
        }
      } else {
        for (let c = 1; c < cols; c++) {
          const lx = x + c * cw;
          ctx.moveTo(lx, y);
          for (let r = 0; r < rows; r++) {
            const y0 = y + r * ch;
            const dir = (r + c) % 2 === 0 ? 1 : -1;
            const tab = Math.min(cw, ch) * 0.16 * dir;
            ctx.lineTo(lx, y0 + ch * 0.36);
            ctx.bezierCurveTo(lx + tab, y0 + ch * 0.34, lx + tab, y0 + ch * 0.66, lx, y0 + ch * 0.64);
            ctx.lineTo(lx, y0 + ch);
          }
        }
        for (let r = 1; r < rows; r++) {
          const ly = y + r * ch;
          ctx.moveTo(x, ly);
          for (let c = 0; c < cols; c++) {
            const x0 = x + c * cw;
            const dir = (r + c) % 2 === 0 ? -1 : 1;
            const tab = Math.min(cw, ch) * 0.16 * dir;
            ctx.lineTo(x0 + cw * 0.36, ly);
            ctx.bezierCurveTo(x0 + cw * 0.34, ly + tab, x0 + cw * 0.66, ly + tab, x0 + cw * 0.64, ly);
            ctx.lineTo(x0 + cw, ly);
          }
        }
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.setLineDash([24 * scale, 16 * scale]);
    ctx.lineCap = 'round';

    if (!isMat) {
      traceAllPaths();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 8.5 * scale;
      ctx.stroke();
    }

    traceAllPaths();
    ctx.strokeStyle = isMat ? 'rgba(30, 41, 59, 0.36)' : 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 4.5 * scale;
    ctx.stroke();
    ctx.restore();
  }

  async function renderPageToJpegBytes(canvas, pg, dpi) {
    const W = dpi === 300 ? 3508 : 2339;
    const H = dpi === 300 ? 2480 : 1654;
    const s = W / 3508;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const padX = Math.round((pg.withText ? 140 : 95) * s);
    const padY = Math.round((pg.withText ? 115 : 95) * s);
    const fontFamily = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';

    if (pg.kind === 'refMulti') {
      let boxY = padY;
      let boxH = H - padY * 2;
      if (pg.withText) {
        ctx.fillStyle = '#0f172a';
        ctx.font = `900 ${Math.round(44 * s)}px ${fontFamily}`;
        ctx.fillText(`拼图桌面参考卡（1页${pg.perPage}张 · 可裁开分发对照）`, padX, padY + Math.round(42 * s));

        ctx.fillStyle = '#64748b';
        ctx.font = `700 ${Math.round(30 * s)}px ${fontFamily}`;
        const rightTxt = '2026 主日学圣经学校《上帝永不改变的救赎计划》';
        ctx.fillText(rightTxt, W - padX - ctx.measureText(rightTxt).width, padY + Math.round(40 * s));

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = Math.max(2, 3 * s);
        ctx.beginPath();
        ctx.moveTo(padX, padY + Math.round(64 * s));
        ctx.lineTo(W - padX, padY + Math.round(64 * s));
        ctx.stroke();

        boxY = padY + Math.round(90 * s);
        boxH = H - boxY - padY;
      }

      const gap = Math.round(44 * s);
      const cols = 2;
      const rows = pg.perPage === 2 ? 1 : 2;
      const cellW = (W - padX * 2 - gap) / cols;
      const cellH = pg.perPage === 2 ? Math.min(boxH, cellW * 0.82) : (boxH - gap) / rows;
      const startY = boxY + (boxH - (rows * cellH + (rows - 1) * gap)) / 2;

      for (let idx = 0; idx < pg.items.length; idx++) {
        const it = pg.items[idx];
        const c = idx % 2;
        const r = Math.floor(idx / 2);
        const cx = padX + c * (cellW + gap);
        const cy = startY + r * (cellH + gap);

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = Math.max(2, 4 * s);
        ctx.strokeRect(cx, cy, cellW, cellH);

        const innerPad = Math.round(22 * s);
        const capH = pg.withText ? Math.round(52 * s) : 0;
        const img = await loadImageElement(getPrintImgSrc(it));
        drawCoverImage(ctx, img, cx + innerPad, cy + innerPad, cellW - innerPad * 2, cellH - innerPad * 2 - capH, 1);

        if (pg.withText) {
          ctx.fillStyle = '#1e293b';
          ctx.font = `800 ${Math.round(28 * s)}px ${fontFamily}`;
          ctx.fillText(`${it.shortZh}（完整参考图）`, cx + innerPad, cy + cellH - Math.round(22 * s));
        }
      }
    } else {
      const p = pg.item;
      const img = await loadImageElement(getPrintImgSrc(p));
      let frameX = padX;
      let frameY = padY;
      let frameW = W - padX * 2;
      let frameH = H - padY * 2;

      if (pg.withText) {
        const totalPcs = pg.dims ? countPiecesNum(pg.dims) : 0;
        const headTitle = pg.kind === 'ref1'
          ? `拼图完整参考图：${p.printTitle}`
          : pg.kind === 'cut'
          ? `剪裁用拼图卡（${totalPcs}片）：${p.printTitle}`
          : `拼图对位底板（${totalPcs}格）：${p.printTitle}`;

        ctx.fillStyle = '#0f172a';
        ctx.font = `900 ${Math.round(42 * s)}px ${fontFamily}`;
        ctx.fillText(headTitle, padX, padY + Math.round(42 * s));

        const subTxt = '亚罗士打华人卫理公会 · 2026 主日学圣经学校';
        ctx.fillStyle = '#64748b';
        ctx.font = `700 ${Math.round(29 * s)}px ${fontFamily}`;
        ctx.fillText(subTxt, W - padX - ctx.measureText(subTxt).width, padY + Math.round(40 * s));

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = Math.max(2, 3 * s);
        ctx.beginPath();
        ctx.moveTo(padX, padY + Math.round(64 * s));
        ctx.lineTo(W - padX, padY + Math.round(64 * s));
        ctx.stroke();

        const footH = Math.round(64 * s);
        frameY = padY + Math.round(88 * s);
        frameH = H - frameY - padY - footH;

        const footRight = pg.kind === 'ref1'
          ? '拼图对照参考图（请勿剪裁，供学生看着完整画面拼图）'
          : pg.kind === 'cut'
          ? `建议 200g-250g 卡纸打印并过塑后沿虚线剪成 ${totalPcs} 片`
          : `此页不剪开！请把剪好的 ${totalPcs} 片彩色拼图块摆在底板上对位`;

        const footY = frameY + frameH + Math.round(46 * s);
        ctx.fillStyle = '#334155';
        ctx.font = `700 ${Math.round(30 * s)}px ${fontFamily}`;
        ctx.fillText(p.verseZh, padX, footY);
        ctx.fillText(footRight, W - padX - ctx.measureText(footRight).width, footY);
      }

      drawCoverImage(ctx, img, frameX, frameY, frameW, frameH, pg.kind === 'mat' ? 0.26 : 1);

      if (pg.kind === 'cut' || pg.kind === 'mat') {
        strokeCutLinesCanvas(ctx, frameX, frameY, frameW, frameH, pg.dims, pg.cutStyle, pg.kind === 'mat', s);
      }

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = Math.max(3, 6 * s);
      ctx.strokeRect(frameX, frameY, frameW, frameH);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { bytes, width: W, height: H };
  }

  function assemblePdfBinary(jpegPages) {
    const enc = new TextEncoder();
    const chunks = [];
    let byteLen = 0;
    const offsets = [0];

    function pushStr(str) {
      const b = enc.encode(str);
      chunks.push(b);
      byteLen += b.byteLength;
    }
    function pushBytes(b) {
      chunks.push(b);
      byteLen += b.byteLength;
    }

    pushBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x34, 0x0A, 0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const pageObjIds = jpegPages.map((_, i) => 3 + i * 3);

    offsets[1] = byteLen;
    pushStr(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);

    offsets[2] = byteLen;
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => `${id} 0 R`).join(' ')}] /Count ${jpegPages.length} >>\nendobj\n`);

    const PW = '841.89', PH = '595.28';

    jpegPages.forEach((pg, i) => {
      const pageId = 3 + i * 3;
      const imgId = 4 + i * 3;
      const contentId = 5 + i * 3;

      offsets[pageId] = byteLen;
      pushStr(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`);

      offsets[imgId] = byteLen;
      pushStr(`${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.width} /Height ${pg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.byteLength} >>\nstream\n`);
      pushBytes(pg.bytes);
      pushStr(`\nendstream\nendobj\n`);

      const cmd = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q\n`;
      const cmdBytes = enc.encode(cmd);
      offsets[contentId] = byteLen;
      pushStr(`${contentId} 0 obj\n<< /Length ${cmdBytes.byteLength} >>\nstream\n`);
      pushBytes(cmdBytes);
      pushStr(`endstream\nendobj\n`);
    });

    const totalObjs = offsets.length;
    const xrefOffset = byteLen;
    pushStr(`xref\n0 ${totalObjs}\n`);
    pushStr(`0000000000 65535 f \n`);
    for (let id = 1; id < totalObjs; id++) {
      pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function exportPrintShopPdf() {
    const pages = getActivePagesPlan();
    if (!pages.length) return;

    const overlay = $('pdfOverlay');
    const fill = $('pdfProgFill');
    const sub = $('pdfModalSub');
    const dpi = Number($('selPdfDpi').value);

    overlay.classList.remove('hidden');
    fill.style.width = '4%';

    try {
      const canvas = document.createElement('canvas');
      const jpegPages = [];

      for (let i = 0; i < pages.length; i++) {
        sub.textContent = `正在渲染第 ${i + 1} / ${pages.length} 页高清 A4 印稿（${dpi} DPI）…`;
        fill.style.width = `${Math.round(((i + 0.5) / pages.length) * 92)}%`;
        await new Promise(r => setTimeout(r, 25));
        const rendered = await renderPageToJpegBytes(canvas, pages[i], dpi);
        jpegPages.push(rendered);
      }

      sub.textContent = '正在封装印刷店标准 A4 横向 PDF…';
      fill.style.width = '98%';
      await new Promise(r => setTimeout(r, 25));

      const pdfBlob = assemblePdfBinary(jpegPages);
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      const wantRef = $('chkModeRef').checked;
      const wantCut = $('chkModeCut').checked;
      const wantMat = $('chkModeMat').checked;
      const tag = [wantRef ? '参考图' : '', wantCut ? '拼图卡' : '', wantMat ? '底板' : ''].filter(Boolean).join('+');
      a.href = url;
      a.download = `2026主日学拼图_A4横向印刷稿_${tag}_共${pages.length}页.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      sfxVictory();
    } catch (err) {
      alert('导出 PDF 提示：若在本地 file:// 直接双击打开受浏览器安全限制，请直接通过主网页线上链接打开，或点击黄色「直接打印 A4 -> 另存为 PDF」。\n详情：' + err.message);
    } finally {
      overlay.classList.add('hidden');
    }
  }

  /* ==================== TAB SWITCHING & GLOBAL CONTROLS ==================== */
  function switchStudioTab(tabName) {
    const isPrint = tabName === 'print';
    $('tabBtnPlay').classList.toggle('active', !isPrint);
    $('tabBtnPrint').classList.toggle('active', isPrint);
    $('viewPlay').classList.toggle('active', !isPrint);
    $('viewPrint').classList.toggle('active', isPrint);
    if (isPrint) {
      renderPrintPicker();
      renderPrintSheets();
    }
  }

  function jumpToPrintSingleCurrent() {
    ARTWORKS.forEach((p, idx) => {
      p.selected = idx === activeArtIdx;
      if (idx === activeArtIdx && PRINT_PIECE_OPTS.some(o => o.val === currentDims)) {
        p.printPieces = currentDims;
      }
    });
    switchStudioTab('print');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCustomUpload(files, jumpToPlay) {
    const list = Array.from(files || []);
    if (!list.length) return;
    list.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 14) || '自选图片';
        const newArt = {
          id: 'cust_' + Date.now() + '_' + idx,
          badge: '自选图片',
          src: reader.result,
          dataUrl: reader.result,
          shortZh: `📷 ${cleanName}`,
          shortEn: `📷 ${cleanName}`,
          titleZh: `自选圣经拼图 · ${cleanName}`,
          titleEn: `Custom Puzzle · ${cleanName}`,
          printTitle: `${cleanName} | 2026 主日学圣经学校`,
          verseZh: '「上帝永不改变的救赎计划」—— 亚罗士打华人卫理公会 2026 VBS',
          verseEn: '“God’s Unchanging Plan of Salvation” — 2026 VBS',
          isChallenge: false,
          isCustom: true,
          selected: true,
          printPieces: currentDims
        };
        ARTWORKS.push(newArt);
        if (jumpToPlay) {
          activeArtIdx = ARTWORKS.length - 1;
          initOnlinePuzzle();
        } else {
          renderPrintPicker();
          renderPrintSheets();
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function init() {
    initBgCanvas();

    // Language Switch
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentLang = btn.dataset.lang;
        document.body.classList.remove('lang-zh', 'lang-both', 'lang-en');
        document.body.classList.add(`lang-${currentLang}`);
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b === btn));
        playTone(783.99, 0, 0.16, 0.06);
      });
    });

    // BGM & SFX Toggles
    const bgm = $('studioBgmAudio');
    $('btnStudioMusic').addEventListener('click', () => {
      if (!bgm) return;
      if (bgm.paused) {
        bgm.volume = 0.18;
        bgm.play().then(() => {
          $('btnStudioMusic').classList.add('active');
          $('studioMusicIcon').textContent = '🎵';
        }).catch(() => {});
      } else {
        bgm.pause();
        $('btnStudioMusic').classList.remove('active');
        $('studioMusicIcon').textContent = '🔇';
      }
    });

    $('btnStudioSfx').addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      $('btnStudioSfx').classList.toggle('active', sfxEnabled);
      $('studioSfxIcon').textContent = sfxEnabled ? '🔊' : '🔈';
      if (sfxEnabled) playTone(783.99, 0, 0.18, 0.08);
    });

    $('btnStudioFullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });

    // Mode Tabs
    $('tabBtnPlay').addEventListener('click', () => {
      playTone(659.25, 0, 0.16, 0.06);
      switchStudioTab('play');
    });
    $('tabBtnPrint').addEventListener('click', () => {
      playTone(659.25, 0, 0.16, 0.06);
      switchStudioTab('print');
    });

    // Difficulty Buttons
    document.querySelectorAll('.diff-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        currentDims = btn.dataset.dims;
        playTone(698.46, 0, 0.16, 0.07);
        initOnlinePuzzle();
      });
    });

    // Helper Buttons
    $('btnOpenRefModal').addEventListener('click', openReferenceModal);
    $('btnCloseRefModal').addEventListener('click', () => $('refModalBackdrop').classList.add('hidden'));
    $('refModalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('refModalBackdrop')) $('refModalBackdrop').classList.add('hidden');
    });

    $('btnToggleGhost').addEventListener('click', () => {
      showGhostGuide = !showGhostGuide;
      syncGhostVisibility();
      playTone(659.25, 0, 0.15, 0.06);
    });

    $('btnGiveHint').addEventListener('click', giveOneHint);
    $('btnCancelSelect').addEventListener('click', clearTapSelection);

    $('btnRandomPuzzle').addEventListener('click', () => {
      activeArtIdx = (activeArtIdx + 1) % ARTWORKS.length;
      playTone(783.99, 0, 0.18, 0.07);
      initOnlinePuzzle();
    });

    $('btnRestartPuzzle').addEventListener('click', () => {
      playTone(587.33, 0, 0.18, 0.07);
      initOnlinePuzzle();
    });

    $('btnShuffleTray').addEventListener('click', () => {
      shuffleTrayPieces();
      playTone(659.25, 0, 0.15, 0.06);
    });

    $('btnSpeakVerse').addEventListener('click', speakCurrentVerse);
    $('btnVictorySpeak').addEventListener('click', speakCurrentVerse);
    $('btnPrintCurrent').addEventListener('click', jumpToPrintSingleCurrent);
    $('btnVictoryPrint').addEventListener('click', jumpToPrintSingleCurrent);

    $('btnNextUnsolved').addEventListener('click', () => {
      const nextUnsolved = ARTWORKS.findIndex((a, i) => i !== activeArtIdx && !solvedIds.has(a.id));
      activeArtIdx = nextUnsolved >= 0 ? nextUnsolved : (activeArtIdx + 1) % ARTWORKS.length;
      initOnlinePuzzle();
    });

    $('btnLevelUpPieces').addEventListener('click', () => {
      const order = ['2x2', '3x2', '3x3', '4x3', '4x4', '6x4'];
      const idx = order.indexOf(currentDims);
      currentDims = order[Math.min(order.length - 1, idx + 1)];
      initOnlinePuzzle();
    });

    // Custom Image Uploads
    $('inpPlayCustomImg').addEventListener('change', (e) => {
      handleCustomUpload(e.target.files, true);
      e.target.value = '';
    });
    $('inpPrintCustomImg').addEventListener('change', (e) => {
      handleCustomUpload(e.target.files, false);
      e.target.value = '';
    });

    // Print Tab Bindings
    $('btnPrintSelAll').addEventListener('click', () => {
      ARTWORKS.forEach(p => { p.selected = true; });
      renderPrintPicker(); renderPrintSheets();
    });
    $('btnPrintSelBasic').addEventListener('click', () => {
      ARTWORKS.forEach(p => { p.selected = !p.isChallenge; });
      renderPrintPicker(); renderPrintSheets();
    });
    $('btnPrintSelChal').addEventListener('click', () => {
      ARTWORKS.forEach(p => { p.selected = !!p.isChallenge; });
      renderPrintPicker(); renderPrintSheets();
    });
    $('btnPrintSelNone').addEventListener('click', () => {
      ARTWORKS.forEach(p => { p.selected = false; });
      renderPrintPicker(); renderPrintSheets();
    });

    $('selGlobalPieces').addEventListener('change', (e) => {
      const val = e.target.value;
      ARTWORKS.forEach(p => { if (p.selected) p.printPieces = val; });
      renderPrintPicker();
      renderPrintSheets();
    });

    ['chkModeRef', 'chkModeCut', 'chkModeMat', 'selRefLayout', 'selCutStyle', 'selHeaderMode'].forEach(id => {
      $(id).addEventListener('change', renderPrintSheets);
    });

    $('btnExportPdf').addEventListener('click', exportPrintShopPdf);
    $('btnBrowserPrint').addEventListener('click', () => window.print());

    // Initial Boot
    initOnlinePuzzle();
    if (window.location.hash === '#print') {
      switchStudioTab('print');
    }
  }

  init();
})();
