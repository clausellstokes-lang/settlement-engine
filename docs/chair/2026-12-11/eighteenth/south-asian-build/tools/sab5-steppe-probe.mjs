// sab5-steppe-probe.mjs (SOUTH ASIAN BUILD 5; a measure): what the tables answer for the Steppe-inspired, by title and tier.
import { honorificOfTitle, styledTitleOf } from '../../../../../../src/data/faceHonorifics.js';
import { officeTitleOf, OFFICE_TIERS } from '../../../../../../src/data/cultureOfficeTitles.js';
const seeds = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
for (const title of ['the lord', 'the monarch', 'the war-leader', 'the occupying governor', "the lord's appointee"]) for (const g of ['male', 'female']) {
  const forms = new Set(seeds.map((s) => honorificOfTitle(title, g, s, { culture: 'steppe' })));
  console.log(`face ${title} ${g}: honorific ${[...forms].join(' | ')}; styled title "${styledTitleOf(title, g)}"`);
}
for (const family of ['sovereign', 'military', 'headman', 'appointed', 'council']) for (const sex of ['male', 'female']) {
  console.log(`office ${family} ${sex}: ` + OFFICE_TIERS.map((tier) => `${tier} ${officeTitleOf({ family, tier, culture: 'steppe', sex }) ?? '-'}`).join('; '));
}
