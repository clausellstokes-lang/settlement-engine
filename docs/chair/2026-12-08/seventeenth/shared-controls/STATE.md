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
