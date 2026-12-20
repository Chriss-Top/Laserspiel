/*
 * Browser-Test: Alle 3 Welten mit je 10 Leveln nur mit den Pfeiltasten lösen.
 * Weltauswahl mit Pfeil links/rechts, Start und "nächstes Level" per Leertaste/Enter.
 *
 * Aufruf:  node tests/pfeiltasten-test.js [screenshot-ordner]
 * Benötigt Playwright (require('playwright')) mit Chromium.
 *
 * Der Test liest nur den Spielzustand (welches Objekt gewählt ist, Lösungsschritte),
 * die Eingaben erfolgen ausschließlich über echte Tastendrücke.
 */
const { chromium } = require('playwright');
const path = require('path');

const datei = 'file://' + path.resolve(__dirname, '..', 'index.html');
const shots = process.argv[2] || null;
let fehler = 0;

function ok(bed, text) {
  console.log((bed ? '  OK   ' : '  FEHLER ') + text);
  if (!bed) fehler++;
}

async function warte(p, fn, ms, arg) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) {
    if (await p.evaluate(fn, arg)) return true;
    await p.waitForTimeout(100);
  }
  return false;
}

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const jsFehler = [];
  p.on('pageerror', e => jsFehler.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) jsFehler.push(m.text()); });

  await p.goto(datei);
  await p.waitForTimeout(500);
  // Prüfen, ob das Spiel Pfeiltasten/Leertaste abfängt (kein Scrollen)
  await p.evaluate(() => {
    window.__tasten = [];
    window.addEventListener('keydown', e => window.__tasten.push([e.key, e.defaultPrevented]));
  });

  const benutzt = new Set();
  async function druecke(k) { benutzt.add(k); await p.keyboard.press(k); }

  ok(await p.evaluate(() => LW.spiel.modus === 'welten'), 'Weltauswahl beim Start');
  const welten = await p.evaluate(() => LW.WELTEN.map(w => ({ id: w.id, n: w.levels.length })));
  ok(welten.length === 3 && welten.every(w => w.n === 10), `${welten.length} Welten: ` + welten.map(w => `${w.id} (${w.n})`).join(', '));
  await druecke('ArrowRight');
  ok(await p.evaluate(() => LW.spiel.weltWahl === 1), 'Pfeil rechts wählt die nächste Welt');
  await druecke('ArrowLeft');
  ok(await p.evaluate(() => LW.spiel.weltWahl === 0), 'Pfeil links wählt zurück');
  if (shots) await p.screenshot({ path: path.join(shots, 'welten.png') });

  // nur eine Welt testen: WELT=2 node tests/pfeiltasten-test.js
  const nurWelt = process.env.WELT ? parseInt(process.env.WELT, 10) - 1 : null;
  if (nurWelt != null) {
    for (let i = 0; i < nurWelt; i++) await druecke('ArrowRight');
  }

  for (let w = nurWelt != null ? nurWelt : 0; w < (nurWelt != null ? nurWelt + 1 : welten.length); w++) {
    await p.waitForTimeout(400);
    ok(await p.evaluate(w => LW.spiel.modus === 'welten' && LW.spiel.weltWahl === w, w), `Welt ${w + 1} (${welten[w].id}) ist ausgewählt`);
    if (shots) await p.screenshot({ path: path.join(shots, `welt-${w + 1}-auswahl.png`) });
    await druecke('Space');
    ok(await p.evaluate(w => LW.spiel.modus === 'spiel' && LW.spiel.weltIndex === w && LW.spiel.levelIndex === 0, w), `Leertaste startet Welt ${w + 1}, Level 1`);

    const anzahl = welten[w].n;
    for (let level = 0; level < anzahl; level++) {
      if (shots) { await p.waitForTimeout(300); await p.screenshot({ path: path.join(shots, `w${w + 1}-l${level + 1}-start.png`) }); }
      const start = Date.now();
      let pfeile = 0;
      const wer = [];
      while (Date.now() - start < 60000) {
        const z = await p.evaluate(() => {
          const S = LW.spiel;
          if (S.modus !== 'spiel') return { modus: S.modus };
          const s = LW.hilfe.offenerSchritt();
          if (!s || s.seil || s.sensor || s.fels) return { modus: S.modus, warten: true };
          const idx = S.objekte.findIndex(o => o.id === s.id);
          const pos = S.reihenfolge.indexOf(idx);
          if (pos !== S.auswahl) return { modus: S.modus, taste: 'ArrowRight' };
          const o = S.objekte[idx];
          const fig = S.figuren.find(f => [].concat(f.cfg.kraft).includes(o.typ)) || S.figuren[0];
          return { modus: S.modus, taste: LW.hilfe.tasteFuerSchritt(s, o) > 0 ? 'ArrowUp' : 'ArrowDown', wer: fig.cfg.name };
        });
        if (z.modus !== 'spiel') break;
        if (z.taste) { await druecke(z.taste); pfeile++; }
        if (z.wer && wer[wer.length - 1] !== z.wer) wer.push(z.wer);
        await p.waitForTimeout(z.warten ? 200 : 250);
      }
      const info = await p.evaluate(() => ({
        modus: LW.spiel.modus, wach: LW.spiel.maschine.wach, typ: LW.spiel.maschine.typ,
        knopfT: LW.spiel.knopfBeiPhysikT, physik: !!LW.spiel.physik
      }));
      console.log(`Welt ${w + 1} Level ${level + 1}: ${wer.join(' → ')}`);
      ok(info.wach && info.modus === 'gewonnen', `Maschine "${info.typ}" ist aufgewacht (${pfeile} Pfeiltasten, ${((Date.now() - start) / 1000).toFixed(1)} s)`);
      if (info.physik) {
        ok(info.knopfT != null && info.knopfT < 7, `Kettenreaktion drückt den Knopf von selbst (nach ${info.knopfT != null ? info.knopfT.toFixed(1) : '?'} s, ohne Hilfe)`);
      }
      await p.waitForTimeout(1500);
      if (shots) await p.screenshot({ path: path.join(shots, `w${w + 1}-l${level + 1}-gewonnen.png`) });
      ok(await warte(p, () => LW.spiel.zeigeWeiter, 5000), 'Weiter-Knopf erscheint');
      await druecke(level % 2 ? 'Enter' : 'Space');
      if (level < anzahl - 1) {
        ok(await p.evaluate(l => LW.spiel.modus === 'spiel' && LW.spiel.levelIndex === l, level + 1), `Level ${level + 2} geladen`);
      }
    }
    ok(await p.evaluate(() => LW.spiel.modus === 'finale'), `Finale nach dem letzten Level von Welt ${w + 1}`);
    await p.waitForTimeout(3500);
    if (shots) await p.screenshot({ path: path.join(shots, `finale-${w + 1}.png`) });
    await druecke('Space');
    ok(await p.evaluate(w => LW.spiel.modus === 'welten' && LW.spiel.weltWahl === (w + 1) % 3, w), 'Zurück zur Weltauswahl, nächste Welt ist gewählt');
  }

  const tasten = await p.evaluate(() => window.__tasten);
  ok(tasten.every(t => t[1]), 'Alle Pfeiltasten/Leertaste/Enter wurden abgefangen (preventDefault)');
  ok(await p.evaluate(() => window.scrollY === 0 && document.documentElement.scrollTop === 0), 'Seite hat nicht gescrollt');
  ok([...benutzt].every(k => /^Arrow|Space|Enter/.test(k)), 'Benutzte Tasten: ' + [...benutzt].join(', '));

  // Hinweis nach ~20 Sekunden ohne Fortschritt
  console.log('Hinweis-Test (wartet ~21 s)');
  await p.evaluate(() => LW.starteLevel(1, 0));
  await p.waitForTimeout(19000);
  ok(await p.evaluate(() => !LW.spiel.hinweis.aktiv), 'Vor 20 s kein Hinweis');
  ok(await warte(p, () => LW.spiel.hinweis.aktiv, 3000), 'Hinweis erscheint nach ~20 s');
  if (shots) await p.screenshot({ path: path.join(shots, 'hinweis.png') });
  await druecke('ArrowUp'); // Kiste hoch = Fortschritt
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => !LW.spiel.hinweis.aktiv), 'Hinweis verschwindet nach Fortschritt');

  // Physik bleibt hängen -> Level löst sich selbst
  console.log('Selbstlöse-Test (Schwerkraft aus, wartet ~15 s)');
  await p.evaluate(() => LW.starteLevel(3, 0));
  await p.evaluate(() => { LW.spiel.physik.engine.gravity.y = 0; });
  for (let i = 0; i < 3; i++) { await druecke('ArrowRight'); }
  // Spiegel auf 157.5, Farbe auf blau (Bot-Logik wie oben)
  for (let i = 0; i < 30; i++) {
    const t = await p.evaluate(() => {
      const S = LW.spiel, s = LW.hilfe.offenerSchritt();
      if (!s || s.seil || s.sensor || s.fels) return null;
      const idx = S.objekte.findIndex(o => o.id === s.id);
      if (S.reihenfolge.indexOf(idx) !== S.auswahl) return 'ArrowLeft';
      return LW.hilfe.tasteFuerSchritt(s, S.objekte[idx]) > 0 ? 'ArrowUp' : 'ArrowDown';
    });
    if (!t) break;
    await druecke(t);
    await p.waitForTimeout(250);
  }
  ok(await warte(p, () => LW.spiel.physikT >= 0, 4000), 'Seil durchgebrannt, Kugel schwebt (Physik hängt)');
  ok(await warte(p, () => LW.spiel.maschine.wach, 18000), 'Level hat sich selbst gelöst');

  ok(jsFehler.length === 0, 'Keine JavaScript-Fehler' + (jsFehler.length ? ': ' + jsFehler.join(' | ') : ''));
  await browser.close();
  console.log(fehler ? `\n${fehler} Fehler` : '\nAlles bestanden');
  process.exit(fehler ? 1 : 0);
})();
