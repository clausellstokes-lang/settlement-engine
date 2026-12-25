/**
 * domain/search/searchSlips.js: A SLIP OF THE FINGER, read the same way in every search of the site (moved here from the search page's
 * own matcher, 2026-12-25). It is forgiven only for a word that does not exist: a word nothing begins with is read as the nearest words
 * that do (one letter wrong, missing, added or out of turn; two from eight letters on). So a word typed right never brings its
 * neighbours with it.
 *
 * Pure. @enforced-by tests/lib/siteSearchMatch.test.js
 */
import { singularOf } from '../dossier/dossierSearchMatch.js';

/**
 * WORDS EVERYBODY WRITES. One of them that a list does not hold is no slip of another: "using" is not "suing", nor "players" "prayers".
 */
const EVERYDAY = new Set((''
  + 'able about above accept accident account across action active actually address advice afraid after afternoon again against agree ahead alive allow '
  + 'almost alone along already also although always among amount angry animal announce another answer anybody anymore anyone anything anyway anywhere '
  + 'apart appear apply area argue argument around arrange arrest arrive article aside asked asleep attack attempt attention aunt autumn available average '
  + 'avoid awake aware away awful back backward badly balance band barely base basic beautiful became because become been before began begin beginning '
  + 'behave behind being believe belong below bend beside best better between beyond birthday bite black blame blank blind block blue board body bored '
  + 'boring born borrow both bother bottom bought bound brave break breakfast breath breathe bright bring broad broke broken brother brought brown build '
  + 'built burn burst business busy button buying call called calling calm came camera cancel cannot capable care careful carry case catch caught cause '
  + 'center centre certain chair chance change character charge chart chase cheap cheat check cheer child childhood children choice choose chose chosen '
  + 'circle clean clear clever click climb close closed closer clothes cloud cold collect color colour come coming comment common company compare complain '
  + 'complete computer concern confirm confuse connect consider contain continue control conversation cook cool copy corner correct could count couple '
  + 'course cover crazy create creepy cross crowd cruel current custom cute daily damage dance danger dangerous dare dark date daughter dead deal dear '
  + 'death decide decision deep defend degree delay delete deliver demand depend describe desert deserve desire destroy detail develop diary died differ '
  + 'different difficult dinner direct direction dirty disappear disappoint discover discuss disease distance divide doing done door double doubt down '
  + 'downtown draft drag draw dream dress drink drive drop during dying each eager early earn earth easily east easy edge edit effect effort eight either '
  + 'else elsewhere email empty enable ending endless enemy energy enjoy enough enter entire equal escape especially even evening event ever every '
  + 'everybody everyone everything everywhere evidence exact exactly example excellent except exchange excite excuse exist exit expect expensive experience '
  + 'explain explore express extra face fact fail failed fair fall family famous fancy fast father fault favor favour fear feature feed feel feeling feels '
  + 'feet fell felt female field fifth fight figure file fill final finally find fine finger finish first five flat flight floor flow focus follow follower '
  + 'fool foot force forever forget forgive forgot forgotten form former forth forward found four free freedom fresh friend friendly friends frighten from '
  + 'front full funny further future game gather gave general gentle getting ghost giant gift girl give given glad glance goes going gone good goodbye grab '
  + 'grand grandfather grandmother gray great green grew grey ground group grow guess guest guide guilt guilty guys habit hair half hand handle hang happen '
  + 'happy hard hardly hate have having head heal hear heard heart heavy held hello help hence here hero hers hidden hide high himself hold hole holiday '
  + 'home honest honestly hope hopeless horrible hour house however huge human hundred hunger hungry hurry hurt husband idea identify image imagine '
  + 'important impossible improve include increase indeed inside instead intend interest into introduce invite island issue item itself join joke journey '
  + 'judge jump just keep kept keyboard kick kill killed killer kind kiss knee knew knock know known label lack lady laid land language large last late '
  + 'later laugh lead leader learn least leave left legend length less lesson letter level library life lift light like likely limit line list listen '
  + 'little live living load local location lock lonely long longer look looking loose lose loser loss lost loud love lovely lover luck lucky lunch lying '
  + 'machine made main maker making male manage many march mark marry match matter maybe mean meaning meant measure meet meeting member memory mental '
  + 'mention menu mess message method middle might mind minute miss missing mistake modern moment month monthly mood moon more morning most mother mouth '
  + 'move movie moving much music must myself mystery naked name narrow nasty nation nature near nearby nearly neat neck need neither nervous never next '
  + 'nice night nobody noise none normal nose nothing notice nowhere number object obvious occur offer office often older once online only onto open '
  + 'opinion option orange order ordinary original other others ought ourselves outside over owner page pain paint pair paper parent part partner party '
  + 'pass past path patient pause peace perfect perhaps person personal phone photo phrase pick picture piece pink place plain plan plane planned plans '
  + 'plate play player players playing please pleasure plenty plot plus point police polite poor popular position possible post power prepare present press '
  + 'pretend pretty prevent previous price private probably problem process produce progress promise proof proper protect proud prove provide public pull '
  + 'pulls punish purple purpose push quality quarter question quick quickly quiet quietly quite race rain raise random range rare rate rather reach react '
  + 'read reader reading ready real realize really reason receive recent recently record recover reduce refuse regret relate relationship relax release '
  + 'remain remember remind remove repair repeat replace reply report request require reroll rescue research respect respond rest result return reveal '
  + 'revenge review right rise risk roll room rough round rule rush safe safely safety said same sample saved saving saying scale scare scared scary scene '
  + 'schedule school score scream screen screenshot search season second seem seen self send sense sent separate serious serve session setting settle seven '
  + 'several shadow shake shall shame shape share shared sharp sheet shine shock shoot short should shoulder shout show shut sick side sight sign silence '
  + 'silent silly similar simple simply since single sister situation sixth size sleep slide slightly slow slowly small smart smell smile smooth social '
  + 'soft solution solve somebody somehow someone something sometimes somewhere song soon sorry sort sound source south space speak special speech speed '
  + 'spell spend spent spoil spoiler spoilers spooky sport spot spread spring square stage stand standard stare start state stay steady steal step stick '
  + 'still stole stolen stop story straight strange stranger street stress stretch string strings strong struggle student study stuff stupid style subject '
  + 'succeed success such sudden suddenly suffer suggest summer sunny support suppose sure surface surprise sweet switch symbol system table tablet talk '
  + 'tall task taste teach teacher team tear tell temporary tend tense term terrible test text than thank thanks that their them theme then there these '
  + 'they thick thin thing think third this those though thought thousand threat three threw through throughout throw thus ticket till time tiny tired '
  + 'title today together tomorrow tone tonight topic total touch tough toward track tragic train travel treat tree trick tried trouble true trust truth '
  + 'trying turn twelve twenty twice twist type ugly unable uncle under understand unhappy unique unknown unless unlikely until unusual update upgrade '
  + 'upload upon upper upset urgent used useful useless user using usual usually valid value variety various version very video view village visible visit '
  + 'voice wait wake walk wall wander want warm warn wash waste watch water weak wear weather website wedding week weekend weekly weird welcome well went '
  + 'were west what whatever when whenever where wherever whether which while white whoever whole whom whose wide wife wild will willing window winter wire '
  + 'wise wish with within without woman wonder word words work working world worried worry worse worst worth would wound write writer writing written '
  + 'wrong wrote yard yeah year yearly yellow yesterday young younger your yours yourself youth zero zone '
).trim().split(' '));
/** Whether a word is one everybody writes, so that it is read as itself or not at all. @param {string} w */
export const isEveryday = (w) => EVERYDAY.has(w) || EVERYDAY.has(singularOf(w));

/** How many slips part two words, up to `most` (a letter wrong, missing, added, or two out of turn). @param {string} a @param {string} b @param {number} most */
export function slips(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before = /** @type {number[]} */ ([]);
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j += 1) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let n = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, before[j - 2] + 1);
      row.push(n);
      if (n < least) least = n;
    }
    if (least > most) return most + 1;
    before = last;
    last = row;
  }
  return last[b.length];
}

/**
 * Every word there is, for telling a slip from a word. A list's own words may stand on those every list shares, which are read once.
 * @param {Iterable<string>} words folded words @param {Vocabulary | null} [shared]
 * @typedef {{ all: string[], starts: { has: (w: string) => boolean }, whole: { has: (w: string) => boolean } }} Vocabulary
 * @returns {Vocabulary}
 */
export function vocabularyOf(words, shared = null) {
  const own = [...new Set(words)].filter((w) => w.length > 1 && !shared?.whole.has(w));
  const starts = new Set();
  for (const w of own) for (let n = 1; n <= w.length; n += 1) starts.add(w.slice(0, n));
  const whole = new Set([...own, ...own.map(singularOf)]);
  if (!shared) return { all: own, starts, whole };
  const either = (/** @type {Set<string>} */ here, /** @type {{ has: (w: string) => boolean }} */ there) => ({ has: (/** @type {string} */ w) => here.has(w) || there.has(w) });
  return { all: [...own, ...shared.all], starts: either(starts, shared.starts), whole: either(whole, shared.whole) };
}

/**
 * The nearest words that exist to one that does not, the nearest first; none for a short word or one nothing is near.
 * @param {string} word @param {Vocabulary} vocabulary @returns {string[]}
 */
export function nearestWords(word, vocabulary) {
  if (word.length < 4 || isEveryday(word)) return [];
  for (let most = 1; most <= (word.length >= 8 ? 2 : 1); most += 1) {
    // The first letter is seldom the wrong one: where a word keeps it, one that does not is not meant.
    const near = vocabulary.all.filter((w) => w.length > 2 && slips(word, w, most) <= most);
    const kept = near.filter((w) => w[0] === word[0]);
    if (near.length) return (kept.length ? kept : near).slice(0, 4);
  }
  // Still being typed: the beginning of a longer word, with one slip in it.
  if (word.length < 5) return [];
  return vocabulary.all.filter((w) => w.length > word.length && [0, 1].some((more) => slips(word, w.slice(0, word.length + more), 1) <= 1)).slice(0, 4);
}
