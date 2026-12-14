# THE SHRIKS DB engineering website
Standalone Astro site, adapted from THE SHRIKS' SAAR design system. The original hero film and poster are reused with owner authorization. Other pixel scenes are specific to the database. Root React console and engine are untouched.

`npm ci && npm run build && npm test` from this directory. Deployment root: website. Proposed production origin: https://db.theshriks.space (not configured). Set SITE_NOINDEX=1 for non-production environments; Vercel previews are automatically noindex. Publish only after domain and license review. No production readiness, benchmarks or independent audit claimed.

The original hero film and poster are fetched at build/dev time from an immutable SAAR commit, checked against SHA-256 and copied into the site output so playback does not depend on a third-party runtime URL.
