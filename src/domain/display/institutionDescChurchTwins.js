/**
 * domain/display/institutionDescChurchTwins.js — CL-3a (unit CL, the chair's ruling of 2026-12-05 on the owner's word;
 * M1-CULTURE-LEAKS.md S3, narrowed to the house descriptions): THE CHURCH WORDS OF A HOUSE'S DESCRIPTION, IN A TOWN OF
 * ANOTHER CULTURE. Each key is a stored description line, EXACT, as the catalogue (`data/institutionalCatalog.js`) and its
 * variant sets (`data/institutionDescVariants.js`) hold it; its value is the line a town of the five cultures outside the six
 * (`churchWordCultures.js`) prints in its place, read at print by `institutionDescShown.js`. Each twin changes only the
 * church words: church -> temple, parish -> the town's lands or a temple, sexton -> the keeper of the grounds, sacraments
 * -> the rites, tithe -> offerings, bishop / prelate -> high priest, cathedral -> great temple, ecclesiastical -> religious
 * (the house-name seam's own words: "House of worship", "Great temple"). Every value is a NEW WORDING under the owner's veto.
 * Side-car, never imported by generation (`institutionVocabulary.js`'s law): nothing stored moves.
 *
 * @enforced-by tests/domain/display/institutionDescChurchTwins.test.js
 */

/** @type {Readonly<Record<string, string>>} */
export const DESC_CHURCH_TWINS = Object.freeze({
  ["Carves functional and decorative items from wood: tool handles, religious figures, furniture inlays. Produces sacred images and reliquaries for the church."]:
    "Carves functional and decorative items from wood: tool handles, religious figures, furniture inlays. Produces sacred images and reliquaries for the temples.",
  ["A roadside prayer marker at the parish edge. No clergy of its own."]:
    "A roadside prayer marker at the edge of the town's lands. No clergy of its own.",
  ["Inside a town every street is in reach of a parish church."]:
    "Inside a town every street is in reach of a house of worship.",
  ["Scores of parishes, from fifty to a hundred and more. The faith reaches every street of the city."]:
    "Scores of temples, from fifty to a hundred and more. The faith reaches every street of the city.",
  ["Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead. The sexton holds the register of who lies where, which is the town's longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy plots together so their members lie among their trade."]:
    "Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead. The keeper of the grounds holds the register of who lies where, which is the town's longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy plots together so their members lie among their trade.",
  ["Performs sacraments, collects tithes. Often only literate person."]:
    "Performs the rites, collects offerings. Often only literate person.",
  ["Bishop's seat. Defines major city status."]:
    "Seat of the region's high priest. Defines major city status.",
  ["Metropolitan cathedral. Seat of the highest regional religious authority. Pilgrimage destination."]:
    "Great temple of the region. Seat of the highest regional religious authority. Pilgrimage destination.",
  ["Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by church endowment and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors."]:
    "Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by temple endowment and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors.",
  ["Receives abandoned infants and young children, providing basic care until they can be apprenticed, placed with families, or raised within the institution. Usually church-run. The wheel in the wall allows anonymous deposit at night."]:
    "Receives abandoned infants and young children, providing basic care until they can be apprenticed, placed with families, or raised within the institution. Usually temple-run. The wheel in the wall allows anonymous deposit at night.",
  ["Commercial, criminal, and ecclesiastical courts."]:
    "Commercial, criminal, and religious courts.",
  ["Specialized courts (commercial, criminal, appellate, ecclesiastical) operating simultaneously."]:
    "Specialized courts (commercial, criminal, appellate, religious) operating simultaneously.",
  ["Metropolitan cathedral. Seat of the highest regional religious authority. Its pilgrims cannot reach it while the siege holds."]:
    "Great temple of the region. Seat of the highest regional religious authority. Its pilgrims cannot reach it while the siege holds.",
  ["The metropolitan cathedral, seat of the region's highest prelate and a draw for pilgrims."]:
    "The great temple of the region, seat of its highest priest and a draw for pilgrims.",
  ["The metropolitan cathedral, seat of the region's highest prelate. No pilgrim reaches it while the siege holds the roads."]:
    "The great temple of the region, seat of its highest priest. No pilgrim reaches it while the siege holds the roads.",
  ["The great church of the metropolis. The region's chief religious authority sits here, and the faithful travel to it."]:
    "The great temple of the metropolis. The region's chief religious authority sits here, and the faithful travel to it.",
  ["The great church of the metropolis. The region's chief religious authority sits here, and the faithful of the city fill it while the siege keeps the rest away."]:
    "The great temple of the metropolis. The region's chief religious authority sits here, and the faithful of the city fill it while the siege keeps the rest away.",
  ["Works wood into the useful and the ornamental alike (tool handles, holy figures, inlay for furniture) and makes the sacred images and reliquaries the church requires."]:
    "Works wood into the useful and the ornamental alike (tool handles, holy figures, inlay for furniture) and makes the sacred images and reliquaries the temples require.",
  ["A small shrine by the road at the edge of the parish. No priest keeps it."]:
    "A small shrine by the road at the edge of the town's lands. No priest keeps it.",
  ["A prayer marker set beside the road where the parish ends, with no clergy of its own."]:
    "A prayer marker set beside the road where the town's lands end, with no clergy of its own.",
  ["Hallowed ground about the church."]:
    "Hallowed ground about the temple.",
  ["Consecrated earth ringing the church."]:
    "Consecrated earth ringing the temple.",
  ["Administers the sacraments and gathers the tithe. Frequently the sole person here who can read."]:
    "Performs the rites and gathers the offerings. Frequently the sole person here who can read.",
  ["Says the sacraments, takes the tithe. Usually the one literate soul in the village."]:
    "Says the rites, takes the offerings. Usually the one literate soul in the village.",
  ["A ground for each congregation, and burial out beyond the houses where a ground has filled. The sexton's register of who lies where is the town's longest unbroken record."]:
    "A ground for each congregation, and burial out beyond the houses where a ground has filled. The grounds keeper's register of who lies where is the town's longest unbroken record.",
  ["Each congregation buries its own, and the sexton keeps the roll that inheritance disputes are settled from. Guilds buy plots together so their members lie among their trade."]:
    "Each congregation buries its own, and the keeper of the grounds keeps the roll that inheritance disputes are settled from. Guilds buy plots together so their members lie among their trade.",
  ["A charity house sheltering the destitute poor, the aged, and the disabled who cannot work. Church endowment and wealthy donors pay for it. Board and lodging are given; prayers for the benefactors are returned."]:
    "A charity house sheltering the destitute poor, the aged, and the disabled who cannot work. Temple endowment and wealthy donors pay for it. Board and lodging are given; prayers for the benefactors are returned.",
  ["Kept for the poor, the old, and the crippled who have no work in them, funded by church endowment and rich patrons. It feeds and houses its residents, who repay the kindness in prayer for those who gave it."]:
    "Kept for the poor, the old, and the crippled who have no work in them, funded by temple endowment and rich patrons. It feeds and houses its residents, who repay the kindness in prayer for those who gave it.",
  ["Takes in abandoned infants and small children and keeps them in basic care until they are apprenticed, placed with families, or raised on within its walls. The church usually runs it. A turning wheel set in the wall lets a child be left anonymously after dark."]:
    "Takes in abandoned infants and small children and keeps them in basic care until they are apprenticed, placed with families, or raised on within its walls. A temple usually runs it. A turning wheel set in the wall lets a child be left anonymously after dark.",
  ["Abandoned babies and young children are received here and given plain care until apprenticeship, a family placement, or a childhood spent in the house itself. Generally a church foundation. The wheel in the wall admits a child by night, no name asked."]:
    "Abandoned babies and young children are received here and given plain care until apprenticeship, a family placement, or a childhood spent in the house itself. Generally a temple foundation. The wheel in the wall admits a child by night, no name asked.",
  ["The bishop's seat, and its presence marks a city as a major one."]:
    "The high priest's seat, and its presence marks a city as a major one.",
  ["Seat of a bishop, and the mark of a first-rank city."]:
    "Seat of a high priest, and the mark of a first-rank city.",
  ["Separate courts for trade, for crime, and for the church."]:
    "Separate courts for trade, for crime, and for the faith.",
  ["Commercial, criminal, and ecclesiastical benches, each in its own house."]:
    "Commercial, criminal, and religious benches, each in its own house.",
  ["Parishes by the score, anywhere from fifty to past a hundred. No street of the city is far from the faith."]:
    "Temples by the score, anywhere from fifty to past a hundred. No street of the city is far from the faith.",
  ["Every quarter keeps its own parish, so that faith runs through every part of the city."]:
    "Every quarter keeps its own temple, so that faith runs through every part of the city.",
  ["Several courts sitting at once, each to its province: commercial, criminal, appellate, ecclesiastical."]:
    "Several courts sitting at once, each to its province: commercial, criminal, appellate, religious.",
  ["Commercial, criminal, appellate, and ecclesiastical courts, all in session at the same time."]:
    "Commercial, criminal, appellate, and religious courts, all in session at the same time.",
});
