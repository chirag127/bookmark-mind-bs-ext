import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const [source, expectedHash] = process.argv.slice(2);
if (!source || !/^[a-f0-9]{64}$/i.test(expectedHash ?? '')) {
  throw new Error('Usage: node sync-oriz.mjs <canonical-dist/static.css> <approved-sha256>');
}
const bytes = readFileSync(source);
const actualHash = createHash('sha256').update(bytes).digest('hex');
if (actualHash !== expectedHash.toLowerCase()) {
  throw new Error(`Canonical stylesheet SHA-256 mismatch: ${actualHash}`);
}
writeFileSync(fileURLToPath(new URL('./oriz-design.css', import.meta.url)), bytes);
writeFileSync(fileURLToPath(new URL('./oriz-design.sha256', import.meta.url)), `${actualHash}  oriz-design.css\n`);
console.log(`oriz-design.css ${bytes.length} bytes SHA256 ${actualHash}`);
