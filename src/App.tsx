import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Lock } from 'lucide-react';
import { RomanticSceneCanvas, type ProposalStage } from './three/RomanticSceneCanvas';
import { EnvelopeScreen } from './components/EnvelopeScreen';
import { RomanticLetterScreen } from './components/RomanticLetterScreen';
import { ProposalStageOverlay } from './components/ProposalStageOverlay';
import { YesCelebrationOverlay } from './components/YesCelebrationOverlay';
import { TouchSparkCanvas } from './components/TouchSparkCanvas';
import { AdminDashboard } from './components/AdminDashboard';
import { romanticAudio } from './audio/romanticAudio';
import { recordProposalInteraction } from './store/responseStore';

export default function App() {
  const [stage, setStage] = useState<ProposalStage>('envelope');
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const [fireworkCoords, setFireworkCoords] = useState<{ x: number; y: number; seq: number } | null>(null);
  const [showAdmin, setShowAdmin] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin';
  });

  // Sync #admin URL hash
  useEffect(() => {
    const onHashChange = () => {
      setShowAdmin(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      romanticAudio.stopMusic();
    };
  }, []);

  const handleToggleAudio = () => {
    if (!romanticAudio.getIsPlaying() && romanticAudio.isMuted()) {
      romanticAudio.toggleMute();
      setIsMusicOn(true);
      return;
    }
    if (!romanticAudio.getIsPlaying()) {
      romanticAudio.startMusic(stage === 'celebration_yes' ? 'celebration' : 'intimate');
      setIsMusicOn(true);
    } else {
      const nowMuted = romanticAudio.toggleMute();
      setIsMusicOn(!nowMuted);
    }
  };

  const handleEnvelopeOpenStart = useCallback(() => {
    romanticAudio.playEnvelopeOpenSound();
    if (!romanticAudio.isMuted()) {
      const started = romanticAudio.startMusic('intimate');
      setIsMusicOn(started);
    }
    recordProposalInteraction('envelope_opened').catch(() => {});
  }, []);

  const handleEnvelopeOpenComplete = useCallback(() => {
    setStage('letter');
  }, []);

  const handleContinueToProposal = useCallback(() => {
    setStage('proposal');
  }, []);

  const handleClickYes = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await recordProposalInteraction('yes_clicked');
      await recordProposalInteraction('final_yes');
      romanticAudio.playCelebrationFanfare();
      if (!romanticAudio.isMuted()) {
        setIsMusicOn(true);
      }
      setStage('celebration_yes');
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting]);

  const handleClickInitialNo = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await recordProposalInteraction('no_clicked');
      setStage('think_again');
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting]);

  const handleClickLetMeThink = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await recordProposalInteraction('let_me_think_clicked');
      await recordProposalInteraction('final_let_me_think');
      setStage('let_me_think');
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting]);

  const handleClickFinalFriends = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await recordProposalInteraction('final_friends');
      romanticAudio.setMode('intimate');
      setStage('friendship');
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting]);

  const handleSendMessage = useCallback(async (message: string) => {
    await recordProposalInteraction('personal_message', { message });
  }, []);

  const handleFireworkPop = useCallback(() => {
    romanticAudio.playFireworkSparkle();
  }, []);

  const handleOpenAdmin = () => {
    setShowAdmin(true);
    if (window.location.hash !== '#admin') {
      window.history.replaceState(null, '', '#admin');
    }
  };

  const handleCloseAdmin = () => {
    setShowAdmin(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleSkyClick = (e: MouseEvent<HTMLDivElement>) => {
    if (stage !== 'celebration_yes' || showAdmin) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, form')) return;
    setFireworkCoords((prev) => ({
      x: e.clientX / window.innerWidth,
      y: e.clientY / window.innerHeight,
      seq: (prev?.seq ?? 0) + 1,
    }));
  };

  return (
    <div
      onClick={handleSkyClick}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#14080c] text-[#fbf4ec]"
    >
      {/* Persistent Cinematic Three.js 3D World */}
      <RomanticSceneCanvas
        stage={stage}
        onFireworkPop={handleFireworkPop}
        fireworkTrigger={fireworkTrigger}
        fireworkCoords={fireworkCoords}
      />

      {/* Happy Smilies & Joyful Celebration Burst when YES is clicked */}
      <YesCelebrationOverlay
        active={stage === 'celebration_yes'}
        burstKey={fireworkTrigger + (fireworkCoords?.seq ?? 0)}
      />

      {/* Interactive Romantic Touch Sparks on tap, click, and finger glide */}
      <TouchSparkCanvas />

      {/* Subtle warm radial candlelight glow & vignette for depth without blocking 3D roses */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] transition-opacity duration-1000"
        style={{
          background:
            stage === 'celebration_yes'
              ? 'radial-gradient(circle at 50% 34%, rgba(223, 185, 119, 0.14) 0%, rgba(178, 26, 53, 0.08) 38%, rgba(16, 6, 9, 0.72) 100%)'
              : 'radial-gradient(circle at 50% 38%, rgba(223, 185, 119, 0.07) 0%, rgba(20, 8, 12, 0.36) 70%, rgba(16, 6, 9, 0.78) 100%)',
        }}
      />

      {/* Minimal Top Bar (compact, single-line controls, zero pill clutter) */}
      <header className="relative z-20 mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-8">
        <span className="font-script text-[1.7rem] leading-none text-[#edd29f] whitespace-nowrap shrink-0 select-none">
          Saba &amp; Satish
        </span>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={isMusicOn ? 'Mute romantic music' : 'Play romantic music'}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#dfb977]/28 bg-[#1a0a10]/85 px-3.5 py-2 font-sans-ui text-xs font-medium text-[#f3e6d7] transition-colors hover:border-[#dfb977]/55 hover:bg-[#281019] whitespace-nowrap shrink-0"
          >
            {isMusicOn ? (
              <Volume2 className="h-3.5 w-3.5 text-[#edd29f]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#f3b8c5]/70" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isMusicOn ? 'Music On' : 'Music Off'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdmin}
            aria-label="Open Satish's private response dashboard"
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#e5d1bc]/20 bg-[#1a0a10]/80 px-3.5 py-2 font-sans-ui text-xs font-medium text-[#f3b8c5]/80 transition-colors hover:border-[#dfb977]/45 hover:text-[#fbf4ec] whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Satish</span>
          </button>
        </div>
      </header>

      {/* Main Interactive Experience */}
      <main className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {stage === 'envelope' && (
            <EnvelopeScreen
              key="stage-envelope"
              onOpenStart={handleEnvelopeOpenStart}
              onOpenComplete={handleEnvelopeOpenComplete}
            />
          )}

          {stage === 'letter' && (
            <RomanticLetterScreen
              key="stage-letter"
              onContinue={handleContinueToProposal}
            />
          )}

          {stage !== 'envelope' && stage !== 'letter' && (
            <ProposalStageOverlay
              key="stage-proposal-flow"
              stage={stage}
              isSubmitting={isSubmitting}
              onClickYes={handleClickYes}
              onClickInitialNo={handleClickInitialNo}
              onClickLetMeThink={handleClickLetMeThink}
              onClickFinalFriends={handleClickFinalFriends}
              onReturnToProposal={() => setStage('proposal')}
              onSendMessage={handleSendMessage}
              onLaunchFirework={() => setFireworkTrigger((n) => n + 1)}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Secure Password-Protected Admin Dashboard */}
      <AnimatePresence>
        {showAdmin && <AdminDashboard onClose={handleCloseAdmin} />}
      </AnimatePresence>
    </div>
  );
}
