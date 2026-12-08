# HUES: what each hue is used to mean (REBUILD-GUARD 5, part 2 of the census)

Written by `tools/census.mjs hues` from run `../../../tmp/claude-0/s/657127681777/scratchpad/runA` and trace `../../../tmp/claude-0/s/657127681777/scratchpad/trace`. Do not edit by hand above the line "NOTES". The rule: `STATE.md` (this seat's reading of `../rebuild-census/STATE.md` part 2, with the chair's ruling). A USE is one colour on one element in one role (a run's text; each border side; a fill; and, the two additions the chair may strike, a gradient's stops and an svg shape's fill or stroke). Families by the token's name, else by OKLCH hue. THE ONE MEANING (item 7): gold, the main action; reds (oxblood), structure or danger; slate, the AI register; purple, paid or launch; green, success. Left out: `create-made`, `moment-card`, `stale-deploy`, `public-frame`, `party-link`, `gallery-report`, `admin-refusal` (the dossier, a shared settlement, Admin; as part 1).

## (c) BY SOURCE: every use of a ruled hue whose meaning by the rule is not that hue's one meaning (1440)

From the trace (dev servers, the same pages and states, 1440 only). 3521 such uses on 67 pages, at 208 source sites; untraced: 4. Each row: where the colour is set (`inline`: the line of the property in the element's style, or the element's line when it comes through a style object; a CSS rule by its sheet and line; `currentColor`: a border that takes the text colour), the family, today's token or literal, the meanings the rule gives it, the role, the count, the pages. A source in the dossier's own directories is marked and is outside the count's pages by construction (it prints here inside a page that is counted).

| # | where the colour is set | family | token or literal | meaning by the rule | role | uses | pages |
|---|---|---|---|---|---|---|---|
| 1 | src/components/primitives/Button.jsx:190 `border: `1px solid ${v.border}`,` | gold 864, reds 32, slate 4 | legacy.BORDER_STRONG 528, color['gold-500'] 232, #a0762a/0.50 104 | control 804, tier 40, main 32, ai 8 | border 900 | 900 | about, account-ai, account-data, account-menu, account-messages and 40 more |
| 2 | src/components/compendium/primitives.jsx:18 `background:`${color}18`, padding:'1px 6px', letterSpacing:'0.05em', textTransform:'upperca` | gold 257, purple 101, reds 18 | #c9a24c/0.09 169, #7a5a1a/0.09 88, #3a1a7a/0.09 71 | decoration 388 | fill 388 | 388 | compendium-entry, compendium-institutions, compendium-operations, compendium-powers |
| 3 | src/components/compendium/CompendiumDashboard.jsx:159 `color:GOLD_TXT, textDecoration:'underline', textUnderlineOffset:2 }}>{e.term}</span>` | gold 227 | color['gold-800'] 227 | control 206, danger 8, success 5, tier 5 | text 227 | 227 | compendium-a-z |
| 4 | src/components/AccountMenu.jsx:307 (element; through a style object, `rgb(106, 81, 31)`) | gold 192 | color['gold-800'] 192 | control 192 | border 192 | 192 | about, auth-modal, bounty, checkout-success, compendium-a-z and 43 more |
| 5 | src/components/compendium/primitives.jsx:18 (element; through a style object, `rgb(201, 162, 76)`) | gold 169 | color['gold-500'] 169 | structure 169 | text 169 | 169 | compendium-institutions |
| 6 | src/components/compendium/primitives.jsx:18 (element; through a style object, `rgb(122, 90, 26)`) | gold 88 | swatch['#7A5A1A'] 88 | structure 88 | text 88 | 88 | compendium-entry, compendium-institutions, compendium-powers |
| 7 | src/components/compendium/primitives.jsx:70 `color:accent, minWidth:104, flexShrink:0 }}>{l.name}</span>` | gold 64, purple 20 | color['gold-500'] 64, swatch['#4A1A4A'] 20 | unclassed 83, danger 1 | text 84 | 84 | compendium-economy, compendium-entry, compendium-magic-and-religion, compendium-powers, compendium-stress |
| 8 | src/components/AccountMenu.jsx:307 (element; through a style object, `rgb(74, 122, 58)`) | green 76 | color['green-600'] 76 | tier 76 | border 76 | 76 | account-ai, account-data, account-menu, account-messages, account-preferences and 14 more |
| 9 | src/components/compendium/primitives.jsx:18 (element; through a style object, `rgb(58, 26, 122)`) | purple 71 | swatch['#3A1A7A'] 71 | structure 71 | text 71 | 71 | compendium-entry, compendium-institutions, compendium-operations, compendium-powers |
| 10 | src/App.jsx:837 `borderTop: '1px solid rgba(160,118,42,0.25)',` | gold 67 | #a0762a/0.25 67 | structure 67 | border 67 | 67 | about, account-ai, account-data, account-menu, account-messages and 62 more |
| 11 | src/styles/a11y.css:112 `.sf-btn` | gold 58, reds 8, slate 1 | color['gold-500'] 48, color['gold-100'] 10, color['red-100'] 8 | control 58, main 8, ai 1 | fill 67 | 67 | account-ai, account-data, account-menu, account-messages, account-preferences and 22 more |
| 12 | src/components/primitives/Button.jsx:170 (element; through a style object, `linear-gradient(100deg, rgb(217, 181, 102) 0%, rgb(243, 231, 198) 45%, rgb(217, 181, 102) 62%, rgb(217, 181, 102) 100%), linear-gradient(rgb(60, 51, 101) 0%, rgb(43, 33, 88) 42%, rgb(28, 21, 64) 100%)`) | gold 52 | color['gold-400'] 39, color['gold-100'] 13 | paid 52 | gradient 52 | 52 | account-menu, account-subscription, library-empty, library, pricing and 1 more |
| 13 | src/components/auth/authUI.jsx:155 `border: `1px solid ${BORDER_STRONG}`,` | gold 48 | legacy.BORDER_STRONG 48 | control 48 | border 48 | 48 | auth-modal, register, reset-password, set-new-password, signin-next and 1 more |
| 14 | src/components/compendium/RegistryHubs.jsx:113 `border: `1px solid ${BOR}`,` | purple 46 | swatch['#3A1A7A'] 46 | structure 46 | border 46 | 46 | compendium-operations |
| 15 | src/components/primitives/PageHeader.jsx:42 `color: GOLD_DEEP, marginBottom: SP.xs,` | gold 43 | color['gold-700'] 43 | structure 41, paid 2 | text 43 | 43 | about, account-ai, account-data, account-messages, account-preferences and 38 more |
| 16 | src/components/compendium/CatalogTabs.jsx:150 `border:`1px solid ${BOR}`, borderLeft:`3px solid ${CAT_COLORS[a.cat]\|\|GOLD}`, padding:'10p` | purple 20, green 12, gold 8 | swatch['#1A4A2A'] 12, swatch['#3A1A7A'] 12, swatch['#7A5A1A'] 8 | structure 40 | border 40 | 40 | compendium-entry, compendium-powers |
| 17 | src/components/UnderDevelopmentMark.jsx:51 (element; through a style object, `rgb(92, 70, 27)`) | gold 37 | color['gold-900'] 37 | unclassed 36, decoration 1 | text 37 | 37 | about, compendium-living-world, compendium-magic-and-religion, create-anon-cap, guide and 3 more |
| 18 | src/components/compendium/primitives.jsx:18 (element; through a style object, `rgb(74, 26, 74)`) | purple 30 | swatch['#4A1A4A'] 30 | structure 30 | text 30 | 30 | compendium-entry, compendium-institutions, compendium-powers |
| 19 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(106, 81, 31)`) | gold 27 | color['gold-800'] 27 | control 24, paid 2, ai 1 | text 27 | 27 | account-ai, account-data, account-messages, account-preferences, account-profile and 14 more |
| 20 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(201, 162, 76)`) | gold 26 | color['gold-500'] 26 | control 26 | text 26 | 26 | about, account-data, account-subscription, compendium-a-z, compendium-economy and 21 more |
| 21 | src/components/pricing/PricingTierCards.jsx:61 `color: 'var(--oc-rubric)', fontWeight: 700, flexShrink: 0 }}>{FEATURE_MARK}</span>` | reds 26 | swatch['#8B2E2E'] 26 | decoration 26 | text 26 | 26 | pricing, route-loading |
| 22 | src/components/gallery/GalleryCard.jsx:93 `background: GOLD,` | gold 24 | color['gold-500'] 24 | control 24 | fill 24 | 24 | gallery-hub-terrain, gallery-hub-tier, gallery-hub-war, gallery |
| 23 | src/components/settlements/SampleCard.jsx:52 `border: '1px solid rgba(201,162,76,0.45)',` | gold 24 | #c9a24c/0.45 24 | structure 24 | border 24 | 24 | library-anon, library-empty |
| 24 | src/components/pricing/PricingTierCards.jsx:318 (element; through a style object, `linear-gradient(100deg, rgb(217, 181, 102) 0%, rgb(243, 231, 198) 45%, rgb(217, 181, 102) 62%, rgb(217, 181, 102) 100%)`) | gold 24 | color['gold-400'] 18, color['gold-100'] 6 | paid 24 | gradient 24 | 24 | pricing, route-loading |
| 25 | src/components/primitives/Pill.jsx:37 (element; through a style object, `rgb(106, 81, 31)`) | gold 21 | color['gold-800'] 21 | paid 20, unclassed 1 | text 21 | 21 | account-menu, account-security, account-subscription, compendium, library-empty and 3 more |
| 26 | src/components/primitives/Pill.jsx:41 `background: bg, color,` | gold 21 | color['gold-100'] 20, semantic.tintGoldSurface 1 | paid 20, decoration 1 | fill 21 | 21 | account-menu, account-security, account-subscription, compendium, library-empty and 3 more |
| 27 | src/components/HomeHero.jsx:107 `fill={active ? INK : '#FBF5E6'}` | gold 20 | color['gold-700'] 20 | data 20 | svg 20 | 20 | account-menu, create-member-back, create-member, surveyor |
| 28 | src/components/HowToUse.jsx:168 `background:GOLD, color:swatch.white,` | gold 20 | color['gold-500'] 20 | decoration 20 | fill 20 | 20 | guide |
| 29 | src/components/compendium/RegistryHubs.jsx:201 `border: `1px solid ${BOR}`,` | gold 19 | color['gold-500'] 19 | structure 19 | border 19 | 19 | compendium-living-world |
| 30 | src/components/compendium/CompendiumDashboard.jsx:154 `color:GOLD_TXT, borderBottom:`1px solid ${BOR}`, marginBottom:6 }}>{letter}</div>` | gold 18 | color['gold-800'] 18 | unclassed 18 | text 18 | 18 | compendium-a-z |
| 31 | src/components/compendium/primitives.jsx:65 `borderLeft:`3px solid ${accent}`, padding:'10px 12px', marginBottom:8 }}>` | gold 14, purple 4 | color['gold-500'] 14, swatch['#4A1A4A'] 4 | structure 18 | border 18 | 18 | compendium-economy, compendium-entry, compendium-magic-and-religion, compendium-powers, compendium-stress |
| 32 | src/index.css:483 `.sf-readable-strip` | gold 16 | #d8c090/0.72 16 | structure 16 | border 16 | 16 | create-advanced, create-basic, gallery-empty, gallery |
| 33 | src/components/howto/LivingWorldTab.jsx:119 `border: `1px solid ${SLATE}40`,` | slate 16 | #5a6e82/0.25 16 | tier 16 | border 16 | 16 | guide |
| 34 | src/components/compendium/CatalogTabs.jsx:232 `color:swatch.danger, marginBottom:3 }}>{s.label}</div>` | reds 15 | swatch['#8B1A1A'] 15 | unclassed 14, success 1 | text 15 | 15 | compendium-stress |
| 35 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(140, 111, 50)`) | gold 14 | color['gold-700'] 14 | control 14 | text 14 | 14 | create-advanced, create-basic |
| 36 | src/components/account/AccountSubscriptionSection.jsx:249 (element; through a style object, `linear-gradient(100deg, rgb(217, 181, 102) 0%, rgb(243, 231, 198) 45%, rgb(217, 181, 102) 62%, rgb(217, 181, 102) 100%)`) | gold 12 | color['gold-400'] 9, color['gold-100'] 3 | paid 12 | gradient 12 | 12 | account-subscription |
| 37 | src/components/compendium/primitives.jsx:18 (element; through a style object, `rgb(26, 74, 42)`) | green 12 | swatch['#1A4A2A'] 12 | structure 12 | text 12 | 12 | compendium-entry, compendium-powers |
| 38 | src/components/compendium/CatalogTabs.jsx:211 `background:`${GOLD}14`, padding:'2px 8px' }}>{c.label}</span>))}` | gold 12 | #c9a24c/0.08 12 | decoration 12 | fill 12 | 12 | compendium-magic-and-religion |
| 39 | src/components/HowToUse.jsx:179 `border:`1px solid ${GOLD}40`,` | gold 12 | #c9a24c/0.25 9, color['gold-500'] 3 | structure 12 | border 12 | 12 | guide |
| 40 | src/components/howto/AboutManifesto.jsx:111 `color: GOLD_TXT, textDecoration: 'underline', textUnderlineOffset: 3, fontWeight: 600 }}>{` | gold 11 | color['gold-800'] 11 | link 8, paid 3 | text 11 | 11 | about |
| 41 | src/components/compendium/CompendiumDashboard.jsx:100 `color:GOLD_B,` | gold 11 | color['gold-400'] 11 | control 11 | text 11 | 11 | compendium |
| 42 | src/components/HomeHero.jsx:416 `borderTop: `1px solid ${GOLD_DEEP}`,` | gold 10 | color['gold-700'] 10 | structure 10 | border 10 | 10 | account-menu, auth-modal, create-anon-cap, create-member-back, create-member and 5 more |
| 43 | src/components/compendium/CompendiumDashboard.jsx:94 `color:GOLD_B }}>{kicker}</span>` | gold 10 | color['gold-400'] 10 | control 10 | text 10 | 10 | compendium |
| 44 | src/components/compendium/RegistryHubs.jsx:182 `border: `1px solid ${BOR}`, borderLeft: '3px solid #a0762a', padding: '8px 10px' }}>` | gold 9 | swatch['#A0762A'] 9 | structure 9 | border 9 | 9 | compendium-living-world |
| 45 | src/components/gallery/VoteButton.jsx:29 `color: GOLD_TXT, fontWeight: 700 }}>{voteCountLabel(votes)}</span>` | gold 9 | color['gold-800'] 9 | control 9 | text 9 | 9 | gallery-hub-terrain, gallery-hub-tier, gallery-hub-war, gallery |
| 46 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(162, 52, 52)`) | reds 8 | color['red-600'] 8 | main 8 | text 8 | 8 | account-ai, account-data, account-messages, account-preferences, account-profile and 3 more |
| 47 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(243, 231, 198)`) | gold 8 | color['gold-100'] 8 | control 6, ai 1, paid 1 | fill 8 | 8 | account-ai, account-data, account-messages, account-preferences, account-profile and 3 more |
| 48 | src/components/HowToUse.jsx:366 `color:GOLD, textDecoration:'underline', textUnderlineOffset:3 }}>{label}</span>` | gold 8 | color['gold-500'] 8 | control 8 | text 8 | 8 | guide |
| 49 | src/components/primitives/StateBadge.jsx:77 `border: `1px solid ${k.border}`,` | gold 4, purple 4 | #c8a96a 4, #a064dc/0.35 4 | structure 4, ai 4 | border 8 | 8 | landing |
| 50 | src/components/home/LandingBelowFold.jsx:490 `border: tier.aiWall ? '1px solid rgba(123,79,207,0.5)'` | gold 4, purple 4 | #e0c080/0.55 4, #7b4fcf/0.50 4 | structure 8 | border 8 | 8 | landing |
| 51 | src/components/pricing/PricingBands.jsx:336 `color: GOLD_DEEP,` | gold 8 | color['gold-700'] 8 | structure 6, ai 2 | text 8 | 8 | pricing, route-loading |
| 52 | src/components/pricing/PricingBands.jsx:90 `border: `1px solid ${SURVEYOR_SLATE}`,` | slate 8 | color['slate-500'] 8 | structure 8 | border 8 | 8 | pricing, route-loading |
| 53 | src/components/primitives/FounderBadge.jsx:52 `borderRadius: s.radius,` | gold 8 | color['gold-500'] 8 | paid 8 | border 8 | 8 | pricing, route-loading |
| 54 | src/components/compendium/primitives.jsx:43 `borderLeft:`3px solid ${accent}`,` | purple 4, green 2, gold 1 | swatch['#1A5A28'] 1, swatch['#A0762A'] 1, swatch['#3A1A7A'] 1 | structure 7 | border 7 | 7 | compendium-economy, compendium-living-world, compendium-magic-and-religion |
| 55 | src/components/compendium/CompendiumDashboard.jsx:103 `color:GOLD_B, fontVariantNumeric:'oldstyle-nums', flexShrink:0 }}>{count}</span>` | gold 7 | color['gold-400'] 7 | control 7 | text 7 | 7 | compendium |
| 56 | src/components/auth/authUI.jsx:369 `color: GOLD, fontFamily: serif_,` | gold 7 | color['gold-500'] 7 | control 7 | text 7 | 7 | confirm-email, register, reset-password, set-new-password, signin-next and 2 more |
| 57 | src/components/auth/authUI.jsx:387 `color: GOLD,` | gold 7 | color['gold-500'] 7 | structure 7 | text 7 | 7 | confirm-email, register, reset-password, set-new-password, signin-next and 2 more |
| 58 | src/components/CommandPalette.jsx:242 `color: it.page ? GOLD : MUTED, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, ` | gold 7 | color['gold-500'] 7 | control 5, paid 2 | text 7 | 7 | palette |
| 59 | src/components/howto/AboutManifesto.jsx:67 `color: GOLD_TXT, marginBottom: 6 }}>{eyebrow}</div>` | gold 6 | color['gold-800'] 6 | structure 5, ai 1 | text 6 | 6 | about |
| 60 | src/components/howto/AboutManifesto.jsx:94 `color: GOLD_TXT, fontWeight: 700, textTransform: 'uppercase',` | gold 6 | color['gold-800'] 6 | structure 6 | text 6 | 6 | about |
| 61 | src/components/howto/AboutManifesto.jsx:90 `border: `1px solid ${BOR}`, borderLeft: `3px solid ${GOLD}`,` | gold 6 | color['gold-500'] 6 | structure 6 | border 6 | 6 | about |
| 62 | src/components/primitives/PublicAvatar.jsx:83 `background: `linear-gradient(135deg, hsl(${hue} 62% 52%) 0%, hsl(${hue} 58% 38%) 100%)`,` | gold 6 | #d0b039 3, #998129 3 | decoration 6 | gradient 6 | 6 | account-profile |
| 63 | src/components/HomeHero.jsx:321 `color: GOLD_DEEP }}>{t('hero.v2.headlineAccent')}</em>` | gold 6 | color['gold-700'] 6 | structure 6 | text 6 | 6 | auth-modal, create-anon-cap, create, feedback, not-found and 1 more |
| 64 | src/components/generate/WizardCloseout.jsx:245 `background: GOLD_BG,` | gold 6 | semantic.tintGoldSurface 6 | decoration 6 | fill 6 | 6 | create-advanced |
| 65 | src/components/settlements/SampleCard.jsx:50 `color: swatch['#7A5A1A'],` | gold 6 | swatch['#7A5A1A'] 6 | structure 6 | text 6 | 6 | library-anon, library-empty |
| 66 | src/components/settlements/SampleCard.jsx:28 `border: `1px solid ${BORDER}`,` | gold 6 | color['gold-500'] 6 | structure 6 | border 6 | 6 | library-anon, library-empty |
| 67 | src/components/settlements/SampleCard.jsx:51 `background: 'rgba(201,162,76,0.14)',` | gold 6 | #c9a24c/0.14 6 | decoration 6 | fill 6 | 6 | library-anon, library-empty |
| 68 | src/components/pricing/PricingTierCards.jsx:321 (element; through a style object, `rgb(217, 181, 102)`) | gold 6 | color['gold-400'] 6 | paid 6 | text 6 | 6 | pricing, route-loading |
| 69 | src/components/pricing/PricingTierCards.jsx:333 (element; through a style object, `rgb(217, 181, 102)`) | gold 6 | color['gold-400'] 6 | paid 6 | text 6 | 6 | pricing, route-loading |
| 70 | src/components/generate/PrioritySliders.jsx:74 `color: accent, minWidth: 88, textAlign: 'right', whiteSpace: 'nowrap' }}>` | purple 2, gold 1, reds 1 | swatch['#A0762A'] 1, swatch['#8B1A1A'] 1, swatch['#5A2A8A'] 1 | unclassed 5 | text 5 | 5 | create-advanced |
| 71 | src/components/HowToUse.jsx:142 `border:`1px solid ${BOR}`,` | gold 5 | color['gold-500'] 5 | control 5 | border 5 | 5 | guide |
| 72 | src/components/home/LandingBelowFold.jsx:138 `background: GOLD,` | gold 5 | color['gold-500'] 5 | decoration 5 | fill 5 | 5 | landing |
| 73 | src/components/howto/RoadmapPage.jsx:37 `color: s.color, background: s.bg,` | gold 3, green 2 | color['gold-700'] 3, color['green-700'] 2 | structure 5 | text 5 | 5 | roadmap |
| 74 | src/components/howto/RoadmapPage.jsx:37 `background: s.bg,` | gold 3, green 2 | semantic.tintGoldSurface 3, semantic.successBg 2 | decoration 5 | fill 5 | 5 | roadmap |
| 75 | src/components/howto/aboutSchematics.jsx:113 `stroke={GOLD} strokeWidth="1.5" />` | gold 4 | color['gold-500'] 4 | data 4 | svg 4 | 4 | about |
| 76 | src/components/about/CompareSection.jsx:50 `border:`1px solid ${GOLD}40`,` | gold 4 | #c9a24c/0.25 3, color['gold-500'] 1 | structure 4 | border 4 | 4 | about |
| 77 | src/components/account/AccountDataPrivacySection.jsx:419 (element; through a style object, `rgb(166, 134, 60)`) | gold 4 | legacy.BORDER_STRONG 4 | structure 4 | border 4 | 4 | account-data |
| 78 | src/components/PrivacySettings.jsx:54 `borderRadius: 12, position: 'relative',` | gold 4 | color['gold-500'] 4 | control 4 | border 4 | 4 | account-data |
| 79 | src/components/generate/WizardEmptyState.jsx:75 `border: 0, borderTop: `2px solid ${GOLD}`, maxWidth: 480, margin: `${SP.xl}px auto` }} />` | gold 4 | color['gold-500'] 4 | structure 4 | border 4 | 4 | account-menu, create-member-back, create-member, surveyor |
| 80 | src/components/account/AccountSubscriptionSection.jsx:68 `border: `1px solid rgba(160,118,42,0.2)`,` | gold 4 | #a0762a/0.20 4 | paid 4 | border 4 | 4 | account-subscription |
| 81 | src/components/account/AccountSubscriptionSection.jsx:129 `border: '1px solid rgba(42,122,42,0.15)',` | green 4 | #2a7a2a/0.15 4 | paid 4 | border 4 | 4 | account-subscription |
| 82 | UNTRACED | gold 4 | color['gold-500'] 4 | data 4 | svg 4 | 4 | checkout-success, landing |
| 83 | src/components/UnderDevelopment.jsx:40 `color: 'currentColor',` | gold 4 | color['gold-500'] 4 | unclassed 4 | text 4 | 4 | compendium-custom, gallery-campaigns, gallery-maps, realm |
| 84 | ?:? (element; through a style object, `rgba(160, 118, 42, 0.5)`) | gold 4 | #a0762a/0.50 4 | control 4 | border 4 | 4 | compendium-institutions |
| 85 | src/components/compendium/CatalogTabs.jsx:252 `color:r.color, minWidth:105, flexShrink:0, background:`${r.color}14`, padding:'2px 7px', t` | reds 2, green 1, purple 1 | swatch['#1A5A28'] 1, #4a1a6a 1, swatch['#8A3010'] 1 | unclassed 4 | text 4 | 4 | compendium-neighbours |
| 86 | src/components/compendium/CatalogTabs.jsx:252 `background:`${r.color}14`, padding:'2px 7px', textAlign:'center' }}>{r.label}</span>` | reds 2, green 1, purple 1 | #1a5a28/0.08 1, #4a1a6a/0.08 1, #8a3010/0.08 1 | decoration 4 | fill 4 | 4 | compendium-neighbours |
| 87 | src/components/compendium/CatalogTabs.jsx:226 `border:`1px solid ${GOLD}40`, borderLeft:`3px solid ${GOLD}`, marginBottom:12 }}>` | gold 4 | #c9a24c/0.25 3, color['gold-500'] 1 | structure 4 | border 4 | 4 | compendium-stress |
| 88 | src/components/compendium/CatalogTabs.jsx:77 `color:meta.color}}>{SIZE_LABEL[t.id] \|\| t.label}</div><div style={{fontSize:chromeFontSize` | reds 1, gold 1, green 1 | swatch['#8B1A1A'] 1, swatch['#7A5A1A'] 1, swatch['#1A5A28'] 1 | tier 3, unclassed 1 | text 4 | 4 | compendium-tiers |
| 89 | src/components/compendium/CatalogTabs.jsx:85 `color:SEC, lineHeight:1.5 }}>{desc}</span>` | gold 1, green 1, reds 1 | swatch['#7A5A1A'] 1, swatch['#1A5A28'] 1, swatch['#8B1A1A'] 1 | unclassed 4 | text 4 | 4 | compendium-tiers |
| 90 | src/components/compendium/CompendiumDashboard.jsx:100 (element; through a style object, `linear-gradient(100deg, rgb(217, 181, 102) 0%, rgb(243, 231, 198) 45%, rgb(217, 181, 102) 62%, rgb(217, 181, 102) 100%)`) | gold 4 | color['gold-400'] 3, color['gold-100'] 1 | control 4 | gradient 4 | 4 | compendium |
| 91 | src/components/howto/LivingWorldTab.jsx:119 `color: SLATE, background: `${SLATE}14`, border: `1px solid ${SLATE}40`,` | slate 4 | color['slate-500'] 4 | tier 4 | text 4 | 4 | guide |
| 92 | src/components/howto/LivingWorldTab.jsx:176 `border: `1px solid ${SLATE}40`, borderRadius: 999, padding: '2px 8px' }}>` | slate 4 | #5a6e82/0.25 4 | tier 4 | border 4 | 4 | guide |
| 93 | src/components/howto/LivingWorldTab.jsx:110 `borderLeft: `3px solid ${SLATE}`,` | slate 4 | color['slate-500'] 4 | structure 4 | border 4 | 4 | guide |
| 94 | src/components/howto/LivingWorldTab.jsx:119 `background: `${SLATE}14`, border: `1px solid ${SLATE}40`,` | slate 4 | #5a6e82/0.08 4 | tier 4 | fill 4 | 4 | guide |
| 95 | src/components/home/LandingArtifacts.jsx:352 `border: '1px solid rgba(123,79,207,0.35)', borderRadius: R.lg, boxShadow: ELEV[1], padding` | purple 4 | #7b4fcf/0.35 4 | structure 4 | border 4 | 4 | landing |
| 96 | src/components/home/LandingBelowFold.jsx:156 `border: `1px solid ${GOLD}`, borderRadius: radius.button, padding: '4px 12px',` | gold 4 | color['gold-500'] 4 | tier 4 | border 4 | 4 | landing |
| 97 | src/components/home/LandingArtifacts.jsx:473 `border: `1px solid ${GOLD}`, borderRadius: R.lg, padding: '5px 12px',` | gold 4 | color['gold-500'] 4 | structure 4 | border 4 | 4 | landing |
| 98 | src/components/home/LandingArtifacts.jsx:130 `background: c.bg,` | reds 3, slate 1 | color['red-100'] 3, color['slate-100'] 1 | decoration 4 | fill 4 | 4 | landing |
| 99 | src/components/pricing/PricingTierCards.jsx:325 (element; through a style object, `rgb(217, 181, 102)`) | gold 4 | color['gold-400'] 4 | paid 4 | text 4 | 4 | pricing, route-loading |
| 100 | src/components/about/CompareSection.jsx:41 `color:GOLD, textTransform:'uppercase',` | gold 3 | color['gold-500'] 3 | structure 2, ai 1 | text 3 | 3 | about |
| 101 | src/components/about/CompareSection.jsx:39 `border:`1px solid ${BOR}`, borderLeft:`3px solid ${GOLD}`,` | gold 3 | color['gold-500'] 3 | structure 3 | border 3 | 3 | about |
| 102 | src/components/account/AccountSubscriptionSection.jsx:250 `color: purchasesAreOpen ? MUTED : launchSkin.ink }}>credits</span>` | gold 3 | color['gold-400'] 3 | paid 3 | text 3 | 3 | account-subscription |
| 103 | src/components/account/AccountSubscriptionSection.jsx:251 `color: purchasesAreOpen ? accent : launchSkin.ink }}>{p.price}</span>` | gold 3 | color['gold-400'] 3 | paid 3 | text 3 | 3 | account-subscription |
| 104 | src/components/account/AccountSubscriptionSection.jsx:252 `color: purchasesAreOpen ? MUTED : launchSkin.ink }}>{purchasing === key ? 'Redirecting...'` | gold 3 | color['gold-400'] 3 | paid 3 | text 3 | 3 | account-subscription |
| 105 | src/components/compendium/CatalogTabs.jsx:92 `color:SEC, lineHeight:1.5 }}>{desc}</span>` | green 1, gold 1, reds 1 | swatch['#1A5A28'] 1, swatch['#7A5A1A'] 1, swatch['#8B1A1A'] 1 | unclassed 3 | text 3 | 3 | compendium-tiers |
| 106 | src/components/UnderDevelopmentMark.jsx:45 (element; through a style object, `rgb(92, 70, 27)`) | gold 3 | color['gold-900'] 3 | unclassed 3 | text 3 | 3 | guide, landing |
| 107 | src/components/howto/LivingWorldTab.jsx:196 `color: band.color, fontWeight: 700 }}>{band.label}</span>` | gold 2, reds 1 | color['gold-800'] 2, color['red-600'] 1 | unclassed 3 | text 3 | 3 | guide |
| 108 | src/components/howto/LivingWorldTab.jsx:71 `color: eyebrowColor }}>` | green 1, gold 1, slate 1 | color['green-600'] 1, color['gold-800'] 1, color['slate-500'] 1 | structure 3 | text 3 | 3 | guide |
| 109 | src/components/HowToUse.jsx:179 `background:`${GOLD}10`, border:`1px solid ${GOLD}40`,` | gold 3 | #c9a24c/0.06 3 | decoration 3 | fill 3 | 3 | guide |
| 110 | src/components/howto/LivingWorldTab.jsx:69 `borderTop: `3px solid ${accent}`, paddingTop: 10, paddingRight: 4 }}>` | green 1, gold 1, slate 1 | color['green-600'] 1, color['gold-500'] 1, color['slate-500'] 1 | structure 3 | border 3 | 3 | guide |
| 111 | src/components/home/LandingBelowFold.jsx:507 `color: tier.aiWall ? 'rgba(180,150,235,1)'` | purple 2, gold 1 | #b496eb 2, swatch['#E0C080'] 1 | paid 1, ai 1, structure 1 | text 3 | 3 | landing |
| 112 | src/components/legal/LegalPage.jsx:84 `border: `1px solid ${BORDER}`,` | gold 3 | color['gold-700'] 3 | structure 3 | border 3 | 3 | privacy, refunds, terms |
| 113 | src/components/account/AccountSubscriptionSection.jsx:245 `background: accent,` | gold 1, green 1 | color['gold-500'] 1, swatch['#2A7A2A'] 1 | paid 2 | fill 2 | 2 | account-subscription |
| 114 | src/components/legal/BountyPage.jsx:59 `color: GOLD_DEEP, fontStyle: 'italic' }}>` | gold 2 | color['gold-700'] 2 | link 1, unclassed 1 | text 2 | 2 | bounty |
| 115 | src/components/compendium/CatalogTabs.jsx:45 `color:accent, borderLeft:`3px solid ${accent}`, paddingLeft:8, margin:`${SP.xl}px 0 ${SP.s` | gold 1, reds 1 | swatch['#A0762A'] 1, swatch['#8B1A1A'] 1 | unclassed 2 | text 2 | 2 | compendium-tiers |
| 116 | src/components/legal/CovenantPage.jsx:62 `color: GOLD_DEEP, fontStyle: 'italic' }}>` | gold 2 | color['gold-700'] 2 | link 1, unclassed 1 | text 2 | 2 | covenant |
| 117 | src/components/home/LandingArtifacts.jsx:249 `color: hook.tone === 'success' ? GREEN : AMBER_DEEP,` | green 2 | color['green-600'] 2 | structure 2 | text 2 | 2 | landing |
| 118 | src/components/home/LandingArtifacts.jsx:488 `background: dotColor[pin.dotTone] \|\| GOLD,` | gold 1, reds 1 | color['gold-500'] 1, color['red-600'] 1 | decoration 2 | fill 2 | 2 | landing |
| 119 | src/components/settlements/SaveQuotaMeter.jsx:122 `background: used >= max` | gold 2 | color['gold-500'] 2 | decoration 2 | fill 2 | 2 | library-empty, library |
| 120 | src/components/PricingPage.jsx:277 `borderLeft: `2px solid ${GOLD}`,` | gold 2 | color['gold-500'] 2 | ai 2 | border 2 | 2 | pricing, route-loading |
| 121 | src/components/pricing/PricingTierCards.jsx:121 `borderTop: emphasised ? `3px solid ${GOLD}` : `2px solid ${BORDER}`,` | gold 2 | color['gold-500'] 2 | structure 2 | border 2 | 2 | pricing, route-loading |
| 122 | src/components/pricing/PricingTierCards.jsx:137 `background: GOLD, color: INK,` | gold 2 | color['gold-500'] 2 | decoration 2 | fill 2 | 2 | pricing, route-loading |
| 123 | src/components/pricing/PricingBands.jsx:89 `background: SURVEYOR_SLATE_BG,` | slate 2 | color['slate-100'] 2 | decoration 2 | fill 2 | 2 | pricing, route-loading |
| 124 | src/components/PricingPage.jsx:412 `borderLeft: `2px solid ${GOLD}`,` | gold 2 | color['gold-500'] 2 | paid 2 | border 2 | 2 | pricing, route-loading |
| 125 | src/components/pricing/PricingBands.jsx:154 `borderTop: `2px solid ${GOLD}`, borderBottom: `1px solid ${BORDER}`,` | gold 2 | color['gold-500'] 2 | structure 2 | border 2 | 2 | pricing, route-loading |
| 126 | src/components/pricing/PricingBands.jsx:321 `borderBottom: `2px solid ${GOLD}` }}>` | gold 2 | color['gold-500'] 2 | structure 2 | border 2 | 2 | pricing, route-loading |
| 127 | src/components/howto/AboutManifesto.jsx:362 `color: SLATE_DEEP }}> reads </strong>` | slate 1 | color['slate-700'] 1 | unclassed 1 | text 1 | 1 | about |
| 128 | src/components/howto/AboutManifesto.jsx:364 `color: SLATE_DEEP }}> proposes </strong>` | slate 1 | color['slate-700'] 1 | unclassed 1 | text 1 | 1 | about |
| 129 | src/components/howto/AboutManifesto.jsx:366 `color: SLATE_DEEP }}> writes </strong>` | slate 1 | color['slate-700'] 1 | unclassed 1 | text 1 | 1 | about |
| 130 | ?:? (element; through a style object, `rgb(139, 46, 46)`) | reds 1 | swatch['#8B2E2E'] 1 | data 1 | svg 1 | 1 | about |
| 131 | src/components/howto/aboutSchematics.jsx:41 `fill="none" stroke={GOLD} strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />` | gold 1 | color['gold-500'] 1 | data 1 | svg 1 | 1 | about |
| 132 | src/components/howto/AboutManifesto.jsx:159 `borderLeft: `3px solid ${GOLD}`,` | gold 1 | color['gold-500'] 1 | structure 1 | border 1 | 1 | about |
| 133 | src/components/howto/aboutSchematics.jsx:93 `fill="none" stroke={GOLD} strokeWidth="1" />` | gold 1 | color['gold-500'] 1 | data 1 | svg 1 | 1 | about |
| 134 | src/components/howto/AboutManifesto.jsx:358 `border: `1px solid ${BOR}`, borderLeft: `3px solid ${SLATE}`,` | slate 1 | color['slate-500'] 1 | structure 1 | border 1 | 1 | about |
| 135 | src/components/howto/AboutManifesto.jsx:359 `background: `${SLATE}0A`, marginBottom: 16 }}>` | slate 1 | #5a6e82/0.04 1 | decoration 1 | fill 1 | 1 | about |
| 136 | src/components/howto/ForgeExactDemo.jsx:64 `border: `1px solid ${BOR}`, borderLeft: `3px solid ${GOLD}`,` | gold 1 | color['gold-500'] 1 | structure 1 | border 1 | 1 | about |
| 137 | src/components/about/CompareSection.jsx:50 `background:`${GOLD}10`, border:`1px solid ${GOLD}40`,` | gold 1 | #c9a24c/0.06 1 | decoration 1 | fill 1 | 1 | about |
| 138 | src/components/PrivacySettings.jsx:55 `background: on ? GOLD : '#e8dcc8',` | gold 1 | color['gold-500'] 1 | control 1 | fill 1 | 1 | account-data |
| 139 | src/components/account/AccountRecoveryQuestionsSection.jsx:141 `color: GOLD, lineHeight: 1.5,` | gold 1 | color['gold-500'] 1 | unclassed 1 | text 1 | 1 | account-security |
| 140 | src/components/account/AccountRecoveryQuestionsSection.jsx:140 `border: `1px solid ${BORDER}`, borderLeft: `3px solid ${GOLD}`,` | gold 1 | color['gold-500'] 1 | structure 1 | border 1 | 1 | account-security |
| 141 | src/components/account/AccountSubscriptionSection.jsx:77 `color: isElevated ? '#7c3aed' : auth.tier === 'premium' ? '#2a7a2a' : GOLD,` | gold 1 | color['gold-500'] 1 | paid 1 | text 1 | 1 | account-subscription |
| 142 | src/components/account/AccountSubscriptionSection.jsx:120 `color: swatch['#2A7A2A'], fontWeight: 700 }}>First credit free.</span>` | green 1 | swatch['#2A7A2A'] 1 | paid 1 | text 1 | 1 | account-subscription |
| 143 | src/components/account/AccountSubscriptionSection.jsx:136 `color: swatch['#2A7A2A'] }}>` | green 1 | swatch['#2A7A2A'] 1 | paid 1 | text 1 | 1 | account-subscription |
| 144 | src/components/account/ReferralRedeemBlocks.jsx:94 `color: GOLD_TXT,` | gold 1 | color['gold-800'] 1 | paid 1 | text 1 | 1 | account-subscription |
| 145 | src/components/account/AccountSubscriptionSection.jsx:67 `background: GOLD_BG,` | gold 1 | semantic.tintGoldSurface 1 | paid 1 | fill 1 | 1 | account-subscription |
| 146 | src/components/account/AccountSubscriptionSection.jsx:128 `background: 'rgba(42,122,42,0.06)',` | green 1 | semantic.tintGreenSurface 1 | paid 1 | fill 1 | 1 | account-subscription |
| 147 | src/components/account/ReferralRedeemBlocks.jsx:80 `background: GOLD_BG, padding: SP.lg,` | gold 1 | semantic.tintGoldSurface 1 | paid 1 | fill 1 | 1 | account-subscription |
| 148 | src/components/account/ReferralRedeemBlocks.jsx:94 `background: TINT_GOLD, color: GOLD_TXT,` | gold 1 | semantic.tintGoldSurface 1 | paid 1 | fill 1 | 1 | account-subscription |
| 149 | src/components/account/AccountSupportSection.jsx:36 `color: GOLD_TXT, fontWeight: 600 }}>` | gold 1 | color['gold-800'] 1 | link 1 | text 1 | 1 | account-support |
| 150 | src/components/AuthModal.jsx:66 `color: GOLD,` | gold 1 | color['gold-500'] 1 | structure 1 | text 1 | 1 | auth-modal |
| 151 | src/components/auth/AuthPanel.jsx:248 `color: mode === id ? GOLD : MUTED, fontFamily: sans,` | gold 1 | color['gold-500'] 1 | control 1 | text 1 | 1 | auth-modal |
| 152 | src/components/auth/AuthPanel.jsx:244 `border: 'none',` | gold 1 | color['gold-500'] 1 | control 1 | border 1 | 1 | auth-modal |
| 153 | ?:? (element; through a style object, `rgb(201, 162, 76)`) | gold 1 | color['gold-500'] 1 | control 1 | text 1 | 1 | compendium-institutions |
| 154 | src/components/compendium/RegistryHubs.jsx:221 `color: p.isDefault ? GOLD_TXT : INK, minWidth: 150, flexShrink: 0 }}>` | gold 1 | color['gold-800'] 1 | unclassed 1 | text 1 | 1 | compendium-living-world |
| 155 | src/components/compendium/RegistryHubs.jsx:222 `color: GOLD_TXT }}> · default</span>}` | gold 1 | color['gold-800'] 1 | unclassed 1 | text 1 | 1 | compendium-living-world |
| 156 | src/components/compendium/RegistryHubs.jsx:68 `borderLeft: `3px solid ${GOLD}`, paddingLeft: 12, margin: '0 0 12px', maxWidth: '40em' }}>` | gold 1 | color['gold-500'] 1 | structure 1 | border 1 | 1 | compendium-operations |
| 157 | src/components/compendium/CatalogTabs.jsx:227 `color:GOLD_TXT, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>Stres` | gold 1 | color['gold-800'] 1 | structure 1 | text 1 | 1 | compendium-stress |
| 158 | src/components/compendium/CatalogTabs.jsx:226 `background:`${GOLD}10`, border:`1px solid ${GOLD}40`, borderLeft:`3px solid ${GOLD}`, marg` | gold 1 | #c9a24c/0.06 1 | decoration 1 | fill 1 | 1 | compendium-stress |
| 159 | src/components/compendium/CatalogTabs.jsx:45 `borderLeft:`3px solid ${accent}`, paddingLeft:8, margin:`${SP.xl}px 0 ${SP.sm}px` }}>` | gold 1 | swatch['#A0762A'] 1 | structure 1 | border 1 | 1 | compendium-tiers |
| 160 | src/components/AnonTierTeaser.jsx:55 `color: GOLD_TXT, marginBottom: SP.lg,` | gold 1 | color['gold-800'] 1 | structure 1 | text 1 | 1 | create-anon-cap |
| 161 | src/components/AnonTierTeaser.jsx:95 `color: emphasised ? GOLD_TXT : INK,` | gold 1 | color['gold-800'] 1 | tier 1 | text 1 | 1 | create-anon-cap |
| 162 | src/components/founders/FirstHundredPage.jsx:95 `color: GOLD_DEEP, textDecoration: 'none' }}` | gold 1 | color['gold-700'] 1 | paid 1 | text 1 | 1 | first-hundred |
| 163 | src/components/founders/FirstHundredPage.jsx:78 `borderTop: `2px solid ${GOLD_DEEP}`, borderBottom: `1px solid ${BORDER}`,` | gold 1 | color['gold-700'] 1 | structure 1 | border 1 | 1 | first-hundred |
| 164 | src/components/founders/FirstHundredPage.jsx:134 `borderTop: `1px solid ${GOLD_DEEP}`,` | gold 1 | color['gold-700'] 1 | structure 1 | border 1 | 1 | first-hundred |
| 165 | src/components/founders/FoundersHallPage.jsx:148 (element; through a style object, `rgb(201, 162, 76)`) | gold 1 | color['gold-500'] 1 | structure 1 | text 1 | 1 | founders |
| 166 | src/components/founders/FoundersHallPage.jsx:56 `color: HALL.gold,` | gold 1 | color['gold-500'] 1 | structure 1 | text 1 | 1 | founders |
| 167 | src/components/founders/HallCovenant.jsx:34 `color: HALL.gold,` | gold 1 | color['gold-500'] 1 | paid 1 | text 1 | 1 | founders |
| 168 | src/components/founders/RequestChairLetter.jsx:94 `color: HALL.gold,` | gold 1 | color['gold-500'] 1 | structure 1 | text 1 | 1 | founders |
| 169 | src/components/founders/RequestChairLetter.jsx:115 `color: HALL.gold, textDecoration: 'underline', textUnderlineOffset: 4,` | gold 1 | color['gold-500'] 1 | control 1 | text 1 | 1 | founders |
| 170 | src/components/founders/FoundersHallPage.jsx:210 `color: HALL.gold, fontWeight: 700 }}` | gold 1 | color['gold-500'] 1 | link 1 | text 1 | 1 | founders |
| 171 | src/components/founders/HallCovenant.jsx:26 `borderTop: `2px solid ${HALL.gold}`,` | gold 1 | color['gold-500'] 1 | paid 1 | border 1 | 1 | founders |
| 172 | src/components/HowToUse.jsx:542 `color:GOLD_TXT, textDecoration:'underline', textUnderlineOffset:3, fontWeight:600 }}>Compe` | gold 1 | color['gold-800'] 1 | link 1 | text 1 | 1 | guide |
| 173 | src/components/howto/HandbookVoiced.jsx:36 `color: GOLD, marginBottom: 6 }}>` | gold 1 | color['gold-500'] 1 | unclassed 1 | text 1 | 1 | guide |
| 174 | src/components/howto/HandbookVoiced.jsx:45 `color: GOLD }}>Constraint</strong> is the whole method. You do not describe the town you` | gold 1 | color['gold-500'] 1 | unclassed 1 | text 1 | 1 | guide |
| 175 | src/components/howto/HandbookVoiced.jsx:52 `color: GOLD }}>Coherence</strong> is the reward for constraint. A hungry frontier town tol` | gold 1 | color['gold-500'] 1 | unclassed 1 | text 1 | 1 | guide |
| 176 | src/components/howto/HandbookVoiced.jsx:58 `color: GOLD }}>The Narrative Refinement Layer</strong> waits under a single button. The to` | gold 1 | color['gold-500'] 1 | unclassed 1 | text 1 | 1 | guide |
| 177 | src/components/howto/HandbookVoiced.jsx:65 `color: GOLD }}>The Narrative AI Prompt</strong> is for deeper work. The export packs the f` | gold 1 | color['gold-500'] 1 | ai 1 | text 1 | 1 | guide |
| 178 | src/components/HowToUse.jsx:566 `color:GOLD, textDecoration:'underline', textUnderlineOffset:3 }}>Library</a>;` | gold 1 | color['gold-500'] 1 | link 1 | text 1 | 1 | guide |
| 179 | src/components/howto/LivingWorldTab.jsx:219 `color: GOLD, margin: '0 0 8px' }}>` | gold 1 | color['gold-500'] 1 | structure 1 | text 1 | 1 | guide |
| 180 | src/components/UnderDevelopmentMark.jsx:45 (element; through a style object, `rgb(217, 181, 102)`) | gold 1 | color['gold-400'] 1 | unclassed 1 | text 1 | 1 | guide |
| 181 | src/components/howto/LivingWorldTab.jsx:171 `color: SLATE }}>` | slate 1 | color['slate-500'] 1 | structure 1 | text 1 | 1 | guide |
| 182 | src/components/howto/LivingWorldTab.jsx:176 `color: SLATE, background: `${SLATE}14`, border: `1px solid ${SLATE}40`, borderRadius: 999,` | slate 1 | color['slate-500'] 1 | tier 1 | text 1 | 1 | guide |
| 183 | src/components/howto/LivingWorldTab.jsx:202 `color: RED }}>Faith contest:</span> a rival presses the patron&apos;s claim.` | reds 1 | color['red-600'] 1 | unclassed 1 | text 1 | 1 | guide |
| 184 | src/components/howto/LivingWorldTab.jsx:206 `color: RED }}>Divine mandate:</span> {mandate}` | reds 1 | color['red-600'] 1 | unclassed 1 | text 1 | 1 | guide |
| 185 | src/components/HowToUse.jsx:494 `color:GOLD, textDecoration:'underline', textUnderlineOffset:3 }}>Compendium</a>,` | gold 1 | color['gold-500'] 1 | link 1 | text 1 | 1 | guide |
| 186 | src/components/HowToUse.jsx:465 `color:GOLD, textDecoration:'underline', textUnderlineOffset:3 }}>Open the DM Screen</a>.</` | gold 1 | color['gold-500'] 1 | link 1 | text 1 | 1 | guide |
| 187 | src/components/HowToUse.jsx:256 `background:swatch['#B8860B'], flexShrink:0, marginTop:7 }}/>` | gold 1 | swatch['#B8860B'] 1 | decoration 1 | fill 1 | 1 | guide |
| 188 | src/components/howto/LivingWorldTab.jsx:169 `borderLeft: `3px solid ${SLATE}`, paddingLeft: 14, marginBottom: SP.xl, maxWidth: PROSE_MA` | slate 1 | color['slate-500'] 1 | structure 1 | border 1 | 1 | guide |
| 189 | src/components/howto/LivingWorldTab.jsx:176 `background: `${SLATE}14`, border: `1px solid ${SLATE}40`, borderRadius: 999, padding: '2px` | slate 1 | #5a6e82/0.08 1 | tier 1 | fill 1 | 1 | guide |
| 190 | src/components/home/LandingArtifacts.jsx:212 (element; through a style object, `rgb(140, 111, 50)`) | gold 1 | color['gold-700'] 1 | structure 1 | text 1 | 1 | landing |
| 191 | src/components/primitives/Badge.jsx:56 `color: t.fg,` | gold 1 | color['gold-800'] 1 | unclassed 1 | text 1 | 1 | landing |
| 192 | src/components/primitives/StateBadge.jsx:76 `color: k.fg,` | purple 1 | swatch['#6A2A9A'] 1 | ai 1 | text 1 | 1 | landing |
| 193 | src/components/home/LandingArtifacts.jsx:355 `color: SLATE_DEEP }}>` | slate 1 | color['slate-700'] 1 | unclassed 1 | text 1 | 1 | landing |
| 194 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(67, 84, 99)`) | slate 1 | color['slate-700'] 1 | control 1 | text 1 | 1 | landing |
| 195 | src/components/home/LandingBelowFold.jsx:155 `color: GOLD_TXT, background: GOLD_BG,` | gold 1 | color['gold-800'] 1 | tier 1 | text 1 | 1 | landing |
| 196 | src/components/home/LandingArtifacts.jsx:404 (element; through a style object, `rgb(140, 111, 50)`) | gold 1 | color['gold-700'] 1 | structure 1 | text 1 | 1 | landing |
| 197 | src/components/home/LandingArtifacts.jsx:130 `color: c.fg, background: c.bg,` | slate 1 | color['slate-700'] 1 | structure 1 | text 1 | 1 | landing |
| 198 | src/components/UnderDevelopmentMark.jsx:51 (element; through a style object, `rgb(217, 181, 102)`) | gold 1 | color['gold-400'] 1 | unclassed 1 | text 1 | 1 | landing |
| 199 | src/components/primitives/Button.jsx:170 (element; through a style object, `rgb(224, 192, 128)`) | gold 1 | swatch['#E0C080'] 1 | paid 1 | text 1 | 1 | landing |
| 200 | src/components/primitives/Badge.jsx:55 `background: t.bg,` | gold 1 | semantic.tintGoldSurface 1 | decoration 1 | fill 1 | 1 | landing |
| 201 | src/components/primitives/StateBadge.jsx:76 `background: k.bg, color: k.fg,` | purple 1 | #5a2a8a/0.14 1 | ai 1 | fill 1 | 1 | landing |
| 202 | src/components/home/LandingBelowFold.jsx:155 `background: GOLD_BG,` | gold 1 | semantic.tintGoldSurface 1 | tier 1 | fill 1 | 1 | landing |
| 203 | src/components/home/LandingArtifacts.jsx:473 `background: GOLD, border: `1px solid ${GOLD}`, borderRadius: R.lg, padding: '5px 12px',` | gold 1 | color['gold-500'] 1 | decoration 1 | fill 1 | 1 | landing |
| 204 | src/components/home/LandingArtifacts.jsx:503 `background: pin.tagTone === 'danger' ? RED : AMBER,` | reds 1 | color['red-600'] 1 | decoration 1 | fill 1 | 1 | landing |
| 205 | src/components/home/LandingBelowFold.jsx:487 `background: tier.aiWall ? 'rgba(123,79,207,0.10)' : 'rgba(251,245,230,0.08)',` | purple 1 | #7b4fcf/0.10 1 | decoration 1 | fill 1 | 1 | landing |
| 206 | src/components/guidance/SurveyorGlossary.jsx:137 `color: GOLD, verticalAlign: 'super', marginLeft: 2, fontWeight: 800 }}>?</span>` | gold 1 | color['gold-500'] 1 | control 1 | text 1 | 1 | library |
| 207 | src/components/howto/RoadmapPage.jsx:82 `borderTop: `2px solid ${GOLD_DEEP}`, borderBottom: `1px solid ${BORDER}`,` | gold 1 | color['gold-700'] 1 | structure 1 | border 1 | 1 | roadmap |
| 208 | src/components/howto/RoadmapPage.jsx:96 `borderTop: `1px solid ${GOLD_DEEP}`,` | gold 1 | color['gold-700'] 1 | structure 1 | border 1 | 1 | roadmap |

By file (the same uses):

| file | uses |
|---|---|
| src/components/primitives/Button.jsx | 1037 |
| src/components/compendium/primitives.jsx | 867 |
| src/components/compendium/CompendiumDashboard.jsx | 277 |
| src/components/AccountMenu.jsx | 268 |
| src/components/compendium/CatalogTabs.jsx | 95 |
| src/components/compendium/RegistryHubs.jsx | 77 |
| src/components/pricing/PricingTierCards.jsx | 70 |
| src/App.jsx | 67 |
| src/styles/a11y.css | 67 |
| src/components/auth/authUI.jsx | 62 |
| src/components/HowToUse.jsx | 53 |
| src/components/howto/LivingWorldTab.jsx | 48 |
| src/components/primitives/PageHeader.jsx | 43 |
| src/components/UnderDevelopmentMark.jsx | 42 |
| src/components/settlements/SampleCard.jsx | 42 |
| src/components/primitives/Pill.jsx | 42 |
| src/components/HomeHero.jsx | 36 |
| src/components/account/AccountSubscriptionSection.jsx | 36 |
| src/components/howto/AboutManifesto.jsx | 35 |
| src/components/gallery/GalleryCard.jsx | 24 |
| src/components/home/LandingBelowFold.jsx | 23 |
| src/components/pricing/PricingBands.jsx | 22 |
| src/components/home/LandingArtifacts.jsx | 22 |
| src/index.css | 16 |
| src/components/howto/RoadmapPage.jsx | 12 |
| src/components/about/CompareSection.jsx | 11 |
| src/components/primitives/StateBadge.jsx | 10 |
| src/components/gallery/VoteButton.jsx | 9 |
| src/components/primitives/FounderBadge.jsx | 8 |
| src/components/CommandPalette.jsx | 7 |
| src/components/primitives/PublicAvatar.jsx | 6 |
| src/components/generate/WizardCloseout.jsx | 6 |
| src/components/howto/aboutSchematics.jsx | 6 |
| (inline) | 6 |
| src/components/generate/PrioritySliders.jsx | 5 |
| src/components/PrivacySettings.jsx | 5 |
| src/components/howto/HandbookVoiced.jsx | 5 |
| src/components/account/AccountDataPrivacySection.jsx | 4 |
| src/components/generate/WizardEmptyState.jsx | 4 |
| (untraced) | 4 |
| src/components/UnderDevelopment.jsx | 4 |
| src/components/PricingPage.jsx | 4 |
| src/components/legal/LegalPage.jsx | 3 |
| src/components/account/ReferralRedeemBlocks.jsx | 3 |
| src/components/founders/FirstHundredPage.jsx | 3 |
| src/components/founders/FoundersHallPage.jsx | 3 |
| src/components/legal/BountyPage.jsx | 2 |
| src/components/legal/CovenantPage.jsx | 2 |
| src/components/settlements/SaveQuotaMeter.jsx | 2 |
| src/components/account/AccountRecoveryQuestionsSection.jsx | 2 |
| src/components/auth/AuthPanel.jsx | 2 |
| src/components/AnonTierTeaser.jsx | 2 |
| src/components/founders/HallCovenant.jsx | 2 |
| src/components/founders/RequestChairLetter.jsx | 2 |
| src/components/primitives/Badge.jsx | 2 |
| src/components/howto/ForgeExactDemo.jsx | 1 |
| src/components/account/AccountSupportSection.jsx | 1 |
| src/components/AuthModal.jsx | 1 |
| src/components/guidance/SurveyorGlossary.jsx | 1 |

The trace beside the production run, uses outside the one meaning at 1440: 66 of 67 pages equal (the dev server's own "flags" button set aside). Differing: route-loading@1440 5 vs 118.

## (a) Each page: different text colours, uses, and the main action the rule took

Text colours: the different colours of every visible run (any family, neutral included; alpha kept). The roadmap: ours, 9 text colours on the median page; 19 on the landing, 15 on Advanced, 24 to 28 on the two frames; class 1 alone, 7 (5 to 14); weighted 7; all alike 5.5 (roadmap 3.1, Colour, lines 364-367). "outside": uses of a ruled family (gold, reds, green, purple, slate) not in its one meaning. "unruled": uses in blue, lavender, pink, amber. The main action: the label of the control the rule took (the largest filled control in <main>, or in an open dialog); two where two tie.

| page | text colours 1440 | 390 | uses 1440 | hued | outside | unruled | the main action at 1440 | at 390 |
|---|---|---|---|---|---|---|---|---|
| landing | 27 | 6 | 479 | 118 | 100 | 1 | "Forge your first settlement" and "Forge your first settlement" | "Forge your first settlement" |
| create | 7 | 8 | 118 | 28 | 23 | · | "Forge a town →" | "Forge a town →" |
| create-anon-cap | 9 | 9 | 155 | 49 | 37 | · | "Sign in (free)" and "Sign in (free)" | "Sign in (free)" and "Sign in (free)" |
| create-member | 6 | 7 | 150 | 32 | 32 | · | "Advanced Generate Every dial: institutions, services, trade." | "Basic Generate Character + foundations. The rest is rolled." and "Advanced Generate Every dial: institutions, services, trade." |
| create-member-back | 6 | 7 | 150 | 32 | 32 | · | "Advanced Generate Every dial: institutions, services, trade." | "Basic Generate Character + foundations. The rest is rolled." and "Advanced Generate Every dial: institutions, services, trade." |
| create-basic | 11 | 11 | 269 | 97 | 92 | · | "Generate Draft" | "Generate Draft" |
| create-advanced | 16 | 11 | 405 | 120 | 115 | · | "Generate Draft" | "Generate Draft" |
| library-anon | 12 | 12 | 182 | 68 | 56 | 7 | "New settlement" | "New settlement" |
| library-empty | 12 | 12 | 191 | 76 | 62 | 7 | "Upgrade Available at launch" | "Upgrade Available at launch" |
| library | 11 | 12 | 103 | 36 | 19 | 8 | "Upgrade Available at launch" | "Upgrade Available at launch" |
| screen | 8 | 8 | 47 | 6 | 6 | · | "DM view" | "DM view" |
| realm | 4 | 4 | 29 | 6 | 6 | · | none | none |
| compendium | 7 | 8 | 107 | 52 | 40 | · | none | none |
| compendium-tiers | 16 | 16 | 134 | 33 | 25 | 3 | "Back" | "Back" |
| compendium-economy | 7 | 7 | 126 | 48 | 44 | · | "Back" | "Back" |
| compendium-powers | 13 | 13 | 434 | 122 | 93 | 15 | "Back" | "Back" |
| compendium-institutions | 12 | 12 | 4933 | 679 | 575 | 100 | "Back" | "Back" |
| compendium-magic-and-religion | 8 | 8 | 152 | 48 | 44 | · | "Back" | "Back" |
| compendium-stress | 9 | 9 | 190 | 67 | 63 | · | "Back" | "Back" |
| compendium-calamity | 6 | 7 | 81 | 10 | 6 | · | "Back" | "Back" |
| compendium-neighbours | 13 | 14 | 90 | 24 | 14 | 6 | "Back" | "Back" |
| compendium-operations | 11 | 11 | 1672 | 269 | 167 | 84 | "Back" | "Back" |
| compendium-living-world | 9 | 9 | 422 | 65 | 43 | 18 | "Back" | "Back" |
| compendium-a-z | 8 | 8 | 544 | 260 | 256 | · | "Back" | "Back" |
| compendium-entry | 13 | 13 | 434 | 122 | 93 | 15 | "Back" | "Back" |
| compendium-custom | 6 | 6 | 48 | 16 | 7 | · | "Back" | "Back" |
| gallery-empty | 8 | 8 | 305 | 160 | 151 | · | "Forge your own" and "Forge your own" | "Filters" |
| gallery | 10 | 10 | 544 | 191 | 187 | · | "Forge your own" | "Filters" |
| gallery-maps | 8 | 8 | 48 | 11 | 7 | · | "Forge your own" | "Forge your own" |
| gallery-campaigns | 8 | 8 | 48 | 11 | 7 | · | "Forge your own" | "Forge your own" |
| gallery-hub-war | 6 | 7 | 300 | 41 | 16 | · | "0 votes" and "2 votes" and "3 votes" and "4 votes" and "5 votes" | "0 votes" and "2 votes" and "3 votes" and "4 votes" and "5 votes" |
| gallery-hub-terrain | 6 | 7 | 300 | 41 | 16 | · | "0 votes" and "2 votes" and "3 votes" and "4 votes" and "5 votes" | "0 votes" and "2 votes" and "3 votes" and "4 votes" and "5 votes" |
| gallery-hub-tier | 6 | 7 | 300 | 41 | 16 | · | "0 votes" and "2 votes" and "3 votes" and "4 votes" and "5 votes" | "0 votes" and "2 votes" and "3 votes" and "4 votes" and "5 votes" |
| pricing | 12 | 11 | 335 | 147 | 118 | · | "$9.99 $0.17/ea 17% OFF 60 CREDITS Available at launch" | "$9.99 $0.17/ea 17% OFF 60 CREDITS Available at launch" and "$19.99 $0.13/ea 34% OFF 150 CREDITS Available at launch" |
| checkout-success | 4 | 4 | 39 | 9 | 8 | · | "Email support" | "Email support" |
| auth-modal | 10 | 10 | 180 | 59 | 39 | · | "Sign in" (dialog) and "Continue with Discord" (dialog) and "Continue with Google" (dialog) and "Email me a sign-in link" (dialog) | "Sign in" (dialog) and "Continue with Discord" (dialog) and "Continue with Google" (dialog) and "Email me a sign-in link" (dialog) |
| signin | 8 | 8 | 83 | 34 | 15 | · | "Sign in" and "Continue with Discord" and "Continue with Google" and "Email me a sign-in link" | "Sign in" and "Continue with Discord" and "Continue with Google" and "Email me a sign-in link" |
| signin-next | 9 | 9 | 86 | 36 | 15 | · | "Sign in" and "Continue with Discord" and "Continue with Google" and "Email me a sign-in link" | "Sign in" and "Continue with Discord" and "Continue with Google" and "Email me a sign-in link" |
| register | 7 | 7 | 66 | 24 | 19 | · | "Create account" | "Create account" |
| reset-password | 7 | 7 | 53 | 16 | 11 | · | "Continue" | "Continue" |
| set-new-password | 8 | 8 | 58 | 20 | 15 | · | "Set new password" | "Set new password" |
| verify-email | 6 | 6 | 44 | 15 | 7 | · | "Go to sign in" | "Go to sign in" |
| confirm-email | 6 | 6 | 44 | 15 | 7 | · | "Go to sign in" | "Go to sign in" |
| account-menu | 7 | 8 | 172 | 45 | 38 | · | "Advanced Generate Every dial: institutions, services, trade." | "Basic Generate Character + foundations. The rest is rolled." and "Advanced Generate Every dial: institutions, services, trade." |
| account-profile | 11 | 10 | 80 | 25 | 25 | · | "Sign Out" | "Sign Out" |
| account-security | 9 | 10 | 113 | 38 | 38 | · | "Sign Out" | "Sign Out" |
| account-subscription | 15 | 15 | 238 | 134 | 86 | · | "Sign Out" | "Sign Out" |
| account-messages | 8 | 8 | 58 | 18 | 18 | · | "Sign Out" | "Sign Out" |
| account-support | 9 | 9 | 112 | 21 | 21 | · | "Sign Out" | "Sign Out" |
| account-data | 11 | 9 | 117 | 33 | 32 | · | "Sign Out" | "Sign Out" |
| account-preferences | 10 | 9 | 79 | 19 | 18 | · | "Sign Out" | "Sign Out" |
| account-ai | 9 | 8 | 123 | 28 | 23 | · | "Sign Out" | "Sign Out" |
| about | 13 | 13 | 309 | 70 | 66 | · | "Forge this exact town" | "Forge this exact town" |
| guide | 17 | 17 | 510 | 130 | 125 | 5 | none | none |
| founders | 7 | 7 | 44 | 12 | 12 | · | none | none |
| first-hundred | 6 | 6 | 50 | 14 | 9 | · | "Forge your first settlement" | "Forge your first settlement" |
| roadmap | 7 | 7 | 110 | 23 | 18 | · | "Forge a settlement" | "Forge a settlement" |
| terms | 6 | 5 | 90 | 12 | 12 | · | none | none |
| refunds | 6 | 5 | 90 | 12 | 12 | · | none | none |
| privacy | 6 | 5 | 72 | 12 | 12 | · | none | none |
| covenant | 5 | 5 | 43 | 8 | 8 | · | none | none |
| bounty | 5 | 5 | 42 | 8 | 8 | · | none | none |
| palette | 9 | 9 | 150 | 37 | 35 | · | "Create PAGE" (dialog) | "Create PAGE" (dialog) |
| feedback | 9 | 10 | 144 | 33 | 28 | · | "Send feedback" (dialog) | "Send feedback" (dialog) |
| surveyor | 6 | 7 | 155 | 37 | 32 | · | "Advanced Generate Every dial: institutions, services, trade." | "Basic Generate Character + foundations. The rest is rolled." and "Advanced Generate Every dial: institutions, services, trade." |
| not-found | 9 | 10 | 122 | 30 | 23 | · | "Forge a town →" | "Forge a town →" |
| route-loading | 4 | 4 | 29 | 5 | 5 | · | none | none |
| route-error | 7 | 7 | 42 | 16 | 5 | · | "Reload" | "Reload" |

At 1440: 4 to 27 text colours a page, median 8 (68 pages). Most: landing 27; guide 17; create-advanced 16; compendium-tiers 16; account-subscription 15; compendium-powers 13.

## (b) Each family: every meaning it carries today, with counts

Uses on every page counted together; each cell: uses at 1440 / at 390, and (in brackets) pages at 1440 where it occurs. The cell in **bold** is the family's one meaning by item 7.

| family | the main action | structure | danger | the AI register | paid or launch | success | a link in running text | a tier's own ink | data | a control's own chrome | decoration | unclassed | all | in its one meaning |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gold | **300 / 290 (41)** | 586 / 640 (68) | 17 / 17 (4) | 19 / 19 (5) | 144 / 141 (11) | 5 / 5 (1) | 16 / 16 (6) | 53 / 7 (6) | 30 / 29 (7) | 1460 / 1271 (64) | 329 / 320 (16) | 130 / 126 (19) | 3089 | 300 (10%) |
| reds | 48 / 48 (8) | **43 / 36 (6)** | **22 / 22 (8)** | · | · | 1 / 1 (1) | · | · | 1 / 1 (1) | · | 38 / 33 (6) | 24 / 23 (5) | 177 | 65 (37%) |
| green | · | 32 / 30 (7) | · | · | 8 / 8 (1) | **·** | · | 77 / 77 (20) | · | · | 15 / 15 (4) | 4 / 3 (3) | 136 | 0 (0%) |
| purple | · | 184 / 175 (6) | · | 7 / 0 (1) | **97 / 97 (5)** | · | · | 1 / 1 (1) | · | · | 103 / 102 (6) | 24 / 22 (5) | 416 | 97 (23%) |
| slate | · | 14 / 13 (4) | · | **16 / 16 (4)** | · | · | · | 30 / 30 (1) | · | 6 / 0 (1) | 3 / 2 (3) | 4 / 3 (2) | 73 | 16 (22%) |
| blue | · | 87 / 87 (4) | · | · | · | · | · | 1 / 1 (1) | · | 6 / 6 (1) | 104 / 104 (6) | 44 / 44 (3) | 242 | none (no meaning under item 7) |
| lavender | · | · | · | · | · | · | · | · | · | · | · | · | 0 | none (no meaning under item 7) |
| pink | · | · | · | · | · | · | · | · | · | · | · | · | 0 | none (no meaning under item 7) |
| amber | · | 10 / 10 (2) | 1 / 1 (1) | · | · | · | · | 1 / 1 (1) | · | 1 / 1 (1) | 5 / 5 (4) | 9 / 8 (5) | 27 | none (no meaning under item 7) |
| neutral | 113 / 139 (43) | 3916 / 3680 (64) | 67 / 65 (16) | 200 / 194 (68) | 246 / 257 (68) | 51 / 51 (16) | 8 / 8 (4) | 118 / 95 (33) | 168 / 163 (25) | 1568 / 1791 (68) | 1527 / 1291 (68) | 5416 / 5325 (68) | 13398 | not ruled |

The same at 1440, by role (text, border, fill, and the two additions):

| family | text | border | fill | gradient | svg |
|---|---|---|---|---|---|
| gold | 922 | 1609 | 458 | 70 | 30 |
| reds | 76 | 66 | 34 | · | 1 |
| green | 24 | 95 | 17 | · | · |
| purple | 132 | 140 | 108 | 36 | · |
| slate | 14 | 47 | 12 | · | · |
| blue | 106 | 31 | 105 | · | · |
| lavender | · | · | · | · | · |
| pink | · | · | · | · | · |
| amber | 16 | 8 | 3 | · | · |
| neutral | 7952 | 3787 | 1144 | 371 | 144 |

Each family's tokens and literals at 1440 (the ten most used):

| family | tokens and literals, uses |
|---|---|
| gold | `color['gold-500']` 866, `legacy.BORDER_STRONG` 720, `color['gold-800']` 551, `#c9a24c/0.09` 169, `color['gold-700']` 113, `swatch['#7A5A1A']` 105, `#a0762a/0.50` 104, `color['gold-400']` 95, `#7a5a1a/0.09` 88, `#a0762a/0.25` 68 |
| reds | `swatch['#8B1A1A']` 69, `color['red-600']` 57, `#8b1a1a/0.09` 18, `swatch['#8B2E2E']` 18, `color['red-100']` 12, `swatch['#8A3010']` 1, `#8a3010/0.08` 1, `#8b1a1a/0.08` 1 |
| green | `color['green-600']` 80, `swatch['#1A4A2A']` 25, `#1a4a2a/0.09` 12, `swatch['#1A5A28']` 6, `#2a7a2a/0.15` 4, `swatch['#2A7A2A']` 3, `color['green-700']` 2, `semantic.successBg` 2, `#1a5a28/0.08` 1, `semantic.tintGreenSurface` 1 |
| purple | `swatch['#3A1A7A']` 130, `#3a1a7a/0.09` 71, `swatch['#4A1A4A']` 65, `color['launch-700']` 48, `#4a1a4a/0.09` 30, `color['launch-sheen']` 12, `color['launch-800']` 12, `color['launch-900']` 12, `#7b4fcf/0.35` 4, `#a064dc/0.35` 4 |
| slate | `color['slate-500']` 34, `#5a6e82/0.25` 20, `color['slate-700']` 7, `color['slate-100']` 6, `#5a6e82/0.08` 5, `#5a6e82/0.04` 1 |
| blue | `#1a3a7a` 132, `#1a3a7a/0.09` 60, `#1a3a7a/0.08` 43, `semantic.info` 5, `semantic.infoBg` 1, `#1a3a7a/0.05` 1 |
| lavender |  |
| pink |  |
| amber | `#e0b070` 8, `swatch['#7A4F0F']` 6, `swatch['#5A3A00']` 5, `#9a4a16` 2, `#6a4a1c` 1, `#a05010` 1, `#6a3a1a` 1, `swatch['#8A5010']` 1, `#6a3a1a/0.08` 1, `#8a5010/0.08` 1 |

## (d) Blue, lavender, pink and amber today (1440, by source)

Item 7 gives these families no meaning; the roadmap (371) says lavender, light blue, pink and the browser's own blue leave. Every use at 1440, by the line that sets it. The rule sets alpha aside, so the roadmap's lavender (the violet `#7C3AED` at 6 to 25 per cent) falls in PURPLE by hue; its uses are listed here too, under its own name, and are also counted as purple in (b) and (c). The roadmap's own list, and where the sliders' hues and the tier names' inks stand, follow under NOTES.

| family | where the colour is set | token or literal | meaning by the rule | uses | pages |
|---|---|---|---|---|---|
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:100 `border: '1px solid rgba(124,58,237,0.15)',` | #7c3aed/0.15 4 | paid 4 | 4 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:90 `color: swatch['#7C3AED'] }}>Cartographer unlocks:</b> unlimited saves,` | swatch['#7C3AED'] 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:107 `color: swatch['#7C3AED'] }}>` | swatch['#7C3AED'] 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:118 `color: swatch['#7C3AED'] }}>Try Narrate.</b> Turn this town's data` | swatch['#7C3AED'] 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:87 `borderTop: '1px solid rgba(124,58,237,0.20)',` | #7c3aed/0.20 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:86 `background: 'rgba(124,58,237,0.06)',` | semantic.tintVioletSurface 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:99 `background: 'rgba(124,58,237,0.06)',` | semantic.tintVioletSurface 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:115 `borderTop: '1px solid rgba(124,58,237,0.25)',` | swatch['#7C3AED40'] 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/AccountSubscriptionSection.jsx:114 `background: 'rgba(124,58,237,0.10)',` | semantic.tintVioletSurfaceHi 1 | paid 1 | 1 | account-subscription |
| violet #7C3AED (purple by hue) | src/components/account/ReferralRedeemBlocks.jsx:193 `background: TINT_VIOLET, padding: SP.lg,` | semantic.tintVioletSurface 1 | paid 1 | 1 | account-subscription |
| blue | src/components/compendium/primitives.jsx:18 (element) | #1a3a7a 60 | structure 60 | 60 | compendium-entry, compendium-institutions, compendium-powers |
| blue | src/components/compendium/primitives.jsx:18 `background:`${color}18`, padding:'1px 6px', letterSpacing:'0.05em', textTransform:'upperca` | #1a3a7a/0.09 60 | decoration 60 | 60 | compendium-entry, compendium-institutions, compendium-powers |
| blue | src/components/compendium/RegistryHubs.jsx:131 `color: o.undoToken ? '#1a3a7a' : MUT, padding: '1px 6px' }}>` | #1a3a7a 42 | unclassed 42 | 42 | compendium-operations |
| blue | src/components/compendium/RegistryHubs.jsx:130 `background: o.undoToken ? '#1a3a7a14' : (swatch['#E8E2D6']),` | #1a3a7a/0.08 42 | decoration 42 | 42 | compendium-operations |
| blue | src/components/compendium/RegistryHubs.jsx:167 `border: `1px solid ${BOR}`, borderLeft: '3px solid #1a3a7a', padding: '8px 10px' }}>` | #1a3a7a 16 | structure 16 | 16 | compendium-living-world |
| blue | src/components/compendium/CatalogTabs.jsx:150 `border:`1px solid ${BOR}`, borderLeft:`3px solid ${CAT_COLORS[a.cat]\|\|GOLD}`, padding:'10p` | #1a3a7a 10 | structure 10 | 10 | compendium-entry, compendium-powers |
| blue | src/components/primitives/Button.jsx:190 `border: `1px solid ${v.border}`,` | semantic.info 4 | control 4 | 4 | library |
| blue | src/components/compendium/primitives.jsx:43 `borderLeft:`3px solid ${accent}`,` | #1a3a7a 1 | structure 1 | 1 | compendium-living-world |
| blue | src/components/compendium/primitives.jsx:45 `background: lead ? `${accent}0d` : 'transparent',` | #1a3a7a/0.05 1 | decoration 1 | 1 | compendium-living-world |
| blue | src/components/compendium/CatalogTabs.jsx:252 `color:r.color, minWidth:105, flexShrink:0, background:`${r.color}14`, padding:'2px 7px', t` | #1a3a7a 1 | unclassed 1 | 1 | compendium-neighbours |
| blue | src/components/compendium/CatalogTabs.jsx:252 `background:`${r.color}14`, padding:'2px 7px', textAlign:'center' }}>{r.label}</span>` | #1a3a7a/0.08 1 | decoration 1 | 1 | compendium-neighbours |
| blue | src/components/compendium/CatalogTabs.jsx:77 `color:meta.color}}>{SIZE_LABEL[t.id] \|\| t.label}</div><div style={{fontSize:chromeFontSize` | #1a3a7a 1 | tier 1 | 1 | compendium-tiers |
| blue | src/components/compendium/CatalogTabs.jsx:85 `color:SEC, lineHeight:1.5 }}>{desc}</span>` | #1a3a7a 1 | unclassed 1 | 1 | compendium-tiers |
| blue | src/components/primitives/Button.jsx:170 (element) | semantic.info 1 | control 1 | 1 | library |
| blue | src/styles/a11y.css:112 `.sf-btn` | semantic.infoBg 1 | control 1 | 1 | library |
| amber | src/components/primitives/Card.jsx:47 `border: `1px solid ${v.border}`,` | #e0b070 8 | structure 8 | 8 | library-anon, library-empty |
| amber | src/components/HowToUse.jsx:257 `color:swatch['#5A3A00'], lineHeight:1.6, margin:0, fontStyle:'italic' }}>Looking for a spe` | swatch['#5A3A00'] 5 | unclassed 4, danger 1 | 5 | guide |
| amber | src/components/compendium/CatalogTabs.jsx:252 `color:r.color, minWidth:105, flexShrink:0, background:`${r.color}14`, padding:'2px 7px', t` | #6a3a1a 1, swatch['#8A5010'] 1 | unclassed 2 | 2 | compendium-neighbours |
| amber | src/components/compendium/CatalogTabs.jsx:252 `background:`${r.color}14`, padding:'2px 7px', textAlign:'center' }}>{r.label}</span>` | #6a3a1a/0.08 1, #8a5010/0.08 1 | decoration 2 | 2 | compendium-neighbours |
| amber | src/components/guidance/SurveyorNote.jsx:54 `color: ACCENT }}>` | swatch['#7A4F0F'] 2 | decoration 2 | 2 | library-anon, library-empty |
| amber | src/components/guidance/SurveyorNote.jsx:59 `color: ACCENT,` | swatch['#7A4F0F'] 2 | structure 2 | 2 | library-anon, library-empty |
| amber | src/components/guidance/SurveyorNote.jsx:67 `color: ACCENT, fontFamily: 'Georgia, serif', fontStyle: 'italic', textAlign: 'right' }}>` | swatch['#7A4F0F'] 2 | unclassed 2 | 2 | library-anon, library-empty |
| amber | src/components/compendium/CatalogTabs.jsx:77 `color:meta.color}}>{SIZE_LABEL[t.id] \|\| t.label}</div><div style={{fontSize:chromeFontSize` | #a05010 1 | tier 1 | 1 | compendium-tiers |
| amber | src/components/primitives/StateBadge.jsx:76 `color: k.fg,` | #6a4a1c 1 | unclassed 1 | 1 | landing |
| amber | src/components/primitives/Button.jsx:170 (element) | #9a4a16 1 | control 1 | 1 | library |
| amber | src/components/settlements/HealthPip.jsx:40 `background: pip.color, flexShrink: 0, display: 'inline-block' }}` | #9a4a16 1 | decoration 1 | 1 | library |

---

NOTES

# The roadmap on colour, and where each named hue stands in `src/` today

Source: `git show origin/lane/chair-2026-11-08:docs/chair/2026-12-05/sixteenth/site-look-research/roadmap/SITE-ROADMAP-DRAFT.md` (1,531 lines). Line numbers are the roadmap's own. Quotes are exact. `src/` was read on branch `lane/rebuild-hues-2026-12-08`.

## (a) Section 3.1, "Colour", entire (roadmap 360-371)

> 360: Colour
> 362: | | |
> 363: |---|---|
> 364: | Ours | 9 text colours on the median page; 19 on the landing, 15 on Advanced, 24 to 28 on the two frames (anatomy). 572 hex values in source (ASSETS:55-61). Gold, red, green and purple each carry three or four meanings (ASSETS:63-72; `tables/look-all.tsv` line 22). 23% of text fails contrast on the median page (cross/signs-by-site) |
> 365: | Class 1 alone | 7 (5 to 14). One colour tied to the main action at each site (2.3). 0% failing contrast at the median of five sites |
> 366: | Weighted | 7; 2% |
> 367: | All alike | 5.5; 2% |
> 368: | The law | Four registers (BB:30-41); three parchment tones (BB:75-76); slate for AI; purple for launch; contrast floors (OC:61-62). Nothing says that a hue carries one meaning |
> 369: | Verdict | A gap in the law to fill (item 7) |
>
> 371: The fill proposed: gold for the one main action of a page; oxblood for structure and for danger; slate for AI; purple for paid and launch, as he ruled; green for success only. What leaves: the four hues of the priority sliders, the five inks of the tier names, lavender, light blue, pink, and the browser's own blue. The contrast gap needs no new law: OC:61-62 already forbids it, and most of it is text set over paint.

The same figures appear elsewhere in the roadmap:
- 194 (table 2.2): "| Text colours on the median page | 9 | 7 (5 to 14) | 7 | 5.5 | same |"
- 314 (2.6): "Colours. 572 different hex values in source, 2,376 uses, 387 of them outside the token files (ASSETS:55-61). 5 to 28 text colours a page."

Figures for single pages:
- Landing: "Text colours 19 against 7, 7, 7" (617).
- Basic: "8 text colours" (634).
- Advanced: "15 text colours (anatomy house/06); one file hard-codes 14 colours" (668). Also "Text colours 15 against 7, 5, 5" (670).
- The wait: "9 text colours" (685).
- Compendium entry: "15 or 16 text colours" (812).
- Public frames: "text colours 24.5 against 4 and 4" (867).
- About family: "Text colours 15 against 6.5, 4, 4" (994).

## (b) Section 7.1, item 7, entire (roadmap 1417)

> 1417: | 7 | One meaning for each hue | 9 text colours on our median page against 7, 7, 5.5; five meanings of colour on one Account screen (house/31) | Gold for the one main action. Oxblood for structure and for danger. Slate for the AI register. Purple for what is paid and for launch, as he ruled. Green for success only | As recommended |

How the roadmap sequences and guards it:
- Wave 3 (1488): "| 3 | One meaning for each hue (item 7) | `rawColorLiteral`, `forkedColorBaseline`; the kill list's rgba ceiling, 158 | Create's Advanced form | both colour baselines, down; the rgba ceiling, down | nothing; item 7 is decided |"
- Stored figures (1470): "the tests' own baselines are read at the start of wave 3".
- Checks (1510): "The kill list's ceilings and the two colour baselines may only fall".
- Violet (1359, also 891 and 946): "the purple launch skin he ruled, and a violet stop in a gold button | counted and left alone".

## (c) What leaves, what each becomes, and where each stands in `src/` today

### 1. The priority sliders' hues
- Roadmap 371: "What leaves: the four hues of the priority sliders".
- Roadmap 668: "Four priority sliders in four hues (ASSETS:63-72)."
- Roadmap 673, what it becomes: "Take out | 1. Three of the four slider hues: the class 1 sites tie a colour to an action or a state, never to a kind of setting". The roadmap does not name the one hue that stays.
- **Today**, `src/components/generate/PrioritySliders.jsx:33-39` defines FIVE rows, each with its own accent through `swatch`:
  - Economy `#A0762A`
  - Military `#8B1A1A`
  - Magic `#5A2A8A`
  - Religion `#1A5A28`
  - Criminal `#4A1A4A`
- Each accent is used as the range's `accentColor` (:70) and as the band label's text colour (:72).
- The Magic row is hidden when magic does not exist (:55), so four show in a world without magic.

### 2. The tier names' inks
- Roadmap 371: "the five inks of the tier names".
- Roadmap 817 (4.E, the Compendium), what it becomes: "3. The five inks of the tier names; one ink. Each class 1 site gives a colour one meaning". No ink is named.
- **Today**, the nearest match is `src/components/compendium/CatalogTabs.jsx:54-61`, `TIER_META`. It has SIX entries, each used as the tier name's colour (:79 `color:meta.color`):
  - thorp `'#8b1a1a'`
  - hamlet `'#a05010'`
  - village `ECON_TXT`, which is `swatch['#7A5A1A']` (:28)
  - town `'#1a5a28'`
  - city `'#1a3a7a'`
  - metropolis `'#4a1a6a'`
- The fallback is `GOLD` (:70).
- These are five raw literals plus one swatch. The roadmap does not cite this file, so the match is inferred.
- Other places use the same inks:
  - Trade-route names (:82): `#6b5340`, ECON_TXT, `#1a3a7a`, `#1a5a28`, `#8b1a1a`, `#4a1a4a`.
  - Threat names (:89): `#1a5a28`, ECON_TXT, `#8b1a1a`.
  - The "Core" tag (:360): `#1a3a7a`.

### 3. Lavender
- Roadmap 371: "lavender".
- Roadmap 829: "The gate: a lavender box with an empty lavender circle".
- Roadmap 834, what it becomes: "Take out | … 2. The lavender box and its empty circle, which the kill list counts as a tinted callout". No replacement is named.
- **Today**, `src/components/compendium/CustomContentGate.jsx`:
  - The box background: `linear-gradient(135deg, rgba(124,58,237,0.06) 0%, rgba(160,118,42,0.06) 100%)` (:25).
  - The box border: `1px solid rgba(124,58,237,0.25)` (:26).
  - The circle: `rgba(124,58,237,0.12)` (:31).
- rgba(124,58,237) is `#7C3AED`. Its swatch keys are at `src/design/tokens.js:323` (`'#7C3AED'`) and :230-231 (`'#7C3AED12'`, `'#7C3AED40'`).
- The same violet is in the studio's "purple labels": `CustomContent.jsx:606` `borderLeft:'3px solid #7c3aed'` and :609 `<Tag label="Custom" color='#7c3aed'/>`.
- A grep for `7c3aed` or `124,58,237` finds 47 lines across 20 files in `src/`.

### 4. Light blue
- Roadmap 371: "light blue".
- Roadmap 829: "a light-blue Sign in" and "a light-blue Add".
- Roadmap 884: "a light-blue Surveyor card".
- Roadmap 889, what it becomes: "2. The third card's own light-blue style; one style for all plans."
- Roadmap 834: "1. Three of the four button styles: R6 asks for one main button a page".
- **Today**, all three "light blue" surfaces are the SLATE (AI) tokens. Item 7 keeps slate for AI.
  - The Sign in button is `<Button variant="ai">`, `CustomContentGate.jsx:68`. The Add button is `CustomContent.jsx:500`.
  - The `ai` variant, `src/components/primitives/Button.jsx:51-54`, is bg `SLATE_BG`, fg `SLATE_DEEP` and border `SLATE`.
  - The Surveyor card, `src/components/pricing/PricingBands.jsx:78-80` and :89-90, uses `SLATE` and `SLATE_BG` as background and border, with the badge text in `SLATE_DEEP` (:101).
  - Token values: `slate-100 '#E4E9EE'`, `slate-500 '#5A6E82'` and `slate-700 '#435463'` (`src/design/tokens.js:78-80`). The legacy aliases are at tokens.js:703-705.
- A true blue also exists. The `info` Button variant (Button.jsx:81-84) uses `BLUE '#2a3a7a'` and `BLUE_BG '#f0f4ff'` (tokens.js:177-178, :266-267; legacy :716-717).

### 5. Pink
- Roadmap 371: "pink".
- Account, roadmap 939: "Sign Out as a pink bar the width of the card (house/29)".
- Roadmap 944, what it becomes: "2. The pink bar, one more colour with no meaning of its own (item 7)." No replacement is named.
- Error box, roadmap 465: "The error box is a pink rounded alert (house/48)". Roadmap 1181: "a stock pink rounded alert".
- Roadmap 1186, what it becomes: "Take out | The pink, when the law's deferral of this box lifts (DC:101-102); a ruled note in rubric takes its place".
- **Today**, the Sign Out bar is `src/components/AccountPage.jsx:562`, `<Button variant="danger" size="lg" fullWidth>`. The `danger` variant (Button.jsx:45-48) is bg `RED_BG`, fg and border `RED`. Their values are `red-100 '#F4DEDE'` and `red-600 '#A23434'` (tokens.js:107-108; legacy :708-709).
- **Today**, the error box is `src/App.jsx:773-777`:
  - Border `1px solid ${swatch.danger}`, background `swatch.dangerBg`, colour `swatch.danger` (:774).
  - The values are `danger: '#8b1a1a'` and `dangerBg: '#fdf4f4'` (tokens.js:262-263).
  - A `Button variant="danger"` Reload sits inside it (:782).

### 6. The browser's own blue (and visited purple)
- Roadmap 371: "the browser's own blue".
- Roadmap 1043: "with links in the browser's own blue over a painted ground (house/39, 40)".
- Roadmap 1048, what it becomes: "3. The browser's blue (the defect)".
- Roadmap 1208: "| P1 | Links in the browser's own blue on a painted ground | Terms, Privacy | house/39, 40; ASSETS:63-72 |". It is sent to the defects lane, wave 0 (1485).
- The roadmap names no colour for it. It never says "visited" or "link blue": a grep for `visited` in the roadmap finds nothing.
- **Today**, it is cured in this tree. `src/components/legal/LegalPage.jsx:52-54` defines `LegalLink` with `color: BODY, textDecoration: 'underline'`. BODY is `ink-600 '#4A3B22'` (tokens.js:52, :684). It is used at `TermsPage.jsx:101, 201, 228` and `PrivacyPage.jsx:137`. The cure landed in commit `cee5adcb4` (2026-12-06), "fix(site-defects C, P1): the links on Terms and Privacy are the body ink, underlined".
- No `:visited` or `:link` rule exists anywhere in `src/`. The only global anchor rule is `src/styles/organic.css:96`, `.oc-prose a { color: inherit; … text-decoration-color: var(--_rubric); }`. An anchor elsewhere with no colour of its own still takes the browser default.

### What stays, as the roadmap names it
- Purple for paid and launch: the `launch-500 '#6B4FB8'` family (tokens.js:93; contrast.test.js:56-62).
- Slate for AI (tokens.js:78-80).
- The violet launch skin "counted and left alone" (1359).


# E-tests: the four guards, read whole and run alone (2026-12-08)

Tree: /home/user/settlement-engine, branch `lane/rebuild-hues-2026-12-08`. Each run was `sh scripts/gate-tail.sh npx vitest run <file>`, one file per run, not piped.

| Test | Exit | Files | Tests |
|---|---|---|---|
| tests/lint/rawColorLiteral.test.js | 0 | 1 passed | 18 passed (18) |
| tests/lint/forkedColorBaseline.test.js | 0 | 1 passed | 2 passed (2) |
| tests/design/contrast.test.js | 0 | 1 passed | 78 passed (78) |
| tests/lint/pageClashCensus.walker.test.js | 0 | 1 passed | 4 passed (4), 31.4 s |

## 1. tests/lint/rawColorLiteral.test.js (297 lines; the rule is in scripts/eslint-plugin-visual-budget.js)

**What it holds.** It has two parts.
- A RuleTester proof for the rule `visual-budget/no-raw-color-literal` (:38-54): 7 valid cases and 4 invalid.
- An occurrence budget over the whole `src/` tree (:231-241). The walk covers `.js/.jsx/.ts/.tsx` files only (:186), so CSS files are not scanned. It skips token-definition files: `design/tokens`, `components/theme` and anything under `src/design/` (:180, :235).
- It counts string `Literal`s whose whole value is a pure hex `/^#[0-9a-fA-F]{3,8}$/` (:179, :213).
- It counts pure-hex template chunks as a separate population (:219-220).
- Allowed: the `swatch['#HEX']` member access (:214-217), `rgba(...)` strings, `var(--…)`, and a hex inside a longer string such as a gradient or a `1px solid #abc` border (:42-44, :287-291).
- The rule is NOT wired into the lint gate. It would emit about 1500 warnings (:11-13). Only the budget enforces it.

**Present figures.**
- `BUDGET = 1193` (:127), exact equality (:252-258).
- `TEMPLATE_BUDGET = 1` (:132), exact. That one occurrence is named as `src/components/ConfigurationPanel.jsx:200` (:131).
- Non-vacuity floor: at least 200 parsed src files (:249).
- 4 control arms (:271-297).
- The run passed, so the measured count is exactly 1193 literals and 1 template.

**How a figure may move.** On a shrink, lower BUDGET with a dated note: "Lower on a shrink; never raise" (:127, :255-257). Exact equality was adopted on 2026-08-16 so that an unbanked shrink reds (:133-139). Raises have happened twice, each ledgered as an exception: 1427→1450 (:168-171) and 1403→1405 (:146-152).

**What it does NOT hold that matters for "one meaning per hue".**
- It counts raw hexes. It never asks which hue a hex is or what it means.
- Moving a literal onto a token or onto `swatch['#HEX']` lowers the count whatever the hue. U10 added a new token to tokens.js to do exactly this (:108-111).
- A violet written as `rgba(124,58,237,0.25)` is not counted (:42). An example is `src/components/compendium/CustomContentGate.jsx:25-26,31`.
- A hex inside a longer string is not counted, and neither is anything in token files or in `src/design/**`.
- It does not count text colours per page.

## 2. tests/lint/forkedColorBaseline.test.js (60 lines; register scripts/.forked-color-baseline.json)

**What it holds.**
- Scope: files under `src/components/` only (:42). Token sources are excluded (:31, :44).
- Comments are stripped before matching (`commentsOnly`, :25, :45).
- `FORK_RE` (:30) flags a line that binds `const/let/var NAME = '#hex'` (quoted, 3 to 8 hex digits).
- The baseline must EQUAL the set of files that still fork (:51-55). It may not exceed its ceiling (:57-59).
- The lint twin is `visual-budget/no-forked-color-const`, an error in `eslint.config.js:754-762`. That rule exempts the baseline files (plugin :156).

**Present figures.**
- `BASELINE_CEILING = 0` (:28).
- `scripts/.forked-color-baseline.json` is `[]`, 0 entries (line 1).
- The run passed, so 0 files under src/components fork a hex.

**How a figure may move.** "lower it as files are cleaned; never raise it" (:28). It is already at 0, so it cannot fall further.

**What it does NOT hold.**
- A const routed through `swatch` is not a fork. Examples are `ECON_TXT = swatch['#7A5A1A']` (CatalogTabs.jsx:28) and the PrioritySliders accents (PrioritySliders.jsx:33-39).
- Object maps of hexes are not forks, such as `TIER_META` (CatalogTabs.jsx:54-61) and `TIER_COLOR` (PantheonPanel.jsx:32).
- Inline JSX and template literals are not matched.
- Files outside `src/components/` are not scanned, such as `src/App.jsx` and `src/pdf/**`.
- It says nothing about hue or meaning.

## 3. tests/design/contrast.test.js (534 lines)

**What it holds.** A WCAG ratio is computed from 6-digit hex only (:69-83). The floors are `AA_TEXT = 4.5` (:85) and `AA_UI = 3.0` (:86). It imports token values from `src/components/theme.js` (:18-25), `src/design/tokens.js` (:50), `src/design/organic/{ink,rubrication,instruments,lampTones}.js` (:33-38) and `BAND_COLOR` (:46).

Pairs checked:
- Operator badge: 1 pair (:89-91).
- Button variants: 9 pairs at 4.5 (:96-106). They are primary INK/GOLD, gold, warning, danger RED/RED_BG, ai SLATE_DEEP/SLATE_BG, aiSolid white/SLATE, success GREEN/GREEN_BG, **info BLUE/BLUE_BG** (:104; BLUE `#2a3a7a`, tokens.js:177) and launch gold-400/launch-sheen.
- Badge tones: 3 pairs (:130-134).
- Pricing gold mark at 3:1: 1 pair (:150-152).
- Launch register: 2 text pairs and 3 rules (:163-174).
- Launch skin: 4 pairs plus token identity (:186-208).
- Border: 2 pairs (:211-215).
- `BAND_COLOR`: 4 entries on CARD (:219-223). They are Stable `#1a5a28`, Strained `#8a5e10`, Vulnerable `#9a4a16` and Critical `#8b1a1a` (src/domain/state/bands.js).
- Threat pills: 3 pairs (:237-241).
- Compendium econ text: 2 pairs (:259-262).
- Resource chips: 2 pairs (:273-276).
- ServicesTab tints: 4 pairs plus 2 (:294-310).
- Organic ink: 4 steps × 3 grounds (:321-328).
- Rubric: 2 roles × 2 grounds (:340-345). Rubric `#8B2E2E`, entry `#6A511F`.
- Field mode: 4 steps × 2 grounds, plus 2 field-rubric roles (:356-366).
- Lamp accents: 4 (:383-394).
- Landing eyebrows: 3 (:409-418).
- Instrument fills: 9 ratios (:431-451).
- Painted header: 7 ratios (:492, :496-498, :511, :531-532) plus 3 source regex pins on AccountMenu.jsx and ArrowControl.jsx, and 1 anchored absence on ArrowHeader.jsx (:488-534).

Negative controls (asserted to FAIL as text) include: white on GOLD (:114, :125), GOLD on GOLD_SOFT and SLATE on SLATE_BG (:141-142), GOLD on CARD at 3:1 (:154), GOLD on the launch grounds (:176-178), `#C87060` (:248), `#A0762A` (:264), `#D08020` (:399, :422), GREEN and SLATE as eyebrows (:420-421), the hairline (:330), and the house focus bronze `#a0762a` read from `src/styles/a11y.css` (:529-532).

**Present figures.**
- 4.5:1 for text and 3:1 for UI.
- 78 tests in the run.
- Required ratios at least 12:1 for INK on PARCH_100 (:511).
- No ceiling or count: the floors are fixed WCAG values.

**How a figure may move.** There is no ratchet. The pairs follow the imported tokens, so a token edit re-runs automatically. One hue-distinctness assertion exists: rubric oxblood `!==` RED (:346-348).

**What it does NOT hold.**
- It proves legibility of named pairs. It never checks which hue a surface uses or for what meaning.
- It pins a blue `info` Button variant as legible (:104). It pins violet launch pairs and slate both as an AI fill (:102) and as the "elevated" account rule (:495-504).
- Colours outside its pairs are never measured. Examples are `#7C3AED` and its rgba lavender, the PrioritySliders accents, the `TIER_META` inks and unstyled link colours.
- It does not count text colours per page.
- The town-map imports (:47-49) are imported but used by no test in the file.

## 4. tests/lint/pageClashCensus.walker.test.js (76 lines; register scripts/.page-clash-census.json, script scripts/page-clash-census.mjs)

**What it holds.** This is not a colour test. It holds the claim-exclusion census: owner pages of corpora C and V that print both sides of a row of `src/domain/facts/claimExclusions.js` (header :1-15).
- The register must bank `pages` 1800 (:91). Every table row must have a register row (:92). Each row needs `towns.length === pages` and `C+V === pages` (:93-96).
- A spawned `--sample --workers=2` render must print "equals the register" and exit 0, within a 900000 ms timeout (:99-101, :107).
- The run must print exactly one refused line, for `V:dp-hamlet-84` with guild (:105-106).
- The anti-vacuity checks require prosperity pages 0 and the guild row banked at V:dp-hamlet-84 (:108-117).
- In-memory plants hold the reader `refusedOnFinal` (:124-135).

**Present figures.**
- Register `pages: 1800` (register :3).
- 14 rows (register :4-104). Every row is 0 except guild, which has pages 1, C 0, V 1 (register :54-62).
- 9 sample births (register :106-118). Only `V:dp-hamlet-84` carries `["guild"]` (:113-115).

**How a figure may move.** The door is `--write`, which is shrink-only: it refuses a rise and writes nothing (header :5-6; register `_doc` :2). A cure lowers the register in its own commit.

**What it does NOT hold.** Nothing about colour, hue, contrast or links. The roadmap lists it as a guard of wave 2, the type floor (roadmap :1487), not of the hue wave.

