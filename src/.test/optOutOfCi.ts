/**
 * .what = the integration suites that opt out in ci, each with the reason it does
 * .why = a suite that needs a credential ci will never hold must not red ci, and the reason must
 *        sit beside the opt-out, so no one mistakes it for a silent skip
 *
 * .note = an opted-out suite still runs locally, wherever its credentials are present
 */
export const OPT_OUT_OF_CI = {
  liveGoogleAdsApi: {
    reason:
      'these suites call the live google ads api with GOOGLE_ADS_API_{CLIENT_ID,CLIENT_SECRET,REFRESH_TOKEN,DEVELOPER_TOKEN}. ehmpathy runs google ads through declastruct and holds no google ads api credentials, so ci never will; the suites run locally, where a maintainer supplies them via .env',
    suites: ['src/index.integration.test.ts'],
  },
} as const;

/**
 * .what = whether this process runs in ci, where opted-out suites do not run
 */
export const isInCi = (): boolean => !!process.env.CI;
