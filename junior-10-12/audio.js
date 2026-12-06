/* ==========================================================================
   VBS 2026 Preteen (10-12) Cinematic Web Audio Engine
   - 4 Mood-Adaptive Ambient Soundtracks (Prophecy / Nativity / Salvation / Adventure)
   - Automatic Smooth Audio Ducking during Human Voice Narration
   - Tactile Adventure & Escape Room Foley SFX (Scroll, Stamp, Lock, Veil, Tomb)
   - 15-Key Dual-Octave Worship Piano (C4..C6) + 4 Guided Challenge Songs
   ========================================================================== */

window.JuniorAudio = (() => {
  'use strict';

  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let reverbNode = null;

  let sfxOn = true;
  let bgmOn = false;
  let bgmMood = 'prophecy';
  let bgmTimer = null;
  let bgmStep = 0;
  let isDucked = false;

  // Dual-octave frequency table (C3 to C6)
  const F = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50
  };

  // 15-key White Scale C4..C6 for Game 8 Worship Piano
  const PIANO_KEYS = [
    { id: 'C4', label: 'C4', solfege: '1', freq: F.C4 },
    { id: 'D4', label: 'D4', solfege: '2', freq: F.D4 },
    { id: 'E4', label: 'E4', solfege: '3', freq: F.E4 },
    { id: 'F4', label: 'F4', solfege: '4', freq: F.F4 },
    { id: 'G4', label: 'G4', solfege: '5', freq: F.G4 },
    { id: 'A4', label: 'A4', solfege: '6', freq: F.A4 },
    { id: 'B4', label: 'B4', solfege: '7', freq: F.B4 },
    { id: 'C5', label: 'C5', solfege: '1̇', freq: F.C5 },
    { id: 'D5', label: 'D5', solfege: '2̇', freq: F.D5 },
    { id: 'E5', label: 'E5', solfege: '3̇', freq: F.E5 },
    { id: 'F5', label: 'F5', solfege: '4̇', freq: F.F5 },
    { id: 'G5', label: 'G5', solfege: '5̇', freq: F.G5 },
    { id: 'A5', label: 'A5', solfege: '6̇', freq: F.A5 },
    { id: 'B5', label: 'B5', solfege: '7̇', freq: F.B5 },
    { id: 'C6', label: 'C6', solfege: '1̈', freq: F.C6 }
  ];

  // 4 Worship Piano Challenge Songs (indices into PIANO_KEYS 0..14)
  const WORSHIP_SONGS = [
    {
      id: 'joy', zh: '《普世欢腾》', en: 'Joy to the World',
      ref: '路加福音 2:10–11', refEn: 'Luke 2:10–11',
      easy:   [7, 6, 5, 4, 3, 2, 1, 0],
      normal: [7, 6, 5, 4, 3, 2, 1, 0, 4, 5, 5, 6, 6, 7],
      hard:   [7, 6, 5, 4, 3, 2, 1, 0, 4, 5, 5, 6, 6, 7, 7, 7, 6, 5, 4, 4, 3, 2]
    },
    {
      id: 'silent', zh: '《平安夜》', en: 'Silent Night',
      ref: '以赛亚书 9:6', refEn: 'Isaiah 9:6',
      easy:   [4, 5, 4, 2, 4, 5, 4, 2],
      normal: [4, 5, 4, 2, 4, 5, 4, 2, 8, 8, 6, 7, 7, 4],
      hard:   [4, 5, 4, 2, 4, 5, 4, 2, 8, 8, 6, 7, 7, 4, 5, 5, 7, 6, 5, 4, 5, 4, 2]
    },
    {
      id: 'grace', zh: '《奇异恩典》', en: 'Amazing Grace',
      ref: '以弗所书 2:8', refEn: 'Ephesians 2:8',
      easy:   [4, 7, 9, 7, 9, 8, 7, 5, 4],
      normal: [4, 7, 9, 7, 9, 8, 7, 5, 4, 4, 7, 9, 7, 9, 8, 11],
      hard:   [4, 7, 9, 7, 9, 8, 7, 5, 4, 4, 7, 9, 7, 9, 8, 11, 9, 11, 9, 7, 4, 5, 7, 7, 5, 4]
    },
    {
      id: 'lives', zh: '《因祂活着》', en: 'Because He Lives',
      ref: '约翰福音 11:25', refEn: 'John 11:25',
      easy:   [2, 4, 7, 6, 5, 4, 2, 4],
      normal: [2, 4, 7, 6, 5, 4, 2, 4, 5, 6, 7, 8, 7, 6, 5],
      hard:   [2, 4, 7, 6, 5, 4, 2, 4, 5, 6, 7, 8, 7, 6, 5, 4, 7, 9, 8, 7, 6, 7]
    }
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;

      bgmGain = ctx.createGain();
      bgmGain.gain.value = isDucked ? 0.16 : 0.65;

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.92;

      // Lush cathedral/chamber stereo reverb impulse
      const len = Math.floor(ctx.sampleRate * 1.8);
      const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = impulse.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.7) * 0.45;
        }
      }
      reverbNode = ctx.createConvolver();
      reverbNode.buffer = impulse;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2800;

      bgmGain.connect(masterGain);
      bgmGain.connect(reverbNode);
      sfxGain.connect(masterGain);
      reverbNode.connect(lp);
      lp.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Automatic smooth ducking when human narration speaks!
  function setDucking(duck) {
    isDucked = !!duck;
    if (!ctx || !bgmGain) return;
    const t = ctx.currentTime;
    bgmGain.gain.cancelScheduledValues(t);
    bgmGain.gain.setTargetAtTime(isDucked ? 0.15 : 0.65, t, 0.18);
  }

  function playTone(freq, { type = 'triangle', delay = 0, dur = 0.55, vol = 0.16, bus = 'sfx', filterHz = 2800 } = {}) {
    if (!sfxOn && bus === 'sfx') return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    const flt = c.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(filterHz, t);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(vol * 0.3, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(bus === 'bgm' ? bgmGain : sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function playPadChord(freqs, dur = 2.6, vol = 0.045) {
    if (!bgmOn) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    freqs.forEach(freq => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const flt = c.createBiquadFilter();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      flt.type = 'lowpass';
      flt.frequency.value = 1100;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.55);
      g.gain.setValueAtTime(vol, t + dur - 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(flt);
      flt.connect(g);
      g.connect(bgmGain);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }

  // 4 Cinematic Mood Soundtracks
  const MOOD_BARS = {
    prophecy: [
      { chord: [F.D3, F.A3, F.D4, F.F4], arp: [F.D5, F.A4, F.F4, F.E4] },
      { chord: [F.C3, F.G3, F.C4, F.E4], arp: [F.C5, F.G4, F.E4, F.D4] },
      { chord: [F.A3, F.C4, F.E4, F.A4], arp: [F.A4, F.E5, F.D5, F.C5] },
      { chord: [F.D3, F.A3, F.D4, F.F4], arp: [F.F5, F.E5, F.D5, F.A4] }
    ],
    nativity: [
      { chord: [F.C3, F.G3, F.C4, F.E4], arp: [F.G5, F.E5, F.C5, F.G4] },
      { chord: [F.F3, F.A3, F.C4, F.F4], arp: [F.A5, F.F5, F.C5, F.A4] },
      { chord: [F.G3, F.B3, F.D4, F.G4], arp: [F.G5, F.D5, F.B4, F.G4] },
      { chord: [F.C3, F.G3, F.C4, F.E4], arp: [F.C6, F.G5, F.E5, F.C5] }
    ],
    salvation: [
      { chord: [F.A3, F.C4, F.E4], arp: [F.E4, F.A4, F.C5, F.B4] },
      { chord: [F.F3, F.A3, F.C4], arp: [F.F4, F.A4, F.C5, F.A4] },
      { chord: [F.G3, F.B3, F.D4], arp: [F.G4, F.B4, F.D5, F.G5] },
      { chord: [F.C3, F.G3, F.C4, F.E4], arp: [F.C5, F.E5, F.G5, F.C6] }
    ],
    adventure: [
      { chord: [F.C3, F.G3, F.C4], arp: [F.C5, F.E5, F.G5, F.E5] },
      { chord: [F.A3, F.E4, F.A4], arp: [F.A4, F.C5, F.E5, F.C5] },
      { chord: [F.F3, F.C4, F.F4], arp: [F.F4, F.A4, F.C5, F.A4] },
      { chord: [F.G3, F.D4, F.G4], arp: [F.G4, F.B4, F.D5, F.G5] }
    ]
  };

  function tickBgm() {
    if (!bgmOn) return;
    const bars = MOOD_BARS[bgmMood] || MOOD_BARS.prophecy;
    const bar = bars[bgmStep % bars.length];
    bgmStep++;
    playPadChord(bar.chord, 2.7, 0.045);
    bar.arp.forEach((freq, i) => {
      playTone(freq, { type: 'sine', delay: i * 0.62, dur: 0.9, vol: 0.055, bus: 'bgm', filterHz: 2200 });
    });
  }

  function setBgm(on) {
    bgmOn = !!on;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (bgmOn) {
      ensureCtx();
      tickBgm();
      bgmTimer = setInterval(tickBgm, 2650);
    }
    return bgmOn;
  }

  function setMood(mood) {
    if (MOOD_BARS[mood]) bgmMood = mood;
  }

  function setSfx(on) {
    sfxOn = !!on;
    return sfxOn;
  }

  // Rich Preteen Adventure & Escape Room SFX
  const sfx = {
    click() {
      playTone(F.G5, { type: 'sine', dur: 0.09, vol: 0.12 });
    },
    heartSparkle() {
      const notes = [F.C5, F.E5, F.G5, F.A5, F.C6];
      const n1 = notes[Math.floor(Math.random() * notes.length)];
      playTone(n1, { type: 'sine', dur: 0.28, vol: 0.085 });
      playTone(n1 * 1.25, { type: 'triangle', delay: 0.06, dur: 0.34, vol: 0.075 });
    },
    scrollUnfurl() {
      [F.D4, F.F4, F.A4, F.D5].forEach((n, i) => playTone(n, { type: 'triangle', delay: i * 0.055, dur: 0.35, vol: 0.11 }));
    },
    stampVerified() {
      playTone(F.C4, { type: 'triangle', dur: 0.14, vol: 0.22, filterHz: 900 });
      playTone(F.G5, { type: 'sine', delay: 0.06, dur: 0.38, vol: 0.16 });
      playTone(F.C6, { type: 'sine', delay: 0.13, dur: 0.55, vol: 0.18 });
    },
    lockClick() {
      playTone(620, { type: 'square', dur: 0.045, vol: 0.09, filterHz: 1400 });
    },
    lockUnlock() {
      [F.C5, F.E5, F.G5, F.C6].forEach((n, i) => playTone(n, { type: 'triangle', delay: i * 0.075, dur: 0.45, vol: 0.17 }));
    },
    correct(combo = 1) {
      const base = [F.C5, F.D5, F.E5, F.F5, F.G5, F.A5][Math.min(combo - 1, 5)];
      playTone(base, { type: 'sine', dur: 0.25, vol: 0.16 });
      playTone(base * 1.25, { type: 'triangle', delay: 0.08, dur: 0.4, vol: 0.15 });
    },
    wrong() {
      playTone(215, { type: 'sawtooth', dur: 0.18, vol: 0.11, filterHz: 600 });
      playTone(175, { type: 'sawtooth', delay: 0.11, dur: 0.25, vol: 0.11, filterHz: 520 });
    },
    tick() {
      playTone(880, { type: 'sine', dur: 0.04, vol: 0.06 });
    },
    veilTear() {
      playTone(F.A3, { type: 'sawtooth', dur: 0.5, vol: 0.12, filterHz: 700 });
      [F.C5, F.E5, F.G5, F.C6].forEach((n, i) => playTone(n, { type: 'sine', delay: 0.25 + i * 0.09, dur: 0.65, vol: 0.14 }));
    },
    tombRoll() {
      playTone(F.C3, { type: 'triangle', dur: 0.65, vol: 0.2, filterHz: 420 });
      [F.C4, F.E4, F.G4, F.C5, F.E5, F.G5, F.C6].forEach((n, i) => {
        playTone(n, { type: 'triangle', delay: 0.22 + i * 0.08, dur: 0.9, vol: 0.15 });
      });
    },
    fanfare() {
      const seq = [
        [F.C5, 0], [F.E5, 0.09], [F.G5, 0.18], [F.C6, 0.3], [F.G5, 0.48], [F.C6, 0.6]
      ];
      seq.forEach(([n, d]) => playTone(n, { type: 'triangle', delay: d, dur: 0.65, vol: 0.18 }));
      [F.C4, F.E4, F.G4].forEach(n => playTone(n, { type: 'sine', delay: 0.6, dur: 1.1, vol: 0.11 }));
    },
    pianoKey(keyIdx) {
      const k = PIANO_KEYS[Math.max(0, Math.min(PIANO_KEYS.length - 1, keyIdx))];
      if (!k) return;
      playTone(k.freq, { type: 'triangle', dur: 0.85, vol: 0.22, filterHz: 3200 });
      playTone(k.freq * 0.5, { type: 'sine', dur: 0.75, vol: 0.09, filterHz: 1400 });
    }
  };

  return {
    ensureCtx,
    setDucking,
    setBgm,
    getBgm: () => bgmOn,
    setMood,
    setSfx,
    getSfx: () => sfxOn,
    sfx,
    PIANO_KEYS,
    WORSHIP_SONGS
  };
})();
