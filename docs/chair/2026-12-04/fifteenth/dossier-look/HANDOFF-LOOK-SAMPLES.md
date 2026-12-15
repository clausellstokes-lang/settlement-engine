# LOOK SAMPLES: state of the sample set (written 2026-12-05 18:58 UTC)

Seat: LOOK-SAMPLES, builder of the fifteenth chair, continuing `lane/dossier-look-2026-12-05` from `fd7d67a3`.

## Where everything is
- Devices (one author): `src/components/organic/samples/look/LookPrimitives.jsx` (sheet head, section head with the "?"
  pill, group label, entry with margin key and clerk's word, field list, account, schedule with its phone form, roll,
  comma line, marks with key, rules, index tabs, rating in three forms, fold, verb), styles `look.css` (five sizes:
  `--lk-t1..t5`), fixture readers `townWords.js`.
- Compositions: `LookOverview.jsx` (S1, with the frame), `LookInstitutions.jsx` (S2, forms A/B/C), `LookEconomics.jsx`
  (S3, owner and players), `LookHistory.jsx` (S4), `LookPeople.jsx` (S5), `LookNotes.jsx` (S6); each composition's own
  classes in `look-<tab>.css`; ids in `look/registry.jsx :: LOOK_SAMPLES`, spread into `samples/registry.jsx :: SAMPLES`.
- Fixtures: the two towns gained Overview, Institutions, People (owner's page, as an outline) and the Chronicle, by the
  same tool (`LOOK_SAMPLE_TOWNS=1`, `tests/design/organicSampleTowns.test.jsx :: treeOf`); every earlier field byte-equal.
- Harness: `tests/design/organicSamples.test.js` inlines a look sample's `stylesheet` list only into its own fixture (the
  five approved pages carry none and stay byte-identical); `UPDATE_ORGANIC_SAMPLES_ONLY=<prefix>` re-mints a subset.
- Capture: the script sent to the chair (live tab of a pipeline-born town: `randomSliderMode: false`, then
  `updateConfig({settType, magicExists: true})`, `generateSettlement(seed)`; samples served from the dev origin under
  `/__look/`; `measure` and `words` modes).

## State when the set was committed
- Eighteen fixtures under `docs/samples/organic-craft/look-*.html`: S1 Overview with the frame (city, thorp); S2
  Institutions in accent forms A, B and C (city, thorp: six); S3 Economics, the owner's page and the players' stamped
  page (four); S4 History, S5 People, S6 Notes (two each). Each page resizes from 1440 to 390.
- The five approved pages are byte-identical (sha256 before and after); `index.html` lists the new ids.
- Each composition's departures from the fixture's words are listed in its own sample note (fold glyphs dropped; the
  History timeline strip's words; the Notes' two heads and two placeholders; the People filter's label; the Economics
  owner's sum and the players' computed shares; the asterisk on two Economics imports read from the live tab's shot).
- Owner's questions the samples carry: the accents (A/B/C), the rating (word / track / graduated rule), the sheet head's
  order, "Total", the dagger key line, sentence-case heads. Nothing live changed; F1 to F4 stay held.
