-- ----------------------------------------------------------------------------
-- 251_makers_key_from_the_vault.sql
--
-- A MAKER'S OWN KEY IS READ FROM THE PLATFORM'S VAULT FIRST, THE SETTING SECOND (the twenty-fifth chair's order of 2026-12-22): the word
-- that seals and opens the keys makers save. Joins after 250.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 250.
--
-- THE NAME OF THE VAULT'S ENTRY: surveyor_byok_secret. The setting's name stays app.settings.byok_secret.
-- WHERE A KEY WAS ALREADY SAVED under the setting's word, the entry is given that same word: a key opens only with the word it was sealed
-- with. With any other word the key is refused with an error, never answered as no key, and its maker saves it again.
--
-- It restates _surveyor_byok_secret() from 139, its last body, with the lines marked 251 alone; its search path stands. No role executes it: it runs
-- inside surveyor_byok_set and surveyor_byok_get alone.
-- Where no vault stands, or the vault holds no such entry, the setting is read. Where the vault stands and cannot be read, it refuses.
-- No word and no key is written into a message.
--
-- @rollback: restate _surveyor_byok_secret from 139; grant execute on it to service_role. No data moves; a key saved under the entry's word then opens only when the setting
--   holds that word.
-- ----------------------------------------------------------------------------

create or replace function public._surveyor_byok_secret()
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare v text;
begin
  -- 251: the vault's entry first
  begin
    if to_regclass('vault.decrypted_secrets') is not null then
      execute 'select nullif(btrim(coalesce(decrypted_secret, '''')), '''') from vault.decrypted_secrets where name = $1'
        into v using 'surveyor_byok_secret';
    end if;
  exception when others then
    raise exception 'BYOK is not configured (the vault could not be read)';
  end;
  if v is not null then return v; end if;
  v := nullif(btrim(coalesce(current_setting('app.settings.byok_secret', true), '')), '');
  if v is null then
    raise exception 'BYOK is not configured (app.settings.byok_secret unset)';
  end if;
  return v;
end;
$$;

revoke execute on function public._surveyor_byok_secret() from service_role;
