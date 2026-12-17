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
   * Verfolgt den Strahl.
   * start {x,y}, winkel (Grad), farbe (Name), teile (Liste von Kollisionsobjekten),
   * grenze {b,h}
   * Ergebnis: { segmente:[{x1,y1,x2,y2,farbe}], treffer:{art,id,...}, reflexe:[{x,y}] }
   */
  function verfolgen(start, winkel, farbe, teile, grenze) {
    var px = start.x, py = start.y;
    var a = winkel * Math.PI / 180;
    var dx = Math.cos(a), dy = Math.sin(a);
    var segmente = [], reflexe = [];
    var ausnahme = null;
    var treffer = { art: "rand" };

    for (var n = 0; n < 40; n++) {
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
        else if (k.art === "farbrad" || k.art === "sensor" || k.art === "kreis") t = strahlKreis(px, py, dx, dy, k.cx, k.cy, k.r);
        else if (k.art === "block") t = strahlPolygon(px, py, dx, dy, k.punkte);
        if (t < bestT) { bestT = t; bestTeil = k; }
      }

      var hx = px + dx * bestT, hy = py + dy * bestT;
      segmente.push({ x1: px, y1: py, x2: hx, y2: hy, farbe: farbe });

      if (!bestTeil) { treffer = { art: "rand", x: hx, y: hy }; break; }

      if (bestTeil.art === "spiegel") {
        var mx = bestTeil.bx - bestTeil.ax, my = bestTeil.by - bestTeil.ay;
        var ml = Math.hypot(mx, my);
        var nx = -my / ml, ny = mx / ml;
        var dn = dx * nx + dy * ny;
        dx = dx - 2 * dn * nx;
        dy = dy - 2 * dn * ny;
        var dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        px = hx; py = hy;
        ausnahme = bestTeil;
        reflexe.push({ x: hx, y: hy, id: bestTeil.id });
        continue;
      }
      if (bestTeil.art === "farbrad") {
        farbe = bestTeil.farbe;
        px = hx; py = hy;
        ausnahme = bestTeil;
        continue;
      }
      treffer = { art: bestTeil.art, id: bestTeil.id, x: hx, y: hy, farbe: farbe };
      break;
    }
    return { segmente: segmente, treffer: treffer, reflexe: reflexe, farbe: farbe };
  }

  function rechteck(x, y, b, h) {
    return [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
  }

  return { verfolgen: verfolgen, rechteck: rechteck };
})();
