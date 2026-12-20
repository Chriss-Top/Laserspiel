/* Welt 3: Unterwasser – Format siehe js/welten.js
 * Neu hier: Kristall-Spiegel (spiegel mit halb:true). Alex dreht sie wie Spiegel,
 * aber ein Teil des Strahls geht gerade hindurch – so leuchten zwei Ziele auf einmal.
 * Im Wasser rollen Kugeln und kippen Dominos langsamer.
 * Maschinen: U-Boot, Krabbe, Schatztruhe.
 */
LW.WELTEN.push({
  id: "unterwasser",
  thema: "unterwasser",
  farbe: "#4cc9f0",
  vorschau: "schatztruhe",
  schwerkraft: 0.8,
  wasser: true,
  levels: [
    // ------------------------------------------------ 1 · Alex: ein Spiegel zur Krabbe
    {
      laser: { x: 90, y: 200, winkel: 0, farbe: "rot" },
      objekte: [
        { id: "spiegel1", typ: "spiegel", x: 600, y: 200, winkel: 157.5 }
      ],
      maschine: { typ: "krabbe", x: 600 },
      loesung: [
        { id: "spiegel1", winkel: 45 }
      ]
    },

    // ------------------------------------------------ 2 · Moritz + Alex: Steinblock und zwei Spiegel
    {
      laser: { x: 90, y: 540, winkel: 0, farbe: "rot" },
      objekte: [
        { id: "kiste1", typ: "kiste", positionen: [{ x: 300, y: 560 }, { x: 300, y: 410 }], start: 0, groesse: 80 },
        { id: "spiegelUnten", typ: "spiegel", x: 560, y: 540, winkel: 90 },
        { id: "spiegelOben", typ: "spiegel", x: 560, y: 370, winkel: 45 }
      ],
      deko: [{ typ: "regal", x: 300, y: 450, breite: 130 }],
      maschine: { typ: "uboot", x: 1000 },
      loesung: [
        { id: "kiste1", position: 1 },
        { id: "spiegelUnten", winkel: 135 },
        { id: "spiegelOben", winkel: 135 }
      ]
    },

    // ------------------------------------------------ 3 · Leonard + Alex: der Kristall teilt den Strahl
    {
      laser: { x: 70, y: 200, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 200, farbe: "rot" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 450, y: 200, winkel: 90 }
      ],
      sensoren: [{ id: "sensorWand", x: 1000, y: 200, farbe: "gruen" }],
      maschine: { typ: "schatztruhe", x: 510, sensorFarbe: "gruen" },
      loesung: [
        { id: "farbrad1", farbe: "gruen" },
        { id: "kristall1", winkel: 45 }
      ]
    },

    // ------------------------------------------------ 4 · Leonard + Alex: alles spiegelverkehrt, Seil und Dominos
    {
      laser: { x: 1220, y: 330, winkel: 180, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 1090, y: 330, farbe: "blau" },
        { id: "spiegel1", typ: "spiegel", x: 950, y: 330, winkel: 90 }
      ],
      seile: [{ id: "seil1", x: 760, y1: 40, y2: 182, farbe: "rot", haelt: "kugel1" }],
      physik: {
        kugeln: [{ id: "kugel1", x: 760, y: 204, r: 22 }],
        rampen: [{ x1: 830, y1: 285, x2: 480, y2: 600, dicke: 16 }],
        dominos: [{ x: 445 }, { x: 400 }, { x: 355 }, { x: 310 }],
        knopf: { x: 262 }
      },
      maschine: { typ: "krabbe", x: 112, sensor: false },
      loesung: [
        { id: "spiegel1", winkel: 22.5 },
        { id: "farbrad1", farbe: "rot" },
        { seil: "seil1" },
        { knopf: true }
      ]
    },

    // ------------------------------------------------ 5 · Alle vier: erst gelb an die Wand, dann blau und dick durch den Felsen zum U-Boot
    {
      laser: { x: 90, y: 540, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "kiste1", typ: "kiste", positionen: [{ x: 250, y: 560 }, { x: 250, y: 410 }], start: 0, groesse: 80 },
        { id: "farbrad1", typ: "farbrad", x: 400, y: 540, farbe: "rot" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 560, y: 540, winkel: 90 },
        { id: "spiegel1", typ: "spiegel", x: 560, y: 370, winkel: 45 },
        { id: "stein1", typ: "stein", x: 645, y: 370 }
      ],
      sensoren: [{ id: "sensorGelb", x: 720, y: 540, farbe: "gelb" }],
      tore: [{ x: 700, y1: 320, y2: 420, farbe: "blau" }],
      felsen: [{ id: "fels1", x: 810, y: 370, staerke: 2 }],
      deko: [{ typ: "regal", x: 250, y: 450, breite: 130 }],
      maschine: { typ: "uboot", x: 900 },
      loesung: [
        { id: "kiste1", position: 1 },
        { id: "farbrad1", farbe: "gelb" },
        { sensor: "sensorGelb" },
        { id: "kristall1", winkel: 135 },
        { id: "spiegel1", winkel: 135 },
        { id: "farbrad1", farbe: "blau" },
        { id: "stein1", groesse: 2 },
        { fels: "fels1" },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 6 · Moritz lässt die Kugel los, Kristall für zwei grüne Sensoren
    {
      laser: { x: 70, y: 200, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 200, farbe: "rot" },
        { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 430 }, { x: 280, y: 265 }], start: 0, groesse: 80, haelt: "kugel1" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 420, y: 200, winkel: 135 },
        { id: "spiegel1", typ: "spiegel", x: 420, y: 410, winkel: 135 }
      ],
      sensoren: [{ id: "sensorWand", x: 1000, y: 200, farbe: "gruen" }],
      deko: [{ typ: "regal", x: 280, y: 305, breite: 120 }],
      physik: {
        kugeln: [{ id: "kugel1", x: 212, y: 398, r: 22 }],
        rampen: [{ x1: 40, y1: 330, x2: 480, y2: 600, dicke: 16 }],
        dominos: [{ x: 560 }, { x: 605 }, { x: 650 }, { x: 695 }],
        knopf: { x: 760 }
      },
      maschine: { typ: "krabbe", x: 1000, sensorFarbe: "gruen" },
      loesung: [
        { id: "kiste1", position: 1 },
        { knopf: true },
        { id: "farbrad1", farbe: "gruen" },
        { id: "kristall1", winkel: 45 },
        { id: "spiegel1", winkel: 45 },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 7 · Erst gelb ans Seil, dann grün durch den Kristall zur Truhe
    {
      laser: { x: 70, y: 330, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 330, farbe: "rot" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 340, y: 200, winkel: 45 },
        { id: "spiegelUnten", typ: "spiegel", x: 340, y: 330, winkel: 90 },
        { id: "spiegelRechts", typ: "spiegel", x: 1090, y: 200, winkel: 135 }
      ],
      sensoren: [{ id: "sensorOben", x: 340, y: 60, farbe: "gruen" }],
      seile: [{ id: "seil1", x: 560, y1: 40, y2: 180, farbe: "gelb", haelt: "kugel1" }],
      physik: {
        kugeln: [{ id: "kugel1", x: 560, y: 202, r: 22 }],
        rampen: [{ x1: 500, y1: 280, x2: 820, y2: 600, dicke: 16 }],
        dominos: [{ x: 840 }, { x: 883 }, { x: 926 }, { x: 969 }],
        knopf: { x: 1025 }
      },
      maschine: { typ: "schatztruhe", x: 1150, sensorFarbe: "gruen" },
      loesung: [
        { id: "farbrad1", farbe: "gelb" },
        { id: "spiegelUnten", winkel: 157.5 },
        { seil: "seil1" },
        { knopf: true },
        { id: "spiegelUnten", winkel: 135 },
        { id: "kristall1", winkel: 135 },
        { id: "spiegelRechts", winkel: 45 },
        { id: "farbrad1", farbe: "gruen" },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 8 · Zwei Farbräder, zwei Tore, Kristall und Steinblock – das U-Boot will einen ganz dicken Strahl
    {
      laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 450, y: 150, winkel: 135 },
        { id: "spiegel1", typ: "spiegel", x: 450, y: 370, winkel: 135 },
        { id: "farbrad2", typ: "farbrad", x: 590, y: 370, farbe: "gruen" },
        { id: "kiste1", typ: "kiste", positionen: [{ x: 850, y: 370 }, { x: 850, y: 220 }], start: 0, groesse: 80 },
        { id: "stein1", typ: "stein", x: 945, y: 370 }
      ],
      sensoren: [{ id: "sensorRot", x: 1180, y: 150, farbe: "rot" }],
      tore: [
        { x: 320, y1: 100, y2: 200, farbe: "rot" },
        { x: 720, y1: 320, y2: 420, farbe: "blau" }
      ],
      deko: [
        { typ: "regal", x: 850, y: 410, breite: 120 },
        { typ: "regal", x: 850, y: 260, breite: 120 }
      ],
      maschine: { typ: "uboot", x: 1000, sensorStaerke: 3 },
      loesung: [
        { id: "farbrad1", farbe: "rot" },
        { id: "kristall1", winkel: 45 },
        { id: "spiegel1", winkel: 45 },
        { id: "farbrad2", farbe: "blau" },
        { id: "kiste1", position: 1 },
        { id: "stein1", groesse: 3 }
      ]
    },

    // ------------------------------------------------ 9 · Kugel los, roter Sensor oben, blaue Krabbe
    {
      laser: { x: 70, y: 150, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "farbrad1", typ: "farbrad", x: 190, y: 150, farbe: "gelb" },
        { id: "kiste1", typ: "kiste", positionen: [{ x: 280, y: 430 }, { x: 280, y: 265 }], start: 0, groesse: 80, haelt: "kugel1" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 400, y: 150, winkel: 90 },
        { id: "spiegelOben", typ: "spiegel", x: 900, y: 150, winkel: 135 },
        { id: "spiegelUnten", typ: "spiegel", x: 900, y: 410, winkel: 135 }
      ],
      sensoren: [{ id: "sensorRot", x: 400, y: 50, farbe: "rot" }],
      deko: [{ typ: "regal", x: 280, y: 305, breite: 120 }],
      physik: {
        kugeln: [{ id: "kugel1", x: 212, y: 398, r: 22 }],
        rampen: [{ x1: 40, y1: 330, x2: 480, y2: 600, dicke: 16 }],
        dominos: [{ x: 560 }, { x: 605 }, { x: 650 }, { x: 695 }],
        knopf: { x: 760 }
      },
      maschine: { typ: "krabbe", x: 1150, sensorFarbe: "blau" },
      loesung: [
        { id: "kiste1", position: 1 },
        { knopf: true },
        { id: "farbrad1", farbe: "rot" },
        { id: "kristall1", winkel: 135 },
        { sensor: "sensorRot" },
        { id: "spiegelOben", winkel: 45 },
        { id: "spiegelUnten", winkel: 45 },
        { id: "farbrad1", farbe: "blau" },
        { sensor: "maschine" }
      ]
    },

    // ------------------------------------------------ 10 · Finale: die Schatztruhe
    {
      laser: { x: 70, y: 540, winkel: 0, farbe: "weiss" },
      objekte: [
        { id: "kiste1", typ: "kiste", positionen: [{ x: 220, y: 560 }, { x: 220, y: 410 }], start: 0, groesse: 80 },
        { id: "farbrad1", typ: "farbrad", x: 360, y: 540, farbe: "gelb" },
        { id: "kristall1", typ: "spiegel", halb: true, x: 500, y: 120, winkel: 45 },
        { id: "spiegelUnten", typ: "spiegel", x: 500, y: 540, winkel: 90 },
        { id: "spiegelRechts", typ: "spiegel", x: 790, y: 410, winkel: 90 },
        { id: "stein1", typ: "stein", x: 875, y: 410 }
      ],
      sensoren: [{ id: "sensorBlau", x: 500, y: 50, farbe: "blau" }],
      tore: [{ x: 950, y1: 360, y2: 460, farbe: "rot" }],
      felsen: [{ id: "fels1", x: 1012, y: 410, r: 26, staerke: 3 }],
      deko: [{ typ: "regal", x: 220, y: 450, breite: 130 }],
      seile: [{ id: "seil1", x: 700, y1: 40, y2: 170, farbe: "blau", haelt: "kugel1" }],
      physik: {
        kugeln: [{ id: "kugel1", x: 700, y: 192, r: 22 }],
        rampen: [{ x1: 640, y1: 360, x2: 850, y2: 600, dicke: 16 }],
        dominos: [{ x: 890 }, { x: 933 }, { x: 976 }],
        knopf: { x: 1020 }
      },
      maschine: { typ: "schatztruhe", x: 1150, sensorFarbe: "rot" },
      loesung: [
        { id: "kiste1", position: 1 },
        { id: "spiegelUnten", winkel: 135 },
        { id: "kristall1", winkel: 135 },
        { id: "farbrad1", farbe: "blau" },
        { seil: "seil1" },
        { knopf: true },
        { id: "kristall1", winkel: 157.5 },
        { id: "spiegelRechts", winkel: 22.5 },
        { id: "farbrad1", farbe: "rot" },
        { id: "stein1", groesse: 3 },
        { fels: "fels1" },
        { sensor: "maschine" }
      ]
    }
  ]
});
