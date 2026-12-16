# AGENTS.md

Internal engineering notes for Navverse. Buyer-facing docs do not belong here.

## Commands

- `npm run dev` - dev server
- `npm test` - Vitest suite (frames, time, ephemeris invariants)
- `npm run build` - typecheck + production build
- Keyboard: `Space` play/pause, `←/→` step time, `+/-` zoom, `F` browser, `?` shortcuts, `Esc` close
- `node scripts/fetch-ephemeris.mjs` - refresh JPL Horizons tables (skips bodies already on disk; `EPH_FORCE=1` refetches)
- `npm run stars` - rebuild `src/data/stars6.json` / `stars8.json` from `data/raw`
- `node scripts/build-moons.mjs` - regenerate `src/data/moons.ts` from the JPL element/physical tables in `data/raw`
- `node scripts/mobile-check.mjs` - 390x844 Chrome emulation audit (dev server must be running)
- `node scripts/compress-ephemeris.mjs` - decimate ephemerides; verifies interpolation error against full tables in `data/raw/ephemeris-full`

## Architecture rules

- CPU-side astronomy is **Float64 meters + Julian days**. Never hand raw world coordinates to the GPU: subtract the camera position in double precision first (floating origin), then convert to Float32.
- 1 scene unit = 1,000 km (`METERS_PER_UNIT` in `src/engine/render/scene.ts`).
- World frame: ICRS-aligned equatorial J2000. Convert from ecliptic with the helpers in `src/engine/frames/equatorial.ts` instead of hand-rolling rotations.
- Time: UTC in the app, TDB/TT for ephemerides. Always go through `jdUtcToTt`.
- Keep ephemeris data as sampled position tables; interpolate, never extrapolate.
- Every rendered object must be resolvable by `bodyPositionMeters(id, jd)` in `src/engine/ephemeris/solarSystem.ts`.

## Data provenance rules

- Never claim more precision than a source supports. Approximations (Keplerian major-moon orbits) must stay labeled in the UI.
- New catalog data goes through a script in `scripts/`; raw downloads live in `data/raw/` (gitignored).
- Record source + license in the README credits when adding data.

## Verification

- `npm run build` and `npm test` must pass before a slice is done.
- For UI changes, verify in the browser (Playwright via the browser tools): no console errors, labels render, flying to a body updates the info panel.
- Physical invariants are tested in `tests/`: Earth 0.98-1.02 AU from the Sun, Moon 350,000-410,000 km from Earth, planetary ordering, frame orthonormality.

## Design

- Dark HUD, flat translucent panels, no gradients, no pulsing dots, no one-corner accent borders, no template-vendor credits.
- Mobile-first responsiveness: bottom controls, sheet-style browser, scrollable panels.
