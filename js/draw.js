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
  function hintergrund(c) {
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

    // Vignette
    var vg = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 800);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.55)");
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);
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
  function sensor(c, x, y, ladung, t, wach) {
    var l = Math.min(1, ladung);
    c.save();
    c.fillStyle = "#3b4566";
    kreis(c, x, y, 22); c.fill();
    c.strokeStyle = "#8b97bd"; c.lineWidth = 3;
    kreis(c, x, y, 22); c.stroke();
    var g = c.createRadialGradient(x - 5, y - 5, 2, x, y, 17);
    if (wach) { g.addColorStop(0, "#d6ffe0"); g.addColorStop(1, "#22d36b"); }
    else { g.addColorStop(0, "rgba(255,255,255," + (0.35 + l * 0.6) + ")"); g.addColorStop(1, "rgba(90,110,170," + (0.6 + l * 0.4) + ")"); }
    c.fillStyle = g;
    kreis(c, x, y, 16); c.fill();
    // Zielscheibe
    c.strokeStyle = wach ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)";
    c.lineWidth = 2;
    kreis(c, x, y, 9); c.stroke();
    kreis(c, x, y, 3); c.fillStyle = c.strokeStyle; c.fill();
    if (l > 0 && !wach) {
      c.strokeStyle = "#7dff9e"; c.lineWidth = 5; c.lineCap = "round";
      c.beginPath(); c.arc(x, y, 27, -Math.PI / 2, -Math.PI / 2 + TAU * l); c.stroke();
    }
    if (!wach) {
      var p = (t * 0.8) % 1;
      c.strokeStyle = "rgba(140,170,255," + (0.35 * (1 - p)) + ")";
      c.lineWidth = 2;
      kreis(c, x, y, 24 + p * 18); c.stroke();
    }
    c.restore();
  }

  // ------------------------------------------------------------ Maschinen
  var MASCHINEN = {
    konfettikanone: {
      sensor: { dx: 0, dy: -178 },
      block: function (m) { return [{ x: m.x - 62, y: 450, b: 124, h: 150 }]; },
      mund: function (m) { return { x: m.x + 62, y: 432 }; }
    },
    kran: {
      sensor: { dx: -75, dy: -400 },
      block: function (m) { return [{ x: m.x - 22, y: 230, b: 44, h: 370 }, { x: m.x - 55, y: 150, b: 110, h: 90 }, { x: m.x - 62, y: 568, b: 124, h: 32 }]; },
      mund: function (m) { return { x: m.x, y: 120 }; }
    },
    bagger: {
      sensor: null,
      block: function (m) { return [{ x: m.x - 80, y: 430, b: 160, h: 170 }]; },
      mund: function (m) { return { x: m.x + 40, y: 410 }; }
    }
  };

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
    c.restore();
    var def = MASCHINEN[m.typ];
    if (def && def.sensor) sensor(c, m.x + def.sensor.dx + r.x, BODEN + def.sensor.dy + r.y, m.sensorLadung, t, m.wach);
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

  function spiegel(c, o) {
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

  function kiste(c, o) {
    var s = o.groesse || 80;
    var x = o.ax - s / 2, y = o.ay - s / 2;
    c.save();
    c.translate(o.ax, o.ay);
    c.rotate(o.wackel || 0);
    c.translate(-o.ax, -o.ay);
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
  function strahl(c, s, t) {
    if (!s) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    var flacker = 1 + Math.sin(t * 37) * 0.08 + Math.sin(t * 23) * 0.05;
    s.segmente.forEach(function (sg) {
      var hex = farbeHex(sg.farbe);
      c.strokeStyle = hex;
      [[26, 0.08], [14, 0.18], [7, 0.55]].forEach(function (p) {
        c.globalAlpha = p[1];
        c.lineWidth = p[0] * flacker;
        c.beginPath(); c.moveTo(sg.x1, sg.y1); c.lineTo(sg.x2, sg.y2); c.stroke();
      });
      c.globalAlpha = 0.95;
      c.strokeStyle = aufhellen(hex, 0.75);
      c.lineWidth = 2.6;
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
    s.reflexe.forEach(function (r, i) {
      var sg = s.segmente[i] || s.segmente[0];
      blitz(r.x, r.y, farbeHex(sg.farbe), 16 * flacker);
    });
    var letzte = s.segmente[s.segmente.length - 1];
    if (letzte) blitz(letzte.x2, letzte.y2, farbeHex(letzte.farbe), 22 * flacker + Math.sin(t * 15) * 3);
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
        symbol(c, symbolName(sg.farbe), sg.x1 + (sg.x2 - sg.x1) * f, sg.y1 + (sg.y2 - sg.y1) * f, 8, "#ffffff", hex);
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
    var tw = stark ? 23 : 18;
    function arm(seite) {
      var schw = f.laufen ? -seite * walk * 0.6 : 0;
      var winkelUnten = Math.PI / 2 + seite * 0.35 + schw;
      var winkelOben = -Math.PI / 2 + seite * 0.45 + Math.sin(t * 8 + seite) * 0.15 * armsUp;
      var a = winkelUnten + (winkelOben - winkelUnten) * armsUp;
      if (f.zeigen && seite === dir) a = -0.2 * dir + (dir < 0 ? Math.PI : 0);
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
    c.lineCap = "butt";
  }

  function figur(c, f, cfg, t) {
    var hoehe = LW.CONFIG.figurHoehe || 112;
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

  function levelPunkte(c, anzahl, aktuell, t) {
    var x0 = W / 2 - (anzahl - 1) * 30;
    for (var i = 0; i < anzahl; i++) {
      var x = x0 + i * 60, y = 40;
      if (i < aktuell) {
        symbol(c, "stern", x, y, 18, "#ffd21f", "#a87b00");
      } else if (i === aktuell) {
        var p = 0.5 + 0.5 * Math.sin(t * 4);
        c.fillStyle = "rgba(255,255,255," + (0.25 + p * 0.3) + ")";
        kreis(c, x, y, 14); c.fill();
        c.strokeStyle = "#ffffff"; c.lineWidth = 3; kreis(c, x, y, 14 + p * 2); c.stroke();
      } else {
        c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; kreis(c, x, y, 12); c.stroke();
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
    MASCHINEN: MASCHINEN,
    rr: rr, kreis: kreis, farbeHex: farbeHex, symbolName: symbolName, symbol: symbol,
    hintergrund: hintergrund, zahnrad: zahnrad,
    maschine: maschine, rattern: rattern,
    spiegel: spiegel, kiste: kiste, farbrad: farbrad, laserKanone: laserKanone, regal: regal, seil: seil,
    physik: physik, strahl: strahl, figur: figur,
    auswahlRing: auswahlRing, hand: hand, taste: taste, playKnopf: playKnopf,
    lautsprecher: lautsprecher, levelPunkte: levelPunkte, pokal: pokal
  };
})();
