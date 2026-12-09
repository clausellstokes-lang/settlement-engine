#!/bin/sh
# the plants, one at a time, in ../jrc-plant
T=/home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/join-reds-check/tools
W=/home/user/jrc-plant
echo "### P-F3 $(date -u +%H:%M:%SZ)"
sh $T/plant.sh $W 083a58869c src/domain/display/institutionDescShown.js '$a import "./churchWordCultures.js"; export const __plantA = (s) => s === "Temple";\nexport const fromTemple = (s) => s === "temple";' tests/domain/governmentNameClassifiers127.test.js
echo "### P-PIN3 $(date -u +%H:%M:%SZ)"
sh $T/plant.sh $W 083a58869c src/domain/foodways.js '$a export const __plantB = (library) => library?.factions;' tests/domain/customContentTierGates.test.js
echo "### P-ED $(date -u +%H:%M:%SZ)"
sh $T/plant.sh $W 083a58869c tests/domain/editDeclarations.test.js 's|^beforeAll(() => {$|beforeAll(async () => { await new Promise((r) => setTimeout(r, 31000));|' tests/domain/editDeclarations.test.js
echo "### P-SILENT $(date -u +%H:%M:%SZ)"
sh $T/plant.sh $W 5d8f21c642 src/domain/display/printedFigures.js "46s/ || !Number.isFinite(w)//" tests/components/silentFamilyRenders.test.jsx
echo "### P-LANDING $(date -u +%H:%M:%SZ)"
sh $T/plant.sh $W 5d8f21c642 src/store/settlementContentRuntime.js 's|^        environment: vanilla.environment,$|        environment: null,|' tests/build/landingFixtureForgeRoad.test.js
echo "### P-OBSERVED $(date -u +%H:%M:%SZ)"
sh $T/plant.sh $W 5d8f21c642 src/store/settlementContentRuntime.js 's|^  if (!customContentMayDraw() \&\& enabled) {$|  if (!customContentMayDraw() \&\& state.config?.useCustomContent !== false) {|' tests/lint/observedShapeReaders.walker.test.js
echo "PLANTS EXIT 0 $(date -u +%H:%M:%SZ)"
