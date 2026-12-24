/** @vitest-environment jsdom */
/**
 * customContentDrawConfigSwitch.test.jsx — ROW 12: THE "USE MY CUSTOM CONTENT" SWITCH UNDER
 * THE CUSTOM CONTENT DOOR (src/lib/underDevelopment.js; the owner's order of 2026-12-06).
 *
 * Guarantees, at `ConfigurationPanel.jsx`:
 *   CLOSED — for a member who may use custom content and holds some, the switch, its label
 *            and its count line are not rendered, whether the stored value is unset, on or
 *            off; the stored config is neither written nor cleared by rendering.
 *   OPENED — with the door opened by the shared helper, the switch returns as today: an
 *            unset value reads as on, and unticking it writes `useCustomContent: false`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

afterEach(cleanup);

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

import ConfigurationPanel from '../../src/components/ConfigurationPanel.jsx';
import { useStore } from '../../src/store/index.js';

const SWITCH = 'Use your custom content';
const base = useStore.getState().config;

function seed(extra) {
  const config = { ...base, ...extra };
  act(() => {
    useStore.setState({
      config,
      canUseCustomContent: () => true,
      getCustomContentCount: () => 3,
      canCustomizePreGeneration: () => true,
    });
  });
  return config;
}

beforeEach(() => { doors.open = false; });

describe('row 12: the custom content switch while the custom content page is closed', () => {
  it('closed: the switch, its label and its count line are not rendered, and the stored value is untouched', () => {
    for (const stored of [{}, { useCustomContent: true }, { useCustomContent: false }]) {
      const config = seed(stored);
      const frozen = JSON.stringify(config);
      render(<ConfigurationPanel />);
      expect(screen.queryByLabelText(SWITCH)).toBeNull();
      expect(screen.queryByText(SWITCH)).toBeNull();
      expect(screen.queryByText(/3 items: institutions/)).toBeNull();
      expect(useStore.getState().config).toBe(config);
      expect(JSON.stringify(useStore.getState().config)).toBe(frozen);
      cleanup();
    }
  });

  it('opened: the switch returns as today, an unset value reads on, and unticking writes off', () => {
    doors.open = true;
    seed({ useCustomContent: undefined });
    render(<ConfigurationPanel />);
    const box = screen.getByRole('button', { name: SWITCH });
    expect(box.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText(SWITCH)).toBeTruthy();
    expect(screen.getByText(/3 items: institutions/)).toBeTruthy();
    fireEvent.click(box);
    expect(useStore.getState().config.useCustomContent).toBe(false);
  });
});
