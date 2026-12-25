# SettlementForge: principles of use

How a page is built so that a game master can use it: what comes first, what stands together, what a page asks for and what
it answers. Two checklists follow, one for a page and one for the whole site. The appendix lists the research behind them.

- How the site **looks** (colours, type, space, buttons, pictures, movement) stands in part one of
  [`BRAND_AND_STYLE.md`](BRAND_AND_STYLE.md), with every value.
- How the site **speaks** stands in part two of the same guide.

Where this file touches looks or words, that guide decides.

## The aim

A game master has little time and knows the genre. SettlementForge gives them a settlement that hangs together, and a page that
lets them find what they need while people are waiting at the table. Two readers use every page. One skims: who rules here, and
why is it tense? The other builds a world and checks whether it all fits. The page serves the first at a glance and the second
on demand.

Coherence is what the site sells. A page that contradicts itself does more harm than an ugly one. The paper and the ink help
people trust it, until they get in the way of reading; then reading wins. The question for every decision: does this help
someone trust the place and run it sooner?

## The principles

### P1: Content first; the forge carries the difficulty

**Rule.** The first thing on a page is what can be used at the table. Forging without choosing anything gives a complete
settlement. Choices are for those who want them. Detail is one press away, under a heading that says what is there.

**Why.** Difficulty does not go away: what the program does not carry, the reader does. Food, law, trade, powers and faith are
the value of the site and are kept. Everything round them can recede.

**Here.** A dossier opens with the name, the size, who rules, what is wrong and what to play. A section with nothing to say is
not shown. The Forge page (`src/components/generate/LayeredConfigurationPanel.jsx`) always shows the few basic choices and
keeps the rest folded, each fold with a line on what it holds. The many choices behind the folds stay: these readers want them.

### P2: Show the causes

**Rule.** Say why a thing is as it is: too little food, so the prices rise, so the guard is hungry. A person, a power or a place
has the same name and the same state on every tab, in the PDF, in the Gallery and in a neighbour's dossier.

**Why.** An answer without a reason looks like a roll of dice. People who build worlds notice a contradiction at once, and then
trust nothing else on the page.

**Here.** A line that states a condition also names its cause, where there is one. A page that changes a settlement shows under
"What changes" what follows from the choice before it is saved. When the same fact is printed in two places, both read it
from one place in the code. A word that disagrees with the text beside it is a fault to be mended first.

### P3: Show what has changed

**Rule.** Where time has passed or a choice was made, the change stands before the state it led to.

**Why.** A change is what a reader looks for in a page full of facts. It is also what shows that the place is alive.

**Here.** "What changes" on every change page. Costs more, costs less, also added, also removed. In a dossier the state first,
then the reasons, then the detail. Strong ink and red are for what must not be missed, and the usual state stays quiet.

### P4: Quiet the rest

**Rule.** Importance comes from two things together: size, weight, place, ink. Never size alone. To make one thing stand out,
make its neighbours quieter. One thing on a page is seen first. Three levels in a part are enough.

**Why.** Where everything is loud nothing is heard. Most people can tell three levels apart and remember the odd one out.

**Here.** Title, body and label, as in the guide's section on type. Quiet text is the same brown, thinner. It is never a cold
grey and never a light weight. Test: half close your eyes. The name of the settlement and its state must still be there, and
one main action at most.

### P5: Space groups, boxes do not

**Rule.** What belongs together stands close. What does not stands apart. Then a heading, then a hairline. A box is the last
resort, and the guide lists the few things that have one.

**Why.** Distance is the cheapest sign that two things belong together. Each frame adds lines to look at, and a frame that ends
near the foot of the window looks like the end of the page.

**Here.** Distances come from the one scale. No box in a box. No tint behind a paragraph, no coloured line at its side, no
shadow on paper.

### P6: Write for the eye that skims

**Rule.** A heading says what is under it and begins with the word that matters. Facts stand as facts, text as text. The fact
most needed stands at the top left.

**Why.** People skim the headings to find the part, then look for the one fact. A fact in the middle of a paragraph is not found.

**Here.** Facts are a label and a value. Long lists are grouped under kinds. Things that explain each other stand on the same
tab, so that nobody has to remember one while reading the other. A page with several sections has "Jump to" under its head. A
passage written by AI is marked as such in words and in its own ink.

### P7: Never by colour alone

**Rule.** Whatever colour says, a word says too. The same holds for shape and place.

**Why.** Some readers do not see the difference between red and green, some print in black, some set their own colours. WCAG
1.4.1 asks for it.

**Here.** A state is a word in sentence case: "Under siege", "Prosperous". Ink and weight carry it as well, so it needs no
capitals. Capitals belong to the label over a section or in a table; a label's own rules are in
`src/components/new/labelLadder.js` and `src/domain/display/labelCase.js`, and an abbreviation such as NPC keeps its letters.
What is chosen is black and also told to a screen reader.

### P8: One main action, and the first press is right

**Rule.** Each part of a page has at most one main action. The others are quieter. An action looks as important as it is. The
first press for what the page is for is plain to see.

**Why.** One clear action is found faster than three equal ones. Those who press the right thing first mostly get to the end.

**Here.** On the Forge page the main action is to forge. In a dossier the actions are plain lines in the bookmark, so the text
comes first. Buying is the main action on Pricing and Account. Elsewhere it is a quieter one. Deleting is red and asks first, in its place
(`src/components/DeleteConfirmation.jsx`). The kinds of button and the smallest size to touch are in the guide.

### P9: The best moment and the end

**Rule.** Take care of the moment a settlement appears and of the last thing on every way through the site. A limit shows what
lies beyond it. It does not just say no.

**Why.** People judge an experience by its best or worst moment and by its end.

**Here.** Forging plays its steps to the end, for a few seconds that grow with the size, and closes with the seal
(`src/components/generate/PipelineReveal.jsx`). Nowhere else does the site wait on purpose. After forging, the next step is
named. A visitor who has used up the free settlements of the day sees what an account holds
(`src/components/AnonTierTeaser.jsx`). Nothing hurries the reader: no countdown, no "only today".

### P10: Say what is happening, let people go back

**Rule.** Whatever takes longer than a moment says what it is doing. What cannot be undone asks first and names what will be
lost. An error says what happened and what to do now.

**Why.** A page that stays silent looks broken. People who have written notes for months must not lose them to one press.

**Here.** Forging names its steps. A waiting button turns its wheel and cannot be pressed twice. Questions are asked in place,
where the button was, with "Cancel" beside them. A change page changes nothing until "Save". When a part of a page
fails, the rest stays and the part offers another try (`src/components/FeatureErrorBoundary.jsx`).

### P11: The reader's words, the same everywhere

**Rule.** Use the words of the table: settlement, power, crisis, dossier. Never a word from the inside of the program. The same
action has the same name and the same place on every page. A tab, a link and a table behave as they do on any other site.

**Why.** People expect a page to work like the pages they know. Each exception has to be learned.

**Here.** Forge, Library, Realm, Compendium and Gallery are five different places and must not be taken for one another. "Save",
"Share", "Visit" and "Delete" are called that everywhere. New work uses the shared button and the tokens, and no colour is
written by hand.

### P12: One paper, used to its edges

**Rule.** Every page stands on the same paper, and the paper grows with the window. A line of text runs the paper's full length and stops only at
something that stands beside it. The letters grow with the paper. The paper ends with its last line. Text is never set in columns.

**Why.** A page that keeps a narrow strip in a wide window makes people scroll past empty room. A page that changes its width from one press to the next
makes them look for its edge again.

**Here.** The law of space and its measures are in the guide's section on space. Things that belong beside each other stand so: cards, names to
press, the column "What changes". Rows of them take fewer columns by themselves on a tablet and a phone. A dossier has a paper of its own, for its
bookmark. The painting stays visible round the paper and never lies directly under text.

## Per-page review checklist

For every page. Section 12 of [`BRAND_AND_STYLE.md`](BRAND_AND_STYLE.md) has a second, shorter list for looks.

1. Purpose: after five seconds, can a game master say what this page is for and what to do next?
2. Grouping: with your eyes half closed, do the parts stand out by distance alone?
3. Does it do its job: can the reader finish what the page is there for? In a dossier: are the facts for the table there before the detail?
4. The way through: does the page follow from the one before and lead to the next, with no dead end?
5. Best moment and end: does the page end on something useful? Is there no trick that hurries the reader?
6. Order of importance: two signs together, never size alone, three levels, one thing seen first?
7. Its own character: can nobody mistake it for its neighbours (Library, Gallery, Compendium, Realm)?
8. Place: does each part stand where its importance puts it? Is deleting small and set apart?
9. First press: is the right one plain, with nothing drawing the eye away from it?
10. Names: does every button do what it says, and is it called what it is called elsewhere?
11. Main action: one at most in each part, the rest quieter?
12. Waiting: does every press answer at once, and does whatever takes longer say what it is doing?
13. Words: only words of the table, none from inside the program?
14. Mistakes: are starting values sensible, does what cannot be undone ask first, is there always a "Cancel"?
15. Errors: does each say what happened and what to do now, limits included?
16. Memory: is everything needed on the page, so that nothing has to be remembered from another?
17. Skimming: do headings begin with the word that matters? Are facts and text easy to tell apart?
18. Choices: as few as the step needs, long lists under kinds, nothing that only decorates?
19. Depth: basics first, the rest folded with a line on what is there, and nothing hidden that is used all the time?
20. Boxes: only where the guide allows one, none inside another?
21. Change: where something has changed, is that what one sees first?
22. Empty: does it say what will stand here and how to begin?
23. Every reader: section 11 of the guide, line by line?
24. Sameness: do names, places and looks of shared actions match the rest of the site?
25. Trust: can the reader see where a state comes from? Is what a shared page leaves out said openly? No typing errors?
26. Space: the one paper, every line to its end or to what stands beside it, text in one column, the paper ending with the last line, no width of the page's own?
27. Step by step: will the reader want the right thing, see the control, understand it, and see that it worked?
28. At the table: can the facts be found in seconds? Does the PDF hold the same facts?
29. Coherence: does everything agree, with the same names everywhere and the reasons in sight?

## Whole-system review checklist

1. What the site is: is it clear everywhere that a settlement is worked out from causes?
2. Places: do the names in the menu match what people expect to find there? Where does a forged settlement go, and where is the Gallery different from the Library?
3. Finding the way: is the menu the same everywhere, is it plain where one is, and can one reach the Forge and the Library from any page?
4. Sameness: are Save, Share, Import, Export and Delete called the same and placed the same on every page?
5. Tokens: is every colour, size and distance taken from the token files, and are the last ones written by hand being replaced?
6. Whole ways through: from the first visit to the first dossier; from a dossier to a shared link; from the Gallery to one's own Library; from free to paid. Does each step answer?
7. Signing up and buying: is it offered where the reader has seen the use of it, and is it short?
8. Pricing: few plans, plain differences, one that is recommended, readable on a phone?
9. First visit: does a new reader reach a usable dossier quickly, by doing, and do empty pages help them on?
10. Those who come often: can they repeat a set-up, work on several settlements at once and skip what they know?
11. Help: does it stand where the question comes up, and can the Compendium be searched?
12. Speed: does everything answer at once, with forging as the only place that takes its time?
13. Trust: do causes, results and what is said about their origin hold together on every page?
14. Best moment and ends: is the appearance of a settlement still the best moment, and does every way through end well?
15. Every reader: does the whole site meet WCAG 2.2 AA, and does a part that fails leave the rest standing?
16. Coherence at size: do many settlements and their neighbours still agree with each other?
17. Looks against reading: has the page been used under time pressure at a real table, and did the paper never get in the way?
18. The review itself: does each finding name the rule, the place, how bad it is and what to do? Does it also say what is good and must stay?

## Appendix: research sources

Read once and kept for reference. The titles are short notes on what each source says.

### Questions a review asks

- **Nielsen Heuristic 1: Visibility of System Status (esp. in dense/long-running simulation displays)** (high relevance): https://www.nngroup.com/articles/usability-heuristics-complex-applications/
- **Nielsen Heuristic 2: Match Between System and the Real World (speak the GM's domain language)** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Nielsen Heuristic 3: User Control and Freedom (emergency exits, undo, no lost work)** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Nielsen Heuristic 4: Consistency and Standards (internal + external + platform conventions)** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Nielsen Heuristic 5: Error Prevention (before Heuristic 9 error messages)** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Nielsen Heuristic 6: Recognition Rather Than Recall (minimize memory load across a deep tool)** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Nielsen Heuristic 7: Flexibility and Efficiency of Use (accelerators for power-user GMs)** (high relevance): https://www.nngroup.com/articles/usability-heuristics-complex-applications/
- **Nielsen Heuristic 8: Aesthetic and Minimalist Design + progressive disclosure of depth** (high relevance): https://www.nngroup.com/articles/usability-heuristics-complex-applications/
- **Nielsen Heuristic 9: Help Users Recognize, Diagnose, and Recover from Errors** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Nielsen Heuristic 10: Help and Documentation (in-context, task-focused, concrete)** (high relevance): https://www.nngroup.com/articles/help-and-documentation/
- **Heuristic Evaluation method: how the review itself is run (severity, multiple evaluators, strengths + violations)** (med relevance): https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/
- **Cognitive Walkthrough: the 4 first-time-user questions per task step (learnability lens)** (high relevance): https://www.nngroup.com/articles/cognitive-walkthroughs/
- **5-Second Test: first-impression comprehension of a single page** (high relevance): https://www.smashingmagazine.com/2023/12/five-second-testing-case-study/
- **First-Click Test: does the first click land on the right path?** (high relevance): https://www.userinterviews.com/ux-research-field-guide-chapter/first-click-testing
- **Information Architecture & Findability: structure that matches the GM's mental model** (high relevance): https://www.nngroup.com/articles/ia-study-guide/
- **Conversion / Funnel & Pricing review: anon→free→premium activation and upgrade path** (high relevance): https://goodui.org/
- **Accessibility: WCAG 2.2 POUR (Perceivable, Operable, Understandable, Robust)** (med relevance): https://www.w3.org/TR/WCAG22/
- **Laws of UX: Cognitive Load, Miller's Law (chunking), Hick's Law & Choice Overload** (high relevance): https://lawsofux.com/cognitive-load/
- **Laws of UX: Aesthetic-Usability Effect, Jakob's Law, Fitts's Law, Doherty Threshold** (high relevance): https://lawsofux.com/
- **Laws of UX: Peak-End Rule, Goal-Gradient & Zeigarnik (motivation through the funnel & sessions)** (med relevance): https://lawsofux.com/peak-end-rule/
- **Refactoring UI: visual hierarchy, constrained systems, and spacing-as-grouping** (high relevance): https://www.refactoringui.com/
- **Content Design: concise, scannable, objective writing & scan-pattern-aware layout** (high relevance): https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/
- **Web Credibility / Trust (Stanford Web Credibility Guidelines, B.J. Fogg)** (high relevance): https://en.wikipedia.org/wiki/Stanford_Web_Credibility_Project
- **Onboarding & Empty States: first-run activation and 'no data yet' moments** (high relevance): https://www.appcues.com/blog/user-onboarding-ui-ux-patterns
- **TTRPG audience fit: runnable-at-the-table content & scannable reference design** (high relevance): https://thedmlair.com/blogs/news/43-must-have-rpg-tools-for-game-masters
- **TTRPG audience fit: coherence & plausibility of the simulated world (the depth promise)** (high relevance): https://inkwellideas.com/worldbuilding/worldbuilding-local-area-design/worldbuilding-local-area-design-settlements/

### Layout and grouping

- **Start with too much whitespace, then remove** (med relevance): https://refactoring-ui.nyc3.cdn.digitaloceanspaces.com/Refactoring%20UI%20-%20Start%20with%20too%20much%20white%20space.pdf
- **Codify a spacing scale (8-pt grid), spaced perceptually not linearly** (high relevance): https://www.ajnisbet.com/blog/refactoring-ui
- **Proximity: spacing encodes relationship (tight within, loose between)** (high relevance): https://www.nngroup.com/articles/common-region/
- **Common Region: containers group, but boxes overpower whitespace: use sparingly** (high relevance): https://www.nngroup.com/articles/common-region/
- **Three levels of dominance / explicit focal point** (high relevance): https://www.smashingmagazine.com/2015/02/design-principles-dominance-focal-points-hierarchy/
- **Reading patterns: F-pattern is a failure mode; format to redirect the eye** (high relevance): https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- **Reading gravity: Gutenberg / Z-pattern for sparse top-level layouts** (med relevance): https://everydayconcepts.io/gutenberg-diagram
- **Alignment & a shared invisible grid** (high relevance): https://learnvisual.design/layout-spacing
- **Don't fill the screen by default: constrain width & measure** (high relevance): https://www.ajnisbet.com/blog/refactoring-ui
- **Manage data density high-level → low-level; offer rhythm not uniform packing** (high relevance): https://paulwallas.medium.com/designing-for-data-density-what-most-ui-tutorials-wont-teach-you-091b3e9b51f4
- **Chunking for skimming and memory** (high relevance): https://www.nngroup.com/articles/chunking/
- **Similarity & repetition create rhythm and encode role** (med relevance): https://ixdf.org/literature/topics/gestalt-principles
- **Balance: symmetry = calm/stability, asymmetry = tension/energy** (med relevance): https://ixdf.org/literature/topics/symmetry
- **Intrinsic/responsive layout: let content size itself, set breakpoints by content** (med relevance): https://moderncss.dev/contextual-spacing-for-intrinsic-web-design/

### Order of importance

- **Hierarchy rides on three independent levers: size, weight, AND color: never size alone** (high relevance): https://www.sglavoie.com/posts/2023/09/09/book-summary-refactoring-ui/
- **De-emphasize to emphasize: turn down competitors rather than turning up the focal point** (high relevance): https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- **One dominant focal point per view; three perceivable levels of dominance is the ceiling** (high relevance): https://www.smashingmagazine.com/2015/02/design-principles-dominance-focal-points-hierarchy/
- **Button hierarchy: exactly one high-emphasis primary per region; secondary outline; tertiary/ghost recede** (high relevance): https://subux.pro/guides/article/button-hierarchy-primary-secondary-tertiary
- **Reduce borders: separate with spacing, background tints, and subtle shadow instead** (high relevance): https://howtoes.blog/2025/07/04/refactoring-ui-complete-book-summary-all-key-ideas/
- **Contrast tiers + color scarcity: neutral baseline, saturated color reserved for meaning** (high relevance): https://uxtbe.medium.com/designing-ui-for-dense-data-without-turning-the-screen-into-an-excel-spreadsheet-bad61c3c5cae
- **Front-load and format for scanning; good hierarchy overrides the default F-pattern** (high relevance): https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- **Whitespace as an emphasis tool: isolate to highlight, breathe to reduce clutter** (high relevance): https://www.smashingmagazine.com/2015/02/design-principles-dominance-focal-points-hierarchy/
- **Emphasize change over absolute values; let detail be explorable, not loud** (high relevance): https://uxtbe.medium.com/designing-ui-for-dense-data-without-turning-the-screen-into-an-excel-spreadsheet-bad61c3c5cae
- **Never let color be the sole carrier of emphasis (Von Restorff + WCAG 1.4.1)** (med relevance): https://lawsofux.com/von-restorff-effect/
- **Use the squint/blur test to validate hierarchy and check for competing emphasis** (med relevance): https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- **Stat-block usability: emphasize the few numbers used constantly, recede the reference detail** (high relevance): https://medium.com/theuglymonster/ttrpg-character-sheets-are-art-e5ebc7a31acf

### Seeing and deciding

- **Gestalt: Common Region (containers create groups, and override proximity/similarity)** (high relevance): https://www.nngroup.com/articles/common-region/
- **Gestalt: Proximity & Similarity (spacing and shared traits do the grouping work)** (high relevance): https://www.nngroup.com/articles/gestalt-proximity/
- **Hick's Law (decision time grows ~log with number of options): and where it breaks for experts** (high relevance): https://lawsofux.com/hicks-law/
- **Miller's Law (7±2): chunk, but do NOT cap menus at seven** (high relevance): https://lawsofux.com/millers-law/
- **Jakob's Law (users expect your app to work like the others they know)** (high relevance): https://lawsofux.com/jakobs-law/
- **Von Restorff / Isolation Effect (the thing that differs is remembered)** (high relevance): https://lawsofux.com/von-restorff-effect/
- **Serial-Position Effect (primacy + recency: ends are remembered, middles fade)** (med relevance): https://lawsofux.com/serial-position-effect/
- **Peak-End Rule (experiences are judged by their peak and their ending)** (high relevance): https://lawsofux.com/peak-end-rule/
- **Aesthetic-Usability Effect (beauty is read as usability, trust, and value)** (high relevance): https://lawsofux.com/aesthetic-usability-effect/
- **Cognitive Load Theory (minimize EXTRANEOUS load; preserve intrinsic)** (high relevance): https://www.nngroup.com/articles/minimize-cognitive-load/
- **Tesler's Law / Conservation of Complexity (irreducible complexity goes to system or user)** (high relevance): https://lawsofux.com/teslers-law/
- **Zeigarnik Effect (unfinished tasks create memorable, motivating tension)** (med relevance): https://lawsofux.com/zeigarnik-effect/
- **Doherty Threshold (sub-400ms response keeps users in flow; manage PERCEIVED performance)** (high relevance): https://lawsofux.com/doherty-threshold/
- **Fitts's Law (target acquisition time depends on distance and size; edges/corners are 'infinite' targets)** (med relevance): https://lawsofux.com/fittss-law/
- **Progressive & Staged Disclosure (show the common few first; defer the specialized many)** (high relevance): https://www.nngroup.com/articles/progressive-disclosure/
- **Scannability & F-Pattern reading (experts scan, they don't read; structure for the eye-path)** (high relevance): https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content-discovered/
- **Coherence & continuity as trust (audience-specific: GMs reject inconsistent lore instantly)** (high relevance): https://www.legendkeeper.com/

### Main actions and the way between pages

- **Replace generic CTAs with specific, action+object labels (strong information scent)** (high relevance): https://www.nngroup.com/articles/get-started/
- **One obvious primary action per screen; everything else visibly subordinate** (high relevance): https://lawsofux.com/hicks-law/
- **No dead ends: every terminal screen offers a next step or clear expectation** (high relevance): https://uxmag.com/articles/usability-tip-no-dead-ends-please
- **First-run / empty states are onboarding, not edge cases: guide to one activation action** (high relevance): https://www.useronboard.com/onboarding-ux-patterns/empty-states/
- **Fitts's Law + thumb zones: make primary CTAs large, reachable, and near the user's attention** (high relevance): https://lawsofux.com/fittss-law/
- **Repeat the primary CTA on long pages (sticky and/or bottom), but keep it the same single ask** (high relevance): https://dev.goodui.org/patterns/60/tests/46
- **Match accelerators and flexible paths to expert GMs without hiding the obvious path from novices** (high relevance): https://www.nngroup.com/articles/flexibility-efficiency-heuristic/
- **Use in-context links with strong scent to route GMs to deeper, related pages mid-narrative** (high relevance): https://www.nngroup.com/articles/information-scent/
- **Build a legible journey: minimize click depth, sequence steps to create momentum, show where you are** (med relevance): https://lollypop.design/blog/2026/january/wizard-ui-design/
- **Earn the scroll and anchor the primary CTA with visual dominance (contrast + whitespace)** (med relevance): https://www.smashingmagazine.com/2015/02/design-principles-dominance-focal-points-hierarchy/
- **Honor user control: make CTAs reversible and provide clear 'emergency exits' from any flow** (med relevance): https://www.nngroup.com/articles/user-control-and-freedom/
- **Carry momentum after the creative act: offer save/export/share/remix as the immediate next move** (med relevance): https://jackrighteous.com/en-us/blogs/guides-using-suno-ai-music-creation/suno-remix-covers-edits-settlements-studio

### First visit, empty pages, showing more on demand

- **Do, then learn: front the core action, not a tour (push vs. pull revelations)** (high relevance): https://www.nngroup.com/articles/onboarding-tutorials/
- **Empty states are the primary onboarding surface: three jobs: status, teaching, pathway** (high relevance): https://www.nngroup.com/articles/empty-state-interface-design/
- **Progressive disclosure: core few first, depth on demand; never hide what experts use often** (high relevance): https://www.nngroup.com/articles/progressive-disclosure/
- **Staged disclosure (the wizard) for linear creation: distinct from optional progressive disclosure** (high relevance): https://www.uxdatabase.io/newsletter-issue/04-staged-vs-progressive-disclosure
- **Reduce time-to-value ruthlessly: first value in minutes, required fields only if the engine can't run without them** (high relevance): https://foundey.com/blog/saas-onboarding-ux
- **Sensible defaults & the default effect: pre-decide the boring choices, keep them overridable** (high relevance): https://www.ux-bulletin.com/default-effect-in-ux/
- **Tesler's Law (Conservation of Complexity): the sim must absorb complexity the GM shouldn't** (high relevance): https://lawsofux.com/teslers-law/
- **Hick's Law: limit and chunk the choices at any one moment** (med relevance): https://lawsofux.com/hicks-law/
- **Teach in context with dismissible, non-blocking, recallable hints: avoid modal/tooltip overload** (high relevance): https://www.saasfactor.co/blogs/why-most-product-tours-fail-and-how-to-implement-contextual-onboarding
- **Slack-style scattered empty-slate onboarding: the app teaches itself as it's explored** (high relevance): https://userguiding.com/blog/slack-user-onboarding-teardown
- **Templates/prompts-as-defaults defeat the worldbuilder's blank page** (high relevance): https://www.worldanvil.com/features/worldbuilding-templates
- **Goal-gradient & endowed-progress: light-touch completion mechanics, sized for experts** (low relevance): https://learningloop.io/plays/psychology/goal-gradient-effect

### Restraint and density

- **Density is a strategy, not a defect: match it to the user and the task** (high relevance): https://www.nngroup.com/topic/information-density/
- **Progressive disclosure as the primary complexity-management primitive (max 2 levels)** (high relevance): https://www.nngroup.com/articles/progressive-disclosure/
- **Tesler's Law: complexity is conserved; the system should absorb it, not the user** (high relevance): https://lawsofux.com/teslers-law/
- **Restraint / 'less but better' (Rams): good design is as little design as possible, unobtrusive** (med relevance): https://www.vitsoe.com/us/about/good-design
- **Signal-to-noise ratio: signal is user- and task-dependent; reduce competing elements** (high relevance): https://www.nngroup.com/articles/signal-noise-ratio/
- **Visual hierarchy via size/weight/color: de-emphasize the secondary to make the primary powerful** (high relevance): https://www.refactoringui.com/
- **Maximize data density within reason (Tufte): high data-ink ratio, small multiples for comparison** (high relevance): https://www.edwardtufte.com/tufte/books_vdqi
- **Hick's Law: choices cost decision time; reduce options at the entry point** (med relevance): https://lawsofux.com/hicks-law/
- **Aesthetic-usability effect: but expert daily-use tools are less forgiving of form over function** (high relevance): https://www.nngroup.com/articles/aesthetic-usability-effect/
- **Design GM content to be runnable at-a-glance: separate prep-time depth from play-time reference** (high relevance): https://www.dndbeyond.com/posts/1890-preview-the-new-stat-block-design-in-the-2024
- **Content is the hero: chrome recedes so the substance leads (restraint in service of content)** (high relevance): https://givegoodux.com/signal-vs-noise-cleaning-up-visual-clutter-in-ui-design/

### Menus and finding the way

- **Jakob's Law: match the conventions GMs already know (top nav, familiar mental models)** (high relevance): https://lawsofux.com/jakobs-law/
- **Hick's Law: keep top-level choices few and prioritized** (high relevance): https://lawsofux.com/hicks-law/
- **Miller's Law: global nav and any single menu should sit within 7±2** (med relevance): https://lawsofux.com/millers-law/
- **Indicate the current location: the single most common nav mistake** (high relevance): https://www.nngroup.com/articles/navigation-you-are-here/
- **Tabs done right: one row, parallel content, never make users scroll the tab strip** (high relevance): https://www.nngroup.com/articles/tabs-used-right/
- **Local navigation as orientation + wayfinding, visually subordinate to global nav** (high relevance): https://www.nngroup.com/articles/local-navigation/
- **Breadcrumbs for deep hierarchies; for flat 1–2 level sites, just signal the section** (med relevance): https://www.nngroup.com/articles/breadcrumbs/
- **Search AND browse: synergy, not either/or; facets turn search into navigation** (high relevance): https://www.nngroup.com/articles/search-not-enough/
- **Flat-and-wide beats deep-and-narrow: minimize clicks to reach gameable content** (high relevance): https://www.nngroup.com/articles/flat-vs-deep-hierarchy/
- **Visual hierarchy via size/weight/color: primary vs secondary nav, de-emphasize utility actions** (high relevance): https://www.refactoringui.com/
- **Cross-linking interdependent entities: make the causal system navigable** (high relevance): https://kanka.io/
- **Clear, plain, scannable labels with strong information scent** (high relevance): https://www.nngroup.com/articles/menu-design/
- **Don't lose legacy links: redirect, never 404, when IA changes** (med relevance): https://www.nngroup.com/articles/breadcrumbs/

### Game masters and world builders

- **Prep-speed is the product: optimize ruthlessly for time-to-value (the 20-minute / one-page session prep)** (high relevance): https://slyflourish.com/eight_steps_2023.html
- **Generate actionable hooks grounded in motive/relationship, not paragraphs of flavor prose** (high relevance): https://slyflourish.com/eight_steps_2023.html
- **Front-load and structure for scanning: design for the 'layer-cake', not the F-pattern** (high relevance): https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- **Progressive disclosure: show the runnable few first, defer simulation depth to an obvious second level** (high relevance): https://www.nngroup.com/articles/progressive-disclosure/
- **Avoid feature-bloat overwhelm: the World Anvil cautionary tale vs the LegendKeeper focus** (high relevance): https://www.legendkeeper.com/world-anvil-alternative
- **Trustworthy generation = coherence + believability, with controlled imperfection: not algorithmic-looking output** (high relevance): https://www.cottageofeverything.com/blog/realism-believability-and-fantasy
- **Make the 'why' visible: transparency and explainability build trust in generated systems** (high relevance): https://arxiv.org/pdf/2412.20071
- **Let editing and re-roll be granular and lossless: lock what works, regenerate the rest** (high relevance): https://watabou.github.io/dungeon.html
- **Design explicitly for at-the-table use: glanceable, no page-flipping, everything-to-run-it in one place** (high relevance): https://theangrygm.com/fixing-crappy-character-sheets/
- **Treat print / PDF / export as a first-class GM workflow, not an afterthought** (high relevance): https://rosipov.com/blog/one-page-ttrpg-prep/
- **Defer signup and start from a populated example, never a blank slate** (high relevance): https://www.useronboard.com/onboarding-ux-patterns/empty-states/
- **Embrace high density for experts: but earn it with hierarchy, scan-anchors, and consistent rhythm** (high relevance): https://www.nngroup.com/articles/complex-application-design/
- **Structured data (factions, resources, NPCs) belongs in scannable, comparable tables: not prose** (med relevance): https://www.nngroup.com/articles/data-tables/
- **Support nonlinear, interruptible workflows and the GM's train of thought** (med relevance): https://www.nngroup.com/articles/complex-application-design/

### Voice, trust and feeling

- **Trustworthiness drives desirability far more than friendliness (the dominant tone lever for a paid creative tool)** (high relevance): https://www.nngroup.com/articles/tone-voice-users/
- **Calibrated trust through layered transparency: a coarse summary first, the full reasoning on demand (progressive disclosure for 'view the logic')** (high relevance): https://dl.acm.org/doi/10.1145/3374218
- **Determinism and reproducibility are the credible substance behind 'simulated, not generated' for an expert audience** (high relevance): https://workers.io/blog/deterministic-simulation-testing/
- **Anti-AI positioning is credible only as structural transparency, never as a slogan or a swipe at competitors** (high relevance): https://www.thestateofbrand.com/news/anti-ai-brand-market-positioning
- **Restraint signals maturity and confidence; delight must be subtle, earned, and never noisy** (high relevance): https://refactoringui.com/
- **Mature fantasy/parchment aesthetic = tone + restraint, with texture as seasoning and one disciplined accent** (high relevance): https://www.kittl.com/blogs/future-medieval-design-stl/
- **Empty states must communicate status, teach, and offer a path: and stay in character** (med relevance): https://www.nngroup.com/articles/empty-state-interface-design/
- **Error copy: plain, specific, never blaming, always constructive: and in trust-surface register** (med relevance): https://www.nngroup.com/articles/error-message-guidelines/
- **Tone is one identity, tuned per surface; consistency across surfaces is itself a trust signal** (med relevance): https://www.nngroup.com/articles/tone-of-voice-dimensions/
- **Pure simulation earns expert respect: Dwarf Fortress is the audience's reference point for 'emergent, not generated'** (high relevance): https://en.wikipedia.org/wiki/Dwarf_Fortress
- **Reduce friction by doing the math for the user and making pricing transparent** (med relevance): https://goodui.org/
- **Aesthetic-Usability Effect and Peak-End Rule: invest in the coherent surface and the two moments users remember** (med relevance): https://lawsofux.com/aesthetic-usability-effect/

### Readable for everybody

- **Body text contrast must clear 4.5:1; large/bold text 3:1: and parchment makes this harder, not easier** (high relevance): https://www.w3.org/TR/WCAG22/
- **Non-text contrast: borders, icons, focus rings, and meaningful graphics need 3:1** (high relevance): https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- **Focus must be visible AND meet Focus Appearance (2.4.13): >=2px-equivalent area, 3:1 state-change contrast** (high relevance): https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
- **Target size 24x24 is the WCAG floor; 44-48px is the usability target (Fitts's Law)** (med relevance): https://lawsofux.com/fittss-law/
- **Text over the painted background needs a guaranteed surface or scrim: test the worst-case image region** (high relevance): https://www.nngroup.com/articles/text-over-images/
- **Reading measure 45-75 characters (target ~66); long lines tire, short lines stutter** (high relevance): https://baymard.com/blog/line-length-readability
- **Line-height >=1.5 and the full Text Spacing override (SC 1.4.12) must not break the layout** (high relevance): https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
- **Color must never be the only signal (SC 1.4.1): pair it with icon, shape, weight, or label** (high relevance): https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html
- **prefers-reduced-motion: cut large/parallax/looping motion; keep sub-200ms opacity fades and focus transitions** (med relevance): https://web.dev/articles/prefers-reduced-motion
- **De-emphasize with weight and hue-shift, not washed-out gray: hierarchy and contrast can coexist** (high relevance): https://www.refactoringui.com/
- **Dyslexia/sustained-reading guide: left-align (never justify), avoid block-caps and italic for runs of text, prefer bold** (high relevance): https://cdn.bdadyslexia.org.uk/uploads/documents/Advice/style-guide/BDA-Style-Guide-2023.pdf
- **Accessibility improvements double as general legibility and elegance wins** (high relevance): https://www.smashingmagazine.com/2023/08/designing-accessible-text-over-images-part1/

### Sameness and shared parts

- **Consistency & Standards (Nielsen Heuristic #4): internal AND external** (high relevance): https://www.nngroup.com/articles/ten-usability-heuristics/
- **Jakob's Law: users prefer your product to work like everything else they know** (high relevance): https://lawsofux.com/jakobs-law/
- **Three-tier token architecture: primitive → semantic (alias) → component** (med relevance): https://m3.material.io/foundations/design-tokens
- **Semantic naming over value naming: name the intent, not the pixel** (med relevance): https://www.door3.com/blog/naming-design-tokens-guide
- **Systematize everything; design is constraints, not talent (Refactoring UI)** (high relevance): https://www.refactoringui.com/
- **Limited spacing scale (8-pt grid) creates rhythm, reduces decisions, signals trust** (high relevance): https://www.designsystems.com/space-grids-and-layouts/
- **Variant discipline: bound variants; separate visual weight from semantic intent** (med relevance): https://dev.to/ku5ic/why-i-separated-variant-from-intent-in-my-component-api-56k0
- **One canonical component per pattern; govern against component/variant sprawl** (med relevance): https://www.pathtoproject.com/blog/20240611-how-to-govern-component-sprawl-before-it-breaks-your-design-system
- **Consistency reduces cognitive load and behavioral consistency builds trust** (high relevance): https://darosoft.com/blog/consistent-ui-patterns/
- **Aesthetic-usability effect: coherent polish is perceived as more usable and earns goodwill** (high relevance): https://www.nngroup.com/articles/aesthetic-usability-effect/
- **Hick's Law: fewer, well-curated choices speed expert decisions** (high relevance): https://lawsofux.com/hicks-law/
- **Reuse genre conventions: the scannable stat block as a recognized pattern** (high relevance): https://valloric.github.io/statblock5e/

