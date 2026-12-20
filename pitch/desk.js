(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const write = by('write'), sign = by('sign'), slip = by('slip');
  const idea = by('idea'), credit = by('credit'), reply = by('reply');
  const signature = by('signature'), agree = by('agree'), status = by('state');
  const receiver = 'https://claudia-locker-requests.frontiervalley.workers.dev/private/request';
  const questions = {
    Story: [by('prompt').textContent, idea.placeholder],
    Song: ['Who’s singing, and what line comes back?', 'A closing-time duet. Every time Switch sings “one more minute”, the band drops out a little sooner.'],
    Game: ['What does the player do, and what can go wrong?', 'Route a call across a sleeping city. Every wrong connection lights a window. Wake three neighbours and the whole block picks up.']
  };
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const release = [by('terms').querySelector('.mono').textContent.replace(/\s+/g, ' '),
    ...Array.from(by('agreement').querySelectorAll('p'), el => el.textContent)].join('\n\n');
  let draft = null, signed = null, sending = false, complete = false;
  const focus = el => { el.focus({preventScroll:true});el.scrollIntoView({block:'start'}); };
  const notify = text => { status.textContent = text; focus(status); };
  const field = (el, message) => {
    el.setCustomValidity(!el.value.trim() ? message : /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(el.value) ? 'Remove invisible control characters.' : '');
    return el.reportValidity();
  };
  const describe = () => {
    const [prompt, sample] = questions[write.elements.kind.value];
    by('prompt').textContent = prompt; idea.placeholder = sample;
    by('count').textContent = idea.value.length + ' / 1500';
  };
  for (const el of [idea, credit, reply, signature]) el.addEventListener('input', () => el.setCustomValidity(''));
  write.addEventListener('input', describe);
  write.addEventListener('submit', e => {
    e.preventDefault();
    if (draft || sending || complete) return;
    if (!field(idea, 'Tell us your idea.') || !field(credit, 'Choose your public credit.')) return;
    if (/\S+@\S+\.\S+/.test(credit.value)) {
      credit.setCustomValidity('Use a public name or alias here. Put a reply address in the private email field.');
      credit.reportValidity();return;
    }
    draft = {kind:write.elements.kind.value, body:idea.value.trim(), credit:credit.value.trim(), reply:reply.value.trim()};
    by('typeOut').textContent=draft.kind+' pitch';
    by('ideaOut').textContent=draft.body;
    by('creditOut').textContent=draft.credit;
    by('replyOut').textContent=draft.reply || 'None supplied';
    by('page').textContent='02 / 02';
    write.hidden=true;
    by('preview').hidden=sign.hidden=false;
    signature.value='';agree.checked=false;
    focus(by('reviewHead'));
  });
  by('edit').addEventListener('click', () => {
    if (signed || sending || complete) return;
    by('preview').hidden=sign.hidden=true;write.hidden=false;
    draft=null;signature.value='';agree.checked=false;
    by('page').textContent='01 / 02';focus(idea);
  });
  function seal() {
    const id=crypto.randomUUID();
    const message = [
      release, 'I agree to this release for the submission below.',
      'Submission ID  '+id, 'Signed at  '+new Date().toISOString(), 'Electronic signature  '+signature.value.trim(),
      'Public credit  '+draft.credit, 'Original '+draft.kind.toLowerCase()+' pitch', draft.body
    ].join('\n\n');
    return {id, kind:'other', item:'ClaudiaVerse / '+draft.kind+' pitch / CV-PITCH-01 / '+id, message, reply:draft.reply};
  }
  by('save').addEventListener('click', () => {
    if (!signed) return;
    const receipt=(complete ? 'Confirmed by the private inbox' : 'Delivery unconfirmed')+'\n\n'+signed.message+'\n';
    const url=URL.createObjectURL(new Blob([receipt],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='ClaudiaVerse-'+signed.id+'.txt';
    link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  async function send() {
    if (sending || complete || !signed) return;
    sending=true; by('send').disabled=true;
    notify('Sending your signed pitch…');
    try {
      const response=await fetch(local ? '/private/request' : receiver, {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(signed),
        cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', signal:AbortSignal.timeout(15000)
      });
      if (!response.ok) throw Error();
      const receipt=await response.json();
      if (receipt.accepted!==true || receipt.id!==signed.id) throw Error();
      complete=true;status.textContent='';by('page').textContent='Received';
      by('preview').hidden=sign.hidden=by('terms').hidden=true;
      by('save').hidden=by('done').hidden=false;by('number').textContent=signed.id;
      write.reset();sign.reset();focus(by('thanks'));
      if (local) by('thanks').textContent='Local test only';
    } catch {
      by('send').disabled=false; by('send').textContent='Retry same signed pitch';
      by('save').hidden=false;
      notify('Delivery unconfirmed. Keep a copy and retry this exact pitch here. A retry uses the same reference to avoid a duplicate.');
    } finally {sending=false;}
  }
  sign.addEventListener('submit',e=>{
    e.preventDefault();
    if (sending || complete || !draft) return;
    if (!signed) {
      if (!field(signature,'Type your name to sign.') || !agree.checked) return;
      const record=seal();
      if (record.message.length>4000) {notify('Your signed pitch is too long for the inbox. Edit the pitch and shorten it.');return;}
      signed=record;
      signature.readOnly=true;agree.disabled=true;by('edit').hidden=true;
    }
    send();
  });
  async function connect() {
    try {
      if (!crypto.randomUUID || !AbortSignal.timeout) throw Error();
      if (!local) {
        if (location.origin!=='https://claudia.locker') throw Error();
        const r=await fetch('/assets/receiver.json',{cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(8000)});
        if (!r.ok || (await r.json()).endpoint!==receiver) throw Error();
      } else status.textContent='Local test only. Use invented details.';
      describe(); write.querySelector('fieldset').disabled=false;
    } catch {notify('The private inbox is unavailable. Nothing was sent. Reload later to try again.');}
  }
  connect();
})();
