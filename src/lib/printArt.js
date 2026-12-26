/**
 * lib/printArt.js: THE PICTURES OF THE PRINTED DOSSIER, fetched on the page that asks for the PDF (2026-12-26).
 *
 * The document is drawn in a worker, and the renderer's own way of fetching a picture has no time limit, does not look at
 * the answer's status and remembers a failure for as long as the worker lives. So the pictures are fetched here, before
 * the worker is asked, and handed over as strings `data:image/jpeg;base64,...`: a string can be posted to the worker, and
 * the renderer stores one string once however many sheets draw it.
 *
 * NOTHING HERE CAN FAIL AN EXPORT: a picture that does not come, comes too late or is no JPEG is null, and its sheet is
 * printed without it. A picture that came is kept until the page is left; one that did not is asked for again next time.
 * On plain paper there is no picture, and none is asked for.
 */

/** How long one picture may take. They are asked for side by side, so this is also the longest wait of all. */
export const PRINT_ART_TIMEOUT_MS = 12_000;

const pictureAt = (/** @type {string} */ name) => `/print/${name}.jpg`;

/** The leaves of vellum: the hair side and the flesh side, two of each. */
const LEAVES = { hair1: 'leaf-hair-1', hair2: 'leaf-hair-2', flesh1: 'leaf-flesh-1', flesh2: 'leaf-flesh-2' };
/** The title sheets, one for each part of the dossier; "Notes" is a part of a settlement in canon or of a narrated copy alone. */
const TITLES = { Summary: 'title-summary', Systems: 'title-systems', World: 'title-world' };
const NOTES_TITLE = 'title-notes';
/** The cover's painting, by the settlement's own size. */
const COVERS = /** @type {Record<string, string>} */ ({
  thorp: 'cover-thorpe', hamlet: 'cover-hamlet', village: 'cover-village', town: 'cover-town', city: 'cover-city', metropolis: 'cover-metropolis',
});

/** The pictures that came, by address. @type {Map<string, string>} */
const kept = new Map();

/** The bytes in letters, a piece at a time: one call cannot take a whole picture. @param {Uint8Array} bytes */
function lettersOf(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** One picture as the document reads it, or null. Never throws. @param {string | undefined} name @returns {Promise<string | null>} */
async function pictureOf(name) {
  if (!name) return null;
  const address = pictureAt(name);
  const had = kept.get(address);
  if (had) return had;
  const late = new AbortController();
  const timer = setTimeout(() => late.abort(), PRINT_ART_TIMEOUT_MS);
  try {
    const answer = await fetch(address, { signal: late.signal });
    if (!answer.ok) return null;
    const bytes = new Uint8Array(await answer.arrayBuffer());
    if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) return null; // no JPEG, whatever it calls itself
    const picture = `data:image/jpeg;base64,${lettersOf(bytes)}`;
    kept.set(address, picture);
    return picture;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** The same keys, each with its picture. @template {string} K @param {Record<K, string>} names @returns {Promise<Record<K, string | null>>} */
async function picturesOf(names) {
  const keys = /** @type {K[]} */ (Object.keys(names));
  const pictures = await Promise.all(keys.map((key) => pictureOf(names[key])));
  return /** @type {Record<K, string | null>} */ (Object.fromEntries(keys.map((key, i) => [key, pictures[i]])));
}

/**
 * The pictures of one export, or null on plain paper.
 * @param {{ paper: 'vellum' | 'plain', tier?: unknown, notes?: boolean }} ask `tier` is the settlement's size; `notes`, whether the part "Notes" may print
 */
export async function printArtFor({ paper, tier, notes = false }) {
  if (paper === 'plain') return null;
  const [leaves, cover, titles, Notes] = await Promise.all([
    picturesOf(LEAVES), pictureOf(Object.hasOwn(COVERS, String(tier)) ? COVERS[String(tier)] : undefined), picturesOf(TITLES), pictureOf(notes ? NOTES_TITLE : undefined),
  ]);
  return { leaves, cover, titles: { ...titles, Notes } };
}
