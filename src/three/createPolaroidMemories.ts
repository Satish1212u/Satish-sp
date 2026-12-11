import * as THREE from 'three';

export interface PolaroidMemoriesSystem {
  group: THREE.Group;
  update: (elapsed: number, glowBoost: number, isMobile: boolean) => void;
  dispose: () => void;
}

interface MemorySpec {
  caption: string;
  imageUrl: string;
  /** Vertical focal anchor (0 = top edge, 0.5 = center) so portrait faces stay perfectly framed */
  focusY: number;
  basePos: [number, number, number];
  mobilePos: [number, number, number];
  baseRot: [number, number, number];
  phase: number;
  floatAmp: number;
  floatSpeed: number;
  scale: number;
}

const MEMORIES: MemorySpec[] = [
  {
    caption: 'My prettiest Cutiee ❤️',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_11.57.13_PM_0fb2e5d7.jpeg',
    focusY: 0.28,
    basePos: [-4.15, 1.45, -1.75],
    mobilePos: [-1.85, 2.55, -2.6],
    baseRot: [0.03, 0.16, -0.07],
    phase: 0.2,
    floatAmp: 0.18,
    floatSpeed: 0.58,
    scale: 1.04,
  },
  {
    caption: 'So adorable, Cutiee ✨',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_11.57.12_PM_421b946a.jpeg',
    focusY: 0.24,
    basePos: [4.25, 1.52, -1.85],
    mobilePos: [1.88, 2.62, -2.65],
    baseRot: [0.03, -0.17, 0.07],
    phase: 1.4,
    floatAmp: 0.2,
    floatSpeed: 0.54,
    scale: 1.04,
  },
  {
    caption: 'That cute smile 😊',
    imageUrl: '/assets/aistudio/image_de6d6816.png',
    focusY: 0.25,
    basePos: [-4.65, -0.88, -2.25],
    mobilePos: [-2.1, 0.55, -3.25],
    baseRot: [-0.03, 0.2, 0.06],
    phase: 2.6,
    floatAmp: 0.17,
    floatSpeed: 0.52,
    scale: 0.98,
  },
  {
    caption: 'My favorite face 💖',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_11.57.12_PM__1__b6d04b0d.jpeg',
    focusY: 0.26,
    basePos: [4.65, -0.82, -2.2],
    mobilePos: [2.1, 0.5, -3.25],
    baseRot: [-0.03, -0.2, -0.06],
    phase: 3.8,
    floatAmp: 0.18,
    floatSpeed: 0.56,
    scale: 1.0,
  },
  {
    caption: 'Like a dream ✨',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_11.57.14_PM_7713b3e1.jpeg',
    focusY: 0.17,
    basePos: [-3.05, 2.55, -3.15],
    mobilePos: [-1.25, 3.6, -3.7],
    baseRot: [0.05, 0.12, -0.05],
    phase: 4.8,
    floatAmp: 0.2,
    floatSpeed: 0.48,
    scale: 0.94,
  },
  {
    caption: 'Saba & Satish ❤️',
    imageUrl: '/assets/aistudio/image_d408346f.png',
    focusY: 0.06,
    basePos: [3.1, 2.58, -3.1],
    mobilePos: [1.3, 3.65, -3.7],
    baseRot: [0.05, -0.12, 0.05],
    phase: 5.7,
    floatAmp: 0.2,
    floatSpeed: 0.5,
    scale: 0.94,
  },
];

/**
 * Draws a portrait image inside a high-res square canvas using face-preserving cover crop
 * with zero color tinting, zero dark overlay, and high-quality resampling.
 */
function drawCrispCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  size: number,
  focusY: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (iw > ih) {
    sw = ih;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw;
    const maxSy = Math.max(0, ih - sh);
    sy = Math.min(maxSy, Math.max(0, maxSy * focusY));
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
}

/**
 * Creates a dedicated 1024x1024 crystal-clear sRGB texture for the photograph itself—
 * completely free of fog, tint, vignette, or clearcoat washout.
 */
function createHighResPhotoTexture(
  spec: MemorySpec,
  maxAnisotropy: number,
  isDisposedRef: { current: boolean },
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Subtle neutral-warm backdrop briefly shown until image finishes loading
  ctx.fillStyle = '#2d111b';
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (isDisposedRef.current) return;
    ctx.clearRect(0, 0, size, size);
    drawCrispCoverImage(ctx, img, size, spec.focusY);
    tex.needsUpdate = true;
  };
  img.src = spec.imageUrl;

  return tex;
}

/**
 * Creates a crisp ivory Polaroid cardstock & handwritten caption texture for the frame border.
 */
function createPolaroidCardTexture(
  caption: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 512;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#fffbf6');
  grad.addColorStop(0.6, '#f9f0e6');
  grad.addColorStop(1, '#f2e4d4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Delicate antique gold outer border hairline
  ctx.strokeStyle = 'rgba(199, 154, 81, 0.48)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  // Subtle hairline recessed border around photo aperture
  ctx.strokeStyle = 'rgba(43, 18, 27, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, w - 64, 452);

  // Crisp handwritten caption on lower Polaroid chin
  ctx.fillStyle = '#4e1424';
  ctx.font = 'italic 38px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, w / 2, 484 + (h - 484) * 0.52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds 6 composite 3D Polaroid-style memory frames displaying Saba's photos in
 * crystal-clear full natural brightness & contrast (unfogged, untinted, full anisotropy),
 * framed in warm ivory Polaroid cardstock and metallic champagne-gold corner mounts.
 */
export function createPolaroidMemoriesSystem(
  maxAnisotropy: number,
): PolaroidMemoriesSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isDisposedRef = { current: false };

  const frameW = 1.34;
  const frameH = 1.62;
  const frameD = 0.036;
  const photoW = 1.16;
  const photoH = 1.16;
  const photoOffsetY = 0.135;

  const cardGeo = new THREE.BoxGeometry(frameW, frameH, frameD);
  const cardFrontGeo = new THREE.PlaneGeometry(frameW - 0.008, frameH - 0.008);
  const photoPlaneGeo = new THREE.PlaneGeometry(photoW, photoH);
  const cornerMountGeo = new THREE.BoxGeometry(0.11, 0.11, 0.014);
  geometries.push(cardGeo, cardFrontGeo, photoPlaneGeo, cornerMountGeo);

  const cardBackMat = new THREE.MeshStandardMaterial({
    color: 0xf4e7d7,
    roughness: 0.72,
    metalness: 0.04,
  });

  const goldMountMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c27e,
    emissive: 0x3b2609,
    emissiveIntensity: 0.25,
    metalness: 0.92,
    roughness: 0.18,
  });

  materials.push(cardBackMat, goldMountMat);

  interface FrameInstance {
    pivot: THREE.Group;
    cardFrontMat: THREE.MeshStandardMaterial;
    spec: MemorySpec;
  }

  const frames: FrameInstance[] = [];

  for (const spec of MEMORIES) {
    const pivot = new THREE.Group();

    const cardTex = createPolaroidCardTexture(spec.caption, maxAnisotropy);
    const photoTex = createHighResPhotoTexture(spec, maxAnisotropy, isDisposedRef);
    textures.push(cardTex, photoTex);

    // 1. Thick cotton cardstock Polaroid body
    const cardBody = new THREE.Mesh(cardGeo, cardBackMat);
    pivot.add(cardBody);

    // 2. Ivory Polaroid front cardstock + caption (gently lit by romantic candlelight)
    const cardFrontMat = new THREE.MeshStandardMaterial({
      map: cardTex,
      emissiveMap: cardTex,
      emissive: new THREE.Color(0xfff5eb),
      emissiveIntensity: 0.42,
      roughness: 0.72,
      metalness: 0.02,
      fog: false,
    });
    materials.push(cardFrontMat);

    const cardFrontMesh = new THREE.Mesh(cardFrontGeo, cardFrontMat);
    cardFrontMesh.position.z = frameD * 0.5 + 0.003;
    pivot.add(cardFrontMesh);

    // 3. Crystal-clear High-Definition Photograph Print
    // Unlit MeshBasicMaterial + fog: false + toneMapped: false guarantees 100% pure,
    // sharp, vibrant, true-to-life brightness & contrast with zero washout or tint.
    const photoMat = new THREE.MeshBasicMaterial({
      map: photoTex,
      color: 0xffffff,
      fog: false,
      toneMapped: false,
    });
    materials.push(photoMat);

    const photoMesh = new THREE.Mesh(photoPlaneGeo, photoMat);
    photoMesh.position.set(0, photoOffsetY, frameD * 0.5 + 0.007);
    pivot.add(photoMesh);

    // 4. Burnished champagne-gold corner mounts on outer corners of the Polaroid card
    const cornerOffsets: Array<[number, number]> = [
      [-frameW * 0.455, frameH * 0.455],
      [frameW * 0.455, frameH * 0.455],
      [-frameW * 0.455, -frameH * 0.455],
      [frameW * 0.455, -frameH * 0.455],
    ];
    for (const [cx, cy] of cornerOffsets) {
      const mount = new THREE.Mesh(cornerMountGeo, goldMountMat);
      mount.position.set(cx, cy, frameD * 0.5 + 0.006);
      mount.rotation.z = Math.PI * 0.25;
      pivot.add(mount);
    }

    pivot.position.set(...spec.basePos);
    pivot.rotation.set(...spec.baseRot);
    pivot.scale.setScalar(spec.scale);
    group.add(pivot);

    frames.push({ pivot, cardFrontMat, spec });
  }

  const update = (elapsed: number, glowBoost: number, isMobile: boolean) => {
    for (let i = 0; i < frames.length; i++) {
      const { pivot, cardFrontMat, spec } = frames[i];
      const anchor = isMobile ? spec.mobilePos : spec.basePos;
      const t = elapsed * spec.floatSpeed + spec.phase;

      // Gentle buoyant 3D drift & romantic sway (kept close to front-facing so photos stay crisp)
      pivot.position.set(
        anchor[0] + Math.sin(t * 0.72) * 0.14,
        anchor[1] + Math.sin(t) * spec.floatAmp,
        anchor[2] + Math.cos(t * 0.58) * 0.12,
      );
      pivot.rotation.set(
        spec.baseRot[0] + Math.sin(t * 0.85) * 0.04,
        spec.baseRot[1] + Math.cos(t * 0.62) * 0.07,
        spec.baseRot[2] + Math.sin(t * 0.54) * 0.035,
      );

      const mobileScale = isMobile ? spec.scale * 0.7 : spec.scale;
      pivot.scale.setScalar(mobileScale);

      // Warm subtle candlelight glow on the ivory Polaroid border only (never tinting the photo!)
      cardFrontMat.emissiveIntensity =
        0.42 + glowBoost * 0.16 + Math.sin(elapsed * 1.4 + spec.phase) * 0.03;
    }
  };

  return {
    group,
    update,
    dispose: () => {
      isDisposedRef.current = true;
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
