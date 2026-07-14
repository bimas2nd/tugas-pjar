import { useState, useEffect, useCallback } from 'react';
import { FileText, Film, Trash2, Eye, Share2, ShieldCheck, ShieldAlert, Image as ImageIcon } from 'lucide-react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { useWebSocket } from '../hooks/useWebSocket';
import FilePreviewModal from './FilePreviewModal';
import ShareFileModal from './ShareFileModal';

interface FileItem {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  isVideo: boolean;
  storageType: string;
  isVerified: boolean;
  uploadedAt: string;
}

type Tab = 'all' | 'documents' | 'video';

export default function FileList() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('all');
  const [preview, setPreview] = useState<FileItem | null>(null);
  const [share, setShare] = useState<FileItem | null>(null);

  const fetchFiles = useCallback(async () => {
    try {
      const params: any = {};
      if (tab === 'video') params.videosOnly = true;
      const res = await api.get('/files', { params });
      setFiles(res.data);
    } catch {
      toast.error('Failed to load files.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  useWebSocket(useCallback(() => {
    fetchFiles();
  }, [fetchFiles]));

  const handleDelete = async (id: string, name: string) => {
    try {
      await api.delete(`/files/${id}`);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      toast.success(`${name} deleted.`);
    } catch {
      toast.error('Failed to delete file.');
    }
  };

  const displayed = tab === 'documents' ? files.filter((f) => !f.isVideo) : files;

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const tabs: { key: Tab; label: string; icon: typeof FileText }[] = [
    { key: 'all', label: 'All Files', icon: FileText },
    { key: 'documents', label: 'Documents', icon: FileText },
    { key: 'video', label: 'Videos', icon: Film },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-colors ${
              tab === t.key ? 'bg-white/[0.08] text-white' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
        <span className="text-xs text-gray-600 ml-auto">{displayed.length} file(s)</span>
      </div>

      {displayed.length === 0 ? (
        <div className="liquid-glass rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-white/[0.04] flex items-center justify-center mx-auto mb-4">
            <FileText className="w-5 h-5 text-gray-500" />
          </div>
          <p className="text-sm text-gray-400">No {tab === 'video' ? 'videos' : tab === 'documents' ? 'documents' : 'files'} yet</p>
          <p className="text-xs text-gray-600 mt-1">Upload your first file above.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayed.map((file) => (
            <div
              key={file.id}
              className="liquid-glass rounded-xl p-4 flex items-center gap-4 transition-all duration-200 hover:bg-white/[0.06] group cursor-pointer"
              onClick={() => setPreview(file)}
            >
              <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                {file.isVideo ? (
                  <Film className="w-5 h-5 text-blue-400/60" />
                ) : file.mimeType.startsWith('image/') ? (
                  <ImageIcon className="w-5 h-5 text-green-400/60" />
                ) : (
                  <FileText className="w-5 h-5 text-white/50" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{file.originalName}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-500">{formatSize(file.fileSize)}</span>
                  <span className="text-xs text-gray-600">•</span>
                  <span className="text-xs text-gray-500">{formatDate(file.uploadedAt)}</span>
                  {file.isVerified ? (
                    <ShieldCheck className="w-3 h-3 text-green-500/60" />
                  ) : (
                    <ShieldAlert className="w-3 h-3 text-yellow-500/60" />
                  )}
                  <span className="text-[10px] uppercase tracking-wider text-gray-600">{file.storageType}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setPreview(file)}
                  className="p-2 rounded-full hover:bg-white/[0.06] transition-colors text-gray-400 hover:text-white"
                  title="View"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShare(file)}
                  className="p-2 rounded-full hover:bg-white/[0.06] transition-colors text-gray-500 hover:text-blue-400"
                  title="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(file.id, file.originalName)}
                  className="p-2 rounded-full hover:bg-white/[0.06] transition-colors text-gray-500 hover:text-red-400"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <FilePreviewModal
          isOpen={true}
          onClose={() => setPreview(null)}
          fileId={preview.id}
          fileName={preview.originalName}
          mimeType={preview.mimeType}
          isVideo={preview.isVideo}
        />
      )}
      {share && (
        <ShareFileModal
          isOpen={true}
          onClose={() => setShare(null)}
          fileId={share.id}
          fileName={share.originalName}
        />
      )}
    </div>
  );
}
