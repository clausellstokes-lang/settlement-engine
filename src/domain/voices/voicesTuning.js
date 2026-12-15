/**
 * domain/voices/voicesTuning.js — THE VOICES' TUNING (S-G1; the owner's sixth message: "randomly, not everything needs a
 * quote"; the design's §4 and VOICES-CARDS' C-weight; the chair's ruling E28 point 2).
 *
 * ⛔ EVERY VALUE HERE IS A TUNING VALUE, THE OWNER'S TO SIGN. They are VOICES-CARDS' proposals as the chair ruled them
 * (the odds and the size factor of the charter's starting point; the tab budget of F's first question; the caps of the
 * design), written here so the engine runs; none is signed. Its row in the declared tuning register
 * (`tests/lint/.tuning-register.json`, the pen's) is NAMED for the owner and not written by this seat.
 *
 *   odds        how often a card speaks, by its weight (`cardsOf.js :: WEIGHTY`): about three in four of the weightiest,
 *               about one in four of the lesser
 *   sizeFactor  small places quieter still (a tier not named reads 1)
 *   tabBudget   a tab expects at most this many quotes of each weight: a card's odds are no higher than the budget over
 *               the cards of its weight on the tab
 *   tabCap      the hard cap of quotes on one tab, the weightiest first
 *   personCap   quotes one person may sign on one page
 *   place       WHAT A PERSON LIKES AND CANNOT STAND OF THE PLACE (PEOPLE VOICES 2, N-107 point 1; the values the chair let
 *               stand at 02:58 UTC on 2026-12-14, the owner's to sign; their register row is NAMED, not written):
 *     odds        how many people hold one of the two (about one card in four)
 *     likes       the chance one who holds it holds `likes`, by the family of their temperament (`none`: no family read)
 *     temperLean  the subjects a temperament leans to, each weighed `temperWeight` over the base weight of one
 *     wantLean    the subjects the family of a want leans to, each weighed `wantWeight` more
 *     mixCame     the share of a town's people who came at which its people's mix reads "came", else "old"
 *   hearth      THE HEARTH (PEOPLE VOICES 2, START-PEOPLE-VOICES-2 (p), the owner's to sign):
 *     odds        of one who holds a bond or kin, how many hold the hearth (about one card in eight of all)
 *     first       of the hearth's holders whose card speaks while the hearth is fresh on the page and no place ground is,
 *                 how many speak of it first (the rest rank it among their grounds as before): rarer than the place's
 *   lean        THE LEAN (PEOPLE VOICES 4, N-115 point 8 (c); the owner's word of N-112 point 1: words will repeat, and what
 *               they carry is the town's own; the owner's to sign, its register row NAMED, not written):
 *     ownFirst    of the person cards whose pick ranks its grounds (the place and the hearth go before it) and whose open
 *                 grounds hold a line that names what is the town's own beside one that names nothing, how many speak first
 *                 on a ground that names, by such a line (the rest rank their grounds as before): a lean, not a rule
 *
 * Pure data.
 * @enforced-by tests/domain/voices/voicePlan.test.js
 */
export const VOICES_TUNING = Object.freeze({
  odds: Object.freeze({ weighty: 0.75, lesser: 0.25 }),
  sizeFactor: Object.freeze({ thorp: 0.5, hamlet: 0.5, village: 0.75 }),
  tabBudget: Object.freeze({ weighty: 2, lesser: 1 }),
  tabCap: 3,
  personCap: 1,
  place: Object.freeze({
    odds: 0.25,
    likes: Object.freeze(/** @type {Record<string, number>} */ ({ warm: 0.65, steady: 0.6, drive: 0.5, firm: 0.5, hot: 0.25, wary: 0.25, none: 0.5 })),
    temperLean: Object.freeze(/** @type {Record<string, ReadonlyArray<string>>} */ ({
      drive: Object.freeze(['route', 'size']), wary: Object.freeze(['safety']), warm: Object.freeze(['mix']), hot: Object.freeze(['size']),
      steady: Object.freeze(['land', 'table']), firm: Object.freeze([]),
    })),
    temperWeight: 2,
    wantLean: Object.freeze(/** @type {Record<string, ReadonlyArray<string>>} */ ({
      standing: Object.freeze(['size']), trade: Object.freeze(['route', 'table']), people: Object.freeze(['mix']), self: Object.freeze(['land']),
    })),
    wantWeight: 1,
    mixCame: 0.35,
  }),
  hearth: Object.freeze({ odds: 0.3, first: 0.5 }), // `wedNamed` fell away (PEOPLE VOICES 3, unit 3): one whose other has a card names them always
  lean: Object.freeze({ ownFirst: 0.75 }),
});
