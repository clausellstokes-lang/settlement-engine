/**
 * libraryDetailNoApplyRegenerate.test.js: THE LIBRARY DETAIL'S "APPLY SAVED CONFIGURATION & REGENERATE" IS GONE (the owner,
 * 2026-12-19: "Remove the regenerate button. Because now they have access to direct edit abd can go back to the create
 * page"; then "Yes, remove the Apply Saved Configuration & Regenerate button"; the chair's unit C5).
 *
 * (1) `src/components/SettlementDetail.jsx` prints neither the button's words nor the line beside it, and calls no `onLoad`;
 *     the edit block it stood in opens on the state bar as before.
 * (2) THESE STAY, each still printed by its file: the History tab's and the people's rolls on a settlement's page (the die,
 *     "Regenerate history" and "Regenerate NPCs", since TOWN SECOND 3); the draft's own verb on the create page ("Forge again"); the narrative's paid verbs (the three confirms'
 *     "Regenerate"); the Realm map's "Regenerate".
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const src = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

describe('the Library detail without "Apply Saved Configuration & Regenerate"', () => {
  it('the button, its line and its call are gone; the edit block is gone with the old editor', () => {
    const detail = src('src/components/SettlementDetail.jsx');
    expect(detail).toMatch(/export default/);
    expect(detail).not.toMatch(/Apply Saved Configuration/); // anchored: the same source is found to hold its default export on the line above
    expect(detail).not.toMatch(/Restores settings/); // anchored: the same source is found to hold its default export above
    expect(detail).not.toMatch(/onLoad\s*\(/); // anchored: the same source is found to hold its default export above
    // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site,
    // EDITOR OUT 1): old, the edit block's first drawn part was the state bar; new, the page has no edit block and no state bar.
    expect(detail.indexOf('{editMode && (<>')).toBe(-1);
    expect(detail).not.toMatch(/<SystemStateBar\b/); // anchored: the same source is found to hold its default export above
  });

  it('the other verbs stay, each printed by its file', () => {
    // RE-AIMED (TOWN SECOND 3, STEP 4 (ii) and (iii); the owner's order of 03:29 UTC on 2026-12-20): the History tab's and the
    // people's rolls stand as the die, spoken "Regenerate history" and "Regenerate NPCs", the same press
    // RE-AIMED (SAVED ON CREATE, 2026-12-25): both dice rest while a save is out, so each carries `disabled` too
    expect(src('src/components/new/tabs/HistoryTab.jsx')).toMatch(/<DieMark label="Regenerate history" onPress=\{onReroll\} disabled=\{rerollRests\} \/>/);
    expect(src('src/components/new/tabs/NPCsTab.jsx')).toMatch(/<DieMark label="Regenerate NPCs" onPress=\{onRerollNPCs\} disabled=\{rerollRests\} \/>/);
    expect(src('src/components/generate/WizardOutputToolbar.jsx')).toMatch(/'Forge again'/);
    // RE-AIMED 2026-12-22 (RUN 2, WORDS 2 group A, 6597eeb003): the rail's answer is "Narrate again"; was "Regenerate"
    for (const [f, words] of [['src/components/dossier/DossierAiConfirms.jsx', 'Regenerate'], ['src/components/settlement/NextActionRail.jsx', 'Narrate again']]) {
      expect(src(f), f).toContain(`confirmLabel="${words}"`);
    }
    // RE-AIMED BY POP-UPS 1, unit (2): the bookmark asks in its line's place, its answer "Regenerate" handed as the question's prop; was /confirmLabel="Regenerate"/
    expect(src('src/components/organic/DossierRail.jsx'), 'src/components/organic/DossierRail.jsx').toMatch(/confirmLabel: 'Narrate again'/); // RE-AIMED 2026-12-22 with the rail's, above
    expect(src('src/components/map/WorldMapOverlays.jsx')).toMatch(/confirmLabel="Regenerate"/);
  });
});
