/* ==========================================================================
   VBS 2026 Master Interactive App Engine
   - Zero raw OS emojis: 3D Clay Clipart + Custom Storybook SVGs
   - Real Interlocking Jigsaw SVG Engine (6 Unique Non-Repeating Bible Paintings)
   - Dual-Mode Forgiving Touch: Real Smooth 60fps Drag-and-Snap + Single-Tap
   - Polyphonic 4-Song Music Box + Optional Meadow BGM
   ========================================================================== */

(() => {
  'use strict';

  const { icon3d, SVG, jigsawPiecePath } = window.VBSSprites;
  const Audio = window.VBSAudio;

  let currentScreen = 'screen-home';
  let ttsEnabled = false;
  let stars = JSON.parse(localStorage.getItem('vbs2026_stars') || '[false,false,false]');

  document.addEventListener('contextmenu', e => e.preventDefault());

  // Inject custom SVG illustrations into static slots
  document.getElementById('home-cross-slot').innerHTML = SVG.goldenCross;
  document.getElementById('d1-lambs').innerHTML = SVG.fluffyLamb;
  document.getElementById('d1-kids').innerHTML = SVG.kidsPair;
  document.getElementById('d2-child').innerHTML = SVG.singleChild;
  document.getElementById('d2-jesus').innerHTML = SVG.jesus;
  document.getElementById('d2-fp-icon').innerHTML = SVG.footprints;
  document.getElementById('orn-cross-btn').innerHTML = `<span style="width:68%;height:68%;display:block;">${SVG.goldenCross}</span>`;
  document.getElementById('g5-jesus').innerHTML = SVG.jesus;
  document.getElementById('g5-lamb').innerHTML = SVG.fluffyLamb;

  function speak(text) {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 0.92;
      u.pitch = 1.08;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // ==========================================================================
  // 3D SPRITE PARTICLE FX ENGINE (Renders Real 3D Icons + Confetti Ribbons!)
  // ==========================================================================
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [];
  let fxAnim = null;

  const spriteNames = ['sparkheart', 'glowstar', 'sparkles', 'tulip', 'blossom', 'sunflower', 'music', 'butterfly'];
  const spriteCache = {};
  spriteNames.forEach(name => {
    const img = new Image();
    img.src = `icons/${name}.png`;
    spriteCache[name] = img;
  });

  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeFx);
  resizeFx();

  function burstSprites(x = window.innerWidth / 2, y = window.innerHeight * 0.38, count = 26, names = ['sparkheart', 'glowstar', 'sparkles']) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff5c77', '#ffb800', '#38b849', '#29a8f5', '#ff85a1', '#ffe066'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.8 + Math.random() * 8.5;
      const useImg = i % 2 === 0 && names && names.length;
      const sName = useImg ? names[Math.floor(Math.random() * names.length)] : null;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3.6,
        size: useImg ? (24 + Math.random() * 18) : (8 + Math.random() * 8),
        img: sName ? spriteCache[sName] : null,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        life: 1
      });
    }
    if (!fxAnim) stepFx();
  }

  function stepFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter(p => p.life > 0.03);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.26;
      p.rot += p.vrot;
      p.life -= 0.016;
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
    else {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxAnim = null;
    }
  }

  function squash(el) {
    if (!el) return;
    el.classList.remove('squash-pop');
    void el.offsetWidth;
    el.classList.add('squash-pop');
  }

  // ==========================================================================
  // REUSABLE FORGIVING DRAG-AND-SNAP + SINGLE-TAP HELPER
  // ==========================================================================
  function bindDragOrTap(el, { getTargets, snapRadius = 145, onMatch, onTapFallback }) {
    let ghost = null;
    let startX = 0, startY = 0;
    let moved = false;
    let activeId = null;

    el.addEventListener('pointerdown', e => {
      if (el.classList.contains('used') || el.classList.contains('placed')) return;
      e.preventDefault();
      Audio.ensureCtx();
      Audio.sfx.pickup();
      activeId = e.pointerId;
      el.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      moved = false;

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

      // Check proximity to valid target slots
      const targets = getTargets();
      let best = null, bestDist = Infinity;
      for (const t of targets) {
        const r = t.el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        if (d < bestDist) { bestDist = d; best = t; }
      }

      if (best && bestDist <= snapRadius) {
        onMatch(best);
      } else {
        Audio.sfx.boing();
      }
    }

    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
  }

  // ==========================================================================
  // 3-DAY STAR PROGRESS & NAVIGATION
  // ==========================================================================
  function syncStars() {
    stars.forEach((lit, idx) => {
      const s = document.getElementById(`star-${idx}`);
      if (s) s.classList.toggle('lit', !!lit);
    });
    localStorage.setItem('vbs2026_stars', JSON.stringify(stars));
  }

  function awardStar(idx) {
    stars[idx] = true;
    syncStars();
  }

  document.querySelectorAll('.star-slot').forEach(btn => {
    btn.addEventListener('pointerdown', () => {
      const i = Number(btn.dataset.star);
      stars[i] = !stars[i];
      syncStars();
      Audio.sfx.woodSnap(i + 2);
      const r = btn.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 16, ['glowstar', 'sparkles']);
    });
  });
  syncStars();

  function goScreen(id) {
    closeModal('cel-modal');
    closeModal('teacher-modal');
    stopG1();
    if (currentScreen === 'screen-day3' && id !== 'screen-day3') Audio.stopSong();

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const next = document.getElementById(id);
    if (!next) return;
    next.classList.add('active');
    currentScreen = id;
    Audio.sfx.bubble(2);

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

  // ==========================================================================
  // LIVING HOME WORLD ("No Dead Zones" — Everything Reacts!)
  // ==========================================================================
  document.addEventListener('pointerdown', e => {
    const prop = e.target.closest('[data-prop]');
    if (!prop) return;
    e.stopPropagation();
    Audio.ensureCtx();
    squash(prop);
    const kind = prop.dataset.prop;
    const r = prop.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;

    if (kind === 'sheep') { Audio.sfx.sheep(); burstSprites(cx, cy, 18, ['tulip', 'sparkheart']); }
    else if (kind === 'bird') { Audio.sfx.bird(); burstSprites(cx, cy, 18, ['music', 'sparkles']); }
    else if (kind === 'sun' || kind === 'rainbow') { Audio.sfx.sparkle(); burstSprites(cx, cy, 22, ['glowstar', 'sparkles']); }
    else { Audio.sfx.bubble(Math.floor(Math.random() * 6)); burstSprites(cx, cy, 18, ['blossom', 'tulip', 'sparkheart']); }
  });

  // Tapping empty sky/grass on Home spawns gentle flowers & notes!
  document.getElementById('home-sky-bg').addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    Audio.ensureCtx();
    const step = Math.floor((1 - e.clientY / window.innerHeight) * 7);
    Audio.sfx.bubble(Math.max(0, step));
    const isGrass = e.clientY > window.innerHeight * 0.56;
    burstSprites(e.clientX, e.clientY, 12, isGrass ? ['tulip', 'blossom', 'sunflower'] : ['glowstar', 'sparkles']);
  });

  document.getElementById('heroFrame').addEventListener('pointerdown', e => {
    Audio.ensureCtx();
    Audio.sfx.sparkle();
    burstSprites(e.clientX, e.clientY, 32, ['sparkheart', 'glowstar', 'blossom']);
  });

  // ==========================================================================
  // CELEBRATION & JUKEBOX MODALS
  // ==========================================================================
  let celAgainCallback = null;
  let celBackScreen = 'screen-home';

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  function celebrate({ icons = ['party', 'rainbow', 'sparkheart'], headline, desc, againLabel = '换下一位再玩', onAgain, backTo = 'screen-home' }) {
    document.getElementById('cel-icons').innerHTML = icons.map(n => icon3d(n)).join('');
    document.getElementById('cel-headline').textContent = headline;
    document.getElementById('cel-desc').textContent = desc;
    document.getElementById('cel-again-label').textContent = againLabel;
    celAgainCallback = onAgain;
    celBackScreen = backTo;
    openModal('cel-modal');
    Audio.sfx.fanfare();
    burstSprites(window.innerWidth / 2, window.innerHeight * 0.34, 65, ['sparkheart', 'glowstar', 'tulip', 'sparkles']);
    speak(headline);
  }

  document.getElementById('cel-again-btn').addEventListener('click', () => {
    closeModal('cel-modal');
    if (celAgainCallback) celAgainCallback();
  });

  document.getElementById('cel-back-btn').addEventListener('click', () => {
    closeModal('cel-modal');
    goScreen(celBackScreen);
  });

  // --- Music Jukebox ---
  function syncJukeboxUI() {
    const active = Audio.getCurrentSong();
    document.querySelectorAll('.jukebox-song-btn').forEach(b => {
      b.classList.toggle('playing', b.dataset.jukebox === active);
    });
    document.getElementById('bgmLabel').textContent = Audio.getBgm() ? '轻柔背景音乐：开' : '轻柔背景音乐：关';
  }

  document.getElementById('openJukeboxBtn').addEventListener('click', () => { syncJukeboxUI(); openModal('jukebox-modal'); });
  document.getElementById('hub-jukebox-btn').addEventListener('click', () => { syncJukeboxUI(); openModal('jukebox-modal'); });
  document.getElementById('closeJukeboxBtn').addEventListener('click', () => closeModal('jukebox-modal'));

  document.querySelectorAll('.jukebox-song-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.jukebox;
      Audio.playSong(key, {
        onBeat(b) {
          if (b % 4 === 0) burstSprites(window.innerWidth * (0.25 + Math.random() * 0.5), window.innerHeight * 0.25, 8, ['music', 'sparkles']);
        },
        onEnd() { syncJukeboxUI(); }
      });
      syncJukeboxUI();
    });
  });

  document.getElementById('stopSongBtn').addEventListener('click', () => {
    Audio.stopSong();
    syncJukeboxUI();
  });

  document.getElementById('bgmToggleBtn').addEventListener('click', () => {
    Audio.setBgm(!Audio.getBgm());
    syncJukeboxUI();
  });

  document.getElementById('sfxToggleBtn').addEventListener('click', e => {
    const on = Audio.setSfx(!Audio.getSfx());
    e.currentTarget.classList.toggle('muted', !on);
    if (on) Audio.sfx.bubble(4);
  });

  // ==========================================================================
  // DAY 1: CREATION & SEPARATION
  // ==========================================================================
  let d1Step = 0;
  function initDay1() {
    d1Step = 0;
    const stage = document.getElementById('d1-stage');
    stage.className = 'stage-box';
    document.getElementById('d1-stars').style.opacity = '1';
    ['d1-sun', 'd1-birds', 'd1-crown', 'd1-flowers', 'd1-lambs', 'd1-kids'].forEach(id => {
      document.getElementById(id).classList.remove('visible');
    });
    const btn = document.getElementById('d1-next-btn');
    btn.style.display = 'inline-flex';
    btn.className = 'toy-btn toy-gold center-orb-btn';
    document.getElementById('d1-orb-icon').innerHTML = icon3d('sun');
    document.getElementById('d1-orb-label').textContent = '点出太阳';
    document.getElementById('d1-badge-text').textContent = '第一天 · 点亮上帝创造的世界';
  }

  document.getElementById('d1-next-btn').addEventListener('pointerdown', e => {
    e.preventDefault();
    Audio.ensureCtx();
    const stage = document.getElementById('d1-stage');
    const btn = document.getElementById('d1-next-btn');
    const iconEl = document.getElementById('d1-orb-icon');
    const labelEl = document.getElementById('d1-orb-label');
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;

    d1Step++;
    if (d1Step === 1) {
      stage.classList.add('lit-sky');
      document.getElementById('d1-stars').style.opacity = '0';
      document.getElementById('d1-sun').classList.add('visible');
      document.getElementById('d1-birds').classList.add('visible');
      Audio.sfx.bird();
      burstSprites(cx, cy, 28, ['glowstar', 'sparkles']);
      iconEl.innerHTML = icon3d('tulip');
      labelEl.textContent = '长出花草';
      btn.className = 'toy-btn toy-green center-orb-btn';
    } else if (d1Step === 2) {
      stage.classList.add('has-meadow');
      document.getElementById('d1-flowers').classList.add('visible');
      Audio.sfx.sparkle();
      burstSprites(cx, cy, 28, ['tulip', 'blossom', 'sunflower']);
      iconEl.innerHTML = icon3d('sheep');
      labelEl.textContent = '叫出小羊';
      btn.className = 'toy-btn toy-blue center-orb-btn';
    } else if (d1Step === 3) {
      document.getElementById('d1-lambs').classList.add('visible');
      Audio.sfx.sheep();
      burstSprites(cx, cy, 26, ['sparkles', 'sparkheart']);
      iconEl.innerHTML = icon3d('sparkheart');
      labelEl.textContent = '小朋友来啦';
      btn.className = 'toy-btn toy-coral center-orb-btn';
    } else if (d1Step === 4) {
      document.getElementById('d1-kids').classList.add('visible');
      document.getElementById('d1-crown').classList.add('visible');
      Audio.sfx.fanfare();
      burstSprites(cx, cy, 50, ['sparkheart', 'glowstar', 'blossom']);
      speak('上帝创造了美丽的世界，非常爱我们！');
      iconEl.innerHTML = icon3d('raincloud');
      labelEl.textContent = '乌云来了';
      btn.className = 'toy-btn toy-blue center-orb-btn';
    } else if (d1Step === 5) {
      stage.classList.add('rift-sky');
      Audio.sfx.boing();
      document.getElementById('d1-badge-text').textContent = '哎呀！罪像大鸿沟把我们分开了，怎么过去呢？';
      btn.style.display = 'none';
      awardStar(0);
      setTimeout(() => {
        celebrate({
          icons: ['sun', 'sheep', 'sparkheart'],
          headline: '金句：上帝创造万物，非常爱我们！',
          desc: '全班拍拍手跟老师念一遍！明天我们来看谁能帮我们跨过大鸿沟～',
          againLabel: '再演一次第一天',
          onAgain: initDay1,
          backTo: 'screen-home'
        });
      }, 1700);
    }
  });
  document.getElementById('d1-reset').addEventListener('click', initDay1);

  // ==========================================================================
  // DAY 2: JESUS IS THE BRIDGE (Real Drag-and-Snap + Single-Tap!)
  // ==========================================================================
  let d2H = false, d2V = false, d2Walk = 0;

  function initDay2() {
    d2H = false; d2V = false; d2Walk = 0;
    document.getElementById('d2-placed-h').classList.remove('on');
    document.getElementById('d2-placed-v').classList.remove('on');
    document.getElementById('d2-zone').classList.remove('glow');
    const bh = document.getElementById('beam-btn-h');
    const bv = document.getElementById('beam-btn-v');
    bh.style.display = 'inline-flex'; bh.classList.remove('placed');
    bv.style.display = 'inline-flex'; bv.classList.remove('placed');
    document.getElementById('d2-step-btn').classList.remove('show');
    const child = document.getElementById('d2-child');
    child.style.left = '10%';
    child.style.bottom = '44%';
    document.getElementById('d2-badge-text').textContent = '第二天 · 拖动或点击木头搭起十字架桥';
  }

  function placeBeam(which) {
    if (which === 'h' && !d2H) {
      d2H = true;
      document.getElementById('beam-btn-h').style.display = 'none';
      document.getElementById('d2-placed-h').classList.add('on');
      Audio.sfx.woodSnap(2);
    }
    if (which === 'v' && !d2V) {
      d2V = true;
      document.getElementById('beam-btn-v').style.display = 'none';
      document.getElementById('d2-placed-v').classList.add('on');
      Audio.sfx.woodSnap(4);
    }
    const z = document.getElementById('d2-zone').getBoundingClientRect();
    burstSprites(z.left + z.width / 2, z.top + z.height / 2, 22, ['glowstar', 'sparkles']);

    if (d2H && d2V) {
      document.getElementById('d2-zone').classList.add('glow');
      document.getElementById('d2-step-btn').classList.add('show');
      document.getElementById('d2-badge-text').textContent = '金色十字架桥搭好啦！快点脚印走向耶稣！';
      Audio.sfx.fanfare();
      burstSprites(z.left + z.width / 2, z.top + z.height / 2, 48, ['glowstar', 'sparkheart', 'sparkles']);
    }
  }

  ['h', 'v'].forEach(type => {
    const btn = document.getElementById(`beam-btn-${type}`);
    bindDragOrTap(btn, {
      snapRadius: 210,
      getTargets: () => [{ el: document.getElementById('d2-zone'), type }],
      onMatch: () => placeBeam(type),
      onTapFallback: () => placeBeam(type)
    });
  });

  document.getElementById('d2-step-btn').addEventListener('pointerdown', e => {
    e.preventDefault();
    d2Walk++;
    const stops = ['27%', '43%', '58%', '73%'];
    const child = document.getElementById('d2-child');
    child.style.left = stops[Math.min(d2Walk - 1, 3)];
    squash(child);
    Audio.sfx.woodSnap(d2Walk);
    const cr = child.getBoundingClientRect();
    burstSprites(cr.left + cr.width / 2, cr.top + cr.height / 2, 16, ['sparkheart', 'sparkles']);

    if (d2Walk >= 4) {
      document.getElementById('d2-step-btn').classList.remove('show');
      squash(document.getElementById('d2-jesus'));
      awardStar(1);
      setTimeout(() => {
        celebrate({
          icons: ['rainbow', 'sparkheart', 'crown'],
          headline: '金句：耶稣是唯一的道路！',
          desc: '耶稣在十字架上为我们搭起桥梁，带我们回到天父怀抱！',
          againLabel: '再搭一次十字架桥',
          onAgain: initDay2,
          backTo: 'screen-home'
        });
      }, 650);
    }
  });
  document.getElementById('d2-reset').addEventListener('click', initDay2);

  // ==========================================================================
  // DAY 3: RUB HEART & DECORATE CHRISTMAS TREE + 3-SONG MUSIC BOX
  // ==========================================================================
  const d3Canvas = document.getElementById('d3-canvas');
  const d3Ctx = d3Canvas.getContext('2d');
  let d3Rubbing = false, d3Cleared = false, d3OrnIdx = 0, d3StrokeTick = 0;

  const xmasSpots = [
    [50, 11], [41, 30], [59, 31], [35, 50], [51, 48], [66, 51],
    [30, 70], [46, 68], [62, 71], [72, 73], [38, 80], [56, 80]
  ];

  function paintCloudCover() {
    d3Ctx.globalCompositeOperation = 'source-over';
    const grad = d3Ctx.createLinearGradient(0, 0, 0, d3Canvas.height);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(1, '#94a3b8');
    d3Ctx.fillStyle = grad;
    d3Ctx.fillRect(0, 0, d3Canvas.width, d3Canvas.height);

    // Paint fluffy decorative clouds over the cover
    d3Ctx.fillStyle = 'rgba(255,255,255,0.55)';
    [[110, 110, 52], [170, 100, 62], [240, 115, 50], [130, 250, 56], [215, 245, 60]].forEach(([x, y, r]) => {
      d3Ctx.beginPath();
      d3Ctx.arc(x, y, r, 0, Math.PI * 2);
      d3Ctx.fill();
    });

    d3Ctx.fillStyle = '#475569';
    d3Ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
    d3Ctx.textAlign = 'center';
    d3Ctx.fillText('用小手擦开灰云吧！', d3Canvas.width / 2, d3Canvas.height / 2 + 10);
  }

  function initDay3() {
    Audio.stopSong();
    d3Cleared = false;
    d3OrnIdx = 0;
    document.getElementById('d3-sub-rub').classList.add('active');
    document.getElementById('d3-sub-tree').classList.remove('active');
    document.getElementById('d3-badge-text').textContent = '第三天 · 用手指擦亮永不改变的爱心';
    document.querySelectorAll('.tree-orn-placed').forEach(n => n.remove());
    paintCloudCover();
  }

  function finishHeartRub() {
    if (d3Cleared) return;
    d3Cleared = true;
    d3Ctx.clearRect(0, 0, d3Canvas.width, d3Canvas.height);
    Audio.sfx.fanfare();
    burstSprites(window.innerWidth / 2, window.innerHeight * 0.44, 58, ['sparkheart', 'glowstar', 'sparkles']);
    document.getElementById('d3-badge-text').textContent = '哇！上帝对我们的爱永远闪亮、永不改变！';
    speak('上帝对我们的爱，永远不会改变！');
    setTimeout(() => {
      document.getElementById('d3-sub-rub').classList.remove('active');
      document.getElementById('d3-sub-tree').classList.add('active');
      document.getElementById('d3-badge-text').textContent = '第三天 · 装饰圣诞树 & 点击诗歌伴奏欢唱！';
    }, 1600);
  }

  function rubAt(clientX, clientY) {
    if (d3Cleared) return;
    const rect = d3Canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * (d3Canvas.width / rect.width);
    const y = (clientY - rect.top) * (d3Canvas.height / rect.height);
    d3Ctx.globalCompositeOperation = 'destination-out';
    d3Ctx.beginPath();
    d3Ctx.arc(x, y, 46, 0, Math.PI * 2);
    d3Ctx.fill();

    d3StrokeTick++;
    if (d3StrokeTick % 7 === 0) {
      Audio.sfx.bubble(d3StrokeTick % 8);
      burstSprites(clientX, clientY, 4, ['sparkles']);
    }
    if (d3StrokeTick % 10 === 0) {
      const px = d3Ctx.getImageData(0, 0, d3Canvas.width, d3Canvas.height).data;
      let clear = 0;
      for (let i = 3; i < px.length; i += 64) if (px[i] < 120) clear++;
      if (clear / (px.length / 64) > 0.48) finishHeartRub();
    }
  }

  d3Canvas.addEventListener('pointerdown', e => {
    Audio.ensureCtx();
    d3Rubbing = true;
    d3Canvas.setPointerCapture(e.pointerId);
    rubAt(e.clientX, e.clientY);
  });
  d3Canvas.addEventListener('pointermove', e => { if (d3Rubbing) rubAt(e.clientX, e.clientY); });
  d3Canvas.addEventListener('pointerup', () => { d3Rubbing = false; });
  document.getElementById('d3-blow-btn').addEventListener('click', finishHeartRub);

  // Place ornaments on Christmas Tree (Tap or Drag!)
  function placeOrnament(ornType, customPos = null) {
    const zone = document.getElementById('xmas-tree-zone');
    const spot = customPos || xmasSpots[d3OrnIdx % xmasSpots.length];
    d3OrnIdx++;
    const el = document.createElement('div');
    el.className = 'tree-orn-placed';
    if (Audio.isPlayingSong()) el.classList.add('dancing');
    el.innerHTML = ornType === 'cross' ? SVG.goldenCross : icon3d(ornType);
    el.style.left = `${spot[0]}%`;
    el.style.top = `${spot[1]}%`;
    zone.appendChild(el);
    Audio.sfx.woodSnap(d3OrnIdx);
    const r = zone.getBoundingClientRect();
    burstSprites(r.left + r.width * (spot[0] / 100), r.top + r.height * (spot[1] / 100), 14, ['sparkles', 'glowstar']);
  }

  document.querySelectorAll('.orn-pick-btn').forEach(btn => {
    const orn = btn.dataset.orn;
    bindDragOrTap(btn, {
      snapRadius: 240,
      getTargets: () => [{ el: document.getElementById('xmas-tree-zone') }],
      onMatch: () => placeOrnament(orn),
      onTapFallback: () => placeOrnament(orn)
    });
  });

  document.querySelectorAll('.d3-song-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const songKey = btn.dataset.song;
      awardStar(2);
      document.querySelectorAll('.tree-orn-placed').forEach(el => el.classList.add('dancing'));
      burstSprites(window.innerWidth / 2, window.innerHeight * 0.28, 45, ['music', 'glowstar', 'sparkheart']);
      Audio.playSong(songKey, {
        onBeat(b) {
          if (b % 4 === 0) {
            const z = document.getElementById('xmas-tree-zone').getBoundingClientRect();
            burstSprites(z.left + z.width * (0.2 + Math.random() * 0.6), z.top + z.height * 0.25, 8, ['music', 'sparkles']);
          }
        },
        onEnd() {
          document.querySelectorAll('.tree-orn-placed').forEach(el => el.classList.remove('dancing'));
          celebrate({
            icons: ['xmas_tree', 'sparkheart', 'bell'],
            headline: '金句：上帝的爱永不改变！',
            desc: '圣诞快乐！全班小朋友可以一起唱跳练习圣诞表演啦！',
            againLabel: '继续装饰 & 唱歌',
            onAgain: () => {},
            backTo: 'screen-home'
          });
        }
      });
    });
  });
  document.getElementById('d3-reset').addEventListener('click', initDay3);

  // ==========================================================================
  // GAME 1: TAP FALLING BLESSINGS (3D Plush Bubbles + 10-Gem Rainbow Arch)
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
    const bar = document.getElementById('g1-gem-bar');
    bar.innerHTML = Array.from({ length: 10 }, (_, i) => `<span class="g1-gem" id="g1-gem-${i}"></span>`).join('');
    const stage = document.getElementById('g1-stage');

    function spawnBubble() {
      if (currentScreen !== 'screen-g1' || g1Score >= 10) return;
      const iconName = g1Icons[Math.floor(Math.random() * g1Icons.length)];
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'g1-bubble';
      el.innerHTML = icon3d(iconName);
      const baseX = 10 + Math.random() * 78;
      const b = { el, baseX, y: -14, speed: 0.21 + Math.random() * 0.13, phase: Math.random() * Math.PI * 2 };
      el.style.left = `${baseX}%`;
      el.style.top = `-14%`;

      el.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        if (!b.el.parentNode) return;
        Audio.ensureCtx();
        const r = b.el.getBoundingClientRect();
        burstSprites(r.left + r.width / 2, r.top + r.height / 2, 22, ['blossom', 'tulip', 'sparkles', 'sparkheart']);
        b.el.remove();
        g1Bubbles = g1Bubbles.filter(x => x !== b);
        const gem = document.getElementById(`g1-gem-${g1Score}`);
        if (gem) gem.classList.add('filled');
        g1Score++;
        Audio.sfx.bubble(g1Score);

        if (g1Score >= 10) {
          stopG1();
          celebrate({
            icons: ['rainbow', 'sparkheart', 'trophy'],
            headline: '集满 10 颗！召唤出美丽大彩虹！',
            desc: '天父的恩典每天都满满地赐给我们！',
            againLabel: '换下一位小朋友接恩典',
            onAgain: initG1,
            backTo: 'screen-games'
          });
        }
      });

      stage.appendChild(el);
      g1Bubbles.push(b);
    }

    spawnBubble();
    g1SpawnTimer = setInterval(spawnBubble, 900);

    function tick() {
      for (let i = g1Bubbles.length - 1; i >= 0; i--) {
        const b = g1Bubbles[i];
        b.y += b.speed;
        b.phase += 0.03;
        const swayX = b.baseX + Math.sin(b.phase) * 2.4;
        b.el.style.top = `${b.y}%`;
        b.el.style.left = `${swayX}%`;
        if (b.y > 106) {
          b.el.remove();
          g1Bubbles.splice(i, 1);
        }
      }
      if (currentScreen === 'screen-g1') g1Raf = requestAnimationFrame(tick);
    }
    g1Raf = requestAnimationFrame(tick);
  }
  document.getElementById('g1-reset').addEventListener('click', initG1);

  // ==========================================================================
  // GAME 2: SHADOW MATCHING (8-Item Pool, Fresh Non-Repeating Deals + Drag/Tap!)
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
  let g2LastIds = [];

  function initG2() {
    // Pick 4 items prioritizing ones NOT in last round so every turn feels fresh!
    const fresh = shadowPool.filter(p => !g2LastIds.includes(p.id)).sort(() => Math.random() - 0.5);
    const rest = shadowPool.filter(p => g2LastIds.includes(p.id)).sort(() => Math.random() - 0.5);
    const deal = [...fresh, ...rest].slice(0, 4);
    g2LastIds = deal.map(d => d.id);

    const slotsEl = document.getElementById('g2-slots');
    const tokensEl = document.getElementById('g2-tokens');
    slotsEl.innerHTML = '';
    tokensEl.innerHTML = '';

    let selectedToken = null;
    let matchedCount = 0;

    function completeMatch(slotEl, tokenEl) {
      if (slotEl.classList.contains('matched')) return;
      slotEl.classList.add('matched');
      tokenEl.classList.add('used');
      tokenEl.classList.remove('selected');
      if (selectedToken === tokenEl) selectedToken = null;
      matchedCount++;
      Audio.sfx.woodSnap(matchedCount + 1);
      const r = slotEl.getBoundingClientRect();
      burstSprites(r.left + r.width / 2, r.top + r.height / 2, 24, ['glowstar', 'sparkles']);

      if (matchedCount >= deal.length) {
        setTimeout(() => celebrate({
          icons: ['glowstar', 'crown', 'clap'],
          headline: '真光点亮所有影子啦！',
          desc: '点“换下一位”会自动换一组全新的圣经图案哦！',
          againLabel: '换下一位（新图案）',
          onAgain: initG2,
          backTo: 'screen-games'
        }), 500);
      }
    }

    deal.forEach(item => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'g2-slot';
      slot.dataset.id = item.id;
      slot.innerHTML = `<span class="slot-art">${item.render()}</span>`;
      slot.addEventListener('click', () => {
        if (slot.classList.contains('matched')) return;
        if (selectedToken && selectedToken.dataset.id === item.id) {
          completeMatch(slot, selectedToken);
        } else if (!selectedToken) {
          // Ultra-forgiving for 4yo: if they tap shadow directly, guide or match if only 1 left
          const matchingToken = tokensEl.querySelector(`[data-id="${item.id}"]:not(.used)`);
          if (matchingToken) {
            squash(matchingToken);
            matchingToken.classList.add('selected');
            selectedToken = matchingToken;
            Audio.sfx.bubble(3);
          }
        } else {
          Audio.sfx.boing();
          squash(slot);
        }
      });
      slotsEl.appendChild(slot);
    });

    const shuffledTokens = [...deal].sort(() => Math.random() - 0.5);
    shuffledTokens.forEach(item => {
      const token = document.createElement('button');
      token.type = 'button';
      token.className = 'g2-token';
      token.dataset.id = item.id;
      token.innerHTML = `<span class="token-art">${item.render()}</span>`;

      bindDragOrTap(token, {
        snapRadius: 150,
        getTargets: () => {
          const targetSlot = slotsEl.querySelector(`.g2-slot[data-id="${item.id}"]:not(.matched)`);
          return targetSlot ? [{ el: targetSlot }] : [];
        },
        onMatch: ({ el }) => completeMatch(el, token),
        onTapFallback: () => {
          tokensEl.querySelectorAll('.g2-token').forEach(t => t.classList.remove('selected'));
          token.classList.add('selected');
          selectedToken = token;
        }
      });
      tokensEl.appendChild(token);
    });
  }
  document.getElementById('g2-reset').addEventListener('click', initG2);

  // ==========================================================================
  // GAME 3: 6 UNIQUE NON-REPEATING INTERLOCKING BIBLE JIGSAW PUZZLES!
  // ==========================================================================
  const PUZZLES = [
    { id: 'ark',      title: '挪亚方舟与小动物', src: 'puzzles/puzzle_01_noahs_ark.jpg' },
    { id: 'nativity', title: '小耶稣降生马槽',   src: 'puzzles/puzzle_02_nativity.jpg' },
    { id: 'shepherd', title: '好牧人耶稣抱小羊', src: 'puzzles/puzzle_03_good_shepherd.jpg' },
    { id: 'loaves',   title: '五饼二鱼的分享',   src: 'puzzles/puzzle_04_loaves_fishes.jpg' },
    { id: 'creation', title: '上帝奇妙的创造',   src: 'proposal_images/01_day1_creation.jpg' },
    { id: 'love',     title: '永不变的爱与圣诞', src: 'proposal_images/03_day3_love_christmas.jpg' }
  ];

  let g3PuzzleIdx = 0;
  let g3PieceCount = 4; // 4 (2x2) or 6 (3x2)
  let g3SolvedSet = new Set();

  function renderPuzzleThumbs() {
    const bar = document.getElementById('g3-thumbs');
    bar.innerHTML = '';
    PUZZLES.forEach((pz, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'p-thumb' + (idx === g3PuzzleIdx ? ' active' : '') + (g3SolvedSet.has(pz.id) ? ' done' : '');
      b.title = pz.title;
      b.innerHTML = `<img src="${pz.src}" alt="${pz.title}" />`;
      b.addEventListener('click', () => {
        g3PuzzleIdx = idx;
        Audio.sfx.bubble(idx);
        initG3();
      });
      bar.appendChild(b);
    });
  }

  document.querySelectorAll('[data-pieces]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-pieces]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      g3PieceCount = Number(chip.dataset.pieces);
      Audio.sfx.bubble(3);
      initG3();
    });
  });

  function initG3() {
    const pz = PUZZLES[g3PuzzleIdx];
    document.getElementById('g3-title-text').textContent = `圣经拼图 (${g3PuzzleIdx + 1}/6) · ${pz.title}`;
    renderPuzzleThumbs();

    const cols = g3PieceCount === 6 ? 3 : 2;
    const rows = 2;
    const W = 1600, H = 900;
    const cellW = W / cols, cellH = H / rows;

    // Generate deterministic complementary interlocking tabs (+1/-1) between neighbors
    const hTabs = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, (_, i) => (i % 2 === 0 ? 1 : -1)));
    const vTabs = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, (_, i) => (i % 2 === 0 ? -1 : 1)));

    const svgBoard = document.getElementById('g3-svg-board');
    const tray = document.getElementById('g3-tray');
    tray.classList.toggle('six-mode', g3PieceCount === 6);
    svgBoard.innerHTML = '';
    tray.innerHTML = '';

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    svgBoard.appendChild(defs);

    // Faint full background ghost guide on board
    const bgGhost = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    bgGhost.setAttribute('href', pz.src);
    bgGhost.setAttribute('x', '0'); bgGhost.setAttribute('y', '0');
    bgGhost.setAttribute('width', W); bgGhost.setAttribute('height', H);
    bgGhost.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    bgGhost.setAttribute('opacity', '0.23');
    svgBoard.appendChild(bgGhost);

    const piecesData = [];
    let placedCount = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const top = r === 0 ? 0 : -vTabs[r - 1][c];
        const bottom = r === rows - 1 ? 0 : vTabs[r][c];
        const left = c === 0 ? 0 : -hTabs[r][c - 1];
        const right = c === cols - 1 ? 0 : hTabs[r][c];

        const tx = c * cellW, ty = r * cellH;
        const piecePath = jigsawPiecePath(tx, ty, cellW, cellH, top, right, bottom, left);

        const clipId = `board-clip-${idx}`;
        const clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
        clip.setAttribute('id', clipId);
        const clipPathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        clipPathEl.setAttribute('d', piecePath);
        clip.appendChild(clipPathEl);
        defs.appendChild(clip);

        // Dashed puzzle outline slot on board
        const outline = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        outline.setAttribute('d', piecePath);
        outline.setAttribute('fill', 'none');
        outline.setAttribute('stroke', 'rgba(110, 70, 30, 0.5)');
        outline.setAttribute('stroke-width', '8');
        outline.setAttribute('stroke-dasharray', '18 14');
        svgBoard.appendChild(outline);

        // Revealed crisp puzzle piece group on board (hidden until snapped!)
        const placedGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        placedGroup.style.opacity = '0';
        placedGroup.style.transition = 'opacity 240ms ease';

        const imgEl = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        imgEl.setAttribute('href', pz.src);
        imgEl.setAttribute('x', '0'); imgEl.setAttribute('y', '0');
        imgEl.setAttribute('width', W); imgEl.setAttribute('height', H);
        imgEl.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        imgEl.setAttribute('clip-path', `url(#${clipId})`);

        const borderEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        borderEl.setAttribute('d', piecePath);
        borderEl.setAttribute('fill', 'none');
        borderEl.setAttribute('stroke', 'rgba(255,255,255,0.72)');
        borderEl.setAttribute('stroke-width', '6');

        placedGroup.appendChild(imgEl);
        placedGroup.appendChild(borderEl);
        svgBoard.appendChild(placedGroup);

        // Invisible HTML hit target rectangle over this board cell for accurate drag-drop snapping
        const slotDiv = document.createElement('div');
        slotDiv.style.position = 'absolute';
        slotDiv.style.left = `${(c / cols) * 100}%`;
        slotDiv.style.top = `${(r / rows) * 100}%`;
        slotDiv.style.width = `${100 / cols}%`;
        slotDiv.style.height = `${100 / rows}%`;
        slotDiv.style.pointerEvents = 'none';
        document.getElementById('g3-frame').appendChild(slotDiv);

        piecesData.push({ idx, r, c, piecePath, tx, ty, placedGroup, slotDiv });
      }
    }

    // Clean up old hit divs when re-initializing
    Array.from(document.getElementById('g3-frame').querySelectorAll('.slot-hit')).forEach(n => n.remove());
    piecesData.forEach(p => p.slotDiv.classList.add('slot-hit'));

    // Build shuffled standalone SVG jigsaw pieces in the right tray!
    const pad = Math.min(cellW, cellH) * 0.25;
    const shuffled = [...piecesData].sort(() => Math.random() - 0.5);
    shuffled.forEach(p => {
      const vx = p.tx - pad, vy = p.ty - pad;
      const vw = cellW + pad * 2, vh = cellH + pad * 2;
      const pieceClipId = `tray-clip-${g3PuzzleIdx}-${g3PieceCount}-${p.idx}-${Math.random().toString(36).slice(2, 6)}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jigsaw-piece-btn';
      btn.innerHTML = `
        <svg viewBox="${vx} ${vy} ${vw} ${vh}" width="100%" height="100%">
          <defs>
            <clipPath id="${pieceClipId}">
              <path d="${p.piecePath}" />
            </clipPath>
          </defs>
          <image href="${pz.src}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${pieceClipId})" />
          <path d="${p.piecePath}" fill="none" stroke="#ffffff" stroke-width="14" stroke-linejoin="round" />
        </svg>`;

      function snapPieceIn() {
        if (btn.classList.contains('placed')) return;
        btn.classList.add('placed');
        p.placedGroup.style.opacity = '1';
        placedCount++;
        Audio.sfx.woodSnap(placedCount);
        const sr = p.slotDiv.getBoundingClientRect();
        burstSprites(sr.left + sr.width / 2, sr.top + sr.height / 2, 22, ['glowstar', 'sparkles']);

        if (placedCount >= g3PieceCount) {
          g3SolvedSet.add(pz.id);
          renderPuzzleThumbs();
          setTimeout(() => {
            const nextIdx = (g3PuzzleIdx + 1) % PUZZLES.length;
            celebrate({
              icons: ['puzzle', 'trophy', 'rainbow'],
              headline: `《${pz.title}》拼好啦！`,
              desc: `已完成 ${g3SolvedSet.size} / ${PUZZLES.length} 幅圣经画作！点绿色按钮直接挑战下一幅全新拼图！`,
              againLabel: `下一幅：${PUZZLES[nextIdx].title} ➔`,
              onAgain: () => {
                g3PuzzleIdx = nextIdx;
                initG3();
              },
              backTo: 'screen-games'
            });
          }, 580);
        }
      }

      bindDragOrTap(btn, {
        snapRadius: 165,
        getTargets: () => [{ el: p.slotDiv }],
        onMatch: snapPieceIn,
        onTapFallback: snapPieceIn
      });

      tray.appendChild(btn);
    });
  }
  document.getElementById('g3-reset').addEventListener('click', initG3);

  // ==========================================================================
  // GAME 4: GIANT 3D MEMORY CARDS (10-Icon Pool, 6 or 8 Cards, Non-Repeating)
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
  let g4CardCount = 6;
  let g4LastIds = [];

  document.querySelectorAll('.g4-mode-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.g4-mode-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      g4CardCount = Number(chip.dataset.cards);
      Audio.sfx.bubble(4);
      initG4();
    });
  });

  function initG4() {
    const pairNeed = g4CardCount / 2;
    const fresh = memPool.filter(m => !g4LastIds.includes(m.id)).sort(() => Math.random() - 0.5);
    const rest = memPool.filter(m => g4LastIds.includes(m.id)).sort(() => Math.random() - 0.5);
    const chosen = [...fresh, ...rest].slice(0, pairNeed);
    g4LastIds = chosen.map(c => c.id);

    const deck = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
    const grid = document.getElementById('g4-grid');
    grid.classList.toggle('eight-mode', g4CardCount === 8);
    grid.innerHTML = '';

    let openCards = [];
    let lock = false;
    let matchedPairs = 0;

    deck.forEach(item => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mcard';
      card.dataset.id = item.id;
      card.innerHTML = `
        <div class="mcard-inner">
          <div class="mcard-face mcard-back">${icon3d('glowstar')}</div>
          <div class="mcard-face mcard-front"><span class="mcard-art">${item.render()}</span></div>
        </div>`;

      card.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (lock || card.classList.contains('open') || card.classList.contains('done')) return;
        Audio.ensureCtx();
        card.classList.add('open');
        Audio.sfx.bubble(openCards.length + 2);
        openCards.push(card);

        if (openCards.length === 2) {
          lock = true;
          const [a, b] = openCards;
          if (a.dataset.id === b.dataset.id) {
            a.classList.add('done');
            b.classList.add('done');
            openCards = [];
            lock = false;
            matchedPairs++;
            Audio.sfx.woodSnap(matchedPairs + 1);
            const r = b.getBoundingClientRect();
            burstSprites(r.left + r.width / 2, r.top + r.height / 2, 24, ['glowstar', 'sparkheart']);

            if (matchedPairs >= pairNeed) {
              setTimeout(() => celebrate({
                icons: ['bible', 'trophy', 'party'],
                headline: '好厉害！全部配对成功！',
                desc: '下一轮会自动洗牌换上全新的圣经图案哦！',
                againLabel: '换下一位（新图案）',
                onAgain: initG4,
                backTo: 'screen-games'
              }), 550);
            }
          } else {
            setTimeout(() => {
              Audio.sfx.boing();
              a.classList.remove('open');
              b.classList.remove('open');
              openCards = [];
              lock = false;
            }, 1000);
          }
        }
      });
      grid.appendChild(card);
    });
  }
  document.getElementById('g4-reset').addEventListener('click', initG4);

  // ==========================================================================
  // GAME 5: LOST SHEEP FINDS JESUS (Continuous Finger-Slide + Tap Flowers!)
  // ==========================================================================
  const g5Stops = [
    { x: 11, y: 71, flower: null },
    { x: 29, y: 40, flower: 'tulip' },
    { x: 48, y: 58, flower: 'sunflower' },
    { x: 68, y: 44, flower: 'blossom' },
    { x: 86, y: 35, flower: null } // Jesus!
  ];
  let g5Progress = 0;
  let g5Sliding = false;

  function initG5() {
    g5Progress = 0;
    const meadow = document.getElementById('g5-meadow');
    meadow.querySelectorAll('.g5-waypoint').forEach(n => n.remove());
    const lamb = document.getElementById('g5-lamb');
    lamb.style.left = `${g5Stops[0].x}%`;
    lamb.style.top = `${g5Stops[0].y}%`;

    g5Stops.slice(1).forEach((st, idx) => {
      const stepNum = idx + 1;
      if (st.flower) {
        const wp = document.createElement('button');
        wp.type = 'button';
        wp.className = 'g5-waypoint' + (stepNum === 1 ? ' active-next' : '');
        wp.style.left = `${st.x}%`;
        wp.style.top = `${st.y}%`;
        wp.dataset.step = stepNum;
        wp.innerHTML = icon3d(st.flower);
        wp.addEventListener('pointerdown', e => {
          e.preventDefault();
          reachG5Step(stepNum);
        });
        meadow.appendChild(wp);
      }
    });
    document.getElementById('g5-jesus').onclick = () => reachG5Step(4);
  }

  function reachG5Step(stepNum) {
    if (stepNum !== g5Progress + 1) return;
    Audio.ensureCtx();
    g5Progress = stepNum;
    const st = g5Stops[stepNum];
    const lamb = document.getElementById('g5-lamb');
    lamb.style.left = `${st.x}%`;
    lamb.style.top = `${st.y}%`;
    squash(lamb);

    const meadow = document.getElementById('g5-meadow');
    const curWp = meadow.querySelector(`.g5-waypoint[data-step="${stepNum}"]`);
    if (curWp) {
      curWp.classList.remove('active-next');
      curWp.classList.add('eaten');
    }
    const nextWp = meadow.querySelector(`.g5-waypoint[data-step="${stepNum + 1}"]`);
    if (nextWp) nextWp.classList.add('active-next');

    const mr = meadow.getBoundingClientRect();
    const px = mr.left + mr.width * (st.x / 100);
    const py = mr.top + mr.height * (st.y / 100);

    if (stepNum < 4) {
      Audio.sfx.bubble(stepNum + 2);
      burstSprites(px, py, 18, ['tulip', 'blossom', 'sparkles']);
    } else {
      Audio.sfx.sheep();
      squash(document.getElementById('g5-jesus'));
      burstSprites(px, py, 55, ['sparkheart', 'glowstar', 'sunflower']);
      setTimeout(() => celebrate({
        icons: ['sheep', 'sparkheart', 'crown'],
        headline: '咩～小羊平安回到好牧人耶稣怀抱啦！',
        desc: '无论我们走到哪里，好牧人耶稣都会寻找、保护并爱护我们！',
        againLabel: '换下一位带小羊回家',
        onAgain: initG5,
        backTo: 'screen-games'
      }), 700);
    }
  }

  // Smooth continuous finger-tracing on the meadow!
  const g5Meadow = document.getElementById('g5-meadow');
  g5Meadow.addEventListener('pointerdown', e => {
    g5Sliding = true;
    checkSlideNearNext(e.clientX, e.clientY);
  });
  g5Meadow.addEventListener('pointermove', e => {
    if (g5Sliding) checkSlideNearNext(e.clientX, e.clientY);
  });
  g5Meadow.addEventListener('pointerup', () => { g5Sliding = false; });

  function checkSlideNearNext(clientX, clientY) {
    const nextStep = g5Progress + 1;
    if (nextStep > 4) return;
    const st = g5Stops[nextStep];
    const r = g5Meadow.getBoundingClientRect();
    const tx = r.left + r.width * (st.x / 100);
    const ty = r.top + r.height * (st.y / 100);
    if (Math.hypot(clientX - tx, clientY - ty) < Math.max(85, r.width * 0.09)) {
      reachG5Step(nextStep);
    }
  }
  document.getElementById('g5-reset').addEventListener('click', initG5);

  // ==========================================================================
  // TEACHER CONSOLE & KEYBOARD SHORTCUTS
  // ==========================================================================
  let holdId = null;
  const holdBtn = document.getElementById('teacherHoldBtn');
  holdBtn.addEventListener('pointerdown', () => {
    holdId = setTimeout(() => openModal('teacher-modal'), 1400);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => {
    holdBtn.addEventListener(ev, () => clearTimeout(holdId));
  });
  document.getElementById('t-close').addEventListener('click', () => closeModal('teacher-modal'));

  document.getElementById('t-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  document.getElementById('t-tts').addEventListener('click', e => {
    ttsEnabled = !ttsEnabled;
    e.currentTarget.textContent = ttsEnabled ? '语音朗读：开' : '语音朗读：关';
  });

  document.getElementById('t-reset-stars').addEventListener('click', () => {
    stars = [false, false, false];
    syncStars();
  });

  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'h') goScreen('screen-home');
    else if (k === '1') goScreen('screen-day1');
    else if (k === '2') goScreen('screen-day2');
    else if (k === '3') goScreen('screen-day3');
    else if (k === 'g') goScreen('screen-games');
    else if (k === 'm') { syncJukeboxUI(); document.getElementById('jukebox-modal').classList.toggle('open'); }
    else if (k === 't') document.getElementById('teacher-modal').classList.toggle('open');
    else if (k === 'f') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    } else if (k === ' ') {
      e.preventDefault();
      Audio.sfx.fanfare();
      burstSprites(window.innerWidth / 2, window.innerHeight * 0.34, 65, ['sparkheart', 'glowstar', 'tulip', 'sparkles']);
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
