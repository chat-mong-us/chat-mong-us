import { useEffect, useState, useCallback } from 'react';
import socketService from '../services/socket.service';

interface UseSocketOptions {
  autoConnect?: boolean;
  url?: string;
}

export function useSocket(options: UseSocketOptions = {}) {
  const { autoConnect = true, url = 'http://localhost:3001' } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [socketId, setSocketId] = useState<string | undefined>();

  useEffect(() => {
    if (autoConnect) {
      socketService.connect(url);
    }

    const handleConnected = (data: { id: string }) => {
      setIsConnected(true);
      setSocketId(data.id);
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      setSocketId(undefined);
    };

    socketService.on('socket:connected', handleConnected);
    socketService.on('socket:disconnected', handleDisconnected);

    return () => {
      socketService.off('socket:connected', handleConnected);
      socketService.off('socket:disconnected', handleDisconnected);
      if (autoConnect) {
        socketService.disconnect();
      }
    };
  }, [autoConnect, url]);

  const connect = useCallback(() => {
    socketService.connect(url);
  }, [url]);

  const disconnect = useCallback(() => {
    socketService.disconnect();
    setIsConnected(false);
    setSocketId(undefined);
  }, []);

  const emit = useCallback((event: string, data?: any) => {
    socketService.emit(event, data);
  }, []);

  const on = useCallback((event: string, callback: Function) => {
    socketService.on(event, callback);
  }, []);

  const off = useCallback((event: string, callback?: Function) => {
    socketService.off(event, callback);
  }, []);

  return {
    isConnected,
    socketId,
    connect,
    disconnect,
    emit,
    on,
    off,
    socket: socketService,
  };
}