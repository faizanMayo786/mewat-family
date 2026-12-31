// Sends what visitors enter to the family's private inbox. The key below is a public one:
// it can only hand things in and ask after a receipt, never read what anyone sent.
const URL_ = 'https://jpqsjpkdxrwewpahuqff.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_yf2tQ7E6X92NUW529XQ00Q_ED3vYp0A';
const BOX = 'mewat-family.sent.v1', ME = 'mewat-family.sender.v1';

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export async function rpc(name, args) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(URL_ + name, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: stop.signal });
    const body = await r.text();
    if (!r.ok) throw Object.assign(new Error(body.slice(0, 200)), { status: r.status });
    return body ? JSON.parse(body) : null;
  } finally { clearTimeout(timer); }
}

export class Inbox {
  constructor(call = rpc) {
    this.call = call;
    this.sent = read(BOX, {}); // person id -> { receipt, sig, status }
    this.sender = read(ME, null);
    this.busy = null;
  }
  setSender(name, phone) { this.sender = { name: name.trim().slice(0, 60), phone: phone.replace(/[^\d+ -]/g, '').trim().slice(0, 20) }; write(ME, this.sender); }
  save() { write(BOX, this.sent); }

  // 'waiting' (not sent yet) | 'new' | 'approved' | 'declined'
  status(c) { const s = this.sent[c.id]; return s && s.sig === JSON.stringify(c) ? s.status : 'waiting'; }
  waiting(changes) { return changes.filter((c) => this.status(c) === 'waiting'); }

  // Send everything not yet sent. Resolves true when nothing is left behind.
  flush(changes) {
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
          const receipt = await this.call('family_submit', { kind: 'people', payload: part, sender_name: this.sender?.name || '', sender_phone: this.sender?.phone || '' });
          for (const c of part) this.sent[c.id] = { receipt, sig: JSON.stringify(c), status: 'new' };
          this.save();
        }
        return true;
      } catch { return false; } finally { this.busy = null; }
    })());
  }

  // Learn what happened to earlier entries. Returns ids that are now published.
  async refresh() {
    const open = [...new Set(Object.values(this.sent).filter((s) => s.status === 'new').map((s) => s.receipt))];
    try {
      for (let i = 0; i < open.length; i += 50) {
        for (const { id, status } of (await this.call('family_status', { receipts: open.slice(i, i + 50) })) || []) {
          for (const s of Object.values(this.sent)) if (s.receipt === id) s.status = status;
        }
      }
      this.save();
    } catch { /* offline: ask again next time */ }
    return Object.keys(this.sent).filter((id) => this.sent[id].status === 'approved');
  }

  // Take back people the visitor removed. Others in the same envelope are sent again.
  async withdraw(ids) {
    const gone = new Set(ids.map((id) => this.sent[id]).filter((s) => s?.status === 'new').map((s) => s.receipt));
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
      try { await this.call('family_withdraw', { receipt: left[0] }); } catch (e) { if (!(e.status >= 400 && e.status < 500)) return; }
      left.shift(); write(`${BOX}.back`, left);
    }
  }

  contact(person, message) {
    return this.call('family_submit', { kind: 'contact', payload: { person: person.id, name: person.name, message: message.slice(0, 400) }, sender_name: this.sender.name, sender_phone: this.sender.phone });
  }
}
