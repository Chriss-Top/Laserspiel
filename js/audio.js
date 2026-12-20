/* Laser-Werkstatt – alle Geräusche werden live per Web Audio erzeugt. */
window.LW = window.LW || {};

LW.Audio = (function () {
  var ctx = null, master = null, rauschen = null;
  var stumm = false;
  try { stumm = localStorage.getItem("lw-stumm") === "1"; } catch (e) { /* file:// ohne Storage */ }
  var letzte = {};

  function init() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = stumm ? 0 : 0.55;
      var komp = ctx.createDynamicsCompressor();
      master.connect(komp);
      komp.connect(ctx.destination);
      var len = ctx.sampleRate;
      rauschen = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = rauschen.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function ton(f, dauer, o) {
    o = o || {};
    if (!ctx) return;
    var t0 = ctx.currentTime + (o.delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.typ || "sine";
    osc.frequency.setValueAtTime(f, t0);
    if (o.bis) osc.frequency.exponentialRampToValueAtTime(o.bis, t0 + dauer);
    var vol = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (o.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dauer + 0.05);
  }

  function rausch(dauer, o) {
    o = o || {};
    if (!ctx) return;
    var t0 = ctx.currentTime + (o.delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = rauschen;
    var fil = ctx.createBiquadFilter();
    fil.type = o.filter || "bandpass";
    fil.frequency.setValueAtTime(o.freq || 1500, t0);
    if (o.freqBis) fil.frequency.exponentialRampToValueAtTime(o.freqBis, t0 + dauer);
    fil.Q.value = o.q || 1;
    var g = ctx.createGain();
    var vol = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    src.connect(fil); fil.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + dauer + 0.05);
  }

  var sounds = {
    auswahl: function () { ton(620, 0.09, { typ: "triangle", bis: 930, vol: 0.18 }); },
    drehen: function () {
      rausch(0.04, { freq: 4000, vol: 0.12, filter: "highpass" });
      ton(320, 0.08, { typ: "square", bis: 460, vol: 0.05 });
    },
    kiste: function () {
      ton(150, 0.28, { typ: "sawtooth", bis: 300, vol: 0.09 });
      ton(90, 0.25, { typ: "sine", bis: 60, vol: 0.3, delay: 0.22 });
      rausch(0.12, { freq: 300, vol: 0.25, delay: 0.22, filter: "lowpass" });
    },
    bums: function () { ton(110, 0.15, { typ: "sine", bis: 70, vol: 0.25 }); },
    farbe: function () {
      [880, 1175, 1480, 1760].forEach(function (f, i) { ton(f, 0.18, { typ: "sine", vol: 0.1, delay: i * 0.05 }); });
    },
    nein: function () {
      ton(300, 0.12, { typ: "triangle", bis: 240, vol: 0.12 });
      ton(240, 0.16, { typ: "triangle", bis: 190, vol: 0.12, delay: 0.12 });
    },
    brennen: function () { rausch(0.35, { freq: 3500, q: 0.7, vol: 0.12 }); },
    reissen: function () {
      rausch(0.1, { freq: 5000, vol: 0.4, filter: "highpass" });
      ton(700, 0.25, { typ: "triangle", bis: 120, vol: 0.2 });
    },
    klack: function () {
      rausch(0.03, { freq: 2200, q: 4, vol: 0.35 });
      ton(1200 + Math.random() * 400, 0.03, { typ: "square", vol: 0.05 });
    },
    rollen: function () { rausch(0.6, { freq: 200, freqBis: 400, filter: "lowpass", vol: 0.25 }); },
    knopf: function () {
      ton(200, 0.25, { typ: "square", bis: 700, vol: 0.12 });
      ton(700, 0.3, { typ: "sine", bis: 350, vol: 0.15, delay: 0.2 });
    },
    sensor: function () { ton(500, 0.3, { typ: "sine", bis: 1000, vol: 0.12 }); },
    aufwachen: function () {
      ton(180, 0.7, { typ: "sawtooth", bis: 720, vol: 0.08 });
      for (var i = 0; i < 26; i++) {
        rausch(0.035, { freq: 700 + (i % 3) * 300, q: 3, vol: 0.25, delay: 0.3 + i * 0.055 });
      }
      ton(523, 0.2, { typ: "square", vol: 0.08, delay: 1.0 });
      ton(659, 0.35, { typ: "square", vol: 0.08, delay: 1.15 });
    },
    konfetti: function () {
      rausch(0.2, { freq: 900, freqBis: 200, filter: "lowpass", vol: 0.5 });
      for (var i = 0; i < 6; i++) rausch(0.03, { freq: 3000 + Math.random() * 3000, q: 2, vol: 0.12, delay: 0.1 + Math.random() * 0.5 });
    },
    jubel: function () {
      [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) {
        ton(f, i === 5 ? 0.6 : 0.16, { typ: "triangle", vol: 0.16, delay: 0.3 + i * 0.13 });
      });
    },
    hinweis: function () {
      ton(1320, 0.4, { typ: "sine", vol: 0.12 });
      ton(1760, 0.5, { typ: "sine", vol: 0.1, delay: 0.15 });
    },
    start: function () {
      ton(300, 0.4, { typ: "triangle", bis: 900, vol: 0.15 });
      ton(600, 0.4, { typ: "triangle", bis: 1800, vol: 0.08, delay: 0.1 });
    },
    ding: function () {
      ton(1568, 0.5, { typ: "sine", vol: 0.15 });
      ton(2093, 0.6, { typ: "sine", vol: 0.1, delay: 0.08 });
    },
    maschine_lok: function () {
      // Dampfpfeife
      [0.5, 1.3].forEach(function (d) {
        ton(740, 0.6, { typ: "triangle", vol: 0.12, delay: d, attack: 0.05 });
        ton(932, 0.6, { typ: "triangle", vol: 0.1, delay: d, attack: 0.05 });
        rausch(0.6, { freq: 2500, q: 2, vol: 0.06, delay: d });
      });
      for (var i = 0; i < 12; i++) rausch(0.12, { freq: 600, filter: "lowpass", vol: 0.2, delay: 0.4 + i * 0.25 });
    },
    maschine_roboter: function () {
      [523, 784, 659, 1047, 880, 1319].forEach(function (f, i) { ton(f, 0.1, { typ: "square", vol: 0.06, delay: 0.5 + i * 0.11 }); });
    },
    maschine_rakete: function () {
      rausch(3.5, { freq: 120, freqBis: 900, filter: "lowpass", vol: 0.5, delay: 0.6, attack: 0.6 });
      ton(80, 3, { typ: "sawtooth", bis: 300, vol: 0.06, delay: 1.2 });
    },
    wurf: function () { rausch(0.3, { freq: 600, freqBis: 2400, q: 1.5, vol: 0.18 }); },
    klonk: function () {
      ton(180, 0.12, { typ: "triangle", bis: 90, vol: 0.3 });
      rausch(0.06, { freq: 900, q: 2, vol: 0.2 });
    },
    dick: function () {
      ton(220, 0.5, { typ: "sawtooth", bis: 440, vol: 0.06, delay: 0.05 });
      ton(330, 0.5, { typ: "sine", bis: 660, vol: 0.1, delay: 0.05 });
    },
    fels: function () {
      rausch(0.7, { freq: 300, freqBis: 80, filter: "lowpass", vol: 0.55 });
      ton(90, 0.4, { typ: "sine", bis: 40, vol: 0.35 });
      for (var i = 0; i < 6; i++) rausch(0.05, { freq: 1500 + Math.random() * 1500, q: 3, vol: 0.15, delay: 0.1 + i * 0.09 });
    },
    maschine_satellit: function () {
      // Piep-Funksignal
      [0, 1, 2, 3, 4, 5].forEach(function (i) { ton(i % 2 ? 1760 : 1320, 0.09, { typ: "sine", vol: 0.1, delay: 0.5 + i * 0.14 }); });
      ton(400, 1.2, { typ: "sine", bis: 1600, vol: 0.06, delay: 1.4 });
    },
    maschine_mondauto: function () {
      ton(90, 1.6, { typ: "square", bis: 160, vol: 0.05, delay: 0.5, attack: 0.2 });
      [0, 0.3].forEach(function (d) { ton(660, 0.15, { typ: "triangle", vol: 0.14, delay: 1.9 + d }); });
    },
    maschine_ufo: function () {
      ton(300, 2.5, { typ: "sine", bis: 1200, vol: 0.1, delay: 0.5, attack: 0.3 });
      ton(310, 2.5, { typ: "sine", bis: 1250, vol: 0.08, delay: 0.5, attack: 0.3 });
      [880, 988, 784, 392, 587].forEach(function (f, i) { ton(f, 0.3, { typ: "triangle", vol: 0.1, delay: 0.6 + i * 0.3 }); });
    },
    maschine_uboot: function () {
      [0, 0.9].forEach(function (d) { ton(1200, 0.5, { typ: "sine", vol: 0.12, delay: 0.5 + d }); });
      for (var i = 0; i < 8; i++) ton(300 + Math.random() * 500, 0.12, { typ: "sine", bis: 900, vol: 0.08, delay: 0.6 + i * 0.18 });
    },
    maschine_krabbe: function () {
      for (var i = 0; i < 8; i++) rausch(0.05, { freq: 3000, q: 3, vol: 0.25, delay: 0.5 + i * 0.16 });
    },
    maschine_schatztruhe: function () {
      ton(160, 0.4, { typ: "sawtooth", bis: 120, vol: 0.06, delay: 0.4 });
      [1568, 2093, 2637, 3136, 2637, 3136].forEach(function (f, i) { ton(f, 0.4, { typ: "sine", vol: 0.08, delay: 0.9 + i * 0.1 }); });
    },
    finale: function () {
      [523, 659, 784, 659, 784, 1047, 1319, 1568].forEach(function (f, i) {
        ton(f, 0.35, { typ: "triangle", vol: 0.15, delay: i * 0.16 });
        ton(f / 2, 0.35, { typ: "sine", vol: 0.1, delay: i * 0.16 });
      });
    }
  };

  return {
    init: init,
    spiele: function (name, minAbstand) {
      if (!ctx || stumm || !sounds[name]) return;
      var jetzt = ctx.currentTime;
      if (minAbstand && letzte[name] && jetzt - letzte[name] < minAbstand) return;
      letzte[name] = jetzt;
      try { sounds[name](); } catch (e) { /* nie das Spiel stören */ }
    },
    istStumm: function () { return stumm; },
    umschalten: function () {
      stumm = !stumm;
      try { localStorage.setItem("lw-stumm", stumm ? "1" : "0"); } catch (e) { /* egal */ }
      if (master) master.gain.value = stumm ? 0 : 0.55;
      return stumm;
    }
  };
})();
