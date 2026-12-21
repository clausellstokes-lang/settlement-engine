import LookOverview from './LookOverview.jsx';
import LookInstitutions from './LookInstitutions.jsx';
import LookEconomics from './LookEconomics.jsx';
import LookHistory from './LookHistory.jsx';
import LookPeople from './LookPeople.jsx';
import LookNotes from './LookNotes.jsx';
import { SampleSheet, SampleNote } from './LookPrimitives.jsx';
import { F3Page, F3Note, headsOf, groupsOf, runsOf } from './LookSectionList.jsx';
import { OverviewPage, overviewOf } from './LookOverview.jsx';
import { PeoplePage, peopleOf } from './LookPeople.jsx';
import { InstitutionsPage, institutionsOf, statusesOf } from './LookInstitutions.jsx';
import { TOWNS, nodeOf, ownRuns } from './townWords.js';
import { headIn } from '../../../../design/organic/deviceChoices.js';
import { renderToStaticMarkup } from 'react-dom/server';
import { VoicesAudience } from '../../../primitives/CardVoice.jsx';
// THE PROVING TWIN (F2): this registry is the one file outside src/components/organic/proving/ that may import from it (the
// mount walker's PROVING TWIN arm); the F2 pages render the ledger itself from the frozen records (samples/towns/*.ledger.json).
import EconomicsLedger, { LEDGER_HEADS } from '../../../new/tabs/EconomicsTab.jsx';
import cityLedger from '../towns/city.ledger.json';
import thorpLedger from '../towns/thorp.ledger.json';

/**
 * samples/look/registry.jsx — the LOOK SAMPLES' entries in the sample set (samples/registry.jsx :: SAMPLES spreads them
 * after the five approved screens). Each names its stylesheets (the shared devices, then its composition's own), inlined
 * into its own fixture only: the house's devices (src/styles/organicDevices.css), the samples' apparatus, its own. Two towns each: the frozen city and thorp (samples/towns/), at desk and phone width by
 * resizing the one page.
 */
const DIR = 'src/components/organic/samples/look';
const sheets = (own) => Object.freeze(['src/styles/organicDevices.css', `${DIR}/look.css`, ...[own || []].flat().map((f) => `${DIR}/${f}`)]);
// ORDER 3 (the one voice): a page that prints a card's quote takes its one sheet after its own; a page that prints none
// (the thorp's) takes nothing more, so its bytes stay as they were.
const VOICED = (own) => ({ own, voiced: true });
// ORDER 1 ("no note on the page", the owner, 2026-12-06): a look page carries no note above the dossier. The note's words,
// unchanged, are the sample's entry in the samples' index (tests/design/organicSamples.test.js :: buildIndex renders `note`).
// `draw(part)` is the composition: part 'note' returns only the note; no part returns the page without it.
const look = (id, title, own, draw) => {
  const voiced = own?.voiced && renderToStaticMarkup(draw()).includes('data-look-voice');
  return Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
    stylesheet: sheets(own?.voiced ? [own.own, ...(voiced ? ['look-voice.css'] : [])] : own), render: () => draw(), note: () => draw('note') });
};
const TOWN = { city: 'the city', thorp: 'the thorp' };
const both = (fn) => ['city', 'thorp'].map(fn);

const LEDGER_TOWNS = { city: cityLedger, thorp: thorpLedger };
const LEDGER_PROPS = { owner: { publicDossier: false, playerView: false, voices: 'owner' }, players: { publicDossier: true, playerView: true, voices: 'reader' } };
/** An F2 page: the proving ledger as the dossier would draw it, with the sample's one note on what it changes, for the chair. */
function F2Page({ townId, state, part }) {
  const rec = LEDGER_TOWNS[townId].states[state];
  const name = LEDGER_TOWNS[townId].states.owner.name;
  const { voices, ...props } = LEDGER_PROPS[state];
  const note = (
    <SampleNote title={`F2 · the proving Economics ledger · ${name} (${townId}) · ${state === 'owner' ? 'the owner’s page' : 'the players’ page (stamped, at rest)'} · unrouted`}>
      <p>The ledger itself (src/components/organic/proving/EconomicsLedger.jsx), rendered from the town’s frozen record, first paint: a fold is open where the live section opens. Its words are the live tab’s less the named list in its guard (tests/ui/economicsLedgerProves.test.jsx): the fold arrows; the “%” once in the account’s head; the “*” on the imports the terrain cannot produce; the heads in sentence case; “† re-exported transit goods” for “Blue = re-exported transit goods”; the shadow share stated once; and (the chair’s MIRROR ROWS) no tick or ring beside a status word, no two-headed arrow before “Trade with neighbours”, a comma for the hyphen in “Contributes to …, N% of income”, the goods produced locally each with a capital first letter and the rest as the catalogue has it; and (the chair’s F2 SHOWN) Food security’s labels in sentence case with no colon, its unit once in the account’s head, no “+”. No total is printed under the shares.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`F2 S3 ${townId} ${state}`}>
      <VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
        <EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...props} />
      </VoicesAudience>
    </SampleSheet>
  );
}
/**
 * An F3 page (the section list): the tab's page is rendered first, as its own look page renders it, and the F3 page is built
 * round that markup, so the list reads the heads the page prints (R2) and the column is those very bytes. Economics is the
 * F2 ledger (its heads' names are the ledger's own, LEDGER_HEADS, in the device's case); Overview is S1's page.
 */
function ledgerOf(townId, state) {
  const rec = LEDGER_TOWNS[townId].states[state];
  const { voices, ...props } = LEDGER_PROPS[state];
  return (
    <VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
      <EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...props} />
    </VoicesAudience>
  );
}
const LEDGER_NAMES = Object.freeze(Object.fromEntries(Object.entries(LEDGER_HEADS).map(([id, n]) => [id, headIn(n)])));
const F3_TABS = {
  economics: { group: 'systems', column: (townId, state) => renderToStaticMarkup(ledgerOf(townId, state)), names: LEDGER_NAMES },
  overview: { group: 'summary', column: (townId) => renderToStaticMarkup(<OverviewPage o={overviewOf(TOWNS[townId].printed.overview.ownerTree)} />), names: null },
  // UNIT 4 (the chair, 2026-12-06): People prints one head and its groups; where it prints four or more, the list takes them.
  npcs: { group: 'world', column: (townId) => renderToStaticMarkup(<PeoplePage t={peopleOf(TOWNS[townId].printed.people.ownerTree)}
    name={ownRuns(nodeOf(TOWNS[townId].printed.overview.ownerTree, 'overview-identity-row'))[0]?.[0] || townId} />), names: null, sheets: ['look-people.css'] },
  // UNIT 7 (the chair, ruled (a), 2026-12-06): Institutions prints no head; where it holds four or more categories and twelve
  // or more houses, the list takes its category runs and the fabric's label. Form B, the device's default accent.
  // SECTION LIST 3, unit 2 (the chair's, for the owner's veto): within a run only its first house prints the category (`once`).
  institutions: { group: 'systems', column: (townId) => { const t = institutionsOf(TOWNS[townId].printed.institutions.ownerTree);
    return renderToStaticMarkup(<InstitutionsPage town={TOWNS[townId]} t={t} form="b" statuses={statusesOf(t)} once />); }, names: null, sheets: ['look-institutions.css'] },
};
const f3 = (id, title, tab, townId, state) => {
  const t = F3_TABS[tab];
  const column = () => t.column(townId, state);
  return Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
    stylesheet: Object.freeze([...sheets(t.sheets || null), ...(tab === 'economics' ? ['src/styles/organicEconomicsLedger.css'] : []),
      ...(column().includes('data-look-voice') ? [`${DIR}/look-voice.css`] : []), `${DIR}/look-f3.css`]),
    render: () => <F3Page townId={townId} title={`F3 ${tab} ${townId} ${state}`} tab={tab} group={t.group} columnHtml={column()} names={t.names} />,
    note: () => <F3Note townId={townId} state={state} name={TOWNS[townId].record.name} tab={TOWNS[townId].frame.labels[tab]} heads={headsOf(column()).length} groups={groupsOf(column()).length} runs={tab === 'institutions' ? runsOf(column()) : null} /> });
};
const f2 = (id, title, townId, state) => Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
  stylesheet: Object.freeze([...sheets(null), 'src/styles/organicEconomicsLedger.css']), render: () => <F2Page townId={townId} state={state} />,
  note: () => <F2Page townId={townId} state={state} part="note" /> });

export const LOOK_SAMPLES = Object.freeze([
  ...both((t) => look(`look-overview-${t}`, `Look S1 · the frame with Overview: ${TOWN[t]}`, null, (part) => <LookOverview townId={t} part={part} />)),
  ...both((t) => ['a', 'b', 'c'].map((f) => look(`look-institutions-${t}-${f}`, `Look S2 · Institutions, accent form ${f.toUpperCase()}: ${TOWN[t]}`,
    VOICED('look-institutions.css'), (part) => <LookInstitutions townId={t} form={f} part={part} />))).flat(),
  ...both((t) => look(`look-economics-${t}`, `Look S3 · Economics, the owner's page: ${TOWN[t]}`, 'look-economics.css', (part) => <LookEconomics townId={t} state="owner" part={part} />)),
  ...both((t) => look(`look-economics-players-${t}`, `Look S3 · Economics, the players' page (stamped): ${TOWN[t]}`, 'look-economics.css', (part) => <LookEconomics townId={t} state="players" part={part} />)),
  ...both((t) => look(`look-history-${t}`, `Look S4 · History: ${TOWN[t]}`, VOICED('look-history.css'), (part) => <LookHistory townId={t} part={part} />)),
  ...both((t) => look(`look-people-${t}`, `Look S5 · People: ${TOWN[t]}`, VOICED('look-people.css'), (part) => <LookPeople townId={t} part={part} />)),
  ...both((t) => look(`look-notes-${t}`, `Look S6 · Notes: ${TOWN[t]}`, 'look-notes.css', (part) => <LookNotes townId={t} part={part} />)),
  // FOUNDATION F1 (the chair's look, L1 to L4): new pages beside the ones the owner was shown, which stay as they are.
  ...both((t) => look(`look-f1-overview-${t}`, `F1 · the frame with Overview (L4): ${TOWN[t]}`, null, (part) => <LookOverview townId={t} f1 part={part} />)),
  ...both((t) => look(`look-f1-economics-${t}`, `F1 · Economics, the owner's page (L1, L2): ${TOWN[t]}`, 'look-economics.css', (part) => <LookEconomics townId={t} state="owner" f1 part={part} />)),
  ...both((t) => look(`look-f1-history-${t}`, `F1 · History (L3): ${TOWN[t]}`, VOICED('look-history.css'), (part) => <LookHistory townId={t} f1 part={part} />)),
  // F2 (the proving Economics tab): the ledger itself, unrouted, on the frozen record of each town in each page state.
  ...both((t) => f2(`look-f2-economics-${t}`, `F2 · Economics, the proving ledger, the owner's page: ${TOWN[t]}`, t, 'owner')),
  ...both((t) => f2(`look-f2-economics-players-${t}`, `F2 · Economics, the proving ledger, the players' page (stamped): ${TOWN[t]}`, t, 'players')),
  // F3 (the section list, its second cut, 2026-12-06): each tab's page in the frame, with the list of its heads where it
  // prints four or more (R9): Economics (the F2 ledger) and Overview (S1's page); the thorp's Economics prints three.
  f3('look-f3-economics-city', 'F3 · Economics with the section list, the owner\'s page: the city', 'economics', 'city', 'owner'),
  f3('look-f3-economics-thorp', 'F3 · Economics, three heads and so no list, the owner\'s page: the thorp', 'economics', 'thorp', 'owner'),
  f3('look-f3-economics-players-city', 'F3 · Economics with the section list, the players\' page (stamped): the city', 'economics', 'city', 'players'),
  ...both((t) => f3(`look-f3-overview-${t}`, `F3 · Overview with the section list, the owner's page: ${TOWN[t]}`, 'overview', t, 'owner')),
  ...both((t) => f3(`look-f3-people-${t}`, `F3 · People, the list of its groups, the owner's page: ${TOWN[t]}`, 'npcs', t, 'owner')),
  ...both((t) => f3(`look-f3-institutions-${t}`, `F3 · Institutions, the list of its category runs, the owner's page: ${TOWN[t]}`, 'institutions', t, 'owner')),
  // LOOK HOUSES 1 (lane/dossier-look-houses-2026-12-11): the proving Institutions tab, unrouted, on the frozen record of
  // each town in each page state (samples/towns/*.houses.json); the function and its imports close this file.
  ...both((t) => houses(`look-houses-institutions-${t}`, `Houses · Institutions, the proving roll, the owner's page: ${TOWN[t]}`, t, 'owner')),
  ...both((t) => houses(`look-houses-institutions-players-${t}`, `Houses · Institutions, the proving roll, the players' page (stamped): ${TOWN[t]}`, t, 'players')),
  // LOOK HOUSES 5 (unit 2 (c)): the proving Services bill, unrouted, on the same frozen records, both audiences
  ...both((t) => houses(`look-houses-services-${t}`, `Houses · Services, the proving bill, the owner's page: ${TOWN[t]}`, t, 'owner', 'services')),
  ...both((t) => houses(`look-houses-services-players-${t}`, `Houses · Services, the proving bill, the players' page (stamped): ${TOWN[t]}`, t, 'players', 'services')),
  // LOOK HOUSES 9 (unit P3): the proving Power register, unrouted, on the same frozen records, both audiences
  ...both((t) => houses(`look-houses-power-${t}`, `Houses · Power, the proving register, the owner's page: ${TOWN[t]}`, t, 'owner', 'power')),
  ...both((t) => houses(`look-houses-power-players-${t}`, `Houses · Power, the proving register, the players' page (stamped): ${TOWN[t]}`, t, 'players', 'power')),
  // LOOK PEOPLE 3 (lane/dossier-look-people-2026-12-12): the proving People roll, unrouted, on the people's own frozen record
  // of each town in each page state (samples/towns/*.people.json); the function and its imports close this file.
  ...both((t) => people(`look-people-roll-${t}`, `People · the proving roll, the owner's page: ${TOWN[t]}`, t, 'owner')),
  ...both((t) => people(`look-people-roll-players-${t}`, `People · the proving roll, the players' page (stamped): ${TOWN[t]}`, t, 'players')),
  // LOOK FRAME 2 (lane/dossier-look-frame-2026-12-11), B1: the owner's rail on the owner's saved dossier (E-48 points 6, 7);
  // amended by LOOK FRAME 3 to E-52 point 2 and E-54 points 1 and 2 (the rail open as ruled; shut, the owner's ribbon, which the chair draws: until then a control of no drawn form). The
  // function and its imports close this file.
  rail('look-frame-rail-under-city', 'The frame · the owner\'s rail, open, the actions under the list: the city', 'city', false),
  rail('look-frame-rail-ribbon-city', 'The frame · the owner\'s rail, shut (the ribbon to come): the city', 'city', true),
  rail('look-frame-rail-under-thorp', 'The frame · the owner\'s rail, open, a tab with no list: the thorp', 'thorp', false),
  rail('look-frame-rail-ribbon-thorp', 'The frame · the owner\'s rail, shut, a tab with no list (the ribbon to come): the thorp', 'thorp', true),
  rail('look-frame-rail-draft-city', 'The frame · the rail on the wizard\'s draft, open: the city', 'city', false, 'draft'),
  rail('look-frame-rail-narrated-city', 'The frame · the owner\'s bar on a narrated town: the selection of two, the band: the city', 'city', false, 'narrated'),
  // LOOK FRAME 7, unit M3: two states the registry lacked, each the live part mounted.
  rail('look-frame-rail-edit-city', 'The frame · the owner\'s rail in edit mode: the city', 'city', false, 'edit'),
  rail('look-frame-rail-running-city', 'The frame · the owner\'s rail, a first narration running: the city', 'city', false, 'running'),
  // B2: the bar's read-only form, under the Gallery's head and the players' link's, the players' Economics page.
  bar('look-frame-bar-gallery-city', 'B2 · the read-only bar on the Gallery, the title the town\'s name: the city', 'city', 'gallery'),
  bar('look-frame-bar-gallery-titled-city', 'B2 · the read-only bar on the Gallery, a listing titled apart from the town: the city', 'city', 'gallery', { titled: true }),
  bar('look-frame-bar-gallery-thorp', 'B2 · the read-only bar on the Gallery: the thorp', 'thorp', 'gallery'),
  bar('look-frame-bar-players-city', 'B2 · the read-only bar on the players\' link: the city', 'city', 'players'),
  bar('look-frame-bar-players-shut-city', 'B2 · the read-only bar on the players\' link, the rail shut (the ribbon to come): the city', 'city', 'players', { shut: true }),
  bar('look-frame-bar-players-thorp', 'B2 · the read-only bar on the players\' link: the thorp', 'thorp', 'players'),
]);

// ── LOOK HOUSES 1 (lane/dossier-look-houses-2026-12-11): the houses' sample pages. This registry is the one file outside the
// proving directory that may import from it (the mount walker's PROVING TWIN arm). Declarations hoist, so the entries above
// may name them. ──
import InstitutionsRoll from '../../../new/tabs/InstitutionsTab.jsx';
import cityHouses from '../towns/city.houses.json';
import thorpHouses from '../towns/thorp.houses.json';

// LOOK HOUSES 5 (unit 2 (c)): every houses page is drawn with the town's names resolved as the app resolves them (the
// dossier's entity index provided around the twin, as OutputContainer provides it), so a page draws a link wherever the
// app draws one. The tabs the index is handed are the houses' guards' (tests/ui/servicesBillProves.test.jsx :: TABS).
import ServicesBill from '../../../new/tabs/ServicesTab.jsx';
import { DossierEntityContext } from '../../../dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../../dossier/useNavigateToEntity.js';
// LOOK HOUSES 9 (unit P3): the Power register mounted as the host mounts the live Power tab (OutputContainer: the record's
// power structure, no narrative note; a sample town belongs to no world, so no world state).
import PowerRegister from '../../../new/tabs/PowerTab.jsx'; // the Power tab since TABS SWITCH F 1; its markup here unchanged
export const HOUSES_TABS = Object.freeze([{ id: 'institutions' }, { id: 'services' }, { id: 'npcs' }, { id: 'power' }, { id: 'overview' }]);
/** The dossier's entity index around a twin, as the app provides it. */
export function HousesAsTheApp({ settlement, viewer, children }) {
  const value = useDossierEntityNav(settlement, () => {}, HOUSES_TABS, viewer);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}
const HOUSES_NOTE = {
  institutions: (townId) => <p>The roll itself (src/components/organic/proving/InstitutionsRoll.jsx), rendered from the town’s frozen record (samples/towns/{townId}.houses.json), first paint, with the town’s names resolved as the app resolves them. Its words are the live Institutions tab’s less the named list in its guard (tests/ui/institutionsRollProves.test.jsx): within a run, only the first house prints its category. The sample tool renders without the voices module, so no card’s quote prints here; the roll prints the live card’s quote in the app.</p>,
  power: (townId) => <p>The register itself (src/components/organic/proving/PowerRegister.jsx), rendered from the town’s frozen record (samples/towns/{townId}.houses.json), mounted as the host mounts the live Power tab (the record’s power structure, no narrative note, no world: a sample town belongs to none), first paint, with the town’s names resolved as the app resolves them. Its lists stand in the owner’s order; its words are the live Power tab’s less the named list in its guard (tests/ui/powerRegisterProves.test.jsx).</p>,
  services: (townId) => <p>The bill itself (src/components/organic/proving/ServicesBill.jsx), rendered from the town’s frozen record (samples/towns/{townId}.houses.json), mounted as the host mounts the live Services tab (the record’s stored services, no narrative note), first paint, with the town’s names resolved as the app resolves them. Its words are the live Services tab’s less the named list in its guard (tests/ui/servicesBillProves.test.jsx): the folds’ arrows, whose marker the sheet draws.</p>,
};

/** A houses page: a proving twin of the houses as the dossier would draw it, with the sample's one note, for the chair. */
function HousesPage({ townId, state, part, tab = 'institutions' }) {
  const rec = { city: cityHouses, thorp: thorpHouses }[townId].states[state];
  const { voices, ...props } = LEDGER_PROPS[state];
  const twin = { services: 'the proving Services bill', power: 'the proving Power register' }[tab] || 'the proving Institutions roll';
  const note = (
    <SampleNote title={`Houses · ${twin} · ${rec.name} (${townId}) · ${state === 'owner' ? 'the owner’s page' : 'the players’ page (stamped, at rest)'} · unrouted`}>
      {HOUSES_NOTE[tab](townId)}
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`Houses ${tab} ${townId} ${state}`}>
      <VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
        <HousesAsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>
          {tab === 'services'
            ? <ServicesBill services={rec.availableServices} settlement={rec} narrativeNote={null} {...props} />
            : tab === 'power'
              ? <PowerRegister powerStructure={rec.powerStructure} settlement={rec} narrativeNote={null} worldState={null} {...props} />
              : <InstitutionsRoll settlement={rec} {...props} />}
        </HousesAsTheApp>
      </VoicesAudience>
    </SampleSheet>
  );
}
function houses(id, title, townId, state, tab = 'institutions') {
  const own = { services: 'src/styles/organicServicesBill.css', power: 'src/styles/organicPowerRegister.css' }[tab] || 'src/styles/organicInstitutionsRoll.css';
  return Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
    stylesheet: Object.freeze([...sheets(null), own]), render: () => <HousesPage townId={townId} state={state} tab={tab} />,
    note: () => <HousesPage townId={townId} state={state} tab={tab} part="note" /> });
}

// ── LOOK PEOPLE 3 (lane/dossier-look-people-2026-12-12): the people's sample pages, on the people's own frozen towns (the
// owner's record, and the record a players' host hands its page at rest). A card reads the record its page is handed and
// nothing else; on a players' page a card prints no ties. ──
import PeopleRoll from '../../../new/tabs/NPCsTab.jsx';
import cityPeople from '../towns/city.people.json';
import thorpPeople from '../towns/thorp.people.json';

/**
 * What the host hands the People tab on each page (OutputContainer.jsx :: case 'npcs'), as the people's guard's host hands
 * it: the owner's own saved dossier may author and pin; a players' page is read-only. No person is pinned on a page at rest.
 */
const noop = () => {};
export const PEOPLE_HOSTS = Object.freeze({
  owner: Object.freeze({ onRerollNPCs: noop, pinnedIds: new Set(), onTogglePin: noop, canAuthorNpc: true, saveId: 'look-people-save',
    playerView: false, publicDossier: false, voices: 'owner' }),
  players: Object.freeze({ onRerollNPCs: null, pinnedIds: new Set(), onTogglePin: null, canAuthorNpc: false, saveId: null,
    playerView: true, publicDossier: true, voices: 'reader' }),
});

/** A people page: the proving People roll as the dossier would draw it, with the sample's one note, for the chair. */
function PeopleRollPage({ townId, state, part }) {
  const rec = { city: cityPeople, thorp: thorpPeople }[townId].states[state];
  const { voices, ...host } = PEOPLE_HOSTS[state];
  const note = (
    <SampleNote title={`People · the proving People roll · ${rec.name} (${townId}) · ${state === 'owner' ? 'the owner’s page' : 'the players’ page (stamped, at rest)'} · unrouted`}>
      <p>The roll itself (src/components/organic/proving/PeopleRoll.jsx), rendered from the town’s frozen record (samples/towns/{townId}.people.json), first paint, every card shut, with the town’s names resolved as the app resolves them, mounted as the host mounts the live People tab. Its words are the live People tab’s less the named list in its guard (tests/ui/peopleRollProves.test.jsx). The sample tool renders without the voices module, so no card’s quote prints here; the roll prints the live card’s quote in the app.</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`People ${townId} ${state}`}>
      <VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
        <HousesAsTheApp settlement={rec} viewer={{ playerView: host.playerView, publicDossier: host.publicDossier }}>
          <PeopleRoll npcs={rec.npcs} settlement={rec} narrativeNote={null} {...host} />
        </HousesAsTheApp>
      </VoicesAudience>
    </SampleSheet>
  );
}
function people(id, title, townId, state) {
  return Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
    stylesheet: Object.freeze([...sheets(null), 'src/styles/organicPeopleRoll.css']), render: () => <PeopleRollPage townId={townId} state={state} />,
    note: () => <PeopleRollPage townId={townId} state={state} part="note" /> });
}

// ── LOOK FRAME 2 (lane/dossier-look-frame-2026-12-11): the frame's sample pages, B1, the owner's rail. One tab's page
// (Institutions, as the F3 pages render it) under the frame, the owner's saved dossier, its bar's facts read from the
// town's frozen record as the live header row reads them. Declarations hoist, so the entries above may name them. ──
import { RailPage, RailNote, BarNote, DRAFT_ACTIONS, NARRATED_ACTIONS } from './LookRail.jsx';
import { formatDate } from '../../../gallery/galleryUtils.js';
import { resolveSettlementTerrain } from '../../../../domain/resolveTerrain.js';
import { TIER_LABELS } from '../../../new/design';
import { formatCount } from '../../../../domain/formatNumber.js';
import { displayLabel } from '../../../../domain/display/humanizeEngineTokens.js';
import { threatDisplay, isCalmThreat } from '../../../map/settlementThreat.js';
// LOOK FRAME 7, unit M3: the rail pages mount the live part (the frame's own helper, imported here alone).
import { mountRail, HERO_HANDLERS } from './LookRailMount.jsx';
import { ROTATING_AI_PROGRESS } from '../../../../store/aiRequestLifecycle.js';
import { getAiCost } from '../../../../config/pricing.js';

/** M3 · the part's props and the store's state for an owner's rail page, as the hero would hand them on the owner's saved dossier. */
function ownerRail(townId, face, shut, column) {
  const record = TOWNS[townId].record;
  const edit = face === 'edit';
  const running = face === 'running';
  return mountRail({
    props: { name: TOWNS[townId].frame.labels.institutions, names: null, settlement: record, save: { id: 'look-sample', aiData: {} },
      handlers: HERO_HANDLERS, simulated: false, canEdit: true, galleryPublished: false, editMode: edit, aiLoading: running,
      aiRegenerating: false, displayProgress: running ? ROTATING_AI_PROGRESS[0] : null, narrativeEnabled: edit, isConfigured: edit,
      getCost: edit ? (kind) => getAiCost(kind) : null },
    columnHtml: column,
    // a Cartographer owner's saved draft, never narrated but on the narrated page, before launch (the samples' page state)
    store: { phase: 'draft', eventLog: [], aiSettlement: face === 'narrated' ? record : null, aiDailyLife: null, aiLoading: running,
      aiRegenerating: false, dossierEntitlements: {} },
    tier: 'premium',
    // the owner's shut rail: the device remembers it, so the key is seeded before the mount
    key: shut ? 'shut' : null,
  });
}
/** M3 · a visitor's rail (no save: the list alone); shut by a press of "Hide", which no key remembers on a visitor's page. */
function visitorRail(townId, names, shut, column) {
  return mountRail({
    props: { name: TOWNS[townId].frame.labels.economics, names, settlement: TOWNS[townId].record, save: null, handlers: null },
    columnHtml: column,
    store: { phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, aiLoading: false, aiRegenerating: false, dossierEntitlements: {} },
    tier: 'anonymous',
    pressHide: shut,
  });
}

/** The bar's facts as DossierHeaderRow.jsx prints them (the owner's face), or as the wizard's toolbar does (the draft). */
function barOf(townId, face) {
  const r = TOWNS[townId].record;
  if (face === 'draft') return { name: r.name, particulars: [r.tier, `Pop. ${formatCount(r.population)}`], draft: true };
  const t = r.config?.monsterThreat;
  const stress = Array.isArray(r.stress) ? r.stress[0] : r.stress;
  return { name: r.name, particulars: [TIER_LABELS[r.tier] || r.tier, `${formatCount(r.population)} pop.`, ...(r.config?.tradeRouteAccess ? [displayLabel('tradeRouteAccess', r.config.tradeRouteAccess)] : [])],
    threat: t && !isCalmThreat(t) ? (threatDisplay(t)?.label || t) : null, stress: stress?.label || null,
    // R4: the owner's saved dossier is a saved draft ('saved' on the live spine); the narrated page adds the selection.
    stage: 'saved', narrated: face === 'narrated' };
}
function rail(id, title, townId, shut, face = 'owner') {
  const t = F3_TABS.institutions;
  const column = () => t.column(townId, 'owner');
  const extra = face === 'draft' ? { actions: DRAFT_ACTIONS } : face === 'narrated' ? { actions: NARRATED_ACTIONS } : {};
  return Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
    // LOOK FRAME 5, unit M2: the owner's bar is the live part's (organic/DossierBar.jsx), its sheet with it; the draft's is not
    stylesheet: Object.freeze([...sheets(t.sheets), ...(column().includes('data-look-voice') ? [`${DIR}/look-voice.css`] : []), `${DIR}/look-f3.css`, `${DIR}/look-rail.css`,
      ...(face === 'draft' ? [] : ['src/components/organic/dossierBar.css', 'src/components/organic/sectionList.css', 'src/components/organic/dossierRail.css'])]),
    render: () => <RailPage townId={townId} title={`Frame rail ${townId} ${shut ? 'shut' : 'open'} ${face}`} tab="institutions" group={t.group} columnHtml={column()}
      record={barOf(townId, face === 'draft' ? 'draft' : face === 'narrated' ? 'narrated' : 'owner')} shut={shut} {...extra}
      railHtml={face === 'draft' ? null : ownerRail(townId, face, shut, column())} />,
    note: () => <RailNote townId={townId} name={TOWNS[townId].record.name} tab={TOWNS[townId].frame.labels.institutions} columnHtml={column()}
      shut={shut} face={face} /> });
}

/**
 * B2 · THE HOSTS' HEADS as they print them today: the Gallery's title (the listing's title where its maker gave one, else
 * the town's name), its line of particulars (`GalleryDetail.jsx :: meta`, capitalised as it draws it) and its words where
 * no description was added; the players' link's title and its line (`PartyLinkView.jsx`). The listing's title, the author
 * and the date are the app's fixed data (`e2e/support/pageProof.js :: stubGalleryBackend`).
 */
// The Gallery's terrain word (`resolveSettlementTerrain`) for each town, read on the towns born whole at this tip on their
// fixture seeds (LOOK FRAME 2's STATE): the frozen record keeps no terrain field, so the word is carried here.
function terrainOf(townId) { return { city: 'forest', thorp: 'coastal' }[townId]; }
function cap(w) { return String(w).replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()); }
function hostOf(townId, face, titled) {
  const r = TOWNS[townId].record;
  if (face === 'players') return { title: r.name, words: 'Shared with the players by A game master. This link is private; the settlement is not listed in the gallery through it.' };
  // R5 (c) (E-54 point 4 (d)): with the look's bar under it the tier and the population are the bar's; the listing's line
  // keeps what the bar does not say, the terrain and the day it was shared, in the host's own words and case.
  const meta = [resolveSettlementTerrain(r) || terrainOf(townId), `shared ${formatDate('2026-11-01T10:00:00Z')}`].filter(Boolean).map(cap);
  return { title: titled ? 'Dunham' : r.name, line: meta.join(' / '), words: 'No public creator description was added.' };
}
function bar(id, title, townId, face, { seal = true, titled = false, shut = false } = {}) {
  const t = F3_TABS.economics;
  const column = () => t.column(townId, 'players');
  const host = hostOf(townId, face, titled);
  return Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact',
    stylesheet: Object.freeze([...sheets(null), 'src/styles/organicEconomicsLedger.css', ...(column().includes('data-look-voice') ? [`${DIR}/look-voice.css`] : []), `${DIR}/look-f3.css`, `${DIR}/look-rail.css`, 'src/components/organic/dossierBar.css',
      'src/components/organic/sectionList.css', 'src/components/organic/dossierRail.css']),
    render: () => <RailPage townId={townId} title={`B2 bar ${townId} ${face}${titled ? ' titled' : ''}${seal ? '' : ' noseal'}${shut ? ' shut' : ''}`} tab="economics" group={t.group}
      columnHtml={column()} names={t.names} actions={[]} shut={shut} host={host} railHtml={visitorRail(townId, t.names, shut, column())} />,
    note: () => <BarNote townId={townId} name={TOWNS[townId].record.name} tab={TOWNS[townId].frame.labels.economics} face={face} host={host} shut={shut} /> });
}
