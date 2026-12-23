/**
 * data/people/nameFormPoolsCeltic.js: THE CELTIC-INSPIRED ROW'S POOLS (NAME FORMS B 1; NAME FORMS MEASURE 1's Celtic-inspired
 * table, the nineteenth chair's N-18 points 3 (c) and 5 (b), (e) and (f), N-27 point 3 (a) to (e), N-28 point 4, N-125 point 4,
 * N-126 point 2 (c)). DATA ONLY: the row in `nameFormRows.js` reads it.
 *
 * THE GIVEN NAMES ARE THE ROW'S OWN: the culture's naming lists' entries that the peoples' count (`PEOPLES.tsv`) marks as a Celtic
 * people's own (no mark of another age, another culture, a faith or invention), less the goddesses and the woman of the sídh that
 * the research names (`names-research/gaels.md`), with the Gaels the second reading let stand (`names-check/FOR-THE-BUILDER.md`).
 * ONE SPELLING A NAME AND ONE CONVENTION: the Gaels' names in the early medieval standard forms, IN ENGLISH LETTERS (NAMES 4) with
 * the language's own accents (R92, the owner's words of 07:29 UTC on 2026-12-22), the research's own
 * convention, each a list's entry in its early form (old beside new in the lane's STATE); a name whose early form this seat does
 * not know stands as the list spells it. The maker re-picks every given name from these pools by its keyed hash (the reading the
 * Norse-inspired row's builder signed, N-128 point 2 (c)). The Welsh and the Breton names stand apart (`CELTIC_BRITTONIC`): a
 * Welsh-named person bears no Gaelic kindred's name (N-27 point 3 (b)). The lists themselves stay the cultures' builder's; nothing leaves them here.
 */

/** THE GAELS' MEN'S GIVEN NAMES: the list's own, in the convention, then the Gaels of the second reading (N-126 point 2 (c)). */
const GAELIC_MEN = Object.freeze(['Cael', 'Declan', 'Finn', 'Máel Coluim', 'Niall', 'Pátraic', 'Ruaidrí', 'Tadc', 'Áedán', 'Brian',
  'Domnall', 'Eógan', 'Fergus', 'Ímar', 'Lorcán', 'Rian', 'Tormod', 'Uilleam', 'Fergal', 'Ciarán', 'Diarmait', 'Garbán', 'Illann',
  'Máel Sechnaill', 'Noísiu', 'Oisín', 'Rónán', 'Ultán', 'Óengus', 'Bairre', 'Donnchad', 'Eochaid', 'Fiachra', 'Irial', 'Cilline',
  'Lóegaire', 'Máel Muire', 'Niamhán', 'Odrán', 'Amalgaid', 'Ragallach', 'Scandlán', 'Tigernach', 'Amairgin', 'Baethgalach', 'Coirpre',
  'Daig', 'Éanán', 'Flann', 'Gilla Críst', 'Muirchertach', 'Nechtan', 'Congalach', 'Senchan', 'Toirdelbach', 'Ualgarg',
  'Áed', 'Cathal', 'Conchobar', 'Cormac', 'Murchad', 'Tuathal', 'Feidlimid', 'Flaithbertach', 'Conall', 'Cináed', 'Mac Bethad',
  'Lulach', 'Crínán', 'Muiredach', 'Colmán', 'Cellach',
  'Aodh', 'Ardghal', 'Bearach', 'Cathaoir', 'Ceallach', 'Cearbhall', 'Cian', 'Cianán', 'Cillín', 'Cionaodh', 'Colm', 'Conán',
  'Conn', 'Dáire', 'Dáithí', 'Damhán', 'Darach', 'Deasún', 'Dubhán', 'Éanna', 'Éimhín', 'Eoin', 'Fachtna', 'Faolán',
  'Feardorcha', 'Fearghal', 'Feidhlim', 'Fionnán', 'Fionntán', 'Flannán', 'Gearóid', 'Labhrás', 'Lachtna', 'Leachlainn',
  'Lochlainn', 'Lomán', 'Lonán', 'Maghnus', 'Mathúin', 'Meallán', 'Muiris', 'Nioclás', 'Piaras', 'Pilib', 'Raghnall', 'Réamonn',
  'Riagán', 'Rioghan', 'Risteárd', 'Roibeárd', 'Ruadhán', 'Ruairc', 'Seachnall', 'Seafra', 'Seaghdha', 'Seanán', 'Séarlas',
  'Siothrun', 'Stiofán', 'Tadhgán', 'Tiarnán', 'Tomás', 'Uilleag', 'Ailill', 'Cathán', 'Cathassach', 'Cellachán', 'Cennétig',
  'Cuan', 'Cuimín', 'Dálach', 'Donndubhán', 'Dubgall', 'Dubthach', 'Echthigern', 'Flaithrí', 'Gallcobar', 'Lugaid', 'Máedóc',
  'Riacán', 'Rigan', 'Suibne', 'Tressach', 'Aibhne', 'Ailín', 'Anluan', 'Anmchadh', 'Calbhach', 'Art', 'Beacán', 'Bearchán',
  'Breasal', 'Brochadh', 'Buadhach', 'Carthach', 'Cathbharr', 'Coileán', 'Colla', 'Comán', 'Comhdhan', 'Conaire', 'Connlaodh',
  'Criomhthann', 'Crochan', 'Crónán', 'Cúchoigcríche', 'Cúchonnacht', 'Cúmhaighe', 'Cúmheadha', 'Donn', 'Donnán', 'Dubhaltach',
  'Dubhdáleithe', 'Dubhdara', 'Earcán', 'Earnán', 'Éigneachán', 'Eirnín', 'Failbhe', 'Fearadhach', 'Fearganainm', 'Fiacha',
  'Finghín', 'Fionán', 'Fitheal', 'Glaisne', 'Laisrián', 'Laoighseach', 'Máelíosa', 'Maoilir', 'Maolbheannachta', 'Maolmórdha',
  'Maolruadhain', 'Muirgheas', 'Naos', 'Neasán', 'Niallán', 'Saerbhreathach', 'Seadna', 'Siadhal', 'Tomaltach', 'Uaithne',
  'Caolán', 'Caomhán',
  'Ailean', 'Ailpean', 'Amhlaidh', 'Beathan', 'Cailean', 'Calum', 'Coinneach', 'Fearchar', 'Fionnlagh', 'Gilleasbaig', 'Gòraidh',
  'Griogair', 'Iagan', 'Lachlann', 'Maoilios', 'Raibeart', 'Tasgall', 'Teàrlach', 'Torcall', 'Ùisdean', 'Deòrsa', 'Eanraig',
  'Èideard', 'Frang', 'Seoc', 'Sachairi']);

/**
 * THE GAELS' WOMEN'S GIVEN NAMES: the list's own, in the convention; of the six the research names as goddesses or women of the
 * tales, the goddesses and the woman of the sídh leave (Tailtiu and its Tailte, Clíodhna, Tlachtga, Fuamnach: N-125 point 4 (b))
 * and the women of the tales stand (Cesair, Scáthach: N-125 point 4 (a)); then the Gaels of the second reading.
 */
const GAELIC_WOMEN = Object.freeze(['Brigit', 'Ciar', 'Derdriu', 'Gráinne', 'Níam', 'Siobhán', 'Sorcha', 'Úna', 'Aífe', 'Bláthnat',
  'Caoimhe', 'Eithne', 'Finnguala', 'Gobnat', 'Íte', 'Lasairfhíona', 'Medb', 'Ness', 'Órlaith', 'Rignach', 'Affraic', 'Clothru',
  'Derbiled', 'Étaín', 'Líadain', 'Muirenn', 'Rónnat', 'Sadb', 'Bé Binn', 'Créde', 'Mugain', 'Áine', 'Dáirine', 'Lasair',
  'Saidhbhín', 'Uathach', 'Mongfind', 'Cesair', 'Scáthach',
  'Bé Fáil', 'Gormlaith', 'Derbforgaill', 'Mór', 'Derbáil', 'Muirgel', 'Lann', 'Samthann', 'Cacht', 'Duinsech', 'Dúnlaith',
  'Tuathflaith', 'Dub Choblaig', 'Uallach', 'Uasal', 'Bethóc', 'Gruoch', 'Sárnat', 'Caintigern', 'Sláine', 'Fedelm', 'Cobflaith',
  'Áednat', 'Aíbinn', 'Odarnat', 'Óebfinn', 'Ráthnat', 'Síthmaith', 'Tuileflaith', 'Luigsech', 'Mairenn', 'Muadnat', 'Cáelfind',
  'Máire', 'Caitríona', 'Aghna', 'Bláth', 'Earnait', 'Faoiltighearna', 'Fiadhnait', 'Mealla', 'Moncha', 'Murainn',
  'Oilbhe', 'Sabha', 'Abaigeal', 'Aibhilín', 'Aimilíona', 'Allsún', 'Annábla', 'Annstás', 'Eileanóir', 'Eimíle',
  'Eistir', 'Labhaoise', 'Mairsil', 'Maible', 'Maitilde', 'Marta', 'Agata', 'Proinnséas', 'Seosaimhthín', 'Sisíle', 'Sosanna',
  'Steise', 'Barrdhubh', 'Dearbhfhorghaill', 'Fíneamhain', 'Finiuin', 'Flannait', 'Meibhín', 'Beatrais', 'Caireann', 'Cristín',
  'Cristíona', 'Eibhleann', 'Eile', 'Michealin', 'Póilín', 'Rionann', 'Stiofáinín', 'Cobhlaith', 'Dubhchobhlaigh', 'Forbflaith',
  'Traoine', 'Aignes', 'Riobhca', 'Rút', 'Naoimi', 'Seacailin', 'Muinice', 'Ailidh', 'Anna', 'Bluinse', 'Lil', 'Mada',
  'Maighdlín', 'Muraod', 'Aithche', 'Alaidh', 'Annag', 'Barabal', 'Beathag', 'Beileag', 'Beitris', 'Cairistìona', 'Ciorstaidh',
  'Deòiridh', 'Ealasaid', 'Eilidh', 'Fionnghal', 'Frangag', 'Lileas', 'Liùsaidh', 'Marsaili', 'Mòrag', 'Muireall', 'Murdag',
  'Nandag', 'Oighrig', 'Raghnaid', 'Seònag', 'Seònaid', 'Sìleas', 'Sìneag', 'Teàrlag', 'Teasag']);

/**
 * THE WELSH LIST (NAMES 6's GATHERED in WELSH.md, as the owner saw it at 14:41 UTC on 2026-12-21 and struck nothing; the
 * chair's order of 17:01 UTC): the Welsh given names, men and women, each with its source of the age there. Brittonic given
 * names are Welsh only: the Breton and the Cornish stand apart, and Yves leaves the block with nothing in its place (13:03 UTC).
 */
const WELSH_MEN = Object.freeze([
  'Owain', 'Gwalchmai', 'Gwrtheyrn', 'Madog', 'Griffri', 'Einion', 'Ednowain', 'Iorwerth', 'Moriddig', 'Cydifor', 'Ieuan',
  'Iago', 'Gronw', 'Iocyn', 'Ithel', 'Gwyn', 'Rhys', 'Cynwrig', 'Bleddyn', 'Cadwgan', 'Cyfnerth', 'Maredudd', 'Rhiryd',
  'Gruffydd', 'Ieuaf', 'Tegwared', 'Ifor', 'Meilyr', 'Morfran', 'Ednyfed', 'Seisyll', 'Gwrgenau', 'Deheuwynt', 'Llywelyn',
  'Gwasdewi', 'Gwion', 'Llygad', 'Hywel', 'Tuder', 'Hwfa', 'Heilyn', 'Ynyr', 'Cynddelw', 'Trahaearn', 'Madyn', 'Gwogan',
  'Meurig', 'Idnerth', 'Llywarch', 'Gwilim', 'Adaf', 'Cadwaladr', 'Caradog', 'Rhydderch', 'Rodri', 'Kenvelin', 'Cadell',
  'Cadwallon', 'Peredur', 'Sulien', 'Vrien', 'Wennunwen', 'Morgant', 'Elfin', 'Elisse', 'Kaswallaun', 'Brochfael',
  'Riwallaun', 'Hodelew', 'Kengen', 'Arthfael', 'Bleddri']);
const WELSH_WOMEN = Object.freeze([
  'Rhiannon', 'Olwen', 'Angharad', 'Myfanwy', 'Gwenllian', 'Erdudfyl', 'Gwladus', 'Gwerydd', 'Dyddgu', 'Madrun', 'Lleucu',
  'Perweur', 'Tangwystl', 'Generys', 'Genilles', 'Gwerfyl', 'Geneth', 'Morfudd', 'Gwir', 'Nest', 'Hunydd', 'Iwerydd',
  'Gwen', 'Gwledyr', 'Morfyl', 'Goleu', 'Gwenhwyfar', 'Llewelydd', 'Dulon', 'Onbraust', 'Ourdilat', 'Branwen', 'Arianrhod',
  'Blodeuwedd', 'Goewin', 'Cigfa', 'Penardun', 'Enid', 'Luned', 'Goleuddydd', 'Creiddylad', 'Teleri', 'Indeg', 'Eurolwen',
  'Eurneid', 'Enrydreg', 'Tannwen', 'Ellylw', 'Essyllt', 'Erddudnid', 'Rathtyeu', 'Gwennwledyr', 'Eneuawc', 'Rhelemon',
  'Gwennhwyach', 'Creirwy', 'Caridwen']);

/**
 * THE WELSH AND THE BRETON NAMED (N-27 point 3 (b)): such a person bears the father's name with "ap" (a woman "ferch") or an
 * epithet, never a Gaelic kindred's name, a noble too. The fathers are the list's Welsh men; the block stands at what the record
 * gives (N-123 point 6 (b)): the report's authored Welsh block of about twenty is NAMED, NOT BUILT.
 */
export const CELTIC_BRITTONIC = Object.freeze({
  givens: Object.freeze([...WELSH_MEN, ...WELSH_WOMEN,
  'Lowri', 'Aled', 'Alun', 'Alwyn', 'Arwel', 'Arwyn', 'Berwyn', 'Brynmor', 'Caerwyn', 'Carwyn', 'Cledwyn', 'Colwyn', 'Cynfelyn',
  'Dafydd', 'Dilwyn', 'Eifion', 'Emlyn', 'Emrys', 'Emyr', 'Eurig', 'Gethin', 'Glyn', 'Goronwy', 'Gruffudd', 'Guto', 'Gwilym',
  'Gwynfor', 'Harri', 'Hefin', 'Idris', 'Idwal', 'Iestyn', 'Ifan', 'Iolo', 'Islwyn', 'Maldwyn', 'Meirion', 'Meredydd', 'Merfyn',
  'Mostyn', 'Rheinallt', 'Rhisiart', 'Rhodri', 'Rhydian', 'Siarl', 'Siôn', 'Steffan', 'Talfryn', 'Tegid', 'Tomos', 'Trefor',
  'Tudur', 'Wyn', 'Iolyn', 'Pedr', 'Sieffre', 'Meical', 'Mihangel']),
  fathers: Object.freeze(['Owain', 'Gwalchmai', 'Gwrtheyrn',
  'Madog', 'Gruffydd', 'Iorwerth', 'Einion', 'Hywel', 'Cadwgan', 'Meurig', 'Rhys', 'Ieuan']),
  particle: 'ap',
  womanParticle: 'ferch',
  noForms: Object.freeze(['kindred', 'lordsKin', 'tradeInherited', 'house']),
  /** C5 in Welsh (NAMES 4; ROWS-1 (iii)), in the order of the Gaels' below; the four with no Welsh form of the age found (the Brown, the Strong, the Quiet, the Swift) have no word here (NAMES WIRE 4) */
  nicknames: Object.freeze(['Goch', 'Ddu', 'Gwyn', 'Bach', 'Hir', 'Llwyd', 'Hael', 'Doeth',
  'Moel', 'Chwith', 'Mawr', 'Cryg', 'Hen', 'Cethin', 'Bongam', 'Cwtta', 'Melyn', 'Pengrych', 'Pen']),
  nicknamesWomen: Object.freeze(['Goch', 'Ddu', 'Wen', 'Fach', 'Hir', 'Llwyd', 'Hael', 'Ddoeth']),
});

/**
 * C2, A KINDRED'S NAME OF DESCENT: the list's names whose count reads only the later spelling ("anglicized, a later age's
 * form"), in the one register N-27 point 3 (a) rules for both sexes, with the eight the report gives back their "O'"; the
 * Norman-Irish, the Lowland and the later Scottish kindreds are not this row's.
 */
export const CELTIC_KINDREDS = Object.freeze(["O'Kelly", "O'Quinn", "O'Byrne", "O'Reilly", "O'Daly", "O'Farrell", "O'Hennessy",
  "O'Lynch", "O'Dwyer", "O'Gorman", "O'Halloran", "O'Leary", "O'Meara", "O'Riordan", 'MacCormack',
  "O'Hara", "O'Keeffe", 'MacGrath', 'MacKenna', 'MacLoughlin', 'MacManus', 'MacCabe', 'MacCann', 'MacEvoy', 'MacGovern',
  'MacHugh', 'MacNally', 'MacGee', 'MacGuinness', 'MacAuley', 'MacDonagh', 'MacGuigan', "O'Flynn", "O'Boyle", "O'Flanagan",
  "O'Malley", "O'Lafferty", "O'Hanlon", "O'Hart", "O'Moran", "O'Mullan", "O'Gara", "O'Fogarty", "O'Concannon", "O'Hanly",
  "O'Hehir", "O'Muldoon", "O'Garvey", "O'Healy", "O'Fahy", "O'Hurley", "O'Meagher", "O'Donegan", "O'Coffey", "O'Connellan",
  "O'Hegarty", "O'Cronin", "O'Dowling", "O'Duggan", "O'Kelleher"]);

/**
 * C6, A GREAT KINDRED (the noble's, a great kindred's younger child's, and by descent the town's lord's poorer kin's, N-18 point 5
 * (b)): the list's ruling kindreds of the age; O'Donnell, MacDonald and MacLachlan are of a later age (N-27 point 3 (g)).
 */
export const CELTIC_GREAT_KINDREDS = Object.freeze(["O'Brien", 'MacCarthy', "O'Connor", "O'Neill", "O'Sullivan", "O'Flaherty",
  "O'Mahony", 'MacNamara',
  "O'Rourke", 'MacDermot', "O'Dowd", "O'Toole", 'MacMurrough', "O'Kennedy", "O'Carroll", "O'Driscoll", "O'Grady", "O'Callaghan",
  "O'Donovan", "O'Donoghue", 'MacGillycuddy', "O'Shea", "O'Connell", 'MacMahon', "O'Molloy", "O'Kearney", "O'Hagan",
  "O'Donnelly", "O'Devlin", "O'Gormley", 'MacCawell', 'MacDonlevy']);

/**
 * C4, A CRAFT'S KINDRED, THE CRAFTSMAN'S CHILD'S (N-27 point 3 (c)): never the card's own trade; the learned kindreds hereditary.
 * Authored by the report and ruled by name.
 */
export const CELTIC_CRAFT_KINDREDS = Object.freeze(['MacGowan', 'MacIntyre', 'MacWard', 'MacTaggart', 'MacPherson',
  'MacEgan', "O'Davoren", "O'Lee", 'MacFirbis', "O'Clery", "O'Duigenan", "O'Donnellan", 'MacBrody', 'MacClancy', "O'Hickey",
  "O'Mulconry", "O'Shiel", "O'Curneen", "O'Higgin", 'MacNamee']);

/**
 * C4, THE CARD'S OWN TRADE AS A BYNAME IN PLAIN ENGLISH (N-27 point 3 (c): "Donnchadh the Smith"), by the face's title; each word
 * read by this seat's own eye for a modern derogatory sense (N-128 point 2 (d)): "the Butcher" is left out for its modern sense.
 */
export const CELTIC_TRADE_OF = Object.freeze({
  'the miller': 'the Miller', 'the smith': 'the Smith', 'the master smith': 'the Smith', 'the master baker': 'the Baker',
  'the carpenter': 'the Carpenter', 'the master carpenter': 'the Carpenter', 'the tanner': 'the Tanner', 'the master tanner': 'the Tanner',
  'the master weaver': 'the Weaver', 'the brewer': 'the Brewer', 'the cobbler': 'the Cobbler', 'the cooper': 'the Cooper',
  'the dyer': 'the Dyer', 'the potter': 'the Potter', 'the tailor': 'the Tailor', 'the thatcher': 'the Thatcher',
  'the head shepherd': 'the Shepherd', 'the beekeeper': 'the Beekeeper', 'the collier': 'the Collier', 'the ferryman': 'the Ferryman',
  'the fishmonger': 'the Fisher', 'the master fishmonger': 'the Fisher',
});

/**
 * C5, AN EPITHET IN THE BEARER'S OWN LANGUAGE, IN ENGLISH LETTERS (NAMES 4; the owner's order of 18:39 UTC on 2026-12-20; ROWS-1
 * (iii), as the owner saw it: "Áed Ruadh", "Tuathflaith Fhionn"): the Gaels' in Irish, a woman's in the woman's form; the
 * Welsh-named's in Welsh (`CELTIC_BRITTONIC`). In the order of the English epithets they stand for (the Red, the Dark, the Fair,
 * the Little, the Tall, the Grey, the Brown, the Strong, the Quiet, the Swift, the Generous, the Wise). Each stands after the
 * given name with no particle, declared whole to the reader (`nameForms.js`).
 */
export const CELTIC_EPITHETS = Object.freeze(['Ruadh', 'Dubh', 'Fionn', 'Beag', 'Fada', 'Liath', 'Donn', 'Farranta', 'Tostach', 'Luath', 'Fial', 'Eagnaidh',
  'Maol', 'Ciotach', 'Cam', 'Mór', 'Caoch', 'Garbh', 'Ballach', 'Crosach', 'Riabhach', 'Reamhar', 'Bearnach', 'Cernach',
  'Gruamdha', 'Greannach', 'Sucach', 'Sotal', 'an Einigh', 'Cráibhdheach', 'Álainn', 'na Tuaighe', 'an Chobhlaigh',
  'an Iarrainn', 'na nAmus', 'an Dúnaidh', 'an Mhachaire', 'Clannach']);
export const CELTIC_EPITHETS_WOMEN = Object.freeze(['Ruadh', 'Dhubh', 'Fhionn', 'Bheag', 'Fhada', 'Liath', 'Dhonn', 'Fharranta', 'Thostach', 'Luath', 'Fhial', 'Eagnaidh']);

/** The pools of the Celtic-inspired row (`NameFormRow.pools`). It forms no place: no origin, and a house is a great kindred. */
export const CELTIC_POOLS = Object.freeze({
  givens: Object.freeze({ male: Object.freeze([...GAELIC_MEN, ...WELSH_MEN]),
    female: Object.freeze([...GAELIC_WOMEN, ...WELSH_WOMEN]) }),
  brittonic: CELTIC_BRITTONIC,
  /** the Gaels' given names alone: who bears a form no Welsh-named person bears (`CELTIC_BRITTONIC.noForms`) */
  kindredGivens: Object.freeze({ male: Object.freeze(GAELIC_MEN.filter((g) => !CELTIC_BRITTONIC.givens.includes(g))),
    female: Object.freeze(GAELIC_WOMEN.filter((g) => !CELTIC_BRITTONIC.givens.includes(g))) }),
  tradeOf: CELTIC_TRADE_OF,
  trades: CELTIC_CRAFT_KINDREDS,
  /** no father's name begins with the "mac" it would stand after: the next of the list has its place, so no other pick moves */
  fathers: Object.freeze(GAELIC_MEN.map((name, i) => (/^Mac /.test(name) ? GAELIC_MEN[(i + 1) % GAELIC_MEN.length] : name))),
  fatherGenitive: 0,
  kindreds: CELTIC_KINDREDS,
  nicknames: CELTIC_EPITHETS,
  nicknamesWomen: CELTIC_EPITHETS_WOMEN,
  officeOf: Object.freeze({}),
  originPrefixes: Object.freeze([]),
  originEndings: Object.freeze([]),
  dwellings: Object.freeze([]),
  houseParticle: '',
  seatPrefixes: CELTIC_GREAT_KINDREDS,
  seatEndings: Object.freeze(['']),
});

/**
 * THE WELSH TOWN'S OWN NAME, BOTH HALVES WELSH (NAMES WIRE 4). The first halves: the nine the name pools tag Welsh ("Caer" to "Pont"),
 * then twenty-six elements of Welsh place names, each with its meaning as the encyclopaedia's articles "Welsh toponymy" and "List of
 * elements in place names in the British Isles" give it (the lane's STATE names them); the second halves: the forty-two the pools tag
 * Welsh. Each stands apart as a word of its own ("Caer Celyn"). `WELSH_REFUSED_TOWNS`: a joined whole that is a real place, or one
 * word twice.
 */
export const WELSH_TOWN_FIRSTS = Object.freeze(['Caer', 'Llan', 'Aber', 'Pen', 'Tre', 'Castell', 'Porth', 'Ynys', 'Pont', 'Blaen', 'Bryn', 'Carn', 'Cwm', 'Coed', 'Cil', 'Cas',
  'Dinas', 'Din', 'Dôl', 'Ffynnon', 'Glan', 'Pentre', 'Rhyd', 'Rhaeadr', 'Tref', 'Tŷ', 'Croes', 'Mynydd', 'Nant', 'Pant', 'Rhos',
  'Llyn', 'Pwll', 'Traeth', 'Maen']);
export const WELSH_TOWN_SECONDS = Object.freeze(['Bach', 'Bychan', 'Bras', 'Brith', 'Bedw', 'Blaidd', 'Bwlch', 'Cain', 'Cadarn', 'Caled', 'Cam', 'Canol', 'Celyn', 'Coch', 'Cul',
  'Clyd', 'Gwyn', 'Glas', 'Garw', 'Golau', 'Gwyrdd', 'Gwern', 'Gwynt', 'Grug', 'Gwair', 'Gof', 'Mawr', 'Main', 'Melyn', 'Moel', 'Maen',
  'March', 'Moch', 'Mynydd', 'Mynach', 'Medd', 'Mawn', 'Coed', 'Croes', 'Celli', 'Bre', 'Cors']);
export const WELSH_REFUSED_TOWNS = Object.freeze(['Llan Moch', 'Pen Moel', 'Pen Maen', 'Pen Mynydd', 'Pen Coed', 'Pen Celli', 'Pen Bre', 'Castell Coch', 'Castell Mawr', 'Porth Mawr',
  'Ynys Bach', 'Ynys Mawr', 'Pont Coch', 'Bryn Celyn', 'Bryn Coch', 'Bryn Glas', 'Bryn Mawr', 'Bryn Moel', 'Carn Coch', 'Cwm Bach',
  'Cwm Celyn', 'Cwm Coch', 'Cwm Garw', 'Cwm Mawr', 'Cwm Coed', 'Coed Celyn', 'Coed Mawr', 'Coed Coed', 'Dinas Mawr', 'Pentre Bach',
  'Pentre Celyn', 'Pentre Mawr', 'Pentre Coed', 'Rhyd Coch', 'Tŷ Coch', 'Tŷ Mawr', 'Tŷ Croes', 'Croes Croes', 'Mynydd Mawr',
  'Mynydd Moel', 'Mynydd Mynydd', 'Nant Coch', 'Nant Gwyn', 'Nant Glas', 'Nant Garw', 'Pant Glas', 'Pant Mawr', 'Rhos Coch',
  'Rhos Mawr', 'Llyn Coch', 'Llyn Glas', 'Llyn Mawr', 'Pwll Coch', 'Pwll Glas', 'Pwll Mawr', 'Traeth Bach', 'Traeth Coch',
  'Traeth Mawr', 'Maen Coch', 'Maen Mawr', 'Maen Maen']);

/**
 * THE CELTIC-INSPIRED CULTURE'S TWO PEOPLES' POOLS (NAMES WIRE 4; the owner's words of 2026-12-20, "subcultures kept together"), from
 * the pools above: a Gaelic town holds the Gaels' names alone; a Welsh town the Welsh alone, the lord's and the ruler's too, each
 * man's father any of the Welsh men. A Welsh town forms no kindred, no house and no craft's kindred (N-27 point 3 (b)).
 */
const { brittonic: _welsh, ...GAELIC_ALONE } = CELTIC_POOLS;
export const GAELIC_BLOCK_POOLS = Object.freeze({ ...GAELIC_ALONE, givens: CELTIC_POOLS.kindredGivens });
export const BRITTONIC_BLOCK_POOLS = Object.freeze({
  ...CELTIC_POOLS,
  givens: Object.freeze({ male: WELSH_MEN, female: WELSH_WOMEN }),
  brittonic: Object.freeze({ ...CELTIC_BRITTONIC, fathers: WELSH_MEN }),
  kindreds: Object.freeze([]), trades: Object.freeze([]), seatPrefixes: Object.freeze([]), seatEndings: Object.freeze([]),
  ownHalves: Object.freeze({ prefixes: WELSH_TOWN_FIRSTS, suffixes: WELSH_TOWN_SECONDS }),
  refusedTowns: WELSH_REFUSED_TOWNS,
});
