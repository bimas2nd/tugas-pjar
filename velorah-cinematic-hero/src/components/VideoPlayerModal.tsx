import { X, Film } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface VideoPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileId: string;
  fileName: string;
  mimeType: string;
}

export default function VideoPlayerModal({ isOpen, onClose, fileId, fileName, mimeType }: VideoPlayerModalProps) {
  const { token } = useAuth();

  if (!isOpen) return null;

  const streamUrl = `${import.meta.env.VITE_API_URL || '/api'}/video/stream/${fileId}?token=${token}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl mx-4 animate-[fade-rise_0.3s_ease-out_both]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-black/60 backdrop-blur-md rounded-t-2xl border-b border-white/[0.06]">
          <div className="flex items-center gap-3 min-w-0">
            <Film className="w-5 h-5 text-white/60 flex-shrink-0" />
            <p className="text-sm text-white truncate">{fileName}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/[0.08] transition-colors flex-shrink-0">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Video Player */}
        <div className="bg-black rounded-b-2xl overflow-hidden">
          <video
            key={fileId}
            className="w-full max-h-[80vh]"
            controls
            autoPlay
            playsInline
            preload="auto"
          >
            <source src={streamUrl} type={mimeType} />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>
    </div>
  );
}
