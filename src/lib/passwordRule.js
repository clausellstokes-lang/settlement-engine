/**
 * passwordRule.js: THE SHORTEST PASSWORD THAT CAN BE SET (MEND 2 (J)), read wherever one is set: a new account, a reset, the
 * Account page. Signing in does not read it, so an older, shorter password still opens its account.
 */
export const PASSWORD_MIN_LENGTH = 8;

/**
 * Whether the sign-in service refused a new password because the account already has it: by the service's code, and by its
 * message only when no code came.
 * @param {any} e
 * @returns {boolean}
 */
export function isSamePasswordError(e) {
  const code = String(e?.code || '');
  if (code) return code === 'same_password';
  return String(e?.message || '').toLowerCase().includes('different from the old password');
}
