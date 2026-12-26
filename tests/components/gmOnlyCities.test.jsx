/** @vitest-environment jsdom */
import { afterEach, describe, test, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
vi.unmock('../../src/domain/display/townPrinted.js');
vi.mock('../../src/store/index.js', async () => (await import('../helpers/gmOnlyMocks.js')).store());
vi.mock('../../src/lib/supabase.js', async () => (await import('../helpers/gmOnlyMocks.js')).server());
vi.mock('../../src/lib/analytics.js', async () => (await import('../helpers/gmOnlyMocks.js')).counting());
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
import { PLACES } from '../helpers/gmOnlyPages.jsx';
import { proveReadersPages } from './gmOnlyPages.shared.jsx';

afterEach(cleanup);
/** What only the GM sees stands on no reader's page (gmOnlyPages.shared.jsx), places 9, 12 of the twelve. */
proveReadersPages({ describe, test }, PLACES.slice(9, 12));
