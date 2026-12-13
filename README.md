# GrandSnowAuto Helsinki — 0.5.0

An unofficial cartoon winter satire. Playable browser-game prototype. No runtime dependencies or backend.

[Play the game](https://dogeato.github.io/grandsnowauto-helsinki/)

## Run locally
From this directory: `python -m http.server 8000`, then open http://localhost:8000. Use a local server because JavaScript modules may not load from file://.

## Play
Select any neighbourhood, click the car until clear, then click the snowbank. Steal the car, buy tools and continue. All five targets must be completed before buying the municipal snowplough. Each productive snow-removal action represents one simulated minute; actual playing time is not scored. Shortest snow removal time and highest remaining cash are independent records, updated only on victory and saved locally along with the active run. Restart retains both records. Leave any theft for the map or shop and resume it later; digging progress is saved independently for every vehicle. Existing saved runs and personal records are retained.

## Localization
Player-facing English text lives in `locales/en.json`. Edit the JSON and reload the page; no compilation is needed. Keep localization keys and named placeholders (such as `{minutes}` and `{amount}`) unchanged. Values are plain text, not HTML. The logo, neighbourhood names and fictional livestream handles are unchanged. The English approval stamp remains part of the existing artwork. The Eira dashboard warning is split across three localized SVG lines to preserve its layout.

`localization.js` loads the catalogue relative to its own module URL, interpolates named values, escapes text for HTML/SVG and formats currency and numbers. English is the default and fallback language. WP6.3A enables English only; the Finnish catalogue, language selector and persisted language preference are planned for WP6.3B. Game IDs, rewards, snow quantities, purchases and saves are language-independent.

## Tests
With Node.js 18+: `npm test` (no install required). Tests cover game rules, completion without upgrades, optimal score under current data, saved progress, map and equipment rendering, illustrated scenes, narrative encounters, simulated livestream timing and localization.

## Publish
Create a public GitHub repository, put these files at the root of main, then select Settings > Pages > Deploy from a branch > main > /(root). The resulting Pages URL is shown in Settings. No build step.

## Scope
Five illustrated neighbourhood scenes, original logo, illustrated Helsinki strategic map, generic vehicle names, five illustrated narrative encounters, illustrated equipment shop and victory snowplough. The police chase is deferred beyond the MVP. All five targets are available from the beginning; tool purchases are optional to allow experimentation with scoring. No telemetry or online leaderboard.

## Map attribution
The strategic map is a stylised interpretation based on geographical information from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL). Geography is intentionally simplified for gameplay.
