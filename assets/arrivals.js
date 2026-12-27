(() => {
  const form = document.querySelector('.arr-tools');
  const input = form.querySelector('input');
  const status = form.querySelector('output');
  const norm = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim();
  const sections = ['uploads','round-1','round-2'].map(id => {
    const section = document.getElementById(id);
    const items = Array.from(section.querySelectorAll('.a-item'), item => [item,norm(item.innerText)]);
    return {section,items};
  });
  const format=document.getElementById('new-format');
  function find() {
    const words = norm(input.value).split(/\s+/);
    const counts = sections.map(({section,items}) => {
      let count=0;
      for (const [item,s] of items) {
        item.hidden = !words.every(word => s.includes(word)) ||
          (section.id==='uploads' && format.value && format.value!==item.dataset.format);
        if (!item.hidden) count++;
      }
      section.hidden = count === 0;
      return count;
    });
    const hits = counts[1]+counts[2];
    document.getElementById('contest').hidden = hits === 0;
    for (const a of document.querySelectorAll('.arrivals nav a[href^="#"]')) {
      a.hidden = document.getElementById(a.hash.slice(1)).hidden;
    }
    status.textContent = counts[0]+hits ? 'Uploads · '+counts[0]+'　 Round 1 · '+counts[1]+'　 Round 2 · '+counts[2] : 'No matches. Try a shorter title or clear the search.';
  }
  format.addEventListener('change',find);
  form.hidden=false;
  input.addEventListener('input',find);
  form.querySelector('button').addEventListener('click',()=>{ input.value=''; format.value=''; find(); input.focus(); });
  find();
})();
