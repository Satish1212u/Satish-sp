import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { createProceduralTextures } from './proceduralTextures';
import { createProceduralRose } from './createRose';
import { createHeroHeartBouquet, createInfinitySculpture } from './createHeartAndInfinity';
import { createCelebrationBouquet } from './createCelebrationBouquet';
import { createPolaroidMemoriesSystem } from './createPolaroidMemories';
import { createSanctuaryGardenSystem } from './createButterflies';
import {
  createFallingPetalsSystem,
  createFloatingHeartsSystem,
  createHeartFireworksSystem,
} from './particlesAndFireworks';

export type ProposalStage =
  | 'envelope'
  | 'letter'
  | 'proposal'
  | 'think_again'
  | 'let_me_think'
  | 'celebration_yes'
  | 'friendship';

export type SanctuaryPhase = 'closed' | 'opening' | 'showcase' | 'ending';

interface RomanticSceneCanvasProps {
  stage: ProposalStage;
  sanctuaryPhase?: SanctuaryPhase;
  showPolaroids?: boolean;
  onFireworkPop?: () => void;
  fireworkTrigger?: number;
  fireworkCoords?: { x: number; y: number; seq: number } | null;
}

// Pre-allocated camera target scratch
const _lookAt = new THREE.Vector3(0, 0, 0);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function RomanticSceneCanvas({
  stage,
  sanctuaryPhase = 'closed',
  showPolaroids = true,
  onFireworkPop,
  fireworkTrigger = 0,
  fireworkCoords = null,
}: RomanticSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<ProposalStage>(stage);
  const sanctuaryPhaseRef = useRef<SanctuaryPhase>(sanctuaryPhase);
  const polaroidFadeRef = useRef({ opacity: showPolaroids ? 1 : 0 });
  const onFireworkPopRef = useRef(onFireworkPop);
  const launchBurstFnRef = useRef<((x?: number, y?: number, z?: number) => void) | null>(null);
  const triggerPetalBurstRef = useRef<(() => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Scene choreography targets animated smoothly via GSAP & exponential damping
  const choreoRef = useRef({
    camX: 0,
    camY: 0.4,
    camZ: 7.4,
    lookY: 0.1,
    roseScale: 0.001,
    roseX: 0,
    roseY: -0.6,
    roseZ: -1.4,
    roseBloom: 0.25,
    heartScale: 0.001,
    heartY: 0.55,
    heartbeat: 0.8,
    infinityVis: 0,
    infinityY: 1.85,
    bouquetVis: 0,
    bouquetY: -2.2,
    sanctuaryVis: 0,
    sanctuaryEnding: 0,
    petalIntensity: 0.34,
    heartFloatIntensity: 0.35,
    keyIntensity: 2.3,
    rimIntensity: 2.1,
  });

  useEffect(() => {
    onFireworkPopRef.current = onFireworkPop;
  }, [onFireworkPop]);

  // Independent smooth GSAP fade for the 6 floating Polaroid frames
  useEffect(() => {
    const fade = polaroidFadeRef.current;
    gsap.killTweensOf(fade);
    gsap.to(fade, {
      opacity: showPolaroids ? 1 : 0,
      duration: showPolaroids ? 0.85 : 0.95,
      ease: showPolaroids ? 'power2.out' : 'power2.inOut',
    });
  }, [showPolaroids]);

  // Choreograph smooth GSAP transitions whenever stage or sanctuaryPhase changes
  useEffect(() => {
    stageRef.current = stage;
    sanctuaryPhaseRef.current = sanctuaryPhase;
    const c = choreoRef.current;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    gsap.killTweensOf(c);

    // Cinematic Sanctuary Mode ("For My Favourite Cutie")
    if (sanctuaryPhase !== 'closed') {
      if (sanctuaryPhase === 'opening') {
        gsap.to(c, {
          camX: 0,
          camY: 0.55,
          camZ: isMobile ? 7.8 : 6.5,
          lookY: 0.12,
          roseScale: 0.001,
          heartScale: 0.001,
          infinityVis: 0,
          bouquetVis: 0,
          sanctuaryVis: 0.85,
          sanctuaryEnding: 0,
          petalIntensity: 0.42,
          heartFloatIntensity: 0.32,
          keyIntensity: 2.45,
          rimIntensity: 2.35,
          duration: 1.4,
          ease: 'power3.inOut',
        });
      } else if (sanctuaryPhase === 'showcase') {
        gsap.to(c, {
          camX: 0,
          camY: 0.28,
          camZ: isMobile ? 7.2 : 6.0,
          lookY: 0.06,
          roseScale: 0.001,
          heartScale: 0.001,
          infinityVis: 0,
          bouquetVis: 0,
          sanctuaryVis: 1,
          sanctuaryEnding: 0,
          petalIntensity: 0.52,
          heartFloatIntensity: 0.44,
          keyIntensity: 2.65,
          rimIntensity: 2.55,
          duration: 1.9,
          ease: 'power3.out',
        });
      } else if (sanctuaryPhase === 'ending') {
        triggerPetalBurstRef.current?.();
        gsap.to(c, {
          camX: 0,
          camY: 0.48,
          camZ: isMobile ? 8.2 : 6.8,
          lookY: 0.2,
          roseScale: 0.001,
          heartScale: 0.001,
          infinityVis: 0,
          bouquetVis: 0,
          sanctuaryVis: 1,
          sanctuaryEnding: 1,
          petalIntensity: 0.96,
          heartFloatIntensity: 0.96,
          keyIntensity: 2.95,
          rimIntensity: 2.8,
          duration: 2.2,
          ease: 'power2.out',
        });
      }
      return;
    }

    if (stage === 'envelope') {
      gsap.to(c, {
        camX: 0,
        camY: 0.35,
        camZ: isMobile ? 8.2 : 7.2,
        lookY: 0.1,
        roseScale: 0.78,
        roseX: isMobile ? 0 : 2.35,
        roseY: isMobile ? 1.7 : -0.35,
        roseZ: -2.2,
        roseBloom: 0.45,
        heartScale: 0.001,
        heartY: -1.6,
        infinityVis: 0,
        bouquetVis: 0,
        bouquetY: -2.4,
        sanctuaryVis: 0,
        sanctuaryEnding: 0,
        petalIntensity: 0.32,
        heartFloatIntensity: 0.35,
        keyIntensity: 2.1,
        rimIntensity: 1.8,
        duration: 1.5,
        ease: 'power2.out',
      });
    } else if (stage === 'letter') {
      gsap.to(c, {
        camX: 0,
        camY: 0.25,
        camZ: isMobile ? 7.6 : 6.4,
        lookY: 0.15,
        roseScale: isMobile ? 1.05 : 1.32,
        roseX: isMobile ? 0 : -2.15,
        roseY: isMobile ? 1.55 : -0.1,
        roseZ: isMobile ? -0.6 : 0.25,
        roseBloom: 1.12,
        heartScale: 0.001,
        heartY: -2.0,
        infinityVis: 0,
        bouquetVis: 0,
        bouquetY: -2.4,
        sanctuaryVis: 0,
        sanctuaryEnding: 0,
        petalIntensity: 0.45,
        heartFloatIntensity: 0.45,
        keyIntensity: 2.55,
        rimIntensity: 2.25,
        duration: 2.1,
        ease: 'power3.out',
      });
    } else if (stage === 'proposal') {
      gsap.to(c, {
        camX: 0,
        camY: 0.15,
        camZ: isMobile ? 8.8 : 7.2,
        lookY: isMobile ? 0.15 : 0.25,
        roseScale: 0.001,
        roseY: -3.2,
        heartScale: isMobile ? 0.86 : 1.02,
        heartY: isMobile ? 1.45 : 1.12,
        heartbeat: 1.0,
        infinityVis: 0,
        bouquetVis: 0,
        bouquetY: -2.4,
        sanctuaryVis: 0,
        sanctuaryEnding: 0,
        petalIntensity: 0.56,
        heartFloatIntensity: 0.68,
        keyIntensity: 2.75,
        rimIntensity: 2.6,
        duration: 1.6,
        ease: 'power3.out',
      });
    } else if (stage === 'think_again' || stage === 'let_me_think') {
      gsap.to(c, {
        camX: 0,
        camY: 0.22,
        camZ: isMobile ? 9.1 : 7.6,
        lookY: 0.2,
        roseScale: 0.001,
        heartScale: isMobile ? 0.78 : 0.92,
        heartY: isMobile ? 1.52 : 1.18,
        heartbeat: 0.48,
        infinityVis: 0,
        bouquetVis: 0,
        bouquetY: -2.4,
        sanctuaryVis: 0,
        sanctuaryEnding: 0,
        petalIntensity: 0.42,
        heartFloatIntensity: 0.45,
        keyIntensity: 2.15,
        rimIntensity: 1.95,
        duration: 1.35,
        ease: 'power2.out',
      });
    } else if (stage === 'celebration_yes') {
      triggerPetalBurstRef.current?.();
      // Initial trio of celebratory heart fireworks
      setTimeout(() => launchBurstFnRef.current?.(-2.4, 2.3, -2.5), 140);
      setTimeout(() => launchBurstFnRef.current?.(2.5, 2.6, -2.8), 420);
      setTimeout(() => launchBurstFnRef.current?.(0, 3.1, -3.2), 720);

      gsap.to(c, {
        camX: 0,
        camY: 0.62,
        camZ: isMobile ? 9.6 : 7.8,
        lookY: 0.72,
        roseScale: 0.001,
        heartScale: 0.001,
        heartY: -3.0,
        heartbeat: 1.25,
        infinityVis: 1,
        infinityY: isMobile ? 2.75 : 2.55,
        bouquetVis: isMobile ? 0.88 : 1.04,
        bouquetY: isMobile ? 0.68 : 0.46,
        sanctuaryVis: 0,
        sanctuaryEnding: 0,
        petalIntensity: 1.0,
        heartFloatIntensity: 1.0,
        keyIntensity: 3.15,
        rimIntensity: 2.85,
        duration: 1.85,
        ease: 'power3.out',
      });
    } else if (stage === 'friendship') {
      gsap.to(c, {
        camX: 0,
        camY: 0.25,
        camZ: isMobile ? 8.2 : 6.9,
        lookY: 0.2,
        roseScale: isMobile ? 0.96 : 1.18,
        roseX: isMobile ? 0 : 0,
        roseY: isMobile ? 1.65 : 1.28,
        roseZ: -0.4,
        roseBloom: 1.08,
        heartScale: 0.001,
        heartY: -3.2,
        infinityVis: 0,
        bouquetVis: 0,
        bouquetY: -2.4,
        sanctuaryVis: 0,
        sanctuaryEnding: 0,
        petalIntensity: 0.36,
        heartFloatIntensity: 0.28,
        keyIntensity: 2.0,
        rimIntensity: 1.75,
        duration: 1.7,
        ease: 'power2.out',
      });
    }
  }, [stage, sanctuaryPhase]);

  // Allow button click to launch extra heart fireworks during celebration
  useEffect(() => {
    if (fireworkTrigger > 0 && stageRef.current === 'celebration_yes') {
      launchBurstFnRef.current?.();
      setTimeout(() => launchBurstFnRef.current?.(), 220);
    }
  }, [fireworkTrigger]);

  // Allow tapping anywhere in the sky to launch a heart firework at that position
  useEffect(() => {
    if (fireworkCoords && stageRef.current === 'celebration_yes') {
      const worldX = (fireworkCoords.x - 0.5) * 10.5;
      const worldY = (0.55 - fireworkCoords.y) * 6.5 + 1.1;
      launchBurstFnRef.current?.(worldX, worldY, -2.4);
    }
  }, [fireworkCoords]);

  // Mount Three.js WebGL scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14080c);
    scene.fog = new THREE.FogExp2(0x14080c, 0.032);

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      80,
    );
    camera.position.set(0, 0.35, 7.2);

    // Mandatory studio reflections via RoomEnvironment on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Cinematic 3-Point Romantic Lighting Rig + Candle Glow
    const hemiLight = new THREE.HemisphereLight(0xf8ccd8, 0x260b13, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe4bc, 2.4);
    keyLight.position.set(4.5, 6.2, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff5c83, 2.1);
    rimLight.position.set(-4.8, 3.2, -4.5);
    scene.add(rimLight);

    const candleLight = new THREE.PointLight(0xffb86c, 2.2, 16, 1.8);
    candleLight.position.set(0.4, -0.6, 3.2);
    scene.add(candleLight);

    // Procedural Textures
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    // 1. Hero Blooming 3D Red Rose paired harmoniously with a 3D Soft Blush Pink Rose (40% reduced botanical scale)
    const heroRosePair = new THREE.Group();
    const heroRedRose = createProceduralRose({
      petalMap: textures.petalMap,
      leafMap: textures.leafMap,
      tintHex: 0xffffff,
      sheenColorHex: 0xff8fa3,
      withStem: true,
      scale: 0.58,
    });
    heroRedRose.group.position.set(-0.16, 0.05, 0.08);
    heroRedRose.group.rotation.set(0.08, 0.25, 0.12);
    heroRosePair.add(heroRedRose.group);

    const heroPinkRose = createProceduralRose({
      petalMap: textures.pinkPetalMap,
      leafMap: textures.leafMap,
      tintHex: 0xffffff,
      sheenColorHex: 0xffe4ef,
      withStem: true,
      scale: 0.5,
    });
    heroPinkRose.group.position.set(0.36, -0.09, -0.1);
    heroPinkRose.group.rotation.set(0.14, -0.45, -0.26);
    heroRosePair.add(heroPinkRose.group);

    heroRosePair.position.set(2.35, -0.35, -2.2);
    heroRosePair.rotation.set(0.32, 0.25, -0.06);
    scene.add(heroRosePair);

    // 2. Hero Sculpted Ruby Heart Surrounded by Alternating Red & Pink Roses
    const heroHeart = createHeroHeartBouquet(
      textures.petalMap,
      textures.pinkPetalMap,
      textures.leafMap,
    );
    heroHeart.group.scale.setScalar(0.001);
    heroHeart.group.position.set(0, -1.6, 0);
    scene.add(heroHeart.group);

    // 3. Glowing Golden 3D Infinity Symbol (YES Celebration top crown)
    const infinitySculpture = createInfinitySculpture(textures.sparkleMap);
    infinitySculpture.group.position.set(0, 2.55, 0.35);
    infinitySculpture.group.visible = false;
    scene.add(infinitySculpture.group);

    // 3B. Luxury 3D Celebration Bouquet (Red & Pink Roses, White Lilies, Tulips, Lavender & Baby's Breath)
    const celebrationBouquet = createCelebrationBouquet({
      redPetalMap: textures.petalMap,
      pinkPetalMap: textures.pinkPetalMap,
      lilyPetalMap: textures.lilyPetalMap,
      leafMap: textures.leafMap,
    });
    celebrationBouquet.group.position.set(0, -2.4, 0.25);
    celebrationBouquet.group.scale.setScalar(0.001);
    celebrationBouquet.group.visible = false;
    scene.add(celebrationBouquet.group);

    // 4. Instanced Falling Rose Petals
    const petals = createFallingPetalsSystem(textures.petalMap);
    scene.add(petals.mesh);
    triggerPetalBurstRef.current = petals.triggerCelebrationBurst;

    // 5. Instanced Floating 3D Hearts
    const floatingHearts = createFloatingHeartsSystem();
    scene.add(floatingHearts.mesh);

    // 6. 3D Heart-Shaped Fireworks
    const fireworks = createHeartFireworksSystem(textures.sparkleMap, () => {
      onFireworkPopRef.current?.();
    });
    scene.add(fireworks.points);
    launchBurstFnRef.current = fireworks.launchBurst;

    // 6B. Floating 3D Polaroid Memory Frames gently drifting in romantic candlelight
    const polaroidMemories = createPolaroidMemoriesSystem(
      renderer.capabilities.getMaxAnisotropy(),
    );
    scene.add(polaroidMemories.group);

    // 6C. Enchanted 3D Romantic Sanctuary (16 Glowing Butterflies, Perimeter Realistic Roses, Magical Fireflies)
    const sanctuaryGarden = createSanctuaryGardenSystem({
      redPetalMap: textures.petalMap,
      pinkPetalMap: textures.pinkPetalMap,
      leafMap: textures.leafMap,
      sparkleMap: textures.sparkleMap,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    });
    scene.add(sanctuaryGarden.group);

    // 7. Ambient Golden Atmospheric Stardust Field
    const dustCount = 160;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 20;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: textures.sparkleMap,
      color: 0xf7d89c,
      size: 0.14,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Pre-warm shaders on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Subtle pointer parallax
    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // WebGL Context Loss safety
    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const c = choreoRef.current;

      // Subtle camera parallax + cinematic breathing & sanctuary drift
      const inSanctuary = c.sanctuaryVis > 0.05;
      const sanctuaryOrbitX = inSanctuary ? Math.sin(elapsed * 0.26) * 0.45 * c.sanctuaryVis : 0;
      const parallaxX = inSanctuary ? 0.62 : 0.42;
      const parallaxY = inSanctuary ? 0.34 : 0.24;
      const targetCamX = c.camX + sanctuaryOrbitX + pointer.x * parallaxX;
      const targetCamY = c.camY + pointer.y * parallaxY + Math.sin(elapsed * 0.45) * 0.08;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, c.camZ, 3.0, delta);
      _lookAt.set(pointer.x * 0.16, c.lookY, 0);
      camera.lookAt(_lookAt);

      // Warm candlelight gentle flicker
      keyLight.intensity = c.keyIntensity;
      rimLight.intensity = c.rimIntensity;
      candleLight.intensity = 2.0 + Math.sin(elapsed * 3.1) * 0.22 + Math.cos(elapsed * 5.7) * 0.12;

      // Update Hero Red & Pink Rose Pair
      heroRosePair.visible = c.roseScale > 0.01;
      if (heroRosePair.visible) {
        heroRosePair.scale.setScalar(c.roseScale);
        heroRosePair.position.set(
          c.roseX,
          c.roseY + Math.sin(elapsed * 0.9) * 0.08,
          c.roseZ,
        );
        heroRosePair.rotation.y = 0.24 + Math.sin(elapsed * 0.32) * 0.34;
        heroRosePair.rotation.x = 0.56 + Math.sin(elapsed * 0.5) * 0.05;
        heroRedRose.setBloom(c.roseBloom, elapsed);
        heroPinkRose.setBloom(c.roseBloom, elapsed + 0.9);
      }

      // Update Hero Heart + Rose Wreath
      heroHeart.group.visible = c.heartScale > 0.01;
      if (heroHeart.group.visible) {
        heroHeart.group.scale.setScalar(c.heartScale);
        heroHeart.group.position.set(0, c.heartY + Math.sin(elapsed * 0.95) * 0.09, 0);
        heroHeart.update(elapsed, c.heartbeat, stageRef.current === 'celebration_yes' ? 1.1 : 1.04);
      }

      // Update Glowing 3D Infinity Symbol
      infinitySculpture.group.position.y = c.infinityY + Math.sin(elapsed * 1.1) * 0.07;
      infinitySculpture.group.scale.setScalar(0.5 + c.infinityVis * 0.42);
      infinitySculpture.update(elapsed, c.infinityVis);

      // Update YES Celebration 3D Floral Bouquet
      if (c.bouquetVis > 0.01) {
        celebrationBouquet.group.scale.setScalar(c.bouquetVis);
        celebrationBouquet.group.position.set(
          0,
          c.bouquetY + Math.sin(elapsed * 0.85) * 0.07,
          0.35,
        );
      }
      celebrationBouquet.update(elapsed, c.bouquetVis);

      // Update Petals, Floating Hearts, Polaroid Memories (closed-envelope landing only), Sanctuary Garden, Dust & Heart Fireworks
      const viewportMobile = (container.clientWidth || window.innerWidth) < 768;
      petals.update(delta, elapsed, c.petalIntensity);
      floatingHearts.update(delta, elapsed, c.heartFloatIntensity);

      const polaroidOpacity = polaroidFadeRef.current.opacity;
      polaroidMemories.update(
        elapsed,
        0.35,
        viewportMobile,
        polaroidOpacity,
      );

      sanctuaryGarden.update(
        delta,
        elapsed,
        c.sanctuaryVis,
        c.sanctuaryEnding,
        viewportMobile,
      );

      fireworks.update(
        delta,
        elapsed,
        stageRef.current === 'celebration_yes' && sanctuaryPhaseRef.current === 'closed',
      );
      dustPoints.rotation.y = elapsed * 0.028;

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      heroRedRose.dispose();
      heroPinkRose.dispose();
      heroHeart.dispose();
      infinitySculpture.dispose();
      celebrationBouquet.dispose();
      polaroidMemories.dispose();
      sanctuaryGarden.dispose();
      petals.dispose();
      floatingHearts.dispose();
      fireworks.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #3d1222 0%, #220b13 48%, #14080c 100%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full overflow-hidden"
    />
  );
}
