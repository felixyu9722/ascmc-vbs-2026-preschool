/* ==========================================================================
   VBS 2026 Master Engine — Real Offline Mandarin Voice MP3 Edition
   - 77 Bundled Mandarin Female Voice MP3s (`voices/*.mp3`) — 100% Reliable!
   - Giant Rainbow Background + Unconditional Slow Sky Roaming
   - Enlarged Flashing Spotlight Clipart + On-Picture Story Explanation Signs
   - Randomized Sheep-to-Jesus Faith Path (Bible, Prayer, Offering, Worship)
   ========================================================================== */

(() => {
  'use strict';

  const { icon3d, SVG, COLORING_PAGES, jigsawPiecePath } = window.VBSSprites;
  const AudioFX = window.VBSAudio;

  let currentScreen = 'screen-home';
  let langMode = 'zh';
  let autoRead = true; // Speaks warm Chinese narration automatically on user tap!
  let stars = JSON.parse(localStorage.getItem('vbs2026_stars') || '[false,false,false]');

  document.addEventListener('contextmenu', e => e.preventDefault());

  document.getElementById('home-cross-slot').innerHTML = SVG.goldenCross;
  document.getElementById('spot-cross-ico').innerHTML = SVG.goldenCross;
  document.getElementById('g5-jesus').innerHTML = SVG.jesus;
  document.getElementById('g5-lamb').innerHTML = SVG.fluffyLamb;
  document.getElementById('g6-ark-svg').innerHTML = SVG.noahsArk;

  // ==========================================================================
  // 100% RELIABLE OFFLINE HUMAN MANDARIN VOICE MP3 PLAYER (`voices/*.mp3`)
  // ==========================================================================
  let currentVoiceAudio = null;

  function stopVoice() {
    if (currentVoiceAudio) {
      currentVoiceAudio.pause();
      currentVoiceAudio.currentTime = 0;
      currentVoiceAudio = null;
    }
    document.querySelectorAll('.speak-btn').forEach(b => b.classList.remove('speaking-now'));
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function playVoiceClip(clipId, enFallback = '', force = true) {
    if (!force && !autoRead) return;
    if (!AudioFX.getSfx()) return;
    stopVoice();

    // If user explicitly switched top bar to English ('en'), speak English via Web Speech
    if (langMode === 'en' && enFallback && 'speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance(enFallback);
        u.lang = 'en-US';
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
      } catch (_) {}
      return;
    }

    // Play bundled real human Mandarin female voice MP3!
    if (!clipId) return;
    const player = new window.Audio(`voices/${clipId}.mp3`);
    currentVoiceAudio = player;
    document.querySelectorAll('.speak-btn').forEach(b => b.classList.add('speaking-now'));

    player.onended = () => {
      document.querySelectorAll('.speak-btn').forEach(b => b.classList.remove('speaking-now'));
      if (currentVoiceAudio === player) currentVoiceAudio = null;
    };
    player.onerror = () => {
      document.querySelectorAll('.speak-btn').forEach(b => b.classList.remove('speaking-now'));
    };
    player.play().catch(() => {
      document.querySelectorAll('.speak-btn').forEach(b => b.classList.remove('speaking-now'));
    });
  }

  // ==========================================================================
  // UNCONDITIONAL ULTRA-SLOW SKY WALKING + FLOATING CHURCH HEADER PLAQUE
  // ==========================================================================
  const skyDrifters = [
    { el: document.getElementById('drift-cloud1'),    pct: 72, spd: 0.0045 },
    { el: document.getElementById('drift-cloud2'),    pct: 12, spd: 0.0032 },
    { el: document.getElementById('drift-dove'),      pct: 25, spd: 0.0055 },
    { el: document.getElementById('drift-butterfly'), pct: 80, spd: -0.0048 }
  ];

  const homePlaqueTrack  = document.getElementById('home-plaque-track');
  const homePlaque       = document.getElementById('home-plaque');
  const gamesPlaqueTrack = document.getElementById('games-plaque-track');
  const gamesPlaque      = document.getElementById('games-plaque');
  let plaquePhase = 0;

  function floatPlaque(track, plaque) {
    if (!track || !plaque) return;
    const avail = Math.max(0, (track.clientWidth - plaque.offsetWidth) / 2 - 10);
    const maxShift = Math.min(210, avail);
    plaque.style.transform = `translateX(${(Math.sin(plaquePhase) * maxShift).toFixed(2)}px)`;
  }

  function animateSky() {
    plaquePhase += 0.012;
    if (currentScreen === 'screen-home') {
      for (const d of skyDrifters) {
        d.pct += d.spd;
        if (d.pct > 96) d.pct = -4;
        if (d.pct < -5) d.pct = 95;
        d.el.style.left = `${d.pct.toFixed(3)}%`;
      }
      floatPlaque(homePlaqueTrack, homePlaque);
    } else if (currentScreen === 'screen-games') {
      floatPlaque(gamesPlaqueTrack, gamesPlaque);
    }
    requestAnimationFrame(animateSky);
  }
  requestAnimationFrame(animateSky);

  // ==========================================================================
  // 4-YEAR-OLD TAP-FOLLOW-PLACE CARRY SYSTEM
  // ==========================================================================
  const floater = document.getElementById('carry-floater');
  let activeCarry = null;

  function clearCarry() {
    document.body.style.touchAction = '';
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
    document.body.style.touchAction = 'none';
    AudioFX.ensureCtx();
    AudioFX.sfx.pickup();
    sourceEl?.classList.add('picked');

    floater.innerHTML = html;
    floater.style.width = `${width}px`;
    floater.style.height = `${height}px`;
    floater.style.left = `${clientX}px`;
    floater.style.top = `${clientY}px`;
    floater.classList.remove('flying');
    floater.style.display = 'block';

    targets.forEach(t => t.el.classList.add(t.glowClass || 'carry-target-glow'));
    activeCarry = { sourceEl, targets, onPlace, startX: clientX, startY: clientY, startTime: performance.now() };
  }

  function flyToTarget(targetObj) {
    if (!activeCarry) return;
    const { onPlace } = activeCarry;
    const r = targetObj.el.getBoundingClientRect();
    floater.classList.add('flying');
    floater.style.left = `${r.left + r.width / 2}px`;
    floater.style.top = `${r.top + r.height / 2}px`;
    floater.style.transform = 'translate(-50%, -50%) scale(0.95)';

    const saved = activeCarry;
    activeCarry = null;
    document.body.style.touchAction = '';
    saved.sourceEl?.classList.remove('picked');
    saved.targets.forEach(t => t.el.classList.remove('carry-target-glow', 'highlight-slot'));

    setTimeout(() => {
      floater.style.display = 'none';
      floater.classList.remove('flying');
      floater.style.transform = 'translate(-50%, -50%) scale(1.12)';
      onPlace(targetObj);
    }, 240);
  }

  window.addEventListener('pointermove', e => {
    if (!activeCarry) return;
    floater.style.left = `${e.clientX}px`;
    floater.style.top = `${e.clientY}px`;
  });

  window.addEventListener('pointerdown', e => {
    if (!activeCarry || performance.now() - activeCarry.startTime < 80) return;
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
    if (Math.hypot(e.clientX - activeCarry.startX, e.clientY - activeCarry.startY) > 45) {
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
  // 3D SPRITE PARTICLE FX + MULTI-COLOR TWINKLING HEARTS ON BLANK TAP!
  // ==========================================================================
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [], fxAnim = null;

  const spriteNames = ['sparkheart', 'glowstar', 'sparkles', 'tulip', 'blossom', 'sunflower', 'music', 'dove'];
  const spriteCache = {};
  spriteNames.forEach(n => { const img = new Image(); img.src = `icons/${n}.png`; spriteCache[n] = img; });

  const HEART_COLORS = [
    '#ff4d79', // 玫粉红 Rose Pink
    '#ff85a1', // 樱花粉 Sakura Pink
    '#ffc300', // 向日葵金 Sunny Gold
    '#2ec4b6', // 薄荷青 Mint Teal
    '#4dabf7', // 天空蓝 Sky Blue
    '#b197fc', // 薰衣草紫 Lavender Purple
    '#ff922b', // 蜜柑橙 Tangerine Orange
    '#51cf66'  // 嫩草绿 Meadow Green
  ];

  function resizeFx() { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
  window.addEventListener('resize', resizeFx);
  resizeFx();

  function drawCuteHeart(ctx, size, color) {
    const s = size * 0.5;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.78);
    ctx.bezierCurveTo(-s * 1.25, s * 0.05, -s * 1.15, -s * 0.95, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 1.15, -s * 0.95, s * 1.25, s * 0.05, 0, s * 0.78);
    ctx.closePath();
    ctx.fill();

    // Cute white glossy candy highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.36, -s * 0.32, s * 0.2, s * 0.12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFourPointStar(ctx, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const aMid = a + Math.PI / 4;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(aMid) * r * 0.28, Math.sin(aMid) * r * 0.28);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnHeartTwinkle(x, y) {
    // 1. Soft glowing touch ripple ring
    particles.push({
      kind: 'ring', x, y, r: 6, maxR: 46, color: '#ff85a1', life: 1
    });

    // 2. 8 differently colored twinkling little hearts!
    const shuffled = [...HEART_COLORS].sort(() => Math.random() - 0.5);
    const count = 8;
    for (let i = 0; i < count; i++) {
      const baseAng = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 4 + Math.random() * 14;
      const spd = 0.75 + Math.random() * 1.45;
      particles.push({
        kind: 'heart',
        x: x + Math.cos(baseAng) * dist,
        y: y + Math.sin(baseAng) * dist,
        vx: Math.cos(baseAng) * spd,
        vy: Math.sin(baseAng) * spd * 0.65 - (1.05 + Math.random() * 1.25),
        swayAmp: 0.35 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpd: 0.28 + Math.random() * 0.2,
        size: 16 + Math.random() * 14,
        color: shuffled[i % shuffled.length],
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 0.03,
        age: 0,
        life: 1
      });
    }

    // 3. 5 tiny twinkling golden/white star glints
    for (let j = 0; j < 5; j++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 10 + Math.random() * 28;
      particles.push({
        kind: 'glint',
        x: x + Math.cos(ang) * r,
        y: y + Math.sin(ang) * r,
        vy: -0.45 - Math.random() * 0.6,
        size: 6 + Math.random() * 6,
        color: j % 2 === 0 ? '#fff3a1' : '#ffffff',
        twinklePhase: Math.random() * Math.PI * 2,
        life: 1
      });
    }

    if (!fxAnim) stepFx();
  }

  // Trigger twinkling multi-color hearts whenever user taps any blank/empty area!
  window.addEventListener('pointerdown', e => {
    if (activeCarry) return;
    const hitInteractive = e.target.closest(
      'button, a, input, select, textarea, [role="button"], .colorable, .slot-hit, .g5-jesus-goal, .storyteller-copy, .bible-verse-card, .basket-zone, .ark-drop-zone, .story-actor, .gospel-spot'
    );
    if (hitInteractive) return;
    AudioFX.ensureCtx();
    AudioFX.sfx.heartTwinkle();
    spawnHeartTwinkle(e.clientX, e.clientY);
  });

  function burstSprites(x = window.innerWidth / 2, y = window.innerHeight * 0.38, count = 22, names = ['sparkheart', 'glowstar', 'sparkles']) {
    const colors = ['#ff5c77', '#ffb800', '#38b849', '#29a8f5', '#ffe066'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 2.4 + Math.random() * 7;
      const useImg = i % 2 === 0 && names && names.length;
      const sName = useImg ? names[Math.floor(Math.random() * names.length)] : null;
      particles.push({
        kind: 'sprite',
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
    particles = particles.filter(p => p.life > 0.02);
    for (const p of particles) {
      if (p.kind === 'ring') {
        p.r += (p.maxR - p.r) * 0.16;
        p.life -= 0.045;
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, p.life * 0.65);
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 3;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
      } else if (p.kind === 'heart') {
        p.age += 0.018;
        p.life = 1 - p.age;
        p.twinklePhase += p.twinkleSpd;
        p.swayPhase += 0.09;
        p.x += p.vx * 0.92 + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.vx *= 0.96;
        p.rot += p.vrot;

        const popIn = Math.min(1, p.age / 0.14);
        const shimmer = 0.68 + 0.38 * Math.sin(p.twinklePhase);
        const fadeOut = Math.max(0, Math.min(1, p.life * 1.45));
        const scale = popIn * (0.82 + 0.24 * Math.sin(p.twinklePhase));

        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, Math.min(1, fadeOut * shimmer));
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.scale(scale, scale);
        drawCuteHeart(fxCtx, p.size, p.color);
        fxCtx.restore();
      } else if (p.kind === 'glint') {
        p.y += p.vy;
        p.twinklePhase += 0.36;
        p.life -= 0.024;
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(p.twinklePhase));
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, p.life * pulse);
        fxCtx.translate(p.x, p.y);
        drawFourPointStar(fxCtx, p.size * pulse, p.color);
        fxCtx.restore();
      } else {
        p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.rot += p.vrot; p.life -= 0.017;
        fxCtx.save(); fxCtx.globalAlpha = Math.max(0, p.life); fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot);
        if (p.img && p.img.complete && p.img.naturalWidth > 0) fxCtx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
        else { fxCtx.fillStyle = p.color; fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62); }
        fxCtx.restore();
      }
    }
    if (particles.length) fxAnim = requestAnimationFrame(stepFx);
    else { fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); fxAnim = null; }
  }

  function popAnim(el) {
    if (!el) return;
    el.classList.remove('tap-pop'); void el.offsetWidth; el.classList.add('tap-pop');
  }

  // ==========================================================================
  // LANGUAGE UI & BIBLE TREASURE BOX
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

    document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.dataset.i18n; if (UI_STRINGS[k]) el.textContent = UI_STRINGS[k][langMode]; });
    document.querySelectorAll('[data-gtitle]').forEach(el => { const k = el.dataset.gtitle; if (UI_STRINGS.gTitles[k]) el.textContent = UI_STRINGS.gTitles[k][langMode]; });
    document.querySelectorAll('.st-main-zh').forEach(el => { el.style.display = (langMode === 'en') ? 'none' : 'block'; });
    document.querySelectorAll('.st-main-en').forEach(el => { el.style.display = (langMode === 'zh') ? 'none' : 'block'; });
    if (currentScreen === 'screen-story') refreshStoryNarrator();
  }

  document.querySelectorAll('.lang-opt').forEach(btn => {
    btn.addEventListener('click', () => { langMode = btn.dataset.lang; AudioFX.sfx.bubble(3); applyLangUI(); });
  });

  // Preschool Bible Treasure Box (With Bundled Real Female Mandarin MP3s!)
  const BIBLE_TREASURES = [
    { clip: 'v_gen1_1',  icon: 'sun',        ref: '创世记 1章1节',    zh: '起初，上帝创造天地。', en: 'In the beginning, God created the heavens and the earth.' },
    { clip: 'v_1jn4_19', icon: 'sparkheart', ref: '约翰一书 4章19节',  zh: '我们爱，因为上帝先爱我们。', en: 'We love because God first loved us.' },
    { clip: 'v_jhn14_6', icon: 'rainbow',    ref: '约翰福音 14章6节',  zh: '耶稣说：“我就是道路、真理、生命。”', en: 'Jesus said, "I am the way, the truth, and the life."' },
    { clip: 'v_ps23_1',  icon: 'sheep',      ref: '诗篇 23篇1节',     zh: '耶和华是我的牧者，我必不至缺乏。', en: 'The Lord is my shepherd; I have everything I need.' },
    { clip: 'v_mrk10_14',icon: 'crown',      ref: '马可福音 10章14节', zh: '耶稣说：“让小孩子到我这里来，不要禁止他们。”', en: 'Jesus said, "Let the little children come to Me."' },
    { clip: 'v_jer31_3', icon: 'glowstar',   ref: '耶利米书 31章3节',  zh: '上帝说：“我以永远的爱爱你！”', en: 'God says, "I have loved you with an everlasting love!"' }
  ];

  function buildBibleTreasureBox() {
    const list = document.getElementById('bible-box-list');
    list.innerHTML = '';
    BIBLE_TREASURES.forEach(v => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'bible-verse-card';
      card.style.margin = '0'; card.style.textAlign = 'left';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:4px;">
          <span style="font-size:1.7rem;">${icon3d(v.icon)}</span>
          <span class="bv-ref">📖 《${v.ref}》</span>
        </div>
        <p class="bv-zh" style="font-size:clamp(1rem,2.1vmin,1.35rem);">${v.zh}</p>`;
      card.addEventListener('click', () => {
        AudioFX.sfx.sparkle();
        playVoiceClip(v.clip, v.en, true);
      });
      list.appendChild(card);
    });
  }
  buildBibleTreasureBox();
  document.getElementById('openBibleBoxBtn').addEventListener('click', () => openModal('bible-box-modal'));
  document.getElementById('closeBibleBoxBtn').addEventListener('click', () => closeModal('bible-box-modal'));

  // Home Gospel Touch Spots (Every spot has its own real human voice MP3!)
  const GOSPEL_SPOTS = {
    jesus:     { clip: 'h_jesus',     zh: '《马可福音 10章14节》耶稣说：“让小孩子到我这里来！” 耶稣好爱好爱你！', en: 'Mark 10:14 — Jesus said, "Let the little children come to Me!"' },
    cross:     { clip: 'h_cross',     zh: '《约翰福音 3章16节》天父爱我们，差派主耶稣在十字架上拯救我们！', en: 'John 3:16 — God loved us so much that He sent Jesus to save us!' },
    bible:     { clip: 'h_bible',     zh: '《诗篇 119篇105节》上帝的话是我脚前的灯，是我路上的光！', en: 'Psalm 119:105 — God’s Word is a lamp to my feet and a light to my path!' },
    kids:      { clip: 'h_kids',      zh: '《约翰一书 3章1节》天父赐给我们何等大的慈爱，使我们成为上帝的儿女！', en: '1 John 3:1 — See how much the Father loves us, calling us His children!' },
    sun:       { clip: 'h_sun',       zh: '《创世记 1章3节》上帝说：“要有光”，就有了温暖明亮的光！', en: 'Genesis 1:3 — God said, "Let there be light," and there was light!' },
    rainbow:   { clip: 'h_rainbow',   zh: '《创世记 9章13节》上帝把彩虹放在云彩中，答应永远保护看顾我们！', en: 'Genesis 9:13 — God put the rainbow in the sky as a sign of His promise!' },
    dove:      { clip: 'h_dove',      zh: '《约翰福音 14章27节》耶稣把真平安赐给我们，我们心里不害怕！', en: 'John 14:27 — Jesus gives us His peace so our hearts are never afraid!' },
    cloud:     { clip: 'h_cloud',     zh: '《诗篇 121篇8节》你出你入，上帝要保护你，从今时直到永远！', en: 'Psalm 121:8 — The Lord watches over you wherever you go, forevermore!' },
    butterfly: { clip: 'h_butterfly', zh: '《哥林多后书 5章17节》在耶稣里面，我们都是快乐的新生命！', en: '2 Corinthians 5:17 — In Jesus, we are a joyful new creation!' }
  };

  let curHomeMsg = { clip: 'h_welcome', zh: '欢迎来到亚罗士打卫理公会主日学！点一点画里的耶稣、圣经和十字架！', en: 'Welcome to Sunday School! Tap Jesus, the Bible, or the Cross!' };

  function triggerHomeGospel(key, cx, cy) {
    const m = GOSPEL_SPOTS[key];
    if (!m) return;
    curHomeMsg = m;
    document.getElementById('gospelToastText').textContent = (langMode === 'en') ? m.en : m.zh;
    AudioFX.ensureCtx();
    AudioFX.sfx.sparkle();
    burstSprites(cx, cy, 18, ['sparkheart', 'glowstar', 'sparkles']);
    playVoiceClip(m.clip, m.en, true);
  }

  document.querySelectorAll('[data-gospel]').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); triggerHomeGospel(b.dataset.gospel, e.clientX, e.clientY); }));
  document.querySelectorAll('[data-sky]').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); triggerHomeGospel(b.dataset.sky, e.clientX, e.clientY); }));
  document.getElementById('gospelToast').addEventListener('click', () => playVoiceClip(curHomeMsg.clip, curHomeMsg.en, true));

  // ==========================================================================
  // STARS, NAVIGATION & SCRIPTURE MODAL
  // ==========================================================================
  function syncStars() {
    stars.forEach((lit, i) => document.getElementById(`star-${i}`)?.classList.toggle('lit', !!lit));
    localStorage.setItem('vbs2026_stars', JSON.stringify(stars));
  }
  function awardStar(idx) { stars[idx] = true; syncStars(); }
  document.querySelectorAll('.star-slot').forEach(btn => {
    btn.addEventListener('pointerdown', () => { const i = Number(btn.dataset.star); stars[i] = !stars[i]; syncStars(); AudioFX.sfx.woodSnap(i + 2); });
  });
  syncStars();

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  let celAgainFn = null, celBackId = 'screen-home', activeVerse = { clip: '', en: '' };

  function celebrate({ icons = ['party', 'rainbow', 'sparkheart'], praiseZh, verseClip, verseRef, verseZh, verseEn = '', againLabel = '下一位小朋友', onAgain, backTo = 'screen-home' }) {
    clearCarry();
    document.getElementById('cel-icons').innerHTML = icons.map(n => icon3d(n)).join('');
    document.getElementById('cel-headline').textContent = praiseZh;
    document.getElementById('cel-bv-ref').textContent = `📖 圣经金句 · 《${verseRef}》`;
    document.getElementById('cel-bv-zh').textContent = `“${verseZh}”`;
    document.getElementById('cel-bv-en').textContent = verseEn;
    document.getElementById('cel-bv-en').style.display = (langMode === 'zh' || !verseEn) ? 'none' : 'block';
    document.getElementById('cel-again-label').textContent = againLabel;

    celAgainFn = onAgain;
    celBackId = backTo;
    activeVerse = { clip: verseClip, en: verseEn };

    openModal('cel-modal');
    AudioFX.sfx.fanfare();
    burstSprites(window.innerWidth / 2, window.innerHeight * 0.34, 52, ['sparkheart', 'glowstar', 'tulip', 'sparkles']);
    playVoiceClip(verseClip, verseEn, false);
  }

  const readScriptureNow = () => playVoiceClip(activeVerse.clip, activeVerse.en, true);
  document.getElementById('cel-speak-btn').addEventListener('click', readScriptureNow);
  document.getElementById('cel-verse-box').addEventListener('click', readScriptureNow);
  document.getElementById('cel-again-btn').addEventListener('click', () => { closeModal('cel-modal'); if (celAgainFn) celAgainFn(); });
  document.getElementById('cel-back-btn').addEventListener('click', () => { closeModal('cel-modal'); goScreen(celBackId); });

  function goScreen(id) {
    clearCarry();
    stopVoice();
    closeModal('cel-modal');
    closeModal('teacher-modal');
    stopG1();
    if (currentScreen === 'screen-story' && id !== 'screen-story') AudioFX.stopSong();

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const next = document.getElementById(id);
    if (!next) return;
    next.classList.add('active');
    currentScreen = id;
    AudioFX.sfx.bubble(2);
    applyLangUI();

    if (id === 'screen-games') playVoiceClip('g_hub', 'Welcome to the Bible Game Hub!', false);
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

  const readHub = () => playVoiceClip('g_hub', 'Welcome to the Bible Game Hub!', true);
  document.getElementById('hub-speak-btn').addEventListener('click', readHub);
  document.getElementById('hub-copy-btn').addEventListener('click', readHub);

  document.querySelectorAll('[data-read-clip]').forEach(el => {
    el.addEventListener('click', () => {
      const clip = el.dataset.readClip;
      const g = el.dataset.readGame;
      playVoiceClip(clip, document.getElementById(`${g}-en`)?.textContent || '', true);
    });
  });

  // ==========================================================================
  // 9 MULTI-SCENE BIBLE STORIES (Big Flashing Clipart + On-Picture Callouts!)
  // ==========================================================================
  let activeDay = 1, activeSceneIdx = 0;
  let curNarrator = { clip: '', zh: '', en: '', tip: '' };

  function setNarrator(clip, zh, en, tip) {
    curNarrator = { clip, zh, en, tip };
    refreshStoryNarrator();
    playVoiceClip(clip, en, false);
  }

  function refreshStoryNarrator() {
    document.getElementById('st-zh').textContent = curNarrator.zh;
    document.getElementById('st-en').textContent = curNarrator.en;
    document.getElementById('st-tip').textContent = curNarrator.tip ? `👩‍🏫 老师引导：${curNarrator.tip}` : '';
    document.getElementById('st-zh').style.display = (langMode === 'en') ? 'none' : 'block';
    document.getElementById('st-en').style.display = (langMode === 'zh') ? 'none' : 'block';
  }

  const replayStoryVoice = () => playVoiceClip(curNarrator.clip, curNarrator.en, true);
  document.getElementById('story-speak-btn').addEventListener('click', replayStoryVoice);
  document.getElementById('story-copy-click').addEventListener('click', replayStoryVoice);

  // Helper to reveal a BIG clipart actor with flashing golden spotlight!
  function revealWithSpotlight(stageEl, actorEl) {
    stageEl.querySelectorAll('.flash-spotlight').forEach(el => el.classList.remove('flash-spotlight'));
    actorEl.style.opacity = '1';
    actorEl.classList.add('flash-spotlight');
  }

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
    AudioFX.stopSong();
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
        clearCarry(); activeSceneIdx = idx; AudioFX.stopSong(); AudioFX.sfx.bubble(idx + 2);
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
  document.getElementById('story-reset-btn').addEventListener('click', () => { AudioFX.stopSong(); loadActiveStoryScene(); });

  // --- DAY 1 SCENE 1: Enlarged Clipart + Flashing Spotlight (`Screenshot 2` Fix!) ---
  function buildD1S1(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" id="s11-stage" style="background:#0f172a;">
        <img src="stories/story_d1s1_light_sky.jpg" class="story-bg-art" id="s11-art" style="opacity:0.1;filter:brightness(0.3);" alt="" />
        <div class="story-actor" id="s11-sun" style="left:22%;top:30%;font-size:clamp(5.6rem,15.5vmin,9.2rem);opacity:0;">${icon3d('sun')}</div>
        <div class="story-actor" id="s11-moon" style="left:78%;top:28%;font-size:clamp(5.2rem,14vmin,8.4rem);opacity:0;">${icon3d('moon')}${icon3d('glowstar')}</div>
        <div class="story-actor" id="s11-birds" style="left:48%;top:42%;font-size:clamp(5rem,13.5vmin,8rem);opacity:0;">${icon3d('bird')} ${icon3d('dove')}</div>
        <button type="button" class="toy-btn toy-gold story-cta-btn" id="s11-btn">${icon3d('sun')} <span>1. 点一点：变出大太阳！</span></button>
      </div>`;

    setNarrator('s11_1',
      '最开始的时候，世界一片黑漆漆。天父上帝说：“要有光！” 快点按钮，看看天上出现了什么？',
      'At the very beginning, everything was dark. God said, "Let there be light!" Tap to see the bright sun!',
      '让小朋友双手捂住眼睛假装天黑，点出太阳时一起张开手欢呼：“哇，天亮啦！”'
    );

    const stg = document.getElementById('s11-stage');
    const art = document.getElementById('s11-art');
    const btn = document.getElementById('s11-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); AudioFX.ensureCtx(); step++;
      if (step === 1) {
        art.style.opacity = '0.55'; art.style.filter = 'brightness(0.88)';
        revealWithSpotlight(stg, document.getElementById('s11-sun'));
        AudioFX.sfx.sparkle(); burstSprites(window.innerWidth * 0.25, window.innerHeight * 0.4, 28, ['glowstar', 'sparkles']);
        setNarrator('s11_2',
          '白天有暖洋洋的大太阳！到了晚上，天父又挂上弯弯的月亮和亮晶晶的小星星陪我们睡觉！',
          'God made the warm sun for daytime, and the moon and twinkling stars for bedtime!',
          '看左边闪烁的大太阳！接着再请下一位小朋友挂上右边的月亮和星星！'
        );
        btn.innerHTML = `${icon3d('moon')} <span>2. 点一点：挂上月亮和星星！</span>`;
      } else if (step === 2) {
        art.style.opacity = '1'; art.style.filter = 'brightness(1)';
        revealWithSpotlight(stg, document.getElementById('s11-moon'));
        AudioFX.sfx.woodSnap(3); burstSprites(window.innerWidth * 0.78, window.innerHeight * 0.4, 26, ['glowstar', 'sparkles']);
        setNarrator('s11_3',
          '天父还造了蓝蓝的天空和清清的水，又造了快乐唱歌的小鸟在天上飞！',
          'God also made the blue sky, sparkling water, and happy little birds singing in the air!',
          '看右边闪烁的月亮星星！再请一位小朋友叫出唱歌的小鸟！'
        );
        btn.innerHTML = `${icon3d('bird')} <span>3. 点一点：让小鸟飞出来！</span>`;
      } else if (step === 3) {
        revealWithSpotlight(stg, document.getElementById('s11-birds'));
        AudioFX.sfx.bird(); burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.45, 38, ['sparkles', 'glowstar']);
        btn.innerHTML = `${icon3d('giraffe')} <span>下一幕：美丽花园与动物 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 1 SCENE 2: Big Flashing Garden & Animals ---
  function buildD1S2(box) {
    let step = 0;
    box.innerHTML = `
      <div class="story-canvas" id="s12-stage" style="background:#86efac;">
        <img src="proposal_images/01_day1_creation.jpg" class="story-bg-art" id="s12-art" style="opacity:0.38;" alt="" />
        <div class="story-actor" id="s12-flowers" style="left:22%;top:60%;font-size:clamp(4.8rem,13vmin,7.8rem);opacity:0;">${icon3d('tree')} ${icon3d('tulip')} ${icon3d('sunflower')}</div>
        <div class="story-actor" id="s12-animals" style="left:76%;top:56%;font-size:clamp(5rem,13.5vmin,8rem);opacity:0;">${icon3d('giraffe')} ${icon3d('elephant')} ${icon3d('sheep')}</div>
        <button type="button" class="toy-btn toy-green story-cta-btn" id="s12-btn">${icon3d('tulip')} <span>1. 种出大树和香香的花！</span></button>
      </div>`;

    setNarrator('s12_1',
      '天父在地上铺满绿油油的草地，还长出甜甜的果树和五颜六色的小花！',
      'God covered the land with green grass, sweet fruit trees, and pretty flowers!',
      '请小朋友上台点出大树和花朵！'
    );

    const stg = document.getElementById('s12-stage');
    const art = document.getElementById('s12-art');
    const btn = document.getElementById('s12-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); step++;
      if (step === 1) {
        art.style.opacity = '0.7';
        revealWithSpotlight(stg, document.getElementById('s12-flowers'));
        AudioFX.sfx.sparkle(); burstSprites(window.innerWidth * 0.24, window.innerHeight * 0.62, 26, ['tulip', 'sunflower', 'blossom']);
        setNarrator('s12_2',
          '接着，天父造了长脖子的长颈鹿、大耳朵的大象，还有蹦蹦跳跳的小白羊！',
          'Next, God made tall giraffes, big elephants, and bouncy fluffy white lambs!',
          '问问小朋友最喜欢天父造的哪一只小动物？'
        );
        btn.innerHTML = `${icon3d('sheep')} <span>2. 叫小动物们出来玩！</span>`;
      } else if (step === 2) {
        art.style.opacity = '1';
        revealWithSpotlight(stg, document.getElementById('s12-animals'));
        AudioFX.sfx.sheep(); burstSprites(window.innerWidth * 0.72, window.innerHeight * 0.6, 36, ['sparkheart', 'glowstar']);
        setNarrator('s12_3',
          '最后，天父造了人类，就像你和我！天父看着我们，开心地说：“真好！我好爱你们！”',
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

  // --- DAY 1 SCENE 3: Canyon Gap + ON-PICTURE EXPLANATION CALLOUTS (`Screenshot 3` Fix!) ---
  function buildD1S3(box) {
    let revealed = false;
    box.innerHTML = `
      <div class="story-canvas" id="s13-stage" style="background:#cbd5e1;">
        <img src="stories/story_d1s3_eden_gap.jpg" class="story-bg-art" id="s13-art" style="opacity:0.42;filter:blur(3px);" alt="" />
        <div id="s13-labels" style="display:none;">
          <div class="pic-callout" style="left:24%;top:22%;">${icon3d('apple')} <span>人不听上帝的话（犯了罪）</span></div>
          <div class="pic-callout danger-gap" style="left:51%;top:58%;">⚡ 罪像大峡谷，把我们和上帝隔开了！</div>
          <div class="pic-callout" style="left:80%;top:18%;">${icon3d('crown')} <span>圣洁慈爱的天父上帝</span></div>
        </div>
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s13-btn">${icon3d('apple')} <span>点一下看看：人不听上帝的话会怎样？</span></button>
      </div>`;

    setNarrator('s13_1',
      '花园里有一棵果树，天父说：“不可以吃哦！” 可是人没有听天父的话，偷偷吃了果子。不听天父的话，就叫做“罪”。',
      'God said not to eat from one tree, but people disobeyed God. Not listening to God is called "sin."',
      '带小朋友摇摇小手指说：“不听天父的话真糟糕！” 然后点按钮看画面的变化。'
    );

    const art = document.getElementById('s13-art');
    const btn = document.getElementById('s13-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!revealed) {
        revealed = true;
        art.style.opacity = '1'; art.style.filter = 'none';
        document.getElementById('s13-labels').style.display = 'block';
        AudioFX.sfx.boing();
        awardStar(0);
        setNarrator('s13_2',
          '看图画！不听话的罪，就像中间那条又深又宽的大峡谷，把小朋友和天父金色的光分开了！谁能救我们呢？',
          'Look at the picture! Sin made a huge canyon gap separating us from God’s golden light! Who can help us cross?',
          '指着图画中间醒目的标语告诉小朋友：“我们靠自己跳不过去，明天救主耶稣要来帮我们搭桥啦！”'
        );
        btn.innerHTML = `${icon3d('glowstar')} <span>完成第一天 · 读圣经金句 ⭐</span>`;
        btn.className = 'toy-btn toy-gold story-cta-btn';
      } else {
        celebrate({
          icons: ['sun', 'bible', 'sparkheart'],
          praiseZh: '太棒啦！第一天故事完成，点亮第 1 颗金星！',
          verseClip: 'v_gen1_1',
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

  // --- DAY 2 SCENE 1: Baby Jesus Born in Manger ---
  function buildD2S1(box) {
    let lit = false;
    box.innerHTML = `
      <div class="story-canvas" id="s21-stage" style="background:#0f172a;">
        <img src="puzzles/puzzle_02_nativity.jpg" class="story-bg-art" id="s21-art" style="opacity:0.32;filter:brightness(0.5);" alt="" />
        <div class="story-actor flash-spotlight" id="s21-star" style="left:50%;top:17%;font-size:clamp(5.2rem,14vmin,8.4rem);">${icon3d('glowstar')}</div>
        <div id="s21-label" class="pic-callout" style="left:50%;top:80%;display:none;">${icon3d('sparkheart')} <span>救主小耶稣降生在伯利恒马槽里！</span></div>
        <button type="button" class="toy-btn toy-gold story-cta-btn" id="s21-btn">${icon3d('glowstar')} <span>点亮大金星，看看马槽里有谁！</span></button>
      </div>`;

    setNarrator('s21_1',
      '天父好爱好爱我们，没有丢下我们不管！在一个安静的晚上，天父派小耶稣来到世界，出生在软软的干草马槽里！',
      'God loves us so much! On a quiet night, God sent Baby Jesus into the world, sleeping in a cozy hay manger!',
      '请一位小朋友上台点亮天上闪烁的伯利恒大金星！'
    );

    const art = document.getElementById('s21-art');
    const btn = document.getElementById('s21-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!lit) {
        lit = true;
        art.style.opacity = '1'; art.style.filter = 'brightness(1)';
        document.getElementById('s21-label').style.display = 'inline-flex';
        AudioFX.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.3, 45, ['glowstar', 'sparkheart', 'sparkles']);
        setNarrator('s21_2',
          '哇！大星星照亮了小耶稣！马利亚、约瑟，还有小羊和小毛驴都笑眯眯地看着救主小耶稣！',
          'Wow! The big star shines on Baby Jesus! Mary, Joseph, the little lamb, and the donkey are all so happy!',
          '带小朋友双手抱在胸前轻轻摇一摇，欢迎救主小耶稣来到世界！'
        );
        btn.innerHTML = `${icon3d('sailboat')} <span>下一幕：耶稣平静大风浪 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 2 SCENE 2: Jesus Calms the Storm ---
  function buildD2S2(box) {
    let calm = false;
    box.innerHTML = `
      <div class="story-canvas" id="s22-stage" style="background:#334155;">
        <img src="stories/story_d2s2_calm_storm.jpg" class="story-bg-art" id="s22-art" style="opacity:0.42;filter:grayscale(0.6) brightness(0.65);" alt="" />
        <div class="story-actor flash-spotlight" id="s22-rain" style="left:28%;top:24%;font-size:clamp(5.2rem,14vmin,8.4rem);">${icon3d('raincloud')} ${icon3d('raincloud')}</div>
        <div id="s22-label" class="pic-callout" style="left:62%;top:20%;display:none;">${icon3d('rainbow')} <span>耶稣说：“安静吧！” 风浪立刻停了！</span></div>
        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s22-btn">${icon3d('sparkheart')} <span>好害怕！快点请耶稣平静大风浪！</span></button>
      </div>`;

    setNarrator('s22_1',
      '小耶稣长大了！有一天大家坐船在海上，突然刮大风下大雨，小船晃来晃去，大家吓得大叫：“耶稣救命呀！”',
      'Jesus grew up! One day a big storm shook the boat on the sea! Everyone cried, "Jesus, help us!"',
      '带小朋友左右晃身体假装大风浪，再请一位小朋友上台点按钮请耶稣帮忙！'
    );

    const art = document.getElementById('s22-art');
    const btn = document.getElementById('s22-btn');
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!calm) {
        calm = true;
        art.style.opacity = '1'; art.style.filter = 'none';
        document.getElementById('s22-rain').style.display = 'none';
        document.getElementById('s22-label').style.display = 'inline-flex';
        AudioFX.sfx.fanfare();
        burstSprites(window.innerWidth * 0.55, window.innerHeight * 0.4, 48, ['glowstar', 'sparkles', 'sparkheart']);
        setNarrator('s22_2',
          '耶稣站起来举起手说：“安静吧！” 大风大浪马上听耶稣的话停下来，天上还出现了美丽的彩虹！耶稣保护我们，什么都不用怕！',
          'Look! Jesus raised His hand and said, "Peace, be still!" Right away the storm stopped and a rainbow appeared!',
          '全班一起伸出小手模仿耶稣说：“安静吧！”'
        );
        btn.innerHTML = `${icon3d('rainbow')} <span>下一幕：搭起十字架大桥 ➔</span>`;
        btn.className = 'toy-btn toy-green story-cta-btn';
      } else {
        activeSceneIdx = 2; renderStoryTabs(); loadActiveStoryScene();
      }
    });
  }

  // --- DAY 2 SCENE 3: Cross Bridge ---
  function buildD2S3(box) {
    let placedH = false, placedV = false, steps = 0;
    box.innerHTML = `
      <div class="story-canvas" style="background:linear-gradient(180deg,#6bcbff 0%,#c7eeff 56%,#fff5d6 100%);">
        <img src="proposal_images/02_day2_cross_bridge.jpg" class="story-bg-art" id="s23-art" style="opacity:0.24;" alt="" />
        <div style="position:absolute;bottom:0;left:30%;right:30%;height:36%;background:linear-gradient(180deg,#526e94,#273852);"></div>
        <div style="position:absolute;bottom:0;left:0;width:30%;height:46%;background:linear-gradient(180deg,#64d656,#2f9937);border-top:7px solid #adf5a2;border-radius:0 36px 0 0;"></div>
        <div style="position:absolute;bottom:0;right:0;width:30%;height:46%;background:linear-gradient(180deg,#64d656,#2f9937);border-top:7px solid #adf5a2;border-radius:36px 0 0 0;"></div>

        <div id="s23-label" class="pic-callout" style="left:50%;top:22%;">✝️ 耶稣的十字架 = 带我们回天父身边的唯一桥梁</div>

        <div id="s23-zone" style="position:absolute;bottom:32%;left:25%;right:25%;height:24%;border:4px dashed rgba(255,255,255,0.92);border-radius:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:15;">
          <div id="s23-bh" style="position:absolute;width:94%;height:34%;border-radius:14px;background:linear-gradient(180deg,#ffe066,#e08700);border:4px solid #fff;opacity:0;transition:opacity 250ms;"></div>
          <div id="s23-bv" style="position:absolute;width:14%;height:148%;left:56%;border-radius:14px;background:linear-gradient(180deg,#ffe066,#e08700);border:4px solid #fff;opacity:0;transition:opacity 250ms;"></div>
        </div>

        <div id="s23-child" style="position:absolute;bottom:44%;left:11%;width:clamp(80px,14.5vmin,126px);height:clamp(104px,19vmin,162px);z-index:16;transition:left 340ms ease;">${SVG.singleChild}</div>
        <div id="s23-jesus" style="position:absolute;bottom:43%;right:5%;width:clamp(114px,21vmin,182px);height:clamp(120px,22vmin,192px);z-index:16;">${SVG.jesus}</div>

        <button type="button" class="toy-btn toy-coral story-cta-btn" id="s23-walk" style="display:none;bottom:auto;top:7%;">
          <span style="width:1.4em;height:1.4em;display:inline-block;">${SVG.footprints}</span>
          <span>点脚印走过十字架桥到耶稣怀里！</span>
        </button>

        <div id="s23-tray" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);z-index:22;display:flex;gap:2.4vmin;">
          <button type="button" class="toy-btn toy-gold" id="s23-pick-h" style="flex-direction:row;gap:0.5rem;padding:0.9vmin 2vmin;font-size:clamp(1rem,2.2vmin,1.45rem);">${icon3d('wood')} <span>1. 点拿长横木</span></button>
          <button type="button" class="toy-btn toy-gold" id="s23-pick-v" style="flex-direction:row;gap:0.5rem;padding:0.9vmin 2vmin;font-size:clamp(1rem,2.2vmin,1.45rem);">${icon3d('wood')} <span>2. 点拿竖木头</span></button>
        </div>
      </div>`;

    setNarrator('s23_1',
      '为了帮我们跨过第一天的大峡谷，主耶稣在十字架上张开双手，用爱搭起一座大桥！先点底下的木头拿起，再点中间虚线框放上去吧！',
      'Jesus used the Cross to build a bridge of love over the big gap! Tap a wooden beam below, then tap the middle gap!',
      '先点一下木头拿起，再点中间发光虚线框就能搭好！'
    );

    const zone = document.getElementById('s23-zone');
    function putBeam(which) {
      if (which === 'h' && !placedH) { placedH = true; document.getElementById('s23-pick-h').style.display = 'none'; document.getElementById('s23-bh').style.opacity = '1'; AudioFX.sfx.woodSnap(2); }
      if (which === 'v' && !placedV) { placedV = true; document.getElementById('s23-pick-v').style.display = 'none'; document.getElementById('s23-bv').style.opacity = '1'; AudioFX.sfx.woodSnap(4); }
      if (placedH && placedV) {
        document.getElementById('s23-art').style.opacity = '0.6';
        document.getElementById('s23-label').style.display = 'none';
        zone.style.borderStyle = 'solid'; zone.style.borderColor = '#fff3a1';
        zone.style.background = 'radial-gradient(circle,rgba(255,232,117,0.6) 0%,transparent 75%)';
        document.getElementById('s23-walk').style.display = 'inline-flex';
        AudioFX.sfx.fanfare();
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.55, 45, ['glowstar', 'sparkheart']);
        setNarrator('s23_2',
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
          sourceEl: b, html: `<div style="font-size:3.2rem;">${icon3d('wood')}</div>`, width: 90, height: 90,
          clientX: e.clientX, clientY: e.clientY, targets: [{ el: zone }], onPlace: () => putBeam(w)
        });
      });
    });

    document.getElementById('s23-walk').addEventListener('pointerdown', e => {
      e.preventDefault(); steps++;
      const xs = ['27%', '43%', '58%', '73%'];
      const child = document.getElementById('s23-child');
      child.style.left = xs[Math.min(steps - 1, 3)];
      AudioFX.sfx.woodSnap(steps);
      const r = child.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 16, ['sparkheart', 'sparkles']);
      if (steps >= 4) {
        document.getElementById('s23-walk').style.display = 'none';
        awardStar(1);
        setTimeout(() => celebrate({
          icons: ['rainbow', 'sparkheart', 'bible'],
          praiseZh: '太棒啦！走过十字架回到耶稣怀抱，点亮第 2 颗金星！',
          verseClip: 'v_jhn14_6',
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

  // --- DAY 3 SCENE 1: Touch Lost Lamb -> Carry to Jesus! ---
  function buildD3S1(box) {
    const hideIdx = Math.floor(Math.random() * 3);
    let found = false, rescued = false;
    box.innerHTML = `
      <div class="story-canvas" id="s31-stage" style="background:#86efac;">
        <img src="stories/story_d3s1_lost_lamb.jpg" class="story-bg-art" style="opacity:0.48;" alt="" />
        <div class="story-actor" id="s31-jesus" style="left:82%;top:50%;width:clamp(126px,23vmin,198px);height:clamp(132px,24vmin,208px);border-radius:50%;">${SVG.jesus}</div>
        <button type="button" class="story-actor" id="s31-lamb" style="left:${20 + hideIdx * 22}%;top:58%;width:clamp(108px,20vmin,162px);height:clamp(100px,18.5vmin,150px);opacity:0;pointer-events:none;z-index:18;">${SVG.fluffyLamb}</button>
        <button type="button" class="story-actor s31-bush" data-b="0" style="left:20%;top:58%;font-size:clamp(5.2rem,14vmin,8.4rem);z-index:15;">${icon3d('tree')}</button>
        <button type="button" class="story-actor s31-bush" data-b="1" style="left:42%;top:58%;font-size:clamp(5.2rem,14vmin,8.4rem);z-index:15;">${icon3d('tree')}</button>
        <button type="button" class="story-actor s31-bush" data-b="2" style="left:64%;top:58%;font-size:clamp(5.2rem,14vmin,8.4rem);z-index:15;">${icon3d('tree')}</button>
        <button type="button" class="toy-btn toy-green story-cta-btn" id="s31-next" style="display:none;">${icon3d('sparkheart')} <span>下一幕：擦亮永不变的爱心 ➔</span></button>
      </div>`;

    setNarrator('s31_1',
      '耶稣是好牧人！有一只调皮的小白羊迷路躲在树后面发抖，快用小手点一点树丛，把小羊找出来吧！',
      'Jesus is our Good Shepherd! One little lamb is hiding behind a bush. Tap the bushes to find it!',
      '找到闪烁的小羊后，点一下小羊拿起，再点右边的耶稣送到怀里！'
    );

    const stg = document.getElementById('s31-stage');
    const lambEl = document.getElementById('s31-lamb');
    const jesusEl = document.getElementById('s31-jesus');

    box.querySelectorAll('.s31-bush').forEach(bush => {
      bush.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (found) return;
        const idx = Number(bush.dataset.b);
        bush.style.opacity = '0.18'; bush.style.pointerEvents = 'none';
        if (idx === hideIdx) {
          found = true;
          lambEl.style.pointerEvents = 'auto';
          revealWithSpotlight(stg, lambEl);
          AudioFX.sfx.sheep();
          burstSprites(e.clientX, e.clientY, 28, ['glowstar', 'sparkheart']);
          setNarrator('s31_2',
            '咩，找到小羊啦！现在请用小手点一下小白羊拿起它，再点右边的耶稣，把小羊送到耶稣温暖的怀里吧！',
            'Baa! You found the lamb! Now tap the little lamb, then tap Jesus to place it safely in His arms!',
            '点一下发光闪烁的小白羊，再点右边发光的耶稣！'
          );
        } else {
          AudioFX.sfx.bubble(idx + 1);
        }
      });
    });

    lambEl.addEventListener('pointerdown', e => {
      if (!found || rescued) return;
      e.preventDefault(); e.stopPropagation();
      AudioFX.sfx.sheep();
      startCarry({
        sourceEl: lambEl, html: `<div style="width:115px;height:105px;">${SVG.fluffyLamb}</div>`, width: 115, height: 105,
        clientX: e.clientX, clientY: e.clientY, targets: [{ el: jesusEl }],
        onPlace: () => {
          rescued = true;
          lambEl.classList.remove('flash-spotlight');
          lambEl.style.left = '76%'; lambEl.style.top = '55%';
          popAnim(jesusEl); AudioFX.sfx.fanfare();
          const jr = jesusEl.getBoundingClientRect();
          burstSprites(jr.left + jr.width / 2, jr.top + jr.height / 2, 46, ['sparkheart', 'glowstar']);
          setNarrator('s31_3',
            '好温暖呀！小羊回到耶稣怀里了！就算我们有时做错事迷路了，耶稣还是会一直爱我们，把我们找回来！',
            'So warm! The little lamb is safe in Jesus’ arms! Jesus never stops loving us!',
            '全班一起抱抱身边的小朋友，感受耶稣温暖的拥抱！'
          );
          document.getElementById('s31-next').style.display = 'inline-flex';
        }
      });
    });
    document.getElementById('s31-next').addEventListener('click', () => { activeSceneIdx = 1; renderStoryTabs(); loadActiveStoryScene(); });
  }

  // --- DAY 3 SCENE 2: Rub Clean Heart ---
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

    setNarrator('s32_1',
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
      AudioFX.sfx.fanfare();
      burstSprites(window.innerWidth / 2, window.innerHeight * 0.48, 52, ['sparkheart', 'glowstar', 'sparkles']);
      setNarrator('s32_2',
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
      if (ticks % 6 === 0) AudioFX.sfx.bubble(ticks % 7);
      if (ticks % 10 === 0) {
        const d = ctx.getImageData(0, 0, 320, 320).data;
        let clr = 0;
        for (let i = 3; i < d.length; i += 64) if (d[i] < 120) clr++;
        if (clr / (d.length / 64) > 0.45) finish();
      }
    }

    cv.addEventListener('pointerdown', e => { AudioFX.ensureCtx(); rubbing = true; cv.setPointerCapture(e.pointerId); scratch(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => { if (rubbing) scratch(e.clientX, e.clientY); });
    cv.addEventListener('pointerup', () => { rubbing = false; });
    document.getElementById('s32-btn').addEventListener('click', () => { if (!cleared) finish(); });
  }

  // --- DAY 3 SCENE 3: Christmas Tree ---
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

    setNarrator('s33_1',
      '我们庆祝圣诞节，是因为主耶稣为我们降生！先点一下右边的装饰物拿起，再点圣诞树上的圆圈挂好，然后一起唱歌赞美主！',
      'We celebrate Christmas because Jesus was born for us! Tap an ornament, then tap any circle on the tree!',
      '挂满后点击《普世欢腾》或《耶稣爱我》，全班直接起立唱跳排练圣诞节目！'
    );

    const treeBox = document.getElementById('s33-tree-box');
    const hooks = HOOK_COORDS.map((hc, idx) => {
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'tree-hook' + (hc.topStar ? ' top-star-hook' : '');
      h.style.left = `${hc.x}%`; h.style.top = `${hc.y}%`; h.dataset.idx = idx;
      h.addEventListener('click', () => {
        if (!activeCarry && h.classList.contains('occupied')) {
          h.innerHTML = ''; h.classList.remove('occupied', 'dancing'); AudioFX.sfx.bubble(1);
        }
      });
      treeBox.appendChild(h);
      return h;
    });

    const ornHTML = t => t === 'cross' ? `<span style="width:92%;height:92%;display:block;">${SVG.goldenCross}</span>` : icon3d(t);
    function mountHook(hookEl, ornType) {
      hookEl.innerHTML = ornHTML(ornType);
      hookEl.classList.add('occupied');
      if (AudioFX.isPlayingSong()) hookEl.classList.add('dancing');
      popAnim(hookEl);
      AudioFX.sfx.woodSnap(Number(hookEl.dataset.idx) + 1);
      const r = hookEl.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 14, ['sparkles', 'glowstar']);
    }

    box.querySelectorAll('.orn-pick-btn').forEach(btn => {
      const orn = btn.dataset.orn;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        startCarry({
          sourceEl: btn, html: `<div style="width:64px;height:64px;font-size:3rem;display:flex;align-items:center;justify-content:center;">${ornHTML(orn)}</div>`,
          width: 64, height: 64, clientX: e.clientX, clientY: e.clientY,
          targets: hooks.map(h => ({ el: h })), onPlace: ({ el }) => mountHook(el, orn)
        });
      });
    });

    document.getElementById('s33-clear').addEventListener('click', () => {
      clearCarry(); hooks.forEach(h => { h.innerHTML = ''; h.classList.remove('occupied', 'dancing'); }); AudioFX.sfx.bubble(2);
    });

    box.querySelectorAll('.s33-song').forEach(btn => {
      btn.addEventListener('click', () => {
        clearCarry(); awardStar(2); stopVoice();
        hooks.forEach(h => { if (h.classList.contains('occupied')) h.classList.add('dancing'); });
        burstSprites(window.innerWidth * 0.5, window.innerHeight * 0.3, 42, ['music', 'glowstar', 'sparkheart']);
        AudioFX.playSong(btn.dataset.song, {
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
              verseClip: 'v_jer31_3',
              verseRef: '耶利米书 31章3节',
              verseZh: '上帝说：我以永远的爱爱你，因此我以慈爱吸引你。',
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
  // GAME 1: BLESSING BUBBLES + GIANT RAINBOW FINALE
  // ==========================================================================
  let g1Goal = 10, g1Score = 0, g1SpawnTimer = null, g1Raf = null, g1Bubbles = [], g1FinaleTimer = null;
  const g1Icons = ['sparkheart', 'glowstar', 'gift', 'tulip', 'blossom', 'sunflower', 'crown', 'dove'];

  document.querySelectorAll('.g1-mode').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g1-mode').forEach(c => c.classList.remove('active'));
      ch.classList.add('active'); g1Goal = Number(ch.dataset.goal); initG1();
    });
  });

  function stopG1() {
    if (g1SpawnTimer) { clearInterval(g1SpawnTimer); g1SpawnTimer = null; }
    if (g1Raf) { cancelAnimationFrame(g1Raf); g1Raf = null; }
    if (g1FinaleTimer) { clearTimeout(g1FinaleTimer); g1FinaleTimer = null; }
    g1Bubbles.forEach(b => b.el.remove()); g1Bubbles = [];
  }

  function initG1() {
    stopG1(); g1Score = 0;
    document.getElementById('g1-rainbow-box').innerHTML = '';
    document.getElementById('g1-gem-bar').innerHTML = Array.from({ length: g1Goal }, (_, i) => `<span class="g1-gem" id="g1-gem-${i}"></span>`).join('');
    playVoiceClip('g1_intro', '', false);
    const stage = document.getElementById('g1-stage');

    function triggerGiantRainbowFinale() {
      stopG1();
      document.getElementById('g1-rainbow-box').innerHTML = SVG.giantRainbowArch;
      AudioFX.sfx.sparkle();
      setTimeout(() => AudioFX.sfx.fanfare(), 650);
      const sr = stage.getBoundingClientRect();
      [0.2, 0.35, 0.5, 0.65, 0.8].forEach((pct, i) => {
        setTimeout(() => burstSprites(sr.left + sr.width * pct, sr.top + sr.height * (i === 2 ? 0.22 : 0.38), 20, ['glowstar', 'sparkles', 'sparkheart']), i * 380);
      });
      playVoiceClip('g1_rainbow', 'Wow! Look at the giant rainbow!', true);

      g1FinaleTimer = setTimeout(() => {
        if (currentScreen !== 'screen-g1') return;
        celebrate({
          icons: ['rainbow', 'sparkheart', 'bible'],
          praiseZh: `好棒！点满 ${g1Goal} 颗恩典，召唤出七彩大彩虹！`,
          verseClip: 'v_gen9_13',
          verseRef: '创世记 9章13节',
          verseZh: '我把虹放在云彩中，这就可作我与地立约的记号了。',
          verseEn: 'Genesis 9:13 — I have set My rainbow in the clouds as a sign of My promise.',
          againLabel: '换下一位接恩典',
          onAgain: initG1,
          backTo: 'screen-games'
        });
      }, 3300);
    }

    function spawn() {
      if (currentScreen !== 'screen-g1' || g1Score >= g1Goal) return;
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'g1-bubble';
      el.innerHTML = icon3d(g1Icons[Math.floor(Math.random() * g1Icons.length)]);
      const baseX = 10 + Math.random() * 78;
      const b = { el, baseX, y: -14, speed: 0.21 + Math.random() * 0.12, phase: Math.random() * 6.28 };
      el.style.left = `${baseX}%`; el.style.top = `-14%`;

      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (!b.el.parentNode) return;
        AudioFX.ensureCtx();
        const r = b.el.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 18, ['blossom', 'tulip', 'sparkles']);
        b.el.remove();
        g1Bubbles = g1Bubbles.filter(x => x !== b);
        document.getElementById(`g1-gem-${g1Score}`)?.classList.add('filled');
        g1Score++;
        AudioFX.sfx.bubble(g1Score);
        if (g1Score >= g1Goal) triggerGiantRainbowFinale();
      });
      stage.appendChild(el); g1Bubbles.push(b);
    }

    spawn();
    g1SpawnTimer = setInterval(spawn, 860);
    function tick() {
      for (let i = g1Bubbles.length - 1; i >= 0; i--) {
        const b = g1Bubbles[i]; b.y += b.speed; b.phase += 0.03;
        b.el.style.top = `${b.y}%`; b.el.style.left = `${b.baseX + Math.sin(b.phase) * 2.2}%`;
        if (b.y > 106) { b.el.remove(); g1Bubbles.splice(i, 1); }
      }
      if (currentScreen === 'screen-g1') g1Raf = requestAnimationFrame(tick);
    }
    g1Raf = requestAnimationFrame(tick);
  }
  document.getElementById('g1-reset').addEventListener('click', initG1);

  // ==========================================================================
  // GAME 2: SHADOW MATCH (3 / 4 / 6 / 8)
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
      ch.classList.add('active'); g2Count = Number(ch.dataset.cnt); initG2();
    });
  });

  function initG2() {
    clearCarry();
    playVoiceClip('g2_intro', '', false);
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
          sourceEl: t, html: `<div style="width:${rect.width}px;height:${rect.height}px;font-size:3rem;display:flex;align-items:center;justify-content:center;">${it.render()}</div>`,
          width: rect.width, height: rect.height, clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: matchingSlot }],
          onPlace: ({ el }) => {
            el.classList.add('matched'); t.classList.add('used'); done++;
            AudioFX.sfx.woodSnap(done + 1);
            const r = el.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkles']);
            if (done >= deal.length) {
              setTimeout(() => celebrate({
                icons: ['glowstar', 'crown', 'bible'],
                praiseZh: `好厉害！${g2Count} 个影子全部点亮啦！`,
                verseClip: 'v_jhn8_12',
                verseRef: '约翰福音 8章12节',
                verseZh: '耶稣说：我是世界的光。跟从我的，就不在黑暗里走，必要得着生命的光。',
                verseEn: 'John 8:12 — Jesus said, "I am the light of the world."',
                againLabel: '换下一位（新图案）',
                onAgain: initG2, backTo: 'screen-games'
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
  // GAME 3: 6 UNIQUE BIBLE PUZZLES
  // ==========================================================================
  const PUZZLES = [
    { id: 'ark',      zh: '挪亚方舟：点右边一块拼图拿起，再点左边画框发光处拼好！', en: "Noah's Ark: Tap a piece, then tap the glowing spot on the board!", clip: 'v_gen9_13', verseRef: '创世记 9章13节', verseZh: '我把虹放在云彩中，这就可作我与地立约的记号了。', src: 'puzzles/puzzle_01_noahs_ark.jpg' },
    { id: 'nativity', zh: '小耶稣降生马槽：点拿右边拼图块，再放到左边马槽画框上吧！', en: 'Baby Jesus: Tap a puzzle piece, then tap the glowing spot!', clip: 'v_luk2_11', verseRef: '路加福音 2章11节', verseZh: '因今天在大卫的城里，为你们生了救主，就是主基督。', src: 'puzzles/puzzle_02_nativity.jpg' },
    { id: 'shepherd', zh: '好牧人耶稣抱小羊：点拿拼图块，帮好牧人把图画拼完整吧！', en: 'Good Shepherd: Tap a piece, then tap the board!', clip: 'v_ps23_1', verseRef: '诗篇 23篇1节', verseZh: '耶和华是我的牧者，我必不至缺乏。', src: 'puzzles/puzzle_03_good_shepherd.jpg' },
    { id: 'loaves',   zh: '五饼二鱼的分享：点拿拼图块，再点左边发光的位置拼好它！', en: '5 Loaves & 2 Fishes: Tap a piece, then tap the glowing spot!', clip: 'v_jhn6_11', verseRef: '约翰福音 6章11节', verseZh: '耶稣拿起饼来，祝谢了，就分给那坐着的人。', src: 'puzzles/puzzle_04_loaves_fishes.jpg' },
    { id: 'creation', zh: '奇妙美丽的创造：一起拼出天父创造的阳光、草地和小羊！', en: 'Wonderful Creation: Piece together the sunny world God made!', clip: 'v_gen1_31', verseRef: '创世记 1章31节', verseZh: '上帝看着一切所造的都甚好。', src: 'proposal_images/01_day1_creation.jpg' },
    { id: 'love',     zh: '永不变的爱与圣诞：一起拼出闪闪发光的爱心和圣诞树！', en: "God's Unchanging Love: Complete the glowing heart and Christmas tree!", clip: 'v_1jn4_19', verseRef: '约翰一书 4章19节', verseZh: '我们爱，因为上帝先爱我们。', src: 'proposal_images/03_day3_love_christmas.jpg' }
  ];
  let g3Idx = 0, g3Pieces = 4, g3Solved = new Set();

  document.querySelectorAll('[data-pieces]').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('[data-pieces]').forEach(c => c.classList.remove('active'));
      ch.classList.add('active'); g3Pieces = Number(ch.dataset.pieces); initG3();
    });
  });

  function initG3() {
    clearCarry();
    const pz = PUZZLES[g3Idx];
    document.getElementById('g3-zh').textContent = `第 ${g3Idx + 1}/6 幅 · ${pz.zh}`;
    document.getElementById('g3-en').textContent = `Puzzle ${g3Idx + 1}/6 · ${pz.en}`;
    applyLangUI();
    playVoiceClip('g3_intro', '', false);

    const bar = document.getElementById('g3-thumbs');
    bar.innerHTML = '';
    PUZZLES.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'p-thumb' + (i === g3Idx ? ' active' : '') + (g3Solved.has(item.id) ? ' done' : '');
      b.innerHTML = `<img src="${item.src}" alt="" />`;
      b.addEventListener('click', () => { g3Idx = i; AudioFX.sfx.bubble(i); initG3(); });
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
        cp.setAttribute('d', piecePath); clip.appendChild(cp); defs.appendChild(clip);

        const outline = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        outline.setAttribute('d', piecePath); outline.setAttribute('fill', 'none');
        outline.setAttribute('stroke', 'rgba(110,70,30,0.5)'); outline.setAttribute('stroke-width', '8');
        outline.setAttribute('stroke-dasharray', '18 14'); svgBoard.appendChild(outline);

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.style.opacity = '0'; g.style.transition = 'opacity 240ms ease';
        const im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        im.setAttribute('href', pz.src); im.setAttribute('width', W); im.setAttribute('height', H);
        im.setAttribute('preserveAspectRatio', 'xMidYMid slice'); im.setAttribute('clip-path', `url(#${clipId})`);
        const bd = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        bd.setAttribute('d', piecePath); bd.setAttribute('fill', 'none');
        bd.setAttribute('stroke', 'rgba(255,255,255,0.72)'); bd.setAttribute('stroke-width', '6');
        g.appendChild(im); g.appendChild(bd); svgBoard.appendChild(g);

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
      btn.type = 'button'; btn.className = 'jigsaw-piece-btn'; btn.innerHTML = svgMarkup;
      btn.addEventListener('pointerdown', e => {
        if (btn.classList.contains('placed')) return;
        e.preventDefault(); e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        startCarry({
          sourceEl: btn, html: svgMarkup.replaceAll(tclip, `${tclip}-fly`),
          width: rect.width, height: rect.height, clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: p.slotDiv, glowClass: 'highlight-slot' }],
          onPlace: () => {
            if (btn.classList.contains('placed')) return;
            btn.classList.add('placed'); p.g.style.opacity = '1'; p.slotDiv.style.pointerEvents = 'none';
            placed++; AudioFX.sfx.woodSnap(placed);
            const r = p.slotDiv.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkles']);
            if (placed >= g3Pieces) {
              g3Solved.add(pz.id);
              setTimeout(() => {
                const nextI = (g3Idx + 1) % PUZZLES.length;
                celebrate({
                  icons: ['puzzle', 'trophy', 'bible'],
                  praiseZh: `太棒啦！完成第 ${g3Idx + 1} 幅圣经拼图！`,
                  verseClip: pz.clip, verseRef: pz.verseRef, verseZh: pz.verseZh,
                  againLabel: '挑战下一幅新拼图 ➔',
                  onAgain: () => { g3Idx = nextI; initG3(); }, backTo: 'screen-games'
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
  // GAME 4: BIBLE MEMORY CARDS (6 / 8 / 12 / 16)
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
    { id: 'pray',    render: () => icon3d('pray') }
  ];
  let g4Count = 6, g4Last = [];

  document.querySelectorAll('.g4-mode-chip').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g4-mode-chip').forEach(c => c.classList.remove('active'));
      ch.classList.add('active'); g4Count = Number(ch.dataset.cards); initG4();
    });
  });

  function initG4() {
    playVoiceClip('g4_intro', '', false);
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
        AudioFX.ensureCtx();
        card.classList.add('open'); AudioFX.sfx.bubble(open.length + 2); open.push(card);
        if (open.length === 2) {
          lock = true;
          const [a, b] = open;
          if (a.dataset.id === b.dataset.id) {
            a.classList.add('done'); b.classList.add('done');
            open = []; lock = false; pairs++; AudioFX.sfx.woodSnap(pairs + 1);
            const r = b.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 20, ['glowstar', 'sparkheart']);
            if (pairs >= need) {
              setTimeout(() => celebrate({
                icons: ['bible', 'trophy', 'party'],
                praiseZh: `太厉害啦！成功挑战 ${g4Count} 张记忆翻翻乐！`,
                verseClip: 'v_ps119_11',
                verseRef: '诗篇 119篇11节',
                verseZh: '我将你的话藏在心里，免得我得罪你。',
                verseEn: 'Psalm 119:11 — I have hidden Your word in my heart.',
                againLabel: '换下一位（新图案）',
                onAgain: initG4, backTo: 'screen-games'
              }), 500);
            }
          } else {
            setTimeout(() => { AudioFX.sfx.boing(); a.classList.remove('open'); b.classList.remove('open'); open = []; lock = false; }, 920);
          }
        }
      });
      grid.appendChild(card);
    });
  }
  document.getElementById('g4-reset').addEventListener('click', initG4);

  // ==========================================================================
  // GAME 5: RANDOMIZED SHEEP-TO-JESUS FAITH PATH (`Screenshot 5` Complete Upgrade!)
  // - Random Sheep start spot!
  // - Random Jesus spot (short, medium, diagonal, top-to-bottom, right-to-left)!
  // - True path carries Faith Milestones: 📖读圣经 · 🙏常祷告 · 💝爱奉献 · 🎵唱诗歌 · ⛪爱教会!
  // ==========================================================================
  const FAITH_ITEMS = [
    { icon: 'bible',     label: '读圣经', clip: 'm_bible' },
    { icon: 'pray',      label: '常祷告', clip: 'm_pray' },
    { icon: 'giftheart', label: '爱奉献', clip: 'm_give' },
    { icon: 'music',     label: '唱诗歌', clip: 'm_praise' },
    { icon: 'church',    label: '爱教会', clip: 'm_church' }
  ];

  // Diverse spatial layouts (Left->Right, Right->Left, Top->Bottom, Bottom->Top, Short Diagonal, etc.)
  const MAZE_SCENARIOS = [
    // 1. Short Diagonal Top-Left Sheep -> Center-Right Jesus
    {
      sheep: { x: 14, y: 22 }, jesus: { x: 74, y: 44 },
      winCtrl: { x: 44, y: 18 },
      decoys: [
        { ctrl: { x: 18, y: 58 }, end: { x: 38, y: 80 } },
        { ctrl: { x: 48, y: 65 }, end: { x: 68, y: 84 } },
        { ctrl: { x: 52, y: 10 }, end: { x: 84, y: 16 } }
      ]
    },
    // 2. Right-to-Left! Sheep on Bottom-Right -> Jesus on Upper-Left!
    {
      sheep: { x: 86, y: 76 }, jesus: { x: 20, y: 28 },
      winCtrl: { x: 52, y: 68 },
      decoys: [
        { ctrl: { x: 82, y: 42 }, end: { x: 72, y: 18 } },
        { ctrl: { x: 56, y: 86 }, end: { x: 28, y: 84 } },
        { ctrl: { x: 55, y: 36 }, end: { x: 46, y: 15 } }
      ]
    },
    // 3. Short Vertical Top-Center Sheep -> Bottom-Left Jesus!
    {
      sheep: { x: 52, y: 16 }, jesus: { x: 24, y: 78 },
      winCtrl: { x: 30, y: 44 },
      decoys: [
        { ctrl: { x: 72, y: 34 }, end: { x: 86, y: 56 } },
        { ctrl: { x: 60, y: 56 }, end: { x: 74, y: 82 } },
        { ctrl: { x: 26, y: 18 }, end: { x: 12, y: 42 } }
      ]
    },
    // 4. Bottom-Left Sheep -> Upper-Center Jesus (Short Cozy Curve!)
    {
      sheep: { x: 16, y: 78 }, jesus: { x: 58, y: 20 },
      winCtrl: { x: 28, y: 36 },
      decoys: [
        { ctrl: { x: 46, y: 82 }, end: { x: 78, y: 76 } },
        { ctrl: { x: 50, y: 56 }, end: { x: 84, y: 46 } },
        { ctrl: { x: 14, y: 46 }, end: { x: 20, y: 18 } }
      ]
    },
    // 5. Center-Left Sheep -> Bottom-Right Jesus
    {
      sheep: { x: 14, y: 48 }, jesus: { x: 84, y: 74 },
      winCtrl: { x: 50, y: 76 },
      decoys: [
        { ctrl: { x: 38, y: 22 }, end: { x: 68, y: 18 } },
        { ctrl: { x: 52, y: 42 }, end: { x: 84, y: 32 } },
        { ctrl: { x: 24, y: 76 }, end: { x: 42, y: 86 } }
      ]
    }
  ];

  let g5RoadCount = 3, g5Walking = false, g5LastScenario = -1;

  document.querySelectorAll('.g5-mode').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.g5-mode').forEach(c => c.classList.remove('active'));
      ch.classList.add('active'); g5RoadCount = Number(ch.dataset.roads); initG5();
    });
  });

  // Quadratic Bezier point at t in [0..1]
  function qBez(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  function initG5() {
    g5Walking = false;
    playVoiceClip('g5_intro', '', false);
    const meadow = document.getElementById('g5-meadow');
    const svg = document.getElementById('g5-svg');
    meadow.querySelectorAll('.g5-road-entry, .g5-faith-badge, .g5-blocker').forEach(n => n.remove());

    // Pick a fresh random scenario different from last time!
    let sIdx = Math.floor(Math.random() * MAZE_SCENARIOS.length);
    if (sIdx === g5LastScenario) sIdx = (sIdx + 1) % MAZE_SCENARIOS.length;
    g5LastScenario = sIdx;
    const sc = MAZE_SCENARIOS[sIdx];

    const lamb = document.getElementById('g5-lamb');
    const jesus = document.getElementById('g5-jesus');
    lamb.style.left = `${sc.sheep.x}%`; lamb.style.top = `${sc.sheep.y}%`;
    jesus.style.left = `${sc.jesus.x}%`; jesus.style.top = `${sc.jesus.y}%`;

    const roadColors = ['#ff5c77', '#ffb800', '#29a8f5', '#9775fa'];
    // Build roads array (1 winner + N-1 decoys) and shuffle order
    const roads = [
      { win: true, ctrl: sc.winCtrl, end: sc.jesus },
      ...sc.decoys.slice(0, g5RoadCount - 1).map(d => ({ win: false, ctrl: d.ctrl, end: d.end }))
    ].sort(() => Math.random() - 0.5);

    let svgHTML = '';
    const faithPicks = [...FAITH_ITEMS].sort(() => Math.random() - 0.5).slice(0, 2);

    roads.forEach((rd, idx) => {
      const color = roadColors[idx % roadColors.length];
      const sx = sc.sheep.x * 10, sy = sc.sheep.y * 6;
      const cx = rd.ctrl.x * 10, cy = rd.ctrl.y * 6;
      const ex = rd.end.x * 10, ey = rd.end.y * 6;
      const d = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;

      svgHTML += `<path d="${d}" fill="none" stroke="#fff6d6" stroke-width="44" stroke-linecap="round"/>`;
      svgHTML += `<path d="${d}" fill="none" stroke="${color}" stroke-width="8" stroke-dasharray="16 14" stroke-linecap="round"/>`;

      // Entry click badge at t = 0.26 along this branch
      const entryPt = qBez(sc.sheep, rd.ctrl, rd.end, 0.27);
      const entryBtn = document.createElement('button');
      entryBtn.type = 'button';
      entryBtn.className = 'g5-road-entry';
      entryBtn.style.left = `${entryPt.x}%`;
      entryBtn.style.top = `${entryPt.y}%`;
      entryBtn.style.background = color;
      entryBtn.textContent = `走这条`;

      if (rd.win) {
        // Place 2 Christian Faith Milestones (e.g. 📖读圣经, 🙏常祷告, 💝爱奉献) at t=0.52 and t=0.76!
        const badgeEls = [];
        [0.52, 0.76].forEach((tVal, fIdx) => {
          const fp = qBez(sc.sheep, rd.ctrl, rd.end, tVal);
          const fi = faithPicks[fIdx];
          const badge = document.createElement('button');
          badge.type = 'button';
          badge.className = 'g5-faith-badge';
          badge.style.left = `${fp.x}%`;
          badge.style.top = `${fp.y}%`;
          badge.innerHTML = `${icon3d(fi.icon)} <span>${fi.label}</span>`;
          badge.addEventListener('pointerdown', e => { e.preventDefault(); walkWinningRoad(); });
          meadow.appendChild(badge);
          badgeEls.push({ el: badge, pt: fp, fi });
        });

        function walkWinningRoad() {
          if (g5Walking) return;
          g5Walking = true;
          AudioFX.ensureCtx();
          // Hop 1: Faith Milestone 1
          lamb.style.left = `${badgeEls[0].pt.x}%`; lamb.style.top = `${badgeEls[0].pt.y}%`;
          badgeEls[0].el.classList.add('visited');
          AudioFX.sfx.woodSnap(2);
          playVoiceClip(badgeEls[0].fi.clip, '', true);

          // Hop 2: Faith Milestone 2
          setTimeout(() => {
            lamb.style.left = `${badgeEls[1].pt.x}%`; lamb.style.top = `${badgeEls[1].pt.y}%`;
            badgeEls[1].el.classList.add('visited');
            AudioFX.sfx.woodSnap(4);
            playVoiceClip(badgeEls[1].fi.clip, '', true);
          }, 1200);

          // Hop 3: Arrive in Jesus's open arms!
          setTimeout(() => {
            lamb.style.left = `${sc.jesus.x}%`; lamb.style.top = `${sc.jesus.y}%`;
            popAnim(jesus);
            AudioFX.sfx.sheep();
            playVoiceClip('g5_win', '', true);
            const jr = jesus.getBoundingClientRect();
            burstSprites(jr.left + jr.width / 2, jr.top + jr.height / 2, 52, ['sparkheart', 'glowstar']);
          }, 2400);

          setTimeout(() => {
            g5Walking = false;
            celebrate({
              icons: ['bible', 'pray', 'sparkheart'],
              praiseZh: `走对啦！经过「${faithPicks[0].label}、${faithPicks[1].label}」来到耶稣怀抱里！`,
              verseClip: 'v_jhn14_6',
              verseRef: '约翰福音 14章6节',
              verseZh: '耶稣说：我就是道路、真理、生命；若不借着我，没有人能到父那里去。',
              verseEn: 'John 14:6 — Jesus said, "I am the way, the truth, and the life."',
              againLabel: '随机新路线给下一位 ➔',
              onAgain: initG5, backTo: 'screen-games'
            });
          }, 3700);
        }

        entryBtn.addEventListener('pointerdown', e => { e.preventDefault(); walkWinningRoad(); });
        jesus.onclick = walkWinningRoad;
      } else {
        // Blocked decoy road!
        const blk = document.createElement('div');
        blk.className = 'g5-blocker';
        blk.style.left = `${rd.end.x}%`; blk.style.top = `${rd.end.y}%`;
        blk.innerHTML = idx % 2 === 0 ? icon3d('tree') : icon3d('raincloud');
        meadow.appendChild(blk);

        entryBtn.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (g5Walking) return;
          g5Walking = true;
          const mid = qBez(sc.sheep, rd.ctrl, rd.end, 0.72);
          lamb.style.left = `${mid.x}%`; lamb.style.top = `${mid.y}%`;
          AudioFX.sfx.boing();
          playVoiceClip('g5_blocked', 'Oops, blocked! Try the road with Bible and Prayer!', true);
          setTimeout(() => {
            lamb.style.left = `${sc.sheep.x}%`; lamb.style.top = `${sc.sheep.y}%`;
            g5Walking = false;
          }, 950);
        });
      }
      meadow.appendChild(entryBtn);
    });

    svg.innerHTML = svgHTML;
  }
  document.getElementById('g5-reset').addEventListener('click', initG5);

  // ==========================================================================
  // GAME 6: NOAH'S ARK
  // ==========================================================================
  const arkAnimalPool = ['giraffe', 'elephant', 'lion', 'sheep', 'rabbit', 'turtle', 'dove'];
  function initG6() {
    clearCarry();
    playVoiceClip('g6_intro', '', false);
    const chosen = [...arkAnimalPool].sort(() => Math.random() - 0.5).slice(0, 4);
    const dock = document.getElementById('g6-animals');
    const boardedEl = document.getElementById('g6-boarded');
    const arkZone = document.getElementById('g6-ark-zone');
    dock.innerHTML = '';
    let count = 0;
    boardedEl.textContent = `0 / 4 对动物已上船`;

    chosen.forEach(anim => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'animal-pair-btn';
      btn.innerHTML = `${icon3d(anim)} ${icon3d(anim)}`;
      btn.addEventListener('pointerdown', e => {
        if (btn.classList.contains('used')) return;
        e.preventDefault(); e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        startCarry({
          sourceEl: btn, html: `<div style="font-size:2.8rem;display:flex;gap:4px;">${icon3d(anim)}${icon3d(anim)}</div>`,
          width: rect.width, height: rect.height, clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: arkZone }],
          onPlace: () => {
            if (btn.classList.contains('used')) return;
            btn.classList.add('used'); count++; popAnim(arkZone); AudioFX.sfx.woodSnap(count + 1);
            boardedEl.textContent = `${count} / 4 对动物已平安上船！`;
            const r = arkZone.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 22, ['glowstar', 'sparkles']);
            if (count >= 4) {
              setTimeout(() => celebrate({
                icons: ['rainbow', 'giraffe', 'bible'],
                praiseZh: '太棒啦！所有小动物都成双成对平安进入方舟！',
                verseClip: 'v_gen7_9',
                verseRef: '创世记 7章9节',
                verseZh: '都是一对一对地，到挪亚那里进入方舟，正如上帝所吩咐挪亚的。',
                verseEn: 'Genesis 7:9 — They came to Noah and entered the ark two by two.',
                againLabel: '换下一位送动物上船',
                onAgain: initG6, backTo: 'screen-games'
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
  // GAME 7: 8-PICTURE MAGIC TAP COLORING BOOK
  // ==========================================================================
  const PALETTE = ['#ff595e', '#ff922b', '#ffca3a', '#51cf66', '#22b8cf', '#339af0', '#9775fa', '#ff85a1', '#a16207', '#94a3b8', '#ffffff', '#2b2118'];
  let g7PageIdx = 0, g7Color = PALETTE[0];

  function initG7Swatches() {
    const sw = document.getElementById('g7-swatches');
    sw.innerHTML = '';
    PALETTE.forEach((hex, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'swatch-btn' + (idx === 0 ? ' active' : '');
      b.style.background = hex;
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); g7Color = hex;
        sw.querySelectorAll('.swatch-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active'); AudioFX.sfx.bubble(idx % 8);
      });
      sw.appendChild(b);
    });
  }
  initG7Swatches();

  function initG7() {
    playVoiceClip('g7_intro', '', false);
    const thumbs = document.getElementById('g7-thumbs');
    thumbs.innerHTML = '';
    COLORING_PAGES.forEach((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'c-thumb-btn' + (idx === g7PageIdx ? ' active' : '');
      b.innerHTML = `${icon3d(p.icon)} <span>${idx + 1}. ${langMode === 'en' ? p.en : p.zh}</span>`;
      b.addEventListener('click', () => { g7PageIdx = idx; AudioFX.sfx.bubble(idx); initG7(); });
      thumbs.appendChild(b);
    });

    const page = COLORING_PAGES[g7PageIdx];
    const wrap = document.getElementById('g7-canvas-wrap');
    wrap.innerHTML = page.svg;
    const zones = Array.from(wrap.querySelectorAll('.colorable'));
    let paintedSet = new Set();

    zones.forEach(z => {
      z.addEventListener('pointerdown', e => {
        e.preventDefault(); AudioFX.ensureCtx();
        z.setAttribute('fill', g7Color); paintedSet.add(z.dataset.zone);
        AudioFX.sfx.bubble(paintedSet.size);
        burstSprites(e.clientX, e.clientY, 10, ['sparkles']);
        if (paintedSet.size >= zones.length) {
          setTimeout(() => celebrate({
            icons: ['palette', 'glowstar', 'bible'],
            praiseZh: `哇！《${page.zh}》涂得太美啦！`,
            verseClip: 'v_ecc3_11',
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
  // GAME 8: 6 VARIED COUNTING PICNIC QUESTS (With Bundled Counting Voice MP3s!)
  // ==========================================================================
  const COUNT_QUESTS = [
    { id: 'q1', qClip: 'g8_q1', vClip: 'v_jhn6_9', tab: '1.五饼二鱼', iconA: 'bread', nameA: '个面包', needA: 5, iconB: 'fish', nameB: '条小鱼', needB: 2,
      zh: '小男孩的午餐：先点拿右边食物，再点野餐篮装满 5 个面包和 2 条小鱼！', en: "Boy's Lunch: Pack 5 loaves of bread and 2 fishes!",
      verseRef: '约翰福音 6章9节', verseZh: '在这里有一个孩童，带着五个大麦饼、两条鱼。' },
    { id: 'q2', qClip: 'g8_q2', vClip: 'v_gen1_29', tab: '2.伊甸甜果', iconA: 'apple', nameA: '个红苹果', needA: 4, iconB: 'sunflower', nameB: '朵向日葵', needB: 3,
      zh: '天父花园丰收：一起边数边装进篮子：4 个甜苹果和 3 朵向日葵！', en: "Garden Harvest: Count 4 sweet apples and 3 sunflowers!",
      verseRef: '创世记 1章29节', verseZh: '上帝说：看哪，我将遍地上各样结种子的菜蔬和果子赐给你们作食物。' },
    { id: 'q3', qClip: 'g8_q3', vClip: 'v_ps136_1', tab: '3.方舟平安', iconA: 'dove', nameA: '只和平鸽', needA: 3, iconB: 'rainbow', nameB: '道小彩虹', needB: 3,
      zh: '挪亚感恩篮：一起数一数装进篮子：3 只和平鸽和 3 道美丽彩虹！', en: "Noah's Joy: Count 3 white doves and 3 bright rainbows!",
      verseRef: '诗篇 136篇1节', verseZh: '你们要称谢耶和华，因他本为善，他的慈爱永远长存！' },
    { id: 'q4', qClip: 'g8_q4', vClip: 'v_ps23_2', tab: '4.好牧人草场', iconA: 'sheep', nameA: '只小白羊', needA: 4, iconB: 'tulip', nameB: '朵郁金香', needB: 2,
      zh: '好牧人的草场：一起数一数：4 只小白羊和 2 朵香香的郁金香！', en: "Good Shepherd: Count 4 little lambs and 2 pretty tulips!",
      verseRef: '诗篇 23篇2节', verseZh: '他使我躺卧在青草地上，领我在可安歇的水边。' },
    { id: 'q5', qClip: 'g8_q5', vClip: 'v_mat2_11', tab: '5.博士献礼', iconA: 'crown', nameA: '顶金皇冠', needA: 3, iconB: 'glowstar', nameB: '颗大金星', needB: 4,
      zh: '东方博士献礼给小耶稣：一起数 3 顶金皇冠和 4 颗闪亮星星！', en: "Wise Men's Gifts: Count 3 golden crowns and 4 shining stars!",
      verseRef: '马太福音 2章11节', verseZh: '看见小孩子和他母亲马利亚，就俯伏拜那小孩子，揭开宝盒拿礼物献给他。' },
    { id: 'q6', qClip: 'g8_q6', vClip: 'v_act20_35', tab: '6.圣诞分享', iconA: 'gift', nameA: '份圣诞礼物', needA: 4, iconB: 'candy', nameB: '根甜棒糖', needB: 3,
      zh: '圣诞喜乐分享篮：一起数 4 份圣诞礼物和 3 根甜甜棒棒糖分给好朋友！', en: "Christmas Sharing: Count 4 gifts and 3 sweet candies!",
      verseRef: '使徒行传 20章35节', verseZh: '当记念主耶稣的话，说：施比受更为有福。' }
  ];
  let g8QuestIdx = 0;

  const readG8Intro = () => {
    const q = COUNT_QUESTS[g8QuestIdx];
    playVoiceClip(q.qClip, q.en, true);
  };
  document.getElementById('g8-speak-btn').addEventListener('click', readG8Intro);
  document.getElementById('g8-copy-btn').addEventListener('click', readG8Intro);

  function initG8() {
    clearCarry();
    const q = COUNT_QUESTS[g8QuestIdx];
    playVoiceClip(q.qClip, q.en, false);

    const tabs = document.getElementById('g8-quest-tabs');
    tabs.innerHTML = '';
    COUNT_QUESTS.forEach((item, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'c-thumb-btn' + (idx === g8QuestIdx ? ' active' : '');
      b.innerHTML = `${icon3d(item.iconA)} <span>${item.tab}</span>`;
      b.addEventListener('click', () => { g8QuestIdx = idx; AudioFX.sfx.bubble(idx); initG8(); });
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

    const items = [...Array(q.needA).fill('A'), ...Array(q.needB).fill('B')].sort(() => Math.random() - 0.5);
    items.forEach(type => {
      const ico = type === 'A' ? q.iconA : q.iconB;
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'food-item-btn'; btn.innerHTML = icon3d(ico);

      btn.addEventListener('pointerdown', e => {
        if (btn.classList.contains('used')) return;
        e.preventDefault(); e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        startCarry({
          sourceEl: btn, html: `<div style="font-size:3rem;">${icon3d(ico)}</div>`,
          width: rect.width, height: rect.height, clientX: e.clientX, clientY: e.clientY,
          targets: [{ el: basketZone }],
          onPlace: () => {
            if (btn.classList.contains('used')) return;
            btn.classList.add('used');
            if (type === 'A') { cntA++; playVoiceClip(`num_${cntA}`, `${cntA}`, true); }
            else { cntB++; playVoiceClip(`num_${cntB}`, `${cntB}`, true); }
            AudioFX.sfx.woodSnap(cntA + cntB);
            popAnim(basketZone);
            const sp = document.createElement('span'); sp.innerHTML = icon3d(ico); inside.appendChild(sp);
            counter.innerHTML = `${icon3d(q.iconA)} ${cntA} / ${q.needA} &nbsp;&nbsp; ${icon3d(q.iconB)} ${cntB} / ${q.needB}`;
            const r = basketZone.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 16, ['sparkles', 'glowstar']);

            if (cntA >= q.needA && cntB >= q.needB) {
              setTimeout(() => {
                const nextQ = (g8QuestIdx + 1) % COUNT_QUESTS.length;
                celebrate({
                  icons: [q.iconA, q.iconB, 'bible'],
                  praiseZh: `数得真棒！${q.needA}${q.nameA}和 ${q.needB}${q.nameB}都装满啦！`,
                  verseClip: q.vClip, verseRef: q.verseRef, verseZh: q.verseZh,
                  againLabel: `换新任务给下一位 (${COUNT_QUESTS[nextQ].tab}) ➔`,
                  onAgain: () => { g8QuestIdx = nextQ; initG8(); }, backTo: 'screen-games'
                });
              }, 700);
            }
          }
        });
      });
      tray.appendChild(btn);
    });
  }
  document.getElementById('g8-reset').addEventListener('click', () => { g8QuestIdx = (g8QuestIdx + 1) % COUNT_QUESTS.length; initG8(); });

  // ==========================================================================
  // JUKEBOX, SOUND & TEACHER CONTROLS
  // ==========================================================================
  function syncJukebox() {
    const cur = AudioFX.getCurrentSong();
    document.querySelectorAll('.jukebox-song-btn').forEach(b => b.classList.toggle('playing', b.dataset.jukebox === cur));
    document.getElementById('bgmLabel').textContent = AudioFX.getBgm() ? '背景音乐：开' : '背景音乐：关';
  }
  document.getElementById('openJukeboxBtn').addEventListener('click', () => { syncJukebox(); openModal('jukebox-modal'); });
  document.getElementById('hub-jukebox-btn').addEventListener('click', () => { syncJukebox(); openModal('jukebox-modal'); });
  document.getElementById('closeJukeboxBtn').addEventListener('click', () => closeModal('jukebox-modal'));

  document.querySelectorAll('.jukebox-song-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      stopVoice();
      AudioFX.playSong(btn.dataset.jukebox, {
        onBeat(b) { if (b % 4 === 0) burstSprites(window.innerWidth * (0.25 + Math.random() * 0.5), window.innerHeight * 0.25, 6, ['music', 'sparkles']); },
        onEnd: syncJukebox
      });
      syncJukebox();
    });
  });

  document.getElementById('stopSongBtn').addEventListener('click', () => { AudioFX.stopSong(); syncJukebox(); });
  document.getElementById('bgmToggleBtn').addEventListener('click', () => { AudioFX.setBgm(!AudioFX.getBgm()); syncJukebox(); });
  document.getElementById('sfxToggleBtn').addEventListener('click', e => {
    const on = AudioFX.setSfx(!AudioFX.getSfx());
    if (!on) stopVoice();
    e.currentTarget.classList.toggle('muted', !on);
    if (on) AudioFX.sfx.bubble(4);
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
    if (!autoRead) stopVoice();
    e.currentTarget.textContent = autoRead ? '自动语音朗读：开' : '自动语音朗读：关';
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
      e.preventDefault(); AudioFX.sfx.fanfare();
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
