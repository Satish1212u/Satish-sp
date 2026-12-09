import { useEffect, useRef } from 'react';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'star' | 'dot' | 'heart';
  rotation: number;
  spin: number;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

const SPARK_COLORS = [
  '#edd29f', // champagne gold
  '#fff4de', // warm ivory glow
  '#f3a6bc', // rose pink
  '#e8385a', // crimson ruby
  '#dfb977', // burnished gold
];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const nextAngle = angle + Math.PI / 4;
    const ox = Math.cos(angle) * r;
    const oy = Math.sin(angle) * r;
    const ix = Math.cos(nextAngle) * (r * 0.28);
    const iy = Math.sin(nextAngle) * (r * 0.28);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(size / 12, size / 12);
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(0, 0, -6, -4, -6, 0);
  ctx.bezierCurveTo(-6, 4, 0, 7, 0, 10);
  ctx.bezierCurveTo(0, 7, 6, 4, 6, 0);
  ctx.bezierCurveTo(6, -4, 0, 0, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function TouchSparkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: SparkParticle[] = [];
    const ripples: RippleRing[] = [];
    const MAX_PARTICLES = 180;
    let rafId = 0;
    let running = false;
    let lastTime = 0;
    let lastTrailTime = 0;
    let isPointerDown = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnBurst = (x: number, y: number, count: number, includeRipple: boolean) => {
      if (includeRipple) {
        ripples.push({
          x,
          y,
          radius: 4,
          maxRadius: 42 + Math.random() * 16,
          life: 0,
          maxLife: 0.48,
        });
      }

      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
        const speed = includeRipple
          ? 55 + Math.random() * 145
          : 22 + Math.random() * 68;
        const roll = Math.random();
        const shape: SparkParticle['shape'] =
          roll < 0.45 ? 'star' : roll < 0.72 ? 'dot' : 'heart';

        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (includeRipple ? 22 : 12),
          size: shape === 'star' ? 4 + Math.random() * 5.5 : shape === 'heart' ? 4.5 + Math.random() * 4 : 2 + Math.random() * 3,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.5,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          shape,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 5,
        });
      }

      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Update & draw soft expanding golden touch ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          ripples.splice(i, 1);
          continue;
        }
        const t = r.life / r.maxLife;
        const eased = 1 - Math.pow(1 - t, 3);
        const radius = r.radius + (r.maxRadius - r.radius) * eased;
        const alpha = (1 - t) * 0.55;

        ctx.save();
        ctx.strokeStyle = `rgba(237, 210, 159, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw glowing touch sparks
      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const drag = Math.pow(0.18, dt);
        p.vx *= drag;
        p.vy = p.vy * drag + 68 * dt; // soft fairy-dust gravity
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;

        const twinkle = 0.72 + 0.28 * Math.sin(p.life * 28 + i);
        const alpha = Math.pow(1 - progress, 1.35) * twinkle;
        const scale = 1 - progress * 0.35;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;

        if (p.shape === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size * scale, p.rotation);
        } else if (p.shape === 'heart') {
          drawMiniHeart(ctx, p.x, p.y, p.size * scale, p.rotation * 0.25);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';

      if (particles.length > 0 || ripples.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      spawnBurst(e.clientX, e.clientY, 16, true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const throttleMs = isPointerDown ? 26 : 55;
      if (now - lastTrailTime < throttleMs) return;
      lastTrailTime = now;

      // Subtle fairy-dust trail while dragging/touch-moving or softly gliding
      spawnBurst(e.clientX, e.clientY, isPointerDown ? 4 : 2, false);
    };

    const handlePointerUp = () => {
      isPointerDown = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
