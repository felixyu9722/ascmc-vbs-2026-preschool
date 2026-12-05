/* ==========================================================================
   VBS 2026 Complete Bilingual Interactive Storybook & 8-Game Touch Engine
   - Bilingual Switcher (中+EN / 中文 / EN) + Tap-to-Read Speech Synthesis
   - 9 Multi-Scene Illustrated Bible Stories (3 Days x 3 Scenes)
   - Fixed Non-Overlapping Christmas Tree Branch Hooks
   - 8 Touchscreen Preschool Games (incl. Noah's Ark, Magic Coloring, 5 Loaves 2 Fishes)
   ========================================================================== */

(() => {
  'use strict';

  const { icon3d, SVG, COLORING_PAGES, jigsawPiecePath } = window.VBSSprites;
  const Audio = window.VBSAudio;

  let currentScreen = 'screen-home';
  let langMode = 'bi'; // 'bi' | 'zh' | 'en'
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
  // BILINGUAL SPEECH & LANGUAGE SWITCHER
  // ==========================================================================
  function speakPair(zhText, enText, force = true) {
    if (!force && !autoRead) return;
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const queue = [];
      if ((langMode === 'zh' || langMode === 'bi') && zhText) {
        const uZh = new SpeechSynthesisUtterance(zhText);
        uZh.lang = 'zh-CN';
        uZh.rate = 0.92;
        uZh.pitch = 1.08;
        queue.push(uZh);
      }
      if ((langMode === 'en' || langMode === 'bi') && enText) {
        const uEn = new SpeechSynthesisUtterance(enText);
        uEn.lang = 'en-US';
        uEn.rate = 0.9;
        uEn.pitch = 1.06;
        queue.push(uEn);
      }
      queue.forEach(u => window.speechSynthesis.speak(u));
    } catch (_) {}
  }

  const UI_STRINGS = {
    mainTitle: { zh: '上帝永不改变的救赎计划', en: "God's Unchanging Plan of Salvation", bi: '上帝永不改变的救赎计划' },
    spotJesus: { zh: '摸摸耶稣', en: 'Touch Jesus', bi: '摸摸耶稣 Jesus' },
    spotCross: { zh: '十字架', en: 'The Cross', bi: '十字架 Cross' },
    spotBible: { zh: '认识圣经', en: 'Holy Bible', bi: '圣经 Bible' },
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
      g5: { zh: '5. 小羊找耶稣', en: '5. Lost Lamb Path', bi: '5. 小羊回家 Lamb' },
      g6: { zh: '6. 挪亚方舟上船', en: "6. Noah's Ark", bi: '6. 挪亚方舟 Ark' },
      g7: { zh: '7. 圣经点点涂色', en: '7. Magic Coloring', bi: '7. 点点涂色 Paint' },
      g8: { zh: '8. 五饼二鱼数数', en: '8. 5 Loaves 2 Fish', bi: '8. 五饼二鱼 Count' }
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

    // Show/hide zh & en lines across all storyteller cards
    document.querySelectorAll('.st-main-zh').forEach(el => {
      el.style.display = (langMode === 'en') ? 'none' : 'block';
    });
    document.querySelectorAll('.st-main-en').forEach(el => {
      el.style.display = (langMode === 'zh') ? 'none' : 'block';
    });

    if (currentScreen === 'screen-story') refreshStoryNarrator();
  }

  document.querySelectorAll('.lang-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      langMode = btn.dataset.lang;
      Audio.sfx.bubble(3);
      applyLangUI();
    });
  });

  // ==========================================================================
  // 3D SPRITE PARTICLE FX ENGINE
  // ==========================================================================
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [];
  let fxAnim = null;

  const spriteNames = ['sparkheart', 'glowstar', 'sparkles', 'tulip', 'blossom', 'sunflower', 'music', 'dove'];
  const spriteCache = {};
  spriteNames.forEach(n => {
    const img = new Image();
    img.src = `icons/${n}.png`;
    spriteCache[n] = img;
  });

  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeFx);
  resizeFx();

  function burstSprites(x = window.innerWidth / 2, y = window.innerHeight * 0.38, count = 22, names = ['sparkheart', 'glowstar', 'sparkles']) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff5c77', '#ffb800', '#38b849', '#29a8f5', '#ffe066'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 7.2;
      const useImg = i % 2 === 0 && names && names.length;
      const sName = useImg ? names[Math.floor(Math.random() * names.length)] : null;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3.2,
        size: useImg ? (22 + Math.random() * 16) : (7 + Math.random() * 7),
        img: sName ? spriteCache[sName] : null,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.18,
        life: 1
      });
    }
    if (!fxAnim) stepFx();
  }

  function stepFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter(p => p.life > 0.03);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.rot += p.vrot; p.life -= 0.017;
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      if (p.img && p.img.complete && p.img.naturalWidth > 0) {
        fxCtx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      }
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

  // Reusable smooth drag-and-snap + single-tap helper
  function bindDragOrTap(el, { getTargets, snapRadius = 155, onMatch, onTapFallback }) {
    let ghost = null, startX = 0, startY = 0, moved = false, activeId = null;

    el.addEventListener('pointerdown', e => {
      if (el.classList.contains('used') || el.classList.contains('placed')) return;
      e.preventDefault();
      Audio.ensureCtx();
      Audio.sfx.pickup();
      activeId = e.pointerId;
      el.setPointerCapture(e.pointerId);
      startX = e.clientX; startY = e.clientY; moved = false;

      const rect = el.getBoundingClientRect();
      ghost = el.cloneNode(true);
      ghost.classList.add('drag-ghost');
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      document.body.appendChild(ghost);
      el.style.opacity = '0.35';
    });

    el.addEventListener('pointermove', e => {
      if (e.pointerId !== activeId || !ghost) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) moved = true;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
    });

    function finish(e) {
      if (e.pointerId !== activeId) return;
      activeId = null;
      if (ghost) { ghost.remove(); ghost = null; }
      el.style.opacity = '';

      if (!moved) {
        if (onTapFallback) onTapFallback();
        return;
      }

      const targets = getTargets();
      let best = null, bestDist = Infinity;
      for (const t of targets) {
        const r = t.el.getBoundingClientRect();
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        if (d < bestDist) { bestDist = d; best = t; }
      }
      if (best && bestDist <= snapRadius) onMatch(best);
      else Audio.sfx.boing();
    }

    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
  }

  // ==========================================================================
  // HOME SCREEN: MEANINGFUL CHURCH GOSPEL HOTSPOTS & PEACEFUL SKY
  // ==========================================================================
  const GOSPEL_MESSAGES = {
    jesus: {
      zh: '耶稣温柔地说：“让小孩子到我这里来！” 耶稣永远爱你！（马可福音 10:14）',
      en: 'Jesus says gently: "Let the little children come to Me!" Jesus loves you forever! (Mark 10:14)'
    },
    cross: {
      zh: '耶稣在十字架上张开双臂，为我们搭起回到天父身边的桥梁！',
      en: 'On the Cross, Jesus opened His arms wide to bring us back to God!'
    },
    bible: {
      zh: '《圣经》是天父写给我们的宝贝书信，里面每一句话都是真的！',
      en: 'The Holy Bible is God’s special letter to us. Every word is true!'
    },
    kids: {
      zh: '你是天父独一无二、最心爱的宝贝，我们要彼此相爱！',
      en: 'You are God’s precious, dearly loved child!'
    },
    sun: {
      zh: '上帝造了温暖的大太阳照亮每一天，感谢天父！',
      en: 'God made the bright warm sun to shine on us. Thank You, God!'
    },
    rainbow: {
      zh: '美丽的彩虹提醒我们：上帝的约定永远不会改变！',
      en: 'The beautiful rainbow reminds us: God always keeps His promises!'
    },
    dove: {
      zh: '洁白的和平鸽带来平安与喜乐！',
      en: 'The gentle white dove brings peace and joy!'
    },
    cloud: {
      zh: '白云慢慢飘，天父随时看顾保护我们！',
      en: 'As soft clouds float by, God watches over us all day and night!'
    },
    butterfly: {
      zh: '小蝴蝶飞呀飞，在耶稣里有新生命真快乐！',
      en: 'Little butterfly dances with new life and joy in Jesus!'
    }
  };

  let currentHomeMsg = {
    zh: '点一点画里的「耶稣、圣经、十字架」，听听天父温柔的话语！',
    en: 'Tap Jesus, the Bible, or the Cross to hear God’s loving words!'
  };

  function showHomeGospel(key, clientX, clientY) {
    const m = GOSPEL_MESSAGES[key];
    if (!m) return;
    currentHomeMsg = m;
    const textEl = document.getElementById('gospelToastText');
    if (langMode === 'zh') textEl.textContent = m.zh;
    else if (langMode === 'en') textEl.textContent = m.en;
    else textEl.textContent = `${m.zh}  ·  ${m.en}`;

    Audio.ensureCtx();
    Audio.sfx.sparkle();
    burstSprites(clientX, clientY, 18, ['sparkheart', 'glowstar', 'sparkles']);
    speakPair(m.zh, m.en, autoRead);
  }

  document.querySelectorAll('[data-gospel]').forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      e.stopPropagation();
      showHomeGospel(btn.dataset.gospel, e.clientX, e.clientY);
    });
  });

  document.querySelectorAll('[data-sky]').forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      e.stopPropagation();
      showHomeGospel(btn.dataset.sky, e.clientX, e.clientY);
    });
  });

  document.getElementById('gospelToast').addEventListener('click', () => {
    Audio.ensureCtx();
    speakPair(currentHomeMsg.zh, currentHomeMsg.en, true);
  });

  // ==========================================================================
  // STARS, NAVIGATION & MODALS
  // ==========================================================================
  function syncStars() {
    stars.forEach((lit, i) => {
      const el = document.getElementById(`star-${i}`);
      if (el) el.classList.toggle('lit', !!lit);
    });
    localStorage.setItem('vbs2026_stars', JSON.stringify(stars));
  }
  function awardStar(idx) { stars[idx] = true; syncStars(); }
  document.querySelectorAll('.star-slot').forEach(btn => {
    btn.addEventListener('pointerdown', () => {
      const i = Number(btn.dataset.star);
      stars[i] = !stars[i];
      syncStars();
      Audio.sfx.woodSnap(i + 2);
    });
  });
  syncStars();

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  let celAgainFn = null, celBackId = 'screen-home', lastCelSpeech = { zh: '', en: '' };
  function celebrate({ icons = ['party', 'rainbow', 'sparkheart'], zh, en, desc, againLabel = '继续下一关', onAgain, backTo = 'screen-home' }) {
    document.getElementById('cel-icons').innerHTML = icons.map(n => icon3d(n)).join('');
    document.getElementById('cel-headline').textContent = zh;
    document.getElementById('cel-en').textContent = en || '';
    document.getElementById('cel-en').style.display = (langMode === 'zh' || !en) ? 'none' : 'block';
    document.getElementById('cel-headline').style.display = (langMode === 'en' && en) ? 'none' : 'block';
    document.getElementById('cel-desc').textContent = desc || '';
    document.getElementById('cel-again-label').textContent = againLabel;
    celAgainFn = onAgain;
    celBackId = backTo;
    lastCelSpeech = { zh, en };
    openModal('cel-modal');
    Audio.sfx.fanfare();
    burstSprites(window.innerWidth / 2, window.innerHeight * 0.34, 56, ['sparkheart', 'glowstar', 'tulip', 'sparkles']);
    speakPair(zh, en, autoRead);
  }

  document.getElementById('cel-speak-btn').addEventListener('click', () => speakPair(lastCelSpeech.zh, lastCelSpeech.en, true));
  document.getElementById('cel-again-btn').addEventListener('click', () => { closeModal('cel-modal'); if (celAgainFn) celAgainFn(); });
  document.getElementById('cel-back-btn').addEventListener('click', () => { closeModal('cel-modal'); goScreen(celBackId); });

  function goScreen(id) {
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

  document.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => goScreen(btn.dataset.go));
  });

  // Tap-to-read buttons on Game Hub & all 8 Games
  document.getElementById('hub-speak-btn').addEventListener('click', () => {
    speakPair('欢迎来到快乐游戏屋！8款圣经游戏，点一个开始玩吧！', 'Welcome to the Bible Game Hub! Pick a fun touch game to play!', true);
  });
  document.querySelectorAll('[data-read-game]').forEach(el => {
    el.addEventListener('click', () => {
      const g = el.dataset.readGame;
      const zh = document.getElementById(`${g}-zh`)?.textContent || '';
      const en = document.getElementById(`${g}-en`)?.textContent || '';
      speakPair(zh, en, true);
    });
  });

  // ==========================================================================
  // 9 MULTI-SCENE ILLUSTRATED BIBLE STORIES (3 Days x 3 Scenes Each!)
  // ==========================================================================
  let activeDay = 1;
  let activeSceneIdx = 0;
  let curNarrator = { zh: '', en: '', tip: '' };

  function setNarrator(zh, en, tip) {
    curNarrator = { zh, en, tip };
    refreshStoryNarrator();
    speakPair(zh, en, autoRead);
  }

  function refreshStoryNarrator() {
    document.getElementById('st-zh').textContent = curNarrator.zh;
    document.getElementById('st-en').textContent = curNarrator.en;
    document.getElementById('st-tip').textContent = curNarrator.tip ? `👩‍🏫 老师引导：${curNarrator.tip}` : '';
    document.getElementById('st-zh').style.display = (langMode === 'en') ? 'none' : 'block';
    document.getElementById('st-en').style.display = (langMode === 'zh') ? 'none' : 'block';
  }

  document.getElementById('story-speak-btn').addEventListener('click', () => speakPair(curNarrator.zh, curNarrator.en, true));
  document.getElementById('story-copy-click').addEventListener('click', () => speakPair(curNarrator.zh, curNarrator.en, true));

  const DAY_SCENES = {
    1: [
      { tabZh: '第1幕·光与天空', tabEn: '1. Light & Sky', icon: 'sun', build: buildD1S1 },
      { tabZh: '第2幕·花园与动物', tabEn: '2. Garden & Animals', icon: 'giraffe', build: buildD1S2 },
      { tabZh: '第3幕·罪的鸿沟', tabEn: '3. The Big Gap', icon: 'apple', build: buildD1S3 }
    ],
    2: [
      { tabZh: '第1幕·降生马槽', tabEn: '1. Baby Jesus', icon: 'glowstar', build: buildD2S1 },
      { tabZh: '第2幕·平静风浪', tabEn: '2. Calm the Storm', icon: 'sailboat', build: buildD2S2 },
      { tabZh: '第3幕·十字架桥', tabEn: '3. Cross Bridge', icon: 'rainbow', build: buildD2S3 }
    ],
    3: [
      { tabZh: '第1幕·寻找小羊', tabEn: '1. Lost Lamb', icon: 'sheep', build: buildD3S1 },
      { tabZh: '第2幕·擦亮爱心', tabEn: '2. Clean Heart', icon: 'sparkheart', build: buildD3S2 },
      { tabZh: '第3幕·欢庆圣诞', tabEn: '3. Christmas Tree', icon: 'xmas_tree', build: buildD3S3 }
    ]
  };

  function openDayStory(dayNum, sceneIdx = 0) {
    activeDay = dayNum;
    activeSceneIdx = sceneIdx;
    Audio.stopSong();
    goScreen('screen-story');
    renderStoryTabs();
    loadActiveStoryScene();
  }

  document.querySelectorAll('[data-open-day]').forEach(btn => {
    btn.addEventListener('click', () => openDayStory(Number(btn.dataset.openDay), 0));
  });

  function renderStoryTabs() {
    const tabsEl = document.getElementById('story-scene-tabs');
    tabsEl.innerHTML = '';
    DAY_SCENES[activeDay].forEach((sc, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene-tab-btn' + (idx === activeSceneIdx ? ' active' : '');
      const label = langMode === 'en' ? sc.tabEn : sc.tabZh;
      b.innerHTML = `${icon3d(sc.icon)} <span>${label}</span>`;
      b.addEventListener('click', () => {
        activeSceneIdx = idx;
        Audio.stopSong();
        Audio.sfx.bubble(idx + 2);
        renderStoryTabs();
        loadActiveStoryScene();
      });
      tabsEl.appendChild(b);
    });
  }

  function loadActiveStoryScene() {
    const box = document.getElementById('story-stage-box');
    box.innerHTML = '';
    DAY_SCENES[activeDay][activeSceneIdx].build(box);
  }

  document.getElementById('story-reset-btn').addEventListener('click', () => {
    Audio.stopSong();
    loadActiveStoryScene();
  });

  // --- DAY 1 SCENE 1: God Made Light, Moon/Stars & Birds (Genesis 1:1-19) ---
  function buildD1S1(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" id="s11-bg" style="background:linear-gradient(180deg,#0f172a 0%,#1e293b 100%);">
        <div class="story-actor" id="s11-sun" style="left:20%;top:26%;font-size:clamp(4.5rem,13vmin,7.6rem);opacity:0;">${icon3d('sun')}</div>
        <div class="story-actor" id="s11-moon" style="left:78%;top:22%;font-size:clamp(3.6rem,9.5vmin,5.8rem);opacity:0;">${icon3d('moon')}${icon3d('glowstar')}</div>
        <div class="story-actor" id="s11-sky" style="left:50%;top:36%;font-size:clamp(3.8rem,10vmin,6rem);opacity:0;">${icon3d('rainbow')} ${icon3d('dove')} ${icon3d('bird')}</div>
        <button type="button" class="toy-btn toy-gold story-cta-btn" id="s11-btn">${icon3d('sun')} <span id="s11-btn-txt">1. 点亮温暖的太阳！</span></button>
      </div>`;

    setNarrator(
      '起初世界黑黑的。上帝说：“要有光！” 快请小朋友点一下，变出明亮的大太阳！（创世记 1:3）',
      'In the beginning it was dark. God said, "Let there be light!" Tap to bring out the bright sun! (Genesis 1:3)',
      '请全班小朋友先用手蒙住眼睛体验黑夜，点亮太阳时一起张开手欢呼“哇，有光啦！”'
    );

    const bg = document.getElementById('s11-bg');
    const btn = document.getElementById('s11-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      Audio.ensureCtx();
      step++;
      if (step === 1) {
        bg.style.background = 'linear-gradient(180deg,#38bdf8 0%,#bae6fd 65%,#fef08a 100%)';
        document.getElementById('s11-sun').style.opacity = '1';
        Audio.sfx.sparkle();
        burstSprites(window.innerWidth * 0.25, window.innerHeight * 0.4, 28, ['glowstar', 'sparkles']);
        setNarrator(
          '上帝造了白天的太阳，又造了夜晚弯弯的月亮和亮晶晶的星星！（创世记 1:16）',
          'God made the warm sun for the day, and the moon and twinkling stars for the night!',
          '问问小朋友：晚上睡觉时，天上是谁造的月亮和星星在陪伴我们呀？'
        );
        btn.innerHTML = `${icon3d('moon')} <span>2. 点出月亮和星星！</span>`;
      } else if (step === 2) {
        document.getElementById('s11-moon').style.opacity = '1';
        Audio.sfx.woodSnap(3);
        burstSprites(window.innerWidth * 0.75, window.innerHeight * 0.4, 26, ['glowstar', 'sparkles']);
        setNarrator(
          '上帝又造了蓝蓝的天空、美丽的彩虹，还有快乐唱歌的小鸟！（创世记 1:20）',
          'God made the blue sky, colorful rainbow, and happy singing birds!',
          '带小朋友拍拍翅膀学小鸟飞一飞！'
        );
        btn.innerHTML = `${icon3d('dove')} <span>3. 叫出小鸟和彩虹！</span>`;
      } else if (step === 3) {
        document.getElementById('s11-sky').style.opacity = '1';
        Audio.sfx.bird();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.45, 42, ['sparkles', 'glowstar']);
        btn.innerHTML = `${icon3d('giraffe')} <span>进入第2幕：花园与动物 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 1 SCENE 2: Garden, Animals & Children (Genesis 1:24-31) ---
  function buildD1S2(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#7dd3fc 0%,#d9f99d 58%,#4ade80 100%);">
        <img src="proposal_images/01_day1_creation.jpg" class="story-bg-art" id="s12-art" alt="" />
        <div class="story-actor" id="s12-plants" style="left:22%;top:58%;font-size:clamp(3.2rem,8.5vmin,5.4rem);opacity:0;">${icon3d('tree')} ${icon3d('tulip')} ${icon3d('sunflower')}</div>
        <div class="story-actor" id="s12-animals" style="left:75%;top:56%;font-size:clamp(3.4rem,8.8vmin,5.6rem);opacity:0;">${icon3d('giraffe')} ${icon3d('elephant')} ${icon3d('sheep')}</div>
        <div class="story-actor" id="s12-kids" style="left:48%;top:62%;width:clamp(140px,26vmin,220px);height:clamp(110px,20vmin,170px);opacity:0;">${SVG.kidsPair}</div>
        <button type="button" class="toy-btn toy-green story-cta-btn" id="s12-btn">${icon3d('tree')} <span>1. 种出大树和鲜花！</span></button>
      </div>`;

    setNarrator(
      '上帝创造了绿油油的草地，快点一下让大树和香香的花朵长出来吧！（创世记 1:11）',
      'God made the green grass! Tap to grow tall fruit trees and colorful flowers!',
      '请一位小朋友上台种花，台下小朋友一起做“小种子发芽长高”的动作！'
    );

    const btn = document.getElementById('s12-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      step++;
      if (step === 1) {
        document.getElementById('s12-plants').style.opacity = '1';
        Audio.sfx.sparkle();
        burstSprites(window.innerWidth * 0.25, window.innerHeight * 0.6, 26, ['tulip', 'sunflower', 'blossom']);
        setNarrator(
          '草地上好热闹！上帝造了长颈鹿、大象，还有软绵绵的小白羊！（创世记 1:25）',
          'God made giraffes, elephants, and fluffy white lambs to fill the earth!',
          '问问小朋友最喜欢上帝造的什么动物？学学它的叫声！'
        );
        btn.innerHTML = `${icon3d('sheep')} <span>2. 欢迎小动物出来！</span>`;
      } else if (step === 2) {
        document.getElementById('s12-animals').style.opacity = '1';
        Audio.sfx.sheep();
        burstSprites(window.innerWidth * 0.72, window.innerHeight * 0.6, 26, ['sparkles', 'tulip']);
        setNarrator(
          '最后，上帝照着自己的形象造了人类！上帝看一切所造的都甚好，祂非常爱我们！（创世记 1:27-31）',
          'Best of all, God made us in His image! God saw everything was very good, and He loves us!',
          '让小朋友抱抱自己或拍拍旁边朋友的肩膀说：“上帝造你真美好！”'
        );
        btn.innerHTML = `${icon3d('sparkheart')} <span>3. 上帝最爱的宝贝！</span>`;
        btn.className = 'toy-btn toy-coral story-cta-btn';
      } else if (step === 3) {
        document.getElementById('s12-kids').style.opacity = '1';
        document.getElementById('s12-art').style.opacity = '0.45';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.5, 48, ['sparkheart', 'glowstar']);
        btn.innerHTML = `${icon3d('apple')} <span>进入第3幕：发生了什么事？ ➔</span>`;
      } else {
        activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 1 SCENE 3: Disobedience (Sin) & The Great Chasm (Genesis 3 & Romans 3:23) ---
  function buildD1S3(box) {
    let split = false;
    box.innerHTML = `
      <div class="story-canvas" id="s13-canvas" style="background:linear-gradient(180deg,#7dd3fc 0%,#d9f99d 60%);">
        <div id="s13-chasm" style="position:absolute;bottom:0;left:36%;right:36%;height:46%;background:linear-gradient(180deg,#334155,#0f172a);opacity:0;transition:opacity 600ms;display:flex;align-items:center;justify-content:center;color:#ffe066;font-size:clamp(2rem,5vmin,3.2rem);font-weight:900;">罪 · SIN</div>
        <div id="s13-hills" style="position:absolute;left:0;right:0;bottom:0;height:46%;display:flex;gap:0%;transition:gap 750ms cubic-bezier(0.22,1,0.36,1);">
          <div style="flex:1;background:linear-gradient(180deg,#65d656,#2f9e38);border-top:7px solid #aef5a3;border-radius:32px 32px 0 0;"></div>
          <div style="flex:1;background:linear-gradient(180deg,#65d656,#2f9e38);border-top:7px solid #aef5a3;border-radius:32px 32px 0 0;"></div>
        </div>
        <div class="story-actor" id="s13-kids" style="left:22%;top:48%;width:clamp(130px,24vmin,200px);height:clamp(100px,18vmin,155px);">${SVG.kidsPair}</div>
        <div class="story-actor" id="s13-tree" style="left:45%;top:44%;font-size:clamp(3.4rem,8.5vmin,5.4rem);">${icon3d('tree')}${icon3d('apple')}</div>
        <div class="story-actor" style="left:82%;top:36%;font-size:clamp(4rem,10.5vmin,6.5rem);filter:drop-shadow(0 0 24px #fff08a);">${icon3d('crown')}</div>
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s13-btn">${icon3d('apple')} <span>点一下看看：人不听上帝的话会怎样？</span></button>
      </div>`;

    setNarrator(
      '上帝吩咐园子里有一棵树的果子不可以吃。可是亚当和夏娃没有听上帝的话（不听上帝的话就叫做“罪”）。（创世记 3章）',
      'God said not to eat from one special tree. Sadly, Adam and Eve disobeyed God. Disobeying God is called "sin."',
      '指着中间的果树问小朋友：“不听天父爸爸的话，结果会发生什么难过的事呢？”'
    );

    const btn = document.getElementById('s13-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!split) {
        split = true;
        document.getElementById('s13-canvas').style.background = 'linear-gradient(180deg,#64748b 0%,#cbd5e1 60%)';
        document.getElementById('s13-hills').style.gap = '28%';
        document.getElementById('s13-chasm').style.opacity = '1';
        document.getElementById('s13-tree').style.opacity = '0.25';
        document.getElementById('s13-tree').style.top = '72%';
        Audio.sfx.boing();
        awardStar(0);
        setNarrator(
          '哎呀！罪像一道又深又宽的大鸿沟，把人和圣洁的上帝分开了！我们靠自己跳不过去，谁来救我们呢？（罗马书 3:23）',
          'Oh no! Sin made a giant gap separating us from holy God! We cannot jump across by ourselves. Who can save us?',
          '第一天故事完美收尾！留个悬念告诉孩子：“别害怕！上帝早就准备了永不改变的救赎计划，明天揭晓！”'
        );
        btn.innerHTML = `${icon3d('glowstar')} <span>完成第一天！领取金星 ⭐</span>`;
        btn.className = 'toy-btn toy-gold story-cta-btn';
      } else {
        celebrate({
          icons: ['sun', 'sheep', 'sparkheart'],
          zh: '第一天金句：上帝创造万物，祂非常爱我们！',
          en: 'Day 1 Verse: God created everything and loves us deeply!',
          desc: '明天我们将认识天父派来的救主——主耶稣！',
          againLabel: '去看看第二天故事 ➔',
          onAgain: () => openDayStory(2, 0),
          backTo: 'screen-home'
        });
      }
    });
  }

  // --- DAY 2 SCENE 1: Baby Jesus Born in Bethlehem (Luke 2) ---
  function buildD2S1(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#0f172a 0%,#1e3a8a 65%,#422006 100%);">
        <img src="puzzles/puzzle_02_nativity.jpg" class="story-bg-art" id="s21-art" style="opacity:0.22;" alt="" />
        <div class="story-actor" id="s21-star" style="left:50%;top:18%;font-size:clamp(3.6rem,9.5vmin,6rem);opacity:0.35;">${icon3d('glowstar')}</div>
        <div class="story-actor" id="s21-manger" style="left:50%;top:58%;width:clamp(150px,28vmin,230px);height:clamp(130px,24vmin,195px);opacity:0;">${SVG.babyManger}</div>
        <div class="story-actor" id="s21-lamb" style="left:22%;top:64%;width:clamp(95px,18vmin,145px);height:clamp(88px,16vmin,132px);opacity:0;">${SVG.fluffyLamb}</div>
        <button type="button" class="toy-btn toy-gold story-cta-btn" id="s21-btn">${icon3d('glowstar')} <span>1. 点亮伯利恒大金星！</span></button>
      </div>`;

    setNarrator(
      '天父没有放弃我们！在一个宁静的夜晚，上帝差派独生子耶稣降生在伯利恒的马槽里！（路加福音 2:11）',
      'God never gave up on us! On a quiet night, God sent Baby Jesus to be born in a manger in Bethlehem! (Luke 2:11)',
      '请小朋友上台点亮天上的大金星，照亮小耶稣的马槽！'
    );

    const btn = document.getElementById('s21-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      step++;
      if (step === 1) {
        const st = document.getElementById('s21-star');
        st.style.opacity = '1';
        st.style.transform = 'translate(-50%,-50%) scale(1.35)';
        document.getElementById('s21-manger').style.opacity = '1';
        Audio.sfx.sparkle();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.3, 35, ['glowstar', 'sparkles']);
        setNarrator(
          '天使报好消息给牧羊人，大家欢欢喜喜来敬拜救主小耶稣！（路加福音 2:14）',
          'Angels sang good news! The shepherds and little lambs came to worship Baby Jesus with joy!',
          '带小朋友双手合十或做轻轻摇篮抱小宝宝的动作！'
        );
        btn.innerHTML = `${icon3d('sheep')} <span>2. 牧羊人与小羊来敬拜！</span>`;
      } else if (step === 2) {
        document.getElementById('s21-lamb').style.opacity = '1';
        document.getElementById('s21-art').style.opacity = '0.88';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.5, 45, ['sparkheart', 'glowstar']);
        btn.innerHTML = `${icon3d('sailboat')} <span>进入第2幕：耶稣平静风浪 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 2 SCENE 2: Jesus Calms the Storm (Mark 4:35-41) ---
  function buildD2S2(box) {
    let calmed = false;
    box.innerHTML = `
      <div class="story-canvas" id="s22-bg" style="background:linear-gradient(180deg,#334155 0%,#475569 52%,#1e3a8a 53%,#172554 100%);">
        <div class="story-actor" id="s22-clouds" style="left:50%;top:18%;font-size:clamp(3.8rem,10vmin,6.2rem);">${icon3d('raincloud')} ${icon3d('raincloud')}</div>
        <div class="story-actor" id="s22-rainbow" style="left:50%;top:20%;font-size:clamp(4.8rem,13vmin,7.6rem);opacity:0;">${icon3d('sun')} ${icon3d('rainbow')}</div>
        <div class="story-actor" id="s22-boat" style="left:36%;top:54%;font-size:clamp(4.8rem,13vmin,7.8rem);animation:boatRock 1.3s infinite ease-in-out;">${icon3d('sailboat')}</div>
        <div class="story-actor" id="s22-jesus" style="left:66%;top:50%;width:clamp(115px,22vmin,185px);height:clamp(120px,23vmin,195px);">${SVG.jesus}</div>
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s22-btn">${icon3d('sparkheart')} <span>点请耶稣平静大风浪！</span></button>
      </div>`;

    setNarrator(
      '小耶稣长大了！有一天海上刮起大风大浪，船摇晃得好厉害，门徒们好害怕！快点请耶稣帮忙！（马可福音 4:37）',
      'One day a huge storm rocked the boat on the sea! Everyone was scared. Tap Jesus to help! (Mark 4:37)',
      '让全班小朋友左右晃动身体模仿坐船遇到大风浪，再一起大声请耶稣帮忙！'
    );

    const btn = document.getElementById('s22-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!calmed) {
        calmed = true;
        document.getElementById('s22-bg').style.background = 'linear-gradient(180deg,#5cc3ff 0%,#c2f0ff 52%,#38bdf8 53%,#0284c7 100%)';
        document.getElementById('s22-clouds').style.opacity = '0';
        document.getElementById('s22-rainbow').style.opacity = '1';
        document.getElementById('s22-boat').style.animation = 'none';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.4, 52, ['glowstar', 'sparkles', 'sparkheart']);
        setNarrator(
          '耶稣说：“住了吧！静了吧！” 风和海立刻就大大平静了！因为耶稣是大有能力的救主！（马可福音 4:39）',
          'Jesus said, "Peace! Be still!" At once the wind stopped and the sea became calm! Jesus is our mighty Savior!',
          '带全班一起伸出手模仿耶稣说：“静了吧！” 告诉孩子害怕时可以随时向耶稣祷告！'
        );
        btn.innerHTML = `${icon3d('rainbow')} <span>进入第3幕：搭起十字架桥 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 2 SCENE 3: The Golden Cross Bridge (John 14:6) ---
  function buildD2S3(box) {
    let placedH = false, placedV = false, steps = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#6bcbff 0%,#c7eeff 56%,#fff5d6 100%);">
        <div style="position:absolute;bottom:0;left:30%;right:30%;height:36%;background:linear-gradient(180deg,#526e94,#273852);"></div>
        <div style="position:absolute;bottom:0;left:0;width:30%;height:46%;background:linear-gradient(180deg,#64d656,#2f9937);border-top:7px solid #adf5a2;border-radius:0 36px 0 0;"></div>
        <div style="position:absolute;bottom:0;right:0;width:30%;height:46%;background:linear-gradient(180deg,#64d656,#2f9937);border-top:7px solid #adf5a2;border-radius:36px 0 0 0;"></div>

        <div id="s23-zone" style="position:absolute;bottom:32%;left:25%;right:25%;height:24%;border:4px dashed rgba(255,255,255,0.9);border-radius:26px;display:flex;align-items:center;justify-content:center;">
          <div id="s23-bh" style="position:absolute;width:94%;height:34%;border-radius:14px;background:linear-gradient(180deg,#ffe066,#e08700);border:4px solid #fff;opacity:0;transition:opacity 250ms;"></div>
          <div id="s23-bv" style="position:absolute;width:14%;height:148%;left:56%;border-radius:14px;background:linear-gradient(180deg,#ffe066,#e08700);border:4px solid #fff;opacity:0;transition:opacity 250ms;"></div>
        </div>

        <div id="s23-child" style="position:absolute;bottom:44%;left:11%;width:clamp(82px,15vmin,130px);height:clamp(108px,20vmin,168px);z-index:14;transition:left 360ms ease;">${SVG.singleChild}</div>
        <div id="s23-jesus" style="position:absolute;bottom:43%;right:5%;width:clamp(116px,22vmin,188px);height:clamp(122px,23vmin,198px);z-index:13;">${SVG.jesus}</div>

        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s23-walk" style="display:none;bottom:auto;top:8%;">
          <span style="width:1.4em;height:1.4em;display:inline-block;">${SVG.footprints}</span>
          <span>点脚印走过十字架桥！</span>
        </button>

        <div id="s23-tray" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);z-index:22;display:flex;gap:2.5vmin;">
          <button type="button" class="toy-btn toy-gold" id="s23-pick-h" style="flex-direction:row;gap:0.5rem;padding:1vmin 2.2vmin;font-size:clamp(1.05rem,2.4vmin,1.5rem);touch-action:none;">${icon3d('wood')} <span>放长横木</span></button>
          <button type="button" class="toy-btn toy-gold" id="s23-pick-v" style="flex-direction:row;gap:0.5rem;padding:1vmin 2.2vmin;font-size:clamp(1.05rem,2.4vmin,1.5rem);touch-action:none;">${icon3d('wood')} <span>放竖木头</span></button>
        </div>
      </div>`;

    setNarrator(
      '还记得第一天罪的大鸿沟吗？主耶稣在十字架上为我们舍命，亲手搭起爱的桥梁！快把两块木头放到峡谷上吧！（彼得前书 3:18）',
      'Remember the big gap of sin? Jesus died on the Cross and rose again to become our Bridge! Place the two wooden beams across!',
      '请两位小朋友合作，一人放横木、一人放竖木，全班一起看木头变成发光的金十字架！'
    );

    const zone = document.getElementById('s23-zone');
    function putBeam(which) {
      if (which === 'h' && !placedH) {
        placedH = true;
        document.getElementById('s23-pick-h').style.display = 'none';
        document.getElementById('s23-bh').style.opacity = '1';
        Audio.sfx.woodSnap(2);
      }
      if (which === 'v' && !placedV) {
        placedV = true;
        document.getElementById('s23-pick-v').style.display = 'none';
        document.getElementById('s23-bv').style.opacity = '1';
        Audio.sfx.woodSnap(4);
      }
      if (placedH && placedV) {
        zone.style.borderStyle = 'solid';
        zone.style.borderColor = '#fff3a1';
        zone.style.background = 'radial-gradient(circle,rgba(255,232,117,0.6) 0%,transparent 75%)';
        document.getElementById('s23-walk').style.display = 'inline-flex';
        Audio.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.55, 45, ['glowstar', 'sparkheart']);
        setNarrator(
          '耶稣说：“我就是道路、真理、生命！” 快点上方脚印按钮，一步步走过十字架回到耶稣怀抱吧！（约翰福音 14:6）',
          'Jesus said, "I am the Way, the Truth, and the Life!" Tap the footprints to walk across to Jesus! (John 14:6)',
          '全班一起大声数 1、2、3、4，陪小朋友走回耶稣张开的怀抱！'
        );
      }
    }

    ['h', 'v'].forEach(w => {
      const b = document.getElementById(`s23-pick-${w}`);
      bindDragOrTap(b, {
        snapRadius: 210,
        getTargets: () => [{ el: zone }],
        onMatch: () => putBeam(w),
        onTapFallback: () => putBeam(w)
      });
    });

    document.getElementById('s23-walk').addEventListener('pointerdown', e => {
      e.preventDefault();
      steps++;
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
          icons: ['rainbow', 'sparkheart', 'crown'],
          zh: '第二天金句：耶稣是唯一的道路！（约翰福音 14:6）',
          en: 'Day 2 Verse: Jesus is the only Way back to God! (John 14:6)',
          desc: '信靠主耶稣，罪得赦免，我们重新成为天父最亲爱的孩子！',
          againLabel: '去看看第三天故事 ➔',
          onAgain: () => openDayStory(3, 0),
          backTo: 'screen-home'
        }), 600);
      }
    });
  }

  // --- DAY 3 SCENE 1: The Good Shepherd Finds the Lost Lamb (Luke 15:4-7) ---
  function buildD3S1(box) {
    const hideIdx = Math.floor(Math.random() * 3);
    let found = false;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#7dd3fc 0%,#bbf7d0 55%,#4ade80 100%);">
        <div class="story-actor" id="s31-jesus" style="left:82%;top:50%;width:clamp(120px,23vmin,195px);height:clamp(126px,24vmin,205px);">${SVG.jesus}</div>
        <div class="story-actor" id="s31-lamb" style="left:${20 + hideIdx * 23}%;top:58%;width:clamp(95px,18vmin,145px);height:clamp(88px,16vmin,132px);opacity:0;z-index:11;">${SVG.fluffyLamb}</div>
        <button type="button" class="story-actor s31-bush" data-b="0" style="left:20%;top:58%;font-size:clamp(5rem,14vmin,8.4rem);z-index:14;">${icon3d('tree')}</button>
        <button type="button" class="story-actor s31-bush" data-b="1" style="left:43%;top:58%;font-size:clamp(5rem,14vmin,8.4rem);z-index:14;">${icon3d('tree')}</button>
        <button type="button" class="story-actor s31-bush" data-b="2" style="left:66%;top:58%;font-size:clamp(5rem,14vmin,8.4rem);z-index:14;">${icon3d('tree')}</button>
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s31-hug" style="display:none;">${icon3d('sparkheart')} <span>把小羊抱回耶稣怀里！</span></button>
      </div>`;

    setNarrator(
      '好牧人耶稣有 100 只羊，其中 1 只调皮迷路躲进树丛里了！快点一点大树丛，帮耶稣找出小羊吧！（路加福音 15:4）',
      'Jesus the Good Shepherd had 100 sheep, and 1 little lamb got lost behind a bush! Tap the bushes to find the lamb!',
      '台下小朋友一起猜：“左边那棵树？还是中间那棵？” 找到时一起欢呼！'
    );

    box.querySelectorAll('.s31-bush').forEach(bush => {
      bush.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (found) return;
        const idx = Number(bush.dataset.b);
        bush.style.opacity = '0.2';
        bush.style.transform = 'translate(-50%,-50%) scale(0.65)';
        if (idx === hideIdx) {
          found = true;
          const lamb = document.getElementById('s31-lamb');
          lamb.style.opacity = '1';
          lamb.style.zIndex = '16';
          Audio.sfx.sheep();
          burstSprites(e.clientX, e.clientY, 32, ['glowstar', 'sparkheart']);
          setNarrator(
            '咩～找到迷路的小羊啦！就算我们有时软弱迷路，耶稣永不改变的爱也会把我们找回来！',
            'Baa! You found the little lamb! Even when we wander off, Jesus never stops loving us and brings us home!',
            '请小朋友再点一下按钮，让耶稣把小羊紧紧抱在怀里！'
          );
          document.getElementById('s31-hug').style.display = 'inline-flex';
        } else {
          Audio.sfx.bubble(idx + 1);
        }
      });
    });

    document.getElementById('s31-hug').addEventListener('pointerdown', e => {
      e.preventDefault();
      const lamb = document.getElementById('s31-lamb');
      lamb.style.left = '76%';
      lamb.style.top = '56%';
      Audio.sfx.fanfare();
      burstSprites(window.innerWidth * 0.78, window.innerHeight * 0.55, 45, ['sparkheart', 'glowstar']);
      const btn = document.getElementById('s31-hug');
      btn.innerHTML = `${icon3d('sparkheart')} <span>进入第2幕：擦亮爱心 ➔</span>`;
      btn.className = 'toy-btn toy-green story-cta-btn';
      btn.onclick = () => { activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene(); };
    });
  }

  // --- DAY 3 SCENE 2: Rub Clean the Unchanging Heart (Jeremiah 31:3) ---
  function buildD3S2(box) {
    let cleared = false, rubbing = false, ticks = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#ffe4ed 0%,#fff6df 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.8vmin;">
        <div style="position:relative;width:clamp(210px,42vmin,340px);height:clamp(210px,42vmin,340px);border-radius:36px;background:radial-gradient(circle,#fff5f7,#ffcad6);border:6px solid #fff;box-shadow:0 14px 28px rgba(224,62,92,0.25);display:flex;align-items:center;justify-content:center;overflow:hidden;">
          <div style="font-size:clamp(7rem,22vmin,12.5rem);">${icon3d('sparkheart')}</div>
          <canvas id="s32-canvas" width="340" height="340" style="position:absolute;inset:0;width:100%;height:100%;cursor:pointer;"></canvas>
        </div>
        <button type="button" class="toy-btn toy-coral" id="s32-btn" style="flex-direction:row;gap:0.5rem;padding:1vmin 2.8vmin;font-size:clamp(1rem,2.3vmin,1.4rem);">
          ${icon3d('sparkles')} <span>用小手擦开灰尘（或点我直接擦亮）</span>
        </button>
      </div>`;

    setNarrator(
      '上帝说：“我以永远的爱爱你！” 快用小手在屏幕上擦一擦，把灰尘擦干净，看看上帝闪亮的爱！（耶利米书 31:3）',
      'God says: "I have loved you with an everlasting love!" Rub away the grey clouds with your finger! (Jeremiah 31:3)',
      '可请 2 位小朋友轮流上来像擦窗户一样涂抹爱心，象征耶稣宝血洗净我们的心！'
    );

    const cv = document.getElementById('s32-canvas');
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 340, 340);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('用手指擦一擦灰尘 ☁️', 170, 178);

    function finish() {
      if (cleared) return;
      cleared = true;
      ctx.clearRect(0, 0, 340, 340);
      Audio.sfx.fanfare();
      burstSprites(window.innerWidth / 2, window.innerHeight * 0.48, 55, ['sparkheart', 'glowstar', 'sparkles']);
      setNarrator(
        '哇！好闪亮的红心！无论晴天雨天，天父对我们的爱永远不会改变！',
        'Wow, look how bright it shines! Rain or shine, God’s love for us will NEVER change!',
        '带全班一起双手比一个大爱心举过头顶说：“上帝的爱永不改变！”'
      );
      const b = document.getElementById('s32-btn');
      b.innerHTML = `${icon3d('xmas_tree')} <span>进入第3幕：装饰圣诞树 & 唱歌 ➔</span>`;
      b.className = 'toy-btn toy-green';
      b.onclick = () => { activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene(); };
    }

    function scratch(cx, cy) {
      if (cleared) return;
      const r = cv.getBoundingClientRect();
      const x = (cx - r.left) * (340 / r.width);
      const y = (cy - r.top) * (340 / r.height);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.fill();
      ticks++;
      if (ticks % 6 === 0) Audio.sfx.bubble(ticks % 7);
      if (ticks % 10 === 0) {
        const d = ctx.getImageData(0, 0, 340, 340).data;
        let clr = 0;
        for (let i = 3; i < d.length; i += 64) if (d[i] < 120) clr++;
        if (clr / (d.length / 64) > 0.46) finish();
      }
    }

    cv.addEventListener('pointerdown', e => { Audio.ensureCtx(); rubbing = true; cv.setPointerCapture(e.pointerId); scratch(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => { if (rubbing) scratch(e.clientX, e.clientY); });
    cv.addEventListener('pointerup', () => { rubbing = false; });
    document.getElementById('s32-btn').addEventListener('click', () => { if (!cleared) finish(); });
  }

  // --- DAY 3 SCENE 3: FIXED NON-OVERLAPPING CHRISTMAS TREE + WORSHIP SONGS! ---
  function buildD3S3(box) {
    // 10 Exact Branch Hook Coordinates strictly inside the 320x380 Pine Tree!
    const HOOK_COORDS = [
      { x: 50, y: 9,  topStar: true }, // 0: Tree Topper!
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
          <div class="orn-tray" id="s33-orn-tray">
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
      '圣诞节最重要的主角是救主耶稣！点选或拖动挂件挂到圣诞树的虚线圆圈上（每个挂钩只挂一个，绝不重叠！），再点诗歌一起唱跳吧！',
      'Jesus is the reason for Christmas! Tap or drag ornaments onto the branch rings, then play a joyful Christmas song!',
      '挂好圣诞树后点《普世欢腾》，可直接无缝衔接营会的“圣诞节表演练习”环节！'
    );

    const treeBox = document.getElementById('s33-tree-box');
    const hooks = HOOK_COORDS.map((hc, idx) => {
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'tree-hook' + (hc.topStar ? ' top-star-hook' : '');
      h.style.left = `${hc.x}%`;
      h.style.top = `${hc.y}%`;
      h.dataset.idx = idx;
      // Clicking an occupied hook clears that single ornament cleanly!
      h.addEventListener('click', () => {
        if (h.classList.contains('occupied')) {
          h.innerHTML = '';
          h.classList.remove('occupied', 'dancing');
          Audio.sfx.bubble(1);
        }
      });
      treeBox.appendChild(h);
      return h;
    });

    function renderOrnHTML(ornType) {
      return ornType === 'cross'
        ? `<span style="width:92%;height:92%;display:block;">${SVG.goldenCross}</span>`
        : icon3d(ornType);
    }

    function mountOnHook(hookEl, ornType) {
      // Single replacement inside hookEl -> NEVER stacks or overlaps!
      hookEl.innerHTML = renderOrnHTML(ornType);
      hookEl.classList.add('occupied');
      if (Audio.isPlayingSong()) hookEl.classList.add('dancing');
      popAnim(hookEl);
      Audio.sfx.woodSnap(Number(hookEl.dataset.idx) + 1);
      const r = hookEl.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 14, ['sparkles', 'glowstar']);
    }

    let replaceCursor = 1;
    function autoMountOrnament(ornType) {
      // Star prefers top hook first if empty!
      if (ornType === 'glowstar' && !hooks[0].classList.contains('occupied')) {
        mountOnHook(hooks[0], ornType);
        return;
      }
      const emptyHook = hooks.find((h, idx) => idx > 0 && !h.classList.contains('occupied')) || hooks.find(h => !h.classList.contains('occupied'));
      if (emptyHook) {
        mountOnHook(emptyHook, ornType);
      } else {
        // All 10 hooks full -> cleanly replace in round-robin (NEVER overlapping!)
        const target = hooks[replaceCursor % hooks.length];
        replaceCursor++;
        mountOnHook(target, ornType);
      }
    }

    box.querySelectorAll('.orn-pick-btn').forEach(btn => {
      const orn = btn.dataset.orn;
      bindDragOrTap(btn, {
        snapRadius: 95,
        getTargets: () => hooks.map(h => ({ el: h })),
        onMatch: ({ el }) => mountOnHook(el, orn),
        onTapFallback: () => autoMountOrnament(orn)
      });
    });

    document.getElementById('s33-clear').addEventListener('click', () => {
      hooks.forEach(h => { h.innerHTML = ''; h.classList.remove('occupied', 'dancing'); });
      Audio.sfx.bubble(2);
    });

    box.querySelectorAll('.s33-song').forEach(btn => {
      btn.addEventListener('click', () => {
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
              icons: ['xmas_tree', 'sparkheart', 'crown'],
              zh: '第三天金句：上帝永不改变的爱，永远陪伴我们！',
              en: 'Day 3 Verse: God’s unchanging love is with us forever!',
              desc: '恭喜集齐三天小金星！祝所有小朋友圣诞蒙恩、喜乐成长！',
              againLabel: '去快乐游戏屋玩游戏 ➔',
              onAgain: () => goScreen('screen-games'),
              backTo: 'screen-home'
            });
          }
        });
      });
    });
  }

  // ==========================================================================
  // GAME 1: TAP FALLING BLESSINGS
  // ==========================================================================
  let g1Score = 0, g1SpawnTimer = null, g1Raf = null, g1Bubbles = [];
  const g1Icons = ['sparkheart', 'glowstar', 'gift', 'tulip', 'blossom', 'sunflower', 'crown', 'dove'];

  function stopG1() {
    if (g1SpawnTimer) { clearInterval(g1SpawnTimer); g1SpawnTimer = null; }
    if (g1Raf) { cancelAnimationFrame(g1Raf); g1Raf = null; }
    g1Bubbles.forEach(b => b.el.remove());
    g1Bubbles = [];
  }

  function initG1() {
    stopG1();
    g1Score = 0;
    document.getElementById('g1-gem-bar').innerHTML = Array.from({ length: 10 }, (_, i) => `<span class="g1-gem" id="g1-gem-${i}"></span>`).join('');
    const stage = document.getElementById('g1-stage');

    function spawn() {
      if (currentScreen !== 'screen-g1' || g1Score >= 10) return;
      const iconName = g1Icons[Math.floor(Math.random() * g1Icons.length)];
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'g1-bubble';
      el.innerHTML = icon3d(iconName);
      const baseX = 10 + Math.random() * 78;
      const b = { el, baseX, y: -14, speed: 0.2 + Math.random() * 0.12, phase: Math.random() * 6.28 };
      el.style.left = `${baseX}%`; el.style.top = `-14%`;

      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (!b.el.parentNode) return;
        Audio.ensureCtx();
        const r = b.el.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['blossom', 'tulip', 'sparkles']);
        b.el.remove();
        g1Bubbles = g1Bubbles.filter(x => x !== b);
        document.getElementById(`g1-gem-${g1Score}`)?.classList.add('filled');
        g1Score++;
        Audio.sfx.bubble(g1Score);
        if (g1Score >= 10) {
          stopG1();
          celebrate({
            icons: ['rainbow', 'sparkheart', 'trophy'],
            zh: '好棒！集满 10 颗恩典，召唤出大彩虹！',
            en: 'Awesome! 10 blessings collected! Look at the bright rainbow!',
            desc: '天父每天把满满的恩典赐给我们！',
            againLabel: '换下一位接恩典',
            onAgain: initG1,
            backTo: 'screen-games'
          });
        }
      });
      stage.appendChild(el);
      g1Bubbles.push(b);
    }

    spawn();
    g1SpawnTimer = setInterval(spawn, 900);
    function tick() {
      for (let i = g1Bubbles.length - 1; i >= 0; i--) {
        const b = g1Bubbles[i];
        b.y += b.speed; b.phase += 0.03;
        b.el.style.top = `${b.y}%`;
        b.el.style.left = `${b.baseX + Math.sin(b.phase) * 2.2}%`;
        if (b.y > 106) { b.el.remove(); g1Bubbles.splice(i, 1); }
      }
      if (currentScreen === 'screen-g1') g1Raf = requestAnimationFrame(tick);
    }
    g1Raf = requestAnimationFrame(tick);
  }
  document.getElementById('g1-reset').addEventListener('click', initG1);

  // ==========================================================================
  // GAME 2: SHADOW MATCH (8-Item Pool)
  // ==========================================================================
  const shadowPool = [
    { id: 'bible', render: () => SVG.holyBible },
    { id: 'cross', render: () => SVG.goldenCross },
    { id: 'ark',   render: () => SVG.noahsArk },
    { id: 'lamb',  render: () => SVG.fluffyLamb },
    { id: 'crown', render: () => icon3d('crown') },
    { id: 'dove',  render: () => icon3d('dove') },
    { id: 'tree',  render: () => icon3d('xmas_tree') },
    { id: 'star',  render: () => icon3d('glowstar') }
  ];
  let g2Last = [];

  function initG2() {
    const fresh = shadowPool.filter(p => !g2Last.includes(p.id)).sort(() => Math.random() - 0.5);
    const rest = shadowPool.filter(p => g2Last.includes(p.id)).sort(() => Math.random() - 0.5);
    const deal = [...fresh, ...rest].slice(0, 4);
    g2Last = deal.map(d => d.id);

    const slotsEl = document.getElementById('g2-slots');
    const tokensEl = document.getElementById('g2-tokens');
    slotsEl.innerHTML = ''; tokensEl.innerHTML = '';
    let selected = null, done = 0;

    function matchPair(slotEl, tokenEl) {
      if (slotEl.classList.contains('matched')) return;
      slotEl.classList.add('matched');
      tokenEl.classList.add('used');
      tokenEl.classList.remove('selected');
      if (selected === tokenEl) selected = null;
      done++;
      Audio.sfx.woodSnap(done + 1);
      const r = slotEl.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 22, ['glowstar', 'sparkles']);
      if (done >= deal.length) {
        setTimeout(() => celebrate({
          icons: ['glowstar', 'crown', 'clap'],
          zh: '全部找对啦！耶稣是真光照亮我们！',
          en: 'All matched! Jesus is the Light of the world!',
          desc: '点绿色按钮自动换一组新图案给下一位小朋友！',
          againLabel: '换下一位（新图案）',
          onAgain: initG2,
          backTo: 'screen-games'
        }), 480);
      }
    }

    deal.forEach(it => {
      const s = document.createElement('button');
      s.type = 'button'; s.className = 'g2-slot'; s.dataset.id = it.id;
      s.innerHTML = `<span class="slot-art">${it.render()}</span>`;
      s.addEventListener('click', () => {
        if (s.classList.contains('matched')) return;
        if (selected && selected.dataset.id === it.id) matchPair(s, selected);
        else if (!selected) {
          const tok = tokensEl.querySelector(`[data-id="${it.id}"]:not(.used)`);
          if (tok) { tok.classList.add('selected'); selected = tok; Audio.sfx.bubble(3); }
        } else Audio.sfx.boing();
      });
      slotsEl.appendChild(s);
    });

    [...deal].sort(() => Math.random() - 0.5).forEach(it => {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'g2-token'; t.dataset.id = it.id;
      t.innerHTML = `<span class="token-art">${it.render()}</span>`;
      bindDragOrTap(t, {
        snapRadius: 150,
        getTargets: () => {
          const sl = slotsEl.querySelector(`.g2-slot[data-id="${it.id}"]:not(.matched)`);
          return sl ? [{ el: sl }] : [];
        },
        onMatch: ({ el }) => matchPair(el, t),
        onTapFallback: () => {
          tokensEl.querySelectorAll('.g2-token').forEach(x => x.classList.remove('selected'));
          t.classList.add('selected');
          selected = t;
        }
      });
      tokensEl.appendChild(t);
    });
  }
  document.getElementById('g2-reset').addEventListener('click', initG2);

  // ==========================================================================
  // GAME 3: 6 UNIQUE INTERLOCKING BIBLE JIGSAW PUZZLES
  // ==========================================================================
  const PUZZLES = [
    { id: 'ark',      zh: '挪亚方舟与动物：上帝信实地保护挪亚一家！', en: "Noah's Ark: God faithfully kept Noah and the animals safe!", src: 'puzzles/puzzle_01_noahs_ark.jpg' },
    { id: 'nativity', zh: '小耶稣降生马槽：天父赐下最宝贵的救主礼物！', en: 'Baby Jesus in the Manger: God sent His precious Son for us!', src: 'puzzles/puzzle_02_nativity.jpg' },
    { id: 'shepherd', zh: '好牧人耶稣抱小羊：耶稣温柔呵护每一只小羊！', en: 'Jesus the Good Shepherd: Jesus gently holds and cares for us!', src: 'puzzles/puzzle_03_good_shepherd.jpg' },
    { id: 'loaves',   zh: '五饼二鱼的分享：小小的分享在耶稣手里变丰富！', en: '5 Loaves & 2 Fishes: Little things shared with Jesus bless everyone!', src: 'puzzles/puzzle_04_loaves_fishes.jpg' },
    { id: 'creation', zh: '奇妙美丽的创造：天父创造了阳光、花草与我们！', en: 'Wonderful Creation: God made the bright sun, flowers, and us!', src: 'proposal_images/01_day1_creation.jpg' },
    { id: 'love',     zh: '永不变的爱与圣诞：上帝的爱闪闪发光永不改变！', en: "Unchanging Love & Christmas: God's love shines forever!", src: 'proposal_images/03_day3_love_christmas.jpg' }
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
    bgGhost.setAttribute('opacity', '0.24');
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
        outline.setAttribute('stroke', 'rgba(110,70,30,0.48)');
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
        slotDiv.style.cssText = `position:absolute;left:${(c / cols) * 100}%;top:${(r / rows) * 100}%;width:${100 / cols}%;height:${100 / rows}%;pointer-events:none;`;
        document.getElementById('g3-frame').appendChild(slotDiv);

        list.push({ idx, piecePath, tx, ty, g, slotDiv });
      }
    }

    const pad = Math.min(cellW, cellH) * 0.25;
    [...list].sort(() => Math.random() - 0.5).forEach(p => {
      const vx = p.tx - pad, vy = p.ty - pad, vw = cellW + pad * 2, vh = cellH + pad * 2;
      const tclip = `tclip-${g3Idx}-${g3Pieces}-${p.idx}-${Math.random().toString(36).slice(2, 6)}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jigsaw-piece-btn';
      btn.innerHTML = `
        <svg viewBox="${vx} ${vy} ${vw} ${vh}" width="100%" height="100%">
          <defs><clipPath id="${tclip}"><path d="${p.piecePath}" /></clipPath></defs>
          <image href="${pz.src}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${tclip})" />
          <path d="${p.piecePath}" fill="none" stroke="#ffffff" stroke-width="14" stroke-linejoin="round" />
        </svg>`;

      function snap() {
        if (btn.classList.contains('placed')) return;
        btn.classList.add('placed');
        p.g.style.opacity = '1';
        placed++;
        Audio.sfx.woodSnap(placed);
        const r = p.slotDiv.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkles']);
        if (placed >= g3Pieces) {
          g3Solved.add(pz.id);
          setTimeout(() => {
            const nextI = (g3Idx + 1) % PUZZLES.length;
            celebrate({
              icons: ['puzzle', 'trophy', 'rainbow'],
              zh: pz.zh,
              en: pz.en,
              desc: `已完成 ${g3Solved.size} / 6 幅不重复圣经拼图！`,
              againLabel: '挑战下一幅新拼图 ➔',
              onAgain: () => { g3Idx = nextI; initG3(); },
              backTo: 'screen-games'
            });
          }, 550);
        }
      }

      bindDragOrTap(btn, {
        snapRadius: 165,
        getTargets: () => [{ el: p.slotDiv }],
        onMatch: snap,
        onTapFallback: snap
      });
      tray.appendChild(btn);
    });
  }
  document.getElementById('g3-reset').addEventListener('click', initG3);

  // ==========================================================================
  // GAME 4: BIBLE MEMORY CARDS
  // ==========================================================================
  const memPool = [
    { id: 'cross', render: () => SVG.goldenCross },
    { id: 'bible', render: () => SVG.holyBible },
    { id: 'ark',   render: () => SVG.noahsArk },
    { id: 'lamb',  render: () => SVG.fluffyLamb },
    { id: 'heart', render: () => icon3d('sparkheart') },
    { id: 'crown', render: () => icon3d('crown') },
    { id: 'dove',  render: () => icon3d('dove') },
    { id: 'tree',  render: () => icon3d('xmas_tree') },
    { id: 'star',  render: () => icon3d('glowstar') },
    { id: 'bow',   render: () => icon3d('rainbow') }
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
    grid.classList.toggle('eight-mode', g4Count === 8);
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
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 22, ['glowstar', 'sparkheart']);
            if (pairs >= need) {
              setTimeout(() => celebrate({
                icons: ['bible', 'trophy', 'party'],
                zh: '记忆小达人！所有圣经图案都配对成功啦！',
                en: 'Super Memory! You matched all the Bible symbols!',
                desc: '下一局将自动换上新的圣经图案！',
                againLabel: '换下一位（新图案）',
                onAgain: initG4,
                backTo: 'screen-games'
              }), 500);
            }
          } else {
            setTimeout(() => { Audio.sfx.boing(); a.classList.remove('open'); b.classList.remove('open'); open = []; lock = false; }, 950);
          }
        }
      });
      grid.appendChild(card);
    });
  }
  document.getElementById('g4-reset').addEventListener('click', initG4);

  // ==========================================================================
  // GAME 5: LOST SHEEP PATH
  // ==========================================================================
  const g5Stops = [
    { x: 11, y: 71, f: null },
    { x: 29, y: 40, f: 'tulip' },
    { x: 48, y: 58, f: 'sunflower' },
    { x: 68, y: 44, f: 'blossom' },
    { x: 86, y: 35, f: null }
  ];
  let g5Step = 0, g5Slide = false;

  function initG5() {
    g5Step = 0;
    const m = document.getElementById('g5-meadow');
    m.querySelectorAll('.g5-waypoint').forEach(n => n.remove());
    const lamb = document.getElementById('g5-lamb');
    lamb.style.left = `${g5Stops[0].x}%`; lamb.style.top = `${g5Stops[0].y}%`;

    g5Stops.slice(1).forEach((st, idx) => {
      const sNum = idx + 1;
      if (st.f) {
        const wp = document.createElement('button');
        wp.type = 'button';
        wp.className = 'g5-waypoint' + (sNum === 1 ? ' active-next' : '');
        wp.style.left = `${st.x}%`; wp.style.top = `${st.y}%`;
        wp.dataset.step = sNum;
        wp.innerHTML = icon3d(st.f);
        wp.addEventListener('pointerdown', e => { e.preventDefault(); stepG5(sNum); });
        m.appendChild(wp);
      }
    });
    document.getElementById('g5-jesus').onclick = () => stepG5(4);
  }

  function stepG5(sNum) {
    if (sNum !== g5Step + 1) return;
    Audio.ensureCtx();
    g5Step = sNum;
    const st = g5Stops[sNum];
    const lamb = document.getElementById('g5-lamb');
    lamb.style.left = `${st.x}%`; lamb.style.top = `${st.y}%`;

    const m = document.getElementById('g5-meadow');
    const cur = m.querySelector(`.g5-waypoint[data-step="${sNum}"]`);
    if (cur) { cur.classList.remove('active-next'); cur.classList.add('eaten'); }
    m.querySelector(`.g5-waypoint[data-step="${sNum + 1}"]`)?.classList.add('active-next');

    const r = m.getBoundingClientRect();
    const px = r.left + r.width * (st.x / 100), py = r.top + r.height * (st.y / 100);
    if (sNum < 4) {
      Audio.sfx.bubble(sNum + 2);
      burstSprites(px, py, 16, ['tulip', 'sparkles']);
    } else {
      Audio.sfx.sheep();
      burstSprites(px, py, 50, ['sparkheart', 'glowstar']);
      setTimeout(() => celebrate({
        icons: ['sheep', 'sparkheart', 'crown'],
        zh: '咩～小羊回到好牧人耶稣怀抱啦！',
        en: 'Baa! The little lamb is safe in Jesus’ loving arms!',
        desc: '耶稣认识祂的每一只小羊，永远保护我们！',
        againLabel: '换下一位带小羊回家',
        onAgain: initG5,
        backTo: 'screen-games'
      }), 600);
    }
  }

  const g5M = document.getElementById('g5-meadow');
  g5M.addEventListener('pointerdown', e => { g5Slide = true; checkG5Slide(e.clientX, e.clientY); });
  g5M.addEventListener('pointermove', e => { if (g5Slide) checkG5Slide(e.clientX, e.clientY); });
  g5M.addEventListener('pointerup', () => { g5Slide = false; });
  function checkG5Slide(cx, cy) {
    const next = g5Step + 1;
    if (next > 4) return;
    const st = g5Stops[next], r = g5M.getBoundingClientRect();
    if (Math.hypot(cx - (r.left + r.width * st.x / 100), cy - (r.top + r.height * st.y / 100)) < Math.max(82, r.width * 0.09)) {
      stepG5(next);
    }
  }
  document.getElementById('g5-reset').addEventListener('click', initG5);

  // ==========================================================================
  // GAME 6 (NEW): NOAH'S ARK ANIMALS TWO-BY-TWO!
  // ==========================================================================
  const arkAnimalPool = ['giraffe', 'elephant', 'lion', 'sheep', 'rabbit', 'turtle', 'dove'];
  function initG6() {
    const chosen = [...arkAnimalPool].sort(() => Math.random() - 0.5).slice(0, 4);
    const dock = document.getElementById('g6-animals');
    const boardedEl = document.getElementById('g6-boarded');
    const arkZone = document.getElementById('g6-ark-zone');
    dock.innerHTML = '';
    let count = 0;
    boardedEl.innerHTML = `0 / 4 对动物已上船`;

    chosen.forEach((anim, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'animal-pair-btn';
      btn.innerHTML = `${icon3d(anim)} ${icon3d(anim)}`;

      function boardArk() {
        if (btn.classList.contains('used')) return;
        btn.classList.add('used');
        count++;
        popAnim(arkZone);
        Audio.sfx.woodSnap(count + 1);
        boardedEl.innerHTML = `${count} / 4 对动物已平安上船！`;
        const r = arkZone.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 22, ['glowstar', 'sparkles']);

        if (count >= 4) {
          setTimeout(() => celebrate({
            icons: ['rainbow', 'giraffe', 'dove'],
            zh: '太棒啦！所有小动物都平安登上挪亚方舟！',
            en: 'Hooray! All the animals are safe aboard Noah’s Ark!',
            desc: '天父在天空挂起彩虹，应许永远看顾我们！（创世记 9:13）',
            againLabel: '换下一位送动物上船',
            onAgain: initG6,
            backTo: 'screen-games'
          }), 520);
        }
      }

      bindDragOrTap(btn, {
        snapRadius: 210,
        getTargets: () => [{ el: arkZone }],
        onMatch: boardArk,
        onTapFallback: boardArk
      });
      dock.appendChild(btn);
    });
  }
  document.getElementById('g6-reset').addEventListener('click', initG6);

  // ==========================================================================
  // GAME 7 (NEW): MAGIC TAP-TO-FILL BIBLE COLORING BOOK!
  // ==========================================================================
  const PALETTE = ['#ff595e', '#ffca3a', '#8ac926', '#38bdf8', '#a855f7', '#ff85a1', '#fb923c', '#a16207'];
  let g7PageIdx = 0;
  let g7Color = PALETTE[0];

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
        Audio.sfx.bubble(idx);
      });
      sw.appendChild(b);
    });
  }
  initG7Swatches();

  function initG7() {
    const page = COLORING_PAGES[g7PageIdx];
    const wrap = document.getElementById('g7-canvas-wrap');
    wrap.innerHTML = page.svg;
    document.getElementById('g7-zh').textContent = `魔法涂色 (${g7PageIdx + 1}/4)：《${page.zh}》——先选右边颜色球，再点画布上色！`;
    document.getElementById('g7-en').textContent = `Coloring (${g7PageIdx + 1}/4): "${page.en}" — Pick a color and tap any shape!`;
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
            icons: ['palette', 'glowstar', 'sparkheart'],
            zh: `哇！《${page.zh}》涂得太漂亮啦！`,
            en: `Beautiful! Your "${page.en}" artwork is complete!`,
            desc: '点绿色按钮可以挑战下一幅全新的圣经涂色画！',
            againLabel: '涂下一幅新图画 ➔',
            onAgain: () => { g7PageIdx = (g7PageIdx + 1) % COLORING_PAGES.length; initG7(); },
            backTo: 'screen-games'
          }), 450);
        }
      });
    });
  }

  document.getElementById('g7-next-page').addEventListener('click', () => { g7PageIdx = (g7PageIdx + 1) % COLORING_PAGES.length; initG7(); });
  document.getElementById('g7-switch-btn').addEventListener('click', () => { g7PageIdx = (g7PageIdx + 1) % COLORING_PAGES.length; initG7(); });
  document.getElementById('g7-clear-btn').addEventListener('click', initG7);

  // ==========================================================================
  // GAME 8 (NEW): 5 LOAVES & 2 FISHES BILINGUAL COUNTING BASKET!
  // ==========================================================================
  const ZH_NUMS = ['零', '一', '二', '三', '四', '五'];
  const EN_NUMS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'];

  function initG8() {
    let breadCnt = 0, fishCnt = 0;
    const tray = document.getElementById('g8-tray');
    const inside = document.getElementById('g8-inside');
    const counter = document.getElementById('g8-counter');
    const basketZone = document.getElementById('g8-basket-zone');
    tray.innerHTML = '';
    inside.innerHTML = '';
    counter.innerHTML = `${icon3d('bread')} 0 / 5 &nbsp;&nbsp; ${icon3d('fish')} 0 / 2`;

    const items = [
      'bread', 'bread', 'bread', 'bread', 'bread',
      'fish', 'fish'
    ].sort(() => Math.random() - 0.5);

    items.forEach(kind => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'food-item-btn';
      btn.innerHTML = icon3d(kind);

      function packFood() {
        if (btn.classList.contains('used')) return;
        btn.classList.add('used');
        if (kind === 'bread') {
          breadCnt++;
          speakPair(`${ZH_NUMS[breadCnt]}个面包！`, `${EN_NUMS[breadCnt]} bread!`, true);
        } else {
          fishCnt++;
          speakPair(`${ZH_NUMS[fishCnt]}条小鱼！`, `${EN_NUMS[fishCnt]} fish!`, true);
        }
        Audio.sfx.woodSnap(breadCnt + fishCnt);
        popAnim(basketZone);
        const span = document.createElement('span');
        span.innerHTML = icon3d(kind);
        inside.appendChild(span);
        counter.innerHTML = `${icon3d('bread')} ${breadCnt} / 5 &nbsp;&nbsp; ${icon3d('fish')} ${fishCnt} / 2`;

        const r = basketZone.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 16, ['sparkles', 'glowstar']);

        if (breadCnt >= 5 && fishCnt >= 2) {
          setTimeout(() => celebrate({
            icons: ['bread', 'fish', 'sparkheart'],
            zh: '5 个饼、2 条鱼装满啦！耶稣祝福让五千人都吃饱！（约翰福音 6:9-11）',
            en: '5 loaves and 2 fishes! Jesus blessed the boy’s lunch and fed 5,000 people!',
            desc: '天父喜悦我们有一颗乐意分享的爱心！',
            againLabel: '换下一位小朋友数一数',
            onAgain: initG8,
            backTo: 'screen-games'
          }), 650);
        }
      }

      bindDragOrTap(btn, {
        snapRadius: 210,
        getTargets: () => [{ el: basketZone }],
        onMatch: packFood,
        onTapFallback: packFood
      });
      tray.appendChild(btn);
    });
  }
  document.getElementById('g8-reset').addEventListener('click', initG8);

  // ==========================================================================
  // JUKEBOX, SOUND & TEACHER SHORTCUTS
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
    e.currentTarget.textContent = autoRead ? '自动朗读：开' : '自动朗读：关';
  });

  document.getElementById('t-reset-stars').addEventListener('click', () => { stars = [false, false, false]; syncStars(); });

  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'h') goScreen('screen-home');
    else if (k === '1') openDayStory(1, 0);
    else if (k === '2') openDayStory(2, 0);
    else if (k === '3') openDayStory(3, 0);
    else if (k === 'g') goScreen('screen-games');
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
