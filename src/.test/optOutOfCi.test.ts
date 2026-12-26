import { readdirSync, readFileSync } from 'fs';
import { join, relative } from 'path';
import { given, then, when } from 'test-fns';

import { OPT_OUT_OF_CI } from './optOutOfCi';

const ROOT = join(__dirname, '../..');

/**
 * .what = every test file under src/, outside the generated tree, relative to the repo root
 */
const getAllTestFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === '.generated' ? [] : getAllTestFiles(path);
    return entry.name.endsWith('.test.ts') ? [relative(ROOT, path)] : [];
  });

/**
 * .what = the two ways a test file reaches a google ads api credential: a direct env read, or the reader in optOutOfCi.ts
 * .why = each is built from parts, so this file's own text does not match its own scan
 */
const CREDENTIAL_READS = new RegExp(
  [
    ['process', 'env', 'GOOGLE_ADS_API_'].join('\\.'),
    ['getLive', 'GoogleAdsApi', 'Credentials'].join(''),
  ].join('|'),
);

describe('optOutOfCi', () => {
  given('[case1] the declared opt-outs and the test files in src/', () => {
    const declared: string[] = OPT_OUT_OF_CI.liveGoogleAdsApi.suites.slice();
    const credentialBound = getAllTestFiles(join(ROOT, 'src')).filter((path) =>
      CREDENTIAL_READS.test(readFileSync(join(ROOT, path), 'utf8')),
    );

    when('[t0] they are compared', () => {
      then('every test file that reads a google ads api credential is declared as an opt-out', () => {
        expect(credentialBound.sort()).toEqual(declared.sort());
      });

      then('every declared opt-out gates itself on the ci check', () => {
        declared.forEach((path) =>
          expect(readFileSync(join(ROOT, path), 'utf8')).toContain(
            'isInCi() ? describe.skip : describe',
          ),
        );
      });

      then('every opt-out declares its reason', () => {
        expect(OPT_OUT_OF_CI.liveGoogleAdsApi.reason.length).toBeGreaterThan(0);
      });
    });
  });
});
