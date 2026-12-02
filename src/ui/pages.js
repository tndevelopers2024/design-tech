import { wireCounters, wireNavigation, wireReveals } from './chrome.js?v=26';
import { renderStaticSections } from './sections.js?v=38';

renderStaticSections();
wireNavigation();
wireReveals();
wireCounters();
