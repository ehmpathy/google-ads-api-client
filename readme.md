# sdk-google-ads

![test](https://github.com/ehmpathy/sdk-google-ads/actions/workflows/test.yml/badge.svg)
![publish](https://github.com/ehmpathy/sdk-google-ads/actions/workflows/publish.yml/badge.svg)

> renamed from `google-ads-api-client` at 2.0.0. the old name stays at 1.1.3 (google ads api v11) and receives no further releases; see [migrating from 1.x to 2.0.0](#migrating-from-1x-to-200).

A friendly and exhaustive client to the [google-ads-api](https://developers.google.com/google-ads/api/docs/start), code generated directly from google's published `protobuf` schema.

# overview

this package is a thin utility making it easy to use the `grpc` endpoints that google exposes for their google ads api.

this package:
- code-generates the types + clients specified by google's `protobuf` schema of their api
- exposes a simple way to use the code-generated clients

the benefits:
- ✨ up to date - code generated from google's published `protobuf` definition of their api, ensuring its always up to date
- 🔥 exhaustive - all services and methods that google has published are exposed through this library, no api left behind
- 🚀 easy to use - documented, commented, and discoverable - making it easy to interact with their api
- 🙂 helpful - goes out of the way to keep you in a [pit of success](https://blog.codinghorror.com/falling-into-the-pit-of-success/)

# usage

install
```sh
npm install --save sdk-google-ads
```

# examples

### listing accessible customer ids

The google ads api requires you to specify which of your accessible google-ads-accounts (i.e., customers) you want to manage in a given api call. In order to specify them, you may first need to list the accessible ones.

```ts
import {
  getAuthenticatedGoogleAdsApiGrpcTransport,
  CustomerServiceClient,
  isGrpcError,
  extractGoogleAdsApiError,
} from 'sdk-google-ads';


/**
 * the transport enables making authenticated api calls
 */
const transport = getAuthenticatedGoogleAdsApiGrpcTransport({
  clientId: '__CLIENT_ID__',
  clientSecret: '__CLIENT_SECRET__',
  refreshToken: '__REFRESH_TOKEN__',
  developerToken: '__DEVELOPER_TOKEN__',
});

/**
 * each service that google has in the google ads api has its own code-generated client
 *
 * note:
 * - you'll notice their online documentation is grouped per service
 * - your IDE will show you all of the available methods google exposes on each service through this client
 * - this client uses the authenticated transport you created above
 *
 * ref:
 * - https://developers.google.com/google-ads/api/reference/rpc/v26/overview#services
 */
const client = new CustomerServiceClient(transport);

/**
 * you can use the clients to make any request google supports
 *
 * note:
 * - wrap the request in a try-catch to decode errors the grcp api might throw (otherwise, they'll be unreadable)
 * - they come with jsdocs, so hover over the methods in your IDE to get more details
 * - each method is well documented online, so you can easily google-search the method to get google's official docs
 * - everything has type defs, so you can be sure you're making valid requests 🙂
 */
try {
  const { status, response } = await client.listAccessibleCustomers({});
  if (status.code !== 'OK') throw new Error(`unexpected status: ${status.code}`);
  console.log(response.resourceNames);
} catch (error: any) {
  if (isGrpcError(error)) throw extractGoogleAdsApiError(error);
  throw error;
}
```

### lookup geo target constant locations by name

ref:
- https://developers.google.com/google-ads/api/docs/targeting/location-targeting

a fragment: it reuses the `transport` above, imports `GeoTargetConstantServiceClient` and `SuggestGeoTargetConstantsRequest` from `sdk-google-ads`, and takes your own `names`.

```ts
  const client = new GeoTargetConstantServiceClient(transport);
  try {
    const { response, status } = await client.suggestGeoTargetConstants(
      SuggestGeoTargetConstantsRequest.create({
        // https://developers.google.com/google-ads/api/reference/rpc/v26/SuggestGeoTargetConstantsRequest
        countryCode: 'US',
        query: {
          oneofKind: 'locationNames',
          locationNames: { names },
        },
      }),
    );
    if (status.code !== 'OK') throw new Error(`unexpected status: ${status.code}`);
    console.log(response.geoTargetConstantSuggestions);
  } catch (error: any) {
    if (isGrpcError(error)) throw extractGoogleAdsApiError(error);
    throw error;
  }
```

### generate keyword ideas

per google
> Using the KeywordPlanIdeaService, you can search for new keywords that are relevant to your Google Search campaign, or find historical metrics on keywords.

ref:
- https://developers.google.com/google-ads/api/docs/keyword-planning/generate-keyword-ideas

a fragment: it reuses the `transport` above, imports `KeywordPlanIdeaServiceClient`, `GenerateKeywordIdeasRequest` and the two `KeywordPlan*Enum_*` enums from `sdk-google-ads`, and takes your own `config`, `page`, `seed` and `locationResourceNames`.

```ts
  const client = new KeywordPlanIdeaServiceClient(transport);
  try {
    const { response, status } = await client.generateKeywordIdeas(
      GenerateKeywordIdeasRequest.create({
        // https://developers.google.com/google-ads/api/reference/rpc/v26/GenerateKeywordIdeasRequest
        customerId: config.google.ads.account.manager.customerId,
        geoTargetConstants: locationResourceNames,
        includeAdultKeywords: false,
        pageToken: undefined as any, // google's proto typedef doesn't match comments here
        pageSize: page.size,
        keywordPlanNetwork:
          KeywordPlanNetworkEnum_KeywordPlanNetwork.GOOGLE_SEARCH,
        keywordAnnotation: [
          KeywordPlanKeywordAnnotationEnum_KeywordPlanKeywordAnnotation.KEYWORD_CONCEPT,
        ],
        seed: {
          oneofKind: 'keywordSeed',
          keywordSeed: { keywords: [seed] },
        },
      }),
    );
    if (status.code !== 'OK') throw new Error(`unexpected status: ${status.code}`);
    console.log(response.results);
  } catch (error: any) {
    if (isGrpcError(error)) throw extractGoogleAdsApiError(error);
    throw error;
  }
```

# development

1. install the dependencies; the codegen runs `npx protoc` (from `@protobuf-ts/protoc`), so no global `protoc` is needed
```sh
npm install
```

1. pick the google ads api version, in one place
```ts
// src/constants.ts
export const GOOGLE_ADS_API_VERSION = 'v26';
```
that one line sets which protos `sync.sh` fetches and which failure trailer key `GoogleAdsApiError` reads. see google's [sunset dates](https://developers.google.com/google-ads/api/docs/sunset-dates) for which versions are served

1. download the protos from google and generate typedefs and serde from them
```sh
./src/protos/sync.sh # takes ~25min, so be patient
```

`sync.sh` downloads googleapis `master` each run, so the same version can differ by the day you run it. 2.0.0 was cut from googleapis commit `6567f8c52f3efe3d02fa971c9233c2a0c7fca190` (2026-12-14).

to rerun without the download (the protos are cached under `src/protos/tmp`):
```sh
SKIP_DOWNLOAD=true ./src/protos/sync.sh
```

`SKIP_EXTRACT=true` and `SKIP_GENERATE=true` skip those two steps the same way; all three default to `false`.

the protos and the bindings land under `src/protos/.generated/`, the house name for derived code. biome leaves it alone, and `src/protos/generated.pristine.test.ts` reds if anything but `sync.sh` edits it.

two things to know before a `declapract apply` or a regen:

- the declapract practices `relative-imports`, `services-dir`, and `old-import-paths` do not skip `.generated/` yet (the upstream change is requested), so an apply rewrites about 570 generated files. run `git checkout -- src/protos/.generated` after it; the pristine test reds first if you forget
- `sync.sh` masks every clock that google's docs and the protobuf-ts runtime carry (each becomes `[time]`), because the commit hook forbids a time of day in any tracked file. two lines it leaves are not clocks, a nine-by-sixteen aspect ratio and a sha1 fingerprint in `apikeys/v2/resources`, and the hook still halts a commit that stages those files until the hook learns to pass them protoc runs with `--ts_opt ts_nocheck`, so each binding carries `// @ts-nocheck`, since the repo's strict tsconfig would reject protobuf-ts's output.

its refusals tell a constraint you fix from a malfunction: exit 2 = fix the constant or the version, exit 1 = a malfunction: the download failed or the codegen failed on a proto, and a retry may help.

# migrating from 1.x to 2.0.0

2.0.0 is generated from google ads api v26; 1.x was v11, which google no longer serves.

- **the package is renamed**: `npm install sdk-google-ads`, then `npm uninstall google-ads-api-client`, then replace each `'google-ads-api-client'` import specifier with `'sdk-google-ads'`. install first, so a failed install (npm answers E404 until `sdk-google-ads` is published) leaves you the old package. `tsc` names each one you miss (TS2307). no exported name changes for the rename
- **336 of the 2,299 names that 1.1.3 exported are gone or renamed at v26** (32 of them service clients, e.g. `CampaignFeedServiceClient`, `AdGroupFeedServiceClient`; 1,065 names are new), so a caller of one fails to compile. google removed the feed and extension-setting services, among others. the rest keep their names: the generated names carry no version. one name is shared at v26: `Metrics` is the one from `common/metrics`, as at 1.1.3; v26's new `Metrics` in `services/benchmarks_service` is reachable by its deep path only
- **`GoogleAdsApiError.message` is rendered by `GoogleAdsFailure.toJson`, a behavior change apart from the regen**: google's enums by name (`CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION`, not `32`) and int64s as strings. (the old text was `JSON.stringify` of the raw message). a caller that parses or snapshots the message needs the new text; `.failure` is unchanged
- **`CouldNotExtractGoogleAdsApiError` names a foreign trailer**: if the error carries a failure for another version, the message says which, and which version this client decodes; and its text now leads with the source error's own message (`7 PERMISSION_DENIED`), which the old text dropped
- **`GOOGLE_ADS_API_VERSION`** is exported; it says which version the build was cut from
- **node `>=12` is now the declared floor** (`engines.node`, from `>=8.0.0`). `>=8` was false: `google-auth-library` 8.5.2 and the `gaxios`, `gcp-metadata`, and `protobufjs` under it all declare node `>=12`, so an install on node 8 or 10 passed and then failed at runtime. no install that works today is refused
- **the build is larger**: `dist/` is 35M, against 27M at 1.1.3 (+30%)

# api access

Google has a delightfully complicated process for getting access to their api 😄

In order to get access, you'll need to:
- get a `developerToken`: https://developers.google.com/google-ads/api/docs/first-call/dev-token
- get an OAuth `clientId` and `clientSecret`: https://developers.google.com/google-ads/api/docs/oauth/cloud-project
- get a `refreshToken` from the user you want to impersonate: https://developers.google.com/google-ads/api/docs/client-libs/python/oauth-web
- create a test account: https://developers.google.com/google-ads/api/docs/first-call/test-accounts

# context

### protobuf, rpc, grpc
google uses two google-built technologies, `protobuf` and `rpc`, to maximize their api performance.
- `protobuf` is a way of serializing and deserializing data
  - alternatives:
    - `json`
    - `xml`
  - differences:
    - `protobuf` uses a schema when serializing + deserializing to achieve maximum performance + type saftey
      - these schemas are typically defined in a `.proto` file
    - `protobuf` schemas can be used to generate type definitions in any language
      - e.g., https://github.com/stephenh/ts-proto
  - similarities:
    - each language has to implement their own encoding + decoding utility
    - it serializes data in a deserlizable way
  - refs:
    - https://stackoverflow.com/questions/52409579/protocol-buffer-vs-json-when-to-choose-one-over-another
- `rpc` is a pattern for sending data over http (i.e., over internet)
  - alternatives
    - rest
    - graphql
  - differences
    - endpoint naming convention; https://stackoverflow.com/a/44240048/3068233
      - rpc: `http://MyRestaurant:8080/Orders/PlaceOrder (POST: {Tacos object})`
      - rest: `http://MyRestaurant:8080/Orders/Order?OrderNumber=asdf (POST: {Tacos object})`
  - similarities
    - uses `http` infrastructure to communicate (`GET`, `POST`)
    - sends serialized data over `http`
  - refs:
    - https://stackoverflow.com/questions/26830431/web-service-differences-between-rest-and-rpc
    - https://cloud.google.com/blog/products/api-management/understanding-grpc-openapi-and-rest-and-when-to-use-them

when used together, `protobuf + rpc = grpc`


### protos

`proto` = `protobuf schema`

google publicly exposes their protos here: https://github.com/googleapis/googleapis/tree/master/google/ads/googleads

for example:
```proto
// https://github.com/googleapis/googleapis/blob/master/google/ads/googleads/v26/resources/ad.proto
// An ad.
message Ad {
  option (google.api.resource) = {
    type: "googleads.googleapis.com/Ad"
    pattern: "customers/{customer_id}/ads/{ad_id}"
  };

  // Immutable. The resource name of the ad.
  // Ad resource names have the form:
  //
  // `customers/{customer_id}/ads/{ad_id}`
  string resource_name = 37 [
    (google.api.field_behavior) = IMMUTABLE,
    (google.api.resource_reference) = {
      type: "googleads.googleapis.com/Ad"
    }
  ];

  // Output only. The ID of the ad.
  optional int64 id = 40 [(google.api.field_behavior) = OUTPUT_ONLY];

  // The list of possible final URLs after all cross-domain redirects for the
  // ad.
  repeated string final_urls = 41;

  // A list of final app URLs that will be used on mobile if the user has the
  // specific app installed.
  repeated google.ads.googleads.v26.common.FinalAppUrl final_app_urls = 35;

  // The list of possible final mobile URLs after all cross-domain redirects
  // for the ad.
  repeated string final_mobile_urls = 42;

  //...
```

we use these schemas to generate `typescript` `typedefs` and `serde` (serialize-deserialize) methods with this tool: https://github.com/timostamm/protobuf-ts/

for example:
```ts

/**
 * An ad.
 *
 * @generated from protobuf message google.ads.googleads.v26.resources.Ad
 */
export interface Ad {
    /**
     * Immutable. The resource name of the ad.
     * Ad resource names have the form:
     *
     * `customers/{customer_id}/ads/{ad_id}`
     *
     * @generated from protobuf field: string resource_name = 37;
     */
    resourceName: string;
    /**
     * Output only. The ID of the ad.
     *
     * @generated from protobuf field: int64 id = 40;
     */
    id: bigint;
    /**
     * The list of possible final URLs after all cross-domain redirects for the
     * ad.
     *
     * @generated from protobuf field: repeated string final_urls = 41;
     */
    finalUrls: string[];
    /**
     * A list of final app URLs that will be used on mobile if the user has the
     * specific app installed.
     *
     * @generated from protobuf field: repeated google.ads.googleads.v26.common.FinalAppUrl final_app_urls = 35;
     */
    finalAppUrls: FinalAppUrl[];
    /**
     * The list of possible final mobile URLs after all cross-domain redirects
     * for the ad.
     *
     * @generated from protobuf field: repeated string final_mobile_urls = 42;
     */
    finalMobileUrls: string[];

    // ...
```
