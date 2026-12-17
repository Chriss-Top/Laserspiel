# Laser-Werkstatt

Ein Browserspiel für Kinder ab etwa 5 Jahren – ganz ohne Text (nur die Namen des Teams stehen unter den Figuren).
Ein Laserstrahl muss den Sensor einer schlafenden Maschine treffen. Dann wacht sie auf, rattert los, es gibt Konfetti und das Team jubelt.

**Starten:** `index.html` doppelklicken. Kein Server, keine Installation, kein Build-Schritt.

**Online spielen:** https://chriss-top.github.io/laserspiel/ (über GitHub Pages, siehe unten).

## Steuerung

| Taste | Wirkung |
|---|---|
| ← / → | Objekt auswählen (leuchtender Ring) |
| ↑ / ↓ | Spiegel drehen, Kiste heben/senken, Laserfarbe wechseln |
| Leertaste / Enter | Starten und nächstes Level |
| M | Ton an/aus (auch per Lautsprecher-Knopf oben rechts) |

Maus und Touch: Antippen wählt ein Objekt aus und bedient es gleichzeitig. Auf Start- und Jubelbildschirm reicht Tippen irgendwo.

## Das Team

- **Alex** dreht Spiegel
- **Moritz** ist superstark und hebt oder schiebt Kisten
- **Leonard** färbt den Laserstrahl

Die passende Figur läuft zum ausgewählten Objekt, die anderen feuern an.
Namen, Farben und Superkräfte stehen in [`js/config.js`](js/config.js) (`kraft: "spiegel" | "kiste" | "farbrad"`).
Eigene Zeichnungen: PNG nach `assets/figuren/alex.png`, `moritz.png`, `leonard.png` legen – siehe [`assets/figuren/LIESMICH.txt`](assets/figuren/LIESMICH.txt).

## Level

1. **Alex:** einen Spiegel einstellen – weckt die Konfettikanone
2. **Moritz + Alex:** Kiste aus dem Strahl heben, zwei Spiegel einstellen – weckt den Kran
3. **Leonard + Alex:** Strahl blau färben, Seil durchbrennen, Kugel rollt die Rampe hinunter, Dominosteine kippen auf den großen Knopf – weckt den Bagger

Seile haben eine Farbe **und** ein Symbol (rot = Herz, gelb = Stern, grün = Blatt, blau = Tropfen). Die Symbole wandern auch im Laserstrahl mit.

Die Level sind reine Daten in [`js/levels.js`](js/levels.js) (Format am Dateianfang beschrieben), damit später ein Level-Editor dazukommen kann.

## Man kann nicht verlieren

- Nach etwa 20 Sekunden ohne Fortschritt zeigt eine Hand, welches Objekt dran ist, dazu die passende Pfeiltaste und ein Geisterbild der Zielstellung.
- Bleiben Kugel oder Dominos hängen, werden sie nach 7 Sekunden angeschubst, nach 13 Sekunden löst sich das Level selbst.

## Technik

- Vanilla JavaScript, klassische `<script>`-Dateien (keine ES-Module), läuft über `file://`.
- Physik: [Matter.js](https://brm.io/matter-js/) 0.20.0, lokal in `js/lib/` (MIT-Lizenz).
- Laser: eigene Strahlverfolgung mit echter Reflexion (`js/laser.js`), wird jedes Bild neu berechnet – auch während sich ein Spiegel weich dreht.
- Sounds: werden live per Web Audio erzeugt (`js/audio.js`).

| Datei | Inhalt |
|---|---|
| `js/config.js` | Team, Superkräfte, Bilder, Farben, Zeiten |
| `js/levels.js` | Level-Daten |
| `js/game.js` | Spielablauf, Steuerung, Hinweise |
| `js/laser.js` | Strahlverfolgung |
| `js/physics.js` | Matter.js-Anbindung (Kugel, Rampe, Dominos, Knopf) |
| `js/draw.js` | Grafik (Werkstatt, Figuren, Maschinen mit Gesichtern) |
| `js/audio.js` | Geräusche |

## Test

```bash
node tests/pfeiltasten-test.js
```

Braucht Node und Playwright mit Chromium. Der Test spielt alle drei Level ausschließlich mit Pfeiltasten durch (Start/Weiter mit Leertaste/Enter), prüft, dass die Seite nicht scrollt, dass der Hinweis nach 20 Sekunden erscheint und dass sich Level 3 selbst löst, wenn die Physik hängen bleibt.

## Online über GitHub Pages

Einmalig einschalten: im Repository auf **Settings → Pages**, bei *Build and deployment* als Quelle **Deploy from a branch** wählen, dann den Branch mit dem Spiel und den Ordner **/ (root)** auswählen und speichern.
Nach ein bis zwei Minuten läuft das Spiel unter https://chriss-top.github.io/laserspiel/.
Die leere Datei `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.
