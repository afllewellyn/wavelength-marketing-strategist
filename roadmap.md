# Wavelength — Task Roadmap

## Waiting on credentials
- [ ] Verify live Display/YouTube matched and unmatched audiences — Google returns `invalid_grant` during OAuth refresh; renew the Google Ads refresh token

## Done
- [x] Apply duo-tone editorial theme and wave identity
- [x] Add Executive Brief view with preserved inputs and sticky sharing
- [x] Check all six platform report flows with controlled API responses; retained inputs and LinkedIn upload, errors/retry, clipboard, CSV contents and mobile layouts verified. Live external API calls unchanged and not re-tested in this design pass.
- [x] QA Google Search flow end-to-end (analysis + live keyword demand render)
- [x] QA Meta flow end-to-end (analysis + audience sizing render)
- [x] Fix Meta matcher accepting unrelated interests (e.g. "Entertainment News") — now requires a shared keyword; redeployed and verified
- [x] Keyword demand switched to live DataForSEO data and verified
- [x] YouTube audience check live: republished without developer token, catalog matching fixed (case-insensitive, valid topic lookup, unrelated matches rejected), verified in a full thermofisher.com YouTube report
- [x] Tighten YouTube matcher: behavioral/frequency modifier words (frequent, attend, events, live, …) can't justify a match alone ("Frequent attendees of scientific webinars" no longer matches "Frequently Attends Live Events"); config error now names missing secrets

- [x] Add Google Display targeting, Responsive Display Ad copy, shared audience verification wiring and exports
- [x] Apply benefit-first, website/brief-backed copy rules to every platform and save the standing rule
- [x] Verify a real Display report and Meta report; check Display clipboard, CSV and phone layout with the saved real result; pass 12 focused tests
- [x] Replace the retired Firecrawl v1 scrape endpoint with v2 and deploy analyze-website
