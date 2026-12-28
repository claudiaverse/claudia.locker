/* claudia.locker: the film index filter. Plain JS, no network. Hides rows whose title, maker, locker or plate
   does not contain every typed word. */
(function () {
  var box = document.getElementById('ffilter'), count = document.getElementById('fcount');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#filmindex tbody tr'));
  if (!box || !rows.length) return;
  try {box.value=(new URLSearchParams(location.search).get('q')||'').slice(0,180);} catch(e){}
  // Keep release actions out of the tab order until a maker asks for them.
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='btn';toggle.textContent='Choose a film to license';
  toggle.setAttribute('aria-pressed','false');
  document.querySelector('.jump').append(toggle);
  toggle.addEventListener('click',()=>{
    const on=toggle.getAttribute('aria-pressed')!=='true';
    toggle.setAttribute('aria-pressed',String(on));
    toggle.textContent=on?'Hide licensing links':'Choose a film to license';
    for(const r of rows){
      const film=r.querySelector('.ftitle a[id^="v-"]');
      if(!film)continue;
      if(!on){r.querySelector('.grant-film')?.remove();continue}
      const pick=document.createElement('a');pick.className='grant-film contact';
      pick.href='release.html#video='+film.id.slice(2);pick.textContent='License this film →';
      pick.style.display='block';pick.setAttribute('aria-label','License this film · '+film.textContent);
      film.after(pick);
    }
  });
// Format is independent of scene membership, permissions and availability.
  const formats = window.LockerFormats;
  const controls = document.querySelector('.format-choices');
  const choices = [...controls.querySelectorAll('button[data-format]')];
  const params = new URLSearchParams(location.search);
  let selected = params.get('format');
  if (!choices.some(b => b.dataset.format === selected)) selected='all';
  const byId = new Map();
  const kind = new Map();
  for (const row of rows) {
    const id=row.querySelector('.ftitle [id^="v-"]')?.id.slice(2);
    const type=formats?.get(id) || 'pending';
    byId.set(id,row);
    kind.set(row,type);
    const cell=row.querySelector('.ftitle');
    if (cell && formats) cell.prepend(formats.mark(type));
  }
  if (formats) {
    controls.hidden = false;
    if ([...kind.values()].includes('pending')) {
      controls.querySelector('[data-format=pending]').hidden = false;
    }
  } else selected='all';
  function saveFilter() {
    const url = new URL(location.href);
    if (selected==='all') url.searchParams.delete('format');
    else url.searchParams.set('format',selected);
    if (box.value) url.searchParams.set('q',box.value);
    else url.searchParams.delete('q');
    if (url.hash.startsWith('#v-') && byId.get(url.hash.slice(3))?.hidden) url.hash='';
    history.replaceState(history.state,'',url);
  }
  controls.addEventListener('click',event=>{
    const button=event.target.closest('button[data-format]');
    if (!button) return;
    selected=button.dataset.format;
    run();
    saveFilter();
  });
  function revealFilm() {
    const row=byId.get(location.hash.slice(3));
    if (!row || !location.hash.startsWith('#v-')) return;
    if (row.hidden) {
      if (selected!==kind.get(row)) selected='all';
      run();
      if (row.hidden) { box.value=''; run(); }
      saveFilter();
    }
    document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
  }

  function run() {
    const counts = {all:0,long:0,shorts:0,live:0,pending:0};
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
      if (ok) {
        counts.all++;
        counts[kind.get(tr)]++;
        ok=selected==='all' || selected===kind.get(tr);
      }
      tr.hidden = !ok; if (ok) shown++;
    });
    document.getElementById('nomatch').hidden=shown>0;
    for (const button of choices) {
      const type=button.dataset.format;
      button.setAttribute('aria-pressed',String(type===selected));
      button.querySelector('b').textContent=counts[type].toLocaleString('en-CA');
    }
    count.textContent= (words.length || licence || selected!=='all') ? shown+' of '+rows.length : rows.length+' uploads';
  }
  box.addEventListener('input', () => {run(); saveFilter()});
  window.addEventListener('hashchange',revealFilm);
  run();
  revealFilm();
})();
