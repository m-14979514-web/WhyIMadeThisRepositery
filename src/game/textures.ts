import * as THREE from 'three';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export interface ProceduralTextures {
  terrainDetail: THREE.CanvasTexture;
  marble: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  coinFace: THREE.CanvasTexture;
  coinBump: THREE.CanvasTexture;
  softGlow: THREE.CanvasTexture;
  footprint: THREE.CanvasTexture;
  rippleRing: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  talkingFace: THREE.CanvasTexture;
  disposeAll: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const all: THREE.Texture[] = [];

  const reg = (tex: THREE.CanvasTexture, srgb: boolean, repeatX = 1, repeatY = 1) => {
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
    tex.needsUpdate = true;
    all.push(tex);
    return tex;
  };

  // 1. Subtle organic terrain micro-grain (multiplied with vertex colors)
  const [tCan, tCtx] = createCanvas(256);
  tCtx.fillStyle = '#ebebeb';
  tCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 212 + Math.floor(Math.random() * 44);
    tCtx.fillStyle = `rgb(${v},${v},${v})`;
    tCtx.fillRect(x, y, 2, 2);
  }
  const terrainDetail = reg(new THREE.CanvasTexture(tCan), true, 24, 24);

  // 2. Carrara Castle Marble
  const [mCan, mCtx] = createCanvas(512);
  mCtx.fillStyle = '#f5f2eb';
  mCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    const shift = ((y / 64) % 2) * 64;
    for (let x = -64; x < 512; x += 128) {
      const shade = 236 + Math.floor(Math.random() * 16);
      mCtx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 10})`;
      mCtx.fillRect(x + shift + 2, y + 2, 124, 60);
      mCtx.strokeStyle = 'rgba(180, 170, 152, 0.35)';
      mCtx.lineWidth = 2;
      mCtx.strokeRect(x + shift + 2, y + 2, 124, 60);
    }
  }
  // Delicate gold-gray veins
  mCtx.strokeStyle = 'rgba(165, 158, 145, 0.28)';
  mCtx.lineWidth = 1.5;
  for (let v = 0; v < 22; v++) {
    mCtx.beginPath();
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    mCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (Math.random() - 0.3) * 42;
      cy += (Math.random() - 0.5) * 32;
      mCtx.lineTo(cx, cy);
    }
    mCtx.stroke();
  }
  const marble = reg(new THREE.CanvasTexture(mCan), true, 4, 4);

  // 3. Weathered Coastal Wood Planks
  const [wCan, wCtx] = createCanvas(256);
  wCtx.fillStyle = '#9c734b';
  wCtx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 8; p++) {
    const py = p * 32;
    const tone = 135 + Math.floor((Math.random() - 0.5) * 28);
    wCtx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.72)}, ${Math.floor(tone * 0.48)})`;
    wCtx.fillRect(0, py + 1, 256, 30);
    wCtx.strokeStyle = 'rgba(55, 36, 18, 0.35)';
    for (let g = 0; g < 6; g++) {
      wCtx.beginPath();
      wCtx.moveTo(0, py + 4 + g * 4.5);
      wCtx.bezierCurveTo(85, py + 3 + g * 4.8 + Math.random() * 3, 170, py + 6 + g * 4.1, 256, py + 4 + g * 4.5);
      wCtx.stroke();
    }
    wCtx.fillStyle = '#4f3520';
    wCtx.fillRect(0, py, 256, 2);
  }
  const wood = reg(new THREE.CanvasTexture(wCan), true, 2, 2);

  // 4. Ruin Limestone Blocks
  const [sCan, sCtx] = createCanvas(256);
  sCtx.fillStyle = '#b9ae98';
  sCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const offset = ((y / 32) % 2) * 32;
    for (let x = -32; x < 256; x += 64) {
      const shade = 165 + Math.floor(Math.random() * 36);
      sCtx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 22})`;
      sCtx.fillRect(x + offset + 2, y + 2, 60, 28);
    }
  }
  for (let i = 0; i < 900; i++) {
    sCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(60,50,35,0.09)';
    sCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  const stone = reg(new THREE.CanvasTexture(sCan), true, 2, 2);

  // 5. Coin Embossed Radial Face & Bump
  const [cCan, cCtx] = createCanvas(256);
  cCtx.fillStyle = '#d4d4d4';
  cCtx.fillRect(0, 0, 256, 256);
  const rad = cCtx.createRadialGradient(128, 128, 16, 128, 128, 120);
  rad.addColorStop(0, '#ffffff');
  rad.addColorStop(0.75, '#e8e8e8');
  rad.addColorStop(0.88, '#9b9b9b');
  rad.addColorStop(1, '#f4f4f4');
  cCtx.fillStyle = rad;
  cCtx.beginPath();
  cCtx.arc(128, 128, 122, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.strokeStyle = '#6c6c6c';
  cCtx.lineWidth = 8;
  cCtx.beginPath();
  cCtx.arc(128, 128, 100, 0, Math.PI * 2);
  cCtx.stroke();
  // Star emblem in center
  cCtx.fillStyle = '#ffffff';
  cCtx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 52 : 24;
    const px = 128 + Math.cos(a) * r;
    const py = 128 + Math.sin(a) * r;
    if (i === 0) cCtx.moveTo(px, py);
    else cCtx.lineTo(px, py);
  }
  cCtx.closePath();
  cCtx.fill();
  const coinFace = new THREE.CanvasTexture(cCan);
  coinFace.colorSpace = THREE.SRGBColorSpace;
  coinFace.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  all.push(coinFace);

  const coinBump = new THREE.CanvasTexture(cCan);
  coinBump.colorSpace = THREE.NoColorSpace;
  all.push(coinBump);

  // 6. Soft Glow Particle Sprite
  const [gCan, gCtx] = createCanvas(128);
  const gGrad = gCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  gGrad.addColorStop(0, 'rgba(255,255,255,1)');
  gGrad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  gGrad.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  gGrad.addColorStop(1, 'rgba(255,255,255,0)');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 128, 128);
  const softGlow = new THREE.CanvasTexture(gCan);
  softGlow.colorSpace = THREE.SRGBColorSpace;
  all.push(softGlow);

  // 7. Footprint Decal (boot sole + heel)
  const [fCan, fCtx] = createCanvas(128);
  fCtx.clearRect(0, 0, 128, 128);
  fCtx.fillStyle = 'rgba(110, 78, 38, 0.72)';
  fCtx.beginPath();
  fCtx.ellipse(64, 46, 20, 30, 0, 0, Math.PI * 2);
  fCtx.fill();
  fCtx.beginPath();
  fCtx.ellipse(64, 96, 15, 16, 0, 0, Math.PI * 2);
  fCtx.fill();
  const footprint = new THREE.CanvasTexture(fCan);
  footprint.colorSpace = THREE.SRGBColorSpace;
  all.push(footprint);

  // 8. Expanding Water Ripple Ring
  const [rCan, rCtx] = createCanvas(128);
  rCtx.clearRect(0, 0, 128, 128);
  rCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  rCtx.lineWidth = 7;
  rCtx.beginPath();
  rCtx.arc(64, 64, 48, 0, Math.PI * 2);
  rCtx.stroke();
  rCtx.strokeStyle = 'rgba(210, 248, 255, 0.45)';
  rCtx.lineWidth = 4;
  rCtx.beginPath();
  rCtx.arc(64, 64, 34, 0, Math.PI * 2);
  rCtx.stroke();
  const rippleRing = new THREE.CanvasTexture(rCan);
  rippleRing.colorSpace = THREE.SRGBColorSpace;
  all.push(rippleRing);

  // 9. Soft Contact Shadow
  const [csCan, csCtx] = createCanvas(128);
  const csGrad = csCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  csGrad.addColorStop(0, 'rgba(10, 18, 28, 0.65)');
  csGrad.addColorStop(0.55, 'rgba(10, 18, 28, 0.28)');
  csGrad.addColorStop(1, 'rgba(10, 18, 28, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCan);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  all.push(contactShadow);

  // 10. Embossed Golden Emblem Backing for Talking Coin
  const [tfCan, tfCtx] = createCanvas(256);
  const tfGrad = tfCtx.createRadialGradient(128, 128, 18, 128, 128, 122);
  tfGrad.addColorStop(0, '#ffe885');
  tfGrad.addColorStop(0.78, '#f0a92b');
  tfGrad.addColorStop(0.9, '#b87209');
  tfGrad.addColorStop(1, '#fff2b8');
  tfCtx.fillStyle = tfGrad;
  tfCtx.beginPath();
  tfCtx.arc(128, 128, 126, 0, Math.PI * 2);
  tfCtx.fill();
  tfCtx.strokeStyle = 'rgba(130, 74, 0, 0.45)';
  tfCtx.lineWidth = 6;
  tfCtx.setLineDash([12, 8]);
  tfCtx.beginPath();
  tfCtx.arc(128, 128, 108, 0, Math.PI * 2);
  tfCtx.stroke();
  const talkingFace = new THREE.CanvasTexture(tfCan);
  talkingFace.colorSpace = THREE.SRGBColorSpace;
  all.push(talkingFace);

  return {
    terrainDetail,
    marble,
    wood,
    stone,
    coinFace,
    coinBump,
    softGlow,
    footprint,
    rippleRing,
    contactShadow,
    talkingFace,
    disposeAll: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
