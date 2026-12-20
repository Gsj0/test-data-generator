import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { generate } from './generate.mjs';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};

const rows = Number(arg('rows', 100));
const seed = Number(arg('seed', 20261220));
const invalidShare = Number(arg('invalid', 0.3));
const out = arg('out', 'data/bookings.json');

const dataset = generate({ rows, seed, invalidShare });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(dataset, null, 2) + '\n');

const expectedInvalid = Math.round(rows * invalidShare);
console.log(`rows:              ${dataset.bookings.length}`);
console.log(`seed:              ${seed}`);
console.log(`invalid requested: ${expectedInvalid} rows (${Math.round(invalidShare * 100)}%)`);
console.log(`invalid produced:  ${dataset.meta.invalidActual} rows`);
console.log(`written to:        ${out}`);
