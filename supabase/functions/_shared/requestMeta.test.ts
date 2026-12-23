/**
 * requestMeta.test.ts: WHO IS ANSWERED AND WHO IS REFUSED BY NAME (botGuard), and that the names
 * our own callers say are answered.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { botGuard, botUaClass } from './requestMeta.ts';

const answered = (ua: string | null) =>
  botGuard(new Request('https://edge.test/', { method: 'POST', headers: ua === null ? {} : { 'user-agent': ua } }), 'a-door').reject === null;

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

Deno.test('browsers, our own timed jobs and the services we use are answered', () => {
  for (const ua of [
    CHROME,
    `${CHROME} Edg/131.0.0.0`,
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
    'Mozilla/5.0 (Linux; Android 13; SM-S911B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 350.0.0.0',
    'Mozilla/5.0 (Linux; Android 12; CUBOT X50) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 11; CUBOT) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    CHROME.replace('Safari/', 'Electron/33.2.0 Safari/'), // a person inside a desktop application
    'Mozilla/5.0 (deploy check)',
    'pg_net/0.14.0',
    'Stripe/1.0 (+https://stripe.com/docs/webhooks)',
    'Supabase Health',
    'Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)',
    'Pingdom.com_bot_version_1.4_(http://www.pingdom.com/)',
  ]) assertEquals(answered(ua), true, ua);
});

Deno.test('a request that says no name is refused', () => {
  assertEquals([answered(null), answered(''), answered('   ')], [false, false, false]);
});

Deno.test('programs are refused by the names they say', () => {
  for (const ua of [
    'curl/8.5.0', 'libcurl-agent/1.0', 'Python/3.12 aiohttp/3.9.5', 'python-urllib3/2.2.1', 'Scrapy/2.11.2 (+https://scrapy.org)', 'okhttp/4.12.0',
    'node', 'undici', 'got (https://github.com/sindresorhus/got)', 'node-superagent/8.0.9', 'Deno/2.1.4 (variant; SupabaseEdgeRuntime/1.65)', 'Bun/1.1.38',
    'reqwest/0.12.9', 'GuzzleHttp/7', 'Faraday v2.12.0', 'HTTPie/3.2.4', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; en-GB) WindowsPowerShell/5.1.22621',
    'colly - https://github.com/gocolly/colly/v2', 'Mozilla/4.5 (compatible; HTTrack 3.0x; Windows 98)', CHROME.replace('Chrome/', 'HeadlessChrome/'),
    'Mozilla/5.0 (Unknown; Linux x86_64) AppleWebKit/538.1 (KHTML, like Gecko) PhantomJS/2.1.1 Safari/538.1',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)', 'OAI-SearchBot/1.0', 'ChatGPT-User/1.0',
    'ClaudeBot/1.0', 'Claude-User/1.0', 'Claude-SearchBot/1.0', 'PerplexityBot/1.0', 'Perplexity-User/1.0', 'Amazonbot/0.1', 'Amzn-User/0.1', 'CCBot/2.0 (https://commoncrawl.org/faq/)',
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)', 'Applebot/0.1',
    'Diffbot/0.1', 'FirecrawlAgent', 'GoogleOther', 'Google-CloudVertexBot', 'meta-externalagent/1.1', 'meta-externalfetcher/1.1', 'MistralAI-User/1.0', 'Bytespider', 'DuckAssistBot/1.2', 'cohere-ai',
  ]) assertEquals(answered(ua), false, ua);
});

Deno.test('naming a service of ours further on allows nothing', () => {
  for (const ua of ['curl/8.5.0 Supabase', 'python-requests/2.32 Stripe/1.0', 'scraper pg_net/0.14', 'curl/8 UptimeRobot/2.0', 'wget Pingdom']) assertEquals(answered(ua), false, ua);
});

Deno.test("a log's class names the pattern of the list, readably; a name the general rule alone refuses has none", () => {
  assertEquals([botUaClass('curl/8.5.0'), botUaClass('undici'), botUaClass('pg_net/0.14.0'), botUaClass('')], ['curl', 'undici', 'allowed:pg_net', 'empty']);
  assertEquals([botUaClass('GPTBot/1.2'), answered('GPTBot/1.2')], ['unclassified', false]);
});
