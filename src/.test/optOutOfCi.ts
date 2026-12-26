import { ConstraintError } from 'helpful-errors';

/**
 * .what = the integration suites that opt out in ci, each with the reason it does
 * .why = a suite that needs a credential ci will never have must not red ci, and the reason must
 *        sit beside the opt-out, so no one mistakes it for a silent skip
 *
 * .note = an opted-out suite still runs locally, wherever its credentials are present
 */
export const OPT_OUT_OF_CI = {
  liveGoogleAdsApi: {
    reason:
      'these suites call the live google ads api with GOOGLE_ADS_API_{CLIENT_ID,CLIENT_SECRET,REFRESH_TOKEN,DEVELOPER_TOKEN}. ehmpathy runs google ads through declastruct and has no google ads api credentials, so ci never will; the suites run locally, where a maintainer supplies them via .env',
    suites: ['src/index.integration.test.ts'],
  },
} as const;

/**
 * .what = whether this process runs in ci, where opted-out suites do not run
 */
export const isInCi = (): boolean => !!process.env.CI;

/**
 * .what = the four credentials the live google ads api suites need, read from the environment
 * .why = the one place that reads the keys, so a suite that needs them is found by name; a missing key fails loud, naming each, not as an opaque `invalid_client` deep in a call
 */
export const getLiveGoogleAdsApiCredentials = () => {
  const credentials = {
    clientId: process.env.GOOGLE_ADS_API_CLIENT_ID,
    clientSecret: process.env.GOOGLE_ADS_API_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_ADS_API_REFRESH_TOKEN,
    developerToken: process.env.GOOGLE_ADS_API_DEVELOPER_TOKEN,
  };
  const absent = (
    [
      ['GOOGLE_ADS_API_CLIENT_ID', credentials.clientId],
      ['GOOGLE_ADS_API_CLIENT_SECRET', credentials.clientSecret],
      ['GOOGLE_ADS_API_REFRESH_TOKEN', credentials.refreshToken],
      ['GOOGLE_ADS_API_DEVELOPER_TOKEN', credentials.developerToken],
    ] as const
  )
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (absent.length)
    throw new ConstraintError(
      `the live google ads api suites need ${absent.length} credentials that are absent`,
      {
        absent,
        fix: 'set each in .env (dotenv loads it), then rerun; ci opts these suites out, see OPT_OUT_OF_CI',
      },
    );
  return credentials as { [K in keyof typeof credentials]: string };
};
