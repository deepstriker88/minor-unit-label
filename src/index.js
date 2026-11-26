'use strict';

function formatMinorUnits(amount, { currency, scale, locale = 'en-US' } = {}) {
  if (typeof amount === 'bigint') {
    const limit = 10n ** 40n;
    if (amount <= -limit || amount >= limit) {
      throw new RangeError('amount must have 1 to 40 integer digits');
    }
    amount = amount.toString();
  }
  if (typeof amount === 'number') {
    if (!Number.isSafeInteger(amount)) {
      throw new RangeError('amount must be a safe integer, bigint or an integer string');
    }
    amount = String(amount);
  }
  if (typeof amount !== 'string') {
    throw new TypeError('amount must be an integer string, bigint or a safe integer');
  }
  if (amount.length > 40 + Number(amount.startsWith('-')) || !/^-?(?:0|[1-9][0-9]*)$/.test(amount)) {
    throw new RangeError('amount must have 1 to 40 integer digits with no leading zeros');
  }
  if (!Number.isInteger(scale) || scale < 0 || scale > 9) {
    throw new RangeError('scale must be an integer from 0 to 9');
  }
  if (typeof currency !== 'string' || currency.length !== 3 || !/^[A-Za-z]{3}$/.test(currency)) {
    throw new RangeError('currency must be a three-letter code');
  }
  if (typeof locale !== 'string' || locale.length > 100 ||
      Intl.NumberFormat.supportedLocalesOf(locale).length === 0) {
    throw new RangeError('locale must be a supported language tag of at most 100 characters');
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: scale,
    maximumFractionDigits: scale,
  });
  const integer = amount === '-0' ? '0' : amount;
  // ECMA-402 consumes this decimal string without converting it to a JS Number.
  return formatter.format(`${integer}e-${scale}`);
}

module.exports = { formatMinorUnits };
