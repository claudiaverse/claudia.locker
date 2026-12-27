// Native details and fragment links work without JavaScript. Return to the
// section heading on close, including a second tap on the same deep link.
(() => {
  function reveal(id, scroll) {
    const item = document.getElementById(id);
    const stack = item?.closest('details.format-stack');
    if (!stack || stack.open) return;
    stack.open = true;
    if (scroll) item.scrollIntoView({block:'start'});
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
    if (link.classList.contains('format-back')) {
      link.closest('details').open = false;
      document.getElementById(link.hash.slice(1))?.focus({preventScroll:true});
    } else {
      reveal(link.hash.slice(1), false);
    }
  });
  window.addEventListener('hashchange', () => reveal(location.hash.slice(1),true));
  reveal(location.hash.slice(1), true);
})();
