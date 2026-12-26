# One whole PDF of one settlement, from the command line

The scripts are tools, not tests: save the first two as `tests/pdf/zz-real.test.js` and `tests/pdf/zz-draw.test.js`, never commit them there, and take them
away before the whole suite runs. OUT is a folder of your own outside the repository.

1. Forge settlements: `docs/chair/2026-12-25/slips/FORGE-AND-PRINT.md`, first script; one JSON each. For a crisis hand the forge the button's fuller
   config: `birthConfig({ ...DEFAULT_CONFIG, settType: 'town', selectedStresses: ['under_siege'], selectedStressesRandom: false })`
   (`DEFAULT_CONFIG` from `src/store/configSlice.js`; two crises: `['under_siege', 'plague_onset']`; `['famine']`).
2. Catch what the real export hands to the document:
   `echo '[["OUT/town.json","OUT/town.props.json",{"now":"1 January 2027"}]]' > OUT/towns.json; TOWNS=OUT/towns.json npx vitest run tests/pdf/zz-real.test.js`
3. Draw it: `echo '[["OUT/town.props.json","OUT/town.pdf",{}]]' > OUT/draw.json; DRAW=OUT/draw.json npx vitest run tests/pdf/zz-draw.test.js`
   The third item takes any prop of the document: `{"sheetSize":"LETTER"}`, `{"paper":"plain"}`, `{"variant":"campaign_state","phase":"canon"}`,
   `{"isFounder":true}`, `{"isAnonymous":true}`; `{"over":{"name":"A very long name"}}` changes the record.
4. Look: `pdftoppm -r 100 -png OUT/town.pdf OUT/p`. Measure: the third script, `python3 measure.py OUT/town.pdf` (words off the sheet or in the foot, words over
   words, a heading alone at a foot, how often a picture is held). It names the tall first letter of the Overview on every print; that is no fault.
5. War and faith, narration, a timeline: change the caught props. `campaign` as in `tests/pdf/liveWorld.test.js` (two fixtures joined, the settlement's id as
   theirs) with `phase: 'canon'` and `faithUnlocked: true`; `eventLog` as in `tests/pdf/fullPdf.render.test.jsx`; a narrated copy as `aiSettlement` with
   `narrativeNotes`, and for the page Guidance `dmCompass`, `identityMarkers`, `frictionPoints`, `connectionsMap`.

The start commit's own export for comparison: a second worktree of c2ecf2ea with `node_modules` linked and the same two files.

`tests/pdf/zz-real.test.js`

```js
/** @vitest-environment jsdom */
import { readFileSync, writeFileSync } from 'node:fs'; import { test, vi } from 'vitest';
const T = JSON.parse(readFileSync(process.env.TOWNS, 'utf8'));
let got = null;
vi.mock('@react-pdf/renderer', async (orig) => ({ ...(await orig()), pdf: (el) => { got = el.props; return { toBlob: async () => new Blob(['x']) }; } }));
test.each(T)('%s', async (path, out, options) => {
  const { generateSettlementPDF } = await import('../../src/utils/generateSettlementPDF.js');
  globalThis.URL.createObjectURL = () => 'blob:x'; globalThis.URL.revokeObjectURL = () => {};
  const d = JSON.parse(readFileSync(path, 'utf8'));
  await generateSettlementPDF(d.settlement || d, options || {}).catch((e) => console.log('ERR', String(e).slice(0, 300)));
  if (!got) throw new Error('no props'); writeFileSync(out, JSON.stringify(got)); got = null;
}, 110000);
```

`tests/pdf/zz-draw.test.js`

```js
/** @vitest-environment node */
import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path'; import { readFileSync, writeFileSync } from 'node:fs';
import React from 'react'; import { test, vi } from 'vitest'; import { Font, renderToBuffer } from '@react-pdf/renderer';
vi.unmock('../../src/domain/display/townPrinted.js');
const R = join(dirname(fileURLToPath(import.meta.url)), '../..'); const f = (n, w, s) => ({ src: join(R, 'public/fonts', n), fontWeight: w, ...(s ? { fontStyle: 'italic' } : {}) });
const reg = () => { Font.register({ family: 'Lora', fonts: [f('Lora-Regular.ttf', 400), f('Lora-Bold.ttf', 700), f('Lora-Italic.ttf', 400, 1), f('Lora-BoldItalic.ttf', 700, 1)] });
  Font.register({ family: 'Nunito', fonts: [f('Nunito-Regular.ttf', 400), f('Nunito-Bold.ttf', 700), f('Nunito-ExtraBold.ttf', 800), f('Nunito-Italic.ttf', 400, 1)] }); };
const pic = (n) => { try { return `data:image/jpeg;base64,${readFileSync(join(R, 'public/print', `${n}.jpg`)).toString('base64')}`; } catch { return null; } };
const NO = !!process.env.NOART;
const artOf = (tier) => ({ leaves: { hair1: pic('leaf-hair-1'), hair2: pic('leaf-hair-2'), flesh1: pic('leaf-flesh-1'), flesh2: pic('leaf-flesh-2') }, cover: pic(`cover-${tier}`) || pic('cover-town'), titles: { Summary: pic('title-summary'), Systems: pic('title-systems'), World: pic('title-world'), Notes: pic('title-notes') } });
test.each(JSON.parse(readFileSync(process.env.DRAW, 'utf8')))('%s %s', async (props, out, more) => {
  reg(); const { SettlementPDF } = await import('../../src/pdf/SettlementPDF.jsx');
  const p = JSON.parse(readFileSync(props, 'utf8')); const { over, ...rest } = more || {}; if (over) Object.assign(p.settlement, over);
  const t0 = Date.now(); const b = await renderToBuffer(React.createElement(SettlementPDF, { ...p, art: NO ? null : artOf(p.settlement.tier), ...rest })); console.log(out, b.length, 'bytes', Date.now() - t0, 'ms');
  writeFileSync(out, b);
}, 170000);
```

`measure.py`

```python
import subprocess,re,sys,html,os
def pages(f):
    t=subprocess.run(['pdftotext','-bbox',f,'-'],capture_output=True,text=True).stdout
    for m in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>',t,re.S):
        yield float(m[1]),float(m[2]),[(float(a),float(b),float(c),float(d),html.unescape(w)) for a,b,c,d,w in re.findall(r'<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">(.*?)</word>',m[3])]
for f in sys.argv[1:]:
    out=[];n=0
    for i,(W,H,w) in enumerate(pages(f),1):
        n=i; L=48 if W>600 else 54
        big=any(x[4] in('Summary','Systems','World','Notes') and x[3]-x[1]>45 for x in w)
        for x in w:
            if x[0]<L-3 or x[2]>W-L+4 or x[1]<15 or x[3]>H-10: out.append(f'p{i} off: {x}')
            if not big and i>1 and x[3]>H-46+4 and x[1]<H-40: out.append(f'p{i} in foot: {x}')
        # overlaps
        ws=sorted(w,key=lambda a:a[1])
        for a in range(len(ws)):
            for b in range(a+1,len(ws)):
                A,B=ws[a],ws[b]
                if B[1]>A[3]: break
                ox=min(A[2],B[2])-max(A[0],B[0]); oy=min(A[3],B[3])-max(A[1],B[1])
                hh=min(A[3]-A[1],B[3]-B[1])
                if ox>1.5 and oy>hh*.55: out.append(f'p{i} over: {A[4]} / {B[4]} ({ox:.1f},{oy:.1f})')
        body=[x for x in w if x[1]>45 and x[3]<H-40]
        if body and i>2 and not big:
            last=max(x[3] for x in body); line=[x for x in body if abs(x[3]-last)<3]
            hgt=max(x[3]-x[1] for x in line)
            if hgt>17.5 and 'NOTES' not in [x[4] for x in line]: out.append(f'p{i} head at foot: {" ".join(x[4] for x in line)} y={last:.0f}')
        if not body and not big and i>1: out.append(f'p{i} empty')
    imgs=subprocess.run(['pdfimages','-list',f],capture_output=True,text=True).stdout.split('\n')[2:]
    obj={}
    for l in imgs:
        c=l.split()
        if len(c)>10: obj.setdefault((c[2],c[3],c[4]),set()).add(c[10])
    print(os.path.basename(f),n,'sheets',os.path.getsize(f),'bytes; objects',{f'{k[0]} {k[1]}x{k[2]}':len(v) for k,v in obj.items()}); print('\n'.join('   '+o for o in out[:14]))
```
