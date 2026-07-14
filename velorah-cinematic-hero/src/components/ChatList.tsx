import { MessageCircle, Search, Users, Circle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Conversation, getConversations } from '../api/chat';

interface ChatListProps {
  onSelect: (conv: Conversation) => void;
  activeId?: string;
  onNewChat: () => void;
}

export default function ChatList({ onSelect, activeId, onNewChat }: ChatListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getConversations().then((data) => {
      setConversations(data);
      setLoading(false);
    });
  }, []);

  const filtered = conversations.filter((c) => {
    const name = c.displayName || c.name || '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-white/60" />
            Messages
          </h2>
          <button
            onClick={onNewChat}
            className="p-1.5 rounded-full hover:bg-white/[0.06] transition-colors"
            title="New Chat"
          >
            <Users className="w-4 h-4 text-white/60" />
          </button>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/[0.04] rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/[0.06] transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-8 h-8 text-gray-600 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No conversations yet</p>
            <button
              onClick={onNewChat}
              className="mt-3 text-xs text-blue-400/70 hover:text-blue-300 transition-colors"
            >
              Start a new chat
            </button>
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.id === activeId;
            const otherParticipant = conv.participants?.find((p) => p.email !== conv.displayEmail);
            const isOnline = otherParticipant?.isOnline;
            return (
              <button
                key={conv.id}
                onClick={() => onSelect(conv)}
                className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors hover:bg-white/[0.03] ${
                  isActive ? 'bg-white/[0.05]' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
                    <span className="text-sm text-white/70 font-medium">
                      {(conv.displayName || '?')[0].toUpperCase()}
                    </span>
                  </div>
                  {isOnline && (
                    <Circle className="w-3 h-3 text-green-400 absolute -bottom-0.5 -right-0.5 fill-green-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-white truncate font-medium">
                      {conv.displayName || conv.name || 'Unknown'}
                    </p>
                    {conv.lastMessage && (
                      <span className="text-[10px] text-gray-600 flex-shrink-0 ml-2">
                        {new Date(conv.lastMessage.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {conv.lastMessage ? conv.lastMessage.content : 'No messages yet'}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
