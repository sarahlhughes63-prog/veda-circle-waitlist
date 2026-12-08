/* Languages: the same eight as the app. A visitor picks one from the menu; the choice is kept in this browser only.
   Each language lives in lang/xx.js as a list of English text and its translation. Anything not yet translated stays in English. */
(function () {
  var LANGS = [
    { code: 'en', name: 'English', html: 'en-GB' },
    { code: 'mt', name: 'Malti' },
    { code: 'it', name: 'Italiano' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'es', name: 'Español' },
    { code: 'ru', name: 'Русский' },
    { code: 'et', name: 'Eesti' }
  ];
  var KEY = 'veda-lang';
  var NOTE = 'Translations are new. On legal pages the English version is the one that applies.';
  var LEGAL = 'This page has been translated to help you read it. The English version is the one that legally applies.';
  var INLINE = { EM: 1, I: 1, B: 1, STRONG: 1, SMALL: 1, SPAN: 1, BR: 1, A: 1, ABBR: 1, SUP: 1, SUB: 1, CITE: 1, TIME: 1, WBR: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, svg: 1, SVG: 1, VIDEO: 1, IFRAME: 1 };
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  var hasText = function (el) { return /[A-Za-z]{2}/.test(el.textContent); };
  var leafy = function (el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (!INLINE[c.nodeName] || c.matches('[data-no-i18n],.lang-menu') || !leafy(c)) return false;
    }
    return true;
  };
  var blocks = null, attrs = null, titleEn = null, metas = null;
  var collect = function () {
    blocks = []; attrs = [];
    var walk = function (el) {
      if (SKIP[el.nodeName] || el.hasAttribute('data-no-i18n') || el.classList.contains('lang-pick') || el.classList.contains('font-btn-wrap') || el.classList.contains('font-panel')) return;
      if (el !== document.body && leafy(el) && hasText(el)) { blocks.push({ el: el, en: el.innerHTML, key: norm(el.innerHTML) }); return; }
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) walk(c);
      /* loose text sitting beside blocks inside a bigger element */
      for (var t = el.firstChild; t; t = t.nextSibling) {
        if (t.nodeType === 3 && /[A-Za-z]{2}/.test(t.nodeValue) && el !== document.body) blocks.push({ text: t, en: t.nodeValue, key: norm(t.nodeValue) });
      }
    };
    walk(document.body);
    document.querySelectorAll('[alt],[aria-label],[placeholder],[title]').forEach(function (el) {
      if (el.closest('.lang-pick,.font-btn-wrap,.font-panel,[data-no-i18n]')) return;
      ['alt', 'aria-label', 'placeholder', 'title'].forEach(function (a) {
        var v = el.getAttribute(a); if (v && /[A-Za-z]{2}/.test(v)) attrs.push({ el: el, a: a, en: v, key: norm(v) });
      });
    });
    document.querySelectorAll('svg title').forEach(function (el) { blocks.push({ el: el, en: el.innerHTML, key: norm(el.innerHTML) }); });
    titleEn = document.title;
    metas = [].slice.call(document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]')).map(function (m) { return { el: m, en: m.content, key: norm(m.content) }; });
  };
  var dict = {};
  window.VedaT = function (s) { var d = dict[current]; return (d && d[norm(s)]) || s; };
  var current = 'en';
  var apply = function (code) {
    if (!blocks) collect();
    var d = code === 'en' ? null : dict[code];
    blocks.forEach(function (b) {
      var v = d && d[b.key];
      if (b.text) b.text.nodeValue = v || b.en; else b.el.innerHTML = v || b.en;
    });
    attrs.forEach(function (x) { var v = d && d[x.key]; x.el.setAttribute(x.a, v || x.en); });
    metas.forEach(function (x) { var v = d && d[x.key]; x.el.content = v || x.en; });
    document.title = (d && d[norm(titleEn)]) || titleEn;
    var L = LANGS.filter(function (l) { return l.code === code; })[0] || LANGS[0];
    current = code;
    document.documentElement.lang = L.html || L.code;
    document.querySelectorAll('.lang-btn .lang-now').forEach(function (e) { e.textContent = L.code.toUpperCase(); });
    document.querySelectorAll('.lang-menu [data-lang]').forEach(function (e) { e.setAttribute('aria-current', e.dataset.lang === code ? 'true' : 'false'); });
    var t = function (s) { return (d && d[norm(s)]) || s; };
    document.querySelectorAll('.lang-note').forEach(function (e) { e.textContent = t(NOTE); });
    /* legal pages: a translation is only a help to read; the English text is the one that applies */
    if (document.body.hasAttribute('data-legal')) {
      var ln = document.getElementById('legal-lang-note');
      if (code === 'en') { if (ln) ln.remove(); }
      else {
        if (!ln) { ln = document.createElement('p'); ln.id = 'legal-lang-note'; ln.className = 'legal-lang-note'; ln.setAttribute('role', 'note');
          var h = document.querySelector('main') || document.body; h.insertBefore(ln, h.firstChild); }
        ln.textContent = t(LEGAL);
      }
    }
    document.dispatchEvent(new CustomEvent('veda-lang', { detail: code }));
    if (window.VedaCurrencyRun) window.VedaCurrencyRun();
  };
  var base = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : ''; })();
  var load = function (code, done) {
    if (code === 'en' || dict[code]) return done();
    var s = document.createElement('script'); s.src = base + 'lang/' + code + '.js';
    s.onload = function () { dict[code] = (window.VedaLang || {})[code] || {}; done(); };
    s.onerror = function () { dict[code] = {}; done(); };
    document.head.appendChild(s);
  };
  var choose = function (code, keep) {
    if (keep) { try { localStorage.setItem(KEY, code); } catch (e) {} }
    load(code, function () { apply(code); });
  };
  window.VedaLangSet = choose;
  /* the picker: a small button beside Aa, and a list of the eight languages in their own names */
  var mountPicker = function () {
    document.querySelectorAll('[data-lang-host]').forEach(function (host, n) {
      if (host.querySelector('.lang-btn')) return;
      var wrap = document.createElement('div'); wrap.className = 'lang-pick';
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'lang-btn';
      btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'lang-menu-' + n);
      btn.setAttribute('aria-label', 'Language');
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span class="lang-now">EN</span>';
      var menu = document.createElement('ul'); menu.className = 'lang-menu'; menu.id = 'lang-menu-' + n; menu.hidden = true;
      LANGS.forEach(function (l) {
        var li = document.createElement('li'); var b = document.createElement('button'); b.type = 'button';
        b.dataset.lang = l.code; b.lang = l.html || l.code; b.textContent = l.name;
        b.addEventListener('click', function () { choose(l.code, true); menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); });
        li.appendChild(b); menu.appendChild(li);
      });
      var note = document.createElement('li'); note.className = 'lang-note';
      note.textContent = NOTE;
      menu.appendChild(note);
      btn.addEventListener('click', function (e) {
        e.stopPropagation(); var open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
        if (open) { var cur = menu.querySelector('[aria-current="true"]') || menu.querySelector('button'); cur.focus(); }
      });
      menu.addEventListener('keydown', function (e) {
        var items = [].slice.call(menu.querySelectorAll('button')); var i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        if (e.key === 'Escape') { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
      });
      document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
      wrap.appendChild(btn); wrap.appendChild(menu); host.appendChild(wrap);
    });
  };
  var start = function () {
    mountPicker();
    var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    var q = null; try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    var pick = q || saved;
    if (!pick) {
      var prefs = (navigator.languages || [navigator.language || 'en']).map(function (x) { return String(x).slice(0, 2).toLowerCase(); });
      for (var i = 0; i < prefs.length && !pick; i++) { if (prefs[i] === 'en') pick = 'en'; else if (LANGS.some(function (l) { return l.code === prefs[i]; })) pick = prefs[i]; }
    }
    pick = LANGS.some(function (l) { return l.code === pick; }) ? pick : 'en';
    collect();
    if (pick !== 'en') choose(pick, false); else apply('en');
    /* for making the translation lists: ?i18n=dump shows every English text on the page */
    if (q === 'dump' || /[?&]i18n=dump/.test(location.search)) {
      var keys = []; var seen = {};
      blocks.concat(attrs, metas, [{ key: norm(titleEn) }, { key: NOTE }, { key: LEGAL }]).forEach(function (b) { if (!seen[b.key]) { seen[b.key] = 1; keys.push(b.key); } });
      var pre = document.createElement('pre'); pre.id = 'i18n-dump'; pre.textContent = JSON.stringify(keys); document.body.appendChild(pre);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
