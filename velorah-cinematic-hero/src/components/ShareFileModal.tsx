import { useState, useEffect, useRef } from 'react';
import { X, Search, Share2 } from 'lucide-react';
import { searchUsers, shareFile, ChatUser } from '../api/chat';
import toast from 'react-hot-toast';

interface ShareFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileId: string;
  fileName: string;
}

export default function ShareFileModal({ isOpen, onClose, fileId, fileName }: ShareFileModalProps) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (query.length < 2) { setUsers([]); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try { setUsers(await searchUsers(query)); }
      catch { setUsers([]); }
      setLoading(false);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  const handleShare = async (user: ChatUser) => {
    setSharing(true);
    try {
      await shareFile(fileId, user.email);
      toast.success(`File shared with ${user.fullName}`);
      onClose();
    } catch {
      toast.error('Failed to share file');
    }
    setSharing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative liquid-glass rounded-3xl p-6 w-full max-w-md max-h-[70vh] flex flex-col animate-[fade-rise_0.3s_ease-out_both]">
        <div className="flex items-center justify-between mb-4">
          <div className="min-w-0">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <Share2 className="w-4 h-4 text-white/60" />
              Share File
            </h3>
            <p className="text-xs text-gray-500 truncate mt-0.5">{fileName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/[0.06] transition-colors flex-shrink-0">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="relative mb-4">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search user by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-white/[0.04] rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/[0.06] transition-colors"
          />
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-none -mx-2 px-2">
          {loading ? (
            <div className="flex justify-center py-8"><span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /></div>
          ) : users.length === 0 ? (
            <p className="text-center text-sm text-gray-500 py-8">{query.length < 2 ? 'Type at least 2 characters' : 'No users found'}</p>
          ) : (
            users.map((user) => (
              <button
                key={user.id}
                onClick={() => handleShare(user)}
                disabled={sharing}
                className="w-full text-left flex items-center gap-3 p-3 rounded-2xl hover:bg-white/[0.04] transition-colors disabled:opacity-50"
              >
                <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                  <span className="text-sm text-white/70 font-medium">{(user.fullName || '?')[0].toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium">{user.fullName}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <Share2 className="w-4 h-4 text-white/40 flex-shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
