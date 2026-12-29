import { CLIENT_WINDOW_MS, GLOBAL_WINDOW_MS } from "./contact-rules";

export interface MockMail {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

export interface RateLog {
  /** SHA-256 client hashes to request timestamps (ms). Never raw IPs. */
  clients: Record<string, number[]>;
  global: number[];
}

export interface ContactState {
  mails: MockMail[];
  rate: RateLog;
}

export interface ContactStateSnapshot {
  mails: MockMail[];
  rateLimit: {
    clients: Record<string, number>;
    global: number;
  };
}

type GlobalWithContactState = typeof globalThis & {
  __portfolio_contact_mock_state__?: ContactState;
};

function createState(): ContactState {
  return { mails: [], rate: { clients: {}, global: [] } };
}

/** In-process state shared by the contact route and /api/mock/state. */
export function getContactState(): ContactState {
  const store = globalThis as GlobalWithContactState;
  if (store.__portfolio_contact_mock_state__ === undefined) {
    store.__portfolio_contact_mock_state__ = createState();
  }
  return store.__portfolio_contact_mock_state__;
}

export function resetContactState(): void {
  const store = globalThis as GlobalWithContactState;
  store.__portfolio_contact_mock_state__ = createState();
}

export function recordMockMail(mail: MockMail): void {
  getContactState().mails.push(mail);
}

/** Snapshot for /api/mock/state: copies mails, prunes expired timestamps, returns counts. */
export function snapshotContactState(
  now: number = Date.now(),
): ContactStateSnapshot {
  const state = getContactState();

  const clients: Record<string, number> = {};
  for (const [hash, log] of Object.entries(state.rate.clients)) {
    const active = log.filter((timestamp) => timestamp > now - CLIENT_WINDOW_MS);
    if (active.length === 0) {
      delete state.rate.clients[hash];
    } else {
      state.rate.clients[hash] = active;
      clients[hash] = active.length;
    }
  }

  const globalActive = state.rate.global.filter(
    (timestamp) => timestamp > now - GLOBAL_WINDOW_MS,
  );
  state.rate.global = globalActive;

  return {
    mails: state.mails.map((mail) => ({ ...mail })),
    rateLimit: { clients, global: globalActive.length },
  };
}
