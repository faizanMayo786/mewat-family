import { SOURCES, CHAPTERS, BANS, PALS, GOTS, GOT_LEADS, OLD_GOTS, TIMELINE, READING } from './history-data.js';

const T = {
  en: {
    title: 'The Meos and their Mewat', doc: 'History of the Meos and Mewat', skip: 'Go to the history', back: 'Family tree', lang: 'اردو',
    lead: 'Where our pals and gots come from, what is written about our past, and what our elders remember. Every entry shows its source.',
    find: 'Find a got, a pal, a place or a person', none: 'Nothing found for that. Try another spelling.', found: (n) => (n === 1 ? '1 result' : `${n} results`),
    how: 'Three kinds of entry', st: { documented: 'Documented', tradition: 'Tradition', disputed: 'Disputed' },
    stNote: { documented: 'From records of the time or from historians’ work.', tradition: 'What the community, its bards or its genealogists say. It may be true, but no record proves it.', disputed: 'Sources disagree. Each side is shown.' },
    all: 'All', show: 'Show', years: 'The story in dates', chapters: 'Chapters', count: (n) => `${n} entries`, home: 'All chapters', next: 'Next', prev: 'Before this',
    src: (n) => (n === 1 ? '1 source' : `${n} sources`), empty: 'This chapter has no entry of that kind.',
    kind: { academic: 'academic work', primary: 'official or original record', colonial: 'British colonial record', press: 'newspaper or magazine', encyclopedia: 'encyclopedia', community: 'community page' },
    tree: 'Ban, pal and got', treeNote: 'The line of descent beside each group is what the pal claims. It is not proven ancestry.', ban: 'Line', gots: (n) => (n === 1 ? '1 got' : `${n} gots`), findClan: 'Find your got or pal', openAll: 'Open all', closeAll: 'Close all',
    also: 'Also written', leading: 'Leading villages', leadingNote: 'from a 2023 article', villages: 'Villages, by list', story: 'How the pal began, by tradition', storyNote: 'as written down in 1911 and 1878', list: { rose: 'Rose 1911', hussain: 'Hussain 2022', awaz: 'Awaz 2023', powlett: 'Alwar only, 1878' }, noList: 'not given', thirteenth: 'The thirteenth, called pallakra',
    gotsIn: 'Gots', one: 'found in one list only', unsure: 'pal not certain', noPal: 'Gots with no pal given', leads: 'Names found only in an uncited table on Wikipedia, so not counted here:',
    old: 'The 52 gots as printed in 1911', oldNote: 'H. A. Rose’s glossary gives a home village for most gots. The pals are counted among the 52. He traces the Tomar gots (he writes Tunwar) to Delhi, the Jadu and most Badgujar gots to Mathura and the Chauhan gots to Ajmer. Spellings are his, and some place names are hard to read in the scans. Search above to find your got here too.', oldHead: ['Got', 'Claimed line', 'Village it came from', 'Main villages'], maybe: (x) => `perhaps the same as ${x}`,
    tableNote: 'Which got belongs to which pal comes from one table, printed in 2022 without its source. Your family’s own knowledge may be better. A dotted outline means the got appears in one list only.', ask: 'Is your got missing or in the wrong pal?', askBody: 'Tell the person who sent you this page. A name from an elder, with the village it comes from, is worth recording.',
    reading: 'Books and papers to read', readingNote: 'Start at the top. Each one says whether you can read it online for free.', free: 'free online', library: 'buy or library', made: 'How this was checked',
    madeBody: ['The entries were collected with AI research agents from books, papers, gazetteers, census tables, newspapers and community pages. A second set of agents then went back to the sources and tried to prove each entry wrong. About half were corrected and some were removed.', 'Many sources could be read only in part, and several books only through what others say about them. If you study from this page, open the source before you quote it.'],
    enOnly: '',
  },
  ur: {
    title: 'میو قوم اور ان کا میوات', doc: 'میو قوم اور میوات کی تاریخ', skip: 'تاریخ پر جائیں', back: 'خاندانی درخت', lang: 'English',
    lead: 'ہماری پالیں اور گوتیں کہاں سے آئیں، ہمارے ماضی کے بارے میں کیا لکھا گیا، اور ہمارے بزرگوں کو کیا یاد ہے۔ ہر بات کے ساتھ اس کا حوالہ موجود ہے۔',
    find: 'گوت، پال، جگہ یا نام تلاش کریں', none: 'کچھ نہیں ملا۔ ہجے بدل کر دیکھیں۔', found: (n) => `${n} نتائج`,
    how: 'تین قسم کی باتیں', st: { documented: 'مستند', tradition: 'روایت', disputed: 'اختلافی' },
    stNote: { documented: 'اُس زمانے کے ریکارڈ یا مؤرخین کی تحقیق سے۔', tradition: 'جو قوم، میراثی یا جگا بیان کرتے ہیں۔ سچ ہو سکتی ہے مگر تحریری ثبوت نہیں۔', disputed: 'ذرائع میں اختلاف ہے۔ ہر رائے درج ہے۔' },
    all: 'سب', show: 'دکھائیں', years: 'تاریخ ایک نظر میں', chapters: 'ابواب', count: (n) => `${n} اندراج`, home: 'تمام ابواب', next: 'اگلا باب', prev: 'پچھلا باب',
    src: (n) => `${n} حوالے`, empty: 'اس باب میں اس قسم کی کوئی بات نہیں۔',
    kind: { academic: 'علمی تحقیق', primary: 'سرکاری یا اصل ریکارڈ', colonial: 'انگریز دور کا ریکارڈ', press: 'اخبار یا رسالہ', encyclopedia: 'انسائیکلوپیڈیا', community: 'برادری کا صفحہ' },
    tree: 'بنس، پال اور گوت', treeNote: 'ہر گروہ کے ساتھ لکھا نسب پال کا اپنا دعویٰ ہے، ثابت شدہ نسب نہیں۔', ban: 'بنس', gots: (n) => `${n} گوتیں`, findClan: 'اپنی گوت یا پال تلاش کریں', openAll: 'سب کھولیں', closeAll: 'سب بند کریں',
    also: 'دوسرے ہجے', leading: 'چودھر کے گاؤں', leadingNote: '2023 کے ایک مضمون سے', villages: 'گاؤں کی تعداد', story: 'پال کیسے بنی، روایت کے مطابق', storyNote: 'جیسے 1911 اور 1878 میں لکھا گیا', list: { rose: 'روز 1911', hussain: 'حسین 2022', awaz: 'آواز 2023', powlett: 'صرف الور، 1878' }, noList: 'درج نہیں', thirteenth: 'تیرہویں پال، جسے پلاکڑا کہتے ہیں',
    gotsIn: 'گوتیں', one: 'صرف ایک فہرست میں', unsure: 'پال یقینی نہیں', noPal: 'وہ گوتیں جن کی پال درج نہیں', leads: 'یہ نام صرف ویکیپیڈیا کی ایک بے حوالہ فہرست میں ملے، اس لیے شمار نہیں کیے گئے:',
    old: 'باون گوتیں، جیسے 1911 میں چھپیں', oldNote: 'ایچ اے روز کی کتاب میں اکثر گوتوں کا آبائی گاؤں درج ہے۔ باون میں پالیں بھی شامل ہیں۔ وہ تومر گوتوں کی اصل دہلی، جادو اور اکثر بڑگوجر گوتوں کی متھرا اور چوہان گوتوں کی اجمیر بتاتے ہیں۔ ہجے انہی کے ہیں، اور کچھ گاؤں کے نام صاف نہیں پڑھے جاتے۔ اوپر تلاش کریں تو یہاں بھی آپ کی گوت مل جائے گی۔', oldHead: ['گوت', 'دعویٰ کردہ نسب', 'آبائی گاؤں', 'بڑے گاؤں'], maybe: (x) => `شاید ${x} ہی ہو`,
    tableNote: 'کون سی گوت کس پال میں ہے، یہ 2022 کی ایک ہی فہرست سے لیا گیا ہے جس میں حوالہ نہیں دیا گیا۔ آپ کے خاندان کا اپنا علم اس سے بہتر ہو سکتا ہے۔ نقطے دار کنارے کا مطلب ہے کہ گوت صرف ایک فہرست میں ملی۔ اردو ہجے ہمارے ہیں۔', ask: 'آپ کی گوت یہاں نہیں یا غلط پال میں ہے؟', askBody: 'جس نے آپ کو یہ صفحہ بھیجا اسے بتائیں۔ کسی بزرگ سے ملا نام، اور اس کے گاؤں کا نام، محفوظ کرنے کے قابل ہے۔',
    reading: 'پڑھنے کے لیے کتابیں اور مقالے', readingNote: 'اوپر سے شروع کریں۔ ہر کتاب کے ساتھ لکھا ہے کہ وہ انٹرنیٹ پر مفت ہے یا نہیں۔', free: 'مفت آن لائن', library: 'خریدیں یا لائبریری', made: 'یہ جانچ کیسے ہوئی',
    madeBody: ['یہ باتیں اے آئی کی مدد سے کتابوں، مقالوں، گزیٹیئر، مردم شماری، اخبارات اور برادری کے صفحات سے جمع کی گئیں۔ پھر دوسری ٹیم نے اصل حوالے دوبارہ کھول کر ہر بات کو غلط ثابت کرنے کی کوشش کی۔ تقریباً آدھی باتیں درست کی گئیں اور کچھ نکال دی گئیں۔', 'کئی حوالے صرف جزوی طور پر پڑھے جا سکے۔ اگر آپ اس صفحے سے پڑھ رہے ہیں تو آگے نقل کرنے سے پہلے اصل حوالہ ضرور کھولیں۔'],
    enOnly: 'تفصیل ابھی انگریزی میں ہے۔',
  },
};

let lang = 'en';
try { if (localStorage.getItem('mewat-family.lang') === 'ur') lang = 'ur'; } catch { /* storage may be blocked */ }
let filter = 'all';
const main = document.getElementById('main');
const t = () => T[lang];
const L = (o) => o[lang];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’‘'“”]/g, '');
const en = (s) => (lang === 'ur' ? `<span class="lat" lang="en" dir="ltr">${s}</span>` : s);
const both = (o, tag = 'b') => (lang === 'ur' ? `<${tag}>${o.ur}</${tag}> <small class="lat" lang="en">${o.en}</small>` : `<${tag}>${o.en}</${tag}> <small class="ur" lang="ur">${o.ur}</small>`);

const mark = { documented: '<circle cx="8" cy="8" r="6" fill="currentColor"/>', tradition: '<path d="M8 1l7 7-7 7-7-7z" fill="currentColor"/>', disputed: '<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/>' };
const status = (s) => `<span class="st st-${s}"><svg viewBox="0 0 16 16" aria-hidden="true">${mark[s]}</svg>${t().st[s]}</span>`;

const entries = CHAPTERS.flatMap((c) => c.entries.map((e) => ({ ...e, ch: c.id })));
const homeOf = new Map(entries.map((e) => [e.id, e.ch]));
for (const x of [...PALS, ...GOTS]) homeOf.set(x.id, 'clans');
const where = (id) => (CHAPTERS.some((c) => c.id === id) ? id : homeOf.get(id));

const source = (id) => {
  const s = SOURCES[id];
  return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> <span>${esc([s.by, s.year, s.in].filter(Boolean).join(', '))}. <i>${t().kind[s.kind]}</i></span></li>`;
};
const entry = (e) => `<article class="entry" id="${e.id}" data-st="${e.status}">
  <div class="e-side">${e.date ? `<p class="e-date">${en(esc(e.date))}</p>` : ''}${status(e.status)}</div>
  <div class="e-body" lang="en" dir="ltr"><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p>
  <details class="src"><summary${lang === 'ur' ? ' lang="ur" dir="rtl"' : ''}>${t().src(e.src.length)}</summary><ul>${e.src.map(source).join('')}</ul></details></div></article>`;

const gotChip = (g) => `<li class="got${g.n === 1 ? ' got-1' : ''}" id="${g.id}">${both(g)}${g.unsure ? `<em>${t().unsure}</em>` : ''}</li>`;
function pal(p) {
  const gs = GOTS.filter((g) => g.pal === p.id);
  const cell = (k) => `<div><dt>${t().list[k]}</dt><dd>${p.counts[k] ?? t().noList}</dd></div>`;
  return `<details class="pal" id="${p.id}"><summary>${both(p)}<span class="n">${t().gots(gs.length)}</span></summary><div class="pal-in">
    ${p.id === 'pahat' ? `<p>${t().thirteenth}</p>` : ''}
    <h4>${t().story} <small>${t().storyNote}</small></h4><p>${L(p.story)}</p>
    <h4>${t().gotsIn}</h4><ul class="gots">${gs.map(gotChip).join('')}</ul>
    ${p.also.length ? `<h4>${t().also}</h4><p>${en(p.also.join(', '))}</p>` : ''}
    <h4>${t().leading} <small>${t().leadingNote}</small></h4><p>${en(p.villages.join(', '))}</p>
    <h4>${t().villages}</h4><dl class="counts">${['rose', 'hussain', 'awaz', 'powlett'].map(cell).join('')}</dl></div></details>`;
}
const oldTable = () => {
  const h = t().oldHead, cell = (k, x) => `<td data-l="${h[k]}">${x ? en(esc(x)) : ''}</td>`;
  return `<section class="old" id="old-table"><h2>${t().old}</h2><p>${t().oldNote}</p>
  <table><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${OLD_GOTS.map((g) => `<tr><th scope="row"><i>${g.no}</i> ${en(g.id ? `<a href="#${g.id}">${esc(g.en)}</a>` : esc(g.en))}${g.maybe ? `<small>${t().maybe(en(g.maybe))}</small>` : ''}</th>${cell(1, g.line)}${cell(2, g.home)}${cell(3, g.villages)}</tr>`).join('')}</tbody></table>
  <ul>${source('rose1911')}</ul></section>`;
};
const clanTree = () => `<section class="clans"><h2>${t().tree}</h2><p>${t().treeNote}</p>
  <div class="clan-tools"><input id="clan-q" type="search" autocomplete="off" aria-label="${t().findClan}" placeholder="${t().findClan}"><button id="clan-all" type="button">${t().openAll}</button></div>
  <p id="clan-none" class="none" role="status" hidden>${t().none}</p>
  ${BANS.map((b) => `<div class="ban ban-${b.id}"><h3><small>${t().ban}</small>${both(b, 'span')}${b.also && lang === 'en' ? `<em>${b.also}</em>` : ''}</h3><div class="pals">${PALS.filter((p) => p.ban === b.id).map(pal).join('')}</div></div>`).join('')}
  ${GOTS.some((g) => !g.pal) ? `<div class="ban ban-none"><h3><span>${t().noPal}</span></h3><ul class="gots">${GOTS.filter((g) => !g.pal).map(gotChip).join('')}</ul></div>` : ''}
  <p class="fine">${t().tableNote}</p><p class="fine">${t().leads} ${en(GOT_LEADS.join(', '))}.</p>
  ${oldTable()}
  <aside class="ask"><b>${t().ask}</b><p>${t().askBody}</p></aside></section>`;

function home() {
  return `<div class="h-hero"><div class="h-wrap"><h1>${t().title}</h1><p>${t().lead}</p>
    <div class="h-find"><input id="h-q" type="search" autocomplete="off" aria-label="${t().find}" placeholder="${t().find}"></div></div></div>
  <div class="h-wrap"><section id="h-hits" aria-live="polite" hidden></section><div id="h-rest">
    <section><h2>${t().chapters}</h2>${t().enOnly ? `<p class="fine">${t().enOnly}</p>` : ''}<ol class="toc">${CHAPTERS.map((c) => `<li><a href="#${c.id}"><b>${L(c.title)}</b><span>${t().count(c.entries.length)}</span></a></li>`).join('')}</ol></section>
    <section><h2>${t().years}</h2><ol class="dates">${TIMELINE.map((x) => `<li><a href="#${x.to}"><b dir="ltr">${x.year}</b><span>${x[lang]}</span></a></li>`).join('')}</ol></section>
    <section><h2>${t().how}</h2><dl class="key">${Object.keys(mark).map((s) => `<div><dt>${status(s)}</dt><dd>${t().stNote[s]}</dd></div>`).join('')}</dl></section>
    <section><h2>${t().reading}</h2><p>${t().readingNote}</p><ol class="read" lang="en" dir="ltr">${READING.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a><span>${esc([r.by, r.year, r.in].filter(Boolean).join(', '))}</span><p>${esc(r.note)} <i>${t()[r.access]}</i></p></li>`).join('')}</ol></section>
    <section class="made"><h2>${t().made}</h2>${t().madeBody.map((p) => `<p>${p}</p>`).join('')}</section></div></div>`;
}

function chapter(c) {
  const i = CHAPTERS.indexOf(c), a = CHAPTERS[i - 1], b = CHAPTERS[i + 1];
  const kinds = ['all', ...Object.keys(mark)];
  return `<div class="h-hero small"><div class="h-wrap"><a class="up" href="#top">${t().home}</a><h1>${L(c.title)}</h1><p>${L(c.intro)}</p></div></div>
  <div class="h-wrap">${c.id === 'clans' ? clanTree() : ''}
    <div class="filter" role="group" aria-label="${t().show}">${kinds.map((k) => `<button type="button" data-k="${k}" aria-pressed="${filter === k}">${k === 'all' ? t().all : status(k)}</button>`).join('')}</div>
    ${t().enOnly ? `<p class="fine">${t().enOnly}</p>` : ''}
    <div class="entries">${c.entries.map(entry).join('')}<p class="none" hidden>${t().empty}</p></div>
    <nav class="turn">${a ? `<a href="#${a.id}"><small>${t().prev}</small><b>${L(a.title)}</b></a>` : '<span></span>'}${b ? `<a class="nx" href="#${b.id}"><small>${t().next}</small><b>${L(b.title)}</b></a>` : ''}</nav></div>`;
}

function applyFilter() {
  let n = 0;
  for (const e of main.querySelectorAll('.entry')) { e.hidden = filter !== 'all' && e.dataset.st !== filter; if (!e.hidden) n++; }
  const none = main.querySelector('.entries .none'); if (none) none.hidden = n > 0;
  for (const b of main.querySelectorAll('.filter button')) b.setAttribute('aria-pressed', b.dataset.k === filter);
}

const clanWords = (x) => fold([x.en, x.ur, ...(x.also || [])].join(' '));
function clanSearch(q) {
  q = fold(q.trim()); let any = 0;
  for (const p of PALS) {
    const own = !q || clanWords(p).includes(q);
    const hits = q ? GOTS.filter((g) => g.pal === p.id && clanWords(g).includes(q)) : [];
    const el = document.getElementById(p.id);
    el.hidden = !(own || hits.length); el.open = !!q && !el.hidden; if (!el.hidden) any++;
  }
  for (const g of GOTS) {
    const hit = !!q && clanWords(g).includes(q), el = document.getElementById(g.id);
    el.classList.toggle('hit', hit); if (!g.pal) { el.hidden = !!q && !hit; if (!el.hidden) any++; }
  }
  for (const b of main.querySelectorAll('.ban')) b.hidden = ![...b.querySelectorAll('.pal, .ban-none .got')].some((x) => !x.hidden);
  let rows = 0;
  main.querySelectorAll('.old tbody tr').forEach((tr, i) => {
    const g = OLD_GOTS[i], c = PALS.concat(GOTS).find((x) => x.id === g.id);
    tr.hidden = !!q && !fold(`${g.en} ${g.maybe || ''} ${g.home} ${g.villages} ${c ? c.ur : ''}`).includes(q);
    if (!tr.hidden) rows++;
  });
  main.querySelector('.old').hidden = !rows;
  document.getElementById('clan-none').hidden = any + rows > 0;
}

const index = [
  ...PALS.map((p) => ({ id: p.id, title: p, find: clanWords(p) })),
  ...GOTS.map((g) => ({ id: g.id, title: g, find: clanWords(g) })),
  ...entries.map((e) => ({ id: e.id, text: e.title, st: e.status, find: fold(`${e.title} ${e.text}`), ch: e.ch })),
];
function search(q) {
  const box = document.getElementById('h-hits'), words = fold(q.trim()).split(/\s+/).filter(Boolean);
  document.getElementById('h-rest').hidden = !!words.length; box.hidden = !words.length;
  if (!words.length) return;
  const hits = index.filter((x) => words.every((w) => x.find.includes(w)));
  box.innerHTML = `<h2>${hits.length ? t().found(hits.length) : t().none}</h2><ul class="hits">${hits.slice(0, 60).map((x) => `<li><a href="#${x.id}">${x.text ? `<b class="lat" lang="en">${esc(x.text)}</b><span>${L(CHAPTERS.find((c) => c.id === x.ch).title)}</span>` : `${both(x.title)}<span>${L(CHAPTERS.find((c) => c.id === 'clans').title)}</span>`}</a></li>`).join('')}</ul>`;
}

let shown;
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), ch = where(id);
  if (id === 'main') { main.focus(); return; }
  if (shown !== (ch || '') + lang) {
    if (ch !== shown?.slice(0, -2)) filter = 'all';
    const c = CHAPTERS.find((x) => x.id === ch);
    main.innerHTML = c ? chapter(c) : home();
    shown = (ch || '') + lang;
    document.title = c ? `${L(c.title)} · ${t().doc}` : t().doc;
  }
  if (!ch || ch === id) { window.scrollTo(0, 0); if (ch) applyFilter(); return; }
  filter = 'all'; applyFilter();
  const q = document.getElementById('clan-q'); if (q?.value) { q.value = ''; clanSearch(''); }
  const el = document.getElementById(id), box = el.closest('details.pal');
  if (box) box.open = true;
  main.querySelector('.here')?.classList.remove('here');
  el.classList.add('here');
  el.scrollIntoView({ block: el.matches('.got') ? 'center' : 'start' });
}

function chrome() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  document.getElementById('h-skip').textContent = t().skip;
  document.getElementById('h-back').textContent = t().back;
  const b = document.getElementById('h-lang'); b.textContent = t().lang; b.lang = lang === 'ur' ? 'en' : 'ur';
}
document.getElementById('h-lang').addEventListener('click', () => {
  lang = lang === 'ur' ? 'en' : 'ur';
  try { localStorage.setItem('mewat-family.lang', lang); } catch { /* storage may be blocked */ }
  chrome(); route();
});
main.addEventListener('click', (ev) => {
  const k = ev.target.closest('[data-k]'); if (k) { filter = k.dataset.k; applyFilter(); }
  if (ev.target.id === 'clan-all') {
    const all = [...main.querySelectorAll('.pal')], open = !all.every((p) => p.open);
    for (const p of all) p.open = open;
    ev.target.textContent = open ? t().closeAll : t().openAll;
  }
});
main.addEventListener('input', (ev) => { if (ev.target.id === 'h-q') search(ev.target.value); if (ev.target.id === 'clan-q') clanSearch(ev.target.value); });
window.addEventListener('hashchange', route);
chrome(); route();
