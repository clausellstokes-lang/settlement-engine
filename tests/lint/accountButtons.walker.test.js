/**
 * accountButtons.walker.test.js: NO PRESS OF THE ACCOUNT PAGE HAS A LOOK OF ITS OWN (the owner's word of 2026-12-25: "the account page is
 * not fully consistent with the site regarding buttons"; the chair's rule of that day).
 *
 * Every file of src/components/account/, PrivacySettings.jsx and the picture's cropper, which the Gallery shares, is read as code (acorn), and each element of it is held to the rule:
 *   - a press is the shared Button: no raw <button>, no role="switch", no round mark, and no checkbox but the ticks that choose rows of the
 *     message list;
 *   - its variant is said, and is primary, secondary or danger; "ghost" stands only where GHOSTS says so, and why;
 *   - its size is "md", or "sm" on the line of the thing it acts on; never "lg";
 *   - its style places it and draws nothing: no colour, border, ground, weight or height of its own. The three presses that are a
 *     line of a list, or of the left column, take that list's form (LINES);
 *   - what deletes is red: every act of DELETES is found, and is variant "danger".
 * CANNOT SEE: a style handed over in a variable (refused, unless it is one of KNOWN_STYLES), and what a class draws in a sheet.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { transformSync } from 'esbuild';
import { parse } from 'acorn';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = join(ROOT, 'src/components/account');
const walk = (/** @type {string} */ dir) => /** @type {string[]} */ (readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.jsx') ? [join(dir, e.name)] : [])));
const FILES = [...walk(DIR), join(ROOT, 'src/components/PrivacySettings.jsx'), join(ROOT, 'src/components/gallery/ImageCropper.jsx')].map((f) => relative(ROOT, f).replace(/\\/g, '/')).sort();

/** The presses that are plain words, by file: how many, and why. */
const GHOSTS = {
  'src/components/account/AccountNav.jsx': [2, 'the left column: "Sign out" and "Admin panel"'],
  'src/components/account/AccountTickets.jsx': [2, 'a ticket\'s line in its list, and the way back'],
  'src/components/account/AccountMessagesSection.jsx': [1, 'the way back'],
  'src/components/account/mail/MailConversation.jsx': [1, 'the way back'],
  'src/components/account/mail/MailList.jsx': [1, 'a conversation\'s line in its list'],
  'src/components/gallery/ImageCropper.jsx': [1, '"Cancel" of the picture (the chair\'s word of 2026-12-25)'],
};
/** The checkboxes: ticks that choose rows of a list, as the Library's do. None sets anything. */
const TICKS = { 'src/components/account/mail/MailList.jsx': 2 };
/** What deletes or removes, by file and by a word of the press's own code; each is danger, its first press too. */
const DELETES = [
  ['src/components/account/AccountIdentitySection.jsx', 'onRemove'],
  ['src/components/account/AccountDataPrivacySection.jsx', "setConfirmWipe('settlements')"],
  ['src/components/account/AccountDataPrivacySection.jsx', "setConfirmWipe('campaigns')"],
  ['src/components/account/AccountDataPrivacySection.jsx', 'runWipe'],
  ['src/components/account/AccountDeleteAccount.jsx', 'setDeleteOpen(true)'],
  ['src/components/account/AccountDeleteAccount.jsx', 'handleRequestDeletion'],
  ['src/components/account/AccountAiKeysSection.jsx', 'handleRemove'],
  ['src/components/account/AccountShareTakeDown.jsx', 'open(row.id, act)'],
  ['src/components/account/AccountShareTakeDown.jsx', 'onClick: run'],
  ['src/components/account/mail/MailConversation.jsx', "setAsking('delete')"],
  ['src/components/account/mail/MailList.jsx', 'mail-delete'],
];
/** Words that name a deletion in a press's code: one that holds them and is not danger is refused, listed or not. */
const DELETING = /\b(?:delete|remove|wipe|unlist|unlink(?=[(,]))\w*/i;
const NOT_DELETING = [['src/components/account/AccountDataPrivacySection.jsx', 'setConfirmWipe(null)'], ['src/components/account/AccountDeleteAccount.jsx', 'setDeleteOpen(false)']];
const OWN_LOOK = /^(?:color|background|border|outline|boxShadow|font|minHeight|height|padding|letterSpacing|textDecoration|opacity)/;
/** Styles by name: what they hold is read by the test below. */
const KNOWN_STYLES = { GHOST_LINE: ['marginLeft'] };

/** Every element of a file: its tag, its props as nodes, and its code. */
function elementsOf(/** @type {string} */ source) {
  const code = transformSync(source, { loader: 'jsx', jsx: 'transform', jsxFactory: 'h', jsxFragment: 'F' }).code;
  const found = /** @type {Array<{ tag: string, props: any[], spreads: any[], code: string, props_code: string }>} */ ([]);
  const visit = (/** @type {any} */ node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(visit); return; }
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'h') {
      const [tag, bag] = node.arguments;
      const all = bag?.type === 'ObjectExpression' ? bag.properties : [];
      found.push({
        tag: tag.type === 'Literal' ? `<${tag.value}>` : code.slice(tag.start, tag.end),
        props: all.filter((/** @type {any} */ p) => p.type === 'Property'), spreads: all.filter((/** @type {any} */ p) => p.type === 'SpreadElement'),
        code: code.slice(node.start, node.end), props_code: bag ? code.slice(bag.start, bag.end) : '',
      });
    }
    for (const key of Object.keys(node)) if (key !== 'type') visit(node[key]);
  };
  visit(parse(code, { ecmaVersion: 'latest', sourceType: 'module' }));
  return found;
}
const nameOf = (/** @type {any} */ p) => p.key.name ?? p.key.value;
const prop = (/** @type {any} */ el, /** @type {string} */ name) => el.props.find((/** @type {any} */ p) => nameOf(p) === name)?.value;
/** Every value a prop may take, where it is said in the code. @returns {string[]} */
const said = (/** @type {any} */ node) => {
  if (!node) return ['(none)'];
  if (node.type === 'Literal') return [String(node.value)];
  if (node.type === 'ConditionalExpression') return [...said(node.consequent), ...said(node.alternate)];
  return ['(a variable)'];
};
/** Every key a style may bring. @returns {string[]} */
const keysOf = (/** @type {any} */ node) => {
  if (!node || (node.type === 'Literal' && node.value === null) || (node.type === 'Identifier' && node.name === 'undefined')
    || (node.type === 'UnaryExpression' && node.operator === 'void')) return [];
  if (node.type === 'ObjectExpression') return node.properties.flatMap((/** @type {any} */ p) => (p.type === 'SpreadElement' ? keysOf(p.argument) : [nameOf(p)]));
  if (node.type === 'ConditionalExpression') return [...keysOf(node.consequent), ...keysOf(node.alternate)];
  if (node.type === 'Identifier' && node.name in KNOWN_STYLES) return KNOWN_STYLES[/** @type {'GHOST_LINE'} */ (node.name)];
  return ['(not readable)'];
};
/** The faults of a file's elements, one line each. */
function faultsOf(/** @type {string} */ file, /** @type {string} */ source) {
  const out = /** @type {string[]} */ ([]);
  const els = elementsOf(source);
  for (const el of els) {
    const at = `${file}: ${el.props_code.replace(/\s+/g, ' ').slice(0, 90)}`;
    if (el.tag === '<button>') out.push(`a raw button: ${at}`);
    if (said(prop(el, 'role')).includes('switch')) out.push(`a switch: ${at}`);
    if (el.tag === '<input>' && said(prop(el, 'type')).includes('radio')) out.push(`a round mark: ${at}`);
    if (el.tag !== 'Button') continue;
    const variant = said(prop(el, 'variant'));
    const size = said(prop(el, 'size'));
    if (el.spreads.length) out.push(`props handed over unread: ${at}`);
    if (!variant.every((v) => ['primary', 'secondary', 'danger', 'ghost'].includes(v))) out.push(`variant ${variant}: ${at}`);
    if (!size.every((v) => ['(none)', 'md', 'sm'].includes(v))) out.push(`size ${size}: ${at}`);
    const line = variant.includes('ghost') && prop(el, 'className'); // a line of a list or of the left column, in that list's form
    const row = variant.includes('ghost') && el.code.includes('ticket.ticket_number');
    if (!line && !row) {
      for (const key of keysOf(prop(el, 'style'))) if (OWN_LOOK.test(key) || key === '(not readable)') out.push(`style ${key}: ${at}`);
    }
    const act = el.props.filter((/** @type {any} */ p) => /^(?:id|onClick)$/.test(nameOf(p))).map(() => el.props_code).join(' ');
    if (DELETING.test(act) && !variant.every((v) => v === 'danger')
      && !NOT_DELETING.some(([f, words]) => f === file && act.replace(/"/g, "'").includes(words))) out.push(`deletes and is not red: ${at}`);
  }
  const ghosts = els.filter((el) => el.tag === 'Button' && said(prop(el, 'variant')).includes('ghost')).length;
  if (ghosts !== (GHOSTS[/** @type {keyof typeof GHOSTS} */ (file)]?.[0] ?? 0)) out.push(`${ghosts} presses of plain words: ${file}`);
  const boxes = els.filter((el) => el.tag === '<input>' && said(prop(el, 'type')).includes('checkbox')).length;
  if (boxes !== (TICKS[/** @type {keyof typeof TICKS} */ (file)] ?? 0)) out.push(`${boxes} checkboxes: ${file}`);
  return out;
}

const read = (/** @type {string} */ file) => readFileSync(join(ROOT, file), 'utf8');

describe('the presses of the Account page', () => {
  test('are found: the walk reads the page\'s files and their buttons', () => {
    expect(FILES.length).toBeGreaterThan(25);
    expect(FILES.flatMap((f) => elementsOf(read(f)).filter((el) => el.tag === 'Button')).length).toBeGreaterThan(60);
  });

  test('take the site\'s one form for what they do, with no look of their own', () => {
    expect(FILES.flatMap((f) => faultsOf(f, read(f)))).toEqual([]);
  });

  test('what deletes is red from its first press', () => {
    for (const [file, words] of DELETES) {
      const hits = elementsOf(read(file)).filter((el) => el.tag === 'Button' && el.props_code.replace(/"/g, "'").includes(words));
      expect(hits.length, `${file}: ${words}`).toBe(1);
      expect(said(prop(hits[0], 'variant')), `${file}: ${words}`).toEqual(['danger']);
    }
  });

  test('the style that is known by its name only places', () => {
    const theme = read('src/components/account/accountTheme.js');
    expect(theme).toMatch(/export const GHOST_LINE = \{ marginLeft: [^,}]+ \};/);
  });

  test.each([
    ['a raw button', 'h(<button type="button">Go</button>)'],
    ['a switch', '<div role="switch" />'],
    ['checkboxes', '<input type="checkbox" />'],
    ['a round mark', '<input type="radio" />'],
    ['variant gold', '<Button variant="gold">Go</Button>'],
    ['variant (none)', '<Button>Go</Button>'],
    ['size lg', '<Button variant="primary" size="lg">Go</Button>'],
    ['style minHeight', '<Button variant="primary" style={{ minHeight: 44 }}>Go</Button>'],
    ['style color', '<Button variant="danger" style={open ? { color: RED } : undefined}>Go</Button>'],
    ['style (not readable)', '<Button variant="danger" style={TALL}>Go</Button>'],
    ['presses of plain words', '<Button variant="ghost">Go</Button>'],
    ['deletes and is not red', '<Button variant="secondary" onClick={() => removeAll()}>Go</Button>'],
  ])('the walker sees %s', (words, jsx) => {
    expect(faultsOf('src/components/account/Planted.jsx', `const x = () => (${jsx});`).join('\n')).toContain(words.replace(/^(size|variant) (?=\w)/, '$1 '));
  });
});
