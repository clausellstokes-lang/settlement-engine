/**
 * index.test.ts: execution test of the card of a shared settlement.
 *
 * Runs the real handler with a settlement, a pen and pieces of its own, and pins the trust boundary: the method gate, the bound of the
 * address, the way back to the site's own card on every error, by day and by night, the picture's type and how long it may be kept, and
 * above all the SEED-SECRET FIREWALL: a projection that smuggles a seed or a secret can never reach the card's letters, and cardLetters
 * draws ONLY the public fields it names and XML-escapes them. No live Supabase, no WASM module. How the card looks is told by
 * tests/build/settlementCards.test.js.
 */
import { assertEquals, assert, assertAlmostEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import * as jpeg from 'https://esm.sh/jpeg-js@0.4.4';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { BANDS, CARD, MAKER, NAME, WOOD } from './card.js';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
});

type OgProjection = import('./index.ts').OgProjection;
const { handleOgImage: drawCard, cardLetters, creditOf, CARD_BUCKET } = await import('./index.ts');
/** The door with a card left in the count, unless the test says otherwise. */
const handleOgImage: typeof drawCard = (req, deps = {}) => drawCard(req, { takeCard: () => Promise.resolve(true), ...deps });
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

const SITE = 'https://settlementforge.com';

const sampleProjection: OgProjection = {
  name: 'Ashford-on-Vell',
  tier: 'town',
  terrain: 'riverside',
  population: 2400,
  age: 312,
  maker: 'Maren',
  unlisted: false,
};

const get = (slug: string, method = 'GET', look = '') =>
  new Request(`https://edge/og-image?slug=${encodeURIComponent(slug)}${look && `&look=${look}`}`, { method });

/** Where a line's ink begins and ends: half its size for every letter, and a tenth before the first. */
const ink = (text: string) => Promise.resolve({ from: 0.1, to: 0.1 + text.length / 2 });

/** A pen that draws nothing and keeps the letters it was handed. */
function penSpy() {
  const seen: string[] = [];
  return {
    seen,
    pen: () => Promise.resolve({
      ink,
      draw: (svg: string) => {
        seen.push(svg);
        return Promise.resolve(new Uint8Array(CARD.w * CARD.h * 4));
      },
    }),
  };
}

/** The credit a ground carries: a JPEG's segment APP1 with an XMP packet. */
const CREDIT = (() => {
  const said = new TextEncoder().encode('http://ns.adobe.com/xap/1.0/\0<x:xmpmeta>Made with Google AI</x:xmpmeta>');
  return new Uint8Array([0xff, 0xe1, (said.length + 2) >> 8, (said.length + 2) & 255, ...said]);
})();

/** The pieces as small honest JPEGs of one grey, the ground with its credit: the edge task gives a test no right to read files. */
const pieces: Record<string, Uint8Array> = {};
for (const [kind, high] of [['ground', CARD.h], ['sheet', BANDS.paper.height + BANDS.ribbon.height]] as const) {
  const plain = new Uint8Array(jpeg.encode({ data: new Uint8Array(CARD.w * high * 4).fill(160), width: CARD.w, height: high }, 40).data);
  pieces[kind] = kind === 'sheet' ? plain : new Uint8Array([...plain.subarray(0, 20), ...CREDIT, ...plain.subarray(20)]);
}
const asked: string[] = [];
const piece = (path: string) => {
  asked.push(path);
  return Promise.resolve(pieces[path.includes('sheet') ? 'sheet' : 'ground']);
};

/** The lines of a drawing: where each stands, how large it is, and the middle of its ink. */
const linesOf = (svg: string) => [...svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" font-size="([\d.]+)"[^>]*>([^<]*)</g)].map(([, x, y, size, text]) => ({
  text, y: Number(y), size: Number(size), middle: Number(x) + (0.1 + text.length / 4) * Number(size),
}));
const lettersOf = async (over: Partial<OgProjection>, night = false) => {
  const letters = await cardLetters({ ...sampleProjection, ...over }, night, ink);
  assert(letters, 'no letters at all');
  return letters;
};

scopedEnv.test('OPTIONS preflight returns 204', async () => {
  const res = await handleOgImage(new Request('https://edge/og-image', { method: 'OPTIONS' }));
  assertEquals(res.status, 204);
});

scopedEnv.test('non-GET is rejected 405', async () => {
  const res = await handleOgImage(new Request('https://edge/og-image?slug=abc', { method: 'POST' }));
  assertEquals(res.status, 405);
});

scopedEnv.test('missing slug redirects to the default card (302)', async () => {
  const res = await handleOgImage(new Request('https://edge/og-image', { method: 'GET' }));
  assertEquals(res.status, 302);
  // SB4: the fail-safe must serve the CURRENT card of the site (og-craft.png),
  // not the retired pre-seal og-default.png.
  assertStringIncludes(res.headers.get('Location') || '', 'og-craft.png');
});

scopedEnv.test('a garbage/injection slug redirects to default and never fetches', async () => {
  let fetched = 0;
  const res = await handleOgImage(get('../etc/passwd'), {
    fetchProjection: () => { fetched++; return Promise.resolve(sampleProjection); },
    pen: penSpy().pen, piece,
  });
  assertEquals(res.status, 302);
  assertEquals(fetched, 0); // rejected before any data fetch
});

scopedEnv.test('an unknown slug (null projection) redirects to default', async () => {
  const res = await handleOgImage(get('missing123'), {
    fetchProjection: () => Promise.resolve(null),
    pen: penSpy().pen, piece,
  });
  assertEquals(res.status, 302);
});

scopedEnv.test('a data-fetch throw redirects to default (fail-safe)', async () => {
  const res = await handleOgImage(get('boom'), {
    fetchProjection: () => Promise.reject(new Error('rpc down')),
    pen: penSpy().pen, piece,
  });
  assertEquals(res.status, 302);
});

scopedEnv.test('what fails by day answers with the card of the day, what fails by night with the card of the night', async () => {
  for (const [look, card] of [['', 'og-craft.png'], ['day', 'og-craft.png'], ['night', 'og-craft-night.png']]) {
    const answers = [
      await handleOgImage(get('../etc/passwd', 'GET', look)),
      await handleOgImage(get('missing123', 'GET', look), { fetchProjection: () => Promise.resolve(null) }),
      await handleOgImage(get('boom', 'GET', look), { fetchProjection: () => Promise.reject(new Error('rpc down')) }),
      await handleOgImage(get('ashford', 'GET', look), { takeCard: () => Promise.resolve(false) }),
    ];
    for (const res of answers) assertEquals([res.status, res.headers.get('Location')], [302, `${SITE}/${card}`]);
  }
});

scopedEnv.test('with no card left, or a count that does not answer, the link shows the static card and nothing is read or drawn', async () => {
  for (const takeCard of [() => Promise.resolve(false), () => Promise.reject(new Error('no answer'))]) {
    const spy = penSpy();
    let read = 0;
    asked.length = 0;
    const res = await drawCard(get('ashford'), {
      takeCard, pen: spy.pen, piece,
      fetchProjection: () => { read++; return Promise.resolve(sampleProjection); },
    });
    assertEquals([res.status, res.headers.get('Location')], [302, 'https://settlementforge.com/og-craft.png']);
    assertEquals([read, spy.seen.length, asked.length], [0, 0, 0]);
  }
});

scopedEnv.test('the cards have one count for everybody together: 300 at once, two more a second', async () => {
  const sent: Array<[string, unknown]> = [];
  const plain = globalThis.fetch;
  Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'service_dummy');
  globalThis.fetch = (async (input: Request | URL | string, init?: RequestInit) => {
    const req = new Request(input, init);
    sent.push([new URL(req.url).pathname, await req.json()]);
    return new Response(JSON.stringify({ allowed: true, tokens: 299, capacity: 300 }), { headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
  try {
    const res = await drawCard(get('ashford'), { fetchProjection: () => Promise.resolve(sampleProjection), pen: penSpy().pen, piece });
    assertEquals(res.status, 200);
  } finally {
    globalThis.fetch = plain;
    Deno.env.delete('SUPABASE_SERVICE_ROLE_KEY');
  }
  assertEquals(sent, [['/rest/v1/rpc/consume_token_bucket', { p_key: CARD_BUCKET.key, p_capacity: 300, p_refill_per_sec: 2, p_cost: 1 }]]);
});

scopedEnv.test('a drawing that throws, or a piece that does not come, redirects to default (fail-safe)', async () => {
  const boom = () => Promise.reject(new Error('wasm boom'));
  for (const broken of [
    { pen: boom, piece },
    { pen: () => Promise.resolve({ ink, draw: boom }), piece },
    { pen: () => Promise.resolve({ ink: boom, draw: boom }), piece },
    { pen: penSpy().pen, piece: boom },
    { pen: penSpy().pen, piece: () => Promise.resolve(pieces.sheet) }, // a piece of another size
  ]) {
    const res = await handleOgImage(get('ashford'), { fetchProjection: () => Promise.resolve(sampleProjection), ...broken });
    assertEquals([res.status, res.headers.get('Location')], [302, `${SITE}/og-craft.png`]);
  }
});

scopedEnv.test('a valid slug renders a JPEG with image content-type + a ONE-DAY cache', async () => {
  const spy = penSpy();
  asked.length = 0;
  const res = await handleOgImage(get('ashford'), {
    fetchProjection: () => Promise.resolve(sampleProjection),
    pen: spy.pen, piece,
  });
  assertEquals(res.status, 200);
  assertEquals(res.headers.get('Content-Type'), 'image/jpeg');
  // EXACT, not "contains max-age": the TTL is the whole contract here. An unpublished
  // dossier's card must age out of every shared cache within a day, and the revalidation
  // grace is bounded to the same day so it cannot become a second staleness window.
  assertEquals(
    res.headers.get('Cache-Control'),
    'public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400',
  );
  const body = new Uint8Array(await res.arrayBuffer());
  const { width, height } = jpeg.decode(body, { useTArray: true });
  assertEquals([width, height], [CARD.w, CARD.h]);
  // The credit of the painting is carried into the card.
  assertEquals(creditOf(body), CREDIT);
  assertEquals(creditOf(body), creditOf(pieces.ground));
  // The painting of its size, and the letters of the real settlement.
  assertEquals(asked, ['/cards/village.jpg', '/cards/sheet.jpg']);
  assertEquals(linesOf(spy.seen[0]).map((l) => l.text), ['Town', '2,400 people', '312 years', 'Ashford-on-Vell']);
  assertStringIncludes(spy.seen[0], '>by Maren</text>');
});

scopedEnv.test('by night the card is made of the pieces of the night, in the letters of the night', async () => {
  const spy = penSpy();
  asked.length = 0;
  const res = await handleOgImage(get('ashford', 'GET', 'night'), { fetchProjection: () => Promise.resolve(sampleProjection), pen: spy.pen, piece });
  assertEquals(res.status, 200);
  assertEquals(asked, ['/cards/village-night.jpg', '/cards/sheet-night.jpg']);
  for (const colour of [WOOD.night, NAME.night]) assertStringIncludes(spy.seen[0], colour);
  for (const colour of [WOOD.day, NAME.day]) assert(!spy.seen[0].includes(colour), `${colour} is a colour of the day`);
  // the box of the name is the day's, and with the link it is all that the fades are drawn from
  assertEquals((await lettersOf({}, true)).name, (await lettersOf({})).name);
});

scopedEnv.test('what only a private link shows is kept by nobody in between', async () => {
  const res = await handleOgImage(get('ashford'), {
    fetchProjection: () => Promise.resolve({ ...sampleProjection, unlisted: true }), pen: penSpy().pen, piece,
  });
  assertEquals([res.status, res.headers.get('Cache-Control')], [200, 'private, max-age=3600']);
});

// ── SEED-SECRET FIREWALL ─────────────────────────────────────────────────────
// The single most important guarantee: no seed/secret/private field can ever be
// drawn, even if a drifted or malicious projection carries one.

scopedEnv.test('a smuggled seed/secret is never rendered into the card\'s letters', async () => {
  const spy = penSpy();
  const rogue = {
    ...sampleProjection,
    // Fields the card must NEVER render, however they arrive:
    seed: 'DEADBEEF-SEED-9931',
    prngSeed: 'sekret-seed-value',
    data: { seed: 'blob-seed', dmNotes: 'the vault code is 8471' },
    ownerEmail: 'gm@example.com',
    // deno-lint-ignore no-explicit-any
  } as any;
  const res = await handleOgImage(get('ashford'), {
    fetchProjection: () => Promise.resolve(rogue),
    pen: spy.pen, piece,
  });
  assertEquals(res.status, 200);
  const svg = spy.seen[0];
  assert(!svg.includes('DEADBEEF-SEED-9931'), 'seed value leaked into SVG');
  assert(!svg.includes('sekret-seed-value'), 'prngSeed leaked into SVG');
  assert(!svg.includes('blob-seed'), 'data.seed leaked into SVG');
  assert(!svg.includes('vault code'), 'dmNotes leaked into SVG');
  assert(!svg.includes('gm@example.com'), 'ownerEmail leaked into SVG');
  assert(!/seed/i.test(svg), 'the word "seed" must not appear anywhere in the card');
});

scopedEnv.test('cardLetters draws only the named fields and XML-escapes them', async () => {
  const { svg } = await lettersOf({ name: 'A & B <script>', tier: 'city', terrain: 'coastal', population: 12000, age: null, maker: '"Q" & <b>' });
  // Escaped, not injected.
  assert(!svg.includes('<script>'), 'raw markup must be escaped');
  assert(!svg.includes('<b>'), 'raw markup must be escaped in the name of the maker too');
  assertStringIncludes(svg, 'A &amp; B &lt;script&gt;');
  assertStringIncludes(svg, 'by &quot;Q&quot; &amp; &lt;b&gt;');
  // The named fields are present, and the stored words are the reader's.
  assertStringIncludes(svg, 'City');
  assertStringIncludes(svg, '12,000');
  assertStringIncludes(svg, 'Coastal');
  // A stored word that is none of ours is not drawn.
  const strange = (await lettersOf({ tier: 'atlantis', terrain: 'the vault' })).svg;
  assert(!/atlantis|vault/.test(strange), 'a word nobody named was drawn');
  // Fixed 1200×630 card.
  assertStringIncludes(svg, 'width="1200"');
  assertStringIncludes(svg, 'height="630"');
});

scopedEnv.test('an empty projection does not throw: no letters, and the site\'s own card', async () => {
  const empty = { name: '', tier: '', terrain: '', population: null, age: null, maker: '', unlisted: false };
  assertEquals(await cardLetters(empty, false, ink), null);
  const res = await handleOgImage(get('ashford'), { fetchProjection: () => Promise.resolve(empty), pen: penSpy().pen, piece });
  assertEquals([res.status, res.headers.get('Location')], [302, `${SITE}/og-craft.png`]);
  // a name alone is a card: the wood and the ribbon stay empty
  assertEquals(linesOf((await cardLetters({ ...empty, name: 'Ash' }, false, ink))?.svg ?? '').map((l) => l.text), ['Ash']);
});

// ── THE LETTERS ──────────────────────────────────────────────────────────────

scopedEnv.test('blanks at the ends of a name and doubled ones are cut, and signs without a shape, in the maker\'s name too', async () => {
  const { svg } = await lettersOf({ name: '  Ash\u00a0  ford\u200b ', maker: ' Old   Tom\u200d ' });
  assertEquals(linesOf(svg).at(-1)?.text, 'Ash ford');
  assertStringIncludes(svg, '>by Old Tom</text>');
  assertEquals(await cardLetters({ ...sampleProjection, name: ' \u200b ' }, false, ink), null);
});

scopedEnv.test('a name the letters cannot write gives the site\'s card; a maker\'s name they cannot write is left out', async () => {
  const spy = penSpy();
  const res = await handleOgImage(get('ryu', 'GET', 'night'), { fetchProjection: () => Promise.resolve({ ...sampleProjection, name: '\u7adc\u306e\u753a' }), pen: spy.pen, piece });
  assertEquals([res.status, res.headers.get('Location'), spy.seen.length], [302, `${SITE}/og-craft-night.png`, 0]);
  const { svg } = await lettersOf({ name: '\u0141\u00f3d\u017a \u0416\u0438\u0442\u043e', maker: '\u7adc' });
  assertEquals(linesOf(svg).at(-1)?.text, '\u0141\u00f3d\u017a \u0416\u0438\u0442\u043e');
  assert(!svg.includes('>by '), 'the ribbon names a maker nobody can read');
});

scopedEnv.test('the name stands in the middle on one line; a long one on two, cut so that the longer line is shortest', async () => {
  const one = await lettersOf({ name: 'Ashford' });
  const [line] = linesOf(one.svg).slice(-1);
  assertEquals([line.text, line.size], ['Ashford', NAME.size]);
  assertAlmostEquals(line.middle, NAME.x, 1e-6);
  assertAlmostEquals(line.y - (NAME.capital * line.size) / 2, NAME.y, 1e-6);
  assertAlmostEquals(one.name.wide, 3.5 * NAME.size, 1e-6);

  const two = await lettersOf({ name: 'The Hidden Valley of the Seven Silver Fountains' });
  const [upper, lower] = linesOf(two.svg).slice(-2);
  assertEquals([upper.text, lower.text], ['The Hidden Valley of the', 'Seven Silver Fountains']);
  assertEquals([upper.size, lower.size], [75, 75]);
  for (const { middle } of [upper, lower]) assertAlmostEquals(middle, NAME.x, 1e-6);
  assertAlmostEquals((upper.y + lower.y - NAME.capital * upper.size) / 2, NAME.y, 1e-6);
  assertAlmostEquals(lower.y - upper.y, NAME.step * upper.size, 1e-6);
  assertAlmostEquals(two.name.wide, 12 * 75, 1e-6);
  assertAlmostEquals(two.name.high, (NAME.capital + NAME.step) * 75, 1e-6);

  // where two cuts both stand at the full size, the shorter longest line wins all the same
  const even = linesOf((await lettersOf({ name: 'The Old Bridge of Three Kings' })).svg).slice(-2);
  assertEquals(even.map((l) => [l.text, l.size]), [['The Old Bridge', NAME.two], ['of Three Kings', NAME.two]]);

  // one long word cannot be cut: it is made smaller, and still fits its room
  const [word] = linesOf((await lettersOf({ name: 'L'.repeat(40) })).svg).slice(-1);
  assertEquals([word.text.length, word.size], [40, NAME.room / 20]);
});

scopedEnv.test('the facts stand in the middle of the wood: three on all, two at the ends, one in the middle', async () => {
  const onWood = async (over: Partial<OgProjection>) =>
    linesOf((await lettersOf(over)).svg).slice(0, -1);
  for (const [over, texts, places] of [
    [{}, ['Town', '2,400 people', '312 years'], [0, 1, 2]],
    [{ age: null }, ['Town', '2,400 people', 'River valley'], [0, 1, 2]],
    [{ age: null, terrain: '' }, ['Town', '2,400 people'], [0, 2]],
    [{ age: null, terrain: '', population: null }, ['Town'], [1]],
    [{ population: 1, age: 1 }, ['Town', '1 person', '1 year'], [0, 1, 2]],
    [{ age: 0 }, ['Town', '2,400 people', 'Newly founded'], [0, 1, 2]],
  ] as Array<[Partial<OgProjection>, string[], number[]]>) {
    const lines = await onWood(over);
    assertEquals(lines.map((l) => l.text), texts);
    lines.forEach((l, i) => {
      assertAlmostEquals(l.middle, WOOD.middles[places[i]], 1e-6);
      assertEquals([l.y, l.size], [WOOD.baseline, WOOD.size]);
    });
  }
  // what is too long for its length of wood is made smaller
  const [, many] = await onWood({ population: 123_456_789_012 });
  assertAlmostEquals(many.size * (many.text.length / 2), WOOD.room, 1e-6);
});

scopedEnv.test('the maker\'s name ends at the right of the ribbon and never reaches the site\'s own name', async () => {
  for (const maker of ['Maren', 'M'.repeat(60)]) {
    const [, x, y, size] = (await lettersOf({ maker })).svg.match(/translate\(([\d.-]+) ([\d.-]+)\) skewX\(-10\)" font-size="([\d.]+)"/) || [];
    const wide = ((maker.length + 3) / 2) * Number(size), lean = NAME.capital * Math.tan(Math.PI / 18) * Number(size);
    assertEquals(Number(y), MAKER.baseline);
    assertAlmostEquals(Number(x) + 0.1 * Number(size) + wide + lean, MAKER.right, 1e-6);
    assert(wide <= MAKER.room + 1e-6, `${wide} px of letters`);
  }
});

// ── THE READING ──────────────────────────────────────────────────────────────

/** Draws one card with the reader of the door itself, over a database that answers as `answers` says. */
async function readWith(answers: Record<string, unknown>) {
  const sent: Array<{ path: string; select: string | null; body: unknown; key: string | null }> = [];
  const plain = globalThis.fetch, spy = penSpy();
  globalThis.fetch = (async (input: Request | URL | string, init?: RequestInit) => {
    const req = new Request(input, init), url = new URL(req.url), name = url.pathname.split('/').at(-1) ?? '';
    sent.push({ path: url.pathname, select: url.searchParams.get('select'), body: await req.json(), key: req.headers.get('apikey') });
    return new Response(JSON.stringify(answers[name] ?? null), { headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
  try {
    return { res: await handleOgImage(get('ashford'), { pen: spy.pen, piece }), sent, svg: spy.seen[0] };
  } finally {
    globalThis.fetch = plain;
  }
}
const GALLERY_ASKED = {
  path: '/rest/v1/rpc/get_gallery_dossier', select: 'name,tier,population,terrain,maker_name,age:data->history->age',
  body: { dossier_slug: 'ashford' }, key: 'anon_dummy',
};

scopedEnv.test('the Gallery\'s row is asked for its named columns alone, and then nothing more', async () => {
  const { res, sent, svg } = await readWith({
    get_gallery_dossier: [{ name: 'Ashford', tier: 'hamlet', population: 90, terrain: 'hills', maker_name: 'Maren', age: 41 }],
  });
  assertEquals(sent, [GALLERY_ASKED]);
  assertEquals([res.status, res.headers.get('Cache-Control')?.startsWith('public')], [200, true]);
  assertEquals(linesOf(svg).map((l) => l.text), ['Hamlet', '90 people', '41 years', 'Ashford']);
  assertStringIncludes(svg, '>by Maren</text>');
});

scopedEnv.test('a settlement founded this year says so, and an age nobody gave is left out', async () => {
  for (const [age, third] of [[0, 'Newly founded'], ['0', 'Newly founded'], [null, 'Rolling hills'], ['', 'Rolling hills'], [' ', 'Rolling hills']]) {
    const { svg } = await readWith({ get_gallery_dossier: [{ name: 'Ashford', tier: 'hamlet', population: 90, terrain: 'hills', maker_name: '', age }] });
    assertEquals(linesOf(svg).map((l) => l.text), ['Hamlet', '90 people', third, 'Ashford']);
  }
});

scopedEnv.test('only where the Gallery has no such row is the private link\'s reader asked, and its answer is for the asker alone', async () => {
  const { res, sent, svg } = await readWith({
    get_gallery_dossier: [],
    get_unlisted_dossier: {
      name: 'Hollow', tier: 'thorp', author_name: 'Ilse',
      dossier: { population: 31, terrain: 'forest', history: { age: 14 }, seed: 'blob-seed', dmNotes: 'the vault code is 8471' },
    },
  });
  assertEquals(sent, [GALLERY_ASKED, { path: '/rest/v1/rpc/get_unlisted_dossier', select: null, body: { p_slug: 'ashford' }, key: 'anon_dummy' }]);
  assertEquals([res.status, res.headers.get('Cache-Control')], [200, 'private, max-age=3600']);
  assertEquals(linesOf(svg).map((l) => l.text), ['Thorpe', '31 people', '14 years', 'Hollow']);
  assertStringIncludes(svg, '>by Ilse</text>');
  assert(!/seed|vault/i.test(svg), 'what the private reading carries besides was drawn');
});

scopedEnv.test('an address neither reader knows shows the site\'s own card', async () => {
  const { res, sent } = await readWith({ get_gallery_dossier: [] });
  assertEquals([res.status, res.headers.get('Location'), sent.length], [302, `${SITE}/og-craft.png`, 2]);
});
