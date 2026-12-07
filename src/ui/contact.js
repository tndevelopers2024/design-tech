/**
 * Contact page: the enquiry form, sent to the studio inbox through FormSubmit. The form
 * shows "Sending…" while it waits, then either a confirmation or a clear error with
 * WhatsApp / email / copy fallbacks (the brief is never lost).
 */
import {
  CONTACT,
  ENQUIRY_ENDPOINT,
  ENQUIRY_TIMEOUT_MS,
  SITE_NAME,
  mailtoUrl,
  whatsappUrl,
} from '../config/site.js';
import { $ } from '../utils/dom.js';
import { formatPhone, validateEnquiry } from '../utils/validation.js';
import { trackEvent } from './analytics.js';
import { wireReveals } from './chrome.js';
import { initSite } from './site.js';

// Links from project pages pass the long practice names.
const PRACTICE_PARAM_ALIASES = {
  'Design Tech · Architecture': 'Architecture',
  'Design Tech Projects · Interiors': 'Interiors',
  'DC Executions · Commercial': 'Commercial',
  'Not sure yet': 'Not sure',
};
// One enquiry per minute from the same tab, to stop accidental repeats.
const RESEND_WAIT_MS = 60000;
const LAST_SENT_KEY = 'dt_enquiry_sent_at';

/** Toggle-button group (typology / practice); returns a getter for the selected value. */
function wireChips(host, requested) {
  const buttons = [...(host?.querySelectorAll('button[data-val]') || [])];
  let selected = buttons[0]?.dataset.val || '';
  const select = (value) => {
    selected = value;
    buttons.forEach((button) => {
      const active = button.dataset.val === value;
      button.classList.toggle('is-on', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };
  if (buttons.some((button) => button.dataset.val === requested)) select(requested);
  buttons.forEach((button) => button.addEventListener('click', () => select(button.dataset.val)));
  return () => selected;
}

function wireCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    const defaultLabel = button.textContent;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => {
        button.textContent = defaultLabel;
      }, 1800);
    });
  });
}

function recentlySent() {
  try {
    return Date.now() - Number(sessionStorage.getItem(LAST_SENT_KEY) || 0) < RESEND_WAIT_MS;
  } catch {
    return false;
  }
}

function rememberSent() {
  try {
    sessionStorage.setItem(LAST_SENT_KEY, String(Date.now()));
  } catch {
    // Not critical: only used to slow down repeat sends.
  }
}

/** POST the enquiry to FormSubmit; resolves only when the service confirms delivery. */
async function sendEnquiry(payload) {
  if (!navigator.onLine) throw new Error('offline');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ENQUIRY_TIMEOUT_MS);
  try {
    const response = await fetch(ENQUIRY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || String(data?.success) !== 'true') {
      throw new Error(data?.message || `FormSubmit responded with ${response.status}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

function failureMessage(error) {
  if (error.message === 'offline') return 'You seem to be offline, so your enquiry was not sent.';
  if (error.name === 'AbortError') return 'The connection timed out, so your enquiry was not sent.';
  return 'Something went wrong on our side, so your enquiry was not sent.';
}

function buildSummary(values, type, practice) {
  return [
    `Name: ${values.name}`,
    `Phone: ${values.phone ? formatPhone(values.phone) : '—'}`,
    `Email: ${values.email || '—'}`,
    `Project: ${type}`,
    `Practice: ${practice}`,
    '',
    values.message || '—',
  ].join('\n');
}

function buildPayload(values, subject, type, practice) {
  const payload = {
    _subject: subject,
    _template: 'table',
    _captcha: 'false',
    name: values.name,
    phone: values.phone ? formatPhone(values.phone) : '—',
    email: values.email || '—',
    projectType: type,
    practice,
    message: values.message || '—',
  };
  if (values.email) {
    payload._replyto = values.email;
    payload._autoresponse = `Thank you for contacting ${SITE_NAME}. We have received your enquiry and will reply soon. For anything urgent, call ${CONTACT.landline.label}.`;
  }
  return payload;
}

function wireEnquiryForm() {
  const form = $('#enquiryForm');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const practiceParam = params.get('practice');
  const getType = wireChips($('#enquiryTypes'), params.get('type'));
  const getPractice = wireChips(
    $('#practiceTypes'),
    PRACTICE_PARAM_ALIASES[practiceParam] || practiceParam,
  );

  const field = {
    name: $('#fldName'),
    phone: $('#fldPhone'),
    email: $('#fldEmail'),
    message: $('#fldMessage'),
    consent: $('#fldConsent'),
    honeypot: $('#fldCompany'),
  };
  const errorBox = {
    name: $('#errName'),
    phone: $('#errPhone'),
    email: $('#errEmail'),
    contact: $('#errContact'),
    consent: $('#errConsent'),
  };
  // Which inputs to mark invalid for each kind of error.
  const invalidFields = {
    name: ['name'],
    phone: ['phone'],
    email: ['email'],
    contact: ['phone', 'email'],
    consent: ['consent'],
  };
  const submit = form.querySelector('button[type="submit"]');
  const submitLabel = submit.querySelector('[data-submit-label]');
  const status = $('#enquiryStatus');
  const done = $('#enquiryDone');
  const doneTitle = $('#enquiryDoneTitle');
  let summary = '';

  const clearErrors = () => {
    Object.values(errorBox).forEach((box) => {
      box.textContent = '';
    });
    Object.values(field).forEach((input) => input.removeAttribute('aria-invalid'));
  };
  ['name', 'phone', 'email'].forEach((key) => field[key].addEventListener('input', clearErrors));
  field.consent.addEventListener('change', clearErrors);

  const setSending = (sending) => {
    submit.disabled = sending;
    submit.setAttribute('aria-busy', String(sending));
    submitLabel.textContent = sending ? 'Sending…' : 'Send enquiry';
    status.removeAttribute('data-state');
    status.textContent = sending ? 'Sending your enquiry…' : '';
  };

  const showResult = (sent, reason = '') => {
    const word = document.createElement('i');
    word.textContent = sent ? 'sent' : 'not sent';
    doneTitle.replaceChildren('Brief ', word, '.');
    $('#enquiryDoneMessage').textContent = sent
      ? 'Your enquiry has reached the studio. We will reply by phone or email.'
      : `${reason} Please send it by WhatsApp or email using the buttons below; it is ready to copy.`;
    form.hidden = true;
    done.hidden = false;
    doneTitle.focus();
  };

  const showErrors = (errors) => {
    const keys = Object.keys(errors);
    keys.forEach((key) => {
      errorBox[key].textContent = errors[key];
      invalidFields[key].forEach((name) => field[name].setAttribute('aria-invalid', 'true'));
    });
    field[invalidFields[keys[0]][0]].focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    clearErrors();
    // Bots fill the hidden field; give them nothing to learn from.
    if (field.honeypot.value) return;

    const values = {
      name: field.name.value.trim(),
      phone: field.phone.value.trim(),
      email: field.email.value.trim(),
      message: field.message.value.trim(),
      consent: field.consent.checked,
    };
    const errors = validateEnquiry(values);
    if (Object.keys(errors).length) {
      showErrors(errors);
      return;
    }
    if (recentlySent()) {
      status.dataset.state = 'error';
      status.textContent =
        'You sent an enquiry a moment ago. Please wait a minute before sending another.';
      return;
    }

    const subject = `Project enquiry — ${getType()} — ${values.name}`;
    summary = buildSummary(values, getType(), getPractice());
    $('#enquiryPreview').textContent = summary;
    $('#reopenMailBtn').href = mailtoUrl({ subject, body: summary });
    $('#reopenWaBtn').href = whatsappUrl(`${subject}\n\n${summary}`);

    setSending(true);
    try {
      await sendEnquiry(buildPayload(values, subject, getType(), getPractice()));
      rememberSent();
      trackEvent('generate_lead', { method: 'contact_form', enquiry_type: getType() });
      showResult(true);
    } catch (error) {
      console.error('Enquiry was not sent:', error);
      showResult(false, failureMessage(error));
    } finally {
      setSending(false);
    }
  });

  $('#copySummaryBtn')?.addEventListener('click', async () => {
    const label = $('#copySummaryBtn span');
    try {
      await navigator.clipboard.writeText(summary);
      label.textContent = 'Copied';
    } catch {
      // Clipboard blocked: select the text so it can be copied by hand.
      getSelection().selectAllChildren($('#enquiryPreview'));
      label.textContent = 'Selected';
    }
    setTimeout(() => {
      label.textContent = 'Copy';
    }, 2000);
  });

  $('#editEnquiryBtn')?.addEventListener('click', () => {
    done.hidden = true;
    form.hidden = false;
    field.name.focus();
  });
}

initSite();
wireCopyButtons();
wireEnquiryForm();
wireReveals();
