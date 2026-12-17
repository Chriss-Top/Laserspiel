/* Laser-Werkstatt – Kugeln, Rampen, Dominos und Knopf mit Matter.js */
window.LW = window.LW || {};

LW.Physik = function (daten, opt) {
  var M = window.Matter;
  var Engine = M.Engine, Bodies = M.Bodies, Body = M.Body, Composite = M.Composite, Query = M.Query, Events = M.Events;
  var BODEN = opt.boden, BREITE = opt.breite;

  var engine = Engine.create();
  engine.gravity.y = opt.schwerkraft || 1;
  var wasser = opt.wasser ? 1 : 0;
  var leicht = wasser || (opt.schwerkraft || 1) < 1;
  engine.positionIterations = 10;
  engine.velocityIterations = 8;
  var welt = engine.world;

  var statisch = [];
  var boden = Bodies.rectangle(BREITE / 2, BODEN + 40, BREITE * 2, 80, { isStatic: true, friction: 0.5, label: "boden" });
  var links = Bodies.rectangle(-30, BODEN / 2, 60, BODEN * 3, { isStatic: true, label: "rand" });
  var rechts = Bodies.rectangle(BREITE + 30, BODEN / 2, 60, BODEN * 3, { isStatic: true, label: "rand" });
  Composite.add(welt, [boden, links, rechts]);

  (opt.hindernisse || []).forEach(function (w) {
    var b = Bodies.rectangle(w.x + w.breite / 2, w.y + w.hoehe / 2, w.breite, w.hoehe, { isStatic: true, label: "wand" });
    Composite.add(welt, b);
  });

  var rampen = (daten.rampen || []).map(function (r) {
    var dicke = r.dicke || 16;
    var len = Math.hypot(r.x2 - r.x1, r.y2 - r.y1);
    var ang = Math.atan2(r.y2 - r.y1, r.x2 - r.x1);
    var b = Bodies.rectangle((r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2, len, dicke, {
      isStatic: true, angle: ang, friction: 0.01, frictionStatic: 0.05, label: "rampe"
    });
    Composite.add(welt, b);
    statisch.push(b);
    return b;
  });

  var kugeln = {};
  (daten.kugeln || []).forEach(function (k) {
    var b = Bodies.circle(k.x, k.y, k.r, {
      density: 0.006, friction: 0.01, frictionStatic: 0.05, frictionAir: 0.0005 + wasser * 0.006, restitution: 0.15, label: "kugel"
    });
    if (!k.frei) Body.setStatic(b, true); // hängt am Seil
    b.lwId = k.id;
    kugeln[k.id] = b;
    Composite.add(welt, b);
  });

  // Moritz' Kisten sind feste Körper, die er verschieben kann
  var kisten = {};
  (opt.kisten || []).forEach(function (k) {
    var b = Bodies.rectangle(k.x, k.y, k.groesse, k.groesse, { isStatic: true, friction: 0.3, label: "kiste" });
    kisten[k.id] = b;
    Composite.add(welt, b);
  });

  var dominos = (daten.dominos || []).map(function (d, i) {
    var w = d.breite || 14, h = d.hoehe || 80;
    var b = Bodies.rectangle(d.x, BODEN - h / 2, w, h, {
      density: 0.0015, restitution: 0.05, label: "domino",
      // Auf dem Mond und unter Wasser ist alles träger: dort rutschen die Dominos leichter,
      // damit die Kette nicht aneinander gelehnt stehen bleibt
      friction: leicht ? 0.08 : 0.35, frictionStatic: leicht ? 0.15 : 0.6,
      frictionAir: leicht ? 0.003 + wasser * 0.004 : 0.01
    });
    b.lwNr = i;
    Composite.add(welt, b);
    return b;
  });

  var knopf = null;
  if (daten.knopf) {
    var kb = daten.knopf.breite || 64;
    var sockel = Bodies.rectangle(daten.knopf.x, BODEN - 9, kb + 16, 18, { isStatic: true, label: "knopfSockel" });
    var kappe = Bodies.rectangle(daten.knopf.x, BODEN - 18 - 7, kb, 14, { isStatic: true, label: "knopfKappe" });
    Composite.add(welt, [sockel, kappe]);
    knopf = { x: daten.knopf.x, breite: kb, sockel: sockel, kappe: kappe, gedrueckt: false, tiefe: 0 };
  }

  Events.on(engine, "collisionStart", function (ev) {
    ev.pairs.forEach(function (p) {
      var a = p.bodyA, b = p.bodyB;
      var v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
      if (v < 0.8) return;
      var labels = a.label + "/" + b.label;
      if (labels.indexOf("domino") >= 0 || labels.indexOf("kugel") >= 0) {
        if (opt.beiStoss) opt.beiStoss(labels, v);
      }
    });
  });

  var rest = 0;
  var SCHRITT = 1000 / 60;

  return {
    engine: engine,
    rampen: rampen,
    kugeln: kugeln,
    dominos: dominos,
    knopf: knopf,
    schritt: function (dt) {
      rest += dt * 1000;
      var n = 0;
      while (rest >= SCHRITT && n < 5) { Engine.update(engine, SCHRITT); rest -= SCHRITT; n++; }
      if (n === 5) rest = 0;
      if (knopf && !knopf.gedrueckt) {
        var bereich = { min: { x: knopf.x - knopf.breite / 2 + 2, y: BODEN - 60 }, max: { x: knopf.x + knopf.breite / 2 - 2, y: BODEN - 31 } };
        var beweglich = dominos.concat(Object.keys(kugeln).map(function (k) { return kugeln[k]; }));
        var drauf = Query.region(beweglich, bereich).filter(function (b) { return !b.isStatic; });
        if (drauf.length) this.drueckeKnopf();
      }
      if (knopf && knopf.gedrueckt && knopf.tiefe < 9) {
        var d = Math.min(9 - knopf.tiefe, 1.5);
        knopf.tiefe += d;
        Body.setPosition(knopf.kappe, { x: knopf.kappe.position.x, y: knopf.kappe.position.y + d });
      }
    },
    setzeKiste: function (id, x, y) {
      var b = kisten[id];
      if (b && (Math.abs(b.position.x - x) > 0.01 || Math.abs(b.position.y - y) > 0.01)) Body.setPosition(b, { x: x, y: y });
    },
    loslassen: function (id) {
      var b = kugeln[id];
      if (b && b.isStatic) {
        Body.setStatic(b, false);
        Body.setVelocity(b, { x: 0.2, y: 0 });
      }
    },
    drueckeKnopf: function () {
      if (knopf && !knopf.gedrueckt) {
        knopf.gedrueckt = true;
        if (opt.beiKnopf) opt.beiKnopf();
      }
    },
    // Hilfe, falls etwas hängen bleibt
    anschubsen: function () {
      // immer in Richtung Knopf schubsen
      var zielX = knopf ? knopf.x : BREITE;
      Object.keys(kugeln).forEach(function (k) {
        var b = kugeln[k];
        var r = zielX >= b.position.x ? 1 : -1;
        if (!b.isStatic) Body.setVelocity(b, { x: b.velocity.x + 4 * r, y: b.velocity.y - 2 });
      });
      var reihe = dominos.slice().sort(function (a, b) { return Math.abs(b.position.x - zielX) - Math.abs(a.position.x - zielX); });
      for (var i = 0; i < reihe.length; i++) {
        var d = reihe[i];
        var rd = zielX >= d.position.x ? 1 : -1;
        if (Math.abs(d.angle) < 0.6) {
          Body.setAngularVelocity(d, 0.08 * rd);
          Body.setVelocity(d, { x: 1.5 * rd, y: 0 });
          break;
        }
      }
    },
    koerper: function () {
      return Composite.allBodies(welt).filter(function (b) { return b.label !== "rand" && b.label !== "boden" && b.label !== "kiste"; });
    }
  };
};
