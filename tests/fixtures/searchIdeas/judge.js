/**
 * judge.js: THE RIGHT ANSWERS HELD TO WHAT THE SEARCHES ANSWER, for the proof of SEARCH IDEAS. A question carries its right answers by list
 * (`right`): `site` by address, the others by name. The site's own search is right by an answer of the site or of the Compendium; the two
 * lists of the adding pages by those of the institutions and the goods, and Create's list of goods by those it holds itself (`made`).
 * A question that asks a list for what it never reads (`beyond`: when a settlement was made, its mood, a house in it) leaves that list's aim and is
 * told apart, by its words.
 */
const plain = (/** @type {string} */ s) => String(s).toLowerCase().replace(/[\u2019']/g, "'");
const FROM = /** @type {Record<string, string[]>} */ ({ site: ['site', 'compendium'], goods: ['made'], addHouses: ['houses'], addGoods: ['goods'] });
const SEARCHES = ['site', 'compendium', 'houses', 'services', 'goods', 'addHouses', 'addGoods', 'library', 'gallery'];

/**
 * @param {ReadonlyArray<{ id: number, q: string, idea: boolean, beyond?: string[], right: Record<string, string[]> }>} questions
 * @param {(q: string) => Record<string, { n: string, r?: 1 }[]>} ask
 * @returns {Record<string, { asked: number, first: number, three: number, nothing: number, wrongFirst: number, missed: string[], beyond: string[] }>}
 */
export function judge(questions, ask) {
  /** @type {ReturnType<typeof judge>} */
  const sums = Object.fromEntries(SEARCHES.map((s) => [s, { asked: 0, first: 0, three: 0, nothing: 0, wrongFirst: 0, missed: [], beyond: [] }]));
  for (const { q, right, beyond = [] } of questions) {
    const got = ask(q);
    for (const s of SEARCHES) {
      const wanted = new Set((FROM[s] || [s]).flatMap((k) => right[k] || []).map(plain));
      if (!wanted.size) continue;
      const at = got[s].findIndex((x) => wanted.has(plain(x.n)));
      const sum = sums[s];
      if (beyond.includes(s)) { sum.beyond.push(q); continue; }
      sum.asked += 1;
      if (at === 0) sum.first += 1;
      if (at >= 0 && at < 3) sum.three += 1; else sum.missed.push(q);
      if (!got[s].length) sum.nothing += 1; else if (at !== 0) sum.wrongFirst += 1;
    }
  }
  return sums;
}
