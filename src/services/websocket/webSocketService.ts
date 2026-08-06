import { getEnvironment } from '@/config/env';

export type WebSocketConnectionState = 'closed' | 'connecting' | 'open';

export type WebSocketMessage = {
  event: string;
  payload?: unknown;
  binary?: ArrayBuffer;
};

export interface WebSocketService {
  connect(sessionId: string): Promise<void>;
  disconnect(): void;
  getState(): WebSocketConnectionState;
  send(message: { event: string; [key: string]: unknown }): boolean;
  sendAudio(pcm: ArrayBuffer): boolean;
  subscribe(listener: (message: WebSocketMessage) => void): () => void;
}

export class NativeWebSocketService implements WebSocketService {
  private readonly listeners = new Set<(message: WebSocketMessage) => void>();
  private lastTextMessage: WebSocketMessage | null = null;
  private socket: WebSocket | null = null;
  private state: WebSocketConnectionState = 'closed';

  public connect(sessionId: string): Promise<void> {
    if (this.state === 'open') {
      return Promise.resolve();
    }

    if (this.state === 'connecting') {
      return Promise.reject(new Error('The WebSocket is already connecting.'));
    }

    const { websocketUrl } = getEnvironment();
    this.state = 'connecting';
    this.lastTextMessage = null;

    return new Promise((resolve, reject) => {
      const socket = new WebSocket(`${websocketUrl}/realtime/ws/${sessionId}`);
      this.socket = socket;

      socket.onopen = () => {
        this.state = 'open';
        resolve();
      };
      socket.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          this.listeners.forEach((listener) =>
            listener({ binary: event.data, event: 'audio', payload: null }),
          );
          return;
        }
        const message = parseWebSocketMessage(event.data);
        if (message) {
          this.lastTextMessage = message;
          this.listeners.forEach((listener) => listener(message));
        }
      };
      socket.onerror = () => {
        this.state = 'closed';
        this.listeners.forEach((listener) =>
          listener({
            event: 'connection_error',
            payload: { message: 'Realtime connection failed.' },
          }),
        );
        reject(new Error('The WebSocket connection failed.'));
      };
      socket.onclose = (event) => {
        this.state = 'closed';
        this.socket = null;
        this.listeners.forEach((listener) =>
          listener({
            event: 'connection_closed',
            payload: {
              code: event.code,
              message: event.reason || `Realtime connection closed (code ${event.code}).`,
            },
          }),
        );
      };
    });
  }

  public disconnect(): void {
    this.socket?.close();
    this.socket = null;
    this.state = 'closed';
  }

  public getState(): WebSocketConnectionState {
    return this.state;
  }

  public send(message: { event: string; [key: string]: unknown }): boolean {
    if (this.state !== 'open' || !this.socket) {
      return false;
    }

    this.socket.send(JSON.stringify(message));
    return true;
  }

  public sendAudio(pcm: ArrayBuffer): boolean {
    if (this.state !== 'open' || !this.socket) {
      return false;
    }
    this.socket.send(pcm);
    return true;
  }

  public subscribe(listener: (message: WebSocketMessage) => void): () => void {
    this.listeners.add(listener);
    if (this.state === 'open' && this.lastTextMessage) {
      listener(this.lastTextMessage);
    }
    return () => this.listeners.delete(listener);
  }
}

export class MockWebSocketService implements WebSocketService {
  private readonly listeners = new Set<(message: WebSocketMessage) => void>();
  private state: WebSocketConnectionState = 'closed';

  public async connect(): Promise<void> {
    this.state = 'open';
  }

  public disconnect(): void {
    this.state = 'closed';
  }

  public getState(): WebSocketConnectionState {
    return this.state;
  }

  public send(message: { event: string; [key: string]: unknown }): boolean {
    this.listeners.forEach((listener) => listener(message));
    return true;
  }

  public sendAudio(): boolean {
    return true;
  }

  public subscribe(listener: (message: WebSocketMessage) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

function parseWebSocketMessage(value: unknown): WebSocketMessage | null {
  if (typeof value !== 'string') {
    return null;
  }

  try {
    const message: unknown = JSON.parse(value);
    return message && typeof message === 'object' && 'event' in message
      ? { payload: message, event: String(message.event) }
      : null;
  } catch {
    return null;
  }
}

export const practiceWebSocketService: WebSocketService = new NativeWebSocketService();
