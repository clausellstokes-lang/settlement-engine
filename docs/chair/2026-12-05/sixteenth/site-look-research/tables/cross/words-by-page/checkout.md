# Checkout: what the page says and leaves unsaid

Ours has one checkout capture, and it is the failure page reached after paying (house/20). The purchase modal and Stripe's own page were not captured. Peers give two pages, neither a filled cart, so every figure here rests on one or two sites and is thin.

## 1. Pages read

| site | class | weight | relevance | capture | how read |
|---|---|---|---|---|---|
| ours | house | | | house/20 (the dossier could not be verified) | record and picture, whole |
| D&D Beyond | 1a | 4 | 1 | none | not seen |
| Paizo | 1b | 3 | 1 | official-b/55 (empty cart) | record and picture, whole |
| DriveThruRPG | 1b | 3 | 1 | none | not seen: the path is closed to a visitor (CHAIR-VIEWING-NOTES.md:249) |
| LegendKeeper | 2 | 2 | 0.5 | worlds/32 (gift purchase) | record and picture, whole |

## 2. Table A: what the page says

| site | opening line | what it does | main button | words | topics in order |
|---|---|---|---|---|---|
| ours | "We couldn't verify this dossier" | names the failure | "Email support" | 60 | what failed, where to find the session number, whom to send it to |
| Paizo (1b) | "Your Cart (0 Items)" | names the state | none in the cart | 180 | empty cart, payment marks in the footer, the store around it |
| LegendKeeper (2) | "Give the gift of worldbuilding" | in-world call | "Buy Now" | 39 | what is given, $90 for a year, who it is for, who it is from, a way home |

## 3. Table B: topic by topic

| topic | default: a redesign would add it | class 1 present | weighted share | all alike | same job | ours | list |
|---|---|---|---|---|---|---|---|
| what is bought, named | yes | 0 of 1 | 0.25 | 1 of 2 | 0 of 1 | present: "this dossier" | keep |
| the price or total | yes | 0 of 1 | 0.25 | 1 of 2 | 0 of 1 | absent | add |
| ways to pay named | yes | 1 of 1 | 0.75 | 1 of 2 | 1 of 1 | absent: "Stripe receipt" only | not-ours |
| a line on safety of payment | yes | 0 of 1 | 0.00 | 0 of 2 | 0 of 1 | absent | left-out |
| a refund or cancel line | yes | 0 of 1 | 0.00 | 0 of 2 | 0 of 1 | absent | left-out |
| what happens next, or where the thing is | yes | 0 of 1 | 0.00 | 0 of 2 | 0 of 1 | present: "send it to support so the purchase can be recovered safely" | keep |
| who to write to | yes | 1 of 1 | 0.75 | 1 of 2 | 1 of 1 | present: "Email support" | keep |
| the empty or failure state in words | yes | 1 of 1 | 0.75 | 1 of 2 | 1 of 1 | present: "We couldn't verify this dossier" | keep |
| a way back | yes | 0 of 1 | 0.25 | 1 of 2 | 0 of 1 | absent: header and footer only | add |

Two cells checked by hand: Paizo "the empty or failure state in words" present (record heading "Your cart is empty"; the picture shows it under the cart heading); LegendKeeper "the price or total" present (picture only: "$90" beside "1 year"; the record does not hold the figure).

## 4. Table C: the small words

| item | ours | Paizo | LegendKeeper |
|---|---|---|---|
| contraction | "couldn't" in the heading, "could not" in the line under it | none | "Who's" |
| the page's title against its heading | title "Purchase Complete" (MEASURES:142), heading "We couldn't verify this dossier" | agree | agree |
| button | "Email support" | none in the cart | "Buy Now", "Return to Homepage" |
| the payment firm named | "Stripe receipt" | marks in the footer | none |

## 5. Table D: one thing under several words

| thing | their words, with counts | ours |
|---|---|---|
| the act of paying | "Cart" (Paizo); "Buy Now" (LegendKeeper) | "checkout session", "purchase", "Purchase Complete", "paid" on one page |
| the thing bought | the product's name (both) | "dossier" in the heading, "purchase" in the line |

## 6. Table E: economy and craft

| site | words (first screen chars) | opening words | points | words a point | devices (stock) | where devices sit, with a sample | working words plain / dressed |
|---|---|---|---|---|---|---|---|
| ours | 60 (331) | 5 | 3: the dossier was not matched; where the session number is; send it to support | 20 | 0 | none | 1 / 0 |
| Paizo | 180 (1,050) | 4 | 1 | 180 | 0 | none | 0 / 0 |
| LegendKeeper | 39 (193) | 5 | 4 | 10 | 2 (0) | opening, in-world: "the gift of worldbuilding"; labels as questions: "Who's it for?", "Who's it from?" | 1 / 2 |

Medians, three ways (class 1 alone; weighted; all alike) against ours: opening line 4, 4, 4.5 words against 5. Words a point 180, 180, 95 against 20. Devices a page 0, 0, 1 against 0. A device in the opening: 0 of 1 class 1, 0.25 weighted, 1 of 2 all alike; ours no. In a heading: 0 of 1, 0.00, 0 of 2; ours no. In a button or label: 0 of 1, 0.25, 1 of 2; ours no.

## 7. Our page, line by line

| block | words | mark |
|---|---|---|
| title "Purchase Complete" | 2 | carries none: it says the opposite of the heading |
| "We couldn't verify this dossier" | 5 | carries a point alone |
| "The paid checkout session could not be matched to this dossier." | 11 | repeats the heading |
| "Check your Stripe receipt for the session ID and send it to support so the purchase can be recovered safely." | 20 | carries a point alone |
| "Email support" | 2 | carries a point alone |

Words that can go without losing a point: about 13 (repeats 11, none 2), 33% of the 40 counted; the rest of the 60 is header and footer. The title is to be reworded rather than dropped.

## 8. The best lines seen

| line | site | why it works | suits a town generator's site |
|---|---|---|---|
| "Who's it for?" / "Who's it from?" | LegendKeeper | two fields asked as the visitor would ask them | no: ours sells no gift |
| "Your cart is empty" | Paizo | the state in four plain words | yes, for an empty or failed state |
| "Send your favorite game-master or storyteller a one-year subscription" | LegendKeeper | names the buyer, the receiver and the length in one line | no: no gift product |

## 9. Four lists for our page

Figures: class 1 present; weighted share; all alike. With one or two sites behind each, none of these is strong.

Ours says it; the large sites leave it unsaid (to weigh for cutting)
- The heading said twice: the line under it repeats it (11 words). No peer figure; section 7.
- The title "Purchase Complete" on a page that says the purchase was not verified (MEASURES:142).

The large sites say it; ours leaves it unsaid (to weigh for adding)
- The price or total: 0 of 1; 0.25; 1 of 2; same job 0 of 1.
- A way back: 0 of 1; 0.25; 1 of 2; same job 0 of 1. Ours has only the header and footer.
- Not ours: ways to pay named (1 of 1; 0.75; 1 of 2), because payment is taken on Stripe's own page; this is inferred from "Stripe receipt", and that page was not captured.

A usual redesign would add it; the large sites leave it unsaid (considered and left out)
- A line on the safety of payment: 0 of 1; 0.00; 0 of 2.
- A refund or cancel line: 0 of 1; 0.00; 0 of 2.

Ours and the large sites agree (keep)
- The failure state in words: 1 of 1; 0.75; 1 of 2.
- Who to write to: 1 of 1; 0.75; 1 of 2.

## 10. What could not be read

- D&D Beyond's checkout was not captured, and DriveThruRPG's is closed to a visitor: both not seen.
- No peer page shows a filled cart or a finished purchase.
- Ours: the purchase modal, Stripe's page and the success page were not captured.
