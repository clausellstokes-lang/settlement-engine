/**
 * THE SERVER'S HALF OF THE VERSIONS, KEPT BY THE CASE (CHRONICLE 2). A library kept on one device alone has no versions, so a case that restores one
 * answers for the server at its edge and nowhere else: the snapshot copies the saved row, the laying of a whole state writes that same row, only
 * where it is the one that was read. Everything between the press and that edge is the site's own.
 */
const LIBRARY = 'dnd_settlement_saves';

const CLIENT = `
const KEPT = 'e2e_versions_kept';
const kept = () => JSON.parse(localStorage.getItem(KEPT) || '[]');
export const VERSIONS_KEPT = true;
export const refusalOf = () => null;
export async function listVersions(saveId) { return kept().filter((v) => v.saveId === String(saveId)).map(({ copy, saveId: _id, ...v }) => v).reverse(); }
export async function readVersionCopy(id) { return kept().find((v) => v.id === id)?.copy ?? null; }
export async function nameVersion(id, name) { localStorage.setItem(KEPT, JSON.stringify(kept().map((v) => (v.id === id ? { ...v, name: name || null } : v)))); return name || null; }
export async function takeSnapshot(saveId) {
  const row = JSON.parse(localStorage.getItem('${LIBRARY}')).find((r) => String(r.id) === String(saveId));
  const v = { id: 'kept-' + (kept().length + 1), at: new Date().toISOString(), kind: 'hand', name: null };
  localStorage.setItem(KEPT, JSON.stringify([...kept(), { ...v, saveId: String(saveId), copy: { name: row.name, tier: row.tier, data: row.settlement, dossier_edits: row.dossier_edits || [] } }]));
  return v;
}
`;

const LAID = `async (id, seen, state, { campaignState }) => {
  const rows = JSON.parse(localStorage.getItem('${LIBRARY}'));
  const row = rows.find((r) => String(r.id) === String(id));
  if (row.timestamp !== seen) return { moved: true };
  const now = { name: state.name, tier: state.tier, timestamp: Date.now(), settlement: state.settlement, dossier_edits: state.dossierEdits,
    aiData: { ...row.aiData, ...state.aiData }, ...(campaignState === undefined ? null : { campaignState }) };
  localStorage.setItem('${LIBRARY}', JSON.stringify(rows.map((r) => (r === row ? { ...r, ...now } : r))));
  return { row: now };
}`;

/** @param {import('@playwright/test').Page} page */
export async function keepVersions(page) {
  await page.route(/\/src\/lib\/settlementVersions\.js(\?|$)/, (route) => route.fulfill({ contentType: 'text/javascript', body: CLIENT }));
  await page.route(/\/src\/lib\/saves\.js(\?|$)/, async (route) => {
    const answer = await route.fetch();
    const said = await answer.text();
    const edge = /restoreState: isConfigured \? supabaseRestoreState : null/;
    if (!edge.test(said)) throw new Error('the laying of a whole state is no longer where this case answers for it');
    await route.fulfill({ response: answer, body: said.replace(edge, () => `restoreState: ${LAID}`) });
  });
}
