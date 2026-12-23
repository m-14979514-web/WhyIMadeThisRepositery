export type CoinTypeId =
  | 'sun_gold'
  | 'coral_sea'
  | 'ember_forge'
  | 'moss_grove'
  | 'driftwood'
  | 'crystal_prism'
  | 'gale_feather'
  | 'solar_crown';

export type GamePhase =
  | 'title'
  | 'island'
  | 'ascending'
  | 'clouds'
  | 'diamond_ascending'
  | 'diamond'
  | 'sun_ascending'
  | 'sun_stage'
  | 'moon_ascending'
  | 'moon_stage'
  | 'mars_ascending'
  | 'mars_stage'
  | 'ganymede_ascending'
  | 'ganymede_stage'
  | 'jupiter_ascending'
  | 'jupiter_stage'
  | 'victory';

export interface CoinTypeDef {
  id: CoinTypeId;
  name: string;
  total: number;
  creditValue: number;
  color: string;
  rimColor: string;
  emissiveColor: string;
  metalness: number;
  roughness: number;
  biomeHint: string;
}

export interface CoinSpawn {
  id: number;
  type: CoinTypeId;
  x: number;
  z: number;
  offsetY: number;
  /** Optional explicit world Y if placed on a floating platform/pier/spire */
  absY?: number;
}

export interface UpgradeDef {
  id: 'jump' | 'dash' | 'magnet' | 'speed' | 'glide' | 'compass';
  name: string;
  description: string;
  maxLevel: number;
  costs: number[];
}

export interface SkinDef {
  id:
    | 'wayfarer'
    | 'ember_knight'
    | 'coral_diver'
    | 'gilded_monarch'
    | 'moss_ranger'
    | 'cloud_weaver'
    | 'diamond_astronaut';
  name: string;
  description: string;
  cost: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skinColor: string;
  metalness: number;
  roughness: number;
  accessory: 'scarf' | 'visor' | 'fins' | 'crown' | 'hood' | 'halo' | 'astronaut';
}

export type DialogueSpeaker =
  | 'coin'
  | 'player'
  | 'guard'
  | 'diamond'
  | 'light'
  | 'nice_sun'
  | 'satellite_king'
  | 'mars_monster'
  | 'dust_child'
  | 'ganymede_core'
  | 'gold_circle';

export interface DialogueChoice {
  id: string;
  label: string;
  nextNodeId?: string;
  shiverSpike?: number;
  triggerClaim?: boolean;
  triggerUnlockPalace?: boolean;
  triggerOpenGuards?: boolean;
  triggerGrantMap?: boolean;
  triggerEnterSunPortal?: boolean;
  triggerAwakenMoon?: boolean;
  triggerTravelMoon?: boolean;
  triggerGrantAstronautShirt?: boolean;
  triggerTravelMars?: boolean;
  triggerScareMarsMonsters?: boolean;
  triggerGrantMarsMap?: boolean;
  triggerTravelGanymede?: boolean;
  triggerGrantLaunchGun?: boolean;
  triggerTravelJupiter?: boolean;
  triggerGrantJupiterMap?: boolean;
}

export interface DialogueNode {
  id: string;
  speaker: DialogueSpeaker;
  speakerMood:
    | 'boastful'
    | 'nervous'
    | 'panicked'
    | 'flattered'
    | 'surrender'
    | 'calm'
    | 'childish'
    | 'warm'
    | 'royal'
    | 'brave'
    | 'bully';
  line: string;
  shiverIntensity: number; // 0..1
  autoNextNodeId?: string;
  choices: DialogueChoice[];
}

export type ResumablePhase =
  | 'island'
  | 'clouds'
  | 'diamond'
  | 'sun_stage'
  | 'moon_stage'
  | 'mars_stage'
  | 'ganymede_stage'
  | 'jupiter_stage'
  | 'victory';

export interface SavedProgress {
  collectedIds: number[];
  credits: number;
  upgrades: Record<UpgradeDef['id'], number>;
  ownedSkins: SkinDef['id'][];
  equippedSkin: SkinDef['id'];
  muted: boolean;
  invertY: boolean;
  secretFound: boolean;
  hasSunMap: boolean;
  hasAstronautShirt: boolean;
  moonUnlocked: boolean;
  palaceUnlocked: boolean;
  guardsPassed: boolean;
  moonAwakened: boolean;
  villainsDefeatedIds: number[];
  marsUnlocked: boolean;
  marsMonstersCleared: boolean;
  hasMarsMap: boolean;
  marsFoundKidIds: number[];
  ganymedeUnlocked: boolean;
  ganymedeKeyIds: number[];
  ganymedeGateOpen: boolean;
  ganymedeCompleted: boolean;
  hasLaunchGun: boolean;
  jupiterUnlocked: boolean;
  hasJupiterMap: boolean;
  jupiterFoundAstronautIds: number[];
  jupiterEvilKeysDefeated: number;
  jupiterCompleted: boolean;
  savedPhase: ResumablePhase | null;
  savedX: number | null;
  savedY: number | null;
  savedZ: number | null;
  savedYaw: number | null;
  playTimeSec: number;
}

export interface ActiveToast {
  id: number;
  coinType: CoinTypeId | 'secret';
  title: string;
  subtitle: string;
}

export interface CloudBark {
  text: string;
  mood: 'boastful' | 'nervous' | 'panicked';
}

export interface VillainHudInfo {
  id: number;
  name: string;
  hp: number;
  maxHp: number;
  defeated: boolean;
}

export interface EvilKeyHudInfo {
  id: number;
  x: number;
  z: number;
}

export interface GameSnapshot {
  phase: GamePhase;
  collectedCount: number;
  totalCoins: number;
  countsByType: Record<CoinTypeId, number>;
  credits: number;
  upgrades: Record<UpgradeDef['id'], number>;
  ownedSkins: SkinDef['id'][];
  equippedSkin: SkinDef['id'];
  muted: boolean;
  invertY: boolean;
  altitude: number;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  ascentProgress: number; // 0..1 over ascent
  ascentRemaining: number;
  dashCooldownRatio: number; // 0 ready, 1 cooling
  compassCooldownRatio: number;
  attackCooldownRatio: number;
  gunCooldownRatio: number;
  distanceToTalkingCoin: number;
  talkingCoinPanic: number; // 0..1
  nearTalkingCoin: boolean;
  dialogueOpen: boolean;
  currentDialogue: DialogueNode | null;
  cloudBark: CloudBark | null;
  askedWhereEnd: boolean;
  palaceUnlocked: boolean;
  distanceToSecretCoin: number;
  secretFound: boolean;
  inDiamondSky: boolean;
  guardsPassed: boolean;
  hasSunMap: boolean;
  moonAwakened: boolean;
  moonUnlocked: boolean;
  villainsDefeated: number;
  villainsTotal: number;
  villains: VillainHudInfo[];
  hasAstronautShirt: boolean;
  marsUnlocked: boolean;
  marsMonstersCleared: boolean;
  hasMarsMap: boolean;
  marsFoundKidIds: number[];
  marsKidsTotal: number;
  ganymedeUnlocked: boolean;
  ganymedeKeyIds: number[];
  ganymedeKeysTotal: number;
  ganymedeGateOpen: boolean;
  ganymedeCompleted: boolean;
  hasLaunchGun: boolean;
  jupiterUnlocked: boolean;
  hasJupiterMap: boolean;
  jupiterFoundAstronautIds: number[];
  jupiterAstronautsTotal: number;
  jupiterEvilKeysDefeated: number;
  jupiterEvilKeys: EvilKeyHudInfo[];
  jupiterCompleted: boolean;
  oxygenPercent: number;
  oxygenShirtProtected: boolean;
  jumpDisabled: boolean;
  savedPhase: ResumablePhase | null;
  activeRealmTarget:
    | 'coin'
    | 'guards'
    | 'diamond'
    | 'portal'
    | 'light'
    | 'nice_sun'
    | 'satellite_king'
    | 'mars_monster'
    | 'dust_child'
    | 'ganymede_core'
    | 'gold_circle'
    | null;
  toast: ActiveToast | null;
  isGrounded: boolean;
  inWater: boolean;
  pointerLocked: boolean;
  playTimeSec: number;
}
