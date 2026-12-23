# Project architecture

- Keep Google Search keyword demand separate from Google Ads audience catalog verification; Display and YouTube share the latter so credentials and matching rules stay consistent.
- Return Display text assets through `displayAdCopy`, separate from Search and social copy, so each platform retains its own format and limits.
- Normalize Display asset counts and character lengths in the analysis function before returning a report; reject incomplete sets rather than inventing additional copy.
- Use the AI Gateway SDK server-side while preserving the existing model during prompt-only improvements, so transport and error handling follow the supported contract.