/**
 * data/readyLines/defenseHooks.js: READY LINES FOR A HOOK OF DEFENCE (QUILLS 2, the owner's order of 2026-12-22; for the owner's striking).
 * The forge writes one hook for each cause that stands (generators/safetyProfile.js, `plotHooks`); a maker who wants another of the same
 * cause picks one of these. Read by domain/editKit/ready/safety.js alone: no birth draws them.
 *
 * A HOOK hands the maker a start: someone who wants something, what stands in the way, and a thing that can be done now. It gives no answer.
 * The cause of a hook that stands is read off its own words (ready/safety.js), for the record keeps it as a plain sentence.
 */
export const DEFENSE_HOOK_LINES = Object.freeze({
  /** Those in charge rob: the family that wants evidence of tax extortion. */
  'state predation': Object.freeze([
    'A clerk has copied out the true account of what was seized and wants it carried away tonight, but every bag is searched on the way out.',
    'One of those who did the seizing is ashamed of what was taken from a widow, and will say where it is kept if somebody else fetches it.',
    'The next house to be searched has been chosen, and the family has until dusk to move the thing it cannot afford to have found.',
    'A man was fined for an offence that does not exist. He refuses to pay, everyone is watching, and the collectors come back in the morning.',
    'An official offers to strike a name off the list in return for a small errand, and will not say whose house the errand leads to.',
    'Someone wants the families of those who disappeared to speak out together. Each of them is willing, if another speaks first.',
    'The official who does the extorting has lost the account book that proves it, and offers a reward to whoever brings it back unread.',
    'A cook knows when a prisoner who was never charged will be moved, and by what way, and wants a safe place to live in return for telling.',
  ]),
  /** Crime rules: the only authority here is no authority. */
  'criminal governance': Object.freeze([
    'A shopkeeper has decided not to pay this month. The collector comes tomorrow, and the neighbours want to know who will be standing there.',
    'The people who run the place want a stolen thing found. Their own thieves swear that they did not take it, so an outsider must ask.',
    'One of the collectors wants to leave that life and knows too much to be let go, and those who watch the way out know his face.',
    'An envoy has come to see how the place is governed, and everyone has been told what to say. Someone wants the envoy to hear the rest.',
    'Two collectors have called for the same money, each sent by a different master, and the family can pay only one of them.',
    'A boy has stolen from the wrong people and does not know it yet. Someone who does know wants the thing put back before it is missed.',
    'The name of the one who gives the orders is being painted on doors at night. The order is to find the painter, and the painter is a child.',
    "The strongbox with everyone's protection money has been emptied, and its owners give the place until tomorrow night to say who did it.",
  ]),
  /** Forbidden magic is bought and sold: the part missing from the wizard's tower. */
  'forbidden magic': Object.freeze([
    'A sealed jar was brought to the wrong house. The family has opened it a little, and the people who ordered it are on their way.',
    'Someone bought a borrowed face and now cannot take it off. The maker is in hiding, and the wedding is tomorrow.',
    'Somebody is buying up one common herb at any price. The herb-seller has worked out what it is for, and is frightened to say so.',
    'A forbidden book was sold leaf by leaf, and someone wants the last leaf bought before the person who has all the others finds it.',
    'A dealer in forbidden things wants to be got safely away and offers a list of customers. Several of the customers have heard about it.',
    'Something is knocking in a cellar, and the owner will not say what he agreed to store there or for whom.',
    'A curse was paid for, and the buyer has thought better of it. It falls tonight, and the one who sold it cannot be found.',
    'A healer has been offered a cure that works. The seller will not say what is in it, and the sick are waiting for an answer.',
  ]),
  /** False relics: the pilgrim who paid a fortune. */
  'false relics': Object.freeze([
    'A healing has been announced for tomorrow, and the man who is to be healed wants to confess tonight that he was never ill.',
    "The relic that cures people is a sheep's bone, and people are being cured. The one who carved it wants to know what to do.",
    'A dying woman has left everything to a holy man nobody can trace, and her daughter wants him found before the will is read.',
    'Alms were gathered for a house of the sick that does not exist, and those who gave have set out to visit it.',
    "The owners of the same relic have met. Each wants the other's proved false, and each has offered to pay for the proof.",
    'A seller of false pardons has found one with a true signature among them, and wants to know who put it there.',
    'A box of offerings has been opened and is full of stones. Its keeper wants to know why before the faithful are told.',
    'A pedlar of holy water has been chased here by people who drank it. He begs for a hiding place, and offers to name the one who fills the bottles.',
  ]),
  /** Traders and thieves are the same people: the guild merchant who pays for what the guild forbids. */
  'traders and thieves': Object.freeze([
    "A clerk has found the second set of accounts and understands it. The clerk's master has sent an invitation to supper, for one.",
    'A carter swears that the load he was paid to lose is still in his shed, and that the people who paid him are coming to see for themselves.',
    'A trader who will not cheat can find nobody to carry his goods. He offers good pay to have them taken tonight, and says what happened to the last cart.',
    'Goods bought honestly turn out to be stolen. The buyer wants the true owner found, before the seller hears that anyone is asking.',
    'Two rich traders have each hired somebody to rob the other on the same night, and the servant who knows both plans is frightened.',
    'False weights have been found in the shop of a trader everyone respects. A rival wants them shown, and the trader will pay to have them lost.',
    "Someone who has bought up the neighbours' debts will forgive one of them to whoever brings a certain letter out of a certain house.",
    'A merchant wants to be robbed, convincingly and by tomorrow, and grows vague when asked what will be missing from the chest.',
  ]),
  /** Smuggling: the four hooks of the smugglers. */
  smuggling: Object.freeze([
    'A load is due tonight and the guide has broken a leg. He will tell the way to somebody he trusts, and he does not trust anyone yet.',
    'A crate was left in the wrong shed. It hums at night, and the owner of the shed wants it gone before anyone learns that he looked inside.',
    "Someone is putting a chalk mark on the smugglers' hiding places, a new one each night. The smugglers want to know who, and so do their neighbours.",
    'A child followed the lights the smugglers use and has not come home. Those who know the way they take will not admit that there is one.',
    'The smugglers will take a person out for a price. Somebody has paid it, and somebody else is offering more to have that person left behind.',
    'A trader was sold smuggled goods that carry the mark of a dead friend, and wants to know whose cellar they came through.',
    "A smuggler's widow has found his book of names and dates, and people she hardly knows have begun to bring her presents.",
    'There was medicine in the last load, and it was taken with the rest. A family that needs it by tomorrow knows where it is being kept.',
  ]),
  /** One person leads both the prayers and the armed men. */
  'a holy war': Object.freeze([
    'The armed men are to march at dawn on a holy errand, and the scout who saw the place says that nobody is there but shepherds.',
    'Someone wants the march put off by a day. The commander listens to omens, and will be out looking for one tonight.',
    'One of the armed men refused an order and gave a holy verse as his reason. He is to be judged in the morning by the one who taught it to him.',
    'The commander says that the enemy was named in a dream. A servant says that it was read out from a letter, and knows where the letter is.',
    'Those who give to the holy cause are blessed by name. A family that gave nothing has found its door marked, and wants company tonight.',
    'More weapons have been blessed than there are hands here to carry them, and someone wants to know who the rest are for.',
    'A prisoner is offered freedom if he will swear to the faith and carry a spear. He wants to know what became of the last one who did.',
    'An old teacher of the commander has come to argue against the fighting, and has been kept waiting outside since yesterday.',
  ]),
  /** The merchants' own armed men hold somebody. */
  "the merchants' guards": Object.freeze([
    "The merchants' guards are holding a man who can prove that they robbed him, and his brother wants him out before they find the proof.",
    "One of the merchants' guards has seen what is in the store he guards, and cannot sleep. He will open the door once, tonight.",
    "The merchants' guards have not been paid, and have let it be known which doors will not be watched tomorrow night.",
    "A beggar was beaten by the merchants' guards for sitting in the wrong place. Those who saw it will say so if somebody stands beside them.",
    'Two private companies mean to settle a quarrel by force tomorrow, and the family that lives between them can get nobody to listen.',
    "A merchant's daughter is kept indoors by her father's guards for her own safety. She has thrown out a note asking what she is safe from.",
    "The captain of the merchants' guards believes that somebody else is paying one of his own, and cannot ask without all of them hearing of it.",
    'Goods are being seized on the way in to pay a toll that nobody has heard of. A driver who lost his load wants to see who signed for it.',
  ]),
});
