(async()=>{
 const form=document.querySelector('#ask'),state=document.querySelector('#state'),group=form.querySelector('fieldset'),send=form.querySelector('button');
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 let to='',id='',busy=false;
 const item=form.elements.namedItem('item');
 const hint=document.querySelector('.ask > p');
 // Page claims are private review requests. Only a public Locker slug is accepted.
 const claim=new URLSearchParams(location.search).get('claim');
 const claiming=claim&&/^[a-z0-9-]{1,160}$/.test(claim);
 if(claiming){
   document.title='Claim your page · claudia.locker';
   document.querySelector('.ask h1').textContent='Claim your page';
   document.querySelector('#rights-help').hidden=true;
   hint.textContent='Tell us how we can confirm you represent this creator. We review claims privately before changing a listing. This request grants no editing access or permission to reuse your work.';
   form.querySelector('legend').textContent='Private page claim';
   form.elements.kind.closest('label').remove();
   const page=document.createElement('p'),link=document.createElement('a');
   link.href='https://claudia.locker/creator/'+claim+'.html';
   link.textContent=claim;
   page.append('Creator page · ',link);
   item.labels[0].replaceWith(page);
   item.type='hidden';
   item.value=link.href;
   page.after(item);
   form.elements.message.labels[0].firstChild.textContent='How can we verify your connection?';
   form.elements.message.placeholder='Share a public channel or profile link and tell us what you’d like updated.';
   form.elements.message.maxLength=3960;
   send.textContent='Send claim for review';
 }else if(location.hash==='#list'){
   form.elements.kind.value='addition';
   hint.textContent='Introduce a film or character. Include the public source, maker credit and any published terms. The directory team will review it privately. Listing grants no remix rights.';
   item.placeholder='Public film or character link';
   form.elements.message.placeholder='Name, public credit and one detail to recognise her by';
 }else if(location.hash==='#pitch'){
   form.elements.kind.value='other';
   hint.textContent='Pitch a character privately to the Claudiaverse. Tell us what you want her to do and leave a reply address if you want to discuss it. A pitch grants no rights.';
   item.placeholder='Character name or public profile';
   form.elements.message.placeholder='Your idea, credits and any limits. Keep private kits off this form.';
 }
 if(local)to=new URL('/private/request',location.origin).href;
 else if(location.protocol==='https:'){
  try{const config=await(await fetch('assets/receiver.json',{cache:'no-store',redirect:'error'})).json();
   if(location.origin==='https://claudia.locker' && config.endpoint==='https://claudia-locker-requests.frontiervalley.workers.dev/private/request')to=config.endpoint;
  }catch{}
 }
 if(!to){state.textContent='The private inbox is temporarily unavailable. Please try again later.';return;}
 state.textContent=local?'Local test only. Use invented details.':'';
 group.disabled=false;
 form.addEventListener('input',()=>{id=''});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const data=Object.fromEntries(new FormData(form));
  if(!data.item.trim()||!data.message.trim()){state.textContent='Add a name or link and a short description.';return;}
  if(claiming){
   data.kind='other';
   data.message='Creator page claim\n'+data.message;
  }
  id=id||crypto.randomUUID();data.id=id;
  busy=true;send.disabled=true;group.disabled=true;state.className='notice';state.textContent='Sending…';
  try{
   const r=await fetch(to,{method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   if(!r.ok)throw Error();const result=await r.json();
   if(result.accepted!==true||result.id!==id)throw Error();
   state.textContent=local?'Saved to the local test inbox.':claiming?'We received your claim for review. Thank you.':'Your request reached the private inbox. Thank you.';
   state.className='notice ok';form.reset();form.hidden=true;state.tabIndex=-1;state.focus();
  }catch{group.disabled=false;send.disabled=false;state.textContent='We couldn’t send this. Your text is still here. Please try again.';state.tabIndex=-1;state.focus()}
  finally{busy=false}
 });
})();
