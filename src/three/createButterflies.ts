import * as THREE from 'three';
import { createProceduralRose, type ProceduralRose } from './createRose';

export interface SanctuaryGardenSystem {
  group: THREE.Group;
  update: (
    delta: number,
    elapsed: number,
    visibility: number,
    endingBoost: number,
    isMobile: boolean,
  ) => void;
  dispose: () => void;
}

/**
 * Procedurally paints a delicate translucent gossamer butterfly wing texture
 * with champagne-gold veining, rose-pink blush shimmer, and luminous rim dust.
 */
function createButterflyWingTexture(
  palette: 'gold' | 'rose',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(36, 132, 12, 145, 118, 210);
  if (palette === 'gold') {
    grad.addColorStop(0, 'rgba(255, 246, 224, 0.96)');
    grad.addColorStop(0.42, 'rgba(237, 206, 148, 0.86)');
    grad.addColorStop(0.78, 'rgba(214, 152, 118, 0.72)');
    grad.addColorStop(1, 'rgba(155, 38, 66, 0.42)');
  } else {
    grad.addColorStop(0, 'rgba(255, 244, 248, 0.96)');
    grad.addColorStop(0.4, 'rgba(246, 184, 204, 0.86)');
    grad.addColorStop(0.78, 'rgba(218, 128, 158, 0.72)');
    grad.addColorStop(1, 'rgba(199, 154, 81, 0.5)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate luminous wing venation arcs
  ctx.strokeStyle = palette === 'gold' ? 'rgba(255, 245, 215, 0.72)' : 'rgba(255, 232, 240, 0.76)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(14, 130);
    const cpX = 95 + i * 16;
    const cpY = 55 + i * 28;
    const endX = 236;
    const endY = 24 + i * 42;
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
  }

  // Luminous golden eye-spots along outer margin
  for (let s = 0; s < 4; s++) {
    const sx = 192 + Math.sin(s * 1.4) * 16;
    const sy = 52 + s * 46;
    const spot = ctx.createRadialGradient(sx, sy, 1, sx, sy, 12);
    spot.addColorStop(0, 'rgba(255, 250, 235, 0.95)');
    spot.addColorStop(0.55, 'rgba(237, 210, 159, 0.55)');
    spot.addColorStop(1, 'rgba(237, 210, 159, 0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(sx, sy, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a gracefully contoured single-side butterfly wing pair (forewing + hindwing)
 * hinged cleanly along X = 0 so rotation around local Y creates realistic wing flapping.
 */
function createRightWingGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.02);
  // Sweeping upper forewing lobe
  shape.bezierCurveTo(0.08, 0.22, 0.34, 0.36, 0.44, 0.24);
  shape.bezierCurveTo(0.49, 0.16, 0.42, 0.04, 0.24, -0.02);
  // Delicate scalloped indentation between forewing & hindwing
  shape.bezierCurveTo(0.32, -0.06, 0.34, -0.22, 0.22, -0.30);
  // Teardrop lower hindwing lobe returning cleanly to thorax
  shape.bezierCurveTo(0.12, -0.36, 0.03, -0.24, 0, -0.10);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 18);
  // Normalize UVs into [0..1]
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = THREE.MathUtils.clamp(x / 0.48, 0, 1);
    uvs[i * 2 + 1] = THREE.MathUtils.clamp((y + 0.36) / 0.72, 0, 1);
    // Gentle aerodynamic arch along wing span
    const zCurve = -Math.sin(Math.min(1, x / 0.46) * Math.PI) * 0.035;
    pos.setZ(i, zCurve);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

interface ButterflyActor {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  center: THREE.Vector3;
  mobileCenter: THREE.Vector3;
  rx: number;
  ry: number;
  rz: number;
  speed: number;
  phase: number;
  flapFreq: number;
  scale: number;
}

interface SanctuaryRoseActor {
  rose: ProceduralRose;
  basePos: [number, number, number];
  mobilePos: [number, number, number];
  baseRot: [number, number, number];
  phase: number;
}

const _nextPos = new THREE.Vector3();
const _currPos = new THREE.Vector3();

export interface CreateSanctuaryGardenOptions {
  redPetalMap: THREE.Texture;
  pinkPetalMap: THREE.Texture;
  leafMap: THREE.Texture;
  sparkleMap: THREE.Texture;
  maxAnisotropy: number;
}

/**
 * Builds the 3D Enchanted Romantic Sanctuary environment for "For My Favourite Cutie":
 * - 16 luminous animated 3D champagne-gold & rose-pink butterflies fluttering along organic flight ribbons
 * - 6 realistic blooming 3D roses nestled around the outer scenic perimeter (zero overlap with photos)
 * - Rising magical golden firefly motes for deep 3D parallax atmosphere
 */
export function createSanctuaryGardenSystem({
  redPetalMap,
  pinkPetalMap,
  leafMap,
  sparkleMap,
  maxAnisotropy,
}: CreateSanctuaryGardenOptions): SanctuaryGardenSystem {
  const group = new THREE.Group();
  group.visible = false;

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const roses: SanctuaryRoseActor[] = [];
  const butterflies: ButterflyActor[] = [];

  // 1. Wing geometries & glowing translucent materials
  const rightWingGeo = createRightWingGeometry();
  const leftWingGeo = rightWingGeo.clone();
  leftWingGeo.scale(-1, 1, 1);
  // Flip triangle winding after negative X scale so normals stay outward
  const idx = leftWingGeo.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      idx.setX(i + 1, c);
      idx.setX(i + 2, b);
    }
    idx.needsUpdate = true;
    leftWingGeo.computeVertexNormals();
  }

  const bodyGeo = new THREE.CapsuleGeometry(0.014, 0.14, 4, 8);
  const antennaGeo = new THREE.CylinderGeometry(0.0025, 0.0035, 0.09, 5);
  antennaGeo.translate(0, 0.045, 0);
  geometries.push(rightWingGeo, leftWingGeo, bodyGeo, antennaGeo);

  const goldWingTex = createButterflyWingTexture('gold', maxAnisotropy);
  const roseWingTex = createButterflyWingTexture('rose', maxAnisotropy);
  textures.push(goldWingTex, roseWingTex);

  const goldWingMat = new THREE.MeshPhysicalMaterial({
    map: goldWingTex,
    color: 0xffefc9,
    emissive: 0xdca54a,
    emissiveIntensity: 0.72,
    roughness: 0.28,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const roseWingMat = new THREE.MeshPhysicalMaterial({
    map: roseWingTex,
    color: 0xffdfe9,
    emissive: 0xd45b86,
    emissiveIntensity: 0.68,
    roughness: 0.3,
    metalness: 0.18,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b1822,
    emissive: 0x704318,
    emissiveIntensity: 0.35,
    roughness: 0.4,
    metalness: 0.45,
  });

  materials.push(goldWingMat, roseWingMat, bodyMat);

  // 16 Glowing Butterflies positioned around the outer sanctuary & near the enchanted glass frame
  const butterflyConfigs: Array<{
    center: [number, number, number];
    mobileCenter: [number, number, number];
    rx: number;
    ry: number;
    rz: number;
    speed: number;
    scale: number;
    gold: boolean;
  }> = [
    // Right cluster fluttering gently around the Enchanted Glass Frame
    { center: [3.35, 1.35, 0.75], mobileCenter: [1.55, 1.85, 0.5], rx: 0.85, ry: 0.48, rz: 0.45, speed: 0.68, scale: 0.68, gold: true },
    { center: [3.95, 0.15, 0.45], mobileCenter: [1.75, 0.35, 0.3], rx: 0.72, ry: 0.56, rz: 0.42, speed: 0.58, scale: 0.56, gold: false },
    { center: [2.85, -1.25, 0.9], mobileCenter: [1.35, -1.25, 0.6], rx: 0.82, ry: 0.45, rz: 0.4, speed: 0.64, scale: 0.62, gold: true },
    { center: [4.25, 1.95, -0.35], mobileCenter: [1.6, 2.35, -0.4], rx: 0.95, ry: 0.52, rz: 0.5, speed: 0.52, scale: 0.58, gold: false },
    // Left cluster framing the Golden Portrait Frame
    { center: [-3.55, 1.45, 0.65], mobileCenter: [-1.55, 1.95, 0.4], rx: 0.85, ry: 0.45, rz: 0.42, speed: 0.62, scale: 0.66, gold: true },
    { center: [-4.15, -0.25, 0.35], mobileCenter: [-1.75, 0.2, 0.25], rx: 0.78, ry: 0.58, rz: 0.45, speed: 0.55, scale: 0.54, gold: false },
    { center: [-3.1, -1.4, 0.85], mobileCenter: [-1.45, -1.35, 0.55], rx: 0.75, ry: 0.42, rz: 0.38, speed: 0.7, scale: 0.6, gold: true },
    { center: [-4.35, 2.1, -0.5], mobileCenter: [-1.65, 2.45, -0.5], rx: 0.9, ry: 0.5, rz: 0.52, speed: 0.49, scale: 0.55, gold: false },
    // Upper canopy & deep background drifters
    { center: [0.35, 2.55, -0.6], mobileCenter: [0.25, 2.85, -0.6], rx: 1.85, ry: 0.38, rz: 0.6, speed: 0.46, scale: 0.64, gold: true },
    { center: [-0.85, 2.35, -1.1], mobileCenter: [-0.45, 2.65, -1.0], rx: 1.65, ry: 0.42, rz: 0.55, speed: 0.52, scale: 0.54, gold: false },
    { center: [1.65, 2.2, -1.2], mobileCenter: [0.9, 2.4, -1.1], rx: 1.25, ry: 0.48, rz: 0.5, speed: 0.57, scale: 0.52, gold: true },
    { center: [-1.95, -2.05, 0.4], mobileCenter: [-0.95, -2.15, 0.3], rx: 1.15, ry: 0.35, rz: 0.4, speed: 0.6, scale: 0.56, gold: false },
    { center: [1.85, -2.1, 0.5], mobileCenter: [0.95, -2.2, 0.4], rx: 1.15, ry: 0.36, rz: 0.42, speed: 0.63, scale: 0.58, gold: true },
    { center: [0.0, -2.25, -0.4], mobileCenter: [0.0, -2.4, -0.4], rx: 1.65, ry: 0.32, rz: 0.5, speed: 0.51, scale: 0.5, gold: false },
    { center: [4.6, -1.15, -0.75], mobileCenter: [1.85, -0.8, -0.8], rx: 0.85, ry: 0.6, rz: 0.45, speed: 0.59, scale: 0.6, gold: true },
    { center: [-4.65, -1.05, -0.7], mobileCenter: [-1.85, -0.75, -0.8], rx: 0.88, ry: 0.58, rz: 0.45, speed: 0.54, scale: 0.58, gold: false },
  ];

  butterflyConfigs.forEach((cfg, i) => {
    const root = new THREE.Group();
    const wingMat = cfg.gold ? goldWingMat : roseWingMat;

    const body = new THREE.Mesh(bodyGeo, bodyMat);
    root.add(body);

    const antL = new THREE.Mesh(antennaGeo, bodyMat);
    antL.position.set(-0.01, 0.08, 0.005);
    antL.rotation.set(0.32, 0, 0.35);
    root.add(antL);

    const antR = new THREE.Mesh(antennaGeo, bodyMat);
    antR.position.set(0.01, 0.08, 0.005);
    antR.rotation.set(0.32, 0, -0.35);
    root.add(antR);

    const rightWing = new THREE.Group();
    const rightMesh = new THREE.Mesh(rightWingGeo, wingMat);
    rightWing.add(rightMesh);
    root.add(rightWing);

    const leftWing = new THREE.Group();
    const leftMesh = new THREE.Mesh(leftWingGeo, wingMat);
    leftWing.add(leftMesh);
    root.add(leftWing);

    root.scale.setScalar(cfg.scale);
    group.add(root);

    butterflies.push({
      root,
      leftWing,
      rightWing,
      center: new THREE.Vector3(...cfg.center),
      mobileCenter: new THREE.Vector3(...cfg.mobileCenter),
      rx: cfg.rx,
      ry: cfg.ry,
      rz: cfg.rz,
      speed: cfg.speed,
      phase: i * 1.17,
      flapFreq: 7.4 + (i % 5) * 1.15,
      scale: cfg.scale,
    });
  });

  // 2. Six Realistic Perimeter 3D Roses (framing the sanctuary corners, never overlapping the photos)
  const roseConfigs: Array<{
    pos: [number, number, number];
    mobilePos: [number, number, number];
    rot: [number, number, number];
    pink: boolean;
    scale: number;
  }> = [
    { pos: [4.15, -1.65, -0.65], mobilePos: [1.85, -2.15, -1.1], rot: [0.55, -0.55, -0.18], pink: false, scale: 0.44 },
    { pos: [4.45, 0.85, -1.1], mobilePos: [2.0, 1.5, -1.5], rot: [0.42, -0.68, -0.25], pink: true, scale: 0.38 },
    { pos: [3.55, 2.15, -1.35], mobilePos: [1.55, 2.75, -1.7], rot: [0.64, -0.45, -0.15], pink: false, scale: 0.36 },
    { pos: [-4.15, -1.6, -0.7], mobilePos: [-1.85, -2.15, -1.1], rot: [0.52, 0.55, 0.18], pink: true, scale: 0.44 },
    { pos: [-4.45, 0.95, -1.15], mobilePos: [-2.0, 1.55, -1.5], rot: [0.44, 0.65, 0.24], pink: false, scale: 0.38 },
    { pos: [-3.5, 2.18, -1.35], mobilePos: [-1.55, 2.75, -1.7], rot: [0.62, 0.48, 0.14], pink: true, scale: 0.36 },
  ];

  roseConfigs.forEach((cfg, i) => {
    const rose = createProceduralRose({
      petalMap: cfg.pink ? pinkPetalMap : redPetalMap,
      leafMap,
      tintHex: 0xffffff,
      sheenColorHex: cfg.pink ? 0xffe4ef : 0xff8fa3,
      withStem: false,
      scale: cfg.scale,
    });
    rose.group.position.set(...cfg.pos);
    rose.group.rotation.set(...cfg.rot);
    group.add(rose.group);
    roses.push({
      rose,
      basePos: cfg.pos,
      mobilePos: cfg.mobilePos,
      baseRot: cfg.rot,
      phase: i * 0.95,
    });
  });

  // 3. Magical Golden Firefly Particle Cloud (soft rising luminescence)
  const fireflyCount = 130;
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffSeeds = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i++) {
    ffPositions[i * 3] = (Math.random() - 0.5) * 14;
    ffPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    ffPositions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 0.5;
    ffSeeds[i * 3] = Math.random() * Math.PI * 2;
    ffSeeds[i * 3 + 1] = 0.22 + Math.random() * 0.42;
    ffSeeds[i * 3 + 2] = 0.3 + Math.random() * 0.7;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  const ffMat = new THREE.PointsMaterial({
    map: sparkleMap,
    color: 0xfbe2ac,
    size: 0.22,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  group.add(fireflies);
  geometries.push(ffGeo);
  materials.push(ffMat);

  const update = (
    delta: number,
    elapsed: number,
    visibility: number,
    endingBoost: number,
    isMobile: boolean,
  ) => {
    group.visible = visibility > 0.01;
    if (!group.visible) return;

    const vis = THREE.MathUtils.clamp(visibility, 0, 1);

    // Update luminous materials opacity/emissive smoothly
    goldWingMat.opacity = 0.92 * vis;
    roseWingMat.opacity = 0.92 * vis;
    goldWingMat.emissiveIntensity = (0.68 + endingBoost * 0.45) * vis;
    roseWingMat.emissiveIntensity = (0.64 + endingBoost * 0.42) * vis;
    ffMat.opacity = (0.58 + endingBoost * 0.34) * vis;

    // Animate 16 3D butterflies along graceful figure-8 ribbons
    const orbitExpand = 1 + endingBoost * 0.45;
    for (let i = 0; i < butterflies.length; i++) {
      const b = butterflies[i];
      const anchor = isMobile ? b.mobileCenter : b.center;
      const t = elapsed * b.speed + b.phase;
      const tNext = t + 0.04;

      const x = anchor.x + Math.sin(t) * b.rx * orbitExpand;
      const y = anchor.y + Math.sin(t * 2) * b.ry * 0.55 + Math.cos(t * 0.7) * 0.18 + endingBoost * Math.sin(t * 0.5) * 0.45;
      const z = anchor.z + Math.cos(t * 0.85) * b.rz;

      const nx = anchor.x + Math.sin(tNext) * b.rx * orbitExpand;
      const ny = anchor.y + Math.sin(tNext * 2) * b.ry * 0.55 + Math.cos(tNext * 0.7) * 0.18 + endingBoost * Math.sin(tNext * 0.5) * 0.45;
      const nz = anchor.z + Math.cos(tNext * 0.85) * b.rz;

      _currPos.set(x, y, z);
      _nextPos.set(nx, ny, nz);

      b.root.position.copy(_currPos);
      b.root.lookAt(_nextPos);
      // Slight graceful tilt forward along flight vector
      b.root.rotateX(0.38);
      b.root.scale.setScalar(b.scale * vis * (isMobile ? 0.82 : 1));

      // Natural organic butterfly wing flap (quick downstroke, buoyant upstroke)
      const flap = Math.sin(elapsed * b.flapFreq + b.phase * 2.3);
      const wingAngle = 0.18 + (flap * 0.5 + 0.5) * 1.05;
      b.rightWing.rotation.y = -wingAngle;
      b.leftWing.rotation.y = wingAngle;
    }

    // Animate perimeter 3D roses with gentle breathing bloom
    for (let i = 0; i < roses.length; i++) {
      const r = roses[i];
      const anchor = isMobile ? r.mobilePos : r.basePos;
      r.rose.group.position.set(
        anchor[0],
        anchor[1] + Math.sin(elapsed * 0.8 + r.phase) * 0.08,
        anchor[2],
      );
      r.rose.group.rotation.set(
        r.baseRot[0] + Math.sin(elapsed * 0.5 + r.phase) * 0.05,
        r.baseRot[1] + Math.cos(elapsed * 0.42 + r.phase) * 0.14,
        r.baseRot[2],
      );
      r.rose.setBloom(0.85 + vis * 0.25 + endingBoost * 0.06, elapsed + r.phase);
    }

    // Animate rising golden firefly motes
    const posAttr = ffGeo.attributes.position as THREE.BufferAttribute;
    const speedMult = 1 + endingBoost * 0.65;
    for (let i = 0; i < fireflyCount; i++) {
      let y = posAttr.getY(i) + ffSeeds[i * 3 + 1] * delta * speedMult;
      if (y > 4.4) y = -4.2;
      const x = posAttr.getX(i) + Math.sin(elapsed * 0.7 + ffSeeds[i * 3]) * 0.004;
      posAttr.setXYZ(i, x, y, posAttr.getZ(i));
    }
    posAttr.needsUpdate = true;
  };

  return {
    group,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      roses.forEach((r) => r.rose.dispose());
    },
  };
}
