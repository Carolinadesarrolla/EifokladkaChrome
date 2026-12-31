# Eifokladka

Customizable, offline-first new-tab extension for Firefox (Manifest V3).

## Features

- **Offline-first by default:** Includes 4 optimized photographic WebP wallpapers (~168 KB total) and bundled `@fontsource` fonts — zero external requests on first run.
- **Initial onboarding flow:** Guides first-time setup (language, typography, widgets, wallpaper & transitions).
- **6 languages:** Spanish (`es`), English (`en`), Russian (`ru` — in-app name *Эйфокладка*), Polish (`pl` — in-app name *Eufokładka*), German (`de`), and Portuguese (`pt`). The published AMO/manifest name is `Eifokladka`.
- **Freeform or grid layout:** Drag, resize, layer, lock, duplicate, and inspect widgets.
- **Private local gallery:** Stores custom local wallpapers privately in **IndexedDB** (no broken `file://` links).
- **Optional Firefox integrations:**
  - `topSites` (optional permission) — reads top sites and local Firefox `favicon` data URLs when initials-only mode is disabled.
  - `search` (optional permission) — integrates installed Firefox search engines via `browser.search`.
  - Unsplash / Picsum Photos (`optional_host_permissions`) — only queried when explicitly enabled and granted.
- **No `tabs` permission required:** Uses `chrome_url_overrides.newtab` and `browser.tabs.create()` / `browser.tabs.update()` for navigation without requesting read access to open tab URLs or titles.
- **Zero telemetry:** Declared via `browser_specific_settings.gecko.data_collection_permissions: { "required": ["none"] }`.

## Requirements

- Node.js 20+
- Firefox 140+ (required for `data_collection_permissions`)

## Development & Build

```bash
# Install dependencies
npm install

# Run web preview on port 3000
npm run dev

# Type-check
npm run lint

# Build production extension into dist/
npm run build

# Build and package release/eifokladka-1.1.2.xpi
npm run build:ext
```

## Loading Temporarily in Firefox

1. Run `npm run build`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and choose `dist/manifest.json`.
4. Open a new tab.

## Submitting to addons.mozilla.org (AMO)

1. Replace `browser_specific_settings.gecko.id` in `public/manifest.json` (`eifokladka@eifokladka.app`) with your own unique add-on ID if desired.
2. Run `npm run build:ext` to generate `release/eifokladka-1.1.2.xpi`.
3. Optionally validate with `npx web-ext lint --source-dir dist`.
4. Upload `release/eifokladka-1.1.2.xpi` to the Firefox Add-on Developer Hub along with the source archive if requested (since the build outputs bundled JS/CSS from TypeScript/Vite).

## License

MIT — see [LICENSE](./LICENSE).
