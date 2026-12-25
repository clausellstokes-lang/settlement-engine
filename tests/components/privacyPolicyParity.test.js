/**
 * tests/components/privacyPolicyParity.test.js — PRIVACY POLICY ↔ SHIPPED
 * REALITY parity (C3-experience findings 7 + 8, bar-16 honesty).
 *
 * The policy used to say "three settings" while PrivacySettings rendered FOUR
 * toggles — including a market-research licensing tier the policy never
 * disclosed — and promised "we will remove it" where the shipped mechanism is
 * anonymise-and-lock (054, soft-delete by design). Nothing failed when policy
 * and reality diverged. This binds the load-bearing claims:
 *
 *   • the policy's settings COUNT ⟷ the actual PrivacySettings toggle roster
 *   • the market/licensing tier is disclosed in the policy
 *   • the deletion promise matches 054's anonymise+lock soft-delete
 *   • the days a usage event and a crash report's record are kept ⟷ the prunes of 262 and 081
 *   • the three-month lapsed-plan retention window ⟷ 024's interval '3 months'
 *   • private messages: on until turned off, what is kept, what a closed account takes with it ⟷ 263
 *
 * CANNOT-CATCH: semantic drift that keeps the bound tokens; consent BEHAVIOR
 * changes (consent.js defaults) — tests/ui + lib consent suites own those;
 * policy claims about Stripe/DNT/local storage. Residual: legal review (the
 * page's own under-review banner) owns final wording.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { RETENTION_MONTHS } from '../../src/config/entitlementLadder.js';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf-8');
const policy = read('src/components/legal/PrivacyPage.jsx');
const settings = read('src/components/PrivacySettings.jsx');

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

/** The text as printed: a source line's break is one space. */
const printed = policy.replace(/\s+/g, ' ');

describe('privacy policy ↔ shipped consent model parity', () => {
  const toggleIds = [...settings.matchAll(/^\s*id="([a-z_]+)"/gm)].map((m) => m[1]);

  it('PrivacySettings renders the known toggle roster', () => {
    expect(toggleIds).toEqual(['essential', 'research', 'market']);
  });

  it('the policy states the settings COUNT that PrivacySettings actually renders', () => {
    const word = NUMBER_WORDS[toggleIds.length];
    const line = (w) => `${w[0].toUpperCase()}${w.slice(1)} switches on your `;
    expect(printed, `policy must say "${line(word)}" — the real toggle count`).toContain(line(word));
    // The stale count must not linger anywhere in the policy.
    for (const stale of NUMBER_WORDS.filter((w) => w !== word)) {
      // anchored: the true count's own sentence is asserted present just above
      expect(printed).not.toContain(line(stale));
    }
    // Each switch on the screen is named on the page as the screen names it.
    const titles = [...settings.matchAll(/^\s*id="[a-z_]+" title="([^"]+)"/gm)].map((m) => m[1]);
    expect(titles).toHaveLength(toggleIds.length);
    for (const title of titles) expect(printed).toContain(`'“${title}” is `);
  });

  // RE-POINTED (the owner's word of 2026-12-25): both kinds of research start on with an account, and neither runs without one.
  it('the market-research licensing tier is disclosed, with its default', () => {
    // The settings toggle says the data may be shared with the worldbuilding market or licensed to it
    // (NEW WORDS 13, row 987) — the policy must carry the same disclosure.
    expect(settings).toContain('It may be shared with the worldbuilding market or licensed to it, only as totals across many people.');
    expect(printed).toContain('“Market research” is on until you turn it off.');
    expect(printed).toContain('may be shared with the worldbuilding market or licensed to it');
    expect(printed).toContain('“Forge research” is on until you turn it off.');
    expect(printed).toContain('Without an account, your browser’s Do Not Track signal turns the events off, and neither research runs.');
    expect(printed).toContain('We do not sell your personal data');
  });

  it('the deletion promise matches the shipped anonymise+lock soft-delete (054)', () => {
    const migration = read('supabase/migrations/054_account_deletion_processing.sql');
    expect(migration).toMatch(/anonymise/i);
    expect(migration).toMatch(/never a (hard|row) delete/i);
    expect(printed).toContain('The profile is locked');
    // The days before it is carried out: the page's figure is the server's own default.
    const server = read('supabase/functions/account-actions/index.ts');
    const serverDays = /function graceDays\(\)[\s\S]*?\? raw : (\d+);/.exec(server)?.[1];
    expect(serverDays, 'the server\'s default was not found').toBeTruthy();
    expect(policy).toContain(`const DELETION_GRACE_DAYS = ${serverDays};`);
    expect(printed).toContain('After {DELETION_GRACE_DAYS} days, billing stops');
    // The old overpromise ("contact us … and we will remove it") stays out.
    expect(policy).not.toMatch(/we\s+will remove it/);
  });

  it('the three-month lapsed-plan retention window is disclosed and matches 024', () => {
    const migration = read('supabase/migrations/024_billing_retention_and_atomic_mutations.sql');
    expect(migration).toMatch(/interval '3 months'/);
    expect(RETENTION_MONTHS).toBe(3);
    expect(printed).toContain('The rest are kept for {RETENTION_MONTHS} months');
  });

  it('the days the usage events are kept are the days of the database file (262)', () => {
    const said = /Usage events are deleted after (\d+) days\./.exec(printed)?.[1];
    const prune = /function public\.prune_rolled_up_events\(\)[\s\S]*?\$\$;/.exec(read('supabase/migrations/262_usage_totals.sql'))?.[0] || '';
    expect(prune, 'the prune was not found').toMatch(/delete from public\.analytics_events/);
    const kept = /created_at < \(\(now\(\) at time zone 'utc'\)::date - (\d+)\)/.exec(prune)?.[1];
    expect(kept, 'the prune names no days').toBeTruthy();
    expect(said).toBe(kept);
  });

  it('the days a crash report is kept are the days of the last file that prunes them', () => {
    const said = /is kept with the report for (\d+) days\./.exec(printed)?.[1];
    const dir = resolve(process.cwd(), 'supabase/migrations');
    const prunes = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
      .flatMap((f) => [...readFileSync(resolve(dir, f), 'utf-8')
        .matchAll(/delete from public\.client_error_events where created_at < now\(\) - interval '(\d+) days'/g)].map((m) => m[1]));
    expect(prunes.length, 'no file prunes the crash reports').toBeGreaterThan(0);
    expect(said).toBe(prunes.at(-1));
  });

  it('discloses operator-message records without claiming email-open tracking', () => {
    expect(printed).toContain('holds what SettlementForge writes to you, your private messages, the replies to your comments and the comments that name you. From us come service messages');
    expect(printed).toContain('as your consent history');
    expect(printed).toContain('We put no tracking pixels in the notices and announcements we email you');
    expect(printed).toContain('what a message says never enters analytics');
    expect(printed).toContain('The notices sent to you alone, your message receipts, your consent history, the versions and Chronicles of your settlements, the pictures you sent to Support, and the usage events tied to your account go too.'); // 268: the pictures go too
  });

  it('what it says of private messages is what 263 does (the owner\'s orders of 2026-12-23)', () => {
    const mail = read('supabase/migrations/263_private_messages.sql');
    // on for every account until its person changes it, in both directions
    expect(mail).toContain("add column if not exists private_messages_from text not null default 'anyone'");
    expect(printed).toContain('“Who can write to you”, on the same page, is set to “Anyone” until you change it.');
    expect(printed).toContain('nobody can find you or write to you there, and you cannot write to anyone. SettlementForge can still write to you.');
    // the words go once both have deleted them; a closed account takes its conversations, its forwarded words and the reports with it
    expect(mail).toContain('body              text, -- null once both have deleted it');
    expect(printed).toContain('Once you have both deleted it, its words are removed');
    const purge = /function public\._purge_private_mail[\s\S]*?\n\$\$;/.exec(mail)?.[0] || '';
    expect(purge).toContain('delete from public.private_threads');
    expect(purge).toContain('update public.private_messages set forward_writer_id = null where forward_writer_id = p_user');
    expect(purge).toContain('delete from public.private_message_reports where reporter_id = p_user or reported_id = p_user');
    expect(printed).toContain('Every private conversation you had is deleted as well, for the other person too, and so is each copy of your messages that someone forwarded.');
    expect(printed).toContain('the report keeps a copy until your account or the writer’s is deleted');
    // from the day a deletion is asked for, the account neither writes nor is written to
    expect(/function public\._mail_open[\s\S]*?\n\$\$;/.exec(mail)?.[0]).toContain('deletion_requests');
    expect(printed).toContain('Private messages stop, both ways, as soon as you ask on your Account page or Support has recorded your request.');
    // a reported message is read by staff by one call, and no other call of theirs returns one
    expect(mail).toContain("raise exception 'Only admins can read reported messages'");
    expect(printed).toContain('Staff read a private message in two cases only. The first is when someone reports it: staff can then read it, with any message forwarded in it');
    // the second case: three to one person, five who have not answered, a day; its copy stands in the sender's ticket until that ends
    expect(printed).toContain('The second is when someone sends the same message three times to one person, or to five people who have not answered, within a day.');
    const check = /function public\._pause_same_message[\s\S]*?\n\$\$;/.exec(mail)?.[0] || '';
    expect(check).toContain('>= 3');
    expect(check).toContain('>= 5');
    expect(/function public\._counted_since[\s\S]*?\n\$\$;/.exec(mail)?.[0]).toContain("interval '24 hours'");
    expect(printed).toContain('with a copy of the message in it and of any message forwarded in it, and the sender cannot send private messages until the ticket is resolved. The copy is deleted when the ticket ends, or when the account of the person who wrote the words is deleted.');
    expect(purge).toContain('delete from public.sending_pauses');
    // anchored: the lines above find the page's sentences on private messages in this same text
    expect(printed).not.toContain('there is no private messaging');
  });
});
