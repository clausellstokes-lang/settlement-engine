#!/bin/sh
# pins.sh: SITE-PAGE CREATE M1, table (d). Every test and e2e file that names each of Create's files.
# RUN from the repository root: sh docs/chair/2026-12-08/seventeenth/site-pages/create/tools/pins.sh
for f in GenerateWizard LayeredConfigurationPanel 'ConfigurationPanel\.jsx' CharacterPresetCard ChangeModeBar WizardEmptyState HomeHero FoundingWorlds ModeSelector HelpPopover; do
  echo "== $f"; grep -rlE "$f" tests e2e scripts 2>/dev/null | sort
done
