import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Upload, Film, Bell, MessageCircle, X, FileText, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FileUploadModal from '../components/FileUploadModal';
import FileList from '../components/FileList';
import { useWebSocket } from '../hooks/useWebSocket';

interface AppNotification {
  id: number;
  fileName: string;
  isVideo: boolean;
  message: string;
  timestamp: number;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [uploadModal, setUploadModal] = useState<{ open: boolean; videoOnly: boolean }>({ open: false, videoOnly: false });
  const [refreshKey, setRefreshKey] = useState(0);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  let notifId = useRef(0);

  useWebSocket(useCallback((notif) => {
    setNotifications((prev) => [
      { id: ++notifId.current, fileName: notif.fileName || notif.senderName || 'File', isVideo: notif.isVideo, message: notif.message, timestamp: notif.timestamp },
      ...prev.slice(0, 19),
    ]);
    if (notif.type === 'UPLOAD_COMPLETE') {
      setRefreshKey((k) => k + 1);
    }
  }, []));

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative min-h-screen w-full bg-[#001325] text-white">
      {/* Top Navigation */}
      <header className="relative z-20 border-b border-white/[0.06]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-12 py-5">
          <a href="/dashboard" className="display-font text-3xl tracking-tight text-white hover:opacity-90 transition-opacity">
            Biams<sup className="text-xs ml-0.5">®</sup>
          </a>

          <div className="flex items-center gap-4">
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setShowNotif((v) => !v)}
                className="relative p-2 rounded-full hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5 text-gray-400" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white/70" />
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-[#001f3f] border border-white/[0.08] rounded-2xl shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                    <span className="text-xs font-medium text-gray-300 uppercase tracking-wider">Notifications</span>
                    {notifications.length > 0 && (
                      <button onClick={() => setNotifications([])} className="text-[10px] text-gray-500 hover:text-white transition-colors">
                        Clear all
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-8">No notifications yet</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} onClick={() => { setShowNotif(false); }} className="flex items-start gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors border-b border-white/[0.03] last:border-0 cursor-pointer">
                        <div className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center flex-shrink-0 mt-0.5">
                          {n.isVideo ? <Video className="w-3.5 h-3.5 text-white/60" /> : <FileText className="w-3.5 h-3.5 text-white/60" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-white truncate">{n.fileName}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{n.message}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => navigate('/chat')}
              className="p-2 rounded-full hover:bg-white/[0.06] transition-colors text-gray-400 hover:text-white"
              title="Chat"
            >
              <MessageCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium">{user?.fullName || 'User'}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/[0.08] border border-white/[0.1] flex items-center justify-center">
                <User className="w-4 h-4 text-gray-400" />
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full hover:bg-white/[0.06] transition-colors text-gray-400 hover:text-white"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 py-12">
        <div className="animate-[fade-rise_0.6s_ease-out_both]">
          <h1 className="display-font text-4xl sm:text-5xl tracking-tight">
            Welcome back, <span className="text-gray-400 italic">{user?.fullName?.split(' ')[0] || 'Creator'}</span>
          </h1>
          <p className="mt-3 text-gray-500 text-sm max-w-xl">
            Your studio. Your files. Your flow.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-12 animate-[fade-rise_0.6s_ease-out_0.1s_both]">
          <button
            onClick={() => setUploadModal({ open: true, videoOnly: false })}
            className="liquid-glass rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.02] group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center mb-4 group-hover:bg-white/[0.1] transition-colors">
              <Upload className="w-5 h-5 text-white/70" />
            </div>
            <h3 className="text-base font-medium">Upload File</h3>
            <p className="text-xs text-gray-500 mt-1">Documents, images, and more</p>
          </button>

          <button
            onClick={() => setUploadModal({ open: true, videoOnly: true })}
            className="liquid-glass rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.02] group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center mb-4 group-hover:bg-white/[0.1] transition-colors">
              <Film className="w-5 h-5 text-white/70" />
            </div>
            <h3 className="text-base font-medium">Upload Video</h3>
            <p className="text-xs text-gray-500 mt-1">Stream and share your videos</p>
          </button>
        </div>

        {/* File List Section */}
        <div className="mt-12 animate-[fade-rise_0.6s_ease-out_0.2s_both]" key={refreshKey}>
          <FileList />
        </div>
      </main>

      {/* Upload Modal */}
      <FileUploadModal
        isOpen={uploadModal.open}
        onClose={() => setUploadModal({ open: false, videoOnly: false })}
        videoOnly={uploadModal.videoOnly}
        onUploadComplete={() => setRefreshKey((k) => k + 1)}
      />

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] mt-auto">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 py-6 flex justify-between items-center">
          <span className="text-[10px] uppercase tracking-[0.2em] text-gray-600">© 2026 Biams Collective</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gray-600">Crafted for the focused</span>
        </div>
      </footer>
    </div>
  );
}
