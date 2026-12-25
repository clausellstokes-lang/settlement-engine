import { orderByName } from '../../design/organic/lookOrder.js';
import { Suspense, useState } from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js';
import { RELATIONSHIP_CHOICES } from '../../domain/relationships/canonicalRelationship.js';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { Verb } from '../organic/Devices.jsx';

// Directive 3 lives BESIDE the diplomatic link rather than in its own corner of
// the app, because a DM reaching for "connect these two towns" does not yet know
// whether they mean a treaty or a road. Lazy: chartering pulls the spatial
// readers and the command runtime, and the far more common visit here is someone
// linking a neighbour who should never pay for that.
const CharterRoadCard = lazy(() => import('./CharterRoadCard.jsx'));
// THE DOORS (lib/underDevelopment.js; the owner's order of 2026-12-06): while the realm
// door is closed the "Charter a road" tab is withheld, and with one tab left there is
// nothing to switch, so the card shows its link list with no tab row.

// THE NEW LOOK (LOOK PANELS B 1, part 2; the owner's order of 2026-12-14): the card's blocks in the kit's forms, no box.
// Its two tabs (where the realm's door is open) are words, the chosen one ruled under; its label in rubric capitals; each
// other save a choice of the kit's own line (its name, its tier), the picked one marked in the rubric ink; the pick's
// line, the relationship's choice on a single rule, Confirm the main verb and Cancel. Every word, tab, pick and choice as
// before. Its few rules are the lane's sheet's (styles/organicEditStack.css). Pinned in
// tests/components/lookPanelsEditFace.test.jsx.
export default function LinkNeighbourCard({currentSave, allSaves, onLink}){
  const[selected,setSelected]=useState(null);
  const[relType,setRelType]=useState('neutral');
  const[mode,setMode]=useState('link');
  const roadOpen=!doorClosed(DOOR.REALM);
  const others=allSaves.filter(s=>{
    if(s.id===currentSave?.saveData?.id) return false;
    if(currentSave?.settlement?.neighbourNetwork?.some(n=>n.id===s.id||n.name===s.name)) return false;
    return true;
  });
  if(!others.length&&mode==='link') return<p className="lk-edit-line lk-secondary">No other saved settlements to link.</p>;
  return<div className="lk-edit-link">
    {roadOpen&&<div data-blot-set role="tablist" aria-label="Connect this settlement" className="lk-edit-tabs">
      <button type="button" role="tab" aria-selected={mode==='link'} className="lk-edit-tab" onClick={()=>setMode('link')}>Link as neighbour</button>
      <button type="button" role="tab" aria-selected={mode==='road'} className="lk-edit-tab" onClick={()=>setMode('road')}>Charter a road</button>
    </div>}
    {roadOpen&&mode==='road'&&<Suspense fallback={<p className="lk-edit-line lk-secondary">Reading the map…</p>}>
      <CharterRoadCard currentSave={currentSave} allSaves={allSaves}/>
    </Suspense>}
    {roadOpen&&mode==='road'?null:<>
    <p className="lk-edit-kicker">Link as Neighbour</p>
    <div className="lk-edit-choices">
      {orderByName(others,s=>s.name).map(s=><button type="button" key={s.id} aria-pressed={selected?.id===s.id} onClick={()=>setSelected(selected?.id===s.id?null:s)} className="lk-edit-choice">
        <span className="lk-edit-choice__name">{s.name}</span>
        <span className="lk-edit-choice__part">{s.tier}</span>
      </button>)}
    </div>
    {selected&&<div className="lk-edit-pick">
      <p className="lk-edit-pick__line lk-strong">Link: {selected.name}</p>
      <p className="lk-edit-pick__line">
        <span className="lk-edit-pick__label">Relationship:</span>
        <select value={relType} onChange={e=>setRelType(e.target.value)} className="lk-edit-select">
          {RELATIONSHIP_CHOICES.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </p>
      <p className="lk-edit-verbs">
        <Verb onAction={()=>onLink(selected,relType)} main>Confirm</Verb>
        <Verb onAction={()=>setSelected(null)}>Cancel</Verb>
      </p>
    </div>}
    </>}
  </div>;
}
