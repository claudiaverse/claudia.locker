// Keep the displayed offer and the private receipt on the same wording.
export const switches = ['ear','takeouts','picture','song','master','quotes','full','songCover','future','preview'];
export function defaults(inv) {
  return {ear:true,takeouts:true,picture:true,song:true,master:true,quotes:true,full:true,
    songCover:inv.cover,future:false,preview:false,source:'channel',limits:''};
}
export function preset(inv, name) {
  const s=defaults(inv);
  s.source='clip';
  s.takeouts=s.full=false;
  s.ear=name!=='coverOnly';
  s.songCover=inv.cover && name!=='excerpt';
  return s;
}
export function describe(i,s,day) {
  const mixes=[s.ear?'THE EAR':'',s.takeouts?'Claudia Takeouts':''].filter(Boolean).join(' and ');
  const channel=!!mixes && s.source==='channel';
  const clip=s.source==='clip';
  const future=channel && s.future;
  const full=!!mixes && !clip && s.song && s.picture && s.master && s.full;
  const cover=i.cover && s.songCover;
  const layers=[s.picture?'picture (including a credited closing frame)':null,s.song?'music and sung lyrics':null,
    s.master?'original recording':null,s.quotes?'short attributed quotes':null].filter(Boolean);
  const limits=s.limits.trim();
  const error= !mixes && !cover ? 'Select a mix or the cover.' :
    mixes && !layers.length ? 'Choose at least one right for mixes.' :
    mixes && clip && (!s.ear || s.takeouts) ? 'For Takeouts, choose the channel or featured song instead of the specific excerpt.' :
    limits.length>450 || /[<>\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/u.test(limits) ?
      'Check your limits for control characters or angle brackets.' : '';
  const all=channel && s.ear && s.takeouts && full && layers.length===4 && (!i.cover || cover) && !s.preview && !limits;
  const work='“'+i.title+'”';
  const extent=channel?'All public uploads by '+i.handle+' through '+day+' UTC'+(future?', including future public uploads.':'. Later uploads excluded.'):
    clip?work+' only. '+i.excerpt:work+' only.';
  const mix=mixes?extent+' '+(full?'Clips and complete videos inside ':'Excerpts only in ')+mixes+'.'+
    (layers.length===4?' Includes picture, song, recording and short attributed quotes.':' Only '+layers.join(', ')+'.')+
    (clip?' Fades, captions and Deckwave meters.':''):'';
  const vocal=cover?'One new video of '+work+' using your lyrics and melody in a new arrangement sung by our AI characters. No samples, original footage, voice cloning or uploads of your media to a model.':'';
  const consent='By clicking, I sign as '+i.name+' or an authorized representative. I control the selected rights and agree to '+(mixes?'the mix terms v1.0'+(cover?' and the separate cover above':''):'the cover above')+'.';
  const credit='On-screen credit to '+i.name+' and a link to each original.';
  const extras=[s.preview?'My written approval is required before publishing each cut.':'',limits?'My limits override the offer — '+limits:''].filter(Boolean).join('\n');
  const message=[
    'Private maker response v1 · '+day+' UTC', 'Creator — '+i.name+' · https://www.youtube.com/'+i.handle,
    'Featured work — '+work+' · https://youtu.be/'+i.video,
    'I authorize Deckwave (youtube.com/@deckwave-app) to make and publish the selected noncommercial YouTube productions below.',
    mixes?'Mixes — '+mix+' Edit, sync, mix, caption and publish under https://claudia.locker/release-v1.html.':'No mix rights.',
    mixes?'Mix rights — '+layers.join(', ')+'. '+(full?'Complete videos with soundtrack inside episodes allowed.':'No complete video or song.'):'',
    cover?'Separate permission outside v1.0 — '+vocal:'No cover rights.',
    credit,'Worldwide, nonexclusive, no fee. I keep ownership. Deckwave will not monetize. YouTube may show ads.',
    'Withdrawal stops new uses. Already published videos within scope may stay up.',
    consent,extras
  ].filter(Boolean).join('\n');
  return {mix,cover:vocal,credit,consent,all,error,message,extras,channel,full};
}
const enc=new TextEncoder();
export const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export function fromKey(key){
  if(!/^[A-Za-z0-9_-]{43}$/.test(key)) throw Error('Incomplete link');
  const raw=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),x=>x.charCodeAt(0));
  if(btoa(String.fromCharCode(...raw)).replaceAll('/','_').replaceAll('+','-').slice(0,-1)!==key)throw Error('Malformed key');
  return raw;
}
export async function pathFor(key) {
  return 'cards/'+hex(await crypto.subtle.digest('SHA-256',fromKey(key))).slice(0,32)+'.txt';
}
export async function unpack(key,blob) {
  const bytes=Uint8Array.from(atob(blob.trim()),c=>c.charCodeAt(0));
  const aes=await crypto.subtle.importKey('raw',fromKey(key),'AES-GCM',false,['decrypt']);
  const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},aes,bytes.slice(12));
  const i=JSON.parse(new TextDecoder().decode(clear));
  if(i.v!==1 || !/^@[A-Za-z0-9_.-]{1,60}$/.test(i.handle) || !/^[\w-]{11}$/.test(i.video)
    || !Number.isFinite(i.until) || !i.id || !i.proof) throw Error('Invalid invitation');
  return i;
}
// A unique ID makes a retry idempotent. The proof binds the wording to the invitation, not to a YouTube login.
export async function seal(i,message) {
  const item='Maker invite v1 · '+i.handle+' · '+i.video;
  const row={kind:'other',item,message,reply:i.reply,id:i.id};
  const mac=await crypto.subtle.importKey('raw',fromKey(i.proof),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const proof=hex(await crypto.subtle.sign('HMAC',mac,enc.encode(JSON.stringify([row.id,item,row.reply,message]))));
  row.message+='\nInvite proof — '+proof;
  if(row.message.length>4000)throw Error('Message too long');
  return row;
}
