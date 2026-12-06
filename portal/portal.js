/* ============================================================================
   2026 VBS Unified Camp Portal Controller
   - Live Bokeh, Sunbeam & Shooting-Star Background Canvas
   - Multi-Heart & Starlight Click-Anywhere Fountain
   - Registration QR / DuitNow Payment QR / Full Poster Modal
   - Pre-wired Custom MP3 Theme Music (portal/portal-bgm.mp3) + Web Audio Chime Fallback
   ============================================================================ */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const bi = (zh, en) => `<span class="bi-stack"><span class="t-zh">${zh}</span><span class="t-en">${en}</span></span>`;

  /* ==================== WEB AUDIO SPARKLE & FALLBACK THEME MUSIC ==================== */
  const BGM_TARGET_VOL = 0.20; // Low, gentle 20% background music volume
  let audioCtx = null;
  let synthTimer = null;
  let musicPlaying = true; // Auto-on from the very start!
  let usingMp3 = true;
  let userMutedManually = false;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playBell(freq, delay = 0, dur = 0.35, vol = 0.08) {
    const c = ensureAudio();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function playHeartChime() {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const f = scale[Math.floor(Math.random() * scale.length)];
    playBell(f, 0, 0.28, 0.075);
    playBell(f * 1.25, 0.06, 0.34, 0.065);
  }

  // Warm synthesized fallback melody if portal/portal-bgm.mp3 is not yet placed
  const MELODY = [
    [523.25, 659.25, 783.99],
    [587.33, 783.99, 987.77],
    [659.25, 783.99, 1046.5],
    [523.25, 698.46, 880.0]
  ];
  let barIdx = 0;

  function startFallbackMusic() {
    stopFallbackMusic();
    const tick = () => {
      if (!musicPlaying || usingMp3) return;
      const chord = MELODY[barIdx % MELODY.length];
      barIdx++;
      chord.forEach((f, i) => playBell(f, i * 0.45, 1.1, 0.05));
    };
    tick();
    synthTimer = setInterval(tick, 2000);
  }

  function stopFallbackMusic() {
    if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
  }

  function syncMusicBtnUI(playing) {
    const btn = $('btnPortalMusic');
    const ico = $('musicIcon');
    if (btn) btn.classList.toggle('active', playing);
    if (ico) ico.textContent = playing ? '🎵' : '🔇';
  }

  function tryStartPortalBgm() {
    if (userMutedManually) return;
    const mp3 = $('portalBgmAudio');
    if (!mp3) return;
    mp3.volume = BGM_TARGET_VOL;
    mp3.play().then(() => {
      musicPlaying = true;
      usingMp3 = true;
      stopFallbackMusic();
      syncMusicBtnUI(true);
    }).catch(() => {
      // Browser waiting for first interaction; keep UI ready & auto-trigger on first tap/click
      musicPlaying = false;
      syncMusicBtnUI(false);
    });
  }

  function togglePortalMusic() {
    const mp3 = $('portalBgmAudio');

    if (musicPlaying && mp3 && !mp3.paused) {
      userMutedManually = true;
      musicPlaying = false;
      try { mp3.pause(); } catch {}
      stopFallbackMusic();
      syncMusicBtnUI(false);
      return;
    }

    userMutedManually = false;
    musicPlaying = true;
    syncMusicBtnUI(true);

    if (mp3) {
      mp3.volume = BGM_TARGET_VOL;
      mp3.play().then(() => {
        usingMp3 = true;
        stopFallbackMusic();
      }).catch(() => {
        usingMp3 = false;
        startFallbackMusic();
      });
    } else {
      startFallbackMusic();
    }
  }

  /* ==================== AMBIENT BOKEH, SUNBEAM & STARLIGHT CANVAS ==================== */
  function initBgCanvas() {
    const canvas = $('portalBgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let orbs = [];
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const cols = ['rgba(253,224,71,', 'rgba(56,189,248,', 'rgba(244,114,182,', 'rgba(52,211,153,'];
      orbs = Array.from({ length: 22 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 22 + Math.random() * 58,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.2 - Math.random() * 0.35,
        col: cols[i % cols.length],
        alpha: 0.05 + Math.random() * 0.09
      }));
      stars = Array.from({ length: 70 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.7 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        cross: i % 8 === 0
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Soft rising rainbow bokeh bubbles
      for (const o of orbs) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.y < -o.r) { o.y = H + o.r; o.x = Math.random() * W; }
        if (o.x < -o.r) o.x = W + o.r;
        if (o.x > W + o.r) o.x = -o.r;
        const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.r);
        g.addColorStop(0, `${o.col}${o.alpha})`);
        g.addColorStop(1, `${o.col}0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twinkling stars
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(254,249,195,${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.cross && a > 0.65) {
          ctx.strokeStyle = `rgba(254,240,138,${a.toFixed(2)})`;
          ctx.lineWidth = 1;
          const arm = s.r * 3.6;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y); ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm); ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ==================== CLICK-ANYWHERE MULTI-HEART BURST ==================== */
  function initClickBurst() {
    const layer = $('portalBurstLayer');
    if (!layer) return;
    const SYMBOLS = ['❤️', '💖', '💛', '💗', '🧡', '💕', '✨', '⭐', '✝️'];

    window.addEventListener('pointerdown', (e) => {
      const interactive = e.target && e.target.closest('button, a');
      const count = interactive ? 4 : 9;
      if (!interactive) {
        playHeartChime();
        const ring = document.createElement('span');
        ring.className = 'burst-ripple';
        ring.style.left = `${e.clientX}px`;
        ring.style.top = `${e.clientY}px`;
        layer.appendChild(ring);
        setTimeout(() => ring.remove(), 680);
      }

      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'burst-heart';
        p.textContent = i < Math.ceil(count * 0.75) ? SYMBOLS[i % 6] : SYMBOLS[6 + (i % 3)];
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const dist = (interactive ? 28 : 48) + Math.random() * (interactive ? 22 : 54);
        p.style.left = `${e.clientX}px`;
        p.style.top = `${e.clientY}px`;
        p.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        p.style.setProperty('--dy', `${(Math.sin(angle) * dist - 20).toFixed(1)}px`);
        p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 50)}deg`);
        p.style.setProperty('--sz', `${((interactive ? 0.95 : 1.2) + Math.random() * 0.55).toFixed(2)}rem`);
        const dur = Math.round(780 + Math.random() * 340);
        p.style.setProperty('--dur', `${dur}ms`);
        layer.appendChild(p);
        setTimeout(() => p.remove(), dur + 60);
      }
    });
  }

  /* ==================== QR CODE & POSTER MODAL ==================== */
  const QR_VIEWS = {
    register: {
      img: 'portal/qr_register.png',
      titleZh: '📝 2026 主日学圣经学校 · 在线报名二维码',
      titleEn: 'Online Camp Registration QR Code',
      capZh: '请使用手机相机或微信/浏览器扫描上方二维码填写报名表格（如有疑问欢迎致电教会：04-736 5507）。',
      capEn: 'Scan with your phone camera to open the registration form (Enquiries: +60 4-736 5507).'
    },
    payment: {
      img: 'portal/qr_payment.png',
      titleZh: '💳 报名费 RM5 · DuitNow 扫码付款',
      titleEn: 'Camp Fee RM5 · DuitNow QR Payment',
      capZh: '收款户口：ALOR SETAR CHINESE METHOD ｜ 报名费只需 RM5（含午餐与茶点），付款后请保留收据截图。',
      capEn: 'Payee: ALOR SETAR CHINESE METHOD | Camp Fee: RM5 (Lunch & Tea included). Please save your receipt.'
    },
    poster: {
      img: 'portal/poster_full.jpg',
      titleZh: '🖼️ 2026 主日学圣经学校完整招募海报',
      titleEn: '2026 VBS Official Recruitment Poster',
      capZh: '欢迎保存海报转发分享给身边的家长与小朋友，一起参加 12月10–12日 的欢乐圣经营！',
      capEn: 'Save and share this poster with friends and families for Dec 10–12, 2026!'
    }
  };

  function openQrModal(tabKey) {
    const v = QR_VIEWS[tabKey] || QR_VIEWS.register;
    $('qrModalTitle').innerHTML = bi(v.titleZh, v.titleEn);
    $('qrModalImg').src = v.img;
    $('qrDownloadLink').href = v.img;
    $('qrModalCaption').innerHTML = bi(v.capZh, v.capEn);
    document.querySelectorAll('.qr-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.qrTab === tabKey));
    $('portalQrModal').classList.remove('hidden');
    playBell(659.25, 0, 0.25, 0.08);
  }

  function init() {
    initBgCanvas();
    initClickBurst();

    // Language Switch
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const l = btn.dataset.lang;
        document.body.classList.remove('lang-zh', 'lang-both', 'lang-en');
        document.body.classList.add(`lang-${l}`);
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b === btn));
        playBell(783.99, 0, 0.2, 0.07);
      });
    });

    // Music & Fullscreen: Auto-play right at opening (20% soft BGM volume), plus instant unlock on first gesture if browser gated autoplay
    const mp3El = $('portalBgmAudio');
    if (mp3El) mp3El.volume = BGM_TARGET_VOL;
    tryStartPortalBgm();
    const unlockAutoplay = (e) => {
      if (e && e.target && e.target.closest && e.target.closest('#btnPortalMusic')) return;
      if (!userMutedManually && mp3El && mp3El.paused) {
        tryStartPortalBgm();
      }
    };
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => {
      window.addEventListener(ev, unlockAutoplay, { passive: true });
    });

    $('btnPortalMusic').addEventListener('click', togglePortalMusic);
    $('btnPortalFullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      $('btnPortalFullscreen').classList.toggle('active', on);
      $('fsIcon').textContent = on ? '🗗' : '⛶';
    });

    // QR Modal Buttons
    $('btnOpenRegQr').addEventListener('click', () => openQrModal('register'));
    $('btnOpenPayQr').addEventListener('click', () => openQrModal('payment'));
    $('btnOpenFullPoster').addEventListener('click', () => openQrModal('poster'));
    $('btnCloseQrModal').addEventListener('click', () => $('portalQrModal').classList.add('hidden'));
    $('portalQrModal').addEventListener('click', (e) => {
      if (e.target.id === 'portalQrModal') $('portalQrModal').classList.add('hidden');
    });
    document.querySelectorAll('.qr-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => openQrModal(btn.dataset.qrTab));
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
