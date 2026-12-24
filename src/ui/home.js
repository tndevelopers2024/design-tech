/** Homepage: shared behaviour and the sections below the photo banner. */
import { wireCounters, wireReveals } from './chrome.js';
import { wireServices } from './sections.js';
import { wireShowcase } from './showcase.js';
import { initSite } from './site.js';

initSite();
wireServices();
wireShowcase();
wireReveals();
wireCounters();
