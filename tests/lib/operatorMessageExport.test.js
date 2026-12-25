import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

/** The private messages' own call (263) answers by itself; `rpc` answers the other. */
const NO_MAIL = { who_can_write: 'anyone', blocked: [], conversations: [] };

async function load({ configured = false, rpc, mail = { data: NO_MAIL, error: null } } = {}) {
  vi.resetModules();
  vi.doMock('../../src/lib/supabase.js', () => ({
    isConfigured: configured,
    supabase: configured ? { rpc: (name, ...rest) => (name === 'get_my_mail_export' ? Promise.resolve(mail) : rpc(name, ...rest)) } : null,
  }));
  return import('../../src/lib/operatorMessageExport.js');
}

describe('operator message service-record export', () => {
  it('returns the honest empty export in an unconfigured local build', async () => {
    const { getMyOperatorServiceExport } = await load();
    await expect(getMyOperatorServiceExport()).resolves.toEqual({
      schemaVersion: 1,
      importable: false,
      operatorMessages: [],
      consentChanges: [],
    });
  });

  it('keeps only the caller-safe closed projection', async () => {
    const rpc = vi.fn().mockResolvedValue({
      error: null,
      data: {
        operator_messages: [{
          id: 'm1', kind: 'direct', message_class: 'service', sender_role: 'admin',
          sender_user_id: 'private-staff-id', subject: 'Account notice', body: '<b>plain text</b>',
          created_at: '2026-08-02T00:00:00Z', delivered_at: '2026-08-02T00:00:01Z',
          read_at: null, email_status: 'sending',
          email_failure_code: 'internal',
        }],
        consent_changes: [{
          consent_key: 'market', prior_value: false, new_value: true,
          consent_model_version: 2, source: 'account', created_at: '2026-08-02T00:00:01Z',
          user_id: 'private-user-id',
        }],
      },
    });
    const { getMyOperatorServiceExport } = await load({ configured: true, rpc });
    const out = await getMyOperatorServiceExport();
    expect(rpc).toHaveBeenCalledWith('get_my_operator_service_export');
    expect(out.operatorMessages[0]).toMatchObject({
      id: 'm1', kind: 'direct', class: 'service', subject: 'Account notice',
      body: '<b>plain text</b>', deliveredAt: '2026-08-02T00:00:01Z', emailStatus: 'sending',
    });
    expect(out.consentChanges[0]).toMatchObject({
      consentKey: 'market', priorValue: false, newValue: true,
    });
    const serialized = JSON.stringify(out);
    for (const privateValue of ['private-staff-id', 'private-user-id', 'email_failure_code']) {
      expectAbsentWithAnchor(
        serialized,
        privateValue,
        'Account notice',
        `service-record export excludes ${privateValue}`,
      );
    }
  });

  it('drops rows with unregistered message or consent vocabulary', async () => {
    const rpc = vi.fn().mockResolvedValue({
      error: null,
      data: {
        operator_messages: [{
          id: 'm-bad', kind: 'thread', message_class: 'marketing', sender_role: 'person',
          subject: 'Do not fabricate defaults', body: 'Invalid vocabulary.',
        }],
        consent_changes: [{
          consent_key: 'everything', prior_value: false, new_value: true,
          source: 'mystery', created_at: '2026-08-02T00:00:01Z',
        }],
      },
    });
    const { getMyOperatorServiceExport } = await load({ configured: true, rpc });
    await expect(getMyOperatorServiceExport()).resolves.toMatchObject({
      operatorMessages: [], consentChanges: [],
    });
  });

  it('fails closed when a configured export RPC is unavailable', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: 'down' } });
    const { getMyOperatorServiceExport } = await load({ configured: true, rpc });
    await expect(getMyOperatorServiceExport()).rejects.toThrow(/could not be loaded/i);
  });

  // NEW WORDS 13, row 937: a half that is missing from the answer is a failure, never "none", and each has its own line.
  it.each([
    [null, 'Your messages did not load, so nothing was exported. Try again.'],
    [{ consent_changes: [] }, 'Your messages did not load, so nothing was exported. Try again.'],
    [{ operator_messages: [] }, 'Your consent records did not load, so nothing was exported. Try again.'],
  ])('an answer of %j says which record did not load', async (data, line) => {
    const { getMyOperatorServiceExport } = await load({ configured: true, rpc: vi.fn().mockResolvedValue({ data, error: null }) });
    const { exportFailureLine } = await import('../../src/lib/accountData.js');
    const failure = await getMyOperatorServiceExport().then(() => null, (e) => e);
    expect(exportFailureLine(failure)).toBe(line);
  });

  const records = () => vi.fn().mockResolvedValue({ data: { operator_messages: [], consent_changes: [] }, error: null });

  it('carries the private messages as the person sees them, by a closed list of fields (263)', async () => {
    const mail = { error: null, data: {
      who_can_write: 'id',
      paused: 'SF-000123',
      blocked: [{ name: 'BenOfTheHill', at: '2026-12-23T00:00:00Z', blocked_id: 'private-user-id' }],
      conversations: [{ id: 't1', subject: 'Kept', name: 'Ann_Writes', archived: true, other_id: 'private-user-id', messages: [
        { id: 'm1', mine: true, body: '<p>Look.</p>', at: '2026-12-23T00:00:01Z', reported: false, sender_id: 'private-user-id', forwarded: { from: 'Cat', at: '2026-12-22T00:00:00Z', subject: 'First', body: '<p>x</p>', writer: 'private-user-id' } },
        { id: 'm2', mine: false, body: '<p>Yes.</p>', at: '2026-12-23T00:00:02Z', forwarded: { gone: true } },
      ] }],
    } };
    const { getMyOperatorServiceExport } = await load({ configured: true, rpc: records(), mail });
    const out = await getMyOperatorServiceExport();
    expect(out.privateMessages).toEqual({
      whoCanWrite: 'id', pausedByTicket: 'SF-000123',
      blocked: [{ name: 'BenOfTheHill', at: '2026-12-23T00:00:00Z' }],
      conversations: [{ id: 't1', subject: 'Kept', name: 'Ann_Writes', archived: true, messages: [
        { id: 'm1', mine: true, body: '<p>Look.</p>', at: '2026-12-23T00:00:01Z', forwarded: { from: 'Cat', at: '2026-12-22T00:00:00Z', subject: 'First', body: '<p>x</p>' } },
        { id: 'm2', mine: false, body: '<p>Yes.</p>', at: '2026-12-23T00:00:02Z', forwarded: { gone: true } },
      ] }],
    });
    const { buildAccountExport } = await import('../../src/lib/accountData.js');
    expect(buildAccountExport({ serviceRecords: out }).serviceRecords.privateMessages).toEqual(out.privateMessages);
  });

  it('private messages that did not load stop the export; a server without them has none to give (263)', async () => {
    for (const mail of [{ data: null, error: { message: 'down' } }, { data: null, error: null }, { data: { conversations: [] }, error: null }, { data: { who_can_write: 'some', blocked: [], conversations: [] }, error: null }]) {
      const { getMyOperatorServiceExport } = await load({ configured: true, rpc: records(), mail });
      await expect(getMyOperatorServiceExport()).rejects.toMatchObject({ code: 'account_export_messages' });
    }
    const { getMyOperatorServiceExport } = await load({ configured: true, rpc: records(), mail: { data: null, error: { code: 'PGRST202', message: 'Could not find the function' } } });
    expect(await getMyOperatorServiceExport()).toEqual({ schemaVersion: 1, importable: false, operatorMessages: [], consentChanges: [] });
  });
});
