# OmniDrama (isolated app)

This folder documents the standalone OmniDrama short-drama discovery app. It is intentionally kept separate from the OmniRoute AI gateway at the repository root.

## Live preview
https://omnidrama-dt9ogm.v2.appdeploy.ai/

## Product boundary
OmniDrama is a discovery and playback hand-off interface for content that is genuinely free and authorised by its publisher. It does not copy videos, bypass provider sign-in or payment requirements, remove ads from third-party players, defeat DRM, or re-host copyrighted episodes without permission.

## Current MVP
- Mobile-first drama catalogue and genre filters
- Search, saved list and recently opened list
- No OmniDrama account or payment flow
- Source hand-off to YouTube search and Internet Archive collections
- Provider disclosure: playback and availability remain controlled by the original source

## Important content status
The current catalogue entries are illustrative discovery cards, not verified episode inventories. A source-search link is not a guarantee that a specific series or every episode is available free. Do not label a title "fully unlocked" until the publisher's free-access terms and all episode links have been checked.

## Next integration steps
1. Replace illustrative cards with verified series and episode records.
2. Add source adapters only for documented public APIs, official creator channels, public-domain collections, or licensors that permit embedding.
3. Store per-episode title, language, provider, canonical URL, access status, territory notes, and last-verified date.
4. Use official embed/player APIs only where the provider permits them; otherwise open the provider page.
5. Add a report-link workflow for broken, paid, removed, or region-blocked episodes.

## Local development
The deployed React/Vite app source is maintained in AppDeploy under app ID `omnidrama-dt9ogm`. Keep this subproject independent of OmniRoute's existing package scripts and server.
