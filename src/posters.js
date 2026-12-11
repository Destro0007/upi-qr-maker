/* Poster templates, drawn on a canvas so they can be saved as PNG/PDF and shared. */
(function (w) {
  'use strict';
  var SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
  var MONO = 'ui-monospace, "Roboto Mono", "Noto Sans Mono", monospace';
  var C = { ink: '#1d2b53', saffron: '#f29e1f', verm: '#e0532d', leaf: '#2f7d4f', paper: '#fbf3e4', maroon: '#7a1f2b', gold: '#f3c14b', cream: '#fff6e2' };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Writes centred text, shrinking it until it fits maxW.
  function text(ctx, s, x, y, maxW, size, o) {
    if (!s) return;
    o = o || {};
    var weight = o.weight || 700, fam = o.mono ? MONO : SANS, min = o.min || 18;
    ctx.font = weight + ' ' + size + 'px ' + fam;
    while (size > min && ctx.measureText(s).width > maxW) { size -= 2; ctx.font = weight + ' ' + size + 'px ' + fam; }
    ctx.fillStyle = o.color || '#111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = o.rtl ? 'rtl' : 'ltr';
    ctx.fillText(s, x, y);
    ctx.direction = 'ltr';
  }

  function qrCard(ctx, link, x, y, s, o) {
    o = o || {};
    var pad = o.pad == null ? 28 : o.pad;
    if (o.shadow) { ctx.fillStyle = 'rgba(0,0,0,.18)'; rr(ctx, x - pad + 10, y - pad + 14, s + pad * 2, s + pad * 2, 34); ctx.fill(); }
    ctx.fillStyle = '#fff';
    rr(ctx, x - pad, y - pad, s + pad * 2, s + pad * 2, 34);
    ctx.fill();
    if (o.border) { ctx.lineWidth = o.borderW || 8; ctx.strokeStyle = o.border; ctx.stroke(); }
    w.UPI.draw(ctx, link, x, y, s, '#111', '#fff');
    if (o.brackets) { // scan-frame corners
      var b = 70, g = pad + 22;
      ctx.strokeStyle = o.brackets; ctx.lineWidth = 14; ctx.lineCap = 'round';
      [[x - g, y - g, 1, 1], [x + s + g, y - g, -1, 1], [x - g, y + s + g, 1, -1], [x + s + g, y + s + g, -1, -1]].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(p[0], p[1] + b * p[3]); ctx.lineTo(p[0], p[1]); ctx.lineTo(p[0] + b * p[2], p[1]); ctx.stroke();
      });
    }
  }

  function footer(ctx, s, x, y, color, size) {
    text(ctx, s, x, y, 1000, size || 28, { weight: 500, color: color });
  }

  function marigold(ctx, x, y, r, c1, c2) {
    ctx.fillStyle = c1;
    for (var i = 0; i < 10; i++) {
      var a = i * Math.PI / 5;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.45, 0, 7); ctx.fill();
    }
    ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(120,40,0,.35)'; ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, 7); ctx.fill();
  }

  function leaf(ctx, x, y, len, ang, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, len * 0.28, 0, len);
    ctx.quadraticCurveTo(-len * 0.45, len * 0.28, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, len - 6); ctx.stroke();
    ctx.restore();
  }

  function diya(ctx, x, y, k) {
    // flame
    var g = ctx.createRadialGradient(x, y - 40 * k, 4, x, y - 40 * k, 70 * k);
    g.addColorStop(0, 'rgba(253,224,71,.55)'); g.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 40 * k, 70 * k, 0, 7); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(x, y - 78 * k);
    ctx.quadraticCurveTo(x + 22 * k, y - 34 * k, x, y - 14 * k);
    ctx.quadraticCurveTo(x - 22 * k, y - 34 * k, x, y - 78 * k); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(x, y - 30 * k, 6 * k, 13 * k, 0, 0, 7); ctx.fill();
    // bowl
    ctx.fillStyle = '#c2410c';
    ctx.beginPath(); ctx.moveTo(x - 70 * k, y - 12 * k);
    ctx.quadraticCurveTo(x, y + 70 * k, x + 70 * k, y - 12 * k);
    ctx.quadraticCurveTo(x + 40 * k, y - 2 * k, x + 18 * k, y - 10 * k);
    ctx.lineTo(x - 18 * k, y - 10 * k); ctx.quadraticCurveTo(x - 40 * k, y - 2 * k, x - 70 * k, y - 12 * k); ctx.fill();
    ctx.fillStyle = '#fcd34d';
    for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(x + i * 20 * k, y + 14 * k + Math.abs(i) * -4 * k, 5 * k, 0, 7); ctx.fill(); }
  }

  function phone(ctx, x, y, k, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.18);
    ctx.lineWidth = 7 * k; ctx.strokeStyle = color; ctx.fillStyle = '#fff';
    rr(ctx, -45 * k, -85 * k, 90 * k, 170 * k, 16 * k); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color;
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if ((i + j) % 2 === 0 || i === 1) ctx.fillRect((-24 + i * 17) * k, (-40 + j * 17) * k, 13 * k, 13 * k);
    ctx.fillRect(-25 * k, 30 * k, 50 * k, 7 * k);
    ctx.restore();
  }

  function coin(ctx, x, y, r) {
    ctx.fillStyle = '#d98a0b'; ctx.beginPath(); ctx.arc(x + 5, y + 6, r, 0, 7); ctx.fill();
    ctx.fillStyle = C.saffron; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r - 10, 0, 7); ctx.stroke();
    text(ctx, '₹', x, y + r * 0.38, r * 2, r * 1.05, { color: '#fff', weight: 800 });
  }

  function details(ctx, d, x, y, color, sub, maxW) {
    var amt = w.UPI.rupees(d.am);
    if (amt) { text(ctx, amt, x, y, maxW, 84, { weight: 800, color: color }); y += 66; }
    text(ctx, 'UPI ID: ' + d.pa, x, y, maxW, 40, { mono: true, weight: 600, color: sub });
    if (d.tn) text(ctx, d.tn, x, y + 52, maxW, 34, { weight: 500, color: sub });
  }

  var T = {};

  T.dukaan = { w: 1240, h: 1754, name: 'Shop board', draw: function (ctx, d, L, host) {
    var W = 1240;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, 1754);
    // signboard
    ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, 250);
    ctx.strokeStyle = C.saffron; ctx.lineWidth = 5; ctx.strokeRect(22, 22, W - 44, 206);
    ctx.fillStyle = '#c9a96e';
    [[48, 48], [W - 48, 48], [48, 202], [W - 48, 202]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fill(); });
    text(ctx, d.pn || 'My Shop', W / 2, 166, 1040, 124, { weight: 800, color: '#fff' });
    // striped awning with scalloped edge
    var n = 12, sw = W / n, top = 250, bot = 390;
    for (var i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? C.cream : C.verm;
      ctx.fillRect(i * sw, top, sw + 1, bot - top);
      ctx.beginPath(); ctx.arc(i * sw + sw / 2, bot, sw / 2, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, top, W, 14);
    text(ctx, L.head, W / 2, 545, 1080, 92, { weight: 800, color: C.ink, rtl: L.rtl });
    text(ctx, L.line, W / 2, 612, 1000, 44, { weight: 500, color: '#6b5640', rtl: L.rtl });
    qrCard(ctx, d.link, 300, 700, 640, { border: C.ink, brackets: C.saffron, pad: 30 });
    phone(ctx, 140, 1020, 1, C.ink);
    coin(ctx, 1105, 1060, 62);
    details(ctx, d, W / 2, 1490, C.verm, '#3b2f25', 1100);
    ctx.fillStyle = C.leaf; ctx.fillRect(0, 1654, W, 100);
    for (var t = 0; t < 31; t++) { ctx.fillStyle = t % 2 ? C.saffron : C.cream; ctx.beginPath(); ctx.moveTo(t * 40, 1654); ctx.lineTo(t * 40 + 40, 1654); ctx.lineTo(t * 40 + 20, 1680); ctx.fill(); }
    footer(ctx, 'Free UPI poster maker: ' + host, W / 2, 1728, C.cream, 30);
  } };

  T.toran = { w: 1240, h: 1754, name: 'Marigold toran', draw: function (ctx, d, L, host) {
    var W = 1240, H = 1754;
    ctx.fillStyle = C.maroon; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.lineWidth = 2; ctx.strokeRect(46, 46, W - 92, H - 92);
    // garland rope, hanging strands, leaves, flowers
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(W, 62); ctx.stroke();
    for (var s = 0; s < 10; s++) {
      var sx = 62 + s * 124, len = s % 2 ? 3 : 4;
      leaf(ctx, sx + 30, 70, 120, -0.25, '#2f7d3a'); leaf(ctx, sx + 30, 70, 110, 0.3, '#3f9b48');
      ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, 62); ctx.lineTo(sx, 62 + len * 40); ctx.stroke();
      for (var k = 1; k <= len; k++) marigold(ctx, sx, 62 + k * 40, k === len ? 18 : 16, k % 2 ? '#f59e0b' : '#facc15', k % 2 ? '#fb923c' : '#fde047');
    }
    for (var f = 0; f < 21; f++) marigold(ctx, f * 62, 62, 25, f % 2 ? '#facc15' : '#f97316', f % 2 ? '#fde047' : '#fb923c');
    text(ctx, d.pn || 'My Shop', W / 2, 345, 1060, 112, { weight: 800, color: C.cream });
    text(ctx, L.head, W / 2, 448, 1060, 80, { weight: 800, color: C.gold, rtl: L.rtl });
    text(ctx, L.line, W / 2, 510, 1000, 42, { weight: 500, color: '#f6dcc0', rtl: L.rtl });
    qrCard(ctx, d.link, 300, 580, 640, { border: C.gold, borderW: 10, pad: 32 });
    details(ctx, d, W / 2, 1360, C.gold, C.cream, 1080);
    diya(ctx, 330, 1570, 1); diya(ctx, 620, 1560, 1.15); diya(ctx, 910, 1570, 1);
    footer(ctx, 'Free UPI poster maker: ' + host, W / 2, 1684, C.gold, 28);
  } };

  T.clean = { w: 1240, h: 1754, name: 'Ink saver', draw: function (ctx, d, L, host) {
    var W = 1240, H = 1754;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.lineWidth = 2; ctx.strokeRect(58, 58, W - 116, H - 116);
    text(ctx, d.pn || 'My Shop', W / 2, 230, 1040, 104, { weight: 800, color: '#111' });
    ctx.fillStyle = '#111'; ctx.fillRect(W / 2 - 90, 268, 180, 5);
    text(ctx, L.head, W / 2, 370, 1060, 74, { weight: 700, color: '#111', rtl: L.rtl });
    text(ctx, L.line, W / 2, 432, 1000, 40, { weight: 400, color: '#444', rtl: L.rtl });
    w.UPI.draw(ctx, d.link, 230, 470, 780, '#000', '#fff');
    details(ctx, d, W / 2, 1360, '#111', '#222', 1080);
    footer(ctx, 'Free UPI poster maker: ' + host, W / 2, 1660, '#666', 26);
  } };

  T.sticker = { w: 1200, h: 1200, name: 'Square sticker', draw: function (ctx, d, L, host) {
    var W = 1200;
    ctx.fillStyle = C.saffron; rr(ctx, 0, 0, W, W, 90); ctx.fill();
    ctx.fillStyle = C.cream; rr(ctx, 28, 28, W - 56, W - 56, 66); ctx.fill();
    ctx.fillStyle = C.ink; rr(ctx, 170, 28, 860, 120, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(170, 88, 60, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.beginPath(); ctx.arc(1030, 88, 60, -Math.PI / 2, Math.PI / 2); ctx.fill();
    text(ctx, L.head, W / 2, 112, 900, 62, { weight: 800, color: '#fff', rtl: L.rtl });
    qrCard(ctx, d.link, 290, 200, 620, { border: C.ink, pad: 24 });
    text(ctx, d.pn || 'My Shop', W / 2, 948, 1000, 66, { weight: 800, color: C.ink });
    var amt = w.UPI.rupees(d.am);
    text(ctx, 'UPI ID: ' + d.pa, W / 2, 1010, 1000, 36, { mono: true, weight: 600, color: '#3b2f25' });
    text(ctx, amt ? amt + (d.tn ? ' · ' + d.tn : '') : L.line, W / 2, 1072, 1000, amt ? 48 : 36, { weight: amt ? 800 : 500, color: amt ? C.verm : '#6b5640', rtl: !amt && L.rtl });
    footer(ctx, host, W / 2, 1140, '#8a6d4a', 24);
  } };

  T.status = { w: 1080, h: 1920, name: 'WhatsApp Status', draw: function (ctx, d, L, host) {
    var W = 1080, H = 1920;
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f3d33'); g.addColorStop(1, '#16553f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // kolam-style dot grid and loops
    ctx.fillStyle = 'rgba(255,246,226,.16)';
    for (var y = 60; y < 230; y += 44) for (var x = 40; x < W; x += 44) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(243,193,75,.35)'; ctx.lineWidth = 3;
    for (var i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(62 + i * 88, 126, 30, 0, 7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(243,193,75,.12)'; ctx.beginPath(); ctx.arc(W - 40, 1760, 300, 0, 7); ctx.fill();
    text(ctx, L.head, W / 2, 360, 960, 84, { weight: 800, color: C.cream, rtl: L.rtl });
    text(ctx, d.pn || 'My Shop', W / 2, 480, 960, 96, { weight: 800, color: '#fbbf24' });
    qrCard(ctx, d.link, 170, 580, 740, { pad: 30, shadow: true });
    details(ctx, d, W / 2, 1490, C.cream, '#cfe8dc', 960);
    text(ctx, L.line, W / 2, 1680, 960, 40, { weight: 500, color: '#cfe8dc', rtl: L.rtl });
    footer(ctx, 'Make yours free: ' + host, W / 2, 1840, 'rgba(255,246,226,.75)', 30);
  } };

  function render(canvas, tpl, d, L, host) {
    var t = T[tpl] || T.dukaan;
    canvas.width = t.w; canvas.height = t.h;
    var ctx = canvas.getContext('2d');
    t.draw(ctx, d, L, host);
    return t;
  }

  // Minimal one-page PDF that wraps a JPEG, sized to the poster (A4 width for A4 posters).
  function pdf(jpegBytes, pxW, pxH) {
    var pw = pxH / pxW > 1.3 && pxH / pxW < 1.5 ? 595.28 : 420, ph = pw * pxH / pxW;
    var enc = new TextEncoder(), parts = [], off = 0, xref = [];
    function add(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); off += b.length; }
    function obj(n, body, stream) {
      xref[n] = off;
      add(n + ' 0 obj\n' + body + '\n');
      if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); }
      add('endobj\n');
    }
    var content = 'q ' + pw.toFixed(2) + ' 0 0 ' + ph.toFixed(2) + ' 0 0 cm /Im0 Do Q';
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw.toFixed(2) + ' ' + ph.toFixed(2) + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    obj(4, '<< /Type /XObject /Subtype /Image /Width ' + pxW + ' /Height ' + pxH + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpegBytes.length + ' >>', jpegBytes);
    obj(5, '<< /Length ' + content.length + ' >>', enc.encode(content));
    var xo = off, s = 'xref\n0 6\n0000000000 65535 f \n';
    for (var i = 1; i <= 5; i++) s += String(xref[i]).padStart(10, '0') + ' 00000 n \n';
    add(s + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  }

  w.Posters = { T: T, render: render, pdf: pdf };
})(window);
