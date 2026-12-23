import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from './audio';
import {
  ASCENT_DURATION_SEC,
  CIRCLE_OF_LIGHT_POS,
  CLOSE_COWARD_BARKS,
  CLOUD_CASTLE_Y,
  COIN_SPAWNS,
  COIN_TYPE_MAP,
  COIN_TYPES,
  COWARDLY_DIAMOND_POS,
  DEFAULT_PROGRESS,
  DIALOGUE_NODES,
  DIAMOND_ASCENT_DURATION_SEC,
  DIAMOND_SKY_Y,
  DUST_CHILD_POS,
  FAR_BARKS,
  GANYMEDE_ASCENT_DURATION_SEC,
  GANYMEDE_CORE_POS,
  GANYMEDE_KEYS,
  GANYMEDE_STAGE_Y,
  GOLD_CIRCLE_POS,
  GUARDS_POS,
  JUPITER_ASCENT_DURATION_SEC,
  JUPITER_ASTRONAUTS,
  JUPITER_EVIL_KEY_SPAWNS,
  JUPITER_STAGE_Y,
  MARS_ASCENT_DURATION_SEC,
  MARS_LOST_KIDS,
  MARS_STAGE_Y,
  MOON_ASCENT_DURATION_SEC,
  MOON_STAGE_Y,
  NICE_SUN_POS,
  SATELLITE_KING_POS,
  SECRET_COIN_POS,
  SKINS,
  SUN_ASCENT_DURATION_SEC,
  SUN_PORTAL_POS,
  SUN_STAGE_Y,
  TALKING_COIN_POS,
  TOTAL_HIDDEN_COINS,
  UPGRADES,
} from './data';
import { WorldEffects } from './effects';
import {
  AstronautRig,
  CircleOfLightRig,
  CowardlyDiamondRig,
  createAstronautRig,
  createCampfire,
  createCircleOfLight,
  createCoastalTree,
  createCoinMesh,
  createCowardlyDiamond,
  createCrystalGuards,
  createDiamondSkyRealm,
  createDustChild,
  createEvilKey,
  createFloatingCastle,
  createGanymedeStageRealm,
  createHeavenlySkyDome,
  createIceKey,
  createJupiterStageRealm,
  createKingOfSatellites,
  createLighthouse,
  createMarsMonster,
  createMarsStageRealm,
  createMoonStageRealm,
  createMoonVillain,
  createNiceSun,
  createPlayerRig,
  createRoundGoldCircle,
  createSecretDiamondCoin,
  createShipwreck,
  createStoneArch,
  createSunLabyrinthRealm,
  createTalkingCoin,
  CrystalGuardsRig,
  DustChildRig,
  MarsMonsterRig,
  MazeWall,
  MoonVillainRig,
  NiceSunRig,
  PlayerRig,
  RoundGoldCircleRig,
  SatelliteKingRig,
  TalkingCoinRig,
} from './meshes';
import {
  findHighestSupport,
  getSurfaceType,
  groundHeightAt,
  RigidBodyItem,
  SoftClothBanner,
  SoftJellyPad,
  StaticPlatform,
  stepRigidBodies,
  stepSoftClothBanners,
  stepSoftJellyPads,
  WATER_LEVEL,
} from './physics';
import { createProceduralTextures, ProceduralTextures } from './textures';
import {
  ActiveToast,
  CloudBark,
  CoinTypeId,
  DialogueChoice,
  DialogueSpeaker,
  GamePhase,
  GameSnapshot,
  ResumablePhase,
  SavedProgress,
  SkinDef,
  UpgradeDef,
} from './types';

interface CoinRuntime {
  id: number;
  type: CoinTypeId;
  mesh: THREE.Group;
  homePos: THREE.Vector3;
  pos: THREE.Vector3;
  collected: boolean;
  magnetized: boolean;
  phase: number;
  trailTimer: number;
}

interface MoonVillainRuntime {
  id: number;
  name: string;
  rig: MoonVillainRig;
  pos: THREE.Vector3;
  homePos: THREE.Vector3;
  hp: number;
  maxHp: number;
  defeated: boolean;
  hitFlash: number;
  phase: number;
  fireCooldown: number;
}

interface EnemyOrbRuntime {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
}

interface EvilKeyRuntime {
  id: number;
  mesh: THREE.Group;
  homePos: THREE.Vector3;
  pos: THREE.Vector3;
  alive: boolean;
  respawnTimer: number;
  phase: number;
}

interface GunBoltRuntime {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
}

const STORAGE_KEY = 'suncrest_coins_progress_v1';

// Pre-allocated math helpers to keep render loop allocation-free
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _colorIslandSky = new THREE.Color('#FFD97A');
const _colorCloudSky = new THREE.Color('#FFE599');
const _colorDiamondSky = new THREE.Color('#9ED9FF');
const _colorSunSky = new THREE.Color('#FFF6B8');
const _colorMoonSky = new THREE.Color('#13224A');
const _colorMarsSky = new THREE.Color('#A84B2F');
const _colorGanySky = new THREE.Color('#0E2240');
const _colorJupSky = new THREE.Color('#B86D3E');
const _colorIslandFog = new THREE.Color('#FFEBB3');
const _colorCloudFog = new THREE.Color('#FFF2C6');
const _colorDiamondFog = new THREE.Color('#D6F1FF');
const _colorSunFog = new THREE.Color('#FFFBE0');
const _colorMoonFog = new THREE.Color('#1E346E');
const _colorMarsFog = new THREE.Color('#C46740');
const _colorGanyFog = new THREE.Color('#18365C');
const _colorJupFog = new THREE.Color('#E3A674');
const _tmpColor = new THREE.Color();

export class WorldEngine {
  private mountEl: HTMLDivElement;
  private onSnapshot: (snap: GameSnapshot) => void;
  private sound = new SoundEngine();

  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTextures;
  private effects!: WorldEffects;
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private skyDome!: {
    mesh: THREE.Mesh;
    updateMix: (
      diamondMix: number,
      sunMix: number,
      moonMix: number,
      marsMix?: number,
      ganymedeMix?: number,
      jupiterMix?: number
    ) => void;
  };
  private waterMesh!: THREE.Mesh;
  private lighthouseBeam!: THREE.Group;

  private playerRig!: PlayerRig;
  private talkingCoin!: TalkingCoinRig;
  private palaceGateLeft!: THREE.Mesh;
  private palaceGateRight!: THREE.Mesh;
  private palaceGateSeal!: THREE.Mesh;
  private secretCoinMesh!: THREE.Group;
  private diamondCrystals: THREE.Mesh[] = [];
  private portalRingA!: THREE.Mesh;
  private portalRingB!: THREE.Mesh;
  private crystalGuards!: CrystalGuardsRig;
  private cowardlyDiamond!: CowardlyDiamondRig;
  private circleOfLight!: CircleOfLightRig;
  private niceSun!: NiceSunRig;
  private satelliteKing!: SatelliteKingRig;
  private moonDishes: THREE.Group[] = [];
  private moonEarth!: THREE.Mesh;
  private moonPedestalOrb!: THREE.Mesh;
  private sunWallMats: THREE.MeshStandardMaterial[] = [];
  private villains: MoonVillainRuntime[] = [];
  private enemyOrbs: EnemyOrbRuntime[] = [];
  private attackPulseMesh!: THREE.Mesh;
  private attackPulseTimer = 0;

  // Mars & Ganymede actors
  private marsPhobos!: THREE.Mesh;
  private dustChild!: DustChildRig;
  private marsMonsters: Array<{ rig: MarsMonsterRig; homePos: THREE.Vector3; pos: THREE.Vector3; fleeDir: THREE.Vector3 }> = [];
  private marsLostKidRigs: Array<{ id: number; name: string; pos: THREE.Vector3; rig: DustChildRig }> = [];
  private ganymedeWalls: MazeWall[] = [];
  private ganymedeGateMesh!: THREE.Mesh;
  private ganymedeCoreCrystal!: THREE.Mesh;
  private ganymedeJupiter!: THREE.Mesh;
  private ganymedeKeyMeshes: Array<{ id: number; name: string; pos: THREE.Vector3; mesh: THREE.Group }> = [];

  // Jupiter actors
  private roundGoldCircle!: RoundGoldCircleRig;
  private jupiterRedSpot!: THREE.Mesh;
  private jupiterStormRings: THREE.Mesh[] = [];
  private jupiterAstronautRigs: Array<{ id: number; name: string; pos: THREE.Vector3; rig: AstronautRig }> = [];
  private jupiterEvilKeys: EvilKeyRuntime[] = [];
  private gunBolts: GunBoltRuntime[] = [];

  // World registries
  private platforms: StaticPlatform[] = [];
  private mazeWalls: MazeWall[] = [];
  private rigidBodies: RigidBodyItem[] = [];
  private jellyPads: SoftJellyPad[] = [];
  private clothBanners: SoftClothBanner[] = [];
  private coins: CoinRuntime[] = [];
  private cloudLayerMeshes: THREE.Mesh[] = [];
  private auraBeam!: THREE.Mesh;
  private auraBeamTimer = 0;

  // Player physics state
  private playerPos = new THREE.Vector3(0, 3.0, 34);
  private playerVel = new THREE.Vector3();
  private playerYaw = Math.PI; // facing -Z toward the island center
  private isGrounded = true;
  private inWater = false;
  private wasInWater = false;
  private activePlatform: StaticPlatform | null = null;
  private jumpsUsed = 0;
  private coyoteTimer = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private compassCooldown = 0;
  private squashY = 1;
  private squashVel = 0;
  private walkCycle = 0;
  private footprintTimer = 0;
  private rippleTimer = 0;

  // Camera state
  private camYaw = Math.PI;
  private camPitch = 0.34;
  private camDist = 11.5;
  private camLookPos = new THREE.Vector3(0, 4.0, 34);
  private isDragging = false;
  private lastPtrX = 0;
  private lastPtrY = 0;
  private pointerLocked = false;

  // Input state
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;

  // Game & progression state
  private progress: SavedProgress;
  private phase: GamePhase = 'title';
  private ascentElapsed = 0;
  private ascentStartPos = new THREE.Vector3();
  private diamondAscentElapsed = 0;
  private diamondAscentStartPos = new THREE.Vector3();
  private sunAscentElapsed = 0;
  private sunAscentStartPos = new THREE.Vector3();
  private moonAscentElapsed = 0;
  private moonAscentStartPos = new THREE.Vector3();
  private marsAscentElapsed = 0;
  private marsAscentStartPos = new THREE.Vector3();
  private ganymedeAscentElapsed = 0;
  private ganymedeAscentStartPos = new THREE.Vector3();
  private jupiterAscentElapsed = 0;
  private jupiterAscentStartPos = new THREE.Vector3();
  private gunCooldown = 0;
  private jupiterMix = 0;
  private wasNearGoldCircle = false;
  private evilKeyBumpCooldown = 0;
  private marsMonstersFleeing = false;
  private marsMonsterFleeTimer = 0;
  private marsMonsterPanicSpike = 0;
  private wasNearMarsBully = false;
  private wasNearDustChild = false;
  private wasNearGanymedeCore = false;
  private ganymedeGateOpenProgress = 0;
  private ganymedePressureTimer = 0;
  private oxygenPercent = 100;
  private oxygenShirtProtected = false;
  private jumpDisabledToastCooldown = 0;
  private checkpointTimer = 0;
  private attackCooldown = 0;
  private playerHitCooldown = 0;
  private dialogueOpen = false;
  private currentDialogueId = 'intro';
  private shiverSpike = 0;
  private guardsPassed = false;
  private guardsOpenProgress = 0;
  private guardsPanicSpike = 0;
  private diamondPanicSpike = 0;
  private moonAwakened = false;
  private moonMix = 0;
  private marsMix = 0;
  private ganymedeMix = 0;
  private wasNearGuards = false;
  private wasNearDiamond = false;
  private wasNearLight = false;
  private wasNearNiceSun = false;
  private wasNearSatKing = false;
  private askedWhereEnd = false;
  private palaceUnlocked = false;
  private gateOpenProgress = 0;
  private cloudBark: CloudBark | null = null;
  private barkTimer = 0;
  private wasUnder110m = false;
  private hasTriggered110mScene = false;
  private wasUnder50m = false;
  private hasTriggered50mScene = false;
  private wasNearPalaceGate = false;
  private palaceGateTalkCooldown = 0;
  private toast: ActiveToast | null = null;
  private toastTimer = 0;
  private toastCounter = 0;
  private snapshotTimer = 0;
  private elapsed = 0;
  private lastTime = 0;
  private frameId = 0;
  private disposed = false;

  constructor(mountEl: HTMLDivElement, onSnapshot: (snap: GameSnapshot) => void) {
    this.mountEl = mountEl;
    this.onSnapshot = onSnapshot;
    this.progress = this.loadProgress();
    this.sound.setMuted(this.progress.muted);

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.initScene();
    this.hydrateProgressToWorld();
    this.bindEvents();

    // Place player flush on south golden beach for scenic title orbit (or restored on Continue)
    const startH = groundHeightAt(this.playerPos.x, this.playerPos.z);
    this.playerPos.y = startH;
    this.playerRig.root.position.copy(this.playerPos);
    this.camLookPos.set(0, startH + 2.0, 26);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.emitSnapshot();
    this.lastTime = performance.now();
    this.loop();
  }

  private hydrateProgressToWorld() {
    this.palaceUnlocked = this.progress.palaceUnlocked || this.progress.secretFound;
    this.guardsPassed = this.progress.guardsPassed || this.progress.hasSunMap;
    this.moonAwakened = this.progress.moonAwakened || this.progress.moonUnlocked;
    if (this.progress.secretFound) {
      this.secretCoinMesh.visible = false;
    }
    if (this.palaceUnlocked) {
      this.gateOpenProgress = 1;
      this.palaceGateSeal.visible = false;
    }
    if (this.guardsPassed) {
      this.guardsOpenProgress = 1;
    }
    const defeatedSet = new Set(this.progress.villainsDefeatedIds);
    this.villains.forEach((v) => {
      if (defeatedSet.has(v.id)) {
        v.hp = 0;
        v.defeated = true;
        v.rig.root.visible = false;
      }
    });
    if (this.progress.marsMonstersCleared) {
      this.marsMonsters.forEach((m) => (m.rig.root.visible = false));
    }
    const keySet = new Set(this.progress.ganymedeKeyIds);
    this.ganymedeKeyMeshes.forEach((k) => {
      k.mesh.visible = !keySet.has(k.id);
    });
    if (this.progress.ganymedeGateOpen) {
      this.ganymedeGateOpenProgress = 1;
      this.ganymedeGateMesh.position.y = GANYMEDE_STAGE_Y - 3.6;
    }
    if (this.progress.ganymedeUnlocked || this.progress.hasAstronautShirt) {
      this.oxygenShirtProtected = true;
      this.oxygenPercent = 100;
    }
    this.playerRig.launchGun.visible = this.progress.hasLaunchGun;
  }

  private loadProgress(): SavedProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_PROGRESS);
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        ...structuredClone(DEFAULT_PROGRESS),
        ...parsed,
        upgrades: { ...DEFAULT_PROGRESS.upgrades, ...(parsed.upgrades || {}) },
        ownedSkins: Array.isArray(parsed.ownedSkins) && parsed.ownedSkins.length > 0 ? parsed.ownedSkins : ['wayfarer'],
        villainsDefeatedIds: Array.isArray(parsed.villainsDefeatedIds) ? parsed.villainsDefeatedIds : [],
        marsFoundKidIds: Array.isArray(parsed.marsFoundKidIds) ? parsed.marsFoundKidIds : [],
        ganymedeKeyIds: Array.isArray(parsed.ganymedeKeyIds) ? parsed.ganymedeKeyIds : [],
        jupiterFoundAstronautIds: Array.isArray(parsed.jupiterFoundAstronautIds)
          ? parsed.jupiterFoundAstronautIds
          : [],
      };
    } catch {
      return structuredClone(DEFAULT_PROGRESS);
    }
  }

  private saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // ignore storage errors
    }
  }

  private toResumablePhase(p: GamePhase): ResumablePhase | null {
    if (p === 'title') return null;
    if (p === 'ascending') return 'clouds';
    if (p === 'diamond_ascending') return 'diamond';
    if (p === 'sun_ascending') return 'sun_stage';
    if (p === 'moon_ascending') return 'moon_stage';
    if (p === 'mars_ascending') return 'mars_stage';
    if (p === 'ganymede_ascending') return 'ganymede_stage';
    if (p === 'jupiter_ascending') return 'jupiter_stage';
    return p;
  }

  private saveCheckpoint() {
    const resumable = this.toResumablePhase(this.phase);
    if (!resumable) return;
    this.progress.savedPhase = resumable;
    // Save exact player world coordinates when standing in a resumable realm (not mid-ascent)
    if (this.phase === resumable) {
      this.progress.savedX = Number(this.playerPos.x.toFixed(2));
      this.progress.savedY = Number(this.playerPos.y.toFixed(2));
      this.progress.savedZ = Number(this.playerPos.z.toFixed(2));
      this.progress.savedYaw = Number(this.playerYaw.toFixed(3));
    }
    this.progress.palaceUnlocked = this.palaceUnlocked;
    this.progress.guardsPassed = this.guardsPassed;
    this.progress.moonAwakened = this.moonAwakened;
    this.progress.villainsDefeatedIds = this.villains.filter((v) => v.defeated).map((v) => v.id);
    this.saveProgress();
  }

  private initScene() {
    const w = this.mountEl.clientWidth || window.innerWidth;
    const h = this.mountEl.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.mountEl.innerHTML = '';
    this.mountEl.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.scene = new THREE.Scene();
    this.scene.background = _colorIslandSky.clone();
    this.scene.fog = new THREE.FogExp2('#FFEBB3', 0.0046);

    // Zero-dependency studio PBR reflection environment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.25, 560);

    // Heavenly gold & shiny sky dome (smoothly morphs into Sky of Diamond!)
    this.skyDome = createHeavenlySkyDome();
    this.scene.add(this.skyDome.mesh);

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.effects = new WorldEffects(this.scene, this.textures);

    // Radiant heavenly gold lighting rig
    this.hemiLight = new THREE.HemisphereLight('#FFF3B8', '#A67C37', 1.05);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#FFEAA6', 2.25);
    this.keyLight.position.set(48, 72, 42);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 220;
    const d = 62;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.03;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#FFD97D', 0.85);
    this.rimLight.position.set(-45, 38, -50);
    this.scene.add(this.rimLight);

    // Build world components
    this.buildTerrain();
    this.buildOcean();
    this.buildLandmarks();
    this.buildFloatingSpiresAndJellyPads();
    this.buildRigidBodies();
    this.buildCoins();
    this.buildCloudSea();

    // Build Floating Castle + Sir Shivers' Big Palace + Secret Diamond Coin
    const castleRes = createFloatingCastle(this.textures, this.platforms, this.clothBanners);
    this.scene.add(castleRes.group);
    this.palaceGateLeft = castleRes.gateLeft;
    this.palaceGateRight = castleRes.gateRight;
    this.palaceGateSeal = castleRes.gateSeal;

    this.secretCoinMesh = createSecretDiamondCoin();
    this.scene.add(this.secretCoinMesh);

    this.talkingCoin = createTalkingCoin(this.textures);
    this.scene.add(this.talkingCoin.root);

    // Build playable Sky of Diamond + Palace of The Carbonated Crystals
    const diaRealm = createDiamondSkyRealm(this.platforms);
    this.scene.add(diaRealm.group);
    this.diamondCrystals = diaRealm.crystals;
    this.portalRingA = diaRealm.portalRingA;
    this.portalRingB = diaRealm.portalRingB;

    this.crystalGuards = createCrystalGuards();
    this.scene.add(this.crystalGuards.root);

    this.cowardlyDiamond = createCowardlyDiamond();
    this.scene.add(this.cowardlyDiamond.root);

    // Build bright Sun Labyrinth Stage + The Circle Of Light
    const sunRealm = createSunLabyrinthRealm(this.platforms, this.mazeWalls);
    this.scene.add(sunRealm.group);
    this.moonPedestalOrb = sunRealm.moonPedestalOrb;
    this.sunWallMats = sunRealm.wallMats;

    this.circleOfLight = createCircleOfLight();
    this.scene.add(this.circleOfLight.root);

    this.niceSun = createNiceSun();
    this.scene.add(this.niceSun.root);

    // Build Moon Stage + Satellite Palace + 3 Villains + King Of The Satellites
    const moonRealm = createMoonStageRealm(this.platforms);
    this.scene.add(moonRealm.group);
    this.moonDishes = moonRealm.dishes;
    this.moonEarth = moonRealm.earthMesh;

    this.satelliteKing = createKingOfSatellites();
    this.scene.add(this.satelliteKing.root);

    const villainSpecs: Array<[string, number, number, string, string]> = [
      ['Baron Static', -10, -24, '#5A3D9E', '#FF5E7E'],
      ['Commander Wobble', 0, -32, '#8E2B4B', '#FFE066'],
      ['Major Glitch', 10, -24, '#2E5D82', '#7CE8E0'],
    ];
    this.villains = villainSpecs.map(([name, x, z, col, acc], id) => {
      const rig = createMoonVillain(col, acc);
      const pos = new THREE.Vector3(x, MOON_STAGE_Y, z);
      rig.root.position.copy(pos);
      this.scene.add(rig.root);
      return {
        id,
        name,
        rig,
        pos,
        homePos: pos.clone(),
        hp: 3,
        maxHp: 3,
        defeated: false,
        hitFlash: 0,
        phase: id * 2.1,
        fireCooldown: 1.8 + id * 0.9,
      };
    });

    // Expanding Star Strike shockwave ring for fighting villains on the Moon Stage
    this.attackPulseMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.8, 32),
      new THREE.MeshBasicMaterial({
        color: '#8CE8FF',
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.attackPulseMesh.rotation.x = -Math.PI / 2;
    this.attackPulseMesh.visible = false;
    this.scene.add(this.attackPulseMesh);

    // Build Mars Stage + Brave Dust Child + 3 Cowardly Monsters + 4 Lost Dust Kids
    const marsRealm = createMarsStageRealm(this.platforms);
    this.scene.add(marsRealm.group);
    this.marsPhobos = marsRealm.phobosMesh;

    this.dustChild = createDustChild('#FFE0B5', true);
    this.dustChild.root.position.set(DUST_CHILD_POS.x, DUST_CHILD_POS.y, DUST_CHILD_POS.z);
    this.scene.add(this.dustChild.root);

    const monsterSpawns: Array<[number, number, number, number]> = [
      [-4.6, -12.5, -1, 0.3],
      [4.6, -12.5, 1, 0.3],
      [0, -19.2, 0.2, -1],
    ];
    this.marsMonsters = monsterSpawns.map(([mx, mz, fx, fz]) => {
      const rig = createMarsMonster();
      const homePos = new THREE.Vector3(mx, MARS_STAGE_Y, mz);
      const pos = homePos.clone();
      rig.root.position.copy(pos);
      rig.root.lookAt(DUST_CHILD_POS.x, MARS_STAGE_Y, DUST_CHILD_POS.z);
      this.scene.add(rig.root);
      return {
        rig,
        homePos,
        pos,
        fleeDir: new THREE.Vector3(fx, 0, fz).normalize(),
      };
    });

    this.marsLostKidRigs = MARS_LOST_KIDS.map((kid) => {
      const rig = createDustChild(kid.color, false);
      const pos = new THREE.Vector3(kid.x, MARS_STAGE_Y, kid.z);
      rig.root.position.copy(pos);
      this.scene.add(rig.root);
      return { id: kid.id, name: kid.name, pos, rig };
    });

    // Build Ganymede Stage (no jumping, locked Labyrinth Gate, 3 Keys, Jupiter sky)
    const ganyRealm = createGanymedeStageRealm(this.platforms, this.ganymedeWalls);
    this.scene.add(ganyRealm.group);
    this.ganymedeGateMesh = ganyRealm.gateMesh;
    this.ganymedeCoreCrystal = ganyRealm.coreCrystal;
    this.ganymedeJupiter = ganyRealm.jupiterMesh;

    this.ganymedeKeyMeshes = GANYMEDE_KEYS.map((k) => {
      const mesh = createIceKey(k.color);
      const pos = new THREE.Vector3(k.x, GANYMEDE_STAGE_Y + 2.2, k.z);
      mesh.position.copy(pos);
      this.scene.add(mesh);
      return { id: k.id, name: k.name, pos, mesh };
    });

    // Build Jupiter Stage (Round Gold Circle, 5 tricky missing astronauts, chasing Evil Keys!)
    const jupRealm = createJupiterStageRealm(this.platforms, this.jellyPads);
    this.scene.add(jupRealm.group);
    this.jupiterRedSpot = jupRealm.redSpotDisc;
    this.jupiterStormRings = jupRealm.stormRings;

    this.roundGoldCircle = createRoundGoldCircle();
    this.scene.add(this.roundGoldCircle.root);

    this.jupiterAstronautRigs = JUPITER_ASTRONAUTS.map((a) => {
      const rig = createAstronautRig(a.suitColor);
      const pos = new THREE.Vector3(a.x, JUPITER_STAGE_Y + a.yOffset, a.z);
      rig.root.position.copy(pos);
      rig.root.userData.baseY = pos.y;
      this.scene.add(rig.root);
      return { id: a.id, name: a.name, pos, rig };
    });

    this.jupiterEvilKeys = JUPITER_EVIL_KEY_SPAWNS.map(([kx, kz], id) => {
      const mesh = createEvilKey();
      const homePos = new THREE.Vector3(kx, JUPITER_STAGE_Y + 2.8, kz);
      const pos = homePos.clone();
      mesh.position.copy(pos);
      this.scene.add(mesh);
      return { id, mesh, homePos, pos, alive: true, respawnTimer: 0, phase: id * 1.3 };
    });

    // Build Player Character
    this.playerRig = createPlayerRig(this.textures);
    const activeSkin = SKINS.find((s) => s.id === this.progress.equippedSkin) || SKINS[0];
    this.playerRig.applySkin(activeSkin);
    this.scene.add(this.playerRig.root);

    // Compass Aura Beam (lights up nearest unfound coin on pressing Q)
    this.auraBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.95, 58, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#FFE066',
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    this.auraBeam.visible = false;
    this.scene.add(this.auraBeam);
  }

  private buildTerrain() {
    const size = 148;
    const segs = 112;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cSand = new THREE.Color('#E8CE8E');
    const cWetSand = new THREE.Color('#BA9A62');
    const cGrass = new THREE.Color('#4B9A54');
    const cLush = new THREE.Color('#347843');
    const cStone = new THREE.Color('#9A9386');
    const cEmber = new THREE.Color('#6F5447');
    const cCrystal = new THREE.Color('#8091A6');
    const cTmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = groundHeightAt(x, z);
      pos.setY(i, y);

      if (y < 0.65) {
        cTmp.copy(cWetSand);
      } else if (y < 2.95) {
        cTmp.lerpColors(cWetSand, cSand, THREE.MathUtils.smoothstep(y, 0.65, 2.2));
      } else if (y < 6.4) {
        const mossBlend = x < -14 && z < 0 ? 0.65 : 0.0;
        cTmp.lerpColors(cGrass, cLush, mossBlend + Math.sin(x * 0.25 + z * 0.2) * 0.12);
      } else {
        cTmp.copy(cStone);
      }
      // East volcanic terrace tint
      if (x > 16 && z < -8 && y > 4.2) {
        cTmp.lerp(cEmber, 0.55);
      }
      // North crystal overlook tint
      if (z < -34 && y > 6.5) {
        cTmp.lerp(cCrystal, 0.4);
      }

      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: this.textures.terrainDetail,
      roughness: 0.9,
      metalness: 0.02,
    });
    const terrain = new THREE.Mesh(geo, mat);
    terrain.receiveShadow = true;
    this.scene.add(terrain);
  }

  private buildOcean() {
    const geo = new THREE.PlaneGeometry(460, 460, 64, 64);
    geo.rotateX(-Math.PI / 2);

    const mat = new THREE.MeshPhysicalMaterial({
      color: '#1997B8',
      emissive: '#07354A',
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.84,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });

    this.waterMesh = new THREE.Mesh(geo, mat);
    this.waterMesh.position.y = WATER_LEVEL;
    this.waterMesh.receiveShadow = true;
    this.scene.add(this.waterMesh);
  }

  private buildLandmarks() {
    // 1. Coastal Lighthouse (east sandbar at 34, 8)
    const lh = createLighthouse(this.textures);
    const lhY = groundHeightAt(34, 8);
    lh.group.position.set(34, lhY - 0.5, 8);
    this.scene.add(lh.group);
    this.lighthouseBeam = lh.beamGroup;
    this.platforms.push({
      x: 34,
      y: lhY + 20.5,
      z: 8,
      halfW: 3.1,
      halfD: 3.1,
      thickness: 1.0,
      surface: 'stone',
    });

    // 2. Wooden Pier jutting south from beach into turquoise water
    const woodMat = new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.88 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#4E3622', roughness: 0.95 });
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 31), woodMat);
    pierDeck.position.set(-10, 1.5, 55.5);
    pierDeck.receiveShadow = true;
    pierDeck.castShadow = true;
    this.scene.add(pierDeck);
    this.platforms.push({
      x: -10,
      y: 1.72,
      z: 55.5,
      halfW: 2.8,
      halfD: 15.5,
      thickness: 0.45,
      surface: 'stone',
    });
    for (let z = 42; z <= 69; z += 5.4) {
      [-2.3, 2.3].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.2, 7), postMat);
        post.position.set(-10 + px, 0.4, z);
        this.scene.add(post);
      });
    }

    // 3. Shipwreck Cove (west beach)
    const wreck = createShipwreck(this.textures);
    wreck.group.position.set(-39, groundHeightAt(-39, 27) - 0.3, 27);
    wreck.group.rotation.y = 0.68;
    this.scene.add(wreck.group);
    this.clothBanners.push({
      mesh: wreck.sailMesh,
      basePositions: Float32Array.from((wreck.sailMesh.geometry.attributes.position as THREE.BufferAttribute).array),
      width: 4.8,
      height: 3.8,
      phase: 0.7,
    });

    // 4. North Cliff Stone Archway & Ancient Ruin Arches
    const archNorth = createStoneArch(this.textures, 1.4);
    archNorth.position.set(0, groundHeightAt(0, -59) - 0.4, -59);
    this.scene.add(archNorth);
    this.platforms.push({ x: 0, y: 16.5, z: -59, halfW: 6.8, halfD: 2.2, thickness: 2.0, surface: 'stone' });

    const archRuins = createStoneArch(this.textures, 1.0);
    archRuins.position.set(25, groundHeightAt(25, -22) - 0.4, -22);
    archRuins.rotation.y = -0.5;
    this.scene.add(archRuins);

    // 5. Campfires with live fire & rising ember emitters
    const fireSpots: Array<[number, number]> = [
      [5, 25],
      [25, -18],
      [-23, -12],
      [0, -41],
    ];
    fireSpots.forEach(([fx, fz]) => {
      const fy = groundHeightAt(fx, fz);
      const cf = createCampfire();
      cf.position.set(fx, fy - 0.05, fz);
      this.scene.add(cf);
      const light = new THREE.PointLight('#FF8833', 2.4, 15, 1.8);
      light.position.set(fx, fy + 1.4, fz);
      this.scene.add(light);
      this.effects.addFireSource(new THREE.Vector3(fx, fy + 0.25, fz));
    });

    // 6. Crystal Prism Outcrops on north ridge
    const crysMat = new THREE.MeshPhysicalMaterial({
      color: '#9A8CFF',
      emissive: '#3D29A6',
      emissiveIntensity: 0.55,
      roughness: 0.1,
      metalness: 0.25,
      clearcoat: 1,
    });
    [
      [-7, -34],
      [7, -34],
      [-14, -47],
      [14, -47],
      [2, -52],
    ].forEach(([cx, cz]) => {
      const cy = groundHeightAt(cx, cz);
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), crysMat);
      shard.scale.set(0.8, 2.2, 0.8);
      shard.position.set(cx, cy + 1.6, cz);
      shard.rotation.z = (Math.random() - 0.5) * 0.4;
      shard.castShadow = true;
      this.scene.add(shard);
    });

    // 7. Rich Coastal Vegetation (palms on beaches, pines on west grove, cypress on meadows)
    const treePlacements: Array<[number, number, 'pine' | 'palm' | 'cypress']> = [
      // Palms around sunny beaches
      [-18, 34, 'palm'], [18, 33, 'palm'], [27, 22, 'palm'], [-28, 24, 'palm'],
      [10, 39, 'palm'], [-16, 40, 'palm'], [31, 14, 'palm'], [-34, 16, 'palm'],
      // Pines in West Moss Grove
      [-21, -4, 'pine'], [-27, -9, 'pine'], [-32, -6, 'pine'], [-25, -19, 'pine'],
      [-31, -22, 'pine'], [-36, -13, 'pine'], [-18, -26, 'pine'], [-29, -31, 'pine'],
      [-38, -25, 'pine'], [-15, -34, 'pine'], [-23, -36, 'pine'], [-34, 4, 'pine'],
      // Cypress scattered around sunlit meadows
      [15, 13, 'cypress'], [19, 3, 'cypress'], [-15, 12, 'cypress'], [12, -13, 'cypress'],
      [-13, -15, 'cypress'], [21, -4, 'cypress'], [7, -26, 'cypress'], [-8, -28, 'cypress'],
    ];
    treePlacements.forEach(([tx, tz, kind]) => {
      const ty = groundHeightAt(tx, tz);
      if (ty < 0.8) return;
      const tree = createCoastalTree(kind);
      const sc = 0.85 + Math.random() * 0.35;
      tree.scale.setScalar(sc);
      tree.rotation.y = Math.random() * Math.PI * 2;
      tree.position.set(tx, ty - 0.15, tz);
      this.scene.add(tree);
    });
  }

  private buildFloatingSpiresAndJellyPads() {
    // Spiral of floating limestone platforms ascending above central meadow
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.textures.stone, roughness: 0.82 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#F5B73B', metalness: 0.85, roughness: 0.25 });

    const spireDefs: Array<[number, number, number, number, number]> = [
      [0, 11.4, 10, 5.2, 5.2],
      [9, 14.2, 4, 4.6, 4.6],
      [16, 17.2, -5, 4.6, 4.6],
      [11, 20.4, -15, 4.6, 4.6],
      [0, 23.8, -21, 5.4, 5.4],
      [-11, 17.8, -14, 4.6, 4.6],
      [-16, 14.9, -3, 4.6, 4.6],
      [-9, 12.0, 7, 4.8, 4.8],
      // Highest summit floating island holding Solar Crown #1
      [0, 29.0, -27, 6.2, 6.2],
      // Canopy spire in Moss Grove for Solar Crown #3
      [-29, 19.3, -16, 4.8, 4.8],
    ];

    spireDefs.forEach(([x, y, z, w, d]) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), stoneMat);
      top.position.set(x, y - 0.7, z);
      top.castShadow = true;
      top.receiveShadow = true;
      const under = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w, d) * 0.56, 3.2, 6), stoneMat);
      under.rotation.x = Math.PI;
      under.position.set(x, y - 2.9, z);
      const ring = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.2, d + 0.16), trimMat);
      ring.position.set(x, y - 0.08, z);
      this.scene.add(top, under, ring);
      this.platforms.push({ x, y, z, halfW: w / 2, halfD: d / 2, thickness: 1.4, surface: 'stone' });
    });

    // Softbody Jelly Bounce Pads (deformable vertex spring-mass cushions!)
    // With 2x gravity g = -54 m/s², v0 = sqrt(2 * 54 * 30) = 56.92 launches exactly 30m vertically!
    const JELLY_30M_IMPULSE = Math.sqrt(2 * 54 * 30);
    const jellyDefs: Array<[number, number, number, number]> = [
      [0, groundHeightAt(0, 14), 14, JELLY_30M_IMPULSE],        // launch 30m above meadow
      [0, 23.8, -21, JELLY_30M_IMPULSE],                        // launch 30m above upper spire
      [28, groundHeightAt(28, 12), 12, JELLY_30M_IMPULSE],      // launch 30m near lighthouse
      [-25, groundHeightAt(-25, -14), -14, JELLY_30M_IMPULSE],  // launch 30m in Moss Grove
      [-6, groundHeightAt(-6, -50), -50, JELLY_30M_IMPULSE],    // launch 30m at north cliff
      [14, groundHeightAt(14, 24), 24, JELLY_30M_IMPULSE],      // playful 30m beach bounce pad
    ];

    const jellyColors = ['#4CE0B3', '#FF7FA0', '#FFD166', '#67C6FF', '#B388FF', '#4CE0B3'];
    jellyDefs.forEach(([x, y, z, impulse], idx) => {
      const radius = 2.0;
      const height = 1.15;
      const geo = new THREE.CylinderGeometry(radius * 0.9, radius, height, 20, 4);
      geo.translate(0, height / 2, 0);
      const mat = new THREE.MeshPhysicalMaterial({
        color: jellyColors[idx % jellyColors.length],
        emissive: jellyColors[idx % jellyColors.length],
        emissiveIntensity: 0.22,
        roughness: 0.16,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      const basePositions = Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array);
      this.jellyPads.push({
        mesh,
        basePositions,
        heights: new Float32Array(geo.attributes.position.count),
        pos: new THREE.Vector3(x, y, z),
        radius,
        height,
        squash: 0,
        squashVel: 0,
        bounceImpulse: impulse,
        cooldown: 0,
      });
    });
  }

  private buildRigidBodies() {
    const woodMat = new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.85, metalness: 0.05 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#7D7B75', roughness: 0.92, metalness: 0.04 });
    const orbMat = new THREE.MeshPhysicalMaterial({ color: '#56C2F6', roughness: 0.15, metalness: 0.1, clearcoat: 1.0 });
    const bandMat = new THREE.MeshStandardMaterial({ color: '#3A3A3D', roughness: 0.4, metalness: 0.8 });

    const configs: Array<[number, number, RigidBodyItem['kind'], number]> = [
      [2, 29, 'orb', 0.82],
      [-4, 31, 'crate', 0.72],
      [-6, 30, 'crate', 0.68],
      [11, 24, 'boulder', 0.92],
      [-14, 33, 'barrel', 0.7],
      [-16, 32, 'barrel', 0.7],
      [8, 12, 'orb', 0.85],
      [18, 28, 'orb', 0.78],
      [-34, 29, 'barrel', 0.74],
      [-36, 25, 'crate', 0.74],
      [26, -13, 'boulder', 1.02],
      [22, -20, 'boulder', 0.88],
      [-21, -8, 'boulder', 0.86],
      [2, 19, 'crate', 0.68],
      [39, 18, 'orb', 0.82],
      [-9, 49, 'barrel', 0.66],
    ];

    configs.forEach(([x, z, kind, radius], idx) => {
      let mesh: THREE.Object3D;
      if (kind === 'crate') {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.55, radius * 1.55, radius * 1.55), woodMat);
        (mesh as THREE.Mesh).castShadow = true;
      } else if (kind === 'barrel') {
        const g = new THREE.Group();
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, radius * 1.5, 12), woodMat);
        cyl.castShadow = true;
        const b1 = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.8, 0.06, 6, 14), bandMat);
        b1.rotation.x = Math.PI / 2;
        b1.position.y = radius * 0.4;
        const b2 = b1.clone();
        b2.position.y = -radius * 0.4;
        g.add(cyl, b1, b2);
        mesh = g;
      } else if (kind === 'boulder') {
        mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), stoneMat);
        (mesh as THREE.Mesh).castShadow = true;
      } else {
        mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 16), orbMat);
        (mesh as THREE.Mesh).castShadow = true;
      }
      const startY = (kind === 'barrel' && z > 40 ? 2.6 : groundHeightAt(x, z)) + radius + 0.5;
      mesh.position.set(x, startY, z);
      this.scene.add(mesh);

      this.rigidBodies.push({
        id: idx,
        mesh,
        kind,
        pos: new THREE.Vector3(x, startY, z),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        radius,
        mass: kind === 'boulder' ? 3.2 : kind === 'orb' ? 0.65 : 1.4,
        restitution: kind === 'orb' ? 0.78 : kind === 'boulder' ? 0.25 : 0.38,
        friction: kind === 'orb' ? 0.6 : kind === 'crate' ? 3.8 : 1.8,
      });
    });
  }

  private buildCoins() {
    const collectedSet = new Set(this.progress.collectedIds);
    COIN_SPAWNS.forEach((sp, idx) => {
      const mesh = createCoinMesh(sp.type, this.textures);
      const y = sp.absY !== undefined ? sp.absY : groundHeightAt(sp.x, sp.z) + sp.offsetY;
      const pos = new THREE.Vector3(sp.x, y, sp.z);
      mesh.position.copy(pos);
      const collected = collectedSet.has(sp.id);
      mesh.visible = !collected;
      this.scene.add(mesh);
      this.coins.push({
        id: sp.id,
        type: sp.type,
        mesh,
        homePos: pos.clone(),
        pos: pos.clone(),
        collected,
        magnetized: false,
        phase: idx * 0.43,
        trailTimer: Math.random() * 0.4,
      });
    });
  }

  private buildCloudSea() {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.92,
    });
    // Volumetric layered clouds spanning sky between Y = 65 and Y = 175
    for (let i = 0; i < 48; i++) {
      const y = 70 + (i % 5) * 24 + (Math.random() - 0.5) * 8;
      const a = Math.random() * Math.PI * 2;
      const dist = i < 18 ? 16 + Math.random() * 60 : 50 + Math.random() * 110;
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(9 + Math.random() * 11, 10, 8),
        cloudMat
      );
      puff.scale.set(1.8 + Math.random() * 0.8, 0.42 + Math.random() * 0.2, 1.3 + Math.random() * 0.6);
      puff.position.set(Math.cos(a) * dist, y, -25 + Math.sin(a) * dist);
      this.scene.add(puff);
      this.cloudLayerMeshes.push(puff);
    }
  }

  // --- Public UI Controls ---

  public startGame() {
    this.sound.unlock();
    // Resume at the EXACT last realm and spot where the player stopped!
    const saved = this.progress.savedPhase;
    if (saved) {
      this.phase = saved;
      if (this.progress.savedX !== null && this.progress.savedY !== null && this.progress.savedZ !== null) {
        this.playerPos.set(this.progress.savedX, this.progress.savedY, this.progress.savedZ);
      } else {
        const defaults: Record<ResumablePhase, [number, number, number]> = {
          island: [0, groundHeightAt(0, 34), 34],
          clouds: [0, CLOUD_CASTLE_Y + 0.5, 14],
          diamond: [0, DIAMOND_SKY_Y + 0.5, 10],
          sun_stage: [0, SUN_STAGE_Y + 0.5, 4],
          moon_stage: [0, MOON_STAGE_Y + 0.5, 4],
          mars_stage: [0, MARS_STAGE_Y + 0.5, 8],
          ganymede_stage: [0, GANYMEDE_STAGE_Y + 0.5, 16],
          jupiter_stage: [0, JUPITER_STAGE_Y + 0.5, 28],
          victory: [0, DIAMOND_SKY_Y + 0.5, 10],
        };
        const [dx, dy, dz] = defaults[saved];
        this.playerPos.set(dx, dy, dz);
      }
      const yaw = this.progress.savedYaw ?? Math.PI;
      this.playerYaw = yaw;
      this.camYaw = yaw;
      this.playerVel.set(0, 0, 0);
      this.camLookPos.set(this.playerPos.x, this.playerPos.y + 1.85, this.playerPos.z);
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = this.playerYaw;
      if (saved === 'ganymede_stage') {
        this.ganymedePressureTimer = 0;
        this.oxygenShirtProtected = this.progress.hasAstronautShirt;
      }
      this.emitSnapshot();
      return;
    }

    if (this.progress.collectedIds.length >= TOTAL_HIDDEN_COINS && !this.progress.secretFound) {
      this.triggerCloudAscent();
    } else {
      this.phase = 'island';
      this.saveCheckpoint();
    }
    this.emitSnapshot();
  }

  public setTouchInput(mx: number, mz: number) {
    this.touchMoveX = mx;
    this.touchMoveZ = mz;
  }

  public triggerJump() {
    this.sound.unlock();
    if (this.phase === 'ganymede_stage') {
      if (this.jumpDisabledToastCooldown <= 0) {
        this.jumpDisabledToastCooldown = 2.6;
        this.showToast(
          'crystal_prism',
          'Jumping Disabled on Ganymede',
          'Heavy pressure keeps you grounded — follow the map to find the Keys!'
        );
      }
      return;
    }
    if (
      this.phase !== 'island' &&
      this.phase !== 'clouds' &&
      this.phase !== 'diamond' &&
      this.phase !== 'sun_stage' &&
      this.phase !== 'moon_stage' &&
      this.phase !== 'mars_stage' &&
      this.phase !== 'jupiter_stage'
    )
      return;
    if (this.dialogueOpen) return;

    const maxJumps = 1 + this.progress.upgrades.jump;
    // With 2x gravity g = -54 m/s², v0 = sqrt(2 * 54 * 13) = 37.47 gives an exact 13m vertical jump!
    const BASE_JUMP_13M = Math.sqrt(2 * 54 * 13);
    if (this.isGrounded || this.coyoteTimer > 0) {
      const jumpImp = BASE_JUMP_13M + this.progress.upgrades.jump * 1.8;
      this.playerVel.y = jumpImp;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpsUsed = 1;
      this.squashY = 1.3;
      this.sound.playJump(false);
    } else if (this.jumpsUsed < maxJumps) {
      const jumpImp = BASE_JUMP_13M * 0.94 + this.progress.upgrades.jump * 1.6;
      this.playerVel.y = jumpImp;
      this.jumpsUsed++;
      this.squashY = 1.32;
      this.sound.playJump(true);
      this.effects.spawnCoinBurst(this.playerPos, '#D8F1FF', 10);
    }
  }

  public triggerDash() {
    this.sound.unlock();
    if (
      this.phase !== 'island' &&
      this.phase !== 'clouds' &&
      this.phase !== 'diamond' &&
      this.phase !== 'sun_stage' &&
      this.phase !== 'moon_stage' &&
      this.phase !== 'mars_stage' &&
      this.phase !== 'ganymede_stage' &&
      this.phase !== 'jupiter_stage'
    )
      return;
    if (this.dialogueOpen) return;
    const lvl = this.progress.upgrades.dash;
    if (lvl <= 0 || this.dashCooldown > 0) return;

    this.dashTimer = 0.22;
    this.dashCooldown = Math.max(0.7, 2.0 - lvl * 0.42);
    const spd = 23 + lvl * 4.5;
    this.playerVel.x = Math.sin(this.playerYaw) * spd;
    this.playerVel.z = Math.cos(this.playerYaw) * spd;
    if (this.phase !== 'ganymede_stage') {
      this.playerVel.y = Math.max(this.playerVel.y, 2.5);
    }
    this.sound.playDash();
    this.effects.spawnCoinBurst(
      new THREE.Vector3(this.playerPos.x, this.playerPos.y + 0.9, this.playerPos.z),
      '#FFFFFF',
      12
    );
  }

  public triggerAttack() {
    this.sound.unlock();
    if (this.dialogueOpen) return;
    // On Jupiter (or whenever holding the Launch Gun there), fire plasma bolts at chasing Evil Keys!
    if (this.phase === 'jupiter_stage' || (this.progress.hasLaunchGun && this.phase === 'ganymede_stage')) {
      this.fireLaunchGun();
      return;
    }
    if (this.phase !== 'moon_stage' || this.attackCooldown > 0) return;
    this.attackCooldown = 0.52;
    this.attackPulseTimer = 0.36;
    this.attackPulseMesh.position.set(this.playerPos.x, this.playerPos.y + 0.85, this.playerPos.z);
    this.attackPulseMesh.scale.setScalar(0.6);
    this.attackPulseMesh.visible = true;
    this.sound.playDash();
    this.effects.spawnCoinBurst(
      new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z),
      '#8CE8FF',
      16
    );

    let hitAny = false;
    this.villains.forEach((v) => {
      if (v.defeated) return;
      if (v.pos.distanceTo(this.playerPos) < 10.5) {
        this.damageVillain(v, 1);
        hitAny = true;
      }
    });
    if (!hitAny) {
      this.sound.playJump(true);
    }
  }

  public fireLaunchGun() {
    this.sound.unlock();
    if (!this.progress.hasLaunchGun || this.dialogueOpen || this.gunCooldown > 0) return;
    this.gunCooldown = 0.28;
    this.sound.playBlaster();

    // Base forward direction + generous smart aim-assist toward nearest Evil Key in view!
    const dir = new THREE.Vector3(Math.sin(this.playerYaw), 0, Math.cos(this.playerYaw)).normalize();
    if (this.phase === 'jupiter_stage') {
      let bestKey: EvilKeyRuntime | null = null;
      let bestScore = Infinity;
      this.jupiterEvilKeys.forEach((ek) => {
        if (!ek.alive) return;
        const to = ek.pos.clone().sub(this.playerPos);
        const dist = to.length();
        if (dist > 52) return;
        const horiz = new THREE.Vector3(to.x, 0, to.z).normalize();
        const dot = horiz.dot(dir);
        if (dot > 0.35 || dist < 14) {
          const score = dist * (1.25 - Math.max(0, dot));
          if (score < bestScore) {
            bestScore = score;
            bestKey = ek;
          }
        }
      });
      if (bestKey) {
        const target = (bestKey as EvilKeyRuntime).pos;
        dir.copy(target).sub(new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.4, this.playerPos.z)).normalize();
        this.playerYaw = Math.atan2(dir.x, dir.z);
      }
    }

    const boltMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#FFE87D' })
    );
    const startPos = new THREE.Vector3(
      this.playerPos.x + dir.x * 1.1,
      this.playerPos.y + 1.35,
      this.playerPos.z + dir.z * 1.1
    );
    boltMesh.position.copy(startPos);
    this.scene.add(boltMesh);
    this.gunBolts.push({
      mesh: boltMesh,
      pos: startPos,
      vel: dir.multiplyScalar(48),
      life: 1.5,
    });
    this.effects.spawnCoinBurst(
      new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.3, this.playerPos.z),
      '#9AEBFF',
      8
    );
  }

  private damageVillain(v: MoonVillainRuntime, dmg: number) {
    if (v.defeated) return;
    v.hp = Math.max(0, v.hp - dmg);
    v.hitFlash = 0.32;
    this.sound.playHit();
    this.effects.spawnCoinBurst(
      new THREE.Vector3(v.pos.x, v.pos.y + 2.2, v.pos.z),
      '#FFE066',
      18
    );
    if (v.hp <= 0) {
      v.defeated = true;
      v.rig.root.visible = false;
      this.progress.villainsDefeatedIds = this.villains.filter((item) => item.defeated).map((item) => item.id);
      this.saveProgress();
      this.sound.playVillainDefeat();
      this.effects.spawnCoinBurst(
        new THREE.Vector3(v.pos.x, v.pos.y + 2.6, v.pos.z),
        '#9AEBFF',
        36
      );
      const defeatedNow = this.villains.filter((item) => item.defeated).length;
      if (defeatedNow >= this.villains.length) {
        this.showToast(
          'secret',
          'All 3 Villains Defeated!',
          'Meet the King Of The Satellites at his palace!'
        );
      } else {
        this.showToast(
          'crystal_prism',
          `${v.name} fled!`,
          `${defeatedNow} / ${this.villains.length} villains chased off`
        );
      }
      this.emitSnapshot();
    }
  }

  public triggerCompassPulse() {
    this.sound.unlock();
    if (this.phase !== 'island' || this.compassCooldown > 0) return;
    let nearest: CoinRuntime | null = null;
    let bestD = Infinity;
    for (let i = 0; i < this.coins.length; i++) {
      const c = this.coins[i];
      if (c.collected) continue;
      const d = c.pos.distanceToSquared(this.playerPos);
      if (d < bestD) {
        bestD = d;
        nearest = c;
      }
    }
    if (!nearest) return;

    this.auraBeam.position.set(nearest.pos.x, nearest.pos.y + 28, nearest.pos.z);
    this.auraBeam.visible = true;
    this.auraBeamTimer = 7.5 + this.progress.upgrades.compass * 2.2;
    this.compassCooldown = Math.max(1.0, 2.5 - this.progress.upgrades.compass * 0.5);
    this.sound.playCompassPulse();
    this.showToast(nearest.type, 'Signal detected', `${COIN_TYPE_MAP[nearest.type].name} · ${Math.round(Math.sqrt(bestD))}m away`);
  }

  public triggerCloudAscent() {
    this.sound.unlock();
    if (this.phase === 'ascending' || this.phase === 'clouds') return;
    this.phase = 'ascending';
    this.dialogueOpen = false;
    this.ascentElapsed = 0;
    this.ascentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.sound.playAscentStart();
    this.showToast('secret', 'All skies unlocked', 'Ascending to the floating castle in 10 seconds');
    this.emitSnapshot();
  }

  public interactTalkingCoin() {
    this.sound.unlock();
    if (this.phase !== 'clouds') return;
    this.talkingCoin.root.visible = true;
    const d = this.playerPos.distanceTo(this.talkingCoin.root.position);
    // If the player presses the "Chat with Shivers" button from far away, bring them right before the King!
    if (d > 14) {
      this.playerPos.set(0, CLOUD_CASTLE_Y + 1.8, -61);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.2;
      this.isGrounded = true;
    }
    this.dialogueOpen = true;
    if (!this.hasTriggered110mScene) {
      this.hasTriggered110mScene = true;
      this.currentDialogueId = 'encounter_1';
    } else if (this.palaceUnlocked) {
      this.currentDialogueId = 'palace_unlocked';
    } else if (this.playerPos.z < -75.5) {
      this.currentDialogueId = 'final_question';
    } else {
      this.currentDialogueId = 'intro';
    }
    this.shiverSpike = Math.max(this.shiverSpike, 0.72);
    this.sound.playCoinShiver(0.85);
    this.emitSnapshot();
  }

  public interactActiveTarget() {
    this.sound.unlock();
    if (this.phase === 'clouds') {
      this.interactTalkingCoin();
      return;
    }
    if (this.phase === 'diamond') {
      const target = this.getActiveRealmTarget();
      if (target === 'portal') {
        this.startSunAscent();
        return;
      }
      if (target === 'diamond') {
        this.grantSunMapIfNeeded();
        this.dialogueOpen = true;
        this.currentDialogueId = 'diamond_intro';
        this.diamondPanicSpike = Math.max(this.diamondPanicSpike, 0.72);
        this.sound.playCoinShiver(0.75);
        this.emitSnapshot();
        return;
      }
      this.dialogueOpen = true;
      this.currentDialogueId = this.guardsPassed ? 'guards_open' : 'guards_1';
      this.guardsPanicSpike = Math.max(this.guardsPanicSpike, 0.78);
      this.sound.playCoinShiver(0.8);
      this.emitSnapshot();
      return;
    }
    if (this.phase === 'sun_stage') {
      const target = this.getActiveRealmTarget();
      if (target === 'light') {
        this.dialogueOpen = true;
        this.currentDialogueId = this.moonAwakened ? 'light_moon_done' : 'light_intro';
        this.sound.playCoin('crystal_prism');
        this.emitSnapshot();
        return;
      }
      // Talk to the Nice Sun!
      this.dialogueOpen = true;
      this.currentDialogueId = 'nice_sun_intro';
      this.sound.playCoin('solar_crown');
      this.emitSnapshot();
      return;
    }
    if (this.phase === 'moon_stage') {
      const allDefeated = this.villains.every((v) => v.defeated);
      if (!allDefeated) {
        this.triggerAttack();
        return;
      }
      this.dialogueOpen = true;
      this.currentDialogueId = this.progress.hasAstronautShirt ? 'sat_king_revisit' : 'sat_king_1';
      this.sound.playCoin('crystal_prism');
      this.emitSnapshot();
      return;
    }
    if (this.phase === 'mars_stage') {
      if (!this.progress.marsMonstersCleared) {
        this.dialogueOpen = true;
        this.currentDialogueId = 'mars_bully_1';
        this.marsMonsterPanicSpike = 0.65;
        this.sound.playCoinShiver(0.7);
        this.emitSnapshot();
        return;
      }
      const allKids = this.progress.marsFoundKidIds.length >= MARS_LOST_KIDS.length;
      this.dialogueOpen = true;
      this.currentDialogueId = allKids
        ? 'mars_all_found'
        : this.progress.hasMarsMap
          ? 'mars_child_searching'
          : 'mars_child_1';
      this.sound.playCoin('ember_forge');
      this.emitSnapshot();
      return;
    }
    if (this.phase === 'ganymede_stage' && this.progress.ganymedeCompleted) {
      this.dialogueOpen = true;
      this.currentDialogueId = this.progress.hasLaunchGun ? 'ganymede_core_gun_ready' : 'ganymede_core_win';
      this.sound.playCoin('crystal_prism');
      this.emitSnapshot();
      return;
    }
    if (this.phase === 'jupiter_stage') {
      const allFound = this.progress.jupiterFoundAstronautIds.length >= JUPITER_ASTRONAUTS.length;
      this.dialogueOpen = true;
      this.currentDialogueId = allFound
        ? 'gold_circle_win'
        : this.progress.hasJupiterMap
          ? 'gold_circle_searching'
          : 'gold_circle_1';
      this.sound.playCoin('solar_crown');
      this.emitSnapshot();
    }
  }

  private grantSunMapIfNeeded() {
    if (this.progress.hasSunMap) return;
    this.progress.hasSunMap = true;
    this.saveProgress();
    this.showToast('solar_crown', 'Sun Labyrinth Map Earned', 'Your live map will guide you to the Nice Sun');
  }

  public startMoonAscent() {
    this.sound.unlock();
    if (this.phase === 'moon_ascending' || this.phase === 'moon_stage') return;
    this.dialogueOpen = false;
    this.moonAwakened = true;
    this.progress.moonUnlocked = true;
    this.saveProgress();
    this.moonAscentElapsed = 0;
    this.moonAscentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.sound.playAscentStart();
    this.phase = 'moon_ascending';
    this.showToast('crystal_prism', 'Flying with the Nice Sun', 'Heading to the awakened Moon Stage!');
    this.emitSnapshot();
  }

  public visitSunStage() {
    this.sound.unlock();
    this.playerPos.set(0, SUN_STAGE_Y + 0.5, 4);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'sun_stage';
    this.dialogueOpen = false;
    this.saveCheckpoint();
    this.emitSnapshot();
  }

  public visitMoonStage() {
    this.sound.unlock();
    this.moonAwakened = true;
    this.playerPos.set(0, MOON_STAGE_Y + 0.5, this.villains.every((v) => v.defeated) ? -48 : 4);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'moon_stage';
    this.dialogueOpen = false;
    this.saveCheckpoint();
    this.emitSnapshot();
  }

  public startMarsAscent() {
    this.sound.unlock();
    if (this.phase === 'mars_ascending' || this.phase === 'mars_stage') return;
    this.dialogueOpen = false;
    this.progress.marsUnlocked = true;
    this.saveProgress();
    this.marsAscentElapsed = 0;
    this.marsAscentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.sound.playAscentStart();
    this.phase = 'mars_ascending';
    this.showToast('ember_forge', 'Heading to Mars', 'Save the brave Dust Child from the cowardly monsters!');
    this.emitSnapshot();
  }

  public visitMarsStage() {
    this.sound.unlock();
    this.progress.marsUnlocked = true;
    this.playerPos.set(0, MARS_STAGE_Y + 0.5, 8);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'mars_stage';
    this.dialogueOpen = false;
    this.saveCheckpoint();
    this.emitSnapshot();
  }

  public startGanymedeAscent() {
    this.sound.unlock();
    if (this.phase === 'ganymede_ascending' || this.phase === 'ganymede_stage') return;
    this.dialogueOpen = false;
    this.progress.ganymedeUnlocked = true;
    this.saveProgress();
    this.ganymedeAscentElapsed = 0;
    this.ganymedeAscentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.sound.playAscentStart();
    this.phase = 'ganymede_ascending';
    this.showToast('crystal_prism', 'Launching to Ganymede', 'Find the Keys to unlock the Labyrinth!');
    this.emitSnapshot();
  }

  public visitGanymedeStage() {
    this.sound.unlock();
    this.progress.ganymedeUnlocked = true;
    this.playerPos.set(0, GANYMEDE_STAGE_Y + 0.5, 16);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'ganymede_stage';
    this.dialogueOpen = false;
    this.ganymedePressureTimer = 0;
    this.oxygenShirtProtected = this.progress.hasAstronautShirt;
    this.saveCheckpoint();
    this.emitSnapshot();
  }

  public startJupiterAscent() {
    this.sound.unlock();
    if (this.phase === 'jupiter_ascending' || this.phase === 'jupiter_stage') return;
    this.dialogueOpen = false;
    this.progress.hasLaunchGun = true;
    this.progress.jupiterUnlocked = true;
    this.playerRig.launchGun.visible = true;
    this.saveProgress();
    this.jupiterAscentElapsed = 0;
    this.jupiterAscentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.sound.playBlaster();
    this.sound.playAscentStart();
    this.phase = 'jupiter_ascending';
    this.showToast('solar_crown', 'Launched to Jupiter!', 'Meet the Round Gold Circle & blast evil chasing keys!');
    this.emitSnapshot();
  }

  public visitJupiterStage() {
    this.sound.unlock();
    this.progress.hasLaunchGun = true;
    this.progress.jupiterUnlocked = true;
    this.playerRig.launchGun.visible = true;
    this.playerPos.set(0, JUPITER_STAGE_Y + 0.5, 28);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'jupiter_stage';
    this.dialogueOpen = false;
    this.saveCheckpoint();
    this.emitSnapshot();
  }

  public toggleMoon(force?: boolean) {
    this.sound.unlock();
    const next = force !== undefined ? force : !this.moonAwakened;
    this.moonAwakened = next;
    this.sound.playMoonAwaken(next);
    const orbPos = new THREE.Vector3(0, SUN_STAGE_Y + 2.8, -59);
    this.effects.spawnCoinBurst(orbPos, next ? '#B8D4FF' : '#FFE066', 44);
    this.effects.spawnCoinBurst(
      new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z),
      next ? '#DCEEFF' : '#FFF3B0',
      24
    );
    this.showToast(
      next ? 'crystal_prism' : 'solar_crown',
      next ? 'Moon Awakened' : 'Sun Restored',
      next ? 'Starry silver moonlight fills the labyrinth' : 'Radiant golden sunlight returns'
    );
    this.emitSnapshot();
  }

  public startSunAscent() {
    this.sound.unlock();
    if (this.phase === 'sun_ascending' || this.phase === 'sun_stage') return;
    this.dialogueOpen = false;
    this.grantSunMapIfNeeded();
    this.sunAscentElapsed = 0;
    this.sunAscentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.sound.playAscentStart();
    this.phase = 'sun_ascending';
    this.showToast('solar_crown', 'Portal of the Sun', 'Use your map to spot the Nice Sun!');
    this.emitSnapshot();
  }

  public chooseDialogue(choice: DialogueChoice) {
    this.sound.unlock();
    const node = DIALOGUE_NODES[this.currentDialogueId];
    if (choice.id.startsWith('ask_end')) {
      this.askedWhereEnd = true;
      this.shiverSpike = 1.0;
      this.effects.spawnSweatDrops(this.talkingCoin.root.position, 14);
      this.sound.playCoinShiver(1.0);
    }
    if (choice.shiverSpike !== undefined) {
      if (node?.speaker === 'guard') {
        this.guardsPanicSpike = Math.max(this.guardsPanicSpike, choice.shiverSpike);
        if (choice.shiverSpike > 0.65) {
          this.effects.spawnSweatDrops(this.crystalGuards.root.position, 8);
          this.sound.playCoinShiver(choice.shiverSpike);
        }
      } else if (node?.speaker === 'diamond') {
        this.diamondPanicSpike = Math.max(this.diamondPanicSpike, choice.shiverSpike);
        if (choice.shiverSpike > 0.65) {
          this.effects.spawnSweatDrops(this.cowardlyDiamond.root.position, 10);
          this.sound.playCoinShiver(choice.shiverSpike);
        }
      } else {
        this.shiverSpike = Math.max(this.shiverSpike, choice.shiverSpike);
        if (choice.shiverSpike > 0.7) {
          this.effects.spawnSweatDrops(this.talkingCoin.root.position, 9);
          this.sound.playCoinShiver(1.0);
        }
      }
    }
    if (choice.triggerUnlockPalace && !this.palaceUnlocked) {
      this.palaceUnlocked = true;
      this.sound.playCoin('solar_crown');
      this.effects.spawnCoinBurst(new THREE.Vector3(0, CLOUD_CASTLE_Y + 8, -85), '#FFE066', 36);
      this.showToast('secret', 'Big Palace Unlocked', 'Enter behind Sir Shivers to find the Secret Coin');
      this.cloudBark = { text: 'The golden gates are OPEN! Go find my Secret Coin inside the Big Palace!', mood: 'nervous' };
      this.barkTimer = 5.0;
    }
    if (choice.triggerOpenGuards && !this.guardsPassed) {
      this.guardsPassed = true;
      this.guardsPanicSpike = 1.0;
      this.sound.playCoin('crystal_prism');
      this.effects.spawnCoinBurst(new THREE.Vector3(0, DIAMOND_SKY_Y + 5, -55), '#A5E8FF', 34);
      this.showToast('crystal_prism', 'Guards Stepped Aside', 'Enter to meet Lord Fizz inside the palace');
    }
    if (choice.triggerGrantMap) {
      this.grantSunMapIfNeeded();
    }
    if (choice.triggerEnterSunPortal) {
      this.startSunAscent();
      return;
    }
    if (choice.triggerAwakenMoon) {
      this.toggleMoon(true);
    }
    if (choice.triggerTravelMoon) {
      this.startMoonAscent();
      return;
    }
    if (choice.triggerGrantAstronautShirt) {
      this.progress.hasAstronautShirt = true;
      this.progress.moonUnlocked = true;
      this.progress.marsUnlocked = true;
      if (!this.progress.ownedSkins.includes('diamond_astronaut')) {
        this.progress.ownedSkins.push('diamond_astronaut');
      }
      this.progress.equippedSkin = 'diamond_astronaut';
      const shirtSkin = SKINS.find((s) => s.id === 'diamond_astronaut');
      if (shirtSkin) this.playerRig.applySkin(shirtSkin);
      this.oxygenShirtProtected = true;
      this.oxygenPercent = 100;
      this.saveProgress();
      this.sound.playCoin('secret');
      this.effects.spawnCoinBurst(
        new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.8, this.playerPos.z),
        '#C7F5FF',
        48
      );
      this.showToast(
        'secret',
        'Diamond Astronaut Shirt Equipped!',
        'Full oxygen supply unlocked · Mars route ready!'
      );
    }
    if (choice.triggerTravelMars) {
      this.startMarsAscent();
      return;
    }
    if (choice.triggerScareMarsMonsters) {
      this.progress.marsMonstersCleared = true;
      this.marsMonstersFleeing = true;
      this.marsMonsterFleeTimer = 2.6;
      this.marsMonsterPanicSpike = 1.0;
      this.sound.playVillainDefeat();
      this.effects.spawnCoinBurst(
        new THREE.Vector3(DUST_CHILD_POS.x, DUST_CHILD_POS.y + 2.2, DUST_CHILD_POS.z),
        '#FFD29D',
        36
      );
      this.showToast('ember_forge', 'Monsters Ran Off!', 'Those cowards fled in a cloud of Mars dust!');
      this.saveProgress();
    }
    if (choice.triggerGrantMarsMap) {
      this.progress.hasMarsMap = true;
      this.saveProgress();
      this.sound.playKeyUnlock();
      this.showToast(
        'ember_forge',
        'Digital Mars Map Unlocked',
        'Follow the map dots to rescue all 4 lost dust kids!'
      );
    }
    if (choice.triggerTravelGanymede) {
      this.startGanymedeAscent();
      return;
    }
    if (choice.triggerGrantLaunchGun) {
      this.progress.hasLaunchGun = true;
      this.progress.jupiterUnlocked = true;
      this.playerRig.launchGun.visible = true;
      this.sound.playKeyUnlock();
      this.effects.spawnCoinBurst(
        new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z),
        '#FFE066',
        40
      );
      this.showToast('solar_crown', 'Launch Gun Equipped!', 'Press F on Jupiter to blast evil chasing keys!');
      this.saveProgress();
    }
    if (choice.triggerTravelJupiter) {
      this.startJupiterAscent();
      return;
    }
    if (choice.triggerGrantJupiterMap) {
      this.progress.hasJupiterMap = true;
      this.sound.playKeyUnlock();
      this.showToast(
        'solar_crown',
        'Scrolling Jupiter Map Ready!',
        'Pan & scroll the map to locate all 5 lost astronauts!'
      );
      this.saveProgress();
    }
    if (choice.triggerClaim) {
      this.startDiamondAscent();
      return;
    }
    if (choice.nextNodeId && DIALOGUE_NODES[choice.nextNodeId]) {
      this.currentDialogueId = choice.nextNodeId;
    }
    this.saveCheckpoint();
    this.emitSnapshot();
  }

  private startDiamondAscent() {
    this.dialogueOpen = false;
    this.progress.secretFound = true;
    this.progress.credits += 1000;
    this.saveProgress();
    this.secretCoinMesh.visible = false;
    this.effects.spawnCoinBurst(this.secretCoinMesh.position, '#B8F5FF', 48);
    this.sound.playAscentStart();
    this.diamondAscentElapsed = 0;
    this.diamondAscentStartPos.copy(this.playerPos);
    this.effects.setVortexActive(true, this.playerPos);
    this.phase = 'diamond_ascending';
    this.showToast('secret', 'Secret Coin Found', 'Ascending to the Sky of Diamond');
    this.emitSnapshot();
  }

  public advanceDialogue() {
    this.sound.unlock();
    const node = DIALOGUE_NODES[this.currentDialogueId];
    if (!node) return;
    if (node.autoNextNodeId && DIALOGUE_NODES[node.autoNextNodeId]) {
      this.currentDialogueId = node.autoNextNodeId;
      const nextNode = DIALOGUE_NODES[node.autoNextNodeId];
      if (nextNode.speaker === 'guard' && nextNode.shiverIntensity > 0.65) {
        this.guardsPanicSpike = Math.max(this.guardsPanicSpike, nextNode.shiverIntensity);
        this.effects.spawnSweatDrops(this.crystalGuards.root.position, 8);
        this.sound.playCoinShiver(nextNode.shiverIntensity);
      } else if (nextNode.speaker === 'diamond' && nextNode.shiverIntensity > 0.65) {
        this.diamondPanicSpike = Math.max(this.diamondPanicSpike, nextNode.shiverIntensity);
        this.effects.spawnSweatDrops(this.cowardlyDiamond.root.position, 10);
        this.sound.playCoinShiver(nextNode.shiverIntensity);
      } else if (nextNode.id === 'encounter_4' || nextNode.id === 'encounter_5') {
        this.askedWhereEnd = true;
        this.shiverSpike = 1.0;
        this.effects.spawnSweatDrops(this.talkingCoin.root.position, 12);
        this.sound.playCoinShiver(1.0);
      } else if (nextNode.shiverIntensity > 0.7) {
        this.shiverSpike = Math.max(this.shiverSpike, nextNode.shiverIntensity);
        this.effects.spawnSweatDrops(this.talkingCoin.root.position, 6);
      }
      this.emitSnapshot();
    }
  }

  public playTypeBlip(speaker: DialogueSpeaker, panic = 0) {
    this.sound.unlock();
    this.sound.playTypeBlip(speaker, panic);
  }

  public closeDialogue() {
    this.dialogueOpen = false;
    this.palaceGateTalkCooldown = 2.5;
    this.emitSnapshot();
  }

  public buyUpgrade(id: UpgradeDef['id']) {
    this.sound.unlock();
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const lvl = this.progress.upgrades[id];
    if (lvl >= def.maxLevel) return;
    const cost = def.costs[lvl];
    if (this.progress.credits < cost) return;
    this.progress.credits -= cost;
    this.progress.upgrades[id] = lvl + 1;
    this.sound.playBuy();
    this.saveProgress();
    this.emitSnapshot();
  }

  public selectOrBuySkin(id: SkinDef['id']) {
    this.sound.unlock();
    const def = SKINS.find((s) => s.id === id);
    if (!def) return;
    if (!this.progress.ownedSkins.includes(id)) {
      if (this.progress.credits < def.cost) return;
      this.progress.credits -= def.cost;
      this.progress.ownedSkins.push(id);
      this.sound.playBuy();
    }
    this.progress.equippedSkin = id;
    this.playerRig.applySkin(def);
    this.saveProgress();
    this.emitSnapshot();
  }

  public toggleMute() {
    this.progress.muted = !this.progress.muted;
    this.sound.setMuted(this.progress.muted);
    this.saveProgress();
    this.emitSnapshot();
  }

  public toggleInvertY() {
    this.progress.invertY = !this.progress.invertY;
    this.saveProgress();
    this.emitSnapshot();
  }

  public resetProgress() {
    this.progress = structuredClone(DEFAULT_PROGRESS);
    this.saveProgress();
    this.coins.forEach((c) => {
      c.collected = false;
      c.magnetized = false;
      c.pos.copy(c.homePos);
      c.mesh.position.copy(c.homePos);
      c.mesh.visible = true;
    });
    this.playerRig.applySkin(SKINS[0]);
    this.talkingCoin.root.visible = true;
    this.secretCoinMesh.visible = true;
    this.palaceGateSeal.visible = true;
    this.dialogueOpen = false;
    this.askedWhereEnd = false;
    this.palaceUnlocked = false;
    this.gateOpenProgress = 0;
    this.palaceGateLeft.position.x = -2.82;
    this.palaceGateRight.position.x = 2.82;
    this.wasUnder110m = false;
    this.hasTriggered110mScene = false;
    this.wasUnder50m = false;
    this.hasTriggered50mScene = false;
    this.wasNearPalaceGate = false;
    this.palaceGateTalkCooldown = 0;
    this.shiverSpike = 0;
    this.guardsPassed = false;
    this.guardsOpenProgress = 0;
    this.guardsPanicSpike = 0;
    this.diamondPanicSpike = 0;
    this.moonAwakened = false;
    this.moonMix = 0;
    this.wasNearGuards = false;
    this.wasNearDiamond = false;
    this.wasNearLight = false;
    this.wasNearNiceSun = false;
    this.wasNearSatKing = false;
    this.villains.forEach((v) => {
      v.hp = v.maxHp;
      v.defeated = false;
      v.hitFlash = 0;
      v.pos.copy(v.homePos);
      v.rig.root.position.copy(v.homePos);
      v.rig.root.visible = true;
    });
    this.enemyOrbs.forEach((o) => this.scene.remove(o.mesh));
    this.enemyOrbs = [];
    this.marsMonstersFleeing = false;
    this.marsMonsterFleeTimer = 0;
    this.marsMonsterPanicSpike = 0;
    this.wasNearMarsBully = false;
    this.wasNearDustChild = false;
    this.wasNearGanymedeCore = false;
    this.marsMonsters.forEach((m) => {
      m.pos.copy(m.homePos);
      m.rig.root.position.copy(m.homePos);
      m.rig.root.visible = true;
    });
    this.ganymedeGateOpenProgress = 0;
    this.ganymedeGateMesh.position.y = GANYMEDE_STAGE_Y + 3.1;
    this.ganymedeKeyMeshes.forEach((k) => {
      k.mesh.visible = true;
    });
    this.marsMix = 0;
    this.ganymedeMix = 0;
    this.jupiterMix = 0;
    this.wasNearGoldCircle = false;
    this.playerRig.launchGun.visible = false;
    this.gunBolts.forEach((b) => this.scene.remove(b.mesh));
    this.gunBolts = [];
    this.jupiterEvilKeys.forEach((ek) => {
      ek.alive = true;
      ek.respawnTimer = 0;
      ek.pos.copy(ek.homePos);
      ek.mesh.position.copy(ek.homePos);
      ek.mesh.visible = true;
    });
    this.oxygenPercent = 100;
    this.oxygenShirtProtected = false;
    this.ganymedePressureTimer = 0;
    this.playerPos.set(0, groundHeightAt(0, 34), 34);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'island';
    this.effects.setVortexActive(false, this.playerPos);
    this.emitSnapshot();
  }

  public continueExploring() {
    this.playerPos.set(0, groundHeightAt(0, 34), 34);
    this.playerVel.set(0, 0, 0);
    this.phase = 'island';
    this.dialogueOpen = false;
    this.emitSnapshot();
  }

  public exploreDiamondSky() {
    this.playerPos.set(0, DIAMOND_SKY_Y + 0.5, 10);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.phase = 'diamond';
    this.dialogueOpen = false;
    this.emitSnapshot();
  }

  private showToast(coinType: CoinTypeId | 'secret', title: string, subtitle: string) {
    this.toast = { id: ++this.toastCounter, coinType, title, subtitle };
    this.toastTimer = 2.6;
  }

  // --- Input Binding ---

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    this.keys.add(code);
    if (code === 'Space' && !e.repeat) {
      this.triggerJump();
    } else if ((code === 'ShiftLeft' || code === 'ShiftRight') && !e.repeat) {
      this.triggerDash();
    } else if (code === 'KeyQ' && !e.repeat) {
      this.triggerCompassPulse();
    } else if (code === 'KeyE' && !e.repeat) {
      this.interactActiveTarget();
    } else if (code === 'KeyF' && !e.repeat) {
      this.triggerAttack();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button === 0 || e.button === 2) {
      this.isDragging = true;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.pointerLocked) {
      const sens = 0.0026;
      this.camYaw -= e.movementX * sens;
      const dy = e.movementY * sens * (this.progress.invertY ? -1 : 1);
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy, 0.1, 1.05);
      return;
    }
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastPtrX;
    const dy = e.clientY - this.lastPtrY;
    this.lastPtrX = e.clientX;
    this.lastPtrY = e.clientY;
    this.camYaw -= dx * 0.0055;
    this.camPitch = THREE.MathUtils.clamp(
      this.camPitch + dy * 0.0045 * (this.progress.invertY ? -1 : 1),
      0.08,
      1.08
    );
  };

  private onPointerUp = () => {
    this.isDragging = false;
  };

  private onWheel = (e: WheelEvent) => {
    this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.008, 6.2, 21.0);
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = this.mountEl.clientWidth || window.innerWidth;
    const h = this.mountEl.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onPageLeave = () => {
    this.saveCheckpoint();
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('beforeunload', this.onPageLeave);
    document.addEventListener('visibilitychange', this.onPageLeave);
  }

  // --- Simulation Loop ---

  private loop = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.step(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.loop);
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private step(dt: number) {
    if (
      this.phase === 'island' ||
      this.phase === 'clouds' ||
      this.phase === 'diamond' ||
      this.phase === 'sun_stage' ||
      this.phase === 'moon_stage' ||
      this.phase === 'mars_stage' ||
      this.phase === 'ganymede_stage' ||
      this.phase === 'jupiter_stage'
    ) {
      this.progress.playTimeSec += dt;
      this.checkpointTimer += dt;
      if (this.checkpointTimer >= 1.2) {
        this.checkpointTimer = 0;
        this.saveCheckpoint();
      }
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toast = null;
    }
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.compassCooldown > 0) this.compassCooldown -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.gunCooldown > 0) this.gunCooldown -= dt;
    if (this.evilKeyBumpCooldown > 0) this.evilKeyBumpCooldown -= dt;
    if (this.playerHitCooldown > 0) this.playerHitCooldown -= dt;
    if (this.jumpDisabledToastCooldown > 0) this.jumpDisabledToastCooldown -= dt;
    if (this.attackPulseTimer > 0) {
      this.attackPulseTimer -= dt;
      const p = 1 - this.attackPulseTimer / 0.36;
      this.attackPulseMesh.scale.setScalar(0.6 + p * 6.5);
      (this.attackPulseMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.85);
      if (this.attackPulseTimer <= 0) this.attackPulseMesh.visible = false;
    }
    if (this.auraBeamTimer > 0) {
      this.auraBeamTimer -= dt;
      this.auraBeam.rotation.y += dt * 1.4;
      if (this.auraBeamTimer <= 0) this.auraBeam.visible = false;
    }

    // Rotate golden lighthouse beacon
    this.lighthouseBeam.rotation.y += dt * 0.65;

    // Gentle ocean surface breathing ripple
    this.waterMesh.position.y = WATER_LEVEL + Math.sin(this.elapsed * 1.2) * 0.08;

    // Keep heavenly sky dome centered on camera/player & blend smoothly:
    // Heavenly Gold (0..180m) -> Sky of Diamond (180..268m) -> Blinding Sun / Awakened Moon (268..360m)
    this.skyDome.mesh.position.copy(this.camera.position);
    const cloudMix = THREE.MathUtils.smoothstep(this.playerPos.y, 45, CLOUD_CASTLE_Y - 12);
    const diamondMix = THREE.MathUtils.smoothstep(this.playerPos.y, CLOUD_CASTLE_Y + 14, DIAMOND_SKY_Y - 10);
    const sunMix = THREE.MathUtils.smoothstep(this.playerPos.y, DIAMOND_SKY_Y + 18, SUN_STAGE_Y - 12);
    const inSpaceHeight = this.playerPos.y > SUN_STAGE_Y + 25;
    const moonGoal = inSpaceHeight || (this.moonAwakened && sunMix > 0.2) ? 1 : 0;
    const marsGoal = this.phase === 'mars_stage' || this.playerPos.y > MOON_STAGE_Y + 38 ? 1 : 0;
    const ganyGoal = this.phase === 'ganymede_stage' || this.playerPos.y > MARS_STAGE_Y + 45 ? 1 : 0;
    const jupGoal = this.phase === 'jupiter_stage' || this.playerPos.y > GANYMEDE_STAGE_Y + 55 ? 1 : 0;
    this.moonMix = THREE.MathUtils.damp(this.moonMix, moonGoal, 1.8, dt);
    this.marsMix = THREE.MathUtils.damp(this.marsMix, marsGoal * (1 - ganyGoal) * (1 - jupGoal), 2.0, dt);
    this.ganymedeMix = THREE.MathUtils.damp(this.ganymedeMix, ganyGoal * (1 - jupGoal), 2.0, dt);
    this.jupiterMix = THREE.MathUtils.damp(this.jupiterMix, jupGoal, 2.0, dt);
    this.skyDome.updateMix(diamondMix, sunMix, this.moonMix, this.marsMix, this.ganymedeMix, this.jupiterMix);

    (this.scene.background as THREE.Color).lerpColors(_colorIslandSky, _colorCloudSky, cloudMix);
    (this.scene.background as THREE.Color).lerp(_colorDiamondSky, diamondMix);
    (this.scene.background as THREE.Color).lerp(_colorSunSky, sunMix);
    (this.scene.background as THREE.Color).lerp(_colorMoonSky, this.moonMix);
    (this.scene.background as THREE.Color).lerp(_colorMarsSky, this.marsMix);
    (this.scene.background as THREE.Color).lerp(_colorGanySky, this.ganymedeMix);
    (this.scene.background as THREE.Color).lerp(_colorJupSky, this.jupiterMix);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerpColors(_colorIslandFog, _colorCloudFog, cloudMix);
      this.scene.fog.color.lerp(_colorDiamondFog, diamondMix);
      this.scene.fog.color.lerp(_colorSunFog, sunMix);
      this.scene.fog.color.lerp(_colorMoonFog, this.moonMix);
      this.scene.fog.color.lerp(_colorMarsFog, this.marsMix);
      this.scene.fog.color.lerp(_colorGanyFog, this.ganymedeMix);
      this.scene.fog.color.lerp(_colorJupFog, this.jupiterMix);
      const baseDensity = THREE.MathUtils.lerp(0.0046, 0.0026, cloudMix);
      const diaDensity = THREE.MathUtils.lerp(baseDensity, 0.0018, diamondMix);
      const sunDensity = THREE.MathUtils.lerp(diaDensity, 0.0024, sunMix);
      const moonDensity = THREE.MathUtils.lerp(sunDensity, 0.0032, this.moonMix);
      const marsDensity = THREE.MathUtils.lerp(moonDensity, 0.0052, this.marsMix);
      const ganyDensity = THREE.MathUtils.lerp(marsDensity, 0.0048, this.ganymedeMix);
      this.scene.fog.density = THREE.MathUtils.lerp(ganyDensity, 0.0036, this.jupiterMix);
    }

    // Shift light rig smoothly across Heavenly Gold -> Diamond -> Sun -> Moon -> Mars -> Ganymede -> Jupiter
    this.hemiLight.color.set('#FFF3B8').lerp(_tmpColor.set('#E3F6FF'), diamondMix);
    this.hemiLight.color.lerp(_tmpColor.set('#FFFFFF'), sunMix);
    this.hemiLight.color.lerp(_tmpColor.set('#A8C6FF'), this.moonMix);
    this.hemiLight.color.lerp(_tmpColor.set('#FFAD80'), this.marsMix);
    this.hemiLight.color.lerp(_tmpColor.set('#9CE4FF'), this.ganymedeMix);
    this.hemiLight.color.lerp(_tmpColor.set('#FFD4A3'), this.jupiterMix);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(1.05 + sunMix * 0.48, 0.72, this.moonMix),
      1.05,
      Math.max(this.marsMix, this.ganymedeMix, this.jupiterMix)
    );

    this.keyLight.color.set('#FFEAA6').lerp(_tmpColor.set('#FFFFFF'), diamondMix);
    this.keyLight.color.lerp(_tmpColor.set('#FFF6C2'), sunMix);
    this.keyLight.color.lerp(_tmpColor.set('#B9D2FF'), this.moonMix);
    this.keyLight.color.lerp(_tmpColor.set('#FFC99E'), this.marsMix);
    this.keyLight.color.lerp(_tmpColor.set('#C4F2FF'), this.ganymedeMix);
    this.keyLight.color.lerp(_tmpColor.set('#FFE2B8'), this.jupiterMix);
    this.keyLight.intensity = THREE.MathUtils.lerp(2.25 + sunMix * 0.75, 1.35, this.moonMix * (1 - this.marsMix) * (1 - this.jupiterMix));

    this.rimLight.color.set('#FFD97D').lerp(_tmpColor.set('#9ED8FF'), diamondMix);
    this.rimLight.color.lerp(_tmpColor.set('#FFE066'), sunMix);
    this.rimLight.color.lerp(_tmpColor.set('#7AA2FF'), this.moonMix);
    this.rimLight.color.lerp(_tmpColor.set('#FF8A5B'), this.marsMix);
    this.rimLight.color.lerp(_tmpColor.set('#7CEEFF'), this.ganymedeMix);
    this.rimLight.color.lerp(_tmpColor.set('#FFA65B'), this.jupiterMix);

    // Move clouds gently
    for (let i = 0; i < this.cloudLayerMeshes.length; i++) {
      this.cloudLayerMeshes[i].position.x += dt * (0.6 + (i % 3) * 0.25);
      if (this.cloudLayerMeshes[i].position.x > 160) {
        this.cloudLayerMeshes[i].position.x = -160;
      }
    }

    // Step phase-specific gameplay
    if (this.phase === 'title') {
      // Majestic live scenic camera orbit showcasing the golden lighthouse & heavenly gold sky
      const t = this.elapsed * 0.14;
      this.camera.position.set(Math.sin(t) * 46, 22 + Math.sin(t * 1.5) * 4, Math.cos(t) * 52 + 8);
      this.camera.lookAt(6, 7.5, 0);
    } else if (this.phase === 'ascending') {
      this.stepAscent(dt);
    } else if (this.phase === 'diamond_ascending') {
      this.stepDiamondAscent(dt);
    } else if (this.phase === 'sun_ascending') {
      this.stepSunAscent(dt);
    } else if (this.phase === 'moon_ascending') {
      this.stepMoonAscent(dt);
    } else if (this.phase === 'mars_ascending') {
      this.stepMarsAscent(dt);
    } else if (this.phase === 'ganymede_ascending') {
      this.stepGanymedeAscent(dt);
    } else if (this.phase === 'jupiter_ascending') {
      this.stepJupiterAscent(dt);
    } else {
      this.stepPlayer(dt);
      this.updateCamera(dt);
    }

    // Update physics containers (only heavy island rigid bodies when below clouds)
    if (this.playerPos.y < 90) {
      stepRigidBodies(
        this.rigidBodies,
        dt,
        this.playerPos,
        this.playerVel,
        this.platforms,
        (sx, sz, str) => {
          this.effects.spawnSplash(sx, sz, str);
          this.sound.playSplash(str);
        }
      );
    }
    stepSoftJellyPads(this.jellyPads, dt, this.elapsed);
    stepSoftClothBanners(this.clothBanners, this.elapsed, this.phase === 'clouds' ? 1.35 : 1.0);

    this.stepCoins(dt);
    this.stepTalkingCoin(dt);
    this.stepPalaceAndSecretCoin(dt);
    this.stepDiamondAndSunRealms(dt);
    this.stepMoonStage(dt);
    this.stepMarsStage(dt);
    this.stepGanymedeStage(dt);
    this.stepJupiterStage(dt);
    this.effects.update(
      dt,
      this.elapsed,
      this.playerPos,
      this.phase === 'ascending' ||
        this.phase === 'diamond_ascending' ||
        this.phase === 'sun_ascending' ||
        this.phase === 'moon_ascending' ||
        this.phase === 'mars_ascending' ||
        this.phase === 'ganymede_ascending' ||
        this.phase === 'jupiter_ascending'
    );

    // Keep shadow map frustum centered near player
    this.keyLight.position.set(this.playerPos.x + 36, this.playerPos.y + 52, this.playerPos.z + 32);
    this.keyLight.target.position.copy(this.playerPos);
    this.keyLight.target.updateMatrixWorld();

    // Emit React HUD snapshot ~15 Hz
    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.066) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private stepDiamondAscent(dt: number) {
    this.diamondAscentElapsed += dt;
    const t = Math.min(1, this.diamondAscentElapsed / DIAMOND_ASCENT_DURATION_SEC);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const targetX = 0;
    const targetY = DIAMOND_SKY_Y + 0.5;
    const targetZ = 10;

    const spiralAmp = Math.sin(t * Math.PI) * 5.0;
    this.playerPos.x = THREE.MathUtils.lerp(this.diamondAscentStartPos.x, targetX, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.diamondAscentStartPos.z, targetZ, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.5;
    this.playerPos.y = THREE.MathUtils.lerp(this.diamondAscentStartPos.y, targetY, ease) + Math.sin(t * Math.PI) * 8;
    this.playerYaw = Math.PI + this.elapsed * 4.5 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    for (let i = 0; i < 3; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.6,
        this.playerPos.y - 0.2,
        this.playerPos.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 4,
        -10 - Math.random() * 8,
        (Math.random() - 0.5) * 4,
        Math.random() > 0.35 ? '#C7F5FF' : Math.random() > 0.5 ? '#FFFFFF' : '#FFE066',
        1.0
      );
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58 + Math.sin(t * Math.PI) * 16, 4.5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(
      this.playerPos.x + Math.sin(t * Math.PI * 1.5) * 7,
      this.playerPos.y + 4,
      this.playerPos.z + 18 - t * 4
    );
    if (t < 0.45) {
      this.camera.lookAt(0, CLOUD_CASTLE_Y + 8, -110);
    } else {
      this.camera.lookAt(0, DIAMOND_SKY_Y + 10, -45);
    }

    if (t >= 1) {
      this.phase = 'victory';
      this.playerPos.set(0, DIAMOND_SKY_Y + 0.5, 10);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.24;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#B8F5FF', 42);
      this.sound.playCoin('solar_crown');
      this.emitSnapshot();
    }
  }

  private stepSunAscent(dt: number) {
    this.sunAscentElapsed += dt;
    const t = Math.min(1, this.sunAscentElapsed / SUN_ASCENT_DURATION_SEC);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const targetX = 0;
    const targetY = SUN_STAGE_Y + 0.5;
    const targetZ = 4;

    const spiralAmp = Math.sin(t * Math.PI) * 4.2;
    this.playerPos.x = THREE.MathUtils.lerp(this.sunAscentStartPos.x, targetX, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.sunAscentStartPos.z, targetZ, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.4;
    this.playerPos.y = THREE.MathUtils.lerp(this.sunAscentStartPos.y, targetY, ease) + Math.sin(t * Math.PI) * 9;
    this.playerYaw = Math.PI + this.elapsed * 5.0 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    for (let i = 0; i < 3; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.6,
        this.playerPos.y - 0.2,
        this.playerPos.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 4,
        -10 - Math.random() * 8,
        (Math.random() - 0.5) * 4,
        Math.random() > 0.35 ? '#FFF3A8' : '#FFFFFF',
        1.0
      );
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58 + Math.sin(t * Math.PI) * 18, 4.5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(
      this.playerPos.x + Math.sin(t * Math.PI * 1.5) * 6,
      this.playerPos.y + 4,
      this.playerPos.z + 16 - t * 3
    );
    this.camera.lookAt(0, t < 0.45 ? DIAMOND_SKY_Y + 8 : SUN_STAGE_Y + 4, t < 0.45 ? -86 : -40);

    if (t >= 1) {
      this.phase = 'sun_stage';
      this.playerPos.set(0, SUN_STAGE_Y + 0.5, 4);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.24;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#FFF3B0', 40);
      this.sound.playCoin('solar_crown');
      this.showToast('solar_crown', 'Sun Labyrinth Stage', 'Find The Circle Of Light — or Awaken the Moon');
      this.emitSnapshot();
    }
  }

  private stepDiamondAndSunRealms(dt: number) {
    // Decay cowardice spikes
    if (this.guardsPanicSpike > 0) this.guardsPanicSpike = Math.max(0, this.guardsPanicSpike - dt * 0.25);
    if (this.diamondPanicSpike > 0) this.diamondPanicSpike = Math.max(0, this.diamondPanicSpike - dt * 0.25);

    // Spin the Portal of The Sun rings
    this.portalRingA.rotation.x += dt * 1.4;
    this.portalRingB.rotation.x -= dt * 2.1;

    // Guards animation & open spread
    this.guardsOpenProgress = THREE.MathUtils.damp(this.guardsOpenProgress, this.guardsPassed ? 1 : 0, 2.8, dt);
    const guardDist = this.playerPos.distanceTo(this.crystalGuards.root.position);
    const guardNodePanic =
      this.dialogueOpen && DIALOGUE_NODES[this.currentDialogueId]?.speaker === 'guard'
        ? DIALOGUE_NODES[this.currentDialogueId].shiverIntensity
        : 0;
    const guardProxPanic = this.phase === 'diamond' && guardDist < 22 ? THREE.MathUtils.clamp((22 - guardDist) / 16, 0.2, 0.9) : 0;
    const guardPanic = Math.max(guardNodePanic, guardProxPanic, this.guardsPanicSpike);
    this.crystalGuards.updateGuards(guardPanic, this.guardsOpenProgress, this.elapsed);

    // Lord Fizz (Cowardly Diamond) animation
    const diaDist = this.playerPos.distanceTo(this.cowardlyDiamond.root.position);
    const diaNodePanic =
      this.dialogueOpen && DIALOGUE_NODES[this.currentDialogueId]?.speaker === 'diamond'
        ? DIALOGUE_NODES[this.currentDialogueId].shiverIntensity
        : 0;
    const diaProxPanic = this.phase === 'diamond' && diaDist < 22 ? THREE.MathUtils.clamp((22 - diaDist) / 16, 0.22, 0.95) : 0;
    const diaPanic = Math.max(diaNodePanic, diaProxPanic, this.diamondPanicSpike);
    this.cowardlyDiamond.updateExpression(diaPanic, this.elapsed, this.dialogueOpen && DIALOGUE_NODES[this.currentDialogueId]?.speaker === 'diamond');

    // Carbonated crystal fizzy rising bubbles inside the palace!
    if (this.phase === 'diamond' && Math.random() < dt * 14) {
      this.effects.spawnParticle(
        (Math.random() - 0.5) * 30,
        DIAMOND_SKY_Y + 2 + Math.random() * 2,
        -60 - Math.random() * 44,
        (Math.random() - 0.5) * 0.8,
        2.6 + Math.random() * 2.2,
        (Math.random() - 0.5) * 0.8,
        Math.random() > 0.35 ? '#E8FCFF' : '#B5F3FF',
        0.95
      );
    }

    // Auto-talk encounters in Sky of Diamond & Sun Stage
    if (this.phase === 'diamond') {
      const nearGuards = !this.guardsPassed && this.playerPos.z < -42 && this.playerPos.z > -56 && Math.abs(this.playerPos.x) < 12;
      if (nearGuards && !this.wasNearGuards && !this.dialogueOpen) {
        this.wasNearGuards = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'guards_1';
        this.guardsPanicSpike = Math.max(this.guardsPanicSpike, 0.72);
        this.sound.playCoinShiver(0.75);
        this.emitSnapshot();
      } else if (!nearGuards) {
        this.wasNearGuards = false;
      }

      const nearDiamond = this.guardsPassed && this.playerPos.z < -74 && Math.abs(this.playerPos.x) < 14;
      if (nearDiamond && !this.wasNearDiamond && !this.dialogueOpen) {
        this.wasNearDiamond = true;
        this.grantSunMapIfNeeded();
        this.dialogueOpen = true;
        this.currentDialogueId = 'diamond_intro';
        this.diamondPanicSpike = Math.max(this.diamondPanicSpike, 0.75);
        this.sound.playCoinShiver(0.8);
        this.emitSnapshot();
      } else if (!nearDiamond) {
        this.wasNearDiamond = false;
      }

      // Entering the physical Portal of The Sun in the Secret Room!
      const portalDist = this.playerPos.distanceTo(
        new THREE.Vector3(SUN_PORTAL_POS.x, SUN_PORTAL_POS.y, SUN_PORTAL_POS.z)
      );
      if (portalDist < 4.5 && !this.dialogueOpen) {
        this.startSunAscent();
      }
    }

    // Circle of Light, Nice Sun & Sun Labyrinth wall colors shifting smoothly from radiant Sun to starry Moon
    this.circleOfLight.updateBounce(this.elapsed, this.moonAwakened);
    this.niceSun.updateSun(this.elapsed);
    this.moonPedestalOrb.position.y = SUN_STAGE_Y + 2.85 + Math.sin(this.elapsed * 2.2) * 0.25;
    if (this.sunWallMats.length >= 3) {
      const [floorMat, wallMat, trimMat] = this.sunWallMats;
      floorMat.color.set('#FFF9DF').lerp(_tmpColor.set('#22335C'), this.moonMix);
      floorMat.emissive.set('#FFD966').lerp(_tmpColor.set('#1E3A7A'), this.moonMix);
      floorMat.emissiveIntensity = THREE.MathUtils.lerp(0.42, 0.22, this.moonMix);

      wallMat.color.set('#FFF3BD').lerp(_tmpColor.set('#2D4375'), this.moonMix);
      wallMat.emissive.set('#FFCC33').lerp(_tmpColor.set('#264A91'), this.moonMix);
      wallMat.emissiveIntensity = THREE.MathUtils.lerp(0.38, 0.2, this.moonMix);

      trimMat.color.set('#FFFFFF').lerp(_tmpColor.set('#C9E2FF'), this.moonMix);
      trimMat.emissive.set('#FFE88A').lerp(_tmpColor.set('#6BA0FF'), this.moonMix);
    }

    if (this.phase === 'sun_stage') {
      const niceSunDist = this.playerPos.distanceTo(
        new THREE.Vector3(NICE_SUN_POS.x, NICE_SUN_POS.y, NICE_SUN_POS.z)
      );
      const nearNiceSun = niceSunDist < 9.5;
      if (nearNiceSun && !this.wasNearNiceSun && !this.dialogueOpen) {
        this.wasNearNiceSun = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'nice_sun_intro';
        this.sound.playCoin('solar_crown');
        this.emitSnapshot();
      } else if (!nearNiceSun) {
        this.wasNearNiceSun = false;
      }

      const lightDist = this.playerPos.distanceTo(
        new THREE.Vector3(CIRCLE_OF_LIGHT_POS.x, CIRCLE_OF_LIGHT_POS.y, CIRCLE_OF_LIGHT_POS.z)
      );
      const nearLight = lightDist < 7.2 && !nearNiceSun;
      if (nearLight && !this.wasNearLight && !this.dialogueOpen) {
        this.wasNearLight = true;
        this.dialogueOpen = true;
        this.currentDialogueId = this.moonAwakened ? 'light_moon_done' : 'light_intro';
        this.sound.playCoin('crystal_prism');
        this.emitSnapshot();
      } else if (!nearLight) {
        this.wasNearLight = false;
      }
    }
  }

  private stepMoonAscent(dt: number) {
    this.moonAscentElapsed += dt;
    const t = Math.min(1, this.moonAscentElapsed / MOON_ASCENT_DURATION_SEC);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const targetX = 0;
    const targetY = MOON_STAGE_Y + 0.5;
    const targetZ = 4;

    const spiralAmp = Math.sin(t * Math.PI) * 5.0;
    this.playerPos.x = THREE.MathUtils.lerp(this.moonAscentStartPos.x, targetX, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.moonAscentStartPos.z, targetZ, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.4;
    this.playerPos.y = THREE.MathUtils.lerp(this.moonAscentStartPos.y, targetY, ease) + Math.sin(t * Math.PI) * 10;
    this.playerYaw = Math.PI + this.elapsed * 4.6 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    for (let i = 0; i < 3; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.6,
        this.playerPos.y - 0.2,
        this.playerPos.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 4,
        -10 - Math.random() * 8,
        (Math.random() - 0.5) * 4,
        Math.random() > 0.35 ? '#FFE88A' : '#B8D4FF',
        1.0
      );
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58 + Math.sin(t * Math.PI) * 18, 4.5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(
      this.playerPos.x + Math.sin(t * Math.PI * 1.5) * 6.5,
      this.playerPos.y + 4,
      this.playerPos.z + 18 - t * 4
    );
    this.camera.lookAt(0, t < 0.4 ? SUN_STAGE_Y + 8 : MOON_STAGE_Y + 6, t < 0.4 ? -50 : -45);

    if (t >= 1) {
      this.phase = 'moon_stage';
      this.playerPos.set(0, MOON_STAGE_Y + 0.5, 4);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.26;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#B8D4FF', 42);
      this.sound.playMoonAwaken(true);
      this.showToast(
        'crystal_prism',
        'Moon Stage Reached',
        this.villains.every((v) => v.defeated)
          ? 'Visit the King Of The Satellites!'
          : 'Defeat the 3 villains (Press F, Dash, or Stomp)!'
      );
      this.emitSnapshot();
    }
  }

  private stepMoonStage(dt: number) {
    // Rotate satellite palace dishes, distant Earth & King of Satellites
    this.moonDishes.forEach((d, i) => {
      d.rotation.y = Math.sin(this.elapsed * 0.65 + i * 2.0) * 0.7;
    });
    this.moonEarth.rotation.y += dt * 0.08;
    this.satelliteKing.updateRoyal(this.elapsed);

    if (this.phase !== 'moon_stage') return;

    const allDefeated = this.villains.every((v) => v.defeated);

    // Villain AI + player dash/stomp hits
    for (let i = 0; i < this.villains.length; i++) {
      const v = this.villains[i];
      if (v.defeated) continue;
      if (v.hitFlash > 0) v.hitFlash = Math.max(0, v.hitFlash - dt);

      // Gentle patrol circling in the lunar courtyard
      v.pos.x = v.homePos.x + Math.sin(this.elapsed * 1.15 + v.phase) * 4.2;
      v.pos.z = v.homePos.z + Math.cos(this.elapsed * 0.9 + v.phase) * 2.8;
      v.rig.root.position.copy(v.pos);
      v.rig.root.lookAt(this.playerPos.x, v.pos.y, this.playerPos.z);
      v.rig.updateAnim(this.elapsed + v.phase, v.hp / v.maxHp, v.hitFlash);

      // Fire slow dodgeable purple plasma orbs when player is nearby
      if (!this.dialogueOpen) {
        v.fireCooldown -= dt;
        const dPlayer = v.pos.distanceTo(this.playerPos);
        if (v.fireCooldown <= 0 && dPlayer < 36) {
          v.fireCooldown = 2.8 + Math.random() * 1.4;
          const orbMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.55, 10, 10),
            new THREE.MeshBasicMaterial({ color: '#FF6B9D' })
          );
          const startPos = new THREE.Vector3(v.pos.x, v.pos.y + 2.4, v.pos.z);
          orbMesh.position.copy(startPos);
          this.scene.add(orbMesh);
          const dir = new THREE.Vector3(
            this.playerPos.x - startPos.x,
            0,
            this.playerPos.z - startPos.z
          ).normalize();
          this.enemyOrbs.push({
            mesh: orbMesh,
            pos: startPos,
            vel: dir.multiplyScalar(11.5),
            life: 3.4,
          });
        }

        // Dash ram or Jump-Stomp hit check!
        const horiz = Math.hypot(this.playerPos.x - v.pos.x, this.playerPos.z - v.pos.z);
        if (horiz < 2.8 && v.hitFlash <= 0) {
          if (this.playerPos.y > v.pos.y + 2.2 && this.playerVel.y < -2.0) {
            this.playerVel.y = 32;
            this.damageVillain(v, 1);
          } else if (this.dashTimer > 0) {
            this.damageVillain(v, 1);
          }
        }
      }
    }

    // Update enemy plasma orbs
    for (let i = this.enemyOrbs.length - 1; i >= 0; i--) {
      const o = this.enemyOrbs[i];
      o.life -= dt;
      o.pos.addScaledVector(o.vel, dt);
      o.mesh.position.copy(o.pos);

      const dHit = o.pos.distanceTo(
        new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.1, this.playerPos.z)
      );
      if (dHit < 1.35 && this.playerHitCooldown <= 0 && !this.dialogueOpen) {
        this.playerHitCooldown = 0.7;
        this.playerVel.x = o.vel.x * 0.9;
        this.playerVel.z = o.vel.z * 0.9;
        this.playerVel.y = 14;
        this.sound.playBounce();
        o.life = 0;
      }

      if (o.life <= 0) {
        this.scene.remove(o.mesh);
        this.enemyOrbs.splice(i, 1);
      }
    }

    // Auto-talk with King Of The Satellites once all 3 villains are defeated!
    if (allDefeated) {
      const kingDist = this.playerPos.distanceTo(
        new THREE.Vector3(SATELLITE_KING_POS.x, SATELLITE_KING_POS.y, SATELLITE_KING_POS.z)
      );
      const nearKing = kingDist < 12.5;
      if (nearKing && !this.wasNearSatKing && !this.dialogueOpen) {
        this.wasNearSatKing = true;
        this.dialogueOpen = true;
        this.currentDialogueId = this.progress.hasAstronautShirt ? 'sat_king_revisit' : 'sat_king_1';
        this.sound.playCoin('crystal_prism');
        this.emitSnapshot();
      } else if (!nearKing) {
        this.wasNearSatKing = false;
      }
    }
  }

  private stepMarsAscent(dt: number) {
    this.marsAscentElapsed += dt;
    const t = Math.min(1, this.marsAscentElapsed / MARS_ASCENT_DURATION_SEC);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const spiralAmp = Math.sin(t * Math.PI) * 4.5;
    this.playerPos.x = THREE.MathUtils.lerp(this.marsAscentStartPos.x, 0, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.marsAscentStartPos.z, 8, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.4;
    this.playerPos.y = THREE.MathUtils.lerp(this.marsAscentStartPos.y, MARS_STAGE_Y + 0.5, ease) + Math.sin(t * Math.PI) * 10;
    this.playerYaw = Math.PI + this.elapsed * 4.4 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    for (let i = 0; i < 3; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.6,
        this.playerPos.y - 0.2,
        this.playerPos.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 4,
        -10 - Math.random() * 8,
        (Math.random() - 0.5) * 4,
        Math.random() > 0.4 ? '#FF9E6B' : '#FFD29D',
        1.0
      );
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58 + Math.sin(t * Math.PI) * 16, 4.5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(this.playerPos.x + 6, this.playerPos.y + 4, this.playerPos.z + 18 - t * 4);
    this.camera.lookAt(0, t < 0.45 ? MOON_STAGE_Y + 8 : MARS_STAGE_Y + 4, t < 0.45 ? -40 : -18);

    if (t >= 1) {
      this.phase = 'mars_stage';
      this.playerPos.set(0, MARS_STAGE_Y + 0.5, 8);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.26;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#FFAD80', 38);
      this.sound.playCoin('ember_forge');
      this.saveCheckpoint();
      this.showToast(
        'ember_forge',
        'Arrived on Mars!',
        this.progress.marsMonstersCleared
          ? 'Find every lost dust kid on your digital map!'
          : 'Confront the cowardly monsters kicking the Dust Child!'
      );
      this.emitSnapshot();
    }
  }

  private stepMarsStage(dt: number) {
    this.marsPhobos.rotation.y += dt * 0.14;
    if (this.marsMonsterPanicSpike > 0) {
      this.marsMonsterPanicSpike = Math.max(0, this.marsMonsterPanicSpike - dt * 0.25);
    }

    // Animate brave Dust Child
    this.dustChild.updateChild(this.elapsed, this.progress.marsMonstersCleared);

    // Animate 4 lost dust kids
    const foundSet = new Set(this.progress.marsFoundKidIds);
    this.marsLostKidRigs.forEach((kid) => {
      kid.rig.updateChild(this.elapsed + kid.id, foundSet.has(kid.id));
    });

    // Monsters kicking dust -> fleeing off Mars in panic!
    const bullyPanic = this.marsMonstersFleeing
      ? 1.0
      : this.dialogueOpen && DIALOGUE_NODES[this.currentDialogueId]?.speaker === 'mars_monster'
        ? Math.max(DIALOGUE_NODES[this.currentDialogueId].shiverIntensity, this.marsMonsterPanicSpike)
        : this.marsMonsterPanicSpike;
    this.marsMonsters.forEach((m) => {
      if (!m.rig.root.visible) return;
      if (this.marsMonstersFleeing) {
        m.pos.addScaledVector(m.fleeDir, dt * 26);
        m.rig.root.position.copy(m.pos);
        m.rig.root.lookAt(m.pos.x + m.fleeDir.x * 4, m.pos.y, m.pos.z + m.fleeDir.z * 4);
      }
      m.rig.updateMonster(this.elapsed, bullyPanic, this.marsMonstersFleeing);
    });
    if (this.marsMonstersFleeing) {
      this.marsMonsterFleeTimer -= dt;
      if (this.marsMonsterFleeTimer <= 0) {
        this.marsMonstersFleeing = false;
        this.marsMonsters.forEach((m) => (m.rig.root.visible = false));
      }
    }

    if (this.phase !== 'mars_stage') return;

    // Gentle blowing red Mars dust sparkles
    if (Math.random() < dt * 10) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 44,
        MARS_STAGE_Y + 0.5 + Math.random() * 5,
        this.playerPos.z + (Math.random() - 0.5) * 44,
        3.2 + Math.random() * 2,
        0.4,
        (Math.random() - 0.5) * 1.4,
        '#F29C6B',
        0.9
      );
    }

    const childDist = Math.hypot(this.playerPos.x - DUST_CHILD_POS.x, this.playerPos.z - DUST_CHILD_POS.z);

    // Auto-open confrontation scene when approaching bullying monsters!
    if (!this.progress.marsMonstersCleared) {
      if (childDist < 13 && !this.wasNearMarsBully && !this.dialogueOpen) {
        this.wasNearMarsBully = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'mars_bully_1';
        this.marsMonsterPanicSpike = 0.55;
        this.sound.playCoinShiver(0.7);
        this.emitSnapshot();
      } else if (childDist >= 15) {
        this.wasNearMarsBully = false;
      }
      return;
    }

    // Rescue lost dust kids across Mars craters!
    let newlyFound = false;
    this.marsLostKidRigs.forEach((kid) => {
      if (foundSet.has(kid.id)) return;
      const d = Math.hypot(this.playerPos.x - kid.pos.x, this.playerPos.z - kid.pos.z);
      if (d < 4.8) {
        foundSet.add(kid.id);
        this.progress.marsFoundKidIds = Array.from(foundSet);
        newlyFound = true;
        this.sound.playCoin('solar_crown');
        this.effects.spawnCoinBurst(
          new THREE.Vector3(kid.pos.x, kid.pos.y + 1.8, kid.pos.z),
          '#FFE0A3',
          28
        );
        const totalFound = this.progress.marsFoundKidIds.length;
        if (totalFound >= MARS_LOST_KIDS.length) {
          this.progress.ganymedeUnlocked = true;
          this.showToast('secret', `Found ${kid.name}! All Kids Saved!`, 'Ganymede is unlocked — ready for launch!');
          if (!this.dialogueOpen) {
            this.dialogueOpen = true;
            this.currentDialogueId = 'mars_all_found';
          }
        } else {
          this.showToast('ember_forge', `Found ${kid.name}!`, `${totalFound} / ${MARS_LOST_KIDS.length} dust kids rescued`);
        }
      }
    });
    if (newlyFound) {
      this.saveCheckpoint();
      this.emitSnapshot();
    }

    // Auto-talk when returning to the Dust Child after saving all friends
    if (childDist < 8.5 && !this.wasNearDustChild && !this.dialogueOpen) {
      this.wasNearDustChild = true;
      if (this.progress.marsFoundKidIds.length >= MARS_LOST_KIDS.length) {
        this.dialogueOpen = true;
        this.currentDialogueId = 'mars_all_found';
        this.sound.playCoin('crystal_prism');
        this.emitSnapshot();
      }
    } else if (childDist >= 10) {
      this.wasNearDustChild = false;
    }
  }

  private stepGanymedeAscent(dt: number) {
    this.ganymedeAscentElapsed += dt;
    const t = Math.min(1, this.ganymedeAscentElapsed / GANYMEDE_ASCENT_DURATION_SEC);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const spiralAmp = Math.sin(t * Math.PI) * 5.2;
    this.playerPos.x = THREE.MathUtils.lerp(this.ganymedeAscentStartPos.x, 0, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.ganymedeAscentStartPos.z, 16, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.4;
    this.playerPos.y = THREE.MathUtils.lerp(this.ganymedeAscentStartPos.y, GANYMEDE_STAGE_Y + 0.5, ease) + Math.sin(t * Math.PI) * 10;
    this.playerYaw = Math.PI + this.elapsed * 4.5 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    for (let i = 0; i < 3; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.6,
        this.playerPos.y - 0.2,
        this.playerPos.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 4,
        -10 - Math.random() * 8,
        (Math.random() - 0.5) * 4,
        Math.random() > 0.4 ? '#8FE8FF' : '#FFFFFF',
        1.0
      );
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58 + Math.sin(t * Math.PI) * 16, 4.5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(this.playerPos.x + 6, this.playerPos.y + 4, this.playerPos.z + 18 - t * 4);
    this.camera.lookAt(0, t < 0.45 ? MARS_STAGE_Y + 6 : GANYMEDE_STAGE_Y + 8, t < 0.45 ? -20 : -50);

    if (t >= 1) {
      this.phase = 'ganymede_stage';
      this.playerPos.set(0, GANYMEDE_STAGE_Y + 0.5, 16);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.28;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#9AEBFF', 44);
      this.sound.playMoonAwaken(true);
      this.ganymedePressureTimer = 0;
      this.oxygenPercent = 100;
      this.oxygenShirtProtected = false;
      this.saveCheckpoint();
      this.showToast(
        'crystal_prism',
        'Ganymede Pressure!',
        'Jumping disabled! Find the 3 Keys to enter the Labyrinth!'
      );
      this.emitSnapshot();
    }
  }

  private stepGanymedeStage(dt: number) {
    this.ganymedeJupiter.rotation.y += dt * 0.04;
    this.ganymedeCoreCrystal.rotation.y += dt * 1.1;
    this.ganymedeCoreCrystal.position.y = GANYMEDE_CORE_POS.y + Math.sin(this.elapsed * 2.2) * 0.3;

    // Spin uncollected glowing Ice Keys
    this.ganymedeKeyMeshes.forEach((k) => {
      if (!k.mesh.visible) return;
      k.mesh.rotation.y += dt * 2.1;
      k.mesh.position.y = GANYMEDE_STAGE_Y + 2.1 + Math.sin(this.elapsed * 2.6 + k.id) * 0.25;
    });

    // Slide the locked Labyrinth Gate smoothly open once all 3 Keys are collected!
    const targetGate = this.progress.ganymedeGateOpen ? 1 : 0;
    this.ganymedeGateOpenProgress = THREE.MathUtils.damp(this.ganymedeGateOpenProgress, targetGate, 2.5, dt);
    this.ganymedeGateMesh.position.y = GANYMEDE_STAGE_Y + 3.1 - this.ganymedeGateOpenProgress * 6.8;

    if (this.phase !== 'ganymede_stage') return;

    // Dramatic pressure oxygen dip moment -> Diamond Astronaut Shirt restores FULL 100% oxygen!
    if (this.ganymedePressureTimer < 5.0) {
      this.ganymedePressureTimer += dt;
      if (this.ganymedePressureTimer < 2.2) {
        this.oxygenPercent = Math.max(64, Math.round(100 - (this.ganymedePressureTimer / 2.2) * 36));
        this.oxygenShirtProtected = false;
      } else {
        if (!this.oxygenShirtProtected) {
          this.oxygenShirtProtected = true;
          this.oxygenPercent = 100;
          this.sound.playKeyUnlock();
          this.showToast(
            'secret',
            'Full Oxygen Supply!',
            'The King of Satellites’ Diamond Astronaut Shirt protects you!'
          );
        }
        this.oxygenPercent = 100;
      }
    } else {
      this.oxygenPercent = 100;
      this.oxygenShirtProtected = true;
    }

    // Collect the 3 Keys to enter the Ganymede Labyrinth!
    const keySet = new Set(this.progress.ganymedeKeyIds);
    let collectedAny = false;
    this.ganymedeKeyMeshes.forEach((k) => {
      if (keySet.has(k.id)) return;
      const d = Math.hypot(this.playerPos.x - k.pos.x, this.playerPos.z - k.pos.z);
      if (d < 3.4) {
        keySet.add(k.id);
        this.progress.ganymedeKeyIds = Array.from(keySet);
        k.mesh.visible = false;
        collectedAny = true;
        this.sound.playKeyUnlock();
        this.effects.spawnCoinBurst(k.pos, '#FFE066', 32);
        if (this.progress.ganymedeKeyIds.length >= GANYMEDE_KEYS.length) {
          this.progress.ganymedeGateOpen = true;
          this.showToast(
            'secret',
            'All 3 Keys Found!',
            'The Ganymede Labyrinth Gate is open! Head north!'
          );
        } else {
          this.showToast(
            'crystal_prism',
            `${k.name} Found!`,
            `${this.progress.ganymedeKeyIds.length} / ${GANYMEDE_KEYS.length} Keys collected`
          );
        }
      }
    });
    if (collectedAny) {
      this.saveCheckpoint();
      this.emitSnapshot();
    }

    // Reaching the Core Sanctuary Crystal inside the unlocked Labyrinth!
    if (this.progress.ganymedeGateOpen) {
      const coreDist = Math.hypot(
        this.playerPos.x - GANYMEDE_CORE_POS.x,
        this.playerPos.z - GANYMEDE_CORE_POS.z
      );
      if (coreDist < 4.5 && !this.wasNearGanymedeCore && !this.dialogueOpen) {
        this.wasNearGanymedeCore = true;
        this.progress.ganymedeCompleted = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'ganymede_core_win';
        this.sound.playCoin('secret');
        this.effects.spawnCoinBurst(
          new THREE.Vector3(GANYMEDE_CORE_POS.x, GANYMEDE_CORE_POS.y + 1, GANYMEDE_CORE_POS.z),
          '#9AEBFF',
          56
        );
        this.saveCheckpoint();
        this.emitSnapshot();
      } else if (coreDist >= 7) {
        this.wasNearGanymedeCore = false;
      }
    }
  }

  private stepJupiterAscent(dt: number) {
    this.jupiterAscentElapsed += dt;
    const t = Math.min(1, this.jupiterAscentElapsed / JUPITER_ASCENT_DURATION_SEC);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const spiralAmp = Math.sin(t * Math.PI) * 6.0;
    this.playerPos.x = THREE.MathUtils.lerp(this.jupiterAscentStartPos.x, 0, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.jupiterAscentStartPos.z, 28, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.4;
    this.playerPos.y = THREE.MathUtils.lerp(this.jupiterAscentStartPos.y, JUPITER_STAGE_Y + 0.5, ease) + Math.sin(t * Math.PI) * 14;
    this.playerYaw = Math.PI + this.elapsed * 4.5 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    for (let i = 0; i < 3; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.6,
        this.playerPos.y - 0.2,
        this.playerPos.z + (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 4,
        -10 - Math.random() * 8,
        (Math.random() - 0.5) * 4,
        Math.random() > 0.4 ? '#FFE066' : '#FF9E6B',
        1.0
      );
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58 + Math.sin(t * Math.PI) * 16, 4.5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(this.playerPos.x + 8, this.playerPos.y + 6, this.playerPos.z + 20 - t * 4);
    this.camera.lookAt(0, t < 0.45 ? GANYMEDE_STAGE_Y + 10 : JUPITER_STAGE_Y + 6, t < 0.45 ? -40 : -30);

    if (t >= 1) {
      this.phase = 'jupiter_stage';
      this.playerPos.set(0, JUPITER_STAGE_Y + 0.5, 28);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.28;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#FFE066', 48);
      this.sound.playCoin('solar_crown');
      this.saveCheckpoint();
      this.showToast(
        'solar_crown',
        'Arrived on Jupiter!',
        'Talk to the Round Gold Circle & blast evil keys (F)!'
      );
      this.emitSnapshot();
    }
  }

  private stepJupiterStage(dt: number) {
    this.roundGoldCircle.updateCircle(this.elapsed);
    this.jupiterRedSpot.rotation.z += dt * 0.25;
    this.jupiterStormRings.forEach((r, i) => {
      r.rotation.z += dt * (i % 2 === 0 ? 0.08 : -0.06);
    });

    const foundSet = new Set(this.progress.jupiterFoundAstronautIds);
    this.jupiterAstronautRigs.forEach((a) => {
      a.rig.updateAstronaut(this.elapsed, foundSet.has(a.id));
    });

    // Step player plasma bolts from the Launch Gun
    for (let i = this.gunBolts.length - 1; i >= 0; i--) {
      const b = this.gunBolts[i];
      b.life -= dt;
      b.pos.addScaledVector(b.vel, dt);
      b.mesh.position.copy(b.pos);

      let hit = false;
      for (let j = 0; j < this.jupiterEvilKeys.length; j++) {
        const ek = this.jupiterEvilKeys[j];
        if (!ek.alive) continue;
        if (ek.pos.distanceTo(b.pos) < 2.8) {
          hit = true;
          ek.alive = false;
          ek.mesh.visible = false;
          ek.respawnTimer = this.progress.jupiterCompleted ? 999 : 14;
          this.progress.jupiterEvilKeysDefeated += 1;
          this.progress.credits += 40;
          this.sound.playVillainDefeat();
          this.effects.spawnCoinBurst(ek.pos, '#FFE066', 28);
          this.showToast(
            'ember_forge',
            'Evil Key Blasted!',
            `${this.progress.jupiterEvilKeysDefeated} blasted · +40 credits`
          );
          this.saveCheckpoint();
          this.emitSnapshot();
          break;
        }
      }

      if (hit || b.life <= 0) {
        this.scene.remove(b.mesh);
        this.gunBolts.splice(i, 1);
      }
    }

    if (this.phase !== 'jupiter_stage') return;

    // Evil Keys actively chase the player across Jupiter's storm decks!
    const allFound = this.progress.jupiterFoundAstronautIds.length >= JUPITER_ASTRONAUTS.length;
    this.jupiterEvilKeys.forEach((ek) => {
      if (!ek.alive) {
        if (!allFound) {
          ek.respawnTimer -= dt;
          if (ek.respawnTimer <= 0) {
            ek.alive = true;
            ek.pos.copy(ek.homePos);
            ek.mesh.position.copy(ek.homePos);
            ek.mesh.visible = true;
          }
        }
        return;
      }

      const dPlayer = ek.pos.distanceTo(this.playerPos);
      const target = !this.dialogueOpen && !allFound && dPlayer < 64 ? this.playerPos : ek.homePos;
      const toX = target.x - ek.pos.x;
      const toZ = target.z - ek.pos.z;
      const distXZ = Math.hypot(toX, toZ);
      const spd = target === this.playerPos ? 6.2 : 3.2;
      if (distXZ > 1.2) {
        ek.pos.x += (toX / distXZ) * spd * dt;
        ek.pos.z += (toZ / distXZ) * spd * dt;
      }
      ek.pos.y = THREE.MathUtils.damp(
        ek.pos.y,
        (target === this.playerPos ? this.playerPos.y : ek.homePos.y) + 2.4 + Math.sin(this.elapsed * 3.5 + ek.phase) * 0.55,
        3.5,
        dt
      );
      ek.mesh.position.copy(ek.pos);
      ek.mesh.lookAt(this.playerPos.x, ek.pos.y, this.playerPos.z);

      // Gentle bounce nudge if an evil key bumps the player
      if (!this.dialogueOpen && dPlayer < 2.2 && this.evilKeyBumpCooldown <= 0) {
        this.evilKeyBumpCooldown = 1.6;
        const pushDir = new THREE.Vector3(this.playerPos.x - ek.pos.x, 0, this.playerPos.z - ek.pos.z).normalize();
        this.playerVel.x += pushDir.x * 16;
        this.playerVel.z += pushDir.z * 16;
        this.playerVel.y = Math.max(this.playerVel.y, 11);
        this.sound.playHit();
        this.showToast('coral_sea', 'Evil Key Attack!', 'Press F to blast it with your Launch Gun!');
      }
    });

    // Auto-meet the Round Gold Circle upon approaching the landing plaza
    const circleDist = Math.hypot(
      this.playerPos.x - GOLD_CIRCLE_POS.x,
      this.playerPos.z - GOLD_CIRCLE_POS.z
    );
    if (circleDist < 10.5 && !this.wasNearGoldCircle && !this.dialogueOpen) {
      this.wasNearGoldCircle = true;
      if (!this.progress.hasJupiterMap) {
        this.dialogueOpen = true;
        this.currentDialogueId = 'gold_circle_1';
        this.sound.playCoin('solar_crown');
        this.emitSnapshot();
      } else if (allFound && !this.progress.jupiterCompleted) {
        this.progress.jupiterCompleted = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'gold_circle_win';
        this.sound.playCoin('secret');
        this.effects.spawnCoinBurst(this.roundGoldCircle.root.position, '#FFE066', 58);
        this.saveCheckpoint();
        this.emitSnapshot();
      }
    } else if (circleDist >= 14) {
      this.wasNearGoldCircle = false;
    }

    // Rescue the 5 lost astronauts scattered across Jupiter's storm decks!
    let rescuedAny = false;
    this.jupiterAstronautRigs.forEach((a) => {
      if (foundSet.has(a.id)) return;
      const d = this.playerPos.distanceTo(a.pos);
      if (d < 4.5) {
        foundSet.add(a.id);
        this.progress.jupiterFoundAstronautIds = Array.from(foundSet);
        rescuedAny = true;
        this.progress.credits += 120;
        this.sound.playKeyUnlock();
        this.effects.spawnCoinBurst(new THREE.Vector3(a.pos.x, a.pos.y + 1.8, a.pos.z), '#9AEBFF', 38);
        const count = this.progress.jupiterFoundAstronautIds.length;
        if (count >= JUPITER_ASTRONAUTS.length) {
          this.progress.jupiterCompleted = true;
          this.showToast(
            'secret',
            `All 5 Astronauts Found!`,
            'Return to the Round Gold Circle on the main deck!'
          );
          if (!this.dialogueOpen) {
            this.dialogueOpen = true;
            this.currentDialogueId = 'gold_circle_win';
          }
        } else {
          this.showToast(
            'crystal_prism',
            `Found ${a.name}!`,
            `${count} / ${JUPITER_ASTRONAUTS.length} astronauts rescued · +120 credits`
          );
        }
      }
    });
    if (rescuedAny) {
      this.saveCheckpoint();
      this.emitSnapshot();
    }
  }

  private stepPalaceAndSecretCoin(dt: number) {
    // Slide golden Big Palace gates smoothly open once unlocked via the final question
    const targetGate = this.palaceUnlocked ? 1 : 0;
    this.gateOpenProgress = THREE.MathUtils.damp(this.gateOpenProgress, targetGate, 2.8, dt);
    const slideDist = this.gateOpenProgress * 6.2;
    this.palaceGateLeft.position.x = -2.82 - slideDist;
    this.palaceGateRight.position.x = 2.82 + slideDist;
    this.palaceGateSeal.visible = this.gateOpenProgress < 0.35;
    if (this.palaceGateSeal.visible) {
      this.palaceGateSeal.rotation.y += dt * 1.8;
    }

    // Animate shimmering Secret Diamond Coin inside Sir Shivers' Big Palace
    if (this.secretCoinMesh.visible) {
      this.secretCoinMesh.rotation.y += dt * 1.6;
      this.secretCoinMesh.position.y = SECRET_COIN_POS.y + Math.sin(this.elapsed * 2.4) * 0.35;
      if (this.phase === 'clouds' && Math.random() < dt * 7) {
        this.effects.spawnParticle(
          this.secretCoinMesh.position.x + (Math.random() - 0.5) * 1.8,
          this.secretCoinMesh.position.y + (Math.random() - 0.5) * 1.2,
          this.secretCoinMesh.position.z + (Math.random() - 0.5) * 1.8,
          0,
          1.4 + Math.random() * 1.2,
          0,
          Math.random() > 0.4 ? '#C7F5FF' : '#FFFFFF',
          0.95
        );
      }

      // Collect Secret Diamond Coin inside the Big Palace -> ascend to the Sky of Diamond!
      if (this.phase === 'clouds' && this.palaceUnlocked) {
        const dSecret = this.playerPos.distanceTo(this.secretCoinMesh.position);
        if (dSecret < 3.1) {
          this.startDiamondAscent();
        }
      }
    }

    // Animate floating crystalline diamonds in the Sky of Diamond
    for (let i = 0; i < this.diamondCrystals.length; i++) {
      const c = this.diamondCrystals[i];
      c.rotation.y += dt * (0.25 + (i % 4) * 0.12);
    }

    if (this.palaceGateTalkCooldown > 0) {
      this.palaceGateTalkCooldown = Math.max(0, this.palaceGateTalkCooldown - dt);
    }

    // Automatically start talking when approaching Sir Shivers' Big Palace gate!
    if (this.phase === 'clouds' && !this.palaceUnlocked && !this.progress.secretFound) {
      const nearPalaceGate = this.playerPos.z < -75.5 && Math.abs(this.playerPos.x) < 11.5;
      if (nearPalaceGate && !this.wasNearPalaceGate && !this.dialogueOpen && this.palaceGateTalkCooldown <= 0) {
        this.wasNearPalaceGate = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'palace_approach_1';
        this.shiverSpike = Math.max(this.shiverSpike, 0.92);
        this.effects.spawnSweatDrops(this.talkingCoin.root.position, 10);
        this.sound.playCoinShiver(1.0);
        this.emitSnapshot();
      } else if (!nearPalaceGate) {
        this.wasNearPalaceGate = false;
      }
    } else {
      this.wasNearPalaceGate = false;
    }
  }

  private stepAscent(dt: number) {
    this.ascentElapsed += dt;
    const t = Math.min(1, this.ascentElapsed / ASCENT_DURATION_SEC);
    // Multi-stage dramatic 10-second sky launch curve through the cloud deck
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const targetX = 0;
    const targetY = CLOUD_CASTLE_Y + 0.5;
    const targetZ = 14; // arrival terrace (~86m away from Sir Shivers so player crosses 50m threshold!)

    const spiralAmp = Math.sin(t * Math.PI) * (t < 0.55 ? 6.5 : 2.5);
    this.playerPos.x = THREE.MathUtils.lerp(this.ascentStartPos.x, targetX, ease) + Math.cos(t * Math.PI * 3.0) * spiralAmp;
    this.playerPos.z = THREE.MathUtils.lerp(this.ascentStartPos.z, targetZ, ease) + Math.sin(t * Math.PI * 3.0) * spiralAmp * 0.5;
    this.playerPos.y = THREE.MathUtils.lerp(this.ascentStartPos.y, targetY, ease) + Math.sin(t * Math.PI) * 10;
    this.playerYaw = Math.PI + this.elapsed * 5.2 * (1 - t);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(0.88, 1.24, 0.88);
    this.playerRig.leftArm.rotation.x = -2.6;
    this.playerRig.rightArm.rotation.x = -2.6;

    // Emit roaring golden & sky-white comet trails behind the flying player
    const burstCount = t > 0.2 && t < 0.8 ? 3 : 2;
    for (let i = 0; i < burstCount; i++) {
      this.effects.spawnParticle(
        this.playerPos.x + (Math.random() - 0.5) * 1.8,
        this.playerPos.y - 0.3,
        this.playerPos.z + (Math.random() - 0.5) * 1.8,
        (Math.random() - 0.5) * 4.5,
        -12 - Math.random() * 10,
        (Math.random() - 0.5) * 4.5,
        Math.random() > 0.4 ? '#FFE066' : Math.random() > 0.5 ? '#FFFFFF' : '#88F4FF',
        0.9
      );
    }

    // Dynamic wide-FOV cinematic camera sweep revealing island below -> cloud burst -> floating castle ahead
    const targetFov = 58 + Math.sin(t * Math.PI) * 20;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4.5, dt);
    this.camera.updateProjectionMatrix();

    const orbit = Math.sin(t * Math.PI * 1.8) * (7.5 - t * 3.5);
    const camYOffset = t < 0.45 ? -5 + t * 8 : -1.5 + t * 10;
    this.camera.position.set(
      this.playerPos.x + orbit,
      this.playerPos.y + camYOffset,
      this.playerPos.z + 18 - t * 5
    );
    if (t < 0.52) {
      // Look slightly down & upward through spinning clouds showing island shrinking far below
      this.camera.lookAt(0, this.playerPos.y + 3, this.playerPos.z - 8);
    } else {
      // Reveal the majestic floating castle straight ahead in the clouds!
      this.camera.lookAt(0, CLOUD_CASTLE_Y + 6, -56);
    }

    if (t >= 1) {
      this.phase = 'clouds';
      this.wasUnder50m = false;
      this.hasTriggered50mScene = false;
      this.playerPos.set(0, CLOUD_CASTLE_Y, 14);
      this.playerVel.set(0, 0, 0);
      this.playerYaw = Math.PI;
      this.camYaw = Math.PI;
      this.camPitch = 0.26;
      this.camera.fov = 58;
      this.camera.updateProjectionMatrix();
      this.effects.setVortexActive(false, this.playerPos);
      this.effects.spawnCoinBurst(this.playerPos, '#FFE066', 34);
      this.sound.playCoin('solar_crown');
      this.cloudBark = { text: FAR_BARKS[0], mood: 'boastful' };
      this.barkTimer = 3.8;
      this.emitSnapshot();
    }
  }

  private stepPlayer(dt: number) {
    // Movement input vector relative to camera yaw
    let ix = this.touchMoveX;
    let iz = this.touchMoveZ;
    if (!this.dialogueOpen) {
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz -= 1;
    }

    _fwd.set(Math.sin(this.camYaw), 0, Math.cos(this.camYaw)).normalize();
    _right.set(-_fwd.z, 0, _fwd.x);
    _move.set(0, 0, 0).addScaledVector(_fwd, iz).addScaledVector(_right, ix);
    const hasInput = _move.lengthSq() > 0.01;
    if (hasInput) _move.normalize();

    const maxSpeed = 10.6 + this.progress.upgrades.speed * 2.1;
    const isGliding =
      !this.isGrounded &&
      this.progress.upgrades.glide > 0 &&
      this.keys.has('Space') &&
      this.playerVel.y < -1.2;

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
    } else {
        const accel = this.isGrounded ? 11.5 : 6.8;
      const targetVx = _move.x * maxSpeed * (isGliding ? 1.15 : 1);
      const targetVz = _move.z * maxSpeed * (isGliding ? 1.15 : 1);
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, targetVx, accel, dt);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, targetVz, accel, dt);
    }

    // Smooth facing rotation
    if (hasInput && !this.dialogueOpen) {
      const targetYaw = Math.atan2(_move.x, _move.z);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 13);
    }

    // 2x Gravity (gentler when gliding with Cloud Canopy)
    const gravity = isGliding ? -9.6 : -54.0;
    this.playerVel.y += gravity * dt;
    if (isGliding) {
      this.playerVel.y = Math.max(this.playerVel.y, -4.0 + (this.progress.upgrades.glide - 1) * 0.8);
    }

    // Integrate
    this.playerPos.addScaledVector(this.playerVel, dt);

    // Softbody jelly bounce pad checks (30m mega vertical bounce!)
    for (let i = 0; i < this.jellyPads.length; i++) {
      const pad = this.jellyPads[i];
      const horiz = Math.hypot(this.playerPos.x - pad.pos.x, this.playerPos.z - pad.pos.z);
      if (
        horiz < pad.radius + 0.4 &&
        this.playerPos.y >= pad.pos.y - 0.3 &&
        this.playerPos.y <= pad.pos.y + pad.height + 0.85 &&
        this.playerVel.y <= 1.6 &&
        pad.cooldown <= 0
      ) {
        this.playerVel.y = pad.bounceImpulse;
        this.isGrounded = false;
        this.jumpsUsed = 1;
        pad.squash = 0.68;
        pad.squashVel = 4.6;
        pad.cooldown = 0.25;
        this.squashY = 1.48;
        this.sound.playBounce();
        this.effects.spawnCoinBurst(
          new THREE.Vector3(pad.pos.x, pad.pos.y + pad.height, pad.pos.z),
          '#88F4FF',
          22
        );
      }
    }

    // Support collision (terrain on island, platforms in sky & spires)
    const includeTerrain = this.playerPos.y < 80;
    const sup = findHighestSupport(
      this.playerPos.x,
      this.playerPos.z,
      this.playerPos.y,
      this.platforms,
      includeTerrain,
      0.38
    );

    if (this.playerPos.y <= sup.y) {
      const wasAir = !this.isGrounded && this.playerVel.y < -5.5;
      this.playerPos.y = sup.y;
      this.playerVel.y = 0;
      this.isGrounded = true;
      this.coyoteTimer = 0.14;
      this.jumpsUsed = 0;
      this.activePlatform = sup.platform;
      if (wasAir) {
        this.squashY = 0.76;
        const surf = getSurfaceType(this.playerPos.x, this.playerPos.y, this.playerPos.z, this.activePlatform);
        if (surf === 'sand') this.effects.spawnSandPuff(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        this.sound.playFootstep(surf);
      }
    } else {
      this.isGrounded = false;
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.activePlatform = null;
    }

    // Island outer perimeter boundary, Big Palace gate lock, or Sky realm fall-safety resets
    if (this.phase === 'clouds') {
      // Keep the locked golden palace gate solid until Sir Shivers opens it!
      if (!this.palaceUnlocked && this.playerPos.z < -83.2 && Math.abs(this.playerPos.x) < 7.5) {
        this.playerPos.z = -83.2;
        this.playerVel.z = Math.max(0, this.playerVel.z);
        if (!this.dialogueOpen && this.palaceGateTalkCooldown <= 0 && !this.progress.secretFound) {
          this.dialogueOpen = true;
          this.currentDialogueId = 'palace_approach_1';
          this.shiverSpike = Math.max(this.shiverSpike, 0.95);
          this.effects.spawnSweatDrops(this.talkingCoin.root.position, 10);
          this.sound.playCoinShiver(1.0);
          this.emitSnapshot();
        }
      }
      if (this.playerPos.y < CLOUD_CASTLE_Y - 18) {
        this.playerPos.set(0, CLOUD_CASTLE_Y + 2, 12);
        this.playerVel.set(0, 0, 0);
      }
    } else if (this.phase === 'diamond' || this.phase === 'victory') {
      // Crystal Guards are too strong to shove past until you out-talk them!
      if (
        this.phase === 'diamond' &&
        !this.guardsPassed &&
        this.playerPos.z < -53.2 &&
        Math.abs(this.playerPos.x) < 9.5
      ) {
        this.playerPos.z = -53.2;
        this.playerVel.z = Math.max(0, this.playerVel.z);
      }
      if (this.playerPos.y < DIAMOND_SKY_Y - 22) {
        this.playerPos.set(0, DIAMOND_SKY_Y + 1, 10);
        this.playerVel.set(0, 0, 0);
      }
    } else if (this.phase === 'sun_stage') {
      // Push player smoothly out of Sun Labyrinth walls
      const pRad = 0.72;
      for (let i = 0; i < this.mazeWalls.length; i++) {
        const w = this.mazeWalls[i];
        if (this.playerPos.y >= w.maxY - 0.1) continue;
        const dx = this.playerPos.x - w.x;
        const dz = this.playerPos.z - w.z;
        const ox = w.halfW + pRad - Math.abs(dx);
        const oz = w.halfD + pRad - Math.abs(dz);
        if (ox > 0 && oz > 0) {
          if (ox < oz) {
            this.playerPos.x += dx >= 0 ? ox : -ox;
            this.playerVel.x = 0;
          } else {
            this.playerPos.z += dz >= 0 ? oz : -oz;
            this.playerVel.z = 0;
          }
        }
      }
      if (this.playerPos.y < SUN_STAGE_Y - 18) {
        this.playerPos.set(0, SUN_STAGE_Y + 1, 4);
        this.playerVel.set(0, 0, 0);
      }
    } else if (this.phase === 'moon_stage') {
      // Keep player outside Satellite Palace until all 3 villains are defeated
      if (
        !this.villains.every((v) => v.defeated) &&
        this.playerPos.z < -42.5 &&
        Math.abs(this.playerPos.x) < 24
      ) {
        this.playerPos.z = -42.5;
        this.playerVel.z = Math.max(0, this.playerVel.z);
      }
      if (this.playerPos.y < MOON_STAGE_Y - 22) {
        this.playerPos.set(0, MOON_STAGE_Y + 1, 4);
        this.playerVel.set(0, 0, 0);
      }
    } else if (this.phase === 'mars_stage') {
      this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -42, 42);
      this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -80, 18);
      if (this.playerPos.y < MARS_STAGE_Y - 22) {
        this.playerPos.set(0, MARS_STAGE_Y + 1, 8);
        this.playerVel.set(0, 0, 0);
      }
    } else if (this.phase === 'ganymede_stage') {
      // Solid ice labyrinth wall collisions (gate opens once all 3 Keys are found!)
      const pRad = 0.72;
      for (let i = 0; i < this.ganymedeWalls.length; i++) {
        const w = this.ganymedeWalls[i];
        const isGateWall = Math.abs(w.x) < 0.2 && Math.abs(w.z + 10) < 0.2;
        if (isGateWall && this.progress.ganymedeGateOpen) continue;
        const dx = this.playerPos.x - w.x;
        const dz = this.playerPos.z - w.z;
        const ox = w.halfW + pRad - Math.abs(dx);
        const oz = w.halfD + pRad - Math.abs(dz);
        if (ox > 0 && oz > 0) {
          if (ox < oz) {
            this.playerPos.x += dx >= 0 ? ox : -ox;
            this.playerVel.x = 0;
          } else {
            this.playerPos.z += dz >= 0 ? oz : -oz;
            this.playerVel.z = 0;
          }
        }
      }
      if (this.playerPos.y < GANYMEDE_STAGE_Y - 22) {
        this.playerPos.set(0, GANYMEDE_STAGE_Y + 1, 16);
        this.playerVel.set(0, 0, 0);
      }
    } else if (this.phase === 'jupiter_stage') {
      if (this.playerPos.y < JUPITER_STAGE_Y - 30) {
        this.playerPos.set(0, JUPITER_STAGE_Y + 1, 28);
        this.playerVel.set(0, 0, 0);
      }
    } else {
      const dist = Math.hypot(this.playerPos.x, this.playerPos.z);
      if (dist > 80) {
        this.playerPos.x *= 80 / dist;
        this.playerPos.z *= 80 / dist;
      }
      // Gentle buoyancy if swimming deep
      if (this.playerPos.y < WATER_LEVEL - 0.55) {
        this.playerPos.y = WATER_LEVEL - 0.55;
        this.playerVel.y = Math.max(this.playerVel.y, 0);
      }
    }

    // Water & ripple effects
    this.wasInWater = this.inWater;
    this.inWater = this.playerPos.y < 80 && this.playerPos.y < WATER_LEVEL + 0.12;
    if (!this.wasInWater && this.inWater) {
      this.effects.spawnSplash(this.playerPos.x, this.playerPos.z, 0.85);
      this.sound.playSplash(0.8);
    }

    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (this.inWater && horizSpeed > 1.2) {
      this.rippleTimer += dt;
      if (this.rippleTimer > 0.24) {
        this.rippleTimer = 0;
        this.effects.spawnRipple(this.playerPos.x, this.playerPos.z, 2.8);
        this.sound.playFootstep('water');
      }
    }

    // Footprints in golden sand & footsteps audio
    if (this.isGrounded && horizSpeed > 1.8) {
      this.walkCycle += dt * horizSpeed * 1.15;
      this.footprintTimer += dt * horizSpeed;
      if (this.footprintTimer > 2.15) {
        this.footprintTimer = 0;
        const surf = getSurfaceType(this.playerPos.x, this.playerPos.y, this.playerPos.z, this.activePlatform);
        this.sound.playFootstep(surf);
        if (surf === 'sand') {
          this.effects.spawnFootprint(this.playerPos.x, this.playerPos.y, this.playerPos.z, this.playerYaw);
          this.effects.spawnSandPuff(this.playerPos.x, this.playerPos.y, this.playerPos.z);
        }
      }
    } else if (!this.isGrounded) {
      this.walkCycle += dt * 3;
    }

    // Squash & stretch spring return
    const f = -160 * (this.squashY - 1) - 14 * this.squashVel;
    this.squashVel += f * dt;
    this.squashY += this.squashVel * dt;
    const invXZ = 1 / Math.sqrt(Math.max(0.5, this.squashY));

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(invXZ, this.squashY, invXZ);
    this.playerRig.gliderCanopy.visible = isGliding;

    // Articulated limb swing
    const swingAmp = this.isGrounded ? Math.min(0.85, horizSpeed * 0.085) : 0.45;
    this.playerRig.leftLeg.rotation.x = Math.sin(this.walkCycle) * swingAmp;
    this.playerRig.rightLeg.rotation.x = -Math.sin(this.walkCycle) * swingAmp;
    this.playerRig.leftArm.rotation.x = isGliding ? -2.4 : -Math.sin(this.walkCycle) * swingAmp * 0.85;
    this.playerRig.rightArm.rotation.x = isGliding ? -2.4 : Math.sin(this.walkCycle) * swingAmp * 0.85;
    this.playerRig.capeOrScarf.rotation.x = 0.25 + Math.min(0.9, horizSpeed * 0.07) + Math.sin(this.elapsed * 8) * 0.08;

    // Grounded contact shadow height
    this.playerRig.contactShadow.position.y = Math.max(0.04, sup.y - this.playerPos.y + 0.04);
    const heightAbove = Math.max(0, this.playerPos.y - sup.y);
    const sScale = THREE.MathUtils.clamp(1 - heightAbove * 0.07, 0.35, 1.0);
    this.playerRig.contactShadow.scale.setScalar(sScale);
  }

  private updateCamera(dt: number) {
    _lookGoal.set(this.playerPos.x, this.playerPos.y + 1.85, this.playerPos.z);
    if (this.dialogueOpen) {
      const spk = DIALOGUE_NODES[this.currentDialogueId]?.speaker;
      if (spk === 'guard') {
        _lookGoal.lerp(this.crystalGuards.root.position, 0.62);
      } else if (spk === 'diamond') {
        _lookGoal.lerp(this.cowardlyDiamond.root.position, 0.62);
      } else if (spk === 'light') {
        _lookGoal.lerp(this.circleOfLight.root.position, 0.62);
      } else if (spk === 'nice_sun') {
        _lookGoal.lerp(this.niceSun.root.position, 0.62);
      } else if (spk === 'satellite_king') {
        _lookGoal.lerp(this.satelliteKing.root.position, 0.62);
      } else if (spk === 'mars_monster') {
        _lookGoal.lerp(this.marsMonsters[0]?.rig.root.position || this.dustChild.root.position, 0.58);
      } else if (spk === 'dust_child') {
        _lookGoal.lerp(this.dustChild.root.position, 0.62);
      } else if (spk === 'ganymede_core') {
        _lookGoal.lerp(this.ganymedeCoreCrystal.position, 0.62);
      } else if (spk === 'gold_circle') {
        _lookGoal.lerp(this.roundGoldCircle.root.position, 0.62);
      } else {
        // Frame both the quiet player & shivering Sir Shivers in comedy framing!
        _lookGoal.lerp(this.talkingCoin.root.position, 0.62);
      }
    }
    this.camLookPos.lerp(_lookGoal, 1 - Math.exp(-10 * dt));

    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist;
    _camGoal.set(
      this.camLookPos.x - Math.sin(this.camYaw) * horiz,
      this.camLookPos.y + vert,
      this.camLookPos.z - Math.cos(this.camYaw) * horiz
    );

    if (_camGoal.y < 80) {
      const groundAtCam = groundHeightAt(_camGoal.x, _camGoal.z);
      if (_camGoal.y < Math.max(WATER_LEVEL + 0.8, groundAtCam + 1.4)) {
        _camGoal.y = Math.max(WATER_LEVEL + 0.8, groundAtCam + 1.4);
      }
    }

    this.camera.position.lerp(_camGoal, 1 - Math.exp(-11 * dt));
    this.camera.lookAt(this.camLookPos);
  }

  private stepCoins(dt: number) {
    const magnetRadius = 4.4 + this.progress.upgrades.magnet * 2.6;
    const pickupRadius = 1.75;

    for (let i = 0; i < this.coins.length; i++) {
      const c = this.coins[i];
      if (c.collected) continue;

      c.mesh.rotation.y += dt * 2.3;
      const bobY = c.homePos.y + Math.sin(this.elapsed * 2.4 + c.phase) * 0.22;

      const dSq = c.pos.distanceToSquared(this.playerPos);
      if (!c.magnetized && dSq < magnetRadius * magnetRadius && this.phase === 'island') {
        c.magnetized = true;
      }

      if (c.magnetized) {
        c.pos.lerp(new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.1, this.playerPos.z), 1 - Math.exp(-10 * dt));
        // Emit rich coin trail particles while pulled!
        this.effects.spawnParticle(
          c.pos.x,
          c.pos.y,
          c.pos.z,
          (Math.random() - 0.5) * 0.8,
          Math.random() * 0.8,
          (Math.random() - 0.5) * 0.8,
          COIN_TYPE_MAP[c.type].color,
          0.42
        );
      } else {
        c.pos.y = bobY;
        // Rising shimmer glint trails so hidden coins are fun & easy to spot up to 46m away
        if (dSq < 2116) {
          c.trailTimer -= dt;
          if (c.trailTimer <= 0) {
            c.trailTimer = c.type === 'solar_crown' ? 0.1 : 0.24;
            this.effects.spawnParticle(
              c.pos.x + (Math.random() - 0.5) * 0.45,
              c.pos.y + 0.15,
              c.pos.z + (Math.random() - 0.5) * 0.45,
              0,
              1.6 + Math.random() * 1.4,
              0,
              COIN_TYPE_MAP[c.type].rimColor,
              0.92
            );
          }
        }
      }
      c.mesh.position.copy(c.pos);

      if (c.pos.distanceToSquared(new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z)) < pickupRadius * pickupRadius) {
        c.collected = true;
        c.mesh.visible = false;
        this.progress.collectedIds.push(c.id);
        const def = COIN_TYPE_MAP[c.type];
        this.progress.credits += def.creditValue;
        this.saveProgress();
        this.sound.playCoin(c.type);
        this.effects.spawnCoinBurst(c.pos, def.color, c.type === 'solar_crown' ? 28 : 16);

        const countNow = this.progress.collectedIds.length;
        this.showToast(
          c.type,
          def.name,
          `${countNow} / ${TOTAL_HIDDEN_COINS} · +${def.creditValue} credits`
        );

        if (countNow >= TOTAL_HIDDEN_COINS && this.phase === 'island') {
          this.triggerCloudAscent();
        }
      }
    }
  }

  private stepTalkingCoin(dt: number) {
    if (!this.talkingCoin.root.visible) return;
    if (this.shiverSpike > 0) {
      this.shiverSpike = Math.max(0, this.shiverSpike - dt * 0.28);
    }

    const dist = this.playerPos.distanceTo(this.talkingCoin.root.position);
    const isUnder110 = this.phase === 'clouds' && dist < 110;
    const isUnder50 = this.phase === 'clouds' && dist < 50;

    // Sir Shivers starts talking the moment you approach within 110m: "WHAT DO YOU... WANT?"
    if (isUnder110 && !this.wasUnder110m) {
      this.wasUnder110m = true;
      if (!this.hasTriggered110mScene && !this.progress.secretFound && !this.dialogueOpen) {
        this.hasTriggered110mScene = true;
        this.dialogueOpen = true;
        this.currentDialogueId = 'encounter_1';
        this.shiverSpike = Math.max(this.shiverSpike, 0.58);
        this.sound.playCoinShiver(0.65);
        this.emitSnapshot();
      }
    } else if (!isUnder110) {
      this.wasUnder110m = false;
    }

    // Intense coward panic & shivering burst whenever the player crosses under 50m!
    if (isUnder50 && !this.wasUnder50m) {
      this.wasUnder50m = true;
      this.shiverSpike = Math.max(this.shiverSpike, 0.96);
      this.effects.spawnSweatDrops(this.talkingCoin.root.position, 12);
      this.sound.playCoinShiver(1.0);
      if (!this.hasTriggered50mScene && !this.progress.secretFound) {
        this.hasTriggered50mScene = true;
        if (!this.dialogueOpen) {
          this.cloudBark = { text: CLOSE_COWARD_BARKS[0], mood: 'panicked' };
          this.barkTimer = 3.6;
        }
      } else if (!this.dialogueOpen) {
        this.cloudBark = { text: CLOSE_COWARD_BARKS[0], mood: 'panicked' };
        this.barkTimer = 3.6;
      }
    } else if (!isUnder50) {
      this.wasUnder50m = false;
    }

    // Coward panic activates strongly whenever distance is UNDER 50 metres!
    const proximityPanic = isUnder50
      ? THREE.MathUtils.clamp((50 - dist) / 36, 0.32, 1.0)
      : 0;
    const nodePanic =
      this.dialogueOpen && DIALOGUE_NODES[this.currentDialogueId]
        ? DIALOGUE_NODES[this.currentDialogueId].shiverIntensity
        : 0;

    const totalPanic = Math.max(proximityPanic, nodePanic, this.shiverSpike);
    // Physically recoil backward slightly inside the pedestal when cowardly & scared
    const recoilZ = TALKING_COIN_POS.z - totalPanic * 1.6;
    this.talkingCoin.root.position.z = THREE.MathUtils.damp(this.talkingCoin.root.position.z, recoilZ, 6, dt);
    this.talkingCoin.updateExpression(totalPanic, this.elapsed, this.dialogueOpen);

    // Emit nervous flying sweat drops & rattling chatter when under 50m!
    if (this.phase === 'clouds' && totalPanic > 0.3) {
      if (Math.random() < dt * (3.2 + totalPanic * 7.5)) {
        this.effects.spawnSweatDrops(this.talkingCoin.root.position, 1);
      }
      if (dist < 42 && totalPanic > 0.4) {
        this.sound.playCoinShiver(totalPanic);
      }
    }

    // Nonstop funny talkative barks while approaching inside the cloud castle
    if (this.phase === 'clouds' && !this.dialogueOpen) {
      this.barkTimer -= dt;
      if (this.barkTimer <= 0) {
        if (isUnder50) {
          const line = CLOSE_COWARD_BARKS[Math.floor(Math.random() * CLOSE_COWARD_BARKS.length)];
          this.cloudBark = { text: line, mood: dist < 26 ? 'panicked' : 'nervous' };
        } else {
          const line = FAR_BARKS[Math.floor(Math.random() * FAR_BARKS.length)];
          this.cloudBark = { text: line, mood: 'boastful' };
        }
        this.barkTimer = isUnder50 ? 3.2 : 3.9;
      }
    }
  }

  private getCountsByType(): Record<CoinTypeId, number> {
    const counts = {} as Record<CoinTypeId, number>;
    COIN_TYPES.forEach((t) => (counts[t.id] = 0));
    const set = new Set(this.progress.collectedIds);
    COIN_SPAWNS.forEach((s) => {
      if (set.has(s.id)) counts[s.type]++;
    });
    return counts;
  }

  private getActiveRealmTarget(): GameSnapshot['activeRealmTarget'] {
    if (this.phase === 'clouds') return 'coin';
    if (this.phase === 'diamond') {
      const dPortal = this.playerPos.distanceTo(
        new THREE.Vector3(SUN_PORTAL_POS.x, SUN_PORTAL_POS.y, SUN_PORTAL_POS.z)
      );
      if (dPortal < 15 || this.playerPos.x > 16) return 'portal';
      if (this.guardsPassed) return 'diamond';
      return 'guards';
    }
    if (this.phase === 'sun_stage') {
      const dLight = this.playerPos.distanceTo(
        new THREE.Vector3(CIRCLE_OF_LIGHT_POS.x, CIRCLE_OF_LIGHT_POS.y, CIRCLE_OF_LIGHT_POS.z)
      );
      const dNiceSun = this.playerPos.distanceTo(
        new THREE.Vector3(NICE_SUN_POS.x, NICE_SUN_POS.y, NICE_SUN_POS.z)
      );
      return dLight < dNiceSun && dLight < 8.5 ? 'light' : 'nice_sun';
    }
    if (this.phase === 'moon_stage') return 'satellite_king';
    if (this.phase === 'mars_stage') {
      return this.progress.marsMonstersCleared ? 'dust_child' : 'mars_monster';
    }
    if (this.phase === 'ganymede_stage') return 'ganymede_core';
    if (this.phase === 'jupiter_stage') return 'gold_circle';
    return null;
  }

  private emitSnapshot() {
    const distTalking = this.playerPos.distanceTo(
      new THREE.Vector3(TALKING_COIN_POS.x, TALKING_COIN_POS.y, TALKING_COIN_POS.z)
    );
    const distGuards = this.playerPos.distanceTo(
      new THREE.Vector3(GUARDS_POS.x, GUARDS_POS.y, GUARDS_POS.z)
    );
    const distDiamond = this.playerPos.distanceTo(
      new THREE.Vector3(COWARDLY_DIAMOND_POS.x, COWARDLY_DIAMOND_POS.y, COWARDLY_DIAMOND_POS.z)
    );
    const distLight = this.playerPos.distanceTo(
      new THREE.Vector3(CIRCLE_OF_LIGHT_POS.x, CIRCLE_OF_LIGHT_POS.y, CIRCLE_OF_LIGHT_POS.z)
    );
    const distNiceSun = this.playerPos.distanceTo(
      new THREE.Vector3(NICE_SUN_POS.x, NICE_SUN_POS.y, NICE_SUN_POS.z)
    );
    const distSatKing = this.playerPos.distanceTo(
      new THREE.Vector3(SATELLITE_KING_POS.x, SATELLITE_KING_POS.y, SATELLITE_KING_POS.z)
    );
    const distSecret = this.playerPos.distanceTo(
      new THREE.Vector3(SECRET_COIN_POS.x, SECRET_COIN_POS.y, SECRET_COIN_POS.z)
    );

    const activeTarget = this.getActiveRealmTarget();
    const activeNodeSpeaker = this.dialogueOpen ? DIALOGUE_NODES[this.currentDialogueId]?.speaker : undefined;
    const contextDist =
      activeNodeSpeaker === 'guard' || (this.phase === 'diamond' && !this.guardsPassed)
        ? distGuards
        : activeNodeSpeaker === 'diamond' || (this.phase === 'diamond' && this.guardsPassed)
          ? distDiamond
          : activeNodeSpeaker === 'light'
            ? distLight
            : activeNodeSpeaker === 'nice_sun' || this.phase === 'sun_stage'
              ? distNiceSun
              : activeNodeSpeaker === 'satellite_king' || this.phase === 'moon_stage'
                ? distSatKing
                : distTalking;

    const proximityPanic =
      this.phase === 'clouds' && distTalking < 50
        ? THREE.MathUtils.clamp((50 - distTalking) / 38, 0.25, 1.0)
        : 0;
    const dashMax = Math.max(0.7, 2.0 - this.progress.upgrades.dash * 0.42);
    const compMax = Math.max(2.0, 5.0 - this.progress.upgrades.compass * 1.0);

    const ascentDuration =
      this.phase === 'jupiter_ascending'
        ? JUPITER_ASCENT_DURATION_SEC
        : this.phase === 'ganymede_ascending'
          ? GANYMEDE_ASCENT_DURATION_SEC
          : this.phase === 'mars_ascending'
            ? MARS_ASCENT_DURATION_SEC
            : this.phase === 'moon_ascending'
              ? MOON_ASCENT_DURATION_SEC
              : this.phase === 'sun_ascending'
                ? SUN_ASCENT_DURATION_SEC
                : this.phase === 'diamond_ascending'
                  ? DIAMOND_ASCENT_DURATION_SEC
                  : ASCENT_DURATION_SEC;
    const ascentElapsed =
      this.phase === 'jupiter_ascending'
        ? this.jupiterAscentElapsed
        : this.phase === 'ganymede_ascending'
          ? this.ganymedeAscentElapsed
          : this.phase === 'mars_ascending'
            ? this.marsAscentElapsed
            : this.phase === 'moon_ascending'
              ? this.moonAscentElapsed
              : this.phase === 'sun_ascending'
                ? this.sunAscentElapsed
                : this.phase === 'diamond_ascending'
                  ? this.diamondAscentElapsed
                  : this.ascentElapsed;

    const defeatedCount = this.villains.filter((v) => v.defeated).length;

    this.onSnapshot({
      phase: this.phase,
      collectedCount: this.progress.collectedIds.length,
      totalCoins: TOTAL_HIDDEN_COINS,
      countsByType: this.getCountsByType(),
      credits: this.progress.credits,
      upgrades: { ...this.progress.upgrades },
      ownedSkins: [...this.progress.ownedSkins],
      equippedSkin: this.progress.equippedSkin,
      muted: this.progress.muted,
      invertY: this.progress.invertY,
      altitude: Math.max(0, Math.round(this.playerPos.y)),
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      playerYaw: this.playerYaw,
      ascentProgress: THREE.MathUtils.clamp(ascentElapsed / ascentDuration, 0, 1),
      ascentRemaining: Math.max(0, ascentDuration - ascentElapsed),
      dashCooldownRatio: Math.max(0, Math.min(1, this.dashCooldown / dashMax)),
      compassCooldownRatio: Math.max(0, Math.min(1, this.compassCooldown / compMax)),
      attackCooldownRatio: Math.max(0, Math.min(1, this.attackCooldown / 0.52)),
      gunCooldownRatio: Math.max(0, Math.min(1, this.gunCooldown / 0.28)),
      distanceToTalkingCoin: Math.round(contextDist),
      talkingCoinPanic: Math.max(proximityPanic, this.shiverSpike, this.guardsPanicSpike, this.diamondPanicSpike),
      nearTalkingCoin:
        (this.phase === 'clouds' && (!this.palaceUnlocked || distTalking <= 14)) ||
        (this.phase === 'diamond' && !this.dialogueOpen) ||
        (this.phase === 'sun_stage' && !this.dialogueOpen && (distNiceSun < 16 || distLight < 10)) ||
        (this.phase === 'moon_stage' && !this.dialogueOpen && defeatedCount >= this.villains.length && distSatKing < 22) ||
        (this.phase === 'mars_stage' && !this.dialogueOpen && Math.hypot(this.playerPos.x - DUST_CHILD_POS.x, this.playerPos.z - DUST_CHILD_POS.z) < 16) ||
        (this.phase === 'ganymede_stage' && !this.dialogueOpen && this.progress.ganymedeCompleted && Math.hypot(this.playerPos.x - GANYMEDE_CORE_POS.x, this.playerPos.z - GANYMEDE_CORE_POS.z) < 14) ||
        (this.phase === 'jupiter_stage' && !this.dialogueOpen && Math.hypot(this.playerPos.x - GOLD_CIRCLE_POS.x, this.playerPos.z - GOLD_CIRCLE_POS.z) < 18),
      dialogueOpen: this.dialogueOpen,
      currentDialogue: this.dialogueOpen ? DIALOGUE_NODES[this.currentDialogueId] || null : null,
      cloudBark: this.cloudBark,
      askedWhereEnd: this.askedWhereEnd,
      palaceUnlocked: this.palaceUnlocked,
      distanceToSecretCoin: Math.round(distSecret),
      secretFound: this.progress.secretFound,
      inDiamondSky: this.phase === 'diamond' || this.phase === 'victory',
      guardsPassed: this.guardsPassed,
      hasSunMap: this.progress.hasSunMap,
      moonAwakened: this.moonAwakened,
      moonUnlocked: this.progress.moonUnlocked,
      villainsDefeated: defeatedCount,
      villainsTotal: this.villains.length,
      villains: this.villains.map((v) => ({
        id: v.id,
        name: v.name,
        hp: v.hp,
        maxHp: v.maxHp,
        defeated: v.defeated,
      })),
      hasAstronautShirt: this.progress.hasAstronautShirt,
      marsUnlocked: this.progress.marsUnlocked,
      marsMonstersCleared: this.progress.marsMonstersCleared,
      hasMarsMap: this.progress.hasMarsMap,
      marsFoundKidIds: [...this.progress.marsFoundKidIds],
      marsKidsTotal: MARS_LOST_KIDS.length,
      ganymedeUnlocked: this.progress.ganymedeUnlocked,
      ganymedeKeyIds: [...this.progress.ganymedeKeyIds],
      ganymedeKeysTotal: GANYMEDE_KEYS.length,
      ganymedeGateOpen: this.progress.ganymedeGateOpen,
      ganymedeCompleted: this.progress.ganymedeCompleted,
      hasLaunchGun: this.progress.hasLaunchGun,
      jupiterUnlocked: this.progress.jupiterUnlocked,
      hasJupiterMap: this.progress.hasJupiterMap,
      jupiterFoundAstronautIds: [...this.progress.jupiterFoundAstronautIds],
      jupiterAstronautsTotal: JUPITER_ASTRONAUTS.length,
      jupiterEvilKeysDefeated: this.progress.jupiterEvilKeysDefeated,
      jupiterEvilKeys: this.jupiterEvilKeys
        .filter((ek) => ek.alive)
        .map((ek) => ({ id: ek.id, x: ek.pos.x, z: ek.pos.z })),
      jupiterCompleted: this.progress.jupiterCompleted,
      oxygenPercent: this.oxygenPercent,
      oxygenShirtProtected: this.oxygenShirtProtected,
      jumpDisabled: this.phase === 'ganymede_stage',
      savedPhase: this.progress.savedPhase,
      activeRealmTarget: activeTarget,
      toast: this.toast,
      isGrounded: this.isGrounded,
      inWater: this.inWater,
      pointerLocked: this.pointerLocked,
      playTimeSec: this.progress.playTimeSec,
    });
  }

  public dispose() {
    this.saveCheckpoint();
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('beforeunload', this.onPageLeave);
    document.removeEventListener('visibilitychange', this.onPageLeave);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('wheel', this.onWheel);
    this.textures.disposeAll();
    this.renderer.dispose();
  }
}
