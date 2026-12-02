// READER 127-5: THE SYMMETRIC MASK of 127's words (OWNER-VETO-127.md: the forms, the honorifics, the house names, the Faith tab,
// the income rows), applied to BOTH sides so a line output and a tip output that differ only by 127's words are equal. Every
// variant of one face or phrase becomes one token. Ordered longest first. The office word "Elder Priest(ess)" is a token too.
const R = [
  [/\b(?:elder priestess|elder priest)\b/gi, '<EP>'],
  [/\b(?:senior priestess|senior priest|dean)\b/gi, '<DEAN>'],
  [/\b(?:chief priestess|chief priest|lord bishop|bishop)\b/gi, '<BISHOP>'],
  [/\b(?:keeper of the sick|brother hospitaller|sister hospitaller|hospitaller|infirmarian)\b/gi, '<HOSP>'],
  [/\b(?:granary keeper|granary reeve|granger)\b/gi, '<GRAN>'],
  [/\b(?:peat-master|peat-reeve)\b/gi, '<PEAT>'],
  [/\b(?:overseer|reeve)\b/gi, '<REEVE>'],
  [/\b(?:priestess|priest|vicar|pastor|reverend)\b/gi, '<PRIEST>'],
  [/\b(?:grand temple|great cathedral)\b/gi, '<GRAND>'],
  [/\b(?:great temple|cathedral)\b/gi, '<GREAT>'],
  [/\b(?:monastic house|monastery or friary)\b/gi, '<MON>'],
  [/\b(?:houses of worship|parish churches)\b/gi, '<HOWS>'],
  [/\b(?:house of worship|parish church)\b/gi, '<HOW>'],
  [/\b(?:temple tithes|church tithes)\b/gi, '<TITHE>'],
  [/\b(?:birth-attendant|goodman|goodwife|householder)\b/gi, '<GOOD>'],
  [/\b(?:father abbot|mother abbess|lord abbot|lady abbess|senior abbot|senior abbess|abbot|abbess)\b/gi, '<ABBOT>'],
  [/(<\w+>|\bthe boat-master) and Headman\b/g, '$1'],
];
export const mask127 = (s) => { let t = String(s); for (const [re, to] of R) t = t.replace(re, to); return t; };
