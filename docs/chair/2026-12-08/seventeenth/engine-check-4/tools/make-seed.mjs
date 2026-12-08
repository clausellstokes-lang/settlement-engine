#!/usr/bin/env node
/**
 * make-seed.mjs — ENGINE CHECK 4's copy (adds free2, nosess: no current-session row, inactive: account_is_active false).
 * The stand-in's seed: four accounts (free, premium, staff, and a free account that
 * HOLDS custom content when --cc <rows.json> is given), each with a JWT-shaped access token carrying a
 * `session_id` claim, its profile row and its current-session row (so the function's session gate reads
 * a row, as in production).
 *
 *   node make-seed.mjs <out.json> [--cc <customContentTables.json>]
 */
import fs from 'node:fs';

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const exp = Math.floor(Date.now() / 1000) + 31536000;
const people = [
  { key: 'free', id: '11111111-1111-4111-8111-111111111111', tier: 'free', role: 'user' },
  { key: 'premium', id: '22222222-2222-4222-8222-222222222222', tier: 'premium', role: 'user' },
  { key: 'staff', id: '33333333-3333-4333-8333-333333333333', tier: 'premium', role: 'admin' },
  { key: 'cc', id: '44444444-4444-4444-8444-444444444444', tier: 'premium', role: 'user' },
  { key: 'free2', id: '55555555-5555-4555-8555-555555555555', tier: 'free', role: 'user' },
  { key: 'nosess', id: '66666666-6666-4666-8666-666666666666', tier: 'free', role: 'user', noSession: true },
  { key: 'inactive', id: '77777777-7777-4777-8777-777777777777', tier: 'free', role: 'user', inactive: true },
];
const seed = { tokens: {}, inactive: [], tables: { profiles: [], current_account_session: [] } };
for (const p of people) {
  const sid = `sess-${p.key}`;
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: p.id, role: 'authenticated', aud: 'authenticated', exp, session_id: sid, email: `${p.key}@example.test` })}.c3RhbmRpbg`;
  seed.tokens[token] = { id: p.id, key: p.key, aud: 'authenticated', role: 'authenticated', email: `${p.key}@example.test`, user_metadata: {}, app_metadata: {} };
  seed.tables.profiles.push({ id: p.id, tier: p.tier, role: p.role, display_name: p.key, is_founder: false, email: `${p.key}@example.test`, avatar_url: null, email_notifications: false, model_preference: null });
  if (!p.noSession) seed.tables.current_account_session.push({ user_id: p.id, session_id: sid });
  if (p.inactive) seed.inactive.push(p.id);
}
const i = process.argv.indexOf('--cc');
if (i > 0) {
  const cc = JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8'));
  for (const [t, rows] of Object.entries(cc)) seed.tables[t] = (seed.tables[t] || []).concat(rows);
}
fs.writeFileSync(process.argv[2], JSON.stringify(seed, null, 1));
console.log(`seed: ${people.length} accounts; tables ${Object.keys(seed.tables).join(', ')}`);
