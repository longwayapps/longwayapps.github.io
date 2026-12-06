(function () {
  var root = document.documentElement;

  function setLang(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    try { localStorage.setItem('pp-lang', l); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set('lang', l);
    u.hash = '';
    history.replaceState(null, '', u);
    window.scrollTo({ top: 0 });
    spy();
  }
  document.querySelectorAll('.switch button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set')); });
  });

  // Opening a #vi-… link switches to Vietnamese automatically
  if (location.hash.indexOf('#vi-') === 0) { root.setAttribute('data-lang', 'vi'); root.setAttribute('lang', 'vi'); }

  // Scroll spy for the visible language
  var obs;
  function spy() {
    if (obs) obs.disconnect();
    var pane = document.querySelector('[data-pane="' + root.getAttribute('data-lang') + '"]');
    if (!pane || !('IntersectionObserver' in window)) return;
    var links = pane.querySelectorAll('.toc a');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('on'); });
          var a = map[e.target.id]; if (a) a.classList.add('on');
        }
      });
    }, { rootMargin: '-90px 0px -65% 0px' });
    pane.querySelectorAll('article section').forEach(function (s) { obs.observe(s); });
  }
  spy();

  var top = document.querySelector('.top');
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  if (top) window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > 900); }, { passive: true });
})();
