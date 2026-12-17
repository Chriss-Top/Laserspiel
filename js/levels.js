/*
 * Laser-Werkstatt – Level-Daten
 * ==============================
 * Jedes Level ist ein einfaches Datenobjekt. Ein späterer Level-Editor muss
 * nur dieses Format lesen und schreiben (LW.LEVELS ist ein reines Array aus
 * JSON-kompatiblen Objekten).
 *
 * Spielfeld: 1280 x 720, der Boden liegt bei y = 600. Winkel in Grad,
 * 0 = nach rechts, 90 = nach unten (Bildschirmkoordinaten).
 * Ein Spiegel mit Winkel w lenkt einen Strahl aus Richtung a nach (2w - a).
 *
 * laser      { x, y, winkel, farbe }          Laserkanone (Mittelpunkt)
 * objekte    Liste bedienbarer Dinge:
 *   spiegel  { id, typ:"spiegel", x, y, winkel, laenge? }        Alex
 *   kiste    { id, typ:"kiste", positionen:[{x,y},...], start, groesse?, haelt? }   Moritz
 *            Pfeil hoch = nächste Position, Pfeil runter = vorige.
 *            haelt: id einer Kugel, die losrollt, sobald die Kiste bewegt wird.
 *   farbrad  { id, typ:"farbrad", x, y, farbe, radius? }          Leonard
 * tore       [{ x, y1, y2, farbe }]       Farbglas: lässt nur gleichfarbiges Licht durch
 * sensoren   [{ id, x, y, farbe? }]       zusätzliche Wandsensoren (alle müssen leuchten)
 * waende     [{ x, y, breite, hoehe }]    feste Hindernisse (blocken Laser + Physik)
 * deko       [{ typ:"regal", x, y, breite }]   nur Aussehen
 * seile      [{ id, x, y1, y2, farbe, haelt }] brennt nur bei gleicher Laserfarbe
 * physik     { kugeln:[{id,x,y,r}], rampen:[{x1,y1,x2,y2,dicke}],
 *              dominos:[{x, breite?, hoehe?}], knopf:{x, breite?} }
 * maschine   { typ, x, sensor?, sensorFarbe? }
 *            typ: "konfettikanone" | "kran" | "roboter" | "bagger" | "lok" | "rakete"
 *            Steht immer auf dem Boden. Der eingebaute Sensor (id "maschine") sitzt fest
 *            an der Maschine; sensor:false schaltet ihn ab, sensorFarbe verlangt eine Farbe.
 *            Die Maschine wacht auf, wenn ALLE Sensoren leuchten und (falls vorhanden)
 *            der Knopf gedrückt ist.
 * loesung    Schritte in Hinweis-Reihenfolge:
 *            { id, winkel } | { id, position } | { id, farbe }
 *            und "Meilensteine", die eine Gruppe abschließen:
 *            { seil:id } | { sensor:id } | { knopf:true }
 *            Ist ein Meilenstein erreicht, gelten die Schritte davor als erledigt –
 *            so kann dasselbe Objekt später noch einmal anders gebraucht werden.
 */
window.LW = window.LW || {};

LW.LEVELS = [
  // ------------------------------------------------ 1 · Alex: ein Spiegel
  {
    laser: { x: 90, y: 200, winkel: 0, farbe: "rot" },
    objekte: [
      { id: "spiegel1", typ: "spiegel", x: 640, y: 200, winkel: 112.5 }
    ],
    maschine: { typ: "konfettikanone", x: 640 },
    loesung: [
      { id: "spiegel1", winkel: 45 }
    ]
  },

  // ------------------------------------------------ 2 · Moritz + Alex
  {
    laser: { x: 90, y: 540, winkel: 0, farbe: "rot" },
    objekte: [
      { id: "kiste1", typ: "kiste", positionen: [{ x: 330, y: 560 }, { x: 330, y: 410 }], start: 0, groesse: 80 },
      { id: "spiegelUnten", typ: "spiegel", x: 640, y: 540, winkel: 90 },
      { id: "spiegelOben", typ: "spiegel", x: 640, y: 200, winkel: 45 }
    ],
    deko: [{ typ: "regal", x: 330, y: 450, breite: 130 }],
    maschine: { typ: "kran", x: 1150 },
    loesung: [
      { id: "kiste1", position: 1 },
      { id: "spiegelUnten", winkel: 135 },
      { id: "spiegelOben", winkel: 135 }
    ]
  },

  // ------------------------------------------------ 3 · Leonard + Alex: Farbtor und Farbsensor
  {
    laser: { x: 90, y: 150, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 250, y: 150, farbe: "rot" },
      { id: "spiegel1", typ: "spiegel", x: 525, y: 150, winkel: 90 }
    ],
    tore: [{ x: 620, y1: 195, y2: 300, farbe: "gruen" }],
    maschine: { typ: "roboter", x: 700, sensorFarbe: "gruen" },
    loesung: [
      { id: "farbrad1", farbe: "gruen" },
      { id: "spiegel1", winkel: 22.5 }
    ]
  },

  // ------------------------------------------------ 4 · Leonard + Alex: Seil, Kugel, Dominos
  {
    laser: { x: 60, y: 330, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 330, farbe: "rot" },
      { id: "spiegel1", typ: "spiegel", x: 330, y: 330, winkel: 90 }
    ],
    seile: [{ id: "seil1", x: 520, y1: 40, y2: 182, farbe: "blau", haelt: "kugel1" }],
    physik: {
      kugeln: [{ id: "kugel1", x: 520, y: 204, r: 22 }],
      rampen: [{ x1: 450, y1: 285, x2: 800, y2: 600, dicke: 16 }],
      dominos: [{ x: 850 }, { x: 895 }, { x: 940 }, { x: 985 }],
      knopf: { x: 1050 }
    },
    maschine: { typ: "bagger", x: 1190 },
    loesung: [
      { id: "spiegel1", winkel: 157.5 },
      { id: "farbrad1", farbe: "blau" },
      { seil: "seil1" },
      { knopf: true }
    ]
  },

  // ------------------------------------------------ 5 · Alle drei: Kiste, zwei Spiegel, blaues Tor
  {
    laser: { x: 90, y: 540, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "kiste1", typ: "kiste", positionen: [{ x: 260, y: 560 }, { x: 260, y: 410 }], start: 0, groesse: 80 },
      { id: "farbrad1", typ: "farbrad", x: 420, y: 540, farbe: "rot" },
      { id: "spiegelUnten", typ: "spiegel", x: 600, y: 540, winkel: 90 },
      { id: "spiegelOben", typ: "spiegel", x: 740, y: 400, winkel: 112.5 }
    ],
    deko: [{ typ: "regal", x: 260, y: 450, breite: 130 }],
    tore: [{ x: 850, y1: 350, y2: 450, farbe: "blau" }],
    maschine: { typ: "lok", x: 1080 },
    loesung: [
      { id: "kiste1", position: 1 },
      { id: "spiegelUnten", winkel: 157.5 },
      { id: "spiegelOben", winkel: 157.5 },
      { id: "farbrad1", farbe: "blau" }
    ]
  },

  // ------------------------------------------------ 6 · Moritz lässt die Kugel los, Alex + Leonard zielen um die Wand
  {
    laser: { x: 70, y: 200, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 200, farbe: "rot" },
      { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 430 }, { x: 280, y: 265 }], start: 0, groesse: 80, haelt: "kugel1" },
      { id: "spiegelOben", typ: "spiegel", x: 420, y: 200, winkel: 135 },
      { id: "spiegelUnten", typ: "spiegel", x: 420, y: 422, winkel: 135 }
    ],
    waende: [{ x: 600, y: 130, breite: 40, hoehe: 150 }],
    deko: [{ typ: "regal", x: 280, y: 305, breite: 120 }],
    physik: {
      kugeln: [{ id: "kugel1", x: 212, y: 398, r: 22 }],
      rampen: [{ x1: 40, y1: 330, x2: 480, y2: 600, dicke: 16 }],
      dominos: [{ x: 560 }, { x: 605 }, { x: 650 }, { x: 695 }],
      knopf: { x: 760 }
    },
    maschine: { typ: "konfettikanone", x: 1000, sensorFarbe: "gelb" },
    loesung: [
      { id: "kiste1", position: 1 },
      { knopf: true },
      { id: "farbrad1", farbe: "gelb" },
      { id: "spiegelOben", winkel: 45 },
      { id: "spiegelUnten", winkel: 45 },
      { sensor: "maschine" }
    ]
  },

  // ------------------------------------------------ 7 · Erst rot das Seil, dann grün zum Kran
  {
    laser: { x: 70, y: 330, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 330, farbe: "gelb" },
      { id: "spiegelOben", typ: "spiegel", x: 340, y: 200, winkel: 45 },
      { id: "spiegelUnten", typ: "spiegel", x: 340, y: 330, winkel: 90 }
    ],
    seile: [{ id: "seil1", x: 560, y1: 40, y2: 180, farbe: "rot", haelt: "kugel1" }],
    physik: {
      kugeln: [{ id: "kugel1", x: 560, y: 202, r: 22 }],
      rampen: [{ x1: 500, y1: 280, x2: 820, y2: 600, dicke: 16 }],
      dominos: [{ x: 850 }, { x: 893 }, { x: 936 }, { x: 979 }],
      knopf: { x: 1035 }
    },
    maschine: { typ: "kran", x: 1150, sensorFarbe: "gruen" },
    loesung: [
      { id: "farbrad1", farbe: "rot" },
      { id: "spiegelUnten", winkel: 157.5 },
      { seil: "seil1" },
      { knopf: true },
      { id: "spiegelUnten", winkel: 135 },
      { id: "spiegelOben", winkel: 135 },
      { id: "farbrad1", farbe: "gruen" },
      { sensor: "maschine" }
    ]
  },

  // ------------------------------------------------ 8 · Zwei Farbräder, zwei Tore, eine Kiste
  {
    laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
      { id: "spiegelOben", typ: "spiegel", x: 480, y: 150, winkel: 135 },
      { id: "spiegelUnten", typ: "spiegel", x: 480, y: 400, winkel: 135 },
      { id: "farbrad2", typ: "farbrad", x: 620, y: 400, farbe: "gruen" },
      { id: "kiste1", typ: "kiste", positionen: [{ x: 880, y: 400 }, { x: 880, y: 250 }], start: 0, groesse: 80 }
    ],
    tore: [
      { x: 330, y1: 100, y2: 200, farbe: "rot" },
      { x: 760, y1: 350, y2: 450, farbe: "blau" }
    ],
    deko: [
      { typ: "regal", x: 880, y: 440, breite: 120 },
      { typ: "regal", x: 880, y: 290, breite: 120 }
    ],
    maschine: { typ: "lok", x: 1080 },
    loesung: [
      { id: "farbrad1", farbe: "rot" },
      { id: "spiegelOben", winkel: 45 },
      { id: "spiegelUnten", winkel: 45 },
      { id: "farbrad2", farbe: "blau" },
      { id: "kiste1", position: 1 }
    ]
  },

  // ------------------------------------------------ 9 · Zwei Wandsensoren und eine Kugel für den Bagger
  {
    laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
      { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 430 }, { x: 280, y: 265 }], start: 0, groesse: 80, haelt: "kugel1" },
      { id: "spiegel1", typ: "spiegel", x: 400, y: 150, winkel: 90 },
      { id: "spiegel2", typ: "spiegel", x: 650, y: 400, winkel: 90 }
    ],
    sensoren: [
      { id: "sensorRot", x: 300, y: 50, farbe: "rot" },
      { id: "sensorBlau", x: 1000, y: 400, farbe: "blau" }
    ],
    deko: [{ typ: "regal", x: 280, y: 305, breite: 120 }],
    physik: {
      kugeln: [{ id: "kugel1", x: 212, y: 398, r: 22 }],
      rampen: [{ x1: 40, y1: 330, x2: 480, y2: 600, dicke: 16 }],
      dominos: [{ x: 560 }, { x: 605 }, { x: 650 }, { x: 695 }],
      knopf: { x: 760 }
    },
    maschine: { typ: "bagger", x: 1190 },
    loesung: [
      { id: "kiste1", position: 1 },
      { knopf: true },
      { id: "farbrad1", farbe: "rot" },
      { id: "spiegel1", winkel: 112.5 },
      { sensor: "sensorRot" },
      { id: "spiegel1", winkel: 22.5 },
      { id: "spiegel2", winkel: 22.5 },
      { id: "farbrad1", farbe: "blau" },
      { sensor: "sensorBlau" }
    ]
  },

  // ------------------------------------------------ 10 · Großes Finale: die Rakete
  {
    laser: { x: 70, y: 540, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "kiste1", typ: "kiste", positionen: [{ x: 220, y: 560 }, { x: 220, y: 410 }], start: 0, groesse: 80 },
      { id: "farbrad1", typ: "farbrad", x: 360, y: 540, farbe: "gelb" },
      { id: "spiegelOben", typ: "spiegel", x: 500, y: 120, winkel: 45 },
      { id: "spiegelUnten", typ: "spiegel", x: 500, y: 540, winkel: 90 },
      { id: "spiegelRechts", typ: "spiegel", x: 660, y: 280, winkel: 90 }
    ],
    deko: [{ typ: "regal", x: 220, y: 450, breite: 130 }],
    tore: [{ x: 900, y1: 230, y2: 330, farbe: "rot" }],
    seile: [{ id: "seil1", x: 700, y1: 40, y2: 170, farbe: "blau", haelt: "kugel1" }],
    physik: {
      kugeln: [{ id: "kugel1", x: 700, y: 192, r: 22 }],
      rampen: [{ x1: 640, y1: 360, x2: 850, y2: 600, dicke: 16 }],
      dominos: [{ x: 900 }, { x: 943 }, { x: 986 }],
      knopf: { x: 1030 }
    },
    maschine: { typ: "rakete", x: 1180 },
    loesung: [
      { id: "kiste1", position: 1 },
      { id: "spiegelUnten", winkel: 135 },
      { id: "spiegelOben", winkel: 135 },
      { id: "farbrad1", farbe: "blau" },
      { seil: "seil1" },
      { knopf: true },
      { id: "spiegelOben", winkel: 157.5 },
      { id: "spiegelRechts", winkel: 22.5 },
      { id: "farbrad1", farbe: "rot" },
      { sensor: "maschine" }
    ]
  }
];
