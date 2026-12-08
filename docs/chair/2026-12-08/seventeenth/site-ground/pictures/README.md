# Terms and Privacy, before and after: pictures for the owner

Each picture is one screen, as a visitor sees it with no account, taken from a local production build. "Before" is the
page as it is today (ef60705866); "After" is the rebuilt page (a9b4c56beb; the lane's tip changes no product file
after it). A wide screen is 1440 by 900; a phone is 390 by 844. At 1440 the two states are separate files; at 390 they
stand side by side in one file, Before on the left. JPEG at quality 70.

| File | What it shows |
|---|---|
| `terms-1440-top-before.jpg`, `terms-1440-top-after.jpg` | The top of the Terms page on a wide screen: the title, the line under it, the "under review" note and the first sections. Before, small sans-serif text runs the full width over the painting, and the note sits in a box with a gold stripe. After, the text is a larger serif in a narrower column on plain paper with the painting fading in at the sides, and the note is plain text with a thin line under it, no box and no stripe. |
| `terms-1440-middle-before.jpg`, `terms-1440-middle-after.jpg` | Further down Terms: "Acceptable use" with its list of four things not to do, then "Your content". After, each section starts under a thin rule. |
| `terms-390-top-before-after.jpg` | The top of Terms on a phone, before beside after. |
| `terms-390-middle-before-after.jpg` | "Acceptable use" and its list on a phone, before beside after. |
| `privacy-1440-top-before.jpg`, `privacy-1440-top-after.jpg` | The top of the Privacy page on a wide screen: the title, the "under review" note, and "What we collect" with its list. |
| `privacy-1440-middle-before.jpg`, `privacy-1440-middle-after.jpg` | Privacy further down: the end of the list in "What we collect", then "What we never collect" under its rule. Privacy's only list is in its first section, where the note's line stands in for the rule, so this screen shows the list's end above the next rule. |
| `privacy-390-top-before-after.jpg` | The top of Privacy on a phone, before beside after. |
| `privacy-390-middle-before-after.jpg` | The same place in Privacy on a phone, before beside after. |
| `refunds-1440-after.jpg`, `refunds-390-after.jpg` | The `/refunds` address on the rebuilt page: it opens Terms with the refunds section's heading just under the header bar (wide screen and phone). |

No word changes between Before and After: the printed text of each page has the same fingerprint on both builds.

THE PICTURES ARE NO LONGER ON THE BRANCH (the release line does not carry pictures). They were added by commit
5455f30c520208a250f5429571fc05b42336874f and removed in the next commit that touches this folder. To see one:
`git show 5455f30c52:docs/chair/2026-12-08/seventeenth/site-ground/pictures/<file> > <file>`, or all of them:
`git restore --source 5455f30c52 --worktree -- docs/chair/2026-12-08/seventeenth/site-ground/pictures/` in a scratch checkout.

## The second set: Terms with no rule between sections (the chair's ruling (a), commit 5ba921e2ce)

The first set above shows a thin rule over each section; those rules are gone. On Terms and Privacy a section is
now parted from the one before by space alone, as in the sample the owner accepted; the line under the "under review"
note stays.

| File | What it shows |
|---|---|
| `terms-1440-top-after-norule.jpg` | The top of Terms on a wide screen, rebuilt: the note's line, then the sections with space between them and no rule. |
| `terms-1440-middle-after-norule.jpg` | "Acceptable use" and its list, then "Your content" and "Subscriptions and purchases", parted by space alone. |
| `terms-390-top-before-after-norule.jpg` | The top of Terms on a phone, today beside rebuilt. |
| `terms-390-middle-before-after-norule.jpg` | "Acceptable use" and its list on a phone, today beside rebuilt. |

THE SECOND SET IS NO LONGER ON THE BRANCH EITHER (SITE-GROUND 4's unit 0). It can be read at commit
5d1182b007449ece (`git show 5d1182b007:docs/chair/2026-12-08/seventeenth/site-ground/pictures/<file> > <file>`); the first
set at 5455f30c52, as above.
