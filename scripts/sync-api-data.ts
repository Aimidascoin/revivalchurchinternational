/**
 * Copies the shared site content from src/data/churchData.ts into the
 * self-contained Vercel entry point (api/index.ts).
 *
 * The lambda cannot resolve imports outside api/ (ERR_MODULE_NOT_FOUND),
 * so the data is embedded between SITE_DATA markers. Run this whenever
 * churchData.ts changes: `npm run sync:api`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BANKING_DETAILS,
  CAMPUSES,
  MINISTRIES,
  PATHWAY_STEPS,
  SERMONS,
  STATEMENT_OF_FAITH,
  TESTIMONIES,
  UPCOMING_EVENTS,
  VIDEO_TESTIMONIES,
} from '../src/data/churchData';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(root, 'api', 'index.ts');

const siteData = {
  campuses: CAMPUSES,
  ministries: MINISTRIES,
  pathway: PATHWAY_STEPS,
  sermons: SERMONS,
  events: UPCOMING_EVENTS,
  testimonies: TESTIMONIES,
  videoTestimonies: VIDEO_TESTIMONIES,
  statementOfFaith: STATEMENT_OF_FAITH,
  bankingDetails: BANKING_DETAILS,
};

const block = [
  '/* SITE_DATA_BEGIN — generated from src/data/churchData.ts via `npm run sync:api`.',
  '   The Vercel function must be self-contained: imports outside api/ are not',
  '   bundled into the lambda, so the shared content is embedded here. */',
  `const SITE_DATA = ${JSON.stringify(siteData, null, 2)};`,
  '/* SITE_DATA_END */',
].join('\n');

const source = readFileSync(target, 'utf8');
const pattern = /\/\* SITE_DATA_BEGIN[\s\S]*?\/\* SITE_DATA_END \*\//;
if (!pattern.test(source)) {
  console.error('SITE_DATA markers not found in api/index.ts');
  process.exit(1);
}
writeFileSync(target, source.replace(pattern, block));
console.log('api/index.ts site data synced from src/data/churchData.ts');
