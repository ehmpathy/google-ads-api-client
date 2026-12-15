/**
 * .what = the sdk contract of google-ads-api-client
 * .why = one entry point for every name the package exposes; src/index.ts re-exports it unchanged
 */
export { getAuthenticatedGoogleAdsApiGrpcTransport } from '../../domain.operations/auth/getAuthenticatedGoogleAdsApiGrpcTransport';
export * from '../../protos';
export * from '../../domain.objects';
export { GOOGLE_ADS_API_VERSION } from '../../constants';
