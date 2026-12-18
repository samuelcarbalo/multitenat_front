import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ChatHeader, { type ChatLinkStatus } from './ChatHeader';
import ChatComposer from './ChatComposer';
import MessageBubble from './MessageBubble';
import {
  chatKeys,
  useConversation,
  useMessages,
  useSendMessage,
  useMarkAsRead,
} from '../../hooks/useChat';
import { useChatSocket } from '../../hooks/useChatSocket';
import { getMessages } from '../../lib/chatApi';
import { loadOutbox, saveOutbox } from '../../lib/chatOutbox';
import { setActiveConversationId } from '../../lib/activeChat';
import { notificationKeys } from '../../hooks/useNotifications';
import { useAuthStore } from '../../store/authStore';
import type { ChatUser, Conversation, Message } from '../../types/chat';

interface ChatWindowProps {
  conversationId: string;
  onBack?: () => void;
  showBack?: boolean;
}

const POLL_MS = 4000;

function byTime(a: Message, b: Message) {
  const delta = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  if (delta !== 0) return delta;
  return a.id.localeCompare(b.id);
}

function peerReadMs(conversation: Conversation | undefined, myId: string | undefined) {
  if (!conversation || !myId) return null;
  const stamps = conversation.participants
    .filter((participant) => participant.user?.id && participant.user.id !== myId && participant.last_read_at)
    .map((participant) => new Date(participant.last_read_at as string).getTime())
    .filter((stamp) => !Number.isNaN(stamp));
  if (!stamps.length) return null;
  return Math.max(...stamps);
}

function upsertIntoCache(
  old: { pages: { results: Message[] }[] } | undefined,
  incoming: Message[],
) {
  if (!old?.pages?.length || !incoming.length) return old;
  const known = new Set(old.pages.flatMap((page) => page.results.map((item) => item.id)));
  const fresh = incoming.filter((item) => item.id && !known.has(item.id));
  if (!fresh.length) return old;
  return {
    ...old,
    pages: old.pages.map((page, index) =>
      index === 0 ? { ...page, results: [...page.results, ...fresh] } : page,
    ),
  };
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  conversationId,
  onBack,
  showBack = false,
}) => {
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const programmaticRef = useRef(false);
  const pinnedConversationRef = useRef<string | null>(null);
  const lastAfterRef = useRef<string | null>(null);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [pending, setPending] = useState<Message[]>(() => loadOutbox(conversationId));
  const [pollOk, setPollOk] = useState(true);
  const [browserOnline, setBrowserOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryClient = useQueryClient();
  const authUser = useAuthStore((state) => state.user);

  const { data: conversation } = useConversation(conversationId);
  const {
    data: messagesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingMessages,
    isError: messagesError,
    refetch: refetchMessages,
  } = useMessages(conversationId);
  const sendMutation = useSendMessage(conversationId);
  const markReadMutation = useMarkAsRead(conversationId);

  const handleTyping = useCallback((_userId: string, username: string, action: 'start' | 'stop') => {
    if (action === 'start') {
      setTypingUser(username);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setTypingUser(null), 3000);
    } else {
      setTypingUser(null);
    }
  }, []);

  const { isConnected, notifyTyping, markRead } = useChatSocket({
    conversationId,
    enabled: !!conversationId,
    onTyping: handleTyping,
  });

  const serverMessages: Message[] = useMemo(
    () => (messagesData?.pages.flatMap((page) => page.results) ?? []).slice().sort(byTime),
    [messagesData],
  );

  const visibleMessages = useMemo(() => {
    const userId = authUser?.id;
    const claimed = new Set<string>();
    const stillPending = pending.filter((item) => {
      const pendingAt = new Date(item.created_at).getTime();
      const match = serverMessages.find((message) => {
        if (claimed.has(message.id) || message.body !== item.body) return false;
        if (userId && message.sender?.id !== userId) return false;
        const savedAt = new Date(message.created_at).getTime();
        return !Number.isNaN(pendingAt) && !Number.isNaN(savedAt) && savedAt >= pendingAt - 5000;
      });
      if (!match) return true;
      claimed.add(match.id);
      return false;
    });
    return [...serverMessages, ...stillPending].sort(byTime);
  }, [authUser?.id, pending, serverMessages]);

  const lastConfirmedAt = serverMessages.length
    ? serverMessages[serverMessages.length - 1].created_at
    : null;

  const pinToBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    programmaticRef.current = true;
    container.scrollTop = container.scrollHeight;
    requestAnimationFrame(() => {
      const node = messagesContainerRef.current;
      if (!node) {
        programmaticRef.current = false;
        return;
      }
      node.scrollTop = node.scrollHeight;
      requestAnimationFrame(() => {
        programmaticRef.current = false;
      });
    });
  }, []);

  const [trackedConversation, setTrackedConversation] = useState(conversationId);
  if (trackedConversation !== conversationId) {
    setTrackedConversation(conversationId);
    setPending(loadOutbox(conversationId));
    setPollOk(true);
  }

  useEffect(() => {
    saveOutbox(conversationId, pending);
  }, [conversationId, pending]);

  useEffect(() => {
    const goOnline = () => setBrowserOnline(true);
    const goOffline = () => setBrowserOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    stickRef.current = true;
    lastAfterRef.current = lastConfirmedAt;
  }, [conversationId, lastConfirmedAt]);

  useLayoutEffect(() => {
    if (!visibleMessages.length) return;
    const opening = pinnedConversationRef.current !== conversationId;
    if (!opening && !stickRef.current) return;
    if (opening) pinnedConversationRef.current = conversationId;
    pinToBottom();
  }, [conversationId, visibleMessages, pinToBottom]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const onMediaLoad = (event: Event) => {
      if (!(event.target instanceof HTMLImageElement)) return;
      if (!stickRef.current) return;
      pinToBottom();
    };
    container.addEventListener('load', onMediaLoad, true);
    return () => container.removeEventListener('load', onMediaLoad, true);
  }, [conversationId, pinToBottom]);

  useEffect(() => {
    setActiveConversationId(conversationId);
    return () => setActiveConversationId(null);
  }, [conversationId]);

  useEffect(() => {
    if (conversationId && document.visibilityState === 'visible') {
      markReadMutation.mutate();
      markRead();
    }
  }, [conversationId, markRead, markReadMutation]);

  useEffect(() => {
    if (!conversationId) return;
    const tick = () => {
      const after = lastAfterRef.current;
      const request = after
        ? getMessages(conversationId, { after })
        : getMessages(conversationId, { page: 1 });
      void request
        .then((page) => {
          setPollOk(true);
          const fresh = page.results ?? [];
          if (fresh.length) {
            queryClient.setQueryData(chatKeys.messages(conversationId), (old) =>
              upsertIntoCache(old as { pages: { results: Message[] }[] } | undefined, fresh),
            );
          }
          void queryClient.invalidateQueries({ queryKey: chatKeys.detail(conversationId) });
          void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
          void queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
          void queryClient.invalidateQueries({ queryKey: chatKeys.list() });
        })
        .catch(() => {
          setPollOk(false);
        });
    };
    let timer = 0;
    const stop = () => {
      if (!timer) return;
      window.clearInterval(timer);
      timer = 0;
    };
    const start = () => {
      if (timer || document.visibilityState !== 'visible') return;
      timer = window.setInterval(tick, POLL_MS);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        markReadMutation.mutate();
        markRead();
        start();
      } else stop();
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [conversationId, markRead, markReadMutation, queryClient]);

  const sender = useMemo<ChatUser>(() => ({
    id: authUser?.id || '',
    email: authUser?.email || '',
    username: authUser?.email?.split('@')[0] || '',
    first_name: authUser?.first_name || '',
    last_name: authUser?.last_name || '',
    full_name: [authUser?.first_name, authUser?.last_name].filter(Boolean).join(' ') || authUser?.email || '',
  }), [authUser]);

  const deliver = useCallback((tempId: string, text: string) => {
    sendMutation.mutate(
      { body: text },
      {
        onSuccess: (saved) => {
          queryClient.setQueryData(chatKeys.messages(conversationId), (old) =>
            upsertIntoCache(old as { pages: { results: Message[] }[] } | undefined, [saved]),
          );
          setPending((current) => current.filter((item) => item.id !== tempId));
          queryClient.invalidateQueries({ queryKey: chatKeys.list() });
        },
        onError: () => {
          setPending((current) =>
            current.map((item) => (item.id === tempId ? { ...item, status: 'error' } : item)),
          );
        },
      },
    );
  }, [conversationId, queryClient, sendMutation]);

  const handleSend = (text: string) => {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const optimistic: Message = {
      id: tempId,
      conversation: conversationId,
      sender,
      body: text,
      is_edited: false,
      edited_at: null,
      is_deleted: false,
      created_at: new Date().toISOString(),
      is_own: true,
      status: 'sending',
    };
    stickRef.current = true;
    setPending((current) => [...current, optimistic]);
    deliver(tempId, text);
  };

  const handleRetry = (message: Message) => {
    stickRef.current = true;
    setPending((current) =>
      current.map((item) => (item.id === message.id ? { ...item, status: 'sending' } : item)),
    );
    deliver(message.id, message.body);
  };

  const seenUntil = peerReadMs(conversation, authUser?.id);
  const linkStatus: ChatLinkStatus = !browserOnline || !pollOk
    ? 'offline'
    : isConnected
      ? 'live'
      : 'polling';
  const historyEmpty = !isLoadingMessages && serverMessages.length === 0 && pending.length === 0;

  const handleScroll = () => {
    if (programmaticRef.current) return;
    const container = messagesContainerRef.current;
    if (!container) return;
    const distance = container.scrollHeight - container.scrollTop - container.clientHeight;
    stickRef.current = distance < 120;
    if (container.scrollTop < 80 && hasNextPage && !isFetchingNextPage) {
      stickRef.current = false;
      void fetchNextPage();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {conversation ? (
        <ChatHeader
          conversation={conversation}
          isTyping={!!typingUser}
          typingUsername={typingUser || undefined}
          linkStatus={linkStatus}
          onBack={onBack}
          showBack={showBack}
        />
      ) : (
        <div className="flex h-16 shrink-0 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-violet-600" />
        </div>
      )}

      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-4"
      >
        {isFetchingNextPage && (
          <div className="flex justify-center py-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-violet-600" />
          </div>
        )}
        {messagesError && (
          <div className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <p>No se pudo cargar el historial. Los mensajes sin enviar siguen aquí.</p>
            <button
              type="button"
              onClick={() => void refetchMessages()}
              className="mt-2 rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        )}
        {historyEmpty && !messagesError && (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-gray-500 dark:text-gray-400">
            <p className="font-semibold text-gray-800 dark:text-gray-100">Aún no hay mensajes</p>
            <p className="mt-1 max-w-xs text-sm">
              Escribe el primero. Si se cae la red, la burbuja se queda para reintentar.
            </p>
          </div>
        )}
        {visibleMessages.map((msg, index) => {
          const created = new Date(msg.created_at).getTime();
          const readByOther = seenUntil !== null && !Number.isNaN(created) && created <= seenUntil;
          return (
            <div
              key={msg.id}
              className={index === visibleMessages.length - 1 ? 'scroll-mb-2' : undefined}
            >
              <MessageBubble message={msg} onRetry={handleRetry} readByOther={readByOther} />
            </div>
          );
        })}
      </div>

      {linkStatus === 'offline' && (
        <div className="px-4 py-1 text-center text-xs text-amber-700 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-300">
          Sin conexión. El mensaje se queda en el chat hasta que pulses Reintentar.
        </div>
      )}

      <ChatComposer onSend={handleSend} onTyping={notifyTyping} />
    </div>
  );
};

export default ChatWindow;
