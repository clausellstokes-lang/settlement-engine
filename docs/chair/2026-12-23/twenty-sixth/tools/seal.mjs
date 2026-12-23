// seal.mjs <public.pem> <file in> <file out>: closes a file so that only the holder of the private key can read it.
// A fresh AES-256-GCM key for each file, itself closed with the public key (RSA-OAEP, SHA-256).
// Form: "SEAL1", two bytes of length, the closed key, 12 bytes, 16 bytes, the closed gzip of the file.
import { createCipheriv, publicEncrypt, randomBytes, constants } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const [pem, from, to] = process.argv.slice(2);
if (!pem || !from || !to) { console.error('node seal.mjs <public.pem> <file in> <file out>'); process.exit(2); }
const key = randomBytes(32); const iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const body = Buffer.concat([cipher.update(gzipSync(readFileSync(from))), cipher.final()]);
const closed = publicEncrypt({ key: readFileSync(pem, 'utf8'), padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
const size = Buffer.alloc(2); size.writeUInt16BE(closed.length);
writeFileSync(to, Buffer.concat([Buffer.from('SEAL1'), size, closed, iv, cipher.getAuthTag(), body]));
console.log(`sealed: ${body.length} bytes`);
