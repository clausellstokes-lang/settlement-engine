# NEW WORDS 13: STATE

Seat: NEW WORDS 13, a builder of the twenty-fifth chair (session_01FbPLbfh7dQQL1Kuspv9seL). Lane
`lane/new-words-13-2026-12-21`, cut from `lane/words-base-2026-12-21` at 7d322e6ac9; first commit merges
`lane/mend-two-2026-12-21` at d3a3f7b4de (12c42c1350, no clash). Rows 883 to 1009 of `second-pass/sheet-9.json`.

## ROWS (number, commit)
| rows | commit |
|---|---|
| 883, 884, 885, 895 | ee5b079241 HELD |
| 892 (the sign-in's half) , 901 | 9cacd1803e HELD |
| 887, 888, 890, 891 (the page), 893 (two forms), 894, 896 (the sign-in's files), 897 to 900, 902 to 906 | 40ba4bb7a2 HELD |
| 886 | stood already: MEND 2 (J) in the merged lane |
| 889 | a5cb8e8644 HELD, the consent |

## HELD (for the second reader)
ee5b079241, 9cacd1803e, 40ba4bb7a2, a5cb8e8644.

## NOT BUILT
- 886, the server's half: the sign-in service's own shortest length stands in `supabase/config.toml`, which is not mine.

## FOR LAUNCH
(row 929, when built)

## ELSEWHERE
- 889: the row says that the Terms must cover accounts made with Discord, Google and the emailed link; the Terms are not mine.

## FOR STRIKING
- 889: each of the two links opens in a new tab, so that nothing typed in the form is lost.
- 901: the line above the words stays in the refusals' register (its guard asks every reason for one); the sign-in does not print it.
- 895: the browser's tab says what the heading says, as its twin's does.

## CHOICES NOT BUILT
- 887: "Create account" could name no network and too many attempts, as "Sign in" does; the row gives one line.

## TESTS RE-AIMED (to the row's line, in the row's commit)
- `signinSheet.test.jsx`, `confirmEmailHeadingContract.test.jsx`, `authPanelSignInErrorWords.test.jsx`, `passwordLength.test.jsx`,
  `setNewPasswordPage.test.jsx`, `forgotPasswordFlow.test.jsx`, `signInNextReason.test.jsx`, `oneList.register.json` (one text),
  `e2e/signin-one-container.spec.js`, `e2e/signin-escape-and-new-password.spec.js`.

## RED ON THE BASE
- `tests/ui/forgotPasswordFlow.test.jsx`, five cases (they looked for words gone since an earlier pass): green now.
- `e2e/signin-one-container.spec.js`: "New password, ready, working" at both widths (it waits for "Working").

## RESUME PLAN
1. Rows 907 to 950, then 951 to 1001, then the looks 1002 to 1009 with one picture a section at 1440 and at 390.
2. `scratch` tools are not kept; the dev server for pictures is the configured one (port 5174, dummy service).
