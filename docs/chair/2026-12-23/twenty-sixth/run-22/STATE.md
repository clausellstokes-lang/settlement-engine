# RUN 22: STATE (2026-12-23)

Lane: lane/run-22-2026-12-23, cut at f86e58faee.

## REPORT

- At work. The report is written at the end.

## FINDINGS

F1. A famine that took the herds, and the exports still list the herds. CURED, page only.
- Seed: rr3-hamlet-famine-rand-0 (Hieraakroterion). Its two herd cards print "Supply disrupted. Scarce in the famine." and its text says "With the herds gone", and Exports printed Live sheep, Livestock and Raw wool.
- Where: src/domain/display/tradeListDisplay.js, rawCardStoppedByCrisis and landFailed. They read the table FOOD_SOURCE_GROUND (src/domain/facts/tradeAtWork.js:450), which names the grazing land alone. The forge counts the alpine pasture as the same food (src/generators/foodLand.js:150).
- Cure: the exports read the alpine pasture as failed with the grazing land. No forge reads that file.
- FOR THE CHAIR beside it: the shared table itself still lacks the alpine pasture, and so does its copy (src/domain/facts/needNotBroughtIn.js:225). Both are read by a forge, so they are left.
