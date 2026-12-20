/* Welt 1: Werkstatt – Format siehe js/welten.js */
LW.WELTEN.push({
  id: "werkstatt",
  thema: "werkstatt",
  farbe: "#ffd166",
  vorschau: "konfettikanone",
  schwerkraft: 1,
  wasser: false,
  levels: [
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

  // ------------------------------------------------ 5 · Alle vier: Papa kommt dazu und sprengt mit dickem Strahl den Felsen
  {
    laser: { x: 90, y: 540, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "stein1", typ: "stein", x: 172, y: 540 },
      { id: "kiste1", typ: "kiste", positionen: [{ x: 260, y: 560 }, { x: 260, y: 410 }], start: 0, groesse: 80 },
      { id: "farbrad1", typ: "farbrad", x: 420, y: 540, farbe: "rot" },
      { id: "spiegelUnten", typ: "spiegel", x: 600, y: 540, winkel: 90 },
      { id: "spiegelOben", typ: "spiegel", x: 740, y: 400, winkel: 112.5 }
    ],
    deko: [{ typ: "regal", x: 260, y: 450, breite: 130 }],
    tore: [{ x: 850, y1: 350, y2: 450, farbe: "blau" }],
    felsen: [{ id: "fels1", x: 932, y: 400, staerke: 2 }],
    maschine: { typ: "lok", x: 1080 },
    loesung: [
      { id: "stein1", groesse: 2 },
      { id: "kiste1", position: 1 },
      { id: "spiegelUnten", winkel: 157.5 },
      { id: "spiegelOben", winkel: 157.5 },
      { id: "farbrad1", farbe: "blau" },
      { fels: "fels1" }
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

  // ------------------------------------------------ 8 · Zwei Farbräder, zwei Tore, eine Kiste – und die Lok will einen ganz dicken Strahl
  {
    laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
    objekte: [
      { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
      { id: "spiegelOben", typ: "spiegel", x: 480, y: 150, winkel: 135 },
      { id: "spiegelUnten", typ: "spiegel", x: 480, y: 400, winkel: 135 },
      { id: "farbrad2", typ: "farbrad", x: 620, y: 400, farbe: "gruen" },
      { id: "stein1", typ: "stein", x: 700, y: 400 },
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
    maschine: { typ: "lok", x: 1080, sensorStaerke: 3 },
    loesung: [
      { id: "farbrad1", farbe: "rot" },
      { id: "spiegelOben", winkel: 45 },
      { id: "spiegelUnten", winkel: 45 },
      { id: "farbrad2", farbe: "blau" },
      { id: "stein1", groesse: 3 },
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
      { id: "spiegelRechts", typ: "spiegel", x: 660, y: 280, winkel: 90 },
      { id: "stein1", typ: "stein", x: 780, y: 280 }
    ],
    deko: [{ typ: "regal", x: 220, y: 450, breite: 130 }],
    tore: [{ x: 900, y1: 230, y2: 330, farbe: "rot" }],
    felsen: [{ id: "fels1", x: 985, y: 280, staerke: 3 }],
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
      { id: "stein1", groesse: 3 },
      { fels: "fels1" },
      { sensor: "maschine" }
    ]
  }
]
});
