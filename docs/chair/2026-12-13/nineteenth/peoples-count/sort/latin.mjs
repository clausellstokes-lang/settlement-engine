// PEOPLES COUNT 1, unit 2: the Latin-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: Roman (the Latin of Rome), Italian, Spanish. "plain" is an English word that claims no people.
export const SORT = {
  settlementPrefixes: { D: 'Italian|S', O: {
    Nova: 'Roman|S|SH', Alta: 'Roman|S|SH', Sancta: 'Roman|S', Magna: 'Roman|S', Alba: 'Roman|S|SH', Porta: 'Roman|S|SH',
    Villa: 'Roman|S|SH', Aqua: 'Roman|S', Terra: 'Roman|S|SH', Cerro: 'Spanish|S', Monte: 'Italian|S|SH', Campo: 'Italian|S|SH',
    Valle: 'Italian|S|SH', Lago: 'Italian|S|SH', Salto: 'Italian|S|SH', Faro: 'Italian|S|SH', Serra: 'Italian|L|SH', Ripa: 'Italian|L|SH',
  } },
  settlementSuffixes: { D: 'Roman|S', O: {
    polis: 'Greek|S|C:greek', ium: 'Roman|L', orum: 'Roman|L', mare: 'Roman|S|SH', monte: 'Italian|S|SH', porta: 'Roman|S|SH',
    vetum: 'Roman|U|I', plenum: 'Roman|L', altum: 'Roman|L', minus: 'Roman|L', sinum: 'Roman|L', fossae: 'Roman|L',
  } },
  maleNames: { D: 'Roman|S', O: {
    Hadrian: 'Roman|S||the English form of Hadrianus', Tertullian: 'Roman|S||the English form of Tertullianus', Corvus: 'Roman|L',
    Denter: 'Roman|L', Incitatus: 'Roman|L||known as an emperor\'s horse', Jovianus: 'Roman|L', Zosimus: 'Greek|L|SH|a Greek name borne in Rome',
    Zoilus: 'Greek|L|SH|a Greek name borne in Rome', Trebonianus: 'Roman|L', Hostus: 'Roman|L', Eburius: 'Roman|U', Ravilla: 'Roman|L',
    Vetus: 'Roman|L', Volso: 'Roman|L', Pius: 'Roman|L',
  } },
  femaleNames: { D: 'Roman|S', O: {
    Portia: 'Roman|S|A|the English spelling of Porcia', Vita: 'Roman|U', Walpurga: 'German|S|C:germanic', Xenia: 'Greek|S|C:greek',
    Yelena: 'Rus\'|S|C:slavic', Zenobia: 'Roman|L|SH|Palmyrene, borne in the empire', Isidora: 'Greek|L|SH', Zona: 'Roman|U|I',
    Kaninia: 'Roman|L||the gens Caninia in an odd spelling', Quartica: 'Roman|U|I', Iovita: 'Roman|U', Paetina: 'Roman|L', Floria: 'Roman|L',
    Hostidia: 'Roman|U', Felicia: 'Roman|L', Vera: 'Roman|L', Cara: 'Roman|L', Blanda: 'Roman|L', Urbana: 'Roman|L', Egeria: 'Roman|L||a nymph of the tales',
    Perenna: 'Roman|L||Anna Perenna, a goddess', Grata: 'Roman|L', Justa: 'Roman|L', Laberia: 'Roman|L', Gratidia: 'Roman|L', Nasidia: 'Roman|L',
    Rabiria: 'Roman|L', Maesia: 'Roman|L',
  } },
  surnames: { D: 'Roman|S', O: {
    Caesar: 'Roman|S||the great house\'s name, later a title', Orestes: 'Greek|S|C:greek', Perdix: 'Greek|L|C:greek',
    Eques: 'Roman|U|I|a rank, not a name', Quirinus: 'Roman|L||a god\'s name', Zoilus: 'Greek|L|SH|a Greek name borne in Rome',
    Barba: 'Roman|L', Laevus: 'Roman|L', Hostus: 'Roman|L', Ravilla: 'Roman|L', Vetus: 'Roman|L', Volso: 'Roman|L', Denter: 'Roman|L',
  } },
  titles: { D: 'Roman|S', O: {
    Pontifex: 'Roman|S|F|now the Pope\'s title', Centurion: 'Roman|S||the English form of centurio', Inquisitor: 'Roman|L|F|a church office',
    Archmagus: 'Roman|U|I', 'Miles Templi': 'Roman|L|F|a church order', 'Praefectus Portus': 'Roman|L', Receptor: 'Roman|L',
    Contrabandista: 'Spanish|S|C:latin,A|a Spanish word of a later age', Alchymista: 'Roman|L|A|a later Latin word',
  } },
  offices: { D: 'Roman|S', O: {
    Legate: 'Roman|S||the English form of legatus', 'First Consul': 'plain|L|A|a title of 1799, in English',
    'Tribune of the People': 'Roman|S||the English form', Decurion: 'Roman|S||the English form', Centurion: 'Roman|S||the English form',
    Archmagister: 'Roman|U|I',
  } },
  honorifics: { D: 'Roman|S', O: {
    Pontifex: 'Roman|S|F|now the Pope\'s title', Tribune: 'Roman|S||the English form', Prefect: 'Roman|S||the English form',
  } },
};
