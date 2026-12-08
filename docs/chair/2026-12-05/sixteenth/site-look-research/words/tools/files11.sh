#!/bin/sh
# SITE-WORDS 11: prints the site files searched (run from the repository root; append Create's three form files, see STATE-11.md).
# the site's files outside the dossier side (MEASURES.md's split), plus src outside components that can print
cd "$(git rev-parse --show-toplevel)"
git ls-files src | grep -E '\.(jsx?|tsx?)$' | grep -v -E '^src/(engine|generators|kernel|workers|pdf|foundry)/' \
 | grep -v -E '^src/components/(dossier|settlement|settlementDetail|new|edit|interior|tableLedger|townMap|session|map|region|auspice|temperament)/' \
 | grep -v -E '^src/components/(OutputContainer|SettlementDetail|TableView|TonightSheet|ChroniclePanel|InstitutionalGrid|TradeDynamicsPanel|ServicesTogglePanel|MapOverlay|InterviewPanel|AiAnalystPanel|UndoHistoryPanel|StaleNarrativeModal|ProseParagraph|ControlsStrip|PipelineRail|BuyThisDossier|EntityPicker|ConfigurationPanel|WorldMap)\.jsx$' \
 | grep -v -E '\.test\.|__tests__'
