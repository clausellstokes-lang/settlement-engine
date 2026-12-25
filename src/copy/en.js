/**
 * copy/en.js — English copy strings, organized by namespace.
 *
 * Every user-facing string in the app should live here, not as literals
 * scattered through components. Three reasons this matters more than it
 * looks:
 *
 *   1. Tone shifts. The house voice is a calm campaign archivist: plain,
 *      literate, concrete civic nouns, one idea per sentence. No em-dashes in
 *      visitor-facing copy (they read as an AI tell); no exclamation points.
 *      Changing tone later means editing this file, not 80 components.
 *
 *   2. A/B testing. Swap whole namespace objects to test variants
 *      without touching component code.
 *
 *   3. i18n later. Add `src/copy/es.js` with the same shape; flip the
 *      active locale in `copy/index.js`. No component changes.
 *
 * Naming convention: namespace.scope.key. Keep keys short and stable —
 * they're referenced by string, so renames are find-and-replace.
 *
 * Template interpolation: use `{varName}`. The `t()` helper substitutes
 * from the second argument. Missing vars are left as literal `{var}`
 * (so the bug is loud, not silent).
 *
 * Source: UI Redesign PDF §18 (page-by-page verbatim copy reference).
 *
 * This is the SINGLE copy registry. The retired copy/strings.js `COPY` map
 * was folded in here (its surfaces — generate/save/detail/events/timeline/ai/
 * export/pricing-moments/state/lifecycle — all resolve through `t()`/`tx()`),
 * so there is exactly one source per fact (F45). See the Wave 4b sub-wave plan
 * for the strings.js → en.js key-mapping table.
 *
 * FIRST-PAINT NOTE: this module (via copy/index.js) is imported ONLY by lazy
 * surfaces. The eager app shell reads its one namespace (`footer`) through
 * copy/footer.js. Never add an eager static import of this file — the whole
 * registry would re-enter the first-paint entry closure.
 */

import { footer } from './footer.js';

export const en = Object.freeze({
  // ── Common ────────────────────────────────────────────────────────────────
  common: {
    save:        'Save',
    cancel:      'Cancel',
    close:       'Close',
    confirm:     'Confirm',
    delete:      'Delete',
    continue:    'Continue',
    back:        'Back',
    next:        'Next',
    yes:         'Yes',
    no:          'No',
    loading:     'Loading…',
    moreOptions: 'More options',
  },

  // ── Hero (homepage anonymous-first generator) ─────────────────────────────
  // Original strings preserved for the legacy hero variant. The two-voice
  // rewrite lives under `hero.v2.*` and is selected when the
  // `homepage.heroV2` flag is on.
  hero: {
    eyebrow:    'A simulator for Dungeon Masters',
    title:      'Forge a settlement worth running a campaign in.',
    subtitle:   'Every street, every power, every reason the settlement hasn’t collapsed yet.',
    cta:        'Begin a settlement',
    // ⚠ THE PROMISE IS SCOPED TO WHAT THE CODE ACTUALLY DOES (2026-09-18). It read
    // "Your first dossier is yours to keep", which claims durable ownership, and
    // an anonymous account has no library to keep anything in (authSlice
    // TIER_GATE maxSaves 0). What is true is narrower and still worth saying: the
    // draft is persisted device-locally while nobody is signed in, so a refresh or
    // a later visit in the same browser finds it (store/persistProjection.js). The
    // sibling `note` below carries the sign-in step, so this line does not have to.
    // THE SCREEN'S WORDS RULED BY THE CHAIR ON THE OWNER'S QUESTION (CURES LOOK 3, unit (27), 10:18 UTC on 2026-12-16): the fresh
    // line names the day's allowance ({n}, the counter's own cap of full forges, never typed; the noun from v2's two town forms); the
    // note's {signin} is drawn as a link that opens the sign-in pop-up (HomeHero splits the sentence round it).
    ctaSubline: 'No account needed: {n} {towns} a day, kept in this browser for {hours} hours.',
    note:       'To choose any size, {signin}.',
    noteSignin: 'sign in',
    // ── Two-voice rewrite ───────────────────────────────────────────────
    v2: {
      headline:     'Forge a settlement',
      ctaTemplate:  'Forge a {tier}',
      // ⛔ THE ALLOWANCE IS SAID BY THE COUNTER'S OWN CAP, NEVER TYPED. Since 2026-12-16 a visitor without an account forges
      // one town a day (the owner; CURES LOOK 3, unit (27) a1 and a2): `hero.ctaSubline` names it with the counter's cap of
      // full forges ({n}) and the town's two forms below, chosen by the caller, so a cap that moves never renders "2 town".
      // The line that counted re-forges left (and its keys) went with the re-forges.
      townOne:          'town',
      townMany:         'towns',
    },
    // ── Anonymous cap framed as an unlock ───────────────────────────────
    // ⛔ THE UNLOCK NAMED SIZES THE READER ALREADY HAD, AND THEN TOO FEW. The first
    // cut said "reach thorp through metropolis" and sold back three sizes the reader
    // had spent; the correction said "city and metropolis" and was short a THORPE,
    // because the anonymous sizes are the three the headline names and a thorpe is not
    // among them (the owner, 2026-09-19). ⚠ THIS STRING IS NOT INTERPOLATED — nothing
    // supplies it vars — so the list is written out, and tests/copy/signInUnlocks.test.js
    // binds it to config/tierFacts.js signInUnlocksSizes(): the words cannot drift from
    // the derivation without redding. Since 2026-10-30 the anonymous set is Town alone
    // (the owner), so the written-out list grew hamlet and village.
    capUnlock: {
      headline:   'You’ve forged today’s free towns.',
      body:       'Sign in (free) to reach thorpe, hamlet, village, city, and metropolis and save your drafts. Keep any dossier’s PDF for $2.99.',
      primaryCta: 'Create free account →',
      sideDoor:   'or keep this one: buy the dossier for $2.99 ↓',
    },
    // ── At-cap unlock copy rendered by HomeHero ─────────────────────────
    // `spent` is the quiet recap; `unlockTpl` is the louder next-step value.
    // The lead phrase is bolded in JSX, so it lives in its own key and the
    // template carries a {signin} placeholder where that bold span renders.
    anonCap: {
      signin:    'Sign in (free)',
      spent:     'You’ve forged today’s town.',
      // ⛔ THE SIZES ARE INTERPOLATED, NEVER TYPED (the owner, 2026-09-19). This twin
      // said "city and metropolis" and so did the sentence that renders (HomeHero) —
      // both owed the reader a THORPE as well, since the anonymous sizes are the three
      // `spent` names. `{sizes}` comes from config/tierFacts.js signInUnlocksSizes(),
      // the ladder minus the anonymous set, so a ceiling that moves rewrites this line.
      unlockTpl: '{signin} to reach {sizes} and save your drafts. Keep any dossier’s PDF for $2.99.',
    },
    // ── Return-visit ────────────────────────────────────────────────────
    welcomeBack: {
      eyebrow:    'Welcome back',
      titleTpl:   'It’s been {days} days, {name}.',
      bodyTpl:    'How did your session in {settlementName} go?',
      openCta:    'Open {settlementName}',
      followUp:   'Forge a follow-up',
      streakTpl:  '{count} sessions in {weeks} weeks. Cartographer pays for itself in two.',
      streakLink: 'see what it unlocks →',
    },
  },

  // ── Generate wizard ───────────────────────────────────────────────────────
  generate: {
    title:    'New settlement',
    button:   'Generate',
    // Pre-generate config-screen header (canonical PageHeader idiom).
    introTitle:    'Forge a settlement',
    sizes: {
      thorp:   'Thorpe',
      hamlet:  'Hamlet',
      village: 'Village',
      town:    'Town',
      city:    'City',
      metropolis: 'Metropolis',
    },
    sizeHint: {
      thorp:   'A few households at a crossroads.',
      hamlet:  'A handful of families.',
      village: 'A market square, a temple, a militia of farmers.',
      town:    'A real economy. Guilds. A jail.',
      city:    'Politics. Districts.',
      metropolis: 'The seat of something larger than itself.',
    },
    // THE GAUGE — the commissioning desk's scale-rule size strip (Deep Craft
    // cluster 1). Figures come from data/constants POPULATION_RANGES at render;
    // no number is ever spelled here (the copy law).
    gauge: {
      label:    'Size',
      souls:    'souls',
      capMemo:  'The lighter sizes open with a free account.',
    },
    // Clerk's-note rubric heads (Deep Craft cluster 1 — the apparatus voice).
    notes: {
      errorRubric: 'Not forged',
    },
    // Mode selector (migrated from copy/strings.js `generate.*`). One verb per
    // action class: Forge (first generation) / Reforge (regenerate). "Draft" is
    // the artifact noun (draft → canon lifecycle is preserved).
    quickMode:    { title: 'Basic Generate',    cta: 'Forge a Draft' },
    advancedMode: { title: 'Advanced Generate', cta: 'Forge a Draft' },
    regenerate:   { cta: 'Reforge Draft',       confirm: 'Reforge the settlement? All unsaved placements will be lost.' },
  },

  // ── Pipeline rail ("How this was simulated") ──────────────────────────────
  pipeline: {
    title:    'How it was made',
    cogLabel:    'Worked out',
    quillLabel:  'Written with AI',
    stepRunning: 'Running…',
    stepDone:    'Done',
    stepFailed:  'Failed',
  },

  // ── Auth modal ────────────────────────────────────────────────────────────
  auth: {
    modalTitle: 'Sign in',
    signupSubtitle: 'A free account saves your settlements and opens every size.',
    discord: {
      label:       'Continue with Discord',
    },
    google:  { label: 'Continue with Google' },
    oauth: {
      // Divider shown above the Google/Discord buttons, which sit BELOW the
      // email/password form as alternatives to the primary password path.
      divider:  'or',
      // Safe, non-leaky fallback when an OAuth sign-in fails for an unknown
      // reason. The account-linking conflict message is generated in
      // lib/auth.js (describeOAuthError) so it can stay close to the error.
      failed:   'Sign-in did not complete. Try again.',
    },
    email: {
      label:       'Send a magic link',
      placeholder: 'you@example.com',
    },
    password: {
      label:    'Sign in with a password',
      show:     'Show password',
      hide:     'Hide password',
      forgot:   'Reset password',
      register: 'Create an account',
    },
    button: {
      // Each press's wait names its step.
      findingAccount: 'Finding the account…',
      checkingAnswer: 'Checking the answer…',
      settingPassword: 'Setting password…',
      // Row 140 of the apple pass (the chair's ruling of 12:18 UTC on 2026-12-19): each press's wait names its step.
      signingIn:      'Signing in…',
      creatingAcct:   'Creating account…',
      sending:        'Sending…',
      emailLink:      'Email me a sign-in link',
      createAcct:     'Create account',
      signIn:         'Sign in',
      resend:         'Resend link',
      tryAgain:       'Try again',
      differentEmail: 'Use a different email',
      backToSignIn:   'Sign in',
    },
    // Forgot-password challenge flow (the multi-step reset mode). Step 1 looks
    // the email up; step 2 asks ONE of the account's two security questions at
    // random; a correct answer mails the reset link. The user chose to reveal
    // whether an account exists, so `noAccount` is an honest miss. Formal
    // register, no contractions (auth/security copy).
    recovery: {
      lookupCta:     'Continue',
      noAccount:     'No account was found for that email. Check the spelling, or create an account.',
      intro:         'You answer one of your recovery questions, and a reset link is sent to your email.',
      noQuestion:    'This account’s password cannot be reset here now. Press “Sign in”, then “Email me a sign-in link”.',
      questionProse: 'Answer your recovery question to confirm this account is yours.',
      answerLabel:   'Answer',
      verifyCta:     'Check answer',
      sent:          'Check {email} for a reset link. It works for one hour.',
      wrongAnswer:   'That answer did not match. Check it and try again. After several wrong answers, wait a while, or press “Sign in”, then “Email me a sign-in link”.',
      tooMany:       'Too many attempts. Try again in a few minutes.',
      // The answers are counted by the hour on the server, so a few minutes would meet the same refusal.
      tooManyAnswers: 'Too many attempts. Try again in an hour.',
      unavailable:   'Your password cannot be reset at the moment. Try again later.',
      startOver:     'Use a different email',
    },
    // Set-new-password page (the recovery-link landing). When a recovery session
    // is active the form below completes the reset; otherwise the page falls back
    // to the request form. Formal register, no contractions (auth/security copy).
    setNew: {
      title:        'Set a new password',
      requestProse: 'This reset link is missing or expired.',
      newLabel:     'New password',
      confirmLabel: 'Confirm new password',
      submit:       'Set password',
      // SITE-PAGE SIGNIN 9 (the owner, 2026-12-09): the page now ends the reset link's session and goes to the sign-in.
      success:      'Password set.',
      signInNotice: 'Password set. Sign in with the new one.',
      failed:       'Your password was not set. Try again, or choose another password. If the reset link has expired, press “Sign in”, then “Reset password”.',
      requestLink:  'Reset password',
      checking:     'Checking the reset link…',
    },
    // Magic-link "check your inbox" close. {email} is interpolated; the link
    // window is a scannable spec, so a digit is acceptable there.
    magic: {
      sent: 'Check {email} for a sign-in link. It works for one hour, and keeps you signed in on the device where you open it.',
      sentAgain: 'The link was sent again.',
    },
    // Post sign-up email verification close. {email} is interpolated.
    // These power the /verify-email link-landing page, a thin status surface
    // over auth state (loading / confirmed / expired). Supabase confirms via the
    // emailed link, so there is no code field here.
    verify: {
      title:      'Confirm your email',
      confirming: 'Confirming your email…',
      confirmedTitle: 'Email confirmed',
      confirmed:  'You are signed in.',
      expired:    'This link did not confirm your email. It may have expired or already been used. Press “Sign in”, then “Email me a sign-in link”.',
      continue:   'Go to Forge',
      goSignIn:   'Sign in',
    },
    // Security questions, captured at sign-up (email/password accounts only).
    // The answers are hashed on the server and never reach the client; these
    // strings are the form labels and validation messages. Formal register, no
    // contractions (auth/security copy).
    security: {
      heading:     'Security questions',
      question1:   'First question',
      question2:   'Second question',
      answer1:      'First answer',
      answer2:      'Second answer',
      choosePrompt: 'Choose a question',
      error: {
        bothRequired: 'Choose both questions and answer each one.',
        distinct:     'Choose two different questions.',
      },
      // Non-fatal: the account exists, but the answers did not save on the first
      // try. We point the user at the account-page section that now exists for
      // setting them later (see security.account below).
      saveDeferred: 'Your account is ready. You can set your security questions later in the Account recovery questions section of your account page.',
      // Account-page section: a signed-in user sets or replaces their two
      // recovery questions here. Formal register, no contractions.
      account: {
        heading:     'Recovery questions',
        prose:       'If you forget your password, you answer one of your two questions, chosen at random, to show the account is yours.',
        statusNotSet: 'No recovery questions set.',
        // RULED-8 RQ2: the read failed, so the page does not know whether questions are set.
        statusLoadFailed: 'Your recovery questions did not load. Reload the page.',
        currentLabel: 'Current questions',
        edit:        'Set questions',
        replace:     'Replace questions',
        cancel:      'Cancel',
        save:        'Save questions',
        saving:      'Saving…',
        saved:       'Your recovery questions are saved.',
        saveError:   'Your recovery questions were not saved. Try again.',
      },
    },
    // Minimal email-confirmation landing page. The confirmation link lands here, and
    // the tab that opened it is the one that is signed in; the page leads on to Forge.
    confirm: {
      title:       'Email confirmed',
      confirming:  'Confirming your email…',
      confirmed:   'You are signed in.',
      continue:    'Go to Forge',
      failed:      'This link did not confirm your email. It may have expired or already been used. Press “Sign in”, then “Email me a sign-in link”.',
      goSignIn:    'Sign in',
    },
    placeholder: {
      email:           'Email',
      password:        'Password',
      confirmPassword: 'Confirm password',
    },
    passwordHelp: 'At least eight characters.',
    rememberMe: 'Stay signed in on this device',
    localMode:  'Sign-in is off here.',
    error: {
      generic:    'Something went wrong. Try again.',
      invalid:    'That email or password did not work. Check both and try again.',
      rateLimit:  'Too many attempts. Try again in a few minutes.',
      network:    'No network. Check your connection.',
      // A sign-in refused because the address is not yet confirmed (RULED-3 S34, T-29).
      emailNotConfirmed: 'Your email is not confirmed. Open the link in the confirmation email, or press “Email me a sign-in link”.',
      // The lines of the auth handlers. Each states what went wrong and what to do,
      // with no blame. Formal register, no contractions (auth copy). The sign-in
      // service's own message is kept for the log and never printed.
      passwordTooShort: 'Your password must be at least eight characters.',
      emailMayExist:    'That email may already have an account. Sign in, or reset your password.',
      passwordMismatch: 'Those passwords do not match.',
      passwordRequired: 'Enter a new password.',
      emailRequired:    'Enter your email.',
      signInPasswordRequired: 'Enter your password.',
      samePassword:     'That is already your password. Choose another.',
      returnExpired:    'That link did not sign you in. It may have expired or already been used. Press “Email me a sign-in link” for a new one.',
      signInFailed:     'Sign-in did not complete. Try again.',
      signUpFailed:     'The account was not created. Try again.',
      resetFailed:      'The reset link was not sent. Try again.',
      magicLinkFailed:  'The sign-in link was not sent. Try again.',
      oauthFailed:      'Sign-in did not complete. Try again.',
      // The check that a person is there (lib/humanCheck.js), read only where it is on: its token refused, and its
      // script kept out. `{ways}` is the other ways in that the form draws.
      humanCheck:       'The check against bots did not finish. Try again.',
      humanCheckBlocked: 'The check against bots did not finish. Press “Try again”. If your browser or network blocks challenges.cloudflare.com, allow it first.',
      humanCheckBlockedWays: 'The check against bots did not finish. Press “Try again”, or sign in with {ways}. If your browser or network blocks challenges.cloudflare.com, allow it first.',
    },
    // Under the press "Create account": the two slots are links, so the sentence stands in four parts.
    legal: {
      before:  'By creating an account you agree to the ',
      terms:   'Terms',
      between: ' and the ',
      privacy: 'Privacy policy',
      after:   '.',
    },
  },

  // ── Refusals ──────────────────────────────────────────────────────────────
  // ⛔ NO GATE REFUSES SILENTLY (owner ruling, ODQ §934.24(c)). Every reason a gate
  // may refuse is registered in lib/refusalReasons.js and says its piece HERE, in one
  // block, rendered by components/primitives/RefusalNotice.jsx wherever the reader
  // clicked. Before this, four surfaces each hand-rolled the same anonymous-cap
  // pre-flight and three of them answered it by navigating with nothing said.
  //
  // EACH LINE NAMES THE REASON AND THE DOOR, and every tier fact in one is
  // INTERPOLATED (config/tierFacts.js) so it can never drift from the gate that is
  // actually enforcing it (store/authSlice.js TIER_GATE).
  //
  // ⚠ `bodyRef` RATHER THAN A SECOND COPY OF A SENTENCE. Two of these failures already
  // have their words in `errors.*`, written for exactly them and pinned by the
  // error-copy register. Those reasons point at the existing key instead of restating
  // it; the walker follows the pointer and proves it resolves.
  // ⛔ A SIZE STANDS IN SMALL LETTERS INSIDE ITS SENTENCE, and every size of the ladder takes "a" (the second pass, row
  // 1034; store/settlementGenerateAction.js hands it so). "Any size" is what a free account reaches; the tests hold it.
  refusals: {
    dailyCap: {
      rubric: 'Daily limit reached',
      body:   'Sign in with a free account to keep forging, in any size.',
    },
    // The sentence names nobody's account (REVIEW-P F13): it says what the size needs.
    tier: {
      rubric: 'Size needs an account',
      body:   'A {size} needs an account. Without one you can forge a town. Sign in with a free account to forge any size.',
    },
    // The floor's own reason (§934.34); its sentence is the ceiling's since row 1034, for it is true of both.
    tierTooSmall: {
      rubric: 'Size needs an account',
      body:   'A {size} needs an account. Without one you can forge a town. Sign in with a free account to forge any size.',
    },
    // The size a 'random' roll landed on, over the ceiling.
    resolvedTier: {
      rubric: 'Size needs an account',
      body:   'The random size came out a {size}, and a {size} needs an account. Sign in with a free account to forge any size.',
    },
    generationFailed: {
      rubric:  'Not forged',
      bodyRef: 'errors.forgeStart',
    },
    staleBuild: {
      rubric:  'Not forged',
      bodyRef: 'errors.forgeUpdated',
    },
    // The engine service answered `engine_version_retired`: this page pinned an engine the
    // server no longer serves. The error and its one cure, the reload (ENGINE-3).
    engineVersionRetired: {
      rubric: 'Not forged',
      body:   'SettlementForge was updated. Reload the page.',
    },
    // The engine service's rate guard answered 429 (remote-path R3). A limit, not a fault:
    // waiting cures it, and no clock time is promised (the client cannot tell which window).
    // "From here", not "you" (the chair's wording, 2026-11-10): a signed-out reader is metered
    // by address, and behind a shared address other people can spend the limit.
    engineRateLimited: {
      rubric: 'Forge limit reached',
      body:   'Wait a while, then forge again.',
    },
    // Without an account: this address's number for the day, or the one count of everybody together, is used up (or that count is
    // closed). Signing in cures each: an account is counted by itself.
    engineSignedOutBusy: {
      rubric: 'Forge busy',
      body:   'Too many settlements were forged without an account. Sign in and you can still forge.',
    },
    // The engine service could not be reached: a network failure, a server fault, or a build
    // with no service configured (remote-path R3). The connection first. No "nothing was lost"
    // (the chair, FU-4): the fork surfaces overwrite the stored dials before a forge that may fail.
    engineUnavailable: {
      rubric: 'Forge unreachable',
      body:   'No settlement was made. Check your connection, then forge again.',
    },
    // The request carries what the engine service cannot make yet (remote-path FU-3): `{what}`
    // names it from the refusal's own inputs (lib/engineRefusal.js). No date, no "try again".
    // The `{what}` phrases are THE INTERFACE'S OWN WORDS (the chair, 2026-11-10), so the reader
    // can find the control that caused the refusal: the wizard's "Neighbour active" banner and its
    // "Use my custom content" switch. lib/engineRefusal.js picks the KEYS in this order (neighbour,
    // content, campaign); RefusalNotice resolves them and joins them with `join`.
    engineUnsupported: {
      rubric: 'Not forged',
      body:   'A settlement cannot be forged {what} yet. Leave that out, then forge again.',
      join:   ' and ',
      what: {
        neighbour: 'with a neighbour',
        customContent: 'with your custom content',
        campaign: 'in a campaign',
      },
    },
    // A section re-roll the engine service refused for its size (ENGINE-CURE 3, the chair's T-3).
    // The same town posts the same body, so "try once more" is false here: the sentence says what
    // happened, that the settlement is unchanged, and that a second re-roll meets the same limit.
    // No figure and no code. The owner's to veto.
    rerollTooLarge: {
      rubric: 'Too large to regenerate',
      body:   'The settlement is unchanged. Trying again meets the same limit.',
    },
    // Any other failure of a section re-roll through the engine service (ENGINE-CURE 3): another
    // refusal, a reply that could not be read. Before this the re-roll said nothing at all. The
    // settlement is unchanged (the lane writes nothing before the reply is in hand).
    rerollFailed: {
      rubric: 'Not regenerated',
      body:   'The settlement is unchanged. Try again.',
    },
    // The same act where the person's session has ended: trying again alone meets the same refusal.
    rerollSignedOut: {
      rubric: 'Not regenerated',
      body:   'You are signed out. Sign in, then try again.',
    },
    // No price: the admin panel is not sold, so this sentence must not read as an
    // upgrade prompt. It says whose page it is; StaffOnlyPage ends it with one link
    // onward to Create (the chair's ruling on P27, 2026-12-06).
    staffOnly: {
      rubric: 'Admin panel',
      body:   'Only the SettlementForge team can open this page.',
    },
    // ⛔ THE PRE-GENERATION OPTIONS ARE AN ACCOUNT'S (the owner, §934.34: "only hamlet,
    // village, and town can be accessed without signing in and only with everything on
    // random"; and 2026-10-30: a signed-out forge is a town). Nothing is hidden — the options are drawn and disabled, and this is the
    // sentence beside them. `{sizes}` comes from the same derivation every other unlock
    // sentence reads, so the two halves of the offer cannot drift.
    preGenLocked: {
      rubric: 'These options need an account',
      body:   'Without one, every settlement is a town left to chance. To name it, shape it and choose any size, sign in with a free account.',
    },
    // ⛔ THE REALM LEAVES THE PHONE (the owner, ODQ §934.26). The first sentence is the
    // owner's own words. The second is the DOOR — the gate law's "every gate ends in an
    // action" — and it is deliberately written to be true whether or not a settlement is
    // open: the notice's control renders only when one is, and this sentence names where
    // the same relational facts live on a phone rather than promising a map.
    realmNeedsTablet: {
      rubric: 'The Realm',
      body:   'The realm map opens on a tablet or larger screen.',
    },
    // ⛔ THE NARRATIVE LAYER READS A TOWN, IT NEVER INVENTS ONE (REVIEW-P F4). The
    // landing's "Narrate" navigated to /create with nothing said and nothing forged.
    // The sentence states the ORDER of the two acts rather than a price, because the
    // credits plate beside the button already carries the price and the reader's
    // problem here is that there is no dossier to read.
    narrateNeedsTown: {
      rubric: 'No settlement to narrate',
      body:   'Forge a settlement first.',
    },
    // ⛔ THE DESTINATION WAS KEPT AND THE REASON DROPPED (REVIEW-P F10). `{page}` is the
    // guarded route's own label from lib/routes.js, so this sentence can never name a
    // page the router does not have. The door is the form directly below it, which is
    // why this reason offers no second control of its own.
    authRequired: {
      rubric: 'Sign in to continue',
      body:   'The {page} page needs an account.',
    },
    // ── THE ACCOUNT THAT IS NOT ACTIVE (ENGINE-CURE 5, unit B2; a block of its own, so it can
    // be struck whole). The engine service refuses an account that is not active with its own
    // marker; a retry meets the same refusal, so neither sentence advises one. The forge's and
    // the re-roll's outcomes differ, so each has its own. The owner's to veto (wave 0).
    accountInactiveForge: {
      rubric: 'Account not active',
      body:   'No settlement was made. If this is wrong, write to Support.',
    },
    accountInactiveReroll: {
      rubric: 'Account not active',
      body:   'The settlement is unchanged. If this is wrong, write to Support.',
    },
    // ── end of the block
  },

  // ⛔ THE LOCKED-REALM GATE'S VALUE LINES — THE OWNER'S OWN WORDS, AND THIS IS THE ONE
  // PLACE THEY LIVE (ODQ §934.26). He replaced two bullets with one sentence, in his own
  // punctuation, and it ends on an exclamation point — which VOICE_AND_TONE §6 bans
  // everywhere. So the line is declared HERE, where `tests/copy/voiceMechanics.test.js`
  // holds a NAMED, COUNT-PINNED allowlist row for it citing this section and quoting the
  // sentence. Spelled as a component literal instead — which is where it landed first — the
  // same bang falls under the Tier-3 JSX ratchet, whose budget is ZERO and which has no
  // allowlist at all: one home, one declaration, one exception, readable beside the words.
  // `RealmLockedGate.jsx` reads this list and exports it for the palette's a11y pin.
  realmGate: {
    valueLines: [
      'Advance the realm month by month and watch the chronicle fill',
      'Access wars, religion, trade, the world!',
    ],
  },

  // ── Pricing ───────────────────────────────────────────────────────────────
  pricing: {
    pageTitle:    'Pricing',
    tiers: {
      heading:     'Plans',
      wanderer: {
        name:        'Wanderer',
        priceLabel:  'Free',
        tagline:     'For a DM trying it out.',
        cta:         'Forge a settlement',
        // Size is FREE: a free account generates ANY size up to metropolis
        // (anon visitors cap at town — signing up is what unlocks full size).
        features: [
          'Forge any size, from thorpe to metropolis',
          '3 saved settlements',
          'Share settlements to the Gallery',
          'Keep any dossier’s PDF for $2.99, yours to re-download',
          'Pay-per-use narrative refinement (credit packs)',
        ],
      },
      cartographer: {
        name:        'Cartographer',
        priceLabel:  '$5.99',
        priceSub:    'a month',
        tagline:     'For a DM running a campaign.',
        cta:         'Subscribe',
        // NOTE: size is FREE (free accounts reach metropolis), so "capital size"
        // is no longer a premium bullet. The premium product is the living
        // SIMULATION; storage/saves stays as a secondary bullet.
        // The first three are the lines a visitor reads on Forge (AnonTierTeaser.jsx).
        features: [
          'Unlimited saved settlements',
          'Campaigns',
          '30 credits every month',
          'Custom content',
          'Import settlements from the Gallery',
          'Unlimited PDF and JSON export of every settlement',
        ],
      },
      // ⛔ A CHAIR IS GIVEN, NEVER SOLD (DESIGN_FOUNDERS_HALL §1/§5, ODQ §118).
      // priceLabel/priceSub are DELETED rather than emptied: the band stops
      // rendering a price at all, and a key that exists is a key something can
      // render again. "seats remaining" is sale vocabulary the Hall's covenant
      // voice forbids; the Hall counts chairs HELD, and so does this.
      founder: {
        name:        'Founder',
        // ⛔ THE CARD'S FOCAL SLOT STILL HAS TO SAY SOMETHING, AND WHAT IT SAYS IS
        // HOW A CHAIR IS COME BY — NOT WHAT ONE COSTS. Deleting priceLabel/priceSub
        // (above) left the two tier-card readers calling t() on absent keys, and t()
        // returns the KEY when it cannot resolve: the anon teaser on /create printed
        // `pricing.tiers.founder.priceLabel` and `pricing.tiers.founder.priceSub` as
        // literal text (ODQ §934.22 item 1). `standing` is the cure at the source and
        // is DELIBERATELY NOT SPELLED LIKE A PRICE — a key named price* is a key
        // something can render as one, which is exactly why the two above stay gone.
        // ⭐ THE OWNER'S APPROVED WORDS (ODQ §934.24(3), verbatim): "the Founder card
        // under the purchase lock says what it means — 'A founding place, held until
        // launch' — not a price that does not resolve." Lane 28's interim 'By invitation'
        // (the landing closer strip's Founder badge) said HOW a chair is come by; these
        // say that and WHEN, which is the half a reader under the lock actually needs.
        // The badge's own words are untouched — this is the card's focal slot, not the
        // badge — and neither quotes money, which the purchases-locked law requires.
        standing:    'A founding place, held until launch',
        // The sub-line beneath the slot. `standingSub` is deliberately NOT spelled
        // priceSub: a key named price* is a key something can render as one, which is
        // exactly why the Founder's two price keys stay deleted (above).
        standingSub: 'Opens with the launch',
        tagline:     'Thirty chairs in the credits.',
        cta:         'Request a chair',
        chairsHeld:  '{held} of 30 chairs held.',
        features: [
          'Everything in Cartographer, with no renewal',
          'Founder badge on your dossiers',
          'Direct line to the dev (Discord)',
          'Early access to new simulators',
        ],
      },
    },
    singleDossier: {
      title:       'Just want one dossier?',
      priceLabel:  '$2.99',
      description: 'One-time payment. We’ll generate, export, and email you a full PDF. No account needed.',
      cta:         'Buy a one-shot dossier',
    },
    creditPacks: {
      heading:  'Narrative Credit Packs',
      subhead:  'A settlement’s narration costs 5 credits, or 2 on a fast model. {monthly} Larger packs cost less per credit.',
      pack:     '{credits} credits',
      perEach:  '{price}',
      best:     'Best value',
      value:    'Most popular',
    },
    faqLink: 'See the full pricing FAQ',

    // ── Simulation-led pricing variant (A/B) ───────────────────────────────
    // Selected when the `pricingSimulationCopy` flag is ON. Leads with the
    // actual premium product — the living simulation — and DELIBERATELY names
    // NO size/metropolis/capital as a premium feature (size is free). The
    // storage/saves line stays present but as a SECONDARY bullet. The
    // Wanderer variant explicitly states full-size generation is free.
    variant: {
      tiers: {
        wanderer: {
          tagline:  'For a DM trying it out.',
          features: [
            'Forge any size, from thorpe to metropolis, free',
            '3 saved settlements',
            'Keep any dossier’s PDF for $2.99, yours to re-download',
            'Pay-per-use narrative refinement (credit packs)',
          ],
        },
        cartographer: {
          tagline:  'For a DM running a campaign.',
          features: [
            'Advance time and the region runs for years',
            'Custom content',
            'Unlimited saves',   // secondary bullet — storage stays
            'Unlimited PDF and JSON export of every settlement',
            '30 narrative credits every month, then pay-per-use packs',
          ],
        },
        founder: {
          tagline:  'The whole living simulation. By invitation.',
          features: [
            'Everything in Cartographer, with no renewal',
            'Founder badge on your dossiers',
            'Direct line to the dev (Discord)',
            'Early access to new simulators',
          ],
        },
      },
    },
  },

  // ── The "What the Realm unlocks" value ladder ────────────────────────────
  // Three rungs (anon TRIES / free SAVES + full-size generation / premium
  // SIMULATES), lens-labeled. Size is FREE — it lives on the FREE rung, never
  // pitched as premium. Rendered on the About landing + the canonical
  // premium-value surface (PricingPage). Lens labels tailor the headline to
  // the reader (new DM → "a great town in seconds"; worldbuilder → "a living
  // region you can run").
  valueLadder: {
    heading:  'Accounts and tiers',
    // {size} and {price} print from the config (LivingWorldTab.jsx :: LADDER_VARS).
    rungs: {
      tries: {
        tier:    'No account',
        body:    'Forge a settlement with no account, up to a {size}.',
        cta:     'Forge a settlement',
      },
      saves: {
        tier:    'Free account',
        // Full-size generation belongs to the FREE rung — size is not premium.
        body:    'Forge any size, from thorpe to metropolis, and save your work. Keep any dossier’s PDF for {dossierPrice}.',
        cta:     'Create a free account',
      },
      simulates: {
        tier:    'Cartographer',
        body:    'Advance time across a realm of your canon settlements, and save as many settlements as you like. {price} a month.',
        cta:     'See what the Realm unlocks',
      },
    },
  },

  // ── AI feature labels (with inline cost) ─────────────────────────────────
  // Cost is interpolated at call time so we never drift between UI + ledger.
  ai: {
    narrative: {
      button:      'Generate narrative ({cost} credits)',
      shortLabel:  'Narrative',
      running:     'Composing the thesis…',
    },
    progression: {
      button:      'Generate progression ({cost} credits)',
      shortLabel:  'Progression',
      running:     'Tracking what changed…',
    },
    insufficient: 'You need {cost} credits for this. You have {balance}.',
    buyMore:      'Buy more credits',
    // Inline "Polish with AI" hook + CTA shown on the dossier (migrated here
    // from the retired copy/strings.js so there is one copy registry).
    inlineHook:   'Want table-ready prose?',
    polishCta:    'Narrate with AI',
    // Cost is interpolated at call time. Follows the house convention (see
    // ai.narrative.button / ai.insufficient) of always pluralizing "credits" —
    // the narrative cost is 3 (fast 2), so the singular case never renders.
    // The price alone (the chair's N-136 point 2 (g)): a price is a promise; the working and the
    // reassurance that stood beside it went.
    inlineHint:   '{cost} credits',
    // In the price's place while the account's free narration is unused (MEND 2 (D)), in the Account page's own words.
    freeHint:     'Your first narration is free.',
    // Regenerate verbs (migrated from copy/strings.js `ai.*`).
    regenerateCta:  'Narrate again',
    regenerateHint: '{cost} credits · replaces the narration',
  },

  // ── THE ONE DOOR (C13) — the single Surveyor entry + the proposal register ─
  // `label` carries the manager's suggested wording over the owner's literal
  // "AI / ask me anything" — VETOABLE (recorded in the C13 report); a veto is a
  // one-string edit here. `proposed` is the owner's ruling line VERBATIM (the
  // draft-slip small-cap register; its em-dash is owner-specified copy).
  surveyorDoor: {
    label:        'Ask the Surveyor',
    heading:      'The Surveyor',
    close:        'Close the Surveyor',
    promptLabel:  'Ask the Surveyor about this page, or tell it what to make',
    placeholder:  'Ask about what you are looking at, or describe what you want made…',
    routeHint:    'Questions, session recaps, content, styles, builds.',
    route:        'Take it to the Surveyor',
    openAnalyst:  'Open the analyst',
    openInterview: 'Ask the world',
    openWorkshop: 'Open the workshop',
    proposed:     'PROPOSED',
    analystFrom:  'The analyst replies',
    youAsked:     'You asked',
  },

  // ── Durable canon-command recovery ───────────────────────────────────────
  // The transport may fail after durable authority commits. These messages
  // distinguish a recovered commit, a proved-absent retry, an unresolved
  // journal, and a terminal no-commit result without asking the user to infer
  // persistence from a network error.
  canonRecovery: {
    applied:          'Durable authority confirmed the original commit. Its saved projection and receipt are restored.',
    provedAbsent:     'Durable authority proved there was no earlier commit. The exact idempotent command was retried and confirmed.',
    terminalNoCommit: 'Durable authority confirmed that this command did not commit. Start a fresh review before trying the change again.',
    unresolved:       'The durable journal still has no final outcome. Nothing was retried.',
    unavailable:      'The durable journal could not be checked. Nothing was retried.',
    stale:            'The owner, save, or reviewed revision changed during recovery. Nothing was projected here.',
    unconfirmed:      'The durable recovery attempt did not produce a confirmed projection. Nothing is being reported as applied.',
    ambiguous:        'The network answer was ambiguous. Check durable authority before retrying this canon change.',
    receiptLabel:     'Durable receipt',
    eventFallback:    'canon event',
    checkOutcome:     'Check durable outcome',
  },

  // ── Tab intro lines (italic, prose-l, beneath each tab title) ────────────
  // Source: UI Redesign §18.9. These set the tone for each tab in one line.
  // The tab intro ledes — the poetic one-line captions under each dossier tab
  // title — were removed as a FAMILY per owner order (2026-07-22): no static
  // poetic lede renders on any dossier tab (order 4 removed 'overview' first; this
  // removes the rest). The namespace is kept (empty) so the copy namespace guard
  // still finds it, and TabIntro (components/new/Primitives.jsx) renders nothing
  // for an absent key, so every remaining <TabIntro> call heals to no element.
  tabs: {},

  // ── Onboarding (UI Redesign §18.6 / §18.7). The coach's one key left with the card of next steps, its one reader (the
  // owner's word of 2026-12-15); the namespace is kept (empty) so the copy namespace guard still finds it.
  onboarding: {},

  // ── Guidance layer (W-GUIDE-1) — the plain register ──────────────────────
  // The house voice for the guidance whispers registered in
  // src/domain/display/guidanceRegistry.js. Software about software: no persona,
  // no second person costume. W-GUIDE-2 adds the Surveyor's-notes register
  // (guidanceNotes) alongside these; the registry SHAPE is ready for it.
  guidance: {
    // W-COMPOSER-2: the realm forcing surface + the docket (mechanism whispers).
    realmOrders: 'Anything the world can do, you can order. Orders stage as proposals; the walls hold even under force.',
    realmDocket: 'The realm’s staged future, in the order the tick will consume it. Every entry stays editable or cancelable until then.',
    // The absorbed HelpPopover compendium hints (§5) — title + body per config
    // topic, moved out of the component's inline COMPENDIUM_HINTS. The anchor
    // (glossaryRef) lives in the registry so the lifeline link cannot drift.
    compendium: {
      tradeRoute: {
        title: 'Trade route',
        body: 'Set how goods, news and trouble move through the settlement. A crossroads brings variety, a river brings food, and an isolated place has thin services and deep secrets.',
      },
      terrain: {
        title: 'Terrain',
        body: 'Set what the settlement can produce, defend and rely on. A coastal settlement imports grain; a mountain hold exports stone.',
      },
      culture: {
        title: 'Cultural tradition',
        body: 'Set the people’s names, the words for institutions and offices, and the look of the place.',
      },
      monsterThreat: {
        title: 'Regional threat',
        body: 'Set how near the monsters are. In a safe heartland they are rumours; on an active frontier patrols are out; in an embattled region the militia matters most and doors are locked at dusk.',
      },
      magicLevel: {
        title: 'Magic in the world',
        body: 'Yes: magic shapes which institutions stand and who lives there. No: a historical settlement with no magic.',
      },
      tier: {
        title: 'Size',
        body: 'Set how many people live here. A larger settlement holds more institutions and districts, and meets other troubles.',
      },
    },
    // ── The Surveyor's-notes register (W-GUIDE-2, §4) ─────────────────────
    // The in-world persona voice: scripted marginalia the map's keeper reads
    // at rest-points. Second person REQUIRED (the register guard); UI-verbs
    // (click/tap/button/menu) BANNED — those belong to the plain register.
    // Selected by guidanceNotes.js (FNV-1a over a stable id); rendered by
    // SurveyorNote.jsx (the ✦ eyebrow + serif prose + "— S." signature).
    // Keys are addressed by guidanceNotes.NOTE_LINES; the walker binds both
    // directions so prose and keys cannot drift.
    notes: {
      library: {
        empty: {
          a: 'Your shelves stand empty, and that is only the first morning of your survey. Every realm here began exactly where yours does now.',
          b: 'You have an empty study and a whole country to chart; start with one settlement and let the rest of your library grow around it.',
        },
        first: {
          a: 'Your first settlement is on the shelf now. Keep it, and it will still be here when you return to build the next.',
          b: 'You have made your first mark; the settlements that follow will feel like neighbours to it, not strangers.',
        },
        onward: {
          a: 'Your library has grown past a single page. Try binding two of your settlements as neighbours, and watch their fortunes start to lean on one another.',
          b: 'You have kept enough now to see the pattern in your own hand; the realm rewards a keeper who lets places touch.',
        },
      },
      realm: {
        empty: {
          a: 'You are looking at an unmarked realm; set down your first holdings and the distances between them become something the simulation can read.',
          b: 'Your map waits for its first settlement. Once you place one, the roads, the borders, and the reach of each become yours to shape.',
        },
        first: {
          a: 'You have set your first stone on the realm; freeze its geography when you are ready, and the world will remember where everything stands.',
          b: 'Your realm has one fixed point now. The more you place, the more the country between them starts to matter.',
        },
        onward: {
          a: 'You have a realm worth advancing; let a season pass and see which of your settlements thrives and which one you will need to tend.',
          b: 'Your country has grown crowded enough to have its own weather. Let time run, and read what the year does to the places you made.',
        },
      },
      dossier: {
        empty: {
          a: 'You have not yet forged a place to read about; make one, and this page fills with a country of reasoning that is wholly yours.',
          b: 'Your dossier stays unwritten until you generate; the moment you do, everything on it will have been decided for reasons you can inspect.',
        },
        first: {
          a: 'You are reading the simulator’s own reasoning here, not a tale told at you; every line was decided before you arrived.',
          b: 'You will find no invented facts in your dossier. Each figure was reasoned from the last, and you can trace any of them home.',
        },
        onward: {
          a: 'You have read enough dossiers to argue with one; when a figure surprises you, follow it back and see what the simulator weighed.',
          b: 'Your eye has learned this page. Look now for what the place is quietly straining under, and you will see its next year coming.',
        },
      },
      simulation: {
        empty: {
          a: 'You hold a realm that has never yet been advanced; give it a season, and you will learn more of it than any single dossier can tell.',
          b: 'Your country is holding its breath, unadvanced; let time pass through it and watch which of your choices the world decides to keep.',
        },
        first: {
          a: 'You have let the world move for the first time. Nothing here waits politely for you; a place you neglect will change on its own.',
          b: 'Your realm has taken its first breath without you; return often, for the country keeps its own calendar whether you watch or not.',
        },
        onward: {
          a: 'You have watched a few seasons turn; trust the pressures the simulator raises, for they read the year better than a hunch of yours will.',
          b: 'Your world has a memory now. What you let pass last season is quietly shaping the trouble you will meet in this one.',
        },
      },
      floor: {
        library: {
          a: 'You are the keeper of this library, and it grows only as fast as your own hand fills it.',
          b: 'Your shelves hold exactly the country you have chosen to make, and no more.',
        },
        realm: {
          a: 'You hold the whole realm in your keeping; every place upon it stands where you set it.',
          b: 'Your map is only as settled as you have made it, and it waits on your next mark.',
        },
        dossier: {
          a: 'You can trust what your dossier tells you, because none of it was invented to please you.',
          b: 'Your reading of a place goes only as deep as the questions you bring to it.',
        },
        simulation: {
          a: 'You set the world in motion, and thereafter it keeps its own counsel between your visits.',
          b: 'Your country lives on its own clock now, and it will not pause its year to wait for you.',
        },
      },
    },
    // ── Empty-state invitations, plain register (W-GUIDE-2 §8) ────────────
    // House voice for the non-persona empty seams (realm dashboard). Software
    // about software: no ✦, no "— S.", no second-person costume.
    invitations: {
      realm: 'A realm begins with a single holding. Place your first settlement, and the map starts reading the distances between them.',
    },
  },

  // ── Account page ─────────────────────────────────────────────────────────
  account: {
    displayName:           'Display name',
    displayNameLine:       'What the site calls you. It is not public.',
    setDisplayName:        'Not set',
    // The public name's own form (MEND 2 (M); the chair's words, HELD). Each press's spoken name starts with its printed word.
    publicName: 'Public name',
    publicNameChange: 'Change public name',
    publicNameSave: 'Save public name',
    publicNameCancel: 'Cancel the change',
    publicNameRule: '3 to 24 letters, numbers or underscores. Links to your page under the old name stop leading to you.',
    publicNameRefusal: {
      taken: 'That name is taken. Choose another.',
      notAllowed: 'That name cannot be used. Choose another.',
      likeId: 'That name looks like an account ID. Choose another.',
      rule: 'Use 3 to 24 letters, numbers or underscores.',
      failed: 'The name was not changed. Try again.',
    },
    subscriptionHeading:   'Subscription',
    profileHeading:        'Profile',
    cardCurrentTier:       'Plan',
    planUnread:            'Your plan did not load. Reload the page.',
    cardCredits:           'Credits',
    cardSaves:             'Saved settlements',
    fullAccess:            'Full access',
    seeCreditPacks:        'See credit packs',
    // Referral card (107). The founder variant swaps the reward: a free month
    // is worthless against a lifetime seat, so founders earn credits instead.
    referralLabel:         'Refer a friend',
    referralBody:          'Give your account ID to a friend. When they enter it at their first subscription and pay for their first month, you each get a free month of Cartographer. Only one free month can wait on your account at a time.',
    referralBodyFounder:   'Give your account ID to a friend. When they enter it at their first subscription and pay for their first month, they get a free month of Cartographer and you get 10 credits.',
    referralCopy:          'Copy account ID',
    referralCopied:        'Copied',
    referralLoading:       'Loading your account ID…',
    referralNoId:          'Your account ID did not load. Reload the page.',
    // Redeem block (107). Unknown / expired / exhausted codes all read the
    // same line on purpose, mirroring the validator's anti-enumeration.
    redeemLabel:           'Redeem code',
    redeemPlaceholder:     'SFC-XXXXXXXXXXXX',
    redeemApply:           'Apply',
    redeemChecking:        'Checking the code…',
    redeemValid:           'Code accepted.',
    redeemAlreadyUsed:     'This account has used that code.',
    redeemInvalid:         'That code is not valid. Check it and try again.',
    redeemCheckFailed:     'The code was not checked. Try again.',
    redeemUnavailable:     'Codes cannot be checked here.',
    redeemChoosePurchase:  'Choose a purchase',
  },

  // ── Gallery (public dossier listing) ────────────────────────────────────
  gallery: {
    // The tier's stock painting stands in for a settlement that has no picture of its own
    // (§934.32): the alt says so, so a reader is never told the painting IS the place.
    stockImageAlt: 'A painting of a typical {tier}, not of {name}.',
    eyebrow:      'From the community',
    pageTitle:    'Gallery',
    pageSubtitle: 'Settlements other DMs have shared. Click a tile to read its dossier.',
    forgeYourOwn: 'Forge your own',
    untitled:     'Untitled settlement',
    emptyTitle:   'No settlements shared yet.',
    emptyFilteredBody: 'No settlements match.',
    // "Only yours" and "Only private links" with nothing of one's own to show; a phone, which does not share, prints `emptyMine` alone.
    emptyMine:    'You have shared no settlements yet.',
    emptyMineHow: 'Share one from its page, under “Community”, “Sharing”.',
    emptyPrivate: 'None of your settlements has a private link.',
    clearFilters: 'Clear filters',
    // A search or filters that find nothing: the one act clears both (GalleryList), named by its result (STRICT D, D67).
    showAll:      'Show all settlements',
    loadError:    'The Gallery did not load.',
    // The recovery beside that line: re-runs the reader's current query.
    retry:        'Try again',
    backToList:   'Back to the Gallery',
    // What hiding does, said once on every screen where a share's eyes are set (the share veil's bar, the
    // fourteenth chair's record; adopted by the sixteenth chair, the owner's veto on wordings standing).
    hidingIsNotProtection: 'A person, institution, power, past event or tension you hide keeps its name on the page.',
  },

  // ── The page not found (NOT FOUND 1, units (n1) and (n2); the owner's word of 2026-12-16, which replaces the
  //    small notice over Create). Set letter for letter by the twenty-first chair; the owner's to strike.
  //    components/NotFoundPage.jsx: the title, the line, and its gold button's words for each of its doors. ──
  notFound: {
    title:     'Page not found',
    body:      'Check the address.',
    toHome:    'Go to the home page',
    toGallery: 'Go to the Gallery',
  },

  // ── Narrative drift modal — RETIRED. Its consumer (NarrativeDriftModal,
  //    the pre-apply gate for the Roster & Tune editor) was deleted in
  //    86fffff; the keys stay only because tests/copy/copy.test.js pins
  //    them. Drop this block together with that test's narrativeDrift
  //    cases. The post-apply replacement lives under `staleNarrative`. ─────
  narrativeDrift: {
    headingSeismic:    'This is a big change.',
    headingStructural: 'This change will drift the narrative.',
    body:              'The narrative layer on this save reasons about the facts you’re changing. A mechanical substitution won’t keep the prose honest. The thesis, power blurbs, and institution descriptions were written against the old state.',
    pickOne:           'Pick one:',
    regenerateTitle:   'Apply & Regenerate Narrative',
    regenerateBody:    'Full re-run against the new state. Spends {cost} credits.',
    progressTitle:     'Apply & Progress Narrative ({cost} credits)',
    progressBody:      'Evolve the existing narrative. Preserves voice and named NPCs.',
    revertTitle:       'Apply & Revert to Raw',
    revertBody:        'Clear the narrative and show raw data. No credits. Chronicle history is preserved.',
    cancelLabel:       'Cancel without applying',
    ariaCancel:        'Cancel',
  },

  // ── Stale narrative modal (post-apply: the prose no longer matches) ─────
  // Fires AFTER an event or batch has committed on a narrated save. The
  // change is already applied and stays applied — there is no cancel, only
  // "re-run the narrative now" or "carry on with the raw simulation".
  //
  // The body's archive sentence is the eventNarrativeSnapshots cap
  // disclosure (Wave R-1, atlas A20): applying an event stamps the
  // pre-event settlement narrative into the save's aiData archive, which
  // keeps only the last MAX_EVENT_NARRATIVE_SNAPSHOTS (10) entries — this
  // surface is the user-facing moment of that stamp. The archive has no
  // reader surface yet; Wave R-2 mounts the reader and carries this
  // disclosure to it. tests/copy/narrativeArchiveDisclosure.test.js pins
  // the sentence to the real cap constant.
  //
  // The archive sentence is CONDITIONAL on purpose (R-1 must-fix): the modal
  // fires for any narrated save (aiSettlement OR aiDailyLife), but both stamp
  // writers (settlementSlice applyEvent tail + canonEventCommandTransaction)
  // archive only the SETTLEMENT narrative on the save row. A daily-life-only
  // save shows this modal and archives nothing, so the claim keys on exactly
  // the writers' condition — "carries a settlement narrative" — and stays
  // true in every reachable state. Same pin file covers the state truths.
  staleNarrative: {
    heading:         'The narrative is now out of date.',
    body:            'Your change is applied. The prose on this save was written against the previous state, so it does not yet know what just happened. If this save carries a settlement narrative, the version that stood before each event is stamped into the save’s archive, which holds only the last 10.',
    regenerateTitle: 'Regenerate narrative',
    regenerateBody:  'Re-run the narrative against the new state. Spends {cost} credits.',
    continueTitle:   'Continue without narrative',
    continueBody:    'No credits spent.',
    ariaClose:       'Close',
  },

  // ── Purchase modal (credit packs + single dossier) ──────────────────────
  purchase: {
    title:             'Buy credits',
    subtitle:          'Purchased credits never expire and apply to every narrative refinement feature (monthly Cartographer credits reset each cycle).',
    packsHeading:      'Credit packs',
    bestLabel:         'Best value',
    valueLabel:        'Most popular',
    perCreditTemplate: '{price}/credit',
    failureMessage:    'Checkout could not start. Try again.',
    // Redeem-code disclosure (107). The code is checked as it is entered (the
    // read-only validator Account asks); create-checkout re-validates and
    // reserves it, and the purchase proceeds either way.
    haveCode:          'Add a code',
    codeLabel:         'Redeem code',
    codePlaceholder:   'SFC-XXXXXXXXXXXX',
    codeFreeMonth:     'Code accepted. It pays for a month of Cartographer.',
    codeCredits:       'Code accepted. Its credits are added once you pay.',
    codeUsed:          'This account has used that code.',
    codeInvalid:       'That code is not valid. Check it and try again.',
    // Referral intent field (107). A rejection is a note, never a blocker.
    referredByLabel:       'Referred by someone? Their account ID',
    referredByPlaceholder: 'SF-XXXXXXX',
    referredByRecord:      'Record referral',
    referredByRecording:   'Recording…',
    referralRecorded:      'Referral recorded. When you pay for your first month, your next one is free. If a code makes the first month free, the next one is not.',
    referralSelf:          'That is your own account ID. The referral was not recorded.',
    referralUnknown:       'No account has that ID. The referral was not recorded.',
    referralAlready:       'A referral is already recorded on this account.',
    referralCap:           'That account has reached its referral limit. The referral was not recorded.',
    referralInactive:      'This account is not active, so the referral was not recorded.',
    referralTooMany:       'The referral was not recorded. Try again in an hour.',
    referralFailed:        'The referral was not recorded. Try again.',
  },

  // ── The pictures of a message to Support (components/support) ─────────────
  supportPictures: {
    add: 'Add pictures',
    hint: 'Optional, up to four. You can also drop or paste them here.',
    chosen: 'Picture {n}, {name}',
    remove: 'Remove',
    removeNamed: 'Remove {called}',
    tooMany: 'A message can carry four pictures.',
    wrongKind: '“{name}” is not a PNG, JPEG or WebP picture.',
    notRead: '“{name}” could not be read as a picture.',
    sent: 'Picture {n} of {count}',
    whole: '{called}, whole',
  },

  // ── Errors (user-facing only — internal logs stay in console) ────────────
  errors: {
    // The Account page's own failures (NEW WORDS 13, rows 907, 908, 914, 918, 936, 990).
    ticketsLoadFail: 'Your tickets did not load. Press “Reload”.',
    ticketLoadFail: 'This ticket did not load. Go back to tickets and open it again.',
    ticketCreateFail: 'Your ticket was not created. Try again.',
    ticketReplyFail: 'Your reply was not sent. Try again.',
    ticketCreateTooMany: 'Your ticket was not created: too many messages this hour. Try again later.',
    ticketReplyTooMany: 'Your reply was not sent: too many messages this hour. Try again later.',
    supportPicturesFail: 'Nothing was sent, because the pictures did not go through. Try again, or remove them.',
    deletionSendFail: 'Your deletion request was not sent, and you are still signed in. Try again, or write to Support.',
    autoReloadSaveFail: 'Your auto-reload settings were not saved. Try again.',
    usageLoadFail: 'Your usage did not load. Reload the page.',
    aiModelSaveFail: 'Your AI model was not saved. Try again.',
    billingOpenFail: 'The billing page did not open. Try again, or write to Support.',
    accountInactive: 'This account is not active. Write to Support.',
    saveFailed:   'Not saved. Your work is still on screen. Try again.',
    libraryFull:  'The Library is full. Delete a saved settlement, then save again.',
    loadFailed:   'That dossier could not be loaded. Reload the page.',
    generateFail: 'Try again.',
    aiUnavailable: 'The Surveyor is unavailable. Wait a while, then try again.',
    // Vision V-H (R-23): user-facing failure copy routed off component literals
    // into the register, so failures speak in one voice and the i18n door stays open.
    forgeStart:        'Try again.',
    // lib/staleDeploy.js: a tab left open across a deploy. forgeUpdated replaces
    // forgeStart when the failure was a chunk of the previous build (HomeHero is lazy,
    // so the register is loaded there; the EAGER notice keeps its own literals).
    forgeUpdated:      'SettlementForge was updated. Reload the page.',
    realmSlots:        'The Library has no room for a realm this size. Delete some settlements, then try again.',
    realmBuild:        'The realm was not built. Try again.',
    mapExport:         'The map could not be exported. Try again.',
    mapShareFail:      'The map could not be made ready to share. Try again.',
    prefSave:          'That preference was not saved. Try again.',
    galleryCollection: 'This collection could not be shown.',
    galleryDossier:    'This settlement could not be shown.',
    galleryView:       'The Gallery could not be shown.',
    // Fold seams (quintuple fold): literals migrated off components so the
    // error-copy ratchet (tests/lint/errorCopyBaseline.test.js) stays honest.
    chronicleFail:      'The chronicle was not written. Try again.',
    corpusDeclined:     'No lines were drafted. Try again.',
    corpusEmpty:        'No lines were drafted. Describe them in other words, then try again.',
    // Vision V-N (V-26a): the Interview follow-on surfaces its transport failure through
    // the register (the setPendingError path), one voice with the analyst's sibling.
    interviewUnavailable: 'The question was not answered. Try again.',
    // SB5 (error-copy burn-down): gallery + draft-export literals migrated off
    // their components so the ratchet keeps shrinking toward zero.
    reportSendFail: 'The report was not sent. Try again.',
    galleryLoadFail: 'These settlements did not load. Reload the page.',
    galleryMoreFail: 'More settlements did not load. Try again.',
    voteSaveFail:   'Your like was not saved. Try again.',
    // WORDS 2, group B2 (the owner's sheet of 2026-12-21): the Gallery comments' failures, routed through the register.
    commentsLoadFail:  'Comments did not load. Reload the page.',
    commentsReadFail:  'Comments did not load. Reload the page.',
    commentsMoreFail:  'More comments did not load. Try again.',
    commentPostFail:   'The comment was not posted. Try again.',
    commentTooMany:    'The comment was not posted: too many this hour. Try again later.',
    commentPaused:     "You cannot comment until your ticket {ticket} is resolved. It is in Account, under “Support”.",
    replyPostFail:     'The reply was not posted. Try again.',
    replyUnread:       'Your reply was posted. Reload the page to see it.',
    commentDeleteFail: 'The comment was not deleted. Try again.',
    commentLikeFail:   'Your like was not saved. Try again.',
    pdfExportFail:  'The PDF was not made. Try again.',
    // T3 (error-copy burn-down): the last raw component error literals routed
    // through the register so every failure speaks in one voice and the i18n
    // door stays open. Detail still goes to console; the user reads house voice.
    dossierSection:      'This section of the dossier did not load.',
    exportFail:          'The {kind} was not made. Try again.',
    libraryLoadFail:     'The Library did not load. Check your connection, then reload the page.',
    reactivateNeedsSlot: 'You have 3 active settlements, the limit. Delete one, then reactivate this one.',
    reactivateSlotsFull: 'You have 3 active settlements, the limit. Delete one, then try again.',
    reactivateFail:      'That settlement was not reactivated. Try again.',
    persistFail:         'That change was not saved. The Library is back as it was.',
    libraryPdfFail:      'The PDF was not made. Try again.',
    worldBookFail:       'The world book was not made. Try again.',
    feedbackSendFail:    'The message was not sent. Try again.',
    shareCanonFirst:     '{action} before sharing this dossier publicly.',
    publishBlocked:      'It was not shared: its food figures contradict each other. Write to Support.',
    publicBlocked:       'It was not made public: its food figures contradict each other. Write to Support.',
    mapPlaceFail:        'That placement could not be saved. Try again.',
    mapLoadFail:         'The map did not load. Try again.',
    mapNotReady:         'The map is not ready yet. Give it a moment, then try again.',
    mapSaveFail:         'The map could not be saved. Try again.',
    mapRegenFail:        'The map could not be regenerated. Try again.',
    mapRender:           'The map could not be shown.',
    importTooLarge:      'That file is over 32 MB, the most that can be imported.',
    importNotesUnreadable: 'That file could not be read. Choose another file.',
    importUnreadable:    'That file could not be read. Download a fresh export and import it.',
    importReconcileFail: 'That file could not be compared with this campaign. Choose another file.',
    importUnsupported:   'That file is not an export file. Choose another file.',
    importDecisionsOpen: 'Make a choice for every settlement before previewing.',
    importApplyFail:     'The changes were not applied. Try again.',
    importCommandFail:   'The import did not finish. Check your Library before you try again.',
    importRecoveryFail:  'Your choices were not saved as a file. Try again.',
    deleteConfirmPhrase: 'Type {phrase} to confirm.',
    seatCodeSent:        'A confirmation code was sent to your email.',
    seatSoldBack:        'Your chair has been sold back. Your payout follows.',
    buybackStartFail:    'The buyback did not start. Try again.',
    buybackFail:         'The buyback did not finish. Try again.',
    pwEnterBoth:         'Enter your current and new password.',
    pwTooShort:          'Your password must be at least eight characters.',
    pwMismatch:          'The new passwords do not match.',
    cropFail:            'The image was not cropped. Try again.',
    imageLoadFail:       'That image could not be read. Choose another.',
    imageUploadFail:     'The image was not uploaded. Try again.',
    mapImageFail:        'The map image was not imported. Try again.',
    previewFail:         'The preview could not be made. Try again.',
    realmAdvancingSaveLater: 'The realm is advancing. Give it a moment, then save your rules.',
    rulesSaveFail:       'The rules could not be saved. Try again.',
    advanceContinueFail: 'The advance could not continue. Try again.',
    decisionChanged:     'This decision had changed, so your answer was not recorded. Open Decisions again.',
    answerNotRecorded:   'Your answer was not recorded. Try again.',
    proposalReceiptMissing: 'Your answer was not confirmed. Reload the page to see what was recorded.',
    canonRecoveryOpenFail: 'The check did not go through. Try again.',
    worldClockStartFail: 'The realm could not be canonized. Try again.',
    namingFail:          'That name was not saved. Try again.',
    // THE CIVILITY REFUSALS (DESIGN_PROFILE_IMAGE.md §9). Polite and
    // NON-ACCUSATORY by explicit design: no moralising, no lecture, and never an
    // echo of the matched word — checkCivility does not even return it, so no
    // surface can. Each carries a mistake path in the same breath, because false
    // positives are support tickets, not an appeals court. The guard rejects a
    // string, never a person, and the copy has to sound like that is true.
    civilityName:        'That name cannot be used. If this is wrong, write to Support.',
    civilityComment:     'That comment cannot be posted. If this is wrong, write to Support.',
    civilityShareText:   'Some of that wording can’t be published. If this is wrong, write to Support.',
    // THE PROFILE-IMAGE PIPELINE (DESIGN_PROFILE_IMAGE.md §3). Registered as a
    // burn-down correction: the identity section shipped its own failures as raw
    // literals and reddened the error-copy ratchet. The WORDING here is the
    // wording that shipped, character for character — this is a plumbing move
    // onto t(), deliberately NOT a copy revision, so nothing a user reads shifts.
    avatarReadFail:      'That image could not be read. Choose another.',
    avatarUploadSignIn:  'Sign in to upload a profile image.',
    avatarSaveFail:      'The profile image was not saved. Try again.',
    avatarUploadFail:    'The image was not uploaded. Try again.',
    avatarRemoveSignIn:  'Sign in to change the profile image.',
    avatarRemoveFail:    'The profile image was not removed. Try again.',
    notesSaveFail:       'Those notes were not saved. Your text is still here. Try again.',
    timelineUndoBlocked: 'The last event cannot be undone.',
    timelineUndoUnavailable: 'There is nothing to undo.',
    customContentSampleFail: 'The sample settlement could not be forged. Try again.',
    customContentSaveFail: 'The item was not saved. Try again.',
    customContentArchiveFail: 'The item was not archived. Try again.',
    customContentChangeUnconfirmed: 'The change was not confirmed. Reload the page to see what was saved.',
    customContentArchiveLoadFail: 'The archived items did not load.',
    customContentRestoreFail: 'The item was not restored. Try again.',
    customContentRestoreRefreshFail: 'The item is restored, but this list is not up to date. Reload the page.',
    customContentHistoryLoadFail: 'The versions did not load.',
    customContentVersionRestoreFail: 'The version was not restored. Try again.',
    customContentHistoryRefreshFail: 'The version is restored, but this list is not up to date. Reload the page.',
    // CHARSET (HORIZON): what the paid surfaces can actually DRAW. Every hint is
    // a copy key the wall names, never prose the wall composes, and every one
    // speaks the product noun for the surface rather than its class token. The
    // author is told what cannot be printed and where; nothing is ever stripped,
    // folded or rewritten without a click.
    customContentCharset: {
      uncovered_codepoint: '{surfaceName} cannot print {char} (character {position}).',
      control_character: 'Character {position} is a hidden code, so it cannot be saved. Remove it.',
      bidi_override: 'Character {position} turns the direction of reading, so it cannot be saved. Remove it.',
      invisible_format: 'Character {position} is invisible and would vanish when printed. Remove it, or use a plain space.',
      malformed_encoding: 'One character is damaged, so this text cannot be saved. Type that word again.',
      length: 'This field holds {actual} characters. The limit is {max}.',
      normalise: 'Mend the letters',
      surface: {
        'web-display': 'The page',
        'dossier-pdf': 'The dossier PDF',
        'campaign-pdf': 'The campaign book',
        'world-book': 'The world book',
        foundry: 'The Foundry export',
        'json-export': 'The JSON export',
      },
    },
  },

  // ── Command palette (V-H R-20; SB5 routed its strings off inline literals) ──
  palette: {
    dialogLabel:  'Go to',
    inputLabel:   'Go to a page, a settlement or an NPC',
    placeholder:  'Search this site: Gallery',
    resultsLabel: 'Results',
    pageHint:     'Page',
    goTo:         'Go to {label}',
    emptyNoMatch: 'No page, settlement or NPC by that name.',
    // Before the Library is read, no search answers with a no.
    libraryLoading: 'Opening the Library…',
    libraryFailed: 'The Library did not load. Check your connection, then reload the page.',
  },

  // ── Verb registry (P124 / C-1) ───────────────────────────────────────────
  // Single source of truth for action verbs. The critique flagged
  // Begin/Forge/Generate/Roll/Reroll/Regenerate competing on the same
  // surfaces. We commit to Forge (first generation), Reforge (regenerate),
  // Reroll (one section only), Narrate (AI prose), with explicit loading
  // verbs. Centralizing here means a future tone shift is one file edit.
  verbs: {
    forgeTpl:    'Forge a {tier}',
    forge:       'Forge',
    reforge:     'Reforge',
    rerollTpl:   'Reroll {section}',
    narrate:     'Narrate',
    forging:     'Forging…',
    narrating:   'Narrating…',
    rerolling:   'Rerolling…',
  },

  // ── Save / signup / cap surfaces (P101 / X-3) ────────────────────────────
  save: {
    button:        'Save',
    primary:       'Save to Library',
    // THE NOUN FOLLOWS THE TIER (ODQ §934.22 item 3). This key had NO consumer and said
    // something different from the live button beside it, which is how a village came to be
    // asked to save a 'town'. One string now, filled from the settlement's own tier.
    signupButton:  'Save with a free account',
    // Migrated from copy/strings.js `save.*`.
    cloud:     'Save Draft to Cloud',
    saved:     'Draft saved',
    // The campaign chosen on the Forge page that the first save could not join (MEND 1 (E); the chair's words, 23:04 UTC on 2026-12-21).
    notJoined:     '{name} was saved, but did not join {campaign}. Add it from the Library.',
    notJoinedGone: '{name} was saved, but did not join its campaign. Add it from the Library.',
  },

  // ── Detail-view actions (migrated from copy/strings.js `detail.*`) ────────
  detail: {
    canonizeCta:  'Canonize for Campaign',
    canonizeHint: 'Future changes become events on a timeline.',
    canonizeAfter:  'Canon. Changes from here become campaign events.',
    resetToDraft:   'Reset to Draft',
    // Plural handled by the caller: pass {count} and {noun} ('entry'/'entries').
    resetWarning:   'Reset to draft and discard {count} timeline {noun}? This cannot be undone.',
    backToList:     'Back to list',
    // The next-action rail's gold rung for a canon settlement that has not yet
    // entered the Realm. Naming the destination ("the Realm") gives the step
    // strong information scent without inventing a new action.
    sendToRealmCta:  'Send it to the Realm',
    sendToRealmHint: 'Place this canon settlement in the Realm so the region advances around it.',
    openRealmCta:    'Open the Realm',
    openRealmHint:   'This settlement lives in the Realm. Open it to advance the region.',
  },

  // ── Export sheet (migrated from copy/strings.js `export.*`) ───────────────
  export: {
    primaryCta: 'Export dossier',
    sheetTitle: 'Export dossier',
    variants: {
      draft_brief:     { label: 'Draft Brief',     desc: 'Quick prep doc. No timeline, no canon-only chapters.' },
      canon_dossier:   { label: 'Canon Dossier',   desc: 'Full campaign-ready document with current state and timeline.' },
      timeline_packet: { label: 'Timeline Packet', desc: 'Lean recap: cover, current state, and timeline. For reviewing what changed since last session.' },
    },
    // Share-card export: a single PNG you can drop straight into Discord or a
    // forum post. Not premium-gated.
    imageCta:       'Export Image',
    imageBusy:      'Building image...',
    imageTitle:     'Download a share card (PNG) with this settlement’s name, tier, and headline stats.',
    imageError:     'Could not build the share image. Try again.',
  },

  // ── World-state badges + tooltips (migrated from copy/strings.js) ─────────
  // Keyed by state kind; StateBadge looks them up dynamically via tx().
  state: {
    badges: {
      draft:         'Draft',
      canon:         'Canon',
      preplay:       'Preplay',
      event_pending: 'Pending',
      narrated:      'Narrated',
      raw:           'Simulated',
    },
    tooltips: {
      draft:    'Editable, not yet part of your campaign world.',
      canon:    'Live campaign truth. Changes are logged as events.',
      narrated: 'Narrative refinement layer is present.',
      raw:      'Raw simulation output. No narrative layer.',
    },
  },

  // ── Event composer (migrated from copy/strings.js `events.*`) ─────────────
  events: {
    panelTitleDraft: 'Test a Change (Draft)',
    panelTitleCanon: 'Apply In-World Event',
    previewCta:      'Preview',
    applyDraftCta:   'Apply',
    applyCanonCta:   'Apply to Timeline',
    cancelCta:       'Cancel',
  },

  // ── Timeline panel (migrated from copy/strings.js `timeline.*`) ───────────
  timeline: {
    title:        'Timeline',
    emptyState:   'Apply an in-world event to start the timeline.',
    undoTooltip:  'Undo this event. Restores prior state.',
  },

  // ── The lifecycle spine (migrated from copy/strings.js `lifecycle.*`) ─────
  // Draft, Saved, Canon, In the Realm, Shared. Labels name each step; hints
  // carry the next-step scent. Read by primitives/LifecycleSpine. Voice stays
  // plain and diegetic.
  lifecycle: {
    labels: {
      draft:     'Draft',
      saved:     'Saved',
      canon:     'Canon',
      simulated: 'In the Realm',
      shared:    'Shared',
    },
    hints: {
      draft:     'Forged and editable.',
      saved:     'Kept in your library.',
      canon:     'Part of your campaign world.',
      simulated: 'Living in the Realm.',
      shared:    'Published to the gallery.',
    },
  },

  // ── Two-canon vocabulary consolidation (PRODUCT_COHERENCE.md gaps 1 + 3) ──
  // The word "Canon" was overloaded across three axes: the settlement lifecycle
  // transition (settlementSlice canonize()), the campaign world-clock transition
  // (canonizeCampaignWorld), and per-entity provenance (domain/canonStatus.js).
  // Two different acts shared one bare label, so the most important transition in
  // the product happened invisibly. This block gives each act its own
  // UNAMBIGUOUS label; "Canon" stays reserved for the settlement lifecycle phase
  // in user copy. Surface adoption sub-waves (4h + the accept/reject surfaces)
  // consume these keys.
  canon: {
    // Settlement lifecycle transition — marks ONE settlement as campaign canon.
    markCanon:      'Mark Canon',
    markCanonHint:  'Marks this settlement as part of your campaign world. Changes from here are logged as events on a timeline.',
    markedCanon:    'Marked Canon. Changes from here become campaign events.',
    // Campaign world-clock transition — a DIFFERENT act. Starting the clock
    // advances the region around every canon settlement.
    startWorldClock:     'Start the World Clock',
    startWorldClockHint: 'Starts the campaign world clock so the region advances around your canon settlements.',
    // Per-entity provenance (domain/canonStatus.js) relabeled OFF the word
    // "Canon" so an entity badge never collides with the lifecycle phase.
    provenance: {
      locked:   'Locked',
      pinned:   'Pinned',
      optional: 'Optional',
    },
  },

  // ── Pricing-moment registry (P103 / X-2) ─────────────────────────────────
  // The single moment registry: lib/pricingMoments.js resolves copy by reason
  // through tx('moments.<reason>'). Keep keys snake_case to match the
  // pricingMoments.js storage layout. This is the CONSOLIDATED set: the base
  // value moments plus the conversion-arc and simulation-intent moments that
  // used to live only in the retired copy/strings.js pricing.moments block.
  moments: {
    first_canonize: {
      headline: 'You just made a town part of your campaign.',
      body:     'Cartographer adds editing after generation, the living realm, and unlimited export. Everything else works the same on the free tier.',
    },
    first_ai_use: {
      headline: 'Narrative refinement costs credits per pass.',
      body:     'Upgrade includes a monthly credit allowance plus discounted top-ups.',
    },
    first_canon_export: {
      headline: 'Canon dossiers are the deliverable DMs print.',
      body:     'Upgrade unlocks unlimited exports.',
    },
    first_save: {
      headline: 'Saved to your Library.',
      body:     'Free tier holds 3 saves.',
    },
    anon_cap_hit: {
      headline: 'You’ve forged today’s free towns.',
      // The sizes signing in ADDS (see hero.capUnlock). Written out because this
      // moment's card renders the string with no vars; bound to the derivation by
      // tests/copy/signInUnlocks.test.js so it cannot drift from it.
      body:     'Sign in (free) to reach thorpe, hamlet, village, city, and metropolis and save your drafts. Keep any dossier’s PDF for $2.99.',
    },
    first_pdf_export: {
      headline: 'You just downloaded your first dossier.',
      body:     'Save this settlement and keep its PDF for $2.99, yours to re-download. Cartographer exports every settlement, unlimited.',
    },
    third_save: {
      headline: 'You’re building a campaign.',
      body:     'Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export.',
    },
    regen_burst: {
      headline: 'You’re pushing the forge.',
      // "Locks" left this line when the owner ordered the padlocks removed (2026-09-17).
      body:     'Drift and the chronicle: Cartographer hands you the worldbuilder controls.',
    },
    map_clicked: {
      headline: 'World Map unlocks with Cartographer.',
      body:     'Place settlements, draw routes, trace where the supply chains strain. Your campaign becomes a map.',
    },
    // ── The Realm hub locked-state teaser ────────────────────────────────
    // Fired from the Realm Dashboard when an anon/free user opens the Realm.
    map_realm_teaser: {
      headline: 'The Realm is where your world comes alive.',
      body:     'Advance time and watch wars ignite and end, faiths rise, and the chronicle write itself. Cartographer runs the living simulation across your whole campaign.',
    },
    // ── Simulation-intent moments ────────────────────────────────────────
    // Fired when a non-premium user reaches toward a specific simulation system.
    // Each NAMES that system (never size — size is free).
    first_advance_attempt: {
      headline: 'Advance Time runs the region forward.',
      body:     'Push the world a month and the whole region responds. Wars, faiths, trade, population: each change derived, not rolled. Cartographer unlocks the living simulation.',
    },
    war_layer_curiosity: {
      headline: 'The war layer ends its own wars.',
      body:     'Sieges form, coalitions gather, settlements fall, and war-exhaustion drives the realm back to peace. Cartographer turns it on. It stays off by default until you do.',
    },
    pantheon_preview: {
      headline: 'The pantheon is alive.',
      body:     'Deities contest converts, win seats, and rise from cult to major across your region. Cartographer unlocks the living pantheon, opt-in and reversible.',
    },
    weekly_user: {
      headline: 'Three sessions in two weeks.',
      body:     'You’re using SettlementForge weekly. Cartographer pays for itself in two.',
    },
    welcome_credit: {
      headline: 'Try the Narrative Layer once, on us.',
      body:     'Your first Narrative is on us. It turns this town’s data into prose your players can hear.',
    },
    founder_eligible: {
      headline: 'The Hall should know your name.',
      body:     'Five settlements, neighbours linked, dossiers exported. The Founders’ Hall keeps thirty chairs, given by invitation. Ask for one by letter.',
    },
  },

  // ── Audience-led pricing tile copy (P122 / X-10) ─────────────────────────
  // The three tiers each get an audience-shifted pitch line that
  // PricingPage surfaces above the existing feature list.
  // NOTE: size is FREE (free accounts reach metropolis), so NO pitch line here
  // sells size/metropolis/capital as premium. Premium is the simulation.
  pricingPitch: {
    wanderer: {
      lineNew:          'Forge any size, free. Find out if it works for you.',
      lineIntermediate: 'For a DM trying a session a week.',
      lineWorldbuilder: 'For a worldbuilder trying it out.',
    },
    cartographer: {
      lineNew:          'When you’re ready for a campaign instead of an evening: advance time and watch the region run.',
      lineIntermediate: 'For a DM who runs a town a week.',
      lineWorldbuilder: 'For a worldbuilder gathering settlements into campaigns.',
    },
    founder: {
      lineNew:          'For DMs who already know they’ll build campaigns. A chair is asked for, not bought.',
      lineIntermediate: 'Thirty chairs in the Founders’ Hall, given by invitation.',
      lineWorldbuilder: 'For DMs running living regions. A place in the credits.',
    },
  },

  // ── Pipeline reveal step labels (P100 / X-1) ─────────────────────────────
  // Marketing-facing translations of the actual pipeline step names.
  // Theatrical by design — the user sees engine work, not function names.
  pipelineSteps: {
    // WORDS NEW 1, ruled by the twenty-third chair at 11:58 UTC on 2026-12-19: no trailing ellipsis (the title's dots carry
    // the wait), and no label for resolveNeighbour, which runs on every forge and binds a neighbor only where one is linked.
    resolveResources:       'Reading the land',
    resolveStress:          'Reading the pressure',
    assembleInstitutions:   'Founding the institutions',
    generateEconomy:        'Building the market',
    generatePower:          'Naming the powers',
    factionCorrelationPass: 'Finding alliances',
    generatePopulation:     'Casting the people',
    generateNarratives:     'Knotting hooks',
    assembleSettlement:     'Assembling the dossier',
  },

  // ── Dossier surfaces (P102 / D-1, D-3) ───────────────────────────────────
  dossier: {
    fiveTabGroups: {
      summary:  'Summary',
      people:   'People',
      systems:  'Systems',
      world:    'World',
      hooks:    'Hooks',
    },
    fiveTabHints: {
      summary:  'Read this at the table tonight',
      people:   'Who lives here, who runs it',
      systems:  'What the town can do for / against PCs',
      world:    'Where this town sits in the campaign',
      hooks:    'What I can run next session',
    },
    howThisWasBuilt: 'How it was made',
    backToList:      'Back to settlements',
    // THE PHONE'S DOOR OUT OF THE REALM (ODQ §934.26). The realm map does not open on a
    // phone, but the relational web it draws is also a dossier tab that does, so the
    // refusal ends in this action rather than in an apology.
    relationshipsDoor: 'Open the relationship web',
    editModeOn:      'Edit mode',
    editModeOff:     'View mode',
    pendingTpl:      '{count} unsaved {noun}',
    previewCascade:  'Preview cascade →',
    commit:          'Commit',
    revert:          'Revert',
    cascadeHeading:  'What changes if you apply these edits',
    // Muted hint beneath the Generate Narrative button when a per-model token
    // estimate is available. Calm archivist voice: a plain size read, not a
    // sales pitch. {n} is already rounded to the nearest thousand by the caller;
    // {model} is the display label for the reader's chosen narration model.
    tokenEstimate: 'Runs about {n}k tokens on {model}.',
  },

  // ── PDF export ladder (migration 108) ──────────────────────────────────────
  // The Buy CTA on a saved dossier, its unsaved-first state, and the anonymous
  // pre-checkout ladder popup. Calm archivist voice: state the offer plainly,
  // present the one-time download AS one-time (the retro auto-upgrade is a
  // grace we never promise up front, since it depends on browser storage).
  dossierExport: {
    // Free account, dossier SAVED, no durable right yet. One purchase unlocks the
    // settlement's dossier PDF, and nothing beside it.
    buySaved: {
      // The button's own words (the owner, 2026-11-09: "remove the for 2.99"): no price on
      // the button. The price stays where a buyer sees it before paying: the dialog title.
      cta:      'Unlock the dossier PDF',
      dialogTitle: 'Unlock this settlement’s dossier PDF · {price}',
      subline:  'One payment unlocks this settlement’s dossier as a PDF. Download it again whenever you like, for as long as the settlement stays in your Library.',
      // The unlock pitch is a POPUP now (owner order 2026-07-22): `checkout` is
      // the popup's confirm CTA, `dismiss` its plain close.
      checkout: 'Continue to checkout',
      dismiss:  'Not now',
      busy:     'Opening checkout…',
      error:    'Checkout could not start. Try again.',
      unread:   'Your purchases did not load. Reload the page.',
    },
    // Free account, dossier NOT saved yet. Export rights attach to a save, so the
    // honest path is to save first.
    saveFirst: {
      cta:      'Save this settlement first',
      // `subline` (the static save-first export pitch) was removed per owner order
      // (2026-07-22, order-6 extension): no static export-pitch copy renders on the
      // dossier; the button label carries the meaning. `atCap` is a save-limit
      // warning, not an export pitch, so it stays.
      atCap:    'Your free account is at its save limit. Free a slot, or move to Cartographer for unlimited exports.',
      error:    'This settlement was not saved. Try again.',
    },
    // Anonymous pre-checkout ladder popup.
    ladder: {
      title:    'How would you like your dossier?',
      intro:    'Three ways to take this settlement with you.',
      account: {
        label:       'Create a free account',
        description: 'Save this settlement, then buy its PDF once and keep re-downloading it. No card to start.',
      },
      cartographer: {
        label:       'Consider Cartographer',
        description: 'Unlimited PDFs of every settlement you save, plus the living simulation. {price}/mo.',
      },
      oneTime: {
        label:       'Continue with the one-time download',
        description: 'Pay {price} once and download this dossier now. No account needed.',
      },
      cancel:   'Never mind',
    },
    // Silent same-device retro auto-upgrade confirmation toast.
    claimed:  'This settlement’s PDF is yours. You bought it before you signed up.',
  },

  // ⚰ Workshop (P107 / CP-2) — REMOVED 2026-09-18. The block was kept "so no
  // surviving OUR consumer sees a missing key", but the Workshop feature is
  // fully retired: /workshop is a DEMOTED DESTINATION that redirects to Create
  // (lib/routes.js redirectForView), the ModeSelector wiring it named is gone,
  // and a census of src/ found no reader of any `workshop.*` key. Dead copy is
  // a maintenance tax and a translation cost, so the keys go with the feature.

  // ── Sample dossier proof card (P128 / H-2) ───────────────────────────────
  // Renders below HomeHero for anonymous visitors. Three callouts, each
  // aimed at a different reader. The teach beats are deliberate — every
  // line should let the reader recognize themselves and the moat in one
  // glance.
  sampleDossier: {
    header: {
      name:     'Hightower’s Reach',
      meta:     'TOWN · 2,847 POP · FRONTIER',
    },
    callouts: {
      newDm: {
        eyebrow: 'For the new DM',
        body:    'Captain Velda Marsh is corrupt because the wall-fund collapsed to pay for the salt-road garrison. Settlements hang together when their problems explain each other.',
      },
      worldbuilder: {
        eyebrow: 'For the worldbuilder',
        body:    'The salt road breaks at Whitestone Pass and preserved-meat exports halt in 11 days. The famine cascade is primed. Pull any thread and the next one tightens.',
      },
      fridaysSession: {
        eyebrow: 'For Friday’s session',
        body:    '“The wall-fund ledger has gone missing. The Captain blames the merchants. The merchants blame the militia. Someone is hiding it in plain sight.”',
      },
    },
    footer: 'A whole settlement.',
  },

  // ── Footer ────────────────────────────────────────────────────────────────
  // Lives in copy/footer.js (EAGERLY segmented with its own t() — the app
  // shell's footer is the one first-paint copy consumer, and importing it from
  // here would drag this whole registry into the eager entry chunk). Spread
  // back in so the full `en` tree stays complete for tests + the copy linter.
  footer,

  // ── AuthModal premium blurb (simulation-led) ──────────────────────────────
  // Rewritten to lead with the SIMULATION, not storage. Size is free — a free
  // account unlocks FULL-SIZE generation, so it sits on the free line, never
  // the premium one.
  authBlurb: {
    freeLabel:    'Free account',
    premiumLabel: 'Cartographer',
    premiumBody:  'Advance time and run the region for years: the self-ending war, the living pantheon, campaigns, and a chronicle that writes itself.',
  },

  // NOTE: the Welcome-page copy namespace `landing.*` moved to its own module
  // (src/copy/landing.js) as part of the scrollable-landing rebuild. It is
  // lazily SEGMENTED — the copy AND its tl() lookup ride the lazy HomeLanding
  // chunk — so its ~4 kB of verbatim marketing copy never rides the eager
  // first-paint entry chunk (first-paint byte budget). The old flag-gated V2
  // band keys (proofHeading/livingHeading/closingLine/…) were removed with the
  // band rewrite; nothing else referenced them.

  // ── About "The Living World" tab + landing thesis ─────────────────────────
  // The About page is reframed as LANDING + HOW-TO around one thesis. The
  // Living World tab names each premium system as a claim + a one-line
  // "how it stays coherent" + the opt-in / off-by-default / reversible
  // qualifier. Size is FREE and is never sold here as premium.
  aboutLiving: {
    headerEyebrow: 'How the simulator works',
    headerTitle:   'About SettlementForge',
    thesis:      'Forge a settlement, then run its region for years.',
    thesisSub:   'The dossier is the start. Advance time and the whole region moves with it.',
    premiumChip: 'Cartographer',
    intro:       'These systems run only when time advances, and only with Cartographer. An advance can be undone.',
    systems: {
      advanceTime: {
        title:     'Advance time',
        claim:     'The realm moves a week, a month, a season or a year at a step, and the whole region responds at once.',
        coherence: 'Each change follows from the readings the dossier’s Foundations tab shows, and each advance records what changed and why. Set a realm to Living or Autonomous, and when you reopen it the weeks you were away have passed, up to half a year.',
      },
      war: {
        title:     'The self-ending war',
        claim:     'Sieges form, coalitions gather and settlements fall.',
        coherence: 'War drains the economy, which feeds war-exhaustion, which drives the realm back to peace. The war layer is off until you turn it on.',
      },
      pantheon: {
        title:     'The living pantheon',
        claim:     'In each settlement, deities contest converts and the patron seat. Faith spreads between settlements only when you turn on Faith spread.',
        coherence: 'Faith couples back into the world: alignment shifts corruption, temperament shifts aggression, rank shifts magic legality. These are the same constants the dossier reads.',
      },
      chronicle: {
        title:     'The chronicle',
        claim:     'Every advance is written into a history of what happened and to whom, which you can scroll back through on the Realm.',
        coherence: 'It is made from the advances themselves, so it can only say what the simulation did.',
      },
    },
  },

  // ── Anon "Watch a region wake up" replay ──────────────────────────────────
  // A READ-ONLY, deterministic, pre-baked sequence over a small canned fixture,
  // rendered through the EXISTING projections (no live engine, no rng). The
  // anon teaser that lets a no-account user SEE the premium product.
  replay: {
    eyebrow:  'A region waking up',
    title:    'Watch a region wake up',
    subtitle: 'One campaign, advanced four months.',
    stepLabel: 'Month {step} of {total}',
    prev:     'Back',
    next:     'Advance a month',
    restart:  'Restart',
    footer:   'This is the living world. Cartographer runs it across your whole campaign.',
    cta:      'See what the Realm unlocks',
    empty:    'At peace.',
  },

  // P138 / AC-4 — Inline FAQ on the Account page. Each entry is a
  // short Q + a 1-2 sentence A. Keep tone plain and free of marketing
  // hedge — these are the answers users would otherwise email support
  // for. Edit freely; the keys are stable.
  accountFaq: {
    creditGrant: {
      q: 'What do credits pay for?',
      a: 'Narrations and the Surveyor’s tasks. Each shows its price before you run it. Credits come with Cartographer each month, and packs are on the Pricing page.',
    },
    cancelAnytime: {
      q: 'Can I cancel my subscription?',
      a: 'Yes. Press “Manage subscription” in Subscription. Cancellation takes effect at the end of the billing period; you keep your plan until then.',
    },
    refundWindow: {
      q: 'Can I get a refund?',
      a: 'If you were charged twice, charged in error, or did not receive what you bought, write to Support with your receipt. Other refunds follow the Terms and the law.',
    },
    founderLifetime: {
      q: 'What is a Founder chair?',
      a: 'A place in the Founders’ credits and Cartographer’s features, with no renewal. The Founders’ Hall holds {seats} chairs, given by invitation. Ask for one by letter in the Hall.',
    },
    galleryPrivacy: {
      q: 'Is my settlement private when I save it?',
      a: 'Yes. A saved settlement is private until you share it, on its own page, under “Community”, “Sharing”.',
    },
    aiOrSim: {
      q: "Does SettlementForge use AI to write my settlement?",
      a: 'Only when you narrate it. Its population, powers, supply chains and hooks are worked out from the conditions you set. Narrating is optional, spends credits, and writes the prose with AI.',
    },
  },

  // The settlement editor's field controls (EM-D0d). `limit` takes the estate's
  // own used-of-limit pair, {actual} and {max}, so one count reads one way.
  edit: {
    field: {
      emptyOption:     'Not set',
      noOptions:       'No choices available',
      rollAnother:     'Roll another',
      rollUnavailable: 'Rolling is unavailable here',
      limit:           '{actual} of {max} characters',
      // EM-D2's font-coverage note (U7). The control reports the characters the
      // printed dossier cannot draw; this is the sentence it will carry.
      uncovered:       'These characters will not print: {chars}',
    },
    dialog: {
      title:                   'Editor',
      open:                    'Edit this card',
      save:                    'Save',
      canonNotice:             'This settlement is canon, so its fields are read-only at this door.',
      refusalRubric:           'The edit did not apply',
      refusalCanonLocked:      'A canon settlement takes no plain edit, so {field} is unchanged.',
      refusalInvalidOp:        'This build does not accept that edit, so {field} is unchanged.',
      refusalNoSave:           'This settlement is not the open save, so {field} is unchanged.',
      refusalNotADraftField:   '{field} is not a field this door edits yet.',
      refusalRenameNotApplied: 'The new name was not taken, so {field} is unchanged.',
      // CUT-3 (point 124d, K12-S21): a person's new name another entity of the town already goes by; `{who}` is one of
      // `nameHolder` below, `{holder}` that entity's own name. ON THE OWNER's VETO LIST (words to his users).
      refusalNameHeld:         '{name} is already the name of {who}, so {field} is unchanged.',
      refusalNameForm:         '{name} is already how this settlement names {holder}, so {field} is unchanged.',
      // CUT-3 (K12-S22 (3)): the same refusal at a door that names a NEW person (the add-person decree; an event adding one).
      namingRefusedHeld:       '{name} is already the name of {who}, so the new person needs another name.',
      namingRefusedForm:       '{name} is already how this settlement names {holder}, so the new person needs another name.',
      // K12-S26: a name (or one of its forms) the town's text already uses, held by no entity the sentences above can name
      refusalNameText:         '{name} already appears in this settlement\'s text, so {field} is unchanged.',
      namingRefusedText:       '{name} already appears in this settlement\'s text, so the new person needs another name.',
      // K12-S27: the reverse door: another person's name is a form of the new one ("Peiyun Yang" is "Peiyun Yang (the smith)"'s base)
      refusalNameReadsAs:      '{holder} would also read as {name}, so {field} is unchanged.',
      namingRefusedReadsAs:    '{holder} would also read as {name}, so the new person needs another name.',
      nameHolder: {
        person:      'another person here',
        institution: 'an institution here',
        power:       'a power here',
        quarter:     'a quarter here',
        town:        'this settlement',
      },
      refusalUndeclaredField:  '{field} is not declared for this card.',
      refusalUnknownTarget:    'The record this card names could not be found, so {field} is unchanged.',
      refusalUnknown:          'The edit did not apply, so {field} is unchanged.',

      // ── The CREATE errand (EM-F3) ──────────────────────────────────────────
      // The same door, generating the same declared fields, for a subject that does
      // not exist yet: one Confirm, and its own refusals. `createSubject` is the word
      // those refusals put where an edit's refusal names the field, because a create
      // refusal is about the whole form rather than one row of it.
      confirm:                 'Confirm',
      createSubject:           'the counterparty',
      refusalMintFailed:       'The counterparty could not be founded, so nothing was written.',
      refusalMintInvalidName:  'A counterparty needs a name, so nothing was written.',
      // ⛔ THE ONE LINE THE TWO CREATE ERRANDS SHARE, AND THEREFORE THE ONE WITHOUT A
      // SUBJECT (EM-D1c). A save with no seed can found nothing and can order nothing,
      // so the same sentence answers the counterparty's door and a roster newcomer's;
      // naming one of them here would make it false on the other.
      refusalMintNoSeed:       'This settlement has no seed open, so nothing could be founded.',
      refusalMintOffPool:      'One of the choices is not on its list, so {field} was not founded.',
      refusalMintSaveFailed:   'The library did not take {field}, so nothing was written.',

      // ── The roster CREATE errand (EM-D1c) ──────────────────────────────────
      // The plus on a roster root orders a newcomer as a DECREE, so its refusals are
      // the registry's own closed set and not the mint's. Each line says what was not
      // written rather than what the DM did wrong, and none of them names a subject:
      // the door shows them over a form that has not been staged at all.
      refusalAddInvalidOp:     'This build does not accept that new entry, so nothing was ordered.',
      refusalAddNoSave:        'This settlement is not the open save, so nothing was ordered.',
      refusalAddNotStaged:     'The order was not written, so the page of decrees is unchanged.',
      refusalAddStaleVocabulary: 'One of the choices is not on its list, so nothing was ordered.',
      refusalAddUnknownTarget: 'This card takes no new entry at this door, so nothing was ordered.',
    },

    // ── The edit-mode shell (EM-D1) ─────────────────────────────────────────
    // Design §3 (the mode indicator, the pencils, the pluses, Done), §14 item 3
    // (the derived card's provenance line) and §17/§18 (the seals by card, and
    // the herald's reason for a seal the world does not yet offer).
    //
    // ⛔ THE REASON LINES ARE KEYED BY THE WORLD CONDITION'S OWN ID, the ten
    // `WORLD_CONDITIONS` rows of src/domain/edit/worldConditions.js plus the
    // `always` row §18's table gives the chronicle. That leaf carries predicates
    // and no prose, so the sentence lives here and the id is the join: a
    // condition renamed there leaves its key unanswered rather than drifting.
    //
    // ⭐ A `reason` LINE IS A READING NOW, AND IT IS DRAWN ONLY WHERE ONE WAS
    // TAKEN (EM-E4d, U88; the verifier's NOTE-8 closed). The shell asks
    // `worldConditionsOf` for every row of that roster, so "No peace has been
    // offered" is an answer about this town rather than the design's entry for
    // that seal. A seal whose act the catalogue cannot express never reaches
    // these lines at all: it draws `sealUnbuilt`, because a finding nobody
    // measured is the lie this member exists to take off the page.
    shell: {
      title:          'Edit mode',
      indicator:      'This settlement is open for editing.',
      enter:          'Edit',
      enterNamed:     'Edit {name}',
      // ⛔ THE ONE HOME FOR THE WAIT LINE, AND THE ONE KEY THE EAGER SHELL MAY NOT
      // RESOLVE THROUGH `t()`. `src/App.jsx` owns the shell's Suspense boundary and is
      // EAGER: measured, one `import { t } from './copy/index.js'` there puts THIS FILE
      // into the first-paint closure (270 -> 272 modules), which reds the editor-train
      // arm of tests/build/vendorPdfLazy.test.js and moves three owner-signed budgets.
      // So the root spells the sentence as a literal, exactly as every other narrated
      // Suspense fallback in the estate does, and tests/components/editModeShell.test.jsx
      // pins the two BYTE-EQUAL — the sentence still has one home and a locale still
      // finds it here.
      opening:        'Opening the editor…',
      cardsHead:      'Cards',
      actsHead:       'Acts',
      derivedHead:    'Derived',
      pencil:         'Edit the {card} card',
      plus:           'Add to {card}',
      // ⭐ RE-WORDED BY EM-D1c, and the cause is that the old sentence became false: the
      // three roster roots the catalogue carries an add-op for DO write a new entry now,
      // through the page of decrees. The line survives for the roster that has no such
      // act, which is the only place the shell still shows it.
      plusReason:     'No act adds to this card yet, so its plus stays closed.',
      actsNote:       'Each act names the state it needs. An act opens when that state holds here and the act behind it is built.',
      // ⭐ THE TWO LINES THAT KEEP THE §18 ROSTER BELOW HONEST (EM-E4d, judgment 296). A seal
      // is closed for THREE different reasons and only one of them is a finding about this
      // town, so the other two say what they actually are: no act stands behind the control,
      // or the condition holds against more than one counterparty and the act names one.
      sealUnbuilt:    'No act is built behind this seal yet, so it stays closed.',
      sealAmbiguous:  'More than one counterparty stands here, so this act cannot name which.',
      provenance:     'Follows from {source}, so change {source}.',
      counterpartiesHead: 'Counterparties',
      done:           'Done',
      refusalRubric:  'The editor is closed',
      refusalGated:   'The settlement editor is not open on this account.',

      // The card names the register shows. `npc` is the person's card on both
      // sides: it wears the pencils of §14 and the mission seal of §17.
      card: {
        institution: 'Institution',
        npc:         'Person',
        faction:     'Power',
        powerSeat:   'Power seat',
        worldFact:   'World facts',
        goods:       'Goods',
        services:    'Services',
        war:         'War',
        trade:       'Trade',
        rumour:      'Rumour',
        chronicle:   'Chronicle',
      },

      // §17's acts, in the herald's voice, by the card they start on.
      seal: {
        suePeace:       'Sue for peace',
        acceptPeace:    'Accept the peace',
        refusePeace:    'Refuse the peace',
        directForce:    'Direct the force',
        resupply:       'Resupply',
        letSiegeFall:   'Let the siege fall',
        letCoupFail:    'Let the coup fail',
        receiveEnvoy:   'Receive the envoy',
        turnEnvoyAway:  'Turn the envoy away',
        directTrade:    'Direct trade',
        embargo:        'Embargo',
        confirmRumour:  'Confirm it',
        castDoubt:      'Cast doubt',
        twistRumour:    'Twist it',
        scheduleEvent:  'Schedule an event',
        sendOnMission:  'Send on a mission',
      },

      // The fourth roster (EM-F3, design §2.8): the town's neighbour partners and the
      // DM's own off-stage counterparties. `offStage` and `real` are the two readings
      // of one fact, so a row marked off-stage is exactly a row the forge may take.
      counterparty: {
        add:      'Add a counterparty',
        // ⭐ THE ONE NEW LINE OF NOTE-11, and it is the register's OWN idiom rather than a
        // second voice: `plusReason` above says why a roster's plus is shut when no act can
        // order its newcomer, and this says why THIS plus is shut when there is no settlement
        // for the newcomer to belong to. Design §1: edit mode is a state of a SAVED
        // settlement's dossier, never an anonymous draft.
        addReason: 'This settlement is not saved yet, so the plus stays closed.',
        forge:    'Forge this counterparty',
        none:     'No counterparty is named here yet.',
        note:     'An off-stage counterparty is a name only, not a settlement.',
        offStage: 'Off-stage',
        real:     'On the map',
      },

      // §18's preconditions, each naming the act that would create it, or wait.
      // `pendingPeaceOffer` is the design's own worked sentence, verbatim.
      reason: {
        always:            'This act opens once the catalogue behind it is built.',
        beliefExists:      'No belief is recorded here. Let one spread, or wait.',
        envoyArrived:      'No envoy has arrived. Send for one, or wait.',
        forceInField:      'No force is in the field. Muster one, or wait.',
        npcPresent:        'No one is present to send. Recall someone, or wait.',
        openRoute:         'No route is open. Open one, or wait.',
        pendingPeaceOffer: 'No peace has been offered. Make them sue for it, or wait.',
        plotInMotion:      'No plot is in motion. Stir a coup, or wait.',
        siegeInProgress:   'No siege is under way. Lay one, or wait.',
        tradeWith:         'No trade runs with that partner. Open it, or wait.',
        warInProgress:     'No war is under way. Declare one, or wait.',
      },
    },
  },
  // ── THE DOORS (lib/underDevelopment.js; the owner's order of 2026-12-06) ─────
  // The two words a closed page shows, and nothing else (components/UnderDevelopment.jsx).
  doors: {
    underDevelopment: 'Under development',
  },
});
