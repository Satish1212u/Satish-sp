import * as THREE from 'three';

export interface RosePetalRef {
  pivot: THREE.Group;
  closedTilt: number;
  openTilt: number;
  layerIndex: number;
  phase: number;
}

export interface ProceduralRose {
  group: THREE.Group;
  petals: RosePetalRef[];
  setBloom: (bloom: number, elapsed: number) => void;
  dispose: () => void;
}

/**
 * Generates a realistic sculpted rose petal BufferGeometry with cupped belly,
 * organic heart-notched upper margin, and graceful outward lip curl.
 */
export function createSculptedPetalGeometry(
  width = 0.56,
  height = 0.72,
  curl = 0.34,
  cup = 0.24,
): THREE.BufferGeometry {
  const segX = 10;
  const segY = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 = base, 1 = tip
    // Tapered organic teardrop-heart silhouette
    const widthEnvelope =
      Math.sin(Math.pow(v, 0.62) * Math.PI * 0.94) * (0.28 + 0.85 * Math.sin(v * Math.PI * 0.78));
    // Gentle center cleft at the upper edge of the petal
    const tipNotch = v > 0.72 ? Math.pow((v - 0.72) / 0.28, 2) * 0.055 : 0;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX; // 0..1 across width
      const s = u * 2 - 1; // -1..1

      const x = s * (width * 0.5) * widthEnvelope;
      const centerDip = Math.cos(s * Math.PI * 0.5);
      const y = v * height - tipNotch * centerDip;

      // Botanical rose curvature: side edges wrap inward around the bud (-s*s*cup) while the upper lip rolls gracefully outward (+lipCurl)
      const cupZ = -s * s * Math.sin(v * Math.PI) * cup;
      const lipCurl = Math.pow(Math.max(0, v - 0.5) / 0.5, 2.1) * curl;
      const edgeRuffle = Math.sin(s * Math.PI * 2.5) * Math.pow(v, 2.4) * 0.018;
      const z = cupZ + lipCurl + edgeRuffle;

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

function createLeafGeometry(length = 0.72, width = 0.36): THREE.BufferGeometry {
  const segX = 6;
  const segY = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const envelope = Math.sin(v * Math.PI) * Math.pow(1 - v * 0.18, 0.7);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2 - 1;
      const x = s * (width * 0.5) * envelope;
      const y = v * length;
      // Natural arch & subtle V-fold along midrib
      const z = -Math.pow(v, 1.8) * 0.18 + Math.abs(s) * 0.05 * envelope;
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

export interface CreateRoseOptions {
  petalMap: THREE.Texture;
  leafMap: THREE.Texture;
  tintHex?: number;
  sheenColorHex?: number;
  withStem?: boolean;
  scale?: number;
}

/**
 * Builds a composite, botanical 3D Rose with golden-angle spiral petals,
 * calyx sepals, receptacle, curved stem, thorns, and sculpted leaves.
 */
export function createProceduralRose({
  petalMap,
  leafMap,
  tintHex = 0xffffff,
  sheenColorHex = 0xffa6bc,
  withStem = true,
  scale = 1,
}: CreateRoseOptions): ProceduralRose {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const petals: RosePetalRef[] = [];

  const innerPetalGeo = createSculptedPetalGeometry(0.46, 0.64, 0.18, 0.2);
  const midPetalGeo = createSculptedPetalGeometry(0.64, 0.78, 0.34, 0.22);
  const outerPetalGeo = createSculptedPetalGeometry(0.82, 0.9, 0.48, 0.2);
  geometries.push(innerPetalGeo, midPetalGeo, outerPetalGeo);

  const tintColor = new THREE.Color(tintHex);
  const sheenColor = new THREE.Color(sheenColorHex);

  const innerMat = new THREE.MeshPhysicalMaterial({
    map: petalMap,
    color: tintColor.clone().multiplyScalar(0.88),
    roughness: 0.64,
    metalness: 0.02,
    sheen: 0.92,
    sheenRoughness: 0.5,
    sheenColor,
    side: THREE.DoubleSide,
  });

  const outerMat = new THREE.MeshPhysicalMaterial({
    map: petalMap,
    color: tintColor,
    roughness: 0.56,
    metalness: 0.02,
    sheen: 0.88,
    sheenRoughness: 0.44,
    sheenColor: sheenColor.clone().lerp(new THREE.Color(0xffffff), 0.2),
    side: THREE.DoubleSide,
  });

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x1e3f28,
    roughness: 0.46,
    metalness: 0.06,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    map: leafMap,
    color: 0xffffff,
    roughness: 0.38,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const goldDewMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7dfb1,
    roughness: 0.14,
    metalness: 0.92,
    clearcoat: 1.0,
  });

  materials.push(innerMat, outerMat, stemMat, leafMat, goldDewMat);

  // Flower head group positioned at top of stem or origin
  const bloomHead = new THREE.Group();
  bloomHead.position.set(0, withStem ? 0.55 : 0, 0);
  group.add(bloomHead);

  // Inner velvet spiral bud core (prevents hollow center)
  const coreGeo = new THREE.SphereGeometry(0.14, 14, 12);
  coreGeo.scale(1, 1.35, 1);
  coreGeo.translate(0, 0.16, 0);
  geometries.push(coreGeo);
  const coreMesh = new THREE.Mesh(coreGeo, innerMat);
  coreMesh.castShadow = true;
  bloomHead.add(coreMesh);

  // 28 Petals arranged in golden-angle phyllotaxis with dedicated yaw & tilt pivots
  const GOLDEN_ANGLE = 2.399963229728653; // ~137.508 deg
  const totalPetals = 28;

  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1); // 0 = innermost, 1 = outermost
    const angle = i * GOLDEN_ANGLE;
    const radius = 0.06 + Math.pow(t, 1.1) * 0.32;
    const yOffset = -t * 0.08;

    // Outer yaw pivot positions and aims petal radially outward
    const yawPivot = new THREE.Group();
    yawPivot.rotation.y = angle;
    yawPivot.position.set(
      Math.sin(angle) * radius,
      yOffset,
      Math.cos(angle) * radius,
    );

    // Dedicated child tilt pivot rotates cleanly outward around local X without gimbal conflict
    const tiltPivot = new THREE.Group();
    yawPivot.add(tiltPivot);

    let geo = midPetalGeo;
    let mat = outerMat;
    let layerIndex = 1;
    if (i < 7) {
      geo = innerPetalGeo;
      mat = innerMat;
      layerIndex = 0;
    } else if (i >= 17) {
      geo = outerPetalGeo;
      mat = outerMat;
      layerIndex = 2;
    }

    const petalMesh = new THREE.Mesh(geo, mat);
    petalMesh.castShadow = true;
    petalMesh.receiveShadow = true;
    const petalScale = 0.66 + t * 0.52;
    petalMesh.scale.set(petalScale, petalScale * (0.95 + (i % 3) * 0.04), petalScale);
    petalMesh.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.045;

    tiltPivot.add(petalMesh);
    bloomHead.add(yawPivot);

    // Closed bud angle vs lush, wide-open full rose bloom
    const closedTilt = 0.08 + t * 0.26;
    const openTilt = 0.26 + Math.pow(t, 0.85) * 1.16;

    petals.push({
      pivot: tiltPivot,
      closedTilt,
      openTilt,
      layerIndex,
      phase: i * 0.41,
    });
  }

  // Receptacle & 5 Sculpted Calyx Sepals cradling base of rose
  const receptacleGeo = new THREE.SphereGeometry(0.21, 16, 12);
  receptacleGeo.scale(1, 0.72, 1);
  geometries.push(receptacleGeo);
  const receptacle = new THREE.Mesh(receptacleGeo, stemMat);
  receptacle.position.y = -0.14;
  bloomHead.add(receptacle);

  const sepalGeo = createLeafGeometry(0.46, 0.16);
  geometries.push(sepalGeo);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2 + 0.3;
    const sepalPivot = new THREE.Group();
    sepalPivot.rotation.y = a;
    sepalPivot.position.set(Math.sin(a) * 0.13, -0.14, Math.cos(a) * 0.13);
    const sepal = new THREE.Mesh(sepalGeo, leafMat);
    sepal.rotation.x = 1.42;
    sepalPivot.add(sepal);
    bloomHead.add(sepalPivot);
  }

  // Subtle golden dewdrop accent resting on an outer petal
  const dewGeo = new THREE.SphereGeometry(0.022, 10, 10);
  geometries.push(dewGeo);
  const dewMesh = new THREE.Mesh(dewGeo, goldDewMat);
  dewMesh.position.set(0.32, 0.34, 0.24);
  bloomHead.add(dewMesh);

  if (withStem) {
    // Graceful organic S-curved stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(0.06, -0.35, 0.04),
      new THREE.Vector3(-0.07, -1.25, -0.04),
      new THREE.Vector3(0.02, -2.25, 0.02),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 24, 0.044, 10, false);
    geometries.push(stemGeo);
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.castShadow = true;
    group.add(stemMesh);

    // Delicate rose thorns
    const thornGeo = new THREE.ConeGeometry(0.026, 0.09, 6);
    geometries.push(thornGeo);
    const thornConfigs = [
      { t: 0.28, rotY: 0.8 },
      { t: 0.56, rotY: 3.1 },
      { t: 0.78, rotY: 5.0 },
    ];
    for (const tc of thornConfigs) {
      const pt = stemCurve.getPoint(tc.t);
      const thorn = new THREE.Mesh(thornGeo, stemMat);
      thorn.position.copy(pt);
      thorn.rotation.y = tc.rotY;
      thorn.rotation.z = -1.25;
      group.add(thorn);
    }

    // Two sculpted compound botanical leaves along the stem
    const leafGeo = createLeafGeometry(0.76, 0.38);
    geometries.push(leafGeo);

    const leafMounts = [
      { t: 0.38, yaw: 0.65, pitch: 1.05, scale: 1.0 },
      { t: 0.62, yaw: -2.25, pitch: 1.15, scale: 0.92 },
    ];

    for (const lm of leafMounts) {
      const pt = stemCurve.getPoint(lm.t);
      const leafGroup = new THREE.Group();
      leafGroup.position.copy(pt);
      leafGroup.rotation.y = lm.yaw;

      const mainLeaf = new THREE.Mesh(leafGeo, leafMat);
      mainLeaf.rotation.x = lm.pitch;
      mainLeaf.scale.setScalar(lm.scale);
      mainLeaf.castShadow = true;
      leafGroup.add(mainLeaf);

      const sideLeafL = new THREE.Mesh(leafGeo, leafMat);
      sideLeafL.position.set(-0.1, -0.04, 0.14);
      sideLeafL.rotation.set(lm.pitch + 0.12, -0.55, 0.15);
      sideLeafL.scale.setScalar(lm.scale * 0.62);
      leafGroup.add(sideLeafL);

      const sideLeafR = new THREE.Mesh(leafGeo, leafMat);
      sideLeafR.position.set(0.1, -0.04, 0.14);
      sideLeafR.rotation.set(lm.pitch + 0.12, 0.55, -0.15);
      sideLeafR.scale.setScalar(lm.scale * 0.62);
      leafGroup.add(sideLeafR);

      group.add(leafGroup);
    }
  }

  group.scale.setScalar(scale);

  const setBloom = (bloom: number, elapsed: number) => {
    const clamped = THREE.MathUtils.clamp(bloom, 0, 1.15);
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      // Subtle organic breathing ripple across layers
      const breathe = Math.sin(elapsed * 1.15 + p.phase) * 0.022;
      const targetTilt = THREE.MathUtils.lerp(p.closedTilt, p.openTilt, clamped) + breathe;
      p.pivot.rotation.x = targetTilt;
    }
  };

  setBloom(0.85, 0);

  return {
    group,
    petals,
    setBloom,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
