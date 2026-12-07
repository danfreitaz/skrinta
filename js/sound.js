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

  function position(node, dest, pan) {
    if (pan === undefined || !ctx.createStereoPanner) {
      node.connect(dest);
      return;
    }
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    node.connect(stereo).connect(dest);
  }

  /* Ruído filtrado: arranhados, cliques, atrito */
  function noise(t, o) {
    const src = ctx.createBufferSource();
    src.buffer = o.dest ? loop('white') : noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.freq, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(o.freqEnd, t + o.dur);
    f.Q.value = o.Q || 1;
    const g = ctx.createGain();
    env(g, t, o.gain, o.attack || 0.002, o.dur);
    src.connect(f).connect(g);
    position(g, o.dest || out, o.pan);
    const maxOffset = o.dest ? src.buffer.duration - o.dur - 0.05 : 0.8;
    src.start(t, r(0, Math.max(0, maxOffset)), o.dur + 0.05);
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
    node.connect(g);
    position(g, o.dest || out, o.pan);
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
    const rate = 22050;
    const seconds = { white: 29, pink: 37, brown: 47 }[kind];
    const len = rate * seconds;
    const buf = ctx.createBuffer(1, len, rate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === 'pink') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.05) * 2.2; }
      else d[i] = w;
    }
    // O fim mistura com o início. O ponto de retorno pula o trecho já ouvido.
    const overlap = rate / 2;
    for (let i = 0; i < overlap; i++) {
      const blend = i / (overlap - 1);
      const index = len - overlap + i;
      d[index] = d[index] * (1 - blend) + d[i] * blend;
    }
    return (loops[kind] = buf);
  }
  function bed(A, kind, filt, gain, pan) {
    const src = ctx.createBufferSource();
    src.buffer = loop(kind);
    src.loop = true;
    src.loopStart = 0.5;
    const f = ctx.createBiquadFilter(); f.type = filt.type || 'lowpass'; f.frequency.value = filt.freq; f.Q.value = filt.Q || 0.7;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(f).connect(g);
    position(g, A.bus, pan);
    src.start(ctx.currentTime, r(src.loopStart, src.buffer.duration));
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
        if (!A.alive) return;
        if (ctx.state === 'running') fn(ctx.currentTime + 0.02);
        go();
      }, r(min, max));
      A.timers.add(timer);
    };
    go();
  }

  const AMBIENTS = {
    lareira(A) {
      bed(A, 'brown', { freq: 330 }, 0.17);
      const brasas = bed(A, 'white', { type: 'bandpass', freq: 2400, Q: 0.7 }, 0.025);
      lfo(A, brasas.g.gain, 0.031, 0.012);
      every(A, 650, 4100, (t) => {
        const pan = r(-0.4, 0.4);
        const count = pick([1, 1, 2, 4, 7]);
        for (let i = 0; i < count; i++) {
          noise(t, { type: 'highpass', freq: r(900, 4700), gain: r(0.045, 0.18),
            dur: r(0.008, 0.035), attack: 0.0007, pan, dest: A.bus });
          t += r(0.035, 0.29);
        }
      });
      every(A, 14000, 48000, (t) => {
        noise(t, { type: 'lowpass', freq: 620, freqEnd: 160, gain: 0.22, dur: 0.8, attack: 0.04, dest: A.bus });
        noise(t + 0.3, { freq: 1450, gain: 0.13, dur: 1.9, attack: 0.32, dest: A.bus });
      });
    },
    nave(A) {
      const drive = hum(A, 54, 0.105, 'triangle');
      hum(A, 81.2, 0.055);
      hum(A, 108.7, 0.03);
      lfo(A, drive.o.frequency, 0.017, 1.9);
      lfo(A, drive.g.gain, 0.023, 0.024);
      bed(A, 'pink', { type: 'bandpass', freq: 920, Q: 1.3 }, 0.036, -0.45);
      every(A, 18000, 53000, (t) => {
        const count = pick([2, 3, 5]);
        const base = r(630, 940);
        for (let i = 0; i < count; i++) {
          tone(t, { freq: base * pick([1, 1.25, 1.6]), gain: 0.037, dur: r(0.07, 0.2), pan: 0.5, dest: A.bus });
          t += r(0.13, 0.43);
        }
      });
      every(A, 26000, 69000, (t) => tone(t, {
        freq: 57, freqEnd: 76, type: 'triangle', gain: 0.1, dur: r(7, 12), attack: 2.8, dest: A.bus
      }));
    },
    ventoinha(A) {
      const blades = bed(A, 'pink', { type: 'bandpass', freq: 330, Q: 1.8 }, 0.14);
      lfo(A, blades.g.gain, 22.7, 0.027);
      lfo(A, blades.f.frequency, 0.025, 75);
      const motor = hum(A, 114, 0.045, 'triangle');
      lfo(A, motor.o.frequency, 0.032, 9);
      every(A, 11000, 37000, (t) => {
        const count = r(3, 12);
        for (let i = 0; i < count; i++) {
          noise(t, { type: 'highpass', freq: r(1450, 3100), gain: r(0.026, 0.085),
            dur: 0.018, attack: 0.0007, pan: -0.35, dest: A.bus });
          t += r(0.028, 0.15);
        }
      });
    },
    cafeteria(A) {
      const crowd = bed(A, 'brown', { type: 'bandpass', freq: 380, Q: 0.65 }, 0.18);
      lfo(A, crowd.g.gain, 0.023, 0.04);
      for (const pan of [-0.65, 0.25, 0.68]) {
        const voice = bed(A, 'pink', { type: 'bandpass', freq: r(310, 760), Q: 3 }, 0, pan);
        every(A, 6200, 14500, (t) => {
          const phrase = r(1.9, 5.9);
          const register = r(260, 650);
          for (let offset = 0; offset < phrase; offset += r(0.12, 0.43)) {
            voice.g.gain.setTargetAtTime(r(0.01, 0.17), t + offset, 0.08);
            voice.f.frequency.setTargetAtTime(register * r(0.78, 1.42), t + offset, 0.07);
          }
          voice.g.gain.setTargetAtTime(0, t + phrase, 0.15);
        });
      }
      every(A, 5200, 19000, (t) => {
        const freq = r(1900, 3100), pan = r(-0.55, 0.55);
        tone(t, { freq, gain: 0.055, dur: 0.46, pan, dest: A.bus });
        tone(t + r(0.09, 0.23), { freq: freq * 1.63, gain: 0.026, dur: 0.25, pan, dest: A.bus });
      });
      every(A, 22000, 71000, (t) => noise(t, {
        type: 'highpass', freq: 2900, freqEnd: 1550, gain: 0.085, dur: r(2.6, 6), attack: 0.38, pan: 0.6, dest: A.bus
      }));
    },
    chuva(A) {
      const telhado = bed(A, 'pink', { type: 'highpass', freq: 1100 }, 0.19, -0.2);
      const vidro = bed(A, 'white', { type: 'bandpass', freq: 3900, Q: 0.9 }, 0.09, 0.32);
      lfo(A, telhado.g.gain, 0.015, 0.055);
      lfo(A, vidro.g.gain, 0.023, 0.03);
      every(A, 500, 2700, (t) => {
        const pan = r(-0.7, 0.7);
        const count = pick([1, 1, 2, 3]);
        for (let i = 0; i < count; i++) {
          const freq = r(720, 1640);
          tone(t, { freq, freqEnd: freq * 0.54, gain: r(0.018, 0.052), dur: r(0.06, 0.15), pan, dest: A.bus });
          t += r(0.08, 0.31);
        }
      });
      every(A, 24000, 77000, (t) => noise(t, {
        type: 'lowpass', freq: 210, freqEnd: 63, gain: r(0.17, 0.36), dur: r(6, 13), attack: 2, dest: A.bus
      }));
    },
    mar(A) {
      bed(A, 'brown', { freq: 270 }, 0.09);
      const onda = (t) => {
        const dur = r(6.5, 13);
        const attack = dur * r(0.28, 0.47);
        const pan = r(-0.45, 0.45);
        noise(t, { type: 'lowpass', freq: 850, freqEnd: 270, gain: r(0.23, 0.36), dur, attack, pan, dest: A.bus });
        noise(t + attack * 0.72, { type: 'bandpass', freq: 2250, freqEnd: 870, Q: 0.6,
          gain: r(0.13, 0.23), dur: dur * 0.72, attack: 0.6, pan, dest: A.bus });
      };
      onda(ctx.currentTime + 0.02);
      every(A, 5500, 14600, onda);
      every(A, 29000, 76000, (t) => {
        const freq = r(1060, 1510);
        tone(t, { freq, freqEnd: freq * 0.72, gain: 0.036, dur: 0.46, attack: 0.09, pan: -0.64, dest: A.bus });
        tone(t + 0.56, { freq: freq * 0.86, freqEnd: freq * 0.59, gain: 0.022, dur: 0.42, attack: 0.07, pan: -0.5, dest: A.bus });
      });
    },
    floresta(A) {
      const riacho = bed(A, 'white', { type: 'bandpass', freq: 1860, Q: 0.62 }, 0.115, -0.5);
      lfo(A, riacho.f.frequency, 0.071, 370);
      const insetos = bed(A, 'white', { type: 'bandpass', freq: 6400, Q: 9 }, 0.037, 0.65);
      lfo(A, insetos.g.gain, 2.9, 0.023);
      every(A, 3400, 18500, (t) => {
        const base = r(1750, 3400), pan = r(-0.8, 0.8);
        const call = pick([[1, 1.24], [1.14, 1, 0.87], [1, 1, 1.17, 1.42]]);
        for (const step of call) {
          const freq = base * step;
          tone(t, { freq, freqEnd: freq * r(0.83, 1.27), gain: r(0.025, 0.056),
            dur: r(0.09, 0.22), attack: 0.013, pan, dest: A.bus });
          t += r(0.16, 0.4);
        }
      });
      every(A, 17000, 46000, (t) => noise(t, {
        freq: 3300, freqEnd: 1600, gain: 0.13, dur: r(2.3, 5.8), attack: 0.9, pan: 0.5, dest: A.bus
      }));
    },
    janela(A) {
      const breeze = bed(A, 'pink', { type: 'bandpass', freq: 470, Q: 1.15 }, 0.064);
      lfo(A, breeze.g.gain, 0.026, 0.035);
      const rajada = (t) => {
        const pan = r(-0.44, 0.44);
        const dur = r(6.2, 12.8);
        noise(t, { freq: 880, freqEnd: r(290, 510), Q: 1.4, gain: r(0.14, 0.22),
          dur, attack: r(1.8, 3.7), pan, dest: A.bus });
        noise(t + 1.2, { freq: 2850, freqEnd: 1700, gain: 0.083, dur: dur * 0.65, attack: 1.4, pan, dest: A.bus });
      };
      rajada(ctx.currentTime + 0.03);
      every(A, 12500, 37000, rajada);
      every(A, 19000, 58000, (t) => noise(t, {
        freq: 1100, freqEnd: 410, Q: 3.3, gain: 0.10, dur: 0.77, attack: 0.11, pan: -0.42, dest: A.bus
      }));
    },
    'sala-vazia'(A) {
      bed(A, 'brown', { freq: 190 }, 0.11);
      hum(A, 120, 0.035, 'triangle');
      const corredor = bed(A, 'pink', { type: 'bandpass', freq: 360, Q: 1.65 }, 0.055, -0.48);
      lfo(A, corredor.g.gain, 0.017, 0.037);
      every(A, 9500, 38000, (t) => {
        const count = pick([2, 3, 5, 6]);
        for (let i = 0; i < count; i++) {
          noise(t, { type: 'lowpass', freq: 490, gain: 0.13 - 0.012 * i, dur: 0.28, attack: 0.012, pan: -0.6, dest: A.bus });
          noise(t + 0.17, { freq: 570, gain: 0.037, dur: 0.42, pan: -0.22, dest: A.bus });
          t += r(0.32, 0.65);
        }
      });
      every(A, 27000, 70000, (t) => tone(t, {
        freq: 620, freqEnd: 510, type: 'triangle', gain: 0.026, dur: r(1.8, 3.6), attack: 0.25, pan: 0.5, dest: A.bus
      }));
    },
    'ruido-marrom'(A) {
      bed(A, 'brown', { freq: 280 }, 0.38);
      bed(A, 'brown', { freq: 470 }, 0.16, -0.29);
      bed(A, 'brown', { freq: 470 }, 0.16, 0.29);
    },
    'tubo-crt'(A) {
      hum(A, 60, 0.095, 'triangle');
      hum(A, 120, 0.027);
      const flyback = hum(A, 7260, 0.0032);
      lfo(A, flyback.o.frequency, 0.27, 110);
      bed(A, 'white', { type: 'bandpass', freq: 3650, Q: 1.6 }, 0.046);
      every(A, 9800, 36000, (t) => {
        const count = pick([1, 2, 5]);
        for (let i = 0; i < count; i++) {
          noise(t, { type: 'highpass', freq: r(1650, 3800), gain: r(0.045, 0.1),
            dur: r(0.023, 0.16), attack: 0.006, dest: A.bus });
          t += r(0.06, 0.28);
        }
      });
    },
    cemiterio(A) {
      bed(A, 'brown', { freq: 150 }, 0.17);
      const vento = bed(A, 'pink', { type: 'bandpass', freq: 290, Q: 2.5 }, 0.13);
      lfo(A, vento.f.frequency, 0.035, 95);
      lfo(A, vento.g.gain, 0.028, 0.065);
      every(A, 9300, 33000, (t) => {
        const root = pick([98, 110, 123.47]), pan = r(-0.7, 0.7);
        const dur = r(5, 11);
        for (const [ratio, gain] of [[1, 0.049], [1.49, 0.023], [2.06, 0.012]]) {
          tone(t, { freq: root * ratio, freqEnd: root * ratio * 0.78, gain, dur, attack: 1.8, pan, dest: A.bus });
        }
        noise(t + 0.45, { freq: 920, freqEnd: 460, Q: 2.4, gain: 0.11, dur: dur * 0.8, attack: 1.3, pan, dest: A.bus });
      });
      every(A, 30000, 76000, (t) => {
        const bell = pick([139, 156, 178]);
        for (const ratio of [1, 2.39, 3.75]) {
          tone(t, { freq: bell * ratio, gain: 0.047 / ratio, dur: 8 / Math.sqrt(ratio), attack: 0.018, pan: 0.56, dest: A.bus });
        }
      });
    },
    caixinha(A) {
      const phrases = [
        [[72, 0], [76, 1], [79, 1.8], [84, 3.2], [83, 4.8], [79, 5.6]],
        [[74, 0], [77, 0.75], [81, 2], [86, 3], [84, 4.6], [81, 5.5]],
        [[76, 0], [79, 1.3], [84, 2.2], [88, 3.5], [86, 5], [84, 6.1]],
        [[79, 0], [83, 1.15], [86, 2.65], [84, 4], [79, 5.15], [76, 6.2]],
        [[81, 0], [84, 0.85], [88, 2.45], [86, 3.8], [84, 4.9], [81, 6]]
      ];
      let index = Math.floor(r(0, phrases.length));
      const playPhrase = (t) => {
        const phrase = phrases[index];
        index = (index + pick([1, 1, 2])) % phrases.length;
        const tempo = r(0.92, 1.15);
        const notes = [[phrase[0][0] - 24, 0.04], ...phrase, [phrase[0][0] - 17, 3.65]];
        for (const [note, offset] of notes) {
          const at = t + offset * tempo;
          const freq = 440 * 2 ** ((note - 69) / 12);
          const gain = r(0.043, 0.064), pan = r(-0.23, 0.23);
          tone(at, { freq, gain, dur: r(0.95, 1.65), pan, dest: A.bus });
          tone(at, { freq: freq * 2.009, gain: gain * 0.25, dur: 0.56, pan, dest: A.bus });
        }
      };
      playPhrase(ctx.currentTime + 0.6);
      every(A, 9600, 16600, playPhrase);
    },
    'abrigo-rochoso'(A) {
      const gruta = bed(A, 'brown', { type: 'bandpass', freq: 155, Q: 0.85 }, 0.2);
      lfo(A, gruta.g.gain, 0.019, 0.054);
      const rio = bed(A, 'pink', { type: 'bandpass', freq: 1060, Q: 0.55 }, 0.092, 0.58);
      lfo(A, rio.f.frequency, 0.034, 370);
      every(A, 3600, 16900, (t) => {
        const pitch = r(940, 1760), pan = r(-0.64, -0.2);
        for (const [delay, level] of [[0, 1], [0.24, 0.31], [0.51, 0.12]]) {
          tone(t + delay, { freq: pitch, freqEnd: pitch * 0.53, gain: 0.065 * level,
            dur: 0.18 + delay * 0.45, pan: pan + delay * 0.37, dest: A.bus });
        }
      });
      every(A, 17000, 49000, (t) => {
        const dur = r(5.5, 10);
        noise(t, { freq: 600, freqEnd: 255, Q: 1.7, gain: 0.16, dur, attack: 2, pan: -0.44, dest: A.bus });
        noise(t + 1.8, { freq: 3700, freqEnd: 1700, gain: 0.085, dur: dur * 0.65,
          attack: 1.4, pan: 0.45, dest: A.bus });
      });
    },
    'sala-mensagens'(A) {
      const ar = bed(A, 'pink', { type: 'bandpass', freq: 570, Q: 0.62 }, 0.085);
      lfo(A, ar.g.gain, 0.021, 0.042);
      const acordo = (t) => {
        const root = pick([164.81, 174.61, 196, 220]);
        const dur = r(9, 15);
        for (const [ratio, pan] of [[1, 0], [1.5, -0.55], [2.24, 0.55]]) {
          tone(t + r(0, 0.65), { freq: root * ratio, freqEnd: root * ratio * r(0.996, 1.004),
            gain: 0.027, dur, attack: 3.4, pan, dest: A.bus });
        }
      };
      acordo(ctx.currentTime + 0.05);
      every(A, 13000, 24000, acordo);
      every(A, 22000, 59000, (t) => {
        const freq = pick([392, 440, 523.25]), pan = r(-0.66, 0.66);
        tone(t, { freq, gain: 0.028, dur: 0.52, attack: 0.018, pan, dest: A.bus });
        tone(t + r(0.12, 0.26), { freq: freq * 1.5, gain: 0.017, dur: 0.75, attack: 0.025, pan, dest: A.bus });
      });
    },
    imprensa(A) {
      const rolos = bed(A, 'pink', { type: 'bandpass', freq: 420, Q: 1.6 }, 0.14, -0.44);
      lfo(A, rolos.g.gain, 6.7, 0.045);
      lfo(A, rolos.f.frequency, 0.022, 155);
      const motor = hum(A, 91, 0.049, 'triangle');
      lfo(A, motor.o.frequency, 0.018, 11);
      every(A, 4200, 15800, (t) => {
        const count = pick([2, 3, 5, 7]), pan = r(0.28, 0.69);
        for (let i = 0; i < count; i++) {
          noise(t, { freq: r(1260, 2490), freqEnd: r(650, 910), Q: 0.68, gain: r(0.064, 0.13),
            dur: r(0.2, 0.45), attack: 0.022, pan, dest: A.bus });
          t += r(0.16, 0.45);
        }
      });
      every(A, 21000, 53000, (t) => {
        tone(t, { freq: 105, freqEnd: 74, type: 'triangle', gain: 0.092,
          dur: r(5, 8), attack: 1.2, pan: -0.35, dest: A.bus });
        noise(t + 0.18, { type: 'lowpass', freq: 620, freqEnd: 250, gain: 0.15,
          dur: 0.28, attack: 0.014, pan: 0.4, dest: A.bus });
      });
    },
    biblioteca(A) {
      bed(A, 'brown', { freq: 160 }, 0.09);
      every(A, 1650, 2250, (t) => {
        noise(t, { freq: r(1350, 1880), Q: 4, gain: 0.045, dur: 0.027, pan: -0.5, dest: A.bus });
        noise(t + r(0.8, 1), { freq: 1160, Q: 3.7, gain: 0.032, dur: 0.03, pan: -0.5, dest: A.bus });
      });
      every(A, 6300, 23800, (t) => {
        const pan = r(-0.22, 0.56);
        noise(t, { freq: 960, freqEnd: 1950, Q: 0.7, gain: 0.13, dur: r(0.38, 0.58), attack: 0.12, pan, dest: A.bus });
        noise(t + r(0.28, 0.46), { freq: 2700, freqEnd: 1100, gain: 0.1, dur: 0.45, attack: 0.06, pan, dest: A.bus });
      });
      every(A, 26000, 68000, (t) => noise(t, {
        type: 'lowpass', freq: 390, freqEnd: 165, gain: 0.18, dur: 0.38, attack: 0.019, pan: 0.62, dest: A.bus
      }));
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

  const cinzel = {
    key(t) {
      noise(t, { freq: r(2100, 3600), gain: 0.22, dur: 0.039, Q: 2.6, attack: 0.001 });
      tone(t, { freq: r(690, 860), freqEnd: 550, gain: 0.11, dur: 0.092 });
      noise(t + 0.024, { freq: 1480, freqEnd: 890, gain: 0.09, dur: 0.067 });
    },
    space(t) { noise(t, { freq: 980, freqEnd: 440, gain: 0.14, dur: 0.12, attack: 0.018 }); },
    enter(t) {
      noise(t, { type: 'lowpass', freq: 740, gain: 0.21, dur: 0.23, attack: 0.006 });
      tone(t + 0.046, { freq: 346, freqEnd: 279, gain: 0.13, dur: 0.24 });
    },
    del(t) { noise(t, { freq: 1790, freqEnd: 720, gain: 0.13, dur: 0.17, attack: 0.019 }); }
  };
  const toquesChat = {
    key(t) { tone(t, { type: 'triangle', freq: r(370, 490), freqEnd: 245, gain: 0.112, dur: 0.043 }); },
    space(t) { tone(t, { freq: 289, freqEnd: 188, gain: 0.12, dur: 0.07 }); },
    enter(t) {
      tone(t, { freq: 466.16, gain: 0.115, dur: 0.17 });
      tone(t + 0.065, { freq: 698.46, gain: 0.07, dur: 0.24 });
    },
    del(t) { tone(t, { type: 'triangle', freq: 595, freqEnd: 420, gain: 0.085, dur: 0.048 }); }
  };
  const redacao = {
    key(t) {
      clack(t, r(195, 245), 0.13);
      noise(t + 0.029, { freq: 1170, Q: 3, gain: 0.075, dur: 0.025 });
    },
    space(t) {
      clack(t, 116, 0.15);
      noise(t + 0.016, { type: 'lowpass', freq: 470, gain: 0.10, dur: 0.049 });
    },
    enter(t) {
      clack(t, 152, 0.21);
      noise(t + 0.055, { freq: 1410, freqEnd: 510, gain: 0.14, dur: 0.18, attack: 0.014 });
    },
    del(t) { clack(t, 290, 0.11); }
  };

  const families = {
    pergaminho, orbita, retro, escritorio, maquina, lapis, membrana, bolhas, piano, giz, caneta, toque, pipoca,
    cinzel, redacao, 'toques-chat': toquesChat,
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
