# R5b: R5 checked against primary sources

Reading pass, 2026-12-06. R5 could open no page, so all of it rested on search excerpts or memory. This pass opened 50 pages with the page reader (`tools/read.cjs`), one at a time, at least three seconds apart, with no sign-in. "Read" below means the page was opened with the reader. Dates are the page's own dates.

Pages read per host: nngroup.com 13, w3.org 7, baymard.com 5, design-system.service.gov.uk 4, enworld.org 8 (plus 1 refused), en.wikipedia.org 3, m3.material.io 1, developer.apple.com 1, rpg.stackexchange.com 1 search page (read twice: once for text, once for its question links; 4 question pages refused with 403 "Just a moment..."), www.gov.uk 0 (tunnel failure).

Verdicts: C = CONFIRMED as written. CC = CONFIRMED with a correction. NF = NOT FOUND in the source. X = CONTRADICTED.

## 1. The check

| # | R5 claim, in one line | R5 mark | What the source says | Verdict | Address |
|---|---|---|---|---|---|
| 1 | Home must say in one glance where you are, what the site does, what you can do; failing that, recovery is near impossible | [search] | "It must communicate in one short glance where users are, what your company does, and what users can do at your site. If your site misses the mark here, it's nearly impossible to recover." Written 2001. | C | nngroup.com/articles/113-design-guidelines-homepage-usability/ |
| 2 | Use a short tagline unless the name says what it is | [search] | "Include a tag line that explicitly summarizes what the site or company does... brief, simple." Not needed when the name explains it. Vague taglines breed mistrust. | C | same |
| 3 | Start the title tag with the name, then a short description (NN/g "top ten") | [search] | Yes, but it is in the 113 guidelines, "Window Titles": begin with the company name; include a short description; leave out "homepage" and ".com". | CC | same |
| 4 | Show the real product and one clear first action above the fold | [memory] | "Use examples to reveal the site's content, rather than just describing it." Core tasks: "Keep the number... small (1–4)", in the upper middle, with little competition. "Above the fold" and "one" are not in the text. | CC | same |
| 5 | Plain-text feature lists make plans hard to compare; most users struggle | [search] | Not said. Baymard: the plan matrix "proved to be the most effective way to evaluate" plans. The main problem is users not understanding feature names. Define every feature (tooltip or link). Do not hide the full list behind "See more". | NF | baymard.com/research-articles/saas-benchmark |
| 6 | One column per tier, rows compare across plans, same price unit | [search] | NN/g: "options as columns, attributes as rows"; static tables suit "pricing packages"; keep to 5 or fewer options; sticky column headers; keep values consistent (no jokey cell values). Baymard: group features under subheadings, sort groups by importance, sticky plan names and prices. "Same unit" is not stated. | CC | nngroup.com/articles/comparison-tables/ (2024); baymard.com/research-articles/saas-scannability-plan-matrix |
| 7 | Pricing one click from any page, usually in the top nav | [memory] | Not in the pages read. The nearest rule: "Explain how the website makes money if it's not self-evident." | NF | nngroup 113 guidelines |
| 8 | Login walls annoy users more than almost anything; justify rarely; give value first | [search] | "We rarely have seen users more annoyed than when they come across a login wall." Justified for highly personal apps (email, banking). Asking after the task "takes advantage of the reciprocity principle." Dated 2014. | C | nngroup.com/articles/login-walls/ |
| 9 | Forced account creation makes 18% abandon | [search] | "Mandatory account creation... causing 18% of users to drop out." This is a share of shoppers who abandoned a checkout, in e-commerce. | C | baymard.com/blog/reduce-cart-abandonment |
| 10 | Offer a guest path; delay the account to the end | [search] | "Provide a guest checkout path for every user. Delay account creation until the confirmation step." Make the guest option the most prominent. | C | same |
| 11 | Ask for an account when the user wants to keep something (UI Patterns) | [search] | UI Patterns not read. NN/g makes the same point: oDesk asks "only later, when the user has decided to hire"; offer a password after the purchase. | CC | nngroup.com/articles/login-walls/ |
| 12 | Empty state: show status, teach what belongs, give a direct path | [search] | Its three uses: "Communicate system status", "Provide learning cues", "Provide direct pathways for key tasks". Dated 2021. | C | nngroup.com/articles/empty-state-interface-design/ |
| 13 | In-context help beats an up-front tutorial | [search, second-hand] | Same article, first hand: in-context cues are "generally more successful than forced tutorials shown to the user at initial use." | C | same |
| 14 | First-use, cleared and no-results states need separate wording | [search] | NN/g separates "content does not yet exist" (help cue plus a path) from "no relevant data after a process" (a brief status message). It warns never to show "No records" while still loading. "Cleared" is not mentioned. | CC | same |
| 15 | Library: bulk select with a count, undo on delete | [memory] | Bulk actions: "provide a Select All option, use a contextual action bar, and give users clear feedback with the option to undo" (2025 video page). Delete: confirm with a button labelled "Delete", not "Confirm"; overused dialogs get clicked through; "Support Undo" (2015). | CC | nngroup.com/videos/bulk-actions-design-guidelines/; nngroup.com/articles/user-mistakes/ |
| 16 | Filters: relevant, predictable, jargon-free, ordered by importance; in-house terms made one site's filters useless | [search] | The four words are "appropriate, predictable, free of jargon, and prioritized". The useless example: an animal charity's Behavior filter with values Purple, Orange, Green. Dated 2018. | CC | nngroup.com/articles/filter-categories-values/ |
| 17 | 15 or more values in one filter hurts overview; truncate | [search, second-hand] | Show at least 6 values. Up to 10 "performed decently", while "15+ options began to cause issues". Never truncate a single value. Use a clear link style and a visual indicator. | CC | baymard.com/research-articles/truncation-design |
| 18 | Show applied filters as removable chips, show result counts, avoid zero-result dead ends | [memory] | Baymard: show an overview of applied filters (28% of sites don't), each with an "x", plus "Clear all". Showing only a count ("Filter (3)") tested badly. Counts per value and zero-result rules were not in pages read. | CC | baymard.com/research-articles/how-to-design-applied-filters |
| 19 | Contents list for long pages only; label it "On this page"; sticky or side rail on wide screens | [search] | Long pages only; on short pages it "push[es] content further away". Label it "Table of Contents or On This Page" so users know the links stay on the page. This article has no sticky or side-rail rule. NN/g's legal-pages article does say: "Show this table of contents in the left rail." Dated 2023. | CC | nngroup.com/articles/in-page-links-content-navigation/; nngroup.com/articles/privacy-policies-terms-use-pages/ |
| 20 | Loosely related topics belong on separate pages | [search] | "If your page includes several distantly related topics, breaking it across multiple pages might be more practical." | C | nngroup in-page links |
| 21 | Five or more section headings: add a linked contents list (W3C technique) | [search] | The current technique G64 (updated July 2025) has no threshold. It is one way to meet 2.4.5 Multiple Ways, and only together with other techniques. "Five or more" was a proposed criterion in a 2005 WCAG 2.0 draft and did not survive. | X | w3.org/WAI/WCAG22/Techniques/general/G64; old draft: w3.org/WAI/GL/WCAG20/WD-WCAG20-GENERAL-20050211/navigation-mechanisms-toc.html |
| 22 | Headings help only if seen; chunk text, use descriptive headings | [search] | "Chunking information improves scannability and comprehension." "Headings help only if seen" was not in pages read. | CC | nngroup in-page links |
| 23 | US click-to-cancel rule vacated July 2025 | [search] | "On July 8, 2025, the U.S. Court of Appeals for the Eighth Circuit vacated the rule", because the FTC skipped a required preliminary regulatory analysis. | C | en.wikipedia.org/wiki/Federal_Trade_Commission |
| 24 | GDPR right to erasure; a self-serve delete meets it | [memory] | Article 17 gives a right to erasure, with exceptions (such as freedom of expression). It is a right to ask for erasure. Nothing in the source says a self-serve button is required or enough. | CC | en.wikipedia.org/wiki/Right_to_be_forgotten |
| 25 | Errors: plain words, precise, constructive, no blame | [search] | 1998: "plain language... does not imply that the mistake is the user's fault", "precise", "constructive". 2023: the same, plus "Take a positive tone and don't blame the user." | C | nngroup.com/articles/improving-dreaded-404-error-message/; nngroup.com/articles/error-message-guidelines/ |
| 26 | Hide error codes; not-found gives site hints (404 piece c.2001) | [search] | The 404 piece is from June 1998. Its hints: a short apology, common address mistakes, close-match links, a search box. The rule on codes is in the 2023 article: "Hide or minimize the use of obscure error codes... show them for technical diagnostic purposes only." | CC | same two |
| 27 | Head the page "Page not found"; leave "Error 404" out | [search, secondary] | Primary source is GOV.UK. H1 "Page not found". Title "Page not found – service name – GOV.UK". Do not use "technical jargon like 404", "oops", breadcrumbs, or red text. Add contact details if they help. | CC | design-system.service.gov.uk/patterns/page-not-found-pages/ |
| 28 | Legal: plain summary first, contents, last-changed date (GOV.UK) | [memory] | Right rules, wrong source. NN/g 2020 says: plain-language summary at the top; show the date of the last update and the date it took effect; summarise recent changes; give a working contents list; use at least 14pt text and sentence case, never all capitals; link policies from a footer on every page and from Settings. | CC | nngroup.com/articles/privacy-policies-terms-use-pages/ |
| 29 | Form failure: error summary at top with focus on it, message by each field, browser validation off | [search] | All confirmed. Also add "Error: " to the start of the page title. Show the summary even for one error. Link each summary item to its field. Use `novalidate`. | C | design-system.service.gov.uk/patterns/validation/; /components/error-summary/ |
| 30 | Say what went wrong and how to fix it; avoid "valid", "invalid", "please" | [search] | Confirmed. The banned list also has "forbidden", "illegal", "you forgot", "prohibited" and "sorry". | C | design-system.service.gov.uk/components/error-message/ |
| 31 | Keep the answers that passed (CMS) | [search] | GOV.UK: "Do not clear any form fields... Keep both passing and failing answers." NN/g: "Preserve the user's input." | CC | same; nngroup error-message guidelines |
| 32 | Touch targets at least 1 cm by 1 cm | [search] | "Interactive elements must be at least 1cm × 1cm (0.4in × 0.4in)". Dated 2019. | C | nngroup.com/articles/touch-target-size/ |
| 33 | 48 by 48 dp with 8 dp gaps (Google) | [search] | "Consider making touch targets at least 48 x 48dp", about 9 mm. Targets 8dp apart or more. Apple: 44x44 pt default and 28x28 pt minimum on iOS and iPadOS. | C | m3.material.io/foundations/designing/structure; developer.apple.com/design/human-interface-guidelines/accessibility |
| 34 | View-tap asymmetry | [search] | Elements "large enough to be seen... but too small or densely packed to select". | C | nngroup touch targets |
| 35 | WCAG 2.5.8 AA: 24 by 24 CSS px, or spacing; inline links exempt | [search] | Confirmed. Five exceptions: spacing, equivalent, inline, user agent, essential. Map pins can fall under "essential". | C | w3.org/WAI/WCAG22/Understanding/target-size-minimum.html |
| 36 | 2.4.11 AA: focused item not fully hidden by sticky bars or overlays | [search] | "Not entirely hidden due to author-created content." Named risks: sticky headers and footers, non-modal dialogs, cookie banners. | CC | w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html |
| 37 | 2.4.7 AA: focus indicator always visible | [memory] | The text is "has a mode of operation where the keyboard focus indicator is visible". It does not say "always". Indicators also fall under 1.4.11 Non-text Contrast. | CC | w3.org/WAI/WCAG22/Understanding/focus-visible.html |
| 38 | 1.4.3 AA: 4.5:1 body text, 3:1 large text | [memory] | Confirmed. Decorative, inactive and logo text are exempt. The figures are hard thresholds: 4.499:1 fails. | C | w3.org/WAI/WCAG22/Understanding/contrast-minimum.html |
| 39 | 1.4.10 AA: works at 320 CSS px wide without two-way scroll; maps and tables excepted | [memory] | Confirmed. Also 256 px tall for content that scrolls sideways. Excepted: maps, diagrams, video, games, presentations, data tables, persistent toolbars. | CC | w3.org/WAI/WCAG22/Understanding/reflow.html |

Count: 39 claims checked. 17 C, 19 CC, 2 NF, 1 X.

## 2. Corrections

- Row 3. Say: "Start the window title with the site name, then a short description (NN/g 113 homepage guidelines, Window Titles, 2001)." Leave out "homepage" and ".com".
- Row 4. Say: "Show real example output on the home page, not a description of it. Give 1 to 4 core tasks a clear spot in the upper middle." Drop "above the fold" and "one action" as NN/g rules. A single action is our own choice.
- Row 5. Replace with: "The plan matrix works best (Baymard). Users get stuck on feature names they do not understand. Define every feature in place, group features under subheadings, keep plan names and prices sticky, and never hide part of the list."
- Row 6. Say: "Plans as columns, features as rows, 5 plans or fewer, sticky column headers, consistent cell values (NN/g 2024)." "Same price unit" is our own inference.
- Row 7. Mark "pricing one click from anywhere" as unsourced.
- Row 11. Credit NN/g login walls (2014), not UI Patterns.
- Row 14. Say: "Write 'nothing here yet' (teach and link) apart from 'no results' (say plainly nothing matched). Never show 'no results' while loading." "Cleared" is our own addition.
- Row 15. Say: "Bulk actions: Select All, a contextual action bar, feedback with undo. Delete: undo, or a confirm button labelled 'Delete'; do not ask after every action." Sort by last change, list search and folders stay unsourced.
- Row 16. Use the source's words: appropriate, predictable, free of jargon, prioritized.
- Row 17. Say: "Show 6 to 10 values per filter before 'show more'. 15 or more begins to hurt (Baymard)."
- Row 18. Say: "Show applied filters in one overview, each removable, with 'Clear all'. A count alone is not enough."
- Row 19. Say: "Label it 'On this page' or 'Table of contents' so users know the links stay on the page." Sticky or side-rail placement is sourced only for policy pages (NN/g 2020).
- Row 21. Drop the "five headings" rule. G64 sets no threshold.
- Row 24. Say: "GDPR Article 17 gives a right to ask for erasure, with exceptions." A self-serve delete is a good practice, not a stated legal test.
- Row 26. Date the 404 piece 1998. Take the error-code rule from the 2023 article.
- Row 27. Cite GOV.UK as the source. Add: no "oops", no breadcrumbs, no red text.
- Row 28. Cite NN/g 2020, not GOV.UK. Add: effective date, a summary of changes, 14pt minimum, no all-caps, footer link on every page.
- Row 31. Keep both passing and failing answers.
- Row 37. Say "a mode where the focus indicator is visible". In practice keep it always on, but that is a choice, not the criterion.

## 3. Page by page: rules that survived

**Home**
- One short glance must tell where you are, what the site does, and what you can do. NN/g 113 (2001).
- A brief, plain tagline. No vague or jargon wording. NN/g 113.
- Show real examples of the content, and link each one to its own page. NN/g 113.
- 1 to 4 core tasks, prominent, with clear space around them. NN/g 113.
- Window title: name first, then a short description. NN/g 113.
- Leave out: splash or intro screens ("Splash screens must die"), popups, a literal "Welcome", animation used only to grab attention, a bare "Register" link with no stated benefit. NN/g 113.

**Pricing**
- Plans as columns, features as rows, 5 or fewer plans. NN/g comparison tables (2024).
- Plan names and prices stay sticky while scrolling. Baymard plan matrix; NN/g.
- Group features under labelled subheadings, most important group first. Baymard.
- Define every feature in place (tooltip or link). Baymard SaaS benchmark.
- Show the full feature list. Baymard.
- Say how the site makes money if it is not obvious. NN/g 113.
- Leave out: "See more features" truncation; jokey cell values ("Zip, Zero, Zilch"); attributes nobody cares about. Baymard; NN/g.

**Sign-up and sign-in**
- No login wall before the user has seen real value. NN/g login walls (2014).
- A guest path for the main task; ask for the account at the moment of commitment or after it. NN/g; Baymard cart abandonment.
- Make the guest option the most prominent choice. Baymard.
- On error: "Error: " in the title, a linked error summary at the top with focus on it, a message by each field. GOV.UK validation; error summary.
- Keep everything typed, passing and failing. GOV.UK error message.
- Leave out: browser (HTML5) validation, "invalid", "please", "sorry", "you forgot", and hiding the no-account path. GOV.UK; NN/g.

**A creator form**
- Errors next to the field, in plain words, saying how to fix it. NN/g error messages (2023); GOV.UK.
- Do not show errors early, for example on blur of an empty field. NN/g 2023.
- Preserve input on error. NN/g; GOV.UK.
- Targets at least 24 by 24 CSS px (WCAG 2.5.8). On touch, aim for 1 cm, about 48dp (NN/g; Material).
- Focus must not be entirely hidden by sticky bars or floating panels. WCAG 2.4.11.
- Leave out: generic "An error occurred", puns in error text, and confirm dialogs after every step. NN/g.

**A long output document**
- A contents list labelled "On this page" or "Table of contents", only if the page is long. NN/g in-page links (2023).
- Chunk under headings. Split distantly related topics into separate pages. NN/g.
- Reflow to 320 CSS px with no sideways scroll; maps and data tables are excepted. WCAG 1.4.10.
- Body text at least 4.5:1, large text 3:1. WCAG 1.4.3.
- Leave out: a contents list on short pages; cutting text that was meant to be one whole into fake chunks. NN/g.

**Gallery or browse page**
- Filter names and values appropriate, predictable, free of jargon, prioritized. NN/g filters (2018).
- Show 6 to 10 values per filter before "show more". Baymard truncation.
- One overview of applied filters, each removable, with "Clear all". Baymard applied filters.
- When nothing matches, say so plainly. NN/g empty states.
- Leave out: internal codes as filter values; vague category names like "Item Type"; a count of applied filters with no list. NN/g; Baymard.

**Help**
- Help in context, at the moment of need, beats a forced tutorial. NN/g empty states (2021).
- Contents list and splitting rules as for long documents. NN/g in-page links.
- Link short error messages to a fuller explanation, without overdoing it. NN/g error messages.
- Leave out: an up-front tour as the main help. NN/g.

**Account**
- Bulk actions: Select All, a contextual action bar, feedback with undo. NN/g bulk actions (2025).
- Delete: confirm with a button that says "Delete", or offer undo. NN/g user mistakes (2015).
- Link data and privacy rules from Settings, to the exact subsection. NN/g policy pages (2020).
- Leave out: confirmation dialogs on every action, and generic "OK" or "Confirm" labels. NN/g.

**Error and empty states**
- Not found: H1 "Page not found", short, no blame, contact or next step. GOV.UK.
- Offer search and likely links. NN/g 404 (1998).
- Plain language, precise, constructive, no blame. NN/g (1998, 2023).
- Empty: status, a learning cue, and a direct link to the key task. NN/g empty states.
- Never show "no records" while still loading. NN/g empty states.
- Leave out: "404", "oops", breadcrumbs, red warning text, error codes except for diagnosis. GOV.UK; NN/g.

**Legal**
- Plain-language summary at the top. NN/g policy pages (2020).
- Last-updated and effective dates, with a summary of what changed. NN/g.
- A working contents list, in the left rail on wide screens. NN/g.
- At least 14pt text, sentence case, bold key phrases. NN/g.
- A footer link on every page, and in Settings. NN/g.
- Leave out: all-capital paragraphs, vague catch-all wording, a lone "updated" note with no summary. NN/g.

## 4. What game masters say they need from a town generator

All EN World pages below were read in full. Only the search-result page of rpg.stackexchange.com could be read; the four question pages returned a bot wall. So the Stack Exchange lines are question excerpts, not answers.

**Wanted more of**
- The economy. "One of the main things I want to know for a town is what is the basis of the economy... Knowing the main economic interests tells me a ton about the town." enworld.org/threads/testing-a-random-village-generator-and-a-city-generator.636935/ (2018)
- What the place looks like and where it sits. "More descriptions of what the village actually looks like... such as by a river, or by a lake." Same thread.
- Politics and tensions. "Is it aristocratic, oligarchic, or democratic?" Also "influencial guilds/organizations" and "ongoing tensions" like "farmers vs. artisans". enworld.org/threads/first-attempt-at-a-settlement-description-generator.617132/ (2018)
- A primary industry, plus consistency: a "predominate terrain setting so you don't get towns that have logging industry references in the middle of a desert". Same thread.
- Detail that fits the size. A small town should not have "both a monarch and [be] a major trade center". Same thread.
- The basic services for play: "Shop... Healer... Sage/wizard... Meeting place, such as an inn or taproom... for rumours". enworld.org/threads/what-do-you-need-in-a-starting-town.150806/ (2005)
- At least one secret per piece: "always devise at least one secret related to that piece." Same thread, quoting an old column.
- Inhabitants, vendors, a name and a population, not just a map. enworld.org/threads/random-town-generator.288758/ (2010)
- A map. "It also can't be one that just generates text about the town, I've found plenty of those, it has to be an actual map." rpg.stackexchange.com/questions/59918 (2015, excerpt)
- Shop and service lists by town size: "what sort of shops/services/etc might be present in... a town of population size X?" rpg.stackexchange.com/questions/15634 (excerpt)
- Fast stocking: "good methods for quickly generating or stocking a village". rpg.stackexchange.com/questions/1568 (2010, 64 votes, excerpt)
- Ideas, used at the table: "I keep the NPC generator open during my games". Events to hear about "when they get back to town". enworld.org/threads/five-favorite-free-non-ai-resources-for-prepping-running-game.720758/ (2026-09)
- A hook for memory: "This town used to be ___, and now it's ___." enworld.org/threads/preparing-towns-in-a-sandbox.686245/ (2022)

**Called too much, or wrong**
- Constant weirdness. "If every village has weird stuff going on, then you're really overloading the players... Most villages should have hum-drum problems." Thread 636935.
- Outlandish detail and repetition. "Very fantastic villages... rather outlandish details." "Even after 5 or so randomly generated villages, I already notice repetition." Thread 636935. A 2025 tool maker says the same: most generators use "the same rotated traits that after a while became very noticeable and formed a pattern". enworld.org/threads/i-built-a-free-settlement-generator-for-ttrpgs.713995/
- Architecture. "Architectural details are unwelcome to me, because climate and geography tends to determine every feature." At most: paint, carving, old or well kept. Thread 636935.
- Too much detail for a town that may never be visited. "Too much detail. All I would do is; Name, Map, Notable." Then "generate 3 taverns, 3 stores, 5 random NPCs" to reuse anywhere. Thread 686245.
- Generic output. Town tools that make "maps with rivers, buildings and walls" are "a bit too generic (read: boring)". Thread 686245.
- Prep time. "I don't know how to depict a complex town... without putting hours I don't have into prep time." rpg.stackexchange.com/questions/64916 (excerpt)
- AI. Thread titles now carry "No AI" and "AI/LLMs" tags, and a 2026 thread asks for "Free (non-AI) Resources". The 2025 AI-based generator thread drew no visible replies. This is a signal, not a count.

## 5. What could not be checked, and why

- Every Part A claim from slyflourish.com, thealexandrian.net, dndbeyond.com, koboldpress.com, kanka.io and paizo.com: prep steps, the 3,663-game-master poll, the 2016 survey, players and recaps. These hosts are not on the readable list and were not tried.
- The EN World thread on the 2016 survey (R5 line 58). There was no address, and I did not search for one.
- Freemium against trial, and the dislike of a card up front (CXL; UX studio). Host not readable.
- Lazy registration (UI Patterns), the Illinois style guide, the CMS and DfE notes, and the secondary 404 guides. Hosts not readable. Their points were checked against NN/g and GOV.UK instead.
- Library sort by last change, list search, folders one level deep. No source found in the pages read.
- Plan, next charge date and cancel on one screen. No source read. US state and EU cancellation laws. Not read.
- Baymard's guideline on match counts per filter value (#467) and any zero-result rule. Found by search only, not opened.
- The www.gov.uk content-design guide. The tunnel failed once; not retried.
- rpg.stackexchange.com answers. Question pages returned 403 "Just a moment..." (a bot wall). Treated as final.
- The EN World site search. It returned 403 and asked for a login. Treated as final.
- Part C, the hobby: Roll20 ads, World Anvil tiers, D&D Beyond, the AI art incidents, the DriveThruRPG policy. Hosts not readable. Wikipedia pages on these were not tried, to stay within the page budget.
- The Waterloo survey figures. Host not readable.
