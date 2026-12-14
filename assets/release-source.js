// Accept only YouTube identifiers. Never forward the tracking query, fragment or destination.
(() => {
'use strict';
const hosts=['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'];
const videoID=/^[A-Za-z0-9_-]{11}$/;
const channelID=/^UC[\w-]{22}$/;
const handle=/^@[\p{L}\p{M}\p{N}_.·-]{1,60}$/u;
function parse(value){
 if(!value||/[\s\\]/.test(value)||value.startsWith('//'))return {};
 if(videoID.test(value))return {video:value};
 if(channelID.test(value))return {channel:'channel/'+value};
 if(handle.test(value))return {channel:value};
 let u;
 try{
  u=value.startsWith('/')?new URL(value,'https://claudia.locker'):
    new URL(/^https?:\/\//i.test(value)?value:'https://'+value);
 }catch{return {}}
 if(u.port||u.username||u.password)return {};
 const local=u.hostname==='claudia.locker';
 const short=['youtu.be','www.youtu.be'].includes(u.hostname);
 if(!hosts.includes(u.hostname)&&!short&&!local)return {};
 let p=u.pathname.replace(/\/$/,'');
 if(local&&/^\/r(?:\/|$)/.test(p)){
  p=p.slice(2);
  // A server may have collapsed the double slash in a pasted full URL.
  const link=p.match(/^\/(?:https?:\/{1,2})?((?:(?:www|music|m)\.)?youtube\.com|(?:www\.)?youtu\.be)(\/.*)$/i);
  if(link)return parse('https://'+link[1]+link[2]+u.search);
  if(!p)p='/watch';
 }
 let id;
 if((short||local)&&/^\/[\w-]{11}$/.test(p))id=p.slice(1);
 else if(!short&&p==='/watch'&&u.searchParams.getAll('v').length===1)id=u.searchParams.get('v');
 else if(!short)id=p.match(/^\/(?:live|shorts|embed)\/([\w-]{11})$/)?.[1];
 if(id&&videoID.test(id))return {video:id};
 if(short)return {};
 try{
  const name=decodeURIComponent(p).replace(/\/(?:videos|shorts|featured|streams|playlists|about)$/,'').slice(1);
  if(handle.test(name)||(name.startsWith('channel/')&&channelID.test(name.slice(8))))return {channel:name};
 }catch{}
 return {};
}
window.releaseSource=Object.freeze({parse});
if(document.currentScript.hasAttribute('data-route')){
 const path=location.pathname;
 const source=parse(path+location.search);
 const hash=new URLSearchParams(source).toString();
 if(hash||/^\/(?:r|watch)\/?(?:index\.html)?$/.test(path))location.replace('/release.html'+(hash?'#'+hash:''));
}
})();
