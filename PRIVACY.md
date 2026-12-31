# Privacy Policy — Eifokladka

Last updated: 20.12.2026

Eifokladka is designed as a private, offline-first new-tab extension for Firefox.

## Data Collection

- **Eifokladka does not collect, transmit, sell, or share any personal data, telemetry, analytics, or browsing history.**
- The extension has **no backend servers** and includes **no tracking scripts**.
- In `manifest.json`, data collection is explicitly declared as:
  `"data_collection_permissions": { "required": ["none"] }`.

## Local Storage

All user data stays exclusively on your device inside Firefox:

- **Settings & widgets:** Stored in `browser.storage.local` (or `localStorage` in web preview).
- **Local wallpapers:** Stored privately in IndexedDB (`eifokladka_media_v1`).
- **Custom font files:** Stored privately in IndexedDB (`eifokladka_fonts_v1`).
- **Configuration export:** Your Unsplash API key is **excluded by default** from exported JSON backups unless you explicitly opt in.

## Optional Permissions & External Services

Eifokladka works completely offline by default using built-in wallpapers, bundled fonts, and initials-only site shortcuts (no third-party favicon fetching).

External connections occur **only** if you actively enable them:

- **`topSites` (optional permission):** Used locally to list frequently visited sites and their Firefox-cached favicons (`data:` URLs). Nothing is sent outside your browser.
- **`search` (optional permission):** Used to list and invoke your installed Firefox search engines.
- **Unsplash API (`https://api.unsplash.com/*`, optional host permission):** Requested only if you choose Unsplash as your background source and provide your own API key. Subject to Unsplash's privacy policy.
- **Picsum Photos (`https://picsum.photos/*`, optional host permission):** Requested only if you choose Picsum as your background source.
- **Custom URL / Iframe widgets:** Load the URLs you explicitly enter directly from those third-party hosts.
- **Web search widget:** Submits your search query only to the search engine you select.

## Revoking Permissions & Deleting Data

You can revoke any optional permission at any time from **Settings → Data & Extension** (or Firefox's Add-ons Manager), and remove all locally stored data via **Restore all defaults** or by uninstalling the extension.
