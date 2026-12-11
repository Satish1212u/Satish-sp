import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';

interface GlowingGiftBoxProps {
  onOpen: () => void;
  variant?: 'section' | 'floating';
}

/**
 * Handcrafted luxury burgundy & antique-gold glowing gift box.
 * Clicking triggers a smooth GSAP lid-lift & golden light burst before transitioning
 * into the "For My Favourite Cutie" cinematic romantic sanctuary.
 */
export function GlowingGiftBox({ onOpen, variant = 'section' }: GlowingGiftBoxProps) {
  const [isUnwrapping, setIsUnwrapping] = useState(false);
  const lidRef = useRef<SVGGElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const handleClick = () => {
    if (isUnwrapping) return;
    setIsUnwrapping(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onOpen();
      setTimeout(() => setIsUnwrapping(false), 600);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onOpen();
        // Reset state quietly after transition completes so returning still shows intact box
        setTimeout(() => {
          if (lidRef.current) {
            gsap.set(lidRef.current, { y: 0, rotate: 0, opacity: 1 });
          }
          if (glowRef.current) {
            gsap.set(glowRef.current, { scale: 1, opacity: 0.72 });
          }
          if (boxRef.current) {
            gsap.set(boxRef.current, { scale: 1 });
          }
          setIsUnwrapping(false);
        }, 700);
      },
    });

    // 1. Anticipation squeeze
    tl.to(boxRef.current, {
      scale: 0.94,
      duration: 0.16,
      ease: 'power2.in',
    });

    // 2. Lift lid gracefully & ignite warm golden radiance from inside
    tl.to(boxRef.current, {
      scale: 1.05,
      duration: 0.36,
      ease: 'back.out(1.6)',
    });

    tl.to(
      lidRef.current,
      {
        y: -26,
        rotate: -12,
        transformOrigin: '50% 50%',
        opacity: 0,
        duration: 0.52,
        ease: 'power3.out',
      },
      '<',
    );

    tl.to(
      glowRef.current,
      {
        scale: 1.85,
        opacity: 1,
        duration: 0.52,
        ease: 'power2.out',
      },
      '<',
    );
  };

  const renderLuxuryBoxSvg = (sizeClass: string) => (
    <svg
      viewBox="0 0 160 160"
      aria-hidden="true"
      className={`${sizeClass} drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] overflow-visible`}
    >
      <defs>
        <linearGradient id={`boxFront-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9c1630" />
          <stop offset="52%" stopColor="#720d22" />
          <stop offset="100%" stopColor="#430714" />
        </linearGradient>
        <linearGradient id={`boxSide-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#650c1f" />
          <stop offset="100%" stopColor="#2f050f" />
        </linearGradient>
        <linearGradient id={`lidTop-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b51c39" />
          <stop offset="60%" stopColor="#841128" />
          <stop offset="100%" stopColor="#580a1a" />
        </linearGradient>
        <linearGradient id={`goldRibbon-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff2d4" />
          <stop offset="35%" stopColor="#edd29f" />
          <stop offset="72%" stopColor="#c79a51" />
          <stop offset="100%" stopColor="#8d6528" />
        </linearGradient>
        <radialGradient id={`innerLight-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7e2" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#dfb977" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#dfb977" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Inner warm glow emanating from box rim */}
      <ellipse cx="80" cy="70" rx="44" ry="18" fill={`url(#innerLight-${variant})`} opacity="0.72" />

      {/* Gift Box Body */}
      <g>
        <rect
          x="32"
          y="70"
          width="96"
          height="68"
          rx="6"
          fill={`url(#boxFront-${variant})`}
          stroke="#dfb977"
          strokeOpacity="0.42"
          strokeWidth="1.2"
        />
        {/* Subtle velvet shading along right flank */}
        <rect x="98" y="70" width="30" height="68" rx="4" fill={`url(#boxSide-${variant})`} opacity="0.48" />
        {/* Fine antique-gold inner framing line */}
        <rect
          x="38"
          y="76"
          width="84"
          height="56"
          rx="3"
          fill="none"
          stroke="#edd29f"
          strokeOpacity="0.28"
          strokeWidth="0.9"
        />
        {/* Vertical champagne-gold satin ribbon */}
        <rect x="72" y="70" width="16" height="68" fill={`url(#goldRibbon-${variant})`} />
        <line x1="74" y1="70" x2="74" y2="138" stroke="#fff7e2" strokeOpacity="0.55" strokeWidth="0.8" />
        <line x1="86" y1="70" x2="86" y2="138" stroke="#7d5620" strokeOpacity="0.45" strokeWidth="0.8" />
      </g>

      {/* Gift Box Lid & Sculpted Satin Bow (animates cleanly upward on click) */}
      <g ref={lidRef}>
        {/* Lid overhang */}
        <rect
          x="26"
          y="52"
          width="108"
          height="22"
          rx="5"
          fill={`url(#lidTop-${variant})`}
          stroke="#edd29f"
          strokeOpacity="0.58"
          strokeWidth="1.2"
        />
        {/* Lid gold highlight rim */}
        <line x1="30" y1="56" x2="130" y2="56" stroke="#fff1d2" strokeOpacity="0.35" strokeWidth="1" />
        {/* Lid vertical ribbon band */}
        <rect x="71" y="52" width="18" height="22" fill={`url(#goldRibbon-${variant})`} />

        {/* Left Satin Bow Loop */}
        <path
          d="M78 52 C58 46, 38 30, 48 18 C57 8, 74 26, 79 48 Z"
          fill={`url(#goldRibbon-${variant})`}
          stroke="#fff6df"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        {/* Right Satin Bow Loop */}
        <path
          d="M82 52 C102 46, 122 30, 112 18 C103 8, 86 26, 81 48 Z"
          fill={`url(#goldRibbon-${variant})`}
          stroke="#fff6df"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        {/* Inner Soft Rose-Gold Ribbon Folds */}
        <path
          d="M78 50 C64 44, 52 34, 58 26 C64 20, 74 32, 78 46 Z"
          fill="#f3b8c5"
          opacity="0.32"
        />
        <path
          d="M82 50 C96 44, 108 34, 102 26 C96 20, 86 32, 82 46 Z"
          fill="#f3b8c5"
          opacity="0.32"
        />
        {/* Central Satin Knot */}
        <ellipse
          cx="80"
          cy="49"
          rx="9"
          ry="7"
          fill={`url(#goldRibbon-${variant})`}
          stroke="#fff7e2"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      </g>

      {/* Delicate Ambient Star Glints */}
      <g fill="#fff2d2">
        <path d="M24 36 L26 42 L32 44 L26 46 L24 52 L22 46 L16 44 L22 42 Z" opacity="0.82" />
        <path d="M138 30 L139.5 34.5 L144 36 L139.5 37.5 L138 42 L136.5 37.5 L132 36 L136.5 34.5 Z" opacity="0.78" />
        <path d="M136 88 L137.2 91.5 L140.5 92.5 L137.2 93.5 L136 97 L134.8 93.5 L131.5 92.5 L134.8 91.5 Z" opacity="0.65" />
      </g>
    </svg>
  );

  if (variant === 'floating') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.92 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6"
      >
        <button
          type="button"
          onClick={handleClick}
          disabled={isUnwrapping}
          aria-label="Open A little surprise for you, cutie"
          className="group relative flex cursor-pointer items-center gap-3 rounded-2xl border border-[#dfb977]/48 bg-[#1a0a10]/92 px-3.5 py-2.5 text-left shadow-[0_18px_46px_rgba(0,0,0,0.68)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#edd29f]/80 hover:bg-[#240d16]/95 active:scale-[0.98]"
        >
          {/* Warm golden halo behind icon */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 -z-10 rounded-3xl opacity-70 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle at 28% 50%, rgba(237, 210, 159, 0.36) 0%, rgba(178, 26, 53, 0.22) 52%, transparent 76%)',
            }}
          />

          <motion.div
            ref={boxRef}
            animate={{ y: [0, -3.5, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="shrink-0"
          >
            {renderLuxuryBoxSvg('h-12 w-12 sm:h-14 sm:w-14')}
          </motion.div>

          <div className="pr-1">
            <p className="font-script text-[1.15rem] leading-none text-[#edd29f] sm:text-[1.3rem]">
              For My Favourite Cutie
            </p>
            <p className="mt-1 font-display text-[0.86rem] italic leading-tight text-[#fbf4ec] sm:text-[0.94rem]">
              A little surprise for you, cutie
            </p>
          </div>
        </button>
      </motion.div>
    );
  }

  return (
    <section
      id="for-my-favourite-cutie"
      aria-labelledby="cutie-section-heading"
      className="relative z-10 mx-auto flex w-full max-w-[920px] flex-col items-center px-5 pb-24 pt-12 text-center sm:px-8 sm:pb-28 sm:pt-16"
    >
      {/* Subtle hairline antique-gold divider separating from existing flow */}
      <div className="mb-12 flex w-full max-w-[360px] items-center gap-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#dfb977]/40 to-transparent" />
        <span className="font-script text-xl text-[#edd29f]/85">✦</span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#dfb977]/40 to-transparent" />
      </div>

      <p className="font-display text-xs italic tracking-[0.22em] text-[#f3b8c5]/80">
        A Quiet Keepsake From Satish
      </p>
      <h2
        id="cutie-section-heading"
        className="text-balance mt-2.5 font-script text-[2.85rem] leading-[1.08] text-[#edd29f] sm:text-[3.75rem]"
      >
        For My Favourite Cutie
      </h2>

      {/* Centerpiece Glowing Gift Box Button */}
      <button
        type="button"
        onClick={handleClick}
        disabled={isUnwrapping}
        className="group relative mt-10 flex cursor-pointer flex-col items-center focus-visible:outline-none"
      >
        {/* Warm layered antique-gold & rose aura */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-75 transition-transform duration-500 group-hover:scale-110"
          style={{
            background:
              'radial-gradient(circle, rgba(237, 210, 159, 0.42) 0%, rgba(178, 26, 53, 0.22) 48%, transparent 74%)',
          }}
        />

        <motion.div
          ref={boxRef}
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative transition-transform duration-300 group-hover:scale-105"
        >
          {renderLuxuryBoxSvg('h-36 w-36 sm:h-44 sm:w-44')}
        </motion.div>

        <span className="mt-5 font-display text-[1.45rem] italic leading-snug text-[#fbf4ec] transition-colors duration-200 group-hover:text-[#edd29f] sm:text-[1.75rem]">
          A little surprise for you, cutie
        </span>
        <span className="mt-2 font-sans-ui text-xs tracking-[0.06em] text-[#f3b8c5]/78 underline decoration-[#dfb977]/45 underline-offset-4 transition-colors group-hover:text-[#fbf4ec]">
          {isUnwrapping ? 'Unwrapping your surprise...' : 'Tap the glowing gift box to open'}
        </span>
      </button>
    </section>
  );
}
