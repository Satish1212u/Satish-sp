import * as THREE from 'three';
import { createProceduralRose, ProceduralRose } from './createRose';

export interface HeroHeartBouquet {
  group: THREE.Group;
  heartMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  orbitRoses: ProceduralRose[];
  update: (elapsed: number, heartbeatStrength: number, bloomLevel: number) => void;
  dispose: () => void;
}

export interface InfinitySculpture {
  group: THREE.Group;
  update: (elapsed: number, visibility: number) => void;
  dispose: () => void;
}

/**
 * Creates a smooth sculpted 3D Heart Shape for ExtrudeGeometry.
 */
export function createHeartShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * 0.068 * scale;
    const y =
      (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
      0.068 *
      scale;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

/**
 * Builds the centerpiece Proposal Sculpture: a faceted-velvet sculpted ruby 3D heart
 * cradled by a burnished champagne-gold halo and surrounded by a wreath of 6 animated 3D roses.
 */
export function createHeroHeartBouquet(
  redPetalMap: THREE.Texture,
  pinkPetalMap: THREE.Texture,
  leafMap: THREE.Texture,
): HeroHeartBouquet {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const orbitRoses: ProceduralRose[] = [];

  // 1. Primary sculpted ruby-velvet 3D heart
  const heartShape = createHeartShape(1.12);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelSegments: 14,
    steps: 2,
    bevelSize: 0.24,
    bevelThickness: 0.28,
    curveSegments: 40,
  });
  heartGeo.center();
  geometries.push(heartGeo);

  const heartMat = new THREE.MeshPhysicalMaterial({
    color: 0xb61634,
    emissive: 0x3b0410,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    sheen: 0.72,
    sheenColor: new THREE.Color(0xff9bb3),
    sheenRoughness: 0.45,
  });
  materials.push(heartMat);

  const heartMesh = new THREE.Mesh(heartGeo, heartMat);
  heartMesh.castShadow = true;
  heartMesh.receiveShadow = true;
  group.add(heartMesh);

  // 2. Delicate burnished gold filigree ribbon halo embracing the heart
  const haloGeo = new THREE.TorusGeometry(1.78, 0.024, 16, 120);
  geometries.push(haloGeo);
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c27e,
    emissive: 0x4e3510,
    emissiveIntensity: 0.28,
    metalness: 0.94,
    roughness: 0.16,
    anisotropy: 0.8,
  });
  materials.push(goldMat);

  const haloMesh = new THREE.Mesh(haloGeo, goldMat);
  haloMesh.rotation.x = 0.22;
  haloMesh.rotation.y = -0.18;
  group.add(haloMesh);

  // Secondary inner delicate gold ring
  const innerHaloGeo = new THREE.TorusGeometry(1.66, 0.012, 12, 100);
  geometries.push(innerHaloGeo);
  const innerHalo = new THREE.Mesh(innerHaloGeo, goldMat);
  innerHalo.rotation.x = -0.32;
  innerHalo.rotation.y = 0.26;
  group.add(innerHalo);

  // 3. Crown of 6 alternating 3D Velvet Red & Soft Blush Pink Roses around the heart
  const roseRing = new THREE.Group();
  group.add(roseRing);

  const roseCount = 6;
  for (let i = 0; i < roseCount; i++) {
    const isPink = i % 2 === 1;
    const angle = (i / roseCount) * Math.PI * 2 + Math.PI / 6;
    const radius = 1.98;
    const rose = createProceduralRose({
      petalMap: isPink ? pinkPetalMap : redPetalMap,
      leafMap,
      tintHex: 0xffffff,
      sheenColorHex: isPink ? 0xffe4ef : 0xff8fa3,
      withStem: false,
      scale: 0.64,
    });
    rose.group.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.86,
      Math.sin(angle * 2) * 0.3,
    );
    // Face each open rose bloom gracefully toward the viewer
    rose.group.rotation.set(
      Math.PI * 0.46 - Math.sin(angle) * 0.16,
      Math.cos(angle) * 0.18,
      0,
    );
    roseRing.add(rose.group);
    orbitRoses.push(rose);
  }

  const update = (elapsed: number, heartbeatStrength: number, bloomLevel: number) => {
    // Organic double-pulse heartbeat ("lub-dub")
    const cycle = (elapsed * 1.15) % 1;
    const beat1 = Math.exp(-Math.pow((cycle - 0.14) / 0.055, 2));
    const beat2 = Math.exp(-Math.pow((cycle - 0.31) / 0.065, 2)) * 0.65;
    const pulse = 1 + (beat1 + beat2) * 0.075 * heartbeatStrength;

    heartMesh.scale.setScalar(pulse);
    heartMesh.rotation.y = Math.sin(elapsed * 0.48) * 0.24;
    heartMesh.rotation.z = Math.sin(elapsed * 0.35) * 0.05;
    heartMat.emissiveIntensity = 0.4 + (beat1 + beat2) * 0.45 * heartbeatStrength;

    haloMesh.rotation.z = elapsed * 0.14;
    innerHalo.rotation.z = -elapsed * 0.19;

    // Gentle floating sway of the surrounding rose wreath
    roseRing.rotation.z = Math.sin(elapsed * 0.25) * 0.12;
    for (let i = 0; i < orbitRoses.length; i++) {
      orbitRoses[i].setBloom(bloomLevel, elapsed + i * 0.7);
    }
  };

  return {
    group,
    heartMesh,
    haloMesh,
    orbitRoses,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      orbitRoses.forEach((r) => r.dispose());
    },
  };
}

/**
 * Custom 3D Lemniscate of Bernoulli curve for the glowing YES celebration Infinity sculpture.
 */
class LemniscateCurve extends THREE.Curve<THREE.Vector3> {
  private scale: number;
  constructor(scale = 1.65) {
    super();
    this.scale = scale;
  }
  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const theta = t * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const denom = 1 + sinT * sinT;
    const x = (this.scale * cosT) / denom;
    const y = (this.scale * sinT * cosT) / denom;
    const z = Math.sin(theta * 2) * 0.24; // delicate sculptural 3D ribbon weave
    return optionalTarget.set(x, y, z);
  }
}

/**
 * Builds the glowing champagne-gold 3D Infinity Symbol with orbiting golden stardust.
 */
export function createInfinitySculpture(sparkleMap: THREE.Texture): InfinitySculpture {
  const group = new THREE.Group();
  const curve = new LemniscateCurve(1.65);

  const tubeGeo = new THREE.TubeGeometry(curve, 140, 0.068, 16, true);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4d597,
    emissive: 0xdca448,
    emissiveIntensity: 0.95,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const coreMesh = new THREE.Mesh(tubeGeo, coreMat);
  group.add(coreMesh);

  // Soft outer luminous halo tube
  const auraGeo = new THREE.TubeGeometry(curve, 120, 0.145, 12, true);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xffd58f,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraMesh = new THREE.Mesh(auraGeo, auraMat);
  group.add(auraMesh);

  // Orbiting golden stardust stream continuously tracing the infinity loop
  const sparkCount = 96;
  const positions = new Float32Array(sparkCount * 3);
  const phases = new Float32Array(sparkCount);
  const offsets = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    phases[i] = i / sparkCount;
    offsets[i * 3] = (Math.random() - 0.5) * 0.18;
    offsets[i * 3 + 1] = (Math.random() - 0.5) * 0.18;
    offsets[i * 3 + 2] = (Math.random() - 0.5) * 0.18;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const sparkMat = new THREE.PointsMaterial({
    map: sparkleMap,
    color: 0xffe4b3,
    size: 0.22,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparks);

  const tmpPt = new THREE.Vector3();

  const update = (elapsed: number, visibility: number) => {
    group.visible = visibility > 0.01;
    if (!group.visible) return;

    const pulse = 0.85 + Math.sin(elapsed * 2.4) * 0.25;
    coreMat.emissiveIntensity = 0.85 * pulse * visibility;
    auraMat.opacity = 0.22 * pulse * visibility;
    sparkMat.opacity = 0.9 * visibility;

    group.rotation.y = Math.sin(elapsed * 0.52) * 0.28;
    group.rotation.x = Math.cos(elapsed * 0.38) * 0.09;

    const posAttr = sparkGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sparkCount; i++) {
      const t = (phases[i] + elapsed * 0.14) % 1;
      curve.getPoint(t, tmpPt);
      const jitter = Math.sin(elapsed * 3 + i) * 0.04;
      posAttr.setXYZ(
        i,
        tmpPt.x + offsets[i * 3] + jitter,
        tmpPt.y + offsets[i * 3 + 1] + jitter,
        tmpPt.z + offsets[i * 3 + 2],
      );
    }
    posAttr.needsUpdate = true;
  };

  return {
    group,
    update,
    dispose: () => {
      tubeGeo.dispose();
      coreMat.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
    },
  };
}
