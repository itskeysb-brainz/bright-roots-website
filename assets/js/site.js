(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var CFG = w.BR || {};

  $$('[data-link]').forEach(function (a) {
    var k = a.getAttribute('data-link'), u = CFG.links && CFG.links[k];
    if (k === 'whatsapp' && CFG.whatsapp) u = 'https://wa.me/' + CFG.whatsapp;
    if (u) a.setAttribute('href', u);
  });
  var yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* header */
  var hd = $('#hd'), tl = $('.tl'), ticking = false;
  function onScroll() {
    var y = w.pageYOffset;
    if (hd) hd.classList.toggle('is-stuck', y > 40);
    if (tl) {
      var r = tl.getBoundingClientRect(), p = (w.innerHeight * 0.6 - r.top) / r.height;
      tl.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
      $$('.ts', tl).forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < w.innerHeight * 0.65); });
    }
    ticking = false;
  }
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  w.addEventListener('resize', onScroll);
  onScroll();

  /* side menu */
  var burger = $('#burger'), drawer = $('#drawer'), ov = $('#drOv');
  function menu(open) {
    d.body.classList.toggle('menu-open', open);
    if (burger) {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (drawer) drawer.setAttribute('aria-hidden', !open);
  }
  if (burger) burger.addEventListener('click', function () { menu(!d.body.classList.contains('menu-open')); });
  if (ov) ov.addEventListener('click', function () { menu(false); });
  $$('.dr-link, .dr-more a, .dr-cta').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); closeLb(); } });

  /* reveal on scroll */
  var rv = $$('.rv');
  $$('[data-stagger]').forEach(function (g) {
    var step = parseFloat(g.getAttribute('data-stagger')) || 0.1;
    Array.prototype.slice.call(g.children).forEach(function (c, i) {
      c.classList.add('rv');
      c.style.setProperty('--d', (i * step).toFixed(2) + 's');
      rv.push(c);
    });
  });
  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (t) { io.observe(t); });
  } else {
    rv.forEach(function (t) { t.classList.add('in'); });
  }

  /* home hero */
  var hero = $('#hero');
  if (hero) {
    var slides = $$('.slide', hero), dotsBox = $('#dots'), h1 = $('#h1'), kick = $('#hKick'), copy = $('#hCopy');
    var cur = 0, timer, speed = CFG.speed || 6500;
    var dots = slides.map(function (s, i) {
      var b = d.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show slide ' + (i + 1));
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      return b;
    });
    function go(i) {
      i = (i + slides.length) % slides.length;
      var changed = i !== cur;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      dots.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      if (changed) {
        copy.classList.add('swap');
        setTimeout(function () {
          h1.textContent = slides[i].getAttribute('data-h');
          kick.textContent = slides[i].getAttribute('data-k');
          copy.classList.remove('swap');
        }, 350);
      }
      cur = i;
      clearTimeout(timer);
      timer = setTimeout(function () { go(cur + 1); }, speed);
    }
    $('#next').addEventListener('click', function () { go(cur + 1); });
    $('#prev').addEventListener('click', function () { go(cur - 1); });
    var sx = 0;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    });
    d.addEventListener('visibilitychange', function () { if (d.hidden) clearTimeout(timer); else go(cur); });
    go(0);
  }

  /* photo slideshows inside split panels */
  $$('.show').forEach(function (box) {
    var sl = $$('.sl', box), db = $('.sd', box), i = 0, t;
    if (sl.length < 2) return;
    var bs = sl.map(function (s, k) {
      var b = d.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Photo ' + (k + 1));
      b.addEventListener('click', function () { show(k); });
      db.appendChild(b);
      return b;
    });
    function show(n) {
      i = n % sl.length;
      sl.forEach(function (s, k) { s.classList.toggle('on', k === i); bs[k].classList.toggle('on', k === i); });
      clearTimeout(t);
      t = setTimeout(function () { show(i + 1); }, 4200);
    }
    show(0);
  });

  /* review slider */
  $$('[data-slider]').forEach(function (box) {
    var view = $('.sl-view', box), track = $('.sl-track', box), cards = $$('.rcard', track), dotsBox = $('.sl-dots', box);
    var idx = 0, per = 3, timer, dots = [];
    function calc() { per = parseInt(getComputedStyle(box).getPropertyValue('--per'), 10) || 3; }
    function pages() { return Math.max(1, cards.length - per + 1); }
    function build() {
      dotsBox.innerHTML = '';
      dots = [];
      for (var i = 0; i < pages(); i++) (function (i) {
        var b = d.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Review ' + (i + 1));
        b.addEventListener('click', function () { to(i); });
        dotsBox.appendChild(b);
        dots.push(b);
      })(i);
    }
    function to(i) {
      var n = pages();
      idx = (i + n) % n;
      var step = cards[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 24);
      track.style.transform = 'translateX(' + (-idx * step) + 'px)';
      dots.forEach(function (b, k) { b.classList.toggle('on', k === idx); });
      clearTimeout(timer);
      timer = setTimeout(function () { to(idx + 1); }, 5200);
    }
    $('.ar.l', box).addEventListener('click', function () { to(idx - 1); });
    $('.ar.r', box).addEventListener('click', function () { to(idx + 1); });
    var sx = 0, drag = false;
    view.addEventListener('pointerdown', function (e) { sx = e.clientX; drag = true; });
    w.addEventListener('pointerup', function (e) {
      if (!drag) return;
      drag = false;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 40) to(idx + (dx < 0 ? 1 : -1));
    });
    box.addEventListener('mouseenter', function () { clearTimeout(timer); });
    box.addEventListener('mouseleave', function () { to(idx); });
    w.addEventListener('resize', function () { calc(); build(); to(Math.min(idx, pages() - 1)); });
    calc(); build(); to(0);
  });

  /* video tour */
  var play = $('#play'), vid = $('#video'), pl = $('#player');
  if (play && vid) {
    var closeTour = function () { vid.pause(); vid.currentTime = 0; vid.controls = false; pl.classList.remove('go'); };
    play.addEventListener('click', function () { pl.classList.add('go'); vid.controls = true; vid.play(); });
    var tx = $('#tourX');
    if (tx) tx.addEventListener('click', closeTour);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pl.classList.contains('go')) closeTour(); });
  }

  /* lightbox and gallery filters */
  var lb = $('#lb'), lbImg = lb && $('img', lb), set = [], li = 0;
  function openLb(i) {
    li = (i + set.length) % set.length;
    lbImg.src = set[li].src;
    lbImg.alt = set[li].alt;
    lb.classList.add('open');
  }
  function closeLb() { if (lb) lb.classList.remove('open'); }
  if (lb) {
    $('.x', lb).addEventListener('click', closeLb);
    $('.p', lb).addEventListener('click', function (e) { e.stopPropagation(); openLb(li - 1); });
    $('.n', lb).addEventListener('click', function (e) { e.stopPropagation(); openLb(li + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowRight') openLb(li + 1);
      if (e.key === 'ArrowLeft') openLb(li - 1);
    });
    $$('[data-lb]').forEach(function (grp) {
      grp.addEventListener('click', function (e) {
        var img = e.target.closest('img');
        if (!img) return;
        set = $$('img', grp).filter(function (m) { var f = m.closest('figure'); return !f || !f.classList.contains('hide'); });
        set = set.filter(function (m, k, a) { return a.findIndex(function (z) { return z.src === m.src; }) === k; });
        openLb(set.findIndex(function (m) { return m.src === img.src; }));
      });
    });
  }
  $$('.filters').forEach(function (f) {
    var figs = $$('.masonry figure');
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      $$('button', f).forEach(function (x) { x.classList.toggle('on', x === b); });
      var c = b.getAttribute('data-f');
      figs.forEach(function (fg) { fg.classList.toggle('hide', c !== 'all' && fg.getAttribute('data-c').split(' ').indexOf(c) < 0); });
    });
  });


  /* home gallery carousel */
  var gc = $('#gcar');
  if (gc) {
    var gStep = function () { var c = $('.gcard', gc); return c ? c.getBoundingClientRect().width + 16 : 280; };
    $('#gNext').addEventListener('click', function () {
      if (gc.scrollLeft + gc.clientWidth >= gc.scrollWidth - 8) gc.scrollTo({ left: 0 }); else gc.scrollBy({ left: gStep() });
    });
    $('#gPrev').addEventListener('click', function () {
      if (gc.scrollLeft <= 8) gc.scrollTo({ left: gc.scrollWidth }); else gc.scrollBy({ left: -gStep() });
    });
  }

  /* forms open WhatsApp with the message ready */
  $$('form[data-wa]').forEach(function (form) {
    var ok = $('.ok', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website && form.website.value) return;
      var lines = [form.getAttribute('data-wa')];
      $$('label', form).forEach(function (l) {
        var f = $('input,select,textarea', l);
        if (!f || f.name === 'website' || f.type === 'checkbox' || !f.value) return;
        lines.push(l.childNodes[0].textContent.trim() + ': ' + f.value);
      });
      var picks = $$('input[type=checkbox]:checked', form).map(function (c) { return c.value; });
      if (picks.length) lines.splice(1, 0, 'Interested in: ' + picks.join(', '));
      w.open('https://wa.me/' + (CFG.whatsapp || '256700436527') + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
      if (ok) { ok.textContent = CFG.ok || 'Opening WhatsApp. Thank you!'; ok.classList.add('show'); }
      form.reset();
    });
  });
})();
