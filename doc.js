// Longway Apps · document page enhancements (progress, reading time, section links, mobile contents)
(function () {
  var root = document.documentElement;
  var vi = function () { return root.getAttribute('data-lang') === 'vi'; };
  var pane = function () { return document.querySelector('main > [data-pane="' + root.getAttribute('data-lang') + '"]'); };

  // Reading time per language pane
  document.querySelectorAll('main > [data-pane]').forEach(function (p) {
    var art = p.querySelector('article'); if (!art) return;
    var words = art.textContent.trim().split(/\s+/).length;
    var min = Math.max(1, Math.round(words / 230));
    p.querySelectorAll('[data-rt]').forEach(function (el) { el.textContent = min; });
  });

  // Copy-link buttons on section headings
  var toast = document.querySelector('.toast'), tt;
  function showToast(msg) {
    if (!toast) return;
    toast.querySelector('span').textContent = msg; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }
  var linkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  document.querySelectorAll('article section[id] > h2').forEach(function (h) {
    var id = h.parentNode.id, b = document.createElement('button');
    b.type = 'button'; b.className = 'anchor'; b.innerHTML = linkIcon;
    b.setAttribute('aria-label', h.closest('[lang="vi"]') ? 'Sao chép liên kết tới mục này' : 'Copy link to this section');
    b.addEventListener('click', function () {
      var url = location.origin + location.pathname + '?lang=' + root.getAttribute('data-lang') + '#' + id;
      history.replaceState(null, '', '#' + id);
      var done = function () { showToast(vi() ? 'Đã sao chép liên kết' : 'Link copied'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done); else done();
    });
    h.appendChild(b);
  });

  // Reading meter inside the desktop table of contents
  document.querySelectorAll('.toc').forEach(function (t) {
    var m = document.createElement('div'); m.className = 'tmeter';
    var isVi = !!t.closest('[lang="vi"]');
    m.innerHTML = '<div class="tm-row"><span>' + (isVi ? 'Đã đọc' : 'Read') + '</span><b class="tm-p">0%</b></div><div class="tm-bar"><i></i></div>';
    t.insertBefore(m, t.firstChild);
  });

  // Mobile contents sheet
  var pill = document.querySelector('.mpill'), sheet = document.querySelector('.sheet'), sbg = document.querySelector('.sheet-bg');
  function fillSheet() {
    var p = pane(); if (!p || !sheet) return;
    var ol = p.querySelector('.toc ol'); if (!ol) return;
    sheet.querySelector('h4').textContent = vi() ? 'Mục lục' : 'Contents';
    var old = sheet.querySelector('ol'); if (old) old.remove();
    sheet.appendChild(ol.cloneNode(true));
  }
  function openSheet() { fillSheet(); markActive(); document.body.classList.add('sheet-open'); }
  function closeSheet() { document.body.classList.remove('sheet-open'); }
  if (pill) pill.addEventListener('click', openSheet);
  if (sbg) sbg.addEventListener('click', closeSheet);
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.closest('a')) closeSheet(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  // Progress, current section, header shadow
  var bar = document.querySelector('.bar'), current = null;
  function markActive() {
    if (!sheet || !current) return;
    sheet.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + current.id); });
  }
  function update() {
    var p = pane(); if (!p) return;
    var art = p.querySelector('article'); if (!art) return;
    var r = art.getBoundingClientRect();
    var total = r.height - innerHeight * .6;
    var sp = Math.max(0, Math.min(1, (-r.top + innerHeight * .25) / Math.max(1, total)));
    root.style.setProperty('--sp', sp.toFixed(4));
    p.querySelectorAll('.tm-p').forEach(function (el) { el.textContent = Math.round(sp * 100) + '%'; });
    if (bar) bar.classList.toggle('scrolled', scrollY > 8);

    var secs = art.querySelectorAll('section[id]'), cur = secs[0];
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < 140) cur = s; });
    if (cur !== current) {
      current = cur;
      if (pill && cur) {
        var h = cur.querySelector('h2'), n = h.querySelector('.n');
        pill.querySelector('.mp-n').textContent = n ? n.textContent : '';
        pill.querySelector('.mp-t').textContent = Array.prototype.filter.call(h.childNodes, function (x) { return x.nodeType === 3; }).map(function (x) { return x.textContent; }).join('').trim();
      }
      markActive();
    }
    if (pill) pill.classList.toggle('show', r.top < innerHeight * .5 && r.bottom > innerHeight * .6);
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  document.querySelectorAll('.switch button').forEach(function (b) { b.addEventListener('click', function () { current = null; setTimeout(update, 0); }); });
  update();
})();
