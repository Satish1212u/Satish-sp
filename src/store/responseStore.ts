/**
 * Privacy-First Chronological Proposal Response Store & Secure Passcode Gate.
 *
 * Preserves every proposal interaction chronologically without overwriting earlier choices.
 * Stores ONLY anonymous session ID, interaction type, optional personal message, and timestamp.
 * Never collects location, IP addresses, device fingerprints, or personal tracking metadata.
 */

export type InteractionType =
  | 'envelope_opened'
  | 'yes_clicked'
  | 'no_clicked'
  | 'let_me_think_clicked'
  | 'final_yes'
  | 'final_friends'
  | 'final_let_me_think'
  | 'personal_message';

export type FinalAnswerStatus = 'YES' | 'STAY_FRIENDS' | 'LET_ME_THINK' | 'PENDING';

export interface ProposalInteractionEvent {
  id: string;
  sessionId: string;
  type: InteractionType;
  label: string;
  message?: string;
  timestamp: string; // ISO 8601
}

export interface SessionSummary {
  sessionId: string;
  startedAt: string;
  lastUpdatedAt: string;
  initialResponse: string;
  finalAnswer: FinalAnswerStatus;
  finalAnswerLabel: string;
  personalMessages: Array<{ id: string; text: string; timestamp: string }>;
  events: ProposalInteractionEvent[];
}

const EVENTS_STORAGE_KEY = 'saba_proposal_chronological_events_v1';
const SESSION_ID_KEY = 'saba_proposal_anonymous_session_id_v1';
const ADMIN_HASH_KEY = 'saba_proposal_admin_passcode_hash_v1';
const ADMIN_AUTH_SESSION_KEY = 'saba_proposal_admin_authed_v1';

const DEFAULT_PASSCODE =
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_ADMIN_PASSCODE) ||
  'satish-saba';

function generateRandomId(prefix: string): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${hex}`;
}

export function getAnonymousSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const fresh = generateRandomId('sess');
    sessionStorage.setItem(SESSION_ID_KEY, fresh);
    return fresh;
  } catch {
    return generateRandomId('sess');
  }
}

export function readAllEvents(): ProposalInteractionEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ProposalInteractionEvent[];
  } catch {
    return [];
  }
}

const TYPE_LABELS: Record<InteractionType, string> = {
  envelope_opened: 'Opened the love letter',
  yes_clicked: 'Clicked YES ❤️',
  no_clicked: 'Clicked NO',
  let_me_think_clicked: 'Clicked "Let me think"',
  final_yes: 'Final Response: YES ❤️',
  final_friends: 'Final Response: Stay Friends',
  final_let_me_think: 'Final Response: Taking Time to Think',
  personal_message: 'Sent a personal message',
};

/**
 * Appends a new chronological event without overwriting any previous event.
 */
export async function recordProposalInteraction(
  type: InteractionType,
  options?: { message?: string },
): Promise<ProposalInteractionEvent> {
  const sessionId = getAnonymousSessionId();
  const sanitizedMessage = options?.message?.trim().slice(0, 2000);

  const event: ProposalInteractionEvent = {
    id: generateRandomId('evt'),
    sessionId,
    type,
    label: TYPE_LABELS[type],
    ...(sanitizedMessage ? { message: sanitizedMessage } : {}),
    timestamp: new Date().toISOString(),
  };

  try {
    const existing = readAllEvents();
    const updated = [...existing, event];
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Graceful degradation if storage is blocked
  }

  return event;
}

export function buildSessionSummaries(): SessionSummary[] {
  const events = readAllEvents();
  const grouped = new Map<string, ProposalInteractionEvent[]>();

  for (const evt of events) {
    const list = grouped.get(evt.sessionId) ?? [];
    list.push(evt);
    grouped.set(evt.sessionId, list);
  }

  const summaries: SessionSummary[] = [];

  for (const [sessionId, sessionEvents] of grouped.entries()) {
    const chronological = [...sessionEvents].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );

    const firstProposalClick = chronological.find(
      (e) =>
        e.type === 'yes_clicked' ||
        e.type === 'no_clicked' ||
        e.type === 'let_me_think_clicked',
    );

    let initialResponse = 'Not answered yet';
    if (firstProposalClick?.type === 'yes_clicked') initialResponse = 'YES ❤️';
    else if (firstProposalClick?.type === 'no_clicked') initialResponse = 'NO';
    else if (firstProposalClick?.type === 'let_me_think_clicked') initialResponse = 'Let me think';

    // Determine latest final response while keeping full chronological history intact
    const finalEvents = chronological.filter(
      (e) =>
        e.type === 'final_yes' ||
        e.type === 'final_friends' ||
        e.type === 'final_let_me_think',
    );
    const latestFinal = finalEvents[finalEvents.length - 1];

    let finalAnswer: FinalAnswerStatus = 'PENDING';
    let finalAnswerLabel = 'Awaiting Final Answer';

    if (latestFinal?.type === 'final_yes') {
      finalAnswer = 'YES';
      finalAnswerLabel = 'YES ❤️ — Will be yours forever';
    } else if (latestFinal?.type === 'final_friends') {
      finalAnswer = 'STAY_FRIENDS';
      finalAnswerLabel = 'No, let’s stay friends';
    } else if (latestFinal?.type === 'final_let_me_think') {
      finalAnswer = 'LET_ME_THINK';
      finalAnswerLabel = 'Needs a little time to think';
    }

    const personalMessages = chronological
      .filter((e) => e.type === 'personal_message' && e.message)
      .map((e) => ({
        id: e.id,
        text: e.message!,
        timestamp: e.timestamp,
      }));

    summaries.push({
      sessionId,
      startedAt: chronological[0]?.timestamp ?? new Date().toISOString(),
      lastUpdatedAt:
        chronological[chronological.length - 1]?.timestamp ?? new Date().toISOString(),
      initialResponse,
      finalAnswer,
      finalAnswerLabel,
      personalMessages,
      events: chronological,
    });
  }

  return summaries.sort(
    (a, b) => new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime(),
  );
}

export function clearAllRecordedEvents(): void {
  try {
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_ID_KEY);
  } catch {
    // ignore
  }
}

/* ---------------- Secure Admin Passcode Verification (SHA-256) ---------------- */

async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash only if Web Crypto Subtle is unavailable in non-secure context
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export async function verifyAdminPasscode(input: string): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed) return false;
  const inputHash = await sha256Hex(trimmed);
  const storedHash = localStorage.getItem(ADMIN_HASH_KEY);
  const expectedHash = storedHash || (await sha256Hex(DEFAULT_PASSCODE));
  const valid = inputHash === expectedHash;
  if (valid) {
    try {
      sessionStorage.setItem(ADMIN_AUTH_SESSION_KEY, '1');
    } catch {
      // ignore
    }
  }
  return valid;
}

export async function updateAdminPasscode(newPasscode: string): Promise<void> {
  const trimmed = newPasscode.trim();
  if (trimmed.length < 4) {
    throw new Error('Passcode must be at least 4 characters long.');
  }
  const hash = await sha256Hex(trimmed);
  localStorage.setItem(ADMIN_HASH_KEY, hash);
}

export function isAdminAuthedInSession(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_AUTH_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function signOutAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_AUTH_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function hasCustomAdminPasscode(): boolean {
  try {
    return Boolean(localStorage.getItem(ADMIN_HASH_KEY));
  } catch {
    return false;
  }
}
