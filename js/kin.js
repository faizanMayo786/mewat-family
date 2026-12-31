// How two people are related, in words: "mother’s brother", "ماموں", "second cousin".
// Walks up from both until the lines meet, then names the path.
const paths = (store, id) => {
  const up = new Map([[id, [id]]]);
  for (const queue = [id]; queue.length;) {
    const at = queue.shift();
    for (const p of store.parents(at)) if (!up.has(p.id)) { up.set(p.id, [...up.get(at), p.id]); queue.push(p.id); }
  }
  return up;
};

// { meet, a: path from a up to the meeting person, b: same for b }
export function blood(store, a, b) {
  const A = paths(store, a), B = paths(store, b);
  let best = null;
  for (const [id, pa] of A) {
    const pb = B.get(id);
    if (pb && (!best || pa.length + pb.length < best.a.length + best.b.length)) best = { meet: id, a: pa, b: pb };
  }
  return best;
}

const ord = (n) => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] || `${n}th`;
const great = (n) => 'great-'.repeat(Math.max(0, n));

const EN = {
  up: (n, f) => (n === 1 ? (f ? 'mother' : 'father') : `${great(n - 2)}grand${f ? 'mother' : 'father'}`),
  down: (n, f) => (n === 1 ? (f ? 'daughter' : 'son') : `${great(n - 2)}grand${f ? 'daughter' : 'son'}`),
  sib: (f) => (f ? 'sister' : 'brother'),
  aunt: (n, f, viaF) => (n === 2 ? `${viaF ? 'mother' : 'father'}’s ${f ? 'sister' : 'brother'}` : `${great(n - 3)}grand${f ? 'aunt' : 'uncle'}`),
  niece: (n, f, viaF) => (n === 2 ? `${viaF ? 'sister' : 'brother'}’s ${f ? 'daughter' : 'son'}` : `${great(n - 3)}grand${f ? 'niece' : 'nephew'}`),
  cousin: (d, gap) => `${ord(d)} cousin${gap ? `, ${gap} generation${gap > 1 ? 's' : ''} apart` : ''}`,
  wed: (f) => (f ? 'wife' : 'husband'),
  of: (rel, of) => `${of}’s ${rel}`,
};
const PAR = (n) => 'پڑ'.repeat(Math.max(0, n));
const UR = {
  up: (n, f, viaF) => (n === 1 ? (f ? 'والدہ' : 'والد') : PAR(n - 2) + (viaF ? (f ? 'نانی' : 'نانا') : f ? 'دادی' : 'دادا')),
  down: (n, f, viaF) => (n === 1 ? (f ? 'بیٹی' : 'بیٹا') : PAR(n - 2) + (viaF ? (f ? 'نواسی' : 'نواسا') : f ? 'پوتی' : 'پوتا')),
  sib: (f) => (f ? 'بہن' : 'بھائی'),
  aunt: (n, f, viaF, upF) => (n === 2 ? (viaF ? (f ? 'خالہ' : 'ماموں') : f ? 'پھوپھی' : 'چچا / تایا') : `${UR.up(n - 1, upF, viaF)} ${upF ? 'کی' : 'کے'} ${f ? 'بہن' : 'بھائی'}`),
  niece: (n, f, viaF) => (n === 2 ? (viaF ? (f ? 'بھانجی' : 'بھانجا') : f ? 'بھتیجی' : 'بھتیجا') : `${viaF ? 'بہن' : 'بھائی'} کی اولاد میں، ${n - 1} نسل نیچے`),
  cousin: (d, gap, f, viaF, upF) => (d === 1 && !gap ? `${viaF ? (upF ? 'خالہ' : 'ماموں') : upF ? 'پھوپھی' : 'چچا'} زاد ${f ? 'بہن' : 'بھائی'}` : `${d === 1 ? 'قریبی' : 'دور کے'} رشتہ دار${gap ? `، ${gap} نسل کا فرق` : ''}`),
  wed: (f) => (f ? 'اہلیہ' : 'شوہر'),
  of: (rel, of, ownerF, relF) => `${of} ${relF ? 'کی' : 'کے'} ${rel}`,
};

// What b is to a. viaF: does the line leave a through a woman?
function words(store, W, path) {
  const sex = (id) => store.get(id).sex === 'f', up = path.a.length - 1, down = path.b.length - 1, f = sex(path.b[0]);
  if (!up && !down) return null;
  if (!down) return W.up(up, f, sex(path.a[1]));
  if (!up) return W.down(down, f, sex(path.b.at(-2)));
  if (up === 1 && down === 1) return W.sib(f);
  if (down === 1) return W.aunt(up, f, sex(path.a[1]), sex(path.a.at(-2)));
  if (up === 1) return W.niece(down, f, sex(path.b.at(-2)));
  return W.cousin(Math.min(up, down) - 1, Math.abs(up - down), f, sex(path.a[1]), sex(path.b.at(-2)));
}

// b as seen by a, through blood or one marriage on either side. null when no link is known.
export function relation(store, a, b, lang = 'en') {
  if (a === b || !store.get(a) || !store.get(b)) return null;
  const W = lang === 'ur' ? UR : EN, f = (id) => store.get(id).sex === 'f';
  if (store.spouses(a).some((s) => s.id === b)) return { text: W.wed(f(b)), ids: [a, b], meet: null };
  const direct = blood(store, a, b);
  if (direct) return { text: words(store, W, direct), ids: [...direct.a, ...direct.b], meet: direct.meet };
  let best = null;
  const offer = (path, text, ids) => { if (!best || path.a.length + path.b.length < best.n) best = { n: path.a.length + path.b.length, text, ids, meet: path.meet }; };
  for (const s of store.spouses(b)) {
    const p = blood(store, a, s.id);
    if (p) offer(p, W.of(W.wed(f(b)), words(store, W, p), f(s.id), f(b)), [...p.a, ...p.b, b]);
  }
  for (const s of store.spouses(a)) {
    const p = blood(store, s.id, b);
    if (p) offer(p, W.of(words(store, W, p), W.wed(f(s.id)), f(s.id), f(b)), [a, ...p.a, ...p.b]);
  }
  return best && { text: best.text, ids: best.ids, meet: best.meet };
}
