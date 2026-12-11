import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ArrowLeft, Sparkles } from 'lucide-react';

interface CutieSanctuaryOverlayProps {
  onClose: () => void;
  onShowcaseReady: () => void;
  onEndingStart: () => void;
  endingActive: boolean;
}

const APOLOGY_MESSAGE =
  "Dear Cutie, I know you're a little upset with me. I'm sorry. No matter what, your smile and our beautiful friendship will always be special to me.";

const PHOTO_ONE = '/assets/aistudio/image_de6d6816.png';
const PHOTO_TWO = '/assets/aistudio/image_d408346f.png';

/**
 * Decorative animated perimeter rose blossom (placed strictly OUTSIDE the photo aperture).
 */
function AnimatedPerimeterRose({
  className,
  palette = 'crimson',
  delay = 0,
}: {
  className?: string;
  palette?: 'crimson' | 'pink';
  delay?: number;
}) {
  const outer = palette === 'crimson' ? '#a61834' : '#e688a6';
  const mid = palette === 'crimson' ? '#c92646' : '#f4b0c5';
  const inner = palette === 'crimson' ? '#7a0c22' : '#d6688c';
  const edge = palette === 'crimson' ? '#f3b8c5' : '#fff0f5';

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      initial={{ scale: 0.4, opacity: 0, rotate: -14 }}
      animate={{
        scale: [0.96, 1.04, 0.96],
        opacity: 1,
        rotate: [-3, 3, -3],
      }}
      transition={{
        opacity: { duration: 0.9, delay },
        scale: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay },
        rotate: { duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay },
      }}
      className={`pointer-events-none select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] ${className ?? ''}`}
    >
      {/* Emerald leaves tucked behind rose */}
      <path d="M18 52 C6 46, 4 32, 16 26 C24 32, 26 44, 18 52 Z" fill="#1e462c" />
      <path d="M62 54 C74 48, 76 34, 64 28 C56 34, 54 46, 62 54 Z" fill="#255436" />
      {/* Outer layered petals */}
      <circle cx="40" cy="40" r="21" fill={outer} />
      <path d="M40 16 C54 16, 64 28, 60 44 C56 58, 42 64, 28 58 C16 52, 14 36, 22 24 C28 17, 34 16, 40 16 Z" fill={outer} stroke={edge} strokeOpacity="0.3" strokeWidth="0.8" />
      {/* Mid petals */}
      <path d="M40 22 C50 22, 57 31, 54 43 C51 53, 39 58, 29 52 C21 47, 20 35, 27 27 C31 23, 36 22, 40 22 Z" fill={mid} stroke={edge} strokeOpacity="0.35" strokeWidth="0.7" />
      {/* Inner spiral bud heart */}
      <path d="M40 29 C46 29, 50 35, 47 42 C45 48, 37 50, 32 46 C28 42, 29 34, 34 31 C36 29.5, 38 29, 40 29 Z" fill={inner} />
      <path d="M36 37 C38 33, 44 34, 44 39 C44 43, 39 45, 36 42 C34 40, 35 38, 37 38" fill="none" stroke={edge} strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
    </motion.svg>
  );
}

/**
 * Luminous animated butterfly ornament hovering strictly outside the enchanted glass frame perimeter.
 */
function GlowingButterflyOrnament({
  className,
  tint = 'gold',
  delay = 0,
}: {
  className?: string;
  tint?: 'gold' | 'rose';
  delay?: number;
}) {
  const fillPrimary = tint === 'gold' ? '#edd29f' : '#f6b8cc';
  const fillAccent = tint === 'gold' ? '#fff4d9' : '#ffe8f0';
  const glow = tint === 'gold' ? 'rgba(237, 210, 159, 0.72)' : 'rgba(246, 184, 204, 0.72)';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: 1,
        scale: 1,
        x: [0, 8, -5, 4, 0],
        y: [0, -10, -4, -12, 0],
        rotate: [-6, 7, -4, 5, -6],
      }}
      transition={{
        opacity: { duration: 0.9, delay },
        scale: { duration: 0.9, delay },
        x: { duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay },
        y: { duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay },
        rotate: { duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay },
      }}
      className={`pointer-events-none select-none ${className ?? ''}`}
      style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
    >
      <svg viewBox="0 0 64 56" className="h-full w-full overflow-visible">
        {/* Left wings */}
        <motion.g
          animate={{ scaleX: [1, 0.34, 1] }}
          transition={{ duration: 0.62, repeat: Infinity, ease: 'easeInOut', delay }}
          style={{ transformOrigin: '32px 28px' }}
        >
          <path
            d="M31 27 C24 10, 6 4, 4 17 C2 26, 16 32, 30 30 Z"
            fill={fillPrimary}
            fillOpacity="0.88"
            stroke={fillAccent}
            strokeWidth="0.9"
          />
          <path
            d="M31 31 C22 32, 10 42, 16 49 C22 54, 30 44, 31 35 Z"
            fill={fillPrimary}
            fillOpacity="0.78"
            stroke={fillAccent}
            strokeWidth="0.8"
          />
        </motion.g>
        {/* Right wings */}
        <motion.g
          animate={{ scaleX: [1, 0.34, 1] }}
          transition={{ duration: 0.62, repeat: Infinity, ease: 'easeInOut', delay }}
          style={{ transformOrigin: '32px 28px' }}
        >
          <path
            d="M33 27 C40 10, 58 4, 60 17 C62 26, 48 32, 34 30 Z"
            fill={fillPrimary}
            fillOpacity="0.88"
            stroke={fillAccent}
            strokeWidth="0.9"
          />
          <path
            d="M33 31 C42 32, 54 42, 48 49 C42 54, 34 44, 33 35 Z"
            fill={fillPrimary}
            fillOpacity="0.78"
            stroke={fillAccent}
            strokeWidth="0.8"
          />
        </motion.g>
        {/* Slender luminous thorax */}
        <ellipse cx="32" cy="30" rx="1.6" ry="7.5" fill="#fff4df" />
      </svg>
    </motion.div>
  );
}

/**
 * Foreground ambient particle canvas for the romantic ending:
 * renders glowing rising hearts, fluttering luminous butterflies, and soft falling rose petals
 * strictly around the scene while keeping the photographs and apology text effortlessly crisp.
 */
function SanctuaryEndingCanvas({ active, burstSeq }: { active: boolean; burstSeq: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    type ItemKind = 'heart' | 'petal' | 'butterfly' | 'spark';
    interface Particle {
      kind: ItemKind;
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rot: number;
      vrot: number;
      phase: number;
      color: string;
      alpha: number;
    }

    const particles: Particle[] = [];

    const spawnParticle = (kind: ItemKind, randomY = false): Particle => {
      if (kind === 'heart') {
        return {
          kind,
          x: Math.random() * width,
          y: randomY ? Math.random() * height : height + 20 + Math.random() * 80,
          vx: (Math.random() - 0.5) * 24,
          vy: -(28 + Math.random() * 44),
          size: 8 + Math.random() * 11,
          rot: (Math.random() - 0.5) * 0.4,
          vrot: (Math.random() - 0.5) * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: Math.random() > 0.45 ? '#f5b8c9' : '#edd29f',
          alpha: 0.45 + Math.random() * 0.42,
        };
      }
      if (kind === 'petal') {
        const colors = ['#b21a35', '#d63356', '#f2a4ba', '#8f142a'];
        return {
          kind,
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -24 - Math.random() * 100,
          vx: (Math.random() - 0.5) * 32,
          vy: 28 + Math.random() * 48,
          size: 7 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 1.6,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.52 + Math.random() * 0.36,
        };
      }
      if (kind === 'butterfly') {
        const fromLeft = Math.random() > 0.5;
        return {
          kind,
          x: randomY ? Math.random() * width : fromLeft ? -30 : width + 30,
          y: height * (0.14 + Math.random() * 0.72),
          vx: (fromLeft ? 1 : -1) * (28 + Math.random() * 34),
          vy: (Math.random() - 0.5) * 16,
          size: 11 + Math.random() * 7,
          rot: 0,
          vrot: 0,
          phase: Math.random() * Math.PI * 2,
          color: Math.random() > 0.45 ? '#edd29f' : '#f7bfd0',
          alpha: 0.68 + Math.random() * 0.28,
        };
      }
      // Subtle ambient golden magic sparks
      return {
        kind: 'spark',
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 10,
        vy: -(8 + Math.random() * 16),
        size: 1.5 + Math.random() * 2.5,
        rot: 0,
        vrot: 0,
        phase: Math.random() * Math.PI * 2,
        color: '#fff1cc',
        alpha: 0.32 + Math.random() * 0.48,
      };
    };

    // Always seed gentle magical sparkles
    for (let i = 0; i < 36; i++) particles.push(spawnParticle('spark', true));

    // When ending is active, bloom rich glowing hearts, butterflies, and falling rose petals
    if (active) {
      for (let i = 0; i < 24; i++) particles.push(spawnParticle('heart', true));
      for (let i = 0; i < 34; i++) particles.push(spawnParticle('petal', true));
      for (let i = 0; i < 10; i++) particles.push(spawnParticle('butterfly', true));
    }

    const drawHeart = (size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = color;
      const s = size * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(s, -s * 0.55, s * 1.45, s * 0.55, 0, s * 1.45);
      ctx.bezierCurveTo(-s * 1.45, s * 0.55, -s, -s * 0.55, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const drawPetal = (size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.85);
      ctx.bezierCurveTo(size * 0.78, -size * 0.55, size * 0.72, size * 0.55, 0, size * 0.85);
      ctx.bezierCurveTo(-size * 0.72, size * 0.55, -size * 0.78, -size * 0.55, 0, -size * 0.85);
      ctx.fill();
      ctx.restore();
    };

    const drawButterfly = (size: number, color: string, alpha: number, flap: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;
      const span = size * (0.35 + 0.65 * Math.abs(Math.sin(flap)));

      // Left upper + lower wing
      ctx.beginPath();
      ctx.ellipse(-span * 0.65, -size * 0.22, span * 0.7, size * 0.42, -0.35, 0, Math.PI * 2);
      ctx.ellipse(-span * 0.48, size * 0.32, span * 0.48, size * 0.3, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Right upper + lower wing
      ctx.beginPath();
      ctx.ellipse(span * 0.65, -size * 0.22, span * 0.7, size * 0.42, 0.35, 0, Math.PI * 2);
      ctx.ellipse(span * 0.48, size * 0.32, span * 0.48, size * 0.3, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9eb';
      ctx.fillRect(-0.8, -size * 0.4, 1.6, size * 0.85);
      ctx.restore();
    };

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(elapsed * 1.5 + p.phase) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        // Respawn gently when drifting out of viewport
        if (p.kind === 'heart' && p.y < -30) {
          Object.assign(p, spawnParticle('heart', false));
        } else if (p.kind === 'petal' && p.y > height + 30) {
          Object.assign(p, spawnParticle('petal', false));
        } else if (p.kind === 'butterfly' && (p.x < -60 || p.x > width + 60)) {
          Object.assign(p, spawnParticle('butterfly', false));
        } else if (p.kind === 'spark' && p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === 'heart') {
          drawHeart(p.size, p.color, p.alpha * (0.75 + Math.sin(elapsed * 2.5 + p.phase) * 0.25));
        } else if (p.kind === 'petal') {
          drawPetal(p.size, p.color, p.alpha);
        } else if (p.kind === 'butterfly') {
          const heading = Math.atan2(p.vy, p.vx) * 0.12;
          ctx.rotate(heading);
          drawButterfly(p.size, p.color, p.alpha, elapsed * 8.5 + p.phase);
        } else {
          const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 3.2 + p.phase);
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = p.color;
          ctx.shadowColor = '#edd29f';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, burstSeq]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2]"
    />
  );
}

export function CutieSanctuaryOverlay({
  onClose,
  onShowcaseReady,
  onEndingStart,
  endingActive,
}: CutieSanctuaryOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const frame1WrapRef = useRef<HTMLDivElement | null>(null);
  const frame2WrapRef = useRef<HTMLDivElement | null>(null);
  const frame1TiltRef = useRef<HTMLDivElement | null>(null);
  const frame2TiltRef = useRef<HTMLDivElement | null>(null);
  const letterWrapRef = useRef<HTMLDivElement | null>(null);

  const [typedCount, setTypedCount] = useState(0);
  const [typingStarted, setTypingStarted] = useState(false);
  const [burstSeq, setBurstSeq] = useState(0);
  const [photo1Err, setPhoto1Err] = useState(false);
  const [photo2Err, setPhoto2Err] = useState(false);
  const endingTriggeredRef = useRef(false);

  const isTypingDone = typedCount >= APOLOGY_MESSAGE.length;

  // GSAP Cinematic Staggered Entry Choreography
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showcaseTimer = window.setTimeout(() => {
      onShowcaseReady();
    }, 520);

    if (prefersReduced) {
      setTypingStarted(true);
      setTypedCount(APOLOGY_MESSAGE.length);
      return () => clearTimeout(showcaseTimer);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        headerRef.current,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' },
        0.18,
      );

      tl.fromTo(
        frame1WrapRef.current,
        { opacity: 0, y: 42, scale: 0.94, rotateY: -8 },
        { opacity: 1, y: 0, scale: 1, rotateY: 0, duration: 1.15, ease: 'power3.out' },
        0.48,
      );

      tl.fromTo(
        frame2WrapRef.current,
        { opacity: 0, y: 48, scale: 0.94, rotateY: 8 },
        { opacity: 1, y: 0, scale: 1, rotateY: 0, duration: 1.2, ease: 'power3.out' },
        0.92,
      );

      tl.fromTo(
        letterWrapRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.95,
          ease: 'power3.out',
          onComplete: () => setTypingStarted(true),
        },
        1.48,
      );
    }, containerRef);

    return () => {
      clearTimeout(showcaseTimer);
      ctx.revert();
    };
  }, [onShowcaseReady]);

  // Smooth Mouse-Follow 3D Depth Parallax on both portrait frames via GSAP quickTo
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const f1 = frame1TiltRef.current;
    const f2 = frame2TiltRef.current;
    if (!f1 || !f2) return;

    const rx1 = gsap.quickTo(f1, 'rotateX', { duration: 0.7, ease: 'power3.out' });
    const ry1 = gsap.quickTo(f1, 'rotateY', { duration: 0.7, ease: 'power3.out' });
    const tx1 = gsap.quickTo(f1, 'x', { duration: 0.7, ease: 'power3.out' });
    const ty1 = gsap.quickTo(f1, 'y', { duration: 0.7, ease: 'power3.out' });

    const rx2 = gsap.quickTo(f2, 'rotateX', { duration: 0.8, ease: 'power3.out' });
    const ry2 = gsap.quickTo(f2, 'rotateY', { duration: 0.8, ease: 'power3.out' });
    const tx2 = gsap.quickTo(f2, 'x', { duration: 0.8, ease: 'power3.out' });
    const ty2 = gsap.quickTo(f2, 'y', { duration: 0.8, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;

      rx1(-ny * 5.5);
      ry1(nx * 6.5);
      tx1(nx * 10);
      ty1(ny * 7);

      rx2(-ny * 6.2);
      ry2(nx * 7.2);
      tx2(nx * 13);
      ty2(ny * 9);
    };

    const onLeave = () => {
      rx1(0);
      ry1(0);
      tx1(0);
      ty1(0);
      rx2(0);
      ry2(0);
      tx2(0);
      ty2(0);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Typewriter animation for the handwritten apology message
  useEffect(() => {
    if (!typingStarted || typedCount >= APOLOGY_MESSAGE.length) return;

    const ch = APOLOGY_MESSAGE[typedCount];
    let delay = 42;
    if (ch === '.') delay = 320;
    else if (ch === ',') delay = 175;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [typingStarted, typedCount]);

  // Gently bloom the animated ending (glowing hearts, butterflies & falling petals) after apology finishes
  useEffect(() => {
    if (!isTypingDone || endingTriggeredRef.current) return;
    endingTriggeredRef.current = true;
    const timer = window.setTimeout(() => {
      onEndingStart();
    }, 520);
    return () => clearTimeout(timer);
  }, [isTypingDone, onEndingStart]);

  // Allow Escape key to return gracefully
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleReplayEnding = () => {
    onEndingStart();
    setBurstSeq((n) => n + 1);
  };

  return (
    <motion.div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sanctuary-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-40 overflow-y-auto overflow-x-hidden"
    >
      {/* Subtle romantic burgundy candlelight vignette (never dims the center photos) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(237, 210, 159, 0.08) 0%, rgba(43, 14, 24, 0.34) 55%, rgba(16, 6, 10, 0.76) 100%)',
        }}
      />

      {/* Foreground Animated Ending Layer: glowing hearts, butterflies & falling rose petals */}
      <SanctuaryEndingCanvas active={endingActive} burstSeq={burstSeq} />

      {/* Top Navigation Return Bar (single-line, unobtrusive) */}
      <div className="sticky top-0 z-30 mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 py-4 sm:px-8">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#dfb977]/38 bg-[#18080e]/90 px-4 py-2 font-sans-ui text-xs font-medium text-[#fbf4ec] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors hover:border-[#edd29f]/70 hover:bg-[#270e17] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#edd29f]" aria-hidden="true" />
          <span>Back to Main Page</span>
        </button>

        <span className="font-script text-xl text-[#edd29f]/90 select-none whitespace-nowrap shrink-0 sm:text-2xl">
          For My Favourite Cutie
        </span>
      </div>

      {/* Main Cinematic Gallery & Apology Sanctuary */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[1160px] flex-col items-center px-5 pb-20 pt-2 sm:px-8 sm:pt-4">
        {/* Editorial Heading */}
        <div ref={headerRef} className="max-w-[680px] text-center opacity-0">
          <p className="font-display text-xs italic tracking-[0.24em] text-[#f3b8c5]/85">
            A Little Surprise Just For You
          </p>
          <h1
            id="sanctuary-title"
            className="text-balance mt-2 font-script text-[2.95rem] leading-[1.06] text-[#edd29f] drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)] sm:text-[4.25rem]"
          >
            For My Favourite Cutie
          </h1>
          <p className="mx-auto mt-2.5 max-w-[520px] font-display text-base italic leading-relaxed text-[#fbf4ec]/86 sm:text-[1.12rem]">
            Two cherished moments of the smile that brightens every room — no expectations, just warmth and honesty.
          </p>
        </div>

        {/* Dual 3D-Depth Portrait Gallery (generous separation so both photos stay 100% unobstructed) */}
        <div
          className="mt-10 grid w-full max-w-[1000px] grid-cols-1 items-center gap-12 sm:mt-12 lg:grid-cols-2 lg:gap-16"
          style={{ perspective: '1400px' }}
        >
          {/* FRAME 1: Elegant Golden Portrait Frame with Soft Lighting & Magical Particles */}
          <div ref={frame1WrapRef} className="flex flex-col items-center opacity-0">
            <div
              ref={frame1TiltRef}
              className="relative w-full max-w-[380px] will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Soft warm golden studio halo behind frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-7 -z-10 rounded-[28px] opacity-85"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(237, 210, 159, 0.34) 0%, rgba(178, 26, 53, 0.16) 54%, transparent 76%)',
                }}
              />

              {/* Subtle floating magical golden particle glints strictly outside the frame perimeter */}
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -10, 0], opacity: [0.45, 0.95, 0.45] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -left-5 top-10 text-sm text-[#fff1cb] select-none"
              >
                ✦
              </motion.span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -12, 0], opacity: [0.35, 0.9, 0.35] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                className="pointer-events-none absolute -right-5 top-16 text-xs text-[#edd29f] select-none"
              >
                ✧
              </motion.span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -8, 0], opacity: [0.4, 0.88, 0.4] }}
                transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                className="pointer-events-none absolute -right-4 bottom-14 text-sm text-[#fff1cb] select-none"
              >
                ✦
              </motion.span>

              {/* Outer Sculpted Antique-Gold Gallery Frame */}
              <div
                className="relative rounded-[14px] p-[11px] shadow-[0_28px_72px_rgba(0,0,0,0.72)]"
                style={{
                  background:
                    'linear-gradient(135deg, #f8e5b8 0%, #cfa156 26%, #946927 50%, #e8c783 76%, #fff1cd 100%)',
                }}
              >
                {/* Engraved antique-gold corner ornaments on outer metallic bezel */}
                <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-[#fff7e2]/75" />
                <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-[#fff7e2]/75" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[#fff7e2]/75" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[#fff7e2]/75" />

                {/* Museum Ivory Matting Border (separates gold frame cleanly from photo) */}
                <div className="rounded-[6px] border border-[#734f1a]/45 bg-[#fbf4ec] p-3 shadow-[inset_0_2px_8px_rgba(43,18,27,0.18)]">
                  {/* Recessed Inner Gold Fillet around Photo Aperture */}
                  <div className="overflow-hidden rounded-[3px] border border-[#c79a51]/70 bg-[#1a0a10]">
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      {!photo1Err ? (
                        <img
                          src={PHOTO_ONE}
                          alt="Portrait of Saba smiling in a crimson and gold saree inside an antique gold frame"
                          referrerPolicy="no-referrer"
                          onError={() => setPhoto1Err(true)}
                          className="h-full w-full object-cover object-[50%_22%]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3b1220] to-[#1a080e] p-6 text-center font-display italic text-[#f3e6d7]">
                          Golden Portrait Keepsake
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 font-script text-[1.65rem] text-[#edd29f]">
              Radiant Grace
            </p>
            <p className="font-display text-xs italic tracking-[0.14em] text-[#f3b8c5]/80">
              In Antique Gold &amp; Soft Light
            </p>
          </div>

          {/* FRAME 2: Enchanted Glass Frame Surrounded by Animated Roses & Glowing Butterflies */}
          <div ref={frame2WrapRef} className="flex flex-col items-center opacity-0">
            <div
              ref={frame2TiltRef}
              className="relative w-full max-w-[380px] will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Soft rose-pearl enchanted crystal aura behind glass frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-7 -z-10 rounded-[32px] opacity-85"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(243, 184, 197, 0.34) 0%, rgba(223, 185, 119, 0.16) 52%, transparent 76%)',
                }}
              />

              {/* Animated Perimeter Roses tucked strictly at outer corners (zero overlap with photo!) */}
              <AnimatedPerimeterRose
                palette="crimson"
                delay={0.2}
                className="absolute -left-7 -top-6 z-20 h-16 w-16 sm:h-[72px] sm:w-[72px]"
              />
              <AnimatedPerimeterRose
                palette="pink"
                delay={0.55}
                className="absolute -bottom-6 -right-7 z-20 h-16 w-16 sm:h-[72px] sm:w-[72px]"
              />
              <AnimatedPerimeterRose
                palette="pink"
                delay={0.9}
                className="absolute -bottom-5 -left-5 z-20 h-12 w-12 sm:h-14 sm:w-14"
              />

              {/* Glowing Fluttering Butterflies orbiting strictly outside the glass frame rim */}
              <GlowingButterflyOrnament
                tint="gold"
                delay={0.3}
                className="absolute -right-7 -top-6 z-20 h-11 w-12 sm:h-12 sm:w-14"
              />
              <GlowingButterflyOrnament
                tint="rose"
                delay={1.1}
                className="absolute -left-8 top-1/2 z-20 h-9 w-10 -translate-y-1/2 sm:h-10 sm:w-11"
              />

              {/* Enchanted Frosted Crystal & Beveled Glass Frame (uses layered RGBA refractions, zero heavy backdrop-filter) */}
              <div
                className="relative rounded-[18px] border border-[#fff2f6]/45 p-[13px] shadow-[0_28px_72px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.55)]"
                style={{
                  background:
                    'linear-gradient(145deg, rgba(255, 245, 249, 0.24) 0%, rgba(243, 184, 197, 0.14) 38%, rgba(43, 18, 27, 0.56) 68%, rgba(237, 210, 159, 0.26) 100%)',
                }}
              >
                {/* Secondary crystal inner bevel edge */}
                <div className="rounded-[10px] border border-[#edd29f]/45 bg-[#1c0a11]/65 p-2.5 shadow-[inset_0_0_18px_rgba(255,236,242,0.16)]">
                  {/* Unobstructed Crystal-Clear Photo Aperture */}
                  <div className="overflow-hidden rounded-[6px] border border-[#fff3f7]/35 bg-[#16080d]">
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      {!photo2Err ? (
                        <img
                          src={PHOTO_TWO}
                          alt="Close-up portrait of Saba smiling warmly inside an enchanted glass frame"
                          referrerPolicy="no-referrer"
                          onError={() => setPhoto2Err(true)}
                          className="h-full w-full object-cover object-[50%_18%]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3b1220] to-[#1a080e] p-6 text-center font-display italic text-[#f3e6d7]">
                          Enchanted Glass Keepsake
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 font-script text-[1.65rem] text-[#f3b8c5]">
              Warmest Smile
            </p>
            <p className="font-display text-xs italic tracking-[0.14em] text-[#edd29f]/80">
              In Enchanted Glass &amp; Blooming Roses
            </p>
          </div>
        </div>

        {/* Handwritten Apology Message with Typewriter Animation */}
        <div ref={letterWrapRef} className="mt-14 w-full max-w-[680px] opacity-0 sm:mt-16">
          <article className="parchment-paper relative rounded-[8px] border border-[#d6b995] px-6 py-8 shadow-[0_28px_72px_rgba(0,0,0,0.65)] sm:px-11 sm:py-10">
            {/* Subtle antique-gold inner hairline frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[4px] border border-[#c79a51]/38"
            />

            <div className="relative z-10">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#c79a51]/28 pb-3.5">
                <h2 className="font-script text-[2rem] leading-none text-[#8f142a] sm:text-[2.45rem]">
                  From My Heart
                </h2>
                <span className="font-display text-xs italic tracking-[0.14em] text-[#7a5640]">
                  Always with care
                </span>
              </div>

              {/* Typewriter Handwritten Apology Copy */}
              <div
                onClick={() => {
                  if (!isTypingDone) {
                    setTypingStarted(true);
                    setTypedCount(APOLOGY_MESSAGE.length);
                  }
                }}
                className="mt-6 min-h-[120px] font-display text-[1.35rem] italic leading-[1.7] text-[#2b121b] sm:min-h-[112px] sm:text-[1.52rem]"
              >
                <p>
                  {APOLOGY_MESSAGE.slice(0, typedCount)}
                  {!isTypingDone && <span aria-hidden="true" className="typewriter-caret" />}
                </p>
              </div>

              <div className="mt-7 flex flex-col gap-4 border-t border-[#c79a51]/28 pt-5 sm:flex-row sm:items-end sm:justify-between">
                <motion.div
                  initial={false}
                  animate={{ opacity: isTypingDone ? 1 : 0.25 }}
                  transition={{ duration: 0.65 }}
                >
                  <p className="font-display text-sm italic text-[#6d4537]">
                    Always wishing you happiness,
                  </p>
                  <p className="mt-0.5 font-script text-[2rem] leading-tight text-[#8f142a]">
                    Satish
                  </p>
                </motion.div>

                <div className="flex items-center gap-3">
                  {!isTypingDone ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTypingStarted(true);
                        setTypedCount(APOLOGY_MESSAGE.length);
                      }}
                      className="min-h-[42px] cursor-pointer px-3 py-2 font-sans-ui text-xs font-medium text-[#7a4b3c] underline underline-offset-4 transition-colors hover:text-[#2b121b] whitespace-nowrap shrink-0"
                    >
                      Reveal full note
                    </button>
                  ) : (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      onClick={handleReplayEnding}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#c79a51]/60 bg-[#8f142a] px-5 py-2 font-sans-ui text-xs font-medium text-[#fbf4ec] shadow-[0_10px_26px_rgba(143,20,42,0.34)] transition-colors hover:bg-[#a91a34] whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#edd29f]" aria-hidden="true" />
                      <span>Bloom Petals &amp; Butterflies</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </article>

          {/* Gentle Animated Ending Sign-off (zero pressure, pure warmth) */}
          {endingActive && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 text-center"
            >
              <p className="font-script text-[2rem] text-[#edd29f] sm:text-[2.35rem]">
                Keep smiling always, Cutie
              </p>
              <p className="mt-1 font-display text-sm italic text-[#f3b8c5]/82">
                Our friendship and your peace of mind will always come first.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
