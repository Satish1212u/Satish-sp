import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';
import type { ProposalStage } from '../three/RomanticSceneCanvas';
import { PersonalMessageBox } from './PersonalMessageBox';

interface ProposalStageOverlayProps {
  stage: ProposalStage;
  isSubmitting: boolean;
  onClickYes: () => void;
  onClickInitialNo: () => void;
  onClickLetMeThink: () => void;
  onClickFinalFriends: () => void;
  onReturnToProposal: () => void;
  onSendMessage: (message: string) => Promise<void>;
  onLaunchFirework: () => void;
}

export function ProposalStageOverlay({
  stage,
  isSubmitting,
  onClickYes,
  onClickInitialNo,
  onClickLetMeThink,
  onClickFinalFriends,
  onReturnToProposal,
  onSendMessage,
  onLaunchFirework,
}: ProposalStageOverlayProps) {
  return (
    <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[920px] flex-col items-center justify-end px-4 pb-8 pt-[42vh] sm:px-6 sm:pb-12 sm:pt-[46vh]">
      <AnimatePresence mode="wait">
        {/* STAGE 3: MAIN PROPOSAL */}
        {stage === 'proposal' && (
          <motion.div
            key="proposal-card"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[640px] rounded-2xl border border-[#dfb977]/32 bg-[#18090e]/88 px-6 py-7 text-center shadow-[0_28px_72px_rgba(0,0,0,0.62)] sm:px-10 sm:py-8"
          >
            {/* Delicate gold-foil corner accents */}
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#dfb977]/45" />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#dfb977]/45" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#dfb977]/45" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#dfb977]/45" />

            <p className="font-script text-2xl text-[#edd29f] sm:text-3xl">
              My dearest Cutiee
            </p>
            <h1 className="text-balance mt-2 font-display text-[2.2rem] font-medium leading-[1.15] tracking-[0.01em] text-[#fbf4ec] sm:text-[3.1rem]">
              Saba, will you be mine forever?
            </h1>

            {/* Clear transparency disclosure BEFORE she responds */}
            <p className="mx-auto mt-4 max-w-[490px] font-sans-ui text-xs leading-relaxed text-[#f3b8c5]/80 sm:text-[0.8rem]">
              Before you respond: your choices and any message you choose to share will be
              saved so Satish can read them. No location or device information is collected.
            </p>

            <div className="mt-6 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClickYes}
                className="group relative inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#dfb977]/70 bg-[#b21a35] px-10 py-3 font-sans-ui text-base font-medium tracking-[0.02em] text-[#fbf4ec] shadow-[0_14px_38px_rgba(178,26,53,0.48)] transition-all duration-200 hover:bg-[#c92240] hover:shadow-[0_18px_46px_rgba(201,34,64,0.65)] active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:min-w-[180px] whitespace-nowrap shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#fff0d4]/28 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <span className="relative z-10">YES ❤️</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClickInitialNo}
                className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center rounded-full border border-[#e5d1bc]/35 bg-[#241017]/90 px-10 py-3 font-sans-ui text-base font-medium tracking-[0.02em] text-[#f3e6d7] transition-all duration-200 hover:border-[#e5d1bc]/60 hover:bg-[#311620] active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:min-w-[160px] whitespace-nowrap shrink-0"
              >
                NO
              </button>
            </div>
          </motion.div>
        )}

        {/* STAGE 3B: GENTLE PLAYFUL FOLLOW-UP WHEN NO IS CLICKED */}
        {stage === 'think_again' && (
          <motion.div
            key="think-again-card"
            initial={{ opacity: 0, scale: 0.96, rotate: -1.2 }}
            animate={{ opacity: 1, scale: 1, rotate: [0, -1.2, 1.2, -0.5, 0] }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[640px] rounded-2xl border border-[#dfb977]/30 bg-[#190a0f]/90 px-6 py-7 text-center shadow-[0_28px_72px_rgba(0,0,0,0.62)] sm:px-10 sm:py-8"
          >
            <h2 className="text-balance font-display text-[1.95rem] font-medium leading-[1.22] text-[#fbf4ec] sm:text-[2.5rem]">
              Yrr please, kya tum mera heart break karna chahti ho? 🥺 Think again...
            </h2>
            <p className="mx-auto mt-3 max-w-[460px] font-sans-ui text-sm leading-relaxed text-[#f3b8c5]/85">
              Ek baar aur soch lo na, Cutiee — Satish really means every single word from the heart. ❤️
            </p>

            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClickLetMeThink}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-[#dfb977]/45 bg-[#29121a] px-6 py-2.5 font-sans-ui text-sm font-medium text-[#edd29f] transition-all duration-200 hover:bg-[#381924] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                Let me think
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClickYes}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-[#dfb977]/65 bg-[#b21a35] px-8 py-2.5 font-sans-ui text-sm font-medium text-[#fbf4ec] shadow-[0_12px_30px_rgba(178,26,53,0.45)] transition-all duration-200 hover:bg-[#c92240] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                Yes ❤️
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClickFinalFriends}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full border border-[#e5d1bc]/35 bg-[#220e15] px-6 py-2.5 font-sans-ui text-sm font-medium text-[#f3e6d7] transition-all duration-200 hover:border-[#e5d1bc]/60 hover:bg-[#2f151e] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                No, let&apos;s stay friends
              </button>
            </div>
          </motion.div>
        )}

        {/* STAGE 4C: LET ME THINK RESPONSE */}
        {stage === 'let_me_think' && (
          <motion.div
            key="let-me-think-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[620px] text-center"
          >
            <div className="rounded-2xl border border-[#dfb977]/28 bg-[#18090e]/88 px-6 py-7 shadow-[0_28px_72px_rgba(0,0,0,0.6)] sm:px-9 sm:py-8">
              <p className="font-script text-2xl text-[#edd29f] sm:text-3xl">Take your time, Cutiee</p>
              <h2 className="text-balance mt-2 font-display text-[1.85rem] font-normal leading-[1.3] text-[#fbf4ec] sm:text-[2.3rem]">
                Take all the time you need. Whenever you feel ready, my heart and my honesty are right here.
              </h2>

              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={onReturnToProposal}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#dfb977]/35 bg-[#261118] px-5 py-2 font-sans-ui text-xs font-medium text-[#edd29f] transition-colors hover:bg-[#351822] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to the Question</span>
                </button>
              </div>
            </div>

            <PersonalMessageBox onSendMessage={onSendMessage} variant="calm" />
          </motion.div>
        )}

        {/* STAGE 4A: YES CELEBRATION */}
        {stage === 'celebration_yes' && (
          <motion.div
            key="celebration-yes-card"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[660px] text-center"
          >
            <div className="relative rounded-2xl border border-[#dfb977]/48 bg-[#1a0a10]/88 px-6 py-7 shadow-[0_30px_80px_rgba(0,0,0,0.65)] sm:px-10 sm:py-9">
              <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#dfb977]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#dfb977]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#dfb977]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#dfb977]/55" />

              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
                aria-label="Happy celebration smilies"
                className="mb-3 flex items-center justify-center gap-2.5 text-2xl sm:gap-3.5 sm:text-3xl"
              >
                <motion.span
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0 }}
                >
                  🥰
                </motion.span>
                <motion.span
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
                >
                  😊
                </motion.span>
                <motion.span
                  animate={{ y: [0, -9, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                >
                  🥳
                </motion.span>
                <motion.span
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
                >
                  😍
                </motion.span>
                <motion.span
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                >
                  💖
                </motion.span>
              </motion.div>

              <p className="font-script text-3xl text-[#edd29f] sm:text-[2.4rem]">
                Saba &amp; Satish — Forever
              </p>

              <h1 className="text-balance mt-2.5 font-display text-[1.95rem] font-medium leading-[1.24] text-[#fbf4ec] sm:text-[2.65rem]">
                You just made an ordinary day the most beautiful memory of my life, Cutiee. ❤️
              </h1>

              <p className="mt-2.5 font-sans-ui text-xs tracking-[0.02em] text-[#f8d4dc]/85 sm:text-[0.82rem]">
                A bouquet of red &amp; pink roses, lilies, tulips &amp; lavender — just for you 💐
              </p>

              <div className="mt-5 flex flex-col items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onLaunchFirework}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#dfb977]/55 bg-[#2a111a] px-5 py-2 font-sans-ui text-xs font-medium text-[#edd29f] transition-all duration-200 hover:bg-[#3b1824] active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Celebrate More 🎉😊</span>
                </button>
                <p className="font-sans-ui text-[0.72rem] text-[#f3b8c5]/70">
                  Tap anywhere on the night sky for more heart fireworks
                </p>
              </div>
            </div>

            <PersonalMessageBox onSendMessage={onSendMessage} variant="celebration" />
          </motion.div>
        )}

        {/* STAGE 4B: FRIENDSHIP RESPONSE */}
        {stage === 'friendship' && (
          <motion.div
            key="friendship-card"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[640px] text-center"
          >
            <div className="rounded-2xl border border-[#e5d1bc]/28 bg-[#180a0f]/88 px-6 py-7 shadow-[0_28px_72px_rgba(0,0,0,0.6)] sm:px-10 sm:py-9">
              <p className="font-script text-3xl text-[#f3b8c5] sm:text-[2.3rem]">
                Always Wishing You Joy
              </p>

              <h1 className="text-balance mt-2.5 font-display text-[1.85rem] font-normal leading-[1.3] text-[#fbf4ec] sm:text-[2.45rem]">
                Your happiness matters to me. Thank you for being honest, Saba. Our friendship is
                still special. ❤️
              </h1>
            </div>

            <PersonalMessageBox onSendMessage={onSendMessage} variant="calm" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
