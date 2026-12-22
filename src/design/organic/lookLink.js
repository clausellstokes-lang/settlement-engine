/**
 * lookLink.js: THE LINK'S FORM ON A REBUILT TAB (the eighteenth chair's E-28 point 6, 2026-12-11; the owner's veto after,
 * old beside new). A name that is a link is drawn as the kit draws a link (organicDevices.css, `.lk-page a`): in the colour
 * and weight of the words it stands in, under it one clear thin line in the quiet ink; never in the old link's gold and bold.
 * THE MARK IS SEEN (the chair's choice of 00:27 UTC on 2026-12-22, on the owner's words of that night: a link is marked "in a
 * way to clarify that they are links"): the pale hairline is for rules between things, never the only sign that a word can be
 * pressed. This ONE constant is what a link looks like when nobody says otherwise: EntityLink, RealmEntityLink and
 * InstitutionLink take it as their own look, and their caller's style last.
 */
export const LOOK_LINK_STYLE = Object.freeze({
  color: 'inherit',
  fontWeight: 'inherit',
  textDecoration: 'underline',
  textDecorationStyle: 'solid',
  textDecorationThickness: '1px',
  textUnderlineOffset: '0.18em',
  textDecorationColor: 'var(--_ink-secondary)',
});
