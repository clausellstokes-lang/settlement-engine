/**
 * npcStructureVariants.js — PEOPLE-1 B1 (2026-11-20; the chair's ruling of 16:41 UTC on
 * `docs/chair/2026-11-20/content/people/PROPOSAL-structuralPosition.md`, as amended by `READ-M1-npcStructure.md`): THE
 * POOLED WORDINGS OF A CARD'S PLACE IN THE ORDER (`npcs[].structuralPosition`), keyed by the writer's own `T` key
 * (`generators/npcStructure.js`).
 *
 * Each row is a declared line `{ text, needs, excludes }`, resolved by `drawDeclared.js :: filterDeclared` against
 * `factsOf(settlement)` (the card handed as `ctx.npc` for the `own house` atom), and the card's wording is chosen among the
 * admitted rows by `kernel/proseHash.js :: pickVariantMixed`, keyed `<settlement _seed>::npcStructure.structuralPosition::<card
 * id>`: no roll. ONE HOME FOR EVERY INDEX 0 (PEOPLE-1 B1c, the chair's ruling of 20:30 UTC): the pools hold the siblings
 * ONLY; the caller (`npcStructure.js :: pooledLineOf`) composes [the writer's own `T` row's line, ...the pool], so the `T` row
 * is index 0 (CANONICAL-AT-ZERO, byte for byte, its literal in the writer's table alone), a seedless call prints it, and the
 * row written first here is index 1 (the gates' `#n` keys and the ledger's `lineId` count the composed pool). The stable
 * pools' rows inherit their row's own declaration (`excludes: crisis`, the writer's CALM_ONLY);
 * the crisis pools' rows claim no calm. A `{house}` slot is the card's own house stamped public at birth (`people/goals.js :: houseFill`; never a criminal or clandestine one), an
 * `{export}` or `{import}` slot the place's first good of that list (`people/goals.js :: resourceFill`); a row whose slot
 * fills with nothing is not a candidate.
 *
 * LEFT OUT, by the ruling: the faith's blessing custom (struck); the old family's "Heads one of {house}" (the card's own
 * house is not its family: the docks, the dairy, the fisher's landing on the births read). The limits of the post
 * (`npcs[].activeConstraint`) sit beside it, `CONSTRAINT_VARIANTS` (PEOPLE-1 B1b, below).
 *
 * Pure data. The census declarations: `docs/census/declarations/npcStructureVariants.POSITION_VARIANTS.json`,
 * `npcStructureVariants.CONSTRAINT_VARIANTS.json`.
 * @enforced-by tests/generators/people/npcPositionPools.test.js
 * @enforced-by tests/generators/people/npcConstraintPools.test.js
 */

/** @typedef {Readonly<{ text: string, needs: ReadonlyArray<string>, excludes: ReadonlyArray<string>, house?: 'people' | 'building' | 'family' }>} PositionRow */

/** @type {Readonly<Record<string, ReadonlyArray<PositionRow>>>} */
export const POSITION_VARIANTS = Object.freeze({
  // the seat's holder in a calm place: every wording opens "Holds the seat" (N1, N3); the dual-hat holder's house follows
  government__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Holds the seat, with the council beside it and only ordinary business to settle.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds the seat. The market days run and the dues come in.', needs: ['market'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds the seat, and leaves judging to the court.', needs: ['court sits'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds the seat in a small place, where most quarrels end at its door.', needs: ['population: small'], excludes: ['crisis'] }),
    Object.freeze({ text: "Holds the seat in good years, when it can meet its costs.", needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds the seat, with enough coin for the everyday work and little over.', needs: ['prosperity: moderate'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds the seat in a place that sends out {export} and is paid for it.', needs: ['export good'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds the seat in a quiet season, with time to act.', needs: [], excludes: ['crisis'] }),
  ]),
  military__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Commands {house}, and sees to the drill, the roster and the gear.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Commands those under arms, who walk the walls and have little else to do.', needs: ['walls'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Commands those under arms, who mostly watch the market crowds and stop the odd brawl.', needs: ['market'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Commands those under arms in a large place at peace, where the work is many small quarrels.', needs: ['population: large'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Keeps those under arms ready in a quiet season.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Commands those under arms while the place is quiet; the work is the rounds, the roll and the pay.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Commands those under arms, and has to keep idle hands sharp.', needs: [], excludes: ['crisis'] }),
  ]),
  religious__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Leads the faith from {house}, and holds the services, the feast days and the burials.', needs: ['own house'], excludes: ['crisis'] }),
    // the read's rewrite: the count of houses struck, the large place alone
    Object.freeze({ text: 'Leads the faith across a large place, where its people are too many for one priest to know.', needs: ['population: large', 'church'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Leads the faith in a small place, where the priest knows every family by name.', needs: ['population: small', 'church'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Leads the faith in an ordinary year, with its weddings, feast days and burials.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Leads the faith, and looks after the services and the poor.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Leads the faith, with no crisis to call its people together.', needs: [], excludes: ['crisis'] }),
  ]),
  economy__stable__subordinate: Object.freeze([
    Object.freeze({ text: 'Keeps {house} going, one of the smaller houses in the trade.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Runs a smaller house behind the leading one, in a place that sends out {export}.', needs: ['export good'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Runs a smaller house in the trade, and business is steady.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Runs one of the many smaller houses in the trade of a large place.', needs: ['population: large'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Runs a smaller house behind the leading one, with its own regulars on market days.', needs: ['market'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Runs one of the smaller houses in the guild.', needs: ['guild'], excludes: ['crisis'] }),
  ]),
  // claims no secure hold and no say, so a head of low standing may read any of it (`positionForStanding` maps index 0 alone)
  economy__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Heads {house}, the leading house in the trade.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads the leading house in a trade that sends {export} out of the place.', needs: ['export good'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads the leading house in the trade of a large place, with many smaller houses behind it.', needs: ['population: large'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads the leading house in the trade, and business is steady.', needs: [], excludes: ['crisis'] }),
  ]),
  government__stable__subordinate: Object.freeze([
    Object.freeze({ text: 'Keeps {house} for the seat from day to day.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds a post under the council, with a quiet daily round.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds a small post of the seat and does its daily work.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds a post of the seat whose busiest days are market days.', needs: ['market'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Holds a post of the seat in good years, when there is steady work and coin.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
  ]),
  // claims no secure hold, so a head of low standing may read any of it (`positionForStanding` maps index 0 alone)
  magic__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Heads {house}, which does ordinary spellwork.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads the casters of a large place, where there is call for spells every day.', needs: ['population: large'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads the casters in good years, when people can afford to pay for spellwork.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads the casters in a quiet season, with ordinary charms and wards to make.', needs: [], excludes: ['crisis'] }),
  ]),
  // the old families' row also serves the four crisis keys the writer fills from it, so its wordings claim no calm
  other__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Heads an old family whose name still opens doors here.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Heads one of many old families in a large place, where an old name does not rule.', needs: ['population: large'], excludes: ['crisis'] }),
  ]),
  // the small places' crisis rows: a trouble the record already names; the wordings change the vantage, never the weight
  government__governance_fractured__dominant: Object.freeze([
    Object.freeze({ text: 'Holds the seat, but the council no longer does as it asks.', needs: ['ruling body'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat in name. The place is small, and everyone sees who no longer comes when called.', needs: ['population: small'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat, but fewer neighbours turn out when it calls them.', needs: ['militia'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat, but people obey it only when they choose to.', needs: [], excludes: [] }),
  ]),
  government__economic_stress__dominant: Object.freeze([
    Object.freeze({ text: 'Holds the seat while money is short, in a place that lives on what it gets for its {export}.', needs: ['export good'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat while money is short and {import} must still be bought in.', needs: ['import good'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat in a small place gone short of coin, where everyone knows what has gone unpaid.', needs: ['population: small'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat, and every council meeting comes back to the same few coins.', needs: ['ruling body'], excludes: [] }),
    Object.freeze({ text: 'Holds the seat in lean years, when people count every cost.', needs: [], excludes: [] }),
  ]),
  religious__economic_stress__dominant: Object.freeze([
    Object.freeze({ text: 'Leads the faith from {house}, where more people come for alms now that money is short.', needs: ['own house'], excludes: [] }),
    Object.freeze({ text: 'Leads the faith in a small place, and knows which households are going without.', needs: ['population: small', 'church'], excludes: [] }),
    Object.freeze({ text: 'Leads the faith through lean years, when people ask more of it than they give.', needs: [], excludes: [] }),
  ]),
  religious__governance_fractured__dominant: Object.freeze([
    Object.freeze({ text: "Leads the faith from {house}, where people now bring disputes that the seat used to settle.", needs: ['own house'], excludes: [] }),
    Object.freeze({ text: 'Leads the faith, which more and more people ask to judge in place of the seat.', needs: [], excludes: [] }),
  ]),
  religious__contested__dominant: Object.freeze([
    Object.freeze({ text: "Leads the faith from {house}, and the seat's friends and doubters both listen to what is said there.", needs: ['own house'], excludes: [] }),
    Object.freeze({ text: "Leads the faith, and people wait to hear what it says of the seat they doubt.", needs: [], excludes: [] }),
  ]),
  government__contested__dominant: Object.freeze([
    Object.freeze({ text: 'Holds the seat, though many openly question its right.', needs: [], excludes: [] }),
  ]),
});

/**
 * PEOPLE-1 B1b (2026-11-20; the chair's ruling of 16:51 UTC on PROPOSAL-activeConstraint.md, corrected at 17:13 UTC): THE
 * POOLED LIMITS OF A CARD'S POST (`npcs[].activeConstraint`), keyed and chosen as `POSITION_VARIANTS` is, keyed
 * `<_seed>::npcStructure.activeConstraint::<card id>`. The chair's eight rewordings are written as ruled. A `{house}` row
 * names the kind of house it fits (`house`: 'people', a body of people under arms; 'building', a house that stands in repair;
 * 'family', an old family's house; absent, any public house of the card's own); the writer fills `{house}` only with a house
 * its home reads of that kind (`npcStructure.js :: HOUSE_KINDS_FIT`: the defence partition's force buckets; the catalogue's
 * faith shelf; an old family's house has no home, so that row never fills, and is held for the chair's ruling). Rows whose
 * condition no atom states (the trade that holds the seat; the card whose house is the watch) are gated in the writer by the
 * record (`npcStructure.js :: CONSTRAINT_ROW_GATES`). A row naming the paid watch also needs `watch` (the walker's thing).
 * @type {Readonly<Record<string, ReadonlyArray<PositionRow>>>}
 */
export const CONSTRAINT_VARIANTS = Object.freeze({
  // the seat's holder in a calm place: a plain limit of the office, read from who shares the seat and what the place has
  government__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Nothing is done here until the rest of the council agrees.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must deal with the guild on anything that touches prices or wages.', needs: ['guild'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Has no say over the church or its clergy, and can only ask.', needs: ['church'], excludes: ['crisis', 'ruler: priest'] }),
    Object.freeze({ text: 'Any new building or hire means asking the households for more coin.', needs: ['prosperity: moderate'], excludes: ['crisis'] }),
    Object.freeze({ text: 'There is coin to spend, but every new cost has to be argued for before those who pay it.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Has no paid hands, so nothing is done unless the neighbours are willing.', needs: ['militia'], excludes: ['crisis', 'paid watch', 'garrison', 'mercenary'] }),
    Object.freeze({ text: 'Must pay for every extra round the watch walks.', needs: ['paid watch', 'watch'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Rules by custom, and can only talk round a household that will not listen.', needs: ['ruler: elder', 'population: small'], excludes: ['crisis', 'court sits'] }),
    Object.freeze({ text: 'Cannot push anything through against the strongest power in the place, which outweighs the seat.', needs: ['seat outranked'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Needs the other powers of the place on its side for anything large.', needs: ['rival power'], excludes: ['crisis', 'seat outranked'] }),
    Object.freeze({ text: 'Hard cases go to the court, which decides them in its own way.', needs: ['court sits'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Can set the market days and the tolls, but cannot make buyers come or sellers stay.', needs: ['market'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Cannot see everything in a place this large, and must act on what it is told.', needs: ['population: large'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Whatever the seat gives one side, another asks for next.', needs: [], excludes: ['crisis'] }),
  ]),
  military__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Needs the council\'s leave for more hands or more pay, and seldom gets it.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must keep {house} fed and paid on what the seat allows.', needs: ['own house'], excludes: ['crisis'], house: 'people' }),
    Object.freeze({ text: 'Has to ask for the coin to keep up the walls, and it comes slowly.', needs: ['walls'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Has to argue for every extra hand while nothing threatens, though the place could afford it.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'There is no coin for a larger force without new dues.', needs: ['prosperity: moderate'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Much of its strength is neighbours who turn out when called, and they have fields and trades to get back to.', needs: ['militia'], excludes: ['crisis', 'paid watch'] }),
    Object.freeze({ text: 'Finds it hard to argue for paying hired companies when nothing threatens.', needs: ['mercenary'], excludes: ['crisis'] }),
    Object.freeze({ text: 'The seat decides how many may be kept under arms.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must share the coin for keeping order with the paid watch, whom people see every day.', needs: ['paid watch', 'watch'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Those under arms are spread thin across many streets.', needs: ['population: large', 'tier: ≥ village'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Discipline slips when nothing happens, however much they drill.', needs: [], excludes: ['crisis'] }),
  ]),
  religious__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Keeping {house} in repair takes alms, and alms come slowly when nothing troubles people.', needs: ['own house'], excludes: ['crisis'], house: 'building' }),
    Object.freeze({ text: 'Can only ask the council for what the faith wants.', needs: ['ruling body'], excludes: ['crisis', 'ruler: priest'] }),
    Object.freeze({ text: 'Most of the faith\'s work here falls to one person.', needs: ['population: small'], excludes: ['crisis'] }),
    Object.freeze({ text: 'The other priests obey in name, but each goes their own way.', needs: ['population: large', 'church'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Those who give most in good years also want a say.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Has only what people choose to give.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Doing the work well earns thanks, but little say.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Oaths and marriages are the faith\'s to bless, but quarrels over them go before the court.', needs: ['court sits'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must look after the faith\'s own people as well as its flock.', needs: [], excludes: ['crisis'] }),
  ]),
  economy__stable__subordinate: Object.freeze([
    Object.freeze({ text: 'Can only take on for {house} what the bigger houses leave alone.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'The best of the {export} trade is already spoken for.', needs: ['export good'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must keep to the guild\'s rules on prices and hands, which the bigger houses mostly wrote.', needs: ['guild'], excludes: ['crisis'] }),
    Object.freeze({ text: 'On market days buyers go to the biggest name first.', needs: ['market'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Cannot afford to wait for a slow buyer, as the bigger houses can.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'There is custom enough for all in good years, but others have the pick of it.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Too many small houses are after the same custom.', needs: ['population: large'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Has little voice when the council sets the dues on trade.', needs: ['ruling body'], excludes: ['crisis'] }),
  ]),
  economy__stable__dominant: Object.freeze([
    Object.freeze({ text: 'The council sets the dues on trade, and it hears the smaller houses too.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Lives on the trade in {export}, and would be the first to feel it if that trade fell.', needs: ['export good'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must buy in {import} at prices set somewhere else.', needs: ['import good'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Every complaint about prices is brought to its door.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must keep the smaller houses of the guild content.', needs: ['guild'], excludes: ['crisis'] }),
  ]),
  government__stable__subordinate: Object.freeze([
    Object.freeze({ text: 'Runs {house} on what the seat allots it, and must ask before spending more.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Answers to the council for every coin and every choice.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must ask before doing anything outside its own duties.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Every coin the post spends is counted by someone above it.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Has just enough to do the work.', needs: ['prosperity: moderate'], excludes: ['crisis'] }),
  ]),
  magic__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Must keep {house} paid for out of fees and patrons, and patrons want a say in the work.', needs: ['own house'], excludes: ['crisis'] }),
    Object.freeze({ text: 'Must answer to the council for what is cast within the place.', needs: ['ruling body'], excludes: ['crisis'] }),
    Object.freeze({ text: 'A single spell gone wrong can cost the casters their good name.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'Some people here will not buy a spell at any price.', needs: [], excludes: ['crisis'] }),
  ]),
  // the old families' row also serves the four crisis keys the writer fills from it; its wordings print only on a card whose
  // category IS `other` (the chair's (d)), and claim no calm
  other__stable__dominant: Object.freeze([
    Object.freeze({ text: 'Has friends on the council, but no seat there by right.', needs: ['ruling body'], excludes: ['crisis'] }),
    // the read's agreement rule: rewritten to need no agreement with the house's own name
    Object.freeze({ text: 'The old honours of {house} still stand, but the seat decides what those honours are worth.', needs: ['own house'], excludes: ['crisis'], house: 'family' }),
    Object.freeze({ text: 'Fewer people now remember why the family\'s old rights should be honoured.', needs: [], excludes: ['crisis'] }),
    Object.freeze({ text: 'The family\'s wealth is in land and name, and neither turns into coin quickly.', needs: ['prosperity: ≥ comfortable'], excludes: ['crisis'] }),
  ]),
  // the small places' crisis rows (a trouble the record already names: the wordings change the vantage, never the weight)
  government__governance_fractured__dominant: Object.freeze([
    Object.freeze({ text: 'Cannot act without the council, which agrees on nothing.', needs: ['ruling body'], excludes: [] }),
    Object.freeze({ text: 'Has no paid hands to make its word stick, and must win people back one household at a time.', needs: ['militia'], excludes: ['paid watch', 'garrison', 'mercenary'] }),
    Object.freeze({ text: 'Everyone here talks about each new attempt to take charge.', needs: ['population: small'], excludes: [] }),
    Object.freeze({ text: 'People have learned that nothing happens if they refuse.', needs: [], excludes: [] }),
  ]),
  government__economic_stress__dominant: Object.freeze([
    Object.freeze({ text: 'Cannot pay for both the walls and the relief.', needs: ['walls'], excludes: [] }),
    Object.freeze({ text: 'Cannot raise the dues without the council, and the council knows the households cannot pay more.', needs: ['ruling body'], excludes: [] }),
    Object.freeze({ text: 'Must still buy in {import} before any repair or relief.', needs: ['import good'], excludes: [] }),
    Object.freeze({ text: 'Can promise little, and people remember every refusal.', needs: [], excludes: [] }),
  ]),
  religious__economic_stress__dominant: Object.freeze([
    Object.freeze({ text: 'Keeping {house} in repair and feeding the poor draw on the same thin purse.', needs: ['own house'], excludes: [], house: 'building' }),
    Object.freeze({ text: 'Can only give out what comes in, and less is coming in.', needs: [], excludes: [] }),
    Object.freeze({ text: 'Everyone knows who the alms went to, and who got none.', needs: ['population: small'], excludes: [] }),
    Object.freeze({ text: 'There is not enough coin for both the church\'s roof and the poor box.', needs: ['church'], excludes: [] }),
  ]),
  religious__governance_fractured__dominant: Object.freeze([
    Object.freeze({ text: 'Cannot make anyone keep to what it settles.', needs: [], excludes: [] }),
    Object.freeze({ text: 'The council resents every quarrel that the faith settles.', needs: ['ruling body'], excludes: ['ruler: priest'] }),
  ]),
  religious__contested__dominant: Object.freeze([
    Object.freeze({ text: 'Any sermon about the seat will displease part of the congregation.', needs: [], excludes: [] }),
    Object.freeze({ text: 'The council wants its word on the seat, and the faith will lose friends whatever it says.', needs: ['ruling body'], excludes: ['ruler: priest'] }),
  ]),
  government__contested__dominant: Object.freeze([
    Object.freeze({ text: 'Cannot carry the council on anything hard while so many doubt the seat\'s right.', needs: ['ruling body'], excludes: [] }),
    Object.freeze({ text: 'Must explain every choice to those who back the seat, and again to those who doubt it.', needs: [], excludes: [] }),
  ]),
});

// every row's declaration frozen with it (the rows are written with plain arrays, as the declaration walkers read them)
for (const pools of [POSITION_VARIANTS, CONSTRAINT_VARIANTS]) for (const pool of Object.values(pools)) for (const row of pool) { Object.freeze(row.needs); Object.freeze(row.excludes); }

/**
 * The `T` keys whose row is another key's row (the writer's own tables): the crafts rows are the trade's, word for word; the
 * old families' four crisis keys are the old families' stable row itself (`npcStructure.js`'s fill loop). Each reads that
 * key's pool, in both tables.
 * @type {Readonly<Record<string, string>>}
 */
export const POSITION_POOL_OF = Object.freeze({
  crafts__stable__dominant: 'economy__stable__dominant',
  crafts__stable__subordinate: 'economy__stable__subordinate',
  other__corruption__dominant: 'other__stable__dominant',
  other__food_crisis__dominant: 'other__stable__dominant',
  other__economic_stress__dominant: 'other__stable__dominant',
  other__contested__dominant: 'other__stable__dominant',
});
