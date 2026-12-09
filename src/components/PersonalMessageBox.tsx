import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Send, Check } from 'lucide-react';

interface PersonalMessageBoxProps {
  onSendMessage: (message: string) => Promise<void>;
  variant?: 'celebration' | 'calm';
}

export function PersonalMessageBox({
  onSendMessage,
  variant = 'celebration',
}: PersonalMessageBoxProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const MAX_LEN = 1200;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || isSending) return;

    setError(null);
    setIsSending(true);
    try {
      await onSendMessage(trimmed);
      setSentMessages((prev) => [...prev, trimmed]);
      setMessage('');
    } catch {
      setError('Could not save your note just now. Please try sending it again.');
    } finally {
      setIsSending(false);
    }
  };

  const borderClass =
    variant === 'celebration'
      ? 'border-[#dfb977]/35 bg-[#1b0b11]/90'
      : 'border-[#e5d1bc]/25 bg-[#1a0b10]/90';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.25 }}
      className={`mx-auto mt-6 w-full max-w-[540px] rounded-xl border p-5 text-left shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-6 ${borderClass}`}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <label
            htmlFor="saba-personal-message"
            className="font-display text-lg font-medium text-[#fbf4ec] sm:text-xl"
          >
            Is there anything you want to tell me?
          </label>
          <span className="font-sans-ui text-xs tabular-nums text-[#f3b8c5]/65">
            {message.length}/{MAX_LEN}
          </span>
        </div>

        <textarea
          id="saba-personal-message"
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX_LEN))}
          rows={3}
          placeholder="Write whatever is in your heart, Cutiee..."
          className="w-full resize-none rounded-lg border border-[#dfb977]/25 bg-[#12060a]/85 px-4 py-3 font-sans-ui text-[0.95rem] leading-relaxed text-[#fbf4ec] placeholder:text-[#f3b8c5]/40 focus:border-[#dfb977]/70 focus:outline-none"
        />

        {error && (
          <p role="alert" className="text-xs text-[#f89aa8]">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#f3b8c5]/65">
            Optional — shared privately with Satish.
          </p>
          <button
            type="submit"
            disabled={!message.trim() || isSending}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#dfb977]/50 bg-[#a81833] px-6 py-2.5 font-sans-ui text-sm font-medium text-[#fbf4ec] transition-all duration-200 hover:bg-[#c01e3c] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{isSending ? 'Sending...' : 'Send Message'}</span>
          </button>
        </div>
      </form>

      {sentMessages.length > 0 && (
        <div className="mt-4 border-t border-[#dfb977]/20 pt-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#edd29f]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {sentMessages.length === 1
                ? 'Your note has been saved for Satish.'
                : `${sentMessages.length} notes saved for Satish.`}
            </span>
          </div>
          <p className="mt-1.5 font-display text-base italic text-[#f8d4dc]/90">
            “{sentMessages[sentMessages.length - 1]}”
          </p>
        </div>
      )}
    </motion.div>
  );
}
