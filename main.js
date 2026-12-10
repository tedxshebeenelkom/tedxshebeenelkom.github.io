/* TEDxShebeenElkom · Turning Point — page behaviour. Nothing here needs editing. */
(function () {
  'use strict';
  document.body.classList.remove('noscript');

  var FORM = 'https://forms.gle/R341bh9LF6iWYGzs9';
  var EVENT = new Date('2026-12-18T13:00:00+02:00');
  var EB_END = new Date('2026-12-10T23:59:59+02:00');

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* arcs around the hero disc and the final band */
  function arcs(svg, cx, cy, r0, n, step, a0, a1, color, op, sw) {
    var ns = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < n; i++) {
      var r = r0 + i * step, t0 = a0 * Math.PI / 180, t1 = a1 * Math.PI / 180;
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M' + (cx + r * Math.cos(t0)) + ',' + (cy + r * Math.sin(t0)) + ' A' + r + ',' + r + ' 0 ' + (((a1 - a0 + 360) % 360) > 180 ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(t1)) + ',' + (cy + r * Math.sin(t1)));
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', sw);
      p.setAttribute('stroke-opacity', op); svg.appendChild(p);
    }
  }
  var a = document.getElementById('arcs');
  if (a) { arcs(a, 300, 300, 318, 13, 12, -150, -32, '#EB0028', .55, 1.6); arcs(a, 300, 300, 318, 9, 12, 34, 128, '#111111', .28, 1.4); }
  var f = document.getElementById('farcs');
  if (f) { arcs(f, 300, 300, 120, 16, 14, 0, 359.9, '#ffffff', .9, 1.6); }

  /* marquee: the line is written twice so the loop is seamless */
  var track = document.getElementById('track');
  if (track) {
    var words = [['Turning Point', 0], ['18 · 12 · 2026', 1], ['14 speakers', 0], ['500 seats', 1], ['Shebeen Elkom', 0], ["It's your turn", 1], ['Ideas worth spreading', 0]];
    for (var k = 0; k < 2; k++) {
      var line = el('span');
      words.forEach(function (w) {
        line.appendChild(w[1] ? el('em', null, w[0]) : document.createTextNode(w[0]));
        line.appendChild(el('i'));
      });
      track.appendChild(line);
    }
  }

  /* speakers */
  var grid = document.getElementById('grid');
  var SAFE_PHOTO = /^assets\/[A-Za-z0-9._-]+\.(webp|png|jpe?g)$/i;
  var list = (window.SPEAKERS || []).filter(function (s) { return s && s.name; })
    .slice().sort(function (x, y) { return (+x.num) - (+y.num); });
  var total = Math.max(window.TOTAL_SPEAKERS || 14, list.length);
  for (var i = 0; i < total; i++) {
    var s = list[i], isNext = !s && i === list.length;
    var card = el('article', 'card reveal' + (s ? ' live' : ' soon') + (isNext ? ' next' : '') + (s && s.cutout === false ? ' photo' : ''));
    var ph = el('div', 'ph');
    ph.appendChild(el('div', 'num', s ? String(s.num) : pad(i + 1)));
    if (s && SAFE_PHOTO.test(String(s.photo || ''))) {
      var img = el('img'); img.src = s.photo; img.alt = s.name; img.decoding = 'async'; img.width = 800; img.height = 800;
      img.addEventListener('error', function () { this.remove(); });
      ph.appendChild(img);
    } else if (!s) {
      ph.appendChild(el('div', 'q', '?'));
      if (isNext) ph.appendChild(el('span', 'badge', 'Next'));
    }
    var tx = el('div', 'tx');
    tx.appendChild(el('h3', null, s ? s.name : (isNext ? 'Who turns next?' : 'Revealed soon')));
    tx.appendChild(el('p', null, s ? (s.title || '') : (isNext ? 'Revealed next on Instagram' : 'Stay tuned')));
    card.appendChild(ph); card.appendChild(tx); grid.appendChild(card);
  }
  // closing card: fills the last row and turns browsing into booking
  var cta = el('article', 'card cta reveal');
  var top = el('div'); top.appendChild(el('div', 'kick', total + ' ideas · one stage'));
  var h = el('h3'); h.appendChild(document.createTextNode('Your seat is')); h.appendChild(el('br')); h.appendChild(document.createTextNode('waiting.'));
  top.appendChild(h); cta.appendChild(top);
  var b = el('a', 'btn js-form', 'Get your ticket →'); b.href = FORM; b.target = '_blank'; b.rel = 'noopener noreferrer';
  cta.appendChild(b); grid.appendChild(cta);

  /* host: shown when speakers.js defines window.HOST */
  var H = window.HOST;
  if (H && H.name && SAFE_PHOTO.test(String(H.photo || ''))) {
    var st = document.createElement('style');
    st.textContent = '.host{margin-top:18px;display:flex;align-items:center;gap:clamp(18px,4vw,40px);background:var(--night);color:#fff;border-radius:22px;padding:22px clamp(18px,4vw,36px);overflow:hidden;position:relative}' +
      '.host .hp{flex:0 0 auto;width:clamp(110px,18vw,170px);aspect-ratio:1;border-radius:50%;background:var(--red);overflow:hidden;position:relative}' +
      '.host .hp img{position:absolute;left:6%;bottom:0;width:88%;height:auto}' +
      '.host .kick{color:var(--red)}.host h3{font-weight:900;letter-spacing:-.04em;line-height:1;font-size:clamp(28px,4vw,46px);margin:10px 0 8px}' +
      '.host p{color:#bdb7b7;font-size:15px;max-width:52ch}';
    document.head.appendChild(st);
    var hc = el('div', 'host reveal'), hp = el('div', 'hp'), hi = el('img');
    hi.src = H.photo; hi.alt = H.name; hi.decoding = 'async'; hp.appendChild(hi);
    var ht = el('div'); ht.style.minWidth = '0';
    ht.appendChild(el('div', 'kick', 'Your host'));
    ht.appendChild(el('h3', null, H.name));
    ht.appendChild(el('p', null, H.title || ''));
    hc.appendChild(hp); hc.appendChild(ht);
    grid.parentNode.insertBefore(hc, grid.nextSibling);
  }

  /* countdowns */
  var eb = document.getElementById('eb'), ebcd = document.getElementById('ebcd'), tEarly = document.getElementById('tEarly'), days = document.getElementById('daysLeft');
  function box(t) { return el('span', null, t); }
  function tick() {
    var now = new Date();
    var d = Math.ceil((EVENT - now) / 864e5);
    if (days) days.textContent = d > 1 ? d + ' days to go' : d === 1 ? 'Tomorrow' : (now < new Date(EVENT.getTime() + 8 * 36e5) ? 'Today' : 'Thank you for coming');
    var left = EB_END - now;
    if (left > 0 && eb && ebcd) {
      eb.hidden = false;
      var dd = Math.floor(left / 864e5), hh = Math.floor(left / 36e5) % 24, mm = Math.floor(left / 6e4) % 60, ss = Math.floor(left / 1e3) % 60;
      ebcd.replaceChildren(box(dd + 'd'), box(pad(hh) + 'h'), box(pad(mm) + 'm'), box(pad(ss) + 's'));
    } else {
      if (eb) eb.hidden = true;
      if (tEarly && !tEarly.classList.contains('off')) {
        tEarly.classList.add('off'); tEarly.classList.remove('hot');
        var tg = tEarly.querySelector('.tag'); if (tg) tg.textContent = 'Closed';
      }
    }
  }
  tick(); setInterval(tick, 1000);

  /* copy the payment number */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-copy'), done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1600); };
      try { navigator.clipboard.writeText(v).then(done, function () { select(btn); }); } catch (e) { select(btn); }
    });
  });
  function select(btn) { var r = document.createRange(); r.selectNodeContents(btn.previousElementSibling); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }

  /* nav border, mobile CTA */
  var nav = document.getElementById('nav'), m = document.getElementById('mcta'), tickets = document.getElementById('tickets');
  function onScroll() {
    var y = window.scrollY || 0;
    nav.classList.toggle('scrolled', y > 8);
    var tr = tickets.getBoundingClientRect();
    m.classList.toggle('show', y > 600 && !(tr.top < window.innerHeight && tr.bottom > 0));
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* numbers count up once */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(node) {
    var to = +node.getAttribute('data-count'); if (reduce || !to) return;
    var t0 = null;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1100); node.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    node.textContent = '0'; requestAnimationFrame(step);
  }

  /* reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (it) { io.observe(it); });
  } else { items.forEach(function (it) { it.classList.add('in'); }); }
})();
