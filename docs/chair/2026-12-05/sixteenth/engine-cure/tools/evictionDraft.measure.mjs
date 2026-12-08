/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 5, unit B1's added MEASURE: what is left of a person's UNSAVED work after the
 * store's own `evictSession` (the banner says "Your work is saved.") and a new sign-in.
 *
 * Not a test (no `.test.` in its name). Run:
 *   MEASURE=evictionDraft.measure.mjs OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * The real store (`src/store/index.js`) with its real persist middleware. Only the auth
 * service is stood in for: its session read and its local sign-out answer as the service
 * would, and its change listener is captured so the store's OWN listener (initAuth's) is the
 * one driven through SIGNED_OUT and SIGNED_IN. Two drafts: a form filled and not forged (a
 * marker in `config`), and a settlement made and not saved (in the editor, no save id). Two
 * roads back: a sign-in in the same tab (the password form), and a sign-in that loads the page
 * again (a mailed link, a provider's redirect), for which what survives is what the persisted
 * blob carries.
 */
import { describe, it, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'evictionDraft.rows.jsonl';
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';

const PERSIST_KEY = 'settlementforge';
const USER = { id: 'u-evict', email: 'e@example.invalid' };
const SESSION = { access_token: 'tok' };
let world;

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec5-evict' });
}, 120_000);

describe('unit B1 measure: an unsaved draft across the eviction', () => {
  it('the form and the made settlement', async () => {
    localStorage.clear();
    let listener = null;
    vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
    vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
    vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
    await useStore.getState().initAuth();

    useStore.setState((s) => { s.config = { ...s.config, __formMarker: 'FORM-FILLED-NOT-FORGED' }; });
    useStore.setState((s) => {
      s.settlement = structuredClone(world); s.lastSeed = 'ec5-evict'; s.activeSaveId = null;
      s.draftOrigin = 'account'; s.phase = 'draft';
    });
    const madeName = useStore.getState().settlement?.name ?? null;
    const signedInBefore = useStore.getState().auth?.user?.id ?? null;

    useStore.getState().evictSession();
    const bannerUp = useStore.getState().sessionEvicted === true;
    listener('SIGNED_OUT', null, null);
    const afterOut = useStore.getState();
    const blob = localStorage.getItem(PERSIST_KEY) || '';
    const persisted = blob ? JSON.parse(blob).state : null;

    listener('SIGNED_IN', USER, SESSION, 'premium', null, null, false, null, true, null);
    const afterIn = useStore.getState();

    row({
      signedInBefore, bannerUp,
      afterSignOut: {
        signedIn: afterOut.auth?.user?.id ?? null,
        form: afterOut.config?.__formMarker ?? null,
        settlementInEditor: afterOut.settlement?.name ?? null,
      },
      sameTabSignIn: {
        signedIn: afterIn.auth?.user?.id ?? null, bannerUp: afterIn.sessionEvicted === true,
        form: afterIn.config?.__formMarker ?? null,
        settlementInEditor: afterIn.settlement?.name ?? null, sameSettlement: afterIn.settlement?.name === madeName,
      },
      pageLoadedAgain_persistedBlob: {
        form: persisted?.config?.__formMarker ?? null,
        anonDraft: persisted?.anonDraft ? (persisted.anonDraft.settlement?.name ?? 'a world') : null,
        keys: persisted ? Object.keys(persisted) : null,
      },
      madeName,
    });
  }, 120_000);
});
