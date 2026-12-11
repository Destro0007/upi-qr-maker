/* Pay page: shows a shop's QR and a "Pay with UPI app" button from the details in the link (#pa=...). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var d = UPI.fromHash(location.hash);
  if (!UPI.valid(d.pa)) { $('payok').hidden = true; $('paybad').hidden = false; return; }
  var link = UPI.link(d);
  $('p-name').textContent = d.pn || d.pa;
  $('p-amt').textContent = UPI.rupees(d.am);
  $('p-note').textContent = d.tn;
  $('p-id').textContent = d.pa;
  $('p-open').href = link;
  document.title = 'Pay ' + (d.pn || d.pa) + ' by UPI';
  var c = $('p-qr'), ctx = c.getContext('2d');
  c.width = c.height = 600;
  UPI.draw(ctx, link, 0, 0, 600, '#111', '#fff');
  $('p-copy').onclick = function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(d.pa) : Promise.reject()).then(function () { b.textContent = 'Copied ✓'; }, function () { b.textContent = d.pa; });
  };
})();
