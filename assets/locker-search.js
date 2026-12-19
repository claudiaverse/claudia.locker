/* One spelling and ranking policy for both the front desk and the wall. */
const LockerSearch = (() => {
  const aliases = {
    'https://youtu.be/3dyxYMHcmoE': 'certified model-competition im cool 952322 3dyxYMHcmoE',
    'https://youtu.be/2n2b_j8cyCY': 'certified the dark android 2n2b_j8cyCY',
    'https://youtu.be/a7SWUhbG4P4': 'certified claudia as caregiver ai caregiver caregiving 916660 a7SWUhbG4P4',
    'https://youtu.be/cuFGr6kmsCQ': 'certified christmas holiday lowtideradiohq cuFGr6kmsCQ',
    'https://youtu.be/LwFjXyjbsyk': 'certified ai as wife ai wife',
    'https://youtu.be/VwCxiTVqrqY': 'certified ai girlfriend',
    'locker/astra-bell-deckwave.html': 'astra bell 6.3 astra 6.3 by name return operator claudiaverse s1e1',
    'locker/citywalker-deckwave.html': 'city walker that one instead claudiaverse s2e2'
  };
  function clean(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9\u0080-\uffff]+/g,' ').trim();
  }
  function record(name, maker, plate, href, tags) {
    const words = clean([name, maker, plate, tags, aliases[href]].join(' '));
    return {name, maker, plate, href, words, title: clean(name), artist: clean(maker)};
  }
  function query(text) {
    const q = clean(text).replace(/^locker (?=\d)/,'');
    const compact = q.replace(/^(\d{6}) (\d+)$/,'$1$2');
    const plate = /^\d{6,}$/.test(compact);
    return {q, compact, plate, parts: q.split(' ')};
  }
  // Score whole words before prefixes, so Bell appears above Belle.
  function score(entry, {q, compact, plate, parts}) {
    if (!q) return 0;
    if (plate) return entry.plate.replace('·','') === compact ? 0 : -1;
    if (entry.title === q) return 0;
    if ((' '+entry.title+' ').includes(' '+q+' ')) return 1;
    if (entry.artist === q) return 2;
    const words = ' '+entry.words+' ';
    if (words.includes(' '+q+' ')) return 3;
    if (words.includes(' '+q)) return 4;
    return parts.every(part => words.includes(' '+part)) ? 5 : -1;
  }
  function destinations(text) {
    const tail = text.trim() ? '?q='+encodeURIComponent(text.trim()) : '';
    return {wall:'wall.html'+tail, films:'films.html'+tail, terms:'https://claudiaverse.com/terms/'+tail};
  }
  return {record, query, score, destinations};
})();
