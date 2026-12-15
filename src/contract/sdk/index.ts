/**
 * .what = the sdk contract of google-ads-api-client
 * .why = one entry point for every name the package exposes; src/index.ts re-exports it unchanged
 */

export { GOOGLE_ADS_API_VERSION } from '@/src/constants';
export * from '@/src/domain.objects';
export { getAuthenticatedGoogleAdsApiGrpcTransport } from '@/src/domain.operations/auth/getAuthenticatedGoogleAdsApiGrpcTransport';
export * from '@/src/protos';
