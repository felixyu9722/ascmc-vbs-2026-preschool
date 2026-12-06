/* ==========================================================================
   VBS 2026 Studio-Grade Polyphonic Music Box & Organic Toy Sound Engine
   100% Offline Web Audio API:
   - Stereo Algorithmic Room Reverb (ConvolverNode)
   - Multi-Timbral Voices: Celesta Music Box, Warm Harp, Wooden Marimba, Bass
   - 4 Full Sunday School Songs (Melody + Chords + Bassline + Beat Callback)
   - Optional Gentle Meadow Background Music Loop (Pok Pok / Storybook style)
   - Organic Preschool Foley SFX (Water Bubble Pop, Wood Puzzle Snap, Lamb, Bird)
   ========================================================================== */

window.VBSAudio = (() => {
  'use strict';

  let ctx = null;
  let masterGain = null;
  let reverbNode = null;
  let dryGain = null;
  let wetGain = null;

  let sfxEnabled = true;
  let bgmEnabled = false;
  let bgmTimer = null;
  let songTimers = [];
  let currentSongId = null;

  // Standard pitch frequencies (Hz)
  const N = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.88;

      dryGain = ctx.createGain();
      dryGain.gain.value = 0.78;

      wetGain = ctx.createGain();
      wetGain.gain.value = 0.34;

      // Build lush 1.5s stereo impulse response for warm music-box room acoustics
      const len = Math.floor(ctx.sampleRate * 1.45);
      const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const decay = Math.pow(1 - i / len, 2.8);
          data[i] = (Math.random() * 2 - 1) * decay * 0.55;
        }
      }
      reverbNode = ctx.createConvolver();
      reverbNode.buffer = impulse;

      // Warm low-pass on reverb tail
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3400;

      dryGain.connect(masterGain);
      reverbNode.connect(lp);
      lp.connect(wetGain);
      wetGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function out(node, useReverb = true) {
    node.connect(dryGain);
    if (useReverb && reverbNode) node.connect(reverbNode);
  }

  // --- Instrument 1: Celesta / Music Box Bell ---
  function celesta(freq, delay = 0, dur = 0.65, vol = 0.18) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const t = c.currentTime + delay;

    // Warm fundamental
    const osc1 = c.createOscillator();
    const g1 = c.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.012);
    g1.gain.exponentialRampToValueAtTime(vol * 0.32, t + dur * 0.45);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc1.connect(g1);
    out(g1, true);
    osc1.start(t);
    osc1.stop(t + dur + 0.04);

    // Delicate bell overtone (2x & 3x harmonic ping)
    const osc2 = c.createOscillator();
    const g2 = c.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, t);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.28, t + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.24, dur * 0.5));
    osc2.connect(g2);
    out(g2, true);
    osc2.start(t);
    osc2.stop(t + Math.min(0.26, dur * 0.55));
  }

  // --- Instrument 2: Warm Acoustic Harp Pluck ---
  function harp(freq, delay = 0, dur = 0.85, vol = 0.11) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const t = c.currentTime + delay;

    const osc = c.createOscillator();
    const flt = c.createBiquadFilter();
    const g = c.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 4.2, t);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.4, t + dur * 0.7);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(flt);
    flt.connect(g);
    out(g, true);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function harpChord(freqs, delay = 0, dur = 1.0, vol = 0.085, strum = 0.035) {
    freqs.forEach((f, idx) => harp(f, delay + idx * strum, dur, vol));
  }

  // --- Instrument 3: Soft Warm Bass ---
  function bass(freq, delay = 0, dur = 0.8, vol = 0.14) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    out(g, false);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  // --- Instrument 4: Wooden Marimba / Toy Block ---
  function marimba(freq, delay = 0, dur = 0.28, vol = 0.2) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const t = c.currentTime + delay;

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.02, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.025);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(g);
    out(g, true);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  // ==========================================================================
  // ORGANIC PRESCHOOL FOLEY SFX
  // ==========================================================================
  const sfx = {
    // Organic water-droplet bubble pop
    bubble(step = 0) {
      if (!sfxEnabled) return;
      const c = ensureCtx();
      if (!c) return;
      const scale = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];
      const target = scale[step % scale.length];
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(target * 0.52, t);
      osc.frequency.exponentialRampToValueAtTime(target, t + 0.065);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      osc.connect(g);
      out(g, true);
      osc.start(t);
      osc.stop(t + 0.21);
    },

    // Tactile pickup sound when child touches a puzzle piece / beam
    pickup() {
      marimba(N.E5, 0, 0.14, 0.14);
      marimba(N.G5, 0.04, 0.16, 0.12);
    },

    // Satisfying wooden puzzle / block magnetic snap!
    woodSnap(step = 0) {
      const roots = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6];
      const f = roots[step % roots.length];
      marimba(f * 0.5, 0, 0.09, 0.22);
      celesta(f, 0.03, 0.42, 0.18);
      celesta(f * 1.5, 0.09, 0.48, 0.15);
    },

    // Fairy wind-chime sweep
    sparkle() {
      [N.C5, N.E5, N.G5, N.A5, N.C6, N.E6].forEach((f, i) => {
        celesta(f, i * 0.055, 0.55, 0.13);
      });
    },

    // Gentle spring boing for non-matches (never harsh!)
    boing() {
      if (!sfxEnabled) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.09);
      osc.frequency.exponentialRampToValueAtTime(270, t + 0.22);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(g);
      out(g, false);
      osc.start(t);
      osc.stop(t + 0.27);
    },

    // Sweet songbird warble
    bird() {
      if (!sfxEnabled) return;
      const c = ensureCtx();
      if (!c) return;
      [[1350, 1850, 0], [1500, 2100, 0.13], [1750, 1450, 0.27]].forEach(([f1, f2, d]) => {
        const t = c.currentTime + d;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f1, t);
        osc.frequency.exponentialRampToValueAtTime(f2, t + 0.09);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        osc.connect(g);
        out(g, true);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    },

    // Cute warm lamb "Baa~"
    sheep() {
      if (!sfxEnabled) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoG = c.createGain();
      const flt = c.createBiquadFilter();
      const g = c.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(370, t);
      osc.frequency.linearRampToValueAtTime(325, t + 0.42);

      lfo.frequency.setValueAtTime(15, t);
      lfoG.gain.setValueAtTime(20, t);
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);

      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(920, t);
      flt.Q.value = 2.2;

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);

      osc.connect(flt);
      flt.connect(g);
      out(g, true);
      osc.start(t); lfo.start(t);
      osc.stop(t + 0.48); lfo.stop(t + 0.48);
    },

    // Grand warm storybook celebration fanfare!
    fanfare() {
      harpChord([N.C4, N.E4, N.G4, N.C5], 0, 1.1, 0.09);
      bass(N.C3, 0, 1.0, 0.15);
      const notes = [
        [N.C5, 0.00, 0.25], [N.E5, 0.10, 0.25], [N.G5, 0.20, 0.28],
        [N.C6, 0.32, 0.45], [N.G5, 0.50, 0.22], [N.C6, 0.64, 0.85]
      ];
      notes.forEach(([f, d, dur]) => celesta(f, d, dur, 0.19));
      harpChord([N.F4, N.A4, N.C5, N.F5], 0.32, 0.8, 0.08);
      harpChord([N.C4, N.E4, N.G4, N.C5, N.E5], 0.64, 1.3, 0.1);
    },

    // Delicate fairy heart twinkle when child taps any blank area!
    heartTwinkle() {
      const pool = [N.C6, N.D6, N.E6, N.G5, N.A5];
      const n1 = pool[Math.floor(Math.random() * pool.length)];
      const n2 = pool[Math.floor(Math.random() * pool.length)];
      celesta(n1, 0, 0.32, 0.075);
      celesta(n2, 0.07, 0.38, 0.065);
    },

    // 8-Key Playable Rainbow Star Piano (Do Re Mi Fa Sol La Ti High-Do!)
    pianoStar(idx = 0) {
      const scale = [N.C5, N.D5, N.E5, N.F5, N.G5, N.A5, N.B5, N.C6];
      const lowScale = [N.C4, N.D4, N.E4, N.F4, N.G4, N.A4, N.B4, N.C5];
      const i = Math.max(0, Math.min(7, idx));
      celesta(scale[i], 0, 0.78, 0.24);
      harp(lowScale[i], 0, 0.85, 0.13);
    }
  };

  // ==========================================================================
  // 4 FULL POLYPHONIC SUNDAY SCHOOL SONGS (Melody + Chords + Bassline)
  // ==========================================================================
  const C_MAJ = [N.C4, N.E4, N.G4];
  const F_MAJ = [N.F4, N.A4, N.C5];
  const G_MAJ = [N.D4, N.G4, N.B4];
  const AM_MIN = [N.C4, N.E4, N.A4];

  const SONGS = {
    // 1. 《耶稣爱我》(Jesus Loves Me) — Warm & Sweet
    jesusLovesMe: {
      title: '《耶稣爱我》',
      bpm: 104,
      melody: [
        // 耶稣爱我我知道 (G E E D E G G)
        [N.G5, 0, 1], [N.E5, 1, 1], [N.E5, 2, 1], [N.D5, 3, 1],
        [N.E5, 4, 1], [N.G5, 5, 1], [N.G5, 6, 2],
        // 因有圣经告诉我 (A A C6 A A G G)
        [N.A5, 8, 1], [N.A5, 9, 1], [N.C6, 10, 1], [N.A5, 11, 1],
        [N.A5, 12, 1], [N.G5, 13, 1], [N.G5, 14, 2],
        // 凡小孩子主牧养 (G E E D E G G)
        [N.G5, 16, 1], [N.E5, 17, 1], [N.E5, 18, 1], [N.D5, 19, 1],
        [N.E5, 20, 1], [N.G5, 21, 1], [N.G5, 22, 2],
        // 我虽软弱主刚强 (A A G C5 E D C)
        [N.A5, 24, 1], [N.A5, 25, 1], [N.G5, 26, 1], [N.C5, 27, 1],
        [N.E5, 28, 1], [N.D5, 29, 1], [N.C5, 30, 2],
        // 副歌：主耶稣爱我 (G E G A C6)
        [N.G5, 32, 1.5], [N.E5, 33.5, 0.5], [N.G5, 34, 1], [N.A5, 35, 1], [N.C6, 36, 3],
        // 主耶稣爱我 (G E C5 D E D)
        [N.G5, 40, 1.5], [N.E5, 41.5, 0.5], [N.C5, 42, 1], [N.D5, 43, 1], [N.E5, 44, 1], [N.D5, 45, 3],
        // 主耶稣爱我，有圣经告诉我 (G E G A C6 A G C5 E D C5)
        [N.G5, 48, 1.5], [N.E5, 49.5, 0.5], [N.G5, 50, 1], [N.A5, 51, 1], [N.C6, 52, 2], [N.A5, 54, 1],
        [N.G5, 56, 1], [N.C5, 57, 1], [N.E5, 58, 1], [N.D5, 59, 1], [N.C5, 60, 3.5]
      ],
      chords: [
        [C_MAJ, N.C3, 0], [C_MAJ, N.C3, 4], [F_MAJ, N.F3, 8], [C_MAJ, N.C3, 12],
        [C_MAJ, N.C3, 16], [C_MAJ, N.C3, 20], [F_MAJ, N.F3, 24], [G_MAJ, N.G3, 28], [C_MAJ, N.C3, 30],
        [C_MAJ, N.C3, 32], [F_MAJ, N.F3, 36], [C_MAJ, N.C3, 40], [G_MAJ, N.G3, 44],
        [C_MAJ, N.C3, 48], [F_MAJ, N.F3, 52], [C_MAJ, N.G3, 56], [G_MAJ, N.G3, 58], [C_MAJ, N.C3, 60]
      ],
      totalBeats: 64
    },

    // 2. 《普世欢腾》(Joy to the World) — Festive & Bright
    joyToTheWorld: {
      title: '《普世欢腾》',
      bpm: 112,
      melody: [
        // 普世欢腾救主下降 (C6 B5 A5 G5 F5 E5 D5 C5)
        [N.C6, 0, 2], [N.B5, 2, 1.5], [N.A5, 3.5, 0.5], [N.G5, 4, 3], [N.F5, 7, 1],
        [N.E5, 8, 2], [N.D5, 10, 2], [N.C5, 12, 3],
        // 全地接祂为王 (G5 A5 A5 B5 B5 C6)
        [N.G5, 15, 1], [N.A5, 16, 3], [N.A5, 19, 1], [N.B5, 20, 3], [N.B5, 23, 1], [N.C6, 24, 3],
        // 万心为主预备地方 (C6 C6 B5 A5 G5 G5 F5 E5)
        [N.C6, 27, 1], [N.C6, 28, 1], [N.B5, 29, 1], [N.A5, 30, 1], [N.G5, 31, 1],
        [N.G5, 32, 1.5], [N.F5, 33.5, 0.5], [N.E5, 34, 1],
        [N.C6, 35, 1], [N.C6, 36, 1], [N.B5, 37, 1], [N.A5, 38, 1], [N.G5, 39, 1],
        [N.G5, 40, 1.5], [N.F5, 41.5, 0.5], [N.E5, 42, 1],
        // 宇宙万物歌唱 (E5 E5 E5 E5 E5 F5 G5 F5 E5 D5 D5 D5 D5 E5 F5 E5 D5 C5 C6 A5 G5 F5 E5 F5 E5 D5 C5)
        [N.E5, 43, 1], [N.E5, 44, 1], [N.E5, 45, 1], [N.E5, 46, 1], [N.E5, 47, 0.5], [N.F5, 47.5, 0.5], [N.G5, 48, 3],
        [N.F5, 51, 0.5], [N.E5, 51.5, 0.5], [N.D5, 52, 1], [N.D5, 53, 1], [N.D5, 54, 1], [N.D5, 55, 0.5], [N.E5, 55.5, 0.5], [N.F5, 56, 3],
        [N.E5, 59, 0.5], [N.D5, 59.5, 0.5], [N.C5, 60, 1], [N.C6, 61, 2], [N.A5, 63, 1],
        [N.G5, 64, 1.5], [N.F5, 65.5, 0.5], [N.E5, 66, 1], [N.F5, 67, 1], [N.E5, 68, 2], [N.D5, 70, 2], [N.C5, 72, 4]
      ],
      chords: [
        [C_MAJ, N.C3, 0], [G_MAJ, N.G3, 4], [C_MAJ, N.C3, 8], [G_MAJ, N.G3, 10], [C_MAJ, N.C3, 12],
        [F_MAJ, N.F3, 16], [G_MAJ, N.G3, 20], [C_MAJ, N.C3, 24],
        [C_MAJ, N.C3, 28], [G_MAJ, N.G3, 32], [C_MAJ, N.C3, 36], [G_MAJ, N.G3, 40],
        [C_MAJ, N.C3, 44], [C_MAJ, N.C3, 48], [G_MAJ, N.G3, 52], [G_MAJ, N.G3, 56],
        [C_MAJ, N.C3, 60], [F_MAJ, N.F3, 64], [G_MAJ, N.G3, 68], [C_MAJ, N.C3, 72]
      ],
      totalBeats: 76
    },

    // 3. 《平安夜》(Silent Night) — Gentle Lullaby 3/4
    silentNight: {
      title: '《平安夜》',
      bpm: 92,
      melody: [
        [N.G5, 0, 1.5], [N.A5, 1.5, 0.5], [N.G5, 2, 1], [N.E5, 3, 3],
        [N.G5, 6, 1.5], [N.A5, 7.5, 0.5], [N.G5, 8, 1], [N.E5, 9, 3],
        [N.D6, 12, 2], [N.D6, 14, 1], [N.B5, 15, 3],
        [N.C6, 18, 2], [N.C6, 20, 1], [N.G5, 21, 3],
        [N.A5, 24, 2], [N.A5, 26, 1], [N.C6, 27, 1.5], [N.B5, 28.5, 0.5], [N.A5, 29, 1],
        [N.G5, 30, 1.5], [N.A5, 31.5, 0.5], [N.G5, 32, 1], [N.E5, 33, 3],
        [N.A5, 36, 2], [N.A5, 38, 1], [N.C6, 39, 1.5], [N.B5, 40.5, 0.5], [N.A5, 41, 1],
        [N.G5, 42, 1.5], [N.A5, 43.5, 0.5], [N.G5, 44, 1], [N.E5, 45, 3],
        [N.D6, 48, 2], [N.D6, 50, 1], [N.F5, 51, 1.5], [N.D5, 52.5, 0.5], [N.B4, 53, 1],
        [N.C5, 54, 3], [N.E5, 57, 3],
        [N.C5, 60, 1.5], [N.G4, 61.5, 0.5], [N.E4, 62, 1], [N.G4, 63, 1.5], [N.F4, 64.5, 0.5], [N.D4, 65, 1],
        [N.C4, 66, 4]
      ],
      chords: [
        [C_MAJ, N.C3, 0], [C_MAJ, N.C3, 6], [G_MAJ, N.G3, 12], [C_MAJ, N.C3, 18],
        [F_MAJ, N.F3, 24], [C_MAJ, N.C3, 30], [F_MAJ, N.F3, 36], [C_MAJ, N.C3, 42],
        [G_MAJ, N.G3, 48], [C_MAJ, N.C3, 54], [G_MAJ, N.G3, 60], [C_MAJ, N.C3, 66]
      ],
      totalBeats: 70
    },

    // 4. 《小星星赞美天父》(Little Star Praise) — Super Familiar for 4yo!
    littleStar: {
      title: '《小星星赞美歌》',
      bpm: 108,
      melody: [
        [N.C5, 0, 1], [N.C5, 1, 1], [N.G5, 2, 1], [N.G5, 3, 1], [N.A5, 4, 1], [N.A5, 5, 1], [N.G5, 6, 2],
        [N.F5, 8, 1], [N.F5, 9, 1], [N.E5, 10, 1], [N.E5, 11, 1], [N.D5, 12, 1], [N.D5, 13, 1], [N.C5, 14, 2],
        [N.G5, 16, 1], [N.G5, 17, 1], [N.F5, 18, 1], [N.F5, 19, 1], [N.E5, 20, 1], [N.E5, 21, 1], [N.D5, 22, 2],
        [N.G5, 24, 1], [N.G5, 25, 1], [N.F5, 26, 1], [N.F5, 27, 1], [N.E5, 28, 1], [N.E5, 29, 1], [N.D5, 30, 2],
        [N.C5, 32, 1], [N.C5, 33, 1], [N.G5, 34, 1], [N.G5, 35, 1], [N.A5, 36, 1], [N.A5, 37, 1], [N.G5, 38, 2],
        [N.F5, 40, 1], [N.F5, 41, 1], [N.E5, 42, 1], [N.E5, 43, 1], [N.D5, 44, 1], [N.D5, 45, 1], [N.C5, 46, 2.5]
      ],
      chords: [
        [C_MAJ, N.C3, 0], [F_MAJ, N.F3, 4], [C_MAJ, N.C3, 6],
        [F_MAJ, N.F3, 8], [C_MAJ, N.C3, 10], [G_MAJ, N.G3, 12], [C_MAJ, N.C3, 14],
        [C_MAJ, N.C3, 16], [F_MAJ, N.F3, 18], [C_MAJ, N.C3, 20], [G_MAJ, N.G3, 22],
        [C_MAJ, N.C3, 24], [F_MAJ, N.F3, 26], [C_MAJ, N.C3, 28], [G_MAJ, N.G3, 30],
        [C_MAJ, N.C3, 32], [F_MAJ, N.F3, 36], [C_MAJ, N.C3, 38],
        [F_MAJ, N.F3, 40], [C_MAJ, N.C3, 42], [G_MAJ, N.G3, 44], [C_MAJ, N.C3, 46]
      ],
      totalBeats: 49
    }
  };

  function stopSong() {
    songTimers.forEach(t => clearTimeout(t));
    songTimers = [];
    currentSongId = null;
  }

  function playSong(songKey, { onBeat, onEnd } = {}) {
    stopSong();
    const song = SONGS[songKey];
    if (!song) return;
    ensureCtx();
    currentSongId = songKey;

    const secPerBeat = 60 / song.bpm;

    // Schedule melody notes in chunks via setTimeout so stopSong() can cleanly cancel mid-song!
    song.melody.forEach(([freq, beat, len]) => {
      const ms = beat * secPerBeat * 1000;
      const tid = setTimeout(() => {
        if (currentSongId !== songKey) return;
        celesta(freq, 0, Math.max(0.32, len * secPerBeat * 0.95), 0.19);
        if (onBeat) onBeat(beat);
      }, ms);
      songTimers.push(tid);
    });

    song.chords.forEach(([triad, bassFreq, beat]) => {
      const ms = beat * secPerBeat * 1000;
      const tid = setTimeout(() => {
        if (currentSongId !== songKey) return;
        harpChord(triad, 0, secPerBeat * 3.2, 0.085, 0.04);
        bass(bassFreq, 0, secPerBeat * 2.8, 0.13);
      }, ms);
      songTimers.push(tid);
    });

    const endId = setTimeout(() => {
      if (currentSongId === songKey) {
        currentSongId = null;
        if (onEnd) onEnd();
      }
    }, song.totalBeats * secPerBeat * 1000 + 350);
    songTimers.push(endId);
  }

  // ==========================================================================
  // GENTLE MEADOW AMBIENT BACKGROUND LOOP (Optional Toggle)
  // ==========================================================================
  const bgmProgression = [
    { chord: [N.C4, N.E4, N.G4, N.C5], melody: [N.E5, N.G5, N.A5, N.G5] },
    { chord: [N.F4, N.A4, N.C5, N.E5], melody: [N.A5, N.G5, N.E5, N.C5] },
    { chord: [N.D4, N.G4, N.B4, N.D5], melody: [N.D5, N.E5, N.G5, N.A5] },
    { chord: [N.C4, N.E4, N.G4, N.C5], melody: [N.G5, N.E5, N.D5, N.C5] }
  ];
  let bgmBar = 0;

  function tickBgm() {
    if (!bgmEnabled || !sfxEnabled || currentSongId) return;
    const bar = bgmProgression[bgmBar % bgmProgression.length];
    bgmBar++;
    harpChord(bar.chord, 0, 2.2, 0.038, 0.08);
    bar.melody.forEach((f, idx) => {
      if (Math.random() > 0.2) celesta(f, idx * 0.68, 0.75, 0.045);
    });
  }

  function setBgm(on) {
    bgmEnabled = on;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (bgmEnabled) {
      ensureCtx();
      tickBgm();
      bgmTimer = setInterval(tickBgm, 2800);
    }
    return bgmEnabled;
  }

  function setSfx(on) {
    sfxEnabled = on;
    if (!sfxEnabled) stopSong();
    return sfxEnabled;
  }

  return {
    ensureCtx,
    sfx,
    SONGS,
    playSong,
    stopSong,
    isPlayingSong: () => !!currentSongId,
    getCurrentSong: () => currentSongId,
    setBgm,
    getBgm: () => bgmEnabled,
    setSfx,
    getSfx: () => sfxEnabled
  };
})();
