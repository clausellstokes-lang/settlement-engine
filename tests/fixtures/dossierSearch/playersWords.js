/**
 * THE PLAYER'S WORDS (the lane SEARCH WORDS of 2026-12-25, its proof): what a player calls a thing or asks for at the table,
 * and what in the dossier answers it. Each row: the words, then the names, offices and kinds that are a right answer (a
 * pattern read over them from the start of a word, written by hand from the catalogue and not from the search's own table), and, where a text may
 * also answer, the pattern over the texts. `SEAT` is the one who holds the seat, the power that rules, or what the Power
 * page's head says of them.
 *
 * Read by tests/domain/dossier/dossierSearchPlayers.test.js and by docs/chair/2026-12-25/search-words/proof.mjs.
 */
export const SEAT = 'SEAT';

const LODGING = /tavern|ale ?house|wine house|\binns?\b|lodging|accommodation|caravanserai|waystation|hostel|private rooms|coaching|pilgrim shelter|emergency shelter|hospitality|innkeeper/;
const DRINK = /tavern|ale ?house|\binns?\b|alewife|\bales?\b|brew|vintner|\bwine|mead\b|beer|drink|innkeeper/;
const EAT = /tavern|ale ?house|\binns?\b|meals?|food|baker|bread|butcher|fish|market|produce|provisions|dairy|milk|meat|farm|waystation|mill\b|cheese|vegetable|caravanserai/;
const HEAL = /heal|hospital(s|ler)?\b|apothecar|midwi|medic|wound|treatment|herbal|remed|surg|physician|almoner|potion|antitoxin|bath|poultice|life ceremon|nurse|disease|worship|priest|religious|monast|temple|foundling|care\b/;
const WATCH = /veteran|soldier|watch\b|watchman|guard|militia|garrison|barrack|patrol|standing forces|crime response|\breeve\b|levy|military|captain|mercenar|commander|castellan|law enforcement|hue and cry|sergeant|warden's lodge|free company|armed escort|hired blades/;
const LAW = /court|magistrate|judge|\blaw\b|legal|litigat|adjudicat|dispute|(land )?claim|trials?\b|notary|(?<!granary )reeve|elder|justice|bailiff|mediation|appeals|arbitration|consensus|alderman|witness/;
const SMITH = /(black|gold|metal|weapon)?smith|forge|metalwork|weapon|armou?r\b|\barms\b|armou?rer|horseshoeing|tool|smelt|bowyer/;
const TEMPLE = /temple|church|shrine|cathedral|monast|friary|priest|abbot|bishop|\bdean\b|religio|faith|prayer|druid|grove|chapel|bless|abbey|clergy|mosque|pagoda|parish|spiritual|rite\b|oratory|sanctuary|altar|offering|vicar|imam|gods?\b/;
const MAGE = /wizard|(arch)?mage|(first )?adept|magic|arcan|enchant|spell|scroll|sorcer|alchem|teleport|adept|divin|scry|rune|witch/;
const THIEF = /thie|theft|fence|fencing|burglar|gang|criminal|crime|smuggl|bandit|outlaw|rookery|black ?market|underground|undercity|front business|assassin|killer|stolen|contraband|illicit|heist|robber|whisper/;
const TRADE = /market|merchant|trade|shop|purchase|sale|auction|pawn|exchange|fair\b|goods quarter|emporium|agora|forum|export|import|produced locally|workshop|caravan|guild|warehouse|fence|vend|surplus|store|consign|broker/;
const HORSE = /stabl|horse|pack animal|coaching|post relay|saddle|pack animal|animal (hire|care|trad|board)|beast|caravanserai|camel|mounts?\b|livery|farrier|carrier/;
const SHIP = /dock|port\b|harbour|ship|boat|ferry|(?<!first )landing|berth|barge|wharf|(cargo|passenger|war) ?vessel|pilot|quay|river cross|cargo (load|freight)|sail/;
const LEARN = /school|educat|library|college|academy|sage|tutor|teach|train|instruct|chronicl|research|lesson|scholar|apprentice|monast|archiv|consultation/;
const PLAY = /music|bard|perform|theat|troupe|opera|entertain|gambl|tavern|arena|colosseum|pits?\b|spectacle|college|impresario|games|dance|song|festival|carnival/;
const GAMBLE = /gambl|dice|betting|bookmak|games of chance|house boss|high-stakes|cards|wager|games/;
const RULE_HOUSE = /town hall|city hall|council|administrat|mayor|reeve|steward|headman|elder|royal|palace|governor|government|official|assembly|court(house)?\b|manor|licens|permit|registr|public record|civic|magistrate|alderman|registry/;
const FORT = /wall|palisade|gate|citadel|fortif|earthwork|castle|keep\b|tower|garrison|standing forces|castellan|barrack|defen[cs]e|watch|militia|forces|monster response|levy|military/;
const WORK = /hir(e|ing)|hireling|job|labou?r|contract board|charter hall|adventurers|workhouse|employ|quest|bount|recruit|free company|hired blades|mercenar|guild|work\b|market|apprentice/;
const GRAVE = /burial|graveyard|cemeter|charnel|grave|last rites|funeral|\bpriest|temple|church|crypt|tomb/;
const SCRIBE = /scribe|scriven|notary|letter (writ|draft)|document|contract|copy|record|writing|forged|papers|printing|legal/;
const LAND = /farm|field|grain|produce|crop|harvest|mill\b|orchard|floodplain|dairy|shepherd|fruit|vegetable|subsistence/;
const SECRET = /rumou?r|whisper|listening|watcher|crier|information|intelligence|broker|spider|infiltrat|tavern|gossip|innkeeper|announcement/;

/** @type {ReadonlyArray<{ words: ReadonlyArray<string>, named: RegExp | 'SEAT', text?: RegExp }>} */
export const PLAYERS_WORDS = Object.freeze([
  // who rules
  { words: ['ruler', 'leader', 'mayor', 'lord', 'king', 'queen', 'governor', 'chief', 'who rules', 'who is in charge', "who's in charge", 'in charge', 'who runs this place', 'who rules here', 'who governs the town', 'who leads the village', 'who is the mayor', 'who is the ruler', 'who is the leader here', 'the boss', 'government', 'who has power', 'who holds the seat', 'who is the lord', 'headman'], named: SEAT },
  { words: ['noble', 'nobility', 'aristocrat', 'duke', 'baron'], named: /nobl|nobilit|gentry|manor|royal|governor|lord|lady|peerage|highborn|palace|castle/ },
  { words: ['council', 'councillor', 'alderman'], named: /council|elder|assembly|town hall|city hall|alderman/ },
  { words: ['town hall', 'city hall', 'permit', 'licence', 'petition'], named: RULE_HOUSE },
  { words: ['vote', 'election'], named: /assembly|voting|council|speaker|communal (vot|decision)|elder|officials|(city|town) hall|(village )?headman|household elder/ },
  // a bed, a meal, a drink
  { words: ['sleep', 'stay', 'inn', 'hotel', 'lodging', 'bed', 'room', 'rooms', 'where can we sleep', 'where can we stay', 'a place to sleep', 'somewhere to stay', 'spend the night', 'accommodation', 'where is the inn', 'rent a room', 'hostel'], named: LODGING },
  { words: ['innkeeper', 'barkeep', 'bartender', 'landlord', 'barmaid', 'publican'], named: /innkeeper|tavern keeper|alewife|\binns?\b|tavern|ale ?house/ },
  { words: ['drink', 'tavern', 'pub', 'bar', 'ale', 'beer', 'alehouse', 'where can we drink', 'get drunk', 'brewer', 'brewery', 'booze'], named: DRINK },
  { words: ['wine', 'winery', 'vineyard'], named: /wine|vintner|grape|tavern|\binns?\b/ },
  { words: ['eat', 'food', 'meal', 'dinner', 'hungry', 'where can we eat', 'something to eat', 'restaurant', 'supper', 'groceries', 'rations'], named: EAT },
  { words: ['bakery', 'baker', 'bread', 'cake', 'pie'], named: /baker|bread|baking|\bmill|flour|market|pastr/ },
  { words: ['butcher', 'meat', 'sausage', 'beef', 'pork'], named: /butcher|meat|hunter|livestock|wildfowl|shepherd|cured|offal/ },
  { words: ['milk', 'cheese', 'butter'], named: /dairy|milk|cheese|butter|cream|livestock/ },
  { words: ['miller', 'mill', 'flour'], named: /\bmill|grain (mill|grind)|grist|flour/ },
  { words: ['fish', 'fisherman', 'fishing', 'fishmonger'], named: /fish|boat-headman/ },
  // healing
  { words: ['healer', 'doctor', 'heal', 'cure', 'medicine', 'physician', 'surgeon', 'wounded', 'injured', 'sick', 'healing', 'where can we heal', 'we need a healer', 'find a doctor', 'nurse', 'hospital', 'medic', 'disease'], named: HEAL },
  { words: ['potion', 'healing potion', 'potions', 'health potion', 'elixir', 'buy potions'], named: /potion|elixir|alchem|apothecar|medicin|remed/ },
  { words: ['antidote', 'poison', 'poisons'], named: /poison|antidote|antitoxin|alchem|apothecar|assassin|healer|hospital(s|ler)?\b|contraband|black ?market/ },
  { words: ['herbs', 'herbalist', 'apothecary', 'pharmacy'], named: /herb|apothecar|medicin|remed|alchem|healer|midwi/ },
  { words: ['midwife', 'baby', 'pregnant'], named: /midwi|birth|hospital(s|ler)?\b|foundling/ },
  { words: ['orphanage', 'orphan'], named: /foundling|adoption|child/ },
  { words: ['beggar', 'poor', 'charity', 'homeless'], named: /almshouse|almoner|\balms|charit|poor|workhouse|monast|temple|church/ },
  { words: ['graveyard', 'cemetery', 'bury', 'gravedigger', 'undertaker', 'funeral', 'crypt', 'grave'], named: GRAVE },
  { words: ['resurrect', 'raise the dead', 'resurrection'], named: /resurrect|higher healing|cathedral|temple|nature magic/ },
  { words: ['curse', 'cursed', 'exorcist', 'remove a curse', 'haunted'], named: /curse|priest|temple|church|healer|hedge|bless|remove/ },
  { words: ['bath', 'bathhouse', 'wash'], named: /bath|bathing|groom|spring|soap|healing waters|sweat/ },
  { words: ['barber'], named: /bath|groom|hygien/ },
  // worship
  { words: ['god', 'gods', 'temple', 'church', 'priest', 'cleric', 'pray', 'where can we pray', 'worship', 'religion', 'shrine', 'chapel', 'holy', 'blessing', 'bishop', 'preacher', 'faith', 'deity', 'high priest'], named: TEMPLE },
  { words: ['monk', 'nun', 'monastery', 'abbey'], named: /monast|friary|abbot|abbey|retreat/ },
  { words: ['druid'], named: /druid|grove|nature|archdruid/ },
  { words: ['wedding', 'get married'], named: /marriage|life ceremon|priest|temple|church|wedding|family complication/, text: /marr(y|ied)|wedding/ },
  // magic
  { words: ['wizard', 'mage', 'witch', 'sorcerer', 'magician', 'spellcaster', 'magic', 'spell', 'enchanter', 'enchant', 'magic shop', 'magic items', 'cast a spell', 'where can we buy magic items', 'identify', 'scroll', 'scrolls', 'archmage'], named: new RegExp(`${MAGE.source}|apprais|identif`) },
  { words: ['alchemist', 'alchemy'], named: /alchem|potion|apothecar|reagent/ },
  { words: ['teleport', 'portal'], named: /teleport|planar transit|portal|teleportation circle/ },
  { words: ['fortune teller', 'seer', 'oracle', 'prophecy'], named: /fortune|divin|scry|prophe|cold reading|hedge/ },
  // arms and the watch
  { words: ['guard', 'guards', 'watch', 'captain', 'captain of the guard', 'police', 'town guard', 'city guard', 'constable', 'sheriff', 'who guards the gate', 'call the guards'], named: new RegExp(`${WATCH.source}|gate|crime report`) },
  { words: ['report a crime'], named: new RegExp(`${WATCH.source}|crime report|elder|headman|overseer|courthouse`) },
  { words: ['soldier', 'soldiers', 'army', 'garrison', 'barracks', 'militia', 'troops'], named: new RegExp(`${WATCH.source}|citadel|force`) },
  { words: ['mercenary', 'mercenaries', 'bodyguard', 'sellsword', 'hire a guard', 'hire mercenaries', 'hire muscle'], named: /mercenar|household levy|free company|hired blades|bodyguard|guard hire|armed escort|escort|contracted|hireling|pit-fighter hire|company captain|blade captain|adventurer|charter (hall|master)|muscle|militia|emergency defence/ },
  { words: ['wall', 'walls', 'castle', 'fortress', 'gate', 'gates', 'keep', 'defence', 'defences', 'what defends the town', 'how is it defended'], named: FORT },
  { words: ['smith', 'blacksmith', 'armour', 'armor', 'weapon', 'weapons', 'sword', 'swords', 'forge', 'buy a sword', 'sell armour', 'armourer', 'shield', 'where can we buy weapons', 'repair armour', 'mend armour', 'horseshoe', 'dagger'], named: SMITH },
  { words: ['bow', 'arrows', 'fletcher', 'crossbow'], named: /bow|arrow|fletch|hunt|arms|weapon/ },
  { words: ['prison', 'jail', 'gaol', 'dungeon cell', 'prisoner', 'gaoler', 'jailer'], named: /prison|gaol|jail|cells|incarcerat|courthouse/ },
  { words: ['court', 'judge', 'law', 'lawyer', 'trial', 'magistrate', 'justice', 'lawsuit', 'legal advice'], named: LAW },
  // crime
  { words: ['thief', 'thieves', 'thieves guild', 'steal', 'rob', 'pickpocket', 'burglar', 'criminal', 'criminals', 'crime', 'underworld'], named: THIEF },
  { words: ['fence', 'sell stolen goods', 'stolen goods', 'black market'], named: /fence|fencing|black ?market|stolen|thie|pawn|smuggl|contraband|illicit|underground/ },
  { words: ['smuggler', 'smugglers', 'smuggling', 'contraband'], named: /smuggl|contraband|customs bypass|black ?market|underground/ },
  { words: ['assassin', 'assassins', 'hitman', 'killer'], named: /assassin|killer|contract kill|thie/ },
  { words: ['gang', 'thug', 'thugs'], named: /gang|protection|rookery|muscle|intimidat|thie/ },
  { words: ['bandit', 'bandits', 'outlaw'], named: /bandit|outlaw|raider/ },
  { words: ['hide', 'where can we hide'], named: /outlaw|hidden|hideout|safe|smuggl|underground|undercity|rookery|sanctuary|refuge|bandit|hides?\b/, text: /\bhid(e|es|ing|den)\b/ },
  { words: ['hideout', 'safe house', 'lay low'], named: /outlaw|hidden|hideout|safe|smuggl|underground|undercity|rookery|sanctuary|refuge|bandit/ },
  { words: ['bribe', 'who can we bribe', 'corrupt', 'corruption'], named: /corrupt|money on account|patron no one|influence|bypass|thie/, text: /\bbrib|corrupt/ },
  { words: ['blackmail'], named: /held over|leverage|secret between/, text: /blackmail/ },
  // trade and money
  { words: ['shop', 'shops', 'shopping', 'store', 'market', 'marketplace', 'buy', 'sell', 'merchant', 'merchants', 'trader', 'trade', 'vendor', 'where can we sell loot', 'shopkeeper'], named: new RegExp(`${TRADE.source}|loot|treasure|artefact|ruins|equipment|provision|charter (hall|master)|dungeon`) },
  { words: ['bank', 'banker', 'loan', 'borrow money', 'moneylender', 'change money', 'money changer', 'money'], named: /bank|loan|money|pawn|exchange|credit|deposit|mint|assay|merchant guild|coin/ },
  { words: ['pawnbroker', 'pawn'], named: /pawn|loan|fence|small loans/ },
  { words: ['jeweller', 'jeweler', 'gem', 'gems', 'jewel', 'sell a gem', 'goldsmith', 'jewelry'], named: /jewel|gem|hallmark|fine metalwork|luxury/ },
  { words: ['auction'], named: /auction|estate sale|consign/ },
  { words: ['tax', 'taxes', 'customs', 'toll', 'tax collector'], named: /\btax|customs|toll|duties|reeve|steward|town hall|crossing fee|city hall|cargo inspection/ },
  { words: ['guild', 'guilds', 'guildmaster'], named: /guild|merchants|artisans/ },
  { words: ['exports', 'what do they export'], named: /export/ },
  { words: ['imports'], named: /import/ },
  { words: ['made here'], named: /export|produced locally/ },
  { words: ['trade goods'], named: /trade|goods|export|import|produced locally|market|merchant/ },
  { words: ['salt'], named: /salt/ },
  { words: ['iron', 'steel'], named: /iron|smelt|(black|gold|metal)?smith|\bmine\b|metal/ },
  { words: ['cloth', 'weaver', 'fabric', 'wool'], named: /cloth|weav|wool|textile|linen|dye|full(er|ed|ing)|tailor|shepherd|silk|garment/ },
  { words: ['gold', 'silver'], named: /gold\b|goldsmith|silver|precious|jewel|mint\b|bank|money (chang|lend)|assay|bullion|metal purity|alloy/ },
  { words: ['wood', 'timber', 'woodcutter', 'lumber'], named: /(sandal|hard|sacred )?wood|timber|sawmill|sawn|carpent|lumber|forest|grove/ },
  { words: ['leather', 'tanner'], named: /leather|tann|hide|cobbler|saddle|fur/ },
  { words: ['furs', 'hunter', 'hunting', 'trapper'], named: /furs?\b|furrier|pelt|hunt(er|ing)|wildfowl|game\b|trapp|animal hide|raw hide/ },
  // the crafts
  { words: ['tailor', 'clothes', 'dress', 'buy clothes', 'cloak'], named: /tailor|cloth|garment|weav|livery|dress|market/ },
  { words: ['cobbler', 'shoes', 'boots', 'shoemaker'], named: /cobbler|boot|shoe|footwear|sandal|leather|tann/ },
  { words: ['carpenter', 'furniture', 'joiner'], named: /carpent|furniture|wood(carv|work)|sawm|sawyer/ },
  { words: ['builder', 'mason', 'build a house'], named: /build|construct|carpent|quarry|brick|stone|mason|repair/ },
  { words: ['potter', 'pottery', 'pots'], named: /potter|clay|ceramic|tile/ },
  { words: ['glass', 'mirror', 'windows'], named: /glass|lens|window|mirror/ },
  { words: ['rope'], named: /rope|cordage|equipment|rigging/ },
  { words: ['candle', 'candles', 'lantern'], named: /candle|chandler|tallow|beeswax/ },
  { words: ['barrel', 'cooper'], named: /barrel (mak|stave)|cooper|cask|container/ },
  { words: ['repair', 'mend', 'fix', 'craftsman'], named: /repair|mend|(black|gold|metal)?smith|carpent|tailor|cobbler|craft guild|artisan|weav|potter/ },
  { words: ['equipment', 'gear', 'tools'], named: /equipment|outfit|dungeon delving|tool|market|(black|gold|metal)?smith|carpent|\binns?\b|weapon|repair|adventurers/ },
  { words: ['supplies', 'provisions', 'where can we buy supplies'], named: /waystation|general trade|equipment|outfit|dungeon delving|tool|provision|market|(black|gold|metal)?smith|baker|butcher|bread|produce|\binns?\b|suppl|farm|grain|mill\b|herb|honey|livestock|repair|weapon|root cellar/ },
  // horses, roads and water
  { words: ['stable', 'stables', 'horse', 'horses', 'buy a horse', 'where can we stable our horses', 'mount', 'saddle'], named: HORSE },
  { words: ['cart', 'wagon', 'carriage', 'coach'], named: /cart\b|wagon|carriage|carrier|coach|driver|freight|post relay/ },
  { words: ['caravan', 'travel', 'passage'], named: /caravan|passenger|passage|carriage|coach|waystation|ferry|dock|port\b|escort|route|travel|stabl|carrier|post relay|\binns?\b|teleport|planar transit/ },
  { words: ['guide', 'tracker', 'scout'], named: /guid|hunt(er|ing)|warden's lodge|wildern|scout|track|route|cartograph|druid|charter hall|adventurer/ },
  { words: ['letter', 'messenger', 'post', 'send a message', 'courier'], named: /letter|post|messag|courier|parcel|crier|scribe|carrier|caravan/ },
  { words: ['ship', 'boat', 'dock', 'docks', 'harbour', 'port', 'sailor'], named: SHIP },
  { words: ['ferry', 'bridge', 'cross the river', 'ferryman'], named: /ferry|bridge|cross|toll-keeper/ },
  { words: ['shipwright', 'shipyard'], named: /ship|boat|dry dock|barge/ },
  { words: ['well', 'water', 'fountain'], named: /water|well\b|aqueduct|cistern|spring|ferry|river/ },
  { words: ['sewer', 'sewers', 'tunnels', 'catacombs'], named: /sewage|drain|undercity|underground city|charnel|wastewater|ruins/ },
  { words: ['map', 'maps', 'cartographer'], named: /map|cartograph|survey|charts?\b|scribe|route/ },
  // learning and play
  { words: ['library', 'books', 'book', 'research'], named: /librar|book|college|academy|sage|chronicl|research|monast|archiv|rare text|printing|scribe|scroll|copy|bard|advanced scribing|house of knowledge|scholar|document read/ },
  { words: ['sage', 'scholar', 'lore', 'wise man'], named: /sage|scholar|librar|college|academy|chronicl|lore|elder|expert|knowledge|monast|archiv|books?\b|educat|tutor|research|consultation|history|school/ },
  { words: ['school', 'teacher', 'university', 'train', 'training'], named: new RegExp(`${LEARN.source}|barracks|veteran|gladiat|mage|(hedge )?wizard|beast|militia|(houses? of )?worship`) },
  { words: ['learn magic'], named: MAGE },
  { words: ['scribe', 'forger', 'write a letter', 'notary', 'clerk'], named: SCRIBE },
  { words: ['forged papers'], named: /(village )?scribe|scriven|notary|forged|papers|copyist|legitimate cover/ },
  { words: ['bard', 'minstrel', 'music', 'musician', 'singer', 'song'], named: PLAY },
  { words: ['theatre', 'actor', 'play', 'show', 'jester', 'circus'], named: new RegExp(`${PLAY.source}|costume|illusion|inns?\\b|wine houses?`) },
  { words: ['entertainment'], named: new RegExp(`${PLAY.source}|costume|illusion|inns?\\b|wine houses?|feast|procession|fair`) },
  { words: ['gamble', 'gambling', 'where can we gamble', 'dice', 'cards', 'casino', 'bet'], named: GAMBLE },
  { words: ['arena', 'gladiator', 'fighting pit', 'fight'], named: /arena|colosseum|gladiat|fighting|pit\b|pits\b|lanista|combat/ },
  { words: ['festival', 'festivals', 'feast', 'feasts', 'holiday', 'celebration', 'fair', 'tradition', 'traditions'], named: /tradition|(annual )?fairs?\b|festival|feast|vigil|procession|offering|contest/ },
  // work and danger
  { words: ['work', 'job', 'jobs', 'quest', 'quests', 'hire', 'looking for work', 'adventure'], named: new RegExp(`${WORK.source}|plot hook|adventur|charter master|ruins|monster response|public works`) },
  { words: ['adventurers', 'adventurers guild', 'bounty', 'bounty board'], named: /adventurer|hiring hall|charter (hall|master)|contract board|bount|hireling|plot hook|monster response/ },
  { words: ['monster', 'monsters', 'monster hunter'], named: /monster|beast|charter (hall|master)|adventurer|hunter|dragon|warden/ },
  { words: ['dungeon', 'ruins', 'treasure'], named: /ruin|dungeon|treasure|artefact|charter (hall|master)|adventurers/ },
  { words: ['rumour', 'rumours', 'rumors', 'gossip', 'news', 'what are people saying', 'hear any rumours', 'secret', 'secrets'], named: SECRET, text: /\bsecret|gossip|\bsaying/ },
  { words: ['spy', 'spies', 'information', 'informant'], named: SECRET, text: /\bsp(y|ies)\b|inform(ation|ant)/ },
  { words: ['trouble', 'problem', 'danger', 'crisis'], named: /(the )?crisis|tension|conflict|histor\w* of|crime wave|monster response|trouble/, text: /trouble|problem|danger/ },
  // people's ties
  { words: ['married', 'wife', 'husband', 'spouse', 'marriage', 'who is married'], named: /family complication|marriage/, text: /\bmarr(y|ied|iage)|\bwi(fe|ves)|husband|spouse|wedding/ },
  { words: ['brother', 'sister', 'family', 'cousin', 'son', 'daughter', 'father', 'mother'], named: /family complication|family|\bson\b|daughter/, text: /family|brother|sister|cousin|\bson\b|daughter|father|mother/ },
  { words: ['lover', 'lovers', 'affair', 'in love'], named: /secret between|family complication/, text: /lover|sweetheart|\blove|affair/ },
  { words: ['friend', 'friends', 'ally', 'allies', 'who are his friends'], named: /respect|acquaintance|trusted counsel|allegiance|alliance|calling|ally|allied/, text: /friend|\bally\b|\ballies/ },
  { words: ['enemy', 'enemies', 'rival', 'rivals', 'feud', 'grudge', 'who hates him'], named: /rival|unresolved|suppression|conflict|leverage|held over|hostile|enem/, text: /rival|enem|feud|grudge|\bhate/ },
  { words: ['owes', 'debt', 'who owes money', 'debts', 'in debt', 'owe'], named: /debt|money on account|creditor/, text: /\bow(e|es|ed|ing)\b|debt/ },
  { words: ['mentor', 'apprentice'], named: /mentor|apprentice/, text: /apprentice|mentor/ },
  { words: ['partner', 'partnership'], named: /partnership|alliance|corrupt arrangement|allegiance/, text: /partner/ },
  { words: ['patron'], named: /patron|money on account/, text: /patron/ },
  { words: ['traitor', 'betray'], named: /betray|infiltrat|secret between/, text: /betray|trait/ },
  // the land and its past
  { words: ['farm', 'farmer', 'farms', 'crops', 'harvest'], named: LAND, text: /harvest/ },
  { words: ['mine', 'miner', 'mines', 'mining'], named: /\bmines?\b|ore\b|quarry|(peat|gemstone|ore) deposit|vein|smelt|miner|raw extraction/ },
  { words: ['forest', 'grove'], named: /wood|forest|grove|hunting|druid|timber|foraging/ },
  { words: ['sheep'], named: /shepherd|livestock|graz|wool|pasture|sheep/ },
  { words: ['cattle', 'cows'], named: /livestock|graz|dairy|pasture|cattle|cow\b|shepherd/ },
  { words: ['history', 'founder', 'founding', 'founded'], named: /history|found(ed|er|ing)\b|chronicl|archiv|sage/, text: /found(ed|er|ing)\b/ },
  { words: ['war'], named: /war\b|wartime|(under )?siege|(under )?occupation|(standing )?forces|mercenar|garrison|household levy|militia|rebellion|uprising/, text: /\bwars?\b/ },
  { words: ['plague'], named: /plague|sickness|disease|quarantine|hospital\b|healer/, text: /plague|sickness/ },
  { words: ['famine'], named: /famine|scarcity|shortage/, text: /famine/ },
]);
