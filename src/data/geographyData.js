// INSTITUTION_TAGS — institution tag constants (matching institutionalCatalog.js)
const INSTITUTION_TAGS = {
  TRADE: "trade",
  MARKET: "market",
  GUILD: "guild",
  BANKING: "banking",
  PORT: "port",
  WAREHOUSE: "warehouse",
  DEFENSE: "defense",
  MILITARY: "military",
  FORTIFICATION: "fortification",
  LAW_ENFORCEMENT: "law_enforcement",
  RELIGIOUS: "religious",
  CHURCH: "church",
  MONASTERY: "monastery",
  HEALING: "healing",
  ARCANE: "arcane",
  ALCHEMY: "alchemy",
  ENCHANTING: "enchanting",
  PLANAR: "planar",
  DIVINE: "divine",
  CRIMINAL: "criminal",
  SMUGGLING: "smuggling",
  UNDERGROUND: "underground",
  WATER: "water",
  SANITATION: "sanitation",
  CIVIC: "civic",
  LEGAL: "legal",
  EDUCATION: "education",
  METALWORK: "metalwork",
  TEXTILE: "textile",
  FOOD: "food",
  LEATHER: "leather",
  LUXURY: "luxury",
  ESSENTIAL: "essential",
  HOUSING: "housing",
  AGRICULTURE: "agriculture",
  TRANSPORT: "transport",
  SHIPBUILDING: "shipbuilding",
  KNOWLEDGE: "knowledge",
  LODGING: "lodging",
  ENTERTAINMENT: "entertainment",
  ADVENTURING: "adventuring",
  EXOTIC: "exotic"
};

// geographyData.js — extracted from bundle
// De-minified from original minified identifiers

export const TERRAIN_DATA = {
  coastal: {
    name: "Coastal",
    description: "Settlement on the ocean coast with beach or cliff access",
    allowedResources: [
      "fish",
      "salt",
      "shellfish",
      "seaweed",
      "pearls",
      "coral",
      "sand",
      "limestone",
      "timber",
      "game",
      "berries"
    ],
    impliedTradeAccess: "port",
    agricultureCapacity: .8,
    architectureModifiers: {
      stoneAvailability: "medium",
      timberAvailability: "medium",
      specialMaterials: [
        "coral",
        "shell-lime mortar"
      ]
    },
    institutionModifiers: [
      {
        tags: [INSTITUTION_TAGS.PORT],
        modifier: 2,
        reason: "Natural harbour access"
      },
      {
        tags: [INSTITUTION_TAGS.TRADE],
        modifier: 1.5,
        reason: "Maritime trade hub"
      },
      {
        tags: [INSTITUTION_TAGS.FOOD],
        modifier: 1.3,
        reason: "Fish processing industry"
      },
      {
        tags: [INSTITUTION_TAGS.WAREHOUSE],
        modifier: 1.4,
        reason: "Cargo storage needs"
      },
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: .7,
        reason: "Poor soil, salt exposure"
      },
      {
        tags: [INSTITUTION_TAGS.MILITARY],
        modifier: 1.2,
        reason: "Naval defence needed"
      }
    ],
    mustImport: [
      "grain",
      "timber (for large vessels)"
    ],
    naturalFeatures: [
      "harbor",
      "lighthouse site",
      "fishing grounds",
      "salt flats",
      "shipwreck sites"
    ],
    economicStrengths: [
      "Maritime trade",
      "Fishing industry",
      "Salt production",
      "Shipbuilding"
    ],
    strategicValue: "High - it lies on the coast, within reach of the sea routes, and ships of war can put in"
  },
  riverside: {
    name: "Riverside",
    description: "Settlement along a navigable river or at a river crossing",
    allowedResources: [
      "freshwater fish",
      "waterfowl",
      "reeds",
      "clay",
      "river stones",
      "timber",
      "grain",
      "vegetables",
      "livestock",
      "peat"
    ],
    impliedTradeAccess: "river",
    agricultureCapacity: 1.3,
    architectureModifiers: {
      stoneAvailability: "low",
      timberAvailability: "high",
      specialMaterials: [
        "brick (from clay)",
        "wattle-and-daub"
      ]
    },
    institutionModifiers: [
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: 1.5,
        reason: "Fertile floodplain"
      },
      {
        tags: [INSTITUTION_TAGS.TRADE],
        modifier: 1.3,
        reason: "River commerce"
      },
      {
        tags: [INSTITUTION_TAGS.FOOD],
        modifier: 1.2,
        reason: "Agricultural surplus"
      },
      {
        name: "Mill",
        modifier: 2,
        reason: "Water-powered milling"
      },
      {
        name: "Tannery",
        modifier: 1.5,
        reason: "Water for leather processing"
      },
      {
        name: "Brewery",
        modifier: 1.3,
        reason: "Clean water supply"
      },
      {
        tags: [INSTITUTION_TAGS.METALWORK],
        modifier: .8,
        reason: "Limited ore access"
      }
    ],
    mustImport: [
      "stone (for major construction)",
      "metals",
      "luxury goods"
    ],
    naturalFeatures: [
      "ford",
      "bridge site",
      "mill site",
      "fishing weirs",
      "ferry crossing"
    ],
    economicStrengths: [
      "Agriculture",
      "Milling",
      "River trade",
      "Brewing"
    ],
    strategicValue: "Medium - it controls a river crossing and the inland trade"
  },
  mountain: {
    name: "Mountain",
    description: "Settlement in mountainous terrain, possibly in a valley or on slopes",
    allowedResources: [
      "iron_deposits",
      "stone_quarry",
      "precious_metals",
      "gemstone_deposits",
      "coal_deposits",
      "alpine_pasture",
      "mountain_timber",
      "hot_springs_mineral",
      "hunting_grounds",
      "defended_pass",
      "ancient_ruins"
    ],
    impliedTradeAccess: "road",
    agricultureCapacity: .4,
    architectureModifiers: {
      stoneAvailability: "very high",
      timberAvailability: "medium",
      specialMaterials: [
        "marble",
        "slate roofing",
        "granite blocks"
      ]
    },
    institutionModifiers: [
      {
        tags: [INSTITUTION_TAGS.METALWORK],
        modifier: 2.5,
        reason: "Direct ore access"
      },
      {
        name: "Mine",
        modifier: 3,
        reason: "Rich mineral deposits"
      },
      {
        name: "Quarry",
        modifier: 2.5,
        reason: "Stone extraction"
      },
      {
        name: "Smelter",
        modifier: 2,
        reason: "Ore processing"
      },
      // data-tables-2: dropped redundant "Stone quarry" row (renamed from dead
      // "Stonemasons' guild" in ec69513e). It matched only the "Stone quarry" institution,
      // which the "Quarry" row above already boosts via includes() — a pure double-stack with
      // no distinct live target (no "Stonemason" institution exists). Merged to one row. (G2)
      {
        name: "Jeweller",
        modifier: 1.8,
        reason: "Gemstone access"
      },
      {
        // [D6 THE UNDERWAYS] mountain rock is the easiest ground to tunnel and vault —
        // excavation affinity. Single-match (no other mountain row is a substring of
        // "Underground network"), per the terrain double-stack lesson. Golden-shifting (G2).
        name: "Underground network",
        modifier: 1.6,
        reason: "Stone easily excavated for tunnels"
      },
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: .3,
        reason: "Steep, infertile terrain"
      },
      {
        tags: [INSTITUTION_TAGS.FOOD],
        modifier: .5,
        reason: "Limited arable land"
      },
      {
        tags: [INSTITUTION_TAGS.TRADE],
        modifier: .7,
        reason: "Remote location"
      }
    ],
    mustImport: [
      "Bulk grain and flour",
      "Quality textiles",
      "Charcoal and fuel",
      "Preserved provisions for winter"
    ],
    naturalFeatures: [
      "mine entrance",
      "quarry",
      "mountain pass",
      "hidden valley",
      "cave system"
    ],
    economicStrengths: [
      "Mining",
      "Metalworking",
      "Stoneworking",
      "Gemcutting"
    ],
    strategicValue: "High - defensible position, controls mountain passes, mineral wealth"
  },
  forest: {
    name: "Forest",
    description: "Settlement within or at the edge of dense woodlands",
    allowedResources: [
      "timber",
      "hardwood",
      "softwood",
      "game",
      "furs",
      "berries",
      "mushrooms",
      "nuts",
      "medicinal herbs",
      "honey",
      "charcoal"
    ],
    impliedTradeAccess: "road",
    agricultureCapacity: .6,
    architectureModifiers: {
      stoneAvailability: "low",
      timberAvailability: "very high",
      specialMaterials: [
        "hardwood beams",
        "charcoal"
      ]
    },
    institutionModifiers: [
      {
        name: "Sawmill",
        modifier: 3,
        reason: "Timber processing"
      },
      {
        name: "Carpenter",
        modifier: 2,
        reason: "Abundant timber"
      },
      {
        // data-tables-2: was a second "Sawmill" row (renamed from dead "Foresters' guild"
        // in ec69513e) that double-matched the Sawmill row above via includes(). Re-pointed
        // to the distinct live "Woodcutter's camp" institution — honors the forestry-management
        // intent on a real, previously-unboosted institution. Golden-shifting (G2).
        name: "Woodcutter's camp",
        modifier: 2.5,
        reason: "Forest management"
      },
      {
        name: "Tanner",
        modifier: 1.8,
        reason: "Hunting and trapping"
      },
      {
        name: "Furrier",
        modifier: 2,
        reason: "Fur trade"
      },
      {
        name: "Bowyer",
        modifier: 1.8,
        reason: "Wood and game access"
      },
      {
        name: "Charcoal burner",
        modifier: 2.5,
        reason: "Wood charcoal production"
      },
      {
        name: "Apothecary",
        modifier: 1.5,
        reason: "Medicinal plants"
      },
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: .6,
        reason: "Forest land"
      },
      {
        tags: [INSTITUTION_TAGS.METALWORK],
        modifier: 1.2,
        reason: "Charcoal for forges"
      },
      {
        tags: [INSTITUTION_TAGS.LUXURY],
        modifier: .7,
        reason: "Rural location"
      }
    ],
    mustImport: [
      "grain",
      "metals",
      "stone",
      "salt"
    ],
    naturalFeatures: [
      "ancient grove",
      "lumber camp",
      "hunting grounds",
      "hermit's clearing",
      "druid circle"
    ],
    economicStrengths: [
      "Timber trade",
      "Fur trade",
      "Woodcraft",
      "Hunting"
    ],
    strategicValue: "Low-Medium - provides timber and game, difficult to besiege"
  },
  plains: {
    name: "Plains",
    description: "Settlement on open grassland or prairie",
    allowedResources: [
      "grain",
      "wheat",
      "flax",
      "oats",
      "livestock",
      "wool",
      "hides",
      "dairy",
      "vegetables",
      "hay",
      "clay"
    ],
    impliedTradeAccess: "crossroads",
    agricultureCapacity: 1.5,
    architectureModifiers: {
      stoneAvailability: "very low",
      timberAvailability: "low",
      specialMaterials: [
        "sod",
        "adobe",
        "fired brick",
        "thatch"
      ]
    },
    institutionModifiers: [
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: 2,
        reason: "Ideal farmland"
      },
      {
        name: "Mill",
        modifier: 1.8,
        reason: "Grain processing"
      },
      {
        name: "granar",
        modifier: 2,
        reason: "Crop storage"
      },
      {
        name: "Butcher",
        modifier: 2,
        reason: "Grazing land"
      },
      {
        name: "Weavers",
        modifier: 1.5,
        reason: "Wool from sheep"
      },
      {
        name: "Tanner",
        modifier: 1.5,
        reason: "Livestock hides"
      },
      {
        name: "Dairy farmer",
        modifier: 1.5,
        reason: "Dairy production"
      },
      {
        tags: [INSTITUTION_TAGS.FOOD],
        modifier: 1.6,
        reason: "Agricultural surplus"
      },
      {
        tags: [INSTITUTION_TAGS.TRADE],
        modifier: 1.3,
        reason: "Central location"
      },
      {
        tags: [INSTITUTION_TAGS.METALWORK],
        modifier: .6,
        reason: "No ore deposits"
      },
      {
        tags: [INSTITUTION_TAGS.DEFENSE],
        modifier: .8,
        reason: "Open, hard to defend"
      }
    ],
    mustImport: [
      "timber",
      "stone",
      "metals",
      "luxury goods"
    ],
    naturalFeatures: [
      "wide grazing lands",
      "grain fields",
      "windmill site",
      "market crossroads"
    ],
    economicStrengths: [
      "Grain production",
      "Livestock",
      "Wool and textiles",
      "Central trade hub"
    ],
    strategicValue: "Medium - agricultural heartland, but exposed to raids"
  },
  hills: {
    name: "Hills",
    description: "Settlement in rolling hills or highland terrain",
    allowedResources: [
      "stone",
      "grapes",
      "iron ore",
      "copper",
      "livestock",
      "wool",
      "grain",
      "timber",
      "game",
      "quarried stone",
      "slate"
    ],
    impliedTradeAccess: "road",
    agricultureCapacity: .9,
    architectureModifiers: {
      stoneAvailability: "high",
      timberAvailability: "medium",
      specialMaterials: [
        "field stone",
        "slate",
        "limestone"
      ]
    },
    institutionModifiers: [
      {
        name: "Quarry",
        modifier: 1.8,
        reason: "Stone extraction"
      },
      // data-tables-2: dropped redundant "Stone quarry" row (double-stacked the "Stone quarry"
      // institution already caught by the "Quarry" row above via includes()). Merged to one
      // row — no distinct live stone-craft institution to re-point to. Golden-shifting (G2).
      {
        name: "Shepherd",
        modifier: 2,
        reason: "Hill grazing"
      },
      {
        name: "Weavers",
        modifier: 1.4,
        reason: "Wool from hillside sheep"
      },
      {
        name: "Mine",
        modifier: 1.5,
        reason: "Moderate ore deposits"
      },
      {
        // [D6 THE UNDERWAYS] hill slopes and stony ground take a tunnel readily —
        // excavation affinity (milder than mountain). Single-match. Golden-shifting (G2).
        name: "Underground network",
        modifier: 1.3,
        reason: "Firm ground easily excavated for tunnels"
      },
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: .9,
        reason: "Terraced farming"
      },
      {
        tags: [INSTITUTION_TAGS.METALWORK],
        modifier: 1.3,
        reason: "Some ore access"
      },
      {
        tags: [INSTITUTION_TAGS.DEFENSE],
        modifier: 1.4,
        reason: "Elevated position"
      },
      {
        tags: [INSTITUTION_TAGS.TRADE],
        modifier: .9,
        reason: "Off main routes"
      }
    ],
    mustImport: [
      "luxury goods",
      "spices",
      "fine textiles"
    ],
    naturalFeatures: [
      "hilltop fort site",
      "terraced fields",
      "stone circle",
      "valley crossroads"
    ],
    economicStrengths: [
      "Stone quarrying",
      "Sheep herding",
      "Wool production",
      "Mining"
    ],
    strategicValue: "Medium-High - easy to defend, and you can see a long way"
  },
  desert: {
    name: "Desert/Arid",
    description: "Settlement in arid or desert terrain, typically near an oasis",
    allowedResources: [
      "oasis_water",
      "date_palms",
      "glass_sand",
      "desert_salt",
      "camel_herds",
      "salt_flats",
      "precious_metals",
      "gemstone_deposits",
      "foraging_areas"
    ],
    impliedTradeAccess: "crossroads",
    agricultureCapacity: .3,
    architectureModifiers: {
      stoneAvailability: "medium",
      timberAvailability: "very low",
      specialMaterials: [
        "adobe",
        "sandstone",
        "mudbrick",
        "palm wood"
      ]
    },
    institutionModifiers: [
      {
        name: "Glassblower",
        modifier: 2.5,
        reason: "High-quality sand"
      },
      {
        name: "Salt works",
        modifier: 2,
        reason: "Salt deposits"
      },
      {
        name: "Jeweller",
        modifier: 1.5,
        reason: "Gem deposits"
      },
      {
        name: "Caravanserai",
        modifier: 3,
        reason: "Trade route junction"
      },
      {
        name: "Aqueduct",
        modifier: 2,
        reason: "Scarce water"
      },
      {
        tags: [INSTITUTION_TAGS.TRADE],
        modifier: 1.8,
        reason: "Caravan trade"
      },
      {
        tags: [INSTITUTION_TAGS.LUXURY],
        modifier: 1.5,
        reason: "Exotic goods trade"
      },
      {
        tags: [INSTITUTION_TAGS.AGRICULTURE],
        modifier: .2,
        reason: "Extreme aridity"
      },
      {
        tags: [INSTITUTION_TAGS.FOOD],
        modifier: .4,
        reason: "Water scarcity"
      },
      {
        tags: [INSTITUTION_TAGS.TEXTILE],
        modifier: .5,
        reason: "Limited livestock"
      }
    ],
    mustImport: [
      "Bulk grain and foodstuffs",
      "Timber and building wood",
      "Quality textiles and cloth",
      "Livestock for meat and draft"
    ],
    naturalFeatures: [
      "oasis",
      "salt flat",
      "ancient ruins",
      "sand dunes",
      "trade route junction"
    ],
    economicStrengths: [
      "Trade hub",
      "Glass and gems",
      "Salt trade",
      "Exotic goods"
    ],
    strategicValue: "Medium - whoever holds the water holds any caravan route that comes this way",
    // B1(i) (RULING-R24, R24b): WHAT THIS LAND WITHHOLDS. A house that lives on one of these things (its catalogue
    // family's `livesOn`) is not taken here unless the place's route or native nearby resources give the thing
    // (LAND_GIVERS below). Read by one function only: domain/landWithholding.js :: landWithholdsHouse.
    withholds: ["fish", "timber", "game", "furs"]
  }
};

/**
 * B1(i) (RULING-R24, R24b): WHAT GIVES EACH THING A LAND CAN WITHHOLD, where the land itself does not: the trade routes
 * and the native nearby resources (RESOURCE_DATA keys). An oasis gives no fish. Read by one function only:
 * domain/landWithholding.js :: landWithholdsHouse.
 * @type {Readonly<Record<string, Readonly<{ routes: ReadonlyArray<string>, resources: ReadonlyArray<string>, entrepot?: boolean }>>>}
 */
export const LAND_GIVERS = Object.freeze({
  fish: Object.freeze({ routes: Object.freeze(["port", "river"]), resources: Object.freeze(["fishing_grounds", "river_fish"]) }),
  timber: Object.freeze({ routes: Object.freeze([]), resources: Object.freeze(["managed_forest", "shipbuilding_timber", "mountain_timber"]) }),
  game: Object.freeze({ routes: Object.freeze([]), resources: Object.freeze(["hunting_grounds"]) }),
  // B1(i)c (G60): furs reach a place by its own hunting grounds (spent or not: a spent ground's "Game and hides" import is
  // written at birth from the depletion the draw already sees), by a route that makes it an entrepot by itself (`entrepot`:
  // domain/tradeRouteSemantics.js :: routeMakesEntrepot, the one home `tradeGoods.js :: standsOnHubRoute` reads), or BY SEA
  // (B1(i)c-2, G67: the port route; every desert port city and metropolis measured prints itself an entrepot, 94 of 94).
  // ACCEPTED RESIDUALS: a desert road place whose tanner buys in raw hides (the livestock good, bought after the draw) does
  // not keep a Furrier's district by it (G60); a desert port WITHOUT the two houses that make a port an entrepot (an
  // international trade house, a warehouse district) keeps it all the same (G67: 0 of 94 measured).
  furs: Object.freeze({ routes: Object.freeze(["port"]), resources: Object.freeze(["hunting_grounds"]), entrepot: true }),
});

// TERRAIN_PENALTIES computed from STRESS_TYPES — see stressTypes.js
