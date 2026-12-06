// gen2.cjs: the SECOND PASS of the Pricing sample (the chair's rulings, rulings/pricing.md). Writes ../new.html only.
//   The first cut's gen.cjs (and the alt/ forms it wrote) stay as they were.
//   Ruling 1: two plan columns; the Founder Charter its own section under the table.
//   Ruling 2: one table at both widths (the phone form is in ../extra.css, section E).
//   Ruling 3: the opening line, today's, in the house's words (decision 4).
//   Ruling 4: the realm sentence sits with the Simulation rows. Ruling 5: the engine row goes. Ruling 6: Surveyor cuts.
// Every word below is the product's own (src/copy/pricingPage.js, src/copy/en.js, the built page),
// except those listed as NEW in ../WORDS.md.
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, '..');

const OPEN = 'Forge a settlement in seconds. Then run the region for years.';  // ruling 3, to the letter

const T = 'T', N = 'N';
const PLANS = [
  { key: 'w', name: 'Wanderer', price: 'Free', sub: 'forever' },
  { key: 'c', name: 'Cartographer', price: '$5.99', sub: 'per month' },
];
const REALM = 'Set a realm to living, and when you come back after a week or a season the time has passed: wars resolved, prices moved, chronicles written.';
// A row: [label, Wanderer, Cartographer, options]. stack: at 390 the label takes its own line (ruling 2).
const GROUPS = [
  ['World generation', [
    ['Every settlement size', T, T],
    ['Library saves', '3', 'Unlimited'],  // order 2 (third reading)
    ['Custom gods, guilds, and goods', N, T],
    ['Import settlements from the Gallery', N, T],
    ['Share your settlements to the community Gallery', T, T],
    ['Gallery viewing', T, T],
  ]],
  ['Simulation', [
    ['The living Realm (advance time, neighbours)', N, T],
    ['Campaigns + a chronicle that writes itself', N, T],
    ['The self-ending war layer: sieges, coalitions, conquest', N, T],
    ['The living pantheon: deities contest converts and rise', N, T],
    ['Map chains', N, T],
  ], REALM],
  ['Exports', [
    ['The settlement export bundle', '$2.99 per settlement', T],
  ]],
  ['AI', [
    ['Narrative credits every month', N, '30'],  // order 1 (third reading)
    ['Credit packs', T, T],
    ['The Surveyor AI stages', N, 'Per task'],
  ]],
];

// The product's own drawing of a locked purchase button (Button.jsx launch skin, theme.js shimmer,
// AvailableAtLaunchPill.jsx), copied from the built page's DOM. One change: the label at 14 px (W-48).
const LAUNCH_STYLE = 'display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: 100%; min-height: 44px; padding: 12px 16px; border: 1px solid rgb(74, 58, 140); border-radius: 4px; --sf-btn-bg: linear-gradient(180deg, #3C3365 0%, #2B2158 42%, #1C1540 100%); color: transparent; font-family: Nunito, system-ui, sans-serif; font-size: 14px; font-weight: 800; cursor: not-allowed; opacity: 1; box-shadow: none; white-space: nowrap; flex-wrap: wrap; background-image: linear-gradient(100deg, rgb(217, 181, 102) 0%, rgb(243, 231, 198) 45%, rgb(217, 181, 102) 62%, rgb(217, 181, 102) 100%), linear-gradient(rgb(60, 51, 101) 0%, rgb(43, 33, 88) 42%, rgb(28, 21, 64) 100%); background-size: 220% 100%, 100% 100%; background-repeat: no-repeat, no-repeat; background-clip: text, border-box; animation: 3.8s ease-in-out 0s infinite normal none running sf-goldShimmer;';
const PILL_STYLE = 'display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 6px; background: rgb(243, 231, 198); color: rgb(106, 81, 31); font-family: Nunito, system-ui, sans-serif; font-size: 11px; font-weight: 700; white-space: nowrap; margin-left: 6px;';
const launchBtn = (label, aria) => `<button type="button" disabled class="sf-btn" data-skin="launch" aria-disabled="true"${aria ? ` aria-label="${aria}"` : ''} style="${LAUNCH_STYLE}">${label}<span data-launch-pill="" style="${PILL_STYLE}">Available at launch</span></button>`;

const BILLED = 'Billed monthly. Cancel at any time; access continues to the end of the period paid for.';

function action(key, phone) {
  if (key === 'w') return `<a class="sg-btn sg-btn--main pr-wide" href="/create">Start free</a>`;
  return `${launchBtn('Subscribe')}<p class="pr-terms">${BILLED}</p>`;
}
function price(p) {
  if (p.price) return `<span class="pr-price">${p.price}</span> <span class="pr-per">${p.sub}</span>`;
  return `<span class="pr-standing">${p.standing}</span>`;
}

function cell(v, form) {
  if (v === T) return form === 'tick'
    ? '<span class="sg-tick" aria-hidden="true"></span><span class="sg-vh">Included</span>'
    : 'Included';
  if (v === N) return 'Not included';
  return v;
}

function planTable(form) {
  const head = `<thead><tr><th scope="col">Capability</th>${PLANS.map((p) => `<th scope="col">${p.name}</th>`).join('')}</tr></thead>`;
  const priceRow = `<tr class="pr-price-row"><th scope="row">Price</th>${PLANS.map((p) => `<td>${price(p)}</td>`).join('')}</tr>`;
  const actRow = `<tr class="pr-act-row pr-stack"><th scope="row"><span class="sg-vh">Action</span></th>${PLANS.map((p) => `<td>${action(p.key)}</td>`).join('')}</tr>`;
  const body = GROUPS.map(([g, rows, note]) => `<tr class="sg-group"><th scope="rowgroup" colspan="3">${g}</th></tr>` +
    (note ? `<tr class="pr-note"><td colspan="3"><p>${note}</p></td></tr>` : '') +
    rows.map(([label, w, c, o]) => `<tr${o && o.stack ? ' class="pr-stack"' : ''}><th scope="row">${label}</th>${[w, c].map((v) => `<td class="pr-fig">${cell(v, form)}</td>`).join('')}</tr>`).join('')).join('');
  return `<div class="sg-table-wrap"><table class="sg-table pr-plans">${head}<tbody>${priceRow}${actRow}${body}</tbody></table></div>`;
}

const PACKS = [['25 credits', '$0.20', '$4.99'], ['60 credits', '$0.17', '$9.99'], ['150 credits', '$0.13', '$19.99']];
const TASKS = [
  ['Ask the analyst', 3, '$0.60'], ['Compose a prose brief', 4, '$0.80'], ['Interpret a session', 5, '$1.00'],
  ['Parley in character', 3, '$0.60'], ['Compile homebrew content', 6, '$1.20'], ['Construct a settlement from intent', 6, '$1.20'],
  ['Construct a realm from intent', 8, '$1.60'], ['Compose an autonomous run', 4, '$0.80'], ['Narrate a settlement', 5, '$1.00'],
  ['Narrate daily life', 4, '$0.80'], ['Narrate a progression', 6, '$1.20'],
];

function page({ form, open }) {
  return `<!-- Sample 2, Pricing: the new side. Private working material; mounted by grammar/mount.cjs. -->
<div class="sg-sheet pr">

  <header class="sg-head">
    <h1 id="pr-h1">Pricing</h1>
    <p class="sg-deck">${open}</p>
  </header>

  <div class="sg-prose sg-block pr-lead">
    <p>Settlements are simulated from constraints, not generated by AI. Every optional AI feature reads and proposes; only the deterministic engine writes canon.</p>
  </div>

  <section class="sg-block" aria-labelledby="plans">
    <h2 id="plans">What each plan includes</h2>
    <div class="sg-prose"><p>Every tier runs the same simulation. The engine itself is never tier-gated.</p></div>
    ${form === 'tick' ? '<p class="sg-key pr-key-top"><span class="sg-tick" aria-hidden="true"></span>Included</p>' : ''}
    ${planTable(form)}
    <div class="sg-prose pr-after">
      <p>The price on this page is the price at checkout. No setup fees, no seat math, no surprise renewals. Prices are in US dollars. No tax is added at checkout.</p>
    </div>
  </section>

  <section class="sg-block" aria-labelledby="charter">
    <h3 id="charter">The Founder Charter</h3>
    <div class="sg-prose">
      <p>Everything Cartographer runs, for as long as SettlementForge runs. 30 chairs, all by invitation. Chairs held are counted in the Hall.</p>
    </div>
    <p class="sg-actions pr-gap"><a class="sg-btn sg-btn--plain" href="/founders">Request a chair</a><a class="pr-ghost" href="/founders">Visit the Founders’ Hall</a></p>
  </section>

  <section class="sg-block" aria-labelledby="once">
    <hr class="sg-rule">
    <h2 id="once">One-time purchases, no subscription required</h2>
    <h3>The settlement bundle</h3>
    <div class="sg-prose">
      <p>$2.99 buys one settlement’s complete export bundle. The artifact is yours: it downloads, it prints, and it survives cancellation. No account required.</p>
      <p>The buy lives on the settlement itself. Forge a town, and the bundle is one click on its dossier.</p>
    </div>
    <p class="sg-actions pr-gap"><a class="sg-btn sg-btn--plain" href="/create">Forge a settlement</a></p>
    <h3 class="pr-h3-gap">Credit packs</h3>
    <div class="sg-prose"><p>A credit refines one settlement's data into narrated prose. Buy in bulk for a deeper discount. Purchased credits never expire.</p></div>
    <div class="sg-table-wrap">
      <table class="sg-table pr-packs">
        <thead><tr><th scope="col">Pack</th><th scope="col" class="sg-num">Each</th><th scope="col"><span class="sg-vh">Buy</span></th></tr></thead>
        <tbody>${PACKS.map(([c, e, p]) => `<tr><th scope="row">${c}</th><td class="sg-num">${e}</td><td class="pr-buy">${launchBtn(p, `${c}, ${p}, Available at launch`)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <p class="pr-terms">A one-time purchase.</p>
  </section>

  <section class="sg-block" aria-labelledby="surveyor">
    <hr class="sg-rule">
    <h2 id="surveyor">Surveyor</h2>
    <p class="sg-label pr-ai">AI · early access</p>
    <div class="sg-prose">
      <p>The AI workshop, with Cartographer. Each task has its own price.</p>
      <p>Bring your own key: connect your own Anthropic or OpenAI key and pay your provider directly for inference. Tasks then run without touching your credit balance.</p>
    </div>
    <h3 id="tasks" class="pr-h3-gap">The task menu</h3>
    <div class="sg-prose"><p>Every AI task has a flat price. The engine may take one pass or ten underneath.</p></div>
    <div class="sg-table-wrap">
      <table class="sg-table pr-tasks">
        <thead><tr><th scope="col">Task</th><th scope="col" class="sg-num">Credits</th><th scope="col" class="sg-num">Estimate</th></tr></thead>
        <tbody>${TASKS.map(([t, c, d]) => `<tr><th scope="row">${t}</th><td class="sg-num">${c}</td><td class="sg-num">≈ ${d}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="sg-prose pr-after">
      <p>Dollar figures are estimates at the starter-pack rate. Task prices in credits are flat and do not vary.</p>
    </div>
    <h3 class="pr-h3-gap">What a month actually costs</h3>
    <div class="sg-prose">
      <p>A weekly-table DM: Interpret a session ×4 + Compose a prose brief ×2 = 28 credits ≈ $5.59.</p>
      <p>A worldbuilder between campaigns: Construct a settlement from intent ×2 + Ask the analyst ×4 = 24 credits ≈ $4.79.</p>
      <p>You are never charged for a failed task. A run that produces nothing refunds its credits automatically.</p>
    </div>
  </section>

  <section class="sg-block" aria-labelledby="faq">
    <hr class="sg-rule">
    <h2 id="faq">The questions that matter</h2>
    <div class="pr-faq">
      <details><summary>What happens to my worlds if I cancel?</summary><p>Exports you bought are yours. Downloaded artifacts survive anything we do. Your Library keeps the free tier’s 3 saves active; settlements beyond that stay retrievable for 3 months after downgrade (export them or re-subscribe), then they are removed. Canceling stops the living simulation service, never your ownership of what you exported.</p></details>
      <details><summary>Do credits expire?</summary><p>Monthly Cartographer credits arrive with each cycle.</p></details>
      <details><summary>Can I buy a Founder chair?</summary><p>No. The 30 chairs of the Founders’ Hall are given by invitation and have never been for sale. A chair is a place in the credits for as long as SettlementForge runs; you can ask for one by letter in the Hall.</p></details>
      <details><summary>What if an AI task fails?</summary><p>A run that produces nothing refunds its credits automatically. If the core generation succeeds but an optional polish step fails, you keep the result you paid for.</p></details>
      <details><summary>Do I need a card to try it?</summary><p>No. Forging is free without an account, and a free account adds saves and every settlement size. A card enters the story only when you buy something.</p></details>
    </div>
  </section>

</div>
`;
}

fs.writeFileSync(path.join(OUT, 'new.html'), page({ form: 'tick', open: OPEN }));
console.log('written new.html');
