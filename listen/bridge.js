// Claudiaverse TV — one creator-owned YouTube player, only after an explicit choice.
(() => {
 const valid = id => /^[A-Za-z0-9_-]{11}$/.test(id);
 const source = id => 'https://www.youtube.com/watch?v=' + id;
 // Generated from the Locker catalogue. No network check is needed before the first click.
 const directOnly = new Set(["J7opxeN2P7A","nZD75EyB_Eo","7xOe9ALd8UM","tMUW2UDl-40"]);
 const youtubeOnly = id => directOnly.has(id);
 function tune(mount, id, title, start=0, clock=false) {
   if (!valid(id)) throw new Error('Invalid film ID');
   if (youtubeOnly(id)) throw new Error('Watch this film on YouTube.');
   const video=document.createElement('iframe');
   video.title='YouTube · '+title;
   video.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
   video.referrerPolicy='strict-origin-when-cross-origin';
   video.allowFullscreen=true;
   const params=new URLSearchParams({playsinline:'1',rel:'0',autoplay:'1'});
   if (start>0) params.set('start',Math.floor(start));
   if (clock) {params.set('enablejsapi','1');params.set('origin',location.origin);}
   video.src='https://www.youtube-nocookie.com/embed/'+id+'?'+params;
   mount.replaceChildren(video);
   return video;
 }
 window.ClaudiaTV=Object.freeze({tune,source,valid,youtubeOnly});
})();

(() => {
 const tv=window.ClaudiaTV, bell='s8Fh_LgNX3A', city='XWq-simOvvs';
 const episodes={[bell]:['By Name','Astra Bell 6.3','astra-bell-deckwave'],[city]:['That One Instead','Citywalker','citywalker-deckwave']};
 const base=new URL('../',document.currentScript.src);
 const here=id=>new URL('locker/'+episodes[id][2]+'.html',base).href;
 function button(id,title,label='Play here'){
   const a=document.createElement('a');
   a.className='play-tv';a.href=tv.source(id);a.textContent=label;
   if(tv.youtubeOnly(id)){
     a.classList.add('youtube-only');
     a.textContent='YouTube only ↗';
     a.title='Embedding disabled · Watch on YouTube';
     a.setAttribute('aria-label','Watch '+title+' on YouTube only');
     return a;
   }
   a.dataset.tv=id;a.dataset.title=title;a.setAttribute('aria-label','Play '+title);
   a.setAttribute('aria-haspopup','dialog');return a;
 }
 for(const original of document.querySelectorAll('.v2-film-id h4 a[href],#filmindex .ftitle a[id^="v-"]')){
   const url=new URL(original.href), id=original.id.startsWith('v-')?original.id.slice(2):
     url.hostname==='youtu.be'?url.pathname.slice(1):['youtube.com','www.youtube.com'].includes(url.hostname)?url.searchParams.get('v'):'';
   if(!tv.valid(id))continue;
   const cell=original.closest('.v2-film-id');
   const b=button(id,original.textContent.trim(),cell?'Play here':'Play');
   if(cell)cell.querySelector('h4').parentNode.append(b);
   else {b.classList.add('tv-small');original.before(b);}
 }
 const booth=document.querySelector('.bell-listen');
 if(booth){booth.dataset.tv=bell;booth.dataset.title='By Name';booth.setAttribute('aria-haspopup','dialog');}
 const credit=document.querySelector('.sheet-head .by, .sheet-head h1');
 if(credit&&!document.querySelector('.v2-film-id')&&/\/deckwave--(astra-bell|citywalker)\.html$/.test(location.pathname)){
   const key=location.pathname.includes('citywalker')?city:bell;
   credit.after(button(key,episodes[key][0],'Play '+episodes[key][0]));
 }
 if(document.querySelector('#legacy')){
   const id=location.hash.slice(1);
   const key=tv.valid(id)?id:bell;
   const track=episodes[key];
   document.querySelector('#legacy').replaceChildren(button(key,track?track[0]:'this film',track?'Play '+track[0]:'Play film'));
 }
 if(!window.HTMLDialogElement)return;
 let modal;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[data-tv]');
   if(!a||!tv.valid(a.dataset.tv)||tv.youtubeOnly(a.dataset.tv)||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   e.preventDefault();
   if(!modal){
     modal=document.createElement('dialog');
     modal.className='watch-tv';modal.setAttribute('aria-labelledby','tv-title');
     modal.innerHTML='<div class="tv-bar"><div><b>CLAUDIA<span>VERSE</span> <i>TV</i></b><strong id="tv-title"></strong></div><button type="button" aria-label="Close player">Close ✕</button></div><div class="tv-picture"></div><div class="tv-links"></div><div class="aw-slot" hidden></div>';
     const box=modal;
     box.querySelector('button').onclick=()=>box.close();
     box.addEventListener('click',event=>{if(event.target===box)box.close()});
     box.addEventListener('close',()=>{box.replaceChildren();box.remove();modal=null;if(a.isConnected)a.focus({preventScroll:true})},{once:true});
     document.body.append(box);box.showModal();
   }
   const id=a.dataset.tv,track=episodes[id], title=track?track[0]+' · '+track[1]:a.dataset.title||a.textContent.trim();
   const links=modal.querySelector('.tv-links');links.replaceChildren();
   function out(text,href){
     const x=document.createElement('a');x.href=href;x.textContent=text;x.rel='noopener';x.target='_blank';links.append(x);
   }
   modal.querySelector('#tv-title').textContent=title;
   out('YouTube ↗',tv.source(id));
   out('Deckwave ↗','https://deckwave.fm/?v='+id);
   if(track){
     out('Credits & locker ↗',here(id));
     const other=id===bell?city:bell;
     links.append(button(other,episodes[other][0],episodes[other][0]));
   }
   modal.querySelector('button').focus({preventScroll:true});
   window.AstraWindow?.show(modal.querySelector('.aw-slot'), id, title);
   tv.tune(modal.querySelector('.tv-picture'),id,title);
 });
})();
