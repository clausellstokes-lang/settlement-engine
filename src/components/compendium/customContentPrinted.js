/**
 * What the custom content page prints for a stored word (rows 1411, 1412, 1426, 1427). A stored word never moves: a
 * size, a kind, a choice of the form and a built-in entry's name are turned here, where they are printed.
 */
import { getCustomContentField } from '../../domain/content/customContentManifest.js';
import { BUILTIN_CATEGORIES, SERVICE_TYPES, serviceTypeKeyFromCategory } from '../../domain/customCategories.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { institutionDisplayName } from '../../domain/display/institutionDisplayName.js';
import { resourceDisplayName, resourceGroupPrinted } from '../../domain/display/resourceDisplayName.js';
import { serviceLabel } from '../../domain/display/servicesDisplay.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { classifyService } from '../../generators/services/serviceClassifier.js';
import { TIER_LABELS } from '../new/design.js';

/** A stored key as words with one capital: "arcane_ward" to "Arcane ward". @param {unknown} value */
export function sentenceWords(value) {
  const words = String(value || '').replace(/[-_]/g, ' ').trim();
  return words ? words[0].toUpperCase() + words.slice(1) : '';
}

/** The first letter small, for a word that follows a colon. @param {string} words */
export const lowerFirst = (words) => (words ? words[0].toLowerCase() + words.slice(1) : words);

/** The kinds whose printed word is not the stored one. @type {Readonly<Record<string, Readonly<Record<string, string>>>>} */
const KIND_PRINTED = Object.freeze({
  tradeGoods: Object.freeze({ 'Raw Materials': 'Raw materials', 'Food/Processed': 'Processed food' }),
  resources: Object.freeze({ water: 'Water', land: 'Land', special: 'Special', subterranean: resourceGroupPrinted('subterranean') }),
});

/** A built-in kind as the form prints it; any other word as given. @param {string} type @param {string} stored */
export function categoryPrinted(type, stored) {
  const key = type === 'services' ? serviceTypeKeyFromCategory(stored) : null;
  if (key) return serviceLabel(key).replace(' and ', ' & ');
  return KIND_PRINTED[type]?.[stored] || printedGroupingOf(stored);
}

/** One choice of the form as it is printed. @param {string} field @param {string} value */
export function optionPrinted(field, value) {
  if (field === 'tierMin' || field === 'tierMax') return TIER_LABELS[value] || sentenceWords(value);
  if (field === 'affects' && value === 'criminal') return 'Crime';
  if (field === 'sceneProfileId') return sentenceWords(String(value).replace(/^[^-]*-/, ''));
  if (field === 'glyph' && /^house-[a-z]$/.test(value)) return `House ${value.slice(-1).toUpperCase()}`;
  return sentenceWords(value);
}

/** The kind of a built-in good, stored as a key, as the form stores it; a key the form has no kind for has none. */
const GOOD_KIND = Object.freeze({
  agricultural: 'Agricultural', raw_materials: 'Raw Materials', manufactured: 'Manufactured', luxury: 'Luxury',
  food_processed: 'Food/Processed', services: 'Services',
});

/** The kind a built-in entry has in the form's own stored words, or ''. @param {any} entry */
export function entryKind(entry) {
  if (!entry || entry.source === 'custom') return '';
  if (entry.category === 'services') {
    const key = classifyService(entry.raw?.name || entry.name, entry.providers?.[0] || '');
    return SERVICE_TYPES.find((type) => type.key === key)?.label || '';
  }
  const kind = entry.category === 'tradeGoods' ? GOOD_KIND[entry.subcategory] : entry.subcategory;
  return (BUILTIN_CATEGORIES[entry.category] || []).includes(kind) ? kind : '';
}

/** The words beside an entry's name: a built-in's kind as the form prints it, a maker's own kind as typed. @param {any} entry */
export function entryKindPrinted(entry) {
  if (entry?.source === 'custom') return entry.subcategory === 'custom' ? '' : categoryPrinted(entry.category, entry.subcategory || '');
  const kind = entryKind(entry);
  if (kind) return categoryPrinted(entry.category, kind);
  return entry?.category === 'services' || entry?.subcategory === 'other' ? '' : sentenceWords(entry?.subcategory);
}

/** An entry's name as every other page prints it; a maker's own words stay as typed. @param {any} entry */
export function entryNamePrinted(entry) {
  if (!entry || entry.source === 'custom') return entry?.name;
  if (entry.category === 'resources') return resourceDisplayName(entry.key || entry.name);
  if (entry.category === 'tradeGoods') return goodNamePrinted(entry.name);
  return institutionDisplayName(entry.name);
}

/** Whether a built-in entry has a name at all: a few special resources have only the program's key. @param {any} entry */
export const entryHasName = (entry) => !(entry?.source === 'prebuilt' && entry.category === 'resources' && entry.name === entry.key);

/** What a copy of a built-in entry carries into the form: its printed name, and the stored kind the form knows. @param {any} entry */
export function draftFromBuiltIn(entry) {
  if (!entry) return {};
  const draft = { name: entry.name ? `${entryNamePrinted(entry)} (copy)` : '', description: entry.desc || '' };
  const kind = entryKind(entry);
  if (kind) draft.category = kind;
  if (Array.isArray(entry.tags) && entry.tags.length) draft.tags = entry.tags.join(', ');
  if (entry.tierMin) draft.tierMin = entry.tierMin;
  return draft;
}

const sizeWithArticle = (tier) => {
  const word = lowerFirst(optionPrinted('tierMin', tier));
  return `a ${word}`;
};

/** The sizes an item fits, for its small line. @param {{ tierMin?: string|null, tierMax?: string|null }|null|undefined} range */
export function sizesFitted(range) {
  const from = range?.tierMin;
  const to = range?.tierMax;
  if (from && to) return from === to ? sizeWithArticle(from) : `${sizeWithArticle(from)} to ${sizeWithArticle(to)}`;
  if (from) return `${sizeWithArticle(from)} or larger`;
  return to ? `${sizeWithArticle(to)} or smaller` : 'any size';
}

/** The names of the fields a form still needs. @param {string} bucket @param {readonly string[]} fields @param {Record<string, unknown>} draft */
export function emptyRequiredFields(bucket, fields, draft) {
  return fields.filter((field) => getCustomContentField(bucket, field)?.required
    && (draft?.[field] == null || String(draft[field]).trim() === ''));
}
