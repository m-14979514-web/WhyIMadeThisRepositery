import * as THREE from 'three';

export const WATER_LEVEL = 0.2;

export interface StaticPlatform {
  x: number;
  y: number; // top surface Y
  z: number;
  halfW: number;
  halfD: number;
  thickness: number;
  surface: 'stone' | 'wood' | 'grass' | 'sand';
}

export interface RigidBodyItem {
  id: number;
  mesh: THREE.Object3D;
  kind: 'crate' | 'barrel' | 'boulder' | 'orb';
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  radius: number;
  mass: number;
  restitution: number;
  friction: number;
}

export interface SoftJellyPad {
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  heights: Float32Array; // radial ring deformation
  pos: THREE.Vector3;
  radius: number;
  height: number;
  squash: number;
  squashVel: number;
  bounceImpulse: number;
  cooldown: number;
}

export interface SoftClothBanner {
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  width: number;
  height: number;
  phase: number;
}

/**
 * Deterministic heightfield for Suncrest Island.
 * Produces rolling meadows, wide golden beaches, shallow lagoon reefs,
 * a pine forest west ridge, volcanic stone terrace east, and north crystal cliffs.
 */
export function groundHeightAt(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const angle = Math.atan2(z, x);

  // Base organic island coastline shape
  const coastPerturb =
    Math.sin(angle * 3.0 + 0.4) * 5.2 +
    Math.cos(angle * 5.0 - 0.8) * 2.8 +
    Math.sin(angle * 2.0) * 3.0;
  const effectiveR = r + coastPerturb;

  // Gentle island dome sloping into seabed
  let h = 11.2 * Math.exp(-(effectiveR * effectiveR) / (34.0 * 34.0)) - 2.4;

  // Broad golden south beach apron around spawn (x=0, z=28..38)
  const beachDist = Math.hypot(x * 0.72, z - 30);
  if (beachDist < 22) {
    const t = 1 - beachDist / 22;
    h = THREE.MathUtils.lerp(h, 1.35 + t * 1.4, t * t * 0.75);
  }

  // Rolling hills & meadow terraces
  h += Math.sin(x * 0.085) * Math.cos(z * 0.085) * 1.45;
  h += Math.sin(x * 0.16 + 1.2) * Math.sin(z * 0.14 - 0.5) * 0.55;

  // West Moss Grove ridge (elevated woodland plateau)
  const westDist = Math.hypot(x + 26, z + 15);
  if (westDist < 19) {
    const t = 1 - westDist / 19;
    h += t * t * 4.4;
  }

  // East Ember Forge volcanic terrace
  const eastDist = Math.hypot(x - 25, z + 18);
  if (eastDist < 17) {
    const t = 1 - eastDist / 17;
    h += t * t * 4.8;
  }

  // North Crystal Ridge high cliff overlook
  const northDist = Math.hypot(x * 0.82, z + 43);
  if (northDist < 18) {
    const t = 1 - northDist / 18;
    h += t * t * 8.6;
  }

  // Keep east coral lagoon shallow & inviting for wading
  const lagoonDist = Math.hypot(x - 42, z - 10);
  if (lagoonDist < 18) {
    const t = 1 - lagoonDist / 18;
    h = Math.min(h, THREE.MathUtils.lerp(h, -0.7, t * 0.85));
  }

  // Soft outer seafloor floor so water always has depth
  if (h < -4.2) {
    h = -4.2 + (h + 4.2) * 0.2;
  }

  // Gentle sandbar island under lighthouse east-southeast
  const lightDist = Math.hypot(x - 34, z - 8);
  if (lightDist < 9) {
    const t = 1 - lightDist / 9;
    h = Math.max(h, -0.2 + t * t * 4.0);
  }

  return h;
}

export function getSurfaceType(
  x: number,
  y: number,
  z: number,
  activePlatform?: StaticPlatform | null
): 'sand' | 'grass' | 'stone' | 'water' {
  if (y < WATER_LEVEL + 0.15) return 'water';
  if (activePlatform) {
    return activePlatform.surface === 'wood' ? 'stone' : activePlatform.surface;
  }
  if (y < 2.95) return 'sand';
  if (y > 9.2 || (x > 16 && z < -8 && y > 5.0)) return 'stone';
  return 'grass';
}

export function findHighestSupport(
  x: number,
  z: number,
  feetY: number,
  platforms: StaticPlatform[],
  includeTerrain = true,
  margin = 0.35
): { y: number; platform: StaticPlatform | null } {
  let bestY = includeTerrain ? groundHeightAt(x, z) : -9999;
  let bestPlat: StaticPlatform | null = null;

  for (let i = 0; i < platforms.length; i++) {
    const p = platforms[i];
    if (
      Math.abs(x - p.x) <= p.halfW + margin &&
      Math.abs(z - p.z) <= p.halfD + margin
    ) {
      // Only snap up onto platforms whose top is near or below feet
      if (p.y <= feetY + 0.72 && p.y > bestY) {
        bestY = p.y;
        bestPlat = p;
      }
    }
  }

  return { y: bestY, platform: bestPlat };
}

const _tmpVec = new THREE.Vector3();
const _tmpAxis = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();

/**
 * Steps rigid-body props (crates, barrels, boulders, glowing orbs)
 * with gravity, terrain bouncing, rolling angular inertia, water buoyancy,
 * player kick/push collisions, and pairwise rigid-body impulses.
 */
export function stepRigidBodies(
  bodies: RigidBodyItem[],
  dt: number,
  playerPos: THREE.Vector3,
  playerVel: THREE.Vector3,
  platforms: StaticPlatform[],
  onSplash: (x: number, z: number, strength: number) => void
) {
  const gravity = -48;

  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const wasAboveWater = b.pos.y - b.radius > WATER_LEVEL;

    b.vel.y += gravity * dt;

    // Buoyancy when submerged in coastal water
    const submerge = WATER_LEVEL - (b.pos.y - b.radius);
    if (submerge > 0) {
      const buoyancy = b.kind === 'boulder' ? 14 : 38;
      const depthFactor = Math.min(1.8, submerge / b.radius);
      b.vel.y += buoyancy * depthFactor * dt;
      b.vel.multiplyScalar(1 - Math.min(0.45, dt * 2.2));
      b.angVel.multiplyScalar(1 - Math.min(0.45, dt * 2.0));
    }

    // Integrate position
    b.pos.addScaledVector(b.vel, dt);

    // Terrain & platform support collision
    const sup = findHighestSupport(b.pos.x, b.pos.z, b.pos.y - b.radius + 0.6, platforms, true, b.radius * 0.45);
    const groundY = sup.y + b.radius;
    if (b.pos.y < groundY) {
      // Slope normal from heightfield finite difference
      const eps = 0.35;
      const hx = groundHeightAt(b.pos.x + eps, b.pos.z) - groundHeightAt(b.pos.x - eps, b.pos.z);
      const hz = groundHeightAt(b.pos.x, b.pos.z + eps) - groundHeightAt(b.pos.x, b.pos.z - eps);
      _tmpVec.set(-hx, 2 * eps, -hz).normalize();

      b.pos.y = groundY;
      const vn = b.vel.dot(_tmpVec);
      if (vn < 0) {
        b.vel.addScaledVector(_tmpVec, -(1 + b.restitution) * vn);
        if (Math.abs(b.vel.y) < 0.65) b.vel.y = 0;
      }

      // Slope rolling acceleration
      if (!sup.platform) {
        b.vel.x += _tmpVec.x * 4.5 * dt;
        b.vel.z += _tmpVec.z * 4.5 * dt;
      }

      // Ground rolling friction
      const damp = Math.exp(-b.friction * dt);
      b.vel.x *= damp;
      b.vel.z *= damp;

      // Match angular velocity to linear rolling speed
      if (b.kind === 'boulder' || b.kind === 'orb' || b.kind === 'barrel') {
        b.angVel.x = b.vel.z / Math.max(0.25, b.radius);
        b.angVel.z = -b.vel.x / Math.max(0.25, b.radius);
      } else {
        b.angVel.multiplyScalar(Math.exp(-5.0 * dt));
      }
    } else {
      b.angVel.multiplyScalar(Math.exp(-0.4 * dt));
    }

    // Water splash check
    if (wasAboveWater && b.pos.y - b.radius <= WATER_LEVEL && b.vel.y < -1.5) {
      onSplash(b.pos.x, b.pos.z, Math.min(1.0, Math.abs(b.vel.y) / 8));
    }

    // Soft containment boundary so rigid bodies stay in playable coastal radius
    const distFromOrigin = Math.hypot(b.pos.x, b.pos.z);
    if (distFromOrigin > 76) {
      const nx = b.pos.x / distFromOrigin;
      const nz = b.pos.z / distFromOrigin;
      b.pos.x = nx * 76;
      b.pos.z = nz * 76;
      b.vel.x -= nx * Math.max(0, b.vel.x * nx + b.vel.z * nz) * 1.4;
      b.vel.z -= nz * Math.max(0, b.vel.x * nx + b.vel.z * nz) * 1.4;
    }

    // Player kick/push interaction
    const dx = b.pos.x - playerPos.x;
    const dy = b.pos.y - (playerPos.y + 0.9);
    const dz = b.pos.z - playerPos.z;
    const minDist = b.radius + 0.65;
    const dSq = dx * dx + dy * dy + dz * dz;
    if (dSq < minDist * minDist && dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      const nx = dx / d;
      const nz = dz / d;
      const overlap = minDist - d;
      b.pos.x += nx * overlap * 0.75;
      b.pos.z += nz * overlap * 0.75;
      const pSpeed = Math.hypot(playerVel.x, playerVel.z);
      const push = (4.5 + pSpeed * 0.95) / Math.max(0.5, b.mass * 0.55);
      b.vel.x += nx * push * 0.25 + playerVel.x * 0.22;
      b.vel.z += nz * push * 0.25 + playerVel.z * 0.22;
      if (b.vel.y < 1.8 && pSpeed > 3.0) {
        b.vel.y += 1.4 / Math.max(0.8, b.mass * 0.6);
      }
      b.angVel.y += (Math.random() - 0.5) * 1.4;
    }

    // Sync mesh transform & spin
    b.mesh.position.copy(b.pos);
    const angSpeed = b.angVel.length();
    if (angSpeed > 0.005) {
      _tmpAxis.copy(b.angVel).divideScalar(angSpeed);
      _tmpQuat.setFromAxisAngle(_tmpAxis, angSpeed * dt);
      b.mesh.quaternion.premultiply(_tmpQuat).normalize();
    }
  }

  // Pairwise rigid-body collision impulses
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      const dx = b.pos.x - a.pos.x;
      const dy = b.pos.y - a.pos.y;
      const dz = b.pos.z - a.pos.z;
      const minD = a.radius + b.radius;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const nx = dx / d;
        const ny = dy / d;
        const nz = dz / d;
        const overlap = (minD - d) * 0.5;
        a.pos.x -= nx * overlap;
        a.pos.y -= ny * overlap;
        a.pos.z -= nz * overlap;
        b.pos.x += nx * overlap;
        b.pos.y += ny * overlap;
        b.pos.z += nz * overlap;

        const rvx = b.vel.x - a.vel.x;
        const rvy = b.vel.y - a.vel.y;
        const rvz = b.vel.z - a.vel.z;
        const relVel = rvx * nx + rvy * ny + rvz * nz;
        if (relVel < 0) {
          const e = Math.min(a.restitution, b.restitution);
          const imp = (-(1 + e) * relVel) / (1 / a.mass + 1 / b.mass);
          a.vel.x -= (imp * nx) / a.mass;
          a.vel.y -= (imp * ny) / a.mass;
          a.vel.z -= (imp * nz) / a.mass;
          b.vel.x += (imp * nx) / b.mass;
          b.vel.y += (imp * ny) / b.mass;
          b.vel.z += (imp * nz) / b.mass;
        }
      }
    }
  }
}

/**
 * Updates damped spring-mass vertex deformation on softbody jelly bounce pads.
 */
export function stepSoftJellyPads(pads: SoftJellyPad[], dt: number, elapsed: number) {
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    if (p.cooldown > 0) p.cooldown -= dt;

    // Harmonic spring physics (k=145, c=6.5)
    const force = -145 * p.squash - 6.5 * p.squashVel;
    p.squashVel += force * dt;
    p.squash += p.squashVel * dt;

    const geo = p.mesh.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const base = p.basePositions;

    const sY = Math.max(0.42, 1.0 - p.squash);
    const sXZ = 1.0 + p.squash * 0.48; // volume preservation!
    const rippleAmp = Math.min(0.28, Math.abs(p.squash) * 0.55 + Math.abs(p.squashVel) * 0.04);

    for (let v = 0; v < posAttr.count; v++) {
      const ix = v * 3;
      const bx = base[ix];
      const by = base[ix + 1];
      const bz = base[ix + 2];
      const radial = Math.hypot(bx, bz);
      const heightRatio = Math.max(0, by / p.height);
      const wave =
        Math.sin(radial * 4.5 - elapsed * 14.0) * rippleAmp * heightRatio +
        Math.sin(elapsed * 2.2 + i * 1.7 + radial) * 0.025 * heightRatio;
      arr[ix] = bx * (1 + (sXZ - 1) * heightRatio);
      arr[ix + 1] = Math.max(0.05, by * sY + wave);
      arr[ix + 2] = bz * (1 + (sXZ - 1) * heightRatio);
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }
}

/**
 * Updates waving softbody cloth banners & pennants in the breeze.
 */
export function stepSoftClothBanners(banners: SoftClothBanner[], elapsed: number, windStrength: number) {
  for (let i = 0; i < banners.length; i++) {
    const b = banners[i];
    const geo = b.mesh.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const base = b.basePositions;

    for (let v = 0; v < posAttr.count; v++) {
      const ix = v * 3;
      const bx = base[ix];
      const by = base[ix + 1];
      // Pin top edge of banner (by near +height/2)
      const hang = THREE.MathUtils.clamp((b.height * 0.5 - by) / b.height, 0, 1);
      const flutter =
        Math.sin(hang * 5.2 - elapsed * (4.2 + windStrength * 2.0) + b.phase + bx * 1.6) *
          0.32 *
          hang *
          windStrength +
        Math.cos(hang * 8.5 - elapsed * 6.5 + bx * 2.2) * 0.09 * hang;
      arr[ix] = bx;
      arr[ix + 1] = by;
      arr[ix + 2] = base[ix + 2] + flutter;
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }
}
