/**
 * data/dailyLife/dawnWork.js — THE `dawn_work` POOLS (DAILY-1 `lines/L1/LINES-1.md` § dawn_work, revised by
 * `lines/L1/LINES-1b.md`, as the chair ruled: 18:37 (rulings 8 and 9: the defence branch only under a real outside
 * threat; F6, B7, B9, B10, B13 and the new calm lines need a small place; B9 reworded), 18:53 (LINES-1b approved as
 * written) and 18:56 (ruling 11: every line declared in the vocabulary's own atoms, `facts/factVocabulary.js`)).
 *
 * `DAWN_WORK`: one frozen array a branch, keyed by the branch `domain/dailyLife.js :: deriveDawnWork` chooses (its
 * selectors are not atoms; the deriver hands `DAWN_WORK[branch]` to the door itself, so the presumed-things walker sees the
 * whole table drawn). The six branches: `food` (the food
 * capacity critical or collapsed), `defence` (the defence capacity critical or collapsed AND a siege, monster pressure,
 * bandit raids or a hostile neighbour at medium or above), `craft` (craft power >= 25), `merchant_siege` (merchant power
 * >= 30 under a siege), `merchant` (merchant power >= 30), `default` (the calm place). A line is `{ id, text, needs }`:
 * `id` its LINES-1 / LINES-1b number, `needs` the atoms the record must hold (a conjunction), `{house}` a house the
 * deriver names from the live roster (never a hideable house, never an access-only row), printed `the <noun>` through
 * `display/institutionSentenceNoun.js`. A line whose house the roster cannot name is not eligible. The deriver filters a
 * branch to its eligible lines (`facts/drawDeclared.js :: filterDeclared`) and picks one by
 * `kernel/proseHash.js :: pickRendezvous` keyed `<record.name>::dailyLife.dawn_work::<branch>`. Index 0 of each branch
 * is TODAY's text, with its needs declared (F0, W0, C0, S0, M0, B0). No line true: the EMPTY string (ruling 3).
 *
 * Need → atom (`tests/domain/dailyLifeAtoms.test.js :: NEED_ATOMS`): granary, smith, mill, bathhouse, bakery,
 * warehouse, craftGuild → `institution: <kind>`; inn → `institution: tavern`; docks → `docks`; market → `market`;
 * walls, gate, militia → their atoms; guard → `guardPresence`; guild → `guild`; fishSource, gameSource, livestockSource →
 * `fish`, `game`, `livestock`; route → `route open`; timber → `timber at hand`; water → `institution: waterSource`;
 * farming → `institution: farmland`; dwellings → `institution: dwellings`; common → `institution: commonGrazing`;
 * landing → `institution: fishingLanding`; elder → `office: elders` (WORDS-2 E5: the governing row's elders form; `ruler: elder` also held at a Headman's Authority); small → `tier: ≤ village` (LINES-1b, from the tier).
 *
 * DAILY-2's cures of 2026-11-20 (stricter needs, wordings unchanged; the presumed-things and presumption-classes walkers):
 * W0 and B0 say "the watch", so they also declare `watch`; B26 says the boats go out, so it excludes a siege in force
 * (`excludes: ['crisis: under_siege']`, as N11 of `gatheringPlaces.js`); S0 says the loads do not come, so it is scoped to
 * a siege in force (`crisis: under_siege` as a need: the presumption-classes walker reads its `outside` word answered only
 * by a crisis atom that closes the threat family, and an exclusion of one kind does not).
 *
 * NOT BUILT: W12 ("With danger about in the country, …", needs `monster`): a monster_pressure threat has no fact home and
 * no atom (ruling 11; `dailyLifeAtoms.test.js :: NOT_GRANTED`), so the line cannot be declared. No line needs a hideable
 * house or a crime fact (`tests/domain/dailyLifeAtoms.test.js`, arm (c)).
 *
 * THE SAMENESS LINES OF D5C-2 (the chair's E133 (2); `lines/D4C/DRAFT-1.md`,
 * taken 2026-11-22 21:55 UTC): defence W15; default B27, which excludes a siege in force as B26 does; each appended
 * at its branch's end, its keyed pick unchanged (`tests/domain/dailyLifeNewLines.test.js`).
 *
 * THE MIRROR (CLOSE-7; the chair's RULING-R24 R24d of 2026-11-24, the words his; vetoable by the owner, on the veto list):
 * where the page prints Famine over the place's own production adequate or surplus, the food branch is taken (the fare's
 * band, bounded by the printed band, is critical), and there F6 ("… looking for anything left to gather") would say the
 * harvest failed. F6 now excludes `food production: ≥ adequate` (the vocabulary's atom, read off the capacity profile the
 * deriver hands, `facts/foodProduction.js`), and K1, the chair's line in its place, needs it with F6's own needs (a small
 * place, ruling 8; the farmland F6 read), appended after F6: K1 stands in F6's index of the eligible list.
 */

/** @typedef {{ readonly id: string, readonly text: string, readonly needs: ReadonlyArray<string>, readonly excludes?: ReadonlyArray<string> }} DawnLine */

/** @param {ReadonlyArray<{ id: string, text: string, needs: string[], excludes?: string[] }>} lines @returns {ReadonlyArray<DawnLine>} */
const frozen = (lines) => Object.freeze(lines.map((l) => Object.freeze({
  ...l, needs: Object.freeze([...l.needs]), ...(l.excludes ? { excludes: Object.freeze([...l.excludes]) } : {}),
})));

/** The pools by branch (the deriver's branch key → its lines). */
export const DAWN_WORK = Object.freeze({
  /** `food`: the food capacity is critical or collapsed. */
  food: frozen([
    { id: 'F0', text: 'Foragers leave before light, and there is a queue for grain before the ovens are warm.', needs: ['institution: granary'], excludes: ['crisis: under_siege'] },
    { id: 'F1', text: 'People are out looking for food before it is light.', needs: [] },
    { id: 'F2', text: 'Those who fish are out before light, and people eat whatever they bring back.', needs: ['fish'], excludes: ['crisis: under_siege'] },
    { id: 'F3', text: 'Hunters are out before light, and the rest of the day waits on what they bring home.', needs: ['game'], excludes: ['crisis: under_siege'] },
    { id: 'F4', text: 'People are at {market} before light, waiting to see what food comes in and what it will cost.', needs: ['market'], excludes: ['crisis: under_siege', 'crisis: occupied'] },
    { id: 'F5', text: 'The beasts are seen to before light, and nothing they give is wasted.', needs: ['livestock'] },
    { id: 'F6', text: 'Every hand that can be spared is in the fields at first light, looking for anything left to gather.', needs: ['institution: farmland', 'tier: ≤ village'], excludes: ['food production: ≥ adequate', 'crisis: under_siege'] },
    { id: 'K1', text: 'Every hand that can be spared is out at first light, and what comes in is counted before it is eaten.', needs: ['institution: farmland', 'tier: ≤ village', 'food production: ≥ adequate'], excludes: ['crisis: under_siege'] },
    { id: 'K2', text: 'What is left in the food store is counted before light, and what is given out has to last until night.', needs: ['crisis: under_siege'] },
  ]),

  /** `defence`: the defence capacity is critical or collapsed, and a real outside threat stands at medium or above (ruling 8). */
  defence: frozen([
    { id: 'W0', text: 'The watch musters thin, and ordinary work waits until the rounds of the walls are done.', needs: ['walls', 'guardPresence', 'watch'] },
    { id: 'W1', text: 'Before any other work, someone walks the length of the walls and looks for gaps.', needs: ['walls'] },
    { id: 'W2', text: 'People wait for word from those on guard before they go out to work.', needs: ['guardPresence'], excludes: ['crisis: under_siege'] },
    { id: 'W3', text: 'Those sworn to turn out in danger meet briefly at first light before going to their own work.', needs: ['militia'] },
    { id: 'W4', text: 'The gates stay shut until it is fully light.', needs: ['gate'], excludes: ['crisis: under_siege'] },
    { id: 'W5', text: 'Each household checks its own door before anyone goes out to work.', needs: ['institution: dwellings'], excludes: ['crisis: under_siege'] },
    { id: 'W6', text: 'Someone walks the edges of the fields before the ordinary work begins.', needs: ['institution: farmland'], excludes: ['crisis: under_siege'] },
    { id: 'W7', text: 'Water is fetched first thing, in company and never alone.', needs: ['institution: waterSource'] },
    { id: 'W8', text: 'People go out to their work together at dawn, and no one strays far from the houses alone.', needs: ['institution: dwellings'], excludes: ['crisis: under_siege'] },
    { id: 'W9', text: 'The first hour is spent seeing whether anything was disturbed in the night.', needs: [] },
    { id: 'W10', text: 'Work far from the houses waits until later in the day. In the first hours everyone keeps within call.', needs: ['institution: dwellings'], excludes: ['crisis: under_siege'] },
    { id: 'W11', text: 'Someone goes to the elder first and asks whether all is well.', needs: ['office: elders'], excludes: ['crisis: under_siege'] }, // WORDS-2 E5 (intake 3): the elders' own form, never a headman's
    { id: 'W13', text: 'The beasts are let out at first light and kept close to the houses through the day.', needs: ['livestock'], excludes: ['crisis: under_siege'] },
    { id: 'W14', text: 'Doors are opened late and with care, so the day\'s work starts late too.', needs: ['institution: dwellings'] },
    { id: 'W15', text: 'Someone looks out over the country around to see that nothing is stirring.', needs: [] },
  ]),

  /** `craft`: the craft power is 25 or more. */
  craft: frozen([
    { id: 'C0', text: 'The smiths light their fires before sunrise. Guild callers go from shop to shop, and apprentices haul water before the bell.', needs: ['institution: smith', 'guild', 'trade at work: ironwork'] },
    { id: 'C1', text: 'The forge fires are lit before sunrise, and the first hammering is heard as it grows light.', needs: ['institution: smith', 'trade at work: ironwork'] },
    { id: 'C2', text: 'By first light the workshops have been open for some time.', needs: [] },
  ]),

  /** `merchant_siege`: the merchant power is 30 or more, under a siege. */
  merchant_siege: frozen([
    { id: 'S0', text: 'The merchants count their stock before light, and the porters wait for loads that do not come.', needs: ['crisis: under_siege'] },
    { id: 'S1', text: 'The merchants are up before light, counting what is left and waiting for goods that cannot reach them.', needs: [] },
  ]),

  /** `merchant`: the merchant power is 30 or more. */
  merchant: frozen([
    { id: 'M0', text: 'Merchant caravans set off before light. Porters and apprentices queue at the warehouses.', needs: ['route open', 'institution: warehouse'] },
    { id: 'M1', text: 'Traders set out their goods at {market} in the dark, to be ready when the first buyers come.', needs: ['market'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'M2', text: 'Before light, goods are carried out of the warehouses to where they will be sold.', needs: ['institution: warehouse'] },
    { id: 'M3', text: 'The merchants are out before light themselves, seeing their loads made ready and sent off.', needs: ['route open'] },
    { id: 'M4', text: 'Boats are loaded and unloaded at {docks} from first light, and the merchants are there to watch.', needs: ['docks', 'navigable'] },
    { id: 'M5', text: 'The first bargains of the day are struck at the merchants\' stalls before it is light.', needs: ['market', 'tier: ≥ village'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'M6', text: 'The merchants are up before anyone else and already doing business.', needs: [] },
  ]),

  /** `default`: the calm place (LINES-1b: B18 to B26 the calm small place's lines). */
  default: frozen([
    { id: 'B0', text: 'The bakers light their ovens first, then the smiths their forges. The watch changes as the gates open.', needs: ['institution: bakery', 'institution: smith', 'guardPresence', 'watch', 'gate', 'trade at work: ironwork', 'trade at work: baking'], excludes: ['crisis: under_siege'] },
    { id: 'B1', text: 'The bakers have the first bread out as people wake.', needs: ['institution: bakery', 'trade at work: baking'] },
    { id: 'B2', text: 'Most mornings the first thing you hear is hammering from the forge.', needs: ['institution: smith', 'trade at work: ironwork'] },
    { id: 'B3', text: 'The first grain of the day is on its way to {mill}.', needs: ['institution: mill', 'trade at work: milling'] },
    { id: 'B4', text: 'Stalls go up at {market} at first light, and the first buyers come soon after.', needs: ['market'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'B5', text: 'Those who kept guard through the night hand over at first light and go home to sleep.', needs: ['guardPresence'] },
    { id: 'B6', text: 'The gates are opened, and people begin to come and go.', needs: ['gate'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'B7', text: 'Each household draws its water before anyone starts work.', needs: ['institution: waterSource', 'tier: ≤ village'] },
    { id: 'B8', text: 'Those who fish are out before first light and back with the catch by mid-morning.', needs: ['fish'], excludes: ['crisis: under_siege'] },
    { id: 'B9', text: 'The beasts are seen to before anything else.', needs: ['livestock', 'tier: ≤ village'] },
    { id: 'B10', text: 'Most people are in the fields by first light.', needs: ['institution: farmland', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B11', text: 'The workshops open early, and people are soon at their benches.', needs: ['institution: craftGuild'] },
    { id: 'B12', text: 'At {inn}, breakfast is already being served to those who mean to set out early.', needs: ['institution: tavern', 'route open'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'B13', text: 'At first light the beasts are driven out to graze on the common.', needs: ['institution: commonGrazing', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B14', text: 'The first boats are being unloaded at {docks} as it grows light.', needs: ['docks', 'navigable'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'B15', text: 'The stores are opened, and the first grain goes out to be ground.', needs: ['institution: granary', 'institution: mill'] },
    { id: 'B16', text: 'The fires under {bathhouse} are lit before dawn, so the water is hot when the first bathers come.', needs: ['institution: bathhouse'] },
    { id: 'B17', text: 'The night\'s guard comes down off the walls at first light, and the day\'s guard goes up.', needs: ['walls', 'paid watch'] },
    { id: 'B18', text: 'People walk the fields first to see how they stand.', needs: ['institution: farmland', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B19', text: 'Before they start work, people stop at the elder\'s door to talk it over.', needs: ['office: elders'] }, // WORDS-2 E5 (intake 3): the elders' own form, never a headman's
    { id: 'B20', text: 'Someone is always up early to let the beasts out.', needs: ['livestock', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B21', text: 'The households start with what needs doing at home.', needs: ['institution: dwellings', 'tier: ≤ village'] },
    { id: 'B22', text: 'Fires are lit, and everyone eats something before going out to work.', needs: ['institution: dwellings', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B23', text: 'Fetching water comes first, as soon as it is light.', needs: ['institution: waterSource', 'tier: ≤ village'] },
    { id: 'B24', text: 'People walk out to the fields and work there until midday.', needs: ['institution: farmland', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B25', text: 'Some go out early to cut and carry wood.', needs: ['timber at hand', 'tier: ≤ village'], excludes: ['crisis: under_siege'] },
    { id: 'B26', text: 'The boats go out from the landing at first light.', needs: ['institution: fishingLanding'], excludes: ['crisis: under_siege'] },
    { id: 'B27', text: 'Carts are already coming in at the gates as it grows light, bringing the day\'s goods.', needs: ['gate'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { id: 'B28', text: 'People are awake early, listening for any change in the camp outside.', needs: ['crisis: under_siege'] },
  ]),
});

/**
 * THE DECLARATION (D4C-1, the chair's E133 (1)), one a BRANCH (every line of a branch does the same): what the branch's
 * line DOES on the page. `{ states: '<condition key>' }` it states a condition (the key as D4C's measure, table 1,
 * names it: `threat:<kind>`, `food:want`, `defence:want`, …); `{ consequence: true }` it says what a condition makes
 * people do, or the quiet as they live it; `{ names: true }` it only names a house or a place. `domain/dailyLife.js`
 * reads the declaration, never the line's words: the outsider line yields a part whose condition another printed slot
 * states (`tests/domain/dailyLifeNoRepeat.test.js`).
 */
/** Every dawn line is a consequence (bread first, water fetched in company, the forges lit). */
export const DAWN_WORK_DOES = Object.freeze(Object.fromEntries(Object.keys(DAWN_WORK).map((b) => [b, Object.freeze({ consequence: true })])));
