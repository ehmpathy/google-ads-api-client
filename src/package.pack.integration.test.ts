import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

import { given, then, when } from 'test-fns';

/**
 * .what = the consumer's first step, as the registry will see it: what `npm pack` names the tarball
 * .why = `npm publish` publishes the packed name; a manifest that reads right but packs under another name would ship the rename wrong
 *
 * note:
 * - the version is masked, so a release bump does not red the snapshot
 * - `--dry-run` writes no tarball and `--ignore-scripts` skips the build, so this runs hermetic and fast
 */
describe('the packed package', () => {
  given('[case1] the repo at its root', () => {
    when('[t0] `npm pack --dry-run --json` runs', () => {
      const [packed] = JSON.parse(
        execFileSync(
          'npm',
          ['pack', '--dry-run', '--json', '--ignore-scripts'],
          {
            cwd: join(__dirname, '..'),
            encoding: 'utf-8',
          },
        ),
      );

      then('it names the package sdk-google-ads', () => {
        expect(packed.name).toEqual('sdk-google-ads');
      });
      then('it names the tarball for that package', () => {
        expect(packed.filename).toEqual(`sdk-google-ads-${packed.version}.tgz`);
      });
      then(
        'the manifest points the entry at the build the tarball ships',
        () => {
          const manifest = JSON.parse(
            readFileSync(join(__dirname, '..', 'package.json'), 'utf-8'),
          );
          expect(manifest.main).toEqual('dist/index.js');
          expect(manifest.files).toEqual(['/dist']);
        },
      );
      then('the packed names read as one reviewable contract', () => {
        expect({
          name: packed.name,
          filename: packed.filename.replace(packed.version, '<version>'),
        }).toMatchSnapshot();
      });
    });
  });
});
