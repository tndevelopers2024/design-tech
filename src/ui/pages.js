import { wireCounters, wireNavigation, wireReveals } from './chrome.js?v=29';
import { renderStaticSections } from './sections.js?v=57';

renderStaticSections();
wireNavigation();
wireReveals();
wireCounters();
