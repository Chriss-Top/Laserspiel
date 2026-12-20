/* Laser-Werkstatt – Strahlverfolgung mit echter Spiegelreflexion. */
window.LW = window.LW || {};

LW.Laser = (function () {
  var EPS = 1e-6;

  // Strahl p + t*d gegen Strecke a-b. Gibt t zurück (oder Infinity).
  function strahlStrecke(px, py, dx, dy, ax, ay, bx, by) {
    var ex = bx - ax, ey = by - ay;
    var den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) return Infinity;
    var wx = ax - px, wy = ay - py;
    var t = (wx * ey - wy * ex) / den;
    var u = (wx * dy - wy * dx) / den;
    if (t > EPS && u >= -1e-9 && u <= 1 + 1e-9) return t;
    return Infinity;
  }

  // Strahl gegen Kreis (nur Eintritt von außen).
  function strahlKreis(px, py, dx, dy, cx, cy, r) {
    var fx = px - cx, fy = py - cy;
    var b = fx * dx + fy * dy;
    var c = fx * fx + fy * fy - r * r;
    if (c < 0) return Infinity; // Start im Kreis
    var disc = b * b - c;
    if (disc < 0) return Infinity;
    var t = -b - Math.sqrt(disc);
    return t > EPS ? t : Infinity;
  }

  function strahlPolygon(px, py, dx, dy, pts) {
    var best = Infinity;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      var t = strahlStrecke(px, py, dx, dy, a[0], a[1], b[0], b[1]);
      if (t < best) best = t;
    }
    return best;
  }

  /*
   * Verfolgt den Strahl (mit Verzweigungen an Kristall-Spiegeln).
   * start {x,y}, winkel (Grad), farbe (Name), teile (Liste von Kollisionsobjekten),
   * grenze {b,h}
   * staerke: wie dick der Strahl ist (0 = normal, 1–3 = dicker durch Papas Steine)
 * Ergebnis: { segmente:[{x1,y1,x2,y2,farbe,staerke}], treffer:[{art,id,x,y,farbe,staerke}], reflexe:[{x,y,farbe,staerke}] }
   *
   * Besondere Teile:
   *   spiegel mit halb:true  – Kristall: ein Teil geht gerade durch, ein Teil wird gespiegelt
   *   portal { cx, cy, r, ziel:{x,y} } – Strahl kommt am Ziel-Portal in gleicher Richtung heraus
   *   tor    – Farbglas, gleiche Farbe geht durch
   *   stein  { cx, cy, r, staerke } – Steinhalter mit Stein: Strahl geht gerade durch und wird so dick wie der Stein
   *   fels   { cx, cy, r } – Felsbrocken: hält den Strahl auf (zerspringt im Spiel bei dickem Strahl)
   */
  function verfolgen(start, winkel, farbe, teile, grenze, staerke) {
    var a = winkel * Math.PI / 180;
    var segmente = [], reflexe = [], treffer = [];
    var stapel = [{ px: start.x, py: start.y, dx: Math.cos(a), dy: Math.sin(a), farbe: farbe, staerke: staerke || 0, ausnahme: null }];
    var schritte = 0;

    while (stapel.length && schritte < 90) {
      var r = stapel.pop();
      var px = r.px, py = r.py, dx = r.dx, dy = r.dy, ausnahme = r.ausnahme;
      farbe = r.farbe;
      staerke = r.staerke;
      while (schritte++ < 90) {
        var bestT = Infinity, bestTeil = null;

        // Rand des Spielfelds
        var tr = Infinity;
        if (dx > EPS) tr = Math.min(tr, (grenze.b - px) / dx);
        if (dx < -EPS) tr = Math.min(tr, (0 - px) / dx);
        if (dy > EPS) tr = Math.min(tr, (grenze.h - py) / dy);
        if (dy < -EPS) tr = Math.min(tr, (0 - py) / dy);
        bestT = tr;

        for (var i = 0; i < teile.length; i++) {
          var k = teile[i];
          if (k === ausnahme) continue;
          if (k.art === "tor" && k.farbe === farbe) continue; // Farbglas: gleiche Farbe geht durch
          var t = Infinity;
          if (k.art === "spiegel" || k.art === "seil" || k.art === "tor") t = strahlStrecke(px, py, dx, dy, k.ax, k.ay, k.bx, k.by);
          else if (k.art === "farbrad" || k.art === "sensor" || k.art === "kreis" || k.art === "portal" || k.art === "stein" || k.art === "fels") t = strahlKreis(px, py, dx, dy, k.cx, k.cy, k.r);
          else if (k.art === "block") t = strahlPolygon(px, py, dx, dy, k.punkte);
          if (t < bestT) { bestT = t; bestTeil = k; }
        }

        var hx = px + dx * bestT, hy = py + dy * bestT;
        segmente.push({ x1: px, y1: py, x2: hx, y2: hy, farbe: farbe, staerke: staerke });

        if (!bestTeil) { treffer.push({ art: "rand", x: hx, y: hy, farbe: farbe, staerke: staerke }); break; }

        if (bestTeil.art === "spiegel") {
          if (bestTeil.halb) stapel.push({ px: hx, py: hy, dx: dx, dy: dy, farbe: farbe, staerke: staerke, ausnahme: bestTeil });
          var mx = bestTeil.bx - bestTeil.ax, my = bestTeil.by - bestTeil.ay;
          var ml = Math.hypot(mx, my);
          var nx = -my / ml, ny = mx / ml;
          var dn = dx * nx + dy * ny;
          dx = dx - 2 * dn * nx;
          dy = dy - 2 * dn * ny;
          var dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
          px = hx; py = hy;
          ausnahme = bestTeil;
          reflexe.push({ x: hx, y: hy, id: bestTeil.id, farbe: farbe, staerke: staerke });
          continue;
        }
        if (bestTeil.art === "farbrad") {
          farbe = bestTeil.farbe;
          px = hx; py = hy;
          ausnahme = bestTeil;
          continue;
        }
        if (bestTeil.art === "stein") {
          staerke = Math.max(staerke, bestTeil.staerke);
          px = hx; py = hy;
          ausnahme = bestTeil;
          reflexe.push({ x: bestTeil.cx, y: bestTeil.cy, id: bestTeil.id, farbe: farbe, staerke: staerke, stein: true });
          continue;
        }
        if (bestTeil.art === "portal") {
          // Start in der Mitte des Partner-Portals: der Kreistest überspringt es automatisch
          px = bestTeil.ziel.x; py = bestTeil.ziel.y;
          ausnahme = null;
          reflexe.push({ x: hx, y: hy, id: bestTeil.id, farbe: farbe, staerke: staerke, portal: true });
          continue;
        }
        treffer.push({ art: bestTeil.art, id: bestTeil.id, x: hx, y: hy, farbe: farbe, staerke: staerke });
        break;
      }
    }
    return { segmente: segmente, treffer: treffer, reflexe: reflexe, farbe: farbe };
  }

  function rechteck(x, y, b, h) {
    return [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
  }

  return { verfolgen: verfolgen, rechteck: rechteck };
})();
