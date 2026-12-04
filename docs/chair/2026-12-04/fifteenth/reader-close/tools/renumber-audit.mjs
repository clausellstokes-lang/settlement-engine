// READER CLOSE (3): references BY NUMBER to the migrations 204..214 across the tip's tree.
// (a) every NNN_<slug> reference must carry the number the tip gives that slug;
// (b) every MIG_NNN / migrationNNN identifier must name an existing migration of that number;
// (c) a bare number 204..214 within 90 characters of a keyword that belongs to ONE migration is
//     flagged when the number is not that migration's (a heuristic list, read by hand).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const REPO = '/home/user/settlement-engine';
const files = execFileSync('git', ['-C', REPO, 'ls-files'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter(Boolean)
  .filter((f) => !f.startsWith('docs/chair/') && !/\.(png|jpg|jpeg|webp|gif|ico|woff2?|ttf|pdf|zip|gz|br|wasm)$/i.test(f) && !f.startsWith('vendor/'));
const SLUG = {
  bare_user_edit_ledgers_public: 204, engine_generation_report: 205, drop_retired_faction_public_keys: 206, public_card_veil_bit: 207,
  public_hall_capture_veil: 208, party_link_independent_idempotent_veiled: 209, surveyor_premium_only: 210, public_prose_text_projection: 211,
  close_visitor_reach: 212, close_staff_comment_seat_bucket_paths: 213, close_ledger_leak_cure_over_line_sanitizer: 214,
};
const KEY = [
  [/party[- ]link|get_unlisted_dossier|share_settlement_unlisted|unlisted_slug/i, 209],
  [/hall[- ]capture|criminalCaptureState|J-20|ALLEGIANCE-CAR2/i, 208],
  [/veil bit|card veil|cardVeil|NPC_HOUSE_KEYS|FIX-PUBLIC-VEIL/i, 207],
  [/retired faction|factionAffiliation|secondaryAffiliation|FIX-EXPORT-KEYS/i, 206],
  [/engine[- ]generation|report_engine_generations|ENGINE-5/i, 205],
  [/surveyor|has_surveyor_entitlement/i, 210],
  [/publicProse|prose projection|prose_text/i, 211],
  [/visitor reach|GRANTS-1|_guard_server_owned_columns|default privileges/i, 212],
  [/claim_ai_request|request_fingerprint|requestFingerprint|staff_comment|seat_bucket|support_ticket_assign_number|point 130/i, 213],
  [/ledger[- ]leak|bare_user_edits|_gallery_carry|LL-\d/i, 204],
];
const out = { slugMismatch: [], identMismatch: [], keywordMismatch: [] };
const migs = new Set(execFileSync('ls', [`${REPO}/supabase/migrations`], { encoding: 'utf8' }).split('\n').filter(Boolean).map((f) => f.slice(0, 3)));
for (const f of files) {
  let src;
  try { src = readFileSync(`${REPO}/${f}`, 'utf8'); } catch { continue; }
  if (src.length > 3_000_000) continue;
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/\b(2(?:0[4-9]|1[0-4]))_([a-z][a-z_]+)/g)) {
      const slug = Object.keys(SLUG).find((s) => m[2].startsWith(s));
      if (slug && SLUG[slug] !== Number(m[1])) out.slugMismatch.push(`${f}:${i + 1}: ${m[0]} (the tip numbers it ${SLUG[slug]})`);
    }
    for (const m of line.matchAll(/\b(?:MIG_|migration)(2(?:0[4-9]|1[0-4]))(?![0-9])/g)) {
      if (!migs.has(m[1])) out.identMismatch.push(`${f}:${i + 1}: ${m[0]}`);
    }
    for (const m of line.matchAll(/(?<![\d.,:/#-])\b(2(?:0[4-9]|1[0-4]))\b(?![.,]\d)/g)) {
      const at = m.index;
      const ctx = line.slice(Math.max(0, at - 90), at + 90);
      if (!/migrat|\b\d{3}'s\b|\(\d{3}\)|\bat \d{3}\b|\bsince \d{3}\b|\bafter \d{3}\b|\bin \d{3}\b|sql|SQL|head/.test(ctx)) continue;
      const hits = KEY.filter(([re]) => re.test(ctx)).map(([, n]) => n);
      if (hits.length === 1 && hits[0] !== Number(m[1]) && !hits.includes(Number(m[1]))) {
        out.keywordMismatch.push(`${f}:${i + 1}: ${m[1]} near a ${hits[0]} keyword :: ${ctx.replace(/\s+/g, ' ').trim().slice(0, 170)}`);
      }
    }
  });
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify({ files: files.length, slugMismatch: out.slugMismatch.length, identMismatch: out.identMismatch.length, keywordMismatch: out.keywordMismatch.length }));
for (const k of ['slugMismatch', 'identMismatch']) for (const x of out[k].slice(0, 40)) console.log(k, x);
