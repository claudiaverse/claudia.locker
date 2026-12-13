/* claudia.locker: the film index filter. Plain JS, no network. Hides rows whose title, maker, locker or plate
   does not contain every typed word. */
(function () {
  var box = document.getElementById('ffilter'), count = document.getElementById('fcount');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#filmindex tbody tr'));
  if (!box || !rows.length) return;
  try {box.value=(new URLSearchParams(location.search).get('q')||'').slice(0,180);} catch(e){}
  function run() {
    var words = box.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    rows.forEach(function (tr) {
      var q = tr.getAttribute('data-q') || '', ok = words.every(function (w) { return q.indexOf(w) >= 0; });
      tr.hidden = !ok; if (ok) shown++;
    });
    document.getElementById('nomatch').hidden=shown>0;
    count.textContent= words.length ? shown + ' of ' + rows.length : rows.length + ' films';
  }
  box.addEventListener('input', run);
  run();
})();
