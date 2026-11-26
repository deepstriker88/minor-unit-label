'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { formatMinorUnits } = require('..');

test('matches exact native Intl on eight equivalent minor-unit inputs', (t) => {
  // Decimal oracle values are written independently of the implementation.
  const cases = [
    [1250, 'JPY', 0, 'en-US', '1250'],
    ['2599', 'EUR', 2, 'de-DE', '25.99'],
    ['-5', 'USD', 2, 'en-US', '-0.05'],
    ['9007199254740993', 'USD', 2, 'en-US', '90071992547409.93'],
    ['1234', 'ISK', 2, 'en-US', '12.34'],
    ['10001', 'BHD', 3, 'en-US', '10.001'],
    ['1', 'usd', 9, 'en-US', '0.000000001'],
    ['1234567890123456789012345678901234567891', 'USD', 2,
      'en-US', '12345678901234567890123456789012345678.91'],
  ];
  let shortcutMismatches = 0;
  for (const [amount, currency, scale, locale, major] of cases) {
    const native = new Intl.NumberFormat(locale, {
      style: 'currency', currency, minimumFractionDigits: scale, maximumFractionDigits: scale,
    });
    const expected = native.format(major);
    assert.equal(formatMinorUnits(amount, { currency, scale, locale }), expected);
    if (native.format(Number(amount) / 10 ** scale) !== expected) shortcutMismatches += 1;
  }
  assert.ok(shortcutMismatches >= 1);
  t.diagnostic('Numeric shortcut mismatches on 8 fixtures: ' + shortcutMismatches);
});

test('preserves the digit the numeric shortcut loses', () => {
  const input = '9007199254740993';
  const native = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  assert.equal(native.format(Number(input) / 100), '$90,071,992,547,409.92');
  assert.equal(formatMinorUnits(input, { currency: 'USD', scale: 2 }), '$90,071,992,547,409.93');
  assert.throws(() => formatMinorUnits(Number(input), { currency: 'USD', scale: 2 }), RangeError);
});

test('uses the source scale and handles zero and small negatives', () => {
  const settings = { currency: 'USD', scale: 2 };
  assert.equal(formatMinorUnits('-0', settings), '$0.00');
  assert.equal(formatMinorUnits(-0, settings), '$0.00');
  assert.equal(formatMinorUnits('-5', settings), '-$0.05');
  assert.equal(formatMinorUnits(1250, { currency: 'JPY', scale: 0 }), '¥1,250');
  assert.equal(formatMinorUnits('2599', { currency: 'EUR', scale: 2, locale: 'de-DE' }), '25,99\u00a0€');
  assert.match(formatMinorUnits('1234', { currency: 'ISK', scale: 2 }), /12\.34/);
});

test('rejects malformed integer representations and excessive length', () => {
  const settings = { currency: 'USD', scale: 2 };
  for (const invalid of ['01', '1.2', '1e3', '+1', '1\n', ' 1', '', '١', '9'.repeat(41), 1.1, Infinity, NaN]) {
    assert.throws(() => formatMinorUnits(invalid, settings), RangeError);
  }
  for (const invalid of [null, {}, false]) {
    assert.throws(() => formatMinorUnits(invalid, settings), TypeError);
  }
});

test('rejects invalid or unsupported display settings', () => {
  for (const scale of [undefined, -1, 10, 1.5, '2']) {
    assert.throws(() => formatMinorUnits(1, { currency: 'USD', scale }), RangeError);
  }
  for (const currency of [undefined, 'US', 'US1', 'USD\n']) {
    assert.throws(() => formatMinorUnits(1, { currency, scale: 2 }), RangeError);
  }
  for (const locale of ['en_US', 'zz-ZZ', [], 'en-' + 'a'.repeat(100)]) {
    assert.throws(() => formatMinorUnits(1, { currency: 'USD', scale: 2, locale }), RangeError);
  }
});

test('accepts exact bounded bigint values without numeric conversion', () => {
  const settings = { currency: 'USD', scale: 2 };
  assert.equal(formatMinorUnits(9007199254740993n, settings), '$90,071,992,547,409.93');
  assert.equal(formatMinorUnits(-5n, settings), '-$0.05');
  const max = 10n ** 40n - 1n;
  assert.equal(formatMinorUnits(max, settings), formatMinorUnits(String(max), settings));
  for (const x of [10n ** 40n, -(10n ** 40n)]) assert.throws(() => formatMinorUnits(x, settings), RangeError);
});
