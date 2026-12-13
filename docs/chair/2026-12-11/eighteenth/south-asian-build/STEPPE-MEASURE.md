# THE STEPPE-INSPIRED MEASURE: TABLE (b) FOR THE CHAIR'S RULING (SOUTH ASIAN BUILD 5; N-20 point 5 (f))

Written 11:28 UTC on 2026-12-13, at `d2843adde515`. A measure; nothing of it is built. The cells ruled by N-20 point 5 (c)
("Noyan" for the lord of a noble house, "Khatun" for a lady; "Khan" and "Khagan" the ruler's alone; a woman who rules
"Great Khatun"; one office, one word) are built only as the chair rules them on this table.

HOW MEASURED. (1) THE FIELD: 42 Steppe-inspired births (six sizes by seven terrains, seeds `sab5-steppe-<size>-<terrain>`)
rendered at this commit through the lane's render (every view, screen and print), every printed line holding a ruler's, a
lord's or a war-leader's word counted (`sab5-steppe.mjs`, kept in this seat's scratch). (2) THE TABLES: the resolvers
asked directly for each title, sex and size (`faceHonorifics.js :: honorificOfTitle` with the culture,
`cultureOfficeTitles.js :: officeTitleOf`), since the field births no monarch's face and no war-leader's.

## 1. WHAT PRINTS TODAY, BY THE FIELD (42 births)

| word | towns | lines | where | whose |
|---|---|---|---|---|
| Khan | 2 (both metropolises) | 2 | World/NPCs, the card's honorific | a noble house's first member, a man ("the lord") |
| Khatun | 3 (a town, a city, a metropolis) | 3 | World/NPCs, the card's honorific | a noble house's first member, a woman ("the lady"; her byline prints "X, the lady") |
| Khagan, Great Khatun, Noyan, Beg, Begim, Biy, Darughachi, King, Queen, Sovereign, Chieftain, War-Leader, Warlord | 0 | 0 | | |
| Lord (inside a house's name: "Lord Chancellor", "Lord's appointee", "Lord Warden") | 11 | 66 | Institutions, NPCs, Power, Relationships, the print | a house's name or a face's role word, not a title of rank |

## 2. WHAT THE TABLES ANSWER, BY TITLE, SEX AND SIZE

| office or face | reader that prints it | male | female | by size |
|---|---|---|---|---|
| THE LORD (a noble house's first: "the lord") | the face's honorific (`faceHonorifics.js`, the Steppe-inspired overlay) | Khan | Khatun | every size |
| THE MONARCH (the face of "Royal seat") | the face's honorific; the overlay has no cell, so the registry's | King, or Sovereign (drawn) | Queen, or Sovereign (drawn) | every size |
| THE WAR-LEADER (the face "the war-leader") | the face's honorific (the overlay) | Noyan | Noyan | every size |
| THE OCCUPYING GOVERNOR | the face's honorific (the overlay) | Darughachi | Darughachi | every size |
| THE SOVEREIGN OFFICE | `cultureOfficeTitles.js` (the culture's ladder; the base ladder below a town) | Chieftain to a village; Khan in a town and a city; Khagan in a metropolis | Chieftain to a village; Khatun from a town | as left |
| THE MILITARY OFFICE | the same | Noyan from a village | Noyan | none below a village |
| THE HEADMAN, THE APPOINTED, THE COUNCIL | the same | Beg; Steward then Darughachi; Biy | Begim; the same; Biy | Beg from a village; Darughachi from a town; Biy from a town |

## 3. WHICH TABLE REACHES A PAGE

- THE FACE'S HONORIFIC is the one that prints: on the card (World/NPCs) and wherever a card's honorific is read.
- THE CULTURE'S OFFICE LADDER PRINTS ON NO PAGE TODAY. Its only readers are `seat/holderOfSeat.js :: isCrownedForm`, which
  reads whether the sovereign's word at a size is a crown word (on the base ladder), and `seat/formVerdicts.js`, which
  reads a form's family. No page prints "Khagan", "Beg", "Biy" or the ladder's "Khan".
- ONE CARD BOTH A FACE AND AN OFFICE'S HOLDER: in the field, the seat's holder of a town ("Lord's appointee", whose first
  member is also first of the Landed Gentry in two towns) prints the honorific of the house the person keeps ("Bailiff")
  and the byline "X, the lord's appointee"; the lord's "Khan" does not print on that card. No card prints two words of
  rank.

## 4. WHAT THE RULING OF N-20 POINT 5 (c) WOULD MOVE, FOR THE CHAIR TO RULE CELL BY CELL

| cell | today | by N-20 point 5 (c) | what it moves |
|---|---|---|---|
| the lord, male (overlay) | Khan | Noyan | the noble house's first member's card; 2 of 42 births in the field |
| the lord, female (overlay) | Khatun | Khatun | nothing |
| the monarch (overlay, none today) | King or Sovereign; Queen or Sovereign | the ruler's word by size, as the office ladder holds it ("Khan" in a town or a city, "Khagan" in a metropolis); a woman "Great Khatun" | the Royal seat's face, in a Steppe-inspired town that births it (none of the 42) |
| the sovereign office, female (ladder) | Khatun | Great Khatun | no page (section 3) |
| the war-leader (overlay) | Noyan | A QUESTION FOR THE CHAIR: once the lord is "Noyan", the war-leader's "Noyan" is one word for two offices ("one office, one word") | the face "the war-leader" (none of the 42) |
| the military office (ladder) | Noyan | the same question | no page |

THE QUESTIONS THIS TABLE PUTS (the chair's to rule; this seat proposes no word): (i) the war-leader's word, and the
military ladder's, once "Noyan" is the lord's; (ii) the monarch's cell by size, since the honorific takes no size today
(a face's honorific is read by title, sex and culture alone, so a cell keyed by size is a new reading of the honorific);
(iii) whether "Great Khatun" replaces the ladder's female "Khatun" at every size from a town, beside the lady's "Khatun".

NAMED, NOT THIS SEAT'S: a Steppe-inspired given name "Noyans" prints on a card in the field ("Noyans Mangghud", the
metropolis on forest): the naming list's, for the names' and the lists' seats.
