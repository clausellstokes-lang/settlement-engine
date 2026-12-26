/**
 * AccountProfileSection.jsx — Profile / identity section of the Account page.
 *
 * Extracted verbatim from AccountPage.jsx during decomposition. Presentational:
 * the name/model-preference state, handlers and store access stay in AccountPage (the model preference's field
 * itself stands at the head of the Data section since CURES LOOK 2, unit (31))
 * and arrive via props. The RoleBadge helper moved here with it (it was only
 * used by this section).
 *
 * THE ONE EXCEPTION, and the reason it is one: the profile-image block
 * (AccountIdentitySection) is SELF-CONTAINED rather than prop-driven, following
 * the FounderCreditToggle / FounderChairBio precedent two blocks below. Its
 * column and bucket ship with a dark migration, so it has to feature-detect and
 * hide itself; threading that dormancy up through this component's props and
 * AccountPage's state would spread a temporary schema condition across three
 * files for no gain.
 */
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import FounderBadge from '../primitives/FounderBadge.jsx';
import FounderCreditToggle from './FounderCreditToggle.jsx';
import FounderChairBio from './FounderChairBio.jsx';
import PublicAvatar from '../primitives/PublicAvatar.jsx';
import AccountIdentitySection from './AccountIdentitySection.jsx';
import { INK, SLATE_DEEP, serif_, SP, inked, swatch } from '../theme.js';
import { BLOT_CLEAR, FS, LINE_FIELD, PART_NAME, SHORT_FIELD } from './accountTheme.js';
import Section from './AccountSection.jsx';

// A role the badge does not know renders NO badge. It used to fall back to the
// Admin badge, so the support desk (T9) read "Admin" on its own profile.
// The Support stamp carries NO WASH (kill-list cure, lane T12): a slate rule and
// slate ink carry it, the TreatyPanel true-state-chip cure, so the new role adds
// no tinted callout to the deep-craft ratchet.
const ROLE_BADGES = {
  developer: { color: inked('#7c3aed'), bg: 'rgba(124,58,237,0.12)', label: 'Developer' },
  admin:     { color: inked('#dc2626'), bg: 'rgba(220,38,38,0.12)', label: 'Admin' },
  support:   { color: SLATE_DEEP, bg: 'transparent', rule: SLATE_DEEP, label: 'Support' },
};

function RoleBadge({ role }) {
  const c = Object.prototype.hasOwnProperty.call(ROLE_BADGES, role) ? ROLE_BADGES[role] : null;
  if (!c) return null;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      padding: '3px 10px',
      background: c.bg, color: c.color,
      border: c.rule ? `1px solid ${c.rule}` : undefined,
      fontSize: FS['14'], fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.04em',
    }}>
      {c.label}
    </span>
  );
}

export default function AccountProfileSection({
  auth,
  editingName, setEditingName,
  nameInput, setNameInput,
  nameSaving, handleSaveName, nameError,
}) {
  return (
    <Section title="Profile">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: SP.lg }}>
        {/* The account's own identity, rendered through THE SAME component every
            public surface uses (§6). Not a lookalike: a second hand-rolled avatar
            here is how the letter-circle's size, hue and fallback rules quietly
            drift apart from the ones the gallery shows, and how a consent bug
            gets to hide behind "well, the account page looked right".
            optedIn is true because this is the user looking at themselves — the
            consent switch governs PUBLIC surfaces, not this preview. */}
        <PublicAvatar
          identity={{
            displayName: auth.displayName || auth.user.email || '',
            imageUrl: auth.avatarUrl || '',
            optedIn: true,
          }}
          rung="standard"
          size={56}
          ring="none"
          eager
        />
        {/* THE PICTURE IS A CIRCLE (CURES LOOK B 3, unit (62); the chair's order of 11:18 UTC on 2026-12-16): the uploaded
            picture and the letter standing in for it take the shared avatar's own circle (the `square` tile went). */}

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* The two names stand on one page, so each says which it is, and who sees it (NEW WORDS 13, row 953). */}
          <span style={{ ...PART_NAME, display: 'block', marginBottom: SP.xs }}>{t('account.displayName')}</span>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: BLOT_CLEAR, marginBottom: SP.xs }}>
            {editingName ? (
              <>
                <input
                  aria-label="Display name"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                  style={{
                    ...LINE_FIELD, ...SHORT_FIELD, flex: '1 1 10rem', width: 0, minWidth: 0,
                    fontSize: FS.lg, fontFamily: serif_, fontWeight: 600,
                  }}
                  // eslint-disable-next-line jsx-a11y/no-autofocus -- focus the inline name editor when it opens
                  autoFocus
                />
                {/* Each control prints the first word of its spoken name, in the shared button
                    (an icon-alone control prints a word: the chair's ruling, LOOK SITE 2). */}
                <span style={{ display: 'inline-flex', gap: BLOT_CLEAR }}>
                  <Button
                    variant="primary"
                    size="md"
                    aria-label="Save name"
                    onClick={handleSaveName}
                    disabled={nameSaving}
                  >
                    Save
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    aria-label="Cancel editing"
                    onClick={() => setEditingName(false)}
                  >
                    Cancel
                  </Button>
                </span>
              </>
            ) : (
              <>
                <span style={{ fontSize: FS.xl, fontWeight: 700, color: INK, fontFamily: serif_, overflowWrap: 'anywhere' }}>
                  {auth.displayName || t('account.setDisplayName')}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Change display name"
                  onClick={() => { setNameInput(auth.displayName || ''); setEditingName(true); }}
                >
                  Change
                </Button>
              </>
            )}
          </div>
          <span style={{ display: 'block', fontSize: FS['14'], color: swatch['#6B5340'] }}>{t('account.displayNameLine')}</span>
          {/* The civility refusal (and any save failure) lands HERE, on the row
              that caused it, where the user is looking while renaming themselves. The copy
              is non-accusatory and never echoes the matched word: checkCivility
              does not return it, so this surface could not echo it if it tried. */}
          {nameError && (
            <div role="alert" style={{ marginTop: SP.xs, fontSize: FS['14'], color: swatch.danger }}>
              {nameError}
            </div>
          )}
          {/* the account's address is printed once on the page, in the page's head (AccountPage.jsx). */}
          <div style={{ marginTop: SP.sm, display: 'flex', alignItems: 'center', gap: SP.xs, flexWrap: 'wrap' }}>
            <RoleBadge role={auth.role} />
            <FounderBadge size="md" />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md, marginTop: SP.lg }}>
        {/* THE PROFILE IMAGE (DESIGN_PROFILE_IMAGE.md §3/§4).
            This REPLACES the old free-text "Avatar URL" box, deliberately and
            with a behavior change worth naming: pasting a remote URL hotlinked
            an image this product did not host, could not moderate, could not
            sweep, and whose EXIF it never touched. The upload pipeline owns all
            four. It is also now the SINGLE WRITER of profiles.avatar_url. */}
        <AccountIdentitySection />
        {/* Founder-only: opt in to the public credits roll (170). Self-gates +
            hides itself when the migration is undeployed. */}
        <FounderCreditToggle />
        {/* Chair-holders only: the founder's own line on their plate in the
            Founders' Hall. Same self-gating discipline as the toggle above — it
            EXISTS only for an account that holds a chair (the presence law), and
            hides itself while the chair schema is undeployed. */}
        <FounderChairBio />
        {/* NO "Save profile" HERE (CURES LOOK 3, unit (49); the chair's order of 07:07 UTC on 2026-12-16): its handler saved only
            the AI model choice (and the e-mail notice setting, shown nowhere), and that field stands on Data with its own Save
            since unit (31) (AccountModelPreferenceField.jsx). Each block above keeps its own save. */}
      </div>
    </Section>
  );
}
