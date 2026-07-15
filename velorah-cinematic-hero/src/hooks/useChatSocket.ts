import { useEffect, useRef, useCallback } from 'react';
import { Client, IMessage } from '@stomp/stompjs';

export interface ChatPayload {
  id?: string;
  senderId?: string;
  senderEmail?: string;
  senderName?: string;
  content?: string;
  messageType?: 'TEXT' | 'FILE' | 'SYSTEM' | 'TYPING';
  conversationId?: string;
  fileId?: string;
  userId?: string;
  createdAt?: string;
  type?: 'TYPING' | 'MESSAGE';
}

export function useChatSocket(
  token: string | null,
  onMessage: (payload: ChatPayload) => void,
) {
  const clientRef = useRef<Client | null>(null);

  const connect = useCallback(() => {
    if (!token) return;

    const client = new Client({
      brokerURL: `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      debug: (msg) => console.log('STOMP:', msg),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('STOMP connected');
      client.subscribe('/user/queue/messages', (message: IMessage) => {
        try {
          const payload = JSON.parse(message.body) as ChatPayload;
          onMessage(payload);
        } catch (e) {
          console.warn('Invalid chat message', e);
        }
      });
    };

    client.onStompError = (error) => {
      console.error('STOMP error:', error);
    };

    client.onWebSocketError = (event) => {
      console.error('WebSocket error:', event);
    };

    client.activate();
    clientRef.current = client;

    return client;
  }, [token, onMessage]);

  useEffect(() => {
    const client = connect();
    return () => {
      client?.deactivate();
    };
  }, [connect]);

  const sendMessage = useCallback((conversationId: string, content: string) => {
    clientRef.current?.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ conversationId, content }),
    });
  }, []);

  const sendTyping = useCallback((conversationId: string) => {
    clientRef.current?.publish({
      destination: '/app/chat.typing',
      body: JSON.stringify({ conversationId }),
    });
  }, []);

  return { sendMessage, sendTyping };
}
