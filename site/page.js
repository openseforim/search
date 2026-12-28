// The page of the library search: the form, the works found, the passages. The search itself is in library.js.
import { openLibrary } from './library.js';
import { excerpt, toFind } from './show.js';
const $ = id => document.getElementById(id), form = $('f'), box = $('q'), say = $('say'), works = $('works'), out = $('out'), hint = $('hint');
const el = (t, a = {}, ...c) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); e.append(...c); return e; };
const ital = s => { const f = document.createDocumentFragment(); s.split('*').forEach((x, i) => f.append(i % 2 ? el('i', {}, x) : x)); return f; };
const plain = s => s.replace(/\*/g, '');
const num = n => n.toLocaleString('en-US'), places = n => num(n) + (n === 1 ? ' passage' : ' passages');
const FIRST = 3, MORE = 20, WORKS = 6;   // passages of a work at first and after a click; works at a time
let lib = null, run = 0;
const open = () => (lib = lib || openLibrary('index/').catch(e => { lib = null; throw e; }));

const RTL = /[\u0590-\u08ff]/;
function row(r, w, before = '') {
  let en = excerpt(r.en, w), src = excerpt(r.src, w);
  if (!en.n) en = excerpt(r.en, w, src.share);
  if (!src.n) src = excerpt(r.src, w, en.share);
  const t = el('span', { class: 't' });
  if (r.en) t.append(el('span', { class: 'en' }, en.f));
  if (r.src) t.append(el('span', { class: 'src', ...(RTL.test(r.src.slice(0, 200)) ? { dir: 'rtl', lang: 'he' } : {}) }, src.f));
  const a = el('a', { class: 'os-ls-hit', href: r.href }, el('span', { class: 'c' }, before + r.chapter), t);
  a.addEventListener('click', () => { if (r.id && (src.hit || en.hit)) try { sessionStorage.setItem('os-find', toFind(r, src.n ? src.hit : en.hit, w)); } catch (e) { /* no storage: the page opens at the passage without the mark */ } });
  return a;
}

async function show(push) {
  const q = box.value.trim(), url = new URL(location.href), work = url.searchParams.get('work') || '', me = ++run;
  if (push) { url.searchParams.delete('work'); if (q) url.searchParams.set('q', q); else url.searchParams.delete('q'); history.pushState(null, '', url); return show(false); }
  document.title = (q ? q + ' · ' : '') + 'Search the library · Open Seforim';
  hint.hidden = !!q;
  if (!q) { say.textContent = ''; out.replaceChildren(); works.hidden = true; return; }
  const slow = setTimeout(() => { if (me === run) say.textContent = 'Searching…'; }, 250);
  try {
    const L = await open(), r = await L.search(q, { work });
    if (me !== run) return;
    const bySlug = Object.fromEntries(L.meta.works.map(w => [w.slug, w])), all = Object.values(r.works).reduce((a, b) => a + b, 0);
    // the works: first those with the best hits, then by the number of passages
    const best = {};
    r.list.forEach(n => { const s = L.meta.works.findLast(w => w.first <= n).slug; if (!(s in best)) best[s] = { rank: r.rank.get(n), list: [] }; best[s].list.push(n); });
    const order = Object.keys(best).sort((a, b) => best[a].rank - best[b].rank || r.works[b] - r.works[a]);
    clearTimeout(slow);
    const pieces = some => Promise.all(some.map(async s => [s, best[s].list, await L.read(best[s].list.slice(0, work ? MORE : FIRST))]));
    say.textContent = !all ? (r.some.length ? 'No passage has all the words.' : 'Nothing found. Try one word, or another spelling.')
      : places(all) + ' in ' + Object.keys(r.works).length + (Object.keys(r.works).length === 1 ? ' work' : ' works')
        + (r.words.length > 1 && r.side ? '; ' + num(r.side) + ' with the words side by side' + (work ? ' in this work' : '') : '') + '.';
    if (r.also.flat().length && all) say.append(' Also searched: ' + [...new Set(r.also.flat())].slice(0, 6).join(', ') + '.');
    works.replaceChildren(...(all ? [['', 'All works', all], ...Object.keys(r.works).sort((a, b) => r.works[b] - r.works[a]).map(s => [s, plain(bySlug[s].short || bySlug[s].title), r.works[s]])] : [])
      .map(([s, name, n]) => {
        const b = el('button', { type: 'button', 'aria-pressed': String(s === work) }, name, el('span', { class: 'n' }, num(n)));
        b.addEventListener('click', () => { const u = new URL(location.href); if (s) u.searchParams.set('work', s); else u.searchParams.delete('work'); history.pushState(null, '', u); show(false); });
        return b;
      }));
    works.hidden = Object.keys(r.works).length < 2;
    out.replaceChildren();
    const section = ([s, list, rows]) => {
      const sec = el('section', {}, el('h2', {}, ital(bySlug[s].title), el('span', { class: 'n' }, places(list.length))), ...rows.map(x => row(x, r.marks)));
      let at = rows.length;
      if (at < list.length) {
        const b = el('button', { type: 'button', class: 'more' });
        const label = () => { b.textContent = 'Show ' + Math.min(MORE, list.length - at) + ' more in ' + plain(bySlug[s].short || bySlug[s].title); };
        label();
        b.addEventListener('click', async () => {
          b.disabled = true;
          const next = (await L.read(list.slice(at, at + MORE))).map(x => row(x, r.marks));
          at += next.length; b.before(...next); next[0].focus(); b.disabled = false;
          if (at >= list.length) b.remove(); else label();
        });
        sec.append(b);
      }
      return sec;
    };
    const first = await pieces(order.slice(0, WORKS));
    if (me !== run) return;
    out.append(...first.map(section));
    if (order.length > WORKS) {
      let at = WORKS;
      const b = el('button', { type: 'button', class: 'more' }), label = () => { const n = order.length - at; b.textContent = 'Show ' + Math.min(WORKS, n) + ' more of ' + n + (n === 1 ? ' other work' : ' other works'); };
      label();
      b.addEventListener('click', async () => {
        b.disabled = true;
        const next = (await pieces(order.slice(at, at + WORKS))).map(section);
        if (me !== run) return;
        at += WORKS; b.before(...next); next[0].querySelector('a').focus(); b.disabled = false;
        if (at >= order.length) b.remove(); else label();
      });
      out.append(b);
    }
    if (r.some.length) {   // passages with only some of the words: few, and clearly apart
      const sec = el('section', {}, el('h2', {}, all ? 'With some of the words' : 'Passages with some of the words'));
      out.append(sec);
      let at = 0;
      const b = el('button', { type: 'button', class: 'more' }, 'Show more'), more = async focus => {
        const next = (await L.read(r.some.slice(at, at + (at ? MORE : 8)))).map(x => row(x, r.marks, plain(x.work.short || x.work.title) + ': '));
        if (me !== run) return;
        at += next.length;
        if (b.isConnected) b.before(...next); else sec.append(...next, ...(at < r.some.length ? [b] : []));
        if (focus) next[0].focus();
        if (at >= r.some.length) b.remove();
      };
      b.addEventListener('click', () => more(true));
      await more(false);
    }
  } catch (e) {
    clearTimeout(slow);
    if (me === run) { say.textContent = 'The search files did not load. Check the connection and try again.'; out.replaceChildren(); works.hidden = true; }
    console.error(e);
  }
}
form.addEventListener('submit', e => { e.preventDefault(); show(true); });
const fromAddress = () => { box.value = new URL(location.href).searchParams.get('q') || ''; show(false); };
addEventListener('popstate', fromAddress);
hint.addEventListener('click', e => { const a = e.target.closest('a'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); box.value = new URL(a.href).searchParams.get('q'); show(true); } });
fromAddress();
if (!box.value) box.focus({ preventScroll: true });
box.addEventListener('focus', () => open().catch(() => {}), { once: true });
