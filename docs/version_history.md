0.1.1 – Scoring and gameplay refinements
- Added independent personal records for minimum snow-removal clicks and maximum remaining cash.
- Enabled players to pause unfinished thefts, purchase equipment and resume without losing snow removal progress.
- Updated target information to reflect remaining work and equipment efficiency.

0.2.0 – First illustrated gameplay scene
- Integrated the original cartoon logo and layered Kallio background, vehicle and snow assets.
- Added progressive snow removal and click feedback, with reusable scene rendering and placeholders for unfinished neighbourhoods.
- Preserved game rules, records and saved progress; added scene rendering regression tests.

0.3.0 – Complete neighbourhood artwork
- Integrated unique illustrated backgrounds for all five Helsinki neighbourhoods, featuring recognisable local landmarks.
- Added neighbourhood-specific vehicle sprites and matching snow overlays.
- Extended progressive snow removal and click effects to all five gameplay scenes using the shared rendering architecture.
- Updated Eira's target vehicle to a luxury electric saloon.
- Extended regression tests to cover all five illustrated gameplay scenes.
- Preserved existing gameplay mechanics, equipment balancing, scoring and saved progress.

0.4.0 – Strategic map and illustrated equipment shop
- Integrated a stylised Helsinki map with dynamic target markers and OpenStreetMap attribution.
- Made all five targets available from the beginning, with independent saved snow removal progress.
- Preserved existing saved runs and personal records through save migration.
- Added five equipment illustrations, purchase status and current tool power to the shop.
- Added the municipal snowplough illustration to the victory screen.
- Retained equipment balancing, scoring and victory conditions.

0.5.0 – Illustrated narrative encounters
- Added Kallio’s fictional municipal certificate with snowplough heraldry and approval stamp.
- Added Pasila’s outbound traffic jam and Töölö’s pavement snowbank confrontation.
- Added Punavuori’s fictional animated livestream with viewer comments and reactions.
- Added Eira’s luxury electric vehicle interior with a 3 km remaining-range dashboard.
- Preserved rewards, equipment balancing, saved progress and personal records.

0.6.0 – Localization, social sharing and performance optimisation
- Established the public GitHub Pages deployment.
- Replaced player-facing click counts with simulated snow-removal minutes, retaining scoring rules and saved records.
- Increased snow-removal control label readability on mobile.
- Added English and Finnish localization, language selection, persistent preference and language-specific game links.
- Localized the narrative scenes, including the approval stamp and EV dashboard; refined Finnish translations and disclosed AI-generated graphics.
- Added a generated content-based cache revision for JavaScript, CSS and localization catalogues while preserving normal graphical asset caching.
- Introduced localized 1080 × 1080 achievement cards featuring the original game artwork and completed playthrough scores.
- Added native achievement sharing, PNG image downloads and localized challenge messages with public game links.
- Implemented browser-compatible sharing and clipboard fallbacks without external dependencies.
- Optimized production artwork using quality-90 WebP, reducing the total graphical asset inventory by approximately 85% while preserving original image dimensions and transparency.
- Preserved PNG achievement card export despite the migration of production artwork to WebP.
- Verified gameplay, localization, sharing and optimized artwork on desktop and mobile.
- Preserved existing gameplay mechanics, equipment balancing, saved progress and personal records.

0.7.0 – Gameplay analytics and strategic balancing

### Gameplay analytics

- Integrated GoatCounter for privacy-conscious aggregate website and gameplay analytics.
- Added tracking of website visits, newly started playthroughs and successfully completed playthroughs.
- Implemented state-transition-based gameplay event tracking, preventing duplicate start and completion events when refreshing or resuming saved games.
- Enabled counting of multiple playthroughs within the same browser session.
- Excluded local development sessions and respected browser Do Not Track and Global Privacy Control preferences.
- Kept aggregate analytics private, without introducing a public counter or online leaderboard.
- Verified live analytics on GitHub Pages and confirmed that gameplay remains functional when analytics requests are blocked.
- Added automated analytics regression tests and privacy documentation.

### Gameplay balancing

- Increased the Pasila snowbank size from 35 to 55 and the snow blower price from €400 to €500.
- Introduced a strategic advantage for non-linear neighbourhood progression, improving replayability and competitive score sharing.
- Conventional neighbourhood progression remains competitive at 91 minutes, while the theoretical minimum is 85 minutes.
- Preserved the existing vehicle rewards, equipment effectiveness and independent time and cash scoring mechanics.
- Versioned saved-game and personal record storage to ensure fair score comparisons under the revised balance, while preserving language preferences.
- Updated automated tests, including exhaustive route optimization and strategic progression regression tests.
- Regenerated the browser cache revision, incorporating the GoatCounter analytics module.

1.0.0 – First public release

- Released the complete bilingual GrandSnowAuto Helsinki browser game.
- Integrated browser favicons, Apple touch icon and promotional artwork for social media link previews.
- Added Open Graph and Twitter/X metadata for sharing game links.
- Introduced explicit opt-in analytics consent with equally prominent acceptance and rejection options.
- Added bilingual privacy settings and privacy declarations, identifying Dogeato Oy as the data controller.
- Enabled persistent consent preferences, withdrawal of consent and cross-tab synchronization.
- Improved victory screen usability by placing the achievement card and sharing controls before the replay button.
- Refined Finnish localization and victory terminology.
- Completed desktop and mobile acceptance testing.
- Removed prototype branding.
- Preserved existing gameplay mechanics, equipment balancing, saved progress, personal records and privacy preferences.