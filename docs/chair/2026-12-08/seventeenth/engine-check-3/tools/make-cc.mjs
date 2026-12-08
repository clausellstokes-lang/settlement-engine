#!/usr/bin/env node
/**
 * make-cc.mjs — ENGINE CHECK 3: the stored custom content of ONE account (the seed's `cc`, a premium account),
 * as the database holds it, from the repository's canonical reference pack
 * (tests/fixtures/customContentReferencePack.js: one admitted definition in every authorable bucket), plus an
 * active content environment of the account's own (a copy of the vanilla environment under the account's own
 * id, with one tunable). Run from the tree (it imports the fixture):
 *   node make-cc.mjs <out.json>        then: node make-seed.mjs <seed.json> --cc <out.json>
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const OWNER = '44444444-4444-4444-8444-444444444444';
const at = '2026-11-01T10:00:00.000Z';
const { identifiedCustomContentReferencePack } = await import(pathToFileURL(path.resolve('tests/fixtures/customContentReferencePack.js')).href);
const { VANILLA_CONTENT_ENVIRONMENT } = await import(pathToFileURL(path.resolve('src/domain/content/contentEnvironmentDefaults.js')).href);
const pack = identifiedCustomContentReferencePack();
const out = { custom_content_definitions: [], custom_content_revisions: [], content_environment_revisions: [], content_environment_activations: [] };
for (const [category, items] of Object.entries(pack)) {
  if (category === 'supplyChains' || !Array.isArray(items)) continue;
  for (const item of items) {
    if (!item.definitionId || !item.revisionId) continue;
    const { definitionId, revisionId, revisionNumber, contentHash, ...data } = item;
    out.custom_content_definitions.push({ id: definitionId, owner_id: OWNER, category, local_uid: item.localUid, head_revision_id: revisionId, archived_at: null, created_at: at, updated_at: at, reviewed_lifecycle_version: null });
    out.custom_content_revisions.push({ id: revisionId, definition_id: definitionId, owner_id: OWNER, revision_no: revisionNumber || 1, parent_revision_id: null, schema_version: 1, content_hash: contentHash, data, created_at: at });
  }
}
const env = { ...VANILLA_CONTENT_ENVIRONMENT, environmentId: `account:${OWNER}`, environmentRevisionId: `account:${OWNER}:r1`, source: 'account', tunables: { growthRate: 1.25 }, environmentHash: 'c'.repeat(64), createdAt: at };
out.content_environment_revisions.push({ environment_revision_id: env.environmentRevisionId, owner_id: OWNER, revision: env, created_at: at });
out.content_environment_activations.push({ owner_id: OWNER, environment_revision_id: env.environmentRevisionId, activated_at: at });
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([t, r]) => `${t}:${r.length}`).join(' '));
