// economicData.js — Trade dependency lookup table
// Extracted from generateEconomicState (was inline anonymous block)
// Maps institution/service name → { resources, label, detail, svcs }
//
// CONSTRAINT: keys are looked up by EXACT institution name
// (TRADE_DEPENDENCY_NEEDS[inst.name] in economicGenerator), so every key must
// be an exact institutionalCatalog.js name — enforced by tests/joins/goods.test.js.

// Shared phrases hoisted once (train EM-T15's worker buy-back, judgment 203): each is spelled here and referenced below; the exported tables are byte-identical.
const ALCHEMICAL_COMPONENTS = "alchemical components";
const CATHEDRAL_REPAIRS = "cathedral repairs";
const COMMODITY_EXCHANGE = "commodity exchange";
const CROSSROADS_POSITION = "crossroads_position";
const EMERGENCY_RESERVES = "emergency reserves";
const FERTILE_FLOODPLAIN = "fertile_floodplain";
const IRON_GRAIN_FUEL = "Iron + grain + fuel";
const LONG_TERM_RECOVERY = "long-term recovery";
const MEDICINAL_HERBS_SUPPLIES = "Medicinal herbs + supplies";
const SETTLEMENT_DEFENCE = "settlement defence";
const SHIPBUILDING_TIMBER = "shipbuilding_timber";
const TRADE_ACCESS_COMMODITIES = "Trade access + commodities";
const TRADE_ACCESS_GRAIN = "Trade access + grain";

export const TRADE_DEPENDENCY_NEEDS = {
      "Access to external mill": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain for milling",
        svcs: [
          "flour milling",
          "grain processing"
        ]
      },
      Mill: {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN,
          "river_mills"
        ],
        label: "Grain",
        detail: "grain for milling",
        svcs: [
          "flour milling",
          "grain processing",
          "flour purchase"
        ]
      },
      "Mills (2-5)": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN,
          "river_mills"
        ],
        label: "Grain + water power",
        detail: "grain and mill sites for water-powered milling",
        svcs: [
          "flour milling",
          "grain processing",
          "flour purchase"
        ]
      },
      "Town granary": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain reserves for storage",
        svcs: [
          "grain storage",
          EMERGENCY_RESERVES
        ]
      },
      "City granaries": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain reserves at scale",
        svcs: [
          "grain storage",
          EMERGENCY_RESERVES,
          "rationing"
        ]
      },
      "State granary complex": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain at metropolitan scale",
        svcs: [
          "grain storage",
          EMERGENCY_RESERVES,
          "rationing",
          "strategic reserve"
        ]
      },
      "Subsistence farming": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN,
          "grazing_land"
        ],
        label: "Farmland",
        detail: "arable land for subsistence crops",
        svcs: [
          "basic food production"
        ]
      },
      "Common grazing land": {
        resources: [
          "grazing_land",
          FERTILE_FLOODPLAIN
        ],
        label: "Grazing land",
        detail: "pasture for common livestock",
        svcs: [
          "livestock grazing",
          "dairy",
          "wool"
        ]
      },
      "Bakers (5-15)": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain for baking",
        svcs: [
          "bread and pastry",
          "rations"
        ]
      },
      Alehouse: {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain for brewing",
        svcs: [
          "ale",
          "basic food"
        ]
      },
      "Ale house": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain for brewing",
        svcs: [
          "ale",
          "basic food"
        ]
      },
      "Taverns (5-20)": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain for brewing and baking",
        svcs: [
          "meals",
          "ale",
          "lodging"
        ]
      },
      "Inns and taverns (district)": {
        resources: [
          "grain_fields",
          FERTILE_FLOODPLAIN
        ],
        label: "Grain",
        detail: "grain for district-scale hospitality",
        svcs: [
          "meals",
          "ale",
          "lodging"
        ]
      },
      "Resident smith (part-time)": {
        resources: [
          "iron_deposits",
          "coal_deposits"
        ],
        label: "Iron + fuel",
        detail: "iron ore and charcoal for smithing",
        svcs: [
          "tool repair",
          "basic metalwork",
          "horseshoes"
        ]
      },
      "Blacksmiths (3-10)": {
        resources: [
          "iron_deposits",
          "coal_deposits"
        ],
        label: "Iron + fuel",
        detail: "iron ore and fuel for forging at scale",
        svcs: [
          "weapon repair",
          "tool sharpening",
          "armour fitting",
          "horseshoes",
          "metalwork commission"
        ]
      },
      "Specialized metalworkers": {
        resources: [
          "iron_deposits",
          "coal_deposits",
          "precious_metals"
        ],
        label: "Metal ore + fuel",
        detail: "iron and precious metals for specialist work",
        svcs: [
          "fine metalwork",
          "armour crafting",
          "weapon commission",
          "jewellery"
        ]
      },
      "Craft guilds (100-150+)": {
        resources: [
          "iron_deposits",
          "coal_deposits",
          "precious_metals",
          "gemstone_deposits"
        ],
        label: "Metal ore + gems",
        detail: "metal and gemstones for specialist production",
        svcs: [
          "luxury goods",
          "specialist commission",
          "fine jewellery"
        ]
      },
      "Citizen militia": {
        resources: [
          "iron_deposits"
        ],
        label: "Iron",
        detail: "iron for weapons and basic armour",
        svcs: [
          SETTLEMENT_DEFENCE,
          "border patrol"
        ]
      },
      "Town watch": {
        resources: [
          "iron_deposits"
        ],
        label: "Iron",
        detail: "iron for weapons and equipment",
        svcs: [
          "law enforcement",
          "patrol",
          "gate control"
        ]
      },
      "Professional city watch": {
        resources: [
          "iron_deposits",
          "coal_deposits"
        ],
        label: "Iron + fuel",
        detail: "iron for equipment, fuel for maintenance forges",
        svcs: [
          "law enforcement",
          "patrol",
          "investigation",
          "gate control"
        ]
      },
      Barracks: {
        resources: [
          "iron_deposits",
          "grain_fields",
          "coal_deposits"
        ],
        label: IRON_GRAIN_FUEL,
        detail: "iron for armaments, grain for soldiers, fuel for forges",
        svcs: [
          "military garrison",
          "armed response",
          "siege defence"
        ]
      },
      Garrison: {
        resources: [
          "iron_deposits",
          "grain_fields",
          "coal_deposits"
        ],
        label: IRON_GRAIN_FUEL,
        detail: "iron, grain, and fuel for garrison operations",
        svcs: [
          "military garrison",
          "armed response",
          "siege defence",
          "patrol"
        ]
      },
      "Multiple garrisons": {
        resources: [
          "iron_deposits",
          "grain_fields",
          "coal_deposits"
        ],
        label: IRON_GRAIN_FUEL,
        detail: "iron, grain, and fuel for multiple garrisons",
        svcs: [
          "city defence",
          "armed response",
          "riot control"
        ]
      },
      "Free company hall": {
        resources: [
          "iron_deposits",
          "grain_fields"
        ],
        label: "Iron + grain",
        detail: "iron for armaments and grain for provisioning",
        svcs: [
          "mercenary hire",
          "armed escort",
          "siege support"
        ]
      },
      "Mercenary quarter": {
        resources: [
          "iron_deposits",
          "grain_fields"
        ],
        label: "Iron + grain",
        detail: "iron and grain for mercenary provisioning",
        svcs: [
          "mercenary hire",
          "armed escort",
          "contract soldiers"
        ]
      },
      "Town walls": {
        resources: [
          "stone_quarry"
        ],
        label: "Stone",
        detail: "quarried stone for wall construction and repair",
        svcs: [
          SETTLEMENT_DEFENCE,
          "gate control"
        ]
      },
      "City walls and gates": {
        resources: [
          "stone_quarry"
        ],
        label: "Stone",
        detail: "stone for city wall maintenance",
        svcs: [
          "city defence",
          "gate control",
          "customs inspection"
        ]
      },
      "Massive walls and fortifications": {
        resources: [
          "stone_quarry",
          "iron_deposits"
        ],
        label: "Stone + iron",
        detail: "stone and iron for metropolitan fortifications",
        svcs: [
          "city defence",
          "siege resistance",
          "gate control"
        ]
      },
      Citadel: {
        resources: [
          "stone_quarry",
          "iron_deposits",
          "grain_fields"
        ],
        label: "Stone + iron + grain",
        detail: "stone, iron, and grain for citadel operations",
        svcs: [
          "last-resort defence",
          "command post",
          "long siege endurance"
        ]
      },
      "Cathedral (10,000+ only)": {
        resources: [
          "stone_quarry"
        ],
        label: "Stone",
        detail: "quarried stone for cathedral maintenance",
        // W2-FIX-DATA-14 (LV-CATHEDRAL, the chair's r3): the stone keeps the building up, not its worship or teaching
        svcs: [
          CATHEDRAL_REPAIRS
        ]
      },
      "Great cathedral": {
        resources: [
          "stone_quarry"
        ],
        label: "Stone",
        detail: "stone for metropolitan cathedral maintenance",
        svcs: [
          CATHEDRAL_REPAIRS
        ]
      },
      "Carpenter (part-time)": {
        resources: [
          "managed_forest", "mountain_timber",
          SHIPBUILDING_TIMBER
        ],
        label: "Timber",
        detail: "raw timber for carpentry",
        svcs: [
          "basic construction",
          "furniture",
          "tool handles"
        ]
      },
      "Carpenters (5-15)": {
        resources: [
          "managed_forest", "mountain_timber",
          SHIPBUILDING_TIMBER
        ],
        label: "Timber",
        detail: "raw timber for carpentry at scale",
        svcs: [
          "construction",
          "furniture",
          "barrel making",
          "wagon repair"
        ]
      },
      "Docks/port facilities": {
        resources: [
          SHIPBUILDING_TIMBER, "mountain_timber",
          "managed_forest"
        ],
        label: "Timber",
        detail: "timber for dock construction and maintenance",
        svcs: [
          "ship berthing",
          "cargo handling",
          "dock repair"
        ]
      },
      Shipyard: {
        resources: [
          SHIPBUILDING_TIMBER, "mountain_timber",
          "managed_forest",
          "iron_deposits"
        ],
        label: "Timber + iron",
        detail: "timber and iron for ship construction",
        svcs: [
          "ship construction",
          "ship repair",
          "vessel fitting"
        ]
      },
      "Printing house": {
        resources: [
          "managed_forest"
        ],
        label: "Timber/rags (paper)",
        detail: "wood pulp and rags for paper production",
        svcs: [
          "printed documents",
          "books",
          "pamphlets"
        ]
      },
      "Great library": {
        resources: [
          "managed_forest",
          "ancient_ruins"
        ],
        label: "Paper + knowledge sources",
        detail: "paper for ongoing collection and ancient texts",
        svcs: [
          "research",
          "document copying",
          "archival access"
        ]
      },
      "Sage's quarter": {
        resources: [
          "managed_forest"
        ],
        label: "Paper materials",
        detail: "paper for scribal and research work",
        svcs: [
          "research",
          "document copying",
          "sage consultation"
        ]
      },
      "Butchers (3-8)": {
        resources: [
          "grazing_land", "alpine_pasture",
          "hunting_grounds",
          FERTILE_FLOODPLAIN
        ],
        label: "Livestock / game",
        detail: "live animals for slaughter",
        svcs: [
          "fresh meat",
          "rendered fat"
        ]
      },
      "Weavers/Textile workers": {
        resources: [
          "grazing_land", "alpine_pasture",
          "grain_fields"
        ],
        label: "Wool / flax",
        detail: "raw wool from livestock or flax from fields",
        svcs: [
          "cloth purchase",
          "garment tailoring",
          "textile dyeing"
        ]
      },
      "Luxury goods quarter": {
        resources: [
          "grazing_land",
          "precious_metals",
          "gemstone_deposits",
          "managed_forest"
        ],
        label: "Luxury materials",
        detail: "fine wool, metals, gems for luxury production",
        svcs: [
          "luxury clothing",
          "fine jewellery",
          "decorative goods"
        ]
      },
      "Alchemist shop": {
        resources: [
          "foraging_areas",
          "ancient_grove",
          "managed_forest"
        ],
        label: "Medicinal herbs",
        detail: "foraged herbs and botanical ingredients",
        svcs: [
          "potions",
          ALCHEMICAL_COMPONENTS,
          "reagents"
        ]
      },
      "Alchemist quarter": {
        resources: [
          "foraging_areas",
          "ancient_grove",
          "managed_forest",
          "precious_metals"
        ],
        label: "Herbs + metals",
        detail: "herbs and metals for alchemical production at scale",
        svcs: [
          "potions",
          ALCHEMICAL_COMPONENTS,
          "transmutation"
        ]
      },
      "Small hospital": {
        resources: [
          "foraging_areas",
          "ancient_grove"
        ],
        label: "Medicinal herbs",
        detail: "herbs for medicines and treatments",
        svcs: [
          "healing",
          "surgical care",
          LONG_TERM_RECOVERY
        ]
      },
      "Major hospital": {
        resources: [
          "foraging_areas",
          "ancient_grove",
          "managed_forest"
        ],
        label: MEDICINAL_HERBS_SUPPLIES,
        detail: "herbs and materials for hospital operations",
        svcs: [
          "healing",
          "surgical care",
          LONG_TERM_RECOVERY,
          "quarantine"
        ]
      },
      "Hospital network": {
        resources: [
          "foraging_areas",
          "ancient_grove",
          "managed_forest"
        ],
        label: MEDICINAL_HERBS_SUPPLIES,
        detail: "herbs and materials for city-wide hospital network",
        svcs: [
          "healing",
          "surgical care",
          "quarantine",
          "epidemic response"
        ]
      },
      "Healer (divine, 1st level)": {
        resources: [
          "foraging_areas",
          "ancient_grove"
        ],
        label: "Medicinal herbs",
        detail: "herbs to supplement divine healing",
        svcs: [
          "basic healing",
          "minor treatments"
        ]
      },
      "Wizard's tower": {
        resources: [
          "magical_node"
        ],
        label: "Magical ley lines",
        detail: "arcane energy for sustained magical research",
        svcs: [
          "spellcasting",
          "magical research",
          "arcane consultation"
        ]
      },
      "Mages' guild": {
        resources: [
          "magical_node"
        ],
        label: "Magical ley lines",
        detail: "arcane energy for guild operations",
        // W2-FIX-DATA-6 (REVIEW-W2A-3 #919): the guild offers no licensing (institutionServices.js :: "Mages' guild"), so
        // the row no longer names it among what the shortage affects.
        svcs: [
          "spellcasting",
          "arcane training"
        ]
      },
      "Mages' district": {
        resources: [
          "magical_node"
        ],
        label: "Magical ley lines",
        detail: "arcane energy for district-scale magical operations",
        svcs: [
          "high-level spellcasting",
          "arcane research",
          "enchanting",
          "magical item trade"
        ]
      },
      "Academy of magic": {
        resources: [
          "magical_node"
        ],
        label: "Magical ley lines",
        detail: "arcane energy for magical academy",
        svcs: [
          "arcane training",
          "magical research",
          "spell development"
        ]
      },
      "Teleportation circle": {
        resources: [
          "magical_node"
        ],
        label: "Magical ley lines",
        detail: "stable ley line for permanent teleportation circle",
        svcs: [
          "teleportation",
          "magical transit"
        ]
      },
      "Planar embassy": {
        resources: [
          "magical_node"
        ],
        label: "Magical ley lines",
        detail: "planar resonance for extraplanar contact",
        svcs: [
          "planar diplomacy",
          "extraplanar trade"
        ]
      },
      "Banking houses": {
        resources: [
          "precious_metals"
        ],
        label: "Precious metals",
        detail: "gold and silver for banking reserves",
        svcs: [
          "currency exchange",
          "loans",
          "letters of credit"
        ]
      },
      "Banking district": {
        resources: [
          "precious_metals"
        ],
        label: "Precious metals",
        detail: "gold and silver for banking reserves at scale",
        svcs: [
          "currency exchange",
          "loans",
          "investment",
          "letters of credit"
        ]
      },
      "Caravan masters' exchange": {
        resources: [
          "precious_metals",
          CROSSROADS_POSITION
        ],
        label: "Capital + trade access",
        detail: "precious metals and trade access for exchange operations",
        svcs: [
          "caravan finance",
          "commodity contracts",
          "freight brokerage"
        ]
      },
      "Money changers": {
        resources: [
          "precious_metals"
        ],
        label: "Precious metals",
        detail: "gold and silver for currency exchange",
        svcs: [
          "currency exchange",
          "foreign coin valuation"
        ]
      },
      "Periodic market": {
        resources: [
          CROSSROADS_POSITION,
          "grain_fields"
        ],
        label: TRADE_ACCESS_GRAIN,
        detail: "crossroads position and grain as primary traded commodity",
        svcs: [
          "market day trade",
          COMMODITY_EXCHANGE
        ]
      },
      "Weekly market": {
        resources: [
          CROSSROADS_POSITION,
          "grain_fields"
        ],
        label: TRADE_ACCESS_GRAIN,
        detail: "trade access and grain for regular market",
        svcs: [
          "market day trade",
          COMMODITY_EXCHANGE,
          "craft sales"
        ]
      },
      "Market square": {
        resources: [
          CROSSROADS_POSITION,
          "grain_fields"
        ],
        label: "Trade access",
        detail: "trade access for permanent market",
        svcs: [
          "daily trade",
          COMMODITY_EXCHANGE,
          "craft sales"
        ]
      },
      "Multiple market squares": {
        resources: [
          CROSSROADS_POSITION,
          "grain_fields",
          "iron_deposits"
        ],
        label: TRADE_ACCESS_COMMODITIES,
        detail: "trade access and commodities for city markets",
        svcs: [
          "daily trade",
          COMMODITY_EXCHANGE,
          "wholesale",
          "retail"
        ]
      },
      "Daily markets": {
        resources: [
          CROSSROADS_POSITION,
          "grain_fields"
        ],
        label: TRADE_ACCESS_GRAIN,
        detail: "trade access and grain for daily market operations",
        svcs: [
          "daily trade",
          "fresh produce",
          COMMODITY_EXCHANGE
        ]
      },
      "District markets (5-10)": {
        resources: [
          CROSSROADS_POSITION,
          "grain_fields"
        ],
        label: TRADE_ACCESS_COMMODITIES,
        detail: "trade access and commodities for district markets",
        svcs: [
          "district-level trade",
          "wholesale",
          "specialist markets"
        ]
      },
      "International trade center": {
        resources: [
          CROSSROADS_POSITION,
          "deep_harbour"
        ],
        label: "Trade access + harbour",
        detail: "crossroads or harbour for international trade",
        svcs: [
          "international trade",
          "currency exchange",
          "trade finance"
        ]
      },
      "Harbour master's office": {
        resources: [
          "fishing_grounds",
          "river_fish",
          SHIPBUILDING_TIMBER,
          "managed_forest"
        ],
        label: "Fishing + timber",
        detail: "fishing grounds and timber for port operations",
        svcs: [
          "large vessel berthing",
          "cargo handling",
          "port administration"
        ]
      }
    };

// ── Finished goods demand + label→category classifier ───────────────────────
// Split into the zero-import leaf data/finishedGoodsCategory.js (FP-G4): the
// only first-paint edge into this file was tradeLinks.js reaching
// finishedGoodsCategoryOf, which needs INSTITUTION_FINISHED_GOODS_DEMAND but not
// the far larger TRADE_DEPENDENCY_NEEDS table above. Re-exported verbatim so the
// lazy consumers here (economy generators + the finishedGoodsDemand join test)
// stay byte-identical while TRADE_DEPENDENCY_NEEDS leaves the first-paint closure.
export { INSTITUTION_FINISHED_GOODS_DEMAND, finishedGoodsCategoryOf } from './finishedGoodsCategory.js';
