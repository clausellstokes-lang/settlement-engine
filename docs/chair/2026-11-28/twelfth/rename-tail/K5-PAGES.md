# K5 PAGES: THE TOWNS WHOSE PAGES GAIN LINES (RENAME-TAIL; written 03:34 UTC on 2026-11-29)

Trees: d41511438's source (base) and this branch at a54170b8c's K5 cure (cure), each bundled by the page harness
(`tools/k5-harness.jsx`, run by `rboot-plain.mjs`: the owner's page and the shared page, every view, the PDF's print prose).
Corpora: plan-C and plan-V, 900 births each. The diff is per view, by line: `tools/analyze-k5.mjs`; the prints are
`results/k5-pages-C.txt` and `results/k5-pages-V.txt`. CONFIRMED by execution.

| measure | C (900) | V (900) |
|---|---|---|
| born records moved (sha1, base against cure) | 0 | 0 |
| towns rendered (those whose pages the harness lit) | 129 | 129 |
| towns whose own name opens on a non-ASCII capital | 8 | 9 |
| towns whose pages move | 8: every one of those 8, and no other | 9: every one of those 9, and no other |
| lines gained | 227 | 258 |
| lines lost | 36 | 54 |
| by view, gained (owner / share) | Power 54/54, print prose 53, History 16/16, Overview 9/9, Economics 8/8 | print prose 63, Power 60/55, History 18/18, Overview 12/12, Economics 9/9, Outlook 1/1 |

WHAT MOVES: on those towns the fills that refused the name (`/^[A-Z]/`) now print it. A lost line is the unnamed fallback
the refusal left: "Debts run up in one house here are collected in another ...", "Above everything else, this is what the
village is living through now."; and the ruler's coup chip ("Contested"), which `PowerStrata.jsx :: ThePowers` shows only where the
DS-POW-4 coup-risk sentence does not speak (`showCoupChip`, RULINGS-T2 T2-18): the sentence now prints on these towns, so the chip
yields, as it does on an ASCII-named town (`PowerTab.jsx:404`: `showCoupChip={!coupRiskSpoken}`; the record's `contenderCount` did not move, 0 records moved).
An ASCII-named town moves nowhere on either corpus.
