import { useState, useRef, type ChangeEvent } from 'react';
import { Upload, X, Film, FileText, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import api from '../api/client';
import toast from 'react-hot-toast';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoOnly?: boolean;
  onUploadComplete?: () => void;
}

interface FileEntry {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

let idCounter = 0;

export default function FileUploadModal({ isOpen, onClose, videoOnly, onUploadComplete }: FileUploadModalProps) {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const acceptedTypes = videoOnly
    ? 'video/mp4,video/mpeg,video/webm,video/quicktime'
    : 'image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,application/zip,video/mp4,video/mpeg,video/webm,video/quicktime';

  const addFiles = (fileList: FileList) => {
    const selected = Array.from(fileList);
    if (selected.length === 0) return;
    setFiles((prev) => [
      ...prev,
      ...selected.map((f) => ({ id: `f-${idCounter++}`, file: f, progress: 0, status: 'pending' as const })),
    ]);
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  };

  const uploadSingle = async (entry: FileEntry) => {
    setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, status: 'uploading', progress: 0 } : f)));

    const formData = new FormData();
    formData.append('file', entry.file);

    const endpoint = videoOnly ? '/files/upload/video' : '/files/upload';

    try {
      const res = await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) {
            const pct = Math.round((e.loaded * 100) / e.total);
            setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, progress: pct } : f)));
          }
        },
      });

      if (res.data.success) {
        setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, status: 'done', progress: 100 } : f)));
        onUploadComplete?.();
      } else {
        setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, status: 'error', error: res.data.message } : f)));
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Upload failed.';
      setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, status: 'error', error: msg } : f)));
    }
  };

  const handleUploadAll = async () => {
    const pending = files.filter((f) => f.status === 'pending');
    for (const entry of pending) {
      await uploadSingle(entry);
    }
    const done = files.filter((f) => f.status === 'done').length + pending.length;
    if (done === files.length) {
      toast.success(`${done} file(s) uploaded.`);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const allDone = files.length > 0 && files.every((f) => f.status === 'done');
  const hasPending = files.some((f) => f.status === 'pending');
  const hasUploading = files.some((f) => f.status === 'uploading');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setDragging(false); }} />
      <div className="relative liquid-glass rounded-3xl p-6 sm:p-8 w-full max-w-lg max-h-[80vh] flex flex-col animate-[fade-rise_0.3s_ease-out_both]">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
              {videoOnly ? <Film className="w-5 h-5 text-white/70" /> : <Upload className="w-5 h-5 text-white/70" />}
            </div>
            <div>
              <h3 className="text-sm font-medium">{videoOnly ? 'Upload Videos' : 'Upload Files'}</h3>
              <p className="text-xs text-gray-500">
                {files.length} file(s) selected
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/[0.06] transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Drop zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 flex-shrink-0 ${
            dragging
              ? 'border-white/40 bg-white/[0.04] scale-[1.01]'
              : 'border-white/[0.08] hover:border-white/[0.2]'
          }`}
        >
          <Upload className={`w-8 h-8 mx-auto mb-3 ${dragging ? 'text-white' : 'text-gray-500'}`} />
          <p className="text-sm text-gray-400">
            {dragging
              ? (videoOnly ? 'Drop videos here' : 'Drop files here')
              : (videoOnly ? 'Select or drag videos to upload' : 'Select or drag files to upload')}
          </p>
          <p className="text-xs text-gray-600 mt-1">Click to browse — multiple files allowed</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={acceptedTypes}
          onChange={handleFileSelect}
          multiple
          className="hidden"
        />

        {/* File list */}
        {files.length > 0 && (
          <div className="mt-4 space-y-2 overflow-y-auto flex-1 min-h-0 pr-1 scrollbar-none">
            {files.map((entry) => (
              <div
                key={entry.id}
                className="bg-white/[0.04] rounded-xl p-3 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                  {videoOnly ? <Film className="w-4 h-4 text-white/60" /> : <FileText className="w-4 h-4 text-white/60" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{entry.file.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">
                      {(entry.file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                    {entry.status === 'uploading' && (
                      <span className="text-xs text-white/60">{entry.progress}%</span>
                    )}
                    {entry.status === 'done' && <CheckCircle className="w-3 h-3 text-green-400" />}
                    {entry.status === 'error' && <AlertCircle className="w-3 h-3 text-red-400" />}
                    {entry.status === 'uploading' && <Loader className="w-3 h-3 text-white/60 animate-spin" />}
                  </div>
                  {entry.status === 'uploading' && (
                    <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden mt-1">
                      <div className="h-full bg-white/30 rounded-full transition-all duration-300" style={{ width: `${entry.progress}%` }} />
                    </div>
                  )}
                  {entry.status === 'error' && entry.error && (
                    <p className="text-xs text-red-400 mt-0.5">{entry.error}</p>
                  )}
                </div>
                {entry.status === 'pending' && (
                  <button onClick={() => removeFile(entry.id)} className="p-1 hover:bg-white/[0.06] rounded-full transition-colors flex-shrink-0">
                    <X className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex gap-3 flex-shrink-0">
          {files.length > 0 && !allDone && (
            <button
              onClick={handleUploadAll}
              disabled={!hasPending || hasUploading}
              className="liquid-glass flex-1 rounded-full py-3.5 text-sm text-white font-medium tracking-wide transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {hasUploading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload {files.filter((f) => f.status === 'pending').length} file(s)
                </>
              )}
            </button>
          )}
          {allDone && (
            <button
              onClick={onClose}
              className="liquid-glass flex-1 rounded-full py-3.5 text-sm text-white font-medium tracking-wide transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Done
            </button>
          )}
          {files.length > 0 && !allDone && (
            <button onClick={onClose} className="px-5 py-3.5 text-sm text-gray-500 hover:text-white transition-colors">
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
