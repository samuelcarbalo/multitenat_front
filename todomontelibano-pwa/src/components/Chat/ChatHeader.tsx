import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Briefcase, Home, ExternalLink, LifeBuoy } from 'lucide-react';
import type { Conversation, ConversationContext } from '../../types/chat';
import { isSafeInternalPath } from '../../lib/authRedirect';

export type ChatLinkStatus = 'live' | 'polling' | 'offline';

interface ChatHeaderProps {
  conversation: Conversation;
  isTyping?: boolean;
  typingUsername?: string;
  linkStatus?: ChatLinkStatus;
  onBack?: () => void;
  showBack?: boolean;
}

const LINK_LABEL: Record<ChatLinkStatus, string> = {
  live: 'En vivo',
  polling: 'Conectado',
  offline: 'Sin conexión',
};

function sourcePath(ctx: ConversationContext): string | null {
  if (isSafeInternalPath(ctx.url_path)) return ctx.url_path;
  if (ctx.type === 'real_estate' && ctx.id) return `/bienes-raices/${ctx.id}`;
  if (ctx.type === 'job' && ctx.id) return `/empleos/${ctx.id}`;
  if (ctx.type === 'job_application' && ctx.offer_id) return `/empleos/${ctx.offer_id}`;
  return null;
}

function sourceLabel(type: string) {
  if (type === 'real_estate') {
    return { short: 'Ver propiedad', full: 'Ver propiedad de origen' };
  }
  return { short: 'Ver publicación', full: 'Ver publicación de origen' };
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  conversation,
  isTyping,
  typingUsername,
  linkStatus = 'polling',
  onBack,
  showBack = false,
}) => {
  const other = conversation.other_participant;
  const isSupport = conversation.conversation_type === 'support';
  const ctx = isSupport ? null : conversation.context;
  const path = ctx ? sourcePath(ctx) : null;
  const label = ctx ? sourceLabel(ctx.type) : sourceLabel('general');
  const isProperty = ctx?.type === 'real_estate';

  return (
    <div className="flex items-center gap-3 border-b border-gray-200/80 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-gray-800/80 dark:bg-gray-900/80">
      {showBack && onBack && (
        <button
          onClick={onBack}
          className="rounded-full p-2 transition-colors hover:bg-gray-100 lg:hidden dark:hover:bg-gray-800"
          aria-label="Volver"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}

      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
        {isSupport && !other ? (
          <LifeBuoy className="h-5 w-5" aria-hidden />
        ) : (
          (other?.full_name || other?.username || '?').charAt(0).toUpperCase()
        )}
        <span
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-gray-900 ${
            linkStatus === 'offline'
              ? 'bg-amber-500'
              : linkStatus === 'live'
                ? 'bg-emerald-500'
                : 'bg-violet-400'
          }`}
          title={LINK_LABEL[linkStatus]}
          aria-label={LINK_LABEL[linkStatus]}
        />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-bold text-gray-900 dark:text-white">
          {isSupport ? 'Soporte Chéver' : (other?.full_name || other?.username || conversation.subject)}
        </h3>
        {isSupport && !isTyping ? (
          <p className="truncate text-xs text-violet-700 dark:text-violet-300">
            {other?.full_name || other?.username || 'Cuéntanos tu duda y te respondemos aquí'}
          </p>
        ) : isTyping ? (
          <p className="animate-pulse text-xs text-violet-600 dark:text-violet-400">
            {typingUsername} está escribiendo...
          </p>
        ) : ctx && path ? (
          <Link
            to={path}
            title={label.full}
            className="flex min-w-0 items-center gap-1 text-xs font-medium text-violet-700 hover:underline dark:text-violet-300"
          >
            {isProperty ? <Home className="h-3 w-3 shrink-0" aria-hidden /> : <Briefcase className="h-3 w-3 shrink-0" aria-hidden />}
            <span className="truncate">{ctx.title}</span>
          </Link>
        ) : ctx ? (
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            {isProperty ? <Home className="h-3 w-3 shrink-0" /> : <Briefcase className="h-3 w-3 shrink-0" />}
            <span className="truncate">{ctx.title}</span>
          </div>
        ) : (
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
            {conversation.subject}
          </p>
        )}
      </div>

      {path ? (
        <Link
          to={path}
          title={label.full}
          aria-label={label.full}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 p-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100 sm:px-3 sm:py-1.5 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200 dark:hover:bg-violet-900/50"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="hidden whitespace-nowrap sm:inline">{label.short}</span>
        </Link>
      ) : null}
    </div>
  );
};

export default ChatHeader;
