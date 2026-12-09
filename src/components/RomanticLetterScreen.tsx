import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface RomanticLetterScreenProps {
  onContinue: () => void;
}

const PARAGRAPH_ONE =
  'Saba, somewhere between our endless conversations, silly jokes, and the warmth of our beautiful friendship, you quietly became the most special person in my life.';
const PARAGRAPH_TWO =
  "Every time I talk to you, even my simplest days feel brighter. I don't know what tomorrow holds, Cutiee, but I know with all my heart that having you with me makes today — and every day ahead — more beautiful.";

const FULL_TEXT = `${PARAGRAPH_ONE}\n\n${PARAGRAPH_TWO}`;

export function RomanticLetterScreen({ onContinue }: RomanticLetterScreenProps) {
  const [visibleChars, setVisibleChars] = useState(0);
  const isComplete = visibleChars >= FULL_TEXT.length;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisibleChars(FULL_TEXT.length);
      return;
    }

    if (visibleChars >= FULL_TEXT.length) return;

    const currentChar = FULL_TEXT[visibleChars];
    let delay = 36;
    if (currentChar === '.' || currentChar === '\n') delay = 220;
    else if (currentChar === ',') delay = 140;

    const timer = window.setTimeout(() => {
      setVisibleChars((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [visibleChars]);

  const revealed = FULL_TEXT.slice(0, visibleChars);
  const [firstPart, secondPart] = revealed.split('\n\n');

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[1160px] flex-col justify-end px-4 pb-10 pt-56 sm:px-6 md:grid md:grid-cols-12 md:items-center md:gap-8 md:pt-8"
    >
      {/* Left column stays open on desktop so the blooming 3D crimson rose shines unobstructed */}
      <div className="hidden md:col-span-5 md:flex md:flex-col md:items-center md:justify-end md:self-end md:pb-8">
        <p className="font-script text-2xl text-[#edd29f]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
          Red &amp; pink roses blooming just for you, Cutiee
        </p>
      </div>

      {/* Right column (or lower half on mobile): Handcrafted Ivory Cotton Love Letter */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="md:col-span-7"
      >
        <article className="parchment-paper relative mx-auto w-full max-w-[560px] rounded-[6px] border border-[#d6b995] p-6 shadow-[0_28px_72px_rgba(0,0,0,0.62)] sm:p-10">
          {/* Delicate antique gold inner hairline frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[3px] border border-[#c79a51]/35"
          />

          <div className="relative z-10">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#c79a51]/25 pb-4">
              <h2 className="font-script text-[2.25rem] leading-none text-[#8f142a] sm:text-[2.6rem]">
                Dearest Saba,
              </h2>
              <span className="font-display text-xs italic tracking-[0.14em] text-[#7a5640]">
                With all my heart
              </span>
            </div>

            {/* Typewriter Letter Body */}
            <div
              onClick={() => {
                if (!isComplete) setVisibleChars(FULL_TEXT.length);
              }}
              className="mt-6 min-h-[175px] space-y-5 font-display text-[1.28rem] leading-[1.68] text-[#2b121b] sm:min-h-[195px] sm:text-[1.42rem]"
            >
              <p>
                {firstPart}
                {!isComplete && secondPart === undefined && (
                  <span aria-hidden="true" className="typewriter-caret" />
                )}
              </p>

              {secondPart !== undefined && (
                <p>
                  {secondPart}
                  {!isComplete && <span aria-hidden="true" className="typewriter-caret" />}
                </p>
              )}
            </div>

            {/* Handwritten Signature + Continue Action */}
            <div className="mt-8 flex flex-col gap-5 border-t border-[#c79a51]/25 pt-5 sm:flex-row sm:items-end sm:justify-between">
              <motion.div
                initial={false}
                animate={{ opacity: isComplete ? 1 : 0.25 }}
                transition={{ duration: 0.6 }}
              >
                <p className="font-display text-sm italic text-[#6d4537]">Forever grateful for you,</p>
                <p className="mt-0.5 font-script text-[2rem] leading-tight text-[#8f142a]">
                  Satish
                </p>
              </motion.div>

              <div className="flex items-center gap-3">
                {!isComplete ? (
                  <button
                    type="button"
                    onClick={() => setVisibleChars(FULL_TEXT.length)}
                    className="min-h-[44px] cursor-pointer px-4 py-2 font-sans-ui text-xs font-medium text-[#7a4b3c] underline underline-offset-4 transition-colors hover:text-[#2b121b] whitespace-nowrap shrink-0"
                  >
                    Reveal full note
                  </button>
                ) : (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    onClick={onContinue}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#dfb977]/60 bg-[#9b162f] px-6 py-2.5 font-sans-ui text-sm font-medium text-[#fbf4ec] shadow-[0_10px_26px_rgba(155,22,47,0.35)] transition-all duration-200 hover:bg-[#b51c39] active:scale-[0.98] whitespace-nowrap shrink-0"
                  >
                    <span>One Question for You</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </article>
      </motion.div>
    </motion.section>
  );
}
