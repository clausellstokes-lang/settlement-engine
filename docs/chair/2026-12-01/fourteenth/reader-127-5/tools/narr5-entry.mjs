// READER 127-5 (6): the edge narrator's prompt payloads, from its own source (supabase/functions/generate-narrative/prompts.ts, the
// prebuilt `_shared/aiGroundingBundle.js` it embeds), bundled for node by esbuild. No model is called and nothing is rebuilt.
export * from 'TREE/supabase/functions/generate-narrative/prompts.ts';
export { buildAiGroundingPayload as edgeGrounding } from 'TREE/supabase/functions/_shared/aiGroundingBundle.js';
