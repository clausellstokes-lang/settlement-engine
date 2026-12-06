# SECOND PASS: sample 4, Create (rulings/create.md)

The first cut is kept in first-cut/: its pictures, fragments, stylesheet and work/ files.

| Ruling | What was done |
|---|---|
| Accepted items | Left as built. |
| 1. One gold action on the first screen | first-edits.js: the three "Visit <name>" buttons keep their words and take the product's plain face (Button variant secondary: --oc-btn-fill, --oc-btn-ink, --oc-btn-border). "Forge a town" is the only gold action. Gold actions per screen: first visitor 1, first signed in 1, Basic 1, Advanced 1. |
| 2. The "?" mark | The drawing is unchanged. Its glyph colour changes from gold-700 #8C6F32 to gold-800 #6A511F (GOLD_TXT, design/tokens.js:58), in extra.css .cr-q. Contrast: today on CARD #FFFBF5 it is 4.59; on the paper #FBF5E6 it was 4.35; it is now 6.87. |
| 3. NEW words "Leave blank for a random name" | Kept as built and listed for the owner's veto. |
| 4. Retaken on the owner's ground | Basic and Advanced: on the wash (--ground=wash --veil=0.62, outline "create") in the pairs; on the sheet in alt-sheet/ (first screens, both widths). The first screen is not on the wash; it stays a full painting. work/run2.cjs is the grammar's new mount.cjs plus --auth and --mode. |
| 5. "Size" | The field label and the closing list's key are now "Size" (work/gen.cjs). |

Retake at 390 after the grammar's phone wash changed: the painting now spans the head of the page, and the top padding is 12 px. Basic and Advanced were retaken on the wash at 0.62 (pictures and pairs). The second-pass phone pictures are kept in work/cap2/pass2-390/.

Tops on Basic at 390, in CSS px:

| | Today | Second pass | Now |
|---|---|---|---|
| Mode switch | 106 | 173 | 153 |
| Title | 220 | about 249 | 229 |

Pixels off paper: 0 (0 of 97 boxes on Basic, 0 of 121 on Advanced).
