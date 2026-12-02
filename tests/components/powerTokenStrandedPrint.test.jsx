/** @vitest-environment jsdom */
/**
 * tests/components/powerTokenStrandedPrint.test.jsx — POINT 124e, the fourteenth chair's ruling 124e-9 (2b). WHAT A PAGE PRINTS
 * FOR A TOKEN LEFT UNRESOLVED. In the collision class (a power renamed to the name another power holds) a power's token keeps
 * its id (it is never pointed at another power), so it can resolve to no power; `ProseParagraph` then prints the token's shown
 * name as plain text (`EntityLink`'s fallback): never the raw token, never a blank. With 124e-9 (2b) that shown name follows
 * the rename, so it is the name the power now bears.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import ProseParagraph from '../../src/components/ProseParagraph.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { powerRenameOfAiCopy } from '../../src/domain/factionRename.js';

afterEach(cleanup);
/** @param {any} settlement @param {string} text */
const page = (settlement, text) => {
  const { container } = render(
    <DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(settlement), navigateToEntity: () => {}, scope: null }}>
      <ProseParagraph text={text} />
    </DossierEntityContext.Provider>,
  );
  return { text: container.textContent, links: container.querySelectorAll('a, button').length };
};

describe('a stranded token prints the name it carries, plain', () => {
  test('"Elder Council" renamed "Merchant Guilds" (another power\'s name): the page prints "Merchant Guilds", no token, no blank', () => {
    const town = { name: 'Testford', powerStructure: { factions: [{ faction: 'Elder Council' }, { faction: 'Merchant Guilds' }] },
      thesis: 'Ask ⟦entity:faction.elder_council|Elder Council⟧ first.' };
    const record = { ...town, thesis: undefined };
    const copy = /** @type {any} */ (powerRenameOfAiCopy(record, 'Elder Council', 'Merchant Guilds', { storeKind: true })(town, null).aiSettlement);
    const { text } = page(copy, copy.thesis);
    expect(text).toBe('Ask Merchant Guilds first.');
    // the whole printed line is held above: the name the power bears, no token, no blank
  });
});
