import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  MESSAGES,
  formatPhone,
  isIndianMobile,
  isValidEmail,
  isValidPhone,
  validateEnquiry,
} from '../src/utils/validation.js';

describe('isValidPhone', () => {
  it('accepts Indian mobiles with or without the country code', () => {
    for (const phone of [
      '9840334666',
      '98403 34666',
      '+91 98403 34666',
      '+919840334666',
      '919840334666',
      '09840334666',
    ]) {
      assert.equal(isValidPhone(phone), true, phone);
    }
  });

  it('accepts Indian landlines written with the STD code', () => {
    for (const phone of ['044 4201 0687', '+91 44 4201 0687', '4442010687', '(044) 4201-0687']) {
      assert.equal(isValidPhone(phone), true, phone);
    }
  });

  it('accepts international numbers written with a + and country code', () => {
    assert.equal(isValidPhone('+44 20 7946 0958'), true);
    assert.equal(isValidPhone('+971 50 123 4567'), true);
  });

  it('rejects short, long, lettered and empty numbers', () => {
    for (const phone of [
      '',
      '   ',
      '12345',
      '98403346',
      '984033466612',
      'call me',
      '+91 98403',
      '0000000000',
      '+0 123456789',
    ]) {
      assert.equal(isValidPhone(phone), false, phone);
    }
  });
});

describe('isIndianMobile', () => {
  it('accepts only numbers that start with 6 to 9', () => {
    assert.equal(isIndianMobile('+91 98403 34666'), true);
    assert.equal(isIndianMobile('6123456789'), true);
    assert.equal(isIndianMobile('044 4201 0687'), false);
    assert.equal(isIndianMobile('5123456789'), false);
  });
});

describe('formatPhone', () => {
  it('formats Indian mobiles as +91 followed by two groups of five digits', () => {
    assert.equal(formatPhone('09840334666'), '+91 98403 34666');
    assert.equal(formatPhone('919840334666'), '+91 98403 34666');
  });

  it('formats Indian landlines as +91 followed by the STD code and number', () => {
    assert.equal(formatPhone('044-4201-0687'), '+91 4442010687');
  });

  it('leaves international numbers compact', () => {
    assert.equal(formatPhone('+44 20 7946 0958'), '+442079460958');
  });
});

describe('isValidEmail', () => {
  it('accepts ordinary addresses', () => {
    assert.equal(isValidEmail('name@example.com'), true);
    assert.equal(isValidEmail(' studio.team+site@design-tech.co.in '), true);
  });

  it('rejects incomplete addresses', () => {
    for (const email of [
      '',
      'name',
      'name@',
      '@example.com',
      'name@example',
      'name@example.c',
      'na me@example.com',
    ]) {
      assert.equal(isValidEmail(email), false, email);
    }
  });
});

describe('validateEnquiry', () => {
  const valid = { name: 'Priya', phone: '98403 34666', email: '', consent: true };

  it('returns no errors for a complete enquiry', () => {
    assert.deepEqual(validateEnquiry(valid), {});
    assert.deepEqual(validateEnquiry({ ...valid, phone: '', email: 'priya@example.com' }), {});
  });

  it('requires a name, a way to reply and consent', () => {
    assert.deepEqual(validateEnquiry({ name: ' ', phone: '', email: '', consent: false }), {
      name: MESSAGES.nameRequired,
      contact: MESSAGES.contactRequired,
      consent: MESSAGES.consentRequired,
    });
  });

  it('reports invalid phone and email values separately', () => {
    assert.deepEqual(validateEnquiry({ ...valid, phone: '123', email: 'priya@' }), {
      phone: MESSAGES.phoneInvalid,
      email: MESSAGES.emailInvalid,
    });
  });
});
