/* claudia.locker: the film index filter. Plain JS, no network. Hides rows whose title, maker, locker or plate
   does not contain every typed word. */
(function () {
  var box = document.getElementById('ffilter'), count = document.getElementById('fcount');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#filmindex tbody tr'));
  if (!box || !rows.length) return;
  try {box.value=(new URLSearchParams(location.search).get('q')||'').slice(0,180);} catch(e){}
  // Keep release actions out of the tab order until a maker asks for them.
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='btn';toggle.textContent='Select a film for release';
  toggle.setAttribute('aria-pressed','false');
  document.querySelector('.filmtools').before(toggle);
  toggle.addEventListener('click',()=>{
    const on=toggle.getAttribute('aria-pressed')!=='true';
    toggle.setAttribute('aria-pressed',String(on));
    toggle.textContent=on?'Hide release links':'Select a film for release';
    for(const r of rows){
      const film=r.querySelector('.ftitle a[id^="v-"]');
      if(!film)continue;
      if(!on){r.querySelector('.grant-film')?.remove();continue}
      const pick=document.createElement('a');pick.className='grant-film contact';
      pick.href='release.html#video='+film.id.slice(2);pick.textContent='Release this film →';
      pick.style.display='block';pick.setAttribute('aria-label','Release '+film.textContent);
      film.after(pick);
    }
  });
  function run() {
    var query = box.value.toLowerCase(), shown = 0;
    var cc = /\b(?:cc[ -]?by|cc[ -]?0|creative commons(?: attribution| zero)?)\b(?!-)/g;
    var terms = (query.match(cc) || []).map(function (label) {
      if (/zero|0/.test(label)) return 'CC0';
      return label === 'creative commons' ? 'all' : 'CC BY';
    });
    var licence = terms.length > 0;
    var words = query.replace(cc, ' ').split(/\s+/).filter(Boolean);
    var scope = document.getElementById('cc-scope');
    if (scope) scope.hidden = !licence;
    rows.forEach(function (tr) {
      var q = tr.getAttribute('data-q') || '', ok = words.every(function (w) { return q.indexOf(w) >= 0; });
      if (licence) {
        var mark = tr.querySelector('.ftitle .cc-mark');
        if (!mark || !(terms.includes('all') || terms.includes(mark.dataset.licence))) ok = false;
      }
      tr.hidden = !ok; if (ok) shown++;
    });
    document.getElementById('nomatch').hidden=shown>0;
    count.textContent= (words.length || licence) ? shown + ' of ' + rows.length : rows.length + ' films';
  }
  box.addEventListener('input', run);
  run();
})();
