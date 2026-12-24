import { useId, useMemo } from 'react';
import {STRESS_TYPE_MAP} from '../data/stressTypes';
import {orderByName} from '../design/organic/lookOrder.js';
import { POPULATION_RANGES, TIER_ORDER } from '../data/constants.js';
import {
  CULTURE_PROFILES,
  CULTURE_PROFILE_KEYS,
} from '../domain/cultureProfiles.js';
import {getCompatibleResources,getResourceTerrain} from '../generators/terrainHelpers';
import { useStore } from '../store/index.js';
import { ANON_SIZES, SIZE_LABEL, SIZE_LADDER } from '../config/tierFacts.js';
import { resourceDisplayName, resourceGroupPrinted } from '../domain/display/resourceDisplayName.js';
import { tokenCase } from '../domain/display/labelCase.js';
import Button from './primitives/Button.jsx';
import Disclosure from './primitives/Disclosure.jsx';
import { useRealmMagicDefault } from './generate/useRealmMagicDefault.js';
import { DOOR, doorClosed } from '../lib/underDevelopment.js';
import { crInkChip } from './generate/crChip.js';
import ChoiceGroup from './generate/ChoiceGroup.jsx';
import FormNameField from './generate/FormNameField.jsx';
import { orderByGroup } from '../design/organic/lookOrder.js';

const DEFAULT_CONTENT_BOUNDARIES=Object.freeze({
  human_trafficking:false,
  slavery:false,
  torture:false,
  hard_drugs:true,
});
const CONTENT_BOUNDARY_OPTIONS=Object.freeze([
  ['human_trafficking','Human trafficking'],
  ['slavery','Slavery and forced labour'],
  ['hard_drugs','Hard-drug trade and use'],
]);
const CULTURAL_TRADITION_OPTIONS=Object.freeze(
  CULTURE_PROFILE_KEYS.map(key => Object.freeze({
    key,
    label: CULTURE_PROFILES[key].label,
  })),
);

// The one size a signed-out visitor forges: the top of the anonymous set, a Town (the
// owner, 2026-10-30; store/settlementGenerateAction.js clamps to the same derivation).
const ANON_FORGE_SIZE = ANON_SIZES[ANON_SIZES.length - 1];

// Population figure for a size's choice, derived from the enforced source of
// truth POPULATION_RANGES (already in the eager data chunk — zero closure cost).
// Mirrors THE GAUGE's popFigure in HomeHero.jsx so the choices and the ranges
// cannot drift: the top tier renders open-ended (min+). Copy-law: no hand-typed
// population numbers here (thorp/hamlet had stale 20-80 / 81-400 bands).
const popRange = (tier) => {
  const r = POPULATION_RANGES[tier];
  if (!r) return '';
  const fmt = (n) => n.toLocaleString('en-US');
  return TIER_ORDER[TIER_ORDER.length - 1] === tier
    ? `${fmt(r.min)}+`
    : `${fmt(r.min)}–${fmt(r.max)}`;
};

// The 17 archetypes + priority sliders live in the Character preset card
// (generate/CharacterPresetCard.jsx, data in generate/characterPresets.js), and
// generate/LayeredConfigurationPanel.jsx is its one host, as it is for the Place
// in Region card. This panel mounts neither, so neither card renders twice.
// Applying a preset writes the SAME config values the old SliderPanel
// dropdown wrote, so generation stays byte-identical.

// THE FOUNDATIONS' CHOICES, each with the words and the stored values its dropdown had (the owner, 2026-12-21: "not
// dropdowns but selections choosing from selectable things that use the ink blots"). What stands apart comes first (Random, the
// form's own choice), then the names A to Z as printed; what means none of them stands last (LISTS 2, Part 3).
const list=(rows)=>Object.freeze(rows.map(([value,label])=>Object.freeze({value,label})));
const byName=(rows)=>orderByName(rows,([,label])=>label);
const ROUTE_CHOICES=list([['random_trade','Random'],...byName([['road','Road'],['river','River'],['port','Port'],['crossroads','Crossroads'],['mountain_pass','Mountain pass']]),['isolated','Isolated']]);
const TERRAIN_CHOICES=list([['auto','From the trade route'],...byName([['plains','Farmland'],['forest','Forest'],['hills','Rolling hills'],['riverside','River valley'],['coastal','Coastal'],['mountain','Mountain'],['desert','Desert']])]);
const TRADITION_CHOICES=list([['random_culture','Random'],['mixed','Mixed'],...byName(CULTURAL_TRADITION_OPTIONS.map(o=>[o.key,o.label]))]);
const THEME_CHOICES=list([['heroic','Heroic'],['grounded','Grounded'],['grim','Grim'],['custom','Custom…']]);
const AGE_CHOICES=list([['auto','Random'],['new','Newly founded'],['custom','Custom years']]);
const THREAT_CHOICES=list([['random_threat','Random'],['heartland','Safe heartland'],['frontier','Active frontier'],['plagued','Embattled region']]);
const MAGIC_CHOICES=list([['yes','Yes'],['no','No']]); // the two answers are plain (STRICT C, row B35)
const BOUNDARY_CHOICES=Object.freeze(byName(CONTENT_BOUNDARY_OPTIONS).map(([value,label])=>Object.freeze({value,label,name:`Allow ${label.toLowerCase()}`})));

// FINE-TUNE'S INSIDES ON THE SHEET (SITE-PAGE CREATE H, 2026-12-09). Their one caller is the Fine-tune disclosure of
// Advanced at a desk, a section of Create's working sheet: the grammar's label over its help line, the page's square
// chips (crChip.js), no tinted box, no swatch, no type under 14 px. The words, the handlers, every name and every
// state a control carries are today's. A resource chip's four states are told apart by more than colour (the chair's
// ruling for this section): off as plain words at a light weight, allow as the kit's chosen blot at a heavy weight
// (CURES LOOK B 2, unit (36)'s add, in place of the dashed and the solid edge), abundant and depleted by their printed
// word on the blot; no chip gains a pressed state. The chosen stress wears the blot and is heavier, told by the
// aria-pressed it already carries, and prints no tick (the owner's ruling (2)).
// @enforced-by tests/components/createFormFrame.test.jsx
// A long one ("Depleted gemstone deposits", "Indebted to Outside Power") takes a second line in its own column, so that two
// chosen neighbours' blots never run into each other's words.
const IN_COLUMN={whiteSpace:'normal',textAlign:'center'};
const RES_FACE={
  random:{opacity:1,cursor:'default',userSelect:'none'},
  incompatible:{color:'var(--oc-ink-secondary)',opacity:0.45},
  off:{},
  allow:{},
};
// CURES LOOK B 2, unit (36)'s add: a resource included (allow, abundant, depleted) wears the kit's chosen blot at its
// heavy weight; off, incompatible and the random pool are plain words, off and incompatible light. No edge in any state.
const resChip=(face)=>{const chosen=face==='allow'||face==='abundant'||face==='depleted';const c=crInkChip(chosen,{weight:chosen?700:(face==='random'?600:400)});return{...c,style:{...c.style,...IN_COLUMN,...RES_FACE[chosen?'allow':face]}};};

export function StressPanel({config,updateConfig}){
  const isRandom=config.selectedStressesRandom!==false;
  const selected=config.selectedStresses||[];
  const allKeys=Object.keys(STRESS_TYPE_MAP);
  const toggleRandom=()=>updateConfig(isRandom?{selectedStressesRandom:false,selectedStresses:[]}:{selectedStressesRandom:true,selectedStresses:[]});
  const toggleStress=key=>{if(isRandom)return;updateConfig({selectedStresses:selected.includes(key)?selected.filter(k=>k!==key):[...selected,key]});};
  return<div className="cr-fine">
    <div className="cr-fine-head">
      <div>
        <p className="sg-label">Crises</p>
        {!isRandom && <p className="sg-help-line">{`${selected.length} of ${allKeys.length} selected`}</p>}
      </div>
      <div data-blot-each="" className="cr-fine-tools">
        <Button aria-pressed={isRandom} onClick={toggleRandom} {...crInkChip(isRandom)}>Random</Button>
        {!isRandom&&<><Button onClick={()=>updateConfig({selectedStresses:allKeys})} {...crInkChip(false)}>All</Button><Button onClick={()=>updateConfig({selectedStresses:[]})} {...crInkChip(false)}>None</Button></>}
      </div>
    </div>
    {!isRandom&&<div data-blot-each="" className="cr-chips">
      {orderByName(allKeys,key=>tokenCase(STRESS_TYPE_MAP[key].label)).map(key=>{const d=STRESS_TYPE_MAP[key];const on=selected.includes(key);return<Button key={key} aria-pressed={on} onClick={()=>toggleStress(key)} {...crInkChip(on)} style={{...crInkChip(on).style,...IN_COLUMN}}>{d.icon&&<span aria-hidden="true">{d.icon}</span>}<span>{tokenCase(d.label)}</span></Button>;})}
    </div>}
  </div>;
}

export function NearbyResourcesPanel({config,updateConfig}){
  const route=config.tradeRouteAccess||'road';
  const isRandom   = config.nearbyResourcesRandom !== false;
  const selected   = config.nearbyResources || [];
  const resState   = config.nearbyResourcesState || {};

  // Four-state cycle: off (unselected) → allow → abundant → depleted → off
  // 'off' has no label; it is drawn light, on a dashed edge
  const _RESOURCE_STATES = ['off','allow','abundant','depleted'];
  const STATE_LABELS  = {allow:'Allow',abundant:'Abundant',depleted:'Depleted'};

  // A resource is 'off' if it's not in the selected list
  // Otherwise use the state map (defaulting to 'allow' if selected but no override)
  const getResourceState = (key) => {
    if (!activeKeys.includes(key)) return 'off';
    return resState[key] || 'allow';
  };
  const cycleResourceState = (key) => {
    if (isRandom) return;
    const cur = getResourceState(key);
    if (cur === 'off') {
      // Off → Allow: add resource to selected list
      updateConfig({ nearbyResources: [...selected, key] });
    } else if (cur === 'allow') {
      updateConfig({ nearbyResourcesState: { ...resState, [key]: 'abundant' } });
    } else if (cur === 'abundant') {
      updateConfig({ nearbyResourcesState: { ...resState, [key]: 'depleted' } });
    } else {
      // Depleted → Off: remove from selected + clear state
      const newState = { ...resState };
      delete newState[key];
      updateConfig({ nearbyResources: selected.filter(k=>k!==key), nearbyResourcesState: newState });
    }
  };
  const terrain=getResourceTerrain(route,config.terrainOverride); // PORTS 1: the terrain the resources step deals from
  const allResources=useMemo(()=>{try{return getCompatibleResources(route,terrain);}catch{return[];}},[route,terrain]);
  const compatible=allResources.filter(r=>{
    if(!r.offered&&!(terrain&&r.terrain===terrain))return false; // COHERENCE-AGREE-3: the wizard's answer (a required access counts)
    if(config.magicExists===false&&r.key==='magical_node')return false;
    // If terrain override set, show terrain-specific resources even if route-incompatible
    if(terrain&&r.terrain&&r.terrain!==terrain)return false;
    // If terrain override set, boost terrain-matching resources to the top
    return true;
  });
  // drawn by kind, each kind A to Z by the name printed; "special" holds what fits no other and stands last. The list the form writes keeps its own order.
  const byCategory=useMemo(()=>orderByGroup(allResources,{nameOf:r=>resourceDisplayName(r.key),groupOf:r=>r.category,catchAll:['special']}),[allResources]);
  const toggleRandom=()=>updateConfig(
    isRandom
      ? {nearbyResourcesRandom:false, nearbyResources:compatible.map(r=>r.key), nearbyResourcesState:{}}
      : {nearbyResourcesRandom:true,  nearbyResources:null, nearbyResourcesState:{}}
  );
  const _toggleResource = key => {
    if (isRandom) return;
    const isOn = selected.includes(key);
    if (isOn) {
      // Removing: clear from both the list and the state map
      const newState = { ...resState };
      delete newState[key];
      updateConfig({ nearbyResources: selected.filter(k=>k!==key), nearbyResourcesState: newState });
    } else {
      // Adding: enter Allow state by default
      updateConfig({ nearbyResources: [...selected, key] });
    }
  };
  const activeKeys=isRandom?allResources.map(r=>r.key):selected;
  return<div className="cr-fine">
    <div className="cr-fine-head">
      <div>
        <p className="sg-label">Nearby resources<span className="cr-aside">limited by trade route and terrain</span></p>
        {!isRandom && <p className="sg-help-line">{`${selected.filter(k=>compatible.some(r=>r.key===k)).length} of ${compatible.length} selected`}</p>}
      </div>
      <div data-blot-each="" className="cr-fine-tools">
        <Button aria-pressed={isRandom} onClick={toggleRandom} {...crInkChip(isRandom)}>Random</Button>
        {!isRandom&&<>
          <Button onClick={()=>updateConfig({nearbyResources:compatible.map(r=>r.key)})} {...crInkChip(false)}>All</Button>
          <Button onClick={()=>updateConfig({nearbyResources:[],nearbyResourcesState:{}})} {...crInkChip(false)}>None</Button>
        </>}
      </div>
    </div>
    <div>
      {byCategory.map(({label:cat,members:resources})=><div key={cat} className="cr-fine-group">
        <p className="sg-label">{resourceGroupPrinted(cat)}</p>
        <div className="cr-chips">
          {resources.map(r=>{
            // Incompatible with current route/terrain — still clickable but visually dimmed
            if(!r.offered && !selected.includes(r.key) && !isRandom) {
              const incompatTip = r.incompatibleReason||'Not compatible';
              return(
                <Button key={r.key}
                  onClick={()=>cycleResourceState(r.key)}
                  title={incompatTip}
                  {...resChip('incompatible')}>
                  {resourceDisplayName(r.key)}
                </Button>);
            }

            if (isRandom) {
              // RANDOM MODE: what the roll can deal; what the route or the terrain rules out stands dim (a route left to chance rules nothing out)
              const ruledOut = !r.offered && !(route==='random_trade' && (!terrain || r.requires));
              return(
                <Button key={r.key} disabled
                  title={ruledOut?(r.incompatibleReason||'Not available on this trade route'):'May be chosen at random'}
                  {...resChip(ruledOut?'incompatible':'random')}>
                  {resourceDisplayName(r.key)}
                </Button>);
            }

            // MANUAL MODE — single card cycles through all four states
            const st  = getResourceState(r.key);
            const isOff = st === 'off';
            const tip = isOff
              ? 'Not included'
              : st==='allow'
              ? 'Included'
              : st==='abundant'
              ? 'Abundant'
              : 'Depleted';
            return(
              <Button key={r.key} onClick={()=>cycleResourceState(r.key)} title={tip} {...resChip(st)}>
                <span>{!isOff&&st!=='allow'&&<><span className="cr-state">{STATE_LABELS[st].split(' ')[0]}</span>{' '}</>}{resourceDisplayName(r.key)}</span>
              </Button>);
          })}
        </div>
      </div>)}
      {/* Legend: each state's word drawn as its chip is (plain and light, or on the chosen blot and heavy) */}
      {!isRandom && (
        <div className="cr-key">
          <span className="cr-key-off">Not included</span>
          <span className="cr-key-on sf-blot">Included</span>
          <span className="cr-key-on sf-blot">Abundant</span>
          <span className="cr-key-on sf-blot">Depleted</span>
        </div>
      )}
    </div>
  </div>;
}

/**
 * @param {{ showFineTune?: boolean }} [props]
 *   showFineTune — render the "Fine-tune" disclosure (nearby resources +
 *     settlement stress). Default on, so existing mounts are unchanged.
 */
export default function ConfigurationPanel({ showFineTune = true } = {}){
  const sizeId=useId();
  const config = useStore(s => s.config);
  const updateConfig = useStore(s => s.updateConfig);
  // §14b — "Use custom content" toggle: only meaningful for users who can author
  // custom content and actually have some. Default ON (undefined === on).
  const canUseCustom = useStore(s => (typeof s.canUseCustomContent === 'function' ? s.canUseCustomContent() : false));
  // The SIZE gate, read from the store rather than restated: the picker draws every rung
  // and disables the ones this account may not forge (§934.34 put a thorpe behind sign-in
  // the same way a city and a metropolis already were).
  const isTierAllowed = useStore(s => (typeof s.isTierAllowed === 'function' ? s.isTierAllowed : () => true));
  // ⛔ A SIGNED-OUT VISITOR FORGES A TOWN (the owner, 2026-10-30), so the picker gives way
  // to one fixed size. Asked of the SAME selector the generation action's clamp reads, so
  // the panel and the forge cannot disagree; the action is the gate, this is the half a
  // reader sees. A store that predates the selector keeps the picker, as the layered panel does.
  const anonTown = useStore(s => (typeof s.canCustomizePreGeneration === 'function'
    ? s.canCustomizePreGeneration() !== true : false));
  const customCount = useStore(s => (typeof s.getCustomContentCount === 'function' ? s.getCustomContentCount() : 0));
  // MG-2: a settlement generated INTO a mundane realm starts from that realm's
  // premise. Pre-selection only — the control below stays sovereign.
  useRealmMagicDefault();

  const pick=key=>value=>updateConfig({[key]:value});
  const is=value=>key=>key===value;
  const boundaries=config.contentBoundaries||DEFAULT_CONTENT_BOUNDARIES;
  // ON THE SHEET: each choice is a group of its own over the whole width, one below the other, in one rule of columns
  // (`.cr-chips`, src/styles/createForms.css); a thing to write is a line under its label; what a choice opens stands
  // right under its own group (the owner's words of 2026-12-21, 23:47 to 00:01 UTC).
  return<div className="cr-found">
      <FormNameField locked={anonTown}/>
      {/* §14b — Use custom content toggle (homebrew data layer). Default ON.
          Withheld while the custom content page is closed (src/lib/underDevelopment.js);
          its stored value is left as it is, and no town draws on custom content then
          (store/settlementContentRuntime.js). */}
      {!doorClosed(DOOR.CUSTOM_CONTENT) && canUseCustom && customCount > 0 && (() => {
        const on = config.useCustomContent !== false;
        return (
          <div className="cr-groupbox">
            <div data-blot-each="" className="cr-chips">
              <Button aria-pressed={on} onClick={()=>updateConfig({useCustomContent:!on})} {...crInkChip(on)}>Use your custom content</Button>
            </div>
            <p className="sg-help-line">{customCount} item{customCount===1?'':'s'}: institutions, services, resources, trade, powers, crises and chains</p>
          </div>);
      })()}
      {/* ⛔ EVERY SIZE IS SHOWN; THE ONES THIS ACCOUNT CANNOT FORGE ARE LOCKED.
          Nothing is hidden (the owner's law), so a reader learns what an account is
          for by reading the list rather than by not seeing it. The lock is asked of
          the STORE — `isTierAllowed`, the same predicate the generation action's
          guard uses — so the choices and the gate can never disagree, and the rule
          that puts a thorpe behind sign-in (§934.34) needed no edit here: it is a
          property of the tier, answered by the one gate. The two sentinels stay
          open for every account; the post-resolution re-gate catches a roll that
          lands out of range. A SIGNED-OUT visitor sees one fixed Town instead
          (the owner, 2026-10-30), as plain words. */}
      {anonTown ? (
        <div role="group" aria-labelledby={sizeId} className="cr-groupbox">
          <p id={sizeId} className="sg-label cr-group">Size</p>
          <p data-anon-size={ANON_FORGE_SIZE} className="cr-fixed">{`${SIZE_LABEL[ANON_FORGE_SIZE]} (${popRange(ANON_FORGE_SIZE)})`}</p>
        </div>
      ) : (
        <ChoiceGroup label="Size" chosen={is(config.settType)} onPick={pick('settType')} options={[
          {value:'random',label:'Random'},
          ...SIZE_LADDER.map(key=>({value:key,label:`${SIZE_LABEL[key]} (${popRange(key)})`,closed:!isTierAllowed(key)})),
          {value:'custom',label:'Custom…'},
        ]}>
          {config.settType==='custom'&&<div className="sg-field cr-opened">
            <p className="sg-label cr-group">Population</p>
            <input type="number" aria-label="Population" min={5} value={config.population||1500} onChange={e=>updateConfig({population:Number(e.target.value)||1500})}/>
            <p className="sg-help-line">5 or more</p>
          </div>}
        </ChoiceGroup>
      )}
      <ChoiceGroup label="Trade route" options={ROUTE_CHOICES} chosen={is(config.tradeRouteAccess)} onPick={pick('tradeRouteAccess')}/>
      <ChoiceGroup label="Terrain" options={TERRAIN_CHOICES} chosen={is(config.terrainOverride||'auto')} onPick={pick('terrainOverride')}/>
      <ChoiceGroup label="Cultural tradition" options={TRADITION_CHOICES} chosen={is(config.culture||'random_culture')} onPick={pick('culture')}/>
      <ChoiceGroup label="Themes" options={THEME_CHOICES} chosen={is(config.contentProfile||'grounded')} onPick={contentProfile=>updateConfig({
        contentProfile,
        ...(contentProfile==='custom'&&!config.contentBoundaries
          ? {contentBoundaries:{...DEFAULT_CONTENT_BOUNDARIES}}
          : {}),
      })}>
        <p className="sg-help-line">Heroic leaves out hard drugs. Grim allows themes of slavery and trafficking.</p>
        {config.contentProfile==='custom'&&<div className="cr-opened">
          <ChoiceGroup label="Themes allowed" many options={BOUNDARY_CHOICES} chosen={key=>boundaries[key]===true}
            onPick={key=>updateConfig({contentBoundaries:{...boundaries,[key]:boundaries[key]!==true}})}/>
        </div>}
      </ChoiceGroup>
      <ChoiceGroup label="Age" options={AGE_CHOICES} chosen={is(config.settlementAgeMode||'auto')} onPick={pick('settlementAgeMode')}>
        {config.settlementAgeMode==='custom'&&<div className="sg-field cr-opened">
          <input type="number" aria-label="Custom years" min={0} max={5000} value={config.settlementAgeYears||0} onChange={e=>updateConfig({settlementAgeYears:Number(e.target.value)})}/>
          <p className="sg-help-line">Up to 5,000 years</p>
        </div>}
      </ChoiceGroup>
      <ChoiceGroup label="Regional threat" options={THREAT_CHOICES} chosen={is(config.monsterThreat||'random_threat')} onPick={pick('monsterThreat')}/>
      <ChoiceGroup label="Magic in the world" options={MAGIC_CHOICES} chosen={is(config.magicExists===false?'no':'yes')} onPick={answer=>{
        const noMagicNow = answer==='no';
        updateConfig({
          magicExists: !noMagicNow,
          ...(noMagicNow ? {priorityMagic:0} : {priorityMagic: Math.max(5, config.priorityMagic||50)}),
        });
      }}/>
      {/* ── Fine-tune ───────────────────────────────────────────────────────
            Nearby resources + settlement stress behind ONE "Fine-tune"
            disclosure. Priority sliders live in the Character card (mounted by
            the layered panel), where the archetype chips and sliders are one control.
            Flattened to a single level (the resource + stress panels were
            collapsibles side by side); each shows its own compact "Random"
            default until tuned. Callers can hide the whole block with
            showFineTune=false. */}
      {showFineTune && (
        <div style={{marginTop:10}}>
          <Disclosure title="Resources and crises" sheet>
            <NearbyResourcesPanel config={config} updateConfig={updateConfig}/>
            <div style={{marginTop:6}}><StressPanel config={config} updateConfig={updateConfig}/></div>
          </Disclosure>
        </div>
      )}
  </div>;
}
