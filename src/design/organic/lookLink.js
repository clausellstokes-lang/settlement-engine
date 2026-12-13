/**
 * lookLink.js: THE LINK'S FORM ON A REBUILT TAB (the eighteenth chair's E-28 point 6, 2026-12-11; the owner's veto after,
 * old beside new). A name that is a link is drawn as the kit draws a link (organicDevices.css, `.lk-page a`): in the colour
 * and weight of the words it stands in, with the kit's hairline underline; never in the old link's gold and bold. The live
 * link (EntityLink, InstitutionLink) is a button whose style is inline and takes its caller's style last, so a twin hands
 * it this ONE constant; the kit's files and the live link's own file are not edited.
 */
export const LOOK_LINK_STYLE = Object.freeze({
  color: 'inherit',
  fontWeight: 'inherit',
  textDecoration: 'underline',
  textDecorationStyle: 'solid',
  textDecorationThickness: '0.06em',
  textUnderlineOffset: '0.16em',
  textDecorationColor: 'var(--_hairline)',
});
