# FIRST SCREENS READ 1: STATE

Seat: FIRST SCREENS READ 1, a reader by execution of the nineteenth chair. Branch `lane/first-screens-read-2026-12-14`,
made at `efa3ccd37ad7007459cbb81c8206b34dd8088e33` (the joined tree after the last plain lane's merge). Start file
`docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-SCREENS-READ-1.txt` on the record at `8d16cbe78093`, sha256
matched. This seat writes only under `docs/chair/2026-12-13/nineteenth/first-screens/` and changes no product file and
no test.

## UNIT 1: THE BUILD SERVED AND THE SMOKE CASE (09:43 UTC on 2026-12-14)

- `npm ci`: exit 0.
- `npm run build` (prebuild sitemap, vite build, postbuild prerender): exit 0; vite built in 58.29s; prerender wrote
  311 static route documents. Only the chunk size advisory prints; no error.
- `node --max-old-space-size=6144 scripts/boot-smoke.mjs --dist dist`, through `scripts/gate-tail.sh`: exit 0. 620
  chunks, 9555 static chunk edges, stage 2 620/620 chunks initialised, stage 3 shell mounted (18552 B under #root).
  "PASS: the built bundle boots."
- Served by `vite preview` on 127.0.0.1:4173: `/` answers 200; an unknown address answers 200 (the app's own fallback).
- No key set: the build carries no hosted address or key (no `.env` read for production; only `.env.example` and
  `.env.e2e` exist). The walk's browser aborts every request that leaves 127.0.0.1 and logs it.

## THE TABLE

(units 2 to 5 fill it)

## RESUME PLAN

A successor on another account starts alone: fetch this branch; `npm ci`; `npm run build`; `npx vite preview --port
4173 --strictPort --host 127.0.0.1`; walk with Playwright's chromium (require('playwright'), launch with no options),
every request off 127.0.0.1 aborted. The walk's steps are the start file's 1 to 7. Units done: 1. Next: unit 2 (steps 1
and 2 of the walk, desk 1440x900 and phone 390x844).
