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
  send(message: { event: string; [key: string]: unknown }): void;
  sendAudio(pcm: ArrayBuffer): void;
  subscribe(listener: (message: WebSocketMessage) => void): () => void;
}

export class NativeWebSocketService implements WebSocketService {
  private readonly listeners = new Set<(message: WebSocketMessage) => void>();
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

  public send(message: { event: string; [key: string]: unknown }): void {
    if (this.state !== 'open' || !this.socket) {
      throw new Error('Cannot send a message while the WebSocket is closed.');
    }

    this.socket.send(JSON.stringify(message));
  }

  public sendAudio(pcm: ArrayBuffer): void {
    if (this.state !== 'open' || !this.socket) {
      throw new Error('Cannot send audio while the WebSocket is closed.');
    }
    this.socket.send(pcm);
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

  public send(message: { event: string; [key: string]: unknown }): void {
    this.listeners.forEach((listener) => listener(message));
  }

  public sendAudio(): void {}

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
