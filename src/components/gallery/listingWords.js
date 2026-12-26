/**
 * listingWords.js: A LISTING'S TAGS AS THE PAGE PRINTS THEM (NEW WORDS 3; the second pass's rows 91, 98, 99 and 109). One
 * source for the card's line of tags, the tags under a description and the tags the press writes: a size, a terrain and a
 * resource by the word their own page prints, a settlement without magic as "No magic", each in sentence case, and on a card
 * no tag that repeats a fact the card already holds. A tag stored before these words is printed by the word of today.
 */
import { orderByName } from '../../design/organic/lookOrder.js';
import { TIER_LABELS } from '../new/design.js';
import { CULTURE_LABELS, human, TERRAIN_LABELS } from './galleryUtils.js';
import { RESOURCE_NAMES_PRINTED, resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { stabilityPrinted } from '../../domain/display/stabilityWords.js';

/** The first letter up, the rest as it stands. */
const sentence = (words) => (words ? words.charAt(0).toUpperCase() + words.slice(1) : '');

/** A magic level as a tag: "High magic"; a settlement without magic, "No magic". */
export function magicWords(level) {
  if (!level) return '';
  return level === 'none' ? 'No magic' : sentence(`${human(level)} magic`);
}

/** A tag read as the store keeps one (lib/gallery.js, clampTags), so a stored tag and a fact meet. */
const key = (words) => String(words || '').trim().toLowerCase().replace(/_/g, ' ').replace(/[^a-z0-9 -]+/g, '').replace(/ {2,}/g, ' ');
/** A resource's name as a tag kept it before its printed name was made shorter, to the name printed today. */
const RESOURCE_TAGS = new Map(Object.entries(RESOURCE_NAMES_PRINTED).map(([name, printed]) => [key(name), printed]));

/** A tag as printed: the program's own word for a size, a terrain, a resource or no magic by the page's word, else its own words. */
export function tagWords(tag) {
  const own = String(tag || '');
  return TIER_LABELS[own] || TERRAIN_LABELS[own] || RESOURCE_TAGS.get(key(own)) || (own === 'none magic' ? magicWords('none') : sentence(human(own)));
}

/**
 * The word on order a card may print: none where the stored word speaks of a strong armed force. The opened page takes that word back where too few
 * people live there to man the works (`stabilityWords.js :: stabilityShown`), and a card does not hold what it asks. Every other word stays.
 * @param {unknown} stored @returns {unknown}
 */
export const orderOnCard = (stored) => (/^Ordered \(strong military presence\)/i.test(String(stored ?? '').trim()) ? '' : stored);

/**
 * The card's line of tags: the government, the magic, the stability and the resource, then the culture and any other tag that
 * repeats no fact of the card; five at most.
 * @param {any} item the listing's tile
 * @returns {string[]}
 */
export function listingTags(item = {}) {
  const resource = item.primaryResource ? resourceDisplayName(item.primaryResource) : '';
  const facts = [sentence(human(item.governmentType)), magicWords(item.magicLevel), sentence(human(stabilityPrinted(orderOnCard(item.stability)))), resource,
    item.culture ? (CULTURE_LABELS[item.culture] || sentence(human(item.culture))) : ''].filter(Boolean);
  const held = new Set([...facts, tagWords(item.tier), tagWords(item.terrain), item.primaryResource].map(key));
  const own = [];
  for (const tag of item.tags || []) {
    const words = tagWords(tag);
    if (!words || held.has(key(words)) || held.has(key(tag))) continue;
    held.add(key(words));
    own.push(words);
  }
  // THE CUT FIRST, then the maker's tags that are shown A to Z (LISTS 134): the tags seen stay those the maker wrote first
  return [...facts, ...orderByName(own.slice(0, 5 - facts.length), (w) => w)];
}

/**
 * A shared map's or campaign's tag as printed: the site's own tags carried the program's hyphens and its "thorp" until NEW WORDS 3
 * (row 166), and a tag stored then is printed without them; a maker's own hyphen stands.
 */
export function shareTagWord(tag) {
  const own = human(tag).trim();
  const spaced = /^(small|large)-realm$|-to-/.test(own) ? own.replace(/-/g, ' ') : own;
  return sentence(spaced.replace(/\bthorp\b/g, 'thorpe'));
}

/** The tags of a shared map or campaign worth printing: "hamlet-cluster" and "uniform" said nothing and are written no more. */
export function shareTagWords(tags) {
  return (Array.isArray(tags) ? tags : []).filter((tag) => tag && tag !== 'hamlet-cluster' && tag !== 'uniform').map(shareTagWord);
}
