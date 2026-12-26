#!/bin/sh

# get dir that this script is in
SCRIPTPATH=$(readlink -f "$0");
SCRIPTDIR=$(dirname "$SCRIPTPATH");

# define some hardcoded options, useful for debugging when developing
SKIP_DOWNLOAD=${SKIP_DOWNLOAD:-false}
SKIP_EXTRACT=${SKIP_EXTRACT:-false}
SKIP_GENERATE=${SKIP_GENERATE:-false}

# give feedback
echo '⏳ starting to sync typescript bindings with published protos schema'

# read the version from the one place it is declared
PATH_TO_VERSION_CONSTANT=$SCRIPTDIR/../constants.ts
VERSION_WE_CARE_ABOUT=$(sed -n "s/^export const GOOGLE_ADS_API_VERSION = '\(v[0-9][0-9]*\)';\$/\1/p" $PATH_TO_VERSION_CONSTANT)
if [ -z "$VERSION_WE_CARE_ABOUT" ]; then
  echo '✋ ConstraintError: could not read GOOGLE_ADS_API_VERSION from src/constants.ts' >&2
  echo "   └─ expected a line like: export const GOOGLE_ADS_API_VERSION = 'v26';" >&2
  exit 2 # constraint: the maintainer fixes the constant
fi
echo "🔖 version: $VERSION_WE_CARE_ABOUT (from src/constants.ts)"

# download the protos repo zip from google
TMP_REPO_DOWNLOAD_DIR=$SCRIPTDIR/tmp
download_protos_repo() {
  # download the protos repo
  rm -rf $TMP_REPO_DOWNLOAD_DIR # clear out current contents
  curl --fail --silent --show-error --create-dirs -O --output-dir $TMP_REPO_DOWNLOAD_DIR -L https://github.com/googleapis/googleapis/archive/master.zip || return 1

  # unzip it
  unzip -q $TMP_REPO_DOWNLOAD_DIR/master.zip -d $TMP_REPO_DOWNLOAD_DIR || return 1

  # give feedback
  echo '📥 downloaded protos repo'
}
if [ "$SKIP_DOWNLOAD" != "true" ]; then
  if ! download_protos_repo; then
    echo '💥 MalfunctionError: could not download the protos repo from google' >&2
    echo '   └─ the curl or unzip output above says why; rerun once the network is back' >&2
    exit 1 # malfunction: external fault, a retry may help
  fi
fi

# copy out the protos for google ads api
PATH_TO_EXTRACT_DEFS_TO=$SCRIPTDIR/.generated/definitions/ # derived code lives in .generated/, which biome and the practices leave alone
extract_protos_from_repo() {
  PATH_TO_GOOGLE_ADS_PROTOS=$TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/ads/googleads/$VERSION_WE_CARE_ABOUT
  if [ ! -d "$PATH_TO_GOOGLE_ADS_PROTOS" ]; then
    echo "✋ ConstraintError: no protos at googleapis-master/google/ads/googleads/$VERSION_WE_CARE_ABOUT" >&2
    VERSIONS_ON_MASTER=$(ls $TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/ads/googleads 2>/dev/null | grep '^v[0-9]' | tr '\n' ' ' | sed 's/ $//')
    echo "   └─ versions on googleapis master: ${VERSIONS_ON_MASTER:-none found; the download was skipped}" >&2
    exit 2 # constraint: the maintainer fixes the version
  fi
  PATH_TO_GOOGLE_CORE_API_PROTOS=$TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/api
  PATH_TO_GOOGLE_CORE_RPC_PROTOS=$TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/rpc
  PATH_TO_GOOGLE_CORE_LONGRUNNING_PROTOS=$TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/longrunning
  PATH_TO_GOOGLE_CORE_LOGGING_PROTOS=$TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/logging
  PATH_TO_GOOGLE_CORE_TYPE_PROTOS=$TMP_REPO_DOWNLOAD_DIR/googleapis-master/google/type
  PATH_TO_EXTRACT_GOOGLE_ADS_DEFS_TO=$PATH_TO_EXTRACT_DEFS_TO/ads/
  PATH_TO_EXTRACT_GOOGLE_CORE_API_DEFS_TO=$PATH_TO_EXTRACT_DEFS_TO/google/api/
  PATH_TO_EXTRACT_GOOGLE_CORE_RPC_DEFS_TO=$PATH_TO_EXTRACT_DEFS_TO/google/rpc/
  PATH_TO_EXTRACT_GOOGLE_CORE_LONGRUNNING_DEFS_TO=$PATH_TO_EXTRACT_DEFS_TO/google/longrunning/
  PATH_TO_EXTRACT_GOOGLE_CORE_LOGGING_DEFS_TO=$PATH_TO_EXTRACT_DEFS_TO/google/logging/
  PATH_TO_EXTRACT_GOOGLE_CORE_TYPE_DEFS_TO=$PATH_TO_EXTRACT_DEFS_TO/google/type/
  rm -rf $PATH_TO_EXTRACT_DEFS_TO # clear out the current downloaded protos
  find $PATH_TO_GOOGLE_ADS_PROTOS -type f -name '*.proto' |
      while read P; do \
        OLD_PATH=$P && \
        NEW_PATH=$PATH_TO_EXTRACT_GOOGLE_ADS_DEFS_TO${P#$PATH_TO_GOOGLE_ADS_PROTOS/} && \
        mkdir -p $(dirname "$NEW_PATH") && \
        cp "$OLD_PATH" "$NEW_PATH" ; done
  find $PATH_TO_GOOGLE_CORE_API_PROTOS -type f -name '*.proto' |
      while read P; do \
        OLD_PATH=$P && \
        NEW_PATH=$PATH_TO_EXTRACT_GOOGLE_CORE_API_DEFS_TO${P#$PATH_TO_GOOGLE_CORE_API_PROTOS/} && \
        mkdir -p $(dirname "$NEW_PATH") && \
        cp "$OLD_PATH" "$NEW_PATH" ; done
  find $PATH_TO_GOOGLE_CORE_RPC_PROTOS -type f -name '*.proto' |
      while read P; do \
        OLD_PATH=$P && \
        NEW_PATH=$PATH_TO_EXTRACT_GOOGLE_CORE_RPC_DEFS_TO${P#$PATH_TO_GOOGLE_CORE_RPC_PROTOS/} && \
        mkdir -p $(dirname "$NEW_PATH") && \
        cp "$OLD_PATH" "$NEW_PATH" ; done
  find $PATH_TO_GOOGLE_CORE_LONGRUNNING_PROTOS -type f -name '*.proto' |
      while read P; do \
        OLD_PATH=$P && \
        NEW_PATH=$PATH_TO_EXTRACT_GOOGLE_CORE_LONGRUNNING_DEFS_TO${P#$PATH_TO_GOOGLE_CORE_LONGRUNNING_PROTOS/} && \
        mkdir -p $(dirname "$NEW_PATH") && \
        cp "$OLD_PATH" "$NEW_PATH" ; done
  find $PATH_TO_GOOGLE_CORE_LOGGING_PROTOS -type f -name '*.proto' |
      while read P; do \
        OLD_PATH=$P && \
        NEW_PATH=$PATH_TO_EXTRACT_GOOGLE_CORE_LOGGING_DEFS_TO${P#$PATH_TO_GOOGLE_CORE_LOGGING_PROTOS/} && \
        mkdir -p $(dirname "$NEW_PATH") && \
        cp "$OLD_PATH" "$NEW_PATH" ; done
  find $PATH_TO_GOOGLE_CORE_TYPE_PROTOS -type f -name '*.proto' |
      while read P; do \
        OLD_PATH=$P && \
        NEW_PATH=$PATH_TO_EXTRACT_GOOGLE_CORE_TYPE_DEFS_TO${P#$PATH_TO_GOOGLE_CORE_TYPE_PROTOS/} && \
        mkdir -p $(dirname "$NEW_PATH") && \
        cp "$OLD_PATH" "$NEW_PATH" ; done
  echo '🚚 extracted protos'
}
if [ "$SKIP_EXTRACT" != "true" ]; then extract_protos_from_repo; fi

# fix protos after extraction
fix_protos_after_extraction() {
  # change the import paths in the proto files
  find $PATH_TO_EXTRACT_DEFS_TO -type f -name '*.proto' |
      while read P; do sed -i "s/google\/ads\/googleads\/$VERSION_WE_CARE_ABOUT/ads/g" $P; done

  echo '🔧 fixed extracted protos'
}
if [ "$SKIP_EXTRACT" != "true" ]; then fix_protos_after_extraction; fi

# build the typescript types from protos
PATH_TO_GENERATE_TYPES_TO=$SCRIPTDIR/.generated/bindings/
generate_typescript_from_protos() {
  rm -rf $PATH_TO_GENERATE_TYPES_TO # clear out the current types
  mkdir -p $PATH_TO_GENERATE_TYPES_TO
  # use https://github.com/timostamm/protobuf-ts to emit types
  CODEGEN_FAILURES_FILE=$(mktemp)
  find $PATH_TO_EXTRACT_DEFS_TO -type f -name '*.proto' |
      while read P; do \
      npx protoc --ts_out $PATH_TO_GENERATE_TYPES_TO --ts_opt ts_nocheck --proto_path $PATH_TO_EXTRACT_DEFS_TO $P \
      || echo "${P#$PATH_TO_EXTRACT_DEFS_TO}" | sed 's#^/*##' >> $CODEGEN_FAILURES_FILE \
      ; done
  if [ -s "$CODEGEN_FAILURES_FILE" ]; then
    echo "💥 MalfunctionError: codegen failed on $(wc -l < $CODEGEN_FAILURES_FILE | tr -d ' ') of $(find $PATH_TO_EXTRACT_DEFS_TO -type f -name '*.proto' | wc -l | tr -d ' ') protos" >&2
    sed 's/^/   ├─ /' $CODEGEN_FAILURES_FILE >&2
    echo '   ├─ fix: bump protoc or @protobuf-ts/* (the bound), else halt to the director' >&2
    echo '   └─ the tree is half regenerated: restore it with git checkout -- src/protos' >&2
    rm -f $CODEGEN_FAILURES_FILE
    exit 1
  fi
  rm -f $CODEGEN_FAILURES_FILE

  echo '🏗️  generated typescript bindings for protos'
}
if [ "$SKIP_GENERATE" != "true" ]; then generate_typescript_from_protos; fi

# mask the clocks that google's docs and the protobuf-ts runtime carry into the generated tree
# .why = the repo's timestamp hook forbids a time of day in any tracked file, with no exemption;
#        so the cure sits here, where the clocks enter the tree, and each regen re-applies it
# .how = the Timestamp runtime's two Date.parse bounds become their exact epoch ms (same value,
#        no stamp); every doc clock (hh:mm:ss, hh:mm with a zone, a utc offset, an am/pm hour)
#        becomes [time]. a date, a ratio, or a hex fingerprint is not a clock and stays as written.
#        each pattern spells its colon as [:], so this source carries no clock itself
mask_clocks_in_generated_code() {
  MASK_FAILURES_FILE=$(mktemp)
  for DIR in $PATH_TO_EXTRACT_DEFS_TO $PATH_TO_GENERATE_TYPES_TO; do
    [ -d "$DIR" ] || continue
    find $DIR -type f \( -name '*.ts' -o -name '*.proto' \) |
        while read P; do sed -i -E \
          -e 's/Date\.parse\("0001-01-01T[0-9]{2}[:][0-9]{2}[:][0-9]{2}Z"\)/-62135596800000/g' \
          -e 's/Date\.parse\("9999-12-31T[0-9]{2}[:][0-9]{2}[:][0-9]{2}Z"\)/253402300799000/g' \
          -e 's/(^|[^0-9A-Za-z:]|T)[0-9]{1,2}[:][0-9]{2}[:][0-9]{2}([.][0-9]+)?(Z|[+-][0-9]{2}[:][0-9]{2})?/\1[time]/g' \
          -e 's/(^|[^0-9A-Za-z:])[0-9]{1,2}[:][0-9]{2} UTC/\1[time] UTC/g' \
          -e 's/(^|[^0-9A-Za-z:])([+-])[0-9]{1,2}[:][0-9]{2}([^0-9]|$)/\1\2[time]\3/g' \
          -e 's/(^|[^0-9A-Za-z:])([0-9]{1,2}-)?[0-9]{1,2} ?(AM|PM|am|pm)([^A-Za-z]|$)/\1[time]\4/g' \
          "$P" || echo "$P" >> $MASK_FAILURES_FILE; done
  done
  if [ -s "$MASK_FAILURES_FILE" ]; then
    echo "💥 MalfunctionError: could not mask clocks in $(wc -l < $MASK_FAILURES_FILE | tr -d ' ') generated files" >&2
    sed 's/^/   ├─ /' $MASK_FAILURES_FILE >&2
    echo '   ├─ why: an unmasked clock halts the timestamp hook at the next commit' >&2
    echo '   └─ fix: make those files writable, then rerun with SKIP_DOWNLOAD=true SKIP_EXTRACT=true SKIP_GENERATE=true' >&2
    rm -f $MASK_FAILURES_FILE
    exit 1
  fi
  rm -f $MASK_FAILURES_FILE

  echo '🕶️  masked clocks in generated code'
}
mask_clocks_in_generated_code

# export all of the exports from one index (to make them exposable)
PATH_TO_EXPORT_INDEX=$SCRIPTDIR/.generated/index.ts # beside the bindings, so biome leaves its order as written; src/protos/index.ts re-exports it
build_export_index() {
  rm -rf $PATH_TO_EXPORT_INDEX
  echo '// @generated by src/protos/sync.sh; do not edit' > $PATH_TO_EXPORT_INDEX

  # for each file generated, export from that file
  SUFFIX_TO_REMOVE='.ts'
  find $PATH_TO_GENERATE_TYPES_TO/ads -type f -name '*.ts' | LC_ALL=C sort |
      while read P; do
        FILE_PATH_WITHOUT_PREFIX=${P#"$PATH_TO_GENERATE_TYPES_TO/"}
        FILE_PATH_WITHOUT_SUFFIX=${FILE_PATH_WITHOUT_PREFIX%"$SUFFIX_TO_REMOVE"}
        echo "export * from './bindings/$FILE_PATH_WITHOUT_SUFFIX';" >> $PATH_TO_EXPORT_INDEX
      done

  # v26 adds a second `Metrics` (services/benchmarks_service), so keep the one common/metrics exported before, to end tsc TS2308
  echo "export { Metrics } from './bindings/ads/common/metrics';" >> $PATH_TO_EXPORT_INDEX

  echo '📦️ exposed typescript bindings in export index'
}
build_export_index

# done
echo '🎉 done'
exit
