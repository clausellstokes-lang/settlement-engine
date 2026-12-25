# SettlementForge: World Importer (Foundry VTT)

A small Foundry VTT module that imports a **SettlementForge world export** (the
`settlementforge-world` JSON the app makes) into your world as journal entries: one
realm index, and one dossier journal for each settlement.

## The two export variants

SettlementForge exports a world in one of two variants, and this module shows
what the file holds:

- **DM variant**: with your DM-private content (NPC secrets, plot hooks, NPC
  goals). Keep it to yourself.
- **Player variant**: only what players may see. Covert marks, seeds and NPC secrets,
  goals and whereabouts are left out. Safe to import into a world your players can
  browse.

The module adds nothing that is not in the file, so a player export has no secrets
to show.

## Install

1. Copy the `settlementforge-world-importer/` folder into your Foundry
   `Data/modules/` directory (this repository folder *is* the module).
2. Enable the module in your world (**Game Settings → Manage Modules**).

> This module is not in the Foundry package registry, so it has no manifest URL.

## Use

1. In SettlementForge, export a world (DM or Player variant). You get a
   `settlementforge-world` `.json` file.
2. In Foundry, as GM, open the **Journal** sidebar and click **Import World**.
3. Pick the exported `.json`. The module creates a `SettlementForge: <realm>`
   folder holding a **Realm** index journal and one **Dossier** journal per
   settlement.

You can also import from a macro or the console:

```js
const data = JSON.parse(await (await fetch('path/to/world.json')).text());
await game.settlementforge.importWorld(data);
```

## What gets created

- **Realm** journal: overview (settlement count, in-world time), the realm arcs,
  the member list, and a recent-history chronicle when the export carries one.
- **Dossier** journal per settlement: Overview, Notable People, Power & Factions,
  and (DM variant only) Plot Hooks.

All content is plain markdown journal pages, for any game system. Every string is
escaped, so settlement content can never inject markup.

## Scope (v1)

You export and import by hand. The module is **read-only**: it creates journal
documents only when you ask for them and never writes back to the exported world.
Live sync and scene pins are not part of it.

Compatible with Foundry VTT **v11 to v13**.
