/* ==========================================================
   Skrinta · sons sintetizados (Web Audio, sem arquivos)
   Cada sala tem uma família: key, space, enter, del.
   ========================================================== */
(function () {
  'use strict';

  let ctx = null, out = null, noiseBuf = null;
  let volume = 0.6;
  const r = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      out = ctx.createGain();
      out.gain.value = volume;
      out.connect(comp).connect(ctx.destination);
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
    src.connect(f).connect(g).connect(out);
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
    node.connect(g).connect(out);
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
    }
  };

  const families = { pergaminho, orbita, retro, escritorio };
  let last = 0;

  window.SkrintaSound = {
    play(room, kind) {
      const fam = families[room];
      if (!fam || volume <= 0) return;
      if (!ensure()) return;
      const now = ctx.currentTime;
      if (now - last < 0.012) return;              // evita empilhar sons em rajadas
      last = now;
      (fam[kind] || fam.key)(now + 0.005);
    },
    setVolume(v) {
      volume = v;
      if (out) out.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
    },
    unlock() { ensure(); }
  };
})();
