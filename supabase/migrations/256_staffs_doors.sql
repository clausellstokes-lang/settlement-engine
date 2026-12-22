-- ----------------------------------------------------------------------------
-- 256_staffs_doors.sql
--
-- THE STAFF'S DOORS ASK FOR THE SECOND KEY AND LEAVE A LINE (the second chair's order of 2026-12-22, under the twenty-fifth chair).
-- Joins after 255.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 255.
--
-- Functions stated again, each from its last body, with the lines marked 256:
--
-- @rollback: restate each function from the file named beside it; the rules from 050, 052 and 009; the two grants from 009. No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. requests and tickets are changed by the staff's own functions alone -----------------------------------------
drop policy if exists "Elevated update deletion request" on public.deletion_requests;
drop policy if exists "Elevated update support message status" on public.support_messages;

-- -- 2. credits and roles are given by the staff's own functions alone ----------------------------------------------
revoke all on function public.admin_grant_credits(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.admin_set_role(uuid, text) from public, anon, authenticated;

-- -- 3. the older table of staff actions is the server's own --------------------------------------------------------
drop policy if exists "Privileged users read admin actions" on public.admin_actions;
