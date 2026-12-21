# M-INC tables (INCOME SHARES 1)

Corpus: 1800 towns by the seeds c24-<size>-<n> (thorp 300, hamlet 300, village 300, town 300, city 300, metropolis 300), and 1200 same-seed towns with a crisis or an isolated route forced. Settings: the prototype's table.

## (b) Every line written on the corpus, towns per size that carry it
| Line | Kind | thorp | hamlet | village | town | city | metropolis |
|---|---|---|---|---|---|---|---|
| Agricultural Rents | no house (R6) | 22 | 44 | 13 | 0 | 0 | 0 |
| Apothecary & Alchemy | houses | 0 | 0 | 22 | 119 | 273 | 300 |
| Arcane Industry | houses | 0 | 0 | 0 | 0 | 33 | 279 |
| Banking Fees | houses | 0 | 0 | 0 | 27 | 258 | 0 |
| Black Market Revenue | criminal (held) | 0 | 2 | 9 | 19 | 4 | 0 |
| Building Stone Sales | goods (chain) | 0 | 0 | 0 | 0 | 0 | 1 |
| Church Tithes | houses | 0 | 0 | 42 | 31 | 27 | 25 |
| Coal Sales | goods (chain) | 57 | 47 | 54 | 46 | 5 | 0 |
| Court Fees & Fines | houses | 0 | 0 | 0 | 131 | 300 | 300 |
| Criminal Syndicate Revenue | criminal (held) | 0 | 0 | 0 | 0 | 13 | 42 |
| Financial Services | houses | 0 | 0 | 0 | 0 | 0 | 295 |
| Gate Tolls | houses | 0 | 0 | 0 | 272 | 300 | 0 |
| Grain Sales | goods (chain) | 0 | 0 | 0 | 181 | 201 | 157 |
| Guild Fees | houses | 0 | 0 | 0 | 300 | 300 | 0 |
| Guild Licensing | houses | 0 | 0 | 0 | 0 | 0 | 300 |
| Harvest | no house (R6) | 278 | 256 | 287 | 0 | 0 | 0 |
| Herbalist & Apothecary | houses | 0 | 0 | 36 | 63 | 10 | 0 |
| Iron & Metalwork | goods (chain) | 0 | 64 | 64 | 111 | 267 | 276 |
| Local Trades | houses | 0 | 21 | 9 | 0 | 0 | 0 |
| Market Taxes | houses | 0 | 0 | 75 | 297 | 298 | 297 |
| Pilgrim Trade | houses | 0 | 0 | 0 | 1 | 0 | 0 |
| Property Rents | no house (R6) | 0 | 0 | 0 | 300 | 300 | 300 |
| Shadow Economy (untaxed) | criminal (held) | 0 | 0 | 0 | 2 | 16 | 0 |
| Smuggling Network Revenue | criminal (held) | 0 | 0 | 0 | 4 | 21 | 13 |
| Spellcasting Services | houses | 0 | 0 | 0 | 30 | 228 | 275 |
| Stone Quarrying | goods (chain) | 0 | 18 | 12 | 20 | 51 | 55 |
| Thieves' Guild Revenue | criminal (held) | 0 | 0 | 0 | 0 | 0 | 4 |
| Timber Trade | goods (chain) | 0 | 0 | 23 | 38 | 88 | 70 |
| Wool & Textile Trade | goods (chain) | 0 | 0 | 16 | 164 | 289 | 300 |

## (c) The pool: live houses that make a line (least, middle, most), their sizes against the town, how far they work, and the pool under the curve
| Line | Size | Towns | Houses least/middle/most | Houses below/fit/above | Working full/half/none | Towns with no matching house | Middle pool |
|---|---|---|---|---|---|---|---|
| Market Taxes | village | 75 | 1/1/1 | 0/75/0 | 75/0/0 | 0 | 1 |
| Market Taxes | town | 297 | 2/2/3 | 0/706/0 | 689/17/0 | 0 | 1.14 |
| Market Taxes | city | 298 | 2/3/3 | 0/862/0 | 848/11/3 | 0 | 1.22 |
| Market Taxes | metropolis | 297 | 3/3/3 | 0/891/0 | 874/13/4 | 0 | 1.22 |
| Guild Licensing | metropolis | 300 | 2/2/2 | 0/600/0 | 595/3/2 | 0 | 1.14 |
| Guild Fees | town | 300 | 1/4/7 | 0/1086/0 | 1082/3/1 | 0 | 1.28 |
| Guild Fees | city | 300 | 1/8/10 | 0/2147/0 | 2144/3/0 | 0 | 1.4 |
| Financial Services | metropolis | 295 | 1/1/1 | 0/295/0 | 290/5/0 | 0 | 1 |
| Banking Fees | town | 27 | 1/1/1 | 0/27/0 | 27/0/0 | 0 | 1 |
| Banking Fees | city | 258 | 1/1/1 | 0/258/0 | 256/2/0 | 0 | 1 |
| Court Fees & Fines | town | 131 | 1/1/1 | 0/131/0 | 131/0/0 | 0 | 1 |
| Court Fees & Fines | city | 300 | 2/2/2 | 0/600/0 | 600/0/0 | 0 | 1.14 |
| Court Fees & Fines | metropolis | 300 | 2/2/2 | 0/600/0 | 600/0/0 | 0 | 1.14 |
| Gate Tolls | town | 272 | 1/1/2 | 0/287/0 | 287/0/0 | 0 | 1 |
| Gate Tolls | city | 300 | 1/1/1 | 0/300/0 | 300/0/0 | 0 | 1 |
| Church Tithes | village | 42 | 2/2/2 | 0/84/0 | 84/0/0 | 0 | 1.14 |
| Church Tithes | town | 31 | 1/1/2 | 0/37/0 | 37/0/0 | 0 | 1 |
| Church Tithes | city | 27 | 1/1/2 | 0/30/0 | 30/0/0 | 0 | 1 |
| Church Tithes | metropolis | 25 | 2/2/2 | 0/50/0 | 43/3/4 | 0 | 1.14 |
| Pilgrim Trade | town | 1 | 1/1/1 | 0/1/0 | 1/0/0 | 0 | 1 |
| Herbalist & Apothecary | village | 36 | 1/1/1 | 0/36/0 | 36/0/0 | 0 | 1 |
| Herbalist & Apothecary | town | 63 | 1/1/1 | 0/63/0 | 63/0/0 | 0 | 1 |
| Herbalist & Apothecary | city | 10 | 1/1/1 | 0/10/0 | 10/0/0 | 0 | 1 |
| Apothecary & Alchemy | village | 22 | 1/1/1 | 0/22/0 | 22/0/0 | 0 | 1 |
| Apothecary & Alchemy | town | 119 | 1/1/2 | 0/149/0 | 149/0/0 | 0 | 1 |
| Apothecary & Alchemy | city | 273 | 1/2/2 | 0/451/0 | 451/0/0 | 0 | 1.14 |
| Apothecary & Alchemy | metropolis | 300 | 1/1/2 | 0/317/0 | 317/0/0 | 0 | 1 |
| Spellcasting Services | town | 30 | 1/1/1 | 0/30/0 | 29/1/0 | 0 | 1 |
| Spellcasting Services | city | 228 | 1/1/1 | 0/228/0 | 224/4/0 | 0 | 1 |
| Spellcasting Services | metropolis | 275 | 1/1/1 | 0/275/0 | 270/5/0 | 0 | 1 |
| Arcane Industry | city | 33 | 1/1/1 | 0/33/0 | 33/0/0 | 0 | 1 |
| Arcane Industry | metropolis | 279 | 1/2/2 | 0/542/0 | 531/11/0 | 0 | 1.14 |
| Local Trades | hamlet | 21 | 1/1/1 | 0/21/0 | 21/0/0 | 0 | 1 |
| Local Trades | village | 9 | 1/1/1 | 0/9/0 | 9/0/0 | 0 | 1 |

## (d) The chain: goods lines by step, by size (raw / worked / whole / whole and sold; of them filled by import; no chain on the record)
| Line | Size | Towns | Raw | Worked | Whole | Whole, sold | Import link | No chain |
|---|---|---|---|---|---|---|---|---|
| Grain Sales | town | 181 | 3 | 11 | 4 | 71 | 11 | 92 |
| Grain Sales | city | 201 | 0 | 11 | 12 | 93 | 11 | 85 |
| Grain Sales | metropolis | 157 | 0 | 33 | 10 | 55 | 33 | 59 |
| Wool & Textile Trade | village | 16 | 0 | 1 | 0 | 5 | 1 | 10 |
| Wool & Textile Trade | town | 164 | 0 | 18 | 0 | 46 | 18 | 100 |
| Wool & Textile Trade | city | 289 | 0 | 36 | 2 | 81 | 36 | 170 |
| Wool & Textile Trade | metropolis | 300 | 0 | 94 | 4 | 63 | 94 | 139 |
| Iron & Metalwork | hamlet | 64 | 0 | 10 | 1 | 19 | 10 | 34 |
| Iron & Metalwork | village | 64 | 0 | 9 | 1 | 23 | 9 | 31 |
| Iron & Metalwork | town | 111 | 0 | 59 | 1 | 12 | 59 | 39 |
| Iron & Metalwork | city | 267 | 0 | 123 | 5 | 94 | 123 | 45 |
| Iron & Metalwork | metropolis | 276 | 0 | 162 | 2 | 76 | 162 | 36 |
| Coal Sales | thorp | 57 | 0 | 0 | 0 | 0 | 0 | 57 |
| Coal Sales | hamlet | 47 | 0 | 0 | 0 | 17 | 0 | 30 |
| Coal Sales | village | 54 | 0 | 2 | 0 | 21 | 2 | 31 |
| Coal Sales | town | 46 | 0 | 2 | 0 | 6 | 2 | 38 |
| Coal Sales | city | 5 | 0 | 0 | 0 | 2 | 0 | 3 |
| Timber Trade | village | 23 | 0 | 0 | 0 | 23 | 0 | 0 |
| Timber Trade | town | 38 | 25 | 0 | 0 | 13 | 0 | 0 |
| Timber Trade | city | 88 | 4 | 0 | 3 | 81 | 0 | 0 |
| Timber Trade | metropolis | 70 | 0 | 0 | 2 | 68 | 0 | 0 |
| Stone Quarrying | hamlet | 18 | 0 | 0 | 0 | 0 | 0 | 18 |
| Stone Quarrying | village | 12 | 0 | 0 | 0 | 12 | 0 | 0 |
| Stone Quarrying | town | 20 | 0 | 0 | 0 | 20 | 0 | 0 |
| Stone Quarrying | city | 51 | 0 | 0 | 1 | 50 | 0 | 0 |
| Stone Quarrying | metropolis | 55 | 0 | 0 | 3 | 52 | 0 | 0 |
| Building Stone Sales | metropolis | 1 | 0 | 0 | 0 | 1 | 0 | 0 |

## (e) Trade: what a record holds of what passes, by size (least/middle/most), and the factor it gives
| Size | Exports | Imports | Transit | Passing | Trade factor |
|---|---|---|---|---|---|
| thorp | 0/3/5 | 1/1/3 | 0/0/0 | 1/4/7 | 0.6/1/1.32 |
| hamlet | 0/5/10 | 2/2/5 | 0/0/0 | 3/7/13 | 0.65/1/1.36 |
| village | 0/5/12 | 2/4/8 | 0/0/0 | 4/9/16 | 0.67/1/1.33 |
| town | 0/9/15 | 7/11/15 | 0/0/0 | 8/19/27 | 0.65/1/1.19 |
| city | 1/16/20 | 9/12/15 | 0/0/0 | 13/28/35 | 0.68/1/1.12 |
| metropolis | 7/19/21 | 11/12/15 | 0/0/0 | 19/31/35 | 0.78/1/1.06 |

## (f) The power lean: for each line with houses, the standing of the power its houses back (towns)
| Line | Kind backed (towns) | Holds the seat | First without it | Suppressed | No lean |
|---|---|---|---|---|---|
| Apothecary & Alchemy | craft 471, arcane 243 | 0 | 0 | 0 | 714 |
| Arcane Industry | arcane 312 | 0 | 0 | 0 | 312 |
| Banking Fees | merchant 285 | 104 | 51 | 0 | 130 |
| Building Stone Sales | craft 1 | 0 | 0 | 0 | 1 |
| Church Tithes | religious 125 | 0 | 79 | 0 | 46 |
| Coal Sales | noble 13, craft 33, merchant 4 | 0 | 1 | 0 | 208 |
| Court Fees & Fines | government 731 | 731 | 0 | 0 | 0 |
| Financial Services | merchant 295 | 94 | 85 | 0 | 116 |
| Gate Tolls | government 572 | 572 | 0 | 0 | 0 |
| Grain Sales | craft 296, noble 4 | 0 | 0 | 0 | 539 |
| Guild Fees | craft 600 | 0 | 0 | 0 | 600 |
| Guild Licensing | craft 295, merchant 5 | 1 | 0 | 0 | 299 |
| Herbalist & Apothecary | craft 89, arcane 20 | 0 | 0 | 0 | 109 |
| Iron & Metalwork | merchant 52, craft 544, noble 1 | 11 | 8 | 0 | 763 |
| Local Trades | noble 16, merchant 14 | 0 | 1 | 0 | 29 |
| Market Taxes | merchant 967 | 274 | 347 | 0 | 346 |
| Pilgrim Trade | religious 1 | 0 | 1 | 0 | 0 |
| Spellcasting Services | arcane 533 | 0 | 0 | 0 | 533 |
| Stone Quarrying | merchant 30, craft 108 | 6 | 10 | 0 | 140 |
| Timber Trade | craft 190 | 0 | 0 | 0 | 219 |
| Wool & Textile Trade | craft 350 | 0 | 0 | 0 | 769 |

Marks a power row holds that might say it is put down (field=value: rows over the corpus):

- legitimacyCrisis=true: 319
- captureState=equilibrium: 133
- captureState=corrupted: 31
- captureState=capture: 1

The lean's largest move of one line's share over the corpus, before the sharer: 1.42 points; as printed, after the sharer's own rounding (its remainder to the largest lawful row, unchanged): 4 points (bound 3).

## (g) What moves: each line's share today and under the prototype, by size (least/middle/most; the middle town's change)
| Line | Size | Towns | Today | Prototype | Middle change |
|---|---|---|---|---|---|
| Agricultural Rents | thorp | 22 | 89/100/100 | 89/100/100 | 0 |
| Agricultural Rents | hamlet | 44 | 82/100/100 | 85/100/100 | 0 |
| Agricultural Rents | village | 13 | 60/86/100 | 57/84/100 | -2 |
| Apothecary & Alchemy | village | 22 | 4/5/6 | 3/5/6 | 0 |
| Apothecary & Alchemy | town | 119 | 3/5/6 | 3/4/6 | 0 |
| Apothecary & Alchemy | city | 273 | 2/3/4 | 2/3/4 | 0 |
| Apothecary & Alchemy | metropolis | 300 | 2/3/3 | 2/3/4 | 0 |
| Arcane Industry | city | 33 | 5/6/7 | 4/5/6 | -1 |
| Arcane Industry | metropolis | 279 | 2/6/7 | 2/6/7 | 0 |
| Banking Fees | town | 27 | 12/14/18 | 11/13/17 | -1 |
| Banking Fees | city | 258 | 5/10/12 | 4/8/12 | -1 |
| Black Market Revenue | village | 9 | 11/11/12 | 11/11/12 | 0 |
| Black Market Revenue | town | 19 | 12/18/25 | 12/18/25 | 0 |
| Church Tithes | village | 42 | 10/14/18 | 11/16/20 | 2 |
| Church Tithes | town | 31 | 10/14/18 | 9/14/19 | 0 |
| Church Tithes | city | 27 | 5/8/10 | 5/7/10 | -1 |
| Church Tithes | metropolis | 25 | 4/7/7 | 5/7/7 | 0 |
| Coal Sales | thorp | 57 | 11/11/11 | 11/11/11 | 0 |
| Coal Sales | hamlet | 47 | 10/11/11 | 11/11/14 | 0 |
| Coal Sales | village | 54 | 7/11/11 | 7/11/14 | 0 |
| Coal Sales | town | 46 | 6/9/12 | 5/9/12 | -1 |
| Coal Sales | city | 5 | 5/6/7 | 5/5/6 | -1 |
| Court Fees & Fines | town | 131 | 8/11/17 | 7/10/18 | -1 |
| Court Fees & Fines | city | 300 | 4/7/9 | 5/7/11 | 0 |
| Court Fees & Fines | metropolis | 300 | 4/6/7 | 4/6/8 | 0 |
| Criminal Syndicate Revenue | city | 13 | 11/14/33 | 11/14/33 | 0 |
| Criminal Syndicate Revenue | metropolis | 42 | 11/22/46 | 11/22/46 | 0 |
| Financial Services | metropolis | 295 | 5/13/15 | 5/12/14 | -1 |
| Gate Tolls | town | 272 | 8/12/17 | 4/11/16 | -1 |
| Gate Tolls | city | 300 | 4/7/9 | 2/6/8 | -1 |
| Grain Sales | town | 181 | 5/7/9 | 3/7/13 | 0 |
| Grain Sales | city | 201 | 3/4/5 | 2/4/7 | 0 |
| Grain Sales | metropolis | 157 | 2/4/4 | 2/3/6 | 0 |
| Guild Fees | town | 300 | 14/22/36 | 16/24/40 | 2 |
| Guild Fees | city | 300 | 8/13/17 | 10/15/21 | 2 |
| Guild Licensing | metropolis | 300 | 12/17/19 | 11/17/20 | 0 |
| Harvest | thorp | 278 | 89/100/100 | 89/100/100 | 0 |
| Harvest | hamlet | 256 | 78/100/100 | 77/100/100 | 0 |
| Harvest | village | 287 | 52/89/100 | 56/87/100 | 0 |
| Herbalist & Apothecary | village | 36 | 3/5/6 | 4/5/6 | 0 |
| Herbalist & Apothecary | town | 63 | 4/5/7 | 3/4/6 | 0 |
| Herbalist & Apothecary | city | 10 | 2/3/3 | 2/3/3 | 0 |
| Iron & Metalwork | hamlet | 64 | 10/11/11 | 7/11/14 | 0 |
| Iron & Metalwork | village | 64 | 6/10/11 | 5/11/14 | 0 |
| Iron & Metalwork | town | 111 | 6/9/13 | 4/7/13 | -2 |
| Iron & Metalwork | city | 267 | 3/6/7 | 2/5/8 | -1 |
| Iron & Metalwork | metropolis | 276 | 3/5/6 | 2/4/7 | -1 |
| Local Trades | hamlet | 21 | 13/13/13 | 13/13/14 | 0 |
| Local Trades | village | 9 | 13/13/13 | 13/13/13 | 0 |
| Market Taxes | village | 75 | 18/23/25 | 4/25/32 | 2 |
| Market Taxes | town | 297 | 13/26/44 | 13/29/43 | 2 |
| Market Taxes | city | 298 | 15/30/42 | 6/33/42 | 2 |
| Market Taxes | metropolis | 297 | 11/26/32 | 7/30/35 | 3 |
| Property Rents | town | 300 | 8/12/20 | 7/11/18 | -1 |
| Property Rents | city | 300 | 6/10/13 | 5/8/12 | -1 |
| Property Rents | metropolis | 300 | 7/11/12 | 6/9/11 | -1 |
| Shadow Economy (untaxed) | city | 16 | 20/24/34 | 20/24/34 | 0 |
| Smuggling Network Revenue | city | 21 | 11/20/42 | 11/20/42 | 0 |
| Smuggling Network Revenue | metropolis | 13 | 11/20/48 | 11/20/48 | 0 |
| Spellcasting Services | town | 30 | 3/7/9 | 2/6/8 | -1 |
| Spellcasting Services | city | 228 | 2/4/5 | 2/4/5 | -1 |
| Spellcasting Services | metropolis | 275 | 2/4/5 | 2/4/4 | 0 |
| Stone Quarrying | hamlet | 18 | 8/8/8 | 7/8/8 | 0 |
| Stone Quarrying | village | 12 | 6/8/8 | 7/9/11 | 1 |
| Stone Quarrying | town | 20 | 5/7/9 | 6/8/11 | 1 |
| Stone Quarrying | city | 51 | 3/4/5 | 3/5/6 | 1 |
| Stone Quarrying | metropolis | 55 | 2/4/4 | 3/4/5 | 1 |
| Timber Trade | village | 23 | 7/9/10 | 8/11/14 | 2 |
| Timber Trade | town | 38 | 6/8/10 | 3/4/10 | -4 |
| Timber Trade | city | 88 | 3/5/6 | 3/5/6 | 0 |
| Timber Trade | metropolis | 70 | 3/4/5 | 3/4/5 | 0 |
| Wool & Textile Trade | village | 16 | 7/9/11 | 6/9/14 | 0 |
| Wool & Textile Trade | town | 164 | 6/9/13 | 5/8/14 | -1 |
| Wool & Textile Trade | city | 289 | 3/6/7 | 3/5/9 | -1 |
| Wool & Textile Trade | metropolis | 300 | 3/5/6 | 3/4/7 | -1 |

Per size: towns; the largest line changes; a line gained; a line lost; the criminal share equal; the rows make 100; the tithes-and-rents line's first place flips (its sentence, reader 1); a line at 20 or more appears or goes (the complexity label, reader 2); a line at half or more appears or goes (reader 2).

| Size | Towns | Largest changes | Gains | Loses | Criminal equal | Make 100 | Tithes first flips | 20+ flips | 50+ flips |
|---|---|---|---|---|---|---|---|---|---|
| thorp | 300 | 0 | 0 | 0 | 300 | 300 | 0 | 0 | 0 |
| hamlet | 300 | 0 | 0 | 0 | 300 | 300 | 0 | 0 | 0 |
| village | 300 | 0 | 0 | 0 | 300 | 300 | 0 | 0 | 0 |
| town | 300 | 15 | 0 | 0 | 300 | 300 | 0 | 8 | 0 |
| city | 300 | 4 | 0 | 0 | 300 | 300 | 0 | 1 | 0 |
| metropolis | 300 | 3 | 0 | 0 | 300 | 300 | 0 | 0 | 0 |

The same-seed pairs: each forced town against its base town (the share of each trade line, middle, before and after), and the summary.

| Forced | Towns | Largest changes | Gains | Loses | Trade lines, base town today (middle) | Forced town today | Forced town, prototype |
|---|---|---|---|---|---|---|---|
| siege | 300 | 24 | 0 | 6 | 24 | 0 | 0 |
| plague | 300 | 23 | 0 | 0 | 24 | 12 | 14 |
| occupied | 300 | 7 | 0 | 0 | 24 | 15 | 15 |
| isolated | 300 | 6 | 0 | 0 | 24 | 0 | 0 |

## (h) The rule of weight's income part today

Towns where the stored shares stand more than one point from the shares of the stored weights (the rule of weight moved a line), or carry a line of an institution's own: 20 of 1800 ({"town":10,"city":3,"metropolis":7}); the largest move: 13 points.

