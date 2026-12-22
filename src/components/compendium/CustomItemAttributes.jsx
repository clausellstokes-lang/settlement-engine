/**
 * CustomItemAttributes.jsx — leaf module for the saved-item "detail sheet".
 *
 * Extracted so the authoring manager (CustomContent.jsx) and the premium upsell
 * preview (CustomContentGate.jsx) could render it without the two files
 * importing each other — that mutual import was a fresh ESM cycle (see
 * tests/architecture/importCycles.test.js). The Gate does not render it today,
 * so CustomContent.jsx is the only importer; the leaf shape stays because it
 * keeps the manager under the component-size ratchet.
 */
import { SECOND as SEC, FS } from '../theme.js';
import {
  CRITICALITY, ECONOMIC_WEIGHT, DEFENSE_ROLES, FOOD_IMPACT, POWER_AUTHORITIES,
  TRADE_CATEGORIES,
} from '../../domain/customContentSchema.js';
import { getCustomContentField } from '../../domain/content/customContentManifest.js';
import { MARKS } from './customContentLook.js';
import { lowerFirst, optionPrinted } from './customContentPrinted.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

// These older arrays decorate admitted values with established copy. They do
// not decide which values are valid; that remains the manifest's job.
const ENUM_LABELS = new Map([
  ...CRITICALITY,
  ...ECONOMIC_WEIGHT,
  ...DEFENSE_ROLES,
  ...FOOD_IMPACT,
  ...POWER_AUTHORITIES,
].map(option => [option.key, option.label]));

/** A choice's own words, without the explanation the form carries after the dash; the defence roles by their key. */
function enumLabel(bucket, field, value) {
  const admitted = getCustomContentField(bucket, field)?.values;
  if (!admitted?.includes(value)) return 'Unrecognized setting';
  if (field === 'defenseRole') return optionPrinted(field, value);
  return (ENUM_LABELS.get(value) || optionPrinted(field, value)).split(/ \u2014 /)[0];
}

function tradeCategoryLabel(value) {
  return TRADE_CATEGORIES.find(option => option.key === value)?.label.replace(/^./, letter => letter.toLowerCase()) || value;
}

/**
 * CustomItemAttributes — the post-creation "detail sheet" for a saved custom
 * item, mirroring how the prebuilt catalog surfaces an object's properties.
 * Renders only the attributes the author actually set, as one line of marks, so a
 * saved item reads like a real compendium entry rather than just a name + blurb.
 *
 * Enum-ish attributes become marks; the two free-text faction attributes (agenda,
 * methods) become labelled prose lines beneath them. This is the consumer the manifest declares for factions.agenda and
 * factions.methods (schema/custom-content.manifest.json), pinned by
 * tests/domain/customContentConsumerEvidence.walker.test.js.
 */
export function CustomItemAttributes({ item, bucket }) {
  const mobile = useIsMobile();
  const marks = [];
  const named = (label, field) => {
    if (item[field]) marks.push(`${label}: ${lowerFirst(enumLabel(bucket, field, item[field]))}`);
  };
  if (item.essential === true) marks.push('Core');
  if (item.magical === true) marks.push('Magical');
  if (item.criminal === true) marks.push('Criminal');
  if (item.authority) marks.push(enumLabel(bucket, 'authority', item.authority));
  // A field that says "none" prints no mark.
  if (item.defenseRole !== 'none') named('Defence', 'defenseRole');
  if (item.criticality) marks.push(enumLabel(bucket, 'criticality', item.criticality));
  if (item.economicWeight) marks.push(enumLabel(bucket, 'economicWeight', item.economicWeight));
  if (item.foodImpact && item.foodImpact !== 'none') {
    const food = enumLabel(bucket, 'foodImpact', item.foodImpact);
    marks.push(food === 'Unrecognized setting' ? `Food: ${lowerFirst(food)}` : food);
  }
  if (item.satisfies) marks.push(`Trade category: ${tradeCategoryLabel(item.satisfies)}`);
  if (item.archetype) marks.push(`Kind of power: ${item.archetype}`);
  named('Reach', 'scale');
  named('Severity', 'severity');
  // Deity axes (never the derived temper): the site's words for the admitted keys, not raw legacy tokens.
  named('Alignment', 'alignmentAxis');
  if (item.lawAxis !== 'neutral') named('Law', 'lawAxis');
  named('Rank', 'rankAxis');
  if (item.domain) marks.push(`Domain: ${item.domain}`);
  if (item.tierMin || item.tierMax) {
    const from = item.tierMin ? lowerFirst(enumLabel(bucket, 'tierMin', item.tierMin)) : '';
    const to = item.tierMax ? lowerFirst(enumLabel(bucket, 'tierMax', item.tierMax)) : '';
    marks.push(`Size: ${from && to ? (from === to ? from : `${from} to ${to}`) : from ? `${from} or larger` : `${to} or smaller`}`);
  }
  // Faction prose — what the faction wants and how it pursues it. Authored as
  // free text, so these read as labelled lines under the chips rather than as
  // tags. Until this landed they were the only faction fields the saved card
  // stored and never showed anywhere.
  const prose = [
    ['Agenda', item.agenda],
    ['Methods', item.methods],
  ].filter(([, text]) => typeof text === 'string' && text.trim());
  if (!marks.length && !prose.length) return null;
  return (
    <>
      {marks.length > 0 && (
        <div style={{ ...MARKS, fontSize: proseFontSize(FS.xs, mobile) }}>{orderByName(marks, mark => mark).join(' \u00b7 ')}</div>
      )}
      {prose.map(([label, text]) => (
        <div key={label} style={{ fontSize: proseFontSize(FS.xs, mobile), color: SEC, lineHeight: 1.4, marginTop: 6 }}>
          <span style={{
            fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, marginRight: 5,
          }}>{label}</span>
          {text.trim()}
        </div>
      ))}
    </>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 207; at the end of the file, so no cited line moves
