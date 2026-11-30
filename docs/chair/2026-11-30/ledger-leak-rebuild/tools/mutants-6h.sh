#!/bin/sh
# 6h MUTANTS (the 6h test, tests/security/ledgerLeakPartyAndCampaign.test.jsx, against each mutant alone).
# M is a scratch copy of the cure (a `git archive` of the 6h commit, node_modules linked): never the worktree.
# Results on 6h: H0 (unmutated) 8 of 8 green; H1 2 red, H2 3 red, H3 4 red, H4 2 red: 4 of 4 killed.
M=${M:?a scratch copy of the cure}
G=$M/src/lib/gallery.js; C=$M/src/components/gallery/CampaignWorldView.jsx
run() { (cd $M && npx vitest run tests/security/ledgerLeakPartyAndCampaign.test.jsx > ${OUT:-/tmp}/mut-$1.log 2>&1); r=$?; echo "$1 exit=$r $(grep -E 'Tests ' ${OUT:-/tmp}/mut-$1.log)"; }
cp $G $G.orig; cp $C $C.orig
run H0-cure-unmutated
sed -i 's/      \.\.\.atRestDossier({/      ...sanitizeDossier({/' $G; grep -c "\.\.\.sanitizeDossier({" $G; run H1-party-road-unveiled; cp $G.orig $G
sed -i 's/                settlement: selectedPage,/                settlement: selected.settlement,/' $C; grep -c "settlement: selected.settlement," $C; run H2-campaign-raw-member; cp $C.orig $C
sed -i 's/gallery_member_overrides: writeShareVeil({}, \[\]) });/gallery_member_overrides: {} });/' $G; grep -c "gallery_member_overrides: {} });" $G; run H3-unmarked-not-rest; cp $G.orig $G
sed -i 's/gallery_member_overrides: writeShareVeil({}, \[\]) });/gallery_member_overrides: writeShareVeil({}, []), gallery_share_dm: true });/' $G; grep -c "gallery_share_dm: true });" $G; run H4-dm-door-opened; cp $G.orig $G
cmp $G $G.orig && cmp $C $C.orig && echo restored
