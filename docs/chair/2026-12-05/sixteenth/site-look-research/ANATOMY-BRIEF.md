# The anatomy pass: one brief for every bucket

The owner's order (2026-12-06, 01:05 UTC), in his words: "look at fonts, color, iconography, images, graphics, etc. in all of your research as well, as well as use of language, dropdown selections and others". And a minute later: "what is ommited is also important as well so we don't give too much detail which wuold be noise".

You go back over the pages your bucket already holds. No new sites. The rules have not changed: honest access with the browser's own identity, a refusal is final and never worked around, nothing signed in to, no account made, nothing sent, no personal or project detail in any request, no git, and you write only inside your own bucket. Captured images of other sites are for private inspection and are never committed.

## 1. Measure every page: `anatomy.jsonl`

Tool: `/home/user/wt/site-look/tools/anatomy.cjs`. Read its header first. For every row of your `manifest.tsv` run it at the row's width, in the row's state:

- a plain address: `node /home/user/wt/site-look/tools/anatomy.cjs <url> <width> 3000 --open` (add `--allow-404` for a not-found page)
- a state you reached by clicks, by a storage state, or inside a frame: `const { pageFn2, openCustom } = require('/home/user/wt/site-look/tools/anatomy.cjs')` in your own state script, and evaluate in the frame where the content lives.

Write one line per capture to `<bucket>/anatomy.jsonl`: the tool's line plus `file`, `site`, `page_type`. A page you cannot measure gets a line with `res` and the reason. `--open` opens each custom dropdown once, reads its choices and closes it. It chooses nothing.

## 2. One row per control: `controls.tsv`

Columns: `file, site, page_type, kind, label, options_n, options, default, order, grouping, any_or_random, help, note`.

- kind: select | custom-dropdown | nav-dropdown | slider | toggle | checkbox-group | radio-group | tabs | stepper | search | filter-chips | text | number | other
- options: up to 30, joined by " | ". For a nav dropdown, its items.
- order: alphabetical | by size or rank | by frequency | logical sequence | none seen
- any_or_random: the wording of an "Any", "Random", "Default" or blank choice, if there is one
- help: tooltip, "?" mark, helper line, dice button, none

Take every native select from `anatomy.jsonl` (`a.controls.selects`). Where the tool could not open a custom dropdown, open it yourself in your state script and read the choices. For a generator this table is the heart of the pass: every field the form asks, in the order it asks them. Controls behind a sign-in are out of reach: say so in one line of the report and do not guess them.

## 3. What the eye sees: `look.tsv`, one row per SITE

Open the captures you already have (`view/` and `sheets/`) beside the numbers from step 1. One row per site. Short phrases; no cell longer than 40 words.

Columns: `site, display_face, body_face, ui_face, type_scale, type_notes, ground, inks, accents, colour_meaning, icon_system, icon_style, icon_use, picture_kinds, picture_treatment, graphics, motion, voice, button_verbs, names_for_things, microcopy_samples, dropdown_habits, leaves_out, worth_taking, to_avoid`

- faces: the family name from the tool, then what it is in plain words (old-style serif, geometric sans, slab, blackletter, script, monospace) and where it is served from.
- type_scale: the sizes that carry most of the text, body size and line height, characters per line.
- ground, inks, accents: hex values with plain names; how many accent hues; light or dark.
- colour_meaning: what each accent is used to MEAN (link, primary action, danger, tier, state), or "decoration only".
- icon_system: the library, or "own drawings", "emoji", "none". icon_style: line, solid, two-tone, painted. icon_use: where icons appear and whether every item is given one.
- picture_kinds: painted art, photographs, product screenshots, diagrams, maps, user covers, none. picture_treatment: frames, masks, overlaps, captions, share of the page.
- graphics: ornaments, rules, textures, borders, illustrations, charts.
- motion: what moves, if you saw it move.
- voice: who speaks to whom, formal or playful, how long. button_verbs: the verbs on its buttons. names_for_things: what it calls its own objects (world, campaign, town, seed, the tier names).
- microcopy_samples: up to three short verbatim lines (a helper line, an empty state, an error or a refusal), if you met them.
- dropdown_habits: how many choices is usual, how they are ordered, the default, whether "Any" or "Random" is offered, grouping.
- leaves_out: at least five things that are common on the other sites and ABSENT here (use `a.furniture` across your sites, and your eye): for example no footer, no sign-in, no pictures, no icons, no testimonials, no pricing, no cookie notice, no social links, no search, no numbers shown, no explanation of a field. After each, two or three words on whether the absence helps or hurts.
- worth_taking, to_avoid: one thing each, concrete enough to act on.

## 4. Close-ups: `closeups/` and `closeups.tsv`

For each site, four to eight crops from captures you already hold (crop, do not fetch again, unless a dropdown has to be opened): a type specimen (a heading with body text under it), the coloured parts (buttons, links, badges), an icon cluster, a picture treatment, an opened dropdown, a form. PNG, at most 1440 wide and 1100 tall. `closeups.tsv`: `file, site, what, from_capture`. They stay in your bucket.

## 5. Report

At most 300 words and one table. Per site: body face and size, ground, accent hues, icon system, share of the page that is pictures, reading ease, number of selects and their median number of choices, and three things it leaves out. Mark each claim CONFIRMED (you measured it or saw it) or PLAUSIBLE. Say what you could not reach. If you cannot write a file or hand back, give the report as plain text in your last message.
