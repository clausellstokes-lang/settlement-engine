# STATE: round 1, voices (rumours, the clerk's answers, voices, the quote on a card, what every power says)

Lane lane/r1-voices-2026-12-25, cut from 686072c3; lane/join-7-2026-12-25 is merged in at 5a4a0a8f. The list is voices.md beside this file.
No birth moves: thirty-eight births laid side by side with the start commit are the same to the letter. Everything here is said where a page reads the record.

## The classes

- 1, 10, 11, cured. A half right verdict speaks of the tale and clears nobody (src/data/rumors/rumorLines.js, made from its table). A verdict the maker
  took from the ready ones before is said anew where it is read, its record unchanged; one word changed and it is the maker's own
  (src/domain/rumors/rumourEdits.js, VERDICTS_BEFORE). The two that a half right tale of bad blood names are never at odds by the record; the draw passes
  on to the next (src/domain/rumors/townRumors.js). By the chair's word a half right secret may still be told of one who has a secret of their own.
- 2, cured. The two tellings that name one alone are said only where exactly one power gains, in the set and among the ready ones
  (src/domain/rumors/rumorWords.js, fitsTheStakes). A line the maker chose stands.
- 3, cured. The rookery stands for the trade in secrets (src/domain/voices/houseFamily.js); its rumours keep their ids and the maker's words on them.
- 4, cured. A house in a sentence has no bracket: beside a rumour, in a crisis hook, in "held by" of the book and the export, in the house that tends the
  sick (src/domain/display/houseNamedPlainly.js). A maker's own name stands. For the lists see R2 4 below.
- 5, cured. A power's card quotes its own people only; on a seat's card those of the seat (src/domain/voices/cardsOf.js). A doubted and a captured seat had no line
  its own could say and have three each now. The outsiders' lines stay in their pools, unsaid.
- 6, cured. A power that a crisis raised is spoken of as that, by all ten speakers (the cell `raised`, src/domain/display/powerSays.js). Ten lines of
  strangers are passed over where somebody openly sits in both powers or their heads are married. Boots, pots, carving, chairs and hammers ask a house
  of that craft (src/domain/display/powerSaysNeeds.js).
- 7, cured. The house's name on the page decides (burnsItsDead, src/domain/display/churchLinesElsewhere.js). What speaks of graves is said for the pyre there:
  the houses' lines, hooks, secrets, wants, the way in, the crisis's hook, public order, quotes, who tells a rumour (src/data/riteLines.js), and what
  every power says (`burned` in its file). The export named such a house by its other name and names it as the pages do (src/foundry/journalPages.js).
  A metropolis or a city that has both kinds of ground keeps every line. The wells and tanks tell of no fountain.
- 8, cured. The graves behind the enemy are told of only where the burying ground lies outside, or where the record has none (powerSaysNeeds.js).
- 9, 12, cured. A small tale is passed over where the card, the hook or a tie of the one it names bears it out, and where their trade has no scales or no back
  door (src/domain/rumors/heldByTheCard.js; who has scales and who takes goods in: src/data/people/workOf.js). Debts and bad blood are held against more of the card too. The ready ones and the maker's choice of people read
  the same. A rumour its maker wrote on stays the one it was, with its id.
- 13, cured. A teller is met only at a house that has one; where none is left, anybody tells it (src/data/rumors/rumorLineDeclarations.js, TELLER_HOUSES).
- 14, cured another way than proposed. The hall's lines speak of complaints, fines and papers, not of members, so the guilds, banks, mints and great
  trading houses have a few lines of their own; the customs house takes the hall's (LINES_OF_ANOTHER in cardsOf.js). The family itself stands, since
  the places of rumours are drawn by it.
- 15, cured. Nobody whom a crisis casts as voice, face, instigator, target, exploiter, profiteer or collaborator speaks as one who watches it, on the crisis card or
  their own; nor anybody of a power the crisis raised; nor, in a war, those under arms of "the soldiers" (cardsOf.js). The debt and the new faith are held to
  the same rule as the five the list names.
- 16, cured. The quote about the second, or about the head, is left out where the card's want, secret or hook names them, or the two have a cold tie or trouble
  in the family; another ground speaks (src/domain/voices/personGrounds.js).

## Met again after a change (docs/chair/2026-12-25/round-2/again-voices.md on lane/r2-after-2026-12-25)

The sixteen classes above hold after each kind of change as well: the watch, the church, a mill or an import taken out, a siege or a famine laid, a crisis over, another
ruler or government, a person gone, a size made larger or smaller, the road cut (tests/helpers/round1Changes.js, through the one door). One member came to light so: a town made a
city said of its burning ground who lies there (src/data/riteLines.js, two rows).

- R2 1, cured. Where no garrison, watch, militia or hired company stands, what the Military says and what is said of it passes over every line of rounds, nights,
  pay, posts, searches and arrests, and the next line of the cell or the next cell speaks (speaksOfKeptForce in src/domain/display/powerSaysNeeds.js). The words decide, so a
  line written later is held too; two lists name the lines that say it in other words and those where the night or the pay is somebody else's. No line is rewritten.
  A test reads every line of the pools against it. Every power keeps all its rows.
- R2 2, cured. Two powers are cleared of bad blood only where they have no cold tie, no quarrel on the list, and, for the faith and those who work magic, where the page
  Magic does not say Hostile (src/domain/rumors/powersAtOdds.js). The quarrels were asked already. "{trouble} does not profit {power}" stays: the stakes are what the
  crisis page itself prints, and nothing else on a page says who gains.
- R2 3, cured. The half right tale of a debt passes over one who is owed and owes somebody too, by a tie or by their card (src/domain/rumors/townRumors.js).
- R2 2 and 3, what a maker wrote. A rumour its maker changed or deleted keeps its id and its place, whatever the deal round it is now: the places they wrote on are taken
  from the deal as it stood before the other pages were asked (dealtOf). This takes the place of the narrower rule of the first round, under which a rumour beside a
  cured one could lose its maker's words.
- R2 4, cured. The bracket of the established apothecary and tanner, the official mint, the resident priest and the bowyers' guild is printed only beside another house of that name, in
  the singular or the plural, and in a list of what may be added (withoutItsGrade in src/domain/display/churchLinesElsewhere.js, the one door of a house's name). The
  stored name stays the key. "(part-time)", "(open cast)", "(district)" and the quarter of a brothel tell the reader something and stay; so does a name its maker wrote.
  One step in a file of lane slips-place, the door alone.

## Left, and why

- The issues and hooks of the active conflicts that speak of a grave ("A burial ground that is nearly full", "The grave of one founder has been
  defaced") belong to another builder. The rows for the hooks stand ready in riteLines.js; that page does not read the door yet.
- The composed lines of the population and the sickness register (src/data/dossierStateProse, general and defense) that count burials speak once a
  settlement has lived on, and no birth read here printed one. The composer is handed no houses, so the rite cannot be asked there.
- The ready lines a maker may choose from (src/data/readyLines) say "funeral" for "burial" there; a few that dig a grave are still offered.

## What is red and why

Every test file that names a file of this lane, and the scans of tests/lint, tests/architecture and tests/build, were laid beside the start commit with the joined copy in it,
test name by test name and message by message. What is not named here is red there with the same words.

Tests set to the new truth, each with its reason on the line:

- tests/domain/voices/voicePlan.test.js: a power's card quotes its own (four cases), nobody in a crisis watches it (two), a bath-keeper's witness moved to
  another village, a chain of moved speakers is held by a mouth and the tab's cap, and the groups of families are two more.
- tests/domain/voices/voicesLiarKind.test.js: the rookery is a house of secrets. tests/data/voicesLines.test.js: eleven lines and one pool more.
- tests/domain/rumors/rumourEdits.test.js: its witness is a rumour of a tie, no dead wrong one.
- tests/domain/display/powerSays.test.js, tests/property/powerSaysForge.test.js, tests/helpers/powerSaysStandIn.js: the cell `raised`, and a line said for the pyre.

For the chair to close, the lane has not touched them:

- tests/lint/stablePickIds.walker.test.js: the eleven new lines of saidLines.js are to be banked by its door (seat-doubted 6 to 8, seat-captured 6 to 8,
  guild-ordinary 1 to 5).
- tests/lint/observedShapeReaders.walker.test.js: one row more, `dmNotes` in src/domain/rumors/townRumors.js (whether the maker wrote on a rumour).
- tests/lint/sovereigntyLightingContract.walker.test.js: the count of the files moves by the new ones.
- supabase/functions/_shared/engineBundle.js is older than the source, as on the join lane.
- `npm run verify:dist` stops at the same tests as on the start commit with the joined copy in it; the built site starts (scripts/boot-smoke.mjs). Two new files are pinned in
  vite.config.js (houseNamedPlainly.js, riteOfTheDead.js), without which it did not.
- No golden is moved by this lane: the births are the same. A recorded page model may hold the old words of a quote or of what a power says; words only.

## How to run the proof again

- npx vitest run tests/domain/coherence/round1VoicesRumours.test.js tests/domain/coherence/round1VoicesRite.test.js tests/domain/coherence/round1VoicesQuotes.test.js
  tests/domain/coherence/round1VoicesChanged.test.js (each about a minute when it runs alone; births and changed settlements both)
- npx vitest run tests/domain/display/powerSaysNeeds.test.js (every line of the pools against what the need looks for)
- npx vitest run tests/domain/rumors tests/domain/voices tests/data/voicesLines.test.js tests/domain/display/powerSays.test.js

## Every new sentence

src/data/rumors/rumorLines.js (from R1-rumor-lines.tsv), what is so of a half right tale, for the maker alone:
1. The secret in this tale is {person}'s.
2. The crime in this tale belongs to {house}.
3. The bad blood in this tale is between {person} and {other}.
4. The bad blood in this tale is between {power} and {rightPower}.

src/data/voices/saidLines.js, a doubted seat, said by its own people (power.seat-doubted 6 to 8; four tempers a line):
5. People used to stop and talk to us. We miss that.
6. We can give orders. Getting them done is another matter.
7. They go quiet when one of us comes in.
8. They can grumble. We're still here.
9. We've let some people down, and we'd like to put it right.
10. It'll cost us a good deal to win them round.
11. I don't know how many would stand up for us now.
12. Somebody has to run things.
13. A few still say good morning, and we're glad of it.
14. We have to ask twice for everything now.
15. We keep the door shut when we talk these days.
16. We've heard it all before.

the same file, a captured seat, said by its own people (power.seat-captured 6 to 8):
17. I took this work to help people. I still try.
18. Some things are decided before we sit down.
19. I don't ask who came to see us last night.
20. I sign what I'm given.
21. Ask me for something small and I can still do it.
22. There are people we can't say no to. It costs less.
23. It's better not to be the one who objects.
24. Don't ask me who decided it.
25. Some of us would like to do this work honestly.
26. We're paid to agree, so we agree.
27. I'd say more if I knew who was listening.
28. It's settled. Leave it.

the same file, those who keep a guild, a bank, a mint or a great trading house (institution.guild-ordinary, five lines):
29. People come in to ask, and most of them go away with an answer.
30. Everything that comes through here gets written down.
31. I check the figures myself, and then I check them again.
32. It's all in the book.
33. I know who's had a bad year, and I go easy on them.
34. Everybody wants to be seen first, and nobody wants to pay for it.
35. They lower their voices when I walk past. I notice.
36. They can wait their turn.
37. The young ones learn the work by sitting next to the old ones.
38. Half my day goes on other people's quarrels about money.
39. There are two keys, and I know who has the other one.
40. More papers.
41. If you don't follow it, ask. Everyone has to at first.
42. We can talk all morning and still not agree.
43. I'd want to see that in writing first.
44. No. Read the terms.
45. I like it best early, before the shouting starts.
46. They all want it done by tonight.
47. One bad year and they'd all be at the door at once.
48. We close at dark.

src/data/powerSays/merchants.js, of a power that a crisis raised (raised):
49. Before all this we'd never had to ask what they wanted. We ask now.
50. We've given them a page in the accounts, a small one, till we see how long this lasts.
51. Nobody can tell us if they'll still be here when the trouble's over, so we don't promise anything long.

src/data/powerSays/artisans.js, of a power that a crisis raised (raised):
52. Nobody in here talked about them before this started. Now it's all you hear at the bench.
53. They came up with the trouble. You get that with damp wood too.
54. We'd like to know what they'll want when this is over. Somebody'll have to make it.

src/data/powerSays/religion.js, of a power that a crisis raised (raised):
55. People ask us if it's right to sit down with them. We say somebody had better.
56. They've people listening to them who never listened to anybody. We've noticed who.
57. We pray about the trouble, and we pray for them, and we try to keep the two apart.

src/data/powerSays/military.js, of a power that a crisis raised (raised):
58. We used to know who to watch. Then all this started, and now it's them as well.
59. When they meet we're told to stand nearby. Nobody's told us what for.
60. They weren't on any list of ours before this.

src/data/powerSays/nobility.js, of a power that a crisis raised (raised):
61. We've had to find out how one addresses them. Nobody could tell us.
62. Nobody asked them to supper before the trouble. We're wondering whether we ought to now.
63. Grandmother says they'll be forgotten by the time her roses are out. She's been wrong about roses.

src/data/powerSays/mages.js, of a power that a crisis raised (raised):
64. We looked them up and there was nothing. They only start where the trouble does.
65. It's all happened faster than we can write it down, and they're most of it.
66. They ask us how it'll end, and we ask them. Nobody writes anything down.

src/data/powerSays/crime.js, of a power that a crisis raised (raised):
67. We thought we knew everybody who had a say here. Then this started.
68. People lower their voices about them now. It used to be us.
69. We've been left in peace lately. With them about, nobody's looking at us.

src/data/powerSays/elders.js, of a power that a crisis raised (raised):
70. We don't remember anybody like them having a say before. We've asked each other.
71. They get asked things we used to get asked. They don't look any better for it.
72. They came up in a hard time. We'll see who's sitting where when it's over.

src/data/powerSays/officials.js, of a power that a crisis raised (raised):
73. There isn't a line on any of our forms for what they are.
74. They had their say before we'd finished writing down that they were here.
75. We've written to ask what they'd like to be called. No answer so far.

src/data/powerSays/general.js, of a power that a crisis raised (raised):
76. Nobody had heard much of them before this trouble, and nobody talks of anything else now.
77. They've had to pick it all up as they went along, the same as us.
78. We nod to them now. We weren't sure if we should.

src/data/powerSays/artisans.js, where the dead are burned (burned):
79. We put the tools down for a funeral. Nobody's told us to.
80. The funerals are left to them, and they do it right.

src/data/powerSays/crime.js, where the dead are burned (burned):
81. They're in charge, as we tell everybody. We see that nobody troubles them, and they see off our dead without asking how.
82. We get the same last words from them as anybody.

src/data/powerSays/elders.js, where the dead are burned (burned):
83. They'd run a road over our parents' stones to save half a day, if anybody let them.
84. They see to the births and the funerals and leave us everything with a fence round it.
85. They come to us when they need more ground for the pyres.
86. There's old boundaries we'd never have settled if they didn't know whose stone is whose.
87. We see them at funerals, mostly. They've good voices for it.
88. The same coat's been to every funeral this year, on different people.

src/data/powerSays/mages.js, where the dead are burned (burned):
89. It's them who'll say the last words over you, so people are polite.
90. When the funeral's over the family comes round and asks us what it was.

src/data/powerSays/merchants.js, where the dead are burned (burned):
91. They see to the funerals and we see to everything else, and we don't get under each other's feet.
92. When there's a funeral they send word what they need, and we leave off everything else.
93. You can't go to a funeral without hearing from them about our prices.

src/data/powerSays/military.js, where the dead are burned (burned):
94. They see our dead off properly, so when they give an order, we go.
95. At funerals we stand at the back and try not to clank.
96. There's few of them, so when there's a pyre to build we carry the wood.
97. We have to keep the two sides apart at funerals now. What sort of job is that?

src/data/powerSays/nobility.js, where the dead are burned (burned):
98. When they come about the pyre ground we say yes before they've finished.
99. They've seen off all our dead and never got a name wrong.
100. There's a few of us, and a great many stones with our name on.

src/data/powerSays/officials.js, where the dead are burned (burned):
101. They read our orders out in between the births and the funerals, and nobody argues.
102. Nothing gets built in this {place} till one of us has signed for it.

src/data/powerSays/religion.js, where the dead are burned (burned):
103. They run things, so they like to know what a funeral costs.
104. They charged a widow double for the cloth to wrap him in. We bring it up every year.
105. They stop selling when a funeral goes by.
106. Everybody stops work for a funeral because they say so. They come themselves, with clean hands.
107. They decide how much ground the pyres get, and pace it out themselves.
108. They never send a bill for a bier. If we mention it they find something to sweep.
109. When we see off one of theirs they stand very close, so we'll mind what we say.
110. They're not paid much, and they still carry for us at every funeral, all in step.
111. We run the {place}, and they still walk home with us from funerals nobody else came to.
112. They want space kept round their stones. We've explained that people keep dying.
113. They think we're not good enough to say the last words for them, and there's nobody else to do it.
114. They tell us who their grandfather was. We know, his stone's out there with everybody else's.
115. Lovely manners at a funeral. You'd think people would ask them to other things.
116. We've told them to leave the dead alone. We still go and check the ashes.
117. At a funeral they stand a long way off, and stay longer than anyone.
118. At every funeral one or two of them stand at the back, and people leave a good gap.
119. They ask years ahead if their stone can stand among respectable people's.
120. There's always one of them at the back of a funeral, crying, and the family's never met him.
121. They've decided where we can build the pyres, and it's the field that floods.
122. We keep the stones and they know whose is whose. They've told us twice we've got one wrong.
123. We can't light a pyre till they've written it down.
124. We're good at funerals. Now this whole {place} waits for us to decide about roads.
125. This {place} listens to us about its dead and argues about everything else.
126. It's funerals, mostly. Somebody did ask us about a pig once.
127. If we packed up tonight, nobody'd know till somebody died.
128. There's so much food at a funeral these days that people forget to cry.
129. A funeral and somebody's fence. That's been our week.
130. We've weeded round the old stones, and had a look at who some of them were.
131. They come to a funeral hoping there'll be something to eat.
132. We see off their dead as well as ours, and some of our own won't speak to us for it.
133. We can't always get them back. We've said the words over a coat.
134. Which words do we say for her, they ask, the old ones or the new?
135. They tell families our funerals don't count, and the families still send for us.

src/data/riteLines.js, lines that speak of graves, where the dead are burned ($1 is what the line held there):
136. if they will give the last rites to someone the faith refuses them
137. Someone lifted a memorial stone in their keeping and set it back with great care. Nothing seems to be missing.
138. Someone keeps leaving names at the stone of a nameless person they burned, a different one each time.
139. every week at a memorial stone they tend
140. something that was laid on the pyre with a member of their family
141. Someone was burned here last season whom people call only
142. Someone has moved a memorial stone a few paces and dug where it stood.
143. wants to burn their dead in the grove
144. see them off with dignity
145. Robs the dead of what was to be burned with them
146. The last one had more kin than they thought
147. Raised something from its ashes, once, and could not put it back
148. Raises the dead before they reach the pyre, without asking the families
149. The father visits the stone every week
150. Made a bier too short for a man and folded his legs to fit, and told no one
151. The man's family has begun to ask who saw him laid out
152. The memorial stone of one founder has been defaced
153. Two families came to set a stone in the same place. Somebody sold it twice.
154. marks where the plague dead were burned
155. Fresh ash marks a row of pyres at the edge of $1, all built in the same week. The people who built them still glance at the treeline while they work.
156. New memorial stones stand along the road to $1 in neat rows, with no names on them but tended.
157. The dead of $1 are burned on two grounds now, the old faith's and the new. Whoever builds the pyres builds both, and is careful not to say which they prefer.
158. The pyres at $1 burned day after day in the hungry months
159. More died here in $1 than were born
160. more people have been born here than have died
161. more children are born here than people die
162. more cradles than pyres
163. $1ore die here than are born
164. more of its people die than are born
165. medicine and firewood for the pyres cost
166. the town will lose many
167. in whose stone stands where
168. is counted in pyres a season later
169. I stand at the pyre myself
170. has her stone here
171. a keeper of the ground
172. A keeper of the ground
173. Each congregation keeps its own burning ground, and one that has outgrown its ground burns beyond
174. The keeper of the grounds holds the register of who was burned and when
175. and pyres out beyond the houses where a ground has filled. The grounds keeper's register of who was burned and when
176. Each congregation burns its own, and the keeper of the grounds keeps the roll of the dead.
177. Each congregation burns its own, and the keeper of the grounds keeps
178. Guilds buy memorial places together so their members are remembered among their trade.
179. Hallowed burning ground at the edge of the houses.
180. Consecrated earth about the pyre-place.
181. register of the dead
182. burning ground$1
183. Burning ground$1
184. funerals
185. Funerals
186. funeral 
187. funeral

src/data/houseNameLinesByCulture.js, the wells and tanks:
188. Wells, tanks, or piped water.
189. Water from wells, tanks, or pipe.
190. Wells and tanks, or water carried in by pipe.

src/data/riteLines.js, where the dead are burned and the place has another size than the line was written for:
191. The keeper of the ground holds the register of who was burned and when
192. and pyres out beyond the houses where a ground has filled. The keeper's register of who was burned and when
