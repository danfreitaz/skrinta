/* ==========================================================
   Skrita · app
   ========================================================== */
(function () {
  'use strict';

  const ROOMS = {
    pergaminho: { name: 'Pergaminho', title: 'Título da obra', body: 'Era uma vez…', words: ['palavra', 'palavras'] },
    orbita:     { name: 'Órbita',     title: 'Nome do registro', body: '> registro iniciado. Comece a transmitir…', words: ['palavra', 'palavras'] },
    retro:      { name: 'Retrô',      title: 'SEM_TITULO.TXT', body: 'C:\\> digite sua história_', words: ['PALAVRA', 'PALAVRAS'] },
    escritorio: { name: 'Escritório', title: 'Sem título', body: 'Pegue um café e comece a escrever…', words: ['palavra', 'palavras'] },
    meu:        { name: 'Meu Ambiente', title: 'Título', body: 'Do seu jeito. Comece a escrever…', words: ['palavra', 'palavras'] }
  };
  /* cada sala pronta tem sua família de teclas e seu ambiente; o Meu Ambiente escolhe os seus */
  const ROOM_SOUND = { pergaminho: 'lareira', orbita: 'nave', retro: 'ventoinha', escritorio: 'cafeteria' };

  /* ---------------- Meu Ambiente: catálogo ---------------- */
  const PLATS = [
    { id: 'pergaminho', name: 'Pergaminho',         preset: { font: 'garamond', keys: 'pergaminho', amb: 'lareira' } },
    { id: 'maquina',    name: 'Máquina de escrever', preset: { font: 'courier', keys: 'maquina', amb: 'chuva' } },
    { id: 'papel',      name: 'Papel',              preset: { font: 'caveat', keys: 'lapis', amb: 'biblioteca' } },
    { id: 'terminal',   name: 'Terminal',           preset: { font: 'plex', keys: 'retro', amb: 'ventoinha' } },
    { id: 'computador', name: 'Computador',         preset: { font: 'calibri', keys: 'membrana', amb: 'ventoinha' } },
    { id: 'holograma',  name: 'Holograma',          preset: { font: 'plex', keys: 'orbita', amb: 'nave' } },
    { id: 'caderno',    name: 'Caderno',        preset: { font: 'kalam', keys: 'caneta', amb: 'janela' } },
    { id: 'lousa',      name: 'Lousa',          preset: { font: 'patrick', keys: 'giz-macio', amb: 'sala-vazia' } },
    { id: 'leitor',     name: 'Leitor digital', preset: { font: 'literata', keys: 'toque', amb: 'ruido-marrom' } },
    { id: 'crt',       name: 'CRT',            preset: { font: 'fixedsys', keys: 'teclas-crt', amb: 'tubo-crt' } },
    { id: 'horror',    name: 'Horror',         preset: { font: 'garamond', keys: 'ecos-cripta', amb: 'cemiterio' } },
    { id: 'fofo',      name: 'Fofo',           preset: { font: 'nunito', keys: 'pipoca', amb: 'caixinha' } },
    { id: 'pedra',     name: 'Pedra',          preset: { font: 'caesar-dressing', keys: 'cinzel', amb: 'abrigo-rochoso' } },
    { id: 'messenger', name: 'Messenger',      preset: { font: 'inter', keys: 'toques-chat', amb: 'sala-mensagens' } },
    { id: 'jornal',    name: 'Jornal',         preset: { font: 'newsreader', keys: 'redacao', amb: 'imprensa' } }
  ];
  const FONTS = [
    { id: 'fixedsys',  name: 'Fixedsys',        css: "'Fixedsys Excelsior', Fixedsys, monospace" },
    { id: 'georgia',   name: 'Georgia',         css: "Georgia, Gelasio, serif", gf: 'Gelasio:ital,wght@0,400;0,700;1,400' },
    { id: 'garamond',  name: 'Garamond',        css: "'EB Garamond', Garamond, serif" },
    { id: 'tahoma',    name: 'Tahoma',          css: "Tahoma, Verdana, 'DejaVu Sans', sans-serif" },
    { id: 'comic',     name: 'Comic Sans',      css: "'Comic Sans MS', 'Comic Neue', 'Chalkboard SE', cursive", gf: 'Comic+Neue:wght@400;700' },
    { id: 'arial',     name: 'Arial',           css: "Arial, Arimo, Helvetica, sans-serif", gf: 'Arimo:wght@400;700' },
    { id: 'times',     name: 'Times New Roman', css: "'Times New Roman', Tinos, Times, serif", gf: 'Tinos:ital,wght@0,400;0,700;1,400' },
    { id: 'calibri',   name: 'Calibri',         css: "Calibri, Carlito, 'Segoe UI', sans-serif", gf: 'Carlito:wght@400;700' },
    { id: 'courier',   name: 'Courier New',     css: "'Courier New', 'Courier Prime', Courier, monospace", gf: 'Courier+Prime:ital,wght@0,400;0,700;1,400' },
    { id: 'elite',     name: 'Special Elite',   css: "'Special Elite', 'Courier New', monospace", gf: 'Special+Elite' },
    { id: 'inter',     name: 'Inter',           css: "Inter, system-ui, sans-serif" },
    { id: 'newsreader',name: 'Newsreader',      css: "Newsreader, Georgia, serif" },
    { id: 'lora',      name: 'Lora',            css: "Lora, Georgia, serif", gf: 'Lora:ital,wght@0,400;0,700;1,400' },
    { id: 'merri',     name: 'Merriweather',    css: "Merriweather, Georgia, serif", gf: 'Merriweather:ital,wght@0,400;0,700;1,400' },
    { id: 'playfair',  name: 'Playfair Display',css: "'Playfair Display', Georgia, serif", gf: 'Playfair+Display:ital,wght@0,400;0,700;1,400' },
    { id: 'plex',      name: 'IBM Plex Mono',   css: "'IBM Plex Mono', monospace" },
    { id: 'vt323',     name: 'VT323',           css: "VT323, monospace" },
    { id: 'caveat',    name: 'Caveat (à mão)',  css: "Caveat, cursive" },
    { id: 'kalam',     name: 'Kalam',          css: "Kalam, Caveat, cursive", gf: 'Kalam:wght@400;700' },
    { id: 'patrick',   name: 'Patrick Hand',   css: "'Patrick Hand', Caveat, cursive", gf: 'Patrick+Hand' },
    { id: 'literata',  name: 'Literata',       css: "Literata, Georgia, serif", gf: 'Literata:wght@400;700' },
    { id: 'nunito',    name: 'Nunito',         css: "Nunito, system-ui, sans-serif", gf: 'Nunito:wght@400;700' },
    { id: 'alegreya',  name: 'Alegreya',       css: "Alegreya, Georgia, serif", gf: 'Alegreya:wght@400;700' },
    { id: 'caesar-dressing', name: 'Caesar Dressing', css: "'Caesar Dressing', sans-serif", gf: 'Caesar+Dressing' }
  ];
  const KEYSETS = [
    { id: 'maquina', name: 'Máquina de escrever' }, { id: 'retro', name: 'Teclado mecânico' },
    { id: 'escritorio', name: 'Laptop macio' },      { id: 'membrana', name: 'Membrana abafada' },
    { id: 'pergaminho', name: 'Pena no papel' },     { id: 'lapis', name: 'Lápis' },
    { id: 'giz', name: 'Giz na lousa' },             { id: 'orbita', name: 'Pulsos digitais' },
    { id: 'piano', name: 'Piano' },                  { id: 'bolhas', name: "Gotas d'água" },
    { id: 'caneta', name: 'Caneta tinteiro' },       { id: 'giz-macio', name: 'Giz macio' },
    { id: 'toque', name: 'Toque na tela' },
    { id: 'teclas-crt', name: 'Teclado de terminal' }, { id: 'ecos-cripta', name: 'Ecos da cripta' },
    { id: 'pipoca', name: 'Estalinhos de bolha' }, { id: 'cinzel', name: 'Cinzel na pedra' },
    { id: 'toques-chat', name: 'Toques de mensagem' }, { id: 'redacao', name: 'Teclado de redação' },
    { id: 'none', name: 'Silêncio' }
  ];
  const AMBS = [
    { id: 'chuva', name: 'Chuva' },        { id: 'lareira', name: 'Lareira' },     { id: 'cafeteria', name: 'Cafeteria' },
    { id: 'biblioteca', name: 'Biblioteca' }, { id: 'floresta', name: 'Floresta' }, { id: 'mar', name: 'Mar' },
    { id: 'nave', name: 'Nave' },          { id: 'ventoinha', name: 'Ventoinha' },
    { id: 'janela', name: 'Vento na janela' }, { id: 'sala-vazia', name: 'Sala de aula vazia' },
    { id: 'ruido-marrom', name: 'Ruído marrom' },
    { id: 'tubo-crt', name: 'Zumbido do monitor' }, { id: 'cemiterio', name: 'Vento no cemitério' },
    { id: 'caixinha', name: 'Caixinha de música' }, { id: 'abrigo-rochoso', name: 'Abrigo rochoso' },
    { id: 'sala-mensagens', name: 'Sala de mensagens' }, { id: 'imprensa', name: 'Gráfica' },
    { id: 'none', name: 'Silêncio' }
  ];
  const DOC_KEY = 'skrinta:doc';
  const PREF_KEY = 'skrinta:prefs';

  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const home = $('#home'), room = $('#room');
  const titleEl = $('#title'), textEl = $('#body');
  const statusEl = $('#status'), posEl = $('#pos');
  const btnAmb = $('#btnAmb');
  const btnSound = $('#btnSound'), btnCopy = $('#btnCopy'), copyLabel = $('#copyLabel');
  const volumeEl = $('#volume'), soundSwitch = $('#soundSwitch');
  const dock = $('#dock'), goalFill = $('#goalFill'), goalLabel = $('#goalLabel');
  const goalTarget = $('#goalTarget'), goalQuick = $('#goalQuick'), goalNote = $('#goalNote');
  const stEl = { words: $('#stWords'), chars: $('#stChars'), nospace: $('#stNoSp'), paras: $('#stParas'), read: $('#stRead') };
  const motionBoxes = document.querySelectorAll('.js-motion');

  /* ---------------- Armazenamento ---------------- */
  const store = {
    get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  };

  const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefs = Object.assign({ sound: true, volume: 0.6, ambient: true, ambVolume: 0.45, reducedMotion: systemReduced, lastRoom: null }, store.get(PREF_KEY, {}));
  prefs.meu = Object.assign({ plat: 'maquina', font: 'courier', size: 20, keys: 'maquina', amb: 'chuva' }, prefs.meu || {});
  const doc = Object.assign({ title: '', body: '', updated: null, goal: null }, store.get(DOC_KEY, {}));
  const savePrefs = () => store.set(PREF_KEY, prefs);

  titleEl.value = doc.title;
  textEl.value = doc.body;

  /* ---------------- Ícones e favicon temáticos ---------------- */
  const ICON_SET = { pergaminho: 'p', orbita: 'i', retro: 'r', escritorio: 'i', meu: 'i' };
  function applyIcons() {
    const pre = ICON_SET[current] || 'i';
    document.querySelectorAll('[data-icon]').forEach((u) => {
      let name = u.dataset.icon;
      if (name === 'sound' && !prefs.sound) name = 'mute';
      if (name === 'amb' && !(prefs.sound && prefs.ambient)) name = 'amboff';
      u.setAttribute('href', `#${pre}-${name}`);
    });
    $('#favicon').setAttribute('href', current ? `assets/fav-${current}.svg` : 'assets/favicon.svg');
  }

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
    soundSwitch.checked = prefs.sound;
    applyIcons();
    SkrintaSound.setVolume(prefs.sound ? prefs.volume : 0);
    ambSwitch.checked = prefs.ambient; ambVolEl.value = prefs.ambVolume;
    const ambOn = prefs.sound && prefs.ambient;
    btnAmb.setAttribute('aria-pressed', String(ambOn));
    btnAmb.title = ambOn ? 'Som ambiente ligado (clique para desligar)' : 'Som ambiente desligado (clique para ligar)';
    btnAmb.querySelector('.tb-label').textContent = ambOn ? 'Ambiente' : 'Sem ambiente';
    SkrintaSound.setAmbientVolume(prefs.sound && prefs.ambient ? prefs.ambVolume : 0);
  }
  const ambSwitch = $('#ambSwitch'), ambVolEl = $('#ambVolume');
  btnAmb.addEventListener('click', () => {
    const on = !(prefs.sound && prefs.ambient);
    prefs.ambient = on;
    if (on) { prefs.sound = true; if (prefs.ambVolume < 0.05) prefs.ambVolume = 0.45; }
    applySound(); savePrefs(); SkrintaSound.unlock();
  });
  ambSwitch.addEventListener('change', () => {
    prefs.ambient = ambSwitch.checked;
    if (prefs.ambient && prefs.ambVolume < 0.05) prefs.ambVolume = 0.45;
    if (prefs.ambient && !prefs.sound) prefs.sound = true;
    applySound(); savePrefs(); SkrintaSound.unlock();
  });
  ambVolEl.addEventListener('input', () => {
    prefs.ambVolume = parseFloat(ambVolEl.value);
    prefs.ambient = prefs.ambVolume > 0;
    applySound(); savePrefs();
  });
  // navegadores só liberam áudio depois de um gesto
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => SkrintaSound.unlock(), { capture: true }));
  document.addEventListener('visibilitychange', () => SkrintaSound.suspend(document.hidden));
  motionBoxes.forEach((b) => b.addEventListener('change', () => {
    prefs.reducedMotion = b.checked; applyMotion(); savePrefs();
  }));
  function setSound(on) {
    prefs.sound = on;
    if (on && prefs.volume < 0.05) prefs.volume = 0.6;
    applySound(); savePrefs();
    if (on) { SkrintaSound.unlock(); playFor('key'); }
  }
  btnSound.addEventListener('click', () => setSound(!prefs.sound));
  soundSwitch.addEventListener('change', () => setSound(soundSwitch.checked));
  volumeEl.addEventListener('input', () => {
    prefs.volume = parseFloat(volumeEl.value);
    prefs.sound = prefs.volume > 0;
    applySound(); savePrefs();
  });
  volumeEl.addEventListener('change', () => playFor('key'));

  /* ---------------- Popovers (ajustes, exportar, meta) ---------------- */
  const popBtns = document.querySelectorAll('[data-pop]');
  function closePops(except) {
    popBtns.forEach((b) => {
      const pop = document.getElementById(b.dataset.pop);
      if (pop === except) return;
      pop.hidden = true; b.setAttribute('aria-expanded', 'false');
    });
  }
  popBtns.forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const pop = document.getElementById(b.dataset.pop);
    const open = pop.hidden;
    closePops(pop);
    pop.hidden = !open;
    b.setAttribute('aria-expanded', String(open));
    if (open) { pop.dispatchEvent(new Event('pop:open')); playFor('open'); }
  }));
  document.addEventListener('click', (e) => {
    popBtns.forEach((b) => {
      const pop = document.getElementById(b.dataset.pop);
      if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    });
  });
  document.querySelectorAll('.pop-x').forEach((x) => x.addEventListener('click', (e) => { e.stopPropagation(); closePops(); }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    popBtns.forEach((b) => {
      const pop = document.getElementById(b.dataset.pop);
      if (!pop.hidden) { pop.hidden = true; b.setAttribute('aria-expanded', 'false'); b.focus(); }
    });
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
  // As guias decoram as quebras do textarea sem interferir na edição.
  const paragraphGuides = $('#paragraphGuides');
  let guidedText = null;
  function updateParagraphGuides() {
    const plat = body.dataset.plat;
    if (plat !== 'messenger' && plat !== 'jornal') return;
    if (guidedText === textEl.value) return;
    guidedText = textEl.value;
    const paragraphs = guidedText.split('\n');
    paragraphs.forEach((text, i) => {
      const guide = paragraphGuides.children[i] || paragraphGuides.appendChild(document.createElement('span'));
      if (guide.textContent !== text) guide.textContent = text;
      guide.classList.toggle('is-blank', i < paragraphs.length - 1 && !text.trim());
    });
    while (paragraphGuides.children.length > paragraphs.length) paragraphGuides.lastElementChild.remove();
  }
  function autoGrow(full = true) {
    updateParagraphGuides();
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

  /* ---------------- Estatísticas ao vivo ---------------- */
  const fmt = (n) => n.toLocaleString('pt-BR');
  function countChars(str) { let n = 0; for (const _ of str) n++; return n; }   // conta acentos e emojis como 1
  function measure(text) {
    return {
      words: (text.match(/\S+/g) || []).length,
      chars: countChars(text.replace(/\n/g, '')),
      nospace: countChars(text.replace(/\s/g, '')),
      paras: text.split(/\n\s*\n|\n/).filter((p) => p.trim()).length
    };
  }
  let stats = measure(textEl.value);
  let statsFrame = 0;
  function updateCount() {
    cancelAnimationFrame(statsFrame);
    statsFrame = requestAnimationFrame(renderStats);
  }
  function renderStats() {
    stats = measure(textEl.value);
    stEl.words.textContent = fmt(stats.words);
    stEl.chars.textContent = fmt(stats.chars);
    stEl.nospace.textContent = fmt(stats.nospace);
    stEl.paras.textContent = fmt(stats.paras);
    const min = stats.words / 200;
    stEl.read.textContent = stats.words === 0 ? '0 min' : min < 1 ? '< 1 min' : `${Math.round(min)} min`;
    stEl.words.nextElementSibling.textContent = stats.words === 1 ? 'palavra' : 'palavras';
    renderGoal();
    if (current === 'retro') {
      const before = textEl.value.slice(0, textEl.selectionStart);
      const lines = before.split('\n');
      posEl.textContent = `LN ${lines.length}  COL ${lines[lines.length - 1].length + 1}`;
    }
  }

  /* ---------------- Sons e digitação ---------------- */
  let current = null;
  const keysFor = (id) => (id === 'meu' ? prefs.meu.keys : id);
  const ambFor = (id) => (id === 'meu' ? (prefs.meu.amb === 'none' ? null : prefs.meu.amb) : ROOM_SOUND[id] || null);
  function playFor(kind) {
    if (!current || !prefs.sound) return;
    const fam = keysFor(current);
    if (fam === 'none') { if (!['key', 'space', 'enter', 'del'].includes(kind)) SkrintaSound.play('escritorio', kind); return; }
    SkrintaSound.play(fam, kind);
  }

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
      goalArmed = true;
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

  /* ---------------- Meta ou limite ---------------- */
  // Meta: o indicador começa vazio e enche até a meta (comemora ao cruzar).
  // Limite: o indicador começa cheio e esvazia; ao zerar fica vermelho e conta o excesso em negativo.
  const GOAL = {
    words:   { label: 'palavras',   quick: { goal: [250, 500, 1000, 2000],   limit: [100, 280, 500, 1000] } },
    chars:   { label: 'caracteres', quick: { goal: [1000, 2500, 5000, 10000], limit: [280, 500, 2200, 5000] } },
    nospace: { label: 'caracteres sem espaço', quick: { goal: [800, 2000, 4000, 8000], limit: [240, 400, 1800, 4000] } }
  };
  let goalWasDone = false, limitWasOver = false;
  const goalRadios = document.querySelectorAll('input[name="goalType"]');
  const modeRadios = document.querySelectorAll('input[name="goalMode"]');
  const chosenType = () => [...goalRadios].find((r) => r.checked)?.value || 'words';
  const chosenMode = () => [...modeRadios].find((r) => r.checked)?.value || 'goal';
  const btnGoal = $('#btnGoal');

  function renderGoal() {
    renderMeuGoal();
    const g = doc.goal;
    const isLimit = g?.mode === 'limit';
    dock.classList.toggle('no-goal', !g);
    dock.classList.toggle('is-limit', !!isLimit);
    if (!g) {
      dock.style.setProperty('--pct', 0); dock.style.setProperty('--pct10', 0); dock.style.setProperty('--burn', 0);
      goalFill.setAttribute('stroke-dasharray', '0 100');
      goalLabel.textContent = 'Meta';
      btnGoal.title = 'Definir uma meta ou um limite';
      dock.classList.remove('goal-done', 'limit-over');
      goalWasDone = limitWasOver = false;
      return;
    }
    const value = stats[g.type];
    const used = Math.min(1, value / g.target);        // quanto do alvo já foi escrito
    const fill = isLimit ? 1 - used : used;            // o que o indicador mostra
    dock.style.setProperty('--pct', fill.toFixed(3));
    dock.style.setProperty('--pct10', (isLimit ? Math.ceil(fill * 10) : Math.floor(fill * 10)) / 10);
    dock.style.setProperty('--burn', used.toFixed(3)); // a vela queima conforme se escreve, nos dois modos
    goalFill.setAttribute('stroke-dasharray', `${(fill * 100).toFixed(1)} 100`);

    if (isLimit) {
      const left = g.target - value;
      const over = left < 0;      // bater exatamente no limite ainda está ok
      goalLabel.textContent = left < 0 ? `−${fmt(-left)}` : fmt(left);
      btnGoal.title = over
        ? `Limite estourado: ${fmt(-left)} ${GOAL[g.type].label} além de ${fmt(g.target)}`
        : `Limite: restam ${fmt(left)} de ${fmt(g.target)} ${GOAL[g.type].label}`;
      dock.classList.remove('goal-done');
      dock.classList.toggle('limit-over', over);
      if (over && !limitWasOver && goalArmed) { playFor('limit'); setStatus('Limite atingido'); }
      limitWasOver = over;
      return;
    }

    dock.classList.remove('limit-over');
    const done = value >= g.target;
    goalLabel.textContent = done ? `${fmt(value)} ✓` : `${Math.floor(used * 100)}%`;
    btnGoal.title = `Meta: ${fmt(value)} de ${fmt(g.target)} ${GOAL[g.type].label}`;
    dock.classList.toggle('goal-done', done);
    if (done && !goalWasDone && goalArmed) {
      playFor('goal');
      if (!prefs.reducedMotion) {
        dock.classList.remove('celebrate'); void dock.offsetWidth; dock.classList.add('celebrate');
      }
      setStatus('Meta alcançada!');
    }
    goalWasDone = done;
  }
  // comemoração e alerta só acontecem escrevendo, nunca ao abrir a página
  let goalArmed = false;

  function renderQuick() {
    const type = chosenType(), mode = chosenMode();
    goalQuick.innerHTML = '';
    GOAL[type].quick[mode].forEach((n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = fmt(n);
      b.addEventListener('click', () => { goalTarget.value = n; goalTarget.focus(); });
      goalQuick.appendChild(b);
    });
    $('#goalSave').textContent = mode === 'limit' ? 'Definir limite' : 'Definir meta';
    $('#goalModeHint').textContent = mode === 'limit'
      ? 'Começa cheio e esvazia. Passou do limite, fica vermelho e conta o excesso.'
      : 'Começa vazio e enche. Ao chegar lá, a sala comemora.';
    goalNote.textContent = `Agora: ${fmt(stats[type])} ${GOAL[type].label}. Conta só o texto, sem o título.`;
  }
  goalRadios.forEach((r) => r.addEventListener('change', renderQuick));
  modeRadios.forEach((r) => r.addEventListener('change', renderQuick));
  $('#goalPop').addEventListener('pop:open', () => {
    const g = doc.goal;
    goalRadios.forEach((r) => (r.checked = r.value === (g ? g.type : 'words')));
    modeRadios.forEach((r) => (r.checked = r.value === (g?.mode || 'goal')));
    goalTarget.value = g ? g.target : '';
    renderQuick();
    setTimeout(() => goalTarget.focus(), 30);
  });
  function saveGoal() {
    const target = Math.round(Number(goalTarget.value));
    if (!target || target < 1) { goalTarget.focus(); return; }
    doc.goal = { mode: chosenMode(), type: chosenType(), target };
    // estado atual não dispara comemoração nem alerta
    goalWasDone = stats[doc.goal.type] >= target;
    limitWasOver = stats[doc.goal.type] > target;
    saveNow(); renderGoal(); closePops();
  }
  $('#goalSave').addEventListener('click', saveGoal);
  goalTarget.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveGoal(); } });
  $('#goalClear').addEventListener('click', () => { doc.goal = null; saveNow(); renderGoal(); closePops(); });

  /* ---------------- Copiar e exportar ---------------- */
  function fullText(kind) {
    const t = titleEl.value.trim();
    if (kind === 'md') return (t ? `# ${t}\n\n` : '') + textEl.value;
    return (t ? t + '\n\n' : '') + textEl.value;
  }
  async function copyText(str) {
    try { await navigator.clipboard.writeText(str); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = str; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {}
      ta.remove(); return ok;
    }
  }
  let copyTimer = null;
  btnCopy.addEventListener('click', async () => {
    const ok = await copyText(fullText('txt'));
    btnCopy.classList.toggle('is-done', ok);
    if (ok) playFor('copy');
    copyLabel.textContent = ok ? 'Copiado!' : 'Não copiou';
    if (ok) btnCopy.querySelector('use').setAttribute('href', '#i-check');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      btnCopy.classList.remove('is-done'); copyLabel.textContent = 'Copiar';
      applyIcons();
    }, 1800);
  });

  document.querySelectorAll('[data-export]').forEach((b) => b.addEventListener('click', () => {
    saveNow();
    const ext = b.dataset.export;
    const t = titleEl.value.trim();
    const slug = (t || 'sem-titulo')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 60) || 'sem-titulo';
    let content = fullText(ext);
    if (ext === 'txt') content = content.replace(/\n/g, '\r\n');
    const type = ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = `${slug}.${ext}`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    closePops();
    setStatus(`Exportado .${ext}`);
  }));

  /* ---------------- HUD da Órbita ---------------- */
  const hud = {};
  document.querySelectorAll('[data-hud]').forEach((el) => (hud[el.dataset.hud] ||= []).push(el));
  const base = { lat: 23.441, lon: 118.02, vel: 7.66, alt: 408 };
  const clocks = document.querySelectorAll('[data-clock]');
  function tickClock() {
    const hm = new Date().toTimeString().slice(0, 5);
    clocks.forEach((c) => (c.textContent = hm));
  }
  tickClock(); setInterval(tickClock, 15000);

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


  /* ---------------- Meu Ambiente: painel e aplicação ---------------- */
  const gfLoaded = new Set();
  function loadFont(f) {
    if (!f || !f.gf || gfLoaded.has(f.gf)) return;
    gfLoaded.add(f.gf);
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.gf}&display=swap`;
    document.head.appendChild(l);
  }
  const fontOf = (id) => FONTS.find((f) => f.id === id) || FONTS[8];
  const meuPreset = $('#meuPreset');
  const presetFor = (id) => PLATS.find((p) => p.id === id)?.preset;
  function applyMeu() {
    const m = prefs.meu, f = fontOf(m.font);
    if (current === 'meu') { body.dataset.plat = m.plat; loadFont(f); }
    else delete body.dataset.plat;
    body.style.setProperty('--m-font', f.css);
    body.style.setProperty('--m-size', m.size + 'px');
    const name = document.querySelector('.m-fontname'), size = document.querySelector('.m-fontsize');
    if (name) { name.textContent = f.name; name.style.fontFamily = f.css; size.textContent = m.size; }
    const wt = document.querySelector('.m-wtitle');
    if (wt) wt.textContent = m.plat === 'terminal' ? 'voce@skrita: ~/textos' : `${(titleEl.value.trim() || 'Documento1')} · Skrita Writer`;
    $('#meuSizeVal').textContent = m.size;
    $('#meuSize').value = m.size;
    meuPreset.hidden = !presetFor(m.plat);
    document.querySelectorAll('.meu-opt').forEach((b) => b.setAttribute('aria-checked', String(m[b.dataset.k] === b.dataset.v)));
    renderMeuGoal();
  }
  function renderMeuGoal() {
    const g = doc.goal, note = $('#meuGoalNote');
    if (!note) return;
    if (!g) { note.textContent = 'Sem meta definida. A meta vale para todas as salas.'; return; }
    const unit = { words: 'palavras', chars: 'caracteres', nospace: 'caracteres sem espaço' }[g.type];
    note.textContent = `${g.mode === 'limit' ? 'Limite' : 'Meta'} de ${fmt(g.target)} ${unit}.`;
  }
  function setMeu(k, v) {
    prefs.meu[k] = v; savePrefs(); applyMeu();
    if (k === 'plat' || k === 'font') autoGrow();
    if (k === 'amb') SkrintaSound.ambient(ambFor('meu'));
    if (k === 'keys' && v !== 'none' && prefs.sound) {
      SkrintaSound.unlock();
      ['key', 'key', 'space', 'key', 'enter'].forEach((kind, i) => setTimeout(() => SkrintaSound.play(v, kind), i * 130));
    }
  }
  function opts(el, k, list, extra) {
    el.innerHTML = '';
    list.forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'meu-opt'; b.setAttribute('role', 'radio');
      b.dataset.k = k; b.dataset.v = o.id;
      if (extra) extra(b, o); else b.textContent = o.name;
      b.addEventListener('click', (e) => { e.stopPropagation(); setMeu(k, o.id); });
      el.appendChild(b);
    });
  }
  opts($('#meuPlat'), 'plat', PLATS, (b, o) => { b.classList.add('plat-card'); b.innerHTML = `<span class="pc-prev t-${o.id}"></span><span class="pc-name">${o.name}</span>`; });
  opts($('#meuFont'), 'font', FONTS, (b, o) => { b.classList.add('font-card'); b.style.fontFamily = o.css; b.innerHTML = `<span class="aa">Aa</span><span>${o.name}</span>`; });
  opts($('#meuKeys'), 'keys', KEYSETS);
  opts($('#meuAmb'), 'amb', AMBS);
  meuPreset.addEventListener('click', () => {
    const preset = presetFor(prefs.meu.plat);
    if (!preset) return;
    Object.assign(prefs.meu, preset);
    savePrefs();
    applyMeu();
    autoGrow();
    SkrintaSound.ambient(ambFor('meu'));
    playFor('key');
  });
  document.fonts.addEventListener('loadingdone', () => { if (current === 'meu') autoGrow(); });
  $('#meuSize').addEventListener('input', (e) => { prefs.meu.size = +e.target.value; savePrefs(); applyMeu(); autoGrow(); });
  $('#meuPanel').addEventListener('pop:open', () => { FONTS.forEach(loadFont); applyMeu(); });
  $('#meuGoal').addEventListener('click', (e) => { e.stopPropagation(); closePops(); $('#btnGoal').click(); });
  titleEl.addEventListener('input', () => { if (current === 'meu') applyMeu(); });

  /* ---------------- Relógio do Escritório ---------------- */
  const wClock = document.querySelector('.w-clock');
  setInterval(() => {
    if (current !== 'escritorio' || !wClock) return;
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    wClock.style.setProperty('--s', s * 6 + 'deg');
    wClock.style.setProperty('--m', m * 6 + 'deg');
    wClock.style.setProperty('--h', h * 30 + 'deg');
  }, 1000);

  /* ---------------- Navegação ---------------- */
  function updateResume() {
    const resume = $('#resume');
    const has = (doc.title || doc.body).trim().length > 0;
    $('#resumeWrap').hidden = !has;
    if (!has) return;
    const to = prefs.lastRoom && ROOMS[prefs.lastRoom] ? prefs.lastRoom : 'pergaminho';
    resume.href = '#/' + to;
    $('#resumeTitle').textContent = doc.title.trim() || 'Sem título';
    const n = (doc.body.trim().match(/\S+/g) || []).length;
    const when = doc.updated ? new Date(doc.updated).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    $('#resumeMeta').textContent = `${n.toLocaleString('pt-BR')} ${n === 1 ? 'palavra' : 'palavras'} · na sala ${ROOMS[to].name}${when ? ' · ' + when : ''}`;
  }

  /* Apagar o texto (com desfazer, sem caixa de confirmação) */
  const toast = $('#toast');
  let undoDoc = null, toastTimer = null;
  function setDoc(d) {
    Object.assign(doc, d);
    titleEl.value = doc.title; textEl.value = doc.body;
    if (doc.updated || doc.title || doc.body) store.set(DOC_KEY, doc); else localStorage.removeItem(DOC_KEY);
    stats = measure(textEl.value); limitWasOver = false;
    updateResume();
  }
  $('#resumeDel').addEventListener('click', () => {
    undoDoc = JSON.parse(JSON.stringify(doc));
    setDoc({ title: '', body: '', updated: null, goal: null });
    $('#toastMsg').textContent = `"${undoDoc.title.trim() || 'Sem título'}" foi apagado.`;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; undoDoc = null; }, 8000);
  });
  $('#toastUndo').addEventListener('click', () => {
    if (undoDoc) setDoc(undoDoc);
    undoDoc = null; toast.hidden = true; clearTimeout(toastTimer);
  });

  function showHome() {
    if (current) saveNow();
    current = null;
    SkrintaSound.ambient(null);
    body.dataset.room = 'home';
    room.hidden = true; home.hidden = false;
    document.title = 'Skrita · escrita imersiva';
    applyIcons();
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
      document.title = `${ROOMS[id].name} · Skrita`;
      applyIcons();
      prefs.lastRoom = id; savePrefs();
      SkrintaSound.ambient(ambFor(id));
      applyMeu();
      if (fromRoom !== id) playFor('arrive');
      setStatus(doc.updated ? 'Salvo' : '');
      autoGrow(); renderStats();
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
    closePops();
    if (ROOMS[id]) enterRoom(id); else showHome();
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => { if (current) autoGrow(); });

  applyMotion();
  applySound();
  route();
})();
