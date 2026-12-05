/* Сайт Марины Дзюбы «Вверх ногами» — всё движение и поведение страницы.
   Собрано 2026-11-17 из прежних telo.js, sw.js, v23.js, v29.js: оставлено только то, что работает в утверждённом варианте. */
(function () {
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  if (location.hash === '#chisto') root.classList.add('chisto');   /* показ без пометок-вопросов к Марине */
  var reduce = q.has('static') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desk = matchMedia('(min-width: 901px)').matches;
  var anim = !reduce && !!window.gsap && !!window.ScrollTrigger;
  var IO = 'IntersectionObserver' in window;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  if (!anim) root.classList.add('bez-dvizheniya');

  /* ---------- шум: зерно плёнки поверх страницы, рисуется в браузере ---------- */
  (function () {
    var c = document.createElement('canvas'), n = 180; c.width = c.height = n;
    var x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = Math.random() < 0.5 ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = Math.random() * (v ? 34 : 26);
    }
    x.putImageData(im, 0, 0);
    root.style.setProperty('--grain', 'url(' + c.toDataURL('image/png') + ')');
  })();

  /* ---------- имя на первом экране: обе строки одного размера ---------- */
  function fitName() {
    var name = $('.hero .name'); if (!name) return;
    var hero = $('.hero'), cp0 = $('.hero .copy');
    if (!desk && cp0) hero.style.setProperty('--cb', cp0.offsetHeight + 'px');
    var lines = $$('.fit', name), H = name.clientHeight, cs = getComputedStyle(name), widest = 0;
    lines.forEach(function (s) {
      s.style.setProperty('--fs', '100px');
      var r = document.createRange(); r.selectNodeContents(s);
      widest = Math.max(widest, r.getBoundingClientRect().width);
    });
    var byW, byH = Infinity;
    if (desk) {   /* на компьютере имя вверху слева, до арки (68 % ширины) и выше дюн (75 % высоты) */
      byW = 100 * (innerWidth * 0.68 - parseFloat(cs.paddingLeft)) / widest;
      /* 2026-12-05: и не заходит под ноги Марины на первом экране — ноги на рисунке начинаются на 39 % его ширины (сцена перевёрнута, поэтому считаем от левого края рисунка; рисунок сдвинут на половину ширины к центру) */
      var fig = $('.hero .bumaga');
      if (fig && fig.offsetWidth) byW = Math.min(byW, 100 * (fig.offsetLeft - fig.offsetWidth * 0.5 + fig.offsetWidth * 0.39 - 28 - parseFloat(cs.paddingLeft)) / widest);
      byH = (H * 0.75 - parseFloat(cs.paddingTop) - (cp0 ? cp0.offsetHeight : 0) - H * 0.035) / (lines.length * 0.86);
    } else {
      /* 2026-12-05: на телефоне имя не заходит на фигуру — оно занимает не больше 36 % сцены, Марина висит над ним целиком */
      byW = 100 * name.clientWidth * 0.92 / widest;
      byH = (H * 0.36 - parseFloat(cs.paddingTop)) / (lines.length * 0.95);
    }
    var fs = Math.floor(Math.min(byW, byH));
    lines.forEach(function (s) { s.style.setProperty('--fs', fs + 'px'); });
    if (!desk) hero.style.setProperty('--nh', Math.ceil(parseFloat(cs.paddingTop) + lines.length * 0.95 * fs + 4) + 'px');
    if (desk) hero.style.setProperty('--nb', Math.round(parseFloat(cs.paddingTop) + lines.length * 0.86 * fs + H * 0.03) + 'px');
  }
  fitName();
  if (document.fonts) document.fonts.ready.then(fitName);

  /* ---------- шапка и нижняя кнопка берут цвета главы на экране; колонка чакр подсвечивает главу ---------- */
  var top = $('.top'), dock = $('.dock'), chLinks = $$('.chakry a');
  function setPal(p) {
    if (!p) return;
    [top].forEach(function (el) { if (!el) return; el.classList.remove('p-light', 'p-dark'); el.classList.add('p-' + p); });
    root.dataset.pal = p;
  }
  /* 2026-11-20: нижняя кнопка берёт цвета блока, который прямо под ней (а не в середине экрана) — всегда контрастна фону */
  function setDockPal(p) { if (!p || !dock) return; dock.classList.remove('p-light', 'p-dark'); dock.classList.add('p-' + p); }
  function setCh(n) {
    n = +n; if (!n) return;
    root.dataset.ch = n;
    chLinks.forEach(function (a) {
      a.classList.toggle('on', n > 7 || +a.dataset.ch === n);
      if (+a.dataset.ch === n) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  setCh(1);
  if (IO) {
    var palIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { setPal(e.target.dataset.pal); setCh(e.target.dataset.ch); } });
    }, { rootMargin: '-50% 0px -50% 0px' });
    $$('[data-pal]').forEach(function (s) { palIO.observe(s); });
    var dockPalIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setDockPal(e.target.dataset.pal); });
    }, { rootMargin: '-91% 0px -2% 0px' });
    $$('[data-pal]').forEach(function (s) { dockPalIO.observe(s); });
    /* нижняя кнопка на телефоне не дублирует кнопку первого экрана и не висит над «Напишите мне» и подвалом */
    var heroBtn = $('.hero .cta .btn'), chipsBox = $('#start .chips'), vis = { hero: true, start: false, foot: false };
    var dockIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target === heroBtn ? 'hero' : e.target.tagName === 'FOOTER' ? 'foot' : 'start'] = e.isIntersecting; });
      root.classList.toggle('dock-off', vis.hero || vis.start || vis.foot);
    });
    dockIO.observe(heroBtn); dockIO.observe(chipsBox); dockIO.observe($('footer'));
    /* 2026-12-05: над подвалом колонка чакр на телефоне прячется (стиль html.v-futere) */
    new IntersectionObserver(function (es) { root.classList.toggle('v-futere', es[0].isIntersecting); }, { rootMargin: '0px 0px -35% 0px' }).observe($('footer'));
    root.classList.add('dock-off');
    /* на первом экране в шапке только знак, без имени */
    root.classList.add('na-glavnom');
    new IntersectionObserver(function (es) { root.classList.toggle('na-glavnom', es[0].intersectionRatio > 0.5); }, { threshold: [0, 0.5, 1] }).observe($('.hero'));
  }

  /* ---------- меню на телефоне ---------- */
  var mBtn = $('.menu-btn');
  function menu(open) { root.classList.toggle('menu-open', open); if (mBtn) { mBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); mBtn.textContent = open ? 'Закрыть' : 'Меню'; } }
  if (mBtn) {
    mBtn.addEventListener('click', function () { menu(!root.classList.contains('menu-open')); });
    $$('#razdely a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { menu(false); mBtn.focus(); } });
  }

  /* ---------- «Напишите мне»: готовый текст, копирование, мессенджеры ---------- */
  var note = $('#note'), status = $('#status'), chips = $$('.chips button');
  function pick(i) {
    chips.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    note.textContent = chips[i].dataset.m; status.textContent = '';
  }
  chips.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
  $$('[data-chip]').forEach(function (a) { a.addEventListener('click', function () { pick(+a.dataset.chip); }); });
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (ok, no) {
      var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); }
      document.body.removeChild(ta);
    });
  }
  $('#ig').addEventListener('click', function () {
    copyText(note.textContent.trim()).then(function () { status.textContent = 'Скопировано. Вставьте текст в сообщение Марине в Instagram.'; },
      function () { status.textContent = 'Не получилось скопировать. Выделите текст и скопируйте вручную.'; });
  });
  $('#wa').addEventListener('click', function () { this.href = 'https://wa.me/79283344465?text=' + encodeURIComponent(note.textContent.trim()); });

  /* ---------- видео играют, только когда видны; появившиеся вместе стартуют по очереди ---------- */
  var vOchered = 0;
  $$('video.loop').forEach(function (v) {
    v.muted = true;
    if (reduce || !IO) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        clearTimeout(v._t);
        if (e.isIntersecting) v._t = setTimeout(function () { var p = v.play(); if (p) p.catch(function () {}); }, (vOchered++ % 4) * 220);
        else v.pause();
      });
    }, { rootMargin: '100px' }).observe(v);
  });

  /* ---------- появление по прокрутке: путь в «Обо мне», зачёркивание у йоги, переписка у танца ---------- */
  function poyavlenie(sel, opts, once) {
    var items = $$(sel);
    if (reduce || !IO) { items.forEach(function (el) { el.classList.add(once); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add(once); io.unobserve(e.target); } }); }, opts);
    items.forEach(function (el) { io.observe(el); });
  }
  poyavlenie('.luna-ph', { rootMargin: '0px 0px -15% 0px' }, 'go');
  poyavlenie('.j2-z li, .ples-chat .msg, .pc-al', { rootMargin: '0px 0px -22% 0px' }, 'on');


  /* ---------- мостик: заголовок появляется, Марина поднимается из-за синей земли ---------- */
  var most = $('.mostik');
  if (most) {
    if (IO) new IntersectionObserver(function (es) { if (es[0].isIntersecting) most.classList.add('on'); }, { threshold: 0.2 }).observe(most);
    else most.classList.add('on');
    var rise = function () {
      if (reduce) { most.style.setProperty('--mrise', '0%'); return; }
      var r = most.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.85)));
      most.style.setProperty('--mrise', ((1 - p) * 34).toFixed(2) + '%');
    };
    addEventListener('scroll', rise, { passive: true }); addEventListener('resize', rise); rise();
  }

  /* ---------- танец: бумажная Марина танцует покадрово ---------- */
  (function () {
    var box = $('.dance .tanec .bumaga'); if (!box || reduce) return;
    var fr = $$('img', box), order = fr.map(function (_, i) { return i; }).concat(fr.slice(1, -1).map(function (_, i) { return fr.length - 2 - i; }));
    var k = 0, t = null, vidno = false;
    function show(i) { fr.forEach(function (im, j) { im.classList.toggle('on', j === i); }); }
    function tick() { var n = 0; do { k = (k + 1) % order.length; n++; } while (!(fr[order[k]].complete && fr[order[k]].naturalWidth > 0) && n < order.length); show(order[k]); }
    function run() { var on = vidno && !document.hidden; if (on && !t) t = setInterval(tick, 330); if (!on && t) { clearInterval(t); t = null; } }
    show(order[0]);
    if (IO) new IntersectionObserver(function (es) { vidno = es[0].isIntersecting; if (vidno) fr.forEach(function (im) { im.loading = 'eager'; }); run(); }, { rootMargin: '200px' }).observe(box);
    document.addEventListener('visibilitychange', run);
  })();

  /* ---------- практики: на компьютере фото плывёт за курсором, на телефоне нажатие открывает фото крупно ---------- */
  (function () {
    var bands = $$('.band'); if (!bands.length) return;
    var fl = $('.pr-float');
    if (fl && matchMedia('(hover:hover) and (min-width:901px)').matches) {
      var fim = $('img', fl), tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      var loop = function () {
        cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
        fl.style.setProperty('--fx', cx.toFixed(1) + 'px'); fl.style.setProperty('--fy', cy.toFixed(1) + 'px'); fl.style.setProperty('--fr', ((tx - cx) * 0.04).toFixed(2) + 'deg');
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(loop) : 0;
      };
      var aim = function (e) { tx = e.clientX + 40; ty = Math.max(70, Math.min(innerHeight - 440, e.clientY - 212)); };
      bands.forEach(function (b) {
        var th = $('.pr-th', b); if (!th) return;
        b.addEventListener('mouseenter', function (e) { fim.src = th.currentSrc || th.src; aim(e); if (!fl.classList.contains('on')) { cx = tx; cy = ty; } fl.classList.add('on'); if (!raf) raf = requestAnimationFrame(loop); });
        b.addEventListener('mousemove', function (e) { aim(e); if (!raf) raf = requestAnimationFrame(loop); });
        b.addEventListener('mouseleave', function () { fl.classList.remove('on'); });
      });
      $$('.band .pr-th').forEach(function (t) { t.loading = 'eager'; });
    }
    var box = document.createElement('div'); box.className = 'pr-big'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Фото практики');
    box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="pr-big-x" aria-label="Закрыть">Закрыть</button>';
    document.body.appendChild(box);
    var bim = $('img', box), cap = $('figcaption', box), last = null;
    function close() { box.classList.remove('on'); if (last && last.focus) last.focus(); }
    box.addEventListener('click', close);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
    bands.forEach(function (b) {
      var th = $('.pr-th', b), nm = $('.bn', b); if (!th) return;
      b.addEventListener('click', function (e) {
        if (!matchMedia('(max-width:900px),(hover:none)').matches || e.target.closest('a,button')) return;
        bim.src = th.currentSrc || th.src; bim.alt = th.alt || ''; cap.textContent = nm ? nm.textContent.trim() : ''; last = b;
        box.classList.add('on'); $('.pr-big-x', box).focus();
      });
    });
  })();

  /* марафон: 2026-11-20 вместо рисунка с путём по чакрам — фото Марины (IMG_6083), движения нет */

  /* ---------- загрузка: знак с чакрами, потом кляксы заливают экран и стекают — открывается сайт ---------- */
  var intro = $('#intro'), CH = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], tick = null, voshel = false;
  function blob(seed) {   /* мягкая неровная клякса радиуса ~1 */
    var pts = [], N = 9, r = function (i) { var s = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return s - Math.floor(s); };
    for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2, rad = 0.72 + r(i) * 0.5; pts.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
    var mid = function (a, b) { return ((a[0] + b[0]) / 2).toFixed(3) + ' ' + ((a[1] + b[1]) / 2).toFixed(3); };
    var p = 'M' + mid(pts[N - 1], pts[0]);
    for (var j = 0; j < N; j++) { var c = pts[j], nx = pts[(j + 1) % N]; p += ' Q' + c[0].toFixed(3) + ' ' + c[1].toFixed(3) + ' ' + mid(c, nx); }
    return p + 'Z';
  }
  function enter() {
    if (voshel) return; voshel = true;
    clearInterval(tick);
    try { sessionStorage.setItem('intro', '1'); } catch (e) {}
    var otkryt = function () { root.classList.remove('intro-on'); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
    if (reduce || !window.gsap) { otkryt(); return; }
    setTimeout(otkryt, 1800);   /* страховка, если вкладка в фоне и анимация не доиграла */
    var W = innerWidth, H = innerHeight, ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'klyaksy'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var paths = [[.18, .3], [.72, .22], [.5, .62], [.88, .7], [.12, .82], [.4, .12], [.62, .9]].map(function (s, i) {
      var g = document.createElementNS(ns, 'g'); g.setAttribute('transform', 'translate(' + (s[0] * W).toFixed(1) + ' ' + (s[1] * H).toFixed(1) + ')');
      var p = document.createElementNS(ns, 'path'); p.setAttribute('d', blob(i + 1.7)); g.appendChild(p); svg.appendChild(g); return p;
    });
    document.body.appendChild(svg);
    gsap.set(paths, { scale: 0, svgOrigin: '0 0' });
    gsap.timeline({ onComplete: function () { svg.remove(); } })
      .to(paths, { scale: Math.hypot(W, H) * 0.62, rotation: function (i) { return i % 2 ? 25 : -25; }, duration: 0.7, ease: 'power2.in', stagger: { each: 0.045, from: 'random' } })
      .add(otkryt)
      .to(paths, { scale: 0, rotation: 0, duration: 0.75, ease: 'power3.inOut', stagger: { each: 0.045, from: 'random' } }, '+=0.08');
  }
  if (intro && root.classList.contains('intro-on')) {
    var use = $('.ic use', intro), ic = $('.ic', intro), k = 0;
    tick = setInterval(function () { k = (k + 1) % 7; use.setAttribute('href', '#' + CH[k]); ic.style.setProperty('--cc', 'var(--' + CH[k] + ')'); }, 320);
    /* ждём только картинки первого экрана; заставка — от 0,6 до 2 с */
    var t0 = Date.now(), gotovo = function () { setTimeout(enter, Math.max(0, 600 - (Date.now() - t0))); };
    Promise.all($$('.hero .mir img, .hero .bumaga img.on').map(function (im) {
      return im.complete ? 0 : new Promise(function (r) { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); });
    })).then(gotovo);
    setTimeout(gotovo, 2000);
  }

  if (!anim) return;

  /* ================= сцены по прокрутке (GSAP ScrollTrigger) ================= */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  root.classList.add('anim');
  ScrollTrigger.addEventListener('refreshInit', fitName);
  var S = 0.4;

  /* якоря меню — плавно */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var el = $(id); if (!el) return;
    e.preventDefault();
    scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'smooth' });
  });

  /* первый экран, строго по порядку: мир перевёрнут → переворот → Марина стоит на руках (пауза) → «ворона» → выпад */
  (function () {
    var hero = $('.hero'), stage = $('.stage', hero), bk = $$('.bumaga img', hero), bi = 0;
    var FLIP = 0.4, VORONA = 0.64, VYPAD = 0.84;   /* доли прокрутки сцены: до FLIP — переворот, до VORONA — стойка */
    function kadr(t) {
      var i = t < VORONA ? 0 : t < VYPAD ? 1 : 2, im = bk[i];
      if (i === bi || !im || !im.complete || !im.naturalWidth) return;   /* кадр ещё не загрузился — оставляем прежний */
      bi = i; bk.forEach(function (x) { x.classList.toggle('on', x === im); });
    }
    root.classList.add('kolonka-v-geroe');   /* пока мир перевёрнут, колонка чакр — внутри первого экрана */
    gsap.timeline({ onUpdate: function () { var t = this.progress(); kadr(t); root.classList.toggle('kolonka-v-geroe', t < FLIP); },
      scrollTrigger: { trigger: hero, start: 'top top', end: desk ? '+=160%' : '+=140%', pin: true, scrub: S, invalidateOnRefresh: true,
        onLeave: function () { root.classList.remove('kolonka-v-geroe'); } } })
      .to($('.hint', hero), { opacity: 0, duration: 0.08 }, 0)
      .fromTo(stage, { rotation: 180 }, { rotation: 0, ease: 'power2.inOut', duration: FLIP }, 0)
      .fromTo($('.copy', hero), { autoAlpha: desk ? 0 : 1 }, { autoAlpha: 1, duration: 0.1, ease: 'none' }, FLIP - 0.06)
      .to({}, { duration: 1 - FLIP }, FLIP);   /* остаток сцены — смена кадров в kadr() */
  })();

  /* «От тишины к огню»: синяя половина наезжает на светлую */
  (function () {
    var sp = $('.sp'), r = $('.lay.r', sp), o = { s: 50 }, og = { p: 0 };
    root.classList.add('sp-svet');   /* 2026-12-05: пока слева светлая половина, колонка чакр — в светлой теме (стиль html.sp-svet[data-ch="3"]) */
    gsap.timeline({ scrollTrigger: { trigger: sp, start: 'top top', end: desk ? '+=55%' : '+=50%', pin: true, scrub: S } })
      .to(o, { s: 0, ease: 'power1.inOut', duration: 0.5, onUpdate: function () { r.style.clipPath = 'inset(0 0 0 ' + o.s.toFixed(2) + '%)'; root.classList.toggle('sp-svet', o.s > 4.5); } }, 0.5)
      /* 2026-11-20 «Огонь внутри»: --p от 0 до 1 — по нему загорается Манипура у Марины и расходятся круги */
      .to(og, { p: 1, ease: 'none', duration: 1, onUpdate: function () { sp.style.setProperty('--p', og.p.toFixed(4)); } }, 0);
  })();

  /* «Онлайн»: экран включается — сначала светлая полоска, потом весь экран (2026-11-18: экран варианта C) */
  (function () {
    var sc = $('.onl-scr'); if (!sc) return;
    var o = { a: 50, b: 50 };
    function upd() { sc.style.clipPath = 'inset(calc(' + o.a.toFixed(2) + '% - 2px) ' + o.b.toFixed(2) + '% calc(' + o.a.toFixed(2) + '% - 2px) ' + o.b.toFixed(2) + '% round 22px)'; }
    upd();
    gsap.timeline({ scrollTrigger: { trigger: sc, start: 'top 85%', end: 'top 40%', scrub: S } })
      .to(o, { b: 0, ease: 'power1.out', duration: 0.45, onUpdate: upd }, 0)
      .to(o, { a: 0, ease: 'power2.inOut', duration: 0.55, onUpdate: upd }, 0.45);
  })();

  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
