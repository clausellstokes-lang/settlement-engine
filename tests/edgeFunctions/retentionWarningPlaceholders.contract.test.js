/** @vitest-environment node */
/**
 * retentionWarningPlaceholders.contract.test.js: the key the nightly sweep sends IS the
 * placeholder the retention warning reads.
 *
 * THE FAULT THIS HOLDS CURED. The sweep (`supabase/functions/retention-warning-cron`) sent
 * the warning's date under one name while the mail function's template (`send-email`) read
 * it under another, so an admitted warning would have printed its placeholder raw. The two
 * live in two files that no Deno test reads together, so they drifted unseen. This test
 * reads both as text, with the mail function's own rule for that one caller and the
 * template's twin under `src`, and holds the four to one set of names; and it holds the
 * header and the secret's name the sweep sends to the ones the mail function reads, since
 * the two functions' Deno suites each pin one side of that one request.
 *
 * `displayName` is the mail function's own (the greeting, never the caller's), so it is
 * the one placeholder the sweep does not send.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mustExtract, functionBody } from '../helpers/sourceContract.js';
import { TEMPLATES } from '../../src/lib/emailTemplates.js';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const MAIL_SRC = read('supabase/functions/send-email/index.ts');
const SWEEP_SRC = read('supabase/functions/retention-warning-cron/index.ts');

const placeholders = (text) => new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
const sorted = (set) => [...set].sort();

const OWN = 'displayName';

describe('the retention warning: what the sweep sends is what the template reads', () => {
  const templateBlock = mustExtract(
    MAIL_SRC,
    /\n {2}retention_warning: \{[\s\S]*?\n {2}\},/,
    'the retention_warning template in send-email',
  );
  const templateKeys = placeholders(templateBlock);
  templateKeys.delete(OWN);

  const rulesBlock = mustExtract(
    MAIL_SRC,
    /const SWEEP_PLACEHOLDER_RULES\b[\s\S]*?= \{\n[\s\S]*?\n\};/,
    "send-email's rule for the sweep's caller",
  );
  const ruleKeys = new Set(
    [...rulesBlock.slice(rulesBlock.indexOf('= {')).matchAll(/^\s+(\w+):/gm)].map((m) => m[1]),
  );

  const sendCall = mustExtract(
    SWEEP_SRC,
    /sendWarning\(email, \{[^}]*\}\)/,
    "the sweep's send",
  );
  const sweepKeys = new Set(
    [...sendCall.slice(sendCall.indexOf('{')).matchAll(/(\w+)\s*:/g)].map((m) => m[1]),
  );

  const twin = TEMPLATES.retention_warning;
  const twinKeys = placeholders(`${twin.subject}\n${twin.text}`);
  twinKeys.delete(OWN);

  it('each of the four sets is read, not empty', () => {
    expect(templateKeys.size).toBeGreaterThan(0);
    expect(ruleKeys.size).toBeGreaterThan(0);
    expect(sweepKeys.size).toBeGreaterThan(0);
    expect(twinKeys.size).toBeGreaterThan(0);
  });

  it('the sweep sends exactly the placeholders the template reads', () => {
    expect(sorted(sweepKeys)).toEqual(sorted(templateKeys));
  });

  it("the mail function's rule for the sweep admits exactly those placeholders", () => {
    expect(sorted(ruleKeys)).toEqual(sorted(templateKeys));
  });

  it("the template's twin under src reads the same placeholders", () => {
    expect(sorted(twinKeys)).toEqual(sorted(templateKeys));
  });

  it('the sweep proves the secret by the header and the name the mail function reads', () => {
    const header = mustExtract(MAIL_SRC, /const SWEEP_SECRET_HEADER = "([\w-]+)";/, 'the header send-email reads')
      .match(/"([\w-]+)"/)[1];
    const envName = mustExtract(MAIL_SRC, /const SWEEP_SECRET_ENV = "(\w+)";/, 'the secret send-email reads')
      .match(/"(\w+)"/)[1];
    const send = functionBody(SWEEP_SRC, 'defaultSendWarning');
    expect(send).toContain(`"${header}": secret`);
    expect(send).toContain(`Deno.env.get("${envName}")`);
  });
});
