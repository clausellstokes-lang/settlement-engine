/**
 * data/riteLines.js: THE LINES THAT SPEAK OF GRAVES, AS THEY ARE SAID WHERE THE DEAD ARE BURNED. A line drawn for any place says "a burial" or "a
 * grave", and a place whose own house for the dead is a cremation ground has neither (`display/churchLinesElsewhere.js :: burnsItsDead`).
 * Each row is a phrase as its writer stores it, letter for letter one of the lists' own, and the same thing said for the pyre. NO ROW IS A WORD
 * ALONE: a maker may type "a burial" on any page, and what they typed is no line of a list. A short line is a row from its first letter to its last.
 *
 * READ AT PRINT, through the one door of the culture's words (`churchLineShown`), so every page, the print and the exports say it alike and a
 * settlement saved before is said right with its record unchanged. A line the maker wrote is never touched. What is buried and is no
 * person (a hoard, a quarrel, a keepsake) is no row's. Pure data, no logic.
 * @enforced-by tests/domain/coherence/round1VoicesRite.test.js
 */

/** @type {ReadonlyArray<readonly [RegExp, string]>} */
export const RITE_LINES = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  // what comes to a person's door
  [/\bif they will bury someone the faith forbids burying\b/g, 'if they will give the last rites to someone the faith refuses them'],
  [/\bSomeone opened a grave in their keeping and closed it again with great care\. Nothing seems to be missing\./g, 'Someone lifted a memorial stone in their keeping and set it back with great care. Nothing seems to be missing.'],
  [/\bSomeone keeps leaving names on the grave of a nameless person they buried, a different one each time\./g, 'Someone keeps leaving names at the stone of a nameless person whose funeral they held, a different one each time.'],
  [/\bevery week on a grave they tend\b/g, 'every week at a memorial stone they tend'],
  [/\bsomething that was buried with a member of their family\b/g, 'something that was laid on the pyre with a member of their family'],
  [/^Someone was buried here last season whom people call only 'the traveller'\.$/g, 'There was a funeral here last season for someone people call only \'the traveller\'.'],
  [/\bSomeone has moved a grave marker a few paces and dug where it stood\./g, 'Someone has moved a memorial stone a few paces and dug where it stood.'],
  [/\bwants to bury their dead in the grove\b/g, 'wants to burn their dead in the grove'],
  [/\bfeed them, marry them, bury them with dignity\b/g, 'feed them, marry them, give their dead a decent funeral'],
  [/\bGo on marrying, burying and comforting their flock, seat or no seat\./g, 'Go on holding weddings and funerals, and comforting their flock, seat or no seat.'],
  [/\bSee to every naming, wedding and burial, and stay out of the seat's quarrels\./g, 'See to every naming, wedding and funeral, and stay out of the seat\'s quarrels.'],
  // secrets
  [/\bDigs up the newly buried for what was buried with them\b/g, 'Robs the dead of what was to be burned with them'],
  [/\bThe last grave had more kin than they thought\b/g, 'The last one had more kin than they thought'],
  [/\bRaised something from a grave, once, and could not put it back\b/g, 'Raised something from its ashes, once, and could not put it back'],
  [/\bRaises the dead from their graves without asking the families\b/g, 'Raises the dead before they reach the pyre, without asking the families'],
  [/\bThe father visits the grave every week\b/g, 'The father visits the stone every week'],
  [/\bMade a coffin too short for a man and folded his legs to fit, and told no one\b/g, 'Sold a man\'s family green wood for his pyre at the price of dry, and told no one'],
  [/\bThe man's family is planning to move the body\b/g, 'The man\'s family has begun to ask why the pyre was so slow to catch'],
  // quarrels
  [/\bThe grave of one founder has been defaced\b/g, 'The memorial stone of one founder has been defaced'],
  [/\bA grave opened for a new burial was already occupied\. Somebody sold the plot twice\./g, 'Two families came to set a stone in the same place. Somebody sold it twice.'],
  // the way in
  [/\bdead were buried, and people walk around it\b/g, 'dead were burned, and people walk around it'],
  [/\bFresh earth marks a row of graves at the edge of (.+?), all dug in the same week\. The people who dug them still glance at the treeline while they work\./g, 'Fresh ash marks a row of pyres at the edge of $1, all built in the same week. The people who built them still glance at the treeline while they work.'],
  [/\bRecent graves lie along the road to (.+?) in neat rows, unmarked but tended\./g, 'New memorial stones stand along the road to $1 in neat rows. They have no names on them, but somebody tends them.'],
  [/\bThe dead of (.+?) are buried in two rows now, the old faith's and the new\. Whoever digs the graves digs both, and is careful not to say which they prefer\./g, 'The dead of $1 are burned on two grounds now, the old faith\'s and the new. Whoever builds the pyres builds both, and is careful not to say which they prefer.'],
  // the count of the living and the dead
  [/\bThe burial ground at (.+?) filled up in the hungry months\b/g, 'The pyres at $1 burned day after day in the hungry months'],
  [/\bMore were buried here in (.+?) than born\b/g, 'More died here in $1 than were born'],
  [/\bmore people have been born here than buried\b/g, 'more people have been born here than have died'],
  [/\bmore children are born here than people are buried\b/g, 'more children are born here than people die'],
  [/\bmore cradles than graves\b/g, 'more cradles than pyres'],
  [/\b([Mm])ore are buried here than born\b/g, '$1ore die here than are born'],
  [/\bmore of its people are buried than born\b/g, 'more of its people die than are born'],
  [/\bmedicine and graves cost\b/g, 'medicine and firewood for the pyres cost'],
  [/\bone bad sickness and the (\w+) will bury many\b/g, 'one bad sickness and the $1 will lose many'],
  [/\bin who is buried where\b/g, 'in whose stone stands where'],
  [/\bis counted in graves a season later\b/g, 'is counted in pyres a season later'],
  // a quote on a card
  [/\bI stand at the grave myself\b/g, 'I stand at the pyre myself'],
  [/^My grandmother's grandmother is buried here\.$/g, 'My grandmother\'s grandmother has her stone here.'],
  [/^A lot of families can't pay for a burial\.$/g, 'A lot of families can\'t pay for a funeral.'],
  [/^Another burial this week\.$/g, 'Another funeral this week.'],
  [/^I've been to enough burials\.$/g, 'I\'ve been to enough funerals.'],
  [/^I went to work the day after the burial\.$/g, 'I went to work the day after the funeral.'],
  [/^a gravedigger$/g, 'a keeper of the ground'],
  [/^A gravedigger$/g, 'A keeper of the ground'],
  // the houses for the dead as the church's twins word them (`display/institutionDescChurchTwins.js`), which are read before this
  [/\bEach congregation keeps its own burial ground, and one that has filled its ground buries beyond\b/g, 'Each congregation keeps its own burning ground, and one that has outgrown its ground burns beyond'],
  [/\bThe keeper of the grounds holds the register of who lies where\b/g, 'The keeper of the grounds holds the register of who was burned and when'],
  // the same houses in the catalogue's own words, where a place has another size than the line was written for
  [/\bThe sexton holds the register of who lies where\b/g, 'The keeper of the ground holds the register of who was burned and when'],
  [/\band burial out beyond the houses where a ground has filled\. The sexton's register of who lies where\b/g, 'and pyres out beyond the houses where a ground has filled. The keeper\'s register of who was burned and when'],
  [/\band burial out beyond the houses where a ground has filled\. The grounds keeper's register of who lies where\b/g, 'and pyres out beyond the houses where a ground has filled. The grounds keeper\'s register of who was burned and when'],
  [/\bEach congregation buries its own, and the keeper of the grounds keeps the roll of who lies where\./g, 'Each congregation burns its own dead, and the keeper of the grounds keeps the roll.'],
  [/\bEach congregation buries its own, and the keeper of the grounds keeps\b/g, 'Each congregation burns its own dead, and the keeper of the grounds keeps'],
  [/\bGuilds buy plots together so their members lie among their trade\./g, 'Guilds buy memorial places together so their members are remembered among their trade.'],
  [/\bHallowed ground at the (?:village|settlement)'s edge\./g, 'Hallowed burning ground at the edge of the houses.'],
  [/\bConsecrated earth set apart for the dead\./g, 'Consecrated earth about the pyre-place.'],
  // a power, a people, a page: the lists' other lines that say it in a word
  [/\bthe burial register gives\b/g, 'the register of the dead gives'],
  [/\bfollows the empty granary: the burials rise\b/g, 'follows the empty granary: the funerals rise'],
  [/\bThe burial register at\b/g, 'The register of the dead at'],
  [/irths and burials run about even\b/g, 'irths and funerals run about even'],
  [/irths and burials run level here\b/g, 'irths and funerals run level here'],
  [/\bthe feasts, the burials and the hours of work\b/g, 'the feasts, the funerals and the hours of work'],
  [/\bthe oath and the burial rite\b/g, 'the oath and the funeral rite'],
  [/\bBurials do not wait for a priest\b/g, 'Funerals do not wait for a priest'],
  [/\bthe burial itself does not wait for one\b/g, 'the funeral itself does not wait for one'],
  [/\bthe masons who work the burial ground\b/g, 'the masons who work the burning ground'],
  [/\bThey have been asked to speak at a burial for someone\b/g, 'They have been asked to speak at a funeral for someone'],
  [/\bthe feast days and the burials\b/g, 'the feast days and the funerals'],
  [/\bweddings, feast days and burials\b/g, 'weddings, feast days and funerals'],
  [/\bthe births, the marriages and the burials\b/g, 'the births, the marriages and the funerals'],
  [/\bFew people keep the rites beyond weddings and burials\b/g, 'Few people keep the rites beyond weddings and funerals'],
  [/\bseldom, beyond weddings and burials\b/g, 'seldom, beyond weddings and funerals'],
  [/\bthose awaiting rites and burials\b/g, 'those awaiting rites and funerals'],
  [/\bfees for burials and sacraments\b/g, 'fees for funerals and sacraments'],
  [/\bwhich endowments, burial rights and festival days\b/g, 'which endowments, funeral rights and festival days'],
  [/\bmedicine and burials cost whatever\b/g, 'medicine and funerals cost whatever'],
  [/\bmedicines, protective herbs and burials\b/g, 'medicines, protective herbs and funerals'],
  [/\bwhose word settles a burial, an oath\b/g, 'whose word settles a funeral, an oath'],
  [/\bdemands extra hands for care and burial\b/g, 'demands extra hands for care and funerals'],
  [/\bblessings have prices now, burials come cheap\b/g, 'blessings have prices now, funerals come cheap'],
  [/\bpaid for a wedding or a burial while the tithe box\b/g, 'paid for a wedding or a funeral while the tithe box'],
  [/\bBurials are held in secret, so that the dead\b/g, 'Funerals are held in secret, so that the dead'],
  [/\bTrouble is likeliest at the burials\b/g, 'Trouble is likeliest at the funerals'],
  [/\bThe burial ground will have to be made larger\b/g, 'The burning ground will have to be made larger'],
  [/\bpay for singing at a burial do it themselves\b/g, 'pay for singing at a funeral do it themselves'],
  [/\bBirths, weddings and burials each have their price\b/g, 'Births, weddings and funerals each have their price'],
  [/\bbegun to hold weddings and burials, though nobody\b/g, 'begun to hold weddings and funerals, though nobody'],
  [/\bwas brought up at a burial, loudly\b/g, 'was brought up at a funeral, loudly'],
  [/\bA burial was stopped halfway while two sets of mourners\b/g, 'A funeral was stopped halfway while two sets of mourners'],
  [/\bwhose words are to be said at a burial, and try\b/g, 'whose words are to be said at a funeral, and try'],
  [/\bpaid for a burial when\b/g, 'paid for a funeral when'],
  // a quarrel over it, in a sentence of the page of hooks or of the powers
  [/\ba burial ground that is nearly full\b/g, 'who may use the burning ground'],
  // whole lines, and a house for the dead named by itself
  [/^Even a burial needs a truce here now, and the last truce was broken before the grave was filled\.$/g, 'Even a funeral needs a truce here now, and the last truce was broken before the pyre had burned down.'],
  [/^A burial ground that is nearly full$/g, 'Who may use the burning ground'],
  [/^(the |The )?([Pp]arish )?burial ground(s?)$/g, '$1$2burning ground$3'],
  [/^Burial ground(s?)$/g, 'Burning ground$1'],
]));
