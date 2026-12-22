/**
 * MarketPricesSection.jsx — the dossier's MARKET PRICES section (round-21 Wave 7,
 * rebuilt under the PRICE-HEURISTICS LAW, ODQ §776).
 *
 * Extracted as a sibling leaf (the EconomicFlowsSection / dossierLazyTabs idiom)
 * so EconomicsTab.jsx stays under the max-lines ratchet as sections accrue. Pure
 * presentation over the market-movement read-model: how each traded good has
 * MOVED against the settlement's own usual price (the seeded trade profile + the
 * M6a stock bands + the M6d flow drift) — never a coin figure. The coin itself
 * is the DM's to set at the table (§776.1); this section hands them the honest
 * movement to price against. Renders ONLY when `prices.present` AND something moved
 * (`pricesMoved`).
 *
 * READING ORDER (the legibility law): the crier's one-line glance, then the
 * moved goods each with their spoken movement, then the steady goods folded
 * into a single quiet line — a column of identical "its usual price" rows would
 * bury the movements the section exists to surface.
 */
import { tokenCase } from '../labelLadder.js';
import { SectionFold } from '../../organic/Devices.jsx';
import '../../../styles/organicEconomicsLedger.css';
import { printedName } from '../../../domain/display/printedNames.js';

/** One moved good as a plain line: its name, how it has moved, and the band's word. A road-shade (band adequate) speaks
 * through its phrase alone: "Steady" beside "a shade above" would contradict itself. NOT a component.
 * @param {{ id:string,label:string,phrase:string,tag:'dear'|'steady'|'cheap' }} q */
function Movement(q) {
  return (
    <p key={q.id} className="lk-ledger-line">
      <strong>{printedName(q.label)}</strong> <span>{q.phrase}</span>
      {q.tag !== 'steady' && <span className="lk-secondary"> {tokenCase(q.tag)}</span>}
    </p>
  );
}

/** One list (Exports / Imports): moved goods as lines, steady goods folded into a single quiet line so the movements keep
 *  the stage.
 *  @param {{ heading:string, quotes:Array<{id:string,label:string,phrase:string,movement:string,tag:'dear'|'steady'|'cheap'}> }} props */
function TradeColumn({ heading, quotes }) {
  const byName = orderByName(quotes, q => q.label);
  const moved = byName.filter(q => q.movement !== 'usual');
  const steady = byName.filter(q => q.movement === 'usual');
  return (
    <div>
      <p className="lk-roll__label">{heading}</p>
      {moved.map(Movement)}
      {steady.length > 0 && (
        <p className="lk-ledger-line">
          <span className="lk-secondary">At their usual prices: </span>
          {steady.map(q => printedName(q.label)).join(', ')}
        </p>
      )}
    </div>
  );
}

/**
 * WHETHER THE CRIER HAS ANYTHING TO SAY (UX consolidation 2026-10-30, RULINGS-T2 T2-5;
 * RUBRIC R2). Off-campaign every quote reads `usual` (1000/1000 measured), and the section
 * then printed "At their usual prices:" over the very goods the Trade Profile chips list
 * one section up. It renders only when at least one quote has MOVED or the crier has a
 * highlight; a steady market is already said by the chips.
 * @param {{ exports?: Array<{movement:string}>, imports?: Array<{movement:string}>, highlight?: object|null }|null|undefined} prices
 * @returns {boolean}
 */
export function pricesMoved(prices) {
  if (!prices) return false;
  if (prices.highlight) return true;
  return [...(prices.exports || []), ...(prices.imports || [])].some(q => q?.movement !== 'usual');
}

/**
 * @param {{ prices: { present:boolean,
 *   exports: Array<{id:string,label:string,phrase:string,movement:string,tag:'dear'|'steady'|'cheap'}>,
 *   imports: Array<{id:string,label:string,phrase:string,movement:string,tag:'dear'|'steady'|'cheap'}>,
 *   highlight: { id:string, label:string, tag:'dear'|'cheap', crierLine:string } | null } }} props
 */
export default function MarketPricesSection({ prices }) {
  if (!pricesMoved(prices)) return null;
  return (
    // THE KIT'S SECTION, ALWAYS OPEN, ON THE BARE PAGE (row 622), in the ledger's own forms.
    <SectionFold head="Market prices" id="economics-market-prices">
      {prices.highlight && (
        <blockquote className="lk-quote">
          <p>&ldquo;{prices.highlight.crierLine}&rdquo;</p>
        </blockquote>
      )}
      <div className="lk-ledger-lists">
        {prices.exports.length > 0 && <TradeColumn heading="Exports" quotes={prices.exports} />}
        {prices.imports.length > 0 && <TradeColumn heading="Imports" quotes={prices.imports} />}
      </div>
      <p className="lk-ledger-line lk-i">
        Dear or cheap against what things usually cost here, given what the roads are bringing in now. What a coin is worth is yours to set at the table.
      </p>
    </SectionFold>
  );
}
import { orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 181; at the end of the file, so no cited line moves
