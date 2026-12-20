/**
 * dossierSearchWords.js - THE TABLE OF COMMON WORDS for the dossier's own search (SEARCH 1; the owner's order of
 * 2026-12-19, "Search that also finds common words for a service it institutions or people or other objects, so
 * "forger" finds the scriveners, sorted by relevance"; the chair's AA-2 point 8 (i)).
 *
 * A row is a GROUP: its COMMON words, what a person at the table types, and its OWN words, what the town's pages print
 * for the things that answer, taken from the catalogue letter for letter (a house's name or a word of it, a service, a
 * title or a role, a good, a resource). A typed query that is a common word, or begins one, also searches the group's
 * own words, each through the search's one matcher over the same names and text (dossierSearch.js ::
 * searchOwnWordsFor). So a common word finds nothing that its own words, typed in full, would not find there.
 *
 * THE RULES OF A ROW: a common word only where the things' own names do not already hold it; British and American
 * spellings both stand as common words where they differ (the search also reads either spelling as both,
 * dossierSearchSpellings.js); an own word counts only as whole words; no slur, no vulgar word, no name of a real people, faith,
 * nation or person. The rows about slavery, and two more rows of the criminal class the chair names, take no common
 * word, and no group's own word reaches them.
 *
 * Data only. Read by the search's lazy chunk alone, never by first paint.
 *
 * @enforced-by tests/domain/dossier/dossierSearchWords.test.js
 * @enforced-by tests/security/dossierSearchWords.test.js
 * @type {ReadonlyArray<Readonly<{ common: ReadonlyArray<string>, own: ReadonlyArray<string> }>>}
 */
export const SEARCH_WORD_GROUPS = Object.freeze([
  row(['forger', 'copyist'], ['Village scribe', 'Scrivener', 'Notary', 'the scribe', 'Letter writing', 'Contract recording', 'Document reading']),
  row(['doctor', 'physician', 'medic'], ['Apothecary', 'Midwife', 'Healer', 'hospital', 'Herbal remedies', 'wound care']),
  row(['banker', 'moneylender', 'money lender', 'lender'], ['Money changers', 'Banking', 'Pawnbroker', 'Currency exchange', 'Loans']),
  row(['police', 'constable', 'sheriff'], ['Town watch', 'city watch', 'Village watch', 'Watch Sergeant', 'Guard Captain', 'militia', 'Night patrol', 'Crime response']),
  row(['pub', 'bar', 'saloon'], ['Alehouse', 'Ale house', 'Taverns', 'Inns and taverns', 'Tavern Owner']),
  row(['hotel', 'lodging', 'lodgings'], ['Wayside inn', 'Travelers\' inn', 'Coaching inn', 'Inn (multiple)', 'Caravanserai', 'Waystation', 'Hostel', 'Private rooms', 'Innkeeper', 'Coaching Inn Keeper']),
  row(['armorer', 'armourer', 'weaponsmith', 'swordsmith'], ['Blacksmith', 'Armour repair', 'Weapon creation', 'Weapon smithing', 'Specialized metalworkers']),
  row(['jail', 'gaol', 'jailer', 'gaoler', 'lockup'], ['prison', 'Small prison/stocks']),
  row(['chapel', 'vicar', 'preacher', 'parson'], ['Parish church', 'Wayside shrine', 'Priest', 'Temple', 'Prayer hall']),
  row(['sorcerer', 'sorceress', 'warlock', 'spellcaster'], ['Hedge wizard', 'Mages\' guild', 'Enchanter\'s shop', 'Wizard\'s tower', 'Academy of magic', 'Tower Wizard', 'Enchanter']),
]);

/** @param {string[]} common @param {string[]} own */
function row(common, own) {
  return Object.freeze({ common: Object.freeze(common), own: Object.freeze(own) });
}
