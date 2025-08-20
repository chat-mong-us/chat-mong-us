import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect(url: string = 'http://localhost:3001') {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(url, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.setupBaseListeners();
  }

  private setupBaseListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.emit('socket:connected', { id: this.socket?.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.emit('socket:disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.emit('socket:error', { error: error.message });
    });

    this.socket.on('connected', (data) => {
      console.log('Server confirmed connection:', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  emit(event: string, data?: any) {
    if (!this.socket?.connected) {
      console.warn(`Cannot emit ${event}: Socket not connected`);
      return;
    }
    this.socket.emit(event, data);
  }

  on(event: string, callback: Function) {
    if (!this.socket) {
      console.warn(`Cannot listen to ${event}: Socket not initialized`);
      return;
    }

    // Store listener reference for cleanup
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);

    this.socket.on(event, callback as any);
  }

  off(event: string, callback?: Function) {
    if (!this.socket) return;

    if (callback) {
      this.socket.off(event, callback as any);
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    } else {
      this.socket.off(event);
      this.listeners.delete(event);
    }
  }

  // Game specific methods
  joinGame(nickname: string): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('Socket not connected'));
        return;
      }

      this.socket.emit('user:join', { nickname }, (response: any) => {
        if (response.error) {
          reject(response.error);
        } else {
          resolve(response);
        }
      });

      // Also handle the response event
      this.socket.once('user:joined', (data) => {
        resolve(data);
      });

      // Timeout after 5 seconds
      setTimeout(() => {
        reject(new Error('Join game timeout'));
      }, 5000);
    });
  }

  createRoom(roomData: { title: string; maxPlayers: number; isPrivate: boolean }) {
    return this.emitWithAck('room:create', roomData);
  }

  joinRoom(roomId: string) {
    return this.emitWithAck('room:join', { roomId });
  }

  leaveRoom(roomId: string) {
    return this.emitWithAck('room:leave', { roomId });
  }

  sendChatMessage(roomId: string, message: string) {
    return this.emitWithAck('chat:message', { roomId, message });
  }

  setReady(roomId: string, isReady: boolean) {
    return this.emitWithAck('game:ready', { roomId, isReady });
  }

  startGame(roomId: string) {
    return this.emitWithAck('game:start', { roomId });
  }

  private emitWithAck(event: string, data: any): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('Socket not connected'));
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error(`${event} timeout`));
      }, 5000);

      this.socket.emit(event, data, (response: any) => {
        clearTimeout(timeout);
        if (response?.error) {
          reject(response.error);
        } else {
          resolve(response);
        }
      });
    });
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }
}

export default new SocketService();