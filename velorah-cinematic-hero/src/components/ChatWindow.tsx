import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Circle, ArrowLeft, Paperclip, FileText } from 'lucide-react';
import { Conversation, Message, getMessages } from '../api/chat';
import ChatMessageBubble from './ChatMessageBubble';

interface ChatWindowProps {
  conversation: Conversation;
  messages: Message[];
  onSend: (content: string) => void;
  onTyping: () => void;
  typingUser: string | null;
  myId?: string;
  onBack?: () => void;
  isMobile?: boolean;
}

export default function ChatWindow({
  conversation,
  messages,
  onSend,
  onTyping,
  typingUser,
  myId,
  onBack,
  isMobile,
}: ChatWindowProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    onTyping();
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {}, 1000);
  };

  const otherParticipant = conversation.participants?.find(
    (p) => p.email !== conversation.displayEmail,
  );
  const isOnline = otherParticipant?.isOnline;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-4 border-b border-white/[0.06] flex-shrink-0">
        {isMobile && onBack && (
          <button onClick={onBack} className="p-1 rounded-full hover:bg-white/[0.06] transition-colors">
            <ArrowLeft className="w-5 h-5 text-white/60" />
          </button>
        )}
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center">
            <span className="text-sm text-white/70 font-medium">
              {(conversation.displayName || '?')[0].toUpperCase()}
            </span>
          </div>
          {isOnline && (
            <Circle className="w-2.5 h-2.5 text-green-400 absolute -bottom-0.5 -right-0.5 fill-green-400" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-white font-medium truncate">
            {conversation.displayName || conversation.name || 'Unknown'}
          </p>
          <p className="text-xs text-gray-500">
            {isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-none">
        {messages.map((msg) => (
          <ChatMessageBubble
            key={msg.id}
            content={msg.content}
            messageType={msg.messageType}
            senderName={msg.senderName}
            isMine={msg.isMine}
            fileId={msg.fileId}
            createdAt={msg.createdAt}
          />
        ))}
        {typingUser && (
          <div className="text-xs text-gray-500 italic pl-2">typing...</div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-white/[0.06] flex-shrink-0">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-white/[0.04] rounded-2xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/[0.06] transition-colors"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className="p-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.12] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4 text-white/70" />
          </button>
        </div>
      </div>
    </div>
  );
}
