/**
 * tabs/historyView.js: THE HISTORY TAB'S VIEW (LOOK WORLD A 1, 2026-12-14). What the History tab prints, read through the
 * same helpers it called before it was set in the kit's devices (HistoryTab.jsx). It computes nothing new: every value is
 * a record field, a helper's answer, or one of the tab's own inline derivations moved here UNCHANGED (the pattern of
 * proving/servicesView.js). The colours stay beside their words as the tab held them; the kit draws no colour of its own,
 * so the page reads the words alone.
 */
import { SEV_COLORS, EVENT_COLORS } from '../tabConstants';
import { EVENT_KIND_NAMES, TENSION_NAMES, eventKindOfItsName, tensionNameOf } from '../../../domain/display/historyKindNames.js';
import { withStop } from '../../../domain/display/townText.js';
import { eventHasOpenThread, timelineEntryHasOpenThread } from '../../../domain/display/historyOpenThreads.js';
import { tensionDescriptionShown } from '../../../domain/display/tensionDescriptionShown.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';

// Extended event type colors (EVENT_COLORS only covers 5 types)
// ⛔ A CATEGORY WORD NAMES THE EVENT'S OWN TEMPLATE (R3-TABS, round three's cut #1104). Each of these
// two categories draws ONE template (historyPolicyData.js): `exile_return` → occupation_legacy ("The
// Occupation", a previous occupation ended), `occupation_infiltration` → infiltration_fear ("The Purge",
// enemy agents and denunciations). They printed "Exile & Return" and "Occupation" (385 and 443 events of
// 884 births at aac79b808, every one); the event's kind is the thing itself ("Occupation", "Infiltration"), the tension's what it left (historyKindNames.js).
export const ALL_EC = {
  ...EVENT_COLORS,
  demographic: {color:'#1b1408',bg:'#faf8f4',border:'#e0d0b0',label:'Demographic'},
  exile_return: {color:'#7a4010',bg:'#faf4ec',border:'#d8c090',label:EVENT_KIND_NAMES.exile_return},
  occupation_infiltration: {color:'#3a1a6a',bg:'#f4f0fd',border:'#c0b0e0',label:EVENT_KIND_NAMES.occupation_infiltration},
};

// Tension type colors + labels
export const TENSION_META = {
  crime_wave:          {color:'#8b1a1a',label:TENSION_NAMES.crime_wave},
  economic_disparity:  {color:'#7a5010',label:TENSION_NAMES.economic_disparity},
  guild_conflict:      {color:'#8a4010',label:TENSION_NAMES.guild_conflict},
  infiltration_fear:   {color:'#3a1a6a',label:TENSION_NAMES.infiltration_fear},
  leadership_vacuum:   {color:'#5a5a1a',label:TENSION_NAMES.leadership_vacuum},
  magical_controversy: {color:'#5a2a8a',label:TENSION_NAMES.magical_controversy},
  occupation_legacy:   {color:'#1a2a5a',label:TENSION_NAMES.occupation_legacy},
  outside_debt:        {color:'#6b4010',label:TENSION_NAMES.outside_debt},
  resource_scarcity:   {color:'#7a4010',label:TENSION_NAMES.resource_scarcity},
  succession_crisis:   {color:'#8b1a1a',label:TENSION_NAMES.succession_crisis},
};

// Sort 6 (N-105 point 5): a span of years in words, "13 years ago", "1 year ago".
export function yearsAgoWords(n) { return `${n} ${Number(n) === 1 ? 'year' : 'years'} ago`; }

// Build event card text: the event's own name is the title (falling back to
// the type label), and the description renders IN FULL: it is the card's
// only body and runs at most ~117 chars, so truncation only ever hid prose.
export const eventTitle = (evt) => {
  const ec = ALL_EC[/** @type {keyof typeof ALL_EC} */ (eventKindOfItsName(evt.name, evt.type))] || ALL_EC.political;
  const name = typeof evt.name === 'string' && evt.name.trim() ? evt.name.trim() : ec.label;
  const desc = typeof evt.description === 'string' ? evt.description : '';
  return {label: ec.label, name, desc};
};

/**
 * One current tension as the row prints it (TensionRow). The table names ten tension types and the engine writes more
 * than ten (the campaign path adds `external_threat` and its siblings), so a kind the table has not styled still reads as
 * a phrase rather than as an identifier.
 * ⛔ A RANGE IS NOT A RATING (the chair's ruling, R3-TABS second seat, round three's cut #486 #487 #592 #593 #743 #744
 * #1422 #1423, the increment's #ww-466/467/468/530/531/569). A tension's record holds the template's list of severities
 * copied whole (historyGenerator.js never resolves it for a tension). Where the record holds more than one severity, NO
 * word prints: nothing is chosen for the reader, neither the worst nor the least. One severity prints its word.
 */
export function tensionOf(t, settlement) {
  const tm = TENSION_META[t.type] || {color:'#b8860b',label:tensionNameOf(t.type)||'Tension'};
  const sevArr = Array.isArray(t.severity)?t.severity:[t.severity].filter(Boolean);
  const sevWords = [...new Set(sevArr.filter(Boolean))];
  const sevOne = sevWords.length===1&&SEV_COLORS[sevWords[0]] ? sevWords[0] : null;
  const text = typeof t==='object'?writtenFor(t,'description')||tensionDescriptionShown(settlement,t)||t.issue||t.type:String(t);
  return { label: tm.label, sevOne, text };
}

/** One historical event as its card prints it (HistoryEventCard), `h` is the settlement's history. */
export function eventOf(evt, h) {
  const sev = typeof evt.severity==='string'&&evt.severity.length>2 ? evt.severity : null;
  const {label:typeLabel, name, desc} = eventTitle(evt);
  return {
    name, sentence: writtenFor(evt, 'description') ?? withStop(desc), sev,
    typeLabel: !String(name||'').toLowerCase().includes(String(typeLabel||'').toLowerCase()) ? typeLabel : null,
    open: eventHasOpenThread(evt, h),
    when: yearsAgoWords(evt.yearsAgo),
    effects: evt.lastingEffects?.length>0 ? evt.lastingEffects : null,
  };
}

/**
 * THE TIMELINE IS THE EVENTS' HEADER (chair ruling H6, 2026-10-30): every point is one of the events listed beneath it.
 * The open point is the ONE "still relevant" mark, said in its own title. The ends are "Founded" and "Now"; each point
 * sits by the town's age as the strip placed its dot; its label its years alone.
 */
export function timelineOf(h) {
  const { age, eventsTimeline = [] } = h;
  if (!(age>0&&eventsTimeline.length>0)) return null;
  const positioned = eventsTimeline.map((te,i) => ({
    ...te, i,
    open: timelineEntryHasOpenThread(te, h),
    pct: Math.min(97, Math.max(3, Math.round(((age - te.yearsAgo) / age) * 100))),
    ec: ALL_EC[te.type] || ALL_EC.political,
  })).sort((a,b) => a.pct - b.pct);
  return {
    points: positioned.map((te) => ({
      at: te.pct / 100, open: te.open, words: `${te.yearsAgo}y`,
      title: `${te.ec.label}, ${yearsAgoWords(te.yearsAgo)}${te.open?', still relevant today':''}`,
    })),
  };
}

/** ProseBlock's one paragraph (ProseBlock.jsx :: weaveBlock), the same draw. */
export function paragraphOf(lines, settlementName, tier) {
  return weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) }).paragraph || null;
}
import { writtenFor } from '../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a field stands where the page prints that field
