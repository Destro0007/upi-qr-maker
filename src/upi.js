/* Shared helpers: UPI link, QR drawing. Used by the maker (app.js) and the pay page (pay.js). */
(function (w) {
  'use strict';
  var UPI_RE = /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9]{1,64}$/;

  function enc(s) { return encodeURIComponent(s).replace(/%40/g, '@'); }

  function cleanAmount(a) {
    var n = Number(String(a || '').replace(/[^0-9.]/g, ''));
    return n > 0 && n < 1e7 ? n.toFixed(2) : '';
  }

  // upi://pay link as specified by NPCI's UPI linking spec.
  function link(d) {
    var q = 'pa=' + enc(d.pa.trim()) + '&pn=' + enc((d.pn || '').trim() || d.pa.trim());
    var am = cleanAmount(d.am);
    if (am) q += '&am=' + am;
    q += '&cu=INR';
    if (d.tn && d.tn.trim()) q += '&tn=' + enc(d.tn.trim().slice(0, 50));
    return 'upi://pay?' + q;
  }

  function matrix(text) {
    var qr = w.qrcode(0, 'M');
    w.qrcode.stringToBytes = w.qrcode.stringToBytesFuncs['UTF-8'];
    qr.addData(text, 'Byte');
    qr.make();
    return qr;
  }

  // Draws the QR (with its quiet zone) into the square x,y,size. Edges are rounded to whole
  // pixels so there are no hairline gaps between modules.
  function draw(ctx, text, x, y, size, fg, bg) {
    var qr = matrix(text), n = qr.getModuleCount(), q = 3, m = size / (n + q * 2);
    ctx.fillStyle = bg || '#fff';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = fg || '#111';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (!qr.isDark(r, c)) continue;
        var x0 = Math.round(x + (c + q) * m), y0 = Math.round(y + (r + q) * m);
        var x1 = Math.round(x + (c + q + 1) * m), y1 = Math.round(y + (r + q + 1) * m);
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
  }

  function fromHash(h) {
    var p = new URLSearchParams((h || '').replace(/^#/, ''));
    return { pa: p.get('pa') || '', pn: p.get('pn') || '', am: p.get('am') || '', tn: p.get('tn') || '' };
  }

  function toHash(d) {
    var p = new URLSearchParams();
    p.set('pa', d.pa.trim());
    if (d.pn) p.set('pn', d.pn.trim());
    var am = cleanAmount(d.am);
    if (am) p.set('am', am.replace(/\.00$/, ''));
    if (d.tn) p.set('tn', d.tn.trim());
    return '#' + p.toString().replace(/%40/g, '@');
  }

  function rupees(a) {
    var am = cleanAmount(a);
    if (!am) return '';
    return '₹' + Number(am).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  w.UPI = { valid: function (id) { return UPI_RE.test((id || '').trim()); }, link: link, draw: draw, fromHash: fromHash, toHash: toHash, rupees: rupees, cleanAmount: cleanAmount };
})(window);
