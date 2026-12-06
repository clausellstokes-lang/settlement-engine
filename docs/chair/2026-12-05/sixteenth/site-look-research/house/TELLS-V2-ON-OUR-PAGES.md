# Our own pages measured by TELLS version 2

Measured 2026-12-06 by the TELLS-V2 pass. Every figure below comes from `house/tells-v2.jsonl`, written by `house/scripts/cap-v2.cjs` and turned into this file and `house/tells-v2.tsv` by `house/scripts/build-tells-v2.py`.

## Method

The two built copies were served as `house/MEASURES.md` says: `vite preview` of `house/dist` on port 4180 and of `house/dist-configured` on port 4181, both started from the read-only checkout `/home/user/wt/third-join`. `cap-v2.cjs` is `cap.cjs` in its TELLS mode with three changes: it runs the version 1 counter (`tools/tells-v1.cjs`) and the version 2 counter (`tools/tells.cjs`) one after the other on the same loaded page, it writes only `house/tells-v2.jsonl`, and it never rewrites the seed file. Everything else is as before: the same specs (`house/scripts/specs.json`), the mock sign-in seam, the seeded storage state (`house/scripts/seed-storage.json`), the stubbed data layer on the configured copy, the same actions and waits, every request to another host refused. Row 08 (the dossier) stays out of the census, as in version 1.

So the v1 and v2 columns below are the two counters on one and the same page state. The stored version 1 census (`house/tells.jsonl`, taken earlier the same day) is compared in the last section.

The candidate totals: v1 is the sum `house/scripts/build-tells-tsv.py` used (`GROUPS_V1` in the counter); v2 is the `tell` group of the version 2 counter. House law and quality faults are counted apart and are not in the v2 total.

A cell reads "house law", "quality", "see A1", "see A3" or "weak alone" where version 2 no longer counts that sign as a tell; "none" where version 1 had no such sign.

## Coverage

Manifest rows: 104. Row 08 is context only and is not scored. Rows to measure: 103. Measured: 103.
Every row was reproduced at every width it has (row 50 exists at 1440 only, as in the manifest).

## Each sign over all pages

Sum over every measured capture (both widths).

| sign | v1 | v2 | what changed |
|---|---|---|---|
| D1 rounded cards | 70 | 70 | same rule |
| D2 shadows | 135 | 135 | same rule |
| D3 gradients | 446 | 446 | same rule |
| D4 pills | 100 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 277 | house law | retired as a sign; counted under house law |
| D6 left stripes | 113 | 113 | same rule |
| D7 bars | 20 | see A3 | merged into A3, big-number rows |
| D8 glyphs and emoji | 20 | 0 | glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart |
| D9 nesting | 89 | 89 | same rule |
| D11 caps labels | 1478 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 55 | 55 | same rule |
| D14 low contrast | 1008 | 109 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 122 | quality | moved to the quality list |
| D16 no name | 0 | quality | moved to the quality list |
| D17 glass | 6 | 6 | same rule |
| W1 not just | 152 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 144 | 65 | lowercase items only, chrome text only |
| W3 stock words | 26 | 2 | split into model words and sales jargon; bare fiction words dropped |
| W4 signposts | 10 | 0 | narrowed; "here is" alone passes |
| W5 closers | 0 | 0 | narrowed; "ultimately", "in other words" dropped |
| W6 whether, ready to | 0 | 0 | narrowed; "no matter how" dropped |
| W7 fog counts | 0 | 0 | narrowed; "hundreds of" and "thousands of" alone pass |
| W8 cheerful machine | 0 | 0 | same rule |
| W9 benefit talk | 14 | 10 | narrowed; "helps you", "lets you", "designed to", "to life" alone pass |
| W10 long dashes | 13 | weak alone | demoted: out of the total; reported per 1,000 words |
| W11 Title Case | 71 | 71 | chrome only |
| W12 No X. No Y. | 0 | 0 | same rule |
| A1 eyebrow | none | 24 | added |
| A2 icon above heading | none | 2 | added |
| A3 big numbers | none | 2 | added |
| A4 default face | none | 0 | added |
| A5 violet, glow | none | 26 | added |
| A6 accented word | none | 6 | added |
| A7 reveal on scroll | none | 8 | added |
| A8 template chrome | none | 27 | added |
| A9 generic CTA | none | 0 | added |
| A10 echoed heading | none | 73 | added |
| A11 significance | none | 0 | added |
| A12 chat residue | none | 0 | added |
| A13 round claims | none | 10 | added |
| A14 stock names | none | 0 | added |
| A15 every button primary | none | 1 | added |
| A16 bold labels | none | 0 | added |
| total | 4369 | 1350 | v2 house law apart: 377; quality apart: 1130 |

## The ten pages with the most candidates

By the version 2 total, both widths as separate captures.

| capture | route | state | v2 | v1 | largest v2 signs |
|---|---|---|---|---|---|
| 49-house-home-1440.png | /home | landing mid-journey (scroll-drawn plates) | 53 | 136 | D2 18, D1 16, D3 6, D13 3 |
| 35-house-help-390.png | /about/guide | Practical Guide | 52 | 116 | D6 13, W11 10, A8 7, D3 5 |
| 35-house-help-1440.png | /about/guide | Practical Guide | 51 | 105 | D6 13, W11 10, A8 7, D3 5 |
| 01-house-home-1440.png | /home | Welcome landing, anon | 49 | 132 | D1 16, D2 16, D3 6, D13 3 |
| 02-house-home-1440.png | /home | landing as a returning free account (mock free account) | 49 | 131 | D1 16, D2 16, D3 6, D13 3 |
| 18-house-pricing-390.png | /pricing | Pricing | 41 | 60 | D3 18, D13 7, A5 4, A10 4 |
| 18-house-pricing-1440.png | /pricing | Pricing | 40 | 49 | D3 18, D13 7, A5 4, A10 4 |
| 52-house-share-390.png | /gallery/dunham | public dossier frame (configured copy, stubbed); Supabase answers stubbed by my script | 37 | 76 | D9 12, D6 11, D3 7, D2 2 |
| 52-house-share-1440.png | /gallery/dunham | public dossier frame (configured copy, stubbed); Supabase answers stubbed by my script | 35 | 62 | D9 12, D6 10, D3 9, A7 2 |
| 53-house-share-390.png | /gallery/party-dunham | party link frame (configured copy, stubbed); Supabase answers stubbed by my script | 35 | 68 | D9 12, D6 11, D3 7, A7 2 |

By the version 1 total on the same page states, for comparison:

| capture | v1 | v2 |
|---|---|---|
| 13-house-reference-1440.png | 540 | 4 |
| 13-house-reference-390.png | 520 | 5 |
| 49-house-home-1440.png | 136 | 53 |
| 01-house-home-1440.png | 132 | 49 |
| 02-house-home-1440.png | 131 | 49 |
| 32-house-account-1440.png | 122 | 6 |
| 35-house-help-390.png | 116 | 52 |
| 35-house-help-1440.png | 105 | 51 |
| 52-house-share-390.png | 76 | 37 |
| 06-house-creator-390.png | 70 | 19 |

## Page by page

One table per manifest row. Only signs with a count at some width are shown. Where a word sign moved, up to two sentences that version 1 counted and version 2 does not are quoted from the counter hits (the hits are capped at six per field, so the list is a sample).

### 01 / (Welcome landing, anon)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 16 | 16 | 0 | 0 | did not move |
| D2 shadows | 16 | 16 | 1 | 1 | did not move |
| D3 gradients | 6 | 6 | 3 | 3 | did not move |
| D4 pills | 6 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 6 | house law | 0 | house law | retired as a sign; counted under house law |
| D9 nesting | 1 | 1 | 0 | 0 | did not move |
| D11 caps labels | 38 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 3 | 3 | 0 | 0 | did not move |
| D14 low contrast | 32 | 2 | 1 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 2 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 3 | 2 | 0 | 0 | lowercase items only, chrome text only |
| W3 stock words | 2 | 0 | 0 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 0 | 0 | did not move |
| A5 violet, glow | none | 1 | none | 0 | added |
| A10 echoed heading | none | 1 | none | 0 | added |
| total | 132 | 49 | 12 | 5 | |

- W2 triads, 1440: no longer counted: "Open the Advanced panel and set terrain, age, wealth and trouble yourself."
- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed." / "A free account unlocks every size with full settlement customization, a Library with up to 3 saves, and sharin"

E marks from the version 1 census: E3. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 02 /home (landing as a returning free account)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 16 | 16 | 0 | 0 | did not move |
| D2 shadows | 16 | 16 | 1 | 1 | did not move |
| D3 gradients | 6 | 6 | 3 | 3 | did not move |
| D4 pills | 6 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 6 | house law | 0 | house law | retired as a sign; counted under house law |
| D9 nesting | 1 | 1 | 0 | 0 | did not move |
| D11 caps labels | 37 | see A1 | 5 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 3 | 3 | 0 | 0 | did not move |
| D14 low contrast | 32 | 2 | 1 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 2 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 3 | 2 | 0 | 0 | lowercase items only, chrome text only |
| W3 stock words | 2 | 0 | 0 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 0 | 0 | did not move |
| A5 violet, glow | none | 1 | none | 0 | added |
| A10 echoed heading | none | 1 | none | 0 | added |
| total | 131 | 49 | 11 | 5 | |

- W2 triads, 1440: no longer counted: "Open the Advanced panel and set terrain, age, wealth and trouble yourself."
- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed." / "A free account unlocks every size with full settlement customization, a Library with up to 3 saves, and sharin"

E marks from the version 1 census: E3. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 03 /create (Create first screen, anon)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 13 | 1 | 13 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 1 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A6 accented word | none | 1 | none | 1 | added |
| A8 template chrome | none | 1 | none | 1 | added |
| total | 23 | 8 | 29 | 9 | |

- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."
- W3 stock words, 390: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."

E marks from the version 1 census: E2. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 04 /create (Create, mode picker, free)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 0 | see A1 | 5 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 15 | 1 | 15 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 1 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A13 round claims | none | 1 | none | 1 | added |
| total | 24 | 7 | 30 | 8 | |

- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."
- W3 stock words, 390: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 05 /create (Create, Basic configuration)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 0 | 0 | 1 | 1 | did not move |
| D2 shadows | 2 | 2 | 3 | 3 | did not move |
| D3 gradients | 2 | 2 | 3 | 3 | did not move |
| D4 pills | 2 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 4 | house law | 4 | house law | retired as a sign; counted under house law |
| D11 caps labels | 17 | see A1 | 22 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 1 | 1 | did not move |
| D14 low contrast | 3 | 1 | 3 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 17 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 3 | 3 | 3 | 3 | did not move |
| W11 Title Case | 3 | 3 | 3 | 3 | did not move |
| A1 eyebrow | none | 1 | none | 1 | added |
| A13 round claims | none | 1 | none | 1 | added |
| total | 38 | 14 | 61 | 17 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 06 /create (Create, Advanced configuration)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 0 | 0 | 1 | 1 | did not move |
| D2 shadows | 2 | 2 | 3 | 3 | did not move |
| D3 gradients | 4 | 4 | 3 | 3 | did not move |
| D4 pills | 2 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 6 | house law | 5 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 0 | 0 | did not move |
| D11 caps labels | 23 | see A1 | 23 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 2 | 2 | 1 | 1 | did not move |
| D14 low contrast | 10 | 1 | 9 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 17 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 3 | 3 | 4 | 4 | did not move |
| W11 Title Case | 4 | 4 | 3 | 3 | did not move |
| A1 eyebrow | none | 1 | none | 1 | added |
| A5 violet, glow | none | 1 | none | 0 | added |
| A10 echoed heading | none | 0 | none | 1 | added |
| A13 round claims | none | 1 | none | 1 | added |
| total | 58 | 20 | 70 | 19 | |

E marks from the version 1 census: E7. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 07 /create (loading journey during generation)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D7 bars | 1 | see A3 | 1 | see A3 | merged into A3, big-number rows |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 2 | 2 | did not move |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 9 | 5 | 17 | 8 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 09 /settlements (Library with one saved settlement)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 5 | 5 | 5 | 5 | did not move |
| D5 tinted callouts | 4 | house law | 5 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 1 | 1 | did not move |
| D7 bars | 2 | see A3 | 2 | see A3 | merged into A3, big-number rows |
| D11 caps labels | 7 | see A1 | 10 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 1 | 1 | did not move |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 2 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 1 | 1 | 1 | did not move |
| A2 icon above heading | none | 1 | none | 1 | added |
| A5 violet, glow | none | 1 | none | 1 | added |
| total | 23 | 11 | 30 | 12 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 10 /settlements (Library, anon (empty / sample))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 1 | 1 | 1 | 1 | did not move |
| D2 shadows | 1 | 1 | 2 | 2 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D4 pills | 3 | house law | 3 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 3 | house law | 3 | house law | retired as a sign; counted under house law |
| D6 left stripes | 3 | 3 | 3 | 3 | did not move |
| D11 caps labels | 16 | see A1 | 21 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 5 | 1 | 5 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| total | 37 | 10 | 44 | 11 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 11 /realm (Realm; at 390 the phone notice)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 2 | 2 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 7 | house law | 1 | house law | retired as a sign; counted under house law |
| D8 glyphs and emoji | 2 | 0 | 0 | 0 | glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart |
| D9 nesting | 1 | 1 | 0 | 0 | did not move |
| D11 caps labels | 2 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 4 | 2 | 1 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D17 glass | 1 | 1 | 0 | 0 | did not move |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 23 | 9 | 13 | 5 | |

E marks from the version 1 census: E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 12 /compendium (Compendium overview)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 5 | 5 | 5 | 5 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D9 nesting | 12 | 12 | 0 | 0 | did not move |
| D11 caps labels | 12 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 1 | 1 | did not move |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 34 | 19 | 19 | 8 | |

E marks from the version 1 census: E2. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 13 /compendium/institutions (Compendium section page)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 334 | see A1 | 339 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 171 | 1 | 171 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 29 | 0 | 2 | 0 | lowercase items only, chrome text only |
| total | 540 | 4 | 520 | 5 | |

- W2 triads, 1440: no longer counted: "A shared underground store for grain, roots, and preserved food." / "Nets, traps, and drying racks, kept by the households that fish the water."
- W2 triads, 390: no longer counted: "A shared underground store for grain, roots, and preserved food." / "Nets, traps, and drying racks, kept by the households that fish the water."

E marks from the version 1 census: E2. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: lists of real goods and works in entries (real lists).

### 14 /compendium/tier-village (Compendium entry page)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 10 | 1 | 10 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 2 | 0 | 2 | 0 | lowercase items only, chrome text only |
| W3 stock words | 1 | 0 | 1 | 0 | split into model words and sales jargon; bare fiction words dropped |
| A13 round claims | none | 1 | none | 1 | added |
| total | 21 | 5 | 28 | 6 | |

- W2 triads, 1440: no longer counted: "Mills, ferries, and cheap bulk trade, and floods are its calamity." / "Fishing, ports, and maritime trade, and storms are its calamity."
- W2 triads, 390: no longer counted: "Mills, ferries, and cheap bulk trade, and floods are its calamity." / "Fishing, ports, and maritime trade, and storms are its calamity."
- W3 stock words, 1440: no longer counted: "Walls and garrison are elevated; raids and patrols are routine."
- W3 stock words, 390: no longer counted: "Walls and garrison are elevated; raids and patrols are routine."

E marks from the version 1 census: E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: real lists of trades; stock "elevated" means raised walls, not hype.

### 15 /compendium/custom (Custom content, upsell gate, anon)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 6 | 6 | 3 | 3 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 0 | 0 | did not move |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A5 violet, glow | none | 1 | none | 0 | added |
| A10 echoed heading | none | 0 | none | 1 | added |
| total | 14 | 10 | 17 | 7 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); headingsTitleCase "My Custom Content" is a tile name.

### 16 /compendium/custom (Content studio, paid)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 5 | 5 | 3 | 3 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 5 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 0 | 0 | did not move |
| D14 low contrast | 2 | 1 | 1 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 0 | 0 | 0 | lowercase items only, chrome text only |
| W11 Title Case | 2 | 2 | 1 | 1 | did not move |
| A5 violet, glow | none | 1 | none | 0 | added |
| A8 template chrome | none | 1 | none | 0 | added |
| A10 echoed heading | none | 0 | none | 1 | added |
| total | 19 | 11 | 16 | 7 | |

- W2 triads, 1440: no longer counted: "Deities, traditions, and powers."

E marks from the version 1 census: E7. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); headingsTitleCase "My Custom Content" is a tile name.

### 17 /gallery (Gallery list (local data: empty))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 0 | 0 | 1 | 1 | did not move |
| D2 shadows | 2 | 2 | 3 | 3 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D4 pills | 1 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 8 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 0 | 0 | split into model words and sales jargon; bare fiction words dropped |
| A15 every button primary | none | 1 | none | 0 | added |
| total | 19 | 7 | 18 | 8 | |

- W3 stock words, 1440: no longer counted: "Curated only"

E marks from the version 1 census: E6,E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); stock "Curated only" is a filter name.

### 18 /pricing (Pricing)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 18 | 18 | 18 | 18 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 14 | see A1 | 19 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 7 | 7 | 7 | 7 | did not move |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 5 | quality | moved to the quality list |
| W1 not just | 2 | 0 | 2 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 0 | 1 | 0 | lowercase items only, chrome text only |
| W9 benefit talk | 2 | 2 | 2 | 2 | did not move |
| W11 Title Case | 2 | 2 | 2 | 2 | did not move |
| A3 big numbers | none | 1 | none | 1 | added |
| A5 violet, glow | none | 4 | none | 4 | added |
| A8 template chrome | none | 1 | none | 1 | added |
| A10 echoed heading | none | 4 | none | 4 | added |
| total | 49 | 40 | 60 | 41 | |

- W2 triads, 1440: no longer counted: "Custom gods, guilds, and goods	Not included	Included"
- W2 triads, 390: no longer counted: "Custom gods, guilds, and goods	Not included	Included"

E marks from the version 1 census: E2. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 20 /checkout/success (Checkout success (no session id))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D8 glyphs and emoji | 1 | 0 | 1 | 0 | glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 8 | 4 | 15 | 5 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 21 /create (Auth modal)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 5 | 5 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 1 | 1 | did not move |
| D14 low contrast | 17 | 1 | 17 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 1 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A6 accented word | none | 1 | none | 1 | added |
| A8 template chrome | none | 1 | none | 1 | added |
| total | 29 | 9 | 37 | 11 | |

- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."
- W3 stock words, 390: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 22 /signin (Sign-in page)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 3 | 1 | 3 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 4 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 11 | 5 | 21 | 6 | |

E marks from the version 1 census: E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 23 /register (Register page)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 2 | 1 | 2 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 9 | 5 | 16 | 6 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 24 /reset-password (Reset password)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 2 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| A10 echoed heading | none | 1 | none | 1 | added |
| total | 8 | 6 | 16 | 7 | |

E marks from the version 1 census: E9. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 25 /verify-email (Verify email)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 1 | 1 | did not move |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 9 | 6 | 16 | 7 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 26 /confirm-email (Email confirmed)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 1 | 1 | did not move |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 9 | 6 | 16 | 7 | |

E marks from the version 1 census: E6,E9. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 27 /set-new-password (Set new password (no recovery token))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 2 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 8 | 5 | 16 | 6 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 28 /create (Account menu open)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 6 | 6 | 6 | 6 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 0 | see A1 | 5 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 1 | 1 | did not move |
| D14 low contrast | 15 | 1 | 15 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 1 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A5 violet, glow | none | 1 | none | 1 | added |
| A13 round claims | none | 1 | none | 1 | added |
| total | 27 | 11 | 33 | 12 | |

- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."
- W3 stock words, 390: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."

E marks from the version 1 census: E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 29 /account (Account page, profile)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 1 | 1 | 1 | 1 | did not move |
| D2 shadows | 3 | 3 | 4 | 4 | did not move |
| D3 gradients | 6 | 6 | 7 | 7 | did not move |
| D4 pills | 1 | house law | 1 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 1 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 4 | 1 | 10 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 0 | 1 | 0 | lowercase items only, chrome text only |
| total | 19 | 11 | 34 | 13 | |

- W2 triads, 1440: no longer counted: "PNG, JPEG, or WebP, at least 128 pixels square."
- W2 triads, 390: no longer counted: "PNG, JPEG, or WebP, at least 128 pixels square."

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: file formats (real list).

### 30 /account?section=data (Account data + privacy settings)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 1 | 1 | 1 | 1 | did not move |
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 5 | 5 | did not move |
| D4 pills | 8 | house law | 8 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 1 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 2 | 1 | 8 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 4 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 3 | 1 | 3 | 1 | lowercase items only, chrome text only |
| total | 20 | 6 | 39 | 9 | |

- W2 triads, 1440: no longer counted: "Never your names, prose, or secrets." / "Aggregate-only and never tied to you: no names, prose, seeds, or campaign content."
- W2 triads, 390: no longer counted: "Never your names, prose, or secrets." / "Aggregate-only and never tied to you: no names, prose, seeds, or campaign content."

E marks from the version 1 census: E7. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: real lists of data kinds.

### 31 /account?section=subscription (Account subscription, paid)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 3 | 3 | 3 | 3 | did not move |
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 12 | 12 | 13 | 13 | did not move |
| D5 tinted callouts | 8 | house law | 9 | house law | retired as a sign; counted under house law |
| D9 nesting | 1 | 1 | 1 | 1 | did not move |
| D11 caps labels | 7 | see A1 | 12 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 4 | 4 | 4 | 4 | did not move |
| D14 low contrast | 7 | 2 | 14 | 2 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 4 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| A5 violet, glow | none | 4 | none | 4 | added |
| total | 43 | 26 | 62 | 28 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 32 /admin (Admin panel, staff)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 1 | 1 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D4 pills | 1 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 12 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 18 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 72 | 1 | 1 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 1 | 1 | 1 | did not move |
| W10 long dashes | 13 | weak alone | 0 | weak alone | demoted: out of the total; reported per 1,000 words |
| A10 echoed heading | none | 0 | none | 1 | added |
| total | 122 | 6 | 14 | 7 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: real list of admin duties.

### 33 /admin (Staff-only refusal)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 7 | 4 | 13 | 5 | |

E marks from the version 1 census: E6,E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 34 /about/what-this-is (About: What this Is)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 7 | house law | 7 | house law | retired as a sign; counted under house law |
| D6 left stripes | 13 | 13 | 13 | 13 | did not move |
| D8 glyphs and emoji | 6 | 0 | 6 | 0 | glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart |
| D11 caps labels | 17 | see A1 | 22 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 4 | 1 | 4 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 9 | 0 | 9 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 2 | 1 | 2 | 1 | lowercase items only, chrome text only |
| W4 signposts | 2 | 0 | 2 | 0 | narrowed; "here is" alone passes |
| W9 benefit talk | 1 | 1 | 1 | 1 | did not move |
| A1 eyebrow | none | 6 | none | 6 | added |
| A10 echoed heading | none | 7 | none | 7 | added |
| total | 64 | 32 | 70 | 33 | |

- W1 not just, 1440: no longer counted: "A high-magic town doesn’t only gain arcane institutions; magic also buffers against material shortfall. Arcane" / "Two stresses together make a third, named thing. Famine in a politically fractured town isn’t only scarcity. I"
- W1 not just, 390: no longer counted: "A high-magic town doesn’t only gain arcane institutions; magic also buffers against material shortfall. Arcane" / "Two stresses together make a third, named thing. Famine in a politically fractured town isn’t only scarcity. I"
- W2 triads, 1440: no longer counted: "Each one is a node in your world, tied to everything around it by trade, politics, and old grievances."
- W2 triads, 390: no longer counted: "Each one is a node in your world, tied to everything around it by trade, politics, and old grievances."
- W4 signposts, 1440: no longer counted: "And no settlement here is an island." / "A city here is quarter after quarter of working houses, the mill, the forge, the church, the watch, and each h"
- W4 signposts, 390: no longer counted: "And no settlement here is an island." / "A city here is quarter after quarter of working houses, the mill, the forge, the church, the watch, and each h"

E marks from the version 1 census: E2. Struck then: none.

### 35 /about/guide (Practical Guide)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 5 | 5 | 5 | 5 | did not move |
| D4 pills | 25 | house law | 25 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 7 | house law | 7 | house law | retired as a sign; counted under house law |
| D6 left stripes | 13 | 13 | 13 | 13 | did not move |
| D11 caps labels | 17 | see A1 | 22 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 5 | quality | moved to the quality list |
| W1 not just | 7 | 0 | 7 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 14 | 5 | 14 | 5 | lowercase items only, chrome text only |
| W3 stock words | 2 | 0 | 2 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W4 signposts | 1 | 0 | 1 | 0 | narrowed; "here is" alone passes |
| W9 benefit talk | 3 | 2 | 3 | 2 | narrowed; "helps you", "lets you", "designed to", "to life" alone pass |
| W11 Title Case | 10 | 10 | 10 | 10 | did not move |
| A1 eyebrow | none | 3 | none | 3 | added |
| A8 template chrome | none | 7 | none | 7 | added |
| A10 echoed heading | none | 5 | none | 5 | added |
| total | 105 | 51 | 116 | 52 | |

- W1 not just, 1440: no longer counted: "Most generators roll on a table. This one keeps a world. Every institution, every guarded secret, every power’" / "Multiple stresses compound. Famine + Political Fracture means food distribution is contested by powers, not ju"
- W1 not just, 390: no longer counted: "Most generators roll on a table. This one keeps a world. Every institution, every guarded secret, every power’" / "Multiple stresses compound. Famine + Political Fracture means food distribution is contested by powers, not ju"
- W2 triads, 1440: no longer counted: "Forests, mountains, and coastlines affect what resources appear and which supply chains are viable." / "If you need Remove Curse, Healing, or any institutional service, search for it in the Compendium → Institution"
- W2 triads, 390: no longer counted: "Forests, mountains, and coastlines affect what resources appear and which supply chains are viable." / "If you need Remove Curse, Healing, or any institutional service, search for it in the Compendium → Institution"
- W3 stock words, 1440: no longer counted: "See what the Realm unlocks" / "Tiers & RoutesSize tiers, trade routes, and what each unlocks."
- W3 stock words, 390: no longer counted: "See what the Realm unlocks" / "Tiers & RoutesSize tiers, trade routes, and what each unlocks."
- W4 signposts, 1440: no longer counted: "Nothing here is decoration."
- W4 signposts, 390: no longer counted: "Nothing here is decoration."
- W9 benefit talk, 1440: no longer counted: "Edit Names (Cartographer) lets you rename any NPC or power."
- W9 benefit talk, 390: no longer counted: "Edit Names (Cartographer) lets you rename any NPC or power."

E marks from the version 1 census: E3. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 36 /founders (Founders' Hall)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 3 | see A1 | 8 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 1 | 1 | 1 | did not move |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A10 echoed heading | none | 1 | none | 1 | added |
| total | 11 | 7 | 18 | 8 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); headingsTitleCase: "The Founders' Hall" is a name.

### 37 /first-hundred (First Hundred)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 2 | 1 | 2 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W4 signposts | 1 | 0 | 1 | 0 | narrowed; "here is" alone passes |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| total | 11 | 5 | 17 | 6 | |

- W4 signposts, 1440: no longer counted: "A place here is a thank-you, nothing more."
- W4 signposts, 390: no longer counted: "A place here is a thank-you, nothing more."

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); headingsTitleCase: a name.

### 38 /roadmap (Roadmap)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 9 | see A1 | 14 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 3 | 1 | 3 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 17 | 4 | 23 | 5 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 39 /terms (Terms)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 1 | 1 | did not move |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 3 | 0 | 3 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 6 | 4 | 6 | 4 | lowercase items only, chrome text only |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A10 echoed heading | none | 5 | none | 5 | added |
| total | 18 | 15 | 24 | 16 | |

- W2 triads, 1440: no longer counted: "We may place service communications in the Messages section of your account and send them to your account emai" / "We may add, change, or remove features, and we may update these terms as the product evolves."
- W2 triads, 390: no longer counted: "We may place service communications in the Messages section of your account and send them to your account emai" / "We may add, change, or remove features, and we may update these terms as the product evolves."

E marks from the version 1 census: E9. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: legal enumerations; headingsTitleCase "Terms of Service" is a name.

### 40 /privacy (Privacy policy)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 1 | 1 | did not move |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 3 | 0 | 3 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 4 | 4 | 4 | 4 | did not move |
| A10 echoed heading | none | 5 | none | 5 | added |
| total | 15 | 14 | 21 | 15 | |

E marks from the version 1 census: E9. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: legal enumerations.

### 41 /covenant (Portability Covenant)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 1 | 1 | 1 | did not move |
| W4 signposts | 1 | 0 | 1 | 0 | narrowed; "here is" alone passes |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| total | 11 | 6 | 17 | 7 | |

- W4 signposts, 1440: no longer counted: "A world you build here is yours to keep, to carry, and to leave with."
- W4 signposts, 390: no longer counted: "A world you build here is yours to keep, to carry, and to leave with."

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); headingsTitleCase: a name.

### 42 /bounty (Contradiction Bounty)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| total | 9 | 5 | 15 | 6 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); headingsTitleCase: a name.

### 43 /screen (DM Screen)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 1 | 1 | 2 | 2 | did not move |
| D2 shadows | 2 | 2 | 3 | 3 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D4 pills | 1 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 2 | 1 | 2 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| A1 eyebrow | none | 1 | none | 1 | added |
| total | 13 | 8 | 19 | 10 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 44 /no-such-page (Not-found notice)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 4 | 4 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 13 | 1 | 13 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 1 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A6 accented word | none | 1 | none | 1 | added |
| A8 template chrome | none | 1 | none | 1 | added |
| total | 23 | 8 | 29 | 9 | |

- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."
- W3 stock words, 390: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed."

E marks from the version 1 census: E6,E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 45 /compendium (Command palette)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 5 | 5 | did not move |
| D5 tinted callouts | 3 | house law | 3 | house law | retired as a sign; counted under house law |
| D9 nesting | 12 | 12 | 0 | 0 | did not move |
| D11 caps labels | 21 | see A1 | 16 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 2 | 2 | 2 | 2 | did not move |
| D14 low contrast | 10 | 1 | 10 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| total | 54 | 20 | 40 | 10 | |

E marks from the version 1 census: E11. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 46 /compendium (Feedback widget open)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 4 | 4 | 5 | 5 | did not move |
| D5 tinted callouts | 2 | house law | 2 | house law | retired as a sign; counted under house law |
| D9 nesting | 12 | 12 | 0 | 0 | did not move |
| D11 caps labels | 12 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 1 | 1 | 1 | 1 | did not move |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D15 small targets | 0 | quality | 1 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 1 | 1 | 1 | did not move |
| total | 34 | 19 | 20 | 9 | |

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 47 /terms (Footer (page end))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 1 | 1 | 2 | 2 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D6 left stripes | 1 | 1 | 1 | 1 | did not move |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 1 | 1 | 1 | 1 | did not move |
| D17 glass | 1 | 1 | 1 | 1 | did not move |
| W1 not just | 3 | 0 | 3 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 6 | 4 | 6 | 4 | lowercase items only, chrome text only |
| W11 Title Case | 1 | 1 | 1 | 1 | did not move |
| A10 echoed heading | none | 5 | none | 5 | added |
| total | 20 | 17 | 26 | 18 | |

- W2 triads, 1440: no longer counted: "We may place service communications in the Messages section of your account and send them to your account emai" / "We may add, change, or remove features, and we may update these terms as the product evolves."
- W2 triads, 390: no longer counted: "We may place service communications in the Messages section of your account and send them to your account emai" / "We may add, change, or remove features, and we may update these terms as the product evolves."

E marks from the version 1 census: none. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); triadWords: legal enumerations; headingsTitleCase "Terms of Service" is a name.

### 48 /pricing (Route chunk fails: error boundary)

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 1 | 1 | 1 | 1 | did not move |
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 2 | 1 | 2 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 9 | 5 | 15 | 6 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 49 /home (landing mid-journey (scroll-drawn plates))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 16 | 16 | 0 | 0 | did not move |
| D2 shadows | 18 | 18 | 1 | 1 | did not move |
| D3 gradients | 6 | 6 | 3 | 3 | did not move |
| D4 pills | 6 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 6 | house law | 0 | house law | retired as a sign; counted under house law |
| D9 nesting | 1 | 1 | 0 | 0 | did not move |
| D11 caps labels | 38 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D13 motion | 3 | 3 | 0 | 0 | did not move |
| D14 low contrast | 32 | 2 | 1 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D17 glass | 2 | 2 | 0 | 0 | did not move |
| W1 not just | 2 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 3 | 2 | 0 | 0 | lowercase items only, chrome text only |
| W3 stock words | 2 | 0 | 0 | 0 | split into model words and sales jargon; bare fiction words dropped |
| W11 Title Case | 1 | 1 | 0 | 0 | did not move |
| A5 violet, glow | none | 1 | none | 0 | added |
| A10 echoed heading | none | 1 | none | 0 | added |
| total | 136 | 53 | 12 | 5 | |

- W2 triads, 1440: no longer counted: "Open the Advanced panel and set terrain, age, wealth and trouble yourself."
- W3 stock words, 1440: no longer counted: "Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed." / "A free account unlocks every size with full settlement customization, a Library with up to 3 saves, and sharin"

E marks from the version 1 census: E3. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 50 /create (stale-deploy notice (chunk fails + newer entry served, work on screen))

| sign | 1440 v1 | 1440 v2 | moved because |
|---|---|---|---|
| D1 rounded cards | 1 | 1 | did not move |
| D3 gradients | 2 | 2 | did not move |
| D5 tinted callouts | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 1 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 2 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| W1 not just | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 8 | 4 | |

E marks from the version 1 census: E6. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 51 /gallery (gallery list with stubbed listings (configured copy))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D1 rounded cards | 0 | 0 | 1 | 1 | did not move |
| D2 shadows | 2 | 2 | 3 | 3 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D4 pills | 1 | house law | 0 | house law | retired as a sign (no source names it); counted under house law |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 8 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 25 | 1 | 25 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 12 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W3 stock words | 1 | 0 | 0 | 0 | split into model words and sales jargon; bare fiction words dropped |
| total | 42 | 6 | 53 | 8 | |

- W3 stock words, 1440: no longer counted: "Curated only"

E marks from the version 1 census: E2,E9. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); stock "Curated only" is a filter name.

### 52 /gallery/dunham (public dossier frame (configured copy, stubbed))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 2 | 2 | did not move |
| D3 gradients | 9 | 9 | 7 | 7 | did not move |
| D5 tinted callouts | 9 | house law | 12 | house law | retired as a sign; counted under house law |
| D6 left stripes | 10 | 10 | 11 | 11 | did not move |
| D7 bars | 4 | see A3 | 3 | see A3 | merged into A3, big-number rows |
| D8 glyphs and emoji | 1 | 0 | 1 | 0 | glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart |
| D9 nesting | 12 | 12 | 12 | 12 | did not move |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 12 | 1 | 13 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 4 | quality | moved to the quality list |
| D17 glass | 0 | 0 | 1 | 1 | did not move |
| W1 not just | 2 | 0 | 2 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 0 | 1 | 0 | lowercase items only, chrome text only |
| W9 benefit talk | 1 | 0 | 1 | 0 | narrowed; "helps you", "lets you", "designed to", "to life" alone pass |
| A7 reveal on scroll | none | 2 | none | 2 | added |
| A8 template chrome | none | 1 | none | 1 | added |
| total | 62 | 35 | 76 | 37 | |

- W1 not just, 1440: no longer counted: "Something is spreading in Dunham. It is not yet a plague, but it will be if nothing changes. The sick outnumbe"
- W1 not just, 390: no longer counted: "Something is spreading in Dunham. It is not yet a plague, but it will be if nothing changes. The sick outnumbe"
- W2 triads, 1440: no longer counted: "Safety, viability and defense, read side by side."
- W2 triads, 390: no longer counted: "Safety, viability and defense, read side by side."
- W9 benefit talk, 1440: no longer counted: "True to life"
- W9 benefit talk, 390: no longer counted: "True to life"

E marks from the version 1 census: E7. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays); benefit "True to life" is a reaction name.

### 53 /gallery/party-dunham (party link frame (configured copy, stubbed))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 9 | 9 | 7 | 7 | did not move |
| D5 tinted callouts | 19 | house law | 12 | house law | retired as a sign; counted under house law |
| D6 left stripes | 10 | 10 | 11 | 11 | did not move |
| D7 bars | 4 | see A3 | 3 | see A3 | merged into A3, big-number rows |
| D8 glyphs and emoji | 1 | 0 | 1 | 0 | glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart |
| D9 nesting | 11 | 11 | 12 | 12 | did not move |
| D11 caps labels | 1 | see A1 | 6 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 8 | 1 | 9 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 3 | quality | moved to the quality list |
| W1 not just | 2 | 0 | 2 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| W2 triads | 1 | 0 | 1 | 0 | lowercase items only, chrome text only |
| A7 reveal on scroll | none | 2 | none | 2 | added |
| A8 template chrome | none | 1 | none | 1 | added |
| total | 66 | 34 | 68 | 35 | |

- W1 not just, 1440: no longer counted: "Something is spreading in Dunham. It is not yet a plague, but it will be if nothing changes. The sick outnumbe"
- W1 not just, 390: no longer counted: "Something is spreading in Dunham. It is not yet a plague, but it will be if nothing changes. The sick outnumbe"
- W2 triads, 1440: no longer counted: "Safety, viability and defense, read side by side."
- W2 triads, 390: no longer counted: "Safety, viability and defense, read side by side."

E marks from the version 1 census: E7. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

### 55 /gallery/at-war (gallery hub page (configured copy))

| sign | 1440 v1 | 1440 v2 | 390 v1 | 390 v2 | moved because |
|---|---|---|---|---|---|
| D2 shadows | 0 | 0 | 1 | 1 | did not move |
| D3 gradients | 3 | 3 | 3 | 3 | did not move |
| D5 tinted callouts | 1 | house law | 1 | house law | retired as a sign; counted under house law |
| D11 caps labels | 2 | see A1 | 7 | see A1 | merged into A1; false small caps go to house law |
| D14 low contrast | 25 | 1 | 25 | 1 | narrowed to grey on a coloured ground; the rest moves to quality |
| D15 small targets | 0 | quality | 26 | quality | moved to the quality list |
| W1 not just | 1 | 0 | 1 | 0 | narrowed: a frame word must follow the negative; xNotY kept for the eye only |
| total | 32 | 4 | 64 | 5 | |

E marks from the version 1 census: E2. Struck then: xNotY: "Simulated, not AI-generated." / "Settlements are simulated from constraints, not generated by AI." is the footer maker's mark (ruled, stays).

## What the eye should know about the new counts

Read off the counter hits in `house/tells-v2.jsonl`; the captures were not reopened as images in this pass, so no new E mark is set.

1. The total falls from 4,369 to 1,350 mostly because three noisy v1 fields leave it: capital labels (1,478, now A1 with 24), all low contrast (1,008, now 109 on a coloured ground and the rest under quality), and tinted boxes and pills (now house law). The compendium section page (13) falls from 540 to 4 for that reason: 334 capital labels and 171 low-contrast runs at 1440.
2. W1 falls from 152 to 0. Of the 152, 12 were the loose "not ..., but" form ("It is not yet a plague, but it will be", "doesn't only gain arcane institutions") and 140 the short form, the footer's maker's mark ("Simulated, not AI-generated.") among them on every page. The short form is still printed as `xNotY` (140) for the eye.
3. W3 falls from 26 to 2. Both remaining hits are one line in the Library (09, both widths): "Unlock the simulation: advance time, run campaigns, create your own gods."
4. W9 keeps 10 hits, all "in seconds", on Pricing (18), About (34) and the Guide (35): "Generate a town in seconds.", "A whole town stands inside it in seconds".
5. A13 finds 10 round figures; every one is a population band such as "Metropolis (15,000+)". They are thresholds, no claim, and the eye strikes them.
6. A5 finds 26 gradients with a violet stop. On Account subscription (31) it is the purple launch skin, which the owner has ruled stays; on pricing (18) and elsewhere it is a gold button gradient with a violet stop in it. No glow was found.
7. A1 finds the eyebrow on Create ("FORGE A SETTLEMENT" over "Create a settlement") and on About ("THE PREMISE", "FOR EVERYONE AT THE TABLE").
8. A6 finds one accented headline, "Most generators roll on a table. This one simulates.", on Create, the auth modal and the not-found page.
9. A8 finds arrows on links ("Forge a town", "Full relationship web", "Visit the Founders' Hall", each ending in an arrow) and dot-separated meta ("Off by default · opt-in · reversible"; faction lines on the share pages).
10. A10 finds 73 headings echoed by the next line: 30 on the legal pages (39, 40, 47; "Terms of Service" over "The agreement between you and SettlementForge ..."), 14 on About (34), 10 on the Guide (35), 8 on Pricing (18). On legal pages a line that restates its heading is ordinary; the eye strikes those.
11. A7 finds blocks waiting at opacity 0 below the fold on the share pages (52, 53).
12. Scope. Over all captures the counter read 38,504 words; the chrome blocks hold 29,298 and the content blocks 268. Text outside any block element (a bare div or span) is in neither scope. Our pages carry no `data-tells` marks, so generator prose on the share pages counts as chrome.
13. Long dashes: no long dash between letters on any page (v1 also found none); the 13 version 1 hits were spaced short dashes.

## Version 1 now against the stored version 1 census

Captures whose version 1 total today equals the stored one: 103 of 103.

