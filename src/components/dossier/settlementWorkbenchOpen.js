import { flag } from '../../lib/flags.js';

/**
 * dossier/settlementWorkbenchOpen.js: WHETHER THE SETTLEMENT WORKBENCH IS OPEN. It is closed (the twenty-sixth chair's order of 2026-12-24): its presses
 * change a settlement by a road of their own, which leaves no line in the Chronicle. While the constant is false no flag opens it, neither from the
 * address nor from a browser's storage. Setting it true gives the flag `settlementWorkbench` its say again and nothing else has to change; owed before
 * that: its writes tell the Chronicle. It is CODE; a test opens it only by a module double of this file.
 */
export const SETTLEMENT_WORKBENCH_OPEN = false;

export const workbenchOpen = () => SETTLEMENT_WORKBENCH_OPEN && flag('settlementWorkbench');
