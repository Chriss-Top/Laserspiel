/* Laser-Werkstatt – Spielablauf, Steuerung, Hinweise */
(function () {
  var C = LW.CONFIG, Z = LW.Zeichnen, A = LW.Audio;
  var W = Z.W, H = Z.H, BODEN = Z.BODEN, FUSS = 690;

  var canvas, ctx;
  var hintergruende = {}; // vorgezeichnet je Thema
  var skala = 1, dpr = 1;

  var S = {
    modus: "welten",     // welten | spiel | gewonnen | finale
    weltIndex: 0,
    welt: null,
    weltWahl: 0,
    t: 0,
    levelIndex: 0,
    objekte: [],
    reihenfolge: [],
    auswahl: 0,
    partikel: [],
    figuren: [],
    hinweis: { timer: 0, best: 0, aktiv: false },
    zeigeWeiter: false,
    modusT: 0
  };
  LW.spiel = S; // für Tests und spätere Werkzeuge (Level-Editor)

  // ------------------------------------------------------------------ Hilfen
  function norm180(a) { return ((a % 180) + 180) % 180; }
  function gleichWinkel(a, b) { var d = Math.abs(norm180(a) - norm180(b)); return d < 0.01 || Math.abs(d - 180) < 0.01; }
  function kraefte(cfg) { return Array.isArray(cfg.kraft) ? cfg.kraft : [cfg.kraft]; }
  function farbName(o) { return C.farbReihenfolge[o.farbIndex]; }
  function zufall(a, b) { return a + Math.random() * (b - a); }

  var STEIN_MAX = 3; // Papas Steine: klein, mittel, groß

  function figurFuer(typ) {
    for (var i = 0; i < S.figuren.length; i++) if (kraefte(S.figuren[i].cfg).indexOf(typ) >= 0) return S.figuren[i];
    return S.figuren[0];
  }

  // ------------------------------------------------------------------ Welten & Fortschritt
  var fortschritt = {};
  try { fortschritt = JSON.parse(localStorage.getItem("lw-fortschritt") || "{}") || {}; } catch (e) { fortschritt = {}; }
  function geschafft(welt) { return Math.min(welt.levels.length, fortschritt[welt.id] || 0); }
  function speichereFortschritt() {
    var w = S.welt;
    fortschritt[w.id] = Math.max(fortschritt[w.id] || 0, S.levelIndex + 1);
    try { localStorage.setItem("lw-fortschritt", JSON.stringify(fortschritt)); } catch (e) { /* egal */ }
  }
  function ersteOffeneWelt() {
    for (var i = 0; i < LW.WELTEN.length; i++) if (geschafft(LW.WELTEN[i]) < LW.WELTEN[i].levels.length) return i;
    return 0;
  }
  function hintergrund(thema) {
    if (!hintergruende[thema]) {
      var cv = document.createElement("canvas");
      cv.width = W * 2; cv.height = H * 2;
      var bc = cv.getContext("2d");
      bc.scale(2, 2);
      Z.hintergrund(bc, thema);
      hintergruende[thema] = cv;
    }
    return hintergruende[thema];
  }
  function thema() { return S.welt ? S.welt.thema : "werkstatt"; }

  function zurWeltwahl(auswahl) {
    S.modus = "welten";
    S.modusT = 0;
    S.zeigeWeiter = false;
    S.partikel = [];
    S.weltWahl = auswahl != null ? auswahl : ersteOffeneWelt();
    S.welt = LW.WELTEN[S.weltWahl];
    S.vorschauT = 0;
  }

  function starteWelt(wi) {
    S.weltIndex = wi;
    S.welt = LW.WELTEN[wi];
    var n = geschafft(S.welt);
    ladeLevel(n >= S.welt.levels.length ? 0 : n);
  }

  // ------------------------------------------------------------------ Figuren
  function erzeugeFiguren() {
    S.figuren = C.team.map(function (cfg, i) {
      var f = {
        cfg: cfg, x: 150 + i * 120, y: FUSS, zielX: 150 + i * 120, richtung: 1,
        laufen: false, schrittPhase: 0, armeHoch: 0, jubelT: 0, jubel: 0,
        sprung: 0, sprungV: 0, quetsch: 0, aktiv: false, aktionT: 0, bild: null, phase: i * 1.7
      };
      if (cfg.bild) {
        var img = new Image();
        img.onload = function () { f.bild = img; };
        img.onerror = function () { f.bild = null; };
        img.src = cfg.bild;
      }
      return f;
    });
  }

  function huepfen(f, staerke) {
    if (f.sprung <= 0.01) { f.sprungV = staerke || 320; f.quetsch = 0.6; }
  }

  function updateFiguren(dt) {
    var obj = S.modus === "spiel" ? aktuellesObjekt() : null;
    var aktive = obj ? figurFuer(obj.typ) : null;
    S.figuren.forEach(function (f) { f.aktiv = f === aktive; });

    if (aktive && obj) {
      // Papa wirft aus ein paar Schritten Abstand, die anderen stellen sich direkt daneben
      var abstand = obj.typ === "stein" ? 150 : 62;
      var z = obj.x - abstand;
      if (z < 50) z = obj.x + abstand;
      aktive.zielX = Math.max(45, Math.min(W - 45, z));
      // die anderen machen Platz und feuern in der Nähe an
      var platz = [];
      S.figuren.forEach(function (f) {
        if (f === aktive) return;
        var seite = f.x < aktive.zielX ? -1 : 1;
        var ziel = f.zielX;
        if (Math.abs(ziel - aktive.zielX) < 110) ziel = aktive.zielX + seite * 115;
        platz.forEach(function (p) { if (Math.abs(ziel - p) < 110) ziel = p + seite * 115; });
        if (ziel < 45 || ziel > W - 45) ziel = aktive.zielX - seite * 115 * (platz.length + 1);
        f.zielX = Math.max(45, Math.min(W - 45, ziel));
        platz.push(f.zielX);
      });
    }

    S.figuren.forEach(function (f) {
      var dx = f.zielX - f.x;
      if (Math.abs(dx) > 3) {
        var v = 330 * dt;
        f.x += Math.sign(dx) * Math.min(Math.abs(dx), v);
        f.laufen = true;
        f.richtung = Math.sign(dx);
        f.schrittPhase += dt * 13;
      } else {
        f.laufen = false;
        if (f.aktiv && obj) f.richtung = obj.x >= f.x ? 1 : -1;
        else if (aktive) f.richtung = aktive.x >= f.x ? 1 : -1;
      }
      f.aktionT = Math.max(0, f.aktionT - dt);
      f.wurfT = Math.max(0, (f.wurfT || 0) - dt);
      f.jubelT = Math.max(0, f.jubelT - dt);

      var zielArme = 0;
      if (S.modus === "gewonnen" || S.modus === "finale") zielArme = 1;
      else if (f.aktiv && f.aktionT > 0 && obj && obj.typ === "kiste") zielArme = 1;
      else if (f.aktiv && f.aktionT > 0) zielArme = 0.55;
      else if (!f.aktiv && f.jubelT > 0) zielArme = 0.6 + 0.4 * Math.sin(S.t * 9 + f.phase);
      f.armeHoch += (zielArme - f.armeHoch) * Math.min(1, dt * 10);
      f.zeigen = f.aktiv && f.aktionT > 0 && obj && obj.typ !== "kiste" && obj.typ !== "stein";
      f.jubel = (S.modus === "gewonnen" || S.modus === "finale" || f.jubelT > 0) ? 1 : 0;

      // Springen
      if (f.sprung > 0 || f.sprungV > 0) {
        f.sprung += f.sprungV * dt;
        f.sprungV -= 1500 * dt;
        if (f.sprung <= 0) { f.sprung = 0; f.sprungV = 0; f.quetsch = 0.5; }
      }
      f.quetsch += (0 - f.quetsch) * Math.min(1, dt * 8);
      if ((S.modus === "gewonnen" || S.modus === "finale") && f.sprung === 0 && Math.random() < dt * 3) huepfen(f, zufall(280, 420));
    });
  }

  // ------------------------------------------------------------------ Level
  function ladeLevel(i) {
    var L = JSON.parse(JSON.stringify(S.welt.levels[i]));
    S.levelIndex = i;
    S.level = L;
    S.modus = "spiel";
    S.modusT = 0;
    S.zeigeWeiter = false;
    S.partikel = [];
    S.weckenIn = -1;
    S.physikT = -1;
    S.angeschubst = 0;

    S.objekte = L.objekte.map(function (o) {
      if (o.typ === "spiegel") { o.winkelZiel = o.winkel; o.winkelAnzeige = o.winkel; }
      if (o.typ === "kiste") {
        o.posIndex = o.start || 0;
        var p = o.positionen[o.posIndex];
        o.x = p.x; o.y = p.y; o.ax = p.x; o.ay = p.y; o.wackel = 0; o.wackelT = 0;
      }
      if (o.typ === "farbrad") {
        o.farbIndex = Math.max(0, C.farbReihenfolge.indexOf(o.farbe));
        o.farbAnzeige = o.farbIndex;
      }
      if (o.typ === "stein") {
        // groesse: was Papa zuletzt geworfen hat; wirk: der Stein, der schon im Halter liegt
        o.groesse = Math.max(0, Math.min(STEIN_MAX, o.groesse || 0));
        o.wirk = o.groesse; o.wackel = 0; o.wackelT = 0; o.landT = 0;
      }
      return o;
    });
    S.reihenfolge = S.objekte.map(function (o, idx) { return idx; }).sort(function (a, b) {
      return (S.objekte[a].x - S.objekte[b].x) || (S.objekte[a].y - S.objekte[b].y);
    });
    S.auswahl = 0;

    var def = Z.MASCHINEN[L.maschine.typ];
    S.maschine = { typ: L.maschine.typ, x: L.maschine.x, wach: false, wachT: 0, def: def, sensorZustand: null };
    S.sensoren = [];
    if (def.sensor && L.maschine.sensor !== false) {
      var eigen = { id: "maschine", x: L.maschine.x + def.sensor.dx, y: BODEN + def.sensor.dy, farbe: L.maschine.sensorFarbe || null, staerke: L.maschine.sensorStaerke || 0, eingebaut: true };
      S.maschine.sensorZustand = eigen;
      S.sensoren.push(eigen);
    }
    (L.sensoren || []).forEach(function (s) { s.eingebaut = false; S.sensoren.push(s); });
    S.sensoren.forEach(function (s) { s.ladung = 0; s.an = false; s.zittern = 0; });
    S.tore = L.tore || [];
    S.portale = L.portale || [];
    S.felsen = (L.felsen || []).map(function (f, i) {
      f.id = f.id || "fels" + i; f.r = f.r || 28; f.staerke = f.staerke || 2;
      f.hitze = 0; f.weg = false; f.zittern = 0;
      return f;
    });
    S.wuerfe = [];
    S.seile = (L.seile || []).map(function (s) { s.brand = 0; s.durch = false; s.durchT = 0; s.zittern = 0; return s; });
    S.knopfSignal = false;
    S.knopfBeiPhysikT = null;
    S.gruppen = bildeGruppen(L.loesung || []);

    S.physik = null;
    if (L.physik) {
      var hindernisse = (L.waende || []).slice();
      def.block(S.maschine).forEach(function (r) { hindernisse.push({ x: r.x, y: r.y, breite: r.b, hoehe: r.h }); });
      (L.physik.kugeln || []).forEach(function (k) {
        k.frei = !S.seile.some(function (s) { return s.haelt === k.id; });
      });
      var kisten = S.objekte.filter(function (o) { return o.typ === "kiste"; }).map(function (o) {
        return { id: o.id, x: o.ax, y: o.ay, groesse: o.groesse || 80 };
      });
      S.physik = LW.Physik(L.physik, {
        boden: BODEN, breite: W, hindernisse: hindernisse, kisten: kisten,
        schwerkraft: S.welt.schwerkraft || 1, wasser: !!S.welt.wasser,
        beiStoss: function () { A.spiele("klack", 0.06); },
        beiKnopf: function () {
          A.spiele("knopf");
          funken(S.physik.knopf.x, BODEN - 30, "#7dff9e", 30);
          S.weckenIn = 0.7;
          S.knopfBeiPhysikT = S.physikT;
        }
      });
    }

    S.hinweis = { timer: 0, best: korrekteSchritte(), aktiv: false };

    // Figuren an den Start
    S.figuren.forEach(function (f, n) {
      f.x = 60 + n * 115; f.zielX = f.x; f.sprung = 0; f.sprungV = 0; f.jubelT = 0; f.aktionT = 0;
    });
    berechneStrahl(0);
  }

  function aktuellesObjekt() {
    if (!S.objekte.length) return null;
    return S.objekte[S.reihenfolge[S.auswahl]];
  }

  // ------------------------------------------------------------------ Bedienung
  function waehle(richtung) {
    if (S.modus !== "spiel" || S.objekte.length < 2) return;
    S.auswahl = (S.auswahl + richtung + S.objekte.length) % S.objekte.length;
    A.spiele("auswahl");
  }

  function bediene(o, richtung, kreisend) {
    if (S.modus !== "spiel" || !o) return;
    var f = figurFuer(o.typ);
    f.aktionT = 0.7;
    S.figuren.forEach(function (g) { if (g !== f) g.jubelT = 1.4; });

    if (o.typ === "spiegel") {
      o.winkelZiel += richtung > 0 ? -C.spiegelSchritt : C.spiegelSchritt;
      A.spiele("drehen");
      funken(o.x, o.y, "#bfe6ff", 6);
    } else if (o.typ === "kiste") {
      var ni = o.posIndex + richtung;
      if (kreisend) ni = (ni + o.positionen.length) % o.positionen.length;
      if (ni < 0 || ni >= o.positionen.length) {
        o.wackelT = 0.4;
        A.spiele("bums");
      } else {
        o.posIndex = ni;
        if (o.haelt && S.physik && S.physikT < 0) { S.physikT = 0; setTimeout(function () { A.spiele("rollen"); }, 300); }
        var p = o.positionen[ni];
        o.x = p.x; o.y = p.y;
        A.spiele("kiste");
        huepfen(f, 160);
        for (var i = 0; i < 6; i++) S.partikel.push({ art: "stern", x: f.x + zufall(-30, 30), y: f.y - 110, vx: zufall(-60, 60), vy: zufall(-160, -60), leben: 0.8, max: 0.8, farbe: "#ffd21f", groesse: 8 });
      }
    } else if (o.typ === "stein") {
      var ng = o.groesse + (richtung > 0 ? 1 : -1);
      if (kreisend) ng = (ng + STEIN_MAX + 1) % (STEIN_MAX + 1);
      if (ng < 0 || ng > STEIN_MAX) {
        o.wackelT = 0.4;
        A.spiele("bums");
      } else {
        o.groesse = ng;
        if (ng > 0) {
          f.wurfT = 0.4;
          A.spiele("wurf");
          var hoehe = (C.figurHoehe || 112) * (f.cfg.groesse || 1);
          S.wuerfe.push({ ziel: o, groesse: ng, t: 0, dauer: 0.55, x0: f.x + (f.richtung || 1) * 22, y0: f.y - hoehe * 0.95 });
        } else {
          // Papa holt den Stein wieder heraus
          steinRaus(o, f);
          o.wirk = 0;
          A.spiele("klonk");
        }
      }
    } else if (o.typ === "farbrad") {
      var n = C.farbReihenfolge.length;
      o.farbIndex = (o.farbIndex + (richtung > 0 ? 1 : -1) + n) % n;
      A.spiele("farbe");
      var hex = Z.farbeHex(farbName(o));
      for (var k = 0; k < 16; k++) {
        var a = Math.random() * Math.PI * 2;
        S.partikel.push({ art: "klecks", x: o.x, y: o.y, vx: Math.cos(a) * zufall(80, 220), vy: Math.sin(a) * zufall(80, 220) - 60, leben: 0.7, max: 0.7, farbe: hex, groesse: zufall(4, 8) });
      }
    }
  }

  // Der alte Stein springt aus dem Halter und kullert auf den Boden
  function steinRaus(o, f) {
    if (!o.wirk) return;
    var seite = f && f.x < o.x ? -1 : 1;
    S.partikel.push({ art: "steinchen", x: o.x, y: o.y, vx: seite * zufall(90, 160), vy: zufall(-320, -220), leben: 1.6, max: 1.6, farbe: "#8d8f9e", groesse: steinRadius(o.wirk), rot: 0, vr: seite * 8 });
  }
  function steinRadius(g) { return Z.steinRadius(g); }

  function updateWuerfe(dt) {
    for (var i = S.wuerfe.length - 1; i >= 0; i--) {
      var w = S.wuerfe[i];
      w.t += dt;
      if (w.t < w.dauer) continue;
      S.wuerfe.splice(i, 1);
      var o = w.ziel;
      var alt = o.wirk;
      steinRaus(o, figurFuer("stein"));
      o.wirk = w.groesse;
      o.landT = 0.35;
      A.spiele("klonk");
      if (w.groesse > alt) A.spiele("dick");
      for (var k = 0; k < 10; k++) {
        var a = Math.random() * Math.PI * 2;
        S.partikel.push({ art: "funke", x: o.x + Math.cos(a) * 12, y: o.y + Math.sin(a) * 12, vx: Math.cos(a) * zufall(80, 200), vy: Math.sin(a) * zufall(80, 200), leben: 0.4, max: 0.4, farbe: "#ffe8a8", groesse: 2 });
      }
    }
  }
  // Wo ist ein fliegender Stein gerade? (Bogen von Papas Hand zum Halter)
  function wurfPos(w) {
    var p = Math.min(1, w.t / w.dauer), o = w.ziel;
    var kx = (w.x0 + o.x) / 2, ky = Math.min(w.y0, o.y) - 140;
    var u = 1 - p;
    return { x: u * u * w.x0 + 2 * u * p * kx + p * p * o.x, y: u * u * w.y0 + 2 * u * p * ky + p * p * o.y, rot: p * 9 };
  }

  function felsKaputt(f) {
    f.weg = true;
    A.spiele("fels");
    for (var i = 0; i < 16; i++) {
      var a = Math.random() * Math.PI * 2, v = zufall(120, 380);
      S.partikel.push({ art: "brocken", x: f.x + Math.cos(a) * f.r * 0.5, y: f.y + Math.sin(a) * f.r * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, leben: zufall(0.9, 1.5), max: 1.5, farbe: i % 3 ? "#7d6b5a" : "#a08a72", groesse: zufall(5, 12), rot: Math.random() * 6, vr: zufall(-12, 12) });
    }
    for (var k = 0; k < 10; k++) S.partikel.push({ art: "rauch", x: f.x + zufall(-20, 20), y: f.y + zufall(-20, 20), vx: zufall(-40, 40), vy: zufall(-60, -10), leben: 1, max: 1, farbe: "#b9a892", groesse: zufall(8, 14) });
    funken(f.x, f.y, "#ffd166", 30);
  }

  function weiter() {
    A.init();
    if (S.modus === "welten") { if (S.modusT > 0.3) { A.spiele("start"); starteWelt(S.weltWahl); } return; }
    if (S.modus === "gewonnen" && S.zeigeWeiter) {
      if (S.levelIndex < S.welt.levels.length - 1) { A.spiele("start"); ladeLevel(S.levelIndex + 1); }
      else { S.modus = "finale"; S.modusT = 0; S.zeigeWeiter = false; A.spiele("finale"); }
      return;
    }
    if (S.modus === "finale" && S.zeigeWeiter) { A.spiele("start"); zurWeltwahl((S.weltIndex + 1) % LW.WELTEN.length); }
  }

  // ------------------------------------------------------------------ Laser
  function polygonRechteck(x, y, b, h) { return { art: "block", punkte: LW.Laser.rechteck(x, y, b, h) }; }

  function teileSammeln() {
    var teile = [];
    var L = S.level;
    // Laserkanone selbst blockt zurückkommende Strahlen
    var la = L.laser.winkel * Math.PI / 180, ca = Math.cos(la), sa = Math.sin(la);
    var ecken = [[-38, -24], [30, -24], [30, 24], [-38, 24]].map(function (p) {
      return [L.laser.x + p[0] * ca - p[1] * sa, L.laser.y + p[0] * sa + p[1] * ca];
    });
    teile.push({ art: "block", punkte: ecken });

    S.objekte.forEach(function (o) {
      if (o.typ === "spiegel") {
        var a = o.winkelAnzeige * Math.PI / 180, h = (o.laenge || 96) / 2;
        teile.push({ art: "spiegel", id: o.id, halb: !!o.halb, ax: o.x - Math.cos(a) * h, ay: o.y - Math.sin(a) * h, bx: o.x + Math.cos(a) * h, by: o.y + Math.sin(a) * h });
      } else if (o.typ === "kiste") {
        var s = o.groesse || 80;
        teile.push(polygonRechteck(o.ax - s / 2, o.ay - s / 2, s, s));
      } else if (o.typ === "farbrad") {
        teile.push({ art: "farbrad", id: o.id, cx: o.x, cy: o.y, r: o.radius || 30, farbe: farbName(o) });
      } else if (o.typ === "stein" && o.wirk > 0) {
        teile.push({ art: "stein", id: o.id, cx: o.x, cy: o.y, r: 26, staerke: o.wirk });
      }
    });
    (L.waende || []).forEach(function (w) { teile.push(polygonRechteck(w.x, w.y, w.breite, w.hoehe)); });

    var m = S.maschine;
    if (!m.wach) m.def.block(m).forEach(function (r) { teile.push(polygonRechteck(r.x, r.y, r.b, r.h)); });
    S.sensoren.forEach(function (s) { teile.push({ art: "sensor", id: s.id, cx: s.x, cy: s.y, r: 22 }); });
    S.felsen.forEach(function (f) { if (!f.weg) teile.push({ art: "fels", id: f.id, cx: f.x, cy: f.y, r: f.r }); });
    S.portale.forEach(function (p, i) {
      teile.push({ art: "portal", id: "portal" + i + "a", cx: p.a.x, cy: p.a.y, r: 26, ziel: p.b });
      teile.push({ art: "portal", id: "portal" + i + "b", cx: p.b.x, cy: p.b.y, r: 26, ziel: p.a });
    });
    S.tore.forEach(function (o, i) {
      if (o.x1 != null) teile.push({ art: "tor", id: "tor" + i, farbe: o.farbe, ax: o.x1, ay: o.y, bx: o.x2, by: o.y });
      else teile.push({ art: "tor", id: "tor" + i, farbe: o.farbe, ax: o.x, ay: o.y1, bx: o.x, by: o.y2 });
    });

    S.seile.forEach(function (s) {
      if (!s.durch) teile.push({ art: "seil", id: s.id, ax: s.x, ay: s.y1, bx: s.x, by: s.y2 });
    });

    if (S.physik) {
      S.physik.koerper().forEach(function (b) {
        if (b.label === "kugel") teile.push({ art: "kreis", cx: b.position.x, cy: b.position.y, r: b.circleRadius });
        else teile.push({ art: "block", punkte: b.vertices.map(function (v) { return [v.x, v.y]; }) });
      });
    }
    return teile;
  }

  function berechneStrahl(dt) {
    var L = S.level;
    var a = L.laser.winkel * Math.PI / 180;
    var start = { x: L.laser.x + Math.cos(a) * 42, y: L.laser.y + Math.sin(a) * 42 };
    S.strahl = LW.Laser.verfolgen(start, L.laser.winkel, L.laser.farbe, teileSammeln(), { b: W, h: BODEN }, L.laser.staerke || 0);
    if (!dt || S.modus !== "spiel") return;

    // Passt der Strahl zum Ziel? (Farbe, falls verlangt, und dick genug)
    function passt(ziel, h) { return (!ziel.farbe || h.farbe === ziel.farbe) && (h.staerke || 0) >= (ziel.staerke || 0); }
    // Treffer auf ein Teil suchen; ein passender Treffer wird bevorzugt
    function trefferAuf(art, ziel) {
      var liste = S.strahl.treffer.filter(function (h) { return h.art === art && h.id === ziel.id; });
      return liste.filter(function (h) { return passt(ziel, h); })[0] || liste[0] || { art: "nichts" };
    }
    // Sensoren: laden sich auf und bleiben dann an
    S.sensoren.forEach(function (s) {
      var tr = trefferAuf("sensor", s);
      var getroffen = tr.art === "sensor" && !s.an;
      if (getroffen && passt(s, tr)) {
        if (s.ladung === 0) A.spiele("sensor");
        s.ladung = Math.min(1, s.ladung + dt * 2.8);
        if (s.ladung >= 1) {
          s.an = true;
          A.spiele("ding");
          funken(s.x, s.y, "#7dff9e", 20);
          pruefeWach();
        }
      } else if (getroffen) {
        s.zittern = 1;
        if (Math.random() < dt * 25) funken(tr.x, tr.y, Z.farbeHex(tr.farbe), 1);
        if (!s.falsch) A.spiele("nein", 1.5);
        s.falsch = true;
      } else {
        s.falsch = false;
        if (!s.an) s.ladung = Math.max(0, s.ladung - dt * 2);
      }
      s.zittern = Math.max(0, s.zittern - dt * 2);
    });
    // Farbtor mit falscher Farbe: Funken
    S.strahl.treffer.forEach(function (tr) { if (tr.art === "tor" && Math.random() < dt * 20) funken(tr.x, tr.y, Z.farbeHex(tr.farbe), 1); });
    // Felsbrocken: ein dicker Strahl macht sie heiß, bis sie zerspringen
    S.felsen.forEach(function (f) {
      if (f.weg) return;
      var tr = trefferAuf("fels", f);
      if (tr.art === "fels" && passt(f, tr)) {
        f.hitze += dt / 0.8;
        f.zittern = Math.min(1, f.hitze);
        A.spiele("brennen", 0.3);
        if (Math.random() < dt * 40) funken(tr.x, tr.y, "#ffb347", 1);
        if (f.hitze >= 1) felsKaputt(f);
      } else if (tr.art === "fels") {
        // zu dünn: Funken prallen ab
        f.zittern = 0.5;
        if (Math.random() < dt * 25) funken(tr.x, tr.y, Z.farbeHex(tr.farbe), 1);
        if (!f.falsch) A.spiele("nein", 1.5);
        f.falsch = true;
      } else {
        f.falsch = false;
        f.hitze = Math.max(0, f.hitze - dt * 0.5);
        f.zittern = Math.max(0, f.zittern - dt * 2);
      }
    });
    // Seile
    S.seile.forEach(function (s) {
      var tr = trefferAuf("seil", s);
      var getroffen = tr.art === "seil" && !s.durch;
      if (getroffen && passt(s, tr)) {
        s.brand += dt / 0.9;
        s.brandY = tr.y;
        A.spiele("brennen", 0.3);
        if (Math.random() < dt * 30) S.partikel.push({ art: "rauch", x: s.x + zufall(-4, 4), y: tr.y, vx: zufall(-15, 15), vy: zufall(-70, -40), leben: 1.2, max: 1.2, farbe: "#999", groesse: zufall(5, 9) });
        if (Math.random() < dt * 40) funken(s.x, tr.y, "#ffb347", 1);
        if (s.brand >= 1) seilDurch(s);
      } else if (getroffen) {
        // falsche Farbe: Seil zittert, Funken prallen ab
        s.zittern = 1;
        if (Math.random() < dt * 25) funken(s.x, tr.y, Z.farbeHex(tr.farbe), 1);
        if (!s.falsch) A.spiele("nein", 1.5);
        s.falsch = true;
      } else {
        s.falsch = false;
        s.brand = Math.max(0, s.brand - dt * 0.3);
      }
      s.zittern = Math.max(0, s.zittern - dt * 2);
    });
  }

  function seilDurch(s) {
    s.durch = true;
    s.durchT = 0;
    A.spiele("reissen");
    funken(s.x, s.brandY, "#ffd166", 25);
    if (S.physik && s.haelt) {
      S.physik.loslassen(s.haelt);
      S.physikT = 0;
      setTimeout(function () { A.spiele("rollen"); }, 500);
    }
  }

  // Wach, wenn alle Sensoren leuchten und der Knopf (falls es einen gibt) gedrückt ist
  function pruefeWach() {
    if (S.modus !== "spiel") return;
    var alleSensoren = S.sensoren.every(function (s) { return s.an; });
    var knopfOk = !(S.physik && S.physik.knopf) || S.knopfSignal;
    if (alleSensoren && knopfOk) aufwachen();
  }

  function aufwachen() {
    var m = S.maschine;
    if (m.wach) return;
    m.wach = true;
    m.wachT = 0;
    S.modus = "gewonnen";
    S.modusT = 0;
    S.zeigeWeiter = false;
    S.hinweis.aktiv = false;
    speichereFortschritt();
    A.spiele("aufwachen");
    A.spiele("maschine_" + m.typ);
    setTimeout(function () { A.spiele("konfetti"); A.spiele("jubel"); }, 1000);
    S.figuren.forEach(function (f) { huepfen(f, 380); });
  }

  // ------------------------------------------------------------------ Hinweise
  // Die Lösung ist in Gruppen geteilt; jede Gruppe endet mit einem Meilenstein
  // (Seil durch, Sensor an, Knopf gedrückt). Ist er erreicht, ist die Gruppe erledigt.
  function istMeilenstein(s) { return !!(s.seil || s.sensor || s.knopf || s.fels); }
  function bildeGruppen(l) {
    var gruppen = [], akt = [];
    l.forEach(function (s) { akt.push(s); if (istMeilenstein(s)) { gruppen.push(akt); akt = []; } });
    if (akt.length) gruppen.push(akt);
    return gruppen;
  }
  function schrittErfuellt(s) {
    if (s.seil) { var seil = S.seile.filter(function (x) { return x.id === s.seil; })[0]; return !!(seil && seil.durch); }
    if (s.sensor) { var sn = S.sensoren.filter(function (x) { return x.id === s.sensor; })[0]; return !!(sn && sn.an); }
    if (s.knopf) return !!(S.physik && S.physik.knopf && S.physik.knopf.gedrueckt);
    if (s.fels) { var fe = S.felsen.filter(function (x) { return x.id === s.fels; })[0]; return !!(fe && fe.weg); }
    var o = S.objekte.filter(function (x) { return x.id === s.id; })[0];
    if (!o) return true;
    if (s.winkel != null) return gleichWinkel(o.winkelZiel, s.winkel);
    if (s.position != null) return o.posIndex === s.position;
    if (s.farbe != null) return farbName(o) === s.farbe;
    if (s.groesse != null) return o.groesse >= s.groesse; // größer geht auch: dicker ist stärker
    return true;
  }
  function gruppeFertig(g) { var l = g[g.length - 1]; return istMeilenstein(l) && schrittErfuellt(l); }
  function korrekteSchritte() {
    var n = 0;
    (S.gruppen || []).forEach(function (g) {
      if (gruppeFertig(g)) n += g.length;
      else g.forEach(function (s) { if (!istMeilenstein(s) && schrittErfuellt(s)) n++; });
    });
    return n;
  }
  // Der nächste Schritt, der noch zu tun ist (oder ein Meilenstein, auf den man wartet).
  // Auf den Knopf wartet man nicht: der kommt von der Physik, also gleich weiter zur nächsten Gruppe.
  function offenerSchritt() {
    var gr = S.gruppen || [];
    for (var i = 0; i < gr.length; i++) {
      var g = gr[i];
      if (gruppeFertig(g)) continue;
      for (var j = 0; j < g.length; j++) if (!istMeilenstein(g[j]) && !schrittErfuellt(g[j])) return g[j];
      var letzter = g[g.length - 1];
      if (istMeilenstein(letzter) && !letzter.knopf) return letzter;
    }
    return null;
  }
  // Welche Taste bringt das Objekt dem Ziel näher? (+1 = hoch, -1 = runter)
  function tasteFuerSchritt(s, o) {
    if (s.winkel != null) {
      var d = norm180(s.winkel - o.winkelZiel);
      if (d > 90) d -= 180;
      return d < 0 ? 1 : -1; // hoch dreht gegen den Uhrzeigersinn
    }
    if (s.position != null) return s.position > o.posIndex ? 1 : -1;
    if (s.groesse != null) return s.groesse > o.groesse ? 1 : -1;
    if (s.farbe != null) {
      var n = C.farbReihenfolge.length, ziel = C.farbReihenfolge.indexOf(s.farbe);
      var vor = (ziel - o.farbIndex + n) % n;
      return vor <= n - vor ? 1 : -1;
    }
    return 1;
  }
  LW.hilfe = { offenerSchritt: offenerSchritt, tasteFuerSchritt: tasteFuerSchritt, schrittErfuellt: schrittErfuellt };

  function updateHinweis(dt) {
    var h = S.hinweis;
    if (S.modus !== "spiel") { h.aktiv = false; return; }
    var n = korrekteSchritte();
    if (n > h.best) { h.best = n; h.timer = 0; h.aktiv = false; }
    h.timer += dt;
    if (!offenerSchritt()) { h.timer = 0; h.aktiv = false; } // gerade passiert etwas von selbst
    if (!h.aktiv && h.timer >= C.hinweisNachSekunden) { h.aktiv = true; A.spiele("hinweis"); }
  }

  // ------------------------------------------------------------------ Partikel
  function funken(x, y, farbe, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = zufall(60, 320);
      S.partikel.push({ art: "funke", x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, leben: zufall(0.2, 0.5), max: 0.5, farbe: farbe, groesse: 2 });
    }
  }
  var KONFETTI = ["#ff5d73", "#ffd166", "#06d6a0", "#4cc9f0", "#b388ff", "#ff9f1c", "#ffffff"];
  function konfetti(x, y, winkel, streuung, n, tempo) {
    for (var i = 0; i < n; i++) {
      var a = winkel + zufall(-streuung, streuung), v = zufall(tempo * 0.5, tempo);
      S.partikel.push({
        art: "konfetti", x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, leben: zufall(2.5, 4), max: 4,
        farbe: KONFETTI[(Math.random() * KONFETTI.length) | 0], groesse: zufall(6, 12), rot: Math.random() * 6, vr: zufall(-10, 10)
      });
    }
  }
  function konfettiRegen(n) {
    for (var i = 0; i < n; i++) konfetti(zufall(0, W), -10, Math.PI / 2, 0.4, 1, 120);
  }

  function updatePartikel(dt) {
    var p = S.partikel;
    for (var i = p.length - 1; i >= 0; i--) {
      var q = p[i];
      q.leben -= dt;
      if (q.leben <= 0) { p.splice(i, 1); continue; }
      if (q.art === "konfetti") {
        q.vy += 420 * dt; q.vx *= Math.pow(0.35, dt); q.vy = Math.min(q.vy, 160 + Math.sin(q.rot) * 30);
        q.rot += q.vr * dt;
        q.x += Math.sin(q.rot * 0.7) * 30 * dt;
      } else if (q.art === "rauch") {
        q.groesse += dt * 14;
      } else if (q.art === "blase") {
        q.vx = Math.sin(q.leben * 6) * 25;
      } else if (q.art === "steinchen" || q.art === "brocken") {
        q.vy += 900 * dt; q.rot += q.vr * dt;
        if (q.y > BODEN - q.groesse && q.vy > 0) { q.y = BODEN - q.groesse; q.vy *= -0.35; q.vx *= 0.6; q.vr *= 0.6; }
      } else {
        q.vy += 600 * dt;
      }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.art === "konfetti" && q.y > BODEN + 100) { q.y = BODEN + 100; q.vy = 0; q.vx = 0; q.vr = 0; }
    }
    if (p.length > 1600) p.splice(0, p.length - 1600);
  }

  function zeichnePartikel() {
    S.partikel.forEach(function (q) {
      var a = Math.min(1, q.leben / (q.max * 0.3));
      ctx.globalAlpha = a;
      if (q.art === "konfetti") {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        ctx.fillStyle = q.farbe;
        ctx.fillRect(-q.groesse / 2, -q.groesse * 0.3 * Math.abs(Math.cos(q.rot * 1.3)), q.groesse, q.groesse * 0.6 * Math.abs(Math.cos(q.rot * 1.3)) + 1);
        ctx.restore();
      } else if (q.art === "funke") {
        ctx.strokeStyle = q.farbe; ctx.lineWidth = 2.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); ctx.stroke();
      } else if (q.art === "rauch") {
        ctx.globalAlpha = 0.35 * q.leben / q.max;
        ctx.fillStyle = q.farbe; Z.kreis(ctx, q.x, q.y, q.groesse); ctx.fill();
      } else if (q.art === "stern") {
        Z.symbol(ctx, "stern", q.x, q.y, q.groesse, q.farbe, null);
      } else if (q.art === "steinchen") {
        Z.steinKugel(ctx, q.x, q.y, q.groesse, q.rot, null);
      } else if (q.art === "brocken") {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        ctx.fillStyle = q.farbe;
        ctx.beginPath(); ctx.moveTo(-q.groesse, -q.groesse * 0.4); ctx.lineTo(q.groesse * 0.2, -q.groesse); ctx.lineTo(q.groesse, q.groesse * 0.1); ctx.lineTo(-q.groesse * 0.3, q.groesse * 0.8); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (q.art === "blase") {
        ctx.strokeStyle = "rgba(220,245,255,0.8)"; ctx.lineWidth = 2;
        Z.kreis(ctx, q.x, q.y, q.groesse); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.7)"; Z.kreis(ctx, q.x - q.groesse * 0.35, q.y - q.groesse * 0.35, q.groesse * 0.25); ctx.fill();
      } else {
        ctx.fillStyle = q.farbe; Z.kreis(ctx, q.x, q.y, q.groesse); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ Update
  function update(dt) {
    S.t += dt;
    S.modusT += dt;

    if (S.modus === "spiel" || S.modus === "gewonnen") {
      S.objekte.forEach(function (o) {
        if (o.typ === "spiegel") o.winkelAnzeige += (o.winkelZiel - o.winkelAnzeige) * (1 - Math.exp(-dt * 11));
        if (o.typ === "kiste") {
          var k = 1 - Math.exp(-dt * 8);
          o.ax += (o.x - o.ax) * k; o.ay += (o.y - o.ay) * k;
          o.wackelT = Math.max(0, o.wackelT - dt);
          o.wackel = Math.sin(o.wackelT * 40) * o.wackelT * 0.25;
        }
        if (o.typ === "farbrad") {
          var n = C.farbReihenfolge.length;
          var d = o.farbIndex - o.farbAnzeige;
          if (d > n / 2) d -= n; if (d < -n / 2) d += n;
          o.farbAnzeige += d * (1 - Math.exp(-dt * 10));
        }
        if (o.typ === "stein") {
          o.wackelT = Math.max(0, o.wackelT - dt);
          o.wackel = Math.sin(o.wackelT * 40) * o.wackelT * 0.25;
          o.landT = Math.max(0, o.landT - dt);
        }
      });
      if (S.physik) S.physik.schritt(dt);
      updateWuerfe(dt);
      S.seile.forEach(function (s) { if (s.durch) s.durchT += dt; });
      berechneStrahl(dt);

      // Knopf -> Maschine wecken (kleine Verzögerung, Signal läuft durchs Kabel)
      if (S.weckenIn > 0) { S.weckenIn -= dt; if (S.weckenIn <= 0) { S.knopfSignal = true; pruefeWach(); } }
      if (S.physik) S.objekte.forEach(function (o) { if (o.typ === "kiste") S.physik.setzeKiste(o.id, o.ax, o.ay); });

      // Physik hängt? Erst anschubsen, dann selbst lösen.
      if (S.physikT >= 0 && S.modus === "spiel") {
        S.physikT += dt;
        if (S.angeschubst === 0 && S.physikT > C.physikAnschubsenNachSekunden) { S.physik.anschubsen(); S.angeschubst = 1; }
        if (S.angeschubst === 1 && S.physikT > (C.physikAnschubsenNachSekunden + C.physikLoesenNachSekunden) / 2) { S.physik.anschubsen(); S.angeschubst = 2; }
        if (S.physikT > C.physikLoesenNachSekunden && !S.physik.knopf.gedrueckt) S.physik.drueckeKnopf();
      }
      updateHinweis(dt);
    }

    if (S.modus === "gewonnen") {
      var m = S.maschine;
      m.wachT += dt;
      var mund = m.def.mund(m);
      if (m.typ === "konfettikanone") {
        if (m.wachT > 0.9 && Math.floor((m.wachT - 0.9) / 0.45) !== Math.floor((m.wachT - 0.9 - dt) / 0.45) && m.wachT < 5) {
          konfetti(mund.x, mund.y, -0.85, 0.35, 70, 900);
          A.spiele("konfetti", 0.3);
        }
      } else if (m.wachT > 0.9 && m.wachT - dt <= 0.9) {
        konfetti(mund.x, mund.y, -Math.PI / 2, 0.8, 140, 800);
      }
      if (m.wachT > 1 && m.wachT < 4) konfettiRegen(Math.random() < dt * 30 ? 2 : 0);
      if (thema() === "unterwasser" && m.wachT < 4 && Math.random() < dt * 25) {
        S.partikel.push({ art: "blase", x: mund.x + zufall(-60, 60), y: mund.y + zufall(0, 60), vx: zufall(-20, 20), vy: zufall(-160, -80), leben: 2.5, max: 2.5, farbe: "#bfe6ff", groesse: zufall(4, 10) });
      }
      if (!S.zeigeWeiter && S.modusT > C.weiterNachSekunden) S.zeigeWeiter = true;
    }

    if (S.modus === "finale") {
      if (Math.random() < dt * 3) konfetti(zufall(200, W - 200), zufall(150, 400), 0, Math.PI, 60, 500);
      konfettiRegen(Math.random() < dt * 20 ? 1 : 0);
      if (!S.zeigeWeiter && S.modusT > 3) S.zeigeWeiter = true;
      S.figuren.forEach(function (f, i) { f.zielX = W / 2 - (S.figuren.length - 1) * 75 + i * 150; });
    }
    if (S.modus === "welten") {
      S.vorschauT = (S.vorschauT || 0) + dt;
      S.figuren.forEach(function (f, i) { f.zielX = W / 2 - (S.figuren.length - 1) * 75 + i * 150; f.x = f.zielX; });
      if (Math.random() < dt * 0.6) huepfen(S.figuren[(Math.random() * S.figuren.length) | 0], 260);
    }

    updateFiguren(dt);
    updatePartikel(dt);
  }

  // ------------------------------------------------------------------ Zeichnen
  function zeichneHinweis() {
    var h = S.hinweis;
    if (!h.aktiv || S.modus !== "spiel") return;
    var s = offenerSchritt();
    if (!s) return;
    var t = S.t;
    var ziel, zx, zy;
    if (s.seil) {
      var seil = S.seile.filter(function (x) { return x.id === s.seil; })[0];
      if (!seil) return;
      zx = seil.x; zy = (seil.y1 + seil.y2) / 2;
      Z.hand(ctx, zx - 40, zy + 10, t, -1.2);
      return;
    }
    if (s.fels) {
      var fe = S.felsen.filter(function (x) { return x.id === s.fels; })[0];
      if (!fe) return;
      Z.hand(ctx, fe.x, fe.y - fe.r - 20, t, 0);
      return;
    }
    if (s.sensor) {
      var sn = S.sensoren.filter(function (x) { return x.id === s.sensor; })[0];
      if (!sn) return;
      if (sn.y > 130) Z.hand(ctx, sn.x, sn.y - 30, t, 0);
      else Z.hand(ctx, sn.x - 30, sn.y + 10, t, -1.2);
      return;
    }
    ziel = S.objekte.filter(function (x) { return x.id === s.id; })[0];
    if (!ziel) return;
    zx = ziel.x; zy = ziel.typ === "kiste" ? ziel.ay : ziel.y;

    // Geisterbild des Ziels
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 4);
    if (ziel.typ === "spiegel") {
      var a = s.winkel;
      while (a - ziel.winkelAnzeige > 90) a -= 180;
      while (a - ziel.winkelAnzeige < -90) a += 180;
      var L2 = (ziel.laenge || 96) / 2, ra = a * Math.PI / 180;
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(ziel.x - Math.cos(ra) * L2, ziel.y - Math.sin(ra) * L2); ctx.lineTo(ziel.x + Math.cos(ra) * L2, ziel.y + Math.sin(ra) * L2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (ziel.typ === "kiste") {
      var p = ziel.positionen[s.position], g = ziel.groesse || 80;
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.setLineDash([12, 10]);
      Z.rr(ctx, p.x - g / 2, p.y - g / 2, g, g, 6); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ffffff";
      var dy = p.y < ziel.ay ? -1 : 1;
      var mitte = (p.y + ziel.ay) / 2 + Math.sin(t * 5) * 8 * dy;
      ctx.beginPath(); ctx.moveTo(p.x, mitte + dy * 18); ctx.lineTo(p.x - 18, mitte - dy * 6); ctx.lineTo(p.x + 18, mitte - dy * 6); ctx.closePath(); ctx.fill();
    } else if (ziel.typ === "stein") {
      // Geisterbild des Steins, den Papa werfen soll
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.setLineDash([8, 7]);
      Z.kreis(ctx, ziel.x, ziel.y, steinRadius(s.groesse) + 4); ctx.stroke();
      ctx.setLineDash([]);
    } else if (ziel.typ === "farbrad") {
      ctx.globalAlpha = 0.8;
      var hex = Z.farbeHex(s.farbe);
      Z.kreis(ctx, ziel.x, ziel.y - 95, 24); ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fill();
      Z.symbol(ctx, Z.symbolName(s.farbe), ziel.x, ziel.y - 95, 15, hex, "#1b1b2a");
    }
    ctx.restore();

    // Hand und Taste
    var ausgewaehlt = aktuellesObjekt() === ziel;
    var handY = zy - 52;
    if (ziel.typ === "farbrad") handY = zy - 125;
    var handX = zx;
    if (handY < 90) { Z.hand(ctx, zx - 55, zy + 10, t, -1.2); handX = zx - 120; handY = zy + 20; }
    else Z.hand(ctx, zx, handY, t, 0);
    var tx = handX + 78, ty = handY - 70;
    if (ty < 40) ty = 40;
    if (!ausgewaehlt) {
      var idxZiel = S.reihenfolge.indexOf(S.objekte.indexOf(ziel));
      var n = S.objekte.length;
      var rechts = (idxZiel - S.auswahl + n) % n;
      Z.taste(ctx, tx, ty, rechts <= n - rechts ? "rechts" : "links", t, true);
    } else {
      Z.taste(ctx, tx, ty, tasteFuerSchritt(s, ziel) > 0 ? "hoch" : "runter", t, true);
    }
  }

  function zeichneSzene() {
    var t = S.t, L = S.level;
    ctx.drawImage(hintergrund(thema()), 0, 0, W, H);
    Z.umgebung(ctx, thema(), t);
    (L.deko || []).forEach(function (d) { if (d.typ === "regal") Z.regal(ctx, d); });
    (L.waende || []).forEach(function (w) {
      Z.rr(ctx, w.x, w.y, w.breite, w.hoehe, 6); ctx.fillStyle = "#4b5577"; ctx.fill();
      ctx.strokeStyle = "#2c3350"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#8b97bd";
      [[8, 8], [w.breite - 8, 8], [8, w.hoehe - 8], [w.breite - 8, w.hoehe - 8]].forEach(function (p) { Z.kreis(ctx, w.x + p[0], w.y + p[1], 3); ctx.fill(); });
      ctx.strokeStyle = "rgba(255,210,31,0.5)"; ctx.lineWidth = 6;
      for (var yy = w.y + 20; yy < w.y + w.hoehe - 10; yy += 26) { ctx.beginPath(); ctx.moveTo(w.x + 6, yy); ctx.lineTo(w.x + w.breite - 6, yy + 12); ctx.stroke(); }
    });
    var kp = S.maschine.def.kabel(S.maschine);
    S.sensoren.forEach(function (sn) { if (!sn.eingebaut) Z.kabel(ctx, sn, kp, sn.an, t); });
    var knopfZiel = null;
    if (S.physik && S.physik.knopf) knopfZiel = { x: S.maschine.x - 70, y: BODEN - 20 };
    Z.physik(ctx, S.physik, t, knopfZiel);
    S.seile.forEach(function (s) { Z.seil(ctx, s, t, S.physik && S.physik.kugeln[s.haelt]); });
    Z.maschine(ctx, S.maschine, t);
    S.sensoren.forEach(function (sn) { if (!sn.eingebaut) Z.wandSensor(ctx, sn, t); });
    var strahlFarbe = S.strahl ? S.strahl.segmente.map(function (sg) { return sg.farbe; }) : [];
    S.tore.forEach(function (o) { Z.tor(ctx, o, t, strahlFarbe.indexOf(o.farbe) >= 0); });
    S.portale.forEach(function (p, i) { Z.portal(ctx, p.a.x, p.a.y, i, t); Z.portal(ctx, p.b.x, p.b.y, i, t); });
    S.felsen.forEach(function (f) { if (!f.weg) Z.fels(ctx, f, t, thema()); });
    var leuchtet = {};
    if (S.strahl) S.strahl.reflexe.forEach(function (r) { if (r.stein) leuchtet[r.id] = r.farbe; });
    S.objekte.forEach(function (o) {
      if (o.typ === "spiegel") Z.spiegel(ctx, o, t);
      else if (o.typ === "kiste") Z.kiste(ctx, o, t, thema());
      else if (o.typ === "farbrad") Z.farbrad(ctx, o, t);
      else if (o.typ === "stein") Z.steinHalter(ctx, o, t, leuchtet[o.id]);
    });
    Z.laserKanone(ctx, L.laser, t, L.laser.farbe);
    Z.strahl(ctx, S.strahl, t);
    S.wuerfe.forEach(function (w) { var p = wurfPos(w); Z.steinKugel(ctx, p.x, p.y, steinRadius(w.groesse), p.rot, null); });

    if (S.modus === "spiel") {
      var o = aktuellesObjekt();
      if (o) {
        var f = figurFuer(o.typ);
        var r = o.typ === "spiegel" ? (o.laenge || 96) / 2 + 12 : o.typ === "kiste" ? (o.groesse || 80) * 0.72 : (o.radius || 30) + 26;
        Z.auswahlRing(ctx, o.typ === "kiste" ? o.ax : o.x, o.typ === "kiste" ? o.ay : o.y, r, f.cfg.farbe, t);
      }
    }
  }

  function zeichneFiguren() {
    var liste = S.figuren.slice().sort(function (a, b) { return (a.aktiv ? 1 : 0) - (b.aktiv ? 1 : 0); });
    liste.forEach(function (f) { Z.figur(ctx, f, f.cfg, S.t); });
  }

  function zeichneUI() {
    Z.lautsprecher(ctx, W - 45, 42, A.istStumm());
    if (S.modus === "spiel" || S.modus === "gewonnen") {
      Z.levelPunkte(ctx, S.welt.levels.length, S.levelIndex + (S.modus === "gewonnen" ? 1 : 0), S.t);
      Z.hausKnopf(ctx, 45, 42, S.welt.farbe);
    }
  }

  // Weltauswahl: drei Karten mit Vorschau, Maschine und Sternen
  var KARTE = { b: 320, h: 300, y: 110, abstand: 400 };
  function karteX(i) { return W / 2 + (i - (LW.WELTEN.length - 1) / 2) * KARTE.abstand; }

  function zeichneWeltwahl() {
    var t = S.t;
    var aktuell = LW.WELTEN[S.weltWahl];
    ctx.drawImage(hintergrund(aktuell.thema), 0, 0, W, H);
    Z.umgebung(ctx, aktuell.thema, t);
    ctx.fillStyle = "rgba(5,6,15,0.45)";
    ctx.fillRect(0, 0, W, H);
    LW.WELTEN.forEach(function (w, i) {
      var gewaehlt = i === S.weltWahl;
      var cx = karteX(i), x = cx - KARTE.b / 2, y = KARTE.y;
      var sk = gewaehlt ? 1.06 + Math.sin(t * 3) * 0.015 : 0.92;
      ctx.save();
      ctx.translate(cx, y + KARTE.h / 2);
      ctx.scale(sk, sk);
      ctx.translate(-cx, -(y + KARTE.h / 2));
      // Leuchten
      if (gewaehlt) {
        ctx.shadowColor = w.farbe; ctx.shadowBlur = 40;
        Z.rr(ctx, x, y, KARTE.b, KARTE.h, 26); ctx.fillStyle = w.farbe; ctx.fill();
        ctx.shadowBlur = 0;
      }
      // Ausschnitt der Welt
      ctx.save();
      Z.rr(ctx, x, y, KARTE.b, KARTE.h, 26); ctx.clip();
      ctx.translate(x, y);
      ctx.scale(0.5, 0.5);
      ctx.translate(-320, -120);
      ctx.drawImage(hintergrund(w.thema), 0, 0, W, H);
      Z.umgebung(ctx, w.thema, t);
      var m = { typ: w.vorschau, x: 640, wach: gewaehlt, wachT: gewaehlt ? S.vorschauT : 0, vorschau: true, def: Z.MASCHINEN[w.vorschau] };
      var def = Z.MASCHINEN[w.vorschau];
      if (def.sensor) m.sensorZustand = { ladung: 0, an: gewaehlt, farbe: null };
      Z.maschine(ctx, m, t);
      if (!gewaehlt) { ctx.fillStyle = "rgba(5,6,15,0.45)"; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
      Z.rr(ctx, x, y, KARTE.b, KARTE.h, 26);
      ctx.strokeStyle = gewaehlt ? "#ffffff" : w.farbe; ctx.lineWidth = gewaehlt ? 6 : 4; ctx.stroke();
      // Sterne für geschaffte Level
      var n = w.levels.length, g = geschafft(w);
      for (var k = 0; k < n; k++) {
        var sx = cx - (n - 1) * 14 + k * 28, sy = y + KARTE.h + 30;
        if (k < g) Z.symbol(ctx, "stern", sx, sy, 12, "#ffd21f", "#a87b00");
        else { ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2; Z.kreis(ctx, sx, sy, 7); ctx.stroke(); }
      }
      if (gewaehlt) Z.playKnopf(ctx, x + KARTE.b - 38, y + KARTE.h - 38, 30, t);
      ctx.restore();
    });
    // Pfeile links/rechts als Bild-Hinweis
    Z.taste(ctx, 60, 260, "links", t, false);
    Z.taste(ctx, W - 60, 260, "rechts", t, false);
    zeichneFiguren();
    zeichnePartikel();
    Z.lautsprecher(ctx, W - 45, 42, A.istStumm());
    if (Vollbild.moeglich()) Z.vollbildKnopf(ctx, VOLLBILD_KNOPF.x, VOLLBILD_KNOPF.y, Vollbild.aktiv());
  }

  function zeichneFinale() {
    var t = S.t;
    ctx.drawImage(hintergrund(thema()), 0, 0, W, H);
    Z.umgebung(ctx, thema(), t);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < 12; i++) {
      var a = t * 0.3 + i * Math.PI / 6;
      ctx.fillStyle = "rgba(255,210,31,0.05)";
      ctx.beginPath(); ctx.moveTo(W / 2, 260); ctx.arc(W / 2, 260, 700, a, a + 0.15); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    Z.pokal(ctx, W / 2, 300, 1.4, t);
    var n = S.welt.levels.length;
    for (var k = 0; k < n; k++) {
      var wink = Math.PI * (0.15 + 0.7 * k / Math.max(1, n - 1));
      Z.symbol(ctx, "stern", W / 2 - Math.cos(wink) * 330, 330 - Math.sin(wink) * 260 + Math.sin(t * 3 + k) * 6, 22, "#ffd21f", "#a87b00");
    }
    zeichneFiguren();
    zeichnePartikel();
    if (S.zeigeWeiter) Z.playKnopf(ctx, W - 130, 520, 50, t);
    Z.lautsprecher(ctx, W - 45, 42, A.istStumm());
  }

  function zeichne() {
    ctx.setTransform(skala * dpr, 0, 0, skala * dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    Z.setzeThema(thema());
    if (S.modus === "welten") { zeichneWeltwahl(); return; }
    if (S.modus === "finale") { zeichneFinale(); return; }
    zeichneSzene();
    zeichneHinweisFiguren();
  }
  function zeichneHinweisFiguren() {
    zeichnePartikel();
    zeichneFiguren();
    zeichneHinweis();
    zeichneUI();
    if (S.modus === "gewonnen" && S.zeigeWeiter) Z.playKnopf(ctx, W / 2, 330, 64, S.t);
  }

  // ------------------------------------------------------------------ Vollbild
  // Browser erlauben Vollbild nur nach einer Berührung oder einem Klick.
  // Auf Touch-Geräten schaltet jedes Antippen wieder ins Vollbild, falls es verlassen wurde.
  // Lehnt der Browser ab (z. B. ein eingeschränkter Kinder-Browser), läuft das Spiel normal weiter.
  var Vollbild = {
    moeglich: function () {
      var d = document.documentElement;
      return !!(d.requestFullscreen || d.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
    },
    aktiv: function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
    an: function () {
      if (!Vollbild.moeglich() || Vollbild.aktiv()) return;
      var d = document.documentElement;
      try {
        var p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: "hide" }) : d.webkitRequestFullscreen();
        if (p && p.then) p.then(Vollbild.quer, function () {});
        else Vollbild.quer();
      } catch (e) { /* abgelehnt: egal */ }
    },
    aus: function () {
      try {
        var p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen();
        if (p && p.catch) p.catch(function () {});
      } catch (e) { /* egal */ }
    },
    umschalten: function () { if (Vollbild.aktiv()) Vollbild.aus(); else Vollbild.an(); },
    quer: function () {
      try {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {});
      } catch (e) { /* egal */ }
    }
  };
  LW.vollbild = Vollbild;
  // Knopf oben links in der Weltauswahl
  var VOLLBILD_KNOPF = { x: 45, y: 42, r: 30 };

  // ------------------------------------------------------------------ Eingabe
  var TASTEN = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, " ": 1, Spacebar: 1, Enter: 1 };
  function taste(e) {
    if (TASTEN[e.key]) e.preventDefault();
    A.init();
    if (e.repeat && (e.key === " " || e.key === "Enter")) return;
    var k = e.key;
    if (k === "m" || k === "M") { A.umschalten(); return; }
    if (k === "f" || k === "F") { Vollbild.umschalten(); return; }
    if (k === "Escape" && S.modus !== "welten") { zurWeltwahl(S.weltIndex); return; }
    if (S.modus === "welten") {
      var n = LW.WELTEN.length;
      if (k === "ArrowLeft" || k === "ArrowRight") {
        S.weltWahl = (S.weltWahl + (k === "ArrowLeft" ? -1 : 1) + n) % n;
        S.welt = LW.WELTEN[S.weltWahl];
        S.vorschauT = 0;
        A.spiele("auswahl");
      } else if (k === " " || k === "Spacebar" || k === "Enter" || k === "ArrowUp") weiter();
      return;
    }
    if (S.modus === "spiel") {
      if (k === "ArrowLeft") waehle(-1);
      else if (k === "ArrowRight") waehle(1);
      else if (k === "ArrowUp") bediene(aktuellesObjekt(), 1, false);
      else if (k === "ArrowDown") bediene(aktuellesObjekt(), -1, false);
      return;
    }
    if (k === " " || k === "Spacebar" || k === "Enter") weiter();
    else if (k.indexOf("Arrow") === 0 && S.zeigeWeiter) weiter();
  }

  function zeiger(e) {
    e.preventDefault();
    A.init();
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * W;
    var y = (e.clientY - r.top) / r.height * H;
    if (Math.hypot(x - (W - 45), y - 42) < 34) { A.umschalten(); return; }
    if (S.modus === "welten" && Vollbild.moeglich() && Math.hypot(x - VOLLBILD_KNOPF.x, y - VOLLBILD_KNOPF.y) < VOLLBILD_KNOPF.r + 6) {
      Vollbild.umschalten(); return;
    }
    if (e.pointerType === "touch" || e.pointerType === "pen") Vollbild.an();
    if (S.modus === "welten") {
      for (var i = 0; i < LW.WELTEN.length; i++) {
        if (Math.abs(x - karteX(i)) < KARTE.b / 2 && y > KARTE.y - 10 && y < KARTE.y + KARTE.h + 50) {
          S.weltWahl = i; S.welt = LW.WELTEN[i]; S.modusT = 1; weiter(); return;
        }
      }
      return;
    }
    if ((S.modus === "spiel" || S.modus === "gewonnen") && Math.hypot(x - 45, y - 42) < 32) { zurWeltwahl(S.weltIndex); return; }
    if (S.modus !== "spiel") { weiter(); return; }
    var best = null, bestD = Infinity;
    S.objekte.forEach(function (o, i) {
      var oy = o.typ === "kiste" ? o.ay : o.y;
      var radius = o.typ === "spiegel" ? 70 : o.typ === "kiste" ? 65 : 60;
      var d = Math.hypot(x - o.x, y - oy);
      if (d < radius && d < bestD) { bestD = d; best = i; }
    });
    if (best != null) {
      var pos = S.reihenfolge.indexOf(best);
      if (pos !== S.auswahl) { S.auswahl = pos; A.spiele("auswahl"); }
      bediene(S.objekte[best], 1, true);
    }
  }

  // ------------------------------------------------------------------ Start
  function groesse() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    skala = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = Math.floor(W * skala) + "px";
    canvas.style.height = Math.floor(H * skala) + "px";
    canvas.width = Math.floor(W * skala * dpr);
    canvas.height = Math.floor(H * skala * dpr);
  }

  function init() {
    canvas = document.getElementById("spiel");
    ctx = canvas.getContext("2d");
    LW.WELTEN.forEach(function (w) { hintergrund(w.thema); });
    erzeugeFiguren();
    zurWeltwahl();
    groesse();
    window.addEventListener("resize", groesse);
    document.addEventListener("fullscreenchange", groesse);
    document.addEventListener("webkitfullscreenchange", groesse);
    // Web-App-Manifest nur online laden (über file:// blockiert der Browser es mit einer Fehlermeldung)
    if (/^https?:$/.test(location.protocol)) {
      var link = document.createElement("link");
      link.rel = "manifest"; link.href = "manifest.webmanifest";
      document.head.appendChild(link);
    }
    window.addEventListener("keydown", taste, { passive: false });
    canvas.addEventListener("pointerdown", zeiger, { passive: false });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    var letzte = performance.now();
    function schleife(jetzt) {
      var dt = Math.min(0.05, Math.max(0, (jetzt - letzte) / 1000));
      letzte = jetzt;
      update(dt);
      zeichne();
      requestAnimationFrame(schleife);
    }
    requestAnimationFrame(schleife);
  }

  // für Tests und einen späteren Level-Editor
  LW.starteLevel = function (i, welt) {
    if (welt != null) { S.weltIndex = welt; S.welt = LW.WELTEN[welt]; }
    if (!S.welt) S.welt = LW.WELTEN[S.weltIndex];
    ladeLevel(i);
  };
  window.addEventListener("load", init);
})();
