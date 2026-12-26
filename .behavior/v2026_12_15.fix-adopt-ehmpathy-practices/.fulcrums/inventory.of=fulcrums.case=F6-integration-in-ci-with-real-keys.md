# F6: integration in ci with real keys

## the fork
the old ci ran `test:hermetic` (it skipped `src/index.integration`); the shared `test.yml` runs
`test:integration` through the keyrack firewall.
- (a) declare the four `GOOGLE_ADS_API_*` keys in `.agent/keyrack.yml` `env.test`, and supply them as ci secrets
- (b) narrow the integration scope so ci never calls the real api

## taken: (a), and why
a real call is the only proof the transport works; (b) would hide it, and diverges from the shared
workflow.

## rework: clean, and why
if the keys cannot be provided, the integration test patterns narrow in one config.

## confidence: 80%, and why it is low
whether the secrets exist for this repo is a [wisher] question.

## where
case=5; `1.vision.yield.md` § open questions

## verdict
overturned by the director (seed S1): no google ads api creds exist or will; google ads runs through declastruct. so (b): the credential-bound tests opt out in ci, with the reason in the config.
