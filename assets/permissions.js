(()=>{
 const rows=Array.from(document.querySelectorAll('.r-row')), buttons=Array.from(document.querySelectorAll('.r-filters button')),q=document.querySelector('#r-query'),num=document.querySelector('#r-count');
 let cat='all';
 const norm=s=>s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const keys=rows.map(el=>norm(el.dataset.key));
 function update(){
  const terms=norm(q.value).split(/\s+/).filter(Boolean);let n=0;
  const plate=/^\d{6}(?:[·. ]\d+)?$/.test(q.value.trim())?norm(q.value):'';
  rows.forEach((row,i)=>{const hit=(cat==='all'||row.dataset.perm===cat)&&(plate?norm(row.querySelector('.r-marker').textContent)===plate:terms.every(t=>(' '+keys[i]).includes(' '+t)));row.hidden=!hit;if(hit)n++});
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===cat)));
  num.textContent=n?n+' of '+rows.length+' entries  ·  select a row for scope and sources':'No match. Clear the search or choose All.';
 }
 function anchor(){const r=document.getElementById(location.hash.slice(1));if(!r?.classList.contains('r-row'))return;q.value='';cat='all';update();r.open=true;requestAnimationFrame(()=>r.scrollIntoView({block:'start'}))}
 buttons.forEach(b=>b.onclick=()=>{cat=b.dataset.cat;update()});q.addEventListener('input',update);window.addEventListener('hashchange',anchor);
 document.getElementById('r-tools').hidden=false;update();anchor()
})();
