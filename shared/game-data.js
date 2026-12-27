/* =====================================================================
   Verb Quest - shared data + economy (used by the hub, the past-tense
   page and both vocabulary pages). Everything is stored in ONE
   localStorage key, so all pages share the same points, pets, shop,
   wish tickets, daily limit and Parent PIN.
   ===================================================================== */
(function () {
  'use strict';

/* ---------- Pet images: 3 series x 25 forms (WebP files under shared/pets/<id>/lvNN.webp) ---------- */
  const PET_BASE = (function () {
    try {
      const ss = document.getElementsByTagName('script');
      for (let i = 0; i < ss.length; i++) {
        const src = ss[i].src || '';
        if (/game-data\.js(\?|#|$)/.test(src)) return src.replace(/game-data\.js.*$/, '');
      }
    } catch (e) {}
    return '';
  })();
  const PET_MAX_LEVEL_IMG = 25;

/* ---------- Pets & Points Shop data ---------- */
  const CAT_ORDER = ['robot', 'dino', 'dragon'];
  const CATEGORIES = {
    robot:  { name:'Robot Series',       icon:'🤖', color:'#0369a1', tint:'#e0f2fe', tagline:'25 forms: from Baby Bot to galaxy guardian!' },
    dino:   { name:'Mecha Dino Series',  icon:'🦖', color:'#b45309', tint:'#fef3c7', tagline:'25 forms: from crawling hatchling to golden star rex!' },
    dragon: { name:'Elemental Dragon Series', icon:'🐉', color:'#6d28d9', tint:'#ede9fe', tagline:'25 forms: fire, lightning, ice, light and galaxy!' }
  };
  const RARITY = {
    1: { name:'Common', color:'#15803d', bg:'#dcfce7' },
    2: { name:'Rare', color:'#0369a1', bg:'#e0f2fe' },
    3: { name:'Epic', color:'#6d28d9', bg:'#ede9fe' },
    4: { name:'Legendary', color:'#b45309', bg:'#fef3c7' }
  };
  const PETS = [
    { id:'robot',  cat:'robot',  name:'Nova',  emoji:'🤖', rarity:1, price:0,   desc:'A little robot with a big heart. It starts as a Baby Bot and evolves through 25 amazing forms — all the way to the galaxy guardian Genesis!' },
    { id:'dino',   cat:'dino',   name:'Rex',   emoji:'🦖', rarity:2, price:300, desc:'A mecha dinosaur that grows from a crawling Baby Rex into the golden Genesis Rex — with jet wings, flame armor and starlight along the way! 25 forms to discover.' },
    { id:'dragon', cat:'dragon', name:'Aura',  emoji:'🐉', rarity:3, price:600, desc:'An elemental dragon that hatches from a glowing egg and grows through fire, lightning, ice and starlight to become the Genesis Dragon! 25 forms to discover.' }
  ];
  /* 25 stage names + descriptions per series (level 1..25) */
  const PET_STAGES = {
    robot: [
      ["Baby Bot", "A tiny helper bot, just 30 cm tall. Your very first buddy!"],
      ["First Armor", "Its first armor plates click into place."],
      ["Reinforced", "Stronger legs and a sturdy frame."],
      ["Half Armor", "Half of its body is covered in armor now."],
      ["Full Frame", "Complete armor — ready to roll!"],
      ["First Hover", "Its feet leave the ground for the first time!"],
      ["Thruster Pack", "Boosters on its back make it faster."],
      ["Armed Mode", "Battle armor comes online."],
      ["Sky Model", "Built for the sky, with a glowing core."],
      ["Full Flight", "Wings of light open for full flight!"],
      ["Energy Awakening", "Energy starts to flow through its body."],
      ["Light Wings", "Radiant wings of light unfold."],
      ["Energy Body", "Its body glows with pure energy."],
      ["Near-Divine Form", "Almost like a guardian from legend."],
      ["Divine Form", "A completed form of light and power."],
      ["Titan Awakened", "A giant guardian wakes up!"],
      ["Platinum Armor", "Shining platinum armor covers its body."],
      ["Sky Overlord", "Ruler of the clouds and the sky."],
      ["Starlight", "Starlight shines from its wings."],
      ["Half-Star Body", "Half robot, half star."],
      ["Domain Unfolded", "A glowing magic circle spreads around it."],
      ["Celestial Vault", "It rules the whole sky."],
      ["Galaxy Core", "A galaxy spins around its heart."],
      ["Star God", "The god of the stars!"],
      ["Genesis", "The creator form — the strongest of all!"]
    ],
    dino: [
      ["Baby Rex", "A tiny crawling mecha dino with a big head and bright green eyes."],
      ["First Stand", "It stands up on two legs for the first time!"],
      ["Starter Armor", "Light armor plates click onto its body and tail."],
      ["Crest Blade", "A sharp crest blade grows on its head."],
      ["Full Armor", "Complete steel armor with a glowing green core."],
      ["Wing Jets", "Small jet wings pop out of its back."],
      ["Tail Blades", "Blades on its tail and bigger wings."],
      ["Cyber Claws", "Glowing blue claws and a bright tail."],
      ["Drill Horn", "A drill horn and heavy shoulder armor."],
      ["Jet Flight", "Jet wings with roaring flames — full flight!"],
      ["Flame Core", "Its chest core burns with orange fire."],
      ["Back Cannon", "A back cannon and flame jets."],
      ["Flame Spikes", "Blades and spikes glowing with heat."],
      ["Fire Aura", "Orange flames burn around its whole body."],
      ["Blaze King", "A walking furnace of fire and steel!"],
      ["Twin Heads", "Twin heads and a stronger frame."],
      ["Fire Crest", "A blazing crest and an orange core."],
      ["Dragon Wings", "Huge dragon wings and flame breath."],
      ["Star Wings", "Purple-blue starlight wings unfold."],
      ["Galaxy Armor", "Galaxy armor with glowing claws."],
      ["Starlight Field", "A glowing star circle spreads under its feet."],
      ["Sky Titan", "It spreads its wings in the clouds above the world."],
      ["Golden Core", "A golden core and a ring of fire."],
      ["Star Dragon", "A cosmic dragon wrapped in starlight."],
      ["Genesis Rex", "The golden creator form — the strongest dino of all!"]
    ],
    dragon: [
      ["Egg Hatch", "It just pecked out of a glowing egg!"],
      ["Little Hatchling", "A tiny white hatchling with big dark eyes."],
      ["First Roar", "It sits up and gives a little roar."],
      ["Bright Eyes", "Golden eyes and soft white scales."],
      ["First Wings", "Tiny wings start to grow."],
      ["Wing Stretch", "Its small wings stretch wide."],
      ["Angel Wings", "Long glowing white wings open up."],
      ["Light Breath", "A puff of white light comes from its nose."],
      ["Fire Spark", "Orange flames spark at its wings and tail!"],
      ["Little Fire Dragon", "A cute fire dragon with burning wings."],
      ["Purple Lightning", "Purple lightning runs along its wings."],
      ["Thunder Dragon", "It flies wrapped in purple lightning."],
      ["Ice Breath", "Blue ice mist freezes the air."],
      ["Ice Wings", "Crystal ice wings and frozen scales."],
      ["Fire & Ice", "One side fire, one side ice!"],
      ["Ice Armor", "Glowing ice armor with a bright blue core."],
      ["Light Crown", "A crown of white light grows on its head."],
      ["Element Ring", "A ring of fire and ice circles round it."],
      ["Star Wings", "Purple-blue star wings unfold."],
      ["Galaxy Shine", "Its wings shine with galaxy light."],
      ["Starlight Circle", "A glowing star circle spins around it."],
      ["Sky Dragon", "It flies over the clouds with a halo of light."],
      ["Golden Flame", "Golden and orange flames swirl around it."],
      ["Cosmic Dragon", "A dragon of starlight and planets."],
      ["Genesis Dragon", "The golden creator form — the strongest dragon of all!"]
    ]
  };
  const STARTER_PET_ID = 'robot';
  const FOODS = [
    { id:'cookie', name:'Energy Cookie', icon:'🍪', exp:20,  price:15, tint:'#fef3c7', desc:'A crunchy little cookie. It gives your pet a quick boost!' },
    { id:'meal',   name:'Power Meal',    icon:'🍱', exp:60,  price:40, tint:'#dcfce7', desc:'A big, tasty meal. Lots of XP in every bite!' },
    { id:'fruit',  name:'Mystic Fruit',  icon:'🍎', exp:150, price:90, tint:'#fee2e2', desc:'A fruit from old legends. One bite gives loads of XP!' }
  ];
  const REWARDS = [
    /* Toy wishes */
    { id:'r_stationery', group:'toy', icon:'✏️', name:'Stationery Gift Pack', cost:300, desc:'Stickers, pencils, an eraser… pick a set you like!' },
    { id:'r_book',       group:'toy', icon:'📚', name:'A Book of Your Choice', cost:500, desc:'Go to the bookshop with your parents and pick a book you really want.' },
    { id:'r_toy',        group:'toy', icon:'🧸', name:'Dream Toy', cost:600, desc:'Pick one small toy you like (up to 30 yuan).' },
    { id:'r_lego',       group:'toy', icon:'🧩', name:'Building Blocks Set', cost:1200, desc:'Build your own cool model with your own hands!' },
    { id:'r_scooter',    group:'toy', icon:'🛴', name:'Scooter / Sports Gear', cost:1800, desc:'Get outside and have fun! Choose one with your parents.' },
    /* Dream trips */
    { id:'v_picnic',  group:'travel', icon:'🧺', name:'Weekend Park Picnic', cost:800,  desc:'Bring some yummy food and have a picnic in the park!' },
    { id:'v_funpark', group:'travel', icon:'🎡', name:'Half-Day at the Fun Park', cost:1600, desc:'Ferris wheel, merry-go-round — ride them all!' },
    { id:'v_camp',    group:'travel', icon:'🏕️', name:'Weekend Camping / BBQ', cost:2400, desc:'Put up a tent and watch the stars on a weekend camp!' },
    { id:'v_beach',   group:'travel', icon:'🏖️', name:'Beach or Day Trip', cost:3200, desc:'A fun day out with the whole family!' },
    { id:'v_park',    group:'travel', icon:'🎢', name:'Theme Park Day', cost:4500, desc:'Roller coasters and parades — a whole day of fun!' },
    { id:'v_trip',    group:'travel', icon:'✈️', name:'Family Trip (2–3 days)', cost:8000, desc:'The big dream! Go on a real trip with your parents.' }
  ];

  const Q_POINTS = { choice: 2, typing: 3, sentence: 3, vocabMeaning: 2, vocabWord: 2, vocabSpell: 3, vocabWrite: 2, vocabPick: 2, vocabSort: 2 };

  const PET_MAP = {}, FOOD_MAP = {}, REWARD_MAP = {};
  PETS.forEach(p => { PET_MAP[p.id] = p; });
  /* image URL for a pet form: shared/pets/<id>/lvNN.webp (level 1..25) */
  function petImg(petId, level) {
    const id = PET_MAP[petId] ? petId : STARTER_PET_ID;
    let lv = Math.floor(Number(level) || 1);
    lv = Math.max(1, Math.min(PET_MAX_LEVEL_IMG, lv));
    return PET_BASE + 'pets/' + id + '/lv' + (lv < 10 ? '0' : '') + lv + '.webp';
  }
  function petStage(petId, level) {
    const arr = PET_STAGES[petId] || PET_STAGES[STARTER_PET_ID];
    let lv = Math.floor(Number(level) || 1);
    lv = Math.max(1, Math.min(25, lv));
    return { name: arr[lv - 1][0], desc: arr[lv - 1][1], level: lv };
  }
  FOODS.forEach(f => { FOOD_MAP[f.id] = f; });
  REWARDS.forEach(r => { REWARD_MAP[r.id] = r; });

  const SAVE_KEY = 'pu4-past-tense-v1';
  const MAX_PET_LEVEL = 25;
  /* Anti-farming rules shared by every module:
     - a round only earns points when accuracy is at least 60%
     - higher accuracy multiplies the answer points (100% / 85% / 70% / 50%)
     - in every module each ROUND TYPE pays points for only its FIRST 3 finished rounds
       of each calendar day (past: Choose / Write / Fill In / Mistake Review; sm & fl:
       Find the Meaning / Find the Word / Spell It / Write It / Pick One / Sort It /
       Mistake Review). A 4th+ round of the same type that day still gives stars and
       Mistake Book progress, but 0 points. Every finished round uses one of that type's
       3 chances, even a round under 60% accuracy (so rushing burns a chance). Other
       types in the same module are NOT affected. */
  const DAILY_ROUNDS = 3;
  const MODULE_KEYS = ['past', 'sm', 'fl'];
  const MODULE_NAMES = { past: 'Past Tense', sm: 'Starters & Movers', fl: 'Flyers' };
  const ROUND_TYPES = {
    past: ['choice', 'typing', 'sentence', 'review'],
    sm: ['meaning', 'word', 'spell', 'write', 'pick', 'sort', 'review'],
    fl: ['meaning', 'word', 'spell', 'write', 'pick', 'sort', 'review']
  };
  const ROUND_TYPE_NAMES = {
    choice: 'Choose', typing: 'Write', sentence: 'Fill In', review: 'Mistake Review',
    meaning: 'Find the Meaning', word: 'Find the Word', spell: 'Spell It', write: 'Write It', pick: 'Pick One', sort: 'Sort It'
  };
  function zeroRounds() {
    const r = {};
    MODULE_KEYS.forEach(m => { r[m] = {}; ROUND_TYPES[m].forEach(t => { r[m][t] = 0; }); });
    return r;
  }
  function moduleTotalLimit(mod) { return (ROUND_TYPES[mod] ? ROUND_TYPES[mod].length : 0) * DAILY_ROUNDS; }
  function moduleRoundsUsed(daily, mod) {
    const src = daily && daily.rounds && daily.rounds[mod];
    if (!src || typeof src !== 'object' || !ROUND_TYPES[mod]) return 0;
    return ROUND_TYPES[mod].reduce((n, t) => n + (Math.floor(Number(src[t])) || 0), 0);
  }
  const ACC_TIERS = [
    { min: 0.9, mult: 1.0 },
    { min: 0.8, mult: 0.85 },
    { min: 0.7, mult: 0.7 },
    { min: 0.6, mult: 0.5 }
  ];
  /* Challenge Test (all-or-nothing, modelled on the paper 课前测):
     - 15 questions, 1 point each, score /15
     - only a PERFECT score wins a prize; one mistake = no prize
     - prize starts at 50 points and grows by 10 for each perfect challenge in a row (max 100)
     - challenge prizes are EXEMPT from the 3-rounds-a-day rule and never use them up */
  const CHALLENGE = { size: 15, basePrize: 50, step: 10, maxPrize: 100 };
  function challengeReward(perfectStreak) {
    const s = Math.max(1, Math.floor(Number(perfectStreak) || 1));
    const steps = Math.round((CHALLENGE.maxPrize - CHALLENGE.basePrize) / CHALLENGE.step);
    return CHALLENGE.basePrize + CHALLENGE.step * Math.min(s - 1, steps);
  }

  function expNeed(level) { return 30 + (level - 1) * 10; }   // Lv.1→2: 30 … Lv.24→25: 260
  function levelCost(level) { return expNeed(level); }
  function makeCouponCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return 'WISH-' + s;
  }
  function todayKey(d) {
    const x = d || new Date();
    const m = x.getMonth() + 1, day = x.getDate();
    return x.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function createDaily() { return { date: todayKey(), rounds: zeroRounds() }; }

  function defaultSaved() {
    return {
      soundOn: true, totalStars: 0, totalCorrect: 0, totalAnswered: 0, bestStreak: 0, rounds: 0, wrong: {},
      points: 0, pointsEarned: 0,
      pets: {}, activePet: null, food: { cookie: 0, meal: 0, fruit: 0 },
      coupons: [], parentPin: '1234', gifted: false,
      daily: createDaily(), vocabWrong: { sm: {}, fl: {} }, vocabLearned: { sm: {}, fl: {} },
      vocabDaily: { sm: { date: '', keys: [], done: [], skipped: [] }, fl: { date: '', keys: [], done: [], skipped: [] } },
      challenge: { perfectStreak: 0, bestPerfectStreak: 0, wins: 0, attempts: 0 }
    };
  }
  function cleanKeyList(x) {
    return Array.isArray(x) ? x.filter(k => typeof k === 'string').slice(0, 500) : [];
  }
  function loadSaved() {
    const def = defaultSaved();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      const obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return def;
      const wrong = {};
      if (obj.wrong && typeof obj.wrong === 'object') {
        Object.keys(obj.wrong).forEach(k => {
          const n = Number(obj.wrong[k]);
          if (n > 0) wrong[k] = Math.min(n, 99);
        });
      }
      // pets: 3 series, 25 levels each. Legacy saves (old pets m1..m4, u1..u4, t1..t4, b1..b4) become the Robot Series pet "robot".
      const pets = {};
      const LEGACY_PET_RE = /^(m|u|t|b)\d$/;
      let legacyBest = null;
      const normPet = function (rawP) {
        let level = Math.floor(Number(rawP.level) || 1);
        level = Math.max(1, Math.min(MAX_PET_LEVEL, level));
        let exp = Math.max(0, Math.floor(Number(rawP.exp) || 0));
        if (level >= MAX_PET_LEVEL) { level = MAX_PET_LEVEL; exp = 0; }
        else exp = Math.min(exp, expNeed(level) - 1);
        return { level: level, exp: exp, ownedAt: Number(rawP.ownedAt) || 0 };
      };
      if (obj.pets && typeof obj.pets === 'object') {
        Object.keys(obj.pets).forEach(id => {
          const rawP = obj.pets[id];
          if (!rawP || typeof rawP !== 'object') return;
          if (PET_MAP[id]) { pets[id] = normPet(rawP); return; }
          if (LEGACY_PET_RE.test(id)) {
            const lv = Math.floor(Number(rawP.level) || 1);
            if (!legacyBest || lv > (Math.floor(Number(legacyBest.level)) || 0)) legacyBest = rawP;
          }
        });
      }
      if (!pets.robot && legacyBest) pets.robot = normPet(legacyBest);
      const activePet = (typeof obj.activePet === 'string' && pets[obj.activePet]) ? obj.activePet : (Object.keys(pets)[0] || null);
      // food bag
      const food = { cookie: 0, meal: 0, fruit: 0 };
      if (obj.food && typeof obj.food === 'object') {
        FOODS.forEach(f => { food[f.id] = Math.max(0, Math.min(999, Math.floor(Number(obj.food[f.id]) || 0))); });
      }
      // wish tickets
      const coupons = [];
      if (Array.isArray(obj.coupons)) {
        obj.coupons.forEach(c => {
          if (!c || typeof c !== 'object' || !REWARD_MAP[c.rewardId]) return;
          const r = REWARD_MAP[c.rewardId];
          coupons.push({
            id: String(c.id || ('c' + coupons.length + '_' + Math.floor(Math.random() * 1e6))),
            rewardId: r.id, name: r.name, icon: r.icon, cost: r.cost,
            code: String(c.code || makeCouponCode()),
            at: Number(c.at) || Date.now(),
            status: c.status === 'done' ? 'done' : 'pending',
            doneAt: Number(c.doneAt) || 0
          });
        });
      }
      // daily scoring rounds per type per module (older save formats start today at 0) + vocabulary books
      let daily = createDaily();
      if (obj.daily && typeof obj.daily === 'object' && typeof obj.daily.date === 'string' && obj.daily.date) {
        daily = { date: obj.daily.date, rounds: zeroRounds() };
        const r = obj.daily.rounds;
        if (r && typeof r === 'object') {
          MODULE_KEYS.forEach(m => {
            const src = r[m];
            if (src && typeof src === 'object') {
              ROUND_TYPES[m].forEach(t => { daily.rounds[m][t] = Math.max(0, Math.min(DAILY_ROUNDS, Math.floor(Number(src[t]) || 0))); });
            }
          });
        }
      }
      const vocabWrong = { sm: {}, fl: {} };
      if (obj.vocabWrong && typeof obj.vocabWrong === 'object') {
        ['sm', 'fl'].forEach(m => {
          const src = obj.vocabWrong[m];
          if (src && typeof src === 'object') {
            Object.keys(src).forEach(k => {
              const n = Number(src[k]);
              if (n > 0) vocabWrong[m][k] = Math.min(n, 99);
            });
          }
        });
      }
      const vocabLearned = { sm: {}, fl: {} };
      if (obj.vocabLearned && typeof obj.vocabLearned === 'object') {
        ['sm', 'fl'].forEach(m => {
          const src = obj.vocabLearned[m];
          if (src && typeof src === 'object') {
            Object.keys(src).forEach(k => { if (src[k]) vocabLearned[m][k] = 1; });
          }
        });
      }
      // Daily 20 queue + Challenge Test stats
      const vocabDaily = { sm: { date: '', keys: [], done: [], skipped: [] }, fl: { date: '', keys: [], done: [], skipped: [] } };
      if (obj.vocabDaily && typeof obj.vocabDaily === 'object') {
        ['sm', 'fl'].forEach(m => {
          const src = obj.vocabDaily[m];
          if (!src || typeof src !== 'object' || typeof src.date !== 'string') return;
          vocabDaily[m] = { date: src.date, keys: cleanKeyList(src.keys), done: cleanKeyList(src.done), skipped: cleanKeyList(src.skipped) };
        });
      }
      const challenge = { perfectStreak: 0, bestPerfectStreak: 0, wins: 0, attempts: 0 };
      if (obj.challenge && typeof obj.challenge === 'object') {
        ['perfectStreak', 'bestPerfectStreak', 'wins', 'attempts'].forEach(k => {
          challenge[k] = Math.max(0, Math.min(999999, Math.floor(Number(obj.challenge[k]) || 0)));
        });
      }
      return {
        soundOn: obj.soundOn !== false,
        totalStars: Math.max(0, Math.floor(Number(obj.totalStars) || 0)),
        totalCorrect: Math.max(0, Math.floor(Number(obj.totalCorrect) || 0)),
        totalAnswered: Math.max(0, Math.floor(Number(obj.totalAnswered) || 0)),
        bestStreak: Math.max(0, Math.floor(Number(obj.bestStreak) || 0)),
        rounds: Math.max(0, Math.floor(Number(obj.rounds) || 0)),
        wrong: wrong,
        points: Math.max(0, Math.floor(Number(obj.points) || 0)),
        pointsEarned: Math.max(0, Math.floor(Number(obj.pointsEarned) || 0)),
        pets: pets, activePet: activePet, food: food, coupons: coupons,
        parentPin: (typeof obj.parentPin === 'string' && /^\d{4}$/.test(obj.parentPin)) ? obj.parentPin : '1234',
        gifted: obj.gifted === true,
        daily: daily, vocabWrong: vocabWrong, vocabLearned: vocabLearned,
        vocabDaily: vocabDaily, challenge: challenge
      };
    } catch (e) { return def; }
  }
  function save(saved) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch (e) {}
  }

  function freshDaily(saved) {
    if (!saved.daily || typeof saved.daily !== 'object') saved.daily = createDaily();
    if (saved.daily.date !== todayKey()) saved.daily = createDaily();
    if (!saved.daily.rounds || typeof saved.daily.rounds !== 'object') saved.daily.rounds = zeroRounds();
    MODULE_KEYS.forEach(m => {
      if (!saved.daily.rounds[m] || typeof saved.daily.rounds[m] !== 'object') saved.daily.rounds[m] = {};
      ROUND_TYPES[m].forEach(t => { saved.daily.rounds[m][t] = Math.max(0, Math.min(DAILY_ROUNDS, Math.floor(Number(saved.daily.rounds[m][t]) || 0))); });
    });
    return saved.daily;
  }
  function normType(mod, type) {
    const list = ROUND_TYPES[mod] || ROUND_TYPES.past;
    return list.indexOf(type) !== -1 ? type : list[0];
  }
  /* roundsUsed(saved, mod, type): with a type -> how many rounds of that type were used today;
     without a type -> total used across all types of the module today. */
  function roundsUsed(saved, mod, type) {
    const d = freshDaily(saved);
    if (!ROUND_TYPES[mod]) return 0;
    if (type == null) return moduleRoundsUsed(d, mod);
    return d.rounds[mod][normType(mod, type)] || 0;
  }
  function roundsLeft(saved, mod, type) { return Math.max(0, DAILY_ROUNDS - roundsUsed(saved, mod, type)); }
  function accMultiplier(acc) {
    for (let i = 0; i < ACC_TIERS.length; i++) if (acc >= ACC_TIERS[i].min) return ACC_TIERS[i].mult;
    return 0;
  }
  function calcPoints(saved, opts) {
    const daily = freshDaily(saved);
    const mod = MODULE_KEYS.indexOf(opts.module) !== -1 ? opts.module : 'past';
    const rtype = normType(mod, opts.type);
    const correct = opts.correct || 0, total = opts.total || 0;
    const acc = total ? correct / total : 0;
    const mult = accMultiplier(acc);
    const base = Math.max(0, Math.floor(opts.base || 0));
    const baseAdj = Math.floor(base * mult + 1e-9);
    const eligible = mult > 0;   // below 60% accuracy: no points at all this round
    const starBonus = eligible ? (opts.stars || 0) * 3 : 0;
    const perfectBonus = (eligible && total > 0 && correct === total) ? 5 : 0;
    const streakBonus = eligible && (opts.maxStreak || 0) >= 5 ? 5 : 0;
    const raw = baseAdj + starBonus + perfectBonus + streakBonus;
    const used = daily.rounds[mod][rtype] || 0;
    const slot = used < DAILY_ROUNDS;   // one of the first 3 rounds of THIS TYPE in this module today
    const gain = slot ? raw : 0;
    const capped = raw - gain;
    return {
      base: base, acc: acc, mult: mult, baseAdj: baseAdj, eligible: eligible,
      starBonus: starBonus, perfectBonus: perfectBonus, streakBonus: streakBonus,
      raw: raw, gain: gain, capped: capped,
      module: mod, roundType: rtype, roundTypeName: ROUND_TYPE_NAMES[rtype] || rtype,
      roundsBefore: used, roundsAfter: Math.min(DAILY_ROUNDS, used + 1),
      roundsLimit: DAILY_ROUNDS, noRoundsLeft: !slot
    };
  }
  function applyPoints(saved, p) {
    const daily = freshDaily(saved);
    saved.points = Math.max(0, (saved.points || 0) + p.gain);
    saved.pointsEarned = (saved.pointsEarned || 0) + p.gain;
    const mod = MODULE_KEYS.indexOf(p.module) !== -1 ? p.module : 'past';
    const rtype = normType(mod, p.roundType);
    daily.rounds[mod][rtype] = Math.min(DAILY_ROUNDS, (daily.rounds[mod][rtype] || 0) + 1);
    p.balance = saved.points;
    p.roundsAfter = daily.rounds[mod][rtype];
    return p;
  }
  /* Call once per finished round: accuracy-weighted points (first 3 rounds per TYPE in each module a day only), stars and round count. */
  function settleRound(saved, opts) {
    const p = calcPoints(saved, opts);
    saved.totalStars += (opts.stars || 0);
    saved.rounds++;
    applyPoints(saved, p);
    return p;
  }
  /* Challenge Test: all-or-nothing prize; never uses or depends on the 3 daily scoring rounds. */
  function calcChallenge(saved, opts) {
    const correct = opts.correct || 0, total = opts.total || 0;
    const perfect = total > 0 && correct === total;
    const ch = (saved.challenge && typeof saved.challenge === 'object') ? saved.challenge : {};
    const prevStreak = Math.max(0, Math.floor(Number(ch.perfectStreak) || 0));
    const streak = perfect ? prevStreak + 1 : 0;
    const reward = perfect ? challengeReward(streak) : 0;
    freshDaily(saved);
    return {
      challenge: true, perfect: perfect, correct: correct, total: total, acc: total ? correct / total : 0,
      prevStreak: prevStreak, streak: streak, reward: reward, gain: reward,
      basePrize: CHALLENGE.basePrize, maxPrize: CHALLENGE.maxPrize,
      nextReward: challengeReward(perfect ? streak + 1 : 1),
      roundsLimit: DAILY_ROUNDS, balance: saved.points || 0
    };
  }
  function settleChallenge(saved, opts) {
    const p = calcChallenge(saved, opts);
    saved.totalStars += (opts.stars || 0);
    saved.rounds++;
    if (!saved.challenge || typeof saved.challenge !== 'object') saved.challenge = { perfectStreak: 0, bestPerfectStreak: 0, wins: 0, attempts: 0 };
    saved.challenge.attempts = (saved.challenge.attempts || 0) + 1;
    saved.challenge.perfectStreak = p.streak;
    if (p.perfect) {
      saved.challenge.wins = (saved.challenge.wins || 0) + 1;
      if (p.streak > (saved.challenge.bestPerfectStreak || 0)) saved.challenge.bestPerfectStreak = p.streak;
    }
    saved.points = Math.max(0, (saved.points || 0) + p.gain);
    saved.pointsEarned = (saved.pointsEarned || 0) + p.gain;
    // Deliberately does NOT touch saved.daily.rounds: challenge prizes are exempt from the daily rounds rule.
    p.balance = saved.points;
    return p;
  }

  window.VQ_DATA = {
    petImg, petStage, PET_STAGES, CAT_ORDER, CATEGORIES, RARITY, PETS, STARTER_PET_ID, FOODS, REWARDS, Q_POINTS,
    PET_MAP, FOOD_MAP, REWARD_MAP, MAX_PET_LEVEL, SAVE_KEY, DAILY_ROUNDS, MODULE_KEYS, MODULE_NAMES, ROUND_TYPES, ROUND_TYPE_NAMES, ACC_TIERS, CHALLENGE
  };
  window.VQ_ECON = {
    expNeed, levelCost, makeCouponCode, todayKey, createDaily, defaultSaved, loadSaved, save,
    freshDaily, zeroRounds, roundsUsed, roundsLeft, moduleTotalLimit, moduleRoundsUsed, accMultiplier, calcPoints, applyPoints, settleRound,
    challengeReward, calcChallenge, settleChallenge, DAILY_ROUNDS
  };
})();
