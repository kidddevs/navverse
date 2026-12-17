![Navverse](docs/banner.svg)

# Navverse

**A scientifically grounded, interactive map of the observable universe.**
Fly from the Sun's surface to the nearest stars and out to the Virgo Cluster, scrub 50 years of
JPL ephemerides, and watch the sky move the way it really does.

[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![three.js](https://img.shields.io/badge/three.js-WebGL2-000000?logo=three.js&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![tests](https://img.shields.io/badge/tests-42%20passing-2ea44f)](#tests)
[![data](https://img.shields.io/badge/data-JPL%20%7C%20HYG%20%7C%20OpenNGC-6ea8ff)](#data-sources)

![Navverse screenshot](docs/screenshot.png)

## Why Navverse

Most space visualizations are either beautiful but fake, or accurate but unusable. Navverse is
built to be both: every number that can come from a real catalog does, and everything that is an
approximation is labeled as one in the interface.

- **Real positions.** Planets, Pluto and the Moon come from NASA/JPL Horizons state vectors,
  interpolated in double precision.
- **Real moons.** All **460 named planetary moons** use JPL mean elements, propagated with a
  Kepler solver in each moon's own reference plane.
- **Real stars.** The sky uses the **HYG** catalog: 61,816 stars on desktop with proper motion and
  annual parallax applied over simulated time.
- **Real objects, real coordinates.** Galaxies, nebulae, clusters and black holes use OpenNGC
  coordinates where available, with per-object provenance in the panel.
- **Honest scale.** "Map" scale keeps distant bodies visible like map pins; "True" scale is
  physically exact.

## Features

| Navigate | Learn | Feel |
| --- | --- | --- |
| Free 3D zoom toward the cursor | Info cards with stats and facts for every body | Twinkling stars with per-star scintillation |
| Click a body or its label to lock on | Live distance, light time, angular size, illumination | Earth's atmosphere, clouds and night-side city lights |
| Clear the selection to fly freely through space | Eclipse-geometry detection | Real axial rotation and IAU pole orientations |
| Time scrubber, live clock, 6 time rates | Moon, planet and deep-sky links | Saturn's rings with Cassini division, Encke gap and Uranus' ten rings |
| Searchable browser of 1,021 bodies | Provenance line for every object | Comet tails that bloom with 1/r² activity |

## Quick start

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # Vitest: frames, time, ephemerides, proper motion, search
npm run build      # typecheck + production build
npm run preview    # serve the production build
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run stars` | Rebuild the HYG star catalogs from `data/raw/hygdata.csv` |
| `node scripts/fetch-ephemeris.mjs` | Refresh JPL Horizons vectors (skips bodies already on disk; `EPH_FORCE=1` refetches) |
| `node scripts/compress-ephemeris.mjs` | Decimate ephemerides and verify interpolation error against the full tables |
| `node scripts/build-moons.mjs` | Regenerate `src/data/moons.ts` from JPL element/physical tables |
| `node scripts/mobile-check.mjs` | Real 390×844 Chrome emulation audit (dev server required) |
| `node scripts/a11y-check.mjs` | Keyboard walkthrough + accessibility-tree audit |
| `node scripts/pointer-check.mjs` | Real-mouse regression checks (labels, mesh picking, drag) |
| `node scripts/capture-docs.mjs` | Refresh the screenshots in `docs/` |

## Architecture

```
navverse/
  apps? no - single Vite app
  src/
    engine/
      math/          Vec3d (Float64), Mat3, angles
      time/          Julian days, UTC -> TT/TDB
      frames/        ICRS <-> ecliptic, precession, GMST, proper motion, parallax
      ephemeris/     JPL tables, Catmull-Rom interpolation, solar-system positions
      render/        floating-origin scene, body geometry, star layer
    data/            body registry, generated moons and named stars, ephemerides
    components/      HUD, info panel, body browser, time controls
  scripts/           data pipelines, audits and docs capture
  tests/             physical invariants, not snapshots
```

**Floating origin.** The camera always sits at the render-space origin. World positions are
computed in Float64 meters and converted to Float32 only after subtracting the camera position.
That is what keeps a 1 km crater and a megaparsec-scale galaxy stable in one scene.

**Units.** 1 scene unit = 1,000 km on the GPU; all engine APIs speak meters and Julian days.

**Time.** The app clock is UTC; ephemerides are TDB (≈ TT), bridged explicitly (69.184 s).

## Accuracy notes

- Planet positions are JPL Horizons vectors; ephemeris decimation is bounded by a *measured*
  interpolation error (≤ 440 km worst case across 50 years, checked by
  `scripts/compress-ephemeris.mjs`).
- Moon orbits use JPL mean elements; the reference plane reconstruction is documented in
  `solarSystem.ts`.
- Star proper motion and parallax are real catalog values; scintillation is a visual effect.
- Deep-sky distances are published values; positions are catalog coordinates where available and
  marked approximate otherwise.
- Ring structure is drawn from published ring radii; ring particle texture is procedural.

## Tests

The suite asserts physics, not pixels: Earth stays 0.98–1.02 AU from the Sun, the Moon stays
350,000–410,000 km from Earth, every moon stays between its periapsis and apoapsis, named stars
move by proper motion × time, the sky spans the full 360° of right ascension, and the frame
matrices stay orthonormal.

```
Test Files  7 passed (7)
     Tests  42 passed (42)
```

## Roadmap

- [x] Solar system: planets, Pluto, comets, all 460 named moons, rings, textures
- [x] Star sky: HYG proper motion + parallax, twinkle, atmosphere, night lights
- [x] Interstellar targets: 10 nearest stars
- [x] Deep sky: Local Group, Virgo Cluster, M81 group, nebulae, clusters, black holes
- [ ] More of the wider universe: galaxy groups, the Local Sheet, more structures
- [ ] Search across the sky by name and catalog designation everywhere
- [ ] Full screen-reader (VoiceOver/NVDA) sign-off

## Data sources

- **NASA/JPL Horizons** — planetary, lunar and Pluto state vectors
- **JPL Small-Body Database** — comet orbital elements
- **JPL Solar System Dynamics** — satellite mean elements and physical parameters
- **HYG Database** (astronexus, CC BY-SA 4.0) — star positions, distances, proper motions
- **OpenNGC** (Mattia Verga, CC BY-SA 4.0) — deep-sky coordinates
- **NASA / Solar System Scope / three.js examples** — textures (see in-app credits)

## License

Code and content © Dakid Arts. Bundled catalog data keeps its own licenses, listed above.
