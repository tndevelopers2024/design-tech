/** Portfolio page: filter the pre-rendered project cards by typology (?cat=<id>). */
import { wireReveals } from './chrome.js';
import { initSite } from './site.js';

const CATEGORY_PARAM = 'cat';

function wireFilters() {
  const buttons = [...document.querySelectorAll('#portfolioFilters [data-cat]')];
  const cards = [...document.querySelectorAll('#portfolioGrid [data-cat]')];
  const count = document.getElementById('portfolioCount');
  if (!buttons.length) return;

  const show = (category) => {
    let visible = 0;
    cards.forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.cat !== category;
      if (!card.hidden) visible += 1;
    });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.cat === category));
    });
    if (count) count.textContent = `${visible} ${visible === 1 ? 'Commission' : 'Commissions'}`;
  };

  const requested = new URLSearchParams(location.search).get(CATEGORY_PARAM);
  const valid = buttons.some((button) => button.dataset.cat === requested);
  show(valid ? requested : 'all');

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.cat;
      show(category);
      const url = new URL(location.href);
      if (category === 'all') url.searchParams.delete(CATEGORY_PARAM);
      else url.searchParams.set(CATEGORY_PARAM, category);
      history.replaceState(history.state, '', url);
    });
  });
}

initSite();
wireFilters();
wireReveals();
