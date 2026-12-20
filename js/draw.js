/* Laser-Werkstatt – alles, was gezeichnet wird. Keine Texte außer den Namen. */
window.LW = window.LW || {};

LW.Zeichnen = (function () {
  var W = 1280, H = 720, BODEN = 600;
  var TAU = Math.PI * 2;

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function kreis(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  function farbeHex(name) { var f = LW.CONFIG.farben[name]; return f ? f.hex : "#ffffff"; }
  function symbolName(name) { var f = LW.CONFIG.farben[name]; return f ? f.symbol : "kreis"; }

  function aufhellen(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
  }

  // ------------------------------------------------------------ Symbole
  function symbol(c, art, x, y, s, fill, stroke) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    if (art === "herz") {
      c.moveTo(0, s * 0.85);
      c.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 0.7, -s * 1.1, 0, -s * 0.45);
      c.bezierCurveTo(s * 0.7, -s * 1.1, s * 1.3, -s * 0.1, 0, s * 0.85);
    } else if (art === "stern") {
      for (var i = 0; i < 10; i++) {
        var r = i % 2 ? s * 0.45 : s;
        var a = -Math.PI / 2 + i * Math.PI / 5;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
    } else if (art === "tropfen") {
      c.moveTo(0, -s);
      c.bezierCurveTo(s * 0.5, -s * 0.35, s * 0.8, 0, s * 0.8, s * 0.3);
      c.arc(0, s * 0.3, s * 0.8, 0, Math.PI);
      c.bezierCurveTo(-s * 0.8, 0, -s * 0.5, -s * 0.35, 0, -s);
    } else if (art === "blatt") {
      c.moveTo(-s * 0.9, s * 0.9);
      c.quadraticCurveTo(-s, -s, s * 0.9, -s * 0.9);
      c.quadraticCurveTo(s, s, -s * 0.9, s * 0.9);
    } else {
      c.arc(0, 0, s * 0.8, 0, TAU);
    }
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = Math.max(1.5, s * 0.18); c.strokeStyle = stroke; c.stroke(); }
    if (art === "blatt" && stroke) {
      c.beginPath(); c.moveTo(-s * 0.7, s * 0.7); c.lineTo(s * 0.6, -s * 0.6); c.stroke();
    }
    c.restore();
  }

  // ------------------------------------------------------------ Hintergrund
  // Zufallszahlen mit festem Startwert, damit der Hintergrund immer gleich aussieht
  function zufallsquelle(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  function vignette(c) {
    var vg = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 800);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.55)");
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);
  }

  function hintergrund(c, thema) {
    if (thema === "weltraum") return hintergrundWeltraum(c);
    if (thema === "unterwasser") return hintergrundWasser(c);
    hintergrundWerkstatt(c);
  }

  function hintergrundWeltraum(c) {
    var z = zufallsquelle(7);
    var g = c.createLinearGradient(0, 0, 0, BODEN);
    g.addColorStop(0, "#070818");
    g.addColorStop(1, "#1a1238");
    c.fillStyle = g;
    c.fillRect(0, 0, W, BODEN);
    // Nebel
    [[300, 200, 320, "rgba(150,80,220,0.16)"], [900, 330, 380, "rgba(40,160,200,0.12)"], [620, 90, 260, "rgba(230,90,170,0.09)"]].forEach(function (n) {
      var ng = c.createRadialGradient(n[0], n[1], 10, n[0], n[1], n[2]);
      ng.addColorStop(0, n[3]); ng.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = ng; c.fillRect(0, 0, W, BODEN);
    });
    // Sterne
    for (var i = 0; i < 260; i++) {
      var sx = z() * W, sy = z() * BODEN, sr = z() < 0.9 ? 0.6 + z() * 1.1 : 1.8 + z();
      c.fillStyle = "rgba(255,255,255," + (0.35 + z() * 0.6) + ")";
      kreis(c, sx, sy, sr); c.fill();
    }
    // großer Ringplanet
    var px = 1090, py = 175;
    c.save();
    c.strokeStyle = "rgba(255,210,140,0.35)"; c.lineWidth = 10;
    c.beginPath(); c.ellipse(px, py, 150, 34, -0.25, Math.PI, TAU); c.stroke();
    var pg = c.createRadialGradient(px - 30, py - 30, 10, px, py, 90);
    pg.addColorStop(0, "#ffcf8a"); pg.addColorStop(0.6, "#e0794f"); pg.addColorStop(1, "#5b2a3a");
    c.fillStyle = pg; kreis(c, px, py, 88); c.fill();
    c.save(); kreis(c, px, py, 88); c.clip();
    c.fillStyle = "rgba(120,40,40,0.25)";
    c.fillRect(px - 100, py - 30, 200, 14); c.fillRect(px - 100, py + 18, 200, 22);
    c.restore();
    c.beginPath(); c.ellipse(px, py, 150, 34, -0.25, 0, Math.PI); c.stroke();
    c.restore();
    // kleiner Mond
    c.fillStyle = "#9fb0d8"; kreis(c, 190, 120, 30); c.fill();
    c.fillStyle = "#7f8fb8"; kreis(c, 180, 112, 7); c.fill(); kreis(c, 200, 130, 5); c.fill();
    // ferne Hügel
    c.fillStyle = "#2a2a44";
    c.beginPath(); c.moveTo(0, BODEN);
    for (var hx = 0; hx <= W; hx += 40) c.lineTo(hx, BODEN - 30 - Math.sin(hx * 0.006) * 22 - Math.sin(hx * 0.017) * 10);
    c.lineTo(W, BODEN); c.closePath(); c.fill();
    // Mondboden
    var fg = c.createLinearGradient(0, BODEN, 0, H);
    fg.addColorStop(0, "#77799a");
    fg.addColorStop(1, "#33354c");
    c.fillStyle = fg;
    c.fillRect(0, BODEN, W, H - BODEN);
    c.fillStyle = "#9a9cbc"; c.fillRect(0, BODEN, W, 4);
    for (var k = 0; k < 26; k++) {
      var kx = z() * W, ky = BODEN + 18 + z() * 95, kr = 8 + z() * 26;
      c.fillStyle = "rgba(30,30,50,0.35)";
      c.beginPath(); c.ellipse(kx, ky, kr, kr * 0.3, 0, 0, TAU); c.fill();
      c.strokeStyle = "rgba(200,200,230,0.25)"; c.lineWidth = 2;
      c.beginPath(); c.ellipse(kx, ky + 1, kr, kr * 0.3, 0, 0.1, Math.PI - 0.1); c.stroke();
    }
    vignette(c);
  }

  function hintergrundWasser(c) {
    var z = zufallsquelle(11);
    var g = c.createLinearGradient(0, 0, 0, BODEN);
    g.addColorStop(0, "#0f5b85");
    g.addColorStop(0.5, "#0a3a5e");
    g.addColorStop(1, "#06223a");
    c.fillStyle = g;
    c.fillRect(0, 0, W, BODEN);
    // Lichtstrahlen von oben
    c.save();
    c.globalCompositeOperation = "lighter";
    [[180, 90], [460, 140], [760, 110], [1080, 150]].forEach(function (s) {
      var lg = c.createLinearGradient(0, 0, 0, BODEN);
      lg.addColorStop(0, "rgba(160,230,255,0.13)");
      lg.addColorStop(1, "rgba(160,230,255,0)");
      c.fillStyle = lg;
      c.beginPath(); c.moveTo(s[0] - 30, 0); c.lineTo(s[0] + 30, 0); c.lineTo(s[0] + s[1] + 120, BODEN); c.lineTo(s[0] + s[1] - 60, BODEN); c.closePath(); c.fill();
    });
    c.restore();
    // ferne Felsen
    c.fillStyle = "#082a45";
    c.beginPath(); c.moveTo(0, BODEN);
    for (var hx = 0; hx <= W; hx += 30) c.lineTo(hx, BODEN - 60 - Math.abs(Math.sin(hx * 0.004)) * 90 - Math.sin(hx * 0.03) * 12);
    c.lineTo(W, BODEN); c.closePath(); c.fill();
    // Korallen-Silhouetten
    c.strokeStyle = "#0b3654"; c.lineCap = "round";
    [[90, 6], [380, 5], [700, 4], [1210, 6]].forEach(function (k) {
      c.lineWidth = k[1] * 2;
      var bx = k[0], by = BODEN;
      for (var a = -2; a <= 2; a++) {
        c.beginPath(); c.moveTo(bx, by);
        c.quadraticCurveTo(bx + a * 12, by - 60, bx + a * 26, by - 90 - Math.abs(a) * -8);
        c.stroke();
      }
    });
    // Sandboden
    var fg = c.createLinearGradient(0, BODEN, 0, H);
    fg.addColorStop(0, "#d9bc7e");
    fg.addColorStop(1, "#7a5f36");
    c.fillStyle = fg;
    c.fillRect(0, BODEN, W, H - BODEN);
    c.fillStyle = "#ead39c"; c.fillRect(0, BODEN, W, 4);
    c.strokeStyle = "rgba(120,90,50,0.35)"; c.lineWidth = 2;
    for (var ry = BODEN + 22; ry < H; ry += 24) {
      c.beginPath(); c.moveTo(0, ry);
      for (var rx = 0; rx <= W; rx += 40) c.quadraticCurveTo(rx + 10, ry - 5, rx + 20, ry), c.quadraticCurveTo(rx + 30, ry + 5, rx + 40, ry);
      c.stroke();
    }
    // Muscheln und Seesterne
    for (var m = 0; m < 9; m++) {
      var mx = 40 + z() * (W - 80), my = BODEN + 30 + z() * 80;
      if (m % 3 === 0) symbol(c, "stern", mx, my, 9, "#ff8a5c", "#b4502a");
      else {
        c.fillStyle = m % 2 ? "#f6e2d0" : "#f3b9c4";
        c.beginPath(); c.arc(mx, my, 9, Math.PI, TAU); c.closePath(); c.fill();
        c.strokeStyle = "rgba(120,80,60,0.5)"; c.lineWidth = 1.5;
        for (var r = -2; r <= 2; r++) { c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + r * 4, my - 8); c.stroke(); }
      }
    }
    vignette(c);
  }

  // bewegte Kleinigkeiten pro Bild (Sterne funkeln, Blasen steigen, Fische)
  function umgebung(c, thema, t) {
    var i, z;
    if (thema === "weltraum") {
      z = zufallsquelle(3);
      c.save();
      for (i = 0; i < 18; i++) {
        var sx = z() * W, sy = z() * (BODEN - 60), ph = z() * TAU;
        var a = Math.max(0, Math.sin(t * 2 + ph));
        c.globalAlpha = a * 0.9;
        symbol(c, "stern", sx, sy, 3 + a * 3, "#ffffff", null);
      }
      // Sternschnuppe alle paar Sekunden
      var p = (t % 7) / 1.1;
      if (p < 1) {
        var x0 = 200 + ((Math.floor(t / 7) * 397) % 700), y0 = 60;
        c.globalAlpha = 1 - p;
        c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.lineCap = "round";
        c.beginPath(); c.moveTo(x0 + p * 300, y0 + p * 120); c.lineTo(x0 + p * 300 - 60, y0 + p * 120 - 24); c.stroke();
      }
      c.restore();
    } else if (thema === "unterwasser") {
      c.save();
      // Fische im Hintergrund
      for (i = 0; i < 3; i++) {
        var dir = i % 2 ? -1 : 1;
        var fx = ((t * (30 + i * 12) + i * 500) % (W + 200)) - 100;
        if (dir < 0) fx = W - fx;
        var fy = 90 + i * 70 + Math.sin(t * 1.3 + i) * 10;
        c.globalAlpha = 0.35;
        c.fillStyle = ["#ffb347", "#7fdbff", "#ff7eb6"][i];
        c.beginPath(); c.ellipse(fx, fy, 18, 9, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(fx - dir * 14, fy); c.lineTo(fx - dir * 28, fy - 9); c.lineTo(fx - dir * 28, fy + 9); c.closePath(); c.fill();
      }
      // aufsteigende Blasen
      z = zufallsquelle(5);
      c.globalAlpha = 0.5;
      c.strokeStyle = "#cfefff"; c.lineWidth = 1.5;
      for (i = 0; i < 16; i++) {
        var bx = z() * W, speed = 30 + z() * 40, off = z() * 700, br = 2 + z() * 4;
        var by = BODEN - ((t * speed + off) % (BODEN + 20));
        kreis(c, bx + Math.sin(t * 2 + i) * 6, by, br); c.stroke();
      }
      // Seegras am Rand wiegt sich
      c.globalAlpha = 0.85;
      c.strokeStyle = "#1f7a4d"; c.lineCap = "round";
      [[14, 1], [32, 0.8], [1250, 1], [1268, 0.7]].forEach(function (s, k) {
        c.lineWidth = 9 * s[1];
        var sw = Math.sin(t * 1.4 + k) * 18;
        c.beginPath(); c.moveTo(s[0], BODEN + 4);
        c.quadraticCurveTo(s[0] + sw, BODEN - 90 * s[1], s[0] + sw * 1.6, BODEN - 180 * s[1]);
        c.stroke();
      });
      c.restore();
    }
  }

  function hintergrundWerkstatt(c) {
    var g = c.createLinearGradient(0, 0, 0, BODEN);
    g.addColorStop(0, "#151a2e");
    g.addColorStop(1, "#0c0f1b");
    c.fillStyle = g;
    c.fillRect(0, 0, W, BODEN);

    // Ziegel
    c.strokeStyle = "rgba(255,255,255,0.035)";
    c.lineWidth = 2;
    for (var row = 0; row * 34 < BODEN; row++) {
      var y = row * 34;
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      for (var x = (row % 2) * 40; x < W; x += 80) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 34); c.stroke();
      }
    }

    // Rohre unter der Decke
    c.fillStyle = "#232a40";
    c.fillRect(0, 14, W, 12);
    c.fillStyle = "#2c3550";
    for (var px = 60; px < W; px += 230) { c.fillRect(px, 10, 16, 20); }

    // Lochwand mit Werkzeug-Schatten
    c.save();
    c.globalAlpha = 0.5;
    rr(c, 760, 330, 230, 150, 8);
    c.fillStyle = "#1d2338"; c.fill();
    c.fillStyle = "#151a2b";
    for (var yy = 345; yy < 470; yy += 18) for (var xx = 775; xx < 980; xx += 18) { kreis(c, xx, yy, 2.5); c.fill(); }
    c.fillStyle = "#2a3150";
    // Hammer
    c.fillRect(800, 360, 10, 80); c.fillRect(786, 352, 38, 16);
    // Schraubenschlüssel
    c.save(); c.translate(870, 400); c.rotate(0.3); c.fillRect(-5, -40, 10, 80); kreis(c, 0, -44, 12); c.fill(); c.restore();
    // Säge
    c.beginPath(); c.moveTo(915, 360); c.lineTo(975, 380); c.lineTo(975, 400); c.lineTo(915, 380); c.closePath(); c.fill();
    c.fillRect(900, 352, 22, 34);
    c.restore();

    // Zahnräder an der Wand
    zahnrad(c, 1215, 360, 34, "rgba(60,70,105,0.45)");
    zahnrad(c, 1175, 410, 22, "rgba(60,70,105,0.35)");
    zahnrad(c, 70, 470, 28, "rgba(60,70,105,0.35)");

    // Lampen mit warmem Licht
    [330, 960].forEach(function (lx) {
      c.strokeStyle = "#2a3150"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(lx, 26); c.lineTo(lx, 60); c.stroke();
      var lg = c.createRadialGradient(lx, 72, 5, lx, 200, 330);
      lg.addColorStop(0, "rgba(255,200,120,0.10)");
      lg.addColorStop(1, "rgba(255,200,120,0)");
      c.fillStyle = lg;
      c.beginPath(); c.moveTo(lx - 20, 70); c.lineTo(lx + 20, 70); c.lineTo(lx + 260, BODEN); c.lineTo(lx - 260, BODEN); c.closePath(); c.fill();
      c.fillStyle = "#3a4466";
      c.beginPath(); c.moveTo(lx - 26, 76); c.lineTo(lx - 12, 58); c.lineTo(lx + 12, 58); c.lineTo(lx + 26, 76); c.closePath(); c.fill();
      c.fillStyle = "#ffe2a8"; kreis(c, lx, 77, 6); c.fill();
    });

    // Boden: Holzdielen
    var fg = c.createLinearGradient(0, BODEN, 0, H);
    fg.addColorStop(0, "#4a3426");
    fg.addColorStop(1, "#24170f");
    c.fillStyle = fg;
    c.fillRect(0, BODEN, W, H - BODEN);
    c.fillStyle = "#6b4c36";
    c.fillRect(0, BODEN, W, 4);
    c.strokeStyle = "rgba(0,0,0,0.25)";
    c.lineWidth = 2;
    for (var ly = BODEN + 30; ly < H; ly += 30) { c.beginPath(); c.moveTo(0, ly); c.lineTo(W, ly); c.stroke(); }
    for (var r2 = 0; r2 < 4; r2++) {
      for (var lx2 = (r2 * 97) % 180; lx2 < W; lx2 += 180) {
        c.beginPath(); c.moveTo(lx2, BODEN + r2 * 30); c.lineTo(lx2, BODEN + r2 * 30 + 30); c.stroke();
      }
    }

    vignette(c);
  }

  function zahnrad(c, x, y, r, farbe, dreh) {
    c.save();
    c.translate(x, y);
    c.rotate(dreh || 0);
    c.fillStyle = farbe;
    c.beginPath();
    var z = 10;
    for (var i = 0; i < z * 2; i++) {
      var a = i * Math.PI / z;
      var rr2 = i % 2 ? r : r * 1.22;
      c.lineTo(Math.cos(a - 0.12) * rr2, Math.sin(a - 0.12) * rr2);
      c.lineTo(Math.cos(a + 0.12) * rr2, Math.sin(a + 0.12) * rr2);
    }
    c.closePath();
    c.fill();
    c.globalCompositeOperation = "destination-out";
    kreis(c, 0, 0, r * 0.35); c.fill();
    c.restore();
  }

  // ------------------------------------------------------------ Gesicht
  // stimmung: 0 = schläft, 1 = wach
  function gesicht(c, x, y, s, wach, t, wachT) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineCap = "round";
    if (!wach) {
      c.strokeStyle = "#2a1c18";
      c.lineWidth = 3.5;
      c.beginPath(); c.arc(-14, -4, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.beginPath(); c.arc(14, -4, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      var atem = 0.5 + 0.5 * Math.sin(t * 1.6);
      c.fillStyle = "#2a1c18";
      c.beginPath(); c.ellipse(0, 13, 4 + atem * 1.5, 3 + atem * 2, 0, 0, TAU); c.fill();
      // Schnarchblase
      var br = 3 + atem * 9;
      c.fillStyle = "rgba(170,220,255,0.45)";
      c.strokeStyle = "rgba(220,245,255,0.8)";
      c.lineWidth = 1.5;
      kreis(c, 9 + br * 0.8, 12 - br * 0.3, br); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.9)";
      kreis(c, 9 + br * 0.6, 12 - br * 0.7, br * 0.25); c.fill();
    } else {
      var blick = Math.sin(t * 2.3) * 3;
      var hopp = wachT < 0.4 ? (1 + (0.4 - wachT) * 1.5) : 1;
      c.fillStyle = "#fff";
      c.beginPath(); c.ellipse(-14, -5, 8 * hopp, 9 * hopp, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(14, -5, 8 * hopp, 9 * hopp, 0, 0, TAU); c.fill();
      c.fillStyle = "#1b1b2a";
      kreis(c, -14 + blick, -4, 4.5); c.fill();
      kreis(c, 14 + blick, -4, 4.5); c.fill();
      c.fillStyle = "#fff";
      kreis(c, -12.5 + blick, -6, 1.6); c.fill();
      kreis(c, 15.5 + blick, -6, 1.6); c.fill();
      // Mund (lachend)
      c.fillStyle = "#5a1a22";
      c.beginPath(); c.moveTo(-12, 9); c.quadraticCurveTo(0, 30, 12, 9); c.closePath(); c.fill();
      c.fillStyle = "#ff7a8a";
      c.beginPath(); c.ellipse(0, 18, 5, 3, 0, 0, TAU); c.fill();
      // Bäckchen
      c.fillStyle = "rgba(255,120,140,0.55)";
      kreis(c, -24, 8, 5); c.fill();
      kreis(c, 24, 8, 5); c.fill();
    }
    c.restore();
  }

  // ------------------------------------------------------------ Sensor
  // z = { ladung, an, farbe, zittern }
  function sensor(c, x, y, z, t) {
    sensorKoerper(c, x, y, z, t);
    if (z.staerke) staerkeAbzeichen(c, x + 26, y - 26, z.staerke);
  }
  function sensorKoerper(c, x, y, z, t) {
    var l = Math.min(1, z.ladung || 0), an = !!z.an;
    var fhex = z.farbe ? farbeHex(z.farbe) : null;
    c.save();
    if (z.zittern) x += Math.sin(t * 60) * 3 * z.zittern;
    c.fillStyle = "#3b4566";
    kreis(c, x, y, 22); c.fill();
    c.strokeStyle = fhex || "#8b97bd"; c.lineWidth = fhex ? 5 : 3;
    kreis(c, x, y, 21); c.stroke();
    var g = c.createRadialGradient(x - 5, y - 5, 2, x, y, 17);
    if (an) { g.addColorStop(0, "#d6ffe0"); g.addColorStop(1, "#22d36b"); }
    else { g.addColorStop(0, "rgba(255,255,255," + (0.35 + l * 0.6) + ")"); g.addColorStop(1, "rgba(90,110,170," + (0.6 + l * 0.4) + ")"); }
    c.fillStyle = g;
    kreis(c, x, y, 16); c.fill();
    if (fhex) {
      symbol(c, symbolName(z.farbe), x, y, 9, fhex, "#1b1b2a");
    } else {
      c.strokeStyle = an ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)";
      c.lineWidth = 2;
      kreis(c, x, y, 9); c.stroke();
      kreis(c, x, y, 3); c.fillStyle = c.strokeStyle; c.fill();
    }
    if (l > 0 && !an) {
      c.strokeStyle = "#7dff9e"; c.lineWidth = 5; c.lineCap = "round";
      c.beginPath(); c.arc(x, y, 27, -Math.PI / 2, -Math.PI / 2 + TAU * l); c.stroke();
    }
    if (!an) {
      var p = (t * 0.8) % 1;
      c.strokeStyle = fhex ? fhex : "rgba(140,170,255,1)";
      c.globalAlpha = 0.35 * (1 - p);
      c.lineWidth = 2;
      kreis(c, x, y, 24 + p * 18); c.stroke();
    } else {
      c.globalCompositeOperation = "lighter";
      c.fillStyle = "rgba(80,255,140,0.25)";
      kreis(c, x, y, 30 + Math.sin(t * 6) * 3); c.fill();
    }
    c.restore();
  }

  // Wandsensor mit Halter
  function wandSensor(c, s, t) {
    c.fillStyle = "#2c3350";
    rr(c, s.x - 8, s.y - 4, 16, 34, 4); c.fill();
    c.fillRect(s.x - 18, s.y + 24, 36, 8);
    sensor(c, s.x, s.y, s, t);
  }

  // Kabel von einem Wandsensor über die Decke zur Maschine
  function kabel(c, von, nach, an, t) {
    c.save();
    c.lineJoin = "round";
    c.strokeStyle = an ? "#3fbf6a" : "#2a3150";
    c.lineWidth = 5;
    var pts = [[von.x, von.y - 22], [von.x, 20], [nach.x, 20], [nach.x, nach.y]];
    c.beginPath();
    pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.stroke();
    if (an) {
      // Lichtpunkte wandern zur Maschine
      var len = 0, seg = [];
      for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
      c.fillStyle = "#d6ffe0";
      for (var k = 0; k < 4; k++) {
        var pos = ((t * 260 + k * len / 4) % len);
        for (var j = 0; j < seg.length; j++) {
          if (pos <= seg[j]) {
            var f = pos / seg[j];
            kreis(c, pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f, 4); c.fill();
            break;
          }
          pos -= seg[j];
        }
      }
    }
    c.restore();
  }

  // Farbglas-Tor
  function tor(c, o, t, offen) {
    if (o.x1 != null) {
      // waagerechtes Tor: gedreht zeichnen
      c.save();
      c.translate(o.x1, o.y);
      c.rotate(-Math.PI / 2);
      torSenkrecht(c, { x: 0, y1: 0, y2: o.x2 - o.x1, farbe: o.farbe }, t, offen, true);
      c.restore();
      return;
    }
    torSenkrecht(c, o, t, offen, false);
  }

  function torSenkrecht(c, o, t, offen, gedreht) {
    var hex = farbeHex(o.farbe);
    var h = o.y2 - o.y1;
    c.save();
    c.fillStyle = "#3b4566";
    rr(c, o.x - 12, o.y1 - 10, 24, 12, 4); c.fill();
    rr(c, o.x - 12, o.y2 - 2, 24, 12, 4); c.fill();
    c.globalAlpha = offen ? 0.55 + 0.15 * Math.sin(t * 8) : 0.38;
    c.fillStyle = hex;
    rr(c, o.x - 8, o.y1, 16, h, 4); c.fill();
    c.globalAlpha = 0.9;
    c.strokeStyle = hex; c.lineWidth = 2;
    rr(c, o.x - 8, o.y1, 16, h, 4); c.stroke();
    c.globalAlpha = 0.6;
    c.fillStyle = "#ffffff";
    c.fillRect(o.x - 5, o.y1 + 6, 3, h * 0.4);
    c.globalAlpha = 1;
    // Symbolschild
    rr(c, o.x - 16, o.y1 - 44, 32, 30, 8);
    c.fillStyle = "#f3ecdc"; c.fill();
    c.strokeStyle = hex; c.lineWidth = 3; c.stroke();
    c.save();
    c.translate(o.x, o.y1 - 29);
    if (gedreht) c.rotate(Math.PI / 2);
    symbol(c, symbolName(o.farbe), 0, 0, 10, hex, aufhellen(hex, -0.5));
    c.restore();
    c.restore();
  }

  // ------------------------------------------------------------ Maschinen
  var MASCHINEN = {
    konfettikanone: {
      sensor: { dx: 0, dy: -178 },
      block: function (m) { return [{ x: m.x - 62, y: 450, b: 124, h: 150 }]; },
      mund: function (m) { return { x: m.x + 62, y: 432 }; },
      kabel: function (m) { return { x: m.x - 30, y: 460 }; }
    },
    kran: {
      sensor: { dx: -75, dy: -400 },
      block: function (m) { return [{ x: m.x - 22, y: 230, b: 44, h: 370 }, { x: m.x - 55, y: 150, b: 110, h: 90 }, { x: m.x - 62, y: 568, b: 124, h: 32 }]; },
      mund: function (m) { return { x: m.x, y: 120 }; },
      kabel: function (m) { return { x: m.x + 40, y: 150 }; }
    },
    roboter: {
      sensor: { dx: 0, dy: -275 },
      block: function (m) { return [{ x: m.x - 60, y: 352, b: 120, h: 248 }]; },
      mund: function (m) { return { x: m.x, y: 330 }; },
      kabel: function (m) { return { x: m.x + 40, y: 356 }; }
    },
    bagger: {
      sensor: null,
      block: function (m) { return [{ x: m.x - 80, y: 430, b: 160, h: 170 }]; },
      mund: function (m) { return { x: m.x + 40, y: 410 }; },
      kabel: function (m) { return { x: m.x + 40, y: 426 }; }
    },
    lok: {
      sensor: { dx: -70, dy: -200 },
      block: function (m) { return [{ x: m.x - 115, y: 420, b: 245, h: 180 }]; },
      mund: function (m) { return { x: m.x + 72, y: 430 }; },
      kabel: function (m) { return { x: m.x - 100, y: 412 }; }
    },
    satellit: {
      sensor: { dx: 0, dy: -275 },
      block: function (m) { return [{ x: m.x - 45, y: 375, b: 90, h: 95 }, { x: m.x - 8, y: 470, b: 16, h: 130 }]; },
      mund: function (m) { return { x: m.x, y: 330 }; },
      kabel: function (m) { return { x: m.x + 40, y: 380 }; }
    },
    mondauto: {
      sensor: { dx: 50, dy: -220 },
      block: function (m) { return [{ x: m.x - 95, y: 470, b: 190, h: 130 }]; },
      mund: function (m) { return { x: m.x + 50, y: 360 }; },
      kabel: function (m) { return { x: m.x - 60, y: 480 }; }
    },
    ufo: {
      sensor: { dx: 0, dy: -210 },
      block: function (m) { return [{ x: m.x - 96, y: 452, b: 192, h: 88 }]; },
      mund: function (m) { return { x: m.x, y: 470 - raketenHub(m) }; },
      kabel: function (m) { return { x: m.x + 60, y: 490 }; }
    },
    uboot: {
      sensor: { dx: 30, dy: -230 },
      block: function (m) { return [{ x: m.x - 125, y: 470, b: 250, h: 130 }, { x: m.x - 35, y: 425, b: 70, h: 50 }]; },
      mund: function (m) { return { x: m.x + 30, y: 372 }; },
      kabel: function (m) { return { x: m.x - 40, y: 430 }; }
    },
    krabbe: {
      sensor: { dx: 0, dy: -190 },
      block: function (m) { return [{ x: m.x - 88, y: 482, b: 176, h: 118 }]; },
      mund: function (m) { return { x: m.x, y: 470 }; },
      kabel: function (m) { return { x: m.x + 60, y: 495 }; }
    },
    schatztruhe: {
      sensor: { dx: -60, dy: -190 },
      block: function (m) { return [{ x: m.x - 85, y: 450, b: 170, h: 150 }, { x: m.x - 66, y: 430, b: 12, h: 75 }]; },
      mund: function (m) { return { x: m.x, y: 470 }; },
      kabel: function (m) { return { x: m.x + 60, y: 520 }; }
    },
    rakete: {
      sensor: { dx: -95, dy: -320 },
      block: function (m) { return [{ x: m.x - 45, y: 140, b: 90, h: 460 }, { x: m.x - 104, y: 305, b: 18, h: 295 }]; },
      mund: function (m) { return { x: m.x, y: 140 - raketenHub(m) }; },
      kabel: function (m) { return { x: m.x - 95, y: 260 }; }
    }
  };

  // ---- Weltraum-Maschinen
  function satellit(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var auf = m.wach ? Math.min(1, wt / 1.2) : 0;
    auf = auf * auf * (3 - 2 * auf);
    // Fuß und Mast
    rr(c, x - 50, 586, 100, 14, 5); c.fillStyle = "#4a4f6e"; c.fill();
    c.fillStyle = "#8b97bd"; c.fillRect(x - 8, 470, 16, 120);
    c.fillStyle = "#5c6688"; for (var y = 480; y < 585; y += 18) c.fillRect(x - 8, y, 16, 4);
    // Solarflügel (eingeklappt beim Schlafen)
    [-1, 1].forEach(function (s) {
      var breite = 22 + auf * 120;
      var x0 = s < 0 ? x - 45 - breite : x + 45;
      c.fillStyle = "#8b97bd"; c.fillRect(s < 0 ? x - 52 : x + 45, 418, 7, 10);
      rr(c, x0, 395, breite, 56, 4);
      c.fillStyle = "#1d3f8f"; c.fill();
      c.strokeStyle = "#9fd8ff"; c.lineWidth = 2; c.stroke();
      c.strokeStyle = "rgba(160,220,255,0.6)"; c.lineWidth = 1.5;
      for (var gx = x0 + 18; gx < x0 + breite - 4; gx += 18) { c.beginPath(); c.moveTo(gx, 397); c.lineTo(gx, 449); c.stroke(); }
      c.beginPath(); c.moveTo(x0 + 2, 423); c.lineTo(x0 + breite - 2, 423); c.stroke();
      if (m.wach) {
        c.fillStyle = "rgba(255,255,255," + (0.3 + 0.3 * Math.sin(t * 6 + s)) + ")";
        c.fillRect(x0 + breite * ((wt * 0.5) % 1), 397, 6, 52);
      }
    });
    // Körper
    rr(c, x - 45, 375, 90, 95, 14);
    var g = c.createLinearGradient(x - 45, 0, x + 45, 0);
    g.addColorStop(0, "#e6b450"); g.addColorStop(0.5, "#ffe08a"); g.addColorStop(1, "#c08a2e");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#8a6420"; c.lineWidth = 3; c.stroke();
    rr(c, x - 32, 395, 64, 54, 10); c.fillStyle = "#3b4566"; c.fill();
    gesicht(c, x, 422, 0.78, m.wach, t, wt);
    // Halter für die Schüssel mit Sensor
    c.fillStyle = "#8b97bd"; c.fillRect(x - 5, 345, 10, 32);
    c.strokeStyle = "#c9d2ea"; c.lineWidth = 5;
    c.beginPath(); c.arc(x, 318, 36, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    // Blinklicht
    c.fillStyle = (m.wach ? Math.sin(t * 10) > 0 : Math.sin(t * 2) > 0.7) ? "#ff5d73" : "#5a2230";
    kreis(c, x + 34, 382, 5); c.fill();
  }

  function mondauto(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var dreh = m.wach ? wt * 9 : 0;
    // Mast mit Sensor (vorne)
    if (m.sensorZustand) { c.fillStyle = "#8b97bd"; c.fillRect(x + 46, 400, 8, 75); }
    // Fahne
    var wehen = Math.sin(t * (m.wach ? 9 : 2)) * 4;
    c.fillStyle = "#ff8a3d";
    c.beginPath(); c.moveTo(x - 70, 420); c.lineTo(x - 36, 428 + wehen); c.lineTo(x - 70, 440); c.closePath(); c.fill();
    c.fillStyle = "#c9d2ea"; c.fillRect(x - 73, 418, 4, 60);
    // Glaskuppel mit Gesicht
    c.save();
    c.beginPath(); c.arc(x - 20, 478, 48, Math.PI, TAU); c.closePath();
    c.fillStyle = "rgba(190,230,255,0.35)"; c.fill();
    c.strokeStyle = "#c9d2ea"; c.lineWidth = 4; c.stroke();
    c.restore();
    gesicht(c, x - 20, 456, 0.75, m.wach, t, wt);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.beginPath(); c.ellipse(x - 44, 452, 6, 14, 0.5, 0, TAU); c.fill();
    // Wagen
    rr(c, x - 95, 474, 190, 68, 16);
    var g = c.createLinearGradient(0, 474, 0, 542);
    g.addColorStop(0, "#f0f3ff"); g.addColorStop(1, "#9aa6c8");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#59647f"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#4cc9f0"; c.fillRect(x - 95, 506, 190, 8);
    // Scheinwerfer
    c.fillStyle = m.wach ? "#fff3a0" : "#6c6f80";
    kreis(c, x + 88, 494, 7); c.fill();
    if (m.wach) {
      c.save(); c.globalCompositeOperation = "lighter";
      var lg = c.createLinearGradient(x + 90, 0, x + 220, 0);
      lg.addColorStop(0, "rgba(255,240,160,0.35)"); lg.addColorStop(1, "rgba(255,240,160,0)");
      c.fillStyle = lg;
      c.beginPath(); c.moveTo(x + 90, 490); c.lineTo(x + 220, 470); c.lineTo(x + 220, 530); c.lineTo(x + 90, 498); c.closePath(); c.fill();
      c.restore();
    }
    // Räder
    [-62, 0, 62].forEach(function (dx) {
      var rx = x + dx, ry = 568;
      c.fillStyle = "#2a2d40"; kreis(c, rx, ry, 31); c.fill();
      c.fillStyle = "#8b97bd"; kreis(c, rx, ry, 14); c.fill();
      c.strokeStyle = "#4a4f6e"; c.lineWidth = 4;
      for (var k = 0; k < 4; k++) {
        var a = dreh + k * Math.PI / 2;
        c.beginPath(); c.moveTo(rx + Math.cos(a) * 15, ry + Math.sin(a) * 15); c.lineTo(rx + Math.cos(a) * 28, ry + Math.sin(a) * 28); c.stroke();
      }
    });
    // Staub beim Durchdrehen
    if (m.wach && wt < 3) {
      for (var p = 0; p < 6; p++) {
        var ph = (wt * 1.4 + p / 6) % 1;
        c.fillStyle = "rgba(200,200,225," + (0.4 * (1 - ph)) + ")";
        kreis(c, x - 100 - ph * 80, 592 - ph * 20, 8 + ph * 16); c.fill();
      }
    }
  }

  function ufo(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var hub = raketenHub(m);
    // Landebeine (bleiben stehen wie eine Startrampe)
    c.strokeStyle = "#8b97bd"; c.lineWidth = 6; c.lineCap = "round";
    if (hub < 10) {
      c.beginPath(); c.moveTo(x - 55, 515 - hub); c.lineTo(x - 82, 594); c.stroke();
      c.beginPath(); c.moveTo(x + 55, 515 - hub); c.lineTo(x + 82, 594); c.stroke();
    }
    c.fillStyle = "#59647f";
    rr(c, x - 98, 590, 32, 10, 4); c.fill();
    rr(c, x + 66, 590, 32, 10, 4); c.fill();
    c.save();
    c.translate(0, -hub);
    // Zugstrahl
    if (m.wach) {
      c.save(); c.globalCompositeOperation = "lighter";
      var bg = c.createLinearGradient(0, 520, 0, 600 + hub);
      bg.addColorStop(0, "rgba(120,255,180,0.45)"); bg.addColorStop(1, "rgba(120,255,180,0)");
      c.fillStyle = bg;
      c.beginPath(); c.moveTo(x - 30, 522); c.lineTo(x + 30, 522); c.lineTo(x + 70, 600 + hub); c.lineTo(x - 70, 600 + hub); c.closePath(); c.fill();
      c.restore();
    }
    // Glaskuppel
    c.beginPath(); c.arc(x, 484, 50, Math.PI, TAU); c.closePath();
    c.fillStyle = "rgba(170,255,210,0.3)"; c.fill();
    c.strokeStyle = "#d8fff0"; c.lineWidth = 3; c.stroke();
    // grünes Wesen mit Gesicht
    c.fillStyle = "#7ee081"; kreis(c, x, 470, 28); c.fill();
    c.strokeStyle = "#7ee081"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x - 12, 446); c.lineTo(x - 18, 436); c.stroke();
    c.beginPath(); c.moveTo(x + 12, 446); c.lineTo(x + 18, 436); c.stroke();
    gesicht(c, x, 470, 0.7, m.wach, t, wt);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.beginPath(); c.ellipse(x - 30, 462, 6, 13, 0.4, 0, TAU); c.fill();
    // Antenne zum Sensor
    c.fillStyle = "#c9d2ea"; c.fillRect(x - 3, 410, 6, 26);
    // Untertasse
    c.beginPath(); c.ellipse(x, 500, 98, 30, 0, 0, TAU);
    var g = c.createLinearGradient(0, 470, 0, 530);
    g.addColorStop(0, "#e0e6f8"); g.addColorStop(0.5, "#9aa6c8"); g.addColorStop(1, "#4a4f6e");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#3b4566"; c.lineWidth = 3; c.stroke();
    // Lichter am Rand
    var farben = ["#ff5d73", "#ffd166", "#06d6a0", "#4cc9f0", "#b388ff"];
    for (var i = 0; i < 7; i++) {
      var lx = x - 75 + i * 25;
      var an = m.wach ? Math.sin(t * 10 - i) > 0 : i === Math.floor(t * 1.5) % 7;
      c.fillStyle = an ? farben[i % farben.length] : "#3b4566";
      kreis(c, lx, 506 + Math.abs(i - 3) * -2, 6); c.fill();
    }
    c.restore();
  }

  // ---- Unterwasser-Maschinen
  function uboot(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var schwimm = m.wach ? -Math.min(30, wt * 20) + Math.sin(wt * 2) * 6 : 0;
    // Sockel aus Steinen
    c.fillStyle = "#6b5a46";
    c.beginPath(); c.ellipse(x - 70, 596, 40, 10, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + 60, 596, 46, 10, 0, 0, TAU); c.fill();
    c.save();
    c.translate(0, schwimm);
    // Periskop zum Sensor
    c.fillStyle = "#c0a040"; c.fillRect(x + 25, 392, 10, 40);
    // Turm
    rr(c, x - 35, 425, 70, 56, 12);
    c.fillStyle = "#ffd23f"; c.fill(); c.strokeStyle = "#b08a10"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#1d4060"; kreis(c, x - 12, 448, 7); c.fill();
    // Rumpf
    c.beginPath();
    c.moveTo(x - 125, 535);
    c.quadraticCurveTo(x - 125, 470, x - 40, 470);
    c.lineTo(x + 70, 470);
    c.quadraticCurveTo(x + 125, 478, x + 125, 535);
    c.quadraticCurveTo(x + 125, 594, x + 70, 594);
    c.lineTo(x - 40, 594);
    c.quadraticCurveTo(x - 125, 594, x - 125, 535);
    c.closePath();
    var g = c.createLinearGradient(0, 470, 0, 594);
    g.addColorStop(0, "#ffe066"); g.addColorStop(1, "#e0a21a");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#a8780c"; c.lineWidth = 4; c.stroke();
    c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x - 70, 482, 120, 6);
    // Bullaugen
    [[x - 60, 534, 34], [x + 20, 530, 16], [x + 62, 530, 16]].forEach(function (b, i) {
      c.fillStyle = "#a8780c"; kreis(c, b[0], b[1], b[2] + 5); c.fill();
      c.fillStyle = "#bfe6ff"; kreis(c, b[0], b[1], b[2]); c.fill();
    });
    gesicht(c, x - 60, 536, 0.75, m.wach, t, wt);
    // Propeller
    var dreh = m.wach ? wt * 14 : 0;
    c.fillStyle = "#a8780c"; c.fillRect(x + 122, 530, 16, 10);
    c.fillStyle = "#c9d2ea";
    var pl = 26 * Math.abs(Math.cos(dreh));
    c.beginPath(); c.ellipse(x + 142, 535 - pl / 2 - 2, 6, pl / 2 + 2, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + 142, 535 + pl / 2 + 2, 6, pl / 2 + 2, 0, 0, TAU); c.fill();
    c.restore();
  }

  function krabbe(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var schnapp = m.wach ? (Math.sin(wt * 14) > 0 ? 0.6 : 0) : 0.15;
    var tanz = m.wach ? Math.sin(wt * 7) * 8 : 0;
    // Beine
    c.strokeStyle = "#d9452b"; c.lineWidth = 8; c.lineCap = "round";
    [-1, 1].forEach(function (s) {
      for (var i = 0; i < 3; i++) {
        var bx = x + s * (40 + i * 18), wippen = m.wach ? Math.sin(wt * 12 + i * 2) * 5 : 0;
        c.beginPath(); c.moveTo(bx, 540); c.lineTo(bx + s * 32, 560 + wippen); c.lineTo(bx + s * 42, 598); c.stroke();
      }
    });
    // Arme und Scheren
    [-1, 1].forEach(function (s) {
      var sx = x + s * 104, sy = 466 + (s > 0 ? tanz : -tanz);
      c.strokeStyle = "#e0573a"; c.lineWidth = 12;
      c.beginPath(); c.moveTo(x + s * 70, 520); c.quadraticCurveTo(x + s * 104, 520, sx, sy + 22); c.stroke();
      c.save();
      c.translate(sx, sy);
      c.fillStyle = "#ff6b4a";
      c.beginPath(); c.ellipse(0, 0, 22, 28, 0, 0, TAU); c.fill();
      // Scherenspalt
      c.fillStyle = "#0a3a5e";
      c.beginPath(); c.moveTo(0, -4); c.lineTo(-10 - schnapp * 6, -34); c.lineTo(10 + schnapp * 6, -34); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.ellipse(-s * 8, 6, 6, 10, 0, 0, TAU); c.fill();
      c.restore();
    });
    // Stiel zum Sensor
    if (m.sensorZustand) {
      c.strokeStyle = "#e0573a"; c.lineWidth = 7;
      c.beginPath(); c.moveTo(x, 490); c.lineTo(x, 430); c.stroke();
    }
    // Körper
    c.beginPath(); c.ellipse(x, 530, 88, 52, 0, 0, TAU);
    var g = c.createRadialGradient(x - 20, 505, 10, x, 530, 90);
    g.addColorStop(0, "#ff9a6b"); g.addColorStop(1, "#d43d25");
    c.fillStyle = g; c.fill();
    c.fillStyle = "rgba(255,255,255,0.22)";
    [[x - 50, 510], [x + 46, 506], [x + 30, 556], [x - 36, 558]].forEach(function (p) { kreis(c, p[0], p[1], 6); c.fill(); });
    gesicht(c, x, 528, 1.0, m.wach, t, wt);
  }

  function schatztruhe(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var auf = m.wach ? Math.min(1, wt / 0.9) : 0;
    auf = 1 - Math.pow(1 - auf, 3);
    // Pfosten mit Sensor (hinter der Truhe)
    c.fillStyle = "#6b4c36"; c.fillRect(x - 66, 428, 12, 80);
    // Goldglanz aus der Truhe
    if (auf > 0) {
      c.save(); c.globalCompositeOperation = "lighter";
      var gg = c.createRadialGradient(x, 505, 10, x, 470, 180);
      gg.addColorStop(0, "rgba(255,220,90," + (0.6 * auf) + ")"); gg.addColorStop(1, "rgba(255,220,90,0)");
      c.fillStyle = gg;
      c.beginPath(); c.moveTo(x - 80, 505); c.lineTo(x + 80, 505); c.lineTo(x + 170, 300); c.lineTo(x - 170, 300); c.closePath(); c.fill();
      c.restore();
      // Goldmünzen
      c.fillStyle = "#ffd23f";
      for (var i = 0; i < 7; i++) { c.beginPath(); c.ellipse(x - 60 + i * 20, 505 - (i % 2) * 6, 12, 7, 0, 0, TAU); c.fill(); }
      symbol(c, "stern", x + 20, 480 - Math.sin(t * 3) * 6, 10 * auf, "#fff7cc", "#c98a00");
    }
    // Truhe
    rr(c, x - 85, 500, 170, 100, 8);
    var g = c.createLinearGradient(0, 500, 0, 600);
    g.addColorStop(0, "#a8673a"); g.addColorStop(1, "#6b3c1f");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#4a2a14"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#e0b040";
    c.fillRect(x - 70, 500, 14, 100); c.fillRect(x + 56, 500, 14, 100);
    // Gesicht vorne
    gesicht(c, x, 548, 0.9, m.wach, t, wt);
    // Schloss
    rr(c, x - 12, 500, 24, 22, 4); c.fillStyle = "#ffd23f"; c.fill();
    // Deckel, klappt nach oben
    c.save();
    c.translate(x + 85, 502);
    c.rotate(auf * 1.9);
    c.beginPath();
    c.moveTo(-170, 0); c.lineTo(-170, -26); c.quadraticCurveTo(-85, -64, 0, -26); c.lineTo(0, 0); c.closePath();
    var lg = c.createLinearGradient(0, -55, 0, 0);
    lg.addColorStop(0, "#c07a45"); lg.addColorStop(1, "#8a4f2a");
    c.fillStyle = lg; c.fill();
    c.strokeStyle = "#4a2a14"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#e0b040";
    c.fillRect(-155, -40, 14, 40); c.fillRect(-29, -40, 14, 40);
    c.restore();
    // Algen auf der Truhe
    c.strokeStyle = "#2f9a5f"; c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 80, 600); c.quadraticCurveTo(x - 92 + Math.sin(t * 1.5) * 4, 570, x - 84, 545); c.stroke();
  }

  // Wohin fliegt etwas weg (Rakete, Ufo)?
  function raketenHub(m) {
    if (!m.wach || (m.typ !== "rakete" && m.typ !== "ufo")) return 0;
    if (m.vorschau) return Math.min(40, m.wachT * 30);
    var t = Math.max(0, m.wachT - 1.4);
    return t * t * (m.typ === "ufo" ? 150 : 170);
  }

  function rattern(m, t) {
    if (!m.wach) return { x: 0, y: 0, r: 0 };
    var k = m.wachT < 1.6 ? 1 : 0.35;
    return { x: Math.sin(t * 61) * 2.2 * k, y: Math.abs(Math.sin(t * 37)) * -3 * k, r: Math.sin(t * 43) * 0.012 * k };
  }

  function maschine(c, m, t) {
    var r = rattern(m, t);
    c.save();
    c.translate(m.x + r.x, BODEN + r.y);
    c.rotate(r.r);
    c.translate(-m.x, -BODEN);
    if (m.typ === "konfettikanone") kanone(c, m, t);
    else if (m.typ === "kran") kran(c, m, t);
    else if (m.typ === "bagger") bagger(c, m, t);
    else if (m.typ === "roboter") roboter(c, m, t);
    else if (m.typ === "lok") lok(c, m, t);
    else if (m.typ === "rakete") rakete(c, m, t);
    else if (m.typ === "satellit") satellit(c, m, t);
    else if (m.typ === "mondauto") mondauto(c, m, t);
    else if (m.typ === "ufo") ufo(c, m, t);
    else if (m.typ === "uboot") uboot(c, m, t);
    else if (m.typ === "krabbe") krabbe(c, m, t);
    else if (m.typ === "schatztruhe") schatztruhe(c, m, t);
    c.restore();
    var def = MASCHINEN[m.typ];
    var dy = (m.typ === "ufo" ? -raketenHub(m) : 0) + (m.typ === "uboot" && m.wach ? -Math.min(30, m.wachT * 20) + Math.sin(m.wachT * 2) * 6 : 0);
    if (def && def.sensor && m.sensorZustand) sensor(c, m.x + def.sensor.dx + r.x, BODEN + def.sensor.dy + r.y + dy, m.sensorZustand, t);
  }

  function roboter(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var tanz = m.wach ? Math.abs(Math.sin(wt * 5)) * 10 : 0;
    // Füße und Beine
    c.fillStyle = "#3b4566";
    rr(c, x - 52, 582, 42, 18, 6); c.fill();
    rr(c, x + 10, 582, 42, 18, 6); c.fill();
    c.fillStyle = "#7d8db5";
    c.fillRect(x - 38, 548 - tanz, 16, 36 + tanz);
    c.fillRect(x + 22, 548 - tanz, 16, 36 + tanz);
    c.save();
    c.translate(0, -tanz);
    // Arme
    function arm(seite) {
      var a = m.wach ? (-Math.PI / 2 + seite * 0.4 + Math.sin(wt * 7 + (seite > 0 ? Math.PI : 0)) * 0.7) : (Math.PI / 2 + seite * 0.15);
      var sx = x + seite * 58, sy = 468;
      var ex = sx + Math.cos(a) * 52, ey = sy + Math.sin(a) * 52;
      c.strokeStyle = "#7d8db5"; c.lineWidth = 12; c.lineCap = "round";
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = "#c9d2ea"; c.lineWidth = 5;
      c.beginPath(); c.arc(ex + Math.cos(a) * 6, ey + Math.sin(a) * 6, 8, a + 0.8, a - 0.8 + TAU); c.stroke();
      c.lineCap = "butt";
    }
    arm(-1); arm(1);
    // Körper
    rr(c, x - 56, 445, 112, 106, 18);
    var g = c.createLinearGradient(0, 445, 0, 551);
    g.addColorStop(0, "#b8c7e8"); g.addColorStop(1, "#6577a3");
    c.fillStyle = g; c.fill();
    rr(c, x - 36, 468, 72, 46, 8); c.fillStyle = "#1d2440"; c.fill();
    var farben = ["#ff5d73", "#ffd166", "#06d6a0"];
    for (var i = 0; i < 3; i++) {
      var leuchtet = m.wach ? Math.sin(wt * 8 + i * 2) > 0 : (i === 0 && Math.sin(t * 1.5) > 0.7);
      c.fillStyle = leuchtet ? farben[i] : "#3a4260";
      kreis(c, x - 20 + i * 20, 491, 7); c.fill();
    }
    // Hals und Kopf
    c.fillStyle = "#7d8db5"; c.fillRect(x - 10, 434, 20, 14);
    var nick = m.wach ? Math.sin(wt * 5) * 0.08 : 0;
    c.save();
    c.translate(x, 436); c.rotate(nick); c.translate(-x, -436);
    rr(c, x - 48, 356, 96, 82, 18);
    c.fillStyle = "#c9d6f0"; c.fill();
    c.fillStyle = "#8b97bd";
    rr(c, x - 58, 382, 12, 30, 5); c.fill();
    rr(c, x + 46, 382, 12, 30, 5); c.fill();
    rr(c, x - 38, 366, 76, 62, 12); c.fillStyle = "#bfe6ff"; c.fill();
    gesicht(c, x, 396, 0.95, m.wach, t, wt);
    // Antenne zum Sensor
    c.strokeStyle = "#8b97bd"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x, 356); c.lineTo(x, 346); c.stroke();
    c.restore();
    c.restore();
  }

  function lok(c, m, t) {
    var wt = m.wachT || 0;
    var fahr = m.wach ? Math.sin(wt * 2.2) * 14 : 0;
    var x = m.x + fahr;
    // Dampf
    if (m.wach) {
      for (var p = 0; p < 5; p++) {
        var ph = (wt * 1.4 + p * 0.2) % 1;
        c.fillStyle = "rgba(220,225,240," + (0.5 * (1 - ph)) + ")";
        kreis(c, x + 72 - ph * 50, 425 - ph * 110, 8 + ph * 20); c.fill();
      }
    }
    // Fahrgestell
    rr(c, x - 118, 532, 240, 24, 6); c.fillStyle = "#7a1f2b"; c.fill();
    // Kessel
    rr(c, x - 32, 470, 140, 66, 30);
    var g = c.createLinearGradient(0, 470, 0, 536);
    g.addColorStop(0, "#4fd18b"); g.addColorStop(1, "#1f7a49");
    c.fillStyle = g; c.fill();
    c.fillStyle = "#ffd166";
    c.fillRect(x + 5, 470, 8, 66); c.fillRect(x + 55, 470, 8, 66);
    c.fillStyle = "#2b3350"; kreis(c, x + 106, 503, 28); c.fill();
    c.fillStyle = "#ffd166"; kreis(c, x + 106, 503, 9); c.fill();
    // Dom und Schornstein
    c.fillStyle = "#ffd166";
    c.beginPath(); c.arc(x + 30, 472, 14, Math.PI, 0); c.fill();
    rr(c, x + 60, 438, 24, 36, 4); c.fillStyle = "#2b3350"; c.fill();
    rr(c, x + 54, 430, 36, 12, 4); c.fill();
    // Führerhaus
    rr(c, x - 115, 420, 88, 116, 10); c.fillStyle = "#e0484f"; c.fill();
    rr(c, x - 124, 410, 106, 16, 6); c.fillStyle = "#7a1f2b"; c.fill();
    rr(c, x - 105, 436, 68, 52, 9); c.fillStyle = "#bfe6ff"; c.fill();
    gesicht(c, x - 71, 462, 0.78, m.wach, t, wt);
    // Schienenräumer
    c.fillStyle = "#555c75";
    c.beginPath(); c.moveTo(x + 112, 545); c.lineTo(x + 132, 594); c.lineTo(x + 100, 594); c.closePath(); c.fill();
    // Räder
    var rot = m.wach ? wt * 7 : 0;
    var raeder = [[x - 78, 30], [x - 8, 24], [x + 52, 24]];
    raeder.forEach(function (r) {
      var cy = 600 - r[1];
      c.fillStyle = "#2b2f40"; kreis(c, r[0], cy, r[1]); c.fill();
      c.strokeStyle = "#e0484f"; c.lineWidth = 4; kreis(c, r[0], cy, r[1] - 4); c.stroke();
      c.strokeStyle = "#c9c9d9"; c.lineWidth = 3;
      for (var i = 0; i < 3; i++) {
        var a = rot + i * Math.PI / 3;
        c.beginPath(); c.moveTo(r[0] - Math.cos(a) * (r[1] - 6), cy - Math.sin(a) * (r[1] - 6)); c.lineTo(r[0] + Math.cos(a) * (r[1] - 6), cy + Math.sin(a) * (r[1] - 6)); c.stroke();
      }
    });
    // Kuppelstange
    var ox = Math.cos(rot) * 12, oy = Math.sin(rot) * 12;
    c.strokeStyle = "#c9c9d9"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 78 + ox, 570 + oy); c.lineTo(x + 52 + ox, 576 + oy); c.stroke();
    c.lineCap = "butt";
    // Sensor-Stiel
    c.strokeStyle = "#8b97bd"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(m.x - 70, 412); c.lineTo(m.x - 70, 420); c.stroke();
  }

  function rakete(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var hub = raketenHub(m);
    // Startrampe und Turm
    rr(c, x - 85, 585, 170, 15, 4); c.fillStyle = "#6c6f80"; c.fill();
    c.fillStyle = "#c0392b";
    c.fillRect(x - 104, 305, 4, 285); c.fillRect(x - 90, 305, 4, 285);
    c.strokeStyle = "#e8e8f0"; c.lineWidth = 3;
    for (var y = 310; y < 585; y += 24) { c.beginPath(); c.moveTo(x - 100, y); c.lineTo(x - 90, y + 24); c.stroke(); }
    c.fillStyle = "#8b97bd"; c.fillRect(x - 98, 278, 6, 30);
    if (!m.wach || hub < 5) { c.fillStyle = "#c0392b"; c.fillRect(x - 90, 360, 48, 6); }
    // Rauch am Boden
    if (m.wach) {
      for (var p = 0; p < 8; p++) {
        var ph = (wt * 0.9 + p * 0.125) % 1;
        var seite = p % 2 ? 1 : -1;
        c.fillStyle = "rgba(210,215,230," + (0.45 * (1 - ph)) + ")";
        kreis(c, x + seite * ph * 130, 585 - ph * 25, 14 + ph * 30); c.fill();
      }
    }
    c.save();
    c.translate(0, -hub);
    // Flammen
    if (m.wach) {
      var fl = 40 + Math.sin(t * 40) * 10 + Math.min(80, wt * 40);
      c.fillStyle = "#ff9f1c";
      c.beginPath(); c.moveTo(x - 22, 566); c.quadraticCurveTo(x, 566 + fl * 1.4, x + 22, 566); c.closePath(); c.fill();
      c.fillStyle = "#ffe066";
      c.beginPath(); c.moveTo(x - 12, 566); c.quadraticCurveTo(x, 566 + fl * 0.9, x + 12, 566); c.closePath(); c.fill();
    }
    // Flossen
    c.fillStyle = "#e0484f";
    c.beginPath(); c.moveTo(x - 40, 470); c.lineTo(x - 80, 572); c.lineTo(x - 40, 548); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + 40, 470); c.lineTo(x + 80, 572); c.lineTo(x + 40, 548); c.closePath(); c.fill();
    // Düse
    rr(c, x - 24, 546, 48, 22, 6); c.fillStyle = "#3b4566"; c.fill();
    // Rumpf
    c.beginPath();
    c.moveTo(x, 140);
    c.quadraticCurveTo(x + 46, 190, x + 44, 270);
    c.lineTo(x + 44, 552); c.lineTo(x - 44, 552); c.lineTo(x - 44, 270);
    c.quadraticCurveTo(x - 46, 190, x, 140);
    c.closePath();
    var g = c.createLinearGradient(x - 44, 0, x + 44, 0);
    g.addColorStop(0, "#c9d2ea"); g.addColorStop(0.4, "#ffffff"); g.addColorStop(1, "#9aa6c8");
    c.fillStyle = g; c.fill();
    // Nase
    c.save(); c.clip();
    c.fillStyle = "#e0484f"; c.fillRect(x - 50, 130, 100, 75);
    c.fillStyle = "#4cc9f0"; c.fillRect(x - 50, 470, 100, 14);
    c.restore();
    // Bullauge mit Gesicht
    c.fillStyle = "#8b97bd"; kreis(c, x, 330, 36); c.fill();
    c.fillStyle = "#bfe6ff"; kreis(c, x, 330, 29); c.fill();
    gesicht(c, x, 332, 0.78, m.wach, t, wt);
    c.restore();
  }

  function kanone(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    // Rohr
    var rueck = m.wach ? Math.max(0, Math.sin(wt * 8)) * 8 : 0;
    c.save();
    c.translate(x, 505);
    c.rotate(-0.85);
    rr(c, 10 - rueck, -22, 85, 44, 10);
    c.fillStyle = "#2ec4b6"; c.fill();
    c.fillStyle = "#1a8f85";
    c.fillRect(30 - rueck, -22, 10, 44);
    rr(c, 80 - rueck, -27, 18, 54, 6);
    c.fillStyle = "#ffd166"; c.fill();
    c.restore();
    // Sensor-Stiel
    c.strokeStyle = "#8b97bd"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x, 455); c.lineTo(x, 440); c.stroke();
    // Wagen
    rr(c, x - 64, 540, 128, 28, 8);
    c.fillStyle = "#8d5a3b"; c.fill();
    // Körper
    var g = c.createRadialGradient(x - 18, 485, 10, x, 505, 60);
    g.addColorStop(0, "#ff9ccc"); g.addColorStop(1, "#e0407f");
    c.fillStyle = g;
    kreis(c, x, 505, 54); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 6;
    c.beginPath(); c.arc(x, 505, 44, 3.6, 4.4); c.stroke();
    // Punkte
    c.fillStyle = "#ffd166"; kreis(c, x - 36, 530, 5); c.fill();
    c.fillStyle = "#7bdff2"; kreis(c, x + 34, 535, 5); c.fill();
    gesicht(c, x, 505, 1.15, m.wach, t, wt);
    // Räder
    var rot = m.wach ? t * 6 : 0;
    [x - 42, x + 42].forEach(function (wx) {
      c.fillStyle = "#3b3b4f"; kreis(c, wx, 578, 22); c.fill();
      c.fillStyle = "#c9c9d9"; kreis(c, wx, 578, 9); c.fill();
      c.strokeStyle = "#c9c9d9"; c.lineWidth = 3;
      for (var i = 0; i < 4; i++) {
        var a = rot + i * Math.PI / 2;
        c.beginPath(); c.moveTo(wx, 578); c.lineTo(wx + Math.cos(a) * 19, 578 + Math.sin(a) * 19); c.stroke();
      }
    });
  }

  function kran(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    // Fundament
    rr(c, x - 62, 568, 124, 32, 4); c.fillStyle = "#6c6f80"; c.fill();
    // Turm (Gitter)
    c.fillStyle = "#f4b400";
    c.fillRect(x - 22, 230, 6, 340); c.fillRect(x + 16, 230, 6, 340);
    c.strokeStyle = "#f4b400"; c.lineWidth = 4;
    for (var y = 240; y < 565; y += 36) {
      c.beginPath(); c.moveTo(x - 19, y); c.lineTo(x + 19, y + 36); c.moveTo(x + 19, y); c.lineTo(x - 19, y + 36); c.stroke();
    }
    // Ausleger
    var schwenk = m.wach ? Math.sin(wt * 1.8) : 0;
    c.fillStyle = "#f4b400";
    c.fillRect(x - 300, 118, 400, 10);
    c.strokeStyle = "#f4b400"; c.lineWidth = 3;
    for (var ax = x - 300; ax < x + 90; ax += 30) {
      c.beginPath(); c.moveTo(ax, 128); c.lineTo(ax + 15, 140); c.lineTo(ax + 30, 128); c.stroke();
    }
    c.fillRect(x - 300, 138, 390, 4);
    // Spitze mit Licht
    c.beginPath(); c.moveTo(x - 20, 118); c.lineTo(x, 70); c.lineTo(x + 20, 118); c.stroke();
    var blink = m.wach ? (Math.sin(t * 10) > 0) : (Math.sin(t * 1.2) > 0.6);
    c.fillStyle = blink ? "#ff4d4d" : "#5a2020";
    kreis(c, x, 68, 6); c.fill();
    if (blink) { c.fillStyle = "rgba(255,80,80,0.3)"; kreis(c, x, 68, 14); c.fill(); }
    // Gegengewicht
    rr(c, x + 60, 128, 40, 34, 4); c.fillStyle = "#555a6e"; c.fill();
    // Laufkatze + Haken
    var kx = x - 210 + schwenk * 60;
    var seil = 18 + (m.wach ? (0.5 + 0.5 * Math.sin(wt * 3)) * 22 : 0);
    c.fillStyle = "#444a60"; c.fillRect(kx - 14, 140, 28, 10);
    c.strokeStyle = "#ccc"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(kx, 150); c.lineTo(kx, 150 + seil); c.stroke();
    c.strokeStyle = "#aab"; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.arc(kx + 6, 158 + seil, 8, Math.PI, Math.PI * 0.2, true); c.stroke();
    c.lineCap = "butt";
    // Kabine
    rr(c, x - 55, 150, 110, 90, 14);
    var g = c.createLinearGradient(0, 150, 0, 240);
    g.addColorStop(0, "#ffd54a"); g.addColorStop(1, "#e09a00");
    c.fillStyle = g; c.fill();
    rr(c, x - 45, 160, 90, 58, 10);
    c.fillStyle = "#bfe6ff"; c.fill();
    gesicht(c, x, 188, 1.0, m.wach, t, wt);
    // Sensor-Arm
    c.strokeStyle = "#8b97bd"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x - 55, 200); c.lineTo(x - 70, 200); c.stroke();
  }

  function bagger(c, m, t) {
    var x = m.x, wt = m.wachT || 0;
    var grab = m.wach ? Math.sin(wt * 2.6) : -0.3;
    // Arm
    var px0 = x - 50, py0 = 515;
    var a1 = -2.35 + grab * 0.18;
    var ex = px0 + Math.cos(a1) * 95, ey = py0 + Math.sin(a1) * 95;
    var a2 = 1.9 + grab * 0.3;
    var sx = ex + Math.cos(a2) * 60, sy = ey + Math.sin(a2) * 60;
    c.lineCap = "round";
    c.strokeStyle = "#e07a10"; c.lineWidth = 16;
    c.beginPath(); c.moveTo(px0, py0); c.lineTo(ex, ey); c.stroke();
    c.lineWidth = 12;
    c.beginPath(); c.moveTo(ex, ey); c.lineTo(sx, sy); c.stroke();
    c.lineCap = "butt";
    c.fillStyle = "#444"; kreis(c, ex, ey, 6); c.fill();
    // Schaufel
    c.save(); c.translate(sx, sy); c.rotate(a2 - 0.5 + grab * 0.5);
    c.fillStyle = "#8e98a8";
    c.beginPath(); c.moveTo(-6, -14); c.lineTo(28, -14); c.lineTo(32, 14); c.quadraticCurveTo(10, 24, -6, 10); c.closePath(); c.fill();
    c.fillStyle = "#6a7282";
    for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(30, -12 + i * 9); c.lineTo(38, -8 + i * 9); c.lineTo(31, -4 + i * 9); c.fill(); }
    c.restore();
    // Ketten
    rr(c, x - 82, 566, 164, 34, 17); c.fillStyle = "#2d2f3a"; c.fill();
    var kr = m.wach ? (wt * 40) % 20 : 0;
    c.fillStyle = "#4a4e60";
    for (var k = -70 + kr; k < 75; k += 20) { c.fillRect(x + k, 566, 8, 5); c.fillRect(x + k, 595, 8, 5); }
    [x - 62, x - 20, x + 20, x + 62].forEach(function (wx) {
      c.fillStyle = "#6a6f85"; kreis(c, wx, 583, 11); c.fill();
      c.fillStyle = "#2d2f3a"; kreis(c, wx, 583, 4); c.fill();
    });
    // Körper
    rr(c, x - 72, 505, 144, 62, 12);
    var g = c.createLinearGradient(0, 505, 0, 567);
    g.addColorStop(0, "#ffa94d"); g.addColorStop(1, "#e06a00");
    c.fillStyle = g; c.fill();
    c.fillStyle = "#222"; c.fillRect(x - 60, 548, 40, 6);
    // Auspuff + Rauch
    c.fillStyle = "#555"; c.fillRect(x + 50, 470, 10, 36);
    if (m.wach) {
      for (var p = 0; p < 4; p++) {
        var ph = (wt * 1.2 + p * 0.25) % 1;
        c.fillStyle = "rgba(180,180,200," + (0.4 * (1 - ph)) + ")";
        kreis(c, x + 55 + ph * 20, 465 - ph * 70, 6 + ph * 14); c.fill();
      }
    }
    // Kabine
    rr(c, x - 20, 425, 75, 82, 12);
    c.fillStyle = "#ff9a2e"; c.fill();
    rr(c, x - 12, 433, 59, 50, 9);
    c.fillStyle = "#bfe6ff"; c.fill();
    gesicht(c, x + 17, 458, 0.82, m.wach, t, wt);
    // Warnlicht
    var blink = m.wach && Math.sin(t * 9) > 0;
    c.fillStyle = blink ? "#ffdd33" : "#7a6a20";
    rr(c, x + 7, 413, 20, 12, 5); c.fill();
    if (blink) { c.fillStyle = "rgba(255,230,80,0.3)"; kreis(c, x + 17, 418, 18); c.fill(); }
  }

  // ------------------------------------------------------------ Objekte
  function halter(c, x, y) {
    c.fillStyle = "#2c3350";
    c.beginPath();
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); }
    c.closePath(); c.fill();
  }

  // Kristall: lässt die Hälfte durch und spiegelt die andere Hälfte
  function kristall(c, o, t) {
    var a = o.winkelAnzeige * Math.PI / 180;
    var L = o.laenge || 96;
    halter(c, o.x, o.y);
    c.save();
    c.translate(o.x, o.y);
    c.rotate(a);
    c.beginPath();
    c.moveTo(-L / 2 - 6, 0); c.lineTo(-L / 2 + 10, -11); c.lineTo(L / 2 - 10, -11);
    c.lineTo(L / 2 + 6, 0); c.lineTo(L / 2 - 10, 11); c.lineTo(-L / 2 + 10, 11); c.closePath();
    var g = c.createLinearGradient(0, -11, 0, 11);
    g.addColorStop(0, "rgba(255,190,255,0.9)"); g.addColorStop(0.5, "rgba(150,240,255,0.75)"); g.addColorStop(1, "rgba(200,170,255,0.9)");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-L / 2 + 10, -11); c.lineTo(-L / 4, 0); c.lineTo(-L / 2 + 10, 11);
    c.moveTo(L / 2 - 10, -11); c.lineTo(L / 4, 0); c.lineTo(L / 2 - 10, 11);
    c.moveTo(-L / 4, 0); c.lineTo(L / 4, 0); c.stroke();
    var fx = ((t * 0.5) % 1) * L - L / 2;
    c.fillStyle = "rgba(255,255,255,0.8)";
    symbol(c, "stern", fx, -4, 4, "#ffffff", null);
    c.restore();
    c.fillStyle = "#ffd6ff"; kreis(c, o.x, o.y, 6); c.fill();
    c.fillStyle = "#8a5fbf"; kreis(c, o.x, o.y, 2.5); c.fill();
  }

  function spiegel(c, o, t) {
    if (o.halb) return kristall(c, o, t || 0);
    var a = o.winkelAnzeige * Math.PI / 180;
    var L = o.laenge || 96;
    halter(c, o.x, o.y);
    c.save();
    c.translate(o.x, o.y);
    c.rotate(a);
    rr(c, -L / 2 - 4, -8, L + 8, 16, 7);
    c.fillStyle = "#59647f"; c.fill();
    var g = c.createLinearGradient(0, -6, 0, 6);
    g.addColorStop(0, "#f4fbff"); g.addColorStop(0.5, "#9fd8ff"); g.addColorStop(1, "#e6f6ff");
    rr(c, -L / 2, -5, L, 10, 5);
    c.fillStyle = g; c.fill();
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.fillRect(-L / 2 + 10, -3, 18, 2);
    c.fillRect(L / 2 - 30, -3, 8, 2);
    c.restore();
    c.fillStyle = "#c9d2ea"; kreis(c, o.x, o.y, 6); c.fill();
    c.fillStyle = "#59647f"; kreis(c, o.x, o.y, 2.5); c.fill();
  }

  function kiste(c, o, t, thema) {
    var s = o.groesse || 80;
    var x = o.ax - s / 2, y = o.ay - s / 2;
    c.save();
    c.translate(o.ax, o.ay);
    c.rotate(o.wackel || 0);
    c.translate(-o.ax, -o.ay);
    if (thema === "weltraum") {
      // Metallkiste mit Warnstreifen
      rr(c, x, y, s, s, 8);
      var mg = c.createLinearGradient(x, y, x + s, y + s);
      mg.addColorStop(0, "#c9d2ea"); mg.addColorStop(1, "#6c7699");
      c.fillStyle = mg; c.fill();
      c.strokeStyle = "#3b4566"; c.lineWidth = 4; c.stroke();
      c.save(); rr(c, x + 6, y + s * 0.38, s - 12, s * 0.24, 3); c.clip();
      c.fillStyle = "#ffd21f"; c.fillRect(x, y + s * 0.38, s, s * 0.24);
      c.fillStyle = "#2a2d40";
      for (var sx = x - 20; sx < x + s; sx += 18) { c.beginPath(); c.moveTo(sx, y + s * 0.62); c.lineTo(sx + 9, y + s * 0.62); c.lineTo(sx + 21, y + s * 0.38); c.lineTo(sx + 12, y + s * 0.38); c.closePath(); c.fill(); }
      c.restore();
      c.fillStyle = "#3b4566";
      [[x + 10, y + 10], [x + s - 10, y + 10], [x + 10, y + s - 10], [x + s - 10, y + s - 10]].forEach(function (p) { kreis(c, p[0], p[1], 4); c.fill(); });
      c.restore();
      return;
    }
    if (thema === "unterwasser") {
      // Steinblock mit Muschel und Algen
      c.beginPath();
      c.moveTo(x + 8, y); c.lineTo(x + s - 6, y + 3); c.lineTo(x + s, y + s * 0.45); c.lineTo(x + s - 3, y + s);
      c.lineTo(x + 4, y + s); c.lineTo(x, y + s * 0.5); c.closePath();
      var sg = c.createLinearGradient(x, y, x + s, y + s);
      sg.addColorStop(0, "#9aa3ad"); sg.addColorStop(1, "#59636e");
      c.fillStyle = sg; c.fill();
      c.strokeStyle = "#3d454e"; c.lineWidth = 4; c.stroke();
      c.strokeStyle = "rgba(40,45,55,0.5)"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x + s * 0.2, y + s * 0.3); c.lineTo(x + s * 0.45, y + s * 0.42); c.lineTo(x + s * 0.4, y + s * 0.7); c.stroke();
      c.fillStyle = "#3fa96a";
      c.beginPath(); c.ellipse(x + s * 0.5, y + 4, s * 0.45, 7, 0, 0, TAU); c.fill();
      c.fillStyle = "#f3b9c4";
      c.beginPath(); c.arc(x + s * 0.72, y + s * 0.75, 9, Math.PI, TAU); c.closePath(); c.fill();
      c.restore();
      return;
    }
    rr(c, x, y, s, s, 6);
    c.fillStyle = "#b07a45"; c.fill();
    c.strokeStyle = "#7a4f2a"; c.lineWidth = 6;
    rr(c, x + 3, y + 3, s - 6, s - 6, 4); c.stroke();
    c.lineWidth = 7;
    c.beginPath(); c.moveTo(x + 8, y + 8); c.lineTo(x + s - 8, y + s - 8); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.15)"; c.lineWidth = 2;
    for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 6, y + i * s / 4); c.lineTo(x + s - 6, y + i * s / 4); c.stroke(); }
    c.fillStyle = "#d9d9e6";
    [[x + 9, y + 9], [x + s - 9, y + 9], [x + 9, y + s - 9], [x + s - 9, y + s - 9]].forEach(function (p) { kreis(c, p[0], p[1], 3); c.fill(); });
    c.restore();
  }

  // Portal: Strahl geht hinein und kommt beim Partner wieder heraus
  var PORTAL_FARBEN = ["#ff9f1c", "#b388ff", "#06d6a0"];
  function portal(c, x, y, i, t) {
    var f = PORTAL_FARBEN[i % PORTAL_FARBEN.length];
    c.save();
    var g = c.createRadialGradient(x, y, 2, x, y, 30);
    g.addColorStop(0, "#10061f"); g.addColorStop(0.7, aufhellen(f, -0.55)); g.addColorStop(1, f);
    c.fillStyle = g; kreis(c, x, y, 28); c.fill();
    c.strokeStyle = f; c.lineWidth = 4;
    for (var k = 0; k < 3; k++) {
      var a = t * 2.5 + k * TAU / 3;
      c.beginPath(); c.arc(x, y, 18 - k * 4, a, a + 2.2); c.stroke();
    }
    c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4);
    c.lineWidth = 3;
    kreis(c, x, y, 33); c.stroke();
    c.restore();
  }

  function hausKnopf(c, x, y, farbe) {
    c.save();
    kreis(c, x, y, 26);
    c.fillStyle = "rgba(20,24,40,0.8)"; c.fill();
    c.strokeStyle = farbe || "#c9d2ea"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.moveTo(x - 14, y - 1); c.lineTo(x, y - 14); c.lineTo(x + 14, y - 1); c.closePath(); c.fill();
    c.fillRect(x - 10, y - 2, 20, 14);
    c.fillStyle = farbe || "#c9d2ea"; c.fillRect(x - 3, y + 3, 6, 9);
    c.restore();
  }

  // Helm der eingebauten Figuren im Weltraum und unter Wasser
  var aktThema = "werkstatt";
  function setzeThema(t) { aktThema = t || "werkstatt"; }
  function helm(c, t) {
    if (aktThema === "werkstatt") return;
    c.save();
    c.fillStyle = aktThema === "weltraum" ? "rgba(200,230,255,0.18)" : "rgba(150,230,255,0.15)";
    kreis(c, 0, -100, 33); c.fill();
    c.strokeStyle = aktThema === "weltraum" ? "#e6ecff" : "#ffd23f"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(255,255,255,0.55)";
    c.beginPath(); c.ellipse(-16, -114, 5, 11, 0.6, 0, TAU); c.fill();
    c.fillStyle = aktThema === "weltraum" ? "#c9d2ea" : "#ffd23f";
    rr(c, -24, -72, 48, 8, 4); c.fill();
    if (aktThema === "unterwasser") {
      var p = (t * 0.7) % 1;
      c.strokeStyle = "rgba(220,245,255," + (0.8 * (1 - p)) + ")"; c.lineWidth = 1.5;
      kreis(c, 26 + Math.sin(p * 9) * 3, -120 - p * 60, 3 + p * 2); c.stroke();
    } else {
      c.strokeStyle = "#c9d2ea"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(18, -126); c.lineTo(24, -142); c.stroke();
      c.fillStyle = Math.sin(t * 5) > 0 ? "#ff5d73" : "#7a2b3a"; kreis(c, 24, -144, 3.5); c.fill();
    }
    c.restore();
  }

  // ------------------------------------------------------------ Papas Steine
  // Größe 1–3: kleiner, mittlerer und großer Stein
  function steinRadius(g) { return g > 0 ? 7 + g * 5 : 0; }

  // runder Stein; glow = Farbname, wenn der Laser hindurchleuchtet
  function steinKugel(c, x, y, r, rot, glow) {
    if (r <= 0) return;
    c.save();
    c.translate(x, y);
    if (glow) {
      c.save(); c.globalCompositeOperation = "lighter";
      var gg = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.2);
      gg.addColorStop(0, farbeHex(glow)); gg.addColorStop(1, "rgba(0,0,0,0)");
      c.globalAlpha = 0.55; c.fillStyle = gg; kreis(c, 0, 0, r * 2.2); c.fill();
      c.restore();
    }
    c.rotate(rot || 0);
    var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#d9d6cf"); g.addColorStop(0.6, "#9a958c"); g.addColorStop(1, "#5f5b55");
    c.fillStyle = g;
    c.beginPath();
    for (var i = 0; i < 9; i++) {
      var a = i * TAU / 9, rr2 = r * (0.9 + 0.1 * Math.sin(i * 2.7));
      if (i) c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); else c.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
    }
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(40,36,32,0.5)"; c.lineWidth = Math.max(1, r * 0.12); c.stroke();
    c.fillStyle = "rgba(60,55,50,0.45)";
    kreis(c, r * 0.3, r * 0.25, r * 0.18); c.fill();
    kreis(c, -r * 0.3, r * 0.35, r * 0.12); c.fill();
    c.fillStyle = "rgba(255,255,255,0.55)";
    kreis(c, -r * 0.35, -r * 0.4, r * 0.18); c.fill();
    if (glow) {
      c.fillStyle = farbeHex(glow); c.globalAlpha = 0.35;
      kreis(c, 0, 0, r * 0.95); c.fill();
    }
    c.restore();
  }

  // Abzeichen: "braucht einen so dicken Strahl" – Stein in der passenden Größe und Punkte
  function staerkeAbzeichen(c, x, y, n) {
    if (!n) return;
    c.save();
    kreis(c, x, y, 17);
    c.fillStyle = "#f3ecdc"; c.fill();
    c.strokeStyle = "#5f5b55"; c.lineWidth = 3; c.stroke();
    steinKugel(c, x, y - 3, 3 + n * 2.2, 0, null);
    c.fillStyle = "#5f5b55";
    for (var i = 0; i < n; i++) { kreis(c, x - (n - 1) * 4 + i * 8, y + 11, 2.2); c.fill(); }
    c.restore();
  }

  // Papas Steinhalter: ein Ring auf einem Ständer, in dem der Stein im Strahl schwebt
  function steinHalter(c, o, t, glow) {
    var x = o.x, y = o.y;
    c.save();
    c.translate(x, y);
    c.rotate(o.wackel || 0);
    // Ständer
    halter(c, 0, 40);
    c.fillStyle = "#59647f"; c.fillRect(-5, 26, 10, 14);
    // Ring
    c.strokeStyle = "#3b4566"; c.lineWidth = 9;
    kreis(c, 0, 0, 28); c.stroke();
    c.strokeStyle = "#c9a96e"; c.lineWidth = 5;
    kreis(c, 0, 0, 28); c.stroke();
    // Klammern
    c.fillStyle = "#8b97bd";
    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(function (a) {
      c.save(); c.rotate(a + Math.PI / 4); rr(c, 22, -4, 12, 8, 3); c.fill(); c.restore();
    });
    // leere Plätze für die drei Größen
    for (var i = 1; i <= 3; i++) {
      var a = Math.PI / 2 + (i - 2) * 0.45;
      c.fillStyle = i <= o.groesse ? "#ffd166" : "rgba(255,255,255,0.25)";
      kreis(c, Math.cos(a) * 40, Math.sin(a) * 40 - 2, 3.5); c.fill();
    }
    c.restore();
    // Stein (hüpft kurz beim Landen)
    if (o.wirk > 0) {
      var hopp = o.landT > 0 ? Math.sin(o.landT / 0.35 * Math.PI) * 6 : 0;
      steinKugel(c, x, y - hopp, steinRadius(o.wirk), 0.3, glow);
    }
  }

  // Felsbrocken: hält den Strahl auf, ein dicker Strahl sprengt ihn
  function fels(c, f, t, thema) {
    var x = f.x + (f.zittern ? Math.sin(t * 50) * 2.5 * f.zittern : 0), y = f.y, r = f.r;
    c.save();
    var g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.2, x, y, r * 1.1);
    if (thema === "weltraum") { g.addColorStop(0, "#9b8fb8"); g.addColorStop(1, "#4a3f66"); }
    else if (thema === "unterwasser") { g.addColorStop(0, "#8aa39a"); g.addColorStop(1, "#3f5550"); }
    else { g.addColorStop(0, "#a8927a"); g.addColorStop(1, "#5a4636"); }
    c.fillStyle = g;
    c.beginPath();
    var ecken = [[-1, -0.35], [-0.55, -0.95], [0.25, -1], [0.95, -0.45], [1, 0.4], [0.5, 0.95], [-0.45, 1], [-1, 0.45]];
    ecken.forEach(function (p, i) { if (i) c.lineTo(x + p[0] * r, y + p[1] * r); else c.moveTo(x + p[0] * r, y + p[1] * r); });
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(30,24,20,0.6)"; c.lineWidth = 3; c.stroke();
    // Risse, die mit der Hitze wachsen
    var h = f.hitze || 0;
    c.strokeStyle = h > 0 ? "rgba(255," + Math.round(200 - h * 120) + ",60," + (0.5 + h * 0.5) + ")" : "rgba(30,24,20,0.45)";
    c.lineWidth = 2 + h * 2;
    c.beginPath();
    c.moveTo(x - r * 0.2, y - r * 0.9); c.lineTo(x, y - r * 0.2); c.lineTo(x - r * 0.4, y + r * 0.3);
    c.moveTo(x, y - r * 0.2); c.lineTo(x + r * 0.5, y + r * (0.1 + h * 0.5));
    if (h > 0.4) { c.moveTo(x - r * 0.4, y + r * 0.3); c.lineTo(x - r * 0.2, y + r * 0.9); }
    c.stroke();
    if (h > 0) {
      c.globalCompositeOperation = "lighter";
      var hg = c.createRadialGradient(x, y, 2, x, y, r * 1.3);
      hg.addColorStop(0, "rgba(255,160,60," + (h * 0.7) + ")"); hg.addColorStop(1, "rgba(255,80,0,0)");
      c.fillStyle = hg; kreis(c, x, y, r * 1.3); c.fill();
      c.globalCompositeOperation = "source-over";
    }
    c.restore();
    staerkeAbzeichen(c, f.x + r * 0.85, f.y - r * 0.95, f.staerke);
  }

  function farbrad(c, o, t) {
    var r = o.radius || 30;
    var name = LW.CONFIG.farbReihenfolge[o.farbIndex];
    var hex = farbeHex(name);
    halter(c, o.x, o.y + r + 6);
    c.fillStyle = "#59647f";
    c.fillRect(o.x - 5, o.y + r - 6, 10, 14);
    // Farbpunkte rundherum
    var n = LW.CONFIG.farbReihenfolge.length;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i - o.farbAnzeige) * TAU / n;
      var fx = o.x + Math.cos(a) * (r + 15), fy = o.y + Math.sin(a) * (r + 15);
      c.fillStyle = farbeHex(LW.CONFIG.farbReihenfolge[i]);
      kreis(c, fx, fy, i === o.farbIndex ? 7 : 5); c.fill();
    }
    // Glaslinse
    c.save();
    c.globalAlpha = 0.85;
    var g = c.createRadialGradient(o.x - 8, o.y - 8, 3, o.x, o.y, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, hex); g.addColorStop(1, aufhellen(hex, -0.45));
    c.fillStyle = g;
    kreis(c, o.x, o.y, r); c.fill();
    c.restore();
    c.strokeStyle = "#c9d2ea"; c.lineWidth = 4;
    kreis(c, o.x, o.y, r); c.stroke();
    symbol(c, symbolName(name), o.x, o.y, r * 0.5, "#ffffff", aufhellen(hex, -0.5));
  }

  function laserKanone(c, l, t, farbe) {
    c.save();
    c.translate(l.x, l.y);
    c.rotate(l.winkel * Math.PI / 180);
    // Wandhalter
    c.fillStyle = "#2c3350"; c.fillRect(-30, -6, 20, 40);
    rr(c, -38, -24, 66, 48, 12);
    var g = c.createLinearGradient(0, -24, 0, 24);
    g.addColorStop(0, "#5b6a96"); g.addColorStop(1, "#2c3554");
    c.fillStyle = g; c.fill();
    c.fillStyle = "#1b2036"; c.fillRect(26, -11, 14, 22);
    c.fillStyle = farbeHex(farbe);
    kreis(c, 40, 0, 6); c.fill();
    // Lämpchen
    c.fillStyle = Math.sin(t * 4) > 0 ? "#7dff9e" : "#2f6a40";
    kreis(c, -22, -10, 4); c.fill();
    c.fillStyle = "#ffd166"; kreis(c, -10, -10, 4); c.fill();
    c.restore();
  }

  function regal(c, d) {
    var b = d.breite || 120;
    rr(c, d.x - b / 2, d.y, b, 12, 3);
    c.fillStyle = "#6b4c36"; c.fill();
    c.fillStyle = "#3b4566";
    c.beginPath(); c.moveTo(d.x - b / 2 + 12, d.y + 12); c.lineTo(d.x - b / 2 + 12, d.y + 40); c.lineTo(d.x - b / 2 + 40, d.y + 12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(d.x + b / 2 - 12, d.y + 12); c.lineTo(d.x + b / 2 - 12, d.y + 40); c.lineTo(d.x + b / 2 - 40, d.y + 12); c.closePath(); c.fill();
  }

  function seil(c, s, t, kugel) {
    var hex = farbeHex(s.farbe);
    // Deckenhaken
    c.fillStyle = "#59647f"; c.fillRect(s.x - 14, s.y1 - 6, 28, 8);
    c.lineCap = "round";
    function strang(y1, y2, wack) {
      c.strokeStyle = aufhellen(hex, -0.35); c.lineWidth = 8;
      c.beginPath(); c.moveTo(s.x, y1); c.quadraticCurveTo(s.x + wack, (y1 + y2) / 2, s.x, y2); c.stroke();
      c.strokeStyle = hex; c.lineWidth = 5;
      c.beginPath(); c.moveTo(s.x, y1); c.quadraticCurveTo(s.x + wack, (y1 + y2) / 2, s.x, y2); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1.5;
      for (var y = y1 + 6; y < y2 - 2; y += 9) { c.beginPath(); c.moveTo(s.x - 3, y); c.lineTo(s.x + 3, y + 5); c.stroke(); }
    }
    var wack = Math.sin(t * 1.3) * 2 + (s.zittern || 0) * Math.sin(t * 40) * 3;
    if (!s.durch) {
      strang(s.y1, s.y2, wack);
      // Schild mit Symbol
      var sy = s.y1 + 30;
      rr(c, s.x + 10, sy - 16, 34, 32, 8);
      c.fillStyle = "#f3ecdc"; c.fill();
      c.strokeStyle = hex; c.lineWidth = 3; c.stroke();
      symbol(c, symbolName(s.farbe), s.x + 27, sy, 10, hex, aufhellen(hex, -0.5));
      if (s.staerke) staerkeAbzeichen(c, s.x + 27, sy + 40, s.staerke);
      // Glut
      if (s.brand > 0) {
        var gy = s.brandY || (s.y1 + s.y2) / 2;
        var gl = c.createRadialGradient(s.x, gy, 1, s.x, gy, 14 + s.brand * 14);
        gl.addColorStop(0, "rgba(255,255,200,0.95)");
        gl.addColorStop(0.4, "rgba(255,140,40,0.7)");
        gl.addColorStop(1, "rgba(255,60,0,0)");
        c.fillStyle = gl; kreis(c, s.x, gy, 14 + s.brand * 14); c.fill();
      }
    } else {
      var oben = (s.brandY || (s.y1 + s.y2) / 2) - Math.min(30, s.durchT * 60);
      strang(s.y1, Math.max(s.y1 + 8, oben), wack * 2);
      c.fillStyle = "rgba(255,140,40," + Math.max(0, 1 - s.durchT) + ")";
      kreis(c, s.x, Math.max(s.y1 + 8, oben), 4); c.fill();
      // Rest am Ball
      if (kugel) {
        c.strokeStyle = hex; c.lineWidth = 5;
        var ka = kugel.angle;
        c.beginPath();
        c.moveTo(kugel.position.x + Math.sin(ka) * 20, kugel.position.y - Math.cos(ka) * 20);
        c.lineTo(kugel.position.x + Math.sin(ka) * 34, kugel.position.y - Math.cos(ka) * 34);
        c.stroke();
      }
    }
    c.lineCap = "butt";
  }

  var DOMINO_FARBEN = ["#ff5d73", "#ffd166", "#06d6a0", "#4cc9f0", "#b388ff", "#ff9f1c"];

  function physik(c, ph, t, knopfZiel) {
    if (!ph) return;
    ph.rampen.forEach(function (b) {
      c.beginPath();
      b.vertices.forEach(function (v, i) { if (i) c.lineTo(v.x, v.y); else c.moveTo(v.x, v.y); });
      c.closePath();
      c.fillStyle = "#9a6b43"; c.fill();
      c.strokeStyle = "#6b4528"; c.lineWidth = 3; c.stroke();
    });
    // Rampen-Stützen
    ph.rampen.forEach(function (b) {
      var v = b.vertices;
      for (var f = 0.25; f < 0.9; f += 0.35) {
        var x = v[3].x + (v[2].x - v[3].x) * f, y = v[3].y + (v[2].y - v[3].y) * f;
        c.fillStyle = "#4a3426"; c.fillRect(x - 4, y, 8, BODEN - y);
      }
    });
    if (ph.knopf) {
      var k = ph.knopf;
      // Kabel zur Maschine
      if (knopfZiel) {
        c.strokeStyle = k.gedrueckt ? "#7dff9e" : "#3a4466"; c.lineWidth = 5;
        c.beginPath(); c.moveTo(k.x + k.breite / 2, BODEN - 6); c.quadraticCurveTo((k.x + knopfZiel.x) / 2, BODEN + 6, knopfZiel.x, knopfZiel.y); c.stroke();
        if (k.gedrueckt) {
          var p = (t * 2) % 1;
          c.fillStyle = "#d6ffe0";
          kreis(c, k.x + k.breite / 2 + (knopfZiel.x - k.x - k.breite / 2) * p, BODEN - 2 + (knopfZiel.y - BODEN) * p * p, 5); c.fill();
        }
      }
      rr(c, k.x - k.breite / 2 - 8, BODEN - 18, k.breite + 16, 18, 4);
      c.fillStyle = "#4b5270"; c.fill();
      var kp = k.kappe.position;
      rr(c, kp.x - k.breite / 2, kp.y - 7, k.breite, 16, 7);
      var g = c.createLinearGradient(0, kp.y - 7, 0, kp.y + 9);
      g.addColorStop(0, k.gedrueckt ? "#7dff9e" : "#ff6b6b"); g.addColorStop(1, k.gedrueckt ? "#1fa34a" : "#c0262f");
      c.fillStyle = g; c.fill();
      if (!k.gedrueckt) {
        var pl = 0.5 + 0.5 * Math.sin(t * 3);
        c.fillStyle = "rgba(255,120,120," + (0.15 + pl * 0.2) + ")";
        c.beginPath(); c.ellipse(kp.x, kp.y - 4, k.breite * 0.7, 16, 0, Math.PI, 0); c.fill();
      }
    }
    ph.dominos.forEach(function (b, i) {
      c.save();
      c.translate(b.position.x, b.position.y);
      c.rotate(b.angle);
      rr(c, -7, -40, 14, 80, 4);
      c.fillStyle = DOMINO_FARBEN[i % DOMINO_FARBEN.length]; c.fill();
      c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2; c.stroke();
      c.fillStyle = "rgba(255,255,255,0.85)";
      kreis(c, 0, -22, 3); c.fill(); kreis(c, 0, 0, 3); c.fill(); kreis(c, 0, 22, 3); c.fill();
      c.restore();
    });
    Object.keys(ph.kugeln).forEach(function (id) {
      var b = ph.kugeln[id];
      var r = b.circleRadius;
      var x = b.position.x, y = b.position.y;
      var g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.3, "#c3cde6"); g.addColorStop(1, "#4b5680");
      c.fillStyle = g; kreis(c, x, y, r); c.fill();
      c.strokeStyle = "rgba(60,70,110,0.8)"; c.lineWidth = 3;
      c.beginPath(); c.arc(x, y, r * 0.65, b.angle, b.angle + 1.6); c.stroke();
    });
  }

  // ------------------------------------------------------------ Laserstrahl
  // je dicker Papas Stein, desto dicker der Strahl
  function dickeFaktor(staerke) { return 1 + (staerke || 0) * 0.65; }

  function strahl(c, s, t) {
    if (!s) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    var flacker = 1 + Math.sin(t * 37) * 0.08 + Math.sin(t * 23) * 0.05;
    s.segmente.forEach(function (sg) {
      var hex = farbeHex(sg.farbe);
      var dick = dickeFaktor(sg.staerke);
      c.strokeStyle = hex;
      [[26, 0.08], [14, 0.18], [7, 0.55]].forEach(function (p) {
        c.globalAlpha = p[1];
        c.lineWidth = p[0] * flacker * dick;
        c.beginPath(); c.moveTo(sg.x1, sg.y1); c.lineTo(sg.x2, sg.y2); c.stroke();
      });
      c.globalAlpha = 0.95;
      c.strokeStyle = aufhellen(hex, 0.75);
      c.lineWidth = 2.6 * (1 + (sg.staerke || 0) * 0.6);
      c.beginPath(); c.moveTo(sg.x1, sg.y1); c.lineTo(sg.x2, sg.y2); c.stroke();
    });
    c.globalAlpha = 1;
    // Lichtpunkte an Spiegeln und am Ende
    function blitz(x, y, hex, r) {
      var g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.3, hex);
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; kreis(c, x, y, r); c.fill();
    }
    s.reflexe.forEach(function (r) {
      if (r.stein) return;
      blitz(r.x, r.y, farbeHex(r.farbe || (s.segmente[0] && s.segmente[0].farbe)), (r.portal ? 12 : 16) * flacker * dickeFaktor(r.staerke));
    });
    if (s.treffer) {
      s.treffer.forEach(function (h) { blitz(h.x, h.y, farbeHex(h.farbe), (22 * flacker + Math.sin(t * 15) * 3) * dickeFaktor(h.staerke)); });
    } else {
      var letzte = s.segmente[s.segmente.length - 1];
      if (letzte) blitz(letzte.x2, letzte.y2, farbeHex(letzte.farbe), 22 * flacker + Math.sin(t * 15) * 3);
    }
    c.restore();

    // wandernde Farbsymbole entlang des Strahls
    var abstand = 120, versatz = (t * 110) % abstand, lauf = 0;
    c.save();
    s.segmente.forEach(function (sg) {
      var len = Math.hypot(sg.x2 - sg.x1, sg.y2 - sg.y1);
      var start = (abstand - ((lauf - versatz) % abstand + abstand) % abstand) % abstand;
      for (var d = start; d < len - 8; d += abstand) {
        if (d < 8) continue;
        var f = d / len;
        var hex = farbeHex(sg.farbe);
        symbol(c, symbolName(sg.farbe), sg.x1 + (sg.x2 - sg.x1) * f, sg.y1 + (sg.y2 - sg.y1) * f, 8 * (1 + (sg.staerke || 0) * 0.3), "#ffffff", hex);
      }
      lauf += len;
    });
    c.restore();
  }

  // ------------------------------------------------------------ Figuren
  function kraftIcon(c, kraft, x, y, s) {
    kraft = Array.isArray(kraft) ? kraft[0] : kraft;
    c.save();
    c.translate(x, y);
    if (kraft === "spiegel") {
      c.rotate(-0.6);
      rr(c, -10 * s, -3 * s, 20 * s, 6 * s, 3 * s);
      c.fillStyle = "#e6f6ff"; c.fill();
      c.strokeStyle = "#59647f"; c.lineWidth = 1.5; c.stroke();
    } else if (kraft === "kiste") {
      // Hantel
      c.fillStyle = "#2b2b3a";
      c.fillRect(-9 * s, -1.5 * s, 18 * s, 3 * s);
      rr(c, -12 * s, -6 * s, 5 * s, 12 * s, 1.5 * s); c.fill();
      rr(c, 7 * s, -6 * s, 5 * s, 12 * s, 1.5 * s); c.fill();
    } else if (kraft === "stein") {
      c.restore();
      steinKugel(c, x, y, 8 * s, 0.4, null);
      return;
    } else if (kraft === "farbrad") {
      var fs = ["#ff3344", "#ffd21f", "#33ff77", "#3aa8ff"];
      for (var i = 0; i < 4; i++) {
        c.fillStyle = fs[i];
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 8 * s, i * Math.PI / 2, (i + 1) * Math.PI / 2); c.closePath(); c.fill();
      }
    }
    c.restore();
  }

  function figurZeichnung(c, f, cfg, t) {
    var stark = cfg.aussehen === "stark";
    var papa = cfg.aussehen === "papa";
    var hautF = cfg.haut || "#f2c29b";
    var shirt = cfg.farbe || "#4fc3f7";
    var dir = f.richtung || 1;
    var walk = f.laufen ? Math.sin(f.schrittPhase) : 0;
    var armsUp = f.armeHoch || 0;

    // Beine
    c.lineCap = "round";
    c.strokeStyle = "#2d3a66"; c.lineWidth = stark ? 12 : 10;
    c.beginPath(); c.moveTo(-8, -34); c.lineTo(-8 + walk * 10, -3); c.stroke();
    c.beginPath(); c.moveTo(8, -34); c.lineTo(8 - walk * 10, -3); c.stroke();
    c.fillStyle = "#222";
    c.beginPath(); c.ellipse(-8 + walk * 10 + dir * 3, -2, 9, 5, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(8 - walk * 10 + dir * 3, -2, 9, 5, 0, 0, TAU); c.fill();

    // Arme (hinten)
    var tw = stark ? 23 : papa ? 21 : 18;
    function arm(seite) {
      var schw = f.laufen ? -seite * walk * 0.6 : 0;
      var winkelUnten = Math.PI / 2 + seite * 0.35 + schw;
      var winkelOben = -Math.PI / 2 + seite * 0.45 + Math.sin(t * 8 + seite) * 0.15 * armsUp;
      var a = winkelUnten + (winkelOben - winkelUnten) * armsUp;
      if (f.zeigen && seite === dir) a = -0.2 * dir + (dir < 0 ? Math.PI : 0);
      // Papa wirft: Arm holt hinten oben aus und schwingt nach vorn
      var wurf = f.wurfT > 0 && seite === dir;
      if (wurf) {
        var p = 1 - f.wurfT / 0.4;
        var w = -2.7 + p * 2.4;
        a = dir > 0 ? w : Math.PI - w;
      }
      var sx = seite * tw, sy = -68;
      var len = stark ? 30 : 28;
      var hx = sx + Math.cos(a) * len, hy = sy + Math.sin(a) * len;
      c.strokeStyle = shirt; c.lineWidth = stark ? 14 : 9;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
      if (stark) {
        c.fillStyle = hautF;
        kreis(c, sx + Math.cos(a) * 16, sy + Math.sin(a) * 16, 8); c.fill();
      }
      c.fillStyle = hautF;
      kreis(c, hx, hy, stark ? 8 : 6); c.fill();
      if (wurf && f.wurfT > 0.3) steinKugel(c, hx, hy - 4, 7, 0, null);
    }
    arm(-1); arm(1);

    // Körper
    rr(c, -tw, -76, tw * 2, 44, 12);
    c.fillStyle = shirt; c.fill();
    c.fillStyle = "rgba(255,255,255,0.18)";
    rr(c, -tw + 4, -72, tw * 2 - 8, 8, 4); c.fill();
    kraftIcon(c, cfg.kraft, 0, -54, 1.1);

    // Kopf
    var hy = -98;
    c.fillStyle = hautF;
    kreis(c, 0, hy, 21); c.fill();
    // Haare / Hut
    var haar = cfg.haare || "#6b3e1f";
    if (cfg.aussehen === "kappe") {
      c.fillStyle = haar;
      c.beginPath(); c.arc(0, hy, 21, Math.PI * 0.95, Math.PI * 2.05); c.fill();
      c.fillStyle = shirt;
      c.beginPath(); c.arc(0, hy - 4, 20, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = aufhellen(shirt, -0.3);
      rr(c, dir > 0 ? 4 : -30, hy - 8, 26, 7, 3); c.fill();
      c.fillStyle = "#fff"; kreis(c, 0, hy - 22, 3); c.fill();
    } else if (cfg.aussehen === "stark") {
      c.fillStyle = haar;
      c.beginPath();
      c.moveTo(-20, hy - 4);
      for (var i = 0; i <= 6; i++) c.lineTo(-20 + i * 6.6, hy - 22 - (i % 2) * 7);
      c.lineTo(20, hy - 4);
      c.closePath(); c.fill();
      c.fillStyle = "#ff3b3b";
      c.fillRect(-21, hy - 12, 42, 6);
    } else if (papa) {
      // kurze Haare, Vollbart
      c.fillStyle = haar;
      c.beginPath(); c.arc(0, hy - 2, 21, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(-dir * 6, hy - 18, 15, 6, -dir * 0.2, 0, TAU); c.fill();
      c.beginPath();
      c.moveTo(-20, hy - 2);
      c.quadraticCurveTo(-21, hy + 22, 0, hy + 26);
      c.quadraticCurveTo(21, hy + 22, 20, hy - 2);
      c.lineTo(15, hy + 2);
      c.quadraticCurveTo(0, hy + 18, -15, hy + 2);
      c.closePath(); c.fill();
    } else {
      c.fillStyle = haar;
      c.beginPath(); c.arc(0, hy, 22, Math.PI * 0.9, Math.PI * 2.1); c.fill();
      kreis(c, -18, hy + 4, 6); c.fill(); kreis(c, 18, hy + 4, 6); c.fill();
      c.fillStyle = shirt;
      c.beginPath(); c.ellipse(dir * 4, hy - 18, 24, 9, dir * 0.25, 0, TAU); c.fill();
      c.fillStyle = aufhellen(shirt, -0.3);
      kreis(c, dir * 8, hy - 27, 4); c.fill();
      // Farbkleckse
      c.fillStyle = "#ffd21f"; kreis(c, -dir * 12, hy - 20, 3); c.fill();
      c.fillStyle = "#33ff77"; kreis(c, -dir * 4, hy - 23, 2.5); c.fill();
    }
    // Gesicht
    var blinzel = (t % 3.7) < 0.12;
    var ax = dir * 3;
    c.fillStyle = "#1b1b2a";
    if (blinzel) {
      c.fillRect(-9 + ax, hy - 1, 7, 2); c.fillRect(3 + ax, hy - 1, 7, 2);
    } else {
      kreis(c, -6 + ax, hy, 3.2); c.fill(); kreis(c, 7 + ax, hy, 3.2); c.fill();
      c.fillStyle = "#fff"; kreis(c, -5 + ax, hy - 1.2, 1.1); c.fill(); kreis(c, 8 + ax, hy - 1.2, 1.1); c.fill();
    }
    c.fillStyle = "rgba(255,110,120,0.5)";
    kreis(c, -13 + ax, hy + 7, 4); c.fill(); kreis(c, 14 + ax, hy + 7, 4); c.fill();
    c.strokeStyle = "#7a2b2b"; c.lineWidth = 2.5;
    c.beginPath();
    if (f.jubel > 0 || armsUp > 0.5) { c.fillStyle = "#7a2b2b"; c.moveTo(-6 + ax, hy + 8); c.quadraticCurveTo(ax, hy + 18, 7 + ax, hy + 8); c.closePath(); c.fill(); }
    else { c.arc(ax, hy + 6, 6, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    if (papa) {
      // Brille
      c.strokeStyle = "#2b2b3a"; c.lineWidth = 2;
      kreis(c, -6 + ax, hy, 6.5); c.stroke();
      kreis(c, 7 + ax, hy, 6.5); c.stroke();
      c.beginPath(); c.moveTo(-0.5 + ax, hy); c.lineTo(0.5 + ax, hy); c.stroke();
    }
    c.lineCap = "butt";
  }

  function figur(c, f, cfg, t) {
    var hoehe = (LW.CONFIG.figurHoehe || 112) * (cfg.groesse || 1);
    c.save();
    c.translate(f.x, f.y - (f.sprung || 0));
    // Schatten
    c.save();
    c.scale(1, 0.25);
    c.fillStyle = "rgba(0,0,0,0.35)";
    var sw = 28 - Math.min(12, (f.sprung || 0) * 0.3);
    kreis(c, 0, (f.sprung || 0) * 4, sw); c.fill();
    c.restore();

    var neig = f.laufen ? Math.sin(f.schrittPhase * 2) * 0.05 : 0;
    var quetsch = f.quetsch || 0;
    c.rotate(neig);
    c.scale(1 + quetsch * 0.12, 1 - quetsch * 0.12);
    if (f.bild && f.bild.complete && f.bild.naturalWidth > 0) {
      var ih = hoehe, iw = f.bild.naturalWidth / f.bild.naturalHeight * ih;
      c.save();
      if ((f.richtung || 1) < 0 && cfg.spiegeln !== false) c.scale(-1, 1);
      var hopp = f.laufen ? Math.abs(Math.sin(f.schrittPhase)) * 5 : 0;
      c.drawImage(f.bild, -iw / 2, -ih - hopp, iw, ih);
      c.restore();
    } else {
      var sk = hoehe / 120;
      c.scale(sk, sk);
      var bob = f.laufen ? Math.abs(Math.sin(f.schrittPhase)) * 3 : Math.sin(t * 2 + f.x) * 1;
      c.translate(0, -bob);
      figurZeichnung(c, f, cfg, t);
      helm(c, t);
    }
    c.restore();

    // Name
    c.save();
    c.font = "bold 20px 'Comic Sans MS', 'Chalkboard SE', 'Trebuchet MS', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    var nb = c.measureText(cfg.name).width + 20;
    rr(c, f.x - nb / 2, f.y + 6, nb, 22, 11);
    c.fillStyle = f.aktiv ? cfg.farbe : "rgba(20,24,40,0.85)";
    c.fill();
    c.strokeStyle = cfg.farbe; c.lineWidth = 2; c.stroke();
    c.fillStyle = f.aktiv ? "#10131f" : "#ffffff";
    c.fillText(cfg.name, f.x, f.y + 17.5);
    c.restore();
  }

  // ------------------------------------------------------------ Markierung & Hinweise
  function auswahlRing(c, x, y, r, farbe, t) {
    c.save();
    var p = 0.5 + 0.5 * Math.sin(t * 5);
    c.globalCompositeOperation = "lighter";
    var g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 1.35);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.6, farbe);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.globalAlpha = 0.25 + p * 0.25;
    c.fillStyle = g; kreis(c, x, y, r * 1.35); c.fill();
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.strokeStyle = farbe; c.lineWidth = 5;
    c.setLineDash([18, 12]);
    c.lineDashOffset = -t * 40;
    kreis(c, x, y, r + p * 4); c.stroke();
    c.setLineDash([]);
    // Pfeile hoch/runter: hier kann man bedienen
    var off = r + 22 + p * 5;
    c.fillStyle = "#ffffff";
    c.strokeStyle = farbe; c.lineWidth = 3;
    [[-1, y - off], [1, y + off]].forEach(function (a) {
      c.beginPath();
      c.moveTo(x, a[1] + a[0] * 10);
      c.lineTo(x - 13, a[1] - a[0] * 6);
      c.lineTo(x + 13, a[1] - a[0] * 6);
      c.closePath(); c.fill(); c.stroke();
    });
    c.restore();
  }

  function hand(c, x, y, t, winkel) {
    // zeigende Hand, Fingerspitze bei (x, y)
    var b = Math.abs(Math.sin(t * 5)) * 12;
    c.save();
    c.translate(x, y);
    c.rotate(winkel || 0);
    c.translate(0, -b - 4);
    c.shadowColor = "rgba(255,255,255,0.8)"; c.shadowBlur = 18;
    c.fillStyle = "#ffffff";
    c.strokeStyle = "#1b1b2a"; c.lineWidth = 3;
    rr(c, -7, -42, 14, 42, 7); c.fill(); c.stroke();
    rr(c, -14, -70, 40, 36, 12); c.fill(); c.stroke();
    rr(c, -22, -62, 12, 22, 6); c.fill(); c.stroke();
    c.strokeStyle = "rgba(27,27,42,0.4)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(4, -60); c.lineTo(4, -46); c.moveTo(14, -60); c.lineTo(14, -46); c.stroke();
    c.restore();
  }

  // richtung: "hoch", "runter", "links", "rechts"
  function taste(c, x, y, richtung, t, aktiv) {
    c.save();
    var p = aktiv ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
    c.translate(x, y + p * 3);
    rr(c, -26, -26 + 6, 52, 52, 10);
    c.fillStyle = "#0b0e18"; c.fill();
    rr(c, -26, -26, 52, 52, 10);
    c.fillStyle = aktiv ? "#ffe066" : "#d8dceb"; c.fill();
    c.strokeStyle = "#1b1b2a"; c.lineWidth = 3; c.stroke();
    var rot = { hoch: 0, rechts: Math.PI / 2, runter: Math.PI, links: -Math.PI / 2 }[richtung] || 0;
    c.rotate(rot);
    c.fillStyle = "#1b1b2a";
    c.beginPath(); c.moveTo(0, -14); c.lineTo(13, 4); c.lineTo(5, 4); c.lineTo(5, 14); c.lineTo(-5, 14); c.lineTo(-5, 4); c.lineTo(-13, 4); c.closePath(); c.fill();
    c.restore();
  }

  function playKnopf(c, x, y, r, t) {
    c.save();
    var p = 1 + Math.sin(t * 4) * 0.06;
    c.translate(x, y);
    c.scale(p, p);
    var ring = (t * 0.9) % 1;
    c.strokeStyle = "rgba(125,255,158," + (0.6 * (1 - ring)) + ")";
    c.lineWidth = 6;
    kreis(c, 0, 0, r + ring * 40); c.stroke();
    var g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#a8ffbf"); g.addColorStop(1, "#1fb954");
    c.fillStyle = g;
    c.shadowColor = "#3dff7a"; c.shadowBlur = 30;
    kreis(c, 0, 0, r); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = "#ffffff"; c.lineWidth = 6; c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.moveTo(-r * 0.3, -r * 0.42); c.lineTo(r * 0.48, 0); c.lineTo(-r * 0.3, r * 0.42); c.closePath(); c.fill();
    c.restore();
  }

  function lautsprecher(c, x, y, stumm) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(20,24,40,0.8)";
    kreis(c, 0, 0, 28); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.moveTo(-14, -6); c.lineTo(-6, -6); c.lineTo(4, -15); c.lineTo(4, 15); c.lineTo(-6, 6); c.lineTo(-14, 6); c.closePath(); c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.lineCap = "round";
    if (stumm) {
      c.strokeStyle = "#ff5d73";
      c.beginPath(); c.moveTo(9, -8); c.lineTo(20, 8); c.moveTo(20, -8); c.lineTo(9, 8); c.stroke();
    } else {
      c.beginPath(); c.arc(4, 0, 9, -0.8, 0.8); c.stroke();
      c.beginPath(); c.arc(4, 0, 16, -0.8, 0.8); c.stroke();
    }
    c.restore();
  }

  // Vollbild-Knopf: vier Ecken nach außen (an) bzw. nach innen (aus)
  function vollbildKnopf(c, x, y, aktiv) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(20,24,40,0.8)";
    kreis(c, 0, 0, 28); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 2; c.stroke();
    c.strokeStyle = "#ffffff"; c.lineWidth = 3.5; c.lineCap = "round"; c.lineJoin = "round";
    var a = 13, b = 6;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) {
      var ex = e[0] * a, ey = e[1] * a;
      c.beginPath();
      if (!aktiv) { c.moveTo(ex, ey - e[1] * b); c.lineTo(ex, ey); c.lineTo(ex - e[0] * b, ey); }
      else {
        var ix = e[0] * (a - b), iy = e[1] * (a - b);
        c.moveTo(ix + e[0] * b, iy); c.lineTo(ix, iy); c.lineTo(ix, iy + e[1] * b);
      }
      c.stroke();
    });
    c.restore();
  }

  // Fortschritt oben rechts neben dem Lautsprecher
  function levelPunkte(c, anzahl, aktuell, t) {
    var abst = 30, y = 40;
    var x0 = W - 95 - (anzahl - 1) * abst;
    for (var i = 0; i < anzahl; i++) {
      var x = x0 + i * abst;
      if (i < aktuell) {
        symbol(c, "stern", x, y, 13, "#ffd21f", "#a87b00");
      } else if (i === aktuell) {
        var p = 0.5 + 0.5 * Math.sin(t * 4);
        c.fillStyle = "rgba(255,255,255," + (0.25 + p * 0.3) + ")";
        kreis(c, x, y, 10); c.fill();
        c.strokeStyle = "#ffffff"; c.lineWidth = 3; kreis(c, x, y, 10 + p * 2); c.stroke();
      } else {
        c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2.5; kreis(c, x, y, 8); c.stroke();
      }
    }
  }

  function pokal(c, x, y, s, t) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(Math.sin(t * 2) * 0.05);
    var g = c.createLinearGradient(-60, 0, 60, 0);
    g.addColorStop(0, "#c98a00"); g.addColorStop(0.4, "#ffe680"); g.addColorStop(1, "#c98a00");
    c.fillStyle = g;
    c.strokeStyle = "#8a5d00"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-60, -90); c.lineTo(60, -90); c.quadraticCurveTo(60, 0, 0, 10); c.quadraticCurveTo(-60, 0, -60, -90); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 10; c.strokeStyle = "#e0a800";
    c.beginPath(); c.arc(-62, -55, 24, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(62, -55, 24, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
    c.fillStyle = g; c.fillRect(-10, 8, 20, 40);
    rr(c, -45, 46, 90, 22, 6); c.fill();
    symbol(c, "stern", 0, -50, 24, "#fff7cc", "#c98a00");
    c.restore();
  }

  return {
    W: W, H: H, BODEN: BODEN,
    steinRadius: steinRadius, steinKugel: steinKugel, steinHalter: steinHalter, fels: fels, staerkeAbzeichen: staerkeAbzeichen,
    MASCHINEN: MASCHINEN, sensor: sensor, wandSensor: wandSensor, kabel: kabel, tor: tor, raketenHub: raketenHub,
    rr: rr, kreis: kreis, farbeHex: farbeHex, symbolName: symbolName, symbol: symbol,
    hintergrund: hintergrund, zahnrad: zahnrad,
    maschine: maschine, rattern: rattern,
    umgebung: umgebung, portal: portal, hausKnopf: hausKnopf, setzeThema: setzeThema,
    spiegel: spiegel, kiste: kiste, farbrad: farbrad, laserKanone: laserKanone, regal: regal, seil: seil,
    physik: physik, strahl: strahl, figur: figur,
    auswahlRing: auswahlRing, hand: hand, taste: taste, playKnopf: playKnopf,
    lautsprecher: lautsprecher, vollbildKnopf: vollbildKnopf, levelPunkte: levelPunkte, pokal: pokal
  };
})();
