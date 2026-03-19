import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

type EventHandler = (data: any) => void;

interface SSEContextType {
  isConnected: boolean;
  subscribe: (eventType: string, handler: EventHandler) => void;
  unsubscribe: (eventType: string, handler: EventHandler) => void;
}

const SSEContext = createContext<SSEContextType>({
  isConnected: false,
  subscribe: () => {},
  unsubscribe: () => {},
});

export const useSSE = () => useContext(SSEContext);

export const SSEProvider: React.FC<{ url: string; children: React.ReactNode }> = ({ url, children }) => {
  const { token } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const handlersRef = useRef<Map<string, Set<EventHandler>>>(new Map());
  const eventSourceRef = useRef<EventSource | null>(null);

  const subscribe = useCallback((eventType: string, handler: EventHandler) => {
    if (!handlersRef.current.has(eventType)) {
      handlersRef.current.set(eventType, new Set());
    }
    handlersRef.current.get(eventType)!.add(handler);
  }, []);

  const unsubscribe = useCallback((eventType: string, handler: EventHandler) => {
    handlersRef.current.get(eventType)?.delete(handler);
  }, []);

  useEffect(() => {
    if (!token) return;

    const apiBase = process.env.REACT_APP_API_URL || '/api';
    const fullUrl = `${apiBase}${url}?token=${encodeURIComponent(token)}`;
    const es = new EventSource(fullUrl);
    eventSourceRef.current = es;

    es.onopen = () => setIsConnected(true);
    es.onerror = () => {
      setIsConnected(false);
      es.close();
      setTimeout(() => {}, 3000);
    };

    const eventTypes = ['new_order', 'order_status_changed', 'order_deleted', 'session_completed'];
    eventTypes.forEach(type => {
      es.addEventListener(type, (event: MessageEvent) => {
        const data = JSON.parse(event.data);
        handlersRef.current.get(type)?.forEach(handler => handler(data));
      });
    });

    return () => {
      es.close();
      setIsConnected(false);
    };
  }, [token, url]);

  return (
    <SSEContext.Provider value={{ isConnected, subscribe, unsubscribe }}>
      {children}
    </SSEContext.Provider>
  );
};
