/**
 * reportKinds.js - the closed list of what may break of a settlement, as a report names it (`kind`), with its plain words for the staff page.
 *
 * Every kind here is sent from somewhere and every kind of a dossier that is sent stands here: tests/lint/dossierReports.walker.test.js.
 * The kinds that begin with 'dossier.' are the ones "Broken settlements" shows (components/admin/usage/WrongTab.jsx). Nothing the site
 * itself runs on imports this list: a caller writes its kind out.
 */
import { CODES_OF } from './usageReasons.js';

/** What breaks, less its page. @type {Readonly<Record<string, string>>} */
export const REPORT_KINDS = Object.freeze({
  'dossier.body': 'The settlement as a whole',
  'dossier.search': 'The search inside a settlement',
  'dossier.shared': 'A shared settlement',
  'dossier.past.whole': 'An earlier state of a settlement',
  'dossier.state': 'Working out how a settlement stands',

  'dossier.forge.before': 'Forging: before the run',
  'dossier.forge.run': 'Forging: in the run',
  'dossier.forge.after': 'Forging: after the run',
  'dossier.forge.server': 'Forging: the server failed',
  'dossier.forge.reply': 'Forging: the server sent nothing that can be read',
  'dossier.forge.no_answer': 'Forging: the server never answered',
  'dossier.forge.record': 'Forged without one of its parts',
  'dossier.forge.check': 'Forged, but it does not hold together',
  'dossier.forge.doubt': 'Forged, and two of its lines disagree',

  'dossier.edit.change': 'A change was not worked',
  'dossier.edit.save': 'Saving changes',
  'dossier.edit.reroll': 'Regenerating one part',
  'dossier.edit.page': 'A page that changes a settlement',
  'dossier.edit.eye': 'Hiding or showing a part',
  'dossier.edit.words': 'Saving the maker\u2019s own words',
  'dossier.edit.version': 'Previewing, taking or restoring a version',
  'dossier.edit.undo': 'Undo and Redo',

  'dossier.save.first': 'The first save',
  'dossier.save.again': 'A later save',
  'dossier.save.delete': 'Deleting a settlement',
  'dossier.library.list': 'Reading the Library',
  'dossier.library.turned_away': 'Missing from the Library',
  'dossier.open.saved': 'Opening a saved settlement',
  'dossier.open.shared': 'Opening a shared settlement',
  'dossier.open.no_record': 'A shared settlement without its record',
  'dossier.open.import': 'Importing from the Gallery',

  'dossier.share.failed': 'Sharing',
  'dossier.share.update': 'Updating the shared page',
  'dossier.share.hides': 'Carrying what is hidden to the shared page',

  'dossier.export.pdf': 'Exporting the PDF',
  'dossier.export.foundry': 'Exporting for Foundry',
  'dossier.export.image': 'Exporting the picture',
  'dossier.export.campaign': 'Exporting a campaign',
});

/** The kinds that end with the page they are about, and the closed list of those pages. */
export const PAGED_KINDS = Object.freeze({
  'dossier.page': { name: 'A page', pages: CODES_OF.dossierCode.map((code) => code.slice('dossier_'.length)) },
  'dossier.past': { name: 'A page of an earlier state', pages: CODES_OF.dossierCode.map((code) => code.slice('dossier_'.length)) },
  'dossier.change_page': { name: 'A page that changes a settlement', pages: CODES_OF.townPageCode },
});

/** Every kind there is. */
export const ALL_REPORT_KINDS = Object.freeze([
  ...Object.keys(REPORT_KINDS), ...Object.entries(PAGED_KINDS).flatMap(([kind, { pages }]) => pages.map((page) => `${kind}.${page}`)),
]);

/** A kind in plain words; one the list does not have as it was sent. @param {string} kind @returns {string} */
export function kindWords(kind) {
  if (REPORT_KINDS[kind]) return REPORT_KINDS[kind];
  const cut = kind.lastIndexOf('.');
  const paged = /** @type {Record<string, { name: string }>} */ (PAGED_KINDS)[kind.slice(0, cut)];
  return paged ? `${paged.name}: ${kind.slice(cut + 1).replaceAll('_', ' ')}` : kind;
}
