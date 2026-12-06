# DESC-EYE — STATE (seat of the sixteenth chair)

Branch `lane/desc-eye-2026-12-06`, cut from `lane/third-join-2026-12-05` at `0183d3bc7083ee74aa0e5466da8523e95e78396e`.
A finding reached this seat by message; its particulars are not written here (the repository is public).

## The guarantee

On a players' page, a house whose description the share hides prints no description line.

## Built

- `tests/security/houseDescEyeClosed.test.jsx`: 66 births (eleven of each tier, thorp to metropolis), the players' page as
  served (`toPublicSafe` then the share's veil), the Institutions tab and the search's house card mounted with
  `publicDossier`. Case 1: the guarantee (under a closed eye a card prints nothing, or the house's crisis mark alone, which
  is its state and not its description). Case 2: a shown description still prints its own line, at rest, with the eye
  open, and as the one card a closed eye spares.
- The cure, one function in `src/components/new/tabs/InstitutionsTab.jsx` (`institutionDescription`): a reader's page prints
  the house's own line or none.

## Proven (CONFIRMED = executed)

- CONFIRMED: the test is red (both cases) on the base tip's file and green with the cure.
- CONFIRMED: the mutant (the cure's one line removed) reds both cases; the file restored byte for byte (sha256).
- CONFIRMED, byte for byte on the same 66 births, base against cured, rendered HTML: the owner's Institutions tab, the
  players' tab at rest, the players' tab with the eye open, the players' search at rest and with the eye open, the players'
  Defense tab: 0 of 66 pages differ.
- CONFIRMED, gates against the base tip, by name (each whole, `sh scripts/gate-tail.sh`): `tests/security` base 2393 passed
  and 1 skipped, cured 2395 passed and 1 skipped (the two new cases), both exit 0; the tab's own tests (29 files naming
  `tabs/InstitutionsTab`) 242 of 242 on both; `tests/lint` 14 failed on both, the same 14 names (no new red, none gone).
  The first cured lint run showed two new names, both this lane's own test file: its manifest row
  (`scripts/mutation-coverage-manifest.json`, a rationale entry) and its births loops (now `collectSeedFailures`); the
  re-run is the figure above.
- The new test lives in `tests/security/houseDescEyeClosed.test.jsx`; a crisis mark under a hidden description stays (it is
  the house's state, read from the stress record), and the test holds the line to that mark alone.

## Next

The chair rules on the census's remaining surface (named in the seat's report, not here).

---

# DESC-EYE 2 — STATE (the seat that took the lane over at d0e6f50383)

The chair's ruling "THE POPOVER TOO, ONE RULE": on a players' page, a house whose description the share hides prints no
description line: in the tab, in the search, in the popover.

## Built

- `src/domain/display/houseDescriptionLine.js` (new): the one answer to "what description line does this page print for
  this house". Two surfaces ask it: the house card (`description`: its own line, else the authored one-liner) and the house
  popover (`identity`: the authored one-liner). The rule, once: on a reader's page a house whose own description the page
  does not print prints no line on either surface. The owner's page and a caller stating no audience print as before.
- The tab's `institutionDescription` calls it (its own copy of the rule is gone); `deriveInstitutionProfile` takes the
  page's audience and reads its `oneLiner` through it.
- The audience reaches the popover from the page's own `publicDossier`, as the Institutions tab states it:
  `InstitutionLink` -> `InstitutionCard`; `ServiceItem` (the Services tab's two sites, the search's service rows);
  `PowerStrata` -> `ThePowers`, `TheFactions` -> `FactionRow` (the Power tab, the search's faction rows).
- `tests/security/houseDescEyeClosed.test.jsx`: two popover cases on the same 66 births (every popover the players'
  Services and Power tabs open, each power's card opened in turn).
- `tests/security/houseDescReadCensus.test.js` (new): every src call that reads a house's description for printing,
  19 rows by file and reader, each through the shared reader or listed with its reason (the owner's PDF, the
  whole-document record, the defence copy that prints its own line or none, the compendium's catalogue, the trigger's
  gate that prints nothing).

## Proven (CONFIRMED = executed)

- CONFIRMED: the popover's closed-eye case red on d0e6f50383 (66 of 66 births), green with the cure; all four cases green.
- CONFIRMED: the mutant (the leaf's one rule line removed) reds the tab's two cases and the popover's closed-eye case
  (66 of 66 each); the leaf restored byte for byte (sha256).
- CONFIRMED: the census green; two mutants (a bare stored-description read in a page file, a bare one-liner lookup in
  another) each red it; both files restored byte for byte (sha256).
- CONFIRMED, rendered HTML, base (d0e6f50383) against cured, 66 births, the owner's page, the players' page at rest and
  with the eye open: the Institutions, Services, Power and Defense tabs, the search (two queries), and every popover
  opened (6,087 on the owner's page, 5,902 per players' state; the 150 power cards opened beside them): 0 differ. With the
  eye closed: every tab, every power card, the Defense tab and the search 0 differ; the only lines that move are popover
  description lines, 5,902 of 5,902 popovers (Services 4,039, Power 1,762, search 101), each exactly its header line
  removed.
- CONFIRMED, `vite build` base against cured: the first-paint list and its bytes unchanged (1,238,093). Chunks that move:
  the one-liner's chunk now carries the leaf (36,613 -> 36,855), InstitutionLink +90, PowerTab +182, PowerStrata +124,
  ServicesTab +86, DossierSearchResults +39, OutputContainer +31, InstitutionsTab -72.
- Two surfaces named, not built, were measured on 6 births; the findings went to the chair by the seat's report only.
- CONFIRMED, gates, each whole, by name (`sh scripts/gate-tail.sh`), cured against d0e6f50383:
  `tests/security` 2398 passed and 1 skipped, exit 0 (DESC-EYE recorded 2395 and 1 on d0e6f50383; the three new cases);
  `tests/lint` 14 failed on both, the same 14 names (no new red, none gone; `ledgerCitationIntegrity` needs the ledger ref
  fetched locally, then 10 of 10); `tests/components` 3625 of 3625 on both; the 36 test files outside those three that
  name a touched file, 639 passed and 1 failed on both, the one red the generator golden master on both (525 configs, the
  lane's unsigned golden; no generator file is touched).

## Next

The chair rules on the two named surfaces (reported by message, not here). Nothing in this lane is owed.
