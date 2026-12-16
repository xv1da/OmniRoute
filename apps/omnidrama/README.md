# OmniDrama (isolated app)

This folder documents the standalone OmniDrama short-drama discovery app. It is intentionally kept separate from the OmniRoute AI gateway at the repository root.

## Live app
https://omnidrama-dt9ogm.v2.appdeploy.ai/

## Current features
- Mobile-first drama discovery catalogue, genre filters, search, saved list and recently opened list.
- Live title search and detail lookup using the public MicroDramaList catalogue API.
- Daily catalogue scan at 07:00 Africa/Johannesburg time.
- Persistent update feed for newly discovered catalogue titles and reported episode-count increases.
- Installable PWA manifest and service worker with cached app shell/static assets.
- Provider hand-off links; OmniDrama does not host, unlock, or re-stream episodes.

## Android APK (cloud build)
A GitHub Actions workflow builds an installable Android debug APK without requiring Android Studio or a PC on the user's side. It creates a Capacitor Android shell that opens the live AppDeploy app, keeping the deployed catalogue and backend connected. The wrapper requires an internet connection; it is not a fully offline native copy.

The workflow runs when files in this app folder change on `feature/omnidrama-hub`, or can be started manually from the repository's Actions tab. The workflow definition is also present on the repository's default branch so the manual-run control is available; select `feature/omnidrama-hub` as the run branch. Open the **Build OmniDrama Android APK** workflow, wait for a successful run, then download the **OmniDrama-Android-debug-APK** artifact and extract `app-debug.apk`. Install it on Android after allowing installs from the browser/file manager if prompted. This is a debug/test APK, not a Play Store release; a separately managed signing key is needed for production updates.

## Installable web app
Open the live app in Chrome, open the browser menu, and choose **Install app** or **Add to Home screen** if offered. The service worker caches the app shell and static app assets; live catalogue searches and provider links still need an internet connection.

## Daily refresh scope
The scheduled job searches seven topics (new drama, romance, revenge, billionaire, werewolf, contract marriage and CEO), stores up to 200 discovered titles, and refreshes details for up to 18 titles each day. It records newly found catalogue entries and increases in reported episode counts. This is not a scan of every provider and does not independently verify release dates, free access, or playback availability.

## Product and copyright boundary
OmniDrama is a discovery and playback hand-off interface. It does not copy videos, bypass provider sign-in or payment requirements, remove ads from third-party players, defeat DRM, or re-host copyrighted episodes without permission. Provider access rules and regional availability remain controlled by the original source.

## Content status
Illustrative cards are search suggestions, not verified episode inventories. Live catalogue metadata and provider listings can be incomplete or stale. A provider link is not a guarantee that a specific series or every episode is available free.

## Local development
The deployed React/Vite app source is maintained in AppDeploy under app ID `omnidrama-dt9ogm`. The scheduled job configuration is in `cron.json`. Keep this subproject independent of OmniRoute's existing package scripts and server.
