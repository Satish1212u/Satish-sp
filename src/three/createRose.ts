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
 * Generates a realistic botanical rose petal BufferGeometry with:
 * - Narrow clawed base (unguiculate attachment) widening into a lush heart-rounded lamina
 * - Deep concave cupping around the bud heart
 * - Authentic hybrid-tea rose "pointy-roll" reflexed outer upper corners & graceful lip recurve
 * - Delicate radial veining fluting and organic edge undulation
 */
export function createSculptedPetalGeometry(
  width = 0.56,
  height = 0.72,
  curl = 0.34,
  cup = 0.24,
  pointRoll = 0.14,
): THREE.BufferGeometry {
  const segX = 14;
  const segY = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 = base, 1 = tip

    // Botanical rose petal outline: narrow claw at v=0..0.18, swelling into a plush rounded obovate/heart blade at v=0.55..0.88
    const baseTaper = Math.pow(Math.sin(Math.min(1, v * 1.06) * Math.PI * 0.5), 0.78);
    const upperRound = Math.pow(Math.sin(Math.pow(v, 0.58) * Math.PI), 0.72);
    const widthEnvelope = 0.14 + 0.94 * baseTaper * upperRound;

    // Soft rose-tip contour: subtle central velvety apex with gentle flanking curves
    const tipContour = v > 0.78 ? Math.pow((v - 0.78) / 0.22, 1.8) : 0;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX; // 0..1 across width
      const s = u * 2 - 1; // -1..1
      const absS = Math.abs(s);

      // Slight flaring at the upper lobes for natural heart-shaped silhouette
      const lobeFlare = 1 + Math.sin(v * Math.PI) * (1 - absS * 0.2) * 0.08;
      const x = s * (width * 0.5) * widthEnvelope * lobeFlare;

      // Subtle central pointed-heart dip/apex at upper margin
      const upperDip = tipContour * (0.032 * Math.cos(s * Math.PI) - 0.018 * (1 - absS));
      const y = v * height - upperDip;

      // 1. Inward botanical cupping: edges wrap smoothly around the rose center (-s*s)
      const verticalCupProfile = Math.sin(Math.pow(v, 0.85) * Math.PI * 0.92);
      const cupZ = -s * s * verticalCupProfile * cup;

      // 2. Belly fullness: gentle convex belly in lower-mid section
      const bellyZ = Math.sin(v * Math.PI) * (1 - s * s) * (cup * 0.32);

      // 3. Classic rose recurve lip: upper rim rolls gracefully outward (+Z)
      const lipProgress = Math.max(0, (v - 0.48) / 0.52);
      const lipCurl = Math.pow(lipProgress, 2.05) * curl;

      // 4. Authentic rose "pointy-roll" corners: left/right upper shoulders curl back more strongly than center
      const cornerRoll =
        Math.pow(lipProgress, 1.75) * Math.pow(absS, 1.6) * pointRoll;

      // 5. Delicate organic edge ruffle + micro radial vein fluting
      const edgeRuffle =
        Math.sin(s * Math.PI * 3.0) * Math.pow(v, 2.3) * 0.014 +
        Math.cos(s * Math.PI * 5.0) * Math.pow(v, 3.0) * 0.005;

      const z = cupZ + bellyZ + lipCurl + cornerRoll + edgeRuffle;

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

function createLeafGeometry(length = 0.68, width = 0.34): THREE.BufferGeometry {
  const segX = 8;
  const segY = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    // Ovate pointed botanical rose leaflet silhouette with subtle serrated margin wave
    const serration = 1 + Math.sin(v * Math.PI * 10) * 0.035 * Math.sin(v * Math.PI);
    const envelope = Math.sin(Math.pow(v, 0.78) * Math.PI) * Math.pow(1 - v * 0.14, 0.65) * serration;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2 - 1;
      const x = s * (width * 0.5) * envelope;
      const y = v * length;
      // Natural downward arch + crisp botanical midrib V-fold
      const z = -Math.pow(v, 1.85) * 0.16 + Math.abs(s) * 0.055 * envelope;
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
 * Builds a high-craft botanical 3D Hybrid Tea Rose with 36 sculpted spiral petals
 * across 4 graduated layers (tightly scrolled bud heart -> cupped mid-whorls -> reflexed outer guard petals),
 * tapered calyx sepals, receptacle, slender curved stem, thorns, and serrated compound leaves.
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

  // 4 realistic botanical petal archetypes from tightly rolled center scroll to plush outer guard petals
  const heartScrollGeo = createSculptedPetalGeometry(0.32, 0.54, 0.06, 0.24, 0.03);
  const innerPetalGeo = createSculptedPetalGeometry(0.46, 0.64, 0.16, 0.25, 0.09);
  const midPetalGeo = createSculptedPetalGeometry(0.62, 0.76, 0.30, 0.24, 0.16);
  const outerPetalGeo = createSculptedPetalGeometry(0.78, 0.84, 0.44, 0.20, 0.22);
  geometries.push(heartScrollGeo, innerPetalGeo, midPetalGeo, outerPetalGeo);

  const tintColor = new THREE.Color(tintHex);
  const sheenColor = new THREE.Color(sheenColorHex);

  // Progressive velvet shading: deeper shadowed core transitioning to luminous lit outer petals
  const coreMat = new THREE.MeshPhysicalMaterial({
    map: petalMap,
    color: tintColor.clone().multiplyScalar(0.76),
    roughness: 0.72,
    metalness: 0.01,
    sheen: 1.0,
    sheenRoughness: 0.54,
    sheenColor,
    side: THREE.DoubleSide,
  });

  const innerMat = new THREE.MeshPhysicalMaterial({
    map: petalMap,
    color: tintColor.clone().multiplyScalar(0.9),
    roughness: 0.62,
    metalness: 0.01,
    sheen: 0.96,
    sheenRoughness: 0.48,
    sheenColor,
    side: THREE.DoubleSide,
  });

  const outerMat = new THREE.MeshPhysicalMaterial({
    map: petalMap,
    color: tintColor,
    roughness: 0.52,
    metalness: 0.02,
    clearcoat: 0.08,
    clearcoatRoughness: 0.42,
    sheen: 0.92,
    sheenRoughness: 0.42,
    sheenColor: sheenColor.clone().lerp(new THREE.Color(0xffffff), 0.22),
    side: THREE.DoubleSide,
  });

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x1c3d26,
    roughness: 0.48,
    metalness: 0.05,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    map: leafMap,
    color: 0xffffff,
    roughness: 0.38,
    metalness: 0.07,
    side: THREE.DoubleSide,
  });

  const goldDewMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7e3be,
    roughness: 0.12,
    metalness: 0.88,
    clearcoat: 1.0,
  });

  materials.push(coreMat, innerMat, outerMat, stemMat, leafMat, goldDewMat);

  // Flower head group positioned at top of stem or origin
  const bloomHead = new THREE.Group();
  bloomHead.position.set(0, withStem ? 0.48 : 0, 0);
  group.add(bloomHead);

  // Tapered teardrop spiral bud heart (replaces blobby sphere with true conical rose center)
  const budProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.085, 0.07),
    new THREE.Vector2(0.105, 0.18),
    new THREE.Vector2(0.075, 0.30),
    new THREE.Vector2(0.025, 0.38),
    new THREE.Vector2(0.0, 0.41),
  ];
  const coreGeo = new THREE.LatheGeometry(budProfile, 16);
  geometries.push(coreGeo);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  bloomHead.add(coreMesh);

  // 36 Botanical Petals arranged in golden-angle phyllotaxis with dedicated yaw & tilt pivots
  const GOLDEN_ANGLE = 2.399963229728653; // ~137.508 deg
  const totalPetals = 36;

  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1); // 0 = innermost heart scroll, 1 = outermost guard petal
    const angle = i * GOLDEN_ANGLE;
    const radius = 0.045 + Math.pow(t, 1.18) * 0.28;
    // Slight domed elevation at center tapering gently down at the outer calyx ring
    const yOffset = (1 - t) * 0.055 - Math.pow(t, 1.6) * 0.1;

    const yawPivot = new THREE.Group();
    yawPivot.rotation.y = angle;
    yawPivot.position.set(
      Math.sin(angle) * radius,
      yOffset,
      Math.cos(angle) * radius,
    );

    const tiltPivot = new THREE.Group();
    yawPivot.add(tiltPivot);

    let geo = midPetalGeo;
    let mat = outerMat;
    let layerIndex = 2;

    if (i < 6) {
      geo = heartScrollGeo;
      mat = coreMat;
      layerIndex = 0;
    } else if (i < 14) {
      geo = innerPetalGeo;
      mat = innerMat;
      layerIndex = 1;
    } else if (i < 24) {
      geo = midPetalGeo;
      mat = innerMat;
      layerIndex = 2;
    } else {
      geo = outerPetalGeo;
      mat = outerMat;
      layerIndex = 3;
    }

    const petalMesh = new THREE.Mesh(geo, mat);
    petalMesh.castShadow = true;
    petalMesh.receiveShadow = true;

    // Organic per-petal scale & slight asymmetric cant so the rose looks alive, never geometric
    const petalScale = 0.62 + Math.pow(t, 0.88) * 0.48;
    const heightVar = 0.94 + ((i * 7) % 5) * 0.025;
    petalMesh.scale.set(petalScale, petalScale * heightVar, petalScale);
    petalMesh.rotation.z = (i % 2 === 0 ? 1 : -1) * (0.04 + t * 0.035);
    // Subtle spiral wrap twist on inner petals
    if (i < 12) {
      petalMesh.rotation.y = 0.16 * (1 - i / 12);
    }

    tiltPivot.add(petalMesh);
    bloomHead.add(yawPivot);

    // Tightly furled high-center bud vs natural wide-opening English garden rose
    const closedTilt = 0.04 + Math.pow(t, 1.15) * 0.26;
    const openTilt = 0.14 + Math.pow(t, 0.92) * 1.12;

    petals.push({
      pivot: tiltPivot,
      closedTilt,
      openTilt,
      layerIndex,
      phase: i * 0.37,
    });
  }

  // Sculpted Botanical Receptacle (Lathe vase cup cradling base of rose)
  const receptacleProfile = [
    new THREE.Vector2(0.032, -0.30),
    new THREE.Vector2(0.055, -0.22),
    new THREE.Vector2(0.145, -0.13),
    new THREE.Vector2(0.175, -0.05),
    new THREE.Vector2(0.12, 0.0),
  ];
  const receptacleGeo = new THREE.LatheGeometry(receptacleProfile, 16);
  geometries.push(receptacleGeo);
  const receptacle = new THREE.Mesh(receptacleGeo, stemMat);
  bloomHead.add(receptacle);

  // 5 Slender Reflexed Calyx Sepals curling gracefully beneath the outer petals
  const sepalGeo = createLeafGeometry(0.42, 0.13);
  geometries.push(sepalGeo);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2 + 0.32;
    const sepalPivot = new THREE.Group();
    sepalPivot.rotation.y = a;
    sepalPivot.position.set(Math.sin(a) * 0.12, -0.11, Math.cos(a) * 0.12);
    const sepal = new THREE.Mesh(sepalGeo, leafMat);
    sepal.rotation.x = 1.56 + (s % 2) * 0.12;
    sepalPivot.add(sepal);
    bloomHead.add(sepalPivot);
  }

  // Subtle crystalline golden dewdrop resting near an outer petal edge
  const dewGeo = new THREE.SphereGeometry(0.018, 10, 10);
  geometries.push(dewGeo);
  const dewMesh = new THREE.Mesh(dewGeo, goldDewMat);
  dewMesh.position.set(0.28, 0.31, 0.22);
  bloomHead.add(dewMesh);

  if (withStem) {
    // Graceful slender S-curved stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0),
      new THREE.Vector3(0.05, -0.42, 0.03),
      new THREE.Vector3(-0.06, -1.25, -0.03),
      new THREE.Vector3(0.02, -2.15, 0.02),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 24, 0.036, 10, false);
    geometries.push(stemGeo);
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.castShadow = true;
    group.add(stemMesh);

    // Delicate curved rose thorns
    const thornGeo = new THREE.ConeGeometry(0.02, 0.075, 6);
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
      thorn.rotation.z = -1.28;
      group.add(thorn);
    }

    // Two sculpted serrated compound botanical leaves along the stem
    const leafGeo = createLeafGeometry(0.68, 0.34);
    geometries.push(leafGeo);

    const leafMounts = [
      { t: 0.38, yaw: 0.65, pitch: 1.05, scale: 0.94 },
      { t: 0.62, yaw: -2.25, pitch: 1.15, scale: 0.86 },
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
      sideLeafL.position.set(-0.09, -0.04, 0.13);
      sideLeafL.rotation.set(lm.pitch + 0.12, -0.55, 0.15);
      sideLeafL.scale.setScalar(lm.scale * 0.62);
      leafGroup.add(sideLeafL);

      const sideLeafR = new THREE.Mesh(leafGeo, leafMat);
      sideLeafR.position.set(0.09, -0.04, 0.13);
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
      // Subtle organic breathing ripple across petal whorls
      const breathe = Math.sin(elapsed * 1.1 + p.phase) * 0.018;
      // Inner petals open slightly slower than outer guard petals for natural blooming progression
      const layerProgress = THREE.MathUtils.clamp(clamped * (0.78 + p.layerIndex * 0.12), 0, 1.12);
      const targetTilt = THREE.MathUtils.lerp(p.closedTilt, p.openTilt, layerProgress) + breathe;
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
