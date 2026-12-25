/**
 * scripts/close/oldRedsLists.data.mjs: WHY each file of the tuning inventory grew, for the rows its door asks for.
 * Read by scripts/close/oldRedsLists.mjs (`growth`). The number of sites is never written here: it is measured at the close.
 * One row: [population, file, the commit that brought it in, the cause].
 */
const NAMED = 'unregisteredNamed', BARE = 'bareDecimals';
const NO_WEIGHT = 'A length of a page or a list, no weight of the forge; the name earns its register row when the owner signs the estate.';
const A_WEIGHT = 'Named where it is read, instead of a bare figure; the name earns its register row when the owner signs the estate.';

export const GROWTH = Object.freeze([
  [NAMED, 'src/domain/changeLog/compareReadings.js', '40e1dbb21c8cec3f5941765a648be866372101c4', `The Chronicle lays two readings of a dossier side by side: how many words of a line make its name, its opening and its shown value (ITEM_MOST, NAME_WORDS, OPENING, SHORT, VALUE_MOST, TEXT_WORDS). ${NO_WEIGHT}`],
  [NAMED, 'src/domain/changeLog/tidyThings.js', '247bf2db8232798a626eda74ee2124a89dadc8cb', `NAME_MOST, the longest name a change of the Chronicle carries. ${NO_WEIGHT}`],
  [NAMED, 'src/domain/dailyLife.js', '7277e8227d487e0fe253ef1e658bdb71d103c273', `PLENTY_FROM, the food surplus from which Daily life speaks of plenty, so that it agrees with the Economics page. ${A_WEIGHT}`],
  [NAMED, 'src/domain/display/priceMoves.js', 'a1f449e8c25aacf7c68179845b8a48f0f3ca3e06', `NAMES_TOLD, how many goods a line of What changes names. ${NO_WEIGHT}`],
  [NAMED, 'src/domain/display/supplyLack.js', 'cdd74740c55956a20f607952b718cfc5f7216ce8', `NOUNS_NAMED, how many missing goods a line on an institution's lack names. ${NO_WEIGHT}`],
  [NAMED, 'src/domain/facts/criminalStructureKey.js', '66bdd394d7f04028ab10d66e87d73d0f77688502', `DECIDES_FROM, the standing from which a criminal power counts as one that decides, so that crime is called organized only where somebody decides on it. ${A_WEIGHT}`],
  [NAMED, 'src/domain/magicProfile.js', '25762fa16f182be6b982cb464d9c559b8a57bd98', `FAITH_MAKES_THE_RULES, the priests' dial from which the Magic page says that the faith makes the rules. ${A_WEIGHT}`],
  [NAMED, 'src/domain/people/pointPeople.js', 'b6c7c1cf5d76fad971cdeba185570c16c61d89d1', `MINOR_PLACE, the rank of a place that is none of a power's first three, where the people who stand for it are put in order. ${A_WEIGHT}`],
  [NAMED, 'src/domain/search/searchGalleryWords.js', '063de83c7816ac2e6ffc07934a3b120d6e395b24', `The Gallery's search: GALLERY_WORDS_MOST, GALLERY_WORD_LENGTH and RELATED_MOST, how many words are read, how long, and how many related towns are shown. ${NO_WEIGHT}`],
  [NAMED, 'src/domain/search/searchIdeas.js', '063de83c7816ac2e6ffc07934a3b120d6e395b24', `The site's search by theme: LEAST, the least nearness that is shown, and ROWS, how many rows are asked. No figure of a settlement; the name earns its register row when the owner signs the estate.`],
  [NAMED, 'src/domain/search/searchList.js', '831c60ed9757682deb63d900a25d5e26f5721c51', `The one list search of the site: how near a row must stand to be shown under Related, and how many are shown (RELATED_SHOWN, LEAST, LEAST_OF_TWO, ENOUGH, SHARED, RELATED, LONGEST). No figure of a settlement; the names earn their register rows when the owner signs the estate.`],
  [NAMED, 'src/domain/state/healthWord.js', '758182b9556f8b18373f3554725fe62123f5f500', `The Library's word for a settlement's health follows a formula: its nine named weights (WEAKEST_SHARE to TOLL_AT_WORST) stand together where they are read, and only the word on the card reads them. The names earn their register rows when the owner signs the estate.`],
  [NAMED, 'src/domain/supply/crisisPrices.js', 'e6e0fc0b637621bc6df2ed8825e914ccf4b5ae53', `NAMES_TOLD, how many goods the Compendium's line on a crisis names. ${NO_WEIGHT}`],
  [NAMED, 'src/domain/townEdit/houseKept.js', '625a1c4eb4b1dde6077638601bae7a7d16cc0d90', `MOST, how many removed institutions a settlement keeps, so that one that is put back stands as it stood. A length of a record, no weight of the forge; the name earns its register row when the owner signs the estate.`],
  [NAMED, 'src/domain/townEdit/placeSettings.js', 'ba0c6a795fc80484c03438a76483ed442960a204', `EMBATTLED_FLOOR, the least a defence left low stands at under an embattled region, the forge's own figure (steps/resolveConfig.js). ${A_WEIGHT}`],
  [NAMED, 'src/generators/foodLand.js', '83840ab7b7c14b72aa8921d1d0bd429c80b7ca9d', `GRAIN_LAND, the weight of the grain land in the harvest beside GRAIN_LAND_PARTS: the harvest follows the grain land at every size. ${A_WEIGHT}`],
  [NAMED, 'src/generators/people/crisisWants.js', '98f7df3cd55e4e911162b06b3ecdbc1427ca69ce', `MOST_A_CRISIS, how many people of a settlement want something because of one crisis, at the most. ${A_WEIGHT}`],
  [NAMED, 'src/generators/power/churchCourtLine.js', '42af2fc9ea73687ca90479c74be5955d256391dc', `WEIGHT, the figure from which a church power may try a heresy in the line of a conflict. ${A_WEIGHT}`],
  [NAMED, 'src/generators/power/crisisBonds.js', '625a1c4eb4b1dde6077638601bae7a7d16cc0d90', `ROUNDED_AWAY, the difference in standing that is only rounding when a crisis is taken back and its bonds are undone. ${A_WEIGHT}`],
  [NAMED, 'src/generators/power/seatedRoster.js', '63a3c7d1b171f01c700f4c28eefb20eb4445a346', `A power's figure follows the institutions behind it: the pull of the houses is named where it is read. ${A_WEIGHT}`],
  [BARE, 'src/domain/changeLog/compareReadings.js', '247bf2db8232798a626eda74ee2124a89dadc8cb', 'The Chronicle tells each change once: the shares of equal words at which two lines are one line reworded. They compare two printed pages; no figure of a settlement and no draw reads them.'],
  [BARE, 'src/domain/search/searchIdeas.js', '063de83c7816ac2e6ffc07934a3b120d6e395b24', 'The site\'s search by theme: the shares by which a word stands near an idea. They order the rows of a search; no figure of a settlement and no draw reads them.'],
  [BARE, 'src/domain/search/searchList.js', '831c60ed9757682deb63d900a25d5e26f5721c51', 'The one list search of the site: the shares by which a row stands near what was asked. They order the rows of a search; no figure of a settlement and no draw reads them.'],
  [BARE, 'src/domain/state/healthWord.js', '758182b9556f8b18373f3554725fe62123f5f500', 'The Library\'s word for a settlement\'s health follows a formula: two shares inside it beside its nine named weights. Only the word on the card reads them, and no draw.'],
  [BARE, 'src/generators/computeActiveChains.js', 'c344c98df75e29e0fee45f0c7cb1ce28cf74a4a0', 'Economics, step 2 (the order of 2026-12-25): what only passes through is drawn on the settlement\'s own seed, at three chances that stand beside the draw.'],
  [BARE, 'src/generators/economy/foodBalance.js', '7277e8227d487e0fe253ef1e658bdb71d103c273', 'Raids cut the harvest and a year has one harvest luck: one more factor on the food that is grown, beside the ones that stood there.'],
  [BARE, 'src/generators/foodGenerator.js', '7277e8227d487e0fe253ef1e658bdb71d103c273', 'Raids cut the harvest: under a monster pressure less is grown, by one factor beside the ones for a war and a siege.'],
  [BARE, 'src/generators/foodLand.js', '83840ab7b7c14b72aa8921d1d0bd429c80b7ca9d', 'The harvest follows the grain land at every size: two shares of the land that the size of a settlement reads.'],
  [BARE, 'src/generators/institutionProbability.js', 'b04432ed72597a53e90d1ad17b39d0d0f8be4d8b', 'Trade follows the houses, the land and the road: two more figures on the chance of a house, how far the maker\'s sliders for crime and religion pull it.'],
  [BARE, 'src/generators/power/rulingStructure.js', '63a3c7d1b171f01c700f4c28eefb20eb4445a346', 'A power\'s figure follows the institutions behind it: three figures that take the old grid\'s share out again, so that a figure is not counted twice.'],
  [BARE, 'src/generators/power/seatedRoster.js', '63a3c7d1b171f01c700f4c28eefb20eb4445a346', 'A power\'s figure follows the institutions behind it: the table of what each kind of house gives its power, one share a kind, written where it is read.'],
  [BARE, 'src/generators/power/settlementNarrative.js', '84e9ec1682d88b651e154dc0c3497ba0a0582bf0', 'Whoever the criminals pay is their agent, and the Notable connection is the tie of the people who matter most: the shares by which the ties are weighed.'],
  [BARE, 'src/generators/safetyProfile.js', '19437784435c646308de92ede1b1d2ce7758da16', 'Safety counts the houses of order: one more share in the safety figure, beside the ones that stood there.'],
]);
