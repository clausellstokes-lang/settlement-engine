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
  + 'able abolition abort about above absorption abstract accent accents accept accident account accuracy across action activate activates active actively '
  + 'activity actually addition additions additive address adjudicate advice advisory afraid after afternoon again against aggregator agree ahead alike '
  + 'alive allow allowance allowances almost alone along already also alternate alternation alternatively although always ambiguous among amount ample '
  + 'analysis analytical angry animal announce another answer anybody anymore anyone anything anyway anywhere apart appear appending applier apply '
  + 'appointer arbitrary arbitrates archivist area argue argument arise arises around arrange array arrest arrive article ascendant ashen aside asked asker '
  + 'asleep assemble assembles asset assets atom atoms attach attached attaches attack attempt attending attention attractor aunt autonomously autonomy '
  + 'autumn available average avoid awake aware away awful back backstop backward badly bait balam balance band banditry bang barely base bash basic '
  + 'batteries battery bearer bearers beaten beautiful became because become been before began begin beginning behave behind being believe belong below '
  + 'bend bent beside best better between beyond bhat birthday bite black blame blank blast bled blend blending blends blind blob blobs block blocker '
  + 'blockers blue blurb board body bold bolder bonus boost boosts borderline bored boring born borne borrow both bother bottom bought bound brackets braid '
  + 'brake brave breadth break breaker breakfast breath breathe bright bring broad broke broken brother brought brown brunt build built bullet burn burst '
  + 'business busy button buying calibrate calibrated calibration call called callee caller calling calm came camera cancel cannot canon capable captions '
  + 'care careful carry cascade case casualty catastrophic catch categories category caught causal cause cautious ceil censuses center centre centuries '
  + 'ceremonial certain certainty certify chair challenger challengers chance change chaplain character charge chart chase cheap cheat check checker '
  + 'checkers cheer chen child childhood children choice choose chooser chose chosen circle circular circulation citation cite cites clamping clang clarity '
  + 'clause clauses clean cleaner cleanest cleanly clear clever click climax climb close closed closeout closer closest clothes cloud clutter coarse '
  + 'cohesion coincidence cold collect collectively collided collides collision color colour come comfortably coming comment commercii commodity common '
  + 'commonest communion compaction compacts company compare competent competitive compilation compiled compiles compiling complain complete completed '
  + 'complexity compliant compose composer composes compression compulsion computation computer concedes concept concern concession concessions conclude '
  + 'concrete conditional confine confined confirm confiscation conflate confuse confusion congress conjunct connect connective connectives conservation '
  + 'conserve consider consistency constant constrain constrained contain containment contention contiguous contingent continue continuous contraction '
  + 'contrary contrast control controller convenient conventional converge converged converges conversation converse cook cool cooperation coordinator copy '
  + 'core cores corner correct correction corrections correctly correlated cosmetic could count couple course courteous courtesy cover coverage cowardly '
  + 'crazy create creepy crest critically cross crowd cruel curate curation curbs current currently curve curves custom cute daily damage dance danger '
  + 'dangerous dangling dare dark darkens date daughter dead deal dealt dear dearness death debit debits debug deceived deceiver decide decider decision '
  + 'decisive declaration deep deepen deepened defection defend defensively defer deference deferred defers defiance degrades degree delay delayed delegate '
  + 'delegated delegating delegation delete delicate deliver demand demonstrate demote demoted demoting demotion depend deployed derive derives deriving '
  + 'descends descent describe descriptive desert deserve desire desk despite destroy destruction detached detail detection detention develop deviation '
  + 'diary dictation died diet dieties differ different differently difficult dilution dinner direct direction directional directive directives directory '
  + 'dirty disappear disappoint discard discarded discards disclosed discover discrete discuss disease disjunct disk dismissed dispersal disperse disposes '
  + 'disrupted distance distinction distinctly diverge diverged diverges divide dividend division doer doing dominance dominate done door double doubt down '
  + 'downtown draft drafter drag draw dream dress drew drink drive drop drove dual dump durability duration durations during dying each eager earliest '
  + 'early earn earnings earth ease eases easily east easy eaten edge edit effect effort eight either elaborates elegance elevation eleven else elsewhere '
  + 'email emergence emergent emit emits emitting empty enable encoding encounter ending endless endorsement endurance enemy energy enjoy enough ensure '
  + 'enter entire entities entity episodic epistemic equal escalate escalation escalations escape especially essentially estimate estimates evaluate '
  + 'evaluated evaluates evaluation even evening event ever every everybody everyone everything everywhere evidence exact exactly example exceeded '
  + 'excellent except excerpt exchange excite exclusion exclusively excuse execute executive executor executors exemption exemptions exert exist exit '
  + 'expect expense expensive experience expiry explain explanation exploiter explore exporter express extend extending extension extent extra extractive '
  + 'fable face fact fail failed fair fairness faithfully fall family famous fancy farther fast father fault favor favour fear feature feed feel feeling '
  + 'feels feet fell felt female fiat fiction field fifth fight figure file fill filler film final finalize finally find findable fine finger finish '
  + 'finisher first fishery five flake flank flapping flat flatness flaw flaws fled flight floor flow flush flushes focus follow follower fool foot force '
  + 'foresters forever forgave forget forgive forgot forgotten form formally former formerly forth fortify forty forward found four fraction fractional '
  + 'fractions fractious free freedom fresh friction friend friendly friends frighten fringe from front full functionally fundamentally funny further '
  + 'future game gather gauge gave general generational generically generously genre gentle genuinely geographic getting ghost giant gift girl give given '
  + 'glad glance glob glue goal goals goes going gone good goodbye grab grace gradient grand grandfather grandmother graph graphs gray graze grazes great '
  + 'green greet grepping grew grey gross ground group grow grumble guess guest guide guilt guilty guys habit hair half halves hand handle hang happen '
  + 'happy hard harden hardened hardening hardest hardly hashed hate have having head headers headless heal healthy heap hear heard hearer heart heartbeat '
  + 'heavy heels held hello help helper hence here hereby hero hers hidden hide high himself hint hints historically hoist hold hole holiday hollow home '
  + 'honest honestly honesty hope hopeless horrible hour house however huge human hundred hunger hungry hunk hunks hurry hurt husband idea identify image '
  + 'imagine immer impact implicit implying importance important importer importers impossible improve inaction incidence incidental include inclusion '
  + 'inconsistency inconsistently increase indeed individually inference inflate influx informational ingest inherent inheritor initial inject injected '
  + 'injection insertion inset inside insight instance instead instigator integrate intend intent intention intentional interact interacts intercept '
  + 'intercepted interception intercepts interest intermediate internally interpolation intersect interval intervals intervene into introduce invention '
  + 'inversion invert inverted invisibly invite invocation invoking irony island issue item itself join joke journey judge jump just keen keep kept '
  + 'keyboard kick kicker kill killed killer kind kindly kiss knee knew knock know knowingly known label lack laden lady laid land language large last late '
  + 'latent later latter laugh lawfully lead leader learn lease leash least leave left legend legitimately length less lesson letter level library life '
  + 'lifeline lift light lightest like likelihood likely limit limitation limiter line linear linger linkage lints list listen listener listeners literally '
  + 'literary little live living load loader loaders local locale location lock lonely long longer look looking loose loosen lose loser loss lossless lost '
  + 'loud love lovely lover lucide luck lucky lunch lying lynch machine machinery macro made main maintainer maize maker making male manage manually many '
  + 'march mark marry match materially materiel math matrix matter mature matures maxima maybe mean meaning meant measure mechanically median meet meeting '
  + 'member memory menace mental mention menu menus mere merit mess message meter method metropolises micro middle might migrate migrates mild milestone '
  + 'milestones mind minimally minus minister minute misleads misled misreads miss missing mistake mitigated mobilize mocks modal modals modern modestly modulate '
  + 'modulation moment month monthly mood moon moot morality more morning most mother motif motivated mouth move mover movers movie moving much multiplied '
  + 'multiplier multiplies multiply music must mutually myself mystery naive naked name narrow narrower narrowly nasty nation naturally nature navigate '
  + 'navigates near nearby nearer nearly neat neck need neither nervous never newer next nice niche night nine nobody noise none noon normal normative nose '
  + 'nothing notice nouns nowhere nudge number object observe obvious occur occurred offender offenders offending offer offerer office officially often '
  + 'older once online only onto open opener operational operative operatives opinion opportunism optimal option optionally orange order ordinal ordinarily '
  + 'ordinary organic original originally ornament other others ought ourselves outlast outlasted outlasts outlived outpaced outrage outside over overgrown '
  + 'overlaid overlay overlays override overrun overstated overtaken overture overwhelmingly overwrite overwrites owner packet packets page pain paint pair '
  + 'pairings paper parameter parent parentheses parenthesis parity parlay part partition partitions partner party pass past path patience patient '
  + 'patiently pause payer peace peacelike perception perfect perfectly perhaps permissive persisted persists person personal personally pews phase '
  + 'philosophy phone photo phrase physical physics pick picker picture piece pile pink place plain plainest plan plane planned planner plans planter plate '
  + 'play player players playing pleasant please pleasure plenty plot plus point pointer pointers polarity police polite politely poor popular populate '
  + 'popup portable portion portions position positional positive possessive possible possibly post potentially power precarious precedent precedents '
  + 'precinct precise prediction premise premises prepare present presentation presides press presumed presumes presuming pretend pretty prevent previous '
  + 'previously price pricer primacy prioritize prioritized pristine private probably problem procedural process produce producer producers productive '
  + 'progress progression projection projections projector prominence promise promotes proof proper properly proposal proposals proposer prospective '
  + 'protect protective proud provable provably prove proven provide provisional proxy prudence public pull pulls pulse punish purple purpose push qualify '
  + 'quality quarter quarterly question quick quickly quiet quietly quite race rail rails rain raise rally random range rare rate rather rationale '
  + 'rationales razed reach react reactive read readable reader readier reading ready real realize really reason rebuilt receive receivers recency recent '
  + 'recently reception recipient reckon record recorder recounted recourse recover recreate recursion redacted redaction rederive reduce reducer referee '
  + 'refilled refinement reformat reformist reframed refusals refuse refuser refutation refutations regard regarding regress regressed regression '
  + 'regressions regret regulators rehearse rejection rejections relabels relate relational relationship relatively relax release relevance relevant '
  + 'relieved relieves relocation remain remainder remarking remember remind remission remove rendering renewable renown reorders repaid repair repeat '
  + 'repeated repeating repelled repetition replace replay replayable replayed replaying reply report representative reproduce repudiation request '
  + 'requester require requirement reroll rerouted reroutes rescue rescuer research resettled residency respect respelled respond responder responsive rest '
  + 'restarted restated restoration result retitled retracted retries retry retune return reusable reveal revenge reversal review reviewer revise revision '
  + 'revisions revocation rework reworked rewrote richness ridge right rise risk rode roll room rose rotate rough round router routinely rule rungs rush '
  + 'safe safely safer safety said sake salience same sameness sample sane sanitization sanity satisfy saved saving saying scale scare scared scary scene '
  + 'scent schedule school scope scopes score scream screen screenshot search season seasonally second seem seen seizures selection self send sense sent '
  + 'separable separate separator sequence sequences series serif serious seriously serve session setters setting settle seven several severely shadow '
  + 'shake shall shame shape shard sharded shards share shared sharp sharper sharpest shavings sheet shimmering shine shock shoot short shorten shortened '
  + 'shortens shortest should shoulder shout show shrank shrug shrunk shut sick sickened side sight sign signer significance silence silent silently silly '
  + 'similar similarly simple simpler simply since single singly sister situation sixth size skew skews skim skimming slack slate sleep slice sliced slices '
  + 'slide slightly slope slotless slow slowly small smallness smart smell smile smooth social soft softer solid solo solution solve somebody somehow '
  + 'someone something sometimes somewhere song soon sorry sort sound source south space span spanning spans sparse spawn speak special spectrum '
  + 'speculative speech speed spell spend spent spike spine spite splice spliced splices spoil spoiler spoilers spooky sport spot spread spring spurious '
  + 'squad square stage stance stand standard staple stare start stasis state statistical statuses stay steadily steady steal stem stems step stick still '
  + 'stole stolen stop stopper stoppers story stragglers straight strange stranger strata stray street stress stretch strictly stride string strings stroke '
  + 'strong strongly struck structural struggle student study stuff stupid style subject subscriber subset succeed success successive such sudden suddenly '
  + 'sued suffer suffix suggest summer sunny supersession superset support suppose supposed suppressor sure surface surprise sweep sweeping sweeps sweet '
  + 'swelling swept switch symbol synthetic system systemic table tablet tags taker takers talk tall taller tally tampered task taste teach teacher team '
  + 'tear tell temperate template templates temporal temporarily temporary tempting tend tense tenth tenths term terrible test text than thank thanks that '
  + 'their them theme then there these they thick thin thing think third this those though thought thousand threat three threw through throughout '
  + 'throughput throw thus ticket tighter till time timer timers timings tint tinted tints tiny tired title today together tomorrow tone tonight topic '
  + 'total totality touch tough toward track tragic trailer trailers train transaction transient transition transitions transmits travel traverse treat '
  + 'treater tree tribune trick tried trim trio trouble true truer trust truth trying turn twelve twenty twice twist type typically ugly unable unamended '
  + 'unassigned unchanged uncle undated undefined undeployed under underboss undercount underfunded undermines undersold understand understated understood '
  + 'undirected unedited unexpectedly unexplained unexposed unfilled unfrozen unfunded unhappy unheeded uniformly unify unique unity unknown unless '
  + 'unlikely unlit unlock unlocked unmanned unmended unmet unpacked unproven unpunished unreadable unsaid unseated unseating unseeded unserved unspent '
  + 'unstated untagged untestable untested until unusual unusually unwrapped update upgrade upload upon upper upset urgent usable used useful useless user '
  + 'using usual usually vague valid validation value valve vantage variable variables variants variation variety various vary vector venn verge versa '
  + 'version very veto video view vigilance village villainous violates violet visible visit visually voice vulnerability wait wake walk wall wander want '
  + 'warm warn wash wasn waste watch watchdog water weak weaker wear weariness weather website wedding week weekend weekly weighty weird welcome well went '
  + 'were west what whatever when whenever where wherever whether which while white whoever whole whom whose wide width wife wild will willing window '
  + 'winner winter wire wise wish with withdrawal withdrawn withdrew within without woman wonder word words wore work working world worried worry worse '
  + 'worst worth would wouldn wound wrapping write writer writing written wrong wrote yard yeah year yearly yellow yesterday young younger your yours '
  + 'yourself youth zero zone zoom '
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

/** @type {WeakMap<Vocabulary, { by: Map<string, string[]>, kept: Map<string, string[]> }>} a vocabulary's words by their first letter, and the slips already read */
const read = new WeakMap();
/**
 * The nearest words that exist to one that does not, the nearest first; none for a short word or one nothing is near. The first letter is
 * seldom the wrong one: a word with another is not meant ("casket" is no "basket"), but where the first two changed places.
 * @param {string} word @param {Vocabulary} vocabulary @returns {string[]}
 */
export function nearestWords(word, vocabulary) {
  if (word.length < 4 || isEveryday(word)) return [];
  let had = read.get(vocabulary);
  if (!had) {
    had = { by: new Map(), kept: new Map() };
    for (const w of vocabulary.all) if (w.length > 2) { const of = had.by.get(w[0]); if (of) of.push(w); else had.by.set(w[0], [w]); }
    read.set(vocabulary, had);
  }
  const before = had.kept.get(word);
  if (before) return before;
  if (had.kept.size > 500) had.kept.clear();
  const out = nearestOf(word, had.by);
  had.kept.set(word, out);
  return out;
}
/** @param {string} word @param {Map<string, string[]>} by @returns {string[]} */
function nearestOf(word, by) {
  const same = by.get(word[0]) || [];
  const turned = (by.get(word[1]) || []).filter((w) => w[1] === word[0] && w.slice(2) === word.slice(2));
  for (let most = 1; most <= (word.length >= 8 ? 2 : 1); most += 1) {
    const near = [...same.filter((w) => slips(word, w, most) <= most), ...(word[0] === word[1] ? [] : turned)];
    if (near.length) return near.slice(0, 4);
  }
  // Still being typed: the beginning of a longer word, with one slip in it.
  if (word.length < 5) return [];
  return same.filter((w) => w.length > word.length && [0, 1].some((more) => slips(word, w.slice(0, word.length + more), 1) <= 1)).slice(0, 4);
}
