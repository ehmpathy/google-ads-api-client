/* eslint-disable @typescript-eslint/camelcase */
import { given, then, when } from 'test-fns';

import {
  AuthorizationErrorEnum_AuthorizationError,
  CouldNotExtractGoogleAdsApiError,
  extractGoogleAdsApiError,
  GOOGLE_ADS_API_VERSION,
  GoogleAdsApiError,
  GoogleAdsFailure,
} from '..';

const TRAILER_KEY = `google.ads.googleads.${GOOGLE_ADS_API_VERSION}.errors.googleadsfailure-bin`;

/**
 * .what = a grpc error as @protobuf-ts/grpc-transport throws it, with the given metadata
 * .why = lets the decode be proven with no creds and no call to google
 */
const genGrpcError = ({ meta }: { meta: Record<string, string | string[]> }) =>
  Object.assign(new Error('16 UNAUTHENTICATED'), {
    name: 'RpcError',
    code: 'UNAUTHENTICATED',
    meta: { 'grpc-status-details-bin': 'AA==', ...meta },
  });

/**
 * .what = the error a call throws, or undefined if it did not throw
 * .why = lets a test assert on a thrown error with no `let` or `as` cast
 */
const getOneError = ({ call }: { call: () => unknown }): unknown => {
  try {
    call();
    return undefined;
  } catch (error) {
    return error;
  }
};

describe('extractGoogleAdsApiError', () => {
  given(
    '[case1] a grpc error with the failure trailer for the bound version',
    () => {
      // a failure google would send, with an enum in its error code
      const failure = GoogleAdsFailure.create({
        errors: [
          {
            errorCode: {
              errorCode: {
                oneofKind: 'authorizationError',
                authorizationError:
                  AuthorizationErrorEnum_AuthorizationError.CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION,
              },
            },
            message: 'The cloud project is approved for test accounts only.',
          },
        ],
        requestId: 'Rq7Kx2Vb0mQe4TnZ',
      });
      // the grpc error that carries it, in the trailer key of the bound version
      const error = genGrpcError({
        meta: {
          [TRAILER_KEY]: Buffer.from(
            GoogleAdsFailure.toBinary(failure),
          ).toString('base64'),
        },
      });

      when('[t0] the failure is extracted', () => {
        const result = extractGoogleAdsApiError(error);

        then('it is a GoogleAdsApiError with the typed failure', () => {
          expect(result).toBeInstanceOf(GoogleAdsApiError);
          expect(result.failure.requestId).toEqual('Rq7Kx2Vb0mQe4TnZ');
        });

        then(
          'an int64 in the failure renders as a string, with no bigint replacer owed',
          () => {
            const withInt64 = extractGoogleAdsApiError(
              genGrpcError({
                meta: {
                  [TRAILER_KEY]: Buffer.from(
                    GoogleAdsFailure.toBinary(
                      GoogleAdsFailure.create({
                        errors: [
                          {
                            message: 'a value past the safe integer range',
                            trigger: {
                              value: {
                                oneofKind: 'int64Value',
                                int64Value: BigInt('9007199254740993'),
                              },
                            },
                          },
                        ],
                      }),
                    ),
                  ).toString('base64'),
                },
              }),
            );
            expect(withInt64.message).toContain(
              '"int64Value": "9007199254740993"',
            );
            expect(withInt64.message).toMatchSnapshot();
          },
        );

        then('the message names the enum, not its number', () => {
          expect(result.message).toContain(
            'CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION',
          );
          expect(result.message).toMatchSnapshot();
        });
      });
    },
  );

  given(
    '[case2] a grpc error with a failure trailer for another version',
    () => {
      // a trailer from google's retired v11, which the client no longer reads
      const error = genGrpcError({
        meta: {
          'google.ads.googleads.v11.errors.googleadsfailure-bin': 'AA==',
        },
      });

      when('[t0] the failure is extracted', () => {
        const caught = getOneError({
          call: () => extractGoogleAdsApiError(error),
        });

        then('it throws CouldNotExtractGoogleAdsApiError', () => {
          expect(caught).toBeInstanceOf(CouldNotExtractGoogleAdsApiError);
        });

        then('the source error is kept', () => {
          expect(caught).toMatchObject({ source: error });
        });

        then('the message, hint included, is the one a caller reads', () => {
          expect(caught).toMatchObject({
            message: expect.stringContaining(
              'google.ads.googleads.v11.errors.googleadsfailure-bin',
            ),
          });
          expect(caught).toMatchSnapshot();
        });

        then(
          'the message names the trailer it found and the version it decodes',
          () => {
            expect(caught).toMatchObject({
              message: expect.stringContaining(
                `decodes the failure trailer for google ads api ${GOOGLE_ADS_API_VERSION}, and the error carries google.ads.googleads.v11.errors.googleadsfailure-bin`,
              ),
            });
          },
        );
      });
    },
  );

  given(
    '[case3] a failure trailer for the bound version that does not decode',
    () => {
      // bytes that open with an illegal protobuf tag
      const error = genGrpcError({
        meta: {
          [TRAILER_KEY]: Buffer.from([0xff, 0xff, 0xff]).toString('base64'),
        },
      });

      when('[t0] the failure is extracted', () => {
        const caught = getOneError({
          call: () => extractGoogleAdsApiError(error),
        });

        then(
          'it throws CouldNotExtractGoogleAdsApiError that says the trailer did not decode',
          () => {
            expect(caught).toBeInstanceOf(CouldNotExtractGoogleAdsApiError);
            expect(caught).toMatchObject({
              message: expect.stringContaining(
                'is present but does not decode',
              ),
            });
            expect(caught).toMatchSnapshot();
          },
        );
      });
    },
  );

  given(
    '[case4] a failure trailer for the bound version with more than one value',
    () => {
      const error = genGrpcError({ meta: { [TRAILER_KEY]: ['AA==', 'AA=='] } });

      when('[t0] the failure is extracted', () => {
        const caught = getOneError({
          call: () => extractGoogleAdsApiError(error),
        });

        then(
          'it throws CouldNotExtractGoogleAdsApiError that names the count',
          () => {
            expect(caught).toMatchObject({
              message: expect.stringContaining('holds 2 values'),
            });
            expect(caught).toMatchSnapshot();
          },
        );
      });
    },
  );

  given('[case5] a grpc error with no failure trailer at all', () => {
    const error = genGrpcError({ meta: {} });

    when('[t0] the failure is extracted', () => {
      const caught = getOneError({
        call: () => extractGoogleAdsApiError(error),
      });

      then('it throws CouldNotExtractGoogleAdsApiError with no hint', () => {
        expect(caught).toBeInstanceOf(CouldNotExtractGoogleAdsApiError);
        expect(caught).toMatchSnapshot();
      });
    });
  });

  given('[case6] an error that is not a grpc error', () => {
    // an oauth fault, which fails before any google ads call
    const error = new Error('invalid_grant');

    when('[t0] the failure is extracted', () => {
      const caught = getOneError({
        call: () => extractGoogleAdsApiError(error),
      });

      then(
        'it throws CouldNotExtractGoogleAdsApiError with the source error',
        () => {
          expect(caught).toBeInstanceOf(CouldNotExtractGoogleAdsApiError);
          expect(caught).toMatchObject({ source: error });
          expect(caught).toMatchSnapshot();
        },
      );
    });
  });

  given('[case7] a grpc error that carries a bigint in its fields', () => {
    // json cannot stringify a bigint, so the message must render it as text
    const error = Object.assign(genGrpcError({ meta: {} }), {
      quotaMicros: BigInt('9007199254740993'),
    });

    when('[t0] the failure is extracted', () => {
      const caught = getOneError({
        call: () => extractGoogleAdsApiError(error),
      });

      then(
        'it throws CouldNotExtractGoogleAdsApiError, with the bigint as a string',
        () => {
          expect(caught).toBeInstanceOf(CouldNotExtractGoogleAdsApiError);
          expect(caught).toMatchObject({
            message: expect.stringContaining(
              '"quotaMicros": "9007199254740993"',
            ),
          });
          expect(caught).toMatchSnapshot();
        },
      );
    });
  });

  given(
    '[case8] a trailer for the bound version that is an empty string',
    () => {
      const error = genGrpcError({ meta: { [TRAILER_KEY]: '' } });

      when('[t0] the failure is extracted', () => {
        const caught = getOneError({
          call: () => extractGoogleAdsApiError(error),
        });

        then(
          'it throws CouldNotExtractGoogleAdsApiError with the source, as with no trailer',
          () => {
            expect(caught).toBeInstanceOf(CouldNotExtractGoogleAdsApiError);
            expect(caught).toMatchObject({ source: error });
            expect(caught).toMatchSnapshot();
          },
        );
      });
    },
  );

  given('[case9] trailers for two other versions', () => {
    const error = genGrpcError({
      meta: {
        'google.ads.googleads.v11.errors.googleadsfailure-bin': 'AA==',
        'google.ads.googleads.v14.errors.googleadsfailure-bin': 'AA==',
      },
    });

    when('[t0] the failure is extracted', () => {
      const caught = getOneError({
        call: () => extractGoogleAdsApiError(error),
      });

      then('the hint names both foreign keys', () => {
        expect(caught).toMatchObject({
          message: expect.stringContaining(
            'google.ads.googleads.v11.errors.googleadsfailure-bin, google.ads.googleads.v14.errors.googleadsfailure-bin',
          ),
        });
        expect(caught).toMatchSnapshot();
      });
    });
  });
});
