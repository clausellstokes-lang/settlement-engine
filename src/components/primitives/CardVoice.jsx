/**
 * components/primitives/CardVoice.jsx — THE ONE QUOTE SLOT OF A CARD (S-G1; the owner's fifth message: "all quotes are
 * added to cards and not between them or making new cards"; the chair's rulings E28 on VOICES-CARDS' F).
 *
 *   <CardVoice kind="institution" id={institutionCardId(inst)} />     (the ids: `domain/voices/cardIds.js`)
 *
 * One italic line in quotation marks and, on its own line, its byline "<Name>, <role>" (R3-8: no dash), styled here alone,
 * the same on every card and every tab. It RENDERS NOTHING when the card is silent (no reserved height: the NPCs tab's
 * collapsed rows do not grow), when the page is not the owner's own, and until the lines have loaded.
 *
 * THE AUDIENCE (ruling 12): `VoicesAudience` (below) is provided ONCE, by the dossier's container, from its own flags:
 * 'owner' on the owner's page; 'reader' on the shared page and in the player view. Its DEFAULT IS 'reader': a card
 * mounted anywhere else speaks to no one (fail-closed).
 *
 * THE LIAR (ruling 11): on the owner's page the liar's quote carries a small DM mark and the DM's "in truth" note, in the
 * dossier's owner-only style (`data-layer="dm"`). A surface that cannot show the mark safely passes `dm={false}` and the
 * liar's card shows nothing.
 *
 * LAZY (the first paint must not carry the lines): the plan and its lines are one dynamic import, made when the first
 * owner's card mounts; `tests/build/voicesLinesLazy.test.js` holds the eager graph clear of them.
 * @enforced-by tests/components/CardVoice.test.jsx
 */
import { createContext, useContext, useEffect, useState } from 'react';
import { FS, MUTED, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

/** @typedef {{ audience: string, settlement?: unknown, customTraditions?: unknown }} VoicesAudienceValue */
/** THE AUDIENCE OF A PAGE'S VOICES: 'owner' alone hears them. Default: a reader (fail-closed). */
export const VoicesAudienceContext = createContext(/** @type {VoicesAudienceValue} */ ({ audience: 'reader' }));
/** The dossier's provider. @param {{ value: VoicesAudienceValue, children?: import('react').ReactNode }} props */
export function VoicesAudience({ value, children }) {
  return <VoicesAudienceContext.Provider value={value}>{children}</VoicesAudienceContext.Provider>;
}

/** @typedef {typeof import('../../domain/voices/voicePlan.js')} VoicesModule */
/** @type {VoicesModule | null} */ let loaded = null;
/** @type {Promise<VoicesModule> | null} */ let pending = null;
/** @returns {Promise<VoicesModule>} */
export function loadVoices() {
  if (!pending) pending = import('../../domain/voices/voicePlan.js').then((m) => { loaded = m; return m; });
  return pending;
}

/** The plan module, once loaded (null before; loading begins when `active`). @param {boolean} active */
export function useVoicesModule(active) {
  const [mod, setMod] = useState(/** @type {VoicesModule | null} */ (loaded));
  useEffect(() => {
    if (!active || mod) return undefined;
    let live = true;
    loadVoices().then((m) => { if (live) setMod(m); });
    return () => { live = false; };
  }, [active, mod]);
  return mod;
}

/** The DM mark's box (the dossier's owner-only style: `DailyLifeTab.jsx :: DM_BOX`). */
const DM_INK = swatch['#4A1A4A'];
const DM_LINE = Object.freeze({ borderLeft: `3px solid ${DM_INK}`, paddingLeft: 6, marginTop: 2, fontStyle: 'normal' });

/**
 * @param {{ settlement?: any, kind: string, id: string | null | undefined, dm?: boolean, inset?: number | string, byline?: boolean }} props
 *   `settlement`: the record (else the provider's: the dossier gives its record once); `dm`: whether this surface may
 *   show the DM's mark (the owner's screen: yes), without it the liar's card is silent; `inset`: the card's own left
 *   indent, so the line aligns with the card's text (placement only; the style is this component's); `byline`: whether
 *   the byline line is printed, true where it is not handed (E-83 ruling 1: false only where the speaker is the card's
 *   own person, so the name is not said twice); everything else prints the same either way
 */
export default function CardVoice({ settlement: own = null, kind, id, dm = true, inset = 0, byline = true }) {
  const { audience, customTraditions, settlement: given = null } = useContext(VoicesAudienceContext);
  const settlement = own || given;
  const owner = audience === 'owner' && !!settlement && !!id;
  const mod = useVoicesModule(owner);
  const mobile = useIsMobile();
  if (!owner || !mod) return null;
  const quote = mod.quoteFor(mod.voicePlanOf(settlement, { audience, customTraditions }), kind, id);
  if (!quote || (quote.liar && !dm)) return null;
  const { name, role } = quote.speaker;
  return (
    <div data-testid="card-voice" data-voice-line={quote.lineId} data-voice-kind={kind}
      style={{ marginTop: 4, paddingLeft: inset, fontSize: proseFontSize(FS.xs, mobile), color: swatch.inkMag3, lineHeight: 1.4 }}>
      <span style={{ fontStyle: 'italic' }}>{`“${quote.text}”`}</span>
      {/* R3-8 (the chair's ruling at 2d243dac6): the attribution is a BYLINE on its own line, `Name, role`, no dash; the
          print twin says the same words (`pdf/primitives/CardVoice.jsx`) */}
      {byline && <div data-testid="card-voice-by" style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED }}>{role ? `${name}, ${role}` : name}</div>}
      {quote.liar && (
        <div data-testid="card-voice-dm" data-layer="dm" style={{ ...DM_LINE, fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED }}>
          <span style={{ fontWeight: 800, color: DM_INK, letterSpacing: '0.04em' }}>DM</span>{` In truth, ${quote.liar.inTruth}.`}
        </div>
      )}
    </div>
  );
}

/**
 * A PERSON'S ROOTS, ONE SHORT LINE ON THE CARD'S FACE (N-96 point 2; PEOPLE VOICES 1): the page's plain voice, not a quote,
 * from the one fact the voices read (`domain/voices/roots.js :: rootsLineOf`), so the line and a quote never tell two
 * stories. ON THE OWNER'S PAGE ALONE, by the same audience as the quote: a reader's page prints nothing (ruling 12; N-96
 * point 2 (e)), and the line rides the quote's own lazy import, so the first paint carries nothing more.
 * THE BOND BESIDE IT (N-108 point 1 (b); PEOPLE VOICES 2): one short line more, under the roots line, from the bonds' one
 * door (`domain/voices/bonds.js :: bondLineOf`), on the same terms: the owner's page alone; none for one who holds no bond.
 * THE READER'S BRANCH (PLAYERS GAIN BUILD 3, unit 2): on a reader's page (the shared page, the players' link, the maker's
 * player view, a search's found card) the card prints the two lines the record it is handed carries for its person, in the
 * stamp's site `people:lines` (`domain/display/peopleLines.js`), as drawn at the maker's save; never a draw of its own. A
 * record with no such site, or a card whose id it does not hold, prints nothing.
 * @param {{ settlement?: any, npc: Record<string, unknown> | null | undefined, inset?: number | string }} props
 */
export function CardRoots({ settlement: own = null, npc, inset = 0 }) {
  const { audience, settlement: given = null } = useContext(VoicesAudienceContext);
  const settlement = own || given;
  const owner = audience === 'owner' && !!settlement && !!npc;
  const mod = useVoicesModule(owner);
  const mobile = useIsMobile();
  const shipped = !owner && !!settlement && !!npc ? shippedLinesOf(settlement, npc) : null;
  if (!shipped && (!owner || !mod)) return null;
  const line = shipped ? shipped.roots : /** @type {VoicesModule} */ (mod).rootsLineOf(settlement, npc);
  const bond = shipped ? shipped.bond : /** @type {VoicesModule} */ (mod).bondLineOf(settlement, npc);
  if (!line && !bond) return null;
  const style = { marginTop: 4, paddingLeft: inset, fontSize: proseFontSize(FS.xs, mobile), color: swatch.inkMag3, lineHeight: 1.4 };
  return (
    <>
      {line && <div data-testid="card-roots" style={style}>{line}</div>}
      {bond && <div data-testid="card-bond" style={line ? { ...style, marginTop: 0 } : style}>{bond}</div>}
    </>
  );
}

/**
 * The two lines a reader's record carries for one person (the stamp's site), or null. Strings only.
 * @param {unknown} settlement @param {Record<string, unknown>} npc @returns {{ roots: string | null, bond: string | null } | null}
 */
function shippedLinesOf(settlement, npc) {
  const site = publicProseOf(/** @type {Parameters<typeof publicProseOf>[0]} */ (settlement), PEOPLE_LINES_SITE);
  const id = String(npc.id ?? '');
  const entry = Array.isArray(site) && id ? site.find((e) => !!e && typeof e === 'object' && String(e.id) === id) : null;
  if (!entry) return null;
  const roots = typeof entry.roots === 'string' && entry.roots ? entry.roots : null;
  const bond = typeof entry.bond === 'string' && entry.bond ? entry.bond : null;
  return roots || bond ? { roots, bond } : null;
}
import { publicProseOf } from '../../domain/display/publicProse.js'; // PLAYERS GAIN BUILD 3: at the END, so no cited line moves
import { PEOPLE_LINES_SITE } from '../../domain/display/peopleLines.js';
