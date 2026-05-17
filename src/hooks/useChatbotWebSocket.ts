import { useEffect, useRef, useState } from 'react';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { ChatMessage, InboxEventPayload } from '@/lib/chatbot-api';

const CHATBOT_URL = import.meta.env.VITE_CHATBOT_URL ?? 'http://localhost:8085';
const CHATBOT_KEY = (import.meta.env.VITE_CHATBOT_KEY as string) ?? '';

interface Options {
  selectedSessionId: string | null;
  onInboxEvent: (event: InboxEventPayload) => void;
  onMessage: (msg: ChatMessage) => void;
}

export function useChatbotWebSocket({ selectedSessionId, onInboxEvent, onMessage }: Options) {
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);
  const sessionSubRef = useRef<{ unsubscribe: () => void } | null>(null);

  // Stable refs so callbacks never trigger reconnection
  const selectedSessionIdRef = useRef(selectedSessionId);
  const onInboxEventRef = useRef(onInboxEvent);
  const onMessageRef = useRef(onMessage);

  useEffect(() => { selectedSessionIdRef.current = selectedSessionId; }, [selectedSessionId]);
  useEffect(() => { onInboxEventRef.current = onInboxEvent; }, [onInboxEvent]);
  useEffect(() => { onMessageRef.current = onMessage; }, [onMessage]);

  // Helper — subscribe to a session topic using the current client
  const subscribeSessionTopic = (client: Client, sessionId: string) => {
    sessionSubRef.current?.unsubscribe();
    sessionSubRef.current = client.subscribe(
      `/topic/sessions/${sessionId}`,
      (msg: IMessage) => onMessageRef.current(JSON.parse(msg.body) as ChatMessage),
    );
  };

  // Initialize STOMP connection once per component lifetime
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(`${CHATBOT_URL}/ws`),
      connectHeaders: { 'X-Internal-Key': CHATBOT_KEY },
      reconnectDelay: 5_000,
      onConnect: () => {
        setConnected(true);
        client.subscribe('/topic/inbox', (msg: IMessage) =>
          onInboxEventRef.current(JSON.parse(msg.body) as InboxEventPayload),
        );
        if (selectedSessionIdRef.current) {
          subscribeSessionTopic(client, selectedSessionIdRef.current);
        }
      },
      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
    });
    client.activate();
    clientRef.current = client;
    return () => { client.deactivate(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-subscribe to session topic whenever the selected session changes
  useEffect(() => {
    const client = clientRef.current;
    if (!client?.connected) return; // onConnect will handle it on next connect
    sessionSubRef.current?.unsubscribe();
    sessionSubRef.current = null;
    if (selectedSessionId) subscribeSessionTopic(client, selectedSessionId);
  }, [selectedSessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  return { connected };
}
