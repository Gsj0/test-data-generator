import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../src/generate.mjs';
import { violations } from '../src/validate.mjs';

const dataset = generate({ rows: 200, seed: 7, invalidShare: 0.3 });

test('the invalid share is the count that was asked for', () => {
  assert.equal(dataset.meta.invalidActual, Math.round(200 * 0.3));
});

test('unmarked rows are valid', () => {
  const marked = new Set(dataset.marked.map((m) => m.index));
  dataset.bookings.forEach((booking, index) => {
    if (!marked.has(index)) assert.deepEqual(violations(booking), [], `row ${index}`);
  });
});

test('marked rows break exactly the rules they were marked with', () => {
  for (const { index, rules } of dataset.marked) {
    assert.deepEqual(violations(dataset.bookings[index]), rules, `row ${index}`);
  }
});

test('emails are unique across the set', () => {
  const emails = dataset.bookings.map((b) => b.email);
  assert.equal(new Set(emails).size, emails.length);
});

test('the same seed reproduces the same rows', () => {
  const a = generate({ rows: 50, seed: 1234, invalidShare: 0.2 });
  const b = generate({ rows: 50, seed: 1234, invalidShare: 0.2 });
  assert.deepEqual(a.bookings, b.bookings);
});

test('a different seed produces different rows', () => {
  const a = generate({ rows: 50, seed: 1234, invalidShare: 0.2 });
  const b = generate({ rows: 50, seed: 1235, invalidShare: 0.2 });
  assert.notDeepEqual(a.bookings, b.bookings);
});

test('2000 rows generate in under a second', () => {
  const started = process.hrtime.bigint();
  generate({ rows: 2000, seed: 99, invalidShare: 0.25 });
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  assert.ok(ms < 1000, `took ${Math.round(ms)} ms`);
});
