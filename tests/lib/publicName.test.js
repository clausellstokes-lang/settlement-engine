/**
 * publicName.test.js: THE PUBLIC NAME'S RULE ON THE PAGE'S SIDE (the server's stands in tests/security/privateMessages.pglite.test.js).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ID_LIKE_NAMES, OTHER_NAMES } from '../helpers/idLikeNames.js';
import { t } from '../../src/copy/index.js';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc }, isConfigured: true }));

const { changePublicName, readsAsAnId } = await import('../../src/lib/publicName.js');

beforeEach(() => { rpc.mockReset(); });

describe('a public name never looks like an account ID', () => {
  it('a name in the ID\'s form is refused here, without a call', async () => {
    for (const name of ID_LIKE_NAMES) {
      expect(readsAsAnId(name), name).toBe(true);
      expect(await changePublicName(name), name).toEqual({ ok: false, why: 'likeId' });
    }
    expect(rpc).not.toHaveBeenCalled();
    expect(t('account.publicNameRefusal.likeId')).toBe('That name looks like an account ID. Choose another.');
  });

  it('other names go to the server as they are', async () => {
    rpc.mockImplementation(async (_name, { new_name: name }) => ({ data: name, error: null }));
    for (const name of OTHER_NAMES) {
      expect(readsAsAnId(name), name).toBe(false);
      expect(await changePublicName(name), name).toEqual({ ok: true, name });
    }
    expect(rpc).toHaveBeenCalledTimes(OTHER_NAMES.length);
  });

  it.each([
    ['That name reads as an account ID', 'likeId'], ['That name is taken', 'taken'], ['That name is reserved', 'notAllowed'],
    ['Display author name must be 3 to 24 characters', 'rule'], ['anything else', 'failed'],
  ])('the server\'s "%s" is told as its own refusal', async (message, why) => {
    rpc.mockResolvedValue({ data: null, error: { message } });
    expect(await changePublicName('Harrowmere')).toEqual({ ok: false, why });
  });
});
