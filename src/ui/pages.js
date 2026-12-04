import { wireCounters, wireNavigation, wireReveals } from './chrome.js?v=28';
import { renderStaticSections } from './sections.js?v=56';

renderStaticSections();
wireNavigation();
wireReveals();
wireCounters();
