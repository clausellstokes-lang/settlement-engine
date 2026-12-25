/**
 * domain/search/searchSlips.js: A SLIP OF THE FINGER, read the same way in every search of the site (moved here from the search page's
 * own matcher, 2026-12-25). It is forgiven only for a word that does not exist: a word nothing begins with is read as the nearest words
 * that do (one letter wrong, missing, added or out of turn; two from eight letters on). So a word typed right never brings its
 * neighbours with it; and only from six letters on, the first letter kept.
 *
 * Pure. @enforced-by tests/lib/siteSearchMatch.test.js
 */
import { singularOf } from '../dossier/dossierSearchMatch.js';

/**
 * WORDS EVERYBODY WRITES. One of them that a list does not hold is no slip of another: "using" is not "suing", nor "players" "prayers".
 */
const EVERYDAY = new Set((''
  + 'encounter initiative abolition absorption abstract accent accents accept accident account accuracy across action activate activates active actively activity actually '
  + 'addition additions additive address adjudicate advice advisory afraid afternoon against aggregator allowance allowances almost already alternate '
  + 'alternation alternatively although always ambiguous amount analysis analytical animal announce another answer anybody anymore anyone anything anyway '
  + 'anywhere appear appending applier appointer arbitrary arbitrates archivist argument arises around arrange arrest arrive article ascendant asleep '
  + 'assemble assembles assets attach attached attaches attack attempt attending attention attractor autonomously autonomy autumn available average '
  + 'backstop backward balance banditry barely batteries battery bearer bearers beaten beautiful became because become before beginning behave behind '
  + 'believe belong beside better between beyond birthday blending blends blocker blockers bolder boosts borderline boring borrow bother bottom bought '
  + 'brackets breadth breaker breakfast breath breathe bright broken brother brought bullet business button buying calibrate calibrated calibration called '
  + 'callee caller calling camera cancel cannot capable captions careful cascade casualty catastrophic categories category caught causal cautious censuses '
  + 'center centre centuries ceremonial certain certainty certify challenger challengers chance change chaplain character charge checker checkers childhood '
  + 'children choice choose chooser chosen circle circular circulation citation clamping clarity clause clauses cleaner cleanest cleanly clever climax '
  + 'closed closeout closer closest clothes clutter coarse cohesion coincidence collect collectively collided collides collision colour comfortably coming '
  + 'comment commercii commodity common commonest communion compaction compacts company compare competent competitive compilation compiled compiles '
  + 'compiling complain complete completed complexity compliant compose composer composes compression compulsion computation computer concedes concept '
  + 'concern concession concessions conclude concrete conditional confine confined confirm confiscation conflate confuse confusion congress conjunct '
  + 'connect connective connectives conservation conserve consider consistency constant constrain constrained contain containment contention contiguous '
  + 'contingent continue continuous contraction contrary contrast control controller convenient conventional converge converged converges conversation '
  + 'converse cooperation coordinator corner correct correction corrections correctly correlated cosmetic couple course courteous courtesy coverage '
  + 'cowardly create creepy critically curate curation current currently curves custom damage danger dangerous dangling darkens daughter dearness debits '
  + 'deceived deceiver decide decider decision decisive declaration deepen deepened defection defend defensively deference deferred defers defiance '
  + 'degrades degree delayed delegate delegated delegating delegation delete delicate deliver demand demonstrate demote demoted demoting demotion depend '
  + 'deployed derive derives deriving descends descent describe descriptive desert deserve desire despite destroy destruction detached detail detection '
  + 'detention develop deviation dictation dieties differ different differently difficult dilution dinner direct direction directional directive directives '
  + 'directory disappear disappoint discard discarded discards disclosed discover discrete discuss disease disjunct dismissed dispersal disperse disposes '
  + 'disrupted distance distinction distinctly diverge diverged diverges divide dividend division dominance dominate double downtown drafter durability '
  + 'duration durations during earliest earnings easily effect effort either elaborates elegance elevation eleven elsewhere emergence emergent emitting '
  + 'enable encoding encounter ending endless endorsement endurance energy enough ensure entire entities entity episodic epistemic escalate escalation '
  + 'escalations escape especially essentially estimate estimates evaluate evaluated evaluates evaluation evening everybody everyone everything everywhere '
  + 'evidence exactly example exceeded excellent except excerpt exchange excite exclusion exclusively excuse execute executive executor executors exemption '
  + 'exemptions expect expense expensive experience expiry explain explanation exploiter explore exporter express extend extending extension extent '
  + 'extractive failed fairness faithfully family famous farther father favour feature feeling female fiction figure filler finalize finally findable '
  + 'finger finish finisher fishery flapping flatness flight flushes follow follower foresters forever forgave forget forgive forgot forgotten formally '
  + 'former formerly fortify forward fraction fractional fractions fractious freedom friction friend friendly friends frighten fringe functionally '
  + 'fundamentally further future gather general generational generically generously gentle genuinely geographic getting glance goodbye gradient '
  + 'grandfather grandmother graphs grazes grepping ground grumble guilty halves handle happen harden hardened hardening hardest hardly hashed having '
  + 'headers headless healthy hearer heartbeat helper hereby hidden himself historically holiday hollow honest honestly honesty hopeless horrible however '
  + 'hundred hunger hungry husband identify imagine impact implicit implying importance important importer importers impossible improve inaction incidence '
  + 'incidental include inclusion inconsistency inconsistently increase indeed individually inference inflate influx informational ingest inherent '
  + 'inheritor initial inject injected injection insertion inside insight instance instead instigator integrate intend intent intention intentional '
  + 'interact interacts intercept intercepted interception intercepts interest intermediate internally interpolation intersect interval intervals intervene '
  + 'introduce invention inversion invert inverted invisibly invite invocation invoking island itself journey keyboard kicker killed killer kindly '
  + 'knowingly language latent latter lawfully leader legend legitimately length lesson letter library lifeline lightest likelihood likely limitation '
  + 'limiter linear linger linkage listen listener listeners literally literary little living loader loaders locale location lonely longer looking loosen '
  + 'lossless lovely lucide machine machinery maintainer making manage manually materially materiel matrix matter mature matures maxima meaning measure '
  + 'mechanically median meeting member memory menace mental mention message method metropolises middle migrate migrates milestone milestones minimally '
  + 'minister minute misleads misled misreads missing mistake mitigated mobilize modals modern modestly modulate modulation moment monthly morality morning '
  + 'mother motivated movers moving multiplied multiplier multiplies multiply mutually myself mystery narrow narrower narrowly nation naturally nature '
  + 'navigate navigates nearby nearer nearly neither nervous nobody normal normative nothing notice nowhere number object observe obvious occurred offender '
  + 'offenders offending offerer office officially online opener operational operative operatives opinion opportunism optimal option optionally orange '
  + 'ordinal ordinarily ordinary organic original originally ornament others ourselves outlast outlasted outlasts outlived outpaced outrage outside '
  + 'overgrown overlaid overlay overlays override overrun overstated overtaken overture overwhelmingly overwrite overwrites packet packets pairings '
  + 'parameter parent parentheses parenthesis parity parlay partition partitions partner patience patient patiently peacelike perception perfect perfectly '
  + 'perhaps permissive persisted persists person personal personally philosophy phrase physical physics picker picture plainest planned planner planter '
  + 'player players playing pleasant please pleasure plenty pointer pointers polarity police polite politely popular populate portable portion portions '
  + 'position positional positive possessive possible possibly potentially precarious precedent precedents precinct precise prediction premise premises '
  + 'prepare present presentation presides presumed presumes presuming pretend pretty prevent previous previously pricer primacy prioritize prioritized '
  + 'pristine private probably problem procedural process produce producer producers productive progress progression projection projections projector '
  + 'prominence promise promotes proper properly proposal proposals proposer prospective protect protective provable provably proven provide provisional '
  + 'prudence public punish purple purpose qualify quality quarter quarterly question quickly quietly random rather rationale rationales reactive readable '
  + 'reader readier reading realize really reason rebuilt receive receivers recency recent recently reception recipient reckon record recorder recounted '
  + 'recourse recover recreate recursion redacted redaction rederive reduce reducer referee refilled refinement reformat reformist reframed refusals refuse '
  + 'refuser refutation refutations regard regarding regress regressed regression regressions regret regulators rehearse rejection rejections relabels '
  + 'relate relational relationship relatively release relevance relevant relieved relieves relocation remain remainder remarking remember remind remission '
  + 'remove rendering renewable renown reorders repaid repair repeat repeated repeating repelled repetition replace replay replayable replayed replaying '
  + 'report representative reproduce repudiation request requester require requirement reroll rerouted reroutes rescue rescuer research resettled residency '
  + 'respect respelled respond responder responsive restarted restated restoration result retitled retracted retries retune return reusable reveal revenge '
  + 'reversal review reviewer revise revision revisions revocation rework reworked rewrote richness rotate router routinely safely safety salience sameness '
  + 'sample sanitization sanity satisfy saving saying scared schedule school scopes scream screen screenshot search season seasonally second seizures '
  + 'selection separable separate separator sequence sequences series serious seriously session setters setting settle several severely shadow sharded '
  + 'shards shared sharper sharpest shavings shimmering shorten shortened shortens shortest should shoulder shrank shrunk sickened signer significance '
  + 'silence silent silently similar similarly simple simpler simply single singly sister situation skimming sliced slices slightly slotless slowly '
  + 'smallness smooth social softer solution somebody somehow someone something sometimes somewhere source spanning sparse special spectrum speculative '
  + 'speech splice spliced splices spoiler spoilers spooky spread spring spurious square stance standard staple stasis statistical statuses steadily steady '
  + 'stolen stopper stoppers stragglers straight strange stranger strata street stress stretch strictly stride string strings stroke strong strongly struck '
  + 'structural struggle student stupid subject subscriber subset succeed success successive sudden suddenly suffer suffix suggest summer supersession '
  + 'superset support suppose supposed suppressor surface surprise sweeping sweeps swelling switch symbol synthetic system systemic tablet takers taller '
  + 'tampered teacher temperate template templates temporal temporarily temporary tempting tenths terrible thanks though thought thousand threat through '
  + 'throughout throughput ticket tighter timers timings tinted together tomorrow tonight totality toward tragic trailer trailers transaction transient '
  + 'transition transitions transmits travel traverse treater tribune trouble trying twelve twenty typically unable unamended unassigned unchanged undated '
  + 'undefined undeployed underboss undercount underfunded undermines undersold understand understated understood undirected unedited unexpectedly '
  + 'unexplained unexposed unfilled unfrozen unfunded unhappy unheeded uniformly unique unknown unless unlikely unlock unlocked unmanned unmended unpacked '
  + 'unproven unpunished unreadable unsaid unseated unseating unseeded unserved unspent unstated untagged untestable untested unusual unusually unwrapped '
  + 'update upgrade upload urgent usable useful useless usually validation vantage variable variables variants variation variety various vector version '
  + 'vigilance village villainous violates violet visible visually vulnerability wander watchdog weaker weariness weather website wedding weekend weekly '
  + 'weighty welcome whatever whenever wherever whether whoever willing window winner winter withdrawal withdrawn withdrew within without wonder working '
  + 'worried wouldn wrapping writer writing written yearly yellow yesterday younger yourself '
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
  if (word.length < 6 || isEveryday(word)) return []; // "cave" is no "came", nor "loot" a "look": a short word is what it says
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
  return same.filter((w) => w.length > word.length && [0, 1].some((more) => slips(word, w.slice(0, word.length + more), 1) <= 1)).slice(0, 4);
}
