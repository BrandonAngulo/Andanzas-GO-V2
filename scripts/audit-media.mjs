import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const expectedByExtension = new Map([
  ['.avif', 'avif'], ['.gif', 'gif'], ['.jpeg', 'jpeg'], ['.jpg', 'jpeg'],
  ['.png', 'png'], ['.svg', 'svg'], ['.webp', 'webp'],
]);

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const item = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(item) : [item];
  }));
  return nested.flat();
}

function detect(buffer) {
  const ascii = buffer.subarray(0, 32).toString('ascii').toLowerCase();
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (ascii.startsWith('riff') && ascii.slice(8, 12) === 'webp') return 'webp';
  if (ascii.startsWith('gif87a') || ascii.startsWith('gif89a')) return 'gif';
  if (ascii.includes('ftypavif') || ascii.includes('ftypavis')) return 'avif';
  if (ascii.trimStart().startsWith('<svg')) return 'svg';
  if (ascii.includes('<!doctype html') || ascii.includes('<html')) return 'html';
  return 'unknown';
}

const files = (await walk(root)).filter((file) => expectedByExtension.has(path.extname(file).toLowerCase()));
const mismatches = [];
const invalid = [];

for (const file of files) {
  const expected = expectedByExtension.get(path.extname(file).toLowerCase());
  const actual = detect(await fs.readFile(file));
  const relative = path.relative(root, file);
  if (actual === 'html' || actual === 'unknown') invalid.push({ relative, expected, actual });
  else if (actual !== expected) mismatches.push({ relative, expected, actual });
}

console.log(`Media audit: ${files.length} files, ${invalid.length} invalid, ${mismatches.length} extension mismatches.`);
for (const item of invalid) console.error(`INVALID ${item.relative}: expected ${item.expected}, found ${item.actual}`);
for (const item of mismatches) console.warn(`MISMATCH ${item.relative}: .${item.expected} contains ${item.actual}`);
if (invalid.length) process.exitCode = 1;
