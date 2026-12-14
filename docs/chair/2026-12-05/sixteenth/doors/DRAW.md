# DOORS 1 — PART 3, THE DRAW (measured, nothing changed)

Read-only measurement by a helper seat of this lane, code read, nothing run (PLAUSIBLE where marked; else CONFIRMED by reading).

**Is there ONE seam? NO. Five paths take custom content; only one reads the switch "Use my custom content".**
The switch: `src/components/ConfigurationPanel.jsx` writes `updateConfig({ useCustomContent })`, shown only when the member may use custom content and holds at least one item; `src/store/configSlice.js` allows the key.

| # | path (`file :: function`) | serves | reads the switch? |
|---|---|---|---|
| A | `src/store/settlementContentRuntime.js :: settlementContentRuntimeOptions` ← `loadSettlementContentRuntimeOptions` ← `src/store/settlementGenerateAction.js :: generateSettlementAction` → `payload.contentRuntime` → `src/workers/generationRequest.js :: runSettlementOp` → the pipeline's `withCustomContent` | a generation, and a whole-town re-roll (the same action) | YES |
| B | the pipeline's fallback when `options.customContent` is undefined: `dependencyEngine.js :: getRegistry` / `confirmedSupplyChains` → `getCustomContentSource()` → the live `state.customContent` | `settlementRederiveAction.js :: regenerateWithLayer` → `dmLayer.js :: rederive` (no content passed); callers `editSlice.js` (an edit after generation, a newcomer's re-derivation) and `surveyor/ConstructionPanel.jsx` | NO; not tier-filtered; reads the account's library, not the reviewed environment |
| C | `settlementRegenAction.js :: regenSectionAction` → `regenNPCsPipeline`, `regenHistoryPipeline` | a section's regenerate | no switch; PLAUSIBLE that it reads custom content only through the saved record |
| D | `instantWorldBody.js` `accountRuntimeBinding` → `composeInstantWorld.js :: mintSettlement`; campaign birth and advance on the pinned binding (`campaignAdvanceSession.js`, `advanceInterval.js` `withCustomContent`) | towns made by Instant World or inside a campaign | NO |
| E | `settlementDeityHelpers.js :: setPrimaryDeityImpl`, `imposeCultImpl` via `customContentForActiveContext`; `EventComposer.jsx` (custom institutions, factions, stressors, deities) | edits after generation | NO; entitlement only (`canUseCustomContent`) |

The remote engine refuses custom content outright (`engineRemote.js :: remoteUnsupportedInputs`); the edge function's `storeVanillaContentRuntime` is a hand-kept mirror of path A's rule.
Consequence: a gate at A alone leaves B, D and E drawing. Path B also means a town already made that is re-derived takes the account's CURRENT library, not what it was born with (PLAUSIBLE, read not run).

**What else reads the stored custom content (none reads the switch):**
- a saved town's voices and traditions, from the live library: `OutputContainer.jsx` (voices), `SettlementCard.jsx` (rites), `DossierSearchBar.jsx`, `DossierSearchResults.jsx`, `new/tabs/TraditionsTab.jsx`, `session/SessionMode.jsx`;
- export: `SettlementDetail.jsx` and `generate/ExportDraftButton.jsx` pass `customTraditions` into the PDF; `accountData.js :: preflightAccountExport` counts and inspects it; deletion is server-side;
- faith: `DeityAssignmentPanel.jsx` (the picker); the faith display reads the frozen `config.primaryDeitySnapshot`;
- Create: `ConfigurationPanel` (the count that shows the switch), `PlaceInRegionCard.jsx`, `WizardCloseout.jsx` (deity picker and name; entitlement-gated);
- Compendium: `CompendiumPanel.jsx` (the landing tile's count), `CustomContentUsageEcho.jsx`, `EntityPicker.jsx`;
- campaign legacy pinning: `campaignLoadSession.js`, `campaignAdvanceSession.js`.

**Stored figures that would move if A answered "off":**
- If "off" is `enabled=false`, EVERY default record changes: A today stamps a vanilla `customContentProvenance { scope:'standalone', environmentId:'system:vanilla', receiptHash }` on each town the store makes; "off" makes it null. Red: `tests/build/engineBundleReplay.test.js` "the fixture's store provenance IS the real store's, in its default state (remote-path R2)" and "the engine-generate birth: ... under the STORE's runtime"; `tests/build/engineServiceStoreParity.test.js` "generate: the bundle's birth for the wire body equals the local core on the store's request, stamp included"; the fixture `tests/fixtures/engine-generate-cases.json` `storeContentProvenance`; the edge mirror. A gate that empties content and tunables but KEEPS the vanilla stamp moves none of them.
- If the closure also covers accounts holding content: `customContentTunablesRuntime.test.js` "uses the reviewed standalone runtime without mutating visible config", "prefers an active campaign pinned environment over the account runtime"; `tests/store/instantWorldBinding.test.js` "mints members and campaign binding from the same reviewed runtime" only if D is gated (PLAUSIBLE).
- If "off" is written as `config.useCustomContent=false`: `structuralFingerprint.js :: configProjection`'s `config_signature` and the analytics field `custom_content_active` move (telemetry, not stored records).
- Not moved: the generator golden master (passes `customContent: {}`, no provenance); the headless custom-content tests (they call the pipeline directly); towns already saved.
