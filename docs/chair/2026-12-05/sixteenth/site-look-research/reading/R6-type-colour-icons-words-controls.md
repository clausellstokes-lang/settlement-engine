# R6: Type, colour, icons, pictures, words, controls, and what to leave out

Reader: R6. Date: 2026-12-06. Pages opened with `tools/read.cjs`: 59 (55 opened, 2 refused, 2 failed to connect).
Marks: [read: address] means I opened that page and the claim is on it. [memory] means I did not read it this time.
[search] means it came from a search-engine summary only. Short quotes are the source's own words.

## 1. Type for long reading on a screen

- Line length: aim for an average of 45 to 90 characters per line, spaces included. Or 2 to 3 lowercase alphabets per line. [read: https://practicaltypography.com/line-length.html]
- Butterick: "The major flaw in many responsive web layouts? Insufficient attention to line length." [read: https://practicaltypography.com/line-length.html]
- WCAG 1.4.8 (level AAA): blocks of text no wider than 80 characters; not justified; line spacing at least space-and-a-half; paragraph spacing at least 1.5 times the line spacing. It asks for "a mechanism" (the browser counts), not that the page itself uses these values. [read: https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html]
- Line spacing: 120 to 145% of the point size. In CSS use a unitless line-height. [read: https://practicaltypography.com/line-spacing.html]
- Size: on the web, body text of 15 to 25 pixels. Fonts differ in apparent size at the same nominal size, so judge by eye. [read: https://practicaltypography.com/point-size.html]
- Headings: browser h1 is about 200% of body. "There is no typographic universe in which you need to double the point size to achieve emphasis." [read: https://practicaltypography.com/point-size.html]
- How many faces: "using more than one or two font families can produce a ransom-note effect and should be avoided"; also "shun overly fancy typefaces with poor legibility". [read: https://www.nngroup.com/articles/serif-vs-sans-serif-fonts-hd-screens/]
- Serif on screens: the old "sans-serif only" rule came from poor screens. On high-density screens, "there's no strong usability guideline in favor of using one or the other". [read: https://www.nngroup.com/articles/serif-vs-sans-serif-fonts-hd-screens/]
- Body text decides the look: start by making body text good. Avoid Times New Roman and Arial if you can choose. [read: https://practicaltypography.com/typography-in-ten-minutes.html]
- Capitals: harder to read at body size. Fine for headings shorter than one line, labels, captions. Never whole paragraphs. [read: https://practicaltypography.com/all-caps.html]
- Letterspacing: add 5 to 12% (0.05em to 0.12em) to all caps and small caps. Do not letterspace lowercase at body size. [read: https://practicaltypography.com/letterspacing.html]
- Bold and italic: pick one or the other, and use both as little as possible. "If everything is emphasized, then nothing is emphasized." With a serif font, italic for gentle emphasis, bold for heavier. [read: https://practicaltypography.com/bold-or-italic.html]
- Numerals: proportional figures for body text; tabular figures "are essential" for vertically aligned columns of numbers. Default figures are never wrong. Do not use oldstyle figures with caps. [read: https://practicaltypography.com/alternate-figures.html]
- Thin or unusual fonts can render fainter than their CSS colour; choose sturdier strokes or more contrast. [read: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html]

## 2. Colour

- Text contrast (WCAG 1.4.3, AA): at least 4.5:1. Large text at least 3:1. Large means 18pt (about 24px) or 14pt bold (about 18.5px). [read: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html]
- No rounding: 4.499:1 fails. #777777 on white is 4.47:1 and fails. [read: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html] [read: https://webaim.org/articles/contrast/]
- Applies to placeholder text and hover/focus text. Brand guidelines are no excuse; only logotypes are exempt. [read: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html]
- Enhanced (AAA, 1.4.6): 7:1 for normal text, 4.5:1 for large. [read: https://webaim.org/articles/contrast/]
- Text over gradients or background images still has to pass; test where contrast is lowest. [read: https://webaim.org/articles/contrast/]
- Non-text contrast (1.4.11): control boundaries, states and needed parts of graphics at least 3:1 against adjacent colours. Each state (hover, focus) counts. Browser-default controls are exempt; custom-styled ones are not. [read: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html] [read: https://webaim.org/articles/contrast/]
- An icon that sits beside a text label carrying the same meaning has no contrast requirement. [read: https://webaim.org/articles/contrast/]
- Colour must not be the only visual means of conveying information (1.4.1, level A). Examples it names: "required fields are red", "error is shown in red". [read: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html]
- A lightness difference of 3:1 or more counts as a second cue. But green-for-valid, red-for-invalid outlines still need another indicator. [read: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html]
- Links: a link styled exactly like body text does not fail 1.4.1, but it is a usability problem. All link text must still meet 4.5:1. [read: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html]
- How many accent colours: nothing I read gives a number. [memory: design systems usually use one primary accent plus status colours.]
- Light versus dark grounds: nothing read. [memory: NN/g reports positive polarity (dark text on light) reads better for most people with normal vision.]
- Pure green #00FF00 on white is 1.4:1; pure red 4:1; pure blue 8.6:1. [read: https://webaim.org/articles/contrast/]

## 3. Icons

- Most icons have no standard meaning. Only home, print, and the magnifying glass for search are near universal. [read: https://www.nngroup.com/articles/icon-usability/]
- "A text label must be present alongside an icon." Labels visible at all times, not on hover. [read: https://www.nngroup.com/articles/icon-usability/]
- An icon whose meaning is not clear is "mere eye candy" and "visual noise". [read: https://www.nngroup.com/articles/icon-usability/]
- 5-second rule: if it takes more than 5 seconds to think of an icon for a thing, an icon will not communicate it. [read: https://www.nngroup.com/articles/icon-usability/]
- Heart and star compete and mean different things on different sites. [read: https://www.nngroup.com/articles/icon-usability/]
- Keep icons simple and schematic; too much detail is unreadable at small sizes. [read: https://www.nngroup.com/articles/icon-usability/] [read: https://developer.apple.com/design/human-interface-guidelines/icons]
- Consistency: all interface icons should share "size, level of detail, stroke thickness (or weight), and perspective"; match icon weight to adjacent text. Use vector formats. [read: https://developer.apple.com/design/human-interface-guidelines/icons]
- Material Symbols come in three styles (outlined, rounded, sharp) with adjustable weight, fill, grade, optical size. Implies: pick one style. [read: https://m3.material.io/styles/icons/overview]
- Target size (WCAG 2.5.8, AA): at least 24 by 24 CSS pixels, or enough spacing that a 24px circle around each does not touch another. Inline links in sentences are exempt. [read: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html]
- Larger touch targets (44pt Apple, 48dp Material): not read this time. [memory]

## 4. Pictures and graphics

- Decorative images add no information: give them `alt=""`; better still, use CSS backgrounds. Only the author can decide decorative versus informative. [read: https://www.w3.org/WAI/tutorials/images/decorative/]
- Examples of decorative: borders, ambiance, eye-candy that repeats adjacent text, an image inside a link that already has text. [read: https://www.w3.org/WAI/tutorials/images/decorative/]
- A thematic break (scene change) should be an `<hr>`, not just an ornament image. [read: https://www.w3.org/WAI/tutorials/images/decorative/]
- Every image needs an alt attribute, even empty. Alt text should be accurate, succinct, not repeat nearby text, and not start "image of". [read: https://webaim.org/techniques/alttext/]
- Text inside images must meet the same contrast as text; prefer real text. [read: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html]
- Very ornate lettering can count as a graphic; then 3:1 non-text contrast applies. [read: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html]
- Carousels: a user failed a task when the answer was the biggest item on the page, because the panel auto-rotated every 5 seconds. Panels should change "only when users ask for it". [read: https://www.nngroup.com/articles/auto-forwarding/]
- Fancy formatting that looks like a banner is ignored (banner blindness). [read: https://www.nngroup.com/articles/auto-forwarding/]
- Users form an aesthetic first impression in about 50 milliseconds. [read: https://www.nngroup.com/articles/aesthetic-minimalist-design/]
- Image weight, lazy loading, hero images: not read. [memory]

## 5. Wording

- Write clearly: outline first; introduce, explain, summarize; stay on point; one idea per paragraph, main idea first; avoid slang and jargon; familiar words; active voice. [read: https://webaim.org/techniques/writing/]
- Inverted pyramid: most important information first; descriptive headings; "first words in each sentence should be information-carrying"; consider a summary at the top. [read: https://www.nngroup.com/articles/inverted-pyramid/]
- Reading level (WCAG 3.1.5, AAA): if text needs more than lower-secondary reading ability (names excluded), provide a simpler version or supplement. [read: https://www.w3.org/WAI/WCAG22/Understanding/reading-level.html]
- Buttons: sentence case, describe the action ("Save and continue", "Add another address"). Avoid more than one main call to action per page. [read: https://design-system.service.gov.uk/components/button/]
- Links: purpose clear from link text alone or with its sentence; context works best before the link. [read: https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html]
- Error messages, GOV.UK: say what went wrong and how to fix it; next to the field and in a summary at top; reuse words from the question; keep the user's answers. Avoid "invalid", "valid", "forbidden", "you forgot", jargon. "Read the message out loud." [read: https://design-system.service.gov.uk/components/error-message/]
- Error messages, NN/g: near the source; not shown too early (not on blur of an empty field); plain language; constructive; do not blame; preserve input. Puns instead of a clear "no results" were marked bad. [read: https://www.nngroup.com/articles/error-message-guidelines/]
- Empty states: never totally empty. Say what would appear and how to fill it; give a direct pathway (a button). Do not show "No records" while still loading. [read: https://www.nngroup.com/articles/empty-state-interface-design/]
- Helper and hint text: one short sentence, no full stop, no links. [read: https://design-system.service.gov.uk/components/radios/] [read: https://design-system.service.gov.uk/components/select/]
- Toggle and checkbox labels: positive and active; say what happens when on. Test: say the label aloud with "on/off" appended. [read: https://www.nngroup.com/articles/toggle-switch-guidelines/] [read: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/]
- Naming consistently: inconsistent use of icons or controls for the same thing slows users. [read: https://www.nngroup.com/articles/icon-usability/] [read: https://www.nngroup.com/articles/toggle-switch-guidelines/]
- Promotional copy like "Rewarding.Life.Style." is "content-free content". [read: https://www.nngroup.com/articles/auto-forwarding/]
- GOV.UK writing guide (www.gov.uk): could not connect. [memory: it targets a reading age of 9 and short sentences.]

## 6. Controls

- Radio versus checkbox: radios for exactly one of a mutually exclusive set; checkboxes for zero, one or many; lay out vertically, one per line; label clickable. [read: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/] [read: https://design-system.service.gov.uk/components/checkboxes/]
- Prefer radios to dropdowns where possible: all options visible, lower cognitive load. [read: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/]
- Dropdown thresholds differ by source: NN/g cites USWDS radios under 7, Material 6, IBM Carbon 3; past about 15 options use a combobox. [read: https://www.nngroup.com/articles/dropdown-list/]
- Baymard: dropdowns are generally poor for fewer than 5 or more than 10 options. On an optional dropdown, 55% of users opened it just to see inside, then closed it. More than 20 uncategorized options is "bewildering". [read: https://baymard.com/research-articles/drop-down-usability]
- In a long form, a compact dropdown is easy to overlook or mistake for completed, "so the selected default becomes a critical choice". [read: https://www.nngroup.com/articles/dropdown-list/]
- GOV.UK: the select is a "last resort"; users pinch-zoom it, miss that it scrolls, confuse focus with selection. Try asking a question that gives fewer options. [read: https://design-system.service.gov.uk/components/select/]
- Continuous values (a budget, a number) suit a numeric input or slider, not a selection. Known values (ages) are faster typed. [read: https://www.nngroup.com/articles/dropdown-list/]
- Sliders: hard to set precisely; use only when an approximate value is enough. Show value labels above or beside, not below. [read: https://www.nngroup.com/articles/gui-slider-controls/] Material: slider changes take effect immediately; avoid vertical range sliders. [read: https://m3.material.io/components/sliders/guidelines]
- Toggles: for immediate effect only. If a Submit button is needed, use a checkbox or radios instead. Use a high-contrast "on" colour; descriptors On and Off, if used, both present. [read: https://www.nngroup.com/articles/toggle-switch-guidelines/]
- Defaults, two views. NN/g: "Always offer a default selection for radio button lists"; select the most common choice. [read: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/] [read: https://www.nngroup.com/articles/radio-buttons-default-selection/] GOV.UK: do not pre-select radios for questions (users miss the question or submit the wrong answer); for settings a pre-selected default is fine. [read: https://design-system.service.gov.uk/components/radios/] [read: https://design-system.service.gov.uk/components/select/]
- Neutral choices: offer an explicit "None" radio rather than "no selection" [read: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/]; GOV.UK adds "None of the above" or "I do not know" where valid, placed last after an "or" divider. [read: https://design-system.service.gov.uk/components/radios/] [read: https://design-system.service.gov.uk/components/checkboxes/] "Any" and "Random" are not discussed by name in anything I read; the "explicit neutral option" rule is the nearest. [read: same pages]
- Options must be comprehensive and distinct; if not, offer "Other". [read: https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/]
- Order: most-to-least common can help, "with extreme caution"; "If in doubt, order alphabetically." [read: https://design-system.service.gov.uk/components/radios/]
- Number of choices: Hick's law, decision time rises logarithmically with equally likely choices; people subdivide into categories. [read: https://en.wikipedia.org/wiki/Hick%27s_law]
- Conditional reveal: only reveal a follow-up question, keep it simple, not on inline radios. [read: https://design-system.service.gov.uk/components/radios/]
- Tabs: only when sections are clearly labelled and the first is most relevant to most users. Not for content people read in order or compare. Try a table of contents first. [read: https://design-system.service.gov.uk/components/tabs/]
- Details (show/hide): for information only some users need. "Do not use the details component to hide information that the majority of your users will need." Some users avoid clicking it. [read: https://design-system.service.gov.uk/components/details/]
- Long forms: the number of fields matters more than the number of steps. Average checkout: 5.1 steps, 11.3 fields. [read: https://baymard.com/research-articles/checkout-flow-average-form-fields]
- Progressive disclosure and advanced settings: see section 7.
- Search and filters: small radios suit filters beside results, so filters do not distract from the results. [read: https://design-system.service.gov.uk/components/radios/] Otherwise not read. [memory]

## 7. Leaving things out

- Heuristic 8: "Every extra unit of information in an interface competes with the relevant units of information and diminishes their relative visibility." [read: https://www.nngroup.com/articles/aesthetic-minimalist-design/]
- But minimal is not sparse: "a minimalist design contains all necessary elements"; too few elements also fail. An ornate, textured, dense site can pass if all of it is needed. [read: https://www.nngroup.com/articles/aesthetic-minimalist-design/]
- Maximize signal (clear labels, plain language, helper text); minimize noise (irrelevant information, unexplained terms). "Every piece of content should have a purpose." [read: https://www.nngroup.com/articles/aesthetic-minimalist-design/]
- Progressive disclosure: show a few of the most important options first; the rest on request. Getting the split right matters: everything frequently needed up front. More than 2 levels usually fails. Label the way in clearly. [read: https://www.nngroup.com/articles/progressive-disclosure/]
- "The very fact that something appears on the initial display tells users that it's important." Decide by task analysis or frequency-of-use data. [read: https://www.nngroup.com/articles/progressive-disclosure/]
- Summaries first: users can stop at any point and keep the main point; "Cut unnecessary information." [read: https://www.nngroup.com/articles/inverted-pyramid/]
- Bold and caps everywhere defeat themselves. [read: https://practicaltypography.com/bold-or-italic.html] [read: https://practicaltypography.com/all-caps.html]
- Pages with too many calls to action: "try to simplify the page". [read: https://design-system.service.gov.uk/components/button/]

What game masters say (EN World threads read; rpg.stackexchange question pages refused, search-result snippets only):

- On a village generator: "a tendency to create very fantastic villages ... rather outlandish details"; "after 5 or so randomly generated villages, I already notice repetition." [read: https://www.enworld.org/threads/testing-a-random-village-generator-and-a-city-generator.636935/]
- Same thread: "If every village has weird stuff going on, then you're really overloading the players"; "Most villages should have hum-drum problems." [read: same]
- Same thread: "architectural details are unwelcome to me, because climate and geography tends to determine every feature of architecture"; what they want first is "the basis of the economy". [read: same]
- Same thread, designer's answer: a few elements always, then "a % chance depending on size" of more; Minimal, Normal and Everything modes. [read: same]
- Urban play: "without turning it into a Lonely Planet guide with bios of dozens of NPCs and businesses?" Replies: zone the city with a key; detail "just the important things, but only if the PCs take an interest"; unique buildings "No more than a three sentence paragraph". [read: https://www.enworld.org/threads/keeping-urban-campaigns-simple.250549/]
- A generator author: most generators "used the same rotated traits that after a while became very noticeable and formed a pattern". [read: https://www.enworld.org/threads/i-built-a-free-settlement-generator-for-ttrpgs.713995/]
- rpg.stackexchange search snippets: "Prepare the start location and a handful (two or three) locations ... and let your players show you where to add detail"; "You don't need to prepare the details of every little thing; rather, leaving some things unprepared often allows for room and freedom". [read: https://rpg.stackexchange.com/search?q=town+detail+prepare] (snippets only; the questions themselves returned 403)
- A search summary also reported a TableSmith generator that counts businesses but generates their details only on click. [search]

## 8. Rules a page can be checked against

| Rule | Source | Number | How to measure |
|---|---|---|---|
| Body text line length | practicaltypography line-length; WCAG 1.4.8 | 45-90 chars (WCAG max 80) | count characters per line at 1280px |
| Body line height | practicaltypography line-spacing | 1.2-1.45 (WCAG AAA 1.5) | computed line-height / font-size |
| Body text size | practicaltypography point-size | 15-25px | computed font-size |
| Font families | NN/g serif article | 1-2 | count distinct font-family in use |
| Heading not double body | practicaltypography point-size | under 2x | h1 size / body size |
| No all-caps paragraphs; caps letterspaced | practicaltypography all-caps, letterspacing | 0.05-0.12em | count caps blocks over one line; read letter-spacing |
| Tabular figures in number columns | practicaltypography alternate-figures | none | check font-variant-numeric in tables |
| Text contrast | WCAG 1.4.3 | 4.5:1 (3:1 large) | ratio per text colour pair, no rounding |
| Control and focus contrast | WCAG 1.4.11 | 3:1 | ratio of borders, focus rings, icons without labels |
| Colour not the only cue | WCAG 1.4.1 | none | by eye: errors, required, states have text or shape too |
| Icons have visible labels | NN/g icon usability | none | count icon-only controls (target 0, except search/home/print) |
| One icon style and weight | Apple HIG icons | none | by eye |
| Target size | WCAG 2.5.8 | 24x24 CSS px | measure bounding boxes of controls |
| Decorative images alt="" | W3C decorative; WebAIM | none | count img without alt; ornaments with non-empty alt |
| No auto-rotating panels | NN/g auto-forwarding | none | count auto-advancing elements (target 0) |
| One primary button per page | GOV.UK button | 1 | count primary-styled buttons |
| Button text names the action | GOV.UK button | none | by eye: no "Submit", "Click here" |
| Errors next to field, say fix, keep input | GOV.UK error message; NN/g | none | trigger errors; by eye |
| No empty empty-states | NN/g empty states | none | open lists with no items; count blank ones |
| Hints one short sentence | GOV.UK radios | 1 sentence | count sentences per hint |
| Dropdown option counts | Baymard; NN/g | avoid under 5; combobox over 15 | count options per select |
| Radios over dropdowns for few options | NN/g checkboxes vs radios | under 5-7 | count selects with few options |
| Settings have a default; "None"/neutral explicit | NN/g; GOV.UK select | none | count radio groups with no checked item |
| Toggles only for instant effect | NN/g toggles | none | count toggles inside forms with a Submit |
| Sliders only for approximate values | NN/g sliders | none | by eye |
| Disclosure depth | NN/g progressive disclosure | at most 2 levels | count nesting of hidden option groups |
| Hidden content not needed by most | GOV.UK details | none | by eye on what sits behind show/hide |
| Summary first in long output | NN/g inverted pyramid | none | by eye: is there a summary before detail |
| Reading level | WCAG 3.1.5 | lower secondary | readability score of interface text |

## 9. What I could not read

- www.gov.uk: two attempts, both ERR_TUNNEL_CONNECTION_FAILED. The GOV.UK writing guide claims above are [memory].
- rpg.stackexchange.com question pages /questions/1568 and /questions/2391: 403 "Just a moment" bot wall. Final. Only search-result snippets were read.
- Not attempted for lack of budget, so [memory]: dark mode and polarity; accent-colour counts; Apple and Material touch-target sizes; image weight, lazy loading and hero images; search and filter guidance; NN/g on accordions and tabs.
- Search-engine summaries (not opened) for Paizo, Goodreads and D&D Beyond prep advice: not used as [read].
