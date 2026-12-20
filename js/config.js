/*
 * Laser-Werkstatt – Einstellungen
 * ================================
 * Hier kann man ohne Programmierkenntnisse Dinge anpassen.
 *
 * TEAM
 *   name    – wird unter der Figur angezeigt
 *   kraft   – welche Objekte diese Figur bedient:
 *               "spiegel" = dreht Spiegel
 *               "kiste"   = hebt und schiebt Kisten
 *               "farbrad" = färbt den Laserstrahl
 *               "stein"   = wirft Steine in den Steinhalter: je größer der Stein,
 *                           desto dicker wird der Laser
 *             (Mehrere Kräfte gehen auch: kraft: ["spiegel", "farbrad"])
 *   farbe   – Lieblingsfarbe der Figur (Markierung, Namensschild, T-Shirt)
 *   bild    – eigene Zeichnung als PNG. Einfach die Datei unter diesem Namen
 *             in den Ordner assets/figuren legen. Fehlt die Datei, wird
 *             automatisch die eingebaute Figur gezeichnet.
 *   aussehen – Stil der eingebauten Figur: "kappe", "stark", "muetze" oder "papa"
 *   groesse  – optional: Figur größer zeichnen (1 = normal, 1.2 = etwas größer)
 */
window.LW = window.LW || {};

LW.CONFIG = {
  team: [
    { id: "alex",    name: "Alex",    kraft: "spiegel", farbe: "#4fc3f7", bild: "assets/figuren/alex.png",    aussehen: "kappe",  haut: "#f6c9a0", haare: "#6b3e1f" },
    { id: "moritz",  name: "Moritz",  kraft: "kiste",   farbe: "#ff8a3d", bild: "assets/figuren/moritz.png",  aussehen: "stark",  haut: "#e9b48a", haare: "#2b1a10" },
    { id: "leonard", name: "Leonard", kraft: "farbrad", farbe: "#c77dff", bild: "assets/figuren/leonard.png", aussehen: "muetze", haut: "#f2c29b", haare: "#d9a441" },
    { id: "papa",    name: "Papa",    kraft: "stein",   farbe: "#3fb68b", bild: "assets/figuren/papa.png",    aussehen: "papa",   haut: "#efbf95", haare: "#4a3020", groesse: 1.22 }
  ],

  // Höhe der Figuren in Spielpixeln (das Spielfeld ist 1280 x 720 groß)
  figurHoehe: 112,

  // Nach so vielen Sekunden ohne Fortschritt erscheint ein Bild-Hinweis
  hinweisNachSekunden: 20,

  // Wenn Kugel und Dominos hängen bleiben: erst anschubsen, dann selbst lösen
  physikAnschubsenNachSekunden: 7,
  physikLoesenNachSekunden: 13,

  // Wartezeit nach dem Aufwachen, bis es mit Leertaste/Enter weitergeht
  weiterNachSekunden: 2.5,

  // Spiegel drehen sich in diesen Schritten (Grad)
  spiegelSchritt: 22.5,

  // Laserfarben – jede Farbe hat zusätzlich ein Symbol
  // (Symbole: "herz", "stern", "blatt", "tropfen", "kreis")
  farben: {
    rot:   { hex: "#ff3344", symbol: "herz" },
    gelb:  { hex: "#ffd21f", symbol: "stern" },
    gruen: { hex: "#33ff77", symbol: "blatt" },
    blau:  { hex: "#3aa8ff", symbol: "tropfen" },
    weiss: { hex: "#ffffff", symbol: "kreis" }
  },
  // Reihenfolge am Farbrad (Pfeil hoch = nächste Farbe)
  farbReihenfolge: ["rot", "gelb", "gruen", "blau"]
};
