/**
 * @vitest-environment jsdom
 *
 * eventComposerAuthorDeityHidden.test.jsx: the event composer's "Author a deity" opens the custom content page and does
 * nothing else, so while the build hides that page (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide
 * the custom content button and page"; the chair's unit C2) the control and its sentence are not drawn; shown, they stand
 * as before. The page's door is opened here (tests/helpers/openDoors.js), since a closed door withholds the whole field.
 * The upgrade line (a line about a plan) is not touched by the switch.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  return (await import('../helpers/openDoors.js')).openDoors(actual, [actual.DOOR.CUSTOM_CONTENT]);
});

afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const field = async (canUseCustom) => {
  const { EventComposerDeityField } = await import('../../src/components/settlement/eventComposer/EventComposerDeityField.jsx');
  return render(
    <EventComposerDeityField type="SET_PRIMARY_DEITY" settlement={{ config: {} }} customContent={{ deities: [] }}
      canUseCustom={canUseCustom} setPurchaseModalOpen={() => {}} deityRef="" setDeityRef={() => {}} deityMode="assign"
      setDeityMode={() => {}} cultRemoveRef="" setCultRemoveRef={() => {}} />,
  );
};

describe('"Author a deity" follows the custom content switch', () => {
  it('HIDDEN: neither the control nor its sentence is drawn', async () => {
    const { container, queryByText } = await field(true);
    expect(queryByText('Author a deity', { selector: 'button, button *' })).toBeNull();
    expect(container.textContent).not.toMatch(/No deities authored yet/);
  });

  it('SHOWN (VITE_CUSTOM_CONTENT_SHOWN=true): the control and its sentence stand as before', async () => {
    vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true');
    const { container, getByText } = await field(true);
    expect(getByText('Author a deity', { selector: 'button, button *' })).toBeTruthy();
    expect(container.textContent).toMatch(/No deities authored yet\./);
  });

  it('the upgrade line is not the switch\'s: drawn in both branches', async () => {
    const hidden = (await field(false)).container.textContent;
    expect(hidden).toMatch(/Assign a patron god to drive the religion layer\./);
    cleanup();
    vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true');
    const shown = (await field(false)).container.textContent;
    expect(shown).toBe(hidden);
  });
});
