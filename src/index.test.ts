import { given, then, when } from 'test-fns';

import * as client from './index';

/**
 * .what = the names each of the consumer's four leaves imports from this package, by leaf
 * .why = a regen to another google ads api version must not drop or rename one; keyed by leaf, so a failure names the leaf that breaks
 */
const NAMES_BY_CONSUMER_LEAF: Record<string, string[]> = {
  createAccount: [
    'CreateCustomerClientRequest',
    'CustomerServiceClient',
    'getAuthenticatedGoogleAdsApiGrpcTransport',
  ],
  listChildAccounts: [
    'GoogleAdsServiceClient',
    'SearchGoogleAdsRequest',
    'SearchGoogleAdsResponse',
    'getAuthenticatedGoogleAdsApiGrpcTransport',
  ],
  listConversionActions: [
    'GoogleAdsServiceClient',
    'SearchGoogleAdsRequest',
    'SearchGoogleAdsResponse',
    'getAuthenticatedGoogleAdsApiGrpcTransport',
  ],
  createConversionAction: [
    'AttributionModelEnum_AttributionModel',
    'ConversionAction',
    'ConversionActionCategoryEnum_ConversionActionCategory',
    'ConversionActionCountingTypeEnum_ConversionActionCountingType',
    'ConversionActionServiceClient',
    'ConversionActionStatusEnum_ConversionActionStatus',
    'ConversionActionTypeEnum_ConversionActionType',
    'MutateConversionActionsRequest',
    'getAuthenticatedGoogleAdsApiGrpcTransport',
  ],
};

describe('index', () => {
  given('[case1] the names the consumer leaves import', () => {
    when('[t0] each is read from the package export', () => {
      const absentByLeaf = Object.fromEntries(
        Object.entries(NAMES_BY_CONSUMER_LEAF)
          .map(([leaf, names]): [string, string[]] => [
            leaf,
            names.filter((name) => !(name in client)),
          ])
          .filter(([, absent]) => absent.length > 0),
      );

      then('no leaf lacks a name', () => {
        expect(absentByLeaf).toEqual({});
      });
    });
  });

  given('[case2] the version constant and the generated types', () => {
    when('[t0] the generated service and failure types are read', () => {
      then('both carry the proto package of the bound version', () => {
        expect(client.CustomerService.typeName).toEqual(
          `google.ads.googleads.${client.GOOGLE_ADS_API_VERSION}.services.CustomerService`,
        );
        expect(client.GoogleAdsFailure.typeName).toEqual(
          `google.ads.googleads.${client.GOOGLE_ADS_API_VERSION}.errors.GoogleAdsFailure`,
        );
      });
    });
  });
});
