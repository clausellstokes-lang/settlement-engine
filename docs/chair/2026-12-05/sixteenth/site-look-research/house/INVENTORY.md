# House inventory: every page, view, modal, banner and state (release-candidate source, /home/user/wt/third-join)

Sources: `src/lib/routes.js` (ROUTES + PARAM_ROUTES), `src/AppViews.jsx` (view → component), `src/App.jsx` (shell, modals,
banners), `src/main.jsx` (root error boundary, stale-deploy). Component paths are relative to `src/components/`.
Who: anon = no account; free = free account; paid = premium (Cartographer/Surveyor); staff = admin/support role.
Law = the design-law entry: OC = DESIGN_ORGANIC_CRAFT, BB = DESIGN_BOUND_BOOK, DC = DESIGN_DEEP_CRAFT_PAGES (per-page
list), AB = DESIGN_ABOUT_PAGES. `none` = no entry in the four ratified docs.
Top nav (routes.js `nav` blocks, in order): Create · Library · Realm · Compendium · Gallery · About. Footer
(footer/LegalRibbonRow.jsx): Pricing · Contact (opens feedback) · Terms · Privacy · About · Guide · Roadmap (a link the
nav already shows at that width is dropped). Pricing is NOT in the top nav.

| # | Surface | Route / how reached | Who | page_type | Component | Law |
|---|---|---|---|---|---|---|
| 1 | Welcome landing (the journey road) | `/home`; bare `/` for anon (members are sent to `/create`) | anon (adapts CTAs for free/paid) | home | HomeLanding.jsx, HomeHero.jsx, home/LandingBelowFold.jsx, home/WelcomeJourneyBackdrop.jsx | DC Welcome + H4 THE ROAD; BB "airy, may stay flat" |
| 2 | Welcome-back card | on the landing for a returning visitor | free/paid (return visit) | home | home/WelcomeBackCard.jsx | none |
| 3 | Anon tier teaser | inside the landing hero | anon | home | AnonTierTeaser.jsx | none |
| 4 | Create, first screen (home hero generator, size gauge) | `/create` (nav "Create"); default view | all | creator | GenerateWizard.jsx → HomeHero.jsx | DC FORGE |
| 5 | Create, mode picker (Basic / Advanced) | `/create`, signed-in, no settlement on screen | free/paid | creator | generate/ModeSelector.jsx | DC FORGE (Advanced leaf) |
| 6 | Create, Basic configuration | mode Basic | free/paid | creator | generate/LayeredConfigurationPanel.jsx, ChangeModeBar.jsx | DC FORGE |
| 7 | Create, Advanced configuration (Deep constraints: institutions, services, trade, place-in-region) + closeout | mode Advanced | free/paid | creator | LayeredConfigurationPanel.jsx, PrioritySliders.jsx, PlaceInRegionCard.jsx, WizardCloseout.jsx | DC FORGE |
| 8 | Create empty state / founding worlds | wizard with nothing yet | all | onboarding | generate/WizardEmptyState.jsx, generate/FoundingWorlds.jsx | none |
| 9 | Loading journey (generation progress overlay) | press Generate | all | other | generate/PipelineReveal.jsx → loadingJourney/ProgressJourneyOverlay.jsx | DC H1 THE ARRIVAL (after); OC §1 "loaders in one voice" |
| 10 | Generated dossier (CONTEXT ONLY, out of study) | after generation, or `/settlements/:id` | all | output | OutputContainer.jsx / SettlementDetail.jsx | DC DOSSIER |
| 11 | Post-generation coach | after a generation, inside main | all | onboarding | PostGenCoach.jsx | none |
| 12 | Buy-this-dossier offer + captcha | on the generated output for anon/free | anon/free | checkout | BuyThisDossier.jsx, perimeter/CaptchaGate.jsx | none |
| 13 | Library (ledger, campaign folders) | `/settlements` (nav "Library") | free/paid (anon sees sample) | library | SettlementsPanel.jsx, settlements/*, library/LibraryToolbar.jsx | DC LIBRARY; BB density rule |
| 14 | Library sample dashboard / empty state | `/settlements` with no saves | anon/free | library (empty) | settlements/SampleDashboard.jsx, SampleCard.jsx | none |
| 15 | Realm (world map workspace) | `/realm` (nav "Realm"); `/map` redirects | free/paid, desktop/tablet | map | WorldMap.jsx, map/* | DC REALM; OC §7, §10 |
| 16 | Realm empty state / instant world entry | `/realm` with no campaign | free/paid | onboarding | map/CampaignEmptyState.jsx, instant/InstantWorldEntry.jsx | none |
| 17 | Realm load (unfurl) | entering a campaign | free/paid | other | loadingJourney/RealmUnfurlLoading.jsx | none |
| 18 | Realm phone notice | `/realm` at phone width | all on phone | error | map/RealmPhoneNotice.jsx | OC §7 "THE REALM IS DESKTOP-ONLY" |
| 19 | Compendium overview (hubs) | `/compendium` (nav "Compendium") | all | reference | CompendiumPanel.jsx, compendium/CompendiumDashboard.jsx | DC COMPENDIUM; BB density rule |
| 20 | Compendium section page | `/compendium/<slug>` (tiers, economy, powers, institutions, magic-and-religion, stress, calamity, neighbours, operations, living-world, a-z) | all | reference | compendium/CatalogTabs.jsx, CatalogHubs.jsx | DC COMPENDIUM |
| 21 | Compendium entry page | `/compendium/<entry-id>` (289 entries) | all | reference | CompendiumPanel.jsx (entry) | DC COMPENDIUM (cartouche-lite term) |
| 22 | Custom content, upsell gate | `/compendium/custom` | anon/free | reference (gate) | compendium/CustomContentGate.jsx | none |
| 23 | Content studio (custom content editor, drafts, history, archive) | `/compendium/custom` | paid | creator | compendium/CustomContent.jsx, CustomContentEditor.jsx, contentStudio/* | none |
| 24 | Gallery list (cards, filters, sidebar) | `/gallery` (nav "Gallery") | all | browse | GalleryPage.jsx, gallery/GalleryList.jsx, GalleryCard.jsx, GallerySidebar.jsx | DC GALLERY; BB density rule |
| 25 | Gallery hub (terrain / tier / at-war / most-alive) | `/gallery/terrain/<v>`, `/gallery/at-war`... | all | browse | gallery/GalleryHubPage.jsx | DC GALLERY ("hubs as drawer fronts") |
| 26 | Public dossier FRAME (header, votes, comments, share, report) | `/gallery/<slug>` (listed) | all | share | gallery/GalleryDetail.jsx, PublicDossierView.jsx | none for the frame |
| 27 | Party link view frame | `/gallery/<slug>` (unlisted) | all | share | PartyLinkView.jsx | none |
| 28 | Gallery report dialog | Report on a public dossier | all | other | gallery/GalleryReportDialog.jsx | DC GALLERY ("clerk's form") |
| 29 | Pricing | `/pricing` (footer, upgrade buttons) | all | pricing | PricingPage.jsx, pricing/PricingBands.jsx, PricingTierCards.jsx, FounderTile.jsx | DC PRICING |
| 30 | Pricing moment card (floating upgrade nudge) | event-driven, not on /pricing | anon/free | pricing | pricing/PricingMomentCard.jsx | none |
| 31 | Purchase modal | any Buy / Upgrade action | anon/free/paid | checkout | PurchaseModal.jsx, purchase/* | DC SHELL (modals = plates over warm dim) |
| 32 | Checkout success (single dossier) | `/checkout/success` | buyer | checkout | SingleDossierSuccessPage.jsx | DC CHECKOUT SUCCESS |
| 33 | Auth modal | Sign in from nav / gated action | anon | signup | AuthModal.jsx, auth/AuthPanel.jsx | DC AUTH |
| 34 | Sign-in page | `/signin` (guards redirect here with `?next=`) | anon | signup | auth/SignInPage.jsx | DC AUTH |
| 35 | Register page | `/register` | anon | signup | auth/RegisterPage.jsx, SecurityQuestionsFields.jsx | DC AUTH |
| 36 | Reset password | `/reset-password` | anon | signup | auth/ResetPasswordPage.jsx, ForgotPasswordFlow.jsx | DC AUTH |
| 37 | Set new password | `/set-new-password` (emailed link) | anon | signup | auth/SetNewPasswordPage.jsx | DC AUTH |
| 38 | Verify email | `/verify-email` | new account | signup | auth/VerifyEmailPage.jsx | DC AUTH |
| 39 | Email confirmed | `/confirm-email` | new account | signup | auth/ConfirmEmailPage.jsx | DC AUTH |
| 40 | Account menu (avatar dropdown) | header avatar | free/paid | account | AccountMenu.jsx | none |
| 41 | Account page, 8 sections (Profile, Security, Subscription, Messages, Support, Data, Preferences, AI & keys) | `/account?section=…` | free/paid (guard: auth) | account | AccountPage.jsx, account/* | DC ACCOUNT |
| 42 | Privacy settings | Account → Data | free/paid | account | PrivacySettings.jsx in account/AccountDataPrivacySection.jsx | DC ACCOUNT ("Data ledger block") |
| 43 | Admin panel | `/admin` | staff / support | account | AdminPanel.jsx, admin/* | DC ADMIN: DEFERRED |
| 44 | Staff-only refusal | `/admin` as non-staff | anon/free/paid | error | StaffOnlyPage.jsx | none |
| 45 | About: What this Is | `/about/what-this-is` (nav "About"); `/about`, `/how-to`, `/compare*` redirect | all | about | about/AboutWhatThisIs.jsx, howto/AboutManifesto.jsx, about/CompareSection.jsx | AB §1-3; DC ABOUT |
| 46 | About: Practical Guide (how to use) | `/about/guide` (footer "Guide") | all | help | HowToUse.jsx | AB §1-3 (+ section nav) |
| 47 | Founders' Hall | `/founders` (from pricing founder tile; nav dropdown deferred) | all | about | founders/FoundersHallPage.jsx, ChairPlate.jsx, HallCovenant.jsx | DC FOUNDERS; AB §4; BB "airy" |
| 48 | First Hundred honour roll | `/first-hundred` (from the Hall) | all | about | founders/FirstHundredPage.jsx | none |
| 49 | Roadmap | `/roadmap` (footer) | all | about | howto/RoadmapPage.jsx | none |
| 50 | Terms (+ Refunds section; `/refunds` scrolls here) | `/terms`, `/refunds` | all | legal | legal/TermsPage.jsx, LegalPage.jsx | DC TERMS/PRIVACY/REFUNDS |
| 51 | Privacy policy | `/privacy` | all | legal | legal/PrivacyPage.jsx | DC TERMS/PRIVACY/REFUNDS |
| 52 | Portability Covenant | `/covenant` (not in footer) | all | legal | legal/CovenantPage.jsx | none (BB "ceremonial register" mentions covenants) |
| 53 | Contradiction Bounty | `/bounty` (not in footer) | all | legal | legal/BountyPage.jsx | none |
| 54 | DM Screen | `/screen` (noindex) | all (campaign-backed) | other | screen/DmScreen.jsx | none |
| 55 | Footer (ribbon row) | every page | all | other | footer/LegalRibbonRow.jsx | DC SHELL (one ruled line + colophon + maker's mark); BB §6 |
| 56 | Header / nav ribbon + arrow header | every page | all | other | App.jsx shell, nav/ArrowHeader.jsx, NavFlowArrow.jsx | DC SHELL (small-cap stations, drawn-rule active); OC §6, §7 |
| 57 | Command palette | Ctrl/Cmd+K | all | other | CommandPalette.jsx, CommandPaletteHost.jsx | none |
| 58 | Feedback widget (floating) | floating button; footer "Contact" | all (not on auth/checkout routes) | help | FeedbackWidget.jsx via FloatingAffordances.jsx | none |
| 59 | Surveyor door (AI desk) | floating, entitled only | paid (Surveyor) | other | surveyor/SurveyorDoor.jsx | DC SURVEYOR AI |
| 60 | Stale-deploy notice | a chunk fails after a new deploy, work on screen | all | error | StaleDeployNotice.jsx (main.jsx) | none |
| 61 | Session-evicted banner | session revoked elsewhere | free/paid | error | SessionEvictedBanner.jsx | none |
| 62 | Campaign-sync banner | campaign outbox queued/failed | free/paid | error | CampaignSyncBanner.jsx | none |
| 63 | Not-found notice (above the absorbing view) | any unknown path (rendered above /create) | all | error | NotFoundNotice.jsx | none |
| 64 | Route error boundary / root error box | a render error | all | error | FeatureErrorBoundary.jsx; main.jsx ErrorBoundary | DC "eager render-error box: DEFERRED" |
| 65 | Route loading fallback (still house mark + "Loading...") | every lazy route | all | other | AppViews.jsx `Loading` | DC SHELL ("loading = the still device") |
| 66 | Edit-mode shell | editing a dossier | free/paid | output | edit/EditModeShell.jsx | out of study (dossier) |
| 67 | Table view / Tonight sheet / session mode | from the dossier | free/paid | output | TableView.jsx, TonightSheet.jsx, session/SessionMode.jsx | DC TABLEVIEW; out of study (dossier) |
| 68 | Dev flag panel / dev email banner | dev builds only | developer | other | dev/* | none (not in a release) |
