// The visible credit remains selectable without JavaScript or clipboard permission.
(() => {
  const group = document.querySelector('.cc-filters');
  const films = Array.from(document.querySelectorAll('.cc-item'));
  if (group && films.length) {
    const choices = ['All', ...new Set(films.map(film => film.dataset.licence))];
    const select = term => {
      for (const control of group.children) {
        control.setAttribute('aria-pressed', String(control.value === term));
      }
      for (const film of films) film.hidden = term !== 'All' && film.dataset.licence !== term;
    };
    for (const term of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = term;
      const n = films.filter(item => term === 'All' || item.dataset.licence === term).length;
      button.textContent = term + ' (' + n + ')';
      button.addEventListener('click', () => select(term));
      group.append(button);
    }
    const requested=new URLSearchParams(location.search).get('show');
    select(!location.hash && choices.includes(requested) ? requested : 'All');
    group.hidden = false;
    window.addEventListener('hashchange', () => {
      const target = document.getElementById(location.hash.slice(1));
      if (films.includes(target) && target.hidden) {
        select('All');
        target.scrollIntoView();
      }
    });
  }
  if (!navigator.clipboard?.writeText) return;
  for (const box of document.querySelectorAll('.cc-credit > div')) {
    const credit = box.querySelector('.cc-text');
    const copy = document.createElement('button');
    const receipt = document.createElement('span');
    copy.type = 'button';
    copy.textContent = 'Copy credit';
    receipt.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(credit.innerText.trim());
        receipt.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(credit);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        receipt.textContent = 'Text selected. Use Copy on your device.';
      }
    });
    box.append(copy, receipt);
  }
})();
