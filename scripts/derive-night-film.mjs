#!/usr/bin/env node
/**
 * scripts/derive-night-film.mjs: THE JOURNEY FILM BY NIGHT (the owner, 2026-12-26: "what about the animations red road can we turn it blue?").
 *
 * public/videos/realm-journey.mp4 is the film that plays when a forging ends. This writes its night copy, public/videos/realm-journey-night.mp4:
 * the same frames at the same pace, the red road and its red star in the blue of the seal and the twine (scripts/lib/nightRoad.mjs). A page in
 * the dark look loads the night copy and never the other; a page in the light look loads the day's (src/components/loadingJourney/journeyProgress.js).
 *
 *   node scripts/derive-night-film.mjs [--out <file>]
 *
 * It needs `ffmpeg` on the machine, which no test and no build does: the film is written once and committed. The day's file stays as it came: it
 * carries a signed C2PA manifest that any change would break. A changed copy cannot carry that manifest, so it carries the plain credit
 * (scripts/inject-ai-provenance.mjs) and its own row in scripts/ai-media-provenance.json.
 */
import { spawn } from 'node:child_process';
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildXmpPacket, injectMp4Xmp } from './inject-ai-provenance.mjs';
import { blueRoad } from './lib/nightRoad.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DAY = 'public/videos/realm-journey.mp4', NIGHT = 'public/videos/realm-journey-night.mp4';
const SIZE = { width: 1920, height: 1080, rate: 24 };
/** Both ways in the colours a browser reads an untagged film of this size in, so that what is not turned comes back as it was. */
const READ = 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc', WRITE = 'scale=out_color_matrix=bt709:in_range=pc:out_range=tv';

const flag = process.argv.indexOf('--out');
const target = flag > 0 ? resolve(process.argv[flag + 1]) : join(ROOT, NIGHT);
const part = `${target}.part.mp4`;

const from = spawn('ffmpeg', ['-v', 'error', '-i', join(ROOT, DAY), '-an', '-vf', READ, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
const to = spawn('ffmpeg', [
  '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${SIZE.width}x${SIZE.height}`, '-r', String(SIZE.rate), '-i', '-',
  '-an', '-vf', WRITE, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-map_metadata', '-1', part,
], { stdio: ['pipe', 'inherit', 'inherit'] });
const ended = (child) => new Promise((done, fail) => { child.on('error', fail); child.on('close', (code) => (code ? fail(new Error(`ffmpeg ended with ${code}`)) : done(undefined))); });
const both = Promise.all([ended(from), ended(to)]);

const bytes = SIZE.width * SIZE.height * 3;
let frame = Buffer.allocUnsafe(bytes), filled = 0, frames = 0;
for await (const chunk of from.stdout) {
  for (let at = 0; at < chunk.length;) {
    const n = Math.min(chunk.length - at, bytes - filled);
    chunk.copy(frame, filled, at, at + n); at += n; filled += n;
    if (filled < bytes) continue;
    blueRoad(frame, SIZE.width, SIZE.height, frames); frames += 1;
    if (!to.stdin.write(frame)) await new Promise((go) => { to.stdin.once('drain', go); });
    frame = Buffer.allocUnsafe(bytes); filled = 0;
  }
}
to.stdin.end();
await both;

const register = JSON.parse(readFileSync(join(ROOT, 'scripts/ai-media-provenance.json'), 'utf8'));
const film = injectMp4Xmp(readFileSync(part), buildXmpPacket(NIGHT, register.assets[NIGHT]));
writeFileSync(part, film); renameSync(part, target); rmSync(part, { force: true });
process.stdout.write(`${NIGHT}: ${frames} frames, ${film.length} B\n`);
