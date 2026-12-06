/* ============================================================================
   Chronicles of Salvation (10–12 Preteen Edition) — Complete Interactive Engine
   Alor Setar Chinese Methodist Church · 2026 VBS
   - 12 Interactive Bilingual Story Scenes (Days 1–3) with Hands-on Missions
   - 8 Difficulty-Adjustable Preteen Games (Easy / Normal / Hard)
   - Offline Bundled ZH/EN MP3 Narration with Speed Control & BGM Auto-Ducking
   - Personal Explorer XP/12 Badges/Printable Certificate + Classroom Team PK
   ============================================================================ */
(() => {
  'use strict';

  const STORAGE_KEY = 'ascmc_vbs2026_junior_v1';

  /* ==================== PERSISTENT STATE ==================== */
  const defaultState = {
    lang: 'both',       // 'zh' | 'both' | 'en'
    speed: 1.0,         // 0.85 | 1.0 | 1.15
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

  /* ==================== HELPERS ==================== */
  const $ = (id) => document.getElementById(id);
  const bi = (zh, en) => `<span class="t-zh">${zh}</span><span class="t-en">${en}</span>`;
  const biText = (zh, en) => (state.lang === 'en' ? en : state.lang === 'zh' ? zh : `${zh} / ${en}`);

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
    // Check master badge
    const hasAllDays = ['b_day1', 'b_day2', 'b_day3'].every(b => state.badges.includes(b));
    if (hasAllDays && state.clearedGames.length >= 5 && !state.badges.includes('b_master')) {
      state.badges.push('b_master');
    }
    saveState();
    updateHudProgress();
    if (newBadge) {
      if (window.JuniorAudio) window.JuniorAudio.sfx.fanfare();
      showToast(`🏅 解锁新勋章：${newBadge.icon} ${newBadge.zh} (+${amount} XP)`, `🏅 Unlocked Badge: ${newBadge.icon} ${newBadge.en} (+${amount} XP)`);
    }
  }

  function markSceneDone(sceneId) {
    if (!state.completedScenes.includes(sceneId)) {
      state.completedScenes.push(sceneId);
      let dayBadge = null;
      const d = sceneId.slice(0, 2); // d1, d2, d3
      const allFour = [`${d}_1`, `${d}_2`, `${d}_3`, `${d}_4`].every(id => state.completedScenes.includes(id));
      if (allFour) dayBadge = d === 'd1' ? 'b_day1' : d === 'd2' ? 'b_day2' : 'b_day3';
      grantXp(40, dayBadge);
      if (!dayBadge) showToast('✨ 探索任务完成！+40 XP', '✨ Scene Quest Completed! +40 XP');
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
    { id: 'g1', icon: '🔍', introClip: 'g1_intro', zh: '预言侦探连线', en: 'Prophecy Detective', descZh: '将旧约预言卷轴与新约应验事件精准配对（无剧透高亮）', descEn: 'Match Old Testament prophecies with their New Testament fulfillments.' },
    { id: 'g2', icon: '⏳', introClip: 'g2_intro', zh: '救赎历史时间轴', en: 'Chronos Timeline', descZh: '按圣经真实历史顺序排列从伊甸园到空坟墓的大事件', descEn: 'Arrange Bible salvation events in true chronological order.' },
    { id: 'g3', icon: '🏆', introClip: 'g3_intro', zh: '圣经百万大闯关', en: 'Bible Millionaire Quiz', descZh: '连击积分 + 50/50与圣经提示锦囊，支持教室小组PK加分！', descEn: 'Combo Quiz Show with 50/50 & Bible Hint lifelines + Team PK!' },
    { id: 'g4', icon: '🔐', introClip: 'g4_intro', zh: '救恩密室逃脱', en: 'Salvation Escape Room', descZh: '根据圣经经文线索连破 4 道电子密码锁，打开复活宝箱', descEn: 'Crack 4 electronic Bible cipher locks to unlock the Resurrection Vault.' },
    { id: 'g5', icon: '📜', introClip: 'g5_intro', zh: '古卷金句解密', en: 'Scripture Scroll Decoder', descZh: '按顺序重组打乱的核心金句词块，拼成即播真人金句朗读', descEn: 'Unscramble key Bible verses and hear the narration upon completion.' },
    { id: 'g6', icon: '🗺️', introClip: 'g6_intro', zh: '圣地地理大寻迹', en: 'Holy Land Map Quest', descZh: '阅读历史线索，在古羊皮纸圣地地图上精准定位坐标', descEn: 'Pinpoint Nazareth, Bethlehem, Jerusalem & Calvary on the ancient map.' },
    { id: 'g7', icon: '⚖️', introClip: 'g7_intro', zh: '圣经真假大辨别', en: 'Fact or Fiction Blitz', descZh: '快速识破常见圣经误区（如「圣经真的说有3位博士吗？」）', descEn: 'Separate true Bible facts from common myths with scripture proofs.' },
    { id: 'g8', icon: '🎹', introClip: 'g8_intro', zh: '敬拜旋律挑战琴', en: 'Worship Piano Challenge', descZh: '15键双八度自由演奏 + 4首经典圣诞/复活诗歌亮灯跟弹', descEn: '15-key dual-octave piano with 4 guided light-up worship hymns.' }
  ];

  /* ==================== STARFIELD AMBIENT CANVAS ==================== */
  function initStarfield() {
    const canvas = $('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 75 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.018
      }));
    }
    resize();
    window.addEventListener('resize', resize);
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(254, 240, 178, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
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
          ${done ? '✅' : `0${idx + 1}`} ${bi(`第${idx + 1}站`, `Stn ${idx + 1}`)}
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
    $('sceneRefPill').innerHTML = `${sc.refZh} · ${sc.refEn}`;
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
      nextBtn.innerHTML = `🎮 ${bi('进入 8 大闯关', 'Go to 8 Games')} →`;
    } else if (currentSceneIdx === 3) {
      nextBtn.innerHTML = `${bi(`进入第 ${currentDay + 1} 天`, `Go to Day ${currentDay + 1}`)} →`;
    } else {
      nextBtn.innerHTML = `${bi('下一幕', 'Next Scene')} →`;
    }

    $('missionPromptTitle').innerHTML = bi(sc.missionZh, sc.missionEn);
    renderSceneInteraction(sc);
  }

  /* Unique Interactive Mini-Experiment + Layered In-Image Visual FX for All 12 Scenes */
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
        { zh: '🌑 封印一：罪带来的隔绝', en: '🌑 Seal 1: Brokenness', x: 24, y: 58 },
        { zh: '🌑 封印二：黑暗的权势', en: '🌑 Seal 2: Darkness', x: 52, y: 36 },
        { zh: '🌑 封印三：绝望的咒诅', en: '🌑 Seal 3: Hopelessness', x: 76, y: 54 }
      ];
      let opened = new Set();

      function syncD11() {
        const n = opened.size;
        const bright = (0.48 + n * 0.21).toFixed(2);
        const sat = (0.72 + n * 0.14).toFixed(2);
        img.style.filter = `brightness(${bright}) saturate(${sat})`;

        fx.innerHTML = `
          <div class="fx-god-rays" style="opacity:${(n / 3).toFixed(2)}"></div>
          ${n > 0 ? spawnMotesHtml(n * 4) : ''}
          ${seals.map((s, i) => `<button class="fx-dark-seal ${opened.has(i) ? 'cleared' : ''}" style="left:${s.x}%;top:${s.y}%" data-fx-click="${i}" type="button">${bi(s.zh, s.en)}</button>`).join('')}
          ${n === 3 ? `<div class="fx-sky-crest">🌅 ${bi('创世记 3:15 · 女人的后裔要伤蛇的头！', 'Genesis 3:15 · First Light of Redemption!')}</div>` : ''}
        `;
        fx.querySelectorAll('[data-fx-click]').forEach(el => {
          el.addEventListener('click', () => triggerSeal(Number(el.dataset.fxClick)));
        });

        zone.innerHTML = `
          <div class="ix-btn-row">
            ${seals.map((s, i) => `<button class="ix-chip-btn ${opened.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button">${opened.has(i) ? `✨ ${bi('曙光已照亮！', 'Light Shines!')}` : bi(s.zh, s.en)}</button>`).join('')}
          </div>
          <div id="ixOut">${n === 3 ? `<div class="ix-result-banner">🌅 ${bi('创世记 3:15 曙光显现：女人的后裔必胜过黑暗，救赎计划正式启动！', 'Genesis 3:15 Revealed: The Promised Offspring will defeat darkness!')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
          btn.addEventListener('click', () => triggerSeal(Number(btn.dataset.i)));
        });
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
        { zh: '永在的父', en: 'Everlasting Father', x: 25, y: 38 },
        { zh: '和平的君', en: 'Prince of Peace', x: 75, y: 38 },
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
            if (t.isScroll) {
              return `<div class="fx-scroll-inscription" style="left:49%;top:74%">✨ ${bi('以马内利 · 神与我们同在', 'IMMANUEL · God With Us')}</div>`;
            }
            return `<div class="fx-medallion" style="left:${t.x}%;top:${t.y}%">👑 ${bi(t.zh, t.en)}</div>`;
          }).join('')}
        `;

        zone.innerHTML = `
          <div class="ix-btn-row">
            ${titles.map((t, i) => `<button class="ix-chip-btn ${unlocked.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button">${unlocked.has(i) ? `👑 ${bi(t.zh, t.en)}` : `🔒 ${bi(`尊称 ${i + 1}`, `Title ${i + 1}`)}`}</button>`).join('')}
          </div>
          <div id="ixOut">${unlocked.size === titles.length ? `<div class="ix-result-banner">📜 ${bi('以赛亚古卷已全部铭刻点亮！耶稣既是完全的人，也是全能真神！', 'Isaiah’s scroll is illuminated! Jesus is both fully human and Mighty God!')}</div>` : ''}</div>`;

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
        { id: 'jer', x: 26, y: 34, zh: '🏛️ 耶路撒冷（首都王宫）', en: '🏛️ Jerusalem (Royal Capital)', ok: false, tipZh: '不是这里！虽然是大卫的首都，但弥迦书预言的是更小的地方。', tipEn: 'Not here! Jerusalem was the capital, but Micah named a smaller town.' },
        { id: 'bab', x: 84, y: 24, zh: '🏯 巴比伦（东方帝国）', en: '🏯 Babylon (Eastern Empire)', ok: false, tipZh: '太远了！预言明确指出是在犹大地区。', tipEn: 'Too far! The prophecy points to the land of Judah.' },
        { id: 'bet', x: 62, y: 39, zh: '⭐ 伯利恒（犹大小城）', en: '⭐ Bethlehem (Small Judean Town)', ok: true, tipZh: '🎯 精准锁定！弥迦书 5:2 提前 700 年精准指向伯利恒！', tipEn: '🎯 Target Locked! Micah 5:2 pinpointed Bethlehem 700 years early!' },
        { id: 'naz', x: 34, y: 22, zh: '🏘️ 拿撒勒（北方村庄）', en: '🏘️ Nazareth (Northern Village)', ok: false, tipZh: '那是耶稣长大的地方，但祂出生的预言地点在南方犹大！', tipEn: 'Jesus grew up in Nazareth, but Micah named His southern birthplace!' }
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

      zone.innerHTML = `<div class="ix-btn-row">${cities.map(c => `<button class="ix-chip-btn" data-cid="${c.id}" type="button">${bi(c.zh, c.en)}</button>`).join('')}</div><div id="ixOut"></div>`;
      zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = cities.find(x => x.id === btn.dataset.cid);
          if (c.ok) {
            btn.classList.add('unlocked');
            curTarget = { x: c.x, y: c.y, state: 'ok', labelZh: '🎯 已锁定：伯利恒 (31.7°N)', labelEn: '🎯 LOCKED: Bethlehem' };
            img.style.filter = 'brightness(1.1) saturate(1.14)';
            drawRadar();
            if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
            $('ixOut').innerHTML = `<div class="ix-result-banner">${bi(c.tipZh, c.tipEn)}</div>`;
            markSceneDone(sc.id);
          } else {
            btn.classList.add('wrong');
            curTarget = { x: c.x, y: c.y, state: 'wrong', labelZh: '❌ 坐标不符', labelEn: '❌ Mismatch' };
            drawRadar();
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            $('ixOut').innerHTML = `<div style="color:#991b1b;font-weight:700;font-size:0.88rem;">📡 ${bi(c.tipZh, c.tipEn)}</div>`;
          }
        });
      });

    } else if (sc.id === 'd1_4') {
      const starPts = [
        [18, 22], [27, 14], [38, 20], [49, 12],
        [60, 19], [70, 13], [80, 22], [88, 15]
      ];
      const levels = [
        { n: 1, rot: 45, odds: '1 / 1,000', scrollZh: '应验1处：1 / 1,000', scrollEn: '1 Prophecy: 1 / 1,000', zh: '应验 1 个预言：像从全校 1,000 人中盲抽 1 人。', en: '1 Prophecy: Like picking 1 person out of 1,000 students.' },
        { n: 2, rot: 125, odds: '1 / 1,000,000', scrollZh: '应验2处：1 / 100万', scrollEn: '2 Prophecies: 1 in 1M', zh: '应验 2 个预言：一百万分之一，像整个吉打州里盲找 1 人！', en: '2 Prophecies: 1 in a million—like finding 1 person in an entire state!' },
        { n: 4, rot: 235, odds: '1 / 10¹⁰', scrollZh: '应验4处：1 / 100亿', scrollEn: '4 Prophecies: 1 / 10¹⁰', zh: '应验 4 个预言：一百亿分之一，比全地球总人口还要多！', en: '4 Prophecies: 1 in 10 billion—more than everyone on Earth!' },
        { n: 8, rot: 360, odds: '1 / 10¹⁷ (一千万亿亿分之一)', scrollZh: '👑 8处：1 / 10¹⁷（耶稣应验300+处！）', scrollEn: '👑 8+: 1 / 10¹⁷ (300+ Fulfilled!)', zh: '应验 8 个预言：像把整个马来西亚铺满 60 厘米深的硬币，蒙眼一次就摸到唯一做了记号的那一枚！而耶稣应验了超过 300 个！', en: '8 Prophecies: Like covering an entire country knee-deep in coins and picking the 1 marked coin blindfolded on your first try! Jesus fulfilled 300+!' }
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
            <!-- Animated Compass Needle Overlay on the Golden Compass -->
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

      zone.innerHTML = `<div class="ix-btn-row">${levels.map((lv, i) => `<button class="ix-chip-btn" data-i="${i}" type="button">📊 ${bi(`模拟 ${lv.n} 个预言`, `Test ${lv.n} Prophecies`)}</button>`).join('')}</div><div id="ixOut"></div>`;
      zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const lv = levels[Number(btn.dataset.i)];
          zone.querySelectorAll('.ix-chip-btn').forEach(b => b.classList.remove('unlocked'));
          btn.classList.add('unlocked');
          img.style.filter = lv.n === 8 ? 'brightness(1.12) saturate(1.15)' : 'brightness(1.04)';
          drawProbFx(lv);
          if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
          $('ixOut').innerHTML = `<div class="ix-result-banner"><strong>${lv.odds}</strong><br>${bi(lv.zh, lv.en)}</div>`;
          if (lv.n === 8) markSceneDone(sc.id);
        });
      });

    } else if (sc.id === 'd2_1') {
      fx.innerHTML = spawnMotesHtml(5);
      zone.innerHTML = `
        <div style="font-size:0.9rem;font-weight:700;">📜 ${bi('旧约以赛亚书 7:14（主前700年） ➔ 新约马太福音 1:21–23（童女马利亚生耶稣）', 'Isaiah 7:14 (700 BC) ➔ Matthew 1:21–23 (Mary gives birth to Jesus)')}</div>
        <div><button class="btn-gold-primary" id="btnStampFulfilled" type="button">🖋️ ${bi('核对无误！盖下「精准应验」印章', 'Verified! Stamp FULFILLED')}</button></div>
        <div id="ixOut"></div>`;
      $('btnStampFulfilled').addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        img.style.filter = 'brightness(1.12) saturate(1.12)';
        fx.innerHTML = `
          <div class="fx-god-rays" style="opacity:0.85"></div>
          ${spawnMotesHtml(12)}
          <div class="fx-sky-crest">🕊️ ${bi('加百列报喜 · 耶稣＝耶和华拯救', 'Gabriel’s Annunciation · Jesus = The Lord Saves')}</div>
          <div class="fx-image-stamp">✅ 精准应验 · ISAIAH 7:14 FULFILLED</div>
        `;
        $('ixOut').innerHTML = `<div class="ix-result-banner">✨ ${bi('跨越 700 年的童女怀孕预言，在拿撒勒精准应验在马利亚身上！', 'Spoken 700 years earlier, Isaiah 7:14 was fulfilled in Nazareth!')}</div>`;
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
        fx.querySelectorAll('[data-fx-click]').forEach(el => {
          el.addEventListener('click', () => advanceStop(Number(el.dataset.fxClick)));
        });

        zone.innerHTML = `
          <div class="ix-btn-row">${stops.map((s, i) => `<button class="ix-chip-btn ${i < step ? 'unlocked' : ''}" data-i="${i}" type="button">${i < step ? '✅' : '📍'} ${s.km} · ${bi(s.zh, s.en)}</button>`).join('')}</div>
          <div id="ixOut">${step === 4 ? `<div class="ix-result-banner">⭐ ${bi('140 公里翻山越岭抵达伯利恒！罗马帝国的人口普查完美应验了弥迦书 5:2！', '140 km complete! Caesar’s census brought them right to Bethlehem to fulfill Micah 5:2!')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(b => {
          b.addEventListener('click', () => advanceStop(Number(b.dataset.i)));
        });
      }

      function advanceStop(idx) {
        if (idx === step) {
          step++;
          if (window.JuniorAudio) window.JuniorAudio.sfx.correct(step);
          if (step === 4) {
            img.style.filter = 'brightness(1.1) saturate(1.12)';
            markSceneDone(sc.id);
          }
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
        { zh: '🌌 夜空星域一', en: '🌌 Sky Sector 1', x: 24, y: 24 },
        { zh: '🌌 中央天军星海', en: '🌌 Sky Sector 2', x: 52, y: 18 },
        { zh: '🌌 伯利恒山谷星域', en: '🌌 Sky Sector 3', x: 78, y: 26 }
      ];

      function syncD23() {
        const n = lit.size;
        img.style.filter = `brightness(${(0.55 + n * 0.2).toFixed(2)}) saturate(${(0.82 + n * 0.12).toFixed(2)})`;
        fx.innerHTML = `
          <div class="fx-god-rays" style="opacity:${(n / 3).toFixed(2)}"></div>
          ${n > 0 ? spawnMotesHtml(n * 5) : ''}
          ${zones.map((z, i) => lit.has(i)
            ? `<div class="fx-medallion" style="left:${z.x}%;top:${z.y}%">🎺 ♪ ${bi('荣光赞美', 'Angelic Praise')} ♫</div>`
            : `<button class="fx-dark-seal" style="left:${z.x}%;top:${z.y}%" data-fx-click="${i}" type="button">${bi(z.zh, z.en)}</button>`
          ).join('')}
          ${n === 3 ? `<div class="fx-sky-crest">🎺 ${bi('在至高之处荣耀归与神！（路加福音 2:14）', 'Glory to God in the Highest! (Luke 2:14)')}</div>` : ''}
        `;
        fx.querySelectorAll('[data-fx-click]').forEach(el => {
          el.addEventListener('click', () => triggerStar(Number(el.dataset.fxClick)));
        });

        zone.innerHTML = `
          <div class="ix-btn-row">${zones.map((z, i) => `<button class="ix-chip-btn ${lit.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button">${lit.has(i) ? `✨ ${bi('天军荣光照耀！', 'Glory Shines!')}` : bi(z.zh, z.en)}</button>`).join('')}</div>
          <div id="ixOut">${n === 3 ? `<div class="ix-result-banner">🎺 ${bi('「在至高之处荣耀归与神！在地上平安归与祂所喜悦的人！」', '“Glory to God in the highest heaven, and on earth peace!”')}</div>` : ''}</div>`;
        zone.querySelectorAll('.ix-chip-btn').forEach(btn => {
          btn.addEventListener('click', () => triggerStar(Number(btn.dataset.i)));
        });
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
        { x: 24, y: 28, badgeZh: '👑 黄金＝尊贵君王', badgeEn: '👑 Gold = Royal King', zh: '👑 黄金宝匣', en: '👑 Gold Chest', meaningZh: '黄金＝尊贵君王（耶稣是万王之王）', meaningEn: 'Gold = Royal King (Jesus is King of Kings)' },
        { x: 52, y: 20, badgeZh: '🕊️ 乳香＝神圣祭司', badgeEn: '🕊️ Frankincense = Priest', zh: '🕊️ 乳香宝匣', en: '🕊️ Frankincense Chest', meaningZh: '乳香＝神圣大祭司（耶稣是神与人的中保）', meaningEn: 'Frankincense = Divine Priest (Mediator between God and us)' },
        { x: 78, y: 28, badgeZh: '✝️ 没药＝代赎受苦伏笔', badgeEn: '✝️ Myrrh = Sacrifice', zh: '🌿 没药宝匣', en: '🌿 Myrrh Chest', meaningZh: '没药＝安葬香料（伏笔预告第3天：耶稣将为世人受苦代赎！）', meaningEn: 'Myrrh = Burial Spice (Foreshadowing Day 3: Jesus’ sacrifice on the Cross!)' }
      ];
      let opened = new Set();

      function syncD24() {
        img.style.filter = `brightness(${(0.94 + opened.size * 0.06).toFixed(2)}) saturate(1.1)`;
        fx.innerHTML = `
          ${opened.size > 0 ? spawnMotesHtml(opened.size * 4) : ''}
          ${opened.size === 3 ? `<div class="fx-star-burst" style="left:52%;top:18%"></div>` : ''}
          ${chests.map((c, i) => opened.has(i) ? `<div class="fx-medallion" style="left:${c.x}%;top:${c.y}%">${bi(c.badgeZh, c.badgeEn)}</div>` : '').join('')}
        `;
        zone.innerHTML = `
          <div class="ix-btn-row">${chests.map((c, i) => `<button class="ix-chip-btn ${opened.has(i) ? 'unlocked' : ''}" data-i="${i}" type="button">🎁 ${bi(c.zh, c.en)}</button>`).join('')}</div>
          <div id="ixOut">${opened.size ? `<div class="ix-result-banner">${Array.from(opened).sort().map(k => `• ${bi(chests[k].meaningZh, chests[k].meaningEn)}`).join('<br>')}</div>` : ''}</div>`;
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
      let sawSilver = false;
      let choseObey = false;

      function syncD31() {
        img.style.filter = choseObey ? 'brightness(1.14) contrast(1.06)' : sawSilver ? 'brightness(0.86) saturate(0.85)' : '';
        fx.innerHTML = `
          ${sawSilver ? `<div class="fx-medallion" style="left:24%;top:28%;border-color:#cbd5e1;color:#e2e8f0;">🪙 ×30 · ${bi('撒迦利亚书 11:12 应验', 'Zechariah 11:12 Fulfilled')}</div>` : ''}
          ${choseObey ? `
            <div class="fx-god-rays" style="opacity:0.9"></div>
            ${spawnMotesHtml(10)}
            <div class="fx-sky-crest">🙏 ${bi('「不要照我的意思，只要照你的意思！」', '“Not My will, but Yours be done!”')}</div>
          ` : ''}
        `;
      }

      zone.innerHTML = `
        <div class="ix-btn-row">
          <button class="ix-chip-btn" id="btnSilver" type="button">🪙 ${bi('犹大的选择：30块银子', 'Judas: 30 Silver Coins')}</button>
          <button class="ix-chip-btn" id="btnObey" type="button">🙏 ${bi('耶稣的选择：顺服天父旨意', 'Jesus: Obey Father’s Will')}</button>
        </div>
        <div id="ixOut"></div>`;
      $('btnSilver').addEventListener('click', () => {
        sawSilver = true;
        syncD31();
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        $('ixOut').innerHTML = `<div style="color:#92400e;font-weight:700;">🪙 ${bi('撒迦利亚书 11:12 早就预言了 30 块银子的背叛——人类的软弱无法阻挡神的救恩计划！请再点击耶稣的选择。', 'Zechariah 11:12 foretold the 30 pieces of silver—now tap Jesus’ choice!')}</div>`;
      });
      $('btnObey').addEventListener('click', () => {
        choseObey = true;
        $('btnObey').classList.add('unlocked');
        syncD31();
        if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        $('ixOut').innerHTML = `<div class="ix-result-banner">❤️ ${bi('「不要照我的意思，只要照你的意思！」因着耶稣在客西马尼园的顺服，我们才有救恩！', '“Not My will, but Yours be done!” Because Jesus obeyed in love, we have salvation!')}</div>`;
        markSceneDone(sc.id);
      });

    } else if (sc.id === 'd3_2') {
      let paid = false;
      let torn = false;

      function syncD32() {
        img.style.filter = torn ? 'brightness(1.16) saturate(1.15)' : paid ? 'brightness(1.02)' : 'brightness(0.75)';
        fx.classList.toggle('fx-veil-torn', torn);
        fx.innerHTML = `
          ${torn ? `<div class="fx-god-rays" style="opacity:0.95"></div>${spawnMotesHtml(12)}` : ''}
          <div class="fx-full-veil-half fx-full-veil-left"></div>
          <div class="fx-full-veil-half fx-full-veil-right"></div>
          ${!paid ? `<div class="fx-sky-crest" style="background:rgba(59,7,100,0.92);border-color:#c084fc;">🟣 ${bi('圣殿厚重幔子（隔绝神与人）', 'The Heavy Temple Curtain')}</div>` : ''}
          ${paid ? `<div class="fx-image-stamp">✝️ 成了！TETELESTAI · PAID IN FULL</div>` : ''}
          ${torn ? `<div class="fx-sky-crest">✨ ${bi('圣殿幔子从上到下裂为两半！通往天父的路敞开了！', 'Temple Veil Torn Top-to-Bottom! Way to God Open!')}</div>` : ''}
        `;
      }
      syncD32();

      zone.innerHTML = `
        <div class="ix-btn-row">
          <button class="btn-gold-primary" id="btnPayDebt" type="button">🖋️ ${bi('步骤1：盖下「成了！罪债付清」', 'Step 1: Stamp PAID IN FULL')}</button>
          <button class="ix-chip-btn" id="btnTearVeil" type="button" disabled>⚡ ${bi('步骤2：见证圣殿幔子从上到下裂开', 'Step 2: Tear the Temple Veil')}</button>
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
        $('ixOut').innerHTML = `<div class="ix-result-banner">✝️ ${bi('罪债全数还清！神亲自从上到下裂开幔子，欢迎我们随时坦然来到祂面前！', 'Paid in full! God tore the curtain from top to bottom!')}</div>`;
        markSceneDone(sc.id);
      });

    } else if (sc.id === 'd3_3') {
      let rolled = false;

      function syncD33() {
        img.style.filter = rolled ? 'brightness(1.15) saturate(1.18)' : 'brightness(0.54) saturate(0.75)';
        fx.innerHTML = `
          ${rolled ? `<div class="fx-god-rays" style="opacity:0.95"></div>${spawnMotesHtml(14)}<div class="fx-sky-crest">🌅 ${bi('祂不在这里，已经照祂所说的复活了！', 'He Is Not Here — He Has Risen!')}</div>` : ''}
          <button class="fx-tomb-boulder ${rolled ? 'rolled' : ''}" data-fx-click="roll" type="button">
            🪨<br>${rolled ? 'EMPTY!' : bi('点击滚开', 'TAP ROLL')}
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
        $('ixOut').innerHTML = `<div class="ix-result-banner">🎉 ${bi('哈利路亚！墓石滚开，空坟墓发出荣耀晨光，耶稣胜过死亡永远活着！', 'Hallelujah! The stone rolled away and Jesus lives forevermore!')}</div>`;
        markSceneDone(sc.id);
      }

      syncD33();
      zone.innerHTML = `
        <div><button class="btn-gold-primary" id="btnRollTomb" type="button">🌅 ${bi('点击滚开墓门巨石（也可直接点击画中巨石）！', 'Tap to Roll Away the Tomb Stone!')}</button></div>
        <div id="ixOut"></div>`;
      $('btnRollTomb').addEventListener('click', doRoll);

    } else if (sc.id === 'd3_4') {
      const choices = [
        { id: 'know', badgeZh: '📖 心愿：渴慕认识主耶稣', badgeEn: '📖 Desire: Know Jesus More', zh: '📖 我想更多读圣经认识耶稣', en: '📖 I want to know Jesus more through the Bible' },
        { id: 'trust', badgeZh: '❤️ 决定：信靠救主耶稣', badgeEn: '❤️ Decision: Trust Jesus', zh: '❤️ 我愿意相信并接受耶稣作我的救主', en: '❤️ I choose to trust Jesus as my Savior' },
        { id: 'share', badgeZh: '🌟 使命：分享福音好消息', badgeEn: '🌟 Mission: Share Good News', zh: '🌟 我要把耶稣的爱分享给家人朋友', en: '🌟 I want to share Jesus’ love with others' }
      ];

      function syncD34() {
        const picked = choices.find(c => c.id === state.faithResponse);
        if (picked) {
          img.style.filter = 'brightness(1.14) saturate(1.16)';
          fx.innerHTML = `
            <div class="fx-god-rays" style="opacity:0.9"></div>
            ${spawnMotesHtml(12)}
            <div class="fx-sky-crest">👑 ${bi('上帝永不改变的救赎计划 · 因信得生', 'God’s Unchanging Plan · Life in His Name')}</div>
            <div class="fx-scroll-inscription" style="left:53%;top:66%">${bi(picked.badgeZh, picked.badgeEn)}</div>
          `;
        } else {
          fx.innerHTML = spawnMotesHtml(4);
        }
      }
      syncD34();

      zone.innerHTML = `
        <div class="ix-btn-row">${choices.map(c => `<button class="ix-chip-btn ${state.faithResponse === c.id ? 'unlocked' : ''}" data-fid="${c.id}" type="button">${bi(c.zh, c.en)}</button>`).join('')}</div>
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
              <button class="btn-gold-primary" id="btnOpenCertFromScene" type="button">🏆 ${bi('打开我的探险证书', 'Open My Certificate')}</button>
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
          <div class="game-tile-top">
            <div class="game-tile-ico">${g.icon}</div>
            ${cleared ? `<span class="game-cleared-tag">✅ ${bi('已通关', 'Cleared')}</span>` : ''}
          </div>
          <h3>${bi(g.zh, g.en)}</h3>
          <p>${bi(g.descZh, g.descEn)}</p>
          <div class="game-tile-meta">
            <span>🟢🟡🔴 3级难度</span>
            <span>${bi('开始挑战 →', 'Play →')}</span>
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
    $('activeGameTitle').innerHTML = `${meta.icon} ${bi(meta.zh, meta.en)}`;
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
        <div style="font-size:3rem;">🏆</div>
        <h3>${bi(titleZh, titleEn)}</h3>
        <p style="color:#e2e8f0;max-width:520px;margin:8px auto;">${bi(summaryZh, summaryEn)}</p>
        <div style="color:#fde047;font-weight:900;font-size:1.05rem;">+${xpGain} XP · 🏅 ${bi('探险勋章已入库！', 'Badge Unlocked!')}</div>
        <div class="victory-actions">
          <button class="btn-gold-primary" id="btnReplayGame" type="button">🔄 ${bi('再玩一次', 'Play Again')}</button>
          <button class="btn-glass-secondary" id="btnVictoryHub" type="button">🎮 ${bi('挑战其他游戏', 'More Games')}</button>
        </div>
      </div>`;
    $('btnReplayGame').addEventListener('click', () => launchGame(gameId));
    $('btnVictoryHub').addEventListener('click', showGamesHub);
  }

  /* ==================== GAME 1: 预言侦探连线 (NO SPOILER HIGHLIGHTS!) ==================== */
  const G1_PAIRS = [
    { id: 'p1', otZh: '📜 创世记 3:15 · 女人的后裔要伤蛇的头', otEn: '📜 Gen 3:15 · Offspring of woman crushes serpent', ntZh: '✨ 加拉太书 4:4 · 耶稣为女子所生胜过魔鬼', ntEn: '✨ Gal 4:4 · Jesus born of a woman defeats evil' },
    { id: 'p2', otZh: '📜 以赛亚书 7:14 · 必有童女怀孕生子名叫以马内利', otEn: '📜 Isa 7:14 · Virgin bears a son called Immanuel', ntZh: '✨ 马太福音 1:23 · 童女马利亚因圣灵怀了耶稣', ntEn: '✨ Matt 1:23 · Virgin Mary conceives Jesus' },
    { id: 'p3', otZh: '📜 弥迦书 5:2 · 救主必出于犹大小城伯利恒', otEn: '📜 Mic 5:2 · Ruler of Israel born in Bethlehem', ntZh: '✨ 路加福音 2:4 · 约瑟带马利亚赴伯利恒生耶稣', ntEn: '✨ Luke 2:4 · Jesus born in Bethlehem during census' },
    { id: 'p4', otZh: '📜 耶利米书 23:5 · 给大卫兴起公义的后裔', otEn: '📜 Jer 23:5 · Righteous Branch from King David', ntZh: '✨ 马太福音 1:1 · 耶稣是大卫王的合法后裔', ntEn: '✨ Matt 1:1 · Jesus is the Son of David' },
    { id: 'p5', otZh: '📜 以赛亚书 60:6 · 东方献上黄金与乳香赞美主', otEn: '📜 Isa 60:6 · Nations bring gold and frankincense', ntZh: '✨ 马太福音 2:11 · 东方博士献上黄金乳香没药', ntEn: '✨ Matt 2:11 · Magi bring gold, frankincense & myrrh' },
    { id: 'p6', otZh: '📜 撒迦利亚书 11:12 · 被出卖的工价是三十块银子', otEn: '📜 Zech 11:12 · Sold for thirty pieces of silver', ntZh: '✨ 马太福音 26:15 · 犹大为三十块银子出卖耶稣', ntEn: '✨ Matt 26:15 · Judas betrays Jesus for 30 silver coins' },
    { id: 'p7', otZh: '📜 诗篇 22:16 · 他们扎了我的手，我的脚', otEn: '📜 Ps 22:16 · They pierce my hands and my feet', ntZh: '✨ 约翰福音 19:18 · 耶稣在各各他被钉十字架', ntEn: '✨ John 19:18 · Jesus crucified at Golgotha' },
    { id: 'p8', otZh: '📜 诗篇 16:10 · 不叫你的圣者见朽坏', otEn: '📜 Ps 16:10 · Will not let Your Holy One see decay', ntZh: '✨ 马太福音 28:6 · 第三天清晨耶稣从死里复活', ntEn: '✨ Matt 28:6 · Jesus rose alive on the third morning' }
  ];

  function startG1(mount, diff) {
    const count = diff === 'easy' ? 4 : diff === 'normal' ? 6 : 8;
    const active = shuffle(G1_PAIRS).slice(0, count);
    const otList = shuffle(active);
    const ntList = shuffle(active);
    let selectedOt = null;
    let matched = new Set();
    let mistakes = 0;
    let timeLeft = diff === 'hard' ? 75 : 0;

    function draw() {
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🔍 ${bi(`已配对：${matched.size} / ${count}`, `Matched: ${matched.size} / ${count}`)}</span>
          <span class="hud-stat">❌ ${bi(`失误：${mistakes}`, `Mistakes: ${mistakes}`)}</span>
          ${diff === 'hard' ? `<span class="hud-stat hud-timer" id="g1Timer">⏱️ ${timeLeft}s</span>` : ''}
        </div>
        <div class="match-grid">
          <div>
            <div class="match-col-title">${bi('📜 旧约预言卷轴（先选一卷）', '📜 Old Testament Prophecies (Pick One)')}</div>
            <div class="match-list">
              ${otList.map(p => `<button class="match-card ${selectedOt === p.id ? 'selected' : ''} ${matched.has(p.id) ? 'matched' : ''}" data-ot="${p.id}" ${matched.has(p.id) ? 'disabled' : ''} type="button">${bi(p.otZh, p.otEn)}</button>`).join('')}
            </div>
          </div>
          <div>
            <div class="match-col-title">${bi('✨ 新约应验记录（再选对应项）', '✨ New Testament Fulfillments (Match)')}</div>
            <div class="match-list">
              ${ntList.map(p => `<button class="match-card ${matched.has(p.id) ? 'matched' : ''}" data-nt="${p.id}" ${matched.has(p.id) ? 'disabled' : ''} type="button">${bi(p.ntZh, p.ntEn)}</button>`).join('')}
            </div>
          </div>
        </div>`;

      mount.querySelectorAll('[data-ot]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedOt = btn.dataset.ot;
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
        });
      });

      mount.querySelectorAll('[data-nt]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!selectedOt) {
            showToast('请先点选一卷旧约预言！', 'Pick an Old Testament prophecy first!');
            return;
          }
          const ntId = btn.dataset.nt;
          if (ntId === selectedOt) {
            matched.add(ntId);
            selectedOt = null;
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(matched.size);
            if (matched.size === count) {
              renderVictory(mount, 'g1', '预言侦探全胜破案！', 'Prophecy Detective Cleared!',
                `你精准印证了 ${count} 组跨越千年的圣经预言与应验（失误 ${mistakes} 次）！`,
                `You verified ${count} Old-to-New Testament prophecies (${mistakes} mistakes)!`,
                diff === 'hard' ? 120 : diff === 'normal' ? 90 : 70);
            } else {
              draw();
            }
          } else {
            mistakes++;
            btn.classList.add('wrong-shake');
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            setTimeout(() => draw(), 380);
          }
        });
      });
    }

    draw();
    if (diff === 'hard') {
      activeGameTimer = setInterval(() => {
        timeLeft--;
        const tEl = $('g1Timer');
        if (tEl) tEl.textContent = `⏱️ ${timeLeft}s`;
        if (timeLeft <= 0) {
          clearGameTimer();
          showToast('时间到！别灰心，重新挑战吧！', 'Time is up! Try again!');
          launchGame('g1');
        }
      }, 1000);
    }
  }

  /* ==================== GAME 2: 救赎历史时间轴 ==================== */
  const G2_EVENTS = [
    { order: 1, era: '创世记', zh: '伊甸园发出「女人后裔」首个救赎应许', en: 'First rescue promise in Eden (Gen 3:15)' },
    { order: 2, era: '约主前700年', zh: '以赛亚预言童女生子「以马内利」', en: 'Isaiah foretells Immanuel (Isa 7:14)' },
    { order: 3, era: '约主前700年', zh: '弥迦精准预言救主生在伯利恒', en: 'Micah pinpoints Bethlehem (Mic 5:2)' },
    { order: 4, era: '新约开启', zh: '天使加百列在拿撒勒向马利亚报喜', en: 'Gabriel visits Mary in Nazareth' },
    { order: 5, era: '圣诞夜', zh: '耶稣降生在伯利恒马槽，天军向牧羊人报佳音', en: 'Jesus born in Bethlehem; angels sing to shepherds' },
    { order: 6, era: '幼年时期', zh: '东方博士跟随大星献上黄金、乳香与没药', en: 'Magi follow the star with 3 prophetic gifts' },
    { order: 7, era: '受难前夕', zh: '耶稣在客西马尼园顺服天父旨意祷告', en: 'Jesus prays in obedience at Gethsemane' },
    { order: 8, era: '受难日', zh: '耶稣在各各他十架宣告「成了」，圣殿幔子裂开', en: 'Jesus cries “It is finished!”; Temple veil tears' },
    { order: 9, era: '第三天清晨', zh: '墓石滚开！主耶稣荣耀复活胜过死亡', en: 'Tomb stone rolls away! Jesus rises alive!' }
  ];

  function startG2(mount, diff) {
    const subset = diff === 'easy'
      ? [G2_EVENTS[0], G2_EVENTS[2], G2_EVENTS[4], G2_EVENTS[7], G2_EVENTS[8]]
      : diff === 'normal'
      ? [G2_EVENTS[0], G2_EVENTS[1], G2_EVENTS[3], G2_EVENTS[4], G2_EVENTS[5], G2_EVENTS[7], G2_EVENTS[8]]
      : [...G2_EVENTS];

    let placed = [];
    let pool = shuffle(subset);
    let mistakes = 0;

    function draw() {
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">⏳ ${bi(`时间轴进度：${placed.length} / ${subset.length}`, `Timeline: ${placed.length} / ${subset.length}`)}</span>
          <span class="hud-stat">❌ ${bi(`排错次数：${mistakes}`, `Wrong tries: ${mistakes}`)}</span>
        </div>
        <div class="timeline-slots">
          ${subset.map((_, i) => {
            const item = placed[i];
            return `
              <div class="timeline-slot ${item ? 'filled' : ''}">
                <span class="slot-num">${i + 1}</span>
                <span>${item ? bi(item.zh, item.en) : bi(`点击下方卡片放入第 ${i + 1} 阶段…`, `Pick event #${i + 1} below...`)}</span>
              </div>`;
          }).join('')}
        </div>
        <div style="font-weight:800;color:var(--gold);margin-bottom:8px;">${bi('🃏 待排列的圣经救赎事件（按从早到晚依次点选）：', '🃏 Tap the next chronological event:')}</div>
        <div class="timeline-pool">
          ${pool.map(ev => `<button class="timeline-chip" data-ord="${ev.order}" type="button">${diff === 'easy' ? `[${ev.era}] ` : ''}${bi(ev.zh, ev.en)}</button>`).join('')}
        </div>`;

      mount.querySelectorAll('.timeline-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          const ord = Number(btn.dataset.ord);
          const expected = subset[placed.length].order;
          if (ord === expected) {
            const chosen = pool.find(e => e.order === ord);
            placed.push(chosen);
            pool = pool.filter(e => e.order !== ord);
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(placed.length);
            if (placed.length === subset.length) {
              renderVictory(mount, 'g2', '时光轨道完美校准！', 'Chronos Timeline Complete!',
                `你成功将 ${subset.length} 件救赎大事按历史顺序串联起来！`,
                `You arranged all ${subset.length} milestones of God’s salvation plan in order!`,
                diff === 'hard' ? 120 : 85);
            } else {
              draw();
            }
          } else {
            mistakes++;
            btn.classList.add('wrong-shake');
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            showToast('顺序不对哦！想想这件事发生在更早还是更晚？', 'Not next in history—think earlier or later!');
            setTimeout(() => draw(), 380);
          }
        });
      });
    }
    draw();
  }

  /* ==================== GAME 3: 圣经百万大闯关 (SOLO + TEAM PK) ==================== */
  const G3_QUESTIONS = [
    { qZh: '圣经中第一个关于救主降临的应许出现在哪一卷书？', qEn: 'Which book contains the Bible’s very first promise of a Savior?', opts: ['创世记 Genesis 3:15', '出埃及记 Exodus', '诗篇 Psalms', '马太福音 Matthew'], ans: 0, hintZh: '在伊甸园里发出的「女人的后裔」应许！', hintEn: 'The “offspring of the woman” promise in Eden!' },
    { qZh: '先知以赛亚预言救主的名叫「以马内利」，意思是什么？', qEn: 'What does the prophetic name “Immanuel” mean?', opts: ['大卫之城 City of David', '神与我们同在 God with us', '和平使者 Peacemaker', '全能君王 Mighty King'], ans: 1, hintZh: '马太福音 1:23 专门解释了这个名字的含义。', hintEn: 'Matthew 1:23 translates this name directly.' },
    { qZh: '哪一位旧约先知提前 700 年精准预言救主生在伯利恒？', qEn: 'Which OT prophet predicted 700 years early that the Messiah would be born in Bethlehem?', opts: ['约拿 Jonah', '弥迦 Micah', '但以理 Daniel', '挪亚 Noah'], ans: 1, hintZh: '经文出处是 5 章 2 节！', hintEn: 'Look for chapter 5, verse 2!' },
    { qZh: '以赛亚书 9:6 列出救主的四个尊称，以下哪一项不在其中？', qEn: 'Which title is NOT one of the four royal titles in Isaiah 9:6?', opts: ['奇妙策士 Wonderful Counselor', '全能的神 Mighty God', '和平的君 Prince of Peace', '严厉的法官 Strict Judge'], ans: 3, hintZh: '四个尊称是：奇妙策士、全能的神、永在的父、和平的君。', hintEn: 'Think: Counselor, Mighty God, Everlasting Father, Prince of Peace.' },
    { qZh: '约瑟和马利亚原本住在拿撒勒，是什么事件促使他们长途前往伯利恒？', qEn: 'What event caused Joseph and Mary to travel 140 km from Nazareth to Bethlehem?', opts: ['避难逃亡 Fleeing war', '罗马皇帝下令人口普查 Caesar’s census', '去过春节 Visiting a festival', '经商做生意 Business trip'], ans: 1, hintZh: '路加福音 2:1 提到了凯撒亚古士督的旨意。', hintEn: 'Luke 2:1 mentions a decree from Caesar Augustus.' },
    { qZh: '天使把耶稣降生的好消息第一时间宣告给了谁？', qEn: 'Who received the very first angelic announcement of Jesus’ birth?', opts: ['罗马总督 Roman Governor', '野地牧羊人 Shepherds in the fields', '希律王 King Herod', '大祭司 High Priest'], ans: 1, hintZh: '他们在伯利恒野地里夜间看守羊群。', hintEn: 'They were watching their flocks by night.' },
    { qZh: '东方博士献上的三样礼物中，哪一样悄悄预告了耶稣将来受苦安葬？', qEn: 'Which of the Magi’s three gifts quietly foreshadowed Jesus’ burial and sacrifice?', opts: ['黄金 Gold', '乳香 Frankincense', '没药 Myrrh', '红宝石 Ruby'], ans: 2, hintZh: '古代用来涂抹安葬遗体的香料。', hintEn: 'An ancient burial spice.' },
    { qZh: '门徒犹大为了多少钱出卖了耶稣，正好应验撒迦利亚书 11:12？', qEn: 'For how much did Judas betray Jesus, fulfilling Zechariah 11:12?', opts: ['十块金币 10 gold coins', '三十块银子 30 pieces of silver', '一百块铜钱 100 bronze coins', '五十块银子 50 silver coins'], ans: 1, hintZh: '是一个 3 开头的整十数字。', hintEn: 'A round number starting with 3.' },
    { qZh: '耶稣被捕前在哪个园子里痛苦祷告「不要照我的意思，只要照你的意思」？', qEn: 'In which garden did Jesus pray “Not My will, but Yours be done”?', opts: ['伊甸园 Eden', '客西马尼园 Gethsemane', '巴比伦花园 Babylon', '拿撒勒果园 Nazareth'], ans: 1, hintZh: '位于耶路撒冷东面的橄榄山脚下。', hintEn: 'At the foot of the Mount of Olives.' },
    { qZh: '耶稣在十字架上最后宣告「成了！」，圣殿里立刻发生了什么神迹？', qEn: 'What miracle happened inside the Temple the moment Jesus cried “It is finished!”?', opts: ['殿顶发光 Roof glowed', '幔子从上到下裂为两半 Curtain tore top to bottom', '金灯台熄灭 Lamp went out', '钟声自鸣 Bells rang'], ans: 1, hintZh: '象征隔绝神与人的屏障被彻底打破！', hintEn: 'It opened the way directly to Father God!' },
    { qZh: '数学家估算一个人单靠巧合应验 8 个旧约预言的概率不到多少？', qEn: 'What is the chance of one person fulfilling just 8 OT prophecies by coincidence?', opts: ['1 / 100', '1 / 10,000', '1 / 10¹⁷ (一千万亿亿分之一)', '1 / 2'], ans: 2, hintZh: '这是一个超级天文数字，10 的 17 次方！', hintEn: 'An astronomical number: 10 to the 17th power!' },
    { qZh: '主耶稣在死后第几天荣耀复活，应验了诗篇 16:10？', qEn: 'On which day did Jesus rise triumphantly from the dead?', opts: ['第二天 Day 2', '第三天清晨 The third morning', '第七天 Day 7', '第四十天 Day 40'], ans: 1, hintZh: '正是星期日（主日）清晨！', hintEn: 'Sunday morning!' }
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
        if (timeLeft <= 0) {
          clearGameTimer();
          handleAnswer(-1);
        }
      }, 1000);
    }

    function drawQ() {
      answered = false;
      const q = qs[idx];
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">📝 ${idx + 1} / ${total}</span>
          <span class="hud-stat">⚡ ${bi('得分', 'Score')}: ${score}</span>
          <span class="hud-stat">🔥 Combo ×${combo}</span>
          ${diff === 'hard' ? `<span class="hud-stat hud-timer" id="g3Timer">⏱️ ${timeLeft}s</span>` : ''}
        </div>
        <div class="lifeline-bar">
          <button class="btn-glass-secondary" id="btn5050" ${used5050 ? 'disabled' : ''} type="button">✂️ 50/50 ${bi('排除两项', 'Eliminate 2')}</button>
          <button class="btn-glass-secondary" id="btnHint" ${usedHint ? 'disabled' : ''} type="button">📖 ${bi('圣经提示锦囊', 'Bible Hint')}</button>
        </div>
        <div class="quiz-q-card">
          <div style="font-size:1.08rem;font-weight:900;">${bi(q.qZh, q.qEn)}</div>
          <div id="g3HintBox" style="margin-top:8px;color:#92400e;font-weight:700;font-size:0.88rem;"></div>
        </div>
        <div class="quiz-options-grid" id="g3Opts">
          ${q.opts.map((o, i) => `<button class="quiz-opt-btn" data-opt="${i}" type="button">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
        </div>
        <div id="g3Feedback" style="margin-top:14px;"></div>`;

      $('btn5050').addEventListener('click', () => {
        if (used5050 || answered) return;
        used5050 = true;
        $('btn5050').disabled = true;
        const wrongs = [0, 1, 2, 3].filter(i => i !== q.ans);
        shuffle(wrongs).slice(0, 2).forEach(w => {
          const b = mount.querySelector(`[data-opt="${w}"]`);
          if (b) b.classList.add('eliminated');
        });
        if (window.JuniorAudio) window.JuniorAudio.sfx.lockClick();
      });

      $('btnHint').addEventListener('click', () => {
        if (usedHint || answered) return;
        usedHint = true;
        $('btnHint').disabled = true;
        $('g3HintBox').innerHTML = `💡 ${bi(q.hintZh, q.hintEn)}`;
        if (window.JuniorAudio) window.JuniorAudio.sfx.scrollUnfurl();
      });

      mount.querySelectorAll('[data-opt]').forEach(btn => {
        btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.opt)));
      });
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
        combo++;
        score += 100 + combo * 20;
        if (window.JuniorAudio) window.JuniorAudio.sfx.correct(combo);
      } else {
        combo = 0;
        if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
      }

      const pkOpen = !$('teamPkDrawer').classList.contains('hidden');
      const pkQuick = pkOpen && ok ? `
        <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span style="font-size:0.82rem;color:#bae6fd;font-weight:700;">⚔️ ${bi('给答对小组加分：', 'Award Team PK:')}</span>
          ${state.teams.slice(0, state.pkTeamCount).map((t, ti) => `<button class="pk-mini-btn" data-award-team="${ti}" type="button">+20 ${t.name}</button>`).join('')}
        </div>` : '';

      $('g3Feedback').innerHTML = `
        <div class="glass-card" style="padding:14px;">
          <div style="font-weight:800;color:${ok ? '#6ee7b7' : '#fca5a5'};margin-bottom:6px;">
            ${ok ? bi('✅ 答对了！精彩！', '✅ Correct! Awesome!') : bi('❌ 差一点点！正确线索如下：', '❌ Almost! Here is the Bible clue:')}
          </div>
          <div style="font-size:0.88rem;color:#e2e8f0;">📖 ${bi(q.hintZh, q.hintEn)}</div>
          ${pkQuick}
          <div style="margin-top:12px;">
            <button class="btn-gold-primary" id="btnNextG3" type="button">${idx + 1 < total ? bi('下一题 →', 'Next Question →') : bi('查看总成绩 🏆', 'See Results 🏆')}</button>
          </div>
        </div>`;

      mount.querySelectorAll('[data-award-team]').forEach(b => {
        b.addEventListener('click', () => {
          const ti = Number(b.dataset.awardTeam);
          state.teams[ti].score += 20;
          saveState();
          renderTeamPk();
          b.disabled = true;
          b.textContent = '✅ +20';
          if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
        });
      });

      $('btnNextG3').addEventListener('click', () => {
        idx++;
        if (idx < total) drawQ();
        else renderVictory(mount, 'g3', '圣经百万大闯关通关！', 'Quiz Show Champion!',
          `恭喜获得 ${score} 分！你的圣经知识超扎实！`,
          `You scored ${score} points! Outstanding Bible knowledge!`,
          diff === 'hard' ? 120 : 90);
      });
    }
    drawQ();
  }

  /* ==================== GAME 4: 救恩密室逃脱 ==================== */
  const G4_LOCKS = [
    {
      code: ['30'],
      labelZh: '第 1 锁 · 银币密室',
      labelEn: 'Lock 1 · Silver Vault',
      clueZh: '线索（撒迦利亚书 11:12 / 马太福音 26:15）：门徒犹大为了多少块银子出卖了耶稣？（请输入数字）',
      clueEn: 'Clue (Zechariah 11:12 / Matt 26:15): How many pieces of silver was Jesus betrayed for? (Enter number)',
      choices: ['12', '30', '40', '70']
    },
    {
      code: ['3'],
      labelZh: '第 2 锁 · 复活密室',
      labelEn: 'Lock 2 · Dawn Vault',
      clueZh: '线索（马太福音 2:11 & 28:6）：东方博士献上几样礼物？耶稣也在死后第几天清晨复活？（请输入个位数字）',
      clueEn: 'Clue (Matt 2:11 & 28:6): How many gifts did the Magi bring—and on which day did Jesus rise? (Single digit)',
      choices: ['1', '3', '7', '12']
    },
    {
      code: ['700'],
      labelZh: '第 3 锁 · 千年时光锁',
      labelEn: 'Lock 3 · Century Cipher',
      clueZh: '线索（以赛亚书 & 弥迦书）：先知以赛亚和弥迦大约在耶稣降生前多少年写下救主诞生预言？（请输入整百数字）',
      clueEn: 'Clue (Isaiah & Micah): About how many years BEFORE Jesus’ birth did Isaiah and Micah prophesy? (Round hundred)',
      choices: ['100', '300', '700', '2000']
    },
    {
      code: ['伯利恒', 'BETHLEHEM'],
      labelZh: '终极锁 · 大卫之城金库',
      labelEn: 'Final Lock · Town of David',
      clueZh: '线索（弥迦书 5:2 / 路加福音 2:4）：主耶稣诞生的犹大小城叫什么名字？（可输入「伯利恒」或「Bethlehem」）',
      clueEn: 'Clue (Micah 5:2 / Luke 2:4): What is the name of the Judean town where Jesus was born? (Type Bethlehem or 伯利恒)',
      choices: ['拿撒勒 Nazareth', '耶路撒冷 Jerusalem', '伯利恒 Bethlehem', '迦百农 Capernaum']
    }
  ];

  function startG4(mount, diff) {
    let lockIdx = 0;

    function drawLock() {
      const lk = G4_LOCKS[lockIdx];
      mount.innerHTML = `
        <div class="escape-locks-row">
          ${G4_LOCKS.map((l, i) => `
            <div class="escape-lock-pill ${i < lockIdx ? 'unlocked' : i === lockIdx ? 'active' : ''}">
              ${i < lockIdx ? '🔓' : '🔐'} ${bi(`锁 ${i + 1}`, `Lock ${i + 1}`)}
            </div>`).join('')}
        </div>
        <div class="parchment-card" style="margin-top:0;">
          <div class="mission-box-header">🔑 ${bi(lk.labelZh, lk.labelEn)}</div>
          <p style="margin:0 0 12px;font-weight:700;">${bi(lk.clueZh, lk.clueEn)}</p>
          ${diff === 'easy' ? `
            <div class="ix-btn-row">
              ${lk.choices.map(ch => `<button class="ix-chip-btn" data-pick="${ch}" type="button">${ch}</button>`).join('')}
            </div>` : `
            <div class="cipher-input-row">
              <input type="text" id="cipherInput" class="cipher-input" placeholder="${biText('输入解密密码…', 'Enter cipher code...')}" autocomplete="off" />
              <button class="btn-gold-primary" id="btnUnlockCipher" type="button">🔓 ${bi('尝试解锁', 'Unlock')}</button>
            </div>
            ${diff === 'normal' ? `<div style="margin-top:8px;font-size:0.82rem;color:#78350f;">💡 ${bi('提示：可参考经文中的关键数字或地名。', 'Hint: Use the key number or town name from the verse.')}</div>` : ''}`}
          <div id="g4Msg" style="margin-top:10px;font-weight:800;"></div>
        </div>`;

      function checkCode(raw) {
        const cleaned = raw.trim().toUpperCase();
        const ok = lk.code.some(c => cleaned === c.toUpperCase() || cleaned.includes(c.toUpperCase()));
        if (ok) {
          if (window.JuniorAudio) window.JuniorAudio.sfx.lockUnlock();
          lockIdx++;
          if (lockIdx >= G4_LOCKS.length) {
            renderVictory(mount, 'g4', '复活清晨时光宝箱已开启！', 'Resurrection Vault Unlocked!',
              '四道圣经密码锁全部破解！你用神的话语打开了救赎真理之门！',
              'All 4 Bible cipher locks cracked! Scripture unlocked the Resurrection Vault!',
              diff === 'hard' ? 130 : 95);
          } else {
            showToast(`🔓 第 ${lockIdx} 道锁已解开！`, `🔓 Lock ${lockIdx} Unlocked!`);
            drawLock();
          }
        } else {
          if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
          $('g4Msg').innerHTML = `<span style="color:#b91c1c;">❌ ${bi('密码错误！再仔细读读经文线索哦！', 'Wrong cipher! Re-read the Bible clue carefully!')}</span>`;
        }
      }

      if (diff === 'easy') {
        mount.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => checkCode(b.dataset.pick)));
      } else {
        $('btnUnlockCipher').addEventListener('click', () => checkCode($('cipherInput').value));
        $('cipherInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkCode($('cipherInput').value); });
      }
    }
    drawLock();
  }

  /* ==================== GAME 5: 古卷金句解密 ==================== */
  const G5_VERSES = [
    { ref: '创世记 3:15 · Genesis 3:15', clip: 'v_gen3_15', zh: ['女人的', '后裔', '要伤', '你的头，', '你要伤', '他的脚跟。'], en: ['He will', 'crush', 'your head,', 'and you', 'will strike', 'his heel.'] },
    { ref: '以赛亚书 9:6 · Isaiah 9:6', clip: 'v_isa9_6', zh: ['祂名称为', '奇妙策士、', '全能的神、', '永在的父、', '和平的君。'], en: ['He will be', 'called', 'Wonderful Counselor,', 'Mighty God,', 'Prince of Peace.'] },
    { ref: '路加福音 2:11 · Luke 2:11', clip: 'v_luk2_11', zh: ['因今天', '在大卫的城里，', '为你们', '生了救主，', '就是主基督。'], en: ['Today in', 'the town of David', 'a Savior', 'has been born', 'to you.'] },
    { ref: '约翰福音 19:30 · John 19:30', clip: 'v_jhn19_30', zh: ['耶稣', '尝了那醋，', '就说：', '「成了！」', '便将灵魂', '交付神了。'], en: ['Jesus said,', '“It is finished!”', 'and bowed', 'His head', 'and gave up', 'His spirit.'] },
    { ref: '马太福音 28:6 · Matthew 28:6', clip: 'v_mat28_6', zh: ['祂不在这里，', '照祂所说的，', '已经复活了！', '你们来看', '安放主的地方。'], en: ['He is not here;', 'He has risen,', 'just as', 'He said!', 'Come and see.'] }
  ];

  function startG5(mount, diff) {
    const count = diff === 'easy' ? 2 : diff === 'normal' ? 3 : 4;
    const rounds = shuffle(G5_VERSES).slice(0, count);
    let rIdx = 0;

    function loadRound() {
      const v = rounds[rIdx];
      const useEn = state.lang === 'en';
      const target = useEn ? v.en : v.zh;
      const decoy = diff === 'hard' ? (useEn ? ['forevermore'] : ['从前有']) : [];
      let pool = shuffle([...target, ...decoy].map((text, idx) => ({ id: `${idx}_${text}`, text })));
      let chosen = [];

      function draw() {
        mount.innerHTML = `
          <div class="game-hud-strip">
            <span class="hud-stat">📜 ${bi(`古卷 ${rIdx + 1} / ${count}`, `Scroll ${rIdx + 1} / ${count}`)} · ${v.ref}</span>
            <button class="btn-glass-secondary" id="btnResetVerse" type="button">↩️ ${bi('清空重拼', 'Clear')}</button>
          </div>
          <div class="verse-answer-tray" id="verseTray">
            ${chosen.length ? chosen.map((c, i) => `<button class="word-block placed" data-rem="${i}" type="button">${c.text}</button>`).join('') : `<span style="color:#78350f;font-weight:700;">${bi('点击下方词块按顺序拼出金句…', 'Tap word blocks below in order...')}</span>`}
          </div>
          <div class="verse-word-pool">
            ${pool.map(p => `<button class="word-block" data-add="${p.id}" type="button">${p.text}</button>`).join('')}
          </div>
          <div id="g5Out" style="margin-top:14px;"></div>`;

        $('btnResetVerse').addEventListener('click', () => {
          pool = shuffle([...pool, ...chosen]);
          chosen = [];
          draw();
        });

        mount.querySelectorAll('[data-rem]').forEach(b => {
          b.addEventListener('click', () => {
            const i = Number(b.dataset.rem);
            pool.push(chosen[i]);
            chosen.splice(i, 1);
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
            if (window.JuniorAudio) window.JuniorAudio.sfx.click();

            if (chosen.length === target.length) {
              const ok = chosen.every((c, i) => c.text === target[i]);
              if (ok) {
                if (window.JuniorAudio) window.JuniorAudio.sfx.stampVerified();
                VoicePlayer.play(v.clip);
                draw();
                $('g5Out').innerHTML = `
                  <div class="ix-result-banner" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                    <span>🎉 ${bi('金句拼写完美！正在为你朗读这段神的话语…', 'Perfect! Playing Scripture narration...')}</span>
                    <button class="btn-gold-primary" id="btnNextG5" type="button">${rIdx + 1 < count ? bi('下一卷金句 →', 'Next Verse →') : bi('领取抄写员勋章 🏆', 'Claim Badge 🏆')}</button>
                  </div>`;
                $('btnNextG5').addEventListener('click', () => {
                  VoicePlayer.stop();
                  rIdx++;
                  if (rIdx < count) loadRound();
                  else renderVictory(mount, 'g5', '古卷金句解密大师！', 'Scroll Decoder Master!',
                    `你亲手复原了 ${count} 段核心救赎金句，愿神的话语铭刻在心！`,
                    `You restored ${count} core Scripture verses!`,
                    diff === 'hard' ? 115 : 85);
                });
              } else {
                if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
                draw();
                $('g5Out').innerHTML = `<div style="color:#fca5a5;font-weight:800;">❌ ${bi('语序还有一点小偏差哦，点击词块可调整位置！', 'Order is slightly off—tap blocks to rearrange!')}</div>`;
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

  /* ==================== GAME 6: 圣地地理大寻迹 ==================== */
  const G6_PLACES = [
    { id: 'naz', x: 49.5, y: 25.5, zh: '拿撒勒', en: 'Nazareth', clueZh: '天使加百列在这里向马利亚报喜，也是约瑟一家原本居住的北方小城！', clueEn: 'Angel Gabriel visited Mary here; Joseph and Mary lived in this northern town!' },
    { id: 'gal', x: 71.0, y: 23.0, zh: '加利利海', en: 'Sea of Galilee', clueZh: '耶稣在北方事奉时经常渡海、平静风浪、呼召渔夫门徒的淡水湖！', clueEn: 'The northern lake where Jesus calmed the storm and called His fishermen disciples!' },
    { id: 'gol', x: 45.6, y: 56.5, zh: '各各他与空坟墓', en: 'Golgotha & Tomb', clueZh: '耶路撒冷城外的山丘，主耶稣在这里被钉十字架，第三天从附近园墓复活！', clueEn: 'Just outside Jerusalem where Jesus was crucified and rose from the nearby tomb!' },
    { id: 'jer', x: 53.3, y: 62.5, zh: '耶路撒冷圣殿', en: 'Jerusalem Temple', clueZh: '以色列首都！耶稣在十架宣告「成了」时，这里圣殿的幔子从上到下裂开！', clueEn: 'Capital city where the Temple curtain tore in two from top to bottom!' },
    { id: 'get', x: 60.6, y: 63.3, zh: '客西马尼园', en: 'Gethsemane', clueZh: '耶路撒冷东面橄榄山上的古老橄榄园，耶稣在这里祷告顺服天父旨意！', clueEn: 'Ancient olive grove east of Jerusalem where Jesus prayed in obedience!' },
    { id: 'bet', x: 49.8, y: 80.0, zh: '伯利恒', en: 'Bethlehem', clueZh: '弥迦书 5:2 提前 700 年精准预言的南方犹大小城——救主耶稣诞生地！', clueEn: 'Small Judean town south of Jerusalem foretold by Micah 5:2 as Jesus’ birthplace!' }
  ];

  function startG6(mount, diff) {
    const queue = shuffle(G6_PLACES);
    let qIdx = 0;
    let found = new Set();

    function draw() {
      const target = queue[qIdx];
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🗺️ ${bi(`已探索坐标：${found.size} / ${G6_PLACES.length}`, `Discovered: ${found.size} / ${G6_PLACES.length}`)}</span>
          <span class="hud-stat">${diff === 'easy' ? '🟢 显示地名' : diff === 'normal' ? '🟡 首字提示' : '🔴 盲图探险'}</span>
        </div>
        <div class="parchment-card" style="margin-top:0;margin-bottom:14px;">
          <div class="mission-box-header">🧭 ${bi('请根据线索在地图上点击正确地标：', 'Tap the matching landmark on the map:')}</div>
          <div style="font-weight:800;font-size:0.98rem;">${bi(target.clueZh, target.clueEn)}</div>
        </div>
        <div class="map-quest-wrap">
          <img src="images/map_holy_land.svg" alt="圣地古羊皮纸地图" class="map-quest-img" />
          ${G6_PLACES.map((p, i) => {
            const isFound = found.has(p.id);
            const label = isFound || diff === 'easy'
              ? bi(p.zh, p.en)
              : diff === 'normal'
              ? `${p.zh[0]}…`
              : `? ${i + 1}`;
            return `<button class="map-pin-btn ${isFound ? 'found' : ''}" style="left:${p.x}%;top:${p.y}%;" data-pid="${p.id}" type="button">📍 ${label}</button>`;
          }).join('')}
        </div>`;

      mount.querySelectorAll('.map-pin-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.pid;
          if (pid === target.id) {
            found.add(pid);
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(found.size);
            showToast(`🎯 精准定位：${target.zh}！`, `🎯 Pinpointed: ${target.en}!`);
            qIdx++;
            if (qIdx >= queue.length) {
              renderVictory(mount, 'g6', '圣地地理大探险完成！', 'Holy Land Map Mastered!',
                '你已熟知从北方拿撒勒、耶路撒冷、客西马尼园到伯利恒的救赎足迹！',
                'You navigated every key location from Nazareth and Jerusalem to Bethlehem!',
                diff === 'hard' ? 125 : 90);
            } else {
              draw();
            }
          } else {
            btn.classList.add('wrong');
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
            showToast('这个坐标不是线索描述的地方，再看看地图方位哦！', 'Not that spot—check the geographical clue again!');
            setTimeout(() => btn.classList.remove('wrong'), 420);
          }
        });
      });
    }
    draw();
  }

  /* ==================== GAME 7: 圣经真假大辨别 ==================== */
  const G7_ITEMS = [
    { ans: false, zh: '圣经明确记载了「有三位东方博士」骑着骆驼来看小耶稣。', en: 'The Bible explicitly says there were exactly “three Wise Men.”', expZh: '❌ 常见误区！马太福音 2:11 只记载了「三样礼物」（黄金、乳香、没药），并没有说博士只有三个人！', expEn: '❌ Myth! Matthew 2:11 lists 3 gifts, not how many wise men came!' },
    { ans: true,  zh: '先知弥迦在耶稣降生前约 700 年，就已经准确预言祂要生在伯利恒。', en: 'Prophet Micah predicted Bethlehem as Jesus’ birthplace ~700 years beforehand.', expZh: '✅ 真实！弥迦书 5:2 提前七百年精准点名伯利恒。', expEn: '✅ True! Micah 5:2 named Bethlehem 700 years in advance.' },
    { ans: false, zh: '耶稣是出生在耶路撒冷最豪华的王宫里的。', en: 'Jesus was born in a grand royal palace in Jerusalem.', expZh: '❌ 假！万王之王谦卑降生在伯利恒，被放在马槽里（路加福音 2:7）。', expEn: '❌ Fiction! He was born humbly in Bethlehem and laid in a manger.' },
    { ans: true,  zh: '「以马内利」的意思就是「神与我们同在」。', en: 'The name “Immanuel” means “God with us.”', expZh: '✅ 真实！出自以赛亚书 7:14 与马太福音 1:23。', expEn: '✅ True! Isaiah 7:14 & Matthew 1:23.' },
    { ans: true,  zh: '博士送给小耶稣的「没药」是古代安葬用的香料，预告了祂的受苦代赎。', en: 'The Magi’s gift of Myrrh was a burial spice pointing to Jesus’ sacrifice.', expZh: '✅ 真实！没药在圣诞节就悄悄埋下了第三天十字架救赎的伏笔。', expEn: '✅ True! Myrrh foreshadowed Jesus’ sacrifice on the Cross.' },
    { ans: false, zh: '犹大是为了 100 块金币出卖主耶稣的。', en: 'Judas betrayed Jesus for 100 gold coins.', expZh: '❌ 假！是 30 块银子，正好应验旧约撒迦利亚书 11:12！', expEn: '❌ Fiction! It was 30 pieces of silver, fulfilling Zechariah 11:12.' },
    { ans: true,  zh: '耶稣在十字架上说「成了！」那一刻，圣殿的幔子从上到下裂为两半。', en: 'When Jesus cried “It is finished!”, the Temple veil tore from top to bottom.', expZh: '✅ 真实！马太福音 27:51 记载是神亲自「从上到下」裂开幔子！', expEn: '✅ True! God tore it from TOP to bottom (Matthew 27:51).' },
    { ans: false, zh: '旧约圣经里只有不到 5 处关于弥赛亚救主的预言。', en: 'There are fewer than 5 prophecies about the Messiah in the Old Testament.', expZh: '❌ 假！整本旧约圣经共有超过 300 处关于弥赛亚的预言！', expEn: '❌ Fiction! There are over 300 Messianic prophecies in the Old Testament!' },
    { ans: true,  zh: '耶稣在受难后第三天清晨荣耀复活，空坟墓见证祂胜过了死亡。', en: 'Jesus rose alive on the third morning, defeating death forever.', expZh: '✅ 真实！马太福音 28:6：「祂不在这里，照祂所说的，已经复活了！」', expEn: '✅ True! Matthew 28:6: “He has risen, just as He said!”' },
    { ans: false, zh: '天使最先把耶稣降生的喜讯告诉了希律王和文士。', en: 'Angels first announced Jesus’ birth to King Herod.', expZh: '❌ 假！天使先向伯利恒野地卑微的牧羊人报喜（路加福音 2:8–14）。', expEn: '❌ Fiction! The angels appeared first to humble shepherds in the fields.' }
  ];

  function startG7(mount, diff) {
    const count = diff === 'easy' ? 5 : diff === 'normal' ? 8 : 10;
    const deck = shuffle(G7_ITEMS).slice(0, count);
    let idx = 0, correctCount = 0, lives = diff === 'hard' ? 2 : diff === 'normal' ? 3 : 99;

    function drawCard() {
      const item = deck[idx];
      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">⚖️ ${bi(`第 ${idx + 1} / ${count} 题`, `Card ${idx + 1} / ${count}`)}</span>
          <span class="hud-stat">✅ ${bi('答对', 'Correct')}: ${correctCount}</span>
          ${diff !== 'easy' ? `<span class="hud-stat">❤️ ${bi('机会', 'Lives')}: ${'❤️'.repeat(lives)}</span>` : ''}
        </div>
        <div class="tf-card">
          <div style="font-size:0.82rem;font-weight:800;color:#92400e;">${bi('请判断这句话是「圣经真理」还是「常见误区」：', 'Is this Bible Fact or Common Fiction?')}</div>
          <div class="tf-statement">“${bi(item.zh, item.en)}”</div>
          <div class="tf-btn-row" id="tfBtns">
            <button class="tf-btn true-btn" data-val="true" type="button">✅ ${bi('真 · Fact', 'TRUE · Fact')}</button>
            <button class="tf-btn false-btn" data-val="false" type="button">❌ ${bi('假 · Myth', 'FALSE · Myth')}</button>
          </div>
          <div id="tfExp" style="margin-top:14px;"></div>
        </div>`;

      mount.querySelectorAll('.tf-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.val === 'true';
          const ok = picked === item.ans;
          mount.querySelectorAll('.tf-btn').forEach(b => b.disabled = true);
          if (ok) {
            correctCount++;
            if (window.JuniorAudio) window.JuniorAudio.sfx.correct(correctCount);
          } else {
            lives--;
            if (window.JuniorAudio) window.JuniorAudio.sfx.wrong();
          }

          const gameOver = lives <= 0;
          $('tfExp').innerHTML = `
            <div class="ix-result-banner" style="text-align:left;background:${ok ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.15)'};border-color:${ok ? '#059669' : '#dc2626'};color:#1e293b;">
              ${bi(item.expZh, item.expEn)}
            </div>
            <div style="margin-top:12px;">
              <button class="btn-gold-primary" id="btnNextG7" type="button">
                ${gameOver ? bi('重新挑战 🔄', 'Retry 🔄') : idx + 1 < count ? bi('下一张卡片 →', 'Next Card →') : bi('完成辨别 🏆', 'Finish 🏆')}
              </button>
            </div>`;
          $('btnNextG7').addEventListener('click', () => {
            if (gameOver) return launchGame('g7');
            idx++;
            if (idx < count) drawCard();
            else renderVictory(mount, 'g7', '真理辨明者通关！', 'Truth Discerner Cleared!',
              `你成功辨别了 ${count} 题（答对 ${correctCount} 题），火眼金睛识破误区！`,
              `You judged ${correctCount} / ${count} Bible facts accurately!`,
              diff === 'hard' ? 115 : 85);
          });
        });
      });
    }
    drawCard();
  }

  /* ==================== GAME 8: 敬拜旋律挑战琴 (15-KEY DUAL OCTAVE) ==================== */
  function startG8(mount, diff) {
    const keys = window.JuniorAudio.PIANO_KEYS;
    const songs = window.JuniorAudio.WORSHIP_SONGS;
    let activeSong = songs[0];
    let freePlay = false;
    let step = 0;

    function getSeq() {
      return activeSong[diff] || activeSong.normal;
    }

    function draw() {
      const seq = getSeq();
      const targetKeyIdx = !freePlay && step < seq.length ? seq[step] : -1;

      mount.innerHTML = `
        <div class="game-hud-strip">
          <span class="hud-stat">🎹 ${freePlay ? bi('自由弹奏模式（双八度 C4–C6）', 'Free Play Mode (C4–C6)') : `${bi(activeSong.zh, activeSong.en)} · ${step} / ${seq.length}`}</span>
          <span class="hud-stat">${!freePlay ? bi('点击金色发光琴键跟弹！', 'Tap the glowing gold key!') : bi('也可按电脑键盘 A–L 弹奏', 'Tap or use keys A–L')}</span>
        </div>
        <div class="piano-songs-row">
          <button class="piano-song-btn ${freePlay ? 'active' : ''}" data-song="free" type="button">✨ ${bi('自由演奏', 'Free Play')}</button>
          ${songs.map(s => `<button class="piano-song-btn ${!freePlay && activeSong.id === s.id ? 'active' : ''}" data-song="${s.id}" type="button">🎵 ${bi(s.zh, s.en)}</button>`).join('')}
        </div>
        <div class="piano-scroll-wrap">
          <div class="piano-keyboard">
            ${keys.map((k, idx) => `
              <button class="piano-key ${idx === targetKeyIdx ? 'target-glow' : ''}" data-kidx="${idx}" type="button">
                <span class="key-solfege">${k.solfege}</span>
                <span class="key-note">${k.label}</span>
              </button>`).join('')}
          </div>
        </div>
        <div style="margin-top:12px;font-size:0.86rem;color:#cbd5e1;text-align:center;">
          📖 ${freePlay ? bi('「你们要向耶和华唱新歌！」——诗篇 96:1', '“Sing to the Lord a new song!” — Psalm 96:1') : `${bi(activeSong.ref, activeSong.refEn)}`}
        </div>`;

      mount.querySelectorAll('.piano-song-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.song;
          step = 0;
          if (sid === 'free') {
            freePlay = true;
          } else {
            freePlay = false;
            activeSong = songs.find(s => s.id === sid) || songs[0];
          }
          if (window.JuniorAudio) window.JuniorAudio.sfx.click();
          draw();
        });
      });

      mount.querySelectorAll('.piano-key').forEach(btn => {
        const hit = () => {
          const kIdx = Number(btn.dataset.kidx);
          window.JuniorAudio.sfx.pianoKey(kIdx);
          btn.classList.add('pressed');
          setTimeout(() => btn.classList.remove('pressed'), 160);
          if (!freePlay) {
            if (kIdx === seq[step]) {
              step++;
              if (step >= seq.length) {
                renderVictory(mount, 'g8', `精彩演奏 ${activeSong.zh}！`, `Played ${activeSong.en}!`,
                  '美妙的敬拜旋律献给我们的救主耶稣！你可以切换难度或弹奏其他经典诗歌！',
                  'What a joyful melody of worship! Try another hymn or higher difficulty!',
                  diff === 'hard' ? 110 : 80);
              } else {
                draw();
              }
            }
          }
        };
        btn.addEventListener('pointerdown', hit);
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

  function bindGlobalEvents() {
    $('btnBrandHome').addEventListener('click', () => switchView('home'));
    $('btnStartAdventure').addEventListener('click', () => switchView('day1'));
    $('btnJumpGames').addEventListener('click', () => switchView('games'));
    $('btnWelcomeVoice').addEventListener('click', () => VoicePlayer.play('welcome'));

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

    // Language toggle
    document.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.JuniorAudio) window.JuniorAudio.sfx.click();
        applyLanguage(btn.dataset.lang);
      });
    });

    // Speed toggle
    const speeds = [0.85, 1.0, 1.15];
    $('btnSpeedToggle').addEventListener('click', () => {
      const next = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length];
      state.speed = next;
      saveState();
      $('hudSpeedLabel').textContent = `${next.toFixed(next === 1 ? 1 : 2)}×`;
      VoicePlayer.applySpeed(next);
      if (window.JuniorAudio) window.JuniorAudio.sfx.click();
    });

    // BGM & SFX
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

    // Team PK Drawer
    $('btnTogglePk').addEventListener('click', () => {
      const drawer = $('teamPkDrawer');
      const hidden = drawer.classList.toggle('hidden');
      $('btnTogglePk').classList.toggle('active', !hidden);
      if (!hidden) renderTeamPk();
    });
    $('btnPkClose').addEventListener('click', () => {
      $('teamPkDrawer').classList.add('hidden');
      $('btnTogglePk').classList.remove('active');
    });
    $('btnPkCount2').addEventListener('click', () => { state.pkTeamCount = 2; saveState(); renderTeamPk(); });
    $('btnPkCount4').addEventListener('click', () => { state.pkTeamCount = 4; saveState(); renderTeamPk(); });
    $('btnPkReset').addEventListener('click', () => {
      state.teams.forEach(t => { t.score = 0; });
      saveState();
      renderTeamPk();
      showToast('小组积分已清零！', 'Team scores reset!');
    });

    // Story Narration & Navigation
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

    // Games Difficulty & Stage controls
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

    // Badge Modal & Certificate
    $('btnOpenBadges').addEventListener('click', openBadgeModal);
    $('btnCloseBadgeModal').addEventListener('click', () => $('badgeModal').classList.add('hidden'));
    $('badgeModal').addEventListener('click', (e) => { if (e.target.id === 'badgeModal') $('badgeModal').classList.add('hidden'); });
    $('certNameInput').addEventListener('input', (e) => { state.explorerName = e.target.value; saveState(); });
    $('btnPrintCert').addEventListener('click', () => window.print());
    $('btnResetProgress').addEventListener('click', () => {
      if (!confirm('确定要清除你的个人勋章与经验值进度吗？/ Reset your personal badges and XP?')) return;
      state.xp = 0; state.completedScenes = []; state.clearedGames = []; state.badges = []; state.faithResponse = '';
      saveState();
      updateHudProgress();
      renderGamesHub();
      openBadgeModal();
      showToast('进度已重置！', 'Progress reset!');
    });

    // Physical keyboard support for Game 8 Worship Piano (A S D F G H J K L ; ')
    const PIANO_HOTKEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'q', 'w', 'e', 'r'];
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
