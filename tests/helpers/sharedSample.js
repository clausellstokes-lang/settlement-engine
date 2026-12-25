/**
 * sharedSample.js: a sample as the Gallery serves it (SAMPLE WORDS, 2026-12-25): the record as it is saved, with the sentences its save composes, through
 * the page's own road (lib/gallery.js). `shown`: whether its maker shows the secrets. The server's own cut is held by tests/security/.
 */
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { fetchPartyLinkDossier, fetchPublicDossier } from '../../src/lib/gallery.js';
import { savedAs } from './sampleSaved.js';

/** The Gallery's page of a record. @param {any} record @param {boolean} [shown] @param {any[]} [deltas] what the maker hid by hand @returns {Promise<any>} */
export const sharedOf = (record, shown = true, deltas = []) => fetchPublicDossier('', { answer: {
  id: 'row-1', public_slug: 'shared-1', name: record.name, tier: record.tier, data: savedAs(record), gallery_share_dm: shown, pressed: true, published_at: '2026-12-25T10:00:00Z', view_count: 1204, comment_count: 12,
  gallery_member_overrides: writeShareVeil({}, deltas),
} });

/** The page of its private link. @param {any} record @returns {Promise<any>} */
export const linkOf = (record) => fetchPartyLinkDossier('', { answer: {
  id: 'row-1', slug: 'link-1', name: record.name, tier: record.tier, dossier: savedAs(record), gallery_member_overrides: writeShareVeil({}, []), pressed: true,
} });
