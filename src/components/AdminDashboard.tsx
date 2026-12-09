import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  Lock,
  LogOut,
  ArrowLeft,
  RefreshCw,
  Download,
  Trash2,
  KeyRound,
  Check,
  Clock,
  MessageSquareHeart,
} from 'lucide-react';
import {
  buildSessionSummaries,
  clearAllRecordedEvents,
  isAdminAuthedInSession,
  signOutAdminSession,
  updateAdminPasscode,
  verifyAdminPasscode,
  type SessionSummary,
} from '../store/responseStore';

interface AdminDashboardProps {
  onClose: () => void;
}

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(d);
  } catch {
    return iso;
  }
}

export function AdminDashboard({ onClose }: AdminDashboardProps) {
  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthedInSession());
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const [showPasscodeChange, setShowPasscodeChange] = useState(false);
  const [newPasscode, setNewPasscode] = useState('');
  const [passcodeStatus, setPasscodeStatus] = useState<string | null>(null);

  const loadSessions = () => {
    const list = buildSessionSummaries();
    setSessions(list);
    setSelectedSessionId((prev) => {
      if (prev && list.some((s) => s.sessionId === prev)) return prev;
      return list[0]?.sessionId ?? null;
    });
  };

  useEffect(() => {
    if (authed) {
      loadSessions();
    }
  }, [authed]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim() || verifying) return;
    setVerifying(true);
    setAuthError(null);
    try {
      const ok = await verifyAdminPasscode(passcodeInput);
      if (ok) {
        setAuthed(true);
        setPasscodeInput('');
      } else {
        setAuthError('Incorrect passcode. Please try again.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleSignOut = () => {
    signOutAdminSession();
    setAuthed(false);
    setPasscodeInput('');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(sessions, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saba-proposal-responses-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearAllRecordedEvents();
    setConfirmClear(false);
    loadSessions();
  };

  const handleSaveNewPasscode = async (e: FormEvent) => {
    e.preventDefault();
    setPasscodeStatus(null);
    try {
      await updateAdminPasscode(newPasscode);
      setNewPasscode('');
      setPasscodeStatus('Admin passcode updated.');
      setTimeout(() => {
        setShowPasscodeChange(false);
        setPasscodeStatus(null);
      }, 1200);
    } catch (err) {
      setPasscodeStatus(err instanceof Error ? err.message : 'Unable to update passcode.');
    }
  };

  const activeSession =
    sessions.find((s) => s.sessionId === selectedSessionId) ?? sessions[0] ?? null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#12070b]/96 px-4 py-6 sm:px-8 sm:py-10"
    >
      <div className="mx-auto w-full max-w-[1040px]">
        {/* Clean 2-side Dashboard Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dfb977]/20 pb-5">
          <div>
            <h1 className="font-display text-2xl font-medium text-[#fbf4ec] sm:text-3xl">
              Satish&apos;s Private Response Ledger
            </h1>
            <p className="mt-1 font-sans-ui text-xs text-[#f3b8c5]/70">
              Chronological proposal history · Anonymous sessions only · Zero location or device tracking
            </p>
          </div>

          <div className="flex items-center gap-3">
            {authed && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#e5d1bc]/20 bg-[#1e0d13] px-4 py-2 font-sans-ui text-xs font-medium text-[#f3e6d7] transition-colors hover:bg-[#2c141c] whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#dfb977]/35 bg-[#261118] px-4 py-2 font-sans-ui text-xs font-medium text-[#edd29f] transition-colors hover:bg-[#351822] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Proposal</span>
            </button>
          </div>
        </div>

        {!authed ? (
          /* Password Gate */
          <div className="mx-auto mt-14 max-w-[420px] rounded-2xl border border-[#dfb977]/25 bg-[#1a0a10] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfb977]/35 bg-[#281119] text-[#edd29f]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-medium text-[#fbf4ec]">
                  Administrator Access
                </h2>
                <p className="font-sans-ui text-xs text-[#f3b8c5]/70">
                  Enter your passcode to read Saba&apos;s responses.
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode-input"
                  className="block font-sans-ui text-xs font-medium text-[#f3e6d7]/85"
                >
                  Passcode
                </label>
                <input
                  id="admin-passcode-input"
                  type="password"
                  autoComplete="current-password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#dfb977]/25 bg-[#12060a] px-4 py-2.5 font-sans-ui text-sm text-[#fbf4ec] placeholder:text-[#f3b8c5]/35 focus:border-[#dfb977]/70 focus:outline-none"
                />
              </div>

              {authError && (
                <p role="alert" className="font-sans-ui text-xs text-[#f89aa8]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifying || !passcodeInput.trim()}
                className="min-h-[46px] w-full cursor-pointer rounded-lg border border-[#dfb977]/55 bg-[#a81833] px-5 py-2.5 font-sans-ui text-sm font-medium text-[#fbf4ec] transition-colors hover:bg-[#c01e3c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying ? 'Verifying...' : 'Unlock Dashboard'}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard Content */
          <div className="mt-7 space-y-8">
            {/* Utility Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 font-sans-ui text-xs text-[#f3b8c5]/75">
                <span className="tabular-nums">
                  {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} recorded
                </span>
                <span aria-hidden="true">·</span>
                <span>Stored privately in browser storage</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={loadSessions}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#e5d1bc]/20 bg-[#1c0c12] px-3.5 py-2 font-sans-ui text-xs text-[#f3e6d7] transition-colors hover:bg-[#2a121b] whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPasscodeChange((v) => !v)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#e5d1bc]/20 bg-[#1c0c12] px-3.5 py-2 font-sans-ui text-xs text-[#f3e6d7] transition-colors hover:bg-[#2a121b] whitespace-nowrap shrink-0"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Change Passcode</span>
                </button>

                {sessions.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#e5d1bc]/20 bg-[#1c0c12] px-3.5 py-2 font-sans-ui text-xs text-[#f3e6d7] transition-colors hover:bg-[#2a121b] whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Export JSON</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleClearHistory}
                      onBlur={() => setConfirmClear(false)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#c92240]/35 bg-[#2a0f17] px-3.5 py-2 font-sans-ui text-xs text-[#f8b2be] transition-colors hover:bg-[#3d1420] whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{confirmClear ? 'Confirm Clear All' : 'Clear Test Data'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Optional Change Passcode Inline Panel */}
            {showPasscodeChange && (
              <form
                onSubmit={handleSaveNewPasscode}
                className="flex flex-col gap-3 rounded-xl border border-[#dfb977]/25 bg-[#1b0b11] p-5 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <label
                    htmlFor="new-admin-passcode"
                    className="block font-sans-ui text-xs font-medium text-[#edd29f]"
                  >
                    New Administrator Passcode (min. 4 characters)
                  </label>
                  <input
                    id="new-admin-passcode"
                    type="password"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="Enter new passcode"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#dfb977]/25 bg-[#12060a] px-3.5 py-2 font-sans-ui text-sm text-[#fbf4ec] focus:border-[#dfb977]/70 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#dfb977]/50 bg-[#a81833] px-5 py-2 font-sans-ui text-xs font-medium text-[#fbf4ec] hover:bg-[#c01e3c] whitespace-nowrap shrink-0"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save Passcode</span>
                </button>
                {passcodeStatus && (
                  <p className="font-sans-ui text-xs text-[#edd29f]">{passcodeStatus}</p>
                )}
              </form>
            )}

            {sessions.length === 0 ? (
              <div className="rounded-2xl border border-[#dfb977]/20 bg-[#1a0a10] p-10 text-center">
                <p className="font-display text-2xl text-[#fbf4ec]">No responses recorded yet</p>
                <p className="mx-auto mt-2 max-w-[440px] font-sans-ui text-sm leading-relaxed text-[#f3b8c5]/70">
                  Once Saba opens the love letter and shares her response, her initial click,
                  complete timeline, final answer, and any personal note will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Session Switcher if multiple sessions exist */}
                {sessions.length > 1 && (
                  <div className="flex flex-wrap items-center gap-2 border-b border-[#dfb977]/15 pb-4">
                    <span className="mr-2 font-sans-ui text-xs text-[#f3b8c5]/70">Sessions:</span>
                    {sessions.map((s, idx) => (
                      <button
                        key={s.sessionId}
                        type="button"
                        onClick={() => setSelectedSessionId(s.sessionId)}
                        className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 font-sans-ui text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                          activeSession?.sessionId === s.sessionId
                            ? 'bg-[#a81833] text-[#fbf4ec]'
                            : 'bg-[#1f0d14] text-[#f3e6d7]/75 hover:bg-[#2d131d]'
                        }`}
                      >
                        Visit {sessions.length - idx} · {s.sessionId.slice(0, 10)}
                      </button>
                    ))}
                  </div>
                )}

                {activeSession && (
                  <>
                    {/* Key Summary Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-xl border border-[#dfb977]/22 bg-[#1a0b10] p-5">
                        <p className="font-sans-ui text-xs text-[#f3b8c5]/70">Initial Response</p>
                        <p className="mt-2 font-display text-2xl font-medium text-[#fbf4ec]">
                          {activeSession.initialResponse}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#dfb977]/22 bg-[#1a0b10] p-5">
                        <p className="font-sans-ui text-xs text-[#f3b8c5]/70">
                          Final Submitted Answer
                        </p>
                        <p className="mt-2 font-display text-2xl font-medium text-[#edd29f]">
                          {activeSession.finalAnswerLabel}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#dfb977]/22 bg-[#1a0b10] p-5">
                        <p className="font-sans-ui text-xs text-[#f3b8c5]/70">Last Activity</p>
                        <p className="mt-2 font-sans-ui text-sm font-medium tabular-nums text-[#fbf4ec]">
                          {formatDateTime(activeSession.lastUpdatedAt)}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#dfb977]/22 bg-[#1a0b10] p-5">
                        <p className="font-sans-ui text-xs text-[#f3b8c5]/70">
                          Anonymous Session ID
                        </p>
                        <p className="mt-2 font-mono text-sm tabular-nums text-[#f3e6d7]">
                          {activeSession.sessionId}
                        </p>
                      </div>
                    </div>

                    {/* Personal Message Section */}
                    <section className="rounded-xl border border-[#dfb977]/22 bg-[#1a0b10] p-6">
                      <div className="flex items-center gap-2.5 border-b border-[#dfb977]/15 pb-3.5">
                        <MessageSquareHeart className="h-4 w-4 text-[#edd29f]" aria-hidden="true" />
                        <h2 className="font-display text-xl font-medium text-[#fbf4ec]">
                          Personal Message
                        </h2>
                      </div>

                      {activeSession.personalMessages.length === 0 ? (
                        <p className="mt-4 font-sans-ui text-sm text-[#f3b8c5]/65">
                          No personal message submitted in this session yet.
                        </p>
                      ) : (
                        <div className="mt-4 space-y-4">
                          {activeSession.personalMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className="border-b border-[#dfb977]/12 pb-4 last:border-b-0 last:pb-0"
                            >
                              <p className="font-display text-xl italic leading-relaxed text-[#fbf4ec]">
                                “{msg.text}”
                              </p>
                              <p className="mt-1.5 font-sans-ui text-xs tabular-nums text-[#f3b8c5]/65">
                                Sent {formatDateTime(msg.timestamp)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Complete Chronological Response Timeline */}
                    <section className="rounded-xl border border-[#dfb977]/22 bg-[#1a0b10] p-6">
                      <div className="flex items-center justify-between gap-4 border-b border-[#dfb977]/15 pb-3.5">
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-[#edd29f]" aria-hidden="true" />
                          <h2 className="font-display text-xl font-medium text-[#fbf4ec]">
                            Complete Response Timeline
                          </h2>
                        </div>
                        <span className="font-sans-ui text-xs tabular-nums text-[#f3b8c5]/70">
                          {activeSession.events.length}{' '}
                          {activeSession.events.length === 1 ? 'event' : 'events'}
                        </span>
                      </div>

                      <ol className="mt-5 space-y-0 divide-y divide-[#dfb977]/12">
                        {activeSession.events.map((evt, index) => (
                          <li
                            key={evt.id}
                            className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
                          >
                            <div>
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono text-xs tabular-nums text-[#dfb977]/80">
                                  {String(index + 1).padStart(2, '0')}.
                                </span>
                                <span className="font-sans-ui text-sm font-medium text-[#fbf4ec]">
                                  {evt.label}
                                </span>
                              </div>
                              {evt.message && (
                                <p className="mt-1 pl-7 font-display text-base italic text-[#f8d4dc]/90">
                                  “{evt.message}”
                                </p>
                              )}
                            </div>

                            <time
                              dateTime={evt.timestamp}
                              className="pl-7 font-sans-ui text-xs tabular-nums text-[#f3b8c5]/70 sm:pl-0"
                            >
                              {formatDateTime(evt.timestamp)}
                            </time>
                          </li>
                        ))}
                      </ol>
                    </section>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
