/**
 * hookThemes.js — THE CLOSED HOOK-THEME VOCABULARY (wave HK-1,
 * docs/DESIGN_HOOK_NONREDUNDANCY.md §3).
 *
 * THE DEFECT THIS SERVES: the draw registry (hookVariety.js) stopped a settlement
 * emitting the SAME authored string twice, and the aggregator's exact-text +
 * echo-family layers stopped the same prose reading twice across tabs. Neither
 * sees the remaining case: two DIFFERENT authored strings telling the SAME BEAT
 * ("a hidden debt", worn by two different actors). Naming the beat is what makes
 * that case machine-visible, and a beat can only be named from a CLOSED
 * vocabulary (the finite-semantics law: typed buckets only, never free text and
 * never a model's opinion).
 *
 * WHAT THIS MODULE IS: a lookup, nothing else. `themeOfText(prose)` answers with
 * one member of HOOK_THEMES for prose that IS an authored template, and
 * `UNTYPED` for everything else. It never scores, never rewrites, never guesses.
 *
 * HK-LAW-3 — FREE PROSE IS NEVER THEME-JUDGED. The lookup is EXACT (modulo the
 * case/whitespace/edge-punctuation folding every hook key in this estate uses):
 * no prefix matching, no substring matching, no similarity. A DM's edited hook,
 * an AI-bucketed custom hook, and a legacy free string all answer `untyped`, and
 * the retention layer is required to leave `untyped` hooks alone. Machine taste
 * is not authorized over human prose, so the classifier must be incapable of
 * mistaking human prose for an authored template.
 *
 * WHY THIS FILE LIVES IN src/domain AND NOT src/generators (moved 2026-08-07).
 * It was authored under src/generators, but three of its five consumers are domain
 * modules (dossier/plotHooks.js, dossier/hookRetention.js, hookEscalation.js), and
 * those edges REDDENED tests/build/domainGeneratorsBoundary.js: the domain is the pure
 * kernel every other layer trusts, so it must not reach UP into generators. The cure
 * for that ratchet is inversion, never a widened baseline — and inversion is free here
 * because this module is a zero-import leaf that imports nothing from either layer. It
 * therefore moved DOWN to the layer that must not reach up; the two generator-side
 * consumers (npcGenerator.js, hookVariety.js) now reach DOWN into domain, which is the
 * already-established permitted direction. Nothing about the module's content changed.
 *
 * WHY THE TEMPLATES ARE SPELLED OUT HERE rather than derived by importing the
 * pools: this module is a ZERO-IMPORT LEAF. Its dossier-side consumers
 * (src/domain/dossier/**) would, by reaching into src/data/npcData.js, pull the
 * whole NPC data table across a chunk boundary they do not otherwise cross.
 * (HK-3 added a generator-side consumer too — hookVariety.js takes UNTYPED for
 * its draw registry — and the leaf property is what keeps that import free:
 * importing this module drags nothing behind it, in either direction.) The
 * duplication is not unguarded —
 * tests/lint/hookThemeTotality.walker.test.js asserts EXACT set equality in both
 * directions against the live pools, so an added, edited, or deleted template
 * reds the gate on the same commit that moves it. (Recorded per §3's
 * "implementer's pick per pool".)
 *
 * RELATIONSHIP TENSIONS ARE KEYED DIFFERENTLY (and deliberately). Relationship
 * tension prose is produced by CLOSURES that interpolate the two NPC names
 * (src/data/npcData.js STRESS_ECONOMIC_EFFECTS[*].tension via `pairProse`), so
 * the rendered string is never a fixed template and an exact-text key could
 * never match it. Those pools are therefore tagged at the ARCHETYPE KEY — the
 * stable id the generator already stamps onto every relationship as
 * `archetypeKey` — which is still an exact lookup on a closed key space, and is
 * the §3 arm for "inline where a pool already holds objects". The three tension
 * variants of one archetype are the SAME beat retold (that is what makes them
 * variants), so one theme per archetype is the correct grain.
 */
import { asThePoolsSpell } from './display/poolSpelling.js';

/**
 * THE CLOSED SET. Closure is the law; membership is owner-tunable (J-HK-3 —
 * the owner signs or amends this list at HK-1 review). Adding a member is a
 * vocabulary amendment; adding a FREE-TEXT theme is a design defect.
 * @type {readonly string[]}
 */
export const HOOK_THEMES = Object.freeze([
  'hidden_debt',
  'forbidden_love',
  'secret_identity',
  'divided_loyalty',
  'smuggling',
  'blackmail',
  'rivalry',
  'betrayal',
  'corruption',
  'succession',
  'faith_crisis',
  'vanished_person',
  'forbidden_knowledge',
  'old_wound',
  'looming_threat',
  'scarcity_pressure',
  'crime_ring',
  'outsider_suspicion',
  'ambition',
  'grief',
]);

/** The answer for prose that is not an authored template. NEVER a theme: the
 *  retention layer must treat it as "hands off" rather than as a bucket. */
export const UNTYPED = 'untyped';

/** @type {ReadonlySet<string>} */
const THEME_SET = new Set(HOOK_THEMES);

/**
 * Is this string a member of the closed vocabulary? (The walker's closure check
 * and the retention layer's defensive read both go through here, so "is a
 * theme" has exactly one spelling.)
 * @param {unknown} theme
 * @returns {boolean}
 */
export function isHookTheme(theme) {
  return typeof theme === 'string' && THEME_SET.has(theme);
}

/**
 * The lookup key for a hook string: lowercased, whitespace-collapsed, edge
 * quotes/whitespace/terminal punctuation stripped. Deliberately the SAME folding
 * `normHookText` applies in src/domain/dossier/plotHooks.js, so a hook that the
 * exact-text dedup layer considers one string is also one key here. It is a
 * FOLD, not a fuzzy match: two different sentences never collapse together.
 * @param {unknown} text
 * @returns {string}
 */
export function hookThemeKey(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^["'\s]+|["'\s.!?]+$/g, '')
    .trim();
}

/**
 * The authored NPC loyalty/secret pool (src/data/npcData.js NPC_FACTION_LOYALTY),
 * template → theme. This pool is the measured defect: an ~11-string category is
 * drawn once or twice by EVERY NPC in a settlement, so it is where "different
 * actors, same beat" is manufactured.
 *
 * Order mirrors the pool's own category order and index order — kept that way
 * so a reviewer can read the two files side by side. The walker enforces the
 * agreement; this comment only explains it.
 * @type {ReadonlyArray<readonly [string, string]>}
 */
const AUTHORED_HOOK_THEMES = Object.freeze(/** @type {ReadonlyArray<readonly [string, string]>} */ ([
  // ── government (24) ──
  ["A sealed letter arrived for them three weeks ago. They haven't opened it. They won't say why.", 'forbidden_knowledge'],
  ["They've been quietly buying up property in a district that hasn't been announced as a development site. Yet.", 'corruption'],
  ["One of their staff has started asking questions about records from seven years ago. They've been reassigned twice already.", 'old_wound'],
  ['A merchant they spoke against has started praising them in public, and will not say why.', 'blackmail'],
  ["Their most trusted advisor hasn't been seen in four days. The official story changes each time it's told.", 'vanished_person'],
  ["They know who committed a crime the guard is currently investigating. They're not telling the guard.", 'divided_loyalty'],
  ["Someone has been leaving anonymous notes in their office pointing to a colleague's corruption. The notes are accurate.", 'corruption'],
  ["They've been meeting privately with someone from outside the settlement whose identity they won't disclose.", 'outsider_suspicion'],
  ['A routine appointment they made three weeks ago has been rescheduled four times. Each time they initiated the change.', 'hidden_debt'],
  ['Someone who publicly supports them is being paid by someone who opposes them. They know this.', 'betrayal'],
  ['They received a deposition in a civil case that, if acted on, would be correct, and would ruin someone they need.', 'divided_loyalty'],
  ["A clerk in their office has been copying letters at night, and the copies have turned up in a rival's hands.", 'betrayal'],
  ['They signed an order last month on bad information, and the family it ruined has learned whose seal is on it.', 'old_wound'],
  ['A petition they set aside has gathered names from half their street, and the people who signed it want an answer this week.', 'rivalry'],
  ['Someone is collecting fees in their name, and the people paying think the receipts are honest.', 'corruption'],
  ['Their deputy has started answering questions meant for them, and people have begun going to the deputy first.', 'ambition'],
  ["An old ruling of theirs is being used to take a widow's house, and they cannot undo it without admitting the mistake.", 'old_wound'],
  ['They promised the same post to two people, and both have already told their families.', 'rivalry'],
  ['A ledger they swore was complete is missing the pages for one season, and an auditor is coming to read it.', 'corruption'],
  ['Their sister has been taking gifts from people who need their signature, and they found out from the person who paid most.', 'corruption'],
  ['They were seen leaving a house they had no business in, on the night its owner disappeared.', 'vanished_person'],
  ['A rule they wrote to stop one abuse has opened the door to another, and the people using it are their friends.', 'corruption'],
  ['Someone has forged their seal well enough to fool their own staff, and three orders went out under it before anyone noticed.', 'betrayal'],
  ['They owe their post to a patron who has started asking for repayment in favours they cannot grant openly.', 'hidden_debt'],
  ['A decision they gave in haste has been quoted back to them as precedent, by someone they would never have given it to.', 'old_wound'],
  ['They have been asked to witness a boundary, and both sides have offered them the same gift.', 'corruption'],
  ['Someone has been answering letters in their name, politely and well, and they have only just found out.', 'secret_identity'],
  ['A complaint against them has been withdrawn without a word, and they do not know who persuaded the complainant.', 'looming_threat'],
  ["They hold a paper that proves a neighbour's claim and ruins a friend's, and both know it is in their keeping.", 'divided_loyalty'],
  ['An old favour they did for a family is being called a bribe by people who were not there.', 'corruption'],
  ['They counted what was held in common and signed the tally, and it has since been found short.', 'corruption'],
  ['Two people have each been told, by someone, that they were promised the same strip of ground.', 'rivalry'],
  ['They were asked to keep a name off a list, did so, and have now been asked who told them to.', 'blackmail'],
  ['Someone repeated to them, word for word, a judgement they have not yet given.', 'betrayal'],
  ['They have learned that a fine they levied was paid by someone other than the person fined, and nobody will say why.', 'hidden_debt'],
  ['The person who held their duty before them has begun giving advice to those who dislike their answers.', 'rivalry'],
  ['They turned away a petitioner last year who has since prospered, and their own requests must now go through that person.', 'old_wound'],
  ['A dispute they settled by splitting the difference has left both sides certain they were bought.', 'rivalry'],
  ['They have been thanked, warmly and in public, for a kindness they did not do and would not have done.', 'secret_identity'],
  ['Their name was added to a document after they signed beneath a shorter one.', 'betrayal'],
  ['They agreed to look the other way once, for a good reason, and the same person is back with a worse one.', 'corruption'],
  ['They are the only one left who remembers how an old agreement was really made, and two parties now need them to remember it differently.', 'forbidden_knowledge'],
  ['They gave their word on behalf of others without asking them, and the others have just found out what was promised.', 'betrayal'],
  ['Someone they punished fairly has become well liked, and the story of the punishment is being retold without the reason.', 'old_wound'],
  ['They have been offered a higher place by people who would need them to stay silent about how the last holder left it.', 'ambition'],
  ['A child of an important family did something that cannot be overlooked, and they are the one who saw it.', 'divided_loyalty'],
  ['They let a small wrong stand to keep the peace, and it has grown into a custom.', 'corruption'],
  ['Every side in a quarrel has named them as the one person it would trust to judge, which they do not take as praise.', 'divided_loyalty'],
  // ── military (24) ──
  ['Three guards have gone missing in the same district on night patrol. The report filed says they deserted.', 'vanished_person'],
  ['Weapons from the armoury have been disappearing in small quantities for months. The inventory matches, somehow.', 'smuggling'],
  ["They received orders from above that contradict what they know to be right. They haven't acted on either yet.", 'divided_loyalty'],
  ['A prisoner in their custody knows something valuable. So does someone with reason to ensure they never speak.', 'looming_threat'],
  ["They've noticed the same group of faces at multiple locations where incidents occurred. No one else has.", 'outsider_suspicion'],
  ["Someone is paying their soldiers more than their salary. The soldiers aren't saying who.", 'corruption'],
  ['A spy they turned is now being turned back, and feeding information in both directions.', 'betrayal'],
  ["The ambush that killed two of their best people wasn't random. Someone knew the patrol route.", 'betrayal'],
  ['A recruit they turned away has since joined a different outfit. The different outfit is now paying them to monitor this one.', 'rivalry'],
  ['They are carrying out orders they believe are wrong. They have not yet decided at what point they stop carrying them out.', 'divided_loyalty'],
  ["A weapons cache they were responsible for is smaller than it should be. They haven't reported it yet.", 'smuggling'],
  ['Two of the people under their command have been settling a private quarrel with drawn steel, and the rest are picking sides.', 'rivalry'],
  ['An old comrade has turned up asking for a favour that could cost them their post if anyone learns of it.', 'divided_loyalty'],
  ['They signed for supplies that never arrived, and the merchant who sold them is already spending the money.', 'corruption'],
  ['Someone under their command has been selling duty rosters to people who want to know when the roads are empty.', 'betrayal'],
  ['A report they wrote years ago blamed the wrong person for a death, and the right one has just come back.', 'old_wound'],
  ['Their second has been meeting with the people they answer to, and orders have started arriving without passing through them.', 'ambition'],
  ['A deserter they let go quietly has been caught elsewhere and is telling everyone who let them walk.', 'divided_loyalty'],
  ['They have been ordered to clear a family off land the family has worked for generations, and the order is lawful.', 'divided_loyalty'],
  ['The pay chest came up short again this month, and the only other key belongs to someone they trust.', 'betrayal'],
  ['A local family has been feeding the people under their command for free, and now expects a favour in return.', 'hidden_debt'],
  ['One of their best people has asked to be released, and will not say what they are afraid of.', 'looming_threat'],
  ['Tracks they were told to ignore lead from the edge of the fields to a camp nobody has reported.', 'looming_threat'],
  ['They lost a wager to someone who now wants payment as a closed eye on one particular night.', 'hidden_debt'],
  ['One of the people under their command salutes an officer who is not there, every morning, and the others have stopped laughing.', 'grief'],
  ['They were promised relief at their post by a date that has passed twice, and the messages have stopped explaining.', 'looming_threat'],
  ['A blade issued under their hand was found where a killing was done, and its mark is in their own book.', 'looming_threat'],
  ['Someone under their command wrote home about what they saw on a certain night, and the letter has been read aloud in the wrong house.', 'forbidden_knowledge'],
  ['They gave a password to nine people, and a tenth used it.', 'betrayal'],
  ['An order reached them a day late, and the day mattered; the messenger insists it was handed over on time.', 'betrayal'],
  ['They have been asked to speak well of an officer they know to be a coward, and the asking came with a promotion.', 'corruption'],
  ['Two of their people swear they saw lights where nobody should be, and a third, who was closer, swears there was nothing.', 'looming_threat'],
  ['They trained someone who now commands people on the other side of a quarrel, and who knows exactly how they think.', 'rivalry'],
  ['The best of the people under their command cannot read, has hidden it for years, and has just been handed written orders.', 'secret_identity'],
  ['They owe their life to someone they have since been told to arrest.', 'divided_loyalty'],
  ['A family whose son died under their command sends them a gift on the same day every year, and this year sent a question instead.', 'grief'],
  ['They have counted the people under their command three times this week and reached three different numbers.', 'vanished_person'],
  ["Someone has been drilling young men in a field at dusk, well, and without anyone's leave.", 'looming_threat'],
  ['They punished one of their own harshly to make an example, and have since learned the charge was false.', 'old_wound'],
  ['A map they drew from memory for their superiors has turned up, copied, in the hands of a carter.', 'betrayal'],
  ['Their people have started obeying their second a breath faster than they obey them.', 'rivalry'],
  ['They were told to stand down on a night when something happened, and have never been told who gave the word.', 'corruption'],
  ['A veteran under their command has begun to refuse one particular duty, calmly, and will take any punishment before explaining.', 'old_wound'],
  ['They accepted a horse as a gift from a man who has since been named in a matter they must look into.', 'corruption'],
  ['The rations for their people are a little better than they should be, and they have decided not to ask why.', 'corruption'],
  ['Someone has been generous to the people under their command and asks them only about the weather and the hours they keep.', 'outsider_suspicion'],
  ['They have been offered a better command by letter, from a name they cannot find in any list.', 'ambition'],
  ['One of their people came back from leave with money, a new scar, and a story that changes with the listener.', 'secret_identity'],
  // ── religious (18) ──
  ['A parishioner confessed something to them three months ago. The information is dangerous. They cannot act on it.', 'forbidden_knowledge'],
  ['The holy relic in their keeping is not what everyone believes it is. Only they know this.', 'faith_crisis'],
  ["Someone has been leaving offerings at the shrine that shouldn't be possible. The site has been sealed.", 'looming_threat'],
  ["A novice has the gift. They know what that means for the novice. They're not sure what to do.", 'secret_identity'],
  ['They received a directive from the hierarchy that contradicts their own theology. Compliance is expected.', 'faith_crisis'],
  ["A healing they performed was successful in a way they cannot explain. It's happened twice now.", 'faith_crisis'],
  ['Their predecessor left a sealed letter to be opened at their death; it never was, and it is still where it was left.', 'old_wound'],
  ['A member of their congregation is systematically working against the faith. From inside it.', 'betrayal'],
  ['They have been asked to perform a ceremony they have theological objections to. The person asking has leverage.', 'blackmail'],
  ["A donation was made to the institution under conditions the donor didn't disclose publicly. The conditions are becoming relevant.", 'hidden_debt'],
  ['They know which of the current leadership will be the next to fall from grace. They are waiting.', 'succession'],
  ['A family has asked them to bury someone the faith forbids burying, and has offered a gift too large to refuse quietly.', 'faith_crisis'],
  ['The offerings have doubled this season, and they cannot find out who is giving or why.', 'hidden_debt'],
  ['A preacher from outside has been drawing their congregation away, and saying things about them that are partly true.', 'rivalry'],
  ["They married a couple in secret at one family's request, and the other family has just found out.", 'forbidden_love'],
  ['A child in their care claims to hear the god speak, and the child has been right three times.', 'faith_crisis'],
  ['They have stopped believing, have told no one, and still lead the prayers every week.', 'faith_crisis'],
  ['Someone has been reading the private letters kept in their care, and two of those letters were confessions.', 'blackmail'],
  ['A grave in their keeping has been opened and closed again with great care, and nothing they can find is missing.', 'looming_threat'],
  ['They gave a blessing over a venture that has since ruined three families, and the families have asked what it was worth.', 'faith_crisis'],
  ['Someone attends every rite, stands at the back, and leaves before the end; nobody in the congregation knows the face.', 'outsider_suspicion'],
  ['A dying person gave them a thing to pass on and a name to pass it to, and the name belongs to no one living here.', 'vanished_person'],
  ["They have been asked to say whether a child's birth was lawful, and the true answer disinherits the child.", 'succession'],
  ['Two elders of the congregation read the same teaching in opposite ways, and each has asked them to rebuke the other.', 'divided_loyalty'],
  ['The alms they hand out have been turning up for sale.', 'corruption'],
  ['They preached against a sin last month, in general terms, and four people have since come to ask how they knew.', 'forbidden_knowledge'],
  ['A rite they have performed for years was taught to them wrongly, and they have just learned what that means for everyone it was said over.', 'faith_crisis'],
  ['They were offered a greater charge elsewhere and refused it, and the congregation wants to know what keeps them here.', 'ambition'],
  ['A penitent keeps confessing to something that has not happened yet.', 'looming_threat'],
  ['The oldest book in their keeping has a page cut out, cleanly, and the cut is new.', 'forbidden_knowledge'],
  ['They buried someone nameless with full rites, and a name, a different one each time, keeps being left on the grave.', 'secret_identity'],
  ['A generous giver wants one thing in return for a new roof: that a certain family be turned away at the door.', 'corruption'],
  ['They comforted a widow more warmly than was wise, and the congregation has started counting their visits.', 'forbidden_love'],
  ['Someone has been answering the prayers left with them in writing, in a hand that is not theirs, and the answers have been good advice.', 'secret_identity'],
  ['They are certain a recent death was not natural, and the family has asked them, kindly, to say the usual words and no more.', 'divided_loyalty'],
  ['A rival teacher of the same faith has offered to debate them in public, and they are not sure they would win.', 'rivalry'],
  // ── economy (24) ──
  ["A shipment they weren't expecting arrived and is now in their warehouse. They don't know who sent it or what to do.", 'smuggling'],
  ["A business rival has offered them a partnership with terms so good it must be a trap. They can't find the trap.", 'rivalry'],
  ['One of their most reliable suppliers has gone dark. The goods are still arriving. Someone else is sending them.', 'smuggling'],
  ['They have evidence of price-fixing across the whole market. Publishing it helps their competition as much as their customers.', 'corruption'],
  ["A young trader has been undercutting them in ways that shouldn't be possible on their claimed capital.", 'crime_ring'],
  ["Someone is buying up their debts. Quietly. They don't know who, or why, or when they plan to call them in.", 'hidden_debt'],
  ['A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.', 'smuggling'],
  ["Their master craftsman is talking to a rival. They haven't confronted them. They're not sure what they'd do.", 'betrayal'],
  ["A contract they signed in difficult times has a clause they didn't fully read. Someone has read it.", 'hidden_debt'],
  ["They have been slowly acquiring a controlling interest in a competitor through intermediaries. The competitor hasn't noticed yet.", 'ambition'],
  ['A supplier is providing goods of uncertain provenance. The price is too good to ask questions. People have started asking questions.', 'smuggling'],
  ['A buyer has paid them in advance for a whole season of goods, far above the price, and will not say what the goods are for.', 'smuggling'],
  ['Their bookkeeper has been taking a little from every sale for years, and the books balance only because the bookkeeper wrote them.', 'betrayal'],
  ["A partner died owing them money, and the partner's heir says the debt was paid in a letter nobody can find.", 'hidden_debt'],
  ['They sold a batch they knew was bad, and the customer it sickened is now asking who supplied it.', 'corruption'],
  ['A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.', 'rivalry'],
  ['They have promised the same order to two buyers, and both are due to collect on the same morning.', 'scarcity_pressure'],
  ['A lender has bought the note on their shop and wants it settled by the end of the month.', 'hidden_debt'],
  ['Their scales were tested and found heavy in their favour, and they swear someone changed them overnight.', 'corruption'],
  ['A family they put out of business has opened again under a new name, two doors down.', 'rivalry'],
  ['Someone has been selling cheaper and worse goods under their mark, and customers are blaming them.', 'rivalry'],
  ['They have quietly stopped paying a supplier who cannot afford to take them to law.', 'hidden_debt'],
  ['A crate came to them by mistake, and the people who meant to receive it have started asking around for it.', 'smuggling'],
  ['Their apprentice has been offered a partnership by a rival, on condition that the apprentice brings the recipes.', 'betrayal'],
  ["A customer has returned a piece of their work with a complaint that describes someone else's faults exactly.", 'rivalry'],
  ['They have found that an old account in their books was settled twice, and the second payer has never asked for it back.', 'hidden_debt'],
  ['Their prices have been matched to the coin by a rival for a month, as if someone were reading their slate each night.', 'betrayal'],
  ['A buyer who always haggled has begun paying whatever is asked, and looking over one shoulder while doing it.', 'looming_threat'],
  ['They took on a hand out of pity, and the hand knows the trade better than they do and will not say where it was learned.', 'secret_identity'],
  ['Someone has offered to buy their whole business at a fair price, on condition that they never ask who the buyer is.', 'secret_identity'],
  ["Their name stands on a bond for a partner's venture, and the partner has begun selling off the tools.", 'hidden_debt'],
  ['An old customer has left them a debt in a will instead of a payment, and the heirs expect them to collect it from someone dangerous.', 'hidden_debt'],
  ['They have been asked to price a thing they are certain was stolen, by someone they cannot afford to refuse.', 'crime_ring'],
  ['Two of their oldest customers have fallen out, and each has said they will take their custom elsewhere if the other is served.', 'divided_loyalty'],
  ["They undersold a rival to ruin last year, and the rival's child has just asked them for work.", 'old_wound'],
  ['A sum is missing from their strongbox, and the only other key is held by the person they trust most.', 'betrayal'],
  ['They have made something flawed for someone important, and it has not failed yet.', 'looming_threat'],
  ['Their best worker has asked for wages in advance three times this season and has begun to flinch at callers.', 'hidden_debt'],
  ["A tally they keep for a neighbour's trade shows the neighbour is failing, and the neighbour has just asked them for a loan.", 'scarcity_pressure'],
  ['They were paid in coin that turned out false, and they have already spent half of it.', 'crime_ring'],
  ['A rival has started praising their goods to everyone, loudly, and they cannot work out what it is costing them.', 'rivalry'],
  ['They hold a pledge against a loan, and the pledge is worth far more than the borrower seems to know.', 'ambition'],
  ['An order has come to them that only they could fill, for a thing no honest buyer would want made.', 'forbidden_knowledge'],
  ["Their old master's heir says the business was only ever lent to them, and has a paper.", 'succession'],
  ['Someone has been paying their workers a little extra to say what is made, for whom, and when.', 'corruption'],
  ['They gave credit to half the street through a hard season, and the street has quietly agreed that nobody will be the first to pay.', 'scarcity_pressure'],
  ['A customer died owing nothing and left them everything, and the family wants to know what they did to earn it.', 'succession'],
  ['They have been keeping two lists of prices, one for friends, and both have been left where anyone could read them.', 'corruption'],
  // ── criminal (18) ──
  ["One of their people is talking to the guard. They don't know which one yet. They're watching.", 'betrayal'],
  ['A valuable item came through their network recently. Three different parties have asked about it quietly.', 'smuggling'],
  ["Someone in the government takes their money and someone else's, and they do not know which side will be sold first.", 'corruption'],
  ['A job went wrong in a way that suggests information was leaked. They have three suspects.', 'betrayal'],
  ["They're protecting someone from something worse. The someone doesn't know and wouldn't thank them.", 'divided_loyalty'],
  ['The same new face has turned up at three of their jobs, and they have put someone on to follow the newcomer.', 'outsider_suspicion'],
  ['The guard captain has a file. They know because someone who works for the guard captain also works for them.', 'corruption'],
  ['Someone tried to rob them, and did it like a professional: no noise, the lock picked, nothing touched but the strongbox.', 'looming_threat'], // TAIL-TIES (T3): the pool's reworded line
  ['Two of their people have started running jobs of their own, and are telling newer hands that the old boss is finished.', 'ambition'],
  ['A debt they called in was paid by someone they have never met, and that person now wants to meet.', 'hidden_debt'],
  ['A load of theirs was taken on the road by people who knew the day, the route and the password.', 'betrayal'],
  ['Someone has been using their name to frighten shopkeepers, and the shopkeepers have begun paying the wrong people.', 'crime_ring'],
  ['A child they pay to carry messages has stopped coming, and the last message never arrived.', 'vanished_person'],
  ['An honest official they have never managed to buy has started asking about one of their fronts by name.', 'looming_threat'],
  ['They are holding goods for someone who has stopped answering, and the goods are beginning to draw attention.', 'smuggling'],
  ['A rival crew has offered peace, and the offer arrived on the same day one of their people went missing.', 'rivalry'],
  ['Someone in their own crew has been skimming, and the sum matches exactly what a rival is now spending.', 'betrayal'],
  ['A family they once ruined has a son who has just come of age, and he has started asking where they sleep.', 'old_wound'],
  ['A lock they have opened a dozen times has been changed, and the old one has been left on their own table.', 'looming_threat'],
  ['Someone has been paying their informants more for silence than they pay for talk.', 'rivalry'],
  ['They moved a thing for a client without asking what it was, and the client has since come back to ask them what it was.', 'smuggling'],
  ['One of their people has found a conscience, or says so, and has started giving things back.', 'betrayal'],
  ['A mark they chose at random turned out to know their name and where the takings are kept.', 'looming_threat'],
  ['They have been offered a pardon in exchange for one name, and the name is someone they love.', 'divided_loyalty'],
  ['The hiding place only they knew has been emptied and swept, and a single coin left in the middle of the floor.', 'betrayal'],
  ['An old partner is about again after years away, has made no contact, and has been seen twice near where they sleep.', 'old_wound'],
  ['They took a small job as a favour, and the person robbed has not reported it, which frightens them more than a hue and cry.', 'looming_threat'],
  ['Someone is doing their kind of work on their ground, better, and leaving them a share they did not ask for.', 'rivalry'],
  ['A youngster they brought in has started keeping a tally of everything, in writing, and says it is only to learn.', 'forbidden_knowledge'],
  ['They were paid to frighten someone who did not frighten, and who has since sent them a polite invitation.', 'looming_threat'],
  ['A false name they retired years ago has started running up debts again.', 'secret_identity'],
  ['The person who taught them the trade is dying and wants to confess everything, with names.', 'old_wound'],
  ["They have been buying a certain person's silence for years, and have just learned that the person never knew anything.", 'corruption'],
  ['A buyer has paid them double for a thing that is worthless, and they cannot work out what they have really sold.', 'smuggling'],
  ['Two of their people have fallen in love, and each has separately asked to be let go.', 'forbidden_love'],
  ['They keep a second set of friends who think them honest, and one of those friends has just been asked to look into them.', 'secret_identity'],
  // ── magic (8) ──
  ["An experiment failed in a way that shouldn't be possible. The results have been sealed. They're still thinking.", 'forbidden_knowledge'],
  ['A student asked them a question three weeks ago that they still cannot answer, and the student has not asked again.', 'forbidden_knowledge'],
  ['Something in the settlement is absorbing ambient magical energy. The readings are increasing.', 'looming_threat'],
  ["They've been approached by someone who knows things about their research that were never made public.", 'blackmail'],
  ['An old colleague has sent a message asking for a meeting. The colleague was declared dead six years ago.', 'vanished_person'],
  ['The ward on their vaults was not broken but bypassed, which only someone who knew how it was made could do.', 'betrayal'],
  ['They have two competing theories about what is happening to magic in this region. Both are alarming.', 'looming_threat'],
  ['Someone has been making inquiries about their past research. Not the published work, the unpublished work.', 'outsider_suspicion'],
  ['A book they lent came back with notes in the margin, in their own hand, that they do not remember writing.', 'forbidden_knowledge'],
  ['Their assistant has started finishing their work at night, correctly, and by a method they never taught.', 'forbidden_knowledge'],
  ['A measurement they have taken every day for years has begun to drift, and only inside their own rooms.', 'looming_threat'],
  ['Someone has paid in advance for an answer to a question they are afraid to look into.', 'forbidden_knowledge'],
  ['A rival has published a result they reached first and told no one about.', 'betrayal'],
  ['They destroyed their notes on one line of inquiry, and someone they have never met has written to ask how it is going.', 'outsider_suspicion'],
  ['An instrument they built to answer to one thing has started answering to a person instead.', 'secret_identity'],
  ['They were asked to confirm that something is harmless, said so, and are no longer sure.', 'looming_threat'],
  // ── other (40) ──
  ['They overheard two people they know settle a bribe, and do not know whom to tell.', 'forbidden_knowledge'],
  ["A regular customer has stopped coming. The reason they've been given doesn't make sense.", 'vanished_person'],
  ["Someone left an item in their care and hasn't returned. The item is valuable. The absence is now suspicious.", 'vanished_person'],
  ['Three different people have asked them the same unusual question. None of them knew each other.', 'outsider_suspicion'],
  ["They found something hidden in a place it shouldn't be. They put it back. They haven't told anyone.", 'forbidden_knowledge'],
  ['A traveller passed through asking which nights their door is left unbarred, and was gone by morning.', 'outsider_suspicion'],
  ['Something they were told had been burned has turned up for sale.', 'old_wound'],
  ['They have seen the same unmarked cart pass their door three nights running, and have not wondered why.', 'forbidden_knowledge'],
  ['Their oldest friend has started paying for drinks with new silver and will not say where it came from.', 'betrayal'],
  ["They've been offered money to not ask questions about something they hadn't even started asking about.", 'corruption'],
  ['A document they were asked to witness contained a clause they noticed at the time and said nothing about.', 'hidden_debt'],
  ["Their predecessor left something behind (in a place where it shouldn't have been), and they haven't reported finding it.", 'old_wound'],
  ['A neighbour has accused them of moving a fence, and the neighbour has witnesses who were not there.', 'rivalry'],
  ["They lent their savings to a friend who has since left, and the friend's family says there was no loan.", 'hidden_debt'],
  ['Their landlord has doubled the rent and will lower it only if they report on the family next door.', 'blackmail'],
  ['A letter addressed to them was opened before it arrived, and the sender says it carried money.', 'betrayal'],
  ['Their son has been seen at night with people who do not work, and comes home with coin.', 'crime_ring'],
  ['A customer paid them with a ring that someone else has reported stolen.', 'smuggling'],
  ['They saw an accident that was no accident, and the person responsible knows they saw it.', 'looming_threat'],
  ["An inheritance they did not expect has arrived from a relative they never met, along with that relative's debts.", 'hidden_debt'],
  ['Their spouse has been making payments to someone every month for years, and will not say who.', 'blackmail'],
  ['Two neighbours have each asked them to stand witness in the same dispute, on opposite sides.', 'divided_loyalty'],
  ['They told a lie to protect a friend, and the friend is now repeating it to people who matter.', 'betrayal'],
  ['A child they took in as a favour has family who want the child back, and want paying for the years.', 'old_wound'],
  ["Their best customer owes them a year's takings and has started avoiding their street.", 'hidden_debt'],
  ['Someone has been asking the neighbours what time they leave in the morning and when they come home.', 'looming_threat'],
  ['A tool they lent out came back broken, and the borrower insists it was broken when it left.', 'rivalry'],
  ['They have been invited to the wedding of someone who once ruined their family, and refusing would be noticed.', 'old_wound'],
  ['A purse they found and kept has a rightful owner, and that owner has started asking around.', 'hidden_debt'],
  ['Their partner in a small venture has disappeared with the takings and left the debts in their name.', 'betrayal'],
  ['A family they look after has stopped answering the door, and the shutters have stayed closed for a week.', 'vanished_person'],
  ['They agreed to hold a parcel for a traveller, and two different people have since come to collect it.', 'smuggling'],
  ['An old letter of theirs, written in anger years ago, has been shown to the person it was about.', 'old_wound'],
  ['Their apprentice has been talking to a rival, and came back with an offer to buy them out.', 'ambition'],
  ['Someone keeps paying off their small debts around the place before they can, and has left no name.', 'secret_identity'],
  ['A cousin has arrived to stay without warning, and spends every day watching one particular house.', 'outsider_suspicion'],
  ['They found a name scratched into their door overnight, and it belongs to someone who died last winter.', 'looming_threat'],
  ['Their savings were hidden in a place only one other person knew, and the savings are gone.', 'betrayal'],
  ["A neighbour's quarrel with them has gone before the people who settle disputes, and the hearing is next week.", 'rivalry'],
  ['Someone close to them has been ill in a way nobody can name, and recovers whenever one particular visitor stays away.', 'looming_threat'],
  ['A key they have never seen before has appeared on their own ring, and it fits a door they pass every day.', 'forbidden_knowledge'],
  ['A grave they tend for the family has fresh flowers on it every week, and nobody in the family is leaving them.', 'grief'],
  ['They were paid to carry a message and forgot it for a week, and the person it was meant for has since been hurt.', 'old_wound'],
  ['Someone has been sleeping under their roof when they are out, and leaves the place cleaner than they found it.', 'outsider_suspicion'],
  ['A debt they paid off years ago has been presented again, with a paper that carries their own mark.', 'hidden_debt'],
  ["They were named in a dead neighbour's last words, and nobody will tell them what was said.", 'forbidden_knowledge'],
  ['A friend has asked them to swear to something they did not see, and has offered nothing for it, which worries them more.', 'divided_loyalty'],
  ['They have been left out of a gathering everyone they know was asked to, and no one will say whose doing it was.', 'rivalry'],
  ['Something of theirs was returned by someone who should not have known whose it was.', 'outsider_suspicion'],
  ["They buried something for a friend years ago, and the friend's heir has come asking where.", 'succession'],
  ['A rumour about them is going round, and the detail in it is one only they and one other person knew.', 'betrayal'],
  ['Their name has been put forward for a duty they never asked for, by someone who wishes them ill.', 'rivalry'],
  ["They stood surety for a neighbour's loan, and the neighbour has stopped meeting their eye.", 'hidden_debt'],
  ['A dog that is not theirs waits at their door each morning, and its owner has not been seen for days.', 'vanished_person'],
  ['They have been asked to choose between two old friends who no longer speak, and both have set the same day.', 'divided_loyalty'],
  ['A small sum is left on their step every month, and they have started to depend on it without knowing whose it is.', 'hidden_debt'],
  ['Someone has been telling people that they owe a favour, and is collecting on it around the place.', 'hidden_debt'],
  ['They recognized a face from a bad time in their past, and the face recognized them.', 'old_wound'],
  ['A promise of marriage made for them as a child has been remembered by the other family.', 'forbidden_love'],
  ["A neighbour's animals have sickened, and theirs is the only name anyone is saying.", 'rivalry'],
  ['They have found the same small mark chalked on three doors, and their own is one of them.', 'looming_threat'],
  ['A relative they quarrelled with has died and left them one thing: a locked box and no key.', 'grief'],
  ['They agreed to keep a secret before they heard it, and now wish they had asked first.', 'forbidden_knowledge'],
  ['A gift arrives for them at every turn of the season, each finer than the last, and never a name with it.', 'forbidden_love'],
  ['They were the last to see a neighbour who has not come home, and they have told the story three slightly different ways.', 'vanished_person'],
  ['A thing they sold in good faith has turned out to be worth a great deal, and the buyer has stopped greeting them.', 'rivalry'],
  ['Their mark is on a paper they do not remember signing, and the paper gives away something that is theirs.', 'betrayal'],
  ['Two people who hate each other have each started being kind to them in the same week.', 'divided_loyalty'],
  ['They have noticed that every house they visit loses something small soon after, and others have noticed too.', 'outsider_suspicion'],
  ['A child was left in their doorway with a note that names them and nothing else.', 'secret_identity'],
  ['They owe their life to someone who has now asked for one thing in return, and it is not a small thing.', 'hidden_debt'],
  ['Somebody has been mending their fence and sweeping their step by night, and they do not find it kind.', 'looming_threat'],
  ["They gave evidence in a quarrel years ago, and the loser's family has moved in across the way.", 'old_wound'],
  ['A thing they threw away has been brought back to them twice, wrapped, by someone who does not knock.', 'looming_threat'],
  ['They have learned by accident what a neighbour is truly worth, and the neighbour has learned that they know.', 'blackmail'],
  ['A friend who seemed to be dying told them where something is hidden, and the friend has since recovered.', 'forbidden_knowledge'],
  ["They hold the only key to a neighbour's strongbox, and the neighbour has died without saying who should have it.", 'succession'],
  ['Someone has been copying the way they dress and speak, and has started calling on the people they know.', 'secret_identity'],
  ['They kept quiet when someone else took the blame for a thing they did, and that person has just come to ask them why.', 'old_wound'],
  ['A wager they made as a joke has been won by the other party, who is not treating it as a joke.', 'hidden_debt'],
  ['They promised a dying friend to look after someone, and that someone has turned out to have enemies.', 'divided_loyalty'],
  ['A neighbour has been wearing something that was buried with a member of their family.', 'grief'],
  ['They have been given the wrong change, in their favour, by the same person three times running.', 'hidden_debt'],
  ['Their roof was mended while they were away, and the bill has gone to someone they have never heard of.', 'secret_identity'],
  ['A song about them is being sung where they cannot quite hear the words.', 'rivalry'],
  ['They share a name with someone who has done something unforgivable, and people have stopped asking which one they are.', 'secret_identity'],
  ['An old sweetheart has moved into the same street, married, and nods to them as if they had never met.', 'forbidden_love'],
  ['They were given a fine thing in thanks, and have since seen its twin on someone who says theirs was stolen.', 'crime_ring'],
  ['Only one other person still alive knows what they did years ago, and that person has started drinking.', 'blackmail'],
  ['They were chosen to hold the stakes in a wager, and one of the parties has died.', 'hidden_debt'],
  ['They have been asked to stand sponsor to a child whose father nobody will name.', 'secret_identity'],
  ['Someone who did them a good turn asked only for their name in return, and has been using it.', 'betrayal'],
  ["They wrote two letters in one evening and are fairly sure they sealed each in the other's cover.", 'looming_threat'],
  ['A thing they said in drink has become a promise in the mouths of those who heard it.', 'hidden_debt'],
  ['They cannot find the paper that proves the roof over their head is theirs, and someone has politely asked to see it.', 'looming_threat'],
  ["A neighbour's child follows them everywhere and has started repeating what they say at home.", 'forbidden_knowledge'],
  ['They have been left a share in something by a person they wronged, and cannot tell whether it is forgiveness.', 'old_wound'],
  ['Someone they turned away from their door on a bad night was found dead in the morning.', 'grief'],
  ['They have paid a small sum every month for years for a reason nobody remembers, and the collector has just stopped coming.', 'vanished_person'],
  ['Two people have come to them separately to ask whether the other can be trusted.', 'divided_loyalty'],
  ['A youth they once caught stealing and let go has grown up and come to thank them, a little too publicly.', 'old_wound'],
  ['They buried a keepsake in the wrong place years ago, and someone is about to dig there.', 'forbidden_knowledge'],
  ['The friend who always loses to them at dice has started winning, and smiling.', 'rivalry'],
  ['They have been asked to speak at a burial for someone they could not stand.', 'grief'],
  ['A new neighbour knows the inside of their house too well for a first visit.', 'outsider_suspicion'],
  ['They overpaid a debt by mistake, and the lender insists the sum was exact.', 'hidden_debt'],
  ["They have been asked to keep a neighbour's savings safe from the neighbour's own family.", 'divided_loyalty'],
  ['Something they made or mended has been used to hurt someone.', 'old_wound'],
  ["They know who has been stealing from a neighbour, and it is the neighbour's own child.", 'forbidden_knowledge'],
  ['A bargain they struck on a handshake is remembered differently by the other hand.', 'rivalry'],
  ['They have been sent the bill for a funeral they did not order, for a person they do not know.', 'secret_identity'],
  ['Someone sits where they used to sit, and nobody has told them why.', 'rivalry'],
  ['They were taught a remedy by their grandmother, and the last person they gave it to has not woken.', 'looming_threat'],
  ['A neighbour they nursed through an illness has left without thanks and has been speaking ill of the care.', 'betrayal'],
  ['They kept a lost thing in hope of a reward, and now no reward is offered and the owner is in real need.', 'hidden_debt'],
  ['An old enemy has asked, through a friend, to be forgiven before dying, and wants an answer today.', 'old_wound'],
  ['A meal they cooked for a gathering made no one ill but one, and that one is important.', 'looming_threat'],
  ['They are the only witness to a kindness that the doer wants kept secret and the receiver wants known.', 'divided_loyalty'],
  ['People have begun asking their advice on a matter they know nothing about, because of something a friend said of them.', 'secret_identity'],
  ['They took the blame for something small long ago, and it is now being counted as the first of several.', 'looming_threat'],
  // ── small_settlement (18) ──
  ['Everyone in the settlement is behaving slightly differently towards a visitor from outside. Not unfriendly, careful.', 'outsider_suspicion'],
  ['There is a building no one talks about, goes into, or mentions. It is clearly maintained. No one will say by whom.', 'forbidden_knowledge'],
  ['The oldest resident refuses to speak about a specific year. Others confirm the year exists. No one remembers what happened.', 'old_wound'],
  ['Something is left at the crossroads each new moon. No one admits to leaving it. It is always gone by morning.', 'faith_crisis'],
  ['Two families who should be feuding are recently, unexpectedly civil. Neither will explain why.', 'rivalry'],
  ['A child has been asking questions about a person no one has heard of, insisting this person lived here recently.', 'vanished_person'],
  ['The well gives good water. The spring above it dried up three years ago. No one mentions this.', 'looming_threat'],
  ["They buried someone last season that they refer to only as 'the traveller'. They will not say more.", 'grief'],
  ['The family that has always mended the common track says it is theirs to close, and has closed it.', 'rivalry'],
  ["A cow belonging to one family was found dead in another family's field, and the two families no longer speak.", 'rivalry'],
  ['Someone has been moving the boundary stones at night, a little each time, always in the same direction.', 'rivalry'],
  ['A young couple from two families who do not speak have been seen together, and both families have noticed.', 'forbidden_love'],
  ['The person who settled every quarrel here has died, and two neighbours both expect to take their place.', 'succession'],
  ['A pedlar who comes every spring did not come this year, and the goods everyone ordered were paid for in advance.', 'vanished_person'],
  ['Someone has been taking eggs and bread from doorsteps, a little at a time, and nobody has caught them.', 'scarcity_pressure'],
  ['An outsider has offered to buy the best field for twice what it is worth, and the owner is tempted.', 'outsider_suspicion'],
  ['The oldest family has started keeping its children indoors after dark, and will not say what they saw.', 'looming_threat'],
  ['A letter came for a neighbour who has been dead for years, and the seal on it is one nobody here knows.', 'forbidden_knowledge'],
  ['The bell that calls people in was rung last night, and everyone was already home.', 'looming_threat'],
  ['One house keeps a place laid at table for someone, and the family gives a different name each time they are asked.', 'vanished_person'],
  ['Every household has been missing one small thing since the last feast, and nobody wants to be the first to accuse.', 'rivalry'],
  ['A stone with a name cut in it was turned up in digging, and the name is that of someone still alive.', 'looming_threat'],
  ['The two oldest neighbours have not spoken in forty years, and one has just sent the other a gift.', 'old_wound'],
  ['Somebody has been mending things by night, a gate, a roof, a broken step, and nobody will own to it.', 'secret_identity'],
  ['The dogs here all bark at one doorway and nowhere else.', 'looming_threat'],
  ['A sum collected for the common need has been counted by three people, who reached three totals.', 'corruption'],
  ['The best house has stood empty since its family left, and a light was seen in it this week.', 'looming_threat'],
  ['Children here have a counting rhyme that names a neighbour, and the neighbour wants to know who taught it to them.', 'forbidden_knowledge'],
  ['Everyone agrees there was a fire once, and no two people agree on which house it was.', 'old_wound'],
  ['One household has stopped coming to gatherings, sends its share on time, and has hung its shutters with cloth.', 'grief'],
  ['Someone has been leaving a share of everything at one door, and the people behind that door say they never asked.', 'hidden_debt'],
  ['A marriage everyone expected has been called off, and both families are being very polite about it.', 'forbidden_love'],
  ['The oldest tree on the boundary was felled in the night, and it stood on the line between two holdings.', 'rivalry'],
  ['Someone has paid what one family owed to every neighbour at once, and the family is more frightened than pleased.', 'hidden_debt'],
  ['A grave marker has been moved a few paces, neatly, and the ground under its old place has been dug.', 'forbidden_knowledge'],
  ['People here have begun barring their doors, which they never did, and nobody will say what started it.', 'looming_threat'],
]));

/**
 * Relationship archetype key → theme (src/data/npcData.js
 * STRESS_ECONOMIC_EFFECTS). Keyed by `archetypeKey`, which
 * generators/npcGenerator.js stamps onto every generated relationship.
 * @type {Readonly<Record<string, string>>}
 */
export const THEME_OF_REL_ARCHETYPE = Object.freeze({
  econ_crim_blur: 'corruption',
  econ_crim_exploitation: 'crime_ring',
  mil_crim_corruption: 'corruption',
  mil_crim_suppression: 'rivalry',
  econ_mil_contract: 'smuggling',
  rel_mil_crusader: 'faith_crisis',
  rel_crim_fraud: 'corruption',
  mag_crim_market: 'forbidden_knowledge',
  gov_econ_dependence: 'hidden_debt',
  gov_mil_friction: 'rivalry',
  peer_rivalry: 'ambition',
  mentor_legacy: 'succession',
  mutual_leverage: 'blackmail',
  wary_alliance: 'betrayal',
  genuine_respect: 'divided_loyalty',
  old_debt: 'hidden_debt',
  family_complication: 'succession',
  bitter_history: 'old_wound',
  // TIES 2: the new kinds (data/people/widenedTieLines.js)
  patron_favour: 'ambition',
  elder_counsel: 'succession',
  shared_calling: 'betrayal',
  shared_allegiance: 'divided_loyalty',
  precedence_rivals: 'rivalry',
  long_acquaintance: 'old_wound',
  conscience_counsel: 'faith_crisis',
  money_on_account: 'hidden_debt',
  secret_between: 'blackmail',
});

/** Built once at module init: folded key → theme. @type {Map<string, string>} */
const THEME_BY_KEY = new Map(AUTHORED_HOOK_THEMES.map(([template, theme]) => [hookThemeKey(template), theme]));
/** The pools' own lines as they are written, each with the answer the fold gives it: a draw asks this of a whole pool. @type {Map<unknown, string>} */
const THEME_AS_WRITTEN = new Map(AUTHORED_HOOK_THEMES.map(([template]) => [template, THEME_BY_KEY.get(hookThemeKey(asThePoolsSpell(template))) || UNTYPED]));

/**
 * The templates this module claims to tag, verbatim. Exported for the totality
 * walker ONLY — it is the walker's side of the exact-set-equality check against
 * the live pools. Not for runtime use.
 * @returns {string[]}
 */
export function taggedTemplates() {
  return AUTHORED_HOOK_THEMES.map(([template]) => template);
}

/**
 * THE CLASSIFIER. One member of HOOK_THEMES for an authored template; `untyped`
 * for everything else — free prose, DM edits, AI-bucketed custom content, and
 * any authored string this module has not been taught.
 *
 * "Not taught" answering `untyped` rather than throwing is deliberate: an
 * untagged hook is merely EXEMPT from theme retention (it keeps its place in the
 * projection), so the failure mode of a missed tag is lost coverage, never a
 * dropped hook. The walker is what stops a missed tag surviving a commit.
 *
 * @param {unknown} text hook prose
 * @returns {string} a HOOK_THEMES member, or UNTYPED
 */
export function themeOfText(text) {
  return THEME_AS_WRITTEN.get(text) ?? (THEME_BY_KEY.get(hookThemeKey(asThePoolsSpell(/** @type {string} */ (text)))) || UNTYPED);
}

/**
 * The relationship arm: theme for a generated relationship's archetype key.
 * @param {unknown} archetypeKey the `archetypeKey` stamped on the relationship
 * @returns {string} a HOOK_THEMES member, or UNTYPED
 */
export function themeOfRelArchetype(archetypeKey) {
  return (typeof archetypeKey === 'string' && THEME_OF_REL_ARCHETYPE[archetypeKey]) || UNTYPED;
}
