import * as THREE from 'three';
import {
  CIRCLE_OF_LIGHT_POS,
  COIN_TYPE_MAP,
  CLOUD_CASTLE_Y,
  COWARDLY_DIAMOND_POS,
  DIAMOND_SKY_Y,
  GANYMEDE_CORE_POS,
  GANYMEDE_STAGE_Y,
  GANYMEDE_WALLS,
  GOLD_CIRCLE_POS,
  GUARDS_POS,
  JUPITER_BOUNCE_PADS,
  JUPITER_PLATFORMS,
  JUPITER_STAGE_Y,
  MARS_STAGE_Y,
  MOON_STAGE_Y,
  NICE_SUN_POS,
  SATELLITE_KING_POS,
  SECRET_COIN_POS,
  SUN_MAZE_WALLS,
  SUN_PORTAL_POS,
  SUN_STAGE_Y,
  TALKING_COIN_POS,
} from './data';
import { SoftClothBanner, SoftJellyPad, StaticPlatform } from './physics';
import { ProceduralTextures } from './textures';
import { CoinTypeId, SkinDef } from './types';

export interface PlayerRig {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  launchGun: THREE.Group;
  capeOrScarf: THREE.Object3D;
  accessoryGroup: THREE.Group;
  gliderCanopy: THREE.Group;
  contactShadow: THREE.Mesh;
  applySkin: (skin: SkinDef) => void;
}

export function createPlayerRig(textures: ProceduralTextures): PlayerRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const primaryMat = new THREE.MeshStandardMaterial({ color: '#1E8A96', roughness: 0.68, metalness: 0.15 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: '#F3E9D2', roughness: 0.72, metalness: 0.08 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#E09F3E', roughness: 0.3, metalness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#F2C6A0', roughness: 0.65, metalness: 0.02 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#4A3222', roughness: 0.85, metalness: 0.08 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1B2430', roughness: 0.2, metalness: 0.1 });

  // Torso tunic (Lathe silhouette)
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.42, 6, 12),
    primaryMat
  );
  torso.position.y = 0.98;
  torso.castShadow = true;
  body.add(torso);

  // Waist belt + buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.34, 0.11, 12), bootMat);
  belt.position.y = 0.76;
  body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), accentMat);
  buckle.position.set(0, 0.76, 0.32);
  body.add(buckle);

  // Backpack satchel
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.24), secondaryMat);
  pack.position.set(0, 1.0, -0.31);
  pack.castShadow = true;
  body.add(pack);
  const packStrap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.26), accentMat);
  packStrap.position.set(0, 1.08, -0.31);
  body.add(packStrap);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  body.add(head);

  // Eyes (facing +Z in local rig space)
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
  leftEye.position.set(-0.1, 1.58, 0.24);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
  rightEye.position.set(0.1, 1.58, 0.24);
  body.add(leftEye, rightEye);

  // Legs with bottom-pivoted boots
  const makeLeg = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.68, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 4, 8), secondaryMat);
    thigh.position.y = -0.25;
    thigh.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.34), bootMat);
    boot.position.set(0, -0.56, 0.06);
    boot.castShadow = true;
    g.add(thigh, boot);
    return g;
  };
  const leftLeg = makeLeg(-0.16);
  const rightLeg = makeLeg(0.16);
  body.add(leftLeg, rightLeg);

  // Arms
  const makeArm = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 1.24, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.32, 4, 8), primaryMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), skinMat);
    hand.position.y = -0.46;
    g.add(sleeve, hand);
    return g;
  };
  const leftArm = makeArm(-0.4);
  const rightArm = makeArm(0.4);
  body.add(leftArm, rightArm);

  // Key-Blaster Launch Gun (gifted by the Ganymede Labyrinth Core!)
  const launchGun = new THREE.Group();
  launchGun.position.set(0.02, -0.34, 0.22);
  const gunBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.2, 0.56),
    new THREE.MeshStandardMaterial({ color: '#1E4668', metalness: 0.72, roughness: 0.22 })
  );
  const gunBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.095, 0.44, 10),
    new THREE.MeshStandardMaterial({
      color: '#9AEBFF',
      emissive: '#38B8FF',
      emissiveIntensity: 0.75,
      metalness: 0.65,
      roughness: 0.16,
    })
  );
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.set(0, 0.02, 0.42);
  const gunCoil = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.028, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#FFE066', emissive: '#D48A00', emissiveIntensity: 0.85, metalness: 0.9, roughness: 0.15 })
  );
  gunCoil.position.set(0, 0.02, 0.52);
  const gunHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.24, 0.14),
    new THREE.MeshStandardMaterial({ color: '#FFD24C', metalness: 0.8, roughness: 0.25 })
  );
  gunHandle.position.set(0, -0.18, -0.05);
  launchGun.add(gunBody, gunBarrel, gunCoil, gunHandle);
  launchGun.visible = false;
  rightArm.add(launchGun);

  // Flowing scarf/cape
  const scarfGeo = new THREE.BoxGeometry(0.38, 0.72, 0.05, 2, 4, 1);
  scarfGeo.translate(0, -0.34, 0);
  const capeOrScarf = new THREE.Mesh(scarfGeo, accentMat);
  capeOrScarf.position.set(0, 1.32, -0.34);
  capeOrScarf.rotation.x = 0.28;
  body.add(capeOrScarf);

  // Accessory group swapped per skin
  const accessoryGroup = new THREE.Group();
  accessoryGroup.position.set(0, 1.56, 0);
  body.add(accessoryGroup);

  // Cloud Canopy Glider (hidden unless gliding)
  const gliderCanopy = new THREE.Group();
  gliderCanopy.position.set(0, 2.35, 0);
  const wingGeo = new THREE.BoxGeometry(2.6, 0.09, 0.95);
  const wingMesh = new THREE.Mesh(
    wingGeo,
    new THREE.MeshStandardMaterial({ color: '#FFF6E0', roughness: 0.55, metalness: 0.05 })
  );
  const wingTrim = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.05, 0.22),
    accentMat
  );
  wingTrim.position.set(0, 0.04, 0.36);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6), bootMat);
  handle.position.set(0, -0.42, 0);
  gliderCanopy.add(wingMesh, wingTrim, handle);
  gliderCanopy.visible = false;
  body.add(gliderCanopy);

  // Contact shadow disc
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.04;
  root.add(contactShadow);

  const applySkin = (skin: SkinDef) => {
    primaryMat.color.set(skin.primaryColor);
    primaryMat.metalness = skin.metalness;
    primaryMat.roughness = skin.roughness;
    secondaryMat.color.set(skin.secondaryColor);
    accentMat.color.set(skin.accentColor);
    skinMat.color.set(skin.skinColor);

    // Clear old accessory children
    while (accessoryGroup.children.length > 0) {
      accessoryGroup.remove(accessoryGroup.children[0]);
    }

    if (skin.accessory === 'scarf') {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 16), accentMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = -0.24;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.295, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), primaryMat);
      cap.position.y = 0.03;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 14), secondaryMat);
      brim.position.set(0, 0.05, 0.04);
      accessoryGroup.add(collar, cap, brim);
    } else if (skin.accessory === 'visor') {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), primaryMat);
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.14, 0.16),
        new THREE.MeshStandardMaterial({
          color: skin.accentColor,
          emissive: skin.accentColor,
          emissiveIntensity: 1.4,
          roughness: 0.1,
          metalness: 0.2,
        })
      );
      visor.position.set(0, 0.02, 0.24);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.48), secondaryMat);
      crest.position.set(0, 0.28, -0.02);
      accessoryGroup.add(helm, visor, crest);
    } else if (skin.accessory === 'fins') {
      const glass = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 12),
        new THREE.MeshPhysicalMaterial({
          color: '#7CE8E0',
          transparent: true,
          opacity: 0.48,
          roughness: 0.08,
          metalness: 0.1,
          clearcoat: 1,
        })
      );
      const finL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 6), accentMat);
      finL.rotation.z = 1.25;
      finL.position.set(-0.36, 0.08, -0.05);
      const finR = finL.clone();
      finR.rotation.z = -1.25;
      finR.position.x = 0.36;
      accessoryGroup.add(glass, finL, finR);
    } else if (skin.accessory === 'crown') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16), accentMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.3;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), accentMat);
        spire.position.set(Math.cos(a) * 0.2, 0.4, Math.sin(a) * 0.2);
        accessoryGroup.add(spire);
      }
      accessoryGroup.add(ring);
    } else if (skin.accessory === 'hood') {
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.46, 10), primaryMat);
      hood.position.set(0, 0.28, -0.06);
      hood.rotation.x = -0.3;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.03), accentMat);
      leaf.position.set(0.22, 0.32, 0.1);
      leaf.rotation.z = -0.5;
      accessoryGroup.add(hood, leaf);
    } else if (skin.accessory === 'halo') {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.04, 10, 24),
        new THREE.MeshStandardMaterial({
          color: '#FFE8A3',
          emissive: '#FFC947',
          emissiveIntensity: 1.1,
          roughness: 0.15,
          metalness: 0.9,
        })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.44;
      accessoryGroup.add(halo);
    } else if (skin.accessory === 'astronaut') {
      // Sparkling Diamond Astronaut Helmet + Oxygen Collar + Diamond Aura Ring
      const bubbleMat = new THREE.MeshPhysicalMaterial({
        color: '#D8F8FF',
        emissive: '#58C4FF',
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.48,
        roughness: 0.05,
        metalness: 0.25,
        clearcoat: 1.0,
      });
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.39, 16, 14), bubbleMat);
      bubble.position.y = 0.04;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 8, 18), accentMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = -0.24;
      const visorBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.16, 0.12),
        new THREE.MeshStandardMaterial({
          color: '#FFFFFF',
          emissive: '#8CE8FF',
          emissiveIntensity: 1.25,
          roughness: 0.05,
          metalness: 0.85,
        })
      );
      visorBand.position.set(0, 0.05, 0.3);
      // Twin sparkling diamond oxygen tanks behind the player
      const tankMat = new THREE.MeshPhysicalMaterial({
        color: '#C7F5FF',
        emissive: '#45B7FF',
        emissiveIntensity: 0.4,
        roughness: 0.08,
        metalness: 0.9,
        clearcoat: 1.0,
      });
      const tankL = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), tankMat);
      tankL.scale.set(0.9, 1.9, 0.9);
      tankL.position.set(-0.16, -0.52, -0.44);
      const tankR = tankL.clone();
      tankR.position.x = 0.16;
      accessoryGroup.add(bubble, collar, visorBand, tankL, tankR);
    }
  };

  return {
    root,
    body,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    launchGun,
    capeOrScarf,
    accessoryGroup,
    gliderCanopy,
    contactShadow,
    applySkin,
  };
}

export function createCoinMesh(type: CoinTypeId, textures: ProceduralTextures): THREE.Group {
  const def = COIN_TYPE_MAP[type];
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: def.color,
    emissive: def.emissiveColor,
    emissiveIntensity: 0.35,
    metalness: def.metalness,
    roughness: def.roughness,
    map: textures.coinFace,
    bumpMap: textures.coinBump,
    bumpScale: 0.04,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: def.rimColor,
    emissive: def.emissiveColor,
    emissiveIntensity: 0.25,
    metalness: 0.95,
    roughness: 0.12,
  });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.13, 20), bodyMat);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;
  group.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.065, 8, 22), rimMat);
  group.add(rim);

  // Distinct silhouette accent for rarer coin types
  if (type === 'solar_crown') {
    const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 8, 24), rimMat);
    outerHalo.rotation.y = Math.PI / 4;
    const crownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      emissive: '#FFE066',
      emissiveIntensity: 0.9,
      roughness: 0.05,
      metalness: 0.2,
    }));
    crownGem.position.y = 0.72;
    group.add(outerHalo, crownGem);
  } else if (type === 'crystal_prism') {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), rimMat);
    shard.position.y = 0.65;
    group.add(shard);
  } else if (type === 'gale_feather') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 6, 18), rimMat);
    ring.rotation.x = Math.PI / 3;
    group.add(ring);
  }

  return group;
}

export function createCoastalTree(variant: 'pine' | 'palm' | 'cypress'): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: variant === 'palm' ? '#8C6239' : '#654328', roughness: 0.92, metalness: 0.02 });

  if (variant === 'pine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 3.0, 8), trunkMat);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    const leafMat1 = new THREE.MeshStandardMaterial({ color: '#245B3A', roughness: 0.85 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: '#337A4B', roughness: 0.82 });
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.8, 7), leafMat1);
    c1.position.y = 3.2;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.65, 2.4, 7), leafMat2);
    c2.position.y = 4.7;
    c2.castShadow = true;
    const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.0, 7), leafMat1);
    c3.position.y = 6.0;
    c3.castShadow = true;
    g.add(trunk, c1, c2, c3);
  } else if (variant === 'palm') {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.45, 2.2, 0.2),
      new THREE.Vector3(0.9, 4.4, -0.15),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.24, 7, false), trunkMat);
    trunk.castShadow = true;
    g.add(trunk);
    const frondMat = new THREE.MeshStandardMaterial({ color: '#46A049', roughness: 0.72, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.4), frondMat);
      frond.position.set(0.9 + Math.cos(a) * 1.1, 4.35, -0.15 + Math.sin(a) * 1.1);
      frond.rotation.y = -a + Math.PI / 2;
      frond.rotation.x = 0.42;
      frond.castShadow = true;
      g.add(frond);
    }
    const nutMat = new THREE.MeshStandardMaterial({ color: '#5D3A1A', roughness: 0.8 });
    for (let i = 0; i < 3; i++) {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 7), nutMat);
      nut.position.set(0.9 + Math.cos(i * 2.1) * 0.22, 4.05, -0.15 + Math.sin(i * 2.1) * 0.22);
      g.add(nut);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.8, 7), trunkMat);
    trunk.position.y = 0.9;
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.9, 3.8, 6, 9),
      new THREE.MeshStandardMaterial({ color: '#2F6F4E', roughness: 0.84 })
    );
    body.position.y = 3.8;
    body.castShadow = true;
    g.add(trunk, body);
  }
  return g;
}

export function createLighthouse(_textures: ProceduralTextures): { group: THREE.Group; beamGroup: THREE.Group } {
  const group = new THREE.Group();

  const pureGoldMat = new THREE.MeshStandardMaterial({
    color: '#F6C445',
    emissive: '#8A5A00',
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.96,
  });
  const brightGoldMat = new THREE.MeshStandardMaterial({
    color: '#FFE588',
    emissive: '#B57B00',
    emissiveIntensity: 0.26,
    roughness: 0.1,
    metalness: 0.98,
  });
  const burnishedGoldMat = new THREE.MeshStandardMaterial({
    color: '#D49A2A',
    emissive: '#5C3800',
    emissiveIntensity: 0.18,
    roughness: 0.24,
    metalness: 0.94,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 3.0, 16), burnishedGoldMat);
  plinth.position.y = 1.5;
  plinth.castShadow = true;
  plinth.receiveShadow = true;

  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.2, 8, 24), brightGoldMat);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 3.0;

  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.9, 5.2, 20), pureGoldMat);
  t1.position.y = 5.6;
  t1.castShadow = true;

  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.15, 4.2, 20), brightGoldMat);
  stripe.position.y = 10.3;
  stripe.castShadow = true;

  const band1 = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.16, 8, 24), burnishedGoldMat);
  band1.rotation.x = Math.PI / 2;
  band1.position.y = 8.2;
  const band2 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.16, 8, 24), burnishedGoldMat);
  band2.rotation.x = Math.PI / 2;
  band2.position.y = 12.4;

  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.7, 4.0, 20), pureGoldMat);
  t2.position.y = 14.4;
  t2.castShadow = true;

  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.5, 0.75, 20), burnishedGoldMat);
  gallery.position.y = 16.7;
  gallery.castShadow = true;

  const rail = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.12, 8, 24), brightGoldMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 17.55;

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.85, 2.5, 18),
    new THREE.MeshStandardMaterial({
      color: '#FFF9D6',
      emissive: '#FFD65A',
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.88,
      roughness: 0.08,
      metalness: 0.15,
    })
  );
  glass.position.y = 18.25;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.8, 18), brightGoldMat);
  roof.position.y = 20.85;
  roof.castShadow = true;

  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({
      color: '#FFF6C8',
      emissive: '#FFD447',
      emissiveIntensity: 1.1,
      metalness: 0.96,
      roughness: 0.06,
    })
  );
  finial.position.y = 22.7;

  // Radiant golden lighthouse halo ring around the beacon
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.09, 8, 32),
    new THREE.MeshBasicMaterial({ color: '#FFF0A3', transparent: true, opacity: 0.65 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 18.25;

  const beamGroup = new THREE.Group();
  beamGroup.position.y = 18.25;
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#FFE98F',
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const coneGeo = new THREE.ConeGeometry(4.2, 28, 16, 1, true);
  coneGeo.rotateZ(-Math.PI / 2);
  coneGeo.translate(14, 0, 0);
  const b1 = new THREE.Mesh(coneGeo, beamMat);
  const b2 = new THREE.Mesh(coneGeo, beamMat);
  b2.rotation.y = Math.PI;
  beamGroup.add(b1, b2);

  group.add(plinth, plinthRing, t1, stripe, band1, band2, t2, gallery, rail, glass, roof, finial, halo, beamGroup);
  return { group, beamGroup };
}

export function createShipwreck(textures: ProceduralTextures): { group: THREE.Group; sailMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.88, metalness: 0.04 });
  const darkWood = new THREE.MeshStandardMaterial({ color: '#4E3622', roughness: 0.92 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.1, 11.5), woodMat);
  hull.position.y = 1.05;
  hull.castShadow = true;
  hull.receiveShadow = true;

  const bow = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.5, 4), woodMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 1.35, 7.6);
  bow.castShadow = true;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 10.6), darkWood);
  deck.position.y = 2.15;

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 9.5, 8), darkWood);
  mast.position.set(0, 6.2, 0.8);
  mast.rotation.z = 0.09;
  mast.castShadow = true;

  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.8, 7), darkWood);
  yard.rotation.z = Math.PI / 2;
  yard.position.set(0.3, 8.8, 0.8);

  const sailGeo = new THREE.PlaneGeometry(4.8, 3.8, 8, 8);
  const sailMesh = new THREE.Mesh(
    sailGeo,
    new THREE.MeshStandardMaterial({ color: '#EDE2C8', roughness: 0.9, side: THREE.DoubleSide })
  );
  sailMesh.position.set(0.3, 6.8, 1.05);

  group.add(hull, bow, deck, mast, yard, sailMesh);
  group.rotation.z = -0.18;
  group.rotation.x = 0.08;
  return { group, sailMesh };
}

export function createStoneArch(textures: ProceduralTextures, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.86, metalness: 0.04 });
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 8.5, 2.0), mat);
  pillarL.position.set(-4.2, 4.25, 0);
  pillarL.castShadow = true;
  pillarL.receiveShadow = true;
  const pillarR = pillarL.clone();
  pillarR.position.x = 4.2;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.8, 2.4), mat);
  lintel.position.set(0, 9.2, 0);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  const keystone = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.5, 2.7), new THREE.MeshStandardMaterial({ color: '#D6CBB3', roughness: 0.72 }));
  keystone.position.set(0, 9.4, 0);
  g.add(pillarL, pillarR, lintel, keystone);
  g.scale.setScalar(scale);
  return g;
}

export function createCampfire(): THREE.Group {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: '#696660', roughness: 0.94 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), rockMat);
    rock.position.set(Math.cos(a) * 0.95, 0.2, Math.sin(a) * 0.95);
    rock.scale.y = 0.7;
    g.add(rock);
  }
  const logMat = new THREE.MeshStandardMaterial({ color: '#4A2F1B', roughness: 0.95 });
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.4, 6), logMat);
    log.position.y = 0.28;
    log.rotation.z = Math.PI / 2 - 0.25;
    log.rotation.y = (i / 3) * Math.PI;
    g.add(log);
  }
  const embers = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 10),
    new THREE.MeshStandardMaterial({
      color: '#FF5A1F',
      emissive: '#FF6B1A',
      emissiveIntensity: 1.6,
      roughness: 0.9,
    })
  );
  embers.rotation.x = -Math.PI / 2;
  embers.position.y = 0.08;
  g.add(embers);
  return g;
}

export interface TalkingCoinRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftPupil: THREE.Mesh;
  rightPupil: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouth: THREE.Mesh;
  crown: THREE.Group;
  auraRing: THREE.Mesh;
  updateExpression: (panic: number, elapsed: number, isTalking: boolean) => void;
}

export function createTalkingCoin(textures: ProceduralTextures): TalkingCoinRig {
  const root = new THREE.Group();
  root.position.set(TALKING_COIN_POS.x, TALKING_COIN_POS.y, TALKING_COIN_POS.z);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const goldFaceMat = new THREE.MeshStandardMaterial({
    map: textures.talkingFace,
    color: '#FFE066',
    emissive: '#8A5200',
    emissiveIntensity: 0.28,
    metalness: 0.92,
    roughness: 0.16,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#FFF2B2',
    metalness: 0.96,
    roughness: 0.12,
  });

  // Main giant coin body
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.56, 36), goldFaceMat);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;
  bodyGroup.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.22, 12, 36), rimMat);
  bodyGroup.add(rim);

  // Expressive Eyes (facing +Z toward player approach!)
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#141820', roughness: 0.1 });
  const browMat = new THREE.MeshStandardMaterial({ color: '#5A3208', roughness: 0.6 });

  const makeEye = (x: number) => {
    const scl = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), whiteMat);
    scl.position.set(x, 0.38, 0.24);
    scl.scale.set(1, 1.15, 0.55);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), pupilMat);
    pup.position.set(x, 0.38, 0.49);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
    shine.position.set(0.06, 0.08, 0.17);
    pup.add(shine);
    bodyGroup.add(scl, pup);
    return pup;
  };
  const leftPupil = makeEye(-0.62);
  const rightPupil = makeEye(0.62);

  // Worried eyebrows
  const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.16), browMat);
  leftBrow.position.set(-0.62, 1.0, 0.42);
  const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.16), browMat);
  rightBrow.position.set(0.62, 1.0, 0.42);
  bodyGroup.add(leftBrow, rightBrow);

  // Mouth (animated O-shape or wide nervous grin)
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.085, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#3E1C07', roughness: 0.6 })
  );
  mouth.position.set(0, -0.58, 0.34);
  bodyGroup.add(mouth);

  // Little gloved gold floating side hands
  const handMat = new THREE.MeshStandardMaterial({ color: '#FFF6DC', roughness: 0.45, metalness: 0.15 });
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), handMat);
  lHand.position.set(-2.65, -0.25, 0.25);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), handMat);
  rHand.position.set(2.65, -0.25, 0.25);
  bodyGroup.add(lHand, rHand);

  // Royal velvet-and-gold king's cape behind Sir Shivers (King of All Coins!)
  const capeGeo = new THREE.BoxGeometry(3.6, 4.1, 0.14, 3, 5, 1);
  capeGeo.translate(0, -1.6, 0);
  const capeMat = new THREE.MeshStandardMaterial({ color: '#9E1F2A', roughness: 0.85, metalness: 0.08 });
  const royalCape = new THREE.Mesh(capeGeo, capeMat);
  royalCape.position.set(0, 1.35, -0.52);
  royalCape.rotation.x = 0.2;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.28, 0.18), rimMat);
  capeTrim.position.set(0, -3.55, 0);
  royalCape.add(capeTrim);
  bodyGroup.add(royalCape);

  // Miniature tilted floating royal crown
  const crown = new THREE.Group();
  crown.position.set(0.28, 2.48, 0.08);
  crown.rotation.z = -0.18;
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.44, 14), rimMat);
  crown.add(cBase);
  const gemMat = new THREE.MeshStandardMaterial({ color: '#E63946', emissive: '#880015', emissiveIntensity: 0.55, roughness: 0.12 });
  const diaGemMat = new THREE.MeshStandardMaterial({ color: '#C8F7FF', emissive: '#56C2F6', emissiveIntensity: 0.65, roughness: 0.06, metalness: 0.25 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pt = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.56, 4), rimMat);
    pt.position.set(Math.cos(a) * 0.64, 0.44, Math.sin(a) * 0.64);
    crown.add(pt);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), i % 2 === 0 ? gemMat : diaGemMat);
    gem.position.set(Math.cos(a) * 0.8, 0.0, Math.sin(a) * 0.8);
    crown.add(gem);
  }
  bodyGroup.add(crown);

  // Glowing pedestal halo ring
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.08, 10, 40),
    new THREE.MeshBasicMaterial({ color: '#FFE066', transparent: true, opacity: 0.65 })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = -2.3;
  root.add(auraRing);

  const updateExpression = (panic: number, elapsed: number, isTalking: boolean) => {
    // Shiver intensity dramatically ramps up when distance < 50m (panic > 0)
    const shakeAmt = panic * 0.22;
    bodyGroup.position.x = (Math.sin(elapsed * 58) * 0.6 + Math.cos(elapsed * 83) * 0.4) * shakeAmt;
    bodyGroup.position.y = Math.sin(elapsed * 2.4) * 0.32 + Math.sin(elapsed * 71) * shakeAmt * 0.45;
    bodyGroup.rotation.z = Math.sin(elapsed * 47) * panic * 0.12;
    bodyGroup.rotation.y = Math.sin(elapsed * (panic > 0.3 ? 12 : 1.1)) * (panic > 0.3 ? 0.16 : 0.08);

    // Squash & stretch wobble during extreme cowardice
    const wobble = Math.sin(elapsed * 34) * panic * 0.06;
    bodyGroup.scale.set(1 + wobble, 1 - wobble, 1);

    // Eyes dart sideways nervously when scared
    const dartX = Math.sin(elapsed * (panic > 0.35 ? 6.5 : 1.4)) * (0.04 + panic * 0.12);
    const pupScale = 1.0 - panic * 0.32; // shrunk terrified pupils!
    leftPupil.position.x = -0.62 + dartX;
    rightPupil.position.x = 0.62 + dartX;
    leftPupil.scale.setScalar(pupScale);
    rightPupil.scale.setScalar(pupScale);

    // Worried brow angle
    leftBrow.rotation.z = 0.12 + panic * 0.48;
    rightBrow.rotation.z = -(0.12 + panic * 0.48);
    leftBrow.position.y = 1.0 + panic * 0.24;
    rightBrow.position.y = 1.0 + panic * 0.24;

    // Animated talking/panicking mouth
    const talkOpen = isTalking ? Math.abs(Math.sin(elapsed * 18)) * 0.45 : 0;
    mouth.scale.set(1.0 + panic * 0.35, 0.55 + panic * 0.85 + talkOpen, 1);

    // Crown rattles & bounces nervously on top!
    crown.position.y = 2.48 + Math.abs(Math.sin(elapsed * (panic > 0.2 ? 24 : 3))) * (0.05 + panic * 0.22);
    crown.rotation.z = -0.18 + Math.sin(elapsed * 30) * panic * 0.24;

    // Hands wave defensively when scared
    lHand.position.y = -0.25 + panic * 0.7 + Math.sin(elapsed * (panic > 0.2 ? 22 : 2)) * (0.12 + panic * 0.2);
    rHand.position.y = -0.25 + panic * 0.7 + Math.cos(elapsed * (panic > 0.2 ? 22 : 2)) * (0.12 + panic * 0.2);
    lHand.position.x = -2.65 + panic * 0.5;
    rHand.position.x = 2.65 - panic * 0.5;

    auraRing.rotation.z = elapsed * (0.4 + panic * 1.4);
  };

  return {
    root,
    bodyGroup,
    leftPupil,
    rightPupil,
    leftBrow,
    rightBrow,
    mouth,
    crown,
    auraRing,
    updateExpression,
  };
}

export interface CastleBuildResult {
  group: THREE.Group;
  gateLeft: THREE.Mesh;
  gateRight: THREE.Mesh;
  gateSeal: THREE.Mesh;
}

export function createFloatingCastle(
  textures: ProceduralTextures,
  platforms: StaticPlatform[],
  banners: SoftClothBanner[]
): CastleBuildResult {
  const group = new THREE.Group();
  const baseY = CLOUD_CASTLE_Y;

  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marble, roughness: 0.46, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#F6C445', emissive: '#7A4F00', emissiveIntensity: 0.18, roughness: 0.15, metalness: 0.94 });
  const roofMat = new THREE.MeshStandardMaterial({ color: '#2F487A', roughness: 0.36, metalness: 0.38 });
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#FFFDF5', roughness: 0.96, metalness: 0.0 });
  const bannerMat = new THREE.MeshStandardMaterial({ color: '#B8323A', roughness: 0.85, side: THREE.DoubleSide });
  const carpetMat = new THREE.MeshStandardMaterial({ color: '#9E1F2A', roughness: 0.92, metalness: 0.04 });

  const addPlat = (x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material, surface: StaticPlatform['surface'] = 'stone') => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y - h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    platforms.push({ x, y, z, halfW: w / 2, halfD: d / 2, thickness: h, surface });
    return mesh;
  };

  // Giant puffy golden-lit cloud foundation under castle & Big Palace
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rad = i % 2 === 0 ? 28 : 42;
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(11 + (i % 3) * 4, 14, 12),
      cloudMat
    );
    puff.scale.y = 0.56;
    puff.position.set(Math.cos(a) * rad, baseY - 5.5 - (i % 2) * 2.5, -58 + Math.sin(a) * 76);
    group.add(puff);
  }

  // Outer arrival landing terrace (distance ~86m from Sir Shivers at z=-72!)
  addPlat(0, baseY, 12, 24, 3.0, 26, marbleMat);
  // Long dramatic royal sky-bridge (>50m approach)
  addPlat(0, baseY, -24, 14, 2.4, 48, marbleMat);
  // Grand raised courtyard
  addPlat(0, baseY + 1.0, -56, 34, 3.2, 22, marbleMat);
  // Inner sanctum throne floor (Sir Shivers stands at z=-72)
  addPlat(0, baseY + 1.8, -72, 28, 3.5, 22, marbleMat);

  // Golden trim & colonnade along sky-bridge
  [-6.8, 6.8].forEach((sideX) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 48), goldMat);
    trim.position.set(sideX, baseY + 0.25, -24);
    group.add(trim);
    for (let z = -4; z >= -44; z -= 10) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 5.2, 10), marbleMat);
      col.position.set(sideX, baseY + 2.6, z);
      col.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), goldMat);
      cap.position.set(sideX, baseY + 5.25, z);
      group.add(col, cap);
    }
  });

  // Grand entrance twin towers flanking the 50m threshold (at z = -46!)
  [-13.5, 13.5].forEach((tx, idx) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 18, 12), marbleMat);
    base.position.set(tx, baseY + 9, -46);
    base.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.28, 8, 20), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(tx, baseY + 16.5, -46);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 9.5, 12), goldMat);
    spire.position.set(tx, baseY + 22.8, -46);
    spire.castShadow = true;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 10), goldMat);
    tip.position.set(tx, baseY + 27.8, -46);
    group.add(base, band, spire, tip);

    const bGeo = new THREE.PlaneGeometry(3.2, 8.2, 5, 10);
    const bMesh = new THREE.Mesh(bGeo, bannerMat);
    bMesh.position.set(tx, baseY + 11.2, -41.5);
    group.add(bMesh);
    banners.push({
      mesh: bMesh,
      basePositions: Float32Array.from((bGeo.attributes.position as THREE.BufferAttribute).array),
      width: 3.2,
      height: 8.2,
      phase: idx * 1.4,
    });
  });

  const archTop = new THREE.Mesh(new THREE.BoxGeometry(27, 3.0, 3.2), marbleMat);
  archTop.position.set(0, baseY + 14.5, -46);
  archTop.castShadow = true;
  const archGold = new THREE.Mesh(new THREE.BoxGeometry(27.6, 0.5, 3.6), goldMat);
  archGold.position.set(0, baseY + 16.1, -46);
  group.add(archTop, archGold);

  // Elevated royal velvet pedestal holding Sir Shivers (King of All Coins)
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 1.3, 18), marbleMat);
  pedBase.position.set(0, baseY + 2.45, -72);
  const pedCarpet = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.22, 18), carpetMat);
  pedCarpet.position.set(0, baseY + 3.2, -72);
  group.add(pedBase, pedCarpet);

  // === SIR SHIVERS' BIG PALACE (z = -84 to -138) ===
  // Connecting threshold floor through the royal palace gate
  addPlat(0, baseY + 1.8, -86, 18, 3.5, 10, marbleMat);
  // Vast grand palace main hall floor
  addPlat(0, baseY + 1.8, -113, 38, 3.6, 48, marbleMat);

  // Crimson royal carpet runner straight toward the Secret Diamond Coin!
  const runner = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 48), carpetMat);
  runner.position.set(0, baseY + 1.87, -108);
  runner.receiveShadow = true;
  group.add(runner);
  [-4.05, 4.05].forEach((rx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 48), goldMat);
    trim.position.set(rx, baseY + 1.88, -108);
    group.add(trim);
  });

  // Grand golden palace entrance arch at z = -85 with openable twin gates!
  const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 18, 3.2), goldMat);
  gatePillarL.position.set(-7.2, baseY + 10.8, -85);
  const gatePillarR = gatePillarL.clone();
  gatePillarR.position.x = 7.2;
  const gateLintel = new THREE.Mesh(new THREE.BoxGeometry(19, 3.2, 3.8), marbleMat);
  gateLintel.position.set(0, baseY + 20.6, -85);
  const gateCrown = new THREE.Mesh(new THREE.BoxGeometry(20, 0.85, 4.2), goldMat);
  gateCrown.position.set(0, baseY + 22.5, -85);
  group.add(gatePillarL, gatePillarR, gateLintel, gateCrown);

  // Twin sliding golden palace doors (closed until Sir Shivers answers the final question!)
  const gateMat = new THREE.MeshStandardMaterial({
    color: '#F5C444',
    emissive: '#8A5A00',
    emissiveIntensity: 0.25,
    metalness: 0.94,
    roughness: 0.16,
  });
  const gateLeft = new THREE.Mesh(new THREE.BoxGeometry(5.6, 17, 0.9), gateMat);
  gateLeft.position.set(-2.82, baseY + 10.3, -85);
  const gateRight = new THREE.Mesh(new THREE.BoxGeometry(5.6, 17, 0.9), gateMat);
  gateRight.position.set(2.82, baseY + 10.3, -85);
  const gateSeal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.75, 0),
    new THREE.MeshStandardMaterial({
      color: '#C8F7FF',
      emissive: '#56C2F6',
      emissiveIntensity: 1.0,
      roughness: 0.08,
      metalness: 0.25,
    })
  );
  gateSeal.position.set(0, baseY + 9.2, -84.2);
  group.add(gateLeft, gateRight, gateSeal);

  // Palace side colonnades & soaring roof cornices
  [-16.2, 16.2].forEach((px, sideIdx) => {
    // Low golden balustrade walls
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 48), marbleMat);
    wall.position.set(px, baseY + 3.3, -113);
    const wallTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 48), goldMat);
    wallTop.position.set(px, baseY + 4.95, -113);
    group.add(wall, wallTop);

    // Tall grand marble-and-gold columns inside the Big Palace
    for (let z = -94; z >= -132; z -= 9.5) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, 19, 12), marbleMat);
      col.position.set(px, baseY + 11.3, z);
      col.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.9, 3.0), goldMat);
      cap.position.set(px, baseY + 21.0, z);
      group.add(col, cap);

      // Glowing golden orb lantern atop every other column
      if (Math.abs(z) % 19 < 10) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.62, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#FFF5CC', emissive: '#FFD147', emissiveIntensity: 1.3 })
        );
        orb.position.set(px, baseY + 22.3, z);
        group.add(orb);
      }
    }

    // Upper palace beam connecting columns
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 46), goldMat);
    beam.position.set(px, baseY + 22.2, -113);
    group.add(beam);

    // Hanging giant palace banners
    const bGeo = new THREE.PlaneGeometry(3.6, 10.5, 5, 10);
    const bMesh = new THREE.Mesh(bGeo, bannerMat);
    bMesh.position.set(px > 0 ? px - 1.8 : px + 1.8, baseY + 15.2, -104);
    bMesh.rotation.y = px > 0 ? -Math.PI / 2 : Math.PI / 2;
    group.add(bMesh);
    banners.push({
      mesh: bMesh,
      basePositions: Float32Array.from((bGeo.attributes.position as THREE.BufferAttribute).array),
      width: 3.6,
      height: 10.5,
      phase: sideIdx * 1.9 + 0.4,
    });
  });

  // Grand soaring palace dome & corner golden turret spires framing the Big Palace skyline!
  [
    [-17, -92],
    [17, -92],
    [-18, -135],
    [18, -135],
  ].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 29, 12), marbleMat);
    tower.position.set(tx, baseY + 15, tz);
    tower.castShadow = true;
    const tBand = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.35, 8, 20), goldMat);
    tBand.rotation.x = Math.PI / 2;
    tBand.position.set(tx, baseY + 28, tz);
    const tSpire = new THREE.Mesh(new THREE.ConeGeometry(5.0, 12.5, 12), goldMat);
    tSpire.position.set(tx, baseY + 35.8, tz);
    const tDia = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({ color: '#D4F8FF', emissive: '#56C2F6', emissiveIntensity: 0.9, roughness: 0.08 })
    );
    tDia.position.set(tx, baseY + 43.2, tz);
    group.add(tower, tBand, tSpire, tDia);
  });

  // Colossal golden open-air palace crown dome arched high over the altar!
  const palaceDome = new THREE.Mesh(
    new THREE.SphereGeometry(18.5, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({
      color: '#F6C445',
      emissive: '#8A5A00',
      emissiveIntensity: 0.16,
      roughness: 0.18,
      metalness: 0.92,
      wireframe: true,
    })
  );
  palaceDome.position.set(0, baseY + 19.5, -118);
  group.add(palaceDome);

  // Rear palace apse wall behind the Secret Diamond Coin altar
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 22, 2.2), marbleMat);
  backWall.position.set(0, baseY + 12.8, -136);
  const backGold = new THREE.Mesh(new THREE.BoxGeometry(37, 1.2, 2.6), goldMat);
  backGold.position.set(0, baseY + 24.0, -136);
  group.add(backWall, backGold);

  // Stepped marble-and-gold altar holding the Secret Diamond Coin!
  const altar1 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 0.9, 20), marbleMat);
  altar1.position.set(0, baseY + 2.25, SECRET_COIN_POS.z);
  const altar2 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 1.0, 20), goldMat);
  altar2.position.set(0, baseY + 3.15, SECRET_COIN_POS.z);
  group.add(altar1, altar2);

  // Floating decorative diamond buttresses orbiting the Big Palace
  const crysMat = new THREE.MeshStandardMaterial({
    color: '#BDF4FF',
    emissive: '#3DA5D9',
    emissiveIntensity: 0.72,
    roughness: 0.08,
    metalness: 0.25,
  });
  [
    [-25, 9, -62],
    [25, 10, -62],
    [-27, 14, -108],
    [27, 14, -108],
    [-24, 16, -130],
    [24, 16, -130],
  ].forEach(([cx, cy, cz]) => {
    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), crysMat);
    crys.scale.y = 2.0;
    crys.position.set(cx, baseY + cy, cz);
    group.add(crys);
  });

  return { group, gateLeft, gateRight, gateSeal };
}

export function createSecretDiamondCoin(): THREE.Group {
  const g = new THREE.Group();
  g.position.set(SECRET_COIN_POS.x, SECRET_COIN_POS.y, SECRET_COIN_POS.z);

  const diamondMat = new THREE.MeshPhysicalMaterial({
    color: '#E6FCFF',
    emissive: '#6ED8FF',
    emissiveIntensity: 0.85,
    roughness: 0.04,
    metalness: 0.25,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.94,
  });
  const platMat = new THREE.MeshStandardMaterial({
    color: '#FFF8D8',
    emissive: '#9AE6FF',
    emissiveIntensity: 0.4,
    metalness: 0.96,
    roughness: 0.08,
  });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.28, 28), platMat);
  disc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.12, 10, 32), platMat);
  const coreDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), diamondMat);
  coreDiamond.position.y = 0;

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.06, 8, 32), diamondMat);
  ringA.rotation.x = Math.PI / 3;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.045, 8, 32), platMat);
  ringB.rotation.y = Math.PI / 4;

  // Tall shimmering vertical pillar beacon inside the palace
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 1.35, 32, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#B8F5FF',
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.y = 14;

  g.add(disc, rim, coreDiamond, ringA, ringB, beam);
  return g;
}

export interface MazeWall {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  maxY: number;
}

export function createDiamondSkyRealm(platforms: StaticPlatform[]): {
  group: THREE.Group;
  crystals: THREE.Mesh[];
  portalRingA: THREE.Mesh;
  portalRingB: THREE.Mesh;
} {
  const group = new THREE.Group();
  const y0 = DIAMOND_SKY_Y;
  const crystals: THREE.Mesh[] = [];

  const diaFloorMat = new THREE.MeshPhysicalMaterial({
    color: '#DCF7FF',
    emissive: '#4FA8D8',
    emissiveIntensity: 0.32,
    roughness: 0.06,
    metalness: 0.35,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  const pearlMat = new THREE.MeshStandardMaterial({
    color: '#F4FBFF',
    emissive: '#76B5FF',
    emissiveIntensity: 0.18,
    roughness: 0.16,
    metalness: 0.72,
  });
  const prismMat = new THREE.MeshPhysicalMaterial({
    color: '#C7EAFF',
    emissive: '#9B8CFF',
    emissiveIntensity: 0.58,
    roughness: 0.04,
    metalness: 0.18,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.92,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#FFE066',
    emissive: '#B87A00',
    emissiveIntensity: 0.45,
    metalness: 0.95,
    roughness: 0.12,
  });

  const addPlat = (x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y - h / 2, z);
    m.receiveShadow = true;
    group.add(m);
    platforms.push({ x, y, z, halfW: w / 2, halfD: d / 2, thickness: h, surface: 'stone' });
    return m;
  };

  // Central vast Diamond Sanctum landing terrace
  addPlat(0, y0, 0, 34, 2.4, 34, diaFloorMat);
  // Sparkling cross-walkways
  addPlat(0, y0, -34, 12, 1.8, 38, pearlMat);
  addPlat(-30, y0 + 1.2, 0, 26, 1.8, 10, pearlMat);
  addPlat(30, y0 + 1.2, 0, 26, 1.8, 10, pearlMat);

  // === PALACE OF THE CARBONATED CRYSTALS (z = -53 to -108) ===
  // Entrance threshold where the two towering talkative Crystal Guards stand (z = -55)
  addPlat(0, y0 + 1.2, -56, 26, 2.2, 14, pearlMat);
  // Grand bubbling crystal main hall (Lord Fizz waits at z = -86)
  addPlat(0, y0 + 1.4, -84, 38, 2.4, 46, diaFloorMat);

  // Grand entrance crystal arch behind the guards
  [-9.5, 9.5].forEach((ax) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 18, 8), prismMat);
    pillar.position.set(ax, y0 + 10.2, -56);
    group.add(pillar);
    crystals.push(pillar);
  });
  const archSpan = new THREE.Mesh(new THREE.BoxGeometry(22, 2.6, 3.0), pearlMat);
  archSpan.position.set(0, y0 + 19.6, -56);
  group.add(archSpan);

  // Fizzing carbonated crystal colonnades & soaring arches along the Palace
  [-16, 16].forEach((cx) => {
    for (let z = -66; z >= -102; z -= 12) {
      const col = new THREE.Mesh(new THREE.OctahedronGeometry(1.85, 0), prismMat);
      col.scale.set(0.85, 4.8, 0.85);
      col.position.set(cx, y0 + 9.2, z);
      group.add(col);
      crystals.push(col);

      const fizzOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 10, 10),
        new THREE.MeshBasicMaterial({ color: '#E8FCFF', transparent: true, opacity: 0.78 })
      );
      fizzOrb.position.set(cx, y0 + 18.2, z);
      group.add(fizzOrb);
    }
  });

  // Grand hovering centerpiece Crystal Crown above Lord Fizz
  const crownCenter = new THREE.Mesh(new THREE.OctahedronGeometry(5.6, 0), prismMat);
  crownCenter.position.set(0, y0 + 21.0, -86);
  group.add(crownCenter);
  crystals.push(crownCenter);

  const halo1 = new THREE.Mesh(
    new THREE.TorusGeometry(9.6, 0.25, 10, 48),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.72 })
  );
  halo1.rotation.x = Math.PI / 2.6;
  halo1.position.set(0, y0 + 21.0, -86);
  group.add(halo1);

  // Fizzy pedestal under Lord Fizz (The Cowardly Diamond)
  const fizzPed = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.5, 1.3, 12), pearlMat);
  fizzPed.position.set(0, y0 + 2.05, -86);
  group.add(fizzPed);

  // Rear palace apse wall of carbonated crystals
  for (let i = -3; i <= 3; i++) {
    const spike = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 0), i % 2 === 0 ? diaFloorMat : prismMat);
    spike.scale.set(1.1, 4.8 - Math.abs(i) * 0.4, 0.8);
    spike.position.set(i * 4.5, y0 + 10.2, -106);
    group.add(spike);
  }

  // === SECRET ROOM (East Wing, x = +19 to +38, z = -86) with the PORTAL OF THE SUN ===
  addPlat(28, y0 + 1.4, -86, 20, 2.2, 18, pearlMat);
  // Glowing stepping archway hinting softly toward the east Secret Room
  const secretArchL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 11, 1.4), goldMat);
  secretArchL.position.set(19, y0 + 6.9, -91.5);
  const secretArchR = secretArchL.clone();
  secretArchR.position.z = -80.5;
  const secretArchTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 12.6), goldMat);
  secretArchTop.position.set(19, y0 + 12.8, -86);
  group.add(secretArchL, secretArchR, secretArchTop);

  // Blazing Portal of The Sun inside the Secret Room!
  const portalGroup = new THREE.Group();
  portalGroup.position.set(SUN_PORTAL_POS.x, SUN_PORTAL_POS.y, SUN_PORTAL_POS.z);
  const portalCore = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 28),
    new THREE.MeshBasicMaterial({
      color: '#FFF9D6',
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    })
  );
  portalCore.rotation.y = -Math.PI / 2;
  const portalRingA = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.36, 12, 36), goldMat);
  portalRingA.rotation.y = Math.PI / 2;
  const portalRingB = new THREE.Mesh(
    new THREE.TorusGeometry(4.65, 0.16, 10, 36),
    new THREE.MeshBasicMaterial({ color: '#FFE066' })
  );
  portalRingB.rotation.y = Math.PI / 2;
  portalGroup.add(portalCore, portalRingA, portalRingB);
  group.add(portalGroup);

  // Towering translucent diamond spires around the central plaza
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = 14.5;
    const col = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), prismMat);
    col.scale.set(0.9, 4.4, 0.9);
    col.position.set(Math.cos(a) * rad, y0 + 5.2, Math.sin(a) * rad);
    group.add(col);
    crystals.push(col);
  }

  // Orbiting sky-shards of diamond across the horizon
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rad = 44 + (i % 4) * 18;
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.2 + (i % 3) * 1.3, 0),
      i % 2 === 0 ? diaFloorMat : prismMat
    );
    shard.scale.y = 1.8 + (i % 3) * 0.4;
    shard.position.set(Math.cos(a) * rad, y0 + ((i % 5) - 2) * 7.5, -42 + Math.sin(a) * rad);
    group.add(shard);
    crystals.push(shard);
  }

  return { group, crystals, portalRingA, portalRingB };
}

export interface CrystalGuardsRig {
  root: THREE.Group;
  leftGuard: THREE.Group;
  rightGuard: THREE.Group;
  updateGuards: (panic: number, opened: number, elapsed: number) => void;
}

export function createCrystalGuards(): CrystalGuardsRig {
  const root = new THREE.Group();
  root.position.set(GUARDS_POS.x, DIAMOND_SKY_Y + 1.2, GUARDS_POS.z);

  const armorMat = new THREE.MeshPhysicalMaterial({
    color: '#A5E8FF',
    emissive: '#3D78C2',
    emissiveIntensity: 0.35,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 1.0,
  });
  const shieldMat = new THREE.MeshStandardMaterial({
    color: '#C9B8FF',
    emissive: '#5934C9',
    emissiveIntensity: 0.3,
    roughness: 0.18,
    metalness: 0.85,
  });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#141820', roughness: 0.1 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.1 });

  const makeGuard = (x: number, spearSide: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 1.8), armorMat);
    torso.position.y = 3.0;
    const helm = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), shieldMat);
    helm.position.y = 5.6;
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), whiteMat);
    eL.position.set(-0.36, 5.6, 0.78);
    const pL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
    pL.position.set(-0.36, 5.6, 0.96);
    const eR = eL.clone();
    eR.position.x = 0.36;
    const pR = pL.clone();
    pR.position.x = 0.36;

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.6, 0.95), armorMat);
    legL.position.set(-0.65, 0.8, 0);
    const legR = legL.clone();
    legR.position.x = 0.65;

    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 0.35), shieldMat);
    shield.position.set(-spearSide * 1.55, 2.7, 0.95);

    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.2, 6), armorMat);
    spear.position.set(spearSide * 1.65, 3.6, 0.45);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.0, 4), whiteMat);
    tip.position.set(spearSide * 1.65, 6.9, 0.45);

    g.add(torso, helm, eL, pL, eR, pR, legL, legR, shield, spear, tip);
    return g;
  };

  const leftGuard = makeGuard(-2.8, -1);
  const rightGuard = makeGuard(2.8, 1);
  root.add(leftGuard, rightGuard);

  const updateGuards = (panic: number, opened: number, elapsed: number) => {
    const shake = panic * 0.22;
    const spread = opened * 4.8;
    leftGuard.position.x = -2.8 - spread + Math.sin(elapsed * 52) * shake;
    rightGuard.position.x = 2.8 + spread + Math.cos(elapsed * 49) * shake;
    leftGuard.rotation.z = Math.sin(elapsed * 42) * panic * 0.09;
    rightGuard.rotation.z = -Math.sin(elapsed * 44) * panic * 0.09;
  };

  return { root, leftGuard, rightGuard, updateGuards };
}

export interface CowardlyDiamondRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  updateExpression: (panic: number, elapsed: number, isTalking: boolean) => void;
}

export function createCowardlyDiamond(): CowardlyDiamondRig {
  const root = new THREE.Group();
  root.position.set(COWARDLY_DIAMOND_POS.x, COWARDLY_DIAMOND_POS.y, COWARDLY_DIAMOND_POS.z);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const diaMat = new THREE.MeshPhysicalMaterial({
    color: '#DDF8FF',
    emissive: '#58C4FF',
    emissiveIntensity: 0.45,
    roughness: 0.05,
    metalness: 0.25,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.94,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(2.35, 0), diaMat);
  gem.scale.set(1.0, 1.35, 0.92);
  bodyGroup.add(gem);

  // Expressive frightened eyes & mouth
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.1 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#101828', roughness: 0.1 });
  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), whiteMat);
  lEye.position.set(-0.62, 0.42, 1.48);
  const rEye = lEye.clone();
  rEye.position.x = 0.62;
  const lPup = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), pupilMat);
  lPup.position.set(-0.62, 0.42, 1.82);
  const rPup = lPup.clone();
  rPup.position.x = 0.62;

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.08, 8, 14),
    new THREE.MeshStandardMaterial({ color: '#102438', roughness: 0.5 })
  );
  mouth.position.set(0, -0.45, 1.55);

  // Tiny tilted sparkling crown
  const crown = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.14, 8, 12),
    new THREE.MeshStandardMaterial({ color: '#FFE066', metalness: 0.96, roughness: 0.1 })
  );
  crown.rotation.x = Math.PI / 2;
  crown.position.set(0.2, 2.95, 0);

  // Fizzy halo rings
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.08, 8, 36),
    new THREE.MeshBasicMaterial({ color: '#B5F3FF', transparent: true, opacity: 0.68 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.6;
  root.add(ring);

  bodyGroup.add(lEye, rEye, lPup, rPup, mouth, crown);

  const updateExpression = (panic: number, elapsed: number, isTalking: boolean) => {
    const shake = panic * 0.25;
    bodyGroup.position.x = Math.sin(elapsed * 60) * shake;
    bodyGroup.position.y = Math.sin(elapsed * 2.8) * 0.35 + Math.cos(elapsed * 74) * shake * 0.4;
    bodyGroup.rotation.z = Math.sin(elapsed * 48) * panic * 0.14;
    const talkOpen = isTalking ? Math.abs(Math.sin(elapsed * 18)) * 0.45 : 0;
    mouth.scale.set(1 + panic * 0.3, 0.55 + panic * 0.8 + talkOpen, 1);
    const pupScale = 1 - panic * 0.34;
    lPup.scale.setScalar(pupScale);
    rPup.scale.setScalar(pupScale);
    ring.rotation.z = elapsed * (0.6 + panic * 2.2);
  };

  return { root, bodyGroup, updateExpression };
}

export function createSunLabyrinthRealm(
  platforms: StaticPlatform[],
  mazeWalls: MazeWall[]
): {
  group: THREE.Group;
  moonPedestalOrb: THREE.Mesh;
  wallMats: THREE.MeshStandardMaterial[];
} {
  const group = new THREE.Group();
  const y0 = SUN_STAGE_Y;

  const floorMat = new THREE.MeshStandardMaterial({
    color: '#FFF9DF',
    emissive: '#FFD966',
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.35,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#FFF3BD',
    emissive: '#FFCC33',
    emissiveIntensity: 0.38,
    roughness: 0.22,
    metalness: 0.48,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#FFE88A',
    emissiveIntensity: 0.65,
    roughness: 0.14,
    metalness: 0.65,
  });

  // Expansive Sun Labyrinth plaza floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(76, 2.4, 96), floorMat);
  floor.position.set(0, y0 - 1.2, -36);
  floor.receiveShadow = true;
  group.add(floor);
  platforms.push({ x: 0, y: y0, z: -36, halfW: 38, halfD: 48, thickness: 2.4, surface: 'stone' });

  const addWall = (x: number, z: number, w: number, d: number, h: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y0 + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.35, d + 0.35), trimMat);
    cap.position.set(x, y0 + h + 0.17, z);
    group.add(m, cap);
    // Low enough that players can clearly see over & jump onto every interior wall!
    mazeWalls.push({ x, z, halfW: w / 2, halfD: d / 2, maxY: y0 + h });
    platforms.push({ x, y: y0 + h + 0.35, z, halfW: w / 2, halfD: d / 2, thickness: 0.5, surface: 'stone' });
  };

  // Shared maze wall layout synced 1:1 with the Sun Labyrinth Minimap!
  SUN_MAZE_WALLS.forEach((w, idx) => {
    const isOuter = idx < 4;
    addWall(w.x, w.z, w.w, w.d, isOuter ? 4.8 : 2.75);
  });

  // Tall glowing solar beacon rising above the Nice Sun so you can always spot her!
  const sunBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 2.2, 42, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#FFE87D',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  sunBeacon.position.set(NICE_SUN_POS.x, y0 + 21, NICE_SUN_POS.z);
  group.add(sunBeacon);

  // Glowing Moon Awakening Pedestal right beside The Circle Of Light & Nice Sun!
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 1.3, 18), trimMat);
  ped.position.set(0, y0 + 0.65, -59);
  const moonPedestalOrb = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 18, 16),
    new THREE.MeshStandardMaterial({
      color: '#DCEEFF',
      emissive: '#78A8FF',
      emissiveIntensity: 0.95,
      roughness: 0.14,
      metalness: 0.35,
    })
  );
  moonPedestalOrb.position.set(0, y0 + 2.85, -59);
  group.add(ped, moonPedestalOrb);

  return { group, moonPedestalOrb, wallMats: [floorMat, wallMat, trimMat] };
}

export interface CircleOfLightRig {
  root: THREE.Group;
  updateBounce: (elapsed: number, moonAwakened: boolean) => void;
}

export function createCircleOfLight(): CircleOfLightRig {
  const root = new THREE.Group();
  root.position.set(CIRCLE_OF_LIGHT_POS.x, CIRCLE_OF_LIGHT_POS.y, CIRCLE_OF_LIGHT_POS.z);

  const ringMat = new THREE.MeshBasicMaterial({ color: '#FFF7B0' });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.42, 14, 40), ringMat);
  const core = new THREE.Mesh(
    new THREE.CircleGeometry(2.05, 32),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  const rayRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.3, 0.12, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#FFE066', transparent: true, opacity: 0.72 })
  );

  // Cute brave childish eyes & cheerful smile!
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#2B2200' });
  const cheekMat = new THREE.MeshBasicMaterial({ color: '#FF9EBB', transparent: true, opacity: 0.8 });
  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), eyeMat);
  lEye.position.set(-0.68, 0.35, 0.25);
  const rEye = lEye.clone();
  rEye.position.x = 0.68;
  const lCheek = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), cheekMat);
  lCheek.scale.set(1.2, 0.7, 0.4);
  lCheek.position.set(-1.12, -0.08, 0.2);
  const rCheek = lCheek.clone();
  rCheek.position.x = 1.12;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 8, 16, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.18, 0.22);

  root.add(ring, core, rayRing, lEye, rEye, lCheek, rCheek, smile);

  const updateBounce = (elapsed: number, moonAwakened: boolean) => {
    root.position.y = CIRCLE_OF_LIGHT_POS.y + Math.abs(Math.sin(elapsed * 4.2)) * 1.15;
    root.rotation.z = Math.sin(elapsed * 2.6) * 0.12;
    rayRing.rotation.z = elapsed * (moonAwakened ? 0.9 : 1.8);
    ringMat.color.set(moonAwakened ? '#E6F5FF' : '#FFF7B0');
  };

  return { root, updateBounce };
}

export interface NiceSunRig {
  root: THREE.Group;
  updateSun: (elapsed: number) => void;
}

export function createNiceSun(): NiceSunRig {
  const root = new THREE.Group();
  root.position.set(NICE_SUN_POS.x, NICE_SUN_POS.y, NICE_SUN_POS.z);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(2.45, 22, 18),
    new THREE.MeshStandardMaterial({
      color: '#FFF4A3',
      emissive: '#FFC126',
      emissiveIntensity: 0.95,
      roughness: 0.18,
      metalness: 0.15,
    })
  );
  const raysGroup = new THREE.Group();
  const rayMat = new THREE.MeshBasicMaterial({ color: '#FFE066' });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 6), rayMat);
    cone.position.set(Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0);
    cone.rotation.z = a - Math.PI / 2;
    raysGroup.add(cone);
  }

  // Friendly warm smiling eyes & rosy cheeks facing +Z
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#4A2B00' });
  const cheekMat = new THREE.MeshBasicMaterial({ color: '#FF917D', transparent: true, opacity: 0.78 });
  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), eyeMat);
  lEye.position.set(-0.72, 0.42, 2.28);
  const rEye = lEye.clone();
  rEye.position.x = 0.72;
  const lCheek = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), cheekMat);
  lCheek.scale.set(1.3, 0.7, 0.4);
  lCheek.position.set(-1.18, -0.05, 2.15);
  const rCheek = lCheek.clone();
  rCheek.position.x = 1.18;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.1, 8, 16, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.18, 2.34);

  root.add(core, raysGroup, lEye, rEye, lCheek, rCheek, smile);

  const updateSun = (elapsed: number) => {
    root.position.y = NICE_SUN_POS.y + Math.sin(elapsed * 2.1) * 0.42;
    raysGroup.rotation.z = elapsed * 0.65;
  };
  return { root, updateSun };
}

export interface MoonStageResult {
  group: THREE.Group;
  dishes: THREE.Group[];
  earthMesh: THREE.Mesh;
}

export function createMoonStageRealm(platforms: StaticPlatform[]): MoonStageResult {
  const group = new THREE.Group();
  const y0 = MOON_STAGE_Y;
  const dishes: THREE.Group[] = [];

  const lunarMat = new THREE.MeshStandardMaterial({
    color: '#B8C1D1',
    roughness: 0.88,
    metalness: 0.08,
  });
  const craterMat = new THREE.MeshStandardMaterial({
    color: '#8D97AB',
    roughness: 0.94,
    metalness: 0.04,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#E6F0FF',
    roughness: 0.18,
    metalness: 0.92,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#F5C444',
    emissive: '#7A4F00',
    emissiveIntensity: 0.2,
    roughness: 0.16,
    metalness: 0.94,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: '#1E4C9A',
    emissive: '#0B2457',
    emissiveIntensity: 0.45,
    roughness: 0.24,
    metalness: 0.65,
  });

  // Main wide lunar arena & Satellite Palace courtyard
  const addPlat = (x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y - h / 2, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    platforms.push({ x, y, z, halfW: w / 2, halfD: d / 2, thickness: h, surface: 'stone' });
  };

  // Battle courtyard (z = 12 to -44) + raised Satellite Palace terrace (z = -44 to -86)
  addPlat(0, y0, -16, 48, 3.0, 56, lunarMat);
  addPlat(0, y0 + 1.2, -64, 38, 3.6, 42, chromeMat);

  // Decorative lunar craters around the moon arena
  [
    [-16, 2, 4.2],
    [15, -6, 3.6],
    [-18, -28, 4.8],
    [18, -32, 3.4],
    [8, 4, 2.8],
  ].forEach(([cx, cz, rad]) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.55, 8, 22), craterMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(cx, y0 + 0.14, cz);
    const pit = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.9, 18), craterMat);
    pit.rotation.x = -Math.PI / 2;
    pit.position.set(cx, y0 + 0.05, cz);
    group.add(rim, pit);
  });

  // Distant luminous Earth visible in the starry space backdrop!
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(28, 24, 18),
    new THREE.MeshStandardMaterial({
      color: '#3498DB',
      emissive: '#14538A',
      emissiveIntensity: 0.55,
      roughness: 0.65,
    })
  );
  earthMesh.position.set(-72, y0 + 36, -135);
  const earthAtmo = new THREE.Mesh(
    new THREE.SphereGeometry(30.2, 24, 18),
    new THREE.MeshBasicMaterial({ color: '#9BE0FF', transparent: true, opacity: 0.22 })
  );
  earthMesh.add(earthAtmo);
  group.add(earthMesh);

  // === SATELLITE PALACE (chrome domes, golden orbital rings, solar panel wings!) ===
  const palaceDome = new THREE.Mesh(
    new THREE.SphereGeometry(11.5, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    chromeMat
  );
  palaceDome.position.set(0, y0 + 1.2, -76);
  const domeBand = new THREE.Mesh(new THREE.TorusGeometry(11.8, 0.45, 8, 32), goldMat);
  domeBand.rotation.x = Math.PI / 2;
  domeBand.position.set(0, y0 + 2.2, -76);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.85, 16, 10), goldMat);
  spire.position.set(0, y0 + 17.5, -76);
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 14, 12),
    new THREE.MeshBasicMaterial({ color: '#9AEBFF' })
  );
  beacon.position.set(0, y0 + 25.8, -76);
  group.add(palaceDome, domeBand, spire, beacon);

  // Giant blue solar-panel palace wings left & right!
  [-19, 19].forEach((wx) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 8), solarMat);
    panel.position.set(wx, y0 + 8.5, -72);
    panel.rotation.x = 0.25;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.35, 8.6), goldMat);
    frame.position.copy(panel.position);
    frame.rotation.copy(panel.rotation);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 8.5, 8), chromeMat);
    strut.position.set(wx * 0.72, y0 + 4.8, -72);
    group.add(panel, frame, strut);
  });

  // Rotating satellite dishes flanking the throne terrace
  [-14, 14].forEach((dx) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.85, 10, 10), chromeMat);
    mast.position.set(dx, y0 + 6.2, -58);
    const dishHead = new THREE.Group();
    dishHead.position.set(dx, y0 + 11.4, -58);
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      chromeMat
    );
    bowl.rotation.x = Math.PI * 0.72;
    const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 6), goldMat);
    spike.position.set(0, 1.0, 1.5);
    spike.rotation.x = 0.65;
    dishHead.add(bowl, spike);
    group.add(mast, dishHead);
    dishes.push(dishHead);
  });

  return { group, dishes, earthMesh };
}

export interface MoonVillainRig {
  root: THREE.Group;
  body: THREE.Group;
  hpBarFill: THREE.Mesh;
  updateAnim: (elapsed: number, hpRatio: number, hitFlash: number) => void;
}

export function createMoonVillain(color: string, accent: string): MoonVillainRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const armorMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.22,
    roughness: 0.3,
    metalness: 0.72,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.4,
    roughness: 0.12,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 1.5), armorMat);
  torso.position.y = 2.0;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 0), armorMat);
  head.position.y = 3.85;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.42), visorMat);
  visor.position.set(0, 3.88, 0.68);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 0.55), armorMat);
  armL.position.set(-1.35, 2.2, 0.25);
  const armR = armL.clone();
  armR.position.x = 1.35;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, 0.7), armorMat);
  legL.position.set(-0.52, 0.5, 0);
  const legR = legL.clone();
  legR.position.x = 0.52;
  body.add(torso, head, visor, armL, armR, legL, legR);

  // Floating HP bar above the villain
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.36),
    new THREE.MeshBasicMaterial({ color: '#141B29', side: THREE.DoubleSide })
  );
  hpBg.position.y = 5.4;
  const hpFillGeo = new THREE.PlaneGeometry(2.44, 0.22);
  const hpBarFill = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: '#FF5E7E', side: THREE.DoubleSide })
  );
  hpBarFill.position.set(0, 5.4, 0.02);
  root.add(hpBg, hpBarFill);

  const updateAnim = (elapsed: number, hpRatio: number, hitFlash: number) => {
    body.position.y = Math.abs(Math.sin(elapsed * 4.5)) * 0.25;
    armL.rotation.x = Math.sin(elapsed * 5.2) * 0.45;
    armR.rotation.x = -Math.sin(elapsed * 5.2) * 0.45;
    hpBarFill.scale.x = Math.max(0.01, hpRatio);
    hpBarFill.position.x = -(1 - Math.max(0.01, hpRatio)) * 1.22;
    armorMat.emissive.set(hitFlash > 0.1 ? '#FFFFFF' : color);
    armorMat.emissiveIntensity = hitFlash > 0.1 ? 1.5 : 0.22;
  };

  return { root, body, hpBarFill, updateAnim };
}

export interface SatelliteKingRig {
  root: THREE.Group;
  updateRoyal: (elapsed: number) => void;
}

export function createKingOfSatellites(): SatelliteKingRig {
  const root = new THREE.Group();
  root.position.set(SATELLITE_KING_POS.x, SATELLITE_KING_POS.y, SATELLITE_KING_POS.z);

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#FFE066',
    emissive: '#8A5200',
    emissiveIntensity: 0.24,
    metalness: 0.94,
    roughness: 0.14,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: '#EAF3FF',
    metalness: 0.88,
    roughness: 0.16,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: '#2B7BFF',
    emissive: '#103D94',
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.2,
  });

  // Core golden satellite chassis
  const core = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 2.2), goldMat);
  core.castShadow = true;
  // Twin shimmering royal solar-panel wings
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 0.22), solarMat);
  wingL.position.set(-3.55, 0.2, -0.2);
  const wingR = wingL.clone();
  wingR.position.x = 3.55;
  // Friendly royal eyes facing +Z
  const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  eyeW.position.set(-0.62, 0.45, 1.05);
  const eyeWR = eyeW.clone();
  eyeWR.position.x = 0.62;
  const pupL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), new THREE.MeshBasicMaterial({ color: '#0D2140' }));
  pupL.position.set(-0.62, 0.45, 1.38);
  const pupR = pupL.clone();
  pupR.position.x = 0.62;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 14, Math.PI), new THREE.MeshBasicMaterial({ color: '#2B1B00' }));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.25, 1.15);

  // Dish antenna royal crown!
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.6, 12), silverMat);
  crownBase.position.y = 1.95;
  const dish = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 18), goldMat);
  dish.rotation.x = Math.PI / 2;
  dish.position.y = 2.4;
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.1, 8, 36),
    new THREE.MeshBasicMaterial({ color: '#9AEBFF', transparent: true, opacity: 0.72 })
  );
  orbitRing.rotation.x = Math.PI / 2.3;

  root.add(core, wingL, wingR, eyeW, eyeWR, pupL, pupR, smile, crownBase, dish, orbitRing);

  const updateRoyal = (elapsed: number) => {
    root.position.y = SATELLITE_KING_POS.y + Math.sin(elapsed * 2.2) * 0.4;
    orbitRing.rotation.z = elapsed * 1.1;
    wingL.rotation.x = Math.sin(elapsed * 1.8) * 0.12;
    wingR.rotation.x = -Math.sin(elapsed * 1.8) * 0.12;
  };

  return { root, updateRoyal };
}

export interface MarsStageResult {
  group: THREE.Group;
  phobosMesh: THREE.Mesh;
}

export function createMarsStageRealm(platforms: StaticPlatform[]): MarsStageResult {
  const group = new THREE.Group();
  const y0 = MARS_STAGE_Y;

  const dustMat = new THREE.MeshStandardMaterial({
    color: '#C75E38',
    roughness: 0.94,
    metalness: 0.04,
  });
  const rockMat = new THREE.MeshStandardMaterial({
    color: '#8D371F',
    roughness: 0.96,
    metalness: 0.05,
  });
  const sandRidgeMat = new THREE.MeshStandardMaterial({
    color: '#E07E50',
    roughness: 0.9,
    metalness: 0.02,
  });

  // Expansive red Martian basin
  const floor = new THREE.Mesh(new THREE.BoxGeometry(92, 3.2, 108), dustMat);
  floor.position.set(0, y0 - 1.6, -32);
  floor.receiveShadow = true;
  group.add(floor);
  platforms.push({ x: 0, y: y0, z: -32, halfW: 46, halfD: 54, thickness: 3.2, surface: 'sand' });

  // Martian craters & rim boulders around the Dust Child & lost kids
  [
    [-28, -26, 5.2],
    [30, -30, 5.6],
    [-22, -62, 5.0],
    [24, -60, 5.2],
    [0, -14, 4.6],
    [-10, -40, 3.8],
    [12, -46, 3.4],
  ].forEach(([cx, cz, rad], idx) => {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.58, 8, 22),
      idx < 4 ? sandRidgeMat : rockMat
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(cx, y0 + 0.16, cz);
    const pit = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.88, 18), rockMat);
    pit.rotation.x = -Math.PI / 2;
    pit.position.set(cx, y0 + 0.04, cz);
    group.add(rim, pit);
  });

  // Canyon mesa ridges & red boulders framing the horizon
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rx = Math.cos(a) * (41 + (i % 3) * 3.5);
    const rz = -32 + Math.sin(a) * (48 + (i % 2) * 3.5);
    const h = 7 + (i % 4) * 3.5;
    const mesa = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2 + (i % 3), 5.6 + (i % 2), h, 7),
      i % 2 === 0 ? rockMat : sandRidgeMat
    );
    mesa.position.set(rx, y0 + h / 2 - 0.5, rz);
    mesa.castShadow = true;
    group.add(mesa);
  }

  // Two carved Mars rock arches leading toward the lost kids
  [
    [-16, -42, 0.45],
    [18, -42, -0.45],
  ].forEach(([ax, az, rot]) => {
    const arch = new THREE.Group();
    arch.position.set(ax, y0, az);
    arch.rotation.y = rot;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 2.2), rockMat);
    p1.position.set(-4.5, 4.2, 0);
    const p2 = p1.clone();
    p2.position.x = 4.5;
    const top = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.0, 2.4), sandRidgeMat);
    top.position.set(0, 8.8, 0);
    arch.add(p1, p2, top);
    group.add(arch);
  });

  // Small cratered Phobos floating in the rusty Martian sky
  const phobosMesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(9.5, 1),
    new THREE.MeshStandardMaterial({ color: '#9E8E85', roughness: 0.94, metalness: 0.06 })
  );
  phobosMesh.position.set(54, y0 + 38, -110);
  group.add(phobosMesh);

  return { group, phobosMesh };
}

export interface DustChildRig {
  root: THREE.Group;
  body: THREE.Group;
  updateChild: (elapsed: number, rescued: boolean) => void;
}

export function createDustChild(color = '#FFE0B5', isLeader = false): DustChildRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({
    color,
    emissive: isLeader ? '#D47B2B' : '#B86220',
    emissiveIntensity: 0.25,
    roughness: 0.65,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: isLeader ? '#FF7043' : '#7CE8E0',
    emissive: isLeader ? '#A83214' : '#1E706A',
    emissiveIntensity: 0.3,
    roughness: 0.5,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#24140A' });

  const scale = isLeader ? 1.18 : 0.98;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.85, 1.45, 12), scarfMat);
  torso.position.y = 1.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), skinMat);
  head.position.y = 2.35;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), eyeMat);
  eyeL.position.set(-0.24, 2.4, 0.64);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.24;
  // Confident brave eyebrows angled slightly inward!
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), eyeMat);
  browL.position.set(-0.24, 2.6, 0.66);
  browL.rotation.z = -0.22;
  const browR = browL.clone();
  browR.position.x = 0.24;
  browR.rotation.z = 0.22;

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 12, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, 2.18, 0.67);

  // Brave arms on hips!
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 4, 8), skinMat);
  armL.position.set(-0.85, 1.35, 0.1);
  armL.rotation.z = 0.65;
  const armR = armL.clone();
  armR.position.x = 0.85;
  armR.rotation.z = -0.65;

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.9, isLeader ? 24 : 20, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: isLeader ? '#FFCB7D' : '#7CE8E0',
      transparent: true,
      opacity: isLeader ? 0.16 : 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  beacon.position.y = isLeader ? 12 : 10;

  body.add(torso, head, eyeL, eyeR, browL, browR, smile, armL, armR);
  body.scale.setScalar(scale);
  root.add(beacon);

  const updateChild = (elapsed: number, rescued: boolean) => {
    body.position.y = rescued ? Math.abs(Math.sin(elapsed * 5.2)) * 0.65 : Math.sin(elapsed * 2.4) * 0.08;
    beacon.visible = !rescued || isLeader;
    beacon.rotation.y = elapsed * 0.8;
  };

  return { root, body, updateChild };
}

export interface MarsMonsterRig {
  root: THREE.Group;
  body: THREE.Group;
  updateMonster: (elapsed: number, panic: number, fleeing: boolean) => void;
}

export function createMarsMonster(): MarsMonsterRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const hideMat = new THREE.MeshStandardMaterial({
    color: '#4B2848',
    emissive: '#220C21',
    emissiveIntensity: 0.25,
    roughness: 0.72,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: '#8C4D6A',
    roughness: 0.78,
  });
  const hornMat = new THREE.MeshStandardMaterial({ color: '#FFE0A3', roughness: 0.4 });
  const eyeW = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const pupil = new THREE.MeshBasicMaterial({ color: '#140814' });

  const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), hideMat);
  torso.position.y = 2.0;
  torso.scale.set(1.15, 1.0, 0.92);
  torso.castShadow = true;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 10), bellyMat);
  belly.position.set(0, 1.75, 0.65);

  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.1, 6), hornMat);
  hornL.position.set(-0.78, 3.3, 0.15);
  hornL.rotation.z = 0.42;
  const hornR = hornL.clone();
  hornR.position.x = 0.78;
  hornR.rotation.z = -0.42;

  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), eyeW);
  lEye.position.set(-0.46, 2.38, 1.05);
  const rEye = lEye.clone();
  rEye.position.x = 0.46;
  const lPup = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), pupil);
  lPup.position.set(-0.46, 2.38, 1.32);
  const rPup = lPup.clone();
  rPup.position.x = 0.46;

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.1, 0.65), hideMat);
  legL.position.set(-0.55, 0.55, 0);
  const legR = legL.clone();
  legR.position.x = 0.55;

  body.add(torso, belly, hornL, hornR, lEye, rEye, lPup, rPup, legL, legR);

  const updateMonster = (elapsed: number, panic: number, fleeing: boolean) => {
    const kick = fleeing ? Math.sin(elapsed * 22) * 0.9 : Math.sin(elapsed * 6.5) * 0.6;
    legR.rotation.x = kick;
    legL.rotation.x = -kick;
    const shake = panic * 0.24;
    body.position.x = Math.sin(elapsed * 55) * shake;
    body.position.y = Math.abs(Math.sin(elapsed * (fleeing ? 12 : 4.2))) * (fleeing ? 0.55 : 0.16);
    body.rotation.z = Math.sin(elapsed * 42) * panic * 0.12;
  };

  return { root, body, updateMonster };
}

export interface GanymedeStageResult {
  group: THREE.Group;
  gateMesh: THREE.Mesh;
  coreCrystal: THREE.Mesh;
  jupiterMesh: THREE.Mesh;
}

export function createGanymedeStageRealm(
  platforms: StaticPlatform[],
  ganymedeWalls: MazeWall[]
): GanymedeStageResult {
  const group = new THREE.Group();
  const y0 = GANYMEDE_STAGE_Y;

  const iceFloorMat = new THREE.MeshStandardMaterial({
    color: '#A6D4EA',
    emissive: '#163D5E',
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.26,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#D4F1FF',
    emissive: '#215B8C',
    emissiveIntensity: 0.34,
    roughness: 0.18,
    metalness: 0.35,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#7CEEFF',
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.6,
  });
  const gateMat = new THREE.MeshStandardMaterial({
    color: '#FFD66B',
    emissive: '#C97B12',
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.88,
  });

  // Expansive icy Ganymede platform floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(84, 3.0, 112), iceFloorMat);
  floor.position.set(0, y0 - 1.5, -22);
  floor.receiveShadow = true;
  group.add(floor);
  platforms.push({ x: 0, y: y0, z: -22, halfW: 42, halfD: 56, thickness: 3.0, surface: 'stone' });

  let gateMesh!: THREE.Mesh;
  GANYMEDE_WALLS.forEach((w) => {
    const h = w.isGate ? 6.2 : 6.4;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, h, w.d), w.isGate ? gateMat : wallMat);
    mesh.position.set(w.x, y0 + h / 2, w.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    if (w.isGate) {
      gateMesh = mesh;
      // Glowing keyhole emblem on the locked Labyrinth Gate
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.9, 0.2, 8, 18),
        new THREE.MeshBasicMaterial({ color: '#FFF4A3' })
      );
      ring.position.set(0, 0.5, 1.08);
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.3, 0.15),
        new THREE.MeshBasicMaterial({ color: '#1F1400' })
      );
      slot.position.set(0, -0.5, 1.08);
      mesh.add(ring, slot);
    } else {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w.w + 0.3, 0.38, w.d + 0.3), capMat);
      cap.position.set(w.x, y0 + h + 0.19, w.z);
      group.add(cap);
    }

    ganymedeWalls.push({ x: w.x, z: w.z, halfW: w.w / 2, halfD: w.d / 2, maxY: y0 + h + 10 });
  });

  // Glowing Core Sanctuary Crystal inside the inner Labyrinth
  const coreCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.4, 0),
    new THREE.MeshPhysicalMaterial({
      color: '#B5F6FF',
      emissive: '#38B8FF',
      emissiveIntensity: 0.9,
      roughness: 0.06,
      metalness: 0.28,
      clearcoat: 1.0,
    })
  );
  coreCrystal.scale.set(0.95, 1.5, 0.95);
  coreCrystal.position.set(GANYMEDE_CORE_POS.x, GANYMEDE_CORE_POS.y, GANYMEDE_CORE_POS.z);
  const coreRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.14, 8, 32),
    new THREE.MeshBasicMaterial({ color: '#9AEBFF', transparent: true, opacity: 0.72 })
  );
  coreRing.rotation.x = Math.PI / 2;
  coreCrystal.add(coreRing);
  group.add(coreCrystal);

  // Giant striped Jupiter looming majestically in Ganymede's starry sky!
  const jupCanvas = document.createElement('canvas');
  jupCanvas.width = 256;
  jupCanvas.height = 128;
  const ctx = jupCanvas.getContext('2d');
  if (ctx) {
    const bands = ['#D9B48F', '#B67752', '#EED8BE', '#C98A5C', '#9E5E3E', '#E3C39D', '#C08358', '#A66F52'];
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, (i * 128) / bands.length, 256, 128 / bands.length + 2);
    });
    ctx.fillStyle = '#C6533B';
    ctx.beginPath();
    ctx.ellipse(140, 82, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const jupTex = new THREE.CanvasTexture(jupCanvas);
  jupTex.colorSpace = THREE.SRGBColorSpace;
  const jupiterMesh = new THREE.Mesh(
    new THREE.SphereGeometry(52, 28, 22),
    new THREE.MeshStandardMaterial({ map: jupTex, roughness: 0.75, emissive: '#3D2414', emissiveIntensity: 0.25 })
  );
  jupiterMesh.position.set(22, y0 + 58, -170);
  group.add(jupiterMesh);

  return { group, gateMesh, coreCrystal, jupiterMesh };
}

export function createIceKey(color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.75,
    metalness: 0.9,
    roughness: 0.14,
  });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.17, 10, 20), mat);
  bow.position.y = 0.7;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.45, 8), mat);
  shaft.position.y = -0.3;
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.18), mat);
  tooth1.position.set(0.32, -0.68, 0);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.18), mat);
  tooth2.position.set(0.25, -0.38, 0);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.72, 16, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.y = 7.5;
  g.add(bow, shaft, tooth1, tooth2, beam);
  return g;
}

export interface JupiterStageResult {
  group: THREE.Group;
  redSpotDisc: THREE.Mesh;
  stormRings: THREE.Mesh[];
}

export function createJupiterStageRealm(
  platforms: StaticPlatform[],
  jellyPads: SoftJellyPad[]
): JupiterStageResult {
  const group = new THREE.Group();
  const y0 = JUPITER_STAGE_Y;

  const bandCreamMat = new THREE.MeshStandardMaterial({
    color: '#F2DEC0',
    emissive: '#5E3D1C',
    emissiveIntensity: 0.16,
    roughness: 0.72,
    metalness: 0.08,
  });
  const bandAmberMat = new THREE.MeshStandardMaterial({
    color: '#D98E54',
    emissive: '#592910',
    emissiveIntensity: 0.18,
    roughness: 0.7,
    metalness: 0.1,
  });
  const bandRedMat = new THREE.MeshStandardMaterial({
    color: '#B8543A',
    emissive: '#4D180E',
    emissiveIntensity: 0.2,
    roughness: 0.68,
    metalness: 0.12,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#FFD25A',
    emissive: '#9E6108',
    emissiveIntensity: 0.4,
    metalness: 0.9,
    roughness: 0.2,
  });

  JUPITER_PLATFORMS.forEach((p, idx) => {
    const topY = y0 + p.yOffset;
    const h = 3.2;
    const mat = p.kind === 'spire' ? bandRedMat : idx % 2 === 0 ? bandAmberMat : bandCreamMat;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(p.w, h, p.d), mat);
    deck.position.set(p.x, topY - h / 2, p.z);
    deck.receiveShadow = true;
    deck.castShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.5, 0.36, p.d + 0.5), goldTrimMat);
    trim.position.set(p.x, topY - 0.12, p.z);
    group.add(deck, trim);

    // Floating tapered under-cloud cone beneath outer islands
    if (p.kind !== 'bridge') {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(Math.min(p.w, p.d) * 0.46, 12, 8),
        bandRedMat
      );
      cone.rotation.x = Math.PI;
      cone.position.set(p.x, topY - h - 6, p.z);
      group.add(cone);
    }

    platforms.push({
      x: p.x,
      y: topY,
      z: p.z,
      halfW: p.w / 2,
      halfD: p.d / 2,
      thickness: h,
      surface: 'sand',
    });
  });

  // Tricky storm pillars & cloud arches that hide astronauts behind them
  const addPillar = (x: number, yOff: number, z: number, h: number, r = 3.2) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, h, 8), bandRedMat);
    col.position.set(x, y0 + yOff + h / 2, z);
    col.castShadow = true;
    const cap = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, 0.35, 8, 18), goldTrimMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(x, y0 + yOff + h - 0.4, z);
    group.add(col, cap);
  };
  addPillar(-82, 0, -28, 16, 4.2); // hides Astro Mira
  addPillar(88, 6, -42, 13, 3.4);  // hides Astro Nova
  addPillar(-70, 8, -114, 13, 3.2); // hides Astro Kip
  addPillar(74, 2, -124, 16, 3.8);  // hides Astro Sol
  addPillar(90, 2, -126, 12, 2.8);
  addPillar(-10, 12, -148, 11, 2.5);
  addPillar(10, 12, -148, 11, 2.5);

  // Swirling Great Red Spot landmark decal inlaid on central basin
  const redSpotDisc = new THREE.Mesh(
    new THREE.RingGeometry(6, 22, 36),
    new THREE.MeshBasicMaterial({
      color: '#D95338',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    })
  );
  redSpotDisc.rotation.x = -Math.PI / 2;
  redSpotDisc.position.set(0, y0 + 0.08, -98);
  const spotCore = new THREE.Mesh(
    new THREE.CircleGeometry(7.2, 24),
    new THREE.MeshBasicMaterial({ color: '#FF9B6B', transparent: true, opacity: 0.72 })
  );
  spotCore.rotation.x = -Math.PI / 2;
  spotCore.position.set(0, y0 + 0.1, -98);
  group.add(redSpotDisc, spotCore);

  // Swirling golden orbital storm rings floating around Jupiter's horizon
  const stormRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(118 + i * 26, 0.9, 8, 64),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#FFE099' : '#E08252',
        transparent: true,
        opacity: 0.24,
      })
    );
    ring.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.04 : -0.05);
    ring.position.set(0, y0 - 16 - i * 8, -62);
    group.add(ring);
    stormRings.push(ring);
  }

  // Softbody Jelly Bounce Pads for leaping onto Jupiter's elevated storm decks!
  const JUPITER_BOOST = Math.sqrt(2 * 54 * 16);
  JUPITER_BOUNCE_PADS.forEach((bp, idx) => {
    const radius = 2.4;
    const height = 1.1;
    const geo = new THREE.CylinderGeometry(radius * 0.9, radius, height, 20, 4);
    geo.translate(0, height / 2, 0);
    const mat = new THREE.MeshPhysicalMaterial({
      color: idx % 2 === 0 ? '#FFD24C' : '#7CE8E0',
      emissive: idx % 2 === 0 ? '#A86200' : '#18758C',
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(bp.x, y0 + bp.yOffset, bp.z);
    group.add(mesh);

    const basePositions = Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array);
    jellyPads.push({
      mesh,
      basePositions,
      heights: new Float32Array(geo.attributes.position.count),
      pos: new THREE.Vector3(bp.x, y0 + bp.yOffset, bp.z),
      radius,
      height,
      squash: 0,
      squashVel: 0,
      bounceImpulse: JUPITER_BOOST,
      cooldown: 0,
    });
  });

  return { group, redSpotDisc, stormRings };
}

export interface RoundGoldCircleRig {
  root: THREE.Group;
  updateCircle: (elapsed: number) => void;
}

export function createRoundGoldCircle(): RoundGoldCircleRig {
  const root = new THREE.Group();
  root.position.set(GOLD_CIRCLE_POS.x, GOLD_CIRCLE_POS.y, GOLD_CIRCLE_POS.z);

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#FFE066',
    emissive: '#D98C0A',
    emissiveIntensity: 0.65,
    metalness: 0.95,
    roughness: 0.12,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#FFF6CC',
    emissive: '#FFD24C',
    emissiveIntensity: 0.85,
    metalness: 0.92,
    roughness: 0.1,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#2B1800' });

  // Iconic Round Gold Circle glowing disc + double halo rings!
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.36, 14, 48), goldMat);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.18, 12, 40), rimMat);
  const coreDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.48, 36), goldMat);
  coreDisc.rotation.x = Math.PI / 2;

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), eyeMat);
  eyeL.position.set(-0.68, 0.38, 0.3);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.68;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 8, 16, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.15, 0.3);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 1.5, 28, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#FFE066',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  beacon.position.y = 14;

  root.add(outerRing, innerRing, coreDisc, eyeL, eyeR, smile, beacon);

  const updateCircle = (elapsed: number) => {
    root.position.y = GOLD_CIRCLE_POS.y + Math.sin(elapsed * 2.1) * 0.42;
    outerRing.rotation.z = elapsed * 0.9;
    innerRing.rotation.y = elapsed * 1.4;
  };

  return { root, updateCircle };
}

export interface AstronautRig {
  root: THREE.Group;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  beacon: THREE.Mesh;
  updateAstronaut: (elapsed: number, rescued: boolean) => void;
}

export function createAstronautRig(suitColor: string): AstronautRig {
  const root = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({
    color: suitColor,
    emissive: suitColor,
    emissiveIntensity: 0.25,
    metalness: 0.35,
    roughness: 0.32,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#7CE8E0',
    emissiveIntensity: 0.85,
    metalness: 0.9,
    roughness: 0.08,
  });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.72, 6, 12), suitMat);
  body.position.y = 1.25;
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.65, 0.32), suitMat);
  pack.position.set(0, 1.32, -0.4);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 14), suitMat);
  helm.position.y = 2.18;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.16), visorMat);
  visor.position.set(0, 2.2, 0.36);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.46, 4, 8), suitMat);
  armL.position.set(-0.62, 1.45, 0);
  armL.rotation.z = 2.4;
  const armR = armL.clone();
  armR.position.x = 0.62;
  armR.rotation.z = -2.4;

  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.42, 4, 8), suitMat);
  legL.position.set(-0.22, 0.42, 0);
  const legR = legL.clone();
  legR.position.x = 0.22;

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.95, 22, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: suitColor,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  beacon.position.y = 11;

  root.add(body, pack, helm, visor, armL, armR, legL, legR, beacon);

  const updateAstronaut = (elapsed: number, rescued: boolean) => {
    armL.rotation.z = 2.3 + Math.sin(elapsed * (rescued ? 10 : 5)) * 0.45;
    armR.rotation.z = -2.3 - Math.sin(elapsed * (rescued ? 10 : 5)) * 0.45;
    root.position.y = root.userData.baseY + (rescued ? Math.abs(Math.sin(elapsed * 5.2)) * 0.6 : Math.sin(elapsed * 2.2) * 0.08);
    beacon.visible = !rescued;
  };

  return { root, armL, armR, beacon, updateAstronaut };
}

export function createEvilKey(): THREE.Group {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#3A1120',
    emissive: '#B81C3E',
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.22,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#FF5E7E',
    emissive: '#FF2A55',
    emissiveIntensity: 0.9,
    metalness: 0.7,
    roughness: 0.18,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#FFE066' });

  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.24, 10, 18), darkMat);
  bow.position.y = 1.1;
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.2), eyeMat);
  eyeL.position.set(-0.34, 1.2, 0.34);
  eyeL.rotation.z = -0.3;
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.34;
  eyeR.rotation.z = 0.3;

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.0, 8), darkMat);
  shaft.position.y = -0.45;
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 0.24), rimMat);
  tooth1.position.set(0.45, -1.05, 0);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.24), rimMat);
  tooth2.position.set(0.34, -0.58, 0);
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 5), rimMat);
  spike.position.set(0, 2.35, 0);

  g.add(bow, eyeL, eyeR, shaft, tooth1, tooth2, spike);
  return g;
}

export function createHeavenlySkyDome(): {
  mesh: THREE.Mesh;
  updateMix: (
    diamondMix: number,
    sunMix: number,
    moonMix: number,
    marsMix?: number,
    ganymedeMix?: number,
    jupiterMix?: number
  ) => void;
} {
  const uniforms = {
    uDiamondMix: { value: 0.0 },
    uSunMix: { value: 0.0 },
    uMoonMix: { value: 0.0 },
    uMarsMix: { value: 0.0 },
    uGanymedeMix: { value: 0.0 },
    uJupiterMix: { value: 0.0 },
    uGoldTop: { value: new THREE.Color('#D99B1C') },
    uGoldMid: { value: new THREE.Color('#FFE07D') },
    uGoldHoriz: { value: new THREE.Color('#FFF7DC') },
    uDiaTop: { value: new THREE.Color('#476BCE') },
    uDiaMid: { value: new THREE.Color('#A9E5FF') },
    uDiaHoriz: { value: new THREE.Color('#F5FCFF') },
    uSunTop: { value: new THREE.Color('#FFE87D') },
    uSunMid: { value: new THREE.Color('#FFF9D1') },
    uSunHoriz: { value: new THREE.Color('#FFFFFF') },
    uMoonTop: { value: new THREE.Color('#0B1433') },
    uMoonMid: { value: new THREE.Color('#1E346E') },
    uMoonHoriz: { value: new THREE.Color('#5A7EC2') },
    uMarsTop: { value: new THREE.Color('#4D1B12') },
    uMarsMid: { value: new THREE.Color('#A84B2F') },
    uMarsHoriz: { value: new THREE.Color('#E89A68') },
    uGanyTop: { value: new THREE.Color('#071226') },
    uGanyMid: { value: new THREE.Color('#132E52') },
    uGanyHoriz: { value: new THREE.Color('#396F9E') },
    uJupTop: { value: new THREE.Color('#3B1B12') },
    uJupMid: { value: new THREE.Color('#A85B32') },
    uJupHoriz: { value: new THREE.Color('#F2D4A7') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.56, -0.68).normalize() },
    uMoonDir: { value: new THREE.Vector3(-0.35, 0.52, -0.78).normalize() },
  };

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uDiamondMix;
      uniform float uSunMix;
      uniform float uMoonMix;
      uniform float uMarsMix;
      uniform float uGanymedeMix;
      uniform float uJupiterMix;
      uniform vec3 uGoldTop;
      uniform vec3 uGoldMid;
      uniform vec3 uGoldHoriz;
      uniform vec3 uDiaTop;
      uniform vec3 uDiaMid;
      uniform vec3 uDiaHoriz;
      uniform vec3 uSunTop;
      uniform vec3 uSunMid;
      uniform vec3 uSunHoriz;
      uniform vec3 uMoonTop;
      uniform vec3 uMoonMid;
      uniform vec3 uMoonHoriz;
      uniform vec3 uMarsTop;
      uniform vec3 uMarsMid;
      uniform vec3 uMarsHoriz;
      uniform vec3 uGanyTop;
      uniform vec3 uGanyMid;
      uniform vec3 uGanyHoriz;
      uniform vec3 uJupTop;
      uniform vec3 uJupMid;
      uniform vec3 uJupHoriz;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 goldSky = mix(uGoldHoriz, uGoldMid, smoothstep(0.0, 0.34, h));
        goldSky = mix(goldSky, uGoldTop, smoothstep(0.34, 0.92, h));

        vec3 diaSky = mix(uDiaHoriz, uDiaMid, smoothstep(0.0, 0.36, h));
        diaSky = mix(diaSky, uDiaTop, smoothstep(0.36, 0.94, h));

        vec3 sunSky = mix(uSunHoriz, uSunMid, smoothstep(0.0, 0.42, h));
        sunSky = mix(sunSky, uSunTop, smoothstep(0.42, 0.96, h));

        vec3 moonSky = mix(uMoonHoriz, uMoonMid, smoothstep(0.0, 0.35, h));
        moonSky = mix(moonSky, uMoonTop, smoothstep(0.35, 0.92, h));

        vec3 marsSky = mix(uMarsHoriz, uMarsMid, smoothstep(0.0, 0.38, h));
        marsSky = mix(marsSky, uMarsTop, smoothstep(0.38, 0.92, h));

        vec3 ganySky = mix(uGanyHoriz, uGanyMid, smoothstep(0.0, 0.32, h));
        ganySky = mix(ganySky, uGanyTop, smoothstep(0.32, 0.9, h));

        vec3 jupSky = mix(uJupHoriz, uJupMid, smoothstep(0.0, 0.36, h));
        jupSky = mix(jupSky, uJupTop, smoothstep(0.36, 0.92, h));
        float band = 0.08 * sin(dir.y * 28.0 + sin(dir.x * 6.0) * 1.2);
        jupSky += vec3(band, band * 0.65, band * 0.35);

        vec3 col = mix(goldSky, diaSky, uDiamondMix);
        col = mix(col, sunSky, uSunMix);
        col = mix(col, moonSky, uMoonMix);
        col = mix(col, marsSky, uMarsMix);
        col = mix(col, ganySky, uGanymedeMix);
        col = mix(col, jupSky, uJupiterMix);

        // Heavenly Sun halo (super bright in Sun Stage!)
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        vec3 sunColor = mix(vec3(1.0, 0.95, 0.68), vec3(0.92, 0.98, 1.0), uDiamondMix);
        float dim = (1.0 - uMoonMix) * (1.0 - uMarsMix) * (1.0 - uGanymedeMix) * (1.0 - uJupiterMix);
        col += sunColor * pow(sunAmt, 12.0) * (0.48 + uSunMix * 0.45) * dim;
        col += vec3(1.0) * pow(sunAmt, 140.0) * (0.95 + uSunMix * 0.5) * dim;

        // Awakened luminous Silver Moon & twinkling starfield!
        float moonAmt = max(dot(dir, uMoonDir), 0.0);
        float moonDisc = smoothstep(0.991, 0.995, moonAmt);
        float starMask = max(uMoonMix, uGanymedeMix);
        col += vec3(0.75, 0.88, 1.0) * pow(moonAmt, 18.0) * 0.55 * uMoonMix * (1.0 - uMarsMix) * (1.0 - uGanymedeMix) * (1.0 - uJupiterMix);
        col = mix(col, vec3(0.96, 0.98, 1.0), moonDisc * uMoonMix * (1.0 - uMarsMix) * (1.0 - uGanymedeMix) * (1.0 - uJupiterMix));
        float stars = pow(max(0.0, sin(dir.x * 130.0) * sin(dir.y * 130.0) * sin(dir.z * 130.0)), 22.0);
        col += vec3(0.92, 0.96, 1.0) * stars * starMask * (1.0 - uMarsMix * 0.9) * (1.0 - uJupiterMix * 0.6) * smoothstep(0.05, 0.45, h) * 1.4;

        // Subtle diamond prism shimmer in Sky of Diamond
        float prism = sin(dir.x * 24.0) * sin(dir.z * 24.0) * sin(dir.y * 18.0);
        col += vec3(0.75, 0.94, 1.0) * max(0.0, prism) * uDiamondMix * (1.0 - uSunMix) * (1.0 - uMarsMix) * (1.0 - uGanymedeMix) * (1.0 - uJupiterMix) * 0.14;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), mat);
  mesh.frustumCulled = false;

  return {
    mesh,
    updateMix: (
      diamondMix: number,
      sunMix: number,
      moonMix: number,
      marsMix = 0,
      ganymedeMix = 0,
      jupiterMix = 0
    ) => {
      uniforms.uDiamondMix.value = diamondMix;
      uniforms.uSunMix.value = sunMix;
      uniforms.uMoonMix.value = moonMix;
      uniforms.uMarsMix.value = marsMix;
      uniforms.uGanymedeMix.value = ganymedeMix;
      uniforms.uJupiterMix.value = jupiterMix;
    },
  };
}
