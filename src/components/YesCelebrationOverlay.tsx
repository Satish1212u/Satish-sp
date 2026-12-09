import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface YesCelebrationOverlayProps {
  active: boolean;
  burstKey: number;
}

interface FloatingSmiley {
  id: string;
  emoji: string;
  leftPercent: number;
  sizePx: number;
  duration: number;
  delay: number;
  driftX: number;
  rotate: number;
}

const HAPPY_SMILIES = ['😊', '🥰', '😍', '🥳', '😁', '💖', '🎉', '✨', '🥹', '❤️'];

function createAmbientSmilies(): FloatingSmiley[] {
  return Array.from({ length: 24 }, (_, i) => ({
    id: `ambient-${i}`,
    emoji: HAPPY_SMILIES[i % HAPPY_SMILIES.length],
    leftPercent: 4 + ((i * 19.3) % 92),
    sizePx: 22 + (i % 4) * 7,
    duration: 5.5 + (i % 5) * 1.1,
    delay: (i % 8) * 0.65,
    driftX: ((i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 14)),
    rotate: (i % 2 === 0 ? 1 : -1) * (12 + (i % 3) * 8),
  }));
}

function createBurstSmilies(seed: number): FloatingSmiley[] {
  return Array.from({ length: 18 }, (_, i) => {
    const spread = (i / 17) * 84 + 8;
    return {
      id: `burst-${seed}-${i}`,
      emoji: HAPPY_SMILIES[(i + seed) % HAPPY_SMILIES.length],
      leftPercent: spread,
      sizePx: 26 + (i % 3) * 8,
      duration: 2.6 + (i % 4) * 0.45,
      delay: (i % 6) * 0.08,
      driftX: (i % 2 === 0 ? 1 : -1) * (24 + (i % 5) * 14),
      rotate: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10),
    };
  });
}

export function YesCelebrationOverlay({ active, burstKey }: YesCelebrationOverlayProps) {
  const [ambientSmilies] = useState<FloatingSmiley[]>(() => createAmbientSmilies());
  const [burstSmilies, setBurstSmilies] = useState<FloatingSmiley[]>([]);

  useEffect(() => {
    if (!active) {
      setBurstSmilies([]);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const fresh = createBurstSmilies(burstKey + 1);
    setBurstSmilies(fresh);

    const timer = window.setTimeout(() => {
      setBurstSmilies([]);
    }, 3800);

    return () => clearTimeout(timer);
  }, [active, burstKey]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden select-none"
    >
      {/* Continuous joyful rising happy smilies */}
      {ambientSmilies.map((item) => (
        <motion.span
          key={item.id}
          initial={{ y: '108vh', x: 0, opacity: 0, scale: 0.7, rotate: 0 }}
          animate={{
            y: '-12vh',
            x: [0, item.driftX, -item.driftX * 0.6, item.driftX * 0.4],
            opacity: [0, 0.95, 0.92, 0],
            scale: [0.7, 1.08, 1, 0.88],
            rotate: [0, item.rotate, -item.rotate * 0.7, item.rotate * 0.5],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
          style={{
            left: `${item.leftPercent}%`,
            fontSize: `${item.sizePx}px`,
            textShadow: '0 4px 18px rgba(0,0,0,0.45)',
          }}
          className="absolute top-0 will-change-transform"
        >
          {item.emoji}
        </motion.span>
      ))}

      {/* Celebratory fountain burst of happy smilies on YES & on button click */}
      <AnimatePresence>
        {burstSmilies.map((item) => (
          <motion.span
            key={item.id}
            initial={{ y: '92vh', x: 0, opacity: 0, scale: 0.4, rotate: 0 }}
            animate={{
              y: ['92vh', '22vh', '8vh'],
              x: [0, item.driftX * 0.8, item.driftX * 1.3],
              opacity: [0, 1, 1, 0],
              scale: [0.4, 1.25, 1.05, 0.8],
              rotate: [0, item.rotate, item.rotate * 1.4],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              left: `${item.leftPercent}%`,
              fontSize: `${item.sizePx}px`,
              textShadow: '0 6px 22px rgba(223, 185, 119, 0.4)',
            }}
            className="absolute top-0 will-change-transform"
          >
            {item.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
