/*
 * Laser-Werkstatt – Welten und Level-Daten
 * ========================================
 * Jede Welt steht in einer eigenen Datei in js/welten/ und hängt sich an LW.WELTEN an:
 *
 *   LW.WELTEN.push({
 *     id: "weltraum",            // für den gespeicherten Fortschritt
 *     thema: "weltraum",         // Optik: "werkstatt" | "weltraum" | "unterwasser"
 *     farbe: "#b388ff",          // Akzentfarbe der Weltkarte
 *     vorschau: "ufo",           // Maschine auf der Weltkarte
 *     schwerkraft: 0.6,          // 1 = normal
 *     wasser: false,             // true = Kugeln und Dominos werden im Wasser gebremst
 *     levels: [ ... ]            // 10 Level im Format unten
 *   });
 *
 * Jedes Level ist ein einfaches, JSON-kompatibles Datenobjekt, damit später ein
 * Level-Editor dazukommen kann.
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
 *            spiegel mit halb:true = Kristall: teilt den Strahl (ein Teil geht durch)
 * tore       [{ x, y1, y2, farbe }] senkrecht oder [{ y, x1, x2, farbe }] waagerecht
 *            Farbglas: lässt nur gleichfarbiges Licht durch
 * portale    [{ a:{x,y}, b:{x,y} }]       Strahl springt von a nach b (und zurück), Richtung bleibt
 * sensoren   [{ id, x, y, farbe? }]       zusätzliche Wandsensoren (alle müssen leuchten)
 * waende     [{ x, y, breite, hoehe }]    feste Hindernisse (blocken Laser + Physik)
 * deko       [{ typ:"regal", x, y, breite }]   nur Aussehen
 * seile      [{ id, x, y1, y2, farbe, haelt }] brennt nur bei gleicher Laserfarbe
 * physik     { kugeln:[{id,x,y,r}], rampen:[{x1,y1,x2,y2,dicke}],
 *              dominos:[{x, breite?, hoehe?}], knopf:{x, breite?} }
 * maschine   { typ, x, sensor?, sensorFarbe? }
 *            typ: "konfettikanone" | "kran" | "roboter" | "bagger" | "lok" | "rakete"
 *                 "satellit" | "mondauto" | "ufo" | "uboot" | "krabbe" | "schatztruhe"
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
LW.WELTEN = [];
