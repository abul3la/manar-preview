/* منار المصلحين — homepage interactions.
   Everything essential is in the HTML; this file only enhances it. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktop = window.matchMedia('(min-width: 1024px)');
  var canMove = function () { return !reduce.matches; };
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var EASE = 'cubic-bezier(.22,1,.36,1)';

  /* ---------------- header: scrolled state + current section ---------------- */
  var header = $('.site-header');
  var onScrollHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var sectionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { sectionIO.observe(s); });
  }

  /* ---------------- mobile menu ---------------- */
  var toggle = $('.menu-toggle'), menu = $('#mobile-menu'), toggleLabel = $('.menu-toggle-label');
  $$('#mobile-menu li').forEach(function (li, i) { li.style.setProperty('--k', i); });
  function menuFocusables() { return $$('a, button', menu).concat([toggle]); }
  function openMenu() {
    menu.hidden = false; menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true'); toggleLabel.textContent = 'إغلاق';
    root.classList.add('menu-open');
    var first = $('a', menu); if (first) first.focus();
  }
  function closeMenu(returnFocus) {
    if (menu.hidden) return;
    menu.hidden = true; menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false'); toggleLabel.textContent = 'القائمة';
    root.classList.remove('menu-open');
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', function () { menu.hidden ? openMenu() : closeMenu(true); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(false); });
  doc.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { closeMenu(true); return; }
    if (e.key === 'Tab') {
      var f = menuFocusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  desktop.addEventListener ? desktop.addEventListener('change', function (m) { if (m.matches) closeMenu(false); }) : null;

  /* ---------------- line splitting (keeps Arabic words whole, so letters stay joined) ---------------- */
  function splitLines(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    var words = text.split(' ');
    el.textContent = '';
    var spans = words.map(function (w, i) {
      var s = doc.createElement('span'); s.textContent = w; s.style.display = 'inline-block';
      el.appendChild(s); if (i < words.length - 1) el.appendChild(doc.createTextNode(' '));
      return s;
    });
    var lines = [], top = null;
    spans.forEach(function (s) {
      var t = Math.round(s.offsetTop);
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.textContent = '';
    return lines.map(function (ws) {
      var ln = doc.createElement('span'); ln.className = 'ln'; ln.textContent = ws.join(' ');
      el.appendChild(ln); return ln;
    });
  }
  function revealLines(lines, baseDelay) {
    return lines.map(function (ln, i) {
      return ln.animate([
        { clipPath: 'inset(-.5em -.2em -.5em 100%)', transform: 'translateY(.18em)' },
        { clipPath: 'inset(-.5em -.2em -.5em -.2em)', transform: 'none' }
      ], { duration: 760, delay: (baseDelay || 0) + i * 90, easing: EASE, fill: 'backwards' });
    });
  }

  /* ---------------- moment 2 · hero → message ---------------- */
  var hero = $('.hero'), heroCopy = $('.hero-copy'), heroVisual = $('.hero-visual');
  var message = $('.message'), msgTitle = $('.message-title');
  var msgParts = [msgTitle, $('.message-body'), $('.why')];
  if (canMove() && 'IntersectionObserver' in window) {
    root.classList.add('motion');
    var vh = window.innerHeight;
    msgParts.forEach(function (el) { if (el.getBoundingClientRect().top < vh * 0.9) el.classList.add('is-in'); });
    var msgIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); msgIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    msgParts.forEach(function (el) { if (!el.classList.contains('is-in')) msgIO.observe(el); });
    // safety net: never leave the message hidden
    setTimeout(function () { msgParts.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); }); }, 2500);
  }

  // scroll-linked, desktop only: the hero recedes while the teal sheet rises over it. Native scrolling is untouched.
  var ticking = false;
  function heroFrame() {
    ticking = false;
    if (!desktop.matches || !canMove()) { heroCopy.style.transform = ''; heroCopy.style.opacity = ''; heroVisual.style.transform = ''; message.style.removeProperty('--msg-r'); return; }
    var h = window.innerHeight, top = message.getBoundingClientRect().top;
    var p = Math.min(1, Math.max(0, (h * 0.86 - top) / (h * 0.7)));
    heroCopy.style.transform = 'translate3d(0,' + (-p * 56).toFixed(1) + 'px,0)';
    heroCopy.style.opacity = (1 - p * 0.55).toFixed(3);
    heroVisual.style.transform = 'translate3d(0,' + (p * 36).toFixed(1) + 'px,0)';
    message.style.setProperty('--msg-r', (44 * (1 - p)).toFixed(1) + 'px');
  }
  function requestHero() { if (!ticking) { ticking = true; requestAnimationFrame(heroFrame); } }
  window.addEventListener('scroll', requestHero, { passive: true });
  window.addEventListener('resize', requestHero);
  heroFrame();

  /* ---------------- moment 3 · programs explorer ---------------- */
  var data = window.MANAR_PROGRAMS;
  var explorer = $('[data-explorer]');
  if (data && explorer) initExplorer();

  function initExplorer() {
    var CATS = { electronic: 'البرامج الإلكترونية', courses: 'الدورات الإلكترونية', seasonal: 'البرامج الموسمية' };
    var byId = {}, catOf = {};
    Object.keys(data).forEach(function (c) { data[c].forEach(function (p, i) { byId[p.id] = p; catOf[p.id] = c; p.index = i; }); });
    var tabs = $$('.cat-tab', explorer);
    var lists = { electronic: $('#list-electronic'), courses: $('#list-courses'), seasonal: $('#list-seasonal') };
    var panel = $('#program-panel'), art = $('.feature-arch', panel), title = $('#feature-title');
    var f = { cat: $('[data-f="cat"]', panel), pos: $('[data-f="pos"]', panel), summary: $('[data-f="summary"]', panel), facts: $('[data-f="facts"]', panel), actions: $('[data-f="actions"]', panel) };
    var state = { cat: 'electronic', id: 'aalem' };
    var anims = [];

    function showList(cat) {
      Object.keys(lists).forEach(function (c) { lists[c].hidden = c !== cat; });
      tabs.forEach(function (t) {
        var on = t.dataset.cat === cat;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
    }
    function markCurrent(id) {
      $$('[data-program]', explorer).forEach(function (b) {
        if (b.dataset.program === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      var cur = $('[data-program="' + id + '"]', explorer);
      if (cur && !desktop.matches) {
        var rail = cur.closest('ol');
        if (rail) {
          var r = rail.getBoundingClientRect(), b = cur.getBoundingClientRect();
          if (b.left < r.left + 16 || b.right > r.right - 16) {
            rail.scrollBy({ left: (b.left + b.width / 2) - (r.left + r.width / 2), behavior: canMove() ? 'smooth' : 'auto' });
          }
        }
      }
    }
    function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function arrowSvg(path, ext) {
      var ns = 'http://www.w3.org/2000/svg', s = doc.createElementNS(ns, 'svg'), p = doc.createElementNS(ns, 'path');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico' + (ext ? ' ico-ext' : '')); s.setAttribute('aria-hidden', 'true');
      p.setAttribute('d', path); s.appendChild(p); return s;
    }
    function contactButton() {
      var a = el('a', 'btn btn-primary', 'تواصل معنا '); a.href = '#contact';
      a.appendChild(arrowSvg('M19 12H5M11 6l-6 6 6 6')); return a;
    }

    function fill(p, cat) {
      var total = data[cat].length;
      f.cat.textContent = CATS[cat];
      f.pos.textContent = p ? String(p.index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') : '';
      f.pos.parentNode.classList.toggle('no-pos', !p);
      title.textContent = p ? p.title : CATS[cat];
      f.summary.textContent = '';
      f.facts.textContent = '';
      f.actions.textContent = '';
      if (p && p.summary) {
        f.summary.textContent = p.summary;
      } else if (p) {
        f.summary.textContent = 'لم تجد البرنامج المناسب؟ تواصل معنا وسنساعدك في اختيار البرنامج الأنسب لاحتياجاتك التعليمية';
      } else {
        f.summary.textContent = 'لا توجد برامج موسمية معروضة حاليًا. تواصل معنا وسنساعدك في اختيار البرنامج الأنسب لاحتياجاتك التعليمية';
      }
      (p ? p.facts : []).forEach(function (pair) {
        var d = el('div'); d.appendChild(el('dt', null, pair[0])); d.appendChild(el('dd', null, pair[1])); f.facts.appendChild(d);
      });
      f.facts.hidden = !(p && p.facts.length);
      if (p && p.url) {
        var a = el('a', 'btn btn-primary', 'التفاصيل والتسجيل '); a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
        a.appendChild(arrowSvg('M7 17 17 7M9 7h8v8', true));
        a.appendChild(el('span', 'sr-only', '(يفتح في نافذة جديدة)'));
        f.actions.appendChild(a);
        var src = el('span', 'feature-source', 'ahmadalsayed.net'); src.dir = 'ltr'; f.actions.appendChild(src);
      } else {
        f.actions.appendChild(contactButton());
      }
      panel.style.setProperty('--tint', p ? p.tint : '#E9E4DC');
    }

    function srcFor(p) {
      if (p && p.logo) return 'assets/img/' + p.logo + '.webp';
      return p ? 'assets/img/lecture-1000.webp' : 'assets/img/library-1000.webp';
    }
    var swapToken = 0, wanted = null;
    function swapImage(p, animate) {
      var src = srcFor(p), isPhoto = !(p && p.logo);
      if (wanted === null) { var first = $('.feature-img', art); wanted = first ? first.getAttribute('src') : ''; }
      if (wanted === src) return;
      wanted = src;
      var token = ++swapToken;
      var img = new Image();
      img.alt = ''; img.decoding = 'async';
      img.className = 'feature-img ' + (isPhoto ? 'is-photo' : 'is-logo');
      img.src = src;
      var placed = false;
      var fadeOld = function (dur) {
        $$('.feature-img', art).forEach(function (o) {
          if (o === img || o.dataset.leaving) return;
          o.dataset.leaving = '1';
          if (animate && o.animate) {
            var a = o.animate([{ opacity: getComputedStyle(o).opacity }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' });
            a.onfinish = function () { o.remove(); };
          } else { o.remove(); }
        });
      };
      /* slow network: clear the previous program's image rather than leave it under the new title */
      var slow = setTimeout(function () { if (!placed && token === swapToken) fadeOld(200); }, 140);
      var place = function () {
        clearTimeout(slow);
        if (token !== swapToken) return; /* a newer selection won */
        placed = true;
        if (!isPhoto && img.naturalWidth / img.naturalHeight > 1.6) img.classList.add('is-wide');
        art.appendChild(img);
        if (animate && img.animate) img.animate([{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
        fadeOld(420);
      };
      if (img.decode) img.decode().then(place, place); else place();
    }
    /* warm the cache after load so later swaps are instant */
    function warmImages() {
      var seen = {};
      Object.keys(data).forEach(function (k) { data[k].forEach(function (p) { seen[srcFor(p)] = 1; }); });
      seen[srcFor(null)] = 1;
      Object.keys(seen).forEach(function (s) { var i = new Image(); i.decoding = 'async'; i.src = s; });
    }
    if (doc.readyState === 'complete') setTimeout(warmImages, 1200);
    else window.addEventListener('load', function () { setTimeout(warmImages, 1200); });

    function select(id, opts) {
      opts = opts || {};
      var cat = id ? catOf[id] : (opts.cat || 'seasonal');
      var p = id ? byId[id] : null;
      if (state.id === id && state.cat === cat && !opts.force) return;
      state = { cat: cat, id: id };
      if (opts.syncTab !== false) showList(cat);
      markCurrent(id);
      var animate = canMove() && !opts.instant && typeof panel.animate === 'function';
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
      anims = [];
      fill(p, cat);
      swapImage(p, animate);
      if (animate) {
        anims = anims.concat(revealLines(splitLines(title), 0));
        [f.summary, f.facts, f.actions].forEach(function (node, i) {
          if (node.hidden) return;
          anims.push(node.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
            { duration: 460, delay: 140 + i * 70, easing: EASE, fill: 'backwards' }));
        });
        // after the reveal, return the title to plain text so it reflows naturally on resize
        var done = anims[0];
        if (done) done.finished.then(function () { if (state.id === id) title.textContent = p ? p.title : CATS[cat]; }, function () {});
      }
    }

    // initial state mirrors the server-rendered panel (برنامج عالم)
    showList('electronic');
    select('aalem', { instant: true, force: true });

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activateTab(t); });
      t.addEventListener('keydown', function (e) {
        // RTL: ArrowLeft moves to the next tab, ArrowRight to the previous one
        var k = e.key, n = null;
        if (k === 'ArrowLeft') n = tabs[(i + 1) % tabs.length];
        else if (k === 'ArrowRight') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === 'Home') n = tabs[0];
        else if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); n.focus(); activateTab(n); }
      });
    });
    function activateTab(t) {
      var cat = t.dataset.cat;
      if (state.cat === cat) { showList(cat); return; }
      var first = data[cat][0];
      showList(cat);
      select(first ? first.id : null, { cat: cat, syncTab: false });
    }

    $$('[data-program]', explorer).forEach(function (b) {
      b.setAttribute('aria-controls', 'program-panel');
      b.addEventListener('click', function () { select(b.dataset.program); });
      b.addEventListener('keydown', function (e) {
        var items = $$('[data-program]', b.closest('ol')), i = items.indexOf(b), n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') n = items[Math.min(items.length - 1, i + 1)];
        else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') n = items[Math.max(0, i - 1)];
        if (n) { e.preventDefault(); n.focus(); }
      });
    });

    // links elsewhere on the page that open a specific program (footer)
    $$('[data-select]').forEach(function (a) {
      a.addEventListener('click', function () { select(a.dataset.select); });
    });
  }

  /* ---------------- projects: footer links open the matching accordion ---------------- */
  $$('[data-open]').forEach(function (a) {
    a.addEventListener('click', function () {
      var d = $(a.getAttribute('href')); if (d && d.tagName === 'DETAILS') d.open = true;
    });
  });

  /* ---------------- preview-only forms ---------------- */
  $$('[data-preview-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = $('.form-note', form);
      if (note) { note.hidden = false; note.textContent = note.textContent; }
    });
  });
})();
