/**
 * slipsPeople.js: THE PAIRS OF LINES A GAME MASTER CANNOT HOLD AS TRUE TOGETHER, of people, their ties, wants, secrets, hooks
 * and rumours, as a reader meets them: each found by the words a page prints and by the facts of the record, with a small list
 * of trades of its own, so that nothing here leans on the code it watches. `slipsOfPeople(s)` gives one row for each pair found.
 */
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { bondsOf } from '../../src/domain/voices/bonds.js';
import { rootsLineOf, rootsOf } from '../../src/domain/voices/roots.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';

const DECADES = { twenties: 20, thirties: 30, forties: 40, fifties: 50, sixties: 60, seventies: 70 };
/** The least years of a card's rough age. */
export const yearsOf = (c) => { const m = /^(?:(early|mid|late)[\s-]+)?(\w+)$/.exec(c?.physical?.age || ''); return m && DECADES[m[2]] ? DECADES[m[2]] + (m[1] === 'mid' ? 4 : m[1] === 'late' ? 7 : 0) : null; };
/** Trades that two people can share, each as its titles. */
const TRADES = [
  /priest|abbot|abbess|preacher|druid|grove elder|\bdean\b/, /commander|captain|castellan|sergeant|lodge master|the warden/, /\binn|tavern|alewife|brewster|waystation/, /brew|alewife|maltster|vintner/,
  /smith|metalworker|smelt/, /carpenter|sawyer|woodcarver/, /weaver|tailor|dyer|fuller/, /tanner|furrier/, /fishmonger/, /midwife|healer|apothecary|hospital|keeper of the sick/, /wizard|archmage|enchanter|alchemist|chancellor/,
  /sage|librarian|chronicler|scribe/, /stable|horse/, /senior guild master|luxury|warehouse|exchange|auctioneer|grain factor/, /banker|pawnbroker|creditor/, /magistrate|investigator/, /gaoler|prison/, /customs|toll/, /granar/,
  /gang boss|undercity|rookery|thieves/, /smuggler|network's head|black market|fence/, /madam|keeper of the house/, /house boss|pit boss/, /whisper|spider|watcher/, /guild's master|killer/, /front man|nominal/, /theatre|impresario|troupe|musician|college master/,
  /charter master/, /workhouse|almoner|foundling/, /mine captain|quarry/, /lord|lady|monarch|mayor|governor|steward|head of the|eldest|elder|administrator|councillor/,
];
const titleOf = (c) => String(c?.title || c?.role || '');
export const oneTrade = (a, b) => titleOf(a) === titleOf(b) || (a?.institution?.family && a.institution.family === b?.institution?.family)
  || TRADES.some((t) => t.test(titleOf(a)) && t.test(titleOf(b)));
const NO_POST = /smith|carpenter|cobbler|baker|butcher|brew|weaver|tailor|dyer|fuller|tanner|furrier|potter|cooper|midwife|innkeeper|alewife|tavern|lord|lady|glass|chandler|vintner|pawnbroker/;
const NO_CLIENTS = /magistrate|toll|priest|abbot|abbess|granar|lord|lady|commander|watch captain|watch sergeant|castellan|gaoler|warden|crier|customs|steward|monarch|eldest|elder/;
const fatherOf = (name) => (/\b(?:son|daughter) of (.+)$/.exec(name) || [])[1] || null;

/** @param {Record<string, any>} record a birth, or a stored settlement @returns {Array<{ slip: string, of: string }>} */
export function slipsOfPeople(record) {
  const s = printRecordOf(record, { audience: 'owner' });
  /** @type {Array<{ slip: string, of: string }>} */ const out = [];
  const find = (slip, of) => out.push({ slip, of });
  const card = new Map(s.npcs.map((c) => [String(c.id), c]));
  const roots = (c) => rootsLineOf(s, c) || '';
  const lately = (c) => /not long ago/.test(roots(c));
  const bonds = bondsOf(s);
  const houses = liveInstitutions(s);
  const holds = (re) => houses.some((h) => re.test(`${h.name} ${h.family || ''}`));
  const governing = s.powerStructure?.governingName;
  const rules = (c) => (c?.memberships || []).some((m) => m.power === governing && m.rank === 1);
  for (const t of s.relationships || []) {
    const [a, b] = [card.get(String(t.from)), card.get(String(t.to))];
    if (!a || !b) continue;
    const said = `${t.description} ${t.tension}`;
    const [x, y] = Number(t.proseVariant) >= 65536 ? [b, a] : [a, b];
    const apart = (yearsOf(x) ?? 0) - (yearsOf(y) ?? 0);
    if (/trained together|bid for the same contracts|Every client|fill the post that opens|learned the trade and the names|clients used to go to|do the same work|day's work most evenings and|beyond .+'s skill|sends difficult cases|people in this work agree|covers for/.test(said) && !oneTrade(a, b)) find('two trades taken for one', said);
    if (/telling clients/.test(said) && NO_CLIENTS.test(titleOf(x))) find('two trades taken for one', said);
    if (/taught .+ everything/.test(said) && !oneTrade(a, b)) find('taught a trade that is not theirs', said);
    if ((/wants .+'s position/.test(said) && (NO_POST.test(titleOf(y)) || !oneTrade(a, b))) || (/has been offered .+'s post by/.test(said) && (NO_POST.test(titleOf(x)) || !oneTrade(a, b))) || (/took the post .+ had been promised/.test(said) && (NO_POST.test(titleOf(y)) || !oneTrade(a, b)))) find('a post they could never want', said);
    if (t.archetypeKey === 'mentor_legacy' && apart <= -4) find('a mentor younger than the pupil', said);
    if (/seen most of .+ troubles before/.test(said) && apart < 4) find('a mentor younger than the pupil', said);
    if (/was starting out and had no friends|arranged .+'s rise/.test(said) && (yearsOf(b) ?? 0) < (yearsOf(a) ?? 0)) find('a patron younger than the one they raised', said);
    if ((lately(a) || lately(b)) && t.archetypeKey !== 'handler_leverage_secret' && /years ago|for years|ever since|years at .+ side|taught|made .+'s career|started out at the same time|longer than either|kept .+ name out of a scandal|before .+ had anything to lose|old friendship|years they have known|bad seasons|swore an oath|partners until/i.test(said)) find('years behind them, and one came not long ago', said);
    if (/never been asked for anything in return/.test(said) && /has asked/.test(t.tension)) find('never asked, and asked in the next line', said);
    if (/child wants to marry/.test(said) && [a, b].some((c) => (yearsOf(c) ?? 99) < 36)) find('a child to marry, a parent too young', said);
    if (/married into/.test(said) && /child wants to marry into/.test(said)) find('a child marries into its own family', said);
    if (/married into/.test(said) && fatherOf(x.name) && fatherOf(x.name) === fatherOf(y.name)) find('in-laws of one father', said);
    if (/married into/.test(said) && !bonds.get(String(x.id))) find('married into a family, and no marriage on the card', said);
    if (/half-sibling/.test(said) && Math.abs(apart) > 18) find('half-siblings a generation apart', said);
    if (/nobody else remembers how it began/.test(said) && Math.min(yearsOf(a) ?? 99, yearsOf(b) ?? 99) < 40) find('a quarrel older than the people in it', said);
    if ((/'s vote goes to|needs .+'s vote|for a vote against/.test(said) && x.category === 'criminal') || (/vote together|voted (?:with|against)/.test(said) && [a, b].some((c) => c.category === 'criminal'))) find('a gang with a vote', said);
    if (/A place above them both/.test(said) && (rules(a) || rules(b) || !(x.memberships || []).some((m) => m.rank > 1))) find('a place above the one who rules', said);
    if (/got the place that/.test(said) && (/^the (?:lord|lady|monarch)$/.test(titleOf(x)) || lately(y))) find('a place that could not be expected', said);
    if (/unwritten rule of the contest|outside the contest/.test(said)) find('a contest nobody is told of', said);
  }
  for (const c of s.npcs) {
    const title = titleOf(c); const hook = String((c.plotHooks || [])[0] || ''); const secret = String(c.secret?.what || ''); const years = yearsOf(c) ?? 99;
    const wants = `${c.goal?.short || ''} ${c.goal?.long || ''}`;
    if (/old family/.test(c.structuralPosition || '') && /^(?:Came (?:by|here)|Arrived|Not born)/.test(roots(c))) find('the head of an old family who came lately', `${c.name}: ${roots(c)}`);
    if (/on a posting/.test(roots(c)) && years < 24) find('posted here as a child', `${c.name}: ${roots(c)}`);
    if (/embezzled for three years/.test(secret) && (lately(c) || years < 23)) find('years in a place, and came not long ago', `${c.name}: ${secret}`);
    if (/embezzling civic funds|default they will have to answer for/.test(secret) && !/government/.test(c.category) && !(c.memberships || []).some((m) => m.rank === 1 || (m.power === governing && m.rank)) && NO_POST.test(title)) find('a secret of another office', `${title}: ${secret}`);
    if (/commercial information that .+ considers? confidential/.test(secret)) { const power = /information that (?:the )?(.+?) considers? /.exec(secret)?.[1] || ''; if (!(c.memberships || []).some((m) => String(m.power).replace(/^The /, '') === power.replace(/^The /, ''))) find('a secret of another power', `${title}: ${secret}`); }
    if (/this morning's, washed and packed/.test(secret) && houses.some((h) => /fish/i.test(h.name) && /Salted, smoked and dried|carted barrels of salt fish|come in by cart/.test(h.desc || ''))) find("a morning's catch where salt fish is carted in", secret);
    if (/Lost a finger/.test(secret) && /false hand/.test(c.physical?.feature || '')) find('looks that do not fit the person', `${secret} | ${c.physical.feature}`);
    if (c.gender === 'female' && /beard/.test(c.physical?.feature || '')) find('looks that do not fit the person', `${title}: ${c.physical.feature}`);
    if (/A retired adventurer|long time in the job/.test(c.presentation?.impression || '') && years < 35) find('looks that do not fit the person', `${title} ${years}: ${c.presentation.impression}`);
    if (/\bthe (?:dragon|spirit|being)\b/.test(wants) && !/\ba (?:distant )?(?:dragon|spirit|being)\b/.test(wants) && !/spirit (?:that follows|of the wood)|the spirits of/.test(wants)) find('a being named as if it were known', wants);
    if (/^Their spouse has been/.test(hook) && bonds.get(String(c.id))?.present?.kind !== 'wed') find('a spouse the card does not know', `${title}: ${hook}`);
    if (/promise of marriage made for them/.test(hook) && (years >= 40 || bonds.get(String(c.id))?.present)) find('a betrothal over one who is old or married', `${title} ${years}: ${hook}`);
    if (/judgement they have not yet given|fine they set/.test(hook) && !/magistrate|lord|lady|monarch|mayor|governor|steward|eldest|elder|head of|councillor|administrator/.test(title) && !rules(c)) find('a hook of another trade', `${title}: ${hook}`);
    if (/new trader keeps undercutting|same order|shipment in their warehouse|master craftsman/.test(hook) && /creditor's agent|commander|magistrate|priest|abb[eo]|lord|lady|midwife|crier|toll|warden/.test(title)) find('a hook of another trade', `${title}: ${hook}`);
    if (/say what is made and who it is for|offered their apprentice/.test(hook) && /factor|merchant|banker|pawnbroker|stable|priest|magistrate|mine captain|quarry/.test(title)) find('a hook of another trade', `${title}: ${hook}`);
    if (/^The shrine has been sealed/.test(hook) && !/priest|abb[eo]|dean|preacher|druid|grove/.test(title)) find('a shrine that is not theirs', `${title}: ${hook}`);
    if (/\bthe guild\b/i.test(`${c.activeConstraint || ''} ${c.structuralPosition || ''}`) && !holds(/guild/i)) find('a guild where none stands', `${c.activeConstraint || ''} ${c.structuralPosition || ''}`);
    if (/to taverns and by the jug/.test(c.presentation?.behaviour || '') && houses.filter((h) => /tavern|\binns?\b/i.test(h.name)).length === 0) find('a brewer who sells to taverns not there', c.presentation.behaviour);
  }
  out.push(...rumourSlipsOf(s), ...classSlipsOf(s));
  return out;
}

/** A danger to the whole place: of these, only what a page of the place tells may stand in the lines of one person. */
const DANGER_TO_ALL = /\btribute\b.*\bdemands\b|\bsafe from what the omen\b|(?:dream|omen|prophecy) was about this place|not asleep any more|seen at the edge of the fields|take the sheep|in the settlement is drawing in more magic|(?:destroyed in|from) a flood|The flood was real|lost people in that raid/;
/** A temper and the flaws that cannot be the same person's. */
const DENIED = {
  brave: ['cowardly'], generous: ['greedy'], honest: ['deceitful', 'mendacious'], humble: ['arrogant', 'vain', 'imperious'], diligent: ['lazy'], patient: ['wrathful'], compassionate: ['cruel', 'callous'], merciful: ['cruel'],
  loyal: ['self-serving'], 'level-headed': ['volatile'], incorruptible: ['corrupt'], candid: ['deceitful'], gracious: ['dismissive', 'petty', 'cruel'], courteous: ['dismissive'], hospitable: ['suspicious', 'dismissive'], magnanimous: ['petty', 'bitter'],
  optimistic: ['bitter'], 'good-humoured': ['bitter', 'wrathful'], 'warm-hearted': ['callous', 'cruel'], dependable: ['lazy', 'reckless'], prudent: ['reckless'], temperate: ['wrathful', 'greedy'], stalwart: ['cowardly'], steadfast: ['cowardly'],
};
const NEAR = new Set(['ally', 'friend', 'family', 'marriage', 'lover']);

/** What stands on the cards of a settlement together: a danger one person alone knows, a want for what they know, a temper beside its contrary, one sentence on many cards. @param {Record<string, any>} s the settlement as printed */
export function classSlipsOf(s) {
  /** @type {Array<{ slip: string, of: string }>} */ const out = [];
  const card = new Map(s.npcs.map((c) => [String(c.id), c]));
  const bonds = bondsOf(s);
  const powersOf = (c) => (c?.memberships || []).map((m) => String(m.power));
  /** those a person knows well: a friend, kin, the one they share a life with */
  const near = (c) => [...(s.relationships || []).filter((t) => NEAR.has(t.type) && [String(t.from), String(t.to)].includes(String(c.id))).map((t) => String(t.from) === String(c.id) ? t.to : t.from), bonds.get(String(c.id))?.present?.partnerId].filter(Boolean).map((id) => card.get(String(id))).filter(Boolean);
  for (const c of s.npcs) {
    const own = [c.goal?.short, c.goal?.long, c.activeConstraint, c.secret?.what, c.secret?.stakes, ...(c.plotHooks || []), c.presentation?.impression].filter((x) => typeof x === 'string');
    for (const line of own) if (DANGER_TO_ALL.test(line)) out.push({ slip: 'a danger to all that one person alone knows', of: `${titleOf(c)}: ${line}` });
    const want = String(c.goal?.short || ''); const known = [c, ...near(c)];
    const rival = /friendly with (?:the )?(.+?), and why/.exec(want)?.[1];
    if (rival && known.some((k) => powersOf(k).some((p) => p.replace(/^The /, '') === rival.replace(/^the /i, '')))) out.push({ slip: 'a want for what the person knows', of: `${titleOf(c)}: ${want}` });
    if (/(?:have agreed in private, and who agreed it|decisions are really made in|Find a patron among those who lead)/.test(want) && (s.powerStructure?.factions || []).some((f) => want.includes(f.faction) && known.some((k) => (k.memberships || []).some((m) => m.power === f.faction && m.rank === 1)))) out.push({ slip: 'a want for what the person knows', of: `${titleOf(c)}: ${want}` });
    if (/^Learn who really runs|^Find out what went wrong at/.test(want)) out.push({ slip: 'a want for what the page tells', of: `${titleOf(c)}: ${want}` });
    const temper = String(c.personality?.dominant || '');
    if ((DENIED[temper] || []).includes(String(c.personality?.flaw || ''))) out.push({ slip: 'a flaw against the temper', of: `${titleOf(c)}: ${temper}, ${c.personality.flaw}` });
  }
  for (const t of s.relationships || []) if (/have learned that .+ is family/.test(String(t.tension))) out.push({ slip: 'news of what the page tells openly', of: `${t.description} ${t.tension}` });
  // one sentence on many cards while others of its kind go unused: those who came the same way, for the same reason, as long ago
  const roots = rootsOf(s); /** @type {Map<string, string[]>} */ const alike = new Map();
  for (const c of s.npcs) { const r = roots.get(String(c.id)); const line = rootsLineOf(s, c); if (r && line) { const k = [r.kind, r.why, r.how, Number(r.years) <= 2].join(' '); alike.set(k, [...(alike.get(k) || []), line]); } }
  for (const lines of alike.values()) if (lines.length > 3 && new Set(lines).size < 4) out.push({ slip: 'one sentence on many cards', of: `${lines.length} cards: ${[...new Set(lines)].join(' / ')}` });
  const looks = new Map(); for (const c of s.npcs) { const x = c.presentation?.impression; if (x) looks.set(x, (looks.get(x) || 0) + 1); }
  for (const [x, n] of looks) if (n > 2) out.push({ slip: 'one sentence on many cards', of: `${n} cards: ${x}` });
  return out;
}

/** The town's rumours beside what the record holds of them. @param {Record<string, any>} s the settlement as printed */
export function rumourSlipsOf(s) {
  /** @type {Array<{ slip: string, of: string }>} */ const out = [];
  const words = new Map(townRumorWordsOf(s).map((r) => [r.id, r]));
  const ties = new Map((s.relationships || []).map((t) => [String(t.id), t]));
  const bonds = bondsOf(s);
  const card = new Map(s.npcs.map((c) => [String(c.id), c]));
  const wet = liveInstitutions(s).some((h) => /harbou?r|dock|port\b|ferry|fishing|fisher|wharf|landing|boat|ship/i.test(h.name));
  for (const r of townRumorsOf(s)) {
    const w = words.get(r.id);
    if (!w) continue;
    const all = `${w.telling} | ${w.kind}. ${w.so}`;
    const coin = /money|lend|borrowed/i.test(w.telling);
    const tie = r.tie ? ties.get(String(r.tie)) : null;
    if (tie && tie.type === 'debtor_creditor' && w.kind !== 'False') {
      const secretOrCrime = /handler_leverage_(?:secret|crime|loved)/.test(tie.archetypeKey);
      if (secretOrCrime && /\bowes\b/.test(w.so) && [r.person, r.other].every((id) => w.so.includes(String(card.get(String(id))?.name).split(' ')[0]))) out.push({ slip: 'a hold told as a debt', of: all });
      const favour = tie.archetypeKey === 'old_debt' && !/coin|fine|surety/.test(tie.description);
      const lent = [...ties.values()].some((t) => /money_on_account|gov_econ_dependence|econ_crim_exploitation|leverage_debt/.test(t.archetypeKey) && [t.from, t.to].map(String).includes(String(r.person)));
      if (favour && coin && w.kind === 'True' && !lent) out.push({ slip: 'a kindness told as money owed', of: all });
      const second = String(card.get(String(r.other))?.name).split(' ')[0];
      if (/runs the other way/.test(w.so) && (!w.telling.includes(second) || /will hear about a debt/.test(w.telling))) out.push({ slip: 'the other way of a thing not said', of: all });
    }
    // "at odds" is said of two only where their tie is one of enemies; what they are, a rumour's verdict says as the tie says it
    const enemies = tie && [...ties.values()].some((t) => /^(?:bitter_history|mil_crim_suppression)$/.test(t.archetypeKey) && [t.from, t.to].every((id) => [tie.from, tie.to].includes(id)));
    if (r.matter === 'cold-tie' && tie && !enemies && (w.kind === 'True' || /are at odds\.|at odds with [^.]*\bnot\b/.test(w.so.replace(/ over who gives the orders/, '')))) out.push({ slip: 'bad blood that the tie denies', of: `${tie.archetypeKey} ${all}` });
    if (r.matter === 'trouble' && r.kind === 'half' && w.kind === 'Half right') out.push({ slip: 'half right, of a thing that is wrong', of: all });
    if (r.matter === 'sweetheart' && bonds.get(String(r.target))?.present?.kind === 'courting') out.push({ slip: 'a sweetheart called false, and one on the card', of: all });
    if (/nothing ties .+ to the crime/.test(w.so) && r.wrongHouse) {
      const keeper = s.npcs.find((c) => c.institution?.key === r.wrongHouse);
      if (keeper && (keeper.memberships || []).some((m) => /organi[sz]ed crime/i.test(m.power))) out.push({ slip: 'a house cleared whose keeper is in the ring', of: all });
    }
    if (/rower|boatman|ferry hand|net-mender/i.test(w.heard) && !wet) out.push({ slip: 'a rower where there is no water', of: w.heard });
    if (/gatekeeper/i.test(w.heard) && !liveInstitutions(s).some((h) => /wall|gate|palisade|citadel|fortif/i.test(h.name))) out.push({ slip: 'a gatekeeper where there is no gate', of: w.heard });
  }
  return out;
}
