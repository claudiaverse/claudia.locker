// Both delivery routes use the same public record. Private fields are only read on send.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const form=$('release');
const rights={footage:'picture',song:'song and sung lyrics',master:'recording',text:'short text quotes'};
const shows={takeouts:'Claudia Takeouts',ear:'THE EAR'};
const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const termsURL='https://claudia.locker/release-v1.html';
const today=()=>new Date().toISOString().slice(0,10);
const clean=id=>$(id).value.trim();
const choices=map=>Object.keys(map).filter(key=>$(key).checked).map(key=>map[key]);
const show=(id,text)=>{$(id).textContent=text};
let whole=false, requestId='', pending=false, download='', date=today();
const video=s=>window.releaseSource.parse(s).video||'';
const channel=s=>window.releaseSource.parse(s).channel||'';
function read(){
 const tokens=clean('videos').split(/[\s,]+/).filter(Boolean);
 const ids=[...new Set(tokens.map(video))];
 const name=channel(clean('channel')),credit=clean('credit'),limits=clean('limits');
 const layers=choices(rights), projects=choices(shows), full=$('full').checked;
 const future=whole&&$('future').checked, preview=$('preview').checked;
 const sourceError=whole?(!name?'Add a valid YouTube @handle or channel ID.':''):
  (!ids.length?'Add at least one video.':ids.includes('')?'Check each link. Use a YouTube video or Short, not a channel or playlist.':ids.length>50?'Choose up to 50 IDs or use a second release.':'');
 const outside=[credit,limits].some(s=>/[<>\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]|[^\s@]+@[^\s@]+\.[^\s@]+/u.test(s));
 const warn=sourceError||(!credit?'Add a public credit.':outside?'Remove email addresses, angle brackets or control characters from public fields.':
  !layers.length?'Select at least one right.':!projects.length?'Select at least one production.':'');
 const note=limits.replace(/\s+/g,' ');
 const scope=whole?'all public uploads on https://www.youtube.com/'+name+' through '+date+' UTC'+(future?', including future public uploads':', excluding later uploads'):
  (ids.length===1?'YouTube video ID ':'YouTube video IDs ')+ids.join(', ');
 const parts=['Deckwave permission · '+date+' UTC',
  'I authorize Deckwave (youtube.com/@deckwave-app) to excerpt, edit, sync, mix and publish the following in noncommercial YouTube episodes of '+projects.join(' and ')+'.',
  'Scope — '+scope+'.','Rights I control — '+layers.join(', ')+'.',
  'Excerpts without a fixed time limit. '+(full?'Complete videos with soundtrack allowed inside episodes.':'No complete video or song.'),
  preview?'My prior written approval is required for each cut.':'',
  'Credit — '+credit, note?'Limits and exclusions — '+note:'',
  'Worldwide, nonexclusive, no fee. I keep ownership. I agree to the credit, withdrawal and other terms in v1.0 at '+termsURL];
 return {warn,sourceError,ids,name,credit,layers,projects,full,preview,future,note,statement:warn?'':parts.filter(Boolean).join('\n')};
}
function render(){
 const all=['song','master','footage'].every(k=>$(k).checked);
 $('full').disabled=!all;
 if(!all)$('full').checked=false;
 const s=read();
 show('today',date);
 $('single').setAttribute('aria-pressed',String(!whole));
 $('entire').setAttribute('aria-pressed',String(whole));
 $('specific').hidden=whole;
 $('broad').hidden=!whole;
 show('scopeError',clean(whole?'channel':'videos')?s.sourceError:'');
 show('material',s.sourceError?'Choose a video or channel':whole?s.name+(s.future?' · current + future public uploads':' · public through '+date+' UTC'):s.ids.length+' video'+(s.ids.length===1?'':'s'));
 show('who',s.credit||'—');
 show('tape',s.credit||'Claudia Takeouts');
 show('layers',s.layers.join(' · ')||'None selected');
 show('projects',s.projects.join(' + ')||'None selected');
 show('extent',s.full?'Excerpts + complete videos in episodes':'Excerpts only · no fixed cap');
 show('review',s.preview?'Written approval before each cut':'No preview requested');
 $('limhead').hidden=$('limshow').hidden=!s.note;
 show('limshow',s.note);
 const tags=$('tags');tags.replaceChildren();
 if(!whole&&!s.sourceError)for(const id of s.ids){
  const a=document.createElement('a');a.href='https://youtu.be/'+id;a.textContent=id+' ↗';a.target='_blank';a.rel='noopener noreferrer';tags.append(a);
 }
 show('warnings',s.warn);
 $('notice').value=s.statement;
 show('privateNotice',s.statement||'Complete steps 1 and 2 to preview your statement.');
 $('copy').disabled=!!s.warn||!$('agree').checked;
 $('agree').disabled=!!s.warn;
 $('send').disabled=pending||!!s.warn||!$('agree').checked;
 return s;
}
function edit(e){
 if(pending)return;
 requestId='';
 if(e?.target!==$('sign'))$('sign').checked=false;
 if(!['email','signer','role','agree','sign'].includes(e?.target?.id))$('agree').checked=false;
 show('sent','');show('copyStatus','');render();
}
function changeMode(mode){
 if(pending||mode===whole)return;
 whole=mode;$('future').checked=false;$('full').checked=false;edit();
}
$('entire').onclick=()=>changeMode(true);
$('single').onclick=()=>changeMode(false);
function showMethod(){
 const byLink=$('viaYouTube').checked, bySignature=$('viaPrivate').checked;
 $('youtube').hidden=$('youtube').disabled=!byLink;
 $('private').hidden=$('private').disabled=!bySignature;
 if(!bySignature)$('sign').checked=false;
}
form.addEventListener('input',event=>{
 if(event.target.name==='delivery')showMethod();
 else edit(event);
});
// Keep direct links to the original two sections working.
function openMethodLink(){
 if(pending||form.hidden)return;
 const hash=location.hash;
 if(hash!=='#youtube'&&hash!=='#private')return;
 $(hash==='#youtube'?'viaYouTube':'viaPrivate').checked=true;
 showMethod();
 $('method').scrollIntoView();
}
window.addEventListener('hashchange',openMethodLink);
// Never let Enter in a public field act as a private signature.
form.addEventListener('keydown',event=>{
 if(event.key==='Enter'&&event.target.matches('input'))event.preventDefault();
});
function checkDate(){
 if(today()===date)return true;
 date=today();edit();show('warnings','The UTC date changed. Please check the scope again.');return false;
}
$('copy').onclick=async()=>{
 if(!$('viaYouTube').checked||!checkDate())return;
 const s=render();if(s.warn||!$('agree').checked)return;
 try{await navigator.clipboard.writeText(s.statement);show('copyStatus','Copied. Paste into the YouTube description, save and send us the link. Nothing was posted here.')}
 catch{$('notice').focus();$('notice').select();show('copyStatus','Text selected. Choose Copy on your device.')}
};
function error(text){show('sent',text);$('sent').focus()}
async function receiver(){
 if(local)return '/private/request';
 if(location.origin!=='https://claudia.locker')throw Error();
 const r=await fetch('assets/receiver.json',{cache:'no-store',credentials:'omit',redirect:'error'});
 const config=await r.json();
 if(!r.ok||config.endpoint!=='https://claudia-locker-requests.frontiervalley.workers.dev/private/request')throw Error();
 return config.endpoint;
}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(pending||!$('viaPrivate').checked||!checkDate())return;
 const s=render(),email=clean('email'),role=clean('role'),signer=clean('signer');
 if(s.warn||!$('agree').checked)return error(s.warn||'Confirm your rights and the terms above.');
 if(!email||!$('email').checkValidity()||!role||!signer||!$('sign').checked)return error('Add your reply email, role and typed name, then confirm your signature.');
 if(/[\u0000-\u001f\u007f<>]/.test(signer))return error('Please use your name without special formatting.');
 const item='Creator release v1.0 · '+s.credit+' · '+(whole?s.name:s.ids.length+' video(s) · '+s.ids[0]);
 const message=s.statement+'\n\nPRIVATE SIGNATURE\nI control the selected rights or have authority to grant them. I intend my typed name to sign this release.\nRole — '+role+'\nSigned — '+signer+'\nReview authority and source before use.';
 if(message.length>4000||item.length>550)return error('This is too long for one private release. Split the video list and try again.');
 pending=true;$('inputs').disabled=true;show('sent','Sending privately…');
 try{
  requestId=requestId||crypto.randomUUID();
  const data={kind:'other',item,message,reply:email,id:requestId};
  const response=await fetch(await receiver(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error();
  const result=await response.json();if(result.accepted!==true||result.id!==requestId)throw Error();
  download=message+'\nReply — '+email+'\nReference — '+requestId+'\n\nRelease terms v1.0\n'+$('agreement').querySelector('.rules').textContent.trim();
  form.hidden=true;$('receipt').hidden=false;
  show('receiptTitle',local?'Local test only':'Received · Awaiting verification');
  show('ref',(local?'No live submission. ':'Your reference · ')+requestId);
  $('receipt').focus();form.reset();
 }catch{
  pending=false;$('inputs').disabled=false;render();error('Delivery is unconfirmed. Your details are still here. Retry unchanged for the same reference'+(requestId?' ('+requestId+')':'')+'.');
 }
});
$('save').onclick=()=>{
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([download],{type:'text/plain;charset=utf-8'}));
 link.download='Deckwave-release-'+requestId+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
$('inputs').disabled=false;
if(local)show('send','Test locally · no live delivery');
const prefill=new URLSearchParams(location.hash.slice(1));
const id=prefill.get('video')||'', account=prefill.get('channel')||'';
if(video(id))$('videos').value=video(id);
else if(channel(account)){whole=true;$('channel').value=account}
else if(account.startsWith('channel/')&&channel('/'+account)){whole=true;$('channel').value='https://www.youtube.com/'+account}
render();
showMethod();
openMethodLink();
})();
