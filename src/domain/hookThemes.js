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
  ["They have had a sealed letter for three weeks without opening it.", 'forbidden_knowledge'],
  ["They are buying up property in a district where building is planned and not yet announced.", 'corruption'],
  ["One of their staff, already moved to other work twice, keeps asking about records from seven years ago.", 'old_wound'],
  ['A merchant they spoke against has started praising them in public.', 'blackmail'],
  ["Nobody has seen their closest adviser for four days, and the reason given is never the same.", 'vanished_person'],
  ["They have not told the guard that they know who committed the crime it is looking into.", 'divided_loyalty'],
  ["The unsigned notes left in their office about a colleague's corruption are all true.", 'corruption'],
  ["They have been meeting someone from outside the settlement in secret.", 'outsider_suspicion'],
  ['They have put off the same small meeting four times in three weeks.', 'hidden_debt'],
  ['They know that one of their loudest supporters is paid by someone who opposes them.', 'betrayal'],
  ['They have been sent a sworn statement, all of it true, that would ruin someone they need.', 'divided_loyalty'],
  ["Letters copied at night by a clerk in their office have turned up in a rival's hands.", 'betrayal'],
  ['A family ruined by an order they signed last month on bad information has learned whose seal is on it.', 'old_wound'],
  ['Half their street has signed a petition they set aside, and wants an answer this week.', 'rivalry'],
  ['Someone collects fees in their name and gives out receipts that people believe.', 'corruption'],
  ['People have begun going to their deputy with questions meant for them.', 'ambition'],
  ["A mistaken old ruling of theirs is being used to take a widow's house.", 'old_wound'],
  ['They promised the same post to two people, and both have already told their families.', 'rivalry'],
  ['An auditor is coming to read a ledger they swore was complete. The pages for one season are missing.', 'corruption'],
  ['Their sister has been taking gifts from people who need their signature. The one who gave most told them.', 'corruption'],
  ['They were seen leaving a house they had no business in, on the night its owner disappeared.', 'vanished_person'],
  ['A rule they wrote against one abuse is being used for another by friends of theirs.', 'corruption'],
  ['Three orders went out under a forged copy of their seal before anyone noticed.', 'betrayal'],
  ['The patron who got them their post has started asking for favours they cannot grant openly.', 'hidden_debt'],
  ['Someone is holding them to a decision they once gave in haste.', 'old_wound'],
  ['Both sides of a boundary they are to witness have offered them the same gift.', 'corruption'],
  ['They have just found out that someone answers letters in their name, and does it well.', 'secret_identity'],
  ['They would like to know who got a complaint against them withdrawn.', 'looming_threat'],
  ["They hold a paper that proves a neighbour's claim against a friend. Both of them know it.", 'divided_loyalty'],
  ['An old favour they did for a family is being called a bribe by people who were not there.', 'corruption'],
  ['What is held in common has been found short since they counted it and signed the tally.', 'corruption'],
  ['Two people each say that they were promised the same strip of ground.', 'rivalry'],
  ['They kept a name off a list because they were asked to. Now someone wants to know who asked.', 'blackmail'],
  ['Someone repeated to them, word for word, a judgement they have not yet given.', 'betrayal'],
  ['Somebody other than the person fined has paid a fine they set.', 'hidden_debt'],
  ['The person who held their duty before them has begun giving advice to those who dislike their answers.', 'rivalry'],
  ['Someone they turned away last year has done well, and now decides on their own requests.', 'old_wound'],
  ['A dispute they settled by splitting the difference has left both sides certain they were bought.', 'rivalry'],
  ['They were thanked in public for a kindness that was not theirs.', 'secret_identity'],
  ['A document they signed was shorter when they signed it.', 'betrayal'],
  ['The person they once looked the other way for is back, asking for it again.', 'corruption'],
  ['Two parties want them to remember an old agreement differently. Nobody else is left who remembers it.', 'forbidden_knowledge'],
  ['They gave their word for other people, who have only now been told.', 'betrayal'],
  ['Someone they once punished is well liked now, and tells the story without the reason for it.', 'old_wound'],
  ['They have been offered a higher place, if they say nothing about how the last holder left it.', 'ambition'],
  ['They saw a child of an important family do something that cannot be overlooked.', 'divided_loyalty'],
  ['A small wrong they let stand to keep the peace has grown into a custom.', 'corruption'],
  ['Every side in a quarrel wants them as the judge, and they would rather not.', 'divided_loyalty'],
  // ── military (24) ──
  ['Three guards went missing on night patrol in the same district, and the report calls them deserters.', 'vanished_person'],
  ['For months weapons have been leaving the armoury a few at a time, but the inventory matches.', 'smuggling'],
  ["They have not yet carried out an order from above that they think is wrong.", 'divided_loyalty'],
  ['Somebody wants to silence a prisoner in their custody who knows something valuable.', 'looming_threat'],
  ["They've noticed the same group of faces wherever there has been trouble.", 'outsider_suspicion'],
  ["Their soldiers will not say who is paying them extra.", 'corruption'],
  ['A spy they turned is now reporting to both sides.', 'betrayal'],
  ["Whoever laid the ambush that killed two of their best people knew the patrol route.", 'betrayal'],
  ['A recruit they turned away is now paid by another company to spy on them.', 'rivalry'],
  ['So far they have followed orders that they think are wrong.', 'divided_loyalty'],
  ["They have not reported that some of the weapons in their charge are missing.", 'smuggling'],
  ['Two of the people under their command have been settling a private quarrel with drawn steel, and the rest are picking sides.', 'rivalry'],
  ['An old comrade has turned up and asked a favour that could cost them their post.', 'divided_loyalty'],
  ['They signed for supplies that never arrived, and the merchant who sold them is already spending the money.', 'corruption'],
  ['Someone under their command has been selling duty rosters to people who want to know when the roads are empty.', 'betrayal'],
  ['A report they wrote years ago blamed the wrong person for a death, and the right one still lives here.', 'old_wound'],
  ['Orders have started reaching their people through their second.', 'ambition'],
  ['A deserter they let go has been caught elsewhere, and is talking.', 'divided_loyalty'],
  ['They have a lawful order to clear a family off land it has worked for generations.', 'divided_loyalty'],
  ['The pay chest came up short again this month, and the only other key belongs to someone they trust.', 'betrayal'],
  ['The family that has been feeding their people for nothing now wants a favour.', 'hidden_debt'],
  ['One of their best people is afraid of something and has asked to be released.', 'looming_threat'],
  ['Tracks they were told to ignore lead from the edge of the fields to a camp nobody has reported.', 'looming_threat'],
  ['To settle a wager they lost, they are to look away on a certain night.', 'hidden_debt'],
  ['Every morning one of their people salutes an officer who is not there.', 'grief'],
  ['They were promised relief at their post twice, but nobody has come.', 'looming_threat'],
  ['A blade entered in their own book was found where somebody had been killed.', 'looming_threat'],
  ['A letter home about what one of their people saw one night has gone to the wrong house.', 'forbidden_knowledge'],
  ['They gave a password to nine people, and a tenth used it.', 'betrayal'],
  ['An important order reached them a day late. The messenger swears it was handed over on time.', 'betrayal'],
  ['They were promised a promotion if they speak well of an officer they know to be a coward.', 'corruption'],
  ['Two of their people swear they saw lights where nobody should be, and a third, who was closer, swears there was nothing.', 'looming_threat'],
  ['Someone they trained now commands the other side in a quarrel.', 'rivalry'],
  ['The best of their people has just been given written orders but cannot read.', 'secret_identity'],
  ['They owe their life to someone they have since been told to arrest.', 'divided_loyalty'],
  ['This year there was no gift from the family whose son died under their command, only a question.', 'grief'],
  ['They have counted the people under their command three times this week and reached three different numbers.', 'vanished_person'],
  ["Someone has been drilling men in a field at dusk without anyone's leave.", 'looming_threat'],
  ['They punished one of their own harshly to make an example, and have since learned the charge was false.', 'old_wound'],
  ['A carter was found with a copy of a map they drew for their superiors.', 'betrayal'],
  ['Their people look to their second before they obey.', 'rivalry'],
  ['They were told to stand down on a night when something happened, and have never been told who gave the word.', 'corruption'],
  ['A veteran under their command refuses one duty and takes the punishment for it each time.', 'old_wound'],
  ['The man who gave them a horse has been named in a matter they must look into.', 'corruption'],
  ['The rations for their people are better than they should be, and they have decided not to ask.', 'corruption'],
  ['Someone who has been generous to their people asks about the hours they keep.', 'outsider_suspicion'],
  ['A letter offers them a better command. They cannot find the writer in any list.', 'ambition'],
  ['One of their people came back from leave with money, a new scar and a different story for everyone.', 'secret_identity'],
  // ── religious (18) ──
  ['A parishioner confessed something to them three months ago. It is dangerous to know, and they cannot act on it.', 'forbidden_knowledge'],
  ['Only they know that the holy relic in their keeping is not what people believe it is.', 'faith_crisis'],
  ["The shrine has been sealed since someone began leaving offerings there that should not be possible.", 'looming_threat'],
  ["A novice has the gift. They know what it means for the novice but not what to do.", 'secret_identity'],
  ['They are expected to obey an order from above that goes against what they believe.', 'faith_crisis'],
  ["Twice now they have healed someone and could not say how.", 'faith_crisis'],
  ['Their predecessor left a sealed letter to be opened at their death; nobody has opened it.', 'old_wound'],
  ['One of their own congregation is working against the faith.', 'betrayal'],
  ['Someone with a hold over them wants them to perform a ceremony they believe is wrong.', 'blackmail'],
  ["The institution took a gift on conditions that were never made public, and now has to meet them.", 'hidden_debt'],
  ['They know which of the current leadership will be the next to fall from grace. They are waiting for it.', 'succession'],
  ['A family is offering a very large gift if they will bury someone the faith forbids burying.', 'faith_crisis'],
  ['The offerings have doubled this season, and they cannot find out who is giving or why.', 'hidden_debt'],
  ['A preacher from outside has been drawing their congregation away, and saying things about them that are partly true.', 'rivalry'],
  ["They married a couple in secret for one family. The other family has just found out.", 'forbidden_love'],
  ['A child in their care who claims to hear the god has been right three times.', 'faith_crisis'],
  ['They still lead the prayers every week, and nobody knows they have stopped believing.', 'faith_crisis'],
  ['Someone has been reading the private letters in their care, two confessions among them.', 'blackmail'],
  ['Someone opened a grave in their keeping and closed it again with great care. Nothing seems to be missing.', 'looming_threat'],
  ['Three families ruined by a venture they blessed want an answer.', 'faith_crisis'],
  ['Someone nobody knows stands at the back of every rite and leaves before the end.', 'outsider_suspicion'],
  ['A dying person gave them something to pass on, but nobody of the name they were given lives here.', 'vanished_person'],
  ["They have been asked whether a child was lawfully born. The truth would disinherit the child.", 'succession'],
  ['Two elders of the congregation disagree about a teaching, and each wants them to rebuke the other.', 'divided_loyalty'],
  ['The alms they hand out have been turning up for sale.', 'corruption'],
  ['Since they preached against a certain sin last month, four people have come to ask how they knew.', 'forbidden_knowledge'],
  ['They have just learned that a rite they have performed for years was taught to them wrongly.', 'faith_crisis'],
  ['The congregation wonders what keeps them here, since they refused a greater charge elsewhere.', 'ambition'],
  ['A penitent keeps confessing to something that has not happened yet.', 'looming_threat'],
  ['Someone has recently cut a page out of the oldest book in their keeping.', 'forbidden_knowledge'],
  ['Someone keeps leaving names on the grave of a nameless person they buried, a different one each time.', 'secret_identity'],
  ['A generous giver will pay for a new roof if they turn a certain family away at the door.', 'corruption'],
  ['The congregation has started counting their visits to a widow.', 'forbidden_love'],
  ['Someone has been writing answers to the prayers left with them, and the advice is good.', 'secret_identity'],
  ['They are certain a recent death was not natural. The family has asked them to say only the usual words.', 'divided_loyalty'],
  ['A rival teacher of the same faith wants to debate them in public, and they might lose.', 'rivalry'],
  // ── economy (24) ──
  ["There is a shipment in their warehouse that they never ordered, and they do not know who sent it.", 'smuggling'],
  ["A business rival has offered them a partnership on terms that are too good, and they cannot find the trap.", 'rivalry'],
  ['One of their most reliable suppliers has gone dark. The goods still arrive, so somebody else is sending them.', 'smuggling'],
  ['They can prove that prices are fixed across the whole market, but saying so would help their rivals too.', 'corruption'],
  ["A new trader keeps undercutting them, and nobody can say where the money for it comes from.", 'crime_ring'],
  ["Someone is buying up their debts. They do not know who it is, or when the debts will be called in.", 'hidden_debt'],
  ['A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.', 'smuggling'],
  ["They have said nothing yet about their master craftsman talking to a rival.", 'betrayal'],
  ["A contract they signed in difficult times has a clause they never read, but someone else has.", 'hidden_debt'],
  ["A competitor has not noticed that they are buying it up piece by piece through other people.", 'ambition'],
  ['A supplier is providing goods of uncertain provenance. The price kept them from asking, but other people have begun to.', 'smuggling'],
  ['A buyer has paid them in advance for a whole season of goods, at far above the price.', 'smuggling'],
  ['For years their bookkeeper has been taking a little from every sale and hiding it in the books.', 'betrayal'],
  ["The heir of a partner who died owing them money says it was paid, but cannot find the letter that proves it.", 'hidden_debt'],
  ['A customer who fell sick from a batch they knew was bad is asking who supplied it.', 'corruption'],
  ['A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.', 'rivalry'],
  ['Two buyers are coming on the same morning to collect the same order.', 'scarcity_pressure'],
  ['A lender has bought the note on their shop and wants it settled by the end of the month.', 'hidden_debt'],
  ['Their scales were found to weigh in their favour. They swear someone changed them overnight.', 'corruption'],
  ['A family they put out of business has opened again under a new name, two doors down.', 'rivalry'],
  ['Customers are blaming them for cheap, bad goods that someone else sells under their mark.', 'rivalry'],
  ['They have quietly stopped paying a supplier who cannot afford to take them to law.', 'hidden_debt'],
  ['A crate came to them by mistake, and people have started asking around for it.', 'smuggling'],
  ['A rival has offered their apprentice a partnership in return for the recipes.', 'betrayal'],
  ["A customer has brought back a piece of their work, complaining of faults that only someone else's work has.", 'rivalry'],
  ['An old account in their books was paid twice, and the second payer has never asked for the money back.', 'hidden_debt'],
  ['For a month a rival has matched their prices to the coin.', 'betrayal'],
  ['A buyer who always haggled now pays whatever is asked and keeps looking over one shoulder.', 'looming_threat'],
  ['A hand they took on out of pity knows the trade better than they do.', 'secret_identity'],
  ['Someone has offered a fair price for their whole business, if they do not ask who is buying.', 'secret_identity'],
  ["A partner whose venture they stood bond for has begun selling off the tools.", 'hidden_debt'],
  ['Instead of payment, an old customer\'s will leaves them a debt to collect from someone dangerous.', 'hidden_debt'],
  ['Someone they cannot afford to refuse wants them to price a thing they are certain was stolen.', 'crime_ring'],
  ['Two of their oldest customers have fallen out, and each will go elsewhere if the other is served.', 'divided_loyalty'],
  ["The child of a rival they ruined last year has just asked them for work.", 'old_wound'],
  ['Money is missing from their strongbox. The person they trust most has the only other key.', 'betrayal'],
  ['They have made something flawed for someone important, and it has not failed yet.', 'looming_threat'],
  ['Their best worker has asked for wages in advance three times this season and has begun to flinch at callers.', 'hidden_debt'],
  ["A neighbour has asked them for a loan. They keep the neighbour's tally and know that the trade is failing.", 'scarcity_pressure'],
  ['They were paid in false coin, and had spent half of it before they knew.', 'crime_ring'],
  ['They cannot work out why a rival has started praising their goods to everyone.', 'rivalry'],
  ['They hold a pledge worth far more than the loan. The borrower does not seem to know it.', 'ambition'],
  ['They have had an order that only they could fill, for a thing no honest buyer would want.', 'forbidden_knowledge'],
  ["Their old master's heir says the business was only ever lent to them, and has a paper.", 'succession'],
  ['Someone is paying their workers to say what is made and who it is for.', 'corruption'],
  ['Half the street bought on credit through a hard season, and nobody wants to be the first to pay.', 'scarcity_pressure'],
  ['The family of a customer who left them everything wants to know why.', 'succession'],
  ['Both their price lists, one of them for friends, have been left where anyone could read them.', 'corruption'],
  // ── criminal (18) ──
  ["They do not know which of their people is talking to the guard.", 'betrayal'],
  ['Three different parties have asked about something valuable that passed through their hands lately.', 'smuggling'],
  ["Someone in the government takes their money, and somebody else's too.", 'corruption'],
  ['A job went wrong because somebody talked, and they suspect three people.', 'betrayal'],
  ["They are protecting someone who does not know it and would not thank them.", 'divided_loyalty'],
  ['They are having someone followed who has turned up at three of their jobs.', 'outsider_suspicion'],
  ['The guard captain has a file on them. They know it from someone who works for both.', 'corruption'],
  ['Someone who knew the work picked their lock without a sound and touched nothing but the strongbox.', 'looming_threat'], // TAIL-TIES (T3): the pool's reworded line
  ['Two of their people have started running jobs of their own, and are telling newer hands that the old boss is finished.', 'ambition'],
  ['A debt they called in was paid by someone they have never met, who now wants to meet.', 'hidden_debt'],
  ['A load of theirs was taken on the road by people who knew the day, the route and the password.', 'betrayal'],
  ['Somebody else is using their name to frighten shopkeepers into paying.', 'crime_ring'],
  ['A child they pay to carry messages has stopped coming, and the last message never arrived.', 'vanished_person'],
  ['An honest official they have never managed to buy has started asking about one of their fronts by name.', 'looming_threat'],
  ['The goods they are holding for someone who has stopped answering are beginning to draw attention.', 'smuggling'],
  ['A rival crew offered peace on the very day one of their people went missing.', 'rivalry'],
  ['A rival has begun to spend just as much as goes missing inside their own crew.', 'betrayal'],
  ['The son of a family they ruined has been asking where they sleep.', 'old_wound'],
  ['A lock they have opened a dozen times has been changed. The old one was left on their table.', 'looming_threat'],
  ['Someone is paying their informants to keep quiet.', 'rivalry'],
  ['They moved something for a client without asking what it was. Now the client is asking them.', 'smuggling'],
  ['One of their people has started giving things back.', 'betrayal'],
  ['A mark they chose at random turned out to know their name and where the takings are kept.', 'looming_threat'],
  ['They have been offered a pardon if they will betray someone they love.', 'divided_loyalty'],
  ['The hiding place only they knew has been emptied. One coin was left on the floor.', 'betrayal'],
  ['After years away an old partner has twice been seen near their door but has not knocked.', 'old_wound'],
  ['They did a small job as a favour, and the person they robbed has not said a word about it.', 'looming_threat'],
  ['Somebody else is working their ground and leaving them a share they did not ask for.', 'rivalry'],
  ['A youngster they brought in writes everything down, and says it is only to learn.', 'forbidden_knowledge'],
  ['They were paid to frighten someone who was not frightened and has sent them a polite invitation.', 'looming_threat'],
  ['Someone is running up debts under a false name they gave up years ago.', 'secret_identity'],
  ['The person who taught them the trade is dying and wants to confess everything, with names.', 'old_wound'],
  ["The person they have paid for years to keep quiet never knew anything.", 'corruption'],
  ['They sold something worthless for double the price, and wonder what it really was.', 'smuggling'],
  ['Two of their people have fallen in love and want to leave.', 'forbidden_love'],
  ['A friend who thinks them honest has just been asked to look into them.', 'secret_identity'],
  // ── magic (8) ──
  ["They have sealed the results of an experiment that failed in a way that should not be possible.", 'forbidden_knowledge'],
  ['They still cannot answer a question a student asked them three weeks ago.', 'forbidden_knowledge'],
  ['Each time they measure, something in their own house is drawing in more magic.', 'looming_threat'],
  ["They've been approached by someone who knows things about their research that were never made public.", 'blackmail'],
  ['A colleague who was declared dead six years ago has written to ask for a meeting.', 'vanished_person'],
  ['Someone got past the ward on their vaults who must have known how it was made.', 'betrayal'],
  ['Both of their explanations for what is happening to magic in this region alarm them.', 'looming_threat'],
  ['Someone has been asking about the work they never published.', 'outsider_suspicion'],
  ['A book they lent came back with notes in the margin, in their own hand, that they do not remember writing.', 'forbidden_knowledge'],
  ['Their assistant finishes their work at night, correctly, by a method they never taught.', 'forbidden_knowledge'],
  ['A measurement they have taken every day for years has begun to drift, but only inside their own rooms.', 'looming_threat'],
  ['Someone has paid in advance for an answer to a question they are afraid to look into.', 'forbidden_knowledge'],
  ['A rival has published a result they reached first and told no one about.', 'betrayal'],
  ['Someone they have never met is asking about work whose notes they destroyed.', 'outsider_suspicion'],
  ['An instrument they built has started answering to a certain person.', 'secret_identity'],
  ['They told people that something is harmless but are no longer sure.', 'looming_threat'],
  // ── other (40) ──
  ['They overheard two people they know settle a bribe, and do not know whom to tell.', 'forbidden_knowledge'],
  ["A regular customer has stopped coming, for a reason that makes no sense.", 'vanished_person'],
  ["Someone left something valuable in their care and has not come back for it.", 'vanished_person'],
  ['Three people who do not know each other have asked them the same odd question.', 'outsider_suspicion'],
  ["They found something hidden where it should not be, and put it back without telling anyone.", 'forbidden_knowledge'],
  ['A traveller passed through asking which nights their door is left unbarred, and was gone by morning.', 'outsider_suspicion'],
  ['Something they were told had been burned has turned up for sale.', 'old_wound'],
  ['The same unmarked cart has passed their door three nights running.', 'forbidden_knowledge'],
  ['Their oldest friend has started paying for drinks in new silver.', 'betrayal'],
  ["They have been offered money to stop asking about something they never asked about.", 'corruption'],
  ['They said nothing about a clause they noticed in a document they were asked to witness.', 'hidden_debt'],
  ["They have not reported something their predecessor left where it should not have been.", 'old_wound'],
  ['A neighbour who says they moved a fence has brought witnesses who were not there.', 'rivalry'],
  ["They lent their savings to a friend who has left. The friend's family says there was no loan.", 'hidden_debt'],
  ['Their landlord has doubled the rent and will lower it only if they report on the family next door.', 'blackmail'],
  ['A letter reached them already opened. The sender says there was money in it.', 'betrayal'],
  ['Their son has been seen at night with people who do not work, and comes home with coin.', 'crime_ring'],
  ['A customer paid them with a ring that someone else has reported stolen.', 'smuggling'],
  ['The person who arranged an accident knows that they saw it.', 'looming_threat'],
  ["They have inherited from a relative they never met, debts included.", 'hidden_debt'],
  ['Their spouse has been paying someone every month for years.', 'blackmail'],
  ['Two neighbours in dispute both want them as a witness.', 'divided_loyalty'],
  ['They told a lie to protect a friend, who is now repeating it to people who matter.', 'betrayal'],
  ['The family of a child they took in as a favour wants the child back, and wants paying.', 'old_wound'],
  ["Their best customer owes them a year's takings and has started avoiding their street.", 'hidden_debt'],
  ['Someone has been asking the neighbours what time they leave in the morning and when they come home.', 'looming_threat'],
  ['A tool they lent out came back broken, and the borrower insists it was broken when it left.', 'rivalry'],
  ['They have been invited to the wedding of someone who once ruined their family.', 'old_wound'],
  ['They found a purse and kept it. The owner has started asking around.', 'hidden_debt'],
  ['Their partner in a small venture has disappeared with the takings and left the debts in their name.', 'betrayal'],
  ['A family they look after has not opened the door or the shutters for a week.', 'vanished_person'],
  ['Two different people have come to collect a parcel they are holding for a traveller.', 'smuggling'],
  ['Someone has shown an angry old letter of theirs to the person it was about.', 'old_wound'],
  ['Their apprentice talked to a rival and brought back an offer to buy them out.', 'ambition'],
  ['Someone keeps paying their small debts before they can.', 'secret_identity'],
  ['A cousin who came to stay without warning spends every day watching one particular house.', 'outsider_suspicion'],
  ['The name of someone who died last winter was scratched into their door overnight.', 'looming_threat'],
  ['Their savings are gone from a place that only one other person knew.', 'betrayal'],
  ["Next week a neighbour's quarrel with them goes before the people who settle disputes.", 'rivalry'],
  ['Someone close to them falls ill whenever one particular visitor has called.', 'looming_threat'],
  ['A key on their ring that they have never seen before fits a door they pass every day.', 'forbidden_knowledge'],
  ['Someone outside the family leaves fresh flowers every week on a grave they tend.', 'grief'],
  ['They forgot a message for a week, and the person it was meant for has been hurt.', 'old_wound'],
  ['Someone sleeps under their roof when they are out and tidies up before leaving.', 'outsider_suspicion'],
  ['A debt they paid off years ago has been presented again, with a paper that carries their own mark.', 'hidden_debt'],
  ["They were named in a dead neighbour's last words, and nobody will tell them what was said.", 'forbidden_knowledge'],
  ['A friend has asked them to swear to something they did not see.', 'divided_loyalty'],
  ['Everyone they know was asked to a gathering, and they were not.', 'rivalry'],
  ['Something of theirs was returned by someone who should not have known whose it was.', 'outsider_suspicion'],
  ["Years ago they buried something for a friend, whose heir has now come asking where.", 'succession'],
  ['A rumour about them is going round that can only have come from one person.', 'betrayal'],
  ['Someone who wishes them ill has put their name forward for a duty.', 'rivalry'],
  ["They stood surety for a neighbour's loan, and the neighbour has stopped meeting their eye.", 'hidden_debt'],
  ['A dog that is not theirs waits at their door each morning, and its owner has not been seen for days.', 'vanished_person'],
  ['Two old friends who no longer speak have both invited them for the same day.', 'divided_loyalty'],
  ['Every month someone leaves a small sum on their step. They have come to depend on it.', 'hidden_debt'],
  ['Someone claims they owe a favour and is collecting it from other people.', 'hidden_debt'],
  ['They have recognized someone from a bad time in their past, who recognized them too.', 'old_wound'],
  ['A promise of marriage made for them as a child has been remembered by the other family.', 'forbidden_love'],
  ["People blame them for the sickness among a neighbour's animals.", 'rivalry'],
  ['The same small mark has been chalked on three doors, theirs among them.', 'looming_threat'],
  ['A relative they quarrelled with has died and left them a locked box without a key.', 'grief'],
  ['They promised to keep a secret before they had heard it.', 'forbidden_knowledge'],
  ['Each season brings them a gift without a name, finer than the last one.', 'forbidden_love'],
  ['They were the last to see a neighbour who has not come home, and their story keeps changing.', 'vanished_person'],
  ['Something they sold has turned out to be worth a great deal, and the buyer avoids them.', 'rivalry'],
  ['A paper with their mark on it gives away something of theirs. They do not remember signing it.', 'betrayal'],
  ['Two people who hate each other have each started being kind to them in the same week.', 'divided_loyalty'],
  ['Small things go missing from every house they visit, and people have noticed.', 'outsider_suspicion'],
  ['A child was left in their doorway with a note that names them and nothing else.', 'secret_identity'],
  ['Someone who once saved their life has asked for a great deal in return.', 'hidden_debt'],
  ['Somebody mends their fence and sweeps their step by night, and they wish it would stop.', 'looming_threat'],
  ["The family they once gave evidence against has moved in across the way.", 'old_wound'],
  ['Something they threw away has twice been left at their door, wrapped.', 'looming_threat'],
  ['They have learned by accident how much money a neighbour has, and the neighbour knows it.', 'blackmail'],
  ['A friend who seemed to be dying told them where something is hidden, and the friend has since recovered.', 'forbidden_knowledge'],
  ["They have the only key to the strongbox of a neighbour who has died.", 'succession'],
  ['Someone who copies the way they dress and speak has started calling on the people they know.', 'secret_identity'],
  ['Someone else took the blame for a thing they did, and has just come to ask why they kept quiet.', 'old_wound'],
  ['They lost a wager they had made as a joke, and the winner wants paying.', 'hidden_debt'],
  ['They promised a dying friend to look after someone who turns out to have enemies.', 'divided_loyalty'],
  ['A neighbour has been wearing something that was buried with a member of their family.', 'grief'],
  ['The same person keeps giving them too much change.', 'hidden_debt'],
  ['Their roof was mended while they were away, and the bill has gone to someone they have never heard of.', 'secret_identity'],
  ['People are singing a song about them. They have not caught the words.', 'rivalry'],
  ['People confuse them with someone of the same name who has done something unforgivable.', 'secret_identity'],
  ['An old sweetheart, now married, has moved into the same street.', 'forbidden_love'],
  ['They were given a fine thing in thanks, and have since seen its twin on someone who says theirs was stolen.', 'crime_ring'],
  ['The only other person alive who knows what they did years ago has started drinking.', 'blackmail'],
  ['They were chosen to hold the stakes in a wager, and one of the parties has died.', 'hidden_debt'],
  ['They have been asked to stand sponsor to a child whose father nobody will name.', 'secret_identity'],
  ['Someone who did them a good turn asked only for their name in return, and has been using it.', 'betrayal'],
  ["They wrote two letters in one evening and are fairly sure they sealed each in the other's cover.", 'looming_threat'],
  ['People are holding them to something they said when they were drunk.', 'hidden_debt'],
  ['Someone has asked to see the paper that proves their house is theirs, and they cannot find it.', 'looming_threat'],
  ["A neighbour's child follows them everywhere and has started repeating what they say at home.", 'forbidden_knowledge'],
  ['A person they wronged has left them a share in something.', 'old_wound'],
  ['Someone they turned away from their door on a bad night was found dead in the morning.', 'grief'],
  ['For years they have paid a small sum every month, nobody remembers why. The collector has stopped coming.', 'vanished_person'],
  ['Two people have come to them separately to ask whether the other can be trusted.', 'divided_loyalty'],
  ['A thief they once let go has done well, and has thanked them in public.', 'old_wound'],
  ['They buried a keepsake in the wrong place years ago, and someone is about to dig there.', 'forbidden_knowledge'],
  ['The friend who always lost to them at dice has started winning.', 'rivalry'],
  ['They have been asked to speak at a burial for someone they could not stand.', 'grief'],
  ['A new neighbour knows the inside of their house too well for a first visit.', 'outsider_suspicion'],
  ['They overpaid a debt by mistake, and the lender insists the sum was exact.', 'hidden_debt'],
  ["They have been asked to keep a neighbour's savings safe from the neighbour's own family.", 'divided_loyalty'],
  ['Something they made or mended has been used to hurt someone.', 'old_wound'],
  ["They know who has been stealing from a neighbour: the neighbour's own child.", 'forbidden_knowledge'],
  ['The other party to a bargain they struck on a handshake remembers it differently.', 'rivalry'],
  ['They have been sent the bill for the funeral of a person they do not know.', 'secret_identity'],
  ['Someone sits where they used to sit, and nobody has told them why.', 'rivalry'],
  ['The last person they gave their grandmother\'s remedy to has not woken.', 'looming_threat'],
  ['A neighbour they nursed through an illness is speaking ill of their care.', 'betrayal'],
  ['They kept something they had found, hoping for a reward. The owner badly needs it back.', 'hidden_debt'],
  ['An old enemy who is dying has sent a friend to ask for their forgiveness.', 'old_wound'],
  ['One guest fell ill after a meal they cooked for a gathering, and it was the important one.', 'looming_threat'],
  ['They alone saw a good deed done in secret. The one who was helped wants it known.', 'divided_loyalty'],
  ['People have begun asking their advice on a matter they know nothing about, because of something a friend said of them.', 'secret_identity'],
  ['Since they once took the blame for something small, they have been blamed for more.', 'looming_threat'],
  // ── small_settlement (18) ──
  ['Everyone in the settlement is being careful around a visitor from outside.', 'outsider_suspicion'],
  ['There is a building no one goes into or mentions. Somebody keeps it in repair.', 'forbidden_knowledge'],
  ['The one who has lived here longest refuses to speak about a certain year.', 'old_wound'],
  ['Something is left at the crossroads at each new moon. By morning it is gone.', 'faith_crisis'],
  ['Two families with every reason to feud have lately become polite to each other.', 'rivalry'],
  ['A child keeps asking after someone no one has heard of, and insists they lived here not long ago.', 'vanished_person'],
  ['The well still gives good water, although the spring above it dried up three years ago.', 'looming_threat'],
  ["Someone was buried here last season whom people call only 'the traveller'.", 'grief'],
  ['The family that has always mended the common track has closed it and says it has the right.', 'rivalry'],
  ["A cow belonging to one family was found dead in another family's field, and the two families no longer speak.", 'rivalry'],
  ['Someone moves the boundary stones at night, always in the same direction.', 'rivalry'],
  ['A couple from two families who do not speak have been seen together.', 'forbidden_love'],
  ['The person who settled every quarrel here has died, and two neighbours both expect to take their place.', 'succession'],
  ['The pedlar who comes every spring did not come this year. Everyone had paid in advance.', 'vanished_person'],
  ['Eggs and bread keep disappearing from doorsteps, a little at a time.', 'scarcity_pressure'],
  ['An outsider has offered to buy the best field for twice what it is worth, and the owner is tempted.', 'outsider_suspicion'],
  ['The oldest family has started keeping its children indoors after dark, and will not say what they saw.', 'looming_threat'],
  ['A letter under a strange seal has come for a neighbour who has been dead for years.', 'forbidden_knowledge'],
  ['The bell that calls people in was rung last night when everyone was already home.', 'looming_threat'],
  ['One family lays an extra place at table and gives a different name each time someone asks who it is for.', 'vanished_person'],
  ['Since the last feast every household has been missing one small thing.', 'rivalry'],
  ['Someone digging turned up a stone cut with the name of a person still alive.', 'looming_threat'],
  ['Two neighbours have not spoken in half a lifetime, and one has just sent the other a gift.', 'old_wound'],
  ['Somebody mends things here by night: a gate, a roof, a broken step.', 'secret_identity'],
  ['The dogs here all bark at one doorway and nowhere else.', 'looming_threat'],
  ['Three people have counted the money collected for the common need and reached three totals.', 'corruption'],
  ['A light was seen this week in the best house, which has stood empty since its family left.', 'looming_threat'],
  ['Children here have a counting rhyme about a neighbour, who wants to know where they learned it.', 'forbidden_knowledge'],
  ['Everyone remembers a fire, but no two people agree on which house it was.', 'old_wound'],
  ['One household no longer comes to gatherings and has hung cloth over its shutters.', 'grief'],
  ['The people at one door say they never asked for the share of everything that is left there.', 'hidden_debt'],
  ['A marriage everyone expected has been called off, and both families are being very polite about it.', 'forbidden_love'],
  ['The old tree that marked the line between two holdings was felled in the night.', 'rivalry'],
  ['One family is frightened because someone has paid off everything it owed the neighbours.', 'hidden_debt'],
  ['Someone has moved a grave marker a few paces and dug where it stood.', 'forbidden_knowledge'],
  ['People here have begun to bar their doors, which they never did before.', 'looming_threat'],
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
