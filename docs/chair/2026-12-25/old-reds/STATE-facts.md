# STATE: old reds, facts

Branch lane/old-reds-facts-2026-12-25, cut from lane/join-7-2026-12-25. No pull request, by the order.

## Where it stands

IN WORK. The list was run whole at the start (47 files). Six files are green by now without a change here: powerCards, bookOfWorkings, removeEntry,
importCures, importTakenOff (townEdit), rumourNames, dossierSearchWords, readyTexts. What is settled so far stands in the table; what is not in it is next.

## Real faults left

1. After an occupation has come and gone, the settlement keeps another conflict than it had, and the ranks follow it.
   tests/domain/townEdit/seatKept.test.js, "the Occupiers come and gone", is red for it (city, seed seat-kept-1).
   Settlement: a city, seed `seat-kept-1`, no crisis, the grid's seat law. Before: Officials against Nobility, "Credit for a success both claim", the mine
   captain third in the Nobility. "Add a crisis: occupied", then the same crisis removed: Merchants against Nobility, "A broken betrothal", and the miller is third.
   Measured over 22 settlements (seat-kept-0 to -5, village to metropolis): 21 keep another conflict after an occupation, 6 after an insurgency, 3 after a famine;
   at the commit before conflict-people came in (e220a9af4) 12, 3 and 0. After a siege, a war or a fractured council: none on either side.
   Cause: which powers come into conflict is chosen by the people at odds and their places (3edef2db8). When the crisis leaves, the second working
   (src/domain/townEdit/houseWorking.js :: workTown, asked by houseCrisis.js :: applyCrisis) makes the choice while the people still belong where the
   crisis put them, so it chooses another pair than the birth did.
   A way to cure it: lay the memory that brings an older settlement back (`_config.crisisWas`, firstPlace.js) for a settlement of today's law too
   (houseCrisis.js, `remembers`), or keep the conflicts as an institution that leaves keeps them (houseKept.js, `quarrels`). Both reach further than one line.
