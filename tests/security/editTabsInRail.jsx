/**
 * editTabsInRail.jsx: A PAGE DRAWN INSIDE THE BOOKMARK, FOR THE CASES (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on
 * 2026-12-19). The Sharing form's presses and the editing page's Save and Cancel are the bookmark's lines now
 * (organic/DossierRail.jsx :: useHandRailActions): a case that pressed them on the page mounts the page inside the bookmark, as
 * the dossier draws it, and finds a press by its words in the bookmark's box first (the bookmark draws each line twice, in its
 * box and in its row's menu, one of them shown), else on the page.
 */
import React from 'react';
import { screen, within } from '@testing-library/react';
import DossierRail from '../../src/components/organic/DossierRail.jsx';

/** The page inside the bookmark, as the dossier draws a Community tab's page or the editing page. */
export function InRail({ name = 'Community', settlement = null, children }) {
  return <DossierRail name={name} settlement={settlement || {}} visit={{ acts: [], few: true }}>{children}</DossierRail>;
}

const box = () => document.querySelector('.lk-dr');
/** The press of these words: the bookmark's line in its box where one stands, else the page's own press. @param {string} name */
export const pressOf = (name) => {
  const b = box();
  return (b && within(b).queryByRole('button', { name })) || screen.getByRole('button', { name });
};
/** As `pressOf`, or null where neither stands. @param {string} name */
export const pressOrNull = (name) => {
  const b = box();
  return (b && within(b).queryByRole('button', { name })) || screen.queryByRole('button', { name });
};
/** Every line of these words in the bookmark's box. @param {string} name */
export const boxPresses = (name) => (box() ? within(box()).queryAllByRole('button', { name }) : []);
