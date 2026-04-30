# Boyaca Visual Roadmap

## Vision

Turn the current procedural town toy into a stylized Boyaca-inspired valley builder: adobe and limewashed houses, clay tile roofs, stone bases, small gardens, mountain farmland, winding dirt paths, a lake, smoke, birds, plants, and rural details.

The goal is not realism. The target is a readable handcrafted diorama with procedural rules, warm materials, and enough small details to feel inhabited.

## Current State

- Three.js static prototype.
- Hex-like build grid.
- Stackable houses.
- Adobe-ish palette and procedural wall texture.
- Gabled clay roofs.
- Chimneys, smoke, plants, birds, animated clouds, and animated lagoon water.
- Day/dusk/night lighting.

## Phase 1: Boyaca Valley Foundation

Replace the flat playable context with a stronger valley composition.

Deliverables:
- Larger terrain disk or irregular terrain mesh.
- Main lake positioned behind or beside the town.
- Winding dirt paths between build cells.
- Low hills and mountains in the background.
- Field/parcel patches around town.
- Better distribution of shrubs, trees, rocks, and rural plants.

Technical notes:
- Keep terrain visual-only at first; do not change build state.
- Build paths as simple curved strips or chained rectangles before making true splines.
- Use low-poly cones/meshes for distant mountains.
- Keep persistent details in `landscapeGroup`.

Done when:
- A screenshot reads as a mountain valley, not an island or board.
- The water feels like a lake/lagoon.
- Houses sit visually on land with roads and fields.

## Phase 2: Adobe House Kit

Make houses feel built from local materials instead of generic blocks.

Deliverables:
- Better adobe material with dirt, cracks, stains, and color variation.
- Limewashed white wall material with worn edges.
- Stone foundation with irregular stones.
- Dark wood doors and windows.
- More convincing clay roof tiles.
- Larger roof eaves and visible ridge tiles.
- Simple wall trims, lintels, and small ledges.

Technical notes:
- Keep simulation state unchanged: `{ height, color }`.
- Improve generation inside `buildStack`, `addGabledRoof`, `addWindow`, `addDoor`, and `addStoneBase`.
- Prefer reusable geometry/material factories.
- Add detail only on exposed facades.

Done when:
- A single house reads as adobe/tapia/pueblo andino even without surrounding scenery.
- Roof silhouette is recognizably clay tile.
- Tall stacks still feel plausible rather than abstract towers.

## Phase 3: Rural Detail Layer

Add set dressing that sells the Boyaca landscape.

Deliverables:
- Huertas/vegetable plots.
- Stone walls around lots.
- Flowers and low plants.
- Fique/agave-like plants.
- Small fences and posts.
- Clotheslines.
- Clay pots and crates.
- More varied balcony plants.
- Optional tiny animals as simple low-poly shapes.

Technical notes:
- Generate details from cell neighborhood rules.
- Empty cells surrounded by houses can become patios or gardens.
- Edge cells can spawn fences, rocks, or plants.
- Keep details cheap: simple meshes, instancing later if needed.

Done when:
- The town feels lived-in at medium zoom.
- Empty spaces look intentional, not missing.
- Details do not block building readability.

## Phase 4: Composition And Camera

Improve how the scene presents itself.

Deliverables:
- Better default camera angle.
- Optional postcard/photo mode.
- Softer shadows and warmer light.
- Distant haze/fog tuned for mountains.
- Day/dusk/night color grading pass.
- UI remains low-chrome and does not cover the playfield.

Technical notes:
- Keep UI in DOM.
- Avoid heavy postprocessing until base composition works.
- If postprocessing is added, start with ambient occlusion or subtle color correction.

Done when:
- First load feels like a composed diorama.
- Scene reads clearly at desktop and mobile sizes.
- The UI supports building without becoming the subject.

## Phase 5: Procedural Rules With Character

Make placement produce surprising but coherent local architecture.

Deliverables:
- Neighbor rules for patios, alleys, and stone stairs.
- Taller houses get reinforced bases.
- Houses beside paths get doors/porches.
- Houses near gardens get planters and balconies.
- Adjacent buildings can share walls or create narrow alleys.
- Bridges only appear when structurally readable.

Technical notes:
- Keep rules deterministic from cell coordinates and current state.
- Do not store every decorative object in save data.
- Recompute decoration from the saved grid.

Done when:
- Clicking one block can produce several readable architectural consequences.
- The player feels they are discovering rules, not manually placing every prop.

## Phase 6: Asset Upgrade Path

Move from purely procedural geometry to authored assets only where it pays off.

Possible assets:
- GLB roof tile clusters.
- GLB door/window variations.
- GLB plants and rocks.
- Texture maps for adobe, limewash, stone, roof tile, wood, and dirt.
- A painted mountain backdrop or sky card.

Technical notes:
- Use GLB/glTF for 3D assets.
- Keep filenames behind a small manifest.
- Optimize before shipping: compressed textures, reused materials, limited draw calls.

Done when:
- Assets improve the scene without making iteration slow.
- Procedural generation still controls placement and variation.

## Suggested Starting Sprint

Start with Phase 1 because it changes the whole read of the prototype.

Tasks:
- Move the lake behind/right of town and reshape it visually.
- Add a larger terrain base with procedural grass/dirt texture.
- Add 3-5 distant mountain ridges.
- Add 2-3 winding dirt paths through the grid.
- Add simple farm plots around the town.
- Add clusters of rocks and Boyaca-like plants.
- Tune day/dusk/night colors for valley atmosphere.

Acceptance checklist:
- Hard refresh loads without console errors.
- `node --check src/main.js` passes.
- A screenshot reads as Boyaca valley.
- Existing build/erase/save/randomize controls still work.

## File Map

- `index.html`: HUD controls and palette.
- `src/styles.css`: HUD styling.
- `src/main.js`: Three.js scene, procedural generation, environment, and animation.
- `src/images/`: local image assets such as cloud textures.

## Design Constraints

- Keep simulation state simple.
- Keep render objects disposable/recomputed.
- Use DOM for UI.
- Prefer procedural placeholders before committing to heavy assets.
- Avoid covering the playfield with explanatory UI.
- Keep performance reasonable for browser WebGL.
