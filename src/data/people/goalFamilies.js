/**
 * data/people/goalFamilies.js — THE GOAL FAMILIES, AS DATA (WRITE-GOALS, the allegiance train's
 * writing seat A, 2026-11-08; `docs/allegiance/ALLEGIANCE_DESIGN_2026-11-08.md` §6, the chair's
 * rulings J-15 and J-16; the record `docs/allegiance/WRITE_GOALS_2026-11-08.md`).
 *
 * A card's goal is drawn from the FAMILIES its record supports (design §6.1–§6.2; car 4 wires it in
 * `src/generators/people/goals.js`). This file holds only the lines: plain template strings with
 * `{slot}` tokens, in `GOAL_FAMILY_LINES[family][subKind][vantage]`, the cells of design §6.6
 * exactly (RANK 36 · POWER 48 · INSTITUTION 48 · SUPPLY 48 · TIES 60 · PERSONALITY 96 ·
 * ALLEGIANCE 128 = 464), plus UNCANNY 60 (the owner's word of 2026-11-08: rare fantasy goals, magic on
 * as the gate) = 524. No goal is keyed by title (J-16). CRISIS keeps today's lines and has no
 * cell here. APART from the cells, and outside every total above, `GOAL_RESERVE_LINES` holds 41 reserve lines (GOALS-1,
 * GR1; the chair's approval of 2026-11-20 10:48 UTC): TIES 6 · INSTITUTION 7 · RANK 7 · POWER 5; and GOALS-3 (the chair's
 * approval of 13:32 UTC): PERSONALITY 16, in 13 cells; never drawn, only taken by a repeat's rotation or the floor's walk. Every line is written to the owner's style law (WIRING-RULINGS §5–§8, STYLE-RULINGS §2,
 * WAVE-RULINGS item 16) and is listed here FOR THE OWNER'S VETO.
 *
 * ── THE VANTAGES ──
 *   short  this season: a concrete thing the person can do, or fail at.
 *   long   the life: a direction.
 *
 * ── THE SLOT CONTRACT (measured on the soak 1,000; the record §1) ──
 * Every slot fills as a COMPLETE NOUN PHRASE that reads mid-sentence, so a line never writes an
 * article before a slot and never begins with one:
 *   {power} {rival}          the power's name WITH ITS ARTICLE ("the Elder Council", "the
 *                            Independent Bloc"; "The …" where the slot opens the line: NAMES-1, the
 *                            seventh chair's ruling CN1 of 2026-11-20, goals.js :: cellCandidates fills
 *                            it through powerNameWithArticle); never "the {power}", never "{power}'s"
 *                            (many names are plural: "Merchant Guilds", "Grain Holders").
 *   {power|one|many}         THE AGREEMENT FORM (NAMES-3, the seventh chair's rulings CV1 and CV7 of
 *                            2026-11-20, vetoable by the owner): an "it"/"its" said of a power slot, or a
 *                            verb whose subject it is, is written in both numbers and takes the power's
 *                            own ("stronger than they found {power|it|them}"), filled by goals.js ::
 *                            cellCandidates through the one reader (`powerSentenceName.js ::
 *                            fillAgreement`). "They"/"their" after a singular power stand (CV7 (1)).
 *   {house} {otherHouse}     the house as "the" + its display noun (`institutionDisplayName`),
 *   {front} {targetHouse}    lower-cased, any parenthetical stripped ("the fish market", "the
 *                            mills", "the smuggling network"); never possessive, never the subject
 *                            of a verb that must agree in number ("the mills" / "the brewery").
 *   {guild}                  `allegiance.power` as printed, else `allegiance.house` as a house.
 *   ({chain} is STRUCK, POWERS-9: a chain's label is a catalogue name, "Grain & Bread", "Food Processing"; the
 *   SUPPLY lines name the work through {house}, "the work at {house}", the house's own display noun.)
 *   {resource}               the house's trade dependency, as goods with NO article (a mass noun:
 *                            "grain", "iron and fuel"), lower-cased, "+" read as "and"; a
 *                            dependency on trade access alone fills nothing, and its lines are
 *                            not drawn.
 *   {import}                 a necessity import, the same way ("salt"), parenthetical stripped.
 *   {issue}                  the conflict's issue, its first letter lower-cased ("control of the
 *                            market licensing process").
 *   {above} {below} {other}  a person, by name; a person may take "'s".
 *   {handler} {agent} {target}
 *   {flaw} {dominant} {modifier}  the card's own trait words (allowed; no line uses them).
 *   {self}                   the reflexive of the card that holds the want (E8, WORDS-1: "himself",
 *                            "herself", from the card's own gender; "themselves" for a card with none);
 *                            `people/goals.js` fills it when the want is written to the card.
 * A line whose slot cannot fill from the record is not drawn: the slot is its own gate.
 *
 * ── STRUCK SLOTS (the record does not hold them at birth in a form a player reads) ──
 * See `GOAL_SLOTS_STRUCK`, each with its reason. In particular `{season}` (design §6.4's WARRANT
 * line): no season field exists at birth (the fact vocabulary's ruling 8; measured), so the
 * WARRANT lines are written without it.
 *
 * ── `needs` (CENSUS-4c R-C) ──
 * A line that presumes a town fact its family's support gate does not guarantee declares it in
 * place, in the fact vocabulary's atoms (`src/domain/facts/factVocabulary.js`):
 * `{ line: '…', needs: ['market'] }`. A bare string declares nothing. A line whose words fail under a crisis in force
 * declares it on its `excludes` side (POWERS-9, the chair's ruling: a goal that presumes buying, hiring, laying in stores
 * or trade by road is not dealt under a siege, nor under a famine where its own words fail):
 * `{ line: '…', excludes: ['crisis: siege'] }`.
 *
 * Pure data: no closures, no imports, no randomness.
 *
 * @enforced-by tests/data/goalFamilies.test.js
 */

/** The families with a cell in this file, in design §6.6's order (CRISIS keeps its own lines). */
export const GOAL_FAMILIES = Object.freeze(['RANK', 'POWER', 'INSTITUTION', 'SUPPLY', 'TIES', 'PERSONALITY', 'ALLEGIANCE', 'UNCANNY']);

/** Each family's allowed slot set (design §6.1, less the struck slots; SUPPLY gains {house}). */
export const GOAL_SLOTS = Object.freeze({
  RANK: Object.freeze(['power', 'above', 'below', 'self']),
  POWER: Object.freeze(['power', 'rival', 'issue']),
  INSTITUTION: Object.freeze(['house', 'otherHouse']),
  SUPPLY: Object.freeze(['resource', 'import', 'house']),
  TIES: Object.freeze(['other']),
  PERSONALITY: Object.freeze(['flaw', 'dominant', 'modifier']),
  ALLEGIANCE: Object.freeze(['guild', 'handler', 'front', 'agent', 'target', 'targetHouse']),
  // {shrine} a sacred house on the roster, as a house (needs sacredHouse); {priest} the senior
  // cleric, by name (needs priest); {arcaneHouse} a Magic-shelf house, as a house (its own gate)
  UNCANNY: Object.freeze(['shrine', 'priest', 'arcaneHouse']),
});

/** The design's slots this file does not use, and why (measured on the soak 1,000; the record §1). */
export const GOAL_SLOTS_STRUCK = Object.freeze({
  RANK: Object.freeze({ rank: 'a number (1, 2, 3); the sub-kind (climb, defend, enter) says the rank' }),
  INSTITUTION: Object.freeze({ condition: 'no one field reads as prose: an impairment is a chain status, a dependency a "Grain + water power" key; the sub-kind says which' }),
  SUPPLY: Object.freeze({
    status: 'machinery words (vulnerable, impaired, entrepot, magically_sustained); the sub-kind says which',
    route: 'the isolation receipt holds path keys (local_foodshed, seasonal_access, reserves, patronage), not a route a player names',
    chain: 'a chain\'s label is a catalogue name ("Grain & Bread", "Food Processing", "Iron & Metalwork"), never a slot\'s words (POWERS-9, the chair\'s ruling: no slot prints a catalogue or a chain label); the lines name the work through {house}',
  }),
  TIES: Object.freeze({ kind: 'the tie type is the sub-kind; its label ("Mutual Leverage", "Outstanding Debt") is a card label, not a goal word' }),
  ALLEGIANCE: Object.freeze({ season: 'no season field at birth (the fact vocabulary has no season atom, ruling 8); the WARRANT lines are written without it' }),
});

/** The slots each sub-kind may use (a subset of its family's `GOAL_SLOTS`): what car 4 must fill. */
export const GOAL_SUBKIND_SLOTS = Object.freeze({
  RANK: Object.freeze({ climb: ['power', 'above'], defend: ['power', 'below'], enter: ['power', 'self'] }),
  POWER: Object.freeze({ tense: ['power', 'rival'], competitive: ['power', 'rival'], corrupted: ['power', 'rival'], conflict: ['power', 'rival', 'issue'] }),
  INSTITUTION: Object.freeze({ solvency: ['house'], rebuilding: ['house'], charter: ['house'], takeover: ['house', 'otherHouse'] }),
  SUPPLY: Object.freeze({ impaired: ['house'], dependency: ['resource', 'house'], isolation: ['import'], expansion: ['house'], want: ['resource', 'house'] }),
  TIES: Object.freeze({ rival_enemy: ['other'], debtor: ['other'], creditor: ['other'], ally: ['other'], family: ['other'], mentor_student: ['other'] }),
  PERSONALITY: Object.freeze(Object.fromEntries(['greed', 'hunger_for_status', 'fear', 'forbidden_patron', 'duty', 'kindness', 'mastery', 'caution', 'conviction', 'sway', 'grudge', 'impulse']
    .map((k) => [k, Object.freeze(['flaw', 'dominant', 'modifier'])]))),
  ALLEGIANCE: Object.freeze({
    serve_greed: ['guild', 'handler'], serve_hunger_for_status: ['guild', 'handler'], serve_fear: ['guild', 'handler'], serve_forbidden_patron: ['guild', 'handler'],
    escape_greed: ['guild', 'handler'], escape_hunger_for_status: ['guild', 'handler'], escape_fear: ['guild', 'handler'], escape_forbidden_patron: ['guild', 'handler'],
    keep_partnership: ['agent', 'guild'], keep_leverage: ['agent', 'guild'], keep_patron: ['agent', 'guild'], keep_cause: ['agent', 'guild'],
    front_keep: ['front', 'guild', 'handler'], front_out: ['front', 'guild', 'handler'],
    warrant: ['target', 'targetHouse'], suspicion: ['target'],
  }),
  UNCANNY: Object.freeze({ haunting: ['shrine', 'priest'], components: ['arcaneHouse'], commission: [], omen: ['shrine', 'priest'], bargain: [] }),
});

/**
 * The twelve PERSONALITY clusters (design §6.6): the four corruption vectors that birth reaches
 * (`domain/corruption.js :: FLAW_VECTOR`'s 17 flaws), then eight clusters of every other flaw and
 * temperament in `data/npcData.js :: NPC_PERSONALITY_TRAITS` (positive, negative, neutral).
 * A cluster names what such a person WANTS (the record §3 gives the reasoning).
 */
export const PERSONALITY_CLUSTERS = Object.freeze([
  'greed', 'hunger_for_status', 'fear', 'forbidden_patron',
  'duty', 'kindness', 'mastery', 'caution', 'conviction', 'sway', 'grudge', 'impulse',
]);

/** Every trait word → its cluster. Total over `NPC_PERSONALITY_TRAITS` (the test imports the lists). */
export const PERSONALITY_CLUSTER_OF = Object.freeze({
  // the four vectors: the 17 corruptible flaws, each in its own vector
  greedy: 'greed', corrupt: 'greed', 'self-serving': 'greed', ruthless: 'greed', callous: 'greed', 'cold-blooded': 'greed',
  ambitious: 'hunger_for_status', calculating: 'hunger_for_status', opportunistic: 'hunger_for_status', vain: 'hunger_for_status',
  cowardly: 'fear', suspicious: 'fear', paranoid: 'fear',
  deceitful: 'forbidden_patron', manipulative: 'forbidden_patron', mendacious: 'forbidden_patron', cynical: 'forbidden_patron',
  // duty: wants to keep faith with people and promises
  honest: 'duty', brave: 'duty', loyal: 'duty', principled: 'duty', protective: 'duty', steadfast: 'duty', incorruptible: 'duty',
  forthright: 'duty', candid: 'duty', stalwart: 'duty', dependable: 'duty', conscientious: 'duty', 'plain-dealing': 'duty',
  'fair-minded': 'duty', equitable: 'duty', tenacious: 'duty',
  // kindness: wants the good of others
  compassionate: 'kindness', generous: 'kindness', humble: 'kindness', optimistic: 'kindness', merciful: 'kindness',
  magnanimous: 'kindness', 'warm-hearted': 'kindness', gracious: 'kindness', courteous: 'kindness', 'good-humoured': 'kindness',
  hospitable: 'kindness', patient: 'kindness',
  // mastery: wants to do the work well and to understand
  wise: 'mastery', diligent: 'mastery', clever: 'mastery', resourceful: 'mastery', scholarly: 'mastery', methodical: 'mastery',
  intuitive: 'mastery', perceptive: 'mastery', discerning: 'mastery', astute: 'mastery', perfectionist: 'mastery', obsessive: 'mastery',
  // caution: wants safety and privacy
  cautious: 'caution', reserved: 'caution', secretive: 'caution', detached: 'caution', inscrutable: 'caution', stoic: 'caution',
  melancholic: 'caution', brooding: 'caution', prudent: 'caution', temperate: 'caution', 'level-headed': 'caution',
  unflappable: 'caution', pragmatic: 'caution',
  // conviction: wants what they believe to be kept, or to win
  pious: 'conviction', zealous: 'conviction', idealistic: 'conviction', traditionalist: 'conviction', iconoclast: 'conviction',
  superstitious: 'conviction', fatalistic: 'conviction', nostalgic: 'conviction',
  // sway: wants to be followed, deferred to, or seen to be right
  arrogant: 'sway', domineering: 'sway', overbearing: 'sway', imperious: 'sway', proud: 'sway', dismissive: 'sway',
  charismatic: 'sway', diplomatic: 'sway', theatrical: 'sway', stubborn: 'sway', contrarian: 'sway', hypocritical: 'sway',
  // grudge: wants to settle scores, or to have what others have
  cruel: 'grudge', wrathful: 'grudge', vengeful: 'grudge', vindictive: 'grudge', bitter: 'grudge', envious: 'grudge', petty: 'grudge',
  // impulse: wants pleasure, change and freedom from the work
  reckless: 'impulse', lazy: 'impulse', volatile: 'impulse', hedonistic: 'impulse', restless: 'impulse', mercurial: 'impulse',
  eccentric: 'impulse',
});

/**
 * Every tie type the record can produce → the TIES sub-kind for the card at each end (the
 * chair's ruling, 2026-11-08: no new cells; §6.6's counts stand; car 4 wires it). Keys are total
 * over `generators/people/ties.js :: RELATIONSHIP_STRENGTHS` (the test reads that list, never a
 * copy). `from` is the tie's `from` card, `to` its `to` card. Mapped by valence:
 *   rival, enemy, political → rival_enemy  (political is "Mutual Leverage": each holds something
 *                                           over the other, so the wary lines fit, not the ally's)
 *   ally, respect, patron_client → ally    (patron_client at birth is a working arrangement:
 *                                           "Commercial Complicity", "Security Contract")
 *   debtor_creditor → debtor at `from`, creditor at `to` (the old-debt prose names the `from`
 *                                           card as the one who owes; PLAUSIBLE, car 4 confirms)
 *   family → family · lover → family (unreachable at birth; the simulation may light it)
 *   mentor_student → mentor_student at both ends (its lines read true from either end)
 */
export const TIE_TYPE_TO_GOAL_SUBKIND = Object.freeze({
  rival: Object.freeze({ from: 'rival_enemy', to: 'rival_enemy' }),
  enemy: Object.freeze({ from: 'rival_enemy', to: 'rival_enemy' }),
  political: Object.freeze({ from: 'rival_enemy', to: 'rival_enemy' }),
  ally: Object.freeze({ from: 'ally', to: 'ally' }),
  respect: Object.freeze({ from: 'ally', to: 'ally' }),
  patron_client: Object.freeze({ from: 'ally', to: 'ally' }),
  debtor_creditor: Object.freeze({ from: 'debtor', to: 'creditor' }),
  family: Object.freeze({ from: 'family', to: 'family' }),
  lover: Object.freeze({ from: 'family', to: 'family' }),
  mentor_student: Object.freeze({ from: 'mentor_student', to: 'mentor_student' }),
});

const cell = (lines) => Object.freeze(lines.map((l) => (typeof l === 'string' ? l : Object.freeze({ line: l.line, needs: Object.freeze([...(l.needs || [])]), ...(l.excludes ? { excludes: Object.freeze([...l.excludes]) } : {}) }))));

/**
 * BAR8 K-PEOPLE (LAW 14 rule 14h, C14564; vetoable by the owner): A LINE THAT COUNTS THE PEOPLE OF ITS POWER DECLARES THE
 * POWER'S MEMBERS IT NEEDS, beside its cell (the cells' shape law keeps `line`, `needs` and `excludes` only). "Win two more
 * people in {power} ... before {above} notices" needs the person, the one above and two more: four members, as the Power tab
 * counts them (`domain/people/cardPowers.js :: facesInPower`). Read by `people/goals.js :: cellCandidates`: a power with
 * fewer marks the line refused, and the draw goes on to the family's other lines (draw-free, as the charter's refusal).
 * @type {Readonly<Record<string, number>>}
 */
export const GOAL_LINE_MIN_MEMBERS = Object.freeze({
  'Win two more people in {power} over to their side before {above} notices.': 4,
});

/**
 * GOALS-1 (the chair's check of 2026-11-20 10:48 UTC): A GENTLE LINE IS NEVER HELD ON A HARSH TIE. Beside its line, the
 * tie types and strengths (`generators/people/ties.js :: RELATIONSHIP_STRENGTHS`) a TIES line is refused on: template →
 * `{ type: [strengths] }`. Read by `people/goals.js :: cellCandidates` from the tie its TIES call reads: a line refused
 * there is marked refused (never dropped), so the list and every draw stay as they are, and a rotation passes over it.
 * @type {Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>}
 */
export const GOAL_LINE_NOT_ON_TIES = Object.freeze({
  "Earn {other}'s respect, if never their friendship.": Object.freeze({ enemy: Object.freeze(['serious', 'mortal']), rival: Object.freeze(['bitter']) }),
  'Keep the rivalry with {other} a fair one, fought in the open, for as long as it lasts.': Object.freeze({ enemy: Object.freeze(['serious', 'mortal']), rival: Object.freeze(['bitter']) }),
});

/**
 * THE LINES. `GOAL_FAMILY_LINES[family][subKind][vantage]` → the variants (a string, or
 * `{ line, needs }`). Every line is FOR THE OWNER'S VETO.
 */
export const GOAL_FAMILY_LINES = Object.freeze({
  // ── RANK (own power): 3 sub-kinds × 2 vantages × 6 = 36 ──
  RANK: Object.freeze({
    // a card ranked second or third: {above} is the card one place above it
    climb: Object.freeze({
      short: cell([
        "Take over one of {above}'s duties in {power}, and be seen to do it well.",
        'Win two more people in {power} over to their side before {above} notices.',
        'Be the one {above} sends whenever something must be done for {power}.',
        'Fix a problem {above} left standing in {power}, and let people know who fixed it.',
        'Speak for {power} in one dispute this season where {above} would usually speak.',
        'Let the rest of {power} see {above} get something wrong.',
      ]),
      long: cell([
        "Lead {power} one day, whether {above} likes it or not.",
        "Take {above}'s place in {power}, and keep it longer than {above} did.",
        'Get past {above} in {power} on merit, without owing anybody for it.',
        'Be the one people in {power} go to first, ahead of {above}.',
        'Reach the head of {power} and run {power|it|them} the way {above} never would.',
        'Be there when {above} leaves {power}, and step into the empty place.',
      ]),
    }),
    // the first of a power: {below} is its second
    defend: Object.freeze({
      short: cell([
        'Keep {below} too busy with work for {power} to gather friends of their own.',
        'Find out whether {below} has been meeting anyone from {power} in private.',
        'Give {below} a task that will show whether they can be trusted.',
        'Settle one quarrel inside {power} before {below} can settle it and take the credit.',
        'Put their own name on every decision of {power} this season.',
        'Give {below} just enough to be happy in second place.',
      ]),
      long: cell([
        'Stay at the head of {power} until they choose who comes after them.',
        'Choose their own heir for {power}, and pass over {below}.',
        'Lead {power} so long and so well that not even {below} thinks of replacing them.',
        'Make {power} so much their own that {power|it|they} could not run a week without them.',
        'Keep {below} loyal for life by making it pay.',
        'Leave {power} stronger than they found {power|it|them}, with {below} still second and content.',
      ]),
    }),
    // a member who holds no rank
    enter: Object.freeze({
      short: cell([
        'Do something for {power} that the people who lead {power|it|them} cannot ignore.',
        'Be in the room the next time {power} must decide something big.',
        'Find a patron among those who lead {power}, and make {self} useful to them.',
        'Bring {power} a piece of news before anyone else does.',
        'Do the work in {power} that no one else wants, without complaining.',
        'Be asked for an opinion by those who lead {power}, if only once.',
      ]),
      long: cell([
        'Be counted one day among those who lead {power}.',
        'Earn a place among the leaders of {power} without buying it or marrying into it.',
        'Become someone {power} cannot do without.',
        'Rise in {power} far enough that their word carries weight outside {power|it|them}.',
        'Reach the top of {power} the slow way, through favours they have earned.',
        'Be given the secrets of {power} to keep, as well as {power|its|their} errands to run.',
      ]),
    }),
  }),

  // ── POWER vs RIVAL: 4 sub-kinds × 2 vantages × 6 = 48 ──
  POWER: Object.freeze({
    tense: Object.freeze({
      short: cell([
        'Stop {rival} from taking anything more from {power} this season.',
        'Learn the plans of {rival} against {power} before they can act on them.',
        'Win one ally of {rival} over to the side of {power}.',
        'Keep the quarrel between {power} and {rival} from turning into open trouble.',
        'Answer the next move by {rival} against {power}, quickly and in public.',
        'Find out which members of {power} are still friendly with {rival}, and why.',
      ]),
      long: cell([
        'See {rival} too weak to threaten {power} again.',
        'Make peace between {power} and {rival} on terms {power} can live with.',
        'Be part of {power} long after the end of {rival}.',
        'Build {power} up until {power|it is|they are} beyond the reach of {rival}.',
        'Bring {rival} under {power}, member by member.',
        'End the bad blood between {power} and {rival} in their own lifetime.',
      ]),
    }),
    competitive: Object.freeze({
      short: cell([
        'Gain ground for {power} at the expense of {rival} before the season is out.',
        'Take one piece of business from {rival} and bring it to {power}.',
        'Beat {rival} the next time there is something to win for {power}.',
        'Lure one capable person away from {rival} to work for {power}.',
        'Be first to whatever {power} and {rival} both want this season.',
        'Learn why people favour {rival}, and do better for {power}.',
      ]),
      long: cell([
        'Get people to think of {power} before they think of {rival}.',
        'Leave {rival} holding nothing that {power} could not take away.',
        'Keep {power} so far ahead that {rival} can only follow.',
        'Win so much for {power} that {rival} can no longer compete.',
        'Turn the contest with {rival} into a partnership on terms set by {power}.',
        'See {power} outgrow {rival}, so {power|it never has|they never have} to look over {power|its|their} shoulder again.',
      ]),
    }),
    // either end of a corrupted relation: written so that both ends read true
    corrupted: Object.freeze({
      short: cell([
        'Learn exactly what {power} and {rival} have agreed in private, and who agreed it.',
        'Keep the dealings between {power} and {rival} out of sight for another season.',
        'Get proof of what {power} and {rival} are doing, and keep it somewhere safe.',
        'Get a bigger share of what {power} and {rival} make between them.',
        'Find out who else knows what {power} and {rival} are up to.',
        'Keep their own name out of the arrangement between {power} and {rival}.',
      ]),
      long: cell([
        'Decide the terms between {power} and {rival} instead of being told them.',
        'End the arrangement between {power} and {rival}, and decide how it ends.',
        'Become the go-between that {power} and {rival} both need.',
        'Grow rich on what {power} and {rival} do together, and get out before anyone looks closely.',
        'Bring the dealings between {power} and {rival} into the open.',
        'Tie {power} and {rival} together so that neither can afford to break away.',
      ]),
    }),
    // a `conflicts` entry names the two powers and an issue
    conflict: Object.freeze({
      short: cell([
        'Win the dispute with {rival} over {issue} before the season is out.',
        'Bring one more ally to {power} in the quarrel over {issue}.',
        'Find a way to settle {issue} that leaves {rival} worse off than {power}.',
        'Keep the quarrel with {rival} over {issue} from coming to blows.',
        'Find out what {rival} would settle for over {issue}.',
        'Hold out against {rival} over {issue} until they give way.',
      ]),
      long: cell([
        'See the question of {issue} settled for good, in favour of {power}.',
        'Win the fight over {issue} and never hear of it from {rival} again.',
        'Be known for ending the quarrel between {power} and {rival} over {issue}.',
        'Make {power} strong enough to win the next quarrel with {rival}, over {issue} or anything else.',
        'See {rival} lose over {issue}, and go on losing.',
        'Come to terms with {rival} over {issue}, and keep to them.',
      ]),
    }),
  }),

  // ── INSTITUTION: 4 sub-kinds × 2 vantages × 6 = 48 ──
  INSTITUTION: Object.freeze({
    solvency: Object.freeze({
      short: cell([
        'Get {house} through the season without borrowing.',
        'Collect what is owed to {house} before the season is out.',
        { line: 'Cut the spending at {house} by a tenth, and keep the work going.', excludes: ['crisis: siege'] },
        'Find {house} one more source of money.',
        'Pay every hand at {house} in full and on time.',
        'Keep the accounts of {house} balanced, and show them to anyone who asks.',
      ]),
      long: cell([
        'See {house} out of debt for good, with money set aside for bad years.',
        'Build up enough savings at {house} to ride out two bad years.',
        'Never let {house} owe anybody anything.',
        'Leave more money at {house} than there was when they took charge.',
        'Make {house} too sound for any creditor to threaten.',
        'Hand on {house} with full stores, honest accounts and nothing owed.',
      ]),
    }),
    // the house processes an impaired chain: its supply has run thin, or a need has failed
    rebuilding: Object.freeze({
      short: cell([
        'Get {house} back to full strength this season.',
        { line: 'Find a new supply for {house} before the season is out.', excludes: ['crisis: siege'] },
        'Keep every hand at {house} employed while the work is short.',
        'Find out what went wrong at {house}, and put it right.',
        'Win back the people who stopped relying on {house} when the work fell short.',
        'Make do at {house} with what can be had, and waste none of it.',
      ]),
      long: cell([
        'See {house} safe from the next shortfall.',
        'Get {house} doing as well as before, then better.',
        'Never again let {house} hang on one source of supply.',
        'Leave {house} sounder than before the trouble came.',
        'Be remembered for bringing {house} through the lean years.',
        'Learn from the trouble at {house}, and do the work better.',
      ]),
    }),
    // the house's rights from those who govern
    charter: Object.freeze({
      short: cell([
        'Get the rights of {house} written down, and sealed by those who govern.',
        'Have those who govern confirm, in writing, who may give orders at {house}.',
        'Get {house} excused from one tax or levy this season.',
        'See that no new rule from those who govern costs {house} anything.',
        'Win {house} first call on any help those who govern can give this season.',
        'See the old rights of {house} read out and recognized before anyone challenges them.',
      ]),
      long: cell([
        'Secure rights for {house} that will outlast whoever governs now.',
        'Make {house} so needed by those who govern that no one dares touch the rights of the house.',
        'Win {house} a lasting privilege that no other house can claim.',
        'Have the rights of {house} set down so firmly that the next ruler must keep them too.',
        'Win {house} a say in anything those who govern decide about the work.',
        'Leave {house} protected by law, so whoever runs the house next need not fight for the same rights.',
      ]),
    }),
    // {otherHouse} shares a chain with the card's house
    takeover: Object.freeze({
      short: cell([
        'Buy a share in {otherHouse} before the season is out.',
        'Win over the best hands at {otherHouse} to work for {house}.',
        'Find out how much is owed by {otherHouse}, and to whom.',
        'Win the next big piece of work away from {otherHouse}.',
        'Get {otherHouse} to rely on {house} for something no one else can supply.',
        'Learn who really runs {otherHouse}, and what it would take to replace them.',
      ]),
      long: cell([
        'Bring {otherHouse} under the same roof as {house}.',
        'Run both {house} and {otherHouse}, and set the terms for everyone who deals with either.',
        'Make {otherHouse} a branch of {house} in all but name.',
        'Wait for {otherHouse} to go under, and hire the hands from there.',
        'Join {house} and {otherHouse} into one concern too big to challenge.',
        'Own every step of the work that {house} and {otherHouse} now split between them.',
      ]),
    }),
  }),

  // ── SUPPLY CHAIN: 4 sub-kinds × 2 vantages × 6 = 48 ──
  SUPPLY: Object.freeze({
    // the card's house processes a chain whose status is impaired
    impaired: Object.freeze({
      short: cell([
        { line: 'Find a new source of supply for {house} before what is left runs out.', excludes: ['crisis: siege'] },
        { line: 'Keep {house} going through the season.', excludes: ['crisis: siege'] },
        { line: 'Bring in from outside what {house} can no longer get close to home.', excludes: ['crisis: siege'] },
        'Ration what is left at {house} so the work lasts until new supply arrives.',
        { line: 'Find whoever can still supply {house}, and pay them what they ask.', excludes: ['crisis: siege'] },
        'Waste nothing at {house} while the supply is short.',
      ]),
      long: cell([
        'Have more than one source for everything used at {house}, in case of another shortage.',
        'Find a lasting replacement for what {house} lost in the shortage.',
        'Build up enough stores at {house} that the work never stops for lack of supply again.',
        'Get the work at {house} back to what it was, and keep it there.',
        'Be the one who kept {house} alive through the shortage.',
        'Change the way the work is done at {house}, so it needs less of what keeps running short.',
      ]),
    }),
    // the card's house has a trade dependency on {resource}
    dependency: Object.freeze({
      short: cell([
        { line: 'Find a second supplier of {resource}, so one lost cart cannot stop the work at {house}.', excludes: ['crisis: siege'] },
        { line: 'Lay in a season of {resource} at {house} while it can still be had.', excludes: ['crisis: siege', 'crisis: famine', 'crisis: plague_onset'] },
        { line: 'Buy {resource} at the market in bulk this season, while the price is still fair.', needs: ['market'], excludes: ['crisis: siege', 'crisis: famine', 'crisis: plague_onset'] },
        'Learn who controls the supply of {resource}, and get on good terms with them.',
        { line: 'Keep {house} working through the season even if the supply of {resource} should fail.', excludes: ['crisis: siege'] },
        { line: 'Keep {house} working with whatever {resource} can be found.', needs: ['crisis: under_siege'] },
        'Get by at {house} on a smaller supply of {resource}.',
      ]),
      long: cell([
        'Free {house} from depending on a single source of {resource}.',
        'Secure a steady supply of {resource} for {house} that no one else can cut off.',
        'Own a share in the supply of {resource}, so that nobody can hold {house} to ransom.',
        'Learn to do the work at {house} with half the usual {resource}.',
        'Build up a store of {resource} at {house} large enough to last two bad years.',
        'Never let {house} come to a stop for want of {resource}.',
      ]),
    }),
    // the town's isolation receipt applies and its status is precarious or untenable
    isolation: Object.freeze({
      short: cell([
        'Get enough food put by that no household here goes hungry before the next supplies get through.',
        'Find one more way to get food in from outside, however hard the journey.',
        'Count what is in the stores, and make it last until more can be brought in.',
        'Get in enough {import} to last until the next supplies get through.',
        'Get more households growing, hunting or gathering their own food this season.',
        'Get the food that is here shared out fairly, in front of everyone.',
      ]),
      long: cell([
        'Make this place able to feed itself, whatever happens beyond it.',
        'Open a way in and out that can be used in every season.',
        'Get enough land and people working that no one here has to fear a lean year.',
        'Build stores deep enough to carry everyone through a year with nothing coming in.',
        'Win a powerful friend outside who will send help when it is needed.',
        'Be thanked for putting an end to hunger here.',
      ]),
    }),
    // the card's house processes a running or operational chain
    expansion: Object.freeze({
      short: cell([
        { line: 'Take on more hands at {house}, and keep them busy all season.', excludes: ['crisis: siege', 'crisis: famine'] },
        { line: 'Win new business for {house} beyond the people who already come.', excludes: ['crisis: siege'] },
        { line: 'Make the most of the good times at {house}, and put something by.', excludes: ['crisis: siege', 'crisis: famine'] },
        { line: 'Find work at {house} for one more pair of hands, then another.', excludes: ['crisis: siege', 'crisis: famine'] },
        'Train an apprentice at {house} to take on part of the work.',
        'Look for a way to do more at {house} with the same hands.',
      ]),
      long: cell([
        'Make {house} what this place is known for.',
        'Grow the work at {house} until no one nearby can match it.',
        'Carry the name of {house} beyond this place, so people come from far off for the work done there.',
        'Build a trade at {house} that will feed the next generation here.',
        'Bring every step of the trade under the roof of {house}.',
        'Double the work at {house}, and find the hands to do it.',
      ]),
    }),
    // LAST-VARIETY (item 2; BRIEF-LAST, 2026-11-18, the chair's ruling LR2; vetoable by the owner, on the veto list): the card's house has a trade
    // dependency on {resource} that the page's need list says is needed and not brought in (`goals.js` deals this cell only
    // there, beside the dependency cell it refuses). Each line presumes the good lacking, never a supply of it; none buys
    // from outside, so none is refused under a siege.
    want: Object.freeze({
      short: cell([
        'Find something to use at {house} in place of {resource}.',
        'Gather what {resource} can be found close to home, for use at {house}.',
      ]),
      long: cell([
        'Find a way to bring {resource} in to {house} and keep it open.',
        'Persuade those who govern here to have {resource} brought in for {house}.',
      ]),
    }),
  }),

  // ── TIES: 6 sub-kinds × 2 vantages × 5 = 60 ──
  TIES: Object.freeze({
    rival_enemy: Object.freeze({
      short: cell([
        'Beat {other} at something in front of people who matter.',
        'Find the weak spot in what {other} is doing, and press on it.',
        "Win over one of {other}'s friends.",
        'Keep {other} from getting the thing they want most.',
        'Learn what {other} has been saying about them, and to whom.',
      ]),
      long: cell([
        'Still be here when {other} is gone.',
        'Settle things with {other} for good, one way or another.',
        'Make {other} admit, in public, that they were wrong.',
        'Leave {other} with no power left to do them harm.',
        'Get so far ahead of {other} that no one remembers they were ever rivals.',
      ]),
    }),
    // the card owes {other}
    debtor: Object.freeze({
      short: cell([
        'Pay {other} back part of what is owed before the season ends.',
        'Do {other} a favour big enough to count against what is owed.',
        'Keep {other} from calling in the debt this season.',
        'Find out what {other} really wants in return.',
        'Make sure no one else learns how much is owed to {other}.',
      ]),
      long: cell([
        'Be out of debt to {other} altogether.',
        'Repay {other} in full, and owe nobody anything again.',
        'Turn the debt to {other} into a friendship between equals.',
        'Get {other} to need something from them for a change.',
        'Clear the debt to {other} without anyone ever learning there was one.',
      ]),
    }),
    // {other} owes the card
    creditor: Object.freeze({
      short: cell([
        'Make {other} pay back part of the debt this season.',
        'Remind {other} of the debt in private.',
        'Ask {other} for a favour that settles a share of the debt.',
        'Keep {other} paying, even if it comes late.',
        'Find out whether {other} can still pay.',
      ]),
      long: cell([
        'Collect everything {other} owes.',
        'Use the debt to make {other} an ally for life.',
        'Forgive {other} the debt in return for one great favour, when the time comes.',
        'Make {other} the first of many who owe them.',
        'Keep {other} in debt for as long as it is useful.',
      ]),
    }),
    ally: Object.freeze({
      short: cell([
        'Stand by {other} in their next quarrel, whoever it is with.',
        'Warn {other} of any trouble before it reaches them.',
        'Do {other} a useful favour before they ask for one.',
        'Bring {other} together with someone who can help them.',
        'Keep the friendship with {other} quiet, because it is more use that way.',
      ]),
      long: cell([
        'Keep the alliance with {other} strong for as long as both live.',
        'Rise together with {other}, and share what they win.',
        'Never give {other} a reason to doubt them.',
        'Protect {other} from anyone who would bring them down.',
        'Turn the bargain with {other} into real trust over the years.',
      ]),
    }),
    // a family complication; the kin (blood, marriage, godparent) is not named
    family: Object.freeze({
      short: cell([
        'Keep the family trouble with {other} from reaching anyone outside the family.',
        'Sit down with {other} at the next family gathering and settle one old grievance.',
        "Keep their work from clashing with {other}'s in public this season.",
        'Help {other} with something, as family should.',
        'Keep {other} from using the family name for their own ends.',
      ]),
      long: cell([
        'Mend things with {other} before it is too late.',
        'Keep the family together, {other} included, whatever their work asks of them.',
        'Protect {other} from the trouble their work might bring on the family.',
        'Leave the family stronger, with {other} on the same side.',
        'Make peace with {other} for the sake of the next generation.',
      ]),
    }),
    // either end of a mentor-and-successor tie: written so that both ends read true
    mentor_student: Object.freeze({
      short: cell([
        'Spend an evening with {other} and talk as they used to.',
        'Ask {other} for advice on a hard decision.',
        'Show {other} how far they have both come since the lessons ended.',
        'Make sure {other} is not left behind as things change here.',
        'Keep the old lessons with {other} private.',
      ]),
      long: cell([
        'Stay close to {other} however the years change them both.',
        'Be remembered alongside {other}, each to the credit of the other.',
        'Hand on the lessons they shared with {other} to someone new.',
        "Never come second to {other}.",
        'Settle everything they and {other} owe each other.',
      ]),
    }),
  }),

  // ── PERSONALITY: 12 clusters × 2 vantages × 4 = 96 (always supported: the floor) ──
  PERSONALITY: Object.freeze({
    greed: Object.freeze({
      short: cell([
        'Put away more coin this season than last.',
        'Find one more way to be paid for work already being done.',
        'Get the better side of every bargain.',
        'Collect every coin they are owed, however small.',
      ]),
      long: cell([
        'Grow rich enough that no one can ever tell them no.',
        'Own something that earns while they sleep.',
        'Make enough to leave the family rich.',
        'Never have to count coins again.',
      ]),
    }),
    hunger_for_status: Object.freeze({
      short: cell([
        'Be seen at the right table with the right people.',
        'Get their name mentioned whenever something good is done here.',
        'Win a title, a seat or an honour, however small.',
        'Be asked to speak first at the next big gathering.',
      ]),
      long: cell([
        'Be known by name in every house here, and further off.',
        'Rise higher than anyone in the family ever has.',
        'Be remembered as one of the great figures of this place.',
        'Reach a place so high that no one keeps them waiting.',
      ]),
    }),
    fear: Object.freeze({
      short: cell([
        'Find out who has been asking about them, and why.',
        'Make sure nothing they did in the past can come back on them.',
        'Keep a bag packed and a way out ready.',
        'Find someone stronger to protect them before trouble comes.',
      ]),
      long: cell([
        'Live somewhere no one can reach them uninvited.',
        'Have enough friends in high places that no one dares touch them.',
        'Leave nothing in the past that anyone could dig up.',
        'Live without ever having to look over their shoulder.',
      ]),
    }),
    forbidden_patron: Object.freeze({
      short: cell([
        'Learn a secret that someone would pay to keep.',
        'Get someone else to take the blame for a mistake of theirs.',
        "Win someone's trust this season, for later use.",
        'Let a story slip to the right person, and watch it spread.',
      ]),
      long: cell([
        'Know something about everyone who matters here.',
        'Pull the strings in this place without anyone seeing their hand.',
        'Have a life that nobody here knows all of.',
        'Become necessary to powerful people without their noticing.',
      ]),
    }),
    duty: Object.freeze({
      short: cell([
        'Keep every promise they have made this season, even the hard ones.',
        'Stand up for someone who cannot stand up for themselves.',
        'Finish the work they have been given, properly and on time.',
        'Tell the truth about something that others keep quiet about.',
      ]),
      long: cell([
        'Be someone the people here can always count on.',
        'Never give anyone cause to say they were bought.',
        'Protect the people in their care for as long as they are able.',
        'Do the right thing every time, and be known for it.',
      ]),
    }),
    kindness: Object.freeze({
      short: cell([
        'Help a family through a hard week.',
        'Make peace between two people who have stopped speaking.',
        'Give away something they would sooner keep.',
        'Look after someone who has no one else to do it.',
      ]),
      long: cell([
        'Be loved by the people here for the good they did.',
        'See people here treat each other better.',
        'See every child they know grow up fed and safe.',
        'Keep a household where anyone in need can find a meal and a bed.',
      ]),
    }),
    mastery: Object.freeze({
      short: cell([
        'Solve a problem that has beaten everyone else.',
        'Do one piece of work so well that no one could find fault with it.',
        'Learn a new skill from someone who knows it better.',
        'Put their own work in order, down to the last detail.',
      ]),
      long: cell([
        'Become the best at their work that anyone here has known.',
        'Make something that will last long after them.',
        'Teach what they know to someone worthy of it.',
        'Understand how this place really works, every part of it.',
      ]),
    }),
    caution: Object.freeze({
      short: cell([
        'Tell nobody about their own affairs this season, friends included.',
        'Put something aside against bad times.',
        'Stay out of every quarrel they can.',
        'Check everything twice before they put their name to it.',
      ]),
      long: cell([
        "Live a quiet life, out of other people's quarrels.",
        'Have enough set by that no bad year can break them.',
        'Keep what they have safe, and never stake it on a gamble.',
        'Live out their days in peace, with their secrets still their own.',
      ]),
    }),
    conviction: Object.freeze({
      short: cell([
        'Bring one more person round to what they believe.',
        'Speak out for what they believe at the next gathering, whoever is listening.',
        'Keep faith with what they hold true, even when it costs them.',
        'Find out who here believes as they do.',
      ]),
      long: cell([
        'See this place live by what they believe is right.',
        'Leave behind people who will carry on what they believe.',
        'Never give way on what they hold most sacred.',
        'Get the whole place thinking their way in the end.',
      ]),
    }),
    sway: Object.freeze({
      short: cell([
        'Get the last word in the next big argument.',
        'Get people doing things their way without being asked twice.',
        'Be the one others look to when something goes wrong.',
        'Put someone who slighted them back in their place.',
      ]),
      long: cell([
        'Be obeyed without ever having to raise their voice.',
        'Have the final say in everything that touches them.',
        'Be the person everyone here defers to.',
        'Never again be told what to do.',
      ]),
    }),
    grudge: Object.freeze({
      short: cell([
        'Pay someone back for a wrong done to them.',
        'See someone who wronged them lose face in public.',
        'Learn the secret of someone they envy.',
        'Take one thing from a person they resent.',
      ]),
      long: cell([
        'Settle every score before they die.',
        'Outlast every person who ever crossed them.',
        'Have what others have, and more of it.',
        'Make sure no one wrongs them twice.',
      ]),
    }),
    impulse: Object.freeze({
      short: cell([
        'Go looking for some fun this season, whatever it costs.',
        'Do something no one here expects of them.',
        'Get out of the work they have been given, and let someone else do it.',
        'Try their luck at something new before the season is out.',
      ]),
      long: cell([
        'Live well, and worry about tomorrow when it comes.',
        'See more of the world than this place.',
        'Never be tied to one thing for long.',
        'Have a life worth telling stories about.',
      ]),
    }),
  }),

  // ── ALLEGIANCE (DM-only: the goal never prints publicly; design §6.4): 128 ──
  // serve × 4 vectors × 2 vantages × 5 = 40 · escape × 4 vectors × short × 5 = 20 ·
  // the handler's keep-in-line × 4 tie kinds × short × 5 = 20 · the front's face × 2 × 2 × 6 = 24 ·
  // WARRANT 2 × 6 = 12 · SUSPICION 2 × 6 = 12
  ALLEGIANCE: Object.freeze({
    serve_greed: Object.freeze({
      short: cell([
        'Earn the payment from {guild} by doing what {handler} asks this season.',
        'Steer one more piece of business towards {guild}, for a share of the profit.',
        'Keep taking money from {guild} without anyone asking where it comes from.',
        'Do {handler} the next favour quickly, and ask for more coin in return.',
        'Prove to {handler} that they are worth a bigger cut.',
      ]),
      long: cell([
        'Grow rich on the money of {guild}, and never be caught.',
        'Become the partner {guild} cannot do without, with the profits to match.',
        'Take enough from the arrangement with {guild} to live on for the rest of their days.',
        'Hold a share of every coin that passes through {guild} here.',
        'Get rich enough from the work for {guild} to walk away whenever they like.',
      ]),
    }),
    serve_hunger_for_status: Object.freeze({
      short: cell([
        'Get help climbing in return for the favour {handler} asks.',
        'Use the backing of {guild} to get one step higher.',
        'Show {handler} that they can be trusted with more important work.',
        'Get {guild} to clear a rival out of their way.',
        'Win a place where they are more use to {guild}, and better seen by everyone else.',
      ]),
      long: cell([
        'Rise to the top here with {guild} behind them, and no one the wiser.',
        'Be worth more to {guild} than the help costs.',
        'Let {guild} open the doors to the standing they want.',
        'Become important enough that {handler} answers to them one day.',
        'Get as high as {guild} can take them, then go on without the help.',
      ]),
    }),
    serve_fear: Object.freeze({
      short: cell([
        'Give {handler} no cause for complaint this season.',
        'Keep {handler} satisfied, so that what is known stays hidden.',
        'Deliver whatever {handler} asks for, and never late.',
        'Stay out of sight of anyone who might connect them to {guild}.',
        'Keep their head down and their work for {guild} quiet.',
      ]),
      long: cell([
        'Stay useful enough to {guild} that what is held over them is never used.',
        'Live with the hold of {guild} on them, and keep everyone they care about out of it.',
        'Become so valuable to {guild} that they are protected.',
        'Live out their days with what {handler} knows still kept quiet.',
        'Serve {guild} well enough to be left alone in the end.',
      ]),
    }),
    serve_forbidden_patron: Object.freeze({
      short: cell([
        'Do the next thing {handler} asks, without asking why.',
        'Keep every meeting with {handler} secret, even from their closest friends.',
        'Carry word for {guild} to whoever needs to hear it.',
        'Cover for {guild} whenever anyone asks the wrong question.',
        'Win {handler} one more useful friend this season.',
      ]),
      long: cell([
        'Stay in the favour of {guild} for life, and share in what that brings.',
        'Become the voice of {guild} here, known only to those who need to know.',
        'Never let anyone learn who has been helping them, for as long as the help from {guild} lasts.',
        'Rise with the help of {guild}, and never admit to it.',
        'Be trusted with the deepest secrets of {guild}.',
      ]),
    }),
    escape_greed: Object.freeze({
      short: cell([
        'Take the last payment from {guild}, and find a way to end the arrangement.',
        'Set money aside where {handler} cannot reach it.',
        'Find out what it would cost to buy their way free of {guild}.',
        'Stop taking work from {handler} without making an enemy of {guild}.',
        'Find an honest source of money big enough to replace the money from {guild}.',
      ]),
    }),
    escape_hunger_for_status: Object.freeze({
      short: cell([
        'Win a place high enough that {guild} can no longer touch them.',
        'Find a more respectable patron who can take the place of {handler}.',
        'Answer {handler} a little more slowly each time, until the asking stops.',
        'Bury every trace of the help they had from {guild}.',
        'Find someone powerful enough to protect them from {guild}.',
      ]),
    }),
    escape_fear: Object.freeze({
      short: cell([
        'Find out exactly what {handler} holds over them, and where it is kept.',
        "Get the proof out of {handler}'s hands.",
        'Find someone in authority who would shield them if they talked.',
        'Gather something on {handler} to hold over them in turn.',
        'Get far enough away that {guild} cannot follow.',
      ]),
    }),
    escape_forbidden_patron: Object.freeze({
      short: cell([
        'Break off from {handler} without letting {guild} see it coming.',
        'Find a patron they can name in public, and move to their side.',
        'Burn every message ever received from {handler}.',
        'Learn what {guild} would do if they walked away, before they try it.',
        'Confess to someone they trust, and ask for help getting out.',
      ]),
    }),
    // the handler keeps {agent} in line, by the handler tie's kind (design §1.5)
    keep_partnership: Object.freeze({
      short: cell([
        'Keep {agent} paid well enough to stay loyal to {guild}.',
        'Check that {agent} does only the work they are paid for by {guild}.',
        'Find {agent} a new piece of work for {guild} that pays them both.',
        'Remind {agent} how much they have already earned from {guild}.',
        'Keep {agent} from spending the money where people will notice.',
      ]),
    }),
    keep_leverage: Object.freeze({
      short: cell([
        'Let {agent} know again what could come out if they stop cooperating.',
        'Keep what is held over {agent} safe, and somewhere {agent} cannot find it.',
        'Give {agent} a task that ties them closer to {guild}.',
        'Watch {agent} for any sign that they are looking for a way out.',
        'Make sure {agent} never has reason to think they could win by talking.',
      ]),
    }),
    keep_patron: Object.freeze({
      short: cell([
        'Pass {agent} a favour from {guild} that they could not have won alone.',
        'Meet {agent} where no one will see them together.',
        "Make sure {agent} knows the patron's favour can be taken away as easily as it was given.",
        'Keep {agent} from learning who really stands behind {guild}.',
        'Ask {agent} for one thing this season, and reward them well for it.',
      ]),
    }),
    keep_cause: Object.freeze({
      short: cell([
        'Keep {agent} sure that the cause is worth what it costs them.',
        'Give {agent} a part to play that shows the cause needs them.',
        'Keep {agent} away from anyone who might talk them out of the cause.',
        'Remind {agent} of the oath they swore.',
        "Test {agent}'s loyalty to {guild} with one hard task.",
      ]),
    }),
    // the front's face: {front} is the agent's own house
    front_keep: Object.freeze({
      short: cell([
        'Keep the accounts at {front} clean enough to pass any inspection.',
        'Move what comes from {guild} through {front} without the regular hands noticing.',
        'Give every coin from {guild} an honest-looking reason to be at {front}.',
        'Keep the people working at {front} paid, and too busy to be curious.',
        'Turn away anyone asking too many questions about {front}.',
        'Agree with {handler} what can pass through {front} this season.',
      ]),
      long: cell([
        'Run {front} so well that no one ever thinks to look behind the honest work.',
        'Make the honest trade at {front} large enough to hide the money from {guild}.',
        'Keep {front} serving {guild} for years without a single slip.',
        'Grow the honest work at {front} until it could stand alone, if it ever had to.',
        'Keep the people of {front} safe from whatever trouble follows {guild}.',
        'Leave {front} to an heir one day with the books clean and the secrets buried.',
      ]),
    }),
    front_out: Object.freeze({
      short: cell([
        'Find a way to stop {guild} using {front} without {handler} noticing at once.',
        'Clear the books at {front} of everything that links them to {guild}.',
        'Turn down the next thing {handler} wants moved through {front}.',
        'Find out what {guild} would do if {front} stopped serving them.',
        'Find a buyer for {front} who knows nothing of the arrangement.',
        'Let {handler} believe all is well at {front} while they look for a way out.',
      ]),
      long: cell([
        'Free {front} from {guild}, and run an honest business from then on.',
        'Make {front} worth so little to {guild} that the arrangement is dropped.',
        'Sell {front}, and leave with enough to start again somewhere else.',
        'See {front} clean of {guild} before handing the business on.',
        "Run an honest business at {front} again, with no one else's goods in it.",
        'Find protection strong enough that {front} can refuse {guild} for good.',
      ]),
    }),
    // the law's pursuit (design §6.4, §3.5): {target} is an open member of {targetHouse}
    warrant: Object.freeze({
      short: cell([
        'Bring {target} of {targetHouse} in before the season is out.',
        'Catch {target} with something from {targetHouse} on them, in front of witnesses.',
        'Find one person willing to speak against {target}, and keep them safe until they do.',
        'Watch who goes in and out of {targetHouse}, and write it all down.',
        'Close one of the routes that money takes into {targetHouse}.',
        'Get enough on {target} to hold them, and make it stick.',
      ]),
      long: cell([
        'Break {targetHouse}, and see {target} pay for what they have done.',
        'Rid this place of {targetHouse} for good.',
        'Build a case against {target} that no friend of {targetHouse} can buy away.',
        'Make sheltering {targetHouse} too costly for anyone to risk.',
        'See {target} and everyone above them in {targetHouse} brought to account.',
        'Leave behind people who will keep watching {targetHouse} long after them.',
      ]),
    }),
    // a hidden allegiance's holder: the target only (its guild is veiled)
    suspicion: Object.freeze({
      short: cell([
        'Prove what {target} answers to.',
        'Find out where {target} goes when no one is meant to be watching.',
        'Learn who {target} really meets, and how often.',
        "Find out where {target}'s money comes from.",
        'Get one person close to {target} to talk.',
        'Keep watching {target} until they make one mistake.',
      ]),
      long: cell([
        'Find out who {target} serves, and who else does.',
        'Prove what {target} is, so that no one can deny it.',
        'Bring {target} to account for whatever they are hiding.',
        'Turn {target} against whoever they answer to.',
        'Keep {target} watched for as long as it takes to learn the truth.',
        'Follow the trail from {target} to whoever stands at the other end of it.',
      ]),
    }),
  }),
  // ── UNCANNY (the owner, 2026-11-08: "purely fantasy aesthetic goals … with magic on only as the gate …
  // peppered in the settlement very rarely if at all but scaling across population sizes"): 5 × 2 × 6 = 60.
  // Every line needs the world's magic ON (`magic`, the vocabulary's magic-functions atom); a thing the
  // town holds is a slot or a declared atom; a being the record does not hold (a dragon, a spirit, the
  // fair folk) is flavour only and presumes nothing else. ──
  UNCANNY: Object.freeze({
    // haunted by a creature or spirit; seeks an exorcist, a priest, a ward
    haunting: Object.freeze({
      short: cell([
        { line: 'Find someone who can rid their house of the thing that walks it at night.', needs: ['magic'] },
        { line: 'Get {priest} to bless the house before the next new moon.', needs: ['magic', 'priest'] },
        { line: 'Learn the name of the spirit that follows them, so it can be sent away.', needs: ['magic'] },
        { line: 'Bring an offering to {shrine} and ask for a ward against what haunts them.', needs: ['magic', 'sacredHouse'] },
        { line: 'Find out who died in the house before them, and what the dead one wants.', needs: ['magic'] },
        { line: 'Hire someone brave enough to sit up a night with them and see the thing for themselves.', needs: ['magic'] },
      ]),
      long: cell([
        { line: 'Be free of the haunting for good, and sleep a whole night again.', needs: ['magic'] },
        { line: 'Learn why the dead chose them, and put the matter right.', needs: ['magic'] },
        { line: 'Find an exorcist who can do what {priest} could not.', needs: ['magic', 'priest'] },
        { line: 'Lay the restless dead of their family to rest at {shrine}.', needs: ['magic', 'sacredHouse'] },
        { line: 'Never again let the thing that haunts them follow them through a door.', needs: ['magic'] },
        { line: 'Make peace with the ghost in their house, since it cannot be driven out.', needs: ['magic'] },
      ]),
    }),
    // gathering components or offerings for a magical or eldritch being: a pact, a summoning, a cure
    components: Object.freeze({
      short: cell([
        { line: 'Gather the last three things a being beyond this world asked for, before the moon turns.', needs: ['magic'] },
        { line: 'Buy a rare reagent at {arcaneHouse} without saying what it is for.', needs: ['magic'] },
        { line: 'Find bone, salt and silver in the amounts the pact demands.', needs: ['magic'] },
        { line: 'Dig up what lies buried where the instructions say, and tell no one.', needs: ['magic'] },
        { line: 'Take one thing a summoning needs from someone who would never sell it.', needs: ['magic'] },
        { line: 'Find someone who can read the old writing on the list of what is needed.', needs: ['magic'] },
      ]),
      long: cell([
        { line: 'Complete a summoning, and get what was promised in return.', needs: ['magic'] },
        { line: 'Gather everything a being beyond this world demands, and then find out what it wants.', needs: ['magic'] },
        { line: 'Win the cure a being beyond this world promised for someone they love.', needs: ['magic'] },
        { line: 'Learn enough of the old craft at {arcaneHouse} to finish the work without help.', needs: ['magic'] },
        { line: 'Keep the pact they made with a being beyond this world, so it never comes to collect.', needs: ['magic'] },
        { line: 'Become the one a being beyond this world speaks through, in secret.', needs: ['magic'] },
      ]),
    }),
    // sent on a mission, a tribute or a message by a dragon or a great power
    commission: Object.freeze({
      short: cell([
        { line: "Carry a message for a dragon to the person it named, and come back alive.", needs: ['magic'] },
        { line: 'Collect the tribute a distant dragon demands before it comes for it itself.', needs: ['magic'] },
        { line: 'Find the thing a dragon once sent them to look for, and tell no one why.', needs: ['magic'] },
        { line: 'Deliver a sealed gift from a great power to the one it was meant for, unopened.', needs: ['magic'] },
        { line: "Learn where a dragon's old enemy is hiding, as the dragon told them to.", needs: ['magic'] },
        { line: "Keep the mark a dragon once put on them hidden from everyone here.", needs: ['magic'] },
      ]),
      long: cell([
        { line: "Finish the errand a dragon gave them and be rid of it.", needs: ['magic'] },
        { line: 'Serve a great power well enough to earn its protection for life.', needs: ['magic'] },
        { line: 'Find out why a dragon chose them out of everyone here.', needs: ['magic'] },
        { line: "Win a dragon's favour, and use it to change their own fortunes.", needs: ['magic'] },
        { line: "Bring a dragon's quarrel to an end without being destroyed by it.", needs: ['magic'] },
        { line: 'Give a dragon what they once promised it, so it never calls on them again.', needs: ['magic'] },
      ]),
    }),
    // a prophecy, dream or omen that must be answered
    omen: Object.freeze({
      short: cell([
        { line: 'Find out what the dream that keeps coming back is trying to tell them.', needs: ['magic'] },
        { line: 'Ask {priest} to read the omen that came to them, and do what it says.', needs: ['magic', 'priest'] },
        { line: 'Do the one thing the prophecy asks of them before the season ends.', needs: ['magic'] },
        { line: 'Find the person the omen pointed to, without telling them why.', needs: ['magic'] },
        { line: 'Write down every sign they have seen, and show it to someone who understands such things.', needs: ['magic'] },
        { line: 'Keep watch at {shrine} on the night the omen named.', needs: ['magic', 'sacredHouse'] },
      ]),
      long: cell([
        { line: 'Let the prophecy come true in a way they can live with.', needs: ['magic'] },
        { line: 'Prove the omen wrong.', needs: ['magic'] },
        { line: 'Live long enough to see whether the prophecy comes true.', needs: ['magic'] },
        { line: 'Live up to the old prophecy, if it is about them.', needs: ['magic'] },
        { line: 'Learn to read the signs for themselves, so no one else has to tell them.', needs: ['magic'] },
        { line: 'Keep this place safe from what the omen warns of.', needs: ['magic'] },
      ]),
    }),
    // a bargain with the fair folk or a spirit of the place, to fulfil or to escape
    bargain: Object.freeze({
      short: cell([
        { line: 'Pay the fair folk what is owed before the next full moon.', needs: ['magic'] },
        { line: 'Leave the right offering at the river each night until the bargain is kept.', needs: ['magic', 'river'] },
        { line: 'Find a way out of the promise made to the spirit of the wood without breaking it.', needs: ['magic', 'terrain: forest'] },
        { line: 'Keep the bargain secret, even from their own family.', needs: ['magic'] },
        { line: 'Find out exactly what was given away in the bargain, and whether it can be won back.', needs: ['magic'] },
        { line: 'Bring a spirit that once helped them the one gift it asked for, and ask for nothing more.', needs: ['magic'] },
      ]),
      long: cell([
        { line: 'Escape the bargain with the fair folk and lose nothing they love.', needs: ['magic'] },
        { line: 'Keep the bargain faithfully, and live well on what it gives.', needs: ['magic'] },
        { line: 'Win back what a spirit took from them.', needs: ['magic'] },
        { line: 'Become the one person here the spirits of the place will deal with.', needs: ['magic'] },
        { line: 'End the bargain, so their children never inherit it.', needs: ['magic'] },
        { line: 'Make a second bargain good enough to undo the first.', needs: ['magic'] },
      ]),
    }),
  }),
});

/**
 * THE RESERVE LINES (GR1, GOALS-1, the chair's rule: no goal wording twice in one town). The same shape as
 * `GOAL_FAMILY_LINES` (`[family][subKind][vantage]` → `cell([...])`), kept APART from the cells: a line here is never
 * drawn, only TAKEN by a repeat's rotation (`generators/people/goals.js :: dealGoals`, pass two), so appending one moves
 * no draw (appending to a cell would change its pick's modulus and move every draw of that kind). Empty at birth; the
 * 25 lines of RANK, POWER, INSTITUTION and TIES are the chair's approval of 2026-11-20 10:48 UTC (GOALS-1, builder 4), the
 * 16 of PERSONALITY its approval of 13:32 UTC (GOALS-3, builder 7: also walked by the floor, `personalityFloor`), outside
 * the cells' totals.
 */
export const GOAL_RESERVE_LINES = Object.freeze({
  RANK: Object.freeze({
    enter: Object.freeze({
      short: cell([
        'Learn how decisions are really made in {power}, and whose word settles them.',
        'Get their name put forward for the next place that opens in {power}.',
        'Keep every promise they make inside {power}, however small.',
        'Speak up for {power} when it costs them something to do so.',
      ]),
      long: cell([
        'Be given a rank in {power} one day for years of faithful service.',
        'Be the one every side in {power} trusts to settle a quarrel.',
        'Change one thing about the way things are done in {power}, from the inside.',
      ]),
    }),
  }),
  POWER: Object.freeze({
    tense: Object.freeze({
      short: cell([
        'Find something {power} and {rival} can agree on.',
        'Give {rival} no fair cause for complaint against {power} this season.',
      ]),
      long: cell([
        'Be the one person in {power} that {rival} will always agree to hear.',
        'Keep {power} out of every quarrel with {rival} that is not {power|its|their} own.',
        'Free {power} of any need for what only {rival} can give.',
      ]),
    }),
  }),
  INSTITUTION: Object.freeze({
    solvency: Object.freeze({
      short: cell([
        'Put a little by at {house} every week.',
        { line: 'Win better terms from one of those who supply {house}, before the season is out.', excludes: ['crisis: siege'] },
      ]),
      long: cell([
        'Make {house} known to every supplier as a house that pays on the day.',
        'Let {house} grow only as fast as the money comes in, and no faster.',
        'Leave the accounts of {house} so plain that whoever comes next could take them up.',
        'Be trusted by everyone who deals with {house}, in good years and bad.',
      ]),
    }),
    charter: Object.freeze({
      long: cell([
        'Win rights for every house that does the same work as {house}, not for {house} alone.',
      ]),
    }),
  }),
  TIES: Object.freeze({
    rival_enemy: Object.freeze({
      short: cell([
        "Keep out of {other}'s way this season, and get on with their own work in peace.",
        "Learn one thing this season by watching {other} at work.",
      ]),
      long: cell([
        "Earn {other}'s respect, if never their friendship.",
        "Leave a name that will be remembered longer than {other}'s.",
        'Come through the rivalry with {other} no meaner than they went into it.',
        'Keep the rivalry with {other} a fair one, fought in the open, for as long as it lasts.',
      ]),
    }),
  }),
  // GOALS-3 (builder 7; the chair's ruling of 13:17 UTC on cause B and approval of these lines at 13:32 UTC): a PERSONALITY cell's
  // reserve, keyed like its cells (cluster, vantage), reached only by the walk (a repeat's rotation, the floor), never by the draw
  PERSONALITY: Object.freeze({
    greed: Object.freeze({
      short: cell([
        'Spend nothing that someone else could be made to pay for.',
      ]),
      long: cell([
        'Have half the people here owing them money.',
      ]),
    }),
    hunger_for_status: Object.freeze({
      long: cell([
        'Live in the finest house here, and have everyone know whose it is.',
      ]),
    }),
    fear: Object.freeze({
      long: cell([
        'Never again owe anything to someone who could use it against them.',
      ]),
    }),
    forbidden_patron: Object.freeze({
      long: cell([
        "Hear everybody's secrets and tell nobody their own.",
        'Keep a foot in every camp here, and let each camp think it is the only one.',
      ]),
    }),
    kindness: Object.freeze({
      short: cell([
        'Sit with someone who is grieving.',
      ]),
      long: cell([
        'Forgive everyone who has ever wronged them, and mean it.',
      ]),
    }),
    sway: Object.freeze({
      short: cell([
        'Be proved right about something everyone else doubted.',
      ]),
      long: cell([
        'Never once be seen to back down.',
        'Have a following who would go wherever they lead.',
      ]),
    }),
    grudge: Object.freeze({
      short: cell([
        'Spoil something good for someone who once slighted them.',
      ]),
      long: cell([
        'See the people who looked down on them come asking for their help.',
        'Never let a single wrong done to them be forgotten.',
      ]),
    }),
    impulse: Object.freeze({
      short: cell([
        'Slip away for a few days and tell no one where.',
      ]),
      long: cell([
        "Never do a day's work they do not feel like doing.",
      ]),
    }),
  }),
});
