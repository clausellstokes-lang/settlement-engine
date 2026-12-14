// PEOPLES COUNT 1, unit 2: the Arabic-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: Arab, Persian, Turkish; Indo-Aryan and Pashtun strays are the South-Asian-inspired's or
// no culture's. "plain" is an English word that claims no people.
const A = (note) => `Arab|L|A|${note}`;
const MOD = 'Arab|L|A|a modern given name';
export const SORT = {
  settlementPrefixes: { D: 'Arab|S', O: {
    Khan: 'Persian|L|SH|a caravan house, Persian and Turkish', 'Khān': 'Persian|L|SH|a caravan house, Persian and Turkish',
    Karak: 'Arab|L|I|a castle\'s name, not a word', Markaz: A('a modern word of administration'), Mintar: 'Arab|U', Haditha: 'Arab|L|I|a town\'s name',
    Raas: 'Arab|L',
  } },
  settlementSuffixes: { D: 'Persian|S', O: {
    pur: 'Indo-Aryan|S|C:south_asian', nagar: 'Indo-Aryan|S|C:south_asian', mahal: 'Persian|L|SH|Persian and Urdu', saray: 'Turkish|S|SH|Persian and Turkish',
    kala: 'Persian|L|SH', fort: 'plain|S|I|an English word', haven: 'plain|S|I|an English word', oasis: 'plain|S|I|an English word',
    bazaar: 'Persian|L|I|the English loan of the Persian word', ganj: 'Persian|L|C:south_asian|Indo-Persian', kot: 'Indo-Aryan|S|C:south_asian',
    mandi: 'Indo-Aryan|S|C:south_asian', patan: 'Indo-Aryan|S|C:south_asian', qila: 'Persian|L|C:south_asian|Indo-Persian', khel: 'Pashtun|L||no culture of the eleven',
    tappa: 'Persian|L|C:south_asian', chowk: 'Indo-Aryan|S|C:south_asian', mela: 'Indo-Aryan|S|C:south_asian', nala: 'Indo-Aryan|S|C:south_asian',
    para: 'Indo-Aryan|L|C:south_asian|Bengali', ziyarat: 'Arab|S|F|a shrine of pilgrimage', serai: 'Persian|S|SH', qala: 'Persian|S|SH',
  } },
  maleNames: { D: 'Arab|S', O: {
    Akhtar: 'Persian|S|C:south_asian|Persian, borne chiefly in India', Ghulam: 'Persian|L|C:south_asian,I|Indo-Persian, a name\'s first part',
    Zafar: 'Arab|L|SH|Arabic and Persian', Irfan: A('a later given name'), Waheed: 'Arab|L', Jassim: A('Gulf, later'), Akram: 'Arab|L',
    Chakib: A('a French spelling of the Maghreb'), Hicham: A('a French spelling of the Maghreb'), Daoud: A('a French spelling of the Maghreb'),
    Adel: 'Arab|L', Emad: A('an English spelling'), Fuad: 'Arab|L', Wissam: A('a later given name'), Nasser: A('a modern spelling'),
    Sameer: A('a modern spelling of Samir'), Sadeq: 'Persian|L|SH', Basim: 'Arab|L', "Ra'id": 'Arab|L', Laith: 'Arab|L', Mazin: 'Arab|L',
    Riyad: 'Arab|L', Wadih: 'Arab|L', 'Dhul-Nun': 'Arab|L||an epithet', Nureddin: 'Arab|L|SH|a Turkish spelling of Nur al-Din', Maalik: 'Arab|L',
    Kasim: 'Arab|L|SH|a Turkish spelling of Qasim', Ahmed: 'Arab|S|SH|a Turkish spelling of Ahmad',
  } },
  femaleNames: { D: 'Arab|S', O: {
    Nadia: A('from the Russian, modern'), Dalila: 'Arab|L', Ghalia: 'Arab|L', Hana: 'Arab|L', Iman: MOD, Nawal: 'Arab|L', Noura: MOD,
    Rania: MOD, Sabah: 'Arab|L', Saida: 'Arab|L', Selma: A('a Turkish or European spelling'), Soha: MOD, Suhad: MOD, Suha: 'Arab|L',
    Tabassum: 'Persian|S|C:south_asian|an Urdu name', Widad: MOD, Wijdan: MOD, Butheina: 'Arab|L', Dina: MOD, Intisar: MOD,
    Kausar: 'Persian|L|C:south_asian|an Urdu name', Lujain: MOD, Maha: 'Arab|L', Noor: MOD, Reem: MOD, Shahd: MOD, Thuraya: 'Arab|L',
    Wajiha: 'Arab|L', Khulood: MOD, Lina: MOD, Maisa: MOD, Nabila: 'Arab|L', Ola: MOD, Rand: MOD, Sawsan: MOD, Taghrid: MOD, Wafa: 'Arab|L',
    Yara: MOD, Zena: MOD, Abir: MOD, Banan: MOD, Duha: MOD, Haneen: MOD, Ibtisam: MOD, Jana: MOD, Mais: MOD, Nada: 'Arab|L', Oula: MOD,
    Razan: MOD, Saba: 'Arab|L', Tamara: MOD, Uzma: 'Persian|L|C:south_asian|an Urdu name', Vidha: 'Indo-Aryan|S|C:south_asian',
    Waad: MOD, Yasmeen: MOD, Zara: MOD, Alaa: MOD, Bahija: 'Arab|L', Fariha: 'Arab|L', Jamilah: 'Arab|L', Karima: 'Arab|L', Latifa: 'Arab|L',
    Rashida: 'Arab|L', Samira: 'Arab|L', Yasmin: 'Persian|L|SH|the Persian jasmine, borne by Arabs', Yusra: 'Arab|L', Huda: 'Arab|L', Mariam: 'Arab|L',
  } },
  surnames: { D: 'Arab|S', O: {
    'al-Rahman': 'Arab|S|F|a name of God, borne by a person only after Abd', 'al-Jabbar': 'Arab|S|F|a name of God, borne by a person only after Abd',
    'al-Qadir': 'Arab|S|F|a name of God, borne by a person only after Abd', 'al-Malik': 'Arab|L|F|a name of God, and a king',
    'al-Aziz': 'Arab|L|F|a name of God', 'al-Hakim': 'Arab|L', 'al-Amin': 'Arab|L', 'al-Zahir': 'Arab|L',
    'al-Din': 'Arab|L|I|a name\'s second part, not a name', 'al-Dawla': 'Arab|L|I|a title\'s second part, not a name',
    'al-Isfahani': 'Arab|S|SH|of Isfahan, in Persia', 'al-Tusi': 'Arab|S|SH|of Tus, in Persia', 'al-Bukhari': 'Arab|S|SH|of Bukhara',
    'al-Rumi': 'Arab|S|SH', 'al-Wahabi': A('the name of an eighteenth century movement'), 'al-Umayyad': 'Arab|L|I|a dynasty in an English form',
    'al-Libi': A('a modern country'), 'al-Waqqas': 'Arab|L', 'al-Iraqi': 'Arab|L', 'al-Omani': 'Arab|L', 'al-Yafi': 'Arab|L', 'al-Sahli': 'Arab|L',
    'al-Karimi': 'Arab|L', 'al-Jabiri': 'Arab|L', 'al-Nuri': 'Arab|L', 'al-Rashidi': 'Arab|L', 'ibn Ahmed': 'Arab|S|SH|a Turkish spelling',
    'al-Farabi': 'Arab|S||a famous scholar\'s own name', 'al-Ghazali': 'Arab|S||a famous scholar\'s own name', 'al-Kindi': 'Arab|S||a famous scholar\'s own name',
    'al-Tabari': 'Arab|S||a famous scholar\'s own name', 'al-Jazari': 'Arab|S||a famous scholar\'s own name', 'ibn Battuta': 'Arab|S||a famous traveller\'s own name',
    'ibn Jubayr': 'Arab|S||a famous traveller\'s own name', 'ibn Khaldun': 'Arab|S||a famous scholar\'s own name', 'ibn Rushd': 'Arab|S||a famous scholar\'s own name',
    'ibn Sina': 'Arab|S||a famous scholar\'s own name', 'ibn Tufayl': 'Arab|S||a famous scholar\'s own name', 'ibn Zuhr': 'Arab|S||a famous scholar\'s own name',
    'ibn Arabi': 'Arab|S||a famous scholar\'s own name', 'ibn Hajar': 'Arab|S||a famous scholar\'s own name', 'ibn Hazm': 'Arab|S||a famous scholar\'s own name',
    'ibn Qutayba': 'Arab|S||a famous scholar\'s own name', 'ibn Taymiyya': 'Arab|S||a famous scholar\'s own name',
  } },
  titles: { D: 'Arab|S', O: {
    Imam: 'Arab|S|F|a faith\'s office', Qadi: 'Arab|S|F|a judge of the faith\'s law', Archsahir: 'Arab|U|I', Shahbandar: 'Persian|S|SH',
    Amildar: 'Persian|S|C:south_asian|Indo-Persian', Simsaar: 'Arab|L', Muharrib: A('a modern word'), Kimiyagar: 'Persian|S',
  } },
  offices: { D: 'Arab|S', O: { Mukhtar: A('an Ottoman office of a later age'), Shahbandar: 'Persian|S|SH' } },
  honorifics: { D: 'Arab|S', O: { Imam: 'Arab|S|F|a faith\'s office' } },
};
