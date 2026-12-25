/**
 * data/riteLines.js: THE LINES THAT SPEAK OF GRAVES, AS THEY ARE SAID WHERE THE DEAD ARE BURNED. A line drawn for any place says "a burial" or "a
 * grave", and a place whose own house for the dead is a cremation ground has neither (`display/churchLinesElsewhere.js :: burnsItsDead`).
 * Each row is a phrase as its writer stores it and the same thing said for the pyre. The whole lines stand first, the single words after them:
 * a burial is a funeral anywhere, a burial ground is a burning ground, and a register of burials is one of the dead.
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
  [/\bSomeone keeps leaving names on the grave of a nameless person they buried, a different one each time\./g, 'Someone keeps leaving names at the stone of a nameless person they burned, a different one each time.'],
  [/\bevery week on a grave they tend\b/g, 'every week at a memorial stone they tend'],
  [/\bsomething that was buried with a member of their family\b/g, 'something that was laid on the pyre with a member of their family'],
  [/\bSomeone was buried here last season whom people call only\b/g, 'Someone was burned here last season whom people call only'],
  [/\bSomeone has moved a grave marker a few paces and dug where it stood\./g, 'Someone has moved a memorial stone a few paces and dug where it stood.'],
  [/\bwants to bury their dead in the grove\b/g, 'wants to burn their dead in the grove'],
  [/\bbury them with dignity\b/g, 'see them off with dignity'],
  // secrets
  [/\bDigs up the newly buried for what was buried with them\b/g, 'Robs the dead of what was to be burned with them'],
  [/\bThe last grave had more kin than they thought\b/g, 'The last one had more kin than they thought'],
  [/\bRaised something from a grave, once, and could not put it back\b/g, 'Raised something from its ashes, once, and could not put it back'],
  [/\bRaises the dead from their graves without asking the families\b/g, 'Raises the dead before they reach the pyre, without asking the families'],
  [/\bThe father visits the grave every week\b/g, 'The father visits the stone every week'],
  [/\bMade a coffin too short for a man and folded his legs to fit, and told no one\b/g, 'Made a bier too short for a man and folded his legs to fit, and told no one'],
  [/\bThe man's family is planning to move the body\b/g, 'The man\'s family has begun to ask who saw him laid out'],
  // quarrels
  [/\bThe grave of one founder has been defaced\b/g, 'The memorial stone of one founder has been defaced'],
  [/\bA grave opened for a new burial was already occupied\. Somebody sold the plot twice\./g, 'Two families came to set a stone in the same place. Somebody sold it twice.'],
  // the way in
  [/\bdead were buried, and people walk around it\b/g, 'dead were burned, and people walk around it'],
  [/\bFresh earth marks a row of graves at the edge of (.+?), all dug in the same week\. The people who dug them still glance at the treeline while they work\./g, 'Fresh ash marks a row of pyres at the edge of $1, all built in the same week. The people who built them still glance at the treeline while they work.'],
  [/\bRecent graves lie along the road to (.+?) in neat rows, unmarked but tended\./g, 'New memorial stones stand along the road to $1 in neat rows, with no names on them but tended.'],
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
  [/\bis buried here\b/g, 'has her stone here'],
  [/\ba gravedigger\b/g, 'a keeper of the ground'],
  [/\bA gravedigger\b/g, 'A keeper of the ground'],
  // the houses for the dead as the church's twins word them (`display/institutionDescChurchTwins.js`), which are read before this
  [/\bEach congregation keeps its own burial ground, and one that has filled its ground buries beyond\b/g, 'Each congregation keeps its own burning ground, and one that has outgrown its ground burns beyond'],
  [/\bThe keeper of the grounds holds the register of who lies where\b/g, 'The keeper of the grounds holds the register of who was burned and when'],
  // the same houses in the catalogue's own words, where a place has another size than the line was written for
  [/\bThe sexton holds the register of who lies where\b/g, 'The keeper of the ground holds the register of who was burned and when'],
  [/\band burial out beyond the houses where a ground has filled\. The sexton's register of who lies where\b/g, 'and pyres out beyond the houses where a ground has filled. The keeper\'s register of who was burned and when'],
  [/\band burial out beyond the houses where a ground has filled\. The grounds keeper's register of who lies where\b/g, 'and pyres out beyond the houses where a ground has filled. The grounds keeper\'s register of who was burned and when'],
  [/\bEach congregation buries its own, and the keeper of the grounds keeps the roll of who lies where\./g, 'Each congregation burns its own, and the keeper of the grounds keeps the roll of the dead.'],
  [/\bEach congregation buries its own, and the keeper of the grounds keeps\b/g, 'Each congregation burns its own, and the keeper of the grounds keeps'],
  [/\bGuilds buy plots together so their members lie among their trade\./g, 'Guilds buy memorial places together so their members are remembered among their trade.'],
  [/\bHallowed ground at the (?:village|settlement)'s edge\./g, 'Hallowed burning ground at the edge of the houses.'],
  [/\bConsecrated earth set apart for the dead\./g, 'Consecrated earth about the pyre-place.'],
  // the words alone
  [/\bburial registers?\b/g, 'register of the dead'],
  [/\bburial ground(s?)\b/g, 'burning ground$1'],
  [/\bBurial ground(s?)\b/g, 'Burning ground$1'],
  [/\bburials\b/g, 'funerals'],
  [/\bBurials\b/g, 'Funerals'],
  [/\bburial (?!roads?\b|places?\b)/g, 'funeral '],
  [/\bburial(?=[.,;:?!]|$)/g, 'funeral'],
]));
