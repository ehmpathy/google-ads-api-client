import { existsSync } from 'node:fs';
import { join } from 'node:path';
import util from 'node:util';

import { jest } from '@jest/globals';
import { ConstraintError } from 'helpful-errors';

// the access this suite runs with — the ACCESS envar, else jest's own NODE_ENV
const access = process.env.ACCESS ?? process.env.NODE_ENV;

// set console.log to not truncate nested objects
util.inspect.defaultOptions.depth = 5;

/**
 * .what = verify that we're at a valid project directory; otherwise, fail fast
 * .why = prevent confusion and hard-to-debug errors from running tests in the wrong directory
 */
if (!existsSync(join(process.cwd(), 'package.json')))
  throw new ConstraintError(
    'no package.json found in cwd — run the unit suite from the git root',
    { cwd: process.cwd() },
  );

/**
 * sanity check that unit tests are only run the 'test' environment
 *
 * usecases
 * - prevent prod state pollution with test data
 * - prevent financial mutations
 */
if (access !== 'test' && process.env.I_KNOW_THE_RISKS !== 'true')
  throw new ConstraintError(
    `unit tests must run with 'test' access — set I_KNOW_THE_RISKS=true to override`,
    { access },
  );
