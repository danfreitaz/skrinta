/* ==========================================================
   Skrinta · app
   ========================================================== */
(function () {
  'use strict';

  const ROOMS = {
    pergaminho: { name: 'Pergaminho', title: 'Título da obra', body: 'Era uma vez…', words: ['palavra', 'palavras'] },
    orbita:     { name: 'Órbita',     title: 'Identificação do registro', body: '> registro iniciado. Comece a transmitir…', words: ['palavra', 'palavras'] },
    retro:      { name: 'Retrô',      title: 'SEM_TITULO.TXT', body: 'C:\\> digite sua história_', words: ['PALAVRA', 'PALAVRAS'] }
  };
  const DOC_KEY = 'skrinta:doc';
  const PREF_KEY = 'skrinta:prefs';

  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const home = $('#home'), room = $('#room');
  const titleEl = $('#title'), textEl = $('#body');
  const statusEl = $('#status'), countEl = $('#count'), posEl = $('#pos');
  const btnSound = $('#btnSound'), btnSettings = $('#btnSettings'), btnExport = $('#btnExport');
  const settings = $('#settings'), volumeEl = $('#volume');
  const motionBoxes = document.querySelectorAll('.js-motion');

  /* ---------------- Armazenamento ---------------- */
  const store = {
    get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  };

  const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefs = Object.assign({ sound: true, volume: 0.6, reducedMotion: systemReduced, lastRoom: null }, store.get(PREF_KEY, {}));
  const doc = Object.assign({ title: '', body: '', updated: null }, store.get(DOC_KEY, {}));
  const savePrefs = () => store.set(PREF_KEY, prefs);

  titleEl.value = doc.title;
  textEl.value = doc.body;

  /* ---------------- Preferências ---------------- */
  function applyMotion() {
    document.documentElement.dataset.motion = prefs.reducedMotion ? 'reduced' : 'full';
    motionBoxes.forEach((b) => { b.checked = prefs.reducedMotion; });
  }
  function applySound() {
    btnSound.setAttribute('aria-pressed', String(prefs.sound));
    btnSound.title = prefs.sound ? 'Som ligado (clique para silenciar)' : 'Som desligado (clique para ligar)';
    btnSound.querySelector('.tb-label').textContent = prefs.sound ? 'Som' : 'Mudo';
    volumeEl.value = prefs.volume;
    SkrintaSound.setVolume(prefs.sound ? prefs.volume : 0);
  }
  motionBoxes.forEach((b) => b.addEventListener('change', () => {
    prefs.reducedMotion = b.checked; applyMotion(); savePrefs();
  }));
  btnSound.addEventListener('click', () => {
    prefs.sound = !prefs.sound;
    if (prefs.sound && prefs.volume < 0.05) prefs.volume = 0.6;
    applySound(); savePrefs();
    if (prefs.sound) { SkrintaSound.unlock(); playFor('key'); }
  });
  volumeEl.addEventListener('input', () => {
    prefs.volume = parseFloat(volumeEl.value);
    prefs.sound = prefs.volume > 0;
    applySound(); savePrefs();
  });
  volumeEl.addEventListener('change', () => playFor('key'));

  btnSettings.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = settings.hidden;
    settings.hidden = !open;
    btnSettings.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!settings.hidden && !settings.contains(e.target)) {
      settings.hidden = true; btnSettings.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settings.hidden) {
      settings.hidden = true; btnSettings.setAttribute('aria-expanded', 'false'); btnSettings.focus();
    }
  });

  /* ---------------- Salvamento ---------------- */
  let saveTimer = null;
  function setStatus(txt) { statusEl.textContent = txt; }
  function scheduleSave() {
    setStatus('Salvando…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 450);
  }
  function saveNow() {
    clearTimeout(saveTimer);
    doc.title = titleEl.value; doc.body = textEl.value; doc.updated = Date.now();
    setStatus(store.set(DOC_KEY, doc) ? 'Salvo' : 'Não foi possível salvar');
  }
  window.addEventListener('beforeunload', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

  /* ---------------- Folha que cresce ---------------- */
  function autoGrow(full = true) {
    // ao escrever só cresce (barato); ao apagar ou trocar de sala, remede tudo
    if (!full) {
      if (textEl.scrollHeight > textEl.clientHeight) textEl.style.height = textEl.scrollHeight + 'px';
      return;
    }
    const y = window.scrollY;
    textEl.style.height = 'auto';
    textEl.style.height = textEl.scrollHeight + 'px';
    window.scrollTo(0, y);
  }
  function keepCaretInView() {
    // ao escrever no fim do texto, a última linha fica confortável na tela
    if (textEl.selectionEnd < textEl.value.length - 1) return;
    const r = textEl.getBoundingClientRect();
    const limit = window.innerHeight * (window.innerWidth < 760 ? 0.5 : 0.68);
    const over = r.bottom - limit;
    if (over > 0) window.scrollBy(0, over);
  }

  function updateCount() {
    const n = (textEl.value.trim().match(/\S+/g) || []).length;
    const w = ROOMS[current]?.words || ['palavra', 'palavras'];
    countEl.textContent = `${n.toLocaleString('pt-BR')} ${n === 1 ? w[0] : w[1]}`;
    if (current === 'retro') {
      const before = textEl.value.slice(0, textEl.selectionStart);
      const lines = before.split('\n');
      posEl.textContent = `LN ${lines.length}  COL ${lines[lines.length - 1].length + 1}`;
    }
  }

  /* ---------------- Sons e digitação ---------------- */
  let current = null;
  function playFor(kind) { if (current && prefs.sound) SkrintaSound.play(current, kind); }

  function kindOf(e) {
    const t = e.inputType || '';
    if (t === 'insertLineBreak' || t === 'insertParagraph') return 'enter';
    if (t.startsWith('delete')) return 'del';
    if (t === 'insertText' || t === 'insertReplacementText') {
      if (e.data === '\n') return 'enter';
      if (e.data && /^\s+$/.test(e.data)) return 'space';
      return 'key';
    }
    if (t === 'insertCompositionText' || t === 'insertFromPaste' || t === 'insertFromDrop') return 'key';
    return null;
  }

  let typingTimer = null, pulseTimer = null;
  function typingFeedback() {
    body.classList.add('is-typing');
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => body.classList.remove('is-typing'), 2200);
    if (current === 'orbita' && !prefs.reducedMotion) {
      body.classList.add('key-pulse');
      clearTimeout(pulseTimer);
      pulseTimer = setTimeout(() => body.classList.remove('key-pulse'), 90);
    }
  }
  document.addEventListener('mousemove', () => body.classList.remove('is-typing'), { passive: true });

  let lastKind = null;
  [titleEl, textEl].forEach((el) => {
    el.addEventListener('beforeinput', (e) => {
      lastKind = kindOf(e);
      if (lastKind) playFor(lastKind);
    });
    el.addEventListener('input', () => {
      if (el === textEl) { autoGrow(lastKind === 'del' || lastKind === null); keepCaretInView(); }
      updateCount(); typingFeedback(); scheduleSave();
    });
  });
  textEl.addEventListener('keyup', updateCount);
  textEl.addEventListener('click', updateCount);

  // Enter no título leva para o texto
  titleEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault(); playFor('enter');
      textEl.focus(); textEl.setSelectionRange(0, 0);
    }
  });
  textEl.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Tab insere recuo em vez de sair da folha
      e.preventDefault();
      document.execCommand('insertText', false, '\t');
    }
  });

  /* ---------------- Exportar .txt ---------------- */
  btnExport.addEventListener('click', () => {
    saveNow();
    const t = titleEl.value.trim();
    const content = (t ? t + '\n\n' : '') + textEl.value;
    const slug = (t || 'sem-titulo')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 60) || 'sem-titulo';
    const blob = new Blob([content.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = slug + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    setStatus('Exportado');
  });

  /* ---------------- HUD da Órbita ---------------- */
  const hud = {};
  document.querySelectorAll('[data-hud]').forEach((el) => (hud[el.dataset.hud] ||= []).push(el));
  const base = { lat: 23.441, lon: 118.02, vel: 7.66, alt: 408 };
  setInterval(() => {
    if (current !== 'orbita') return;
    const d = new Date();
    const clock = d.toTimeString().slice(0, 8);
    (hud.clock || []).forEach((el) => (el.textContent = clock));
    base.lat = (base.lat + r(-0.02, 0.05)); base.lon = (base.lon + r(0.03, 0.08)) % 180;
    set('lat', base.lat.toFixed(3)); set('lon', base.lon.toFixed(2));
    set('vel', (7.66 + r(-0.01, 0.01)).toFixed(2)); set('alt', Math.round(408 + r(-1, 1)));
    function set(k, v) { (hud[k] || []).forEach((el) => (el.textContent = v)); }
  }, 1000);
  function r(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- Navegação ---------------- */
  function updateResume() {
    const resume = $('#resume');
    const has = (doc.title || doc.body).trim().length > 0;
    resume.hidden = !has;
    if (!has) return;
    const to = prefs.lastRoom && ROOMS[prefs.lastRoom] ? prefs.lastRoom : 'pergaminho';
    resume.href = '#/' + to;
    $('#resumeTitle').textContent = doc.title.trim() || 'Sem título';
    const n = (doc.body.trim().match(/\S+/g) || []).length;
    const when = doc.updated ? new Date(doc.updated).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    $('#resumeMeta').textContent = `${n.toLocaleString('pt-BR')} ${n === 1 ? 'palavra' : 'palavras'} · na sala ${ROOMS[to].name}${when ? ' · ' + when : ''}`;
  }

  function showHome() {
    if (current) saveNow();
    current = null;
    body.dataset.room = 'home';
    room.hidden = true; home.hidden = false;
    document.title = 'Skrinta · escrita imersiva';
    updateResume();
    window.scrollTo(0, 0);
  }

  function enterRoom(id) {
    const fromRoom = current;
    const ratio = fromRoom ? window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) : 0;
    const swap = () => {
      current = id;
      body.dataset.room = id;
      home.hidden = true; room.hidden = false;
      titleEl.placeholder = ROOMS[id].title;
      textEl.placeholder = ROOMS[id].body;
      document.querySelectorAll('.tb-room').forEach((a) =>
        a.dataset.room === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      document.title = `${ROOMS[id].name} · Skrinta`;
      prefs.lastRoom = id; savePrefs();
      setStatus(doc.updated ? 'Salvo' : '');
      autoGrow(); updateCount();
      const max = document.documentElement.scrollHeight - innerHeight;
      window.scrollTo(0, fromRoom ? ratio * max : 0);
      if (document.fonts) document.fonts.ready.then(autoGrow);
    };
    if (fromRoom && fromRoom !== id && !prefs.reducedMotion) {
      body.classList.add('is-switching');
      setTimeout(() => { swap(); requestAnimationFrame(() => body.classList.remove('is-switching')); }, 260);
    } else {
      swap();
    }
    if (!fromRoom && matchMedia('(pointer: fine)').matches) {
      setTimeout(() => { const el = titleEl.value ? textEl : titleEl;
        el.focus({ preventScroll: true });
        el.setSelectionRange(el.value.length, el.value.length); }, 60);
    }
  }

  function route() {
    const id = location.hash.replace(/^#\/?/, '');
    settings.hidden = true;
    if (ROOMS[id]) enterRoom(id); else showHome();
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => { if (current) autoGrow(); });

  applyMotion();
  applySound();
  route();
})();
