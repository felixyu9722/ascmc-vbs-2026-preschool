/* ============================================================================
   Chronicles of Salvation (10–12 Preteen Edition) — Complete Interactive Engine
   Alor Setar Chinese Methodist Church · 2026 VBS
   - Strict Stacked Bilingual UI (Chinese Line 1, English Line 2 Everywhere)
   - Cosmic Nebula, Astrolabe & Shooting-Star Canvas + 12 Scene Visual FX Overlays
   - 8 Gamified Visual Preteen Bible Quests (Easy / Normal / Hard)
   - Offline Bundled ZH/EN MP3 Narration + Personal Badges + Classroom Team PK
   ============================================================================ */
(() => {
  'use strict';

  const STORAGE_KEY = 'ascmc_vbs2026_junior_v1';

  /* ==================== PERSISTENT STATE ==================== */
  const defaultState = {
    lang: 'both',         // 'zh' | 'both' | 'en'
    speed: 1.0,           // 0.85 | 1.0 | 1.15
    difficulty: 'normal', // 'easy' | 'normal' | 'hard'
    xp: 0,
    completedScenes: [],
    clearedGames: [],
    badges: [],
    explorerName: '',
    faithResponse: '',
    pkTeamCount: 4,
    teams: [
      { id: 't1', name: '🔥 红队 Red', score: 0, color: '#ef4444' },
      { id: 't2', name: '🌊 蓝队 Blue', score: 0, color: '#38bdf8' },
      { id: 't3', name: '⚡ 金队 Gold', score: 0, color: '#f5b841' },
      { id: 't4', name: '🌿 绿队 Green', score: 0, color: '#10b981' }
    ]
  };

  let state = loadState();
  let currentView = 'home';
  let currentDay = 1;
  let currentSceneIdx = 0;
  let activeGameId = null;
  let activeGameTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        teams: Array.isArray(parsed.teams) && parsed.teams.length === 4 ? parsed.teams : structuredClone(defaultState.teams)
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  /* ==================== HELPERS (STACKED BILINGUAL!) ==================== */
  const $ = (id) => document.getElementById(id);
  const bi = (zh, en) => `<span class="bi-stack"><span class="t-zh">${zh}</span><span class="t-en">${en}</span></span>`;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let toastTimer = null;
  function showToast(zh, en) {
    const el = $('toastBanner');
    if (!el) return;
    el.innerHTML = bi(zh, en || zh);
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function clearGameTimer() {
    if (activeGameTimer) {
      clearInterval(activeGameTimer);
      activeGameTimer = null;
    }
  }

  /* ==================== OFFLINE BILINGUAL VOICE PLAYER ==================== */
  const VoicePlayer = (() => {
    let audioEl = null;
    let queue = [];
    let speaking = false;
    let onStateChange = null;

    function stop() {
      queue = [];
      speaking = false;
      if (audioEl) {
        try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
        audioEl = null;
      }
      if (window.JuniorAudio) window.JuniorAudio.setDucking(false);
      if (onStateChange) onStateChange(false);
    }

    function playNext(onDone) {
      if (!queue.length) {
        speaking = false;
        if (window.JuniorAudio) window.JuniorAudio.setDucking(false);
        if (onStateChange) onStateChange(false);
        if (onDone) onDone();
        return;
      }
      const src = queue.shift();
      const a = new Audio(src);
      audioEl = a;
      a.playbackRate = state.speed || 1.0;
      a.onended = () => {
        if (audioEl !== a) return;
        setTimeout(() => playNext(onDone), 220);
      };
      a.onerror = () => {
        if (audioEl !== a) return;
        playNext(onDone);
      };
      a.play().catch(() => {
        speaking = false;
        if (window.JuniorAudio) window.JuniorAudio.setDucking(false);
        if (onStateChange) onStateChange(false);
      });
    }

    function play(clipId, onDone) {
      stop();
      if (!clipId) return;
      if (state.lang === 'zh') {
        queue = [`voices/zh/${clipId}.mp3`];
      } else if (state.lang === 'en') {
        queue = [`voices/en/${clipId}.mp3`];
      } else {
        queue = [`voices/zh/${clipId}.mp3`, `voices/en/${clipId}.mp3`];
      }
      speaking = true;
      if (window.JuniorAudio) window.JuniorAudio.setDucking(true);
      if (onStateChange) onStateChange(true);
      playNext(onDone);
    }

    return {
      play,
      stop,
      isSpeaking: () => speaking,
      setListener: (fn) => { onStateChange = fn; },
      applySpeed: (rate) => { if (audioEl) audioEl.playbackRate = rate; }
    };
  })();

  /* ==================== BADGES & XP SYSTEM ==================== */
  const BADGES = [
    { id: 'b_day1', icon: '📜', zh: '预言守望者', en: 'Prophecy Watcher' },
    { id: 'b_day2', icon: '⭐', zh: '伯利恒星光使者', en: 'Bethlehem Star Seeker' },
    { id: 'b_day3', icon: '🌅', zh: '复活清晨见证人', en: 'Resurrection Witness' },
    { id: 'b_g1',   icon: '🔍', zh: '预言侦探', en: 'Prophecy Detective' },
    { id: 'b_g2',   icon: '⏳', zh: '时光守护者', en: 'Chronos Keeper' },
    { id: 'b_g3',   icon: '🏆', zh: '圣经知识达人', en: 'Bible Quiz Champion' },
    { id: 'b_g4',   icon: '🔐', zh: '密室解码专家', en: 'Vault Codebreaker' },
    { id: 'b_g5',   icon: '✍️', zh: '古卷抄写员', en: 'Scroll Scribe' },
    { id: 'b_g6',   icon: '🗺️', zh: '圣地大探险家', en: 'Holy Land Navigator' },
    { id: 'b_g7',   icon: '⚖️', zh: '真理辨明者', en: 'Truth Discerner' },
    { id: 'b_g8',   icon: '🎹', zh: '敬拜乐手', en: 'Worship Musician' },
    { id: 'b_master', icon: '👑', zh: '救赎蓝图大师', en: 'Salvation Blueprint Master' }
  ];

  function grantXp(amount, badgeId) {
    state.xp += amount;
    let newBadge = null;
    if (badgeId && !state.badges.includes(badgeId)) {
      state.badges.push(badgeId);
      newBadge = BADGES.find(b => b.id === badgeId);
    }
    const hasAllDays = ['b_day1', 'b_day2', 'b_day3'].every(b => state.badges.includes(b));
    if (hasAllDays && state.clearedGames.length >= 5 && !state.badges.includes('b_master')) {
      state.badges.push('b_master');
    }
    saveState();
    updateHudProgress();
    if (newBadge) {
      if (window.JuniorAudio) window.JuniorAudio.sfx.fanfare();
      showToast(`🏅 解锁新勋章：${newBadge.icon} ${newBadge.zh} (+${amount} XP)`, `Unlocked Badge: ${newBadge.icon} ${newBadge.en} (+${amount} XP)`);
    }
  }

  function markSceneDone(sceneId) {
    if (!state.completedScenes.includes(sceneId)) {
      state.completedScenes.push(sceneId);
      let dayBadge = null;
      const d = sceneId.slice(0, 2);
      const allFour = [`${d}_1`, `${d}_2`, `${d}_3`, `${d}_4`].every(id => state.completedScenes.includes(id));
      if (allFour) dayBadge = d === 'd1' ? 'b_day1' : d === 'd2' ? 'b_day2' : 'b_day3';
      grantXp(40, dayBadge);
      if (!dayBadge) showToast('✨ 探索任务完成！+40 XP', 'Scene Quest Completed! +40 XP');
    }
    saveState();
    updateHudProgress();
    renderStoryStepper();
    const doneBadge = $('sceneDoneBadge');
    if (doneBadge) doneBadge.classList.remove('hidden');
  }

  function markGameCleared(gameId, xpGain = 80) {
    if (!state.clearedGames.includes(gameId)) state.clearedGames.push(gameId);
    grantXp(xpGain, `b_${gameId}`);
    renderGamesHub();
  }

  function getRank() {
    const count = state.badges.length;
    if (count >= 10) return { zh: '救赎蓝图大师', en: 'Master Chronicler' };
    if (count >= 6)  return { zh: '资深圣经侦探', en: 'Senior Detective' };
    if (count >= 3)  return { zh: '时光卷轴探险家', en: 'Scroll Explorer' };
    return { zh: '见习探险员', en: 'Rookie Explorer' };
  }

  function updateHudProgress() {
    $('hudBadgeCount').textContent = `${state.badges.length}/12`;
    $('hudXpCount').textContent = `${state.xp} XP`;
    for (let d = 1; d <= 3; d++) {
      const done = [1, 2, 3, 4].filter(n => state.completedScenes.includes(`d${d}_${n}`)).length;
      const pill = $(`homeProgDay${d}`);
      if (pill) pill.textContent = `${done}/4`;
    }
  }

  /* ==================== 3-DAY 12-SCENE CURRICULUM DATA ==================== */
  const DAYS_DATA = {
    1: {
      chip: 'DAY 1 · BC 4000–400',
      mood: 'prophecy',
      zh: '旧约预言：救主诞生的千年蓝图',
      en: 'Old Testament: Prophecies of the Coming Messiah',
      scenes: [
        {
          id: 'd1_1',
          img: 'images/d1_1_eden_promise.jpg',
          verseClip: 'v_gen3_15',
          kickerZh: '第一天 · 第 1 站 ｜ 约主前 4000 年',
          kickerEn: 'DAY 1 · STATION 1 | CREATION ERA',
          titleZh: '伊甸园的第一道曙光',
          titleEn: 'The First Promise in Eden',
          refZh: '创世记 3:15',
          refEn: 'Genesis 3:15',
          bodyZh: '当人类违背上帝、黑暗笼罩世界的那一刻，上帝并没有放弃人类！祂立刻发出了整本圣经第一个救赎预言：「女人的后裔要伤蛇的头！」这就像电影开头埋下的终极伏笔——救主降临的蓝图，从创世记就正式启动了。',
          bodyEn: 'The very moment sin brought darkness into the world, God did not abandon humanity! He spoke the Bible’s first rescue promise: “The offspring of the woman will crush the serpent’s head!” God’s salvation blueprint began right in Genesis.',
          otRef: '创世记 3:15 · Genesis 3:15',
          otZh: '「女人的后裔要伤你的头，你要伤他的脚跟。」',
          otEn: '“He will crush your head, and you will strike his heel.”',
          ntRef: '加拉太书 4:4 · Galatians 4:4',
          ntZh: '「及至时候满足，神就差遣祂的儿子，为女子所生……」',
          ntEn: '“When the set time had fully come, God sent His Son, born of a woman...”',
          teacherZh: '思考题：为什么上帝在人类刚犯罪时，不是立刻毁灭世界，而是立刻给出「女人的后裔」这个救赎应许？这让你看见上帝怎样的性情？',
          teacherEn: 'Discussion: Why did God immediately give a rescue promise instead of giving up on humanity? What does this show about God’s character?',
          missionZh: '互动任务：点击拨开 3 道黑暗封印，点亮创世记的第一道救赎曙光！',
          missionEn: 'Mission: Tap all 3 dark seals to reveal the first light of Genesis 3:15!'
        },
        {
          id: 'd1_2',
          img: 'images/d1_2_isaiah_scroll.jpg',
          verseClip: 'v_isa9_6',
          kickerZh: '第一天 · 第 2 站 ｜ 主前约 700 年',
          kickerEn: 'DAY 1 · STATION 2 | ~700 BC',
          titleZh: '以赛亚古卷：以马内利与四尊称',
          titleEn: 'Isaiah’s Scroll: Immanuel & Four Royal Titles',
          refZh: '以赛亚书 7:14 · 9:6',
          refEn: 'Isaiah 7:14 & 9:6',
          bodyZh: '在耶稣降生前整整七百年，先知以赛亚在圣灵感动下写下两句震撼人心的预言：救主将由童女所生，名叫「以马内利」（神与我们同在），而且祂虽以婴孩降生，却拥有四个超越凡人的君王尊称！',
          bodyEn: 'Seven hundred years before Jesus was born, Prophet Isaiah wrote two astonishing prophecies: a virgin will bear a son named “Immanuel” (God with us), and this child will carry four royal divine titles!',
          otRef: '以赛亚书 9:6 · Isaiah 9:6',
          otZh: '「因有一婴孩为我们而生，有一子赐给我们……祂名称为奇妙策士、全能的神、永在的父、和平的君。」',
          otEn: '“For to us a child is born, to us a son is given... Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace.”',
          ntRef: '马太福音 1:23 · Matthew 1:23',
          ntZh: '「必有童女怀孕生子，人要称祂的名为以马内利。（以马内利翻出来就是神与我们同在。）」',
          ntEn: '“The virgin will conceive and give birth to a son, and they will call Him Immanuel (which means ‘God with us’).”',
          teacherZh: '思考题：以赛亚预言的四个尊称中，在面对考试压力或孤单害怕时，哪一个尊称最能带给你安慰？为什么？',
          teacherEn: 'Discussion: Out of Isaiah’s four titles, which one comforts you most when you face exams, pressure, or fear? Why?',
          missionZh: '互动任务：逐一点亮以赛亚古卷中的 4 大尊称与「以马内利」！',
          missionEn: 'Mission: Tap to unlock all 4 Royal Titles & Immanuel on Isaiah’s Scroll!'
        },
        {
          id: 'd1_3',
          img: 'images/d1_3_bethlehem_hills.jpg',
          verseClip: 'v_mic5_2',
          kickerZh: '第一天 · 第 3 站 ｜ 主前约 700 年',
          kickerEn: 'DAY 1 · STATION 3 | ~700 BC',
          titleZh: '弥迦书精准坐标：锁定伯利恒',
          titleEn: 'Micah’s Pinpoint Radar: Bethlehem',
          refZh: '弥迦书 5:2',
          refEn: 'Micah 5:2',
          bodyZh: '古代以色列有上百座城镇，大君王通常出生在首都王宫。然而先知弥迦却提前七百年用 GPS 般的精准度，点名救主会出生在犹大一个不起眼的小村庄——伯利恒（意为「粮仓之家」）！',
          bodyEn: 'Kings are usually born in grand royal palaces. Yet 700 years ahead of time, Prophet Micah pinpointed the Messiah’s exact birthplace: not the capital Jerusalem, but the humble little village of Bethlehem (“House of Bread”)!',
          otRef: '弥迦书 5:2 · Micah 5:2',
          otZh: '「伯利恒以法他啊，你在犹大诸城中为小，将来必有一位从你那里出来，在以色列中为我作掌权的。」',
          otEn: '“But you, Bethlehem Ephrathah, though you are small among the clans of Judah, out of you will come for Me one who will be ruler over Israel.”',
          ntRef: '马太福音 2:1 · Matthew 2:1',
          ntZh: '「当希律王的时候，耶稣生在犹太的伯利恒。」',
          ntEn: '“Jesus was born in Bethlehem in Judea, during the time of King Herod.”',
          teacherZh: '思考题：上帝为什么拣选不起眼的小城伯利恒，而不是豪华的耶路撒冷王宫？这提醒我们上帝看重什么？',
          teacherEn: 'Discussion: Why did God choose humble Bethlehem instead of a luxurious palace? What does this teach us about what God values?',
          missionZh: '互动任务：启动圣地预言雷达，点击扫描找出弥迦书 5:2 点名的真正出生地！',
          missionEn: 'Mission: Scan the ancient cities with your prophecy radar to lock onto Micah 5:2’s exact birthplace!'
        },
        {
          id: 'd1_4',
          img: 'images/00_hero_chronicles.jpg',
          verseClip: 'v_luk24_44',
          kickerZh: '第一天 · 第 4 站 ｜ 护教学实证站',
          kickerEn: 'DAY 1 · STATION 4 | APOLOGETICS LAB',
          titleZh: '大卫王族与数学概率的震撼印证',
          titleEn: 'David’s Lineage & The Mathematics of Prophecy',
          refZh: '耶利米书 23:5 · 路加福音 24:44',
          refEn: 'Jeremiah 23:5 · Luke 24:44',
          bodyZh: '整本旧约圣经有超过 300 处关于弥赛亚的预言（包括大卫王后裔、伯利恒出生、三十块银子被出卖、手脚被扎等）。数学家彼得·斯托纳（Peter Stoner）曾计算：一个人单靠巧合同时应验其中仅仅 8 个预言的概率，就不到 1 / 10¹⁷（一千万亿亿分之一）！这强有力地证明圣经绝非巧合，而是真神的话语。',
          bodyEn: 'The Old Testament contains over 300 prophecies about the Messiah! Mathematician Peter Stoner calculated that the probability of one person fulfilling just 8 prophecies purely by chance is less than 1 in 10¹⁷ (100 quadrillion)! Scripture is no coincidence—it is truly God’s Word.',
          otRef: '耶利米书 23:5 · Jeremiah 23:5',
          otZh: '「我要给大卫兴起一个公义的苗裔，祂必掌王权，行事有智慧。」',
          otEn: '“I will raise up for David a righteous Branch, a King who will reign wisely.”',
          ntRef: '马太福音 1:1 · Matthew 1:1',
          ntZh: '「亚伯拉罕的后裔、大卫的子孙，耶稣基督的家谱。」',
          ntEn: '“This is the genealogy of Jesus the Messiah the son of David, the son of Abraham.”',
          teacherZh: '思考题：如果有同学问你「圣经是不是人随便编的故事」，你会如何用今天学到的旧约预言和数学概率来温和而自信地回答？',
          teacherEn: 'Discussion: If a classmate asks “Isn’t the Bible just made-up stories?”, how can you kindly and confidently share today’s prophecy evidence?',
          missionZh: '互动任务：点击测试「巧合概率模拟器」，看看同时应验 1 ➔ 8 个预言有多惊人！',
          missionEn: 'Mission: Test the Prophecy Probability Simulator from 1 up to 8 fulfilled prophecies!'
        }
      ]
    },
    2: {
      chip: 'DAY 2 · FULFILLED',
      mood: 'nativity',
      zh: '耶稣的诞生：千年预言精准应验',
      en: 'The Birth of Jesus: Ancient Prophecies Fulfilled',
      scenes: [
        {
          id: 'd2_1',
          img: 'images/d2_1_annunciation.jpg',
          verseClip: 'v_isa9_6',
          kickerZh: '第二天 · 第 1 站 ｜ 拿撒勒',
          kickerEn: 'DAY 2 · STATION 1 | NAZARETH',
          titleZh: '加百列报喜：童女怀孕应验',
          titleEn: 'Gabriel’s Annunciation: Isaiah 7:14 Fulfilled',
          refZh: '路加福音 1:26–38 · 马太福音 1:21',
          refEn: 'Luke 1:26–38 · Matthew 1:21',
          bodyZh: '等待了整整七百年，历史指针终于指向神定下的时刻！天使加百列奉神差遣来到加利利的拿撒勒，向童女马利亚宣告她将因圣灵怀孕生子，并给祂起名叫「耶稣」（意为「耶和华拯救」）。马利亚虽然惊讶，却凭着无比的信心回应：「情愿照你的话成就在我身上！」',
          bodyEn: 'After 700 years of waiting, God’s appointed moment arrived! Angel Gabriel visited Mary in Nazareth and declared she would give birth to a Son named “Jesus” (“The Lord Saves”). Mary responded in brave faith: “May Your word to me be fulfilled!”',
          otRef: '旧约预言 · 以赛亚书 7:14',
          otZh: '「必有童女怀孕生子，给祂起名叫以马内利。」',
          otEn: '“The virgin will conceive and give birth to a son, and will call him Immanuel.”',
          ntRef: '新约应验 · 马太福音 1:21',
          ntZh: '「你要给祂起名叫耶稣，因祂要将自己的百姓从罪恶里救出来。」',
          ntEn: '“You are to give Him the name Jesus, because He will save His people from their sins.”',
          teacherZh: '思考题：马利亚当时还很年轻，面对外人可能误解的风险，她为什么依然勇敢说「我愿意顺服」？',
          teacherEn: 'Discussion: Mary was young and risked misunderstanding from others. What gave her the courage to obey God?',
          missionZh: '互动任务：核对旧约以赛亚书与新约福音书证据，亲手盖下「精准应验」印章！',
          missionEn: 'Mission: Verify the OT-to-NT match and stamp “FULFILLED” on the scroll!'
        },
        {
          id: 'd2_2',
          img: 'images/d2_2_journey_bethlehem.jpg',
          verseClip: 'v_mic5_2',
          kickerZh: '第二天 · 第 2 站 ｜ 140 公里翻山越岭',
          kickerEn: 'DAY 2 · STATION 2 | 140 KM CENSUS JOURNEY',
          titleZh: '人口普查：140公里归乡之路',
          titleEn: 'Caesar’s Census: The 140 km Journey',
          refZh: '路加福音 2:1–7',
          refEn: 'Luke 2:1–7',
          bodyZh: '有一个大难题：约瑟和马利亚住在北方的拿撒勒，而弥迦书预言救主必须生在 140 公里外的南方小城伯利恒！就在马利亚临产前夕，罗马皇帝凯撒亚古士督突然下令全帝国报名上册——约瑟身为大卫家族后裔，必须带马利亚长途跋涉回到伯利恒！连世界最强帝国的诏书，都在神掌权下成就了圣经预言！',
          bodyEn: 'Joseph and Mary lived in Nazareth—140 km north of Bethlehem! Right before Jesus was born, Roman Emperor Caesar Augustus ordered a worldwide census, requiring David’s descendants to return to Bethlehem. Even the mightiest emperor unknowingly moved history to fulfill Micah 5:2!',
          otRef: '旧约预言 · 弥迦书 5:2',
          otZh: '「伯利恒以法他啊……将来必有一位从你那里出来。」',
          otEn: '“Out of you, Bethlehem, will come for Me one who will be ruler over Israel.”',
          ntRef: '新约应验 · 路加福音 2:4–7',
          ntZh: '「约瑟也从加利利的拿撒勒城上犹太去，到了大卫的城，名叫伯利恒……生了头胎的儿子，放在马槽里。」',
          ntEn: '“So Joseph also went up from Nazareth in Galilee to Judea, to Bethlehem the town of David... and placed Him in a manger.”',
          teacherZh: '思考题：宇宙万王之王出生时，客店里竟然没有空房，只能睡在马槽里。这让你对耶稣的谦卑有什么新体会？',
          teacherEn: 'Discussion: The King of the Universe had no guest room and slept in a manger. What does this teach us about true humility?',
          missionZh: '互动任务：依次点击 4 个历史路标，护送约瑟与马利亚走完 140 公里到达伯利恒！',
          missionEn: 'Mission: Tap all 4 ancient waypoints to trace the 140 km census journey to Bethlehem!'
        },
        {
          id: 'd2_3',
          img: 'images/d2_3_shepherds_glory.jpg',
          verseClip: 'v_luk2_11',
          kickerZh: '第二天 · 第 3 站 ｜ 伯利恒野地',
          kickerEn: 'DAY 2 · STATION 3 | BETHLEHEM FIELDS',
          titleZh: '牧羊人野地：天军荣光宣告大喜',
          titleEn: 'Shepherds’ Field: Angelic Glory & Great Joy',
          refZh: '路加福音 2:8–20',
          refEn: 'Luke 2:8–20',
          bodyZh: '上帝把救主降生的第一手头条新闻，没有发给皇宫大臣，而是派天使向黑夜里守羊群的卑微牧羊人宣告！「今天在大卫的城里，为你们生了救主，就是主基督！」刹那间一大队天兵照亮夜空高唱赞美——福音是给所有人的好消息！',
          bodyEn: 'God sent the breaking news of Jesus’ birth not to royal courts, but to humble shepherds watching sheep at night! Suddenly a dazzling heavenly choir lit up the sky proclaiming good news of great joy for ALL people!',
          otRef: '旧约预言 · 以赛亚书 61:1',
          otZh: '「耶和华用膏膏我，叫我传好信息给谦卑的人。」',
          otEn: '“The Lord has anointed Me to proclaim good news to the poor.”',
          ntRef: '新约应验 · 路加福音 2:11, 14',
          ntZh: '「在至高之处荣耀归与神！在地上平安归与祂所喜悦的人！」',
          ntEn: '“Glory to God in the highest heaven, and on earth peace to those on whom His favor rests!”',
          teacherZh: '思考题：牧羊人听见好消息后立刻「急忙去」寻找耶稣，看见后又到处传扬。今天我们可以怎样把耶稣的好消息分享给身边的朋友？',
          teacherEn: 'Discussion: After seeing Jesus, the shepherds excitedly shared the news with everyone. How can you share Jesus’ love with your friends?',
          missionZh: '互动任务：点击点亮伯利恒夜空的 3 处星域，召唤天军荣光赞美！',
          missionEn: 'Mission: Tap the 3 starry night sky zones to burst open the angelic glory!'
        },
        {
          id: 'd2_4',
          img: 'images/d2_4_magi_star.jpg',
          verseClip: 'v_luk2_11',
          kickerZh: '第二天 · 第 4 站 ｜ 东方博士的预言宝匣',
          kickerEn: 'DAY 2 · STATION 4 | THE MAGI’S PROPHETIC GIFTS',
          titleZh: '三样宝匣：黄金、乳香与没药的奥秘',
          titleEn: 'Gold, Frankincense & Myrrh: The Hidden Clue',
          refZh: '马太福音 2:1–12 · 以赛亚书 60:6',
          refEn: 'Matthew 2:1–12 · Isaiah 60:6',
          bodyZh: '来自东方的天文学者（博士）看见奇异的伯利恒之星，长途跋涉前来朝拜小耶稣，献上三样意义深远的礼物：黄金献给君王、乳香献给神圣祭司，而第三样「没药」竟是古代用于安葬的香料——它在圣诞节就悄悄埋下了第三天十字架代赎的伏笔！',
          bodyEn: 'Wise men from the East followed the miraculous star and presented three prophetic treasures: Gold for a King, Frankincense for our Divine Priest, and Myrrh—a burial spice quietly foreshadowing Jesus’ sacrifice on the Cross!',
          otRef: '旧约预言 · 以赛亚书 60:6',
          otZh: '「他们都必从示巴来到，要奉上黄金、乳香，又要传说耶和华的赞美。」',
          otEn: '“All from Sheba will come, bearing gold and incense and proclaiming the praise of the Lord.”',
          ntRef: '新约应验 · 马太福音 2:11',
          ntZh: '「揭开宝盒，拿黄金、乳香、没药为礼物献给祂。」',
          ntEn: '“Then they opened their treasures and presented Him with gifts of gold, frankincense and myrrh.”',
          teacherZh: '思考题：博士献上最贵重的礼物敬拜耶稣。我们 10–12 岁的少年人，今天能献给耶稣最珍贵的「礼物」是什么？',
          teacherEn: 'Discussion: The Magi gave their most precious treasures to worship Jesus. What precious “gift” can a 10–12 year old offer Him today?',
          missionZh: '互动任务：逐一开启博士的 3 个宝匣，解密每件礼物的隐藏属灵含义！',
          missionEn: 'Mission: Open all 3 treasure chests to decode each gift’s prophetic meaning!'
        }
      ]
    },
    3: {
      chip: 'DAY 3 · SALVATION',
      mood: 'salvation',
      zh: '救赎计划：十字架代赎与空坟墓复活',
      en: 'The Plan of Salvation: The Cross & Resurrection',
      scenes: [
        {
          id: 'd3_1',
          img: 'images/d3_1_gethsemane.jpg',
          verseClip: 'v_isa53_5',
          kickerZh: '第三天 · 第 1 站 ｜ 橄榄山客西马尼园',
          kickerEn: 'DAY 3 · STATION 1 | GARDEN OF GETHSEMANE',
          titleZh: '三十块银子与客西马尼的顺服',
          titleEn: '30 Pieces of Silver & Gethsemane Obedience',
          refZh: '马太福音 26:15, 39 · 撒迦利亚书 11:12',
          refEn: 'Matthew 26:15, 39 · Zechariah 11:12',
          bodyZh: '耶稣 33 岁那年，救赎计划进入最关键的时刻。门徒犹大竟然正如五百年前撒迦利亚书预言的那样，为「三十块银子」出卖了祂。在月光下的客西马尼园里，耶稣清楚知道十字架的剧痛，却因为深爱我们，选择完全顺服天父：「不要照我的意思，只要照你的意思！」',
          bodyEn: 'Just as Zechariah foretold 500 years earlier, Judas betrayed Jesus for exactly 30 pieces of silver. Under the moonlit olive trees of Gethsemane, Jesus knew the agony ahead, yet chose love and obedience: “Not My will, but Yours be done!”',
          otRef: '旧约预言 · 撒迦利亚书 11:12',
          otZh: '「于是他们给了三十块钱作为我的工价。」',
          otEn: '“So they paid me thirty pieces of silver.”',
          ntRef: '新约应验 · 马太福音 26:15, 39',
          ntZh: '「他们就给了他三十块钱……耶稣祷告说：然而，不要照我的意思，只要照你的意思。」',
          ntEn: '“They counted out for him thirty pieces of silver... Jesus prayed: Yet not as I will, but as You will.”',
          teacherZh: '思考题：耶稣拥有呼召十二营天使来救自己的能力，为什么祂在客西马尼园没有逃跑，反而选择顺服走上十字架？',
          teacherEn: 'Discussion: Jesus had the power to call legions of angels to rescue Him. Why did He choose obedience instead of running away?',
          missionZh: '互动任务：对比「出卖的抉择」与「顺服的大爱」，点击平衡天平作出真相判断！',
          missionEn: 'Mission: Compare Betrayal vs Obedience on the Gethsemane Decision Scale!'
        },
        {
          id: 'd3_2',
          img: 'images/d3_2_calvary_cross.jpg',
          verseClip: 'v_jhn19_30',
          kickerZh: '第三天 · 第 2 站 ｜ 各各他山',
          kickerEn: 'DAY 3 · STATION 2 | GOLGOTHA',
          titleZh: '各各他十字架：「成了！」与幔子裂开',
          titleEn: 'Calvary: “It Is Finished!” & The Torn Veil',
          refZh: '约翰福音 19:30 · 以赛亚书 53:5',
          refEn: 'John 19:30 · Isaiah 53:5',
          bodyZh: '在各各他山上，无罪的耶稣为我们被钉十字架，手脚被扎、衣服被拈阄分掉，一字不差地应验了千年前诗篇 22 篇与以赛亚书 53 章！祂最后宣告「成了！」（希腊文 Tetelestai，意为「罪债全数付清」）。那一刻，圣殿厚达数寸的幔子奇迹般「从上到下」裂为两半——从此我们都可以坦然无惧直接来到天父面前！',
          bodyEn: 'On Golgotha, the sinless Jesus bore our sins on the Cross, fulfilling Psalm 22 and Isaiah 53 to the letter! He cried “It is finished!” (Tetelestai — Paid in Full!). Instantly, the massive Temple curtain tore in two from top to bottom, opening direct access to Father God!',
          otRef: '旧约预言 · 诗篇 22:16 & 以赛亚书 53:5',
          otZh: '「他们扎了我的手，我的脚……因祂受的刑罚，我们得平安。」',
          otEn: '“They pierce my hands and my feet... The punishment that brought us peace was on Him.”',
          ntRef: '新约应验 · 约翰福音 19:30 & 马太福音 27:51',
          ntZh: '「耶稣说：成了！……忽然，殿里的幔子从上到下裂为两半。」',
          ntEn: '“Jesus said, ‘It is finished!’... At that moment the curtain of the temple was torn in two from top to bottom.”',
          teacherZh: '思考题：为什么圣经特别强调圣殿的幔子是「从上到下」裂开，而不是从下到上？这代表谁主动打开了通往天父的路？',
          teacherEn: 'Discussion: Why does Scripture specifically note the curtain tore from TOP to bottom? Who took the initiative to open the way to God?',
          missionZh: '互动任务：① 盖上「罪债付清」印章 ➔ ② 点击见证圣殿幔子从上到下裂开！',
          missionEn: 'Mission: 1) Stamp “PAID IN FULL” ➔ 2) Tap to tear the Temple Veil from top to bottom!'
        },
        {
          id: 'd3_3',
          img: 'images/d3_3_empty_tomb.jpg',
          verseClip: 'v_mat28_6',
          kickerZh: '第三天 · 第 3 站 ｜ 复活节清晨',
          kickerEn: 'DAY 3 · STATION 3 | RESURRECTION MORNING',
          titleZh: '第三天清晨：空坟墓与复活得胜！',
          titleEn: 'The Third Morning: The Empty Tomb!',
          refZh: '马太福音 28:1–6 · 诗篇 16:10',
          refEn: 'Matthew 28:1–6 · Psalm 16:10',
          bodyZh: '如果故事停在十字架，就只是一场悲剧。但感谢上帝，十字架不是结局！第三天清晨，大地震动，封住墓门的重达数吨的巨石滚开！天使坐在石头上向妇女宣告全人类最震撼的好消息：「祂不在这里，照祂所说的，已经复活了！」耶稣彻底打败了罪恶与死亡，祂今天依然活着！',
          bodyEn: 'The Cross was NOT the end! On the third morning, an earthquake shook the garden and the massive tomb stone rolled aside! The angel proclaimed the greatest victory in history: “He is not here; He has risen, just as He said!” Jesus defeated death forever and lives today!',
          otRef: '旧约预言 · 诗篇 16:10',
          otZh: '「因为你必不将我的灵魂撇在阴间，也不叫你的圣者见朽坏。」',
          otEn: '“Because You will not abandon me to the realm of the dead, nor will You let Your faithful one see decay.”',
          ntRef: '新约应验 · 马太福音 28:6',
          ntZh: '「祂不在这里，照祂所说的，已经复活了！你们来看安放主的地方。」',
          ntEn: '“He is not here; He has risen, just as He said. Come and see the place where He lay.”',
          teacherZh: '思考题：复活对我们的日常生活有什么实际意义？因为耶稣今天还活着，你在困难中可以向祂祷告什么？',
          teacherEn: 'Discussion: What difference does Jesus’ resurrection make in our daily school and family life right now?',
          missionZh: '互动任务：点击滚开封住坟墓的巨石，见证荣耀复活清晨的曙光！',
          missionEn: 'Mission: Tap to roll away the massive tomb stone and witness Easter sunrise!'
        },
        {
          id: 'd3_4',
          img: 'images/00_hero_chronicles.jpg',
          verseClip: 'v_jhn20_31',
          kickerZh: '第三天 · 第 4 站 ｜ 以马忤斯之路 · 终极回应',
          kickerEn: 'DAY 3 · STATION 4 | EMMAUS ROAD · YOUR RESPONSE',
          titleZh: '永不改变的救赎蓝图与我的回应',
          titleEn: 'The Unchanging Blueprint & My Response',
          refZh: '路加福音 24:27, 44 · 约翰福音 20:31',
          refEn: 'Luke 24:27, 44 · John 20:31',
          bodyZh: '复活当天，耶稣在以马忤斯路上亲自给门徒讲解：从摩西的律法、先知的书到诗篇，整本圣经都在指向祂的救赎计划！上帝的计划历经数千年从未改变——今天，复活的救主耶稣也邀请你亲自相信祂、跟随祂，成为上帝家里的孩子！',
          bodyEn: 'On the road to Emmaus, the risen Jesus showed how every part of Scripture pointed to His rescue plan! God’s love has never changed across thousands of years—and today, Jesus invites YOU to trust Him and walk with Him!',
          otRef: '整本圣经的中心 · 路加福音 24:44',
          otZh: '「摩西的律法、先知的书和诗篇上所记的，凡指着我的话，都必须应验。」',
          otEn: '“Everything must be fulfilled that is written about Me in the Law of Moses, the Prophets and the Psalms.”',
          ntRef: '福音的邀请 · 约翰福音 20:31',
          ntZh: '「但记这些事，要叫你们信耶稣是基督，是神的儿子，并且叫你们信了祂，就可以因祂的名得生命。」',
          ntEn: '“These are written that you may believe that Jesus is the Messiah, the Son of God, and that by believing you may have life in His name.”',
          teacherZh: '回应与祷告：邀请每位同学安静想一想，这三天哪一幕最触动你？愿意的同学可以一起做简短的回应祷告。',
          teacherEn: 'Reflection & Prayer: Which scene across the 3 days touched your heart most? Take a quiet moment to respond to Jesus.',
          missionZh: '终极任务：点选你对救主耶稣的回应宣言，领取你的少年探险证书！',
          missionEn: 'Final Mission: Choose your personal faith response & claim your Explorer Certificate!'
        }
      ]
    }
  };

  /* ==================== 8 GAMES REGISTRY ==================== */
  const GAMES_META = [
    { id: 'g1', icon: '🔍', banner: 'images/d1_2_isaiah_scroll.jpg', introClip: 'g1_intro', zh: '预言侦探连线', en: 'Prophecy Detective', descZh: '图卡证物配对＋动态金色激光连线', descEn: 'Illustrated evidence cards with glowing laser beams' },
    { id: 'g2', icon: '⏳', banner: 'images/00_hero_chronicles.jpg', introClip: 'g2_intro', zh: '救赎历史时间轴', en: 'Chronos Time Portals', descZh: '圣经插画卡牌点亮千年时空传送门', descEn: 'Unlock glowing time portals with illustrated scene cards' },
    { id: 'g3', icon: '🏆', banner: 'images/d2_3_shepherds_glory.jpg', introClip: 'g3_intro', zh: '圣经百万大闯关', en: 'Bible Millionaire Show', descZh: '聚光灯抢答台＋宝石按钮＋小组PK加分', descEn: 'Spotlight stage, jewel buzzers, lifelines & Team PK' },
    { id: 'g4', icon: '🔐', banner: 'images/d3_3_empty_tomb.jpg', introClip: 'g4_intro', zh: '救恩密室逃脱', en: 'Salvation Vault Escape', descZh: '石刻键盘、宝珠祭坛、三轮密码筒与拱顶石砖', descEn: 'Crack stone keypad, crystal altar, cryptex & keystone' },
    { id: 'g5', icon: '📜', banner: 'images/d1_1_eden_promise.jpg', introClip: 'g5_intro', zh: '古卷金句解密', en: 'Rune Scroll Forging', descZh: '镶嵌发光符文石块，复原金句并聆听朗读', descEn: 'Snap glowing rune blocks into ancient scrolls' },
    { id: 'g6', icon: '🗺️', banner: 'images/map_holy_land_atlas.jpg', introClip: 'g6_intro', zh: '圣地地理大寻迹', en: 'Holy Land Atlas Quest', descZh: '手绘圣地山川古地图＋足迹连线＋明信片收集', descEn: 'Hand-drawn Holy Land atlas with trail & postcards' },
    { id: 'g7', icon: '⚖️', banner: 'images/d2_4_magi_star.jpg', introClip: 'g7_intro', zh: '圣经真假大辨别', en: 'Shield vs Myth Hammer', descZh: '真理之盾 VS 破谣重锤！击碎常见圣经误区', descEn: 'Wield Truth Shield or Myth Hammer on illustrated cards' },
    { id: 'g8', icon: '🎹', banner: 'images/d2_1_annunciation.jpg', introClip: 'g8_intro', zh: '敬拜旋律挑战琴', en: 'Rhythm Worship Piano', descZh: '音符宝石轨道＋15键双八度飞舞音符特效', descEn: 'Rhythm note-gem highway & 15-key dual-octave piano' }
  ];

  /* ==================== COSMIC NEBULA, ASTROLABE & SHOOTING-STAR CANVAS ==================== */
  function initStarfield() {
    const canvas = $('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let meteors = [];
    let angle = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 95 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.9 + 0.5,
        isCross: i % 9 === 0,
        gold: i % 3 === 0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.022
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function spawnMeteor() {
      if (meteors.length < 2 && Math.random() < 0.018) {
        const fromLeft = Math.random() < 0.5;
        meteors.push({
          x: fromLeft ? Math.random() * canvas.width * 0.35 : canvas.width * (0.55 + Math.random() * 0.4),
          y: Math.random() * canvas.height * 0.35,
          vx: fromLeft ? (5 + Math.random() * 4) : -(5 + Math.random() * 4),
          vy: 2.8 + Math.random() * 2.5,
          life: 1.0
        });
      }
    }

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      angle += 0.0015;

      // 1. Ambient Breathing Side-Margin Nebulae (illuminates left & right margins!)
      const pulse = 0.75 + 0.25 * Math.sin(angle * 8);
      const nebLeft = ctx.createRadialGradient(W * 0.06, H * 0.38, 10, W * 0.06, H * 0.38, Math.max(260, W * 0.26));
      nebLeft.addColorStop(0, `rgba(56, 189, 248, ${(0.16 * pulse).toFixed(3)})`);
      nebLeft.addColorStop(0.5, `rgba(99, 102, 241, ${(0.08 * pulse).toFixed(3)})`);
      nebLeft.addColorStop(1, 'rgba(6, 13, 31, 0)');
      ctx.fillStyle = nebLeft;
      ctx.fillRect(0, 0, W, H);

      const nebRight = ctx.createRadialGradient(W * 0.94, H * 0.52, 10, W * 0.94, H * 0.52, Math.max(280, W * 0.28));
      nebRight.addColorStop(0, `rgba(245, 184, 65, ${(0.16 * pulse).toFixed(3)})`);
      nebRight.addColorStop(0.55, `rgba(217, 119, 6, ${(0.07 * pulse).toFixed(3)})`);
      nebRight.addColorStop(1, 'rgba(6, 13, 31, 0)');
      ctx.fillStyle = nebRight;
      ctx.fillRect(0, 0, W, H);

      // 2. Subtle Rotating Golden Celestial Astrolabe Rings in Outer Margins
      if (W > 1100) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 184, 65, 0.10)';
        ctx.lineWidth = 1.2;
        [[W * 0.05, H * 0.45, 150, angle], [W * 0.95, H * 0.48, 165, -angle]].forEach(([cx, cy, rad, rot]) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([6, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.76, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      }

      // 3. Twinkling Stars & 4-Point Cross Stars
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.28 + 0.7 * (0.5 + 0.5 * Math.sin(s.phase));
        const col = s.gold ? `rgba(254, 240, 138, ${alpha.toFixed(2)})` : `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.isCross && alpha > 0.62) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          const arm = s.r * 3.8;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y); ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm); ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }

      // 4. Golden Shooting Stars
      spawnMeteor();
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.018;
        if (m.life <= 0) { meteors.splice(i, 1); continue; }
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 11, m.y - m.vy * 11);
        grad.addColorStop(0, `rgba(254, 249, 195, ${m.life.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(245, 184, 65, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 11, m.y - m.vy * 11);
        ctx.stroke();
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ==================== VIEW & NAVIGATION CONTROLLER ==================== */
  function switchView(viewName, startSceneIdx = 0) {
    VoicePlayer.stop();
    clearGameTimer();
    currentView = viewName;

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    $('view-home').classList.remove('active');
    $('view-story').classList.remove('active');
    $('view-games').classList.remove('active');

    if (viewName === 'home') {
      $('view-home').classList.add('active');
      if (window.JuniorAudio) window.JuniorAudio.setMood('prophecy');
    } else if (viewName === 'day1' || viewName === 'day2' || viewName === 'day3') {
      currentDay = Number(viewName.slice(3));
      currentSceneIdx = startSceneIdx;
      $('view-story').classList.add('active');
      if (window.JuniorAudio) window.JuniorAudio.setMood(DAYS_DATA[currentDay].mood);
      renderStoryScene();
    } else if (viewName === 'games') {
      $('view-games').classList.add('active');
      if (window.JuniorAudio) window.JuniorAudio.setMood('adventure');
      showGamesHub();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ==================== CLASSROOM TEAM PK SCOREBOARD ==================== */
  function renderTeamPk() {
    const grid = $('pkTeamsGrid');
    if (!grid) return;
    const count = state.pkTeamCount || 4;
    const activeTeams = state.teams.slice(0, count);
    const maxScore = Math.max(...activeTeams.map(t => t.score));

    $('btnPkCount2').classList.toggle('active', count === 2);
    $('btnPkCount4').classList.toggle('active', count === 4);

    grid.innerHTML = activeTeams.map((t, idx) => {
      const isLeader = maxScore > 0 && t.score === maxScore;
      return `
        <div class="pk-team-card ${isLeader ? 'leader' : ''}" style="--team-color:${t.color}">
          <div style="display:flex;align-items:center;gap:4px;">
            ${isLeader ? '<span title="领先">👑</span>' : ''}
            <input class="pk-team-name" data-team-idx="${idx}" value="${t.name.replace(/"/g, '&quot;')}" aria-label="队名" />
          </div>
          <div class="pk-score">${t.score}</div>
          <div class="pk-btns">
            <button class="pk-score-btn" data-pk-delta="-10" data-team-idx="${idx}" type="button">-10</button>
            <button class="pk-score-btn plus" data-pk-delta="10" data-team-idx="${idx}" type="button">+10</button>
            <button class="pk-score-btn plus50" data-pk-delta="50" data-team-idx="${idx}" type="button">+50</button>
          </div>
        </div>`;
    }).join('');

    grid.querySelectorAll('.pk-team-name').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const i = Number(e.target.dataset.teamIdx);
        state.teams[i].name = e.target.value.trim() || `Team ${i + 1}`;
        saveState();
      });
    });

    grid.querySelectorAll('.pk-score-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.teamIdx);
        const delta = Number(btn.dataset.pkDelta);
        state.teams[i].score = Math.max(0, state.teams[i].score + delta);
        saveState();
        if (window.JuniorAudio) {
          delta > 0 ? window.JuniorAudio.sfx.correct(delta >= 50 ? 4 : 2) : window.JuniorAudio.sfx.click();
        }
        renderTeamPk();
      });
    });
  }

  /* ==================== STORY THEATER ENGINE ==================== */
  function renderStoryStepper() {
    const dayObj = DAYS_DATA[currentDay];
    const stepper = $('storyStepper');
    if (!stepper) return;
    stepper.innerHTML = dayObj.scenes.map((sc, idx) => {
      const done = state.completedScenes.includes(sc.id);
      return `
        <button class="step-btn ${idx === currentSceneIdx ? 'active' : ''} ${done ? 'completed' : ''}" data-scene-idx="${idx}" type="button">
          <span>${done ? '✅' : `0${idx + 1}`}</span>
          ${bi(`第${idx + 1}站`, `Station ${idx + 1}`)}
        </button>`;
    }).join('');
    stepper.querySelectorAll('.step-btn').forEach(b => {
      b.addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        currentSceneIdx = Number(b.dataset.sceneIdx);
        renderStoryScene();
      });
    });
  }

  function renderStoryScene() {
    VoicePlayer.stop();
    const dayObj = DAYS_DATA[currentDay];
    const sc = dayObj.scenes[currentSceneIdx];

    $('storyDayBadge').textContent = dayObj.chip;
    $('storyDayTitle').innerHTML = bi(dayObj.zh, dayObj.en);
    renderStoryStepper();

    $('sceneImg').src = sc.img;
    $('sceneImg').alt = sc.titleZh;
    $('sceneRefPill').innerHTML = `<span>📖</span> ${bi(sc.refZh, sc.refEn)}`;
    $('sceneDoneBadge').classList.toggle('hidden', !state.completedScenes.includes(sc.id));

    $('sceneKicker').innerHTML = bi(sc.kickerZh, sc.kickerEn);
    $('sceneHeading').innerHTML = bi(sc.titleZh, sc.titleEn);
    $('sceneStoryText').innerHTML = bi(sc.bodyZh, sc.bodyEn);
    $('sceneScriptureBox').innerHTML = `
      <div><span class="sc-tag ot">📜 ${sc.otRef}</span><div>${bi(sc.otZh, sc.otEn)}</div></div>
      <div class="sc-divider"></div>
      <div><span class="sc-tag nt">✅ ${sc.ntRef}</span><div>${bi(sc.ntZh, sc.ntEn)}</div></div>
    `;
    $('sceneTeacherPrompt').innerHTML = bi(sc.teacherZh, sc.teacherEn);
    $('teacherPromptDetails').open = false;

    $('btnPrevScene').disabled = (currentSceneIdx === 0 && currentDay === 1);
    const nextBtn = $('btnNextScene');
    if (currentSceneIdx === 3 && currentDay === 3) {
      nextBtn.innerHTML = `<span>🎮</span> ${bi('进入 8 大闯关', 'Go to 8 Games')} <span>→</span>`;
    } else if (currentSceneIdx === 3) {
      nextBtn.innerHTML = `${bi(`进入第 ${currentDay + 1} 天`, `Go to Day ${currentDay + 1}`)} <span>→</span>`;
    } else {
      nextBtn.innerHTML = `${bi('下一幕', 'Next Scene')} <span>→</span>`;
    }

    $('missionPromptTitle').innerHTML = bi(sc.missionZh, sc.missionEn);
    renderSceneInteraction(sc);
  }

  /* Layered In-Image Visual FX for All 12 Scenes */
  function spawnMotesHtml(count = 8) {
    return Array.from({ length: count }, (_, i) => {
      const left = 14 + ((i * 73) % 74);
      const top = 28 + ((i * 41) % 56);
      const delay = ((i * 0.33) % 2.2).toFixed(2);
      return `<span class="fx-mote" style="left:${left}%;top:${top}%;animation-delay:${delay}s"></span>`;
    }).join('');
  }

  function renderSceneInteraction(sc) {
    const zone = $('sceneInteractiveZone');
    const fx = $('sceneFxOverlay');
    const img = $('sceneImg');
    const frame = $('sceneVisualFrame');
    zone.innerHTML = '';
    if (fx) { fx.innerHTML = ''; fx.className = 'scene-fx-overlay'; }
    if (img) img.style.filter = '';
    if (frame) frame.classList.remove('quake');

    if (sc.id === 'd1_1') {
      const seals = [
        { zh: '封印一：罪带来的隔绝', en: 'Seal 1: Brokenness', x: 24, y: 62 },
        { zh: '封印二：黑暗的权势', en: 'Seal 2: Darkness', x: 50, y: 32 },
        { zh: '封印三：绝望的咒诅', en: 'Seal 3: Hopelessness', x: 76, y: 62 }
      ];
      let opened = new Set();

      function syncD11() {
        const n = opened.size;
        img.style.filter = `brightness(${(0.48 + n * 0.21).toFixed(2)}) saturate(${(0.72 + n * 0.14).toFixed(2)})`;
        fx.innerHTML = `
          <div class="fx-god-rays" style="opacity:${(n / 3).toFixed(2)}"></div>
          ${n > 0 ? spawnMotesHtml(n * 4) : ''}
          ${seals.map((s, i) => `<button class="fx-dark-seal ${opened.has(i) ? 'cleared' : ''}" style="left:${s.x}%;top:${s.y}%" data-fx-click="${i}" type="button">🌑 ${bi(s.zh, s.en)}</button>`).join('')}
          ${n === 3 ? `<div class="fx-sky-crest">${bi('🌅 创世记 3:15 · 女人的后裔要伤蛇的头！', 'Genesis 3:15 · First Light of Redemption!')}</div>` : ''}
        `;
        fx.querySelectorAll('[data-fx-click]').forEach(el => el.addEventListener('click', () => triggerSeal(Number(el.dataset.fxClick))));
        zone.innerHTML = `
          <div class="ix-btn-row">
            ${seals.map((s, i) => `<button class="ix-chip-btn ${opened.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button"><span>${opened.has(i) ? '✨' : '🌑'}</span> ${opened.has(i) ? bi('曙光已照亮！', 'Light Shines!') : bi(s.zh, s.en)}</button>`).join('')}
          </div>
          <div id="ixOut">${n === 3 ? `<div class="ix-result-banner">${bi('🌅 创世记 3:15 曙光显现：女人的后裔必胜过黑暗，救赎计划正式启动！', 'Genesis 3:15 Revealed: The Promised Offspring will defeat darkness!')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(btn => btn.addEventListener('click', () => triggerSeal(Number(btn.dataset.i))));
      }
      function triggerSeal(i) {
        if (opened.has(i)) return;
        opened.add(i);
        if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
        syncD11();
        if (opened.size === 3) markSceneDone(sc.id);
      }
      syncD11();

    } else if (sc.id === 'd1_2') {
      const titles = [
        { zh: '奇妙策士', en: 'Wonderful Counselor', x: 25, y: 20 },
        { zh: '全能的神', en: 'Mighty God', x: 75, y: 20 },
        { zh: '永在的父', en: 'Everlasting Father', x: 25, y: 40 },
        { zh: '和平的君', en: 'Prince of Peace', x: 75, y: 40 },
        { zh: '以马内利（神与我们同在）', en: 'Immanuel (God With Us)', isScroll: true }
      ];
      let unlocked = new Set();

      function syncD12() {
        img.style.filter = `brightness(${(0.92 + unlocked.size * 0.04).toFixed(2)}) contrast(1.04)`;
        fx.innerHTML = `
          ${unlocked.size > 0 ? spawnMotesHtml(unlocked.size * 3) : ''}
          ${unlocked.has(4) ? `<div class="fx-star-burst" style="left:50%;top:26%"></div>` : ''}
          ${titles.map((t, i) => {
            if (!unlocked.has(i)) return '';
            if (t.isScroll) return `<div class="fx-scroll-inscription" style="left:49%;top:74%">${bi('✨ 以马内利 · 神与我们同在', 'IMMANUEL · God With Us')}</div>`;
            return `<div class="fx-medallion" style="left:${t.x}%;top:${t.y}%">👑 ${bi(t.zh, t.en)}</div>`;
          }).join('')}
        `;
        zone.innerHTML = `
          <div class="ix-btn-row">
            ${titles.map((t, i) => `<button class="ix-chip-btn ${unlocked.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button"><span>${unlocked.has(i) ? '👑' : '🔒'}</span> ${unlocked.has(i) ? bi(t.zh, t.en) : bi(`尊称 ${i + 1}`, `Title ${i + 1}`)}</button>`).join('')}
          </div>
          <div id="ixOut">${unlocked.size === titles.length ? `<div class="ix-result-banner">${bi('📜 以赛亚古卷已全部铭刻点亮！耶稣既是完全的人，也是全能真神！', 'Isaiah’s scroll is illuminated! Jesus is both fully human and Mighty God!')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const i = Number(btn.dataset.i);
            if (unlocked.has(i)) return;
            unlocked.add(i);
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(unlocked.size);
            syncD12();
            if (unlocked.size === titles.length) markSceneDone(sc.id);
          });
        });
      }
      syncD12();

    } else if (sc.id === 'd1_3') {
      const cities = [
        { id: 'jer', icon: '🏛️', x: 28, y: 46, zh: '耶路撒冷（首都王宫）', en: 'Jerusalem (Royal Capital)', ok: false, tipZh: '不是这里！虽然是大卫的首都，但弥迦书预言的是更小的地方。', tipEn: 'Not here! Jerusalem was the capital, but Micah named a smaller town.' },
        { id: 'bab', icon: '🏯', x: 78, y: 34, zh: '巴比伦（东方帝国）', en: 'Babylon (Eastern Empire)', ok: false, tipZh: '太远了！预言明确指出是在犹大地区。', tipEn: 'Too far! The prophecy points to the land of Judah.' },
        { id: 'bet', icon: '⭐', x: 62, y: 46, zh: '伯利恒（犹大小城）', en: 'Bethlehem (Small Judean Town)', ok: true, tipZh: '🎯 精准锁定！弥迦书 5:2 提前 700 年精准指向伯利恒！', tipEn: 'Target Locked! Micah 5:2 pinpointed Bethlehem 700 years early!' },
        { id: 'naz', icon: '🏘️', x: 42, y: 34, zh: '拿撒勒（北方村庄）', en: 'Nazareth (Northern Village)', ok: false, tipZh: '那是耶稣长大的地方，但祂出生的预言地点在南方犹大！', tipEn: 'Jesus grew up in Nazareth, but Micah named His southern birthplace!' }
      ];
      let curTarget = { x: 48, y: 46, state: 'idle', labelZh: '雷达待命扫描中…', labelEn: 'Radar Ready...' };

      function drawRadar() {
        const cls = curTarget.state === 'ok' ? 'true-lock' : curTarget.state === 'wrong' ? 'wrong-lock' : '';
        fx.innerHTML = `
          <div class="fx-radar-hud">📡 ${bi('先知弥迦坐标雷达 · BC 700', 'MICAH 5:2 PROPHECY RADAR')}</div>
          ${curTarget.state === 'ok' ? `<div class="fx-star-burst" style="left:60%;top:17%"></div>${spawnMotesHtml(8)}` : ''}
          <div class="fx-radar-target ${cls}" style="left:${curTarget.x}%;top:${curTarget.y}%">
            <div class="fx-radar-label">${bi(curTarget.labelZh, curTarget.labelEn)}</div>
          </div>
        `;
      }
      drawRadar();

      zone.innerHTML = `<div class="ix-btn-row">${cities.map(c => `<button class="ix-chip-btn" data-cid="${c.id}" type="button"><span>${c.icon}</span> ${bi(c.zh, c.en)}</button>`).join('')}</div><div id="ixOut"></div>`;
      zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = cities.find(x => x.id === btn.dataset.cid);
          if (c.ok) {
            btn.classList.add('unlocked');
            curTarget = { x: c.x, y: c.y, state: 'ok', labelZh: '🎯 已锁定：伯利恒', labelEn: 'LOCKED: Bethlehem' };
            img.style.filter = 'brightness(1.1) saturate(1.14)';
            drawRadar();
            if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
            $('ixOut').innerHTML = `<div class="ix-result-banner">${bi(c.tipZh, c.tipEn)}</div>`;
            markSceneDone(sc.id);
          } else {
            btn.classList.add('wrong');
            curTarget = { x: c.x, y: c.y, state: 'wrong', labelZh: '❌ 坐标不符', labelEn: 'Mismatch' };
            drawRadar();
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            $('ixOut').innerHTML = `<div style="color:#991b1b;font-weight:700;font-size:0.88rem;">📡 ${bi(c.tipZh, c.tipEn)}</div>`;
          }
        });
      });

    } else if (sc.id === 'd1_4') {
      const starPts = [[18, 22], [27, 14], [38, 20], [49, 12], [60, 19], [70, 13], [80, 22], [88, 15]];
      const levels = [
        { n: 1, rot: 45, odds: '1 / 1,000', scrollZh: '应验1处：1 / 1,000', scrollEn: '1 Prophecy: 1 / 1,000', zh: '应验 1 个预言：像从全校 1,000 人中盲抽 1 人。', en: '1 Prophecy: Like picking 1 person out of 1,000 students.' },
        { n: 2, rot: 125, odds: '1 / 1,000,000', scrollZh: '应验2处：1 / 100万', scrollEn: '2 Prophecies: 1 in 1M', zh: '应验 2 个预言：一百万分之一，像整个吉打州里盲找 1 人！', en: '2 Prophecies: 1 in a million—like finding 1 person in an entire state!' },
        { n: 4, rot: 235, odds: '1 / 10¹⁰', scrollZh: '应验4处：1 / 100亿', scrollEn: '4 Prophecies: 1 / 10¹⁰', zh: '应验 4 个预言：一百亿分之一，比全地球总人口还要多！', en: '4 Prophecies: 1 in 10 billion—more than everyone on Earth!' },
        { n: 8, rot: 360, odds: '1 / 10¹⁷ (一千万亿亿分之一)', scrollZh: '👑 8处：1 / 10¹⁷（耶稣应验300+处！）', scrollEn: '8+: 1 / 10¹⁷ (300+ Fulfilled!)', zh: '应验 8 个预言：像把整个马来西亚铺满 60 厘米深的硬币，蒙眼一次就摸到唯一做了记号的那一枚！而耶稣应验了超过 300 个！', en: '8 Prophecies: Like covering an entire country knee-deep in coins and picking the 1 marked coin blindfolded on your first try! Jesus fulfilled 300+!' }
      ];

      function drawProbFx(lv) {
        const pts = starPts.slice(0, lv.n);
        const poly = pts.map(p => `${p[0] * 9.6},${p[1] * 5.4}`).join(' ');
        fx.innerHTML = `
          <svg viewBox="0 0 960 540" style="width:100%;height:100%;position:absolute;inset:0;">
            ${pts.length > 1 ? `<polyline points="${poly}" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="6 4"/>` : ''}
            ${pts.map(([x, y], idx) => `
              <g transform="translate(${x * 9.6},${y * 5.4})">
                <circle r="11" fill="rgba(253,224,71,0.28)"/>
                <circle r="5" fill="#fef08a" stroke="#f59e0b" stroke-width="1.5"/>
                <text y="-14" text-anchor="middle" fill="#fef9c3" font-size="13" font-weight="800">#${idx + 1}</text>
              </g>`).join('')}
            <g transform="translate(254,328) rotate(${lv.rot})">
              <polygon points="0,-28 5,0 0,8 -5,0" fill="#ef4444"/>
              <polygon points="0,28 5,0 0,-8 -5,0" fill="#fef08a"/>
              <circle r="4" fill="#78350f"/>
            </g>
          </svg>
          ${lv.n === 8 ? spawnMotesHtml(10) : ''}
          <div class="fx-scroll-inscription" style="left:53%;top:66%">${bi(lv.scrollZh, lv.scrollEn)}</div>
        `;
      }

      zone.innerHTML = `<div class="ix-btn-row">${levels.map((lv, i) => `<button class="ix-chip-btn" data-i="${i}" type="button"><span>📊</span> ${bi(`模拟 ${lv.n} 个预言`, `Test ${lv.n} Prophecies`)}</button>`).join('')}</div><div id="ixOut"></div>`;
      zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const lv = levels[Number(btn.dataset.i)];
          zone.querySelectorAll('.ix-chip-btn').forEach(b => b.classList.remove('unlocked'));
          btn.classList.add('unlocked');
          img.style.filter = lv.n === 8 ? 'brightness(1.12) saturate(1.15)' : 'brightness(1.04)';
          drawProbFx(lv);
          if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
          $('ixOut').innerHTML = `<div class="ix-result-banner"><strong>${lv.odds}</strong>${bi(lv.zh, lv.en)}</div>`;
          if (lv.n === 8) markSceneDone(sc.id);
        });
      });

    } else if (sc.id === 'd2_1') {
      fx.innerHTML = spawnMotesHtml(5);
      zone.innerHTML = `
        <div style="font-size:0.88rem;font-weight:700;">📜 ${bi('旧约以赛亚书 7:14（主前700年） ➔ 新约马太福音 1:21–23（童女马利亚生耶稣）', 'Isaiah 7:14 (700 BC) ➔ Matthew 1:21–23 (Mary gives birth to Jesus)')}</div>
        <div><button class="btn-gold-primary" id="btnStampFulfilled" type="button"><span>🖋️</span> ${bi('核对无误！盖下「精准应验」印章', 'Verified! Stamp FULFILLED')}</button></div>
        <div id="ixOut"></div>`;
      $('btnStampFulfilled').addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        img.style.filter = 'brightness(1.12) saturate(1.12)';
        fx.innerHTML = `
          <div class="fx-god-rays" style="opacity:0.85"></div>
          ${spawnMotesHtml(12)}
          <div class="fx-sky-crest">${bi('🕊️ 加百列报喜 · 耶稣＝耶和华拯救', 'Gabriel’s Annunciation · Jesus = The Lord Saves')}</div>
          <div class="fx-image-stamp">✅ 精准应验 · ISAIAH 7:14 FULFILLED</div>
        `;
        $('ixOut').innerHTML = `<div class="ix-result-banner">${bi('✨ 跨越 700 年的童女怀孕预言，在拿撒勒精准应验在马利亚身上！', 'Spoken 700 years earlier, Isaiah 7:14 was fulfilled in Nazareth!')}</div>`;
        markSceneDone(sc.id);
      });

    } else if (sc.id === 'd2_2') {
      const stops = [
        { km: '0 km', x: 18, y: 66, zh: '出发：拿撒勒', en: 'Start: Nazareth' },
        { km: '60 km', x: 40, y: 54, zh: '途经：撒玛利亚山路', en: 'Via: Samaria Hills' },
        { km: '130 km', x: 63, y: 45, zh: '经过：耶路撒冷城外', en: 'Pass: Jerusalem' },
        { km: '140 km', x: 83, y: 34, zh: '抵达：伯利恒马槽！', en: 'Arrive: Bethlehem!' }
      ];
      let step = 0;

      function drawStops() {
        const activePts = stops.slice(0, Math.max(1, step));
        const poly = activePts.map(p => `${p.x * 9.6},${p.y * 5.4}`).join(' ');
        fx.innerHTML = `
          <svg viewBox="0 0 960 540" style="width:100%;height:100%;position:absolute;inset:0;">
            <polyline points="${stops.map(p => `${p.x * 9.6},${p.y * 5.4}`).join(' ')}" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="3" stroke-dasharray="7 7"/>
            ${step > 1 ? `<polyline points="${poly}" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/>` : ''}
          </svg>
          ${step === 4 ? `<div class="fx-star-burst" style="left:83%;top:18%"></div>${spawnMotesHtml(8)}` : ''}
          ${stops.map((s, i) => `
            <button class="fx-medallion" data-fx-click="${i}" type="button"
              style="left:${s.x}%;top:${s.y}%;opacity:${i <= step ? 1 : 0.55};border-color:${i < step ? '#34d399' : '#fde047'}">
              ${i < step ? '✅' : '📍'} ${s.km}
            </button>`).join('')}
        `;
        fx.querySelectorAll('[data-fx-click]').forEach(el => el.addEventListener('click', () => advanceStop(Number(el.dataset.fxClick))));
        zone.innerHTML = `
          <div class="ix-btn-row">${stops.map((s, i) => `<button class="ix-chip-btn ${i < step ? 'unlocked' : ''}" data-i="${i}" type="button"><span>${i < step ? '✅' : '📍'}</span> ${bi(`${s.km} · ${s.zh}`, `${s.km} · ${s.en}`)}</button>`).join('')}</div>
          <div id="ixOut">${step === 4 ? `<div class="ix-result-banner">${bi('⭐ 140 公里翻山越岭抵达伯利恒！罗马帝国的人口普查完美应验了弥迦书 5:2！', '140 km complete! Caesar’s census brought them right to Bethlehem to fulfill Micah 5:2!')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(b => b.addEventListener('click', () => advanceStop(Number(b.dataset.i))));
      }

      function advanceStop(idx) {
        if (idx === step) {
          step++;
          if (window.JuniorAudio) window.JuniorAudio.sfx.correct(step);
          if (step === 4) { img.style.filter = 'brightness(1.1) saturate(1.12)'; markSceneDone(sc.id); }
          drawStops();
        } else if (idx > step) {
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          showToast('请按顺序依次点击下一个路标！', 'Tap the next waypoint in order!');
        }
      }
      drawStops();

    } else if (sc.id === 'd2_3') {
      let lit = new Set();
      const zones = [
        { zh: '夜空星域一', en: 'Sky Sector 1', x: 23, y: 44 },
        { zh: '中央天军星海', en: 'Sky Sector 2', x: 50, y: 66 },
        { zh: '伯利恒山谷星域', en: 'Sky Sector 3', x: 77, y: 44 }
      ];

      function syncD23() {
        const n = lit.size;
        img.style.filter = `brightness(${(0.55 + n * 0.2).toFixed(2)}) saturate(${(0.82 + n * 0.12).toFixed(2)})`;
        fx.innerHTML = `
          <div class="fx-god-rays" style="opacity:${(n / 3).toFixed(2)}"></div>
          ${n > 0 ? spawnMotesHtml(n * 5) : ''}
          ${zones.map((z, i) => lit.has(i)
            ? `<div class="fx-medallion" style="left:${z.x}%;top:${z.y}%">🎺 ${bi('荣光赞美 ♪', 'Angelic Praise ♫')}</div>`
            : `<button class="fx-dark-seal" style="left:${z.x}%;top:${z.y}%" data-fx-click="${i}" type="button">🌌 ${bi(z.zh, z.en)}</button>`
          ).join('')}
          ${n === 3 ? `<div class="fx-sky-crest">${bi('🎺 在至高之处荣耀归与神！（路加福音 2:14）', 'Glory to God in the Highest! (Luke 2:14)')}</div>` : ''}
        `;
        fx.querySelectorAll('[data-fx-click]').forEach(el => el.addEventListener('click', () => triggerStar(Number(el.dataset.fxClick))));
        zone.innerHTML = `
          <div class="ix-btn-row">${zones.map((z, i) => `<button class="ix-chip-btn ${lit.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button"><span>${lit.has(i) ? '✨' : '🌌'}</span> ${lit.has(i) ? bi('天军荣光照耀！', 'Glory Shines!') : bi(z.zh, z.en)}</button>`).join('')}</div>
          <div id="ixOut">${n === 3 ? `<div class="ix-result-banner">${bi('🎺 「在至高之处荣耀归与神！在地上平安归与祂所喜悦的人！」', '“Glory to God in the highest heaven, and on earth peace!”')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(btn => btn.addEventListener('click', () => triggerStar(Number(btn.dataset.i))));
      }
      function triggerStar(i) {
        if (lit.has(i)) return;
        lit.add(i);
        if (window.JuniorAudio) window.JuniorAudio.sfx.correct(lit.size + 1);
        syncD23();
        if (lit.size === 3) markSceneDone(sc.id);
      }
      syncD23();

    } else if (sc.id === 'd2_4') {
      const chests = [
        { icon: '👑', x: 24, y: 30, badgeZh: '黄金＝尊贵君王', badgeEn: 'Gold = Royal King', zh: '黄金宝匣', en: 'Gold Chest', meaningZh: '👑 黄金＝尊贵君王（耶稣是万王之王）', meaningEn: 'Gold = Royal King (Jesus is King of Kings)' },
        { icon: '🕊️', x: 50, y: 58, badgeZh: '乳香＝神圣祭司', badgeEn: 'Frankincense = Priest', zh: '乳香宝匣', en: 'Frankincense Chest', meaningZh: '🕊️ 乳香＝神圣大祭司（耶稣是神与人的中保）', meaningEn: 'Frankincense = Divine Priest (Mediator between God and us)' },
        { icon: '🌿', x: 76, y: 30, badgeZh: '没药＝代赎受苦伏笔', badgeEn: 'Myrrh = Sacrifice', zh: '没药宝匣', en: 'Myrrh Chest', meaningZh: '🌿 没药＝安葬香料（伏笔预告第3天：耶稣将为世人受苦代赎！）', meaningEn: 'Myrrh = Burial Spice (Foreshadowing Day 3: Jesus’ sacrifice on the Cross!)' }
      ];
      let opened = new Set();

      function syncD24() {
        img.style.filter = `brightness(${(0.94 + opened.size * 0.06).toFixed(2)}) saturate(1.1)`;
        fx.innerHTML = `
          ${opened.size > 0 ? spawnMotesHtml(opened.size * 4) : ''}
          ${opened.size === 3 ? `<div class="fx-star-burst" style="left:52%;top:18%"></div>` : ''}
          ${chests.map((c, i) => opened.has(i) ? `<div class="fx-medallion" style="left:${c.x}%;top:${c.y}%">${c.icon} ${bi(c.badgeZh, c.badgeEn)}</div>` : '').join('')}
        `;
        zone.innerHTML = `
          <div class="ix-btn-row">${chests.map((c, i) => `<button class="ix-chip-btn ${opened.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button"><span>🎁</span> ${bi(c.zh, c.en)}</button>`).join('')}</div>
          <div id="ixOut">${opened.size ? `<div class="ix-result-banner">${Array.from(opened).sort().map(k => `<div style="margin-bottom:6px;">${bi(chests[k].meaningZh, chests[k].meaningEn)}</div>`).join('')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            opened.add(Number(btn.dataset.i));
            if (window.JuniorAudio) window.JuniorAudio.sfx.lockUnlock();
            syncD24();
            if (opened.size === 3) markSceneDone(sc.id);
          });
        });
      }
      syncD24();

    } else if (sc.id === 'd3_1') {
      let sawSilver = false, choseObey = false;
      function syncD31() {
        img.style.filter = choseObey ? 'brightness(1.14) contrast(1.06)' : sawSilver ? 'brightness(0.86) saturate(0.85)' : '';
        fx.innerHTML = `
          ${sawSilver ? `<div class="fx-medallion" style="left:50%;top:58%;border-color:#cbd5e1;color:#e2e8f0;">🪙 ${bi('30银币 · 撒迦利亚书 11:12', '30 Coins · Zechariah 11:12')}</div>` : ''}
          ${choseObey ? `
            <div class="fx-god-rays" style="opacity:0.9"></div>
            ${spawnMotesHtml(10)}
            <div class="fx-sky-crest">${bi('🙏 「不要照我的意思，只要照你的意思！」', '“Not My will, but Yours be done!”')}</div>
          ` : ''}
        `;
      }
      zone.innerHTML = `
        <div class="ix-btn-row">
          <button class="ix-chip-btn" id="btnSilver" type="button"><span>🪙</span> ${bi('犹大的选择：30块银子', 'Judas: 30 Silver Coins')}</button>
          <button class="ix-chip-btn" id="btnObey" type="button"><span>🙏</span> ${bi('耶稣的选择：顺服天父旨意', 'Jesus: Obey Father’s Will')}</button>
        </div>
        <div id="ixOut"></div>`;
      $('btnSilver').addEventListener('click', () => {
        sawSilver = true; syncD31();
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        $('ixOut').innerHTML = `<div style="color:#92400e;font-weight:700;">🪙 ${bi('撒迦利亚书 11:12 早就预言了 30 块银子的背叛——请再点击耶稣的选择。', 'Zechariah 11:12 foretold the 30 pieces of silver—now tap Jesus’ choice!')}</div>`;
      });
      $('btnObey').addEventListener('click', () => {
        choseObey = true;
        $('btnObey').classList.add('unlocked');
        syncD31();
        if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        $('ixOut').innerHTML = `<div class="ix-result-banner">${bi('❤️ 「不要照我的意思，只要照你的意思！」因着耶稣在客西马尼园的顺服，我们才有救恩！', '“Not My will, but Yours be done!” Because Jesus obeyed in love, we have salvation!')}</div>`;
        markSceneDone(sc.id);
      });

    } else if (sc.id === 'd3_2') {
      let paid = false, torn = false;
      function syncD32() {
        img.style.filter = torn ? 'brightness(1.16) saturate(1.15)' : paid ? 'brightness(1.02)' : 'brightness(0.75)';
        fx.classList.toggle('fx-veil-torn', torn);
        fx.innerHTML = `
          ${torn ? `<div class="fx-god-rays" style="opacity:0.95"></div>${spawnMotesHtml(12)}` : ''}
          <div class="fx-full-veil-half fx-full-veil-left"></div>
          <div class="fx-full-veil-half fx-full-veil-right"></div>
          ${!paid ? `<div class="fx-sky-crest" style="background:rgba(59,7,100,0.92);border-color:#c084fc;">${bi('🟣 圣殿厚重幔子（隔绝神与人）', 'The Heavy Temple Curtain')}</div>` : ''}
          ${paid ? `<div class="fx-image-stamp">✝️ 成了！TETELESTAI · PAID IN FULL</div>` : ''}
          ${torn ? `<div class="fx-sky-crest">${bi('✨ 圣殿幔子从上到下裂为两半！通往天父的路敞开了！', 'Temple Veil Torn Top-to-Bottom! Way to God Open!')}</div>` : ''}
        `;
      }
      syncD32();
      zone.innerHTML = `
        <div class="ix-btn-row">
          <button class="btn-gold-primary" id="btnPayDebt" type="button"><span>🖋️</span> ${bi('步骤1：盖下「成了！罪债付清」', 'Step 1: Stamp PAID IN FULL')}</button>
          <button class="ix-chip-btn" id="btnTearVeil" type="button" disabled><span>⚡</span> ${bi('步骤2：见证圣殿幔子从上到下裂开', 'Step 2: Tear the Temple Veil')}</button>
        </div>
        <div id="ixOut"></div>`;
      $('btnPayDebt').addEventListener('click', () => {
        paid = true;
        if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        syncD32();
        $('btnTearVeil').disabled = false;
      });
      $('btnTearVeil').addEventListener('click', () => {
        if (!paid) return;
        torn = true;
        frame.classList.add('quake');
        $('btnTearVeil').classList.add('unlocked');
        syncD32();
        if (window.JuniorAudio) window.JuniorAudio.sfx.veilTear();
        $('ixOut').innerHTML = `<div class="ix-result-banner">${bi('✝️ 罪债全数还清！神亲自从上到下裂开幔子，欢迎我们随时坦然来到祂面前！', 'Paid in full! God tore the curtain from top to bottom!')}</div>`;
        markSceneDone(sc.id);
      });

    } else if (sc.id === 'd3_3') {
      let rolled = false;
      function syncD33() {
        img.style.filter = rolled ? 'brightness(1.15) saturate(1.18)' : 'brightness(0.54) saturate(0.75)';
        fx.innerHTML = `
          ${rolled ? `<div class="fx-god-rays" style="opacity:0.95"></div>${spawnMotesHtml(14)}<div class="fx-sky-crest">${bi('🌅 祂不在这里，已经照祂所说的复活了！', 'He Is Not Here — He Has Risen!')}</div>` : ''}
          <button class="fx-tomb-boulder ${rolled ? 'rolled' : ''}" data-fx-click="roll" type="button">
            🪨${rolled ? bi('空坟墓', 'EMPTY!') : bi('点击滚开', 'TAP ROLL')}
          </button>
        `;
        const b = fx.querySelector('[data-fx-click="roll"]');
        if (b && !rolled) b.addEventListener('click', doRoll);
      }
      function doRoll() {
        if (rolled) return;
        rolled = true;
        frame.classList.add('quake');
        if (window.JuniorAudio) window.JuniorAudio.sfx.tombRoll();
        syncD33();
        const btn = $('btnRollTomb');
        if (btn) btn.disabled = true;
        $('ixOut').innerHTML = `<div class="ix-result-banner">${bi('🎉 哈利路亚！墓石滚开，空坟墓发出荣耀晨光，耶稣胜过死亡永远活着！', 'Hallelujah! The stone rolled away and Jesus lives forevermore!')}</div>`;
        markSceneDone(sc.id);
      }
      syncD33();
      zone.innerHTML = `
        <div><button class="btn-gold-primary" id="btnRollTomb" type="button"><span>🌅</span> ${bi('点击滚开墓门巨石（也可直接点击画中巨石）！', 'Tap to Roll Away the Tomb Stone!')}</button></div>
        <div id="ixOut"></div>`;
      $('btnRollTomb').addEventListener('click', doRoll);

    } else if (sc.id === 'd3_4') {
      const choices = [
        { id: 'know', icon: '📖', badgeZh: '心愿：渴慕认识主耶稣', badgeEn: 'Desire: Know Jesus More', zh: '我想更多读圣经认识耶稣', en: 'I want to know Jesus more through the Bible' },
        { id: 'trust', icon: '❤️', badgeZh: '决定：信靠救主耶稣', badgeEn: 'Decision: Trust Jesus', zh: '我愿意相信并接受耶稣作我的救主', en: 'I choose to trust Jesus as my Savior' },
        { id: 'share', icon: '🌟', badgeZh: '使命：分享福音好消息', badgeEn: 'Mission: Share Good News', zh: '我要把耶稣的爱分享给家人朋友', en: 'I want to share Jesus’ love with others' }
      ];
      function syncD34() {
        const picked = choices.find(c => c.id === state.faithResponse);
        if (picked) {
          img.style.filter = 'brightness(1.14) saturate(1.16)';
          fx.innerHTML = `
            <div class="fx-god-rays" style="opacity:0.9"></div>
            ${spawnMotesHtml(12)}
            <div class="fx-sky-crest">${bi('👑 上帝永不改变的救赎计划 · 因信得生', 'God’s Unchanging Plan · Life in His Name')}</div>
            <div class="fx-scroll-inscription" style="left:53%;top:66%">${picked.icon} ${bi(picked.badgeZh, picked.badgeEn)}</div>
          `;
        } else {
          fx.innerHTML = spawnMotesHtml(4);
        }
      }
      syncD34();
      zone.innerHTML = `
        <div class="ix-btn-row">${choices.map(c => `<button class="ix-chip-btn ${state.faithResponse === c.id ? 'unlocked' : ''}" data-fid="${c.id}" type="button"><span>${c.icon}</span> ${bi(c.zh, c.en)}</button>`).join('')}</div>
        <div id="ixOut"></div>`;
      zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.faithResponse = btn.dataset.fid;
          saveState();
          zone.querySelectorAll('.ix-chip-btn').forEach(b => b.classList.remove('unlocked'));
          btn.classList.add('unlocked');
          if (window.JuniorAudio) window.JuniorAudio.sfx.fanfare();
          syncD34();
          markSceneDone(sc.id);
          $('ixOut').innerHTML = `
            <div class="ix-result-banner" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <span>🙏 ${bi('你的回应已铭刻在时光卷轴上！愿主耶稣常与你同在！', 'Your response is inscribed on the scroll! May Jesus walk with you always!')}</span>
              <button class="btn-gold-primary" id="btnOpenCertFromScene" type="button"><span>🏆</span> ${bi('打开我的探险证书', 'Open My Certificate')}</button>
            </div>`;
          $('btnOpenCertFromScene').addEventListener('click', openBadgeModal);
        });
      });
    }
  }

  /* ==================== GAMES HUB & LAUNCHER ==================== */
  function renderGamesHub() {
    const html = GAMES_META.map(g => {
      const cleared = state.clearedGames.includes(g.id);
      return `
        <article class="game-tile" data-game-id="${g.id}">
          <div class="game-tile-banner">
            <img src="${g.banner}" alt="${g.zh}" loading="lazy" />
            <div class="game-tile-banner-scrim"></div>
            <div class="game-tile-ico">${g.icon}</div>
            ${cleared ? `<span class="game-cleared-tag">✅ 已通关</span>` : ''}
          </div>
          <div class="game-tile-body">
            <h3>${bi(g.zh, g.en)}</h3>
            <p>${bi(g.descZh, g.descEn)}</p>
            <div class="game-tile-meta">
              <span>🟢🟡🔴 3 Tiers</span>
              <span>${bi('立即挑战 →', 'Play Quest →')}</span>
            </div>
          </div>
        </article>`;
    }).join('');

    const hub = $('gamesHubGrid');
    const preview = $('homeGamesPreview');
    if (hub) hub.innerHTML = html;
    if (preview) preview.innerHTML = html;

    document.querySelectorAll('.game-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const gid = tile.dataset.gameId;
        if (currentView !== 'games') switchView('games');
        launchGame(gid);
      });
    });
  }

  function showGamesHub() {
    clearGameTimer();
    VoicePlayer.stop();
    activeGameId = null;
    $('gamesHubPanel').classList.remove('hidden');
    $('gameStagePanel').classList.add('hidden');
    renderGamesHub();
  }

  function launchGame(gameId) {
    clearGameTimer();
    VoicePlayer.stop();
    activeGameId = gameId;
    const meta = GAMES_META.find(g => g.id === gameId);
    if (!meta) return;

    $('gamesHubPanel').classList.add('hidden');
    $('gameStagePanel').classList.remove('hidden');
    $('activeGameTitle').innerHTML = `<span>${meta.icon}</span> ${bi(meta.zh, meta.en)}`;
    syncDifficultyButtons();

    if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
    const mount = $('gameCanvasMount');
    mount.innerHTML = '';

    const starters = { g1: startG1, g2: startG2, g3: startG3, g4: startG4, g5: startG5, g6: startG6, g7: startG7, g8: startG8 };
    if (starters[gameId]) starters[gameId](mount, state.difficulty);
  }

  function renderVictory(mount, gameId, titleZh, titleEn, summaryZh, summaryEn, xpGain = 80) {
    clearGameTimer();
    markGameCleared(gameId, xpGain);
    if (window.JuniorAudio) window.JuniorAudio.sfx.fanfare();
    mount.innerHTML = `
      <div class="victory-panel">
        <div style="font-size:3.2rem;">🏆</div>
        <h3>${bi(titleZh, titleEn)}</h3>
        <div style="color:#e2e8f0;max-width:540px;margin:10px auto;">${bi(summaryZh, summaryEn)}</div>
        <div style="color:#fde047;font-weight:900;font-size:1.05rem;margin-top:8px;">+${xpGain} XP · 🏅 ${bi('探险勋章已入库！', 'Badge Unlocked!')}</div>
        <div class="victory-actions">
          <button class="btn-gold-primary" id="btnReplayGame" type="button"><span>🔄</span> ${bi('再玩一次', 'Play Again')}</button>
          <button class="btn-glass-secondary" id="btnVictoryHub" type="button"><span>🎮</span> ${bi('挑战其他游戏', 'More Games')}</button>
        </div>
      </div>`;
    $('btnReplayGame').addEventListener('click', () => launchGame(gameId));
    $('btnVictoryHub').addEventListener('click', showGamesHub);
  }

  /* ==================== GAME 1: 预言侦探连线 (ILLUSTRATED CARDS + SVG LASER BEAMS!) ==================== */
  const G1_PAIRS = [
    { id: 'p1', img: 'images/d1_1_eden_promise.jpg', otRef: '创世记 3:15 · Gen 3:15', otZh: '女人的后裔要伤蛇的头', otEn: 'Offspring of woman crushes serpent', ntRef: '加拉太书 4:4 · Gal 4:4', ntZh: '耶稣为女子所生胜过恶者', ntEn: 'Jesus born of a woman defeats evil' },
    { id: 'p2', img: 'images/d1_2_isaiah_scroll.jpg', otRef: '以赛亚书 7:14 · Isa 7:14', otZh: '童女怀孕生子名叫以马内利', otEn: 'Virgin bears a son called Immanuel', ntRef: '马太福音 1:23 · Matt 1:23', ntZh: '童女马利亚因圣灵怀了耶稣', ntEn: 'Virgin Mary conceives Jesus' },
    { id: 'p3', img: 'images/d1_3_bethlehem_hills.jpg', otRef: '弥迦书 5:2 · Mic 5:2', otZh: '救主必出于犹大小城伯利恒', otEn: 'Ruler of Israel born in Bethlehem', ntRef: '路加福音 2:4 · Luke 2:4', ntZh: '约瑟带马利亚赴伯利恒生耶稣', ntEn: 'Jesus born in Bethlehem during census' },
    { id: 'p4', img: 'images/00_hero_chronicles.jpg', otRef: '耶利米书 23:5 · Jer 23:5', otZh: '给大卫兴起公义的君王苗裔', otEn: 'Righteous Branch from King David', ntRef: '马太福音 1:1 · Matt 1:1', ntZh: '耶稣是大卫王家族合法后裔', ntEn: 'Jesus is the Royal Son of David' },
    { id: 'p5', img: 'images/d2_4_magi_star.jpg', otRef: '以赛亚书 60:6 · Isa 60:6', otZh: '列国献上黄金与乳香赞美主', otEn: 'Nations bring gold & frankincense', ntRef: '马太福音 2:11 · Matt 2:11', ntZh: '东方博士献上黄金乳香没药', ntEn: 'Magi present gold, frankincense & myrrh' },
    { id: 'p6', img: 'images/d3_1_gethsemane.jpg', otRef: '撒迦利亚书 11:12 · Zech 11:12', otZh: '被出卖的工价正好三十块银子', otEn: 'Betrayed for thirty pieces of silver', ntRef: '马太福音 26:15 · Matt 26:15', ntZh: '犹大为三十块银子出卖耶稣', ntEn: 'Judas betrays Jesus for 30 silver coins' },
    { id: 'p7', img: 'images/d3_2_calvary_cross.jpg', otRef: '诗篇 22:16 · Ps 22:16', otZh: '他们扎了我的手，我的脚', otEn: 'They pierce my hands and my feet', ntRef: '约翰福音 19:18 · John 19:18', ntZh: '耶稣在各各他为我们钉十架', ntEn: 'Jesus crucified for us at Golgotha' },
    { id: 'p8', img: 'images/d3_3_empty_tomb.jpg', otRef: '诗篇 16:10 · Ps 16:10', otZh: '不叫你的圣者见朽坏', otEn: 'Will not let Your Holy One see decay', ntRef: '马太福音 28:6 · Matt 28:6', ntZh: '第三天清晨耶稣从死里复活', ntEn: 'Jesus rose alive on the third morning' }
  ];

  function startG1(mount, diff) {
    const count = diff === 'easy' ? 4 : diff === 'normal' ? 6 : 8;
    const active = shuffle(G1_PAIRS).slice(0, count);
    const otList = shuffle(active);
    const ntList = shuffle(active);
    let selectedOt = null;
    let selectedNt = null;
    let matched = new Set();
    let mistakes = 0, combo = 0;
    let timeLeft = diff === 'hard' ? 80 : 0;

    function formatRefBadge(refStr) {
      const parts = refStr.split(' · ');
      if (parts.length !== 2) return refStr;
      if (state.lang === 'zh') return parts[0];
      if (state.lang === 'en') return parts[1];
      return refStr;
    }

    function isStackedMobile() {
      return window.innerWidth <= 780;
    }

    function scrollSectionIntoView(el, block = 'start') {
      if (!el || !isStackedMobile()) return;
      el.scrollIntoView({ behavior: 'smooth', block });
    }

    function updateLines() {
      const svg = $('g1SvgLines');
      const board = $('g1Board');
      if (!svg || !board || isStackedMobile()) return;
      const bRect = board.getBoundingClientRect();
      if (bRect.width < 10) return;
      svg.setAttribute('viewBox', `0 0 ${bRect.width} ${bRect.height}`);

      let paths = `
        <defs>
          <linearGradient id="goldEmeraldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#10b981"/>
          </linearGradient>
        </defs>`;

      matched.forEach(pid => {
        const otDot = board.querySelector(`[data-ot="${pid}"] .port-dot`);
        const ntDot = board.querySelector(`[data-nt="${pid}"] .port-dot`);
        if (!otDot || !ntDot) return;
        const r1 = otDot.getBoundingClientRect();
        const r2 = ntDot.getBoundingClientRect();
        const x1 = r1.left + r1.width / 2 - bRect.left;
        const y1 = r1.top + r1.height / 2 - bRect.top;
        const x2 = r2.left + r2.width / 2 - bRect.left;
        const y2 = r2.top + r2.height / 2 - bRect.top;
        const cx1 = x1 + (x2 - x1) * 0.45;
        const cx2 = x1 + (x2 - x1) * 0.55;
        paths += `<path class="beam-line" d="M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}" />`;
        paths += `<circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="4.5" fill="#fef08a"/>`;
      });
      svg.innerHTML = paths;
    }

    function handlePairAttempt(pickedId, targetId, wrongBtn) {
      if (pickedId === targetId) {
        matched.add(targetId);
        combo++;
        selectedOt = null;
        selectedNt = null;
        if (window.JuniorAudio) window.JuniorAudio.sfx.correct(combo);
        draw();
        if (matched.size === count) {
          setTimeout(() => {
            renderVictory(mount, 'g1', '预言侦探全胜破案！', 'Prophecy Detective Cleared!',
              `你成功配对印证了 ${count} 组跨越千年的圣经预言！`,
              `You connected all ${count} Old-to-New Testament prophecies!`,
              diff === 'hard' ? 120 : diff === 'normal' ? 90 : 70);
          }, 650);
        } else if (isStackedMobile()) {
          showToast(`✅ 配对成功！连击 ×${combo}`, `Matched! Combo ×${combo}`);
          setTimeout(() => {
            const otCol = $('g1OtCol');
            const nextCard = otCol && (otCol.querySelector('.evidence-card:not(.matched)') || otCol);
            scrollSectionIntoView(nextCard, 'center');
          }, 480);
        }
      } else {
        mistakes++;
        combo = 0;
        if (wrongBtn) {
          wrongBtn.classList.add('wrong-shake');
          setTimeout(() => wrongBtn.classList.remove('wrong-shake'), 400);
        }
        if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
      }
    }

    function draw() {
      const pickedOtObj = selectedOt ? active.find(x => x.id === selectedOt) : null;
      const pickedNtObj = selectedNt ? active.find(x => x.id === selectedNt) : null;

      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🔍 ${bi(`破案连线：${matched.size} / ${count}`, `Verified: ${matched.size} / ${count}`)}</span>
          <span class="hud-stat">🔥 ${bi(`连击 ×${combo}`, `Combo ×${combo}`)}</span>
          <span class="hud-stat">❌ ${bi(`失误：${mistakes}`, `Mistakes: ${mistakes}`)}</span>
          ${diff === 'hard' ? `<span class="hud-stat hud-timer" id="g1Timer">⏱️ ${timeLeft}s</span>` : ''}
        </div>
        <div class="detective-board" id="g1Board">
          <svg class="detective-svg-layer" id="g1SvgLines"></svg>
          <div class="detective-col" id="g1OtCol">
            <div class="match-col-title"><span>📜</span> ${bi('旧约预言证物（点选其一）', 'OT Prophecy Scrolls (Select)')}</div>
            ${pickedNtObj ? `
              <div class="g1-target-banner">
                <div class="g1-target-info">
                  <span class="g1-target-kicker">📌 ${bi('已选新约应验 · 请在下方点选对应的旧约预言：', 'Selected NT · Tap its matching OT prophecy below:')}</span>
                  <strong>${formatRefBadge(pickedNtObj.ntRef)}</strong>
                  <div>${bi(pickedNtObj.ntZh, pickedNtObj.ntEn)}</div>
                </div>
                <button class="pk-mini-btn" id="btnG1CancelNt" type="button">✕ ${bi('重选', 'Cancel')}</button>
              </div>` : ''}
            ${otList.map(p => `
              <button class="evidence-card ot-side ${selectedOt === p.id ? 'selected' : ''} ${matched.has(p.id) ? 'matched' : ''}" data-ot="${p.id}" ${matched.has(p.id) ? 'disabled' : ''} type="button">
                <img src="${p.img}" alt="" class="evidence-thumb" />
                <div>
                  <span class="evidence-ref">${formatRefBadge(p.otRef)}</span>
                  ${bi(p.otZh, p.otEn)}
                </div>
                <span class="port-dot"></span>
              </button>`).join('')}
          </div>
          <div class="detective-mid-spacer"></div>
          <div class="detective-col" id="g1NtCol">
            <div class="match-col-title"><span>✨</span> ${bi('新约应验现场（连接配对）', 'NT Fulfillments (Connect)')}</div>
            ${pickedOtObj ? `
              <div class="g1-target-banner">
                <div class="g1-target-info">
                  <span class="g1-target-kicker">📌 ${bi('已选旧约预言 · 请在下方点选对应的新约应验：', 'Selected OT · Tap its matching NT fulfillment below:')}</span>
                  <strong>${formatRefBadge(pickedOtObj.otRef)}</strong>
                  <div>${bi(pickedOtObj.otZh, pickedOtObj.otEn)}</div>
                </div>
                <button class="pk-mini-btn" id="btnG1BackOt" type="button">▴ ${bi('重选', 'Back')}</button>
              </div>` : ''}
            ${ntList.map(p => `
              <button class="evidence-card nt-side ${selectedNt === p.id ? 'selected' : ''} ${matched.has(p.id) ? 'matched' : ''}" data-nt="${p.id}" ${matched.has(p.id) ? 'disabled' : ''} type="button">
                <span class="port-dot"></span>
                <img src="${p.img}" alt="" class="evidence-thumb" />
                <div>
                  <span class="evidence-ref">${formatRefBadge(p.ntRef)}</span>
                  ${bi(p.ntZh, p.ntEn)}
                </div>
              </button>`).join('')}
          </div>
        </div>`;

      requestAnimationFrame(updateLines);

      const backOtBtn = $('btnG1BackOt');
      if (backOtBtn) {
        backOtBtn.addEventListener('click', () => {
          selectedOt = null;
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
          requestAnimationFrame(() => scrollSectionIntoView($('g1OtCol'), 'start'));
        });
      }

      const cancelNtBtn = $('btnG1CancelNt');
      if (cancelNtBtn) {
        cancelNtBtn.addEventListener('click', () => {
          selectedNt = null;
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
          requestAnimationFrame(() => scrollSectionIntoView($('g1NtCol'), 'start'));
        });
      }

      mount.querySelectorAll('[data-ot]').forEach(btn => {
        btn.addEventListener('click', () => {
          const otId = btn.dataset.ot;
          if (selectedNt) {
            handlePairAttempt(selectedNt, otId, btn);
            return;
          }
          selectedOt = otId;
          selectedNt = null;
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
          setTimeout(() => scrollSectionIntoView($('g1NtCol'), 'start'), 120);
        });
      });

      mount.querySelectorAll('[data-nt]').forEach(btn => {
        btn.addEventListener('click', () => {
          const ntId = btn.dataset.nt;
          if (selectedOt) {
            handlePairAttempt(selectedOt, ntId, btn);
            return;
          }
          selectedNt = ntId;
          selectedOt = null;
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
          setTimeout(() => scrollSectionIntoView($('g1OtCol'), 'start'), 120);
        });
      });
    }

    draw();
    window.addEventListener('resize', updateLines);
    if (diff === 'hard') {
      activeGameTimer = setInterval(() => {
        timeLeft--;
        const tEl = $('g1Timer');
        if (tEl) tEl.textContent = `⏱️ ${timeLeft}s`;
        if (timeLeft <= 0) {
          clearGameTimer();
          showToast('时间到！再来一局挑战手速吧！', 'Time is up! Try again!');
          launchGame('g1');
        }
      }, 1000);
    }
  }

  /* ==================== GAME 2: 救赎历史时间轴 (VISUAL TIME-PORTAL PHOTO CARDS!) ==================== */
  const G2_EVENTS = [
    { order: 1, img: 'images/d1_1_eden_promise.jpg', eraZh: '创世记', eraEn: 'Genesis', zh: '伊甸园发出首个救赎曙光应许', en: 'First rescue promise in Eden' },
    { order: 2, img: 'images/d1_2_isaiah_scroll.jpg', eraZh: '主前700年', eraEn: '~700 BC', zh: '以赛亚预言童女生子以马内利', en: 'Isaiah foretells Immanuel' },
    { order: 3, img: 'images/d1_3_bethlehem_hills.jpg', eraZh: '主前700年', eraEn: '~700 BC', zh: '弥迦雷达锁定救主生于伯利恒', en: 'Micah pinpoints Bethlehem' },
    { order: 4, img: 'images/d2_1_annunciation.jpg', eraZh: '新约开启', eraEn: 'Nazareth', zh: '天使加百列在拿撒勒向马利亚报喜', en: 'Gabriel visits Mary in Nazareth' },
    { order: 5, img: 'images/d2_2_journey_bethlehem.jpg', eraZh: '普查之路', eraEn: '140 km Trip', zh: '约瑟与马利亚长途跋涉赴伯利恒', en: 'Joseph & Mary travel to Bethlehem' },
    { order: 6, img: 'images/d2_3_shepherds_glory.jpg', eraZh: '圣诞之夜', eraEn: 'Nativity', zh: '耶稣降生，天军向牧羊人高唱赞美', en: 'Angels proclaim Jesus’ birth' },
    { order: 7, img: 'images/d2_4_magi_star.jpg', eraZh: '伯利恒之星', eraEn: 'The Star', zh: '东方博士献上黄金、乳香与没药', en: 'Magi bring 3 prophetic gifts' },
    { order: 8, img: 'images/d3_1_gethsemane.jpg', eraZh: '受难前夕', eraEn: 'Gethsemane', zh: '客西马尼园耶稣顺服天父祷告', en: 'Jesus prays in Gethsemane' },
    { order: 9, img: 'images/d3_2_calvary_cross.jpg', eraZh: '各各他山', eraEn: 'Calvary', zh: '十架宣告「成了！」，圣殿幔子裂开', en: 'Cross victory & torn Temple veil' },
    { order: 10, img: 'images/d3_3_empty_tomb.jpg', eraZh: '第三天清晨', eraEn: 'Easter Dawn', zh: '墓石滚开！主耶稣荣耀复活得胜', en: 'Empty Tomb! Jesus rises alive!' }
  ];

  function startG2(mount, diff) {
    const subset = diff === 'easy'
      ? [G2_EVENTS[0], G2_EVENTS[2], G2_EVENTS[5], G2_EVENTS[8], G2_EVENTS[9]]
      : diff === 'normal'
      ? [G2_EVENTS[0], G2_EVENTS[1], G2_EVENTS[3], G2_EVENTS[5], G2_EVENTS[6], G2_EVENTS[8], G2_EVENTS[9]]
      : G2_EVENTS.slice(0, 9);

    let placed = [];
    let pool = shuffle(subset);
    let mistakes = 0;

    function draw() {
      const pct = Math.round((placed.length / subset.length) * 100);
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🌀 ${bi(`已激活时空门：${placed.length} / ${subset.length}`, `Portals Lit: ${placed.length} / ${subset.length}`)}</span>
          <span class="hud-stat">⚡ ${pct}%</span>
          <span class="hud-stat">❌ ${bi(`偏差：${mistakes}`, `Misses: ${mistakes}`)}</span>
        </div>
        <div class="chronos-progress-rail"><div class="chronos-progress-fill" style="width:${pct}%"></div></div>

        <div class="chronos-portal-grid">
          ${subset.map((_, i) => {
            const item = placed[i];
            const isNext = i === placed.length;
            if (item) {
              return `
                <div class="portal-slot filled">
                  <span class="portal-num-badge">✓</span>
                  <img src="${item.img}" alt="" class="portal-slot-img" />
                  <div class="portal-slot-scrim">${bi(item.zh, item.en)}</div>
                </div>`;
            }
            return `
              <div class="portal-slot ${isNext ? 'next-active' : ''}">
                <span class="portal-num-badge">${i + 1}</span>
                <div style="font-size:1.5rem;margin-bottom:4px;">${isNext ? '🌀' : '🔒'}</div>
                <div style="font-size:0.76rem;color:${isNext ? '#bae6fd' : '#94a3b8'};font-weight:800;">
                  ${isNext ? bi(`点选第 ${i + 1} 张图卡充能`, `Pick Card #${i + 1}`) : bi('待解锁时空门', 'Locked Portal')}
                </div>
              </div>`;
          }).join('')}
        </div>

        <div class="match-col-title" style="margin-bottom:10px;"><span>🃏</span> ${bi('圣经图卡牌库（按历史先后点选图卡送入传送门）', 'Illustrated Story Deck (Tap the earliest remaining card)')}</div>
        <div class="chronos-photo-pool">
          ${pool.map(ev => `
            <button class="chronos-photo-card" data-ord="${ev.order}" type="button">
              <img src="${ev.img}" alt="" class="chronos-card-img" />
              <div>
                ${diff !== 'hard' ? `<span class="chronos-era-tag">${ev.eraZh} · ${ev.eraEn}</span>` : ''}
                ${bi(ev.zh, ev.en)}
              </div>
            </button>`).join('')}
        </div>`;

      mount.querySelectorAll('.chronos-photo-card').forEach(btn => {
        btn.addEventListener('click', () => {
          const ord = Number(btn.dataset.ord);
          const expected = subset[placed.length].order;
          if (ord === expected) {
            const chosen = pool.find(e => e.order === ord);
            placed.push(chosen);
            pool = pool.filter(e => e.order !== ord);
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(placed.length);
            if (placed.length === subset.length) {
              renderVictory(mount, 'g2', '时空传送门全线贯通！', 'Chronos Portals Activated!',
                `你用图卡点亮了全部 ${subset.length} 座救赎历史传送门！`,
                `You unlocked all ${subset.length} salvation history portals in order!`,
                diff === 'hard' ? 125 : 90);
            } else {
              draw();
            }
          } else {
            mistakes++;
            btn.classList.add('wrong-shake');
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            showToast('还有更早发生的圣经事件哦！再看一眼牌库图卡！', 'Another card happened earlier in history—check the illustrations!');
            setTimeout(() => btn.classList.remove('wrong-shake'), 400);
          }
        });
      });
    }
    draw();
  }

  /* ==================== GAME 3: 圣经百万大闯关 (SPOTLIGHT IMAGE + JEWEL BUZZERS!) ==================== */
  const G3_QUESTIONS = [
    { img: 'images/d1_1_eden_promise.jpg', qZh: '圣经中第一个关于救主降临的应许出现在哪一卷书？', qEn: 'Which book contains the Bible’s very first promise of a Savior?', opts: [{ zh: '创世记 3:15', en: 'Genesis 3:15' }, { zh: '出埃及记', en: 'Exodus' }, { zh: '诗篇', en: 'Psalms' }, { zh: '马太福音', en: 'Matthew' }], ans: 0, hintZh: '在伊甸园里发出的「女人的后裔」应许！', hintEn: 'The “offspring of the woman” promise in Eden!' },
    { img: 'images/d1_2_isaiah_scroll.jpg', qZh: '先知以赛亚预言救主名叫「以马内利」，意思是什么？', qEn: 'What does the prophetic name “Immanuel” mean?', opts: [{ zh: '大卫之城', en: 'City of David' }, { zh: '神与我们同在', en: 'God with us' }, { zh: '和平使者', en: 'Peacemaker' }, { zh: '全能君王', en: 'Mighty King' }], ans: 1, hintZh: '马太福音 1:23 专门解释了这个名字的含义。', hintEn: 'Matthew 1:23 translates this name directly.' },
    { img: 'images/d1_3_bethlehem_hills.jpg', qZh: '哪一位旧约先知提前 700 年精准预言救主生在伯利恒？', qEn: 'Which prophet predicted 700 years early that Jesus would be born in Bethlehem?', opts: [{ zh: '先知约拿', en: 'Prophet Jonah' }, { zh: '先知弥迦', en: 'Prophet Micah' }, { zh: '先知但以理', en: 'Prophet Daniel' }, { zh: '族长挪亚', en: 'Noah' }], ans: 1, hintZh: '经文出处是 5 章 2 节！', hintEn: 'Look for chapter 5, verse 2!' },
    { img: 'images/d1_2_isaiah_scroll.jpg', qZh: '以赛亚书 9:6 列出救主的四个尊称，哪一项不在其中？', qEn: 'Which title is NOT one of the four royal titles in Isaiah 9:6?', opts: [{ zh: '奇妙策士', en: 'Wonderful Counselor' }, { zh: '全能的神', en: 'Mighty God' }, { zh: '和平的君', en: 'Prince of Peace' }, { zh: '严厉的法官', en: 'Strict Judge' }], ans: 3, hintZh: '四个尊称是：奇妙策士、全能的神、永在的父、和平的君。', hintEn: 'Counselor, Mighty God, Everlasting Father, Prince of Peace.' },
    { img: 'images/d2_2_journey_bethlehem.jpg', qZh: '是什么历史事件促使约瑟和马利亚走 140 公里回到伯利恒？', qEn: 'What event brought Joseph and Mary 140 km south to Bethlehem?', opts: [{ zh: '躲避战乱', en: 'Fleeing war' }, { zh: '罗马皇帝下令人口普查', en: 'Caesar Augustus’ census' }, { zh: '探望亲戚', en: 'Visiting relatives' }, { zh: '外出经商', en: 'Trading trip' }], ans: 1, hintZh: '路加福音 2:1 提到了凯撒亚古士督报名上册的旨意。', hintEn: 'Luke 2:1 mentions Caesar Augustus’ worldwide census.' },
    { img: 'images/d2_3_shepherds_glory.jpg', qZh: '天使把耶稣降生的大喜信息第一时间宣告给了谁？', qEn: 'Who received the very first angelic announcement of Jesus’ birth?', opts: [{ zh: '罗马巡抚', en: 'Roman Governor' }, { zh: '野地看守羊群的牧羊人', en: 'Shepherds in the fields' }, { zh: '希律王', en: 'King Herod' }, { zh: '圣殿祭司', en: 'Temple Priests' }], ans: 1, hintZh: '他们在伯利恒野地里夜间看守羊群。', hintEn: 'They were watching their flocks at night near Bethlehem.' },
    { img: 'images/d2_4_magi_star.jpg', qZh: '博士献上的三样礼物中，哪一样悄悄预告耶稣将来受苦代赎？', qEn: 'Which of the Magi’s gifts quietly foreshadowed Jesus’ burial and sacrifice?', opts: [{ zh: '黄金', en: 'Gold' }, { zh: '乳香', en: 'Frankincense' }, { zh: '没药', en: 'Myrrh' }, { zh: '珍珠', en: 'Pearls' }], ans: 2, hintZh: '古代专门用来安葬涂抹遗体的珍贵香料。', hintEn: 'An ancient burial spice pointing to the Cross.' },
    { img: 'images/d3_1_gethsemane.jpg', qZh: '犹大为了多少钱出卖耶稣，正好应验撒迦利亚书 11:12？', qEn: 'For how much did Judas betray Jesus, fulfilling Zechariah 11:12?', opts: [{ zh: '十块金币', en: '10 Gold Coins' }, { zh: '三十块银子', en: '30 Pieces of Silver' }, { zh: '一百块铜钱', en: '100 Bronze Coins' }, { zh: '五十块银子', en: '50 Silver Coins' }], ans: 1, hintZh: '是一个 3 开头的整十数字。', hintEn: 'A round number starting with 3.' },
    { img: 'images/d3_1_gethsemane.jpg', qZh: '耶稣被捕前在哪个园子里顺服祷告「只要照你的意思」？', qEn: 'In which garden did Jesus pray “Not My will, but Yours be done”?', opts: [{ zh: '伊甸园', en: 'Garden of Eden' }, { zh: '客西马尼园', en: 'Garden of Gethsemane' }, { zh: '空中花园', en: 'Hanging Gardens' }, { zh: '拿撒勒果园', en: 'Nazareth Orchard' }], ans: 1, hintZh: '位于耶路撒冷东面的橄榄山。', hintEn: 'On the Mount of Olives east of Jerusalem.' },
    { img: 'images/d3_2_calvary_cross.jpg', qZh: '耶稣在十字架上宣告「成了！」，圣殿里立刻发生了什么神迹？', qEn: 'What happened in the Temple the moment Jesus cried “It is finished!”?', opts: [{ zh: '屋顶发光', en: 'Roof glowed gold' }, { zh: '幔子从上到下裂为两半', en: 'Curtain tore top to bottom' }, { zh: '灯台熄灭', en: 'Lampstand went out' }, { zh: '号角自鸣', en: 'Trumpets sounded' }], ans: 1, hintZh: '神亲自从上到下打开了通往天父的道路！', hintEn: 'God opened direct access to the Father!' },
    { img: 'images/00_hero_chronicles.jpg', qZh: '一个人单靠巧合同时应验 8 个旧约预言的概率不到多少？', qEn: 'What are the odds of fulfilling just 8 OT prophecies purely by chance?', opts: [{ zh: '百分之一 (1/100)', en: '1 in 100' }, { zh: '一万分之一 (1/10⁴)', en: '1 in 10,000' }, { zh: '一千万亿亿分之一 (1/10¹⁷)', en: '1 in 10¹⁷ (100 Quadrillion)' }, { zh: '二分之一 (1/2)', en: '1 in 2' }], ans: 2, hintZh: '10 的 17 次方分之一！', hintEn: '1 out of 10 to the 17th power!' },
    { img: 'images/d3_3_empty_tomb.jpg', qZh: '主耶稣在受难后第几天清晨荣耀复活，胜过死亡？', qEn: 'On which morning did Jesus rise triumphantly from the tomb?', opts: [{ zh: '第二天清晨', en: 'Second morning' }, { zh: '第三天清晨', en: 'The third morning' }, { zh: '第七天清晨', en: 'Seventh morning' }, { zh: '第四十天', en: 'Fortieth day' }], ans: 1, hintZh: '正是复活节主日清晨！', hintEn: 'Easter Sunday morning!' }
  ];

  function startG3(mount, diff) {
    const total = diff === 'easy' ? 6 : diff === 'normal' ? 9 : 12;
    const qs = shuffle(G3_QUESTIONS).slice(0, total);
    let idx = 0, score = 0, combo = 0, used5050 = false, usedHint = false, answered = false;
    let timeLeft = diff === 'hard' ? 18 : 0;

    function startQTimer() {
      clearGameTimer();
      if (diff !== 'hard') return;
      timeLeft = 18;
      activeGameTimer = setInterval(() => {
        timeLeft--;
        const tEl = $('g3Timer');
        if (tEl) tEl.textContent = `⏱️ ${timeLeft}s`;
        if (timeLeft <= 0) { clearGameTimer(); handleAnswer(-1); }
      }, 1000);
    }

    function drawQ() {
      answered = false;
      const q = qs[idx];
      const prize = (idx + 1) * 100000;
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🎬 ${bi(`第 ${idx + 1} / ${total} 关`, `Stage ${idx + 1} / ${total}`)}</span>
          <span class="hud-stat">💎 ${prize.toLocaleString()} PTS</span>
          <span class="hud-stat">🔥 Combo ×${combo}</span>
          <span class="hud-stat">⚡ ${score}</span>
          ${diff === 'hard' ? `<span class="hud-stat hud-timer" id="g3Timer">⏱️ ${timeLeft}s</span>` : ''}
        </div>
        <div class="lifeline-bar">
          <button class="btn-glass-secondary" id="btn5050" ${used5050 ? 'disabled' : ''} type="button"><span>✂️</span> ${bi('50/50 排除两项', '50/50 Eliminate 2')}</button>
          <button class="btn-glass-secondary" id="btnHint" ${usedHint ? 'disabled' : ''} type="button"><span>📖</span> ${bi('圣经锦囊提示', 'Bible Hint Lifeline')}</button>
        </div>
        <div class="quiz-spotlight-card">
          <img src="${q.img}" alt="" class="quiz-spot-img" />
          <div>
            <div style="font-size:1.06rem;font-weight:900;">${bi(q.qZh, q.qEn)}</div>
            <div id="g3HintBox" style="margin-top:8px;color:#92400e;font-weight:800;font-size:0.86rem;"></div>
          </div>
        </div>
        <div class="quiz-options-grid">
          ${q.opts.map((o, i) => `
            <button class="quiz-opt-btn" data-opt="${i}" type="button">
              <span class="buzzer-gem gem-${i}">${String.fromCharCode(65 + i)}</span>
              ${bi(o.zh, o.en)}
            </button>`).join('')}
        </div>
        <div id="g3Feedback" style="margin-top:14px;"></div>`;

      $('btn5050').addEventListener('click', () => {
        if (used5050 || answered) return;
        used5050 = true; $('btn5050').disabled = true;
        shuffle([0, 1, 2, 3].filter(i => i !== q.ans)).slice(0, 2).forEach(w => {
          const b = mount.querySelector(`[data-opt="${w}"]`);
          if (b) b.classList.add('eliminated');
        });
        if (window.JuniorAudio) window.JuniorAudio.sfx.lockClick();
      });

      $('btnHint').addEventListener('click', () => {
        if (usedHint || answered) return;
        usedHint = true; $('btnHint').disabled = true;
        $('g3HintBox').innerHTML = `💡 ${bi(q.hintZh, q.hintEn)}`;
        if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
      });

      mount.querySelectorAll('[data-opt]').forEach(btn => btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.opt))));
      startQTimer();
    }

    function handleAnswer(choice) {
      if (answered) return;
      answered = true;
      clearGameTimer();
      const q = qs[idx];
      const ok = choice === q.ans;
      mount.querySelectorAll('[data-opt]').forEach(b => {
        b.disabled = true;
        const i = Number(b.dataset.opt);
        if (i === q.ans) b.classList.add('correct');
        else if (i === choice) b.classList.add('wrong');
      });

      if (ok) {
        combo++; score += 100 + combo * 25;
        if (window.JuniorAudio) window.JuniorAudio.sfx.correct(combo);
      } else {
        combo = 0;
        if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
      }

      const pkOpen = !$('teamPkDrawer').classList.contains('hidden');
      const pkQuick = pkOpen && ok ? `
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span style="font-size:0.82rem;color:#bae6fd;font-weight:800;">⚔️ ${bi('奖励答对小组：', 'Award Team PK:')}</span>
          ${state.teams.slice(0, state.pkTeamCount).map((t, ti) => `<button class="pk-mini-btn" data-award-team="${ti}" type="button">+20 ${t.name}</button>`).join('')}
        </div>` : '';

      $('g3Feedback').innerHTML = `
        <div class="glass-card" style="padding:14px;">
          <div style="font-weight:900;color:${ok ? '#6ee7b7' : '#fca5a5'};margin-bottom:6px;">
            ${ok ? bi('🎉 回答正确！聚光灯为你闪耀！', 'Correct! Spotlight Victory!') : bi('💡 别气馁！看看圣经答案解析：', 'Good try! Here is the Scripture clue:')}
          </div>
          <div style="font-size:0.88rem;color:#e2e8f0;">📖 ${bi(q.hintZh, q.hintEn)}</div>
          ${pkQuick}
          <div style="margin-top:12px;">
            <button class="btn-gold-primary" id="btnNextG3" type="button">${idx + 1 < total ? bi('下一关挑战 →', 'Next Stage →') : bi('登上冠军领奖台 🏆', 'Claim Trophy 🏆')}</button>
          </div>
        </div>`;

      mount.querySelectorAll('[data-award-team]').forEach(b => {
        b.addEventListener('click', () => {
          const ti = Number(b.dataset.awardTeam);
          state.teams[ti].score += 20; saveState(); renderTeamPk();
          b.disabled = true; b.textContent = '✅ +20';
          if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        });
      });

      $('btnNextG3').addEventListener('click', () => {
        idx++;
        if (idx < total) drawQ();
        else renderVictory(mount, 'g3', '圣经百万大闯关总冠军！', 'Millionaire Quiz Champion!',
          `总积分 ${score} 分！你的圣经敏锐度太棒了！`,
          `Final Score: ${score}! Brilliant Scripture mastery!`,
          diff === 'hard' ? 125 : 95);
      });
    }
    drawQ();
  }

  /* ==================== GAME 4: 救恩密室逃脱 (3D VAULT + 4 TACTILE MECHANISMS!) ==================== */
  function startG4(mount, diff) {
    let lockIdx = 0;

    function renderVaultShell(mechHtml, titleZh, titleEn, clueZh, clueEn) {
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🔐 ${bi(`金库进度：已解开 ${lockIdx} / 4 道机关锁`, `Vault Locks Cracked: ${lockIdx} / 4`)}</span>
          <span class="hud-stat">✨ ${diff.toUpperCase()}</span>
        </div>
        <div class="vault-arena">
          <div class="vault-door-visual">
            ${[0, 1, 2, 3].map(i => `<div class="vault-bolt b${i} ${i < lockIdx ? 'unlocked' : ''}">${i < lockIdx ? '🔓' : '🔒'}</div>`).join('')}
            <div class="vault-core-hub" style="transform:rotate(${lockIdx * 90}deg)">
              <span style="font-size:1.5rem;">⚙️</span>
              <span>${lockIdx}/4</span>
            </div>
          </div>
          <div class="parchment-card" style="margin-top:0;">
            <div class="mission-box-header"><span>🗝️</span> ${bi(titleZh, titleEn)}</div>
            <div style="margin-bottom:14px;font-weight:700;font-size:0.9rem;">${bi(clueZh, clueEn)}</div>
            ${mechHtml}
            <div id="g4Msg" style="margin-top:10px;font-weight:800;"></div>
          </div>
        </div>`;
    }

    function advanceLock() {
      if (window.JuniorAudio) window.JuniorAudio.sfx.lockUnlock();
      lockIdx++;
      if (lockIdx >= 4) {
        renderVictory(mount, 'g4', '复活清晨金库大门轰然开启！', 'Resurrection Vault Unlocked!',
          '你连破石刻键盘、圣殿星珠、三轮密码筒与伯利恒拱心石 4 大机关！',
          'You solved all 4 ancient tactile locks and opened the Resurrection Vault!',
          diff === 'hard' ? 135 : 100);
      } else {
        showToast(`🔓 第 ${lockIdx} 道机械锁已弹开！`, `Mechanism #${lockIdx} Unlocked!`);
        drawCurrentLock();
      }
    }

    function failLock(zh, en) {
      if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
      const m = $('g4Msg');
      if (m) m.innerHTML = `<div style="color:#b91c1c;">❌ ${bi(zh, en)}</div>`;
    }

    function drawCurrentLock() {
      if (lockIdx === 0) {
        // Lock 1: Tactile Stone Keypad -> 30
        let val = '';
        function paint1() {
          const hint = diff === 'easy' ? '（提示：3 开头的两位数）' : '';
          renderVaultShell(`
            <div class="led-screen" id="g4Led">${val || '_ _'}</div>
            <div class="stone-keypad">
              ${['1','2','3','⌫','4','5','6','C','7','8','9','0'].map(k => `<button class="stone-key" data-k="${k}" type="button">${k}</button>`).join('')}
              <button class="stone-key action-ok" id="btnG4Ok1" style="grid-column:span 4;" type="button">🔓 确认密码 · UNLOCK</button>
            </div>
          `, '第一重机关 · 银币石刻键盘', 'Lock 1 · Silver Coin Keypad',
          `撒迦利亚书 11:12 与马太福音 26:15：犹大为了多少块银子出卖耶稣？${hint}`,
          'Zechariah 11:12 & Matt 26:15: For how many pieces of silver was Jesus betrayed?');

          mount.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
            const k = b.dataset.k;
            if (window.JuniorAudio) window.JuniorAudio.sfx.lockClick();
            if (k === 'C') val = '';
            else if (k === '⌫') val = val.slice(0, -1);
            else if (val.length < 3) val += k;
            $('g4Led').textContent = val || '_ _';
          }));
          $('btnG4Ok1').addEventListener('click', () => {
            if (val === '30') advanceLock();
            else failLock('数字不对哦！再想想犹大收下的银币数目！', 'Not that number—check Judas’ silver coins!');
          });
        }
        paint1();

      } else if (lockIdx === 1) {
        // Lock 2: Interactive Crystal Star Altar -> Light up exactly 3 orbs!
        let litCount = 0;
        function paint2() {
          renderVaultShell(`
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:10px 0 14px;">
              ${Array.from({ length: 7 }, (_, i) => `
                <button class="stone-key" data-orb="${i + 1}" type="button"
                  style="width:48px;height:48px;border-radius:50%;padding:0;background:${i < litCount ? 'radial-gradient(circle,#fef08a,#f59e0b)' : '#1e293b'};color:${i < litCount ? '#451a03' : '#94a3b8'};">
                  ${i < litCount ? '⭐' : i + 1}
                </button>`).join('')}
            </div>
            <div style="text-align:center;">
              <button class="btn-gold-primary" id="btnG4Ok2" type="button"><span>🔓</span> ${bi(`已点亮 ${litCount} 颗星珠 · 确认启动`, `${litCount} Orbs Lit · Activate`)}</button>
            </div>
          `, '第二重机关 · 伯利恒星珠祭坛', 'Lock 2 · Star Orb Altar',
          '博士献上几样宝贵礼物？主耶稣又在受难后第几天清晨复活？请点亮对应数量的星珠！',
          'How many gifts did the Magi bring—and on which day did Jesus rise? Light that exact number of orbs!');

          mount.querySelectorAll('[data-orb]').forEach(b => b.addEventListener('click', () => {
            litCount = Number(b.dataset.orb);
            if (window.JuniorAudio) window.JuniorAudio.sfx.pianoKey(litCount + 3);
            paint2();
          }));
          $('btnG4Ok2').addEventListener('click', () => {
            if (litCount === 3) advanceLock();
            else failLock('星珠数量不对！想想黄金、乳香、没药共有几样？', 'Count again: Gold, Frankincense, and Myrrh = how many?');
          });
        }
        paint2();

      } else if (lockIdx === 2) {
        // Lock 3: 3-Reel Mechanical Cryptex -> [7][0][0]
        let digits = diff === 'easy' ? [5, 0, 0] : [0, 0, 0];
        function paint3() {
          renderVaultShell(`
            <div class="cryptex-reels">
              ${digits.map((d, i) => `
                <div class="cryptex-reel">
                  <button class="reel-arrow" data-r="${i}" data-dir="1" type="button">▲</button>
                  <div class="reel-digit">${d}</div>
                  <button class="reel-arrow" data-r="${i}" data-dir="-1" type="button">▼</button>
                </div>`).join('')}
            </div>
            <div style="text-align:center;">
              <button class="btn-gold-primary" id="btnG4Ok3" type="button"><span>🔓</span> ${bi('旋转对齐 · 解开千年密码筒', 'Align Cryptex & Unlock')}</button>
            </div>
          `, '第三重机关 · 三轮机械密码筒', 'Lock 3 · 3-Reel Century Cryptex',
          '先知以赛亚与弥迦，大约在耶稣降生前多少年写下预言？请拨动三轮密码筒拼出这个三位数！',
          'About how many years BEFORE Jesus’ birth did Isaiah & Micah prophesy? Dial the 3-digit number!');

          mount.querySelectorAll('.reel-arrow').forEach(b => b.addEventListener('click', () => {
            const r = Number(b.dataset.r);
            const dir = Number(b.dataset.dir);
            digits[r] = (digits[r] + dir + 10) % 10;
            if (window.JuniorAudio) window.JuniorAudio.sfx.lockClick();
            paint3();
          }));
          $('btnG4Ok3').addEventListener('click', () => {
            if (digits.join('') === '700') advanceLock();
            else failLock('年份不对哦！是在耶稣诞生前整整七百年（_ 0 0）！', 'Not quite—it was seven hundred years before Jesus!');
          });
        }
        paint3();

      } else {
        // Lock 4: Keystone Stone Character/Letter Tiles -> 伯利恒 / BETHLEHEM
        const useEn = state.lang === 'en';
        const answer = useEn ? ['B','E','T','H','L','E','H','E','M'] : ['伯', '利', '恒'];
        const decoys = diff === 'hard'
          ? (useEn ? ['N','A','Z'] : ['拿', '撒', '勒', '耶', '路'])
          : (useEn ? ['N','Z'] : ['拿', '耶']);
        let pool = shuffle([...answer, ...decoys].map((ch, idx) => ({ id: `${idx}_${ch}`, ch })));
        let picked = [];

        function paint4() {
          renderVaultShell(`
            <div class="led-screen" style="letter-spacing:0.25em;">
              ${picked.length ? picked.map(p => p.ch).join(' ') : '_ '.repeat(answer.length)}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:12px;">
              ${pool.map(p => `<button class="stone-key" style="min-width:52px;" data-tile="${p.id}" type="button">${p.ch}</button>`).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:10px;">
              <button class="ix-chip-btn" id="btnG4Clear4" type="button">↩️ ${bi('重置石砖', 'Clear Tiles')}</button>
            </div>
          `, '终极机关 · 大卫之城拱心石砖', 'Final Lock · Keystone of David’s Town',
          '弥迦书 5:2 预言救主降生的犹大小城叫什么？依次点击石砖嵌入拱门！',
          'Tap the carved stone tiles in order to spell Jesus’ birthplace (Micah 5:2)!');

          $('btnG4Clear4').addEventListener('click', () => {
            pool = shuffle([...pool, ...picked]); picked = []; paint4();
          });
          mount.querySelectorAll('[data-tile]').forEach(b => b.addEventListener('click', () => {
            const item = pool.find(x => x.id === b.dataset.tile);
            if (!item) return;
            picked.push(item);
            pool = pool.filter(x => x.id !== item.id);
            if (window.JuniorAudio) window.JuniorAudio.sfx.lockClick();
            if (picked.length === answer.length) {
              if (picked.map(x => x.ch).join('') === answer.join('')) advanceLock();
              else {
                failLock('石砖顺序不对，已自动弹回重试！', 'Wrong tile spelling—try again!');
                setTimeout(() => { pool = shuffle([...pool, ...picked]); picked = []; paint4(); }, 650);
              }
            } else {
              paint4();
            }
          }));
        }
        paint4();
      }
    }
    drawCurrentLock();
  }

  /* ==================== GAME 5: 古卷金句解密 (RUNE SCROLL FORGING!) ==================== */
  const G5_VERSES = [
    { img: 'images/d1_1_eden_promise.jpg', ref: '创世记 3:15 · Genesis 3:15', clip: 'v_gen3_15', zh: ['女人的', '后裔', '要伤', '你的头，', '你要伤', '他的脚跟。'], en: ['He will', 'crush', 'your head,', 'and you', 'will strike', 'his heel.'] },
    { img: 'images/d1_2_isaiah_scroll.jpg', ref: '以赛亚书 9:6 · Isaiah 9:6', clip: 'v_isa9_6', zh: ['祂名称为', '奇妙策士、', '全能的神、', '永在的父、', '和平的君。'], en: ['He will be', 'called', 'Wonderful Counselor,', 'Mighty God,', 'Prince of Peace.'] },
    { img: 'images/d2_3_shepherds_glory.jpg', ref: '路加福音 2:11 · Luke 2:11', clip: 'v_luk2_11', zh: ['因今天', '在大卫的城里，', '为你们', '生了救主，', '就是主基督。'], en: ['Today in', 'the town of David', 'a Savior', 'has been born', 'to you.'] },
    { img: 'images/d3_2_calvary_cross.jpg', ref: '约翰福音 19:30 · John 19:30', clip: 'v_jhn19_30', zh: ['耶稣', '尝了那醋，', '就说：', '「成了！」', '便将灵魂', '交付神了。'], en: ['Jesus said,', '“It is finished!”', 'and bowed', 'His head', 'and gave up', 'His spirit.'] },
    { img: 'images/d3_3_empty_tomb.jpg', ref: '马太福音 28:6 · Matthew 28:6', clip: 'v_mat28_6', zh: ['祂不在这里，', '照祂所说的，', '已经复活了！', '你们来看', '安放主的地方。'], en: ['He is not here;', 'He has risen,', 'just as', 'He said!', 'Come and see.'] }
  ];

  function startG5(mount, diff) {
    const count = diff === 'easy' ? 2 : diff === 'normal' ? 3 : 5;
    const rounds = shuffle(G5_VERSES).slice(0, count);
    let rIdx = 0;

    function loadRound() {
      const v = rounds[rIdx];
      const useEn = state.lang === 'en';
      const target = useEn ? v.en : v.zh;
      let pool = shuffle(target.map((text, idx) => ({ id: `${idx}_${text}`, text })));
      let chosen = [];

      function draw() {
        mount.innerHTML = `
          <div class="game-hud-strip">
            <span class="hud-stat">📜 ${bi(`古卷复原 ${rIdx + 1} / ${count}`, `Scroll ${rIdx + 1} / ${count}`)}</span>
            <button class="btn-glass-secondary" id="btnResetVerse" type="button"><span>↩️</span> ${bi('清空重排', 'Reset')}</button>
          </div>
          <div class="scroll-banner-head">
            <img src="${v.img}" alt="" class="scroll-banner-img" />
            <div>
              <div style="color:var(--gold);font-weight:900;font-size:0.9rem;">📖 ${v.ref}</div>
              <div style="font-size:0.82rem;color:#cbd5e1;">${bi('依次点击下方蓝色符文石，镶嵌成完整经文（拼成即播放语音）！', 'Tap the glowing rune stones in order to forge the verse!')}</div>
            </div>
          </div>
          <div class="verse-answer-tray" id="verseTray">
            ${chosen.length
              ? chosen.map((c, i) => `<button class="word-block placed" data-rem="${i}" type="button">${c.text}</button>`).join('')
              : `<span style="color:#78350f;font-weight:800;">✨ ${bi('请点击下方符文词块嵌入古卷槽位…', 'Tap rune blocks below to place on the scroll...')}</span>`}
          </div>
          <div class="verse-word-pool">
            ${pool.map(p => `<button class="word-block" data-add="${p.id}" type="button">${p.text}</button>`).join('')}
          </div>
          <div id="g5Out" style="margin-top:14px;"></div>`;

        $('btnResetVerse').addEventListener('click', () => {
          pool = shuffle([...pool, ...chosen]); chosen = []; draw();
        });

        mount.querySelectorAll('[data-rem]').forEach(b => {
          b.addEventListener('click', () => {
            const i = Number(b.dataset.rem);
            pool.push(chosen[i]); chosen.splice(i, 1);
            if (window.JuniorAudio) window.JuniorAudio.sfx.click();
            draw();
          });
        });

        mount.querySelectorAll('[data-add]').forEach(b => {
          b.addEventListener('click', () => {
            const item = pool.find(x => x.id === b.dataset.add);
            if (!item) return;
            chosen.push(item);
            pool = pool.filter(x => x.id !== item.id);
            if (window.JuniorAudio) window.JuniorAudio.sfx.pianoKey(chosen.length + 2);

            if (chosen.length === target.length) {
              const ok = chosen.every((c, i) => c.text === target[i]);
              if (ok) {
                if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
                VoicePlayer.play(v.clip);
                draw();
                $('g5Out').innerHTML = `
                  <div class="ix-result-banner" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:rgba(16,185,129,0.24);border-color:#34d399;color:#ecfdf5;">
                    <span>🎉 ${bi('古卷金印已加盖！正在为你朗读这段神的话语…', 'Sealed in gold! Playing Scripture narration...')}</span>
                    <button class="btn-gold-primary" id="btnNextG5" type="button">${rIdx + 1 < count ? bi('锻造下一卷 →', 'Next Scroll →') : bi('领取抄写员勋章 🏆', 'Claim Badge 🏆')}</button>
                  </div>`;
                $('btnNextG5').addEventListener('click', () => {
                  VoicePlayer.stop();
                  rIdx++;
                  if (rIdx < count) loadRound();
                  else renderVictory(mount, 'g5', '古卷金句解密大师！', 'Rune Scroll Master!',
                    `你成功复原了 ${count} 卷核心救赎经文！`,
                    `You forged and restored ${count} core Scripture scrolls!`,
                    diff === 'hard' ? 115 : 85);
                });
              } else {
                if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
                draw();
                $('g5Out').innerHTML = `<div style="color:#fca5a5;font-weight:800;">❌ ${bi('词块顺序还有小偏差，点击棕色词块可取下重排！', 'Order slightly off—tap placed blocks to adjust!')}</div>`;
              }
            } else {
              draw();
            }
          });
        });
      }
      draw();
    }
    loadRound();
  }

  /* ==================== GAME 6: 圣地地理大寻迹 (HAND-DRAWN ATLAS + TRAIL + POSTCARD!) ==================== */
  const G6_PLACES = [
    { id: 'naz', x: 51.0, y: 14.0, img: 'images/d2_1_annunciation.jpg', zh: '拿撒勒', en: 'Nazareth', clueZh: '北方加利利山地小城：天使加百列在这里向马利亚报喜！', clueEn: 'Northern Galilean hill village where Gabriel visited Mary!' },
    { id: 'gal', x: 76.5, y: 13.0, img: 'images/d2_2_journey_bethlehem.jpg', zh: '加利利海', en: 'Sea of Galilee', clueZh: '北方的竖琴形淡水湖，约旦河从这里蜿蜒向南流出！', clueEn: 'Northern freshwater lake feeding the winding Jordan River!' },
    { id: 'gol', x: 44.0, y: 31.0, img: 'images/d3_2_calvary_cross.jpg', zh: '各各他与空坟墓', en: 'Golgotha & Tomb', clueZh: '耶路撒冷城西北侧山丘：耶稣在此钉十架并从园墓复活！', clueEn: 'Hillside just outside Jerusalem of the Cross & Empty Tomb!' },
    { id: 'jer', x: 58.5, y: 46.0, img: 'images/d1_2_isaiah_scroll.jpg', zh: '耶路撒冷圣殿', en: 'Jerusalem Temple', clueZh: '中央山地金色圣殿城池！耶稣说「成了」时殿幔裂开！', clueEn: 'Walled capital with the Golden Temple whose curtain tore!' },
    { id: 'get', x: 72.5, y: 61.0, img: 'images/d3_1_gethsemane.jpg', zh: '客西马尼园', en: 'Gethsemane', clueZh: '耶路撒冷东侧橄榄山麓，耶稣在此月下顺服祷告！', clueEn: 'Olive grove east of Jerusalem where Jesus prayed in obedience!' },
    { id: 'bet', x: 54.5, y: 80.0, img: 'images/d1_3_bethlehem_hills.jpg', zh: '伯利恒', en: 'Bethlehem', clueZh: '耶路撒冷以南的梯田牧羊小城——弥迦预言的救主诞生地！', clueEn: 'Terraced Judean town south of Jerusalem where Jesus was born!' }
  ];

  function startG6(mount, diff) {
    const queue = shuffle(G6_PLACES);
    let qIdx = 0;
    let foundList = [];
    let lastCard = null;

    function draw() {
      const target = queue[qIdx];
      const foundIds = new Set(foundList.map(f => f.id));
      const trailPoints = foundList.map(p => `${p.x * 9.6},${p.y * 5.4}`).join(' ');

      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🧭 ${bi(`已点亮圣地地标：${foundList.length} / ${G6_PLACES.length}`, `Landmarks Found: ${foundList.length} / ${G6_PLACES.length}`)}</span>
          <span class="hud-stat">${diff === 'easy' ? '🟢 完整地标名' : diff === 'normal' ? '🟡 首字线索' : '🔴 盲图探险家'}</span>
        </div>
        <div class="map-explorer-layout">
          <div class="map-quest-wrap">
            <img src="images/map_holy_land_atlas.jpg" alt="手绘圣地山川古地图" class="map-quest-img" />
            <svg viewBox="0 0 960 540" class="map-trail-svg">
              ${foundList.length > 1 ? `<polyline points="${trailPoints}" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round"/>` : ''}
            </svg>
            ${G6_PLACES.map((p, i) => {
              const isFound = foundIds.has(p.id);
              const label = isFound || diff === 'easy'
                ? bi(p.zh, p.en)
                : diff === 'normal'
                ? `${p.zh[0]}…`
                : `? #${i + 1}`;
              return `<button class="map-pin-btn ${isFound ? 'found' : ''}" style="left:${p.x}%;top:${p.y}%;" data-pid="${p.id}" type="button"><span>${isFound ? '⭐' : '📍'}</span> ${label}</button>`;
            }).join('')}
          </div>

          <div class="parchment-card map-clue-card">
            <div class="mission-box-header"><span>🔭</span> ${bi('探险望远镜当前任务：', 'Spyglass Target Clue:')}</div>
            <div style="font-weight:800;font-size:0.92rem;">${bi(target.clueZh, target.clueEn)}</div>
          </div>
          ${lastCard ? `
            <div class="map-postcard">
              <img src="${lastCard.img}" alt="${lastCard.zh}" />
              <div class="map-postcard-body">
                <div style="font-weight:900;color:#7c2d12;margin-bottom:4px;">✅ ${bi(`已收集明信片：${lastCard.zh}`, `Postcard Collected: ${lastCard.en}`)}</div>
                <div style="font-size:0.8rem;color:#3f2f19;">${bi(lastCard.clueZh, lastCard.clueEn)}</div>
              </div>
            </div>` : ''}
        </div>`;

      mount.querySelectorAll('.map-pin-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.pid;
          if (pid === target.id) {
            if (!foundIds.has(pid)) foundList.push(target);
            lastCard = target;
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(foundList.length);
            qIdx++;
            if (qIdx >= queue.length) {
              renderVictory(mount, 'g6', '圣地地理大探险满贯通关！', 'Holy Land Atlas Mastered!',
                '你走遍加利利海、拿撒勒、耶路撒冷、客西马尼、各各他与伯利恒，集齐全部 6 张圣地明信片！',
                'You pinpointed all 6 biblical landmarks and collected every Holy Land postcard!',
                diff === 'hard' ? 130 : 95);
            } else {
              draw();
            }
          } else {
            btn.classList.add('wrong');
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            showToast('方位不对哦！留意线索里的「北方/湖泊/圣殿/南方」地形特征！', 'Check north/south, lake, or golden Temple walls on the atlas!');
            setTimeout(() => btn.classList.remove('wrong'), 420);
          }
        });
      });
    }
    draw();
  }

  /* ==================== GAME 7: 圣经真假大辨别 (SHIELD VS MYTH HAMMER ARCADE!) ==================== */
  const G7_ITEMS = [
    { img: 'images/d2_4_magi_star.jpg', ans: false, zh: '圣经明确写着「有三位东方博士」骑骆驼来看小耶稣。', en: 'The Bible explicitly states there were “three Wise Men.”', expZh: '💥 误区击破！马太福音 2:11 只记载了「三样礼物」（黄金、乳香、没药），没说博士有几个人！', expEn: 'Myth Busted! Matthew 2:11 lists 3 gifts, not how many Magi came!' },
    { img: 'images/d1_3_bethlehem_hills.jpg', ans: true, zh: '先知弥迦在耶稣降生前约 700 年就精准点名伯利恒。', en: 'Prophet Micah named Bethlehem ~700 years before Jesus was born.', expZh: '🛡️ 圣经属实！弥迦书 5:2 提前七百年精准预言救主出生地。', expEn: 'Verified Fact! Micah 5:2 named Bethlehem 700 years early.' },
    { img: 'images/d2_2_journey_bethlehem.jpg', ans: false, zh: '耶稣出生在耶路撒冷最金碧辉煌的王宫里。', en: 'Jesus was born inside a royal palace in Jerusalem.', expZh: '💥 误区击破！万王之王谦卑降生在伯利恒，睡在马槽里（路加福音 2:7）。', expEn: 'Myth Busted! Jesus was born humbly in Bethlehem and laid in a manger.' },
    { img: 'images/d1_2_isaiah_scroll.jpg', ans: true, zh: '「以马内利」翻出来的意思就是「神与我们同在」。', en: 'The name “Immanuel” translates to “God with us.”', expZh: '🛡️ 圣经属实！出自以赛亚书 7:14 与马太福音 1:23。', expEn: 'Verified Fact! Recorded in Isaiah 7:14 and Matthew 1:23.' },
    { img: 'images/d2_4_magi_star.jpg', ans: true, zh: '博士献上的「没药」是古代安葬香料，悄悄预告耶稣为罪受死。', en: 'Myrrh was an ancient burial spice foreshadowing Jesus’ sacrifice.', expZh: '🛡️ 圣经属实！没药在圣诞节就埋下了第三天十字架代赎的伏笔。', expEn: 'Verified Fact! Myrrh pointed ahead to Jesus’ sacrificial death.' },
    { img: 'images/d3_1_gethsemane.jpg', ans: false, zh: '门徒犹大是为了 100 块金币出卖主耶稣的。', en: 'Judas betrayed Jesus in exchange for 100 gold coins.', expZh: '💥 误区击破！是 30 块银子，分毫不差应验撒迦利亚书 11:12！', expEn: 'Myth Busted! It was 30 pieces of silver, fulfilling Zechariah 11:12.' },
    { img: 'images/d3_2_calvary_cross.jpg', ans: true, zh: '耶稣说「成了！」那一刻，圣殿幔子是从上到下裂为两半的。', en: 'When Jesus cried “It is finished!”, the Temple veil tore top-to-bottom.', expZh: '🛡️ 圣经属实！马太福音 27:51 证明是神亲自从上往下裂开幔子！', expEn: 'Verified Fact! God tore the curtain from TOP to bottom!' },
    { img: 'images/00_hero_chronicles.jpg', ans: false, zh: '整本旧约圣经只有不到 5 处关于救主弥赛亚的预言。', en: 'There are fewer than 5 Messianic prophecies in the Old Testament.', expZh: '💥 误区击破！旧约共有超过 300 处指向弥赛亚的预言！', expEn: 'Myth Busted! Over 300 Old Testament prophecies point to the Messiah!' },
    { img: 'images/d3_3_empty_tomb.jpg', ans: true, zh: '主耶稣在第三天清晨从死里复活，空坟墓证明祂胜过死亡。', en: 'Jesus rose bodily on the third morning, leaving an empty tomb.', expZh: '🛡️ 圣经属实！马太福音 28:6：「祂不在这里，已经复活了！」', expEn: 'Verified Fact! Matthew 28:6 — He has risen, just as He said!' },
    { img: 'images/d2_3_shepherds_glory.jpg', ans: false, zh: '天使最先把耶稣降生的好消息报告给了希律王。', en: 'Angels first announced Jesus’ birth to King Herod.', expZh: '💥 误区击破！天使最先向伯利恒野地卑微的牧羊人报喜讯！', expEn: 'Myth Busted! Angels appeared first to humble shepherds in the fields!' }
  ];

  function startG7(mount, diff) {
    const count = diff === 'easy' ? 5 : diff === 'normal' ? 8 : 10;
    const deck = shuffle(G7_ITEMS).slice(0, count);
    let idx = 0, correctCount = 0, streak = 0, lives = diff === 'hard' ? 2 : diff === 'normal' ? 3 : 99;

    function drawCard() {
      const item = deck[idx];
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🃏 ${bi(`卡牌 ${idx + 1} / ${count}`, `Card ${idx + 1} / ${count}`)}</span>
          <span class="hud-stat">🔥 Streak ×${streak}</span>
          ${diff !== 'easy' ? `<span class="hud-stat">${'❤️'.repeat(lives)}</span>` : `<span class="hud-stat">✅ ${correctCount}</span>`}
        </div>
        <div class="tf-arcade-card">
          <div class="tf-card-hero">
            <img src="${item.img}" alt="" />
            <div class="tf-stamp-overlay hidden" id="tfStampBox"></div>
          </div>
          <div class="tf-arcade-body">
            <div style="font-size:0.8rem;font-weight:900;color:#92400e;">⚡ ${bi('举起真理之盾，或挥动破谣重锤！', 'Raise the Truth Shield or swing the Myth Hammer!')}</div>
            <div class="tf-statement">${bi(item.zh, item.en)}</div>
            <div class="tf-btn-row">
              <button class="tf-btn true-btn" data-val="true" type="button">
                <span style="font-size:1.5rem;">🛡️</span>
                ${bi('真理属实', 'TRUE · Fact')}
              </button>
              <button class="tf-btn false-btn" data-val="false" type="button">
                <span style="font-size:1.5rem;">🔨</span>
                ${bi('击破误区', 'FALSE · Myth')}
              </button>
            </div>
            <div id="tfExp" style="margin-top:16px;"></div>
          </div>
        </div>`;

      mount.querySelectorAll('.tf-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.val === 'true';
          const ok = picked === item.ans;
          mount.querySelectorAll('.tf-btn').forEach(b => b.disabled = true);

          const stamp = $('tfStampBox');
          stamp.classList.remove('hidden');
          stamp.innerHTML = `<div class="fx-image-stamp" style="position:static;">${item.ans ? '🛡️ 圣经属实 · VERIFIED' : '💥 误区击破 · MYTH BUSTED!'}</div>`;

          if (ok) {
            correctCount++; streak++;
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(streak);
          } else {
            streak = 0; lives--;
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
          }

          const gameOver = lives <= 0;
          $('tfExp').innerHTML = `
            <div class="ix-result-banner" style="text-align:left;background:${ok ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.15)'};border-color:${ok ? '#059669' : '#dc2626'};color:#1e293b;">
              ${bi(item.expZh, item.expEn)}
            </div>
            <div style="margin-top:12px;">
              <button class="btn-gold-primary" id="btnNextG7" type="button">
                ${gameOver ? bi('重新挑战 🔄', 'Retry Quest 🔄') : idx + 1 < count ? bi('下一张卡牌 →', 'Next Card →') : bi('查看战绩 🏆', 'See Score 🏆')}
              </button>
            </div>`;
          $('btnNextG7').addEventListener('click', () => {
            if (gameOver) return launchGame('g7');
            idx++;
            if (idx < count) drawCard();
            else renderVictory(mount, 'g7', '真理辨明大师通关！', 'Truth Discerner Champion!',
              `共完成 ${count} 张圣经辨析卡（精准命中的有 ${correctCount} 张）！`,
              `You judged ${correctCount} of ${count} cards accurately!`,
              diff === 'hard' ? 120 : 85);
          });
        });
      });
    }
    drawCard();
  }

  /* ==================== GAME 8: 敬拜旋律挑战琴 (RHYTHM HIGHWAY + FLOATING NOTES!) ==================== */
  const PIANO_HOTKEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'q', 'w', 'e', 'r'];

  function startG8(mount, diff) {
    const keys = window.JuniorAudio.PIANO_KEYS;
    const songs = window.JuniorAudio.WORSHIP_SONGS;
    let activeSong = songs[0];
    let freePlay = false;
    let step = 0, combo = 0;

    function getSeq() {
      return activeSong[diff] || activeSong.normal;
    }

    function draw() {
      const seq = getSeq();
      const targetKeyIdx = !freePlay && step < seq.length ? seq[step] : -1;

      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🎹 ${freePlay ? bi('双八度自由演奏台', 'Dual-Octave Free Studio') : `${bi(activeSong.zh, activeSong.en)} · ${step}/${seq.length}`}</span>
          <span class="hud-stat">🔥 Combo ×${combo}</span>
          <span class="hud-stat">⭐⭐⭐</span>
        </div>
        <div class="piano-songs-row">
          <button class="piano-song-btn ${freePlay ? 'active' : ''}" data-song="free" type="button"><span>✨</span> ${bi('自由弹奏', 'Free Play')}</button>
          ${songs.map(s => `<button class="piano-song-btn ${!freePlay && activeSong.id === s.id ? 'active' : ''}" data-song="${s.id}" type="button"><span>🎵</span> ${bi(s.zh, s.en)}</button>`).join('')}
        </div>

        ${!freePlay ? `
          <div class="rhythm-highway">
            <span style="font-size:0.78rem;font-weight:900;color:#fde047;flex-shrink:0;">🎶 乐谱轨道：</span>
            ${seq.map((kIdx, i) => {
              const k = keys[kIdx];
              const cls = i < step ? 'done' : i === step ? 'current' : '';
              return `<span class="note-gem ${cls}">${k.solfege} (${k.label})</span>`;
            }).join('')}
          </div>` : ''}

        <div class="piano-touch-hint">↔ 左右滑动琴键 · Swipe keys horizontally</div>
        <div class="piano-scroll-wrap" id="g8PianoScroll">
          <div class="piano-keyboard">
            ${keys.map((k, idx) => `
              <button class="piano-key ${idx === targetKeyIdx ? 'target-glow' : ''}" data-kidx="${idx}" type="button">
                <span class="key-hot">[${PIANO_HOTKEYS[idx]}]</span>
                <span class="key-solfege">${k.solfege}</span>
                <span class="key-note">${k.label}</span>
              </button>`).join('')}
          </div>
        </div>
        <div style="margin-top:10px;font-size:0.84rem;color:#cbd5e1;text-align:center;">
          📖 ${freePlay ? bi('「你们要向耶和华唱新歌！」——诗篇 96:1', '“Sing to the Lord a new song!” — Psalm 96:1') : bi(activeSong.ref, activeSong.refEn)}
        </div>`;

      requestAnimationFrame(() => {
        const wrap = $('g8PianoScroll');
        const glowKey = wrap && wrap.querySelector('.piano-key.target-glow');
        if (wrap && glowKey && wrap.scrollWidth > wrap.clientWidth) {
          const targetLeft = glowKey.offsetLeft - (wrap.clientWidth / 2) + (glowKey.clientWidth / 2);
          wrap.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        }
        const hw = mount.querySelector('.rhythm-highway');
        const curGem = hw && hw.querySelector('.note-gem.current');
        if (hw && curGem && hw.scrollWidth > hw.clientWidth) {
          const gemLeft = curGem.offsetLeft - (hw.clientWidth / 2) + (curGem.clientWidth / 2);
          hw.scrollTo({ left: Math.max(0, gemLeft), behavior: 'smooth' });
        }
      });

      mount.querySelectorAll('.piano-song-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.song;
          step = 0; combo = 0;
          if (sid === 'free') freePlay = true;
          else { freePlay = false; activeSong = songs.find(s => s.id === sid) || songs[0]; }
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
        });
      });

      mount.querySelectorAll('.piano-key').forEach(btn => {
        btn.addEventListener('pointerdown', () => {
          const kIdx = Number(btn.dataset.kidx);
          window.JuniorAudio.sfx.pianoKey(kIdx);
          btn.classList.add('pressed');

          // Spawn floating golden musical note!
          const fl = document.createElement('span');
          fl.className = 'floating-note';
          fl.textContent = ['♪', '♫', '♬', '✨'][kIdx % 4];
          btn.appendChild(fl);
          setTimeout(() => { btn.classList.remove('pressed'); fl.remove(); }, 750);

          if (!freePlay) {
            if (kIdx === seq[step]) {
              step++; combo++;
              if (step >= seq.length) {
                setTimeout(() => {
                  renderVictory(mount, 'g8', `完美演奏 ${activeSong.zh}！`, `Mastered ${activeSong.en}!`,
                    `最高连击 ×${combo}！用琴声赞美为我们降生又复活的主耶稣！`,
                    `Max Combo ×${combo}! What a joyful hymn of praise to Jesus!`,
                    diff === 'hard' ? 115 : 85);
                }, 320);
              } else {
                setTimeout(draw, 110);
              }
            } else {
              combo = 0;
            }
          } else {
            combo++;
          }
        });
      });
    }
    draw();
  }

  /* ==================== BADGE VAULT & PRINTABLE CERTIFICATE ==================== */
  function openBadgeModal() {
    if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
    const rank = getRank();
    $('modalXpVal').textContent = state.xp;
    $('modalBadgeVal').textContent = `${state.badges.length} / 12`;
    $('modalRankVal').innerHTML = bi(rank.zh, rank.en);
    $('certNameInput').value = state.explorerName || '';
    $('certStatsLine').textContent = `🏆 ${state.badges.length}/12 勋章 · ⚡ ${state.xp} XP`;

    $('badgesGrid').innerHTML = BADGES.map(b => {
      const earned = state.badges.includes(b.id);
      return `
        <div class="badge-item ${earned ? 'earned' : ''}">
          <div class="badge-emblem">${b.icon}</div>
          <div class="badge-name">${bi(b.zh, b.en)}</div>
        </div>`;
    }).join('');
    $('badgeModal').classList.remove('hidden');
  }

  /* ==================== CLICK-ANYWHERE MULTI-HEART & STARLIGHT BURST ==================== */
  function initClickBurst() {
    const layer = $('clickBurstLayer');
    if (!layer) return;
    const SYMBOLS = ['❤️', '💖', '💛', '💗', '🧡', '✨', '⭐', '💕', '✝️'];

    window.addEventListener('pointerdown', (e) => {
      // Check if clicking an interactive control vs empty space
      const interactive = e.target && e.target.closest('button, a, input, textarea, select, summary, .game-tile, .day-mission-card');
      const count = interactive ? 4 : 9;

      if (!interactive && window.JuniorAudio && window.JuniorAudio.sfx.heartSparkle) {
        window.JuniorAudio.sfx.heartSparkle();
      }

      // Expanding golden-pink ripple ring on empty space clicks
      if (!interactive) {
        const ring = document.createElement('span');
        ring.className = 'burst-ripple';
        ring.style.left = `${e.clientX}px`;
        ring.style.top = `${e.clientY}px`;
        layer.appendChild(ring);
        setTimeout(() => ring.remove(), 680);
      }

      // Radial multi-heart & starlight fountain!
      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'burst-heart';
        // Ensure at least 70% hearts so it clearly shows multiple lovely hearts!
        const sym = i < Math.ceil(count * 0.72)
          ? SYMBOLS[i % 5]
          : SYMBOLS[5 + (i % (SYMBOLS.length - 5))];
        p.textContent = sym;

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const dist = (interactive ? 28 : 46) + Math.random() * (interactive ? 24 : 52);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - (interactive ? 10 : 22);
        const rot = Math.round((Math.random() - 0.5) * 50);
        const sz = (interactive ? 0.95 : 1.15) + Math.random() * 0.55;
        const dur = Math.round(760 + Math.random() * 340);

        p.style.left = `${e.clientX}px`;
        p.style.top = `${e.clientY}px`;
        p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
        p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
        p.style.setProperty('--rot', `${rot}deg`);
        p.style.setProperty('--sz', `${sz.toFixed(2)}rem`);
        p.style.setProperty('--dur', `${dur}ms`);

        layer.appendChild(p);
        setTimeout(() => p.remove(), dur + 60);
      }
    });
  }

  function resetAllProgress() {
    if (!confirm('确定要重置全部探险进度（经验值、12枚勋章、已解锁关卡）吗？\nReset all Explorer XP, Badges, and Completed Quests?')) return;
    state.xp = 0;
    state.completedScenes = [];
    state.clearedGames = [];
    state.badges = [];
    state.faithResponse = '';
    saveState();
    updateHudProgress();
    renderGamesHub();
    if (currentView === 'day1' || currentView === 'day2' || currentView === 'day3') {
      renderStoryScene();
    }
    if (!$('badgeModal').classList.contains('hidden')) {
      openBadgeModal();
    }
    if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
    showToast('🔄 探险进度已全部重置！可以重新出发啦！', 'All progress has been reset! Ready for a fresh quest!');
  }
  /* ==================== CLASSROOM LUCKY SPINNER & FULLSCREEN ==================== */
  let spinMode = 'num'; // 'num' | 'team'
  let drawnNumbers = [];
  let wheelAngle = 0;
  let isSpinning = false;

  function getSpinnerItems() {
    if (spinMode === 'team') {
      return state.teams.slice(0, state.pkTeamCount || 4).map(t => ({ label: t.name, color: t.color }));
    }
    let min = parseInt($('spinMinInput').value, 10);
    let max = parseInt($('spinMaxInput').value, 10);
    if (isNaN(min) || min < 1) min = 1;
    if (isNaN(max) || max < min) max = min + 1;
    if (max - min > 300) max = min + 300;
    const noRepeat = $('spinNoRepeat').checked;
    const palette = ['#ef4444', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#14b8a6', '#eab308'];
    const pool = [];
    for (let n = min; n <= max; n++) {
      if (!noRepeat || !drawnNumbers.includes(n)) {
        pool.push({ num: n, label: `#${n}`, color: palette[(n - min) % palette.length] });
      }
    }
    return pool;
  }

  function drawSpinnerWheel() {
    const canvas = $('spinnerWheelCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const items = getSpinnerItems();
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2, r = cx - 8;
    ctx.clearRect(0, 0, W, H);

    // If huge pool (> 24), show up to 24 representative slices visually while still picking fairly from full pool
    const visual = items.length > 24
      ? Array.from({ length: 24 }, (_, i) => items[Math.floor((i * items.length) / 24)])
      : items;

    if (!visual.length) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('全部号码已抽完！', cx, cy);
      return;
    }

    const slice = (Math.PI * 2) / visual.length;
    visual.forEach((it, i) => {
      const a0 = wheelAngle + i * slice - Math.PI / 2;
      const a1 = a0 + slice;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = it.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a0 + slice / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = visual.length > 16 ? 'bold 12px Outfit, sans-serif' : 'bold 15px Outfit, sans-serif';
      ctx.fillText(it.label.slice(0, 10), r - 14, 5);
      ctx.restore();
    });

    // Outer gold rim & center hub
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1633'; ctx.fill();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 6);
  }

  function renderSpinHistory() {
    const box = $('spinHistoryBox');
    if (!box) return;
    if (spinMode !== 'num' || !drawnNumbers.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `<span>📋 已抽中：</span>` + drawnNumbers.map(n => `<span class="drawn-chip">#${n}</span>`).join('');
  }

  function startWheelSpin() {
    if (isSpinning) return;
    const items = getSpinnerItems();
    if (!items.length) {
      showToast('所有号码都已抽过啦！请点击「清空已抽」重新开始！', 'All numbers drawn! Click Reset Drawn to start fresh!');
      return;
    }
    isSpinning = true;
    $('btnSpinStart').disabled = true;

    const winner = items[Math.floor(Math.random() * items.length)];
    const startAngle = wheelAngle;
    const totalSpin = Math.PI * 2 * (6 + Math.random() * 3);
    const dur = 2500;
    const t0 = performance.now();
    let lastTickStep = 0;

    function frame(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3.4);
      wheelAngle = startAngle + totalSpin * ease;
      drawSpinnerWheel();

      const tickStep = Math.floor(wheelAngle / (Math.PI / 6));
      if (tickStep !== lastTickStep) {
        lastTickStep = tickStep;
        if (window.JuniorAudio) window.JuniorAudio.sfx.tick();
      }
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        isSpinning = false;
        $('btnSpinStart').disabled = false;
        if (spinMode === 'num' && winner.num !== undefined && $('spinNoRepeat').checked) {
          drawnNumbers.push(winner.num);
        }
        $('spinnerWinnerVal').textContent = winner.label;
        renderSpinHistory();
        drawSpinnerWheel();
        if (window.JuniorAudio) window.JuniorAudio.sfx.fanfare();
      }
    }
    requestAnimationFrame(frame);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /* ==================== GLOBAL CONTROLS & INIT ==================== */
  function applyLanguage(lang) {
    state.lang = lang;
    saveState();
    document.body.classList.remove('lang-zh', 'lang-both', 'lang-en');
    document.body.classList.add(`lang-${lang}`);
    document.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  }

  function syncDifficultyButtons() {
    document.querySelectorAll('.diff-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.diff === state.difficulty);
    });
  }

  function setHudToolsOpen(open) {
    const panel = $('hudControlsPanel');
    const btn = $('btnToggleHudTools');
    if (!panel || !btn) return;
    panel.classList.toggle('collapsed', !open);
    btn.classList.toggle('active', open);
    btn.setAttribute('aria-expanded', String(open));
    $('hudToolsZh').textContent = open ? '收起功能' : '功能选单';
    $('hudToolsEn').textContent = open ? 'Hide Tools' : 'Tools';
    $('hudToolsChev').textContent = open ? '▴' : '▾';
  }

  function bindGlobalEvents() {
    $('btnBrandHome').addEventListener('click', () => switchView('home'));
    $('btnToggleHudTools').addEventListener('click', () => {
      const isHidden = $('hudControlsPanel').classList.contains('collapsed');
      if (window.JuniorAudio) window.JuniorAudio.sfx.click();
      setHudToolsOpen(isHidden);
    });
    $('btnStartAdventure').addEventListener('click', () => switchView('day1'));
    $('btnJumpGames').addEventListener('click', () => switchView('games'));
    $('btnWelcomeVoice').addEventListener('click', () => VoicePlayer.play('welcome'));
    $('btnHomeReset').addEventListener('click', resetAllProgress);

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        switchView(btn.dataset.view);
      });
    });

    document.querySelectorAll('[data-jump-day]').forEach(card => {
      card.addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        switchView(card.dataset.jumpDay);
      });
    });

    document.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        applyLanguage(btn.dataset.lang);
      });
    });

    const speeds = [0.85, 1.0, 1.15];
    $('btnSpeedToggle').addEventListener('click', () => {
      const next = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length];
      state.speed = next; saveState();
      $('hudSpeedLabel').textContent = `${next.toFixed(next === 1 ? 1 : 2)}×`;
      VoicePlayer.applySpeed(next);
      if (window.JuniorAudio) window.JuniorAudio.sfx.click();
    });

    $('btnBgmToggle').addEventListener('click', () => {
      const on = window.JuniorAudio.setBgm(!window.JuniorAudio.getBgm());
      $('btnBgmToggle').classList.toggle('active', on);
      $('hudBgmIcon').textContent = on ? '🎵' : '🔇';
    });
    $('btnSfxToggle').addEventListener('click', () => {
      const on = window.JuniorAudio.setSfx(!window.JuniorAudio.getSfx());
      $('btnSfxToggle').classList.toggle('active', on);
      $('hudSfxIcon').textContent = on ? '🔊' : '🔈';
    });

    $('btnTogglePk').addEventListener('click', () => {
      const drawer = $('teamPkDrawer');
      const hidden = drawer.classList.toggle('hidden');
      $('btnTogglePk').classList.toggle('active', !hidden);
      if (!hidden) {
        renderTeamPk();
        if (window.innerWidth <= 768) setHudToolsOpen(false);
      }
    });
    $('btnPkClose').addEventListener('click', () => {
      $('teamPkDrawer').classList.add('hidden');
      $('btnTogglePk').classList.remove('active');
    });
    $('btnPkCount2').addEventListener('click', () => { state.pkTeamCount = 2; saveState(); renderTeamPk(); });
    $('btnPkCount4').addEventListener('click', () => { state.pkTeamCount = 4; saveState(); renderTeamPk(); });
    $('btnPkReset').addEventListener('click', () => {
      state.teams.forEach(t => { t.score = 0; });
      saveState(); renderTeamPk();
      showToast('小组积分已清零！', 'Team scores reset!');
    });

    VoicePlayer.setListener((speaking) => {
      const btn = $('btnSceneVoice');
      const ico = $('sceneVoiceIcon');
      if (btn) btn.classList.toggle('speaking', speaking);
      if (ico) ico.textContent = speaking ? '⏹️' : '▶️';
    });

    $('btnSceneVoice').addEventListener('click', () => {
      if (VoicePlayer.isSpeaking()) return VoicePlayer.stop();
      const sc = DAYS_DATA[currentDay].scenes[currentSceneIdx];
      VoicePlayer.play(sc.id);
    });
    $('btnVerseVoice').addEventListener('click', () => {
      const sc = DAYS_DATA[currentDay].scenes[currentSceneIdx];
      VoicePlayer.play(sc.verseClip);
    });
    $('btnPrevScene').addEventListener('click', () => {
      if (currentSceneIdx > 0) { currentSceneIdx--; renderStoryScene(); }
      else if (currentDay > 1) { switchView(`day${currentDay - 1}`, 3); }
    });
    $('btnNextScene').addEventListener('click', () => {
      if (currentSceneIdx < 3) { currentSceneIdx++; renderStoryScene(); }
      else if (currentDay < 3) { switchView(`day${currentDay + 1}`); }
      else { switchView('games'); }
    });

    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.difficulty = btn.dataset.diff;
        saveState();
        syncDifficultyButtons();
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        if (activeGameId) launchGame(activeGameId);
      });
    });
    $('btnBackToGames').addEventListener('click', showGamesHub);
    $('btnGameIntroVoice').addEventListener('click', () => {
      const meta = GAMES_META.find(g => g.id === activeGameId);
      if (meta) VoicePlayer.play(meta.introClip);
    });

    $('btnOpenBadges').addEventListener('click', () => {
      if (window.innerWidth <= 768) setHudToolsOpen(false);
      openBadgeModal();
    });
    $('btnCloseBadgeModal').addEventListener('click', () => $('badgeModal').classList.add('hidden'));
    $('badgeModal').addEventListener('click', (e) => { if (e.target.id === 'badgeModal') $('badgeModal').classList.add('hidden'); });
    $('certNameInput').addEventListener('input', (e) => { state.explorerName = e.target.value; saveState(); });
    $('btnPrintCert').addEventListener('click', () => window.print());
    $('btnResetProgress').addEventListener('click', resetAllProgress);

    // Lucky Spinner & Fullscreen events
    $('btnOpenSpinner').addEventListener('click', () => {
      if (window.innerWidth <= 768) setHudToolsOpen(false);
      $('spinnerModal').classList.remove('hidden');
      drawSpinnerWheel();
      renderSpinHistory();
      if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
    });
    $('btnCloseSpinner').addEventListener('click', () => $('spinnerModal').classList.add('hidden'));
    $('spinnerModal').addEventListener('click', (e) => { if (e.target.id === 'spinnerModal') $('spinnerModal').classList.add('hidden'); });
    document.querySelectorAll('[data-spin-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        spinMode = btn.dataset.spinMode;
        document.querySelectorAll('[data-spin-mode]').forEach(b => b.classList.toggle('active', b === btn));
        $('spinnerNumConfig').classList.toggle('hidden', spinMode !== 'num');
        $('spinnerWinnerVal').textContent = '?';
        drawSpinnerWheel();
        renderSpinHistory();
      });
    });
    ['spinMinInput', 'spinMaxInput', 'spinNoRepeat'].forEach(id => {
      $(id).addEventListener('change', () => { drawSpinnerWheel(); renderSpinHistory(); });
    });
    $('btnSpinResetHistory').addEventListener('click', () => {
      drawnNumbers = [];
      $('spinnerWinnerVal').textContent = '?';
      drawSpinnerWheel();
      renderSpinHistory();
      showToast('已清空抽签记录！', 'Spinner history cleared!');
    });
    $('btnSpinStart').addEventListener('click', startWheelSpin);

    $('btnFullscreen').addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      $('btnFullscreen').classList.toggle('active', on);
      $('hudFsIcon').textContent = on ? '🗗' : '⛶';
    });

    window.addEventListener('keydown', (e) => {
      if (activeGameId !== 'g8' || e.repeat) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const idx = PIANO_HOTKEYS.indexOf(e.key.toLowerCase());
      if (idx >= 0) {
        const keyBtn = document.querySelector(`.piano-key[data-kidx="${idx}"]`);
        if (keyBtn) keyBtn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      }
    });
  }

  function init() {
    initStarfield();
    initClickBurst();
    applyLanguage(state.lang);
    $('hudSpeedLabel').textContent = `${state.speed.toFixed(state.speed === 1 ? 1 : 2)}×`;
    $('btnBgmToggle').classList.toggle('active', window.JuniorAudio.getBgm());
    $('hudBgmIcon').textContent = window.JuniorAudio.getBgm() ? '🎵' : '🔇';
    syncDifficultyButtons();
    updateHudProgress();
    renderGamesHub();
    bindGlobalEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
