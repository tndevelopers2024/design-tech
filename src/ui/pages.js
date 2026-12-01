import { wireCounters, wireNavigation, wireReveals } from './chrome.js';
import { renderStaticSections } from './sections.js';

renderStaticSections();
wireNavigation();
wireReveals();
wireCounters();
