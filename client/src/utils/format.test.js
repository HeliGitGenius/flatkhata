import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDate, formatMoney, parseRupees } from './format.js';

test('parseRupees reads normal amounts', () => {
  assert.equal(parseRupees('250'), 25000);
  assert.equal(parseRupees(' 250.5 '), 25050);
  assert.equal(parseRupees('1,20,000'), 12000000);
});

test('parseRupees does not lose a paisa to decimal rounding', () => {
  assert.equal(parseRupees('19.99'), 1999);
  assert.equal(parseRupees('1.15'), 115);
});

test('parseRupees rejects anything that is not an amount', () => {
  for (const text of ['', 'abc', '-5', '1.234', '1e5', '.']) {
    assert.equal(parseRupees(text), null, text);
  }
});

test('formatMoney uses Indian digit grouping', () => {
  assert.equal(formatMoney(12345678), '₹1,23,456.78');
});

test('formatDate shows the day that was picked', () => {
  assert.match(formatDate('2026-01-15T00:00:00.000Z'), /^15 Jan 2026$/);
});
