/* =====================================================================
   Verb Quest - vocabulary practice module (Starters & Movers / Flyers)
   English-only learning: word cards with IPA, simple English definition,
   example sentence and "I know this word" tracking; quizzes with English
   definitions and example sentences.
   Needs: window.VOCAB_META, window.VOCAB_DATA, ../shared/game-data.js,
   ../shared/game.js loaded before this file.
   ===================================================================== */
(function () {
  'use strict';

  const META = window.VOCAB_META || { key: 'sm', title: 'Vocabulary', logo: '📚' };
  const RAW = Array.isArray(window.VOCAB_DATA) ? window.VOCAB_DATA : [];
  const VQ = window.VQ, D = window.VQ_DATA, QP = D.Q_POINTS;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  const ROUND_SIZE = 10;
  const LEARN_PAGE = 24;
  const DAILY_SIZE = 20;
  const CH = VQ.CHALLENGE || D.CHALLENGE || { size: 15, basePrize: 50, step: 10, maxPrize: 100 };
  const PALETTE = ['#0d9488', '#2563eb', '#7c3aed', '#ea580c', '#db2777', '#059669', '#d97706', '#0891b2'];

  /* ---------------- word data ---------------- */
  const WORDS = RAW.map(e => ({
    w: e.w, k: e.k, def: e.def || '', ex: e.ex || '', ipa: e.ipa || '', pos: e.pos || '', cat: e.cat || '', note: e.note || '',
    cats: (e.cat || '').split(' / ').filter(Boolean),
    spellable: /^[A-Za-z][A-Za-z'\-]*$/.test(e.w)
  }));
  const BY_KEY = {};
  WORDS.forEach(x => { BY_KEY[x.k] = x; });
  const CATS = [], CAT_COUNT = {};
  WORDS.forEach(x => x.cats.forEach(c => { if (!CAT_COUNT[c]) { CAT_COUNT[c] = 0; CATS.push(c); } CAT_COUNT[c]++; }));
  const CAT_COLOR = {};
  CATS.forEach((c, i) => { CAT_COLOR[c] = PALETTE[i % PALETTE.length]; });
  function catMain(x) { return x.cats[0] || ''; }
  function catColor(x) { return CAT_COLOR[catMain(x)] || '#0d9488'; }

  /* word variants used to find the word inside an example sentence */
  function wordVariants(w) {
    const base = String(w || '').replace(/[.!?]+$/, '');
    const out = new Set([base]);
    base.split(/\s*\/\s*/).forEach(x => { if (x.trim()) out.add(x.trim()); });
    if (base.indexOf('(') !== -1) {
      out.add(base.replace(/[()]/g, ''));
      out.add(base.replace(/\s*\([^)]*\)\s*/g, ' ').trim());
      out.add(base.replace(/\(([^)]*)\)/g, function (m, inner) { return inner.replace(/^un/, ''); }).replace(/\s+/g, ' ').trim());
    }
    if (base.indexOf('...') !== -1) {
      base.split('...').forEach(x => { const t = x.trim(); if (t.length > 1) out.add(t); });
    }
    return Array.from(out).filter(x => x && (x.length > 1 || x === 'a')).sort((a, b) => b.length - a.length);
  }
  function findWordSpan(text, w) {
    if (!text) return null;
    const vs = wordVariants(w);
    for (let i = 0; i < vs.length; i++) {
      const re = new RegExp('(^|[^A-Za-z])(' + escapeRe(vs[i]) + ')(?=$|[^A-Za-z])', 'i');
      const m = re.exec(text);
      if (m) { const start = m.index + m[1].length; return { start: start, end: start + m[2].length, text: text.slice(start, start + m[2].length) }; }
    }
    return null;
  }
  function markExample(ex, w, markClass) {
    const span = findWordSpan(ex, w);
    if (!span) return esc(ex);
    return esc(ex.slice(0, span.start)) + '<mark class="' + (markClass || 'wc-hl') + '">' + esc(span.text) + '</mark>' + esc(ex.slice(span.end));
  }
  function blankExample(ex, w) {
    const span = findWordSpan(ex, w);
    if (!span) return '';
    return esc(ex.slice(0, span.start)) + '<span class="q-blank">______</span>' + esc(ex.slice(span.end));
  }

  const MODE_META = {
    meaning: { icon: '🔎', name: 'Find the Meaning' },
    word: { icon: '🧠', name: 'Find the Word' },
    spell: { icon: '✏️', name: 'Spell It' },
    write: { icon: '🖊️', name: 'Write It' },
    pick: { icon: '👀', name: 'Pick One' },
    sort: { icon: '🧩', name: 'Sort It' },
    review: { icon: '📕', name: 'Mistake Review' },
    challenge: { icon: '🏆', name: 'Challenge Test' }
  };
  const TAG_TEXT = { meaning: 'Find the Meaning', word: 'Find the Word', spell: 'Spell It', writebox: 'Write It', pick: 'Pick One' };
  /* Challenge Test parts (modelled on the paper 课前测: A / B / C / D, 15 points):
     A 3 items, B 4 items, C 4 items, D 4 items */
  const CH_PARTS = [
    { key: 'A', short: 'Write the missing word', count: 3 },
    { key: 'B', short: 'Write the missing word or phrase', count: 4 },
    { key: 'C', short: 'Fill in the blanks from the box', count: 4 },
    { key: 'D', short: 'Choose the correct answer', count: 4 }
  ];
  const CH_PART_BY = {};
  CH_PARTS.forEach(p => { CH_PART_BY[p.key] = p; });

  const state = { screen: 'home', cat: '__all__', query: '', hideKnown: false, learnLimit: LEARN_PAGE, quiz: null, lastResult: null, token: 0, autoTimer: null, dailyPos: -1, sortSel: null, sortMsg: '' };

  function moduleBook(name) {
    const s = VQ.saved;
    if (!s[name] || typeof s[name] !== 'object') s[name] = { sm: {}, fl: {} };
    if (!s[name][META.key] || typeof s[name][META.key] !== 'object') s[name][META.key] = {};
    return s[name][META.key];
  }
  function wrongBook() { return moduleBook('vocabWrong'); }
  function learnedBook() { return moduleBook('vocabLearned'); }
  function validWrongKeys() {
    const wb = wrongBook();
    return Object.keys(wb).filter(k => BY_KEY[k] && wb[k] > 0).sort((a, b) => wb[b] - wb[a]);
  }
  function learnedCount() { const lb = learnedBook(); return WORDS.filter(x => lb[x.k]).length; }
  function qPoints(type) {
    if (type === 'spell') return QP.vocabSpell;
    if (type === 'word') return QP.vocabWord;
    if (type === 'writebox') return QP.vocabWrite || 2;
    if (type === 'pick') return QP.vocabPick || 2;
    if (type === 'sort') return QP.vocabSort || 2;
    return QP.vocabMeaning;
  }
  function normAnswer(s) { return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[\s\-]/g, ''); }
  function normDef(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim(); }
  function defClash(a, b) {
    const x = normDef(a), y = normDef(b);
    if (!x || !y) return false;
    if (x === y) return true;
    if (x.length > 8 && y.length > 8 && (x.indexOf(y) !== -1 || y.indexOf(x) !== -1)) return true;
    return false;
  }
  function letterCount(word) { return (word.match(/[A-Za-z]/g) || []).length; }
  function spellMask(word) {
    const out = []; let seen = false;
    for (const ch of word) {
      if (/[A-Za-z]/.test(ch)) { out.push(seen ? '_' : ch); seen = true; }
      else out.push(ch);
    }
    return out.join(' ').replace(/ ([’'\-]) /g, '$1');
  }

  /* ---------------- options ---------------- */
  function buildOptions(type, entry) {
    const opts = [];
    if (type === 'meaning') {
      opts.push(entry.def);
      const pool = shuffle(WORDS.slice());
      for (let i = 0; i < pool.length && opts.length < 4; i++) {
        const x = pool[i]; if (x.k === entry.k) continue;
        if (opts.some(o => defClash(o, x.def))) continue;
        opts.push(x.def);
      }
    } else {
      opts.push(entry.w);
      const pool = shuffle(WORDS.slice());
      for (let i = 0; i < pool.length && opts.length < 4; i++) {
        const x = pool[i];
        if (opts.some(o => o.toLowerCase() === x.w.toLowerCase())) continue;
        if (defClash(entry.def, x.def)) continue;
        opts.push(x.w);
      }
    }
    return shuffle(opts);
  }
  function makeQuestion(type, entry, isReview) {
    const q = { type: type, entry: entry, review: !!isReview };
    if (type !== 'spell') q.options = buildOptions(type, entry);
    return q;
  }

  /* ---------------- round building ---------------- */
  /* Challenge Test paper (15 items, 1 point each):
     A. Write the missing word (3): definition clue + word box -> type the word
     B. Write the missing word or phrase (4): definition + blank example + word box -> type the word
     C. Fill in the blanks with the words from the box (4): one shared 4-word box, tap the right word
     D. Choose the correct answer (4): multiple choice (meaning / word) */
  function typeableWord(w) { return /^[A-Za-z][A-Za-z'\- ]*$/.test(w || '') && w === w.trim() && !/\s{2,}/.test(w); }
  function buildChallengeQuestions() {
    const typeable = WORDS.filter(x => typeableWord(x.w));
    const used = new Set();
    const take = (list, n) => {
      const out = [];
      for (let i = 0; i < list.length && out.length < n; i++) {
        if (used.has(list[i].k)) continue;
        used.add(list[i].k); out.push(list[i]);
      }
      return out;
    };
    const distractors = (answers, n) => {
      const out = [];
      const pool = shuffle(typeable.slice());
      for (let i = 0; i < pool.length && out.length < n; i++) {
        const x = pool[i];
        if (used.has(x.k)) continue;
        if (answers.some(a => defClash(a.def, x.def))) continue;
        if (out.some(o => defClash(o.def, x.def))) continue;
        used.add(x.k); out.push(x);
      }
      return out;
    };
    const qs = [];
    const addPart = (key, items) => {
      const part = CH_PART_BY[key];
      items.forEach((q, i) => { q.part = key; q.partShort = part.short; q.partIndex = i; q.partCount = items.length; qs.push(q); });
    };
    // A
    const A = take(shuffle(typeable.slice()), 3);
    const aBox = shuffle(A.map(x => x.w).concat(distractors(A, 3).map(x => x.w)));
    addPart('A', A.map(entry => ({ type: 'writeDef', entry: entry, box: aBox })));
    // B
    const B = take(shuffle(typeable.slice()), 4);
    const bBox = shuffle(B.map(x => x.w).concat(distractors(B, 4).map(x => x.w)));
    addPart('B', B.map(entry => ({ type: 'writeEx', entry: entry, box: bBox })));
    // C (the example sentence must contain the word so it can be blanked)
    const blankable = shuffle(WORDS.filter(x => findWordSpan(x.ex, x.w) && !used.has(x.k)));
    const C = take(blankable, 4);
    const cBox = shuffle(C.map(x => x.w));
    addPart('C', C.map(entry => ({ type: 'cloze', entry: entry, options: cBox.slice(), box: cBox })));
    // D: choose the correct answer - fused question types: Find the Meaning, Find the Word and Pick One (2 choices)
    const Dp = take(shuffle(WORDS.filter(x => pickable(x) && x.pos && PICK_SKIP_CATS.indexOf(catMain(x)) === -1 && findWordSpan(x.ex, x.w))), 4);
    const dTypes = shuffle(['meaning', 'word', 'pick', 'meaning']);
    addPart('D', Dp.map((entry, i) => {
      const type = dTypes[i];
      if (type === 'pick') return { type: 'pick', entry: entry, options: buildPickOptions(entry), review: false };
      return makeQuestion(type, entry, false);
    }));
    return qs;
  }
  /* Write It: definition + word box (answer + 5 distractors) -> type the word.
     Modelled on "Look and read. Choose the correct words and write them on the line." */
  function buildWriteBox(entry) {
    const out = [entry.w];
    const seen = new Set([entry.w.toLowerCase()]);
    const add = x => {
      if (!x || out.length >= 6) return;
      const lw = x.w.toLowerCase();
      if (seen.has(lw) || defClash(entry.def, x.def)) return;
      seen.add(lw); out.push(x.w);
    };
    const mc = catMain(entry);
    shuffle(WORDS.filter(x => x.k !== entry.k && x.cats.indexOf(mc) !== -1)).forEach(add);
    if (out.length < 6) shuffle(WORDS.slice()).forEach(add);
    return shuffle(out);
  }
  /* Pick One: example sentence with a blank + 2 words (correct + distractor).
     Modelled on "Read and circle the correct words." The distractor comes from a DIFFERENT
     topic with the same part of speech where possible, so the sentence clearly has one right
     answer (a same-topic word could also fit the sentence). */
  /* Function-word topics are left out of Pick One: e.g. "How / Where do you go to school?"
     can have two grammatically correct answers. */
  const PICK_SKIP_CATS = ['Question Words', 'Determiners', 'Prepositions', 'Preposition', 'Pronouns', 'Conjunctions', 'Modals', 'Useful Words & Expressions', 'Numbers'];
  function pickable(x) {
    const p = String(x.pos || '');
    if (!p) return true;
    return !/prep|pron|det|conj|modal|excl|num|phr/i.test(p);
  }
  function buildPickOptions(entry) {
    const mc = catMain(entry);
    const pool = shuffle(WORDS.filter(x => x.k !== entry.k && x.w.toLowerCase() !== entry.w.toLowerCase() && !defClash(entry.def, x.def) && PICK_SKIP_CATS.indexOf(catMain(x)) === -1 && pickable(x)));
    const otherCat = pool.filter(x => x.cats.indexOf(mc) === -1);
    const d = otherCat.find(x => x.pos === entry.pos && pickable(x))
      || otherCat.find(x => (x.w[0] || '').toLowerCase() === (entry.w[0] || '').toLowerCase())
      || otherCat.find(x => x.pos === entry.pos)
      || otherCat[0]
      || pool[0];
    return d ? shuffle([entry.w, d.w]) : [entry.w];
  }
  /* Sort It: 4 topics from the word list, 2 words from each topic (8 words).
     Modelled on "Sort the words." */
  function buildSortRound() {
    const byCat = {};
    WORDS.forEach(x => { const c = catMain(x); if (c) (byCat[c] = byCat[c] || []).push(x); });
    const cats = shuffle(Object.keys(byCat).filter(c => byCat[c].length >= 3)).slice(0, 4);
    if (cats.length < 2) return null;
    const words = [];
    cats.forEach(c => { shuffle(byCat[c].slice()).slice(0, 2).forEach(x => words.push(x)); });
    return { topics: shuffle(cats.slice()), words: shuffle(words) };
  }
  function startRound(kind) {
    clearTimeout(state.autoTimer);
    state.sortSel = null; state.sortMsg = '';
    if (kind === 'sort') {
      const sr = buildSortRound();
      if (!sr || !sr.words.length) { VQ.toast('Not enough topics to sort yet.'); return; }
      state.quiz = { kind: 'sort', questions: sr.words, words: sr.words, topics: sr.topics, placed: {}, wrongOnce: {}, sortStreak: 0, index: 0, correctCount: 0, streak: 0, maxStreak: 0, earnedPoints: 0, wrong: [], graduated: [], answered: false, token: ++state.token, boxUsed: {} };
      showScreen('quiz');
      renderSortBoard();
      return;
    }
    let qs = [];
    if (kind === 'review') {
      const keys = validWrongKeys().slice(0, ROUND_SIZE);
      const entries = shuffle(keys.map(k => BY_KEY[k]));
      qs = entries.map((entry, i) => {
        let type;
        if (i % 3 === 0) type = 'meaning';
        else if (i % 3 === 1) type = 'word';
        else type = entry.spellable ? 'spell' : (i % 2 ? 'word' : 'meaning');
        return makeQuestion(type, entry, true);
      });
      qs = shuffle(qs);
    } else if (kind === 'challenge') {
      qs = buildChallengeQuestions();
    } else if (kind === 'write') {
      const pool = shuffle(WORDS.slice()).slice(0, ROUND_SIZE);
      qs = pool.map(entry => ({ type: 'writebox', entry: entry, box: buildWriteBox(entry), review: false }));
    } else if (kind === 'pick') {
      const pool = shuffle(WORDS.filter(x => findWordSpan(x.ex, x.w) && PICK_SKIP_CATS.indexOf(catMain(x)) === -1 && pickable(x) && x.pos)).slice(0, ROUND_SIZE);
      qs = pool.map(entry => ({ type: 'pick', entry: entry, options: buildPickOptions(entry), review: false }));
    } else {
      const pool = shuffle(WORDS.filter(x => kind !== 'spell' || x.spellable)).slice(0, ROUND_SIZE);
      qs = pool.map(entry => makeQuestion(kind, entry, false));
    }
    if (!qs.length) { VQ.toast('Nothing to review — great job!'); return; }
    state.quiz = { kind: kind, questions: qs, index: 0, correctCount: 0, streak: 0, maxStreak: 0, earnedPoints: 0, wrong: [], graduated: [], answered: false, token: ++state.token, boxUsed: {} };
    showScreen('quiz');
    renderQuestion();
  }

  /* ---------------- screens ---------------- */
  function showScreen(name) {
    if (name !== 'quiz') clearTimeout(state.autoTimer);
    $$('#vqApp .screen').forEach(s => s.classList.toggle('active', s.id === 'vc-screen-' + name));
    state.screen = name;
    window.scrollTo(0, 0);
  }
  function canLeaveQuiz() {
    const qz = state.quiz;
    if (qz && state.screen === 'quiz') {
      const done = qz.index + (qz.answered ? 1 : 0);
      if (done > 0) {
        if (qz.kind === 'challenge') return window.confirm('Quit this challenge? You will not get the prize. Your answers so far will not be saved.');
        return window.confirm('Quit this round? Your score for this round will not be saved.');
      }
    }
    return true;
  }
  function goHome() {
    if (!canLeaveQuiz()) return;
    state.quiz = null;
    clearTimeout(state.autoTimer);
    showScreen('home');
    updateHome();
  }
  function updateHome() {
    const s = VQ.saved;
    const keys = validWrongKeys();
    const ws = $('#vcStatStars'); if (ws) ws.textContent = s.totalStars;
    const wc = $('#vcStatCorrect'); if (wc) wc.textContent = s.totalCorrect;
    const wn = $('#vcWrongCount'); if (wn) wn.textContent = keys.length;
    const wcard = $('#vcWrongCard'); if (wcard) wcard.classList.toggle('has-wrong', keys.length > 0);
    // Daily 20 tile: today's progress
    const dt = $('#vcDailyTag');
    if (dt) {
      const dq = dailyQueue();
      if (dq.keys.length) {
        const st = dailyStatus(dq);
        const decided = st.filter(x => x !== 'todo').length;
        dt.textContent = decided + ' / ' + dq.keys.length + ' today' + (decided >= dq.keys.length ? ' ✓' : '');
      } else {
        dt.textContent = 'All words learned 🎉';
      }
    }
    // Per-mission pitch: how many scoring rounds of each mission type were used today (3 a day each)
    const lim = D.DAILY_ROUNDS;
    $$('[data-today]').forEach(el => {
      const t = el.getAttribute('data-today');
      const used = VQ.ECON.roundsUsed(s, META.key, t);
      const done = used >= lim;
      el.textContent = done ? ('Today ' + lim + ' / ' + lim + ' · no more points today') : ('Today\'s scoring rounds: ' + used + ' / ' + lim);
      el.classList.toggle('done', done);
    });
    // Challenge tile: the prize the next perfect challenge will win
    const ct = $('#vcChallengeTag');
    if (ct) {
      const streak = (s.challenge && s.challenge.perfectStreak) || 0;
      const prize = VQ.challengeReward(streak + 1);
      ct.textContent = CH.size + ' questions · prize +' + prize + (streak > 0 ? ' · streak ×' + streak : '');
    }
    VQ.renderPetStrip($('#vcHomePetStrip'));
    VQ.updateChrome();
  }

  /* ========================================================================
     Daily 20 - learn 20 new words a day (finished words become "Learned")
     ======================================================================== */
  function dailyBook() {
    const s = VQ.saved;
    const today = VQ.ECON.todayKey();
    if (!s.vocabDaily || typeof s.vocabDaily !== 'object') s.vocabDaily = { sm: {}, fl: {} };
    let d = s.vocabDaily[META.key];
    if (!d || typeof d !== 'object' || d.date !== today) {
      d = { date: today, keys: [], done: [], skipped: [] };
      s.vocabDaily[META.key] = d;
    }
    ['keys', 'done', 'skipped'].forEach(f => { if (!Array.isArray(d[f])) d[f] = []; });
    return d;
  }
  function dailyQueue() {
    const d = dailyBook();
    const lb = learnedBook();
    d.keys = d.keys.filter(k => BY_KEY[k]);
    if (!d.keys.length) {
      // Today's 20 new words = words not yet marked as learned
      const unlearned = WORDS.filter(x => !lb[x.k]);
      d.keys = shuffle(unlearned.slice()).slice(0, DAILY_SIZE).map(x => x.k);
      d.done = [];
      d.skipped = [];
      VQ.save();
    }
    d.done = d.done.filter(k => d.keys.indexOf(k) !== -1);
    d.skipped = d.skipped.filter(k => d.keys.indexOf(k) !== -1 && d.done.indexOf(k) === -1);
    return d;
  }
  function dailyStatus(d) {
    const done = new Set(d.done), skip = new Set(d.skipped);
    return d.keys.map(k => done.has(k) ? 'done' : (skip.has(k) ? 'skip' : 'todo'));
  }
  function dailyFirstTodo(d) {
    const st = dailyStatus(d);
    for (let i = 0; i < st.length; i++) if (st[i] === 'todo') return i;
    return -1;
  }
  function dailyCardHTML(x) {
    const main = catMain(x), extra = x.cats.length - 1;
    return '<article class="word-card daily-card" style="--wc:' + catColor(x) + '" data-card="' + esc(x.k) + '" data-say="' + esc(x.w) + '" title="Tap to hear the word">' +
      '<div class="wc-top">' +
        '<div class="wc-word">' + esc(x.w) +
          '<button type="button" class="speak-btn speak-base" data-say="' + esc(x.w) + '" aria-label="Say ' + esc(x.w) + '">🔊</button>' +
        '</div>' +
        '<div class="vc-tags">' + (main ? '<span class="pat-tag" style="--accent:' + catColor(x) + '">' + esc(main) + '</span>' : '') + (extra > 0 ? '<span class="pat-tag" style="--accent:#64748b" title="' + esc(x.cats.join(' / ')) + '">+' + extra + '</span>' : '') + '</div>' +
      '</div>' +
      (x.ipa ? '<div class="wc-ipa">' + esc(x.ipa) + '</div>' : '') +
      '<div class="wc-posrow">' + (x.pos ? '<span class="pos-pill">' + esc(x.pos) + '</span>' : '') + (x.note ? '<span class="wc-note">' + esc(x.note) + '</span>' : '') + '</div>' +
      '<div class="wc-def">' + esc(x.def) + '</div>' +
      '<div class="wc-ex"><span class="wc-quote">“</span>' + markExample(x.ex, x.w, 'wc-hl') + '<span class="wc-quote">”</span></div>' +
      '<div class="wc-foot">' +
        '<span class="wc-tap">👆 Tap to hear</span>' +
        '<span class="daily-tap-note">Say it out loud, then tap “I know it!”</span>' +
      '</div>' +
    '</article>';
  }
  function dailyChipHTML(x, learned) {
    return '<span class="daily-chip ' + (learned ? 'yes' : 'no') + '" data-say="' + esc(x.w) + '" title="Tap to hear the word">' +
      '<span>' + (learned ? '✓' : '🤔') + '</span><b>' + esc(x.w) + '</b><span class="dc-def">' + esc(x.def) + '</span><span>🔊</span>' +
    '</span>';
  }
  function openDaily() {
    const d = dailyQueue();
    state.dailyPos = dailyFirstTodo(d);
    renderDaily();
    showScreen('daily');
  }
  function renderDaily() {
    const d = dailyQueue();
    const body = $('#vcDailyBody'); if (!body) return;
    const total = d.keys.length;
    const status = dailyStatus(d);
    const doneCount = status.filter(s => s === 'done').length;
    const skipCount = status.filter(s => s === 'skip').length;
    const countEl = $('#vcDailyCount'), bar = $('#vcDailyBar');
    if (!total) {
      if (countEl) countEl.innerHTML = '🎉 Every word in this module is learned!';
      if (bar) bar.style.width = '100%';
      body.innerHTML = '<div class="empty"><div class="empty-emoji">🏅</div><h3>No new words left!</h3>' +
        '<p>You have marked every word in ' + esc(META.shortName || META.title) + ' as learned. Amazing! You can still review them in the word list, play a quiz, or try the Challenge Test.</p>' +
        '<div class="empty-actions"><button type="button" class="btn btn-primary" data-go="go-learn">📖 Open the Word List</button>' +
        '<button type="button" class="btn btn-violet" data-go="start-challenge">🏆 Challenge Test</button></div></div>';
      return;
    }
    if (state.dailyPos == null || state.dailyPos < 0 || state.dailyPos >= total || status[state.dailyPos] !== 'todo') state.dailyPos = dailyFirstTodo(d);
    const decided = doneCount + skipCount;
    if (countEl) countEl.innerHTML = 'Today\'s progress: <b>' + decided + '</b> / <b>' + total + '</b> cards · ✓ Learned today: <b>' + doneCount + '</b>' + (skipCount ? ' · 🤔 Still learning: <b>' + skipCount + '</b>' : '');
    if (bar) bar.style.width = Math.round(decided / total * 100) + '%';
    if (state.dailyPos === -1) { renderDailySummary(d, status); return; }
    const i = state.dailyPos, x = BY_KEY[d.keys[i]];
    body.innerHTML = '<div class="daily-card-wrap">' +
      '<div class="daily-step">Card ' + (i + 1) + ' of ' + total + ' · new word</div>' +
      dailyCardHTML(x) +
      '<div class="daily-actions">' +
        '<button type="button" class="btn btn-primary" id="vcDailyKnow">✓ I know it! Next →</button>' +
        '<button type="button" class="btn btn-ghost" id="vcDailySkip">🤔 Still learning →</button>' +
      '</div>' +
      '<div class="daily-hint">Tap the card to hear the word. “I know it!” marks the word <b>✓ Learned</b> in the full word list. “Still learning” keeps it for another day.</div>' +
    '</div>';
    const know = $('#vcDailyKnow'), skip = $('#vcDailySkip');
    if (know) know.addEventListener('click', () => { VQ.sfx('pop'); dailyDecide(d.keys[i], 'done'); });
    if (skip) skip.addEventListener('click', () => { VQ.sfx('click'); dailyDecide(d.keys[i], 'skip'); });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderDailySummary(d, status) {
    const body = $('#vcDailyBody'); if (!body) return;
    const learned = [], skipped = [];
    d.keys.forEach((k, i) => { if (status[i] === 'done') learned.push(k); else if (status[i] === 'skip') skipped.push(k); });
    let html = '<div class="daily-summary">' +
      '<div class="result-hero">' +
        '<div class="result-emoji">' + (skipped.length ? '🌟' : '🏆') + '</div>' +
        '<h2 class="result-title">' + (skipped.length ? 'Daily 20 complete!' : 'Daily 20 complete — all ' + learned.length + ' learned!') + '</h2>' +
        '<p class="result-sub">Today you learned <b>' + learned.length + '</b> new word' + (learned.length === 1 ? '' : 's') + (skipped.length ? ' and marked <b>' + skipped.length + '</b> as still learning.' : '!') +
          (learned.length ? ' They are now marked <b>✓ Learned</b> in the full word list.' : '') + '</p>' +
      '</div>';
    if (learned.length) {
      html += '<div class="daily-list-title">✓ Learned today — now marked in the word list:</div><div class="daily-list">' + learned.map(k => dailyChipHTML(BY_KEY[k], true)).join('') + '</div>';
    }
    if (skipped.length) {
      html += '<div class="daily-list-title">🤔 Still learning — not marked as learned yet. They will come back in a future Daily 20:</div><div class="daily-list">' + skipped.map(k => dailyChipHTML(BY_KEY[k], false)).join('') + '</div>';
    }
    html += '<div class="result-actions">' +
      (skipped.length ? '<button type="button" class="btn btn-primary" id="vcDailyRetry">🤔 Practise the ' + skipped.length + ' I skipped</button>' : '') +
      '<button type="button" class="btn btn-violet" id="vcDailyList">📖 See them in the Word List</button>' +
      '<button type="button" class="btn btn-ghost" id="vcDailyChallenge">🏆 Try the Challenge Test</button>' +
      '<button type="button" class="btn btn-ghost" data-go="go-home">🏠 Home</button>' +
    '</div></div>';
    body.innerHTML = html;
    const retry = $('#vcDailyRetry');
    if (retry) retry.addEventListener('click', () => {
      VQ.sfx('click');
      const dd = dailyQueue();
      dd.skipped = dd.skipped.filter(k => skipped.indexOf(k) === -1);
      VQ.save();
      state.dailyPos = dailyFirstTodo(dd);
      renderDaily();
    });
    const list = $('#vcDailyList');
    if (list) list.addEventListener('click', () => { VQ.sfx('click'); openLearn(); });
    const ch = $('#vcDailyChallenge');
    if (ch) ch.addEventListener('click', () => { VQ.sfx('click'); startRound('challenge'); });
  }
  function dailyDecide(k, action) {
    const d = dailyQueue();
    const lb = learnedBook();
    d.done = d.done.filter(x => x !== k);
    d.skipped = d.skipped.filter(x => x !== k);
    if (action === 'done') { lb[k] = 1; d.done.push(k); }
    else { d.skipped.push(k); }
    VQ.save();
    const st = dailyStatus(d);
    const idx = d.keys.indexOf(k);
    let next = -1;
    for (let i = idx + 1; i < st.length; i++) if (st[i] === 'todo') { next = i; break; }
    if (next === -1) for (let i = 0; i < st.length; i++) if (st[i] === 'todo') { next = i; break; }
    state.dailyPos = next;
    renderDaily();
    updateHome();
  }

  /* ---------------- learn ---------------- */
  function renderLearnCats() {
    const sel = $('#vcCatSelect'); if (!sel) return;
    let html = '<option value="__all__">All topics (' + WORDS.length + ')</option>';
    CATS.forEach(c => { html += '<option value="' + esc(c) + '">' + esc(c) + ' (' + CAT_COUNT[c] + ')</option>'; });
    sel.innerHTML = html;
    sel.value = state.cat;
  }
  function filteredWords() {
    const q = state.query.trim().toLowerCase();
    const lb = learnedBook();
    return WORDS.filter(x => {
      if (state.cat !== '__all__' && x.cats.indexOf(state.cat) === -1) return false;
      if (state.hideKnown && lb[x.k]) return false;
      if (!q) return true;
      const hay = [x.w, x.k, x.def, x.ex, x.cat, x.pos, x.note].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function wordCardHTML(x) {
    const main = catMain(x), extra = x.cats.length - 1;
    const known = !!learnedBook()[x.k];
    return '<article class="word-card' + (known ? ' is-known' : '') + '" style="--wc:' + catColor(x) + '" data-card="' + esc(x.k) + '" data-say="' + esc(x.w) + '" title="Tap to hear the word">' +
      '<div class="wc-top">' +
        '<div class="wc-word">' + esc(x.w) +
          '<button type="button" class="speak-btn speak-base" data-say="' + esc(x.w) + '" aria-label="Say ' + esc(x.w) + '">🔊</button>' +
        '</div>' +
        '<div class="vc-tags">' + (main ? '<span class="pat-tag" style="--accent:' + catColor(x) + '">' + esc(main) + '</span>' : '') + (extra > 0 ? '<span class="pat-tag" style="--accent:#64748b" title="' + esc(x.cats.join(' / ')) + '">+' + extra + '</span>' : '') + '</div>' +
      '</div>' +
      (x.ipa ? '<div class="wc-ipa">' + esc(x.ipa) + '</div>' : '') +
      '<div class="wc-posrow">' + (x.pos ? '<span class="pos-pill">' + esc(x.pos) + '</span>' : '') + (x.note ? '<span class="wc-note">' + esc(x.note) + '</span>' : '') + '</div>' +
      '<div class="wc-def">' + esc(x.def) + '</div>' +
      '<div class="wc-ex"><span class="wc-quote">“</span>' + markExample(x.ex, x.w, 'wc-hl') + '<span class="wc-quote">”</span></div>' +
      '<div class="wc-foot">' +
        '<span class="wc-tap">👆 Tap to hear</span>' +
        '<button type="button" class="wc-know' + (known ? ' on' : '') + '" data-know="' + esc(x.k) + '" aria-pressed="' + (known ? 'true' : 'false') + '">' + (known ? '✓ Learned' : '☆ I know this word') + '</button>' +
      '</div>' +
    '</article>';
  }
  function renderLearnGrid() {
    const list = filteredWords();
    const grid = $('#vcWordGrid'); if (!grid) return;
    const q = state.query.trim();
    const learned = learnedCount();
    $('#vcLearnCount').innerHTML = 'Showing <b>' + Math.min(state.learnLimit, list.length) + '</b> of <b>' + list.length + '</b> words · Learned <b>' + learned + '</b> / ' + WORDS.length +
      (state.cat !== '__all__' ? ' · ' + esc(state.cat) : '') + (state.hideKnown ? ' · hiding words you know' : '') + (q ? ' · search: “' + esc(q) + '”' : '');
    const hk = $('#vcHideKnown');
    if (hk) { hk.classList.toggle('active', state.hideKnown); hk.setAttribute('aria-pressed', state.hideKnown ? 'true' : 'false'); hk.textContent = state.hideKnown ? '✓ Hiding words I know' : 'Hide words I know'; }
    if (!list.length) {
      grid.innerHTML = '<div class="empty"><div class="empty-emoji">🔍</div><h3>No words found</h3><p>Try another word, or pick a different topic.</p></div>';
      const mb0 = $('#vcMoreBtn'); if (mb0) mb0.hidden = true;
      return;
    }
    grid.innerHTML = list.slice(0, state.learnLimit).map(wordCardHTML).join('');
    const mb = $('#vcMoreBtn');
    if (mb) {
      const left = list.length - state.learnLimit;
      mb.hidden = left <= 0;
      mb.textContent = 'Show more words (' + left + ' left)';
    }
  }
  function openLearn() {
    state.learnLimit = LEARN_PAGE;
    renderLearnCats();
    renderLearnGrid();
    showScreen('learn');
  }
  function toggleKnown(k) {
    const entry = BY_KEY[k]; if (!entry) return;
    const lb = learnedBook();
    if (lb[k]) delete lb[k]; else lb[k] = 1;
    VQ.save(); VQ.sfx(lb[k] ? 'pop' : 'click');
    const card = $('[data-card="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]');
    if (card) {
      const on = !!lb[k];
      card.classList.toggle('is-known', on);
      const btn = $('.wc-know', card);
      if (btn) { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.textContent = on ? '✓ Learned' : '☆ I know this word'; }
      const cnt = $('#vcLearnCount');
      const learned = learnedCount();
      if (cnt) cnt.innerHTML = cnt.innerHTML.replace(/Learned <b>\d+<\/b>/, 'Learned <b>' + learned + '</b>');
    }
    if (state.hideKnown) renderLearnGrid();
  }

  /* ---------------- quiz rendering ---------------- */
  function hintHTML(entry) {
    return '<div class="hint-box"><span class="hint-label">💡 Hint</span><span>First letter: <b>' + esc(entry.w[0]) + '</b> · <b>' + letterCount(entry.w) + '</b> letters: <span class="hint-letters">' + esc(spellMask(entry.w)) + '</span></span></div>';
  }
  function wordBoxHTML(words, label, tappable, used) {
    return '<div class="ch-box"><span class="ch-box-label">' + esc(label) + '</span>' +
      (words || []).map(w => tappable
        ? '<button type="button" class="ch-word' + (used && used[w] ? ' used' : '') + '" data-box-word="' + esc(w) + '"' + (used && used[w] ? ' disabled' : '') + '>' + esc(w) + '</button>'
        : '<span class="ch-box-word">' + esc(w) + '</span>').join('') +
    '</div>';
  }
  function typeFormHTML(ph, btnLabel) {
    return '<form class="type-form" id="vcTypeForm" autocomplete="off" novalidate>' +
      '<input class="type-input" id="vcTypeInput" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" placeholder="' + esc(ph || 'Type the English word…') + '" aria-label="Type your answer">' +
      '<button class="btn btn-primary btn-submit" type="submit">' + esc(btnLabel || 'Check') + '</button>' +
    '</form>';
  }
  function questionHTML(q) {
    const entry = q.entry, qz = state.quiz;
    const isCh = qz.kind === 'challenge';
    const tag = (qz.kind === 'review' ? 'Mistake Review · ' : '') + TAG_TEXT[q.type];
    const tagCls = q.type === 'meaning' ? 'tag-choice' : ((q.type === 'word' || q.type === 'pick') ? 'tag-sentence' : 'tag-typing');
    const catTxt = entry.cats.length ? 'Topic: ' + entry.cats.join(' / ') : '';
    const blankEx = blankExample(entry.ex, entry.w);
    const ipaTxt = entry.ipa ? '<span class="wc-ipa">' + esc(entry.ipa) + '</span>' : '';
    let html = isCh
      ? '<div class="q-head"><span class="q-tag tag-challenge">🏆 Part ' + q.part + ' · ' + esc(q.partShort) + ' · ' + (q.partIndex + 1) + ' / ' + q.partCount + '</span></div>'
      : '<div class="q-head"><span class="q-tag ' + tagCls + '">' + esc(tag) + '</span></div>';
    if (q.type === 'writeDef') {
      html += '<div class="q-ask-top">Write the missing word</div>' +
        '<div class="q-def">' + (entry.pos ? '<span class="pos-pill">' + esc(entry.pos) + '</span> ' : '') + esc(entry.def) + '</div>' +
        wordBoxHTML(q.box, 'Word box') +
        '<div class="q-sub">Pick the right word from the box and write it. Spelling counts!</div>' +
        typeFormHTML('Write the word…', 'Next →');
    } else if (q.type === 'writeEx') {
      html += '<div class="q-ask-top">Write the missing word or phrase</div>' +
        '<div class="q-def">' + (entry.pos ? '<span class="pos-pill">' + esc(entry.pos) + '</span> ' : '') + esc(entry.def) + '</div>' +
        (blankEx ? '<div class="q-ex">“' + blankEx + '”</div>' : '') +
        wordBoxHTML(q.box, 'Word box') +
        '<div class="q-sub">Choose a word from the box and write it in the blank.</div>' +
        typeFormHTML('Write the word or phrase…', 'Next →');
    } else if (q.type === 'cloze') {
      const used = (qz.boxUsed && qz.boxUsed.C) || {};
      html += '<div class="q-ask-top">Fill in the blank with a word from the box</div>' +
        '<div class="q-ex q-ex-cloze">“' + blankEx + '”</div>' +
        wordBoxHTML(q.box, 'Word box', true, used) +
        '<div class="q-sub">Tap the word that fits the blank. Each word in the box is used once.</div>';
    } else if (q.type === 'writebox') {
      html += '<div class="q-ask-top">Write the missing word</div>' +
        '<div class="q-def">' + (entry.pos ? '<span class="pos-pill">' + esc(entry.pos) + '</span> ' : '') + esc(entry.def) + '</div>' +
        wordBoxHTML(q.box, 'Word box') +
        '<div class="q-sub">Look and read. Choose the correct word from the box and write it. Spelling counts!</div>' +
        typeFormHTML('Write the word…', 'Check');
    } else if (q.type === 'pick') {
      html += '<div class="q-ask-top">Which word fits the blank?</div>' +
        '<div class="q-ex q-ex-pick">“' + blankEx + '”</div>' +
        '<div class="q-sub">Read the sentence and circle (tap) the correct word.</div>' +
        '<div class="options options-pick" id="vcOptions">' +
          q.options.map((o, i) => '<button type="button" class="option" data-idx="' + i + '">' + esc(o) + '</button>').join('') +
        '</div>';
    } else if (q.type === 'meaning') {
      html += '<div class="q-prompt">' +
          '<div class="q-word" data-say="' + esc(entry.w) + '" title="Tap to hear the word"><span class="w-base">' + esc(entry.w) + '</span>' + ipaTxt +
            '<button type="button" class="speak-btn speak-base" data-say="' + esc(entry.w) + '" aria-label="Play the word">🔊</button></div>' +
          '<div class="q-ask">What does it mean?</div>' +
        '</div>' +
        '<div class="q-sub">Tap 🔊 to hear the word' + (catTxt ? ' · ' + esc(catTxt) : '') + '</div>' +
        '<div class="options options-def" id="vcOptions">' +
          q.options.map((o, i) => '<button type="button" class="option" data-idx="' + i + '">' + esc(o) + '</button>').join('') +
        '</div>';
    } else if (q.type === 'word') {
      html += '<div class="q-ask q-ask-top">Which word fits?</div>' +
        '<div class="q-def">' + esc(entry.def) + '</div>' +
        (blankEx ? '<div class="q-ex">' + blankEx + '</div>' : '') +
        '<div class="q-sub">' + (catTxt ? esc(catTxt) + ' · ' : '') + 'Choose the English word</div>' +
        '<div class="options options-en" id="vcOptions">' +
          q.options.map((o, i) => '<button type="button" class="option" data-idx="' + i + '">' + esc(o) + '</button>').join('') +
        '</div>';
    } else {
      html += '<div class="q-ask q-ask-top">Spell the English word!</div>' +
        '<div class="q-def">' + esc(entry.def) + '</div>' +
        (blankEx ? '<div class="q-ex">' + blankEx + '</div>' : '') +
        '<div class="vc-hear-row">' +
          '<button type="button" class="btn btn-ghost btn-hear" data-say="' + esc(entry.w) + '">🔊 Hear the word</button>' +
          (catTxt ? '<span class="q-sub">' + esc(catTxt) + '</span>' : '') +
        '</div>' +
        hintHTML(entry) +
        '<form class="type-form" id="vcTypeForm" autocomplete="off" novalidate>' +
          '<input class="type-input" id="vcTypeInput" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" placeholder="Type the English word…" aria-label="Type your answer">' +
          '<button class="btn btn-primary btn-submit" type="submit">Check</button>' +
        '</form>';
    }
    html += '<div id="vcFeedback" class="feedback-slot"></div>';
    return html;
  }
  function updateStreakChip() {
    const qz = state.quiz; if (!qz) return;
    const chip = $('#vcQuizStreak');
    chip.textContent = '🔥 Streak ' + qz.streak;
    chip.classList.toggle('hot', qz.streak >= 2);
  }
  function renderQuestion() {
    const qz = state.quiz; if (!qz) return;
    qz.answered = false;
    const q = qz.questions[qz.index];
    const isCh = qz.kind === 'challenge';
    const meta = MODE_META[qz.kind];
    $('#vcQuizIndex').textContent = qz.index + 1;
    $('#vcQuizTotal').textContent = qz.questions.length;
    $('#vcQuizModeName').textContent = isCh ? ('🏆 Challenge Test · Part ' + q.part + ' / ' + CH_PARTS.length) : (meta.icon + ' ' + meta.name);
    $('#vcProgressBar').style.width = (qz.index / qz.questions.length * 100) + '%';
    const scoreChip = $('#vcQuizScore'), streakChip = $('#vcQuizStreak'), ptsChip = $('#vcQuizPoints');
    if (isCh) {
      scoreChip.textContent = '📝 Answered ' + qz.index + ' / ' + qz.questions.length;
      streakChip.style.display = 'none';
      ptsChip.textContent = '🏆 All ' + qz.questions.length + ' correct: +' + VQ.challengeReward(((VQ.saved.challenge && VQ.saved.challenge.perfectStreak) || 0) + 1);
    } else {
      streakChip.style.display = '';
      scoreChip.textContent = '⭐ Correct ' + qz.correctCount;
      ptsChip.textContent = '💎 Round +' + qz.earnedPoints;
      updateStreakChip();
    }
    const card = $('#vcQuizCard');
    card.innerHTML = questionHTML(q);
    card.classList.remove('q-in'); void card.offsetWidth; card.classList.add('q-in');
    if (q.type === 'spell' || q.type === 'writeDef' || q.type === 'writeEx' || q.type === 'writebox') {
      const form = $('#vcTypeForm'), input = $('#vcTypeInput');
      form.addEventListener('submit', e => { e.preventDefault(); submitTyping(q); });
      setTimeout(() => { if (input && state.quiz && !state.quiz.answered) input.focus(); }, 70);
    } else if (q.type === 'cloze') {
      $$('.ch-word', card).forEach(btn => btn.addEventListener('click', () => chooseCloze(btn, q)));
    } else {
      $$('.option', card).forEach(btn => btn.addEventListener('click', () => chooseOption(btn, q)));
    }
  }
  /* Sort It: one board with a word bank and 4 topic boxes (tap a word, then tap its topic). */
  function renderSortBoard() {
    const qz = state.quiz; if (!qz || qz.kind !== 'sort') return;
    const total = qz.words.length;
    const placedN = Object.keys(qz.placed).length;
    qz.index = placedN;
    $('#vcQuizIndex').textContent = Math.min(placedN + 1, total);
    $('#vcQuizTotal').textContent = total;
    $('#vcQuizModeName').textContent = '🧩 Sort It';
    $('#vcProgressBar').style.width = (placedN / total * 100) + '%';
    $('#vcQuizScore').textContent = '⭐ Correct ' + qz.correctCount;
    const streakChip = $('#vcQuizStreak');
    streakChip.style.display = '';
    streakChip.textContent = '🔥 Streak ' + (qz.sortStreak || 0);
    streakChip.classList.toggle('hot', (qz.sortStreak || 0) >= 2);
    $('#vcQuizPoints').textContent = '💎 Round +' + qz.earnedPoints;
    const bank = qz.words.filter(x => !qz.placed[x.k]);
    const card = $('#vcQuizCard');
    const selWord = state.sortSel && BY_KEY[state.sortSel] ? BY_KEY[state.sortSel].w : '';
    card.innerHTML = '<div class="q-head"><span class="q-tag tag-sort">🧩 Sort the words</span></div>' +
      '<div class="q-ask q-ask-top">Tap a word, then tap its topic box' + (selWord ? ': <span class="sort-sel-name">' + esc(selWord) + '</span>' : '') + '</div>' +
      '<div class="sort-bank" id="vcSortBank">' +
        (bank.length ? bank.map(x => '<button type="button" class="sort-word' + (state.sortSel === x.k ? ' selected' : '') + '" data-sort-word="' + esc(x.k) + '">' + esc(x.w) + '</button>').join('') : '<span class="sort-done">🎉 All sorted!</span>') +
      '</div>' +
      '<div class="sort-bins">' + qz.topics.map(t => {
        const items = qz.words.filter(x => qz.placed[x.k] === t);
        return '<button type="button" class="sort-bin" data-sort-bin="' + esc(t) + '" style="--bc:' + (CAT_COLOR[t] || '#0d9488') + '">' +
          '<span class="sort-bin-title">' + esc(t) + '</span>' +
          '<span class="sort-bin-items">' + items.map(x => '<span class="sort-placed">' + esc(x.w) + '</span>').join('') + '</span>' +
        '</button>';
      }).join('') + '</div>' +
      '<div class="sort-msg" id="vcSortMsg">' + (state.sortMsg || '') + '</div>';
    $$('.sort-word', card).forEach(btn => btn.addEventListener('click', () => {
      state.sortSel = btn.getAttribute('data-sort-word');
      state.sortMsg = 'Now tap the topic box for “' + (BY_KEY[state.sortSel] ? BY_KEY[state.sortSel].w : '') + '”.';
      VQ.sfx('click');
      renderSortBoard();
    }));
    $$('.sort-bin', card).forEach(btn => btn.addEventListener('click', () => sortPlace(btn.getAttribute('data-sort-bin'))));
  }
  function sortPlace(topic) {
    const qz = state.quiz; if (!qz || qz.kind !== 'sort') return;
    const k = state.sortSel;
    if (!k) { state.sortMsg = '👆 First tap a word, then tap its topic box.'; renderSortBoard(); return; }
    const x = BY_KEY[k]; if (!x || qz.placed[k]) return;
    if (catMain(x) === topic) {
      const firstTry = !qz.wrongOnce[k];
      qz.placed[k] = topic;
      qz.sortStreak = firstTry ? (qz.sortStreak || 0) + 1 : 0;
      VQ.saved.totalAnswered++;
      if (firstTry) {
        qz.correctCount++;
        VQ.saved.totalCorrect++;
        if (qz.sortStreak > VQ.saved.bestStreak) VQ.saved.bestStreak = qz.sortStreak;
        if (qz.sortStreak > qz.maxStreak) qz.maxStreak = qz.sortStreak;
        const gain = qPoints('sort');
        qz.earnedPoints += gain;
        showPtsFloat(gain);
        VQ.sfx('correct');
        state.sortMsg = '✅ Yes! “' + x.w + '” belongs to ' + topic + '. +' + gain + ' 💎';
      } else {
        VQ.sfx('pop');
        state.sortMsg = '✅ “' + x.w + '” belongs to ' + topic + ' (you got it after a try).';
      }
      VQ.save();
      state.sortSel = null;
      renderSortBoard();
      if (Object.keys(qz.placed).length >= qz.words.length) {
        const tok = qz.token;
        clearTimeout(state.autoTimer);
        state.autoTimer = setTimeout(() => { if (state.quiz && state.quiz.token === tok) finishRound(); }, 900);
      }
    } else {
      qz.sortStreak = 0;
      if (!qz.wrongOnce[k]) {
        qz.wrongOnce[k] = true;
        const wb = wrongBook();
        wb[x.k] = Math.min((wb[x.k] || 0) + 1, 99);
        qz.wrong.push({ entry: x, type: 'sort' });
        VQ.save();
      }
      VQ.sfx('wrong');
      state.sortMsg = '❌ Not “' + topic + '”. Try another topic box for “' + x.w + '”.';
      renderSortBoard();
    }
  }
  function correctText(q) { return q.type === 'meaning' ? q.entry.def : q.entry.w; }
  function chooseOption(btn, q) {
    const qz = state.quiz; if (!qz || qz.answered) return;
    const opts = $$('#vcOptions .option');
    const chosen = q.options[Number(btn.dataset.idx)];
    const isCorrect = chosen === correctText(q);
    opts.forEach(o => { o.disabled = true; });
    if (qz.kind === 'challenge') {
      // No feedback during the challenge: neutral highlight only, the score is revealed at the end.
      btn.classList.add('selected');
      resolveChallenge(q, isCorrect, chosen);
      return;
    }
    if (isCorrect) btn.classList.add('correct');
    else {
      btn.classList.add('wrong');
      const correctBtn = opts.find(o => q.options[Number(o.dataset.idx)] === correctText(q));
      if (correctBtn) correctBtn.classList.add('correct');
      opts.forEach(o => { if (o !== btn && o !== correctBtn) o.classList.add('locked'); });
    }
    resolveAnswer(q, isCorrect, chosen);
  }
  /* Challenge Part C: tap a word in the shared word box */
  function chooseCloze(btn, q) {
    const qz = state.quiz; if (!qz || qz.answered || btn.disabled) return;
    const chosen = btn.getAttribute('data-box-word') || '';
    const isCorrect = chosen === q.entry.w;
    $$('#vcChBox .ch-word, .ch-word', $('#vcQuizCard')).forEach(o => { o.disabled = true; });
    btn.classList.add('selected');
    if (!qz.boxUsed) qz.boxUsed = {};
    if (!qz.boxUsed.C) qz.boxUsed.C = {};
    qz.boxUsed.C[chosen] = 1;
    resolveChallenge(q, isCorrect, chosen);
  }
  function submitTyping(q) {
    const qz = state.quiz; if (!qz || qz.answered) return;
    const input = $('#vcTypeInput');
    const raw = input.value;
    if (!raw.trim()) { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); input.focus(); return; }
    const isCorrect = normAnswer(raw) === normAnswer(q.entry.w);
    input.disabled = true;
    const submit = $('.btn-submit'); if (submit) submit.disabled = true;
    if (qz.kind === 'challenge') {
      input.classList.add('locked');
      resolveChallenge(q, isCorrect, raw.trim());
      return;
    }
    input.classList.add(isCorrect ? 'correct' : 'wrong');
    resolveAnswer(q, isCorrect, raw.trim());
  }
  /* Challenge answers never show right/wrong straight away - just a neutral tick sound and the next question. */
  function resolveChallenge(q, isCorrect, userAns) {
    const qz = state.quiz; if (!qz || qz.answered) return;
    qz.answered = true;
    const s = VQ.saved, entry = q.entry;
    s.totalAnswered++;
    if (isCorrect) {
      qz.correctCount++; s.totalCorrect++; qz.streak++;
      if (qz.streak > s.bestStreak) s.bestStreak = qz.streak;
      if (qz.streak > qz.maxStreak) qz.maxStreak = qz.streak;
    } else {
      qz.streak = 0;
      const wb = wrongBook();
      wb[entry.k] = Math.min((wb[entry.k] || 0) + 1, 99);
      qz.wrong.push(q);
    }
    VQ.save();
    VQ.sfx('click');
    const total = qz.questions.length;
    $('#vcProgressBar').style.width = ((qz.index + 1) / total * 100) + '%';
    const sc = $('#vcQuizScore'); if (sc) sc.textContent = '📝 Answered ' + (qz.index + 1) + ' / ' + total;
    const tok = qz.token;
    clearTimeout(state.autoTimer);
    state.autoTimer = setTimeout(() => { if (state.quiz && state.quiz.token === tok && state.quiz.answered) nextQuestion(); }, 450);
  }
  function wordDetailHTML(entry) {
    return '<div class="vc-fb-card" data-say="' + esc(entry.w) + '" title="Tap to hear the word">' +
      '<div class="vc-fb-main"><b class="w-base">' + esc(entry.w) + '</b>' + (entry.ipa ? '<span class="wc-ipa">' + esc(entry.ipa) + '</span>' : '') + (entry.pos ? '<span class="pos-pill">' + esc(entry.pos) + '</span>' : '') + '</div>' +
      '<div class="vc-fb-def">' + esc(entry.def) + '</div>' +
      '<div class="vc-fb-ex">“' + markExample(entry.ex, entry.w, 'wc-hl') + '”</div>' +
    '</div>';
  }
  function feedbackHTML(q, isCorrect, userAns) {
    const qz = state.quiz, entry = q.entry;
    const cls = isCorrect ? 'ok' : 'bad';
    const icon = isCorrect ? '✅' : '❌';
    let title;
    if (isCorrect) {
      if (qz.streak >= 5) title = '🔥 ' + qz.streak + ' in a row! You are a word star!';
      else if (qz.streak >= 3) title = '🔥 ' + qz.streak + ' in a row! Amazing!';
      else title = pick(['Great job!', 'Correct!', 'Awesome!', 'Well done!', 'You rock!']);
    } else {
      title = pick(['Good try! Remember it now.', 'Almost! Look at the answer.', "No worries — let's learn it!"]);
    }
    let note = '';
    if (isCorrect && q.review) note = '🎓 Correct! It graduated from your Mistake Book!';
    if (!isCorrect) note = 'Remember: <b>' + esc(entry.w) + '</b> — ' + esc(entry.def) + '.';
    if (entry.note) note += (note ? ' ' : '') + '💡 ' + esc(entry.note);
    const parts = [];
    parts.push('<div class="fb-head"><span class="fb-icon">' + icon + '</span><span class="fb-title">' + title + '</span>' +
      '<button type="button" class="speak-btn fb-speak" data-say="' + esc(entry.w) + '" aria-label="Hear the word">🔊</button></div>');
    parts.push(wordDetailHTML(entry));
    if (!isCorrect && (q.type === 'spell' || q.type === 'writebox')) parts.push('<div class="fb-yours">Your answer: <b class="yours">' + esc(userAns) + '</b></div>');
    if (note) parts.push('<div class="fb-note">' + note + '</div>');
    if (!isCorrect) {
      const last = qz.index === qz.questions.length - 1;
      parts.push('<button type="button" class="btn btn-primary fb-next">' + (last ? 'See My Score 🎉' : 'Next →') + '</button>');
    }
    return '<div class="feedback ' + cls + '">' + parts.join('') + '</div>';
  }
  function showPtsFloat(gain) {
    const meta = $('.quiz-meta'); if (!meta) return;
    const el = document.createElement('span');
    el.className = 'pts-float'; el.textContent = '+' + gain + ' 💎';
    meta.appendChild(el);
    setTimeout(() => { try { el.remove(); } catch (e) {} }, 1000);
  }
  function resolveAnswer(q, isCorrect, userAns) {
    const qz = state.quiz; if (!qz || qz.answered) return;
    qz.answered = true;
    const s = VQ.saved, entry = q.entry;
    s.totalAnswered++;
    let gained = 0;
    if (isCorrect) {
      qz.correctCount++; s.totalCorrect++; qz.streak++;
      if (qz.streak > s.bestStreak) s.bestStreak = qz.streak;
      if (qz.streak > qz.maxStreak) qz.maxStreak = qz.streak;
      gained = qPoints(q.type);
      qz.earnedPoints += gained;
      if (q.review) { delete wrongBook()[entry.k]; qz.graduated.push(entry); }
      VQ.sfx('correct');
    } else {
      qz.streak = 0;
      const wb = wrongBook();
      wb[entry.k] = Math.min((wb[entry.k] || 0) + 1, 99);
      qz.wrong.push(q);
      VQ.sfx('wrong');
    }
    VQ.save();
    const total = qz.questions.length;
    $('#vcProgressBar').style.width = ((qz.index + 1) / total * 100) + '%';
    $('#vcQuizScore').textContent = '⭐ Correct ' + qz.correctCount;
    updateStreakChip();
    const chip = $('#vcQuizPoints');
    if (chip) { chip.textContent = '💎 Round +' + qz.earnedPoints; if (gained > 0) { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); } }
    if (gained > 0) showPtsFloat(gained);
    const fb = $('#vcFeedback');
    fb.innerHTML = feedbackHTML(q, isCorrect, userAns);
    const nextBtn = $('.fb-next', fb);
    if (nextBtn) nextBtn.addEventListener('click', () => { VQ.sfx('click'); nextQuestion(); });
    if (isCorrect) {
      const tok = qz.token;
      clearTimeout(state.autoTimer);
      state.autoTimer = setTimeout(() => { if (state.quiz && state.quiz.token === tok && state.quiz.answered) nextQuestion(); }, qz.index === total - 1 ? 1400 : 1250);
    }
  }
  function nextQuestion() {
    const qz = state.quiz; if (!qz) return;
    clearTimeout(state.autoTimer);
    if (qz.index >= qz.questions.length - 1) { finishRound(); return; }
    qz.index++;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- result ---------------- */
  function finishRound() {
    const qz = state.quiz; if (!qz) return;
    clearTimeout(state.autoTimer);
    const total = qz.questions.length, correct = qz.correctCount;
    const acc = total ? correct / total : 0;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.5 ? 1 : 0;
    const isCh = qz.kind === 'challenge';
    const pts = isCh
      ? VQ.settleChallenge({ correct: correct, total: total, stars: stars })
      : VQ.settleRound({ type: qz.kind, base: qz.earnedPoints, correct: correct, total: total, stars: stars, maxStreak: qz.maxStreak });
    let parts = null;
    if (isCh) {
      const wrongQs = qz.wrong;
      parts = CH_PARTS.map(p => {
        const qs = qz.questions.filter(q => q.part === p.key);
        return { key: p.key, short: p.short, total: qs.length, correct: qs.length - wrongQs.filter(w => w.part === p.key).length };
      }).filter(p => p.total > 0);
    }
    state.lastResult = { kind: qz.kind, total: total, correct: correct, stars: stars, wrong: qz.wrong.slice(), graduated: qz.graduated.slice(), points: pts, parts: parts };
    state.quiz = null;
    showScreen('result');
    renderResult();
    updateHome();
    if (isCh) { if (acc === 1) { VQ.sfx('win'); VQ.launchConfetti(); } else VQ.sfx('pop'); }
    else if (stars >= 2) { VQ.sfx('win'); VQ.launchConfetti(); } else { VQ.sfx('pop'); }
  }
  function wrongItemHTML(entry, count) {
    return '<div class="wrong-item"><div class="vc-wrong-word">' +
      '<b>' + esc(entry.w) + '</b>' +
      (entry.ipa ? '<span class="wc-ipa">' + esc(entry.ipa) + '</span>' : '') +
      '<button type="button" class="speak-btn speak-past" data-say="' + esc(entry.w) + '" aria-label="Say ' + esc(entry.w) + '">🔊</button>' +
      (entry.pos ? '<span class="pos-pill">' + esc(entry.pos) + '</span>' : '') +
      (count ? '<span class="wrong-times">Missed ' + count + (count === 1 ? ' time' : ' times') + '</span>' : '') +
      '<span class="vc-wrong-mean">' + esc(entry.def) + '</span>' +
      '</div></div>';
  }
  function renderResult() {
    const r = state.lastResult; if (!r) { showScreen('home'); return; }
    const meta = MODE_META[r.kind];
    const isCh = r.kind === 'challenge';
    const acc = r.total ? r.correct / r.total : 0;
    let emoji, title;
    if (isCh) {
      if (acc === 1) { emoji = '🏆'; title = 'PERFECT! Challenge Champion!'; }
      else if (r.total - r.correct <= 2) { emoji = '🌟'; title = 'So close! ' + r.correct + ' / ' + r.total + ' correct'; }
      else if (acc >= 0.7) { emoji = '💪'; title = 'Good try! ' + r.correct + ' / ' + r.total + ' correct'; }
      else { emoji = '🌱'; title = 'Keep practising! ' + r.correct + ' / ' + r.total + ' correct'; }
    }
    else if (acc === 1) { emoji = '🏆'; title = 'Perfect! All correct!'; }
    else if (acc >= 0.9) { emoji = '🌟'; title = 'So close! Great job!'; }
    else if (acc >= 0.7) { emoji = '😄'; title = 'Nice work! Keep it up!'; }
    else if (acc >= 0.5) { emoji = '💪'; title = 'Good effort! One more round will make it better!'; }
    else { emoji = '🌱'; title = "Don't give up! Review the cards and try again!"; }
    const seen = new Set(); const wrongList = [];
    r.wrong.forEach(q => { if (!seen.has(q.entry.k)) { seen.add(q.entry.k); wrongList.push(q.entry); } });
    const graduated = r.graduated || [];
    const remainingWrong = validWrongKeys().length;
    const subLine = isCh
      ? '🏆 Challenge Test · Score <b>' + r.correct + ' / ' + r.total + '</b> · all ' + r.total + ' are needed to win the prize'
      : (meta.icon + ' ' + meta.name + ' · <b>' + r.correct + '</b> / ' + r.total + ' correct');
    let html = '<div class="result-hero">' +
      '<div class="result-emoji">' + emoji + '</div>' +
      '<h2 class="result-title">' + title + '</h2>' +
      '<div class="stars" aria-label="' + r.stars + ' stars">' + [0, 1, 2].map(i => '<span class="star' + (i < r.stars ? ' on' : '') + '" style="animation-delay:' + (0.2 + i * 0.2) + 's">★</span>').join('') + '</div>' +
      '<p class="result-sub">' + subLine + '</p>' +
    '</div>' + VQ.resultPetHTML(acc, { challenge: isCh }) + VQ.pointsBoxHTML(r.points);
    if (isCh && r.parts) {
      html += '<div class="ch-part-results"><div class="rw-title">🏆 Challenge Test score sheet</div>' + r.parts.map(p =>
        '<div class="ch-part-row ' + (p.correct === p.total ? 'ok' : 'bad') + '"><span class="ch-part-key">' + p.key + '</span><span class="ch-part-name">' + esc(p.short) + '</span><b>' + p.correct + ' / ' + p.total + '</b></div>').join('') + '</div>';
    }
    if (graduated.length) {
      const names = Array.from(new Set(graduated.map(x => x.w)));
      html += '<div class="graduated">🎓 Graduated from the Mistake Book: <b>' + esc(names.join(', ')) + '</b>. Keep it up!</div>';
    }
    if (wrongList.length) {
      html += '<div class="result-wrong"><div class="rw-title">📕 Review these words — they are now in your Mistake Book:</div>' +
        '<div class="wrong-list">' + wrongList.map(x => wrongItemHTML(x)).join('') + '</div></div>';
    }
    html += '<div class="result-actions">';
    if (isCh) {
      html += '<button type="button" class="btn btn-primary" id="vcBtnRetry">🏆 Try the Challenge Again</button>';
      if (wrongList.length) html += '<button type="button" class="btn btn-violet" id="vcBtnReview">📕 Review Mistakes</button>';
    } else if (r.kind === 'review') {
      if (remainingWrong > 0) html += '<button type="button" class="btn btn-primary" id="vcBtnRetry">🔁 Keep Reviewing (' + remainingWrong + ' left)</button>';
      else html += '<button type="button" class="btn btn-primary" id="vcBtnNew">🎯 Play a New Round</button>';
    } else {
      html += '<button type="button" class="btn btn-primary" id="vcBtnRetry">🔁 Play Again</button>';
      if (wrongList.length) html += '<button type="button" class="btn btn-violet" id="vcBtnReview">📕 Review Mistakes</button>';
    }
    html += '<button type="button" class="btn btn-ghost" id="vcBtnMall">🛍️ Points Shop</button>' +
      '<button type="button" class="btn btn-ghost" id="vcBtnHome">🏠 Home</button></div>';
    const card = $('#vcResultCard');
    card.innerHTML = html;
    const retry = $('#vcBtnRetry'); if (retry) retry.addEventListener('click', () => { VQ.sfx('click'); startRound(r.kind); });
    const rev = $('#vcBtnReview'); if (rev) rev.addEventListener('click', () => { VQ.sfx('click'); startRound('review'); });
    const fresh = $('#vcBtnNew'); if (fresh) fresh.addEventListener('click', () => { VQ.sfx('click'); startRound('meaning'); });
    const mall = $('#vcBtnMall'); if (mall) mall.addEventListener('click', () => { VQ.openMall(null); });
    const home = $('#vcBtnHome'); if (home) home.addEventListener('click', () => { VQ.sfx('click'); goHome(); });
  }

  /* ---------------- mistake book ---------------- */
  function renderWrong() {
    const body = $('#vcWrongBody'); if (!body) return;
    const keys = validWrongKeys();
    if (!keys.length) {
      body.innerHTML = '<div class="empty">' +
        '<div class="empty-emoji">🎉</div>' +
        '<h3>Your Mistake Book is empty!</h3>' +
        '<p>You have not missed any words. Awesome! Go and play a round!</p>' +
        '<div class="empty-actions">' +
          '<button type="button" class="btn btn-primary" data-go="start-meaning">🔎 Play Find the Meaning</button>' +
          '<button type="button" class="btn btn-violet" data-go="start-spell">✏️ Play Spell It</button>' +
        '</div></div>';
      return;
    }
    const wb = wrongBook();
    body.innerHTML = '<div class="wrong-toolbar">' +
        '<span class="wrong-total"><b>' + keys.length + '</b> words to review</span>' +
        '<div class="wrong-actions">' +
          '<button type="button" class="btn btn-primary" id="vcStartReview">📕 Start Review</button>' +
          '<button type="button" class="btn btn-ghost btn-danger" id="vcClearWrong">🗑 Clear Mistake Book</button>' +
        '</div>' +
      '</div>' +
      '<div class="wrong-list">' + keys.map(k => wrongItemHTML(BY_KEY[k], wb[k])).join('') + '</div>';
    $('#vcStartReview').addEventListener('click', () => { VQ.sfx('click'); if (validWrongKeys().length) startRound('review'); });
    let armed = false, armTimer = null;
    const clearBtn = $('#vcClearWrong');
    clearBtn.addEventListener('click', () => {
      if (!armed) {
        armed = true; clearBtn.textContent = 'Click again to clear'; clearBtn.classList.add('armed');
        clearTimeout(armTimer);
        armTimer = setTimeout(() => { armed = false; clearBtn.textContent = '🗑 Clear Mistake Book'; clearBtn.classList.remove('armed'); }, 3200);
        return;
      }
      clearTimeout(armTimer);
      const wb2 = wrongBook();
      Object.keys(wb2).forEach(k => { delete wb2[k]; });
      VQ.save(); VQ.sfx('pop'); renderWrong(); updateHome();
    });
  }
  function openWrong() {
    renderWrong();
    showScreen('wrong');
  }

  /* ---------------- meta / boot ---------------- */
  function applyMeta() {
    document.title = META.title + ' · Verb Quest';
    const bt = $('#vqBrandTitle'); if (bt) bt.textContent = META.brand || META.title;
    const bs = $('#vqBrandSub'); if (bs) bs.textContent = META.sub || 'PU4 · Word Quest';
    const bl = $('#vqBrandLogo'); if (bl) bl.textContent = META.logo || '📚';
    const hb = $('#vcHeroBadge'); if (hb) hb.textContent = META.heroBadge || '';
    const ht = $('#vcHeroTitle'); if (ht) ht.innerHTML = esc(META.title).replace(/ Words$/, '') + '<br><span class="grad-text">Word Quest</span>';
    const hd = $('#vcHeroDesc'); if (hd) hd.textContent = (META.heroDesc || '').replace('{n}', WORDS.length);
    const hp = $('#vcHeroPet'); if (hp) { hp.src = D.petImg(META.heroPet || 'robot', META.heroPetLevel || 12); hp.alt = ''; }
    const he = $('#vcHeroExample'); if (he) he.textContent = META.heroExample || '';
    const sub = $('#vcHomeSub'); if (sub) sub.textContent = META.homeSub || 'New here? Start with Learn Words!';
    const lt = $('#vcLearnTitle'); if (lt) lt.textContent = '📖 Learn ' + META.shortName + ' Words';
  }

  function bindStatic() {
    const brand = $('#vqBrand'); if (brand) brand.addEventListener('click', goHome);
    document.addEventListener('click', function (e) {
      const target = e.target instanceof Element ? e.target : null; if (!target) return;
      const kw = target.closest('[data-know]');
      if (kw) { toggleKnown(kw.getAttribute('data-know')); return; }
      const sp = target.closest('[data-say]');
      if (sp) {
        e.preventDefault();
        const card = sp.closest('.word-card');
        if (card) { card.classList.remove('speaking'); void card.offsetWidth; card.classList.add('speaking'); setTimeout(function () { card.classList.remove('speaking'); }, 650); }
        VQ.speak(sp.getAttribute('data-say') || '');
        return;
      }
      const go = target.closest('[data-go]');
      if (go) {
        const act = go.getAttribute('data-go');
        if (act === 'go-home') { VQ.sfx('click'); goHome(); }
        else if (act === 'go-learn') { VQ.sfx('click'); openLearn(); }
        else if (act === 'go-daily') { VQ.sfx('click'); openDaily(); }
        else if (act === 'go-wrong') { VQ.sfx('click'); openWrong(); }
        else if (act === 'start-meaning') { VQ.sfx('click'); startRound('meaning'); }
        else if (act === 'start-word') { VQ.sfx('click'); startRound('word'); }
        else if (act === 'start-spell') { VQ.sfx('click'); startRound('spell'); }
        else if (act === 'start-write') { VQ.sfx('click'); startRound('write'); }
        else if (act === 'start-pick') { VQ.sfx('click'); startRound('pick'); }
        else if (act === 'start-sort') { VQ.sfx('click'); startRound('sort'); }
        else if (act === 'start-challenge') { VQ.sfx('click'); startRound('challenge'); }
        else if (act === 'start-review') { VQ.sfx('click'); startRound('review'); }
        return;
      }
    });
    const exit = $('#vcQuizExit'); if (exit) exit.addEventListener('click', () => { VQ.sfx('click'); goHome(); });
    const sel = $('#vcCatSelect');
    if (sel) sel.addEventListener('change', () => { state.cat = sel.value; state.learnLimit = LEARN_PAGE; renderLearnGrid(); });
    const search = $('#vcSearch');
    if (search) search.addEventListener('input', () => { state.query = search.value || ''; state.learnLimit = LEARN_PAGE; renderLearnGrid(); });
    const more = $('#vcMoreBtn');
    if (more) more.addEventListener('click', () => { state.learnLimit += LEARN_PAGE; renderLearnGrid(); });
    const hk = $('#vcHideKnown');
    if (hk) hk.addEventListener('click', () => { state.hideKnown = !state.hideKnown; state.learnLimit = LEARN_PAGE; VQ.sfx('click'); renderLearnGrid(); });
  }

  function boot() {
    VQ.init({ module: META.key, onChange: function () { updateHome(); } });
    applyMeta();
    bindStatic();
    showScreen('home');
    updateHome();
    VQ.maybeGift();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
