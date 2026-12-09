import { params } from '../../../../../../../scripts/generate-wash-outlines.mjs';
import { rowsOf, offsetAt } from './bal.mjs';
const NEW = { terms: 72041, privacy: 57608, 'first-hundred': 5820, about: 9332, roadmap: 73746, guide: 65244, signin: 3996 };
const PAGES = { terms: [3937], privacy: [4096], 'first-hundred': [1020], about: [5784], roadmap: [1925], guide: [11025], signin: [718, 584, 1090, 874, 772] };
for (const [n, hs] of Object.entries(PAGES)) {
  const p0 = params(n); const b = Math.round((p0.dl + p0.dr) / 2);
  for (const [tag, p] of [['before', p0], ['after', { ...p0, dl: b, dr: b, seed: NEW[n] }]]) {
    const rows = rowsOf(p, 666, Math.max(...hs) + 60);
    console.log(n, tag, hs.map((h) => { const v = [-48, -24, 0, 24, 48].map((d) => offsetAt(rows, p, 666, h + d)); return `${h}: ${v[2].toFixed(1)} [${Math.min(...v).toFixed(1)}..${Math.max(...v).toFixed(1)}]`; }).join(' ; '));
  }
}
