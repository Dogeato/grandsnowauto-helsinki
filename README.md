# GrandSnowAuto Helsinki — 1.1.0

An unofficial cartoon winter satire. A free bilingual browser game. No dedicated game backend or build process. The game’s original cartoon illustrations were created specifically for GrandSnowAuto Helsinki using generative AI.

[Play the game](https://dogeato.github.io/grandsnowauto-helsinki/)

## Run locally
From this directory: `python -m http.server 8000`, then open http://localhost:8000. Use a local server because JavaScript modules may not load from file://.

## Play
Select any neighbourhood, click the car until clear, then click the snowbank. Steal the car, buy tools and continue. All five targets must be completed before buying the municipal snowplough. Each productive snow-removal action represents one simulated minute; actual playing time is not scored. Shortest snow removal time and highest remaining cash are independent records, updated only on victory and saved locally along with the active run. Restart retains both records. Leave any theft for the map or shop and resume it later; digging progress is saved independently for every vehicle. Saved runs and personal records are retained across ordinary updates. The pre-release balance revision (larger Pasila snowbank and higher snow blower price) uses fresh v2 run and record storage keys to keep scores comparable. Previous v1 data is left untouched but is not loaded; language preferences are retained.

## Localization
Player-facing text lives in `locales/en.json` and `locales/fi.json`. Edit the JSON and reload the page; no compilation is needed. Keep localization keys and named placeholders (such as `{minutes}` and `{amount}`) unchanged. Values are plain text, not HTML. The logo, neighbourhood names and fictional livestream handles are unchanged. The approval stamp is a localized inline SVG. The Eira dashboard warning is split across three localized SVG lines to preserve its layout.

`localization.js` loads the catalogue relative to its own module URL, interpolates named values, escapes text for HTML/SVG and formats currency and numbers. English is the fallback language. Initial selection uses a valid `?lang=fi` or `?lang=en` URL parameter, then the saved language preference, then the browser’s primary language (Finnish or English otherwise). Use FI/EN in the header to change language without restarting. The selection is stored separately from game progress. Measurement units are independently selected using the primary browser locale (US and GB default to imperial; other or unspecified regions default to metric). The cm/in header control overrides the default and saves the choice locally under `gsa-helsinki-units`. The official subtitle, artwork, currency, game rules and records remain unchanged. The map snowfall and Eira dashboard use the selected units. A language change restarts the short fictional livestream animation if it is visible. Game IDs, rewards, snow quantities, purchases and saves are language-independent.

## Achievement card
The victory screen generates a localized 1080 × 1080 Canvas achievement preview using the original logo and snowplough artwork. It displays the current completed run, not personal bests. `achievement_card.js` provides PNG Blob export and localized sharing text with the public language-specific URL. No card artwork is loaded by the generator during ordinary gameplay.

## Sharing achievements
On victory, the localized achievement card can be shared through the device's native share sheet where supported. The game prepares a PNG before sharing; browsers that cannot share files may share the challenge and public link instead. Save image downloads the 1080 × 1080 PNG independently. Copy challenge copies the localized message and language-specific public URL; if clipboard access is unavailable, the text is offered for manual copying. Native sharing requires browser support and a secure context (HTTPS or localhost); receiving apps may omit parts of the payload. No social media SDK or account is required by the game.

## Cache revisions
The generated block in `index.html` gives the stylesheet and every root-level runtime JavaScript module the same content-based cache revision using a browser import map. Both localization catalogues inherit that revision from `localization.js` and are revalidated on fetch. Images retain their normal browser caching. Use a modern browser with import-map and JavaScript module support.

After changing runtime JavaScript, CSS or either localization catalogue, run `python scripts/update_cache_revision.py` from the repository root before committing or deploying. The script discovers root-level JavaScript modules (excluding `*.test.js`), hashes their contents together with CSS and all `locales/*.json` files, and updates the generated block. Include the updated `index.html` in the same commit. Do not edit the generated block manually. `python scripts/update_cache_revision.py --check` reports a stale revision without writing files. Documentation-only changes leave the revision unchanged; the public game version and local storage keys are independent of this revision. Local translation edits can be previewed by refreshing the page without regenerating the manifest each time.

GitHub Pages still controls the caching and propagation of `index.html`. Once the new HTML is served, it references new application URLs. Query revisions are not immutable historical snapshots. If an old HTML response persists just after deployment, allow deployment to finish and use a hard refresh for troubleshooting. No service worker, build pipeline or new runtime dependency is used.

## Gameplay analytics and privacy
**Data controller**
Dogeato Oy (Finnish Business ID: 2483707-5)  
Mäkipellontie 12 A  
00320 Helsinki, Finland  
Privacy contact: [asiakaspalvelu@dogeato.fi](mailto:asiakaspalvelu@dogeato.fi)

GrandSnowAuto Helsinki uses optional GoatCounter analytics only with explicit opt-in consent. A bilingual privacy dialog appears after initial language selection when no valid decision is saved. Necessary only and Accept all have equal prominence; analytics are off by default. Storage of saves, records, language, measurement and privacy preferences remains local and does not depend on analytics consent. The footer Privacy settings button allows changing or withdrawing consent at any time. The consent decision, policy version and local timestamp are stored separately under `gsa-helsinki-privacy-v1`. Increase the policy version if the purposes or scope change materially.

The game does not load GoatCounter or send analytics requests before permission. Once allowed on the public deployment, it counts website visits, newly started playthroughs and successfully completed playthroughs. No retrospective events are transmitted; a run begun before consent may still generate a completion after consent. Refreshing or resuming a saved game does not generate extra gameplay events. Withdrawal clears pending events and stops subsequent analytics, but cannot recall requests already dispatched. Re-enabling analytics does not resend a visit already attempted in the same document. Consent changes in other tabs are respected. Local development and browser Do Not Track and Global Privacy Control signals exclude analytics regardless of consent. Failures never prevent gameplay.

Individual scores, cash balances, saved-game contents and persistent player identifiers are not sent by the game. GoatCounter processes technical visitor information and stores aggregate statistics without visitor tracking cookies. The dashboard is private. Individual pageview storage, region and browser language collection are disabled. The current aggregate retention setting has no automatic deletion. See [GoatCounter’s privacy policy](https://www.goatcounter.com/help/privacy) and [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement); GitHub Pages logs visitor IP addresses for security even without analytics consent. No public playthrough counter or online leaderboard is provided. The counts reflect consenting, successfully tracked gameplay, not all players.

## Development prerequisites
- Node.js 22 or newer — automated regression tests.
- Python 3 — local HTTP server and development utilities.

No npm dependencies need to be installed.

Developers using Conda can install Node.js with:
    conda install -c conda-forge nodejs

Run the automated test suite from the repository root:
    node --test

## Tests
With Node.js 18+: `npm test` (no install required). Tests cover game rules, completion without upgrades, exhaustive route optimization, strategic neighbourhood progression, saved progress and record versioning, map and equipment rendering, illustrated scenes, narrative encounters, simulated livestream timing, localization, achievement card generation, sharing and browser fallbacks, gameplay analytics, privacy consent and cache revision consistency.

## Publish
Create a public GitHub repository, put these files at the root of main, then select Settings > Pages > Deploy from a branch > main > /(root). The resulting Pages URL is shown in Settings. No build step.

## Scope
Five illustrated neighbourhood scenes, original logo, illustrated Helsinki strategic map, generic vehicle names, five illustrated narrative encounters, illustrated equipment shop and victory snowplough. The police chase is deferred beyond the MVP. All five targets are available from the beginning; tool purchases are optional to allow experimentation with scoring. Privacy-conscious aggregate gameplay analytics. No online leaderboard or public playthrough counter.

## Map attribution
The strategic map is a stylised interpretation based on geographical information from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL). Geography is intentionally simplified for gameplay.

## Optimized artwork (WP6.5B)
Production artwork uses WebP quality 90, preserving original dimensions and alpha channels. Existing WebP backgrounds and map are unchanged. Achievement cards still export as PNG. Original PNGs are backed up under the Git-ignored `art_source/original_png/` directory.

For the one-time migration, first run `python scripts/experiment_asset_webp.py` if q90 candidates do not already exist. Then run `python scripts/integrate_optimized_assets.py --dry-run` followed by `python scripts/integrate_optimized_assets.py`. The migration validates all candidates, preserves originals, updates application and test references, and regenerates the cache revision. Review and commit the resulting asset additions, PNG deletions and source changes together. Do not commit `art_source/`. A completed migration can be checked again with the dry run while the backups and candidates remain available. Pillow is required only for these local development tools.
