#!/usr/bin/env node
/**
 * generate-site-search.mjs: THE TEXT THE SITE'S SEARCH READS, drawn from the pages themselves and never typed.
 *
 *   npm run gen:site-search              writes src/lib/siteSearch/siteSections.generated.js
 *   node scripts/generate-site-search.mjs --check     writes nothing; exits 1 when the file is older than the pages
 *
 * The Guide, About, Terms, Privacy and the Roadmap are React pages. This draws each one as the browser would and reads its parts
 * in page order: a part is a section, a sub-heading or a row that carries an id (the address a result opens), with its heading and
 * its own lines. tests/lib/siteSearchFreshness.test.js runs the check, so a page that changes without this file goes red.
 *
 * WHAT WAITS FOR A SWITCH. Each page is drawn with every switch of lib/siteSearch/siteSwitches.js as it ships, with all of them
 * open, and with each one turned alone. A line that comes or goes with a switch is written with that switch's name beside it, and
 * the search asks the switch itself when it is used. A part under the site's mark "Under development" keeps the names of its doors.
 *
 * Vite's own module loader reads the pages (scripts/review/reader-corpus.mjs says why it and nothing else). The environment is a
 * fixed literal, so no value of the shell this runs in can reach the file. No timestamp; page order; the same every time.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = join(ROOT, 'src/lib/siteSearch/siteSections.generated.js');

/** The pages, in the order the search lists them: the view (lib/routes.js) and the module that draws it. */
const PAGES = [
  { view: 'about-guide', file: 'src/components/HowToUse.jsx' },
  { view: 'about-what-this-is', file: 'src/components/about/AboutWhatThisIs.jsx' },
  { view: 'terms', file: 'src/components/legal/TermsPage.jsx' },
  { view: 'privacy', file: 'src/components/legal/PrivacyPage.jsx' },
  { view: 'roadmap', file: 'src/components/howto/RoadmapPage.jsx' },
];

/** The file that holds each switch, by the switch's own name (the names of SITE_SWITCHES, checked below). */
const SWITCH_FILES = {
  purchasesOpen: 'src/lib/launchGate.js',
  creditsOpen: 'src/lib/launchGate.js',
  launchControlsShown: 'src/lib/launchGate.js',
  customContentShown: 'src/lib/launchGate.js',
  surveyorButtonShown: 'src/lib/launchGate.js',
  galleryMapsCampaignsShown: 'src/lib/launchGate.js',
  compendiumOperationsShown: 'src/lib/compendiumOperationsGate.js',
  humanCheckOn: 'src/lib/humanCheck.js',
  engineRemoteOpen: 'src/lib/engineRemote.js',
  CANONIZE_LINE_SHOWN: 'src/config/bookmarkLines.js',
  FULL_EDITOR_LINE_SHOWN: 'src/config/bookmarkLines.js',
  NEW_CAMPAIGN_SHOWN: 'src/config/bookmarkLines.js',
  POWERS_PAGE_OPEN: 'src/components/townPages/powersPageOpen.js',
  doorClosed: 'src/lib/underDevelopment.js',
};

/** What the switches read while the pages are drawn: a name set here answers in place of the switch's own word. */
const turned = globalThis.__siteSearchSwitches = { set: {}, live: [] };
const turn = (set) => { turned.set = set; for (const f of turned.live) f(); };

/** Give each switch of a file the seam above. A switch written in a form this does not know stops the script. */
function withSeams(code, names) {
  let out = code;
  for (const name of names) {
    const before = out;
    if (/^[A-Z_]+$/.test(name)) {
      out = out.replace(new RegExp(`export const ${name} = (true|false);`), (_, v) => (
        `export let ${name} = ${v};\n{ const s = globalThis.__siteSearchSwitches; s?.live.push(() => { ${name} = s.set.${name} ?? ${v}; }); }`));
    } else if (new RegExp(`export function ${name}\\(`).test(out)) {
      const key = name === 'doorClosed' ? '`door:${name}`' : `'${name}'`;
      const answer = name === 'doorClosed' ? '!s' : 's';
      out = out.replace(new RegExp(`(export function ${name}\\([^\\n]*\\) \\{\\n)`),
        `$1  { const s = globalThis.__siteSearchSwitches?.set[${key}]; if (typeof s === 'boolean') return ${answer}; }\n`);
    } else {
      out = out.replace(new RegExp(`export const ${name} = \\(\\) => ([^;]+);`),
        `export const ${name} = () => globalThis.__siteSearchSwitches?.set['${name}'] ?? ($1);`);
    }
    if (out === before) throw new Error(`generate-site-search: the switch ${name} is written in a form this script does not know`);
  }
  return out;
}

const MARK = 'src/components/UnderDevelopmentMark.jsx';
/** The site's mark, drawn as the names of its doors: an open door still leaves its name, and the search asks the door. */
const MARK_STAND_IN = `import { createElement } from 'react';
export const NotYetWords = () => null;
export default ({ doors = [], block = false }) => createElement('span', { 'data-doors': [].concat(doors).join(' '), 'data-block': block ? '' : undefined });`;

const plugin = {
  name: 'site-search-seams',
  enforce: 'pre',
  transform(code, id) {
    const rel = id.split('?')[0].replace(/\\/g, '/').slice(ROOT.length + 1);
    if (rel === MARK) return { code: MARK_STAND_IN, map: null };
    const names = Object.keys(SWITCH_FILES).filter((n) => SWITCH_FILES[n] === rel);
    return names.length ? { code: withSeams(code, names), map: null } : null;
  },
};

const squash = (s) => s.replace(/\s+/g, ' ').trim();
const LINES = new Set(['P', 'LI', 'FIGCAPTION', 'BLOCKQUOTE', 'H2', 'H3', 'H4']);
// a drawn figure is an example of what the site makes: its caption says what it is, and what is drawn in it is no text of the page
const NEVER = 'figure > :not(figcaption), nav, svg, button, .sg-actions, .sg-head, .sg-notice, script, style, img';

/** One drawn page as its parts: `{ id, name, under, lines, doors }`, in page order. A line above the first part is no part's. */
function partsOf(body) {
  const parts = [];
  const open = (id, name, under) => {
    const part = { id, name: squash(name), under, lines: [], doors: [] };
    parts.push(part);
    return part;
  };
  const walk = (el, given) => {
    let part = given;
    for (const child of el.children) {
      if (child.matches(NEVER)) continue;
      if (child.hasAttribute('data-doors')) {
        if (part && child.hasAttribute('data-block')) part.doors.push(...child.getAttribute('data-doors').split(' '));
      } else if (child.tagName === 'SECTION' && child.id) {
        walk(child, open(child.id, child.querySelector('h1, h2')?.textContent || '', null));
      } else if ((child.tagName === 'H2' || child.tagName === 'H3') && child.id) {
        const under = child.tagName === 'H3' && part ? part.under || part.id : null;
        part = open(child.id, child.textContent, under);
      } else if (child.id && child.parentElement.classList.contains('guide-rows')) {
        const [label, ...rest] = child.children;
        open(child.id, label.textContent, part.under || part.id).lines.push(squash(rest.map((r) => r.textContent).join(' ')));
      } else if (child.parentElement.classList.contains('guide-rows')) {
        part?.lines.push(squash([...child.children].map((c) => c.textContent).join(': ')));
      } else if (child.tagName === 'H2' && el.tagName === 'SECTION' && el.id) {
        // the section's own heading, already its name
      } else if (LINES.has(child.tagName) && !child.querySelector('p, li')) {
        const line = squash(child.textContent);
        if (line) part?.lines.push(/^H[2-4]$/.test(child.tagName) ? `# ${line}` : line); // a small heading, marked (siteMatch.js :: HEADING)
      } else {
        const after = walk(child, part);
        if (after !== part && !child.matches('.guide-group, section')) part = after; // a heading inside a plain box opens what follows it
      }
    }
    return part;
  };
  walk(body, null);
  return parts;
}

/** Draw every page in every state it needs, and lay the parts and lines together with the switches each waits for. */
export async function buildSiteSections() {
  const [{ createServer }, { JSDOM }, React, { renderToStaticMarkup }] = await Promise.all([
    import('vite'), import('jsdom'), import('react'), import('react-dom/server'),
  ]);
  const server = await createServer({
    configFile: false, root: ROOT, logLevel: 'error', appType: 'custom', plugins: [plugin],
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
    define: { 'import.meta.env': JSON.stringify({ MODE: 'production', DEV: false, PROD: true, SSR: true, BASE_URL: '/' }) },
  });
  try {
    const { SITE_SWITCHES } = await server.ssrLoadModule('/src/lib/siteSearch/siteSwitches.js');
    const names = Object.keys(SITE_SWITCHES);
    const strayed = names.filter((n) => !n.startsWith('door:') && !SWITCH_FILES[n]);
    if (strayed.length) throw new Error(`generate-site-search: no file is known for ${strayed.join(', ')}`);
    turn({});
    const base = Object.fromEntries(names.map((n) => [n, false]));
    /** A section that prints no heading (About's first stands under the page's own) goes by its name in the manifest of the pages. */
    const { ABOUT_UNITS } = await server.ssrLoadModule('/src/lib/aboutMapping.js');
    const named = (view, id) => ABOUT_UNITS.find((u) => u.view === view && u.anchor === id)?.heading || '';
    const dom = new JSDOM('<!doctype html><body></body>');
    const out = [];
    for (const { view, file } of PAGES) {
      const Page = (await server.ssrLoadModule(`/${file}`)).default;
      const drawn = new Map();
      const draw = (state) => {
        const key = names.map((n) => (state[n] ? 1 : 0)).join('');
        if (!drawn.has(key)) {
          turn(state);
          dom.window.document.body.innerHTML = renderToStaticMarkup(React.createElement(Page));
          drawn.set(key, partsOf(dom.window.document.body));
        }
        return drawn.get(key);
      };
      /** The switches that decide whether `there(parts)` holds, seen from a state in which it does. */
      const waitsFor = (state, there) => names.filter((n) => !there(draw({ ...state, [n]: !state[n] })))
        .map((n) => `${state[n] ? '+' : '-'}${n}`);
      const states = [base, Object.fromEntries(names.map((n) => [n, true])), ...names.map((n) => ({ ...base, [n]: true }))];
      /** @type {Array<any>} */
      const parts = [];
      for (const state of states) {
        let after = -1;
        for (const seen of draw(state)) {
          let at = parts.findIndex((p) => p.id === seen.id);
          if (at === -1) {
            at = after + 1;
            const when = waitsFor(state, (all) => all.some((p) => p.id === seen.id));
            parts.splice(at, 0, { ...seen, when, lines: [] });
          }
          after = at;
          const part = parts[at];
          let line = -1;
          for (const text of seen.lines) {
            let i = part.lines.findIndex((l) => l.text === text);
            if (i === -1) {
              i = line + 1;
              const when = waitsFor(state, (all) => all.some((p) => p.id === seen.id && p.lines.includes(text)));
              part.lines.splice(i, 0, { text, when: when.filter((w) => !part.when.includes(w)) });
            }
            line = i;
          }
        }
      }
      for (const p of parts) p.name ||= named(view, p.id);
      // A part with no line of its own and parts under it is only their heading (the Roadmap's states): it is no result, and its name
      // goes with each of them as `state`.
      const headings = new Map(parts.filter((p) => p.name && !p.lines.length && parts.some((q) => q.under === p.id)).map((p) => [p.id, p.name]));
      for (const p of parts) {
        if (headings.has(p.id)) continue;
        if (!p.id || !p.name) throw new Error(`generate-site-search: a part of ${view} has no ${p.id ? 'heading' : 'id'} (${p.id || p.name})`);
        out.push({
          view, id: p.id, name: p.name,
          ...(headings.has(p.under) ? { state: headings.get(p.under) } : p.under ? { under: p.under } : {}),
          ...(p.doors.length ? { doors: p.doors } : {}),
          ...(p.when.length ? { when: p.when } : {}),
          lines: p.lines.map((l) => (l.when.length ? [l.text, ...l.when] : l.text)),
        });
      }
    }
    return out;
  } finally {
    await server.close();
  }
}

/** @param {Awaited<ReturnType<typeof buildSiteSections>>} parts */
export function printSiteSections(parts) {
  return `/**
 * siteSections.generated.js: WRITTEN BY scripts/generate-site-search.mjs FROM THE PAGES; NEVER EDIT IT.
 * Run \`npm run gen:site-search\` after a change to the Guide, About, Terms, Privacy or the Roadmap.
 *
 * Each row is one part of a page: the page's view, the part's id, its heading, the part it stands under, its state on the
 * Roadmap, the doors its mark names, the switches it waits for, and its lines (a line that waits for a switch is a list: the
 * line, then the switches).
 */

/**
 * @typedef {{ view: string, id: string, name: string, under?: string, state?: string, doors?: string[], when?: string[],
 *   lines: Array<string | string[]> }} SitePart
 */

/** @type {ReadonlyArray<SitePart>} */
export const SITE_SECTIONS = Object.freeze([
${parts.map((p) => `  ${JSON.stringify(p)},`).join('\n')}
]);
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fresh = printSiteSections(await buildSiteSections());
  let held = '';
  try { held = readFileSync(OUT, 'utf8'); } catch { /* not written yet */ }
  if (process.argv.includes('--check')) {
    if (held !== fresh) {
      console.error('siteSections.generated.js is older than the pages. Run: npm run gen:site-search');
      process.exit(1);
    }
    console.log('siteSections.generated.js is as the pages are.');
  } else {
    writeFileSync(OUT, fresh);
    console.log(`Wrote ${OUT.slice(ROOT.length + 1)}`);
  }
  process.exit(0);
}
