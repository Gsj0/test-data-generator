import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { generate } from './generate.mjs';
import { violations } from './validate.mjs';

const file = process.argv[2] || 'data/bookings.json';
const dataset = JSON.parse(readFileSync(file, 'utf8'));
const { meta, bookings, marked } = dataset;
const expectedInvalid = Math.round(meta.rows * meta.invalidRequested);

const results = [];
const add = (name, ok, detail) => results.push({ name, ok, detail });

add(
  'row count matches the request',
  bookings.length === meta.rows,
  `${bookings.length} rows, ${meta.rows} asked for`
);

add(
  'invalid count is exactly the share that was asked for',
  meta.invalidActual === expectedInvalid,
  `${meta.invalidActual} invalid, ${expectedInvalid} asked for (${Math.round(meta.invalidRequested * 100)}% of ${meta.rows})`
);

const markedIndexes = new Set(marked.map((m) => m.index));
const unmarkedViolating = bookings
  .map((b, i) => ({ i, v: violations(b) }))
  .filter(({ i, v }) => !markedIndexes.has(i) && v.length > 0);
add(
  'every unmarked row is valid',
  unmarkedViolating.length === 0,
  unmarkedViolating.length === 0
    ? 'no unmarked row breaks a rule'
    : `${unmarkedViolating.length} unmarked rows break rules, first at index ${unmarkedViolating[0].i}: ${unmarkedViolating[0].v.join(', ')}`
);

const markedWrong = marked.filter(({ index, rules }) => {
  const v = violations(bookings[index]);
  return v.length !== rules.length || v.some((name) => !rules.includes(name));
});
add(
  'every marked row breaks exactly the rules it was marked with',
  markedWrong.length === 0,
  markedWrong.length === 0
    ? `${marked.length} marked rows, each break set matches the validator`
    : `${markedWrong.length} marked rows do not match their rule, first index ${markedWrong[0].index}`
);

const emails = bookings.map((b) => b.email);
const duplicates = emails.length - new Set(emails).size;
add('emails are unique', duplicates === 0, duplicates === 0 ? `${emails.length} distinct emails` : `${duplicates} duplicate emails`);

const again = generate({ rows: meta.rows, seed: meta.seed, invalidShare: meta.invalidRequested });
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);
const sameRun = hash(again.bookings) === hash(bookings);
add('the same seed reproduces the same rows', sameRun, `sha256 ${hash(bookings)} on both runs`);

const other = generate({ rows: meta.rows, seed: meta.seed + 1, invalidShare: meta.invalidRequested });
add('a different seed produces different rows', hash(other.bookings) !== hash(bookings), `seed ${meta.seed} and ${meta.seed + 1} differ`);

const failed = results.filter((r) => !r.ok);
mkdirSync('results', { recursive: true });
const table = [
  '| Check | Result | Detail |',
  '| --- | --- | --- |',
  ...results.map((r) => `| ${r.name} | ${r.ok ? 'pass' : 'FAIL'} | ${r.detail} |`),
].join('\n');
writeFileSync(
  'results/check-report.md',
  `# Generator check\n\n${meta.rows} rows, seed ${meta.seed}, ${Math.round(meta.invalidRequested * 100)}% invalid requested.\n\n${table}\n\n${failed.length} of ${results.length} checks failed.\n`
);

for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name} - ${r.detail}`);
console.log(`\n${failed.length} of ${results.length} checks failed.`);
process.exit(failed.length === 0 ? 0 : 1);
