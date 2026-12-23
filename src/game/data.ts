import {
  CoinSpawn,
  CoinTypeDef,
  CoinTypeId,
  DialogueNode,
  SavedProgress,
  SkinDef,
  UpgradeDef,
} from './types';

export const TOTAL_HIDDEN_COINS = 200;
export const ASCENT_DURATION_SEC = 10.0;
export const DIAMOND_ASCENT_DURATION_SEC = 4.5;
export const SUN_ASCENT_DURATION_SEC = 4.2;
export const MOON_ASCENT_DURATION_SEC = 4.5;
export const MARS_ASCENT_DURATION_SEC = 4.2;
export const GANYMEDE_ASCENT_DURATION_SEC = 4.6;
export const JUPITER_ASCENT_DURATION_SEC = 4.8;
export const CLOUD_CASTLE_Y = 180;
export const DIAMOND_SKY_Y = 268;
export const SUN_STAGE_Y = 360;
export const MOON_STAGE_Y = 460;
export const MARS_STAGE_Y = 580;
export const GANYMEDE_STAGE_Y = 710;
export const JUPITER_STAGE_Y = 850;
export const TALKING_COIN_POS = { x: 0, y: CLOUD_CASTLE_Y + 5.6, z: -72 };
export const SECRET_COIN_POS = { x: 0, y: CLOUD_CASTLE_Y + 5.2, z: -124 };
export const GUARDS_POS = { x: 0, y: DIAMOND_SKY_Y + 2.5, z: -55 };
export const COWARDLY_DIAMOND_POS = { x: 0, y: DIAMOND_SKY_Y + 5.2, z: -86 };
export const SUN_PORTAL_POS = { x: 30, y: DIAMOND_SKY_Y + 4.4, z: -86 };
export const CIRCLE_OF_LIGHT_POS = { x: -9, y: SUN_STAGE_Y + 4.2, z: -46 };
export const NICE_SUN_POS = { x: 0, y: SUN_STAGE_Y + 5.2, z: -50 };
export const SATELLITE_KING_POS = { x: 0, y: MOON_STAGE_Y + 4.8, z: -62 };
export const DUST_CHILD_POS = { x: 0, y: MARS_STAGE_Y, z: -14 };
export const GANYMEDE_CORE_POS = { x: 0, y: GANYMEDE_STAGE_Y + 2.6, z: -64 };
export const GOLD_CIRCLE_POS = { x: 0, y: JUPITER_STAGE_Y + 5.0, z: 12 };

export interface JupiterPlatformDef {
  x: number;
  yOffset: number;
  z: number;
  w: number;
  d: number;
  kind: 'main' | 'deck' | 'bridge' | 'island' | 'spire';
}

export const JUPITER_PLATFORMS: JupiterPlatformDef[] = [
  // Main landing deck where the Round Gold Circle waits
  { x: 0, yOffset: 0, z: 22, w: 54, d: 46, kind: 'main' },
  // Broad equatorial storm avenues branching everywhere
  { x: 0, yOffset: 0, z: -38, w: 30, d: 78, kind: 'bridge' },
  { x: -50, yOffset: 0, z: -22, w: 72, d: 22, kind: 'bridge' },
  { x: 52, yOffset: 0, z: -32, w: 74, d: 22, kind: 'bridge' },
  // West Storm Arch basin (Astro Mira hides behind huge pillar!)
  { x: -90, yOffset: 0, z: -30, w: 42, d: 46, kind: 'island' },
  // East Cyclone Deck (elevated +6m tier for Astro Nova!)
  { x: 96, yOffset: 6, z: -48, w: 42, d: 42, kind: 'deck' },
  // North-West Cloud Corridor & Elevated Ridge (Astro Kip +8m!)
  { x: -46, yOffset: 0, z: -86, w: 24, d: 68, kind: 'bridge' },
  { x: -78, yOffset: 8, z: -120, w: 38, d: 38, kind: 'deck' },
  // Central Great Red Spot swirling basin
  { x: 0, yOffset: 0, z: -98, w: 62, d: 48, kind: 'island' },
  // North-East Storm Spires Maze Deck (Astro Sol far NE!)
  { x: 50, yOffset: 0, z: -96, w: 24, d: 66, kind: 'bridge' },
  { x: 82, yOffset: 2, z: -132, w: 44, d: 40, kind: 'island' },
  // Connecting high north rim bridge
  { x: 0, yOffset: 4, z: -138, w: 86, d: 18, kind: 'bridge' },
  // Far North Great Red Spot Overlook Spire (Astro Vega +12m!)
  { x: 0, yOffset: 12, z: -154, w: 36, d: 28, kind: 'spire' },
  // South-West & South-East decoy storm pads to make searching tricky
  { x: -64, yOffset: 0, z: 36, w: 26, d: 26, kind: 'island' },
  { x: 64, yOffset: 0, z: 36, w: 26, d: 26, kind: 'island' },
];

export const JUPITER_BOUNCE_PADS: Array<{ x: number; yOffset: number; z: number }> = [
  { x: 74, yOffset: 0, z: -32 },   // Boosts to East Cyclone Deck (+6m)
  { x: -48, yOffset: 0, z: -110 }, // Boosts to NW Cloud Ridge (+8m)
  { x: -24, yOffset: 0, z: -120 }, // Boosts toward North Rim (+4m)
  { x: 24, yOffset: 0, z: -120 },  // Boosts toward North Rim (+4m)
  { x: 0, yOffset: 4, z: -138 },   // Boosts to Overlook Spire (+12m)
];

export const JUPITER_ASTRONAUTS: Array<{
  id: number;
  name: string;
  x: number;
  yOffset: number;
  z: number;
  suitColor: string;
  hint: string;
}> = [
  { id: 0, name: 'Astro Mira', x: -94, yOffset: 0, z: -38, suitColor: '#9AEBFF', hint: 'Behind the West Storm Pillar' },
  { id: 1, name: 'Astro Nova', x: 100, yOffset: 6, z: -56, suitColor: '#FFE08A', hint: 'East Cyclone Deck (+6m)' },
  { id: 2, name: 'Astro Kip', x: -84, yOffset: 8, z: -126, suitColor: '#B8FFCC', hint: 'NW Cloud Ridge (+8m)' },
  { id: 3, name: 'Astro Sol', x: 88, yOffset: 2, z: -140, suitColor: '#FFC49B', hint: 'Far NE Storm Spires' },
  { id: 4, name: 'Astro Vega', x: 0, yOffset: 12, z: -158, suitColor: '#E0C2FF', hint: 'Red Spot Spire (+12m)' },
];

export const JUPITER_EVIL_KEY_SPAWNS: Array<[number, number]> = [
  [-26, -18],
  [28, -22],
  [-62, -26],
  [66, -34],
  [-18, -90],
  [22, -98],
  [0, -134],
];

export const MARS_LOST_KIDS: Array<{ id: number; name: string; x: number; z: number; color: string }> = [
  { id: 0, name: 'Pebble', x: -28, z: -26, color: '#FFD29D' },
  { id: 1, name: 'Rusty', x: 30, z: -30, color: '#FFB38A' },
  { id: 2, name: 'Cinder', x: -22, z: -62, color: '#FFE1A8' },
  { id: 3, name: 'Breeze', x: 24, z: -60, color: '#FFC9B3' },
];

export const GANYMEDE_KEYS: Array<{ id: number; name: string; x: number; z: number; color: string }> = [
  { id: 0, name: 'Amber Key', x: -30, z: 2, color: '#FFD66B' },
  { id: 1, name: 'Cyan Key', x: 30, z: 2, color: '#7CEEFF' },
  { id: 2, name: 'Aurora Key', x: -26, z: 24, color: '#B59EFF' },
];

export const GANYMEDE_WALLS: Array<{ x: number; z: number; w: number; d: number; isGate?: boolean }> = [
  // Outer icy boundary walls (X: -40..+40, Z: -76..+32)
  { x: 0, z: -76, w: 82, d: 2.4 },
  { x: 0, z: 32, w: 82, d: 2.4 },
  { x: -40, z: -22, w: 2.4, d: 110 },
  { x: 40, z: -22, w: 2.4, d: 110 },

  // Locked Labyrinth Entrance Wall at z = -10 (center opening x: -5..+5 guarded by gate!)
  { x: -22.5, z: -10, w: 35, d: 2.2 },
  { x: 22.5, z: -10, w: 35, d: 2.2 },
  { x: 0, z: -10, w: 10.6, d: 2.0, isGate: true },

  // Tricky Outer Key Courtyard walls (NO JUMPING allowed!)
  { x: -16, z: 6, w: 2.2, d: 18 },
  { x: -28, z: 14, w: 16, d: 2.2 },
  { x: 16, z: 8, w: 2.2, d: 22 },
  { x: 28, z: -2, w: 12, d: 2.2 },
  { x: 0, z: 20, w: 26, d: 2.2 },
  { x: 24, z: 22, w: 2.2, d: 16 },

  // Tricky Inner Labyrinth walls behind the locked gate (z = -10..-76)
  { x: 0, z: -24, w: 28, d: 2.2 },
  { x: -24, z: -28, w: 2.2, d: 24 },
  { x: 24, z: -28, w: 2.2, d: 24 },
  { x: -12, z: -38, w: 18, d: 2.2 },
  { x: 12, z: -46, w: 18, d: 2.2 },
  { x: -20, z: -56, w: 22, d: 2.2 },
  { x: 20, z: -56, w: 18, d: 2.2 },
  { x: 0, z: -52, w: 2.2, d: 16 },
];

export const SUN_MAZE_WALLS: Array<{ x: number; z: number; w: number; d: number }> = [
  { x: 0, z: -82, w: 74, d: 2.2 },
  { x: 0, z: 10, w: 74, d: 2.2 },
  { x: -36, z: -36, w: 2.2, d: 94 },
  { x: 36, z: -36, w: 2.2, d: 94 },
  { x: -14, z: -8, w: 22, d: 2.0 },
  { x: 18, z: -8, w: 16, d: 2.0 },
  { x: 0, z: -22, w: 24, d: 2.0 },
  { x: -22, z: -34, w: 2.0, d: 26 },
  { x: 22, z: -34, w: 2.0, d: 26 },
  { x: -12, z: -36, w: 16, d: 2.0 },
  { x: 14, z: -60, w: 22, d: 2.0 },
  { x: -14, z: -60, w: 22, d: 2.0 },
  { x: 0, z: -68, w: 2.0, d: 14 },
];

export const COIN_TYPES: CoinTypeDef[] = [
  {
    id: 'sun_gold',
    name: 'Sun Gold',
    total: 56,
    creditValue: 10,
    color: '#F5B73B',
    rimColor: '#FFF0B8',
    emissiveColor: '#8C5200',
    metalness: 0.94,
    roughness: 0.16,
    biomeHint: 'Sunlit beaches, rolling meadows, and main footpaths.',
  },
  {
    id: 'coral_sea',
    name: 'Coral Sea',
    total: 32,
    creditValue: 15,
    color: '#FF7FA0',
    rimColor: '#7CE8E0',
    emissiveColor: '#5B1A33',
    metalness: 0.85,
    roughness: 0.22,
    biomeHint: 'Turquoise lagoon, shallow reefs, and tidal sandbars.',
  },
  {
    id: 'moss_grove',
    name: 'Moss Grove',
    total: 28,
    creditValue: 15,
    color: '#34C77B',
    rimColor: '#C4F7C1',
    emissiveColor: '#0E4B2D',
    metalness: 0.82,
    roughness: 0.26,
    biomeHint: 'Ancient trees, grassy terraces, and woodland ridges.',
  },
  {
    id: 'ember_forge',
    name: 'Ember Forge',
    total: 24,
    creditValue: 20,
    color: '#FF6B35',
    rimColor: '#FFD166',
    emissiveColor: '#8A1C00',
    metalness: 0.9,
    roughness: 0.2,
    biomeHint: 'Crackling campfires, stone ruins, and cliffside braziers.',
  },
  {
    id: 'driftwood',
    name: 'Driftwood',
    total: 20,
    creditValue: 20,
    color: '#B8C4D0',
    rimColor: '#8E6F52',
    emissiveColor: '#1E2D3D',
    metalness: 0.88,
    roughness: 0.34,
    biomeHint: 'Wooden pier, shipwreck cove, and rolling barrel stacks.',
  },
  {
    id: 'crystal_prism',
    name: 'Crystal Prism',
    total: 16,
    creditValue: 30,
    color: '#8E7BFF',
    rimColor: '#88F4FF',
    emissiveColor: '#2D1C8C',
    metalness: 0.72,
    roughness: 0.1,
    biomeHint: 'High limestone arches, crystal outcrops, and cliff ledges.',
  },
  {
    id: 'gale_feather',
    name: 'Gale Feather',
    total: 16,
    creditValue: 30,
    color: '#D8F1FF',
    rimColor: '#56C2F6',
    emissiveColor: '#114E70',
    metalness: 0.96,
    roughness: 0.14,
    biomeHint: 'Floating stone spires and softbody jelly bounce trails.',
  },
  {
    id: 'solar_crown',
    name: 'Solar Crown',
    total: 8,
    creditValue: 60,
    color: '#FFE066',
    rimColor: '#FFFFFF',
    emissiveColor: '#B86E00',
    metalness: 0.98,
    roughness: 0.08,
    biomeHint: 'The eight highest secrets of Suncrest Island.',
  },
];

export const COIN_TYPE_MAP: Record<CoinTypeId, CoinTypeDef> = COIN_TYPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CoinTypeId, CoinTypeDef>
);

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'jump',
    name: 'Sky Boots',
    description: 'Higher jump impulse and an extra mid-air jump per level.',
    maxLevel: 3,
    costs: [40, 120, 260],
  },
  {
    id: 'dash',
    name: 'Wind Dash',
    description: 'Press Shift to burst forward with a gust of air.',
    maxLevel: 3,
    costs: [50, 130, 240],
  },
  {
    id: 'magnet',
    name: 'Mint Magnet',
    description: 'Widens the golden trail pull radius around nearby coins.',
    maxLevel: 3,
    costs: [45, 110, 220],
  },
  {
    id: 'speed',
    name: 'Stride Tonic',
    description: 'Increases top running speed and beach sprint momentum.',
    maxLevel: 3,
    costs: [35, 100, 200],
  },
  {
    id: 'glide',
    name: 'Cloud Canopy',
    description: 'Hold Space in mid-air to glide smoothly across gaps.',
    maxLevel: 2,
    costs: [75, 180],
  },
  {
    id: 'compass',
    name: 'Aura Pulse',
    description: 'Press Q to summon a taller sky beam on the nearest coin.',
    maxLevel: 3,
    costs: [30, 90, 190],
  },
];

export const SKINS: SkinDef[] = [
  {
    id: 'wayfarer',
    name: 'Wayfarer',
    description: 'Coastal teal tunic, cream scarf, and worn leather boots.',
    cost: 0,
    primaryColor: '#1E8A96',
    secondaryColor: '#F3E9D2',
    accentColor: '#E09F3E',
    skinColor: '#F2C6A0',
    metalness: 0.15,
    roughness: 0.68,
    accessory: 'scarf',
  },
  {
    id: 'coral_diver',
    name: 'Coral Diver',
    description: 'Pearlescent shell armor with sea-glass visor and copper fins.',
    cost: 120,
    primaryColor: '#F4F7F9',
    secondaryColor: '#2EC4B6',
    accentColor: '#FF7FA0',
    skinColor: '#E7B998',
    metalness: 0.55,
    roughness: 0.28,
    accessory: 'fins',
  },
  {
    id: 'moss_ranger',
    name: 'Moss Ranger',
    description: 'Deep pine cloak with leaf-shaped hood and brass clasp.',
    cost: 160,
    primaryColor: '#2C6E49',
    secondaryColor: '#D68C45',
    accentColor: '#B5E48C',
    skinColor: '#D7A47B',
    metalness: 0.1,
    roughness: 0.78,
    accessory: 'hood',
  },
  {
    id: 'ember_knight',
    name: 'Ember Knight',
    description: 'Forged obsidian plate with glowing furnace visor.',
    cost: 240,
    primaryColor: '#222630',
    secondaryColor: '#B83227',
    accentColor: '#FF9F1C',
    skinColor: '#C69C72',
    metalness: 0.85,
    roughness: 0.22,
    accessory: 'visor',
  },
  {
    id: 'gilded_monarch',
    name: 'Gilded Monarch',
    description: 'Brushed antique gold coat, indigo cape, and miniature crown.',
    cost: 340,
    primaryColor: '#E6B333',
    secondaryColor: '#263876',
    accentColor: '#FFF3B0',
    skinColor: '#F2C6A0',
    metalness: 0.92,
    roughness: 0.16,
    accessory: 'crown',
  },
  {
    id: 'cloud_weaver',
    name: 'Cloud Weaver',
    description: 'Iridescent sky-silver robes crowned by a floating halo.',
    cost: 420,
    primaryColor: '#EBF5FF',
    secondaryColor: '#76B5FF',
    accentColor: '#FFE8A3',
    skinColor: '#F5D0B5',
    metalness: 0.65,
    roughness: 0.18,
    accessory: 'halo',
  },
  {
    id: 'diamond_astronaut',
    name: 'Diamond Astronaut',
    description: 'Legendary oxygen-sealed astronaut shirt made of sparkling diamonds, gifted by the King of the Satellites.',
    cost: 0,
    primaryColor: '#E4FAFF',
    secondaryColor: '#76D7FF',
    accentColor: '#FFE066',
    skinColor: '#F2C6A0',
    metalness: 0.88,
    roughness: 0.08,
    accessory: 'astronaut',
  },
];

export const DEFAULT_PROGRESS: SavedProgress = {
  collectedIds: [],
  credits: 0,
  upgrades: {
    jump: 0,
    dash: 0,
    magnet: 0,
    speed: 0,
    glide: 0,
    compass: 0,
  },
  ownedSkins: ['wayfarer'],
  equippedSkin: 'wayfarer',
  muted: false,
  invertY: false,
  secretFound: false,
  hasSunMap: false,
  hasAstronautShirt: false,
  moonUnlocked: false,
  palaceUnlocked: false,
  guardsPassed: false,
  moonAwakened: false,
  villainsDefeatedIds: [],
  marsUnlocked: false,
  marsMonstersCleared: false,
  hasMarsMap: false,
  marsFoundKidIds: [],
  ganymedeUnlocked: false,
  ganymedeKeyIds: [],
  ganymedeGateOpen: false,
  ganymedeCompleted: false,
  hasLaunchGun: false,
  jupiterUnlocked: false,
  hasJupiterMap: false,
  jupiterFoundAstronautIds: [],
  jupiterEvilKeysDefeated: 0,
  jupiterCompleted: false,
  savedPhase: null,
  savedX: null,
  savedY: null,
  savedZ: null,
  savedYaw: null,
  playTimeSec: 0,
};

/**
 * Deterministic handcrafted layout of exactly 200 hidden coins
 * across Suncrest Island's beaches, lagoon, woods, ruins, cove, and floating spires.
 */
export const COIN_SPAWNS: CoinSpawn[] = (() => {
  const list: CoinSpawn[] = [];
  let id = 1;
  const add = (type: CoinTypeId, x: number, z: number, offsetY = 1.4, absY?: number) => {
    list.push({ id: id++, type, x, z, offsetY, absY });
  };

  // --- 56 Sun Gold (Beaches, spawn meadow, central trails, sunny rings) ---
  const sunCoords: Array<[number, number, number?]> = [
    // Welcoming trail from spawn beach northward
    [0, 32, 1.3], [3.5, 28, 1.3], [-3.5, 26, 1.3], [0, 21, 1.4],
    [7, 23, 1.3], [-8, 22, 1.3], [0, 36, 1.3], [4, 34, 1.3],
    [-4, 35, 1.3], [0, 17, 1.4], [5.5, 18, 1.4], [-5.5, 18, 1.4],
    // Golden south beach arc
    [14, 38, 1.3], [22, 34, 1.3], [29, 27, 1.3], [-14, 39, 1.3],
    [-23, 35, 1.3], [-31, 28, 1.3], [9, 36, 1.3], [18, 36, 1.3],
    [26, 31, 1.3], [-9, 37, 1.3], [-18, 37, 1.3], [-27, 32, 1.3],
    // Central sunlit meadow ring
    [10, 12, 1.5], [15, 4, 1.4], [12, -5, 1.4], [-10, 13, 1.5],
    [-16, 6, 1.4], [-13, -4, 1.4], [6, 9, 1.5], [11, 2, 1.5],
    [8, -7, 1.5], [-6, 9, 1.5], [-11, 2, 1.5], [-8, -7, 1.5],
    // East & West sunny ridges
    [24, 14, 1.4], [28, 2, 1.5], [-25, 12, 1.4], [-30, 0, 1.5],
    [20, 19, 1.4], [22, 7, 1.4], [21, -2, 1.4], [-20, 18, 1.4],
    [-22, 7, 1.4], [-20, -1, 1.4], [32, 20, 1.4], [-33, 15, 1.4],
    // North meadow overlook
    [0, -14, 1.6], [9, -18, 1.6], [-9, -18, 1.6], [18, -14, 1.5],
    [-18, -14, 1.5], [4, 4, 1.4], [-4, 4, 1.4], [0, -2, 1.5],
  ];
  sunCoords.forEach(([x, z, y]) => add('sun_gold', x, z, y ?? 1.4));

  // --- 32 Coral Sea (Lagoon, shallow reefs, tidal bars, outer ocean rings) ---
  const coralCoords: Array<[number, number, number?]> = [
    [38, 24], [44, 18], [47, 8], [43, -3], [38, -14], [49, 1], [53, 14], [35, 36],
    [25, 45], [11, 49], [-4, 51], [-19, 47], [-34, 40], [-44, 29], [-48, 15], [-46, -1],
    [41, 21], [46, 13], [45, 3], [41, -8], [44, -18], [52, 7], [56, 19], [31, 41],
    [18, 48], [3, 52], [-15, 52], [-27, 45], [-39, 36], [-47, 22], [-51, 7], [-43, -10],
  ];
  coralCoords.forEach(([x, z]) => add('coral_sea', x, z, 1.2, 1.35));

  // --- 28 Moss Grove (West & Northwest pine forest, mossy terraces) ---
  const mossCoords: Array<[number, number, number?]> = [
    [-22, -6, 1.6], [-28, -12, 1.6], [-33, -8, 1.6], [-24, -22, 1.6],
    [-32, -20, 1.7], [-36, -15, 1.6], [-19, -29, 1.6], [-26, -30, 1.8],
    [-13, -35, 1.6], [-20, -37, 1.6], [-38, -26, 1.5], [-14, -22, 1.6],
    [-29, 20, 1.5], [-37, 10, 1.5], [-25, -4, 1.6], [-31, -3, 1.6],
    [-36, -6, 1.6], [-21, -16, 1.6], [-27, -25, 1.7], [-34, -25, 1.6],
    [-40, -19, 1.5], [-16, -28, 1.6], [-23, -34, 1.7], [-31, -34, 1.6],
    [-17, -11, 1.6], [-29, 12, 1.5], [-35, 2, 1.5], [-40, 4, 1.5],
  ];
  mossCoords.forEach(([x, z, y]) => add('moss_grove', x, z, y ?? 1.6));

  // --- 24 Ember Forge (East volcanic stone ruins & campfire circles) ---
  const emberCoords: Array<[number, number, number?]> = [
    [22, -8, 1.7], [28, -14, 1.8], [33, -10, 1.6], [25, -24, 1.8],
    [31, -22, 1.8], [20, -31, 1.7], [13, -28, 1.7], [29, -32, 1.6],
    [18, -20, 1.7], [35, -18, 1.6], [6, -38, 1.8], [-4, -39, 1.8],
    [25, -10, 1.7], [30, -9, 1.6], [22, -16, 1.7], [28, -19, 1.8],
    [34, -14, 1.7], [23, -28, 1.8], [16, -24, 1.7], [15, -33, 1.7],
    [33, -27, 1.6], [11, -36, 1.7], [2, -39, 1.8], [8, -42, 1.8],
  ];
  emberCoords.forEach(([x, z, y]) => add('ember_forge', x, z, y ?? 1.7));

  // --- 20 Driftwood (Southwest wooden pier & shipwreck cove) ---
  add('driftwood', -10, 42, 1.3, 2.8);
  add('driftwood', -10, 46, 1.3, 2.8);
  add('driftwood', -10, 50, 1.3, 2.8);
  add('driftwood', -10, 54, 1.3, 2.8);
  add('driftwood', -10, 58, 1.3, 2.8);
  add('driftwood', -10, 62, 1.3, 2.8);
  add('driftwood', -10, 66, 1.3, 2.8);
  add('driftwood', -10, 69, 1.3, 3.0);
  add('driftwood', -39, 32, 1.5);
  add('driftwood', -43, 23, 1.6);
  add('driftwood', -36, 19, 1.5);
  add('driftwood', -41, 27, 1.8);
  add('driftwood', -35, 31, 1.5);
  add('driftwood', -44, 18, 1.5);
  add('driftwood', 32, 34, 1.5);
  add('driftwood', 40, 31, 1.5);
  add('driftwood', 36, 29, 1.5);
  add('driftwood', -7, 48, 1.3, 2.8);
  add('driftwood', -13, 56, 1.3, 2.8);
  add('driftwood', -7, 64, 1.3, 2.8);

  // --- 16 Crystal Prism (North crystal ridge & elevated ruin ledges) ---
  const crystalCoords: Array<[number, number]> = [
    [0, -28], [-6, -32], [6, -32], [0, -45], [-12, -46], [12, -46], [3, -53], [-4, -52],
    [-9, -39], [9, -39], [-16, -42], [16, -42], [-7, -49], [7, -49], [0, -56], [0, -34],
  ];
  crystalCoords.forEach(([x, z]) => add('crystal_prism', x, z, 2.0));

  // --- 16 Gale Feather (Floating stone spires & mid-air bounce arcs!) ---
  add('gale_feather', 0, 10, 0, 13.0);
  add('gale_feather', 9, 4, 0, 15.8);
  add('gale_feather', 16, -5, 0, 18.8);
  add('gale_feather', 11, -15, 0, 22.0);
  add('gale_feather', 0, -21, 0, 25.5);
  add('gale_feather', -11, -14, 0, 19.5);
  add('gale_feather', -16, -3, 0, 16.5);
  add('gale_feather', -9, 7, 0, 13.6);
  // Airborne arcs right above jelly bounce pads!
  add('gale_feather', 0, 14, 0, 18.0);
  add('gale_feather', 0, 14, 0, 26.0);
  add('gale_feather', 14, 24, 0, 14.0);
  add('gale_feather', 14, 24, 0, 22.5);
  add('gale_feather', 28, 12, 0, 17.5);
  add('gale_feather', 28, 12, 0, 26.0);
  add('gale_feather', -25, -14, 0, 18.0);
  add('gale_feather', -6, -50, 0, 24.0);

  // --- 8 Solar Crown (Eight iconic high secrets of Suncrest Island!) ---
  add('solar_crown', 0, -27, 0, 30.8);   // Top floating summit crown
  add('solar_crown', 34, 8, 0, 22.5);    // Top of the coastal lighthouse
  add('solar_crown', -29, -16, 0, 21.0); // High forest canopy spire
  add('solar_crown', 0, -59, 0, 18.5);   // North cliff archway apex
  add('solar_crown', 0, 14, 0, 32.5);    // Peak of central meadow 30m jelly bounce!
  add('solar_crown', 0, -21, 0, 46.0);   // Peak of upper spire 30m jelly bounce!
  add('solar_crown', -25, -14, 0, 32.0); // Peak of Moss Grove 30m jelly bounce!
  add('solar_crown', -10, 69, 0, 13.5);  // High sky leap above the pier end!

  return list;
})();

export const DIALOGUE_NODES: Record<string, DialogueNode> = {
  // --- Automatic <110m Encounter Sequence (both Sir Shivers and Player talk!) ---
  encounter_1: {
    id: 'encounter_1',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "WHAT DO YOU... WANT?",
    shiverIntensity: 0.58,
    autoNextNodeId: 'encounter_2',
    choices: [],
  },
  encounter_2: {
    id: 'encounter_2',
    speaker: 'player',
    speakerMood: 'calm',
    line: "...",
    shiverIntensity: 0.72,
    autoNextNodeId: 'encounter_3',
    choices: [],
  },
  encounter_3: {
    id: 'encounter_3',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "OH NO, the silent treatment! Look, I'm totally a fearless royal monarch! I'm just shivering because clouds under a heavenly gold sky are basically shiny air-conditioning! Wait—why did you fly 180 metres straight into my castle?!",
    shiverIntensity: 0.78,
    autoNextNodeId: 'encounter_4',
    choices: [],
  },
  encounter_4: {
    id: 'encounter_4',
    speaker: 'player',
    speakerMood: 'calm',
    line: "Where's the end?",
    shiverIntensity: 1.0,
    autoNextNodeId: 'encounter_5',
    choices: [],
  },
  encounter_5: {
    id: 'encounter_5',
    speaker: 'coin',
    speakerMood: 'panicked',
    line: "T-T-T-THE END?! *clinks violently like a royal maraca* Why on EARTH would you ask the King of All Coins THAT?! I failed geography! I'm literally a shiny golden pancake with a crown!!",
    shiverIntensity: 1.0,
    autoNextNodeId: 'encounter_6',
    choices: [],
  },
  encounter_6: {
    id: 'encounter_6',
    speaker: 'player',
    speakerMood: 'calm',
    line: "I searched the golden lighthouse. I found all 200.",
    shiverIntensity: 0.92,
    autoNextNodeId: 'encounter_7',
    choices: [],
  },
  encounter_7: {
    id: 'encounter_7',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "Y-YOU searched the solid-gold lighthouse?! And gathered all 200 of my royal subjects beneath that heavenly gold sky?! Look, I'm NOT trying to fight you—what do you want to say to your terrified King?",
    shiverIntensity: 0.82,
    choices: [
      { id: 'come_with_me', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'ask_end', label: "Where's the end?", nextNodeId: 'where_end', shiverSpike: 1.0 },
      { id: 'ask_scared', label: 'Are you scared?', nextNodeId: 'scared', shiverSpike: 0.88 },
      { id: 'ask_joke', label: 'Tell a joke.', nextNodeId: 'joke_time', shiverSpike: 0.4 },
    ],
  },

  // --- Interactive Branch Dialogue ---
  intro: {
    id: 'intro',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "WHOA—WHOA—WHOA! Hold your boots right there! You stand before Sir Shivers, King of All Coins! Look, I'm NOT shaking—that's just golden high-altitude jazz! Say something!",
    shiverIntensity: 0.55,
    choices: [
      { id: 'come_with_me', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'ask_end', label: "Where's the end?", nextNodeId: 'where_end', shiverSpike: 1.0 },
      { id: 'ask_scared', label: 'Are you scared?', nextNodeId: 'scared', shiverSpike: 0.88 },
      { id: 'ask_joke', label: 'Tell a joke.', nextNodeId: 'joke_time', shiverSpike: 0.4 },
    ],
  },

  // --- "Come with me" Story Arc (NOT claiming Sir Shivers — leads to the Big Palace & Sky of Diamond!) ---
  come_with_me_1: {
    id: 'come_with_me_1',
    speaker: 'player',
    speakerMood: 'calm',
    line: "Come with me.",
    shiverIntensity: 0.82,
    autoNextNodeId: 'come_with_me_2',
    choices: [],
  },
  come_with_me_2: {
    id: 'come_with_me_2',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "WAIT... you're NOT asking to take me?! You're not reaching for a pocket or a vending machine?! *stops rattling for half a second* Oh thank the mint! Wait—if you didn't climb up under this heavenly gold sky to grab me...",
    shiverIntensity: 0.55,
    autoNextNodeId: 'come_with_me_3',
    choices: [],
  },
  come_with_me_3: {
    id: 'come_with_me_3',
    speaker: 'player',
    speakerMood: 'calm',
    line: "I searched the golden lighthouse. I know who you are.",
    shiverIntensity: 0.72,
    autoNextNodeId: 'come_with_me_4',
    choices: [],
  },
  come_with_me_4: {
    id: 'come_with_me_4',
    speaker: 'coin',
    speakerMood: 'flattered',
    line: "The... the lighthouse made of pure gleaming gold?! Yes! I built that beacon so every coin on the island could shine beneath this heavenly gold sky! I AM Sir Shivers—King of All Coins! Mostly cowardly, slightly glorious, 100% shiny!",
    shiverIntensity: 0.42,
    autoNextNodeId: 'come_with_me_5',
    choices: [],
  },
  come_with_me_5: {
    id: 'come_with_me_5',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "Listen carefully, traveler. Because you were brave enough to search the golden lighthouse—and polite enough NOT to stuff your King in a coin purse—I have ONE final secret. Beyond my throne lies my Big Palace.",
    shiverIntensity: 0.62,
    autoNextNodeId: 'final_question',
    choices: [],
  },
  palace_approach_1: {
    id: 'palace_approach_1',
    speaker: 'player',
    speakerMood: 'calm',
    line: "Your palace... it's right behind you.",
    shiverIntensity: 0.85,
    autoNextNodeId: 'palace_approach_2',
    choices: [],
  },
  palace_approach_2: {
    id: 'palace_approach_2',
    speaker: 'coin',
    speakerMood: 'panicked',
    line: "W-WHOA, STEP AWAY FROM MY BIG PALACE GATE!! *clangs loudly* How did you sneak right up to the golden doors?! Look, I'm the King of All Coins and I definitely did NOT forget to lock the Secret Coin in there—okay maybe I DID hide it inside!!",
    shiverIntensity: 0.92,
    autoNextNodeId: 'final_question',
    choices: [],
  },
  final_question: {
    id: 'final_question',
    speaker: 'coin',
    speakerMood: 'panicked',
    line: "I hid the Secret Coin deep inside my Big Palace. Whoever finds it rises beyond this golden heaven straight into the Sky of Diamond!! ...So here's the final question: are you really going into my palace?",
    shiverIntensity: 0.78,
    choices: [
      { id: 'enter_palace_yes', label: 'Let me in your palace.', nextNodeId: 'palace_unlocked', shiverSpike: 0.9, triggerUnlockPalace: true },
      { id: 'enter_palace_brave', label: 'Show me the Sky of Diamond.', nextNodeId: 'palace_unlocked', shiverSpike: 0.95, triggerUnlockPalace: true },
      { id: 'ask_joke_palace', label: 'Tell one more joke first.', nextNodeId: 'palace_joke', shiverSpike: 0.45 },
    ],
  },
  palace_joke: {
    id: 'palace_joke',
    speaker: 'coin',
    speakerMood: 'flattered',
    line: "A royal joke before you brave my Big Palace? Fine! Why did the diamond stop bragging to the gold coin? ...Because it realized I have a whole palace of *change*! *snort-clinks* Now then—the final question stands!",
    shiverIntensity: 0.45,
    choices: [
      { id: 'enter_palace_yes_2', label: 'Let me in your palace.', nextNodeId: 'palace_unlocked', shiverSpike: 0.9, triggerUnlockPalace: true },
      { id: 'enter_palace_brave_2', label: 'Take me to the Secret Coin.', nextNodeId: 'palace_unlocked', shiverSpike: 0.95, triggerUnlockPalace: true },
    ],
  },
  palace_unlocked: {
    id: 'palace_unlocked',
    speaker: 'coin',
    speakerMood: 'surrender',
    line: "B-BY ROYAL DECREE, the golden gates are OPEN!! *clangs nervously* My Big Palace stretches right behind my throne! Walk through the grand arch, find the gleaming Secret Coin at the far altar, and soar into the Sky of Diamond! (Don't forget to wave!)",
    shiverIntensity: 0.65,
    choices: [],
  },

  where_end: {
    id: 'where_end',
    speaker: 'coin',
    speakerMood: 'panicked',
    line: "T-T-T-THE END?! *clinks violently like a maraca* Stop saying those three words!! Did the dolphins leak the royal secret?! Wait... I'm the King of All Coins, my bevels are sweating, and I hid the real way onward inside my Big Palace!!",
    shiverIntensity: 1.0,
    choices: [
      { id: 'come_with_me_we', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'press_end', label: 'Tell me about the palace.', nextNodeId: 'final_question', shiverSpike: 0.92 },
      { id: 'ask_end_repeat', label: "Where's the end?", nextNodeId: 'where_end_panic', shiverSpike: 1.0 },
      { id: 'ask_crown', label: 'Nice crown.', nextNodeId: 'crown_joke', shiverSpike: 0.55 },
    ],
  },
  where_end_panic: {
    id: 'where_end_panic',
    speaker: 'coin',
    speakerMood: 'panicked',
    line: "STOP ASKING THAT, MY CROWN JUST FELL OFF MY INNER PEACE! *rattle-rattle-clang!* Okay, okay! The golden sky isn't the end! Beyond this heaven is the Sky of Diamond! I locked the Secret Coin inside my Big Palace because heights terrify me!!",
    shiverIntensity: 1.0,
    choices: [
      { id: 'come_with_me_wp', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'go_palace_wp', label: 'Let me in your palace.', nextNodeId: 'palace_unlocked', shiverSpike: 0.9, triggerUnlockPalace: true },
    ],
  },
  scared: {
    id: 'scared',
    speaker: 'coin',
    speakerMood: 'nervous',
    line: "Me?! The King of All Coins?! Scared?! HA! HA-HA! Please! I once stared down a seagull from my golden lighthouse for forty minutes... okay, technically it was a statue, and technically I rolled down the spiral stairs! This trembling is called 'royal metallic vibrate.'",
    shiverIntensity: 0.85,
    choices: [
      { id: 'come_with_me_sc', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'ask_end_2', label: "Where's the end?", nextNodeId: 'where_end', shiverSpike: 1.0 },
      { id: 'ask_joke_2', label: 'Tell a joke.', nextNodeId: 'joke_time', shiverSpike: 0.45 },
    ],
  },
  joke_time: {
    id: 'joke_time',
    speaker: 'coin',
    speakerMood: 'flattered',
    line: "A joke for the King's guest?! Oh boy! Why did the golden lighthouse win a prize? ...Because it was *outstanding* in its beam! *snort-clinks* Wait, another! Why don't royal coins tell secrets? Because people always flip on 'em! Keep your thumb away from me!",
    shiverIntensity: 0.42,
    choices: [
      { id: 'come_with_me_j', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'more_joke', label: 'Another one.', nextNodeId: 'joke_two', shiverSpike: 0.35 },
      { id: 'ask_end_j', label: "Where's the end?", nextNodeId: 'where_end', shiverSpike: 1.0 },
    ],
  },
  joke_two: {
    id: 'joke_two',
    speaker: 'coin',
    speakerMood: 'flattered',
    line: "My comedy reign is unstoppable! What's a king's favorite sky? ...Any sky with *golden* forecasts—though rumor says the Sky of Diamond is way shinier! I hid the Secret Coin inside my Big Palace right behind me so nobody steals the spotlight!",
    shiverIntensity: 0.6,
    choices: [
      { id: 'come_with_me_j2', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'go_palace_j2', label: 'Ask about the palace.', nextNodeId: 'final_question', shiverSpike: 0.8 },
    ],
  },
  crown_joke: {
    id: 'crown_joke',
    speaker: 'coin',
    speakerMood: 'flattered',
    line: "Why thank you! Authentic royal gold, forged from the same shine as my lighthouse under this heavenly sky! Truth is, I became King of All Coins because nobody else wanted to guard the Big Palace hallway when it gets breezy!",
    shiverIntensity: 0.5,
    choices: [
      { id: 'come_with_me_cr', label: 'Come with me.', nextNodeId: 'come_with_me_1', shiverSpike: 0.85 },
      { id: 'go_palace_cr', label: 'About your palace...', nextNodeId: 'final_question', shiverSpike: 0.8 },
    ],
  },

  // --- Palace of The Carbonated Crystals: Talkative Cowardly Crystal Guards ---
  guards_1: {
    id: 'guards_1',
    speaker: 'guard',
    speakerMood: 'boastful',
    line: "HALT!! NOBODY PASSES INTO THE PALACE OF THE CARBONATED CRYSTALS!! We are Fizz & Sparkle—the strongest, fizz-iest, most UNBEATABLE guards in the Sky of Diamond! Right, Sparkle?!",
    shiverIntensity: 0.35,
    autoNextNodeId: 'guards_2',
    choices: [],
  },
  guards_2: {
    id: 'guards_2',
    speaker: 'guard',
    speakerMood: 'nervous',
    line: "Oh TOTALLY, Fizz! Our crystal armor weighs three tons! *knees clink loudly like ice cubes* Unless... wait, you're not gonna poke us, are you? Because if you say the word 'secret' around Lord Fizz inside, we BOTH might faint!",
    shiverIntensity: 0.72,
    autoNextNodeId: 'guards_3',
    choices: [],
  },
  guards_3: {
    id: 'guards_3',
    speaker: 'player',
    speakerMood: 'calm',
    line: "Secret?",
    shiverIntensity: 0.9,
    autoNextNodeId: 'guards_4',
    choices: [],
  },
  guards_4: {
    id: 'guards_4',
    speaker: 'guard',
    speakerMood: 'panicked',
    line: "EEK!! HE SAID IT!! *fizz-rattle-clang!* Okay okay okay, we're way too strong to lose—we just have a dentist appointment AND a soda break! Step right in! Just definitely DO NOT check the glowing east secret room with the Portal of the Sun!! Wait—WHY DID I SAY THAT?!",
    shiverIntensity: 1.0,
    choices: [
      { id: 'guards_step_aside', label: 'Let us pass!', nextNodeId: 'guards_open', shiverSpike: 0.9, triggerOpenGuards: true },
      { id: 'guards_joke', label: 'Nice armor.', nextNodeId: 'guards_joke', shiverSpike: 0.5 },
    ],
  },
  guards_joke: {
    id: 'guards_joke',
    speaker: 'guard',
    speakerMood: 'flattered',
    line: "Aww, thanks! It's sparkling mineral water forged at 10,000 atmospheres! Wait—Sparkle, stop blabbing and let this terrifyingly polite traveler inside before we start fizzing out our helmets!!",
    shiverIntensity: 0.62,
    choices: [
      { id: 'guards_step_aside_2', label: 'Step aside, guards.', nextNodeId: 'guards_open', shiverSpike: 0.9, triggerOpenGuards: true },
    ],
  },
  guards_open: {
    id: 'guards_open',
    speaker: 'guard',
    speakerMood: 'surrender',
    line: "G-GATES CLEAR!! *scurries sideways* Walk straight ahead to meet Lord Fizz, the Cowardly Diamond! And remember—we totally did NOT tell you there's a Secret Room to the RIGHT of his hall leading to the Portal of the Sun!",
    shiverIntensity: 0.78,
    choices: [],
  },

  // --- Lord Fizz: The Cowardly Diamond inside Palace of The Carbonated Crystals ---
  diamond_intro: {
    id: 'diamond_intro',
    speaker: 'diamond',
    speakerMood: 'nervous',
    line: "*fizzes nervously* W-W-WHO LET YOU PAST MY ULTRA-STRONG GUARDS?! Oh wait, Fizz and Sparkle talked for twenty minutes again, didn't they?! I'm Lord Fizz—totally fearless ruler of The Carbonated Crystals! Definitely no secrets here!!",
    shiverIntensity: 0.58,
    choices: [
      { id: 'dia_secret', label: 'Tell me the secret.', nextNodeId: 'diamond_secret_1', shiverSpike: 1.0 },
      { id: 'dia_portal', label: 'Portal of the Sun?', nextNodeId: 'diamond_portal', shiverSpike: 0.95 },
      { id: 'dia_fizz', label: 'Why are you fizzing?', nextNodeId: 'diamond_fizz', shiverSpike: 0.45 },
    ],
  },
  diamond_secret_1: {
    id: 'diamond_secret_1',
    speaker: 'player',
    speakerMood: 'calm',
    line: "What's the secret in your palace?",
    shiverIntensity: 1.0,
    autoNextNodeId: 'diamond_secret_2',
    choices: [],
  },
  diamond_secret_2: {
    id: 'diamond_secret_2',
    speaker: 'diamond',
    speakerMood: 'panicked',
    line: "S-S-S-SECRET?! *explodes into sparkling soda bubbles and shakes wildly!* AAAAAAH! Why does everyone keep asking about SECRETS at my palace?! My facets are trembling! I have zero secret rooms!! Especially NOT through the glowing east wall to the right!!",
    shiverIntensity: 1.0,
    choices: [
      { id: 'dia_portal_2', label: 'Where is the Portal of the Sun?', nextNodeId: 'diamond_portal', shiverSpike: 1.0 },
      { id: 'dia_go_portal', label: 'Take me to the Secret Room!', nextNodeId: 'diamond_go_room', shiverSpike: 0.95, triggerEnterSunPortal: false },
    ],
  },
  diamond_fizz: {
    id: 'diamond_fizz',
    speaker: 'diamond',
    speakerMood: 'flattered',
    line: "Well EXCUSE me, these are premium carbonated crystal vibes! Pure luxury fizz! Wait—NO, don't shake me like a soda bottle! I swear I didn't hide the Portal of the Sun in the east secret room just because it's WAY too bright for me!!",
    shiverIntensity: 0.68,
    choices: [
      { id: 'dia_secret_f', label: 'Secret room?', nextNodeId: 'diamond_secret_1', shiverSpike: 1.0 },
      { id: 'dia_portal_f', label: 'Portal of the Sun?', nextNodeId: 'diamond_portal', shiverSpike: 0.95 },
    ],
  },
  diamond_portal: {
    id: 'diamond_portal',
    speaker: 'diamond',
    speakerMood: 'panicked',
    line: "FINE, FINE, MY BUBBLES SURRENDER!! *pops loudly* Here—take my Sun Labyrinth MAP so you don't get lost! Walk EAST to the glowing Secret Room and enter the Portal of the Sun! Inside you'll find the Nice Sun and The Circle Of Light—the Nice Sun can fly you straight to space and the Moon!",
    shiverIntensity: 0.92,
    choices: [
      { id: 'dia_enter_sun', label: 'Take Map & Enter Portal!', nextNodeId: undefined, triggerGrantMap: true, triggerEnterSunPortal: true },
      { id: 'dia_walk_myself', label: 'Take Map & Walk East', nextNodeId: 'diamond_go_room', shiverSpike: 0.5, triggerGrantMap: true },
    ],
  },
  diamond_go_room: {
    id: 'diamond_go_room',
    speaker: 'diamond',
    speakerMood: 'surrender',
    line: "The Sun Labyrinth Map is yours! Follow the sparkling golden bridge on the RIGHT (east) side of my palace! And look right over the low golden maze walls—you'll spot the Nice Sun shining in the middle!",
    shiverIntensity: 0.65,
    choices: [
      { id: 'dia_enter_sun_now', label: 'Jump to Portal of the Sun', nextNodeId: undefined, triggerGrantMap: true, triggerEnterSunPortal: true },
    ],
  },

  // --- The Circle Of Light inside the bright Sun Labyrinth ---
  light_intro: {
    id: 'light_intro',
    speaker: 'light',
    speakerMood: 'childish',
    line: "HI HI HIIII!! YAY, A REAL VISITOR!! You made it through my super bright golden maze! Isn't it shiny?! I'm The Circle Of Light! Sir Shivers and Lord Fizz are total scaredy-cats, but I'm NOT scared of ANYTHING—wanna know the coolest secret ever?!",
    shiverIntensity: 0.0,
    choices: [
      { id: 'light_tell', label: 'Tell me!', nextNodeId: 'light_secret_1', shiverSpike: 0 },
      { id: 'light_brave', label: "You're really brave!", nextNodeId: 'light_brave', shiverSpike: 0 },
    ],
  },
  light_brave: {
    id: 'light_brave',
    speaker: 'light',
    speakerMood: 'childish',
    line: "HEHEHE YEAH! I only bounce and giggle and glow at 9,000 lumens! Even when the labyrinth gets super dizzy, I just spin around and shout 'WHEEE!' Ready to hear the biggest secret of the Sun Stage?!",
    shiverIntensity: 0.0,
    choices: [
      { id: 'light_tell_2', label: 'What is it?', nextNodeId: 'light_secret_1', shiverSpike: 0 },
    ],
  },
  light_secret_1: {
    id: 'light_secret_1',
    speaker: 'light',
    speakerMood: 'childish',
    line: "OOOH LISTEN!! Everybody thinks the Sun Stage is just blazing bright forever—NOPE! You can AWAKEN THE MOON right here!! When you wake it up, the whole labyrinth turns into starry silver moonlight! Wanna try it right now?!",
    shiverIntensity: 0.0,
    choices: [
      { id: 'awaken_moon_now', label: 'Awaken the Moon!', nextNodeId: 'light_moon_done', triggerAwakenMoon: true },
      { id: 'light_later', label: 'Maybe in a second.', nextNodeId: 'light_later', shiverSpike: 0 },
    ],
  },
  light_later: {
    id: 'light_later',
    speaker: 'light',
    speakerMood: 'childish',
    line: "Okay dokey!! I'll be bouncing right here humming sunshine songs! Whenever you're ready, press the Awaken the Moon button at the top—or come tap me again! WHEEE!",
    shiverIntensity: 0.0,
    choices: [],
  },
  light_moon_done: {
    id: 'light_moon_done',
    speaker: 'light',
    speakerMood: 'childish',
    line: "WHOAAA!! LOOK UP, LOOK UP!! You really awakened the Moon!! Stars everywhere, shiny silver light—we did it!! Now go talk to the Nice Sun right next to me and ask her how to reach the space of the Moon!",
    shiverIntensity: 0.0,
    choices: [],
  },

  // --- The Nice Sun in the heart of the Sun Labyrinth ---
  nice_sun_intro: {
    id: 'nice_sun_intro',
    speaker: 'nice_sun',
    speakerMood: 'warm',
    line: "Hello, bright traveler! I'm the Nice Sun. Your map brought you straight to the center of my labyrinth! How can I help you today?",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'ask_nice_sun_moon',
        label: 'Can you find where to reach the space to the moon? The moon was already awakened!',
        nextNodeId: 'nice_sun_ask',
      },
      { id: 'nice_sun_hi', label: 'This golden light is amazing!', nextNodeId: 'nice_sun_warm' },
    ],
  },
  nice_sun_warm: {
    id: 'nice_sun_warm',
    speaker: 'nice_sun',
    speakerMood: 'warm',
    line: "Aww, thank you! I lowered the maze walls so you can jump right up and enjoy the view anytime! Did you want to visit the awakened Moon up in space?",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'ask_nice_sun_moon_2',
        label: 'Can you find where to reach the space to the moon? The moon was already awakened!',
        nextNodeId: 'nice_sun_ask',
      },
    ],
  },
  nice_sun_ask: {
    id: 'nice_sun_ask',
    speaker: 'player',
    speakerMood: 'calm',
    line: "Can you find where to reach the space to the moon? The moon was already awakened!",
    shiverIntensity: 0.0,
    autoNextNodeId: 'nice_sun_reply',
    choices: [],
  },
  nice_sun_reply: {
    id: 'nice_sun_reply',
    speaker: 'nice_sun',
    speakerMood: 'warm',
    line: "Of course! Since the Moon is already awake, I can carry you straight through outer space to the Moon Stage! Just be careful—three sneaky villains took over the Satellite Palace! Come with me!",
    shiverIntensity: 0.0,
    choices: [
      { id: 'go_with_nice_sun', label: 'Come with the Nice Sun!', triggerTravelMoon: true },
      { id: 'sun_wait', label: 'Give me one second.', nextNodeId: 'nice_sun_wait' },
    ],
  },
  nice_sun_wait: {
    id: 'nice_sun_wait',
    speaker: 'nice_sun',
    speakerMood: 'warm',
    line: "No rush at all! Whenever you're ready to fly to the Moon, just come talk to me or tap the button up top!",
    shiverIntensity: 0.0,
    choices: [
      { id: 'go_with_nice_sun_2', label: 'Come with the Nice Sun!', triggerTravelMoon: true },
    ],
  },

  // --- King Of The Satellites on the Moon Stage (after defeating the 3 villains!) ---
  sat_king_1: {
    id: 'sat_king_1',
    speaker: 'player',
    speakerMood: 'calm',
    line: "What happened? Are you okay? Who are those villains that kicked you out?",
    shiverIntensity: 0.0,
    autoNextNodeId: 'sat_king_2',
    choices: [],
  },
  sat_king_2: {
    id: 'sat_king_2',
    speaker: 'satellite_king',
    speakerMood: 'royal',
    line: "Beep-boop... thank the stars you came! I am the King Of The Satellites! Those three cowardly enemies—Baron Static, Commander Wobble, and Major Glitch—snuck up here trying to steal my Satellite Palace and lock me out of my own moon!",
    shiverIntensity: 0.0,
    autoNextNodeId: 'sat_king_3',
    choices: [],
  },
  sat_king_3: {
    id: 'sat_king_3',
    speaker: 'satellite_king',
    speakerMood: 'flattered',
    line: "You chased every single one of them right off the moon! You saved my whole orbital kingdom—and there's something super important you need up here in deep space...",
    shiverIntensity: 0.0,
    autoNextNodeId: 'sat_king_4',
    choices: [],
  },
  sat_king_4: {
    id: 'sat_king_4',
    speaker: 'satellite_king',
    speakerMood: 'royal',
    line: "Here is your astronaut shirt, there is no oxygen out there! You can meet anytime if you want!",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'claim_diamond_shirt',
        label: 'Put on the Astronaut Shirt!',
        nextNodeId: 'sat_king_shivers_cameo',
        triggerGrantAstronautShirt: true,
      },
    ],
  },
  sat_king_shivers_cameo: {
    id: 'sat_king_shivers_cameo',
    speaker: 'coin',
    speakerMood: 'panicked',
    line: "WAIT—HOLD ON!! *radio crackles from way down in the clouds* DID THE KING OF THE SATELLITES JUST GIVE YOU THE ASTRONAUT SHIRT?! THAT LEGENDARY SHIRT IS MADE OF DIAMONDS!! I AM SHAKING SO HARD MY CROWN JUST ORBITED!!",
    shiverIntensity: 0.95,
    autoNextNodeId: 'sat_king_revisit',
    choices: [],
  },
  sat_king_revisit: {
    id: 'sat_king_revisit',
    speaker: 'satellite_king',
    speakerMood: 'royal',
    line: "Look how bright your Diamond Astronaut Shirt sparkles in space! You have a full oxygen supply now—and Mars is sending a signal! Some cowardly monsters are kicking a brave Dust Child, and their friends are lost across the craters. Remember my quote: 'Search every red crater where brave dust shines!' Ready to head to Mars?",
    shiverIntensity: 0.0,
    choices: [
      { id: 'sat_go_mars', label: 'Fly to Mars!', triggerTravelMars: true },
      { id: 'sat_stay_moon', label: 'Stay on Moon', nextNodeId: undefined },
    ],
  },

  // --- Mars Stage: Cowardly Monsters bullying the Brave Dust Child ---
  mars_bully_1: {
    id: 'mars_bully_1',
    speaker: 'mars_monster',
    speakerMood: 'bully',
    line: "HA HA HA!! Look at this tiny Dust Child! We kicked red dust everywhere and they STILL won't cry! Not a single coward here—wait, why are YOU walking straight at us?!",
    shiverIntensity: 0.25,
    choices: [
      {
        id: 'mars_shout_cowards',
        label: 'GET OUTA HERE, COWARDS',
        nextNodeId: 'mars_bully_shout',
        shiverSpike: 1.0,
      },
    ],
  },
  mars_bully_shout: {
    id: 'mars_bully_shout',
    speaker: 'player',
    speakerMood: 'brave',
    line: "GET OUTA HERE, COWARDS",
    shiverIntensity: 1.0,
    autoNextNodeId: 'mars_bully_flee',
    choices: [],
  },
  mars_bully_flee: {
    id: 'mars_bully_flee',
    speaker: 'mars_monster',
    speakerMood: 'panicked',
    line: "EEK!! AAAAAGH!! THEY YELLED AT US!! *stumbles backwards into a dust cloud* R-RUN AWAY, EVERYBODY! WE'RE TOO COWARDLY FOR THIS!!",
    shiverIntensity: 1.0,
    choices: [
      {
        id: 'mars_chase_off',
        label: 'Chase them off Mars!',
        nextNodeId: 'mars_child_1',
        triggerScareMarsMonsters: true,
      },
    ],
  },

  // --- Mars Stage: The Brave Dust Child & Digital Map ---
  mars_child_1: {
    id: 'mars_child_1',
    speaker: 'dust_child',
    speakerMood: 'brave',
    line: "Thank you for saving me, but you haven't saved us, my friends are lost!",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'mars_promise_find',
        label: "Don't worry, I'll find those guys",
        nextNodeId: 'mars_child_promise',
      },
    ],
  },
  mars_child_promise: {
    id: 'mars_child_promise',
    speaker: 'player',
    speakerMood: 'calm',
    line: "Don't worry, I'll find those guys.",
    shiverIntensity: 0.0,
    autoNextNodeId: 'mars_child_map',
    choices: [],
  },
  mars_child_map: {
    id: 'mars_child_map',
    speaker: 'dust_child',
    speakerMood: 'warm',
    line: "Those monsters were just cowards, I wasn't scared at all! Here—take this digital map to find the searched kids, just like the King of the Satellites said: \"Search every red crater where brave dust shines!\"",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'mars_take_digital_map',
        label: 'Take Digital Map & Search!',
        nextNodeId: undefined,
        triggerGrantMarsMap: true,
      },
    ],
  },
  mars_child_searching: {
    id: 'mars_child_searching',
    speaker: 'dust_child',
    speakerMood: 'brave',
    line: "Keep checking your digital map! Follow the glowing dots to find every lost kid across the red craters!",
    shiverIntensity: 0.0,
    choices: [],
  },
  mars_all_found: {
    id: 'mars_all_found',
    speaker: 'dust_child',
    speakerMood: 'warm',
    line: "YOU FOUND ALL OF US!! You really kept your promise! Wait—a frozen signal just opened on Ganymede! The pressure there squeezes the air out, so thank goodness the King of the Satellites gave you that Diamond Astronaut Shirt with a full oxygen supply! Ready for Ganymede?",
    shiverIntensity: 0.0,
    choices: [
      { id: 'mars_go_ganymede', label: 'Launch to Ganymede!', triggerTravelGanymede: true },
      { id: 'mars_stay_here', label: 'Stay on Mars', nextNodeId: undefined },
    ],
  },

  // --- Ganymede Inner Labyrinth Core (gives you the Launch Gun to Jupiter!) ---
  ganymede_core_win: {
    id: 'ganymede_core_win',
    speaker: 'ganymede_core',
    speakerMood: 'royal',
    line: "Incredible! Even under Ganymede's crushing pressure with no jumping allowed, your Diamond Astronaut Shirt kept your oxygen supply at 100%! Take this Launch Gun—fire it to launch straight to Jupiter, where evil keys are chasing down 5 missing astronauts!",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'claim_launch_gun',
        label: 'Take the Launch Gun!',
        nextNodeId: 'ganymede_core_gun_ready',
        triggerGrantLaunchGun: true,
      },
    ],
  },
  ganymede_core_gun_ready: {
    id: 'ganymede_core_gun_ready',
    speaker: 'ganymede_core',
    speakerMood: 'warm',
    line: "The Key-Blaster Launch Gun is locked and loaded! On Jupiter, evil keys will chase you—press F (or tap Shoot) to blast them away while finding the Round Gold Circle's 5 lost astronauts!",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'launch_to_jupiter',
        label: 'Launch to Jupiter!',
        triggerTravelJupiter: true,
      },
      {
        id: 'stay_ganymede',
        label: 'Stay on Ganymede',
        nextNodeId: undefined,
      },
    ],
  },

  // --- Jupiter Stage: The Round Gold Circle & 5 Missing Astronauts ---
  gold_circle_1: {
    id: 'gold_circle_1',
    speaker: 'gold_circle',
    speakerMood: 'nervous',
    line: "Oh thank goodness you launched here!! I am the Round Gold Circle—and my 5 astronauts are gone everywhere across Jupiter's tricky storms! I NEED to see all 5 of them again, and those evil keys keep chasing everyone away!",
    shiverIntensity: 0.35,
    autoNextNodeId: 'gold_circle_2',
    choices: [],
  },
  gold_circle_2: {
    id: 'gold_circle_2',
    speaker: 'gold_circle',
    speakerMood: 'warm',
    line: "Here—take my scrolling screen map! Drag or scroll it to inspect every floating cloud deck and find all 5 astronauts. Use your Launch Gun (F) to shoot the evil keys chasing you!",
    shiverIntensity: 0.0,
    choices: [
      {
        id: 'take_jupiter_map',
        label: 'Take Scrolling Map & Rescue Them!',
        nextNodeId: undefined,
        triggerGrantJupiterMap: true,
      },
    ],
  },
  gold_circle_searching: {
    id: 'gold_circle_searching',
    speaker: 'gold_circle',
    speakerMood: 'warm',
    line: "Pan and scroll your Jupiter map to check every corner—some astronauts are perched high on storm decks behind pillars! Keep blasting those evil keys with your gun!",
    shiverIntensity: 0.0,
    choices: [],
  },
  gold_circle_win: {
    id: 'gold_circle_win',
    speaker: 'gold_circle',
    speakerMood: 'royal',
    line: "MY 5 ASTRONAUTS ARE ALL SAFE!! You blasted those evil chasing keys right out of the clouds and searched every tricky corner of Jupiter! You are the greatest space explorer from Suncrest Island to Jupiter!!",
    shiverIntensity: 0.0,
    choices: [],
  },
};

export const FAR_BARKS = [
  "Halt! You approach Sir Shivers, King of All Coins—ruler of the heavenly gold sky!",
  "Oh sure, stroll across MY golden sky-bridge! Totally fearless up here! Ha ha ha!",
  "Did you search my golden lighthouse down below?! Pretty shiny, right?!",
  "Turn back! My Big Palace is strictly guarded by... well, mostly me shaking!",
  "Do you hear royal fanfare?! That's just my crown clattering nervously!",
];

export const CLOSE_COWARD_BARKS = [
  "W-WAIT, you crossed under 50 metres of the King of All Coins!! Stay back!!",
  "*rattle rattle clang* My royal rim is trembling! Why do you stare so calmly?!",
  "EEP! Did you find something inside my golden lighthouse?!",
  "Please don't ask 'where's the end?'—or about the Secret Coin in my Big Palace!!",
  "I swear the Sky of Diamond is totally overrated! Who likes sparkling crystals anyway?!",
  "My crown is slipping! Somebody open—NO, close!—the palace gates!!",
];
