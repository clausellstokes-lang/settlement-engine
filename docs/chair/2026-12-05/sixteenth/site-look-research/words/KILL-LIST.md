# The kill list: patterns that would hold the signs at zero

SITE-WORDS 1, 2026-12-06T15:48Z. For a later lint ratchet on the product's PRINTED words (copy files, string literals in components, `title=`, `aria-label`, `alt`, page descriptions). This seat builds no test. Each pattern says what it must not catch. Case is ignored unless said.

## 1. Rule B (how a thing was made): zero, no allow list

| Id | Pattern | Must not catch |
|---|---|---|
| B1 | `\bnot\s+(?:an?\s+)?(?:AI|LLM|chatbot)\b` | "not aired" and the like (the `\b` after AI holds it); a code comment |
| B2 | `\bnot\s+(?:generated|written|painted|made|drawn)\s+by\s+(?:AI|an?\s+(?:model|LLM|machine))\b` | the world's prose ("not written down") |
| B3 | `\bno\s+AI\b(?!\s+(?:call|calls|credit|credits)\b)` | "No AI credits" style lines that state a cost |
| B4 | `\bAI[- ]?(?:generated|authored|art)\b` preceded within 4 words by `not|no|never|nothing` | the third-party notices and the provenance files, which say AI IS used (allow by path: `public/third-party-notices.html`, `scripts/ai-media-provenance.json`) |
| B5 | `\b(?:not\s+prompted|prompting\s+(?:a\s+)?(?:language\s+model|for\s+prose)|natural\s+language\s+prompting)\b` | "if prompted" for a password; "Narrative AI Prompt", the export's name |
| B6 | `\bsimulated,?\s+(?:not|never)\b` | none known |
| B7 | `\bvs\.?\s+ChatGPT\b`; `\bChatGPT\b` outside the model menus | the model names in `src/config/pricing.js` and `src/domain/modelRegistry.js`; `public/robots.txt` |
| B8 | `\bnever\s+appears\b[^.]{0,30}\bauthor\b` | test titles (the scan reads `src`, not `tests`) |

## 2. Rule A (the signs in the words)

| Sign | Pattern | Must not catch |
|---|---|---|
| W1 | `\bnot\s+just\b[^.]{0,40}\bbut\b`; `,\s+not\s+\w+(?:\s+\w+){0,3}[.;]` | a rule of the game ("Strength, not Dexterity"); a limit ("No account needed"); the dossier's generated prose (its own pass) |
| W5 | a sentence of 6 words or fewer that ends a block and repeats a word of 5 letters or more from the block's heading | a block of one sentence |
| W6 | `\b(?:ready\s+to|whether\s+you(?:'|’)re|want\s+(?:full|more)\s+\w+\?)` | a status in the world's prose |
| W7, A13 | `\b(?:a\s+thousand|thousands\s+of|countless|every\s+answer|\d+[kK]?\+)\b` | a counted figure with its source in the same sentence; the generator's prose |
| W8 | `!` in chrome | quoted speech; the dossier |
| W9 | `\b(?:in\s+seconds|(?:with\s+|in\s+)?one\s+click|at\s+your\s+fingertips|brings?\s+\w+\s+to\s+life|before\s+the\s+kettle)\b` | "Roughly 10 to 20 seconds" (a measured figure); the owner's dictated Pricing line (allow by key, `pricing.pageSubtitle`, his) |
| W10 | `\S—\S` and `\s—\s` in chrome | a lone "—" in a table cell meaning none |
| W11 | a heading or button in Title Case (two or more capitalised words not in the names list) | names: the tiers, "Forge", "Realm", "Compendium", "Gallery", "Founders' Hall", "Narrative Layer" |
| W12 | two or more fragments in a row that open `No\b` | one fragment |
| A8 | `\s·\s` between two items of meta; `^\d{1,2}\s*·`; `→\s*$` on a link or button | the footer's link row; a breadcrumb |
| W3 (praise) | `\b(?:finely\s+wrought|steeped\s+in|true\s+to\s+life|browse\s+for\s+inspiration|that\s+matter\b|seamless|effortless|unleash|elevate|robust)\b` | the generator's prose (it has its own list) |
| A12 | `\b(?:great\s+question|I\s+hope\s+this\s+helps|certainly!)` | none |

The baseline today would not be zero. A ratchet of this kind starts at the counts it finds and only shrinks, as the tree's own walkers do.

## 3. What the tree already has

| File | What it does | What it lacks for this |
|---|---|---|
| `scripts/lib/style-law-scan.mjs` with `tests/lint/styleLaw.walker.test.js` and `tests/lint/.style-law-baseline.json` | a phrase list (`PHRASES`: "rather than", "not merely", "the engine" and others), an allow list by copy key (`ALLOW`), a baseline written only by its own door, a test that fails on a rise | none of the W or B patterns above; it is the shape to copy (a phrase list, an allow list by key, a shrink-only baseline) |
| `scripts/lib/news-voice-contract.mjs` with `tests/lint/newsVoiceContract.walker.test.js` and `.news-voice-baseline.json` | holds the news lines to a voice | scoped to news lines |
| `tests/lint/.prose-numerics-baseline.json` | a baseline of figures written in prose | figures only |
| `tests/copy/copy.test.js:114-140` | asserts the OLD claim ("not ai") on purpose | it must be retired with rule B's rows, or it holds the claim in place |
| The study's counter (TELLS-V2 section 2: `notJust`, `stock`, `benefit`, `emDashes`, `noNo`, `midDotMeta`, `numberMarkers`, `roundClaim`, `residue`) | counts every sign above on a rendered page | it lives in the study, not the product tree, and reads pages, not source (PLAUSIBLE: its file is outside this repository) |
| `house/OWN-WORDS.md` (the study) | the generator's own stock list | the generator's prose, outside this pass |
