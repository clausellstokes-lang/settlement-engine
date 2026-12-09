# Pricing: the new layout beside today's page (NOT YET LANDED)

These pictures show the Pricing page as it is today beside the new layout that is written but not yet in the product.
The new layout is the saved work `../wip-L.patch`, applied to this branch's tree and built; nothing on the live site has
changed. Each picture is one screen (never the whole page): on the left what a visitor sees today, on the right what they
would see with the new layout. The first picture at each width adds a third screen: the accepted sample, drawn on the same
build, so the sample the owner accepted stands beside what is built. Taken 2026-12-08 from a local production build.

Files ending `1440` show a desk screen 1440 wide; files ending `390` show a phone 390 wide.

| File | What the screen shows |
|---|---|
| `1440-01-top.jpg`, `390-01-top.jpg` | The top of the page, signed out: today, the new layout, the accepted sample |
| `1440-02-signed-in-free.jpg`, `390-02-signed-in-free.jpg` | The top of the page for a member signed in on the free plan |
| `1440-03-price-and-code.jpg`, `390-03-price-and-code.jpg` | The line "The price on this page is the price at checkout..." with the redeem code field opened (a build with accounts switched on) |
| `1440-04-charter.jpg`, `390-04-charter.jpg` | The Founder Charter |
| `1440-05-packs.jpg`, `390-05-packs.jpg` | The credit packs (removed by SITE-PAGE PRICING 6; kept in `c854830fc`) |
| `1440-06-task-menu.jpg`, `390-06-task-menu.jpg` | The Surveyor and its task menu (removed by SITE-PAGE PRICING 6; kept in `c854830fc`) |
| `1440-07-questions.jpg`, `390-07-questions.jpg` | The questions at the foot of the page |

What a visitor would see changed: the page stands on one sheet of paper over the painting instead of boxes and cards; the
two plan cards and the comparison table become one table (each plan's name and price at its head, its button under it,
then each thing the plans include row by row); the line about the price at checkout moves under that table, with the code
field under it; the Founder Charter, the one-time purchases, the credit packs (now a ruled table), the Surveyor with its
task menu, and the questions follow, each under a rule. "MOST POPULAR", the "17% OFF" and "34% OFF" marks and the coloured
boxes are gone.

Not yet as it will land: in these pictures each plan's one line (for example "Generate any size from hamlet to metropolis,
free. See if a campaign takes root.") stands in the table's third row; the chair has ruled that it stands under the plan's
name in the table's head, and the landed page will set it there. These pictures are removed before the lane closes.

## Added 2026-12-08 by SITE-PAGE PRICING 4: the top of the page as it has LANDED

| File | What the screen shows |
|---|---|
| `1440-08-top-landed.jpg`, `390-08-top-landed.jpg` | The top of the page, signed out: on the left today, on the right the page as it is now in the product on this branch |

The earlier pictures showed each plan's one line in the table's third row; on the landed page it stands under the plan's
name in the table's head, above its price (here: "Generate any size from hamlet to metropolis, free. See if a campaign takes
root." under Wanderer). On a phone the Cartographer's line ends with "Under development" on a line of its own.

## Added 2026-12-08 by SITE-PAGE PRICING 5: the plan table, before the words beside after them

| File | What the screen shows |
|---|---|
| `1440-09-plan-table-words.jpg`, `390-09-plan-table-words.jpg` | The plan table whole, from its head to its last row, signed out: on the left the landed page before the words (`cb7c31609`), on the right after them (`44bb96996`) |

What to look for: the head reads Capability / Wanderer / Cartographer, each plan's name once (the second printing above the
tagline is gone); under Subscribe "Billed monthly. Cancel at any time; access continues to the end of the period paid for.";
the Cartographer's kept lines without "30 narrative credits every month, then pay-per-use packs"; "Library saves" 3 /
Unlimited; the AI group's new first row "Narrative credits every month" Not included / 30; "Per task". The table only:
bars fixed to the screen (the phone's tab bar) are hidden for the shot. To keep this page at sixteen pictures, the two
`08-top-landed` pictures are removed here (they stay in `53ffa57dd`); the left half of each new picture is that landed page.

## Added 2026-12-08 by SITE-PAGE PRICING 6: the packs, the task menu and the export row, before the words beside after them

| File | What the screen shows |
|---|---|
| `1440-10-packs-and-export-row.jpg`, `390-10-packs-and-export-row.jpg` | Top: the credit packs' table and the lines under it. Below: the plan table's row "The settlement export bundle". Signed out; on the left the landed page before the words (`cb7c31609`), on the right the page now (`c854830fc`) |
| `1440-11-task-menu.jpg`, `390-11-task-menu.jpg` | The Surveyor's task menu, the same two pages side by side |

What to look for: the packs' table has heads, Pack and Each (the third head, over the buttons, is "Buy", heard by a screen
reader and not printed); directly under the table the new line "A one-time purchase."; in the export bundle row the
Cartographer's cell shows the tick (a screen reader says "Included") where it printed the word "included"; the task menu
has heads Task, Credits, Estimate, and each task's cost stands in two cells ("3" and "≈ $0.60") where it read "3 credits ·
≈ $0.60" in one. Each picture is one element only; bars fixed to the screen are hidden for the shot. To keep this page at
sixteen pictures, the `05-packs` and `06-task-menu` pictures (the layout before it landed) are removed here; they stay in
`c854830fc`.

## Re-taken 2026-12-09 by SITE-PAGE PRICING 8: on the merge of the fourth join, today's page beside the new layout

| File | What the screen shows |
|---|---|
| `1440-01-top.jpg`, `390-01-top.jpg` | The top of the page, signed out: on the left the page as it is today (the fourth join, `cdd43784b`), on the right the new layout on the merge of that join into this branch (`5b3caa7e4`). These replace the earlier top pictures (they stay in `75394d218`). |
| `1440-10-packs.jpg`, `390-10-packs.jpg` | The credit packs, the same two pages side by side, from the heading "Credit packs" down. These replace `10-packs-and-export-row` (it stays in `75394d218`); the export row is unchanged since. |

What to look for: under the packs' table the line "A one-time purchase." is gone (the chair withdrew it: how a thing is
sold is the owner's to write); the first line under the table is again "Credits bought in a pack do not expire...", as on
today's page. Everything from there down stands 28 px higher at 1440 and 29 px higher at 390. The other pictures in this
folder are as earlier seats took them, before the merge.
