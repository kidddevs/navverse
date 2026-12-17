/**
 * The Navverse body registry: identity, physical data and educational content
 * for everything we render in the solar system layer.
 *
 * Data notes:
 * - Planet/Pluto positions come from JPL Horizons vectors (see solarSystem.ts).
 * - Major-moon orbits are rendered as circular Keplerian orbits around their
 *   parent (clearly marked as approximate in the UI). Mass/radius data is real.
 * - Names, figures and facts are curated from NASA/JPL fact sheets and IAU data.
 */

import { TranslationKey } from "../i18n/catalog";
import { MOONS, MoonElements, MoonId } from "./moons";
import { NAMED_STARS, NamedStarId } from "./namedStars";

type PrimaryId =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "moon"
  | "mars"
  | "phobos"
  | "deimos"
  | "jupiter"
  | "io"
  | "europa"
  | "ganymede"
  | "callisto"
  | "saturn"
  | "mimas"
  | "enceladus"
  | "tethys"
  | "dione"
  | "rhea"
  | "titan"
  | "iapetus"
  | "uranus"
  | "miranda"
  | "ariel"
  | "umbriel"
  | "titania"
  | "oberon"
  | "neptune"
  | "triton"
  | "pluto"
  | "charon"
  | "halley"
  | "encke"
  | "proxima"
  | "alphaCentauriA"
  | "alphaCentauriB"
  | "barnardsStar"
  | "wolf359"
  | "lalande21185"
  | "sirius"
  | "procyon"
  | "epsilonEridani"
  | "cygni61A"
  | "andromeda"
  | "lmc"
  | "smc"
  | "sagittariusA"
  | "m87"
  | "pleiades"
  | "orionNebula"
  | "crabNebula"
  | "milkyWay"
  | "triangulum"
  | "m32"
  | "m110"
  | "ngc6822"
  | "ngc147"
  | "ngc185"
  | "ic10"
  | "ic1613"
  | "m49"
  | "m60"
  | "m84"
  | "m86"
  | "m81"
  | "m82"
  | "m51"
  | "ic342"
  | "ngc253"
  | "m101"
  | "m104"
  | "m106"
  | "ngc104"
  | "rosetteNebula"
  | "omegaCentauri"
  | "m13"
  | "veilNebula"
  | "northAmericaNebula";

/** Objects added through the compact catalog table below. */
type CatalogExtraId =
  | "ringNebula"
  | "dumbbellNebula"
  | "lagoonNebula"
  | "trifidNebula"
  | "sunflowerGalaxy"
  | "blackEyeGalaxy"
  | "eagleNebula"
  | "omegaNebula"
  | "beehiveCluster"
  | "wildDuckCluster"
  | "owlNebula"
  | "cetusA"
  | "flamingStarNebula"
  | "doubleClusterH"
  | "doubleClusterChi"
  | "m83"
  | "m5"
  | "m22"
  | "m78"
  | "m3"
  | "m15"
  | "m35"
  | "m66"
  | "m74"
  | "m4"
  | "m6"
  | "m7"
  | "m65"
  | "m92"
  | "m95"
  | "m96"
  | "m105"
  | "m10"
  | "m12"
  | "m94"
  | "m37"
  | "m56"
  | "m76"
  | "m108"
  | "m100"
  | "m99"
  | "m98"
  | "m109"
  | "ngc3077"
  | "m58"
  | "m85"
  | "m88"
  | "m61"
  | "m80"
  | "m30"
  | "m43"
  | "m59"
  | "m89"
  | "m90"
  | "ic443"
  | "ic1396"
  | "ic1805"
  | "ic1848"
  | "ic2602"
  | "ngc891"
  | "ngc1300"
  | "ngc4565"
  | "ngc6543"
  | "ngc7635"
  | "m91"
  | "m53"
  | "m68"
  | "m46"
  | "m47"
  | "m9"
  | "m14"
  | "m19"
  | "m21"
  | "m23"
  | "m28"
  | "m69"
  | "m70"
  | "m26"
  | "m54"
  | "m48"
  | "m50"
  | "m52"
  | "m75"
  | "m79"
  | "m34"
  | "m36"
  | "m38"
  | "m39"
  | "m41"
  | "m2"
  | "m55"
  | "m67"
  | "m71"
  | "m107";

export type BodyId = PrimaryId | CatalogExtraId | MoonId | NamedStarId;

export type BodyKind = "star" | "planet" | "dwarf" | "moon" | "comet" | "galaxy" | "blackhole" | "nebula" | "cluster";

export interface MoonOrbit {
  parent: BodyId;
  /** Semi-major axis in km. */
  semiMajorAxisKm: number;
  /** Sidereal period in days. Negative means retrograde. */
  periodDays: number;
  /** Phase offset in degrees, so the system doesn't start aligned. */
  phaseDeg: number;
}

/** Osculating elements from the JPL Small-Body Database (ecliptic J2000). */
export interface CometOrbit {
  e: number;
  /** Semi-major axis, AU. */
  aAu: number;
  iDeg: number;
  nodeDeg: number;
  periDeg: number;
  /** Sidereal period, days. */
  periodDays: number;
  /** Time of perihelion passage, TDB Julian day. */
  perihelionJd: number;
}

export interface BodyStat {
  label: string;
  value: string;
}

export interface BodyInfo {
  id: BodyId;
  name: string;
  kind: BodyKind;
  tagline: string;
  /** Mean radius in km. */
  radiusKm: number;
  /** Fallback material color (hex). */
  color: string;
  parent?: BodyId;
  moonOrbit?: MoonOrbit;
  /** IAU pole direction, for orienting rings and other equatorial features. */
  poleRaDeg?: number;
  poleDecDeg?: number;
  /** Sidereal rotation period in days. Negative means retrograde. */
  rotationPeriodDays?: number;
  /** Sidereal orbital period in days, used to draw orbit paths. */
  orbitalPeriodDays?: number;
  /**
   * Fixed ICRS position for interstellar targets (HYG catalog). Positions are
   * heliocentric: the Sun sits at the origin.
   */
  starPosition?: {
    raDeg: number;
    decDeg: number;
    distancePc: number;
    pmRaMasYr?: number;
    pmDecMasYr?: number;
  };
  /** Catalog the fixed position came from, when it is not approximate. */
  positionSource?: string;
  /** Alternate designations for search (Messier, NGC, common names). */
  aliases?: string[];
  /** True for entries generated from catalogs rather than hand-written. */
  generated?: boolean;
  /** Template tagline for generated entries (translated at render time). */
  taglineKey?: TranslationKey;
  taglineVars?: Record<string, string | number>;
  /** Template facts for generated entries. */
  factKeys?: { key: TranslationKey; vars?: Record<string, string | number> }[];
  /** Real mean orbital elements for a planetary moon (JPL SSD). */
  moonElements?: MoonElements;
  cometOrbit?: CometOrbit;
  stats: BodyStat[];
  facts: string[];
}

const stat = (label: string, value: string): BodyStat => ({ label, value });

const HAND_WRITTEN: Record<PrimaryId, BodyInfo> = {
  sun: {
    id: "sun",
    name: "Sun",
    kind: "star",
    tagline: "The star that anchors everything",
    radiusKm: 695_700,
    color: "#fff3cf",
    poleRaDeg: 286.13,
    poleDecDeg: 63.87,
    rotationPeriodDays: 25.38,
    stats: [
      stat("Radius", "695,700 km"),
      stat("Mass", "1.989 × 10³⁰ kg"),
      stat("Surface", "5,505 °C"),
      stat("Core", "15 million °C"),
      stat("Age", "4.6 billion years"),
      stat("Makeup", "73% hydrogen, 25% helium"),
    ],
    facts: [
      "It holds 99.86% of the mass of the solar system.",
      "Sunlight takes about 8 minutes 20 seconds to reach Earth.",
      "It fuses roughly 600 million tonnes of hydrogen every second.",
      "You could fit about 1.3 million Earths inside it.",
    ],
  },
  mercury: {
    id: "mercury",
    name: "Mercury",
    kind: "planet",
    tagline: "The swift, scorched smallest planet",
    radiusKm: 2_439.7,
    color: "#9c9186",
    poleRaDeg: 281.01,
    poleDecDeg: 61.42,
    rotationPeriodDays: 58.646,
    orbitalPeriodDays: 87.969,
    stats: [
      stat("Radius", "2,439.7 km"),
      stat("Year", "88 days"),
      stat("Day", "58.6 days"),
      stat("Temperature", "−180 to 430 °C"),
      stat("Moons", "0"),
      stat("Gravity", "3.7 m/s²"),
    ],
    facts: [
      "It has almost no atmosphere, only a thin exosphere, so it swings through the largest day-night temperature range of any planet.",
      "Polar craters never see sunlight and hold water ice.",
      "Its surface is heavily cratered and ancient, resembling the Moon.",
      "ESA/JAXA's BepiColombo is arriving to study it in the late 2020s.",
    ],
  },
  venus: {
    id: "venus",
    name: "Venus",
    kind: "planet",
    tagline: "Earth's twin gone wrong",
    radiusKm: 6_051.8,
    color: "#e8c88a",
    poleRaDeg: 272.76,
    poleDecDeg: 67.16,
    rotationPeriodDays: -243.025,
    orbitalPeriodDays: 224.701,
    stats: [
      stat("Radius", "6,051.8 km"),
      stat("Year", "225 days"),
      stat("Day", "243 days, retrograde"),
      stat("Surface", "465 °C"),
      stat("Pressure", "92 bar"),
      stat("Moons", "0"),
    ],
    facts: [
      "It is the hottest planet even though Mercury is closer to the Sun: a runaway CO₂ greenhouse traps the heat.",
      "It spins backwards, and its day is longer than its year.",
      "Surface pressure equals being about 900 m underwater on Earth.",
      "Its clouds are sulfuric acid, not water vapor.",
    ],
  },
  earth: {
    id: "earth",
    name: "Earth",
    kind: "planet",
    tagline: "The only known living world",
    radiusKm: 6_371.0,
    color: "#3f7fd4",
    poleRaDeg: 0,
    poleDecDeg: 90,
    rotationPeriodDays: 0.9972696,
    orbitalPeriodDays: 365.256,
    stats: [
      stat("Radius", "6,371 km"),
      stat("Year", "365.25 days"),
      stat("Day", "23 h 56 m"),
      stat("Axial tilt", "23.4°"),
      stat("Moons", "1"),
      stat("Average temp", "15 °C"),
    ],
    facts: [
      "The only place in the universe known to host life.",
      "71% of its surface is water, and its atmosphere is 78% nitrogen and 21% oxygen.",
      "Its magnetic field deflects much of the solar wind and protects the atmosphere.",
      "The 23.4° tilt gives us seasons."
    ],
  },
  moon: {
    id: "moon",
    name: "Moon",
    kind: "moon",
    tagline: "Our tidal partner and first off-world footprint",
    radiusKm: 1_737.4,
    color: "#cfcfcf",
    parent: "earth",
    rotationPeriodDays: 27.3217,
    orbitalPeriodDays: 27.3217,
    stats: [
      stat("Radius", "1,737.4 km"),
      stat("Distance", "384,400 km"),
      stat("Orbit", "27.3 days"),
      stat("Gravity", "1.62 m/s²"),
      stat("Temperature", "−173 to 127 °C"),
      stat("Rotation", "Tidally locked"),
    ],
    facts: [
      "Twelve humans have walked on it during Apollo 11-17.",
      "Its gravity drives Earth's ocean tides and stabilizes our axial tilt.",
      "It is most likely debris from a giant impact early in Earth's history.",
      "Laser ranging shows it drifting about 3.8 cm farther from Earth each year.",
    ],
  },
  mars: {
    id: "mars",
    name: "Mars",
    kind: "planet",
    tagline: "The rusty world we keep coming back to",
    radiusKm: 3_389.5,
    color: "#c1440e",
    poleRaDeg: 317.68,
    poleDecDeg: 52.89,
    rotationPeriodDays: 1.02595676,
    orbitalPeriodDays: 686.98,
    stats: [
      stat("Radius", "3,389.5 km"),
      stat("Year", "687 days"),
      stat("Day", "24 h 37 m"),
      stat("Moons", "2"),
      stat("Atmosphere", "0.6% of Earth's"),
      stat("Temperature", "−125 to 20 °C"),
    ],
    facts: [
      "Olympus Mons is about 21.9 km high, nearly three times Everest.",
      "Valles Marineris stretches over 4,000 km, as long as the USA is wide.",
      "Iron oxide dust gives it the famous red color.",
      "Robotic rovers and orbiters are mapping its water history right now.",
    ],
  },
  phobos: {
    id: "phobos",
    name: "Phobos",
    kind: "moon",
    tagline: "Mars' doomed inner moon",
    radiusKm: 11.3,
    color: "#8a7f74",
    parent: "mars",
    moonOrbit: { parent: "mars", semiMajorAxisKm: 9_376, periodDays: 0.31891, phaseDeg: 10 },
    stats: [
      stat("Radius", "11.3 km"),
      stat("Orbit", "7.7 hours"),
      stat("Distance", "9,376 km"),
      stat("Parent", "Mars"),
    ],
    facts: [
      "It orbits faster than Mars rotates, so it rises in the west and sets in the east.",
      "Its orbit is decaying: it will break up or crash into Mars in roughly 50 million years.",
    ],
  },
  deimos: {
    id: "deimos",
    name: "Deimos",
    kind: "moon",
    tagline: "The quieter outer moon of Mars",
    radiusKm: 6.2,
    color: "#9a8d80",
    parent: "mars",
    moonOrbit: { parent: "mars", semiMajorAxisKm: 23_464, periodDays: 1.26244, phaseDeg: 130 },
    stats: [
      stat("Radius", "6.2 km"),
      stat("Orbit", "30.3 hours"),
      stat("Distance", "23,464 km"),
      stat("Parent", "Mars"),
    ],
    facts: [
      "It is small and lumpy, probably a captured asteroid or impact debris.",
      "From Mars it would look like a bright star rising in the east."
    ],
  },
  jupiter: {
    id: "jupiter",
    name: "Jupiter",
    kind: "planet",
    tagline: "The giant that shapes the solar system",
    radiusKm: 69_911,
    color: "#d8b48d",
    poleRaDeg: 268.06,
    poleDecDeg: 64.5,
    rotationPeriodDays: 0.41354,
    orbitalPeriodDays: 4332.589,
    stats: [
      stat("Radius", "69,911 km"),
      stat("Year", "11.86 years"),
      stat("Day", "9 h 56 m"),
      stat("Mass", "318 Earths"),
      stat("Moons", "95+ known"),
      stat("Cloud temp", "−110 °C"),
    ],
    facts: [
      "It is more massive than all the other planets combined, about 2.5 times over.",
      "The Great Red Spot is a storm wider than Earth.",
      "Its magnetic field is the strongest of any planet, thousands of times Earth's.",
      "Galileo spotted four of its moons in 1610, the first moons seen beyond ours.",
    ],
  },
  io: {
    id: "io",
    name: "Io",
    kind: "moon",
    tagline: "The most volcanic world we know",
    radiusKm: 1_821.6,
    color: "#e6d06a",
    parent: "jupiter",
    moonOrbit: { parent: "jupiter", semiMajorAxisKm: 421_700, periodDays: 1.769, phaseDeg: 0 },
    stats: [
      stat("Radius", "1,821.6 km"),
      stat("Orbit", "1.77 days"),
      stat("Distance", "421,700 km"),
      stat("Volcanoes", "400+"),
    ],
    facts: [
      "Tidal squeezing from Jupiter and its sibling moons keeps its interior molten.",
      "Its sulfur compounds paint it yellow, orange and white.",
      "Its eruptions can shoot plumes hundreds of kilometers high.",
    ],
  },
  europa: {
    id: "europa",
    name: "Europa",
    kind: "moon",
    tagline: "An ocean world in an icy shell",
    radiusKm: 1_560.8,
    color: "#d9cdb8",
    parent: "jupiter",
    moonOrbit: { parent: "jupiter", semiMajorAxisKm: 671_034, periodDays: 3.551, phaseDeg: 90 },
    stats: [
      stat("Radius", "1,560.8 km"),
      stat("Orbit", "3.55 days"),
      stat("Distance", "671,034 km"),
      stat("Ice shell", "15-25 km"),
    ],
    facts: [
      "A global ocean beneath its ice may hold more water than all of Earth's oceans.",
      "Its cracked, young surface suggests the ice is constantly moving.",
      "It is one of the best places to search for life beyond Earth: NASA's Europa Clipper is on its way.",
    ],
  },
  ganymede: {
    id: "ganymede",
    name: "Ganymede",
    kind: "moon",
    tagline: "The largest moon in the solar system",
    radiusKm: 2_634.1,
    color: "#a89c8d",
    parent: "jupiter",
    moonOrbit: { parent: "jupiter", semiMajorAxisKm: 1_070_412, periodDays: 7.155, phaseDeg: 200 },
    stats: [
      stat("Radius", "2,634.1 km"),
      stat("Orbit", "7.15 days"),
      stat("Distance", "1,070,412 km"),
      stat("Rank", "Largest moon"),
    ],
    facts: [
      "It is bigger than Mercury.",
      "It is the only moon known to have its own magnetic field.",
      "Its surface mixes ancient dark terrain with brighter grooved ice.",
    ],
  },
  callisto: {
    id: "callisto",
    name: "Callisto",
    kind: "moon",
    tagline: "The ancient, cratered outpost",
    radiusKm: 2_410.3,
    color: "#8d8478",
    parent: "jupiter",
    moonOrbit: { parent: "jupiter", semiMajorAxisKm: 1_882_709, periodDays: 16.689, phaseDeg: 300 },
    stats: [
      stat("Radius", "2,410.3 km"),
      stat("Orbit", "16.69 days"),
      stat("Distance", "1,882,709 km"),
      stat("Radiation", "Lowest of the Galileans"),
    ],
    facts: [
      "Its surface is one of the oldest in the solar system, saturated with craters.",
      "It sits outside Jupiter's harshest radiation belts, making it a favored future base.",
    ],
  },
  saturn: {
    id: "saturn",
    name: "Saturn",
    kind: "planet",
    tagline: "The ringed jewel",
    radiusKm: 58_232,
    color: "#e3cfa5",
    poleRaDeg: 40.589,
    poleDecDeg: 83.537,
    rotationPeriodDays: 0.44401,
    orbitalPeriodDays: 10759.22,
    stats: [
      stat("Radius", "58,232 km"),
      stat("Year", "29.46 years"),
      stat("Day", "10 h 42 m"),
      stat("Moons", "270+ known"),
      stat("Rings span", "~282,000 km"),
      stat("Cloud temp", "−140 °C"),
    ],
    facts: [
      "Its rings are mostly water ice, and only tens of meters to about a kilometer thick.",
      "Its average density is lower than water: it would float in a big enough ocean.",
      "A hexagonal jet stream circles its north pole.",
      "Cassini orbited it for 13 years before diving into the atmosphere in 2017.",
    ],
  },
  mimas: {
    id: "mimas",
    name: "Mimas",
    kind: "moon",
    tagline: "Saturn's 'Death Star' moon",
    radiusKm: 198.2,
    color: "#cfcfcf",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 185_539, periodDays: 0.942, phaseDeg: 30 },
    stats: [
      stat("Radius", "198.2 km"),
      stat("Orbit", "0.94 days"),
      stat("Distance", "185,539 km"),
      stat("Crater", "Herschel, 139 km"),
    ],
    facts: [
      "The 139 km Herschel crater is about a third of Mimas' diameter, giving it its sci-fi look.",
      "Recent evidence hints at a young ocean deep beneath the ice.",
    ],
  },
  enceladus: {
    id: "enceladus",
    name: "Enceladus",
    kind: "moon",
    tagline: "The geyser moon",
    radiusKm: 252.1,
    color: "#f2f4f6",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 237_948, periodDays: 1.37, phaseDeg: 120 },
    stats: [
      stat("Radius", "252.1 km"),
      stat("Orbit", "1.37 days"),
      stat("Distance", "237,948 km"),
      stat("Geysers", "South polar"),
    ],
    facts: [
      "Water-ice geysers erupt from its south pole, feeding Saturn's E ring.",
      "Cassini flew through the plumes and found salts, organics and hydrogen: a subsurface ocean with chemistry.",
      "Its tiger-stripe fractures are warmer than the surrounding ice.",
    ],
  },
  tethys: {
    id: "tethys",
    name: "Tethys",
    kind: "moon",
    tagline: "Ice with a giant scar",
    radiusKm: 531.1,
    color: "#d9dde0",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 294_619, periodDays: 1.888, phaseDeg: 210 },
    stats: [
      stat("Radius", "531.1 km"),
      stat("Orbit", "1.89 days"),
      stat("Distance", "294,619 km"),
    ],
    facts: [
      "Ithaca Chasma is a canyon roughly 2,000 km long wrapping around it.",
      "It is almost pure water ice with very little rock."
    ],
  },
  dione: {
    id: "dione",
    name: "Dione",
    kind: "moon",
    tagline: "The wispy ice moon",
    radiusKm: 561.4,
    color: "#cdd2d6",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 377_396, periodDays: 2.737, phaseDeg: 300 },
    stats: [
      stat("Radius", "561.4 km"),
      stat("Orbit", "2.74 days"),
      stat("Distance", "377,396 km"),
    ],
    facts: [
      "The bright 'wisps' seen by early spacecraft are ice cliffs, not clouds.",
      "Evidence suggests a subsurface ocean or at least a deep water layer."
    ],
  },
  rhea: {
    id: "rhea",
    name: "Rhea",
    kind: "moon",
    tagline: "Saturn's second-largest moon",
    radiusKm: 763.8,
    color: "#c6cacd",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 527_108, periodDays: 4.518, phaseDeg: 60 },
    stats: [
      stat("Radius", "763.8 km"),
      stat("Orbit", "4.52 days"),
      stat("Distance", "527,108 km"),
    ],
    facts: [
      "It is a cold, cratered ball of ice and rock.",
      "It may have a tenuous oxygen exosphere from ice breaking down under radiation."
    ],
  },
  titan: {
    id: "titan",
    name: "Titan",
    kind: "moon",
    tagline: "A moon with weather and lakes",
    radiusKm: 2_574.7,
    color: "#e8a34c",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 1_221_870, periodDays: 15.945, phaseDeg: 150 },
    stats: [
      stat("Radius", "2,574.7 km"),
      stat("Orbit", "15.95 days"),
      stat("Distance", "1,221,870 km"),
      stat("Atmosphere", "1.5 bar nitrogen"),
    ],
    facts: [
      "It has rivers, rain and lakes, but made of liquid methane and ethane.",
      "Its thick orange haze hid its surface until Cassini's radar mapped it; Huygens landed in 2005.",
      "It is one of the few places beyond Earth with a substantial atmosphere."
    ],
  },
  iapetus: {
    id: "iapetus",
    name: "Iapetus",
    kind: "moon",
    tagline: "The two-faced moon",
    radiusKm: 734.5,
    color: "#8b8378",
    parent: "saturn",
    moonOrbit: { parent: "saturn", semiMajorAxisKm: 3_560_820, periodDays: 79.3215, phaseDeg: 240 },
    stats: [
      stat("Radius", "734.5 km"),
      stat("Orbit", "79.3 days"),
      stat("Distance", "3,560,820 km"),
    ],
    facts: [
      "One hemisphere is as bright as snow, the other as dark as coal.",
      "A ridge up to 20 km high runs along its equator.",
      "It orbits far out, tilted relative to Saturn's other moons."
    ],
  },
  uranus: {
    id: "uranus",
    name: "Uranus",
    kind: "planet",
    tagline: "The ice giant on its side",
    radiusKm: 25_362,
    color: "#9fe3e6",
    poleRaDeg: 257.311,
    poleDecDeg: -15.175,
    rotationPeriodDays: -0.71833,
    orbitalPeriodDays: 30688.5,
    stats: [
      stat("Radius", "25,362 km"),
      stat("Year", "84 years"),
      stat("Day", "17 h 14 m, retrograde"),
      stat("Axial tilt", "97.8°"),
      stat("Moons", "28"),
      stat("Temp", "−224 °C"),
    ],
    facts: [
      "It rotates on its side, probably after a giant impact, giving 42-year seasons.",
      "Its atmosphere is the coldest in the solar system, around −224 °C.",
      "It was the first planet discovered with a telescope, by William Herschel in 1781.",
      "Its faint rings are nearly perpendicular to its orbit."
    ],
  },
  miranda: {
    id: "miranda",
    name: "Miranda",
    kind: "moon",
    tagline: "A patchwork world of cliffs",
    radiusKm: 235.8,
    color: "#c2c2c2",
    parent: "uranus",
    moonOrbit: { parent: "uranus", semiMajorAxisKm: 129_390, periodDays: 1.413, phaseDeg: 0 },
    stats: [
      stat("Radius", "235.8 km"),
      stat("Orbit", "1.41 days"),
      stat("Distance", "129,390 km"),
      stat("Cliff", "Verona Rupes, ~20 km"),
    ],
    facts: [
      "Verona Rupes is one of the tallest known cliffs in the solar system. A fall would take minutes.",
      "Its jumbled terrain suggests it was reassembled from debris, or resurfaced by tides."
    ],
  },
  ariel: {
    id: "ariel",
    name: "Ariel",
    kind: "moon",
    tagline: "The brightest Uranian moon",
    radiusKm: 578.9,
    color: "#d6d6d6",
    parent: "uranus",
    moonOrbit: { parent: "uranus", semiMajorAxisKm: 190_900, periodDays: 2.52, phaseDeg: 72 },
    stats: [
      stat("Radius", "578.9 km"),
      stat("Orbit", "2.52 days"),
      stat("Distance", "190,900 km"),
    ],
    facts: [
      "It has the youngest, brightest surface among Uranus' major moons.",
      "Long canyons and flow-like features hint at past cryovolcanism."
    ],
  },
  umbriel: {
    id: "umbriel",
    name: "Umbriel",
    kind: "moon",
    tagline: "The dark, quiet moon",
    radiusKm: 584.7,
    color: "#8a8a8a",
    parent: "uranus",
    moonOrbit: { parent: "uranus", semiMajorAxisKm: 266_000, periodDays: 4.144, phaseDeg: 144 },
    stats: [
      stat("Radius", "584.7 km"),
      stat("Orbit", "4.14 days"),
      stat("Distance", "266,000 km"),
    ],
    facts: [
      "It is the darkest of Uranus' major moons.",
      "A mysterious bright ring, Wunda, sits in one of its craters."
    ],
  },
  titania: {
    id: "titania",
    name: "Titania",
    kind: "moon",
    tagline: "The queen of Uranus' moons",
    radiusKm: 788.4,
    color: "#b5b0ab",
    parent: "uranus",
    moonOrbit: { parent: "uranus", semiMajorAxisKm: 436_300, periodDays: 8.706, phaseDeg: 216 },
    stats: [
      stat("Radius", "788.4 km"),
      stat("Orbit", "8.71 days"),
      stat("Distance", "436,300 km"),
      stat("Rank", "Largest Uranian moon"),
    ],
    facts: [
      "It is the largest moon of Uranus.",
      "Huge fault canyons cut its icy surface."
    ],
  },
  oberon: {
    id: "oberon",
    name: "Oberon",
    kind: "moon",
    tagline: "The outer sentinel",
    radiusKm: 761.4,
    color: "#a29a94",
    parent: "uranus",
    moonOrbit: { parent: "uranus", semiMajorAxisKm: 583_500, periodDays: 13.463, phaseDeg: 288 },
    stats: [
      stat("Radius", "761.4 km"),
      stat("Orbit", "13.46 days"),
      stat("Distance", "583,500 km"),
    ],
    facts: [
      "It is the outermost of Uranus' five major moons.",
      "Its old, cratered face preserves billions of years of impacts."
    ],
  },
  neptune: {
    id: "neptune",
    name: "Neptune",
    kind: "planet",
    tagline: "The windy blue frontier",
    radiusKm: 24_622,
    color: "#4a6fe0",
    poleRaDeg: 299.36,
    poleDecDeg: 43.46,
    rotationPeriodDays: 0.67125,
    orbitalPeriodDays: 60182,
    stats: [
      stat("Radius", "24,622 km"),
      stat("Year", "164.8 years"),
      stat("Day", "16 h 6 m"),
      stat("Moons", "16"),
      stat("Winds", "up to 2,100 km/h"),
      stat("Temp", "−214 °C"),
    ],
    facts: [
      "It was predicted mathematically from Uranus' orbit and found in 1846.",
      "It has the fastest winds measured on any planet.",
      "Voyager 2 saw a Great Dark Spot in 1989; it had vanished by the 1990s.",
      "Its moon Triton orbits backwards, a hint that it was captured.",
    ],
  },
  triton: {
    id: "triton",
    name: "Triton",
    kind: "moon",
    tagline: "A captured world going the wrong way",
    radiusKm: 1_353.4,
    color: "#d8c9c0",
    parent: "neptune",
    moonOrbit: { parent: "neptune", semiMajorAxisKm: 354_759, periodDays: -5.877, phaseDeg: 45 },
    stats: [
      stat("Radius", "1,353.4 km"),
      stat("Orbit", "5.88 days, retrograde"),
      stat("Distance", "354,759 km"),
      stat("Surface", "−235 °C"),
    ],
    facts: [
      "Its backward orbit means it was probably captured from the Kuiper Belt.",
      "Voyager 2 saw nitrogen geysers erupting from its surface.",
      "Tidal forces are slowly dragging it toward Neptune."
    ],
  },
  pluto: {
    id: "pluto",
    name: "Pluto",
    kind: "dwarf",
    tagline: "The Kuiper Belt's famous dwarf planet",
    radiusKm: 1_188.3,
    color: "#cbb59e",
    poleRaDeg: 132.99,
    poleDecDeg: -6.16,
    rotationPeriodDays: -6.3872,
    orbitalPeriodDays: 90560,
    stats: [
      stat("Radius", "1,188.3 km"),
      stat("Year", "248 years"),
      stat("Day", "6.4 days"),
      stat("Moons", "5"),
      stat("Temp", "−229 °C"),
      stat("Distance", "29.7-49.3 AU"),
    ],
    facts: [
      "It was reclassified as a dwarf planet in 2006, a decision many still argue about.",
      "Its heart-shaped nitrogen glacier, Tombaugh Regio, was revealed by New Horizons in 2015.",
      "Its orbit is so elliptical it sometimes comes closer to the Sun than Neptune.",
      "It shares its neighborhood with countless Kuiper Belt objects, one reason it is not a planet."
    ],
  },
  charon: {
    id: "charon",
    name: "Charon",
    kind: "moon",
    tagline: "Pluto's near-equal partner",
    radiusKm: 606.0,
    color: "#a7a7a7",
    parent: "pluto",
    moonOrbit: { parent: "pluto", semiMajorAxisKm: 19_591, periodDays: 6.387, phaseDeg: 0 },
    stats: [
      stat("Radius", "606 km"),
      stat("Orbit", "6.39 days"),
      stat("Distance", "19,591 km"),
      stat("Share", "Half Pluto's diameter"),
    ],
    facts: [
      "It is so large relative to Pluto that they are almost a double system, tidally locked to each other.",
      "A reddish polar cap nicknamed Mordor Macula comes from methane escaping Pluto."
    ],
  },
  halley: {
    id: "halley",
    name: "1P/Halley",
    kind: "comet",
    tagline: "The comet that returns once in a human lifetime",
    radiusKm: 5.5,
    color: "#bfe3ff",
    // JPL SBDB: e=0.968, a=17.9 AU, i=162°, node=59.1°, peri=112°, P=27700 d, Tp=1986-02-09.
    cometOrbit: { e: 0.968, aAu: 17.9, iDeg: 162, nodeDeg: 59.1, periDeg: 112, periodDays: 27700, perihelionJd: 2446469.974 },
    stats: [
      stat("Nucleus", "~15 × 8 × 8 km"),
      stat("Orbit", "~76 years"),
      stat("Perihelion", "0.59 AU"),
      stat("Aphelion", "~35 AU"),
      stat("Last seen", "1986"),
      stat("Next return", "2061"),
    ],
    facts: [
      "It has been recorded for more than 2,000 years and appears on the Bayeux Tapestry.",
      "Its dust feeds the Eta Aquariids and Orionids meteor showers.",
      "In 1986 the Giotto probe flew within about 600 km of its nucleus.",
      "Its orbit is retrograde: it circles the Sun opposite the planets.",
    ],
  },
  encke: {
    id: "encke",
    name: "2P/Encke",
    kind: "comet",
    tagline: "The short-period frequent flyer",
    radiusKm: 2.4,
    color: "#d6f0ff",
    // JPL SBDB: e=0.847, a=2.22 AU, i=11.3°, node=334°, peri=187°, P=1210 d, Tp=2460240.06.
    cometOrbit: { e: 0.847, aAu: 2.22, iDeg: 11.3, nodeDeg: 334, periDeg: 187, periodDays: 1210, perihelionJd: 2460240.062 },
    stats: [
      stat("Nucleus", "~4.8 km"),
      stat("Orbit", "3.3 years"),
      stat("Perihelion", "0.34 AU"),
      stat("Aphelion", "~4.1 AU"),
      stat("Discovered", "1786"),
      stat("Meteor shower", "Taurids"),
    ],
    facts: [
      "It has the shortest orbital period of any bright comet.",
      "Johann Franz Encke worked out its orbit in 1819, and it bears his name.",
      "Its debris creates the Taurid meteor showers each year.",
      "It passes close to the Sun, so its ices sublimate fast and its tail can flare dramatically.",
    ],
  },
  proxima: {
    id: "proxima",
    name: "Proxima Centauri",
    kind: "star",
    tagline: "The closest star to the Sun",
    radiusKm: 104_000,
    color: "#ff8a6b",
    starPosition: { raDeg: 14.495985, decDeg: -62.679485, distancePc: 1.2959 },
    stats: [
      stat("Distance", "4.23 ly"),
      stat("Spectral type", "M5.5Ve"),
      stat("Apparent mag", "11.0"),
      stat("Radius", "≈ 0.15 R☉"),
      stat("Constellation", "Centaurus"),
      stat("Planets", "Proxima b"),
    ],
    facts: [
      "It is the nearest known star to the Sun, a faint red dwarf in the Alpha Centauri system.",
      "It hosts Proxima b, a roughly Earth-mass planet in the habitable zone.",
      "Violent flares make its neighborhood harsh for life as we know it.",
    ],
  },
  alphaCentauriA: {
    id: "alphaCentauriA",
    name: "Alpha Centauri A",
    kind: "star",
    tagline: "The Sun's nearest Sun-like neighbor",
    radiusKm: 849_000,
    color: "#ffe9b0",
    starPosition: { raDeg: 14.660765, decDeg: -60.833976, distancePc: 1.3248 },
    stats: [
      stat("Distance", "4.32 ly"),
      stat("Spectral type", "G2V"),
      stat("Apparent mag", "-0.01"),
      stat("Radius", "≈ 1.22 R☉"),
      stat("Constellation", "Centaurus"),
      stat("Companion", "Alpha Centauri B"),
    ],
    facts: [
      "It is almost a twin of the Sun in color and mass, and the closest Sun-like star.",
      "With Alpha Centauri B it orbits a common center every ~80 years.",
      "Together with Proxima Centauri it forms a triple system.",
    ],
  },
  alphaCentauriB: {
    id: "alphaCentauriB",
    name: "Alpha Centauri B",
    kind: "star",
    tagline: "The orange dwarf beside the Sun's twin",
    radiusKm: 599_000,
    color: "#ffc27a",
    starPosition: { raDeg: 14.660346, decDeg: -60.8383, distancePc: 1.3248 },
    stats: [
      stat("Distance", "4.32 ly"),
      stat("Spectral type", "K1V"),
      stat("Apparent mag", "1.35"),
      stat("Radius", "≈ 0.86 R☉"),
      stat("Constellation", "Centaurus"),
      stat("Companion", "Alpha Centauri A"),
    ],
    facts: [
      "It is a K-type orange dwarf, slightly cooler and less massive than the Sun.",
      "Its orbit with Alpha Centauri A brings them as close as ~11 AU.",
    ],
  },
  barnardsStar: {
    id: "barnardsStar",
    name: "Barnard's Star",
    kind: "star",
    tagline: "The fastest-moving star in Earth's sky",
    radiusKm: 139_000,
    color: "#ff9d7a",
    starPosition: { raDeg: 17.963472, decDeg: 4.693388, distancePc: 1.8238 },
    stats: [
      stat("Distance", "5.95 ly"),
      stat("Spectral type", "M4V"),
      stat("Apparent mag", "9.5"),
      stat("Radius", "≈ 0.2 R☉"),
      stat("Constellation", "Ophiuchus"),
      stat("Proper motion", "~10.3″/yr"),
    ],
    facts: [
      "Its proper motion is the largest seen from Earth: it crosses a Moon-width every ~190 years.",
      "It has been a favorite target in the search for nearby exoplanets for a century.",
    ],
  },
  wolf359: {
    id: "wolf359",
    name: "Wolf 359",
    kind: "star",
    tagline: "A dim ember next door",
    radiusKm: 111_000,
    color: "#ff7d5c",
    starPosition: { raDeg: 10.941484, decDeg: 7.01532, distancePc: 2.3906 },
    stats: [
      stat("Distance", "7.80 ly"),
      stat("Spectral type", "M6V"),
      stat("Apparent mag", "13.5"),
      stat("Radius", "≈ 0.16 R☉"),
      stat("Constellation", "Leo"),
      stat("Planets", "Multiple candidates"),
    ],
    facts: [
      "It is one of the faintest stars within 10 light-years, far too dim to see without a telescope.",
      "Its hostile flares and close-in planet candidates make it a benchmark for red-dwarf habitability studies.",
    ],
  },
  lalande21185: {
    id: "lalande21185",
    name: "Lalande 21185",
    kind: "star",
    tagline: "A red dwarf in the Big Dipper's neighborhood",
    radiusKm: 271_000,
    color: "#ffab7d",
    starPosition: { raDeg: 11.055632, decDeg: 35.969877, distancePc: 2.5469 },
    stats: [
      stat("Distance", "8.31 ly"),
      stat("Spectral type", "M2V"),
      stat("Apparent mag", "7.5"),
      stat("Radius", "≈ 0.39 R☉"),
      stat("Constellation", "Ursa Major"),
      stat("Planets", "Candidates reported"),
    ],
    facts: [
      "It is one of the nearest red dwarfs and is visible in binoculars under dark skies.",
      "Long-running astrometric surveys have reported planet candidates around it.",
    ],
  },
  sirius: {
    id: "sirius",
    name: "Sirius",
    kind: "star",
    tagline: "The brightest star in Earth's night sky",
    radiusKm: 1_190_000,
    color: "#cfe4ff",
    starPosition: { raDeg: 6.752481, decDeg: -16.716116, distancePc: 2.6371 },
    stats: [
      stat("Distance", "8.60 ly"),
      stat("Spectral type", "A1V"),
      stat("Apparent mag", "-1.46"),
      stat("Radius", "≈ 1.71 R☉"),
      stat("Constellation", "Canis Major"),
      stat("Companion", "Sirius B (white dwarf)"),
    ],
    facts: [
      "It is the brightest star in Earth's night sky, largely because it is both bright and close.",
      "Sirius B is a white dwarf: a Sun's worth of mass squeezed into an Earth-sized sphere.",
      "Its color and brightness made it a cornerstone of ancient calendars.",
    ],
  },
  procyon: {
    id: "procyon",
    name: "Procyon",
    kind: "star",
    tagline: "The Little Dog Star",
    radiusKm: 1_427_000,
    color: "#f2f0d8",
    starPosition: { raDeg: 7.655033, decDeg: 5.224993, distancePc: 3.5142 },
    stats: [
      stat("Distance", "11.46 ly"),
      stat("Spectral type", "F5IV-V"),
      stat("Apparent mag", "0.4"),
      stat("Radius", "≈ 2.05 R☉"),
      stat("Constellation", "Canis Minor"),
      stat("Companion", "Procyon B (white dwarf)"),
    ],
    facts: [
      "It is one of the brightest stars in Earth's sky and the brightest in Canis Minor.",
      "Like Sirius, it is a binary with a white dwarf companion.",
    ],
  },
  epsilonEridani: {
    id: "epsilonEridani",
    name: "Epsilon Eridani",
    kind: "star",
    tagline: "A young Sun-like neighbor with a disk",
    radiusKm: 515_000,
    color: "#ffcf8a",
    starPosition: { raDeg: 3.548848, decDeg: -9.458262, distancePc: 3.2161 },
    stats: [
      stat("Distance", "10.49 ly"),
      stat("Spectral type", "K2V"),
      stat("Apparent mag", "3.73"),
      stat("Radius", "≈ 0.74 R☉"),
      stat("Constellation", "Eridanus"),
      stat("Planets", "Epsilon Eridani b"),
    ],
    facts: [
      "It is a young star (under a billion years) with a dusty debris disk.",
      "Its giant planet Epsilon Eridani b was one of the first discovered around a nearby star.",
      "Its youth and proximity made it an early target of SETI searches.",
    ],
  },
  cygni61A: {
    id: "cygni61A",
    name: "61 Cygni A",
    kind: "star",
    tagline: "The first star whose distance was measured",
    radiusKm: 466_000,
    color: "#ffb87a",
    starPosition: { raDeg: 21.114794, decDeg: 38.749415, distancePc: 3.4865 },
    stats: [
      stat("Distance", "11.37 ly"),
      stat("Spectral type", "K5V"),
      stat("Apparent mag", "5.2"),
      stat("Radius", "≈ 0.67 R☉"),
      stat("Constellation", "Cygnus"),
      stat("Companion", "61 Cygni B"),
    ],
    facts: [
      "In 1838 Friedrich Bessel measured its parallax, the first reliable stellar distance.",
      "It is a binary of two orange dwarfs with a wide, slow orbit.",
    ],
  },
  andromeda: {
    id: "andromeda",
    name: "Andromeda",
    kind: "galaxy",
    aliases: ["M31", "NGC 224"],
    tagline: "The nearest large galaxy",
    radiusKm: 4.73e17,
    color: "#cfd8ff",
    starPosition: { raDeg: 10.6848, decDeg: 41.2691, distancePc: 778_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.54 Mly"),
      stat("Type", "Barred spiral (M31)"),
      stat("Diameter", "~220,000 ly"),
      stat("Constellation", "Andromeda"),
      stat("Companions", "M32, M110"),
    ],
    facts: [
      "It is the nearest large galaxy and is visible to the naked eye from dark sites.",
      "It is on a collision course with the Milky Way; the merger begins in a few billion years.",
      "Its true nature as an island universe was settled by Hubble's Cepheid measurements in 1923.",
    ],
  },
  lmc: {
    id: "lmc",
    name: "Large Magellanic Cloud",
    kind: "galaxy",
    aliases: ["LMC", "ESO 56-115"],
    tagline: "A satellite galaxy of the Milky Way",
    radiusKm: 6.62e16,
    color: "#c9d6ff",
    starPosition: { raDeg: 80.8938, decDeg: -69.7561, distancePc: 49_970 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "163,000 ly"),
      stat("Type", "Magellanic spiral"),
      stat("Diameter", "~14,000 ly"),
      stat("Constellation", "Dorado/Mensa"),
      stat("Supernova", "SN 1987A occurred here"),
    ],
    facts: [
      "It hosts the Tarantula Nebula, one of the most active star-forming regions nearby.",
      "SN 1987A, the closest supernova in centuries, exploded in it in 1987.",
      "It is orbiting the Milky Way and will eventually merge or be disrupted.",
    ],
  },
  smc: {
    id: "smc",
    name: "Small Magellanic Cloud",
    kind: "galaxy",
    aliases: ["SMC", "NGC 292"],
    tagline: "The smaller companion galaxy",
    radiusKm: 3.31e16,
    color: "#d5dcff",
    starPosition: { raDeg: 13.1866, decDeg: -72.8286, distancePc: 61_310 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "200,000 ly"),
      stat("Type", "Dwarf irregular"),
      stat("Diameter", "~7,000 ly"),
      stat("Constellation", "Tucana"),
    ],
    facts: [
      "It is a dwarf irregular galaxy gravitationally bound to the Milky Way.",
      "Together with the Large Magellanic Cloud it is visible from the southern hemisphere as two cloudy patches.",
    ],
  },
  sagittariusA: {
    id: "sagittariusA",
    name: "Sagittarius A*",
    kind: "blackhole",
    aliases: ["Sgr A*", "Galactic Center black hole"],
    tagline: "The supermassive black hole at the Milky Way's heart",
    radiusKm: 1e8,
    color: "#ffb066",
    starPosition: { raDeg: 266.417, decDeg: -29.008, distancePc: 7_976 },
    stats: [
      stat("Distance", "26,000 ly"),
      stat("Mass", "4.3 million Suns"),
      stat("Location", "Galactic center"),
      stat("Event horizon", "~24 million km radius"),
      stat("Imaged", "2022 (EHT)"),
    ],
    facts: [
      "Stars orbit it so fast that their paths revealed a supermassive compact object decades before the 2022 image.",
      "It is the gravitational anchor of the Milky Way, though it makes up a tiny fraction of the galaxy's mass.",
      "The Event Horizon Telescope image shows a glowing ring around its shadow.",
    ],
  },
  m87: {
    id: "m87",
    name: "M87*",
    kind: "blackhole",
    tagline: "The black hole the world saw first",
    radiusKm: 6e10,
    color: "#ffc27a",
    starPosition: { raDeg: 187.7059, decDeg: 12.3911, distancePc: 16_400_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "53.5 Mly"),
      stat("Mass", "6.5 billion Suns"),
      stat("Host", "Galaxy M87 (Virgo A)"),
      stat("Event horizon", "~19 billion km radius"),
      stat("Imaged", "2019 (EHT)"),
    ],
    facts: [
      "It produced the first-ever image of a black hole's shadow, released by the Event Horizon Telescope in 2019.",
      "Its relativistic jet extends thousands of light-years away from the host galaxy.",
      "M87 is a giant elliptical galaxy in the Virgo Cluster.",
    ],
  },
  pleiades: {
    id: "pleiades",
    name: "Pleiades",
    kind: "cluster",
    aliases: ["M45", "Seven Sisters", "Melotte 22"],
    tagline: "The Seven Sisters",
    radiusKm: 7.57e13,
    color: "#bcd2ff",
    starPosition: { raDeg: 56.8692, decDeg: 24.1053, distancePc: 136.2 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "444 ly"),
      stat("Type", "Open cluster"),
      stat("Age", "~100 million years"),
      stat("Constellation", "Taurus"),
      stat("Stars", "~1,000"),
    ],
    facts: [
      "It is one of the most recognizable star clusters, visible to the naked eye as the Seven Sisters.",
      "Its blue, young stars are surrounded by reflection nebulosity.",
      "Its distance is a famous stepping stone in the cosmic distance ladder.",
    ],
  },
  orionNebula: {
    id: "orionNebula",
    name: "Orion Nebula",
    kind: "nebula",
    aliases: ["M42", "NGC 1976"],
    tagline: "A stellar nursery in Orion's sword",
    radiusKm: 1.14e14,
    color: "#9fc3ff",
    starPosition: { raDeg: 83.8187, decDeg: -5.3897, distancePc: 412 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "1,344 ly"),
      stat("Type", "Emission nebula (M42)"),
      stat("Diameter", "~24 ly"),
      stat("Constellation", "Orion"),
      stat("Stars forming", "Hundreds"),
    ],
    facts: [
      "It is the nearest large star-forming region to Earth, visible as a fuzzy patch in Orion's sword.",
      "The Trapezium cluster of young hot stars illuminates it.",
      "Hubble and JWST have found hundreds of planet-forming discs inside it.",
    ],
  },
  crabNebula: {
    id: "crabNebula",
    name: "Crab Nebula",
    kind: "nebula",
    aliases: ["M1", "NGC 1952"],
    tagline: "The wreck of a recorded supernova",
    radiusKm: 5.2e13,
    color: "#ffb28a",
    starPosition: { raDeg: 83.6332, decDeg: 22.0145, distancePc: 1_993 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "6,500 ly"),
      stat("Type", "Supernova remnant (M1)"),
      stat("Diameter", "~11 ly"),
      stat("Constellation", "Taurus"),
      stat("Explosion", "1054 AD"),
    ],
    facts: [
      "It is the remnant of a supernova recorded by Chinese astronomers in 1054.",
      "A pulsar spins at its center, powering the glow.",
      "It was the first object catalogued by Messier, as M1.",
    ],
  },
  milkyWay: {
    id: "milkyWay",
    name: "Milky Way",
    kind: "galaxy",
    aliases: ["Galactic Center", "Home"],
    tagline: "Our home galaxy",
    radiusKm: 9.4607e15,
    color: "#d8d4ff",
    // IAU galactic frame: l=0, b=0, derived from the north galactic pole at
    // RA 192.85948, Dec +27.12825 (J2000).
    starPosition: { raDeg: 266.4051, decDeg: -28.9362, distancePc: 7_976 },
    positionSource: "IAU galactic frame",
    stats: [
      stat("Type", "Barred spiral"),
      stat("Diameter", "~100,000 ly"),
      stat("Stars", "100-400 billion"),
      stat("Sun's orbit", "~230 million years"),
      stat("Distance to center", "26,000 ly"),
      stat("Central black hole", "Sagittarius A*"),
    ],
    facts: [
      "You are inside it: the marker sits at the galactic center, 26,000 light-years away.",
      "It is one of the two largest galaxies in the Local Group, with Andromeda.",
      "Its disc is visible from dark sites as a band across the sky.",
    ],
  },
  triangulum: {
    id: "triangulum",
    name: "Triangulum",
    kind: "galaxy",
    aliases: ["M33", "NGC 598"],
    tagline: "The Local Group's third spiral",
    radiusKm: 2.838e17,
    color: "#d3dcff",
    starPosition: { raDeg: 23.4621, decDeg: 30.6602, distancePc: 836_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.73 Mly"),
      stat("Type", "Spiral (M33)"),
      stat("Diameter", "~60,000 ly"),
      stat("Constellation", "Triangulum"),
      stat("Rank", "Third largest locally"),
    ],
    facts: [
      "It is a face-on spiral, making its structure easy to study.",
      "It is probably gravitationally bound to Andromeda.",
      "It hosts NGC 604, one of the largest known star-forming regions.",
    ],
  },
  m32: {
    id: "m32",
    name: "M32",
    kind: "galaxy",
    tagline: "Andromeda's compact companion",
    radiusKm: 3.07e16,
    color: "#cfd6ff",
    starPosition: { raDeg: 10.6743, decDeg: 40.8653, distancePc: 765_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.49 Mly"),
      stat("Type", "Compact elliptical"),
      stat("Diameter", "~6,500 ly"),
      stat("Constellation", "Andromeda"),
      stat("Host", "Andromeda (M31)"),
    ],
    facts: [
      "It is a satellite of Andromeda, visible as a small companion in amateur telescopes.",
      "Its dense core and young-ish stars suggest a complex history with Andromeda.",
    ],
  },
  m110: {
    id: "m110",
    name: "M110",
    kind: "galaxy",
    tagline: "Andromeda's second bright satellite",
    radiusKm: 7.57e16,
    color: "#d8ddff",
    starPosition: { raDeg: 10.092, decDeg: 41.6853, distancePc: 824_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.69 Mly"),
      stat("Type", "Elliptical (NGC 205)"),
      stat("Diameter", "~16,000 ly"),
      stat("Constellation", "Andromeda"),
      stat("Host", "Andromeda (M31)"),
    ],
    facts: [
      "It is an elliptical satellite of Andromeda with a bright core and dust patches.",
      "It was discovered by Caroline Herschel in 1783.",
    ],
  },
  ngc6822: {
    id: "ngc6822",
    name: "Barnard's Galaxy",
    kind: "galaxy",
    tagline: "A dwarf irregular close to home",
    radiusKm: 3.31e16,
    color: "#c9d8ff",
    starPosition: { raDeg: 296.2406, decDeg: -14.8034, distancePc: 490_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "1.6 Mly"),
      stat("Type", "Dwarf irregular (NGC 6822)"),
      stat("Diameter", "~7,000 ly"),
      stat("Constellation", "Sagittarius"),
      stat("Catalogued", "E. E. Barnard, 1884"),
    ],
    facts: [
      "Edwin Hubble studied its stars in 1925, helping establish that galaxies lie beyond the Milky Way.",
      "It is one of the closer dwarf galaxies outside the Magellanic Clouds.",
    ],
  },
  ngc147: {
    id: "ngc147",
    name: "NGC 147",
    kind: "galaxy",
    tagline: "A faint companion of Andromeda",
    radiusKm: 1.42e16,
    color: "#cfd6ff",
    starPosition: { raDeg: 8.3005, decDeg: 48.5088, distancePc: 776_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.53 Mly"),
      stat("Type", "Dwarf spheroidal/elliptical"),
      stat("Diameter", "~3,000 ly"),
      stat("Constellation", "Cassiopeia"),
      stat("Host", "Andromeda (M31)"),
    ],
    facts: [
      "It is a faint satellite galaxy of Andromeda, discovered by William Herschel.",
      "Dwarf satellites like this are thought to be leftovers from galaxy assembly.",
    ],
  },
  ngc185: {
    id: "ngc185",
    name: "NGC 185",
    kind: "galaxy",
    tagline: "A dwarf elliptical with a heart of star formation",
    radiusKm: 3.79e16,
    color: "#d4daff",
    starPosition: { raDeg: 9.7415, decDeg: 48.3374, distancePc: 630_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.05 Mly"),
      stat("Type", "Dwarf elliptical"),
      stat("Diameter", "~8,000 ly"),
      stat("Constellation", "Cassiopeia"),
      stat("Host", "Andromeda (M31)"),
    ],
    facts: [
      "Despite its elliptical shape, it contains young star clusters and dust.",
      "It is one of Andromeda's classic dwarf companions, alongside NGC 147.",
    ],
  },
  ic10: {
    id: "ic10",
    name: "IC 10",
    kind: "galaxy",
    tagline: "The Local Group's starburst dwarf",
    radiusKm: 2.365e16,
    color: "#cdd8ff",
    starPosition: { raDeg: 5.0723, decDeg: 59.3038, distancePc: 674_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.2 Mly"),
      stat("Type", "Dwarf irregular (starburst)"),
      stat("Diameter", "~5,000 ly"),
      stat("Constellation", "Cassiopeia"),
      stat("Special", "Only Local Group starburst"),
    ],
    facts: [
      "It is the only known starburst galaxy in the Local Group, forming stars at a furious rate for its size.",
      "It is rich in Wolf-Rayet stars and has a massive reservoir of neutral hydrogen.",
    ],
  },
  ic1613: {
    id: "ic1613",
    name: "IC 1613",
    kind: "galaxy",
    tagline: "A pristine dwarf in Cetus",
    radiusKm: 2.838e16,
    color: "#d3dcff",
    starPosition: { raDeg: 16.1991, decDeg: 2.1178, distancePc: 736_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2.4 Mly"),
      stat("Type", "Dwarf irregular"),
      stat("Diameter", "~6,000 ly"),
      stat("Constellation", "Cetus"),
      stat("Metallicity", "Very low"),
    ],
    facts: [
      "It is one of the metal-poor dwarf irregulars of the Local Group, with little dust.",
      "Its Cepheid variables helped calibrate the extragalactic distance scale.",
    ],
  },
  // Virgo Cluster core, positions from OpenNGC (NGC 4472, 4649, 4374, 4406).
  m49: {
    id: "m49",
    name: "M49",
    kind: "galaxy",
    tagline: "The brightest galaxy in the Virgo Cluster",
    radiusKm: 4.73e17,
    color: "#e2ddc9",
    starPosition: { raDeg: 187.4448, decDeg: 8.0005, distancePc: 16_500_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "~54 Mly (Virgo)"),
      stat("Type", "Supergiant elliptical (NGC 4472)"),
      stat("Diameter", "~160,000 ly"),
      stat("Constellation", "Virgo"),
      stat("Discovered", "Messier, 1771"),
    ],
    facts: [
      "It is the brightest member of the Virgo Cluster in optical light.",
      "It is dominated by old stars and rich globular clusters, with little cold gas.",
    ],
  },
  m60: {
    id: "m60",
    name: "M60",
    kind: "galaxy",
    tagline: "A giant elliptical with a heavyweight black hole",
    radiusKm: 3.79e17,
    color: "#e6e0cc",
    starPosition: { raDeg: 190.9166, decDeg: 11.5527, distancePc: 16_500_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "~54 Mly (Virgo)"),
      stat("Type", "Giant elliptical (NGC 4649)"),
      stat("Diameter", "~120,000 ly"),
      stat("Constellation", "Virgo"),
      stat("Black hole", "~4.5 billion Suns"),
    ],
    facts: [
      "It hosts one of the most massive black holes measured in a nearby galaxy.",
      "It is visually paired with the spiral NGC 4647, though they are far apart in space.",
    ],
  },
  m84: {
    id: "m84",
    name: "M84",
    kind: "galaxy",
    tagline: "A quiet giant in Markarian's Chain",
    radiusKm: 2.37e17,
    color: "#e4dccb",
    starPosition: { raDeg: 186.2656, decDeg: 12.887, distancePc: 16_500_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "~54 Mly (Virgo)"),
      stat("Type", "Lenticular/elliptical (NGC 4374)"),
      stat("Diameter", "~50,000 ly"),
      stat("Constellation", "Virgo"),
      stat("Group", "Markarian's Chain"),
    ],
    facts: [
      "It sits in Markarian's Chain, the striking arc of galaxies across Virgo.",
      "Its nucleus is a strong radio source powered by a central black hole.",
    ],
  },
  m86: {
    id: "m86",
    name: "M86",
    kind: "galaxy",
    tagline: "The galaxy plowing through the cluster",
    radiusKm: 4.73e17,
    color: "#e6dfcd",
    starPosition: { raDeg: 186.5489, decDeg: 12.9462, distancePc: 16_500_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "~54 Mly (Virgo)"),
      stat("Type", "Elliptical (NGC 4406)"),
      stat("Diameter", "~150,000 ly"),
      stat("Constellation", "Virgo"),
      stat("Motion", "Blueshifted"),
    ],
    facts: [
      "It is falling toward the cluster center, moving toward the Milky Way relative to the cluster.",
      "X-ray observations show a long tail of gas stripped from it by the intracluster medium.",
    ],
  },
  // M81 group and the Whirlpool, positions from OpenNGC (NGC 3031, 3034, 5194).
  m81: {
    id: "m81",
    name: "M81",
    kind: "galaxy",
    tagline: "Bode's grand-design spiral",
    radiusKm: 4.26e17,
    color: "#e4dcc4",
    starPosition: { raDeg: 148.8887, decDeg: 69.0653, distancePc: 3_770_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "12.3 Mly"),
      stat("Type", "Grand-design spiral (NGC 3031)"),
      stat("Diameter", "~90,000 ly"),
      stat("Constellation", "Ursa Major"),
      stat("Group", "M81 Group"),
    ],
    facts: [
      "It is one of the brightest galaxies in Earth's sky and a favorite for amateur telescopes.",
      "Gravitational tug-of-war with M82 and NGC 3077 has distorted all three.",
      "It was discovered by Johann Elert Bode in 1774.",
    ],
  },
  m82: {
    id: "m82",
    name: "M82",
    kind: "galaxy",
    tagline: "The Cigar Galaxy's superwind",
    radiusKm: 1.89e17,
    color: "#f0d8c8",
    starPosition: { raDeg: 148.9697, decDeg: 69.6794, distancePc: 3_680_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "12.0 Mly"),
      stat("Type", "Starburst (NGC 3034)"),
      stat("Diameter", "~40,000 ly"),
      stat("Constellation", "Ursa Major"),
      stat("Group", "M81 Group"),
    ],
    facts: [
      "It is seen edge-on, so its starburst and dust lanes read as a bright cigar.",
      "Its superwind of hot gas streams thousands of light-years into the intergalactic medium.",
      "Its close passage with M81 triggered the burst of star formation.",
    ],
  },
  m51: {
    id: "m51",
    name: "M51",
    kind: "galaxy",
    aliases: ["Whirlpool Galaxy", "NGC 5194"],
    tagline: "The Whirlpool Galaxy",
    radiusKm: 3.6e17,
    color: "#d6e0ff",
    starPosition: { raDeg: 202.2196, decDeg: 47.1952, distancePc: 7_050_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "23 Mly"),
      stat("Type", "Interacting spiral (NGC 5194)"),
      stat("Diameter", "~76,000 ly"),
      stat("Constellation", "Canes Venatici"),
      stat("Companion", "NGC 5195"),
    ],
    facts: [
      "It was the first object recognized as a spiral nebula, by Lord Rosse in 1845.",
      "Its interaction with the companion NGC 5195 has amplified its spiral arms.",
      "It is a classic target for observing star formation in spiral arms.",
    ],
  },
  ic342: {
    id: "ic342",
    name: "IC 342",
    kind: "galaxy",
    tagline: "The hidden galaxy",
    radiusKm: 2.37e17,
    color: "#e6d9c4",
    starPosition: { raDeg: 56.7021, decDeg: 68.0964, distancePc: 3_280_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "10.7 Mly"),
      stat("Type", "Intermediate spiral"),
      stat("Diameter", "~50,000 ly"),
      stat("Constellation", "Camelopardalis"),
      stat("Group", "IC 342/Maffei"),
    ],
    facts: [
      "It is one of the nearest large spirals, but dust in the Milky Way hides it from view.",
      "It anchors a nearby galaxy group that also includes Maffei 1 and 2.",
    ],
  },
  ngc253: {
    id: "ngc253",
    name: "Sculptor Galaxy",
    kind: "galaxy",
    aliases: ["NGC 253", "Silver Coin"],
    tagline: "A starburst seen edge-on",
    radiusKm: 4.26e17,
    color: "#e9dcc6",
    starPosition: { raDeg: 11.888, decDeg: -25.2882, distancePc: 3_500_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "11.4 Mly"),
      stat("Type", "Barred spiral/starburst (NGC 253)"),
      stat("Diameter", "~90,000 ly"),
      stat("Constellation", "Sculptor"),
      stat("Group", "Sculptor Group"),
    ],
    facts: [
      "It is the brightest member of the Sculptor Group and one of the closest starburst galaxies.",
      "Its dusty disc is forming stars rapidly, visible as bright knots along the plane.",
    ],
  },
  m101: {
    id: "m101",
    name: "M101",
    kind: "galaxy",
    aliases: ["Pinwheel Galaxy", "NGC 5457"],
    tagline: "The Pinwheel Galaxy",
    radiusKm: 8.0e17,
    color: "#d8e2ff",
    starPosition: { raDeg: 210.8022, decDeg: 54.3489, distancePc: 6_440_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "21 Mly"),
      stat("Type", "Face-on spiral (NGC 5457)"),
      stat("Diameter", "~170,000 ly"),
      stat("Constellation", "Ursa Major"),
      stat("Group", "M101 Group"),
    ],
    facts: [
      "It is a grand-design spiral seen almost face-on, nearly twice the Milky Way's width.",
      "Gravitational encounters with companions have made it lopsided.",
      "It hosts thousands of HII regions and several recent supernovae.",
    ],
  },
  m104: {
    id: "m104",
    name: "Sombrero Galaxy",
    kind: "galaxy",
    aliases: ["M104", "NGC 4594"],
    tagline: "The hat-shaped galaxy",
    radiusKm: 2.37e17,
    color: "#e8ddc8",
    starPosition: { raDeg: 189.9976, decDeg: -11.6231, distancePc: 9_550_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "31 Mly"),
      stat("Type", "Lenticular/spiral (M104, NGC 4594)"),
      stat("Diameter", "~50,000 ly"),
      stat("Constellation", "Virgo"),
      stat("Black hole", "~1 billion Suns"),
    ],
    facts: [
      "It is seen almost edge-on, so its bulge and dust lane look like a sombrero.",
      "It hosts a rich system of globular clusters and an active nucleus.",
    ],
  },
  m106: {
    id: "m106",
    name: "M106",
    kind: "galaxy",
    aliases: ["NGC 4258"],
    tagline: "The galaxy with a jet-powered heart",
    radiusKm: 5.68e17,
    color: "#d9e1ff",
    starPosition: { raDeg: 184.7396, decDeg: 47.304, distancePc: 7_300_000 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "23.8 Mly"),
      stat("Type", "Seyfert spiral (NGC 4258)"),
      stat("Diameter", "~120,000 ly"),
      stat("Constellation", "Canes Venatici"),
      stat("Group", "M106 Group"),
    ],
    facts: [
      "Its anomalous arms glow from jets launched by the active nucleus, not just starlight.",
      "Water masers around its black hole gave one of the most precise extragalactic distances.",
    ],
  },
  // Nebulae and clusters inside the Milky Way, positions from OpenNGC.
  ngc104: {
    id: "ngc104",
    name: "47 Tucanae",
    kind: "cluster",
    tagline: "The second-brightest globular cluster",
    radiusKm: 5.68e14,
    color: "#ffe6c0",
    starPosition: { raDeg: 6.0223, decDeg: -72.0814, distancePc: 4_446 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "14,500 ly"),
      stat("Type", "Globular cluster (NGC 104)"),
      stat("Diameter", "~120 ly"),
      stat("Constellation", "Tucana"),
      stat("Age", "~12 billion years"),
    ],
    facts: [
      "It is a dense ball of hundreds of thousands of ancient stars orbiting the Milky Way.",
      "It hosts a large population of millisecond pulsars in its core.",
    ],
  },
  rosetteNebula: {
    id: "rosetteNebula",
    name: "Rosette Nebula",
    kind: "nebula",
    tagline: "A stellar nursery shaped like a rose",
    radiusKm: 6.15e14,
    color: "#ff9fb0",
    starPosition: { raDeg: 97.7275, decDeg: 5.0492, distancePc: 1_594 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "5,200 ly"),
      stat("Type", "Emission nebula (NGC 2237)"),
      stat("Diameter", "~130 ly"),
      stat("Constellation", "Monoceros"),
      stat("Exciting cluster", "NGC 2244"),
    ],
    facts: [
      "The hot young cluster NGC 2244 at its center powers the glowing gas and sculpts the cavity.",
      "It is one of the closest large star-forming regions to Earth.",
    ],
  },
  omegaCentauri: {
    id: "omegaCentauri",
    name: "Omega Centauri",
    kind: "cluster",
    tagline: "The Milky Way's largest globular",
    radiusKm: 8.14e14,
    color: "#ffe2b8",
    starPosition: { raDeg: 201.6912, decDeg: -47.4769, distancePc: 5_240 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "17,090 ly"),
      stat("Type", "Globular cluster (NGC 5139)"),
      stat("Diameter", "~170 ly"),
      stat("Constellation", "Centaurus"),
      stat("Stars", "~10 million"),
    ],
    facts: [
      "It is the biggest and brightest globular cluster in the Milky Way.",
      "Its stars span a wide range of ages and chemistry, hinting that it may be the remnant core of a swallowed dwarf galaxy.",
    ],
  },
  m13: {
    id: "m13",
    name: "Hercules Cluster",
    kind: "cluster",
    tagline: "A swarm of a few hundred thousand suns",
    radiusKm: 6.81e14,
    color: "#ffe8c8",
    starPosition: { raDeg: 250.4232, decDeg: 36.4613, distancePc: 6_807 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "22,200 ly"),
      stat("Type", "Globular cluster (M13, NGC 6205)"),
      stat("Diameter", "~145 ly"),
      stat("Constellation", "Hercules"),
      stat("Stars", "~300,000"),
    ],
    facts: [
      "It is one of the finest globular clusters in the northern sky.",
      "The 1974 Arecibo message, humanity's first deliberate radio greeting, was aimed in its direction.",
    ],
  },
  veilNebula: {
    id: "veilNebula",
    name: "Veil Nebula",
    kind: "nebula",
    tagline: "The ghost of an ancient supernova",
    radiusKm: 5.2e14,
    color: "#9fe3d8",
    starPosition: { raDeg: 311.4924, decDeg: 30.5951, distancePc: 736 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2,400 ly"),
      stat("Type", "Supernova remnant (NGC 6960)"),
      stat("Diameter", "~110 ly"),
      stat("Constellation", "Cygnus"),
      stat("Explosion", "~10,000 years ago"),
    ],
    facts: [
      "The visible filaments are shock-heated gas from a star that exploded thousands of years ago.",
      "It is also called the Cygnus Loop, and its brightest arcs are the Witch's Broom and the Eastern Veil.",
    ],
  },
  northAmericaNebula: {
    id: "northAmericaNebula",
    name: "North America Nebula",
    kind: "nebula",
    tagline: "A continent drawn in glowing gas",
    radiusKm: 4.73e14,
    color: "#ff8f7a",
    starPosition: { raDeg: 314.8214, decDeg: 44.5288, distancePc: 794 },
    positionSource: "OpenNGC",
    stats: [
      stat("Distance", "2,590 ly"),
      stat("Type", "Emission nebula (NGC 7000)"),
      stat("Diameter", "~100 ly"),
      stat("Constellation", "Cygnus"),
      stat("Neighbor", "Pelican Nebula"),
    ],
    facts: [
      "Its dust lanes give it the shape of the North American continent, complete with a Gulf of Mexico.",
      "It and the Pelican Nebula are parts of one large star-forming complex.",
    ],
  },
};

/**
 * Compact batch for catalog objects: one row instead of a full literal.
 * Coordinates are OpenNGC (ICRS); distances are published values.
 */
interface CatalogExtra {
  id: CatalogExtraId;
  name: string;
  kind: BodyKind;
  tagline: string;
  radiusKm: number;
  color: string;
  raDeg: number;
  decDeg: number;
  distancePc: number;
  aliases?: string[];
  stats: [label: string, value: string][];
  facts: string[];
}

const CATALOG_EXTRAS: CatalogExtra[] = [
  {
    id: "ringNebula", name: "Ring Nebula", kind: "nebula",
    tagline: "A dying star's smoke ring", radiusKm: 6.15e12, color: "#a8e6c8",
    raDeg: 283.3959, decDeg: 33.0286, distancePc: 788, aliases: ["M57", "NGC 6720"],
    stats: [["Distance", "2,570 ly"], ["Type", "Planetary nebula"], ["Diameter", "~1.3 ly"], ["Constellation", "Lyra"], ["Central star", "White dwarf"]],
    facts: [
      "It is the expanding shell of a Sun-like star that shed its outer layers.",
      "The white dwarf at its center is the exposed core of that star.",
    ],
  },
  {
    id: "dumbbellNebula", name: "Dumbbell Nebula", kind: "nebula",
    tagline: "One of the brightest planetary nebulae", radiusKm: 6.15e12, color: "#9fd8ff",
    raDeg: 299.9016, decDeg: 22.721, distancePc: 417, aliases: ["M27", "NGC 6853"],
    stats: [["Distance", "1,360 ly"], ["Type", "Planetary nebula"], ["Diameter", "~1.3 ly"], ["Constellation", "Vulpecula"], ["Discovered", "1764"]],
    facts: [
      "Its bipolar lobes give it the dumbbell shape when seen from Earth.",
      "It was the first planetary nebula ever discovered, by Charles Messier.",
    ],
  },
  {
    id: "lagoonNebula", name: "Lagoon Nebula", kind: "nebula",
    tagline: "A giant nursery split by a dark lagoon", radiusKm: 5.2e14, color: "#ff9aa8",
    raDeg: 270.922, decDeg: -24.3802, distancePc: 1_257, aliases: ["M8", "NGC 6523"],
    stats: [["Distance", "4,100 ly"], ["Type", "Emission nebula"], ["Diameter", "~110 ly"], ["Constellation", "Sagittarius"], ["Cluster", "NGC 6530"]],
    facts: [
      "It is a naked-eye star-forming region in the direction of the galactic center.",
      "The dark 'lagoon' is a dust lane separating its glowing halves; the Hourglass Nebula sits inside.",
    ],
  },
  {
    id: "trifidNebula", name: "Trifid Nebula", kind: "nebula",
    tagline: "Three flavors of nebula in one", radiusKm: 1.89e14, color: "#ff9fb0",
    raDeg: 270.6755, decDeg: -22.9719, distancePc: 1_594, aliases: ["M20", "NGC 6514"],
    stats: [["Distance", "5,200 ly"], ["Type", "Emission + reflection nebula"], ["Diameter", "~40 ly"], ["Constellation", "Sagittarius"], ["Discovered", "Messier, 1764"]],
    facts: [
      "Dark dust lanes split it into three lobes, giving it its name.",
      "It combines a red emission core, a blue reflection region and dark obscuring dust.",
    ],
  },
  {
    id: "sunflowerGalaxy", name: "Sunflower Galaxy", kind: "galaxy",
    tagline: "A flocculent spiral in the hunt for star formation", radiusKm: 4.64e17, color: "#e6dfc9",
    raDeg: 198.9555, decDeg: 42.0293, distancePc: 8_280_000, aliases: ["M63", "NGC 5055"],
    stats: [["Distance", "27 Mly"], ["Type", "Flocculent spiral"], ["Diameter", "~98,000 ly"], ["Constellation", "Canes Venatici"], ["Group", "M51 Group"]],
    facts: [
      "Its many short spiral segments look like sunflower petals rather than long arms.",
      "It is a member of the M51 group and was catalogued by Messier in 1779.",
    ],
  },
  {
    id: "eagleNebula", name: "Eagle Nebula", kind: "nebula",
    tagline: "Home of the Pillars of Creation", radiusKm: 3.31e14, color: "#a8d8ff",
    raDeg: 274.7007, decDeg: -13.8072, distancePc: 1_748, aliases: ["M16", "NGC 6611"],
    stats: [["Distance", "5,700 ly"], ["Type", "Emission nebula + cluster"], ["Diameter", "~70 ly"], ["Constellation", "Serpens"], ["Famous for", "Pillars of Creation"]],
    facts: [
      "Hubble's 1995 image of its Pillars of Creation became one of astronomy's most famous photographs.",
      "The pillars are dense columns of gas being eroded by radiation from young massive stars.",
    ],
  },
  {
    id: "omegaNebula", name: "Omega Nebula", kind: "nebula",
    tagline: "The Swan among the Milky Way's star factories", radiusKm: 1.89e14, color: "#ff9f8a",
    raDeg: 275.1963, decDeg: -16.1715, distancePc: 1_686, aliases: ["M17", "Swan Nebula", "NGC 6618"],
    stats: [["Distance", "5,500 ly"], ["Type", "Emission nebula"], ["Diameter", "~40 ly"], ["Constellation", "Sagittarius"], ["Discovered", "1745"]],
    facts: [
      "It is one of the brightest and most massive star-forming regions in the Milky Way.",
      "Its bar-shaped core of glowing hydrogen gives it the nickname Swan Nebula.",
    ],
  },
  {
    id: "beehiveCluster", name: "Beehive Cluster", kind: "cluster",
    tagline: "The ancient hive in Cancer", radiusKm: 1.14e14, color: "#ffe8c8",
    raDeg: 130.0925, decDeg: 19.6721, distancePc: 177, aliases: ["M44", "Praesepe", "NGC 2632"],
    stats: [["Distance", "577 ly"], ["Type", "Open cluster"], ["Diameter", "~25 ly"], ["Constellation", "Cancer"], ["Age", "~600 million years"]],
    facts: [
      "It is visible to the naked eye as a misty patch and was known since antiquity.",
      "Its stars formed together, making it a natural laboratory for stellar evolution.",
    ],
  },
  {
    id: "wildDuckCluster", name: "Wild Duck Cluster", kind: "cluster",
    tagline: "A dense flock of stars in Scutum", radiusKm: 2.37e14, color: "#ffe4bc",
    raDeg: 282.775, decDeg: -6.27, distancePc: 1_901, aliases: ["M11", "NGC 6705"],
    stats: [["Distance", "6,200 ly"], ["Type", "Open cluster"], ["Diameter", "~50 ly"], ["Constellation", "Scutum"], ["Stars", "~2,900"]],
    facts: [
      "It is one of the densest, richest open clusters known.",
      "Its V-shaped star grouping reminded early observers of a flock of ducks.",
    ],
  },
  {
    id: "owlNebula", name: "Owl Nebula", kind: "nebula",
    tagline: "A planetary nebula with two glowing eyes", radiusKm: 8.5e12, color: "#9fe0d0",
    raDeg: 168.6988, decDeg: 55.019, distancePc: 622, aliases: ["M97", "NGC 3587"],
    stats: [["Distance", "2,030 ly"], ["Type", "Planetary nebula"], ["Diameter", "~1.8 ly"], ["Constellation", "Ursa Major"], ["Discovered", "1781"]],
    facts: [
      "Its two dark 'eyes' are holes in the glowing shell, giving it the owl look.",
      "Like other planetary nebulae, it is the shed envelope of a dying Sun-like star.",
    ],
  },
  {
    id: "cetusA", name: "Cetus A", kind: "galaxy",
    tagline: "A Seyfert galaxy with a blazing core", radiusKm: 2.55e17, color: "#e3ddc9",
    raDeg: 40.6696, decDeg: -0.0133, distancePc: 14_400_000, aliases: ["M77", "NGC 1068"],
    stats: [["Distance", "47 Mly"], ["Type", "Seyfert spiral"], ["Diameter", "~54,000 ly"], ["Constellation", "Cetus"], ["Discovered", "1780"]],
    facts: [
      "Its active nucleus is powered by a supermassive black hole and shines across the spectrum.",
      "It was among the first galaxies recognized as having an active core.",
    ],
  },
  {
    id: "flamingStarNebula", name: "Flaming Star Nebula", kind: "nebula",
    tagline: "A nebula lit by a runaway star", radiusKm: 2.37e13, color: "#ff9f7a",
    raDeg: 79.1228, decDeg: 34.3562, distancePc: 460, aliases: ["IC 405", "Caldwell 31"],
    stats: [["Distance", "1,500 ly"], ["Type", "Emission/reflection nebula"], ["Diameter", "~5 ly"], ["Constellation", "Auriga"], ["Illuminator", "AE Aurigae"]],
    facts: [
      "The hot runaway star AE Aurigae lights up the gas and gives it a flickering, flame-like look.",
      "The star is passing through the cloud at high speed, so the nebula's appearance changes over time.",
    ],
  },
  {
    id: "doubleClusterH", name: "Double Cluster h Persei", kind: "cluster",
    tagline: "Half of the famous Double Cluster", radiusKm: 6.62e13, color: "#ffe8c8",
    raDeg: 34.744, decDeg: 57.1173, distancePc: 2_300, aliases: ["NGC 869"],
    stats: [["Distance", "7,500 ly"], ["Type", "Open cluster"], ["Diameter", "~30 ly"], ["Constellation", "Perseus"], ["Age", "~13 million years"]],
    facts: [
      "It pairs with chi Persei as the Double Cluster, visible to the naked eye.",
      "Both clusters are young, born from the same star-forming region.",
    ],
  },
  {
    id: "doubleClusterChi", name: "Double Cluster chi Persei", kind: "cluster",
    tagline: "The second half of the Double Cluster", radiusKm: 6.62e13, color: "#ffe2bc",
    raDeg: 35.6337, decDeg: 57.1441, distancePc: 2_300, aliases: ["NGC 884"],
    stats: [["Distance", "7,500 ly"], ["Type", "Open cluster"], ["Diameter", "~30 ly"], ["Constellation", "Perseus"], ["Age", "~13 million years"]],
    facts: [
      "It sits alongside h Persei in one of the sky's finest binocular sights.",
      "Its stars are young and blue, formed together with its neighbor.",
    ],
  },
  {
    id: "m83", name: "Southern Pinwheel", kind: "galaxy",
    tagline: "A barred spiral full of supernovae", radiusKm: 5.58e17, color: "#d8e0ff",
    raDeg: 204.254, decDeg: -29.8654, distancePc: 4_600_000, aliases: ["M83", "NGC 5236"],
    stats: [["Distance", "15 Mly"], ["Type", "Barred spiral"], ["Diameter", "~118,000 ly"], ["Constellation", "Hydra"], ["Group", "Centaurus A/M83"]],
    facts: [
      "It is one of the closest and brightest barred spirals, sometimes called the Southern Pinwheel.",
      "It has hosted several observed supernovae in the past century.",
    ],
  },
  {
    id: "m5", name: "M5", kind: "cluster",
    tagline: "An ancient globular in Serpens", radiusKm: 7.57e14, color: "#ffe8c4",
    raDeg: 229.6406, decDeg: 2.0827, distancePc: 7_512, aliases: ["NGC 5904"],
    stats: [["Distance", "24,500 ly"], ["Type", "Globular cluster"], ["Diameter", "~160 ly"], ["Constellation", "Serpens"], ["Age", "~13 billion years"]],
    facts: [
      "It is one of the oldest and finest globular clusters, visible to the naked eye under dark skies.",
      "It contains hundreds of thousands of stars bound into a dense sphere.",
    ],
  },
  {
    id: "m22", name: "M22", kind: "cluster",
    tagline: "A bright globular toward the galactic bulge", radiusKm: 4.73e14, color: "#ffe6c0",
    raDeg: 279.1008, decDeg: -23.9034, distancePc: 3_189, aliases: ["NGC 6656"],
    stats: [["Distance", "10,400 ly"], ["Type", "Globular cluster"], ["Diameter", "~100 ly"], ["Constellation", "Sagittarius"], ["Discovered", "1665"]],
    facts: [
      "It is one of the brightest globular clusters in Earth's sky.",
      "It was among the first globular clusters ever discovered.",
    ],
  },
  {
    id: "m78", name: "M78", kind: "nebula",
    tagline: "The brightest reflection nebula", radiusKm: 3.79e13, color: "#9fb8ff",
    raDeg: 86.6909, decDeg: 0.0793, distancePc: 491, aliases: ["NGC 2068"],
    stats: [["Distance", "1,600 ly"], ["Type", "Reflection nebula"], ["Diameter", "~8 ly"], ["Constellation", "Orion"], ["Discovered", "1780"]],
    facts: [
      "It is the brightest reflection nebula in the sky, scattering the light of young stars in Orion.",
      "Its blue color comes from dust scattering starlight more efficiently at short wavelengths.",
    ],
  },
  {
    id: "m3", name: "M3", kind: "cluster",
    tagline: "Half a million suns in Canes Venatici", radiusKm: 8.51e14, color: "#ffe8c4",
    raDeg: 205.5468, decDeg: 28.3754, distancePc: 10_393, aliases: ["NGC 5272"],
    stats: [["Distance", "33,900 ly"], ["Type", "Globular cluster"], ["Diameter", "~180 ly"], ["Constellation", "Canes Venatici"], ["Stars", "~500,000"]],
    facts: [
      "It is one of the brightest globular clusters in the northern sky.",
      "Messier discovered it in 1764; it is a relic of the Milky Way's early assembly.",
    ],
  },
  {
    id: "m15", name: "M15", kind: "cluster",
    tagline: "A globular with a collapsed core", radiusKm: 8.32e14, color: "#ffe6c0",
    raDeg: 322.4933, decDeg: 12.1668, distancePc: 10_731, aliases: ["NGC 7078"],
    stats: [["Distance", "35,000 ly"], ["Type", "Globular cluster"], ["Diameter", "~175 ly"], ["Constellation", "Pegasus"], ["Core", "Very dense"]],
    facts: [
      "It has one of the densest cores of any Milky Way globular, possibly holding a central black hole.",
      "It contains a planetary nebula, rare inside a globular cluster.",
    ],
  },
  {
    id: "m35", name: "M35", kind: "cluster",
    tagline: "A bright open cluster in Gemini", radiusKm: 1.14e14, color: "#ffe4bc",
    raDeg: 92.2711, decDeg: 24.3386, distancePc: 858, aliases: ["NGC 2168"],
    stats: [["Distance", "2,800 ly"], ["Type", "Open cluster"], ["Diameter", "~24 ly"], ["Constellation", "Gemini"], ["Stars", "~400"]],
    facts: [
      "It is a large, bright open cluster visible to the naked eye from dark skies.",
      "The much more distant cluster NGC 2158 appears in the same telescopic field.",
    ],
  },
  {
    id: "m66", name: "M66", kind: "galaxy",
    tagline: "A member of the Leo Triplet", radiusKm: 4.45e17, color: "#e6dfc9",
    raDeg: 170.0623, decDeg: 12.9915, distancePc: 10_730_000, aliases: ["NGC 3627"],
    stats: [["Distance", "35 Mly"], ["Type", "Barred spiral"], ["Diameter", "~95,000 ly"], ["Constellation", "Leo"], ["Group", "Leo Triplet"]],
    facts: [
      "It forms the Leo Triplet with M65 and NGC 3628, all gravitationally interacting.",
      "Its distorted arms and strong star formation come from those encounters.",
    ],
  },
  {
    id: "m74", name: "M74", kind: "galaxy",
    tagline: "A textbook face-on spiral", radiusKm: 4.49e17, color: "#d8e2ff",
    raDeg: 24.174, decDeg: 15.7837, distancePc: 9_810_000, aliases: ["NGC 628"],
    stats: [["Distance", "32 Mly"], ["Type", "Grand-design spiral"], ["Diameter", "~95,000 ly"], ["Constellation", "Pisces"], ["Discovered", "1780"]],
    facts: [
      "It is seen almost perfectly face-on, making its two spiral arms textbook examples.",
      "It has a low surface brightness, so it is a challenge for visual observers.",
    ],
  },
  {
    id: "m4", name: "M4", kind: "cluster",
    tagline: "The closest bright globular", radiusKm: 3.31e14, color: "#ffe6c0",
    raDeg: 245.8975, decDeg: -26.5255, distancePc: 2_207, aliases: ["NGC 6121"],
    stats: [["Distance", "7,200 ly"], ["Type", "Globular cluster"], ["Diameter", "~70 ly"], ["Constellation", "Scorpius"], ["Neighbor", "Near Antares"]],
    facts: [
      "It is one of the closest globular clusters to the Sun, easy to resolve in small telescopes.",
      "It hosts millisecond pulsars and a planetary nebula.",
    ],
  },
  {
    id: "m6", name: "Butterfly Cluster", kind: "cluster",
    tagline: "A young cluster in Scorpius", radiusKm: 1.89e14, color: "#ffe4bc",
    raDeg: 265.0865, decDeg: -32.2542, distancePc: 491, aliases: ["M6", "NGC 6405"],
    stats: [["Distance", "1,600 ly"], ["Type", "Open cluster"], ["Diameter", "~40 ly"], ["Constellation", "Scorpius"], ["Age", "~100 million years"]],
    facts: [
      "Its stars form a shape early observers likened to a butterfly.",
      "It is young, dominated by hot blue stars, with some red giants too.",
    ],
  },
  {
    id: "m7", name: "Ptolemy Cluster", kind: "cluster",
    tagline: "A naked-eye swarm in Scorpius", radiusKm: 2.37e14, color: "#ffe8c8",
    raDeg: 268.4633, decDeg: -34.7928, distancePc: 307, aliases: ["M7", "NGC 6475"],
    stats: [["Distance", "1,000 ly"], ["Type", "Open cluster"], ["Diameter", "~50 ly"], ["Constellation", "Scorpius"], ["Known since", "Antiquity"]],
    facts: [
      "Ptolemy recorded it in the 2nd century, making it one of the oldest known clusters.",
      "It is a bright naked-eye patch toward the Milky Way's bulge.",
    ],
  },
  {
    id: "m65", name: "M65", kind: "galaxy",
    tagline: "The third member of the Leo Triplet", radiusKm: 4.26e17, color: "#e5dec9",
    raDeg: 169.733, decDeg: 13.0924, distancePc: 10_730_000, aliases: ["NGC 3623"],
    stats: [["Distance", "35 Mly"], ["Type", "Spiral"], ["Diameter", "~90,000 ly"], ["Constellation", "Leo"], ["Group", "Leo Triplet"]],
    facts: [
      "It shares its neighborhood with M66 and NGC 3628.",
      "Its warped disc shows the gravitational pull of its companions.",
    ],
  },
  {
    id: "m92", name: "M92", kind: "cluster",
    tagline: "Hercules' other great globular", radiusKm: 9.46e14, color: "#ffe8c4",
    raDeg: 259.2803, decDeg: 43.1365, distancePc: 8_185, aliases: ["NGC 6341"],
    stats: [["Distance", "26,700 ly"], ["Type", "Globular cluster"], ["Diameter", "~200 ly"], ["Constellation", "Hercules"], ["Age", "~13 billion years"]],
    facts: [
      "It is one of the oldest globular clusters, nearly as old as the Milky Way itself.",
      "It is often overshadowed by M13 but is equally fine in a telescope.",
    ],
  },
  {
    id: "m95", name: "M95", kind: "galaxy",
    tagline: "A barred spiral with a starburst ring", radiusKm: 2.84e17, color: "#e6dfc9",
    raDeg: 160.9904, decDeg: 11.7038, distancePc: 11_650_000, aliases: ["NGC 3351"],
    stats: [["Distance", "38 Mly"], ["Type", "Barred spiral"], ["Diameter", "~60,000 ly"], ["Constellation", "Leo"], ["Group", "Leo I Group"]],
    facts: [
      "Its bright inner ring is studded with star-forming regions.",
      "It belongs to the Leo I group of galaxies, along with M96 and M105.",
    ],
  },
  {
    id: "m96", name: "M96", kind: "galaxy",
    tagline: "The Leo group's grand spiral", radiusKm: 2.84e17, color: "#e4ddc8",
    raDeg: 161.6906, decDeg: 11.8199, distancePc: 11_650_000, aliases: ["NGC 3368"],
    stats: [["Distance", "38 Mly"], ["Type", "Spiral"], ["Diameter", "~70,000 ly"], ["Constellation", "Leo"], ["Group", "Leo I Group"]],
    facts: [
      "It is one of the brighter members of the Leo I group.",
      "Its asymmetric arms hint at gravitational interactions with its neighbors.",
    ],
  },
  {
    id: "m105", name: "M105", kind: "galaxy",
    tagline: "A smooth elliptical in Leo", radiusKm: 2.55e17, color: "#e8e1cd",
    raDeg: 161.9546, decDeg: 12.5816, distancePc: 11_650_000, aliases: ["NGC 3379"],
    stats: [["Distance", "38 Mly"], ["Type", "Elliptical"], ["Diameter", "~55,000 ly"], ["Constellation", "Leo"], ["Group", "Leo I Group"]],
    facts: [
      "It is a classic elliptical galaxy: smooth, old stars, little gas.",
      "It hosts a supermassive black hole measured by stellar motions.",
    ],
  },
  {
    id: "m10", name: "M10", kind: "cluster",
    tagline: "A nearby globular in Ophiuchus", radiusKm: 3.79e14, color: "#ffe7c2",
    raDeg: 254.2875, decDeg: -4.0993, distancePc: 4_385, aliases: ["NGC 6254"],
    stats: [["Distance", "14,300 ly"], ["Type", "Globular cluster"], ["Diameter", "~80 ly"], ["Constellation", "Ophiuchus"], ["Stars", "~100,000+"]],
    facts: [
      "It is one of the closer bright globular clusters to Earth.",
      "Its core is dense but not collapsed, making it a benchmark for cluster dynamics.",
    ],
  },
  {
    id: "m12", name: "M12", kind: "cluster",
    tagline: "A globular shedding its stars", radiusKm: 3.6e14, color: "#ffe4bc",
    raDeg: 251.8105, decDeg: -1.9478, distancePc: 4_813, aliases: ["NGC 6218"],
    stats: [["Distance", "15,700 ly"], ["Type", "Globular cluster"], ["Diameter", "~75 ly"], ["Constellation", "Ophiuchus"], ["Age", "~12 billion years"]],
    facts: [
      "It has a relatively low mass and is losing stars to the Milky Way's gravity.",
      "It lacks the dense central core seen in heavier globulars.",
    ],
  },
  {
    id: "m94", name: "M94", kind: "galaxy",
    tagline: "A spiral with a blazing inner ring", radiusKm: 2.37e17, color: "#e3dcc7",
    raDeg: 192.7211, decDeg: 41.1204, distancePc: 4_900_000, aliases: ["NGC 4736"],
    stats: [["Distance", "16 Mly"], ["Type", "Spiral"], ["Diameter", "~50,000 ly"], ["Constellation", "Canes Venatici"], ["Group", "M94 Group"]],
    facts: [
      "A bright ring of active star formation surrounds its core.",
      "It is a favorite for amateur observers because of its high surface brightness.",
    ],
  },
  {
    id: "m37", name: "M37", kind: "cluster",
    tagline: "A rich open cluster in Auriga", radiusKm: 1.14e14, color: "#ffe6c2",
    raDeg: 88.0765, decDeg: 32.553, distancePc: 1_380, aliases: ["NGC 2099"],
    stats: [["Distance", "4,500 ly"], ["Type", "Open cluster"], ["Diameter", "~25 ly"], ["Constellation", "Auriga"], ["Stars", "~500"]],
    facts: [
      "It is the richest of Auriga's three famous Messier open clusters.",
      "It contains several red giants among hundreds of stars.",
    ],
  },
  {
    id: "m56", name: "M56", kind: "cluster",
    tagline: "A compact globular in Lyra", radiusKm: 3.79e14, color: "#ffe8c6",
    raDeg: 289.148, decDeg: 30.1845, distancePc: 10_086, aliases: ["NGC 6779"],
    stats: [["Distance", "32,900 ly"], ["Type", "Globular cluster"], ["Diameter", "~85 ly"], ["Constellation", "Lyra"], ["Discovered", "1779"]],
    facts: [
      "It sits in the same constellation as the Ring Nebula, but far beyond it.",
      "It is approaching the Sun, unlike many outer-halo globulars.",
    ],
  },
  {
    id: "m76", name: "Little Dumbbell Nebula", kind: "nebula",
    tagline: "The faintest Messier object", radiusKm: 6.15e12, color: "#9fd8e8",
    raDeg: 25.582, decDeg: 51.5755, distancePc: 767, aliases: ["M76", "NGC 650/651"],
    stats: [["Distance", "2,500 ly"], ["Type", "Planetary nebula"], ["Diameter", "~1.3 ly"], ["Constellation", "Perseus"], ["Discoverer", "Méchain, 1780"]],
    facts: [
      "It is often called the faintest object in Messier's catalog.",
      "Its bipolar lobes give it the little dumbbell shape.",
    ],
  },
  {
    id: "m108", name: "M108", kind: "galaxy",
    tagline: "A mottled edge-on spiral", radiusKm: 5.2e17, color: "#e5dfc9",
    raDeg: 167.879, decDeg: 55.6741, distancePc: 14_100_000, aliases: ["NGC 3556"],
    stats: [["Distance", "46 Mly"], ["Type", "Barred spiral"], ["Diameter", "~110,000 ly"], ["Constellation", "Ursa Major"], ["Group", "M109 Group"]],
    facts: [
      "Seen nearly edge-on, it shows dark dust lanes across a glowing disc.",
      "Messier catalogued it but never listed it; it was added later by others.",
    ],
  },
  {
    id: "m100", name: "M100", kind: "galaxy",
    tagline: "A grand-design spiral in Virgo", radiusKm: 4.26e17, color: "#d9e2ff",
    raDeg: 185.7285, decDeg: 15.8218, distancePc: 16_500_000, aliases: ["NGC 4321"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Grand-design spiral"], ["Diameter", "~90,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Virgo Cluster"]],
    facts: [
      "It is one of the brightest and most photogenic spirals in the Virgo Cluster.",
      "Its well-defined arms make it a classic target for studying spiral structure.",
    ],
  },
  {
    id: "m99", name: "M99", kind: "galaxy",
    tagline: "The Coma Pinwheel", radiusKm: 3.79e17, color: "#d8e2ff",
    raDeg: 184.7067, decDeg: 14.4165, distancePc: 16_500_000, aliases: ["NGC 4254", "Coma Pinwheel"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Spiral"], ["Diameter", "~80,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Virgo Cluster"]],
    facts: [
      "It has a lopsided, one-armed appearance from interactions with the cluster medium.",
      "It is receding from us fast enough to be a classic redshift example.",
    ],
  },
  {
    id: "m98", name: "M98", kind: "galaxy",
    tagline: "An edge-on spiral in Virgo", radiusKm: 3.07e17, color: "#e0e2ea",
    raDeg: 183.4512, decDeg: 14.9003, distancePc: 16_500_000, aliases: ["NGC 4192"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Spiral"], ["Diameter", "~65,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Virgo Cluster"]],
    facts: [
      "Seen nearly edge-on, its dust lanes cut across a thin disc.",
      "It is actually approaching us, unusual among Virgo galaxies.",
    ],
  },
  {
    id: "m109", name: "M109", kind: "galaxy",
    tagline: "A barred spiral near the Big Dipper",
    radiusKm: 3.79e17, color: "#e6dfc9",
    raDeg: 179.3999, decDeg: 53.3745, distancePc: 25_500_000, aliases: ["NGC 3992"],
    stats: [["Distance", "83 Mly"], ["Type", "Barred spiral"], ["Diameter", "~80,000 ly"], ["Constellation", "Ursa Major"], ["Group", "M109 Group"]],
    facts: [
      "It is the dominant galaxy of a small group near the Big Dipper's bowl.",
      "Its bar channels gas inward, feeding a modest active nucleus.",
    ],
  },
  {
    id: "ngc3077", name: "NGC 3077", kind: "galaxy",
    tagline: "The third member of the M81 trio",
    radiusKm: 1.42e17, color: "#dfe6ff",
    raDeg: 150.8295, decDeg: 68.7339, distancePc: 3_830_000, aliases: ["M81 group"],
    stats: [["Distance", "12.5 Mly"], ["Type", "Peculiar dwarf elliptical"], ["Diameter", "~30,000 ly"], ["Constellation", "Ursa Major"], ["Group", "M81 Group"]],
    facts: [
      "It is interacting with M81 and M82, sharing their gravitational tug-of-war.",
      "Its dusty core and young stars are unusual for an elliptical-looking galaxy.",
    ],
  },
  {
    id: "m58", name: "M58", kind: "galaxy",
    tagline: "A barred spiral in Virgo's bowl", radiusKm: 3.79e17, color: "#e4ddc8",
    raDeg: 189.4313, decDeg: 11.8182, distancePc: 16_500_000, aliases: ["NGC 4579"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Barred spiral"], ["Diameter", "~80,000 ly"], ["Constellation", "Virgo"], ["Group", "Virgo Cluster"]],
    facts: [
      "It is one of the brighter galaxies in the bowl of Virgo.",
      "Its active nucleus has been studied as a low-luminosity AGN.",
    ],
  },
  {
    id: "m85", name: "M85", kind: "galaxy",
    tagline: "A lenticular in the Virgo Cluster", radiusKm: 3.07e17, color: "#e6e0cd",
    raDeg: 186.3505, decDeg: 18.1915, distancePc: 16_500_000, aliases: ["NGC 4382"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Lenticular"], ["Diameter", "~65,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Virgo Cluster"]],
    facts: [
      "It is a lenticular: a disc of old stars with little gas or star formation.",
      "It is one of the brighter members of the cluster's northern part.",
    ],
  },
  {
    id: "m88", name: "M88", kind: "galaxy",
    tagline: "A many-armed spiral in Virgo", radiusKm: 4.26e17, color: "#d9e2ff",
    raDeg: 187.9965, decDeg: 14.4204, distancePc: 16_500_000, aliases: ["NGC 4501"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Spiral"], ["Diameter", "~90,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Virgo Cluster"]],
    facts: [
      "It has several loose, patchy spiral arms rather than two clean ones.",
      "It is seen at an inclination that shows both disc and nucleus.",
    ],
  },
  {
    id: "m61", name: "M61", kind: "galaxy",
    tagline: "A face-on spiral full of supernovae", radiusKm: 4.26e17, color: "#d8e2ff",
    raDeg: 185.4788, decDeg: 4.4736, distancePc: 16_500_000, aliases: ["NGC 4303"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Face-on spiral"], ["Diameter", "~90,000 ly"], ["Constellation", "Virgo"], ["Group", "Virgo Cluster"]],
    facts: [
      "It has hosted several observed supernovae, making it a favorite for transient hunters.",
      "Its face-on view shows bright star-forming knots along the arms.",
    ],
  },
  {
    id: "m80", name: "M80", kind: "cluster",
    tagline: "A dense swarm in Scorpius", radiusKm: 4.54e14, color: "#ffe8c4",
    raDeg: 244.2605, decDeg: -22.9751, distancePc: 10_000, aliases: ["NGC 6093"],
    stats: [["Distance", "32,600 ly"], ["Type", "Globular cluster"], ["Diameter", "~95 ly"], ["Constellation", "Scorpius"], ["Core", "Extremely dense"]],
    facts: [
      "It is one of the densest globular clusters in the Milky Way.",
      "It contains many millisecond pulsars and blue straggler stars.",
    ],
  },
  {
    id: "m30", name: "M30", kind: "cluster",
    tagline: "A collapsed-core globular in Capricornus", radiusKm: 4.35e14, color: "#ffe8c4",
    raDeg: 325.0917, decDeg: -23.1791, distancePc: 8_310, aliases: ["NGC 7099"],
    stats: [["Distance", "27,100 ly"], ["Type", "Globular cluster"], ["Diameter", "~90 ly"], ["Constellation", "Capricornus"], ["Core", "Collapsed"]],
    facts: [
      "Its core has collapsed into a very dense center, a sign of advanced dynamical evolution.",
      "It is racing through the Milky Way's halo on a retrograde orbit.",
    ],
  },
  {
    id: "m43", name: "M43", kind: "nebula",
    tagline: "The Orion Nebula's neighbor",
    radiusKm: 1.89e13, color: "#bcd4ff",
    raDeg: 83.8808, decDeg: -5.2675, distancePc: 399, aliases: ["De Mairan's Nebula", "NGC 1982"],
    stats: [["Distance", "1,300 ly"], ["Type", "Emission nebula"], ["Diameter", "~4 ly"], ["Constellation", "Orion"], ["Relation", "Part of the M42 complex"]],
    facts: [
      "It is physically part of the Orion Nebula complex, split from M42 by a dark dust lane.",
      "It was catalogued separately by Messier, though it is the same star-forming region.",
    ],
  },
  {
    id: "m59", name: "M59", kind: "galaxy",
    tagline: "A giant elliptical in Virgo", radiusKm: 3.31e17, color: "#e6e0cc",
    raDeg: 190.5093, decDeg: 11.647, distancePc: 16_500_000, aliases: ["NGC 4621"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Elliptical"], ["Diameter", "~70,000 ly"], ["Constellation", "Virgo"], ["Group", "Virgo Cluster"]],
    facts: [
      "It is a smooth elliptical dominated by old stars.",
      "It was one of the galaxies in Messier's original catalog of 1771.",
    ],
  },
  {
    id: "m89", name: "M89", kind: "galaxy",
    tagline: "A near-perfect sphere of stars",
    radiusKm: 3.07e17, color: "#e7e1ce",
    raDeg: 188.9159, decDeg: 12.5563, distancePc: 16_500_000, aliases: ["NGC 4552"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Elliptical"], ["Diameter", "~65,000 ly"], ["Constellation", "Virgo"], ["Group", "Virgo Cluster"]],
    facts: [
      "It is almost perfectly round, one of the roundest galaxies known.",
      "Its active nucleus and jet have been seen in radio and ultraviolet light.",
    ],
  },
  {
    id: "m90", name: "M90", kind: "galaxy",
    tagline: "A grand-design spiral in Virgo",
    radiusKm: 3.79e17, color: "#d9e2ff",
    raDeg: 189.2075, decDeg: 13.1629, distancePc: 16_500_000, aliases: ["NGC 4569"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Grand-design spiral"], ["Diameter", "~80,000 ly"], ["Constellation", "Virgo"], ["Group", "Virgo Cluster"]],
    facts: [
      "It is a rare grand-design spiral in the Virgo Cluster, with two clean arms.",
      "It is moving toward us, unusual for a cluster member.",
    ],
  },
  {
    id: "ic443", name: "Jellyfish Nebula", kind: "nebula",
    tagline: "A supernova remnant swimming in Gemini", radiusKm: 2.84e14, color: "#9fe0d8",
    raDeg: 94.1559, decDeg: 22.5317, distancePc: 1_533, aliases: ["IC 443", "Sharpless 248"],
    stats: [["Distance", "5,000 ly"], ["Type", "Supernova remnant"], ["Diameter", "~65 ly"], ["Constellation", "Gemini"], ["Age", "~30,000 years"]],
    facts: [
      "It is the expanding wreck of a star that exploded tens of thousands of years ago.",
      "Its shock waves are colliding with a dense molecular cloud, lighting up the gas.",
    ],
  },
  {
    id: "ic1396", name: "Elephant's Trunk Nebula", kind: "nebula",
    tagline: "A glowing cloud sculpted by young stars", radiusKm: 4.73e14, color: "#ff9f8a",
    raDeg: 324.7401, decDeg: 57.4891, distancePc: 736, aliases: ["IC 1396", "Sharpless 131"],
    stats: [["Distance", "2,400 ly"], ["Type", "Emission nebula + cluster"], ["Diameter", "~100 ly"], ["Constellation", "Cepheus"], ["Exciting star", "HD 206267"]],
    facts: [
      "It is a huge star-forming complex powered by a hot young cluster at its center.",
      "The Elephant's Trunk is a dark, dense pillar inside it where new stars are forming.",
    ],
  },
  {
    id: "ic1805", name: "Heart Nebula", kind: "nebula",
    tagline: "A star-forming heart in Cassiopeia", radiusKm: 9.46e14, color: "#ff9f9f",
    raDeg: 38.173, decDeg: 61.4569, distancePc: 2_300, aliases: ["IC 1805", "Sharpless 190"],
    stats: [["Distance", "7,500 ly"], ["Type", "Emission nebula + cluster"], ["Diameter", "~200 ly"], ["Constellation", "Cassiopeia"], ["Cluster", "Melotte 15"]],
    facts: [
      "Its glowing gas outlines a heart shape, powered by the young cluster Melotte 15.",
      "It and the Soul Nebula form a connected star-forming region.",
    ],
  },
  {
    id: "ic1848", name: "Soul Nebula", kind: "nebula",
    tagline: "The Heart's companion", radiusKm: 9.46e14, color: "#ff9fb0",
    raDeg: 42.7941, decDeg: 60.4025, distancePc: 2_300, aliases: ["IC 1848", "Sharpless 199", "Westerhout 5"],
    stats: [["Distance", "7,500 ly"], ["Type", "Emission nebula + cluster"], ["Diameter", "~200 ly"], ["Constellation", "Cassiopeia"], ["Companion", "Heart Nebula"]],
    facts: [
      "It is the other half of the Heart and Soul complex, with embedded young clusters.",
      "Dark dust lanes give it a shape some see as a baby or a soul.",
    ],
  },
  {
    id: "ic2602", name: "Southern Pleiades", kind: "cluster",
    tagline: "A bright southern open cluster", radiusKm: 1.42e14, color: "#ffe8c8",
    raDeg: 160.7395, decDeg: -64.3942, distancePc: 147, aliases: ["IC 2602", "Theta Carinae Cluster"],
    stats: [["Distance", "480 ly"], ["Type", "Open cluster"], ["Diameter", "~30 ly"], ["Constellation", "Carina"], ["Brightest member", "Theta Carinae"]],
    facts: [
      "It is a bright naked-eye cluster in the southern sky, visible as a fuzzy patch.",
      "Its brightest star, Theta Carinae, is a hot blue star driving a surrounding nebula.",
    ],
  },
  {
    id: "ngc891", name: "NGC 891", kind: "galaxy",
    tagline: "An edge-on twin of the Milky Way", radiusKm: 5.2e17, color: "#dfe4f2",
    raDeg: 35.6392, decDeg: 42.3491, distancePc: 9_200_000,
    stats: [["Distance", "30 Mly"], ["Type", "Edge-on spiral"], ["Diameter", "~110,000 ly"], ["Constellation", "Andromeda"], ["Special", "Prominent dust lane"]],
    facts: [
      "It looks much like the Milky Way would from outside, seen exactly edge-on.",
      "Its thin dark dust lane splits the disc in two.",
    ],
  },
  {
    id: "ngc1300", name: "NGC 1300", kind: "galaxy",
    tagline: "A textbook barred spiral", radiusKm: 5.2e17, color: "#d9e2ff",
    raDeg: 49.9212, decDeg: -19.4114, distancePc: 18_700_000,
    stats: [["Distance", "61 Mly"], ["Type", "Barred spiral"], ["Diameter", "~110,000 ly"], ["Constellation", "Eridanus"], ["Group", "Eridanus Cluster"]],
    facts: [
      "Its huge bar and symmetric arms make it a classic example of a barred spiral.",
      "The nucleus itself shows a small inner spiral in Hubble images.",
    ],
  },
  {
    id: "ngc4565", name: "Needle Galaxy", kind: "galaxy",
    tagline: "A thin slice of a spiral", radiusKm: 5.68e17, color: "#e2e2ea",
    raDeg: 189.0866, decDeg: 25.9877, distancePc: 12_300_000, aliases: ["NGC 4565"],
    stats: [["Distance", "40 Mly"], ["Type", "Edge-on spiral"], ["Diameter", "~120,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Coma I Group"]],
    facts: [
      "It is one of the finest edge-on spirals in the sky, with a bulge like a spindle.",
      "Its dust lane and warped disc are visible in small telescopes.",
    ],
  },
  {
    id: "ngc6543", name: "Cat's Eye Nebula", kind: "nebula",
    tagline: "A planetary nebula with nested shells", radiusKm: 3.79e12, color: "#9fe0d8",
    raDeg: 269.6391, decDeg: 66.6332, distancePc: 1_012, aliases: ["NGC 6543"],
    stats: [["Distance", "3,300 ly"], ["Type", "Planetary nebula"], ["Diameter", "~0.8 ly"], ["Constellation", "Draco"], ["Central star", "O-type, very hot"]],
    facts: [
      "Its complex concentric shells suggest repeated ejections from a dying star.",
      "It was the first planetary nebula whose spectrum was measured, by William Huggins in 1864.",
    ],
  },
  {
    id: "ngc7635", name: "Bubble Nebula", kind: "nebula",
    tagline: "A wind-blown bubble in Cassiopeia", radiusKm: 2.84e13, color: "#ff9faf",
    raDeg: 350.19, decDeg: 61.2124, distancePc: 2_177, aliases: ["NGC 7635"],
    stats: [["Distance", "7,100 ly"], ["Type", "Emission nebula"], ["Diameter", "~6 ly"], ["Constellation", "Cassiopeia"], ["Driver", "BD+60 2522"]],
    facts: [
      "A massive hot star's wind has blown a nearly spherical bubble into surrounding gas.",
      "The star is thousands of times more luminous than the Sun, driving the shell outward.",
    ],
  },
  {
    id: "m91", name: "M91", kind: "galaxy",
    tagline: "A barred spiral hiding in Virgo", radiusKm: 3.5e17, color: "#e4ddc8",
    raDeg: 188.8602, decDeg: 14.4963, distancePc: 16_500_000, aliases: ["NGC 4548"],
    stats: [["Distance", "~54 Mly (Virgo)"], ["Type", "Barred spiral"], ["Diameter", "~75,000 ly"], ["Constellation", "Coma Berenices"], ["Group", "Virgo Cluster"]],
    facts: [
      "Messier listed it but it was long misidentified, and its identity was only settled in the 1960s.",
      "It is a member of the Virgo Cluster with a prominent bar.",
    ],
  },
  {
    id: "m53", name: "M53", kind: "cluster",
    tagline: "A remote globular in Coma Berenices", radiusKm: 1.04e15, color: "#ffe8c6",
    raDeg: 198.2301, decDeg: 18.1691, distancePc: 17_800, aliases: ["NGC 5024"],
    stats: [["Distance", "58,000 ly"], ["Type", "Globular cluster"], ["Diameter", "~220 ly"], ["Constellation", "Coma Berenices"], ["Discovered", "Bode, 1775"]],
    facts: [
      "It is one of the more distant bright globular clusters, deep in the halo.",
      "It is rich in variable stars and old, metal-poor suns.",
    ],
  },
  {
    id: "m68", name: "M68", kind: "cluster",
    tagline: "A globular in Hydra", radiusKm: 5.2e14, color: "#ffe6c0",
    raDeg: 189.8667, decDeg: -26.743, distancePc: 10_300, aliases: ["NGC 4590"],
    stats: [["Distance", "33,600 ly"], ["Type", "Globular cluster"], ["Diameter", "~110 ly"], ["Constellation", "Hydra"], ["Discovered", "1780"]],
    facts: [
      "It is a loose, low-density globular compared with M53.",
      "It lies in the constellation Hydra, far from the Milky Way's plane.",
    ],
  },
  {
    id: "m46", name: "M46", kind: "cluster",
    tagline: "An open cluster with a planetary nebula in front",
    radiusKm: 1.42e14, color: "#ffe6c2",
    raDeg: 115.4451, decDeg: -14.81, distancePc: 1_500, aliases: ["NGC 2437"],
    stats: [["Distance", "4,900 ly"], ["Type", "Open cluster"], ["Diameter", "~30 ly"], ["Constellation", "Puppis"], ["Extra", "Planetary nebula NGC 2438"]],
    facts: [
      "A small planetary nebula, NGC 2438, appears inside it but is probably in the foreground.",
      "It is a rich cluster with hundreds of stars and some red giants.",
    ],
  },
  {
    id: "m47", name: "M47", kind: "cluster",
    tagline: "A bright naked-eye cluster in Puppis", radiusKm: 1.14e14, color: "#ffe4bc",
    raDeg: 114.1459, decDeg: -14.4826, distancePc: 490, aliases: ["NGC 2422"],
    stats: [["Distance", "1,600 ly"], ["Type", "Open cluster"], ["Diameter", "~25 ly"], ["Constellation", "Puppis"], ["Stars", "~50"]],
    facts: [
      "It is bright enough to spot with the naked eye under dark skies.",
      "It is a sparse, young cluster dominated by hot blue stars.",
    ],
  },
  {
    id: "m9", name: "M9", kind: "cluster",
    tagline: "A nearby globular toward the galactic center", radiusKm: 4.26e14, color: "#ffe8c4",
    raDeg: 257.7991, decDeg: -18.5163, distancePc: 7_910, aliases: ["NGC 6333"],
    stats: [["Distance", "25,800 ly"], ["Type", "Globular cluster"], ["Diameter", "~90 ly"], ["Constellation", "Ophiuchus"], ["Discovered", "Messier, 1764"]],
    facts: [
      "It is one of the nearer globular clusters, in the direction of the galactic center.",
      "Its stars are old and metal-poor, typical of the Milky Way's halo.",
    ],
  },
  {
    id: "m14", name: "M14", kind: "cluster",
    tagline: "A rich globular in Ophiuchus", radiusKm: 4.73e14, color: "#ffe6c0",
    raDeg: 264.4007, decDeg: -3.2459, distancePc: 9_290, aliases: ["NGC 6402"],
    stats: [["Distance", "30,300 ly"], ["Type", "Globular cluster"], ["Diameter", "~100 ly"], ["Constellation", "Ophiuchus"], ["Variables", "Many known"]],
    facts: [
      "It is one of the more massive globular clusters, with a dense core.",
      "It is unusually rich in variable stars, including many RR Lyrae.",
    ],
  },
  {
    id: "m19", name: "M19", kind: "cluster",
    tagline: "The noticeably flattened globular", radiusKm: 4.26e14, color: "#ffe8c6",
    raDeg: 255.657, decDeg: -26.2679, distancePc: 8_800, aliases: ["NGC 6273"],
    stats: [["Distance", "28,700 ly"], ["Type", "Globular cluster"], ["Diameter", "~90 ly"], ["Constellation", "Ophiuchus"], ["Shape", "Strongly oblate"]],
    facts: [
      "It is one of the most flattened globular clusters, likely due to its orbit near the galactic bulge.",
      "Its core is dense and it lies close to the galactic center direction.",
    ],
  },
  {
    id: "m21", name: "M21", kind: "cluster",
    tagline: "A young cluster in Sagittarius", radiusKm: 1.14e14, color: "#ffe4bc",
    raDeg: 271.056, decDeg: -22.4901, distancePc: 1_303, aliases: ["NGC 6531"],
    stats: [["Distance", "4,250 ly"], ["Type", "Open cluster"], ["Diameter", "~12 ly"], ["Constellation", "Sagittarius"], ["Age", "~5 million years"]],
    facts: [
      "It is a young, compact open cluster with hot blue stars.",
      "It sits in a rich Milky Way field in Sagittarius.",
    ],
  },
  {
    id: "m23", name: "M23", kind: "cluster",
    tagline: "A rich cluster in Sagittarius", radiusKm: 1.42e14, color: "#ffe6c2",
    raDeg: 269.2699, decDeg: -18.9853, distancePc: 659, aliases: ["NGC 6494"],
    stats: [["Distance", "2,150 ly"], ["Type", "Open cluster"], ["Diameter", "~15 ly"], ["Constellation", "Sagittarius"], ["Stars", "~150"]],
    facts: [
      "It is a loose, rich open cluster visible with binoculars.",
      "It contains a mix of blue stars and red giants.",
    ],
  },
  {
    id: "m28", name: "M28", kind: "cluster",
    tagline: "A globular near the galactic center", radiusKm: 4.26e14, color: "#ffe8c4",
    raDeg: 276.137, decDeg: -24.8698, distancePc: 5_465, aliases: ["NGC 6626"],
    stats: [["Distance", "17,800 ly"], ["Type", "Globular cluster"], ["Diameter", "~85 ly"], ["Constellation", "Sagittarius"], ["Special", "Millisecond pulsar"]],
    facts: [
      "It lies close to the galactic center direction, so it is dimmed by intervening dust.",
      "It contains a millisecond pulsar and other compact remnants.",
    ],
  },
  {
    id: "m69", name: "M69", kind: "cluster",
    tagline: "A compact globular in Sagittarius", radiusKm: 3.79e14, color: "#ffe6c0",
    raDeg: 277.8468, decDeg: -32.348, distancePc: 9_100, aliases: ["NGC 6637"],
    stats: [["Distance", "29,700 ly"], ["Type", "Globular cluster"], ["Diameter", "~80 ly"], ["Constellation", "Sagittarius"], ["Discovered", "Messier, 1780"]],
    facts: [
      "It is a dense, metal-rich globular unusually close to the galactic center.",
      "It was discovered by Messier on the same night as M70.",
    ],
  },
  {
    id: "m70", name: "M70", kind: "cluster",
    tagline: "A remote globular in Sagittarius", radiusKm: 3.79e14, color: "#ffe8c2",
    raDeg: 280.8027, decDeg: -32.2919, distancePc: 9_000, aliases: ["NGC 6681"],
    stats: [["Distance", "29,400 ly"], ["Type", "Globular cluster"], ["Diameter", "~80 ly"], ["Constellation", "Sagittarius"], ["Discovered", "Messier, 1780"]],
    facts: [
      "It sits near the galactic center, in a crowded part of the sky.",
      "Its core is dense, making it a target for black-hole searches.",
    ],
  },
  {
    id: "m26", name: "M26", kind: "cluster",
    tagline: "An open cluster in Scutum", radiusKm: 1.42e14, color: "#ffe6c2",
    raDeg: 281.3277, decDeg: -9.3836, distancePc: 1_534, aliases: ["NGC 6694"],
    stats: [["Distance", "5,000 ly"], ["Type", "Open cluster"], ["Diameter", "~15 ly"], ["Constellation", "Scutum"], ["Special", "Dark lane"]],
    facts: [
      "It lies in the rich Scutum star cloud of the Milky Way.",
      "A dark dust lane runs through the cluster's field.",
    ],
  },
  {
    id: "m54", name: "M54", kind: "cluster",
    tagline: "The heart of a cannibalized galaxy",
    radiusKm: 4.73e14, color: "#ffe8c6",
    raDeg: 283.7636, decDeg: -30.4785, distancePc: 26_800, aliases: ["NGC 6715"],
    stats: [["Distance", "87,400 ly"], ["Type", "Globular cluster"], ["Diameter", "~100 ly"], ["Constellation", "Sagittarius"], ["Origin", "Sagittarius Dwarf core"]],
    facts: [
      "It may be the nucleus of the Sagittarius Dwarf Spheroidal galaxy, which the Milky Way is consuming.",
      "Its distance makes it one of the most remote bright globulars.",
    ],
  },
  {
    id: "m34", name: "M34", kind: "cluster",
    tagline: "A bright open cluster in Perseus", radiusKm: 6.62e13, color: "#ffe8c6",
    raDeg: 40.5308, decDeg: 42.7461, distancePc: 460, aliases: ["NGC 1039"],
    stats: [["Distance", "1,500 ly"], ["Type", "Open cluster"], ["Diameter", "~14 ly"], ["Constellation", "Perseus"], ["Stars", "~100"]],
    facts: [
      "It is a large, bright cluster visible with binoculars.",
      "It contains several double stars and a mix of blue and orange members.",
    ],
  },
  {
    id: "m36", name: "M36", kind: "cluster",
    tagline: "A compact cluster in Auriga", radiusKm: 1.23e14, color: "#ffe6c2",
    raDeg: 84.0739, decDeg: 34.1408, distancePc: 1_257, aliases: ["NGC 1960"],
    stats: [["Distance", "4,100 ly"], ["Type", "Open cluster"], ["Diameter", "~25 ly"], ["Constellation", "Auriga"], ["Stars", "~60"]],
    facts: [
      "It is one of Auriga's three bright Messier clusters, with M37 and M38.",
      "It is young, around 25 million years old, with hot blue stars.",
    ],
  },
  {
    id: "m38", name: "M38", kind: "cluster",
    tagline: "The Starfish Cluster", radiusKm: 2.37e14, color: "#ffe4bc",
    raDeg: 82.177, decDeg: 35.8549, distancePc: 1_288, aliases: ["NGC 1912", "Starfish Cluster"],
    stats: [["Distance", "4,200 ly"], ["Type", "Open cluster"], ["Diameter", "~50 ly"], ["Constellation", "Auriga"], ["Age", "~220 million years"]],
    facts: [
      "Its cross-shaped pattern of bright stars gives it the Starfish nickname.",
      "It is older than its neighbor M36, with a yellow giant at its heart.",
    ],
  },
  {
    id: "m39", name: "M39", kind: "cluster",
    tagline: "A loose cluster in Cygnus", radiusKm: 9.46e13, color: "#ffe8c8",
    raDeg: 322.9513, decDeg: 48.4382, distancePc: 253, aliases: ["NGC 7092"],
    stats: [["Distance", "825 ly"], ["Type", "Open cluster"], ["Diameter", "~20 ly"], ["Constellation", "Cygnus"], ["Stars", "~30"]],
    facts: [
      "It is one of the nearest Messier open clusters, visible to the naked eye.",
      "It is loose and sparse, a young group drifting through the Milky Way's disc.",
    ],
  },
  {
    id: "m41", name: "M41", kind: "cluster",
    tagline: "A naked-eye cluster in Canis Major", radiusKm: 2.37e14, color: "#ffe6c4",
    raDeg: 101.4998, decDeg: -20.7542, distancePc: 705, aliases: ["NGC 2287"],
    stats: [["Distance", "2,300 ly"], ["Type", "Open cluster"], ["Diameter", "~50 ly"], ["Constellation", "Canis Major"], ["Stars", "~100"]],
    facts: [
      "It is visible to the naked eye as a fuzzy patch near Sirius.",
      "It is a few hundred million years old and contains several red giants.",
    ],
  },
  {
    id: "m2", name: "M2", kind: "cluster",
    tagline: "A giant globular in Aquarius", radiusKm: 8.23e14, color: "#ffe8c6",
    raDeg: 323.3625, decDeg: -0.8233, distancePc: 16_860, aliases: ["NGC 7089"],
    stats: [["Distance", "55,000 ly"], ["Type", "Globular cluster"], ["Diameter", "~175 ly"], ["Constellation", "Aquarius"], ["Stars", "~150,000"]],
    facts: [
      "It is one of the largest and richest globular clusters orbiting the Milky Way.",
      "Its stars are among the oldest known, around 12 billion years old.",
    ],
  },
  {
    id: "m55", name: "M55", kind: "cluster",
    tagline: "A sprawling globular in Sagittarius", radiusKm: 9.46e14, color: "#ffe6c0",
    raDeg: 295.0, decDeg: -30.9621, distancePc: 5_400, aliases: ["NGC 6809"],
    stats: [["Distance", "17,600 ly"], ["Type", "Globular cluster"], ["Diameter", "~190 ly"], ["Constellation", "Sagittarius"], ["Structure", "Loose core"]],
    facts: [
      "It is unusually loose for a globular, with a wide, non-collapsed core.",
      "It lies in a rich Milky Way field and is a fine binocular object.",
    ],
  },
  {
    id: "m67", name: "M67", kind: "cluster",
    tagline: "The oldest nearby open cluster", radiusKm: 9.46e13, color: "#ffe8c8",
    raDeg: 132.8339, decDeg: 11.8119, distancePc: 828, aliases: ["NGC 2682"],
    stats: [["Distance", "2,700 ly"], ["Type", "Open cluster"], ["Diameter", "~20 ly"], ["Constellation", "Cancer"], ["Age", "~4 billion years"]],
    facts: [
      "It is one of the oldest known open clusters, with hundreds of Sun-like stars.",
      "Its age makes it a benchmark for testing how stars like the Sun evolve.",
    ],
  },
  {
    id: "m71", name: "M71", kind: "cluster",
    tagline: "A globular that masqueraded as an open cluster",
    radiusKm: 2.55e14, color: "#ffe6c4",
    raDeg: 298.4421, decDeg: 18.7784, distancePc: 3_985, aliases: ["NGC 6838"],
    stats: [["Distance", "13,000 ly"], ["Type", "Globular cluster"], ["Diameter", "~55 ly"], ["Constellation", "Sagitta"], ["Dispute", "Classified as open until 1943"],
  ],
    facts: [
      "It was long classified as an open cluster before being confirmed as a globular in 1943.",
      "It is young and metal-rich by globular standards, hence the confusion.",
    ],
  },
  {
    id: "m107", name: "M107", kind: "cluster",
    tagline: "A dim globular in Ophiuchus", radiusKm: 3.79e14, color: "#ffe8c4",
    raDeg: 248.133, decDeg: -13.0536, distancePc: 6_400, aliases: ["NGC 6171"],
    stats: [["Distance", "20,900 ly"], ["Type", "Globular cluster"], ["Diameter", "~80 ly"], ["Constellation", "Ophiuchus"], ["Added", "Méchain 1782"]],
    facts: [
      "It is one of the closer globulars, though it appears dim because of dust and its loose core.",
      "It was the last Messier object added to the modern catalog, in 1947.",
    ],
  },
  {
    id: "m48", name: "M48", kind: "cluster",
    tagline: "A wide open cluster in Hydra", radiusKm: 1.32e14, color: "#ffe6c2",
    raDeg: 123.4299, decDeg: -5.7504, distancePc: 460, aliases: ["NGC 2548"],
    stats: [["Distance", "1,500 ly"], ["Type", "Open cluster"], ["Diameter", "~28 ly"], ["Constellation", "Hydra"], ["Stars", "~80"]],
    facts: [
      "It is a large, bright cluster, visible with binoculars.",
      "It lies in Hydra, unusually far from the Milky Way's plane for an open cluster.",
    ],
  },
  {
    id: "m50", name: "M50", kind: "cluster",
    tagline: "A rich cluster in Monoceros", radiusKm: 9.46e13, color: "#ffe8c6",
    raDeg: 105.6686, decDeg: -8.364, distancePc: 981, aliases: ["NGC 2323"],
    stats: [["Distance", "3,200 ly"], ["Type", "Open cluster"], ["Diameter", "~20 ly"], ["Constellation", "Monoceros"], ["Stars", "~200"]],
    facts: [
      "It is a dense open cluster with a distinctive heart-shaped core.",
      "It sits in the rich Monoceros star-forming region of the Milky Way.",
    ],
  },
  {
    id: "m52", name: "M52", kind: "cluster",
    tagline: "A compact cluster in Cassiopeia", radiusKm: 1.14e14, color: "#ffe4bc",
    raDeg: 351.2017, decDeg: 61.5932, distancePc: 1_533, aliases: ["NGC 7654"],
    stats: [["Distance", "5,000 ly"], ["Type", "Open cluster"], ["Diameter", "~25 ly"], ["Constellation", "Cassiopeia"], ["Stars", "~200"]],
    facts: [
      "It is a bright, compact cluster in the Cassiopeia Milky Way band.",
      "It is young, with a sprinkling of blue stars and a few red giants.",
    ],
  },
  {
    id: "m75", name: "M75", kind: "cluster",
    tagline: "One of the most remote Messier globulars",
    radiusKm: 5.68e14, color: "#ffe8c4",
    raDeg: 301.5202, decDeg: -21.9222, distancePc: 20_700, aliases: ["NGC 6864"],
    stats: [["Distance", "67,500 ly"], ["Type", "Globular cluster"], ["Diameter", "~120 ly"], ["Constellation", "Sagittarius"], ["Core", "Very dense"]],
    facts: [
      "It is among the most distant of Messier's globular clusters, deep in the halo.",
      "Its dense core and compact structure suggest it may be a remnant of a disrupted dwarf galaxy.",
    ],
  },
  {
    id: "m79", name: "M79", kind: "cluster",
    tagline: "A globular in the winter sky", radiusKm: 5.58e14, color: "#ffe6c0",
    raDeg: 81.0441, decDeg: -24.5242, distancePc: 12_900, aliases: ["NGC 1904"],
    stats: [["Distance", "42,000 ly"], ["Type", "Globular cluster"], ["Diameter", "~118 ly"], ["Constellation", "Lepus"], ["Origin", "Possibly captured"]],
    facts: [
      "It is oddly placed opposite the galactic center, hinting it came from a dwarf galaxy the Milky Way absorbed.",
      "It is visible in small telescopes as a fuzzy star in Lepus.",
    ],
  },
  {
    id: "blackEyeGalaxy", name: "Black Eye Galaxy", kind: "galaxy",
    tagline: "A galaxy with a dusty black eye", radiusKm: 2.55e17, color: "#e8dfc8",
    raDeg: 194.1818, decDeg: 21.683, distancePc: 5_210_000, aliases: ["M64", "NGC 4826"],
    stats: [["Distance", "17 Mly"], ["Type", "Spiral"], ["Diameter", "~54,000 ly"], ["Constellation", "Coma Berenices"], ["Special", "Counter-rotating gas"]],
    facts: [
      "A dark dust band crosses its bright core, giving it the black-eye look.",
      "Its inner and outer gas discs rotate in opposite directions, likely after a merger.",
    ],
  },
];

const PARENT_NAMES: Record<string, string> = {
  earth: "Earth",
  mars: "Mars",
  jupiter: "Jupiter",
  saturn: "Saturn",
  uranus: "Uranus",
  neptune: "Neptune",
  pluto: "Pluto",
};

// Generated moons are merged in: hand-written entries keep their curated
// content but gain the sourced orbital elements.
const REGISTRY: Record<string, BodyInfo> = { ...HAND_WRITTEN };
for (const moon of MOONS) {
  const parentName = PARENT_NAMES[moon.parent] ?? moon.parent;
  const existing = REGISTRY[moon.id];
  if (existing) {
    existing.moonElements = moon.elements;
    continue;
  }
  const siblings = MOONS.filter((candidate) => candidate.parent === moon.parent).length;
  const moonFactKeys: NonNullable<BodyInfo["factKeys"]> = [
    { key: "moon.fact.sibling", vars: { count: siblings, parent: parentName } },
    { key: "moon.fact.orbit" },
  ];
  if (moon.radiusKm === null) moonFactKeys.push({ key: "moon.fact.size" });
  REGISTRY[moon.id] = {
    id: moon.id,
    name: moon.name,
    kind: "moon",
    generated: true,
    tagline: `A named moon of ${parentName}`,
    taglineKey: "moon.tagline",
    taglineVars: { parent: parentName },
    factKeys: moonFactKeys,
    radiusKm: moon.radiusKm ?? 1,
    color: "#9aa4b5",
    parent: moon.parent as BodyId,
    moonElements: moon.elements,
    stats: [
      stat("Semi-major axis", `${Math.round(moon.elements.aKm).toLocaleString("en-US")} km`),
      stat("Orbit", `${moon.elements.periodDays.toFixed(3)} days`),
      stat("Eccentricity", moon.elements.e.toFixed(3)),
      stat("Inclination", `${moon.elements.iDeg.toFixed(1)}°`),
      stat("Radius", moon.radiusKm === null ? "Not measured" : `${moon.radiusKm.toLocaleString("en-US")} km`),
      stat("Parent", parentName),
    ],
    facts: [
      `One of ${siblings} named moons of ${parentName}.`,
      "Orbit computed from JPL mean elements.",
      ...(moon.radiusKm === null ? ["Its size has not been measured, so it is drawn as a small marker."] : []),
    ],
  };
}

for (const extra of CATALOG_EXTRAS) {
  REGISTRY[extra.id] = {
    id: extra.id,
    name: extra.name,
    kind: extra.kind,
    tagline: extra.tagline,
    radiusKm: extra.radiusKm,
    color: extra.color,
    starPosition: { raDeg: extra.raDeg, decDeg: extra.decDeg, distancePc: extra.distancePc },
    positionSource: "OpenNGC",
    aliases: extra.aliases,
    stats: extra.stats.map(([label, value]) => stat(label, value)),
    facts: extra.facts,
  };
}

// Every named HYG star is navigable, with its catalog distance and proper
// motion applied over simulated time.
for (const star of NAMED_STARS) {
  if (REGISTRY[star.id]) continue;
  REGISTRY[star.id] = {
    id: star.id,
    name: star.name,
    kind: "star",
    generated: true,
    tagline: "A named star in the solar neighborhood",
    taglineKey: "star.tagline",
    factKeys: [
      star.con
        ? { key: "star.fact.magnitudeIn", vars: { mag: star.mag.toFixed(2), constellation: star.con } }
        : { key: "star.fact.magnitude", vars: { mag: star.mag.toFixed(2) } },
      { key: "star.fact.motion" },
      { key: "star.fact.radius" },
    ],
    radiusKm: 695_700,
    color: "#dfe8ff",
    starPosition: {
      raDeg: star.raDeg,
      decDeg: star.decDeg,
      distancePc: star.distancePc,
      pmRaMasYr: star.pmRaMasYr,
      pmDecMasYr: star.pmDecMasYr,
    },
    stats: [
      stat("Distance", `${(star.distancePc * 3.26156).toFixed(2)} ly`),
      stat("Spectral type", star.spect || "Unknown"),
      stat("Apparent mag", star.mag.toFixed(2)),
      stat("B-V", star.ci.toFixed(2)),
      stat("Luminosity", `${star.lum.toExponential(2)} L☉`),
      stat("Constellation", star.con || "Unknown"),
    ],
    facts: [
      `It shines at magnitude ${star.mag.toFixed(2)}${star.con ? ` in ${star.con}` : ""}.`,
      "Its position and proper motion come from the HYG catalog, so it drifts across the sky as simulated time advances.",
      "Its radius is not modeled here; it is drawn at solar scale.",
    ],
  };
}

export const BODIES = REGISTRY as Record<BodyId, BodyInfo>;

export const BODY_GROUPS: { label: string; ids: BodyId[] }[] = [
  { label: "Star", ids: ["sun"] },
  {
    label: "Planets",
    ids: ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"],
  },
  { label: "Dwarf planet", ids: ["pluto"] },
  { label: "Comets", ids: ["halley", "encke"] },
  {
    label: "Nearest stars",
    ids: [
      "proxima", "alphaCentauriA", "alphaCentauriB", "barnardsStar", "wolf359",
      "lalande21185", "sirius", "procyon", "epsilonEridani", "cygni61A",
    ],
  },
  { label: "Named stars", ids: NAMED_STARS.map((star) => star.id as BodyId) },
  {
    label: "Deep sky",
    ids: [
      "milkyWay", "pleiades", "orionNebula", "crabNebula", "lmc", "smc",
      "sagittariusA", "andromeda", "m32", "m110", "triangulum", "ngc6822", "ngc147", "ngc185", "ic10", "ic1613", "ic342", "m81", "m82", "m51", "ngc253", "m104", "m106", "m49", "m60", "m84", "m86", "m87", "m101",
      "ngc104", "rosetteNebula", "omegaCentauri", "m13", "veilNebula", "northAmericaNebula",
      ...CATALOG_EXTRAS.map((extra) => extra.id),
    ],
  },
  ...Object.entries(PARENT_NAMES).map(([parent, name]) => ({
    label: `Moons of ${name}`,
    ids: MOONS.filter((moon) => moon.parent === parent).map((moon) => moon.id as BodyId),
  })),
];

export const KIND_LABELS: Record<BodyKind, string> = {
  star: "Star",
  planet: "Planet",
  dwarf: "Dwarf planet",
  moon: "Moon",
  comet: "Comet",
  galaxy: "Galaxy",
  blackhole: "Black hole",
  nebula: "Nebula",
  cluster: "Star cluster",
};

export function isBodyId(value: string): value is BodyId {
  return value in BODIES;
}
