import { useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import { useAuth } from '../context/AuthContext';

interface NotificationPayload {
  type: string;
  title: string;
  message: string;
  fileId: string;
  fileName: string;
  senderName?: string;
  conversationId?: string;
  isVideo: boolean;
  fileSize: number;
  timestamp: number;
}

export function useWebSocket(onNotification: (notif: NotificationPayload) => void) {
  const { token, user } = useAuth();
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!token || !user?.email) return;

    const sanitizedEmail = user.email.replace(/[^a-zA-Z0-9]/g, '_');

    const client = new Client({
      brokerURL: `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      debug: (msg) => console.log('STOMP-NOTIF:', msg),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('STOMP-NOTIF connected');
      const destination = '/topic/notifications/' + sanitizedEmail;
      client.subscribe(destination, (msg) => {
        try {
          const payload = JSON.parse(msg.body) as NotificationPayload;
          onNotification(payload);
        } catch (e) {
          console.warn('Invalid WebSocket message', e);
        }
      });
    };

    client.onStompError = (error) => {
      console.error('STOMP-NOTIF error:', error);
    };

    client.onWebSocketError = (event) => {
      console.error('STOMP-NOTIF WebSocket error:', event);
    };

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [token, user?.email, onNotification]);
}
