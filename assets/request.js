(async()=>{
 const form=document.querySelector('#ask'),state=document.querySelector('#state'),group=form.querySelector('fieldset'),send=form.querySelector('button');
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 let to='',id='',busy=false;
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
  id=id||crypto.randomUUID();data.id=id;
  busy=true;send.disabled=true;group.disabled=true;state.className='notice';state.textContent='Sending…';
  try{
   const r=await fetch(to,{method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   if(!r.ok)throw Error();const result=await r.json();
   if(result.accepted!==true||result.id!==id)throw Error();
   state.textContent=local?'Saved to the local test inbox.':'Your request reached the private inbox. Thank you.';
   state.className='notice ok';form.reset();form.hidden=true;state.tabIndex=-1;state.focus();
  }catch{group.disabled=false;send.disabled=false;state.textContent='We couldn’t send this. Your text is still here. Please try again.';state.tabIndex=-1;state.focus()}
  finally{busy=false}
 });
})();
