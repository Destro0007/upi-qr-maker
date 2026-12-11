/* The poster maker UI. Everything runs on the phone: nothing is uploaded anywhere. */
(function () {
  'use strict';
  var A = window.APP, $ = function (id) { return document.getElementById(id); };
  var f = { pa: $('f-pa'), pn: $('f-pn'), am: $('f-am'), tn: $('f-tn'), lang: $('f-lang') };
  var canvas = $('poster'), err = $('err'), out = $('out'), timer = 0, tpl = A.tpl;
  var KEY = 'upiqr.v1';

  // Restore what the shopkeeper typed last time (kept only on this phone).
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    ['pa', 'pn'].forEach(function (k) { if (saved[k] && !f[k].value) f[k].value = saved[k]; });
    if (!A.lockLang && saved.lang && A.langs[saved.lang]) f.lang.value = saved.lang;
  } catch (e) {}
  if (!f.tn.value && A.note) f.tn.value = A.note;

  function data() {
    return { pa: f.pa.value.trim(), pn: f.pn.value.trim(), am: f.am.value, tn: f.tn.value.trim() };
  }

  function L() { var l = A.langs[f.lang.value] || A.langs.en; return { head: l.head, line: l.line, rtl: !!l.rtl }; }

  function payUrl(d) { return A.site + '/pay/' + UPI.toHash(d); }

  function update() {
    var d = data(), ok = UPI.valid(d.pa);
    err.textContent = d.pa && !ok ? 'That does not look like a UPI ID. It should look like name@okaxis or 98xxxxxx10@ybl.' : '';
    out.classList.toggle('ready', ok);
    if (!ok) d = { pa: 'yourname@upi', pn: d.pn || 'Your Shop Name', am: d.am, tn: d.tn };
    d.link = UPI.link(d);
    Posters.render(canvas, tpl, d, L(), A.host);
    if (ok) {
      $('paylink').value = payUrl(d);
      $('upilink').textContent = d.link;
      try { localStorage.setItem(KEY, JSON.stringify({ pa: d.pa, pn: d.pn, lang: f.lang.value })); } catch (e) {}
    }
  }
  function later() { clearTimeout(timer); timer = setTimeout(update, 120); }
  Object.keys(f).forEach(function (k) { f[k].addEventListener('input', later); f[k].addEventListener('change', later); });

  document.querySelectorAll('[data-tpl]').forEach(function (b) {
    b.addEventListener('click', function () {
      tpl = b.getAttribute('data-tpl');
      document.querySelectorAll('[data-tpl]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      update();
    });
  });

  function need() {
    if (UPI.valid(f.pa.value)) return true;
    err.textContent = 'Enter your UPI ID first (you can find it in your UPI app under Profile).';
    f.pa.focus();
    return false;
  }
  function fileName(ext) {
    var n = (f.pn.value || 'upi').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'upi';
    return n + '-upi-qr-' + tpl + '.' + ext;
  }
  function save(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function png(cb) { canvas.toBlob(cb, 'image/png'); }
  function track(what) { try { if (window.gtag) gtag('event', what, { template: tpl }); } catch (e) {} }

  $('b-png').onclick = function () { if (need()) png(function (b) { save(b, fileName('png')); track('download_png'); }); };

  $('b-pdf').onclick = function () {
    if (!need()) return;
    canvas.toBlob(function (b) {
      b.arrayBuffer().then(function (buf) {
        save(Posters.pdf(new Uint8Array(buf), canvas.width, canvas.height), fileName('pdf'));
        track('download_pdf');
      });
    }, 'image/jpeg', 0.92);
  };

  $('b-print').onclick = function () {
    if (!need()) return;
    $('printimg').src = canvas.toDataURL('image/png');
    $('printimg').onload = function () { window.print(); };
    track('print');
  };

  function waText(d) {
    return (d.pn ? d.pn + ': ' : '') + 'Pay me on UPI' + (UPI.rupees(d.am) ? ' ' + UPI.rupees(d.am) : '') + '\n' + payUrl(d) + '\nUPI ID: ' + d.pa;
  }

  // Share the poster image itself (Android opens the share sheet with WhatsApp), or fall back to a link.
  $('b-share').onclick = function () {
    if (!need()) return;
    var d = data();
    png(function (b) {
      var file = new File([b], fileName('png'), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: waText(d) }).catch(function () {});
      } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(waText(d)), '_blank', 'noopener');
      }
      track('share_poster');
    });
  };

  $('b-wa').onclick = function () {
    if (!need()) return;
    window.open('https://wa.me/?text=' + encodeURIComponent(waText(data())), '_blank', 'noopener');
    track('share_link');
  };

  $('b-copy').onclick = function () {
    if (!need()) return;
    var v = $('paylink').value, btn = this;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).catch(function () { $('paylink').select(); document.execCommand('copy'); })
      .then(function () { btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = 'Copy link'; }, 1800); });
    track('copy_link');
  };

  // "Tell a friend" — the main way this free tool spreads.
  document.querySelectorAll('[data-share-tool]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = 'Free UPI QR poster maker for shops: type your UPI ID and print a QR poster in 1 minute. No sign-up, works in Hindi, Tamil, Bengali and more.\n' + A.site + '/';
      if (navigator.share) navigator.share({ text: t }).catch(function () {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
      track('share_tool');
    });
  });

  update();
})();
