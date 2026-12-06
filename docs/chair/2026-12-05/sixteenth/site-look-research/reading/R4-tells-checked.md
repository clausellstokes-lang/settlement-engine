# R4: the list of tells, checked against what practitioners name

Reading pass R4, 2026-12-06. Checks TELLS.md version 1 and tools/tells.cjs. Edits neither.

## 1. The questions

1. What do designers and front-end people name, 2024 to 2026, as signs a website came from an AI tool or a component template?
2. What do editors, style guides and reference works name as signs of model-written prose?
3. For each sign in TELLS.md: supported, disputed, not found, older than AI, or a false alarm? Which signs are missing?
4. Which listed signs are older than AI tools, and which also come from careful human writers?
5. What makes a site read as made by a person with a point of view?
6. Which counter patterns misfire on a fantasy game site, and how to make them exact?

## 2. What was read

Marks: [read] page text read today; [search] only a search title and excerpt; [memory] training, not checked today.
Only GitHub hosts and one package CDN were reachable. Most sources below are [search].

| # | source | address | mark | date |
|---|---|---|---|---|
| S1 | AI Slop Pattern Catalog (pixelslop package, v0.3.8) | cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md | [read] | none shown |
| S2 | Anti AI slop ban list (ux-skill wiki) | github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list | [read] | edited 2026-11-11 |
| S3 | humanizer SKILL.md v4.0.0 (built on the encyclopaedia guide, cites arXiv 2606.04177) | raw.githubusercontent.com/blader/humanizer/main/SKILL.md | [read] | 2026 (cites a 2026 paper) |
| S4 | frontend-design SKILL.md (a model maker's public skills repository) | raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md | [read] | none shown |
| S5 | impeccable README | github.com/pbakaus/impeccable | [read] | none shown |
| S6 | Wikipedia: Signs of AI writing (WikiProject AI Cleanup) | en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing | [search]; host refused | coverage from 2025-08 |
| S7 | TechCrunch, "the best guide to spotting AI writing comes from Wikipedia" | techcrunch.com/2025/11/20/... | [search] | 2025-11-20 |
| S8 | Boing Boing, "Wikipedia publishes list of AI writing tells" | boingboing.net/2025/08/20/... | [search] | 2025-08-20 |
| S9 | AI Weekly on The Atlantic: "It's not X, it's Y" the hardest tic to shake | aiweekly.co/alerts/atlantic-ais-its-not-x-its-y-tic-proves-hardest-to-shake | [search] | 2025 |
| S10 | Press Gazette, how to spot AI-written copy | pressgazette.co.uk/publishers/digital-journalism/how-to-spot-ai-written-copy/ | [search] | not shown |
| S11 | Rolling Stone, "Are em dashes really a sign of AI writing?" | rollingstone.com/culture/culture-features/chatgpt-hypen-em-dash-ai-writing-1235314945/ | [search] | 2025 |
| S12 | Bloomberg Opinion (Dave Lee), "ChatGPT hyphen or just good writing" | bloomberg.com/opinion/articles/2025-03-26/... | [search] | 2025-03-26 |
| S13 | "The em dash is only an AI fingerprint if you didn't already use it" | cs.stanford.edu/people/brando9/2026/05/04/... | [search] | 2026-05-04 |
| S14 | Kobak et al., excess vocabulary in PubMed abstracts | arxiv.org/abs/2406.07016 | [search] | 2024 to 2025 |
| S15 | Juzek and Ward, "Why does ChatGPT delve so much?" | arxiv.org/html/2412.11385v1 | [search] | 2024-12 |
| S16 | Language Log, "Are LLMs writing PubMed articles?" | languagelog.ldc.upenn.edu/nll/?p=64877 | [search] | 2024 |
| S17 | Russell et al., frequent users detect AI text | arxiv.org/abs/2501.15654 | [search] | 2025-01 |
| S18 | Cornell Chronicle, "Who is Elias the lighthouse keeper?" (about 20,000 AI stories) | news.cornell.edu/stories/2026/10/... | [search] | 2026-10 |
| S19 | Gizmodo, chatbots and "Elias Thorne"; OpenAI forum, "Eldoria showing up for fantasy" | gizmodo.com/...-2000770629; community.openai.com/t/.../322422 | [search] | 2023 to 2026 |
| S20 | uxcel lesson quoting NN/g on AI builders' generic look | uxcel.com/lessons/directing-taste-011 | [search] | not shown |
| S21 | utsubo, "The Built with AI tell: 12 signals"; 925studios, slop fonts and gradients | utsubo.com/blog/built-with-ai-trust-signals-2026; 925studios.co/blog/ai-slop-design-tells | [search] | 2026 |
| S22 | muz.li, "Are we out of new things?" (quotes "purple gradients on white backgrounds") | muz.li/blog/are-we-out-of-new-things/ | [search] | 2025-11 |
| S23 | Firedrop, "Is it just me, or do all websites look the same?"; TNW 2015; Shakuro | medium.com/@firedrop/...; thenextweb.com/news/zzzzzz | [search] | 2015 to 2019 |
| S24 | GOV.UK style guide, "Words to avoid"; Civil Service blog 2022 | gov.uk/guidance/style-guide/a-to-z | [search]; [memory] for its list | 2022 |
| S25 | Optimizely, "In defense of the em dash" | optimizely.com/field-notes/articles/in-defense-of-the-em-dash... | [search] | not shown |

## 3. Each sign of TELLS.md, checked

Verdicts: supported (practitioners name it as an AI or template default), disputed, not found, older than AI (named, but a pre-AI convention), false alarm (careful humans do it).
Several rows carry two words: the first is the verdict, the second the caution.

| id | verdict | sources | note |
|---|---|---|---|
| E1 template run | supported; older than AI | S1 #25, S2, S4, S20 [read/search]; S23 [search] | Hero, three columns, CTA was the Bootstrap and theme-shop recipe by 2015. S1 gives the plain hero severity 1. Count the run; do not fault any one part. |
| E2 uniform card grid | supported | S1 #7, S2, S4 trait 4, S5 [read] | Named in every design source read. |
| E3 sections built alike, caps label | supported | S1 S11, S4 trait 5 "eyebrow above every heading" [read] | The strongest layout tell in S4. Countable (add A1). |
| E4 picture that tells nothing | supported | S1 #25, S2 "floating shapes", "abstract tech mesh" [read] | |
| E5 same skeleton on every page | supported | S4 "appear regardless of subject" [read] | |
| D1 rounded cards | supported; older than AI | S1 #10 (severity 1), S2, S4 trait 4 [read] | The tell is one radius on everything. Radius alone is weak. |
| D2 drop shadows | supported | S1 #10, S2, S4 "same soft grey shadow" [read] | Weak alone; strong with D1. |
| D3 gradients, gradient text | supported | S1 #1 (severity 3), #5, S2, S5 [read]; S21, S22 [search] | Gradient text is the most named single device. |
| D4 pills, chips | not found | none of S1 to S5 | Tags as such are not named. [memory] the "announcement pill" above a hero is a common template piece. Keep as house law only. |
| D5 tinted callouts | not found as such | S3 §19 bold-label lists is the prose cousin [read] | Keep for the house kill list; do not cite it as a practitioner tell. |
| D6 left stripes | supported | S1 #15 "one-sided accent borders" [read]; S5 [read] | |
| D7 bars, gauges | partly | S1 #11 decorative sparklines, #6 hero metric [read] | Narrow to decorative charts and big-number rows (A3). |
| D8 library glyphs, emoji | supported | S1 #18 icon above heading, S2 emoji as decoration, S5 "icon tile above every heading" [read] | The tell is the icon tile above a heading. A glyph inside a control is ordinary. |
| D9 nested containers | supported | S1 #9, #23, S5 [read] | |
| D10 everything centred | supported; older than AI | S1 #17, S2 [read] | S1: centring suits short landing pages; fault only a ratio. |
| D11 spaced caps labels | supported; older than AI | S4 "all caps for labels" among the "commonest tells" [read]; eyebrow docs [search] | Eyebrows predate AI tools. Count caps labels that sit above headings (A1). |
| D12 one sans at many sizes | supported | S1 #8 (severity 1), S2 "Inter for everything", S5 [read] | The named tell is the default face (Inter, Roboto, system) for both text and display. |
| D13 motion by reflex | supported | S1 #13, S2 fade-up on every element, S4 "fade-and-slide-up ... hover on every card" [read] | |
| D14 low contrast | partly | S1 #24 grey on coloured ground, S5 [read] | Low contrast is an accessibility fault of every era. Keep the grey-on-colour form as the tell. |
| D15 small phone targets | not found | none | A quality fault, older than AI. Move to a quality list. |
| D16 controls with no name | not found | none | Same: a quality fault. Move. |
| D17 glass, sticky bars | supported (glass); not found (sticky) | S1 #2, S2 [read] | A sticky header is ordinary. Drop `stickyBars` from the tell. |
| W1 not X but Y | supported | S3 §1 strongest tell, S9 (The Atlantic), S6 "negative parallelisms" [read/search] | The best supported prose tell. |
| W2 triads | supported; noisy | S3 §6 [read]; S6 [search] | Real lists of three are everywhere in rules text. Eye only, or chrome only. |
| W3 stock words | split | S3 §12, §16; S14, S15 [read/search]; S24 [search] | Two groups. Model words (delve, tapestry, testament, pivotal, intricate, showcase, underscore, crucial, vibrant) are supported by counts. Sales jargon (seamless, leverage, empower, robust, streamline) is older than AI, on plain-English lists for years. S16: "delve" was rising before 2022. |
| W4 signposts | supported | S3 §4, §25 [read] | "Here is" alone is plain English. Narrow it. |
| W5 summing closers | supported; partly false alarm | S3 §2 [read]; S10 "In conclusion" [search] | "Ultimately" and "in other words" are common human words. Narrow. |
| W6 whether you're, ready to | older than AI | S2 throat-clearing [read]; [memory] direct-response copy | Marketing formula from long before 2022. Keep as template tell. |
| W7 fog counts | supported | S2 round numbers "10,000+" [read] | "Hundreds of" in fiction is narration. Narrow. |
| W8 cheerful machine | older than AI | S3 §22 names other phrases [read] | "Oops!" is a 2010s product voice. The model tell is chat residue: "Great question", "I hope this helps", "Certainly!" (A14). |
| W9 benefit talk | partly false alarm | S4 "describe what something is ... rather than selling it" [read]; S24 [search] | "Helps you", "lets you" are plain and GOV.UK-style. Keep "to life", "at your fingertips", "in seconds". |
| W10 long dashes | false alarm alone | S3 §8 "weak alone" [read]; S11, S12, S13, S25 [search] | Models use more dashes; so do many editors. Count density only. Never act on one dash. |
| W11 Title Case headings | supported; older than AI | S6 title case in headings [search]; S3 §20, S2 [read] | US headline style is old. Names of places and books are title case by right. |
| W12 "No X. No Y." | supported; disputed | S3 §2 rows of fragments [read] | S2 gives "Points, tiers, vouchers. No app required." as a good example. One fragment is fine. |
| W13 helper repeats label | supported | S1 #19, S3 §24 [read] | Countable (A12). |
| W14 mixed registers | not found | house rule only | Keep; it is ours. |
| E6 stock edge states | supported | S2 missing states, no skeletons [read]; S4 error copy [read] | |
| E7 control and display alike | not found | none | Quality fault. Keep as such. |
| E8 phone page is folded desktop | partly | S2 "h-screen on mobile" [read] | |
| E9 left-overs | supported | S1 S10, S12; S2 lorem ipsum [read] | |
| E10 praise nobody gave | supported | S2 "Jane Doe", round numbers, "trusted by leading brands" [read] | |
| E11 dead links | not found | none | Quality fault. |
| E12 form-letter legal pages | older than AI | none as AI tell | Generator-filled legal templates predate AI. Keep as quality. |

Tally of 43 rows. Supported, with or without a caution: 27. Partly supported: 5 (D7, D14, E8, W3, W9). Not found as an AI sign: 7 (D4, D5, D15, D16, E7, E11, W14; plus the sticky half of D17). Older than AI as the main verdict: 3 (W6, W8, E12); an older-than-AI caution on 6 more (E1, D1, D10, D11, W11, the sales half of W3). False alarm alone: 1 (W10); partly false alarm: W5, W9.

## 4. Signs to add, with a way to count each

| id | sign | source | how to count on the rendered page |
|---|---|---|---|
| A1 | Eyebrow above every heading | S4 [read] | h2/h3 whose previous visible sibling is text of 13px or less with `text-transform: uppercase` or letter-spacing of 0.05em or more. Field `eyebrowHeads` of `headings`. |
| A2 | Icon tile above a heading | S1 #18, S5 [read] | h2/h3/h4 whose previous sibling is an svg or img, or a box under 80px wide holding one svg. Field `iconAboveHeading`. |
| A3 | Big-number stat row | S1 #6, S4 [read] | Text nodes of 24px or more matching `/^[\d,.%$+KMB×]+$/`, two or more. Field `heroNumbers`. |
| A4 | Default face for text and display | S1 #8, S2, S5 [read] | First family of body and h1, both in {inter, roboto, arial, helvetica, open sans, system-ui, segoe ui, -apple-system}. Field `genericFace` (0/1). |
| A5 | Purple-blue gradient; neon glow on dark | S1 #3, #5, S2 [read]; S22 [search] | Gradients whose colour stops have hues 220 to 290; box-shadows with 0 offset, blur 20px or more, a saturated colour. Fields `violetGradients`, `glows`. |
| A6 | One accented word in a headline | S4 [read] | h1/h2 with a child span whose colour, font-style or weight differs from the heading. Field `accentWordHeads`. |
| A7 | Fade-up on every section; uniform hover lift | S2, S4 [read]; S1 #26 [read] | At load, elements below the fold with opacity under 0.1 or a translateY; after scrolling, how many became visible. Hover three cards; same transform on all. Fields `revealOnScroll`, `uniformHover`. |
| A8 | Template chrome in text: "→" on links, "A · B · C" meta, "WORD — fragment" labels, 01/02/03 markers | S4 trait 5 and numbered markers [read] | Regexes in part 7. Fields `arrowLabels`, `midDotMeta`, `dashLabels`, `numberMarkers`. |
| A9 | Generic CTA labels repeated | S1 S14 [read] | Buttons and links reading Get started, Learn more, Read more, Try now, Sign up: 3 or more on a page. Field `genericCTA`. |
| A10 | Heading echoed by the next line | S1 #19, S3 §24 [read] | Word overlap over 0.4 between a heading and the next block (S1 gives the code). Field `echoHeads`. |
| A11 | Inflated significance | S3 §13, S6 [read/search] | Pattern `significance` in part 7. |
| A12 | Chat residue and knowledge-limit lines | S3 §22, §23 [read] | Pattern `residue` in part 7. One hit is enough to act. |
| A13 | Round claims with no source | S2 [read] | Pattern `roundClaim` in part 7; the eye checks each for a source. |
| A14 | Stock fantasy names: Elara, Elias, Mara, Thorne, Eldoria, Whispering Woods | S18, S19 [search] | Pattern `fantasyStock` in part 7, on sample copy and on generator output shown on the site. Highly relevant here: a settlement generator that offers "Elara of the Whispering Woods" reads as a chatbot at once. |
| A15 | Every button primary | S1 #20, S2 [read] | Share of buttons with one identical background, weight and padding; flag above 0.6 with 3 or more buttons. Field `samePrimary`. |
| A16 | Bold-label lists | S3 §19, S10 [read/search] | li or p starting with strong/b whose text ends in a colon. Field `boldLabels`. |
| A17 | The new "tasteful" defaults | S4 traits 1 and 3 [read] | The eye only. S4 names a cream ground with a high-contrast serif and a warm-clay accent, and a broadsheet look of hairline rules, zero radius and dense columns, as current AI clusters. Our house law (serif, no radius, print, muted gold) sits close to both. Avoiding the SaaS kit is not enough; the cure is the subject's own material (part 6). |

## 5. Signs to drop or demote

| sign | action | reason |
|---|---|---|
| W10 long dashes | demote to "weak alone"; report per 1,000 words; never fix one dash | Writers and editors use them (S11, S12, S13, S25 [search]); S3 rates it weak alone [read]. Lone "—" in table cells means "none" and must not count. |
| D15 small phone targets, D16 controls with no name, E7, E11 | move to a quality list beside the tells | No source names them as AI signs. They are real faults of every era; mixing them in inflates the tell count. |
| D17 `stickyBars` | drop from the tell; keep `glass` | A fixed header is plain convention. |
| W2 `triadWords` | eye only, or chrome scope only | Rules text, stat lines and lists of real things are triads by nature. |
| W9 "helps you", "lets you", "allows you to", "designed to", "with ease" | drop from the pattern | Plain English; style guides prefer "you can" style. Keep the sales forms. |
| W3 bare fiction words (realm, journey, embark, delve, harness, testament, powerful, immersive) | drop bare forms; keep figurative phrases | They name things in a fantasy game: dwarves delve, a horse wears harness, a will is a testament, a wizard is powerful. |
| W5 "ultimately", "in other words", "the takeaway" | drop | Common in good human prose. |
| W8 "Oops!", "Awesome!" | keep, label "older than AI" | A 2010s product voice. The model tell is chat residue (A12). |
| E1 parts taken one by one | count the run only | Each part predates AI tools (S23 [search]); S1 gives the plain hero severity 1. |

A rule for the whole list: act on several tells together, never one. S3 says weak tells need company, and that people who judge by feel do little better than chance [read]. S17 [search] finds non-experts near chance and frequent model users highly accurate: the readers who notice are the ones who use these tools.

## 6. What reads as made by a person: things to do

From S2 principles 1, 5 and 6, S3 "keep the details that carry the voice", S4 grounding and restraint [read].

1. Show real output. Put a real settlement on the home page with its seed, unretouched, and let the visitor reroll it. S2: "Real screenshots beat mocked-up generic UI."
2. Exact counts with a source and a date. "4,812 settlements made since 2026-03-01, counted from the database on 2026-12-01." S2 prefers "1,284 partners" to "1,000+ users".
3. A named maker. A colophon or about page with a person's name, how the site is built, and why. [memory] colophons and changelogs are a personal-site habit; examples found [search].
4. Dated notes. A changelog in plain words, each line dated, including what broke. S3 keeps "dated, era-bound references".
5. Plain admissions of limits. "The map does not draw rivers yet." "Names repeat after about 300 rolls." S3 keeps mixed feelings and real caveats; S4: errors say what went wrong and how to fix it.
6. Uneven emphasis. One loud thing per page, the rest quiet. S4: "Spend your boldness in one place." S2: choose two to four effects per page.
7. The subject's own material. Fold-outs, ledger ruling, wax, ink, dice: what tabletop players handle. S4: distinctive choices come from "the subject's industry, subject matter, materials, and vernacular".
8. Opinions and choices you can explain. "We do not generate elves by default; here is why." S3 keeps "a first-person choice the writer can explain".
9. Specific odd detail in sample copy. A tavern with a named dog and a debt; skip "a bustling hub of trade". S3 keeps "a specific, unusual detail".
10. Plain verbs on controls, and the same word through a flow. S4: "Publish" leads to "Published".

## 7. Corrections to the counter's word patterns (exact text)

First, scope. The counter reads all of `document.body.innerText`. On this site that holds three kinds of text: site chrome, fiction produced by the generator, and rules text from the compendium. The patterns are tuned for chrome. Proposed: mark fiction and rules with `data-tells="content"` (or match existing classes), and report every W field twice, `w.chrome` and `w.content`.

```js
const SKIP = 'table, pre, code, kbd, blockquote, q, [data-tells="content"], [data-tells="skip"]';
const blocks = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,p,li,dt,dd,figcaption,label,summary,button,a,[role=button]'))
  .filter((e) => e.getClientRects().length && !e.closest(SKIP) && !e.querySelector('p,li,h1,h2,h3,h4'));
const chromeText = blocks.map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
```

Replacements for `P` (each tested by reading only; run them on the sample pages before freezing):

```js
// W3 split in two. Bare fiction words removed (realm, journey, embark, delve, harness, testament, powerful, immersive, robust, ultimate, truly, absolutely, curated, bespoke, unveil, comprehensive).
stockModel: /\b(?:delv(?:e|es|ed|ing) into|tapestry of|testament to|pivotal|intricate|intricacies|showcas(?:e|es|ed|ing)|underscor(?:e|es|ed|ing) (?:the|its|their|how)|meticulous(?:ly)?|bolster(?:s|ed)?|garner(?:s|ed)?|interplay|ever[- ]evolving|evolving landscape|in the heart of|nestled (?:in|among|within|between)|rich (?:cultural |storied )?(?:heritage|history|tapestry)|vibrant)\b/i,
stockSales: /\b(?:seamless(?:ly)?|effortless(?:ly)?|elevate[sd]? (?:your|the)|unleash (?:your|the)|unlock (?:your|the|new|endless)|empower(?:s|ed|ing)?|supercharge[sd]?|streamline[sd]?|leverag(?:e|es|ed|ing)|cutting[- ]edge|game[- ]chang(?:er|ing)|next[- ]level|world[- ]class|state[- ]of[- ]the[- ]art|all[- ]in[- ]one|look no further|say goodbye to|harness(?:es|ed|ing)? the power|reimagin(?:e|es|ed|ing)|treasure trove|embark on (?:a|an|your) (?:journey|adventure|quest)|dive (?:in|into|deep)|deep dive|powerful (?:tools?|features?|generator|engine|platform)|intuitive (?:interface|design|tools?)|immersive (?:experience|worlds?)|stunning (?:visuals|maps|results|detail)|breathtaking|captivating)\b/i,
// W1 narrowed: needs a frame word after the negative, so "not hostile, but wary" in fiction passes.
notJust: /\b(?:not|isn['’]t|aren['’]t|wasn['’]t|doesn['’]t|don['’]t) (?:just|only|merely|simply) (?:a|an|the|about|for)\b|\bmore than (?:just|a mere) (?:a|an)\b|\b(?:it|this|that)['’]s not (?:just )?(?:a|an|about)\b[^.!?]{1,60}[.;,—–] ?(?:it|this|that)['’]s\b/i,
// xNotY: keep in hits for the eye; do not count toward the total. "Strength, not Dexterity" is rules text.
// W2 chrome only, lowercase items only, so lists of names and abilities pass.
triadWords: /\b[a-z][a-z'’-]{3,}, [a-z][a-z'’-]{3,},? (?:and|or) [a-z][a-z'’-]{3,}\b/,
// W4 narrowed: "Here is the tavern" passes.
signpost: /(?:^|[.!?]\s)(?:here['’]s (?:everything|what|how|why)|below,? you['’]ll find|in this (?:section|guide|article),? (?:we|you)|let['’]s (?:dive|take a (?:closer )?look|explore|break (?:it|this) down|walk through)|everything you need to (?:know|get started|run|build))/i,
// W5 narrowed: "ultimately", "in other words", "the takeaway" removed.
closers: /(?:^|[.!?]\s)(?:in short|in summary|in conclusion|to sum up|at the end of the day|the bottom line|long story short|simply put)[,:]|\bthe (?:result|best part|catch|upshot)\?/i,
// W6 narrowed: "no matter how" in narration passes.
whether: /\bwhether you(?:['’]re| are) (?:a|an|new|just)\b/i,
// W7 narrowed: "hundreds of soldiers" passes; the claims move to roundClaim.
vague: /\b(?:countless|endless|limitless|infinite|boundless) (?:possibilities|options|combinations|adventures|worlds|stories|ideas|hours)\b|\ba myriad of\b|\ba wide (?:range|variety|array) of\b|\band (?:much|so much) more\b/i,
// W9 narrowed: "helps you", "lets you", "designed to", "came to life" pass.
benefit: /\b(?:at your fingertips|to the next level|in (?:mere |just )?seconds|with (?:just )?(?:a|one) (?:click|tap)|brings? (?:your|the) [a-z]+(?: [a-z]+)? to life|makes? it (?:easy|effortless|simple) to)\b/i,
// added
significance: /\b(?:stands? as a (?:testament|symbol|reminder)|plays? a (?:vital|pivotal|crucial|key|significant) role|underscores? (?:its|the|their) (?:importance|significance)|(?:a )?(?:lasting|enduring) legacy|indelible mark|setting the stage for|reflects? a broader)\b/i,
residue: /\b(?:I hope this helps|great question|you['’]re absolutely right|as of my (?:last|latest) (?:update|knowledge)|as an AI\b|feel free to (?:reach out|ask)|let me know if you['’]d like)|(?:^|\s)(?:Certainly|Of course)!/i,
roundClaim: /\b\d{1,3}(?:,000)+\+|\b\d+(?:\.\d)?[kKmM]\+|\b(?:thousands|millions) of (?:users|players|GMs|game masters|creators|adventurers|worlds|settlements)\b|\btrusted by\b/i,
fantasyStock: /\b(?:Elara|Eldoria|Elias|Thorne|Whispering (?:Woods|Pines|Hollow|Glade))\b/,
arrowLabels: /[→↗»]\s*$/,          // test on button and link text only
midDotMeta: /\S+ · \S+(?: [^·]{0,20})? · \S+/,
dashLabels: /^[A-Z][A-Z ]{2,}\s[—–]\s\S/,
numberMarkers: /^\s*0[1-9]\s*$/,   // test on visible text nodes of 16px or more
```

Other counter fixes:

- `emDashes`: count only `/[A-Za-z][  ]?—[  ]?[A-Za-z]/g`, so "—" alone in a table cell (meaning none) does not count. Report `emDashPer1k = emDashes * 1000 / words`.
- `headingsTitleCase` and `buttonsTitleCase`: chrome scope only. A settlement, tavern or book name is title case by right; mark generated names `data-tells="name"` and skip them.
- `emoji`: `\p{Extended_Pictographic}` also catches ⚔ ★ ♥ ✓ used as typographic marks. Count `\p{Emoji_Presentation}` as `emoji` and the rest as `symbols`, apart.
- `botVoice`: keep, and record it as older than AI in the census. Add `residue` beside it.
- `stock` hits in `w.content` (generator prose): report, do not fault the page; route to the generator's own word list, where "vibrant", "bustling", "nestled" and the A14 names are real tells of the output.

## 8. What could not be reached

Refused at the network (ERR_TUNNEL_CONNECTION_FAILED or name not resolved): en.wikipedia.org (the main prose source, S6), techcrunch.com, npr.org, lithub.com, flowingdata.com, arxiv.org, languagelog.ldc.upenn.edu, cjr.org, substack.com, optimizely.com, dev.to, utsubo.com, 925studios.co, mintlify.com, cs.stanford.edu, claude.com, muz.li, creativebloq.com, builtin.com, uxdesign.cc, superdesign.dev, capitalandcompute.net, 21st.dev, brafton.com, kennethreitz.org, maggieappleton.com, shakuro.com, getbootstrap.com, news.cornell.edu, huggingface.co, pressgazette.co.uk, hai.stanford.edu. Refused by the host: api.github.com code search (401).
No route was sought around any of them. The encyclopaedia guide is known here only through search excerpts and through S3, which says it is built on it. Its exact current wording, and whether it names curly quotes and title case today, stay [search].
The GOV.UK "words to avoid" list was not read; whether it names "leverage" and "empower" is [memory].
