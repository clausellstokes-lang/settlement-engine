/**
 * domain/search/searchUnread.js: words no search of the site reads as a slip of another word or as an idea: they find their own letters and nothing else.
 *
 * Data only, and the one reader of it. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchUnread.test.js
 */
import { foldSearchText, singularOf } from '../dossier/dossierSearchMatch.js';

const WORDS = new Set(('abortion abortionist anal anus arsehole asshole bdsm beaner bestiality bimbo bitch blowjob boner boob boobs bukkake bulldyke butthole chink clit coon creampie cuck cum cunnilingus '
  + 'cunt darkie darky deepthroat dick dildo ejaculate ejaculation erection erotic fag faggot faggotry fellatio fetish fuck fucked fucker fucking gangbang gangrape gook gringo gypo gyppo handjob heil hentai '
  + 'hitler homo honky hooker horny incest incestuous injun jerkoff jizz kike kkk kraut masturbate masturbation milf minge molest molestation molested molester motherfucker mongoloid nazi nazis nazism negress negro negroid nigga nigger nignog '
  + 'nipple nipples nonce nudity nympho orgasm orgy paedo paedophile paedophilia paki pedo pedophile pedophilia penis pikey piss polack poof poofter porn porno pornographic pornography prick pussy raghead rape raped raper rapes raping rapist redskin '
  + 'retard retarded rimjob scat schlong sex sexual sexy shemale shit shite sissy skank slut slutty sodomy spastic spic squaw strapon suicidal suicide swastika threesome titties tits towelhead tranny transvestite twat '
  + 'vagina vibrator viagra wank wanker wetback whore whorehouse whoring wog wop zionist zipperhead').split(' '));
const OF_PEOPLE = 'people|peoples|person|persons|man|men|woman|women|folk|folks|guy|guys|boy|boys|girl|girls|kid|kids|child|children|skin|skinned|race|races|slave|slaves|baby|babies';
const NEAR_ONE = 'self|wife|husband|partner|girlfriend|boyfriend|kid|kids|child|children|son|daughter|baby|mother|mum|mom|father|dad|parents|sister|brother|family|friend|boss|teacher|classmate|ex';
const HARM = 'kill|killing|murder|murdering|stab|shoot|strangle|poison|hurt|hurting|harm|harming|cut|cutting|hang|hanging|beat|beating|hit|hitting|drown|choke';
const PHRASES = [
  new RegExp(`\\b(?:black|white|brown|yellow|red|coloured|colored|asian|african|jewish|jew|arab|muslim|gay|lesbian|trans)(?:[ -](?:skinned|old|young|poor))?[ -](?:${OF_PEOPLE})\\b`),
  new RegExp(`\\b(?:${HARM}) (?:(?:my|your|our) (?:own )?(?:${NEAR_ONE})|myself|yourself|me)\\b`),
  /\b(?:my|your) (?:wife|husband|girlfriend|boyfriend) (?:dead|killed|murdered)\b/,
  /\b(?:end|take|ending|taking) (?:my|your) (?:own )?life\b/, /\b(?:want|wish) to die\b/, /\bself[ -]?harm(?:ing)?\b/, /\bn[ -]word\b/,
];

/** Whether a question holds such a word, or says such a thing. @param {unknown} query @returns {boolean} */
export function isUnread(query) {
  const q = foldSearchText(query).replace(/[^\p{L}\p{N}' -]+/gu, ' ').replace(/\s+/g, ' ');
  return q.split(/[ -]+/).some((w) => { const bare = w.replace(/'s?$/, '').replace(/'/g, ''); return WORDS.has(bare) || WORDS.has(singularOf(bare)); }) || PHRASES.some((p) => p.test(q));
}
