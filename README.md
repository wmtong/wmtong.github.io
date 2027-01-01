# Will's Way

William Tong's street. To rename it, change `street` at the top of `src/content.ts` and the `<title>` in `index.html`.

A first-person 3D site in TypeScript and three.js, built with Vite.

## Work on it
1. Install [Node](https://nodejs.org), then run `npm install` in this folder once.
2. `npm run dev` opens the site on your computer and updates as you save.
3. `npm run check` looks for mistakes, and `npm run format` tidies the layout of the code.

Pushing to `master` checks the code, builds it and puts it live. If the check finds a mistake, the live site stays as it was.
Small edits made on github.com go through the same check. This needs Settings > Pages > Source to be "GitHub Actions".

## Change things
- **Words, books, recipes, links:** `src/content.ts`
- **Add, remove or reorder places:** `src/street.ts`. Take a line out and quiet houses fill the gap.
- **How light mode (sunny) and dark mode (rainy) look:** `MOOD` at the top of `src/engine/world.ts`
- **Mini golf holes:** `HOLES` in `src/places/golf.ts`

## Furniture and models
- `k.model('armchair', x, y, z, { ry })` stands a ready-made model at a height. The list is in `src/engine/models.ts`; add a `.glb` to `public/models/` and one line to use your own.
- `k.row(start, gap, items)` lays things along a counter so they can't overlap.
- Flickering surfaces are found and fixed automatically when the street loads (`src/engine/tidy.ts`).

## Entertainment Room
- The room is `src/places/games.ts`; basketball is `src/places/hoops.ts` and darts is `src/places/darts.ts`. Each has its difficulty settings at the top.
- Word hunt is `src/games/words.ts`; its time and scoring are at the top too.
- The Game Boy is `src/games/player.ts`, the DS is `src/games/ds.ts` (both on one shelf) and the TV console (Super Nintendo, Genesis) is `src/games/tv.ts`. Visitors add their own game files, which stay in their browser.
- Don't put game files you don't have the right to share in this repository: everything here is public.

## Hidden climbing walls
Each line in `src/climbs.ts` is one wall. Give it a spot at the foot of a building; the climb and rooftop are worked out for you. Once up, visitors can walk every roof that touches that one.

## Add a place
1. Copy a file in `src/places/`. `library.ts` is a good start for indoors, `golf.ts` for outdoors.
2. Give it an `id`, `name`, `line` and `width` in metres, and build it with the kit.
3. Import it in `src/street.ts` and add it to `left` or `right`.

You build as if standing on the pavement facing the place: x goes left to right, y is up, negative z goes inside.
`src/engine/kit.ts` lists every tool, including `box`, `light`, `solid`, `action`, `sign` and `room`.
There is space for 8 indoor rooms; raise `ROOMS` in `src/engine/materials.ts` for more.

## People, cars and the chess bot
- **Parked cars:** the `cars` list in `src/street.ts`
- **Someone standing or sitting in a place:** `k.person(x, z, { sit: true, shirt: '#4f9c86' })`
- **Chess bot name and rating:** `chess` under `games` in `src/content.ts` (1320 to 3190)

## Credits and licenses
- three.js: MIT
- Stockfish and stockfish.js, in `public/vendor/stockfish/`: GPL-3.0. Source: https://github.com/nmrugg/stockfish.js and https://github.com/official-stockfish/Stockfish. Keep its license file with the site.
- gbajs by Jeffrey Pfau, in `public/vendor/gbajs/`: BSD 2-Clause. It ships with no games.
- Word list, in `public/words/`: an-array-of-english-words (MIT) and SCOWL by way of wordlist-english (MIT)
- Surface photos in `public/tex/` and furniture in `public/models/`: Poly Haven, public domain (CC0)
- Kitchen pieces in `public/models/k_*`: KayKit by Kay Lousberg, public domain (CC0)

## Folders
`src/engine/` the world, `src/places/` one file each, `src/games/` things that open full screen, `games/` the pages the emulators run in, `public/` files used as they are.

- DS: melonDS (GPL-3.0), built by EmulatorJS
- TV console: Nostalgist (MIT), RetroArch (GPL-3.0), Snes9x and Genesis Plus GX (free for non-commercial use). Details in `public/vendor/retro/README.txt`
