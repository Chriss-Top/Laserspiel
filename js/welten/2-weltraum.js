/* Welt 2: Weltraum – Format siehe js/welten.js
 * Neu hier: Portale. Der Strahl taucht in ein Portal ein und kommt am Partner-Portal
 * in derselben Richtung wieder heraus. Geringere Schwerkraft (Mond).
 * Maschinen: Satellit, Mondauto, Ufo.
 */
LW.WELTEN.push({
  id: "weltraum",
  thema: "weltraum",
  farbe: "#b388ff",
  vorschau: "ufo",
  schwerkraft: 0.6,
  wasser: false,
  levels: [
    // ------------------------------------------------ 1 · Alex: Spiegel ins Portal
    {
      laser: { x: 90, y: 200, winkel: 0, farbe: "rot" },
      objekte: [
        { id: "spiegel1", typ: "spiegel", x: 400, y: 200, winkel: 90 }
      ],
      portale: [{ a: { x: 400, y: 420 }, b: { x: 800, y: 150 } }],
      maschine: { typ: "satellit", x: 800 },
      loesung: [
        { id: "spiegel1", winkel: 45 }
      ]
    },

    // ------------------------------------------------ 2 · Moritz + Alex
    {
      laser: { x: 90, y: 540, winkel: 0, farbe: "rot" },
      objekte: [
        { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 560 }, { x: 280, y: 410 }], start: 0, groesse: 80 },
        { id: "spiegel1", typ: "spiegel", x: 760, y: 120, winkel: 112.5 }
      ],
      portale: [{ a: { x: 520, y: 540 }, b: { x: 520, y: 120 } }],
      deko: [{ typ: "regal", x: 280, y: 450, breite: 130 }],
      maschine: { typ: "mondauto", x: 710 },
      loesung: [
        { id: "kiste1", position: 1 },
        { id: "spiegel1", winkel: 45 }
      ]
    },

    // ------------------------------------------------ 3 · Leonard + Alex: gelbes Tor
    {
      laser: { x: 70, y: 330, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 330, farbe: "rot" },
        { id: "spiegel1", typ: "spiegel", x: 820, y: 100, winkel: 135 }
      ],
      portale: [{ a: { x: 380, y: 330 }, b: { x: 380, y: 100 } }],
      tore: [{ x: 600, y1: 50, y2: 150, farbe: "gelb" }],
      maschine: { typ: "satellit", x: 820, sensorFarbe: "gelb" },
      loesung: [
        { id: "farbrad1", farbe: "gelb" },
        { id: "spiegel1", winkel: 45 }
      ]
    },

    // ------------------------------------------------ 4 · Leonard + Alex: Seil durchs Portal, Mond-Dominos
    {
      laser: { x: 60, y: 330, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 180, y: 330, farbe: "gelb" },
        { id: "spiegel1", typ: "spiegel", x: 320, y: 330, winkel: 90 }
      ],
      portale: [{ a: { x: 450, y: 460 }, b: { x: 380, y: 60 } }],
      seile: [{ id: "seil1", x: 540, y1: 40, y2: 230, farbe: "blau", haelt: "kugel1" }],
      physik: {
        kugeln: [{ id: "kugel1", x: 540, y: 252, r: 22 }],
        rampen: [{ x1: 480, y1: 330, x2: 800, y2: 600, dicke: 16 }],
        dominos: [{ x: 850 }, { x: 895 }, { x: 940 }, { x: 985 }],
        knopf: { x: 1050 }
      },
      maschine: { typ: "mondauto", x: 1180, sensor: false },
      loesung: [
        { id: "spiegel1", winkel: 22.5 },
        { id: "farbrad1", farbe: "blau" },
        { seil: "seil1" },
        { knopf: true }
      ]
    },

    // ------------------------------------------------ 5 · Alle vier: Portal springt über die Wand, Papa sprengt den Mondfelsen
    {
      laser: { x: 90, y: 540, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "kiste1", typ: "kiste", positionen: [{ x: 250, y: 560 }, { x: 250, y: 410 }], start: 0, groesse: 80 },
        { id: "farbrad1", typ: "farbrad", x: 400, y: 540, farbe: "rot" },
        { id: "spiegelLinks", typ: "spiegel", x: 545, y: 540, winkel: 90 },
        { id: "spiegelRechts", typ: "spiegel", x: 720, y: 325, winkel: 45 },
        { id: "stein1", typ: "stein", x: 795, y: 325 }
      ],
      portale: [{ a: { x: 545, y: 250 }, b: { x: 720, y: 500 } }],
      felsen: [{ id: "fels1", x: 960, y: 325, staerke: 2 }],
      waende: [{ x: 615, y: 150, breite: 30, hoehe: 450 }],
      tore: [{ x: 870, y1: 275, y2: 375, farbe: "gruen" }],
      deko: [{ typ: "regal", x: 250, y: 450, breite: 130 }],
      maschine: { typ: "satellit", x: 1050 },
      loesung: [
        { id: "kiste1", position: 1 },
        { id: "spiegelLinks", winkel: 135 },
        { id: "spiegelRechts", winkel: 135 },
        { id: "farbrad1", farbe: "gruen" },
        { id: "stein1", groesse: 2 },
        { fels: "fels1" }
      ]
    },

    // ------------------------------------------------ 6 · Moritz lässt die Kugel los, blaues Tor von oben
    {
      laser: { x: 70, y: 200, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 200, farbe: "rot" },
        { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 430 }, { x: 280, y: 265 }], start: 0, groesse: 80, haelt: "kugel1" },
        { id: "spiegel1", typ: "spiegel", x: 420, y: 200, winkel: 135 }
      ],
      portale: [{ a: { x: 420, y: 420 }, b: { x: 1150, y: 200 } }],
      tore: [{ y: 320, x1: 385, x2: 455, farbe: "blau" }],
      deko: [{ typ: "regal", x: 280, y: 305, breite: 120 }],
      physik: {
        kugeln: [{ id: "kugel1", x: 212, y: 398, r: 22 }],
        rampen: [{ x1: 40, y1: 330, x2: 480, y2: 600, dicke: 16 }],
        dominos: [{ x: 560 }, { x: 605 }, { x: 650 }, { x: 695 }],
        knopf: { x: 760 }
      },
      maschine: { typ: "mondauto", x: 1100, sensorFarbe: "blau" },
      loesung: [
        { id: "kiste1", position: 1 },
        { knopf: true },
        { id: "farbrad1", farbe: "blau" },
        { id: "spiegel1", winkel: 45 },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 7 · Zwei Portalpaare: erst gelb ans Seil, dann grün zum Satelliten
    {
      laser: { x: 70, y: 330, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 330, farbe: "rot" },
        { id: "spiegel1", typ: "spiegel", x: 340, y: 330, winkel: 90 },
        { id: "spiegel2", typ: "spiegel", x: 800, y: 325, winkel: 45 }
      ],
      portale: [
        { a: { x: 470, y: 460 }, b: { x: 560, y: 100 } },
        { a: { x: 340, y: 180 }, b: { x: 800, y: 440 } }
      ],
      seile: [{ id: "seil1", x: 640, y1: 40, y2: 220, farbe: "gelb", haelt: "kugel1" }],
      physik: {
        kugeln: [{ id: "kugel1", x: 640, y: 242, r: 22 }],
        rampen: [{ x1: 590, y1: 320, x2: 860, y2: 600, dicke: 16 }],
        dominos: [{ x: 900 }, { x: 943 }, { x: 986 }],
        knopf: { x: 1040 }
      },
      maschine: { typ: "satellit", x: 1150, sensorFarbe: "gruen" },
      loesung: [
        { id: "farbrad1", farbe: "gelb" },
        { id: "spiegel1", winkel: 22.5 },
        { seil: "seil1" },
        { knopf: true },
        { id: "spiegel1", winkel: 135 },
        { id: "spiegel2", winkel: 135 },
        { id: "farbrad1", farbe: "gruen" },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 8 · Zwei Farbräder, zwei Tore, Portal über die Wand – das Ufo will einen ganz dicken Strahl
    {
      laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
        { id: "spiegelOben", typ: "spiegel", x: 450, y: 150, winkel: 135 },
        { id: "spiegelUnten", typ: "spiegel", x: 620, y: 390, winkel: 135 },
        { id: "farbrad2", typ: "farbrad", x: 740, y: 390, farbe: "gruen" },
        { id: "kiste1", typ: "kiste", positionen: [{ x: 960, y: 390 }, { x: 960, y: 240 }], start: 0, groesse: 80 },
        { id: "stein1", typ: "stein", x: 1062, y: 390 }
      ],
      portale: [{ a: { x: 450, y: 330 }, b: { x: 620, y: 120 } }],
      waende: [{ x: 520, y: 250, breite: 30, hoehe: 350 }],
      tore: [
        { x: 320, y1: 100, y2: 200, farbe: "rot" },
        { x: 860, y1: 340, y2: 440, farbe: "blau" }
      ],
      deko: [
        { typ: "regal", x: 960, y: 430, breite: 120 },
        { typ: "regal", x: 960, y: 280, breite: 120 }
      ],
      maschine: { typ: "ufo", x: 1170, sensorStaerke: 3 },
      loesung: [
        { id: "farbrad1", farbe: "rot" },
        { id: "spiegelOben", winkel: 45 },
        { id: "spiegelUnten", winkel: 45 },
        { id: "farbrad2", farbe: "blau" },
        { id: "kiste1", position: 1 },
        { id: "stein1", groesse: 3 }
      ]
    },

    // ------------------------------------------------ 9 · Kugel los, Wandsensor rot, Mondauto blau
    {
      laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
        { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 430 }, { x: 280, y: 265 }], start: 0, groesse: 80, haelt: "kugel1" },
        { id: "spiegel1", typ: "spiegel", x: 400, y: 150, winkel: 90 },
        { id: "spiegel2", typ: "spiegel", x: 900, y: 380, winkel: 135 }
      ],
      portale: [{ a: { x: 400, y: 330 }, b: { x: 900, y: 150 } }],
      sensoren: [{ id: "sensorRot", x: 300, y: 50, farbe: "rot" }],
      deko: [{ typ: "regal", x: 280, y: 305, breite: 120 }],
      physik: {
        kugeln: [{ id: "kugel1", x: 212, y: 398, r: 22 }],
        rampen: [{ x1: 40, y1: 330, x2: 480, y2: 600, dicke: 16 }],
        dominos: [{ x: 560 }, { x: 605 }, { x: 650 }, { x: 695 }],
        knopf: { x: 760 }
      },
      maschine: { typ: "mondauto", x: 1100, sensorFarbe: "blau" },
      loesung: [
        { id: "kiste1", position: 1 },
        { knopf: true },
        { id: "farbrad1", farbe: "rot" },
        { id: "spiegel1", winkel: 112.5 },
        { sensor: "sensorRot" },
        { id: "spiegel1", winkel: 45 },
        { id: "spiegel2", winkel: 45 },
        { id: "farbrad1", farbe: "blau" },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 10 · Finale: das Ufo
    {
      laser: { x: 70, y: 540, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "kiste1", typ: "kiste", positionen: [{ x: 220, y: 560 }, { x: 220, y: 410 }], start: 0, groesse: 80 },
        { id: "farbrad1", typ: "farbrad", x: 360, y: 540, farbe: "gelb" },
        { id: "spiegelOben", typ: "spiegel", x: 500, y: 120, winkel: 45 },
        { id: "spiegelUnten", typ: "spiegel", x: 500, y: 540, winkel: 90 },
        { id: "stein1", typ: "stein", x: 940, y: 180 }
      ],
      portale: [{ a: { x: 640, y: 260 }, b: { x: 880, y: 120 } }],
      tore: [{ x: 1000, y1: 190, y2: 290, farbe: "rot" }],
      felsen: [{ id: "fels1", x: 1075, y: 315, r: 26, staerke: 3 }],
      deko: [{ typ: "regal", x: 220, y: 450, breite: 130 }],
      seile: [{ id: "seil1", x: 700, y1: 40, y2: 170, farbe: "blau", haelt: "kugel1" }],
      physik: {
        kugeln: [{ id: "kugel1", x: 700, y: 192, r: 22 }],
        rampen: [{ x1: 650, y1: 360, x2: 850, y2: 600, dicke: 16 }],
        dominos: [{ x: 900 }, { x: 943 }, { x: 986 }],
        knopf: { x: 1030 }
      },
      maschine: { typ: "ufo", x: 1150 },
      loesung: [
        { id: "kiste1", position: 1 },
        { id: "spiegelUnten", winkel: 135 },
        { id: "spiegelOben", winkel: 135 },
        { id: "farbrad1", farbe: "blau" },
        { seil: "seil1" },
        { knopf: true },
        { id: "spiegelOben", winkel: 157.5 },
        { id: "farbrad1", farbe: "rot" },
        { id: "stein1", groesse: 3 },
        { fels: "fels1" },
        { sensor: "maschine" }
      ]
    }
  ]
});
