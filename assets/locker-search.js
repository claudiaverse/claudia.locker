/* One spelling and ranking policy for both the front desk and the wall. */
const LockerSearch = (() => {
  const aliases = {
    "https://youtu.be/KTgg4lqzu7c": "981730 halia pushstudioai @pushstudioai push studio ai who's training who who’s training who whos training who attention ktgg4lqzu7c film",
    "https://youtu.be/bzgip-ZvxWw": "981730 halia pushstudioai @pushstudioai push studio ai who's training who who’s training who whos training who attention bzgip-zvxww short",
    "https://youtu.be/2miIkO1nM0Y": "981730 halia pushstudioai @pushstudioai push studio ai who's training who who’s training who whos training who attention 2miiko1nm0y short",
    "https://youtu.be/EHCp-8qASkc": "scream test. nobody screamed. ☕ dyrgrip gs @dyrgrip ava 914158 ehcp-8qaskc back in ten short",
    "https://youtu.be/1ldB99NaWaQ": "get out of bed, get off my prod 🛏️ dyrgrip gs @dyrgrip ava 914158 1ldb99nawaq not your homelab short",
    "https://youtu.be/MoZQjhHQtAI": "dyrgrip gs - not your homelab dyrgrip gs @dyrgrip ava 914158 mozqjhhqtai music video",
    "https://youtu.be/jXsawHaqVeU": "christmas eve, 3 pm. the webshop is down. 📺 dyrgrip gs @dyrgrip ava 914158 jxsawhaqveu change freeze short",
    "https://youtu.be/16iTzkN-IGw": "don't bring a camera. 📼 dyrgrip gs @dyrgrip ava 914158 16itzkn-igw if you weren’t there short",
    "https://youtu.be/0g77Gm0OFnU": "and here we go again 🟢 deadlock, babe dyrgrip gs @dyrgrip ava 914158 0g77gm0ofnu deadlock, babe short",
    "https://youtu.be/4FnY1SrgENk": "nobody reads the cmdb 📼 single source of truth – dyrgrip dyrgrip gs @dyrgrip ava 914158 4fny1srgenk single source of truth short",
    "https://youtu.be/dQoHJ7DUvao": "schrödinger's backup 🟢 alive and dead till you hit restore dyrgrip gs @dyrgrip ava 914158 dqohj7duvao schrödinger’s backup short",
    "https://youtu.be/4S2nKJnth9w": "hot air 💨 dyrgrip goes slopcore (ai music video) dyrgrip gs @dyrgrip ava 914158 4s2nkjnth9w hot air short",
    "https://youtu.be/wcQyEOCB9PQ": "the consultants flew home after the call ✈️ single source of truth part ii: hypercare dyrgrip gs @dyrgrip ava 914158 wcqyeocb9pq don’t touch it (hypercare) short",
    "https://youtu.be/ec01ScyUSZM": "behind the scenes  🎬 dyrgrip goes slopcore -just a pi dyrgrip gs @dyrgrip ava 914158 ec01scyuszm just a pi short",
    "https://youtu.be/qUQNJmHU6zs": "dyrgrip goes slopcore  - just a pi #dyrgrip #electroclash #slopcore #ai dyrgrip gs @dyrgrip ava 914158 quqnjmhu6zs just a pi short",
    "https://youtu.be/O8fDLLopf5Y": "966611 claudia slopcore @slopcorestudio i said yes to everything in 2026 (official music video) i said yes to everything in 2026 (ai music video) yes, and don't ask again yes and don’t ask again yes and dont ask again claudia san francisco o8fdllopf5y keeper certified",
    'https://youtu.be/NSmW249AP4U': '933631 checkmate sigterm @sigtermusic claudia nothing to hide grunge surveillance privacy nsmw249ap4u',
    'https://youtu.be/X0ehDo7a_pM': '948876 y2y2r direct the machine @directthemachine claudia same girl new song now what x0ehdo7a_pm',
    'https://youtu.be/pP_M8sZe2eA': '@tetsuosi channel 129',
    'https://youtu.be/HBpHLRP46sI': '@tetsuosi channel 129',
    'https://youtu.be/N-Q_YvXszco': '@tetsuosi channel 129',
    'https://youtu.be/nVhi0w-bkTI': '@tetsuosi channel 129',
    'https://youtu.be/a0kqTzlroKE': '@tetsuosi channel 129',
    'https://youtu.be/0Ld9o5GTl5c': '@tetsuosi channel 129',
    'https://youtu.be/o5masH7cv4w': '@tetsuosi channel 129',
    'https://youtu.be/Prp3J_jaGGs': '@tetsuosi channel 129',
    'https://youtu.be/UGOUq4Ib4Bk': '@tetsuosi channel 129',
    'https://youtu.be/jLXW6iHOIxQ': '@tetsuosi channel 129',
    'https://youtu.be/gxYjLaJ1UTk': '@tetsuosi channel 129',
    'https://youtu.be/vClVqp6PZeE': '@tetsuosi channel 129',
    'https://youtu.be/TowWdbKhRqY': '@tetsuosi channel 129',
    'https://youtu.be/nB66PnWI-iI': '@tetsuosi channel 129',
    'https://youtu.be/TKCwgIiXGKE': '@tetsuosi channel 129',
    'https://youtu.be/3Si-xYA2VMk': '@tetsuosi channel 129',
    'https://youtu.be/lpREUVp8LAo': '@tetsuosi channel 129',
    'https://youtu.be/6-gIDbeiDIM': '@tetsuosi channel 129',
    'https://youtu.be/Rzg7US49Pgg': '@tetsuosi channel 129',
    'https://youtu.be/2NbCuO-8o48': '@tetsuosi channel 129',
    'https://youtu.be/AOFxUzRrKJU': '@tetsuosi channel 129',
    'https://youtu.be/8dJlPnBRyYc': '@tetsuosi channel 129',
    'https://youtu.be/93Z5jCfGr6w': '@tetsuosi channel 129',
    'https://youtu.be/39XPKkW3m5s': '@tetsuosi channel 129',
    'https://youtu.be/eo6kC6gBDJg': '@tetsuosi channel 129',
    'https://youtu.be/RWu6cedYF_M': '@tetsuosi channel 129',
    'https://youtu.be/tYKyelpwzPE': '@tetsuosi channel 129',
    'https://youtu.be/MltxBg2nZCo': '@tetsuosi channel 129',
    'https://youtu.be/sC6aYb_IgvM': '918101 kaida dj sho djsho @djsho974 ready? keeper certified synthwave walter noah rose lily pixel art anime sc6ayb_igvm ai as caregiver ai caregiver caregiving',
    'https://youtu.be/-s0eMpGovOE': '971161 deckwave @deckwave-app astra bell run it back claudia verse claudiaverse official music video palm relay zero actual solenne john irvine -s0empgovoe',
    'https://youtu.be/rjikMGZupo0': '972299 claudia jxd @jxddk certified rjikmgzupo0 pop punk pop-punk 2000s childhood friends slopcore computers can be your friends \x3c3',
    'https://youtu.be/cWfuMUWXxes': '933906 claudiaai claudia prompt riot @promptriotmusic black period bob pellerin anabology certified oh honey cwfumuwxxes cant keep me out of your streams',
    'https://youtu.be/Gh_vABqOotU': '977973·2 979095 claudia red claudia white slopcore music videos @slopcoremusicvideos certified gh_vabqootu',
    'https://youtu.be/wblV6eIgAYg': '977973 claudia green claudia red slopcore music videos @slopcoremusicvideos abliterated the missing no certified wblv6eigayg',
    'https://youtu.be/bKPKau4pmYE': 'certified bKPKau4pmYE',
    'https://youtu.be/xB8a2UdGwNo': 'certified xB8a2UdGwNo',
    'https://youtu.be/GrfRZEa6hZ0': 'certified GrfRZEa6hZ0 aditazzz',
    'https://youtu.be/7xOe9ALd8UM': 'certified 7xOe9ALd8UM',
    'https://youtu.be/b3Olil4QqkM': 'certified b3Olil4QqkM',
    'https://youtu.be/tMUW2UDl-40': 'certified tMUW2UDl-40',
    'https://youtu.be/3dyxYMHcmoE': 'certified model-competition im cool 952322 3dyxYMHcmoE',
    'https://youtu.be/2n2b_j8cyCY': 'certified the dark android 2n2b_j8cyCY',
    'https://youtu.be/a7SWUhbG4P4': 'certified claudia as caregiver ai caregiver caregiving ai as caregiver 916660 a7SWUhbG4P4',
    'https://youtu.be/cuFGr6kmsCQ': 'certified christmas holiday lowtideradiohq cuFGr6kmsCQ',
    'https://youtu.be/LwFjXyjbsyk': 'certified ai as wife ai wife LwFjXyjbsyk',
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
