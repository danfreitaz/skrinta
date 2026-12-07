/* ==========================================================
   Skrita · sons sintetizados (Web Audio, sem arquivos)
   Cada sala tem uma família: key, space, enter, del.
   ========================================================== */
(function () {
  'use strict';

  let ctx = null, out = null, comp = null, ambOut = null, noiseBuf = null;
  const loops = {};
  let volume = 0.6, ambVolume = 0;
  const r = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      comp.connect(ctx.destination);
      out = ctx.createGain();
      out.gain.value = volume;
      out.connect(comp);
      ambOut = ctx.createGain();
      ambOut.gain.value = ambVolume;
      ambOut.connect(comp);
      // 1 s de ruído branco reaproveitável
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function env(g, t, peak, attack, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  /* Ruído filtrado: arranhados, cliques, atrito */
  function noise(t, o) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.freq, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(o.freqEnd, t + o.dur);
    f.Q.value = o.Q || 1;
    const g = ctx.createGain();
    env(g, t, o.gain, o.attack || 0.002, o.dur);
    src.connect(f).connect(g).connect(o.dest || out);
    src.start(t, Math.random() * 0.8, o.dur + 0.05);
  }

  /* Tom simples: bipes, pulsos, corpo da tecla */
  function tone(t, o) {
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(o.freqEnd, t + o.dur);
    const g = ctx.createGain();
    env(g, t, o.gain, o.attack || 0.003, o.dur);
    let node = osc;
    if (o.lowpass) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.lowpass;
      node = osc.connect(f);
    }
    node.connect(g).connect(o.dest || out);
    osc.start(t); osc.stop(t + o.dur + 0.05);
  }

  /* ---------------- Pergaminho: pena no papel ---------------- */
  const pergaminho = {
    key(t) {
      const n = 2 + ((Math.random() * 3) | 0);
      let at = t;
      for (let i = 0; i < n; i++) {
        noise(at, { freq: r(2600, 6200), Q: r(0.7, 2.2), gain: r(0.10, 0.22), dur: r(0.02, 0.055), attack: 0.004 });
        at += r(0.012, 0.03);
      }
      noise(t, { type: 'lowpass', freq: 900, gain: 0.05, dur: 0.06 });   // atrito do papel
    },
    space(t) {
      noise(t, { freq: 1700, freqEnd: r(3200, 4200), Q: 1.4, gain: 0.13, dur: r(0.11, 0.16), attack: 0.02 });
      noise(t + 0.02, { type: 'lowpass', freq: 700, gain: 0.05, dur: 0.12, attack: 0.02 });
    },
    enter(t) {
      // floreio final da linha + pena tocando o tinteiro
      noise(t, { freq: 5200, freqEnd: 2200, Q: 1.6, gain: 0.18, dur: 0.14, attack: 0.01 });
      noise(t + 0.12, { freq: 3800, Q: 2, gain: 0.12, dur: 0.05 });
      tone(t + 0.22, { freq: 2350 * r(0.98, 1.02), gain: 0.09, dur: 0.35, attack: 0.001 });
      tone(t + 0.22, { freq: 3610 * r(0.98, 1.02), gain: 0.05, dur: 0.25, attack: 0.001 });
    },
    goal(t) {   // sino de bronze ao longe
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(t + i * 0.12, { freq: f, gain: 0.1, dur: 1.2, attack: 0.004 });
        tone(t + i * 0.12, { freq: f * 2.76, gain: 0.025, dur: 0.6, attack: 0.002 });
      });
    },
    limit(t) {  // sino grave e abafado: chega, escriba
      tone(t, { freq: 196, gain: 0.16, dur: 1.4, attack: 0.004 });
      tone(t, { freq: 196 * 2.76, gain: 0.04, dur: 0.7, attack: 0.002 });
      tone(t + 0.5, { freq: 174.6, gain: 0.12, dur: 1.4, attack: 0.004 });
    },
    open(t) {   // folha de papel
      noise(t, { freq: 1100, freqEnd: 3400, Q: 0.9, gain: 0.12, dur: 0.2, attack: 0.03 });
      noise(t + 0.08, { type: 'lowpass', freq: 800, gain: 0.05, dur: 0.12, attack: 0.02 });
    },
    copy(t) {   // carimbo de cera
      tone(t, { freq: 140, freqEnd: 70, gain: 0.3, dur: 0.16, attack: 0.002 });
      noise(t, { type: 'lowpass', freq: 900, gain: 0.18, dur: 0.07, attack: 0.001 });
      tone(t + 0.12, { freq: 1568, gain: 0.04, dur: 0.5 });
    },
    arrive(t) { // vela acesa: fósforo riscado e chama
      noise(t, { freq: 3000, freqEnd: 1200, Q: 1.2, gain: 0.16, dur: 0.12, attack: 0.004 });
      noise(t + 0.1, { type: 'lowpass', freq: 500, freqEnd: 1400, gain: 0.14, dur: 0.6, attack: 0.08 });
    },
    del(t) {
      noise(t, { type: 'lowpass', freq: 1400, gain: 0.12, dur: 0.05, attack: 0.008 });
      noise(t + 0.045, { type: 'lowpass', freq: 1200, gain: 0.09, dur: 0.05, attack: 0.008 });
    }
  };

  /* ---------------- Órbita: pulsos digitais ---------------- */
  const scale = [783.99, 880, 987.77, 1174.66, 1318.51, 1567.98];
  const orbita = {
    key(t) {
      const f = pick(scale) * r(0.995, 1.005);
      tone(t, { type: 'sine', freq: f, freqEnd: f * 0.92, gain: 0.11, dur: 0.06 });
      tone(t, { type: 'triangle', freq: f / 2, gain: 0.05, dur: 0.04 });
      noise(t, { type: 'highpass', freq: 7000, gain: 0.04, dur: 0.012 });
    },
    space(t) {
      tone(t, { type: 'sine', freq: 180, freqEnd: 120, gain: 0.22, dur: 0.22, attack: 0.01 });
      tone(t, { type: 'sine', freq: 360, freqEnd: 300, gain: 0.05, dur: 0.16, attack: 0.01 });
    },
    enter(t) {
      tone(t, { type: 'sine', freq: 520, freqEnd: 1560, gain: 0.12, dur: 0.16, attack: 0.005 });
      tone(t, { type: 'square', freq: 260, freqEnd: 780, gain: 0.03, dur: 0.14, lowpass: 1800 });
      [0.15, 0.28, 0.41].forEach((d, i) =>
        tone(t + d, { type: 'sine', freq: 1567.98, gain: 0.07 / (i + 1), dur: 0.09 }));
    },
    goal(t) {   // arpejo de confirmação da nave
      [783.99, 987.77, 1174.66, 1567.98, 2349.32].forEach((f, i) =>
        tone(t + i * 0.07, { freq: f, gain: 0.09, dur: 0.18 }));
      tone(t + 0.36, { type: 'sine', freq: 196, freqEnd: 392, gain: 0.12, dur: 0.5, attack: 0.02 });
    },
    limit(t) {  // alarme de dois tons
      [0, 0.22, 0.44].forEach((d) => {
        tone(t + d, { type: 'square', freq: 880, gain: 0.05, dur: 0.1, lowpass: 2500 });
        tone(t + d + 0.11, { type: 'square', freq: 622, gain: 0.05, dur: 0.1, lowpass: 2500 });
      });
    },
    del(t) {
      tone(t, { type: 'square', freq: 1100, freqEnd: 520, gain: 0.05, dur: 0.07, lowpass: 2400 });
    },
    open(t) { tone(t, { freq: 700, freqEnd: 1900, gain: 0.07, dur: 0.09 }); tone(t + 0.06, { freq: 2400, gain: 0.04, dur: 0.08 }); },
    copy(t) { [1318.51, 1760, 2637].forEach((f, i) => tone(t + i * 0.05, { freq: f, gain: 0.07, dur: 0.1 })); },
    arrive(t) { // salto de dobra
      noise(t, { freq: 300, freqEnd: 4200, Q: 2, gain: 0.16, dur: 0.7, attack: 0.25 });
      tone(t, { freq: 90, freqEnd: 420, gain: 0.14, dur: 0.8, attack: 0.2 });
    }
  };

  /* ---------------- Retrô: teclado mecânico ---------------- */
  function clack(t, body, gain) {
    noise(t, { type: 'highpass', freq: r(2200, 3400), gain: gain * 1.1, dur: 0.012, attack: 0.0008 });
    noise(t, { freq: r(900, 1600), Q: 2.5, gain: gain * 0.6, dur: 0.03, attack: 0.001 });
    tone(t, { type: 'sine', freq: body * r(0.94, 1.06), freqEnd: body * 0.7, gain: gain * 0.9, dur: 0.045, attack: 0.001 });
  }
  const retro = {
    key(t) {
      clack(t, r(190, 280), r(0.22, 0.3));
      noise(t + r(0.065, 0.09), { type: 'highpass', freq: 3000, gain: 0.07, dur: 0.01 });  // retorno da tecla
    },
    space(t) {
      clack(t, 120, 0.34);
      noise(t + 0.008, { freq: 650, Q: 3, gain: 0.1, dur: 0.06 });                          // chacoalho do estabilizador
      noise(t + 0.1, { type: 'highpass', freq: 2200, gain: 0.08, dur: 0.012 });
    },
    enter(t) {
      clack(t, 140, 0.42);
      noise(t + 0.006, { freq: 1300, Q: 1.5, gain: 0.16, dur: 0.04 });
      noise(t + 0.11, { type: 'highpass', freq: 2600, gain: 0.12, dur: 0.014 });
    },
    goal(t) {   // bipe do alto-falante do PC
      tone(t, { type: 'square', freq: 1046.5, gain: 0.05, dur: 0.11, lowpass: 3000 });
      tone(t + 0.15, { type: 'square', freq: 1568, gain: 0.05, dur: 0.2, lowpass: 3000 });
    },
    limit(t) {  // bipe de erro do PC
      tone(t, { type: 'square', freq: 220, gain: 0.07, dur: 0.35, lowpass: 2000 });
    },
    del(t) {
      clack(t, r(240, 300), 0.24);
      noise(t + 0.075, { type: 'highpass', freq: 3200, gain: 0.06, dur: 0.01 });
    },
    open(t) { clack(t, 300, 0.16); },
    copy(t) { tone(t, { type: 'square', freq: 1760, gain: 0.04, dur: 0.06, lowpass: 3000 }); },
    arrive(t) { // monitor ligando: estalo, degauss e chiado agudo
      tone(t, { freq: 60, freqEnd: 40, gain: 0.3, dur: 0.5, attack: 0.002 });
      noise(t, { type: 'lowpass', freq: 400, gain: 0.25, dur: 0.08, attack: 0.001 });
      tone(t + 0.05, { freq: 7800, gain: 0.012, dur: 1.4, attack: 0.3 });
    }
  };

  /* ---------------- Escritório: teclado de laptop, toc toc macio ---------------- */
  function toc(t, body, gain, bright) {
    noise(t, { freq: bright * r(0.9, 1.1), Q: 1.2, gain: gain * 0.45, dur: 0.008, attack: 0.0006 });
    tone(t, { type: 'sine', freq: body * r(0.95, 1.05), freqEnd: body * 0.78, gain, dur: 0.028, attack: 0.001 });
    noise(t, { type: 'lowpass', freq: 600, gain: gain * 0.35, dur: 0.02, attack: 0.001 });
  }
  const escritorio = {
    key(t) { toc(t, r(320, 420), r(0.16, 0.22), r(1800, 2500)); },
    space(t) { toc(t, 220, 0.24, 1400); noise(t + 0.012, { type: 'lowpass', freq: 380, gain: 0.08, dur: 0.04 }); },
    enter(t) { toc(t, 260, 0.24, 1700); toc(t + 0.05, 200, 0.2, 1300); },
    del(t) { toc(t, r(460, 520), 0.15, 2800); },
    goal(t) {   // marimba suave
      [[659.25, 0], [987.77, 0.13]].forEach(([f, d]) => {
        tone(t + d, { freq: f, gain: 0.14, dur: 0.55, attack: 0.002 });
        tone(t + d, { freq: f * 4, gain: 0.02, dur: 0.12, attack: 0.001 });
      });
    },
    limit(t) {  // "bonk" grave e educado
      tone(t, { freq: 233, freqEnd: 196, gain: 0.18, dur: 0.4, attack: 0.003 });
      tone(t, { freq: 466, gain: 0.03, dur: 0.15, attack: 0.002 });
    },
    open(t) { tone(t, { freq: 880, freqEnd: 620, gain: 0.07, dur: 0.05, attack: 0.001 }); },
    copy(t) { tone(t, { freq: 1318.5, gain: 0.07, dur: 0.18 }); tone(t + 0.07, { freq: 1975.5, gain: 0.06, dur: 0.3 }); },
    arrive(t) { // tampa do laptop e acorde de boas-vindas
      noise(t, { type: 'lowpass', freq: 700, gain: 0.12, dur: 0.06 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(t + 0.12, { freq: f, gain: 0.05, dur: 1.4, attack: 0.03 }));
    }
  };


  /* ================= Ambiente: cada sala tem seu som de fundo ================= */
  function loop(kind) {
    if (loops[kind]) return loops[kind];
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === 'pink') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.05) * 2.2; }
      else d[i] = w;
    }
    return (loops[kind] = buf);
  }
  function bed(A, kind, filt, gain) {             // ruído contínuo filtrado
    const src = ctx.createBufferSource(); src.buffer = loop(kind); src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = filt.type || 'lowpass'; f.frequency.value = filt.freq; f.Q.value = filt.Q || 0.7;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(A.bus);
    src.start(ctx.currentTime, Math.random() * 3);
    A.nodes.push(src);
    return { f, g };
  }
  function hum(A, freq, gain, type) {
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = gain;
    o.connect(g).connect(A.bus); o.start(); A.nodes.push(o);
    return { o, g };
  }
  function lfo(A, param, rate, depth) {
    const o = ctx.createOscillator(); o.frequency.value = rate;
    const g = ctx.createGain(); g.gain.value = depth;
    o.connect(g).connect(param); o.start(); A.nodes.push(o);
  }
  function every(A, min, max, fn) {               // evento aleatório recorrente
    const go = () => {
      const timer = setTimeout(() => {
        A.timers.delete(timer);
        if (A.alive) { fn(ctx.currentTime + 0.02); go(); }
      }, r(min, max));
      A.timers.add(timer);
    };
    go();
  }

  const AMBIENTS = {
    lareira(A) {      // lareira crepitando e vento na janela
      bed(A, 'brown', { freq: 420 }, 0.22);
      const wind = bed(A, 'pink', { type: 'bandpass', freq: 700, Q: 0.6 }, 0.05);
      lfo(A, wind.g.gain, 0.06, 0.04); lfo(A, wind.f.frequency, 0.045, 250);
      every(A, 60, 420, (t) => noise(t, { type: 'highpass', freq: r(1200, 4200), gain: r(0.03, 0.16), dur: r(0.004, 0.02), attack: 0.0008, dest: A.bus }));
      every(A, 2500, 7000, (t) => { noise(t, { freq: r(500, 900), Q: 1, gain: 0.22, dur: 0.05, attack: 0.001, dest: A.bus }); });
    },
    nave(A) {         // motor da nave, ar circulando, telemetria
      const d = ctx.createBiquadFilter(); d.type = 'lowpass'; d.frequency.value = 260; d.connect(A.bus);
      [[55, 0.09], [82.6, 0.05], [110.4, 0.03]].forEach(([f, g]) => { hum({ ...A, bus: d }, f, g, 'sawtooth'); });
      lfo(A, d.frequency, 0.05, 90);
      bed(A, 'white', { type: 'bandpass', freq: 2600, Q: 0.4 }, 0.012);
      every(A, 2500, 8000, (t) => { const f = r(1200, 2400); const n = 1 + ((Math.random() * 3) | 0);
        for (let i = 0; i < n; i++) tone(t + i * 0.09, { freq: f * (1 + i * 0.25), gain: 0.025, dur: 0.06, dest: A.bus }); });
      every(A, 12000, 22000, (t) => tone(t, { freq: 880, freqEnd: 860, gain: 0.03, dur: 2.2, attack: 0.005, dest: A.bus }));
    },
    ventoinha(A) {    // ventoinha, zumbido da rede e o HD procurando arquivos
      bed(A, 'brown', { freq: 240 }, 0.2);
      bed(A, 'white', { type: 'bandpass', freq: 1300, Q: 2 }, 0.008);
      hum(A, 60, 0.018); hum(A, 120, 0.008);
      every(A, 3500, 11000, (t) => { const n = 3 + ((Math.random() * 7) | 0); let at = t;
        for (let i = 0; i < n; i++) { noise(at, { type: 'highpass', freq: r(1800, 3600), gain: r(0.04, 0.09), dur: 0.006, attack: 0.0005, dest: A.bus }); at += r(0.03, 0.1); } });
    },
    cafeteria(A) {    // burburinho da cafeteria, xícaras e a máquina de espresso
      bed(A, 'pink', { type: 'bandpass', freq: 520, Q: 0.8 }, 0.07);
      for (let v = 0; v < 3; v++) {               // vozes ao longe: sílabas sem palavras
        const voice = bed(A, 'pink', { type: 'bandpass', freq: r(320, 900), Q: 4 }, 0);
        every(A, 120, 320, (t) => { voice.g.gain.setTargetAtTime(Math.random() < 0.35 ? 0 : r(0.02, 0.08), t, 0.05);
          voice.f.frequency.setTargetAtTime(r(320, 950), t, 0.1); });
      }
      every(A, 3000, 9000, (t) => { const f = r(2400, 3600);
        tone(t, { freq: f, gain: r(0.02, 0.05), dur: 0.3, attack: 0.001, dest: A.bus });
        tone(t, { freq: f * 2.71, gain: 0.012, dur: 0.15, attack: 0.001, dest: A.bus });
        if (Math.random() < 0.4) tone(t + r(0.08, 0.2), { freq: f * 1.1, gain: 0.025, dur: 0.25, attack: 0.001, dest: A.bus }); });
      every(A, 22000, 50000, (t) => noise(t, { type: 'highpass', freq: 3200, gain: 0.05, dur: 2.6, attack: 0.4, dest: A.bus }));
    },
    chuva(A) {        // chuva no telhado, gotas na calha e trovão distante
      bed(A, 'pink', { type: 'highpass', freq: 900 }, 0.12);
      bed(A, 'brown', { freq: 300 }, 0.1);
      every(A, 20, 90, (t) => noise(t, { freq: r(2500, 6000), Q: 3, gain: r(0.01, 0.05), dur: 0.01, attack: 0.001, dest: A.bus }));
      every(A, 400, 1400, (t) => tone(t, { freq: r(900, 1600), freqEnd: r(400, 700), gain: 0.03, dur: 0.06, attack: 0.001, dest: A.bus }));
      every(A, 25000, 60000, (t) => noise(t, { type: 'lowpass', freq: 160, freqEnd: 60, gain: 0.5, dur: 4, attack: 0.6, dest: A.bus }));
    },
    mar(A) {          // ondas indo e vindo, gaivota ao longe
      const w = bed(A, 'pink', { type: 'lowpass', freq: 700 }, 0.05);
      lfo(A, w.g.gain, 0.09, 0.05); lfo(A, w.f.frequency, 0.09, 450);
      const w2 = bed(A, 'white', { type: 'bandpass', freq: 2400, Q: 0.5 }, 0.01);
      lfo(A, w2.g.gain, 0.09, 0.01);
      every(A, 14000, 30000, (t) => { [0, 0.22].forEach((d) => tone(t + d, { freq: 1900, freqEnd: 1300, gain: 0.012, dur: 0.2, attack: 0.02, dest: A.bus })); });
    },
    floresta(A) {     // vento nas folhas, riacho e passarinhos
      const leaves = bed(A, 'pink', { type: 'bandpass', freq: 1500, Q: 0.5 }, 0.03);
      lfo(A, leaves.g.gain, 0.07, 0.025);
      bed(A, 'white', { type: 'bandpass', freq: 4200, Q: 1.5 }, 0.006);
      every(A, 1800, 6000, (t) => { const base = r(2600, 4200), n = 2 + ((Math.random() * 4) | 0);
        for (let i = 0; i < n; i++) tone(t + i * r(0.08, 0.14), { freq: base * r(0.9, 1.2), freqEnd: base * r(1.2, 1.5), gain: 0.02, dur: 0.07, attack: 0.005, dest: A.bus }); });
      every(A, 9000, 20000, (t) => { tone(t, { freq: 620, gain: 0.02, dur: 0.25, attack: 0.03, dest: A.bus }); tone(t + 0.3, { freq: 520, gain: 0.02, dur: 0.35, attack: 0.03, dest: A.bus }); });
    },
    janela(A) {
      const breeze = bed(A, 'pink', { type: 'bandpass', freq: 980, Q: 0.65 }, 0.09);
      lfo(A, breeze.g.gain, 0.11, 0.045);
      lfo(A, breeze.f.frequency, 0.07, 380);
      const leaves = bed(A, 'white', { type: 'bandpass', freq: 3100, Q: 1.1 }, 0.025);
      lfo(A, leaves.g.gain, 0.19, 0.018);
    },
    'sala-vazia'(A) {
      bed(A, 'brown', { freq: 330 }, 0.16);
      hum(A, 120, 0.018);
      const distant = bed(A, 'pink', { type: 'bandpass', freq: 460, Q: 1.3 }, 0.065);
      lfo(A, distant.g.gain, 0.044, 0.04);
      lfo(A, distant.f.frequency, 0.068, 130);
    },
    'ruido-marrom'(A) {
      bed(A, 'brown', { freq: 520 }, 0.36);
    },
    'tubo-crt'(A) {
      hum(A, 60, 0.065, 'triangle');
      hum(A, 120, 0.016);
      const statico = bed(A, 'pink', { type: 'bandpass', freq: 1350, Q: 0.8 }, 0.028);
      lfo(A, statico.g.gain, 0.28, 0.012);
      every(A, 3500, 8500, (t) => noise(t, {
        freq: 1900, freqEnd: 1000, gain: 0.045, dur: 0.06, dest: A.bus
      }));
    },
    cemiterio(A) {
      const vento = bed(A, 'pink', { type: 'bandpass', freq: 530, Q: 0.95 }, 0.13);
      lfo(A, vento.g.gain, 0.11, 0.08);
      lfo(A, vento.f.frequency, 0.08, 300);
      bed(A, 'brown', { freq: 180 }, 0.19);
      every(A, 6500, 14000, (t) => {
        tone(t, { freq: 176, freqEnd: 139, gain: 0.04, dur: 2.8, attack: 0.9, dest: A.bus });
        noise(t + 0.15, { freq: 770, freqEnd: 490, Q: 2.2, gain: 0.1, dur: 2.3, attack: 0.55, dest: A.bus });
      });
    },
    caixinha(A) {
      const melody = [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25];
      let note = 0;
      every(A, 410, 480, (t) => {
        const index = note++ % (melody.length + 3);
        const freq = melody[index];
        if (!freq) return;
        tone(t, { freq, gain: 0.036, dur: 0.68, dest: A.bus });
        tone(t, { freq: freq * 2.01, gain: 0.009, dur: 0.32, dest: A.bus });
      });
    },
    biblioteca(A) {   // silêncio de sala grande, relógio de parede e páginas virando
      bed(A, 'brown', { freq: 180 }, 0.06);
      every(A, 1000, 1000, (t) => noise(t, { freq: 3200, Q: 6, gain: 0.03, dur: 0.012, attack: 0.001, dest: A.bus }));
      every(A, 9000, 22000, (t) => noise(t, { freq: 1600, freqEnd: 3600, Q: 0.8, gain: 0.05, dur: 0.35, attack: 0.08, dest: A.bus }));
      every(A, 20000, 45000, (t) => noise(t, { type: 'lowpass', freq: 500, gain: 0.08, dur: 0.12, attack: 0.01, dest: A.bus }));
    }
  };

  let amb = null;
  function stopAmbient() {
    if (!amb) return;
    const A = amb; amb = null; A.alive = false;
    A.timers.forEach(clearTimeout);
    const t = ctx.currentTime;
    A.bus.gain.setTargetAtTime(0, t, 0.25);
    setTimeout(() => { A.nodes.forEach((n) => { try { n.stop(); } catch {} }); A.bus.disconnect(); }, 1500);
  }
  function startAmbient(room) {
    if (amb && amb.room === room) return;
    stopAmbient();
    if (!room || !AMBIENTS[room] || ambVolume <= 0 || !ensure()) return;
    const bus = ctx.createGain(); bus.gain.value = 0.0001; bus.connect(ambOut);
    amb = { room, bus, nodes: [], timers: new Set(), alive: true };
    AMBIENTS[room](amb);
    bus.gain.setTargetAtTime(1, ctx.currentTime, 0.8);
  }
  let ambRoom = null;

  /* ---------------- Teclas extras (Meu Ambiente) ---------------- */
  const maquina = {   // máquina de escrever: tipo batendo no rolo, sino no fim da linha
    key(t) {
      noise(t, { type: 'highpass', freq: r(1500, 2600), gain: r(0.25, 0.34), dur: 0.018, attack: 0.0006 });
      tone(t, { freq: r(140, 190), freqEnd: 90, gain: 0.22, dur: 0.05, attack: 0.001 });
      noise(t + 0.004, { freq: 900, Q: 3, gain: 0.08, dur: 0.05 });
    },
    space(t) { noise(t, { type: 'lowpass', freq: 1200, gain: 0.2, dur: 0.04, attack: 0.001 }); noise(t + 0.03, { freq: 3000, Q: 4, gain: 0.05, dur: 0.02 }); },
    enter(t) {
      tone(t, { freq: 2637, gain: 0.12, dur: 1.1, attack: 0.001 }); tone(t, { freq: 2637 * 2.4, gain: 0.03, dur: 0.5, attack: 0.001 });
      noise(t + 0.12, { freq: 900, freqEnd: 2400, Q: 1.2, gain: 0.16, dur: 0.45, attack: 0.05 });
      noise(t + 0.6, { type: 'lowpass', freq: 900, gain: 0.25, dur: 0.06, attack: 0.001 });
    },
    del(t) { noise(t, { type: 'lowpass', freq: 1600, gain: 0.18, dur: 0.03 }); tone(t, { freq: 220, gain: 0.08, dur: 0.04 }); }
  };
  const lapis = {     // grafite riscando papel
    key(t) { noise(t, { freq: r(2200, 4200), Q: r(0.6, 1.4), gain: r(0.06, 0.12), dur: r(0.03, 0.07), attack: 0.01 }); },
    space(t) { noise(t, { freq: 1600, Q: 0.8, gain: 0.05, dur: 0.05, attack: 0.01 }); },
    enter(t) { noise(t, { freq: 3000, freqEnd: 1400, Q: 0.9, gain: 0.1, dur: 0.18, attack: 0.02 }); noise(t + 0.2, { type: 'lowpass', freq: 600, gain: 0.08, dur: 0.05 }); },
    del(t) { noise(t, { type: 'lowpass', freq: 900, gain: 0.08, dur: 0.12, attack: 0.02 }); noise(t + 0.06, { type: 'lowpass', freq: 800, gain: 0.07, dur: 0.1, attack: 0.02 }); }
  };
  const membrana = {  // teclado de membrana, abafado
    key(t) { tone(t, { freq: r(170, 220), freqEnd: 110, gain: 0.18, dur: 0.04, attack: 0.002 }); noise(t, { type: 'lowpass', freq: 800, gain: 0.08, dur: 0.03 }); },
    space(t) { tone(t, { freq: 120, freqEnd: 80, gain: 0.22, dur: 0.06, attack: 0.002 }); noise(t, { type: 'lowpass', freq: 500, gain: 0.1, dur: 0.05 }); },
    enter(t) { tone(t, { freq: 140, freqEnd: 90, gain: 0.24, dur: 0.07, attack: 0.002 }); noise(t, { type: 'lowpass', freq: 700, gain: 0.12, dur: 0.06 }); },
    del(t) { tone(t, { freq: 240, freqEnd: 150, gain: 0.14, dur: 0.04, attack: 0.002 }); }
  };
  const bolhas = {    // gotinhas d'água
    key(t) { const f = r(500, 1100); tone(t, { freq: f, freqEnd: f * 2.2, gain: 0.12, dur: 0.07, attack: 0.002 }); },
    space(t) { tone(t, { freq: 320, freqEnd: 760, gain: 0.14, dur: 0.1, attack: 0.002 }); },
    enter(t) { [0, 0.07, 0.14].forEach((d, i) => tone(t + d, { freq: 400 + i * 220, freqEnd: (400 + i * 220) * 2, gain: 0.1, dur: 0.08 })); },
    del(t) { tone(t, { freq: 1200, freqEnd: 500, gain: 0.08, dur: 0.06 }); }
  };
  const penta = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const piano = {     // notas de uma escala pentatônica, nunca desafinam
    key(t) { const f = pick(penta); tone(t, { freq: f, gain: 0.09, dur: 0.6, attack: 0.003 }); tone(t, { freq: f * 2, gain: 0.02, dur: 0.3, attack: 0.003 }); },
    space(t) { tone(t, { freq: 261.63, gain: 0.08, dur: 0.8, attack: 0.004 }); },
    enter(t) { [261.63, 392, 523.25].forEach((f, i) => tone(t + i * 0.06, { freq: f, gain: 0.07, dur: 1.2, attack: 0.004 })); },
    del(t) { tone(t, { freq: 196, gain: 0.06, dur: 0.3, attack: 0.003 }); }
  };
  const giz = {       // giz na lousa
    key(t) { noise(t, { freq: r(3000, 5200), Q: r(2, 5), gain: r(0.05, 0.1), dur: r(0.03, 0.06), attack: 0.004 }); noise(t, { type: 'lowpass', freq: 400, gain: 0.08, dur: 0.02 }); },
    space(t) { noise(t, { type: 'lowpass', freq: 500, gain: 0.12, dur: 0.03 }); },
    enter(t) { noise(t, { freq: 4200, freqEnd: 2600, Q: 3, gain: 0.1, dur: 0.15, attack: 0.01 }); noise(t + 0.16, { type: 'lowpass', freq: 400, gain: 0.14, dur: 0.03 }); },
    del(t) { noise(t, { type: 'lowpass', freq: 1200, gain: 0.08, dur: 0.18, attack: 0.03 }); }
  };

  const caneta = {
    key(t) { noise(t, { freq: r(1300, 2100), freqEnd: 950, Q: 1.2, gain: 0.14, dur: r(0.05, 0.085), attack: 0.007 }); },
    space(t) { noise(t, { freq: 850, gain: 0.06, dur: 0.04 }); },
    enter(t) {
      noise(t, { freq: 1500, freqEnd: 720, gain: 0.12, dur: 0.12, attack: 0.018 });
      noise(t + 0.12, { freq: 2800, gain: 0.07, dur: 0.03 });
    },
    del(t) { noise(t, { freq: 1600, freqEnd: 2200, gain: 0.1, dur: 0.08, attack: 0.02 }); }
  };
  const gizMacio = {
    key(t) {
      noise(t, { freq: r(840, 1300), Q: 0.8, gain: 0.15, dur: 0.055, attack: 0.007 });
      noise(t, { freq: r(2100, 2900), Q: 1.5, gain: 0.04, dur: 0.036 });
    },
    space(t) { noise(t, { type: 'lowpass', freq: 440, gain: 0.16, dur: 0.04 }); },
    enter(t) { noise(t, { freq: 2100, freqEnd: 870, Q: 0.8, gain: 0.12, dur: 0.13, attack: 0.013 }); },
    del(t) { noise(t, { type: 'lowpass', freq: 760, gain: 0.11, dur: 0.19, attack: 0.045 }); }
  };
  const toque = {
    key(t) { tone(t, { freq: r(530, 610), freqEnd: 280, gain: 0.16, dur: 0.04 }); },
    space(t) { tone(t, { freq: 330, freqEnd: 160, gain: 0.15, dur: 0.055 }); },
    enter(t) {
      tone(t, { freq: 440, gain: 0.11, dur: 0.055 });
      tone(t + 0.035, { freq: 622, gain: 0.08, dur: 0.075 });
    },
    del(t) { tone(t, { freq: 420, freqEnd: 175, gain: 0.12, dur: 0.065 }); }
  };

  const teclasCrt = {
    key(t) { clack(t, r(260, 350), 0.14); },
    space(t) { clack(t, 135, 0.19); },
    enter(t) {
      clack(t, 175, 0.2);
      tone(t + 0.032, { freq: 723, type: 'square', lowpass: 1700, gain: 0.055, dur: 0.11 });
    },
    del(t) { tone(t, { freq: 510, freqEnd: 320, type: 'triangle', gain: 0.09, dur: 0.055 }); }
  };
  function echoCripta(t, freq, gain, dur) {
    noise(t, { freq, gain, dur, Q: 1.4 });
    noise(t + 0.09, { freq: freq * 0.64, gain: gain * 0.36, dur: dur * 1.8, Q: 1.1 });
  }
  const ecosCripta = {
    key(t) { echoCripta(t, r(780, 1200), 0.14, 0.065); },
    space(t) { echoCripta(t, 470, 0.13, 0.09); },
    enter(t) {
      echoCripta(t, 520, 0.17, 0.14);
      tone(t, { freq: 102, freqEnd: 78, gain: 0.12, dur: 0.37 });
    },
    del(t) { echoCripta(t, 1600, 0.1, 0.085); }
  };
  function popBolha(t, freq, dur = 0.07) {
    tone(t, { freq, freqEnd: freq * 0.58, gain: 0.13, dur, attack: 0.0015 });
    noise(t, { freq: 1750, gain: 0.035, dur: 0.018, attack: 0.001 });
  }
  const pipoca = {
    key(t) { popBolha(t, r(820, 1220)); },
    space(t) { popBolha(t, 540, 0.09); },
    enter(t) { [523.25, 659.25, 783.99].forEach((freq, i) => popBolha(t + i * 0.065, freq, 0.13)); },
    del(t) { popBolha(t, 460, 0.055); }
  };

  const families = {
    pergaminho, orbita, retro, escritorio, maquina, lapis, membrana, bolhas, piano, giz, caneta, toque, pipoca,
    'giz-macio': gizMacio, 'teclas-crt': teclasCrt, 'ecos-cripta': ecosCripta
  };
  const generic = escritorio;
  let last = 0;

  window.SkrintaSound = {
    play(room, kind) {
      const fam = families[room];
      if (!fam || volume <= 0) return;
      if (!ensure()) return;
      const now = ctx.currentTime;
      if (now - last < 0.012) return;              // evita empilhar sons em rajadas
      last = now;
      (fam[kind] || generic[kind] || fam.key)(now + 0.005);
    },
    setVolume(v) {
      volume = v;
      if (out) out.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
    },
    unlock() { if (ensure() && ambRoom && !amb) startAmbient(ambRoom); },
    ambient(room) {                                 // null para silenciar o ambiente
      ambRoom = room;
      if (!room) return ctx && stopAmbient();
      if (ctx || room) startAmbient(room);
    },
    setAmbientVolume(v) {
      ambVolume = v;
      if (!ctx) return;
      ambOut.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
      if (v > 0 && ambRoom && !amb) startAmbient(ambRoom);
      if (v <= 0) stopAmbient();
    },
    suspend(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }
  };
})();
