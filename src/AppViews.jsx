/**
 * AppViews.jsx — the route→component registry, extracted from App.jsx.
 *
 * App.jsx owns the shell (header, nav, footer, modals, global effects); THIS file
 * owns the one place that maps the current `view` to the page component that renders
 * it, plus the code-split (lazy) imports for those pages. Splitting it keeps the shell
 * legible and gives the view table a single home. `Loading` lives here because both
 * the shell's Suspense fallback and the guarded-view loaders need it.
 *
 * Render selection remains prop-driven, so this component re-renders only when
 * the shell passes new values. The campaignLazy module loaders consult the store
 * only while arming a campaign-capable route. AppViews subscribes to ONE store
 * fact itself: whether the account is the support desk, which opens /admin (T9).
 * It is read here rather than passed from App.jsx, which stands at its line
 * ceiling.
 *
 * NOTE on HomeLanding: the redesign template imported it statically (the Welcome
 * landing IS first paint for anon). This tree's first-paint byte budget is tighter
 * (the kernel/engine extraction shrank the entry), and a static HomeLanding pushed
 * the entry static closure over budget (tests/build/vendorPdfLazy.test.js). It is
 * lazy here — the shell's Suspense shows the brief Loading fallback before the hero.
 * Its proof card lazy-loads from inside HomeLanding.
 */
import { Suspense, useEffect } from 'react';
import { navigatePath } from './hooks/useRoute.js';
import { SIGNIN_ADDRESS_MODE } from './lib/routes.js';
import { hasActiveRecoveryFlow } from './lib/supabase.js';
import { IconsContext } from './components/primitives/IconsContext.js';
import { IconBlotContext } from './components/primitives/IconBlotContext.js';
import { MUTED, sans } from './components/theme.js';
import HouseDevice from './components/brand/HouseDevice.jsx';
import { useStore } from './store/index.js';
import { isSupportRole } from './lib/staffEntitlements.js';
import useMissedPath from './hooks/useMissedPath.js';
import { DOOR, doorClosed } from './lib/underDevelopment.js';
import {
  createRetryableCampaignLazy,
  createRetryableLazy,
} from './store/campaignRuntimeView.js';

const campaignLazy = importer => createRetryableCampaignLazy(useStore, importer, {
  fallback: <Loading />,
});
// Every route lives beneath App's recoverable boundary. Use a fresh lazy
// identity on its explicit retry so ordinary chunk failures recover just as
// campaign-runtime failures do, without arming the campaign capsule.
const lazy = importer => createRetryableLazy(importer, {
  fallback: <Loading />,
});

// Lazy-loaded views (code-split off the first-paint graph).
const HomeLanding     = lazy(() => import('./components/HomeLanding.jsx'));
const GenerateWizard  = campaignLazy(() => import('./components/GenerateWizard.jsx'));
const SettlementsPanel = campaignLazy(() => import('./components/SettlementsPanel'));
const CompendiumPanel = lazy(() => import('./components/CompendiumPanel'));
const HowToUse        = lazy(() => import('./components/HowToUse'));
// THE ABOUT SPLIT (docs/DESIGN_ABOUT_PAGES.md): the conceptual page. The
// operational half is HowToUse above, now /about/guide.
const AboutWhatThisIs = lazy(() => import('./components/about/AboutWhatThisIs.jsx'));
const WorldMap         = campaignLazy(() => import('./components/WorldMap.jsx'));
// THE REALM LEAVES THE PHONE (owner, ODQ §934.26). Lazy like every other view body, and
// a leaf: on the width where it renders, WorldMap's whole graph is never reached.
const RealmPhoneNotice = lazy(() => import('./components/map/RealmPhoneNotice.jsx'));
// THE DOORS (lib/underDevelopment.js, the owner's order of 2026-12-06): a closed page
// shows the two words and nothing of its feature. Lazy, so the door stays off the
// first-paint closure; neither WorldMap nor RealmPhoneNotice is reached while it stands.
const UnderDevelopment = lazy(() => import('./components/UnderDevelopment.jsx'));
const AccountPage      = campaignLazy(() => import('./components/AccountPage.jsx'));
const AdminPanel       = campaignLazy(() => import('./components/AdminPanel.jsx'));
// What a NON-staff visitor meets at a staff-only route. Lazy so the refusal
// machinery (RefusalNotice → ClerkNote → the copy registry) stays off the
// first-paint closure.
const StaffOnlyPage    = lazy(() => import('./components/StaffOnlyPage.jsx'));
// What a visitor meets when the address they asked for is not a page (REVIEW-P F11).
// Lazy for the same reason StaffOnlyPage is, and it is the same reason twice: the
// refusal machinery must not ride the eager entry closure to say something almost
// nobody will be told.
const NotFoundNotice   = lazy(() => import('./components/NotFoundNotice.jsx'));
const PricingPage      = lazy(() => import('./components/PricingPage.jsx'));
const GalleryPage      = campaignLazy(() => import('./components/GalleryPage.jsx'));
const SingleDossierSuccessPage = lazy(() => import('./components/SingleDossierSuccessPage.jsx'));
// The auth pages a mail leads to (/verify-email · /set-new-password · /confirm-email);
// /signin · /register · /reset-password open the sign-in pop-up over the landing
// (their pages left on 2026-12-11, SITE-PAGE SIGNIN 14, P6).
// SetNewPasswordPage (/set-new-password) is where the auth-recovery edge
// function's emailed reset link lands; ConfirmEmailPage (/confirm-email) is the
// sign-up confirmation landing. Both are standalone status pages (they read
// auth/recovery state, not AuthPanel), lazy like the rest of this table so they
// stay off the first-paint graph.
const SetNewPasswordPage = lazy(() => import('./components/auth/SetNewPasswordPage.jsx'));
const VerifyEmailPage   = lazy(() => import('./components/auth/VerifyEmailPage.jsx'));
const ConfirmEmailPage  = lazy(() => import('./components/auth/ConfirmEmailPage.jsx'));
// Legal / trust pages (4c). Lazy — they are off the first-paint graph. The
// retired /refunds URL renders TermsPage (scrolled to its Refunds section), so
// there is no separate RefundsPage chunk.
const TermsPage         = lazy(() => import('./components/legal/TermsPage.jsx'));
const PrivacyPage       = lazy(() => import('./components/legal/PrivacyPage.jsx'));
// R-7/R-9 trust pages + V-18 the DM Screen — all lazy (off the first-paint graph).
const DmScreen          = campaignLazy(() => import('./components/screen/DmScreen.jsx'));
// THE FOUNDERS' HALL (/founders) — thirty chairs, all by invitation, none ever
// sold. Lazy — off the first-paint graph; its chair read (lib/foundersHall.js) and
// its letterbox seam (lib/founderChairRequest.js) are both dynamically imported on
// mount and fail closed. Supersedes the seat-LINEAGE page of the retired
// transferable-seat design (docs/DESIGN_FOUNDERS_HALL.md §1/§2).
const FoundersHallPage  = lazy(() => import('./components/founders/FoundersHallPage.jsx'));
// The First Hundred honor roll (/first-hundred) and the public roadmap (/roadmap).
// Lazy — off the first-paint graph; each renders from a committed data module.
const FirstHundredPage  = lazy(() => import('./components/founders/FirstHundredPage.jsx'));
const RoadmapPage       = lazy(() => import('./components/howto/RoadmapPage.jsx'));

export function Loading() {
  // The diegetic loading emblem — the still house mark over the plain word (owner
  // placement addendum #2: no spinner-replacement theatrics; a still mark,
  // reduced-motion safe by construction since nothing animates). Decorative here:
  // the word beside it already says what is happening, so the seal takes alt=''.
  // data-sf-route-loading is the e2e hook for "the view's chunk has not arrived": the shell and
  // its footer render before the lazy view, so a test that measures the page end must wait for
  // this fallback to leave first (e2e/pinned-footer.spec.js, e2e/arrow-header.spec.js settleRoute).
  return (
    <div data-sf-route-loading="" style={{ padding: 40, textAlign: 'center', color: MUTED, fontFamily: sans }}>
      <HouseDevice size={40} alt="" style={{ display: 'block', margin: '0 auto 10px', opacity: 0.85 }} />
      Opening the page…
    </div>
  );
}

/**
 * Render the page component for the current `view`. Wrapped by the shell in a
 * Suspense + FeatureErrorBoundary, so this returns bare view content.
 */
export function AppViews({ view, isMobile, setView, setAuthModalOpen, authTier, isElevated, authLoading, params }) {
  const { missedPath, dismiss } = useMissedPath();
  const isSupport = useStore(s => isSupportRole(s.auth?.role));
  // A MEMBER AT A SIGN-IN ADDRESS GOES ON (SITE-PAGE SIGNIN 12, step 3; the three pages' own effect, moved here with
  // them; /reset-password by the owner's word): to a safe `next`, or /create (navigatePath refuses an unsafe one).
  useEffect(() => {
    if (authLoading || authTier === 'anon' || !SIGNIN_ADDRESS_MODE[view]) return;
    // THE ACCOUNT PAGE'S RESET MAIL IS ASKED FOR A NEW PASSWORD (SITE-PAGE SIGNIN 17; the owner's answer, the chair's
    // E-48 point 8 (b)): that mail lands here carrying the reset link's own session, and the client's recovery latch
    // (lib/supabase.js, in memory only) is the one signal New password trusts; with it set, the reader goes on there.
    if (view === 'reset-password' && hasActiveRecoveryFlow()) { navigatePath('/set-new-password', { replace: true }); return; }
    navigatePath(new URLSearchParams(window.location.search).get('next') || '/create', { replace: true });
  }, [view, authTier, authLoading]);
  return (
    <>
      {/* ⛔ THE FRONT DOOR SAYS WHEN IT HAD NO SUCH PAGE (REVIEW-P F11, ODQ §934.24(c)).
          An unknown address was rewritten to /create and the router's own `notFound`
          was discarded, so a dead link was indistinguishable from a link that worked.
          The line renders ABOVE whatever view absorbed the visitor — never a redirect
          and never a blank page, the same shape the Realm and the staff route take.
          Mounted here rather than in App.jsx on a MEASURED budget: App.jsx stands at
          575 of its 600 effective-line ceiling with no size-baseline row, and this file
          at 113. The latch itself lives in hooks/useMissedPath.js, which records why
          the flag cannot simply be rendered.
          ⛔ LAZY, AND FOR THE REASON RECORDED ON StaffOnlyPage ABOVE: the refusal
          machinery (RefusalNotice → ClerkNote → the copy registry) must stay off the
          first-paint closure, and this file is EAGER. The hook is two effects over the
          route store App already subscribes to, so it costs the closure nothing; the
          notice itself is fetched only by the visitor who actually mistyped an address.
          ⚠ NO SUSPENSE OF ITS OWN, and that is the estate's own precedent rather than an
          omission: RealmPhoneNotice below is the same shape — a lazy refusal leaf in this
          table — and it leans on the shell's boundary too. A local null fallback would be a
          NEW SILENT boundary, which tests/lint/loadingNarrationRatchet.test.js pins at
          exactly 38 across src/ (measured: it reds at 39 — and it counts the literal
          wherever it appears, including in a sentence like this one, so the spelling here
          is deliberately prose). The destination view is lazy as
          well, so the shell is already showing its Loading mark while both chunks land. */}
      {missedPath && <NotFoundNotice path={missedPath} onDismiss={dismiss} />}
      {view === 'generate'    && <GenerateWizard isMobile={isMobile} onSignIn={() => setAuthModalOpen(true)} onNavigate={setView} />}
      {/* Home is the Welcome landing. A bare root visit ('/') canonicalizes here
          for logged-out visitors (the front-door effect in App); members are sent
          to /create instead. The page adapts its CTAs by auth state. */}
      {/* THE THREE SIGN-IN ADDRESSES DRAW THE LANDING (SITE-PAGE SIGNIN 12, step 3): App opens the sign-in pop-up over it
          in the address's form (lib/routes.js SIGNIN_ADDRESS_MODE). Written in the table's own row shape, so every one of
          the three still resolves a page. */}
      {(view === 'home' || view === 'signin' || view === 'register' || view === 'reset-password') && <HomeLanding isMobile={isMobile} signedIn={authTier !== 'anon'} isPremium={authTier === 'premium' || isElevated} onNavigate={setView} onSignIn={() => setAuthModalOpen(true)} />}
      {view === 'settlements' && <SettlementsPanel onNavigate={setView} routeId={params.id} />}
      {/* The Realm hub. WorldMap is the Realm body; `map` still renders it for the
          one frame before the redirect effect upgrades the URL to /realm, so
          there's no blank flash. The Realm map is the ONE icons-on surface — the
          IconsContext.Provider opts this subtree in; everything else renders
          icons-off via the default (false) IconsContext.

          ⛔ ON A PHONE THE ROUTE ANSWERS INSTEAD OF RENDERING (owner, ODQ §934.26:
          "No realm view for phone but it can be viewed on a tablet"). The branch is
          HERE rather than inside WorldMap because the order is about the DESTINATION,
          not about the workspace's layout: at phone width the realm is not a place
          this product goes, and the map's whole chunk is never fetched to say so.
          The address is kept — never a redirect — and the notice is never blank. */}
      {(view === 'realm' || view === 'map') && (doorClosed(DOOR.REALM)
        ? <UnderDevelopment door={DOOR.REALM} page />
        : isMobile
        ? <RealmPhoneNotice />
        : <IconBlotContext.Provider value={false}><IconsContext.Provider value={true}><WorldMap onNavigate={setView} /></IconsContext.Provider></IconBlotContext.Provider>
      )}
      {view === 'compendium'  && <CompendiumPanel standalone routeEntry={params.entry} routeSection={params.section} />}
      {/* THE ABOUT FAMILY. `howto`, `about` and the compare* views are retired
          redirect surfaces (App's redirect effect bounces them here with the
          right anchor), so they render nothing — one frame of blank beats one
          frame of the page they are leaving. */}
      {view === 'about-what-this-is' && <AboutWhatThisIs />}
      {view === 'about-guide' && <HowToUse />}
      {/* Guarded views: render only once authorized. The guard effect
          redirects unauthorized visitors; until the session resolves we
          show the loader rather than flash (or crash on) gated content. */}
      {view === 'account'     && (authLoading ? <Loading /> : authTier !== 'anon' ? (
        <AccountPage
          onNavigateAdmin={() => setView('admin')}
          routeSection={params.section}
          routeMessageId={params.message}
        />
      ) : null)}
      {/* ⛔ THE STAFF ROUTE SAYS NO OUT LOUD (ODQ §934.24(c) + §934.28). This used to
          render `null` for a non-staff visitor while App's guard effect replaced them
          onto /create — a refusal answered by navigating, with nothing said, which is
          the class lib/refusalReasons.js exists against. The guard no longer moves
          anyone at an 'elevated' route; the refusal is rendered here instead, where
          the reader is. `isElevated` is IDENTITY (staff), not the §934.28 paid unlock,
          so revoking that unlock can never close the admin panel. The support desk
          (T9) is admitted too: admin-actions grants it the ticket queue and the
          redacted user reads, and AdminPanel renders only those for it. */}
      {view === 'admin'       && (authLoading ? <Loading /> : (isElevated || isSupport) ? <AdminPanel onBack={() => setView('account')} /> : <StaffOnlyPage />)}
      {view === 'pricing'     && <PricingPage onNavigate={setView} />}
      {view === 'gallery'     && <GalleryPage onNavigate={setView} routeSlug={params.slug} routeHub={params.hub} />}
      {view === 'founders'    && <FoundersHallPage onNavigate={setView} />}
      {view === 'first-hundred' && <FirstHundredPage onNavigate={setView} />}
      {view === 'roadmap'     && <RoadmapPage onNavigate={setView} />}
      {view === 'terms'       && <TermsPage />}
      {view === 'privacy'     && <PrivacyPage />}
      {view === 'screen'      && <DmScreen />}
      {/* /refunds is retired as a standalone page — its content is now the Terms
          "Refunds and cancellation" section. The old URL still resolves: it
          renders Terms and scrolls to that subsection, so no emailed/shared
          refund link breaks. */}
      {view === 'refunds'     && <TermsPage scrollToId="terms-refunds" />}
      {view === 'dossier-success' && (
        <SingleDossierSuccessPage
          onSignUp={() => { setView('generate'); setAuthModalOpen(true, SIGNIN_ADDRESS_MODE.register); }}
          onGenerateAnother={() => setView('generate')}
        />
      )}
      {view === 'set-new-password' && <SetNewPasswordPage />}
      {view === 'verify-email'     && <VerifyEmailPage />}
      {view === 'confirm-email'    && <ConfirmEmailPage />}
    </>
  );
}

// Suspense re-exported so App can keep its shell wrapping terse if desired.
export { Suspense };
