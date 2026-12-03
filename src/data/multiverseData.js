export const START_YEAR = -6942; // 6942 BC
export const SPLIT_YEAR = 40; // 40 AD
export const END_YEAR = 2500; // 2500 AD

export const UNIVERSE_TOP = 833;
export const UNIVERSE_BOTTOM = 814;

// Ordered from top (#833) to bottom (#814)
export const UNIVERSES = Array.from(
  { length: UNIVERSE_TOP - UNIVERSE_BOTTOM + 1 },
  (_, index) => UNIVERSE_TOP - index
);

export const TIMELINE_TICKS = [
  { year: -6942, label: '6942 BC' },
  { year: -5000, label: '5000 BC' },
  { year: -3000, label: '3000 BC' },
  { year: -1000, label: '1000 BC' },
  { year: 40, label: '40 AD (Fracture)' },
  { year: 500, label: '500 AD' },
  { year: 1000, label: '1000 AD' },
  { year: 1500, label: '1500 AD' },
  { year: 2000, label: '2000 AD' },
  { year: 2500, label: '2500 AD' },
];

export const TIMELINE_EVENTS = [
  // Single Prime Timeline (6942 BC - 40 AD)
  {
    id: 'evt-6942bc',
    year: -6942,
    universe: null, // Prime timeline before split
    title: 'The First Resonance',
    description:
      'Anomalous chrono-particles settle across Earth, anchoring the single Prime Timeline at 6942 BC.',
    url: 'https://en.wikipedia.org/wiki/Multiverse',
  },
  {
    id: 'evt-4800bc',
    year: -4800,
    universe: null,
    title: 'Obsidian Monolith',
    description:
      'Early astronavigators align megalithic markers to track subtle temporal tides in the night sky.',
    url: 'https://en.wikipedia.org/wiki/Archaeoastronomy',
  },
  {
    id: 'evt-2600bc',
    year: -2600,
    universe: null,
    title: 'Bronze Chronometer',
    description:
      'A lost celestial mechanism predicts the approaching bifurcation millennia before it occurs.',
    url: 'https://en.wikipedia.org/wiki/Antikythera_mechanism',
  },
  {
    id: 'evt-800bc',
    year: -800,
    universe: null,
    title: 'Echoes of the Convergence',
    description:
      'Prophetic texts across three continents record identical visions of twenty diverging skies.',
    url: 'https://en.wikipedia.org/wiki/Many-worlds_interpretation',
  },
  {
    id: 'evt-40ad-split',
    year: 40,
    universe: null,
    title: 'The 40 AD Nexus Fracture',
    description:
      'Reality splinters into 20 parallel branches, creating Universe #833 through Universe #814.',
    url: 'https://en.wikipedia.org/wiki/Timeline_splitting',
  },

  // Branched Universes (#833 down to #814)
  {
    id: 'evt-833-1',
    year: 620,
    universe: 833,
    title: 'Aether Guild Founded',
    description: 'Alchemists harness upper-atmosphere lightning to power sky-ships.',
    url: 'https://en.wikipedia.org/wiki/Aether_(classical_element)',
  },
  {
    id: 'evt-833-2',
    year: 1984,
    universe: 833,
    title: 'Orbital Ring Completed',
    description: 'A continuous luminous ring encircles Earth in Universe #833.',
    url: 'https://en.wikipedia.org/wiki/Orbital_ring',
  },
  {
    id: 'evt-832-1',
    year: 910,
    universe: 832,
    title: 'Library of Starlight',
    description: 'Every known astronomical chart is etched onto sapphire plates.',
    url: 'https://en.wikipedia.org/wiki/Celestial_cartography',
  },
  {
    id: 'evt-831-1',
    year: 1450,
    universe: 831,
    title: 'Clockwork Renaissance',
    description: 'Mechanical logic engines spark an industrial era three centuries early.',
    url: 'https://en.wikipedia.org/wiki/Difference_engine',
  },
  {
    id: 'evt-830-1',
    year: 1120,
    universe: 830,
    title: 'Deep Ocean Citadels',
    description: 'Humanity constructs pressure-domed cities along mid-ocean ridges.',
    url: 'https://en.wikipedia.org/wiki/Ocean_colonization',
  },
  {
    id: 'evt-829-1',
    year: 1775,
    universe: 829,
    title: 'Solar Sail Armada',
    description: 'First crewed expedition reaches the Jovian moons via photon sails.',
    url: 'https://en.wikipedia.org/wiki/Solar_sail',
  },
  {
    id: 'evt-828-1',
    year: 840,
    universe: 828,
    title: 'The Quiet Century',
    description: 'Global radio-like aurora silences storms for a hundred years.',
    url: 'https://en.wikipedia.org/wiki/Aurora',
  },
  {
    id: 'evt-827-1',
    year: 2110,
    universe: 827,
    title: 'Lunar Mirror Array',
    description: 'Giant orbital mirrors turn lunar nights into perpetual twilight.',
    url: 'https://en.wikipedia.org/wiki/Colonization_of_the_Moon',
  },
  {
    id: 'evt-826-1',
    year: 530,
    universe: 826,
    title: 'Magnetic Compass Guild',
    description: 'Trans-polar trade routes unite both hemispheres early in history.',
    url: 'https://en.wikipedia.org/wiki/History_of_the_compass',
  },
  {
    id: 'evt-825-1',
    year: 1640,
    universe: 825,
    title: 'Prism Optics Breakthrough',
    description: 'Researchers detect faint light bleeding from Universe #824.',
    url: 'https://en.wikipedia.org/wiki/Quantum_entanglement',
  },
  {
    id: 'evt-824-1',
    year: 1969,
    universe: 824,
    title: 'Twin Moon Landing',
    description: 'Astronauts uncover an identical lander footprint from #825.',
    url: 'https://en.wikipedia.org/wiki/Apollo_11',
  },
  {
    id: 'evt-823-1',
    year: 1290,
    universe: 823,
    title: 'Geothermal Empire',
    description: 'Volcanic energy networks illuminate mountain metropolises.',
    url: 'https://en.wikipedia.org/wiki/Geothermal_energy',
  },
  {
    id: 'evt-822-1',
    year: 2045,
    universe: 822,
    title: 'Chrono-Beacon Activation',
    description: 'First bidirectional pulse transmitted back toward 40 AD.',
    url: 'https://en.wikipedia.org/wiki/Closed_timelike_curve',
  },
  {
    id: 'evt-821-1',
    year: 710,
    universe: 821,
    title: 'The Floating Archipelago',
    description: 'Magnetized mineral islands drift slowly above the Pacific.',
    url: 'https://en.wikipedia.org/wiki/Magnetic_levitation',
  },
  {
    id: 'evt-820-1',
    year: 1888,
    universe: 820,
    title: 'Zero-Point Telegraph',
    description: 'Instantaneous communications link continents without cables.',
    url: 'https://en.wikipedia.org/wiki/Zero-point_energy',
  },
  {
    id: 'evt-819-1',
    year: 1520,
    universe: 819,
    title: 'Star-Iron Metallurgy',
    description: 'A meteoric alloy enables mile-high atmospheric spires.',
    url: 'https://en.wikipedia.org/wiki/Meteoric_iron',
  },
  {
    id: 'evt-818-1',
    year: 2230,
    universe: 818,
    title: 'Martian Terraforming',
    description: 'Liquid rivers flow across Valles Marineris for the first time.',
    url: 'https://en.wikipedia.org/wiki/Terraforming_of_Mars',
  },
  {
    id: 'evt-817-1',
    year: 1015,
    universe: 817,
    title: 'Bioluminescent Forests',
    description: 'Engineered flora lights entire continents in electric lime hues.',
    url: 'https://en.wikipedia.org/wiki/Bioluminescence',
  },
  {
    id: 'evt-816-1',
    year: 1922,
    universe: 816,
    title: 'The Harmonic Accord',
    description: 'World nations merge under a single scientific council.',
    url: 'https://en.wikipedia.org/wiki/World_government',
  },
  {
    id: 'evt-815-1',
    year: 1380,
    universe: 815,
    title: 'Subterranean Sun',
    description: 'Fusion cores sustain vast cavern ecosystems beneath the crust.',
    url: 'https://en.wikipedia.org/wiki/Fusion_power',
  },
  {
    id: 'evt-814-1',
    year: 680,
    universe: 814,
    title: 'Edge of the Lattice',
    description: 'Astronomers notice star constellations subtly mirrored from #833.',
    url: 'https://en.wikipedia.org/wiki/Cosmology',
  },
  {
    id: 'evt-814-2',
    year: 2360,
    universe: 814,
    title: 'Inter-Universal Bridge',
    description: 'Universe #814 establishes stable contact with Universe #833.',
    url: 'https://en.wikipedia.org/wiki/Wormhole',
  },
];