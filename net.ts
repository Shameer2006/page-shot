import {
  EmoteId,
  NetConnectionStatus,
  OnlineMessage,
  OnlineRole,
} from './types';

const VALID_EMOTE_IDS: ReadonlySet<string> = new Set<EmoteId>([
  'laugh',
  'smug',
  'shush',
  'cry',
  'angry',
  'gg',
  'yawn',
  'oops',
  'slowclap',
  'sweat',
  'bye',
  'shrug',
  'clown',
  'crymore',
  'ez',
  'crownflex',
]);

// ==================== SINGLE PEERJS CONFIG OBJECT ====================
// Leave host/port/path undefined to use the free PeerJS Cloud server by default.
// To switch to your own PeerServer later, fill in host, port, path, and secure.

/**
 * Optional TURN relay credentials (for strict NAT / mobile carrier networks).
 * Fill these in locally or inject via build-time env vars — NEVER hard-code
 * secrets in a public repository.
 * Example provider: Metered Open Relay (https://www.metered.ca/tools/openrelay/)
 */
export const TURN_SERVER_CONFIG: RTCIceServer | null = null;
// Example shape:
// {
//   urls: 'turn:global.relay.metered.ca:80',
//   username: import.meta.env.VITE_TURN_USERNAME,
//   credential: import.meta.env.VITE_TURN_CREDENTIAL,
// };

export const PEER_CONFIG: {
  host?: string;
  port?: number;
  path?: string;
  secure?: boolean;
  config: RTCConfiguration;
} = {
  host: undefined,
  port: undefined,
  path: undefined,
  secure: true,
  config: {
    iceServers: [
      {urls: 'stun:stun.l.google.com:19302'},
      ...(TURN_SERVER_CONFIG ? [TURN_SERVER_CONFIG] : []),
    ],
  },
};

export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 5;
export const PEER_ID_PREFIX = 'pageshot-';
export const JOIN_TIMEOUT_MS = 15_000;
export const HEARTBEAT_INTERVAL_MS = 5_000;
export const RECONNECT_WAIT_MS = 20_000;
export const MAX_CREATE_RETRIES = 5;

export const TURN_HINT = 'Try another network, or enable TURN';

// Minimal ambient types for the PeerJS CDN global (`window.Peer`)
interface PeerJsDataConnection {
  peer: string;
  open: boolean;
  send: (data: unknown) => void;
  close: () => void;
  on: (event: string, cb: (...args: unknown[]) => void) => void;
  off?: (event: string, cb: (...args: unknown[]) => void) => void;
}

interface PeerJsError {
  type?: string;
  message?: string;
}

interface PeerJsInstance {
  id: string;
  destroyed: boolean;
  disconnected: boolean;
  connect: (id: string, opts?: Record<string, unknown>) => PeerJsDataConnection;
  destroy: () => void;
  reconnect?: () => void;
  on: (event: string, cb: (...args: unknown[]) => void) => void;
  off?: (event: string, cb: (...args: unknown[]) => void) => void;
}

type PeerJsConstructor = new (id: string, opts?: Record<string, unknown>) => PeerJsInstance;

function getPeerConstructor(): PeerJsConstructor | null {
  if (typeof window === 'undefined') return null;
  const ctor = (window as unknown as {Peer?: PeerJsConstructor}).Peer;
  return typeof ctor === 'function' ? ctor : null;
}

/**
 * Strips HTML tags, control chars, and trims display names to max 16 chars.
 * Always render player names as plain React text (never innerHTML).
 */
export function sanitizeDisplayName(raw: unknown, maxLen = 16): string {
  if (typeof raw !== 'string') return 'Player';
  const stripped = raw
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F<>`"'\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return stripped || 'Player';
}

export function generateRoomCode(): string {
  const bytes = new Uint8Array(ROOM_CODE_LENGTH);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ROOM_CODE_LENGTH);
}

export function parseRoomHashFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  const match = hash.match(/room=([A-Za-z0-9]{4,8})/i);
  if (!match) return null;
  const normalized = normalizeRoomCode(match[1]);
  return normalized.length === ROOM_CODE_LENGTH ? normalized : null;
}

export function buildRoomShareUrl(code: string): string {
  if (typeof window === 'undefined') return `#room=${normalizeRoomCode(code)}`;
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#room=${normalizeRoomCode(code)}`;
}

function isValidBoxIndex(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3;
}

function isValidDigitsArray(v: unknown): v is number[] {
  if (!Array.isArray(v) || v.length !== 4) return false;
  if (!v.every((d) => typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 9)) {
    return false;
  }
  return new Set(v).size === 4;
}

/**
 * Strictly validates every incoming JSON message against protocol v1.
 * Rejects anything malformed, out of range, or unexpected.
 */
export function validateOnlineMessage(raw: unknown): OnlineMessage | null {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object') return null;
  const msg = obj as Record<string, unknown>;
  if (msg.v !== 1) return null;

  switch (msg.type) {
    case 'hello': {
      if (typeof msg.ink !== 'string' || !msg.ink.trim()) return null;
      if (!isValidDigitsArray(msg.numbers)) return null;
      return {
        v: 1,
        type: 'hello',
        name: sanitizeDisplayName(msg.name, 16),
        ink: msg.ink.trim().slice(0, 24),
        numbers: [...msg.numbers],
      };
    }
    case 'ready': {
      if (typeof msg.ready !== 'boolean') return null;
      return {v: 1, type: 'ready', ready: msg.ready};
    }
    case 'settings': {
      if (!msg.houseRules || typeof msg.houseRules !== 'object') return null;
      const kills = Number(msg.killsToWin);
      if (!Number.isInteger(kills) || kills < 2 || kills > 5) return null;
      const seed = Number(msg.seed);
      if (!Number.isFinite(seed) || seed < 0 || seed > 0xffffffff) return null;
      const hr = msg.houseRules as Record<string, unknown>;
      return {
        v: 1,
        type: 'settings',
        houseRules: {
          shareRoll: Boolean(hr.shareRoll),
          restAfterShot: Boolean(hr.restAfterShot),
          reloadScope: hr.reloadScope === 'player' ? 'player' : 'box',
          killsToWin: kills,
          cutsceneMode: hr.cutsceneMode === 'fast' ? 'fast' : 'full',
          turnTimerEnabled: Boolean(msg.turnTimerEnabled),
        },
        killsToWin: kills,
        turnTimerEnabled: Boolean(msg.turnTimerEnabled),
        seed: seed >>> 0,
      };
    }
    case 'start': {
      if (!msg.state || typeof msg.state !== 'object') return null;
      const startIdx = msg.startingTurnIdx === 1 ? 1 : 0;
      return {
        v: 1,
        type: 'start',
        state: msg.state as OnlineMessage extends {type: 'start'; state: infer S} ? S : never,
        startingTurnIdx: startIdx,
      };
    }
    case 'intent': {
      if (msg.intentType === 'flip') {
        return {v: 1, type: 'intent', intentType: 'flip'};
      }
      if (msg.intentType === 'shoot') {
        if (!isValidBoxIndex(msg.sourceBox) || !isValidBoxIndex(msg.targetBox)) {
          return null;
        }
        return {
          v: 1,
          type: 'intent',
          intentType: 'shoot',
          sourceBox: msg.sourceBox,
          targetBox: msg.targetBox,
        };
      }
      if (msg.intentType === 'style') {
        const variant = Number(msg.variant);
        if (!isValidBoxIndex(msg.sourceBox)) return null;
        if (!Number.isInteger(variant) || variant < 0 || variant > 7) return null;
        return {
          v: 1,
          type: 'intent',
          intentType: 'style',
          sourceBox: msg.sourceBox,
          variant,
        };
      }
      return null;
    }
    case 'state': {
      if (!msg.state || typeof msg.state !== 'object') return null;
      return {
        v: 1,
        type: 'state',
        state: msg.state as OnlineMessage extends {type: 'state'; state: infer S} ? S : never,
      };
    }
    case 'rematch': {
      if (typeof msg.accept !== 'boolean') return null;
      return {v: 1, type: 'rematch', accept: msg.accept};
    }
    case 'ping': {
      const ts = Number(msg.ts);
      if (!Number.isFinite(ts)) return null;
      return {v: 1, type: 'ping', ts};
    }
    case 'pong': {
      const ts = Number(msg.ts);
      if (!Number.isFinite(ts)) return null;
      return {v: 1, type: 'pong', ts};
    }
    case 'emote': {
      if (typeof msg.emoteId !== 'string' || !VALID_EMOTE_IDS.has(msg.emoteId)) {
        return null;
      }
      return {v: 1, type: 'emote', emoteId: msg.emoteId as EmoteId};
    }
    case 'paused': {
      if (typeof msg.paused !== 'boolean') return null;
      return {v: 1, type: 'paused', paused: msg.paused};
    }
    case 'leave': {
      return {v: 1, type: 'leave'};
    }
    case 'error': {
      const reason = msg.reason === 'full' ? 'full' : 'invalid';
      return {v: 1, type: 'error', reason};
    }
    default:
      return null;
  }
}

export interface StatusPayload {
  status: NetConnectionStatus;
  error?: string;
  hint?: string;
  roomCode?: string;
  role?: OnlineRole | null;
}

type MessageListener = (msg: OnlineMessage) => void;
type StatusListener = (payload: StatusPayload) => void;

function buildPeerOptions(): Record<string, unknown> {
  const opts: Record<string, unknown> = {
    config: PEER_CONFIG.config,
  };
  if (PEER_CONFIG.host) opts.host = PEER_CONFIG.host;
  if (typeof PEER_CONFIG.port === 'number') opts.port = PEER_CONFIG.port;
  if (PEER_CONFIG.path) opts.path = PEER_CONFIG.path;
  if (typeof PEER_CONFIG.secure === 'boolean') opts.secure = PEER_CONFIG.secure;
  return opts;
}

let activePeer: PeerJsInstance | null = null;
let activeConn: PeerJsDataConnection | null = null;
let activeRole: OnlineRole | null = null;
let activeRoomCode: string | null = null;
let activeStatus: NetConnectionStatus = 'idle';

let heartbeatTimer: number | null = null;
let joinTimeoutTimer: number | null = null;
let lostTimer: number | null = null;
let lastPongAt = 0;

const messageListeners = new Set<MessageListener>();
const statusListeners = new Set<StatusListener>();

function emitStatus(payload: StatusPayload): void {
  activeStatus = payload.status;
  const full: StatusPayload = {
    roomCode: activeRoomCode ?? undefined,
    role: activeRole,
    ...payload,
  };
  statusListeners.forEach((fn) => fn(full));
}

function clearTimers(): void {
  if (heartbeatTimer !== null) {
    window.clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  if (joinTimeoutTimer !== null) {
    window.clearTimeout(joinTimeoutTimer);
    joinTimeoutTimer = null;
  }
  if (lostTimer !== null) {
    window.clearTimeout(lostTimer);
    lostTimer = null;
  }
}

function startHeartbeat(): void {
  if (heartbeatTimer !== null) {
    window.clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  lastPongAt = Date.now();
  heartbeatTimer = window.setInterval(() => {
    if (!activeConn || !activeConn.open) return;
    send({v: 1, type: 'ping', ts: Date.now()});
    const silentMs = Date.now() - lastPongAt;
    if (silentMs > HEARTBEAT_INTERVAL_MS * 2.5 && activeStatus === 'connected') {
      emitStatus({status: 'reconnecting'});
      if (lostTimer === null) {
        lostTimer = window.setTimeout(() => {
          if (activeStatus !== 'connected') {
            emitStatus({
              status: 'lost',
              error: 'Connection lost',
              hint: TURN_HINT,
            });
          }
        }, RECONNECT_WAIT_MS);
      }
    }
  }, HEARTBEAT_INTERVAL_MS);
}

function attachConnectionListeners(conn: PeerJsDataConnection): void {
  conn.on('open', () => {
    if (joinTimeoutTimer !== null) {
      window.clearTimeout(joinTimeoutTimer);
      joinTimeoutTimer = null;
    }
    if (lostTimer !== null) {
      window.clearTimeout(lostTimer);
      lostTimer = null;
    }
    lastPongAt = Date.now();
    startHeartbeat();
    emitStatus({status: 'connected'});
  });

  conn.on('data', (raw: unknown) => {
    const msg = validateOnlineMessage(raw);
    if (!msg) return;
    if (msg.type === 'ping') {
      send({v: 1, type: 'pong', ts: msg.ts});
      return;
    }
    if (msg.type === 'pong') {
      lastPongAt = Date.now();
      if (lostTimer !== null) {
        window.clearTimeout(lostTimer);
        lostTimer = null;
      }
      if (activeStatus === 'reconnecting') {
        emitStatus({status: 'connected'});
      }
      return;
    }
    if (msg.type === 'error' && msg.reason === 'full') {
      emitStatus({
        status: 'lost',
        error: 'Room is full',
      });
      leave();
      return;
    }
    messageListeners.forEach((fn) => fn(msg));
  });

  conn.on('close', () => {
    if (activeConn !== conn) return;
    activeConn = null;
    if (heartbeatTimer !== null) {
      window.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    if (activeStatus === 'idle' || activeStatus === 'waiting') return;
    emitStatus({
      status: 'reconnecting',
      error: 'Connection lost',
      hint: TURN_HINT,
    });
    if (lostTimer === null) {
      lostTimer = window.setTimeout(() => {
        if (!activeConn) {
          emitStatus({
            status: 'lost',
            error: 'Connection lost',
            hint: TURN_HINT,
          });
        }
      }, RECONNECT_WAIT_MS);
    }
  });

  conn.on('error', () => {
    if (activeConn !== conn) return;
    emitStatus({
      status: 'lost',
      error: 'Connection failed',
      hint: TURN_HINT,
    });
  });
}

export function onMessage(fn: MessageListener): () => void {
  messageListeners.add(fn);
  return () => {
    messageListeners.delete(fn);
  };
}

export function onStatus(fn: StatusListener): () => void {
  statusListeners.add(fn);
  return () => {
    statusListeners.delete(fn);
  };
}

export function send(msg: OnlineMessage): boolean {
  if (!activeConn || !activeConn.open) return false;
  try {
    activeConn.send(JSON.stringify(msg));
    return true;
  } catch {
    return false;
  }
}

export function leave(): void {
  if (activeConn && activeConn.open) {
    try {
      activeConn.send(JSON.stringify({v: 1, type: 'leave'}));
    } catch {
      // Ignore send failure during teardown
    }
  }
  clearTimers();
  if (activeConn) {
    try {
      activeConn.close();
    } catch {
      // Ignore close error
    }
    activeConn = null;
  }
  if (activePeer) {
    try {
      activePeer.destroy();
    } catch {
      // Ignore destroy error
    }
    activePeer = null;
  }
  activeRole = null;
  activeRoomCode = null;
  activeStatus = 'idle';
}

export function createRoom(): Promise<string> {
  leave();
  const PeerCtor = getPeerConstructor();
  if (!PeerCtor) {
    emitStatus({
      status: 'lost',
      error: 'PeerJS failed to load. Check your internet connection.',
      hint: TURN_HINT,
    });
    return Promise.reject(new Error('PeerJS not loaded'));
  }

  activeRole = 'host';

  return new Promise((resolve, reject) => {
    let attempts = 0;

    const tryCreate = () => {
      attempts += 1;
      const code = generateRoomCode();
      activeRoomCode = code;
      emitStatus({status: 'waiting', roomCode: code, role: 'host'});

      const peer = new PeerCtor(`${PEER_ID_PREFIX}${code}`, buildPeerOptions());
      activePeer = peer;

      peer.on('open', () => {
        if (activePeer !== peer) return;
        emitStatus({status: 'waiting', roomCode: code, role: 'host'});
        resolve(code);
      });

      peer.on('connection', (connArg: unknown) => {
        const incoming = connArg as PeerJsDataConnection;
        if (activeConn && activeConn.open && activeConn.peer !== incoming.peer) {
          incoming.on('open', () => {
            try {
              incoming.send(JSON.stringify({v: 1, type: 'error', reason: 'full'}));
            } catch {
              // ignore
            }
            window.setTimeout(() => {
              try {
                incoming.close();
              } catch {
                // ignore
              }
            }, 150);
          });
          return;
        }
        activeConn = incoming;
        attachConnectionListeners(incoming);
      });

      peer.on('error', (errArg: unknown) => {
        const err = (errArg ?? {}) as PeerJsError;
        if (err.type === 'unavailable-id' && attempts < MAX_CREATE_RETRIES) {
          try {
            peer.destroy();
          } catch {
            // ignore
          }
          tryCreate();
          return;
        }
        emitStatus({
          status: 'lost',
          error:
            err.type === 'network' || err.type === 'server-error'
              ? 'Could not reach room server'
              : 'Failed to create room',
          hint: TURN_HINT,
        });
        reject(new Error(err.message || err.type || 'Create room failed'));
      });
    };

    tryCreate();
  });
}

export function joinRoom(rawCode: string): Promise<string> {
  const code = normalizeRoomCode(rawCode);
  if (code.length !== ROOM_CODE_LENGTH) {
    emitStatus({status: 'lost', error: 'Enter a 5-character room code'});
    return Promise.reject(new Error('Invalid room code'));
  }

  leave();
  const PeerCtor = getPeerConstructor();
  if (!PeerCtor) {
    emitStatus({
      status: 'lost',
      error: 'PeerJS failed to load. Check your internet connection.',
      hint: TURN_HINT,
    });
    return Promise.reject(new Error('PeerJS not loaded'));
  }

  activeRole = 'guest';
  activeRoomCode = code;
  emitStatus({status: 'connecting', roomCode: code, role: 'guest'});

  return new Promise((resolve, reject) => {
    let settled = false;
    const guestId = `${PEER_ID_PREFIX}guest-${generateRoomCode()}-${Date.now().toString(36).slice(-4)}`;
    const peer = new PeerCtor(guestId, buildPeerOptions());
    activePeer = peer;

    joinTimeoutTimer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      emitStatus({
        status: 'lost',
        error: 'Connection timed out',
        hint: TURN_HINT,
      });
      leave();
      reject(new Error('Connection timed out'));
    }, JOIN_TIMEOUT_MS);

    peer.on('open', () => {
      if (activePeer !== peer) return;
      const conn = peer.connect(`${PEER_ID_PREFIX}${code}`, {
        reliable: true,
        serialization: 'json',
      });
      activeConn = conn;
      attachConnectionListeners(conn);

      conn.on('open', () => {
        if (settled) return;
        settled = true;
        resolve(code);
      });
    });

    peer.on('error', (errArg: unknown) => {
      const err = (errArg ?? {}) as PeerJsError;
      if (settled) return;
      settled = true;
      if (joinTimeoutTimer !== null) {
        window.clearTimeout(joinTimeoutTimer);
        joinTimeoutTimer = null;
      }
      const friendly =
        err.type === 'peer-unavailable'
          ? 'Room not found'
          : err.type === 'network' || err.type === 'server-error'
            ? 'Could not reach room server'
            : 'Connection failed';
      emitStatus({
        status: 'lost',
        error: friendly,
        hint: TURN_HINT,
      });
      reject(new Error(friendly));
    });
  });
}

export function getNetState(): {
  role: OnlineRole | null;
  roomCode: string | null;
  status: NetConnectionStatus;
} {
  return {role: activeRole, roomCode: activeRoomCode, status: activeStatus};
}
