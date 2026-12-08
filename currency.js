/* Local currency. The country is worked out from the device's own time zone, so nothing is looked up, sent or stored.
   Prices are the real App Store prices for each country (checked 7 Dec 2026). Countries not listed see euros.
   Add ?cur=gb (or se, dk, pl, cz, hu, ro, kw, eu) to the address to test. */
(function () {
  var TZ = {
    'Europe/London': 'gb', 'Europe/Belfast': 'gb', 'Europe/Jersey': 'gb', 'Europe/Guernsey': 'gb', 'Europe/Isle_of_Man': 'gb',
    'Europe/Stockholm': 'se', 'Europe/Copenhagen': 'dk', 'Europe/Warsaw': 'pl', 'Europe/Prague': 'cz',
    'Europe/Budapest': 'hu', 'Europe/Bucharest': 'ro', 'Asia/Kuwait': 'kw'
  };
  /* monthly, every 3 months, every 6 months, yearly */
  var P = {
    eu: { cur: 'EUR', p: [13.99, 39.99, 74.99, 99.99], name: 'euros' },
    gb: { cur: 'GBP', p: [13.99, 39.99, 74.99, 99.99], loc: 'en-GB', name: 'pounds', where: 'the UK' },
    se: { cur: 'SEK', p: [149, 499, 999, 1195], loc: 'sv-SE', name: 'Swedish kronor', where: 'Sweden' },
    dk: { cur: 'DKK', p: [99, 299, 599, 799], loc: 'da-DK', name: 'Danish kroner', where: 'Denmark' },
    pl: { cur: 'PLN', p: [49.99, 149.99, 299.99, 399.99], loc: 'pl-PL', name: 'złoty', where: 'Poland' },
    cz: { cur: 'CZK', p: [299, 999, 1990, 2490], loc: 'cs-CZ', name: 'Czech koruna', where: 'Czechia' },
    hu: { cur: 'HUF', p: [4990, 14990, 29990, 39990], loc: 'hu-HU', name: 'forint', where: 'Hungary' },
    ro: { cur: 'RON', p: [69.99, 199.99, 399.99, 499.99], loc: 'ro-RO', name: 'lei', where: 'Romania' },
    kw: { cur: 'USD', p: [11.99, 34.99, 69.99, 89.99], loc: 'en-US', name: 'US dollars', where: 'Kuwait' }
  };
  var cc = 'eu';
  try { cc = TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || 'eu'; } catch (e) {}
  try { var q = new URLSearchParams(location.search).get('cur'); if (q) { q = q.toLowerCase(); if (q === 'gbp') q = 'gb'; if (q === 'eur') q = 'eu'; if (P[q]) cc = q; } } catch (e) {}
  window.VedaCurrency = cc;
  var L = P[cc], p = L.p;
  var m = p[0], q3 = p[1], h = p[2], y = p[3];
  var lang = function () { return (document.documentElement.lang || 'en').toLowerCase(); };
  var en = function () { return lang().indexOf('en') === 0; };
  var money = function (x) {
    if (L.cur === 'HUF') x = Math.round(x);
    if (en() && L.cur === 'EUR') return '€' + x.toFixed(2);
    if (en() && L.cur === 'GBP') return '£' + x.toFixed(2);
    if (en() && L.cur === 'USD') return '$' + x.toFixed(2);
    var whole = Math.abs(x - Math.round(x)) < 0.005;
    var loc = (L.cur === 'EUR' || L.cur === 'GBP' || L.cur === 'USD') ? lang() : L.loc;
    return new Intl.NumberFormat(loc, { style: 'currency', currency: L.cur, minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(x);
  };
  /* per-day figures: English readers see "27 cents" or "27p"; other languages and currencies see the local money format */
  var dayParts = function (x) {
    if (en() && L.cur === 'GBP') return [String(Math.round(x * 100)), 'p'];
    if (en() && (L.cur === 'EUR' || L.cur === 'USD')) return [String(Math.round(x * 100)), ' cents'];
    return [money(L.cur === 'HUF' ? Math.round(x) : Math.round(x * 100) / 100), ''];
  };
  var nice = function (x) {
    var step = x < 1 ? 0.05 : x < 5 ? 0.5 : x < 50 ? 1 : 10;
    var v = Math.ceil((x + 1e-9) / step) * step; return Math.round(v * 100) / 100;
  };
  var amounts = { '13.99': m, '39.99': q3, '74.99': h, '99.99': y, '8.33': y / 12, '67.89': m * 12 - y, '13.33': q3 / 3, '12.50': h / 6 };
  var perday = { '46': m * 12 / 365, '27': y / 365, '44': q3 * 4 / 365, '41': h * 2 / 365, '50': nice(Math.max(m * 12 / 365, q3 * 4 / 365, h * 2 / 365, y / 365)) };
  if (cc === 'eu') perday['50'] = 0.5;
  var nb = function (t) { return t.replace(/ /g, ' '); };
  var run = function () {
    if (cc === 'gb' && en()) document.documentElement.lang = 'en-GB';
    document.querySelectorAll('[data-pr]').forEach(function (e) { var v = amounts[e.dataset.pr]; if (v != null) e.textContent = nb(money(v)); });
    document.querySelectorAll('[data-pd]').forEach(function (e) {
      var v = perday[e.dataset.pd]; if (v == null) return; var d = dayParts(v);
      if (e.hasAttribute('data-big')) {
        e.textContent = nb(d[0]);
        var u = e.parentNode.querySelector('[data-unit]'); if (u) { if (!u.dataset.en) u.dataset.en = u.textContent; u.textContent = d[1] ? (en() ? d[1] : u.dataset.en) : ''; }
      } else e.textContent = nb(d[0] + d[1]);
    });
    /* pages without marked prices (for example the FAQ, in English): swap euro amounts in the text */
    if (cc !== 'eu') {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var pn = n.parentNode; if (!pn || pn.nodeName === 'SCRIPT' || pn.nodeName === 'STYLE' || pn.closest('[data-pr],[data-pd],[data-cur-keep]')) continue;
        if (!/€\d/.test(n.nodeValue) && !/\d[  ]cents/.test(n.nodeValue)) continue;
        n.nodeValue = n.nodeValue.replace(/€(\d+\.\d\d)/g, function (a, k) { return amounts[k] != null ? nb(money(amounts[k])) : a; })
          .replace(/(\d+)[  ]cents/g, function (a, k) { if (perday[k] == null) return a; var d = dayParts(perday[k]); return nb(d[0] + d[1]); });
      }
      if (en()) document.querySelectorAll('.cur-note').forEach(function (e) {
        e.textContent = 'Prices shown in ' + L.name + ' for ' + L.where + '. Your app store shows the exact price where you live.';
      });
    }
  };
  window.VedaCurrencyRun = run;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
