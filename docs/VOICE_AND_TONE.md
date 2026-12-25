# SettlementForge: the voice, and the signs a test holds

How the site speaks stands in part two of the guide, [`BRAND_AND_STYLE.md`](BRAND_AND_STYLE.md): who reads, the three voices, what a page may say,
how a sentence is made, one word for one thing, the texts by place, spelling, and what is never written. Read it before you write a line that a
reader sees. Where any other file says otherwise, the guide is right.

This page keeps what the guide does not say: how the ban on two signs is counted in the code, what to write in place of a long dash, and what a test
holds. Its three parts keep the numbers 3, 6 and 7, because tests and comments point to them.

## 3. Signs and spelling

The rules stand in chapter 18 of the guide. Two things belong here, since they are about the code and not about a page.

- **What counts as a long dash**: the sign itself (U+2014), and the ways to write it in code, `&mdash;` and `\u2014`. The shorter dash (U+2013) is no way
  round the rule. It stands between two figures and nowhere else.
- **What is read**: every text that can reach a reader. A comment in the code is not. A pattern that searches for a sign is not either.

## 6. In place of a long dash

A long dash always does a piece of work. Find out which, and take the plain sign that does it. When two fit, take the one that leaves one idea to a
sentence. That is nearly always the full stop.

| What the dash does | What to write | Example |
|---|---|---|
| It parts two whole thoughts | A full stop, and a new sentence | "The gate is shut. Nobody says why." |
| It adds a reason or what follows | "because", "and" or "so", or a full stop | "Bread is dear because the mill burned." |
| It spans a range | "to" | "any size from hamlet to metropolis" |
| It says what something is | A colon | "Bring proof: a claw, an ear or the head." |
| It opens a list | A colon | "Three things: the size, the road, the people." |
| It sets an aside apart | Commas, or brackets if a reader may skip it | "the reeve, a cousin of the smith, looks away" |
| It parts a label from its value | A colon | "Price: double" |
| It turns the thought round | A comma, or "but" | "not money, but a favour" |
| It holds the breath for effect | Nothing. Cut it. | "A crisis. The market is empty." |

In a sentence that is made of parts, such as a name and its explanation, the sign stands in the code that joins them. Mend it there, not in each part.

## 7. What a test holds

`tests/copy/voiceMechanics.test.js` looks for the long dash and the exclamation mark in five places.

| Where | How strictly |
|---|---|
| The copy files `src/copy/en.js`, `src/copy/landing.js`, `src/copy/pricingPage.js`, `src/copy/footer.js` and `src/copy/deityAuthoring.js` | None at all. An exception is declared by its exact words, with a reason. |
| Every text in `src/data/` and `src/domain/` | The number in each file can only fall. |
| Every text of a component, in any `.jsx` file | The same. |
| Every text in `src/generators/` | The same. A few labels that hold a dash on purpose are declared by their exact words, never by their file. |
| Names, scales and units of a rulebook in `src/data/` and `src/domain/` | None, but for the lines that the test lists. |

When a file has fewer than before, lower its number in the same commit. When it has more, change the text, never the number.

`tests/copy/proseLeak.test.js` renders the pages that put sentences together and looks for a word from inside the program: a key, a counter, a code.
<!-- @enforced-by tests/copy/voiceMechanics.test.js, tests/copy/proseLeak.test.js -->

The guide's chapter 21 lists the other tests that guard the words.
