#!/usr/bin/env node
/**
 * THE PLAIN SURFACE CENSUS (PLAIN MEASURE 1, the nineteenth chair, N-90 and N-91).
 *
 * Reads source, writes the table. Changes nothing of the product.
 * Run from the repository root, one command:
 *
 *   node docs/chair/2026-12-13/nineteenth/plain-surface/census.mjs
 *
 * Writes beside itself: census.tsv (every row), counts.md (counts by kind, by surface,
 * by machinery sort), and census.json (the rows, for the rendered check and the guard).
 *
 * WHAT A ROW IS: one run of text the app itself may print, found in source:
 *   - every string or template literal in the copy files under src/copy/;
 *   - in every screen file: the text between tags, every string handed to a JSX attribute
 *     that prints (any attribute but the plumbing ones listed in PLUMBING_ATTRS), and every
 *     string literal in code that reads as words (WORDY);
 *   - the same in the exports (src/pdf, src/foundry, the export libraries), the e-mails
 *     (supabase/functions), and what stands outside the site (index.html, the SEO modules).
 * NOT COUNTED: tests, comments, import paths, object keys, console calls, CSS, ids.
 * A thrown Error's message is counted, as DEV (developer-facing unless a screen prints it).
 *
 * THE KIND is given BY RULE (classify below): a heuristic, not a reading. The rows a builder
 * acts on are read by hand in the proposals; the counts here are the rule's.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve('package.json'));
const parser = require('@babel/parser');
const traverseMod = require('@babel/traverse');
const traverse = traverseMod.default || traverseMod;

const ROOT = process.cwd();
const OUT = path.dirname(new URL(import.meta.url).pathname);

// ── which files ──────────────────────────────────────────────────────────────────────
const APP_DIRS = ['src/copy', 'src/components', 'src/hooks', 'src/store', 'src/application', 'src/lib',
  'src/config', 'src/data', 'src/domain/display', 'src/pdf', 'src/foundry', 'src/utils', 'src/design', 'src/workers', 'src/kernel', 'src/engine'];
const APP_FILES = ['src/App.jsx', 'src/AppViews.jsx', 'src/main.jsx'];
const MAIL_DIR = 'supabase/functions';
const isTest = f => /(\.test\.|\.spec\.|__tests__|\/tests?\/|\.stories\.)/.test(f);
const isCode = f => /\.(jsx?|tsx?|mjs)$/.test(f) && !/\.d\.ts$/.test(f);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out); }
    else out.push(p);
  }
  return out;
}

let files = [];
for (const d of APP_DIRS) files.push(...walk(d));
files.push(...APP_FILES.filter(f => fs.existsSync(f)));
const mailFiles = walk(MAIL_DIR).filter(f => isCode(f) && !isTest(f) && !/Bundle\.js$|\.generated\.ts$|\.meta\.json$/.test(f));
files = files.filter(f => isCode(f) && !isTest(f));
files.sort(); mailFiles.sort();

// ── surfaces ─────────────────────────────────────────────────────────────────────────
// First match wins. The page and its place as far as the path says.
const SURFACES = [
  [/^src\/copy\/landing\.js|components\/(HomeLanding|HomeHero|AnonTierTeaser)\.jsx|components\/home\//, 'LANDING'],
  [/^src\/copy\/pricingPage\.js|components\/(PricingPage|PurchaseModal|SingleDossierSuccessPage|BuyThisDossier)\.jsx|components\/(pricing|purchase)\//, 'PRICING'],
  [/^src\/copy\/footer\.js|components\/footer\//, 'FOOTER'],
  [/^src\/copy\/support\.js/, 'SUPPORT'],
  [/^src\/copy\/sectionHelp\.js/, 'PILLS'],
  [/components\/(HowToUse)\.jsx|components\/howto\/(HandbookVoiced|LivingWorldTab|ForgeExactDemo)|components\/guidance\//, 'GUIDE'],
  [/components\/howto\/RoadmapPage|components\/about\/|components\/howto\/(AboutManifesto|FoundersRoll|aboutSchematics)/, 'ABOUT'],
  [/components\/(AdminPanel|StaffOnlyPage)\.jsx|components\/(admin|contentStudio)\//, 'ADMIN'],
  [/components\/dev\/|^src\/copy\/pseudo\.js/, 'DEV'],
  [/components\/auth\/|components\/AuthModal\.jsx/, 'SIGN-IN'],
  [/components\/instant\//, 'REALM-MAP(tabled)'],
  [/components\/(auspice|temperament)\//, 'DM-SCREEN'],
  [/components\/(PostGenCoach)\.jsx/, 'FIRST-RUN'],
  [/components\/(GenerateWizard|PipelineRail|ConfigurationPanel|ControlsStrip|ServicesTogglePanel)\.jsx|components\/(generate|loadingJourney|organic)\//, 'CREATE'],
  [/components\/(OutputContainer|SettlementDetail|InstitutionalGrid|TradeDynamicsPanel|ProseParagraph|TableView|ChroniclePanel|InterviewPanel|AiAnalystPanel|UndoHistoryPanel|StaleNarrativeModal|forcedHouseNotes)|components\/(settlementDetail|settlement|dossier|new|tableLedger|townMap|interior|region|perimeter|surveyor|edit)\//, 'DOSSIER'],
  [/components\/(SettlementsPanel)\.jsx|components\/(settlements|library)\//, 'LIBRARY'],
  [/components\/(GalleryPage|ShareToGallery|GalleryDescriptionEditor|GalleryMemberVisibility|PublicDossierView|PartyLinkView)\.jsx|components\/gallery\//, 'GALLERY+SHARE'],
  [/^src\/copy\/accountShares\.js|components\/(AccountPage|AccountMenu|PrivacySettings|DeleteConfirmation)\.jsx|components\/account\//, 'ACCOUNT'],
  [/^src\/copy\/deityAuthoring\.js/, 'DOSSIER'],
  [/components\/(CompendiumPanel)\.jsx|components\/compendium\//, 'COMPENDIUM'],
  [/components\/(FeatureErrorBoundary|NotFoundNotice|StaleDeployNotice|SessionEvictedBanner|UnderDevelopment|UnderDevelopmentMark)\.jsx/, 'ERRORS+NOTFOUND'],
  [/components\/legal\//, 'LEGAL'],
  [/components\/founders\//, 'FOUNDERS'],
  [/components\/(TonightSheet)\.jsx|components\/screen\//, 'DM-SCREEN'],
  [/components\/(WorldMap|MapOverlay)\.jsx|components\/map\//, 'REALM-MAP(tabled)'],
  [/components\/(CommandPalette|CommandPaletteHost|FloatingAffordances|FeedbackWidget|CampaignSyncBanner|EntityPicker)\.jsx|components\/(nav|primitives|brand)\/|^src\/App(Views)?\.jsx|^src\/main\.jsx/, 'SHELL+NAV'],
  [/^src\/pdf\/|^src\/foundry\/|^src\/lib\/[^/]*([Ee]xport|[Pp]df|[Vv]tt|[Ff]oundry|[Mm]arkdown|[Ss]hareCard)/, 'EXPORTS'],
  [/^src\/lib\/seo|^index\.html/, 'OUTSIDE-SITE'],
  [/^supabase\/functions\/(send-email|retention-warning-cron|unsubscribe|operator-message-worker|account-deletion-worker|payment-refund-worker)|_shared\/(operatorMessageEmail|referralEmails|mailAdapter)/, 'EMAILS'],
  [/^supabase\/functions\//, 'SERVER-REPLIES'],
  [/^src\/data\/roadmapLedger/, 'ROADMAP'],
  [/^src\/data\//, 'DATA(app words and town catalog mixed, split by unit 6)'],
  [/^src\/domain\/display\//, 'DOMAIN-DISPLAY(town voice and app labels, split by unit 6)'],
  [/^src\/copy\/en\.js/, 'COPY(by key)'],
  [/^src\/components\//, 'SCREENS(other)'],
  [/^src\/(store|hooks|application)\//, 'STATE-LAYER(toasts,errors)'],
  [/^src\/(lib|config|utils|design|kernel|engine|workers)\//, 'LIB+CONFIG'],
];
const surfaceOf = f => (SURFACES.find(([re]) => re.test(f)) || [null, 'OTHER'])[1];

// en.js namespaces -> surface, used when no screen file names the key.
const NS_SURFACE = {
  hero: 'LANDING', generate: 'CREATE', pipeline: 'CREATE', pipelineSteps: 'CREATE', auth: 'SIGN-IN',
  authBlurb: 'SIGN-IN', refusals: 'ERRORS+NOTFOUND', errors: 'ERRORS+NOTFOUND', realmGate: 'REALM-MAP(tabled)',
  pricing: 'PRICING', pricingPitch: 'PRICING', purchase: 'PRICING', valueLadder: 'PRICING', ai: 'DOSSIER',
  surveyorDoor: 'DOSSIER', canonRecovery: 'DOSSIER', onboarding: 'FIRST-RUN', guidance: 'CREATE', account: 'ACCOUNT',
  accountFaq: 'ACCOUNT', gallery: 'GALLERY+SHARE', narrativeDrift: 'DOSSIER', staleNarrative: 'DOSSIER',
  palette: 'SHELL+NAV', verbs: 'SHELL+NAV', save: 'DOSSIER', detail: 'DOSSIER', export: 'EXPORTS', state: 'SHELL+NAV',
  events: 'DOSSIER', timeline: 'DOSSIER', lifecycle: 'DOSSIER', canon: 'DOSSIER', moments: 'SHELL+NAV',
  dossier: 'DOSSIER', dossierExport: 'EXPORTS', sampleDossier: 'LANDING', aboutLiving: 'ABOUT', replay: 'DOSSIER',
  edit: 'DOSSIER', doors: 'SHELL+NAV', common: 'SHELL+NAV', footer: 'FOOTER', tabs: 'DOSSIER',
};

// ── what is not words ────────────────────────────────────────────────────────────────
const PLUMBING_ATTRS = new Set(['className', 'class', 'style', 'id', 'key', 'href', 'src', 'srcSet', 'type', 'role', 'name',
  'htmlFor', 'viewBox', 'd', 'fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'width', 'height', 'x', 'y',
  'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'x2', 'y1', 'y2', 'points', 'transform', 'xmlns', 'rel', 'target', 'autoComplete',
  'inputMode', 'pattern', 'method', 'action', 'encType', 'accept', 'preload', 'loading', 'decoding', 'as', 'variant', 'size',
  'tone', 'kind', 'icon', 'align', 'justify', 'direction', 'color', 'mode', 'shape', 'position', 'placement', 'side',
  'testId', 'data', 'lang', 'dir', 'media', 'sizes', 'crossOrigin', 'fontFamily', 'fontSize', 'fontWeight', 'textAnchor',
  'dominantBaseline', 'gradientUnits', 'offset', 'stopColor', 'opacity', 'clipPath', 'mask', 'filter', 'markerEnd', 'to',
  'path', 'route', 'view', 'tab', 'section', 'anchor', 'slot', 'gap', 'pad', 'level', 'weight', 'font', 'easing', 'state',
  'status', 'intent', 'surface', 'scope', 'feature', 'door', 'event', 'source', 'format', 'variantId', 'value',
  'defaultValue', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'aria-hidden', 'aria-live', 'aria-current',
  'aria-expanded', 'aria-selected', 'aria-haspopup', 'aria-pressed', 'aria-modal', 'aria-atomic', 'aria-busy',
  'aria-orientation', 'aria-checked', 'aria-disabled', 'aria-invalid', 'aria-required', 'aria-relevant', 'tabIndex',
  'preserveAspectRatio', 'fillRule', 'clipRule', 'vectorEffect', 'patternUnits', 'spreadMethod', 'gradientTransform',
  'fx', 'fy', 'mode', 'colour', 'accent', 'theme', 'layout', 'density', 'emphasis', 'motion', 'trigger', 'storageKey',
  'paramKey', 'eventName', 'analyticsId', 'track', 'trackingId', 'ref', 'form', 'list', 'dateTime', 'cite']);
const SR_ATTRS = /^(aria-label|aria-description|aria-roledescription|aria-valuetext|ariaLabel|srLabel|srOnly|alt|screenReaderLabel|a11yLabel)$/;

const hasLetters = s => /[A-Za-z]{2,}/.test(s);
const words = s => (s.match(/[A-Za-z][A-Za-z'’\-]*/g) || []).length;
const looksPlumbing = s =>
  /^[a-z0-9_.\-\/:#@?=&%]+$/.test(s) ||                  // ids, keys, paths, kebab, snake
  /^[A-Z0-9_]+$/.test(s) ||                               // CONSTANTS
  /^(https?:|mailto:|data:|\/|\.\/|#)/.test(s) ||
  /^[\w-]+(\s+[\w-]+)*$/.test(s) && /\b(flex|grid|px|rem|em|vh|vw|rgba?|hsla?|var|calc|solid|auto|none|inherit|absolute|relative|bold|italic|uppercase|ease|linear|translate|rotate|scale)\b/.test(s) && !/[.!?]$/.test(s) ||
  /var\(--|\b\d+px\b/.test(s) && !/[.!?]$/.test(s) ||
  /[{};]\s*$/.test(s) && /:/.test(s) ||                   // CSS blocks
  /^\s*[\w-]+\s*:\s*[^.]+;?$/.test(s) && /;|px|rem|%|#[0-9a-f]{3}/i.test(s) ||
  /^(select|insert|update|delete|create|alter)\s/i.test(s) && /\b(from|into|table|set|where)\b/i.test(s) ||
  /^[\w.]+\.(js|jsx|ts|json|png|svg|jpg|webp|mp4|css|html|pdf)$/.test(s) ||
  /^(M|m)[\d\s.,-]+/.test(s) ||                           // SVG paths
  /^\[[\w-]+\]/.test(s) && !/\s[a-z]+\s[a-z]+\s/.test(s);  // log tags
// WORDY: a code string reads as words: two or more words with a space, or one capitalised word in a copy file.
const wordy = s => hasLetters(s) && !looksPlumbing(s) && (/\s/.test(s.trim()) && words(s) >= 2 || /^[A-Z][a-z]+/.test(s.trim()));

// ── kinds, by rule ───────────────────────────────────────────────────────────────────
// N-90 point 1 (c): the sorts of MACHINERY.
const SORTS = [
  ['M-PART', /\b(badge|badges|tab|tabs|button|buttons|rail|pill|pills|sidebar|drawer|panel|toolbar|banner|dropdown|tooltip|this page|the page|on this screen|this screen|above|below|left|right-hand|the list|the menu|click|tap|hover|scroll|press)\b/i],
  ['M-WAIT', /\b(\d+\s*(to|-|\u2013)\s*\d+\s*seconds?|\d+\s*seconds?|(a few|in|few|eight|ten|twenty) seconds|in a minute|few minutes|minutes?(?!\{·\} ago| ago)\b|a moment|a few moments|takes? (about|roughly|around)|roughly|usually takes|won[’']t take long|shortly|any moment|almost (there|done)|nearly (there|done))\b/i],
  ['M-NAME', /\b(simulat\w*|engine|pipeline|server|servers|generator|algorithm\w*|seeds?|database|backend|cache[ds]?|worker|LLM|the model|AI model|procedural\w*|rng|random number|deterministic\w*|the code|edge function|supabase|stripe webhook|api)\b/i],
  ['M-CONGRATS', /(!|\b(congrat\w*|well done|great job|nice work|nicely done|all set|you[’']re in|you did it|hooray|welcome aboard|success(fully)?)\b)/i],
  ['M-REASSURE', /\b(don[’']t worry|no worries|rest assured|nothing is lost|nothing was lost|you won[’']t lose|untouched|safe to|is safe|are safe|still (works|there|saved|generates)|no harm)\b/i],
  ['M-WE', /\b(we|we[’']re|we[’']ll|we[’']ve|we[’']d|our|ours|us)\b/],
  ['M-SELL', /\b(upgrade\w*|unlock\w*|unlimited|go premium|subscribe now|buy now|worth it|best value)\b/i],
  ['M-INSTRUCT', /^(pick|choose|select|click|tap|use|open|drag|drop|add|enter|type|set|press|hover|scroll|start|read|see|watch|keep|make sure|remember|try|go|head|visit|check|look|find|switch|toggle|fill|write|give|paste|upload|sign in to|log in to)\b.*\b\w+\b.*\b\w+\b/i],
];
const HOME_HELP = new Set(['GUIDE', 'PILLS']);
const HOME_SELL = new Set(['LANDING', 'PRICING']);
const ACTION_VERBS = /^(save|cancel|close|delete|remove|add|create|forge|generate|make|open|edit|undo|redo|copy|share|export|download|print|sign in|sign out|sign up|log in|log out|register|continue|back|next|done|ok|apply|reset|clear|retry|try again|buy|purchase|subscribe|upgrade|unlock|view|show|hide|see|send|submit|confirm|start|begin|rename|duplicate|publish|unpublish|import|upload|choose|pick|select|search|filter|sort|refresh|reload|keep|discard|restore|accept|decline|join|leave|invite|manage|go|return|skip|learn|read|explore|browse|change|update|verify|resend|request|ask|end|stop|pause|resume|play|replay|run|roll|reroll|regenerate|load|attach|detach|enable|disable|turn|expand|collapse|pin|unpin|follow|unfollow|report|contact|email|claim|redeem|apply|link|unlink|lock|unlock|revert|mark|archive|unarchive|move|place|drop|switch)\b/i;

function classify(text, surface, key, file) {
  const s = text.replace(/\s+/g, ' ').trim();
  const w = words(s);
  const sorts = SORTS.filter(([, re]) => re.test(s)).map(([n]) => n);
  const sentence = w >= 5 || /[.!?]$/.test(s) && w >= 3;
  const k = (key || '').toLowerCase();
  if (surface === 'DEV') return ['DEV', sorts];
  if (/\b(docs|src|tests|supabase)\/[\w/.-]+|\b[A-Z]{2,}-[A-Z0-9]+\b.*\(|ruling [A-Z]+-?\d|§\d/.test(s)) return ['DEV', sorts]; // a developer's note held in a string
  if (/^aria|alt$|srlabel|screenreader|a11y/i.test(key || '')) return ['SCREEN-READER', sorts.filter(x => x === 'M-NAME')];
  if (/\bthrow\b/.test(key || '')) return ['DEV', sorts];
  if (HOME_HELP.has(surface)) return ['HELP-HOME', sorts.filter(x => surface === 'PILLS' && ['M-PART', 'M-NAME', 'M-WE', 'M-WAIT'].includes(x))];
  if (HOME_SELL.has(surface) && sentence && !/\b(fail\w*|could not|couldn[’']t|reload|try again|try once more|was updated)\b/i.test(s) && !/\$\d|price|tax|refund|per month|\/mo|one-time|terms|privacy/i.test(s)) return ['SELLING-HOME', sorts.filter(x => ['M-NAME', 'M-WAIT', 'M-PART', 'M-WE'].includes(x))];
  // PROMISE: a price, a consent, what a share shows, the Terms.
  if (/\$\s?\d|\{price\}|\bprice\b|\btax\b|refund|per month|\/mo\b|billed|one-time|charge[ds]?\b|\bterms\b|privacy|consent|agree|cookie|visible to|anyone with (the|this) link|public(ly)?\b|who can see|shared with|expire|credits?\b/i.test(s) && sentence) {
    const m = sorts.filter(x => ['M-NAME', 'M-WAIT', 'M-PART', 'M-CONGRATS', 'M-REASSURE'].includes(x));
    return [m.length ? 'MACHINERY' : 'PROMISE', m.length ? m : sorts];
  }
  const mach = sorts.filter(x => x !== 'M-INSTRUCT' || sentence).filter(x => !(x === 'M-SELL' && !sentence));
  const errorish = /\b(fail\w*|couldn[’']t|could not|can[’']t|cannot|unable|error|not found|invalid|missing|went wrong|didn[’']t|did not|expired|denied|refused|too many|offline|no longer|is required|must be|try (again|once more)|lost (the|your) connection)\b/i.test(s) || /error|fail|invalid|refus/.test(k);
  if (errorish) {
    const m = mach.filter(x => x !== 'M-INSTRUCT');
    return [m.length && w > 3 ? 'MACHINERY' : 'ERROR', m];
  }
  if (mach.length && sentence) return ['MACHINERY', mach];
  if (mach.some(x => ['M-NAME', 'M-WAIT', 'M-WE', 'M-CONGRATS'].includes(x)) && w >= 3) return ['MACHINERY', mach];
  if (/(…|\.\.\.)$/.test(s) && w <= 5 || /^(saving|saved|loading|loaded|generating|working|syncing|synced|sending|sent|deleting|deleted|copied|exported|exporting|uploading|connecting|signing|checking|verifying|ready|offline|online|pending|done|none|empty|no \w+( \w+)? yet|draft|published|private|public|locked|closed|open)\b/i.test(s) && w <= 6) return ['STATE', mach];
  if (!sentence) {
    if (ACTION_VERBS.test(s) && w <= 5) return ['ACTION', mach];
    if (/label|title|heading|name|caption|header|tab|chip|column|legend/.test(k) || w <= 4) return ['LABEL', mach];
  }
  if (/^no \w+/i.test(s) && w <= 8) return ['STATE', mach];
  if (w >= 5) return ['UNSURE', mach.length ? mach : ['sentence of no kind by rule']];
  return ['LABEL', mach];
}

// ── extraction ───────────────────────────────────────────────────────────────────────
const rows = [];
const parseOpts = f => ({ sourceType: 'module', errorRecovery: true,
  plugins: ['jsx', /\.tsx?$/.test(f) ? 'typescript' : null, 'classProperties', 'importAttributes', 'topLevelAwait'].filter(Boolean) });

function keyPathOf(p) {
  const parts = [];
  let cur = p;
  while (cur && cur.parentPath) {
    const par = cur.parentPath;
    if (par.isObjectProperty() && cur.key === 'value') {
      const k = par.node.key;
      parts.unshift(k.type === 'Identifier' ? k.name : k.type === 'StringLiteral' ? k.value : '[expr]');
    } else if (par.isObjectMethod() || par.isClassMethod()) {
      const k = par.node.key; parts.unshift(k.type === 'Identifier' ? k.name : '[m]');
    } else if (par.isArrayExpression()) {
      parts.unshift(String(par.node.elements.indexOf(cur.node)));
    } else if (par.isVariableDeclarator()) {
      parts.unshift(par.node.id.name || '[var]'); break;
    } else if (par.isFunctionDeclaration()) {
      parts.unshift((par.node.id && par.node.id.name) + '()'); break;
    }
    cur = par;
  }
  return parts.join('.');
}

function templateText(node) {
  let s = '';
  node.quasis.forEach((q, i) => { s += q.value.cooked ?? q.value.raw; if (i < node.expressions.length) s += '{·}'; });
  return s;
}

function contextOf(p) {
  // what receives this string: a JSX attribute name, a call's callee, a throw, an object key
  let cur = p;
  for (let i = 0; i < 6 && cur && cur.parentPath; i++) {
    const par = cur.parentPath;
    if (par.isJSXAttribute()) return { attr: par.node.name.name && (par.node.name.namespace ? par.node.name.namespace.name + ':' + par.node.name.name.name : par.node.name.name) };
    if (par.isJSXExpressionContainer() && par.parentPath.isJSXElement()) return { child: true };
    if (par.isThrowStatement() || par.isNewExpression() && /Error$/.test(par.node.callee.name || '')) return { throw: true };
    if (par.isCallExpression() && i > 0 && !cur.isTemplateLiteral() && !cur.isBinaryExpression()) return { nested: true };
    if (par.isCallExpression()) {
      const c = par.node.callee;
      const name = c.type === 'MemberExpression' ? (c.object.name || '') + '.' + (c.property.name || '') : c.name || '';
      return { call: name, argIndex: par.node.arguments.indexOf(cur.node) };
    }
    if (par.isImportDeclaration() || par.isExportNamedDeclaration() && cur.key === 'source' || par.isImportExpression()) return { import: true };
    if (par.isObjectProperty() && cur.key === 'key') return { objkey: true };
    if (par.isMemberExpression() && cur.key === 'property') return { objkey: true };
    if (par.isBinaryExpression() && /^(===|!==|==|!=)$/.test(par.node.operator)) return { compare: true };
    if (par.isSwitchCase()) return { compare: true };
    if (par.isObjectProperty() && cur.key === 'value') {
      const k = par.node.key; return { prop: k.type === 'Identifier' ? k.name : k.type === 'StringLiteral' ? k.value : '' };
    }
    cur = par;
  }
  return {};
}

const NONPRINT_CALLS = /^(console\.\w+|require|import|t|tx|td|useTranslation|addEventListener|removeEventListener|querySelector|querySelectorAll|getElementById|setAttribute|getAttribute|localStorage\.\w+|sessionStorage\.\w+|\w*[Ss]torage\.\w+|fetch|\w*\.(from|rpc|select|eq|channel|invoke|on|emit|track|log|warn|debug|info|captureException|captureMessage|setItem|getItem|removeItem|startsWith|endsWith|includes|indexOf|split|replace|replaceAll|match|test|has|get|set|delete|join|padStart|padEnd|toLocaleString|toLocaleDateString|toLocaleTimeString|localeCompare|createElement|getContext|matchMedia|postMessage|dispatchEvent|track|trackEvent|logEvent|logError|assert\w*|invariant)|track\w*|log\w*|emit\w*|invariant|assert\w*|matchMedia|cx|clsx|classNames|css|styled\.\w+|keyframes|navigate|setView|setTab|go|push|replaceState|pushState|Symbol|Symbol\.for|RegExp|new RegExp|Intl\.\w+|structuredClone|JSON\.\w+|Object\.\w+|Array\.\w+|Number|String|Boolean|parseInt|parseFloat|encodeURIComponent|decodeURIComponent|URL|URLSearchParams|Date|BigInt|crypto\.\w+|import\.meta\.\w+|defineProperty|lazy|createRetryableLazy|createRetryableCampaignLazy|memo|forwardRef|createContext|useState|useRef|useMemo|useCallback|useEffect|useLayoutEffect|useStore|useContext|selector|select|on|off)$/;

function scanCode(file, src, opts = {}) {
  let ast;
  try { ast = parser.parse(src, parseOpts(file)); } catch (e) { rows.push(mkRow(file, 0, 'PARSE-FAIL', String(e.message).slice(0, 80), 'UNREACHED')); return; }
  const isCopy = file.startsWith('src/copy/');
  const take = (p, text, keyHint) => {
    const t = text.replace(/\s+/g, ' ').trim();
    if (!t || !hasLetters(t)) return;
    const line = p.node.loc ? p.node.loc.start.line : 0;
    rows.push(mkRow(file, line, keyHint, t));
  };
  const INLINE = /^(strong|b|em|i|a|span|code|kbd|abbr|mark|small|u|s|sup|sub|Link|Strong|Em)$/;
  const inlineText = el => el.children.map(c => c.type === 'JSXText' ? c.value
    : c.type === 'JSXElement' && INLINE.test(c.openingElement.name.name || '') ? inlineText(c)
    : c.type === 'JSXExpressionContainer' ? (c.expression.type === 'StringLiteral' ? c.expression.value : c.expression.type === 'JSXEmptyExpression' ? '' : '{·}') : '{·}').join('');
  const joined = new WeakSet();
  traverse(ast, {
    JSXElement(p) {
      const kids = p.node.children;
      const hasText = kids.some(c => c.type === 'JSXText' && hasLetters(c.value));
      const hasInline = kids.some(c => c.type === 'JSXElement' && INLINE.test(c.openingElement.name.name || '') && c.children.some(k => k.type === 'JSXText' && hasLetters(k.value)));
      if (!hasText || !hasInline) return;
      if (p.parentPath.isJSXElement() && INLINE.test(p.node.openingElement.name.name || '')) return; // the parent carries it
      const t = inlineText(p.node).replace(/\s+/g, ' ').trim();
      if (t && hasLetters(t)) { take(p, t, 'jsx-text'); p.traverse({ JSXText(q) { joined.add(q.node); } }); }
    },
    JSXText(p) {
      if (joined.has(p.node)) return;
      const t = p.node.value.replace(/\s+/g, ' ').trim();
      if (t && hasLetters(t)) take(p, t, 'jsx-text');
    },
    JSXAttribute(p) {
      const v = p.node.value; if (!v) return;
      const n = p.node.name.namespace ? p.node.name.namespace.name + ':' + p.node.name.name.name : p.node.name.name;
      if (v.type === 'StringLiteral') {
        if (PLUMBING_ATTRS.has(n) || /^(data-|on[A-Z]|aria-(controls|labelledby|describedby))/.test(n)) return;
        if (!hasLetters(v.value) || looksPlumbing(v.value) && !SR_ATTRS.test(n)) return;
        take(p, v.value, SR_ATTRS.test(n) ? n : 'attr:' + n);
      }
    },
    StringLiteral(p) {
      if (p.parentPath.isJSXAttribute()) return;
      handleLiteral(p, p.node.value);
    },
    TemplateLiteral(p) {
      if (p.parentPath.isTaggedTemplateExpression()) return; // css`` and the like
      handleLiteral(p, templateText(p.node));
    },
    DirectiveLiteral() {},
  });

  function handleLiteral(p, value) {
    const ctx = contextOf(p);
    if (ctx.import || ctx.objkey || ctx.compare) return;
    if (ctx.call && NONPRINT_CALLS.test(ctx.call)) return;
    if (ctx.attr) { // string inside an expression handed to an attribute
      if (PLUMBING_ATTRS.has(ctx.attr) || /^(data-|on[A-Z])/.test(ctx.attr)) return;
    }
    if (ctx.prop && /^(className|style|id|key|href|src|path|route|icon|color|colour|type|kind|variant|tone|door|storageKey|testId|event|eventName|slug|code|field|column|sort|mode|font|fontFamily|background|border|transition|transform|width|height|cursor|display|gridTemplateColumns|boxShadow|margin|padding)$/.test(ctx.prop)) return;
    const t = value.replace(/\s+/g, ' ').trim();
    if (!t || !hasLetters(t)) return;
    if (isCopy) { if (looksPlumbing(t) && !/^[A-Z]/.test(t)) return; }
    else if (!wordy(t)) return;
    let hint = ctx.throw ? 'throw' : ctx.attr ? 'expr-attr:' + ctx.attr : ctx.prop ? 'prop:' + ctx.prop : ctx.call ? 'arg:' + ctx.call : 'code';
    if (ctx.attr && SR_ATTRS.test(ctx.attr) || ctx.prop && SR_ATTRS.test(ctx.prop)) hint = ctx.attr || ctx.prop;
    if (isCopy) hint = keyPathOf(p) || hint;
    const line = p.node.loc ? p.node.loc.start.line : 0;
    rows.push(mkRow(file, line, hint, t));
  }
}

function scanHtml(file, src) {
  const take = (re, hint) => { let m; while ((m = re.exec(src))) { const line = src.slice(0, m.index).split('\n').length; const t = m[1].replace(/\s+/g, ' ').trim(); if (hasLetters(t)) rows.push(mkRow(file, line, hint, t)); } };
  take(/<title>([^<]+)<\/title>/g, 'title');
  take(/<meta[^>]+(?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description|application-name|apple-mobile-web-app-title)"[^>]+content="([^"]+)"/g, 'meta');
  take(/<noscript>([\s\S]*?)<\/noscript>/g, 'noscript');
}

function mkRow(file, line, key, text, forceKind) {
  return { file, line, key, text, forceKind };
}

for (const f of files) scanCode(f, fs.readFileSync(f, 'utf8'));
for (const f of mailFiles) scanCode(f, fs.readFileSync(f, 'utf8'));
if (fs.existsSync('index.html')) scanHtml('index.html', fs.readFileSync('index.html', 'utf8'));
for (const m of walk('public').filter(f => /manifest|\.webmanifest$/.test(f) && !/\/map\//.test(f))) {
  try { const j = JSON.parse(fs.readFileSync(m, 'utf8')); for (const k of ['name', 'short_name', 'description']) if (j[k]) rows.push(mkRow(m, 0, 'manifest:' + k, j[k])); } catch {}
}

// ── what the app can reach: the import graph from src/main.jsx (static, dynamic, re-export) ──
// A file no chain of imports reaches from the entry prints nothing in the product: its rows
// are kept, on the surface NOT-IN-APP, counted apart.
const allSrc = walk('src').filter(f => isCode(f) && !isTest(f));
const exists = f => fs.existsSync(f) && fs.statSync(f).isFile();
function resolveImp(from, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.normalize(path.join(path.dirname(from), spec));
  for (const c of [base, base + '.js', base + '.jsx', base + '.ts', base + '.tsx', base + '.mjs', path.join(base, 'index.js'), path.join(base, 'index.jsx'), path.join(base, 'index.ts')]) if (exists(c)) return c;
  return null;
}
const IMPORT_RE = /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)|import\s+['"]([^'"]+)['"]|new URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url|new Worker\(\s*new URL\(\s*['"]([^'"]+)['"]/g;
const reach = new Set();
const queue = ['src/main.jsx'];
while (queue.length) {
  const f = queue.pop();
  if (reach.has(f) || !exists(f)) continue;
  reach.add(f);
  const s = fs.readFileSync(f, 'utf8');
  let m; IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(s))) { const r = resolveImp(f, m[1] || m[2] || m[3] || m[4] || m[5]); if (r && !reach.has(r)) queue.push(r); }
}
const inApp = f => !f.startsWith('src/') || reach.has(f);

// ── where each copy key prints ───────────────────────────────────────────────────────
// a key's reader may sit anywhere in src outside the copy files (src/domain's registries included)
const screenSrc = allSrc.filter(f => !f.startsWith('src/copy/')).map(f => [f, fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, '$1')]);
function usersOf(keyPath) {
  // en.js keys are read by string: 'ns.scope.key'. Try the full key, then its prefixes.
  const parts = keyPath.split('.').filter(x => !/^\d+$/.test(x));
  if (parts[0] === 'en') parts.shift();
  for (let n = parts.length; n >= 2; n--) {
    const k = parts.slice(0, n).join('.');
    const hits = screenSrc.filter(([, s]) => s.includes(`'${k}`) || s.includes(`"${k}`) || s.includes('`' + k)).map(([f]) => f);
    if (hits.length) return { hits, exact: n === parts.length };
  }
  // read by a built key: `ns.${x}` or a helper handed the namespace
  const ns = parts[0];
  const nsHits = screenSrc.filter(([, s]) => s.includes(`'${ns}.`) || s.includes(`'${ns}'`) || s.includes(`"${ns}.`) || s.includes('`' + ns + '.')).map(([f]) => f);
  if (nsHits.length) return { hits: nsHits, exact: false, byNs: true };
  return { hits: [], exact: false };
}

// ── the table ────────────────────────────────────────────────────────────────────────
const outRows = [];
let id = 0;
for (const r of rows) {
  let surface = surfaceOf(r.file);
  let usedIn = '';
  if (r.file === 'src/copy/en.js') {
    const { hits, exact, byNs } = usersOf(r.key);
    usedIn = hits.length ? hits.slice(0, 3).join(' ') + (hits.length > 3 ? ` +${hits.length - 3}` : '') + (byNs ? ' (by namespace)' : !exact ? ' (by prefix)' : '') : 'NO READER FOUND';
    const ns = r.key.split('.')[1];
    const fromUse = hits.map(surfaceOf).find(s => !/OTHER|LIB\+CONFIG|STATE-LAYER|SCREENS\(other\)/.test(s));
    surface = fromUse || NS_SURFACE[ns] || 'COPY(unplaced)';
  }
  if (!inApp(r.file)) surface = 'NOT-IN-APP';
  const [kind, sorts] = r.forceKind ? [r.forceKind, []] : surface === 'NOT-IN-APP' ? ['NOT-PRINTED', []] : classify(r.text, surface, r.key, r.file);
  outRows.push({ id: ++id, surface, kind, sorts: sorts.join(','), words: words(r.text), file: r.file, line: r.line, key: r.key, usedIn, text: r.text });
}

// no long dash in a pushed file (COMMON point 6): the product's own dashes are written as a marker
const esc = s => String(s ?? '').replace(/\t/g, ' ').replace(/\n/g, ' ').replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
const cols = ['id', 'surface', 'kind', 'sorts', 'words', 'file', 'line', 'key', 'usedIn', 'text'];
fs.writeFileSync(path.join(OUT, 'census.tsv'), cols.join('\t') + '\n' + outRows.map(r => cols.map(c => esc(r[c])).join('\t')).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'census.json'), esc(JSON.stringify(outRows)));

// counts
const KINDS = ['LABEL', 'ACTION', 'STATE', 'ERROR', 'PROMISE', 'HELP-HOME', 'SELLING-HOME', 'MACHINERY', 'UNSURE', 'SCREEN-READER', 'DEV', 'NOT-PRINTED', 'UNREACHED'];
const surfaces = [...new Set(outRows.map(r => r.surface))].sort();
const tally = {};
for (const r of outRows) { tally[r.surface] ??= {}; tally[r.surface][r.kind] = (tally[r.surface][r.kind] || 0) + 1; }
let md = `# Census counts (by rule)\n\nTree: ${process.env.CENSUS_TREE || '(set CENSUS_TREE)'}. Rows: ${outRows.length}. Files read: ${files.length + mailFiles.length} code, plus index.html and the manifest.\n\n`;
md += '| surface | ' + KINDS.join(' | ') + ' | all |\n|' + '---|'.repeat(KINDS.length + 2) + '\n';
for (const s of surfaces) md += `| ${s} | ` + KINDS.map(k => tally[s][k] || 0).join(' | ') + ` | ${Object.values(tally[s]).reduce((a, b) => a + b, 0)} |\n`;
md += '| ALL | ' + KINDS.map(k => outRows.filter(r => r.kind === k).length).join(' | ') + ` | ${outRows.length} |\n`;
const appOnly = outRows.filter(r => !/^(DATA|DOMAIN-DISPLAY|NOT-IN-APP)/.test(r.surface));
md += '| ALL BUT THE TWO MIXED SURFACES AND NOT-IN-APP | ' + KINDS.map(k => appOnly.filter(r => r.kind === k).length).join(' | ') + ` | ${appOnly.length} |\n\n`;
const sortNames = SORTS.map(([n]) => n);
md += '## Machinery sorts (a row may carry more than one), rows of kind MACHINERY or with a sort flagged in a home\n\n| surface | ' + sortNames.join(' | ') + ' |\n|' + '---|'.repeat(sortNames.length + 1) + '\n';
for (const s of surfaces) {
  const rs = outRows.filter(r => r.surface === s && r.sorts && !/no kind/.test(r.sorts));
  if (!rs.length) continue;
  md += `| ${s} | ` + sortNames.map(n => rs.filter(r => r.sorts.split(',').includes(n)).length).join(' | ') + ' |\n';
}
fs.writeFileSync(path.join(OUT, 'counts.md'), md);
console.log(`census: ${outRows.length} rows; MACHINERY ${outRows.filter(r => r.kind === 'MACHINERY').length}; UNSURE ${outRows.filter(r => r.kind === 'UNSURE').length}`);
