# Unit 3, the draft in hand at the pause (LOOK HOUSES 10, written 02:45 UTC on 2026-12-13)

`unit3.patch` applies on `4d5f3a9b75` by `git apply` and touches four files:
- `tests/ui/institutionsRollProves.test.jsx` and `tests/ui/powerRegisterProves.test.jsx`: one PENDING line each for the owner's
  colon (`OWNERS_COLON`), as ruled at 02:02 UTC. The line raises the live ":" count by the colons the twin prints after its kit
  labels (`.lk-entry__label`, `.lk-fields__label`), counted from those elements (`labelColonsOf`) and never typed as a number.
  The players' rule compares against the live count raised by those colons alone (`withColonsOwed`). The head comment (a) of
  each guard says so.
- `tests/ui/housesLabelColon.test.jsx` (new, this lane's arm): on the twelve houses pages every kit label a value follows ends
  in exactly one colon, the kit's `labelWords`; the contact row prints "Connection:" as the live card does; no twin types a
  colon into a label by hand.
- `src/components/organic/proving/InstitutionsRoll.jsx`: the contact row's comment says what the owner ruled (one colon).
Sha256 of the four files with the patch applied: institutionsRollProves 6d950ba2757ac2ff234907d0ec78e6ffb6a23844c237549a79c590f4762d2a85;
powerRegisterProves b15affba230f7d48920cc79382434ad9f8c9a2d1d322ae509f45b91c32b9a4c1; housesLabelColon
fefe25488c1ddb81243f2748304f06dd6abe6fb5db2b6dc6607a837ea65ba38d; InstitutionsRoll c46bda7dab6623a7536633d73f801e67b0002fb812cd12c0398251d15bec11b4.

THE MEASURE HELD:
- RED FIRST: at `7b6d6a2505` (and through unit 2) `institutionsRollProves` failed 15 and `powerRegisterProves` 13, every fault on ":"
  alone (the owner's city: 74 live against 218 in the roll; 2 live against 8 in the register).
- GREEN WITH THE PATCH (02:30 to 02:44 UTC, by name): `housesLabelColon`, `institutionsRollProves`, `powerRegisterProves`: 47 of 47.
NOT YET DONE (the successor's): one plant per guard (the colon line's apply made empty: red; restored, sha256 equal); the
arm's plant (a hand-typed `label: 'Backs:'` in `InstitutionsRoll.jsx`: the source arm red); the arm's red on the base
`ff035b0a22` (the kit there has no `labelWords`: run the arm with the helper's body as a local stand-in); eslint on the four
files; `presumedThings.walker` by name; then the commit.
