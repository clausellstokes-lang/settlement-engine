import { Fragment, useState } from 'react';
import { orderByName } from '../../design/organic/lookOrder.js';
import { groupsOf } from '../new/tabs/peopleView.js'; // the people as the NPCs page groups them
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { powerNameHeldBy, powerNameHeldSentence } from '../../domain/powerNameHeld.js';
import { nameOf } from '../../domain/rulingPower.js';
import { governmentNameOf } from '../../domain/seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { Surface } from '../organic/Manuscript.jsx';
import { GroupLabel, Verb } from '../organic/Devices.jsx';

// ── Edit Names ───────────────────────────────────────────────────────────────
// Inline rename affordance for NPC & faction names. Presentational: all state
// (editingName / editDraft / editNamesOpen) and the rename handler are owned by
// the parent SettlementDetail and threaded in via props.
export default function SettlementDetailEditNames({
  settlement,
  aiData = null,
  editNamesOpen, setEditNamesOpen,
  editingName, setEditingName,
  editDraft, setEditDraft,
  isCanonLocked,
  handleApplyRename,
  renameRefusal = null,
}) {
  // Owner queue #14. This section used to iterate `settlement.factions` ONLY —
  // the NPC-grouping mirror, which is empty on every generated settlement — so
  // the Factions rows rendered blank and the door did not exist. Prefer the
  // CANONICAL powerStructure roster, reading its label through nameOf so the
  // `.faction` / `.name` precedence can never be hand-rolled here.
  // POINT 124e (ruling 124e-10 (3)): a power's new name another power or a person already goes by is refused HERE, said under
  // the row, and nothing is applied
  const [refusal, setRefusal] = useState(/** @type {{ row: string, text: string } | null} */ (null));
  // THE GOVERNMENT IS NO POWER (GOVERNMENT ONE 8): a row of its own; the one cascade knows the name for the government's
  const ruleStored = settlement?.powerStructure?.seat ? governmentNameOf(settlement) : '';
  const rule = String(printedGovernmentName(ruleStored) || '');
  const applyPower = (/** @type {string} */ name) => {
    const held = powerNameHeldBy(settlement, name, editDraft, aiData); // 124e-19 (1): the save's copy is the town's text too
    if (held) { setRefusal({ row: name, text: powerNameHeldSentence(held) }); return; }
    setRefusal(null);
    handleApplyRename('faction', name, name, editDraft);
  };
  const powerFactions = settlement?.powerStructure?.factions || [];
  // PEOPLE-5A (M-2): the powers are the only roster — the NPC-grouping arm is deleted.
  const factionRows = powerFactions.map((fac, fi) => ({
    key: `power-${fi}`,
    name: nameOf(fac),
    label: fac?.category || 'power',
  })).filter(row => row.name);
  // THE NEW LOOK (LOOK PANELS B 1, part 2; the owner's order of 2026-12-14): a page of the kit, no box. Its fold a verb of
  // the kit carrying its hint (the open and shut marker drawn by the lane's sheet, as the kit's own fold draws it, never
  // printed); each group under the kit's group label; each name a ruled line (its office or kind, its name, "Rename"),
  // its field a single rule with Save and Cancel; every refusal said under its row as before. Pinned in
  // tests/components/lookPanelsEditStack.test.jsx.
  const closeField = () => { setEditingName(null); setEditDraft(''); };
  const field = (/** @type {string} */ label, /** @type {() => void} */ apply) => <><input
      // eslint-disable-next-line jsx-a11y/no-autofocus -- focus the inline rename field the user just opened
      autoFocus
      aria-label={label}
      value={editDraft}
      onChange={e=>setEditDraft(e.target.value)}
      onKeyDown={e=>{
        if(e.key==='Enter') apply();
        if(e.key==='Escape') closeField();
      }}
      className="lk-edit-input"
    />
    <Verb onAction={apply} main>Save</Verb>
    <Verb onAction={closeField}>Cancel</Verb></>;
  return (
      settlement&&<Surface className="lk-page lk-edit-panel">
        <p className="lk-edit-toggle lk-edit-toggle--fold">
          <Verb onAction={()=>{setEditNamesOpen(v=>!v);setEditingName(null);setEditDraft('');}}
            expanded={editNamesOpen} pressed={editNamesOpen}>
            Edit Names <span className="lk-edit-hint">Names of people and powers only</span>
          </Verb>
        </p>
        {editNamesOpen&&<div className="lk-edit-foldbody">
        {isCanonLocked ? (
          <p className="lk-edit-line lk-i">
            Names are locked in canon. Return it to draft to rename.
          </p>
        ) : (<>

          {/* NPCs */}
          {(settlement.npcs||[]).length>0&&<>
            <GroupLabel>NPCs</GroupLabel>
            {groupsOf(settlement.npcs||[],settlement).map(({label,members})=><Fragment key={label}>
            <p className="lk-edit-kicker">{label}</p>
            <ul className="lk-edit-rows">
              {members.map(npc=>{
                const isEditing = editingName?.type==='npc' && editingName?.id===npc.id;
                // CUT-3 (point 124d): the guard's refusal, said in the rename's own place, under the open row
                const refusal = isEditing && renameRefusal?.id===npc.id
                  ? <p role="alert" className="lk-edit-alert">{renameRefusal.line}</p> : null;
                return <li key={npc.id} className="lk-edit-namerow"><div className="lk-edit-row">
                  {/* The role is load-bearing DATA — it tells the GM WHICH NPC they're renaming — so it reads in the
                      page's body ink, not a quiet one (P7). */}
                  <span className="lk-edit-row__part">
                    {officeAsHeld(personShownOf(settlement, npc))}
                  </span>
                  {isEditing
                    ? field(`Rename NPC ${npc.name}`, ()=>handleApplyRename('npc',npc.id,npc.name,editDraft))
                    : <><span className="lk-edit-row__name">{npc.name}</span>
                      <Verb onAction={()=>{setEditingName({type:'npc',id:npc.id,oldName:npc.name});setEditDraft(npc.name);}}>
                        Rename
                      </Verb></>}
                </div>{refusal}</li>;
              })}
            </ul>
            </Fragment>)}
          </>}

          {/* The government */}
          {rule&&<>
            <GroupLabel>Government</GroupLabel>
            <ul className="lk-edit-rows">
              <li className="lk-edit-namerow"><div className="lk-edit-row">
                {editingName?.type==='faction' && editingName?.id===ruleStored
                  ? field(`Rename ${rule}`, ()=>applyPower(ruleStored))
                  : <><span className="lk-edit-row__name">{rule}</span>
                    <Verb onAction={()=>{setEditingName({type:'faction',id:ruleStored,oldName:ruleStored});setEditDraft(rule);}}>
                      Rename
                    </Verb></>}
              </div></li>
            </ul>
            {refusal&&editingName?.type==='faction'&&editingName?.id===ruleStored&&refusal.row===ruleStored&&
              <p role="alert" className="lk-edit-alert">{refusal.text}</p>}
          </>}

          {/* Factions */}
          {factionRows.length>0&&<>
            <GroupLabel>Powers</GroupLabel>
            <ul className="lk-edit-rows">
              {orderByName(factionRows,row=>row.name).map(row=>{
                const isEditing = editingName?.type==='faction' && editingName?.id===row.name;
                return <li key={row.key} className="lk-edit-namerow"><div className="lk-edit-row">
                  {/* The faction category is load-bearing DATA (which faction is being renamed), so it reads in the
                      page's body ink (P7). */}
                  <span className="lk-edit-row__part">
                    {row.label}
                  </span>
                  {isEditing
                    ? field(`Rename ${row.name}`, ()=>applyPower(row.name))
                    : <><span className="lk-edit-row__name">{row.name}</span>
                      <Verb onAction={()=>{setEditingName({type:'faction',id:row.name,oldName:row.name});setEditDraft(row.name);}}>
                        Rename
                      </Verb></>}
                </div></li>;
              })}
            </ul>
            {refusal&&refusal.row!==ruleStored&&editingName?.type==='faction'&&editingName?.id===refusal.row&&
              <p role="alert" className="lk-edit-alert">{refusal.text}</p>}
          </>}

          {/* Empty state: when there are no named NPCs or factions to rename,
              the opened panel would otherwise show only the disclaimer below and
              read as broken. Explain why it's empty. */}
          {(settlement.npcs||[]).length===0 && factionRows.length===0 && (
            <p className="lk-edit-line">
              This settlement has no named NPCs or powers to rename yet.
            </p>
          )}

        </>
        )}
        </div>}
      </Surface>
  );
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33, 127-34): the one print door of a person's office; at the end of the file, so no cited line moves
import { personShownOf } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
