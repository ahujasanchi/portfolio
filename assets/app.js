/* Sanchi Ahuja portfolio. All content lives in data.js; this file only draws it. */
(function () {
  'use strict';
  var D = window.SITE || {};
  var doc = document;
  doc.documentElement.classList.add('js');

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isExternal(url) { return /^https?:/.test(url); }
  function linkAttrs(url) { return 'href="' + esc(url) + '"' + (isExternal(url) ? ' target="_blank" rel="noopener"' : ''); }
  function imgTag(src, alt, pos, extra) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '"' +
      (pos ? ' style="object-position:' + esc(pos) + '"' : '') + (extra || '') + '>';
  }
  function mediaTag(item) {
    if (item.video) {
      return '<video controls playsinline preload="none" poster="' + esc(item.img) + '"><source src="' + esc(item.video) + '" type="video/mp4"></video>';
    }
    return imgTag(item.img, item.alt || item.title, item.pos);
  }
  function replay(node) { node.classList.remove('swap'); void node.offsetWidth; node.classList.add('swap'); }

  /* ---------- Shared: menu, scroll reveal, lightbox ---------- */
  var toggle = $('.hd__toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = $('.hd__nav').classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var observer = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  function watch(root) {
    Array.prototype.forEach.call((root || doc).querySelectorAll('.reveal'), function (n) {
      if (observer) { observer.observe(n); } else { n.classList.add('in'); }
    });
  }

  var lb = doc.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = '<button type="button">Close</button><img alt="">';
  doc.body.appendChild(lb);
  function closeLb() { lb.classList.remove('open'); }
  lb.addEventListener('click', closeLb);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeLb(); } });
  doc.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('img[data-zoom]')) {
      $('img', lb).src = t.getAttribute('data-zoom') || t.src;
      $('img', lb).alt = t.alt;
      lb.classList.add('open');
      $('button', lb).focus();
    }
  });

  /* ---------- What I bring (skills tabs), used on Home ---------- */
  function skillsSection() {
    if (!$('#skill-tabs')) { return; }
    var skills = D.skills, si = 0, tabsEl = $('#skill-tabs'), skillEl = $('#skill');
    function drawSkills() {
      tabsEl.innerHTML = skills.map(function (s, i) {
        return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === si) + '">' + esc(s.label) + '</button>';
      }).join('');
      var s = skills[si];
      skillEl.innerHTML = '<p class="skill__lead">' + esc(s.lead) + '</p><div class="skill__body"><ul>' +
        s.proof.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
        '</ul><div class="skill__tools">Tools</div><div>' + esc(s.tools) + '</div></div>';
    }
    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      si = Number(b.getAttribute('data-i')); drawSkills();
    });
    drawSkills();
  }

  /* ---------- Testimonials slider ---------- */
  function quotesSection() {
    if (!$('#quote')) { return; }
    var quotes = D.quotes, qi = 0, quoteEl = $('#quote'), countEl = $('#quote-count');
    function drawQuote() {
      var q = quotes[qi];
      quoteEl.innerHTML = '<p class="quote__text">“' + esc(q.text) + '”</p><div class="quote__name">' + esc(q.name) + '</div><div class="quote__role">' + esc(q.role) + '</div>';
      countEl.textContent = (qi + 1) + ' / ' + quotes.length;
    }
    $('#quote-prev').addEventListener('click', function () { qi = (qi + quotes.length - 1) % quotes.length; drawQuote(); });
    $('#quote-next').addEventListener('click', function () { qi = (qi + 1) % quotes.length; drawQuote(); });
    drawQuote();
  }

  /* ---------- Home: profile and a grid of posts. A post opens in an overlay. ---------- */
  function home() {
    var posts = D.posts, cats = D.categories, filter = 'all', current = null, lastFocus = null;
    var gridEl = $('#grid'), filterEl = $('#filters');
    var modal = doc.createElement('div');
    modal.className = 'pm';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Post');
    modal.innerHTML = '<div class="pm__card"><button type="button" class="pm__close" aria-label="Close">✕</button>' +
      '<div class="pm__inner"></div>' +
      '<div class="pm__nav"><button type="button" data-step="-1" aria-label="Previous post">←</button><span></span><button type="button" data-step="1" aria-label="Next post">→</button></div></div>';
    doc.body.appendChild(modal);
    var inner = $('.pm__inner', modal), countEl = $('.pm__nav span', modal);

    function visible() { return posts.filter(function (p) { return filter === 'all' || p.cat === filter; }); }
    function show(id) {
      var list = visible(), idx = 0;
      list.forEach(function (p, i) { if (p.id === id) { idx = i; } });
      var p = list[idx]; current = p.id;
      var links = (p.links || []).map(function (l, i) {
        return '<a class="' + (i === 0 ? 'btn' : 'textlink') + '" ' + linkAttrs(l.url) + '>' + esc(l.label) + (i === 0 ? ' →' : '') + '</a>';
      }).join('');
      inner.innerHTML =
        '<div class="post__media">' + mediaTag(p) + '</div>' +
        '<div class="post__body">' +
        '<div class="eyebrow">' + esc(p.kicker) + '</div>' +
        '<h2 class="post__title">' + esc(p.title) + '</h2>' +
        '<p class="post__caption">' + esc(p.caption) + '</p>' +
        '<div class="post__tags">' + (p.tags || []).map(function (t) { return '<span class="pill">' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<div class="post__links">' + links + '</div></div>';
      countEl.textContent = (idx + 1) + ' / ' + list.length;
      replay(inner);
    }
    function open(id) {
      lastFocus = doc.activeElement;
      show(id);
      modal.classList.add('open');
      doc.body.style.overflow = 'hidden';
      $('.pm__close', modal).focus();
    }
    function close() {
      modal.classList.remove('open');
      inner.innerHTML = '';
      doc.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
    }
    function step(n) {
      var list = visible(), idx = 0;
      list.forEach(function (p, i) { if (p.id === current) { idx = i; } });
      show(list[(idx + n + list.length) % list.length].id);
    }
    modal.addEventListener('click', function (e) {
      var nav = e.target.closest('.pm__nav button');
      if (nav) { step(Number(nav.getAttribute('data-step'))); return; }
      if (e.target === modal || e.target.closest('.pm__close')) { close(); }
    });
    doc.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('open')) { return; }
      if (e.key === 'Escape') { close(); }
      if (e.key === 'ArrowRight') { step(1); }
      if (e.key === 'ArrowLeft') { step(-1); }
    });

    function drawGrid() {
      gridEl.innerHTML = visible().map(function (p) {
        return '<button type="button" class="tile" data-id="' + esc(p.id) + '" aria-label="Open post: ' + esc(p.title) + '">' +
          '<span class="tile__img">' + imgTag(p.thumb || p.img, '') + (p.video ? '<span class="tile__play">▶ Film</span>' : '') + '</span>' +
          '<span class="tile__title">' + esc(p.title) + '</span><span class="tile__cat">' + esc(cats[p.cat]) + '</span></button>';
      }).join('');
      replay(gridEl);
    }
    function drawFilters() {
      var keys = ['all'].concat(Object.keys(cats));
      filterEl.innerHTML = keys.map(function (k) {
        return '<button type="button" class="chip" data-f="' + k + '" aria-pressed="' + (k === filter) + '">' + esc(k === 'all' ? 'All' : D.filterLabels[k]) + '</button>';
      }).join('');
    }
    filterEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      filter = b.getAttribute('data-f'); drawFilters(); drawGrid();
    });
    gridEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      open(b.getAttribute('data-id'));
    });
    drawFilters(); drawGrid();
  }

  /* ---------- My story: one stop at a time ---------- */
  function story() {
    var chapters = D.chapters, i = 0;
    var wanted = parseInt((window.location.hash || '').slice(1), 10);
    if (wanted >= 1 && wanted <= chapters.length) { i = wanted - 1; }
    var barEl = $('#sbar'), labelEl = $('#slabel'), cardEl = $('#chapters'), nextEl = $('#next');
    var prevBtn = $('#sprev'), nextBtn = $('#snext'), topEl = $('#story-top');

    function chapterHtml(c, dir) {
      var photos = [{ img: c.img, alt: c.alt || c.title }].concat(c.more || []);
      var slides = photos.map(function (m, k) {
        return '<div class="show__slide' + (k === 0 ? ' on' : '') + '"><img class="show__bg" src="' + esc(m.img) + '" alt="" aria-hidden="true">' +
          '<img class="show__img" src="' + esc(m.img) + '" alt="' + esc(m.alt || '') + '"></div>';
      }).join('');
      var dots = photos.length > 1 ? '<div class="show__dots">' + photos.map(function (m, k) { return '<button type="button" data-k="' + k + '" class="' + (k === 0 ? 'on' : '') + '" aria-label="Photo ' + (k + 1) + ' of ' + photos.length + '"></button>'; }).join('') + '</div>' +
        '<button type="button" class="show__arrow show__arrow--prev" data-step="-1" aria-label="Previous photo">←</button><button type="button" class="show__arrow show__arrow--next" data-step="1" aria-label="Next photo">→</button>' +
        '<div class="show__count" aria-hidden="true">1 / ' + photos.length + '</div>' : '';
      return '<article class="chapter ' + dir + '">' +
        '<div class="chapter__top"><div class="chapter__text">' +
        '<span class="pill">' + esc(c.year) + ' · ' + esc(c.meta) + '</span>' +
        '<h2 class="chapter__title">' + esc(c.title) + '</h2>' +
        '<p class="chapter__hook">' + esc(c.hook) + '</p></div>' +
        '<div class="chapter__media"><div class="show">' + slides + dots + '</div></div></div>' +
        '<div class="steps">' + c.steps.map(function (s) {
          return '<div class="step"><div class="step__label">' + esc(s.label) + '</div>' + esc(s.text) + '</div>';
        }).join('') +
        '<div class="stat"><div class="stat__num">' + esc(c.stat) + '</div><div class="stat__label">' + esc(c.statLabel) + '</div></div>' +
        '</div></article>';
    }
    var showTimer = null;
    function startShow() {
      if (showTimer) { clearInterval(showTimer); showTimer = null; }
      var box = cardEl.querySelector('.show');
      var slides = cardEl.querySelectorAll('.show__slide'), dots = cardEl.querySelectorAll('.show__dots button'), count = cardEl.querySelector('.show__count'), k = 0;
      if (!box || slides.length < 2) { return; }
      function show(n) {
        slides[k].classList.remove('on'); dots[k].classList.remove('on');
        k = (n + slides.length) % slides.length;
        slides[k].classList.add('on'); dots[k].classList.add('on');
        count.textContent = (k + 1) + ' / ' + slides.length;
      }
      function auto() {
        if (showTimer) { clearInterval(showTimer); }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
        showTimer = setInterval(function () { show(k + 1); }, 3200);
      }
      box.addEventListener('click', function (e) {
        var arrow = e.target.closest('.show__arrow'), dot = e.target.closest('.show__dots button');
        if (arrow) { show(k + Number(arrow.getAttribute('data-step'))); auto(); }
        if (dot) { show(Number(dot.getAttribute('data-k'))); auto(); }
      });
      auto();
    }
    function draw(dir, scroll) {
      var c = chapters[i], last = i === chapters.length - 1;
      barEl.innerHTML = chapters.map(function (x, k) {
        return '<button type="button" data-i="' + k + '" class="' + (k <= i ? 'on' : '') + '" aria-label="Stop ' + (k + 1) + ': ' + esc(x.name) + '"' + (k === i ? ' aria-current="step"' : '') + '></button>';
      }).join('');
      labelEl.innerHTML = '<strong>' + (i + 1) + ' of ' + chapters.length + '</strong> · ' + esc(c.name);
      cardEl.innerHTML = chapterHtml(c, dir);
      startShow();
      prevBtn.disabled = i === 0;
      nextBtn.disabled = last;
      nextEl.innerHTML = last
        ? '<div class="next ' + dir + '"><p class="next__teaser" style="margin:0">Which brings the story to today.</p><button type="button" class="btn btn--ghost" id="restart">Back to the start</button></div>'
        : '<div class="next ' + dir + '"><div style="flex:1 1 480px;min-width:0"><p class="next__teaser">' + esc(c.teaser) + '</p>' +
          '<div class="next__ahead">Up next: ' + esc(chapters[i + 1].name) + '</div></div>' +
          '<button type="button" class="btn" id="continue">Keep going →</button></div>';
      if (scroll && topEl.getBoundingClientRect().top < 0) { topEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
    function go(k) {
      if (k < 0 || k >= chapters.length || k === i) { return; }
      var dir = k > i ? 'slide-next' : 'slide-prev';
      i = k; draw(dir, true);
    }
    prevBtn.addEventListener('click', function () { go(i - 1); });
    nextBtn.addEventListener('click', function () { go(i + 1); });
    barEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { go(Number(b.getAttribute('data-i'))); } });
    nextEl.addEventListener('click', function (e) {
      if (e.target.closest('#continue')) { go(i + 1); }
      if (e.target.closest('#restart')) { go(0); }
    });
    doc.addEventListener('keydown', function (e) {
      if (lb.classList.contains('open')) { return; }
      if (e.key === 'ArrowRight') { go(i + 1); }
      if (e.key === 'ArrowLeft') { go(i - 1); }
    });
    var startX = null;
    cardEl.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    cardEl.addEventListener('touchend', function (e) {
      if (startX === null) { return; }
      var dx = e.changedTouches[0].clientX - startX; startX = null;
      if (dx < -70) { go(i + 1); } else if (dx > 70) { go(i - 1); }
    }, { passive: true });
    draw('rise', false);
  }

  /* ---------- My work ---------- */
  function work() {
    var projects = D.projects, pi = 0;
    var listEl = $('#plist'), viewEl = $('#pview');
    function drawList() {
      listEl.innerHTML = projects.map(function (p, i) {
        return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === pi) + '">' +
          '<span class="plist__n">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
          '<span><span class="plist__title">' + esc(p.title) + '</span><span class="plist__client">' + esc(p.client) + '</span></span>' +
          '<span class="plist__type">' + esc(p.type) + '</span></button>';
      }).join('');
    }
    function drawView(scroll) {
      var p = projects[pi];
      viewEl.innerHTML = mediaTag(p) +
        (p.insight ? '<div class="pview__label">The insight</div><p class="pview__insight">' + esc(p.insight) + '</p>' : '') +
        '<div class="pview__label">The outcome</div><p class="pview__outcome">' + esc(p.outcome) + '</p>' +
        (p.link ? '<a class="btn" ' + linkAttrs(p.link.url) + '>' + esc(p.link.label) + ' →</a>' : '');
      replay(viewEl);
      if (scroll && window.matchMedia('(max-width: 860px)').matches) { viewEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      pi = Number(b.getAttribute('data-i')); drawList(); drawView(true);
    });
    drawList(); drawView(false);


  }

  /* ---------- Certifications ---------- */
  function certs() {
    var groups = D.certs, gi = 0, tabsEl = $('#cert-tabs'), listEl = $('#cert-list');
    function draw() {
      tabsEl.innerHTML = groups.map(function (g, i) {
        return '<button type="button" class="chip" role="tab" data-i="' + i + '" aria-selected="' + (i === gi) + '">' + esc(g.label) + '</button>';
      }).join('');
      listEl.innerHTML = groups[gi].items.map(function (c, i) {
        return '<div class="cert rise" style="--d:' + (i * 0.05).toFixed(2) + 's"><div class="cert__name">' + esc(c.name) + '</div><div class="cert__by">' + esc(c.by) + '</div></div>';
      }).join('');
    }
    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      gi = Number(b.getAttribute('data-i')); draw();
    });
    draw();
  }

  /* ---------- Off the clock ---------- */
  function off() {
    var hobbies = D.hobbies, hi = 0, listEl = $('#hobby-list'), panelEl = $('#hobby-panel');
    function draw() {
      listEl.innerHTML = hobbies.map(function (h, i) {
        return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === hi) + '"><strong>' + esc(h.label) + '</strong><span>' + esc(h.line) + '</span></button>';
      }).join('');
      var h = hobbies[hi];
      panelEl.innerHTML = '<div class="hobbies__inner">' + (h.img ? imgTag(h.img, h.label) : '') +
        '<div class="eyebrow">' + esc(h.label) + '</div><p>' + esc(h.caption) + '</p></div>';
    }
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      hi = Number(b.getAttribute('data-i')); draw();
    });
    draw();
  }

  var page = doc.body.getAttribute('data-page');
  var pages = { home: home, story: story, work: work, certs: certs, off: off };
  if (pages[page]) { pages[page](); }
  skillsSection();
  quotesSection();
  /* Jump links such as work.html#testimonials: the target is drawn by this script, so scroll once it exists. */
  if (window.location.hash) {
    var target = doc.getElementById(window.location.hash.slice(1));
    if (target) { setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 80); }
  }
  watch();

  /* Old case study pages call showPage(); send those clicks to the new pages. */
  window.showPage = function (id) {
    var map = { home: 'index.html', work: 'work.html', about: 'story.html', contact: 'index.html#contact' };
    window.location.href = map[id] || (id + '.html');
  };
})();
