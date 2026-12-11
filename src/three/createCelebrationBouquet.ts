import * as THREE from 'three';
import { createProceduralRose, type ProceduralRose } from './createRose';

export interface CelebrationBouquet {
  group: THREE.Group;
  update: (elapsed: number, visibility: number) => void;
  dispose: () => void;
}

/**
 * Generates an elongated, graceful pointed Stargazer Lily petal BufferGeometry
 * with an arched trumpet curve and soft outward-rolled tip.
 */
function createLilyPetalGeometry(width = 0.36, length = 1.02): THREE.BufferGeometry {
  const segX = 8;
  const segY = 14;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 = base, 1 = pointed tip
    // Narrow base widening into lush lance shape then tapering to elegant point
    const widthEnv = Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.38 + 0.62 * Math.sin(v * Math.PI));
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2 - 1;
      const x = s * (width * 0.5) * widthEnv;
      // Graceful outward trumpet sweep
      const archAngle = v * 1.15;
      const y = Math.sin(v * Math.PI * 0.62) * length;
      const z =
        Math.pow(v, 1.55) * 0.56 -
        s * s * Math.sin(v * Math.PI) * 0.08 +
        Math.sin(archAngle) * 0.06;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a silky cupped Tulip petal BufferGeometry.
 */
function createTulipPetalGeometry(width = 0.36, height = 0.68): THREE.BufferGeometry {
  const segX = 8;
  const segY = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const widthEnv = Math.sin(Math.pow(v, 0.68) * Math.PI);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2 - 1;
      const x = s * (width * 0.5) * widthEnv;
      const y = v * height;
      // Cupped inward oval goblet shape
      const bowl = Math.sin(v * Math.PI) * 0.16 - s * s * Math.sin(v * Math.PI) * 0.13;
      const tipClose = -Math.pow(v, 2.2) * 0.08;
      const z = bowl + tipClose;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createBouquetLeafGeometry(length = 1.15, width = 0.44): THREE.BufferGeometry {
  const segX = 6;
  const segY = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const env = Math.sin(v * Math.PI);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2 - 1;
      const x = s * (width * 0.5) * env;
      const y = v * length;
      const z = Math.pow(v, 1.8) * 0.28 + Math.abs(s) * 0.04 * env;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildLilyFlower(
  lilyPetalGeo: THREE.BufferGeometry,
  lilyMat: THREE.Material,
  stamenGeo: THREE.BufferGeometry,
  filamentMat: THREE.Material,
  antherGeo: THREE.BufferGeometry,
  antherMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const lily = new THREE.Group();

  // 2 alternating whorls of 3 graceful lance petals (6 total)
  for (let i = 0; i < 6; i++) {
    const isOuter = i >= 3;
    const angle = (i % 3) * ((Math.PI * 2) / 3) + (isOuter ? Math.PI / 3 : 0);
    const yaw = new THREE.Group();
    yaw.rotation.y = angle;

    const petal = new THREE.Mesh(lilyPetalGeo, lilyMat);
    petal.rotation.x = isOuter ? 0.42 : 0.24;
    petal.scale.set(isOuter ? 0.96 : 1.05, isOuter ? 0.94 : 1.0, 1);
    petal.castShadow = true;
    yaw.add(petal);
    lily.add(yaw);
  }

  // 6 slender curved stamens with warm golden-amber anthers
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2 + 0.2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;

    const fil = new THREE.Mesh(stamenGeo, filamentMat);
    fil.rotation.x = 0.28;
    pivot.add(fil);

    const anther = new THREE.Mesh(antherGeo, antherMat);
    anther.position.set(0, 0.56, 0.17);
    anther.rotation.z = Math.PI * 0.5;
    pivot.add(anther);

    lily.add(pivot);
  }

  lily.scale.setScalar(scale);
  return lily;
}

function buildTulipFlower(
  tulipPetalGeo: THREE.BufferGeometry,
  tulipMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const tulip = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const isOuter = i >= 3;
    const angle = (i % 3) * ((Math.PI * 2) / 3) + (isOuter ? Math.PI / 3 : 0);
    const yaw = new THREE.Group();
    yaw.rotation.y = angle;

    const petal = new THREE.Mesh(tulipPetalGeo, tulipMat);
    petal.position.set(0, 0, isOuter ? 0.14 : 0.09);
    petal.rotation.x = isOuter ? 0.16 : 0.04;
    petal.castShadow = true;
    yaw.add(petal);
    tulip.add(yaw);
  }
  tulip.scale.setScalar(scale);
  return tulip;
}

function buildLavenderStarFlower(
  petalGeo: THREE.BufferGeometry,
  petalMat: THREE.Material,
  centerGeo: THREE.BufferGeometry,
  centerMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const flower = new THREE.Group();
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.08;
  flower.add(center);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const yaw = new THREE.Group();
    yaw.rotation.y = angle;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.position.set(0, 0, 0.05);
    p.rotation.x = 0.92 + (i % 2) * 0.12;
    p.scale.set(0.55, 0.52, 0.55);
    yaw.add(p);
    flower.add(yaw);
  }

  flower.scale.setScalar(scale);
  return flower;
}

export interface CreateBouquetOptions {
  redPetalMap: THREE.Texture;
  pinkPetalMap: THREE.Texture;
  lilyPetalMap: THREE.Texture;
  leafMap: THREE.Texture;
}

/**
 * Builds a luxury 3D Couture Floral Bouquet revealed when Saba clicks YES:
 * - Velvet Red Roses
 * - Soft Blush Pink Roses
 * - Creamy White & Blush Stargazer Lilies
 * - Warm Champagne-Peach Tulips
 * - Soft Lavender Star Blossoms & Baby's Breath Sprigs
 * - Emerald foliage wrapped in ivory linen parchment tied with a crimson-gold satin ribbon bow.
 */
export function createCelebrationBouquet({
  redPetalMap,
  pinkPetalMap,
  lilyPetalMap,
  leafMap,
}: CreateBouquetOptions): CelebrationBouquet {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const roses: ProceduralRose[] = [];

  // Shared geometries & materials
  const lilyPetalGeo = createLilyPetalGeometry(0.36, 0.96);
  const tulipPetalGeo = createTulipPetalGeometry(0.36, 0.66);
  const leafGeo = createBouquetLeafGeometry(1.15, 0.44);
  const stamenGeo = new THREE.CylinderGeometry(0.011, 0.014, 0.56, 6);
  stamenGeo.translate(0, 0.28, 0);
  const antherGeo = new THREE.CapsuleGeometry(0.028, 0.06, 4, 8);
  const centerGeo = new THREE.SphereGeometry(0.095, 12, 10);
  const babyBeadGeo = new THREE.SphereGeometry(0.048, 8, 8);

  geometries.push(
    lilyPetalGeo,
    tulipPetalGeo,
    leafGeo,
    stamenGeo,
    antherGeo,
    centerGeo,
    babyBeadGeo,
  );

  const lilyMat = new THREE.MeshPhysicalMaterial({
    map: lilyPetalMap,
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.02,
    sheen: 0.8,
    sheenColor: new THREE.Color(0xffd6e6),
    side: THREE.DoubleSide,
  });

  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0xd9e8be,
    roughness: 0.5,
  });

  const antherMat = new THREE.MeshStandardMaterial({
    color: 0xd47a1f,
    emissive: 0x451f04,
    emissiveIntensity: 0.25,
    roughness: 0.55,
  });

  const tulipGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7b28b,
    emissive: 0x3b1307,
    emissiveIntensity: 0.14,
    roughness: 0.36,
    metalness: 0.04,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xffe6bd),
    side: THREE.DoubleSide,
  });

  const lavenderMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8a4ec,
    emissive: 0x26123b,
    emissiveIntensity: 0.18,
    roughness: 0.48,
    metalness: 0.02,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xf0dcff),
    side: THREE.DoubleSide,
  });

  const goldCenterMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0c975,
    roughness: 0.28,
    metalness: 0.35,
  });

  const babyBreathMat = new THREE.MeshStandardMaterial({
    color: 0xfff8f0,
    emissive: 0x4a392c,
    emissiveIntensity: 0.22,
    roughness: 0.45,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    map: leafMap,
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  const wrapMat = new THREE.MeshPhysicalMaterial({
    color: 0xf6e8d6,
    roughness: 0.72,
    metalness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xfff5e6),
    side: THREE.DoubleSide,
  });

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xa81631,
    roughness: 0.32,
    metalness: 0.12,
    clearcoat: 0.45,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xff8fa3),
  });

  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c27e,
    metalness: 0.92,
    roughness: 0.18,
  });

  materials.push(
    lilyMat,
    filamentMat,
    antherMat,
    tulipGoldMat,
    lavenderMat,
    goldCenterMat,
    babyBreathMat,
    leafMat,
    wrapMat,
    ribbonMat,
    goldTrimMat,
  );

  // 1. Luxury Couture Ivory Linen Bouquet Wrap Cone (LatheGeometry)
  const wrapProfile = [
    new THREE.Vector2(0.18, -1.72),
    new THREE.Vector2(0.24, -1.15),
    new THREE.Vector2(0.46, -0.58),
    new THREE.Vector2(1.08, 0.22),
    new THREE.Vector2(1.36, 0.62),
  ];
  const wrapGeo = new THREE.LatheGeometry(wrapProfile, 32);
  geometries.push(wrapGeo);
  const wrapMesh = new THREE.Mesh(wrapGeo, wrapMat);
  wrapMesh.receiveShadow = true;
  group.add(wrapMesh);

  // Subtle gold rim along upper wrap lip
  const wrapRimGeo = new THREE.TorusGeometry(1.35, 0.018, 10, 48);
  wrapRimGeo.rotateX(Math.PI * 0.5);
  wrapRimGeo.translate(0, 0.61, 0);
  geometries.push(wrapRimGeo);
  const wrapRim = new THREE.Mesh(wrapRimGeo, goldTrimMat);
  group.add(wrapRim);

  // Crimson Satin Waistband + Bow Loops + Ribbon Tails
  const bandGeo = new THREE.TorusGeometry(0.32, 0.055, 12, 32);
  bandGeo.rotateX(Math.PI * 0.5);
  bandGeo.translate(0, -0.88, 0);
  geometries.push(bandGeo);
  const bandMesh = new THREE.Mesh(bandGeo, ribbonMat);
  group.add(bandMesh);

  const bowLoopGeo = new THREE.TorusGeometry(0.18, 0.045, 10, 24);
  geometries.push(bowLoopGeo);
  const bowL = new THREE.Mesh(bowLoopGeo, ribbonMat);
  bowL.position.set(-0.19, -0.86, 0.34);
  bowL.rotation.set(0.2, 0.45, 0.32);
  bowL.scale.set(1.25, 0.72, 0.8);
  group.add(bowL);

  const bowR = new THREE.Mesh(bowLoopGeo, ribbonMat);
  bowR.position.set(0.19, -0.86, 0.34);
  bowR.rotation.set(0.2, -0.45, -0.32);
  bowR.scale.set(1.25, 0.72, 0.8);
  group.add(bowR);

  const bowKnotGeo = new THREE.SphereGeometry(0.085, 12, 12);
  geometries.push(bowKnotGeo);
  const bowKnot = new THREE.Mesh(bowKnotGeo, goldTrimMat);
  bowKnot.position.set(0, -0.86, 0.38);
  group.add(bowKnot);

  // Ribbon tails draped softly down front
  const tailCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, -0.88, 0.36),
    new THREE.Vector3(-0.22, -1.24, 0.42),
    new THREE.Vector3(-0.34, -1.62, 0.35),
  ]);
  const tailCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, -0.88, 0.36),
    new THREE.Vector3(0.22, -1.26, 0.41),
    new THREE.Vector3(0.32, -1.66, 0.34),
  ]);
  const tailGeoL = new THREE.TubeGeometry(tailCurveL, 16, 0.036, 8, false);
  const tailGeoR = new THREE.TubeGeometry(tailCurveR, 16, 0.036, 8, false);
  geometries.push(tailGeoL, tailGeoR);
  group.add(new THREE.Mesh(tailGeoL, ribbonMat));
  group.add(new THREE.Mesh(tailGeoR, ribbonMat));

  // 2. Emerald Foliage Collar Framing the Bouquet Rim
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(0, 0.25, 0.65);
    leaf.rotation.x = 0.72 + (i % 2) * 0.16;
    leaf.scale.setScalar(0.86 + (i % 3) * 0.1);
    pivot.add(leaf);
    group.add(pivot);
  }

  // 3. Three Lush 3D Velvet Red Roses (Heart of the Bouquet — refined 40% smaller botanical scale)
  const redRosePlacements = [
    { pos: [0.0, 0.94, 0.14], rot: [0.22, 0.2, 0.0], scale: 0.43 },
    { pos: [-0.56, 0.78, 0.46], rot: [0.55, -0.45, 0.32], scale: 0.38 },
    { pos: [0.55, 0.76, 0.42], rot: [0.52, 0.52, -0.3], scale: 0.38 },
  ];
  for (const cfg of redRosePlacements) {
    const rose = createProceduralRose({
      petalMap: redPetalMap,
      leafMap,
      tintHex: 0xffffff,
      sheenColorHex: 0xff8fa3,
      withStem: false,
      scale: cfg.scale,
    });
    rose.group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    rose.group.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    group.add(rose.group);
    roses.push(rose);
  }

  // 4. Three Lush 3D Soft Blush Pink Roses (refined 40% smaller botanical scale)
  const pinkRosePlacements = [
    { pos: [-0.46, 0.9, -0.22], rot: [0.26, -0.7, 0.38], scale: 0.4 },
    { pos: [0.48, 0.88, -0.2], rot: [0.24, 0.72, -0.36], scale: 0.4 },
    { pos: [0.03, 0.68, 0.68], rot: [0.72, 0.1, -0.05], scale: 0.37 },
  ];
  for (const cfg of pinkRosePlacements) {
    const rose = createProceduralRose({
      petalMap: pinkPetalMap,
      leafMap,
      tintHex: 0xffffff,
      sheenColorHex: 0xffe4ef,
      withStem: false,
      scale: cfg.scale,
    });
    rose.group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    rose.group.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    group.add(rose.group);
    roses.push(rose);
  }

  // 5. Three Creamy Ivory & Blush Stargazer Lilies
  const lilyPlacements = [
    { pos: [-0.94, 0.92, 0.08], rot: [0.35, -0.65, 0.55], scale: 0.66 },
    { pos: [0.96, 0.9, 0.06], rot: [0.35, 0.68, -0.55], scale: 0.66 },
    { pos: [0.02, 1.16, -0.56], rot: [-0.28, 0.1, 0.0], scale: 0.68 },
  ];
  for (const cfg of lilyPlacements) {
    const lily = buildLilyFlower(
      lilyPetalGeo,
      lilyMat,
      stamenGeo,
      filamentMat,
      antherGeo,
      antherMat,
      cfg.scale,
    );
    lily.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    lily.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    group.add(lily);
  }

  // 6. Two Silky Champagne-Peach Tulips
  const tulipPlacements = [
    { pos: [-0.46, 0.72, 0.72], rot: [0.68, -0.3, 0.28], scale: 0.76 },
    { pos: [0.46, 0.72, 0.72], rot: [0.68, 0.3, -0.28], scale: 0.76 },
  ];
  for (const cfg of tulipPlacements) {
    const tulip = buildTulipFlower(tulipPetalGeo, tulipGoldMat, cfg.scale);
    tulip.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    tulip.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    group.add(tulip);
  }

  // 7. Two Dreamy Lavender Star Blossoms
  const lavenderPlacements = [
    { pos: [-0.82, 0.7, -0.48], rot: [0.22, -0.9, 0.5], scale: 0.92 },
    { pos: [0.84, 0.7, -0.46], rot: [0.22, 0.9, -0.5], scale: 0.92 },
  ];
  for (const cfg of lavenderPlacements) {
    const lav = buildLavenderStarFlower(
      lilyPetalGeo,
      lavenderMat,
      centerGeo,
      goldCenterMat,
      cfg.scale,
    );
    lav.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    lav.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    group.add(lav);
  }

  // 8. Delicate Baby's Breath (Gypsophila) Ivory Sprigs tucking between blooms
  const babySpots: Array<[number, number, number]> = [
    [-0.32, 1.18, 0.28],
    [0.34, 1.16, 0.25],
    [-0.78, 1.05, 0.36],
    [0.78, 1.04, 0.34],
    [0.0, 1.24, -0.18],
    [-0.3, 0.88, 0.82],
    [0.3, 0.88, 0.82],
    [-0.95, 0.72, -0.18],
    [0.95, 0.72, -0.18],
  ];
  for (const [bx, by, bz] of babySpots) {
    for (let k = 0; k < 3; k++) {
      const bead = new THREE.Mesh(babyBeadGeo, babyBreathMat);
      bead.position.set(
        bx + (k - 1) * 0.085,
        by + (k % 2) * 0.065,
        bz + ((k * 2) % 3 - 1) * 0.07,
      );
      bead.scale.setScalar(0.75 + (k % 2) * 0.35);
      group.add(bead);
    }
  }

  // Slight tilt toward viewer so the whole colorful floral crown is showcased
  group.rotation.x = 0.26;

  const update = (elapsed: number, visibility: number) => {
    group.visible = visibility > 0.01;
    if (!group.visible) return;

    group.rotation.y = Math.sin(elapsed * 0.42) * 0.38;
    group.rotation.x = 0.26 + Math.cos(elapsed * 0.35) * 0.05;

    for (let i = 0; i < roses.length; i++) {
      roses[i].setBloom(1.08, elapsed + i * 0.55);
    }
  };

  return {
    group,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      roses.forEach((r) => r.dispose());
    },
  };
}
