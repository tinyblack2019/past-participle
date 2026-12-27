/* =====================================================================
   Verb Quest - shared game UI (pets, Points Shop, Parent Settings, modals,
   toasts, confetti, sound) used by the hub and the vocabulary pages.
   The past-tense page has its own copy of this UI, but the data, save
   format and economy come from the same shared/game-data.js.
   ===================================================================== */
(function () {
  'use strict';

  const D = window.VQ_DATA, E = window.VQ_ECON;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  const saved = E.loadSaved();
  E.freshDaily(saved);
  let onChange = null;
  let overlay = null;        // 'pets' | 'mall' | null
  let mallTab = 'pets';
  let modalMeta = null;
  let built = false;
  let currentModule = null;  // 'sm' | 'fl' on vocabulary pages; null on the hub
  let audioCtx = null;
  let voices = [];
  const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let lastSpoken = { text: '', t: 0 };

  const MALL_TABS = [
    { key: 'pets', label: '🐾 Pets' },
    { key: 'food', label: '🍖 Food' },
    { key: 'levelup', label: '⬆️ Level Up' },
    { key: 'toy', label: '🧸 Toy Wishes' },
    { key: 'travel', label: '✈️ Dream Trips' },
    { key: 'coupons', label: '🎫 Wish Tickets' }
  ];

  /* ---------------- sound ---------------- */
  const canSpeak = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
  function loadVoices() { if (!canSpeak) return; try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
  if (canSpeak) {
    loadVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    else window.speechSynthesis.onvoiceschanged = loadVoices;
  }
  // Some Windows PCs (e.g. Chinese Windows) have no local English voice, and Edge's
  // "Online (Natural)" voices fail with synthesis-failed when Microsoft's speech service
  // cannot be reached. So try voices in this order and fall through on failure:
  //   1. local English voice (GB first, then US, then other English)
  //   2. any other local voice (e.g. a Chinese voice can still read English words aloud)
  //   3. online English voice
  //   4. engine default voice
  // Broken voices are remembered for the session so the next tap goes straight to a working one.
  const badVoices = {};
  function voiceRank(v) {
    const lang = v.lang || '', name = v.name || '';
    const fem = /female|hazel|sonia|libby|samantha|karen|moira|tessa|zira|susan|natural/i.test(name);
    if (/^en[-_]GB/i.test(lang)) return fem ? 0 : 1;
    if (/^en[-_]US/i.test(lang)) return fem ? 2 : 3;
    if (/^en/i.test(lang)) return 4;
    return 5;
  }
  function voiceCandidates() {
    if (!voices.length) loadVoices();
    const ok = voices.filter(v => !badVoices[v.name]);
    const rank = (a, b) => voiceRank(a) - voiceRank(b);
    const enLocal = ok.filter(v => v.localService && /^en/i.test(v.lang || '')).sort(rank);
    const otherLocal = ok.filter(v => v.localService && !/^en/i.test(v.lang || '')).sort(rank);
    const enOnline = ok.filter(v => !v.localService && /^en/i.test(v.lang || '')).sort(rank);
    const out = enLocal.concat(otherLocal, enOnline);
    if (IS_IOS) return out.slice(0, 1);   // iOS Safari: one local voice only, never cancel / defer
    out.push(null);                       // last resort: engine default voice
    return out;
  }
  let speakSeq = 0;
  function speak(text) {
    if (!text || !saved.soundOn || !canSpeak) return;
    try {
      loadVoices();
      const synth = window.speechSynthesis;
      const now = Date.now();
      if (lastSpoken.text === text && now - lastSpoken.t < 600) return;   // ignore quick double taps
      lastSpoken = { text: text, t: now };
      const seq = ++speakSeq;
      const list = voiceCandidates();
      // On iPad/iPhone Safari, cancel() or deferring speak() breaks the next sound, so only queue.
      if (!IS_IOS && (synth.speaking || synth.pending)) { try { synth.cancel(); } catch (e) {} }
      if (synth.paused) { try { synth.resume(); } catch (e) {} }
      (function tryNext(i) {
        if (seq !== speakSeq || i >= list.length) return;
        const v = list[i];
        const u = new SpeechSynthesisUtterance(text);
        let settled = false, started = false, timer = 0;
        if (v) { u.voice = v; u.lang = v.lang || 'en-GB'; }
        u.rate = 0.85; u.pitch = 1.05; u.volume = 1;
        const giveUp = function (bad) {
          if (settled || seq !== speakSeq || !saved.soundOn) return;
          settled = true; clearTimeout(timer);
          if (bad && v) badVoices[v.name] = true;
          if (i + 1 < list.length) {
            if (!IS_IOS) { try { synth.cancel(); } catch (e) {} }
            tryNext(i + 1);
          }
        };
        u.onstart = function () { started = true; clearTimeout(timer); };
        u.onend = function () { settled = true; clearTimeout(timer); };
        u.onerror = function () { if (started) { settled = true; clearTimeout(timer); } else giveUp(true); };
        // watchdog: a broken voice can hang for seconds before reporting an error
        timer = setTimeout(function () { if (!settled && !started) giveUp(true); }, (v && !v.localService) ? 4000 : 2500);
        try { synth.speak(u); } catch (e) { giveUp(true); }   // speak() must run synchronously inside the click / tap gesture
      })(0);
    } catch (e) {}
  }
  function getAudioCtx() {
    try {
      if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; audioCtx = new AC(); }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, start, dur, type, vol) {
    const ctx = getAudioCtx(); if (!ctx || !saved.soundOn) return;
    try {
      const t = ctx.currentTime + start;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + dur + 0.03);
    } catch (e) {}
  }
  function sfx(kind) {
    if (!saved.soundOn) return;
    if (kind === 'correct') { tone(659.25, 0, .12, 'sine', .13); tone(783.99, .09, .12, 'sine', .13); tone(1046.5, .18, .22, 'sine', .13); }
    else if (kind === 'wrong') { tone(246.94, 0, .16, 'triangle', .10); tone(196, .13, .24, 'triangle', .10); }
    else if (kind === 'click') { tone(880, 0, .05, 'sine', .05); }
    else if (kind === 'win') { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * .11, i === 4 ? .42 : .22, 'sine', .12)); }
    else if (kind === 'pop') { tone(520, 0, .08, 'sine', .08); tone(780, .05, .1, 'sine', .08); }
  }
  function toggleSound() {
    saved.soundOn = !saved.soundOn; E.save(saved); updateChrome();
    if (saved.soundOn) { getAudioCtx(); sfx('pop'); } else if (canSpeak) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  /* ---------------- chrome ---------------- */
  function updateChrome() {
    const d = E.freshDaily(saved);
    $$('[data-vq-points]').forEach(el => { el.textContent = saved.points; });
    let usedTxt;
    if (currentModule) {
      usedTxt = E.moduleRoundsUsed(d, currentModule) + ' / ' + E.moduleTotalLimit(currentModule);
    } else {
      const u = D.MODULE_KEYS.reduce((n, k) => n + E.moduleRoundsUsed(d, k), 0);
      const t = D.MODULE_KEYS.reduce((n, k) => n + E.moduleTotalLimit(k), 0);
      usedTxt = u + ' / ' + t;
    }
    $$('[data-vq-daily]').forEach(el => { el.textContent = usedTxt; });
    const sb = $('#vqSoundToggle');
    if (sb) {
      const on = saved.soundOn;
      sb.classList.toggle('on', on); sb.setAttribute('aria-pressed', on ? 'true' : 'false');
      const ico = $('.sound-ico', sb), txt = $('.sound-text', sb);
      if (ico) ico.textContent = on ? '🔊' : '🔇';
      if (txt) txt.textContent = on ? 'Sound on' : 'Sound off';
    }
  }
  function notify() { updateChrome(); if (onChange) onChange(); }

  /* ---------------- toast / modal / confetti ---------------- */
  function toast(msg, kind) {
    const wrap = $('#vqToastWrap'); if (!wrap) return;
    wrap.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'toast' + (kind === 'bad' ? ' bad' : '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { try { el.remove(); } catch (e) {} }, 280); }, 2300);
  }
  function openModal(html, meta) {
    const prev = modalMeta;
    const layer = $('#vqModalLayer'), body = $('#vqModalBody'), box = $('#vqModalBox');
    if (!layer || !body || !box) return;
    const next = meta || { type: 'info' };
    const same = prev && !layer.hidden && prev.type === next.type && prev.petId === next.petId && prev.couponId === next.couponId && prev.rewardId === next.rewardId;
    const keepScroll = (same && html.indexOf('lvup-banner') === -1) ? box.scrollTop : 0;
    modalMeta = next;
    body.innerHTML = html;
    layer.hidden = false;
    document.body.classList.add('modal-open');
    try { box.scrollTop = keepScroll; } catch (e) {}
    const tw = $('#vqToastWrap'); if (tw) tw.innerHTML = '';
    const focusEl = body.querySelector('input') || body.querySelector('[data-vq-autofocus]') || box;
    setTimeout(() => { try { focusEl.focus({ preventScroll: true }); } catch (e) { try { focusEl.focus(); } catch (e2) {} } }, 70);
  }
  function closeModal(silent) {
    const layer = $('#vqModalLayer');
    if (!layer || layer.hidden) { modalMeta = null; return; }
    layer.hidden = true;
    document.body.classList.remove('modal-open');
    modalMeta = null;
    const body = $('#vqModalBody'); if (body) body.innerHTML = '';
    if (!silent) refreshView();
  }
  function refreshView() {
    if (overlay === 'mall') renderMall();
    else if (overlay === 'pets') renderPets();
    notify();
  }
  function launchConfetti(count) {
    const layer = $('#vqConfetti'); if (!layer) return;
    const colors = ['#fb923c', '#8b5cf6', '#22c55e', '#38bdf8', '#f472b6', '#facc15', '#14b8a6'];
    const total = count || 70;
    for (let i = 0; i < total; i++) {
      const el = document.createElement('i');
      el.className = 'confetti-piece';
      el.style.left = (Math.random() * 100) + '%';
      el.style.background = pick(colors);
      el.style.width = (6 + Math.random() * 8) + 'px';
      el.style.height = (10 + Math.random() * 10) + 'px';
      el.style.animationDelay = (Math.random() * 0.45) + 's';
      el.style.animationDuration = (1.8 + Math.random() * 1.3) + 's';
      el.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
      layer.appendChild(el);
      setTimeout(() => { try { el.remove(); } catch (e) {} }, 3800);
    }
  }

  /* ---------------- pets ---------------- */
  function activePetInfo() {
    const id = saved.activePet;
    if (!id || !D.PET_MAP[id] || !saved.pets[id]) return null;
    return { id: id, pet: D.PET_MAP[id], prog: saved.pets[id] };
  }
  function petAvaHTML(pet, level, cls) {
    const r = D.RARITY[pet.rarity];
    const crown = level >= 18 ? '<span class="ava-crown" aria-hidden="true">👑</span>' : '';
    const spark = (level >= 6 && level < 12) ? '<span class="ava-spark" aria-hidden="true">✨</span>' : '';
    const star = (level >= 12 && level < 18) ? '<span class="ava-star" aria-hidden="true">🌟</span>' : '';
    const img = D.petImg(pet.id, level);
    const body = '<img class="pet-img" src="' + img + '" alt="" draggable="false">';
    return '<span class="pet-ava ' + (cls || '') + ' r' + pet.rarity + '" style="--lv:' + level + ';--rc:' + r.color + ';--rb:' + r.bg + '">' + crown + spark + star + body + '</span>';
  }
  /* Portrait card with the level's own image (3:4) + level badge */
  function petPortraitHTML(pet, level, cls) {
    const r = D.RARITY[pet.rarity];
    return '<span class="pet-portrait ' + (cls || '') + '" style="--rc:' + r.color + ';--rb:' + r.bg + '">' +
      '<img src="' + D.petImg(pet.id, level) + '" alt="' + esc(pet.name) + ' Lv.' + level + '" draggable="false">' +
      '<span class="pp-lv">Lv.' + level + '</span>' +
    '</span>';
  }
  function sayTriplet(v) { return [v.name, v.pastNote || ''].join(''); }
  function petSay(pet) { return pet.name; }

  function renderPetStrip(el) {
    if (!el) return;
    const info = activePetInfo();
    if (!info) { el.innerHTML = ''; return; }
    const pet = info.pet, prog = info.prog, id = info.id;
    const cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
    const max = prog.level >= D.MAX_PET_LEVEL;
    const need = E.expNeed(prog.level);
    const pct = max ? 100 : Math.min(100, Math.round(prog.exp / need * 100));
    const noFood = D.FOODS.every(f => (saved.food[f.id] || 0) <= 0);
    const st = D.petStage(pet.id, prog.level);
    const nextSt = max ? null : D.petStage(pet.id, prog.level + 1);
    el.innerHTML = '<div class="pet-strip" style="--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg + '">' +
      petAvaHTML(pet, prog.level, 'mid') +
      '<div class="pet-strip-info">' +
        '<div class="pet-strip-name">' + esc(pet.name) +
          '<span class="lv-badge">Lv.' + prog.level + ' / ' + D.MAX_PET_LEVEL + '</span>' +
          '<span class="stage-pill">' + esc(st.name) + '</span>' +
          '<span class="cat-pill">' + cat.icon + ' ' + cat.name + '</span>' +
        '</div>' +
        '<div class="pet-strip-sub">' + (max ? 'Max level! My strongest form — ' + esc(st.name) + '!' : 'Next form: Lv.' + (prog.level + 1) + ' · <b>' + esc(nextSt.name) + '</b> — earn <b>' + (need - prog.exp) + '</b> more XP') +
          (noFood && !max ? ' · No food in your bag' : '') + '</div>' +
        '<span class="exp-bar"><span class="exp-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="exp-text">' + (max ? 'Lv.' + D.MAX_PET_LEVEL + ' · Max' : 'XP ' + prog.exp + ' / ' + need) + '</span>' +
      '</div>' +
      '<div class="pet-strip-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" data-vq-open-pet="' + id + '">🍖 Feed / Level Up</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-vq-open-pets>🐾 Pet Park</button>' +
      '</div>' +
    '</div>';
  }

  function petCardHTML(pet, owned) {
    const cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
    const style = '--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg;
    const meta = '<span class="pet-meta"><span class="cat-pill">' + cat.icon + ' ' + cat.name + '</span><span class="rar-pill">' + rar.name + ' ' + '★'.repeat(pet.rarity) + '</span></span>';
    if (owned) {
      const prog = saved.pets[pet.id];
      const active = saved.activePet === pet.id;
      const max = prog.level >= D.MAX_PET_LEVEL;
      const need = E.expNeed(prog.level);
      const pct = max ? 100 : Math.min(100, Math.round(prog.exp / need * 100));
      const st = D.petStage(pet.id, prog.level);
      return '<div class="pet-card owned' + (active ? ' is-active' : '') + '" style="' + style + '">' +
        '<button type="button" class="pet-card-main" data-vq-open-pet="' + pet.id + '" aria-label="View ' + esc(pet.name) + '">' +
          petPortraitHTML(pet, prog.level, 'card') +
          '<span class="pet-name">' + esc(pet.name) + (active ? '<span class="active-tag">⭐ Buddy</span>' : '') + '</span>' +
          meta +
          '<span class="lv-badge">Lv.' + prog.level + ' / ' + D.MAX_PET_LEVEL + (max ? ' · Max' : '') + '</span>' +
          '<span class="stage-pill">' + esc(st.name) + '</span>' +
          '<span class="exp-bar"><span class="exp-fill" style="width:' + pct + '%"></span></span>' +
          '<span class="exp-text">' + (max ? 'Max level! Final form!' : 'XP ' + prog.exp + ' / ' + need + ' → next: ' + esc(D.petStage(pet.id, prog.level + 1).name)) + '</span>' +
        '</button>' +
        '<div class="pet-card-foot">' +
          '<button type="button" class="btn btn-primary btn-sm" data-vq-open-pet="' + pet.id + '">🍖 Feed/Level Up</button>' +
          (active ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-vq-set-active="' + pet.id + '">Set as Buddy</button>') +
        '</div>' +
      '</div>';
    }
    return '<div class="pet-card locked" style="' + style + '">' +
      '<button type="button" class="pet-card-main" data-vq-open-pet="' + pet.id + '" aria-label="View ' + esc(pet.name) + '">' +
        petPortraitHTML(pet, 1, 'card') +
        '<span class="pet-name">' + esc(pet.name) + '</span>' +
        meta +
        '<span class="stage-pill">' + D.MAX_PET_LEVEL + ' forms to unlock!</span>' +
        '<span class="price">💎 ' + pet.price + ' points</span>' +
        '<span class="pet-locked-note">Not yet</span>' +
      '</button>' +
      '<div class="pet-card-foot">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-vq-open-mall="pets">🛍️ Get in Shop</button>' +
      '</div>' +
    '</div>';
  }

  function renderPets() {
    const body = $('#vqPetsBody'); if (!body) return;
    const owned = Object.keys(saved.pets).filter(id => D.PET_MAP[id]);
    owned.sort((a, b) => ((b === saved.activePet) - (a === saved.activePet)) || (saved.pets[b].level - saved.pets[a].level));
    const locked = D.PETS.filter(p => !saved.pets[p.id]);
    body.innerHTML =
      '<div class="page-head-row" style="margin-bottom:6px">' +
        '<div><h2 style="font-size:clamp(22px,4vw,30px);font-weight:900">🐾 Pet Park</h2>' +
        '<p style="color:var(--muted);font-size:14.5px;font-weight:600;margin-top:4px">Feed, level up and pick your buddy! Owned ' + owned.length + ' / ' + D.PETS.length + ' pets. Every pet has ' + D.MAX_PET_LEVEL + ' levels — each level evolves into a cooler form!</p></div>' +
        '<button type="button" class="btn btn-primary" data-vq-open-mall="pets">🛍️ Points Shop</button>' +
      '</div>' +
      '<div class="section-head" style="margin-top:4px"><h2>My Pets</h2><p>Tap a pet card to feed it, level it up, or make it your buddy.</p></div>' +
      '<div class="pet-grid">' + (owned.length ? owned.map(id => petCardHTML(D.PET_MAP[id], true)).join('') : '<div class="empty"><div class="empty-emoji">🥚</div><h3>No pets yet</h3><p>Adopt one in the Points Shop!</p></div>') + '</div>' +
      '<div class="section-head"><h2>Pets to Collect</h2><p>Earn points and bring them home from the Points Shop! Tap a card to meet them.</p></div>' +
      '<div class="pet-grid">' + (locked.length ? locked.map(p => petCardHTML(p, false)).join('') : '<div class="empty"><div class="empty-emoji">🏆</div><h3>You collected every pet!</h3><p>You are a true Pet Master!</p></div>') + '</div>' +
      '<div class="vq-back-bottom"><button type="button" class="btn btn-ghost" data-vq-close>← Back</button></div>';
  }

  function setActivePet(petId) {
    const pet = D.PET_MAP[petId];
    if (!pet || !saved.pets[petId]) return;
    saved.activePet = petId; E.save(saved); sfx('pop');
    toast('⭐ ' + pet.name + ' is now your buddy!');
    refreshView();
    if (modalMeta && modalMeta.type === 'pet' && modalMeta.petId === petId) openPetModal(petId);
  }

  function openPetModal(petId, banner) {
    const pet = D.PET_MAP[petId]; if (!pet) return;
    const owned = !!saved.pets[petId];
    const prog = saved.pets[petId];
    const cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
    const active = saved.activePet === petId;
    const curLv = owned ? prog.level : 1;
    const st = D.petStage(pet.id, curLv);
    let html = '<div class="pet-modal" style="--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg + '">';
    if (banner) html += '<div class="lvup-banner">' + banner + '</div>';
    html += '<div class="pet-hero">' + petPortraitHTML(pet, curLv, 'big') +
      '<div class="pet-hero-name">' + esc(pet.name) + '</div>' +
      '<div class="pet-hero-stage">' + (owned ? 'Lv.' + prog.level + ' / ' + D.MAX_PET_LEVEL + ' · ' : 'Starts at Lv.1 · ') + '<b>' + esc(st.name) + '</b></div>' +
      '<div class="pet-meta"><span class="cat-pill">' + cat.icon + ' ' + cat.name + '</span>' +
        '<span class="rar-pill">' + rar.name + ' ' + '★'.repeat(pet.rarity) + '</span>' +
        (owned && active ? '<span class="active-tag">⭐ Buddy</span>' : '') +
      '</div>';
    if (owned) {
      const max = prog.level >= D.MAX_PET_LEVEL;
      const need = E.expNeed(prog.level);
      const pct = max ? 100 : Math.min(100, Math.round(prog.exp / need * 100));
      html += '<span class="exp-bar big"><span class="exp-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="exp-text">' + (max ? 'Max level! So strong!' : 'XP ' + prog.exp + ' / ' + need) + '</span>';
    }
    html += '<p class="pet-desc">' + esc(pet.desc) + '</p>' +
      '<p class="pet-stage-desc">' + (owned ? '' : 'Lv.1: ') + esc(st.desc) + '</p></div>';

    if (!owned) {
      const can = saved.points >= pet.price;
      html += '<div class="pet-sec"><div class="pet-buy-row"><span class="price big">💎 ' + pet.price + ' points</span>' +
        '<button type="button" class="btn btn-primary" data-vq-buy-pet="' + pet.id + '"' + (can ? '' : ' disabled') + '>' +
          (can ? 'Adopt this Pet' : 'Need ' + (pet.price - saved.points) + ' more points') + '</button></div>' +
        '<div class="pet-hint">Adopt it and it becomes your buddy! Feed it and level it up through ' + D.MAX_PET_LEVEL + ' forms — every level looks cooler!</div></div>';
    } else {
      if (!active) html += '<div class="pet-actions"><button type="button" class="btn btn-violet" data-vq-set-active="' + pet.id + '">⭐ Set as My Buddy</button></div>';
      const max = prog.level >= D.MAX_PET_LEVEL;
      if (!max) {
        const nextSt = D.petStage(pet.id, prog.level + 1);
        html += '<div class="pet-sec"><div class="pet-sec-title">🔮 Next form</div>' +
          '<div class="pet-next"><span class="pet-next-thumb"><img src="' + D.petImg(pet.id, prog.level + 1) + '" alt="" draggable="false"></span>' +
            '<span class="pet-next-info"><b>Lv.' + (prog.level + 1) + ' · ' + esc(nextSt.name) + '</b><small>' + esc(nextSt.desc) + '</small></span>' +
          '</div></div>';
        html += '<div class="pet-sec"><div class="pet-sec-title">🍖 Feed (gain XP — fill the bar to evolve!)</div><div class="food-list">';
        D.FOODS.forEach(f => {
          const have = saved.food[f.id] || 0;
          html += '<div class="food-row"><span class="food-ico">' + f.icon + '</span>' +
            '<span class="food-info"><b>' + f.name + '</b><small>+' + f.exp + ' XP · In bag ×' + have + '</small></span>' +
            '<button type="button" class="btn btn-primary btn-sm" data-vq-feed="' + pet.id + '|' + f.id + '"' + (have > 0 ? '' : ' disabled') + '>Feed</button></div>';
        });
        html += '</div><div class="pet-hint">Higher levels need more XP. Out of food? Buy more in the shop, or level up with points.</div>' +
          '<div style="margin-top:8px"><button type="button" class="btn btn-ghost btn-sm" data-vq-open-mall="food">🛍️ Buy Food in Shop</button></div></div>';
        const cost = E.levelCost(prog.level);
        const can = saved.points >= cost;
        html += '<div class="pet-sec"><div class="pet-sec-title">⬆️ Level Up Now (no XP needed)</div>' +
          '<div class="food-row"><span class="food-ico">⬆️</span>' +
            '<span class="food-info"><b>Lv.' + prog.level + ' → Lv.' + (prog.level + 1) + ' · ' + esc(nextSt.name) + '</b><small>Spend points to go up 1 level right away. XP for the new level starts from 0.</small></span>' +
            '<button type="button" class="btn btn-violet btn-sm" data-vq-levelup-pet="' + pet.id + '"' + (can ? '' : ' disabled') + '>💎 ' + cost + '</button>' +
          '</div>' +
          (can ? '' : '<div class="pet-hint">You need ' + (cost - saved.points) + ' more points. Play rounds or review mistakes to earn points!</div>') +
        '</div>';
      } else {
        html += '<div class="pet-sec"><div class="pet-done">🎉 Max level (Lv.' + D.MAX_PET_LEVEL + ')! Final form unlocked — ' + esc(st.name) + ' is your strongest buddy!</div></div>';
      }
    }
    html += '</div>';
    openModal(html, { type: 'pet', petId: petId });
  }

  function feedPet(petId, foodId) {
    const p = saved.pets[petId], pet = D.PET_MAP[petId], f = D.FOOD_MAP[foodId];
    if (!p || !pet || !f) return;
    if (p.level >= D.MAX_PET_LEVEL) { toast("It's already at max level!"); return; }
    if ((saved.food[foodId] || 0) <= 0) { toast("You're out of that food. Buy more in the shop!", 'bad'); return; }
    saved.food[foodId] -= 1;
    p.exp += f.exp;
    let ups = 0;
    while (p.level < D.MAX_PET_LEVEL && p.exp >= E.expNeed(p.level)) { p.exp -= E.expNeed(p.level); p.level += 1; ups += 1; }
    if (p.level >= D.MAX_PET_LEVEL) p.exp = 0;
    E.save(saved);
    notify();
    if (overlay === 'pets') renderPets(); else if (overlay === 'mall') renderMall();
    if (ups > 0) {
      sfx('win'); launchConfetti(40);
      openPetModal(petId, '🎉 Level up! ' + esc(pet.name) + ' ate ' + f.icon + ' ' + f.name + ' and reached Lv.' + p.level + (p.level >= D.MAX_PET_LEVEL ? ' (Max!)' : '') + '!');
    } else {
      sfx('pop');
      openPetModal(petId);
      toast(pet.name + ' ate ' + f.icon + ' ' + f.name + ': +' + f.exp + ' XP — now at ' + p.exp + ' / ' + E.expNeed(p.level));
    }
  }

  function levelUpWithPoints(petId) {
    const p = saved.pets[petId], pet = D.PET_MAP[petId];
    if (!p || !pet) return;
    if (p.level >= D.MAX_PET_LEVEL) { toast('Already at max level!'); return; }
    const cost = E.levelCost(p.level);
    if (saved.points < cost) { toast('You need ' + (cost - saved.points) + ' more points. Play rounds to earn points!', 'bad'); return; }
    saved.points -= cost; p.level += 1; p.exp = 0;
    E.save(saved); sfx('win'); launchConfetti(36);
    notify();
    if (overlay === 'pets') renderPets(); else if (overlay === 'mall') renderMall();
    openPetModal(petId, '🎉 Level up! ' + esc(pet.name) + ' reached Lv.' + p.level + (p.level >= D.MAX_PET_LEVEL ? ' (Max!)' : '') + '!');
  }

  function buyPet(petId) {
    const pet = D.PET_MAP[petId]; if (!pet) return;
    if (saved.pets[petId]) { openPetModal(petId); return; }
    if (saved.points < pet.price) { toast('You need ' + (pet.price - saved.points) + ' more points. Play rounds to earn points!', 'bad'); return; }
    saved.points -= pet.price;
    saved.pets[petId] = { level: 1, exp: 0, ownedAt: Date.now() };
    saved.activePet = petId;
    E.save(saved); sfx('win'); launchConfetti();
    notify();
    const cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
    openModal('<div class="pet-modal" style="--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg + '">' +
      '<div class="newpet-title">🎉 New Buddy!</div>' +
      '<div class="pet-hero">' + petPortraitHTML(pet, 1, 'big') +
        '<div class="pet-hero-name">' + esc(pet.name) + '</div>' +
        '<div class="pet-hero-stage">Starts at Lv.1 · <b>' + esc(D.petStage(pet.id, 1).name) + '</b></div>' +
        '<div class="pet-meta"><span class="cat-pill">' + cat.icon + ' ' + cat.name + '</span>' +
          '<span class="rar-pill">' + rar.name + ' ' + '★'.repeat(pet.rarity) + '</span>' +
          '<span class="active-tag">⭐ Now your buddy</span></div>' +
        '<p class="pet-desc">' + esc(pet.desc) + '</p>' +
      '</div>' +
      '<p class="redeem-note" style="text-align:center">Feed it to gain XP and evolve it through ' + D.MAX_PET_LEVEL + ' forms — or level it up with points in the shop!</p>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn btn-primary" data-vq-open-pets>🐾 See It in Pet Park</button>' +
        '<button type="button" class="btn btn-ghost" data-vq-close-modal>Keep Shopping</button>' +
      '</div></div>', { type: 'newpet', petId: petId });
  }

  /* ---------------- shop ---------------- */
  function fmtDay(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate();
  }
  function mallPetCardHTML(pet) {
    const cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
    const owned = !!saved.pets[pet.id];
    const can = saved.points >= pet.price;
    const st = owned ? D.petStage(pet.id, saved.pets[pet.id].level) : D.petStage(pet.id, 1);
    return '<div class="shop-card' + (owned ? ' owned' : '') + '" style="--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg + '">' +
      '<div class="shop-top">' + petAvaHTML(pet, owned ? saved.pets[pet.id].level : 1, 'mini') +
        '<div style="min-width:0"><div class="shop-name">' + esc(pet.name) + '</div>' +
        '<div class="shop-meta"><span class="cat-pill">' + cat.name + '</span><span class="rar-pill">' + rar.name + ' ' + '★'.repeat(pet.rarity) + '</span></div></div>' +
      '</div>' +
      '<div class="shop-desc">' + esc(pet.desc) + '</div>' +
      '<div class="shop-stage">' + (owned ? 'Lv.' + saved.pets[pet.id].level + ' / ' + D.MAX_PET_LEVEL + ' · ' : 'Lv.1 · ') + esc(st.name) + '</div>' +
      '<div class="shop-foot">' +
        (owned
          ? '<span class="owned-tag">✅ Owned' + (saved.activePet === pet.id ? ' · Buddy' : '') + '</span>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-vq-open-pet="' + pet.id + '">View</button>'
          : '<span class="price">💎 ' + pet.price + ' points</span>' +
            '<span class="shop-btn-wrap"><button type="button" class="btn btn-primary btn-sm" data-vq-buy-pet="' + pet.id + '"' + (can ? '' : ' disabled') + '>' + (can ? 'Redeem' : 'Not enough') + '</button>' +
            (can ? '' : '<span class="shop-miss">Need ' + (pet.price - saved.points) + ' more</span>') + '</span>') +
      '</div>' +
    '</div>';
  }
  function mallPetsHTML() {
    return D.CAT_ORDER.map(cid => {
      const cat = D.CATEGORIES[cid];
      const pets = D.PETS.filter(p => p.cat === cid);
      return '<section class="cat-block" style="--cc:' + cat.color + ';--ct:' + cat.tint + '">' +
        '<div class="cat-head"><span class="cat-ico">' + cat.icon + '</span><span class="cat-name">' + cat.name + '</span>' +
          '<span class="cat-tagline">' + cat.tagline + '</span></div>' +
        '<div class="mall-grid">' + pets.map(mallPetCardHTML).join('') + '</div>' +
      '</section>';
    }).join('');
  }
  function mallFoodHTML() {
    return '<div class="shop-note">💡 Food you buy goes into your bag. Feed it to your pet in Pet Park to add XP — fill the bar to level up!</div>' +
      '<div class="mall-grid">' + D.FOODS.map(f => {
        const have = saved.food[f.id] || 0;
        const can = saved.points >= f.price;
        return '<div class="shop-card" style="--ct:' + f.tint + '">' +
          '<div class="shop-top"><span class="shop-ico">' + f.icon + '</span><div>' +
            '<div class="shop-name">' + f.name + '</div>' +
            '<div class="shop-meta"><span class="exp-pill">+' + f.exp + ' XP</span><span class="have-pill">Bag ×' + have + '</span></div>' +
          '</div></div>' +
          '<div class="shop-desc">' + f.desc + '</div>' +
          '<div class="shop-foot"><span class="price">💎 ' + f.price + ' points</span>' +
            '<span class="shop-btn-wrap"><button type="button" class="btn btn-primary btn-sm" data-vq-buy-food="' + f.id + '"' + (can ? '' : ' disabled') + '>' + (can ? 'Buy 1' : 'Not enough') + '</button>' +
            (can ? '' : '<span class="shop-miss">Need ' + (f.price - saved.points) + ' more</span>') + '</span></div>' +
        '</div>';
      }).join('') + '</div>';
  }
  function mallLevelupHTML() {
    const ids = Object.keys(saved.pets).filter(id => D.PET_MAP[id])
      .sort((a, b) => ((b === saved.activePet) - (a === saved.activePet)) || (saved.pets[b].level - saved.pets[a].level));
    if (!ids.length) return '<div class="empty"><div class="empty-emoji">🥚</div><h3>No pets to level up yet</h3><p>Adopt a pet first!</p></div>';
    return '<div class="shop-note">💡 Spend points to go up 1 level right away. Feeding food is cheaper, but takes more time!</div>' +
      '<div class="ticket-list">' + ids.map(id => {
        const pet = D.PET_MAP[id], p = saved.pets[id], cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
        const max = p.level >= D.MAX_PET_LEVEL;
        const cost = E.levelCost(p.level);
        const can = saved.points >= cost;
        return '<div class="levelup-row" style="--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg + '">' +
          petAvaHTML(pet, p.level, 'mini') +
          '<div class="levelup-info"><div class="levelup-name">' + esc(pet.name) +
            '<span class="cat-pill">' + cat.name + '</span><span class="rar-pill">' + rar.name + ' ' + '★'.repeat(pet.rarity) + '</span>' +
            (saved.activePet === id ? '<span class="active-tag">⭐ Buddy</span>' : '') + '</div>' +
            '<div class="levelup-sub">' + (max ? 'Already max level (Lv.' + D.MAX_PET_LEVEL + ') — ' + esc(D.petStage(pet.id, p.level).name) + '!' : 'Now <b>Lv.' + p.level + '</b> · ' + esc(D.petStage(pet.id, p.level).name) + ' → next <b>Lv.' + (p.level + 1) + '</b> · ' + esc(D.petStage(pet.id, p.level + 1).name)) + '</div></div>' +
          (max ? '<span class="owned-tag">🎉 Max</span>'
               : '<span class="shop-btn-wrap"><button type="button" class="btn btn-violet btn-sm" data-vq-levelup-pet="' + id + '"' + (can ? '' : ' disabled') + '>' + (can ? 'Level Up 💎 ' + cost : 'Not enough') + '</button>' +
                 (can ? '' : '<span class="shop-miss">Need ' + (cost - saved.points) + ' more</span>') + '</span>') +
        '</div>';
      }).join('') + '</div>';
  }
  function mallRewardsHTML(group) {
    const list = D.REWARDS.filter(r => r.group === group);
    const note = group === 'toy'
      ? '💡 Redeem a wish to get a Wish Ticket. A parent confirms it, and then your wish comes true!'
      : '💡 Redeem a trip to get a Travel Wish Ticket. Talk with your parents about when to go!';
    return '<div class="shop-note">' + note + '</div><div class="mall-grid">' + list.map(r => {
      const can = saved.points >= r.cost;
      return '<div class="shop-card reward-card" style="--ct:' + (group === 'toy' ? '#fef3c7' : '#e0f2fe') + '">' +
        '<div class="shop-top"><span class="shop-ico">' + r.icon + '</span><div>' +
          '<div class="shop-name">' + esc(r.name) + '</div>' +
          '<div class="shop-meta"><span class="reward-pill">' + (group === 'toy' ? '🧸 Toy Wish' : '✈️ Dream Trip') + '</span></div>' +
        '</div></div>' +
        '<div class="shop-desc">' + esc(r.desc) + '</div>' +
        '<div class="shop-foot"><span class="price">💎 ' + r.cost + ' points</span>' +
          '<span class="shop-btn-wrap"><button type="button" class="btn btn-primary btn-sm" data-vq-redeem="' + r.id + '"' + (can ? '' : ' disabled') + '>' + (can ? 'Redeem' : 'Not enough') + '</button>' +
          (can ? '' : '<span class="shop-miss">Need ' + (r.cost - saved.points) + ' more</span>') + '</span></div>' +
      '</div>';
    }).join('') + '</div>';
  }
  function ticketHTML(c, withAction) {
    const r = D.REWARD_MAP[c.rewardId] || { desc: '' };
    const done = c.status === 'done';
    return '<div class="ticket' + (done ? ' done' : '') + '">' +
      '<span class="ticket-icon" aria-hidden="true">' + c.icon + '</span>' +
      '<div class="ticket-main">' +
        '<div class="ticket-name">' + esc(c.name) + '</div>' +
        '<div class="ticket-desc">' + esc(r.desc || '') + '</div>' +
        '<div class="ticket-meta"><span class="ticket-status">' + (done ? '✅ Done' : '⏳ Pending') + '</span>' +
          '<span>Redeemed ' + fmtDay(c.at) + '</span>' +
          '<span class="ticket-code">' + esc(c.code) + '</span>' +
          (done && c.doneAt ? '<span>Done ' + fmtDay(c.doneAt) + '</span>' : '') +
        '</div>' +
      '</div>' +
      (withAction && !done ? '<div class="ticket-side"><button type="button" class="btn btn-primary btn-sm" data-vq-fulfill="' + c.id + '">Parent: Confirm Done</button></div>' : '') +
    '</div>';
  }
  function mallCouponsHTML() {
    const list = saved.coupons.slice().sort((a, b) => ((a.status === 'done') - (b.status === 'done')) || (b.at - a.at));
    if (!list.length) {
      return '<div class="empty"><div class="empty-emoji">🎫</div><h3>No Wish Tickets yet</h3>' +
        '<p>Redeem a Toy Wish or a Dream Trip and the ticket will show up here for a parent to confirm.</p>' +
        '<div class="empty-actions">' +
          '<button type="button" class="btn btn-primary" data-vq-mall-tab="toy">🧸 Toy Wishes</button>' +
          '<button type="button" class="btn btn-violet" data-vq-mall-tab="travel">✈️ Dream Trips</button>' +
        '</div></div>';
    }
    return '<div class="shop-note">💡 Show a pending Wish Ticket to your parents. They enter the Parent PIN to confirm it is done. Done tickets get a ✅.</div>' +
      '<div class="ticket-list">' + list.map(c => ticketHTML(c, true)).join('') + '</div>';
  }
  function renderMall() {
    const body = $('#vqMallBody'); if (!body) return;
    const d = E.freshDaily(saved);
    const tabsHtml = MALL_TABS.map(t => {
      let extra = '';
      if (t.key === 'coupons') extra = '<span class="chip-count">' + saved.coupons.length + '</span>';
      else if (t.key === 'pets') extra = '<span class="chip-count">' + D.PETS.filter(p => !saved.pets[p.id]).length + '</span>';
      return '<button type="button" class="chip-btn' + (mallTab === t.key ? ' active' : '') + '" data-vq-mall-tab="' + t.key + '">' + t.label + extra + '</button>';
    }).join('');
    let content = '';
    if (mallTab === 'pets') content = mallPetsHTML();
    else if (mallTab === 'food') content = mallFoodHTML();
    else if (mallTab === 'levelup') content = mallLevelupHTML();
    else if (mallTab === 'toy' || mallTab === 'travel') content = mallRewardsHTML(mallTab);
    else content = mallCouponsHTML();
    const lim = D.DAILY_ROUNDS;
    const mods = D.MODULE_KEYS.map(k => ({ name: D.MODULE_NAMES[k], used: E.moduleRoundsUsed(d, k), total: E.moduleTotalLimit(k) }));
    const allUsed = mods.every(m => m.used >= m.total);
    const modsTxt = mods.map(m => m.name + ' <b>' + m.used + ' / ' + m.total + '</b>').join(' · ');
    const dailyNote = allUsed
      ? '<span class="shop-miss" style="font-size:12.5px">All ' + lim + ' scoring rounds of every mission type are used up for today — points start again tomorrow</span><small>Scoring rounds today: ' + modsTxt + '</small>'
      : '<small>Scoring rounds today (each mission type: its first ' + lim + ' rounds a day earn points): ' + modsTxt + '</small>';
    body.innerHTML =
      '<div class="page-head-row" style="margin-bottom:12px">' +
        '<div><h2 style="font-size:clamp(22px,4vw,30px);font-weight:900">🛍️ Points Shop</h2>' +
        '<p style="color:var(--muted);font-size:14.5px;font-weight:600;margin-top:4px">Points come from real practice! Trade them for pets, food and level-ups — or for real-world wishes and dream trips.</p></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-vq-parent-settings>⚙️ Parent Settings</button>' +
      '</div>' +
      '<div class="mall-head">' +
        '<div class="mall-balance">My Points <b>💎 <span data-vq-points>' + saved.points + '</span></b><small>Earned so far: ' + saved.pointsEarned + '</small>' + dailyNote + '</div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-vq-close>🎯 Back to Practice</button>' +
      '</div>' +
      '<div class="mall-tabs" id="vqMallTabs" role="tablist" aria-label="Shop categories">' + tabsHtml + '</div>' +
      '<div id="vqMallContent">' + content + '</div>' +
      '<div class="vq-back-bottom"><button type="button" class="btn btn-ghost" data-vq-close>← Back</button></div>';
    updateChrome();
  }

  function closeOverlay() { overlay = null; const a = $('#vqPetsPage'), b = $('#vqMallPage'); if (a) a.hidden = true; if (b) b.hidden = true; document.body.classList.remove('modal-open'); refreshView(); }
  function showOverlay(name) {
    overlay = name;
    const a = $('#vqPetsPage'), b = $('#vqMallPage');
    if (a) a.hidden = name !== 'pets';
    if (b) b.hidden = name !== 'mall';
    document.body.classList.add('modal-open');
    document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
    const page = name === 'pets' ? a : b;
    if (page) { try { page.scrollTop = 0; } catch (e) {} }
    if (name === 'pets') renderPets(); else renderMall();
    updateChrome();
  }
  function openPets() { sfx('click'); showOverlay('pets'); }
  function openMall(tab) { if (tab) mallTab = tab; if (!MALL_TABS.some(t => t.key === mallTab)) mallTab = 'pets'; sfx('click'); showOverlay('mall'); }

  function buyFood(foodId) {
    const f = D.FOOD_MAP[foodId]; if (!f) return;
    if (saved.points < f.price) { toast('You need ' + (f.price - saved.points) + ' more points. Play rounds to earn points!', 'bad'); return; }
    saved.points -= f.price;
    saved.food[foodId] = Math.min((saved.food[foodId] || 0) + 1, 999);
    E.save(saved); sfx('pop');
    toast(f.icon + ' ' + f.name + ' +1! You now have ×' + saved.food[foodId] + ' in your bag.');
    notify();
    renderMall();
  }

  /* ---------------- redeem / fulfil / parent ---------------- */
  function pinFail(input, errEl, msg) {
    if (errEl) errEl.textContent = msg;
    if (input) { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); try { input.focus(); input.select(); } catch (e) {} }
    sfx('wrong');
  }
  function openRedeemModal(rewardId) {
    const r = D.REWARD_MAP[rewardId]; if (!r) return;
    if (saved.points < r.cost) { toast('You need ' + (r.cost - saved.points) + ' more points. Play rounds to earn points!', 'bad'); return; }
    const after = saved.points - r.cost;
    openModal('<div class="redeem-modal">' +
      '<div class="redeem-icon" aria-hidden="true">' + r.icon + '</div>' +
      '<h3 class="modal-title" id="vqModalTitle">Redeem “' + esc(r.name) + '”</h3>' +
      '<div class="redeem-cost">Costs <b>💎 ' + r.cost + '</b> · You will have <b>💎 ' + after + '</b> left</div>' +
      '<p class="redeem-desc">' + esc(r.desc) + '</p>' +
      '<p class="redeem-note">This is a real-world wish, so a parent needs to confirm it! You will get a Wish Ticket — show it to your parents.</p>' +
      '<form id="vqPinForm" class="pin-form" autocomplete="off">' +
        '<label class="pin-label" for="vqPinInput">Parent PIN (4 digits)</label>' +
        '<input class="pin-input" id="vqPinInput" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" aria-label="Parent PIN">' +
        '<div class="pin-error" id="vqPinError" role="alert"></div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" data-vq-close-modal>Not Now</button>' +
          '<button type="submit" class="btn btn-primary">Redeem 💎 ' + r.cost + '</button>' +
        '</div>' +
      '</form>' +
    '</div>', { type: 'redeem', rewardId: rewardId });
  }
  function submitPinForm() {
    const m = modalMeta; if (!m) return;
    const input = $('#vqPinInput'), err = $('#vqPinError'); if (!input) return;
    if ((input.value || '').trim() !== saved.parentPin) { pinFail(input, err, 'Wrong PIN. Please ask a parent to enter it!'); return; }
    if (m.type === 'redeem') performRedeem(m.rewardId);
    else if (m.type === 'fulfill') performFulfill(m.couponId);
  }
  function performRedeem(rewardId) {
    const r = D.REWARD_MAP[rewardId]; if (!r) return;
    if (saved.points < r.cost) { toast('You need ' + (r.cost - saved.points) + ' more points. Play rounds to earn points!', 'bad'); closeModal(); return; }
    saved.points -= r.cost;
    const coupon = {
      id: 'c' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      rewardId: r.id, name: r.name, icon: r.icon, cost: r.cost,
      code: E.makeCouponCode(), at: Date.now(), status: 'pending', doneAt: 0
    };
    saved.coupons.unshift(coupon);
    E.save(saved); sfx('win'); launchConfetti();
    notify();
    openModal('<div class="redeem-modal">' +
      '<div class="newpet-title">🎉 Redeemed!</div>' +
      ticketHTML(coupon, false) +
      '<p class="redeem-note">Show this Wish Ticket to your parents — they will help make it come true!</p>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn btn-primary" data-vq-open-mall="coupons">🎫 My Wish Tickets</button>' +
        '<button type="button" class="btn btn-ghost" data-vq-close-modal>Keep Shopping</button>' +
      '</div>' +
    '</div>', { type: 'coupon', couponId: coupon.id });
  }
  function openFulfillModal(couponId) {
    const c = saved.coupons.find(x => x.id === couponId);
    if (!c || c.status === 'done') return;
    openModal('<div class="redeem-modal">' +
      '<div class="redeem-icon" aria-hidden="true">🎫</div>' +
      '<h3 class="modal-title" id="vqModalTitle">Confirm “' + esc(c.name) + '” Is Done</h3>' +
      '<p class="redeem-desc">Parents: has this wish been fulfilled for your child? Confirming marks the ticket as Done.</p>' +
      '<form id="vqPinForm" class="pin-form" autocomplete="off">' +
        '<label class="pin-label" for="vqPinInput">Parent PIN (4 digits)</label>' +
        '<input class="pin-input" id="vqPinInput" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" aria-label="Parent PIN">' +
        '<div class="pin-error" id="vqPinError" role="alert"></div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" data-vq-close-modal>Not Yet</button>' +
          '<button type="submit" class="btn btn-primary">Confirm Done ✅</button>' +
        '</div>' +
      '</form>' +
    '</div>', { type: 'fulfill', couponId: couponId });
  }
  function performFulfill(couponId) {
    const c = saved.coupons.find(x => x.id === couponId);
    if (!c || c.status === 'done') return;
    c.status = 'done'; c.doneAt = Date.now();
    E.save(saved); sfx('win'); launchConfetti();
    notify();
    openModal('<div class="redeem-modal">' +
      '<div class="newpet-title">🎉 Wish Fulfilled!</div>' +
      ticketHTML(c, false) +
      '<p class="redeem-note">We hope your child loves this reward — earned by their own hard work!</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-vq-close-modal data-vq-autofocus>Yay!</button></div>' +
    '</div>', { type: 'coupon', couponId: couponId });
  }
  function openParentModal() {
    const pts = saved.points;
    openModal('<div class="redeem-modal">' +
      '<div class="redeem-icon" aria-hidden="true">⚙️</div>' +
      '<h3 class="modal-title" id="vqModalTitle">Parent Settings</h3>' +
      '<p class="redeem-note">For parents only. The Parent PIN is needed to redeem Toy Wishes and Dream Trips, to confirm that a wish is done, and to change points or the PIN. It is stored only in this browser on this device.</p>' +
      '<div class="parent-sec">' +
        '<div class="parent-sec-title">💎 Set Points</div>' +
        '<div class="parent-cur">Current balance: <b>💎 <span id="vqPpCurrent">' + pts + '</span> points</b></div>' +
        '<div class="pp-quick">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vq-pp-add="100">+100</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vq-pp-add="500">+500</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vq-pp-add="1000">+1000</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vq-pp-add="-100">−100</button>' +
        '</div>' +
        '<form id="vqPointsForm" class="pin-form" autocomplete="off">' +
          '<label class="pin-label" for="vqPpInput">New balance (0–999999)</label>' +
          '<input class="pin-input pp-num" id="vqPpInput" type="number" inputmode="numeric" min="0" max="999999" step="1" value="' + pts + '">' +
          '<label class="pin-label" for="vqPpPin" style="margin-top:10px">Current PIN (4 digits)</label>' +
          '<input class="pin-input" id="vqPpPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off">' +
          '<div class="pin-error" id="vqPpError" role="alert"></div>' +
          '<div class="modal-actions"><button type="submit" class="btn btn-primary">Save Points</button></div>' +
        '</form>' +
      '</div>' +
      '<div class="parent-sec">' +
        '<div class="parent-sec-title">🔑 Change Parent PIN</div>' +
        '<form id="vqPinChangeForm" class="pin-form" autocomplete="off">' +
          '<label class="pin-label" for="vqPinOld">Current PIN</label>' +
          '<input class="pin-input" id="vqPinOld" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off">' +
          '<label class="pin-label" for="vqPinNew" style="margin-top:10px">New PIN (4 digits)</label>' +
          '<input class="pin-input" id="vqPinNew" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off">' +
          '<label class="pin-label" for="vqPinNew2" style="margin-top:10px">Repeat New PIN</label>' +
          '<input class="pin-input" id="vqPinNew2" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off">' +
          '<div class="pin-error" id="vqPinError2" role="alert"></div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="btn btn-ghost" data-vq-close-modal>Cancel</button>' +
            '<button type="submit" class="btn btn-primary">Save New PIN</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</div>', { type: 'parent' });
  }
  function submitPointsForm() {
    const numEl = $('#vqPpInput'), pinEl = $('#vqPpPin'), err = $('#vqPpError');
    if (!numEl || !pinEl) return;
    const raw = String(numEl.value == null ? '' : numEl.value).trim();
    const n = Number(raw);
    if (raw === '' || !Number.isFinite(n) || Math.floor(n) !== n || n < 0 || n > 999999) { pinFail(numEl, err, 'Points must be a whole number from 0 to 999999.'); return; }
    if ((pinEl.value || '').trim() !== saved.parentPin) { pinFail(pinEl, err, 'Current PIN is wrong. Try again.'); return; }
    const oldPts = saved.points;
    saved.points = n;
    if (n > oldPts) saved.pointsEarned += (n - oldPts);
    else saved.pointsEarned = Math.max(n, saved.pointsEarned - (oldPts - n));
    E.save(saved); sfx('win');
    notify();
    let extra = '';
    if (n > oldPts) extra = ' Added ' + (n - oldPts) + ' points.';
    else if (n < oldPts) extra = ' Took away ' + (oldPts - n) + ' points.';
    openModal('<div class="redeem-modal">' +
      '<div class="redeem-icon" aria-hidden="true">✅</div>' +
      '<h3 class="modal-title" id="vqModalTitle">Points Saved</h3>' +
      '<p class="redeem-desc">The new balance is <b>💎 ' + n + ' points</b>.' + extra + '</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-vq-close-modal data-vq-autofocus>OK</button></div>' +
    '</div>', { type: 'info' });
  }
  function submitPinChange() {
    const oldEl = $('#vqPinOld'), n1El = $('#vqPinNew'), n2El = $('#vqPinNew2'), err = $('#vqPinError2');
    if (!oldEl || !n1El || !n2El) return;
    const oldV = (oldEl.value || '').trim(), n1 = (n1El.value || '').trim(), n2 = (n2El.value || '').trim();
    if (oldV !== saved.parentPin) { pinFail(oldEl, err, 'Current PIN is wrong. Try again.'); return; }
    if (!/^\d{4}$/.test(n1)) { pinFail(n1El, err, 'The new PIN must be 4 digits.'); return; }
    if (n1 !== n2) { pinFail(n2El, err, 'The two new PINs do not match.'); return; }
    saved.parentPin = n1; E.save(saved); sfx('win');
    openModal('<div class="redeem-modal">' +
      '<div class="redeem-icon" aria-hidden="true">✅</div>' +
      '<h3 class="modal-title" id="vqModalTitle">Parent PIN Updated</h3>' +
      '<p class="redeem-desc">The new PIN is saved. Do not forget it!</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-vq-close-modal data-vq-autofocus>OK</button></div>' +
    '</div>', { type: 'info' });
  }

  /* ---------------- gift ---------------- */
  function grantGiftIfNeeded() {
    if (saved.gifted) return false;
    saved.gifted = true;
    if (!saved.pets[D.STARTER_PET_ID]) saved.pets[D.STARTER_PET_ID] = { level: 1, exp: 0, ownedAt: Date.now() };
    if (!saved.activePet || !saved.pets[saved.activePet]) saved.activePet = D.STARTER_PET_ID;
    saved.food.cookie = Math.min((saved.food.cookie || 0) + 2, 999);
    saved.points += 30; saved.pointsEarned += 30;
    E.save(saved);
    return true;
  }
  function openGiftModal() {
    const pet = D.PET_MAP[D.STARTER_PET_ID], cat = D.CATEGORIES[pet.cat], rar = D.RARITY[pet.rarity];
    openModal('<div class="pet-modal" style="--cc:' + cat.color + ';--ct:' + cat.tint + ';--rc:' + rar.color + ';--rb:' + rar.bg + '">' +
      '<div class="newpet-title">🎁 Welcome Gift!</div>' +
      '<div class="pet-hero">' + petPortraitHTML(pet, 1, 'big') +
        '<div class="pet-hero-name">' + esc(pet.name) + '</div>' +
        '<div class="pet-hero-stage">Starts at Lv.1 · <b>' + esc(D.petStage(pet.id, 1).name) + '</b></div>' +
        '<div class="pet-meta"><span class="cat-pill">' + cat.icon + ' ' + cat.name + '</span>' +
          '<span class="rar-pill">' + rar.name + ' ' + '★'.repeat(pet.rarity) + '</span>' +
          '<span class="active-tag">⭐ Your First Pet</span></div>' +
        '<p class="pet-desc">' + esc(pet.desc) + '</p>' +
      '</div>' +
      '<div class="gift-items"><span>💎 30 Points</span><span>🍪 Energy Cookie ×2</span></div>' +
      '<p class="redeem-note">Answer questions to earn points: feed your pet to evolve it through ' + D.MAX_PET_LEVEL + ' forms, adopt more buddies — or trade points for real toys and trips!</p>' +
      '<div class="modal-actions"><button type="button" class="btn btn-primary" data-vq-close-modal data-vq-autofocus>Awesome — Let\'s Go!</button></div>' +
    '</div>', { type: 'gift' });
  }
  function maybeGift() {
    const g = grantGiftIfNeeded();
    notify();
    if (g) { sfx('pop'); openGiftModal(); }
    return g;
  }

  /* ---------------- result helpers ---------------- */
  function challengeBoxHTML(p) {
    const base = p.basePrize || 50;
    let rows = '';
    if (p.perfect) {
      const extra = Math.max(0, p.reward - base);
      rows += '<div class="rp-row good"><span>🏆 All ' + p.total + ' correct — challenge prize</span><span>+' + base + '</span></div>';
      if (extra > 0) rows += '<div class="rp-row good"><span>🔥 Perfect streak ×' + p.streak + ' bonus</span><span>+' + extra + '</span></div>';
    } else {
      rows += '<div class="rp-row warn"><span>🏆 Prize needs all ' + p.total + ' correct (you got ' + p.correct + ' / ' + p.total + ')</span><span>+0</span></div>';
    }
    let note = '';
    if (p.perfect) {
      note += '<div class="rp-note good">Challenge prizes never use up any mission\'s ' + p.roundsLimit + ' daily scoring rounds!</div>';
      if (p.nextReward > p.reward) note += '<div class="rp-note">Next perfect challenge in a row: <b>+' + p.nextReward + '</b>! Keep the streak going!</div>';
      else note += '<div class="rp-note">Top prize reached! Each perfect challenge now pays <b>+' + p.nextReward + '</b>.</div>';
    } else {
      note += '<div class="rp-note bad">No prize this time — the challenge prize needs ALL ' + p.total + ' answers correct. Check the ones you missed and try again!</div>';
      if (p.prevStreak > 0) note += '<div class="rp-note warn">Your perfect streak of ' + p.prevStreak + ' ended, so the next perfect challenge starts again at +' + base + '.</div>';
    }
    return '<div class="result-points challenge">' +
      '<div class="rp-head"><span>💎 Challenge prize</span><b>+' + p.gain + '</b></div>' +
      '<div class="rp-rows">' + rows + '</div>' + note +
      '<div class="rp-foot">You now have <b>💎 ' + p.balance + '</b> points · Challenge prizes do not use any mission\'s ' + p.roundsLimit + ' daily scoring rounds</div>' +
    '</div>';
  }
  function pointsBoxHTML(p) {
    if (!p) return '';
    if (p.challenge) return challengeBoxHTML(p);
    const pct = Math.round((p.acc || 0) * 100);
    const multTxt = p.mult === 0 ? '× 0' : '× ' + p.mult;
    let rows = '';
    rows += '<div class="rp-row' + (p.mult < 1 ? ' warn' : '') + '"><span>Correct answers · accuracy ' + pct + '% ' + multTxt + '</span><span>+' + p.baseAdj + '</span></div>';
    rows += '<div class="rp-row"><span>⭐ Star bonus</span><span>+' + p.starBonus + '</span></div>';
    if (p.perfectBonus) rows += '<div class="rp-row"><span>🎯 Perfect bonus</span><span>+' + p.perfectBonus + '</span></div>';
    if (p.streakBonus) rows += '<div class="rp-row"><span>🔥 Streak bonus</span><span>+' + p.streakBonus + '</span></div>';
    const tn = p.roundTypeName || 'this mission';
    if (p.capped > 0) rows += '<div class="rp-row warn"><span>Daily scoring rounds · only the first ' + p.roundsLimit + ' rounds of each mission type a day earn points</span><span>−' + p.capped + '</span></div>';
    let note = '';
    if (p.mult === 0) note += '<div class="rp-note bad">Accuracy under 60%: no points this round.' + (p.noRoundsLeft ? '' : ' Careful — this round still uses 1 of today\'s ' + p.roundsLimit + ' scoring rounds for ' + tn + '!') + '</div>';
    if (p.noRoundsLeft) note += '<div class="rp-note warn">You have already used all ' + p.roundsLimit + ' scoring rounds for ' + tn + ' today. Other missions still earn points — and practice still earns stars and works on your Mistake Book! Points start again tomorrow!</div>';
    return '<div class="result-points">' +
      '<div class="rp-head"><span>💎 Points earned this round</span><b>+' + p.gain + '</b></div>' +
      '<div class="rp-rows">' + rows + '</div>' + note +
      '<div class="rp-foot">You now have <b>💎 ' + p.balance + '</b> points · Scoring rounds today (' + tn + '): ' + p.roundsAfter + ' / ' + p.roundsLimit + '</div>' +
    '</div>';
  }
  function resultPetHTML(acc, opts) {
    const info = activePetInfo(); if (!info) return '';
    const ch = !!(opts && opts.challenge);
    let line;
    if (ch) {
      if (acc === 1) line = 'A perfect challenge! You are my champion!';
      else line = "So close! A challenge needs every answer right. Let's check the misses and try again!";
    } else if (acc === 1) line = 'A perfect score! You are my hero!';
    else if (acc >= 0.7) line = 'Awesome! We earned points — keep going!';
    else if (acc >= 0.5) line = "Not bad! Let's go for three stars next time!";
    else line = "Don't worry — let's try again together. We've got this!";
    return '<div class="result-pet">' + petAvaHTML(info.pet, info.prog.level, 'mid') +
      '<div class="result-pet-bubble"><b>' + esc(info.pet.name) + '</b><span>' + line + '</span></div></div>';
  }

  /* ---------------- settle round ---------------- */
  function settleRound(opts) {
    opts = Object.assign({}, opts, { module: (opts && opts.module) || currentModule || 'past' });
    const p = E.settleRound(saved, opts);
    E.save(saved);
    E.freshDaily(saved);
    updateChrome();
    return p;
  }
  function settleChallenge(opts) {
    const p = E.settleChallenge(saved, opts);
    E.save(saved);
    E.freshDaily(saved);
    updateChrome();
    return p;
  }
  function save() { E.save(saved); updateChrome(); }

  /* ---------------- init & events ---------------- */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const say = target.closest('[data-vq-say]');
      if (say) { e.preventDefault(); speak(say.getAttribute('data-vq-say') || ''); return; }
      if (target.closest('[data-vq-sound]')) { toggleSound(); return; }
      if (target.closest('[data-vq-close]')) { sfx('click'); closeOverlay(); return; }
      const om = target.closest('[data-vq-open-mall]');
      if (om) { openMall(om.getAttribute('data-vq-open-mall') || null); return; }
      if (target.closest('[data-vq-open-pets]')) { openPets(); return; }
      if (target.closest('[data-vq-close-modal]')) { sfx('click'); closeModal(); return; }
      const mt = target.closest('[data-vq-mall-tab]');
      if (mt) { sfx('click'); mallTab = mt.getAttribute('data-vq-mall-tab'); if (overlay === 'mall') { renderMall(); const pg = $('#vqMallPage'); if (pg) pg.scrollTop = 0; } else { openMall(mallTab); } return; }
      const op = target.closest('[data-vq-open-pet]'); if (op) { sfx('click'); openPetModal(op.getAttribute('data-vq-open-pet')); return; }
      const sa = target.closest('[data-vq-set-active]'); if (sa) { setActivePet(sa.getAttribute('data-vq-set-active')); return; }
      const fd = target.closest('[data-vq-feed]'); if (fd) { const parts = fd.getAttribute('data-vq-feed').split('|'); feedPet(parts[0], parts[1]); return; }
      const lu = target.closest('[data-vq-levelup-pet]'); if (lu) { levelUpWithPoints(lu.getAttribute('data-vq-levelup-pet')); return; }
      const bp = target.closest('[data-vq-buy-pet]'); if (bp) { buyPet(bp.getAttribute('data-vq-buy-pet')); return; }
      const bf = target.closest('[data-vq-buy-food]'); if (bf) { buyFood(bf.getAttribute('data-vq-buy-food')); return; }
      const rd = target.closest('[data-vq-redeem]'); if (rd) { sfx('click'); openRedeemModal(rd.getAttribute('data-vq-redeem')); return; }
      const fl = target.closest('[data-vq-fulfill]'); if (fl) { sfx('click'); openFulfillModal(fl.getAttribute('data-vq-fulfill')); return; }
      if (target.closest('[data-vq-parent-settings]')) { sfx('click'); openParentModal(); return; }
      const pa = target.closest('[data-vq-pp-add]');
      if (pa) {
        const inp = $('#vqPpInput');
        if (inp) { let cur = parseInt(inp.value, 10); if (!Number.isFinite(cur)) cur = 0; cur = Math.max(0, Math.min(999999, cur + parseInt(pa.getAttribute('data-vq-pp-add'), 10))); inp.value = cur; sfx('click'); }
        return;
      }
    });
    document.addEventListener('submit', function (e) {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.id === 'vqPinForm') { e.preventDefault(); submitPinForm(); }
      else if (form.id === 'vqPinChangeForm') { e.preventDefault(); submitPinChange(); }
      else if (form.id === 'vqPointsForm') { e.preventDefault(); submitPointsForm(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modalMeta) closeModal(); });
  }

  function injectDom() {
    if (built) return;
    built = true;
    const html =
      '<div class="modal-layer" id="vqModalLayer" hidden>' +
        '<div class="modal-backdrop" data-vq-close-modal></div>' +
        '<div class="modal" id="vqModalBox" role="dialog" aria-modal="true" tabindex="-1">' +
          '<button type="button" class="modal-close" data-vq-close-modal aria-label="Close">✕</button>' +
          '<div id="vqModalBody"></div>' +
        '</div>' +
      '</div>' +
      '<div class="toast-wrap" id="vqToastWrap" aria-live="polite"></div>' +
      '<div class="confetti-layer" id="vqConfetti" aria-hidden="true"></div>' +
      '<div class="vq-page" id="vqPetsPage" hidden>' +
        '<div class="vq-page-top"><div class="vq-page-top-inner">' +
          '<button type="button" class="btn btn-ghost btn-back" data-vq-close>← Back</button>' +
          '<div class="vq-page-title">🐾 Pet Park</div>' +
          '<span class="points-pill" aria-label="Points">💎 <b data-vq-points>0</b></span>' +
        '</div></div>' +
        '<div class="vq-page-inner" id="vqPetsBody"></div>' +
      '</div>' +
      '<div class="vq-page" id="vqMallPage" hidden>' +
        '<div class="vq-page-top"><div class="vq-page-top-inner">' +
          '<button type="button" class="btn btn-ghost btn-back" data-vq-close>← Back</button>' +
          '<div class="vq-page-title">🛍️ Points Shop</div>' +
          '<span class="points-pill" aria-label="Points">💎 <b data-vq-points>0</b></span>' +
        '</div></div>' +
        '<div class="vq-page-inner" id="vqMallBody"></div>' +
      '</div>';
    document.body.insertAdjacentHTML('beforeend', html);
  }

  function init(opts) {
    onChange = (opts && opts.onChange) || null;
    currentModule = (opts && opts.module) || null;
    injectDom();
    bindEvents();
    notify();
  }

  window.VQ = {
    saved: saved, DATA: D, ECON: E,
    init: init, notify: notify, save: save, updateChrome: updateChrome,
    speak: speak, sfx: sfx, toast: toast, launchConfetti: launchConfetti,
    settleRound: settleRound, settleChallenge: settleChallenge, pointsBoxHTML: pointsBoxHTML, resultPetHTML: resultPetHTML,
    CHALLENGE: D.CHALLENGE, challengeReward: E.challengeReward,
    petAvaHTML: petAvaHTML, petPortraitHTML: petPortraitHTML, activePetInfo: activePetInfo, renderPetStrip: renderPetStrip,
    openPets: openPets, openMall: openMall, closeOverlay: closeOverlay,
    openModal: openModal, closeModal: closeModal,
    maybeGift: maybeGift, getOverlay: function () { return overlay; }
  };
})();
