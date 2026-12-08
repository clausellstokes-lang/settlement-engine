// G4 (the account's export): the Account page's "Data & privacy" export pressed by a signed-in person whose account holds,
// from before, one saved map (fixture.cjs) and custom content (an archive made by the repository's own archive writer from
// its test ledger, tests/fixtures/customContentArchiveFixtures.js; the sign-in load's rows are that archive's heads, so the
// loaded library and the archive agree). Every file the page offers is caught and its contents listed by part.
// usage: node g4export.cjs <server> <open doors: none | a,b> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('../../doors-check-3/tools/lib.cjs');
const FX = require('./fixture.cjs');
const [, , SERVER, OPEN = 'none', OUT = 'g4export.json'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const IDS = [{ n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const { makeCustomContentArchiveFixture } = await import(path.join(ROOT, 'tests/fixtures/customContentArchiveFixtures.js'));
  const archive = makeCustomContentArchiveFixture();
  const L = archive.ledger;
  const heads = new Set(L.definitions.map((d) => String(d.headRevisionId)));
  const defRows = L.definitions.filter((d) => d.archivedAt == null).map((d) => ({ id: d.id, category: d.category, local_uid: d.localUid, head_revision_id: d.headRevisionId, archived_at: null, created_at: d.createdAt, updated_at: d.updatedAt || d.createdAt, reviewed_lifecycle_version: d.reviewedLifecycleVersion ?? null }));
  const revRows = L.revisions.filter((r) => heads.has(String(r.id))).map((r) => ({ id: r.id, definition_id: r.definitionId, revision_no: r.revisionNumber, schema_version: r.schemaVersion, content_hash: r.contentHash, data: r.data, created_at: r.createdAt }));
  const answer = async (rec, u) => {
    if (rec.p === 'rest:rpc/export_custom_content_archive') return { body: archive };
    if (rec.p === 'rest:rpc/get_my_operator_service_export') return { body: { schemaVersion: 1, operatorMessages: [], consentChanges: [] } };
    if (rec.m !== 'GET') return undefined;
    if (rec.p === 'rest:saved_maps') return { body: /is_public/.test(decodeURIComponent(u.search)) ? [] : [FX.MAP_ROW] };
    if (rec.p === 'rest:custom_content_definitions') return { body: /archived_at=not/.test(decodeURIComponent(u.search)) ? [] : defRows };
    if (rec.p === 'rest:custom_content_revisions') return { body: revRows };
    return undefined;
  };
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const id of IDS) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const log = newLog(); await setup(ctx, id, log, { answer });
    const page = await ctx.newPage();
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    await page.goto(SERVER + '/account?section=data'); await settle(page, 3000);
    const files = []; page.on('download', async (d) => { const p = await d.path(); files.push({ name: d.suggestedFilename(), text: p ? fs.readFileSync(p, 'utf8') : '' }); });
    const btn = page.getByRole('button', { name: 'Download JSON', exact: true });
    const label = (await btn.count()) ? (await btn.first().innerText()).trim() : null;
    if (label) { await btn.first().click(); await page.waitForTimeout(4000); }
    const err = await page.evaluate(() => [...document.querySelectorAll('[role="alert"]')].map((e) => e.innerText.trim()).join(' | '));
    const parts = files.map((f) => {
      let j = null; try { j = JSON.parse(f.text); } catch {}
      if (!j) return { name: f.name, bytes: f.text.length, json: false };
      const a = j.customContentArchive || null;
      return {
        name: f.name, bytes: f.text.length, top: Object.keys(j),
        profileKeys: j.profile ? Object.keys(j.profile) : null,
        settlements: Array.isArray(j.settlements) ? j.settlements.length : null,
        campaigns: Array.isArray(j.campaigns) ? j.campaigns.map((c) => ({ name: c.name, keys: Object.keys(c).length, mapData: !!(c.mapState || c.map_data || c.mapData) })) : null,
        archive: a && a.ledger ? Object.fromEntries(Object.entries(a.ledger).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v])) : null,
        archiveSource: a ? a.source : null, auditProvenance: a && Array.isArray(a.auditProvenance) ? a.auditProvenance.length : null,
        customContent: j.customContent ? Object.fromEntries(Object.entries(j.customContent).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v])) : null,
        serviceRecords: j.serviceRecords ? Object.keys(j.serviceRecords) : null,
        hasMapName: f.text.includes(FX.MAP_NAME),
      };
    });
    out.push({ id: id.n, label, err, files: parts });
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
