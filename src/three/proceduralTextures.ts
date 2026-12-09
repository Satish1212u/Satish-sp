import * as THREE from 'three';

export interface ProceduralTextureSet {
  petalMap: THREE.CanvasTexture;
  pinkPetalMap: THREE.CanvasTexture;
  lilyPetalMap: THREE.CanvasTexture;
  leafMap: THREE.CanvasTexture;
  sparkleMap: THREE.CanvasTexture;
  dispose: () => void;
}

function buildRosePetalCanvas(
  stops: Array<[number, string]>,
  veinRgba: string,
  sheenRgba: string,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle botanical radial venation
  ctx.strokeStyle = veinRgba;
  ctx.lineWidth = 1.2;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath();
    ctx.moveTo(128 + i * 3, 256);
    ctx.quadraticCurveTo(128 + i * 9, 130, 128 + i * 15, 0);
    ctx.stroke();
  }

  // Velvet micro-sheen highlight
  const sheenGrad = ctx.createRadialGradient(128, 72, 10, 128, 98, 135);
  sheenGrad.addColorStop(0, sheenRgba);
  sheenGrad.addColorStop(0.55, 'rgba(255, 220, 230, 0.06)');
  sheenGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 0, 256, 256);

  return canvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.min(maxAnisotropy, 8);

  // 1. Rich Velvet Red Rose Petal Texture
  const redCanvas = buildRosePetalCanvas(
    [
      [0.0, '#3e030d'],
      [0.24, '#7d081c'],
      [0.65, '#c40f2d'],
      [0.9, '#e01e3f'],
      [1.0, '#f25772'],
    ],
    'rgba(60, 3, 14, 0.25)',
    'rgba(255, 196, 208, 0.22)',
  );
  const petalMap = new THREE.CanvasTexture(redCanvas);
  petalMap.colorSpace = THREE.SRGBColorSpace;
  petalMap.anisotropy = aniso;
  petalMap.needsUpdate = true;

  // 2. Soft Blush Pink Rose Petal Texture
  const pinkCanvas = buildRosePetalCanvas(
    [
      [0.0, '#9e3056'],
      [0.26, '#d9668e'],
      [0.64, '#f49bb9'],
      [0.9, '#fbc7d9'],
      [1.0, '#fff0f5'],
    ],
    'rgba(166, 54, 92, 0.2)',
    'rgba(255, 245, 250, 0.3)',
  );
  const pinkPetalMap = new THREE.CanvasTexture(pinkCanvas);
  pinkPetalMap.colorSpace = THREE.SRGBColorSpace;
  pinkPetalMap.anisotropy = aniso;
  pinkPetalMap.needsUpdate = true;

  // 3. Creamy Ivory & Blush Stargazer Lily Petal Texture
  const lilyCanvas = document.createElement('canvas');
  lilyCanvas.width = 256;
  lilyCanvas.height = 256;
  const lyCtx = lilyCanvas.getContext('2d')!;

  const lilyBase = lyCtx.createLinearGradient(0, 256, 0, 0);
  lilyBase.addColorStop(0.0, '#e5f0c8'); // pale botanical green-cream throat
  lilyBase.addColorStop(0.18, '#f8d7e2');
  lilyBase.addColorStop(0.55, '#fff6f8');
  lilyBase.addColorStop(1.0, '#ffffff');
  lyCtx.fillStyle = lilyBase;
  lyCtx.fillRect(0, 0, 256, 256);

  // Soft blush pink central midrib stripe typical of oriental lilies
  const midGrad = lyCtx.createLinearGradient(96, 0, 160, 0);
  midGrad.addColorStop(0.0, 'rgba(235, 130, 165, 0)');
  midGrad.addColorStop(0.5, 'rgba(232, 118, 158, 0.42)');
  midGrad.addColorStop(1.0, 'rgba(235, 130, 165, 0)');
  lyCtx.fillStyle = midGrad;
  lyCtx.fillRect(96, 30, 64, 210);

  // Delicate crimson lily freckles near lower throat
  lyCtx.fillStyle = 'rgba(168, 28, 66, 0.55)';
  for (let i = 0; i < 22; i++) {
    const fx = 104 + ((i * 29) % 48);
    const fy = 128 + ((i * 37) % 88);
    const r = 1.6 + (i % 3) * 0.8;
    lyCtx.beginPath();
    lyCtx.arc(fx, fy, r, 0, Math.PI * 2);
    lyCtx.fill();
  }

  const lilyPetalMap = new THREE.CanvasTexture(lilyCanvas);
  lilyPetalMap.colorSpace = THREE.SRGBColorSpace;
  lilyPetalMap.anisotropy = aniso;
  lilyPetalMap.needsUpdate = true;

  // 4. Botanical Rose Leaf Texture
  const leafCanvas = document.createElement('canvas');
  leafCanvas.width = 256;
  leafCanvas.height = 256;
  const lCtx = leafCanvas.getContext('2d')!;

  const leafGrad = lCtx.createLinearGradient(0, 256, 0, 0);
  leafGrad.addColorStop(0, '#132a1c');
  leafGrad.addColorStop(0.5, '#1f442d');
  leafGrad.addColorStop(1, '#2f5c3e');
  lCtx.fillStyle = leafGrad;
  lCtx.fillRect(0, 0, 256, 256);

  lCtx.strokeStyle = 'rgba(130, 175, 135, 0.28)';
  lCtx.lineWidth = 2.5;
  lCtx.beginPath();
  lCtx.moveTo(128, 256);
  lCtx.lineTo(128, 8);
  lCtx.stroke();

  lCtx.lineWidth = 1.2;
  for (let y = 230; y > 25; y -= 26) {
    lCtx.beginPath();
    lCtx.moveTo(128, y);
    lCtx.quadraticCurveTo(85, y - 14, 30, y - 34);
    lCtx.moveTo(128, y);
    lCtx.quadraticCurveTo(171, y - 14, 226, y - 34);
    lCtx.stroke();
  }

  const leafMap = new THREE.CanvasTexture(leafCanvas);
  leafMap.colorSpace = THREE.SRGBColorSpace;
  leafMap.anisotropy = aniso;
  leafMap.needsUpdate = true;

  // 5. Soft Radial Luminous Sparkle / Bokeh Sprite
  const sparkCanvas = document.createElement('canvas');
  sparkCanvas.width = 128;
  sparkCanvas.height = 128;
  const sCtx = sparkCanvas.getContext('2d')!;

  const sparkGrad = sCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  sparkGrad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  sparkGrad.addColorStop(0.22, 'rgba(255, 240, 225, 0.92)');
  sparkGrad.addColorStop(0.5, 'rgba(255, 188, 198, 0.36)');
  sparkGrad.addColorStop(1.0, 'rgba(255, 150, 170, 0.0)');
  sCtx.fillStyle = sparkGrad;
  sCtx.fillRect(0, 0, 128, 128);

  const sparkleMap = new THREE.CanvasTexture(sparkCanvas);
  sparkleMap.colorSpace = THREE.SRGBColorSpace;
  sparkleMap.needsUpdate = true;

  return {
    petalMap,
    pinkPetalMap,
    lilyPetalMap,
    leafMap,
    sparkleMap,
    dispose: () => {
      petalMap.dispose();
      pinkPetalMap.dispose();
      lilyPetalMap.dispose();
      leafMap.dispose();
      sparkleMap.dispose();
    },
  };
}
