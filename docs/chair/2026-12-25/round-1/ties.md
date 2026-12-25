# Round 1: Ties, wants, votes and debts

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A want about money that never asks the purse (should)

- Rule: The solvency wants are offered to the head of any house without asking whether that house is well funded in this place.
- Where: src/generators/people/goals.js:614 pushes src/data/people/goalFamilies.js:369-384 INSTITUTION.solvency for every house; its neighbour 'rebuilding' is held back by impaired chains and 'charter' by a refusal, this one by nothing.
- Members:
  - src/data/people/goalFamilies.js:371 'Get {house} through the season without borrowing.'
  - src/data/people/goalFamilies.js:369-384 'Find {house} one more source of money.'
  - src/data/people/goalFamilies.js:369-384 'Pay every hand at {house} in full and on time.'
  - src/data/people/goalFamilies.js:369-384 'See {house} out of debt for good'
  - src/data/people/goalFamilies.js:369-384 'Cut the spending at {house} by a tenth'
  - src/data/people/goalFamilies.js:369-384 'Never let {house} owe anybody anything' (mild; can stand beside plenty)
- Cure proposed: Tag the lines that suppose strain and refuse them, by the 'refused: true' path the charter family uses so that no draw moves, where the house's economic gate is 1 and prosperity is Comfortable or better, or the stores are deep; the mild siblings ('Never let {house} owe anybody anything') take their place.
- THE CHAIR'S WORD: Words of wants only; the purse is read as the page prints it.

## 2. 'The only one named here of a power that loses' beside other losers (small, a one-off)

- Rule: The reason is true within one power, and its wording claims it of all the powers that lose.
- Where: src/domain/crisis/crisisCast.js CAST_REASONS.bruntOnly and leastSayOf (about l.700-712; the power has one member or none).
- Members:
  - 09 BEARS THE BRUNT 'the only one named here of a power that loses by the crisis', where three powers lose
- Cure proposed: 'the only one named here of the {power}, which loses by the crisis'.

## 3. A vote where nobody sits together to vote (must)

- Rule: Lines that say powers or persons vote are gated by 'ruling body' or by a ratio of shares, never by whether the seat is a mixed council or assembly in which those powers have a voice.
- Where: src/generators/factionDynamics.js:483-492 MERCHANT_CRAFT_VOTE, chosen at a merchant to craft ratio of 0.7 to 1.8 (about l.745-752). Person ties in src/data/npcData.js ask only for any membership.
- Members:
  - src/generators/factionDynamics.js:486 '{merchants} and {craft} vote together against {landholders}, then fight over who keeps the profit' (under occupation, 09, 13 under a Conclave of Mages, 16 against the Gentry's own council)
  - src/generators/factionDynamics.js:487 'vote together whenever trade is at stake'
  - src/generators/power/factionStanding.js:256 'The merchants consistently outvote them on pricing and labour standards' 
  - src/data/powerPlaceNotes.js:14, the same sentence
  - src/data/npcData.js:2451 '{s}'s friends on the council will vote against it.'
  - src/data/npcData.js:2615 '{r} and {s} vote together only when it suits them both.'
  - src/data/npcData.js:2692 '{s} voted against {r} on a small matter last week'
  - src/data/npcData.js:2755 '{r} has voted with {s} ever since.'
  - src/data/npcData.js:2771 '{s} has asked {r} for a vote against {r}'s own interests.'
  - src/data/npcData.js:693 'Build a coalition that can outvote the merchant bloc on anything'
  - src/data/npcData.js:2441, 2538, 2539, 2608, 2609, 2636, 2673: the rest of the vote lines
- Cure proposed: In the tie say 'side together against' instead of 'vote together against', and 'get their way over them' for 'outvote'. Give the person lines one atom, true only where seat.way is council or assembly and the person belongs to the power that sits.
- THE CHAIR'S WORD: One atom for all vote lines, shared with "A vote or a council for people who sit in none" below: true only where the seat is a council or an assembly and the person belongs to the power that sits.

## 4. A debt read the wrong way round (must)

- Rule: Every reader takes the stored 'from' as the debtor, but the borrowed-money tie writes its sentence by category (the government's end owes), whichever end 'from' is.
- Where: src/data/npcData.js:2425-2459 gov_econ_dependence with ends ['government','economy']; readers src/domain/rumors/townRumors.js:372 and :454, src/domain/rumors/rumourEdits.js:144, :188 (debtTruthOf)
- Members:
  - src/domain/rumors/townRumors.js:372-374 the true and half debt rumour ('person: a' owes)
  - src/domain/rumors/townRumors.js:454 holds ('debt') by t.from
  - src/domain/rumors/rumourEdits.js:144 and :188 debtTruthOf
  - src/data/people/goalFamilies.js:191 TIE_TYPE_TO_GOAL_SUBKIND (the wants of debtor and creditor are swapped)
  - src/domain/voices/personGrounds.js:128 person.debt-debtor / person.debt-creditor quotes
  - Most such ties are stored lender first; every other debtor_creditor kind reads from-first and is safe
- Cure proposed: At the one writer of ties (generators/people/ties.js) store this kind with the debtor as 'from', so that all five readers are right at once; for saved records one small reader debtorOf (tie), through kind.desc.ends, used by the five.
- THE CHAIR'S WORD: NOT at the writer: the stored tie stays as it is. One reader `debtorOf(tie)` that all five readers ask, for new and saved settlements alike.

## 5. A ruler's borrowed money told of any clerk with a government post (must)

- Rule: The kind 'borrowed money' is dealt to every government-and-economy pair of a rich place by category; its sentences suppose the person governs and spends the town's money.
- Where: src/generators/power/relationshipArchetypes.js:31-32 (categories and economyOutput > 65); lines src/data/npcData.js:2425-2459
- Members:
  - src/data/npcData.js:2429 '... pays for the common works with money borrowed from ...' (pawnbroker and postmaster)
  - src/data/npcData.js:2437 '... holds the tax rolls as security for the settlement's loans, and ...'s clerks count every levy ... raises'
  - src/data/npcData.js:2439 '... owes ... more than the settlement collects in two years of taxes' (a prison warden, a mint master)
  - src/data/npcData.js:2441 'The council meets in ...'s chamber, but the money is ...'s'
  - src/data/npcData.js:2442 '... holds office on ...'s credit. Every new loan comes with one more condition.'
  - src/data/npcData.js:~2431 '... works out the cost of every civic project before ... announces it' (harbour master)
  - src/data/npcData.js:2453 '... is calling in a third of the debt at once'
  - src/data/npcData.js:2457 '... has a granary to fill before winter' (needs a granary, not that it is theirs)
  - The debtor was a gaoler, granary keeper, mint master, postmaster, workhouse master, prison warden or customs collector
- Cure proposed: In relationshipArchetypes.js give the kind only where the government's end rules or holds the settlement's purse (f.rules, or the first of the governing power); every other pair of these categories falls through to the ordinary draw below it.
- THE CHAIR'S WORD: No later draw may move: keep the draw where it stands and let the kind that does not fit be replaced without a draw (the next of the ordinary list by a key made of the two people).

## 6. Cousins 'on opposite sides' who stand in one power (should)

- Rule: A tie sentence that states the two stand on different sides (or on one side) is not read beside the powers both belong to.
- Where: src/data/npcData.js:2800 family_complication line 4; src/domain/people/linesThatFit.js:~135-180 TIE_LINE_ASKS (family_complication 4 asks only namesApart)
- Members:
  - src/data/npcData.js:2800 '... are cousins on opposite sides of the settlement's politics'
  - src/data/npcData.js:2805 'The tie was made before their careers set them against each other.' (same house or power)
  - src/data/npcData.js:2719 '... have stood on opposite sides of three disputes' (holds inside one power; safe, listed as read)
  - src/data/npcData.js:2728 '... are about to be on opposite sides of an important decision' (safe for the same reason)
  - The reverse, shared_allegiance lines ('their side') for a pair with no common power: none was found
- Cure proposed: One row in TIE_LINE_ASKS: family_complication 4 and 7 only where the two share no power. The next line of the list takes its place.

## 7. A vote or a council for people who sit in none (should)

- Rule: The lines of votes ask whether the place has a ruling body, not whether the person named casts a vote in it.
- Where: src/data/npcData.js:2636-2637 mutual_leverage tension ('needs [ruling body]', votes 'r', with a twin that has no vote); the votes test is met by any card
- Members:
  - src/data/npcData.js:2636 '... needs ...'s vote next week. ... has named a new price for it.'
  - src/data/npcData.js:~2608 'vote goes to' (votes 'r')
  - src/data/npcData.js:~2671 wary_alliance '... brings the votes and ... the money' (apothecary and dyer under a conclave of mages)
  - src/data/npcData.js:~2692 wary_alliance '... voted against ... on a small matter last week' (votes 'both')
  - src/data/npcData.js:~2697 '... has asked ... to back a candidate ... Refusing would cost the alliance its majority' (no votes field)
  - src/data/npcData.js:~2669 '... share a council bloc and a list of enemies'
  - src/data/npcData.js peer_rivalry '... will both put a plan before the next council session, which can take only one'
  - src/data/npcData.js genuine_respect '... asked ... for a vote against her own interests' and '... once told the council that ... was right'
  - src/data/npcData.js:2850 'have been handed the same dispute to settle together' (needs ruling body)
- Cure proposed: Let the 'votes' field be answered by membership of the governing power (or of the council where the seat is one) and not by the place having a ruling body; give the four lines that lack it the field. The twins are already written for two of them.
- THE CHAIR'S WORD: One cure with the vote class above.

## 8. 'Only' and 'nothing else' beside a second tie of the same pair (small)

- Rule: A tie sentence that states it is the sole ground between two people is laid without looking at the pair's other tie.
- Where: src/data/npcData.js:2666 and :2682 wary_alliance; the pair's ties are read together nowhere in src/domain/people/linesThatFit.js
- Members:
  - src/data/npcData.js:2666 '... are allies only because neither wants the other as an enemy.'
  - src/data/npcData.js:2682 '... are allies on one matter and nothing else.'
  - Pairs that carry two ties, where one of them holds one of these two sentences
  - Safe on reading: wary_alliance 0 ('because fighting would cost them both more') and 8
- Cure proposed: One row in TIE_LINE_ASKS: wary_alliance lines 1 and 9 only where the pair has no second tie.

## 9. One event told of two people at one person's end (should)

- Rule: The no-line-twice rule guards the pair and the moved line, but not one person who carries the same sentence with two neighbours.
- Where: src/data/npcData.js:2836 bitter_history line 4 and its tension of the document in the chest; the pick in src/generators/people/ties.js and the 'taken' set of src/domain/people/linesThatFit.js (used only when a line is moved)
- Members:
  - src/data/npcData.js:2836 '... got the house ... had been promised. ... has treated ... as an enemy from that day.'
  - src/data/npcData.js bitter_history tension '... has found the document that proves what ... did, and has kept it locked away'
  - src/data/npcData.js:2758 '... nursed ... through a winter fever when no one else would come'
  - src/data/npcData.js ~2752 '... once paid a fine that would have ruined ...'
  - src/data/npcData.js:2805 '... is godparent to ...'s eldest child'
  - src/data/npcData.js:2800 cousins on opposite sides 
  - src/data/npcData.js:2714 '... have never broken their word to each other, which is rare in this settlement'
  - src/data/npcData.js peer_rivalry line of one patron's favour, all year
- Cure proposed: In linesThatFit, seed 'taken' with the lines already standing at either end, so that a second tie of the same person with the same line of the same kind takes the next line of the list.

## 10. Counsel of long standing given by the younger (small)

- Rule: The elder of two is the mentor by ruling, but the elder_counsel lines ask only that the adviser is not new here.
- Where: src/domain/people/linesThatFit.js TIE_LINE_ASKS, elder_counsel 4; lines in src/data/npcData.js elder_counsel desc 0, 2, 3, 5, 6
- Members:
  - src/data/npcData.js elder_counsel 4 '... knows why things are done here the way they are, and ... is one of the few who ask'
  - src/data/npcData.js elder_counsel 2 '... calls on ... most weeks. It is always for advice'
  - src/data/npcData.js elder_counsel 0, 3, 5, 6 (the same direction of advice)
  - src/data/npcData.js elder_counsel tension on advice now out of date
  - Line 4 is common; the age stands in the record alone, no page prints it
- Cure proposed: Let the kind's direction be set at the tie writer as mentor_legacy's is: the older of the two is the adviser.
- THE CHAIR'S WORD: By a reader at the place where the words are made (the older of the two advises), so that saved settlements are right as well; the stored tie stays.

## 11. A tie swears by a virtue the card denies (should)

- Rule: A respect line that states a person's word has never been broken is not read beside that person's own way of dealing, flaw or secret.
- Where: src/data/npcData.js:2725 genuine_respect line 7 (trust 'full'); no ask in src/domain/people/linesThatFit.js TIE_LINE_ASKS (genuine_respect asks line 4 only)
- Members:
  - src/data/npcData.js:2725 '... would sooner have ...'s word than a written contract. ... has never broken it.'
  - src/data/npcData.js:2714 '... have never broken their word to each other, which is rare in this settlement.'
  - src/data/npcData.js mutual_leverage line in which both keep their word
  - against the dealing lines 'usually misses the date', 'does as little as the deal allows', and the flaws deceitful, dishonest, unreliable
- Cure proposed: Two rows in TIE_LINE_ASKS: lines 2 and 7 of genuine_respect refuse a person whose dealing says a date or a bargain is missed, or whose flaw is of the deceitful kind; the next line follows.

## 12. A want to keep solvent something that has no purse (should)

- Rule: The want of solvency is offered to every person with a house, without asking whether the house has a till, wages or debts.
- Where: src/generators/people/goals.js:614 familyCandidates (INSTITUTION.solvency for any house); lines src/data/people/goalFamilies.js:370-384
- Members:
  - src/data/people/goalFamilies.js:371 'Get {house} through the season without borrowing.'
  - goalFamilies.js:372 'Collect what is owed to {house} before the season is out.'
  - goalFamilies.js:373 'Cut the spending at {house} by a tenth, and keep the work going.'
  - goalFamilies.js:374 'Find {house} one more source of money.'
  - goalFamilies.js:375 'Pay every hand at {house} in full and on time.'
  - goalFamilies.js:376 'Keep the accounts of {house} balanced ...'
  - goalFamilies.js:379 'See {house} out of debt for good, with money set aside for bad years.'
  - goalFamilies.js:380-384 the other four of the long pool
  - houses it fails on: informal elder consensus, household levy, head-of-household council, burial ground, common grazing land; custom houses with a head too
- Cure proposed: At goals.js:614 offer solvency only to a house that takes money (a named set of customs without a till is refused); the family's next candidate is drawn.

## 13. A crook who shows honest books (should)

- Rule: The solvency wants are not kept from criminal houses, though the charter wants beside them are.
- Where: src/generators/people/goals.js:614 (no category asked); src/data/people/goalFamilies.js:376. The two hooks of the same finding belong to the class 'A hook that asks nothing of the trade'
- Members:
  - src/data/people/goalFamilies.js:376 'Keep the accounts of {house} balanced, and show them to anyone who asks.'
  - src/data/people/goalFamilies.js:384 'Hand on {house} with full stores, honest accounts and nothing owed.'
- Cure proposed: Mark the two lines as refused where the house is of the criminal category, by the same reading that refuses the charter wants.

## 14. Good times or new hands at a house the page marks short or overstaffed (should)

- Rule: The want of growth reads the stored state of the trade chain, not the mark the page prints on the very house it names.
- Where: src/generators/people/goals.js:154 and :644 (RUNNING_STATUSES -> SUPPLY.expansion); the after-word src/domain/display/wantOnPrices.js:26-51 reads only low prices and only two of the lines
- Members:
  - src/data/people/goalFamilies.js:509 'Take on more hands at {house}, and keep them busy all season.'
  - goalFamilies.js:~510 the second short line of the pool
  - goalFamilies.js:511 'Make the most of the good times at {house}, and put something by.'
  - goalFamilies.js:512 'Find work at {house} for one more pair of hands, then another.'
  - goalFamilies.js:522 'Double the work at {house}, and find the hands to do it.'
  - marks they can stand beside: 'Short of charcoal.', stopped and curtailed (economicState.supplyMarks), 'More clerks than needed.', 'a quarter less'
- Cure proposed: In wantOnPrices.js let tradeIsSlowAt also answer yes where supplyMarks holds the house as short, curtailed or stopped, or its price mark says more hands than needed, and let the five expansion lines through that one door to its 'until trade picks up' twin.

## 15. A want the person's own tie or quarrel has already met (should)

- Rule: A want is written from the kind of the tie or the rank in the power; the sentence the pair's tie now says and the list of open quarrels are never read beside it.
- Where: src/generators/people/goals.js:584 (RANK.climb) and the TIES block; lines src/data/people/goalFamilies.js:237 and :597
- Members:
  - src/data/people/goalFamilies.js:237 'Speak for {power} in one dispute this season where {above} would usually speak.'
  - goalFamilies.js:597 'Do {other} a useful favour before they ask for one.' beside the tension '... has asked ... for a small favour, the first'
  - goalFamilies.js TIES.debtor short 2 (ask for time) beside src/data/npcData.js:2453 'is calling in a third of the debt at once'
  - goalFamilies.js TIES.ally 'Never give {other} a reason to doubt them.' beside wary_alliance 'has found out about a precaution that ... took'
  - goalFamilies.js TIES.ally 'Keep the friendship with {other} quiet' beside genuine_respect 'praised each other after every one'
  - goalFamilies.js TIES.family 'Keep the family trouble with {other} from reaching anyone outside the family' beside the tension that rivals have learned of it
  - goalFamilies.js:254 'Give {below} a task that will show whether they can be trusted' beside a tie of full trust
- Cure proposed: One small ask-table for wants in linesThatFit, as for hooks: climb 4 is refused to a person the quarrel list names as speaker; ally short 2 is refused where the pair's tie text says 'has asked'. Others are added as they are met.

## 16. A want against blows where the two powers keep a truce (should)

- Rule: The wants of a tense power tie suppose open moves, but the tie type 'tense' is also given to the truce of the seat with organized crime.
- Where: src/generators/factionDynamics.js:332-334 (capture 'equilibrium' stored as type 'tense'); src/generators/people/goals.js:594-600; lines src/data/people/goalFamilies.js:~292-305
- Members:
  - src/data/people/goalFamilies.js:297 'Answer the next move by {rival} against {power}, quickly and in public.'
  - goalFamilies.js:~293 'Stop {rival} from taking anything more from {power} this season.'
  - goalFamilies.js:~294 'Learn the plans of {rival} against {power} before they can act on them.'
  - goalFamilies.js:~296 'Keep the quarrel between {power} and {rival} from turning into open trouble.' (fits the truce)
  - goalFamilies.js long 'See {rival} too weak to threaten {power} again.', 'Be part of {power} long after the end of {rival}.'
  - beside src/generators/factionDynamics.js:334 'leaves ... alone because stamping it out would cost more than it saves'
- Cure proposed: In goals.js:594, where the stored tie is the truce with crime, offer only the tense lines of peace (short 3 and 5, long 1).
- THE CHAIR'S WORD: Words of wants only: the truce is read from the stored tie.
