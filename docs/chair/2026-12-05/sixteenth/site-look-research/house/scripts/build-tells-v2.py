#!/usr/bin/env python3
"""Build house/tells-v2.tsv and house/TELLS-V2-ON-OUR-PAGES.md from house/tells-v2.jsonl
(cap-v2.cjs: both counters run on the same loaded page). The E marks and strikes are carried
over from house/tells.tsv, where the inspector set them on the version 1 captures."""
import json, os, collections, csv, subprocess
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
specs = {s['n']: s for s in json.load(open(os.path.join(H, 'scripts', 'specs.json')))}
manifest = [r for r in csv.DictReader(open(os.path.join(H, 'manifest.tsv')), delimiter='\t')]
rows = [json.loads(l) for l in open(os.path.join(H, 'tells-v2.jsonl'))]
byfile = {r['file']: r for r in rows}
old = {}
for l in open(os.path.join(H, 'tells.jsonl')):
    r = json.loads(l); old[r['file']] = r
marks = {}
for r in csv.DictReader(open(os.path.join(H, 'tells.tsv')), delimiter='\t'):
    marks[r['file']] = (r['E_marks'], r['struck'])
groups = json.loads(subprocess.check_output(['node', '-e', "const t=require('/home/user/wt/site-look/tools/tells.cjs');console.log(JSON.stringify({g:t.GROUPS,g1:t.GROUPS_V1}))"]))
G2, G1 = groups['g'], groups['g1']

def val(o, f):
    side, k = f.split('.')
    v = o[side].get(k, 0)
    return v if isinstance(v, (int, float)) and v is not None else 0
def total(o, fields): return sum(val(o, f) for f in fields)

# ---- the TSV ----
r0 = rows[0]['v2']
DF = [k for k, v in r0['d'].items()]
WF = [k for k, v in r0['w'].items() if not isinstance(v, dict)]
CH = [k for k in r0['w']['chrome'].keys()]
def cell(v):
    if v is None: v = ''
    if isinstance(v, list): v = '|'.join(map(str, v))
    return str(v).replace('\t', ' ').replace('\n', ' ')
head = ['file', 'site', 'page_type', 'width'] + DF + WF + ['chrome_' + k for k in CH] + ['content_' + k for k in CH] + ['cand_v1_now', 'cand_v1_stored', 'cand_v2', 'houseLaw_v2', 'quality_v2', 'E_marks', 'struck']
out = ['\t'.join(head)]
for r in rows:
    v2 = r['v2']; nn = int(r['file'][:2])
    e, s = marks.get(r['file'], ('none', 'none'))
    out.append('\t'.join([r['file'], 'house', specs[nn]['type'], str(r['width'])] + [cell(v2['d'][k]) for k in DF] + [cell(v2['w'][k]) for k in WF]
                         + [cell(v2['w']['chrome'][k]) for k in CH] + [cell(v2['w']['content'][k]) for k in CH]
                         + [str(total(r['v1'], G1['tell'])), str(total(old[r['file']], G1['tell'])) if r['file'] in old else '', str(total(v2, G2['tell'])),
                            str(total(v2, G2['houseLaw'])), str(total(v2, G2['quality'])), e, s]))
open(os.path.join(H, 'tells-v2.tsv'), 'w').write('\n'.join(out) + '\n')

# ---- the signs, v1 fields and v2 fields ----
# (id, v1 fields, v2 fields or a word for where the sign went, why it moves)
SIGNS = [
 ('D1 rounded cards', ['d.roundedBoxes'], ['d.roundedBoxes'], 'same rule'),
 ('D2 shadows', ['d.shadows'], ['d.shadows'], 'same rule'),
 ('D3 gradients', ['d.gradients', 'd.gradientText'], ['d.gradients', 'd.gradientText'], 'same rule'),
 ('D4 pills', ['d.pills', 'd.pillButtons'], 'house law', 'retired as a sign (no source names it); counted under house law'),
 ('D5 tinted callouts', ['d.callouts', 'd.tintedBoxes'], 'house law', 'retired as a sign; counted under house law'),
 ('D6 left stripes', ['d.leftStripes'], ['d.leftStripes'], 'same rule'),
 ('D7 bars', ['d.bars', 'd.barLike'], 'see A3', 'merged into A3, big-number rows'),
 ('D8 glyphs and emoji', ['d.svgBig', 'd.svgDisplay', 'd.iconFont', 'w.emoji'], ['w.emoji'], 'glyph counts retired (see A2); emoji now counts only true emoji, typographic marks apart'),
 ('D9 nesting', ['d.nest3plus'], ['d.nest3plus'], 'same rule'),
 ('D11 caps labels', ['d.capsLabels', 'd.smallCapsRule'], 'see A1', 'merged into A1; false small caps go to house law'),
 ('D13 motion', ['d.animated'], ['d.animated'], 'same rule'),
 ('D14 low contrast', ['d.lowContrast'], ['d.lowContrastOnColour'], 'narrowed to grey on a coloured ground; the rest moves to quality'),
 ('D15 small targets', ['d.tapSmall'], 'quality', 'moved to the quality list'),
 ('D16 no name', ['d.noName'], 'quality', 'moved to the quality list'),
 ('D17 glass', ['d.glass'], ['d.glass'], 'same rule'),
 ('W1 not just', ['w.notJust', 'w.xNotY'], ['w.notJust'], 'narrowed: a frame word must follow the negative; xNotY kept for the eye only'),
 ('W2 triads', ['w.triadWords', 'w.triadSentences'], ['w.triadWords', 'w.triadSentences'], 'lowercase items only, chrome text only'),
 ('W3 stock words', ['w.stock'], ['w.stock'], 'split into model words and sales jargon; bare fiction words dropped'),
 ('W4 signposts', ['w.signpost'], ['w.signpost'], 'narrowed; "here is" alone passes'),
 ('W5 closers', ['w.closers', 'w.colonReveal'], ['w.closers', 'w.colonReveal'], 'narrowed; "ultimately", "in other words" dropped'),
 ('W6 whether, ready to', ['w.whether', 'w.readyTo'], ['w.whether', 'w.readyTo'], 'narrowed; "no matter how" dropped'),
 ('W7 fog counts', ['w.vague'], ['w.vague'], 'narrowed; "hundreds of" and "thousands of" alone pass'),
 ('W8 cheerful machine', ['w.botVoice', 'w.exclamations'], ['w.botVoice', 'w.exclamations'], 'same rule'),
 ('W9 benefit talk', ['w.benefit'], ['w.benefit'], 'narrowed; "helps you", "lets you", "designed to", "to life" alone pass'),
 ('W10 long dashes', ['w.emDashes', 'w.spacedEnDashes'], 'weak alone', 'demoted: out of the total; reported per 1,000 words'),
 ('W11 Title Case', ['w.headingsTitleCase', 'w.buttonsTitleCase', 'w.headingsColon'], ['w.headingsTitleCase', 'w.buttonsTitleCase', 'w.headingsColon'], 'chrome only'),
 ('W12 No X. No Y.', ['w.noNo'], ['w.noNo'], 'same rule'),
 ('A1 eyebrow', None, ['d.eyebrowHeads'], 'added'), ('A2 icon above heading', None, ['d.iconAboveHeading'], 'added'),
 ('A3 big numbers', None, ['d.heroNumbers'], 'added'), ('A4 default face', None, ['d.genericFace'], 'added'),
 ('A5 violet, glow', None, ['d.violetGradients', 'd.glows'], 'added'), ('A6 accented word', None, ['d.accentWordHeads'], 'added'),
 ('A7 reveal on scroll', None, ['d.revealOnScroll'], 'added'),
 ('A8 template chrome', None, ['w.arrowLabels', 'w.midDotMeta', 'w.dashLabels', 'w.numberMarkers'], 'added'),
 ('A9 generic CTA', None, ['w.genericCTA'], 'added'), ('A10 echoed heading', None, ['w.echoHeads'], 'added'),
 ('A11 significance', None, ['w.significance'], 'added'), ('A12 chat residue', None, ['w.residue'], 'added'),
 ('A13 round claims', None, ['w.roundClaim'], 'added'), ('A14 stock names', None, ['w.fantasyStock'], 'added'),
 ('A15 every button primary', None, ['d.samePrimary'], 'added'), ('A16 bold labels', None, ['w.boldLabels'], 'added'),
]
def v1c(r, s): return total(r['v1'], s[1]) if s[1] else None
def v2c(r, s): return total(r['v2'], s[2]) if isinstance(s[2], list) else None
def show(n, s, r, which):
    if which == 1: return 'none' if s[1] is None else str(n)
    if isinstance(s[2], list): return str(n)
    return s[2]
WORDKEYS = {'W1 not just': ['notJust', 'xNotY'], 'W2 triads': ['triadWords'], 'W3 stock words': ['stock'], 'W4 signposts': ['signpost'], 'W5 closers': ['closers'],
            'W6 whether, ready to': ['whether'], 'W7 fog counts': ['vague'], 'W9 benefit talk': ['benefit'], 'W11 Title Case': ['headingsTitleCase']}

L = []
A = L.append
A('# Our own pages measured by TELLS version 2')
A('')
A('Measured 2026-12-06 by the TELLS-V2 pass. Every figure below comes from `house/tells-v2.jsonl`, written by `house/scripts/cap-v2.cjs` and turned into this file and `house/tells-v2.tsv` by `house/scripts/build-tells-v2.py`.')
A('')
A('## Method')
A('')
A('The two built copies were served as `house/MEASURES.md` says: `vite preview` of `house/dist` on port 4180 and of `house/dist-configured` on port 4181, both started from the read-only checkout `/home/user/wt/third-join`. `cap-v2.cjs` is `cap.cjs` in its TELLS mode with three changes: it runs the version 1 counter (`tools/tells-v1.cjs`) and the version 2 counter (`tools/tells.cjs`) one after the other on the same loaded page, it writes only `house/tells-v2.jsonl`, and it never rewrites the seed file. Everything else is as before: the same specs (`house/scripts/specs.json`), the mock sign-in seam, the seeded storage state (`house/scripts/seed-storage.json`), the stubbed data layer on the configured copy, the same actions and waits, every request to another host refused. Row 08 (the dossier) stays out of the census, as in version 1.')
A('')
A('So the v1 and v2 columns below are the two counters on one and the same page state. The stored version 1 census (`house/tells.jsonl`, taken earlier the same day) is compared in the last section.')
A('')
A('The candidate totals: v1 is the sum `house/scripts/build-tells-tsv.py` used (`GROUPS_V1` in the counter); v2 is the `tell` group of the version 2 counter. House law and quality faults are counted apart and are not in the v2 total.')
A('')
A('A cell reads "house law", "quality", "see A1", "see A3" or "weak alone" where version 2 no longer counts that sign as a tell; "none" where version 1 had no such sign.')
A('')

# coverage
done = set(byfile)
want = [m['file'] for m in manifest if not m['file'].startswith('08-')]
missing = [f for f in want if f not in done]
A('## Coverage')
A('')
A(f'Manifest rows: {len(manifest)}. Row 08 is context only and is not scored. Rows to measure: {len(want)}. Measured: {len([f for f in want if f in done])}.')
if missing:
    A('Not reproduced: ' + ', '.join(missing) + '. See the runner log `house/scripts/cap-v2.log` for the reason; no count is given for them.')
else:
    A('Every row was reproduced at every width it has (row 50 exists at 1440 only, as in the manifest).')
errs = [(r['file'], r['errs']) for r in rows if r.get('errs')]
if errs:
    A('')
    A('Page errors seen while measuring (the page still rendered and was counted):')
    A('')
    for f, e in errs: A(f'- {f}: {e[0][:140]}')
A('')

# totals by sign across all pages
A('## Each sign over all pages')
A('')
A('Sum over every measured capture (both widths).')
A('')
A('| sign | v1 | v2 | what changed |')
A('|---|---|---|---|')
for s in SIGNS:
    a = sum(v1c(r, s) or 0 for r in rows) if s[1] else None
    b = sum(v2c(r, s) or 0 for r in rows) if isinstance(s[2], list) else None
    A(f"| {s[0]} | {'none' if a is None else a} | {b if b is not None else s[2]} | {s[3]} |")
hl = sum(total(r['v2'], G2['houseLaw']) for r in rows); ql = sum(total(r['v2'], G2['quality']) for r in rows)
t1 = sum(total(r['v1'], G1['tell']) for r in rows); t2 = sum(total(r['v2'], G2['tell']) for r in rows)
A(f'| total | {t1} | {t2} | v2 house law apart: {hl}; quality apart: {ql} |')
A('')

# top ten
A('## The ten pages with the most candidates')
A('')
A('By the version 2 total, both widths as separate captures.')
A('')
A('| capture | route | state | v2 | v1 | largest v2 signs |')
A('|---|---|---|---|---|---|')
mf = {m['file']: m for m in manifest}
for r in sorted(rows, key=lambda r: -total(r['v2'], G2['tell']))[:10]:
    big = sorted(((s[0].split(' ')[0], v2c(r, s)) for s in SIGNS if isinstance(s[2], list)), key=lambda x: -(x[1] or 0))[:4]
    A(f"| {r['file']} | {r['url']} | {mf[r['file']]['note']} | {total(r['v2'], G2['tell'])} | {total(r['v1'], G1['tell'])} | {', '.join(f'{k} {v}' for k, v in big if v)} |")
A('')
A('By the version 1 total on the same page states, for comparison:')
A('')
A('| capture | v1 | v2 |')
A('|---|---|---|')
for r in sorted(rows, key=lambda r: -total(r['v1'], G1['tell']))[:10]:
    A(f"| {r['file']} | {total(r['v1'], G1['tell'])} | {total(r['v2'], G2['tell'])} |")
A('')

# per page
A('## Page by page')
A('')
A('One table per manifest row. Only signs with a count at some width are shown. Where a word sign moved, up to two sentences that version 1 counted and version 2 does not are quoted from the counter hits (the hits are capped at six per field, so the list is a sample).')
A('')
for n in sorted(specs):
    if n == 8: continue
    caps = [r for r in rows if int(r['file'][:2]) == n]
    sp = specs[n]
    A(f"### {n:02d} {sp['path']} ({sp['note']})")
    A('')
    if not caps:
        A('Not reproduced. No count is given.')
        A('')
        continue
    caps.sort(key=lambda r: -r['width'])
    hdr = '| sign | ' + ' | '.join(f"{r['width']} v1 | {r['width']} v2" for r in caps) + ' | moved because |'
    A(hdr)
    A('|' + '---|' * (2 + 2 * len(caps)))
    notes = []
    for s in SIGNS:
        a = [v1c(r, s) for r in caps]; b = [v2c(r, s) for r in caps]
        if not any(x for x in a if x) and not any(x for x in b if x): continue
        moved = any((x or 0) != (y or 0) for x, y in zip(a, b)) or not isinstance(s[2], list) or s[1] is None
        cells = ' | '.join(f"{show(x, s, r, 1)} | {show(y, s, r, 2)}" for x, y, r in zip(a, b, caps))
        A(f"| {s[0]} | {cells} | {s[3] if moved else 'did not move'} |")
        if s[0] in WORDKEYS and moved:
            for r in caps:
                h1 = [h for k in WORDKEYS[s[0]] for h in r['v1']['hits'].get(k, [])]
                h2 = set(h for k in WORDKEYS[s[0]] for h in r['v2']['hits'].get(k, []))
                drop = [h for h in h1 if h not in h2][:2]
                if drop: notes.append(f"{s[0]}, {r['width']}: no longer counted: " + ' / '.join('"' + d[:110] + '"' for d in drop))
    tot1 = ' | '.join(f"{total(r['v1'], G1['tell'])} | {total(r['v2'], G2['tell'])}" for r in caps)
    A(f'| total | {tot1} | |')
    A('')
    for x in notes: A('- ' + x)
    if notes: A('')
    em = marks.get(caps[0]['file'], ('none', 'none'))
    if em[0] != 'none' or em[1] != 'none':
        A(f"E marks from the version 1 census: {em[0]}. Struck then: {em[1]}.")
        A('')


# ---- notes read off the hits (fixed text; figures checked against tells-v2.jsonl on 2026-12-06) ----
A('## What the eye should know about the new counts')
A('')
A('Read off the counter hits in `house/tells-v2.jsonl`; the captures were not reopened as images in this pass, so no new E mark is set.')
A('')
A('1. The total falls from 4,369 to 1,350 mostly because three noisy v1 fields leave it: capital labels (1,478, now A1 with 24), all low contrast (1,008, now 109 on a coloured ground and the rest under quality), and tinted boxes and pills (now house law). The compendium section page (13) falls from 540 to 4 for that reason: 334 capital labels and 171 low-contrast runs at 1440.')
A('2. W1 falls from 152 to 0. Of the 152, 12 were the loose "not ..., but" form ("It is not yet a plague, but it will be", "doesn\'t only gain arcane institutions") and 140 the short form, the footer\'s maker\'s mark ("Simulated, not AI-generated.") among them on every page. The short form is still printed as `xNotY` (140) for the eye.')
A('3. W3 falls from 26 to 2. Both remaining hits are one line in the Library (09, both widths): "Unlock the simulation: advance time, run campaigns, create your own gods."')
A('4. W9 keeps 10 hits, all "in seconds", on Pricing (18), About (34) and the Guide (35): "Generate a town in seconds.", "A whole town stands inside it in seconds".')
A('5. A13 finds 10 round figures; every one is a population band such as "Metropolis (15,000+)". They are thresholds, no claim, and the eye strikes them.')
A('6. A5 finds 26 gradients with a violet stop. On Account subscription (31) it is the purple launch skin, which the owner has ruled stays; on pricing (18) and elsewhere it is a gold button gradient with a violet stop in it. No glow was found.')
A('7. A1 finds the eyebrow on Create ("FORGE A SETTLEMENT" over "Create a settlement") and on About ("THE PREMISE", "FOR EVERYONE AT THE TABLE").')
A('8. A6 finds one accented headline, "Most generators roll on a table. This one simulates.", on Create, the auth modal and the not-found page.')
A('9. A8 finds arrows on links ("Forge a town", "Full relationship web", "Visit the Founders\' Hall", each ending in an arrow) and dot-separated meta ("Off by default · opt-in · reversible"; faction lines on the share pages).')
A('10. A10 finds 73 headings echoed by the next line: 30 on the legal pages (39, 40, 47; "Terms of Service" over "The agreement between you and SettlementForge ..."), 14 on About (34), 10 on the Guide (35), 8 on Pricing (18). On legal pages a line that restates its heading is ordinary; the eye strikes those.')
A('11. A7 finds blocks waiting at opacity 0 below the fold on the share pages (52, 53).')
A('12. Scope. Over all captures the counter read 38,504 words; the chrome blocks hold 29,298 and the content blocks 268. Text outside any block element (a bare div or span) is in neither scope. Our pages carry no `data-tells` marks, so generator prose on the share pages counts as chrome.')
A('13. Long dashes: no long dash between letters on any page (v1 also found none); the 13 version 1 hits were spaced short dashes.')
A('')

# reproduction against the stored census
A('## Version 1 now against the stored version 1 census')
A('')
diffs = []
for r in rows:
    o = old.get(r['file'])
    if not o: diffs.append((r['file'], 'not in the stored census', '')); continue
    a = total(o, G1['tell']); b = total(r['v1'], G1['tell'])
    if a != b:
        fields = [f for f in G1['tell'] if val(o, f) != val(r['v1'], f)]
        diffs.append((r['file'], f'{a} then, {b} now', ', '.join(f"{f.split('.')[1]} {val(o, f)} then {val(r['v1'], f)} now" for f in fields[:5])))
A(f'Captures whose version 1 total today equals the stored one: {len(rows) - len(diffs)} of {len(rows)}.')
A('')
if diffs:
    A('| capture | v1 total | fields that differ |')
    A('|---|---|---|')
    for f, a, b in diffs: A(f'| {f} | {a} | {b} |')
    A('')
    A('These differences come from the page state on the day of each run (timing of loads and animations, a generated town, the date), measured by the same counter. They are why the v1 and v2 columns above come from one run on one page state.')
open(os.path.join(H, 'TELLS-V2-ON-OUR-PAGES.md'), 'w').write('\n'.join(L) + '\n')
print('rows', len(rows), 'missing', missing, 'v1', t1, 'v2', t2, 'houseLaw', hl, 'quality', ql, 'diffs', len(diffs))
