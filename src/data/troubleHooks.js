/**
 * troubleHooks.js — HOOKS-BUILD (PAGE-7's brief, 2026-11-20 17:01 UTC): A TROUBLE'S HOOKS, A POOL A KIND. Data only.
 *
 * The eight commonest current-tension kinds stored their template's whole hook list, so two places of one kind shared
 * every line (the sameness fault; the owner: "comprehensively fix the sameness fault as much as you can"). Each kind now
 * holds a pool, and `historyGenerator.js :: troubleHooksOf` stores THREE of it: a line is admitted where its declaration
 * holds through the declared door (`drawDeclared.js`), the admitted lines are ranked by
 * `mix32(fnv1a32(`${seed}::trouble::${kind}::hook::${text}`))` highest first (MIXED-KEY), and the top three are kept. No draw is added.
 *
 * The words are the chair's ruled lines, VETOABLE (the owner's): `docs/chair/2026-11-20/content/page/lines/TROUBLE-LINES-2.md`
 * (lines 1-12 of crime_wave and guild_conflict, all 9 of the other six) and `TROUBLE-LINES-3.md` (lines 13-16 of the two;
 * guild_conflict 15 as the chair reworded it at 17:00). Each row's `needs` / `excludes` is the atom its table row names
 * (`!atom` there is `excludes` here), every one an atom `factVocabulary.js` already holds; `needs: []` needs nothing.
 * Lines 1-3 of each kind are today's three stored hooks (guild_conflict 3 in its "both sides" spelling; external_threat 1-2
 * reworded by the chair's rulings of 20:03 UTC, with crime_wave 7, guild_conflict 14, external_threat 6 and
 * legitimacy_crisis 7); those that ARE the template's own lines are named by index below (`TROUBLE_HOOK_TEMPLATE_LINES`),
 * so `TROUBLE_HOOKS[kind]` holds only the lines this pool adds. legitimacy_crisis 9 (the envoy of the power above the governing one, `seat outranked`) is STRUCK
 * (HOOKS-FINISH, the chair's ruling (iv), 20:49 UTC): its need held at the pick and was false on two final records
 * (hxd-hamlet-36, hxd-metropolis-61); it returns when that fact is written before the pick. So that pool holds 8. The timeline's
 * own events still draw their template's list (`historyData.js :: HISTORICAL_EVENTS_DATA[].plotHooks`); this table is the
 * current tension's only. legitimacy_crisis 2 is the form an approved seat swaps for its twin
 * (`historyData.js :: LEGITIMACY_HELD_TWINS`, applied after the pick, so the pick never reads the seat).
 */

/** How many hooks a tension of these kinds stores (the stored array keeps today's length). */
export const TROUBLE_HOOK_COUNT = 3;

/** @typedef {Readonly<{ text: string, needs: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>} TroubleHook */

/** @type {Readonly<Record<string, ReadonlyArray<TroubleHook>>>} */
export const TROUBLE_HOOKS = Object.freeze({
  crime_wave: Object.freeze([
    { text: 'Those who would take the law into their own hands have picked out a culprit on bad information', needs: [] },
    { text: 'A household woke to find its door forced and nothing taken, and wants to know what the thieves were looking for', needs: [] },
    { text: 'A boy who runs errands for half the place has started carrying more coin than any errand pays', needs: [] },
    { text: 'Some people talk of dealing with the thieves themselves. They meet tonight, and want someone who can fight', needs: [] },
    { text: 'A household robbed in the night swears the robber knew which chest held the money', needs: [] },
    { text: 'A stallholder at the market has stopped reporting thefts, and will not say why', needs: ['market'] },
    { text: 'A watchman afraid of the night round is looking for someone to walk it with him, and will pay from his own purse', needs: ['watch'] },
    { text: 'A shopkeeper has been told to close by the end of the week, by people who did not give their names', needs: ['organised crime'] },
    { text: 'Two crews have been seen arguing over the same ground. People expect a fight by tomorrow night', needs: ['rival rings'] },
    { text: 'A household has caught a thief in the act and is holding him in the cellar, with no idea what to do next', needs: ['law: ≤ critical'] },
    { text: 'A cart left loaded overnight was emptied before dawn, and the carter wants to know who was awake', needs: [] },
    { text: "A widow's savings have gone from under her floor, and only her family knew where they were kept", needs: [] },
    { text: 'A pedlar is selling goods cheap that several households swear were taken from them', needs: [] },
    { text: 'Somebody put chalk marks on several doors overnight, and the people who live there are frightened', needs: [] },
  ]),
  guild_conflict: Object.freeze([
    { text: 'Someone working for a third party is sabotaging both sides to upset the market', needs: ['market', 'guild'] },
    { text: 'A trader selling outside the rules has had a cart overturned in the night, and has a fair idea who did it', needs: [] },
    { text: 'A craftsman working from home has been told to stop selling, and means to carry on', needs: [] },
    { text: 'Both sides of the quarrel over trade are counting heads before the next gathering, and each is a few short', needs: [] },
    { text: 'A family that sells to both sides has asked for a few more days before it has to choose between them', needs: [] },
    { text: 'A stall at the market has been promised to two traders at once, and both will turn up at dawn', needs: ['market'] },
    { text: 'A guild member who is about to be fined for buying from an outsider threatens to name who else does it', needs: ['guild'] },
    { text: 'A trader turned away from selling is taking the matter to the court, and needs a witness who saw it', needs: ['court sits'] },
    { text: "A boat's cargo sits unloaded at the water's edge while the two sides argue over who may sell it", needs: ['navigable'], excludes: ['crisis: under_siege'] },
    { text: 'Criminals have offered protection to a trader who is not in the guild, and the trader is tempted', needs: ['organised crime'] },
    { text: "An apprentice has gone over from one side of the quarrel to the other with a master's tools", needs: [] },
    { text: 'A craftsman has made goods for a trader who is not allowed to sell them, and wants paying regardless', needs: [] },
    { text: 'A trader at the market has been selling under the agreed price, and a crowd is expected at the stall tomorrow', needs: ['market'] },
    { text: 'Someone saw a guild master buy from a trader outside the guild', needs: ['guild'] },
  ]),
  resource_scarcity: Object.freeze([
    { text: 'The neighbours are about to turn out a household caught hoarding, which swears it was keeping the goods for others', needs: [] },
    { text: 'A carter offers to fetch what is short from elsewhere, if someone will pay half the price before he sets out', needs: [], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
    { text: 'A family that cannot pay the prices asked is selling its last good tools to buy what it needs', needs: [] },
    { text: 'With the place going hungry, a sack of food has gone missing from a household that had little to spare', needs: ['famine'] },
    { text: 'Households are hiding what they can before tomorrow, when a party is due to take supplies for the war', needs: ['war: at war'] },
    { text: 'A boat has come in loaded with what is short, and its master is asking twice what anyone here can pay', needs: ['navigable'], excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
  ]),
  external_threat: Object.freeze([
    { text: 'Somebody who sells to frightened people is making the danger out to be worse than it is', needs: [], excludes: ['war: peace'] },
    { text: 'Those who want a fight are hiding that there is a way to come to terms', needs: [], excludes: ['war: peace'] },
    { text: 'A rider brings fresh news of the danger tonight, and it does not match what the last one said', needs: [], excludes: ['crisis: under_siege'] },
    { text: 'A family is packing to leave before dawn, and the neighbours are trying to stop them spreading panic', needs: [], excludes: ['crisis: under_siege'] },
    { text: 'Someone nobody here knows has been asking about the paths in and out, and has asked for a bed for the night', needs: [], excludes: ['crisis: under_siege'] },
    { text: 'A stretch of the wall is crumbling, and there are not enough people to mend it', needs: ['walls'] },
    { text: 'Those who keep order are calling for volunteers, and the first to come forward surprised everyone', needs: ['guardPresence'] },
    { text: 'The beasts that threaten this place have left tracks beside a well-used path, closer in than ever before', needs: ['crisis: monster_pressure'] },
  ]),
  succession_crisis: Object.freeze([
    { text: 'One of the would-be successors is giving a feast tonight, and every guest will be counted', needs: [] },
    { text: "A would-be successor is offering coin to have a rival's supporters watched", needs: [] },
    { text: 'A letter meant for one would-be successor has reached another, and both now know what it says', needs: [] },
    { text: 'A household that has backed no one is visited by each side in turn, and has asked for protection from both', needs: [] },
    { text: 'A council member who has not yet said whom they back had their house broken into last night', needs: ['ruler: council'] },
    { text: "With the seat empty, the seal used on the place's business has gone missing", needs: ['crisis: succession_void'] },
  ]),
  outside_debt: Object.freeze([
    { text: 'The one who kept the accounts of the loans has gone missing a week before the collectors are due', needs: [] },
    { text: 'A family that would bear the cost is moving its goods out of the place, one cart at a time', needs: [], excludes: ['crisis: under_siege'] },
    { text: 'The outside power has sent word of the day it will collect, and wants to know who will meet its people', needs: [], excludes: ['crisis: under_siege'] },
    { text: "A household wants back the goods that were taken against the debt, before the creditors leave with them", needs: ['crisis: indebted'] },
    { text: 'A wealthy household offers to pay the debt itself, in return for a say in how the place is run', needs: ['prosperity: ≥ prosperous'] },
    { text: 'A trader at the market is selling off stock cheap before the collectors arrive, and seems to know the day', needs: ['market'] },
  ]),
  legitimacy_crisis: Object.freeze([
    { text: "Those in charge want to know who painted a challenge to their right to rule where everyone will see it at dawn", needs: [] },
    { text: 'A speaker who questions the right to rule is due at a gathering tonight. Those in charge mean to stop it', needs: [] },
    { text: 'Someone who says that those in charge have no right to rule has been offered a post by them, and has not yet answered', needs: [] },
    { text: 'The rebels have seized a store of supplies, and its keeper is missing', needs: ['crisis: insurgency'] },
    { text: 'A preacher of the new faith is telling crowds that those in charge rule without blessing', needs: ['crisis: religious_conversion'] },
  ]),
  corruption_scandal: Object.freeze([
    { text: 'Copies of the evidence are being passed from hand to hand, and one of them is different from the rest', needs: [] },
    { text: 'An official named in the evidence is selling property in a hurry', needs: [] },
    { text: 'Someone has offered to buy the evidence outright, for more than it seems worth', needs: [] },
    { text: 'The hearing on the evidence is set for next week, and the clerk who was to read it out has fallen ill', needs: ['court sits'] },
    { text: 'One of those who betrayed the place is named in the evidence, under another name', needs: ['crisis: recently_betrayed'] },
    { text: 'A trader who paid dues to the corrupt has kept every receipt, and is deciding whom to give them to', needs: ['market'] },
  ]),
});

/**
 * HOOKS-CURES A (the chair, 21:41 UTC 2026-11-20; the chair's rule 2, A LITERAL HAS ONE HOME): a pool line the timeline's
 * template already holds (`historyData.js :: HISTORICAL_EVENTS_DATA`, the entry whose `type` is the kind, its `plotHooks`)
 * is NOT copied here; it is NAMED by its index there (`plotHook`), with THIS pool's own `needs` / `excludes` beside it
 * (several differ from the template's: the pool's stand), and `at`, its index in the composed pool, which is the
 * presumption ledger's line id. `troubleHooksOf.js :: troubleHookPool` composes each kind's pool at the call site:
 * `TROUBLE_HOOKS[kind]` in order, each named line placed at its `at`.
 * @type {Readonly<Record<string, ReadonlyArray<Readonly<{ at: number, plotHook: number, needs: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>>>>}
 */
export const TROUBLE_HOOK_TEMPLATE_LINES = Object.freeze({
  crime_wave: Object.freeze([
    { at: 0, plotHook: 0, needs: [] },
    { at: 1, plotHook: 1, needs: ['watch', 'organised crime'] },
  ]),
  guild_conflict: Object.freeze([
    { at: 0, plotHook: 0, needs: ['guild'] },
    { at: 1, plotHook: 1, needs: ['guild'] },
  ]),
  resource_scarcity: Object.freeze([
    { at: 0, plotHook: 0, needs: ['market'] },
    { at: 1, plotHook: 1, needs: [] },
    { at: 2, plotHook: 2, needs: [] },
  ]),
  external_threat: Object.freeze([
    { at: 2, plotHook: 2, needs: [] },
  ]),
  succession_crisis: Object.freeze([
    { at: 0, plotHook: 0, needs: ['ruler: lord'] },
    { at: 1, plotHook: 1, needs: [], excludes: ['ruler: council', 'ruler: elder', 'ruler: occupier', 'crisis: succession_void'] },
    { at: 2, plotHook: 2, needs: [], excludes: ['ruler: council', 'ruler: elder', 'ruler: occupier', 'crisis: succession_void'] },
  ]),
  outside_debt: Object.freeze([
    { at: 0, plotHook: 0, needs: [] },
    { at: 1, plotHook: 1, needs: [], excludes: ['crisis: under_siege'] },
    { at: 2, plotHook: 2, needs: [] },
  ]),
  legitimacy_crisis: Object.freeze([
    { at: 0, plotHook: 0, needs: [] },
    { at: 1, plotHook: 1, needs: [] },
    { at: 2, plotHook: 2, needs: [] },
  ]),
  corruption_scandal: Object.freeze([
    { at: 0, plotHook: 0, needs: [] },
    { at: 1, plotHook: 1, needs: [] },
    { at: 2, plotHook: 2, needs: [] },
  ]),
});
