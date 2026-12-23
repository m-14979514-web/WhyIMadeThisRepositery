import * as THREE from 'three';
import { WATER_LEVEL } from './physics';
import { ProceduralTextures } from './textures';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  r: number;
  g: number;
  b: number;
}

interface FootprintItem {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface RippleItem {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface BirdAgent {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  phase: number;
}

interface FishAgent {
  mesh: THREE.Group;
  center: THREE.Vector3;
  radius: number;
  angle: number;
  speed: number;
  depth: number;
}

interface DolphinAgent {
  mesh: THREE.Group;
  orbitAngle: number;
  orbitRadius: number;
  jumpPhase: number;
  speed: number;
  lastSplashSide: number;
}

export class WorldEffects {
  private scene: THREE.Scene;
  private textures: ProceduralTextures;

  // Dynamic point particle pool (fire, embers, coin trails, sand puffs, splashes, sweat drops, wind pollen)
  private maxParticles = 520;
  private particles: Particle[] = [];
  private pPositions: Float32Array;
  private pColors: Float32Array;
  private pGeo: THREE.BufferGeometry;
  private pPoints: THREE.Points;

  // Footprints pool in the sand
  private footprints: FootprintItem[] = [];
  private fpGeo = new THREE.PlaneGeometry(0.46, 0.72);
  private lastFootSide = 1;

  // Expanding water ripple pool
  private ripples: RippleItem[] = [];
  private rippleGeo = new THREE.PlaneGeometry(1.4, 1.4);

  // Wind streaks
  private windStreaks: THREE.Mesh[] = [];

  // Campfire emitter origins
  private fireSources: THREE.Vector3[] = [];

  // Boids flock of birds
  private birds: BirdAgent[] = [];

  // Sea creatures
  private fish: FishAgent[] = [];
  private dolphins: DolphinAgent[] = [];
  private turtles: Array<{ group: THREE.Group; angle: number; radius: number; speed: number }> = [];

  // Ascension vortex coins
  private vortexGroup: THREE.Group;
  private vortexActive = false;

  constructor(scene: THREE.Scene, textures: ProceduralTextures) {
    this.scene = scene;
    this.textures = textures;

    // 1. Particle Points Buffer
    this.pPositions = new Float32Array(this.maxParticles * 3);
    this.pColors = new Float32Array(this.maxParticles * 3);
    this.pGeo = new THREE.BufferGeometry();
    this.pGeo.setAttribute('position', new THREE.BufferAttribute(this.pPositions, 3));
    this.pGeo.setAttribute('color', new THREE.BufferAttribute(this.pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.78,
      map: textures.softGlow,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.pPoints = new THREE.Points(this.pGeo, pMat);
    this.pPoints.frustumCulled = false;
    this.scene.add(this.pPoints);

    // 2. Wind ribbon streaks
    const windMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const windGeo = new THREE.PlaneGeometry(6.5, 0.08);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(windGeo, windMat);
      m.position.set(
        (Math.random() - 0.5) * 90,
        4 + Math.random() * 22,
        (Math.random() - 0.5) * 90
      );
      m.userData = { speed: 10 + Math.random() * 14, baseOpacity: 0.14 + Math.random() * 0.16 };
      this.scene.add(m);
      this.windStreaks.push(m);
    }

    // 3. Boids Flock of Birds
    this.initBirds(18);

    // 4. Sea Creatures (fish school, leaping dolphins, sea turtles)
    this.initSeaCreatures();

    // 5. Ascension vortex
    this.vortexGroup = new THREE.Group();
    const sparkMat = new THREE.MeshBasicMaterial({ color: '#FFE380', transparent: true, opacity: 0.75 });
    for (let i = 0; i < 36; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6 + (i % 5) * 0.9, 0.08, 6, 20, Math.PI * 0.6), sparkMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = (i - 18) * 1.4;
      ring.rotation.z = i * 0.9;
      this.vortexGroup.add(ring);
    }
    this.vortexGroup.visible = false;
    this.scene.add(this.vortexGroup);
  }

  public addFireSource(pos: THREE.Vector3) {
    this.fireSources.push(pos.clone());
  }

  public setVortexActive(active: boolean, center: THREE.Vector3) {
    this.vortexActive = active;
    this.vortexGroup.visible = active;
    if (active) {
      this.vortexGroup.position.copy(center);
    }
  }

  private initBirds(count: number) {
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#F5F7FA', roughness: 0.55 });
    const tipMat = new THREE.MeshStandardMaterial({ color: '#394B5E', roughness: 0.6 });

    for (let i = 0; i < count; i++) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 6), bodyMat);
      body.rotation.x = Math.PI / 2;
      const wGeo = new THREE.BoxGeometry(0.9, 0.05, 0.34);
      wGeo.translate(0.45, 0, 0);
      const leftWing = new THREE.Mesh(wGeo, tipMat);
      const rightWing = new THREE.Mesh(wGeo.clone().rotateY(Math.PI), tipMat);
      group.add(body, leftWing, rightWing);

      const angle = (i / count) * Math.PI * 2;
      const r = 18 + Math.random() * 20;
      const pos = new THREE.Vector3(Math.cos(angle) * r, 22 + Math.random() * 14, Math.sin(angle) * r);
      const vel = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle)).multiplyScalar(7 + Math.random() * 3);
      group.position.copy(pos);
      this.scene.add(group);
      this.birds.push({ group, leftWing, rightWing, pos, vel, phase: Math.random() * 6 });
    }
  }

  private initSeaCreatures() {
    // Tropical Fish School in East Coral Lagoon
    const fishColors = ['#FF8552', '#FFD166', '#4ECDC4', '#FF7FA0'];
    for (let i = 0; i < 20; i++) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: fishColors[i % fishColors.length], roughness: 0.35, metalness: 0.2 });
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 6), mat);
      body.rotation.x = Math.PI / 2;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), mat);
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -0.38;
      g.add(body, tail);
      this.scene.add(g);
      this.fish.push({
        mesh: g,
        center: new THREE.Vector3(41 + (Math.random() - 0.5) * 14, 0, 12 + (Math.random() - 0.5) * 18),
        radius: 2.5 + Math.random() * 4.5,
        angle: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 0.9,
        depth: -0.55 - Math.random() * 0.7,
      });
    }

    // Leaping Dolphins cruising the outer turquoise ocean
    const dolMat = new THREE.MeshStandardMaterial({ color: '#5A89A8', roughness: 0.22, metalness: 0.25 });
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.5, 6, 10), dolMat);
      body.rotation.x = Math.PI / 2;
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 8), dolMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.z = 1.15;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 4), dolMat);
      fin.position.set(0, 0.42, -0.1);
      fin.rotation.x = -0.3;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.42), dolMat);
      tail.position.z = -1.05;
      g.add(body, snout, fin, tail);
      this.scene.add(g);
      this.dolphins.push({
        mesh: g,
        orbitAngle: (i / 4) * Math.PI * 2,
        orbitRadius: 56 + (i % 2) * 8,
        jumpPhase: i * 1.65,
        speed: 0.22 + (i % 2) * 0.04,
        lastSplashSide: -1,
      });
    }

    // Gliding Sea Turtles near reefs
    const shellMat = new THREE.MeshStandardMaterial({ color: '#3E6B48', roughness: 0.68 });
    const flipMat = new THREE.MeshStandardMaterial({ color: '#6E9B6F', roughness: 0.72 });
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), shellMat);
      shell.scale.set(1, 0.45, 1.25);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), flipMat);
      head.position.set(0, 0, 0.9);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.09, 0.28), flipMat);
      fl.position.set(-0.65, -0.05, 0.3);
      const fr = fl.clone();
      fr.position.x = 0.65;
      g.add(shell, head, fl, fr);
      this.scene.add(g);
      this.turtles.push({
        group: g,
        angle: i * 2.1,
        radius: 46 + i * 5,
        speed: 0.1 + i * 0.02,
      });
    }
  }

  public spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    colorHex: string,
    maxLife = 0.8
  ) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    const c = new THREE.Color(colorHex);
    this.particles.push({ x, y, z, vx, vy, vz, life: maxLife, maxLife, size: 1, r: c.r, g: c.g, b: c.b });
  }

  public spawnCoinBurst(pos: THREE.Vector3, colorHex: string, count = 18) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 5.2;
      this.spawnParticle(
        pos.x,
        pos.y,
        pos.z,
        Math.cos(a) * spd,
        2.5 + Math.random() * 4.5,
        Math.sin(a) * spd,
        colorHex,
        0.55 + Math.random() * 0.45
      );
    }
  }

  public spawnSandPuff(x: number, y: number, z: number) {
    for (let i = 0; i < 4; i++) {
      this.spawnParticle(
        x + (Math.random() - 0.5) * 0.4,
        y + 0.12,
        z + (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 1.8,
        0.8 + Math.random() * 1.4,
        (Math.random() - 0.5) * 1.8,
        '#E8C98A',
        0.5
      );
    }
  }

  public spawnSplash(x: number, z: number, strength = 0.7) {
    this.spawnRipple(x, z, 2.5 + strength * 3.5);
    const n = Math.floor(8 + strength * 10);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 3.6 * strength;
      this.spawnParticle(
        x,
        WATER_LEVEL + 0.15,
        z,
        Math.cos(a) * spd,
        2.2 + Math.random() * 4.2 * strength,
        Math.sin(a) * spd,
        '#E0F8FF',
        0.55 + Math.random() * 0.35
      );
    }
  }

  public spawnRipple(x: number, z: number, maxScale = 3.2) {
    if (this.ripples.length > 26) {
      const old = this.ripples.shift()!;
      this.scene.remove(old.mesh);
      (old.mesh.material as THREE.Material).dispose();
    }
    const mat = new THREE.MeshBasicMaterial({
      map: this.textures.rippleRing,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.rippleGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, WATER_LEVEL + 0.08, z);
    mesh.scale.setScalar(0.35);
    this.scene.add(mesh);
    this.ripples.push({ mesh, life: 1.3, maxLife: 1.3, maxScale });
  }

  public spawnFootprint(x: number, y: number, z: number, yaw: number) {
    if (this.footprints.length > 42) {
      const old = this.footprints.shift()!;
      this.scene.remove(old.mesh);
      (old.mesh.material as THREE.Material).dispose();
    }
    this.lastFootSide *= -1;
    const perpX = Math.cos(yaw) * 0.18 * this.lastFootSide;
    const perpZ = -Math.sin(yaw) * 0.18 * this.lastFootSide;
    const mat = new THREE.MeshBasicMaterial({
      map: this.textures.footprint,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const mesh = new THREE.Mesh(this.fpGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -yaw;
    mesh.position.set(x + perpX, y + 0.06, z + perpZ);
    this.scene.add(mesh);
    this.footprints.push({ mesh, life: 9.0, maxLife: 9.0 });
  }

  public spawnSweatDrops(pos: THREE.Vector3, count = 2) {
    for (let i = 0; i < count; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      this.spawnParticle(
        pos.x + side * (1.6 + Math.random() * 0.6),
        pos.y + 0.8 + Math.random() * 1.1,
        pos.z + 0.4,
        side * (1.5 + Math.random() * 1.8),
        2.6 + Math.random() * 2.2,
        (Math.random() - 0.5) * 1.2,
        '#9EE8FF',
        0.68
      );
    }
  }

  public update(dt: number, elapsed: number, playerPos: THREE.Vector3, isAscending: boolean) {
    // Emit flickering campfire flames & embers
    for (let i = 0; i < this.fireSources.length; i++) {
      const src = this.fireSources[i];
      if (Math.random() < dt * 26) {
        const isEmber = Math.random() < 0.25;
        this.spawnParticle(
          src.x + (Math.random() - 0.5) * 0.55,
          src.y + 0.25,
          src.z + (Math.random() - 0.5) * 0.55,
          (Math.random() - 0.5) * 0.6,
          isEmber ? 2.4 + Math.random() * 2.2 : 1.1 + Math.random() * 1.1,
          (Math.random() - 0.5) * 0.6,
          isEmber ? '#FFE066' : Math.random() > 0.5 ? '#FF6B1A' : '#FF3B1F',
          isEmber ? 1.1 : 0.48
        );
      }
    }

    // Update dynamic particle pool
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 1.2 * dt; // light gravity/drift
    }
    for (let i = 0; i < this.maxParticles; i++) {
      if (i < this.particles.length) {
        const p = this.particles[i];
        const fade = p.life / p.maxLife;
        this.pPositions[i * 3] = p.x;
        this.pPositions[i * 3 + 1] = p.y;
        this.pPositions[i * 3 + 2] = p.z;
        this.pColors[i * 3] = p.r * fade;
        this.pColors[i * 3 + 1] = p.g * fade;
        this.pColors[i * 3 + 2] = p.b * fade;
      } else {
        this.pPositions[i * 3 + 1] = -9999;
      }
    }
    (this.pGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.pGeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;

    // Update footprints fading
    for (let i = this.footprints.length - 1; i >= 0; i--) {
      const f = this.footprints[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.scene.remove(f.mesh);
        (f.mesh.material as THREE.Material).dispose();
        this.footprints.splice(i, 1);
      } else {
        (f.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(0.62, (f.life / f.maxLife) * 0.8);
      }
    }

    // Update expanding water ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.ripples.splice(i, 1);
      } else {
        const t = 1 - r.life / r.maxLife;
        r.mesh.scale.setScalar(0.35 + t * r.maxScale);
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.68;
      }
    }

    // Update wind streaks
    for (let i = 0; i < this.windStreaks.length; i++) {
      const w = this.windStreaks[i];
      const spd = w.userData.speed as number;
      if (isAscending) {
        w.position.y -= dt * spd * 3.8;
        w.rotation.z = Math.PI / 2;
        if (w.position.y < playerPos.y - 30) {
          w.position.set(
            playerPos.x + (Math.random() - 0.5) * 40,
            playerPos.y + 30 + Math.random() * 20,
            playerPos.z + (Math.random() - 0.5) * 40
          );
        }
      } else {
        w.rotation.z = 0;
        w.position.x += dt * spd;
        if (w.position.x > 60) {
          w.position.x = -60;
          w.position.z = (Math.random() - 0.5) * 90;
          w.position.y = playerPos.y > 100 ? 182 + Math.random() * 18 : 4 + Math.random() * 20;
        }
      }
    }

    // Update Boids Flock of Birds
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      let cohX = 0, cohY = 0, cohZ = 0;
      let aliX = 0, aliY = 0, aliZ = 0;
      let sepX = 0, sepY = 0, sepZ = 0;
      let count = 0;
      for (let j = 0; j < this.birds.length; j++) {
        if (i === j) continue;
        const o = this.birds[j];
        const dx = o.pos.x - b.pos.x;
        const dy = o.pos.y - b.pos.y;
        const dz = o.pos.z - b.pos.z;
        const d = Math.hypot(dx, dy, dz);
        if (d < 14 && d > 0.01) {
          cohX += o.pos.x; cohY += o.pos.y; cohZ += o.pos.z;
          aliX += o.vel.x; aliY += o.vel.y; aliZ += o.vel.z;
          count++;
          if (d < 4.5) {
            sepX -= dx / d; sepY -= dy / d; sepZ -= dz / d;
          }
        }
      }
      if (count > 0) {
        b.vel.x += ((cohX / count - b.pos.x) * 0.25 + (aliX / count - b.vel.x) * 0.5 + sepX * 3.0) * dt;
        b.vel.y += ((cohY / count - b.pos.y) * 0.25 + (aliY / count - b.vel.y) * 0.5 + sepY * 2.0) * dt;
        b.vel.z += ((cohZ / count - b.pos.z) * 0.25 + (aliZ / count - b.vel.z) * 0.5 + sepZ * 3.0) * dt;
      }
      // Pull flock gracefully around island sky
      const distR = Math.hypot(b.pos.x, b.pos.z);
      if (distR > 38) {
        b.vel.x -= (b.pos.x / distR) * 5.0 * dt;
        b.vel.z -= (b.pos.z / distR) * 5.0 * dt;
      }
      b.vel.y += (26 - b.pos.y) * 0.35 * dt;
      const spd = b.vel.length();
      if (spd > 11) b.vel.multiplyScalar(11 / spd);
      if (spd < 6) b.vel.multiplyScalar(6 / Math.max(0.1, spd));

      b.pos.addScaledVector(b.vel, dt);
      b.group.position.copy(b.pos);
      b.group.lookAt(b.pos.x + b.vel.x, b.pos.y + b.vel.y, b.pos.z + b.vel.z);

      const flap = Math.sin(elapsed * 9.5 + b.phase) * 0.58;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // Update Tropical Fish School
    for (let i = 0; i < this.fish.length; i++) {
      const f = this.fish[i];
      f.angle += f.speed * dt;
      const fx = f.center.x + Math.cos(f.angle) * f.radius;
      const fz = f.center.z + Math.sin(f.angle) * f.radius;
      f.mesh.position.set(fx, WATER_LEVEL + f.depth + Math.sin(elapsed * 2 + i) * 0.12, fz);
      f.mesh.rotation.y = -f.angle;
    }

    // Update Leaping Dolphins
    for (let i = 0; i < this.dolphins.length; i++) {
      const d = this.dolphins[i];
      d.orbitAngle += d.speed * dt;
      d.jumpPhase += dt * 1.45;
      const arc = Math.sin(d.jumpPhase);
      const y = WATER_LEVEL - 0.8 + Math.max(-0.5, arc) * 3.8;
      const x = Math.cos(d.orbitAngle) * d.orbitRadius;
      const z = Math.sin(d.orbitAngle) * d.orbitRadius;
      d.mesh.position.set(x, y, z);
      d.mesh.rotation.y = -d.orbitAngle;
      d.mesh.rotation.x = -Math.cos(d.jumpPhase) * 0.65;

      const side = arc > 0.08 ? 1 : -1;
      if (side !== d.lastSplashSide && Math.abs(y - WATER_LEVEL) < 0.7) {
        d.lastSplashSide = side;
        this.spawnSplash(x, z, 0.55);
      }
    }

    // Update Sea Turtles
    for (let i = 0; i < this.turtles.length; i++) {
      const t = this.turtles[i];
      t.angle += t.speed * dt;
      t.group.position.set(
        Math.cos(t.angle) * t.radius,
        WATER_LEVEL - 0.35 + Math.sin(elapsed + i) * 0.08,
        Math.sin(t.angle) * t.radius
      );
      t.group.rotation.y = -t.angle;
    }

    // Spin ascension vortex around flying player
    if (this.vortexActive) {
      this.vortexGroup.position.copy(playerPos);
      this.vortexGroup.rotation.y += dt * 3.8;
    }
  }
}
