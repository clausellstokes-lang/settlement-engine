/**
 * components/primitives/CardVoice.jsx — THE ONE QUOTE SLOT OF A CARD (S-G1; the owner's fifth message: "all quotes are
 * added to cards and not between them or making new cards"; the chair's rulings E28 on VOICES-CARDS' F).
 *
 *   <CardVoice kind="institution" id={institutionCardId(inst)} />     (the ids: `domain/voices/cardIds.js`)
 *
 * One italic line in quotation marks and, on its own line, its byline "<Name>, <role>" (R3-8: no dash), styled here alone,
 * the same on every card and every tab. It RENDERS NOTHING when the card is silent (no reserved height: the NPCs tab's
 * collapsed rows do not grow), when the page is a reader's, and until the lines have loaded.
 *
 * THE AUDIENCE (ruling 12; the chair's order of 2026-12-25): `VoicesAudience` (below) is provided ONCE, by the dossier's
 * container, from its own flags: 'owner' on the maker's own page and on a page its maker shared WITH ITS SECRETS SHOWN,
 * which reads the record as it is served; 'reader' on every other shared page, on a private link and in the player view.
 * Its DEFAULT IS 'reader': a card mounted anywhere else speaks to no one (fail-closed).
 *
 * THE LIAR (ruling 11): where the audience is the owner's the liar's quote carries a small DM mark and the DM's "in truth" note, in the
 * dossier's owner-only style (`data-layer="dm"`). A surface that cannot show the mark safely passes `dm={false}` and the
 * liar's card shows nothing.
 *
 * LAZY (the first paint must not carry the lines): the plan and its lines are one dynamic import, made when the first
 * owner's card mounts; `tests/build/voicesLinesLazy.test.js` holds the eager graph clear of them.
 * @enforced-by tests/components/CardVoice.test.jsx
 */
import { MentionText } from '../ProseParagraph.jsx';
import { OFF_THE_RECORD } from '../../copy/offTheRecord.js';
import { townPrinted } from '../../domain/display/townPrinted.js';
import { createContext, useContext, useEffect, useState } from 'react';
import { loadOnce } from '../../lib/loadOnce.js';

/** @typedef {{ audience: string, settlement?: unknown, customTraditions?: unknown, shared?: boolean }} VoicesAudienceValue `shared`: the page is one its maker shared: nobody whispers a rumour there */
/** THE AUDIENCE OF A PAGE'S VOICES: 'owner' alone hears them (the maker, and whoever the maker shows the secrets to). Default: a reader (fail-closed). */
export const VoicesAudienceContext = createContext(/** @type {VoicesAudienceValue} */ ({ audience: 'reader' }));
/** The dossier's provider. @param {{ value: VoicesAudienceValue, children?: import('react').ReactNode }} props */
export function VoicesAudience({ value, children }) {
  return <VoicesAudienceContext.Provider value={value}>{children}</VoicesAudienceContext.Provider>;
}

/** @typedef {typeof import('../../domain/voices/voicePlan.js')} VoicesModule */
/** @type {VoicesModule | null} */ let loaded = null;
export const loadVoices = loadOnce(() => import('../../domain/voices/voicePlan.js').then((m) => { loaded = m; return m; }));

/** The plan module if it is here already, for whoever reads the sayings outside a card (townPages/saidOnPages.js). @returns {VoicesModule | null} */
export const voicesReady = () => loaded;
/** The plan module, once loaded (null before; loading begins when `active`). @param {boolean} active */
export function useVoicesModule(active) {
  const [mod, setMod] = useState(/** @type {VoicesModule | null} */ (loaded));
  useEffect(() => {
    if (!active || mod) return undefined;
    let live = true;
    loadVoices().then((m) => { if (live) setMod(m); }, () => { /* the page stands without its voices */ });
    return () => { live = false; };
  }, [active, mod]);
  return mod;
}

/**
 * THE NEW LOOK (LOOK PANELS 3, unit 2; T-45 point 1 (b)): the slot draws as the look's sample draws a card's quote
 * (`organic/samples/look/look-voice.css`): the site's serif, italic, at the kit's detail size (`--oc-type-uiL`, a clamp the
 * same at every width and above every tab's floor of writing) in the page's body ink; the byline upright in the secondary
 * ink at the same size; what the speaker hides with no stripe, in the clerk's words off the record. Inline rules
 * reading the root's variables (`organicVars.css`): no sheet is added. Pinned in tests/components/lookPanelsCardVoice.test.jsx.
 */
const VOICE = Object.freeze({ marginTop: '0.35rem', fontFamily: "'Lora', 'Crimson Text', Georgia, serif", fontSize: 'var(--oc-type-uiL)', lineHeight: 1.5, color: 'var(--oc-ink-body)' });
const UPRIGHT = Object.freeze({ fontStyle: 'normal', color: 'var(--oc-ink-secondary)' });
const DM_LINE = Object.freeze({ ...UPRIGHT, marginTop: '0.25rem' });
/** The roots and bond lines: the page's plain voice at the same detail size, upright, in the body ink. */
const ROOTS = Object.freeze({ marginTop: '0.35rem', fontSize: 'var(--oc-type-uiL)', lineHeight: 1.5, color: 'var(--oc-ink-body)' });

/**
 * @param {{ settlement?: any, kind: string, id: string | null | undefined, dm?: boolean, inset?: number | string, byline?: boolean }} props
 *   `settlement`: the record (else the provider's: the dossier gives its record once); `dm`: whether this surface may
 *   show the DM's mark (the owner's screen: yes), without it the liar's card is silent; `inset`: the card's own left
 *   indent, so the line aligns with the card's text (placement only; the style is this component's); `byline`: whether
 *   the byline line is printed, true where it is not handed (E-83 ruling 1: false only where the speaker is the card's
 *   own person, so the name is not said twice); everything else prints the same either way
 */
export default function CardVoice({ settlement: own = null, kind, id, dm = true, inset = 0, byline = true }) {
  const { audience, customTraditions, shared, settlement: given = null } = useContext(VoicesAudienceContext);
  const settlement = own || given;
  const owner = audience === 'owner' && !!settlement && !!id;
  const mod = useVoicesModule(owner);
  if (!owner || !mod) return null;
  const quote = mod.quoteFor(mod.voicePlanOf(settlement, { audience, customTraditions, shared }), kind, id);
  if (!quote || (quote.liar && !dm)) return null;
  const { name, role } = quote.speaker;
  return (
    <div data-testid="card-voice" data-voice-line={quote.lineId} data-voice-kind={kind}
      style={{ ...VOICE, paddingLeft: inset }}>
      <span style={{ fontStyle: 'italic' }}>{'“'}<MentionText text={quote.text} />{'”'}</span>
      {/* R3-8 (the chair's ruling at 2d243dac6): the attribution is a BYLINE on its own line, `Name, role`, no dash; the
          print twin says the same words (`pdf/primitives/CardVoice.jsx`) */}
      {byline && <div data-testid="card-voice-by" style={UPRIGHT}><MentionText text={name} structural />{role ? townPrinted(`, ${role}`) : ''}</div>}
      {quote.liar && (
        <div data-testid="card-voice-dm" data-layer="dm" style={DM_LINE}>
          {`${OFF_THE_RECORD}, `}<MentionText text={quote.liar.inTruth} />{'.'}
        </div>
      )}
    </div>
  );
}

/**
 * A PERSON'S ROOTS, ONE SHORT LINE ON THE CARD'S FACE (N-96 point 2; PEOPLE VOICES 1): the page's plain voice, not a quote,
 * from the one fact the voices read (`domain/voices/roots.js :: rootsLineOf`), so the line and a quote never tell two
 * stories. ON THE OWNER'S AUDIENCE ALONE, the same as the quote's: a reader's page prints nothing (ruling 12; N-96
 * point 2 (e)), and the line rides the quote's own lazy import, so the first paint carries nothing more.
 * THE BOND BESIDE IT (N-108 point 1 (b); PEOPLE VOICES 2): one short line more, under the roots line, from the bonds' one
 * door (`domain/voices/bonds.js :: bondLineOf`), on the same terms: the owner's page alone; none for one who holds no bond.
 * @param {{ settlement?: any, npc: Record<string, unknown> | null | undefined, inset?: number | string }} props
 */
export function CardRoots({ settlement: own = null, npc, inset = 0 }) {
  const { audience, settlement: given = null } = useContext(VoicesAudienceContext);
  const settlement = own || given;
  const owner = audience === 'owner' && !!settlement && !!npc;
  const mod = useVoicesModule(owner);
  if (!owner || !mod) return null;
  const line = mod.rootsLineOf(settlement, npc);
  const bond = mod.bondLineOf(settlement, npc);
  if (!line && !bond) return null;
  const style = { ...ROOTS, paddingLeft: inset };
  return (
    <>
      {line && <div data-testid="card-roots" style={style}><MentionText text={line} /></div>}
      {bond && <div data-testid="card-bond" style={line ? { ...style, marginTop: 0 } : style}><MentionText text={bond} /></div>}
    </>
  );
}
