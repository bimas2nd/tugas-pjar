import { useState, useEffect } from 'react';
import { X, Download, FileText, Film, ImageIcon } from 'lucide-react';
import api from '../api/client';

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileId: string;
  fileName: string;
  mimeType: string;
  isVideo: boolean;
}

export default function FilePreviewModal({ isOpen, onClose, fileId, fileName, mimeType, isVideo }: FilePreviewModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const getToken = () => localStorage.getItem('biams_token');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setPreviewUrl(null);

    const token = getToken();
    const url = `/api/files/${fileId}/download?token=${token}`;

    if (isVideo) {
      setPreviewUrl(`/api/video/stream/${fileId}?token=${token}`);
      setLoading(false);
      return;
    }

    const isImage = mimeType.startsWith('image/');
    const isPdf = mimeType === 'application/pdf';

    if (isImage || isPdf) {
      setPreviewUrl(url);
      setLoading(false);
    } else {
      setPreviewUrl(null);
      setLoading(false);
    }
  }, [isOpen, fileId, mimeType, isVideo]);

  const handleDownload = () => {
    const token = getToken();
    window.open(`/api/files/${fileId}/download?token=${token}`, '_blank');
  };

  if (!isOpen) return null;

  const isImage = mimeType.startsWith('image/');
  const isPdf = mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative liquid-glass rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col animate-[fade-rise_0.3s_ease-out_both] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-white/[0.06] flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center flex-shrink-0">
              {isVideo ? <Film className="w-5 h-5 text-blue-400/60" /> : isImage ? <ImageIcon className="w-5 h-5 text-green-400/60" /> : <FileText className="w-5 h-5 text-white/60" />}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-medium truncate">{fileName}</h3>
              <p className="text-xs text-gray-500">{isVideo ? 'Video' : isImage ? 'Image' : isPdf ? 'PDF' : 'File'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="p-2 rounded-full hover:bg-white/[0.06] transition-colors text-gray-400 hover:text-white"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/[0.06] transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-start justify-center bg-black/20 min-h-[300px]">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          ) : isVideo ? (
            <video
              controls
              autoPlay
              className="w-full max-h-[65vh] rounded-xl"
              style={{ maxWidth: '100%' }}
            >
              <source src={previewUrl!} type={mimeType} />
            </video>
          ) : isImage ? (
            <img
              src={previewUrl!}
              alt={fileName}
              className="max-w-full max-h-[65vh] rounded-xl object-contain"
            />
          ) : isPdf ? (
            <iframe
              src={previewUrl!}
              className="w-full h-[65vh] rounded-xl"
              title={fileName}
            />
          ) : (
            <div className="text-center py-16">
              <FileText className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-sm text-gray-400 mb-2">Preview not available for this file type</p>
              <button
                onClick={handleDownload}
                className="liquid-glass rounded-full px-6 py-2.5 text-sm text-white font-medium transition-all duration-300 hover:scale-[1.02] flex items-center gap-2 mx-auto"
              >
                <Download className="w-4 h-4" />
                Download File
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
