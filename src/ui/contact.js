import { ENQUIRY_TYPES } from '../data/projects.js';
import { $ } from '../utils/dom.js';
import { wireNavigation, wireReveals } from './chrome.js';
import { renderStaticSections } from './sections.js';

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
  const editEnquiryBtn = $('#editEnquiryBtn');

  const nameInput = $('#fldName');
  const phoneInput = $('#fldPhone');
  const emailInput = $('#fldEmail');
  const locationInput = $('#fldLocation');
  const scaleInput = $('#fldScale');
  const msgInput = $('#fldMessage');

  const nameWrap = $('#fldNameWrap');
  const phoneWrap = $('#fldPhoneWrap');
  const emailWrap = $('#fldEmailWrap');
  const errName = $('#errName');
  const errEmail = $('#errEmail');
  const errContact = $('#errContact');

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
    if (errEmail) errEmail.textContent = '';
    if (errContact) errContact.textContent = '';
  };

  nameInput?.addEventListener('input', clearNameError);
  phoneInput?.addEventListener('input', clearContactErrors);
  emailInput?.addEventListener('input', clearContactErrors);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearNameError();
    clearContactErrors();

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
      if (errName) errName.textContent = 'Please tell us your name';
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

    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      valid = false;
      emailWrap?.classList.add('has-err');
      emailInput?.setAttribute('aria-invalid', 'true');
      if (errEmail) errEmail.textContent = 'That email doesn’t look right';
      firstInvalid ??= emailInput;
    }

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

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

    if (preview) preview.textContent = lastSummary;
    if (reopenMailBtn) reopenMailBtn.href = mailUrl;
    form.hidden = true;
    if (doneBox) doneBox.hidden = false;
    window.location.href = mailUrl;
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
