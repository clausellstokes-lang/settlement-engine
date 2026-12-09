/**
 * generate/ClerkNote.jsx — the rubric-headed margin clerk's note
 * (Deep Craft cluster 1; annex FORGE: "the green/violet callouts become
 * rubric-headed margin clerk's notes").
 *
 * The tinted callout box was the SaaS tell: a colored wash + border radius
 * announcing tone by background. The clerk's note is the manuscript's way: the
 * apparatus speaks in ONE reserved rubric voice (small caps, the oxblood
 * --oc-rubric token via CSS var — no raw color literals here), body text in the
 * reading serif, NO wash, NO radius, NO shadow. Tone lives in the rubric's words,
 * not in a background color.
 *
 * THE ONE DRAWING (shared controls, unit 4; the proposal's item 3): a 1 px rubric
 * rule ABOVE and a 1 px hairline BELOW, no left rule, no ground; the rubric 14 px,
 * weight 700, rubric ink; the body 14 px, body ink. 14 px at a desk and at a phone
 * (the chair's ruling, 2026-12-09: the notice is working text on whatever page it
 * stands). Every refusal notice draws here (primitives/RefusalNotice.jsx).
 * @enforced-by tests/components/refusalNoticeDrawing.test.jsx
 *
 * Behavior-neutral by construction: children (including Buttons and links)
 * render unchanged; `role` passes through so alert semantics survive.
 */
import { INK, sans, serif_, SP, FS } from '../theme.js';

/**
 * @param {object} props
 * @param {string} props.rubric      the note's small-cap head (the apparatus voice)
 * @param {import('react').ReactNode} props.children  body content (unchanged semantics)
 * @param {string} [props.role]      ARIA role passthrough (e.g. 'alert')
 * @param {import('react').ReactNode} [props.actions] optional instrument row (Buttons)
 * @param {object} [props.style]     container style overrides (layout only)
 */
export function ClerkNote({ rubric, children, role, actions, style }) {
  return (
    <div
      role={role}
      style={{
        borderTop: '1px solid var(--oc-rubric)',
        borderBottom: '1px solid var(--oc-ink-hairline)',
        padding: `${SP.xs}px 0`,
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: SP.md,
        textAlign: 'left',
        ...style,
      }}
    >
      <div style={{ flex: '1 1 260px' }}>
        <div style={{
          // The rubric is the apparatus's voice and the first thing read when something
          // has gone wrong: 14 px, the floor itself, at every width.
          fontFamily: sans, fontSize: FS['14'], fontWeight: 700,
          letterSpacing: '0.1em', textTransform: 'uppercase',
          color: 'var(--oc-rubric)', marginBottom: 2,
        }}>
          {rubric}
        </div>
        <div style={{
          fontFamily: serif_, fontSize: FS['14'], color: 'var(--oc-ink-body)', lineHeight: 1.55,
        }}>
          {children}
        </div>
      </div>
      {actions && (
        <div style={{ display: 'flex', gap: SP.sm, flexShrink: 0, alignItems: 'center' }}>
          {actions}
        </div>
      )}
    </div>
  );
}

/** Strong inline emphasis inside a note body (ink, not a wash). */
export function ClerkNoteStrong({ children }) {
  return <strong style={{ color: INK, fontWeight: 700 }}>{children}</strong>;
}
