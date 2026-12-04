import { ENQUIRY_TYPES } from '../data/projects.js';
import { $ } from '../utils/dom.js';
import { wireNavigation, wireReveals } from './chrome.js?v=29';
import { renderStaticSections } from './sections.js?v=57';

const PRACTICE_SCOPES = [
  'Architecture',
  'Interiors',
  'Commercial',
  'Not sure',
];

const PRACTICE_PARAM_ALIASES = {
  'Design Tech · Architecture': 'Architecture',
  'Design Tech Projects · Interiors': 'Interiors',
  'DC Executions · Commercial': 'Commercial',
  'Not sure yet': 'Not sure',
};

function renderSelectableChips(host, items, onSelect, initialValue) {
  if (!host) return;
  const activeIdx = Math.max(0, items.indexOf(initialValue));
  host.innerHTML = items
    .map(
      (item, idx) =>
        `<button type="button" class="${idx === activeIdx ? 'is-on' : ''}" aria-pressed="${idx === activeIdx}" data-val="${item}">${item}</button>`,
    )
    .join('');

  host.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelect(btn.dataset.val);
      host.querySelectorAll('button').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-on', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });
}

function wireCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const defaultLabel = btn.textContent;
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = defaultLabel;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch {
        // Fallback when clipboard permissions are unavailable.
      }
    });
  });
}

function wireContactForm() {
  const typesHost = $('#enquiryTypes');
  const practiceHost = $('#practiceTypes');
  const form = $('#enquiryForm');
  const doneBox = $('#enquiryDone');
  const preview = $('#enquiryPreview');
  const copySummaryBtn = $('#copySummaryBtn');
  const reopenMailBtn = $('#reopenMailBtn');
  const reopenWaBtn = $('#reopenWaBtn');
  const editEnquiryBtn = $('#editEnquiryBtn');
  const submitBtn = form?.querySelector('button[type="submit"]');

  const nameInput = $('#fldName');
  const phoneInput = $('#fldPhone');
  const emailInput = $('#fldEmail');
  const locationInput = $('#fldLocation');
  const scaleInput = $('#fldScale');
  const msgInput = $('#fldMessage');
  const consentInput = $('#fldConsent');
  const honeypotInput = $('#fldCompany');

  const nameWrap = $('#fldNameWrap');
  const phoneWrap = $('#fldPhoneWrap');
  const emailWrap = $('#fldEmailWrap');
  const consentWrap = $('#fldConsentWrap');
  const errName = $('#errName');
  const errPhone = $('#errPhone');
  const errEmail = $('#errEmail');
  const errContact = $('#errContact');
  const errConsent = $('#errConsent');

  const params = new URLSearchParams(window.location.search);
  const requestedType = params.get('type');
  const rawPractice = params.get('practice');
  const requestedPractice = PRACTICE_PARAM_ALIASES[rawPractice] || rawPractice;
  const initialType = ENQUIRY_TYPES.includes(requestedType) ? requestedType : ENQUIRY_TYPES[0];
  const initialPractice = PRACTICE_SCOPES.includes(requestedPractice) ? requestedPractice : PRACTICE_SCOPES[0];

  let selectedType = initialType;
  let selectedPractice = initialPractice;
  let lastSummary = '';

  renderSelectableChips(typesHost, ENQUIRY_TYPES, (val) => {
    selectedType = val;
  }, selectedType);
  renderSelectableChips(practiceHost, PRACTICE_SCOPES, (val) => {
    selectedPractice = val;
  }, selectedPractice);

  const clearNameError = () => {
    nameWrap?.classList.remove('has-err');
    nameInput?.removeAttribute('aria-invalid');
    if (errName) errName.textContent = '';
  };

  const clearContactErrors = () => {
    phoneWrap?.classList.remove('has-err');
    emailWrap?.classList.remove('has-err');
    phoneInput?.removeAttribute('aria-invalid');
    emailInput?.removeAttribute('aria-invalid');
    if (errPhone) errPhone.textContent = '';
    if (errEmail) errEmail.textContent = '';
    if (errContact) errContact.textContent = '';
  };

  const clearConsentError = () => {
    consentWrap?.classList.remove('has-err');
    consentInput?.removeAttribute('aria-invalid');
    if (errConsent) errConsent.textContent = '';
  };

  const isValidIndianPhone = (raw) => {
    const cleaned = raw.replace(/[\s\-()]/g, '');
    // Accepts 10-digit Indian mobile (6-9xxxxxxxxx), +91/91 prefixed mobile, or 8-12 digit landline.
    return /^(?:\+?91)?[6-9]\d{9}$/.test(cleaned) || /^(?:\+?91|0)?\d{8,11}$/.test(cleaned);
  };

  nameInput?.addEventListener('input', clearNameError);
  phoneInput?.addEventListener('input', clearContactErrors);
  emailInput?.addEventListener('input', clearContactErrors);
  consentInput?.addEventListener('change', clearConsentError);

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (honeypotInput?.value) return;
    clearNameError();
    clearContactErrors();
    clearConsentError();

    const name = nameInput?.value.trim() || '';
    const phone = phoneInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const siteLocation = locationInput?.value.trim() || '';
    const scale = scaleInput?.value.trim() || '';
    const message = msgInput?.value.trim() || '';

    let valid = true;
    let firstInvalid = null;

    if (!name) {
      valid = false;
      nameWrap?.classList.add('has-err');
      nameInput?.setAttribute('aria-invalid', 'true');
      if (errName) errName.textContent = 'Please enter your full name';
      firstInvalid ??= nameInput;
    }

    if (!phone && !email) {
      valid = false;
      phoneWrap?.classList.add('has-err');
      emailWrap?.classList.add('has-err');
      phoneInput?.setAttribute('aria-invalid', 'true');
      emailInput?.setAttribute('aria-invalid', 'true');
      if (errContact) errContact.textContent = 'Please provide a phone number or email so we can reply';
      firstInvalid ??= phoneInput;
    }

    if (phone && !isValidIndianPhone(phone)) {
      valid = false;
      phoneWrap?.classList.add('has-err');
      phoneInput?.setAttribute('aria-invalid', 'true');
      if (errPhone) errPhone.textContent = 'Enter a valid 10-digit mobile (+91) or landline number';
      firstInvalid ??= phoneInput;
    }

    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      valid = false;
      emailWrap?.classList.add('has-err');
      emailInput?.setAttribute('aria-invalid', 'true');
      if (errEmail) errEmail.textContent = 'Please enter a valid email address (e.g. name@domain.com)';
      firstInvalid ??= emailInput;
    }

    if (consentInput && !consentInput.checked) {
      valid = false;
      consentWrap?.classList.add('has-err');
      consentInput.setAttribute('aria-invalid', 'true');
      if (errConsent) errConsent.textContent = 'Please accept the Privacy Policy to prepare your enquiry';
      firstInvalid ??= consentInput;
    }

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    lastSummary = [
      `Name: ${name}`,
      `Phone: ${phone || '—'}`,
      `Email: ${email || '—'}`,
      `Project: ${selectedType}`,
      `Practice: ${selectedPractice}`,
      `Location: ${siteLocation || '—'}`,
      `Scale: ${scale || '—'}`,
      '',
      message || '—',
    ].join('\n');

    const subject = `Project enquiry — ${selectedType} — ${name}`;
    const mailUrl = `mailto:designtechennai@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastSummary)}`;
    const waUrl = `https://wa.me/919840334666?text=${encodeURIComponent(`${subject}\n\n${lastSummary}`)}`;

    if (preview) preview.textContent = lastSummary;
    if (reopenMailBtn) reopenMailBtn.href = mailUrl;
    if (reopenWaBtn) reopenWaBtn.href = waUrl;

    try {
      const res = await fetch('https://formsubmit.co/ajax/designtechennai@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: subject,
          name,
          phone: phone || '—',
          email: email || '—',
          projectType: selectedType,
          practice: selectedPractice,
          location: siteLocation || '—',
          scale: scale || '—',
          message: message || '—',
        }),
      });
      if (!res.ok) throw new Error('Form submission failed');
    } catch {
      // Fallback: user can still send via email, WhatsApp, or copy summary in doneBox.
    }

    form.hidden = true;
    if (doneBox) doneBox.hidden = false;
    if (submitBtn) submitBtn.disabled = false;
  });

  copySummaryBtn?.addEventListener('click', async () => {
    if (!lastSummary) return;
    const span = copySummaryBtn.querySelector('span');
    try {
      await navigator.clipboard.writeText(lastSummary);
      if (span) span.textContent = 'Copied summary';
      setTimeout(() => {
        if (span) span.textContent = 'Copy summary';
      }, 2000);
    } catch {
      // Ignore if clipboard API is blocked.
    }
  });

  editEnquiryBtn?.addEventListener('click', () => {
    if (doneBox) doneBox.hidden = true;
    if (form) form.hidden = false;
    nameInput?.focus();
  });
}

function initContactPage() {
  renderStaticSections();
  wireNavigation();
  wireCopyButtons();
  wireContactForm();
  wireReveals();
}

initContactPage();
