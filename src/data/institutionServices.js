/**
 * institutionServices.js
 * Service definitions for all catalogued institutions.
 * Format: { "Institution Name": { "Service Name": { on, p, desc } } }
 * Separated from tradeGoodsData.js to keep that file manageable.
 */

// Shared phrases hoisted once (train EM-T15's worker buy-back, judgment 203): each is spelled here and referenced below; the exported tables are byte-identical.
const APPRENTICESHIP_PLACEMENT = "Apprenticeship placement";
const APPRENTICESHIP_PROGRAMS = "Apprenticeship programs";
const BLACK_MARKET_BAZAAR = "Black market bazaar";
const CARAVAN_ORGANIZATION = "Caravan organization";
const CIVIC_ADMINISTRATION = "Civic administration";
const COMBAT_INSTRUCTION = "Combat instruction";
const COMMUNAL_DECISIONS = "Communal decisions";
const CONTRACT_WITNESSING = "Contract witnessing";
const CUSTOM_COMMISSIONS = "Custom commissions";
const DIPLOMATIC_FUNCTIONS = "Diplomatic functions";
const DISPUTE_RESOLUTION = "Dispute resolution";
const EQUIPMENT_PURCHASE = "Equipment purchase";
const GLADIATORIAL_COMBAT = "Gladiatorial combat";
const HISTORICAL_RESEARCH = "Historical research";
const HUNTING_GUIDE_HIRE = "Hunting guide hire";
const INFORMATION_BROKERAGE = "Information brokerage";
const MEMORIAL_INSCRIPTION = "Memorial inscription";
const PASSENGER_TRANSPORT = "Passenger transport";
const POLITICAL_LOBBYING = "Political lobbying";
const QUALITY_CERTIFICATION = "Quality certification";
const RELIGIOUS_SERVICES = "Religious services";
const SECURE_COMMUNICATIONS = "Secure communications";

export const INSTITUTION_SERVICES = {
  // data-tables-1: dedicated civic-register services for the anchor GOVERNMENT
  // institutions at each tier. Without these they fuzzy-matched to absurd menus
  // (Household elder → druidic consultation, Village elder → music lessons, City
  // administration → grain storage) — register-breaking on the product's most
  // common output. These are the highest-baseChance picks at their tiers.
  "Household elder": {
    "Dispute mediation": { on: true, p: 1.0, desc: "Settles quarrels between households by custom" },
    [COMMUNAL_DECISIONS]: { on: true, p: 0.9, desc: "Calls and chairs the gathering of families" },
    "Record of custom": { on: true, p: 0.8, desc: "Keeps the memory of boundaries, debts, and old agreements" },
    "Hospitality": { on: true, p: 0.6, desc: "Receives travellers and speaks for the settlement" }
  },
  "Village headman": {
    "Dispute mediation": { on: true, p: 1.0, desc: "Judges disputes over land, livestock, and debt" },
    "Communal labour": { on: true, p: 0.9, desc: "Organizes shared work: harvest, repairs, the common fields" },
    "Tithe and dues": { on: true, p: 0.8, desc: "Collects the dues owed and the tithe", needs: ["institution: temple"] }, // TAIL-SERVICES-3 (05233): the atom admits a parish church or a shrine; the line names no temple. BAR5-MARKS (C42840, LAW 4): no lord the record does not hold (a headman's village of escaped serfs owes no lord)
    "Record of custom": { on: true, p: 0.7, desc: "Holds the customary law of the village" }
  },
  "Village elder": {
    "Dispute mediation": { on: true, p: 1.0, desc: "Arbitrates quarrels before they come to judgement" }, // TAIL-SERVICES-3 (X9 08236): no village that prints it holds a lord or a court
    [COMMUNAL_DECISIONS]: { on: true, p: 0.9, desc: "Convenes the village moot on shared matters" },
    "Marriage and inheritance": { on: true, p: 0.7, desc: "Witnesses betrothals and settles inheritance by custom" },
    "Record of custom": { on: true, p: 0.8, desc: "Remembers precedent, boundaries, and communal rights" }
  },
  "Town council": {
    "Bylaws and ordinances": { on: true, p: 1.0, desc: "Enacts and enforces the town's own rules" },
    "Dispute adjudication": { on: true, p: 1.0, desc: "Hears the town's civil pleas at the council bench" },
    "Market charter and tolls": { on: true, p: 0.9, desc: "Grants stalls, sets tolls, licenses the market", needs: ["market"] },
    "Public works": { on: true, p: 0.7, desc: "Walls, wells, roads, and the watch", needs: ["walls","watch"] },
    "Record of custom": { on: true, p: 0.8, desc: "Keeps the charter, rolls, and civic archive" }
  },
  "City administration": {
    [CIVIC_ADMINISTRATION]: { on: true, p: 1.0, desc: "Runs the offices, wards, and officers of the city" },
    "Taxation and tolls": { on: true, p: 1.0, desc: "Assesses and collects taxes, tolls, and customs" },
    "Licensing and charters": { on: true, p: 0.9, desc: "Grants guild, market, and trade privileges", needs: ["guild","market"] },
    "Courts and adjudication": { on: true, p: 0.9, desc: "Maintains the civil and mercantile courts" },
    "Public works": { on: true, p: 0.8, desc: "Walls, aqueducts, sanitation, and the watch", needs: ["walls","watch"] },
    "Public records": { on: true, p: 0.8, desc: "Registers deeds, wills, births, and freemen" }
  },

  "Market": {
    "Price discovery": { on: true, p: 1.0, desc: "Fair prices, because the sellers compete" },
    "Trade facilitation": { on: true, p: 1.0, desc: "Bring buyers and sellers together" },
    "Quality standards": { on: true, p: 0.8, desc: "Prevent fraud and poor goods" },
    "News and information": { on: true, p: 0.7, desc: "Gossip, trade news, and who wants what" }
  },
  
  "Guild Hall": {
    "Quality control": { on: true, p: 1.0, desc: "Maintain craft standards" },
    [APPRENTICESHIP_PROGRAMS]: { on: true, p: 0.9, desc: "Teach the young a trade" },
    "Trade regulation": { on: true, p: 1.0, desc: "Enforce monopolies and rules" },
    "Member support": { on: true, p: 0.8, desc: "Funeral money, and help for disabled members" },
    "Price fixing": { on: false, p: 0.6, desc: "Agree on prices (may be illegal)" }
  },



  "Inn/Tavern": {
    "Lodging": { on: true, p: 1.0, desc: "Rooms for travellers" },
    "Meals and drink": { on: true, p: 1.0, desc: "Food and ale" },
    "Stabling": { on: true, p: 0.8, desc: "Horse care" },
    "Message relay": { on: true, p: 0.7, desc: "Letters left here and passed on" },
    "Gambling": { on: false, p: 0.4, desc: "Dice, cards (may be illegal)" },
    "Hiring hall": { on: true, p: 0.6, desc: "Find workers, mercenaries" }
  },

  "Church/Temple": {
    [RELIGIOUS_SERVICES]: { on: true, p: 1.0, desc: "Rites, prayer, observances" },
    "Education (basic)": { on: true, p: 0.8, desc: "Reading, writing for some" },
    "Poor relief": { on: true, p: 0.9, desc: "Charity for destitute" },
    "Record keeping": { on: true, p: 1.0, desc: "Births, deaths, marriages" },
    "Sanctuary": { on: true, p: 0.9, desc: "Legal protection on holy ground" },
    "Medical care (basic)": { on: true, p: 0.6, desc: "Herbalism, prayer healing", tendsSick: true }
  },

  "Mill": {
    "Grain milling": { on: true, p: 1.0, desc: "Grind grain into flour" },
    "Fulling cloth": { on: false, p: 0.4, desc: "Thicken woven cloth", needs: ["institution: mill", "river"] }, // CENSUS-4b (the chair, item 2): "(if water mill)" became its declaration
    "Sawing timber": { on: false, p: 0.3, desc: "Cut logs into planks", needs: ["institution: mill"] } // CENSUS-4b (the chair, item 2): "(if saw mill)" became its declaration
  },

  "Courthouse": {
    "Civil disputes": { on: true, p: 1.0, desc: "Settle contract/property issues" },
    "Criminal trials": { on: true, p: 1.0, desc: "Judge crimes" },
    "Notary services": { on: true, p: 0.9, desc: "Witness contracts, wills" },
    "Legal education": { on: false, p: 0.5, desc: "Train lawyers" }
  },

  "Banking House": {
    "Money changing": { on: true, p: 1.0, desc: "Currency exchange" },
    "Loans": { on: true, p: 0.9, desc: "Lend money (at interest)" },
    "Deposit accounts": { on: true, p: 0.8, desc: "Store wealth safely" },
    "Letters of credit": { on: true, p: 0.7, desc: "Long-distance payments" },
    "Insurance": { on: false, p: 0.4, desc: "Merchants pool their risks" }
  },

  "University": {
    "Higher education": { on: true, p: 1.0, desc: "Degrees in theology, law, medicine, arts" },
    "Research": { on: true, p: 0.7, desc: "Advance knowledge" },
    "Publishing": { on: true, p: 0.6, desc: "Produce scholarly texts" },
    "Certification": { on: true, p: 1.0, desc: "Vouch for a person's training" }
  },

  "Hospital": {
    "Medical treatment": { on: true, p: 1.0, desc: "Care for sick and injured", tendsSick: true },
    "Surgery": { on: true, p: 0.6, desc: "Simple surgery", tendsSick: true },
    "Quarantine": { on: true, p: 0.8, desc: "Keep the contagious apart" },
    "Medical training": { on: true, p: 0.5, desc: "Train physicians" }
  }
,

  "Blacksmith": {
    "Tool repair": { on: true, p: 1.0, desc: "Fix agricultural implements and household tools" },
    "Horseshoeing": { on: true, p: 1.0, desc: "Shoes for cart horses and any other working horse" }, // TAIL-SERVICES-3 (07253): no town that prints it holds cavalry
    "Weapon creation": { on: true, p: 0.7, desc: "Simple arms, hunting knives, farm tools" },
    "Armour repair": { on: true, p: 0.6, desc: "Patch chainmail, straighten plate" },
    "Metalworking training": { on: true, p: 0.5, desc: "Take on apprentices" }
  },

  "Specialist Craftsmen": {
    "Quality weapons and armour": { on: true, p: 0.9, desc: "Arms of the best make, for wealthy clients" },
    "Fine metalwork": { on: true, p: 0.8, desc: "Jewellery, decorative pieces, precision instruments" },
    [CUSTOM_COMMISSIONS]: { on: true, p: 0.7, desc: "Work made to the customer's order" },
    "Masterwork items": { on: false, p: 0.4, desc: "The finest pieces they make, sought by adventurers" }
  },

  "Craft Guild District": {
    "Manufactured goods (bulk)": { on: true, p: 1.0, desc: "Cloth, leather, pottery, woodwork in volume" },
    "Processed textiles": { on: true, p: 0.9, desc: "Finished fabrics, dyed cloth" },
    "Trade goods for export": { on: true, p: 0.8, desc: "Guild-certified goods for regional markets" },
    "Apprenticeship and training": { on: true, p: 0.7, desc: "More than one craft is taught" }
  },

  "Wizard Tower": {
    "Spellcasting (minor)": { on: true, p: 0.8, desc: "Cantrips, light spells, minor enchantments for coin" },
    "Magical identification": { on: true, p: 0.9, desc: "Identify magical items, detect curses" },
    "Magical research access": { on: false, p: 0.5, desc: "Use library, consult wizard" },
    "Arcane scribing": { on: true, p: 0.6, desc: "Scroll creation, spell copying" }
  },

  "Mages District": {
    "Spellcasting services (1st-6th)": { on: true, p: 0.9, desc: "Wide range of arcane services for hire" },
    "Magical item market": { on: true, p: 0.8, desc: "Buy, sell, trade enchanted goods" },
    "Arcane research": { on: true, p: 0.7, desc: "Library access, consultation with specialists" },
    "Enchanting services": { on: true, p: 0.7, desc: "Imbue items with magical properties" },
    "Alchemical products": { on: true, p: 0.8, desc: "Potions, reagents, transmuted materials" }
  },

  "Alchemist": {
    "Potions and elixirs": { on: true, p: 1.0, desc: "Healing potions, antidotes, stimulants" },
    "Alchemical reagents": { on: true, p: 0.9, desc: "Components for spellcasting and crafting", needs: ["magic"] },
    "Poisons (discreet)": { on: false, p: 0.4, desc: "Available to trusted customers" },
    "Smoke and flash powder": { on: true, p: 0.6, desc: "Signalling, distraction, mining use" }
  },

  
  "Enchanter": {
    "Weapon enchantment": { on: true, p: 0.8, desc: "+1 quality, elemental attunement, sharpness" },
    "Armour warding": { on: true, p: 0.7, desc: "Resistance runes, deflection charms" },
    "Utility enchantments": { on: true, p: 0.9, desc: "Warmth, waterproofing, light emission" },
    [CUSTOM_COMMISSIONS]: { on: false, p: 0.5, desc: "Complex bespoke enchantments" }
  },

  "Spellcasting Services": {
    "Spellcasting (greater)": { on: true, p: 0.9, desc: "Nearly any arcane work, for hire" },
    "Teleportation": { on: false, p: 0.5, desc: "Long-distance instant travel for paying clients" },
    "Divination and scrying": { on: true, p: 0.7, desc: "Locate persons, find objects, read intentions" },
    "Resurrection services": { on: false, p: 0.4, desc: "Raise dead. Expensive, not guaranteed" }
  },

  "Academy": {
    "Advanced education": { on: true, p: 1.0, desc: "Degrees in arcane arts, natural philosophy, history", needs: ["magic"] },
    "Research facilities": { on: true, p: 0.8, desc: "Laboratories, observatories, libraries" },
    "Scholarly community": { on: true, p: 0.9, desc: "Learned people to talk to and consult" },
    "Magical training": { on: true, p: 0.7, desc: "The arcane arts, taught in lessons", needs: ["magic"] }
  },

  "Garrison": {
    "Defence services": { on: true, p: 1.0, desc: "Patrol, wall-walking, gate duty", needs: ["walls","gate"] },
    "Mercenary hire": { on: true, p: 0.6, desc: "Off-duty soldiers available for escort" },
    "Weapons training": { on: false, p: 0.5, desc: "Drill yard access for coin" },
    [EQUIPMENT_PURCHASE]: { on: true, p: 0.7, desc: "Standard military equipment at cost" }
  },

  
  
  "Major Port": {
    "International shipping": { on: true, p: 1.0, desc: "Long-haul cargo routes across seas", needs: ["coast"] },
    "Passenger vessel": { on: true, p: 0.9, desc: "Passage to distant ports for coin" },
    "Warehousing (bonded)": { on: true, p: 0.8, desc: "Goods kept safe until they clear customs" },
    "Ship chandlery": { on: true, p: 1.0, desc: "Provisions, rope, canvas, all nautical supplies" },
    "Customs brokerage": { on: true, p: 0.7, desc: "Help with tariffs and port fees" }
  },

  "Navy": {
    "Convoy escort": { on: false, p: 0.6, desc: "Armed escort for merchant vessels", needs: ["navigable"] },
    "Privateer licensing": { on: false, p: 0.4, desc: "Letters of marque for commerce raiding", needs: ["navigable"] },
    "Shipyard access": { on: false, p: 0.5, desc: "Naval construction and repair", needs: ["navigable"] }
  },

  
  "Theater": {
    "Performances": { on: true, p: 1.0, desc: "Plays, comedies, tragedies, seasonal shows" },
    "Music and song": { on: true, p: 0.9, desc: "Concerts, ballads, travelling bards" },
    "Private hire": { on: false, p: 0.5, desc: "Company available for noble functions" }
  },

  
  "Arena": {
    [GLADIATORIAL_COMBAT]: { on: true, p: 1.0, desc: "Scheduled fights, betting, noble patronage" },
    "Monster exhibitions": { on: true, p: 0.7, desc: "Caged creatures, beast fights" },
    "Training facility": { on: false, p: 0.5, desc: "Gladiatorial school, combat instruction" },
    "Public games": { on: true, p: 0.8, desc: "Athletic competitions, races, spectacle" }
  },

  
  
  
  "Thieves Guild": {
    "Fencing stolen goods": { on: false, p: 0.9, desc: "Move hot merchandise, take cut" },
    "Burglary services": { on: false, p: 0.7, desc: "Professional break-ins, retrievals" },
    [INFORMATION_BROKERAGE]: { on: false, p: 0.8, desc: "What thieves see, they sell" },
    "Guild protection": { on: false, p: 0.6, desc: "Pay dues, they leave you alone" }
  },

  
  
  
  
  "Assassins Guild": {
    "Contract killing": { on: false, p: 0.9, desc: "Proof of the death, and no trail back to the client" },
    "Intimidation only": { on: false, p: 0.7, desc: "Scare targets without killing (cheaper)" },
    "Poison supply": { on: false, p: 0.6, desc: "Custom preparations, untraceable" }
  },

  
  
  "Adventurers Guild": {
    "Contract board": { on: true, p: 1.0, desc: "Posted bounties, dungeon expeditions, monster hunts" },
    "Equipment hire": { on: true, p: 0.8, desc: "Torches, rope, rations, basic tools" },
    "Information exchange": { on: true, p: 0.9, desc: "Dungeon maps, monster lore, rumour board" },
    "Party matching": { on: true, p: 0.7, desc: "Connect solo adventurers, fill gaps in groups" }
  },

  
  
  "Message Network": {
    "Long-distance messages": { on: true, p: 1.0, desc: "Messages sent across regions by magic or fast relay" },
    [SECURE_COMMUNICATIONS]: { on: false, p: 0.6, desc: "Encoded, magically sealed messages", needs: ["magic"] },
    "Intelligence services": { on: false, p: 0.5, desc: "Those who run the network hear everything sent on it" }
  },

  "Magic Item": {
    "Magic item sales": { on: true, p: 1.0, desc: "A chosen stock of enchanted goods" },
    "Consignment sales": { on: true, p: 0.8, desc: "Sell your finds through the shop, take percentage" },
    "Appraisal": { on: true, p: 0.9, desc: "Expert valuation of magical objects" }
  },

  
  
  "Airship": {
    [PASSENGER_TRANSPORT]: { on: true, p: 0.8, desc: "Fast travel over long distances, whatever lies below" },
    "Cargo shipping": { on: true, p: 0.7, desc: "Expensive but fast freight delivery" },
    "Aerial reconnaissance": { on: false, p: 0.5, desc: "Survey territory, scout positions" }
  },

  
  "Dream Parlor": {
    "Lucid dream experiences": { on: false, p: 0.9, desc: "Magical visions, shown as entertainment" },
    "Memory access": { on: false, p: 0.5, desc: "Bring back buried memories, live the past again" },
    "Prophetic dreams": { on: false, p: 0.4, desc: "Divination through induced vision states" }
  },

  
  
  "Front Business": {
    "Legitimate facade": { on: true, p: 1.0, desc: "An ordinary-looking shop, with crime behind it" },
    "Money laundering": { on: false, p: 0.8, desc: "Dirty money made clean in the books" }
  },

  
  "Exotic Beast Trainers": {
    "Exotic creatures for sale": { on: true, p: 0.8, desc: "Rare animals, magical beasts, pets for the wealthy", needs: ["magic"] },
    "Animal training": { on: true, p: 0.9, desc: "Guard animals, messenger birds, war mounts" },
    "Monster handling": { on: false, p: 0.5, desc: "Tame troublesome creatures, or make them harmless" }
  },

  "Monster Part Dealers": {
    "Monster components": { on: true, p: 1.0, desc: "Dragon scales, basilisk eyes, troll blood" },
    "Alchemical ingredients": { on: true, p: 0.9, desc: "Magical reagents sourced from kills", needs: ["magic"] },
    "Taxidermy and trophies": { on: true, p: 0.6, desc: "Mounted heads, full mounts, hides" }
  },

  "Inn/Tavern District": {
    "Lodging (all grades)": { on: true, p: 1.0, desc: "Flophouse to private suite, in several houses" },
    "Food and drink (all grades)": { on: true, p: 1.0, desc: "Street food to formal dining" },
    "Entertainment": { on: true, p: 0.9, desc: "Music, games, storytelling every night" },
    "Hiring hall": { on: true, p: 0.8, desc: "Workers, mercenaries, guides available" },
    "Black market access": { on: false, p: 0.5, desc: "Someone in here knows someone", needs: ["organised crime"] }
  }

,

  
  "Veteran's Lodge": {
    "Armed escort": { on: true, p: 0.7, desc: "A few experienced fighters for hire, who cost less than a full company." },
    "Night watch hire": { on: true, p: 0.6, desc: "Retired soldiers who help the village watch. They ask little and will not be bribed.", needs: ["watch","tier: ≤ village"] },
    [COMBAT_INSTRUCTION]: { on: false, p: 0.4, desc: "Basic weapons training for the village militia, enough to live through the first volley.", needs: ["militia","tier: ≤ village"] }
  },

  
  
  "Adventurers' Charter Hall": {
    "Monster bounties": { on: true, p: 1.0, desc: "Bounties for monsters killed. Bring a claw, an ear, or the head as proof." },
    "Armed escort": { on: true, p: 0.8, desc: "An adventuring party as escort through dangerous country. They cost more than guards and can do more." },
    "Dungeon clearance": { on: true, p: 0.6, desc: "A dangerous place cleared from end to end, at a price agreed for each job." },
    "Rescue operations": { on: false, p: 0.4, desc: "People taken by monsters, bandits, or worse, fetched back if it can be done." }
  },

  
  // ── New institutions added in v181-v182 ─────────────────────────────────────

  "Fisher's Landing": {
    "Fresh fish": { on: true, p: 1.0, desc: "Catch of the day. Buy and cook same-day." },
    "Salted fish": { on: true, p: 0.8, desc: "Preserved fish for travel or winter." },
    "Fish oil": { on: false, p: 0.4, desc: "Rendered fish oil for lamps and waterproofing." }
  },
  "Hunter's Lodge": {
    "Game meat": { on: true, p: 1.0, desc: "Fresh venison, boar, or rabbit, whatever the season gives." },
    [HUNTING_GUIDE_HIRE]: { on: true, p: 0.9, desc: "A tracker who knows the territory." },
    "Furs and pelts": { on: true, p: 0.8, desc: "Raw pelts ready for tanning." },
    "Hunting trophies": { on: false, p: 0.4, desc: "Heads, antlers, and tusks for noble halls." },
    "Trapping services": { on: false, p: 0.5, desc: "Set and manage trap lines across the territory." }
  },
    "Maltster": {
    "Malted barley": { on: true, p: 1.0, desc: "Barley sprouted and dried in a kiln, for brewing ale." },
    "Malt (surplus)": { on: false, p: 0.5, desc: "Excess malt for sale to other brewers." }
  },
                  "Pawnbroker": {
    "Loans (secured)": { on: true, p: 1.0, desc: "Short-term loans against pledged goods. High interest." },
    "Goods purchase": { on: true, p: 0.9, desc: "Buy almost anything. Price is low." },
    "Appraisal": { on: true, p: 0.7, desc: "Informal valuation before selling elsewhere." }
  },
    "Tannery": {
    "Tanned leather": { on: true, p: 1.0, desc: "Hides tanned in oak bark, ready for the cobbler or saddler." },
    "Rawhide": { on: true, p: 0.7, desc: "Untanned hide for bindings and drums." },
    "Hide processing": { on: false, p: 0.6, desc: "Bring your own hide and the tannery will tan it." }
  },
  "Fuller": {
    "Fulled cloth": { on: true, p: 1.0, desc: "Cloth washed, thickened, and felted, so that it wears well." },
    "Fulling (contract)": { on: false, p: 0.8, desc: "Bring woven cloth to be finished. Charged per yard." }
  },
  "Dyer": {
    "Dyed cloth": { on: true, p: 1.0, desc: "Coloured fabric. Madder red cheapest, indigo expensive." },
    "Custom dyeing": { on: false, p: 0.7, desc: "Dye cloth to specification." },
    "Dye materials": { on: false, p: 0.5, desc: "Raw dyes: mordants, plant matter, mineral pigments." }
  },
  "Potter": {
    "Pottery and ceramics": { on: true, p: 1.0, desc: "Plain, cheap plates, jugs, and storage crocks." },
    "Fired brick": { on: true, p: 0.5, desc: "Kiln-fired clay bricks for construction." },
    "Custom pottery": { on: false, p: 0.6, desc: "Commissions accepted." }
  },
  "Brickmaker": {
    "Fired brick": { on: true, p: 1.0, desc: "Standard-size fired clay bricks by the cartload." },
    "Roof tiles": { on: true, p: 0.8, desc: "Curved and flat clay tiles." },
    "Drainage pipe": { on: false, p: 0.4, desc: "Clay pipes for field drainage." }
  },
  "Brewer": {
    "Ale (jug)": { on: true, p: 1.0, desc: "Small batch ale sold by the jug." },
    "Ale (barrel)": { on: true, p: 0.9, desc: "Bulk supply to alehouses. Priced by barrel.", needs: ["institution: tavern"] }, // W2-FIX-DATA-8 (ww-1416): its twin where no alehouse stands, SERVICE_DESC_SIBLINGS
    "Mead": { on: false, p: 0.4, desc: "Honey wine. Seasonal." }
  },
    "Beekeeper": {
    "Honey": { on: true, p: 1.0, desc: "Raw honey by the jar. Seasonal." },
    "Beeswax": { on: true, p: 0.9, desc: "Refined wax for candles and seals." },
    "Mead (small batch)": { on: false, p: 0.5, desc: "Honey wine brewed in small batches." }
  },
  "Fishmonger": {
    // A-11: inland the morning catch is this pool's own "Salted fish" (the catalog's "Inland: dried or salted").
    "Fresh fish": { on: true, p: 1.0, inlandAlternative: "Salted fish", desc: "Today's catch. Buy early." },
    "Salted fish": { on: true, p: 0.9, desc: "Salt-cured fish that keeps for weeks." },
    "Smoked fish": { on: false, p: 0.6, desc: "Cold-smoked fish. It keeps the longest and has the most flavour." }
  },
  "Cobbler": {
    "Boot repair": { on: true, p: 1.0, desc: "Re-sole, re-stitch, patch. Same-day for simple jobs." },
    "Shoes (standard)": { on: true, p: 0.9, desc: "Working shoes and boots, made to last." },
    "Custom boots": { on: false, p: 0.6, desc: "Measured and made to order." }
  },
  "Tailor": {
    "Garment repair": { on: true, p: 1.0, desc: "Mending, patching, letting-out." },
    "Working clothes": { on: true, p: 0.9, desc: "Practical tunics, breeches, smocks." },
    "Custom garments": { on: false, p: 0.6, desc: "Measured and cut to your cloth." }
  },
    "Woodcarver": {
    "Carved goods": { on: true, p: 1.0, desc: "Spoons, bowls, handles, and toys." },
    "Religious carvings": { on: true, p: 0.8, desc: "Devotional figures, holy images, and reliquaries." }, // TAIL-SERVICES-3 (X9 22599): the faith of every culture the woodcarver stands in
    "Custom carving": { on: false, p: 0.5, desc: "Decorative commissions: furniture inlays, structural details." }
  },
      "Waystation": {
    "Overnight stabling": { on: true, p: 1.0, desc: "Secure enclosure for pack animals. Feed included." },
    "Basic provisions": { on: true, p: 0.9, desc: "Grain, hay, hardtack, water. Caravan pricing." },
    "Way-bill registration": { on: false, p: 0.6, desc: "Record cargo manifest for customs." }
  },
    "Midwife": {
    "Birth assistance": { on: true, p: 1.0, desc: "Experienced midwifery, by day or by night." },
    "Basic wound care": { on: true, p: 0.9, desc: "Clean wounds, set minor fractures, reduce fever.", tendsSick: true },
    "Herbal remedies": { on: true, p: 0.8, desc: "Tinctures and poultices for common ailments.", tendsSick: true },
    "Discreet services": { on: false, p: 0.5, desc: "Treatments she does not discuss publicly." }
  },
          "Cobbler's Guild": {
    "Standard boots": { on: true, p: 1.0, desc: "Boots with the guild's mark on them, sold at the guild's price." },
    "Military boots": { on: true, p: 0.8, desc: "Thick-soled marching boots." },
    "Custom footwear": { on: false, p: 0.7, desc: "Measured and made to specification." },
    "Shoe repair": { on: true, p: 0.9, desc: "Any repair, done in the guild's own workshop." }
  },
  "Tailor's Guild": {
    "Livery and uniforms": { on: true, p: 1.0, desc: "House colours, guild uniforms, city watch livery.", needs: ["watch"] },
    "Fine garments": { on: true, p: 0.9, desc: "Good cloth, well cut." },
    "Working clothes (bulk)": { on: true, p: 0.8, desc: "Practical clothing for soldiers and servants." },
    "Tailoring (bespoke)": { on: false, p: 0.6, desc: "Made to order, starting with the cloth." }
  },
  "Chandler": {
    "Tallow candles": { on: true, p: 1.0, desc: "Standard household candles." },
    "Beeswax candles": { on: true, p: 0.8, desc: "The better candles. They burn cleaner and give more light." },
    "Soap": { on: true, p: 0.9, desc: "Lye and tallow soap." },
    "Rope": { on: true, p: 0.7, desc: "Hemp rope in standard lengths." }
  },
  "Glassblower": {
    "Glass vessels": { on: true, p: 1.0, desc: "Bottles, flasks, and cups." },
    "Window glass": { on: true, p: 0.8, desc: "Small panes for shuttered windows." },
    "Custom glasswork": { on: false, p: 0.5, desc: "Lens grinding, decorative and coloured glass." }
  },
  "Mint": {
    "Coin exchange": { on: true, p: 1.0, desc: "Convert bullion to coin. Seigniorage fee charged." },
    "Assay (informal)": { on: true, p: 0.8, desc: "Test metal purity before coining." },
    "Coin blank purchase": { on: false, p: 0.3, desc: "Unstruck blanks for authorized purchasers only." }
  },
    "Ropemaker": {
    "Rope (standard)": { on: true, p: 1.0, desc: "Hemp rope in coils. Standard gauges stocked." },
    "Cordage (specialty)": { on: true, p: 0.8, desc: "Rigging rope, trace rope, bow strings." },
    "Rope repair": { on: false, p: 0.5, desc: "Splice and re-lay worn rope." }
  },
          "Caravaneer's Post": {
    "Caravan assembly": { on: true, p: 1.0, desc: "Register to join an outgoing caravan." },
    "Route intelligence": { on: true, p: 0.9, desc: "Road conditions, bandit reports, toll schedules." },
    "Guard hire (caravan)": { on: true, p: 0.8, desc: "Hire armed escort for the route." },
    "Way-bill services": { on: false, p: 0.6, desc: "Cargo manifest and bonded documentation." }
  },
  "Jeweller": {
    "Jewellery purchase": { on: true, p: 1.0, desc: "Rings, necklaces, and brooches in precious metal." },
    "Custom commission": { on: true, p: 0.8, desc: "A piece made to the customer's design." },
    "Gem purchase": { on: true, p: 0.7, desc: "Cut and uncut gemstones." },
    "Jewellery appraisal": { on: true, p: 0.9, desc: "Valuation for insurance, sale, or inheritance." },
    "Discreet purchase": { on: false, p: 0.4, desc: "No questions about provenance." }
  },
  "Vintner": {
    "Table wine": { on: true, p: 1.0, desc: "House wine by the jug or bottle." },
    "Aged wine": { on: false, p: 0.5, desc: "From the cellar, and much more expensive." },
    "Wine wholesale": { on: true, p: 0.8, desc: "Supply to taverns and inns, by contract." },
    "Wine appraisal": { on: false, p: 0.4, desc: "Identify vintage and origin." }
  },
          "Harbour Master's Office": {
    "Berth assignment": { on: true, p: 1.0, desc: "Register vessel and be assigned a berth." },
    "Pilotage": { on: true, p: 0.9, desc: "Pilot to guide through harbour approaches." },
    "Vessel clearance": { on: true, p: 0.9, desc: "Leave to sail, once the duty is paid and the manifest checked." },
    "Ship chandlery": { on: false, p: 0.6, desc: "Rope, pitch, sailcloth, provisions at the quayside." }
  },
  "Furrier's District": {
    "Quality furs": { on: true, p: 1.0, desc: "Processed and dressed furs: ermine, marten, fox, beaver." },
    "Fur garments": { on: true, p: 0.9, desc: "Fur-lined cloaks, hats, gloves." },
    "Raw pelts (bulk)": { on: false, p: 0.5, desc: "Unprocessed pelts for merchant resale." }
  },
    "Grove Shrine": {
    "Nature blessing": { on: true, p: 1.0, desc: "Blessings for crops, livestock, safe journeys." },
    "Herbal medicines": { on: true, p: 0.8, desc: "Remedies from the grove's plants.", tendsSick: true },
    "Weather reading": { on: false, p: 0.6, desc: "Read signs for planting, harvest, and travel." }
  },
  "Druid Circle": {
    "Nature magic services": { on: true, p: 1.0, desc: "Speaking with animals, poison sensed, food purified, passage that leaves no track.", needs: ["magic"] },
    "Seasonal rituals": { on: true, p: 0.9, desc: "Solstice and equinox ceremonies." },
    "Wilderness guidance": { on: true, p: 0.8, desc: "Route guidance through dangerous wilderness." },
    "Healing (nature)": { on: false, p: 0.6, desc: "Wounds closed and sickness lifted by magic. It is slower than divine healing.", needs: ["magic"], tendsSick: true },
    "Weather forecasting": { on: false, p: 0.7, desc: "An accurate forecast for the next few days." }
  },
  "Warden's Lodge": {
    "Wilderness scouting": { on: true, p: 1.0, desc: "Scouts who track, map, and watch the country around." },
    "Monster threat assessment": { on: true, p: 0.9, desc: "An up-to-date map of the threats in the wilds around." },
    [HUNTING_GUIDE_HIRE]: { on: true, p: 0.8, desc: "An expert tracker, who knows where to go and when." },
    "Trail maintenance": { on: false, p: 0.5, desc: "Cleared and marked trails in lodge territory." }
  },
  "Elder Grove Council": {
    "Nature arbitration": { on: true, p: 1.0, desc: "Settle disputes over logging, water, and beasts that stray too near." },
    "Druidic consultation": { on: true, p: 0.9, desc: "Advise the city authorities on the woods and the wild.", needs: ["tier: ≥ city"] },
    "High-level nature magic": { on: false, p: 0.6, desc: "Commune with Nature, Control Weather, Awaken.", needs: ["magic"] },
    "Urban grove access": { on: false, p: 0.5, desc: "Permission to use the hidden urban grove." }
  }

,
  "Almshouse": {
    "Poor relief": { on: true, p: 1.0, desc: "Food, shelter, and basic care for the destitute poor and aged." },
    "Charitable giving": { on: true, p: 0.8, desc: "Donations taken in and given out. Wealthy donors pay less tax for theirs." },
    "Burial of the poor": { on: false, p: 0.6, desc: "A decent funeral for those who cannot pay for one." }
  },
      "Workhouse": {
    "Textile labour": { on: true, p: 1.0, desc: "Textiles made by paupers forced to work, for less than the guilds charge." },
    "Vagrancy enforcement": { on: true, p: 0.8, desc: "Remove vagrants from the streets. Resident in exchange for work." },
    "Poor assessment": { on: false, p: 0.5, desc: "Decide who gets relief at home and who must live in." }
  },
  // ── Newly visible institutions (catalog fix v211) ───────────────────────

  "Slave market": {
    "Slave auction": { on: true,  p: 1.0, desc: "Public auction of enslaved persons. War captives, debtors, convicted criminals." },
    "Appraisal": { on: true, p: 0.9, desc: "Assessment of a slave's skills, health, and market value before sale." },
    "Labor placement": { on: false, p: 0.6, desc: "Match buyers with suitable enslaved workers for specific trades or households." },
    "Restraint equipment": { on: false, p: 0.4, desc: "Sale of chains, manacles, and handling equipment." }
  },

  "Weekly market": {
    "General trade": { on: true,  p: 1.0, desc: "Farm produce, household goods, and livestock. It is the busiest day of the week." },
    "Tax collection": { on: true, p: 0.9, desc: "Toll collected on goods sold. A share goes to the lord or municipality." },
    "Price reporting": { on: false, p: 0.6, desc: "Written record of prevailing prices sent to larger markets and guild registers." }
  },

  "Customs house": {
    "Duties and tariffs": { on: true,  p: 1.0, desc: "Import and export duties on all goods are reckoned and paid here." },
    "Cargo inspection": { on: true, p: 0.9, desc: "Check goods against the manifest and look for contraband and undervalued cargoes." },
    "Import permits": { on: false, p: 0.7, desc: "Issue permits required to bring restricted goods (spices, weapons, exotic animals) into the settlement." },
    "Smuggling investigation": { on: false, p: 0.5, desc: "Look into duties that went unpaid. Those who inform are rewarded." }
  },

  "Assay office": {
    "Metal purity testing": { on: true,  p: 1.0, desc: "Determine the exact silver or gold content of coins, ingots, and jewellery." },
    "Hallmarking": { on: true, p: 0.9, desc: "Stamp tested metals with a mark of purity. Many places allow no trade without it." },
    "Coin assessment": { on: false, p: 0.7, desc: "Find clipped, forged, or debased coins before a large sum changes hands." }
  },

  "Coaching inn": {
    "Lodging": { on: true,  p: 1.0, desc: "Beds, meals, and stabling for travellers on the road. Priced by quality.", excludes: ["crisis: under_siege"] }, // W2-FIX-DATA-6 (CENSUS-2 b): its twin under a siege, SERVICE_DESC_SIBLINGS
    "Horse change": { on: true, p: 0.9, desc: "Fresh relay horses for coaches and dispatch riders, to save them time.", excludes: ["crisis: under_siege"] }, // W2-FIX-DATA-6 (CENSUS-2 b): its twin under a siege, SERVICE_DESC_SIBLINGS
    "Parcel forwarding": { on: false, p: 0.6, desc: "Accept and forward parcels and letters along the coaching route." },
    "Route information": { on: false, p: 0.5, desc: "Conditions of the road ahead, bandit reports, river crossings." }
  },

  "Merchant guilds (3-8)": {
    "Trade brokerage": { on: true,  p: 1.0, desc: "Arrange large deals between buyers and sellers who are far apart." },
    "Credit letters": { on: true, p: 0.8, desc: "Issue letters of credit honoured at affiliated guilds in other cities." },
    "Guild arbitration": { on: false, p: 0.6, desc: "Settle disputes between merchants. What the guild council decides is binding." },
    "Market intelligence": { on: false, p: 0.5, desc: "Reports of prices in distant markets, for those choosing when to buy or sell." }
  },

  "Merchant guilds (15-40)": {
    "Trade brokerage": { on: true,  p: 1.0, desc: "Large deals arranged across the markets of the region." },
    "Credit letters": { on: true, p: 0.9, desc: "Issue letters of credit honoured across the entire trade network." },
    "Investment pooling": { on: true, p: 0.8, desc: "Members put their money together to pay for large ventures." },
    [CARAVAN_ORGANIZATION]: { on: false, p: 0.7, desc: "Organize and insure shared merchant caravans for long-distance trade." },
    "Guild arbitration": { on: false, p: 0.6, desc: "Settle disputes for good. A member who defies the ruling can be put out of the guild." }
  },

  "Blacksmiths (3-10)": {
    "Tool manufacture": { on: true,  p: 1.0, desc: "Axes, ploughs, hinges, nails, and whatever else farms and builders need." },
    "Weapon smithing": { on: true, p: 0.8, desc: "Swords, spearheads, daggers. The best work takes a skilled smith." },
    "Horseshoeing": { on: true, p: 0.9, desc: "Working horses shod, and their shoes looked after." },
    "Repairs": { on: true, p: 1.0, desc: "Broken tools reforged, blades re-edged, ironwork mended." },
    "Commission work": { on: false, p: 0.5, desc: "Metalwork to order: locks, mechanisms, and fittings." }
  },

  "Butchers (3-8)": {
    "Fresh meat": { on: true,  p: 1.0, desc: "Beef, pork, mutton. Slaughtered and dressed on premises or nearby.", excludes: ["crisis: hunger"] }, // BAR6-HOUSES: its hunger twin (SERVICE_DESC_SIBLINGS)
    "Offal and by-products": { on: true, p: 0.8, desc: "Tripe, tallow, bone, hide. What nobody eats goes to the chandlers and tanners." },
    "Salting and preservation": { on: false, p: 0.6, desc: "Meat salted to keep, for travel and for the winter." },
    "Sausage and charcuterie": { on: false, p: 0.5, desc: "Sausage made from the lesser cuts and the offal, and sold at a good profit." }
  },

  "Docks/port facilities": {
    "Cargo loading and unloading": { on: true, p: 1.0, desc: "Stevedores and cranes to shift goods between ship and shore." },
    "Vessel mooring": { on: true, p: 1.0, desc: "Berth assignment and dock fees. The port lives mostly on these." },
    "Cargo storage": { on: true, p: 0.8, desc: "Goods stored on the dockside until customs clears them." },
    "Ship chandlery": { on: false, p: 0.6, desc: "Food, rope, tar, and other supplies for a ship's next voyage." }
  },

  "Shipyard": {
    "Ship construction": { on: true, p: 1.0, desc: "Ocean-going vessels built from the keel up. Each takes months of skilled labour.", needs: ["coast"] },
    "Repair and refit": { on: true, p: 0.9, desc: "Hull repairs, caulking, and new masts, often wanted in a hurry." },
    "Dry dock": { on: false, p: 0.7, desc: "Ships hauled out, inspected, and mended below the waterline." }
  },

  "River boatyard": {
    "Barge construction": { on: true, p: 1.0, desc: "Flat-bottomed cargo barges for the river, simpler to build than a ship.", needs: ["river"] },
    "Boat repair": { on: true, p: 0.9, desc: "Hulls patched, oars replaced, seams caulked. The river is hard on boats.", needs: ["river"] },
    "Ferry service": { on: false, p: 0.6, desc: "Regular crossings for foot passengers and small goods." }
  },

  "Stable district": {
    "Horse hire": { on: true, p: 1.0, desc: "Horses for a single journey or a long one. The better ones cost more." },
    "Livery and boarding": { on: true, p: 0.9, desc: "Stalls for privately owned horses, with feed, care, and exercise." },
    "Horse trading": { on: false, p: 0.6, desc: "Buy and sell warhorses, draught animals, and palfreys, each at its own price." },
    "Carriage hire": { on: false, p: 0.5, desc: "Hire coaches and drivers for short trips or longer journeys." }
  },

  "Post relay station": {
    "Message relay": { on: true, p: 1.0, desc: "Pass dispatches and letters along the relay chain. Fresh horses at each station." },
    "Parcel forwarding": { on: true, p: 0.8, desc: "Small parcels sent from relay to relay, slower than a letter and cheaper than a courier." },
    "Emergency dispatch": { on: false, p: 0.5, desc: "Riders kept for urgent military or government messages. They cost a great deal." }
  },

  
  "Mining settlement": {
    "Raw ore extraction": { on: true, p: 1.0, desc: "Raw ore dug from the seam, roughly sorted, and sold by volume." },
    "Assay service": { on: false, p: 0.6, desc: "Test the ore and the vein on the spot, before anyone puts money into the digging." }
  },

  "Smelter": {
    "Iron refining": { on: true,  p: 1.0, desc: "Smelt raw ore into pig iron and refined ingots ready for smithing." },
    "Alloy production": { on: false, p: 0.6, desc: "Bronze, brass, and steel, made by people who know the mixtures." },
    "Slag disposal": { on: false, p: 0.4, desc: "Cart off the slag, which is toxic. Badly dumped, it fouls the water." }
  },

  "Mine (open cast)": {
    "Raw extraction": { on: true,  p: 1.0, desc: "Ore dug from the surface. There is less of it than in a shaft, but it costs less to reach.", excludes: ["tier: ≥ town"] },
    "Labor hire": { on: false, p: 0.6, desc: "Hire out mine workers to other operations during off-season." }
  },

  "Salt works": {
    "Salt production": { on: true,  p: 1.0, desc: "Raw salt from evaporation, boiling, or mining, for keeping food." },
    "Cured goods": { on: false, p: 0.5, desc: "Process fish and meat using the salt produced here." }
  },

  "Stone quarry": {
    "Cut stone": { on: true,  p: 1.0, desc: "Dressed stone blocks for building. Fortifications need them large and all of a size." },
    "Rubble and aggregate": { on: true,  p: 0.8, desc: "Rough stone for road beds and fill, sold cheaply in bulk." },
    "Millstone cutting": { on: false, p: 0.4, desc: "Millstones. Few can cut them, and they sell for a good deal each." }
  },

  
  "Sawmill": {
    "Lumber milling": { on: true,  p: 1.0, desc: "Logs cut into planks and beams for building." },
    "Custom dimensioning": { on: false, p: 0.6, desc: "Cut timber to exact sizes for shipbuilding or difficult building work." }
  },

  "Merchant warehouses": {
    "Goods storage": { on: true,  p: 1.0, desc: "Secure, dry storage for trade goods awaiting sale or onward shipment." },
    "Inventory management": { on: false, p: 0.6, desc: "Track stock, arrange inspection, prepare manifests for customs." }
  },

  "Brewery": {
    "Ale production": { on: true,  p: 1.0, desc: "Bulk ale for taverns and households. People drink it where the water is bad." },
    "Seasonal specialties": { on: false, p: 0.4, desc: "Stronger or flavoured brews for feast days and richer customers." }
  },
  // ── Complete service coverage pass ──────────────────────────────────────

  "Academy of magic": {
    "Arcane instruction": { on: true,  p: 1.0, desc: "Magic formally taught: the theory, the handling of components, and safe casting." },
    "Spell research": { on: true, p: 0.8, desc: "A place to work on a spell, with experienced mages to help." },
    "Magical consultation": { on: false, p: 0.7, desc: "Expert opinion on curses, items, the planes, and anything else magical." },
    "Library access": { on: false, p: 0.6, desc: "A large collection of arcane texts, grimoires, and magical records." },
    [APPRENTICESHIP_PLACEMENT]: { on: false, p: 0.5, desc: "Promising students placed with master mages for the long term." }
  },
  "Advanced water infrastructure": {
    "Clean water supply": { on: true,  p: 1.0, desc: "Clean water, piped or channelled to the whole settlement." },
    "Wastewater removal": { on: true, p: 0.9, desc: "Drains and sewers, which carry filth away and keep sickness down." },
    "Fire suppression": { on: false, p: 0.5, desc: "Cisterns and standpipes with enough pressure to fight a fire." }
  },
    "Airship docking (high magic)": {
    "Airship berths": { on: true,  p: 1.0, desc: "Mooring masts, lift-gas refills, and hull maintenance for flying vessels." },
    "Cargo loading": { on: true, p: 0.9, desc: "Cranes and winches for loading and unloading airships." },
    "Passenger boarding": { on: true, p: 0.8, desc: "Ticketed passenger service on scheduled and charter airship routes." },
    "Weather and wind consulting": { on: false, p: 0.6, desc: "Weather magic and wind charts, for choosing a safe route." }
  },
  "Alchemist quarter": {
    "Alchemical components": { on: true,  p: 1.0, desc: "Bulk supply of rare and common alchemical ingredients." },
    "Potion production": { on: true, p: 0.9, desc: "Potions brewed in quantity. Large orders cost less." },
    "Experimental commissions": { on: false, p: 0.5, desc: "Hire alchemists to try for something new. They promise nothing." },
    "Hazardous material disposal": { on: false, p: 0.4, desc: "Safe disposal of unstable, toxic, or explosive alchemical byproducts." }
  },
  "Alchemist shop": {
    "Potion brewing": { on: true,  p: 1.0, desc: "Healing potions, antidotes, and alchemical compounds on request." },
    "Component identification": { on: true, p: 0.8, desc: "Identify unknown substances, reagents, and monster byproducts." },
    "Ingredient sourcing": { on: false, p: 0.6, desc: "Find rare components for difficult formulae." },
    "Experimental compounds": { on: false, p: 0.4, desc: "New or dangerous work, sometimes with money wanted in advance." }
  },
  "Ale house": {
    "Drink service": { on: true,  p: 1.0, desc: "Ale, cider, and common spirits. Often home-brewed. Cheap." },
    "Basic food": { on: true, p: 0.7, desc: "Pottage, bread, and whatever was leftover from the household pot." },
    "Local gossip": { on: false, p: 0.9, desc: "Everyone talks here, and more so after the second ale." },
    "Dice games": { on: false, p: 0.5, desc: "Dice for low stakes, with loud arguments." }
  },
  "Annual fair": {
    "Seasonal trading": { on: true,  p: 1.0, desc: "Once-a-year market drawing merchants from across the region.", excludes: ["crisis: under_siege"] }, // W2-FIX-DATA-5 (ww-494): its twin under a siege, SERVICE_DESC_SIBLINGS
    "Livestock auction": { on: true, p: 0.9, desc: "A large sale of breeding stock, draught animals, and cattle for slaughter." },
    "Entertainment": { on: true, p: 0.8, desc: "Performers, contests, and games, which people look forward to all year." },
    "Exotic goods": { on: false, p: 0.6, desc: "Unusual imports that the regular markets never have." },
    "Hiring day": { on: false, p: 0.5, desc: "Seasonal labourers and servants present themselves for hire." }
  },
  "Apothecary (established)": {
    "Herbal remedies": { on: true,  p: 1.0, desc: "Tinctures, poultices, and dried herbs for common ailments.", tendsSick: true },
    "Medicines and compounds": { on: true, p: 0.9, desc: "Prepared medicines for fever, pain, infection, and chronic conditions.", tendsSick: true },
    "Consultation": { on: false, p: 0.7, desc: "Advice on an illness and how to treat it, often from the nearest thing to a physician." },
    "Poison antidotes": { on: false, p: 0.4, desc: "Antidotes to the known poisons, kept out of sight." }
  },
  "Apothecary district": {
    "Herbal remedies": { on: true,  p: 1.0, desc: "Wholesale and retail herbs, tinctures, and prepared medicines.", tendsSick: true },
    "Specialist compounds": { on: true, p: 0.8, desc: "Rare medicines and treatments, found by asking round the whole district.", tendsSick: true },
    "Medical consultation": { on: false, p: 0.6, desc: "Several apothecaries to ask, for a second opinion or special knowledge.", tendsSick: true }
  },
  "Aqueduct or water system": {
    "Clean water distribution": { on: true,  p: 1.0, desc: "Clean water brought to every part of the settlement by channels and pipes." },
    "Mill power": { on: false, p: 0.5, desc: "Water led off to drive mills and workshops.", needs: ["institution: mill"] }
  },
  "Assassins' guild": {
    "Assassination contracts": { on: true,  p: 1.0, desc: "Killings, done discreetly and passed off as accidents where possible." },
    "Infiltration": { on: false, p: 0.7, desc: "Place an agent inside a household, organization, or court." },
    "Intelligence gathering": { on: false, p: 0.6, desc: "Targets watched, and made to talk." },
    "Witness removal": { on: false, p: 0.5, desc: "Ensure testimony never reaches the magistrate." }
  },
  "Bandit affiliate": {
    "Protection racket": { on: true,  p: 0.9, desc: "Pay or have accidents. Simple arrangement." },
    "Contraband fencing": { on: false, p: 0.7, desc: "Move stolen goods with no questions asked." },
    "Road intelligence": { on: false, p: 0.5, desc: "Which caravans are carrying what, and when, for anyone who will pay to know." },
    "Safe house": { on: false, p: 0.4, desc: "A barn or a back room for men the roads are too hot for. Board paid in kind." }
  },
  "Banking district": {
    "Large loans": { on: true,  p: 1.0, desc: "Money for great ventures, building, and war." },
    "Currency exchange": { on: true, p: 1.0, desc: "Exchange foreign coinage and bullion at posted rates." },
    "Letters of credit": { on: true, p: 0.9, desc: "Letters accepted in other lands, on which money can be drawn at distant branches." },
    "Safe deposit": { on: false, p: 0.7, desc: "Secure storage for valuables, documents, and sensitive materials." },
    "Investment brokering": { on: false, p: 0.6, desc: "People with money to invest put in touch with ventures that need it." }
  },
  "Banking houses": {
    "Deposit accounts": { on: true,  p: 1.0, desc: "Money kept safe. It may earn interest, or there may be a charge." },
    "Commercial loans": { on: true, p: 0.9, desc: "Loans to businesses. A risky one costs more in interest." },
    "Currency exchange": { on: true, p: 0.8, desc: "Convert foreign coinage and bullion." },
    "Letters of credit": { on: false, p: 0.7, desc: "A letter that vouches for the bearer's credit with other houses." }
  },
  "Bardic college": {
    "Musical training": { on: true,  p: 1.0, desc: "Lessons in playing, voice, and the theory of music." },
    "Performance": { on: true, p: 0.9, desc: "Concerts, recitals, and formal entertainments for patrons." },
    [HISTORICAL_RESEARCH]: { on: false, p: 0.6, desc: "Consult oral histories, family records, and regional lore." },
    "Composition commission": { on: false, p: 0.5, desc: "Commission an original work: ballad, epic, elegy, or ceremonial piece." },
    "Rumour collection": { on: false, p: 0.7, desc: "Bards travel everywhere and hear everything, and can be asked." }
  },
  "Barge and river transport company": {
    "Cargo freight": { on: true,  p: 1.0, desc: "Grain, stone, timber, and other bulk goods carried by river." },
    [PASSENGER_TRANSPORT]: { on: true, p: 0.8, desc: "Scheduled passenger barges between river settlements." },
    "River piloting": { on: false, p: 0.7, desc: "Experienced pilots for hazardous stretches of river." },
    "Freight insurance": { on: false, p: 0.5, desc: "Cover against loss by flood, theft, or accident." }
  },
  "Beast trainers": {
    "Animal training": { on: true,  p: 1.0, desc: "Train animals to guard, hunt, fight, work, or entertain." },
    "Exotic animal sales": { on: true, p: 0.7, desc: "Unusual animals from a long way off, bought mostly for show." },
    "Veterinary care": { on: true, p: 0.8, desc: "Treat sick and injured animals." },
    "Beast acquisition": { on: false, p: 0.5, desc: "A particular animal found and sent for, to order." }
  },
  "Black market": {
    "Contraband goods": { on: true,  p: 1.0, desc: "Restricted, stolen, or untaxed goods, priced for the risk." },
    "No-questions sales": { on: true, p: 0.9, desc: "Buy and sell without papers or proof of origin." },
    "Underground connections": { on: false, p: 0.7, desc: "Introduction to criminal specialists, smugglers, and black market suppliers." }
  },
  [BLACK_MARKET_BAZAAR]: {
    "Contraband goods": { on: true,  p: 1.0, desc: "A large illicit market. There is more to choose from here, and more chance of being noticed." },
    "Stolen goods": { on: true, p: 0.9, desc: "Fenced items from across the region. The buyer runs the risk of a piece being recognized." },
    "Illicit services": { on: false, p: 0.7, desc: "Services that cannot be advertised in the open market." },
    [INFORMATION_BROKERAGE]: { on: false, p: 0.5, desc: "People know things here that they won't say elsewhere." }
  },
  "Bowyer & fletcher": {
    "Bow crafting": { on: true,  p: 1.0, desc: "Short bows, longbows, and hunting bows to commission or stock." },
    "Arrow and bolt production": { on: true, p: 0.9, desc: "Matched arrows with correct spine and fletching. Bulk orders for militia.", needs: ["militia"] },
    "Bow maintenance": { on: true, p: 0.8, desc: "Bows restrung, mended, and refinished." },
    "Custom orders": { on: false, p: 0.4, desc: "Work to order for hunters and military officers, who wait longer and pay more." }
  },
  "Bowyers & fletchers (guild)": {
    "Military supply": { on: true,  p: 1.0, desc: "Bows and arrows supplied to the local guard by contract, priced by the quantity.", needs: ["guardPresence"] }, // CENSUS-4d (R-W): whichever armed force stands; the old "garrison and militia" held in no birth
    "Quality bows": { on: true, p: 0.9, desc: "Bows of set lengths and draw weights, passed by the guild." },
    "Arrow production": { on: true, p: 0.9, desc: "Arrows made in great numbers and all alike, for war and for hunting." },
    "Apprenticeship": { on: false, p: 0.5, desc: "Formal training in bow-making and fletching craft." }
  },
  "Brothel (red light district)": {
    "Companionship": { on: true,  p: 1.0, desc: "Paid companionship, good and bad, at many rates." },
    "Private rooms": { on: true, p: 0.9, desc: "Rooms let for meetings that cannot be held anywhere else." },
    "Information": { on: false, p: 0.7, desc: "Clients talk, and a good madam knows everyone's secrets." }
  },
  "Caravan masters' exchange": {
    [CARAVAN_ORGANIZATION]: { on: true,  p: 1.0, desc: "Join merchants going the same way into one caravan, for safety and to save money." },
    "Route planning": { on: true, p: 0.9, desc: "Experienced planners choose the road by its dangers, the season, and the cargo." },
    "Caravan insurance": { on: false, p: 0.6, desc: "Cover against bandits, bad weather, and broken contracts." },
    "Merchant networking": { on: false, p: 0.5, desc: "Introduce merchants whose goods go well together." }
  },
  "Carpenter (part-time)": {
    "Basic repairs": { on: true,  p: 1.0, desc: "Fix broken furniture, doors, wagons, and farm equipment." },
    "Simple construction": { on: true, p: 0.8, desc: "Sheds, fences, and basic structures. Not fine work." }
  },
  "Carpenters (5-15)": {
    "Furniture making": { on: true,  p: 1.0, desc: "Tables, chairs, chests, beds, and cabinets for homes and businesses." },
    "Building construction": { on: true, p: 0.9, desc: "Framing, roofing, flooring, and fitting out." },
    "Wagon and cart work": { on: true, p: 0.8, desc: "Build and repair wagons, carts, and barrows." },
    [CUSTOM_COMMISSIONS]: { on: false, p: 0.5, desc: "Decorative or specialist work for wealthier clients." }
  },
  "Carriers' guild": {
    "Freight haulage": { on: true,  p: 1.0, desc: "Goods carried by road between towns, with the guild behind the carrier.", excludes: ["crisis: under_siege"] },
    "Delivery contracts": { on: true, p: 0.9, desc: "Regular deliveries along fixed routes." },
    "Porterage": { on: false, p: 0.6, desc: "Short-distance carrying within a town or at a port." },
    "Cargo storage": { on: false, p: 0.5, desc: "Store goods until a carrier takes them on." }
  },
  "Carriers' hiring hall": {
    "Driver hire": { on: true,  p: 1.0, desc: "Hire experienced cart drivers and teamsters for single journeys." },
    "Pack animal hire": { on: true, p: 0.9, desc: "Mules, donkeys, and oxen for hire with or without handler." },
    "Labour hire": { on: false, p: 0.7, desc: "People who load and unload freight by hand." }
  },
  "Cartographer's guild": {
    "Commissioned maps": { on: true,  p: 1.0, desc: "Accurate maps of regions, trade routes, coastlines, and interiors." },
    "Survey expeditions": { on: true, p: 0.7, desc: "Send guild surveyors to map unknown or badly charted regions." },
    "Sea charts": { on: false, p: 0.6, desc: "Navigational charts with soundings, hazards, and port approaches." },
    "Map archive access": { on: false, p: 0.5, desc: "Search the guild's archive of historical and regional maps." }
  },
  "Cartographer's workshop": {
    "Map making": { on: true,  p: 1.0, desc: "Accurate maps drawn to order, easy to read and made to last." },
    "Copying and reproduction": { on: true, p: 0.8, desc: "Copies of existing maps that clients can keep or hand out." },
    "Route consultation": { on: false, p: 0.5, desc: "Advice on the best route, from the maps they have." }
  },
  "Cathedral (10,000+ only)": {
    "Major religious services": { on: true,  p: 1.0, desc: "The great rites, feast day observances, and the rites of the faith for a whole region." },
    "Pilgrimage destination": { on: true, p: 0.9, desc: "Attracts pilgrims from across the region, who spend money as well as pray." },
    "Dispensations and annulments": { on: false, p: 0.5, desc: "Rulings of the faith on marriages, vows, and religious obligations, often for a payment." },
    "Sanctuary": { on: false, p: 0.4, desc: "Refuge inside the great temple, an ancient right with its limits." }
  },
  "Charcoal burner": {
    "Charcoal supply": { on: true,  p: 1.0, desc: "Charcoal for smithing, for other trades, and for heating." },
    "Wood management": { on: false, p: 0.5, desc: "Coppice the woodland so that there is always more to burn.", needs: ["terrain: forest"] }
  },
  "Household levy": {
    "Emergency defense": { on: true,  p: 1.0, desc: "One able-bodied adult from each household answers the alarm with whatever is at hand." }
  },
  "Citizen militia": {
    "Emergency defense": { on: true,  p: 1.0, desc: "Citizens who take up arms against raids and other threats." },
    "Muster training": { on: false, p: 0.5, desc: "Regular training days keep people ready without full-time soldiers." }
  },
  "City granaries": {
    "Grain storage": { on: true,  p: 1.0, desc: "Public grain, laid up in bulk for a famine or a siege." },
    "Rationing": { on: false, p: 0.6, desc: "Grain given out by measure when it is short, so that nobody hoards it." },
    "Grain loans": { on: false, p: 0.4, desc: "Advance grain to farmers against next harvest. Interest in kind." }
  },
  "City-state government": {
    "Civic law enforcement": { on: true,  p: 1.0, desc: "Courts, magistrates, and watch maintaining order within city-state territory.", needs: ["watch"] },
    "Trade licensing": { on: true, p: 0.9, desc: "Issue licences for merchants, markets, guilds, and regulated trades.", needs: ["market","guild"] },
    [DIPLOMATIC_FUNCTIONS]: { on: false, p: 0.6, desc: "Receive foreign emissaries and negotiate treaties with other cities." },
    "Tax collection": { on: false, p: 0.8, desc: "Collect the taxes on trade, property, and people that pay for running the city." }
  },
    "Colosseum/arena": {
    [GLADIATORIAL_COMBAT]: { on: true,  p: 1.0, desc: "Scheduled gladiatorial fights. What a ticket costs depends on the seat and the event." },
    "Sporting events": { on: true, p: 0.9, desc: "Athletics, chariot races, and team competitions." },
    "Animal spectacles": { on: false, p: 0.7, desc: "Beast fights, animal hunts, and exotic creature exhibitions." },
    "Venue hire": { on: false, p: 0.4, desc: "Hire arena for private events, executions, or large assemblies." }
  },
  "Contract killer": {
    "Assassination": { on: true,  p: 1.0, desc: "A named person killed discreetly. The killer answers no questions." },
    "Staging accidents": { on: false, p: 0.7, desc: "A death that looks natural or accidental, for a higher fee." },
    "Evidence removal": { on: false, p: 0.5, desc: "Get rid of witnesses, documents, and other evidence." }
  },
  "Craft guilds (5-15)": {
    [QUALITY_CERTIFICATION]: { on: true,  p: 1.0, desc: "The guild's mark on goods that meet its standards." },
    [APPRENTICESHIP_PROGRAMS]: { on: true, p: 0.8, desc: "Formal training under a master craftsperson, which takes years." },
    [DISPUTE_RESOLUTION]: { on: false, p: 0.6, desc: "Arbitrate disputes between guild members and their clients." },
    "Trade regulation": { on: false, p: 0.5, desc: "Enforce standards of work, and keep out unlicensed rivals." }
  },
  "Craft guilds (30-80)": {
    [QUALITY_CERTIFICATION]: { on: true,  p: 1.0, desc: "Each guild puts its own mark on work that is good enough." },
    [APPRENTICESHIP_PROGRAMS]: { on: true, p: 0.9, desc: "Apprentices placed in many different crafts." },
    "Market access": { on: false, p: 0.7, desc: "Guild members may trade and take contracts where others may not." },
    [POLITICAL_LOBBYING]: { on: false, p: 0.5, desc: "The guilds together press the government for terms that suit their trade." }
  },
  "Craft guilds (100-150+)": {
    "Market monopoly enforcement": { on: true,  p: 0.9, desc: "Only members may work in a guild trade. Others are prosecuted." },
    "Standards body": { on: true, p: 1.0, desc: "Set standards for every guild craft, and enforce them." },
    "Major contracts": { on: true, p: 0.8, desc: "Only guild members can bid on large civic and military supply contracts." },
    "Political power": { on: false, p: 0.6, desc: "Guilds this large have a strong say in the government." }
  },
  "Daily markets": {
    "Fresh produce": { on: true,  p: 1.0, desc: "Fruit, vegetables, dairy, and eggs, every morning.", excludes: ["crisis: under_siege"] },
    "General trade": { on: true, p: 0.9, desc: "Household goods, small crafts, and everyday items." },
    "Street food": { on: true, p: 0.8, desc: "Pies, stews, and roasted meats, sold hot to working people." },
    "Wholesale purchasing": { on: false, p: 0.5, desc: "Tavern keepers and institutions buying in bulk, early in the morning." }
  },
  "Dairy farmer": {
    "Fresh milk": { on: true,  p: 1.0, desc: "Daily milk from cattle, goats, or sheep depending on region." },
    "Cheese": { on: true, p: 0.8, desc: "Aged or fresh cheese, which poorer households often live on." },
    "Butter": { on: true, p: 0.8, desc: "Churned butter for cooking and table use." },
    "Cream": { on: false, p: 0.5, desc: "Cream for wealthy households and for pastry." }
  },
  "Democratic assembly": {
    "Civic voting": { on: true,  p: 1.0, desc: "Eligible citizens vote on laws, leadership, and major decisions." },
    "Petitions": { on: true, p: 0.8, desc: "Citizen grievances, formally put to the assembly." },
    "Public debate": { on: false, p: 0.7, desc: "Open debate sessions where citizens can speak to the assembly." },
    "Citizen registration": { on: false, p: 0.5, desc: "Register as a citizen entitled to vote and hold property." }
  },
  "Dragon resident": {
    "Draconic consultation": { on: false, p: 0.4, desc: "The dragon knows more of history and magic than anyone, when it cares to talk.", needs: ["magic"] },
    "Treasure appraisal": { on: false, p: 0.3, desc: "The dragon knows what everything is worth, and will say so unasked." },
    // A-04 (soak 1000 row 19): the dragon line is printed only where magic works. `magical`
    // is the world law's explicit magic metadata (generationContext.js ::
    // carriesExplicitMagicMetadata), so `allowsService` drops the row in a magic-off world;
    // the pool's non-magical sibling ("Treasure appraisal") is off by default, so no line.
    "Aerial deterrence": { on: true, p: 0.8, magical: true, desc: "No raiding force comes near a settlement with a dragon in plain sight." }
  },
  "Dream parlors (high magic)": {
    "Dream walking": { on: true,  p: 1.0, desc: "Clients are guided through a dream made for them, for pleasure or to heal." },
    "Memory extraction": { on: false, p: 0.5, desc: "Recover buried or forgotten memories, for an investigation or to treat the mind." },
    "Nightmare removal": { on: false, p: 0.6, desc: "Rid a sleeper of recurring nightmares. Many ask for it." },
    "Prophetic consultation": { on: false, p: 0.3, desc: "Bring on a prophetic dream. The visions are real but not always clear." }
  },
  "Enchanter's shop": {
    "Enchantment services": { on: true,  p: 1.0, desc: "Enchant weapons, armour, tools, and other objects to commission." },
    "Item identification": { on: true, p: 0.9, desc: "Identify the properties and history of magical items." },
    "Magic item repair": { on: false, p: 0.6, desc: "Restore faded or damaged magical properties. It is difficult work." },
    "Rune inscription": { on: false, p: 0.5, desc: "Inscribe permanent magical runes for warding, binding, or detection." }
  },
  "Fighting pits": {
    "Combat entertainment": { on: true,  p: 1.0, desc: "Fights for the crowd, armed or unarmed, by different rules and for different stakes." },
    "Betting": { on: true, p: 0.9, desc: "Wager on fight outcomes. House takes a cut." },
    "Grudge matches": { on: false, p: 0.4, desc: "Arrange a private fight to settle a personal dispute in front of witnesses." },
    "Recruitment screening": { on: false, p: 0.3, desc: "Those who need capable fighters come to watch the pits." }
  },
  "Fish market": {
    // A-11 (soak 1000 row 7): a morning catch only where there is water; inland the row is
    // this pool's own "Preserved fish" (the salted barrels the Fish market's catalog text names).
    "Fresh fish retail": { on: true,  p: 1.0, inlandAlternative: "Preserved fish", desc: "Fish sold daily from the morning catch. What there is depends on the season." },
    "Wholesale trade": { on: true, p: 0.8, desc: "Bulk purchase by taverns, institutions, and inland traders.", needs: ["institution: tavern"] }, // TAIL-SERVICES-3 (04603): its twin where no tavern stands, SERVICE_DESC_SIBLINGS
    "Preserved fish": { on: false, p: 0.6, desc: "Smoked, dried, and salt-preserved fish for storage and inland trade." }
  },
  "Foundling home": {
    "Child care": { on: true,  p: 1.0, desc: "Care for abandoned and orphaned children." },
    "Adoption placement": { on: false, p: 0.5, desc: "Find families for the children." },
    [APPRENTICESHIP_PLACEMENT]: { on: false, p: 0.6, desc: "Arrange trade apprenticeships for older children." }
  },
  "Free company hall": {
    "Mercenary hire": { on: true,  p: 1.0, desc: "Hire trained soldiers for military campaigns, garrison duty, and escorts." },
    "Escort contracts": { on: true, p: 0.9, desc: "Armed escort for valuable shipments, merchants, and travellers." },
    "Military training": { on: false, p: 0.6, desc: "Professional soldiers train militia or household guards for a fee." },
    "Intelligence": { on: false, p: 0.4, desc: "Sell military intelligence from recent campaigns and scouting." }
  },
    "Gambling den": {
    "Games of chance": { on: true,  p: 1.0, desc: "Dice, cards, and other games of chance, with the odds on the side of the house." },
    "Private rooms": { on: false, p: 0.5, desc: "Private tables for wealthy clients, with higher stakes and better service." },
    "Loans": { on: false, p: 0.6, desc: "Credit for players who are losing, at punishing rates." }
  },
  "Gambling halls": {
    "Organised games": { on: true,  p: 1.0, desc: "Several tables going at once, each with someone to see that the play is fair." },
    "High-stakes tables": { on: false, p: 0.5, desc: "Tables for serious players, where even the lowest bet is high." },
    "Tournament events": { on: false, p: 0.4, desc: "Gambling tournaments. There is a stake to enter and a prize to win." }
  },
  "Gambling district": {
    "Full gambling services": { on: true,  p: 1.0, desc: "Every kind of gambling, in one house or another." },
    "Bookmaking": { on: true, p: 0.8, desc: "Place and take bets on events elsewhere: races, fights, elections." },
    "Money changing": { on: false, p: 0.7, desc: "Winnings and debts changed from one currency to another." }
  },
  "Gladiatorial school": {
    "Gladiator training": { on: true,  p: 1.0, desc: "Fighters trained for the arena, in all its styles." },
    "Gladiator hire": { on: true, p: 0.9, desc: "Rent trained gladiators for arena performances or private display." },
    [COMBAT_INSTRUCTION]: { on: false, p: 0.5, desc: "Teach wealthy private clients and bodyguards to fight." }
  },
  "Glassmakers": {
    "Window glass": { on: true,  p: 1.0, desc: "Flat glass for windows, which only the prosperous can afford." },
    "Glassware": { on: true, p: 0.8, desc: "Cups, bottles, vials, and tableware, for use or for show." },
    "Optical lenses": { on: false, p: 0.4, desc: "Lenses for spectacles, telescopes, and magnifying glasses." },
    "Stained glass": { on: false, p: 0.3, desc: "Coloured decorative glass for religious and prestige buildings." }
  },
  "Golem workforce": {
    "Heavy labour": { on: true,  p: 1.0, desc: "Golems do work that is dangerous, dull, or heavy, and never complain." },
    "Construction work": { on: true, p: 0.8, desc: "Help with building that never tires, eats, or asks to be paid." },
    "Guard duty": { on: false, p: 0.5, desc: "Guards that stand or patrol, and cannot be bribed." }
  },
  "Great cathedral": {
    "High religious ceremony": { on: true,  p: 1.0, desc: "The greatest observances of the faith, on major feast days and state occasions." },
    "Pilgrimage services": { on: true, p: 0.9, desc: "Lodge pilgrims and see to them. Relics, blessings, and remissions are sold outright." },
    "Religious courts": { on: false, p: 0.6, desc: "Proceedings of the faith for matters within clerical jurisdiction." },
    "Dispensations": { on: false, p: 0.5, desc: "Permission from the faith for forbidden actions: marriages, business practices, oaths." },
    "Sanctuary": { on: false, p: 0.4, desc: "The ancient right of refuge, claimed at the altar and honoured by custom." }
  },
  "Great library": {
    "Research access": { on: true,  p: 1.0, desc: "Read in an enormous collection of texts, scrolls, and records." },
    "Copying services": { on: true, p: 0.8, desc: "Texts copied for a fee. One may take a scribe weeks." },
    "Archival search": { on: false, p: 0.7, desc: "A librarian helps to search for a particular piece of history." },
    "Expert consultation": { on: false, p: 0.5, desc: "Its own scholars, who can be consulted on their subjects." }
  },
  "Guild consortium": {
    "Inter-guild arbitration": { on: true,  p: 1.0, desc: "Resolve disputes between different guilds without going to civil courts." },
    "Joint ventures": { on: false, p: 0.5, desc: "Large contracts that need more than one kind of guild." },
    [POLITICAL_LOBBYING]: { on: false, p: 0.6, desc: "The guilds speak together in civic politics, and count for more than any one would alone." }
  },
  "Guild governance": {
    "Trade regulation": { on: true,  p: 1.0, desc: "Keep work up to standard, and stop unlicensed trade in the settlement." },
    "Standard setting": { on: true, p: 0.8, desc: "Set the quality, weights, and measures for the guild trades." },
    "Member discipline": { on: false, p: 0.5, desc: "Punish guild members who break the standards or trade dishonestly." }
  },
    "Hedge wizard": {
    "Minor spells": { on: true,  p: 1.0, desc: "Small everyday magic: light, mending, cleaning, minor wards." },
    "Curse removal": { on: true, p: 0.7, desc: "Break minor curses and hexes, but nothing stronger." },
    "Fortune telling": { on: false, p: 0.8, desc: "Read signs and portents, now and then correctly." },
    "Hedge medicine": { on: false, p: 0.5, desc: "Herbs and minor magic for common ailments." }
  },
  "Hired blades": {
    "Bodyguard service": { on: true,  p: 1.0, desc: "Personal protection for merchants, officials, and travellers.", excludes: ["crisis: under_siege"] }, // BAR5-MARKS: its siege twin (SERVICE_DESC_SIBLINGS)
    "Escort": { on: true, p: 0.9, desc: "Armed guards go with valuable shipments and vulnerable travellers." },
    "Bounty hunting": { on: false, p: 0.5, desc: "Track and return fugitives. Payment on delivery." },
    "Muscle for hire": { on: false, p: 0.4, desc: "Frighten people, collect debts, and settle other problems, with no questions asked." }
  },
  "Hireling hall": {
    "Laborer hire": { on: true,  p: 1.0, desc: "Labourers for day work, unskilled or half skilled." },
    "Specialist hire": { on: true, p: 0.8, desc: "Skilled workers and specialists, hired for a set time." },
    "Domestic staff": { on: false, p: 0.6, desc: "Servants, cooks, and household staff for wealthy employers." },
    "Seasonal workers": { on: false, p: 0.5, desc: "Field hands and harvest workers, hired by the season." }
  },
  "Hospital network": {
    "Emergency treatment": { on: true,  p: 1.0, desc: "Quick help for injuries, accidents, and sudden illness.", tendsSick: true },
    "Specialist care": { on: true, p: 0.8, desc: "Patients sent on to physicians who know their condition.", tendsSick: true },
    "Long-term recovery": { on: false, p: 0.7, desc: "Wards for patients who need long treatment.", tendsSick: true },
    "Medical training": { on: false, p: 0.4, desc: "Apprentice physicians and surgeons learn at the bedside." }
  },
    "Inn (multiple)": {
    "Accommodation": { on: true,  p: 1.0, desc: "Beds, from a dormitory to a private room. Some houses are better than others." },
    "Meals and drink": { on: true, p: 0.9, desc: "Hot meals and drink of most kinds, in more than one place." },
    "Stabling": { on: true, p: 0.8, desc: "Horse care, feed, and overnight stabling." },
    "Message receipt": { on: false, p: 0.5, desc: "Receive and hold messages and parcels for guests and travellers." }
  },
  "Inns and taverns (district)": {
    "Full accommodation": { on: true,  p: 1.0, desc: "Rooms of every quality and at every price." },
    "Entertainment": { on: true, p: 0.8, desc: "Performers, games, and live music, every night of the week." },
    "Information hub": { on: false, p: 0.7, desc: "Travellers pass through all the time and bring news and rumours." }
  },
  "Kidnapping ring": {
    "Abduction for hire": { on: true,  p: 0.9, desc: "Seize someone and hold them, on contract." },
    "Ransom facilitation": { on: false, p: 0.7, desc: "Agree the ransom and arrange a safe release, for a cut." },
    "Safe houses": { on: false, p: 0.5, desc: "Safe places to hold victims or hide fugitives." }
  },
  // BAR6-HOUSES (the chair's ruling SV1, 2026-11-16; vetoable by the owner): a service that names the lord, the crown or the
  // monarch declares the sovereign atom (`facts/sovereign.js`). Each of these is its own house's (a lord's appointee, steward or
  // reeve, a noble governor, a royal seat), whose name gives the sovereign, so the roll admits it wherever it is drawn.
  "Lord's appointee": {
    "Administrative orders": { on: true,  p: 1.0, desc: "See that the lord's directives are carried out here.", needs: ["sovereign"] },
    "Tax collection": { on: true, p: 0.9, desc: "Collect rents and taxes owed to the lord.", needs: ["sovereign"] },
    "Legal representation": { on: false, p: 0.5, desc: "Represent the lord's interests in local disputes.", needs: ["sovereign"] }
  },
  "Lord's steward": {
    "Estate management": { on: true,  p: 1.0, desc: "Oversee the lord's properties, staff, and revenues.", needs: ["sovereign"] },
    "Record keeping": { on: true, p: 0.9, desc: "Maintain accounts, rental rolls, and estate documents." },
    "Supplier contracts": { on: false, p: 0.5, desc: "Negotiate supply contracts for the lord's household.", needs: ["sovereign"] }
  },
  "Luxury goods quarter": {
    // BAR2-SERVICES (the chair's ruling SV2, 2026-11-15): the row names no good the town may lack (it sold "rare spices" where the
    // town's own need line says spices are wanted and not brought in: 21 of 97 printing dumps). VETOABLE wording (the owner's).
    "High-end retail": { on: true,  p: 1.0, desc: "Jewellery, fine clothing, and luxury goods from across the world." },
    [CUSTOM_COMMISSIONS]: { on: true, p: 0.8, desc: "Luxury pieces made to the client's order." },
    "Exotic imports": { on: false, p: 0.6, desc: "Goods from distant regions that are sold nowhere else." },
    "Appraisal": { on: false, p: 0.5, desc: "Professional valuation of luxury goods, heirlooms, and estate items." }
  },
  "Mages' guild": {
    "Spell services": { on: true,  p: 1.0, desc: "Magic for hire: scrying, messages, transport, and warding." },
    "Arcane training": { on: true, p: 0.8, desc: "Lessons in magic for members and paying students." },
    "Magic item appraisal": { on: false, p: 0.7, desc: "Assess the nature and value of magical items." },
    "Research access": { on: false, p: 0.5, desc: "Members may use the guild's books and its research." }
  },
  "Major annual fairs": {
    "Large-scale trading": { on: true,  p: 1.0, desc: "The biggest trading days of the year, with merchants from distant regions." },
    "Livestock auctions": { on: true, p: 0.9, desc: "Livestock of every kind and quality, sold to the highest bidder." },
    "Entertainment and spectacle": { on: true, p: 0.8, desc: "Great shows, contests, and public pageants." },
    "Foreign merchants": { on: false, p: 0.6, desc: "Traders from other lands bring goods that cannot be had the rest of the year." }
  },
  "Major hospital": {
    "Surgical procedures": { on: true,  p: 1.0, desc: "Operations for injuries, tumours, and structural problems. Not everyone lives.", tendsSick: true },
    "Specialist physicians": { on: true, p: 0.9, desc: "Physicians who each know one disease or treatment well.", tendsSick: true },
    "Recovery wards": { on: true, p: 0.8, desc: "Wards for a long recovery, after illness or surgery.", tendsSick: true },
    "Medical training": { on: false, p: 0.5, desc: "New physicians, taught at the bedside." }
  },
  "Market square": {
    "Weekly market": { on: true,  p: 1.0, desc: "Regular market days with produce, goods, and livestock." },
    "Public auctions": { on: false, p: 0.5, desc: "Auction of goods, animals, and estates on market days." },
    "Civic announcements": { on: true, p: 0.8, desc: "Official proclamations, wanted notices, and public notices read in the square." }
  },
  "Mayor and council": {
    [CIVIC_ADMINISTRATION]: { on: true,  p: 1.0, desc: "The daily running of the settlement: its plans, its money, and its disputes." },
    "Trade licensing": { on: true, p: 0.9, desc: "Issue permits for market stalls, new businesses, and regulated trades.", needs: ["market"] },
    "Legal appeals": { on: false, p: 0.6, desc: "Hear appeals against magistrate decisions and resolve serious disputes." }
  },
  "Mercenary quarter": {
    "Mercenary hire": { on: true,  p: 1.0, desc: "Several companies with soldiers for hire. Their rates and reputations differ." },
    "Veteran expertise": { on: true, p: 0.8, desc: "Former soldiers who can be paid for military advice." },
    [EQUIPMENT_PURCHASE]: { on: false, p: 0.6, desc: "Military equipment, weapons, and armour from specialist suppliers." }
  },
  "Merchant oligarchy": {
    "Trade monopoly access": { on: true,  p: 0.8, desc: "Buy goods that only the oligarchy has the right to trade in." },
    "Investment": { on: false, p: 0.5, desc: "A share in the oligarchy's ventures. They pay well, and few are let in." },
    "Political influence": { on: false, p: 0.4, desc: "The oligarchy shapes policy, and it pays to know its people." }
  },
  "Message network (high magic)": {
    "Instant messaging": { on: true,  p: 1.0, desc: "Word reaches any station on the network almost at once, by magic." },
    [SECURE_COMMUNICATIONS]: { on: true, p: 0.8, desc: "Messages that nobody can intercept, in cipher or under a ward." },
    "Magical courier": { on: false, p: 0.5, desc: "Parcels sent by magic along the network." }
  },
  "Mills (2-5)": {
    "Grain grinding": { on: true,  p: 1.0, desc: "Grind grain into flour for bread and other foods." },
    "Fulling cloth": { on: false, p: 0.4, desc: "Wool cloth fulled at one of the mills." },
    "Sawing timber": { on: false, p: 0.3, desc: "Planks cut by water power at one of the larger mills." }
  },
  "Mint (official)": {
    "Coin production": { on: true,  p: 1.0, desc: "Official coin struck from bullion, its weight and quality guaranteed." },
    "Bullion exchange": { on: true, p: 0.8, desc: "Convert raw silver and gold into official coin at the assayed rate." },
    "Coin inspection": { on: false, p: 0.5, desc: "Check coins for quality and forgery, with a certificate for those who want one." }
  },
  "Monastery or friary": {
    [RELIGIOUS_SERVICES]: { on: true,  p: 1.0, desc: "Rites, prayers, and observances. Open to locals and pilgrims.", excludes: ["crisis: under_siege"] }, // BAR5-MARKS: its siege twin (SERVICE_DESC_SIBLINGS)
    "Hospitality": { on: true, p: 0.8, desc: "Food and shelter for travellers and pilgrims. Often free or by donation." },
    "Copyist services": { on: true, p: 0.7, desc: "Copy manuscripts and documents. Most books come from here." },
    "Herbalism and healing": { on: false, p: 0.5, desc: "Monastic herb gardens, and people who know how to use what grows there.", tendsSick: true },
    "Education": { on: false, p: 0.4, desc: "Teach reading, writing, and reckoning. Often nobody else does." }
  },
  "Money changers": {
    "Currency exchange": { on: true,  p: 1.0, desc: "One currency changed for another at the posted rate, less a margin." },
    "Coin appraisal": { on: true, p: 0.8, desc: "Assess weight and purity of coins. Identify clipped or debased currency." },
    "Safekeeping": { on: false, p: 0.4, desc: "Money kept safe for a short time, with less ceremony than a bank." },
    "Small loans": { on: false, p: 0.3, desc: "Small sums lent for a short time at high rates, to people who cannot wait." }
  },
  "Multiple adventurers' guilds": {
    "Quest coordination": { on: true,  p: 1.0, desc: "Contracts posted by several guilds, some far more dangerous than others." },
    "Equipment and supply": { on: true, p: 0.8, desc: "Shops for adventuring gear, beside the guild halls." },
    "Training": { on: false, p: 0.6, desc: "The guilds teach dungeoneering, monster lore, and survival." }
  },
  "Multiple court buildings": {
    "Civil litigation": { on: true,  p: 1.0, desc: "Hear disputes over trade, property, inheritance, and contracts." },
    "Criminal proceedings": { on: true, p: 0.9, desc: "Prosecute crimes from petty theft to capital offences." },
    "Appeals": { on: false, p: 0.6, desc: "Higher courts review decisions from lower magistrate courts." }
  },
  "Multiple criminal factions": {
    "Protection rackets": { on: true,  p: 0.9, desc: "Several gangs, each running protection in its own district." },
    "Illicit goods": { on: true, p: 0.8, desc: "Contraband, stolen goods, and prohibited services, from more than one gang." },
    "Faction information": { on: false, p: 0.5, desc: "Information about criminal operations: loyalties, territories, and rivalries." }
  },
  "Multiple garrisons": {
    "District security": { on: true,  p: 1.0, desc: "A military presence in several districts." },
    "Rapid response": { on: true, p: 0.8, desc: "Garrisons in several places, so that help can get anywhere in the city quickly." },
    "Military training grounds": { on: false, p: 0.5, desc: "Garrison facilities used for training soldiers and militia.", needs: ["militia"] }
  },
  "Multiple market squares": {
    "District trading": { on: true,  p: 1.0, desc: "Each district has its own market square for what people there need." },
    "Specialty markets": { on: false, p: 0.6, desc: "Different squares specialize: livestock here, cloth there, luxury goods elsewhere." }
  },
  "Multiple monasteries": {
    "Religious network": { on: true,  p: 1.0, desc: "Several religious orders across the city, each with its own services." },
    "Educational network": { on: true, p: 0.7, desc: "Monastic schools that teach reading and other basics in several districts." },
    "Information network": { on: false, p: 0.5, desc: "The monasteries write to one another, so each knows what the others have heard." }
  },
  "Multiple theaters": {
    "Regular performances": { on: true,  p: 1.0, desc: "Plays, concerts, and other shows every night, on several stages." },
    "Diverse programming": { on: true, p: 0.9, desc: "Comedy at one house, tragedy or opera at another." },
    "Venue hire": { on: false, p: 0.4, desc: "Hire a theatre for private performances or special events." }
  },
  "Noble governor": {
    "Noble administration": { on: true,  p: 1.0, desc: "Govern in the name of the crown or great noble house.", needs: ["sovereign"] },
    "Court access": { on: false, p: 0.5, desc: "An introduction to noble court circles, for petitioners with ambitions." },
    "Patronage": { on: false, p: 0.4, desc: "Noble patronage for artists, scholars, and loyal subjects." }
  },
  "Pack animal trader": {
    "Pack animal sales": { on: true,  p: 1.0, desc: "Mules, donkeys, and oxen for sale, to pull or to carry." },
    "Pack animal hire": { on: true, p: 0.9, desc: "Rent animals with or without handler for journeys." },
    "Tack and equipment": { on: false, p: 0.7, desc: "Pack saddles, harness, and carrying equipment." }
  },
  "Palace/government complex": {
    "State administration": { on: true,  p: 1.0, desc: "The whole state or region is run from here." },
    [DIPLOMATIC_FUNCTIONS]: { on: true, p: 0.7, desc: "Receive foreign ambassadors and conduct state diplomacy." },
    "Royal audiences": { on: false, p: 0.3, desc: "Formal petitions to the ruler or their appointed representatives." }
  },
  "Parish church": {
    [RELIGIOUS_SERVICES]: { on: true,  p: 1.0, desc: "Rites, observances, and the seasonal calendar." },
    "Life ceremonies": { on: true, p: 1.0, desc: "The rites at births, marriages, and funerals." },
    "Community gathering": { on: false, p: 0.7, desc: "The temple space is also used for meetings that have nothing to do with the faith." },
    "Records": { on: false, p: 0.5, desc: "Births, marriages, and deaths, written down by the faith. In many areas nobody else keeps a record." }
  },
  "Parish churches (2-5)": {
    [RELIGIOUS_SERVICES]: { on: true,  p: 1.0, desc: "Several congregations, each with its own district or community." },
    "Life ceremonies": { on: true, p: 1.0, desc: "Births, marriages, and funerals across several congregations." },
    "Record keeping": { on: false, p: 0.6, desc: "The congregations' records, which between them cover the whole settlement." }
  },
  "Parish churches (10-30)": {
    "Full religious coverage": { on: true,  p: 1.0, desc: "Every parish served. The rites are open to all." }, // TAIL-SERVICES-3 (B06916): the house is the parish churches
    "Network coordination": { on: false, p: 0.5, desc: "The congregations settle feast days and city-wide observances between them." }
  },
  "Parish churches (50-100+)": {
    "Citywide religious infrastructure": { on: true,  p: 1.0, desc: "The faith has a house in every part of the city." },
    "Religious hierarchy": { on: false, p: 0.5, desc: "The many ranks of the faith, who settle its money and its appointments." }
  },
  "Peat cutter": {
    "Peat fuel supply": { on: true,  p: 1.0, desc: "Cut and dried peat blocks for fuel, much used where wood is scarce." }
  },
  "Planar embassy": {
    "Extraplanar relations": { on: true,  p: 1.0, desc: "Formal diplomacy with the beings and powers of other planes." },
    "Portal access": { on: false, p: 0.5, desc: "Planar portals for travel and trade, open only with permission." },
    "Planar trade brokerage": { on: false, p: 0.4, desc: "Arrange trade in goods and services from other planes." }
  },
  "Planar traders": {
    "Exotic extraplanar goods": { on: true,  p: 1.0, desc: "Goods from other planes that cannot be had in any other way." },
    "Rare materials": { on: true, p: 0.8, desc: "Planar components: stardust, shadow silk, elemental crystals." },
    "Dimensional storage": { on: false, p: 0.5, desc: "Bags of holding and portable holes, which merchants make good use of." },
    "Planar information": { on: false, p: 0.4, desc: "Knowledge of other planes: geography, powers, and dangers." }
  },
  "Priest (resident)": {
    [RELIGIOUS_SERVICES]: { on: true,  p: 1.0, desc: "Daily prayers, blessings, and religious counsel." },
    "Healing": { on: true, p: 0.7, desc: "Divine healing magic for the sick and injured.", needs: ["magic"], tendsSick: true },
    "Life ceremonies": { on: true, p: 1.0, desc: "Births, marriages, and funerals." },
    "Spiritual counsel": { on: false, p: 0.6, desc: "Guidance on moral and spiritual matters." }
  },
  "Printing house": {
    "Document printing": { on: true,  p: 1.0, desc: "Print official documents, contracts, and broadsides in quantity." },
    "Book reproduction": { on: true, p: 0.8, desc: "Print existing texts in quantity, which makes books far cheaper." },
    "Broadsheet publication": { on: false, p: 0.5, desc: "Printed sheets of news or opinion, put out regularly." },
    "Custom printing": { on: false, p: 0.4, desc: "Announcements, invitations, and handbills printed to order." }
  },
  "Professional city watch": {
    "Law enforcement": { on: true,  p: 1.0, desc: "Patrol, arrest, and basic investigation of crimes." },
    "Crime reporting": { on: true, p: 0.8, desc: "Take down reports of crimes, and issue warrants." },
    "Missing persons": { on: false, p: 0.4, desc: "Look for missing people, with mixed success." },
    "Escort service": { on: false, p: 0.3, desc: "An official escort for valuables, or for people in danger." }
  },
  "Public bathhouse": {
    "Bathing": { on: true,  p: 1.0, desc: "Hot and cold baths for a small fee." },
    "Grooming": { on: true, p: 0.8, desc: "Haircuts, shaving, and other simple grooming." },
    "Massage": { on: false, p: 0.5, desc: "Massage for aches and pains, by trained attendants." },
    "Social gathering": { on: false, p: 0.6, desc: "People meet in the bathhouse to talk, on business or for company." }
  },
  "Red light district": {
    "Paid companionship": { on: true,  p: 1.0, desc: "Several houses offering companionship, at different prices." },
    "Entertainment venues": { on: true, p: 0.8, desc: "Shows and music of a kind not put on elsewhere." },
    "Discreet information": { on: false, p: 0.6, desc: "Workers hear everything, and the right question gets an answer." }
  },
  "Resident smith (part-time)": {
    "Basic smithing": { on: true,  p: 1.0, desc: "Simple ironwork, repairs, and basic tool making." },
    "Horseshoeing": { on: true, p: 0.8, desc: "Working horses shod." }
  },
  "River ferry": {
    "River crossing": { on: true,  p: 1.0, desc: "Transport foot travellers and small goods across the river.", needs: ["river"] },
    "Small cargo": { on: false, p: 0.6, desc: "Move small amounts of cargo across the river.", needs: ["river"] }
  },
  "Royal seat": {
    "State governance": { on: true,  p: 1.0, desc: "Centre of royal administration and decision-making." },
    "Noble registration": { on: false, p: 0.5, desc: "Register noble titles, land grants, and hereditary claims." },
    "Royal audience": { on: false, p: 0.2, desc: "A petition to the monarch in person, which few are ever granted.", needs: ["sovereign"] }
  },
  "Scroll scribe": {
    "Document writing": { on: true,  p: 1.0, desc: "Write contracts, letters, and official documents for illiterate clients." },
    "Legal documents": { on: true, p: 0.8, desc: "Properly formatted wills, deeds, and binding contracts." },
    "Letter drafting": { on: true, p: 0.9, desc: "Write letters for clients, and keep quiet about them." },
    "Copying": { on: false, p: 0.6, desc: "Copy existing texts and documents. Printing is quicker and cheaper." }
  },
  "Shepherd": {
    "Livestock management": { on: true,  p: 1.0, desc: "Tend, protect, and move flocks between pastures." },
    "Wool shearing": { on: true, p: 0.8, desc: "Sheep shorn once a year." },
    "Livestock sales": { on: false, p: 0.5, desc: "Sell sheep and lambs for meat, breeding, and leather." }
  },
  "Small hospital": {
    "Wound treatment": { on: true,  p: 1.0, desc: "Clean, stitch, and dress wounds. Prevent infection where possible.", tendsSick: true },
    "Fever and illness": { on: true, p: 0.8, desc: "Treat common diseases and fevers with the knowledge available.", tendsSick: true },
    "Midwifery": { on: true, p: 0.9, desc: "Help with difficult births and with trouble after them." }
  },
  "Smuggling operation": {
    "Contraband transport": { on: true,  p: 1.0, desc: "Move restricted goods across borders and through customs." },
    "Safe passage": { on: false, p: 0.6, desc: "Move people who cannot travel openly: fugitives, spies, deserters." },
    "Hidden storage": { on: false, p: 0.4, desc: "Conceal goods in false walls, underground caches, and decoy shipments." }
  },
  "Smuggling waypoint": {
    "Route handoff": { on: true,  p: 1.0, desc: "Receive and pass on goods along the smuggling chain." },
    "Safe house": { on: false, p: 0.5, desc: "Temporary safe shelter for smugglers and their cargo." }
  },
  "Specialized metalworkers": {
    "Precision metalwork": { on: true,  p: 1.0, desc: "Fine metal parts for clocks, mechanisms, and specialist tools." },
    "Alloy production": { on: true, p: 0.8, desc: "Bronze, brass, steel, and specialist alloys to commission." },
    "Technical consulting": { on: false, p: 0.5, desc: "Advice on structural metalwork and machinery." },
    "Specialty repairs": { on: false, p: 0.4, desc: "Repair precision instruments, magical devices, and complex mechanisms.", needs: ["magic"] }
  },
  "Stable master": {
    "Horse boarding": { on: true,  p: 1.0, desc: "Feed, water, and shelter other people's horses." },
    "Grooming and care": { on: true, p: 0.9, desc: "Groom and exercise boarded horses, and watch their health." },
    "Horse hire": { on: false, p: 0.6, desc: "Rent horses for local or short-distance travel." }
  },
  "Stable yard": {
    "Basic horse care": { on: true,  p: 1.0, desc: "Feed and shelter for a traveller's horse during the stay." },
    "Overnight boarding": { on: true, p: 0.8, desc: "Full overnight care for horses." }
  },
  "Street gang": {
    "Petty crime": { on: true,  p: 0.9, desc: "Pickpocketing, muggings, and opportunistic theft in their territory." },
    "Local intelligence": { on: false, p: 0.7, desc: "They know who goes where in their district, and will sell it." },
    "Low-level enforcement": { on: false, p: 0.4, desc: "Muscle for local criminals who want a job done cheaply." }
  },
    "Tanner (established)": {
    "Leather production": { on: true,  p: 1.0, desc: "Convert raw hides into finished leather ready for cobblers, saddlers, and armourers." },
    "Leather goods": { on: true, p: 0.7, desc: "Belts, bags, and plain leather goods made here." },
    "Hide sourcing": { on: false, p: 0.5, desc: "Buy hides in quantity from butchers and slaughterhouses." }
  },
  "Tanners": {
    "Hide processing": { on: true,  p: 1.0, desc: "Basic tanning of animal hides into usable leather." },
    "Bulk leather": { on: false, p: 0.7, desc: "Leather in quantity, for large contracts." }
  },
  "Taverns (5-20)": {
    "Drink service": { on: true,  p: 1.0, desc: "Ale, wine, and spirits, at several houses." },
    "Meals": { on: true, p: 0.8, desc: "Hot food in most of the houses, from pottage to roasted meats." },
    "Short accommodation": { on: true, p: 0.6, desc: "Most taverns have a bed or some floor to sleep on." },
    "Information": { on: false, p: 0.7, desc: "Drinking loosens tongues, and there is news and rumour to be picked up." }
  },
  "Theaters": {
    "Performances": { on: true,  p: 1.0, desc: "Plays, comedies, tragedies, and spectacles performed by professional companies." },
    "Rehearsal space hire": { on: false, p: 0.4, desc: "Private performances or rehearsals in the theatre while it stands empty." },
    "Costume and prop hire": { on: false, p: 0.3, desc: "Stage costumes and props for hire." }
  },
  "Thieves' guild (powerful)": {
    "Burglary": { on: true,  p: 0.9, desc: "A particular item stolen to order, without fuss." },
    "Fence services": { on: true, p: 1.0, desc: "Sell stolen goods as if they were honest ones." },
    "Intelligence network": { on: false, p: 0.7, desc: "Information on people, how they are guarded, and what they own." },
    "Criminal protection": { on: false, p: 0.5, desc: "Pay the guild and small criminal operations are left alone." },
    "Safe house": { on: false, p: 0.5, desc: "Rotating addresses across the city, no two known to the same people. Lent at the guild's discretion." }
  },
  "Thieves' guild chapter": {
    "Theft coordination": { on: true,  p: 0.8, desc: "Run the pickpockets, burglars, and robbers of the district." },
    "Fencing": { on: true, p: 0.9, desc: "Fences nearby who buy from members of the chapter." },
    "Safe house": { on: false, p: 0.5, desc: "A room kept ready for members who need to be elsewhere for a while. Guild business only." },
    "Protection": { on: false, p: 0.4, desc: "The chapter protects criminals who work with it." }
  },
  "Toll bridge": {
    "Crossing fee": { on: true,  p: 1.0, desc: "Everyone who crosses pays a toll, set by the load and the cargo." },
    "Cargo inspection": { on: false, p: 0.3, desc: "Check loads for contraband or unpaid duties." }
  },
  "Town crier": {
    "Official announcements": { on: true,  p: 1.0, desc: "Proclaim laws, decrees and official notices to the public." }, // BAR7-LINES (6e, the chair's SV2): a crier proclaims for whoever rules; no crown
    "Commercial announcements": { on: false, p: 0.6, desc: "Paid announcements for merchants, events, and wanted notices." }
  },
  "Town watch": {
    "Night patrol": { on: true,  p: 1.0, desc: "Patrol the streets after dark and see to any trouble." },
    "Gate duty": { on: true, p: 0.8, desc: "Check travellers entering and leaving. Note unusual visitors.", needs: ["gate"] },
    "Crime response": { on: false, p: 0.7, desc: "Respond to reported crimes and pursue fleeing suspects." }
  },
  "Travelers' inn": {
    "Accommodation": { on: true,  p: 1.0, desc: "Beds for travellers, in a dormitory or a private room." },
    "Meals": { on: true, p: 0.9, desc: "Hot meals for travellers, in large helpings." },
    "Route information": { on: false, p: 0.6, desc: "Ask the innkeeper how far it is, how the roads are, and what to look out for." }
  },
  "Traveling hedge wizard": {
    "Minor spells for hire": { on: true,  p: 1.0, desc: "Small useful spells for a fee: mending, light, messages." },
    "Fortune telling": { on: true, p: 0.8, desc: "Divination and portents. Nobody can say how much of it is right." },
    "Exotic components": { on: false, p: 0.4, desc: "Sell unusual ingredients and components acquired on travels." }
  },
  "Undead labor": {
    "Heavy labor": { on: true,  p: 1.0, desc: "Skeletons and zombies do the dangerous or exhausting work, unpaid and unfed." },
    "Night work": { on: true, p: 0.8, desc: "Undead don't need light or rest, and work through the night." },
    "Hazardous tasks": { on: false, p: 0.5, desc: "Tasks too dangerous for living workers, in bad air or under a failing roof." }
  },
    "Village musician": {
    "Music and entertainment": { on: true,  p: 1.0, desc: "Songs, dances, and music for celebrations and gatherings." },
    "Music lessons": { on: false, p: 0.3, desc: "Lessons for anyone who wants to learn." }
  },
  "Village watch": {
    "Night watch": { on: true,  p: 1.0, desc: "Walk the lanes after dark and raise the alarm at trouble." },
    "Hue and cry": { on: false, p: 0.6, desc: "Turn the village out after a thief or a stray beast." }
  },
  "Village reeve": {
    "Administrative oversight": { on: true,  p: 1.0, desc: "Run the village day to day, and share out the strips and the commons." },
    [DISPUTE_RESOLUTION]: { on: true, p: 0.8, desc: "Settle small disputes before they have to go higher." },
    "Tax collection": { on: false, p: 0.7, desc: "Collect the dues owed to the lord, and account for what is held in common.", needs: ["sovereign"] }
  },
  "Village scribe": {
    "Letter writing": { on: true,  p: 1.0, desc: "Write letters for illiterate villagers." },
    "Document reading": { on: true, p: 0.9, desc: "Read official documents and explain their contents." },
    "Contract recording": { on: false, p: 0.4, desc: "Write down and witness simple agreements between parties." }
  },
  "Weavers/Textile workers": {
    "Cloth production": { on: true,  p: 1.0, desc: "Weave wool, linen, and other fibres into cloth for clothing and trade." },
    "Custom weaving": { on: false, p: 0.5, desc: "Cloth woven to whatever pattern a wealthy client wants." },
    "Dyeing": { on: false, p: 0.4, desc: "Colour cloth in a range of shades. Bright dyes are expensive." }
  },
  "Wildfowler": {
    "Wild game sales": { on: true,  p: 1.0, desc: "Waterfowl, snipe, and upland birds caught in season." },
    "Trapping": { on: true, p: 0.8, desc: "Set and maintain traps across marshes and woodland." },
    "Feather trade": { on: false, p: 0.4, desc: "Collect and sell feathers for fletching, bedding, and quill pens." }
  },
    "Slave market district": {
    "Slave auction": { on: true,  p: 1.0, desc: "Slaves sold at regular auctions, on several blocks, by licensed auctioneers." },
    "Brokerage": { on: true, p: 0.9, desc: "A go-between for slave traders and buyers, paid by commission." },
    "Registry": { on: true, p: 0.8, desc: "Official record of owned persons, transfers of title, and manumission papers." },
    "Import processing": { on: false, p: 0.7, desc: "Receive, quarantine, and process incoming slave shipments from distant regions." },
    "Skilled labor matching": { on: false, p: 0.6, desc: "Find skilled enslaved artisans, scribes, and tutors for buyers who pay more." }
  },
  "Human trafficking network": {
    "Disappearances": { on: true,  p: 0.9, desc: "People go missing. Usually blamed on bandits or the river.", needs: ["river"] },
    "Document forgery": { on: false, p: 0.7, desc: "False freedom papers, altered identities, forged ownership documents." },
    "Transport routes": { on: false, p: 0.6, desc: "Safe houses and handoff points for moving people unnoticed." }
  },
  // ── Remaining institutions with services ─────────────────────────────────
  "Carpenter": {
    "Basic carpentry": { on: true,  p: 1.0, desc: "Furniture, shelves, and plain woodwork of any kind." },
    "Building repairs": { on: true, p: 0.9, desc: "Fix structural problems, patch roofs, and replace rotted timbers." }
  },
  "Thatcher": {
    "Thatching": { on: true,  p: 1.0, desc: "Lay and mend roofs of reed or straw, which most common buildings have." },
    "Roof inspection": { on: false, p: 0.5, desc: "Check the thatch and say when it will need replacing." }
  },
  "Cooper": {
    "Barrel making": { on: true,  p: 1.0, desc: "Watertight barrels for ale, wine, salt meat, and fish." },
    "Cask repair": { on: true, p: 0.8, desc: "Mend used barrels, which for a small leak is cheaper than buying new." },
    "Custom containers": { on: false, p: 0.4, desc: "Speciality containers: butter churns, water buckets, storage vats." }
  },
  "Apothecary": {
    "Herbal remedies": { on: true,  p: 1.0, desc: "Dried herbs, tinctures, and simple remedies for common ailments.", tendsSick: true },
    "Compound medicines": { on: true, p: 0.8, desc: "Prepared medicines for fever, pain, and infection.", tendsSick: true },
    "Consultation": { on: false, p: 0.6, desc: "What ails you, and how to treat it." }
  },
  "Graveyard": {
    "Burial": { on: true,  p: 1.0, desc: "Prepare and bury the dead, with the rites of the faith where they are wanted." },
    [MEMORIAL_INSCRIPTION]: { on: false, p: 0.5, desc: "Grave markers and carved memorial stones." },
    "Grave maintenance": { on: false, p: 0.3, desc: "Look after family plots, paid for in advance." }
  },
  // The burial rows the tier ladder was missing (ODQ §708.5: below and above the
  // village, nothing in the catalog could bury anyone). Menus follow the Graveyard
  // shape above and grow with the ground itself: a field plot offers a grave and a
  // marker; a metropolis offers a register, a brokerage and a procession.
  "Burial ground": {
    "Burial": { on: true,  p: 1.0, desc: "Dig, inter and close the grave. Rites where there is someone at hand to say them." },
    "Grave marking": { on: false, p: 0.4, desc: "A cut fieldstone or a lettered board, made by whoever here can cut or carve." },
    "Grave maintenance": { on: false, p: 0.25, desc: "Keeping a family's row clear of bramble and stock. Settled in labour more often than in coin." }
  },
  "Parish burial grounds": {
    "Burial": { on: true,  p: 1.0, desc: "Interment in the congregation's ground, with the rite that congregation keeps." },
    "Register of the dead": { on: true, p: 0.8, desc: "The sexton records who lies where, and is often asked when an inheritance is disputed." },
    [MEMORIAL_INSCRIPTION]: { on: false, p: 0.5, desc: "Cut stones and lettered slabs, ordered from the masons who work the burial ground." },
    "Guild plot": { on: false, p: 0.4, desc: "A block of ground held by a trade for its members and their households.", needs: ["guild"] }
  },
  "Burial grounds and charnel house": {
    "Burial": { on: true,  p: 1.0, desc: "Interment outside the gates. The bearers and the cart are found by the ground.", needs: ["gate"] },
    "Lifting and ossuary": { on: true, p: 0.7, desc: "Bones lifted from filled ground once the term is up and stacked in the charnel house." },
    "Perpetual plot": { on: false, p: 0.4, desc: "Ground bought against lifting, held for as long as the endowment holds." },
    [MEMORIAL_INSCRIPTION]: { on: false, p: 0.5, desc: "Cut stones and lettered slabs, ordered from the masons who work the grounds." }
  },
  "Cemetery network": {
    "Burial": { on: true,  p: 1.0, desc: "Interment in the ground the ward is assigned to, reached by the burial roads." },
    "Central register": { on: true, p: 0.9, desc: "Congregation rolls copied into one office, because no congregation can any longer say where its own dead are." },
    "Plot brokerage": { on: false, p: 0.5, desc: "Ground bought, sold and resold, with the revenue office watching." },
    "Funeral procession": { on: false, p: 0.4, desc: "Bearers, mutes and a hired route out through the gate, priced by how much of the city is meant to notice.", needs: ["gate"] }
  },
  "Town granary": {
    "Grain storage": { on: true,  p: 1.0, desc: "The settlement's grain, kept against a poor harvest." },
    "Milling service": { on: false, p: 0.5, desc: "Grain ground at the granary itself." }
  },
  "Bakers (5-15)": {
    "Fresh bread": { on: true,  p: 1.0, desc: "Daily bread, which most people live on. Some of it is better than the rest." },
    "Pastries": { on: true, p: 0.7, desc: "Pies, tarts, and pastries, for those who can afford them." },
    "Batch baking": { on: false, p: 0.5, desc: "Bake customers' own dough for a fee. Not every house has an oven." }
  },
  "Warehouse district": {
    "Goods storage": { on: true,  p: 1.0, desc: "Secure, dry storage for large quantities of trade goods." },
    "Bonded storage": { on: false, p: 0.6, desc: "Customs-sealed storage for goods awaiting duty payment." },
    "Cold storage": { on: false, p: 0.3, desc: "Cool cellars for goods that spoil. Few places have them." }
  },
  "Auction house": {
    "Public auction": { on: true,  p: 1.0, desc: "Anyone may bid for goods, property, livestock, and estates." },
    "Estate sales": { on: true, p: 0.8, desc: "Sell off the possessions of the dead or the bankrupt." },
    "Commission sales": { on: false, p: 0.6, desc: "Consign goods for auction. Fee taken from sale price." }
  },
  "Informal elder consensus": {
    "Community mediation": { on: true,  p: 0.8, desc: "The elder hears disputes and suggests an answer. Nobody enforces it, but few go against it." }
  },
  "Head-of-household consensus": {
    // BAR2-SERVICES (the chair's ruling SV3, 2026-11-15): the row says how the families settle a matter, out of the government's
    // legitimacy register (it printed "broadly legitimate" where the page's word is Contested). VETOABLE wording (the owner's).
    "Family decisions": { on: true,  p: 0.7, desc: "Matters affecting multiple families go to a council of heads, who settle them slowly, by talk." }
  },
  "Subsistence farming": {
    "Surplus sale": { on: false, p: 0.4, desc: "In a good year, what little is left over is sold at market." }
  },
  "Town walls": {
    "Gate control": { on: true,  p: 1.0, desc: "Control who enters and exits. Levy tolls on goods.", needs: ["gate"] },
    "Refuge in crisis": { on: false, p: 0.5, desc: "In a raid, people from the countryside shelter behind the walls." }
  },
  "City walls and gates": {
    "Gate control": { on: true,  p: 1.0, desc: "Several gates, where goods are checked and tolls are paid." },
    "Patrol service": { on: false, p: 0.5, desc: "Manned towers, and patrols along the wall walk." }
  },
  "Citadel": {
    "Last refuge": { on: true,  p: 1.0, desc: "The last place in the city that can be held, with room for those it cannot do without.", needs: ["tier: ≥ city"] },
    "Military command": { on: false, p: 0.6, desc: "The city's defence is commanded from here.", needs: ["tier: ≥ city"] }
  },
  "Massive walls and fortifications": {
    "Perimeter defense": { on: true,  p: 1.0, desc: "The city's main defence, which keeps out everything short of a major siege." }
  },
  "State granary complex": {
    "Strategic grain reserves": { on: true,  p: 1.0, desc: "The city's store of grain, kept against siege and famine." },
    "Price stabilisation": { on: false, p: 0.5, desc: "Release stored grain to cap prices during shortages." }
  },






  // ── Additional institutions ───────────────────────────────────────────────
    "Wayside shrine": {
    "Wayside blessing": { on: true, p: 1.0, desc: "A brief blessing for travellers on the road. Costs nothing; donations welcomed." },
    "Traveller's prayer": { on: false, p: 0.8, desc: "Spoken prayer for safe passage and fair weather." },
    "Donation accepted": { on: false, p: 0.5, desc: "Small offerings left at the shrine, gathered up and sent to the temple." }
  },
  // ⚠ SETTING-AGNOSTIC NAMING. The product is setting-agnostic and its faith layer is
  // CULTURE, never theology, so a service menu may name a RITE but never a particular
  // world's liturgy: a Mesoamerican-inspired hamlet listed "Baptism", "Sunday mass" and
  // a "Sacrament of entry" beside its own cultural titles. The rites themselves are real
  // settlement facts (entry to the faith gates civil recognition; the weekly gathering is
  // attended; the priest hears a confession), so they stay — under names any culture can
  // wear. The INSTITUTION key cannot follow: it is also its catalog id
  // (institutionalCatalog.slugifyInstitutionName), so renaming it would re-key the join.
  "Access to parish church": {
    "Weekly rite": { on: true, p: 1.0, desc: "The weekly service. Attendance expected of all residents." },
    "Rite of entry": { on: true, p: 0.9, desc: "The rite that admits a person to the faith. Required for most civil recognition." },
    "Marriage ceremony": { on: true, p: 0.9, desc: "Marriage sanctioned by the faith, legally binding." },
    "Last rites": { on: true, p: 0.9, desc: "Funeral rites, said by the parish priest, who comes or is sent for." },
    "Confession": { on: false, p: 0.6, desc: "Private confession to the priest. The fault is heard and released." }
  },
  "Monastery": {
    "Pilgrim shelter": { on: true, p: 1.0, desc: "Food and a bed for pilgrims and travellers. Free or by donation." },
    "Healing herbs": { on: true, p: 0.8, desc: "Herbal remedies from the monastic garden for common ailments.", tendsSick: true },
    "Copyist services": { on: false, p: 0.6, desc: "Monks copy manuscripts and documents, slowly and accurately." },
    "Silent retreat": { on: false, p: 0.4, desc: "A retreat in the monastery, kept in silence." },
    "Alms": { on: true, p: 0.7, desc: "Distribution of food and aid to the poor on feast days." }
  },
  "Major monasteries (5-10)": {
    "Advanced scribing": { on: true, p: 0.9, desc: "Fine copies of manuscripts, made in several scriptoria." },
    "Rare texts": { on: false, p: 0.6, desc: "Read unusual texts and scholarly works held by the monasteries." },
    "Higher healing": { on: false, p: 0.5, desc: "More advanced divine healing from senior clerics.", needs: ["magic"], tendsSick: true },
    "Reliquary access": { on: false, p: 0.4, desc: "Access to venerated relics and shrines for pilgrims." }
  },
  "Local fence": {
    "Sell stolen goods": { on: true, p: 0.9, desc: "Buy stolen items for a fraction of their worth. No questions asked." },
    "Appraisal (unofficial)": { on: true, p: 0.7, desc: "Say what an item would fetch on the black market, and tell nobody else." },
    "Buyer introductions": { on: false, p: 0.4, desc: "Find the right buyer for the more valuable items." }
  },
  "Fence (word of mouth)": {
    "Discreet sale": { on: true, p: 0.9, desc: "Move stolen goods through people who vouch for one another." },
    "Contraband purchase": { on: true, p: 0.8, desc: "Buy restricted or illegal goods, no papers needed." },
    "Rumour brokering": { on: false, p: 0.5, desc: "Trade information. This fence hears everything." }
  },
  "Outlaw shelter": {
    "Hideout rental": { on: true, p: 0.9, desc: "Secure hiding place for fugitives. Paid in advance." },
    "Forged travel papers": { on: false, p: 0.6, desc: "Passable forgeries for crossing checkpoints." },
    "Underground contacts": { on: false, p: 0.4, desc: "Introduction to other outlaws and criminal specialists." }
  },
  "Front businesses": {
    "Money laundering": { on: true, p: 0.9, desc: "Put illicit money through the books of an ordinary business." },
    "Legitimate cover documents": { on: false, p: 0.6, desc: "Papers to make a false business look real." },
    "Goods movement": { on: false, p: 0.5, desc: "Ship goods without triggering customs inspection." }
  },
  "Smuggling network": {
    "Contraband delivery": { on: true, p: 1.0, desc: "Move restricted goods along established smuggling routes." },
    "Customs bypass": { on: true, p: 0.8, desc: "Get shipments past checkpoints without inspection." },
    "Untaxed goods import": { on: false, p: 0.6, desc: "Bring in taxable goods without paying duties." }
  },
  // [D6 THE UNDERWAYS] the underground network's service menu — joins the crime menus.
  "Underground network": {
    "Discreet passage": { on: true, p: 1.0, desc: "Move people beneath the walls unseen.", needs: ["walls"] },
    "Untaxed storage": { on: true, p: 0.8, desc: "Hold goods in dug caches off the rolls." },
    "No-questions transport": { on: false, p: 0.6, desc: "Carry cargo with no manifest or toll." },
    "Safe house": { on: false, p: 0.5, desc: "A dug chamber off the passage where someone can wait out a search." }
  },
  "Underground city": {
    [BLACK_MARKET_BAZAAR]: { on: true, p: 1.0, desc: "A criminal market for goods and services that cannot be had above ground." },
    "Hidden quarter access": { on: true, p: 0.8, desc: "Navigate the underground without getting lost or robbed." },
    "Criminal arbitration": { on: false, p: 0.5, desc: "Settle disputes between criminals without bringing in the authorities." }
  },
  "Palisade or earthworks": {
    "Gated entry": { on: true, p: 1.0, desc: "Everyone enters by the gate and must state their business.", needs: ["gate"] },
    "Night watch": { on: true, p: 0.8, desc: "A simple patrol of the outer edge after dark.", needs: ["watch"] },
    "Emergency shelter": { on: false, p: 0.5, desc: "Refuge for country people during raids or attacks." }
  },
  "Gates (if walled)": {
    "Toll collection": { on: true, p: 1.0, desc: "Levy on goods and travellers passing through the gates." },
    "Entry inspection": { on: true, p: 0.8, desc: "Check travellers and cargoes for contraband or wanted persons." },
    "Curfew enforcement": { on: false, p: 0.5, desc: "Enforce curfew and close gates at nightfall." }
  },
  "Barracks": {
    "Military escort": { on: true, p: 0.8, desc: "Armed escort within the settlement's jurisdiction." },
    "Guard hire": { on: true, p: 0.9, desc: "Soldiers hired by contract to guard one post." },
    [CONTRACT_WITNESSING]: { on: false, p: 0.5, desc: "An officer witnesses and validates commercial agreements." },
    "Lost property": { on: false, p: 0.4, desc: "Report and recover lost or stolen property." }
  },
  "Watchtower": {
    "Signal fire": { on: true, p: 0.9, desc: "Warn neighbouring settlements or the garrison of an approaching threat." },
    "Approaching threat warning": { on: true, p: 1.0, desc: "Early warning of raiders, armies, or other threats." },
    "Night watch": { on: true, p: 0.8, desc: "Someone keeps watch all night." }
  },
  "Healer (divine, 1st level)": {
    "Wound closing": { on: true, p: 1.0, desc: "Basic divine healing. Closes cuts, reduces fever, eases pain.", tendsSick: true },
    "Purify food and water": { on: true, p: 0.8, desc: "A divine blessing makes foul food and water safe again." },
    "Remove minor disease": { on: false, p: 0.6, desc: "Treat common illnesses through divine intervention.", tendsSick: true },
    "Bless": { on: false, p: 0.5, desc: "Divine blessing for journeys, battles, or important undertakings." }
  },
  "Wizard's tower": {
    "Arcane identification": { on: true, p: 1.0, desc: "Identify the properties of magical items and substances." },
    "Spell consultation": { on: true, p: 0.8, desc: "Advice on warding, strange magic, and other arcane questions." },
    "Component sourcing": { on: false, p: 0.6, desc: "Locate and supply rare spell components." },
    "Scrying (limited)": { on: false, p: 0.4, desc: "Find a person or a place by scrying. Expensive." }
  },
  "Teleportation circle": {
    "Long-distance teleportation": { on: true, p: 1.0, desc: "Transport people and goods to other permanent circles instantly." },
    "Planar transit": { on: false, p: 0.5, desc: "Travel to other planes by teleportation circle." },
    "Emergency extraction": { on: false, p: 0.4, desc: "Teleport people out quickly in an emergency." }
  },
  "Mages' district": {
    "Full spell services": { on: true, p: 1.0, desc: "Arcane services of all sorts, from several practitioners." },
    "Custom enchanting": { on: true, p: 0.8, desc: "Have an item enchanted to your own specification." },
    "Research access": { on: false, p: 0.6, desc: "Access to district libraries and other places of study." },
    "Item appraisal": { on: false, p: 0.7, desc: "Magical items identified and valued." }
  },
  "Charlatan fortune tellers": {
    "Cold reading": { on: true, p: 0.9, desc: "Tell customers about themselves, convincingly and by trickery." },
    "Fake prophecy": { on: true, p: 0.8, desc: "Dramatic predictions that mean nothing, though one comes true now and then." },
    "Lucky charms": { on: false, p: 0.7, desc: "Sell talismans and charms of no actual magical value." }
  },
  "Dungeon delving supply district": {
    "Specialist equipment": { on: true, p: 1.0, desc: "Ropes, grapples, torches, pole weapons, and adventuring gear." },
    "Dungeon maps": { on: true, p: 0.7, desc: "Maps of known dungeon complexes, not all of them right." },
    "Hired porters": { on: false, p: 0.6, desc: "Porters to carry equipment into the dungeon." },
    "Antitoxins": { on: false, p: 0.5, desc: "Prepared antidotes for common dungeon poisons." }
  },
  "Sage's quarter": {
    "Monster lore": { on: true, p: 0.9, desc: "A creature's weaknesses, habits, and haunts, in detail." },
    [HISTORICAL_RESEARCH]: { on: true, p: 0.8, desc: "The study of past events, people, and places." },
    "Language translation": { on: false, p: 0.6, desc: "Translate ancient, foreign, or obscure languages." },
    "Map reading": { on: false, p: 0.5, desc: "Interpret and explain complex or archaic maps." }
  },
  "Traveling performers": {
    "Public performance": { on: true, p: 1.0, desc: "Street and square performances: juggling, music, comedy, acrobatics." },
    "Private entertainment": { on: true, p: 0.8, desc: "Hire the troupe for private events and festivals." },
    "Festival coordination": { on: false, p: 0.5, desc: "Arrange the entertainment for a large festival." }
  },
  "Brothel": {
    "Companionship": { on: true, p: 1.0, desc: "Paid companionship." },
    "Private rooms": { on: true, p: 0.8, desc: "Rooms let to people who need privacy." },
    "Rumour brokering": { on: false, p: 0.6, desc: "What indiscreet clients have let slip, sold to those who want it." },
    "Neutral meeting space": { on: false, p: 0.4, desc: "A place where parties from rival powers can meet quietly." }
  },
  "Opera house": {
    "Performance tickets": { on: true, p: 1.0, desc: "Tickets for any performance on the bill." },
    "Private box hire": { on: false, p: 0.6, desc: "Hire a private box, to see from and be seen in." },
    "Patron sponsorship": { on: false, p: 0.4, desc: "Commission or sponsor a production or performer." },
    "Commissions": { on: false, p: 0.3, desc: "Commission an original operatic work." }
  },
  "Town hall": {
    "Permit applications": { on: true, p: 1.0, desc: "Ask leave to build, trade, or open a business." },
    "Dispute arbitration": { on: true, p: 0.8, desc: "Bring commercial and civil disputes before a magistrate." },
    "Tax payment": { on: true, p: 0.9, desc: "Pay annual and quarterly taxes and levies." },
    "Record filing": { on: false, p: 0.6, desc: "File and register contracts, deeds, and official documents." }
  },
  "City hall": {
    "Civic licensing": { on: true, p: 1.0, desc: "Grant the licences for all trade and public business in the city." },
    "Appeals court": { on: true, p: 0.8, desc: "Appeal decisions of lower magistrates and officials." },
    "Public record access": { on: false, p: 0.6, desc: "Look up documents and records in the city's archive." },
    [CONTRACT_WITNESSING]: { on: false, p: 0.5, desc: "Official witnessing of commercial and legal contracts." }
  },
  "Small prison/stocks": {
    "Holding cells": { on: true, p: 1.0, desc: "Short-term detention pending trial or payment of fines." },
    "Public punishment": { on: true, p: 0.8, desc: "Stocks and pillory for public shaming and minor offences." },
    "Fine payment": { on: true, p: 0.9, desc: "Pay fines to secure release from detention." }
  },
  "Large prison": {
    "Long-term incarceration": { on: true, p: 1.0, desc: "Hold convicted criminals who have long to serve." },
    "Hard labour contracts": { on: false, p: 0.6, desc: "Assign prisoners to labour contracts for public works." },
    "Bail hearings": { on: false, p: 0.5, desc: "Formal hearings that grant a prisoner bail or refuse it." },
    "Visitor permits": { on: false, p: 0.4, desc: "Get a permit to visit a prisoner." }
  },

  // ── [W-I INFORMATION BROKERAGES] I1 menus (design §3). APPENDED, never interleaved:
  // this object's insertion order is authoritative for fuzzy service-key tie-breaking
  // (institutionServiceKeys.generated.js), so new keys go last and no existing key moves.
  // Exact-name resolution wins over fuzzy matching, so "Whisper market" resolves to its
  // own menu rather than the earlier "Market" entry.
  "Listening post": {
    "Road register": { on: true, p: 1.0, desc: "Read the day's register of arrivals and what each of them reported." },
    "Claim weighing": { on: true, p: 0.8, desc: "Bring a rumour you already hold and have it weighed against the register." },
    "Standing question": { on: true, p: 0.7, desc: "Leave a question with the clerk and collect the answer when word comes back." },
    "Traveller vouching": { on: false, p: 0.5, desc: "Ask whether a named traveller passed through, and in whose company." }
  },
  "Chroniclers' exchange": {
    "Written answer": { on: true, p: 1.0, desc: "Commission a written answer on a named subject, graded and sealed." },
    "Archive consultation": { on: true, p: 0.9, desc: "Search the archive that cross-checks one road's report against another's." },
    "Claim grading": { on: true, p: 0.9, desc: "Have a claim graded against every road the exchange keeps." },
    "Standing subscription": { on: false, p: 0.6, desc: "A patron's regular digest, delivered each season by courier." },
    "Correspondent hire": { on: false, p: 0.4, desc: "Place a paid correspondent on a road the exchange does not yet cover." }
  },
  "Rookery": {
    "Bird message": { on: true, p: 1.0, desc: "Send word by loft, unsigned, ahead of any rider on the road." },
    "Unattributed answer": { on: true, p: 0.8, desc: "Ask a question that no one will remember you having asked." },
    "Watch movements": { on: true, p: 0.7, desc: "Where the watch is walking this week, and where it is not.", needs: ["watch"] },
    "Name check": { on: false, p: 0.5, desc: "Find out who a newcomer answers to before you deal with them." }
  },
  "Whisper market": {
    "Graded purchase": { on: true, p: 1.0, desc: "Buy a piece of knowledge with the seller's own grade attached to it." },
    "Discreet commission": { on: true, p: 0.9, desc: "Commission an answer on a subject that cannot be asked aloud." },
    "Broker introduction": { on: true, p: 0.7, desc: "Be put in front of the one broker who deals in your subject." },
    "Standing retainer": { on: false, p: 0.6, desc: "A patron's covert feed, renewed for as long as the payments hold." },
    "Manufactured claim": { on: false, p: 0.3, desc: "Have a story built, laundered through other mouths, and put into circulation." }
  },

  // ── A PROXY IS NOT A PROVIDER (lane REVIEW-INTAKE unit 2, 2026-11-06). APPENDED, as the
  // note above requires. These twelve rows used to borrow an inn's, a courthouse's or a
  // mill's menu through servicesData.js :: PROXY_SERVICE_HOSTS, so the record credited a
  // Sewage system with "Food and drink". Each now owns what its house really offers. An
  // EMPTY entry is a house with no menu: it resolves here by exact name (so no fuzzy match
  // lends it one), rolls nothing and has no fallback (tests/joins/proxyIsNotProvider.test.js).
  // A ONE-ROW MENU IS ROLLED AT p 1.0 (chair ruling R1, 2026-11-06): a lower p on a house's only
  // row is a fake roll, since the generator's fallback grants it anyway, and it spends a draw.
  "Dwellings (1-8)": {
    "Hospitality": { on: true, p: 1.0, desc: "A bed by the hearth and a place at a shared table, for a traveller who asks." }
  },
  "Dwellings (5-25)": {
    "Hospitality": { on: true, p: 1.0, desc: "A bed by the hearth and a place at a shared table, for a traveller who asks." }
  },
  "Dwellings (15-100)": {
    "Hospitality": { on: true, p: 1.0, desc: "A bed by the hearth and a place at a shared table, for a traveller who asks." }
  },
  "Housing (75-650 households)": {
    "Lodging (rooms to let)": { on: true, p: 1.0, desc: "A room let in a private house, by the night or the week." }
  },
  "Housing (500-4000 households)": {
    "Lodging (rooms to let)": { on: true, p: 1.0, desc: "A room let in a private house, by the night or the week." }
  },
  // The largest housing row had no menu and no proxy; with the rows above it would now
  // fuzzy-match the city's menu, so it is named here, with the same one service. RE-KEYED
  // 2026-11-07 (REVIEW-INTAKE-LAND, the merge onto rung 1's tip): X-46 3c renamed the six
  // Dwellings/Housing rows to the owner's household column (tests/data/dwellingsHouseholdNames
  // .test.js), so these six entries carry the new names; the menus are unchanged.
  "Housing (3500+ households)": {
    "Lodging (rooms to let)": { on: true, p: 1.0, desc: "A room let in a private house, by the night or the week." }
  },
  "Water source": {},
  "Multiple water sources": {},
  "Sewage system": {},
  "Massive prison": {
    "Long-term incarceration": { on: true, p: 1.0, desc: "Hold convicted criminals who have long to serve." },
    "Hard labour contracts": { on: false, p: 0.6, desc: "Assign prisoners to labour contracts for public works." },
    "Visitor permits": { on: false, p: 0.4, desc: "Get a permit to visit a prisoner." }
  },
  "Farmland": {
    "Grain at harvest": { on: true, p: 1.0, desc: "Grain sold by the sack to a household, straight from the field at harvest." }
  },
  "Common grazing land": {
    "Pasturage": { on: true, p: 1.0, desc: "Grazing on the common for a traveller's beasts, for a small fee." }
  },
  "Access to external mill": {
    "Grain milling (a day away)": { on: true, p: 1.0, desc: "Grain carted to a mill outside the settlement and brought back as flour.", excludes: ["crisis: under_siege"] }
  }

};

/**
 * DECLARED SIBLINGS (CENSUS-1c unit 1; `docs/DESIGN_POOL_CENSUS.md` §3.1, the twin tables
 * dissolved): the walls-free twins of two service descriptions (F10 unit 4). Each set is the original line, declaring what it presumes, and beside it its
 * twin with the complementary atom (`twinOf` the original). The original stays where this table's
 * string consumers read it; the draw site resolves a drawn key through
 * `domain/facts/drawDeclared.js :: resolveSibling` (the original if the record admits it, else the
 * twin). Retired from the text-keyed tables `defenceTwinLines.js` / `inlandHookLines.js` (F5, F10),
 * every twin to the byte. VETOABLE wording, as before (the owner's).
 */
export const SERVICE_DESC_SIBLINGS = Object.freeze({
  // the town council's public works; the underground network's passage.
  'Walls, wells, roads, and the watch': Object.freeze([
    Object.freeze({ text: 'Walls, wells, roads, and the watch', needs: Object.freeze(['walls']) }),
    Object.freeze({ text: 'Wells, roads and the common ground', twinOf: 'Walls, wells, roads, and the watch', excludes: Object.freeze(['walls']) }),
  ]),
  'Move people beneath the walls unseen.': Object.freeze([
    Object.freeze({ text: 'Move people beneath the walls unseen.', needs: Object.freeze(['walls']) }),
    Object.freeze({ text: 'Move people in and out unseen.', twinOf: 'Move people beneath the walls unseen.', excludes: Object.freeze(['walls']) }),
  ]),
  // W2-FIX-DATA (2026-11-13; the REVIEW-W2B cold list): the roads a siege cuts. VETOABLE wording (the owner's).
  "Grain carted to a mill outside the settlement and brought back as flour.": Object.freeze([
    Object.freeze({ text: "Grain carted to a mill outside the settlement and brought back as flour.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "With the roads cut, grain is ground by hand at home until the carts can get through again.", twinOf: "Grain carted to a mill outside the settlement and brought back as flour.", crisis: Object.freeze(['under_siege']) }),
  ]),
  // W2-FIX-DATA (2026-11-13; the REVIEW-W2B cold list): the roads a siege cuts. VETOABLE wording (the owner's).
  "Fruit, vegetables, dairy, and eggs, every morning.": Object.freeze([
    Object.freeze({ text: "Fruit, vegetables, dairy, and eggs, every morning.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "Whatever the kitchen gardens still give, sold early and gone by mid-morning.", twinOf: "Fruit, vegetables, dairy, and eggs, every morning.", crisis: Object.freeze(['under_siege']) }),
  ]),
  // W2-FIX-DATA (2026-11-13; the REVIEW-W2B cold list): the roads a siege cuts. VETOABLE wording (the owner's).
  // W2-FIX-DATA-5 (2026-11-13; ROUND-3-CUT-INCREMENT ww-494 HIGH, REVIEW-W2A-3 #982): the fair's trading under a siege that cuts
  // every road. VETOABLE wording (the owner's).
  "Once-a-year market drawing merchants from across the region.": Object.freeze([
    Object.freeze({ text: "Once-a-year market drawing merchants from across the region.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "The yearly fair that draws merchants from across the region. None can reach it while the roads are held.", twinOf: "Once-a-year market drawing merchants from across the region.", crisis: Object.freeze(['under_siege']) }),
  ]),
  "Goods carried by road between towns, with the guild behind the carrier.": Object.freeze([
    Object.freeze({ text: "Goods carried by road between towns, with the guild behind the carrier.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "Road transport for goods between towns, guild-backed. With the roads cut, the wagons stand idle in the yard.", twinOf: "Goods carried by road between towns, with the guild behind the carrier.", crisis: Object.freeze(['under_siege']) }),
  ]),
  // W2-FIX-DATA-3 (2026-11-13; REVIEW-W2-FIX-DATA F3): every Mine takes the open-cast menu, and at town size
  // and above every text the Mine prints works a shaft or an adit. VETOABLE wording (the owner's).
  "Ore dug from the surface. There is less of it than in a shaft, but it costs less to reach.": Object.freeze([
    Object.freeze({ text: "Ore dug from the surface. There is less of it than in a shaft, but it costs less to reach.", excludes: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: "Ore cut underground by the crews and brought out by cart for sorting.", twinOf: "Ore dug from the surface. There is less of it than in a shaft, but it costs less to reach.", needs: Object.freeze(['tier: ≥ town']) }),
  ]),
  // W2-FIX-DATA-4 (2026-11-13; REVIEW-W2A-3 #507, #508): the same houses' services that name the river. VETOABLE wording (the owner's).
  "Flat-bottomed cargo barges for the river, simpler to build than a ship.": Object.freeze([
    Object.freeze({ text: "Flat-bottomed cargo barges for the river, simpler to build than a ship.", needs: Object.freeze(["river"]) }),
    Object.freeze({ text: "Flat-bottomed cargo boats for shallow water, simpler to build than a ship.", twinOf: "Flat-bottomed cargo barges for the river, simpler to build than a ship.", excludes: Object.freeze(["river"]) }),
  ]),
  "Hulls patched, oars replaced, seams caulked. The river is hard on boats.": Object.freeze([
    Object.freeze({ text: "Hulls patched, oars replaced, seams caulked. The river is hard on boats.", needs: Object.freeze(["river"]) }),
    Object.freeze({ text: "Hulls patched, oars replaced, seams caulked. The shallows are hard on small boats.", twinOf: "Hulls patched, oars replaced, seams caulked. The river is hard on boats.", excludes: Object.freeze(["river"]) }),
  ]),
  // W2-FIX-DATA-8 (2026-11-14; ROUND-3-CUT-INCREMENT ww-1416, HANDBACK-6 section 8 row 3): the brewer's barrel trade names the
  // alehouses it supplies; where none stands its twin sells to the households, and presumes no alehouse either way (the cascade
  // can add one after the roll). VETOABLE wording (the owner's).
  "Bulk supply to alehouses. Priced by barrel.": Object.freeze([
    Object.freeze({ text: "Bulk supply to alehouses. Priced by barrel.", needs: Object.freeze(['institution: tavern']) }),
    Object.freeze({ text: "Ale by the barrel, for households laying in a stock. Priced by barrel.", twinOf: "Bulk supply to alehouses. Priced by barrel." }),
  ]),
  // TAIL-SERVICES-3 (2026-11-15; READ-ALL 04603, X9 31188): the fish market's wholesale names the taverns that buy; where none
  // stands its twin names the households, as the brewer's barrel trade above. VETOABLE wording (the owner's).
  // BAR2-SERVICES (the chair's ruling SV2, 2026-11-15): the twin prints where no tavern stands, the smallest places, and claims no
  // inland trader (it printed "inland traders" in a place with no trade at all). VETOABLE wording (the owner's).
  "Bulk purchase by taverns, institutions, and inland traders.": Object.freeze([
    Object.freeze({ text: "Bulk purchase by taverns, institutions, and inland traders.", needs: Object.freeze(['institution: tavern']) }),
    Object.freeze({ text: "Bulk purchase by households and institutions.", twinOf: "Bulk purchase by taverns, institutions, and inland traders." }),
  ]),
  // W2-FIX-DATA-6 (2026-11-13; CENSUS-2 kind b, the coaching inn under a siege: r2r-metropolis-14, r2s-under_siege-*): no
  // traveller comes down a road the siege holds, and no coach or rider goes out. VETOABLE wording (the owner's).
  "Beds, meals, and stabling for travellers on the road. Priced by quality.": Object.freeze([
    Object.freeze({ text: "Beds, meals, and stabling for travellers on the road. Priced by quality.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "Beds, meals, and stabling, though with the roads held the rooms stand mostly empty.", twinOf: "Beds, meals, and stabling for travellers on the road. Priced by quality.", crisis: Object.freeze(['under_siege']) }),
  ]),
  "Fresh relay horses for coaches and dispatch riders, to save them time.": Object.freeze([
    Object.freeze({ text: "Fresh relay horses for coaches and dispatch riders, to save them time.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "Relay horses kept for coaches and dispatch riders; while the siege holds the roads, none go out.", twinOf: "Fresh relay horses for coaches and dispatch riders, to save them time.", crisis: Object.freeze(['under_siege']) }),
  ]),
  "Transport foot travellers and small goods across the river.": Object.freeze([
    Object.freeze({ text: "Transport foot travellers and small goods across the river.", needs: Object.freeze(["river"]) }),
    Object.freeze({ text: "Transport foot travellers and small goods across the water.", twinOf: "Transport foot travellers and small goods across the river.", excludes: Object.freeze(["river"]) }),
  ]),
  "Move small amounts of cargo across the river.": Object.freeze([
    Object.freeze({ text: "Move small amounts of cargo across the river.", needs: Object.freeze(["river"]) }),
    Object.freeze({ text: "Move small amounts of cargo across the water.", twinOf: "Move small amounts of cargo across the river.", excludes: Object.freeze(["river"]) }),
  ]),
  // BAR5-MARKS (LAW 5, 2026-11-16; vetoable by the owner): the monastery's pilgrims come by road.
  "Rites, prayers, and observances. Open to locals and pilgrims.": Object.freeze([
    Object.freeze({ text: "Rites, prayers, and observances. Open to locals and pilgrims.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "Rites, prayers, and observances, open to all; no pilgrim reaches the house while the siege holds.", twinOf: "Rites, prayers, and observances. Open to locals and pilgrims.", crisis: Object.freeze(['under_siege']) }),
  ]),
  // BAR5-MARKS (LAW 2's `L2.siege.abroad`, 2026-11-16; vetoable by the owner): the bodyguards' merchants and travellers come
  // by road; under a siege the officials and the town's own frightened are left. The row goes on, so it is twinned, not marked.
  "Personal protection for merchants, officials, and travellers.": Object.freeze([
    Object.freeze({ text: "Personal protection for merchants, officials, and travellers.", excludes: Object.freeze(['crisis: under_siege']) }),
    Object.freeze({ text: "Personal protection for officials, and for anyone with reason to fear for their safety while the siege lasts.", twinOf: "Personal protection for merchants, officials, and travellers.", crisis: Object.freeze(['under_siege']) }),
  ]),
  // BAR6-HOUSES (LAW 5 WIDENED, 2026-11-16; vetoable by the owner): the butcher's three meats are plenty a siege or a famine (the
  // hunger family) does not give: the siege prints the row unmarked, so the definition declares the family and its twin says
  // what is sold while it lasts.
  "Beef, pork, mutton. Slaughtered and dressed on premises or nearby.": Object.freeze([
    Object.freeze({ text: "Beef, pork, mutton. Slaughtered and dressed on premises or nearby.", excludes: Object.freeze(['crisis: hunger']) }),
    Object.freeze({ text: "Whatever meat can be had, slaughtered and dressed on premises or nearby.", twinOf: "Beef, pork, mutton. Slaughtered and dressed on premises or nearby.", crisis: Object.freeze(['hunger']) }),
  ]),
});

// R24-A1 (CLOSE-7; the chair's RULING-R24 and R24a of 2026-11-24, vetoable by the owner): SICK CARE AT HAND. A row that tends
// the sick or injured carries `tendsSick: true` (the chair's 25 names on 28 rows: READ-24's thirty less Birth assistance and
// Midwifery, a birth alone; Quarantine, isolation; Antitoxins and Poison antidotes, goods on a shelf). A drawn service keeps its
// name and its house, not its row, so the fact `sick care` (`domain/facts/sickCare.js`) reads the NAMES of the flagged rows,
// derived here from the rows (never a list in a script); every row of a flagged name is flagged
// (`tests/domain/close7SickCare.test.js`, the lint arm).
// A Set, not a list: it is a lookup, never a pool of lines.
/** @type {ReadonlySet<string>} */
export const TENDS_SICK_SERVICE_NAMES = new Set(Object.values(INSTITUTION_SERVICES).flatMap((menu) => Object.entries(menu)
  .filter(([, def]) => /** @type {{ tendsSick?: unknown }} */ (def)?.tendsSick === true).map(([name]) => name)));
