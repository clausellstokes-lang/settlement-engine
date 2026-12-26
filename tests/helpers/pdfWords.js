/**
 * pdfWords.js: WHAT A PDF SAYS, READ BACK FROM THE FILE ITSELF: every sheet's lines in the order they are drawn, each with its place and its letters'
 * size; the paragraphs they make; and every string the file carries beside its sheets (its description, its bookmarks, its links and their targets, its
 * alternative texts). Read by tests alone. It reads what @react-pdf/render writes (one Flate stream to a sheet, fonts with a ToUnicode table) and
 * throws where a letter has no meaning in the file, so a text that cannot be read is never taken for one that is not there.
 */
import zlib from 'node:zlib';

/** The letters of a hex string of UTF-16BE. @param {string} hex */
const utf16 = (hex) => (hex.match(/.{4}/g) || []).map((h) => String.fromCharCode(parseInt(h, 16))).join('');

/** Every object of the file: its number, its dictionary, its stream unpacked where it has one. @param {Buffer} file */
export function objectsOf(file) {
  const all = file.toString('latin1');
  /** @type {Map<string, { dict: string, stream: string | null }>} */
  const out = new Map();
  for (const m of all.matchAll(/(?:^|[\r\n])(\d+) 0 obj\s/g)) {
    const from = m.index + m[0].length;
    const end = all.indexOf('endobj', from);
    const at = all.slice(from, end).search(/stream\r?\n/);
    if (at < 0) { out.set(m[1], { dict: all.slice(from, end), stream: null }); continue; }
    const dict = all.slice(from, from + at);
    const start = from + at + (all[from + at + 6] === '\r' ? 8 : 7);
    const length = Number(/\/Length (\d+)/.exec(dict)?.[1]);
    const raw = Buffer.from(all.slice(start, start + length), 'latin1');
    let stream = null;
    if (/FlateDecode/.test(dict)) { try { stream = zlib.inflateSync(raw).toString('latin1'); } catch { stream = null; } } else if (!/DCTDecode/.test(dict)) stream = raw.toString('latin1');
    out.set(m[1], { dict, stream });
  }
  return out;
}

/** A ToUnicode table: the code to its letters. @param {string} cmap */
function lettersByCode(cmap) {
  /** @type {Map<number, string>} */ const map = new Map();
  for (const block of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const p of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F ]+)>/g)) map.set(parseInt(p[1], 16), utf16(p[2].replace(/ /g, '')));
  }
  for (const block of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const r of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(?:\[([^\]]*)\]|<([0-9a-fA-F]+)>)/g)) {
      const from = parseInt(r[1], 16);
      if (r[3] != null) [...r[3].matchAll(/<([0-9a-fA-F ]*)>/g)].forEach((x, i) => map.set(from + i, utf16(x[1].replace(/ /g, ''))));
      else for (let c = from; c <= parseInt(r[2], 16); c += 1) map.set(c, String.fromCharCode(parseInt(r[4], 16) + c - from));
    }
  }
  return map;
}

const times = (/** @type {number[]} */ m, /** @type {number[]} */ n) => [
  m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5],
];

/** @typedef {{ text: string, x: number, y: number, size: number, font: string, of: number }} Run one drawn piece; `y` from the sheet's foot; `of`, the text it belongs to */

/** The pieces of one sheet in the order they are drawn. @param {string} stream @param {Record<string, { name: string, map: Map<number, string> }>} fonts @returns {Run[]} */
function runsOf(stream, fonts) {
  /** @type {Run[]} */ const out = [];
  const token = /\[((?:<[0-9a-fA-F]*>|[-\d.\s]+)*)\]\s*TJ|<([0-9a-fA-F]*)>\s*Tj|\/(\S+)\s+([-\d.]+)\s+Tf|((?:[-\d.]+\s+){6})(cm|Tm)\b|((?:[-\d.]+\s+){2})T[dD]\b|\b(BT|q|Q)\b/g;
  let ctm = [1, 0, 0, 1, 0, 0]; let tm = [1, 0, 0, 1, 0, 0];
  /** @type {Array<{ was: number[], no: number }>} */ const stack = []; let saved = 0;
  /** @type {any} */ let font = null; let size = 0;
  for (const t of stream.matchAll(token)) {
    if (t[8] === 'q') { saved += 1; stack.push({ was: ctm, no: saved }); } else if (t[8] === 'Q') ctm = stack.pop()?.was || ctm;
    else if (t[8] === 'BT') tm = [1, 0, 0, 1, 0, 0];
    else if (t[6]) { const m = t[5].trim().split(/\s+/).map(Number); if (t[6] === 'cm') ctm = times(m, ctm); else tm = m; }
    else if (t[7]) { const [x, y] = t[7].trim().split(/\s+/).map(Number); tm = times([1, 0, 0, 1, x, y], tm); }
    else if (t[3]) { font = fonts[t[3]]; size = Number(t[4]); }
    else {
      const hex = t[1] != null ? [...t[1].matchAll(/<([0-9a-fA-F]*)>/g)].map((h) => h[1]).join('') : t[2];
      if (!hex) continue;
      if (!font?.map) throw new Error('a text of the file is drawn in a font without a table of its letters');
      const text = (hex.match(/.{4}/g) || []).map((h) => {
        const said = font.map.get(parseInt(h, 16));
        if (said == null) throw new Error(`a letter of the file has no meaning in ${font.name}: ${h}`);
        return said;
      }).join('');
      const at = times(tm, ctm);
      out.push({ text, x: at[4], y: at[3] < 0 ? -at[5] : at[5], size: Math.abs(size * at[0]), font: font.name, of: stack[stack.length - 3]?.no ?? 0 }); // the renderer keeps its place for a text, for its line and for its letters
    }
  }
  return out;
}

/** The file's sheets, each its pieces in the order they are drawn. @param {Buffer} file @returns {Run[][]} */
export function sheetsOf(file) {
  const objects = objectsOf(file);
  const of = (/** @type {string | undefined} */ ref) => (ref ? objects.get(ref) : undefined);
  /** @type {Map<string, { name: string, map: Map<number, string> }>} */ const read = new Map();
  const fontOf = (/** @type {string} */ ref) => {
    if (!read.has(ref)) {
      const dict = of(ref)?.dict || '';
      const table = of(/\/ToUnicode (\d+) 0 R/.exec(dict)?.[1])?.stream;
      read.set(ref, { name: /\/BaseFont \/(\S+)/.exec(dict)?.[1] || ref, map: /** @type {any} */ (table ? lettersByCode(table) : null) });
    }
    return read.get(ref);
  };
  // the sheets stand in the order of the page tree
  const kids = [...objects.values()].filter((o) => /\/Type \/Pages\b/.test(o.dict)).flatMap((o) => [...(/\/Kids \[([^\]]*)\]/.exec(o.dict)?.[1] || '').matchAll(/(\d+) 0 R/g)].map((k) => k[1]));
  return kids.map((k) => {
    const dict = of(k)?.dict || '';
    const resources = of(/\/Resources (\d+) 0 R/.exec(dict)?.[1])?.dict || dict;
    const named = /\/Font <<([^>]*)>>/.exec(resources)?.[1] || of(/\/Font (\d+) 0 R/.exec(resources)?.[1])?.dict || '';
    /** @type {any} */ const fonts = {};
    for (const f of named.matchAll(/\/(\S+) (\d+) 0 R/g)) fonts[f[1]] = fontOf(f[2]);
    return runsOf(of(/\/Contents (\d+) 0 R/.exec(dict)?.[1])?.stream || '', fonts);
  });
}

/** @typedef {{ text: string, x: number, y: number, size: number, sheet: number, pieces: string[] }} Said one text of the document; `x` and `y`, where it begins; `pieces`, its parts by their letters */

/** The texts of every sheet, each whole, its lines joined by a space. @param {Buffer} file @returns {Said[]} */
export function textsOfPdf(file) {
  return sheetsOf(file).flatMap((runs, sheet) => {
    /** @type {Said[]} */ const out = [];
    /** @type {Run | null} */ let last = null;
    for (const r of runs) {
      const text = out[out.length - 1];
      if (last && text && last.of === r.of) {
        const turned = Math.abs(last.y - r.y) > 0.6 ? ' ' : '';
        text.text += turned + r.text;
        if (last.font === r.font && Math.abs(last.size - r.size) < 0.1) text.pieces[text.pieces.length - 1] += turned + r.text;
        else text.pieces.push(r.text);
      } else out.push({ text: r.text, x: r.x, y: r.y, size: r.size, sheet: sheet + 1, pieces: [r.text] });
      last = r;
    }
    return out;
  });
}

/** A hex string of UTF-16BE or a string in brackets, as the file writes one. @param {string} raw */
const written = (raw) => {
  if (raw.startsWith('<')) { const hex = raw.slice(1, -1); return /^feff/i.test(hex) ? utf16(hex.slice(4)) : Buffer.from(hex, 'hex').toString('latin1'); }
  const bytes = raw.slice(1, -1).replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, c) => ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' })[c] ?? (/^[0-7]/.test(c) ? String.fromCharCode(parseInt(c, 8)) : c));
  return bytes.startsWith('\xfe\xff') ? utf16(Buffer.from(bytes.slice(2), 'latin1').toString('hex')) : bytes;
};

/** Every string of the file that stands on no sheet: description, bookmarks, links, names of targets, alternative texts, metadata. @param {Buffer} file @returns {string[]} */
export function stringsBesideTheSheets(file) {
  const out = [];
  const all = file.toString('latin1');
  for (const { dict, stream } of objectsOf(file).values()) {
    for (const m of dict.matchAll(/\((?:\\[\s\S]|[^()\\])*\)|(?<!<)<[0-9a-fA-F]+>(?!>)/g)) out.push(written(m[0]));
    if (stream && /\/(Metadata|XML|EmbeddedFile|ObjStm)\b/.test(dict)) out.push(stream);
  }
  const trailer = all.slice(all.lastIndexOf('trailer'));
  for (const m of trailer.matchAll(/\((?:\\[\s\S]|[^()\\])*\)/g)) out.push(written(m[0]));
  return out;
}
