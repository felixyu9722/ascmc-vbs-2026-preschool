/* ==========================================================================
   2026 主日学圣经学校（4-5岁幼儿组）童话触控互动引擎
   100% 离线运行 · Web Audio 合成音效 · 零挫败触控交互 · 老师快捷键控场
   ========================================================================== */

(() => {
  'use strict';

  // --- Global App State ---
  let currentScreen = 'screen-home';
  let soundEnabled = true;
  let ttsEnabled = false; // Default OFF so browser voice never interrupts the teacher
  let stars = JSON.parse(localStorage.getItem('vbs2026_stars') || '[false,false,false]');

  // Prevent accidental right-click / multi-touch gestures
  document.addEventListener('contextmenu', e => e.preventDefault());

  // --- Offline Web Audio Synthesizer ---
  let audioCtx = null;
  function getCtx() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, delay = 0, dur = 0.25, type = 'triangle', vol = 0.16) {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  const SFX = {
    pop(step = 0) {
      const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
      tone(scale[step % scale.length], 0, 0.22, 'sine', 0.2);
    },
    harp() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.06, 0.34, 'triangle', 0.14));
    },
    fanfare() {
      const notes = [[523.25, 0], [659.25, 0.1], [783.99, 0.2], [1046.5, 0.32], [783.99, 0.48], [1046.5, 0.6]];
      notes.forEach(([f, d]) => tone(f, d, 0.36, 'triangle', 0.18));
    },
    bird() {
      tone(1400, 0, 0.1, 'sine', 0.12);
      tone(1850, 0.11, 0.14, 'sine', 0.12);
      tone(1600, 0.26, 0.12, 'sine', 0.1);
    },
    sheep() {
      const ctx = getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, t);
      lfo.frequency.setValueAtTime(14, t);
      lfoGain.gain.setValueAtTime(22, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t); lfo.start(t);
      osc.stop(t + 0.48); lfo.stop(t + 0.48);
    },
    wobble() {
      tone(300, 0, 0.14, 'sine', 0.12);
      tone(260, 0.12, 0.18, 'sine', 0.1);
    },
    joyToTheWorld(onDone) {
      const melody = [
        [523.25, 0.00, 0.36], [493.88, 0.38, 0.26], [440.00, 0.66, 0.18], [392.00, 0.86, 0.50],
        [349.23, 1.42, 0.24], [329.63, 1.70, 0.36], [293.66, 2.10, 0.36], [261.63, 2.50, 0.60],
        [392.00, 3.20, 0.22], [440.00, 3.46, 0.50], [440.00, 4.02, 0.22], [493.88, 4.28, 0.50],
        [493.88, 4.84, 0.22], [523.25, 5.10, 0.72]
      ];
      melody.forEach(([f, d, dur]) => tone(f, d, dur, 'triangle', 0.17));
      setTimeout(() => onDone && onDone(), 5950);
    }
  };

  function speak(text) {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 0.92;
      u.pitch = 1.1;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // --- Particle FX Engine ---
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [];
  let fxLoop = null;

  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeFx);
  resizeFx();

  function burst(x = window.innerWidth / 2, y = window.innerHeight * 0.38, count = 48, emojis = null) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff5c77', '#ffb800', '#38b849', '#29a8f5', '#ff92c2', '#ffe066'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 7 + Math.random() * 9,
        color: colors[Math.floor(Math.random() * colors.length)],
        emoji: emojis ? emojis[Math.floor(Math.random() * emojis.length)] : null,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }
    if (!fxLoop) tickFx();
  }

  function tickFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter(p => p.life > 0.03);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vrot;
      p.life -= 0.016;
      fxCtx.save();
      fxCtx.globalAlpha = p.life;
      fxCtx.translate(p.x, p.y);
      if (p.emoji) {
        fxCtx.font = `${Math.round(p.size * 2.1)}px sans-serif`;
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.fillText(p.emoji, 0, 0);
      } else {
        fxCtx.rotate(p.rot);
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      fxCtx.restore();
    }
    if (particles.length) fxLoop = requestAnimationFrame(tickFx);
    else {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxLoop = null;
    }
  }

  // --- Star Progress Wall ---
  function renderStars() {
    stars.forEach((lit, idx) => {
      const el = document.getElementById(`star-${idx + 1}`);
      if (el) el.classList.toggle('lit', !!lit);
    });
    localStorage.setItem('vbs2026_stars', JSON.stringify(stars));
  }

  function earnStar(dayIndex) {
    stars[dayIndex] = true;
    renderStars();
  }

  document.querySelectorAll('.star-badge').forEach(btn => {
    btn.addEventListener('click', e => {
      const idx = Number(btn.dataset.star) - 1;
      stars[idx] = !stars[idx];
      renderStars();
      SFX.pop(idx + 2);
      const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 18, ['⭐', '✨']);
    });
  });
  renderStars();

  // --- Navigation ---
  function goScreen(id) {
    closeCelebrate();
    closeTeacher();
    stopG1();
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(id);
    if (!target) return;
    target.classList.add('active');
    currentScreen = id;
    SFX.pop(2);

    if (id === 'screen-day1') initDay1();
    if (id === 'screen-day2') initDay2();
    if (id === 'screen-day3') initDay3();
    if (id === 'screen-g1') initG1();
    if (id === 'screen-g2') initG2();
    if (id === 'screen-g3') initG3();
    if (id === 'screen-g4') initG4();
    if (id === 'screen-g5') initG5();
  }

  document.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => goScreen(btn.dataset.go));
  });

  // --- Home & Scene Easter Eggs ---
  document.addEventListener('click', e => {
    const egg = e.target.closest('[data-egg]');
    if (!egg) return;
    const type = egg.dataset.egg;
    const r = egg.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (type === 'sheep') { SFX.sheep(); burst(cx, cy, 16, ['🐑', '🌼', '💖']); }
    else if (type === 'bird') { SFX.bird(); burst(cx, cy, 16, ['🎶', '✨']); }
    else if (type === 'sun') { SFX.harp(); burst(cx, cy, 20, ['☀️', '⭐', '✨']); }
    else { SFX.pop(Math.floor(Math.random() * 6)); burst(cx, cy, 18, ['💖', '⭐', '🌸']); }
  });

  document.getElementById('heroEgg').addEventListener('click', e => {
    SFX.harp();
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 34, ['💖', '⭐', '🌸', '✨']);
  });

  document.getElementById('hub-cheer').addEventListener('click', () => {
    SFX.fanfare();
    burst(window.innerWidth / 2, window.innerHeight * 0.35, 70);
  });

  // --- Celebration & Memory Verse Modal ---
  const celModal = document.getElementById('celebrate-modal');
  let celReplayFn = null;
  let celBackTarget = 'screen-home';

  function showCelebrate({ emoji, verse, sub, onReplay, backTo = 'screen-home' }) {
    document.getElementById('cel-emoji').textContent = emoji;
    document.getElementById('cel-verse').textContent = verse;
    document.getElementById('cel-sub').textContent = sub;
    celReplayFn = onReplay;
    celBackTarget = backTo;
    celModal.classList.add('open');
    SFX.fanfare();
    burst(window.innerWidth / 2, window.innerHeight * 0.32, 85);
    speak(verse);
  }

  function closeCelebrate() {
    celModal.classList.remove('open');
  }

  document.getElementById('cel-replay').addEventListener('click', () => {
    closeCelebrate();
    if (celReplayFn) celReplayFn();
  });

  document.getElementById('cel-back').addEventListener('click', () => {
    closeCelebrate();
    goScreen(celBackTarget);
  });

  // ==========================================================================
  // DAY 1: CREATION & SEPARATION
  // ==========================================================================
  let d1Step = 0;
  function initDay1() {
    d1Step = 0;
    const stage = document.getElementById('day1-stage');
    stage.className = 'scene-stage';
    document.getElementById('day1-stars').style.opacity = '1';
    ['d1-sun', 'd1-birds', 'd1-flowers', 'd1-sheep', 'd1-kids', 'd1-light'].forEach(id => {
      document.getElementById(id).classList.remove('shown');
    });
    const btn = document.getElementById('day1-action-btn');
    btn.className = 'toy-btn toy-gold hotspot-btn';
    btn.style.display = 'inline-flex';
    document.getElementById('day1-btn-icon').textContent = '🌞';
    document.getElementById('day1-btn-text').textContent = '点出太阳';
    document.getElementById('day1-title').textContent = '第一天 · 点亮美丽的世界';
  }

  document.getElementById('day1-action-btn').addEventListener('click', e => {
    const stage = document.getElementById('day1-stage');
    const btn = document.getElementById('day1-action-btn');
    const icon = document.getElementById('day1-btn-icon');
    const txt = document.getElementById('day1-btn-text');
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;

    d1Step++;
    if (d1Step === 1) {
      stage.classList.add('sunny');
      document.getElementById('day1-stars').style.opacity = '0';
      document.getElementById('d1-sun').classList.add('shown');
      document.getElementById('d1-birds').classList.add('shown');
      SFX.bird(); burst(cx, cy, 30, ['☀️', '✨']);
      icon.textContent = '🌷'; txt.textContent = '长出花草';
      btn.className = 'toy-btn toy-green hotspot-btn';
    } else if (d1Step === 2) {
      stage.classList.add('has-grass');
      document.getElementById('d1-flowers').classList.add('shown');
      SFX.harp(); burst(cx, cy, 30, ['🌸', '🌼', '🌿']);
      icon.textContent = '🐑'; txt.textContent = '叫出小羊';
      btn.className = 'toy-btn toy-blue hotspot-btn';
    } else if (d1Step === 3) {
      document.getElementById('d1-sheep').classList.add('shown');
      SFX.sheep(); burst(cx, cy, 28, ['🐑', '💖']);
      icon.textContent = '👧'; txt.textContent = '小朋友来啦';
      btn.className = 'toy-btn toy-coral hotspot-btn';
    } else if (d1Step === 4) {
      document.getElementById('d1-kids').classList.add('shown');
      document.getElementById('d1-light').classList.add('shown');
      SFX.fanfare(); burst(cx, cy, 55, ['💖', '⭐', '🌸']);
      speak('上帝创造了美丽的世界，非常爱我们！');
      icon.textContent = '🌧️'; txt.textContent = '哎呀，乌云来了';
      btn.className = 'toy-btn toy-blue hotspot-btn';
    } else if (d1Step === 5) {
      stage.classList.add('canyon-mode');
      SFX.wobble();
      document.getElementById('day1-title').textContent = '哎呀！出现了大鸿沟，怎么过去呢？';
      btn.style.display = 'none';
      earnStar(0);
      setTimeout(() => {
        showCelebrate({
          emoji: '⭐🌞💖',
          verse: '金句：上帝爱我们！',
          sub: '全班拍拍手一起念 3 遍！明天我们来看怎么跨过大鸿沟～',
          onReplay: initDay1,
          backTo: 'screen-home'
        });
      }, 1600);
    }
  });
  document.getElementById('day1-reset').addEventListener('click', initDay1);

  // ==========================================================================
  // DAY 2: JESUS IS THE BRIDGE (Tap OR Drag)
  // ==========================================================================
  let d2PlacedH = false, d2PlacedV = false, d2WalkSteps = 0;

  function initDay2() {
    d2PlacedH = false; d2PlacedV = false; d2WalkSteps = 0;
    document.getElementById('d2-beam-h').classList.remove('placed');
    document.getElementById('d2-beam-v').classList.remove('placed');
    document.getElementById('d2-slot').classList.remove('complete');
    document.getElementById('pick-h').style.display = 'inline-flex';
    document.getElementById('pick-v').style.display = 'inline-flex';
    document.getElementById('d2-walk-btn').classList.remove('visible');
    const kid = document.getElementById('d2-kid');
    kid.style.left = '12%';
    kid.style.bottom = '45%';
    document.getElementById('day2-title').textContent = '第二天 · 搭起十字架桥梁';
  }

  function checkD2Bridge() {
    if (d2PlacedH && d2PlacedV) {
      document.getElementById('d2-slot').classList.add('complete');
      document.getElementById('d2-walk-btn').classList.add('visible');
      document.getElementById('day2-title').textContent = '耶！金色十字架搭好啦！点脚印走过去！';
      SFX.fanfare();
      burst(window.innerWidth / 2, window.innerHeight * 0.52, 55, ['✝️', '✨', '⭐']);
    }
  }

  document.getElementById('pick-h').addEventListener('click', () => {
    d2PlacedH = true;
    document.getElementById('pick-h').style.display = 'none';
    document.getElementById('d2-beam-h').classList.add('placed');
    SFX.harp();
    checkD2Bridge();
  });

  document.getElementById('pick-v').addEventListener('click', () => {
    d2PlacedV = true;
    document.getElementById('pick-v').style.display = 'none';
    document.getElementById('d2-beam-v').classList.add('placed');
    SFX.harp();
    checkD2Bridge();
  });

  document.getElementById('d2-walk-btn').addEventListener('click', () => {
    d2WalkSteps++;
    const positions = ['28%', '46%', '62%', '76%'];
    const kid = document.getElementById('d2-kid');
    kid.style.left = positions[Math.min(d2WalkSteps - 1, 3)];
    SFX.pop(d2WalkSteps + 1);
    burst(window.innerWidth * (0.25 + d2WalkSteps * 0.14), window.innerHeight * 0.45, 18, ['👣', '💖']);
    if (d2WalkSteps >= 4) {
      document.getElementById('d2-walk-btn').classList.remove('visible');
      earnStar(1);
      setTimeout(() => {
        showCelebrate({
          emoji: '✝️🤗💖',
          verse: '金句：耶稣是道路！',
          sub: '耶稣在十字架上为我们开了一条路，带我们回到上帝身边！',
          onReplay: initDay2,
          backTo: 'screen-home'
        });
      }, 650);
    }
  });
  document.getElementById('day2-reset').addEventListener('click', initDay2);

  // ==========================================================================
  // DAY 3: SCRATCH UNCHANGING LOVE & DECORATE CHRISTMAS TREE
  // ==========================================================================
  const scratchCanvas = document.getElementById('scratch-canvas');
  const sCtx = scratchCanvas.getContext('2d');
  let scratching = false, scratchCleared = false, ornCount = 0, d3MusicPlaying = false;

  const treeSpots = [
    [50, 14], [42, 34], [58, 36], [36, 54], [52, 52], [65, 56],
    [32, 72], [48, 70], [64, 73], [40, 82], [58, 82], [50, 42]
  ];

  function initDay3() {
    scratchCleared = false;
    ornCount = 0;
    document.getElementById('d3-phase-scratch').classList.add('active');
    document.getElementById('d3-phase-tree').classList.remove('active');
    document.getElementById('day3-title').textContent = '第三天 · 擦亮永不变的爱心';
    document.querySelectorAll('.placed-ornament').forEach(el => el.remove());

    // Paint soft grey cloud dust layer
    sCtx.globalCompositeOperation = 'source-over';
    sCtx.fillStyle = '#cbd5e1';
    sCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    sCtx.fillStyle = '#94a3b8';
    sCtx.font = 'bold 28px sans-serif';
    sCtx.textAlign = 'center';
    sCtx.fillText('☁️ 用手指擦一擦 ☁️', scratchCanvas.width / 2, scratchCanvas.height / 2);
  }

  function revealHeart() {
    if (scratchCleared) return;
    scratchCleared = true;
    sCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    SFX.fanfare();
    burst(window.innerWidth / 2, window.innerHeight * 0.45, 65, ['❤️', '✨', '⭐']);
    document.getElementById('day3-title').textContent = '哇！上帝的爱闪闪发光，永不改变！';
    speak('上帝对我们的爱，永远不会改变！');
    setTimeout(() => {
      document.getElementById('d3-phase-scratch').classList.remove('active');
      document.getElementById('d3-phase-tree').classList.add('active');
      document.getElementById('day3-title').textContent = '第三天 · 装饰圣诞树 & 普世欢腾';
    }, 1500);
  }

  function scratchAt(clientX, clientY) {
    if (scratchCleared) return;
    const rect = scratchCanvas.getBoundingClientRect();
    const x = (clientX - rect.left) * (scratchCanvas.width / rect.width);
    const y = (clientY - rect.top) * (scratchCanvas.height / rect.height);
    sCtx.globalCompositeOperation = 'destination-out';
    sCtx.beginPath();
    sCtx.arc(x, y, 42, 0, Math.PI * 2);
    sCtx.fill();

    // Estimate cleared ratio sparsely
    if (Math.random() < 0.25) {
      const data = sCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
      let transparent = 0;
      for (let i = 3; i < data.length; i += 64) {
        if (data[i] < 128) transparent++;
      }
      if (transparent / (data.length / 64) > 0.52) revealHeart();
    }
  }

  scratchCanvas.addEventListener('pointerdown', e => {
    scratching = true;
    scratchCanvas.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
    SFX.pop(Math.floor(Math.random() * 5));
  });
  scratchCanvas.addEventListener('pointermove', e => {
    if (scratching) scratchAt(e.clientX, e.clientY);
  });
  scratchCanvas.addEventListener('pointerup', () => { scratching = false; });
  document.getElementById('d3-rub-help').addEventListener('click', revealHeart);

  document.querySelectorAll('.ornament-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const spot = treeSpots[ornCount % treeSpots.length];
      ornCount++;
      const el = document.createElement('span');
      el.className = 'placed-ornament';
      el.textContent = btn.dataset.orn;
      el.style.left = `${spot[0]}%`;
      el.style.top = `${spot[1]}%`;
      document.getElementById('tree-area').appendChild(el);
      SFX.pop(ornCount);
      const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 14, ['✨', '⭐']);
    });
  });

  document.getElementById('d3-music-btn').addEventListener('click', () => {
    if (d3MusicPlaying) return;
    d3MusicPlaying = true;
    earnStar(2);
    document.querySelectorAll('.placed-ornament').forEach(el => el.classList.add('twinkle'));
    burst(window.innerWidth / 2, window.innerHeight * 0.3, 60, ['🎄', '⭐', '🎶', '❤️']);
    SFX.joyToTheWorld(() => {
      d3MusicPlaying = false;
      document.querySelectorAll('.placed-ornament').forEach(el => el.classList.remove('twinkle'));
      showCelebrate({
        emoji: '🎄❤️🎶',
        verse: '金句：上帝的爱永不改变！',
        sub: '全班起立，准备圣诞节表演练习吧！',
        onReplay: initDay3,
        backTo: 'screen-home'
      });
    });
  });
  document.getElementById('day3-reset').addEventListener('click', initDay3);

  // ==========================================================================
  // GAME 1: TAP FALLING BLESSINGS (Collect 10 -> Rainbow!)
  // ==========================================================================
  let g1Count = 0, g1Timer = null, g1Anim = null, g1Items = [];

  function stopG1() {
    if (g1Timer) { clearInterval(g1Timer); g1Timer = null; }
    if (g1Anim) { cancelAnimationFrame(g1Anim); g1Anim = null; }
    g1Items.forEach(it => it.el.remove());
    g1Items = [];
  }

  function initG1() {
    stopG1();
    g1Count = 0;
    document.getElementById('g1-meter').textContent = '💖 0 / 10';
    const stage = document.getElementById('g1-stage');
    const icons = ['💖', '⭐', '🎁', '🌸', '🌈'];

    function spawn() {
      if (currentScreen !== 'screen-g1' || g1Count >= 10) return;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'falling-item';
      el.textContent = icons[Math.floor(Math.random() * icons.length)];
      const x = 10 + Math.random() * 80;
      const item = { el, x, y: -12, speed: 0.22 + Math.random() * 0.14 };
      el.style.left = `${x}%`;
      el.style.top = `-12%`;
      el.addEventListener('pointerdown', e => {
        e.stopPropagation();
        if (!item.el.parentNode) return;
        const r = item.el.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 22, ['🌸', '✨', '💖']);
        item.el.remove();
        g1Items = g1Items.filter(i => i !== item);
        g1Count++;
        SFX.pop(g1Count);
        document.getElementById('g1-meter').textContent = `💖 ${g1Count} / 10`;
        if (g1Count >= 10) {
          stopG1();
          showCelebrate({
            emoji: '🌈💖⭐',
            verse: '集满 10 颗！点亮大彩虹！',
            sub: '上帝的恩典满满的！全班一起拍拍手！',
            onReplay: initG1,
            backTo: 'screen-games'
          });
        }
      });
      stage.appendChild(el);
      g1Items.push(item);
    }

    spawn();
    g1Timer = setInterval(spawn, 950);

    function step() {
      for (let i = g1Items.length - 1; i >= 0; i--) {
        const it = g1Items[i];
        it.y += it.speed;
        it.el.style.top = `${it.y}%`;
        if (it.y > 106) {
          it.el.remove();
          g1Items.splice(i, 1);
        }
      }
      if (currentScreen === 'screen-g1') g1Anim = requestAnimationFrame(step);
    }
    g1Anim = requestAnimationFrame(step);
  }
  document.getElementById('g1-reset').addEventListener('click', initG1);

  // ==========================================================================
  // GAME 2: SHADOW MATCHING (Tap-to-Match, Zero Fail)
  // ==========================================================================
  let g2Selected = null, g2Matched = 0;

  function initG2() {
    g2Selected = null; g2Matched = 0;
    const pairs = [
      { id: 'bible', icon: '📖' },
      { id: 'cross', icon: '✝️' },
      { id: 'tree', icon: '🎄' }
    ];
    const shuffled = [...pairs].sort(() => Math.random() - 0.5);
    const sRow = document.getElementById('g2-shadows');
    const cRow = document.getElementById('g2-choices');
    sRow.innerHTML = ''; cRow.innerHTML = '';

    pairs.forEach(p => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'shadow-slot';
      slot.dataset.id = p.id;
      slot.innerHTML = `<span class="sil-icon">${p.icon}</span>`;
      slot.addEventListener('click', () => {
        if (slot.classList.contains('matched')) return;
        // Forgiving: if nothing selected yet, auto-match if kid directly taps shadow!
        if (!g2Selected || g2Selected.dataset.id === p.id) {
          const choiceBtn = g2Selected || cRow.querySelector(`[data-id="${p.id}"]`);
          slot.classList.add('matched');
          if (choiceBtn) choiceBtn.classList.add('used');
          if (g2Selected) g2Selected.classList.remove('selected');
          g2Selected = null;
          g2Matched++;
          SFX.harp();
          const r = slot.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, 26, ['✨', '⭐']);
          if (g2Matched >= 3) {
            setTimeout(() => showCelebrate({
              emoji: '🌟📖✝️',
              verse: '全部配对成功！',
              sub: '耶稣是世界的光，照亮黑暗！',
              onReplay: initG2,
              backTo: 'screen-games'
            }), 500);
          }
        } else {
          SFX.wobble();
        }
      });
      sRow.appendChild(slot);
    });

    shuffled.forEach(p => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-choice';
      btn.dataset.id = p.id;
      btn.textContent = p.icon;
      btn.addEventListener('click', () => {
        if (btn.classList.contains('used')) return;
        cRow.querySelectorAll('.color-choice').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        g2Selected = btn;
        SFX.pop(2);
      });
      cRow.appendChild(btn);
    });
  }
  document.getElementById('g2-reset').addEventListener('click', initG2);

  // ==========================================================================
  // GAME 3: 4-PIECE GIANT JIGSAW PUZZLE (2 Switchable Watercolor Pictures)
  // ==========================================================================
  const puzzleImgs = ['proposal_images/00_home_hero.jpg', 'proposal_images/02_day2_cross_bridge.jpg'];
  let g3ImgIdx = 0, g3Placed = 0;

  function initG3() {
    g3Placed = 0;
    const imgUrl = puzzleImgs[g3ImgIdx];
    const board = document.getElementById('g3-board');
    const tray = document.getElementById('g3-tray');
    board.innerHTML = ''; tray.innerHTML = '';

    const coords = [
      { id: 0, pos: '0% 0%' },
      { id: 1, pos: '100% 0%' },
      { id: 2, pos: '0% 100%' },
      { id: 3, pos: '100% 100%' }
    ];

    coords.forEach(c => {
      const slot = document.createElement('div');
      slot.className = 'puzzle-slot';
      slot.dataset.slot = c.id;
      slot.innerHTML = `<div class="puzzle-img-slice" style="background-image:url('${imgUrl}'); background-position:${c.pos}; opacity:0.18;"></div>`;
      board.appendChild(slot);
    });

    const shuffled = [...coords].sort(() => Math.random() - 0.5);
    shuffled.forEach(c => {
      const piece = document.createElement('button');
      piece.type = 'button';
      piece.className = 'puzzle-piece';
      piece.innerHTML = `<div class="puzzle-img-slice" style="background-image:url('${imgUrl}'); background-position:${c.pos};"></div>`;
      piece.addEventListener('click', () => {
        if (piece.classList.contains('placed')) return;
        piece.classList.add('placed');
        const targetSlot = board.querySelector(`[data-slot="${c.id}"]`);
        targetSlot.classList.add('filled');
        targetSlot.firstElementChild.style.opacity = '1';
        g3Placed++;
        SFX.harp();
        const r = targetSlot.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 24, ['⭐', '✨']);
        if (g3Placed >= 4) {
          setTimeout(() => showCelebrate({
            emoji: '🧩🎉💖',
            verse: '拼图完成啦！太棒了！',
            sub: '上帝的救赎计划就像拼图一样，每一块都刚刚好！',
            onReplay: initG3,
            backTo: 'screen-games'
          }), 550);
        }
      });
      tray.appendChild(piece);
    });
  }
  document.getElementById('g3-reset').addEventListener('click', initG3);
  document.getElementById('g3-switch').addEventListener('click', () => {
    g3ImgIdx = (g3ImgIdx + 1) % puzzleImgs.length;
    initG3();
    SFX.pop(4);
  });

  // ==========================================================================
  // GAME 4: 6-CARD GIANT MEMORY FLIP
  // ==========================================================================
  let g4Flipped = [], g4Lock = false, g4PairsFound = 0;

  function initG4() {
    g4Flipped = []; g4Lock = false; g4PairsFound = 0;
    const pool = ['✝️', '📖', '❤️', '🐑', '🎄', '⭐'].sort(() => Math.random() - 0.5).slice(0, 3);
    const deck = [...pool, ...pool].sort(() => Math.random() - 0.5);
    const grid = document.getElementById('g4-grid');
    grid.innerHTML = '';

    deck.forEach(sym => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mem-card';
      card.dataset.sym = sym;
      card.innerHTML = `
        <div class="mem-inner">
          <div class="mem-face mem-back">⭐</div>
          <div class="mem-face mem-front">${sym}</div>
        </div>`;
      card.addEventListener('click', () => {
        if (g4Lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        card.classList.add('flipped');
        SFX.pop(g4Flipped.length + 1);
        g4Flipped.push(card);

        if (g4Flipped.length === 2) {
          g4Lock = true;
          const [a, b] = g4Flipped;
          if (a.dataset.sym === b.dataset.sym) {
            a.classList.add('matched');
            b.classList.add('matched');
            g4Flipped = [];
            g4Lock = false;
            g4PairsFound++;
            SFX.harp();
            burst(window.innerWidth / 2, window.innerHeight * 0.45, 28, ['✨', '💖']);
            if (g4PairsFound >= 3) {
              setTimeout(() => showCelebrate({
                emoji: '🃏🌟🎉',
                verse: '全班记忆力第一名！',
                sub: '所有圣经图案都找到好朋友啦！',
                onReplay: initG4,
                backTo: 'screen-games'
              }), 550);
            }
          } else {
            setTimeout(() => {
              SFX.wobble();
              a.classList.remove('flipped');
              b.classList.remove('flipped');
              g4Flipped = [];
              g4Lock = false;
            }, 1050);
          }
        }
      });
      grid.appendChild(card);
    });
  }
  document.getElementById('g4-reset').addEventListener('click', initG4);

  // ==========================================================================
  // GAME 5: LOST SHEEP FINDS JESUS (Tap Flower OR Slide Along Path!)
  // ==========================================================================
  let g5Step = 0;
  const g5Points = [
    { x: 11, y: 70, icon: '🐑' },
    { x: 32, y: 40, icon: '🌼' },
    { x: 52, y: 58, icon: '🌸' },
    { x: 70, y: 46, icon: '🌷' },
    { x: 86, y: 36, icon: '🤗' }
  ];

  function initG5() {
    g5Step = 0;
    const wrap = document.getElementById('g5-wrap');
    wrap.querySelectorAll('.g5-node').forEach(n => n.remove());
    const sheep = document.getElementById('g5-sheep');
    sheep.style.left = `${g5Points[0].x}%`;
    sheep.style.top = `${g5Points[0].y}%`;

    g5Points.slice(1).forEach((pt, idx) => {
      const targetIdx = idx + 1;
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'g5-node' + (targetIdx === 1 ? ' next-target' : '');
      node.style.left = `${pt.x}%`;
      node.style.top = `${pt.y}%`;
      node.textContent = pt.icon;
      node.dataset.step = targetIdx;

      const advance = () => {
        if (targetIdx !== g5Step + 1) return;
        g5Step = targetIdx;
        sheep.style.left = `${pt.x}%`;
        sheep.style.top = `${pt.y}%`;
        node.classList.remove('next-target');
        if (targetIdx < 4) node.classList.add('collected');
        const nextNode = wrap.querySelector(`[data-step="${targetIdx + 1}"]`);
        if (nextNode) nextNode.classList.add('next-target');

        const r = node.getBoundingClientRect();
        if (targetIdx < 4) {
          SFX.pop(targetIdx + 2);
          burst(r.left + r.width / 2, r.top + r.height / 2, 18, ['🌸', '✨']);
        } else {
          SFX.sheep();
          burst(r.left + r.width / 2, r.top + r.height / 2, 60, ['💖', '🐑', '⭐']);
          setTimeout(() => showCelebrate({
            emoji: '🐑🤗💖',
            verse: '咩～小羊回到耶稣怀抱啦！',
            sub: '耶稣爱每一只迷路的小羊，亲自把我们带回家！',
            onReplay: initG5,
            backTo: 'screen-games'
          }), 700);
        }
      };

      node.addEventListener('pointerdown', advance);
      node.addEventListener('pointerenter', e => {
        if (e.buttons === 1 || e.pointerType === 'touch') advance();
      });
      wrap.appendChild(node);
    });
  }
  document.getElementById('g5-reset').addEventListener('click', initG5);

  // ==========================================================================
  // SOUND TOGGLE, TEACHER PANEL (2s Long-Press) & KEYBOARD SHORTCUTS
  // ==========================================================================
  document.getElementById('soundToggleBtn').addEventListener('click', e => {
    soundEnabled = !soundEnabled;
    e.currentTarget.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled) SFX.pop(4);
  });

  const teacherModal = document.getElementById('teacher-modal');
  function openTeacher() { teacherModal.classList.add('open'); }
  function closeTeacher() { teacherModal.classList.remove('open'); }

  let holdTimer = null;
  const teacherBtn = document.getElementById('teacherHoldBtn');
  teacherBtn.addEventListener('pointerdown', () => {
    holdTimer = setTimeout(openTeacher, 1800);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => {
    teacherBtn.addEventListener(ev, () => clearTimeout(holdTimer));
  });
  document.getElementById('t-close').addEventListener('click', closeTeacher);

  document.getElementById('t-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  document.getElementById('t-tts').addEventListener('click', e => {
    ttsEnabled = !ttsEnabled;
    e.currentTarget.textContent = ttsEnabled ? '🗣️ 语音朗读：开' : '🗣️ 语音朗读：关';
  });

  document.getElementById('t-clear-stars').addEventListener('click', () => {
    stars = [false, false, false];
    renderStars();
  });

  // Teacher Fast Keyboard Shortcuts (Laptop + HDMI Classroom Control)
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'h') goScreen('screen-home');
    else if (k === '1') goScreen('screen-day1');
    else if (k === '2') goScreen('screen-day2');
    else if (k === '3') goScreen('screen-day3');
    else if (k === 'g') goScreen('screen-games');
    else if (k === 't') teacherModal.classList.toggle('open');
    else if (k === 'f') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    } else if (k === ' ') {
      e.preventDefault();
      SFX.fanfare();
      burst(window.innerWidth / 2, window.innerHeight * 0.32, 75);
    } else if (k === 'r') {
      if (currentScreen === 'screen-day1') initDay1();
      else if (currentScreen === 'screen-day2') initDay2();
      else if (currentScreen === 'screen-day3') initDay3();
      else if (currentScreen === 'screen-g1') initG1();
      else if (currentScreen === 'screen-g2') initG2();
      else if (currentScreen === 'screen-g3') initG3();
      else if (currentScreen === 'screen-g4') initG4();
      else if (currentScreen === 'screen-g5') initG5();
    }
  });
})();
