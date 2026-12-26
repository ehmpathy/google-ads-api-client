# S1: no google ads creds; credential-bound tests opt out in ci

## .said
on your question 1: no one adds GOOGLE_ADS_API_* secrets. we run google ads through declastruct and hold no api creds, so ci must not fail on that credential check: make the credential-bound tests opt out in ci, with the reason in the config.

## .settled
- the four GOOGLE_ADS_API_* secrets will never exist for this repo's ci
- ci must stay green without them: the credential-bound tests opt out in ci
- the reason for the opt-out lives in the config itself

## .landed
- F6 verdict
- the jest integration config + keyrack declaration
