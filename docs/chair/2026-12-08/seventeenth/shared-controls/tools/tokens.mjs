// SHARED CONTROLS: the house's colour tokens by value, so a measured colour can be named. Read from the product's
// own modules (src/components/theme.js, src/design/tokens.js); nothing is typed here but the import list.
import * as theme from '../../../../../../src/components/theme.js';
import * as tokens from '../../../../../../src/design/tokens.js';

const hex = (v) => String(v).trim().toLowerCase();
const toRgb = (h) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h); if (!m) return null;
  let x = m[1]; if (x.length === 3) x = [...x].map((c) => c + c).join('');
  return `rgb(${parseInt(x.slice(0, 2), 16)}, ${parseInt(x.slice(2, 4), 16)}, ${parseInt(x.slice(4, 6), 16)})`;
};
export const TOKENS = {};
for (const [src, mod] of [['theme', theme], ['tokens', tokens]]) {
  const put = (k, v) => { if (typeof v === 'string' && /^#[0-9a-f]{3,6}$/i.test(v.trim())) { const r = toRgb(hex(v)); (TOKENS[r] ||= []).push(k); } };
  for (const [k, v] of Object.entries(mod)) put(k, v);
  // one level into the exported objects (swatch, launchSkin, ...), after the flat names
  for (const [k, v] of Object.entries(mod)) if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) put(`${k}.${k2}`, v2);
}
export function tokenName(c) {
  if (!c || c === 'rgba(0, 0, 0, 0)') return 'none';
  const names = TOKENS[c];
  return names ? `${[...new Set(names)].slice(0, 2).join('/')}` : c.replace(/\s/g, '');
}
