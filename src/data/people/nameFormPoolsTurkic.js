/**
 * data/people/nameFormPoolsTurkic.js: THE STEPPE-INSPIRED CULTURE'S SECOND PEOPLE, THE TURKIC, THEIR POOLS (NAMES WIRE 4; the
 * owner's words of 2026-12-20: "subcultures kept together"). ONE PEOPLE A TOWN: the row's block `turkic` (`nameFormRows.js`). A
 * person bears ONE name, alone or with a tribe after it ("Boniak of the Kayi"). Every name is a row of the chair's gathered file,
 * `docs/chair/2026-12-21/twenty-fifth/second-pass/TURKIC-NAMES.json`, which names who bore it and its source. HELD OUT by the
 * pools' own rules (`nameFormPoolsSteppe.js`): a name that is one famous person's alone or a throne name (nine men's), a name of
 * both sexes ("Kutlug" stays the women's), and a people's or a state's name among the tribes (four).
 *   - `refusedTowns`: a joined whole that is a real place, and "Tash" with "tash".
 * DATA ONLY: no imports.
 * @enforced-by tests/generators/people/nameRowsSteppePeoples.test.js
 */
export const TURKIC_PEOPLE = Object.freeze({
  male: Object.freeze(['Tardu', 'Yollug', 'Ozmish', 'Bars', 'Tonga', 'Suluk', 'Sakal', 'Bayanchur', 'Bögü', 'Külüg', 'Tolbori', 'Kiyagan', 'Yula', 'Togan',
    'Adinch', 'Alinch', 'Karaböri', 'Bekech', 'Barjik', 'Chorpan', 'Kurya', 'Kuchug', 'Oghulchak', 'Budrach', 'Turumtay', 'Tukak',
    'Tugrul', 'Chagri', 'Kutalmish', 'Tutush', 'Atsiz', 'Toghtekin', 'Aksungur', 'Karatay', 'Chavli', 'Balaban', 'Balak', 'Boniak',
    'Tugorkan', 'Sharukan', 'Syrchan', 'Otrok', 'Konchak', 'Kobiak', 'Altunopa', 'Köten', 'Bachman', 'Baybars', 'Aybak', 'Kazan', 'Uruz',
    'Beyrek', 'Boghach', 'Dumrul', 'Turali', 'Yigenek', 'Basat', 'Begil', 'Emren', 'Segrek', 'Karajuk', 'Karchar']),
  female: Object.freeze(['Burla', 'Chichek', 'Seljan', 'Kaz', 'Ay', 'Kutlug', 'Yipar', 'Balachuk', 'Aychechek', 'Kichialtun', 'Sevig', 'Sevichuk', 'Asmish',
    'Udret', 'Tirigaltmish', 'Akbala', 'Altun', 'Aybala', 'Aysaru', 'Ayseli', 'Künseli', 'Kümüsh', 'Yunchu', 'Inchibay', 'Kichrekba',
    'Konakbay', 'Severbay', 'Tatlibay', 'Sevdi', 'Yavash', 'Tulun']),
  tribes: Object.freeze(['Kayi', 'Kinik', 'Yazir', 'Döger', 'Dodurga', 'Karkin', 'Eymür', 'Bügdüz', 'Yiva', 'Bayandur', 'Chigil', 'Tuhsi', 'Yagma', 'Basmyl',
    'Bayirku', 'Tongra', 'Yaglakar', 'Toksoba', 'Ölberli', 'Terter', 'Burchogli']),
  prefixes: Object.freeze(['Kara', 'Ak', 'Kyzyl', 'Kök', 'Sary', 'Boz', 'Altyn', 'Temir', 'Tash', 'Kum', 'Tuz', 'Uzun', 'Yangi', 'Eski', 'Ulu', 'Besh', 'Üch',
    'Kosh', 'Ala', 'Shor', 'Kümüsh', 'Arslan', 'Koy', 'Terek']),
  suffixes: Object.freeze(['kala', 'kent', 'tepe', 'köl', 'bulak', 'tash', 'tau', 'kurgan', 'kuduk', 'orda', 'balyk', 'oba']),
  refusedTowns: Object.freeze(['Karakala', 'Karakent', 'Karatepe', 'Karaköl', 'Karabulak', 'Karatash', 'Karatau', 'Karakurgan', 'Karabalyk', 'Karaoba', 'Akkala',
    'Akkent', 'Aktepe', 'Akköl', 'Akbulak', 'Aktash', 'Aktau', 'Akkurgan', 'Akkuduk', 'Akorda', 'Akoba', 'Kyzylkala', 'Kyzyltepe',
    'Kyzylbulak', 'Kyzyltash', 'Kyzylkurgan', 'Kyzylorda', 'Köktepe', 'Kökköl', 'Köktash', 'Kökorda', 'Sarytepe', 'Saryköl', 'Sarytash',
    'Sarytau', 'Saryoba', 'Boztepe', 'Bozköl', 'Boztau', 'Bozoba', 'Altynkent', 'Altyntepe', 'Altynköl', 'Altynbulak', 'Altyntash',
    'Altynorda', 'Temirkent', 'Temirbulak', 'Temirtash', 'Temirtau', 'Tashkala', 'Tashkent', 'Tashbulak', 'Tashtash', 'Tashkurgan',
    'Tashkuduk', 'Kumkala', 'Kumkent', 'Kumtepe', 'Kumtau', 'Kumkurgan', 'Tuzköl', 'Tuzbulak', 'Tuztash', 'Tuzoba', 'Uzunköl',
    'Uzunbulak', 'Uzunoba', 'Yangikala', 'Yangikent', 'Yangitash', 'Yangikurgan', 'Eskikurgan', 'Eskiorda', 'Ulukent', 'Ulutash',
    'Ulutau', 'Beshkent', 'Beshtepe', 'Beshköl', 'Beshbalyk', 'Üchkent', 'Üchtepe', 'Üchköl', 'Üchkurgan', 'Üchkuduk', 'Koshtepe',
    'Koshköl', 'Koshbulak', 'Alatepe', 'Alaköl', 'Alatau', 'Alabalyk', 'Shorkala', 'Shortepe', 'Shorbulak', 'Shorkuduk', 'Kümüshkent',
    'Kümüshtepe', 'Arslankent', 'Arslantepe', 'Arslantash', 'Arslanoba', 'Koytash', 'Terekkuduk']),
});
