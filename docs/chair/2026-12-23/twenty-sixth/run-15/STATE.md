# STATE, SEAT RUN 15, 2026-12-23 (the twenty-sixth chair)

## REPORT
In work. 42 files, 79 red cases; the same 79 are red on this seat's machine at f86e58faee.

## FINDINGS
F1  A SERVICE THE DM FORCES MOVES OTHER SERVICES OF THE SETTLEMENT (the promise of SAMPLE CURES S8 does not hold).
    Case, left red: tests/generators/forcedServiceOffered.test.js, "is offered once, by one house, and moves no other service of a settlement".
    Seed: town forced-b, no crisis. Forced: "Price reporting" of the Weekly market. The settlement then loses "Livestock auction" (Annual fair)
    and "Credit letters" (Merchant guilds) and gains "Entertainment" (Annual fair), which nobody asked for.
    How wide: every service not offered forced alone, five towns (forced-b, forced-a2, forced-b1, forced-b2, forced-b3), 145 forgings: 61 move
    another service. The old seed's town was green by luck.
    Where: src/generators/services/institutionServices.js, the roll loop, "(force || def.p >= 1 || _rng() < rollThreshold)": a forced row
    skips its own draw, so every later draw of the settlement shifts by one; and src/generators/services/serviceRollMaterialization.js, where
    the row, now on the list, makes up to two draws it would not have made. The comment there ("every roll below is made as it always was")
    is not true of either.
    Smallest cure, tried in a scratch copy and NOT laid (a forge writes it): in the first file
      const rolledIn = (!force || def.on) && (def.p >= 1 || _rng() < rollThreshold);
      (force || rolledIn) && ... , and the pushed row carries byForceAlone: true where force && !rolledIn;
    in the second: const rolled = leftOutBefore || service.byForceAlone === true || ( ... as it stands ).
    With it 2 of the 145 still move something, 143 nothing. The two are a house whose only row was the fallback's (forced-b, Front businesses):
    the forced row fills the list, so the fallback row is not given. A settlement with nothing forced takes the same draws as before.
    To be looked at when it is laid: whether byForceAlone is kept off the stored row.

## RE-KEYED (file: old seed, new seed)

## CURED ON THE SITE

## FOR THE CHAIR

## LEFT
