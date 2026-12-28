// How a passage that was found is shown: for the page of the library search (page.js) and for the search panel inside a work (os.js of the site).
import { found } from './library.js';
const mark = t => { const m = document.createElement('mark'); m.append(t); return m; };

// the words around the best place: the part with the most of the words, as near to each other as can be; all places in it marked
// share: where the best place of the other language is; a text without the words is shown from about the same part
export function excerpt(text, w, share = 0, max = 190) {
  const m = found(text, w);
  let a = 0, b = Math.min(text.length, max), h = m[0];
  if (m.length) {
    let top = -1;
    m.forEach((x, i) => {
      const seen = new Set();
      let end = x[1];
      for (let k = i; k < m.length && m[k][1] - x[0] < max - 60; k++) if (!seen.has(m[k][2])) { seen.add(m[k][2]); end = m[k][1]; }
      const s = seen.size * 1000 - (end - x[0]);
      if (s > top) { top = s; h = x; }
    });
    a = Math.max(0, h[0] - 60);
    if (a) { const s = text.indexOf(' ', a); if (s > 0 && s < h[0]) a = s + 1; }
    b = Math.min(text.length, Math.max(a + max, h[1]));
  } else if (share && text.length > max * 1.5) {
    a = Math.max(0, Math.min(text.length - max, Math.round(text.length * share) - 60));
    if (a) { const s = text.indexOf(' ', a); if (s > 0) a = s + 1; }
    b = Math.min(text.length, a + max);
  }
  if (b < text.length) { const s = text.lastIndexOf(' ', b); if (s > (h ? h[1] : a)) b = s; }
  const f = document.createDocumentFragment();
  let at = a;
  if (a) f.append('… ');
  for (const [x, y] of m) if (x >= at && y <= b) { f.append(text.slice(at, x), mark(text.slice(x, y))); at = y; }
  f.append(text.slice(at, b), b < text.length ? ' …' : '');
  return { f, n: m.length, share: h ? h[0] / text.length : 0, hit: h ? text.slice(h[0], h[1]) : '' };
}

// for the reader's page, which marks the words found in the passage (sessionStorage 'os-find'; os.js, sShow): q = the best place, w = every word as it stands there
const plain = s => s.normalize('NFD').replace(/\u05be/g, ' ').replace(/[\u0300-\u036f\u0591-\u05bd\u05bf-\u05c7]/g, '').toLowerCase();
export const toFind = (r, hit, w) => {
  const all = [r.src, r.en].flatMap(t => t ? found(t, w).map(([a, b]) => plain(t.slice(a, b)).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')) : []);
  return JSON.stringify({ id: r.id, page: '/' + r.work.slug + '/' + r.page, q: plain(hit), w: [...new Set(all)].filter(Boolean) });
};
