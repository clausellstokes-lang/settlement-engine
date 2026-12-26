# Round 1: Secrets, hooks, origins and titles of people

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A power whose only member stands 'second' with no first (small, a one-off)

- Rule: Nobody may lead two powers, so the head of one is set second in the other even where nobody else is there to stand first.
- Where: src/generators/people/standing.js, the places loop before l.349 (seats = [first, undefined, undefined]), printed by src/components/new/tabs/PowerTab.jsx 'members | second'.
- Members:
  - A power of one member whose only member is called its second, with no first at all
- Cure proposed: Where a power has members and no first, print the member without a rank: '1 member, Qusayma al-Azdiyya, who heads the Elders'.

## 2. 'Arrived not long ago, to follow someone' of the head of a family that rules by birth (should)

- Rule: A person's roots are drawn by kind and size, and only a title held by birth is exempt, not the first of a noble power that rules as a council of families.
- Where: src/domain/voices/roots.js composeRoots (about l.150-205): crowned = members.some (bornToTheTitle or headsOldFamily); words in WHY_WORDS l.211 and ROOTS_WORDINGS.
- Members:
  - 06 Nortwib Adalgars, head of the Nobility's seat: 'Arrived by the river not long ago, to follow someone.'
  - roots.js ROOTS_WORDINGS, every arrived-lately wording ('for a fresh start', 'to leave trouble behind') for the second and third of a ruling Nobility, Gentry or Manor
  - roots.js came-young wordings for the same
  - The first of the Elders ('the oldest heads of the place') has no exemption either
- Cure proposed: Count as crowned whoever stands first to third in a noble power, and the first of the Elders.

## 3. A secret that hides what the holder's own post shows openly (must)

- Rule: A secret is dealt by category or by the general pool without asking whether the holder's trade already does openly what the secret hides.
- Where: src/data/npcData.js:1130 (gift of magic) and :1064 (front for contraband), NPC_CRIMINAL_SECRETS_BY_HOLDER; the holder tags at ~3110-3135 (CRIMINAL_SECRET_HOLDER_TAGS: the contraband front is even tagged for 'criminal', the gift of magic has no row); the missing asks in src/domain/people/linesThatFit.js:~290 SECRET_ASKS
- Members:
  - src/data/npcData.js:1130 'Has a gift for magic that they have always hidden'
  - src/data/npcData.js:1064 'Their business is a front for moving contraband'
  - src/data/npcData.js NPC_CRIMINAL_SECRETS_BY_HOLDER 'Studies forbidden magic and calls it other work' (a caster at a tower)
  - src/data/npcData.js same pool 'Uses magic to change what people remember' (says as news that a caster has magic)
  - src/data/npcData.js same pool 'On the payroll of the thieves' guild' (a card of the guild)
  - src/data/npcData.js same pool 'Runs a trade in stolen goods through someone they trust' (a fence)
  - src/data/npcData.js same pool 'Bribes several officials' (a gang boss, whose power is said on Power to have bought them)
  - src/data/people rare secrets, masterWizard 'Was a court wizard' (on a wizard of the tower)
- Cure proposed: Two rows in SECRET_ASKS: the magic secrets refuse a holder whose category is magic or whose work is 'magic'; the contraband, stolen-goods and thieves' guild secrets refuse a holder of the criminal category. Drop 'criminal' from the contraband line's holder tag. The next of the list takes its place; no draw moves.

## 4. A line that needs years, on one who came not long ago (must)

- Rule: A secret or hook that speaks of years, seasons or last year here never asks how long the person has been here; SECRET_ASKS asks it of one single sentence.
- Where: src/domain/people/linesThatFit.js:~292 SECRET_ASKS (only 'embezzled for three years' and 'for decades'); lines in src/data/people/titleSecretsPresentations.js:257, 1275 and the carpenter's pool; roots from src/domain/voices/roots.js:143 (keyed on settlement.id)
- Members:
  - src/data/people/titleSecretsPresentations.js:257 butcher 'Has used false weights in the shop for years'
  - src/data/people/titleSecretsPresentations.js:1275 guildmaster of thieves '... and has done so for years'
  - titleSecretsPresentations.js carpenter 'props it up every spring so no one notices'
  - titleSecretsPresentations.js master weaver 'sold it for years as their own design'
  - titleSecretsPresentations.js master carpenter 'Has kept an apprentice on for years past the indenture'
  - titleSecretsPresentations.js dairy farmer 'Has watered the milk for years'
  - titleSecretsPresentations.js warehouse factor 'Burned a bay of their own stock last winter' (4 newcomers)
  - titleSecretsPresentations.js head shepherd 'Sells a few sheep from every flock each year and blames wolves'
  - src/data/npcData.js:1516 'For years their bookkeeper has been taking a little from every sale'
  - src/data/npcData.js:1492 'a rite they have performed for years', :1605 'A measurement they have taken every day for years', :1588 'The person they have paid for years to keep quiet'
  - The pools of secrets and hooks. Lines of a life before (disowned relative, an atrocity, a taken identity) are safe and must stay.
- Cure proposed: One test by the words of the line (for years, every spring, each year, last year, last winter, a year, old master, oldest customers) answered by hereFor (c, n) and aged (c, n), laid over secrets and hooks alike, with the few lines of a former life named as exempt. It must also run where the page is shown, since roots follow the id.

## 5. A temperament beside the secret that is its opposite (must)

- Rule: The table that refuses a secret by temperament has five temperaments and lists its secrets by a few words, so a new or differently worded secret passes.
- Where: src/data/npcData.js:3040 SECRETS_DENIED_BY_TEMPERAMENT (the incorruptible row does not know 'Sells word of', 'Sold the details', or theft from those in one's care)
- Members:
  - titleSecretsPresentations.js caravan and road posts 'Sells word of which caravans carry the richest loads to someone who waits on the road' beside incorruptible
  - titleSecretsPresentations.js senior charter master 'Sold the details of a company's next job ...' beside incorruptible (Song Qiong)
  - src/data/npcData.js 'Has agreed to hand over authority to an outside power' beside incorruptible (the settlement)
  - src/data/npcData.js 'Has been feeding secrets to outsiders who pay for them'
  - titleSecretsPresentations.js postmaster 'Opens letters for people who pay to know what is in them'
  - titleSecretsPresentations.js innkeeper 'Reads the letters guests leave ... and sells what is in them'
  - titleSecretsPresentations.js miller, butcher, fishmonger: false weight and watered goods beside conscientious, principled, fair-minded, dependable (temperaments with no row)
  - titleSecretsPresentations.js lodge master 'Collects the pensions of veterans who died years ago'
  - The upright temperaments are common; the crime pools hold several hundred lines
- Cure proposed: Mark the kind of the deed once (sells people out, takes bribes, cheats customers, robs those in their care) on the secret pools, and let the table refuse by kind. Add conscientious, principled, fair-minded, equitable and dependable to its rows.

## 6. A great lord's word for the lord of a hamlet (should)

- Rule: The people's word for 'the lord' of a manor is one word for every size, although the seat's own titles have a ladder by size.
- Where: src/data/faceHonorifics.js:355 'the lord': ['Daimyo']; the ladder that is not read stands in src/data/cultureSeatTitles.js:312 (small 'Ryoshu', town 'Daimyo')
- Members:
  - src/data/faceHonorifics.js:355 'the lord': 'Daimyo' (small in the ladder: Ryoshu)
  - src/data/faceHonorifics.js:309 'the lord': 'Jarl' (small: Hofdingi, or Hersir for a noble)
  - src/data/faceHonorifics.js:336 'the lord': 'Raja' / 'Rani' (small: Thakur)
  - src/data/faceHonorifics.js:295 'the lord': 'Emir' / 'Emira' (small: Sheikh)
  - src/data/faceHonorifics.js:326 'the lord': 'Tlatoani' (small: Tecuhtli)
  - src/data/faceHonorifics.js:345 'the lord': 'Khan' (steppe small is Khan too, but Beg for the Turkic people)
  - Fitting at every size on reading: :228 Lord, :278 Dominus, :319 Boyar
- Cure proposed: Where the title is 'the lord' and the culture has a '*.crown' ladder, take the ladder's small word in a thorp, hamlet or village: one read of cultureSeatTitles in the face reader.

## 7. Where a person comes from, against name or post (must)

- Rule: Roots are drawn by family name and age alone; a name that says 'from' or 'of' another place, and membership of the arriving power, are not read.
- Where: src/domain/voices/roots.js:160-200 composeRoots (familyNameOf gives '' for a name whose part reads 'place'); names src/data/people/nameForms.js:58, :107, :108, :136, :195
- Members:
  - src/data/people/nameForms.js:58, :108, :136, :195 names in 'of <place>' and :107 names in 'from <place>'
  - src/domain/voices/roots.js ROOTS_WORDINGS 'old-family' (3), 'born-here' (3), 'founding' (3): all nine can stand under such a name
  - The Newcomers' spokesman: told as born here, of an old family or a first settler or as come years ago 
  - src/data/voices/saidLines.js person.roots-born-here, roots-old-family, roots-founding (20 each) spoken by the same people
  - tie lines asked by roots (elder_counsel, long_acquaintance, 'years ago') then go wrong with them
- Cure proposed: In composeRoots: a member of the power of new arrivals always came, with years at most 2; a name whose part reads 'place' always came, unless that place is this settlement or the person is crowned. The draw for years and reason stays as it is.

## 8. The council of the oldest heads, with young or newly come members (should)

- Rule: The sentence of the elder council states that the oldest rule by custom, but its members are put there by the house they keep, not by age or time here.
- Where: src/data/governmentGrid.js:179; members by src/generators/people/castPowers.js:235-253 (backing); src/generators/people/yearsForOffice.js lifts an age only by the words of a title, not for a member of the Elders
- Members:
  - src/data/governmentGrid.js:179 'The oldest heads of the place decide things together, and people follow them out of custom.'
  - src/data/governmentGrid.js:174 'The same family has led this place for as long as anyone remembers.' (a chief who came not long ago)
  - Members of the Elders who are under forty in the record
  - src/data/institutionDescVariants.js elder consensus 'The eldest or most respected farmer guides communal decisions' is safe: 'or most respected'
- Cure proposed: Soften the one sentence at the source: 'The heads of the old households decide things together, ...', and let composeRoots tell no member of the Elders as newly come. Ages need no change: no page prints them.

## 9. A hook that asks nothing of the trade (should)

- Rule: Which people have wares, customers, a command or a vault is told by deny-lists or not at all, so a post nobody thought of gets the hook.
- Where: src/data/people/workOf.js:64-98 (NO_CUSTOMERS and NO_WARES: a title not listed has both); src/domain/people/linesThatFit.js:225-275 HOOK_ASKS (no row for vaults, punishment or duty rosters)
- Members:
  - src/data/npcData.js:1515 'A buyer has paid them in advance for a whole season of goods' (the newcomers' spokesman)
  - src/data/npcData.js:1599 'Someone got past the ward on their vaults who must have known how it was made.' (a hedge wizard in a village)
  - src/data/npcData.js:1407 'Someone they once punished is well liked now' (leader of a travelling troupe)
  - src/data/npcData.js:1428 'Someone under their command has been selling duty rosters' (the lanista)
  - src/data/npcData.js:1425 'Two of the people under their command have been settling a private quarrel with drawn steel'
  - src/data/npcData.js:1440 'They were promised relief at their post twice'
  - src/data/npcData.js:1451 'They have counted the people under their command three times this week'
  - src/data/npcData.js:1605 'A measurement they have taken every day for years ... inside their own rooms' (a scroll scribe)
  - src/data/npcData.js:1521 'A lender has bought the note on their shop' (a gang boss, hasCustomers)
  - src/data/npcData.js:1568 'An honest official they have never managed to buy ... one of their fronts'
  - titles the deny-lists miss: the newcomers' spokesman, the gang boss for customers, minted faces of any power
- Cure proposed: In workOf.js make hasCustomers and sellsWares answer no for a card with no house (institution.kind 'power') and for the criminal category; add three HOOK_ASKS rows: vaults only for a tower, academy or mages' guild; rosters, relief and command only for watch, garrison or militia; punished only for one who judges or commands.

## 10. A role word in a hook filled with any neighbour (must)

- Rule: When a hook's 'a lender', 'a buyer', 'a rival' is given a name, the name is taken from the whole roster without asking that the person does that.
- Where: src/domain/dossier/hookNames.js:50-90 NAMED_HOOK_FORMS (rows with who 'any'); :68 is the lender
- Members:
  - src/domain/dossier/hookNames.js:68 '{name} has bought the note on their shop ...'
  - hookNames.js:66 '{name} has paid them in advance for a whole season of goods, at far above the price.' (4)
  - hookNames.js:56 '{name}, whom they spoke against, has started praising them in public.' (the stored line says a merchant; 7)
  - hookNames.js:74 '{name}, whom they have never managed to buy, ...' (the stored line says an official; 3)
  - hookNames.js 'A rival has hired away their two best hands' (4)
  - hookNames.js 'A rival has published a result they reached first' (2)
  - hookNames.js 'A customer paid them with a ring' (16; anyone can be a customer, safe)
  - hookNames.js:87 '{name}, who wishes them ill, ...' beside a friendly tie of the two (8)
- Cure proposed: Give the six rows with a trade in the stored word a 'who' of that trade (lender: banker, pawnbroker, creditor's agent, merchant; buyer and merchant: category economy; official: office; rival: same work). Where nobody fits, the stored words stay as they are.

## 11. The captain who cannot step in, and whose soldiers hold the streets (should)

- Rule: The constraint is written from the quarrel over the seat, the order line from the siege; neither reads the other crisis.
- Where: src/generators/npcStructure.js:229-233 (military, governance fractured) and src/generators/safetyProfile.js:148 (under_siege, milRef)
- Members:
  - src/generators/npcStructure.js:232 'Cannot step in to keep order without taking a side in the fight over the seat.'
  - src/generators/safetyProfile.js:148 'The military command has taken charge of the streets' and 'The garrison keeps order'
  - src/domain/display/guardLineUnderTheLaw.js:89 the same sentence reframed on the page
  - src/generators/npcStructure.js:264 'Cannot admit in public how hard it is to keep those under arms out of it.' beside the same order line
  - src/generators/npcStructure.js:256 and :259 (pay cut, squad worn thin) agree with it
- Cure proposed: In npcStructure.js:232, where the place is also under siege, occupied or under the army's law, use: 'Cannot keep order without being said to take a side in the fight over the seat.' That holds with both.

## 12. Counted among the nobles for the house one keeps (should)

- Rule: A house's backing makes its keeper a member of the power it supports, and Power describes that power as families of birth.
- Where: src/generators/people/castPowers.js:235-253 (memberships from the backing catalogue); src/data/institutionBacking.js:163 'Vintner' (half noble), :338 'Opera house', :350, :351; words src/generators/power/rulingStructure.js:540 and src/generators/power/claimStanding.js:124
- Members:
  - src/data/institutionBacking.js:163 'Vintner' {merchant 0.5, noble 0.5}
  - institutionBacking.js:338 'Opera house' {noble 0.6}
  - institutionBacking.js:350 'Gladiatorial school' {noble 0.4}
  - institutionBacking.js:351 'Colosseum/arena' {noble 0.4}
  - institutionBacking.js 'Mine' and 'Hunter's lodge' {noble 0.5 and 0.6}
  - institutionBacking.js 'Peat cutter' {noble 1}, "Woodcutter's camp", 'Shepherd', 'Subsistence farming', 'Common grazing land' {noble 0.5 to 0.6}
  - rulingStructure.js:540 'Noble families with land and old privileges; active in local politics.'
  - Newcomers for work or a fresh start who are members of Nobility, Gentry or Manor: a bath-keeper, a librarian, a crier, a watch commander, an impresario
- Cure proposed: One word at the source of the power's sentence: 'Noble families with land and old privileges, and those who live by their favour; active in local politics.' The memberships stay as they are and become true.
