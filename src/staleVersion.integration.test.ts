import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { given, then, when } from 'test-fns';

import { GOOGLE_ADS_API_VERSION } from './index';

/**
 * .what = every file path under a dir, recursively
 * .why = the scan reads each generated binding, so it needs the whole tree
 */
const getAllFilePaths = ({ dir }: { dir: string }): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? getAllFilePaths({ dir: join(dir, entry.name) })
      : [join(dir, entry.name)],
  );

/**
 * .what = the files that name a google ads api version other than the bound one
 * .why = a proto package or an api link of form googleads.vNN or rpc/vNN, where NN is not the bound version, is a stale reference
 */
const getStaleFiles = ({ paths }: { paths: string[] }) => {
  const stale = new RegExp(
    `(googleads[./]|rpc/)v(?!${GOOGLE_ADS_API_VERSION.slice(1)}\\b)\\d+`,
  );
  return paths.filter((path) => stale.test(readFileSync(path, 'utf8')));
};

describe('staleVersion', () => {
  given(
    '[case1] the generated bindings and the docs that name an api version',
    () => {
      when(
        '[t0] each is scanned for a google ads api version other than the bound one',
        () => {
          const paths = [
            ...getAllFilePaths({
              dir: join(__dirname, 'protos/.generated/bindings'),
            }),
            join(__dirname, '../readme.md'),
            join(__dirname, 'index.integration.test.ts'),
          ];

          then('no file names another version', () => {
            expect(getStaleFiles({ paths })).toEqual([]);
          });
        },
      );
    },
  );
});
