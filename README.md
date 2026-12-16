# Navverse

An interactive, scientifically grounded map of the observable universe. **Phase 0: the Solar System.**

Navigate from the Sun out to Pluto, fly to any planet, major moon or comet, hop to the nearest stars, scrub time across 50 years of JPL ephemerides, and switch between a navigable map scale and physically true scale. The sky twinkles, Earth's atmosphere and clouds move, city lights glow on its night side, and comet tails bloom as they approach the Sun. Drag to orbit, scroll or pinch to zoom, double-click to dive, or use the on-screen zoom buttons.

## Stack

- Vite + TypeScript + React for the HUD
- three.js (WebGL2) for the scene, with a logarithmic depth buffer
- Custom double-precision astronomy engine (no astronomy runtime dependency)
- Data pipeline scripts in Node, sourced from JPL Horizons and public star catalogs

## Commands

```bash
npm install      # install dependencies
npm run dev      # dev server at http://127.0.0.1:5173
npm test         # Vitest: frames, time, ephemeris invariants
npm run build    # typecheck + production build
npm run preview  # preview the production build
npm run stars    # rebuild the star catalog from data/raw/*
node scripts/mobile-check.mjs   # real 390x844 Chrome emulation (needs the dev server)
node scripts/compress-ephemeris.mjs   # re-decimate ephemerides; refuses to exceed the error budget
```

To refresh ephemerides from JPL Horizons: `node scripts/fetch-ephemeris.mjs` (delete a body's JSON or set `EPH_FORCE=1` to refetch).

## Architecture

**Floating origin.** The camera always sits at the render-space origin. World positions are computed in Float64 meters, then converted to Float32 *relative to the camera* before touching the GPU. That is what lets a 1 km crater and a 30 AU orbit share one depth buffer without jitter.

**Units.** 1 scene unit = 1,000 km. The engine's public APIs speak meters and Julian days.

**Frames.** World frame is ICRS-aligned equatorial J2000 (X to the vernal equinox, Z to the celestial pole). Helpers convert to/from the ecliptic, precess between epochs, and compute GMST.

**Time.** The app clock is UTC. Ephemerides are TDB (≈ TT), bridged explicitly with `jdUtcToTt` (69.184 s). The HUD's time scrubber covers the fetched range, 2000–2050.

**Ephemerides.** JPL Horizons geometric ICRF vectors are stored as sampled position tables and interpolated with Catmull-Rom (fourth-order). Step sizes: 1 day for inner planets, 2 days for Jupiter/Saturn, 5 days for Uranus/Neptune/Pluto, 12 hours for the Moon.

**Rendering.** Each body is a unit UV sphere scaled per frame; textures use a custom Z-up sphere so a body's prime meridian aligns with one Z rotation (Earth: GMST, Moon: tidally locked to Earth). "Map" scale keeps distant bodies at a minimum angular size (like map pins); "True" scale is physically exact.

## Accuracy statement

- **Planet positions:** NASA/JPL Horizons vectors. Interpolation error is far below the source sampling error; treat positions as good to well under ~1,000 km across 2000–2050.
- **Moon:** same source, 12-hour cadence, geocentric then added to Earth.
- **Other major moons:** circular Keplerian orbits in the ecliptic plane around their parent. Distances and periods are real; **orbital phase, plane and eccentricity are approximations**, marked in the UI.
- **Moons:** all 460 named planetary moons use JPL SSD mean orbital elements (Kepler propagation in each moon's Laplace/equatorial/ecliptic reference plane). Only 46 have measured radii; unmeasured moons are drawn as small markers and say so in the panel.
- **Deep-sky targets:** galaxies, nebulae, clusters and black holes use OpenNGC coordinates where available (provenance shown per object in the panel); the galactic-center entries (Sgr A*, the Milky Way marker) remain approximate. Distances are published values. The renderer's far plane reaches ~200 Mly.
- **Interstellar targets:** fixed ICRS positions and distances from the HYG catalog (heliocentric, Sun at the origin). These are the nearest named stars, not a complete stellar census; the renderer's far plane reaches ~5,000 ly, and map-scale markers are capped so a light-year-distant star stays a sane size.
- **Comets:** positions from JPL SBDB osculating elements, propagated with a Kepler solver (no perturbations or non-gravitational forces). Tails are illustrative: anti-solar, with length/brightness scaled by `1/r²` activity.
- **Orientations:** Earth uses GMST (texture-accurate to ~seconds of rotation); the Moon is tidally locked; Saturn's and Uranus' rings use IAU pole directions; other bodies are not orientation-modeled yet.
- **Stars:** HYG catalog positions at J2000 with real proper motions and distances. Proper motion and annual parallax are applied over simulated time; bright-star colors come from B−V indices. Scintillation is a visual effect (amplitude is disabled under reduced motion).
- **Illumination and eclipse geometry:** derived live from the same ephemerides (phase angle from the camera, Moon-Sun-Earth alignment for the eclipse badge). A badge means the geometry is right, not that an eclipse is visible from your location.
- **Light time:** displayed distances are instantaneous positions; "light time" shows how old the light from that body is.

## Data sources & credits

- Planetary, Pluto and lunar vectors: **NASA/JPL Horizons** (ssd.jpl.nasa.gov)
- Comet orbital elements: **JPL Small-Body Database** (ssd.jpl.nasa.gov)
- Star catalog: **HYG Database** (astronexus), CC BY-SA 4.0
- Earth day/night/cloud textures: **three.js examples textures** (NASA-derived imagery)
- Planet surface textures: **Solar System Scope** (CC-BY 4.0)
- Physical data and facts: **NASA/JPL planetary fact sheets**, IAU, mission pages

The Sun is the origin of the heliocentric frame; the solar barycenter wobble is not modeled. Ephemeris coverage is 2000–2050.

## Roadmap

- **Phase 0 (now):** solar system vertical slice: precision engine, 33 bodies incl. comets, time scrubber, scale toggle, info panels, twinkling sky, Earth atmosphere/clouds, keyboard navigation and search.
- **Phase 1:** planet orientation models, comet orbit paths, tours, mobile device pass, full texture set, Earth night lights.
- **Phase 2 (started):** stellar neighborhood: nearest stars are navigable; next: Gaia subset, constellations, search across the sky.
- **Phase 3:** Milky Way and Local Group.
- **Phase 4:** cosmic web, CMB boundary, deep-time and deep-zoom experiences.

See `AGENTS.md` for contributor conventions.
