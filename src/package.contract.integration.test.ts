import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { given, then, when } from 'test-fns';

const root = join(__dirname, '..');
const read = (file: string) => readFileSync(join(root, file), 'utf-8');

/**
 * .what = the first capture group of each match, with an unmatched group dropped
 */
const getCaptures = (input: { text: string; pattern: RegExp }): string[] =>
  [...input.text.matchAll(input.pattern)].flatMap((match) =>
    match[1] ? [match[1]] : [],
  );

/**
 * .what = the package import specifiers the readme examples use
 */
const getImportSpecifiersInReadme = (input: { readme: string }): string[] =>
  getCaptures({ text: input.readme, pattern: /from ['"]([^'"]+)['"]/g }).filter(
    (specifier) => !specifier.startsWith('.'),
  );

/**
 * .what = the repo slugs the readme links under the ehmpathy org
 */
const getRepoSlugsInReadme = (input: { readme: string }): string[] =>
  getCaptures({
    text: input.readme,
    pattern: /github\.com\/ehmpathy\/([a-z-]+)/g,
  });

/**
 * .what = the workflow names the readme badges point at
 */
const getBadgeWorkflowsInReadme = (input: { readme: string }): string[] =>
  getCaptures({
    text: input.readme,
    pattern: /workflows\/([a-z_]+)\/badge\.svg/g,
  });

/**
 * .what = the readme lines that name the old package
 */
const getLinesWithOldName = (input: {
  readme: string;
  oldName: string;
}): string[] =>
  input.readme.split('\n').filter((line) => line.includes(input.oldName));

/**
 * .what = pins the package name to every surface that carries it
 * .why = a rename touches the manifest, the lockfile, and the readme; no compiler checks the readme or the urls, so a missed surface ships silently
 *
 * note:
 * - the manifest owns the name; the one literal below is the intended public name, so a rename edits it on purpose
 * - the old name is built from parts so a grep for it finds the readme alone; that makes the grep a convenience, and this test the guard
 */
const intendedName = 'sdk-google-ads';
const oldName = ['google', 'ads', 'api', 'client'].join('-');

describe('the package name', () => {
  const manifest = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  const readme = read('readme.md');

  given('[case1] the manifest', () => {
    when('[t0] its name and urls are read', () => {
      then('the name is the intended public name', () => {
        expect(manifest.name).toEqual(intendedName);
      });
      then('repository names the repo of that name', () => {
        expect(manifest.repository).toEqual(`ehmpathy/${manifest.name}`);
      });
      then('homepage names the repo of that name', () => {
        expect(manifest.homepage).toEqual(
          `https://github.com/ehmpathy/${manifest.name}`,
        );
      });
      then('bugs names the issues of the repo of that name', () => {
        expect(manifest.bugs).toEqual(
          `https://github.com/ehmpathy/${manifest.name}/issues`,
        );
      });
      then('the name and urls read as one reviewable contract', () => {
        expect({
          name: manifest.name,
          repository: manifest.repository,
          homepage: manifest.homepage,
          bugs: manifest.bugs,
        }).toMatchSnapshot();
      });
    });
  });

  given('[case2] the lockfile', () => {
    when('[t0] its two root names are read', () => {
      then('the top name equals the manifest name', () => {
        expect(lock.name).toEqual(manifest.name);
      });
      then('the root package name equals the manifest name', () => {
        expect(lock.packages[''].name).toEqual(manifest.name);
      });
      then('the lockfile names read as one reviewable contract', () => {
        expect({
          name: lock.name,
          packagesRootName: lock.packages[''].name,
        }).toMatchSnapshot();
      });
    });
  });

  given('[case3] the readme', () => {
    when('[t0] its install line, specifiers, and links are read', () => {
      then('the install line names the package', () => {
        expect(readme).toContain(`npm install --save ${manifest.name}`);
      });
      then('every package import specifier is the package name', () => {
        const specifiers = getImportSpecifiersInReadme({ readme });
        expect(new Set(specifiers)).toEqual(new Set([manifest.name]));
      });
      then('every ehmpathy repo link is the package name', () => {
        const slugs = getRepoSlugsInReadme({ readme });
        expect(new Set(slugs)).toEqual(new Set([manifest.name]));
      });
      then('the readme has at least one badge', () => {
        expect(getBadgeWorkflowsInReadme({ readme }).length).toBeGreaterThan(0);
      });
      then('each badge names a workflow that the repo has', () => {
        const workflows = readdirSync(join(root, '.github/workflows'))
          .map((file) => read(`.github/workflows/${file}`))
          .join('\n');
        const absent = getBadgeWorkflowsInReadme({ readme }).filter(
          (name) => !workflows.includes(`name: ${name}`),
        );
        expect(absent).toEqual([]);
      });
      then('the readme surfaces read as one reviewable contract', () => {
        expect({
          specifiers: [...new Set(getImportSpecifiersInReadme({ readme }))],
          slugs: [...new Set(getRepoSlugsInReadme({ readme }))],
          badges: getBadgeWorkflowsInReadme({ readme }),
          oldNameLines: getLinesWithOldName({ readme, oldName }).map((line) =>
            line.split(oldName).join('<old name>'),
          ),
        }).toMatchSnapshot();
      });
      then('the rename note links to the migration anchor', () => {
        expect(readme).toContain('](#migrating-from-1x-to-200)');
      });
      then('the readme has the heading that anchor names', () => {
        expect(readme).toContain('# migrating from 1.x to 2.0.0');
      });
    });

    when('[t1] the lines with the old name are read', () => {
      const lines = getLinesWithOldName({ readme, oldName });
      const bullet = lines.find((line) =>
        line.startsWith('- **the package is renamed**'),
      );

      then('each is the rename note or the migration bullet', () => {
        const stray = lines.filter(
          (line) =>
            !line.startsWith('> renamed from ') &&
            !line.startsWith('- **the package is renamed**'),
        );
        expect(stray).toEqual([]);
      });
      then('the bullet installs the new package', () => {
        expect(bullet).toContain(`npm install ${manifest.name}`);
      });
      then('the bullet names the uninstall of the old package', () => {
        expect(bullet).toContain(`npm uninstall ${oldName}`);
      });
      then('the install comes before the uninstall in the bullet', () => {
        const install = (bullet ?? '').indexOf(`npm install ${manifest.name}`);
        const uninstall = (bullet ?? '').indexOf(`npm uninstall ${oldName}`);
        expect(install).toBeGreaterThan(-1);
        expect(uninstall).toBeGreaterThan(install);
      });
    });
  });

  given('[case4] a readme that went wrong', () => {
    const wrong = [
      "import { A } from 'some-other-name';",
      'see https://github.com/ehmpathy/some-other-name for more',
      '> renamed from `OLD` at 2.0.0',
      'a stray mention of OLD in prose',
      '- **the package is renamed**: `npm uninstall OLD`, then `npm install NEW`',
    ]
      .join('\n')
      .split('OLD')
      .join(oldName)
      .split('NEW')
      .join(intendedName);

    when('[t0] the helpers read it', () => {
      then('the wrong specifier is surfaced', () => {
        expect(getImportSpecifiersInReadme({ readme: wrong })).toEqual([
          'some-other-name',
        ]);
      });
      then('the wrong repo slug is surfaced', () => {
        expect(getRepoSlugsInReadme({ readme: wrong })).toEqual([
          'some-other-name',
        ]);
      });
      then('the stray old-name line is surfaced', () => {
        expect(
          getLinesWithOldName({ readme: wrong, oldName }).some((line) =>
            line.startsWith('a stray mention'),
          ),
        ).toEqual(true);
      });
      then(
        'they surface the wrong specifier, the wrong slug, and the stray line',
        () => {
          expect({
            specifiers: getImportSpecifiersInReadme({ readme: wrong }),
            slugs: getRepoSlugsInReadme({ readme: wrong }),
            oldNameLines: getLinesWithOldName({
              readme: wrong,
              oldName,
            }).map((line) => line.split(oldName).join('<old name>')),
          }).toMatchSnapshot();
        },
      );
    });
  });
});
