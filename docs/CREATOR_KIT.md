# Creator Kit

The manifest of shareable assets for launch, press, and community: what each asset
is, where it comes from, and how to reproduce it. The organizing law is
**provenance**: every asset here traces to a committed source (a seed, a brand file,
a config value), so nothing in the kit is a fabrication and everything regenerates
the same way twice.

> **What this is not.** This is a manifest, not the assets themselves. It names the
> assets and their sources so they can be produced on demand and stay honest. Binary
> media (screenshots, clips) are produced from these sources and stored outside the
> repo.

---

## 1. Curated seeds (the flagship asset)

A seed builds the same settlement again, as long as the forge has not changed. That makes a
**curated seed** the most honest thing to show: the settlement in the screenshot is one the
site keeps in its own set and can build again.

- **What it is.** A short, vetted list of settlement configs (seed + size + culture +
  a note on what makes the result dramatic: a slave-revolt town on shut gates, a
  fortified river town with three claimant factions, a plague-struck temple city).
- **Where it comes from.** The deterministic generator. Same seed, same choices, same version of the forge: same settlement.
- **Source of truth.** Curate them into `src/data/sampleSettlements.js` (the existing
  committed showcase set) or a sibling `src/data/*.js`, so the kit's seeds are the same
  ones the app can render. Do not invent seeds for a screenshot that the app cannot
  reproduce.
- **Status.** The list is still to be chosen from real settlements. No entry is ever made up.

## 2. Screenshots

- **What.** A page of a dossier, the Forge page with its choices, a page that changes a settlement with "What changes", the
  Library, the Gallery. Each from a **curated seed**, so that the site can build the same picture again. Nothing that is
  under development.
- **Where from.** Taken by hand from the running site, 1440 px wide for a desk and 820 px for a tablet.
- **Stored.** Outside the repository.
- **Honesty.** A screenshot shows a real settlement. No page that does not exist, no number typed over the picture. Prices
  and limits come from `src/config/pricing.js` and `src/config/tierFacts.js`, never typed by hand.

## 3. Clips

- **What.** Short films of the site being used: a settlement being forged, a choice made and its consequences read.
- **Where from.** Recorded from the running site with a curated seed.
- **Status.** None is made yet.

## 4. Brand marks

- **What.** The wax seal, the plaque (seal and name together), the icons, the card of a link to the site.
- **Where they are, how large, on what ground and what is never done with them:** section 1 of
  [`BRAND_AND_STYLE.md`](BRAND_AND_STYLE.md). Section 9 has the cards.
- **Where from.** One script makes them all, `scripts/derive-brand-marks.mjs`: the seal and the icons out of
  `public/brand/seal-hot-wax.png`, the plaque out of `public/brand/arrow/arrow-strip.webp`, and the card out of the
  hot wax seal, the site's paper and `public/backgrounds/realm-table.jpg`. Nobody redraws them by hand.
- **For the press.** `public/brand/seal.png` (the seal, clear ground), `public/brand/plaque.png` (seal and name) and
  `public/og-craft.png` (the card, 1200 by 630). The seal carries no letters.
- **The drawn device** of ring and roofline belongs to the printed dossier
  (`src/pdf/primitives/HouseDeviceSeal.jsx`). It is not a mark for the press.

## 5. Words

- **What.** The positioning one-liners, the identity paragraph, the covenants.
- **Where from.** `docs/VISION_IDEALIZED_FINAL_PRODUCT.md` (the identity and covenants)
  and part two of `docs/BRAND_AND_STYLE.md` (how it is said). Any price or cap in a blurb is quoted
  from config, never typed: single dossier and tier prices from `src/config/pricing.js`,
  the Founder cap from `src/lib/founderSeats.js` (`FOUNDER_SEAT_CAP`).

---

## The public roadmap (the paired R-30 surface)

The kit's forward-looking claims and the public roadmap read from the **same single
source**: `src/data/roadmapLedger.js`. The page at `/roadmap`
(`src/components/howto/RoadmapPage.jsx`) renders exactly that ledger and nothing else,
so the roadmap can never promise a direction the ledger does not carry. When the kit
describes what is coming, it cites the ledger rather than a separate list, so the two
never drift.

## Provenance checklist (before publishing any asset)

- [ ] The asset traces to a committed source named above (a seed, a brand file, a
      config value, a ledger entry).
- [ ] Every price / cap / count in it comes from config, not a typed number.
- [ ] A screenshot or clip is a real generation, reproducible from its seed.
- [ ] Forward-looking claims match a `roadmapLedger.js` entry and its honest status.
- [ ] No fabricated names or numbers anywhere (the claims-parity law).

## See also
- `src/data/roadmapLedger.js`: the single source for the public roadmap + kit's future claims.
- `docs/VISION_IDEALIZED_FINAL_PRODUCT.md`: the identity, covenants, and positioning.
- `docs/BRAND_AND_STYLE.md`: how the site looks, the marks, and the voice that every word in the kit must match.
