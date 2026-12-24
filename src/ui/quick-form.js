/**
 * The short form in the closing contact panel. Nothing is sent to a server: it prepares a
 * WhatsApp or email message that the visitor sends from their own app.
 */
import { mailtoUrl, whatsappUrl } from '../config/site.js';
import { MESSAGES, formatPhone, validateEnquiry } from '../utils/validation.js';
import { trackEvent } from './analytics.js';

export function wireQuickForm() {
  const form = document.getElementById('quickForm');
  if (!form) return;
  const { name, phone, consent, message } = form.elements;
  const fields = { name, phone, consent };
  const errorIds = {
    name: 'quickNameError',
    phone: 'quickPhoneError',
    consent: 'quickConsentError',
  };

  const showError = (key, text = '') => {
    if (text) fields[key].setAttribute('aria-invalid', 'true');
    else fields[key].removeAttribute('aria-invalid');
    document.getElementById(errorIds[key]).textContent = text;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener(key === 'consent' ? 'change' : 'input', () => showError(key));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = { name: name.value.trim(), phone: phone.value.trim(), consent: consent.checked };
    const result = validateEnquiry({ ...values, email: '' });
    const errors = {
      name: result.name,
      phone: result.contact ? MESSAGES.phoneRequired : result.phone,
      consent: result.consent,
    };
    Object.entries(errors).forEach(([key, text]) => showError(key, text));
    const firstInvalid = Object.keys(errors).find((key) => errors[key]);
    if (firstInvalid) {
      fields[firstInvalid].focus();
      return;
    }

    const subject = `Project enquiry from ${values.name}`;
    const text = [
      `Name: ${values.name}`,
      `Phone: ${formatPhone(values.phone)}`,
      '',
      message.value.trim(),
    ]
      .join('\n')
      .trim();
    const byEmail = event.submitter?.value === 'email';
    trackEvent('generate_lead', { method: byEmail ? 'quick_form_email' : 'quick_form_whatsapp' });

    if (byEmail) window.location.href = mailtoUrl({ subject, body: text });
    else window.open(whatsappUrl(`${subject}\n\n${text}`), '_blank', 'noopener');
  });
}
