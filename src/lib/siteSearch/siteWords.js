/**
 * lib/siteSearch/siteWords.js: THE EVERYDAY WORDS of the site's search. People do not know the site's own words, so a row says
 * what they type and what answers it. This is the one table of them; no page prints it.
 *
 * SITE_WORDS: what is typed, and the addresses that answer, the best first. An address stands for the part of the search that
 * opens there, so a row whose answer a switch hides finds nothing until the switch opens (tests/lib/siteSearchProof.test.js
 * holds every address to a part that exists).
 * COMPENDIUM_WORDS: what is typed, and the words of the Compendium to look for in its place.
 *
 * A row is typed in small letters, with no accent and no apostrophe (lib/siteSearch/siteMatch.js reads both sides so). The small
 * words ("my", "how do I") are left out: the search leaves them out of what is typed too. Plurals and slips need no row.
 */

/** @param {string[]} typed @param {string[]} to */
const row = (typed, to) => Object.freeze({ typed: Object.freeze(typed), to: Object.freeze(to) });

const GUIDE = '/about/guide';
const part = (/** @type {string} */ id) => `/account?section=${id}`;

export const SITE_WORDS = Object.freeze([
  // Money
  row(['refund', 'money back', 'charged twice', 'wrong charge', 'overcharged', 'chargeback'], ['/terms#terms-refunds']),
  row(['cancel', 'cancel plan', 'cancel subscription', 'unsubscribe', 'stop paying', 'end subscription', 'downgrade', 'billing', 'credit card', 'change card', 'renewal'],
    [part('subscription'), `${GUIDE}#account-subscription`, '/terms#terms-cancel']),
  row(['price', 'cost', 'how much', 'how much does it cost', 'fee', 'buy', 'pay', 'upgrade', 'subscribe', 'premium', 'paid', 'free', 'free trial', 'plan', 'plans', 'money', 'tier', 'cartographer', 'wanderer', 'compare plans'],
    ['/pricing', '/terms#terms-billing']),
  row(['credit', 'credits', 'tokens', 'buy credits'], ['/pricing', part('subscription')]),
  row(['receipt', 'invoice', 'purchase history', 'my purchases', 'orders'], [part('subscription'), `${GUIDE}#account-subscription`]),
  row(['coupon', 'discount', 'promo code', 'voucher', 'redeem', 'gift code'], [`${GUIDE}#redeem-code`, '/pricing', part('subscription')]),
  row(['card details', 'stripe', 'payment', 'payment details'], ['/pricing', '/privacy#privacy-payments', part('subscription')]),
  row(['plan ended', 'plan expired', 'frozen', 'locked settlement', 'reactivate'], [`${GUIDE}#if-your-plan-ends`, '/privacy#privacy-lapse']),
  // The account
  row(['login', 'log in', 'signin', 'logon', 'log on', 'signing in', 'google', 'discord login'], ['/signin']),
  row(['signup', 'sign up', 'join', 'register', 'new account', 'make account', 'open account', 'registration'], ['/register', '/signin']),
  row(['forgot password', 'forgotten password', 'lost password', 'password reset', 'locked out', 'cant log in', 'cannot sign in'],
    ['/reset-password', part('security'), `${GUIDE}#recovery-questions`]),
  row(['password', 'change password', 'new password'], [part('security'), '/reset-password', `${GUIDE}#account-security`]),
  row(['logout', 'log out', 'sign out', 'signout'], ['/account', `${GUIDE}#faq`]),
  row(['delete account', 'close account', 'remove account', 'erase account', 'gdpr', 'erase data', 'right to be forgotten'],
    [part('data'), `${GUIDE}#delete-your-account`, '/privacy#privacy-deletion']),
  row(['username', 'user name', 'nickname', 'change name', 'avatar', 'profile picture', 'photo'], [part('profile'), `${GUIDE}#account-profile`]),
  row(['settings', 'options', 'configuration'], ['/account', part('preferences')]),
  row(['newsletter', 'email settings', 'notifications', 'stop emails', 'marketing emails'], [part('preferences'), `${GUIDE}#account-preferences`]),
  row(['stolen account', 'hacked', 'lost phone', 'two devices', 'signed in elsewhere', 'other device'], [part('security'), `${GUIDE}#account-security`]),
  row(['inbox', 'dm someone', 'chat', 'private message', 'message someone', 'write to someone'], [part('messages'), `${GUIDE}#send-a-private-message`]),
  row(['block someone', 'harassment', 'spam', 'abuse', 'bully', 'report someone'], [part('messages'), `${GUIDE}#who-can-write-to-you`, '/terms#terms-use']),
  row(['api key', 'own key', 'anthropic key'], [part('ai'), `${GUIDE}#account-ai-keys`]),
  // Help
  row(['bug', 'broken', 'error', 'crash', 'not working', 'problem', 'fault', 'glitch', 'something wrong', 'report bug'], ['/feedback', part('support')]),
  row(['contact', 'contact us', 'email us', 'help', 'helpdesk', 'customer service', 'question', 'feedback', 'complaint', 'complain', 'suggestion', 'ticket'],
    ['/feedback', part('support')]),
  row(['tutorial', 'how to', 'instructions', 'manual', 'getting started', 'getting start', 'start', 'beginner', 'walkthrough', 'help me start'], [`${GUIDE}`, `${GUIDE}#quick-start`]),
  row(['new features', 'coming soon', 'upcoming', 'whats next', 'updates', 'changelog', 'release date', 'future'], ['/roadmap']),
  // Making and changing a settlement
  row(['generate', 'generator', 'create', 'create town', 'new town', 'new settlement', 'make town', 'make village', 'make city', 'random town', 'town generator', 'city generator', 'build town'],
    ['/forge', `${GUIDE}#quick-start`]),
  row(['my towns', 'my settlements', 'saved', 'saves', 'my saves', 'my work', 'saved towns', 'collection'], ['/settlements', `${GUIDE}#keep-your-settlements`]),
  row(['undo', 'revert', 'go back', 'history of changes', 'restore', 'older version', 'previous version', 'backup version', 'snapshot'], [`${GUIDE}#take-back-a-change`]),
  row(['edit', 'rewrite', 'edit town', 'edit text', 'own words', 'rename', 'change text'], [`${GUIDE}#change-a-text`, `${GUIDE}#change-a-settlement`, `${GUIDE}#change-an-npc`]),
  row(['rename town', 'rename settlement', 'change town name', 'change settlement name', 'change npc name'], [`${GUIDE}#change-an-npc`]),
  row(['rename npc', 'edit npc', 'change npc', 'kill npc', 'delete npc', 'edit character', 'rename character'], [`${GUIDE}#change-an-npc`]),
  row(['add npc', 'add character', 'new npc', 'add person', 'add rumour'], [`${GUIDE}#add-an-npc`]),
  row(['add building', 'add shop', 'remove building', 'add institution', 'add tavern', 'add temple', 'change resources'], [`${GUIDE}#change-institutions-and-goods`, `${GUIDE}#force-or-exclude`]),
  row(['bigger town', 'change population', 'population', 'change size', 'change terrain', 'grow town'], [`${GUIDE}#change-the-size-or-land`]),
  row(['designer', 'builder', 'builder mode', 'advanced', 'customize', 'customise', 'custom town', 'choose size'], [`${GUIDE}#power-user`]),
  row(['delete town', 'delete settlement', 'remove settlement', 'throw away'], [`${GUIDE}#delete-a-settlement`, '/settlements']),
  row(['backup', 'back up', 'json', 'download data', 'export data', 'import data', 'keep copy'], [`${GUIDE}#keep-a-copy`, part('data'), '/privacy#privacy-export']),
  row(['homebrew', 'custom content', 'own gods', 'own items', 'modding'], ['/compendium/custom', '/roadmap#own-content']),
  row(['campaign', 'folder', 'group towns', 'organize', 'organise'], [`${GUIDE}#group-settlements`, `${GUIDE}#keep-your-settlements`]),
  // Sharing
  row(['players link', 'player link', 'private link', 'send players', 'show players', 'invite players', 'share', 'share link', 'share town', 'publish', 'link for players'],
    [`${GUIDE}#share-a-settlement`, `${GUIDE}#update-or-stop-sharing`]),
  row(['hide secret', 'hide', 'hidden', 'spoilers', 'secret', 'what players see', 'hide from players', 'reveal', 'player view'], [`${GUIDE}#choose-what-readers-see`, `${GUIDE}#share-a-settlement`]),
  row(['stop sharing', 'unshare', 'unpublish', 'take down', 'make private', 'broken link', 'new link'], [`${GUIDE}#update-or-stop-sharing`]),
  row(['community', 'other peoples towns', 'browse towns', 'examples', 'sample', 'shared towns', 'popular'], ['/gallery', `${GUIDE}#read-what-others-share`]),
  row(['like', 'comment', 'report comment'], [`${GUIDE}#read-what-others-share`]),
  // At the table
  row(['pdf', 'print', 'printable', 'download pdf'], [`${GUIDE}#export-a-pdf`, `${GUIDE}#at-the-table`, '/terms#terms-pdf']),
  row(['export', 'download'], [`${GUIDE}#export-a-pdf`, `${GUIDE}#at-the-table`, `${GUIDE}#keep-a-copy`, part('data')]),
  row(['ai', 'chatgpt', 'llm', 'artificial intelligence', 'machine learning', 'openai', 'anthropic', 'claude', 'is this ai', 'uses ai'],
    [`${GUIDE}#narrate-a-settlement`, `${GUIDE}#account-data`, '/privacy#privacy-ai', '/terms#terms-narration']),
  row(['narrate', 'narration', 'prose', 'read aloud', 'story'], [`${GUIDE}#narrate-a-settlement`, '/terms#terms-narration', `${GUIDE}#at-the-table`]),
  row(['session', 'game night', 'run session', 'prep', 'session prep', 'tonight', 'dm notes', 'notes'], [`${GUIDE}#at-the-table`]),
  row(['what do tabs mean', 'dossier', 'tabs', 'explain dossier', 'read dossier'], [`${GUIDE}#read-a-dossier`, `${GUIDE}#choose-a-page`]),
  row(['foundry', 'foundry vtt', 'vtt', 'roll20', 'dnd', 'd&d', 'dungeons and dragons', 'pathfinder', '5e', 'rpg', 'which system'], ['/about/what-this-is#what-this-is']),
  row(['world anvil', 'kanka', 'worldographer', 'obsidian', 'alternative', 'versus', 'other tools', 'competitors'], ['/about/what-this-is#how-we-compare']),
  row(['who made this', 'creator', 'author', 'developer', 'team', 'company', 'maker', 'first chancellor'], ['/about/what-this-is#who-we-are']),
  row(['map', 'world map', 'world', 'simulation', 'time passes', 'living world', 'advance time', 'wars', 'neighbour towns'], ['/realm', '/about/what-this-is#when-time-passes', '/roadmap#world-map']),
  row(['phone', 'mobile', 'tablet', 'app', 'ipad', 'iphone', 'android'], [GUIDE, `${GUIDE}#quick-start`]),
  row(['founder', 'founders', 'lifetime', 'chair', 'lifetime deal'], ['/founders', '/terms#terms-founder']),
  row(['wiki', 'encyclopedia', 'encyclopaedia', 'reference', 'glossary', 'rules', 'lore', 'dictionary'], ['/compendium', `${GUIDE}#reference`]),
  // The papers
  row(['cookie', 'cookies', 'local storage'], ['/privacy#privacy-cookies']),
  row(['tracking', 'analytics', 'do not track', 'opt out', 'telemetry', 'consent'], ['/privacy#privacy-consent', '/privacy#privacy-usage', part('data')]),
  row(['sell my data', 'personal data', 'my data', 'third parties', 'data protection'], ['/privacy#privacy-never', '/privacy#privacy-services', '/privacy']),
  row(['copyright', 'licence', 'license', 'commercial use', 'who owns', 'ownership', 'use in my book', 'intellectual property'], ['/terms#terms-content']),
  row(['tos', 'legal', 'terms and conditions', 'agreement'], ['/terms', '/privacy']),
  row(['banned', 'not allowed', 'forbidden content', 'scraping'], ['/terms#terms-use']),
]);

export const COMPENDIUM_WORDS = Object.freeze([
  row(['pub', 'bar', 'saloon', 'beer'], ['alehouse', 'tavern', 'brewer']),
  row(['hotel', 'lodging', 'hostel'], ['inn', 'coaching inn']),
  row(['jail', 'gaol', 'dungeon', 'lockup'], ['prison']),
  row(['doctor', 'physician', 'medic', 'clinic'], ['healer', 'hospital', 'apothecary']),
  row(['pharmacy', 'chemist', 'drugs', 'potion', 'potions'], ['apothecary', 'alchemist']),
  row(['bank', 'loan', 'moneylender'], ['banking', 'money changers', 'pawnbroker']),
  row(['police', 'guard', 'guards', 'sheriff', 'constable'], ['watch', 'garrison', 'militia']),
  row(['army', 'soldier', 'soldiers', 'troops'], ['garrison', 'barracks', 'mercenary']),
  row(['church', 'chapel', 'cathedral'], ['house of worship', 'temple', 'shrine']),
  row(['cult', 'cultist', 'cultists', 'sect'], ['cult', 'forbidden patron', 'heresy suppression']),
  row(['god', 'gods', 'deity', 'pantheon', 'faith'], ['rank', 'religion']),
  row(['wizard', 'mage', 'sorcerer', 'spell', 'spells'], ['wizard', 'mages guild', 'magic level']),
  row(['thief', 'thieves', 'burglar', 'robber', 'criminal'], ['thieves guild', 'organized crime', 'fence']),
  row(['mafia', 'gang', 'crime boss'], ['organized crime', 'street gang']),
  row(['assassin', 'hitman', 'murder'], ['assassins guild', 'contract killer']),
  row(['slave', 'slavery'], ['slave revolt', 'slave market']),
  row(['shop', 'shops', 'store', 'stores', 'market', 'markets'], ['market', 'shop']),
  row(['smith', 'weapon', 'weapons', 'armour', 'armor', 'armory'], ['blacksmith', 'metalworkers']),
  row(['king', 'queen', 'ruler', 'lord', 'monarch'], ['royal seat', 'nobility', 'ruling authority']),
  row(['government', 'council', 'mayor', 'politics'], ['town council', 'mayor and council', 'governments']),
  row(['war', 'battle', 'invasion'], ['wartime', 'under siege', 'under occupation']),
  row(['plague', 'disease', 'sickness', 'illness', 'epidemic', 'pandemic'], ['disease outbreak', 'health']),
  row(['hunger', 'starvation', 'starving'], ['famine', 'food security']),
  row(['food'], ['food security', 'famine']),
  row(['refugee', 'refugees'], ['mass migration']),
  row(['rebellion', 'uprising', 'riot', 'revolution'], ['insurgency', 'slave revolt']),
  row(['monster', 'monsters', 'creature', 'dragon'], ['beast and raider threat', 'dragon resident', 'monster hunters lodge']),
  row(['disaster', 'natural disaster', 'volcano'], ['calamity', 'great flood', 'great quake']),
  row(['earthquake'], ['great quake', 'calamity']),
  row(['boat', 'ship', 'ships', 'harbor'], ['shipyard', 'harbour', 'docks and wharves']),
  row(['school', 'university', 'college'], ['academy', 'bardic college']),
  row(['library', 'books'], ['great library']),
  row(['graveyard', 'cemetery', 'tomb'], ['graveyard', 'burial ground', 'cemeteries']),
  row(['casino', 'gambling', 'dice'], ['gambling den', 'gambling halls']),
  row(['theater', 'theatre', 'music', 'bard'], ['theatres', 'bardic college', 'village musician']),
  row(['thorp'], ['thorpe']),
  row(['settlement size', 'size'], ['size', 'thorpe', 'village', 'city']),
  row(['poverty', 'wealth', 'rich', 'poor', 'gold'], ['prosperity', 'wealthy', 'poor']),
  row(['culture', 'cultures', 'names'], ['inspired']),
  row(['adventurer', 'adventurers', 'quest', 'quests'], ['adventurers']),
]);
