# M2 · THE MAGIC SHOP (named limit NL-1): measure and proposal

The HEADLINES seat, for the chair. **MEASURE AND PROPOSE ONLY: nothing built, no src file changed.** Written 2026-12-05 from
05:57 UTC (`date -u`). Tree: `lane/headlines-2026-12-04` at 636ad85a4d, whose src equals the line's tip 9d8a1b64ac (no src
file differs between them).

## How it was measured

- **Births:** 600 at the product's defaults (`DEFAULT_CONFIG`, magic on, the store's random sliders
  `_randomizePriorities`), 100 of each size from thorp to metropolis, the 11 cultures in turn. Seeds are
  `m2-<size>-<culture>-<i>`. Each town is born as the product births it: the pipeline, the locked-roster carry, the latent
  pantheon, and the public prose.
- **Surfaces, read as the owner's page and the PDF print them:**
  - the Services tab and the PDF services card: `settlement.availableServices`, the category `magic` ("Magical Services");
  - the house descriptions: `institutionDescShown`, the owner's audience;
  - the chain cards: `tradeListDisplay.js :: chainOutputsShown`;
  - the Exports list: `tradeListDisplay.js :: tradeListsAsPrinted`.
- **Ten families of magical good or service** were matched by word: scrolls, spellcasting, identification, enchanting,
  magic items, potions, reagents, teleportation, planar goods, and magical entertainment.
- **"Offered"** means a Services-tab row in ANY category names that family. This is generous to the page: for example, the
  circle's teleportation sits under Transport.
- **Judgement:** "Ritual components" (a sacred site's raw good, `resourceData.js:143`) is not counted as magical.
- The harness and the raw data are in scratch, not pushed.

## The rates (600 births at the defaults)

| | towns |
|---|---|
| A house description, a chain card or an export names a magical good that the Services tab does not offer | **245 of 600** |
| … by size: thorp 0/100 · hamlet 0/100 · village 20/100 · town 39/100 · city 87/100 · metropolis 99/100 | |
| … by where it is named: a chain card 206 · the Exports list 129 · a house description 141 | |
| … by family: scrolls 118 · magical entertainment 99 · potions 93 · spellcasting 82 · identification 47 · enchanting 33 · magic items 30 · reagents 18 | |
| The reverse: the panel offers a row whose house is not in the town | **0 of 600** (every panel row is rolled from a house the town holds) |

**The scroll scribe:** it sells "Spell scrolls" in its description in every town that holds one (118 of 118). Its menu has no
scroll row: it offers "Document writing", "Letter drafting" and "Legal documents", under Information and Legal.

**The spellcasting chain:** it prints "Spellcasting (minor) · Magical identification · Enchanting services · Spellcasting
(greater)" in every town where it runs (161). The houses that run it sell differently named things ("Arcane
identification", "Spell consultation", "Spell services", "Full spell services") or nothing of that kind.

## Ten towns (quoted as printed)

**Karaksaray** (village, arabic; seed `m2-village-arabic-1`)
- Magical services panel: (nothing)
- Houses: Healer (divine, 1st level): "Casts basic healing spells. Closing a wound costs more than most households earn in a month."
- Chains: Divine & Magical Healing: Spellcasting (minor) · Exports: (none)
- A shopper finds: The chain card says the healers sell "Spellcasting (minor)"; the panel sells no magic at all (the healer's wound-closing is under Healing).

**Ormvoll** (town, norse; seed `m2-town-norse-89`)
- Magical services panel: Arcane identification (Wizard's tower) (the scribe's own rows, elsewhere: Document writing; Legal documents)
- Houses: Scroll scribe: "Scrolls of spells across the counter: the smallest charm at a craftsman's month of pay, a greater working at a merchant's year."
- Chains: Alchemy & Reagents: Potions and elixirs, Alchemical reagents, Alchemical products; Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments; Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater) · Exports: Spellcasting (minor), Magical identification
- A shopper finds: The scribe sells spell scrolls and the chains list potions, reagents, weapon enchantment and spellcasting for export; the panel sells one thing, identification.

**Kashivaram** (town, south_asian; seed `m2-town-south_asian-93`)
- Magical services panel: Arcane training (Mages' guild); Spell services (Mages' guild)
- Houses: (none)
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater) · Exports: Spellcasting (minor), Magical identification, Arcane services (identification, enchanting)
- A shopper finds: "Magical identification" is exported twice over; no one in town offers identification.

**Sübeteitash** (town, steppe; seed `m2-town-steppe-6`)
- Magical services panel: Arcane identification (Wizard's tower); Spell consultation (Wizard's tower) (the scribe's own rows, elsewhere: Document writing; Letter drafting)
- Houses: Scroll scribe: "Spell scrolls for sale. The smallest charm costs what a craftsman earns in a month; a greater working, a merchant’s year."
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments · Exports: Spellcasting (minor), Magical identification, Magical item market, Weapon enchantment
- A shopper finds: Scrolls, spellcasting and enchanting are sold or exported; the tower offers identification and advice only.

**Taiyuan** (city, east_asian; seed `m2-city-east_asian-2`)
- Magical services panel: Alchemical components (Alchemist quarter); Arcane identification (Wizard's tower); Spell consultation (Wizard's tower) (the scribe's own rows, elsewhere: Document writing; Letter drafting; Legal documents)
- Houses: Scroll scribe: "Spell scrolls for sale. The smallest charm costs what a craftsman earns in a month; a greater working, a merchant’s year."; Wizard's tower: "High-level spellcaster residence. Multiple towers possible."
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments; Performance & Theater: Magical entertainment · Exports: Spellcasting (minor), Magical identification, Alchemical trade (potions, reagents)
- A shopper finds: Scrolls, spellcasting, enchanting, magical shows and potions are named; the panel offers components, identification and advice.

**Naranjotzin** (city, mesoamerican; seed `m2-city-mesoamerican-3`)
- Magical services panel: Alchemical components (Alchemist quarter); Arcane training (Mages' guild); Enchantment services (Enchanter's shop); Potion production (Alchemist quarter); Spell services (Mages' guild) (the scribe's own rows, elsewhere: Document writing; Letter drafting; Legal documents)
- Houses: Enchanter's shop: "Where magic items are crafted."; Scroll scribe: "Scrolls of spells across the counter: the smallest charm at a craftsman's month of pay, a greater working at a merchant's year."
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments · Exports: Spellcasting (minor), Magical identification, Arcane services (identification, enchanting), Alchemical trade (potions, reagents)
- A shopper finds: The enchanter "crafts magic items" and a magical item market is exported; no one sells items. "Magical identification" is exported; no one identifies.

**Ioannoousa** (city, greek; seed `m2-city-greek-6`)
- Magical services panel: Arcane training (Mages' guild); Enchantment services (Enchanter's shop); Item identification (Enchanter's shop); Spell services (Mages' guild) (the scribe's own rows, elsewhere: Document writing; Letter drafting)
- Houses: Mages' guild: "A body of spellcasters organised together."; Enchanter's shop: "Magic item creation."; Scroll scribe: "Sells spell scrolls. A minor charm costs a craftsman a month's earnings; a greater working, a merchant's year."
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments · Exports: Spellcasting (minor), Magical identification, Arcane services (identification, enchanting)
- A shopper finds: Only the scribe's spell scrolls are missing: every other named good has a seller.

**Svetono** (metropolis, slavic; seed `m2-metropolis-slavic-0`)
- Magical services panel: Arcane instruction (Academy of magic); Custom enchanting (Mages' district); Enchantment services (Enchanter's shop); Full spell services (Mages' district); Item identification (Enchanter's shop); Spell research (Academy of magic) (the scribe's own rows, elsewhere: Document writing; Letter drafting; Legal documents)
- Houses: Mages' district: "Quarter inhabited by arcane practitioners: towers, workshops, libraries, reagent merchants."; Enchanter's shop: "Magic items made to order."; Scroll scribe: "Spell scrolls for sale. The smallest charm costs what a craftsman earns in a month; a greater working, a merchant’s year."
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Performance & Theater: Magical entertainment · Exports: Spellcasting (minor), Magical identification, Arcane services (identification, enchanting)
- A shopper finds: The scribe's scrolls and the theatre's "Magical entertainment" have no seller.

**Langenkirche** (metropolis, germanic; seed `m2-metropolis-germanic-6`)
- Magical services panel: Arcane instruction (Academy of magic); Custom enchanting (Mages' district); Full spell services (Mages' district); Spell research (Academy of magic) (the scribe's own rows, elsewhere: Document writing; Letter drafting; Legal documents)
- Houses: Mages' district: "Quarter inhabited by arcane practitioners: towers, workshops, libraries, reagent merchants."; Scroll scribe: "Spell scrolls for sale. The smallest charm costs what a craftsman earns in a month; a greater working, a merchant’s year."
- Chains: Herbalism & Remedies: Potions and elixirs; Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments; Performance & Theater: Magical entertainment · Exports: Spellcasting (minor), Magical identification, Magical item market, Weapon enchantment, Arcane services (identification, enchanting)
- A shopper finds: Scrolls, potions, identification and a magical item market are named; no seller of any of them.

**Montealtum** (metropolis, latin; seed `m2-metropolis-latin-7`)
- Magical services panel: Custom enchanting (Mages' district); Full spell services (Mages' district) (the scribe's own rows, elsewhere: Document writing; Letter drafting; Legal documents)
- Houses: Mages' district: "A whole quarter of arcane practitioners, all towers, workshops, libraries, and reagent sellers."; Scroll scribe: "Spell scrolls for sale. The smallest charm costs what a craftsman earns in a month; a greater working, a merchant’s year."
- Chains: Spellcasting Services: Spellcasting (minor), Magical identification, Enchanting services, Spellcasting (greater); Magical Items & Enchanting: Magical item market, Weapon enchantment, Armour warding, Utility enchantments; Performance & Theater: Magical entertainment · Exports: Spellcasting (minor), Magical identification, Magical item market, Weapon enchantment
- A shopper finds: Reagent sellers, scrolls, identification and a magical item market are named; the panel offers enchanting and spells only.

The stop on record (ACCEPT A, A-17, Novoichi) is the same shape: the scribe's scrolls, plus the spellcasting chain's
outputs and its exports.

## The catalogues, and who reads each

1. **The services menus:** `src/data/institutionServices.js :: INSTITUTION_SERVICES`, one menu per house. Each row is rolled
   on or off at birth with its own odds.
   - Read by `src/generators/services/institutionServices.js :: getServicesForInstitution`, through
     `src/generators/servicesGenerator.js :: generateAvailableServices`. The result is stored as `availableServices`.
   - Printed by `src/components/new/tabs/ServicesTab.jsx` and by the PDF's services slice
     (`src/pdf/lib/viewModelBodySlices.js`, `available`). The category comes from
     `src/generators/services/serviceCategoryTables.js`.
   - The Wizard's tower has two menus: "Wizard Tower" (spellcasting, identification, scribing) and "Wizard's tower"
     (identification, consultation). The exact-name match takes the second, so the first is never read.
2. **The chains:** `src/data/supplyChainData.js`, the rows `spellcasting`, `magical_goods`, `alchemy` and `planar`, plus the
   healing and theatre rows that carry "Spellcasting (minor)" and "Magical entertainment". Each has FIXED `outputs`.
   - Read at birth by `src/generators/computeActiveChains.js :: computeActiveChains`, which runs the chain where a
     processing house stands, and by `:: deriveExportsFromChains`, which takes the first two outputs of each exportable
     chain. The results are stored as `economicState.activeChains` and `primaryExports`.
   - A resource's own `tradeGoods` (`src/data/resourceData.js`) adds "Magical services" and "Arcane reagents".
   - Printed by `src/domain/display/tradeListDisplay.js :: chainOutputsShown` and `:: exportsAsPrinted`. Both already
     withhold rows at print for other reasons, such as `everyMakerShortHere`.
   - Neither catalogue reads the other: a chain's outputs never ask what its houses' menus rolled.
3. **The house descriptions:** `src/data/institutionalCatalog.js` (`desc`) and
   `src/data/institutionDescVariants.js :: INSTITUTION_DESC_VARIANTS` / `DESC_VARIANT_SIBLINGS`.
   - Drawn at birth by `src/generators/steps/institutionDescDraw.js` and stored in `inst.desc`.
   - Re-answered at print by `src/domain/display/institutionDescShown.js`: it chooses between an original and its twin on
     the final record. A slot is never emptied.

## The proposal, by size

| | what | towns moved (of 600) | saved towns | new wordings | stored figures | work (my estimate) |
|---|---|---|---|---|---|---|
| **S** | **A reader at print, through the existing withholding filters.** A magical chain output or export prints only where a Services row of the town names its family (one shared table of about 16 magical output labels → family). The scroll scribe's description prints a twin where its menu sells no scrolls (today, always), by the description's own sibling rule. | 245 (every contradiction counted here) | **cured** (print-time) | **2** (the scribe's twin and its sibling; the owner's veto) | none at birth; printed bytes and any test that quotes a withheld output | about 1 day with its tests |
| **M** | **The menus made the source of the chains.** A magical chain's outputs, and the exports taken from them, are the rolled menu rows of the houses that run it (a name map: about 16 chain labels to the menu names), at birth. The S reader stays for saved towns. | 245 | cured only through S's reader | 0 (the menu's own names print) | **new births: activeChains outputs and primaryExports move**, with anything downstream that reads exports (trade lines, income labels, history strands); no draw moves if the map draws nothing | 2–3 days |
| **L** | **A change at birth: the menus gain what the descriptions and chains promise.** For example "Spell scrolls" at the scribe, spellcasting at the tower, weapon enchantment and an item market at the enchanter. | 245, fewer contradictions, more services offered | **not helped** | about 8–10 menu rows (name and line each; the owner's veto) | **every town holding a magic house (212 of 600 have a magic panel row): the service rolls' draws shift**, so goldens and stored figures move | 2–4 days; still needs S or M, because a rolled row can roll off |

**A standing test for any size:** a census over fixed births that pins at 0 the count of magical goods named on a chain card,
in the Exports list or in a description that the Services tab does not offer, with a planted line that reddens it.

**My recommendation:** S for this release (saved towns cured, no birth moves, two new lines); M later.

**What S cannot promise:**
- A good named in free prose outside these three surfaces (a history line, a hook, an NPC's goal) is not read.
- A description that names magic without selling it ("A single wizard's residence.") is left as it is.
- **The open risk:** withholding an export where the town's income still counts that export's trade could open a new
  contradiction (income from a trade the Exports list no longer shows). It is to be measured before building.
