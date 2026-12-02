# INBOX 128b: the proposed wording (PAGE-TRUTH 2, 2026-11-30; NOTHING BUILT, the chair's word first)

The rule (the chair's Q3, accepted 06:30 UTC on 2026-11-30): where the rest of the line stands, delete the party clause; where
the party is the object, the act becomes the town's own; no new fact. The lines are the walker's OWED rows
(`tests/lint/partyPlacingLines.walker.test.js`), quoted exactly from the tree at 82e20ba4e. Where the rest stood, I deleted
(every TRAD_HOOK). Where the party is the object (every faction seed), the act becomes the town's own: someone is offering,
looking or begging, in the house's idiom (`factionResponses.js:143` "The Guild seeks a small group willing to…"; U1's accepted
"Someone is looking for a legitimate authority…"). Not in this table: `hookEscalation.js` "Direct intervention by the players."
and the arrival scene (`narrativeData.js` STRESS_DESCS), both still in the shrink-only list by the chair's ruling.

## TRAD_HOOKS (`src/data/traditionProse.js`), 12: all deletions

| # | As it is | As proposed |
|---|---|---|
| T1 | ${x.name} failed badly this year, and the townsfolk are looking for someone to blame; a party could point that anger somewhere, or calm it. | ${x.name} failed badly this year, and the townsfolk are looking for someone to blame. |
| T2 | The failure of ${x.name} has soured the mood in ${x.town}; muttered blame is hardening into sides, and a clever party could tip it either way. | The failure of ${x.name} has soured the mood in ${x.town}; muttered blame is hardening into sides. |
| T3 | ${x.name} came apart this year. Someone profited from the disgrace, or arranged it. The party may be the ones to find out who. | ${x.name} came apart this year. Someone profited from the disgrace, or arranged it. |
| T4 | ${x.town} set aside ${x.name} this year, and the older folk call it an ill omen: a rumour a party could confirm, dispel, or exploit. | ${x.town} set aside ${x.name} this year, and the older folk call it an ill omen. |
| T5 | The setting-aside of ${x.name} has emboldened those who always resented it and alarmed those who need it kept. The party is caught between them. | The setting-aside of ${x.name} has emboldened those who always resented it and alarmed those who need it kept. |
| T6 | ${x.name} was a triumph this year, and ${x.town} is thick with visitors, coin, and the cut-purses who follow both: the party arrives at the height of it. | ${x.name} was a triumph this year, and ${x.town} is thick with visitors, coin, and the cut-purses who follow both. |
| T7 | The triumph of ${x.name} has made ${x.town} the envy of its neighbours; someone means to spoil it, and the party may be the only ones who notice in time. | The triumph of ${x.name} has made ${x.town} the envy of its neighbours; someone means to spoil it. |
| T8 | ${x.name} was traded away under the overlord and now survives only in secret; the party may be asked to help keep it or to stamp it out. | ${x.name} was traded away under the overlord and now survives only in secret. |
| T9 | The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears. The party arrives as the net tightens. | The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears. |
| T10 | ${x.name} has returned to ${x.town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted. The party is in the middle of it. | ${x.name} has returned to ${x.town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted. |
| T11 | ${x.name}, brought by newcomers, has taken root in ${x.town}, and it chafes against the older custom; the party may be asked to broker, or to take a side. | ${x.name}, brought by newcomers, has taken root in ${x.town}, and it chafes against the older custom. |
| T12 | The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore, and the friction is turning into something a party could be hired over. | The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore. |

## factionResponses hookSeeds (`src/domain/events/factionResponses.js`), 14: the act becomes the town's own

| # | As it is | As proposed |
|---|---|---|
| F1 | A junior factor approaches the party with a fast-money proposition involving 'reorganized' goods. | A junior factor is offering a fast-money proposition involving 'reorganized' goods. |
| F2 | A young acolyte begs the party to escort relief carts past hostile checkpoints. | A young acolyte is begging for someone to escort relief carts past hostile checkpoints. |
| F3 | A cleric quietly approaches the party with evidence of similar corruption inside the temple itself. | A cleric quietly holds evidence of similar corruption inside the temple itself. |
| F4 | A captain offers the party gold to identify whoever set the fire: accuracy not strictly required. | A captain is offering gold to whoever identifies the one who set the fire: accuracy not strictly required. |
| F5 | A rookie watch member begs the party for help. They have evidence pointing higher up than anyone wants to look. | A rookie watch member is begging for help. They have evidence pointing higher up than anyone wants to look. |
| F6 | A wrongly-accused merchant offers the party a fortune to clear their name before the watch makes the charge stick. | A wrongly-accused merchant is offering a fortune to whoever clears their name before the watch makes the charge stick. |
| F7 | A refugee family offers the party shelter in exchange for help getting past the watch checkpoint. | A refugee family is offering shelter in exchange for help getting past the watch checkpoint. |
| F8 | The captain offers the party a contract: track the raiders to their hideout. | The captain is offering a contract: track the raiders to their hideout. |
| F9 | A senior officer asks the party to look into the new captain\'s background. | A senior officer wants the new captain\'s background looked into. |
| F10 | A shop owner who used to be untouchable approaches the party: they\'ll pay anything for protection. | A shop owner who used to be untouchable will pay anything for protection. |
| F11 | A cell leader offers the party a cut to silence a witness who saw too much during the granary fire. | A cell leader is offering a cut to whoever silences a witness who saw too much during the granary fire. |
| F12 | A guild fixer offers the party impossible coin to escort a caravan along the secret route. | A guild fixer is offering impossible coin for someone to escort a caravan along the secret route. |
| F13 | A guild contact wants the party to make sure a specific candidate becomes the next watch captain. | A guild contact wants to make sure a specific candidate becomes the next watch captain. |
| F14 | A refugee elder asks the party to help free a young relative from the guild\'s grip. | A refugee elder is looking for help to free a young relative from the guild\'s grip. |

## Notes for the ruling
- F13 changes who acts: in the line as proposed, the contact makes sure, where before the party was to. I took it because
  "wants the party to make sure" places the party, and "wants … made sure" is not English. If that is a new fact, the other
  way is "A guild contact wants a specific candidate to become the next watch captain."
- F3 and F10 drop the approach and keep only what the line says the person holds or will do. Neither adds a fact.
- What the cure would move (to be measured on the chair's word): both pools are campaign-time by reading. A TRAD_HOOK is raised
  by a lit mirror record's year (`traditions/prose.js :: traditionHookCondition`: suppressed, restored, adopted, or a
  failure / cancelled / triumph outcome). A hookSeed is an event's faction response (`events/factionResponses.js`). So I
  expect no birth to move (UNVERIFIED until it is measured). The walker's OWED list would shrink from 28 to 2.
