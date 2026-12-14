// PEOPLES COUNT 1, unit 2: the East-Asian-inspired culture sorted by the five peoples the owner ruled (N-73 point 1 (d)):
// the mainland's Chinese, Korean and Vietnamese, the islands' Japanese and Filipino. No entry of today's lists was found
// Vietnamese or Filipino. Key in ../scripts/build-peoples.mjs.
const each = (names, v) => Object.fromEntries(names.split(' ').map((n) => [n, v]));
const JA = 'Japanese|S', KO = 'Korean|L||one syllable of a given name of two', MODJ = 'Japanese|L|A|a modern given name',
  KOJ = 'Japanese|L|A|the -ko form, common only from the modern age', MODK = 'Korean|S|A|a modern given name', MODC = 'Chinese|L|A|a modern given name';
export const SORT = {
  settlementPrefixes: { D: 'Chinese|S', O: { Kita: JA, Nishi: JA } },
  settlementSuffixes: { D: 'Chinese|S' },
  maleNames: { D: 'Chinese|S', O: {
    ...each('Chen Guo Han Li Lin Wu Xu Yang Zheng Zhou Zhu', 'Chinese|L||chiefly a family name'),
    Jun: 'Chinese|L|SH|also Korean', Yong: 'Chinese|L|SH|also Korean', Dong: 'Korean|L|SH|also Chinese', Min: 'Korean|L|SH|also Chinese',
    Yun: 'Korean|L|SH|also Chinese', Ren: 'Japanese|L|A,SH|a modern Japanese name, also Chinese',
    Akira: 'Japanese|L', Daisuke: 'Japanese|L', Fujio: 'Japanese|L|A', Genji: 'Japanese|S|I|a clan\'s name and a hero of the tales',
    Haruto: MODJ, Ichiro: JA, Jiro: JA, Kenji: 'Japanese|L', Masao: 'Japanese|L|A', Noboru: 'Japanese|L', Saburo: JA, Takeshi: 'Japanese|L',
    Uto: 'Japanese|U', Yuki: 'Japanese|L|SH|borne by both sexes',
    ...each('Byung Cheol Eun Gwon Ho Hyun Il Jae Jong Ki Myung Oh Sang Soo Tae Won', KO),
    Bolin: MODC, Dewei: MODC, Enlai: 'Chinese|S|A|the modern statesman\'s name', Fengyi: 'Chinese|L', Guangwei: MODC, Hao: 'Chinese|L',
    Jiahao: 'Chinese|S|A|a modern given name', Kang: 'Chinese|L', Liangjie: 'Chinese|L', Minghao: MODC, Nianzu: 'Chinese|L', Pengfei: MODC,
    Qinglong: 'Chinese|L||the Azure Dragon of the four symbols', Ruixiang: 'Chinese|L', Shaohua: MODC, Tianhao: MODC, Wenhao: MODC,
    Xiangyu: 'Chinese|L||a famous general\'s name', Yifan: MODC, Zhiwei: MODC, Zuochen: 'Chinese|U',
    Souta: MODJ, Haruki: MODJ, Naoki: MODJ, Isamu: 'Japanese|L', Hiroshi: 'Japanese|L', Daichi: MODJ, Ryota: MODJ, Satoshi: 'Japanese|L',
  } },
  femaleNames: { D: 'Chinese|S', O: {
    Jun: 'Chinese|L|SH|also Japanese', Ai: 'Japanese|L|SH|also Chinese',
    Akemi: 'Japanese|L|A', Chiyo: JA, Emiko: KOJ, Fumiko: KOJ, Hanako: KOJ, Isako: 'Japanese|L', Kazuko: KOJ, Keiko: KOJ, Midori: 'Japanese|L',
    Natsuko: KOJ, Noriko: KOJ, Reiko: KOJ, Sakura: MODJ, Tomoko: KOJ, Umeko: KOJ, Yoko: KOJ, Yoshiko: KOJ,
    Chae: KO, Dawon: 'Korean|S|A|a modern native name', Eun: KO, Hana: 'Korean|L|SH|also Japanese', Hyunji: MODK, Ji: KO, Jiyeon: MODK,
    Seoyeon: MODK, Minjung: MODK, Narae: 'Korean|S|A|a modern native name', Sohee: MODK, Sujin: MODK, Yuna: MODK,
    Bixia: 'Chinese|L|F|a goddess of Mount Tai', Chunhua: 'Chinese|L', Daiyu: 'Chinese|L||the heroine of an eighteenth century novel', Fenghua: 'Chinese|L',
    Guiying: 'Chinese|L', Huilan: 'Chinese|L', Jiangli: 'Chinese|L', Lingling: MODC, Manchu: 'Chinese|S|I|a people\'s name, not a given name',
    Nuan: 'Chinese|L', Peiyun: 'Chinese|L', Qiong: 'Chinese|L', Ruihua: 'Chinese|L', Shufen: MODC, Tianmei: 'Chinese|L', Wanru: MODC,
    Xiaoling: MODC, Yafang: MODC, Zixuan: 'Chinese|S|A|a modern given name',
    Riko: MODJ, Setsuko: KOJ, Tama: 'Japanese|L', Ukon: 'Japanese|S||a lady of the Heian court', Yuki: 'Japanese|L|SH|borne by both sexes',
    Haruka: MODJ, Natsuki: MODJ, Miho: MODJ, Asuka: MODJ, Koharu: MODJ,
  } },
  surnames: { D: 'Chinese|S', O: {
    ...each('Sato Suzuki Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Yamaguchi Matsumoto Inoue Kimura Hayashi Shimizu Yamazaki',
      'Japanese|L|A|a family name few bore before the modern age'),
    ...each('Kim Lee Park Choi Jung Kang Cho Yoon Lim Oh Shin Kwon Jang Im Ryu Bae Moon Gang', 'Korean|S||in a modern spelling'),
    Han: 'Korean|S|SH|also Chinese', An: 'Korean|S|SH|also Chinese', Song: 'Chinese|S|SH|also Korean', Mao: 'Chinese|L||also the modern chairman\'s name',
  } },
  titles: { D: 'Chinese|L', O: {
    Zhixian: 'Chinese|S', Fashi: 'Chinese|S|F|a master of a faith', Baifu: 'Chinese|U', Zhuhou: 'Chinese|S', Furen: 'Chinese|S', Shangren: 'Chinese|S',
    Xueshi: 'Chinese|S', Daoshi: 'Chinese|S|F|a Taoist priest', Jichaguan: 'Chinese|S|A|a modern word', Shiye: 'Chinese|S', Duwei: 'Chinese|S',
    'Da Fashi': 'Chinese|L|F|a master of a faith', 'Shenpao Zhanshi': 'Chinese|U|I', 'Gangwu Tishidian': 'Chinese|U|I',
    Guanli: 'Chinese|S|A|a modern word, to manage', Pansidian: 'Chinese|U|I', Shudi: 'Chinese|U', Yishi: 'Chinese|S|A|a modern word',
    Qianzhuang: 'Chinese|S|I|a money shop, not a person', Gonghuizhang: 'Chinese|S|A|a modern word', Shuishou: 'Chinese|U|I|reads as sailor',
    Zhongjianren: 'Chinese|S|A|a modern word', 'Zousi Zhe': 'Chinese|L|A', 'Lianjin Shi': 'Chinese|L|A|a modern word', 'Zhousha Shi': 'Chinese|U|I',
  } },
  offices: { D: 'Japanese|S', O: {
    Nanushi: 'Japanese|S|A|of the Edo age', Toshiyori: 'Japanese|S|A|of the Edo age', Tairo: 'Japanese|S|A|of the Edo age',
    Kumigashira: 'Japanese|L', Obangashira: 'Japanese|L',
  } },
  honorifics: { D: 'Japanese|S' },
};
