# The trial of the Enhancement

Not shipped to readers, and run by nobody but the program's builders. It runs the real handler of `generate-narrative` under Deno. Calls to the
provider go through the command line (`claude -p`) with the model and the effort the request names; the database's answers are canned. No key is used
or asked for.

    deno run -A --config deno.json scripts/enhance-trial/run.ts --out <folder> [--only cnocby,town] [--choices quick,fine] [--effort high] [--tag x]
    deno run -A --config deno.json scripts/enhance-trial/check.ts --out <folder>
    deno run -A --config deno.json scripts/enhance-trial/readers.ts --out <folder> [--what contradictions,blind]

- `run.ts` makes the texts: five settlements forged by the engine and the three samples, for each choice. Eight calls at a time at most.
- `check.ts` reads them by program: tokens, letters to a token, seconds, limits met; names and numbers lost, changed or brought in.
- `readers.ts` asks clean readers: which pairs of lines cannot both be true, and which of two unmarked texts they would rather have.

The folder must lie outside the repository: it is public, and no figure of cost or use belongs in it.
