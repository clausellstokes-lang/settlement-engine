# The Roadmap's plants, sourced by plants.sh roadmap (one per arm of tests/design/roadmapGrammar.test.jsx).
plant src/components/howto/RoadmapPage.jsx 's/<div className="sg-sheet sg-sheet--reading">/<div className="sg-sheet">/' $T '(a)'
plant src/components/howto/RoadmapPage.jsx 's/      <p>\{entry.summary\}<\/p>/      <p style={{ fontSize: 13 }}>{entry.summary}<\/p>/' $T '(b)'
plant src/components/howto/RoadmapPage.jsx 's/            <hr className="sg-rule" \/>\n            <section/            <section/' $T '(c)'
plant src/config/pageBackgrounds.js "s/  roadmap: Object.freeze\(\{ wash: 'roadmap', width: 'reading' \}\),\n//" $T '(d)'
