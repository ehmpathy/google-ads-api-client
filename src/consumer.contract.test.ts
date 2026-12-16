import { given, then, when } from 'test-fns';

import {
  AttributionModelEnum_AttributionModel,
  ConversionAction,
  ConversionActionCategoryEnum_ConversionActionCategory,
  ConversionActionCountingTypeEnum_ConversionActionCountingType,
  ConversionActionStatusEnum_ConversionActionStatus,
  ConversionActionTypeEnum_ConversionActionType,
  CreateCustomerClientRequest,
  MutateConversionActionsRequest,
  SearchGoogleAdsRequest,
} from './index';

/**
 * .what = the request shapes the consumer's four leaves build, as they build them
 * .why = a name that survives a regen can still lose a field; these are typed, so `npm run test:types` reds before merge, not in the consumer after publish
 *
 * ref:
 * - the leaves, in a consumer app (e.g., a surf school that syncs its ad conversions): `{accounts,conversions}/*.ts`
 */
describe('the consumer leaves', () => {
  given('[case1] the request createAccount builds', () => {
    when(
      '[t0] it is built with the fields of a validate_only create under a manager',
      () => {
        const request = CreateCustomerClientRequest.create({
          customerId: '1111111111',
          customerClient: {
            descriptiveName: 'a client account',
            currencyCode: 'USD',
            timeZone: 'America/New_York',
          },
          validateOnly: true,
        });

        then('it carries validate_only', () => {
          expect(request.validateOnly).toEqual(true);
        });
      },
    );
  });

  given(
    '[case2] the request listChildAccounts and listConversionActions build',
    () => {
      when(
        '[t0] it is built with a query and the total count asked for under search settings',
        () => {
          const request = SearchGoogleAdsRequest.create({
            customerId: '1111111111',
            query: 'SELECT customer_client.id FROM customer_client',
            searchSettings: { returnTotalResultsCount: true },
          });

          then('it carries the total-count flag under search settings', () => {
            expect(request.searchSettings?.returnTotalResultsCount).toEqual(
              true,
            );
          });
        },
      );
    },
  );

  given('[case3] the request createConversionAction builds', () => {
    when(
      '[t0] it is built as a validate_only create with each field the leaf sets',
      () => {
        const request = MutateConversionActionsRequest.create({
          customerId: '1111111111',
          validateOnly: true,
          operations: [
            {
              operation: {
                oneofKind: 'create',
                create: ConversionAction.create({
                  name: 'a conversion',
                  status:
                    ConversionActionStatusEnum_ConversionActionStatus.ENABLED,
                  type: ConversionActionTypeEnum_ConversionActionType.WEBPAGE,
                  primaryForGoal: true,
                  category:
                    ConversionActionCategoryEnum_ConversionActionCategory.DEFAULT,
                  includeInConversionsMetric: true,
                  clickThroughLookbackWindowDays: BigInt(30),
                  viewThroughLookbackWindowDays: BigInt(3),
                  countingType:
                    ConversionActionCountingTypeEnum_ConversionActionCountingType.ONE_PER_CLICK,
                  attributionModelSettings: {
                    attributionModel:
                      AttributionModelEnum_AttributionModel.GOOGLE_SEARCH_ATTRIBUTION_DATA_DRIVEN,
                  },
                }),
              },
            },
          ],
        });

        then('it carries validate_only and one create operation', () => {
          expect(request.validateOnly).toEqual(true);
          expect(request.operations).toHaveLength(1);
        });

        then(
          'the data-driven attribution model is the value google documents (106)',
          () => {
            expect(
              AttributionModelEnum_AttributionModel.GOOGLE_SEARCH_ATTRIBUTION_DATA_DRIVEN,
            ).toEqual(106);
          },
        );
      },
    );
  });
});
