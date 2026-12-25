import React from 'react';
import EntityLink from '../../primitives/EntityLink.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { pointLineOf, pointSideWords } from '../../../domain/display/pointPeopleLine.js';
import { MentionText } from '../../ProseParagraph.jsx'; // the power is a door too, by the one linker; it turns a name's apostrophe as it is printed

/**
 * tabs/PointPeopleLine.jsx: WHO STANDS FOR EACH POWER IN A CONFLICT, one line under the conflict on the Power page, the
 * Overview and the dossier's search: "{X} for the Merchants, {Y} for the Artisans. They are rivals." Each name is a door to that
 * person's card by id (primitives/EntityLink.jsx), so a rename follows by itself; each power is one to its own card (MentionText). The people are read from the record the page is
 * handed at the moment it is drawn (domain/people/pointPeople.js); on a reader's page from the record the reader is served.
 * Nothing for a conflict that names nobody. The line takes the entry's own line form; no box of its own.
 * @param {{ settlement: unknown, conflict: unknown, reader?: boolean }} props
 */
export default function PointPeopleLine({ settlement, conflict, reader = false }) {
  const line = pointLineOf(/** @type {any} */ (settlement), /** @type {any} */ (conflict), { reader });
  if (!line) return null;
  return (
    <p className="lk-entry__line" data-point-people="">
      {line.sides.map((side, i) => (
        <React.Fragment key={side.id}>
          {i > 0 && ', '}
          <EntityLink id={side.id} type="npc" fallback={side.name} style={LOOK_LINK_STYLE} />
          <MentionText text={pointSideWords(side)} />
        </React.Fragment>
      ))}
      {line.tail}
    </p>
  );
}
