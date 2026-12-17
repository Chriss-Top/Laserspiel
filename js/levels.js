/*
 * Laser-Werkstatt – Level-Daten
 * ==============================
 * Jedes Level ist ein einfaches Datenobjekt. Ein späterer Level-Editor muss
 * nur dieses Format lesen und schreiben (LW.LEVELS ist ein reines Array aus
 * JSON-kompatiblen Objekten).
 *
 * Spielfeld: 1280 x 720, der Boden liegt bei y = 600. Winkel in Grad,
 * 0 = nach rechts, 90 = nach unten (Bildschirmkoordinaten).
 *
 * laser      { x, y, winkel, farbe }          Laserkanone (Mittelpunkt)
 * objekte    Liste bedienbarer Dinge:
 *   spiegel  { id, typ:"spiegel", x, y, winkel, laenge? }   Drehpunkt in der Mitte
 *   kiste    { id, typ:"kiste", positionen:[{x,y},...], start, groesse? }
 *            Pfeil hoch = nächste Position, Pfeil runter = vorige
 *   farbrad  { id, typ:"farbrad", x, y, farbe, radius? }    färbt den Strahl
 * waende     [{ x, y, breite, hoehe }]   feste Hindernisse (blocken Laser + Physik)
 * deko       [{ typ:"regal", x, y, breite }]   nur Aussehen
 * seile      [{ id, x, y1, y2, farbe, haelt }]  brennt nur bei gleicher Laserfarbe
 * physik     { kugeln:[{id,x,y,r}], rampen:[{x1,y1,x2,y2,dicke}],
 *              dominos:[{x, breite?, hoehe?}], knopf:{x, breite?} }
 * maschine   { typ:"konfettikanone"|"kran"|"bagger", x, ausloeser:"sensor"|"knopf" }
 *            (steht immer auf dem Boden; der Sensor sitzt fest an der Maschine)
 * loesung    Liste der Schritte in Hinweis-Reihenfolge:
 *            { id, winkel } | { id, position } | { id, farbe } | { seil:id }
 */
window.LW = window.LW || {};

LW.LEVELS = [
  // ---------------------------------------------------------------- Level 1
  {
    laser: { x: 90, y: 200, winkel: 0, farbe: "rot" },
    objekte: [
      { id: "spiegel1", typ: "spiegel", x: 640, y: 200, winkel: 112.5 }
    ],
    waende: [],
    deko: [],
    maschine: { typ: "konfettikanone", x: 640, ausloeser: "sensor" },
    loesung: [
      { id: "spiegel1", winkel: 45 }
    ]
  },

  // ---------------------------------------------------------------- Level 2
  {
    laser: { x: 90, y: 540, winkel: 0, farbe: "rot" },
    objekte: [
      { id: "kiste1", typ: "kiste", positionen: [{ x: 330, y: 560 }, { x: 330, y: 410 }], start: 0, groesse: 80 },
      { id: "spiegelUnten", typ: "spiegel", x: 640, y: 540, winkel: 90 },
      { id: "spiegelOben", typ: "spiegel", x: 640, y: 200, winkel: 45 }
    ],
    waende: [],
    deko: [
      { typ: "regal", x: 330, y: 450, breite: 130 }
    ],
    maschine: { typ: "kran", x: 1150, ausloeser: "sensor" },
    loesung: [
      { id: "kiste1", position: 1 },
      { id: "spiegelUnten", winkel: 135 },
      { id: "spiegelOben", winkel: 135 }
    ]
  },

  // ---------------------------------------------------------------- Level 3
  {
    laser: { x: 60, y: 330, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 330, farbe: "rot" },
      { id: "spiegel1", typ: "spiegel", x: 330, y: 330, winkel: 90 }
    ],
    waende: [],
    deko: [],
    seile: [
      { id: "seil1", x: 520, y1: 40, y2: 182, farbe: "blau", haelt: "kugel1" }
    ],
    physik: {
      kugeln: [{ id: "kugel1", x: 520, y: 204, r: 22 }],
      rampen: [{ x1: 450, y1: 285, x2: 800, y2: 600, dicke: 16 }],
      dominos: [{ x: 850 }, { x: 895 }, { x: 940 }, { x: 985 }],
      knopf: { x: 1050 }
    },
    maschine: { typ: "bagger", x: 1190, ausloeser: "knopf" },
    loesung: [
      { id: "spiegel1", winkel: 157.5 },
      { id: "farbrad1", farbe: "blau" },
      { seil: "seil1" }
    ]
  }
];
