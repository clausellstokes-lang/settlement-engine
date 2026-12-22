/** @vitest-environment jsdom */
/**
 * tests/components/personRenameRefusalLine.test.jsx — POINT 124d, CUT-3, G2 (K12-S21, K12-S22): WHAT THE DM SEES. A rename the
 * guard refuses is said in the rename's own place, in one sentence that names what the new name already names, never a silent
 * nothing and never a raw error: the card editor's refusal box, and the Library's "Edit names" row (which kept quiet before).
 * The sentences are quoted here as printed, on C dp-hamlet-139: x (another person's exact name, the bracket kept) and b (the bare
 * base the stable keeper's name carries), each from the domain's own refusal (`personRenameCollision`).
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
import CardEditorDialog from '../../src/components/edit/CardEditorDialog.jsx';
import SettlementDetailEditNames from '../../src/components/settlementDetail/SettlementDetailEditNames.jsx';
import { nameTakenLine } from '../../src/components/edit/personNameRefusal.js';
import { personRenameCollision } from '../../src/domain/factionRename.js';
import { readFileSync } from 'node:fs';
import { npcRenameRefusalLine, withNpcRenamed } from '../../src/components/settlements/helpers.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { t } from '../../src/copy/index.js';

const DAIRY = 'Fang Sun (the dairy farmer)';
const STABLE = 'Fang Sun (the stable keeper)';
/** THE SENTENCES AS PRINTED (G2: on the owner's veto list) */
const PRINTED = {
  dialogX: 'Fang Sun (the stable keeper) is already the name of another person here, so Name is unchanged.',
  dialogB: 'Fang Sun is already how this settlement names Fang Sun (the stable keeper), so Name is unchanged.',
  rowX: 'Fang Sun (the stable keeper) is already the name of another person here, so the name is unchanged.',
  rowB: 'Fang Sun is already how this settlement names Fang Sun (the stable keeper), so the name is unchanged.',
};
let rec;
/**
 * C dp-hamlet-139 AS SAVED BEFORE THE POOLS GREW (NAMES WIRE 3, 2026-12-21; the owner's order to quadruple the pools): the case needs two
 * people of one bare name, each with the display pass's bracket, and no town of 1,500 hamlets and 531 towns is born with such a pair
 * now. The same two cards of the same town (npc_dairy_farmer, npc_stable_yard) bear their names of that day wherever the record names them.
 */
const savedBeforeThePoolsGrew = (town) => {
  let json = JSON.stringify(town);
  for (const [id, name] of [['npc_dairy_farmer', DAIRY], ['npc_stable_yard', STABLE]]) json = json.replaceAll(town.npcs.find((n) => n.id === id).name, name);
  return JSON.parse(json);
};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  rec = savedBeforeThePoolsGrew(generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} }));
}, 120_000);
afterEach(cleanup);

describe('G2: the card editor says the refusal in its refusal box', () => {
  it('x and b on C dp-hamlet-139: the domain\'s refusal, worded as printed; the dialog stays open', async () => {
    for (const [to, want] of [[STABLE, PRINTED.dialogX], ['Fang Sun', PRINTED.dialogB]]) {
      const collision = personRenameCollision(rec, DAIRY, to);
      expect(collision, `"${to}" refused`).not.toBe(null);
      const closed = vi.fn();
      const view = render(<CardEditorDialog open cardType="npc" entityId="npc_3" values={{ name: DAIRY }} world={{ institutions: [] }} seed="s" phase="draft" onClose={closed}
        apply={async () => ({ ok: false, reason: 'name_taken', collision })} />);
      const field = view.container.querySelector('label input');
      fireEvent.change(field, { target: { value: to } });
      const save = [...view.container.querySelectorAll('button')].find((b) => b.textContent === t('edit.dialog.save'));
      await act(async () => { fireEvent.click(save); });
      expect(view.container.textContent, `"${to}"`).toContain(want);
      expect(closed).toHaveBeenCalledTimes(0);
      cleanup();
    }
  });
});

describe('G2: the Library\'s "Edit names" row says the refusal under the open row', () => {
  it('x and b: the line as printed, with role="alert", only under the row being renamed', () => {
    const dairy = rec.npcs.find((n) => n.name === DAIRY);
    for (const [to, want] of [[STABLE, PRINTED.rowX], ['Fang Sun', PRINTED.rowB]]) {
      const line = nameTakenLine(personRenameCollision(rec, DAIRY, to), 'the name');
      expect(line).toBe(want);
      const view = render(<SettlementDetailEditNames settlement={rec} editNamesOpen setEditNamesOpen={() => {}} editingName={{ type: 'npc', id: dairy.id, oldName: DAIRY }}
        setEditingName={() => {}} editDraft={to} setEditDraft={() => {}} isCanonLocked={false} handleApplyRename={() => {}} renameRefusal={{ id: dairy.id, line }} />);
      const alerts = [...view.container.querySelectorAll('[role="alert"]')];
      expect(alerts.map((a) => a.textContent)).toEqual([want]);
      cleanup();
    }
    // the line SettlementDetail's handleApplyRename asks for (helpers.js :: npcRenameRefusalLine): the same words, null where free
    expect(npcRenameRefusalLine(rec, DAIRY, STABLE)).toBe(PRINTED.rowX);
    expect(npcRenameRefusalLine(rec, DAIRY, 'Fang Sun')).toBe(PRINTED.rowB);
    expect(npcRenameRefusalLine(rec, DAIRY, 'Odalric Venn')).toBe(null);
    // nothing refused: no line
    const quiet = render(<SettlementDetailEditNames settlement={rec} editNamesOpen setEditNamesOpen={() => {}} editingName={{ type: 'npc', id: dairy.id, oldName: DAIRY }}
      setEditingName={() => {}} editDraft="Odalric Venn" setEditDraft={() => {}} isCanonLocked={false} handleApplyRename={() => {}} renameRefusal={null} />);
    expect(quiet.container.querySelectorAll('[role="alert"]').length).toBe(0);
  });

  it('K12-S26: the row and the Library\'s rename read the save\'s AI copy (a name only the narration uses)', () => {
    const aiData = { aiSettlement: { ...JSON.parse(JSON.stringify(rec)), thesis: 'The Ashen Pact still binds the valley.' }, aiDailyLife: null };
    expect(npcRenameRefusalLine(rec, DAIRY, 'The Ashen Pact'), 'the premise: the record alone does not use it').toBe(null);
    expect(npcRenameRefusalLine(rec, DAIRY, 'The Ashen Pact', aiData)).toBe('The Ashen Pact already appears in this settlement\'s text, so the name is unchanged.');
    const save = { id: 's', settlement: JSON.parse(JSON.stringify(rec)), aiData };
    expect(withNpcRenamed(save, true, rec.name, DAIRY, 'The Ashen Pact'), 'the Library\'s rename: refused, the save handed back as it was').toBe(save);
    expect(withNpcRenamed(save, true, rec.name, DAIRY, 'Odalric Venn')).not.toBe(save);
    // the detail page asks the row's line with the save it shows (a source scan, anchored: the page has no rename harness)
    const page = readFileSync('src/components/SettlementDetail.jsx', 'utf8');
    expect(page).toContain("npcRenameRefusalLine(currentSettlement, oldName, newName, detail?.saveData?.aiData)");
  });

  it('each kind a held name names is worded (another person, an institution, a power, a quarter, this town)', () => {
    for (const kind of ['person', 'institution', 'power', 'quarter', 'town']) {
      const line = nameTakenLine({ name: 'N', held: true, holder: 'N', kind }, 'the name');
      expect(line, kind).toBe(`N is already the name of ${t(`edit.dialog.nameHolder.${kind}`)}, so the name is unchanged.`);
      expect(line.includes('edit.dialog'), `${kind}: a real copy key`).toBe(false);
    }
  });
});
