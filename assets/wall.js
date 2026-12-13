/* The wall: filters, and pictures that load only when a door opens (or, on touch screens, when in view). */
(function () {
  'use strict';
  var wall = document.getElementById('wall');
  if (!wall) return;
  var lockers = Array.prototype.slice.call(wall.querySelectorAll('.locker:not(.blank):not(.portal)'));
  var q = document.getElementById('q'), picks = document.getElementById('picks');
  var counter = document.getElementById('counter'), none = document.getElementById('nonefound');
  var base = counter ? counter.textContent : '';

  function load(li) {
    var img = li.querySelector('img[data-src]');
    if (img && !img.getAttribute('src')) img.setAttribute('src', img.getAttribute('data-src'));
  }
  lockers.forEach(function (li) {
    var a = li.querySelector('a');
    a.addEventListener('pointerenter', function () { load(li); });
    a.addEventListener('focus', function () { load(li); });
  });
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  if (touch && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '120px' });
    lockers.forEach(function (li) { io.observe(li); });
  }

  function val(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  function apply() {
    var s = (q.value || '').trim().toLowerCase(), m = val('month'), k = val('kind'), p = picks.checked, n = 0;
    lockers.forEach(function (li) {
      var ok = (!s || li.getAttribute('data-search').indexOf(s) >= 0) &&
        (!m || li.getAttribute('data-month') === m) &&
        (!k || li.getAttribute('data-kind') === k) &&
        (!p || li.getAttribute('data-pick') === '1');
      li.hidden = !ok; if (ok) n++;
    });
    var filtered = s || m || k || p;
    if (counter) counter.textContent = filtered ? base + ' · showing ' + n : base;
    var bell=document.getElementById('bell-spot');
    var found=!!bell&&!m&&!k&&!p&&(!s||'astra bell 6.3 by name deckwave return operator'.indexOf(s)>=0);
    if(bell)bell.hidden=!found;
    if (counter&&s&&found)counter.textContent=base+' · showing '+n+' catalogued + 1 preview';
    if(none)none.hidden=n>0||found;
  }
  q.addEventListener('input', apply);
  picks.addEventListener('change', apply);
  Array.prototype.forEach.call(document.querySelectorAll('input[name="month"], input[name="kind"]'), function (r) { r.addEventListener('change', apply); });
  /* a link may ask for one kind: wall.html?kind=standard (LANDING.md, 2026-12-11) */
  try { var want = (/[?&]kind=([a-z]+)/.exec(location.search) || [])[1]; if (want) { var r0 = document.querySelector('input[name="kind"][value="' + want + '"]'); if (r0) r0.checked = true; } } catch (e) {}
  try{q.value=new URLSearchParams(location.search).get('q')||''}catch(e){}
  apply();
})();
