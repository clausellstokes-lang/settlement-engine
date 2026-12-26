/**
 * src/data/safetyDescLines.js — THE SAFETY LINE'S POOLS (PLACE-1's first unit, 2026-11-20; the owner's order to fix the
 * sameness fault; `docs/chair/2026-11-20/content/place/safetyDesc-MEASURE.md` §D, approved by the chair at 16:47 UTC with
 * the build brief's amendments: the watch's night row dropped, no new atom, the city's Unsafe line in, walls row 4 reworded).
 * The chair's read of 18:36 UTC added 21 rows (TINY_MODERATE 10–15, MIXED_OPENING 8–10, MIXED_FORCE.garrison 8–9, .watch 7–8,
 * .none 8–10, MIXED_CORNERS 8–12; `safetyDesc-VILLAGE-LINES.md`) and the threat-family declarations (`excludes: ['crisis: threat']`)
 * on the three "safe enough" openings and on the Travelers advice: the branches run only where no threat-family crisis stands.
 *
 * The Defense tab's safety line (`economicState.safetyProfile.safetyDesc`) printed one sentence in up to 73 of 100 places a
 * size. Each sentence slot of the branches above the bar draws from its pool here, through
 * `safetyProfile.js :: generateSafetyProfile` (`drawDeclared` with `kernel/proseHash.js :: pickVariantMixed`, keyed
 * `${seed}::safetyProfile:safetyDesc:<slot>`; no roll). Every row is a declared line (`drawDeclared.js`'s shape): its
 * `needs` / `excludes` are atoms of `factVocabulary.js`, read at the writer by `factsOf({ institutions, tier, config })`;
 * no row reads a hideable fact (the chair's condition of 16:51 UTC: the line prints on player and public pages).
 * INDEX 0 IS TODAY'S SENTENCE, declaring only what its branch guarantees: a falsy seed prints today's line byte for byte.
 * A wall note keeps its leading space (it is appended to the line).
 *
 * Pure data: the rows and their pool names, nothing else.
 */

/** Moderate, thorp and hamlet (the whole line before the wall note). */
export const TINY_MODERATE = Object.freeze([
  Object.freeze({ text: 'The neighbours keep an eye on one another, and everyone soon hears of any trouble.' }),
  Object.freeze({ text: 'Everyone here knows everyone, so trouble is hard to hide.' }),
  Object.freeze({ text: 'In a place this small, a wrong done is known to all by nightfall.' }),
  Object.freeze({ text: 'The neighbours keep order here, and little happens that one of them does not see.' }),
  Object.freeze({ text: 'The households look out for one another, and a quarrel or a theft is soon talked of.' }),
  Object.freeze({ text: 'Strangers are noticed here, and so is anything that goes missing.' }),
  Object.freeze({ text: 'People here watch over one another\'s doors.' }),
  Object.freeze({ text: 'The neighbours watch one another, and the militia turns out if there is real trouble.', needs: ['militia'] }),
  Object.freeze({ text: 'Few strangers come this far, and the neighbours keep an eye on one another.', needs: ['route: isolated'] }),
  Object.freeze({ text: 'A place this size keeps few secrets.' }),
  Object.freeze({ text: 'Anyone who does wrong here does it to a neighbour, and people do not soon forget.' }),
  Object.freeze({ text: 'Every household knows the others\' business, which keeps most quarrels small.' }),
  Object.freeze({ text: 'The neighbours do not miss much.' }),
  Object.freeze({ text: 'Trouble here is settled among neighbours, mostly before it grows.' }),
  Object.freeze({ text: 'Folk here look in on one another, and news goes from house to house.' }),
  Object.freeze({ text: 'There are few places here to do wrong unseen.' }),
]);

/** Moderate, village and larger: the opening sentence. */
export const MIXED_OPENING = Object.freeze([
  Object.freeze({ text: 'It is not safe everywhere.' }),
  Object.freeze({ text: 'Some parts of the place are safer than others.' }),
  Object.freeze({ text: 'How safe it is depends on the place and the hour.' }),
  Object.freeze({ text: 'Most of the place is safe enough, though not all of it.', excludes: ['crisis: threat'] }),
  Object.freeze({ text: 'It is safe enough on the busy ways, riskier towards the edges.', excludes: ['crisis: threat'] }),
  Object.freeze({ text: 'Not every quarter is equally safe.', needs: ['tier: ≥ town'] }),
  Object.freeze({ text: 'The market and the busy streets are safe enough. The rest needs more care.', needs: ['market', 'tier: ≥ village'], excludes: ['crisis: threat'] }),
  Object.freeze({ text: 'Order holds in most of the place, but not everywhere.' }),
  Object.freeze({ text: 'It is safer here by day than by night.' }),
  Object.freeze({ text: 'The outskirts are rougher than the parts that are well used.' }),
  Object.freeze({ text: 'Most trouble here keeps to the edges and the late hours.' }),
]);

/** Moderate, village and larger: the force sentence, by the branch's force (the writer's order: garrison, watch, militia, none). */
export const MIXED_FORCE = Object.freeze({
  garrison: Object.freeze([
    Object.freeze({ text: 'The garrison patrols the main paths; the quieter spots are risky after dark.', needs: ['garrison'] }),
    Object.freeze({ text: 'The garrison patrols the main streets. At night the quiet ones are not safe.', needs: ['garrison', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The back ways are riskier after dark than the main streets, where soldiers of the garrison walk.', needs: ['garrison', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The garrison keeps the main thoroughfares. It can be dangerous to leave them at night.', needs: ['garrison'] }),
    Object.freeze({ text: 'The garrison and the watch share the main streets between them. The quiet ones are less safe after dark.', needs: ['garrison', 'watch', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The quieter spots are a risk after dark, though the garrison holds the gates and patrols the main streets.', needs: ['garrison', 'gate', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The garrison is seen on every main street by day. The quieter spots are no place to be after dark.', needs: ['garrison', 'force walks by day', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The garrison patrols the market and the main streets. Elsewhere it is risky to be out at night.', needs: ['garrison', 'market', 'tier: ≥ village'] }),
    Object.freeze({ text: 'Garrison soldiers keep to the main streets, and so does anyone sensible after dark.', needs: ['garrison', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The garrison is mostly to be seen on the main ways. Off them, the nights can be dangerous.', needs: ['garrison'] }),
  ]),
  watch: Object.freeze([
    Object.freeze({ text: 'The watch covers the main paths; the quieter spots are risky after dark.', needs: ['watch'] }),
    Object.freeze({ text: 'The watch covers the main streets. The quiet ones are not safe at night.', needs: ['watch', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The watch keeps to the main streets; the side lanes after dark are another matter.', needs: ['watch', 'tier: ≥ village'] }),
    Object.freeze({ text: 'Watchmen walk the main streets. Away from them, people take their chances after dark.', needs: ['watch', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The watch holds the gates and walks the main streets, which leaves the quieter spots risky after dark.', needs: ['watch', 'gate', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The watch is seen on the main streets by day, but the quieter spots are dangerous at night.', needs: ['watch', 'force walks by day', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The quieter spots are a risk after dark, though the watch keeps an eye on the market and the main streets.', needs: ['watch', 'market', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The watch makes its rounds of the main streets. Past them it can be dangerous after dark.', needs: ['watch', 'tier: ≥ village'] }),
    Object.freeze({ text: 'The watch has the main ways in hand, but not the lanes beside them after dark.', needs: ['watch'] }),
  ]),
  militia: Object.freeze([
    Object.freeze({ text: 'Militia volunteers patrol the main paths; the quieter spots are risky after dark.', needs: ['militia'] }),
    Object.freeze({ text: 'Volunteers of the militia walk the main paths, and people keep to those after dark.', needs: ['militia'] }),
    Object.freeze({ text: 'The militia keeps an eye on the main paths. It can be dangerous to leave them at night.', needs: ['militia'] }),
    Object.freeze({ text: 'The quieter spots are a risk after dark, though militia volunteers look out along the main paths.', needs: ['militia'] }),
  ]),
  none: Object.freeze([
    Object.freeze({ text: 'Locals watch over the main paths; the quieter spots are risky after dark.' }),
    Object.freeze({ text: 'Neighbours look out along the main paths. Anyone who leaves them at night takes a risk.' }),
    Object.freeze({ text: 'The people who live along the main paths watch them. The quieter spots are less safe after dark.' }),
    Object.freeze({ text: 'Locals watch over the main ways themselves. They do not answer for the quieter spots after dark.' }),
    Object.freeze({ text: 'The villagers keep an eye on the main paths. The quiet spots can be dangerous at night.', needs: ['tier: village'] }),
    Object.freeze({ text: 'Stallholders and neighbours keep an eye on the market and the main paths. It is riskier in the quieter spots after dark.', needs: ['market'] }),
    Object.freeze({ text: 'Locals keep an eye on the road through and the main paths, but not on every quiet spot after dark.', needs: ['route: road'] }),
    Object.freeze({ text: 'The quieter spots are a risk after dark, though locals keep an eye on the crossroads and the main paths.', needs: ['route: crossroads'] }),
    Object.freeze({ text: 'Most comings and goings on the main paths are seen by someone. In the quieter spots after dark they are not.' }),
    Object.freeze({ text: 'Doors and windows face the main paths, and someone is usually looking out; the dark spots off them are another matter.' }),
    Object.freeze({ text: 'By day little passes on the main paths unseen. The nights are riskier, above all in the quieter spots.' }),
  ]),
});

/** Moderate, village and larger: the corners sentence. */
export const MIXED_CORNERS = Object.freeze([
  Object.freeze({ text: 'Residents know which corners to avoid.' }),
  Object.freeze({ text: 'There are places here that most people stay out of.' }),
  Object.freeze({ text: 'A few lanes are best left alone.', needs: ['tier: ≥ village'] }),
  Object.freeze({ text: 'It is as well not to linger in some places.' }),
  Object.freeze({ text: 'Trouble is mostly in the same few places, and people keep clear of them.' }),
  Object.freeze({ text: 'Some streets are avoided even by people who live close to them.', needs: ['tier: ≥ village'] }),
  Object.freeze({ text: 'Residents give the worst corners a wide berth.' }),
  Object.freeze({ text: 'Anyone who lives here can say which ways are best avoided.' }),
  Object.freeze({ text: 'A newcomer does well to ask which places to steer clear of.' }),
  Object.freeze({ text: 'Some turnings are not worth the risk after dark.' }),
  Object.freeze({ text: 'Residents keep to the places they know once night falls.' }),
  Object.freeze({ text: 'Ask any neighbour which spots to avoid.' }),
  Object.freeze({ text: 'People who have lived here for years walk round the risky spots.' }),
]);

/** The Moderate wall note, both branches (printed where the walls stand). */
export const MODERATE_WALLS = Object.freeze([
  Object.freeze({ text: ' The trouble stays inside the walls and off the roads beyond.', needs: ['walls'] }),
  Object.freeze({ text: ' With the palisade up, any trouble is the work of somebody inside it.', needs: ['palisade'] }),
  Object.freeze({ text: ' Behind the palisade, what trouble there is comes from within.', needs: ['palisade'] }),
  Object.freeze({ text: ' The walls see to what comes from outside, but the trouble here starts at home.', needs: ['walls'] }),
  Object.freeze({ text: ' Most trouble here starts inside the walls.', needs: ['walls'], excludes: ['palisade'] }),
  Object.freeze({ text: ' The gates are watched, and trouble from outside rarely gets in.', needs: ['gate', 'guardPresence'] }),
  Object.freeze({ text: ' The walls guard the approaches, and the risk is inside.', needs: ['walls'] }),
  Object.freeze({ text: ' Whoever comes in has to pass the gates, so the trouble is mostly home-made.', needs: ['gate'] }),
  Object.freeze({ text: ' The garrison keeps the walls. What goes wrong inside them is the place\'s own doing.', needs: ['walls', 'garrison'] }),
]);

/** Unsafe: the opening sentence. */
export const UNSAFE_OPENING = Object.freeze([
  Object.freeze({ text: 'There is a lot of crime, and it shows.' }),
  Object.freeze({ text: 'Crime here is common, and nobody pretends otherwise.' }),
  Object.freeze({ text: 'Crime goes on in the open here.' }),
  Object.freeze({ text: 'Crime here does not let up, as anyone can see.' }),
]);

/** Unsafe with a garrison: the garrison sentence. */
export const UNSAFE_GARRISON = Object.freeze([
  Object.freeze({ text: 'The garrison is overwhelmed or corrupt.', needs: ['garrison'] }),
  Object.freeze({ text: 'The garrison cannot keep up with it.', needs: ['garrison'] }),
  Object.freeze({ text: 'The garrison is too stretched, or too easily bought, to stop it.', needs: ['garrison'] }),
  Object.freeze({ text: 'Neither the garrison nor the watch keeps pace with it.', needs: ['garrison', 'watch'] }),
]);

/** Unsafe with a watch and no garrison: the watch sentence. */
export const UNSAFE_WATCH = Object.freeze([
  Object.freeze({ text: 'The watch has far more than it can do.', needs: ['watch'] }),
  Object.freeze({ text: 'The watch cannot be everywhere, and the thieves know it.', needs: ['watch'] }),
  Object.freeze({ text: 'There is more trouble here than the watch can answer.', needs: ['watch'] }),
  Object.freeze({ text: 'The watch does what it can, which is not enough.', needs: ['watch'] }),
]);

/** Unsafe: the advice (no travellers come in under a siege: every row excludes it). */
export const UNSAFE_ADVICE = Object.freeze([
  Object.freeze({ text: 'Travellers are advised to move in groups and keep valuables hidden.', excludes: ['crisis: threat'] }), // the threat family (siege among it): the outside class's families, the branch's guarantee
  Object.freeze({ text: 'Visitors are told to keep together and keep their purses out of sight.', excludes: ['crisis: siege'] }),
  Object.freeze({ text: 'Newcomers who show anything worth taking soon lose it.', excludes: ['crisis: siege'] }),
  Object.freeze({ text: 'In the market, people keep a hand on their purses and go in company.', needs: ['market'], excludes: ['crisis: siege'] }),
]);

/** Unsafe: the wall note (printed where the walls stand). */
export const UNSAFE_WALLS = Object.freeze([
  Object.freeze({ text: ' The walls do nothing about what happens inside them.', needs: ['walls'] }),
  Object.freeze({ text: ' The walls were built against what comes from beyond, and are no help with this.', needs: ['walls'] }),
  Object.freeze({ text: ' The gates are kept, but the trouble is already inside.', needs: ['gate', 'guardPresence'] }),
]);

/** Safe: the opening sentence. Under a live crime wave every row gives way to one twin (`safetyLineTruth.js :: CRIME_WAVE_TWINS`), so the slots after it say nothing of how little crime there is. */
export const SAFE_OPENING = Object.freeze([
  Object.freeze({ text: 'Crime exists but is well-managed.' }),
  Object.freeze({ text: 'There is a little crime.' }),
  Object.freeze({ text: 'What crime there is seldom gets far.' }),
  Object.freeze({ text: 'Crime is kept in hand here.' }),
  Object.freeze({ text: 'Now and then someone is robbed or cheated.' }),
  Object.freeze({ text: 'Crime happens here, but not often, and it rarely goes unanswered.' }),
  Object.freeze({ text: 'Wrongs are done here as anywhere, and most are put right.' }),
  Object.freeze({ text: 'Most nights here pass quietly.' }),
]);

/** Safe: the force sentence, by the branch's force. */
export const SAFE_FORCE = Object.freeze({
  garrison: Object.freeze([
    Object.freeze({ text: 'There is a garrison to call on.', needs: ['garrison'] }),
    Object.freeze({ text: 'The garrison comes when it is called.', needs: ['garrison'] }),
    Object.freeze({ text: 'The garrison answers quickly when it is needed.', needs: ['garrison'] }),
    Object.freeze({ text: 'The garrison is often seen in the streets.', needs: ['garrison', 'tier: ≥ village'] }),
  ]),
  watch: Object.freeze([
    Object.freeze({ text: 'The watch is about and does its work.', needs: ['watch'] }),
    Object.freeze({ text: 'The watch comes when it is called.', needs: ['watch'] }),
    Object.freeze({ text: 'It does not take the watch long to come.', needs: ['watch'] }),
    Object.freeze({ text: 'The watch knows its rounds and keeps them.', needs: ['watch'] }),
    Object.freeze({ text: 'The watch makes its rounds, and people know whom to call.', needs: ['watch'] }),
  ]),
  militia: Object.freeze([
    Object.freeze({ text: 'The militia is present and responsive.', needs: ['militia'] }),
    Object.freeze({ text: 'The militia turns out when it is called.', needs: ['militia'] }),
    Object.freeze({ text: 'The militia can be counted on to turn out.', needs: ['militia'] }),
    Object.freeze({ text: 'The militia is called out now and then, and comes.', needs: ['militia'] }),
  ]),
  none: Object.freeze([
    Object.freeze({ text: 'Neighbours notice trouble and deal with it themselves.' }),
    Object.freeze({ text: 'There is no watch; the neighbours deal with trouble themselves.' }),
    Object.freeze({ text: 'Neighbours settle most things between themselves.' }),
    Object.freeze({ text: 'The households keep order among themselves.' }),
    Object.freeze({ text: 'When something is wrong, the neighbours see to it.' }),
    Object.freeze({ text: 'People here keep the peace among themselves.' }),
    Object.freeze({ text: 'Order here is the neighbours\' own work.' }),
  ]),
});

/** Safe: what there is to fear, before the clause on organized crime (`; organized crime has …`, the writer's own). */
export const SAFE_RISK = Object.freeze([
  Object.freeze({ text: 'Petty theft is the main worry' }),
  Object.freeze({ text: 'Most of what goes wrong is petty theft' }),
  Object.freeze({ text: 'Things do go missing' }),
  Object.freeze({ text: 'People here worry mostly about their purses' }),
  Object.freeze({ text: 'The common offence is a small theft' }),
  Object.freeze({ text: 'A cut purse or an empty shelf is the usual complaint' }),
  Object.freeze({ text: 'What people lose, they lose to petty thieves' }),
]);

/** Safe: the court note, printed where a courthouse stands (ROUND 1, 2026-12-25: the note was one sentence in every such place). */
export const SAFE_COURT = Object.freeze([
  Object.freeze({ text: ' With a working court, organized crime treads carefully.', needs: ['court'] }),
  Object.freeze({ text: ' There is a working court, and thieves know it.', needs: ['court'] }),
  Object.freeze({ text: ' Anyone caught stealing goes before the court.', needs: ['court'] }),
]);

/** Safe: the wall note, printed where walls stand with a gate of record. */
export const SAFE_WALLS = Object.freeze([
  Object.freeze({ text: ' The walls keep most trouble outside.', needs: ['walls'] }),
  Object.freeze({ text: ' Little trouble from outside gets past the walls.', needs: ['walls'] }),
  Object.freeze({ text: ' The walls see to most of what comes from outside.', needs: ['walls'] }),
]);
