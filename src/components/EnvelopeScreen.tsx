import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';

interface EnvelopeScreenProps {
  onOpenStart: () => void;
  onOpenComplete: () => void;
}

export function EnvelopeScreen({ onOpenStart, onOpenComplete }: EnvelopeScreenProps) {
  const [isOpening, setIsOpening] = useState(false);
  const envelopeRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const letterSheetRef = useRef<HTMLDivElement | null>(null);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    onOpenStart();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onOpenComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onOpenComplete();
      },
    });

    // 1. Gently lift & dissolve the crimson wax seal
    tl.to(sealRef.current, {
      scale: 1.18,
      opacity: 0,
      duration: 0.42,
      ease: 'power2.out',
    });

    // 2. Unfold the top triangular flap in 3D perspective
    tl.to(
      flapRef.current,
      {
        rotateX: -178,
        duration: 0.85,
        ease: 'power3.inOut',
      },
      '-=0.15',
    );

    // 3. Glide the ivory love letter gracefully upward out of the pocket
    tl.to(
      letterSheetRef.current,
      {
        y: -92,
        opacity: 1,
        duration: 0.78,
        ease: 'power3.out',
      },
      '-=0.35',
    );

    // 4. Dissolve the envelope smoothly into the blooming 3D rose scene
    tl.to(
      envelopeRef.current,
      {
        y: 26,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        ease: 'power2.in',
      },
      '+=0.12',
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex min-h-[calc(100vh-5rem)] w-full flex-col items-center justify-center px-5 py-8"
    >
      <div ref={envelopeRef} className="flex w-full max-w-[460px] flex-col items-center">
        {/* Handcrafted Sealed Ivory Envelope */}
        <div
          className="relative w-full max-w-[410px]"
          style={{ perspective: '1200px' }}
        >
          {/* Subtle warm candle glow behind envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-2xl opacity-60"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(223, 185, 119, 0.24) 0%, rgba(178, 26, 53, 0.12) 45%, transparent 72%)',
            }}
          />

          {/* Envelope Body */}
          <div className="parchment-envelope relative aspect-[1.52/1] w-full rounded-[6px] border border-[#d6b995] shadow-[0_28px_70px_rgba(0,0,0,0.68)]">
            {/* Inner rising letter peek */}
            <div
              ref={letterSheetRef}
              className="parchment-paper pointer-events-none absolute inset-x-5 top-4 bottom-4 z-10 flex flex-col items-center justify-start rounded-[3px] border border-[#e3ccb0] px-6 pt-5 opacity-95 shadow-md"
            >
              <span className="font-script text-2xl text-[#8f142a]">Dearest Cutiee,</span>
              <div className="mt-2 h-px w-16 bg-[#c79a51]/45" />
              <div className="mt-3 space-y-1.5 w-full max-w-[200px]">
                <div className="h-1.5 w-full rounded-full bg-[#2b121b]/10" />
                <div className="h-1.5 w-5/6 rounded-full bg-[#2b121b]/10" />
                <div className="h-1.5 w-4/6 rounded-full bg-[#2b121b]/10" />
              </div>
            </div>

            {/* Front lower pocket folds (SVG crisp diagonal linen creases) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 410 270"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-[5px]"
            >
              {/* Left side fold */}
              <polygon points="0,0 205,148 0,270" fill="#efe0ce" />
              {/* Right side fold */}
              <polygon points="410,0 205,148 410,270" fill="#ebdac6" />
              {/* Bottom fold */}
              <polygon points="0,270 205,126 410,270" fill="#f7ebdd" />
              {/* Hairline fold shadow lines */}
              <polyline
                points="0,270 205,126 410,270"
                fill="none"
                stroke="#d6b995"
                strokeWidth="1.2"
              />
              <line x1="0" y1="0" x2="205" y2="148" stroke="#d8be9e" strokeWidth="1" />
              <line x1="410" y1="0" x2="205" y2="148" stroke="#d8be9e" strokeWidth="1" />
              {/* Gold filigree inner frame */}
              <rect
                x="11"
                y="11"
                width="388"
                height="248"
                fill="none"
                stroke="#c79a51"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
            </svg>

            {/* Handwritten addressee inscription on lower pocket */}
            <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center">
              <p className="font-script text-[2rem] leading-none text-[#5d1223] sm:text-[2.25rem]">
                For Saba
              </p>
              <p className="mt-1 font-display text-xs tracking-[0.2em] text-[#7a5640]">
                From Satish
              </p>
            </div>

            {/* Top Triangular Flap (3D Animated on Open) */}
            <div
              ref={flapRef}
              className="absolute inset-x-0 top-0 z-30 h-[56%] origin-top"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 410 152"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(43,18,27,0.18)]"
              >
                <defs>
                  <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbf4ec" />
                    <stop offset="100%" stopColor="#eedcc8" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 410,0 205,148"
                  fill="url(#flapGrad)"
                  stroke="#d5b690"
                  strokeWidth="1.2"
                />
                <polyline
                  points="14,6 205,138 396,6"
                  fill="none"
                  stroke="#c79a51"
                  strokeOpacity="0.42"
                  strokeWidth="0.9"
                />
              </svg>
            </div>

            {/* Raised Crimson Wax Seal */}
            <div
              ref={sealRef}
              onClick={handleOpen}
              role="button"
              tabIndex={0}
              aria-label="Break wax seal and open love letter"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpen();
                }
              }}
              className="wax-seal group absolute left-1/2 top-[53%] z-40 flex h-[66px] w-[66px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e3627a]/35 transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[#f8c6d0]/30">
                <span className="font-script text-[1.75rem] leading-none text-[#f9dfd0] drop-shadow-sm select-none">
                  S
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Invitation Copy */}
        <div className="mt-9 text-center">
          <h1 className="text-balance font-display text-[1.85rem] font-normal leading-[1.28] tracking-[0.01em] text-[#fbf4ec] sm:text-[2.25rem]">
            Hey Saba, Satish has something special to tell you...
          </h1>

          <div className="mt-7 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleOpen}
              disabled={isOpening}
              className="group relative inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#dfb977]/65 bg-[#a81833] px-8 py-3 font-sans-ui text-[0.95rem] font-medium tracking-[0.02em] text-[#fbf4ec] shadow-[0_14px_34px_rgba(168,24,51,0.45)] transition-all duration-200 hover:bg-[#bf1e3c] hover:shadow-[0_18px_44px_rgba(191,30,60,0.62)] active:scale-[0.98] disabled:cursor-default disabled:opacity-75 whitespace-nowrap shrink-0"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#fff0d4]/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <span className="relative z-10">{isOpening ? 'Opening...' : 'Open My Heart ❤️'}</span>
            </button>
            <p className="text-xs text-[#f3b8c5]/75">
              Tap the seal or button to unfold your letter, Cutiee
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
