/**
 * tests/lib/emailTemplates.test.js — Tier 8.5 template contract tests.
 *
 * Three classes of guarantee:
 *
 *   1. Every template renders without throwing, with all placeholders
 *      substituted.
 *   2. Voice contract — no AI-generated framing slips in. Templates
 *      that mention narrative refinement use the "narrative refinement"
 *      phrase, never "AI prose" or "AI features." Settlement language
 *      uses "simulated" — the simulation-first identity is positioning,
 *      not marketing.
 *   3. Edge function parity — the inlined template strings in
 *      supabase/functions/send-email/index.ts must keep the same keys
 *      as src/lib/emailTemplates.js. We read the TS file as plain text
 *      and scan for the keys.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  TEMPLATES, renderTemplate, listTemplateKeys, missingVariables,
} from '../../src/lib/emailTemplates.js';
import { FOUNDER_SEAT_CAP } from '../../src/lib/founderSeats.js';

const ALL_KEYS = [
  'welcome',
  'save_confirmation',
  'export_confirmation',
  'credit_low',
  'founder_thank_you',
  'cap_warning',
  'retention_warning',
  'ops_error_alert',
];

describe('Tier 8.5 — TEMPLATES inventory', () => {
  it('ships every lifecycle template (keys parity)', () => {
    expect(listTemplateKeys().sort()).toEqual([...ALL_KEYS].sort());
  });

  it('every template has subject + text', () => {
    for (const key of ALL_KEYS) {
      expect(TEMPLATES[key]).toBeDefined();
      expect(typeof TEMPLATES[key].subject).toBe('string');
      expect(TEMPLATES[key].subject.length).toBeGreaterThan(0);
      expect(typeof TEMPLATES[key].text).toBe('string');
      expect(TEMPLATES[key].text.length).toBeGreaterThan(40);
    }
  });

  it('every template ends with the SettlementForge sign-off', () => {
    for (const key of ALL_KEYS) {
      expect(TEMPLATES[key].text).toMatch(/SettlementForge/);
    }
  });
});

describe('Tier 8.5 — renderTemplate()', () => {
  it('throws on unknown keys', () => {
    expect(() => renderTemplate('does-not-exist')).toThrow(/Unknown email template/);
  });

  it('substitutes single placeholders in subject + text', () => {
    const r = renderTemplate('save_confirmation', {
      displayName:    'Stoke',
      settlementName: 'Bramblefen',
      tier:           'town',
    });
    expect(r.subject).toBe('Saved: Bramblefen');
    expect(r.text).toContain('Hello Stoke,');
    expect(r.text).toContain('Bramblefen (town)');
    // No leftover {placeholders}.
    expect(r.subject).not.toMatch(/\{[^}]+\}/);
    expect(r.text).not.toMatch(/\{[^}]+\}/);
  });

  it('substitutes multiple placeholders in credit_low', () => {
    const r = renderTemplate('credit_low', {
      displayName:    'Stoke',
      balance:        '4',
      narrativeCost:  '3',
      dailyLifeCost:  '4',
    });
    expect(r.text).toContain('You have 4 credits left.');
    expect(r.text).toContain('costs 3 credits');
    expect(r.text).toContain('costs 4');
  });

  it('leaves missing placeholders visible (loud, not silent)', () => {
    const r = renderTemplate('save_confirmation', { displayName: 'Stoke' });
    // settlementName and tier are NOT supplied — should remain {literal}.
    expect(r.text).toContain('{settlementName}');
    expect(r.text).toContain('{tier}');
  });
});

describe('Tier 8.5 — missingVariables()', () => {
  it('returns the unfilled variables for a partial payload', () => {
    const missing = missingVariables('save_confirmation', { displayName: 'x' });
    expect(missing.sort()).toEqual(['settlementName', 'tier'].sort());
  });

  it('returns [] when every variable is supplied', () => {
    const missing = missingVariables('save_confirmation', {
      displayName: 'x', settlementName: 'y', tier: 'z',
    });
    expect(missing).toEqual([]);
  });

  it('flags unknown templates', () => {
    expect(missingVariables('unknown')).toContain('(unknown template)');
  });
});

describe('Tier 8.5 — Voice contract (anti-AI positioning lives in emails too)', () => {
  // MOVED (STRICT L 1, row 4, ruled by the chair 2026-12-16): the one list's words.
  it('welcome email states the free plan\'s saves, as the hosted list rules it', () => {
    const text = TEMPLATES.welcome.text;
    expect(text).toContain('A free account keeps three saved settlements.\nCartographer, the paid plan, keeps any number.');
  });

  it('the retention warning writes its date out', () => {
    const { text } = renderTemplate('retention_warning', { displayName: 'x', retentionUntil: '2027-01-04' });
    expect(text).toContain('deleted after 4 January 2027.');
  });

  it('credit_low email reminds the user that settlements are credit-free', () => {
    const text = TEMPLATES.credit_low.text;
    // Should reinforce that credits pay for narration alone, not let the user
    // think their settlements stop working. MOVED (STRICT L 1, rows 19 and 22).
    expect(text).toContain('Narrating a settlement costs');
    expect(text).toContain('Forging a settlement never costs credits.');
  });

  it('no template uses "AI prose" or "AI features" framing', () => {
    for (const key of ALL_KEYS) {
      const t = TEMPLATES[key];
      const blob = `${t.subject}\n${t.text}`.toLowerCase();
      expect(blob).not.toMatch(/\bai prose\b/);
      expect(blob).not.toMatch(/\bai features\b/);
      expect(blob).not.toMatch(/\bai[- ]generated dossier\b/);
    }
  });
});

describe('Tier 8.5 — Edge function parity (client templates ↔ server templates)', () => {
  // Read the edge function source so we can verify the inlined template
  // keys haven't drifted from the client copy. We do NOT parse the TS;
  // we just check that the literal key tokens appear as object keys.
  const edgePath = resolve(process.cwd(), 'supabase/functions/send-email/index.ts');
  let edgeSource;
  try {
    edgeSource = readFileSync(edgePath, 'utf-8');
  } catch {
    edgeSource = '';
  }

  it('the edge function file exists', () => {
    expect(edgeSource.length).toBeGreaterThan(0);
  });

  it('the edge function declares every client template key', () => {
    if (!edgeSource) return; // skip if file missing
    for (const key of ALL_KEYS) {
      // Look for "key:" as an object literal key. Allows either bare or
      // quoted key (welcome: / "welcome": / 'welcome':).
      const re = new RegExp(`["']?${key}["']?\\s*:\\s*\\{`);
      expect(edgeSource).toMatch(re);
    }
  });

  // WORD PARITY (STRICT L 1, ruled by the chair 2026-12-16): the hosted copy is the
  // one that is sent, so each mail's subject and text there must equal the client
  // template's, line for line, placeholders included. The edge object literal is
  // plain JS once its type annotation is cut; the client's one interpolation
  // (FOUNDER_SEAT_CAP) is already resolved in TEMPLATES.
  it('the edge function sends every template word for word as the client prints it', () => {
    const start = edgeSource.indexOf('const TEMPLATES:');
    const end = edgeSource.indexOf('\n};', start) + 3;
    expect(start).toBeGreaterThan(-1);
    const literal = edgeSource.slice(start, end).replace(/^const TEMPLATES:[^=]*=/, 'return ');
    const edgeTemplates = new Function(literal)();
    expect(Object.keys(edgeTemplates).sort()).toEqual([...ALL_KEYS].sort());
    for (const key of ALL_KEYS) {
      expect({ key, subject: edgeTemplates[key].subject }).toEqual({ key, subject: TEMPLATES[key].subject });
      expect({ key, lines: edgeTemplates[key].text.split('\n') }).toEqual({ key, lines: TEMPLATES[key].text.split('\n') });
    }
  });

  it('the edge function declares an open list, and it is empty', () => {
    const list = edgeSource.match(/const ANON_OK_TEMPLATES = new Set<string>\(\[([^\]]*)\]\);/);
    expect(list, 'the list is declared').toBeTruthy();
    expect(list[1].trim()).toBe('');
  });

  // Founder seat-count parity (finding lib-infra-8): the "first N supporters"
  // scarcity claim drifted to 500 while the real cap is 30. Body text — not just
  // keys — must match the canonical FOUNDER_SEAT_CAP on BOTH sides, so the number a
  // buyer reads can never diverge from what create-checkout enforces.
  it('client Founder templates cite the canonical seat count, never a stale 500', () => {
    const founderBodies = `${TEMPLATES.welcome.text}\n${TEMPLATES.founder_thank_you.text}`;
    expect(founderBodies).toContain(`one of the ${FOUNDER_SEAT_CAP} Founder chairs`);
    expect(founderBodies).not.toMatch(/\b500\b/);
  });

  it('the edge Founder copy matches the client seat count (no stale 500)', () => {
    if (!edgeSource) return;
    // The inlined send-email founder strings must use the same count and drop 500.
    expect(edgeSource).toMatch(new RegExp(`one of the ${FOUNDER_SEAT_CAP} Founder chairs`));
    expect(edgeSource).not.toMatch(/500 supporters/);
  });
});
