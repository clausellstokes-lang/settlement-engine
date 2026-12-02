# 124e-17 (1): every rule that derives a key, id or slug from a power's NAME

Taken read-only over `src/` and `supabase/functions/generate-narrative/` on 6639ebc31 (a read-only sweep, then the rows the door
calls read at their source by this seat: `factionIdFromName`, `stablePart`, `ladderFactionKey` and its `normalizeToken`,
`factionOwnerKey`'s `tokenOf`, `buildDossierEntityIndex`'s collision rule, `collectEntityNameRefs`'s `seenNames`,
`castPowers.mintIdOf` (birth-only)). Marked VERIFIED where read at the source; the rest are as the sweep reported them.

Folds: **snake** = `/[^a-zA-Z0-9]+/g` to `_`, trim `_`, lower case. **SP** (`stablePart`) = lower case, `/[^a-z0-9]+/` to `_`, trim, cap 80,
empty to `unknown`. **KS_** = `kernel/slugify.js` with `_`, cap 80, fallback `unknown`. C/S/P = folds case / spacing / punctuation.

## The rules the door calls (124e-17 (2)), coarsest first

| rule | where | fold | C/S/P | identity use |
|---|---|---|---|---|
| `factionIdFromName` (VERIFIED) | src/lib/entities.js:144 | `faction.` + snake | Y/Y/Y | the dossier's entity index (`buildDossierEntityIndex`, entityLinks.js:416; a collision makes both cards non-interactive, :564-575, VERIFIED), EntityLink ids, the narrative's entity tokens (the server's wrapper ports it verbatim), the PDF anchors, the veil's card addresses, crisis and card doors |
| `stablePart` (VERIFIED) | src/domain/worldPulse/stablePart.js:16 | SP | Y/Y/Y | the world pulse's faction ids and state keys (factionCompetition, brokeragePatronage, houseLedger, warSeatBooks, settlementPolitics, espionage, thievesGuild, npcAgency, npcVerdictPulse, partyImpact) |
| `ladderFactionKey` (VERIFIED) | src/domain/worldPulse/npcLadderFactionMembership.js:40 | `fac.` + KS_ (an id first, when the row holds one) | Y/Y/Y | the ladder's rungs, `seatTransitionGoverningFactionId`, `townMap/ladderRead.js`; `traditions/politics.js :: factionOwnerKey` is the same fold (VERIFIED, tested) |

Every other rule folds LESS (a subset of what these join), so the door need not call it:

| rule | where | fold | C/S/P |
|---|---|---|---|
| `factionIdFromName` copies | npcProfile.js:314, factionProfile.js:113, factionRelationshipUpdate.js:781; districtProfile.js:270; explanation.js:411; timeProgression.js:275 | as snake | Y/Y/Y |
| `factionResponses` (x4), `factionCorrelationPass` trace | events/factionResponses.js:102/219/340/474; generators/steps/factionCorrelationPass.js:91 | `faction.` + lower case, whitespace to `_` | Y/Y/N |
| `findFaction` / `resolveLegacyFactionTarget` | events/mutateHelpers.js:47/:79 | lower-case id, then name; fails closed if ambiguous | Y/N/N |
| `foldSearchText` (search only) | dossier/dossierSearch.js:134 | NFKD, accents stripped, lower case, whitespace collapsed | Y/Y/N |
| powerSupport roster, factionRoles `seatByName`, economyReconciliation `factionIntentKey`, stressFactions `nameKey` | dossier/powerSupport.js:178; generators/factionRoles.js:328; generators/power/economyReconciliation.js:96; generators/power/stressFactions.js:15 | lower case (stressFactions also drops a leading "the "; birth-time) | Y/N/N |
| ADD_FACTION mint; densityAscension; factionDensityKernel | events/mutateEntities.js:410; generators/density/densityAscension.js:149; worldPulse/factionDensityKernel.js:123 | `faction.` + KS_ | Y/Y/Y (a minted, stored id) |
| case-only identity compares | causalState.js:685, rulingPower.js:442/:548, timeProgression.js:298, factionProfile.js:266, applyWorldPulseFactionRoster.js:45, applyWorldPulseOccupationAuthority.js:140, beliefMap.js:896, WorkbenchFactionRename.jsx:53, WorkbenchProseEditor.jsx:64, narrativeText.js:149 | lower case | Y/N/N |

## The rules that put a power in ONE key space with PEOPLE

| rule | where | what | the door |
|---|---|---|---|
| `collectEntityNameRefs` (VERIFIED) | supabase/functions/generate-narrative/entityRefWrapper.ts:83 | ONE lower-cased `seenNames` set over people, then powers, then neighbours: a power named as a person in any case gets no token | refuses a person's full name in another case (124e-17 (2)) |
| factionRoles NPC id; castPowers `mintIdOf` (VERIFIED birth-only) | generators/factionRoles.js:248; generators/people/castPowers.js:279 | a person's id minted from the power's name | birth only: never read after a rename |

Houses: no rule found that puts a house's name in a power's key space (`factionOwnerKey` and `institutionOwnerKey` are prefixed
apart). Exact-string compares on raw names: about 54 sites (not listed).

UNCERTAIN (reported by the sweep, not read here): the world pulse's NPC ids and faction ids share the `${sid}:<SP>` shape in
separate maps (reframeKernel, conflictTags and beliefMap subjects not audited); dependencyEngine.js:143's lower-cased index of
custom content; neighbourFactions.js:96/:134 use a raw `faction.${label}` as a trace id.
