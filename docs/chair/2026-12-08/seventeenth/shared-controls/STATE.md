5796fe3466e6fdb77ac479f2690a47fe322ed683

# SHARED CONTROLS: STATE (seat 1 wrote part 1; seat 2 writes parts 2, 3 and 4)

Seat: SHARED CONTROLS 1 of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Branch `lane/shared-controls-2026-12-08`,
cut from the join `lane/fourth-join-2026-12-06` at be48e037e3. Line 1 is the tip seat 2 took the lane at. No product file is changed by this lane; every file
it commits is under `docs/chair/2026-12-08/seventeenth/shared-controls/`. Part 1 written 2026-12-08T21:47Z.

## THE TOOLS (committed; commands from the repository's root)

- `node docs/chair/2026-12-08/seventeenth/shared-controls/tools/census.mjs [--json <out>]`: the census by the import graph. A view MOUNTS a part when the part's file is
  reachable from the view's root component in `src/AppViews.jsx` by static or lazy imports; the SHELL is `src/App.jsx`'s
  graph with the views cut off (it is on every view). "sites" = the source files that import the part. States, spoken
  name: the mechanisms the source holds (found, not judged). Pins: the test files that name the part's file.
- `npx vite --port 4190 --strictPort`, then `node docs/chair/2026-12-08/seventeenth/shared-controls/tools/measure.mjs --width 1440|390 [--query proposal=1] [--json <out>]`:
  the sample page `docs/chair/2026-12-08/seventeenth/shared-controls/sample/index.html` (NOT PRODUCT: under docs, served by the dev server only) mounts the product's
  own parts unchanged, every variant; the tool reads each in Chromium (`/opt/pw-browsers/chromium`): text size, height,
  ink, ground, corner, shadow, border, and what hover, pressed and keyboard focus change. `tools/tokens.mjs` names a
  measured colour by the product's own token modules (`src/components/theme.js`, `src/design/tokens.js`); an unnamed
  colour is printed as its rgb (it is a literal or a token outside those two modules).

## PART 1: THE CENSUS (DONE)

### (i) The parts, their views and their pins (census.mjs, verbatim)

24 views (aliases folded: `map` is `realm`, `refunds` is `terms`). A part is listed when two or more views mount it, when
the shell mounts it, or when the chair named it.

views (24): generate home settlements realm compendium about-what-this-is about-guide account admin pricing gallery founders first-hundred roadmap terms privacy screen dossier-success signin register reset-password set-new-password verify-email confirm-email
| part | shell | views | count | sites | hover | focus | pressed/chosen | disabled | busy | spoken name | pins (test files) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `src/components/primitives/Button.jsx` | yes | SHELL (every view); also 22 view roots | 22 | 251 | css+class | ua | active | disabled+opacity | busy+spinner | title+children | 15 |
| `src/components/primitives/Page.jsx` | yes | SHELL (every view); also 19 view roots | 19 | 15 | - | ua | - | - | - | children | 3 |
| `src/components/primitives/EntityLink.jsx` | yes | SHELL (every view); also 18 view roots | 18 | 10 | - | ua | - | - | - | aria-label | 2 |
| `src/components/primitives/IconButton.jsx` | yes | SHELL (every view); also 13 view roots | 13 | 58 | css+class | css+outline | aria-pressed+active | disabled+opacity | - | aria-label+title | 5 |
| `src/components/primitives/PageHeader.jsx` | no | generate, settlements, realm, compendium, about-what-this-is, about-guide, account, admin, pricing, gallery, first-hundred, roadmap, screen | 13 | 14 | - | ua | - | - | - | aria-labelledby | 3 |
| `src/components/primitives/Badge.jsx` | yes | SHELL (every view); also 9 view roots | 9 | 11 | - | ua | - | - | - | aria-label+title+children | 3 |
| `src/components/primitives/AvailableAtLaunchPill.jsx` | yes | SHELL (every view); also 8 view roots | 8 | 32 | - | ua | - | - | - | text | 11 |
| `src/components/primitives/Pill.jsx` | yes | SHELL (every view); also 8 view roots | 8 | 3 | - | ua | - | - | - | children | 1 |
| `src/components/UnderDevelopmentMark.jsx` | no | generate, home, settlements, compendium, about-what-this-is, about-guide, pricing, gallery | 8 | 11 | - | ua | - | - | - | text | 2 |
| `src/components/auth/authUI.jsx` | yes | SHELL (every view); also 7 view roots | 7 | 9 | - | outline | aria-pressed+checked | disabled | - | aria-label+aria-labelledby+title+children | 4 |
| `src/components/primitives/RefusalNotice.jsx` | yes | SHELL (every view); also 7 view roots | 7 | 12 | - | ua | - | - | - | text | 13 |
| `src/components/primitives/Segmented.jsx` | yes | SHELL (every view); also 6 view roots | 6 | 11 | class | ua | aria-pressed+active | - | - | aria-label | 3 |
| `src/components/brand/HouseDevice.jsx` | yes | SHELL (every view); also 5 view roots | 5 | 4 | - | ua | - | - | - | text | 3 |
| `src/components/primitives/DesktopOnlyGate.jsx` | no | generate, realm, compendium, admin, gallery | 5 | 5 | - | ua | - | opacity | - | title+children | 2 |
| `src/components/primitives/Dialog.jsx` | no | generate, settlements, realm, admin, gallery | 5 | 14 | - | outline | - | disabled | - | aria-label+title+children | 7 |
| `src/components/primitives/DialogClose.jsx` | yes | SHELL (every view); also 5 view roots | 5 | 9 | - | ua | - | - | - | text | 2 |
| `src/components/FeatureErrorBoundary.jsx` | yes | SHELL (every view); also 4 view roots | 4 | 5 | - | ua | - | opacity | - | text | 4 |
| `src/components/primitives/AvailableAtLaunchDialog.jsx` | yes | SHELL (every view); also 4 view roots | 4 | 1 | - | ua | - | - | - | aria-labelledby | 3 |
| `src/components/primitives/Disclosure.jsx` | no | generate, about-guide, account, screen | 4 | 4 | - | ua | - | - | - | children | 4 |
| `src/components/primitives/EmptyState.jsx` | no | generate, settlements, realm, gallery | 4 | 7 | - | ua | - | - | - | aria-label+title | 2 |
| `src/components/primitives/LaunchGatedExport.jsx` | yes | SHELL (every view); also 4 view roots | 4 | 12 | js | js | - | disabled | - | text | 3 |
| `src/components/primitives/MobileTabStrip.jsx` | no | generate, settlements, account, gallery | 4 | 2 | - | ua | aria-selected | opacity | - | aria-label | 2 |
| `src/components/primitives/RealmEntityLink.jsx` | no | generate, settlements, realm, gallery | 4 | 8 | - | ua | - | - | - | aria-label | 0 |
| `src/components/dossier/DossierGroupTabStrip.jsx` | no | generate, settlements, gallery | 3 | 1 | - | outline | aria-selected | - | - | aria-label | 0 |
| `src/components/dossier/DossierTabStrip.jsx` | no | generate, settlements, gallery | 3 | 1 | - | ua | aria-selected | - | - | aria-label | 2 |
| `src/components/primitives/AiOverlayViolations.jsx` | no | generate, settlements, gallery | 3 | 1 | - | ua | - | - | - | aria-label+title | 1 |
| `src/components/primitives/BottomSheet.jsx` | yes | SHELL (every view); also 3 view roots | 3 | 3 | - | ua | - | - | - | aria-label+aria-labelledby+children | 3 |
| `src/components/primitives/Card.jsx` | no | settlements, realm, screen | 3 | 9 | - | outline | - | opacity | - | children | 2 |
| `src/components/primitives/CardVoice.jsx` | no | generate, settlements, gallery | 3 | 8 | - | ua | - | - | - | children | 12 |
| `src/components/primitives/EditableInline.jsx` | no | generate, settlements, gallery | 3 | 1 | js+css | css+outline | - | disabled+opacity | - | aria-label | 1 |
| `src/components/primitives/EditableText.jsx` | no | generate, settlements, gallery | 3 | 1 | - | outline | - | - | - | aria-label+title | 1 |
| `src/components/primitives/InfoPill.jsx` | no | generate, settlements, gallery | 3 | 6 | js | js | - | opacity | - | aria-label | 1 |
| `src/components/primitives/InstitutionCard.jsx` | no | generate, settlements, gallery | 3 | 1 | - | ua | - | - | - | aria-label | 5 |
| `src/components/primitives/InstitutionLink.jsx` | no | generate, settlements, gallery | 3 | 2 | - | ua | - | - | - | title | 3 |
| `src/components/primitives/LifecycleSpine.jsx` | no | generate, settlements, gallery | 3 | 1 | - | ua | aria-current | - | - | aria-label+title | 1 |
| `src/components/primitives/NameColumns.jsx` | no | generate, settlements, gallery | 3 | 4 | - | ua | - | - | - | text | 2 |
| `src/components/primitives/RegenerationDeltaCard.jsx` | no | generate, settlements, gallery | 3 | 2 | - | ua | - | - | - | aria-label+title | 5 |
| `src/components/UnderDevelopment.jsx` | no | realm, compendium, gallery | 3 | 4 | - | outline | - | - | - | aria-labelledby | 2 |
| `src/AppViews.jsx#Loading` | no | account, admin | 2 | 2 | - | - | - | - | role=status | text | 1 |
| `src/components/primitives/FounderBadge.jsx` | no | account, pricing | 2 | 3 | - | ua | - | - | - | aria-label+title | 4 |
| `src/components/primitives/StateBadge.jsx` | no | home, settlements | 2 | 2 | - | ua | - | opacity | role=status | aria-label+title | 3 |
| `src/components/compendium/HelpPopover.jsx` | no | generate | 1 | 1 | - | ua | - | - | - | aria-label | 1 |
| `src/components/primitives/PortablePopup.jsx` | yes | SHELL (every view); also 1 view roots | 1 | 2 | - | ua | - | - | - | aria-label+children | 1 |
| `src/components/AccountMenu.jsx` | yes | SHELL (every view) | 0 | 1 | js | ua | - | disabled+opacity | - | aria-label+aria-labelledby+title+children | 12 |
| `src/components/CampaignSyncBanner.jsx` | yes | SHELL (every view) | 0 | 1 | - | ua | - | - | - | text | 3 |
| `src/components/primitives/Toast.jsx` | no |  | 0 | 0 | - | ua | - | - | role=status | text | 3 |
| `src/components/SessionEvictedBanner.jsx` | yes | SHELL (every view) | 0 | 1 | - | ua | - | - | - | text | 2 |

classes used by two or more views (9):
| `.oc-m-press` | src/styles/organic.css | yes | 22 | generate, home, settlements, realm, compendium, about-what-this-is, about-guide, account, admin, pricing, gallery, founders, first-hundred, roadmap, screen, dossier-success, signin, register, reset-password, set-new-password, verify-email, confirm-email |
| `.sf-btn` | src/styles/a11y.css | yes | 22 | generate, home, settlements, realm, compendium, about-what-this-is, about-guide, account, admin, pricing, gallery, founders, first-hundred, roadmap, screen, dossier-success, signin, register, reset-password, set-new-password, verify-email, confirm-email |
| `.sf-spin` | src/index.css | yes | 22 | generate, home, settlements, realm, compendium, about-what-this-is, about-guide, account, admin, pricing, gallery, founders, first-hundred, roadmap, screen, dossier-success, signin, register, reset-password, set-new-password, verify-email, confirm-email |
| `.oc-m-warmdim` | src/styles/organic.css | yes | 6 | generate, settlements, realm, compendium, admin, gallery |
| `.sr-only` | src/styles/a11y.css | yes | 4 | realm, account, pricing, gallery |
| `.oc-dropcap-prose` | src/styles/organic.css | no | 3 | generate, settlements, gallery |
| `.oc-dropcap-prose--lone` | src/styles/organic.css | no | 3 | generate, settlements, gallery |
| `.oc-m-inkdarken` | src/styles/organic.css | no | 2 | generate, gallery |
| `.sf-readable-strip` | src/index.css | no | 2 | generate, gallery |

Button's variants, by the files that ask for each (a "(by state)" name is chosen by an expression):
| ghost | 126 |
| secondary | 97 |
| primary | 70 |
| gold | 34 |
| secondary (by state) | 34 |
| danger | 23 |
| gold (by state) | 21 |
| ghost (by state) | 19 |
| ai | 16 |
| primary (by state) | 16 |
| success | 5 |
| info | 5 |
| aiSolid | 4 |
| launch | 4 |
| success (by state) | 4 |
| ai (by state) | 3 |
| danger (by state) | 3 |
| warning | 2 |
| register (by state) | 1 |
| table (by state) | 1 |
| compared (by state) | 1 |
| purchase (by state) | 1 |
| link (by state) | 1 |
| road (by state) | 1 |
| launch (by state) | 1 |
| aiSolid (by state) | 1 |

other files drawing a field, select, checkbox or tab, reached by two or more views (18):
| `src/components/gallery/ImageCropper.jsx` | input | 5 | generate, settlements, realm, account, gallery | 3 |
| `src/components/gallery/CoverImageField.jsx` | input | 4 | generate, settlements, realm, gallery | 1 |
| `src/components/GalleryDescriptionEditor.jsx` | input | 4 | generate, settlements, realm, gallery | 3 |
| `src/components/map/WandererVerbControls.jsx` | input+select+checkbox | 4 | generate, settlements, realm, gallery | 0 |
| `src/components/settlement/DeityAssignmentPanel.jsx` | select | 4 | generate, settlements, realm, gallery | 7 |
| `src/components/dossier/DossierSearchBar.jsx` | input | 3 | generate, settlements, gallery | 1 |
| `src/components/dossier/WorkbenchFactionRename.jsx` | input | 3 | generate, settlements, gallery | 1 |
| `src/components/dossier/WorkbenchProseEditor.jsx` | textarea | 3 | generate, settlements, gallery | 1 |
| `src/components/gallery/UnlistedShareBar.jsx` | input+checkbox | 3 | generate, settlements, gallery | 1 |
| `src/components/GalleryMemberVisibility.jsx` | input+checkbox | 3 | generate, settlements, gallery | 0 |
| `src/components/new/NpcLifecycleControls.jsx` | select | 3 | generate, settlements, gallery | 1 |
| `src/components/new/tabs/CrisisTab.jsx` | select | 3 | generate, settlements, gallery | 5 |
| `src/components/new/tabs/NotesTab.jsx` | textarea | 3 | generate, settlements, gallery | 2 |
| `src/components/new/tabs/NPCsTab.jsx` | input | 3 | generate, settlements, gallery | 14 |
| `src/components/new/tabs/ServicesTab.jsx` | input | 3 | generate, settlements, gallery | 34 |
| `src/components/settlement/VersionsTab.jsx` | input | 3 | generate, settlements, gallery | 8 |
| `src/components/ShareToGallery.jsx` | input+checkbox | 3 | generate, settlements, gallery | 19 |
| `src/components/library/LibraryToolbar.jsx` | input+select | 2 | settlements, realm | 8 |

### (ii) What each part draws, every variant, at 1440 (measure.mjs, verbatim)

"fv" = the keyboard focus matched `:focus-visible`. "no change" = the state changes none of ink, ground, border, shadow,
outline, opacity (a state told by nothing the eye can see). Text runs: every visible text node's size, px:count.

width 1440
| part | variant | el | text px | h | ink | ground | corner | shadow | border | hover | pressed | focus | text runs (px:count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Button | primary | button | 12px 800 | 40 | INK/swatch.#1B1408 | GOLD/GOLD_TINT.borderColor | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | secondary | button | 12px 800 | 40 | INK_DEEP/SECOND | PARCH_100/PARCHMENT_STEPS.card | 4px | none | 1px solid BORDER_STRONG/legacy.BORDER_STRONG | bg→color(srgb0.8890980.850510.753255) | bg→color(srgb0.8890980.850510.753255) | fv bg→oklab(0.9247940.0004691460.0356608); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | ghost | button | 12px 800 | 40 | INK_DEEP/SECOND | none | 4px | none | 1px solid none | bg→color(srgb0.1098040.07843140.0352941/0.08) | bg→color(srgb0.1098040.07843140.0352941/0.08) | fv bg→oklab(0.1980220.006355620.0230342/0.0205663); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | danger | button | 12px 800 | 40 | RED/swatch.#A23434 | RED_BG/swatch.#F4DEDE | 4px | none | 1px solid RED/swatch.#A23434 | bg→color(srgb0.8890980.8072160.803765) | bg→color(srgb0.8890980.8072160.803765) | fv bg→oklab(0.9054290.02288220.00758747); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | ai | button | 12px 800 | 40 | SLATE_DEEP/color.slate-700 | SLATE_BG/swatch.#E4E9EE | 4px | none | 1px solid SLATE/swatch.#5A6E82 | bg→color(srgb0.8313730.8469020.86149) | bg→color(srgb0.8313730.8469020.86149) | fv bg→oklab(0.918404-0.00306946-0.00751093); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | aiSolid | button | 12px 800 | 40 | swatch.white | SLATE/swatch.#5A6E82 | 4px | none | 1px solid SLATE/swatch.#5A6E82 | bg→color(srgb0.333490.4031370.471843) | bg→color(srgb0.333490.4031370.471843) | fv bg→oklab(0.523235-0.0141067-0.0358309); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | success | button | 12px 800 | 40 | GREEN/swatch.#4A7A3A | GREEN_BG/swatch.successBg | 4px | none | 1px solid GREEN/swatch.#4A7A3A | bg→color(srgb0.8746670.9082350.875922) | bg→color(srgb0.8746670.9082350.875922) | fv bg→oklab(0.961422-0.01277430.00728129); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | warning | button | 12px 800 | 40 | AMBER_DEEP/color.amber-700 | AMBER_BG/swatch.#FDF4EC | 4px | none | 1px solid AMBER/swatch.#D08020 | bg→color(srgb0.9215690.8865880.854275) | bg→color(srgb0.9215690.8865880.854275) | fv bg→oklab(0.9580370.006255330.0131168); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | info | button | 12px 800 | 40 | BLUE/swatch.#2A3A7A | BLUE_BG/swatch.infoBg | 4px | none | 1px solid BLUE/swatch.#2A3A7A | bg→color(srgb0.8746670.8865880.922824) | bg→color(srgb0.8746670.8865880.922824) | fv bg→oklab(0.9534420.000125044-0.0146914); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | gold | button | 12px 800 | 40 | GOLD_TXT/color.gold-800 | GOLD_SOFT/color.gold-100 | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | bg→color(srgb0.885490.8396860.717176) | bg→color(srgb0.885490.8396860.717176) | fv bg→oklab(0.915866-0.0001808450.044801); outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | launch | button | 12px 800 | 40 | none | image+none | 4px | none | 1px solid launchSkin.border/color.launch-700 | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 12:1 |
| Button | primary-sm | button | 11px 800 | 32 | INK/swatch.#1B1408 | GOLD/GOLD_TINT.borderColor | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | bg→color(srgb0.7339610.5907450.27702) | bg→color(srgb0.7339610.5907450.27702) | fv bg→oklab(0.7212910.01028070.111746); outline→3px solid rgb(160, 118, 42) | 11:1 |
| Button | primary-lg | button | 13px 800 | 44 | INK/swatch.#1B1408 | GOLD/GOLD_TINT.borderColor | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | bg→color(srgb0.7339610.5907450.27702) | bg→color(srgb0.7339610.5907450.27702) | fv bg→oklab(0.7212910.01028070.111746); outline→3px solid rgb(160, 118, 42) | 13:1 |
| Button | secondary-disabled | button | 12px 800 | 40 | INK_DEEP/SECOND | PARCH_100/PARCHMENT_STEPS.card | 4px | none | 1px solid BORDER_STRONG/legacy.BORDER_STRONG | no change | no change | no change | 12:1 |
| Button | primary-busy | button | 12px 800 | 40 | INK/swatch.#1B1408 | GOLD/GOLD_TINT.borderColor | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | no change | no change | no change | 12:1 |
| Button | carries-launch-pill | button | 12px 800 | 40 | none | image+none | 4px | none | 1px solid launchSkin.border/color.launch-700 | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 12:1 11:1 |
| IconButton | default | button | 13.3333px 400 | 28 | INK_DEEP/SECOND | PARCH_100/PARCHMENT_STEPS.card | 4px | none | 1px solid BORDER_STRONG/legacy.BORDER_STRONG | bg→CARD/swatch.#FFFBF5 | bg→CARD/swatch.#FFFBF5 | fv bg→rgb(246,237,213); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | primary | button | 13.3333px 400 | 28 | swatch.white | swatch.#A0762A | 4px | none | 1px solid swatch.#A0762A | bg→rgb(140,101,30) | bg→rgb(140,101,30) | fv bg→rgb(157,115,40); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | ghost | button | 13.3333px 400 | 28 | swatch.#6B5340/swatch.inkMag3 | none | 4px | none | 1px solid none | bg→rgba(160,118,42,0.08) | bg→rgba(160,118,42,0.08) | fv bg→rgba(160,118,42,0.01); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | active | button | 13.3333px 400 | 28 | swatch.#1C1409/swatch.inkMag | rgba(160,118,42,0.12) | 4px | none | 1px solid swatch.#A0762A | bg→rgba(160,118,42,0.18) | bg→rgba(160,118,42,0.18) | fv bg→rgba(160,118,42,0.13); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | danger | button | 13.3333px 400 | 28 | swatch.#8B1A1A/swatch.danger | swatch.white | 4px | none | 1px solid rgb(200,154,154) | bg→rgb(255,245,245) | bg→rgb(255,245,245) | fv bg→rgb(255,254,254); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | inverse | button | 13.3333px 400 | 28 | swatch.white | none | 4px | none | 1px solid none | bg→rgba(255,255,255,0.18) | bg→rgba(255,255,255,0.18) | fv bg→rgba(255,255,255,0.027); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | pressed | button | 13.3333px 400 | 28 | swatch.#1C1409/swatch.inkMag | rgba(160,118,42,0.12) | 4px | none | 1px solid swatch.#A0762A | bg→rgba(160,118,42,0.18) | bg→rgba(160,118,42,0.18) | fv bg→rgba(160,118,42,0.13); outline→3px solid rgb(160, 118, 42) | 15:1 |
| IconButton | disabled | button | 13.3333px 400 | 28 | INK_DEEP/SECOND | PARCH_100/PARCHMENT_STEPS.card | 4px | none | 1px solid BORDER_STRONG/legacy.BORDER_STRONG | no change | no change | no change | 15:1 |
| Badge | neutral | span | 10px 800 | 18 | INK_DEEP/SECOND | CARD_ALT/swatch.#FAF6EF | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | muted | span | 10px 800 | 18 | MUTED/swatch.#9C8068 | CARD_ALT/swatch.#FAF6EF | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | gold | span | 10px 800 | 18 | GOLD_TXT/color.gold-800 | rgba(201,162,76,0.12) | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | success | span | 10px 800 | 18 | GREEN/swatch.#4A7A3A | GREEN_BG/swatch.successBg | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | warning | span | 10px 800 | 18 | AMBER_DEEP/color.amber-700 | AMBER_BG/swatch.#FDF4EC | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | danger | span | 10px 800 | 18 | RED/swatch.#A23434 | RED_BG/swatch.#F4DEDE | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | info | span | 10px 800 | 18 | BLUE/swatch.#2A3A7A | BLUE_BG/swatch.infoBg | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | ai | span | 10px 800 | 18 | SLATE_DEEP/color.slate-700 | SLATE_BG/swatch.#E4E9EE | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 10:1 |
| Badge | md | span | 11px 800 | 23 | GOLD_TXT/color.gold-800 | rgba(201,162,76,0.12) | 8px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 11:1 |
| Pill | default | span | 11px 700 | 19 | rgb(0,0,0) | none | 6px | none | none | no change | no change | no change | 11:1 |
| AvailableAtLaunchPill | alone | span | 11px 700 | 19 | GOLD_TXT/color.gold-800 | GOLD_SOFT/color.gold-100 | 6px | none | none | no change | no change | no change | 11:1 |
| UnderDevelopmentMark | light | span | 16px 400 | 22 | GOLD_TXT_PAINTED/color.gold-900 | none | 0px | none | none | no change | no change | no change | 16:1 |
| UnderDevelopmentMark | dark | div | 16px 400 | 38 | rgb(0,0,0) | rgb(29,26,20) | 0px | none | none | no change | no change | no change | 16:1 |
| RefusalNotice | dailyCap | div | 16px 400 | 44 | rgb(0,0,0) | none | 0px | none | none | no change | no change | no change | 11:1 12:1 |
| RefusalNotice | tier | div | 16px 400 | 44 | rgb(0,0,0) | none | 0px | none | none | no change | no change | no change | 11:2 12:1 |
| Segmented | md | button | 13px 800 | 32 | INK_DEEP/SECOND | CARD/swatch.#FFFBF5 | 999px | yes | none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 13:3 |
| Segmented | sm | button | 12px 800 | 26 | INK_DEEP/SECOND | CARD/swatch.#FFFBF5 | 999px | yes | none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 12:2 |
| PageHeader | lg | button | 12px 800 | 40 | INK/swatch.#1B1408 | GOLD/GOLD_TINT.borderColor | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | bg→color(srgb0.7339610.5907450.27702) | bg→color(srgb0.7339610.5907450.27702) | fv bg→oklab(0.7212940.01028080.111746); outline→3px solid rgb(160, 118, 42) | 11:1 28:1 15:1 12:1 |
| MobileTabStrip | three | button | 12px 800 | 44 | GOLD_DEEP/swatch.#8C6F32 | CARD/swatch.#FFFBF5 | 0px | none | none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 12:3 |
| Disclosure | closed | button | 13.3333px 400 | 42 | rgb(0,0,0) | CARD/swatch.#FFFBF5 | 0px | none | none | no change | no change | fv bg→CARD_HDR/legacy.CARD_HDR; outline→3px solid rgb(160, 118, 42) | 11:1 12:2 10:1 |
| InfoPill | default | button | 10px 800 | 24 | GOLD_DEEP/swatch.#8C6F32 | image+none | 0px | none | none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 10:1 11:1 |
| HelpPopover | tier | button | 11px 800 | 32 | GOLD_DEEP/swatch.#8C6F32 | none | 4px | none | 1px solid none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 11:1 |
| StateBadge | draft | span | 11px 800 | 22 | rgb(106,74,28) | rgb(243,234,216) | 4px | none | 1px solid rgb(200,169,106) | no change | no change | no change | 11:1 |
| StateBadge | canon | span | 11px 800 | 22 | rgb(224,214,184) | rgb(26,58,42) | 4px | none | 1px solid rgb(45,90,68) | no change | no change | no change | 11:1 |
| StateBadge | preplay | span | 11px 800 | 22 | swatch.#7A4F0F | swatch.#FFF7EC | 4px | none | 1px solid rgb(224,176,112) | no change | no change | no change | 11:1 |
| StateBadge | event_pending | span | 11px 800 | 22 | swatch.#8B1A1A/swatch.danger | rgb(255,245,245) | 4px | none | 1px solid rgb(200,154,154) | no change | no change | no change | 11:1 |
| Toast | info | div | 16px 400 | 1 | rgb(0,0,0) | none | 0px | none | none | no change | no change | no change | 16:1 12:1 |
| Toast | error | div | 16px 400 | 1 | rgb(0,0,0) | none | 0px | none | none | no change | no change | no change | 12:1 |
| FeatureErrorBoundary | caught | div | 12px 400 | 148 | swatch.#8B1A1A/swatch.danger | swatch.#FAF8F4 | 0px | none | 1px solid swatch.#8B1A1A/swatch.danger | no change | no change | no change | 12:2 11:1 |
| Loading | default | div | 16px 400 | 152 | MUTED/swatch.#9C8068 | none | 0px | none | none | no change | no change | no change | 16:1 |
| DialogClose | ghost | button | 13.3333px 400 | 36 | swatch.#6B5340/swatch.inkMag3 | none | 4px | none | 1px solid none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 18:1 |
| EmptyState | default | div | 16px 400 | 78 | rgb(0,0,0) | CARD/swatch.#FFFBF5 | 0px | none | 1px solid BORDER/swatch.#C8B89A | no change | no change | no change | 13:1 12:1 |
| FounderBadge | md | span | 10px 700 | 18 | INK/swatch.#1B1408 | image+none | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | no change | no change | no change | 10:1 |
| authUI.Input | text | input | 16px 400 | 48 | rgb(0,0,0) | swatch.white | 0px | none | 1px solid BORDER_STRONG/legacy.BORDER_STRONG | no change | outline→3px solid rgb(160, 118, 42) | fv outline→3px solid rgb(160, 118, 42) | 12:1 |
| authUI.Select | default | select | 16px 400 | 50 | INK/swatch.#1B1408 | swatch.white | 0px | none | 1px solid BORDER_STRONG/legacy.BORDER_STRONG | no change | outline→3px solid rgb(160, 118, 42) | fv outline→3px solid rgb(160, 118, 42) | 16:1 |
| authUI.Checkbox | checked | input | 16px 400 | 24 | rgb(0,0,0) | none | 0px | none | none | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 12:1 |
| authUI.Button | primary | button | 13px 800 | 44 | INK/swatch.#1B1408 | GOLD/GOLD_TINT.borderColor | 4px | none | 1px solid GOLD/GOLD_TINT.borderColor | no change | no change | fv outline→3px solid rgb(160, 118, 42) | 13:1 |
| authUI.Alert | error | div | 12px 400 | 38 | swatch.#8B1A1A/swatch.danger | none | 0px | none | none | no change | no change | no change | 12:1 |

### (iii) At 390, what moves (measure.mjs at 390 beside 1440: height 1440 / 390, then the text runs at each)

| part | variant | height | runs 1440 | runs 390 |
|---|---|---|---|---|
| Button | primary | 40 / 44 | 12:1 | 12:1 |
| Button | secondary | 40 / 44 | 12:1 | 12:1 |
| Button | ghost | 40 / 44 | 12:1 | 12:1 |
| Button | danger | 40 / 44 | 12:1 | 12:1 |
| Button | ai | 40 / 44 | 12:1 | 12:1 |
| Button | aiSolid | 40 / 44 | 12:1 | 12:1 |
| Button | success | 40 / 44 | 12:1 | 12:1 |
| Button | warning | 40 / 44 | 12:1 | 12:1 |
| Button | info | 40 / 44 | 12:1 | 12:1 |
| Button | gold | 40 / 44 | 12:1 | 12:1 |
| Button | launch | 40 / 44 | 12:1 | 12:1 |
| Button | primary-sm | 32 / 44 | 11:1 | 12:1 |
| Button | secondary-disabled | 40 / 44 | 12:1 | 12:1 |
| Button | primary-busy | 40 / 44 | 12:1 | 12:1 |
| Button | carries-launch-pill | 40 / 44 | 12:1 11:1 | 12:2 |
| IconButton | default | 28 / 44 | 15:1 | 15:1 |
| IconButton | primary | 28 / 44 | 15:1 | 15:1 |
| IconButton | ghost | 28 / 44 | 15:1 | 15:1 |
| IconButton | active | 28 / 44 | 15:1 | 15:1 |
| IconButton | danger | 28 / 44 | 15:1 | 15:1 |
| IconButton | inverse | 28 / 44 | 15:1 | 15:1 |
| IconButton | pressed | 28 / 44 | 15:1 | 15:1 |
| IconButton | disabled | 28 / 44 | 15:1 | 15:1 |
| Badge | neutral | 18 / 20 | 10:1 | 12:1 |
| Badge | muted | 18 / 20 | 10:1 | 12:1 |
| Badge | gold | 18 / 20 | 10:1 | 12:1 |
| Badge | success | 18 / 20 | 10:1 | 12:1 |
| Badge | warning | 18 / 20 | 10:1 | 12:1 |
| Badge | danger | 18 / 20 | 10:1 | 12:1 |
| Badge | info | 18 / 20 | 10:1 | 12:1 |
| Badge | ai | 18 / 20 | 10:1 | 12:1 |
| Badge | md | 23 / 24 | 11:1 | 12:1 |
| Pill | default | 19 / 20 | 11:1 | 12:1 |
| AvailableAtLaunchPill | alone | 19 / 20 | 11:1 | 12:1 |
| RefusalNotice | dailyCap | 44 / 63 | 11:1 12:1 | 12:2 |
| RefusalNotice | tier | 44 / 82 | 11:2 12:1 | 12:3 |
| Segmented | md | 32 / 44 | 13:3 | 13:3 |
| Segmented | sm | 26 / 44 | 12:2 | 12:2 |
| PageHeader | lg | 40 / 44 | 11:1 28:1 15:1 12:1 | 12:2 28:1 15:1 |
| Disclosure | closed | 42 / 44 | 11:1 12:2 10:1 | 12:4 |
| InfoPill | default | 24 / 24 | 10:1 11:1 | 12:1 14:1 |
| HelpPopover | tier | 32 / 44 | 11:1 | 12:1 |
| FeatureErrorBoundary | caught | 148 / 148 | 12:2 11:1 | 12:3 |
| DialogClose | ghost | 36 / 44 | 18:1 | 18:1 |
| FounderBadge | md | 18 / 20 | 10:1 | 12:1 |

### (iv) What the census says, in words (each line from the tables above)

1. THE BUTTON (`primitives/Button.jsx`) reaches 22 of 24 views and the shell, from 251 importing files; 15 test files pin
   it. Eleven faces, one corner (4 px), one size of text at desk width for `md` (12 px, under the 14 px working floor), 40 px
   high at desk, floored to 44 at 390. Hover darkens the ground (a colour mix) on every face but the launch skin; PRESSED
   READS THE SAME AS HOVER (no face of its own). One reading to repeat: `primary md`, the page's first specimen, read
   "no change" on hover while `primary sm` and `lg` read the darkening. REFUTED IN PART 2 (2(d) below): it darkens.
   Keyboard focus draws a 3 px outline in rgb(160,118,42), on every face. Disabled and busy are told by
   opacity 0.62 (busy adds the spinner). Its variants by the files that ask for them: see the table under (i).
   A SECOND BUTTON exists: `auth/authUI.jsx` exports its own `Button` (13 px, 44 high, gold), with its own `Input`, `Select`,
   `Checkbox` and `Alert`; the sign-in family and the shell's auth dialog draw from it (7 views and the shell).
2. (a) THE HELP MARK "?" is `compendium/HelpPopover.jsx`: a ghost Button at 11 px, weight 800, ink GOLD_DEEP (#8C6F32), no
   ground. BY IMPORT ONLY CREATE MOUNTS IT (`ConfigurationPanel.jsx`, 3 topics); the Compendium is the target of its
   "Read full reference" link, not an importer. The page seats' finding that the Compendium mounts it is not borne out by
   the import graph on this tree; whether the Compendium draws it by another path is for part 2's browser pass to say.
   The second "?" mark, `primitives/InfoPill.jsx` (10 px, GOLD_DEEP, a ring drawn by a background image), reaches
   Create, the library and the Gallery.
3. (b) THE "Available at launch" PILL (`primitives/AvailableAtLaunchPill.jsx`): 11 px, weight 700, GOLD_TXT on GOLD_SOFT,
   6 px corner, no border; 8 views and the shell, 32 importing files, 11 test files. It has no plain-words face: inside a
   Button it also turns the Button into the launch skin (decided: counted and left alone). At 390 its text is floored
   to 12.
4. (c) THE REFUSAL NOTICE (`primitives/RefusalNotice.jsx`) draws through `generate/ClerkNote.jsx`: its rubric 11 px
   (FS.xs, floored on a phone) and its body 12 px (FS.sm). RefusalNotice: 7 views and the shell, 12 importing files,
   13 test files; ClerkNote itself is imported by 15 files.
5. (d) THE CHOSEN FILTER PILL IN GOLD: `ControlsStrip.jsx` asks Button for `variant={filterMode === m ? 'gold' : 'secondary'}`
   with `aria-pressed`; the chosen state is told by the gold face (GOLD_TXT on GOLD_SOFT, GOLD border). The same pattern,
   a state chosen into gold, is in 21 files (the variants table: "gold (by state)").
6. THE BADGE (10 px, 8 px corner, tinted grounds by tone), THE PILL (11 px), THE STATE BADGE (11 px, four literal-hex
   kinds), THE FOUNDER BADGE (10 px), THE "UNDER DEVELOPMENT" MARK (16 px; decided, squared, left as built), THE SEGMENTED
   control (13 / 12 px, 999 px corner, a shadow on the chosen face), THE TAB STRIPS (`MobileTabStrip` 12 px, GOLD_DEEP;
   the dossier's two strips are the dossier's own and outside the rebuild), THE PAGE HEADER (kicker 11 px, title 28,
   deck 15), THE ERROR BOX (`FeatureErrorBoundary`: 12 px and 11 px, rgb(139,26,26) on rgb(250,248,244), a 1 px red
   border) and THE LOADING MARK (`AppViews.jsx#Loading`, 16 px, MUTED, role=status).
7. THE TOAST (`primitives/Toast.jsx`) IS MOUNTED BY NO VIEW: no source file imports it. The toasts a visitor sees are drawn
   locally (auth, the map). It is counted and proposed for nothing until a view mounts it.
8. THE FIELD, THE SELECT, THE CHECKBOX: there is no shared field part outside `authUI.jsx`. The 18 files that draw a field
   and reach two or more views (the last table under (i)) are the dossier's and the library's own; the dossier's are
   outside the rebuild.
9. THE ACCOUNT MENU (`AccountMenu.jsx`, the shell, 12 test files) needs the signed-in store to draw its rows; it is not on
   the sample page. Its rows are measured in part 2's browser pass or read from source, said there.
10. CLASSES: of the shared stylesheets' classes, nine are used by two or more views (table under (i)); the control classes
   are `.oc-m-press`, `.sf-btn` and `.sf-spin` (the Button's), on 22 views.

## PART 2: THE THREE TABLES (DONE, 2026-12-08T22:05Z, seat 2)

Every number below is a tool's, printed verbatim; the words in the last column of (a) are this seat's reading.

### (a) View by main action: gold actions in the first screen, signed out, production build (`tools/goldCount.mjs`)

`npm run build && npx vite preview --port 4181 --strictPort`, then `node docs/chair/2026-12-08/seventeenth/shared-controls/tools/goldCount.mjs`. Gold = a visible
action whose ground is gold-500 (the `primary` face) or gold-100 under a gold-500 border (the `gold` face).

| view | address | reached at | gold 1440 | gold 390 | the gold actions at 1440 (words) | the gold actions at 390 (words) | keeps gold under decision (5) |
|---|---|---|---|---|---|---|---|
| generate | /create | same | 1 | 1 | "Forge a town →" | "Forge a town →" | "Forge a town" |
| home | /home | same | 1 | 1 | "Forge your first settlement" | "Forge your first settlement" | "Forge your first settlement" |
| settlements | /settlements | same | 3 | 2 | "New settlement", "Sign in", "Visit Cnocby" | "New settlement", "Sign in" | "New settlement"; "Sign in" and "Visit Cnocby" take the plain face |
| realm | /realm | same | 0 | 0 | - | - | none printed signed out |
| compendium | /compendium | same | 0 | 0 | - | - | none: a reading page |
| about-what-this-is | /about/what-this-is | same | 0 | 0 | - | - | none: a reading page |
| about-guide | /about/guide | same | 0 | 0 | - | - | none: a reading page |
| account | /account | /signin | 2 | 2 | "Sign in", "Email me a sign-in link" | "Sign in", "Email me a sign-in link" | not reached signed out (sent to /signin) |
| admin | /admin | same | 0 | 0 | - | - | not reached signed out (same address, its signed-out face) |
| pricing | /pricing | same | 0 | 0 | - | - | the buy actions wear the launch skin (decided, left alone) |
| gallery | /gallery | same | 1 | 1 | "Forge your own" | "Forge your own" | "Forge your own" |
| founders | /founders | same | 0 | 0 | - | - | none printed |
| first-hundred | /first-hundred | same | 1 | 1 | "Forge your first settlement" | "Forge your first settlement" | "Forge your first settlement" |
| roadmap | /roadmap | same | 0 | 0 | - | - | none: a reading page |
| terms | /terms | same | 0 | 0 | - | - | none: a reading page |
| privacy | /privacy | same | 0 | 0 | - | - | none: a reading page |
| screen | /screen | same | 0 | 0 | - | - | none printed |
| dossier-success | /checkout/success | same | 1 | 1 | "Email support" | "Email support" | "Email support" on the face a visitor without a purchase sees; the owner may want none here |
| signin | /signin | same | 2 | 2 | "Sign in", "Email me a sign-in link" | "Sign in", "Email me a sign-in link" | "Sign in"; "Email me a sign-in link" takes the plain face (the sign-in lane's own rebuild) |
| register | /register | same | 1 | 1 | "Create account" | "Create account" | "Create account" |
| reset-password | /reset-password | same | 1 | 1 | "Continue" | "Continue" | "Continue" |
| set-new-password | /set-new-password | same | 1 | 1 | "Set new password" | "Set new password" | "Set new password" |
| verify-email | /verify-email | same | 1 | 1 | "Go to sign in" | "Go to sign in" | "Go to sign in" |
| confirm-email | /confirm-email | same | 1 | 1 | "Go to sign in" | "Go to sign in" | "Go to sign in" |

In words: two views print more than one gold action signed out, the library (3 at 1440, 2 at 390) and sign-in (2; the
account view sends a signed-out visitor there). Fourteen views print none signed out. Decision (5) moves two actions on
the library to the plain face and one on sign-in (the sign-in lane's own rebuild, said to it, not done here). The views
behind sign-in (account, admin, the library's own rows) are not reached signed out: their counts are open for a pass
with a signed-in account, which this seat does not have.

### (b) The gold tokens (`tools/goldTokens.mjs`)

Paper is `semantic.pageBg` (the wash's paper). The header's ground is a painting; the tool reads the MEDIAN pixel of
the painted header strip at 1440 as its ground, so that column is a guide, not a single ground's truth. A translucent
token is laid over the ground first.

paper (semantic.pageBg) #FBF5E6; header dark ground (median pixel of the painted header at 1440) #6A4D2D

| token | value | uses in src/ (by name) | as ink on paper | as ink on the header |
|---|---|---|---|---|
| theme.GOLD | #C9A24C | 649 in 178 files | 2.20 | 3.23 |
| theme.GOLD_B | #D9B566 | 18 in 7 files | 1.80 | 3.96 |
| theme.GOLD_BG | RGBA(201,162,76,0.12) | 79 in 34 files | 1.09 | 1.17 |
| theme.GOLD_DEEP | #8C6F32 | 69 in 26 files | 4.35 | 1.64 |
| theme.GOLD_SOFT | #F3E7C6 | 26 in 10 files | 1.13 | 6.29 |
| theme.GOLD_TXT | #6A511F | 99 in 37 files | 6.87 | 1.04 |
| theme.GOLD_TXT_PAINTED | #5C461B | 6 in 3 files | 8.23 | 1.16 |
| color['gold-500'] / --color-gold-500 | #C9A24C | 19 in 8 files | 2.20 | 3.23 |
| color['gold-400'] / --color-gold-400 | #D9B566 | 14 in 4 files | 1.80 | 3.96 |
| color['gold-700'] / --color-gold-700 | #8C6F32 | 5 in 3 files | 4.35 | 1.64 |
| color['gold-800'] / --color-gold-800 | #6A511F | 9 in 4 files | 6.87 | 1.04 |
| color['gold-900'] / --color-gold-900 | #5C461B | 4 in 2 files | 8.23 | 1.16 |
| color['gold-100'] / --color-gold-100 | #F3E7C6 | 4 in 1 files | 1.13 | 6.29 |
| launchSkin.rule | #C9A24C | 2 in 2 files | 2.20 | 3.23 |
| launchSkin.ink | #D9B566 | 12 in 7 files | 1.80 | 3.96 |
| --oc-btn-border | #A6863C | 6 in 5 files | 3.17 | 2.25 |
| --oc-btn-primary | #C9A24C | 2 in 2 files | 2.20 | 3.23 |

THE HELP MARK'S RULED INK is `theme.GOLD_TXT` = `color['gold-800']` = #6A511F, 6.87 to 1 on paper; today's is
`theme.GOLD_DEEP` = `color['gold-700']` = #8C6F32, 4.35 to 1 (the two the sample compared). Gold-500, the face of every
main action, is 2.20 to 1 as ink on paper: it is a ground, never an ink, on paper. On the painted header the light golds
read and the dark golds do not (gold-800 1.04 to 1): a gold ink is chosen by its ground, never one ink for both.

### (c) Type under the 14 px floor in shared parts (`tools/underFloor.mjs` over `measure.mjs` and `census.mjs`)

`node .../tools/underFloor.mjs <measure 1440 json> <measure 390 json> <census json>`. Views = the views that mount the part
(the shell, "yes", is on every view); sites = its importing files.

| part | file | shell | views | sites | variants with a run under 14 px (1440) | runs under 14 px at 1440 (px:count, all variants) | at 390 |
|---|---|---|---|---|---|---|---|
| Button | `src/components/primitives/Button.jsx` | yes | 22 | 251 | 16 of 16 | 11:2 12:14 13:1 | 12:16 13:1 |
| Badge | `src/components/primitives/Badge.jsx` | yes | 9 | 11 | 9 of 9 | 10:8 11:1 | 12:9 |
| Pill | `src/components/primitives/Pill.jsx` | yes | 8 | 3 | 1 of 1 | 11:1 | 12:1 |
| AvailableAtLaunchPill | `src/components/primitives/AvailableAtLaunchPill.jsx` | yes | 8 | 32 | 1 of 1 | 11:1 | 12:1 |
| RefusalNotice | `src/components/primitives/RefusalNotice.jsx` | yes | 7 | 12 | 2 of 2 | 11:3 12:2 | 12:5 |
| Segmented | `src/components/primitives/Segmented.jsx` | yes | 6 | 11 | 2 of 2 | 12:2 13:3 | 12:2 13:3 |
| PageHeader | `src/components/primitives/PageHeader.jsx` | no | 13 | 14 | 1 of 1 | 11:1 12:1 | 12:2 |
| MobileTabStrip | `src/components/primitives/MobileTabStrip.jsx` | no | 4 | 2 | 1 of 1 | 12:3 | 12:3 |
| Disclosure | `src/components/primitives/Disclosure.jsx` | no | 4 | 4 | 1 of 1 | 10:1 11:1 12:2 | 12:4 |
| InfoPill | `src/components/primitives/InfoPill.jsx` | no | 3 | 6 | 1 of 1 | 10:1 11:1 | 12:1 |
| HelpPopover | `src/components/compendium/HelpPopover.jsx` | no | 1 | 1 | 1 of 1 | 11:1 | 12:1 |
| StateBadge | `src/components/primitives/StateBadge.jsx` | no | 2 | 2 | 4 of 4 | 11:4 | 11:4 |
| Toast | `src/components/primitives/Toast.jsx` | no | 0 | 0 | 2 of 2 | 12:2 | 12:2 |
| FeatureErrorBoundary | `src/components/FeatureErrorBoundary.jsx` | yes | 4 | 5 | 1 of 1 | 11:1 12:2 | 12:3 |
| EmptyState | `src/components/primitives/EmptyState.jsx` | no | 4 | 7 | 1 of 1 | 12:1 13:1 | 12:1 13:1 |
| FounderBadge | `src/components/primitives/FounderBadge.jsx` | no | 2 | 3 | 1 of 1 | 10:1 | 12:1 |
| authUI.Input | `src/components/auth/authUI.jsx` | yes | 7 | 9 | 1 of 1 | 12:1 | 12:1 |
| authUI.Checkbox | `src/components/auth/authUI.jsx` | yes | 7 | 9 | 1 of 1 | 12:1 | 12:1 |
| authUI.Button | `src/components/auth/authUI.jsx` | yes | 7 | 9 | 1 of 1 | 13:1 | 13:1 |
| authUI.Alert | `src/components/auth/authUI.jsx` | yes | 7 | 9 | 1 of 1 | 12:1 | 12:1 |

In words: every shared part that prints words prints them under 14 px somewhere, save the "Under development" mark (16,
decided) and the loading mark (16). At 390 the house's phone floor lifts most runs to 12, not 14; the state badge stays
at 11 on a phone. The parts that reach the most surfaces under the floor are the button (22 views, 251 sites, 12 px at a
desk in `md`), the "Available at launch" pill (8 views and the shell, 32 sites, 11 px), the refusal notice (7 views and
the shell, 12 sites, 11 and 12 px) and the badge (9 views and the shell, 11 sites, 10 px).

### (d) The main button under the pointer, measured again (the census's PLAUSIBLE reading)

A probe hovered `primary` md alone, after `primary-sm`, and before it, 400 ms each: in all three `:hover` matched and the
ground went from gold-500 `rgb(201,162,76)` to `color(srgb 0.734 0.591 0.277)` (gold mixed 8% with ink, the `.sf-btn`
hover rule in `src/styles/a11y.css`). THE MAIN BUTTON DOES CHANGE UNDER THE POINTER (CONFIRMED). The census's "no
change" was the measuring tool's first hover landing inside the button's 120 ms transition. PRESSED is told by motion
only: `.oc-m-press:active` (`src/styles/organic.css`) drops the button 1 px and shrinks it 1.5%; its ink and ground are
hover's. Disabled and busy are both `opacity: 0.62` (busy adds the spinner): two states, one look.

## PART 3: THE PROPOSAL (DONE, seat 2)

THE PICTURES: `pictures/` (sha c13f87869, pushed alone), ten, README in the owner's words. Made by `tools/shoot.mjs`
over `sample/board.html` (NOT PRODUCT: under docs, the dev server only), which mounts the product's own parts unchanged,
one row a face, one column a state (rest, hover, focus, pressed, chosen, disabled, busy), each row on the paper and over
a painting; hover, focus and pressed are forced by Chromium's own state forcing. The proposed half is
`sample/proposal.css` laid over the SAME elements, and a script that lifts every run under 14 px to 14 (the floor shown,
no size built). The sample's `!important` is its only way over inline styles: a builder writes none.

THE GUARANTEE: every unit below changes a drawing only. Act, states, spoken name, place in the focus order, what it asks
of the server and what it stores are unchanged. No rule goes into `src/index.css`. Button, the "Available at launch" pill
and the shell's parts ARE on the first paint's path, as script in the entry chunk (the built entry holds `sf-btn` and the
words "Available at launch"): their redraw is a style-object edit in the part's own file (net bytes about level), and the
main button's hover uses the hook the part already publishes (`--sf-btn-hover-bg`, read by `.sf-btn:hover`), so no
sheet changes.

WHAT EACH PART'S FILE HOLDS OF THE KILL LIST'S FOUR CEILINGS (`tests/design/deepCraftKillList.test.js`, same patterns)
and of raw hex (`tools/ceilings.mjs`): a redraw takes these to zero and lowers the ceilings in the same commit.

| file (src/components/) | borderRadius | boxShadow | rgbaLiterals | tintedCallouts | hexLiterals |
|---|---|---|---|---|---|
| primitives/Button.jsx | 1 | 1 | 0 | 8 | 0 |
| primitives/IconButton.jsx | 1 | 0 | 3 | 0 | 6 |
| primitives/DialogClose.jsx | 0 | 0 | 0 | 0 | 0 |
| compendium/HelpPopover.jsx | 0 | 1 | 0 | 0 | 0 |
| primitives/InfoPill.jsx | 0 | 0 | 0 | 0 | 0 |
| primitives/AvailableAtLaunchPill.jsx | 0 | 0 | 0 | 0 | 0 |
| primitives/RefusalNotice.jsx | 0 | 0 | 0 | 0 | 0 |
| generate/ClerkNote.jsx | 0 | 0 | 0 | 0 | 0 |
| primitives/Badge.jsx | 1 | 0 | 0 | 8 | 0 |
| primitives/StateBadge.jsx | 1 | 0 | 2 | 0 | 6 |
| primitives/FounderBadge.jsx | 1 | 0 | 0 | 0 | 0 |
| primitives/Pill.jsx | 1 | 0 | 0 | 0 | 0 |
| primitives/Segmented.jsx | 2 | 1 | 0 | 0 | 0 |
| primitives/MobileTabStrip.jsx | 0 | 0 | 0 | 0 | 3 |
| ControlsStrip.jsx | 0 | 0 | 0 | 0 | 5 |
| primitives/PageHeader.jsx | 0 | 0 | 0 | 0 | 0 |
| FeatureErrorBoundary.jsx | 0 | 0 | 0 | 0 | 1 |
| primitives/EmptyState.jsx | 0 | 0 | 0 | 0 | 0 |
| primitives/Disclosure.jsx | 0 | 0 | 0 | 0 | 0 |
| auth/authUI.jsx | 0 | 0 | 2 | 2 | 10 |
| primitives/Toast.jsx | 1 | 1 | 0 | 4 | 0 |

ONE DRAWING A PART (the grammar's words: square corners, hairlines, no shadow, no gradient, no tinted box; ink
`--oc-ink-*`, rubric `--oc-rubric`, gold `--color-gold-*`):

1. THE HELP MARK "?", ONE DRAWING FOR BOTH (`compendium/HelpPopover.jsx` on Create, 3 topics; `primitives/InfoPill.jsx`
   on Create, the library and the Gallery, 6 sites): a 24 px square, 1 px hairline and "?" at 14 px, weight 800, both in
   gold-800 #6A511F (the RULED ink, 6.87 to 1; today GOLD_DEEP 4.35); no ground, no ring image. Hover: the hairline goes
   to the deepest ink. Focus: the product's ring. The 44 px hit area at 390 is kept. PIXELS: Create's mark goes from 11 px
   bare letters to the square; the ringed 10 px "?" on Create, the library and the Gallery goes to the same square.
   PINS: `tests/lint/guidanceOrigin.walker.test.js` (HelpPopover), `tests/components/infoPill.test.jsx`.
2. "AVAILABLE AT LAUNCH": inside a launch button, unchanged (decided). ITS PLAIN-WORDS FACE everywhere else: the same
   words, 14 px, weight 700, gold-800, no ground, no corner, no padding. The words do not change. 8 views and the shell,
   32 sites; the 11 pins assert words and host, and `buttonLaunchSkin.test.jsx` is untouched by this face.
3. THE REFUSAL NOTICE draws through `generate/ClerkNote.jsx`: the rubric line 14 px, weight 700, rubric ink; the body 14
   px (16 on a reading page), body ink; a 1 px rubric rule above, a hairline below, no ground. The one place is ClerkNote,
   so its 15 importers move with it (named in unit 4). 7 views and the shell, 12 sites, 13 pins.
4. A CHOSEN STATE IS NOT GOLD (21 files ask Button for `gold` by state, e.g. `ControlsStrip.jsx`): chosen = the plain
   face, the deepest ink, weight 800, a 2 px deepest-ink rule under; unchosen = secondary ink, weight 600. Told by `aria-pressed`
   (already set) in Button itself, so the 21 files stop choosing a variant and keep their `aria-pressed`.
5. THE BUTTON (22 of 24 views, 251 sites, 15 pins): corner 0; `md` 14 px at a desk (the owner's size to sign); 44 px high.
   Faces: MAIN gold-500 ground, deepest ink; PLAIN `--oc-btn-fill`, `--oc-btn-ink`, `--oc-btn-border`; QUIET the paper,
   no hairline, words underlined under the pointer; DANGER the paper, rubric words and hairline. HOVER: main to gold-400,
   plain's hairline to strong ink. PRESSED, a face of its own: the hairline to the deepest ink (plain's ground to the
   hairline tone), the 1 px drop kept. DISABLED: plain ground, dashed secondary hairline, secondary ink, never opacity.
   BUSY: the face kept whole, the spinner says it. The tinted faces (ai, aiSolid, success, warning, info: 8 tinted lines)
   fold to plain: FOR THE OWNER, since the slate "ai" face is a register of its own (tokens.js C13).
6. ICON BUTTON and DIALOG CLOSE: the button's plain face, square; their pressed/active face is the chosen face of 4, not the
   gold rgba tint. IconButton: 5 pins.
7. THE BADGE FAMILY (Badge, StateBadge, FounderBadge, Pill): words in one ink with a 1 px hairline of the same ink, no
   ground, square, 14 px, weight 700; ink strong by default, gold-800 for gold and founder, rubric for danger and
   "pending". A state is told by its word, never by hue alone.
8. SEGMENTED and THE PHONE'S TABS: square, a hairline box, no shadow, 14 px; chosen as in 4.
9. THE PAGE HEADER: the kicker 14 px, weight 700, rubric, letter-spaced capitals; title 28 unchanged; the deck 16 (reading).
10. THE ERROR BOX: no red box and no tinted ground: a rubric rule above, a hairline below, body ink; its button the plain
   face. THE LOADING MARK: unchanged (16 px, secondary ink, `role=status`). EMPTY STATE and DISCLOSURE: a hairline above,
   the floor of 14.
11. OVER A PAINTING a part brings the page's paper (`--sem-page-bg`) as a square ground with no hairline; a button brings
   its own face. (Seen in the pictures: without it the quiet, danger and every mark vanish over the painting.)
12. THE SIGN-IN FAMILY'S SECOND SET (f): BECOME ONE, in two halves, AFTER the sign-in lane merges. Its `Button` becomes the
   primitive Button's main and plain faces (its props mapped in authUI, the act, name and focus unchanged). Its `Input`,
   `Select`, `Checkbox` and `Alert` STAY in `auth/authUI.jsx`: they are the house's only shared field set (census item 8),
   so there is nothing to merge them with; they take the grammar's field drawing. COST IN PINS: authUI's 4 test files
   (`tests/ui/a11y.audit.test.jsx`, `authCrossLinkContract`, `authFieldFocusContract`, `authUiShell`) re-read; Button's 15
   untouched. These pages take a person's password: nothing a control does changes, and the unit waits for that lane.
13. THE TOAST: see unit 13 of the build order.

NEW WORDS: none. "Available at launch" keeps its words in its plain face; no part needed a word it lacked.

## PART 4: THE BUILD ORDER (DONE, seat 2)

Each unit is one part, strikable alone, smallest first, the help mark's ink first. For each: the guard written first (red
at the base), the views whose pixels move, the pins re-pointed, what stays the owner's. Views by name as in the census.

| # | unit (one part) | guard, written first, red at the base | views whose pixels move | pins re-pointed | the owner's |
|---|---|---|---|---|---|
| 1 | THE HELP MARK'S INK: HelpPopover and InfoPill ink GOLD_DEEP to GOLD_TXT (gold-800), nothing else | both marks' computed ink is #6A511F | generate (both marks), settlements, gallery (InfoPill) | `guidanceOrigin.walker`, `infoPill.test` | the ink is RULED; the veto stays open |
| 2 | THE HELP MARK'S ONE DRAWING (proposal 1) | both marks: same box, 14 px, no ground, no ring image | generate, settlements, gallery | the same two | 14 px |
| 3 | "AVAILABLE AT LAUNCH", the plain-words face (proposal 2) | the pill outside a launch button has no ground and is 14 px; inside one it is unchanged | the shell (account menu) and its 8 views | 11 files read again; `buttonLaunchSkin` unchanged | 14 px |
| 4 | THE REFUSAL NOTICE, through ClerkNote (proposal 3) | no run under 14 px and no ground in RefusalNotice and ClerkNote | the shell and its 7 views, plus every page of ClerkNote's 15 importers (the builder lists them from `census.mjs`) | 13 RefusalNotice pins | 14 / 16 px |
| 5 | THE BADGE FAMILY (proposal 7) | no ground, no corner, no run under 14 px in the four files | the shell and Badge's 9 views; home, settlements (StateBadge); account, pricing (FounderBadge) | Badge 3, StateBadge 3, FounderBadge 4, Pill 1 | 14 px; ceilings fall: radius up to 4, tinted 8, rgba 2 |
| 6 | SEGMENTED and THE PHONE'S TABS (proposal 8) | no corner, no shadow; chosen told by weight and rule | Segmented's 6 views and the shell; generate, settlements, account, gallery (tabs) | Segmented 3, MobileTabStrip 2 | 14 px |
| 7 | A CHOSEN STATE NOT GOLD (proposal 4) | a walker: no `gold` chosen by state in src/components, frozen at 21, shrink-only to 0 | the 21 files' views (the builder lists them from census.json `variants`) | each file's own tests that assert `gold`; Button's 15 read again | none |
| 8 | ICON BUTTON and DIALOG CLOSE (proposal 6) | no corner, no rgba, no hex in IconButton | IconButton's 13 views and the shell; DialogClose's 5 | IconButton 5, DialogClose 2 | none |
| 9 | THE PAGE HEADER'S KICKER AND DECK (proposal 9) | the kicker 14 px rubric; the deck 16 | PageHeader's 13 views | 3 | 14 / 16 px |
| 10 | THE ERROR BOX, EMPTY STATE, DISCLOSURE (proposal 10) | no tinted ground, no red box, no run under 14 px | the shell and the error box's 4 views; empty state's and disclosure's 4 | FeatureErrorBoundary 4, EmptyState 2, Disclosure 4 | 14 px |
| 11 | THE BUTTON (proposal 5): corner, 14 px, pressed, disabled, busy | computed: corner 0; md 14 px; pressed differs from hover; disabled is not opacity; busy keeps the face | 22 views and the shell | 15 Button pins; kill list radius -1, shadow -1, tinted -8 | 14 px; the tinted faces' fold (the "ai" register) |
| 12 | THE SIGN-IN SET BECOMES ONE (proposal 12) | authUI's Button renders the primitive Button; every sign-in act, name and focus test unchanged and green | signin, register, reset-password, set-new-password, verify-email, confirm-email, account (and the shell's auth dialog) | authUI's 4 | waits for the sign-in lane's merge |
| 13 | THE TOAST: REMOVE | no source file imports `primitives/Toast.jsx` (true today) | none: no view mounts it | it is read by 3 tests only: `tests/ui/toastLiveRegion.test.jsx` (whole), `tests/ui/a11y.audit.test.jsx` and `tests/lint/bottomAnchoredChrome.walker.test.js` (their entries) | a removal: the owner's yes; leaving it costs nothing on screen |

ORDER'S REASON: 1 to 6 are small (one or two files each, few pins) and each lands on pages already rebuilt; 7 and 11 are
the button's two halves and the largest (251 sites, 15 pins), so they come after the small ones have proved the drawing;
12 waits for another lane; 13 is a removal and the owner's.

## WHAT IS LEFT

Nothing of the seat's three parts. OPEN (for the chair): the gold count of the views behind sign-in (account, admin, the
library's own rows) needs a signed-in pass; the "ai" face's fold and the Toast's removal are the owner's; sizes are the
owner's to sign.

## SHARED CONTROLS 3

3b177fbb7567998b981eeb2a898e3759748be898 (the lane's tip as the seat took it; local HEAD was 5796fe346, fast-forwarded to it)

Seat: SHARED CONTROLS 3 of the seventeenth chair. The chair's ruling (2026-12-08 22:49 UTC): units 1, 2 and 4 of PART 4 are
this seat's, under the owner's veto; unit 3, the fold of the tinted faces in unit 11, and unit 13 are HELD for the owner's
word; unit 12 waits for the sign-in lane. THE JOIN MERGED FIRST: `lane/fourth-join-2026-12-06` at c9d474ebd5 into
3b177fbb7, clean, the merge f721f72a28. That merge is THE BASE of every proof below.

THE PROOF'S METHOD (every unit): `rebuild-guard/tools/proofPages.mjs` build and take on a detached worktree of the base
and of the unit's commit (scratch, outside the tree), 150 page-widths each, then compare. TWO KINDS OF NOISE, measured
base against base (the base taken twice): the floating "↓" scroll button appears or not at 1440 on `create-member-back`,
`gallery-hub-*` and `not-found` (4440 px, the text "↓" one line, it flips in both directions between two takes of ONE
tree), and `account-security@1440` differs by 43.854% between two takes of one tree (its masked figure 12319). Neither is
a move; a page counted as MOVED is one that differs in every take.

### UNIT 1, THE HELP MARK'S INK: BUILT at 1fb7a2d416

WHAT: `compendium/HelpPopover.jsx` and `primitives/InfoPill.jsx`, the "?" ink from `GOLD_DEEP` (gold-700 #8C6F32, 4.35 to 1
on paper) to `GOLD_TXT` from `theme.js`, the re-export of `color['gold-800']` (#6A511F, 6.87 to 1). No typed hex. NOTHING
ELSE: InfoPill's ring (drawn in GOLD_DEEP by its gradient) is unit 2's to remove and is left; the popovers, the names, the
acts, the sizes are untouched.

GUARD, written first: `tests/components/helpMarkDrawing.test.jsx` (both marks' computed ink is `color['gold-800']`).
At the base: 2 failed | 1 passed, each "Received: rgb(140, 111, 50)". At 1fb7a2d416: 3 passed. PLANTS: InfoPill back to
GOLD_DEEP, 1 failed (InfoPill's case alone); HelpPopover back to GOLD_DEEP, 1 failed (its case alone); both restored.

PINS (every test that reads either file, by search): `tests/components/infoPill.test.jsx` 3 passed;
`tests/lint/guidanceOrigin.walker.test.js` 20 passed; `tests/ui/compendiumWorldInputs.test.jsx` 4 passed. NONE reads a
style, so none was re-pointed. The guarantee, word for word: the mark's act (InfoPill: hover, focus, tap, Escape; HelpPopover:
the toggle and its HELP_POPOVER_OPENED event), its states, its spoken name ("What this shows"; "Help: <title>"), its place in
the order of focus, what it asks of the server (nothing) and what it stores (nothing) are what they were.

| reader's check | base f721f72a28 | unit 1 1fb7a2d416 |
|---|---|---|
| HelpPopover "?" ink | GOLD_DEEP #8C6F32, 4.35 to 1 | GOLD_TXT = gold-800 #6A511F, 6.87 to 1 |
| InfoPill "?" ink | GOLD_DEEP #8C6F32, 4.35 to 1 | GOLD_TXT = gold-800 #6A511F, 6.87 to 1 |
| InfoPill ring | GOLD_DEEP gradient | unchanged (unit 2) |
| sizes, boxes, names, acts | as measured in PART 1 | unchanged |

GATES (each by name, through gate-tail, base beside unit): `negativeAssertionAnchor.walker` 9 passed / 9 passed (the
anchor walker, the test file added: unchanged); `sovereigntyLightingContract.walker` 1 failed | 33 passed / the same one
red (its census figure, a base red, untouched); `sovereigntyKindPools.walker` 53 / 53; `tests/design/contrast.test.js` 78 /
78; `tests/lint/pageClashCensus.walker.test.js` 4 / 4; `tests/design/deepCraftKillList.test.js` 4 / 4 (no ceiling moved:
both files hold borderRadius 0, boxShadow 1 (HelpPopover's popover), rgba 0, tinted 0, hex 0, before and after);
`phoneChromeFloor.census` 1 failed | 8 passed at the base and the same rows at the unit (a base red, rows identical by diff);
`publicChromeFloor.census` 12 / 12. THE CENSUS OF TYPE and THE PHONE CENSUS: no size moved, no row moves.

THE PROOF TOOL, base beside 1fb7a2d416: 150 page-widths, 21 differ. MOVED, and only by the mark (the text equal, the words
equal): `create-basic` 191 / 244 px and `create-advanced` 191 / 244 (HelpPopover) at 1440 / 390; `create-made` 54 / 64,
`public-frame` 54 / 64, `party-link` 54 / 64, `gallery-report` 54 / 64, `moment-card` 54 / 64 (InfoPill, the made
settlement's sections). The library with a saved settlement (`library`) does not move: its rows mount no section with a
help mark. NOISE as above: `create-member-back`, `gallery-hub-war`, `gallery-hub-terrain`, `gallery-hub-tier`, `not-found`
(the "↓" button; taken again, the set of pages that show it changed) and `account-security@1440`. ONE ITEM FOR THE CHAIR:
`compendium-custom@1440` differs in 7 pixels at x 42 to 44, y 435 to 465, every channel by 1 (e.g. 159,172,184 to
159,171,184): the antialiased corners of a small box at the page's left edge, not a help mark; it repeats in a second take
of both trees and is absent between two takes of the base. PLAUSIBLE: rasterisation of the same drawing under a different
entry chunk; no element of the page changed. Said here rather than ruled by the seat.

DOSSIER PAGES (measured by the census and the proof): InfoPill's six sites are ALL dossier files (`new/Primitives.jsx`'s
Section and `new/tabs/{Institutions,NPCs,Power,Services,Substrate}Tab.jsx`), so the mark stands on every dossier page the
proof takes: `create-made`, `public-frame`, `party-link`, `gallery-report`, `moment-card`. HelpPopover's one site
(`ConfigurationPanel.jsx`) is not a dossier page. Unit 1 is the contrast cure and lands at every site.

FIRST PAINT: the blocking sheet `/assets/index-CgM5Al90.css` 19742 bytes at the base and at the unit (same name, same
bytes); `index.html` 8395 bytes (configured) and 8309 (e2e) at both, the one difference the entry chunk's hashed name.
No rule went into `src/index.css`.

FOR THE OWNER (wave 8): the "?" beside a section of a made settlement (Create, the library's public frames, the Gallery)
and beside Create's configuration settings is a darker gold, from 4.35 to 1 against the paper to 6.87 to 1: readable at
the floor. Nothing else on any page moved.

### UNIT 2, THE HELP MARK'S ONE DRAWING: BUILT at 0e92181bec

WHAT: the ONE drawing is `HelpMark`, exported from `primitives/InfoPill.jsx` and imported by `compendium/HelpPopover.jsx`
(one place, no new file): a `<span data-help-mark>` 24 px square, `box-sizing: border-box`, a 1 px solid hairline and "?"
at `FS['14']`, weight 800, both in `GOLD_TXT` (gold-800); no ground, no ring image. Under the pointer the hairline goes to
`INK.deepest` (`design/organic/ink.js`, = `--oc-ink-deepest` #1B1408), by a pointer state in each part (mouseenter /
mouseleave), not a sheet rule. Focus: the product's ring (`a11y.css` `*:focus-visible`), untouched. InfoPill's
radial-gradient ring is gone; its button is the square's own 24 px box at both widths (20 at a desk before, 24 at 390
before), no ground, no border of its own. HelpPopover KEEPS ITS Button (ghost, sm), so its act, its name, its place in the
order of focus and ITS HIT AREA are the Button's as before (32 px high at a desk, 44 at 390 by the Button's phone floor,
measured below); the square sits inside it, `padding: 0` (width about 19 px before, 26 now), and the Button's hover ground
is turned off by its own published hook (`--sf-btn-hover-bg: transparent`). THE 44 PX HIT AREA AT 390 IS HelpPopover's;
InfoPill had none (24 at 390) and was given none, since a larger hit box beside a section's toggle would change what a tap
reaches. The popovers, the spoken names ("What this shows"; "Help: <title>"), the props (`text`, `label`; `topic`,
`label`), the HELP_POPOVER_OPENED event: untouched.

GUARD, written first (`tests/components/helpMarkDrawing.test.jsx`, unit 2's six cases beside unit 1's three): at unit 1's
tip 5 failed | 4 passed; at 0e92181bec 9 passed. PLANTS: InfoPill's ring gradient put back, 1 failed (InfoPill's square
case); HelpPopover's bare "?" put back, 3 failed (its square, its hover, the same-box case); both restored. The anchor
walker caught one bare `not.toMatch` in the guard's first draft; it was removed (the backgroundImage reads already cover
it), so the walker stays 9 passed.

PINS: `infoPill.test.jsx` 3 passed, `guidanceOrigin.walker` 20, `compendiumWorldInputs.test.jsx` 4 (none reads a style;
none re-pointed). The 131 test files that read InfoPill, HelpPopover, ConfigurationPanel, the dossier's `new/Primitives.jsx`
or the five tabs (list by search): 4 files | 7 tests red at unit 1's tip AND at unit 2, the same files (the base's reds,
the base's known reds, named at the unit: `engineServiceStoreParity` 4, `phoneChromeFloor.census` 1, `siteCoherenceRatchet` 1,
`sovereigntyLightingContract.walker` 1). SKIPS: 15 at unit 1's tip, 30 at the unit, all in `tests/build/vendorPdfLazy.test.js`
(28) and `cultureProfilesLazy.test.js` (2), which run only when a `dist/` is on disk: unit 1's worktree held the proof's
fresh build, the main tree holds none. The tree's state, not the unit.

| reader's check | before (PART 1's measure at the base) | unit 2 (measure.mjs at 0e92181bec) |
|---|---|---|
| InfoPill at 1440: the "?" run / box / ground | 10 px 800 / 20 x 20 / a ring image | 14 px 800 / 24 x 24 square, 1 px gold-800 / none |
| InfoPill at 390 | 12 px 800 / 24 x 24 / a ring image | 14 px 800 / 24 x 24 square / none |
| HelpPopover at 1440: the "?" run / hit box | 11 px 800 / 32 high | 14 px 800 in the 24 px square / 32 high |
| HelpPopover at 390 | 12 px 800 / 44 high | 14 px 800 in the 24 px square / 44 high |
| ink | GOLD_DEEP 4.35 to 1 (gold-800 since unit 1) | gold-800 6.87 to 1 |
| hover | HelpPopover: an 8% ink ground (`.sf-btn:hover`); InfoPill: none | the hairline to the deepest ink; no ground |
| focus | the product's ring | the product's ring (unchanged) |

THE CENSUS OF TYPE (PART 2 (c), `underFloor` rows): InfoPill "10:1 11:1" at 1440 becomes "14:1 11:1" (the 11 is the
bubble's words, the popover, untouched by this unit); at 390 "12:1 14:1" becomes "14:2". HelpPopover "11:1" becomes
"14:1" at 1440, "12:1" becomes "14:1" at 390. THE PHONE CENSUS (PART 1 (iii)): InfoPill 24 / 24 and HelpPopover 32 / 44,
unchanged. Nothing re-recorded. (measure.mjs reads the button's OWN font, 13.33 px 400 for InfoPill now that its words
are in the square; the run columns above are the "?" itself.)

GATES, by name, unit 1's tip beside unit 2: `negativeAssertionAnchor.walker` 9 / 9; `sovereigntyLightingContract.walker`
1 failed | 33 / the same; `sovereigntyKindPools.walker` 53 / 53; `contrast.test.js` 78 / 78; `pageClashCensus.walker` 4 / 4;
`deepCraftKillList.test.js` 4 / 4 (no ceiling moves: the ring was a gradient, not a counted line; both files still hold
borderRadius 0, boxShadow 1 (the popover), rgba 0, tinted 0, hex 0); `phoneChromeFloor.census` the base's one red, rows
identical by diff; `publicChromeFloor.census` 12 / 12.

THE PROOF TOOL, unit 1's tip beside 0e92181bec, 150 page-widths, 21 differ. MOVED, by the mark alone (text and words
equal; the changed pixels lie in the marks' column, x 1284 to 1308 on a made settlement at 1440): `create-basic` 1104 /
1116 px and `create-advanced` 1088 / 1116 at 1440 / 390; `create-made`, `public-frame`, `party-link`, `gallery-report`,
`moment-card` 678 / 676 each. NOISE as in unit 1: the "↓" button on `create-member-back`, `gallery-hub-war`,
`gallery-hub-terrain`, `gallery-hub-tier`, `account-menu`, `surveyor` at 1440; and THE SAME 7 PIXELS at x 42 to 44, y 435
to 465 on `compendium-custom@1440` and `surveyor@1440`, each channel by 1: it appears between unit 1 and unit 2 as it did
between the base and unit 1, so it follows the build, not either unit.

THE 7 PIXELS, PLACED (the chair's order, 2026-12-08 23:39 UTC). (1) Base beside base (two takes of the one base build):
those pixels are EQUAL (no pixel of `compendium-custom@1440` differs). (2) Probed in both builds by `elementsFromPoint` at
(43,435), (42,450), (43,464), (20,450): every point is `button.sf-door-tab` "Ask the Surveyor" (the Button primitive, a
door's tab at the left edge, on `compendium-custom` and `surveyor`), box [0, 434, 44, 32] in both, and EVERY computed value
of the stack (the button, `main.app-route-main`, the painted page ground, its parent, body) equal base beside unit 1; the one
differing string is the painting's URL, whose PORT the proof's server picks per run. No rule of these units reaches it: the
differing pixels are the antialiased corners of its hairline over the painting, each channel by 1. Equal to the sub-pixel,
base equal to base: the rasteriser's, on a build whose chunks changed.

DOSSIER PAGES: the unit moves the mark on every dossier page the proof takes (`create-made`, `public-frame`, `party-link`,
`gallery-report`, `moment-card`), in the mark ALONE (the diff box is the marks' column; no line, word or other pixel moves).
As the prompt orders, the dossier pages old beside new went to the chair with the pictures, first line saying so; the owner
sees them before the lane joins.

FIRST PAINT: the blocking sheet `/assets/index-CgM5Al90.css` 19742 bytes, the same name and bytes as the base;
`index.html` 8395 / 8309 bytes, only the entry chunk's hashed name differs. No rule in `src/index.css`.

FOR THE OWNER (wave 8): every "?" help mark on the site is now one drawing: a small square with a fine gold line and a
14 px "?" in the readable gold, no tinted ring. On Create's configuration the bare 11 px "?" becomes the square (its tap
area at a phone unchanged); beside each section of a made settlement (Create, the public frame, the party link, the
Gallery's report) the ringed 10 px "?" becomes the same square. Under the pointer its line darkens. Figures that moved:
the "?" from 10 and 11 px to 14 px; its ink 4.35 to 6.87 to 1; no ceiling moved.

### UNIT 4, THE REFUSAL NOTICE THROUGH ClerkNote: NOT STARTED (STOP: the seat's context would not carry it)

RESUME PLAN for the next seat, from this STATE alone:
1. THE ONE PLACE is `src/components/generate/ClerkNote.jsx` (69 lines): today a 2 px rubric LEFT rule, the rubric at
   `chromeFontSize(FS.xs)` (11, 12 at 390) weight 700 capitals letter-spaced in `var(--oc-rubric)`, the body `FS.sm` (12)
   serif in SECOND. Proposal item 3: the rubric 14 px, 700, rubric ink; the body 14 px, body ink; a 1 px rubric rule ABOVE
   and a hairline (`--oc-ink-hairline`) BELOW; no ground; no left rule. `RefusalNotice.jsx` draws only through it (no style
   of its own beyond the `style` it passes on), so the guard reads both.
2. ITS IMPORTERS (census.mjs has no ClerkNote row; its "sites" rule = the files that import it, found by search):
   `AppViews.jsx`, `ConfigurationPanel.jsx`, `GenerateWizard.jsx`, `HomeHero.jsx`, `PricingPage.jsx`, `StaffOnlyPage.jsx`,
   `edit/CardEditorDialog.jsx`, `edit/EditModeShell.jsx`, `generate/WizardLoadedBanners.jsx`, `map/GatheredAdjudication.jsx`,
   `map/HeraldAdjudication.jsx`, `map/WorldPulsePanel.jsx`, `new/tabs/ResourcesTab.jsx`, `primitives/RefusalNotice.jsx`.
   DOSSIER: `new/tabs/ResourcesTab.jsx` IS a dossier file and `edit/*` is the dossier's edit mode: if a ClerkNote shows on
   a page the proof takes as a dossier page, send the chair that page old beside new before the lane joins.
3. OPEN, FOR THE CHAIR BEFORE BUILDING: "16 on a reading page". ClerkNote has no way to know a reading page today; the
   grammar's reading sheet is `.sg .sg-sheet--reading` (`src/styles/siteGrammar.css`, not this lane's to change) and no
   variable carries a size. Options: a prop passed by the reading pages' importers (moves importers), or 14 everywhere
   (the floor; the owner's sizes to sign). The seat did not choose.
4. The pins: RefusalNotice's 13 (PART 1's census row); read every test that names ClerkNote too (a search). The words of
   every notice and what makes a notice show do not change; the kill list's figures for both files are 0 today.

### THE BUILD ORDER, MARKED (PART 4's table, by unit)

| # | unit | state |
|---|---|---|
| 1 | the help mark's ink | BUILT at 1fb7a2d416 (STATE d87fcd2be, pictures 432af0980) |
| 2 | the help mark's one drawing | BUILT at 0e92181bec (pictures: the commit after this STATE's) |
| 4 | the refusal notice through ClerkNote | BUILT at 5986e1a024 by SHARED CONTROLS 4 (see that section) |
| 3 | "Available at launch", plain words | HELD for the owner's word |
| 5, 6, 7, 8, 9, 10, 11 | badges; segmented and tabs; chosen not gold; icon button and dialog close; page header; error box, empty state, disclosure; the button (its tinted faces' fold HELD) | left, in that order, for later seats |
| 12 | the sign-in set | waits for the sign-in lane |
| 13 | the Toast's removal | HELD (the owner) |

FOR THE OWNER, wave 8, every row that moved, old beside new: the "?" help mark's ink gold-700 4.35 to 1 became gold-800
6.87 to 1 (unit 1); its drawing, a 10 px ringed "?" (the made settlement's sections) and an 11 px bare "?" (Create's
configuration), became one 24 px square with a 1 px gold-800 line and a 14 px "?" (unit 2); InfoPill's box at a desk 20 to
24 px; HelpPopover's hit area 32 / 44 px unchanged; the kill list's figures and the first paint's bytes unchanged.

SHARED CONTROLS 3 STOP <unit 4>: units 1 and 2 built; unit 4 left whole for the next seat (the seat's context would not
carry its 14 importers and 13 pins through the proofs).

## SHARED CONTROLS 4

a6ea454283de593b7da174f7770628602e14ae64 (the lane's tip as the seat took it; local HEAD was 5796fe346, fast-forwarded to it)

Seat: SHARED CONTROLS 4 of the seventeenth chair, 2026-12-09. THE JOIN MERGED FIRST: `lane/fourth-join-2026-12-06` at
4945e44954 into a6ea45428, clean, the merge a429e8d954. That merge is THE BASE of every proof below.

THE CHAIR'S THREE RULINGS (the seat's prompt, recorded):
(a) "16 ON A READING PAGE" IS STRUCK: the notice is 14 px everywhere; no prop, no second place, nothing in the grammar's
sheet; the owner signs the size with the others. NO READING PAGE MOUNTS A NOTICE TODAY: ClerkNote's importers are
`AppViews.jsx` (the route table: the not-found notice and the guarded routes' refusals), `ConfigurationPanel.jsx`,
`GenerateWizard.jsx`, `HomeHero.jsx`, `PricingPage.jsx`, `StaffOnlyPage.jsx`, `edit/CardEditorDialog.jsx`,
`edit/EditModeShell.jsx`, `generate/WizardLoadedBanners.jsx`, `map/GatheredAdjudication.jsx`, `map/HeraldAdjudication.jsx`,
`map/WorldPulsePanel.jsx`, `new/tabs/ResourcesTab.jsx`, `primitives/RefusalNotice.jsx`: working pages, the map, the dossier;
none of the reading family (about, guide, the legal pages, the Compendium's entries).
(b) THE 7 PIXELS of `compendium-custom@1440` are ACCEPTED as the rasteriser's (unit 2's placing). In this seat's proof they
did not appear at all (0 pixels on that page, base beside tip).
(c) InfoPill KEEPS ITS 24 PX HIT AREA ON A PHONE, as today; named for the owner as his to order; not built.

### UNIT 4, THE REFUSAL NOTICE THROUGH ClerkNote: BUILT at 5986e1a024

WHAT: `src/components/generate/ClerkNote.jsx` alone (the one place; `primitives/RefusalNotice.jsx` passes its words and
draws nothing of its own, untouched). The 2 px rubric rule at the LEFT goes; a 1 px rubric rule ABOVE (`var(--oc-rubric)`)
and a 1 px hairline BELOW (`var(--oc-ink-hairline)`); no ground; padding `SP.xs` above and below, none at the sides (the
left indent served the left rule). The rubric `FS['14']`, weight 700, rubric ink, its capitals and letter-spacing kept;
the body `FS['14']` (was `FS.sm`, 12) in `var(--oc-ink-body)` (was SECOND, the secondary ink), the serif and line height
kept. 14 px at a desk and at a phone: the `chromeFontSize` helper and `useIsMobile` leave the file (the rubric was 11 at a
desk, 12 at 390). ClerkNoteStrong, the props, the role passthrough, the actions row: untouched.

GUARD, written first: `tests/components/refusalNoticeDrawing.test.jsx`, ClerkNote and RefusalNotice rendered at a desk and
at a phone (the viewport set before the parts load): no run under 14 px; no ground on any element; the rules above and
below, no left rule; the rubric 14 / 700 / rubric ink; the body 14 / body ink. At the base: 4 failed | 0 passed, each at the
rubric's run ("px": 11 at a desk, 12 at a phone). At 5986e1a024: 4 passed. PLANTS (each on a copy of the tip's ClerkNote,
restored): the left rule put back, 4 failed (the rules' arm); the body at FS.sm, 4 failed (the size arm, "The words of a
note." 12 px); a tinted ground, 4 failed (the ground arm); the body in the secondary ink, 4 failed (the ink arm). The
guard's first draft read the border longhands, which jsdom leaves empty for a shorthand holding a var(); it reads the
shorthands now, and was run again at the base (the same 4 red, at the size arm).

THE WORDS AND THE ACTS, UNCHANGED, BY THE PINS UNEDITED: every test file that names RefusalNotice or ClerkNote and reads
words or acts (the 13 pins of PART 1's census row among them): `dossierRegenerateRefusal`, `foundingWorldsForkRefusal`,
`landingNarrateRefusal`, `notFoundNotice`, `phantomDoor`, `realmPhoneNotice`, `refusalDoesNotTravel`, `refusalNotice`,
`refusalSaysItOnce`, `signInNextReason`, `silentRefusalSurfaces`, `staffOnlyRoute` (tests/components), `signInUnlocks`
(tests/copy), `refusalNoticeCoverage.walker` (tests/lint), `anonPreGenLocked` (tests/ui): 15 files, 146 passed at the base
and 146 passed at the tip. NO PIN WAS EDITED: none reads a drawing.

| reader's check | base a429e8d954 | unit 4 5986e1a024 |
|---|---|---|
| the rule | 2 px rubric, at the left | 1 px rubric above, 1 px hairline below, none at the left |
| the rubric | 11 px (12 at 390), 700, rubric ink, capitals | 14 px at both, 700, rubric ink, capitals |
| the body | 12 px, the secondary ink, serif | 14 px, the body ink, serif |
| ground, corner, shadow | none | none |
| measure.mjs, RefusalNotice dailyCap: height / runs at 1440 | 44 / 11:1 12:1 | 53 / 14:2 |
| the same at 390 | 63 / 12:2 | 96 / 14:2 |
| RefusalNotice tier (with a "Sign in" action): runs at 1440 / 390 | 11:2 12:1 / 12:3 | 14:2 11:1 / 14:2 12:1 |

The one run under 14 left in the "tier" row is the sample's action, a `Button size="sm"` ("Sign in"): the Button's, unit
11's, not the notice's.

GATES, by name, base beside unit: `negativeAssertionAnchor.walker` 9 / 9 (the test file added: unchanged);
`sovereigntyLightingContract.walker` 1 failed | 33 / the same (the base's red); `sovereigntyKindPools.walker` 53 / 53;
`contrast.test.js` 78 / 78; `pageClashCensus.walker` 4 / 4; `deepCraftKillList.test.js` 4 / 4 (NO CEILING MOVES: both
files held borderRadius 0, boxShadow 0, rgba 0, tinted 0, hex 0 before and after); `phoneChromeFloor.census` 1 failed |
8 at both, ITS ROWS MOVE (below); `publicChromeFloor.census` 12 passed at the base, 1 failed | 11 at the unit (below).

THE CENSUSES' ROWS THAT FALL, OLD BESIDE NEW, RE-RECORDED BY NOBODY (THE OWNER'S). The rubric's `chromeFontSize(FS.xs,
mobile)` was a FLOORED site; a literal `FS['14']` is at the floor itself and is not one, so every surface whose closure holds
ClerkNote counts one floored site fewer. `phoneChromeFloor.census` ROUTE_BASELINE, measured at the base / at the unit
(the row as recorded first):
| route | row | base | unit |
|---|---|---|---|
| /create | floored 624 | 624 (equal) | 623 |
| /settlements | floored 869 | 869 (equal) | 868 |
| /home | floored 8 | 8 (equal) | 7 |
| /pricing | floored 19 | 19 (equal) | 18 |
| /admin | floored 89 | 89 (equal) | 88 |
| /signin | floored 7 | 7 (equal) | 6 |
| /about/what-this-is | floored 6 | 3 (a base red) | 2 |
| /realm | floored 496 | 497 (a base red) | 496 (equal to the row) |
| /map | floored 496 | 497 (a base red) | 496 (equal to the row) |
Every other row is what it was at the base (its base reds the same lines: /about/guide, /account, /privacy, /refunds,
/roadmap, /terms, and /realm, /map roots 2 to 3). `publicChromeFloor.census` "the roster baselines": the row
`src/components/generate/ClerkNote.jsx` chrome 1 at the base, 0 at the unit (a new red, this one alone). THE PROMPT'S
NOTE THAT "/verify-email AND /confirm-email (3) HANG ON THIS RUBRIC" IS NOT BORNE OUT: their rows (floored 5) are equal at
the base and at the unit; ClerkNote is not in their closure. The sign-in family's row that falls is `/signin`, 7 to 6.

THE PROOF TOOL, base beside 5986e1a024: 150 page-widths, 6 differ; base beside base (the base taken twice): 0 differ.
TEXT AND WORDS EQUAL on every page. MOVED, the three pages of the fixed set that show a notice, by the notice alone:
| page | width | pixels | the band that differs (y, base / tip) | height |
|---|---|---|---|---|
| `signin-next` (the sign-in page carrying a guarded route's reason) | 1440 | 240716 | 267..900 / 267..909, x 490..950 | 1081 to 1090 |
| `signin-next` | 390 | 67333 | 217..862 / 217..870, x 33..357 | 1312 to 1320 |
| `not-found` | 1440 | 584482 | 135..900 / 135..909, x 240..1200 | 1244 to 1253 |
| `not-found` | 390 | 447975 | 85..862 / 85..876, x 12..378 | 2423 to 2437 |
| `admin-refusal` (the staff-only refusal) | 1440 | 11208 | 143..217 at both, x 326..1115 | equal |
| `admin-refusal` | 390 | 10628 (+210 masked) | the notice; the 210 masked are the account name cut by timing, the tool's own mask | equal |
Above each band every row is equal; below it every row is equal row for row, shifted by the notice's growth (8 to 14 px).
The band reaches the viewport's foot (900 / 844 less the header) because the content below the notice moves down while
the painting behind it stays (PLAUSIBLE: inferred from the band's end at the viewport, not probed). Every other page:
equal to the pixel, the help-mark pages and the dossier pages among them.
DOSSIER PAGES: ClerkNote is imported by the dossier's `new/tabs/ResourcesTab.jsx` and the edit mode's `edit/*`, but NO
dossier page of the fixed set shows a notice: `create-made`, `public-frame`, `party-link`, `gallery-report`, `moment-card`
are equal to the pixel. So no dossier page has an old beside new to send.

FIRST PAINT: the blocking sheet `/assets/index-CgM5Al90.css` 19742 bytes at the base and at the unit (same name, same
bytes); `index.html` 8309 bytes (e2e) at both. No rule in `src/index.css`.

PICTURES: `pictures/units/u4-refusal-notice-{signin-next,not-found,admin-refusal}-{1440,390}.jpg`, Today beside Rebuilt,
cut from the proof's own pictures by `tools/pair.py`; README line in `pictures/units/README.md`.

FOR THE OWNER (wave 8): every refusal notice (the sign-in page's "why you are here", the page-not-found notice, the
staff-only refusal, and wherever else a gate says no) loses its red line down the left side and gains a thin red line
above and a fine pale line below; its small red heading grows from 11 px (12 on a phone) to 14, and its words from 12 px
grey to 14 px in the body's darker ink. The words, and when a notice shows, are exactly as before. The notice grows by 8
to 14 px in height, and what stands below it moves down by that much.

FOR THE OWNER'S SIGNING: the notice's 14 px (rubric and body, everywhere); the census rows above, old beside new
(`phoneChromeFloor.census` nine rows, `publicChromeFloor.census` ClerkNote's chrome 1 to 0), held by those two tests, re-recorded
by nobody; InfoPill's 24 px phone hit area (ruling (c)), his to order.

### THE BUILD ORDER, AS SHARED CONTROLS 4 LEAVES IT

| # | unit | state |
|---|---|---|
| 1, 2 | the help mark | BUILT (seat 3) |
| 4 | the refusal notice | BUILT at 5986e1a024 (seat 4) |
| 5 | the badge family (proposal 7) | NEXT, NOT STARTED: the seat's context would not carry it |
| 6 | segmented and the phone's tabs (proposal 8) | after 5, NOT STARTED |
| 3, 13, 11's tinted fold | HELD for the owner's word | |
| 12 | waits for the sign-in lane | |
| 7 to 11 | a later seat's | |

RESUME PLAN FOR UNIT 5 (from this STATE alone): the four files `primitives/{Badge,StateBadge,FounderBadge,Pill}.jsx`
(PART 3's ceilings table: borderRadius 1 each, tinted 8 in Badge, rgba 2 and hex 6 in StateBadge). Guard first, red at the
base: no ground, no corner, no run under 14 px in each, rendered (the pattern of `refusalNoticeDrawing.test.jsx`). The
drawing: words in one ink with a 1 px hairline of the same ink, square, 14 px, weight 700; ink strong by default, gold-800
for gold and founder, rubric for danger and "pending". Pins: Badge 3, StateBadge 3, FounderBadge 4, Pill 1 (PART 1's census
rows); re-point only where one reads a drawing. Lower `deepCraftKillList` ceilings in the same commit (STATE says each
ceiling's figure at base, tip and the difference). Proof as above (two scratch worktrees, `proofPages.mjs` build / take,
base twice). Then unit 6 the same way (Segmented, MobileTabStrip).

SHARED CONTROLS 4 STOP <unit 5>: unit 4 built; units 5 and 6 left whole for the next seat (the seat's context would not
carry a second unit's proofs).

## SHARED CONTROLS 5

14ef68698604cddc2f57c5dc86538039cfe43d38 (the lane's tip as the seat took it; local HEAD was 5796fe346, fast-forwarded to it)

Seat: SHARED CONTROLS 5 of the seventeenth chair, 2026-12-09. Units: 4a (a picture owed), 5 (the badge family). Unit 6 NOT
STARTED (the seat's context would not carry its proofs and its browser checks).

THE CHAIR'S RULINGS ON SEAT 4 (recorded): (a) unit 4 accepted as built; its census rows NOT re-recorded; NO SEAT RE-RECORDS A
ROW OF THE PHONE CENSUS. (b) /verify-email and /confirm-email do not move with the notice; the sign-in row that falls is
/signin, 7 to 6 (seat 4's line left as written). (c) WHERE A SHARED PART REACHES A DOSSIER PAGE OR A PAGE OF THE REALM, THAT
PAGE GOES TO THE OWNER OLD BESIDE NEW BEFORE THE LANE JOINS.

### UNIT 4a, THE REFUSAL NOTICE ON THE DOSSIER AND THE REALM: PICTURES at 8abbf51f6e

TRIED, AND NOT REACHABLE WITHOUT A SERVED BACKEND OR A GATE THE OWNER HOLDS: the dossier's notices are in
`edit/EditModeShell.jsx` and `edit/CardEditorDialog.jsx` (edit mode: its door, SettlementCard's "edit", is offered to no
account, `canEditSettlement()` answers false for every one, and the mode preference is not persisted, so no page state of
the proof set opens it) and `new/tabs/ResourcesTab.jsx` (no notice of its own: a comment only). The Realm's are in
`map/{WorldPulsePanel,HeraldAdjudication,GatheredAdjudication}.jsx`, shown on a realm's pulse error, counsel or decision,
which need a served realm. SO, as the chair allowed: a scratch harness (not committed) mounts the product's own
EditModeShell with the mode preference set, in the state every account would see, "The editor is closed" (its whole
refused panel, the notice in it), and the ClerkNote exactly as WorldPulsePanel mounts it ("The realm balked"; its sentence
sample words, the panel's being the server's). Today a429e8d954 beside Rebuilt 14ef686986, 1440 and 390:
`pictures/units/u4a-refusal-notice-{dossier,map}-{1440,390}.jpg`.

### UNIT 5, THE BADGE FAMILY (proposal item 7): BUILT at afecf2deae, for Badge, StateBadge and FounderBadge; Pill a STOP

WHAT: `primitives/Badge.jsx`, `primitives/StateBadge.jsx`, `primitives/FounderBadge.jsx`, each its own one place. Words in
one ink with a 1 px hairline of the same ink (`1px solid currentColor`), no ground, no corner (the radius lines go), 14 px
(`FS['14']`) at every size, at a desk and at a phone (the `chromeFontSize` helper and `useIsMobile` leave Badge and
FounderBadge), weight 700. THE TOKENS: the strong ink `var(--oc-ink-strong)` by default; `GOLD_TXT` (gold-800, theme.js)
for Badge's gold tone and the founder; `var(--oc-rubric)` for Badge's danger tone and StateBadge's `event_pending` (the
"Pending" word). The hairline is `currentColor`, so it follows its ink token wherever the paper lane moves it; no literal.
Badge's remove glyph "×" (icons off) 14 px; StateBadge's suffix in the same ink (its 0.7 dimming goes). Kept: each file's
family, padding, gap, letter-spacing, FounderBadge's capitals, every prop, role, title, aria-label and word.

PILL IS A STOP, NOTHING BUILT FOR IT: `primitives/Pill.jsx` takes its ground and ink from its callers (`bg`, `color`), and
one caller is `AvailableAtLaunchPill.jsx` (`bg={GOLD_SOFT} color={GOLD_TXT}`), so the one place that would redraw Pill
redraws "Available at launch", the build order's unit 3 (HELD for the owner), inside a launch button too (decided unchanged).
| Pill's caller | what it passes | what a redraw through Pill would change |
|---|---|---|
| `primitives/AvailableAtLaunchPill.jsx` (32 sites, 8 views and the shell) | GOLD_SOFT ground, GOLD_TXT ink | unit 3's face, held; and its face inside a launch button |
| `account/AccountTickets.jsx` (open / closed) | `#FBF5E6` / `#E0D0B0` swatch ground, GOLD_TXT / BODY ink | the ticket state's ground (its word stays) |
| `account/AccountMessagesSection.jsx` (2: the message's class) | GOLD_SOFT / CARD_HDR ground, GOLD_TXT / BODY ink | the class's ground (its word stays) |
RESUME: Pill is drawn with unit 3, when the owner gives unit 3 his word (or a ruling lets AvailableAtLaunchPill keep its own
face while Pill takes item 7's).

GUARD, written first: `tests/components/badgeFamilyDrawing.test.jsx`, the three parts rendered, every variant (Badge's 8
tones at sm and md and removable; StateBadge's 6 kinds at sm and md with a suffix; FounderBadge's 3 sizes), at a desk and
at a phone: no run under 14 px; no ground, no corner, no dimming on any element; the box `1px solid` in its own ink
(`currentColor`), the ink the variant's token, weight 700. At the base: 6 failed | 0 passed, each at the size arm (Badge
10 px at a desk, 12 at a phone; StateBadge 9 at both; FounderBadge 9 at a desk, 12 at a phone). At afecf2deae: 6 passed.
PLANTS (each on a copy of the tip's file, restored): a tinted ground in Badge, a corner in FounderBadge, the suffix dimmed
in StateBadge, danger in the strong ink, a literal hex hairline in StateBadge: each 2 failed | 4 passed (its part, at both
widths). The first draft read the hairline as `1px solid currentcolor`; jsdom serialises it `1px solid` (a border with no
colour of its own is currentColor): the guard takes either spelling and refuses any named colour, and was run again at
the base (the same 6 red).

THE WORDS AND THE ACTS, UNCHANGED, BY THE PINS UNEDITED (PART 1's rows: Badge 3, StateBadge 3, FounderBadge 4, Pill 1):
`tests/components/designPrimitives.test.jsx` 10 / 10, `tests/ui/a11y.audit.test.jsx` 14 / 14, `tests/ui/mobile.smoke.test.jsx`
9 / 9, `tests/lint/lucideTotality.test.js` 12 / 12, base and tip. NO PIN WAS EDITED: none reads a drawing.

| reader's check | base 8abbf51f6e | unit 5 afecf2deae |
|---|---|---|
| Badge | 10 px (12 at 390), 800, eight tinted grounds and inks, BORDER hairline, 8 px corner | 14 px, 700, no ground, strong / gold-800 / rubric ink and its hairline, square |
| StateBadge | 9 px (sm) / 11 (md), 800, six hex grounds (canon a dark green chip), 4 px corner, suffix at 0.7 | 14 px, 700, no ground, strong ink ("Pending" rubric) and its hairline, square, suffix one ink |
| FounderBadge | 9 / 10 / 12 px (12 floor at 390), 700, a gradient ground, gold hairline, INK words, 3 to 5 px corner | 14 px, 700, no ground, gold-800 words and hairline, square |

GATES, by name, base 8abbf51f6e beside the unit: `negativeAssertionAnchor.walker` 9 / 9; `sovereigntyLightingContract.walker`
1 failed | 33 / the same (the base's red); `sovereigntyKindPools.walker` 53 / 53; `contrast.test.js` 78 / 78 (its Badge
pairs read tokens, untouched); `pageClashCensus.walker` 4 / 4; `deepCraftKillList` 4 / 4 and `rawColorLiteral` 18 / 18 with
their ceilings lowered (below); `publicChromeFloor.census` 1 failed | 11 at both (unit 4's ClerkNote row alone; no badge
is on its roster); `phoneChromeFloor.census` 1 failed | 8 at the base, 3 failed | 6 at the unit (below).

CEILINGS LOWERED IN THE UNIT'S COMMIT (the joiner sets the sum):
| ceiling | base | tip | difference |
|---|---|---|---|
| `deepCraftKillList` borderRadius | 77 | 74 | -3 (Badge, StateBadge, FounderBadge) |
| `deepCraftKillList` rgbaLiterals | 157 | 155 | -2 (StateBadge's narrated and raw lines) |
| `deepCraftKillList` tintedCallouts | 160 | 152 | -8 (Badge's two import lines and six tone lines) |
| `deepCraftKillList` boxShadow | 59 | 59 | 0 |
| `rawColorLiteral` BUDGET | 1193 | 1179 | -14 (StateBadge's six kinds' hex) |
(`tools/ceilings.mjs`: the three files read 0 in every column at the tip; Pill still 1 radius.)

THE PHONE CENSUS'S ROWS THAT MOVE, OLD BESIDE NEW, RE-RECORDED BY NOBODY (THE OWNER'S). Badge.jsx and FounderBadge.jsx
each held two written rulings ("phone-floor: floored at the read below") over their `chromeFontSize` reads; the reads and
the rulings go with the floor (14 is the floor itself). Measured at the base and at the unit (rows already red at the base,
unit 4's, are unchanged and not repeated here):
| `phoneChromeFloor.census` | recorded | base | unit |
|---|---|---|---|
| ROUTE_BASELINE /account ruled | 5 | 5 | 1 |
| /compendium ruled | 3 | 3 | 1 |
| /create ruled | 5 | 5 | 3 |
| /gallery ruled | 4 | 4 | 2 |
| /home ruled | 4 | 4 | 2 |
| /map ruled | 3 | 3 | 1 |
| /pricing ruled | 3 | 3 | 1 |
| /realm ruled | 3 | 3 | 1 |
| /screen ruled | 3 | 3 | 1 |
| /settlements ruled | 4 | 4 | 2 |
| RULINGS `primitives/Badge.jsx` | 2 | 2 | 0 (the row would go) |
| RULINGS `primitives/FounderBadge.jsx` | 2 | 2 | 0 (the row would go) |
| "the walk is live": sub-floor sizes judged, floor 2000 | >= 2000 | 2000 or more (green) | 1999 (red: four reads fewer) |

THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs`, builds of two scratch worktrees), 150 page-widths. BASE BESIDE BASE
(the noise): `create@1440` 4440 px and one text line, `create-made@1440` 22 px, `account-support@1440` 781232 px (masked
12936). BASE BESIDE TIP: `create-made@1440` 22 and `account-support@1440` 781232, the noise's figures exactly; and MOVED, by
the badges alone: `landing@1440` 2000616 px, the height 9074 to 9077 (the specimen town's "Draft" and "Population 82",
y 1650 down, the page below shifted 3 px); `pricing@1440` 1206 px (x 449..534, y 1121..1142, the founder charter's
"Founder"); `pricing@390` 1552 px (x 253..338, y 2154..2175, the same). Every other page-width equal to the pixel. TEXT AND
WORDS EQUAL on all 150. No dossier page of the set shows a badge (`create-made`, `public-frame`, `party-link`,
`gallery-report`, `moment-card`, `library` equal); the dossier's StateBadge (narrated / raw, `SettlementDetail.jsx`) shows on a
saved settlement's page, which the set does not reach. The landing at 390 shows no badge. FIRST PAINT: the blocking sheet
`index-CgM5Al90.css` 19742 bytes and `index.html` 8309 at both; no rule in `src/index.css`.

CONTRAST, each badge's ink on the ground it stands on (WCAG; the ground read from the tip's own pictures where a badge is
shown, the commonest colour inside its box; the house's grounds by token beside):
| ground | strong #2C2210 | gold-800 #6A511F | rubric #8B2E2E |
|---|---|---|---|
| pricing's charter row, read #F7F0E4 (the Founder, 1440 and 390) | 13.80 | 6.60 | 7.33 |
| the landing's specimen card, read #FFFBF5 (Draft, Population) | 15.16 | 7.25 | 8.06 |
| CARD #FFFBF5 / CARD_ALT #FAF6EF | 15.16 / 14.51 | 7.25 / 6.94 | 8.06 / 7.71 |
| the paper `--sem-page-bg` #FBF5E6 | 14.37 | 6.87 | 7.64 |
| the parchment card step #F4EAD0 | 13.05 | 6.24 | 6.93 |
| THE COMING PAPER #EADDBA (another lane's) | 11.58 | 5.53 | 6.15 |
THE LOWEST: on a real page, 6.60 (gold-800 "Founder" on pricing); by token, 5.53 (gold-800 on the coming paper). No badge's
site stands on a dark ground: the landing's badges stand on its light specimen card, the Library's and Gallery's filter
count in a plain or gold-soft button face (PLAUSIBLE, by reading the sites; not shown on a page of the set).

PICTURES (pushed alone, ef59df8e5e): `pictures/units/u5-badges-{landing-1440,pricing-1440,pricing-390}.jpg` cut from the
proof's own pictures (`tools/pair.py`), and `u5-badges-every-variant-{1440,390}.jpg` (every variant of the three parts on the
paper and on a card, a scratch harness of the product's own parts, not committed), Today 8abbf51f6e beside Rebuilt
afecf2deae; README lines in `pictures/units/README.md`.

FOR THE OWNER (wave 8): every badge (the "Draft" and population tags on the landing's specimen, the "Founder" mark, the
dossier's "Narrated" / "Raw", the counts on a filter, the Surveyor's labels) loses its coloured fill and rounded corners
and gains a thin square line in its own ink; its words grow from 9 to 12 px to 14. Most badges now share the one dark
ink; gold stays gold-brown, "danger" and "Pending" are red; the others (green success, blue info, amber warning, the slate
"ai" register, canon's dark green chip, narrated's violet) are told by their words alone. The words, and when a badge
shows, are exactly as before.

FOR THE OWNER'S SIGNING: the badges' 14 px; THE FOLD OF THE BADGES' HUES into the one dark ink (proposal item 7 as written;
NOTE: the slate "ai" tone folds with them, the register the proposal keeps the owner's for the button, item 5); the
phone census's rows above, held by `phoneChromeFloor.census`, re-recorded by nobody; Pill (above), with unit 3.

### THE BUILD ORDER, AS SHARED CONTROLS 5 LEAVES IT

| # | unit | state |
|---|---|---|
| 1, 2 | the help mark | BUILT (seat 3) |
| 4 | the refusal notice | BUILT at 5986e1a024 (seat 4); its dossier and Realm pictures 8abbf51f6e (seat 5) |
| 5 | the badge family | BUILT at afecf2deae for Badge, StateBadge, FounderBadge (seat 5); PILL a STOP, with unit 3 |
| 6 | segmented and the phone's tabs (proposal 8) | BUILT at 05894fbe1f and 5053d7f3ff (seat 6); see SHARED CONTROLS 6 |
| 3, 13, 11's tinted fold | HELD for the owner's word | |
| 12 | waits for the sign-in lane | |
| 7 to 11 | a later seat's | |

RESUME PLAN FOR UNIT 6 (from this STATE alone): `primitives/Segmented.jsx` (PART 3's ceilings: borderRadius 2, boxShadow 1;
PART 1: 6 views and the shell, 11 sites, 3 pins; 13 / 12 px, a 999 px corner, a shadow on the chosen face) and
`primitives/MobileTabStrip.jsx` (hex 3; generate, settlements, account, gallery; 2 pins; 12 px, GOLD_DEEP, opacity for its
disabled tab). Guard first, red at the base (`badgeFamilyDrawing.test.jsx`'s pattern): no corner, no shadow, no run under 14
px; chosen told by weight 800, the deepest ink and a 2 px deepest-ink rule under, unchosen weight 600 secondary ink
(proposal 4), the hairline box in an ink token. Pins re-pointed only where one reads a drawing. Ceilings lowered in the
commit (base, tip, difference). Proof as above (two scratch worktrees at the base and the unit, `proofPages.mjs` build and
take, base twice; a scratch copy of the tool may add a probe). BY A BROWSER, base beside unit: the keyboard (arrow keys,
tab order, `aria-pressed` / `aria-selected` spoken) equal; on a phone every tab at least 44 px to the touch, as many shown
without scrolling as at the base. A golden or stored picture that moves: STOP for that file with its diff's size.

SHARED CONTROLS 5 STOP <unit 6>: units 4a and 5 (Badge, StateBadge, FounderBadge) built; Pill a STOP with unit 3; unit 6
left whole for the next seat (the seat's context would not carry its proofs and its browser checks).

## SHARED CONTROLS 6

d2e2fa2e93296fd8a8bb3b42c2c6bd67b289d346 (the lane's tip as the seat took it; local HEAD was 5796fe346, fast-forwarded to it)

Seat: SHARED CONTROLS 6 of the seventeenth chair, 2026-12-09. Unit: 6 (the segmented control and the phone's tabs).

THE CHAIR'S RULINGS ON THIS SEAT (recorded): (a) no seat re-records a row of the phone census; (b) where a shared part
reaches a dossier page or a page of the Realm, that page goes to the owner old beside new before the lane joins; (c) one
drawing must stand across the site: the seat reads the Create lane's Basic / Advanced switch and reports, builds item 8
as proposed, changes no file of the Create lane; the chair rules which drawing stands.

### RULING (c), WHAT WAS FOUND (sent to the chair before the build)

On `lane/site-page-create-2026-12-08` at fe06914c, Create's Basic / Advanced switch is NOT the shared Segmented:
`generate/ChangeModeBar.jsx` there drops the Segmented import and draws two Buttons in its own `role="group"`
"Generation mode" with `aria-pressed`, styled by its own `generate/crChip.js`. ITS DRAWING: square, 44 px high, 14 px;
unchosen the button's plain face (`--oc-btn-fill`, `--oc-btn-border`, `--oc-btn-ink`, 600); chosen a FILLED box, ground
`--oc-ink-strong`, letters `--sem-page-bg`, 800. THIS LANE'S (item 8, chosen as in 4): no ground, the deepest ink, 800,
a 2 px deepest-ink rule under; unchosen the secondary ink, 600. Both square and 14 px; they differ in how "chosen" is
told. On THIS lane's base, ChangeModeBar still draws through Segmented, so Create's switch here takes item 8 (pictured,
`u6-segmented-create-mode-*`). THE CHAIR RULES which drawing stands.

### UNIT 6, THE SEGMENTED CONTROL AND THE PHONE'S TABS (proposal item 8): BUILT at 05894fbe1f, tabs' padding 5053d7f3ff

WHAT: `primitives/Segmented.jsx` and `primitives/MobileTabStrip.jsx`, each its own one place.
SEGMENTED: square (its two 999 px corners go), the group a hairline box `1px solid var(--oc-ink-hairline)` (the same
#C8B89A as BORDER, now the ink token), no ground (the group's CARD_ALT and the chosen option's CARD go), no shadow (the
chosen option's ELEV[1] goes), 14 px (`FS['14']`) at both sizes (were 13 md, 12 sm). Chosen: `--oc-ink-deepest`, 800, a 2
px rule under in the same ink; unchosen: `--oc-ink-secondary`, 600, the rule transparent (written as the bottom border's
three longhands beside `borderTop/Left/Right: none`, so React sees no shorthand collision when the choice moves).
THE TABS: no ground of their own (the strip's CARD_HDR band and the lit tab's CARD go), the row's one hairline in
`--oc-ink-hairline`, 14 px (were 12). The lit tab: `--oc-ink-deepest`, 800, its 2 px rule in the deepest ink (was
GOLD_DEEP words, a GOLD rule); the rest `--oc-ink-secondary`, 600 (was MUTED). The launch skin and the crisis mark keep
their decided faces whole (only their size moves to 14). The edge cue's fade comes from the page's paper
(`--sem-page-bg`, was CARD_HDR). Side padding 8 px (SP.sm, was 12): at 14 px with 12 a side, Account's strip at 390 showed
3 tabs before scrolling where the base showed 4 (the probe: 62+69+94+79 = 304 px fitted at the base, 68+77+106+88 = 339
did not); at 8 a side, 4 show. Kept: every prop, role, `aria-pressed` / `aria-selected`, roving tab index, arrow / Home /
End, the 44 px floor at a phone (Segmented's `useIsMobile` idiom and the tabs' `minHeight: 44`), every word.
NO DISABLED STATE EXISTS in either part (no prop, no opacity in either file; the census's "opacity" mark for the tabs is
its tool's reading, not found in the source).

GUARD, written first: `tests/components/segmentedTabsDrawing.test.jsx`, both parts rendered at a desk and at a phone
(Segmented sm and md, three options, one chosen; the tabs with a plain, a launch and a crisis tab, each chosen in turn): no
ground (computed AND inline: jsdom's computed ground drops a `var()`, the inline keeps it), square, no shadow, nothing
dimmed, no run under 14 px; the group's box `1px solid var(--oc-ink-hairline)`, the strip's rule the same; chosen and
unchosen as item 4 states (ink, weight, the 2 px rule read as the shorthand or its longhands). At the base d2e2fa2e93: 4
failed | 0 passed (each at the ground arm). At the unit: 4 passed. PLANTS (each on a copy, restored): a ground on
Segmented's chosen option; a ground on the lit tab; a corner on the group; Segmented sm at 12 px; the lit tab in gold ink;
a shadow on the lit tab; the strip's band back: each 2 failed | 2 passed. The first draft's ground arm read the computed
ground alone and the first plant passed it; the inline read was added and the guard run again at the base (the same 4 red).

THE WORDS AND THE ACTS, UNCHANGED, BY THE PINS UNEDITED: `foundationPrimitives` 7 / 7, `mobilePrimitives` 12 / 12,
`mobileTapFloor` 12 / 12, `dossierTabStripTone` 2 / 2, `galleryPage` 6 / 6, `libraryMobile` 5 / 5, `surveyorDoor` 45 / 45,
`tableLedgerPanel` 12 / 12, `lucideTotality` 12 / 12, `instantWorldMagicQuestion` 12 / 12. NO PIN WAS EDITED.
`dossierTabStripTone` reads the launch tab's rule through `style.borderBottom`, so the tabs keep the shorthand (a longhand
draft reddened it with the launch face unchanged; the draft was dropped, not the pin).

| reader's check | base d2e2fa2e93 | unit 5053d7f3ff |
|---|---|---|
| Segmented, the group | CARD_ALT ground, BORDER hairline, 999 px corner | no ground, `--oc-ink-hairline` hairline, square |
| Segmented, chosen | CARD ground and ELEV[1] shadow, `--oc-btn-ink`, 800, 13 px (12 sm), 999 px corner | no ground, no shadow, `--oc-ink-deepest`, 800, 14 px, a 2 px deepest-ink rule under, square |
| Segmented, unchosen | no ground, `--oc-ink-secondary`, 600, 13 / 12 px | the same ink and weight, 14 px, a transparent 2 px rule |
| the tabs, the strip | CARD_HDR band, BORDER rule under | no ground, `--oc-ink-hairline` rule under |
| the tabs, lit | CARD ground, GOLD_DEEP, 800, 12 px, a GOLD rule | no ground, `--oc-ink-deepest`, 800, 14 px, a deepest-ink rule |
| the tabs, idle | MUTED, 600, 12 px | `--oc-ink-secondary`, 600, 14 px |
| the tabs, launch / crisis | decided faces, 12 px | the same faces, 14 px |
| keyboard focus | the product's ring | the same ring (pictured) |

GATES, by name, base d2e2fa2e93 beside the unit: `negativeAssertionAnchor.walker` 9 / 9; `sovereigntyLightingContract.walker`
1 failed | 33 at both (the base's red); `sovereigntyKindPools.walker` 53 / 53; `contrast.test.js` 78 / 78;
`pageClashCensus.walker` 4 / 4; `deepCraftKillList` 4 / 4 and `rawColorLiteral` 18 / 18 with the ceilings below;
`publicChromeFloor.census` 1 failed | 11 at both, its failure text identical; `phoneChromeFloor.census` 3 failed | 6 at both,
its failure text identical line for line. The push hook's three gates passed on 05894fbe1f, 5053d7f3ff and 38765e865d.

CEILINGS LOWERED IN THE UNIT'S COMMIT (the joiner sets the sum):
| ceiling | base | tip | difference |
|---|---|---|---|
| `deepCraftKillList` borderRadius | 74 | 72 | -2 (Segmented's group and option) |
| `deepCraftKillList` boxShadow | 59 | 58 | -1 (Segmented's chosen lift) |
| `deepCraftKillList` rgbaLiterals / tintedCallouts | 155 / 152 | 155 / 152 | 0 |
| `rawColorLiteral` BUDGET | 1179 | 1179 | 0 (the tabs' 3 hex are the crisis mark's, a decided face, kept) |
(`tools/ceilings.mjs` at the tip: Segmented 0 in every column; MobileTabStrip 0 but hexLiterals 3, the crisis mark.)

THE PHONE CENSUS'S ROWS THAT MOVE: NONE. The tabs' 12 px was `FS.sm`, never a `chromeFontSize` read; no ruling sits in
either file; the census's failures are the same text at the base and the unit.

THE PROOF (`rebuild-guard/tools/proofPages.mjs`, two scratch worktrees, builds of d2e2fa2e93 and 5053d7f3ff), 150
page-widths. A scratch copy of the tool (never committed) added a probe after each page's picture and text: every
`role=group` of `aria-pressed` buttons and every `role=tablist`, drawn and spoken (`ariaSnapshot`), an 80-press Tab walk,
the arrow keys in each tab list, and a clip of each control at rest and under keyboard focus. BASE BESIDE BASE (the
noise): `create@1440` 4440 px and one text line; nothing else. BASE BESIDE TIP: 28 page-widths differ, every one by these
two parts; TEXT AND WORDS EQUAL ON ALL 150 (create@1440's one line is the noise's own line). MOVED: `gallery@1440` 558763
px and `gallery-empty@1440` 241930 px, the height 1587 to 1590 (the switch 32 to 35 px at a desk; the page below shifted 3
px); `gallery@390` 13909, `gallery-empty@390` 13909, `gallery-maps` 25808 / 13839, `gallery-campaigns` 25860 / 13887 (1440 /
390); `screen` 26975 / 9653; `create-basic` 5031 / 6919, `create-advanced` 5055 / 6942 (Create's mode switch); the Account
strip at 390 on `account-profile`, `-security`, `-subscription`, `-messages` 14356 each, `-support`, `-data` 14352,
`-preferences`, `-ai` 14358; THE DOSSIER at 390: `create-made` 12828, `moment-card` 12828, `public-frame` 11462,
`gallery-report` 11462, `party-link` 11452. At 1440 the dossier draws its own desk strip (`DossierTabStrip`, not this
unit), equal to the pixel. No page of the set shows the switch on the Realm (`realm`, `surveyor` probed: no segmented
group visible); the census's realm site is the Surveyor's "Construction scope" (`surveyor/ConstructionPanel.jsx`, shown
only with a realm open). An earlier unit run (at 05894fbe1f) had `account-messages@390` gain one text line, the strip's
edge cue "‹" (decorative, aria-hidden) as the wider tabs scrolled; at 5053d7f3ff it is equal.

BY A BROWSER, base beside unit (the probe, every page of the set): SPOKEN (`ariaSnapshot` of every control: role, name,
pressed / selected) equal on all 150; ARROW KEYS (Right, Right, End, Home, Left in every visible tab list, the focused
tab and its `aria-selected` after each) equal on all 150; TAB ORDER: the 80-press walk is a window of one cycle whose
start and wrap move with the page's scroll (base beside base differed on 44 pages, a "Scroll to top" button and the wrap);
on the 7 pages where base and unit differ, each is the same sequence shifted (contained or overlapping), no control's
place moved. ON A PHONE: every tab 44 px high or more (Account and the dossier: 44 at both; the narrowest 47 px wide, was
51), Segmented's options 44 at 390; TABS SHOWN WITHOUT SCROLLING: Account 4 of 7 at both (`account-ai`, whose lit tab is
scrolled in, 3 at the base, 4 at the unit; `account-preferences` 3 at both), the dossier's 3 of 3 and 2 of 2 at both.

CONTRAST, each state's ink on the ground it stands on (WCAG; the ground the probe read under each control):
| ground | deepest #1B1408 (chosen) | secondary #6B5340 (unchosen) | base's chosen tab, GOLD_DEEP #8C6F32 |
|---|---|---|---|
| Account, Gallery, the DM screen, read #F7F0E4 (1440 and 390) | 16.12 | 6.31 | 4.18 |
| Create's mode switch, read #FAF4E8 | 16.67 | 6.53 | 4.32 |
| the dossier's strip at 390, read #FFFBF5 | 17.71 | 6.94 | 4.59 |
| the paper `--sem-page-bg` #FBF5E6 | 16.78 | 6.57 | 4.35 |
| the parchment card step #F4EAD0 | 15.24 | 5.97 | 3.95 |
| THE COMING PAPER #EADDBA (another lane's) | 13.52 | 5.30 | 3.51 |
THE LOWEST: on a real page, 6.31 (an unchosen option or tab on #F7F0E4); by token, 5.30 (secondary on the coming paper). Of the
Segmented sites off the set's pages, six files were read by their source for a dark ground (ConstructionPanel,
SurveyorWorkshop, InterviewPanel, TableLedgerPanel, AdminAnalyticsPanel, InstantWorldEntry): none names a field or dark
ground (PLAUSIBLE: by reading, not measured); LibraryToolbar and ManageGallery were not read. The launch and crisis faces are unchanged and not re-measured.

PICTURES (pushed alone, 38765e865d): `pictures/units/u6-segmented-{gallery,create-mode,screen}-{1440,390}.jpg`,
`u6-tabs-account-390.jpg`, `u6-tabs-account-scrolled-390.jpg`, THE DOSSIER `u6-tabs-dossier-{create-made,public-frame}-390.jpg`,
and `u6-segmented-every-state.jpg`, `u6-tabs-every-state.jpg` (at rest and keyboard focus, Today beside Rebuilt, from the
proof's run); README lines in `pictures/units/README.md`. NOT PICTURED: the Realm's switch (above), a picture owed.

FOR THE OWNER (wave 8): the round "pill" switches (the Gallery's Settlements / Maps / Campaigns, Create's Basic / Advanced,
the DM screen's audience, the Library's and the Surveyor's lenses) become a square thin-lined box with no fill and no
shadow; the chosen word is the darkest and heaviest with a dark line under it; the words grow from 12 or 13 px to 14. On a
phone, the tab rows (Account's sections, the dossier's tabs) lose their pale band and the gold lit tab: the lit tab is the
darkest ink with a dark line, the rest a brown; words 12 to 14 px; as many tabs show at once as before. The launch tabs'
regal face and the crisis tab's black-and-red face are unchanged. What each does, and what a screen reader says, is unchanged.

FOR THE OWNER'S SIGNING: the 14 px; the chosen face told by weight and a rule (and ruling (c)'s choice against Create's
filled box); the dossier's phone tabs (ruling (b), pictured).

### THE BUILD ORDER, AS SHARED CONTROLS 6 LEAVES IT

| # | unit | state |
|---|---|---|
| 1, 2 | the help mark | BUILT (seat 3) |
| 4 | the refusal notice | BUILT at 5986e1a024 (seat 4); its dossier and Realm pictures 8abbf51f6e (seat 5) |
| 5 | the badge family | BUILT at afecf2deae for Badge, StateBadge, FounderBadge (seat 5); PILL a STOP, with unit 3 |
| 6 | segmented and the phone's tabs | BUILT at 05894fbe1f and 5053d7f3ff, pictures 38765e865d (seat 6); the Realm's picture owed; ruling (c) the chair's |
| 3, 13, 11's tinted fold | HELD for the owner's word | |
| 12 | waits for the sign-in lane | |
| 7 to 11 | a later seat's | |

RESUME (from this STATE alone): (1) THE REALM'S PICTURE for unit 6: a scratch harness (not committed, as seat 5's 4a) mounts
`surveyor/ConstructionPanel.jsx` with a realm open, or Segmented exactly as it mounts it (`SCOPE_OPTIONS`, size sm,
"Construction scope"), at the base d2e2fa2e93 and at 5053d7f3ff, 1440 and 390, rest and focus; push alone. (2) When the
chair rules (c): if Create's filled box stands, Segmented's chosen face takes it here (the guard's `expectFace` re-pointed,
old beside new); if item 8 stands, it is the Create lane's to fold crChip. (3) The next unit by the build order.

### THE CHAIR'S RULING ON (c), RECEIVED AFTER THE CLOSE (queued 2026-12-09T03:11Z, read 03:59Z): NOT STARTED

ONE DRAWING FOR EACH KIND OF CONTROL, ACROSS THE SITE (T-57). A SWITCH (`aria-pressed`, one of several chosen: Segmented,
Create's mode switch) TELLS ITS CHOSEN SIDE BY THE FILLED BOX, as `generate/crChip.js` draws it on the Create lane: the
chosen side's ground `--oc-ink-strong`, its letters `--sem-page-bg` at 800; the others the button's plain face
(`--oc-btn-fill` ground, `--oc-btn-border` hairline, `--oc-btn-ink`) at 600; square; no gold. A TAB STRIP (MobileTabStrip)
tells its chosen tab by weight and the 2 px rule: THAT PART OF UNIT 6 STANDS as built. NOT THIS LANE'S: Create's own
switch (`ChangeModeBar`, `crChip`) is the Create form lane's file.

WHY NOT BUILT: the ruling reached this seat after its STOP, past its context line; by the seat's rule it is left whole.

RESUME PLAN FOR UNIT 6b (Segmented's chosen side, the filled box), from this STATE alone:
1. THE ONE PLACE FOR THE FACE: `crChip.js` is NOT on this lane (only on `lane/site-page-create-2026-12-08`), so the face
   cannot be imported from it here. Write the switch face as a shared constant beside the part (e.g.
   `primitives/switchFace.js`, exporting the chosen and unchosen tokens above), used by `Segmented.jsx`; the Create lane can
   later point `crChip.js` at it. Values read from crChip at fe06914c: chosen ground and hairline `var(--oc-ink-strong)`,
   letters `var(--sem-page-bg)`, 800; unchosen ground `var(--oc-btn-fill)`, hairline `var(--oc-btn-border)`, ink
   `var(--oc-btn-ink)`, 600; 14 px; square. DECIDE AND RECORD: whether each option carries its own 1 px hairline (crChip's
   chips do) and whether the group keeps its hairline box (crChip's group has none); the 2 px rule goes.
2. THE GUARD FIRST: `segmentedTabsDrawing.test.jsx`'s Segmented arm re-pointed (old beside new in the reader's table): chosen
   ground `var(--oc-ink-strong)`, letters `var(--sem-page-bg)`, 800; unchosen the plain face, 600; square, no shadow, 14 px;
   the `expectBare` "no ground" arm stays for the TABS only. Red at 38765e865d / f38edb9f47 (the weight-and-rule face). PLANTS:
   chosen told by weight alone (no ground) is RED; a gold ground; a corner; 12 px; a shadow.
3. CONTRAST by the `contrast` test BY NAME (`tests/design/contrast.test.js`): add or confirm the pair `--sem-page-bg` on
   `--oc-ink-strong` (#FBF5E6 on #2C2210: 14.37 by unit 5's table) and `--oc-btn-ink` on `--oc-btn-fill` (#2C2210 on
   #F4EAD0: 13.05).
4. CEILINGS: none expected to move (no radius, shadow, rgba or hex added); run `tools/ceilings.mjs` and the two gates.
5. THE PROOF as unit 6 (two scratch worktrees, base f38edb9f47 twice, then the tip; the probe copy is NOT committed, its
   source was `rebuild-guard/tools/proofPages.mjs` plus a probe block after the text read: control drawing, `ariaSnapshot`,
   an 80-press Tab walk, arrow keys, rest and focus clips). Every Segmented on a real page of the set: `gallery`,
   `gallery-empty`, `gallery-maps`, `gallery-campaigns`, `screen`, `create-basic`, `create-advanced` (1440 and 390).
6. PICTURES pushed alone, Today (f38edb9f47) beside Rebuilt, every Segmented page above, every state; THE REALM (owed from
   unit 6 too): a scratch harness mounting Segmented as `surveyor/ConstructionPanel.jsx` mounts it ("Construction scope",
   `SCOPE_OPTIONS`, size sm), today beside rebuilt, 1440 and 390. No Segmented stands on a dossier page of the set.
FOLDING CREATE'S SWITCH ONTO THE SHARED SEGMENTED (one line for a later seat): ChangeModeBar mounts `<Segmented
options={MODE_OPTIONS} value onChange={(id) => id !== value && onChangeMode(id)} ariaLabel="Generation mode" />` again, which
needs Segmented to carry the 44 px height at a desk too (crChip's `minHeight: 44`; Segmented floors 44 only at a phone) and
its `.cr-modes-group` layout, and `crChip.js` then serves only Create's other chips.

## SHARED CONTROLS 7

`git rev-parse HEAD` at the start: ce3652f8fb486a3c5268cbc87e51cd165cd26b13 (the local branch stood at 5796fe3466 and was
fast-forwarded to the lane's tip ce3652f8fb; nothing else in the tree). Seat 7 is this lane's one writer; it builds UNIT 6b
and nothing after it. Started 2026-12-09T04:13Z.

### UNIT 6b, SEGMENTED'S CHOSEN SIDE, THE FILLED BOX (the chair's ruling (c)): GUARD AND FACE BUILT (this commit)

THE FACE, READ FROM THE CREATE LANE'S TIP: `lane/site-page-create-2026-12-08` at 303794cb9b49e2343594dde35c3407b6e6ac6dc9,
`src/components/generate/crChip.js` and `ChangeModeBar.jsx` (and `src/styles/createForms.css`, which lays the group). The
face is THE SAME as the plan's step 1 quoted from fe06914c, nothing old beside new to say: chosen ground and hairline
`var(--oc-ink-strong)`, letters `var(--sem-page-bg)`, 800; unchosen ground `var(--oc-btn-fill)`, hairline
`var(--oc-btn-border)`, letters `var(--oc-btn-ink)`, 600; 14 px; square (`borderRadius: 0`). The chips are the shared
Button, so the ground rides `--sf-btn-bg` and the hover is the state floor's (`.sf-btn:hover`, a11y.css). The group
(`.sg .cr-modes-group`): `display: flex; gap: 0`, no box. Create's own padding (8px 16px), 44 px height and line height
1.2 are SIZES, not the face, and are not taken (the prompt: the height is not part of the face).

THE PLAN'S TWO OPEN CHOICES, AS RULED BY THE PROMPT: each option carries its own 1 px hairline; the group has no box of its
own (and no gap, as `.cr-modes-group`). The 2 px rule goes.

WHAT WAS BUILT. One place for the face: `src/components/primitives/switchFace.js` (new), `switchFace(chosen)` returns the
border, `--sf-btn-bg`, colour, 14 px and weight; it writes no corner (the browser's corner for a button is 0; the check
below reads it). `Segmented.jsx` spreads it on each option and adds the class `sf-btn` (the state floor, so its hover is
the shared Button's), drops its own transparent ground, its 2 px rule and its ink pair, and drops the group's box and gap.
ITS SIZES ARE KEPT TO THE PIXEL: the group's padding goes from 3 px to 4 px by 3 px, so its outer box is exactly as wide
and tall as before (old: 3 px padding + 1 px box a side, 2 px gaps; new: 4 px by 3 px padding, each option 1 px hairline
a side, no gap; old width 6 + options + 2n, new 6 + options + 2n; height the same); each option's 1 px top and bottom
hairline stands where the 2 px rule under stood, so each option is as tall as before. The letters sit 1 px higher in
each option (the hairline is 1 px over and 1 px under, where it was 0 over and 2 under). The Create lane may later point
`crChip.js` at `switchFace.js`; folding Create's switch onto Segmented stays the later seat's line above.

THE READER'S TABLE (every test added or edited):

| test | the guarantee BEFORE (word for word) | the guarantee AFTER (word for word) | at ce3652f8fb | at this tip |
|---|---|---|---|---|
| `tests/components/segmentedTabsDrawing.test.jsx`, the Segmented arm (desk and phone) | "Segmented draws the one drawing, at both sizes, chosen and unchosen": the group a hairline box `1px solid var(--oc-ink-hairline)`; each option no ground, chosen `var(--oc-ink-deepest)` 800 with `2px solid var(--oc-ink-deepest)` under, unchosen `var(--oc-ink-secondary)` 600 with `2px solid transparent` | "Segmented draws the switch (unit 6b): the filled box, at both sizes, chosen and unchosen": the group no box, no ground, gap 0, exactly one option pressed; each option carries `sf-btn`, no inline ground, `--sf-btn-bg` chosen `var(--oc-ink-strong)` / unchosen `var(--oc-btn-fill)`, border `1px solid` chosen `var(--oc-ink-strong)` / unchosen `var(--oc-btn-border)`, letters chosen `var(--sem-page-bg)` / unchosen `var(--oc-btn-ink)`, weight 800 / 600, 14 px, square, no shadow, not dimmed | RED, 2 of 4 (both Segmented arms: box `1px solid var(--oc-ink-hairline)`, gap `2px`) | GREEN 4 of 4 |
| same file, the MobileTabStrip arm | unchanged (weight and the 2 px rule) | unchanged; its header and helper comment now say it is the tab strip's face alone | green | green |
| `tests/design/contrast.test.js`, new describe "THE SWITCH'S FACE: the filled box and the plain face (WCAG AA 4.5:1)" | (none) | the tokens read from `organicVars.css` and `tokens.js` (`#2C2210`, `#FBF5E6`, `#F4EAD0`, `#2C2210`); `--sem-page-bg` on `--oc-ink-strong` >= 4.5; `--oc-btn-ink` on `--oc-btn-fill` >= 4.5; the hairline `--oc-btn-border` on the page >= 3 | green (pins the tokens only) | GREEN 80 of 80 |

THE PLANTS (each in the tree, the guard run by name, the file restored; sha256 of `switchFace.js` 63d70094af2a2619 and of
`Segmented.jsx` 29c6d534987a54df, before and after, equal):

| plant | where | the guard |
|---|---|---|
| chosen told by weight alone (no filled box: chosen ground the plain fill, letters the button ink) | switchFace.js | RED 2 of 4 |
| a gold ground on the chosen side (`var(--oc-gold)`) | switchFace.js | RED 2 of 4 |
| a corner (`borderRadius: 6`) | switchFace.js | RED 2 of 4 |
| 12 px | switchFace.js | RED 2 of 4 |
| a shadow | switchFace.js | RED 2 of 4 |
| the group's hairline box back | Segmented.jsx | RED 2 of 4 |

THE READERS, by name (every test that names Segmented or reads its file, the kill list, contrast, the phone census,
designPrimitives): 13 files, 213 of 216 green; the 3 red are `phoneChromeFloor.census` "every written ruling is
registered" (Badge.jsx and FounderBadge.jsx rows, unit 5's), the SAME 3 red at ce3652f8fb in a scratch worktree: not this
unit's, nothing re-recorded. `rawColorLiteral`, `lucideTotality`: 30 of 30. eslint on the four files: clean.

CONTRAST: the chosen side 14.37 to 1 (#FBF5E6 on #2C2210); the other sides 13.05 to 1 (#2C2210 on #F4EAD0). LOWEST TEXT
CONTRAST 13.05. The unchosen hairline as a boundary: 3.17 on the page (#A6863C on #FBF5E6), the shared Button's own.

CEILINGS (`tools/ceilings.mjs`, base ce3652f8fb beside this tip): EQUAL, every row; Segmented.jsx 0 0 0 0 0 at both;
`switchFace.js` holds none of the five patterns. Nothing rises, nothing falls.

THE ONE-DRAWING CHECK, BY A BROWSER (Chromium, 1440 x 900; a scratch harness, NOT committed, served by vite from a scratch
worktree: the shared Segmented of this tree at md and at sm, inside `.sg`, beside Create's mode switch as the Create lane's
tip 303794cb9b draws it, the shared Button handed `crChipStyle` from that tip's `crChip.js` in `.sg .cr-modes-group` with
that tip's `createForms.css`; options Basic and Advanced, Basic chosen; rest, the pointer over the option, keyboard focus by
Tab). Computed values read from both; every value below is the SAME on Segmented md, Segmented sm and Create's switch.

FOUND BY THE FIRST RUN, AND CURED: under keyboard focus Segmented's options took a 3 px corner (the site's focus rule,
`*:focus-visible { border-radius: 3px }` in `src/styles/a11y.css`), where Create's chips stay square (crChip writes
`borderRadius: 0`, which outranks the rule). So the face writes `borderRadius: 0` too (in `switchFace.js`, Segmented's own
place; Create's files untouched). It is not counted by any ceiling (the kill list's and `ceilings.mjs`'s pattern skips a
zero corner; ceilings equal again). The guard now reads the corner as written `0` (was: empty or 0): RED at 4f3f001871
(2 of 4, the corner empty), green at this tip. At ce3652f8fb the old Segmented also rounded 3 px under focus.

| state | side | ground | letters | weight | size | hairline (four sides) | corner | shadow | outline | group gap / box | Segmented md, sm and Create |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rest | chosen | rgb(44, 34, 16) | rgb(251, 245, 230) | 800 | 14px | 1px solid rgb(44, 34, 16) | 0px | none | none | 0px / none | EQUAL |
| rest | other | rgb(244, 234, 208) | rgb(44, 34, 16) | 600 | 14px | 1px solid rgb(166, 134, 60) | 0px | none | none | 0px / none | EQUAL |
| hover | chosen | color(srgb 0.1675 0.1289 0.0605) (the 8 % ink mix of the state floor) | rgb(251, 245, 230) | 800 | 14px | 1px solid rgb(44, 34, 16) | 0px | none | none | 0px / none | EQUAL |
| hover | other | color(srgb 0.8891 0.8505 0.7533) | rgb(44, 34, 16) | 600 | 14px | 1px solid rgb(166, 134, 60) | 0px | none | none | 0px / none | EQUAL |
| focus | chosen | rgb(44, 34, 16) | rgb(251, 245, 230) | 800 | 14px | 1px solid rgb(44, 34, 16) | 0px | none | 3px solid rgb(160, 118, 42), offset 2px | 0px / none | EQUAL |
| focus | other | rgb(244, 234, 208) | rgb(44, 34, 16) | 600 | 14px | 1px solid rgb(166, 134, 60) | 0px | none | 3px solid rgb(160, 118, 42), offset 2px | 0px / none | EQUAL |

The face (Nunito) is equal too. NOT EQUAL, AND NOT THE FACE (the prompt: the height is not part of it): each option's
height, Segmented md 35 px, sm 31 px (both as at ce3652f8fb: the base read md 35 too), Create's chip 44 px; and the
padding. AT CE3652F8FB (the same harness on the base): Segmented's chosen side was told by weight and the 2 px rule
(no ground, rgb(27, 20, 8) letters, a 2 px rule under, the group a 1 px box with 2 px gaps), unlike Create's in every
row above.

PICTURES, FIRST AND ALONE: d322de692a (`pictures/units/u6b-switch-realm-construction-scope-{1440,390}.jpg`, the harness
mounting Segmented as `surveyor/ConstructionPanel.jsx` mounts it, rest and keyboard focus; `u6b-switch-dm-screen-{1440,390}.jpg`,
the proof tool's `screen` page); Today ce3652f8fb beside Rebuilt f245263c10; the README in `pictures/units/README.md` says
which pane is which tree. Sent to the chair at once. The tip build was made in a scratch worktree whose HEAD reads
4f3f001871 and whose `src/` is f245263c10's byte for byte (`diff -rq` empty; the two files of f245263c10 copied in).

SPOKEN, BY A BROWSER (the harness, base ce3652f8fb beside tip; `ariaSnapshot` of every group, an 8-press Tab walk):
EQUAL in both views. The tip says: group "Construction scope": button "Settlement" [pressed], button "Realm"; group
"Segmented md" / "Segmented sm" / "Create switch": button "Basic" [pressed], button "Advanced". Tab order unchanged. The
DM screen's printed text: equal at 1440 and at 390.

THE PROOF (`rebuild-guard/tools/proofPages.mjs`, unmodified; no probe copy this time, the spoken check above stands for
it), builds of ce3652f8fb and of f245263c10's `src` (scratch worktrees), 13 pages at 1440 and 390 = 26 page-widths: the
plan's seven (`gallery`, `gallery-empty`, `gallery-maps`, `gallery-campaigns`, `screen`, `create-basic`, `create-advanced`)
and, as controls, the set's pages for every other file that imports Segmented (`library`, `library-empty`, `library-anon`
for LibraryToolbar; `realm`, `surveyor` for the Surveyor's two; `admin-refusal` for AdminAnalyticsPanel). NARROWED, AND
WHY: a take of the whole set ran at about 50 minutes (150 page-widths), three takes 2.5 hours under a usage window that
may cut the seat; this unit changes only `Segmented.jsx` and the new `switchFace.js`, which nothing else imports (`grep`
of `src/`: 11 importers of Segmented, `switchFace` only by Segmented), and no stylesheet; seat 6's full-set probe found
Segmented on no page of the set outside the seven. A page outside them that does not render Segmented cannot move by this
change; the full set was NOT taken, and a joiner who wants it runs the full take.
BASE BESIDE BASE (the noise): 0 of 26 differ. BASE BESIDE TIP: 14 differ, EXACTLY THE SEVEN PAGES AT BOTH WIDTHS; the
other six pages equal to the pixel at both widths. TEXT AND WORDS EQUAL ON ALL 26. Every moved page keeps its height, and
every changed pixel lies inside the switch's own box:

| page | 1440: pixels, box of change | 390: pixels, box of change |
|---|---|---|
| create-basic | 5069, (191,152)-(348,191) | 7058, (83,102)-(240,154) |
| create-advanced | 5069, same box | 7058, same box |
| screen | 7568, (1096,143)-(1304,186) | 9404, (28,141)-(236,193) |
| gallery-empty | 10824, (136,240)-(432,283) | 13452, (28,274)-(324,326) |
| gallery | 10824, same | 13452, same |
| gallery-maps | 10787, (136,240)-(431,283) | 13406, (28,274)-(323,326) |
| gallery-campaigns | 10824, (136,240)-(432,283) | 13452, (28,274)-(324,326) |

(One earlier take of `screen` alone showed 210 px in the header's account plate at 390; the full runs show the plate
masked and equal: noise, not this unit.)

PICTURES, THE REST: 8d10505171 (`u6b-switch-{gallery,gallery-empty,gallery-maps,gallery-campaigns,create-basic,
create-advanced}-{1440,390}.jpg` and `u6b-switch-every-state.jpg`), Today ce3652f8fb beside Rebuilt f245263c10, README
updated. With d322de692a, every page that shows a Segmented, and the Realm's.

UNIT 6b, SUMMED: every page-width that moved: the 14 above (the seven pages at both widths), inside the switch alone.
CEILINGS: equal at base and tip, none moved. LOWEST CONTRAST: 13.05 to 1 (the unchosen letters on the button's fill).
GATES: the three in each push's hook (five pushes, all passed). FOR THE OWNER'S SIGNING: nothing (no pin re-recorded, no
ceiling raised). STOPS: none reached. LEFT FOR THE CREATE LANE (not this seat's): pointing `crChip.js` at
`primitives/switchFace.js`, and the fold of Create's switch onto Segmented (the line above). The census's 3 red rows
(Badge, FounderBadge) stand as at ce3652f8fb, unit 5's.

SHARED CONTROLS 7 BUILT (the sha of the commit carrying this line; the close line goes to the chair).
