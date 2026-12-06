# DOORS 2 — state (opened 2026-12-06 21:30 UTC)

- Seat: DOORS 2, a builder of the sixteenth chair, taking over from DOORS 1. Branch `lane/doors-2026-12-06`. HEAD at seating 1cdf61283be4c006ddfda19b86e7abfecc80a4c4 (holds 1cdf61283b, CONFIRMED). Opened 2026-12-06 21:30 UTC.

# DOORS 1 — state (written 2026-12-06 21:15 UTC)

- Seat: DOORS 1, a builder of the sixteenth chair. Branch `lane/doors-2026-12-06`, cut from the release join at d7cff3c6d4 (HEAD at seating d7cff3c6d42001225b5b8ef65e509c53fc7e77fc, CONFIRMED). Seated 2026-12-06 20:49 UTC.

## PART 1, THE DOORS — BUILT
| door | registry name | mount (asks `doorClosed`) | what stands in the page's place |
|---|---|---|---|
| D1 the map | `realm` | `src/AppViews.jsx` (views `realm`, `map`, every width) | the door, in the page frame; neither `WorldMap` nor `RealmPhoneNotice` is imported. `src/App.jsx :: handleNavClick`'s `map_clicked` pitch asks it too |
| D2 custom content | `custom-content` | `src/components/CompendiumPanel.jsx` (section `custom`, desk and phone) | the door in place of the search, the manager, the phone's gate and its read-only list; the page's Back and header stay |
| D3 share maps | `share-maps` | `src/components/GalleryPage.jsx` (Maps tab body) | the door; `GalleryMaps` never mounts, its fetchers never run |
| D4 share campaign | `share-campaign` | `GalleryPage.jsx` (Campaigns tab body; the party-link branch) + `src/hooks/useGalleryPageState.js` | the door; `GalleryCampaigns`/`CampaignPlayerView` never mount; the hook keeps only the fact that the address is a campaign |
- Registry `src/lib/underDevelopment.js` (a leaf, code only; the owner's order verbatim in its header); door `src/components/UnderDevelopment.jsx` (the two words from copy key `doors.underDevelopment`; one swappable `DoorLettering` child; lazy in AppViews). No closed feature's file was edited.
- The world map's workspace (`WorldMap` → `MapOverlay`) is mounted from AppViews only (CONFIRMED by search). Realm parts mounted on open pages (not the workspace): `map/PantheonPanel` (dossier Faith tab, lazy), `map/ChroniclersLetterPanel` (DM screen), `map/RealmEntityContext` (dossier) — not doored; for the chair.
- THE GROUND: the door stands on one plain panel of the theme's darkest ground (INK #1B1408) with the gold (GOLD #C9A24C) on all four. By arithmetic, gold on the light parchment grounds is about 2.2 to 1 and on INK about 7.6 to 1: PLAUSIBLE — the in-browser measurement was NOT done (below).
- CHUNKS: the Realm's chunk is lazy and not fetched behind the door (CONFIRMED in jsdom: the import is not called). `GalleryMaps`, `GalleryCampaigns`, `CampaignPlayerView` and `CustomContent` are STATIC imports of the Gallery and Compendium chunks today, so their code rides those page chunks (no separate chunk exists to request); never mounted, no fetcher called. A lazy split behind the door is offered to the chair, not built.

### Tests (new): `tests/components/underDevelopmentDoors.test.jsx` (24), `tests/components/doorMounts.walker.test.js` (11), `tests/components/realmDoorPitch.test.jsx` (2); the one helper `tests/helpers/openDoors.js`; the walker's manifest row (rationale) in `scripts/mutation-coverage-manifest.json`.
RED-FIRST PLANTS (each planted, the arm run, the file restored by sha256 — CONFIRMED):
| plant | fault | red |
|---|---|---|
| D-1 | AppViews realm branch without the door | walker 2, doors D1 4 |
| D-2 | App's pitch unguarded | walker 1, pitch 1 |
| D-3 | Compendium custom branch without the door | walker 2, doors D2 2 |
| D-4 | Maps tab without the door | walker 2, doors D3 2 |
| D-5 | Campaigns tab without the door | doors D4 tab 2 |
| D-6 | party-link branch without the door | doors D4 link 2 |
| D-7 | the hook keeps the campaign's answer | walker 1 |
| D-8 | the door says one sentence more | door itself 1 |
| D-9 | the registry reads a global | walker 1 |
| D-10 | the helper fails to open | the open-door arms 11 |

### Re-cast (opened by the shared helper, no assertion dropped): `tests/components/gallery/galleryCampaignsTab.test.jsx`.
### E2E (measured, not run): the e2e app is Vite's dev server in `--mode e2e` (`.env.e2e`). Specs that reach a closed page: `e2e/landing-realm-capture.spec.js`, `e2e/realm-herald-gate.spec.js`, `e2e/regional-causality.spec.js` (`/realm`, `/map`), `e2e/visual-polish.spec.js` (`/realm`), `e2e/pinned-footer.spec.js` (its `/realm` row). They cannot reach the Realm without opening the door and no build switch was added: STOP on this row. Offered: a spec-side module double over the dev server (Playwright `page.route` serving the registry with no names), which no production build can carry.

## G1–G5
| row | result |
|---|---|
| G1 nothing stored changes | HOLDS by construction (CONFIRMED by diff: no store, persisted shape or write touched; the hook drops a value it held in memory only) |
| G2 take-down | the chair's reading CONFIRMED by search (one caller of the take-down seam, inside the closed Realm); particulars in the final message |
| G3 Account export / deletion | NOT RUN (context); no file of theirs touched |
| G4 Gallery settlement side | the doors test's arm (the Settlements tab after a closed tab) green; galleryPage/galleryPageErrorBoundary/galleryListErrorSurface within tests/components (below) |
| G5 network log on the built app | NOT DONE (context) |

## Gates
- New tests 37 of 37 green; mutationCoverageManifest 10 of 10; `tsc -p tsconfig.full.json`: no error in any touched file (the push hook's ratchet named one in the registry; cured).
- tests/components whole: running at this commit; partial read (5 files red so far: dossierPhoneFloorAllViews 2 and pdfCureIncomeMixServed 2 and phoneChromeFloor.census 1, the base's by the join's state; galleryCampaignsTab 2, mine, RE-CAST since; silentFamilyRenders 1, NOT YET LAID). The result is in the final message.

## PART 2, THE CENSUS — `CENSUS.md` beside this file (56 rows; 2 withheld to the final message under rule 13).
## PART 3, THE DRAW — `DRAW.md` beside this file: NO one seam (five paths; only one reads the switch).

## NOT DONE
Pictures; the in-browser contrast measurement; G3's runs; G5; tests/lint and tests/security whole; the build and its size gate; tests/ui, tests/hooks re-cast reads (`tests/ui/compendium*`, `tests/ui/customContentRestore`, `tests/hooks/*Gallery*` are the likely re-casts).

## THE CHAIR'S TWO MESSAGES (read 21:24 UTC)
- The registry now names, beside each door, what is owed before it reopens (the chair's words, verbatim).
- G2 CONFIRMED by two searches: the three share calls are made only from `src/components/gallery/MapShareEditor.jsx`; `MapShareEditorOverlay` mounts it and `WorldMap.jsx` mounts the overlay.
- PART 1b (the take-down on the Account page): NOT STARTED. This seat is at its context limit; the part is left whole for a successor.
