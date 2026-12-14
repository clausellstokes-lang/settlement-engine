/** @vitest-environment jsdom */
/**
 * rumorsTabFaces.test.jsx: THE RUMORS TAB'S THREE FACES (RUMORS 1, unit 3; N-108 point 2, N-110 point 5 (b)).
 *
 * Guaranteed, on a born town with no rumor ledger (every settlement at this release): THE MAKER'S OWN PAGE prints one
 * section above the realm's part, headed "Rumors in <name>", one card a rumor of the town's one set, each with its
 * telling, where it is heard and the maker's fold. THE PLAYER VIEW AND THE SHARED PAGE print, node for node, the realm's
 * part alone: the teaser holding the closed door's mark and nothing else. A reader's face LOSES the tab's sentence about
 * the realm's news AND GAINS NOTHING: no rumor, no kind, no truth. The maker's face loses that sentence too.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';

const MARK = 'Under development';
/** @type {Record<string, any>} */ let town;
const sentence = () => `What ${town.name} has heard from the rest of the realm, true or not, as the news reaches it.`;
const DM = 'Beside each telling, what the DM knows to be true.';

beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town' }), null, { seed: 'rm-faces-town', customContent: {} });
}, 120_000);
afterEach(cleanup);

/** @param {Element} el @returns {string} the element tree, tag and test id, without style */
const outline = (el) => `${el.tagName.toLowerCase()}${el.getAttribute('data-testid') ? `[${el.getAttribute('data-testid')}]` : ''}${el.hasAttribute('data-under-development-mark') ? '[mark]' : ''}(${[...el.children].map(outline).join(',')})`;

describe('the Rumors tab: the maker\'s own page', () => {
  test('prints the town\'s rumors above the realm\'s part, and the realm\'s part holds the mark alone', () => {
    const words = townRumorWordsOf(town);
    expect(words.length).toBeGreaterThanOrEqual(2);
    render(<RumorsTab settlement={town} saveId="rm-faces" />);
    const tab = screen.getByTestId('rumors-tab');
    const section = screen.getByTestId('town-rumors');
    expect(tab.firstElementChild).toBe(section);
    expect(section.querySelector('h3')?.textContent).toBe(`Rumors in ${town.name}`);
    const cards = screen.getAllByTestId('town-rumor');
    expect(cards).toHaveLength(words.length);
    cards.forEach((card, i) => {
      expect(card.querySelector('h4')?.textContent).toBe(words[i].telling);
      expect(card.querySelector('p')?.textContent).toBe(words[i].heard);
      expect(card.querySelector('summary')?.textContent).toBe('DM truth');
      expect(card.querySelector('details')?.textContent).toContain(`${words[i].kind}. ${words[i].so}`);
      expect(card.querySelector('details')?.textContent).toContain(`${words[i].card.tab}: ${words[i].card.name}`);
    });
    expect(screen.getByTestId('rumors-teaser').textContent).toBe(MARK);
    expect(tab.textContent).not.toContain(sentence()); // anchored: the same tab holds every card's telling and heard, asserted just above
    expect(tab.textContent).not.toContain(DM); // anchored: the same tab holds every card's telling and heard, asserted just above
  });
});

describe('the Rumors tab: a reader\'s face loses the sentence and gains nothing', () => {
  for (const [name, props] of /** @type {const} */ ([['the player view', { playerView: true }], ['the shared page', { publicDossier: true }]])) {
    test(name, () => {
      const { container } = render(<RumorsTab settlement={town} saveId="rm-faces" {...props} />);
      // node for node: the tab, the teaser, its one paragraph, the mark
      expect(outline(/** @type {Element} */ (container.firstElementChild))).toBe('div[rumors-tab](div[rumors-teaser](p(span[mark]())))');
      expect(container.textContent).toBe(MARK);
      expect(container.textContent).not.toContain(sentence()); // anchored: the face's whole text is the mark, asserted on the line above
      expect(screen.queryByTestId('town-rumors')).toBeNull();
      for (const w of townRumorWordsOf(town)) {
        for (const t of [w.telling, w.heard, w.so]) expect(container.textContent).not.toContain(t); // anchored: the face's whole text is the mark, asserted above
      }
    });
  }
});
