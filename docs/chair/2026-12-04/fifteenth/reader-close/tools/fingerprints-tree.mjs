// READER CLOSE (9): md5 of each function body (pg_proc.prosrc) as its migration text writes it, so a read-only
// `select md5(prosrc) ...` on the hosted project can be compared after each step.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const DIR = (process.argv[2] || '/home/user/settlement-engine') + '/supabase/migrations/';
const body = (file, name) => {
  const s = readFileSync(DIR + file, 'utf8');
  const re = new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\s*\\([\\s\\S]*?\\bas\\s+\\$\\$([\\s\\S]*?)\\$\\$`, 'gi');
  let m; let last = null;
  while ((m = re.exec(s))) last = m[1];
  return last;
};
const md5 = (t) => createHash('md5').update(t).digest('hex');
for (const [f, n] of [
  ['204_bare_user_edit_ledgers_public.sql', '_gallery_sanitize_public_json'],
  ['211_public_prose_text_projection.sql', '_gallery_sanitize_public_json'],
  ['214_close_ledger_leak_cure_over_line_sanitizer.sql', '_gallery_sanitize_public_json'],
  ['204_bare_user_edit_ledgers_public.sql', '_gallery_carry_tie_role'],
  ['214_close_ledger_leak_cure_over_line_sanitizer.sql', '_gallery_carry_tie_role'],
  ['209_party_link_independent_idempotent_veiled.sql', 'get_unlisted_dossier'],
  ['213_close_staff_comment_seat_bucket_paths.sql', 'claim_ai_request'],
  ['213_close_staff_comment_seat_bucket_paths.sql', 'set_featured'],
]) {
  const b = body(f, n);
  console.log(f.slice(0, 3), n, b ? md5(b) : 'NOT FOUND');
}
