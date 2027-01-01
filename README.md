# Will's Way

William Tong's street. To rename it, change `street` at the top of `content.js` and the `<title>` in `index.html`.

A first-person 3D site. Plain JavaScript modules and three.js: no build step, so it runs on GitHub Pages as is.
To try it on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Change things
- **Words, books, recipes, links:** `content.js`
- **Add, remove or reorder places:** `street.js`. Take a line out and quiet houses fill the gap.
- **How light mode (sunny) and dark mode (rainy) look:** `MOOD` at the top of `engine/world.js`
- **Mini golf holes:** `HOLES` in `places/golf.js`

## Furniture and models
- `k.model('armchair', x, y, z, { ry })` stands a ready-made model at a height. The list is in `engine/models.js`; add a `.glb` to `models/` and one line to use your own.
- `k.row(start, gap, items)` lays things along a counter so they can't overlap.
- Flickering surfaces are found and fixed automatically when the street loads (`engine/tidy.js`).

## Entertainment Room
- The room is `places/games.js`; the basketball shoot-out and darts are in `places/fun.js`.
- The Game Boy is `games/player.js`, the DS is `games/ds.js` (both on one shelf) and the TV console (Super Nintendo, Genesis) is `games/tv.js`. Visitors add their own game files, which stay in their browser.
- Don't put game files you don't have the right to share in this repository: everything here is public.

## Hidden climbing walls
Each line in `climbs.js` is one wall. Give it a spot at the foot of a building; the climb and rooftop are worked out for you. Once up, visitors can walk every roof that touches that one.

## Add a place
1. Copy a file in `places/`. `library.js` is a good start for indoors, `golf.js` for outdoors.
2. Give it an `id`, `name`, `line` and `width` in metres, and build it with the kit.
3. Import it in `street.js` and add it to `left` or `right`.

You build as if standing on the pavement facing the place: x goes left to right, y is up, negative z goes inside.
`engine/kit.js` lists every tool, including `box`, `light`, `solid`, `action`, `sign` and `room`.
There is space for 8 indoor rooms; raise `ROOMS` in `engine/materials.js` for more.

## People, cars and the chess bot
- **Parked cars:** the `cars` list in `street.js`
- **Someone standing or sitting in a place:** `k.person(x, z, { sit: true, shirt: '#4f9c86' })`
- **Chess bot name and rating:** `chess` under `games` in `content.js` (1320 to 3190)

## Credits and licenses
- three.js: MIT
- Stockfish and stockfish.js, in `vendor/stockfish/`: GPL-3.0. Source: https://github.com/nmrugg/stockfish.js and https://github.com/official-stockfish/Stockfish. Keep its license file with the site.
- gbajs by Jeffrey Pfau, in `vendor/gbajs/`: BSD 2-Clause. It ships with no games.
- Surface photos in `tex/` and furniture in `models/`: Poly Haven, public domain (CC0)
- Kitchen pieces in `models/k_*`: KayKit by Kay Lousberg, public domain (CC0)

## Folders
`engine/` the world, `places/` one file each, `games/` things that open full screen.

- DS: melonDS (GPL-3.0), built by EmulatorJS
- TV console: Nostalgist (MIT), RetroArch (GPL-3.0), Snes9x and Genesis Plus GX (free for non-commercial use). Details in `vendor/retro/README.txt`
