// gen.cjs: writes ../basic.html and ../advanced.html, the new side of Create's two working forms.
// Every word is the page's own today (probe.json, probe2.json) unless WORDS.md marks it NEW.
const fs = require('fs'); const path = require('path');
const OUT = path.resolve(__dirname, '..');
const q = (label) => `<button type="button" class="cr-q" aria-label="Help: ${label}">?</button>`;
const opts = (a, sel) => a.map((o) => `<option${o === sel ? ' selected' : ''}>${o}</option>`).join('');
let n = 0;
const field = (label, options, { help, mark = true, value, wide } = {}) => {
  const id = 'cr-f' + (++n);
  return `<div class="sg-field${wide ? ' cr-wide' : ''}">
  <p class="sg-field-label"><label for="${id}">${label}</label>${mark ? q(label) : ''}</p>
  <select id="${id}"${help ? ` aria-describedby="${id}-h"` : ''}>${opts(options, value || options[0])}</select>
  ${help ? `<p class="sg-help-line" id="${id}-h">${help}</p>` : ''}
</div>`;
};
const GROUPS = [
  ['Neutral', ['Balanced']],
  ['Economic', ['Merchant Republic', 'Trade Crossroads', 'Mining Colony']],
  ['Military', ['Military Fortress', 'Frontier Outpost', 'Besieged Holdout', 'Embattled: Creature Threat']],
  ['Religious', ['Theocracy', 'Holy Sanctuary', 'Crusader Chapter']],
  ['Arcane', ['Mage City', 'Arcane Academy', "Monster Hunters' Lodge"]],
  ['Criminal', ['Lawless Frontier', 'Criminal Haven']],
  ['Civic', ['Safe Province Capital']],
];
const chip = (t, pressed, cls = '') => `<button type="button" class="cr-chip${cls ? ' ' + cls : ''}" aria-pressed="${pressed ? 'true' : 'false'}">${t}</button>`;
const character = (adv) => {
  const help = adv
    ? `<p class="sg-help-line cr-desk">Pick an archetype to shape the five priorities, choose Random to roll them per generation, or set Custom and tune the sliders yourself.</p>
       <p class="sg-help-line cr-phone">Pick an archetype to shape the settlement. The simulator rolls the finer priorities for you.</p>`
    : `<p class="sg-help-line">Pick an archetype to shape the settlement. The simulator rolls the finer priorities for you.</p>`;
  const groups = GROUPS.map(([g, list]) => `<p class="sg-label cr-group">${g}</p><div class="cr-chips">${list.map((t) =>
    t === 'Balanced' ? (adv ? chip(t, false, 'cr-desk') + chip(t, true, 'cr-phone') : chip(t, true)) : chip(t, false)).join('')}</div>`).join('\n');
  return `<section class="cr-section" aria-labelledby="cr-char">
  <h2 id="cr-char">Character</h2>
  ${help}
  ${adv ? `<div class="cr-chips cr-desk">${chip('Random', true)}</div>` : ''}
  ${groups}
  ${adv ? `<div class="cr-chips cr-desk">${chip('Custom', false)}</div>
  <div class="cr-desk">
    <p class="sg-label cr-group">Priorities</p>
    <div class="cr-sliders">
      ${['Economy', 'Military', 'Magic', 'Religion', 'Criminal'].map((s) => `<label class="cr-slider"><span>${s}</span><input type="range" min="5" max="95" value="50" aria-valuetext="${s} priority: Medium, setting 50"><span class="cr-val">Medium · 50</span></label>`).join('\n      ')}
    </div>
  </div>` : ''}
</section>`;
};
const foundations = () => `<section class="cr-section" aria-labelledby="cr-found">
  <h2 id="cr-found">1 · Foundations</h2>
  <div class="cr-grid">
    <div class="sg-field cr-wide">
      <p class="sg-field-label"><label for="cr-name">Settlement name</label><span class="cr-sub">(optional)</span></p>
      <input type="text" id="cr-name" maxlength="25" placeholder="Leave blank for a random name">
    </div>
    ${field('Settlement size', ['Random', 'Thorpe (5–30)', 'Hamlet (20–100)', 'Village (75–400)', 'Town (300–2,500)', 'City (2,000–15,000)', 'Metropolis (15,000+)', 'Custom…'])}
    ${field('Trade route', ['Random', 'Road', 'River', 'Port', 'Crossroads', 'Isolated', 'Mountain Pass'])}
    ${field('Terrain', ['Random (from route)', 'Plains / Farmland', 'Forest / Woodland', 'Rolling Hills', 'River Valley', 'Coastal', 'Mountain', 'Desert / Arid'])}
    ${field('Cultural tradition', ['Random', 'Mixed', 'Germanic-inspired', 'Latin-inspired', 'Celtic-inspired', 'Arabic-inspired', 'Norse-inspired', 'Slavic-inspired', 'East-Asian-inspired', 'Mesoamerican-inspired', 'South-Asian-inspired', 'Steppe-inspired', 'Greek-inspired'], { help: 'Sets names and a local design grammar for built form, civic life, foodways, exchange, worship, and defense, with modest institution likelihoods.' })}
    ${field('Generated themes', ['Heroic', 'Grounded', 'Grim', 'Custom boundaries'], { mark: false, value: 'Grounded', help: 'Grim explicitly permits generated slavery, trafficking, and torture themes.' })}
    ${field('Age', ['Random', 'Newly founded', 'Custom years'])}
    ${field('Regional threat', ['Random', 'Safe Heartland', 'Active Frontier', 'Embattled Region'], { help: 'Heartland is quiet. Frontier sees raids and patrols. Embattled means active war or monster pressure.' })}
    ${field('Magic in the world?', ['Yes. Magic exists', 'No. Historical mode'])}
  </div>
</section>`;
const deep = () => `<section class="cr-section cr-desk">
  <div class="cr-folds"><details class="cr-fold"><summary class="sg-label">Fine-tune: resources and stress<span class="cr-hint">Optional</span></summary></details></div>
</section>
<section class="cr-section cr-desk" aria-labelledby="cr-inst">
  <h2 id="cr-inst">2 · Institutions, services &amp; trade</h2>
  <p class="sg-applied"><span>nothing forced or forbidden yet</span><button type="button" class="sg-linkbtn">Clear all</button></p>
  <div class="cr-folds">
    <details class="cr-fold"><summary class="sg-label">Institutions<span class="cr-hint">Force or forbid</span></summary></details>
    <details class="cr-fold" open><summary class="sg-label">Available services<span class="cr-hint">Guarantee or forbid</span></summary>
      <div class="cr-fold-body">
        <div class="sg-field">
          <p class="sg-field-label"><label for="cr-svc">Search services</label></p>
          <input type="search" id="cr-svc" value="inn">
        </div>
        <div class="cr-tools">
          <button type="button" class="sg-linkbtn">Force all</button><button type="button" class="sg-linkbtn">Reset</button><button type="button" class="sg-linkbtn">Exclude all</button><button type="button" class="sg-linkbtn">Expand all</button><button type="button" class="sg-linkbtn">Collapse all</button>
        </div>
        <div class="cr-tools">
          <span class="cr-quiet">No overrides active</span>
          <div class="cr-chips">${chip('All', true)}${chip('Forced (0)', false)}${chip('Excluded (0)', false)}</div>
        </div>
        <div class="sg-table-wrap"><table class="sg-table">
          <thead><tr><th scope="col">Institution</th><th scope="col" class="sg-num">Allowed</th><th scope="col" class="sg-num">Services</th></tr></thead>
          <tbody>
          ${[['Coaching inn', 2, 4], ['Gambling district', 2, 3], ['Inn (multiple)', 3, 4], ['Wayside inn', 5, 6], ['Inns and taverns (district)', 2, 3], ["Travelers' inn", 2, 3], ['Vintner', 2, 4]]
            .map(([a, b, c]) => `<tr><th scope="row"><button type="button" class="cr-rowbtn" aria-expanded="false">${a}</button></th><td class="sg-num">${b}</td><td class="sg-num">${c}</td></tr>`).join('\n          ')}
          </tbody>
        </table></div>
      </div>
    </details>
    <details class="cr-fold"><summary class="sg-label">Trade dynamics<span class="cr-hint">Exports &amp; imports</span></summary></details>
  </div>
</section>
<section class="cr-section cr-desk" aria-labelledby="cr-place">
  <div class="cr-place"><h3 id="cr-place">Place in region</h3><span class="sg-card-meta" style="margin:0">premium</span></div>
  <div class="sg-prose"><p>Assign this settlement to a campaign and a patron deity at birth, then advance the region for years.</p></div>
  <p class="sg-actions"><button type="button" class="cr-launch" disabled>Upgrade<span>Available at launch</span></button></p>
</section>
<section class="cr-section cr-phone">
  <p class="sg-notice"><strong>Hard constraints are best set on desktop.</strong> Forcing or forbidding specific institutions, services, and trade goods needs the full constraint console, which has room to work on a larger screen. On your phone you can pick a character, set the foundations, and forge a draft. The simulator rolls these constraints from working defaults until you refine them on desktop.</p>
</section>`;
const closeout = () => `<section class="cr-section" aria-labelledby="cr-ready">
  <h2 id="cr-ready">Ready to forge</h2>
  <h3>Fully procedural</h3>
  <div class="sg-prose"><p>The simulator decides everything. Steer it with the controls above.</p></div>
  <dl class="sg-fields">
    ${[['Settlement size', 'Random'], ['Tradition', 'Random'], ['Themes', 'Grounded'], ['Trade route', 'Random'], ['Threat', 'Random'], ['Magic', 'On']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
  </dl>
</section>`;
const page = (adv) => `<div class="sg-sheet">
<nav class="cr-modes" aria-label="Generation mode">${chip('Basic', !adv)}${chip('Advanced', adv)}</nav>
<header class="sg-head">
  <h1>Forge a settlement</h1>
  <p class="sg-deck">${adv ? 'Open Fine-tune and the deep constraints to control institutions, services, and trade.' : 'The simulator fills in everything else. To shape institutions, services, and trade yourself, switch to Advanced.'}</p>
</header>
${character(adv)}
${foundations()}
${adv ? deep() + '\n' + closeout() : ''}
<p class="sg-actions"><button type="button" class="sg-btn sg-btn--main">Forge a draft</button></p>
<p class="cr-after">Roughly 10 to 20 seconds. Watch the pipeline as it runs.</p>
</div>`;
fs.writeFileSync(path.join(OUT, 'basic.html'), '<!-- Create, Basic: the new side. Mounted by work/run.cjs. -->\n' + page(false) + '\n');
n = 0;
fs.writeFileSync(path.join(OUT, 'advanced.html'), '<!-- Create, Advanced: the new side. Mounted by work/run.cjs. -->\n' + page(true) + '\n');
console.log('ok');
