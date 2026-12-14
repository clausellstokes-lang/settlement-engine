// PEOPLES COUNT 1, unit 2: the South-Asian-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: Indo-Aryan (the north: Sanskrit and its heirs) and Dravidian (the south: Tamil, Telugu,
// Kannada, Malayalam). Sanskrit names borne across the subcontinent are Indo-Aryan and SHARED. Persian strays are the
// Arabic-inspired culture's. One title judged disparaging is held by its key alone.
const each = (names, v) => Object.fromEntries(names.split(' ').map((n) => [n, v]));
const IA = 'Indo-Aryan|S', SK = 'Indo-Aryan|S|SH|Sanskrit, borne across the subcontinent', MOD = 'Indo-Aryan|S|A,SH|a modern given name',
  GOD = (what) => `Indo-Aryan|S|F,SH|${what}`, DR = 'Dravidian|S';
export const SORT = {
  settlementPrefixes: { D: SK, O: {
    ...each('Vishnu Shiva Brahma Indra Surya Uma Radha', GOD('a god\'s or a goddess\'s name')), Veda: GOD('the scriptures\' name'),
    Ganga: GOD('the river and its goddess'), Kashi: 'Indo-Aryan|L|SH|the holy city', Puri: 'Indo-Aryan|L|SH', Dharma: 'Indo-Aryan|L|SH',
  } },
  settlementSuffixes: { D: 'Indo-Aryan|S|SH', O: {
    puram: 'Dravidian|S|SH|the southern form of pura', thal: 'Indo-Aryan|L', pat: 'Indo-Aryan|L', garh: IA, halli: DR, palli: DR, mala: 'Dravidian|L',
    varam: DR, valli: DR, kota: DR, peta: DR, agam: 'Dravidian|L', wadi: 'Indo-Aryan|S||Marathi', peth: 'Indo-Aryan|S||Marathi', bari: 'Indo-Aryan|L||Bengali',
    bagh: 'Persian|S|C:arabic,SH|a Persian garden', ganj: 'Persian|S|C:arabic,SH|Indo-Persian', abad: 'Persian|S|C:arabic,SH|Indo-Persian',
    grad: "Rus'|S|C:slavic", nand: 'Indo-Aryan|U',
  } },
  maleNames: { D: SK, O: {
    ...each('Aarav Akash Amitabh Gaurav Ishan Jatin Manish Naresh Nikhil Pankaj Pradeep Prakash Prashant Rajesh Rakesh Ramesh Rohit Sanjay Santosh Satish Suresh Umesh Vinod Vipin Yogesh Lokesh Hemant Veerendra Dayaram Jagdish Yash Atharva Dhruv Jai Satyajit', MOD),
    Raj: 'Indo-Aryan|S|A,SH|a modern short form', Kapildev: 'Indo-Aryan|S|A,I|a modern cricketer\'s name run together',
    Kumar: 'Indo-Aryan|L|I,SH|a title, prince; borne as a name\'s second part', Pandit: 'Indo-Aryan|S|I|a title, not a name',
    Laxman: 'Indo-Aryan|S|A,SH|a modern spelling of Lakshmana', Om: GOD('the sacred syllable'), Omkara: GOD('the sacred syllable'),
    ...Object.fromEntries('Ganesh Krishna Shiv Vishnu Ram Hari Jagannath Harihara Chitragupta Balarama Parshuram Ishwar Varun'.split(' ').map((n) => [n, GOD('a god\'s name')])),
    Murugan: 'Dravidian|S|F|a god\'s name', Subramanya: 'Dravidian|L|F|a god\'s name', Narayanan: 'Dravidian|L||the Tamil form',
    Tukaram: 'Indo-Aryan|L||Marathi, a seventeenth century saint', Dev: 'Indo-Aryan|L|SH', Devraj: 'Indo-Aryan|L|SH', Siddharth: 'Indo-Aryan|L|SH',
    Kalyan: 'Indo-Aryan|L|SH', Raghuvir: 'Indo-Aryan|L|SH', Chandrasekhar: 'Indo-Aryan|L|SH', Dharmaraj: 'Indo-Aryan|L|SH',
  } },
  femaleNames: { D: SK, O: {
    ...each('Aarti Ananya Anita Anjali Archana Bhavana Deepa Diya Esha Jyoti Kalpana Kavya Kiran Manju Pooja Priya Rekha Savita Sneha Sunita Supriya Swati Vandana Nirmala Shobha Sheela Sona Sudha Mamata Madhuri Chhaya Dhara', MOD),
    Indira: 'Indo-Aryan|L|A,SH', Meena: 'Indo-Aryan|L|SH', Usha: 'Indo-Aryan|L|SH',
    Geetha: 'Dravidian|L|SH|a southern spelling', Pavithra: 'Dravidian|L|A|a southern spelling', Gangamma: 'Dravidian|S||Kannada and Telugu',
    Chandravathi: 'Dravidian|L|SH|a southern spelling', Yashodha: 'Dravidian|L|SH|a southern spelling', Vijayalakshmi: 'Dravidian|L|SH',
    ...Object.fromEntries('Durga Ganga Lakshmi Parvati Radha Saraswati Sita Annapurna Gayatri Yamuna'.split(' ').map((n) => [n, GOD('a goddess\'s name')])),
    Kaikeyyi: 'Indo-Aryan|L|I,SH|a misspelled Kaikeyi', Ekaparnika: 'Indo-Aryan|U|I', Anusaya: 'Indo-Aryan|L|SH', Suvarchala: 'Indo-Aryan|L|SH',
    Vasudhara: 'Indo-Aryan|L|SH', Nalayani: 'Indo-Aryan|L|SH', Hemavati: 'Indo-Aryan|L|SH',
  } },
  surnames: { D: 'Indo-Aryan|L||a caste or family name, fixed as a family name in a later age', O: {
    ...each('Banerjee Chatterjee Mukherjee', 'Indo-Aryan|S|A|an anglicized form of the British age'), Bose: 'Indo-Aryan|S|A|anglicized',
    Tagore: 'Indo-Aryan|S|A|anglicized Thakur, and a poet\'s name', Kaur: 'Indo-Aryan|S|A,F|a Sikh woman\'s name, of 1699 and after',
    Singh: 'Indo-Aryan|L|SH|Rajput, later Sikh', Jain: 'Indo-Aryan|S|F|the faith\'s own name', Sarkar: 'Persian|L|C:arabic|a Persian title',
    Bakshi: 'Persian|L|C:arabic', Shah: 'Persian|L|C:arabic,SH|borne by Gujarati merchants', Wali: 'Arab|L|C:arabic|Kashmiri, from the Arabic',
    Chaudhary: 'Indo-Aryan|L|A', Choudhry: 'Indo-Aryan|L|A', Kumar: 'Indo-Aryan|L|A,I|a given name as a family name', Devdas: 'Indo-Aryan|L|A',
    ...each('Rao Narayanan Rajan Balan', 'Dravidian|L'), ...each('Reddy Naidu Iyer Iyengar Nair Pillai', DR), Oommen: 'Dravidian|S||Malayali Christian',
    Srinivasan: 'Dravidian|L|A|a father\'s name as a family name', Subramanian: 'Dravidian|L|A|a father\'s name as a family name', Nayak: 'Indo-Aryan|L|SH',
    ...each('Bhatt Bhat Trivedi Upadhyay Shastri Acharya Goswami Thakur Varma Gupta Das Giri Seth Chakravarti Mukhopadhyay Ghosh', 'Indo-Aryan|S'),
  } },
  titles: { D: 'Indo-Aryan|L', O: {
    '@titles.smuggler': 'SLUR', Prabandha: 'Indo-Aryan|U|I|a word for management', Purohit: 'Indo-Aryan|S|F|a family priest', Raja: IA, Rani: IA,
    Shreshtha: IA, Pandit: IA, Tantrika: 'Indo-Aryan|S|F|a practitioner of a faith\'s rites', Dharmarakshaka: 'Indo-Aryan|U|I,F', Acharya: IA,
    Mahapurohit: 'Indo-Aryan|L|F', Kshatriya: 'Indo-Aryan|S|I|a caste\'s name, not an office', Bandaragara: 'Indo-Aryan|U|I', Adhyaksha: IA,
    Lekhaka: IA, Vaidya: IA, Sreshi: 'Indo-Aryan|U', Dalal: 'Persian|L|C:arabic|from the Arabic', Mantri: IA,
  } },
  offices: { D: IA, O: {
    Samrajni: 'Indo-Aryan|L', Faujdar: 'Persian|S|C:arabic,A|a Mughal office', Subahdar: 'Persian|S|C:arabic,A|a Mughal office',
    Sarpanch: 'Indo-Aryan|L|A', Nagarsheth: 'Indo-Aryan|L||Gujarati', Jetthaka: 'Indo-Aryan|S||Pali and Prakrit, a guild\'s head',
  } },
  honorifics: { D: IA, O: { Purohit: 'Indo-Aryan|S|F|a family priest' } },
};
