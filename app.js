/* ==========================================================================
   VBS 2026 Master Engine — Perfected Edition
   - Pure Chinese Voice Reading (unless EN mode is explicitly chosen)
   - Authentic Child-Friendly Vernacular Holy Bible Verses
   - 4yo Tap-Follow-Place CarrySystem (Zero Hold-Down Drag Required!)
   - Silky Subpixel Sky Drift + 9 Illustrated Story Scenes + 8 Multi-Level Games
   ========================================================================== */

(() => {
  'use strict';

  const { icon3d, SVG, COLORING_PAGES, jigsawPiecePath } = window.VBSSprites;
  const Audio = window.VBSAudio;

  let currentScreen = 'screen-home';
  let langMode = 'zh'; // Default pure Chinese per user request ('zh' | 'bi' | 'en')
  let autoRead = false;
  let stars = JSON.parse(localStorage.getItem('vbs2026_stars') || '[false,false,false]');

  document.addEventListener('contextmenu', e => e.preventDefault());

  // Inject static SVG icons
  document.getElementById('home-cross-slot').innerHTML = SVG.goldenCross;
  document.getElementById('spot-cross-ico').innerHTML = SVG.goldenCross;
  document.getElementById('g5-jesus').innerHTML = SVG.jesus;
  document.getElementById('g5-lamb').innerHTML = SVG.fluffyLamb;
  document.getElementById('g6-ark-svg').innerHTML = SVG.noahsArk;

  // ==========================================================================
  // PURE CHINESE VOICE SYNTHESIS (Warm zh-CN Voice Selection!)
  // ==========================================================================
  let cachedVoices = [];
  if ('speechSynthesis' in window) {
    const loadV = () => { cachedVoices = window.speechSynthesis.getVoices(); };
    loadV();
    window.speechSynthesis.onvoiceschanged = loadV;
  }

  function pickVoice(isEn) {
    if (!cachedVoices.length && 'speechSynthesis' in window) {
      cachedVoices = window.speechSynthesis.getVoices();
    }
    if (isEn) {
      return cachedVoices.find(v => /en[-_](US|GB)/i.test(v.lang) && /Natural|Aria|Jenny|Zira|Google/i.test(v.name))
          || cachedVoices.find(v => /^en/i.test(v.lang));
    }
    return cachedVoices.find(v => /zh[-_](CN|SG|TW)/i.test(v.lang) && /Xiaoxiao|Xiaoyi|Yunxi|Natural|Google/i.test(v.name))
        || cachedVoices.find(v => /zh[-_](CN|SG)/i.test(v.lang))
        || cachedVoices.find(v => /^zh/i.test(v.lang));
  }

  // Always reads Chinese when in 'zh' or 'bi' mode; reads English ONLY when 'en' is selected!
  function speakNow(zhText, enText = '', force = true) {
    if (!force && !autoRead) return;
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const useEn = (langMode === 'en' && enText);
      const txt = useEn ? enText : zhText;
      if (!txt) return;
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = useEn ? 'en-US' : 'zh-CN';
      const v = pickVoice(useEn);
      if (v) u.voice = v;
      u.rate = 0.92;
      u.pitch = 1.06;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // ==========================================================================
  // SILKY SUBPIXEL SKY SWIMMING (Zero 1px CSS Jitter!)
  // ==========================================================================
  const skyDrifters = [
    { el: document.getElementById('drift-cloud1'),    x: 0.72, spd: 0.000038 },
    { el: document.getElementById('drift-cloud2'),    x: 0.14, spd: 0.000028 },
    { el: document.getElementById('drift-dove'),      x: 0.24, spd: 0.000046 },
    { el: document.getElementById('drift-butterfly'), x: 0.80, spd: -0.000042 }
  ];

  function animateSky() {
    if (currentScreen === 'screen-home' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const w = window.innerWidth;
      for (const d of skyDrifters) {
        d.x += d.spd;
        if (d.x > 1.06) d.x = -0.08;
        if (d.x < -0.09) d.x = 1.05;
        d.el.style.transform = `translate3d(${(d.x * w).toFixed(2)}px, 0, 0)`;
      }
    }
    requestAnimationFrame(animateSky);
  }
  requestAnimationFrame(animateSky);

  // ==========================================================================
  // 4-YEAR-OLD TAP-FOLLOW-PLACE CARRY SYSTEM (NO Hold-Down Drag Needed!)
  // ==========================================================================
  const floater = document.getElementById('carry-floater');
  let activeCarry = null; // { sourceEl, targets, onPlace, startX, startY, startTime }

  function clearCarry() {
    if (!activeCarry) return;
    activeCarry.sourceEl?.classList.remove('picked');
    activeCarry.targets.forEach(t => t.el.classList.remove('carry-target-glow', 'highlight-slot'));
    floater.style.display = 'none';
    floater.classList.remove('flying');
    floater.innerHTML = '';
    activeCarry = null;
  }

  function startCarry({ sourceEl, html, width, height, clientX, clientY, targets, onPlace }) {
    clearCarry();
    Audio.ensureCtx();
    Audio.sfx.pickup();
    sourceEl?.classList.add('picked');

    floater.innerHTML = html;
    floater.style.width = `${width}px`;
    floater.style.height = `${height}px`;
    floater.style.left = `${clientX}px`;
    floater.style.top = `${clientY}px`;
    floater.classList.remove('flying');
    floater.style.display = 'block';

    targets.forEach(t => {
      t.el.classList.add(t.glowClass || 'carry-target-glow');
    });

    activeCarry = { sourceEl, targets, onPlace, startX: clientX, startY: clientY, startTime: performance.now() };
  }

  function flyToTarget(targetObj) {
    if (!activeCarry) return;
    const { onPlace } = activeCarry;
    const r = targetObj.el.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;

    floater.classList.add('flying');
    floater.style.left = `${tx}px`;
    floater.style.top = `${ty}px`;
    floater.style.transform = 'translate(-50%, -50%) scale(0.95)';

    const savedCarry = activeCarry;
    activeCarry = null;
    savedCarry.sourceEl?.classList.remove('picked');
    savedCarry.targets.forEach(t => t.el.classList.remove('carry-target-glow', 'highlight-slot'));

    setTimeout(() => {
      floater.style.display = 'none';
      floater.classList.remove('flying');
      floater.style.transform = 'translate(-50%, -50%) scale(1.12)';
      onPlace(targetObj);
    }, 240);
  }

  // Move floater effortlessly with finger/cursor WITHOUT holding down!
  window.addEventListener('pointermove', e => {
    if (!activeCarry) return;
    floater.style.left = `${e.clientX}px`;
    floater.style.top = `${e.clientY}px`;
  });

  // Also allow placement if child taps a valid target OR slides & lifts over a valid target!
  window.addEventListener('pointerdown', e => {
    if (!activeCarry) return;
    // Ignore the exact same pointerdown that started the carry
    if (performance.now() - activeCarry.startTime < 80) return;

    // Did they tap on or near one of the valid targets?
    let best = null, bestDist = Infinity;
    for (const t of activeCarry.targets) {
      const r = t.el.getBoundingClientRect();
      const inside = e.clientX >= r.left - 36 && e.clientX <= r.right + 36 && e.clientY >= r.top - 36 && e.clientY <= r.bottom + 36;
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (inside && d < bestDist) { bestDist = d; best = t; }
    }
    if (best) {
      e.preventDefault();
      e.stopPropagation();
      flyToTarget(best);
    }
  }, true);

  window.addEventListener('pointerup', e => {
    if (!activeCarry) return;
    const movedDist = Math.hypot(e.clientX - activeCarry.startX, e.clientY - activeCarry.startY);
    if (movedDist > 45) {
      // Child glided finger in one stroke onto target -> place cleanly!
      for (const t of activeCarry.targets) {
        const r = t.el.getBoundingClientRect();
        if (e.clientX >= r.left - 45 && e.clientX <= r.right + 45 && e.clientY >= r.top - 45 && e.clientY <= r.bottom + 45) {
          flyToTarget(t);
          return;
        }
      }
    }
  });

  // ==========================================================================
  // 3D SPRITE PARTICLE FX ENGINE
  // ==========================================================================
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [], fxAnim = null;

  const spriteNames = ['sparkheart', 'glowstar', 'sparkles', 'tulip', 'blossom', 'sunflower', 'music', 'dove'];
  const spriteCache = {};
  spriteNames.forEach(n => { const img = new Image(); img.src = `icons/${n}.png`; spriteCache[n] = img; });

  function resizeFx() { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
  window.addEventListener('resize', resizeFx);
  resizeFx();

  function burstSprites(x = window.innerWidth / 2, y = window.innerHeight * 0.38, count = 22, names = ['sparkheart', 'glowstar', 'sparkles']) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff5c77', '#ffb800', '#38b849', '#29a8f5', '#ffe066'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 2.4 + Math.random() * 7;
      const useImg = i % 2 === 0 && names && names.length;
      const sName = useImg ? names[Math.floor(Math.random() * names.length)] : null;
      particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3.2,
        size: useImg ? (22 + Math.random() * 16) : (7 + Math.random() * 7),
        img: sName ? spriteCache[sName] : null,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.18, life: 1
      });
    }
    if (!fxAnim) stepFx();
  }

  function stepFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter(p => p.life > 0.03);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.rot += p.vrot; p.life -= 0.017;
      fxCtx.save(); fxCtx.globalAlpha = Math.max(0, p.life); fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot);
      if (p.img && p.img.complete && p.img.naturalWidth > 0) fxCtx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      else { fxCtx.fillStyle = p.color; fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62); }
      fxCtx.restore();
    }
    if (particles.length) fxAnim = requestAnimationFrame(stepFx);
    else { fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); fxAnim = null; }
  }

  function popAnim(el) {
    if (!el) return;
    el.classList.remove('tap-pop');
    void el.offsetWidth;
    el.classList.add('tap-pop');
  }

  // ==========================================================================
  // LANGUAGE UI & PRESCHOOL BIBLE TREASURE BOX
  // ==========================================================================
  const UI_STRINGS = {
    mainTitle: { zh: '上帝永不改变的救赎计划', en: "God's Unchanging Plan of Salvation", bi: '上帝永不改变的救赎计划' },
    spotJesus: { zh: '摸摸耶稣', en: 'Touch Jesus', bi: '摸摸耶稣 Jesus' },
    spotCross: { zh: '十字架', en: 'The Cross', bi: '十字架 Cross' },
    spotBible: { zh: '读圣经', en: 'Holy Bible', bi: '圣经 Bible' },
    spotKids:  { zh: '天父宝贝', en: "God's Kids", bi: '宝贝 Kids' },
    navD1:     { zh: '第一天 · 创造', en: 'Day 1 · Creation', bi: '第一天 Creation' },
    navD2:     { zh: '第二天 · 救主', en: 'Day 2 · Savior', bi: '第二天 Savior' },
    navD3:     { zh: '第三天 · 永爱', en: 'Day 3 · Love', bi: '第三天 Love' },
    navGames:  { zh: '8款快乐游戏', en: '8 Fun Games', bi: '8款游戏 Games' },
    gTitles: {
      g1: { zh: '1. 点点接恩典', en: '1. Blessing Bubbles', bi: '1. 接恩典 Bubbles' },
      g2: { zh: '2. 影子找朋友', en: '2. Shadow Match', bi: '2. 找影子 Shadow' },
      g3: { zh: '3. 6幅圣经拼图', en: '3. 6 Bible Puzzles', bi: '3. 圣经拼图 Puzzle' },
      g4: { zh: '4. 圣经翻翻乐', en: '4. Memory Cards', bi: '4. 翻翻乐 Memory' },
      g5: { zh: '5. 小羊找耶稣迷宫', en: '5. Find Jesus Maze', bi: '5. 找耶稣 Maze' },
      g6: { zh: '6. 挪亚方舟上船', en: "6. Noah's Ark", bi: '6. 挪亚方舟 Ark' },
      g7: { zh: '7. 8幅圣经涂色', en: '7. 8 Coloring Pages', bi: '7. 圣经涂色 Paint' },
      g8: { zh: '8. 爱心数数野餐', en: '8. Counting Picnic', bi: '8. 数数野餐 Count' }
    }
  };

  function applyLangUI() {
    document.querySelectorAll('.lang-opt').forEach(b => b.classList.toggle('active', b.dataset.lang === langMode));
    document.getElementById('home-main-title').textContent = UI_STRINGS.mainTitle[langMode];
    document.getElementById('nav-d1').textContent = UI_STRINGS.navD1[langMode];
    document.getElementById('nav-d2').textContent = UI_STRINGS.navD2[langMode];
    document.getElementById('nav-d3').textContent = UI_STRINGS.navD3[langMode];
    document.getElementById('nav-games').textContent = UI_STRINGS.navGames[langMode];

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (UI_STRINGS[k]) el.textContent = UI_STRINGS[k][langMode];
    });
    document.querySelectorAll('[data-gtitle]').forEach(el => {
      const k = el.dataset.gtitle;
      if (UI_STRINGS.gTitles[k]) el.textContent = UI_STRINGS.gTitles[k][langMode];
    });
    document.querySelectorAll('.st-main-zh').forEach(el => { el.style.display = (langMode === 'en') ? 'none' : 'block'; });
    document.querySelectorAll('.st-main-en').forEach(el => { el.style.display = (langMode === 'zh') ? 'none' : 'block'; });
    if (currentScreen === 'screen-story') refreshStoryNarrator();
  }

  document.querySelectorAll('.lang-opt').forEach(btn => {
    btn.addEventListener('click', () => { langMode = btn.dataset.lang; Audio.sfx.bubble(3); applyLangUI(); });
  });

  // Preschool Child-Friendly Holy Bible Verses (Simple Vernacular!)
  const BIBLE_TREASURES = [
    { icon: 'sun',        ref: '创世记 1章1节',   zh: '起初，上帝创造天地。', en: 'In the beginning, God created the heavens and the earth.' },
    { icon: 'sparkheart', ref: '约翰一书 4章19节', zh: '我们爱，因为上帝先爱我们。', en: 'We love because God first loved us.' },
    { icon: 'rainbow',    ref: '约翰福音 14章6节', zh: '耶稣说：“我就是道路、真理、生命。”', en: 'Jesus said, "I am the way, the truth, and the life."' },
    { icon: 'sheep',      ref: '诗篇 23篇1节',    zh: '耶和华是我的牧者，我必不缺乏。', en: 'The Lord is my shepherd; I have everything I need.' },
    { icon: 'crown',      ref: '马可福音 10章14节', zh: '耶稣说：“让小孩子到我这里来，不要禁止他们。”', en: 'Jesus said, "Let the little children come to Me."' },
    { icon: 'glowstar',   ref: '耶利米书 31章3节', zh: '上帝说：“我以永远的爱爱你！”', en: 'God says, "I have loved you with an everlasting love!"' }
  ];

  function buildBibleTreasureBox() {
    const list = document.getElementById('bible-box-list');
    list.innerHTML = '';
    BIBLE_TREASURES.forEach(v => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'bible-verse-card';
      card.style.margin = '0';
      card.style.textAlign = 'left';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:4px;">
          <span style="font-size:1.7rem;">${icon3d(v.icon)}</span>
          <span class="bv-ref">📖 《${v.ref}》</span>
        </div>
        <p class="bv-zh" style="font-size:clamp(1rem,2.1vmin,1.35rem);">${v.zh}</p>`;
      card.addEventListener('click', () => {
        Audio.sfx.sparkle();
        speakNow(`${v.ref}：${v.zh}`, v.en, true);
      });
      list.appendChild(card);
    });
  }
  buildBibleTreasureBox();
  document.getElementById('openBibleBoxBtn').addEventListener('click', () => openModal('bible-box-modal'));
  document.getElementById('closeBibleBoxBtn').addEventListener('click', () => closeModal('bible-box-modal'));

  // Home Gospel Touch Spots (Reads actual Scripture in Chinese!)
  const GOSPEL_SPOTS = {
    jesus:   { zh: '《马可福音 10章14节》耶稣说：“让小孩子到我这里来！” 耶稣好爱好爱你！', en: 'Mark 10:14 — Jesus said, "Let the little children come to Me!"' },
    cross:   { zh: '《约翰福音 3章16节》天父爱我们，差派主耶稣在十字架上拯救我们！', en: 'John 3:16 — God loved us so much that He sent Jesus to save us!' },
    bible:   { zh: '《诗篇 119篇105节》上帝的话是我脚前的灯，是我路上的光！', en: 'Psalm 119:105 — God’s Word is a lamp to my feet and a light to my path!' },
    kids:    { zh: '《约翰一书 3章1节》天父赐给我们何等大的慈爱，使我们成为上帝的儿女！', en: '1 John 3:1 — See how much the Father loves us, calling us His children!' },
    sun:     { zh: '《创世记 1章3节》上帝说：“要有光”，就有了温暖明亮的光！', en: 'Genesis 1:3 — God said, "Let there be light," and there was light!' },
    rainbow: { zh: '《创世记 9章13节》上帝把彩虹放在云彩中，答应永远保护看顾我们！', en: 'Genesis 9:13 — God put the rainbow in the sky as a sign of His promise!' },
    dove:    { zh: '《约翰福音 14章27节》耶稣把真平安赐给我们，我们心里不害怕！', en: 'John 14:27 — Jesus gives us His peace so our hearts are never afraid!' },
    cloud:   { zh: '《诗篇 121篇8节》你出你入，上帝要保护你，从今时直到永远！', en: 'Psalm 121:8 — The Lord watches over you wherever you go, forevermore!' },
    butterfly:{ zh: '《哥林多后书 5章17节》在耶稣里面，我们都是快乐的新生命！', en: '2 Corinthians 5:17 — In Jesus, we are a joyful new creation!' }
  };

  let curHomeMsg = GOSPEL_SPOTS.jesus;
  function triggerHomeGospel(key, cx, cy) {
    const m = GOSPEL_SPOTS[key];
    if (!m) return;
    curHomeMsg = m;
    document.getElementById('gospelToastText').textContent = (langMode === 'en') ? m.en : m.zh;
    Audio.ensureCtx();
    Audio.sfx.sparkle();
    burstSprites(cx, cy, 18, ['sparkheart', 'glowstar', 'sparkles']);
    speakNow(m.zh, m.en, true); // Speak immediately in warm Chinese when child touches Jesus/Bible/Cross!
  }

  document.querySelectorAll('[data-gospel]').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); triggerHomeGospel(b.dataset.gospel, e.clientX, e.clientY); }));
  document.querySelectorAll('[data-sky]').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); triggerHomeGospel(b.dataset.sky, e.clientX, e.clientY); }));
  document.getElementById('gospelToast').addEventListener('click', () => speakNow(curHomeMsg.zh, curHomeMsg.en, true));

  // ==========================================================================
  // STARS, NAVIGATION & AUTHENTIC SCRIPTURE CELEBRATION MODAL
  // ==========================================================================
  function syncStars() {
    stars.forEach((lit, i) => document.getElementById(`star-${i}`)?.classList.toggle('lit', !!lit));
    localStorage.setItem('vbs2026_stars', JSON.stringify(stars));
  }
  function awardStar(idx) { stars[idx] = true; syncStars(); }
  document.querySelectorAll('.star-slot').forEach(btn => {
    btn.addEventListener('pointerdown', () => { const i = Number(btn.dataset.star); stars[i] = !stars[i]; syncStars(); Audio.sfx.woodSnap(i + 2); });
  });
  syncStars();

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  let celAgainFn = null, celBackId = 'screen-home', activeVerse = { ref: '', zh: '', en: '' };

  function celebrate({ icons = ['party', 'rainbow', 'sparkheart'], praiseZh, verseRef, verseZh, verseEn, againLabel = '下一位小朋友', onAgain, backTo = 'screen-home' }) {
    clearCarry();
    document.getElementById('cel-icons').innerHTML = icons.map(n => icon3d(n)).join('');
    document.getElementById('cel-headline').textContent = praiseZh;
    document.getElementById('cel-bv-ref').textContent = `📖 圣经金句 · 《${verseRef}》`;
    document.getElementById('cel-bv-zh').textContent = `“${verseZh}”`;
    document.getElementById('cel-bv-en').textContent = verseEn || '';
    document.getElementById('cel-bv-en').style.display = (langMode === 'zh' || !verseEn) ? 'none' : 'block';
    document.getElementById('cel-again-label').textContent = againLabel;

    celAgainFn = onAgain;
    celBackId = backTo;
    activeVerse = { ref: verseRef, zh: verseZh, en: verseEn };

    openModal('cel-modal');
    Audio.sfx.fanfare();
    burstSprites(window.innerWidth / 2, window.innerHeight * 0.34, 52, ['sparkheart', 'glowstar', 'tulip', 'sparkles']);
    if (autoRead) speakNow(`${verseRef}：${verseZh}`, verseEn, true);
  }

  function readActiveScripture() {
    speakNow(`${activeVerse.ref}：${activeVerse.zh}`, activeVerse.en, true);
  }
  document.getElementById('cel-speak-btn').addEventListener('click', readActiveScripture);
  document.getElementById('cel-verse-box').addEventListener('click', readActiveScripture);
  document.getElementById('cel-again-btn').addEventListener('click', () => { closeModal('cel-modal'); if (celAgainFn) celAgainFn(); });
  document.getElementById('cel-back-btn').addEventListener('click', () => { closeModal('cel-modal'); goScreen(celBackId); });

  function goScreen(id) {
    clearCarry();
    closeModal('cel-modal');
    closeModal('teacher-modal');
    stopG1();
    if (currentScreen === 'screen-story' && id !== 'screen-story') Audio.stopSong();

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const next = document.getElementById(id);
    if (!next) return;
    next.classList.add('active');
    currentScreen = id;
    Audio.sfx.bubble(2);
    applyLangUI();

    if (id === 'screen-g1') initG1();
    if (id === 'screen-g2') initG2();
    if (id === 'screen-g3') initG3();
    if (id === 'screen-g4') initG4();
    if (id === 'screen-g5') initG5();
    if (id === 'screen-g6') initG6();
    if (id === 'screen-g7') initG7();
    if (id === 'screen-g8') initG8();
  }

  document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => goScreen(btn.dataset.go)));

  const readHub = () => speakNow('欢迎来到快乐游戏屋！选一个喜欢的圣经触控游戏开始玩吧！', 'Welcome to the Bible Game Hub!', true);
  document.getElementById('hub-speak-btn').addEventListener('click', readHub);
  document.getElementById('hub-copy-btn').addEventListener('click', readHub);

  document.querySelectorAll('[data-read-game]').forEach(el => {
    el.addEventListener('click', () => {
      const g = el.dataset.readGame;
      speakNow(document.getElementById(`${g}-zh`)?.textContent || '', document.getElementById(`${g}-en`)?.textContent || '', true);
    });
  });

  // ==========================================================================
  // 9 FULLY ILLUSTRATED MULTI-SCENE BIBLE STORIES (Simple Vernacular Baihua!)
  // ==========================================================================
  let activeDay = 1, activeSceneIdx = 0;
  let curNarrator = { zh: '', en: '', tip: '' };

  function setNarrator(zh, en, tip) {
    curNarrator = { zh, en, tip };
    refreshStoryNarrator();
    speakNow(zh, en, autoRead);
  }

  function refreshStoryNarrator() {
    document.getElementById('st-zh').textContent = curNarrator.zh;
    document.getElementById('st-en').textContent = curNarrator.en;
    document.getElementById('st-tip').textContent = curNarrator.tip ? `👩‍🏫 老师引导：${curNarrator.tip}` : '';
    document.getElementById('st-zh').style.display = (langMode === 'en') ? 'none' : 'block';
    document.getElementById('st-en').style.display = (langMode === 'zh') ? 'none' : 'block';
  }

  document.getElementById('story-speak-btn').addEventListener('click', () => speakNow(curNarrator.zh, curNarrator.en, true));
  document.getElementById('story-copy-click').addEventListener('click', () => speakNow(curNarrator.zh, curNarrator.en, true));

  const DAY_SCENES = {
    1: [
      { tabZh: '1. 造光与天空', tabEn: '1. Day & Night', icon: 'sun', build: buildD1S1 },
      { tabZh: '2. 花园与动物', tabEn: '2. Animals & Us', icon: 'giraffe', build: buildD1S2 },
      { tabZh: '3. 不听话的鸿沟', tabEn: '3. The Big Gap', icon: 'apple', build: buildD1S3 }
    ],
    2: [
      { tabZh: '1. 耶稣降生', tabEn: '1. Baby Jesus', icon: 'glowstar', build: buildD2S1 },
      { tabZh: '2. 平静大风浪', tabEn: '2. Calm Storm', icon: 'sailboat', build: buildD2S2 },
      { tabZh: '3. 十字架大桥', tabEn: '3. Cross Bridge', icon: 'rainbow', build: buildD2S3 }
    ],
    3: [
      { tabZh: '1. 找回小羊', tabEn: '1. Lost Lamb', icon: 'sheep', build: buildD3S1 },
      { tabZh: '2. 擦亮红心', tabEn: '2. Clean Heart', icon: 'sparkheart', build: buildD3S2 },
      { tabZh: '3. 欢庆圣诞', tabEn: '3. Christmas', icon: 'xmas_tree', build: buildD3S3 }
    ]
  };

  function openDayStory(dayNum, sceneIdx = 0) {
    activeDay = dayNum; activeSceneIdx = sceneIdx;
    Audio.stopSong();
    goScreen('screen-story');
    renderStoryTabs();
    loadActiveStoryScene();
  }

  document.querySelectorAll('[data-open-day]').forEach(btn => btn.addEventListener('click', () => openDayStory(Number(btn.dataset.openDay), 0)));

  function renderStoryTabs() {
    const tabsEl = document.getElementById('story-scene-tabs');
    tabsEl.innerHTML = '';
    DAY_SCENES[activeDay].forEach((sc, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene-tab-btn' + (idx === activeSceneIdx ? ' active' : '');
      b.innerHTML = `${icon3d(sc.icon)} <span>${langMode === 'en' ? sc.tabEn : sc.tabZh}</span>`;
      b.addEventListener('click', () => {
        clearCarry();
        activeSceneIdx = idx; Audio.stopSong(); Audio.sfx.bubble(idx + 2);
        renderStoryTabs(); loadActiveStoryScene();
      });
      tabsEl.appendChild(b);
    });
  }

  function loadActiveStoryScene() {
    clearCarry();
    const box = document.getElementById('story-stage-box');
    box.innerHTML = '';
    DAY_SCENES[activeDay][activeSceneIdx].build(box);
  }
  document.getElementById('story-reset-btn').addEventListener('click', () => { Audio.stopSong(); loadActiveStoryScene(); });

  // --- DAY 1 SCENE 1: Light, Sun, Moon & Birds (With Watercolor Art `story_d1s1_light_sky.jpg`) ---
  function buildD1S1(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:#0f172a;">
        <img src="stories/story_d1s1_light_sky.jpg" class="story-bg-art" id="s11-art" style="opacity:0.08;filter:brightness(0.3);" alt="" />
        <div class="story-actor" id="s11-sun" style="left:22%;top:26%;font-size:clamp(4.2rem,11.5vmin,6.8rem);opacity:0;">${icon3d('sun')}</div>
        <div class="story-actor" id="s11-moon" style="left:80%;top:24%;font-size:clamp(3.6rem,9.5vmin,5.6rem);opacity:0;">${icon3d('moon')}${icon3d('glowstar')}</div>
        <div class="story-actor" id="s11-birds" style="left:45%;top:34%;font-size:clamp(3.4rem,9vmin,5.4rem);opacity:0;">${icon3d('bird')} ${icon3d('dove')}</div>
        <button type="button" class="toy-btn toy-gold story-cta-btn" id="s11-btn">${icon3d('sun')} <span>1. 点一点：变出大太阳！</span></button>
      </div>`;

    setNarrator(
      '最开始的时候，世界一片黑漆漆。天父上帝说：“要有光！” 快点按钮，看看天上出现了什么？',
      'At the very beginning, everything was dark. God said, "Let there be light!" Tap to see the bright sun!',
      '让小朋友双手捂住眼睛假装天黑，点出太阳时一起张开手欢呼：“哇，天亮啦！”'
    );

    const art = document.getElementById('s11-art');
    const btn = document.getElementById('s11-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); Audio.ensureCtx(); step++;
      if (step === 1) {
        art.style.opacity = '0.55'; art.style.filter = 'brightness(0.85)';
        document.getElementById('s11-sun').style.opacity = '1';
        Audio.sfx.sparkle(); burstSprites(window.innerWidth * 0.25, window.innerHeight * 0.4, 28, ['glowstar', 'sparkles']);
        setNarrator(
          '白天有暖洋洋的大太阳！到了晚上，天父又挂上弯弯的月亮和亮晶晶的小星星陪我们睡觉！',
          'God made the warm sun for daytime, and the moon and twinkling stars for bedtime!',
          '问问小朋友：晚上睡觉怕不怕黑？不怕，因为天父造了月亮星星，天父一直保护我们！'
        );
        btn.innerHTML = `${icon3d('moon')} <span>2. 点一点：挂上月亮和星星！</span>`;
      } else if (step === 2) {
        art.style.opacity = '1'; art.style.filter = 'brightness(1)';
        document.getElementById('s11-moon').style.opacity = '1';
        Audio.sfx.woodSnap(3); burstSprites(window.innerWidth * 0.78, window.innerHeight * 0.4, 26, ['glowstar', 'sparkles']);
        setNarrator(
          '天父还造了蓝蓝的天空和清清的水，又造了快乐唱歌的小鸟在天上飞！',
          'God also made the blue sky, sparkling water, and happy little birds singing in the air!',
          '带全班小朋友张开手臂学小鸟飞一飞！'
        );
        btn.innerHTML = `${icon3d('bird')} <span>3. 点一点：让小鸟飞出来！</span>`;
      } else if (step === 3) {
        document.getElementById('s11-birds').style.opacity = '1';
        Audio.sfx.bird(); burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.45, 38, ['sparkles', 'glowstar']);
        btn.innerHTML = `${icon3d('giraffe')} <span>下一幕：美丽花园与动物 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 1 SCENE 2: Garden, Animals & Children (`01_day1_creation.jpg`) ---
  function buildD1S2(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:#86efac;">
        <img src="proposal_images/01_day1_creation.jpg" class="story-bg-art" id="s12-art" style="opacity:0.35;" alt="" />
        <div class="story-actor" id="s12-flowers" style="left:20%;top:64%;font-size:clamp(3.2rem,8.2vmin,5.2rem);opacity:0;">${icon3d('tree')} ${icon3d('tulip')} ${icon3d('sunflower')}</div>
        <div class="story-actor" id="s12-animals" style="left:78%;top:60%;font-size:clamp(3.4rem,8.6vmin,5.4rem);opacity:0;">${icon3d('giraffe')} ${icon3d('elephant')} ${icon3d('sheep')}</div>
        <button type="button" class="toy-btn toy-green story-cta-btn" id="s12-btn">${icon3d('tulip')} <span>1. 种出大树和香香的花！</span></button>
      </div>`;

    setNarrator(
      '天父在地上铺满绿油油的草地，还长出甜甜的果树和五颜六色的小花！',
      'God covered the land with green grass, sweet fruit trees, and pretty flowers!',
      '请小朋友上台点出花草，闻一闻花朵香不香！'
    );

    const art = document.getElementById('s12-art');
    const btn = document.getElementById('s12-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); step++;
      if (step === 1) {
        art.style.opacity = '0.68';
        document.getElementById('s12-flowers').style.opacity = '1';
        Audio.sfx.sparkle(); burstSprites(window.innerWidth * 0.24, window.innerHeight * 0.62, 26, ['tulip', 'sunflower', 'blossom']);
        setNarrator(
          '接着，天父造了长脖子的长颈鹿、大耳朵的大象，还有蹦蹦跳跳的小白羊！',
          'Next, God made tall giraffes, big elephants, and bouncy fluffy white lambs!',
          '问问小朋友还知道哪些动物是天父造的？'
        );
        btn.innerHTML = `${icon3d('sheep')} <span>2. 叫小动物们出来玩！</span>`;
      } else if (step === 2) {
        art.style.opacity = '1';
        document.getElementById('s12-animals').style.opacity = '1';
        Audio.sfx.sheep(); burstSprites(window.innerWidth * 0.72, window.innerHeight * 0.6, 36, ['sparkheart', 'glowstar']);
        setNarrator(
          '最后，天父造了人类——就像你和我！天父看着我们，开心地说：“真好！我好爱你们！”',
          'Best of all, God made people — just like you and me! God smiled and said, "Very good! I love you!"',
          '请每个小朋友抱抱自己，大声说：“我是天父最爱的宝贝！”'
        );
        btn.innerHTML = `${icon3d('apple')} <span>下一幕：后来发生了什么？ ➔</span>`;
        btn.className = 'toy-btn toy-coral story-cta-btn';
      } else {
        activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 1 SCENE 3: Disobedience & The Canyon Gap (`story_d1s3_eden_gap.jpg`!) ---
  function buildD1S3(box) {
    let revealed = false;
    box.innerHTML = `
      <div class="story-canvas" style="background:#cbd5e1;">
        <img src="stories/story_d1s3_eden_gap.jpg" class="story-bg-art" id="s13-art" style="opacity:0.45;filter:blur(3px);" alt="" />
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s13-btn">${icon3d('apple')} <span>点一下看看：人不听上帝的话会怎样？</span></button>
      </div>`;

    setNarrator(
      '花园里有一棵果树，天父说：“不可以吃哦！” 可是人没有听天父的话，偷偷吃了果子。不听天父的话，就叫做“罪”。',
      'God said not to eat from one tree, but people disobeyed God. Not listening to God is called "sin."',
      '带小朋友摇摇食指说：“不听天父的话真糟糕！” 然后点按钮看画面的变化。'
    );

    const art = document.getElementById('s13-art');
    const btn = document.getElementById('s13-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!revealed) {
        revealed = true;
        art.style.opacity = '1';
        art.style.filter = 'none';
        Audio.sfx.boing();
        awardStar(0);
        setNarrator(
          '看图画！不听话（罪）就像中间那条好深好宽的大峡谷，把小朋友和天父金色的光分开了！我们腿短短跳不过去，谁能救我们呢？',
          'Look at the picture! Sin made a huge canyon gap separating us from God’s golden light! Who can help us cross?',
          '指着图画中间的大峡谷和右边的金皇冠，留个悬念：“明天救主耶稣就要来帮我们搭桥啦！”'
        );
        btn.innerHTML = `${icon3d('glowstar')} <span>完成第一天 · 读圣经金句 ⭐</span>`;
        btn.className = 'toy-btn toy-gold story-cta-btn';
      } else {
        celebrate({
          icons: ['sun', 'bible', 'sparkheart'],
          praiseZh: '太棒啦！第一天故事完成，点亮第 1 颗金星！',
          verseRef: '创世记 1章1节',
          verseZh: '起初，上帝创造天地。',
          verseEn: 'Genesis 1:1 — In the beginning, God created the heavens and the earth.',
          againLabel: '继续看第二天故事 ➔',
          onAgain: () => openDayStory(2, 0),
          backTo: 'screen-home'
        });
      }
    });
  }

  // --- DAY 2 SCENE 1: Baby Jesus Born in Manger (`puzzle_02_nativity.jpg`) ---
  function buildD2S1(box) {
    let lit = false;
    box.innerHTML = `
      <div class="story-canvas" style="background:#0f172a;">
        <img src="puzzles/puzzle_02_nativity.jpg" class="story-bg-art" id="s21-art" style="opacity:0.3;filter:brightness(0.5);" alt="" />
        <div class="story-actor" id="s21-star" style="left:50%;top:16%;font-size:clamp(4rem,10.5vmin,6.4rem);">${icon3d('glowstar')}</div>
        <button type="button" class="toy-btn toy-gold story-cta-btn" id="s21-btn">${icon3d('glowstar')} <span>点亮大金星，看看马槽里有谁！</span></button>
      </div>`;

    setNarrator(
      '天父好爱好爱我们，没有丢下我们不管！在一个安静的晚上，天父派小耶稣来到世界，出生在软软的干草马槽里！',
      'God loves us so much! On a quiet night, God sent Baby Jesus into the world, sleeping in a cozy hay manger!',
      '请一位小朋友上台点亮天上的伯利恒之星，照亮整个马槽！'
    );

    const art = document.getElementById('s21-art');
    const btn = document.getElementById('s21-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!lit) {
        lit = true;
        art.style.opacity = '1'; art.style.filter = 'brightness(1)';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.3, 45, ['glowstar', 'sparkheart', 'sparkles']);
        setNarrator(
          '哇！大星星照亮了小耶稣！马利亚、约瑟，还有小羊和小毛驴都笑眯眯地看着救主小耶稣！',
          'Wow! The big star shines on Baby Jesus! Mary, Joseph, the little lamb, and the donkey are all so happy!',
          '带小朋友双手抱在胸前轻轻摇一摇，唱一句“平安夜”或对小耶稣说：“欢迎耶稣来到世界！”'
        );
        btn.innerHTML = `${icon3d('sailboat')} <span>下一幕：耶稣平静大风浪 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 2 SCENE 2: Jesus Calms the Storm (`story_d2s2_calm_storm.jpg`!) ---
  function buildD2S2(box) {
    let calm = false;
    box.innerHTML = `
      <div class="story-canvas" style="background:#334155;">
        <img src="stories/story_d2s2_calm_storm.jpg" class="story-bg-art" id="s22-art" style="opacity:0.42;filter:grayscale(0.6) brightness(0.65);" alt="" />
        <div class="story-actor" id="s22-rain" style="left:32%;top:22%;font-size:clamp(4rem,10vmin,6rem);">${icon3d('raincloud')} ${icon3d('raincloud')}</div>
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s22-btn">${icon3d('sparkheart')} <span>好害怕！快点请耶稣平静大风浪！</span></button>
      </div>`;

    setNarrator(
      '小耶稣长大了！有一天大家坐船在海上，突然刮大风、下大雨，小船晃来晃去，大家吓得大叫：“耶稣救命呀！”',
      'Jesus grew up! One day a big storm shook the boat on the sea! Everyone cried, "Jesus, help us!"',
      '带小朋友一起左右晃身体假装大风浪，然后请一位小朋友上台点按钮请耶稣帮忙！'
    );

    const art = document.getElementById('s22-art');
    const btn = document.getElementById('s22-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!calm) {
        calm = true;
        art.style.opacity = '1'; art.style.filter = 'none';
        document.getElementById('s22-rain').style.opacity = '0';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.55, window.innerHeight * 0.4, 48, ['glowstar', 'sparkles', 'sparkheart']);
        setNarrator(
          '看图画！耶稣站起来举起手说：“安静吧！” 大风大浪马上听耶稣的话停下来，天上还出现了美丽的彩虹！耶稣保护我们，什么都不用怕！',
          'Look! Jesus raised His hand and said, "Peace, be still!" Right away the storm stopped and a rainbow appeared!',
          '全班一起伸出小手模仿耶稣说：“安静吧！” 告诉孩子晚上害怕或生病时都可以祷告找耶稣！'
        );
        btn.innerHTML = `${icon3d('rainbow')} <span>下一幕：搭起十字架大桥 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 2 SCENE 3: Cross Bridge (`02_day2_cross_bridge.jpg` + Tap-Follow-Place Beams!) ---
  function buildD2S3(box) {
    let placedH = false, placedV = false, steps = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#6bcbff 0%,#c7eeff 56%,#fff5d6 100%);">
        <img src="proposal_images/02_day2_cross_bridge.jpg" class="story-bg-art" id="s23-art" style="opacity:0.22;" alt="" />
        <div style="position:absolute;bottom:0;left:30%;right:30%;height:36%;background:linear-gradient(180deg,#526e94,#273852);"></div>
        <div style="position:absolute;bottom:0;left:0;width:30%;height:46%;background:linear-gradient(180deg,#64d656,#2f9937);border-top:7px solid #adf5a2;border-radius:0 36px 0 0;"></div>
        <div style="position:absolute;bottom:0;right:0;width:30%;height:46%;background:linear-gradient(180deg,#64d656,#2f9937);border-top:7px solid #adf5a2;border-radius:36px 0 0 0;"></div>

        <div id="s23-zone" style="position:absolute;bottom:32%;left:25%;right:25%;height:24%;border:4px dashed rgba(255,255,255,0.92);border-radius:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:15;">
          <div id="s23-bh" style="position:absolute;width:94%;height:34%;border-radius:14px;background:linear-gradient(180deg,#ffe066,#e08700);border:4px solid #fff;opacity:0;transition:opacity 250ms;"></div>
          <div id="s23-bv" style="position:absolute;width:14%;height:148%;left:56%;border-radius:14px;background:linear-gradient(180deg,#ffe066,#e08700);border:4px solid #fff;opacity:0;transition:opacity 250ms;"></div>
        </div>

        <div id="s23-child" style="position:absolute;bottom:44%;left:11%;width:clamp(80px,14.5vmin,126px);height:clamp(104px,19vmin,162px);z-index:16;transition:left 340ms ease;">${SVG.singleChild}</div>
        <div id="s23-jesus" style="position:absolute;bottom:43%;right:5%;width:clamp(114px,21vmin,182px);height:clamp(120px,22vmin,192px);z-index:16;">${SVG.jesus}</div>

        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s23-walk" style="display:none;bottom:auto;top:8%;">
          <span style="width:1.4em;height:1.4em;display:inline-block;">${SVG.footprints}</span>
          <span>点脚印走过十字架桥到耶稣怀里！</span>
        </button>

        <div id="s23-tray" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);z-index:22;display:flex;gap:2.4vmin;">
          <button type="button" class="toy-btn toy-gold" id="s23-pick-h" style="flex-direction:row;gap:0.5rem;padding:0.9vmin 2vmin;font-size:clamp(1rem,2.2vmin,1.45rem);">${icon3d('wood')} <span>1. 点拿长横木</span></button>
          <button type="button" class="toy-btn toy-gold" id="s23-pick-v" style="flex-direction:row;gap:0.5rem;padding:0.9vmin 2vmin;font-size:clamp(1rem,2.2vmin,1.45rem);">${icon3d('wood')} <span>2. 点拿竖木头</span></button>
        </div>
      </div>`;

    setNarrator(
      '为了帮我们跨过第一天的大峡谷，主耶稣在十字架上张开双手，用爱搭起一座大桥！先点一下底下的木头拿起，再点中间虚线框放上去吧！',
      'Jesus used the Cross to build a bridge of love over the big gap! Tap a wooden beam below, then tap the middle gap to place it!',
      '不用按住拖！小朋友只要先点一下木头，木头就会跟着手指走，再点一下峡谷中间就放好啦！'
    );

    const zone = document.getElementById('s23-zone');
    function putBeam(which) {
      if (which === 'h' && !placedH) {
        placedH = true; document.getElementById('s23-pick-h').style.display = 'none'; document.getElementById('s23-bh').style.opacity = '1'; Audio.sfx.woodSnap(2);
      }
      if (which === 'v' && !placedV) {
        placedV = true; document.getElementById('s23-pick-v').style.display = 'none'; document.getElementById('s23-bv').style.opacity = '1'; Audio.sfx.woodSnap(4);
      }
      if (placedH && placedV) {
        document.getElementById('s23-art').style.opacity = '0.6';
        zone.style.borderStyle = 'solid'; zone.style.borderColor = '#fff3a1';
        zone.style.background = 'radial-gradient(circle,rgba(255,232,117,0.6) 0%,transparent 75%)';
        document.getElementById('s23-walk').style.display = 'inline-flex';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.55, 45, ['glowstar', 'sparkheart']);
        setNarrator(
          '哇！变成闪闪发光的金色十字架大桥啦！快点上面的脚印按钮，一步一步走到耶稣温暖的怀抱里吧！',
          'Wow! A glowing golden Cross bridge! Tap the footprints button to walk right into Jesus’ loving arms!',
          '全班一起拍手数“一、二、三、四——耶稣抱抱！”'
        );
      }
    }

    ['h', 'v'].forEach(w => {
      const b = document.getElementById(`s23-pick-${w}`);
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        startCarry({
          sourceEl: b,
          html: `<div style="font-size:3rem;">${icon3d('wood')}</div>`,
          width: 90, height: 90,
          clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: zone }],
          onPlace: () => putBeam(w)
        });
      });
    });

    document.getElementById('s23-walk').addEventListener('pointerdown', e => {
      e.preventDefault(); steps++;
      const xs = ['27%', '43%', '58%', '73%'];
      const child = document.getElementById('s23-child');
      child.style.left = xs[Math.min(steps - 1, 3)];
      Audio.sfx.woodSnap(steps);
      const r = child.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 16, ['sparkheart', 'sparkles']);
      if (steps >= 4) {
        document.getElementById('s23-walk').style.display = 'none';
        awardStar(1);
        setTimeout(() => celebrate({
          icons: ['rainbow', 'sparkheart', 'bible'],
          praiseZh: '太棒啦！走过十字架回到耶稣怀抱，点亮第 2 颗金星！',
          verseRef: '约翰福音 14章6节',
          verseZh: '耶稣说：我就是道路、真理、生命；若不借着我，没有人能到父那里去。',
          verseEn: 'John 14:6 — Jesus said, "I am the way, the truth, and the life."',
          againLabel: '继续看第三天故事 ➔',
          onAgain: () => openDayStory(3, 0),
          backTo: 'screen-home'
        }), 600);
      }
    });
  }

  // --- DAY 3 SCENE 1: Touch Lost Lamb -> Carry to Jesus! (Screenshot 2 Fix + `story_d3s1_lost_lamb.jpg`!) ---
  function buildD3S1(box) {
    const hideIdx = Math.floor(Math.random() * 3);
    let found = false, rescued = false;
    box.innerHTML = `
      <div class="story-canvas" style="background:#86efac;">
        <img src="stories/story_d3s1_lost_lamb.jpg" class="story-bg-art" style="opacity:0.45;" alt="" />
        <div class="story-actor" id="s31-jesus" style="left:82%;top:50%;width:clamp(124px,23vmin,195px);height:clamp(130px,24vmin,205px);border-radius:50%;">${SVG.jesus}</div>
        <button type="button" class="story-actor" id="s31-lamb" style="left:${20 + hideIdx * 22}%;top:58%;width:clamp(98px,18vmin,148px);height:clamp(90px,16.5vmin,136px);opacity:0;pointer-events:none;z-index:18;">${SVG.fluffyLamb}</button>
        <button type="button" class="story-actor s31-bush" data-b="0" style="left:20%;top:58%;font-size:clamp(4.8rem,13vmin,8rem);z-index:15;">${icon3d('tree')}</button>
        <button type="button" class="story-actor s31-bush" data-b="1" style="left:42%;top:58%;font-size:clamp(4.8rem,13vmin,8rem);z-index:15;">${icon3d('tree')}</button>
        <button type="button" class="story-actor s31-bush" data-b="2" style="left:64%;top:58%;font-size:clamp(4.8rem,13vmin,8rem);z-index:15;">${icon3d('tree')}</button>
        <button type="button" class="toy-btn toy-green story-cta-btn" id="s31-next" style="display:none;">${icon3d('sparkheart')} <span>下一幕：擦亮永不变的爱心 ➔</span></button>
      </div>`;

    setNarrator(
      '耶稣是好牧人！有一只调皮的小白羊迷路躲在树后面发抖，快用小手点一点树丛，把小羊找出来吧！',
      'Jesus is our Good Shepherd! One little lamb is hiding behind a bush. Tap the bushes to find it!',
      '找到小羊后，让小朋友先点一下小羊（小羊会跟着手指走），再点右边的耶稣，亲手把羊送到耶稣怀里！'
    );

    const lambEl = document.getElementById('s31-lamb');
    const jesusEl = document.getElementById('s31-jesus');

    box.querySelectorAll('.s31-bush').forEach(bush => {
      bush.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (found) return;
        const idx = Number(bush.dataset.b);
        bush.style.opacity = '0.18';
        bush.style.pointerEvents = 'none';
        if (idx === hideIdx) {
          found = true;
          lambEl.style.opacity = '1';
          lambEl.style.pointerEvents = 'auto';
          Audio.sfx.sheep();
          burstSprites(e.clientX, e.clientY, 28, ['glowstar', 'sparkheart']);
          setNarrator(
            '咩～找到小羊啦！现在请用小手点一下小白羊拿起它，再点右边的耶稣，把小羊送到耶稣温暖的怀里吧！',
            'Baa! You found the lamb! Now tap the little lamb, then tap Jesus to place it safely in His arms!',
            '鼓励孩子亲自触摸小羊，再触摸发光的耶稣完成拥抱！'
          );
        } else {
          Audio.sfx.bubble(idx + 1);
        }
      });
    });

    lambEl.addEventListener('pointerdown', e => {
      if (!found || rescued) return;
      e.preventDefault(); e.stopPropagation();
      Audio.sfx.sheep();
      startCarry({
        sourceEl: lambEl,
        html: `<div style="width:110px;height:100px;">${SVG.fluffyLamb}</div>`,
        width: 110, height: 100,
        clientX: e.clientX, clientY: e.clientY,
        targets: [{ el: jesusEl }],
        onPlace: () => {
          rescued = true;
          lambEl.style.left = '76%';
          lambEl.style.top = '55%';
          popAnim(jesusEl);
          Audio.sfx.fanfare();
          const jr = jesusEl.getBoundingClientRect();
          burstSprites(jr.left + jr.width / 2, jr.top + jr.height / 2, 46, ['sparkheart', 'glowstar']);
          setNarrator(
            '好温暖呀！小羊回到耶稣怀里了！就算我们有时做错事迷路了，耶稣还是会一直爱我们、把我们找回来！',
            'So warm! The little lamb is safe in Jesus’ arms! Jesus never stops loving us!',
            '全班一起抱抱身边的小朋友，感受耶稣温暖的拥抱！'
          );
          document.getElementById('s31-next').style.display = 'inline-flex';
        }
      });
    });

    document.getElementById('s31-next').addEventListener('click', () => { activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene(); });
  }

  // --- DAY 3 SCENE 2: Rub Clean the Unchanging Heart (`story_d3s2_clean_heart.jpg`!) ---
  function buildD3S2(box) {
    let cleared = false, rubbing = false, ticks = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:#ffe4ed;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.5vmin;">
        <img src="stories/story_d3s2_clean_heart.jpg" class="story-bg-art" id="s32-art" style="opacity:0.35;" alt="" />
        <div style="position:relative;z-index:12;width:clamp(200px,40vmin,320px);height:clamp(200px,40vmin,320px);border-radius:34px;background:radial-gradient(circle,#fff5f7,#ffcad6);border:6px solid #fff;box-shadow:0 12px 26px rgba(224,62,92,0.25);display:flex;align-items:center;justify-content:center;overflow:hidden;">
          <div style="font-size:clamp(6.8rem,20vmin,11.5rem);">${icon3d('sparkheart')}</div>
          <canvas id="s32-canvas" width="320" height="320" style="position:absolute;inset:0;width:100%;height:100%;cursor:pointer;"></canvas>
        </div>
        <button type="button" class="toy-btn toy-coral" id="s32-btn" style="position:relative;z-index:12;flex-direction:row;gap:0.5rem;padding:0.9vmin 2.5vmin;font-size:clamp(0.98rem,2.2vmin,1.35rem);">
          ${icon3d('sparkles')} <span>用小手在灰云上擦一擦！（或点我擦亮）</span>
        </button>
      </div>`;

    setNarrator(
      '大灰云把爱心挡住了！快用小手指在灰云上来回擦一擦，看看天父的爱会不会变旧、变不见呢？',
      'Grey clouds covered the heart! Rub the screen with your finger to see if God’s love ever fades!',
      '请 2 位小朋友上台合力擦干净灰云！'
    );

    const cv = document.getElementById('s32-canvas');
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 320, 320);
    ctx.fillStyle = '#475569'; ctx.font = 'bold 23px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('小手来回擦一擦 ☁️', 160, 168);

    function finish() {
      if (cleared) return;
      cleared = true;
      ctx.clearRect(0, 0, 320, 320);
      document.getElementById('s32-art').style.opacity = '0.92';
      Audio.sfx.fanfare();
      burstSprites(window.innerWidth / 2, window.innerHeight * 0.48, 52, ['sparkheart', 'glowstar', 'sparkles']);
      setNarrator(
        '哇！大红心还是这么闪亮！因为天父对我们的爱永远、永远不会改变！',
        'Wow! The red heart shines brighter than ever! God’s love for us NEVER changes!',
        '带全班一起双手举高比大爱心，齐声说：“上帝的爱永不改变！”'
      );
      const b = document.getElementById('s32-btn');
      b.innerHTML = `${icon3d('xmas_tree')} <span>下一幕：装扮圣诞树欢唱诗歌 ➔</span>`;
      b.className = 'toy-btn toy-green';
      b.onclick = () => { activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene(); };
    }

    function scratch(cx, cy) {
      if (cleared) return;
      const r = cv.getBoundingClientRect();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc((cx - r.left) * (320 / r.width), (cy - r.top) * (320 / r.height), 42, 0, 6.28); ctx.fill();
      ticks++;
      if (ticks % 6 === 0) Audio.sfx.bubble(ticks % 7);
      if (ticks % 10 === 0) {
        const d = ctx.getImageData(0, 0, 320, 320).data;
        let clr = 0;
        for (let i = 3; i < d.length; i += 64) if (d[i] < 120) clr++;
        if (clr / (d.length / 64) > 0.45) finish();
      }
    }

    cv.addEventListener('pointerdown', e => { Audio.ensureCtx(); rubbing = true; cv.setPointerCapture(e.pointerId); scratch(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => { if (rubbing) scratch(e.clientX, e.clientY); });
    cv.addEventListener('pointerup', () => { rubbing = false; });
    document.getElementById('s32-btn').addEventListener('click', () => { if (!cleared) finish(); });
  }

  // --- DAY 3 SCENE 3: Christmas Tree (Tap Ornament -> Tap Any Branch Hook! Zero Overlap!) ---
  function buildD3S3(box) {
    const HOOK_COORDS = [
      { x: 50, y: 9, topStar: true },
      { x: 40, y: 31 }, { x: 60, y: 31 },
      { x: 32, y: 52 }, { x: 50, y: 50 }, { x: 68, y: 52 },
      { x: 25, y: 73 }, { x: 42, y: 75 }, { x: 58, y: 75 }, { x: 75, y: 73 }
    ];

    box.innerHTML = `
      <div class="xmas-grid">
        <div class="tree-canvas-box" id="s33-tree-box">
          <svg class="xmas-tree-svg" viewBox="0 0 320 380" aria-hidden="true">
            <ellipse cx="160" cy="360" rx="85" ry="13" fill="rgba(0,0,0,0.13)"/>
            <rect x="136" y="298" width="48" height="58" rx="10" fill="#8d5524" stroke="#5c3614" stroke-width="4"/>
            <polygon points="160,175 26,312 294,312" fill="#1e8231" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
            <polygon points="160,96 50,226 270,226" fill="#299c3e" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
            <polygon points="160,24 78,138 242,138" fill="#38b849" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
            <path d="M96,120 Q160,152 224,120" fill="none" stroke="#ffe066" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>
            <path d="M70,204 Q160,244 250,204" fill="none" stroke="#ffe066" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>
            <path d="M48,288 Q160,332 272,288" fill="none" stroke="#ffe066" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>
          </svg>
        </div>

        <div class="xmas-controls">
          <div class="orn-tray">
            <button type="button" class="toy-btn toy-gold orn-pick-btn" data-orn="glowstar">${icon3d('glowstar')}</button>
            <button type="button" class="toy-btn toy-coral orn-pick-btn" data-orn="sparkheart">${icon3d('sparkheart')}</button>
            <button type="button" class="toy-btn toy-gold orn-pick-btn" data-orn="cross"><span style="width:68%;height:68%;display:block;">${SVG.goldenCross}</span></button>
            <button type="button" class="toy-btn toy-coral orn-pick-btn" data-orn="candy">${icon3d('candy')}</button>
            <button type="button" class="toy-btn toy-green orn-pick-btn" data-orn="gift">${icon3d('gift')}</button>
            <button type="button" class="toy-btn toy-blue orn-pick-btn" data-orn="bell">${icon3d('bell')}</button>
          </div>

          <div class="song-box-strip">
            <button type="button" class="toy-btn toy-rainbow song-pill-btn s33-song" data-song="joyToTheWorld">${icon3d('bell')} <span>《普世欢腾》</span></button>
            <button type="button" class="toy-btn toy-blue song-pill-btn s33-song" data-song="silentNight">${icon3d('glowstar')} <span>《平安夜》</span></button>
            <button type="button" class="toy-btn toy-coral song-pill-btn s33-song" data-song="jesusLovesMe">${icon3d('heart')} <span>《耶稣爱我》</span></button>
            <button type="button" class="toy-btn toy-green song-pill-btn" id="s33-clear">🧹 清空重挂</button>
          </div>
        </div>
      </div>`;

    setNarrator(
      '我们庆祝圣诞节，是因为主耶稣为我们降生！先点一下右边的装饰物拿起，再点圣诞树上的圆圈挂好，然后一起唱歌赞美主！',
      'We celebrate Christmas because Jesus was born for us! Tap an ornament, then tap any circle on the tree to hang it!',
      '挂满后点击《普世欢腾》或《耶稣爱我》，全班直接起立唱跳排练圣诞节目！'
    );

    const treeBox = document.getElementById('s33-tree-box');
    const hooks = HOOK_COORDS.map((hc, idx) => {
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'tree-hook' + (hc.topStar ? ' top-star-hook' : '');
      h.style.left = `${hc.x}%`; h.style.top = `${hc.y}%`;
      h.dataset.idx = idx;
      h.addEventListener('click', () => {
        if (!activeCarry && h.classList.contains('occupied')) {
          h.innerHTML = ''; h.classList.remove('occupied', 'dancing'); Audio.sfx.bubble(1);
        }
      });
      treeBox.appendChild(h);
      return h;
    });

    function ornHTML(ornType) {
      return ornType === 'cross' ? `<span style="width:92%;height:92%;display:block;">${SVG.goldenCross}</span>` : icon3d(ornType);
    }

    function mountHook(hookEl, ornType) {
      hookEl.innerHTML = ornHTML(ornType);
      hookEl.classList.add('occupied');
      if (Audio.isPlayingSong()) hookEl.classList.add('dancing');
      popAnim(hookEl);
      Audio.sfx.woodSnap(Number(hookEl.dataset.idx) + 1);
      const r = hookEl.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 14, ['sparkles', 'glowstar']);
    }

    box.querySelectorAll('.orn-pick-btn').forEach(btn => {
      const orn = btn.dataset.orn;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        startCarry({
          sourceEl: btn,
          html: `<div style="width:64px;height:64px;font-size:3rem;display:flex;align-items:center;justify-content:center;">${ornHTML(orn)}</div>`,
          width: 64, height: 64,
          clientX: e.clientX, clientY: e.clientY,
          targets: hooks.map(h => ({ el: h })),
          onPlace: ({ el }) => mountHook(el, orn)
        });
      });
    });

    document.getElementById('s33-clear').addEventListener('click', () => {
      clearCarry();
      hooks.forEach(h => { h.innerHTML = ''; h.classList.remove('occupied', 'dancing'); });
      Audio.sfx.bubble(2);
    });

    box.querySelectorAll('.s33-song').forEach(btn => {
      btn.addEventListener('click', () => {
        clearCarry();
        awardStar(2);
        hooks.forEach(h => { if (h.classList.contains('occupied')) h.classList.add('dancing'); });
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.3, 42, ['music', 'glowstar', 'sparkheart']);
        Audio.playSong(btn.dataset.song, {
          onBeat(b) {
            if (b % 4 === 0) {
              const r = treeBox.getBoundingClientRect();
              burstSprites(r.left + r.width * (0.2 + Math.random() * 0.6), r.top + r.height * 0.25, 6, ['music', 'sparkles']);
            }
          },
          onEnd() {
            hooks.forEach(h => h.classList.remove('dancing'));
            celebrate({
              icons: ['xmas_tree', 'sparkheart', 'bible'],
              praiseZh: '欢喜圣诞！三天金星全部点亮啦！',
              verseRef: '耶利米书 31章3节',
              verseZh: '古时耶和华向以色列显现，说：我以永远的爱爱你，因此我以慈爱吸引你。',
              verseEn: 'Jeremiah 31:3 — "I have loved you with an everlasting love."',
              againLabel: '去玩 8 款圣经游戏 ➔',
              onAgain: () => goScreen('screen-games'),
              backTo: 'screen-home'
            });
          }
        });
      });
    });
  }

  // ==========================================================================
  // GAME 1: BLESSING BUBBLES + GIANT LEFT-TO-RIGHT RAINBOW SWEEP FINALE!
  // ==========================================================================
  let g1Goal = 10, g1Score = 0, g1SpawnTimer = null, g1Raf = null, g1Bubbles = [], g1FinaleTimer = null;
  const g1Icons = ['sparkheart', 'glowstar', 'gift', 'tulip', 'blossom', 'sunflower', 'crown', 'dove'];

  document.querySelectorAll('.g1-mode').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g1-mode').forEach(c => c.classList.remove('active'));
      ch.classList.add('active');
      g1Goal = Number(ch.dataset.goal);
      initG1();
    });
  });

  function stopG1() {
    if (g1SpawnTimer) { clearInterval(g1SpawnTimer); g1SpawnTimer = null; }
    if (g1Raf) { cancelAnimationFrame(g1Raf); g1Raf = null; }
    if (g1FinaleTimer) { clearTimeout(g1FinaleTimer); g1FinaleTimer = null; }
    g1Bubbles.forEach(b => b.el.remove());
    g1Bubbles = [];
  }

  function initG1() {
    stopG1();
    g1Score = 0;
    document.getElementById('g1-rainbow-box').innerHTML = '';
    document.getElementById('g1-zh').textContent = `天父赐下满满恩典！快用小手点破 ${g1Goal} 个泡泡，看天空从左到右升起大彩虹！`;
    document.getElementById('g1-gem-bar').innerHTML = Array.from({ length: g1Goal }, (_, i) => `<span class="g1-gem" id="g1-gem-${i}"></span>`).join('');
    const stage = document.getElementById('g1-stage');

    function triggerGiantRainbowFinale() {
      stopG1();
      // 1. Render Giant 7-Color Left-to-Right Sweeping Rainbow right on stage!
      document.getElementById('g1-rainbow-box').innerHTML = SVG.giantRainbowArch;
      Audio.sfx.sparkle();
      setTimeout(() => Audio.sfx.fanfare(), 650);

      // Progressive sparkles sweeping left -> right along the rainbow!
      const sr = stage.getBoundingClientRect();
      [0.2, 0.35, 0.5, 0.65, 0.8].forEach((pct, i) => {
        setTimeout(() => {
          burstSprites(sr.left + sr.width * pct, sr.top + sr.height * (i === 2 ? 0.22 : 0.38), 20, ['glowstar', 'sparkles', 'sparkheart']);
        }, i * 380);
      });
      speakNow('哇！好大的七彩大彩虹从天空升起来啦！上帝的约定永远不变！', 'Wow! Look at the giant rainbow sweeping across the sky!', true);

      // 2. Wait 3.1 seconds so kids fully enjoy the giant rainbow & sound BEFORE showing menu modal!
      g1FinaleTimer = setTimeout(() => {
        if (currentScreen !== 'screen-g1') return;
        celebrate({
          icons: ['rainbow', 'sparkheart', 'bible'],
          praiseZh: `好棒！点满 ${g1Goal} 颗恩典，召唤出七彩大彩虹！`,
          verseRef: '创世记 9章13节',
          verseZh: '我把虹放在云彩中，这就可作我与地立约的记号了。',
          verseEn: 'Genesis 9:13 — I have set My rainbow in the clouds as a sign of My promise.',
          againLabel: '换下一位接恩典',
          onAgain: initG1,
          backTo: 'screen-games'
        });
      }, 3100);
    }

    function spawn() {
      if (currentScreen !== 'screen-g1' || g1Score >= g1Goal) return;
      const iconName = g1Icons[Math.floor(Math.random() * g1Icons.length)];
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'g1-bubble'; el.innerHTML = icon3d(iconName);
      const baseX = 10 + Math.random() * 78;
      const b = { el, baseX, y: -14, speed: 0.21 + Math.random() * 0.12, phase: Math.random() * 6.28 };
      el.style.left = `${baseX}%`; el.style.top = `-14%`;

      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (!b.el.parentNode) return;
        Audio.ensureCtx();
        const r = b.el.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 18, ['blossom', 'tulip', 'sparkles']);
        b.el.remove();
        g1Bubbles = g1Bubbles.filter(x => x !== b);
        document.getElementById(`g1-gem-${g1Score}`)?.classList.add('filled');
        g1Score++;
        Audio.sfx.bubble(g1Score);
        if (g1Score >= g1Goal) triggerGiantRainbowFinale();
      });
      stage.appendChild(el);
      g1Bubbles.push(b);
    }

    spawn();
    g1SpawnTimer = setInterval(spawn, 860);
    function tick() {
      for (let i = g1Bubbles.length - 1; i >= 0; i--) {
        const b = g1Bubbles[i];
        b.y += b.speed; b.phase += 0.03;
        b.el.style.top = `${b.y}%`; b.el.style.left = `${b.baseX + Math.sin(b.phase) * 2.2}%`;
        if (b.y > 106) { b.el.remove(); g1Bubbles.splice(i, 1); }
      }
      if (currentScreen === 'screen-g1') g1Raf = requestAnimationFrame(tick);
    }
    g1Raf = requestAnimationFrame(tick);
  }
  document.getElementById('g1-reset').addEventListener('click', initG1);

  // ==========================================================================
  // GAME 2: SHADOW MATCH (3 / 4 / 6 / 8 Difficulty + Tap-Follow-Place!)
  // ==========================================================================
  const shadowPool = [
    { id: 'bible', render: () => SVG.holyBible },
    { id: 'cross', render: () => SVG.goldenCross },
    { id: 'ark',   render: () => SVG.noahsArk },
    { id: 'lamb',  render: () => SVG.fluffyLamb },
    { id: 'crown', render: () => icon3d('crown') },
    { id: 'dove',  render: () => icon3d('dove') },
    { id: 'tree',  render: () => icon3d('xmas_tree') },
    { id: 'star',  render: () => icon3d('glowstar') },
    { id: 'sun',   render: () => icon3d('sun') },
    { id: 'boat',  render: () => icon3d('sailboat') },
    { id: 'giraffe', render: () => icon3d('giraffe') },
    { id: 'bell',  render: () => icon3d('bell') }
  ];
  let g2Count = 4, g2Last = [];

  document.querySelectorAll('.g2-mode').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g2-mode').forEach(c => c.classList.remove('active'));
      ch.classList.add('active');
      g2Count = Number(ch.dataset.cnt);
      initG2();
    });
  });

  function initG2() {
    clearCarry();
    const fresh = shadowPool.filter(p => !g2Last.includes(p.id)).sort(() => Math.random() - 0.5);
    const rest = shadowPool.filter(p => g2Last.includes(p.id)).sort(() => Math.random() - 0.5);
    const deal = [...fresh, ...rest].slice(0, g2Count);
    g2Last = deal.map(d => d.id);

    const slotsEl = document.getElementById('g2-slots');
    const tokensEl = document.getElementById('g2-tokens');
    slotsEl.innerHTML = ''; tokensEl.innerHTML = '';
    let done = 0;

    deal.forEach(it => {
      const s = document.createElement('button');
      s.type = 'button'; s.className = 'g2-slot'; s.dataset.id = it.id;
      s.innerHTML = `<span class="slot-art">${it.render()}</span>`;
      slotsEl.appendChild(s);
    });

    [...deal].sort(() => Math.random() - 0.5).forEach(it => {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'g2-token'; t.dataset.id = it.id;
      t.innerHTML = `<span class="token-art">${it.render()}</span>`;

      t.addEventListener('pointerdown', e => {
        if (t.classList.contains('used')) return;
        e.preventDefault(); e.stopPropagation();
        const matchingSlot = slotsEl.querySelector(`.g2-slot[data-id="${it.id}"]:not(.matched)`);
        if (!matchingSlot) return;
        const rect = t.getBoundingClientRect();
        startCarry({
          sourceEl: t,
          html: `<div style="width:${rect.width}px;height:${rect.height}px;font-size:3rem;display:flex;align-items:center;justify-content:center;">${it.render()}</div>`,
          width: rect.width, height: rect.height,
          clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: matchingSlot }],
          onPlace: ({ el }) => {
            el.classList.add('matched');
            t.classList.add('used');
            done++;
            Audio.sfx.woodSnap(done + 1);
            const r = el.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkles']);
            if (done >= deal.length) {
              setTimeout(() => celebrate({
                icons: ['glowstar', 'crown', 'bible'],
                praiseZh: `好厉害！${g2Count} 个影子全部点亮啦！`,
                verseRef: '约翰福音 8章12节',
                verseZh: '耶稣说：我是世界的光。跟从我的，就不在黑暗里走，必要得着生命的光。',
                verseEn: 'John 8:12 — Jesus said, "I am the light of the world."',
                againLabel: '换下一位（新图案）',
                onAgain: initG2,
                backTo: 'screen-games'
              }), 480);
            }
          }
        });
      });
      tokensEl.appendChild(t);
    });
  }
  document.getElementById('g2-reset').addEventListener('click', initG2);

  // ==========================================================================
  // GAME 3: 6 UNIQUE BIBLE PUZZLES (Tap Piece -> Follows Finger -> Tap Board Slot!)
  // ==========================================================================
  const PUZZLES = [
    { id: 'ark',      zh: '挪亚方舟：点右边一块拼图拿起，再点左边画框里发光的位置放上去！', en: "Noah's Ark: Tap a piece on the right, then tap its glowing spot on the board!", verseRef: '创世记 9章13节', verseZh: '我把虹放在云彩中，这就可作我与地立约的记号了。', src: 'puzzles/puzzle_01_noahs_ark.jpg' },
    { id: 'nativity', zh: '小耶稣降生马槽：点拿右边拼图块，再放到左边马槽画框上吧！', en: 'Baby Jesus: Tap a puzzle piece, then tap the glowing spot on the board!', verseRef: '路加福音 2章11节', verseZh: '因今天在大卫的城里，为你们生了救主，就是主基督。', src: 'puzzles/puzzle_02_nativity.jpg' },
    { id: 'shepherd', zh: '好牧人耶稣抱小羊：点拿拼图块，帮好牧人把图画拼完整吧！', en: 'Good Shepherd: Tap a piece, then tap the board to complete the picture!', verseRef: '诗篇 23篇1节', verseZh: '耶和华是我的牧者，我必不至缺乏。', src: 'puzzles/puzzle_03_good_shepherd.jpg' },
    { id: 'loaves',   zh: '五饼二鱼的分享：点拿拼图块，再点左边发光的位置拼好它！', en: '5 Loaves & 2 Fishes: Tap a piece, then tap the glowing spot to place it!', verseRef: '约翰福音 6章11节', verseZh: '耶稣拿起饼来，祝谢了，就分给那坐着的人。', src: 'puzzles/puzzle_04_loaves_fishes.jpg' },
    { id: 'creation', zh: '奇妙美丽的创造：一起拼出天父创造的阳光、草地和小羊！', en: 'Wonderful Creation: Piece together the sunny world God made!', verseRef: '创世记 1章31节', verseZh: '上帝看着一切所造的都甚好。', src: 'proposal_images/01_day1_creation.jpg' },
    { id: 'love',     zh: '永不变的爱与圣诞：一起拼出闪闪发光的爱心和圣诞树！', en: "God's Unchanging Love: Complete the glowing heart and Christmas tree!", verseRef: '约翰一书 4章19节', verseZh: '我们爱，因为上帝先爱我们。', src: 'proposal_images/03_day3_love_christmas.jpg' }
  ];
  let g3Idx = 0, g3Pieces = 4, g3Solved = new Set();

  document.querySelectorAll('[data-pieces]').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('[data-pieces]').forEach(c => c.classList.remove('active'));
      ch.classList.add('active');
      g3Pieces = Number(ch.dataset.pieces);
      initG3();
    });
  });

  function initG3() {
    clearCarry();
    const pz = PUZZLES[g3Idx];
    document.getElementById('g3-zh').textContent = `第 ${g3Idx + 1}/6 幅 · ${pz.zh}`;
    document.getElementById('g3-en').textContent = `Puzzle ${g3Idx + 1}/6 · ${pz.en}`;
    applyLangUI();

    const bar = document.getElementById('g3-thumbs');
    bar.innerHTML = '';
    PUZZLES.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'p-thumb' + (i === g3Idx ? ' active' : '') + (g3Solved.has(item.id) ? ' done' : '');
      b.innerHTML = `<img src="${item.src}" alt="" />`;
      b.addEventListener('click', () => { g3Idx = i; Audio.sfx.bubble(i); initG3(); });
      bar.appendChild(b);
    });

    const cols = g3Pieces === 6 ? 3 : 2, rows = 2;
    const W = 1600, H = 900, cellW = W / cols, cellH = H / rows;
    const hTabs = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, (_, i) => (i % 2 === 0 ? 1 : -1)));
    const vTabs = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, (_, i) => (i % 2 === 0 ? -1 : 1)));

    const svgBoard = document.getElementById('g3-svg-board');
    const tray = document.getElementById('g3-tray');
    tray.classList.toggle('six-mode', g3Pieces === 6);
    svgBoard.innerHTML = ''; tray.innerHTML = '';
    Array.from(document.getElementById('g3-frame').querySelectorAll('.slot-hit')).forEach(n => n.remove());

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    svgBoard.appendChild(defs);

    const bgGhost = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    bgGhost.setAttribute('href', pz.src);
    bgGhost.setAttribute('width', W); bgGhost.setAttribute('height', H);
    bgGhost.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    bgGhost.setAttribute('opacity', '0.26');
    svgBoard.appendChild(bgGhost);

    const list = [];
    let placed = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const top = r === 0 ? 0 : -vTabs[r - 1][c];
        const bottom = r === rows - 1 ? 0 : vTabs[r][c];
        const left = c === 0 ? 0 : -hTabs[r][c - 1];
        const right = c === cols - 1 ? 0 : hTabs[r][c];

        const tx = c * cellW, ty = r * cellH;
        const piecePath = jigsawPiecePath(tx, ty, cellW, cellH, top, right, bottom, left);
        const clipId = `bclip-${g3Idx}-${g3Pieces}-${idx}`;

        const clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
        clip.setAttribute('id', clipId);
        const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        cp.setAttribute('d', piecePath);
        clip.appendChild(cp);
        defs.appendChild(clip);

        const outline = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        outline.setAttribute('d', piecePath);
        outline.setAttribute('fill', 'none');
        outline.setAttribute('stroke', 'rgba(110,70,30,0.5)');
        outline.setAttribute('stroke-width', '8');
        outline.setAttribute('stroke-dasharray', '18 14');
        svgBoard.appendChild(outline);

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.style.opacity = '0'; g.style.transition = 'opacity 240ms ease';
        const im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        im.setAttribute('href', pz.src);
        im.setAttribute('width', W); im.setAttribute('height', H);
        im.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        im.setAttribute('clip-path', `url(#${clipId})`);
        const bd = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        bd.setAttribute('d', piecePath);
        bd.setAttribute('fill', 'none');
        bd.setAttribute('stroke', 'rgba(255,255,255,0.72)');
        bd.setAttribute('stroke-width', '6');
        g.appendChild(im); g.appendChild(bd);
        svgBoard.appendChild(g);

        const slotDiv = document.createElement('div');
        slotDiv.className = 'slot-hit';
        slotDiv.style.cssText = `position:absolute;left:${(c / cols) * 100}%;top:${(r / rows) * 100}%;width:${100 / cols}%;height:${100 / rows}%;z-index:10;`;
        document.getElementById('g3-frame').appendChild(slotDiv);

        list.push({ idx, piecePath, tx, ty, g, slotDiv });
      }
    }

    const pad = Math.min(cellW, cellH) * 0.25;
    [...list].sort(() => Math.random() - 0.5).forEach(p => {
      const vx = p.tx - pad, vy = p.ty - pad, vw = cellW + pad * 2, vh = cellH + pad * 2;
      const tclip = `tclip-${g3Idx}-${g3Pieces}-${p.idx}-${Math.random().toString(36).slice(2, 6)}`;
      const svgMarkup = `
        <svg viewBox="${vx} ${vy} ${vw} ${vh}" width="100%" height="100%">
          <defs><clipPath id="${tclip}"><path d="${p.piecePath}" /></clipPath></defs>
          <image href="${pz.src}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${tclip})" />
          <path d="${p.piecePath}" fill="none" stroke="#ffffff" stroke-width="14" stroke-linejoin="round" />
        </svg>`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jigsaw-piece-btn';
      btn.innerHTML = svgMarkup;

      btn.addEventListener('pointerdown', e => {
        if (btn.classList.contains('placed')) return;
        e.preventDefault(); e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        const fclip = `${tclip}-fly`;
        const floaterSvg = svgMarkup.replaceAll(tclip, fclip);

        startCarry({
          sourceEl: btn,
          html: floaterSvg,
          width: rect.width, height: rect.height,
          clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: p.slotDiv, glowClass: 'highlight-slot' }],
          onPlace: () => {
            if (btn.classList.contains('placed')) return;
            btn.classList.add('placed');
            p.g.style.opacity = '1';
            p.slotDiv.style.pointerEvents = 'none';
            placed++;
            Audio.sfx.woodSnap(placed);
            const r = p.slotDiv.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkles']);
            if (placed >= g3Pieces) {
              g3Solved.add(pz.id);
              setTimeout(() => {
                const nextI = (g3Idx + 1) % PUZZLES.length;
                celebrate({
                  icons: ['puzzle', 'trophy', 'bible'],
                  praiseZh: `太棒啦！完成第 ${g3Idx + 1} 幅圣经拼图！`,
                  verseRef: pz.verseRef,
                  verseZh: pz.verseZh,
                  againLabel: '挑战下一幅新拼图 ➔',
                  onAgain: () => { g3Idx = nextI; initG3(); },
                  backTo: 'screen-games'
                });
              }, 550);
            }
          }
        });
      });
      tray.appendChild(btn);
    });
  }
  document.getElementById('g3-reset').addEventListener('click', initG3);

  // ==========================================================================
  // GAME 4: BIBLE MEMORY CARDS (6 / 8 / 12 / 16 Cards!)
  // ==========================================================================
  const memPool = [
    { id: 'cross',   render: () => SVG.goldenCross },
    { id: 'bible',   render: () => SVG.holyBible },
    { id: 'ark',     render: () => SVG.noahsArk },
    { id: 'lamb',    render: () => SVG.fluffyLamb },
    { id: 'heart',   render: () => icon3d('sparkheart') },
    { id: 'crown',   render: () => icon3d('crown') },
    { id: 'dove',    render: () => icon3d('dove') },
    { id: 'tree',    render: () => icon3d('xmas_tree') },
    { id: 'star',    render: () => icon3d('glowstar') },
    { id: 'bow',     render: () => icon3d('rainbow') },
    { id: 'boat',    render: () => icon3d('sailboat') },
    { id: 'giraffe', render: () => icon3d('giraffe') }
  ];
  let g4Count = 6, g4Last = [];

  document.querySelectorAll('.g4-mode-chip').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g4-mode-chip').forEach(c => c.classList.remove('active'));
      ch.classList.add('active');
      g4Count = Number(ch.dataset.cards);
      initG4();
    });
  });

  function initG4() {
    const need = g4Count / 2;
    const fresh = memPool.filter(m => !g4Last.includes(m.id)).sort(() => Math.random() - 0.5);
    const rest = memPool.filter(m => g4Last.includes(m.id)).sort(() => Math.random() - 0.5);
    const chosen = [...fresh, ...rest].slice(0, need);
    g4Last = chosen.map(c => c.id);

    const deck = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
    const grid = document.getElementById('g4-grid');
    grid.className = `mem-cards-grid cards-${g4Count}`;
    grid.innerHTML = '';

    let open = [], lock = false, pairs = 0;
    deck.forEach(it => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'mcard'; card.dataset.id = it.id;
      card.innerHTML = `<div class="mcard-inner"><div class="mcard-face mcard-back">${icon3d('glowstar')}</div><div class="mcard-face mcard-front"><span class="mcard-art">${it.render()}</span></div></div>`;
      card.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (lock || card.classList.contains('open') || card.classList.contains('done')) return;
        Audio.ensureCtx();
        card.classList.add('open');
        Audio.sfx.bubble(open.length + 2);
        open.push(card);
        if (open.length === 2) {
          lock = true;
          const [a, b] = open;
          if (a.dataset.id === b.dataset.id) {
            a.classList.add('done'); b.classList.add('done');
            open = []; lock = false; pairs++;
            Audio.sfx.woodSnap(pairs + 1);
            const r = b.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkheart']);
            if (pairs >= need) {
              setTimeout(() => celebrate({
                icons: ['bible', 'trophy', 'party'],
                praiseZh: `太厉害啦！成功挑战 ${g4Count} 张记忆翻翻乐！`,
                verseRef: '诗篇 119篇11节',
                verseZh: '我将你的话藏在心里，免得我得罪你。',
                verseEn: 'Psalm 119:11 — I have hidden Your word in my heart.',
                againLabel: '换下一位（新图案）',
                onAgain: initG4,
                backTo: 'screen-games'
              }), 500);
            }
          } else {
            setTimeout(() => { Audio.sfx.boing(); a.classList.remove('open'); b.classList.remove('open'); open = []; lock = false; }, 920);
          }
        }
      });
      grid.appendChild(card);
    });
  }
  document.getElementById('g4-reset').addEventListener('click', initG4);

  // ==========================================================================
  // GAME 5: MULTI-ROAD MAZE (2 / 3 / 4 Branching Roads, ONLY ONE Reaches Jesus!)
  // ==========================================================================
  let g5RoadCount = 3, g5Walking = false;

  document.querySelectorAll('.g5-mode').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g5-mode').forEach(c => c.classList.remove('active'));
      ch.classList.add('active');
      g5RoadCount = Number(ch.dataset.roads);
      initG5();
    });
  });

  function initG5() {
    g5Walking = false;
    const meadow = document.getElementById('g5-meadow');
    const svg = document.getElementById('g5-svg');
    meadow.querySelectorAll('.g5-road-btn, .g5-blocker').forEach(n => n.remove());

    const roadColors = ['#ff5c77', '#ffb800', '#29a8f5', '#a855f7'];
    const startYs = g5RoadCount === 2 ? [30, 72] : g5RoadCount === 3 ? [22, 52, 80] : [17, 39, 62, 84];
    const winIdx = Math.floor(Math.random() * g5RoadCount);

    // Position lamb at left waiting
    const lamb = document.getElementById('g5-lamb');
    lamb.style.left = '8%';
    lamb.style.top = `${startYs[0]}%`;

    let svgHTML = `<path d="M 540 0 Q 495 300 585 600" fill="none" stroke="#7dd3fc" stroke-width="52" opacity="0.75"/>`;

    startYs.forEach((sy, idx) => {
      const isWinner = (idx === winIdx);
      const y0 = sy * 6;
      const midX = 360 + (idx % 2 === 0 ? 50 : -30);
      const midY = isWinner ? 300 : (sy < 50 ? y0 + 85 : y0 - 85);

      if (isWinner) {
        // Winding open road crossing wooden bridge right into Jesus at (900, 300)!
        const d = `M 80 ${y0} C 240 ${y0}, 340 ${midY}, 535 300 C 690 300, 760 ${y0 * 0.4 + 180}, 895 300`;
        svgHTML += `<rect x="488" y="266" width="98" height="68" rx="12" fill="#d99b52" stroke="#8b5a2b" stroke-width="5"/>`;
        svgHTML += `<path d="${d}" fill="none" stroke="#fff3c4" stroke-width="46" stroke-linecap="round"/>`;
        svgHTML += `<path d="${d}" fill="none" stroke="${roadColors[idx]}" stroke-width="8" stroke-dasharray="16 14" stroke-linecap="round"/>`;
      } else {
        // Blocked winding road stopping before or after a bush/raincloud!
        const endX = 620 + (idx % 2) * 85;
        const endY = Math.max(85, Math.min(515, y0 + (idx % 2 === 0 ? 60 : -60)));
        const d = `M 80 ${y0} C 260 ${y0}, 410 ${midY}, ${endX} ${endY}`;
        svgHTML += `<path d="${d}" fill="none" stroke="#fef3c7" stroke-width="40" stroke-linecap="round" opacity="0.88"/>`;
        svgHTML += `<path d="${d}" fill="none" stroke="${roadColors[idx]}" stroke-width="7" stroke-dasharray="14 14" stroke-linecap="round"/>`;

        const blk = document.createElement('div');
        blk.className = 'g5-blocker';
        blk.style.left = `${endX / 10}%`;
        blk.style.top = `${endY / 6}%`;
        blk.innerHTML = idx % 2 === 0 ? icon3d('tree') : icon3d('raincloud');
        meadow.appendChild(blk);

        // Build start button for blocked road
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'g5-road-btn';
        btn.style.top = `${sy}%`;
        btn.style.background = roadColors[idx];
        btn.textContent = `${idx + 1}`;
        btn.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (g5Walking) return;
          g5Walking = true;
          Audio.ensureCtx();
          lamb.style.left = '8%'; lamb.style.top = `${sy}%`;
          setTimeout(() => { lamb.style.left = `${(endX - 95) / 10}%`; lamb.style.top = `${endY / 6}%`; Audio.sfx.bubble(2); }, 90);
          setTimeout(() => {
            Audio.sfx.boing();
            speakNow('哎呀，这条路被挡住啦！再仔细看看哪一条路通向耶稣吧！', 'Oops, this road is blocked! Try another road to reach Jesus!', true);
            g5Walking = false;
          }, 550);
        });
        meadow.appendChild(btn);
        return;
      }

      // Build start button for WINNING road!
      const winBtn = document.createElement('button');
      winBtn.type = 'button';
      winBtn.className = 'g5-road-btn';
      winBtn.style.top = `${sy}%`;
      winBtn.style.background = roadColors[idx];
      winBtn.textContent = `${idx + 1}`;
      winBtn.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (g5Walking) return;
        g5Walking = true;
        Audio.ensureCtx();
        lamb.style.left = '8%'; lamb.style.top = `${sy}%`;
        setTimeout(() => { lamb.style.left = '53.5%'; lamb.style.top = '50%'; Audio.sfx.bubble(4); }, 80);
        setTimeout(() => {
          lamb.style.left = '84%'; lamb.style.top = '50%';
          Audio.sfx.sheep();
          const jr = document.getElementById('g5-jesus').getBoundingClientRect();
          burstSprites(jr.left + jr.width / 2, jr.top + jr.height / 2, 50, ['sparkheart', 'glowstar']);
        }, 460);
        setTimeout(() => {
          g5Walking = false;
          celebrate({
            icons: ['sheep', 'sparkheart', 'bible'],
            praiseZh: '找对啦！只有这一条路能平安回到耶稣怀里！',
            verseRef: '约翰福音 14章6节',
            verseZh: '耶稣说：我就是道路、真理、生命；若不借着我，没有人能到父那里去。',
            verseEn: 'John 14:6 — Jesus said, "I am the way, the truth, and the life."',
            againLabel: '换新迷宫给下一位',
            onAgain: initG5,
            backTo: 'screen-games'
          });
        }, 1100);
      });
      meadow.appendChild(winBtn);
    });

    svg.innerHTML = svgHTML;
  }
  document.getElementById('g5-reset').addEventListener('click', initG5);

  // ==========================================================================
  // GAME 6: NOAH'S ARK (Tap Animal -> Follows Finger -> Tap Ark!)
  // ==========================================================================
  const arkAnimalPool = ['giraffe', 'elephant', 'lion', 'sheep', 'rabbit', 'turtle', 'dove'];
  function initG6() {
    clearCarry();
    const chosen = [...arkAnimalPool].sort(() => Math.random() - 0.5).slice(0, 4);
    const dock = document.getElementById('g6-animals');
    const boardedEl = document.getElementById('g6-boarded');
    const arkZone = document.getElementById('g6-ark-zone');
    dock.innerHTML = '';
    let count = 0;
    boardedEl.textContent = `0 / 4 对动物已上船`;

    chosen.forEach(anim => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'animal-pair-btn';
      btn.innerHTML = `${icon3d(anim)} ${icon3d(anim)}`;

      btn.addEventListener('pointerdown', e => {
        if (btn.classList.contains('used')) return;
        e.preventDefault(); e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        startCarry({
          sourceEl: btn,
          html: `<div style="font-size:2.8rem;display:flex;gap:4px;">${icon3d(anim)}${icon3d(anim)}</div>`,
          width: rect.width, height: rect.height,
          clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: arkZone }],
          onPlace: () => {
            if (btn.classList.contains('used')) return;
            btn.classList.add('used');
            count++;
            popAnim(arkZone);
            Audio.sfx.woodSnap(count + 1);
            boardedEl.textContent = `${count} / 4 对动物已平安上船！`;
            const r = arkZone.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 22, ['glowstar', 'sparkles']);
            if (count >= 4) {
              setTimeout(() => celebrate({
                icons: ['rainbow', 'giraffe', 'bible'],
                praiseZh: '太棒啦！所有小动物都成双成对平安进入方舟！',
                verseRef: '创世记 7章9节',
                verseZh: '都是一对一对地，有公有母，到挪亚那里进入方舟，正如上帝所吩咐挪亚的。',
                verseEn: 'Genesis 7:9 — They came to Noah and entered the ark two by two, as God commanded.',
                againLabel: '换下一位送动物上船',
                onAgain: initG6,
                backTo: 'screen-games'
              }), 520);
            }
          }
        });
      });
      dock.appendChild(btn);
    });
  }
  document.getElementById('g6-reset').addEventListener('click', initG6);

  // ==========================================================================
  // GAME 7: 8-PICTURE MAGIC TAP COLORING BOOK WITH DIRECT THUMBNAIL STRIP!
  // ==========================================================================
  const PALETTE = ['#ff595e', '#ff922b', '#ffca3a', '#51cf66', '#22b8cf', '#339af0', '#9775fa', '#ff85a1', '#a16207', '#94a3b8', '#ffffff', '#2b2118'];
  let g7PageIdx = 0, g7Color = PALETTE[0];

  function initG7Swatches() {
    const sw = document.getElementById('g7-swatches');
    sw.innerHTML = '';
    PALETTE.forEach((hex, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch-btn' + (idx === 0 ? ' active' : '');
      b.style.background = hex;
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        g7Color = hex;
        sw.querySelectorAll('.swatch-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        Audio.sfx.bubble(idx % 8);
      });
      sw.appendChild(b);
    });
  }
  initG7Swatches();

  function initG7() {
    const thumbs = document.getElementById('g7-thumbs');
    thumbs.innerHTML = '';
    COLORING_PAGES.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'c-thumb-btn' + (idx === g7PageIdx ? ' active' : '');
      b.innerHTML = `${icon3d(p.icon)} <span>${idx + 1}. ${langMode === 'en' ? p.en : p.zh}</span>`;
      b.addEventListener('click', () => { g7PageIdx = idx; Audio.sfx.bubble(idx); initG7(); });
      thumbs.appendChild(b);
    });

    const page = COLORING_PAGES[g7PageIdx];
    const wrap = document.getElementById('g7-canvas-wrap');
    wrap.innerHTML = page.svg;
    document.getElementById('g7-zh').textContent = `正在涂第 ${g7PageIdx + 1}/8 幅：《${page.zh}》——上方可自由切换 8 张不同圣经画稿！`;
    document.getElementById('g7-en').textContent = `Coloring ${g7PageIdx + 1}/8: "${page.en}" — Pick any of the 8 pictures above!`;
    applyLangUI();

    const zones = Array.from(wrap.querySelectorAll('.colorable'));
    let paintedSet = new Set();

    zones.forEach(z => {
      z.addEventListener('pointerdown', e => {
        e.preventDefault();
        Audio.ensureCtx();
        z.setAttribute('fill', g7Color);
        paintedSet.add(z.dataset.zone);
        Audio.sfx.bubble(paintedSet.size);
        burstSprites(e.clientX, e.clientY, 10, ['sparkles']);
        if (paintedSet.size >= zones.length) {
          setTimeout(() => celebrate({
            icons: ['palette', 'glowstar', 'bible'],
            praiseZh: `哇！《${page.zh}》涂得太美啦！`,
            verseRef: '传道书 3章11节',
            verseZh: '上帝造万物，各按其时成为美好。',
            verseEn: 'Ecclesiastes 3:11 — God has made everything beautiful in its time.',
            againLabel: '涂下一幅新图画 ➔',
            onAgain: () => { g7PageIdx = (g7PageIdx + 1) % COLORING_PAGES.length; initG7(); },
            backTo: 'screen-games'
          }), 450);
        }
      });
    });
  }
  document.getElementById('g7-clear-top').addEventListener('click', initG7);
  document.getElementById('g7-clear-btn').addEventListener('click', initG7);

  // ==========================================================================
  // GAME 8: 6 VARIED COUNTING PICNIC QUESTS (Different Choice for Every Child!)
  // ==========================================================================
  const ZH_NUMS = ['零', '一', '二', '三', '四', '五', '六'];
  const COUNT_QUESTS = [
    { id: 'q1', tab: '1.五饼二鱼', iconA: 'bread', nameA: '个面包', needA: 5, iconB: 'fish', nameB: '条小鱼', needB: 2,
      zh: '小男孩的午餐：先点拿右边食物，再点野餐篮装满 5 个面包和 2 条小鱼！', en: "Boy's Lunch: Pack 5 loaves of bread and 2 fishes into the basket!",
      verseRef: '约翰福音 6章9节', verseZh: '在这里有一个孩童，带着五个大麦饼、两条鱼。' },
    { id: 'q2', tab: '2.伊甸甜果', iconA: 'apple', nameA: '个红苹果', needA: 4, iconB: 'sunflower', nameB: '朵向日葵', needB: 3,
      zh: '天父花园丰收：一起边数边装进篮子：4 个甜苹果和 3 朵向日葵！', en: "Garden Harvest: Count 4 sweet apples and 3 bright sunflowers!",
      verseRef: '创世记 1章29节', verseZh: '上帝说：看哪，我将遍地上各样结种子的菜蔬和果子赐给你们作食物。' },
    { id: 'q3', tab: '3.方舟平安', iconA: 'dove', nameA: '只和平鸽', needA: 3, iconB: 'rainbow', nameB: '道小彩虹', needB: 3,
      zh: '挪亚感恩篮：一起数一数装进篮子：3 只和平鸽和 3 道美丽彩虹！', en: "Noah's Joy: Count 3 white doves and 3 bright rainbows!",
      verseRef: '诗篇 136篇1节', verseZh: '你们要称谢耶和华，因他本为善，他的慈爱永远长存！' },
    { id: 'q4', tab: '4.好牧人草场', iconA: 'sheep', nameA: '只小白羊', needA: 4, iconB: 'tulip', nameB: '朵郁金香', needB: 2,
      zh: '好牧人的草场：一起数一数：4 只小白羊和 2 朵香香的郁金香！', en: "Good Shepherd: Count 4 little lambs and 2 pretty tulips!",
      verseRef: '诗篇 23篇2节', verseZh: '他使我躺卧在青草地上，领我在可安歇的水边。' },
    { id: 'q5', tab: '5.博士献礼', iconA: 'crown', nameA: '顶金皇冠', needA: 3, iconB: 'glowstar', nameB: '颗大金星', needB: 4,
      zh: '东方博士献礼给小耶稣：一起数 3 顶金皇冠和 4 颗闪亮星星！', en: "Wise Men's Gifts: Count 3 golden crowns and 4 shining stars!",
      verseRef: '马太福音 2章11节', verseZh: '进了房子，看见小孩子和他母亲马利亚，就俯伏拜那小孩子，揭开宝盒拿礼物献给他。' },
    { id: 'q6', tab: '6.圣诞分享', iconA: 'gift', nameA: '份圣诞礼物', needA: 4, iconB: 'candy', nameB: '根甜棒糖', needB: 3,
      zh: '圣诞喜乐分享篮：一起数 4 份圣诞礼物和 3 根甜甜棒棒糖分给好朋友！', en: "Christmas Sharing: Count 4 gifts and 3 sweet candies!",
      verseRef: '使徒行传 20章35节', verseZh: '当记念主耶稣的话，说：施比受更为有福。' }
  ];
  let g8QuestIdx = 0;

  function initG8() {
    clearCarry();
    const q = COUNT_QUESTS[g8QuestIdx];
    const tabs = document.getElementById('g8-quest-tabs');
    tabs.innerHTML = '';
    COUNT_QUESTS.forEach((item, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'c-thumb-btn' + (idx === g8QuestIdx ? ' active' : '');
      b.innerHTML = `${icon3d(item.iconA)} <span>${item.tab}</span>`;
      b.addEventListener('click', () => { g8QuestIdx = idx; Audio.sfx.bubble(idx); initG8(); });
      tabs.appendChild(b);
    });

    document.getElementById('g8-zh').textContent = q.zh;
    document.getElementById('g8-en').textContent = q.en;
    applyLangUI();

    let cntA = 0, cntB = 0;
    const tray = document.getElementById('g8-tray');
    const inside = document.getElementById('g8-inside');
    const counter = document.getElementById('g8-counter');
    const basketZone = document.getElementById('g8-basket-zone');
    tray.innerHTML = ''; inside.innerHTML = '';
    counter.innerHTML = `${icon3d(q.iconA)} 0 / ${q.needA} &nbsp;&nbsp; ${icon3d(q.iconB)} 0 / ${q.needB}`;

    const items = [
      ...Array(q.needA).fill('A'),
      ...Array(q.needB).fill('B')
    ].sort(() => Math.random() - 0.5);

    items.forEach(type => {
      const ico = type === 'A' ? q.iconA : q.iconB;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'food-item-btn';
      btn.innerHTML = icon3d(ico);

      btn.addEventListener('pointerdown', e => {
        if (btn.classList.contains('used')) return;
        e.preventDefault(); e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        startCarry({
          sourceEl: btn,
          html: `<div style="font-size:3rem;">${icon3d(ico)}</div>`,
          width: rect.width, height: rect.height,
          clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: basketZone }],
          onPlace: () => {
            if (btn.classList.contains('used')) return;
            btn.classList.add('used');
            if (type === 'A') {
              cntA++;
              speakNow(`${ZH_NUMS[cntA]}${q.nameA}！`, `${cntA}!`, true);
            } else {
              cntB++;
              speakNow(`${ZH_NUMS[cntB]}${q.nameB}！`, `${cntB}!`, true);
            }
            Audio.sfx.woodSnap(cntA + cntB);
            popAnim(basketZone);
            const sp = document.createElement('span');
            sp.innerHTML = icon3d(ico);
            inside.appendChild(sp);
            counter.innerHTML = `${icon3d(q.iconA)} ${cntA} / ${q.needA} &nbsp;&nbsp; ${icon3d(q.iconB)} ${cntB} / ${q.needB}`;
            const r = basketZone.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 16, ['sparkles', 'glowstar']);

            if (cntA >= q.needA && cntB >= q.needB) {
              setTimeout(() => {
                const nextQ = (g8QuestIdx + 1) % COUNT_QUESTS.length;
                celebrate({
                  icons: [q.iconA, q.iconB, 'bible'],
                  praiseZh: `数得真棒！${q.needA}${q.nameA}和 ${q.needB}${q.nameB}都装满啦！`,
                  verseRef: q.verseRef,
                  verseZh: q.verseZh,
                  againLabel: `换新任务给下一位 (${COUNT_QUESTS[nextQ].tab}) ➔`,
                  onAgain: () => { g8QuestIdx = nextQ; initG8(); },
                  backTo: 'screen-games'
                });
              }, 650);
            }
          }
        });
      });
      tray.appendChild(btn);
    });
  }
  document.getElementById('g8-reset').addEventListener('click', () => {
    g8QuestIdx = (g8QuestIdx + 1) % COUNT_QUESTS.length;
    initG8();
  });

  // ==========================================================================
  // JUKEBOX, SOUND & TEACHER CONTROLS
  // ==========================================================================
  function syncJukebox() {
    const cur = Audio.getCurrentSong();
    document.querySelectorAll('.jukebox-song-btn').forEach(b => b.classList.toggle('playing', b.dataset.jukebox === cur));
    document.getElementById('bgmLabel').textContent = Audio.getBgm() ? '背景音乐：开' : '背景音乐：关';
  }

  document.getElementById('openJukeboxBtn').addEventListener('click', () => { syncJukebox(); openModal('jukebox-modal'); });
  document.getElementById('hub-jukebox-btn').addEventListener('click', () => { syncJukebox(); openModal('jukebox-modal'); });
  document.getElementById('closeJukeboxBtn').addEventListener('click', () => closeModal('jukebox-modal'));

  document.querySelectorAll('.jukebox-song-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Audio.playSong(btn.dataset.jukebox, {
        onBeat(b) { if (b % 4 === 0) burstSprites(window.innerWidth * (0.25 + Math.random() * 0.5), window.innerHeight * 0.25, 6, ['music', 'sparkles']); },
        onEnd: syncJukebox
      });
      syncJukebox();
    });
  });

  document.getElementById('stopSongBtn').addEventListener('click', () => { Audio.stopSong(); syncJukebox(); });
  document.getElementById('bgmToggleBtn').addEventListener('click', () => { Audio.setBgm(!Audio.getBgm()); syncJukebox(); });
  document.getElementById('sfxToggleBtn').addEventListener('click', e => {
    const on = Audio.setSfx(!Audio.getSfx());
    e.currentTarget.classList.toggle('muted', !on);
    if (on) Audio.sfx.bubble(4);
  });

  let holdT = null;
  const holdBtn = document.getElementById('teacherHoldBtn');
  holdBtn.addEventListener('pointerdown', () => { holdT = setTimeout(() => openModal('teacher-modal'), 1400); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => holdBtn.addEventListener(ev, () => clearTimeout(holdT)));
  document.getElementById('t-close').addEventListener('click', () => closeModal('teacher-modal'));

  document.getElementById('t-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  document.getElementById('t-auto-tts').addEventListener('click', e => {
    autoRead = !autoRead;
    e.currentTarget.textContent = autoRead ? '自动中文朗读：开' : '自动中文朗读：关';
  });

  document.getElementById('t-reset-stars').addEventListener('click', () => { stars = [false, false, false]; syncStars(); });

  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'escape') clearCarry();
    else if (k === 'h') goScreen('screen-home');
    else if (k === '1') openDayStory(1, 0);
    else if (k === '2') openDayStory(2, 0);
    else if (k === '3') openDayStory(3, 0);
    else if (k === 'g') goScreen('screen-games');
    else if (k === 'b') document.getElementById('bible-box-modal').classList.toggle('open');
    else if (k === 'm') { syncJukebox(); document.getElementById('jukebox-modal').classList.toggle('open'); }
    else if (k === 't') document.getElementById('teacher-modal').classList.toggle('open');
    else if (k === 'f') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    } else if (k === ' ') {
      e.preventDefault();
      Audio.sfx.fanfare();
      burstSprites(window.innerWidth / 2, window.innerHeight * 0.34, 52, ['sparkheart', 'glowstar', 'tulip', 'sparkles']);
    } else if (k === 'r') {
      clearCarry();
      if (currentScreen === 'screen-story') loadActiveStoryScene();
      else if (currentScreen === 'screen-g1') initG1();
      else if (currentScreen === 'screen-g2') initG2();
      else if (currentScreen === 'screen-g3') initG3();
      else if (currentScreen === 'screen-g4') initG4();
      else if (currentScreen === 'screen-g5') initG5();
      else if (currentScreen === 'screen-g6') initG6();
      else if (currentScreen === 'screen-g7') initG7();
      else if (currentScreen === 'screen-g8') initG8();
    }
  });

  applyLangUI();
})();
