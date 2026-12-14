import {switches,defaults,preset,describe,pathFor,unpack,seal} from './scope.mjs';
const $=id=>document.getElementById(id);
const say=(id,value)=>{$(id).textContent=value};
const day=()=>new Date().toISOString().slice(0,10);
const opts={cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',redirect:'error'};
const endpoint='https://claudia-locker-requests.frontiervalley.workers.dev/private/request';
const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const inviteKey=location.hash.slice(1);
let current, date, busy=false, saved='';
function setFields(s) {
  for(const k of switches)$(k).checked=s[k];
  $(s.source).checked=true;
  $('limits').value=s.limits;
}
function readFields(){
  const s={limits:$('limits').value,source:$('clip').checked?'clip':$('single').checked?'single':'channel'};
  for(const k of switches)s[k]=$(k).checked;
  return s;
}
function render(){
  const s=readFields();
  $('mixOptions').hidden=!s.ear&&!s.takeouts;
  $('full').disabled=s.source==='clip'||!s.picture||!s.song||!s.master;
  if($('full').disabled)s.full=$('full').checked=false;
  const a=describe(current,s,date);
  $('futureLine').hidden=!a.channel;
  if(!a.channel)$('future').checked=false;
  $('mixLine').hidden=!a.mix;
  $('coverLine').hidden=$('coverTerms').hidden=!a.cover;
  say('mix',a.mix);
  say('cover',a.cover);
  say('intro',a.all?', may we feature your channel in our noncommercial YouTube series?':', here’s what you’ve selected.');
  say('credit',a.credit+(s.ear && s.source!=='clip' && s.song && s.master && s.picture ?
    ' For “'+current.title+'” in THE EAR we’re planning '+current.excerpt+' We’ll add fades, captions, meters and a credited frame in the closing roll.':''));
  say('attest',a.consent);
  say('summary',a.error || (a.all&&!s.future?'':[
    a.mix?(a.channel?'Channel'+(s.future?' + future uploads':''):(s.source==='clip'?'Excerpt':'One title'))+' · '+[s.ear?'THE EAR':'',s.takeouts?'Takeouts':''].filter(Boolean).join(' + ')+(a.full?' · full videos allowed':' · clips only'):'',
    a.cover?'One cover':'',s.preview?'Review required':'',s.limits.trim()?'Your limits apply':''].filter(Boolean).join(' / ')));
  say('send',a.all?(s.future?'Release all + future uploads':'Release all'):'Release my selection');
  $('send').disabled=busy||!!a.error;
  return a;
}
function change(e){
  if(busy)return;
  if(e.target.id==='clip'){$('takeouts').checked=false;$('ear').checked=true}
  say('feedback','');render();
}
function openOptions(open){
  $('options').hidden=!open;
  $('custom').setAttribute('aria-expanded',String(open));
  say('custom',open?'Hide options':'Choose what to allow');
}
function feedback(message){
  say('feedback',message);
  $('feedback').focus();
}
function expired(){return Date.now()>=current.until}
async function send(e) {
  if(!e.isTrusted || busy || !current || saved || window.top!==window.self)return;
  if(expired() || location.hash.slice(1)!==inviteKey)return feedback('Please reopen your original invitation or reply by email.');
  if(day()!==date){date=day();render();return feedback('The UTC date changed. Review the new cutoff before sending.')}
  const a=render();
  if(a.error)return;
  busy=true;$('controls').disabled=true;
  say('feedback','Sending your selection privately…');
  try {
    const row=await seal(current,a.message);
    const receiver=local?'/private/request':endpoint;
    const response=await fetch(receiver,{...opts,method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(row),signal:AbortSignal.timeout(15000)});
    if(response.status===409){
      feedback('This link has a different response on file. Nothing was overwritten. Please reply to the email for changes.');
      return;
    }
    const result=await response.json();
    if(!response.ok || result.accepted!==true || result.id!==row.id)throw Error();
    saved=(local?'LOCAL TEST ONLY\n':'')+a.message+'\nReference — '+row.id+'\n';
    say('reference',(local?'Local test only · ':'Reference · ')+row.id);
    say('copy',saved);
    $('invite').hidden=true;$('done').hidden=false;$('done').focus();
  }catch{
    busy=false;$('controls').disabled=false;render();
    feedback('Delivery unconfirmed. Retry unchanged or reply to the email with reference '+current.id+'.');
  }
}
async function start(){
  try{
    if(window.self!==window.top || (!local && location.origin!=='https://claudia.locker'))throw Error();
    const r=await fetch(await pathFor(inviteKey),opts);
    if(!r.ok)throw Error();
    current=await unpack(inviteKey,await r.text());
    if(expired()){say('status','This invite expired. Reply by email for a fresh link.');return}
    date=day();
    say('maker',current.name);$('maker').href='https://www.youtube.com/'+current.handle;
    say('track','“'+current.title+'” only');
    say('songLabel','One separate cover of “'+current.title+'”');
    say('clipText','Only this excerpt in THE EAR · '+current.excerpt+' Fades, captions and Deckwave meters.');
    $('coverOpt').hidden=$('songOnly').hidden=$('coverOnly').hidden=!current.cover;
    $('controls').addEventListener('input',change);
    $('custom').onclick=()=>openOptions($('options').hidden);
    for(const id of ['excerpt','songOnly','coverOnly'])$(id).onclick=()=>{
      const s=preset(current,id);
      s.limits=$('limits').value;s.preview=$('preview').checked;
      setFields(s);render();openOptions(false);$('summary').scrollIntoView({block:'center'});
    };
    $('reset').onclick=()=>{setFields(defaults(current));render();openOptions(false)};
    $('send').onclick=send;
    $('save').onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([saved],{type:'text/plain;charset=utf-8'}));
      a.download='Deckwave-'+current.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    };
    setFields(defaults(current));render();
    $('gate').hidden=true;$('invite').hidden=false;
  }catch{say('status','Open the complete link from your invitation. You can also reply by email. Nothing has been sent.')}
}
window.addEventListener('hashchange',()=>location.reload());
start();
