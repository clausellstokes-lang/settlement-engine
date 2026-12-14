/**
 * customContentDrawRemote.test.js — THE SERVICE'S PATH UNDER THE CUSTOM CONTENT DOOR
 * (src/lib/customContentDraw.js; the owner's order of 2026-12-06).
 *
 * The engine service refuses a generation whose request carries custom content, content
 * tunables or a content environment (`engineRemote.js :: remoteUnsupportedInputs`).
 * Guarantees, on the request the store itself builds (the transport is doubled only to
 * catch the request; nothing is sent):
 *   CLOSED — for an account holding custom content in a reviewed environment with the
 *            switch on, a generation and a whole-town re-roll each carry a request the
 *            service's pre-flight names nothing in;
 *            A patron deity held in the stored config is not given to either birth,
 *            and the stored config keeps it.
 *   OPENED — with the door opened by the shared helper, the same requests are named
 *            exactly as they are with no door, and the stored patron rides as today.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

const caught = vi.hoisted(() => ({ requests: [] }));
vi.mock('../../src/lib/generationClient.js', async (importOriginal) => ({
  ...(await importOriginal()),
  runGeneration: async (request) => {
    caught.requests.push(request);
    throw Object.assign(new Error('request caught by the test'), { code: 'test_caught' });
  },
}));

import { useStore } from '../../src/store/index.js';
import { remoteUnsupportedInputs } from '../../src/lib/engineRemote.js';
import { makeContentEnvironmentRevision } from '../../src/domain/content/contentEnvironment.js';
import { emptyCustomContentGroups } from '../../src/lib/customContentEmpty.js';

const LIBRARY = Object.freeze({
  ...emptyCustomContentGroups(),
  institutions: [{ id: 'cc-inst-1', name: 'The Lantern House', category: 'Civic' }],
});
const ENVIRONMENT = makeContentEnvironmentRevision({
  environmentId: 'env-account',
  environmentRevisionId: 'env-account:v1',
  tunables: { priorityEconomy: 87 },
});

const pristine = useStore.getState();

function holdCustomContent() {
  useStore.setState((state) => {
    state.customContent = { ...LIBRARY };
    state.activeContentEnvironment = ENVIRONMENT;
    state.activeContentEnvironmentContent = { ...LIBRARY };
    state.config.useCustomContent = true;
    state.randomSliderMode = false;
    state.config.settType = 'town';
    // A member who may set the dials, so the stored config is what a birth reads.
    state.canCustomizePreGeneration = () => true;
    state.isTierAllowed = () => true;
  });
}

/** The request the store builds for a generation, then for a whole-town re-roll. */
async function storeRequests() {
  caught.requests.length = 0;
  await useStore.getState().generateSettlement('door-draw-first').catch(() => {});
  useStore.setState((state) => { state.settlement = { name: 'Held Town', _seed: 'held' }; });
  await useStore.getState().generateSettlement('door-draw-reroll').catch(() => {});
  return [...caught.requests];
}

beforeEach(() => { doors.open = false; holdCustomContent(); });
afterEach(() => { useStore.setState(pristine, true); doors.open = false; });

describe('the service path while the custom content page is closed', () => {
  it('closed: a generation and a whole-town re-roll carry nothing the service refuses', async () => {
    const [first, reroll] = await storeRequests();
    expect(first?.payload?.seed).toBe('door-draw-first');
    expect(reroll?.payload?.seed).toBe('door-draw-reroll');
    expect(reroll.payload.previousSettlement).toEqual({ name: 'Held Town', _seed: 'held' });
    for (const request of [first, reroll]) {
      expect(remoteUnsupportedInputs(request.payload)).toEqual([]);
    }
    // The switch's stored value is neither written nor cleared.
    expect(useStore.getState().config.useCustomContent).toBe(true);
    expect(useStore.getState().customContent).toEqual(LIBRARY);
  });

  it('closed: a patron deity held in the stored config is not given to a new town; the stored value stands', async () => {
    useStore.setState((state) => {
      state.config.primaryDeityRef = 'deity:cc-deity-1:oru-of-the-ford';
      state.config.primaryDeitySnapshot = { _deityRef: 'deity:cc-deity-1:oru-of-the-ford', name: 'Oru of the Ford' };
      state.config.cultDeitySnapshots = [{ _deityRef: 'deity:cc-deity-2:the-reed', name: 'The Reed' }];
    });
    const [first, reroll] = await storeRequests();
    for (const request of [first, reroll]) {
      const born = request.payload.fullConfig;
      expect(born, 'the birth config is built from the stored config').toHaveProperty('settType', 'town');
      expect(born).not.toHaveProperty('primaryDeityRef'); // anchored: born is proven built from the stored config (settType 'town') above
      expect(born).not.toHaveProperty('primaryDeitySnapshot'); // anchored: born is proven built from the stored config (settType 'town') above
      expect(born).not.toHaveProperty('cultDeitySnapshots'); // anchored: born is proven built from the stored config (settType 'town') above
    }
    const stored = useStore.getState().config;
    expect(stored.primaryDeityRef).toBe('deity:cc-deity-1:oru-of-the-ford');
    expect(stored.primaryDeitySnapshot.name).toBe('Oru of the Ford');
    expect(stored.cultDeitySnapshots).toHaveLength(1);
  });

  it('opened: a patron deity held in the stored config is given to the new town as today', async () => {
    doors.open = true;
    useStore.setState((state) => {
      state.config.primaryDeityRef = 'deity:cc-deity-1:oru-of-the-ford';
    });
    const [first, reroll] = await storeRequests();
    for (const request of [first, reroll]) {
      expect(request.payload.fullConfig.primaryDeityRef).toBe('deity:cc-deity-1:oru-of-the-ford');
    }
  });

  it('opened: the same requests are named as they are with no door', async () => {
    doors.open = true;
    const [first, reroll] = await storeRequests();
    for (const request of [first, reroll]) {
      expect(remoteUnsupportedInputs(request.payload))
        .toEqual(['customContent', 'contentTunables', 'contentEnvironment']);
    }
  });
});
