import LookOverview from './LookOverview.jsx';
import LookInstitutions from './LookInstitutions.jsx';
import LookEconomics from './LookEconomics.jsx';
import LookHistory from './LookHistory.jsx';
import LookPeople from './LookPeople.jsx';
import LookNotes from './LookNotes.jsx';

/**
 * samples/look/registry.jsx — the LOOK SAMPLES' entries in the sample set (samples/registry.jsx :: SAMPLES spreads them
 * after the five approved screens). Each names its stylesheets (the shared devices, then its composition's own), inlined
 * into its own fixture only: the house's devices (src/styles/organicDevices.css), the samples' apparatus, its own. Two towns each: the frozen city and thorp (samples/towns/), at desk and phone width by
 * resizing the one page.
 */
const DIR = 'src/components/organic/samples/look';
const sheets = (own) => Object.freeze(['src/styles/organicDevices.css', `${DIR}/look.css`, ...(own ? [`${DIR}/${own}`] : [])]);
const look = (id, title, own, render) => Object.freeze({ id, title, field: false, posture: 'desk', register: 'artifact', stylesheet: sheets(own), render });
const TOWN = { city: 'the city', thorp: 'the thorp' };
const both = (fn) => ['city', 'thorp'].map(fn);

export const LOOK_SAMPLES = Object.freeze([
  ...both((t) => look(`look-overview-${t}`, `Look S1 · the frame with Overview: ${TOWN[t]}`, null, () => <LookOverview townId={t} />)),
  ...both((t) => ['a', 'b', 'c'].map((f) => look(`look-institutions-${t}-${f}`, `Look S2 · Institutions, accent form ${f.toUpperCase()}: ${TOWN[t]}`,
    'look-institutions.css', () => <LookInstitutions townId={t} form={f} />))).flat(),
  ...both((t) => look(`look-economics-${t}`, `Look S3 · Economics, the owner's page: ${TOWN[t]}`, 'look-economics.css', () => <LookEconomics townId={t} state="owner" />)),
  ...both((t) => look(`look-economics-players-${t}`, `Look S3 · Economics, the players' page (stamped): ${TOWN[t]}`, 'look-economics.css', () => <LookEconomics townId={t} state="players" />)),
  ...both((t) => look(`look-history-${t}`, `Look S4 · History: ${TOWN[t]}`, 'look-history.css', () => <LookHistory townId={t} />)),
  ...both((t) => look(`look-people-${t}`, `Look S5 · People: ${TOWN[t]}`, 'look-people.css', () => <LookPeople townId={t} />)),
  ...both((t) => look(`look-notes-${t}`, `Look S6 · Notes: ${TOWN[t]}`, 'look-notes.css', () => <LookNotes townId={t} />)),
  // FOUNDATION F1 (the chair's look, L1 to L4): new pages beside the ones the owner was shown, which stay as they are.
  ...both((t) => look(`look-f1-overview-${t}`, `F1 · the frame with Overview (L4): ${TOWN[t]}`, null, () => <LookOverview townId={t} f1 />)),
  ...both((t) => look(`look-f1-economics-${t}`, `F1 · Economics, the owner's page (L1, L2): ${TOWN[t]}`, 'look-economics.css', () => <LookEconomics townId={t} state="owner" f1 />)),
  ...both((t) => look(`look-f1-history-${t}`, `F1 · History (L3): ${TOWN[t]}`, 'look-history.css', () => <LookHistory townId={t} f1 />)),
]);
