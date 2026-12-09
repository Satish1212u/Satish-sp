import * as THREE from 'three';
import { createSculptedPetalGeometry } from './createRose';
import { createHeartShape } from './createHeartAndInfinity';

// Pre-allocated scratch helpers (Zero GC inside render loop)
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export interface FallingPetalsSystem {
  mesh: THREE.InstancedMesh;
  triggerCelebrationBurst: () => void;
  update: (delta: number, elapsed: number, intensity: number) => void;
  dispose: () => void;
}

/**
 * Instanced 3D Falling Rose Petals (420 curved sculpted petals).
 * Smoothly scales visible density between intimate scenes and the euphoric YES petal storm.
 */
export function createFallingPetalsSystem(petalMap: THREE.Texture): FallingPetalsSystem {
  const MAX_COUNT = 420;
  const geo = createSculptedPetalGeometry(0.24, 0.3, 0.16, 0.1);
  const mat = new THREE.MeshPhysicalMaterial({
    map: petalMap,
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.8,
    sheenColor: new THREE.Color(0xffb3c6),
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, MAX_COUNT);
  mesh.frustumCulled = false;

  const palette = [0xc81d3b, 0x9b122b, 0xe87b95, 0xf2b5c4, 0xdf3b5b, 0xf7dfcf];

  const px = new Float32Array(MAX_COUNT);
  const py = new Float32Array(MAX_COUNT);
  const pz = new Float32Array(MAX_COUNT);
  const vx = new Float32Array(MAX_COUNT);
  const vy = new Float32Array(MAX_COUNT);
  const rx = new Float32Array(MAX_COUNT);
  const ry = new Float32Array(MAX_COUNT);
  const rz = new Float32Array(MAX_COUNT);
  const spinX = new Float32Array(MAX_COUNT);
  const spinY = new Float32Array(MAX_COUNT);
  const spinZ = new Float32Array(MAX_COUNT);
  const baseScale = new Float32Array(MAX_COUNT);
  const phase = new Float32Array(MAX_COUNT);

  const resetPetal = (i: number, randomY: boolean) => {
    px[i] = (Math.random() - 0.5) * 18;
    py[i] = randomY ? (Math.random() - 0.5) * 14 : 6.8 + Math.random() * 4.5;
    pz[i] = (Math.random() - 0.5) * 11 - 1.5;
    vx[i] = (Math.random() - 0.5) * 0.45;
    vy[i] = -(0.45 + Math.random() * 0.72);
    rx[i] = Math.random() * Math.PI * 2;
    ry[i] = Math.random() * Math.PI * 2;
    rz[i] = Math.random() * Math.PI * 2;
    spinX[i] = (Math.random() - 0.5) * 1.4;
    spinY[i] = (Math.random() - 0.5) * 1.6;
    spinZ[i] = (Math.random() - 0.5) * 1.2;
    baseScale[i] = 0.65 + Math.random() * 0.7;
    phase[i] = Math.random() * Math.PI * 2;
  };

  for (let i = 0; i < MAX_COUNT; i++) {
    resetPetal(i, true);
    _color.setHex(palette[i % palette.length]);
    mesh.setColorAt(i, _color);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const triggerCelebrationBurst = () => {
    for (let i = 0; i < MAX_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * 6.5;
      px[i] = Math.cos(a) * r;
      py[i] = -3.8 + Math.random() * 9.5;
      pz[i] = Math.sin(a) * r * 0.7 - 1.0;
      vx[i] = Math.cos(a) * (1.2 + Math.random() * 1.8);
      vy[i] = 2.6 + Math.random() * 3.8; // joyful upward sweep before fluttering down
    }
  };

  const update = (delta: number, elapsed: number, intensity: number) => {
    const dt = Math.min(delta, 0.05);
    // intensity 0.35 (calm) -> 1.0 (YES celebration storm of hundreds of petals)
    const activeCount = Math.floor(THREE.MathUtils.clamp(intensity, 0.25, 1) * MAX_COUNT);
    const speedBoost = 0.75 + intensity * 0.65;

    for (let i = 0; i < MAX_COUNT; i++) {
      if (i >= activeCount) {
        _dummy.position.set(0, -100, 0);
        _dummy.scale.setScalar(0.0001);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      // Smoothly settle upward burst velocity back into gentle terminal falling speed
      const terminalVy = -(0.42 + (i % 11) * 0.055) * speedBoost;
      vy[i] = THREE.MathUtils.lerp(vy[i], terminalVy, dt * 1.35);
      vx[i] = THREE.MathUtils.lerp(vx[i], Math.sin(elapsed * 0.7 + phase[i]) * 0.55, dt * 1.1);

      px[i] += vx[i] * dt;
      py[i] += vy[i] * dt;
      pz[i] += Math.cos(elapsed * 0.55 + phase[i]) * 0.18 * dt;

      rx[i] += spinX[i] * dt;
      ry[i] += spinY[i] * dt;
      rz[i] += spinZ[i] * dt;

      if (py[i] < -6.8) {
        resetPetal(i, false);
      }

      _dummy.position.set(px[i], py[i], pz[i]);
      _dummy.rotation.set(rx[i], ry[i], rz[i]);
      _dummy.scale.setScalar(baseScale[i]);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    mesh,
    triggerCelebrationBurst,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export interface FloatingHeartsSystem {
  mesh: THREE.InstancedMesh;
  update: (delta: number, elapsed: number, intensity: number) => void;
  dispose: () => void;
}

/**
 * Instanced miniature beveled 3D Hearts drifting upward softly in background bokeh depth.
 */
export function createFloatingHeartsSystem(): FloatingHeartsSystem {
  const COUNT = 56;
  const shape = createHeartShape(0.14);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    curveSegments: 16,
  });
  geo.center();

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0x450b1a,
    emissiveIntensity: 0.35,
    roughness: 0.26,
    metalness: 0.25,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.82,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
  mesh.frustumCulled = false;

  const palette = [0xf3b8c5, 0xdfb977, 0xd42d4c, 0xf9e5d8, 0xe87b95];
  const px = new Float32Array(COUNT);
  const py = new Float32Array(COUNT);
  const pz = new Float32Array(COUNT);
  const speed = new Float32Array(COUNT);
  const phase = new Float32Array(COUNT);
  const scale = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    px[i] = (Math.random() - 0.5) * 16;
    py[i] = (Math.random() - 0.5) * 12;
    pz[i] = -3.2 - Math.random() * 6.5;
    speed[i] = 0.22 + Math.random() * 0.35;
    phase[i] = Math.random() * Math.PI * 2;
    scale[i] = 0.55 + Math.random() * 0.85;
    _color.setHex(palette[i % palette.length]);
    mesh.setColorAt(i, _color);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const update = (delta: number, elapsed: number, intensity: number) => {
    const dt = Math.min(delta, 0.05);
    mat.opacity = 0.52 + intensity * 0.36;

    for (let i = 0; i < COUNT; i++) {
      py[i] += speed[i] * (0.7 + intensity * 0.8) * dt;
      if (py[i] > 6.8) {
        py[i] = -6.8;
        px[i] = (Math.random() - 0.5) * 16;
      }
      const xSway = px[i] + Math.sin(elapsed * 0.65 + phase[i]) * 0.42;
      _dummy.position.set(xSway, py[i], pz[i]);
      _dummy.rotation.set(
        Math.sin(elapsed * 0.5 + phase[i]) * 0.2,
        elapsed * 0.65 + phase[i],
        Math.cos(elapsed * 0.4 + phase[i]) * 0.15,
      );
      _dummy.scale.setScalar(scale[i] * (0.85 + intensity * 0.3));
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    mesh,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

interface FireworkBurst {
  active: boolean;
  age: number;
  lifetime: number;
  startIndex: number;
  count: number;
}

export interface HeartFireworksSystem {
  points: THREE.Points;
  launchBurst: (originX?: number, originY?: number, originZ?: number) => void;
  update: (delta: number, elapsed: number, active: boolean) => void;
  dispose: () => void;
}

/**
 * Celebratory 3D Heart-Shaped Fireworks System.
 * Launches glowing bursts that blossom into crisp 3D heart constellations in crimson, rose, ivory & gold.
 */
export function createHeartFireworksSystem(
  sparkleMap: THREE.Texture,
  onBurstSound?: () => void,
): HeartFireworksSystem {
  const MAX_BURSTS = 8;
  const PARTICLES_PER_BURST = 132;
  const TOTAL = MAX_BURSTS * PARTICLES_PER_BURST;

  const positions = new Float32Array(TOTAL * 3);
  const colors = new Float32Array(TOTAL * 3);
  const velX = new Float32Array(TOTAL);
  const velY = new Float32Array(TOTAL);
  const velZ = new Float32Array(TOTAL);
  const baseR = new Float32Array(TOTAL);
  const baseG = new Float32Array(TOTAL);
  const baseB = new Float32Array(TOTAL);

  // Park particles out of view initially
  for (let i = 0; i < TOTAL; i++) {
    positions[i * 3 + 1] = -999;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    map: sparkleMap,
    size: 0.34,
    vertexColors: true,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  const bursts: FireworkBurst[] = [];
  for (let b = 0; b < MAX_BURSTS; b++) {
    bursts.push({
      active: false,
      age: 0,
      lifetime: 2.8,
      startIndex: b * PARTICLES_PER_BURST,
      count: PARTICLES_PER_BURST,
    });
  }

  const burstPalettes = [
    [0xff2a55, 0xff8fab, 0xffe4b5], // crimson + rose + gold
    [0xdfb977, 0xfff1d6, 0xf38ca2], // champagne gold + ivory + blush
    [0xe6194b, 0xffb3c6, 0xffffff], // ruby + petal pink + pearl
  ];

  let nextBurstSlot = 0;
  let autoTimer = 0.2;

  const launchBurst = (originX?: number, originY?: number, originZ?: number) => {
    const slot = bursts[nextBurstSlot];
    nextBurstSlot = (nextBurstSlot + 1) % MAX_BURSTS;

    const cx = originX ?? (Math.random() - 0.5) * 9.5;
    const cy = originY ?? 0.6 + Math.random() * 3.6;
    const cz = originZ ?? -2.2 - Math.random() * 3.8;
    const scale = 0.14 + Math.random() * 0.075;
    const tiltY = (Math.random() - 0.5) * 0.55;
    const cosTilt = Math.cos(tiltY);
    const sinTilt = Math.sin(tiltY);

    const palette = burstPalettes[Math.floor(Math.random() * burstPalettes.length)];

    slot.active = true;
    slot.age = 0;
    slot.lifetime = 2.4 + Math.random() * 0.85;

    for (let i = 0; i < slot.count; i++) {
      const idx = slot.startIndex + i;
      const isOuterRing = i < 96;
      const t = (i / (isOuterRing ? 96 : slot.count - 96)) * Math.PI * 2;
      const ringScale = isOuterRing ? 1.0 : 0.56 + Math.random() * 0.25;

      // Exact heart parametric velocity silhouette
      const hx = 16 * Math.pow(Math.sin(t), 3) * scale * ringScale;
      const hy =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
        scale *
        ringScale;
      const hz = (Math.random() - 0.5) * 0.32;

      // Rotate slightly around Y for authentic 3D depth
      const rx = hx * cosTilt - hz * sinTilt;
      const rz = hx * sinTilt + hz * cosTilt;

      positions[idx * 3] = cx;
      positions[idx * 3 + 1] = cy;
      positions[idx * 3 + 2] = cz;

      velX[idx] = rx * 1.45;
      velY[idx] = hy * 1.45 + 0.45;
      velZ[idx] = rz * 1.45;

      const hex = palette[i % palette.length];
      _color.setHex(hex);
      baseR[idx] = _color.r;
      baseG[idx] = _color.g;
      baseB[idx] = _color.b;
      colors[idx * 3] = _color.r;
      colors[idx * 3 + 1] = _color.g;
      colors[idx * 3 + 2] = _color.b;
    }

    onBurstSound?.();
  };

  const update = (delta: number, elapsed: number, active: boolean) => {
    const dt = Math.min(delta, 0.05);

    if (active) {
      autoTimer -= dt;
      if (autoTimer <= 0) {
        launchBurst();
        autoTimer = 0.72 + Math.random() * 0.65;
      }
    }

    let anyActive = false;

    for (let b = 0; b < MAX_BURSTS; b++) {
      const burst = bursts[b];
      if (!burst.active) continue;
      anyActive = true;

      burst.age += dt;
      const progress = burst.age / burst.lifetime;

      if (progress >= 1) {
        burst.active = false;
        for (let i = 0; i < burst.count; i++) {
          const idx = burst.startIndex + i;
          positions[idx * 3 + 1] = -999;
        }
        continue;
      }

      const drag = Math.pow(0.24, dt);
      const fade = Math.pow(1 - progress, 1.45);

      for (let i = 0; i < burst.count; i++) {
        const idx = burst.startIndex + i;
        velX[idx] *= drag;
        velY[idx] = velY[idx] * drag - 0.58 * dt; // soft romantic gravity arc
        velZ[idx] *= drag;

        positions[idx * 3] += velX[idx] * dt;
        positions[idx * 3 + 1] += velY[idx] * dt;
        positions[idx * 3 + 2] += velZ[idx] * dt;

        // Subtle diamond twinkle near fade-out
        const twinkle =
          progress > 0.35 ? 0.68 + 0.32 * Math.sin(elapsed * 18 + idx * 1.7) : 1.0;
        const lum = fade * twinkle;
        colors[idx * 3] = baseR[idx] * lum;
        colors[idx * 3 + 1] = baseG[idx] * lum;
        colors[idx * 3 + 2] = baseB[idx] * lum;
      }
    }

    if (anyActive || active) {
      (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    }
  };

  return {
    points,
    launchBurst,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
