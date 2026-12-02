// READER 127-5: the fingerprint's differing fields, line against tip, for one town (F5)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { extractSettlementFingerprint } from 'TREE/src/lib/structuralFingerprint.js';
export function fp(file) { return extractSettlementFingerprint(JSON.parse(gunzipSync(readFileSync(file)).toString())); }
