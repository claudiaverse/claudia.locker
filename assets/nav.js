(()=>{
// Only public YouTube identifiers are carried over to the release builder.
const prefix=document.querySelector('a.brand')?.getAttribute('href')?.startsWith('../')?'../':'';
function offer(href,label){
 const link=document.createElement('a');link.href=prefix+'release.html'+href;link.textContent=label;
 return link;
}
const menuBox=document.querySelector('.more div');
if(menuBox){
 const terms=document.createElement('a');
 terms.href='https://claudiaverse.com/terms/';terms.textContent='Claudia termbase ↗';
 menuBox.prepend(terms);
 const licences=document.createElement('a');
 licences.href=prefix+'licences.html';licences.textContent='CC BY & CC0 films';
 menuBox.append(licences);
 const kits=document.createElement('a');
 kits.href=prefix+'open.html';kits.textContent='Character kits & code';
 menuBox.append(kits);
 menuBox.append(offer('','License my content'));
}
const channel=document.querySelector('.sheet-head .by a[href*="youtube.com/"]');
if(channel && location.pathname.includes('/creator/')){
 const path=new URL(channel.href).pathname.split('/').filter(Boolean);
 const key=path[0]?.startsWith('@')?path[0]:path[0]==='channel'?path[1]:'';
 if(key)channel.after(' · ',offer('#channel='+encodeURIComponent(decodeURIComponent(key)),'License my content'));
}
const menu=document.querySelector('.more');
if(!menu)return;
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
})();
