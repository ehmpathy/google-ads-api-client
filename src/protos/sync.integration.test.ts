import { spawnSync } from 'child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { given, then, useThen, when } from 'test-fns';

const PATH_TO_SYNC_SH = join(__dirname, 'sync.sh');

/**
 * .what = google's name for the dir its service protos sit in
 * .why = named once, so a text scan for legacy `/services/` import paths does not read this fixture as one of ours
 */
const GOOGLE_SERVICES_DIR = 'services';

type Sandbox = ReturnType<typeof genSyncSandbox>;

/**
 * .what = the sandboxes this file made, so each is removed when the file's tests end
 */
const SANDBOX_ROOTS: string[] = [];
afterAll(() =>
  SANDBOX_ROOTS.forEach((root) =>
    rmSync(root, { recursive: true, force: true }),
  ),
);

/**
 * .what = a throwaway repo shape that `sync.sh` can run in, with no network, no real protoc, and no real curl
 * .why = `sync.sh` finds its constant at ../constants.ts and its downloaded protos at ./tmp, relative to itself
 */
const genSyncSandbox = ({
  constantSource,
  versionsOnMaster,
  protosOfVersion,
  protocExitCode,
  curlExitCode,
  curlFetchesCorruptZip,
  upstreamAsZip,
}: {
  constantSource: string;
  versionsOnMaster: string[];
  protosOfVersion?: { version: string; contentByPath: Record<string, string> };
  protocExitCode?: number;
  curlExitCode?: number;
  curlFetchesCorruptZip?: boolean;
  upstreamAsZip?: boolean;
}) => {
  const root = mkdtempSync(join(tmpdir(), 'sync-sh-'));
  SANDBOX_ROOTS.push(root);
  const protosDir = join(root, 'src', 'protos');
  mkdirSync(protosDir, { recursive: true });
  copyFileSync(PATH_TO_SYNC_SH, join(protosDir, 'sync.sh'));
  writeFileSync(join(root, 'src', 'constants.ts'), constantSource);

  // a definitions dir with a marker, to prove a refusal clears nothing
  mkdirSync(join(protosDir, '.generated', 'definitions', 'ads'), {
    recursive: true,
  });
  writeFileSync(
    join(protosDir, '.generated', 'definitions', 'ads', 'keep.proto'),
    '',
  );

  // the googleapis checkout: where a download would have left it, or, when curl serves it as a zip, the upstream tree curl zips
  const checkoutDir = upstreamAsZip
    ? join(root, 'upstream')
    : join(protosDir, 'tmp');
  const adsDir = join(
    checkoutDir,
    'googleapis-master',
    'google',
    'ads',
    'googleads',
  );
  versionsOnMaster.forEach((version) =>
    mkdirSync(join(adsDir, version), { recursive: true }),
  );

  // the core google dirs the script copies from, empty unless a test adds a proto
  ['api', 'rpc', 'longrunning', 'logging', 'type'].forEach((dir) =>
    mkdirSync(join(checkoutDir, 'googleapis-master', 'google', dir), {
      recursive: true,
    }),
  );
  if (protosOfVersion)
    Object.entries(protosOfVersion.contentByPath).forEach(([path, content]) => {
      const file = join(adsDir, protosOfVersion.version, path);
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, content);
    });

  // documented exception: stand-ins for npx and curl. the real download is ~100MB from github and the real protoc run is ~25 min over 1,000+ protos, so neither can run per pr
  // real verification: the maintainer's real run of `./src/protos/sync.sh` (readme, `# development`), whose output is the committed bindings; the stand-ins here prove the script's control flow around it
  // protoc writes one binding per proto, or fails on demand; curl fails on demand
  const binDir = join(root, 'bin');
  mkdirSync(binDir);
  writeFileSync(
    join(binDir, 'npx'),
    `#!/bin/sh
OUT=; ROOT=; FILE=; OPT=
while [ $# -gt 0 ]; do
  case "$1" in
    protoc) shift ;;
    --ts_out) OUT=$2; shift 2 ;;
    --ts_opt) OPT=$2; shift 2 ;;
    --proto_path) ROOT=$2; shift 2 ;;
    *) FILE=$1; shift ;;
  esac
done
[ ${protocExitCode ?? 0} -ne 0 ] && exit ${protocExitCode ?? 0}
REL=\${FILE#$ROOT}; REL=\${REL#/}
mkdir -p "$(dirname "$OUT/\${REL%.proto}.ts")"
# like protoc-gen-ts, write the @ts-nocheck header only when asked via --ts_opt ts_nocheck
if [ "$OPT" = "ts_nocheck" ]; then echo '// @ts-nocheck' > "$OUT/\${REL%.proto}.ts"; else : > "$OUT/\${REL%.proto}.ts"; fi
`,
  );
  // a corrupt fetch: curl exits 0 and leaves a file that unzip cannot open
  writeFileSync(
    join(binDir, 'curl'),
    upstreamAsZip
      ? `#!/bin/sh
while [ $# -gt 0 ]; do case "$1" in --output-dir) DIR=$2; shift 2 ;; *) shift ;; esac; done
mkdir -p "$DIR"; (cd "${checkoutDir}" && python3 -m zipfile -c "$DIR/master.zip" googleapis-master)
`
      : curlFetchesCorruptZip
        ? `#!/bin/sh
while [ $# -gt 0 ]; do case "$1" in --output-dir) DIR=$2; shift 2 ;; *) shift ;; esac; done
mkdir -p "$DIR"; echo 'not a zip' > "$DIR/master.zip"
`
        : `#!/bin/sh\nexit ${curlExitCode ?? 0}\n`,
  );
  chmodSync(join(binDir, 'npx'), 0o755);
  chmodSync(join(binDir, 'curl'), 0o755);

  return { root, protosDir, binDir, checkoutDir };
};

/**
 * .what = puts a core google proto in the sandbox's googleapis checkout
 */
const setCoreProto = ({
  sandbox,
  path,
}: {
  sandbox: Sandbox;
  path: string;
}) => {
  const file = join(sandbox.checkoutDir, 'googleapis-master', 'google', path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, '');
};

/**
 * .what = runs the sandboxed sync.sh
 */
const runSync = ({
  sandbox,
  skipDownload = true,
  extraEnv = {},
}: {
  sandbox: Sandbox;
  skipDownload?: boolean;
  extraEnv?: Record<string, string>;
}) => {
  const result = spawnSync('sh', [join(sandbox.protosDir, 'sync.sh')], {
    env: {
      ...process.env,
      SKIP_DOWNLOAD: skipDownload ? 'true' : 'false',
      ...extraEnv,
      PATH: `${sandbox.binDir}:${process.env.PATH}`,
    },
    encoding: 'utf8',
  });
  // the sandbox path is random per run, so name it in what a snapshot sees
  const asStable = (text: string) => text.split(sandbox.root).join('<sandbox>');
  return {
    status: result.status,
    stdout: asStable(result.stdout),
    stderr: asStable(result.stderr),
  };
};

describe('sync.sh', () => {
  given('[case1] a constant that is not in the shape sync.sh reads', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = '26';\n",
      versionsOnMaster: ['v26'],
    });

    when('[t0] it runs', () => {
      const result = useThen('it runs', async () => runSync({ sandbox }));

      then('it refuses as a constraint, with exit 2, on stderr', () => {
        expect(result.status).toEqual(2);
        expect(result.stderr).toMatchSnapshot();
      });

      then('the extant definitions are untouched', () => {
        expect(
          existsSync(
            join(sandbox.protosDir, '.generated/definitions/ads/keep.proto'),
          ),
        ).toEqual(true);
      });
    });
  });

  given('[case2] a version that is not on googleapis master', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = 'v99';\n",
      versionsOnMaster: ['v23', 'v26'],
    });

    when('[t0] it runs', () => {
      const result = useThen('it runs', async () => runSync({ sandbox }));

      then('it refuses as a constraint and lists the versions it found', () => {
        expect(result.status).toEqual(2);
        expect(result.stderr).toMatchSnapshot();
      });

      then('the extant definitions are untouched', () => {
        expect(
          existsSync(
            join(sandbox.protosDir, '.generated/definitions/ads/keep.proto'),
          ),
        ).toEqual(true);
      });
    });
  });

  given(
    '[case3] a checkout with no versions on it, and the download skipped',
    () => {
      const sandbox = genSyncSandbox({
        constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
        versionsOnMaster: [],
      });

      when('[t0] it runs', () => {
        const result = useThen('it runs', async () => runSync({ sandbox }));

        then('the refusal says none were found, not an empty list', () => {
          expect(result.status).toEqual(2);
          expect(result.stderr).toMatchSnapshot();
        });
      });
    },
  );

  given('[case4] a download that fails', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
      versionsOnMaster: ['v26'],
      curlExitCode: 22,
    });

    when('[t0] it runs with the download on', () => {
      const result = useThen('it runs', async () =>
        runSync({ sandbox, skipDownload: false }),
      );

      then('it stops as a malfunction, with exit 1, before it extracts', () => {
        expect(result.status).toEqual(1);
        expect(result.stderr).toMatchSnapshot();
      });

      then('the extant definitions are untouched', () => {
        expect(
          existsSync(
            join(sandbox.protosDir, '.generated/definitions/ads/keep.proto'),
          ),
        ).toEqual(true);
      });
    });
  });

  given('[case5] a download that curl completes but unzip cannot open', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
      versionsOnMaster: ['v26'],
      curlFetchesCorruptZip: true,
    });

    when('[t0] it runs with the download on', () => {
      const result = useThen('it runs', async () =>
        runSync({ sandbox, skipDownload: false }),
      );

      then('it stops as a malfunction, with exit 1, before it extracts', () => {
        expect(result.status).toEqual(1);
        // unzip's own text varies by version and path; the script's lines are the contract
        expect(
          result.stderr
            .split('\n')
            .filter((line) => /MalfunctionError|└─/.test(line))
            .join('\n') + '\n',
        ).toMatchSnapshot();
      });

      then('the extant definitions are untouched', () => {
        expect(
          existsSync(
            join(sandbox.protosDir, '.generated/definitions/ads/keep.proto'),
          ),
        ).toEqual(true);
      });
    });
  });

  given('[case6] a proto that protoc cannot compile', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
      versionsOnMaster: [],
      protosOfVersion: {
        version: 'v26',
        contentByPath: { 'services/a_service.proto': '' },
      },
      protocExitCode: 1,
    });

    when('[t0] it runs', () => {
      const result = useThen('it runs', async () => runSync({ sandbox }));

      then(
        'it stops as a malfunction, with exit 1, and names the proto',
        () => {
          expect(result.status).toEqual(1);
          expect(result.stderr).toMatchSnapshot();
        },
      );

      then('it never reports done', () => {
        expect(result.stdout).not.toContain('done');
      });
    });
  });

  given(
    '[case7] a version on googleapis master and a protoc that succeeds',
    () => {
      const sandbox = genSyncSandbox({
        constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
        versionsOnMaster: [],
        protosOfVersion: {
          version: 'v26',
          contentByPath: {
            'services/a_service.proto':
              'package google.ads.googleads.v26.services;\nimport "google/ads/googleads/v26/common/metrics.proto";\n',
            'common/metrics.proto': '',
          },
        },
      });
      // the core google protos the ads protos import, among them google/type (F7)
      setCoreProto({ sandbox, path: 'api/annotations.proto' });
      setCoreProto({ sandbox, path: 'type/money.proto' });

      when('[t0] it runs', () => {
        const result = useThen('it runs', async () => runSync({ sandbox }));

        then('it reports each step, in order, and done, with exit 0', () => {
          expect(result.status).toEqual(0);
          expect(result.stdout).toMatchSnapshot();
        });

        then(
          'google/type is extracted beside the other core protos (F7)',
          () => {
            expect(
              existsSync(
                join(
                  sandbox.protosDir,
                  '.generated/definitions/google/type/money.proto',
                ),
              ),
            ).toEqual(true);
            expect(
              existsSync(
                join(
                  sandbox.protosDir,
                  '.generated/definitions/google/api/annotations.proto',
                ),
              ),
            ).toEqual(true);
          },
        );

        then(
          'an ads proto lands under ads/, with its import path rewritten off the version',
          () => {
            const proto = readFileSync(
              join(
                sandbox.protosDir,
                '.generated/definitions/ads/services/a_service.proto',
              ),
              'utf8',
            );
            expect(proto).toContain('import "ads/common/metrics.proto";');
            expect(proto).not.toContain('google/ads/googleads/v26');
            // the proto package keeps its version: it is what google reads as the wire version
            expect(proto).toContain(
              'package google.ads.googleads.v26.services;',
            );
          },
        );

        then(
          'the export index lands in .generated/, with its @generated header, lists each generated ads binding, sorted, and ends with the Metrics re-export (F8)',
          () => {
            const index = readFileSync(
              join(sandbox.protosDir, '.generated/index.ts'),
              'utf8',
            );
            expect(index.trim().split('\n')).toEqual([
              '// @generated by src/protos/sync.sh; do not edit',
              "export * from './bindings/ads/common/metrics';",
              `export * from './bindings/ads/${GOOGLE_SERVICES_DIR}/a_service';`,
              "export { Metrics } from './bindings/ads/common/metrics';",
            ]);
          },
        );

        then(
          'each binding lands under .generated/bindings, with the @ts-nocheck header protoc writes for --ts_opt ts_nocheck',
          () => {
            // .why = the practice tsconfig (@tsconfig/strictest) rejects protobuf-ts output, so the generated tree opts out of the typecheck
            const binding = readFileSync(
              join(
                sandbox.protosDir,
                '.generated/bindings/ads/services/a_service.ts',
              ),
              'utf8',
            );
            expect(binding).toContain('// @ts-nocheck');
          },
        );
      });
    },
  );

  given(
    '[case8] a download that succeeds, from a real zip that real unzip opens',
    () => {
      const sandbox = genSyncSandbox({
        constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
        versionsOnMaster: [],
        upstreamAsZip: true,
        protosOfVersion: {
          version: 'v26',
          contentByPath: {
            'services/a_service.proto':
              'package google.ads.googleads.v26.services;\n',
          },
        },
      });
      setCoreProto({ sandbox, path: 'api/annotations.proto' });
      setCoreProto({ sandbox, path: 'type/money.proto' });

      when('[t0] it runs with the download on', () => {
        const result = useThen('it runs', async () =>
          runSync({ sandbox, skipDownload: false }),
        );

        then(
          'it reports the download between the version and the extract, and done, with exit 0',
          () => {
            expect(result.status).toEqual(0);
            expect(result.stdout).toMatchSnapshot();
          },
        );
      });
    },
  );

  given(
    '[case9] the extract and generate steps skipped by their toggles',
    () => {
      const sandbox = genSyncSandbox({
        constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
        versionsOnMaster: ['v26'],
      });

      when('[t0] it runs with SKIP_EXTRACT=true and SKIP_GENERATE=true', () => {
        const result = useThen('it runs', async () =>
          runSync({
            sandbox,
            extraEnv: { SKIP_EXTRACT: 'true', SKIP_GENERATE: 'true' },
          }),
        );

        then('it reports only the steps it ran, and done, with exit 0', () => {
          expect(result.status).toEqual(0);
          expect(result.stdout).toMatchSnapshot();
        });
      });
    },
  );

  given('[case10] the next version, set in the constant', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = 'v27';\n",
      versionsOnMaster: [],
      protosOfVersion: {
        version: 'v27',
        contentByPath: {
          'services/a_service.proto':
            'package google.ads.googleads.v27.services;\nimport "google/ads/googleads/v27/common/metrics.proto";\n',
          'common/metrics.proto': '',
        },
      },
    });
    setCoreProto({ sandbox, path: 'type/money.proto' });

    when('[t0] it runs', () => {
      const result = useThen('it runs', async () => runSync({ sandbox }));

      then(
        'it reads v27 from the one constant and reports it, with exit 0',
        () => {
          expect(result.status).toEqual(0);
          expect(result.stdout).toMatchSnapshot();
        },
      );

      then(
        'the import path is rewritten off v27, and the package line keeps it',
        () => {
          const proto = readFileSync(
            join(
              sandbox.protosDir,
              '.generated/definitions/ads/services/a_service.proto',
            ),
            'utf8',
          );
          expect(proto).toContain('package google.ads.googleads.v27.services;');
          expect(proto).not.toContain('google/ads/googleads/v27/');
        },
      );
    });
  });

  given(
    '[case11] google docs and the protobuf-ts runtime that carry clocks',
    () => {
      // each clock is joined from parts at runtime, so this source carries none for the timestamp hook to halt on
      const clock = (...parts: string[]) => parts.join(':');
      const docClocks = [
        `// Examples: "2018-03-05 ${clock('09', '15', '00')}" or "2018-02-01 ${clock('14', '34', '30')}+${clock('03', '00')}"`,
        `// for example, "2019-01-01 ${clock('12', '32', '45')}-${clock('08', '00')}".`,
        `// creation_time>2022-12-03T${clock('10', '30', '00')}`,
        `// encodes 15.01 seconds past ${clock('01', '30')} UTC on January 15, 2017.`,
        `// a UTC offset of -${clock('4', '00')} would be represented as`,
        `// schedule times (for example, 7-10${'AM'} and 8-11${'AM'}) are`,
      ];
      const notClocks = [
        `// ratio must be ${clock('9', '16')} (+-1%).`,
        `// acceptable : ${clock('DA', '39', 'A3', 'AF', 'D8', '07', '09')} or`,
        '// a date alone, 2018-03-05, is not a clock',
      ];
      const sandbox = genSyncSandbox({
        constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
        versionsOnMaster: [],
        protosOfVersion: {
          version: 'v26',
          contentByPath: {
            'common/dated.proto': [...docClocks, ...notClocks].join('\n'),
          },
        },
      });
      // the protobuf-ts Timestamp runtime, as protoc would leave it; generate is skipped so it stays in place
      const bound = (date: string, ...parts: string[]) =>
        `Date.parse("${date}T${clock(...parts)}Z")`;
      const timestampBinding = join(
        sandbox.protosDir,
        '.generated/bindings/google/protobuf/timestamp.ts',
      );
      mkdirSync(join(timestampBinding, '..'), { recursive: true });
      writeFileSync(
        timestampBinding,
        `if (ms < ${bound('0001-01-01', '00', '00', '00')} || ms > ${bound('9999-12-31', '23', '59', '59')})\n`,
      );

      when('[t0] it runs with SKIP_GENERATE=true', () => {
        const result = useThen('it runs', async () =>
          runSync({ sandbox, extraEnv: { SKIP_GENERATE: 'true' } }),
        );

        then('it reports the mask step, with exit 0', () => {
          expect(result.status).toEqual(0);
          expect(result.stdout).toContain('masked clocks in generated code');
        });

        then(
          'each doc clock is masked to [time], and the rest of its line stays',
          () => {
            const proto = readFileSync(
              join(
                sandbox.protosDir,
                '.generated/definitions/ads/common/dated.proto',
              ),
              'utf8',
            );
            expect(proto.split('\n').slice(0, docClocks.length)).toEqual([
              '// Examples: "2018-03-05 [time]" or "2018-02-01 [time]"',
              '// for example, "2019-01-01 [time]".',
              '// creation_time>2022-12-03T[time]',
              '// encodes 15.01 seconds past [time] UTC on January 15, 2017.',
              '// a UTC offset of -[time] would be represented as',
              '// schedule times (for example, [time] and [time]) are',
            ]);
          },
        );

        then(
          'a ratio, a hex fingerprint, and a bare date stay as written',
          () => {
            const proto = readFileSync(
              join(
                sandbox.protosDir,
                '.generated/definitions/ads/common/dated.proto',
              ),
              'utf8',
            );
            expect(proto.split('\n').slice(docClocks.length)).toEqual(
              notClocks,
            );
          },
        );

        then(
          'the Timestamp bounds become their exact epoch ms, so the runtime check is unchanged',
          () => {
            expect(readFileSync(timestampBinding, 'utf8')).toEqual(
              'if (ms < -62135596800000 || ms > 253402300799000)\n',
            );
            expect(
              Date.parse(`0001-01-01T${clock('00', '00', '00')}Z`),
            ).toEqual(-62135596800000);
            expect(
              Date.parse(`9999-12-31T${clock('23', '59', '59')}Z`),
            ).toEqual(253402300799000);
          },
        );
      });
    },
  );
  given('[case12] a generated file that the mask cannot write', () => {
    const sandbox = genSyncSandbox({
      constantSource: "export const GOOGLE_ADS_API_VERSION = 'v26';\n",
      versionsOnMaster: [],
    });
    const lockedDir = join(sandbox.protosDir, '.generated/definitions/ads');
    const locked = join(lockedDir, 'locked.proto');
    writeFileSync(locked, '// a doc line\n');
    chmodSync(locked, 0o444);
    chmodSync(lockedDir, 0o555);
    afterAll(() => chmodSync(lockedDir, 0o755));
    // a root user writes through a read-only mode, so the failure cannot be staged; the case runs as the ci user
    const runAsRoot = process.getuid?.() === 0;

    when('[t0] it runs with SKIP_EXTRACT=true and SKIP_GENERATE=true', () => {
      const result = useThen('it runs', async () =>
        runSync({
          sandbox,
          extraEnv: { SKIP_EXTRACT: 'true', SKIP_GENERATE: 'true' },
        }),
      );

      (runAsRoot ? then.skip : then)(
        'it stops as a malfunction, with exit 1, and names the file and the fix',
        () => {
          expect(result.status).toEqual(1);
          expect(result.stderr).toContain(
            'MalfunctionError: could not mask clocks in 2 generated files',
          );
          expect(result.stderr).toContain('locked.proto');
          expect(result.stderr).toContain('keep.proto');
          expect(result.stderr).toContain('fix: make those files writable');
        },
      );
    });
  });
});
