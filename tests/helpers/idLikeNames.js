/**
 * idLikeNames.js: PUBLIC NAMES AND ACCOUNT IDS NEVER LOOK ALIKE (the owner, 2026-12-23: "We have to make sure that unique ids can
 * never be confused with public ids as in a user can't have a unique id format."). One list for both sides: the page's rule
 * (tests/lib/publicName.test.js) and the server's (tests/security/privateMessages.pglite.test.js).
 */
/** Refused: an account ID's form or a request number's, in the spellings a name allows. */
export const ID_LIKE_NAMES = Object.freeze(['SF_1234567', 'SF1234567', 'sf_7k2mq9x', 'SF7K2MQ9X', 'S_F_7K2MQ9X', 'SF_7K2_MQ9X', 'SF__KWXMTRP', 'SFrangers', '5F_7K2MQ9X',
  'My_SF_7K2MQ9X', 'SF_7K2MQ9X_', 'SF_7K2MQ9X_Dave', '_SF7K2MQ9X', 'SF_000123', 'SF_1234', 'SF_12345678', 'SFgamer42']);
/** Taken as they are: names that hold the two letters and are no ID. */
export const OTHER_NAMES = Object.freeze(['SFwizards', 'SF_Bay_Gamer', 'SF49er', 'SF_Fan', 'Dave_SF', 'Misfits2000', 'Transfer2024', 'SunForge77', 'QuietCartographer418']);
