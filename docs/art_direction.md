# GrandSnowAuto Helsinki
## Art Direction Guide v1.1

### 1. Visual identity

**Style:** Clean Nordic flat-vector cartoon.

GrandSnowAuto Helsinki depicts the absurdities of Finnish winter through a cheerful, exaggerated cartoon aesthetic. The visual identity combines Scandinavian design simplicity, winter maintenance imagery and lighthearted arcade-game humour.

The artwork should feel playful without being childish. The comedy arises from the absurd situations rather than excessively silly character designs.

The game must have an original visual identity and must not imitate Grand Theft Auto branding, typography, artwork or interface design.

### 2. Reference artwork

The approved blue Nordic flat-vector concept board is the primary visual reference for all graphical assets.

Preserve its:
- Colour palette and contrast.
- Bold, clean outlines.
- Rounded geometric shapes.
- Simplified architectural details.
- Exaggerated snow accumulation.
- Friendly cartoon aesthetic.

The reference establishes the visual language, not the exact composition of individual game screens.

### 3. Colour palette

| Colour | Hex | Primary use |
|---|---|---|
| Snow white | `#F7FBFD` | Snow, highlights |
| Frost blue | `#D6E8EF` | UI backgrounds, atmospheric elements |
| Ice blue | `#96CFE6` | Snow shadows, sky |
| Winter blue | `#438EAF` | Environmental details |
| Deep slate | `#285267` | Secondary UI elements |
| Outline navy | `#102E43` | Outlines, text, contrast |
| Nordic teal | `#42958F` | Trams, buildings, UI accents |
| Safety orange | `#FF851B` | Equipment, interaction highlights |
| Warning yellow | `#FFB627` | Rewards, warning indicators |

These colours establish the shared visual identity. Individual vehicles and buildings may introduce additional muted colours.

Snow-covered environments should predominantly use blues and whites. Interactive elements and important objects should contrast clearly against them.

### 4. Illustration rules

- Use bold, clean, dark navy outlines.
- Maintain consistent outline thickness between comparable objects.
- Use rounded corners and simplified geometric forms.
- Use flat colours with a maximum of two or three tonal variations per surface.
- Use soft blue shadows for snow.
- Prefer readable silhouettes over small details.
- Use exaggerated proportions where they support humour.
- Avoid photographic textures, detailed gradients and realistic reflections.
- Avoid sketchy linework, excessive hatching and complex lighting.

All scenes should appear to belong to the same illustrated world.

### 5. Perspective

Use different but consistent perspectives for different asset categories.

**Strategic map:** Simplified top-down map with small illustrated landmark icons.

**Vehicles:** Front three-quarter view, facing towards the right. Show enough of the side and front to establish the vehicle's silhouette.

**Street environment:** Street-level view matching the vehicle perspective. The horizon and major architectural features should remain consistent.

**Equipment:** Isolated three-quarter or side-view illustrations, optimised for recognisability at small sizes.

**Police chase:** Reuse the vehicle perspective wherever practical. Avoid generating an entirely separate vehicle asset collection.

### 6. Helsinki environment

Helsinki should be recognisable through selected architectural and environmental features rather than photorealistic geographical accuracy.

Characteristic elements include:
- Helsinki Cathedral.
- Green and cream trams.
- Nordic urban apartment buildings.
- Bare deciduous trees.
- Snow-covered pavements.
- Municipal snow removal equipment.
- Frozen or partially frozen waterfronts.
- Oversized roadside snowbanks.

Building colours should remain relatively muted so that vehicles and interactive elements stand out.

Use five interchangeable neighbourhood-specific street backgrounds, rather than one generic Helsinki scene. Preserve a common 16:9 composition, street-level perspective and open foreground for the shared vehicle and snow layers. Keep distinctive landmarks visible above or beside the vehicle.

- Kallio: uphill street towards Kallio Church, ordinary apartment blocks.
- Pasila: concrete architecture and pedestrian bridges.
- Töölö: elegant residential blocks and mature roadside trees.
- Punavuori: colourful historic buildings, shops and cafés.
- Eira: prestigious villas and elegant residential architecture.

The strategic map should approximately respect actual neighbourhood locations while simplifying roads and geography for gameplay.

### 7. Vehicle design

Vehicles should be recognisable primarily through their silhouettes and proportions.

| Vehicle | Visual characteristics |
|---|---|
| Kallio – Toyota | Rusty, boxy, ageing compact car |
| Pasila – Škoda | Ordinary, practical family car |
| Töölö – Volvo | Solid, understated premium estate |
| Punavuori – Porsche | Sporty, expensive, distinctive silhouette |
| Eira – Premium electric vehicle | Modern, luxurious, aerodynamic, clearly identifiable as electric |
| Police car | Recognisable Finnish-style police vehicle |
| Municipal snowplough | Oversized orange or yellow utility vehicle |

Vehicle designs should be stylised and avoid detailed manufacturer logos.

All ordinary vehicle sprites should have approximately the same visual scale, ground baseline and orientation.

Cars should not have anthropomorphic eyes, mouths or facial expressions.

### 8. Snow design

Snow is the game's principal antagonist and should be visually prominent.

Snow should appear:
- Soft, fluffy and rounded.
- Excessively abundant.
- White with pale blue shadow areas.
- Clearly distinguishable from the background.
- Slightly exaggerated for comedic effect.

Snow accumulation should be implemented as separate transparent graphical layers rather than permanently painted onto the underlying vehicles.

The main layers are:

1. Snow covering the roof, windows and bonnet.
2. Snowbank obstructing the vehicle at ground level.
3. Small snow particles for click feedback.

Snow removal must visibly reveal the underlying vehicle.

### 9. Logo

The logo should contain:

**GrandSnowAuto**  
**Helsinki**  
**37 cm of Trouble**

The word “Snow” should receive distinct icy blue colouring.

The logo should use bold, friendly, original cartoon lettering with rounded forms and strong readability.

Optional decorative elements include snow caps, snowflakes and municipal snow removal equipment.

The logo must remain legible on a mobile browser.

### 10. User interface

The UI should share the illustration palette but remain visually simpler than the game artwork.

- Rounded panels and buttons.
- Dark navy text.
- Light blue or white backgrounds.
- Large, readable numerical indicators.
- Teal primary buttons.
- Orange highlights for important actions.
- Consistent spacing and limited decoration.
- Clear visual distinction between interactive and decorative elements.

Avoid excessive borders, complex textures and unnecessary visual ornamentation.

### 11. Technical asset specifications

| Asset | Suggested resolution | Format |
|---|---|---|
| Logo | 1200 × 500 | Transparent PNG |
| Strategic map | 1200 × 1000 | WebP |
| Street background | 1200 × 675 | WebP |
| Vehicle sprites | 768 × 512 | Transparent PNG |
| Snow overlays | 768 × 512 | Transparent PNG |
| Equipment icons | 256 × 256 | Transparent PNG |
| Snow particles | 128 × 128 | Transparent PNG |
| Special encounter illustrations | 800 × 500 | WebP |
| Thief character reference sheet | 1024 × 1024	| PNG |
| Neighbourhood encounter illustrations	| 1200 × 750 | WebP |
| Municipal commendation | 800 × 1000 | WebP or HTML/CSS |
| Social media livestream interface	| Responsive | HTML/CSS |
| Electric vehicle dashboard | 800 × 500 | WebP or HTML/CSS |
| Police chase background | 1200 × 675 | WebP |

Dimensions are initial production targets and may be adjusted to fit the implementation.

All vehicle sprites and snow overlays must use matching canvas dimensions and positioning conventions.

Transparent assets must not contain embedded backgrounds, scenery, ground planes or excessive margins.

Optimise final assets for browser delivery.

### 12. Asset generation workflow

For every generated asset:

1. Provide the approved art direction reference.
2. Include the standard art direction prompt.
3. Describe only the specific asset and its distinguishing characteristics.
4. Specify perspective, composition and background requirements.
5. Check consistency with previously approved assets.
6. Reject unnecessary visual complexity.
7. Save the approved asset with a descriptive filename.

Use previously approved vehicle sprites as additional references when generating subsequent vehicles.

### 13. Standard generation prompt

Clean Nordic flat-vector cartoon illustration for GrandSnowAuto Helsinki, a lighthearted Finnish winter browser game. Bold, clean dark navy outlines, rounded geometric forms, simplified details, flat colours, minimal shading and crisp readable silhouettes. Cool icy blues, snow white, muted Nordic teal and selective warm orange accents. Cheerful, understated European cartoon aesthetic with gentle visual exaggeration. Consistent with the supplied art direction reference. Original visual identity.

No photorealism, gritty crime aesthetics, Grand Theft Auto branding, realistic rendering, 3D rendering, complex textures, excessive gradients, sketchy linework or unnecessary decorative detail.

Append the individual asset specification to this standard prompt.

### 14. Production constraints

GrandSnowAuto Helsinki is a weekend project.

Prioritise visual consistency, modularity, recognisability and fast loading over artistic complexity.

Reuse assets wherever possible. Do not generate alternative perspectives, additional environmental variations or decorative illustrations unless required for the existing gameplay.

A consistent, sufficiently good asset is preferable to repeated attempts at perfection.

### 15. Neighbourhood encounter illustrations

Each successful theft triggers a unique static narrative scene reflecting the character of the neighbourhood.

All encounter illustrations must follow the established Nordic flat-vector cartoon style. The humour should be communicated primarily through composition, character expressions and the absurdity of the situation.

#### Kallio – Municipal commendation

An official-looking fictional certificate from the City of Helsinki commending the player for removing an old vehicle that has been obstructing municipal snow removal operations.

The certificate should have a restrained, bureaucratic appearance. The contrast between its official presentation and the criminal act provides the humour.

#### Pasila – Lost in Pasila

A visibly confused thief attempting to navigate out of Pasila after successfully stealing a car.

The environment should feature complicated intersections, concrete structures, bridges, ramps and contradictory directional signs. Exaggerate the confusing urban environment without making the scene visually cluttered.

#### Töölö – Apprehended in the Act

An elderly lady sternly reprimands the thief beside the freshly uncovered car. She points accusingly at the snowbank that the thief has deposited in the wrong place.

The thief looks confused and slightly intimidated.

The lady is entirely unconcerned about the car theft itself.

Suggested dialogue:

“Young man, you will move that snowbank immediately!”

#### Punavuori – Livestream

A fictional social media livestream showing the car theft and reactions from viewers.

The interface should resemble a generic social media platform without copying any existing platform's branding or visual identity.

Viewer comments should reflect amusement and enthusiasm rather than concern.

Example comment:

“Can you steal my car next?”

#### Eira – Range Anxiety

The successful theft of a luxurious electric vehicle is followed by the discovery that the vehicle has only three kilometres of remaining battery range.

The illustration should prominently feature the vehicle's dashboard and its critically low remaining range.

The contrast between the luxurious vehicle and its practical uselessness in the Finnish winter provides the humour.

Dashboard message:

“Remaining range: 3 km.”

#### Final police chase

The police chase is a separate encounter triggered by the fifth and final successful theft, regardless of neighbourhood or vehicle.

Both the stolen vehicle and the Finnish police car skid exaggeratedly on snowy and icy streets.

The chase should feel chaotic and comedic rather than dangerous or realistic.

Vehicle assets should be reused wherever practical.

### 16. Recurring character design

The thief is a recurring cartoon character who must remain visually recognisable across neighbourhood encounters and other narrative illustrations.

Suggested visual characteristics:

- Adult male with ordinary, slightly scruffy appearance.
- Dark navy knitted winter hat.
- Muted teal or dark blue winter jacket.
- Warm orange scarf.
- Dark winter gloves.
- Practical winter boots.
- Simple, expressive facial features.
- Slightly exaggerated cartoon proportions.

The character should resemble an ordinary, somewhat unfortunate Helsinki resident rather than a professional criminal.

Facial expressions should communicate confusion, frustration, exhaustion, embarrassment and occasional satisfaction.

Avoid threatening poses, weapons, aggressive criminal stereotypes and realistic facial rendering.

The first approved character illustration should serve as an additional visual reference for subsequent narrative scenes.

### 17. Future neighbourhoods – Outside MVP scope

#### Jätkäsaari – Parking priorities

The thief discovers a note left by the owner of the vehicle:

“You can steal my car, but don't take my parking spot.”

The humour reflects Jätkäsaari's notorious shortage of parking spaces.

The illustration could feature a handwritten note attached to the vehicle's windscreen, surrounded by densely parked, snow-covered cars.

This encounter is reserved for a potential post-MVP neighbourhood expansion. No graphical assets are required for the initial release.
