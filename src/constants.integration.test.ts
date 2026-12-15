import { readFileSync } from 'fs';
import { join } from 'path';
import { given, then, when } from 'test-fns';

import { GOOGLE_ADS_API_VERSION } from './constants';

describe('GOOGLE_ADS_API_VERSION', () => {
  given('[case1] the source line that sync.sh reads', () => {
    // the same shape sync.sh matches, so a reformat of the constant fails here, not at the next regen
    const source = readFileSync(join(__dirname, 'constants.ts'), 'utf8');

    when('[t0] the constant is read the way sync.sh reads it', () => {
      const match = source.match(
        /^export const GOOGLE_ADS_API_VERSION = '(v[0-9]+)';$/m,
      );

      then('the line matches and names the exported version', () => {
        expect(match?.[1]).toEqual(GOOGLE_ADS_API_VERSION);
      });
    });
  });
});
