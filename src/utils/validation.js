/**
 * Contact form checks shared by the enquiry form and the short footer form.
 * Covered by tests/validation.test.js.
 */

const PHONE_SEPARATORS = /[\s\-().]/g;
// Optional +91, 91 or 0 prefix, then 10 digits: mobiles start with 6–9, landlines
// are the STD code plus the subscriber number (10 digits together).
const INDIAN_NUMBER = /^(?:\+?91|0)?([1-9]\d{9})$/;
const INDIAN_MOBILE = /^[6-9]/;
// Numbers outside India must be written in full international form, e.g. +44 20 7946 0958.
const INTERNATIONAL_NUMBER = /^\+(?!91)[1-9]\d{7,14}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MESSAGES = {
  nameRequired: 'Please enter your name.',
  contactRequired: 'Please give a phone number or an email address so we can reply.',
  phoneRequired: 'Please enter your phone number so we can reply.',
  phoneInvalid:
    'Enter a 10-digit Indian number, such as 98765 43210, or an international number starting with +.',
  emailInvalid: 'Enter a valid email address, such as name@example.com.',
  consentRequired: 'Please tick the box to agree to the Privacy Policy.',
};

function compactPhone(raw) {
  return String(raw ?? '')
    .trim()
    .replace(PHONE_SEPARATORS, '');
}

/** True for Indian mobiles and landlines (with or without +91 / 0) and full international numbers. */
export function isValidPhone(raw) {
  const phone = compactPhone(raw);
  return INDIAN_NUMBER.test(phone) || INTERNATIONAL_NUMBER.test(phone);
}

/** True only for a 10-digit Indian mobile number, with or without +91. */
export function isIndianMobile(raw) {
  const match = compactPhone(raw).match(INDIAN_NUMBER);
  return Boolean(match && INDIAN_MOBILE.test(match[1]));
}

/**
 * Write a valid number the same way every time: "+91 98403 34666" for mobiles and
 * "+91 4442010687" for landlines (whose STD code length varies, so no grouping).
 */
export function formatPhone(raw) {
  const phone = compactPhone(raw);
  const indian = phone.match(INDIAN_NUMBER);
  if (!indian) return phone;
  const digits = indian[1];
  return INDIAN_MOBILE.test(digits)
    ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
    : `+91 ${digits}`;
}

export function isValidEmail(raw) {
  return EMAIL.test(String(raw ?? '').trim());
}

/**
 * Validate the enquiry fields and return one message per invalid field.
 * A name is required, plus at least one valid way to reply, plus consent.
 */
export function validateEnquiry({ name, phone, email, consent }) {
  const errors = {};
  const hasPhone = Boolean(String(phone ?? '').trim());
  const hasEmail = Boolean(String(email ?? '').trim());

  if (!String(name ?? '').trim()) errors.name = MESSAGES.nameRequired;
  if (!hasPhone && !hasEmail) errors.contact = MESSAGES.contactRequired;
  if (hasPhone && !isValidPhone(phone)) errors.phone = MESSAGES.phoneInvalid;
  if (hasEmail && !isValidEmail(email)) errors.email = MESSAGES.emailInvalid;
  if (!consent) errors.consent = MESSAGES.consentRequired;

  return errors;
}
