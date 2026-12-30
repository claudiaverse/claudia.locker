(()=>{
const prefix=location.pathname.includes('/creator/')||document.querySelector('a.brand')?.getAttribute('href')?.startsWith('../')?'../':'';
function linkTo(path,label){
 const link=document.createElement('a');link.href=prefix+path;link.textContent=label;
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
 menuBox.append(linkTo('release.html','Licensing options'));
}
// A public byline is neither a verified claim nor a licence.
const creator=location.pathname.match(/\/creator\/([a-z0-9-]+)\.html$/);
const header=document.querySelector('.sheet-head,main .directory h1 + p');
if(creator&&header){
 const box=document.createElement('aside');
 box.className='maker-options';
 box.setAttribute('aria-label','For the creator');
 const question=document.createElement('strong');
 question.textContent='Is this you?';
 const actions=document.createElement('span');
 actions.append(linkTo('request.html?claim='+creator[1],'Claim your page'),
  ' or ',linkTo('release.html','license your content'),'.');
 const note=document.createElement('small');
 note.textContent='Claiming your page gives us no permission to reuse your work.';
 box.append(question,actions,note);
 header.after(box);
}
const menu=document.querySelector('.more');
if(!menu)return;
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
})();
