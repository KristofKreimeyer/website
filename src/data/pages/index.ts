import type { Pages } from './types';
import { ABOUT } from './about';
import { CONTACT } from './contact';
import { LAB } from './lab';
import { PROJECTS } from './projects';
import { WRITING } from './writing';

export type { PageContent, Pages, Section } from './types';

export const PAGES: Pages = { about: ABOUT, projects: PROJECTS, writing: WRITING, lab: LAB, contact: CONTACT };
