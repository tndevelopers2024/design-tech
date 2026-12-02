import { wireCounters, wireNavigation, wireReveals } from './chrome.js?v=24';
import { renderStaticSections } from './sections.js';

renderStaticSections();
wireNavigation();
wireReveals();
wireCounters();
