# Laser-Werkstatt

Ein Browserspiel für Kinder ab etwa 5 Jahren – ganz ohne Text (nur die Namen der vier Figuren stehen darunter).
Ein Laserstrahl muss den Sensor einer schlafenden Maschine treffen. Dann wacht sie auf, rattert los, es gibt Konfetti und das Team jubelt.

**Starten:** `index.html` doppelklicken. Kein Server, keine Installation, kein Build-Schritt.

**Online spielen:** https://chriss-top.github.io/laserspiel/ (über GitHub Pages, siehe unten).

## Steuerung

| Taste | Wirkung |
|---|---|
| ← / → | Welt auswählen · im Level: Objekt auswählen (leuchtender Ring) |
| ↑ / ↓ | Spiegel drehen, Kiste heben/senken, Laserfarbe wechseln, größeren/kleineren Stein werfen |
| Leertaste / Enter | Welt starten und nächstes Level |
| Esc | zurück zur Weltauswahl (auch per Haus-Knopf oben links) |
| M | Ton an/aus (auch per Lautsprecher-Knopf oben rechts) |
| F | Vollbild an/aus (auch per Knopf oben links in der Weltauswahl) |

Maus und Touch: Antippen wählt ein Objekt aus und bedient es gleichzeitig. In der Weltauswahl startet Antippen einer Karte die Welt, auf dem Jubelbildschirm reicht Tippen irgendwo.

## Das Team

- **Alex** dreht Spiegel
- **Moritz** ist superstark und hebt oder schiebt Kisten
- **Leonard** färbt den Laserstrahl
- **Papa** schleudert Steine in den Steinhalter im Laser: je größer der Stein, desto dicker der Strahl

Die passende Figur läuft zum ausgewählten Objekt, die anderen feuern an.
Namen, Farben und Superkräfte stehen in [`js/config.js`](js/config.js) (`kraft: "spiegel" | "kiste" | "farbrad" | "stein"`).
Eigene Zeichnungen: PNG nach `assets/figuren/alex.png`, `moritz.png`, `leonard.png`, `papa.png` legen – siehe [`assets/figuren/LIESMICH.txt`](assets/figuren/LIESMICH.txt).

## Welten und Level

Drei Welten mit je zehn Leveln, die immer kniffliger werden. Papa hilft in jeder Welt ab Level 5 mit (Level 5, 8 und 10). Beim Start erscheint die Weltauswahl:
jede Welt ist eine Karte mit ihrer Maschine, darunter ein Stern pro geschafftem Level (wird im Browser gespeichert).
Nach dem letzten Level einer Welt geht es mit der nächsten weiter.

### 1 · Werkstatt
Dunkle Werkstatt mit Holzboden.

| # | Wer | Aufgabe | Maschine |
|---|---|---|---|
| 1 | Alex | einen Spiegel einstellen | Konfettikanone |
| 2 | Moritz, Alex | Kiste aus dem Strahl heben, zwei Spiegel | Kran |
| 3 | Leonard, Alex | Strahl grün färben (grünes Farbtor, grüner Sensor), Spiegel schräg | Roboter |
| 4 | Leonard, Alex | blau färben, Seil durchbrennen, Kugel → Rampe → Dominos → Knopf | Bagger |
| 5 | **alle vier** | Papa kommt dazu: dicker Strahl sprengt den Felsen; Kiste heben, zwei schräge Spiegel, blaues Farbtor | Lok |
| 6 | alle drei | Moritz hebt die Kiste, die die Kugel festhält → Dominos → Knopf; Strahl gelb und um eine Wand herum | Konfettikanone |
| 7 | Leonard, Alex | erst rot: Seil durchbrennen; dann umbauen und grün zum Kran-Sensor | Kran |
| 8 | alle vier | zwei Farbräder, rotes und blaues Tor, Kiste aus dem Weg; die Lok will den dicksten Strahl | Lok |
| 9 | alle drei | Kugel freilassen, roter und blauer Wandsensor nacheinander | Bagger |
| 10 | alle vier | alles zusammen: Kiste, drei Spiegel, blaues Seil, Kettenreaktion, dann rot und dick durchs Tor und den Felsen | Rakete |

### 2 · Weltraum
Sternenhimmel, Ringplanet, Mondboden mit Kratern, Sternschnuppen. Die Figuren tragen Raumhelme, die Schwerkraft ist geringer.
Neu: **Portale** – der Strahl taucht in ein wirbelndes Portal ein und kommt am Partner-Portal in derselben Richtung wieder heraus.

| # | Wer | Aufgabe | Maschine |
|---|---|---|---|
| 1 | Alex | Spiegel ins Portal | Satellit |
| 2 | Moritz, Alex | Metallkiste heben, Strahl durchs Portal | Mondauto |
| 3 | Leonard, Alex | gelbes Tor, gelber Sensor | Satellit |
| 4 | Leonard, Alex | Seil durchs Portal durchbrennen, Mond-Dominos | Mondauto |
| 5 | alle vier | Portal springt über die Wand, dicker Strahl sprengt den Mondfelsen | Satellit |
| 6 | alle drei | Moritz lässt die Kugel los, blaues Tor von oben (liegt waagerecht) | Mondauto |
| 7 | alle drei | zwei Portalpaare: erst gelb ans Seil, dann grün zum Satelliten | Satellit |
| 8 | alle vier | zwei Farbräder, zwei Tore, Portal über die Wand; das Ufo will den dicksten Strahl | Ufo |
| 9 | alle drei | Kugel los, roter Wandsensor, dann blau zum Mondauto | Mondauto |
| 10 | alle vier | Finale mit allem, auch einem Felsen – das Ufo fliegt davon | Ufo |

### 3 · Unterwasser
Blaues Meer mit Lichtstrahlen, Sandboden mit Muscheln, Fische und aufsteigende Blasen. Die Figuren tragen Taucherhelme, Kugeln und Dominos bewegen sich im Wasser langsamer.
Neu: **Kristalle** – Alex dreht sie wie Spiegel, aber ein Teil des Strahls geht gerade hindurch. So leuchten zwei Ziele auf einmal.

| # | Wer | Aufgabe | Maschine |
|---|---|---|---|
| 1 | Alex | ein Spiegel zur Krabbe | Krabbe |
| 2 | Moritz, Alex | Steinblock und zwei Spiegel | U-Boot |
| 3 | Leonard, Alex | der Kristall teilt den Strahl | Schatztruhe |
| 4 | Leonard, Alex | alles spiegelverkehrt (Laser kommt von rechts), Seil und Dominos | Krabbe |
| 5 | alle vier | erst gelb an die Wand, dann blau und dick durch den Felsen zum U-Boot | U-Boot |
| 6 | alle drei | Moritz lässt die Kugel los, Kristall für zwei grüne Sensoren | Krabbe |
| 7 | alle drei | erst gelb ans Seil, dann grün durch den Kristall zur Truhe | Schatztruhe |
| 8 | alle vier | zwei Farbräder, zwei Tore, Kristall und Steinblock; das U-Boot will den dicksten Strahl | U-Boot |
| 9 | alle drei | Kugel los, roter Sensor oben, blaue Krabbe | Krabbe |
| 10 | alle vier | Finale mit allem, auch einem Felsen – die Schatztruhe springt auf | Schatztruhe |

Spielelemente:
- **Farben mit Symbolen:** rot = Herz, gelb = Stern, grün = Blatt, blau = Tropfen. Die Symbole wandern auch im Laserstrahl mit.
- **Seil:** brennt nur beim gleichfarbigen Strahl durch.
- **Farbtor:** farbiges Glas, lässt nur Licht in seiner Farbe durch.
- **Farbsensor:** wacht nur bei der richtigen Farbe auf.
- **Wandsensoren:** leuchten nach dem Treffen dauerhaft; die Maschine wacht erst auf, wenn alle leuchten (und der Knopf gedrückt ist, falls es einen gibt).
- **Kiste, die eine Kugel hält:** hebt Moritz sie an, rollt die Kugel los. (Im Weltraum eine Metallkiste, unter Wasser ein Steinblock.)
- **Portal** (Weltraum) und **Kristall** (Unterwasser), siehe oben.
- **Steinhalter** (Papa): ein Ring im Strahl. Papa wirft einen kleinen, mittleren oder großen Stein hinein, der Laser dahinter wird entsprechend dicker. Pfeil runter wirft einen kleineren Stein, ganz unten ist der Halter leer.
- **Steinsymbol** an Sensoren, Seilen und Felsen: Hier muss der Strahl mindestens so dick sein (Stein in der passenden Größe, dazu ein bis drei Punkte). Ist er zu dünn, prallen Funken ab.
- **Felsbrocken:** hält den Strahl auf. Ein dicker Strahl macht ihn glühend heiß, bis er zerspringt.

Die Level sind reine Daten: eine Datei pro Welt in [`js/welten/`](js/welten/), das Format steht in [`js/welten.js`](js/welten.js).
Eine neue Welt ist eine weitere Datei mit `LW.WELTEN.push({...})` plus eine `<script>`-Zeile in `index.html` – so kann später ein Level-Editor dazukommen.

## Man kann nicht verlieren

- Nach etwa 20 Sekunden ohne Fortschritt zeigt eine Hand, welches Objekt dran ist, dazu die passende Pfeiltaste und ein Geisterbild der Zielstellung.
- Bleiben Kugel oder Dominos hängen, werden sie nach 7 Sekunden angeschubst, nach 13 Sekunden löst sich das Level selbst.

## Technik

- Vanilla JavaScript, klassische `<script>`-Dateien (keine ES-Module), läuft über `file://`.
- Physik: [Matter.js](https://brm.io/matter-js/) 0.20.0, lokal in `js/lib/` (MIT-Lizenz).
- Laser: eigene Strahlverfolgung mit echter Reflexion, Portalen und Strahlteilung an Kristallen (`js/laser.js`), wird jedes Bild neu berechnet – auch während sich ein Spiegel weich dreht.
- Sounds: werden live per Web Audio erzeugt (`js/audio.js`).

| Datei | Inhalt |
|---|---|
| `js/config.js` | Team, Superkräfte, Bilder, Farben, Zeiten |
| `js/welten.js` | Format der Welten und Level |
| `js/welten/*.js` | Level-Daten: Werkstatt, Weltraum, Unterwasser |
| `js/game.js` | Spielablauf, Steuerung, Hinweise |
| `js/laser.js` | Strahlverfolgung |
| `js/physics.js` | Matter.js-Anbindung (Kugel, Rampe, Dominos, Knopf, Kisten) |
| `js/draw.js` | Grafik: drei Hintergründe, Figuren, Maschinen mit Gesichtern (Werkstatt: Konfettikanone, Kran, Roboter, Bagger, Lok, Rakete · Weltraum: Satellit, Mondauto, Ufo · Unterwasser: U-Boot, Krabbe, Schatztruhe) |
| `js/audio.js` | Geräusche |
| `manifest.webmanifest` | Web-App: Name, Symbol, Vollbild, Querformat |

## Test

```bash
node tests/pfeiltasten-test.js
```

Braucht Node und Playwright mit Chromium. Der Test wählt die Welten mit den Pfeiltasten und spielt alle 30 Level ausschließlich mit Pfeiltasten durch (Start/Weiter mit Leertaste/Enter), prüft, dass die Seite nicht scrollt, dass der Hinweis nach 20 Sekunden erscheint und dass sich ein Level selbst löst, wenn die Physik hängen bleibt. Er zeigt auch, welche Figur in welcher Reihenfolge dran war. Nur eine Welt testen: `WELT=2 node tests/pfeiltasten-test.js`.

## Vollbild und Tablets

- Auf Touch-Geräten schaltet das erste Antippen das Spiel ins Vollbild (ohne Browserleiste) und hält das Querformat fest. Wurde das Vollbild verlassen, schaltet das nächste Antippen es wieder ein.
- In der Weltauswahl gibt es oben links einen Vollbild-Knopf (auch für Maus und Tastatur, Taste F).
- Erlaubt ein Browser kein Vollbild (z. B. ein eingeschränkter Kinder-Browser), läuft das Spiel einfach mit Browserleiste weiter.
- Online kann man das Spiel über das Browser-Menü „Zum Startbildschirm hinzufügen“ wie eine App ablegen. Es startet dann im Vollbild mit eigenem Symbol (`manifest.webmanifest`, Symbole in `assets/icons/`). Bei Fire-Tablets geht das im Erwachsenenprofil mit Silk oder Chrome; im Amazon-Kids-Profil gibt es diese Funktion meist nicht.

## Online über GitHub Pages

Einmalig einschalten: im Repository auf **Settings → Pages**, bei *Build and deployment* als Quelle **Deploy from a branch** wählen, dann den Branch mit dem Spiel und den Ordner **/ (root)** auswählen und speichern.
Nach ein bis zwei Minuten läuft das Spiel unter https://chriss-top.github.io/laserspiel/.
Die leere Datei `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.
