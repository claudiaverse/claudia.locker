// Deckwave listening booth. Local-first, one master at a time, no external player.
'use strict';
const $=s=>document.querySelector(s);
const ui={};
for(const el of document.querySelectorAll('[id]')) ui[el.id]=el;
let songs,src,id,meta,epoch=0,controller,mode='idle',scope;
const picked=new Map();
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let moving=!reduce.matches;
let busyAnalysis=Promise.resolve();
function tick(){
 if(mode!=='playing')return;
 const elapsed=DW.elapsed, d=DW.Player.state;
 if(d.ctx==='suspended'){state('paused','Press Resume to hear the track.');return}
 if(!d.live || elapsed>=meta.dur){finish('End of the record.');return}
 const first=meta.beats?.[0];
 if(Number.isFinite(first)&&elapsed>=first)document.body.classList.add('beat');
 time(elapsed,meta.dur);
}
function time(a,b){
 const mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 ui.clock.textContent=b?mm(a)+' / '+mm(b):'0:00';
 $('progress').value=b?Math.min(1,a/b):0;
}
function syncMeter(){
 ui.motion.setAttribute('aria-pressed',String(moving));ui.motion.textContent=moving?'Meters on':'Meters off';
 if(!scope)return;
 if(moving&&mode==='playing'&&!document.hidden)scope.start();else scope.stop();
}
function state(s,msg){
 mode=s;ui.status.textContent=msg;
 ui.go.disabled=s==='busy';
 ui.go.textContent=({playing:'Pause',paused:'Resume',busy:'Loading…'})[s]||((src[id]||picked.has(id))?'▶ Play':'Pick audio');
 ui.stop.disabled=s==='idle';
 ui.kind.textContent=({playing:'NOW PLAYING',paused:'PAUSED',busy:'LOADING'})[s]||'LISTENING BOOTH';
 syncMeter();
}
function finish(msg='Stopped.'){
 epoch++;controller?.abort();controller=null;
 DW.Player.stop();
 if(scope){scope.stop();scope.attach(null);scope.start();scope.stop()}
 document.body.classList.remove('beat','routed');
 time(0,meta?.dur);state('idle',msg);
}
function select(key){
 if(!Object.hasOwn(songs,key))return;
 finish();id=key;meta=null;
 const song=songs[id],source=src[id];
 ui.title.textContent=song.title;
 ui.code.textContent=song.episode||'LOCAL';
 ui.by.textContent=[song.artist,song.maker].filter(Boolean).join('   /   ')||'Local recording';
 ui.bpm.textContent='';time(0);
 ui.watch.href='https://www.youtube.com/watch?v='+id;
 ui.policy.textContent='Your files stay in this browser. '+(song.episode?'Music & vocals generated with Suno.':'Match the film ID in brackets in your audio filename.');
 if(!source && !picked.has(id))ui.file.textContent='Choose a different file'; else ui.file.textContent='Choose local audio';
 ui.file.hidden=!source&&!picked.has(id);
 for(const btn of $('nav').children)btn.setAttribute('aria-current',String(btn.dataset.id===id));
 state('idle',picked.has(id)?'Ready from your files.':source?(source.url.startsWith('./')?'Private preview · local master':'Play loads this song from Internet Archive.'):'Choose a file with ['+id+'] in its name.');
}
function choose(){
 ui.pick.value='';ui.pick.click();
}
ui.pick.onchange=()=>{
 const files=Array.from(ui.pick.files);
 if(!files.length)return;
 const grouped=new Map();
 for(const f of files){
  if(!/\.(?:mp3|m4a|wav|aac|ogg|opus)$/i.test(f.name))continue;
  const ids=[...f.name.matchAll(/\[([a-zA-Z0-9_-]{11})\]/g)].map(m=>m[1]);
  if(ids.length!==1||!Object.hasOwn(songs,ids[0]))continue;
  const key=ids[0];grouped.set(key,grouped.has(key)?null:f);
 }
 for(const [key,f] of grouped)if(f)picked.set(key,f);
 if(!grouped.get(id)){
  ui.status.textContent=grouped.has(id)?'Two copies match. Choose just one file.':'No exact match for ['+id+']. Try another file.';
  return;
 }
 select(id);document.body.classList.add('routed');
 ui.status.textContent='There you are. '+grouped.get(id).name;
 ui.go.focus();
};
async function bytes(key,signal){
 const source=src[key];
 const local=source.url==='./local-preview/'+key+'.m4a'&&['127.0.0.1','localhost'].includes(location.hostname);
 if(!local&&!/^https:\/\/archive\.org\/download\/[\w-]+\/[\w-]+\.m4a$/.test(source.url))throw Error('Unexpected recording source.');
 const r=await fetch(source.url,{signal,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Recording unavailable.');
 const data=await r.arrayBuffer();
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 if(source.sha256!==sha)throw Error('Recording did not match its release.');
 return new File([data],songs[key].title+' ['+key+'].m4a',{type:'audio/mp4',lastModified:parseInt(sha.slice(0,10),16)});
}
async function start(){
 if(mode==='busy')return;
 if(mode==='playing'||mode==='paused'){
  const paused=DW.pause()==='paused';
  state(paused?'paused':'playing',paused?'Paused.':'Playing at original speed.');return;
 }
 if(!picked.has(id)&&!src[id])return choose();
 const mine=++epoch,key=id;
 controller=new AbortController();
 state('busy','Loading the record…');
 try{
  const f=picked.get(key)||await bytes(key,controller.signal);
  if(mine!==epoch)return;
  ui.status.textContent='Deckwave is measuring the beat locally…';
  // Serialise cold starts because Essentia's module is shared across picks.
  const pending=busyAnalysis.then(()=>mine===epoch?DW.ingest([f]):null);
  busyAnalysis=pending.catch(()=>{});
  const result=await pending;
  if(mine!==epoch)return;
  meta=DW.corpus.find(t=>t.id===DW.LIB.id(f));
  if(result.failures?.length||!meta||!Number.isFinite(meta.bpm))throw Error('Could not analyse this file.');
  ui.bpm.textContent=meta.bpm.toFixed(1)+' BPM';
  DW.Player.volume=Number(ui.vol.value)/100;
  // Straight playback starts at the actual head, including any spoken pickup.
  await DW.play([{...meta,_unlocked:true}]);
  if(mine!==epoch)return;
  scope.attach(DW.Player.analyser);
  document.body.classList.add('routed');
  state('playing',picked.has(key)?'Playing your local copy.':'Playing at original speed.');
 }catch(e){
  if(mine!==epoch)return;
  finish('Couldn’t play this copy. Try a matching MP3, WAV or M4A.');
  console.warn('Listening booth',e.message);
 }
}
async function boot(){
 const r=await fetch('./catalog.json',{credentials:'omit'});
 if(!r.ok)throw Error('Catalogue unavailable');
 ({tracks:songs,sources:src}=await r.json());
 for(const [key,s] of Object.entries(songs)){
  if(!s.episode)continue;
  const b=document.createElement('button');b.dataset.id=key;
  const artist=document.createElement('small');artist.textContent=s.episode+'  /  '+s.artist;
  b.append(artist,s.title);b.onclick=()=>{select(key);history.replaceState(null,'','#'+key)};
  $('nav').append(b);
 }
 const key=location.hash.slice(1);
 if(key&&!Object.hasOwn(songs,key)){ui.status.textContent='That release isn’t in this catalogue.';ui.title.textContent='Record unavailable';ui.file.disabled=true;ui.playlist.hidden=true;ui.motion.hidden=true;return}
 scope=DWV.mount(ui.meters,{title:'DECKWAVE.FM'});
 select(key||'s8Fh_LgNX3A');
 ui.go.onclick=start;ui.stop.onclick=()=>finish();ui.file.onclick=choose;
 ui.vol.oninput=()=>{DW.Player.volume=Number(ui.vol.value)/100};
 ui.motion.onclick=()=>{moving=!moving;syncMeter()};
 reduce.onchange=()=>{moving=!reduce.matches;syncMeter()};
 document.addEventListener('visibilitychange',syncMeter);
 window.addEventListener('pagehide',()=>finish());
 setInterval(tick,90);
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window)parent.postMessage('locker-close',location.origin)});
boot().catch(e=>{ui.status.textContent='The deck could not start. Reload this page.';console.warn(e.message)});

