/** @vitest-environment jsdom */
/**
 * markedNameIsALink.test.jsx: A NAME WITH A MARK IS STILL FOUND IN A SENTENCE, AND STILL A LINK (rows 468, 471, 534; the twenty-fifth
 * chair's fourth term of 2026-12-22). The names are found by the stored words and the mark turns after: with the REAL helper the
 * sentence prints curly, the link stands on the whole name, and a press goes to the person's own id.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.unmock('../../src/domain/display/townPrinted.js'); // this file reads the real helper
import ProseParagraph from '../../src/components/ProseParagraph.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { linkMentions } from '../../src/domain/dossier/linkMentions.js';
import EntityLink from '../../src/components/primitives/EntityLink.jsx';

afterEach(cleanup);
const TOWN = { npcs: [{ id: 'npc.sean', name: "Sean O'Brien", role: 'smith' }], institutions: [{ name: "Carriers' guild" }], powerStructure: { factions: [] } };
const SENTENCE = "The town's wagons go where Sean O'Brien sends them.";

describe('a name with a mark in a sentence, with the real printing helper', () => {
  test('it is found by its stored words, printed curly, and its link goes to the person', () => {
    const index = buildDossierEntityIndex(TOWN);
    const found = linkMentions(SENTENCE, index, null, {}).filter((s) => s.type === 'link');
    expect(found.map((s) => s.value)).toEqual(["Sean O'Brien"]);
    const go = vi.fn();
    const { container } = render(
      <DossierEntityContext.Provider value={{ index, scope: null, navigateToEntity: go }}>
        <p><ProseParagraph text="The town's gate." /> <EntityLink id={found[0].id} type={found[0].entityType} fallback={found[0].value} verbatim /></p>
      </DossierEntityContext.Provider>,
    );
    expect(container.textContent).toBe('The town\u2019s gate. Sean O\u2019Brien');
    const link = container.querySelector('[role="link"]'); // RE-AIMED (merge B; LINKS 1, point E): a name that is a link is InlineLink's span
    expect(link.textContent).toBe('Sean O\u2019Brien');
    fireEvent.click(link);
    expect(go.mock.calls[0][0]).toBe(found[0].id);
  });
});
