// Hands what visitors enter to the family's private inbox: a Google Sheet only its owner can
// open, behind the small script in tools/inbox-script.gs. The address below can take entries
// in, never give them out. While it is empty, visitors are offered the WhatsApp link instead.
export const ADDRESS = '';
const BOX = 'mewat-family.sent.v1', ME = 'mewat-family.sender.v1';

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

async function post(args) {
  if (!ADDRESS) throw new Error('no inbox yet');
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 25000);
  try {
    // Sent as plain text on purpose: the script cannot answer a browser's permission question.
    const r = await (await fetch(ADDRESS, { method: 'POST', body: JSON.stringify(args), signal: stop.signal })).json();
    if (!r.ok) throw Object.assign(new Error(r.error), { refused: true });
    return r.id;
  } finally { clearTimeout(timer); }
}

export class Inbox {
  constructor(call = post) {
    this.call = call;
    this.sent = read(BOX, {}); // person id -> { receipt, sig, fresh }
    this.sender = read(ME, null);
    this.busy = null;
  }
  setSender(name, phone) { this.sender = { name: name.trim().slice(0, 60), phone: phone.replace(/[^\d+ -]/g, '').trim().slice(0, 20) }; write(ME, this.sender); }
  save() { write(BOX, this.sent); }

  // 'waiting' (not sent yet) | 'new' (sent, being checked)
  status(c) { const s = this.sent[c.id]; return s && s.sig === JSON.stringify(c) ? 'new' : 'waiting'; }
  waiting(changes) { return changes.filter((c) => this.status(c) === 'waiting'); }

  // Send everything not yet sent. Resolves true when nothing is left behind.
  flush(changes, published = () => false) {
    return (this.busy ||= (async () => {
      await null; // so that `busy` is set before it can be cleared
      try {
        const list = this.waiting(changes);
        for (let i = 0; i < list.length;) {
          const part = [];
          let size = 0;
          while (i < list.length && part.length < 40) {
            const n = new TextEncoder().encode(JSON.stringify(list[i])).length;
            if (part.length && size + n > 30000) break;
            size += n; part.push(list[i++]);
          }
          const receipt = await this.call({ act: 'submit', kind: 'people', entry: part, sender: this.sender?.name || '', phone: this.sender?.phone || '' });
          for (const c of part) this.sent[c.id] = { receipt, sig: JSON.stringify(c), fresh: !published(c.id) };
          this.save();
        }
        return true;
      } catch { return false; } finally { this.busy = null; }
    })());
  }

  // Entries that have reached the published record. `get` finds a published person.
  arrived(changes, get) {
    return changes.filter((c) => {
      const p = get(c.id);
      if (!p || this.status(c) === 'waiting') return false;
      const same = (k) => JSON.stringify(c[k]) === JSON.stringify(p[k]);
      return this.sent[c.id].fresh || Object.keys(c).filter((k) => !['phone', 'fatherOf', 'founder'].includes(k)).every(same);
    }).map((c) => c.id);
  }

  // Take back people the visitor removed. Others in the same envelope are sent again.
  async withdraw(ids) {
    const gone = new Set(ids.map((id) => this.sent[id]).filter(Boolean).map((s) => s.receipt));
    for (const id of ids) delete this.sent[id];
    for (const [id, s] of Object.entries(this.sent)) if (gone.has(s.receipt)) delete this.sent[id];
    this.save();
    const left = read(`${BOX}.back`, []).concat([...gone]);
    write(`${BOX}.back`, left);
    await this.retract();
  }
  async retract() {
    const left = read(`${BOX}.back`, []);
    while (left.length) {
      try { await this.call({ act: 'withdraw', id: left[0] }); } catch (e) { if (!e.refused) return; }
      left.shift(); write(`${BOX}.back`, left);
    }
  }

  contact(person, message) {
    return this.call({ act: 'submit', kind: 'contact', entry: { person: person.id, name: person.name, message: message.slice(0, 400) }, sender: this.sender.name, phone: this.sender.phone });
  }
}
