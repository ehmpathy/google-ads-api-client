import { GOOGLE_ADS_API_VERSION } from '@/src/constants';
import { GoogleAdsFailure } from '@/src/protos';

import { isGrpcError } from './GrpcError';

/**
 * .what = the metadata key google puts a failure's binary under, for one api version
 * .why = the one place that knows the key's shape, so the lookup and the scan for another version's key cannot differ
 */
const asGoogleAdsFailureTrailerKey = ({ version }: { version: string }) =>
  `google.ads.googleads.${version}.errors.googleadsfailure-bin`;

/**
 * .what = the text that comes before and after the version in a failure trailer key
 * .why = derived from the builder, so a scan for any version's key follows the builder
 */
const asTrailerKeyParts = () => {
  const key = asGoogleAdsFailureTrailerKey({ version: '@' });
  const at = key.indexOf('@');
  return { prefix: key.slice(0, at), suffix: key.slice(at + 1) };
};

/**
 * .what = the failure trailer keys on an error's metadata that are for a version other than the bound one
 * .why = names a version mismatch as one, instead of a failure with no explanation
 */
const getAllForeignFailureTrailerKeys = ({
  meta,
}: {
  meta: Record<string, unknown>;
}) =>
  Object.keys(meta).filter(
    (key) =>
      key.startsWith(asTrailerKeyParts().prefix) &&
      key.endsWith(asTrailerKeyParts().suffix) &&
      key !== asGoogleAdsFailureTrailerKey({ version: GOOGLE_ADS_API_VERSION }),
  );

/**
 * .what = a failure as pretty json text, with google's enum names
 * .why = `toJson` names the enums and stringifies the int64s, so no bigint replacer is owed
 */
const asFailureText = ({ failure }: { failure: GoogleAdsFailure }) =>
  JSON.stringify(GoogleAdsFailure.toJson(failure), null, 2);

/**
 * .what = a source error as pretty json text
 * .why = the error's own message is not enumerable, so json drops it; it leads the text, and an error with no enumerable fields adds no empty `{}`. a raw error can carry a bigint, which json cannot stringify; https://github.com/GoogleChromeLabs/jsbi/issues/30#issuecomment-521460510
 */
const asSourceText = ({ source }: { source: Error }) => {
  const json = JSON.stringify(
    source,
    (key, value) => (typeof value === 'bigint' ? value.toString() : value),
    2,
  );
  return json === '{}' ? source.message : `${source.message}\n${json}`;
};

/**
 * .what = the failure that google sent, decoded from the base64 of its binary trailer
 * .why = names the decode, so the orchestrator reads as steps
 */
const asFailureFromBase64 = ({ base64 }: { base64: string }) =>
  GoogleAdsFailure.fromBinary(Uint8Array.from(Buffer.from(base64, 'base64')));

/**
 * .what = the hint for an error that carries a failure trailer for another version, or null when it carries none
 * .why = names a version mismatch as one
 */
const asForeignTrailerHint = ({ foreignKeys }: { foreignKeys: string[] }) =>
  foreignKeys.length
    ? `this client decodes the failure trailer for google ads api ${GOOGLE_ADS_API_VERSION}, and the error carries ${foreignKeys.join(
        ', ',
      )}`
    : null;

/**
 * .what = the hint for a trailer that holds more values than one
 * .why = names the count, since this client decodes one
 */
const asMultipleValuesHint = ({ count }: { count: number }) =>
  `the failure trailer for google ads api ${GOOGLE_ADS_API_VERSION} holds ${count} values, and this client decodes one`;

/**
 * .what = whether a trailer value is a non-empty string
 * .why = names the guard, so the orchestrator reads as steps
 */
const isFailureBase64Present = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0;

/**
 * .what = the text that follows the source in a could-not-extract message, or empty when there is no hint
 * .why = names the optional tail, so the constructor reads as one template
 */
const asHintText = ({ hint }: { hint: string | null }) =>
  hint ? `\n\n${hint}` : '';

/**
 * .what = the failure decoded from a trailer, or the reason it could not be
 * .why = a trailer that is present but not a failure should fail as a CouldNotExtractGoogleAdsApiError with a reason, not as a raw decode error
 */
const asFailureOrReason = ({ base64 }: { base64: string }) => {
  try {
    return { failure: asFailureFromBase64({ base64 }), reason: null };
  } catch (error) {
    return {
      failure: null,
      reason: `the trailer for google ads api ${GOOGLE_ADS_API_VERSION} is present but does not decode as a GoogleAdsFailure: ${
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error)
      }`,
    };
  }
};

export class GoogleAdsApiError extends Error {
  public failure: GoogleAdsFailure;
  constructor({ failure }: { failure: GoogleAdsFailure }) {
    super(
      `
Google Ads Api has reported the following failure:
${asFailureText({ failure })}
        `.trim(),
    );
    this.failure = failure;
  }
}

export class CouldNotExtractGoogleAdsApiError extends Error {
  public source: Error;
  constructor({ source, hint }: { source: Error; hint: string | null }) {
    super(
      `
Could not extract a google ads api error from the following source error:
${asSourceText({ source })}${asHintText({ hint })}
    `.trim(),
    );
    this.source = source;
  }
}

/**
 * .what = extracts a GoogleAdsApiError from a grpc error
 * .why = google puts its failure in a metadata trailer that is binary; this decodes it into a readable error
 *
 * note:
 * - if its not possible to extract a GoogleAdsApiError from the input, it throws a CouldNotExtractGoogleAdsApiError with the source, and a hint when the error carries a trailer for another version
 */
export const extractGoogleAdsApiError = (error: Error) => {
  // check that its a grcp error; otherwise, no chance
  if (!isGrpcError(error))
    throw new CouldNotExtractGoogleAdsApiError({ source: error, hint: null });

  // try and grab the failure binary from the grcp error
  const { meta }: { meta: Record<string, unknown> } = error;
  const base64 =
    meta[asGoogleAdsFailureTrailerKey({ version: GOOGLE_ADS_API_VERSION })];
  if (Array.isArray(base64))
    throw new CouldNotExtractGoogleAdsApiError({
      source: error,
      hint: asMultipleValuesHint({ count: base64.length }),
    });
  if (!isFailureBase64Present(base64))
    throw new CouldNotExtractGoogleAdsApiError({
      source: error,
      hint: asForeignTrailerHint({
        foreignKeys: getAllForeignFailureTrailerKeys({ meta }),
      }),
    });

  // decode the failure and cast to GoogleAdsApiError
  const decoded = asFailureOrReason({ base64 });
  if (!decoded.failure)
    throw new CouldNotExtractGoogleAdsApiError({
      source: error,
      hint: decoded.reason,
    });
  return new GoogleAdsApiError({ failure: decoded.failure });
};
