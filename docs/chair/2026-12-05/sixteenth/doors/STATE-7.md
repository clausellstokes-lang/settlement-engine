# DOORS 7 — the Guide's, the About page's and the Compendium's lines

Seat: DOORS 7, builder of the sixteenth chair. Branch: `lane/doors-guide-2026-12-06`. Base HEAD: `748421724ac5` (the mark's commit). Opened: 2026-12-06 22:14 UTC.

## STATE at 2026-12-06 22:24 UTC — HEAD before this commit c2b304922 (CONFIRMED: base 748421724ac5 is its ancestor)

### Rows built (each: the cure, a closed arm and an opened arm by tests/helpers/openDoors.js in one test file)
| row | file | door | cure | test |
|---|---|---|---|---|
| 5 | howto/LivingWorldTab.jsx | realm | W: button "See the Realm" not rendered | doorsGuideLivingWorld |
| 6 | howto/LivingWorldTab.jsx | realm | W: button "See what the Realm unlocks" not rendered; B at the end of the rung's text | doorsGuideLivingWorld |
| 47 | howto/LivingWorldTab.jsx | realm | B block under the thesis head, ground dark | doorsGuideLivingWorld |
| 45 | HowToUse.jsx | custom-content | W: the link becomes the plain words "My Custom Content"; B at the sentence's end | doorsGuideHowToUse |
| 42 | HowToUse.jsx | realm | B at the end of the map-placement sentence and at the end of Step 6 "World Map" | doorsGuideHowToUse |
| 43 | HowToUse.jsx | realm | B at the end of the Navigation row for the Realm | doorsGuideHowToUse |
| 44, 46 | HowToUse.jsx | realm | B block under "World Map" (Reference) and "The Living World" | doorsGuideHowToUse |
| 20 | HowToUse.jsx; ShareToGallery.jsx | realm | B after "Start the World Clock before sharing the dossier publicly." (both prints); the gate unchanged | doorsGuideHowToUse; doorsGuideShareClock |
| 48 | howto/AboutManifesto.jsx | custom-content | B at the end of the sentence on a member's own institutions and gods | doorsGuideAboutManifesto |
| 4 | edit/DecreeRegistryPage.jsx | realm | STOPPED, cure withdrawn (file restored to HEAD): its pin `tests/components/decreeRegistryPage.test.jsx` "A10 … its static imports are the declared four" reads the file's static imports; the mark needs two more (4 → 6). The pin is not changed; the chair rules. | — |
| 50, 51 | compendium/RegistryHubs.jsx, CatalogTabs.jsx | — | NOT STARTED (context) | — |

### Judgments (vetoable)
- Row 6: the mark is set at the end of the rung's whole text (after "Off by default, opt-in, reversible."), the row's words being "the end of the text"; no string split.
- Row 42: Step 6 is one step of three map sentences; the mark is set at the step's end.
- Row 43: the Realm's Navigation line is two sentences, both on the map; the mark is set at the line's end. `NAV_DESCRIPTIONS` is unchanged.

### Splits (no word, space or punctuation changed; with every door open the text is byte-identical, asserted)
| where | old | new |
|---|---|---|
| HowToUse.jsx :: SHARE_ENTRY | `SHARE_ENTRY_SENTENCES.join(' ')` (one string) | `SHARE_ENTRY_HEAD` (sentences 1–3 joined) · the mark · `SHARE_ENTRY_TAIL` (' ' + sentences 4–6 joined) |
| HowToUse.jsx :: Reference, the custom content paragraph | JSX text "`…under <a>My Custom Content</a>. Custom items appear…`" | "`…under {link or words}.`" · the mark · "` Custom items appear…`" |
No string in `src/copy/**` was changed.

### Withheld controls (old → new while closed)
| file | old | new |
|---|---|---|
| LivingWorldTab.jsx | Button "See the Realm" → navigate('realm') | not rendered |
| LivingWorldTab.jsx | ladder rung Button "See what the Realm unlocks" → navigate('realm') | not rendered (the other rungs keep theirs) |
| HowToUse.jsx | link "My Custom Content" to the custom content page | the same words as plain text in the sentence |

### Red first (plant, the arm run, the file restored byte for byte by sha256; CONFIRMED)
| plant | file | run | tests | restore |
|---|---|---|---|---|
| P-1 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-2 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-3 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-4 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-5 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-6 | src/components/HowToUse.jsx | red | 1 failed | 3 passed (4) | restored OK 7d990d79f046 |
| P-7 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-8 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-9 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-10 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-11 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-12 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-13 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-14 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-15 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-16 | src/components/ShareToGallery.jsx | red | 1 failed | 1 passed (2) | restored OK 89dc1210dd9c |
| P-17 | src/components/ShareToGallery.jsx | red | 1 failed | 1 passed (2) | restored OK 89dc1210dd9c |
| P-18 | src/components/howto/AboutManifesto.jsx | red | 1 failed | 1 passed (2) | restored OK 0ee020bcf6e1 |
| P-19 | src/components/howto/AboutManifesto.jsx | red | 1 failed | 1 passed (2) | restored OK 0ee020bcf6e1 |
| P-20 | src/components/edit/DecreeRegistryPage.jsx | red | 1 failed | 1 passed (2) | restored OK 130fd5b61a32 |
| P-21 | src/components/edit/DecreeRegistryPage.jsx | red | 1 failed | 1 passed (2) | restored OK 130fd5b61a32 |
P-20 and P-21 were red on row 4's arms before row 4 was withdrawn.

### Re-cast tests: none (every existing test that reads these files stayed green with the doors closed).

### For the chair's ruling
- Row 20: ShareToGallery.jsx :: handlePublish sets the error `errors.shareCanonFirst` ("{action} before sharing this dossier publicly." — "this", not "the"), printed in the dialog's error line. Not the census's sentence word for word; not marked.
- Row 4: the A10 pin above.

### Gates (each to its own file)
- Own tests + every existing test that names a touched file (22 files, 170 tests): green, exit 0 (CONFIRMED).
- Pre-push hook at 301670e33: typecheck ratchet OK (167, ceiling 167), domain-strict OK (1113, ceiling 1113), eslint 0 errors (CONFIRMED). c2b304922's first push was refused by the hook's eslint step: ENOENT on the withdrawn row-4 test, moved out of the tree while that step read it (never committed); re-pushed with this commit.
- NOT RUN (context): tests/components whole, tests/copy, tests/lint whole, the build and its size gate.
- The mark's contrast in a browser: NOT MEASURED. Pictures: NOT TAKEN.

### Left, exactly
Rows 50 and 51; row 4 on the chair's ruling; the in-browser contrast table; the pictures; tests/components, tests/copy, tests/lint whole; the build with its size gate.

## DOORS 10 (seat of the sixteenth chair) — opened 2026-12-06T22:41Z
- Branch: lane/doors-guide-2026-12-06. Base HEAD: 65663c3ef16649efb83a41392d274c19cee35a84 (DOORS 7's last commit). Plants number on from P-22.
