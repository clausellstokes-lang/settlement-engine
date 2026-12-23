FORGE SPEED: STATE (lane/forge-speed-2026-12-23, base 5f12b7f28)

REPORT
FINISHED. The goal is met: every forced case costs 44.9 to 49.8 percent less processor time, and no town differs.
First forge, ms of processor time, base to final: forced town 1871 to 940 (-49.8%); forced city 2096 to 1075 (-48.7%);
forced metropolis 1778 to 980 (-44.9%); metropolis 831 to 581 (-30.1%); town 401 to 335 (-16.5%); thorp 223 to 218 (level).
Proof: 210 towns hashed on the base, 210 the same after every cure, and in the reversed order at the end. Nothing recorded again.
Cures: 17, one commit each, from 49e747f4c to d88e3e49b, with 1b, 5b, 6b for types and registers; the list with commits is below.
The widest: the service rolls, the ladders and the chains (1 to 3), the second forge cut short (5), the goals (8), the ties and hooks.
Checks: goldens, freeze, rederive and the bundle's replay green; 13 cases red, the same 13 as on the base.
Left: the second forge (85 to 110 ms) and the defence scores laid again (about 60) are the only wide ones; the rest is flat.

THE FIGURES (first forge in a fresh process, main thread, ms of processor time; the median of 5 runs times 3 seeds;
the base 5f12b7f28 and the final tree in turn, nothing else running; my machine)

  case               base    final   change    every thread, base to final
  forced town        1871     940    -49.8%    3387 to 1970
  forced city        2096    1075    -48.7%    3795 to 2211
  forced metropolis  1778     980    -44.9%    3129 to 2031
  metropolis          831     581    -30.1%    1610 to 1207
  town                401     335    -16.5%     864 to  760
  thorp               223     218     -2.2%     510 to  507 (within the noise)

  An earlier reading of the base alone, on a quieter moment, gave 1665 for the forced town and 1972 for the forced city.
  Against that lower reading the final tree still stands at -43.5% and -45.5%, so the goal does not lean on the moment.
  The table was taken before 5b and 6b; after them, 5 runs at one seed: forced town 1612 to 861 (-46.6%), metropolis 827 to 584.

THE PROOF. The base's 210 towns (sizes, lands, crises, cultures, forced houses) were hashed before the first change. After every
cure each of the 210 was the same; the final tree was asked again in the reversed order.
Cure 5 alone also had 480 more varied towns, the short run's prosperity beside the whole run's: none different.

THE CURES (each its own commit; the figures in each message)
  1  49e747f4c  the service rolls read the place's flags once (1b 872f786bc: its types)
  2  c50ae085d  the ladders are looked up, not walked
  3  71c9e0679  a house's name is read once, not once a supply chain
  4  073461a35  a name in a sentence is searched as text, no pattern built
  5  ba8993806  the weigher's second forge stops where its one figure, the prosperity, is made
  6  913728992  the names are searched as one text, and one house is asked its names alone
  7  d0e04fd49  the defence partition walks the list once, a standing house is known at a glance
  8  8a582f6bc  a goal cell's lines are admitted once a deal, a card is found by its name
  9  d685a0ada  the ties read each card's powers once, not once a pair
  10 717bd1f69  a pool's own line finds its theme as it is written
  11 742cb1c8f  a word finds its material family, no family is walked
  12 129d1fbc8  a name's leading part is sought by its first word
  13 39a3488a2  the order before crime is asked without the crime laid on it
  14 209caca67  the crime reading reads the backings once, a house's work the roster only when asked
  15 04ae79023  a house finds its menu by its name, the menus' words are split once
  16 579e54433  a sentence with no escape in it is not unescaped
  17 d88e3e49b  a goal's slots are laid once a cell, its agreement only where the line has one
  5b 41abf2bf4  the short run's prosperity is weighed in the weigher's own home (a register's row, no figure moves)
  6b 578508c39  the flags' lines are spelled as the readers' register banks them (no figure moves)
  Cures 7, 9, 14, 15 and 17 are within the noise when measured alone; no gain is claimed for them singly.

WHAT A FORGE KEEPS. No cure leaves anything of a town behind. What is remembered lives in one call or one deal (the goals' admitted
lines, the cards by name, each card's powers). What is built once at load is made from the code's own tables alone.

WHAT IS LEFT, AND WHAT IT WOULD GIVE (from the last profile of the forced town, about 1200 ms under the profiler, so upper bounds)
  - the second forge without the forced houses: about 85 to 110 ms. It cannot go while the weigher asks for that prosperity.
  - the goals: about 190 ms, spread thin; the candidates' texts are all made because each is held against the town's.
  - the defence scores are made again at each laying of crime, defence and the hall's rungs: about 60 ms, if the
    order before crime were handed on. It asks for a proof of what each laying moves, so it is not taken here.
  - the tags of a house by its name (src/lib/entities.js, outside my folders): up to 28 ms, by trying only the rows
    that hold the tag asked for.
  - the receipt's word checks: about 55 ms. The rest is flat: no other step holds 30 ms by itself.

THE CLOSING CHECKS, by name, on the final code unless said
  - golden masters (both), goldenFreeze, worldFactRederive: green.
  - engineBundleReplay on my own bundle: 7 of 7 green. No bundle is committed; the join builds it.
  - 273 test files that name or read the touched files: run on cure 17's code; after 5b and 6b, 42 of the files again (the ones
    those two touch, the walkers that were red, the goldens). tests/security: only the five files that import a touched source were
    run, criminalOrderOwnPart among them: green. The other security files that merely mention a touched name were not run.
  - types: 167 errors, the base's number, none in a touched file.
  - red on my lane: 13 cases in 8 files, the same 13 cases as on the base, run beside it: powerKindNameReads, vendorPdfLazy,
    labelJoins, presumptionClasses, proseWiringCensus, samenessHideable, sourceCitationIntegrity, tuningRegister.
    None is mine; none was touched. A register the join regenerates should be regenerated after this lane is in.

FOR THE CHAIR: nothing is asked.
