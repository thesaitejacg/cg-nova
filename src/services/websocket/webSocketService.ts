import { getEnvironment } from '@/config/env';

export type WebSocketConnectionState = 'closed' | 'connecting' | 'open';

export type WebSocketMessage = {
  payload: unknown;
  type: string;
};

export interface WebSocketService {
  connect(): Promise<void>;
  disconnect(): void;
  getState(): WebSocketConnectionState;
  send(message: WebSocketMessage): void;
  subscribe(listener: (message: WebSocketMessage) => void): () => void;
}

export class NativeWebSocketService implements WebSocketService {
  private readonly listeners = new Set<(message: WebSocketMessage) => void>();
  private socket: WebSocket | null = null;
  private state: WebSocketConnectionState = 'closed';

  public connect(): Promise<void> {
    if (this.state === 'open') {
      return Promise.resolve();
    }

    if (this.state === 'connecting') {
      return Promise.reject(new Error('The WebSocket is already connecting.'));
    }

    const { websocketUrl } = getEnvironment();
    this.state = 'connecting';

    return new Promise((resolve, reject) => {
      const socket = new WebSocket(websocketUrl);
      this.socket = socket;

      socket.onopen = () => {
        this.state = 'open';
        resolve();
      };
      socket.onmessage = (event) => {
        const message = parseWebSocketMessage(event.data);
        if (message) {
          this.listeners.forEach((listener) => listener(message));
        }
      };
      socket.onerror = () => {
        this.state = 'closed';
        reject(new Error('The WebSocket connection failed.'));
      };
      socket.onclose = () => {
        this.state = 'closed';
        this.socket = null;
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

  public send(message: WebSocketMessage): void {
    if (this.state !== 'open' || !this.socket) {
      throw new Error('Cannot send a message while the WebSocket is closed.');
    }

    this.socket.send(JSON.stringify(message));
  }

  public subscribe(listener: (message: WebSocketMessage) => void): () => void {
    this.listeners.add(listener);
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

  public send(message: WebSocketMessage): void {
    this.listeners.forEach((listener) => listener(message));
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
    return message && typeof message === 'object' && 'type' in message
      ? { payload: 'payload' in message ? message.payload : null, type: String(message.type) }
      : null;
  } catch {
    return null;
  }
}

// Use NativeWebSocketService after the backend event contract and reconnection policy are defined.
export const practiceWebSocketService: WebSocketService = new MockWebSocketService();
