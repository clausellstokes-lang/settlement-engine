# Sample 2: Pricing

Your folder: `/tmp/claude-0/s/272501939186/scratchpad/samples/pricing/`. Route: `/pricing`. The study's pictures of the page today: `/home/user/wt/site-look/house/18-house-pricing-1440.png` and `-390.png`. Roadmap entry: 4.G (4.G1 above all). Plan: "2. Pricing".

## What the new side shows
1. The ruled table the law orders: plans as columns, with the free plan as a full first column. One style for all three plans. "MOST POPULAR" is gone (nothing is yet for sale).
2. One gold action on the page. Purchases are closed until launch, so a locked purchase button keeps the purple skin exactly as the product draws it today (`src/lib/launchGate.js:31-34`). Find what the page's buttons are today and keep their drawing.
3. Beside each button to buy: when the charge falls and how to stop it, in the fewest words. Take them from the Terms page's own sentences (`src/components/TermsPage.jsx`, about lines 108 to 115 and 177 to 183: billed monthly, cancel any time, access to the end of the paid period). If no existing words fit, propose NEW words, twelve at most.
4. One line on currency and tax. The repository proves neither (the price ids come from the environment; the code's default is `usd` at `supabase/functions/stripe-webhook/index.ts:63`; the checkout session sets no automatic tax, `supabase/functions/create-checkout/index.ts:598-655`). Set the line as "Prices are in US dollars. No tax is added at checkout." and mark it in your words table as NEW and UNPROVEN: the owner confirms the fact before it could ship.
5. The page's sentence on a realm that keeps living (`src/copy/pricingPage.js`, about line 32) is false as it stands (nothing on a server advances a world). It is replaced by the chair's corrected line, to the letter: "Set a realm to living, and when you come back after a week or a season the time has passed: wars resolved, prices moved, chronicles written."
6. The page's opening line, shown beside one line that keeps the page's own time (the roadmap's 4.G1 and your page's word table say what this means: the page says "in seconds" twice). Build both; the chair picks after seeing them. Say which you would pick and why.

## Both ways
The table with the tick and its key printed in words is the chair's pick and goes in the pair. The table with words in every cell goes in `alt/`.

## Facts you may print (each already on the page or in the code; check each yourself)
Wanderer: "Free / forever". Cartographer: "$5.99 per month". Founder: no price, "A founding place, held until launch". A one-time bundle at $2.99. Credit packs: 25 for $4.99, 60 for $9.99, 150 for $19.99. Surveyor at $14.99 a month exists in configuration and is NOT printed today: do not print it. The page's own claim: "The price on this page is the price at checkout. No setup fees, no seat math, no surprise renewals."

## At 390
One plan to a screen, each limit in plain values. The first screen shows a price.

## Words
759 today. About 664 after the lines the word table marks are cut. The first budget is 564: do not cut to it; say which POINTS would have to go to reach it, because those are the owner's.

## Signs today
40 at 1440 and 41 at 390: gradients 18, motion 7, echoed headings 4, "in seconds" twice.
