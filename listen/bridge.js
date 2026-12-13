// A locker is still a plain page until the visitor asks for the deck.
(() => {
  const url = new URL('./', document.currentScript.src);
  const bell = 's8Fh_LgNX3A';
  const link = (id, label, name) => {
    const a = document.createElement('a');
    a.className = 'listen-dw';
    a.href = url.href + '#' + id;
    a.textContent = label;
    a.setAttribute('aria-haspopup','dialog');
    if (name) a.setAttribute('aria-label',label + ' • ' + name);
    return a;
  };
  for (const a of document.querySelectorAll('.v2-film-id h4 a[href]')) {
    const u = new URL(a.href);
    const id = u.hostname==='youtu.be' ? u.pathname.slice(1) : u.hostname==='www.youtube.com' ? u.searchParams.get('v') : '';
    if (!id || !/^[\w-]{11}$/.test(id)) continue;
    const slot = a.closest('h4').parentElement;
    slot.append(link(id, 'Play local copy',a.textContent));
  }
  const spot = document.querySelector('#bell-spot');
  const booth = document.querySelector('.bell-listen');
  const by = document.querySelector('.sheet-head .by, .sheet-head h1');
  if (spot) {
    const button = link(bell,'Play local copy in Deckwave');
    button.classList.add('dw-home');
    spot.parentNode.insertBefore(button,spot.nextSibling);
  } else if (booth) {
    booth.insertAdjacentElement('beforebegin',link(bell,'Play local copy'));
  } else if (by && !document.querySelector('.v2-film-id') && /\/deckwave--(?:astra-bell|citywalker)\.html$/.test(location.pathname)) {
    by.insertAdjacentElement('afterend',link(location.pathname.includes('citywalker')?'XWq-simOvvs':bell,'Play local copy'));
  }
  if (!window.HTMLDialogElement) return;
  document.addEventListener('click', e=>{
    const a=e.target.closest('.listen-dw');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
    e.preventDefault();
    const dialog=document.createElement('dialog');
    dialog.className='dw-listen-pop';
    dialog.setAttribute('aria-label','Deckwave listening booth');
    const close=document.createElement('button');
    close.type='button';close.textContent='Close ×';close.setAttribute('aria-label','Close player and stop music');
    const frame=document.createElement('iframe');
    frame.title='Deckwave local player'; frame.src=a.href;
    dialog.append(close,frame);
    document.body.append(dialog);
    const finish=()=>{ if(dialog.open)dialog.close(); };
    const exit=e=>{if(e.origin===location.origin && e.source===frame.contentWindow && e.data==='locker-close')finish()};
    window.addEventListener('message',exit);
    close.addEventListener('click',finish);
    dialog.addEventListener('click',e=>{if(e.target===dialog)finish()});
    dialog.addEventListener('close',()=>{
      window.removeEventListener('message',exit);
      try {frame.contentWindow.DW?.Player.stop()}catch{}
      dialog.remove();a.focus({preventScroll:true});
    },{once:true});
    dialog.showModal();
  });
  if (location.hash==='#listen') document.querySelector('.listen-dw')?.click();
})();
