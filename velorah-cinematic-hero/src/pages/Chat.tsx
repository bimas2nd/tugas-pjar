import { useState, useEffect, useCallback } from 'react';
import { MessageCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChatSocket, type ChatPayload } from '../hooks/useChatSocket';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import NewChatModal from '../components/NewChatModal';
import type { Conversation, Message } from '../api/chat';
import { getMessages } from '../api/chat';
import { useNavigate } from 'react-router-dom';

export default function Chat() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [activeConv, setActiveConv] = useState<Conversation | null>(() => {
    const saved = sessionStorage.getItem('biams_active_conv');
    return saved ? JSON.parse(saved) : null;
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [showMobileList, setShowMobileList] = useState(true);
  const [convListKey, setConvListKey] = useState(0);

  const onMessage = useCallback((payload: ChatPayload) => {
    if (payload.type === 'TYPING') {
      setTypingUser(payload.senderName || null);
      setTimeout(() => setTypingUser(null), 3000);
      return;
    }

    if (payload.conversationId === activeConv?.id) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === payload.id)) return prev;
        return [...prev, {
          id: payload.id || '',
          senderId: payload.senderId || '',
          senderName: payload.senderName || '',
          content: payload.content || '',
          messageType: (payload.messageType || 'TEXT') as 'TEXT' | 'FILE' | 'SYSTEM',
          fileId: payload.fileId,
          createdAt: payload.createdAt || new Date().toISOString(),
          isMine: payload.senderEmail === user?.email,
        }];
      });
    }
  }, [activeConv?.id, user?.email]);

  const myId = user?.email;
  const { sendMessage, sendTyping } = useChatSocket(token, onMessage);

  useEffect(() => {
    if (activeConv) {
      sessionStorage.setItem('biams_active_conv', JSON.stringify(activeConv));
      getMessages(activeConv.id).then(({ messages: msgs }) => setMessages(msgs)).catch(() => setMessages([]));
    } else {
      sessionStorage.removeItem('biams_active_conv');
    }
  }, [activeConv?.id]);

  const handleSelectConv = (conv: Conversation) => {
    setActiveConv(conv);
    setShowMobileList(false);
  };

  const handleSend = (content: string) => {
    if (activeConv) {
      sendMessage(activeConv.id, content);
    }
  };

  const handleTyping = () => {
    if (activeConv) {
      sendTyping(activeConv.id);
    }
  };

  const handleNewChatCreated = () => {
    setShowNewChat(false);
    setConvListKey((k) => k + 1);
  };

  return (
    <div className="h-screen flex flex-col bg-[#001325]">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/[0.06] bg-[#001325]/80 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-white/60" />
          </div>
          <div>
            <h1 className="text-sm font-medium text-white">Chat</h1>
            <p className="text-[10px] text-gray-500">{user?.fullName || user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-xs text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-full hover:bg-white/[0.06]"
          >
            Dashboard
          </button>
          <button onClick={logout} className="p-1.5 rounded-full hover:bg-white/[0.06] transition-colors">
            <LogOut className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className={`w-full sm:w-80 md:w-96 border-r border-white/[0.06] flex-shrink-0 bg-[#001325] ${
          showMobileList ? 'block' : 'hidden sm:block'
        }`}>
          <ChatList key={convListKey}
            onSelect={handleSelectConv}
            activeId={activeConv?.id}
            onNewChat={() => setShowNewChat(true)}
          />
        </div>

        <div className={`flex-1 flex flex-col min-w-0 bg-[#001325]/50 ${
          !showMobileList ? 'block' : 'hidden sm:block'
        }`}>
          {activeConv ? (
            <ChatWindow
              conversation={activeConv}
              messages={messages}
              onSend={handleSend}
              onTyping={handleTyping}
              typingUser={typingUser}
              myId={myId}
              onBack={() => setShowMobileList(true)}
              isMobile={true}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-gray-500">Select a conversation or start a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <NewChatModal
        isOpen={showNewChat}
        onClose={() => setShowNewChat(false)}
        onCreated={handleNewChatCreated}
      />
    </div>
  );
}
