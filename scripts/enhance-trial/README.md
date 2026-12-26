# The trial of the Enhancement

Not shipped to readers, and run by nobody but the program's builders. It runs the real handler of `generate-narrative` under Deno. Calls to the
provider go through the command line (`claude -p`) with the model and the effort the request names; the database's answers are canned. No key is used
or asked for.

    deno run -A --config deno.json scripts/enhance-trial/run.ts --out <folder> [--only cnocby,town] [--choices quick,fine] [--effort high] [--tag x]
    deno run -A --config deno.json scripts/enhance-trial/check.ts --out <folder>
    deno run -A --config deno.json scripts/enhance-trial/readers.ts --out <folder> [--what contradictions,blind]

- `run.ts` makes the texts, of settlements forged by the engine and of the three samples, for each choice. Eight calls at a time at most. `orcs` is the village
  with a field that asks for something new, `veiled` the town with somebody held back from its readers, `later` the town with three things changed, gone on
  from the town's own run (which must stand in the folder).
- `check.ts` reads them by program: tokens, letters to a token, seconds, limits met; names and numbers lost, changed or brought in; who is held back.
- `readers.ts` asks clean readers: which pairs of lines cannot both be true; what the lines of the players tell that only the GM may know; whether what the
  field asked for is there; whether an enhancement goes on from the one before; and which of two unmarked texts they would rather have.

The folder must lie outside the repository: it is public, and no figure of cost or use belongs in it.
