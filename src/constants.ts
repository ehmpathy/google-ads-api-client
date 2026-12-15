/**
 * .what = the google ads api version this client is generated from
 * .why = one place sets which protos `src/protos/sync.sh` fetches and which failure trailer key `GoogleAdsApiError` reads, so the two cannot drift apart
 *
 * note:
 * - to move to the next version, change this one line and run `sh src/protos/sync.sh`
 * - sync.sh reads this exact line shape, so keep `export const GOOGLE_ADS_API_VERSION = 'vNN';`
 * - the version also lives in the readme's api links and the integration test's doc links, which a bump updates by hand
 *
 * ref:
 * - https://developers.google.com/google-ads/api/docs/sunset-dates
 */
export const GOOGLE_ADS_API_VERSION = 'v26';
