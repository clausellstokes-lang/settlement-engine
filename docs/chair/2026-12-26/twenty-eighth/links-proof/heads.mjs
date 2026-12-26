/**
 * The served heads, asked as a chat app asks: no script is run. Every line is checked against what the order says.
 *   node .../links-proof/heads.mjs   (serve.mjs running, port in PORT or 4188)
 */
const HERE = `http://localhost:${process.env.PORT || 4188}`;
const SITE = 'https://settlementforge.com';
const DRAWN = (slug) => `${HERE}/made-up-database/functions/v1/og-image?slug=${slug}`;
const DAY = `${SITE}/og-craft.png`; const NIGHT = `${SITE}/og-craft-night.png`; const OWN = 'https://pictures.test/oakmere.jpg';
/** address, picture, og:url, canonical, size said, noindex */
const WANT = [
  ['/', DAY, `${SITE}/`, `${SITE}/`, 1, 0], ['/?card=dark', DAY, `${SITE}/`, `${SITE}/`, 1, 0],
  ['/home', DAY, `${SITE}/`, `${SITE}/`, 1, 0], ['/home?card=dark', NIGHT, `${HERE}/home?card=dark`, `${SITE}/`, 1, 0], ['/home?card=light', DAY, `${SITE}/`, `${SITE}/`, 1, 0],
  ['/realm?card=dark', NIGHT, `${HERE}/realm?card=dark`, `${SITE}/`, 1, 0],
  ['/pricing', DAY, `${SITE}/pricing`, `${SITE}/pricing`, 1, 0], ['/pricing?card=dark', DAY, `${SITE}/pricing`, `${SITE}/pricing`, 1, 0], // a file: the card by day, known
  ['/gallery', DAY, `${HERE}/gallery`, `${HERE}/gallery`, 1, 0], ['/gallery?card=dark', NIGHT, `${HERE}/gallery?card=dark`, `${HERE}/gallery`, 1, 0],
  ['/gallery/by/SaltwickSam?card=dark', NIGHT, `${HERE}/gallery/by/SaltwickSam?card=dark`, `${SITE}/`, 1, 0],
];
for (const [slug, own, hidden] of [['withpicture', OWN], ['nopicture', null], ['nosuchslug', null], ['privatelink', null, true]]) {
  for (const form of ['/gallery/', '/gallery?slug=']) {
    const priv = form !== '/gallery/' && (hidden || slug === 'nosuchslug');
    const canon = `${HERE}${priv ? '/gallery?slug=' : '/gallery/'}${slug}`;
    for (const dark of [false, true]) {
      const sep = (a) => `${a}${a.includes('?') ? '&' : '?'}card=dark`;
      WANT.push([dark ? sep(form + slug) : form + slug, own || DRAWN(slug) + (dark ? '&look=night' : ''), dark ? sep(canon) : canon, canon, own ? 0 : 1, priv ? 1 : 0]);
    }
  }
}
const said = (html, re) => (html.match(re)?.[1] ?? '-').replace(/&amp;/g, '&');
let wrong = 0;
for (const [address, ...want] of WANT) {
  const res = await fetch(HERE + address, { redirect: 'manual' });
  const html = await res.text();
  const got = [said(html, /og:image" content="([^"]*)"/), said(html, /og:url" content="([^"]*)"/), said(html, /rel="canonical" href="([^"]*)"/),
    /og:image:width" content="1200"/.test(html) && /og:image:height" content="630"/.test(html) ? 1 : 0, /noindex, nofollow/.test(html) && res.headers.get('x-robots-tag') === 'noindex' && res.headers.get('cache-control') === 'private, no-store' ? 1 : 0];
  const good = res.status === 200 && got.every((g, i) => g === want[i]) && said(html, /twitter:image" content="([^"]*)"/) === want[0];
  if (!good) wrong += 1;
  console.log(`${good ? 'ok   ' : 'WRONG'} ${res.status} ${address}\n      ${got.join(' | ')}${good ? '' : `\n want ${want.join(' | ')}`}`);
}
console.log(wrong ? `${wrong} wrong` : `all ${WANT.length} as asked`);
process.exit(wrong ? 1 : 0);
