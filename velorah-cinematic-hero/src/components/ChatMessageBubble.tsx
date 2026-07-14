import { FileText, Download } from 'lucide-react';
import { getToken } from '../api/client';

interface ChatMessageBubbleProps {
  content: string;
  messageType: 'TEXT' | 'FILE' | 'SYSTEM';
  senderName: string;
  isMine: boolean;
  fileId?: string;
  fileName?: string;
  createdAt: string;
}

export default function ChatMessageBubble({
  content,
  messageType,
  senderName,
  isMine,
  fileId,
  fileName,
  createdAt,
}: ChatMessageBubbleProps) {
  const time = new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (messageType === 'SYSTEM') {
    return (
      <div className="flex justify-center my-2">
        <span className="text-xs text-gray-500 bg-white/[0.04] px-3 py-1 rounded-full">{content}</span>
      </div>
    );
  }

  if (messageType === 'FILE') {
    const token = localStorage.getItem('biams_token');
    const downloadUrl = fileId ? `/api/files/${fileId}/download?token=${token}` : '#';
    return (
      <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3`}>
        <div className={`max-w-[80%] ${isMine ? 'bg-white/[0.1]' : 'bg-white/[0.04]'} rounded-2xl p-3`}>
          {!isMine && <p className="text-xs text-blue-400/70 mb-1 font-medium">{senderName}</p>}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-white/60" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-white truncate">{fileName || 'Shared file'}</p>
              <p className="text-xs text-gray-500 truncate">{content}</p>
            </div>
            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full hover:bg-white/[0.08] transition-colors flex-shrink-0"
            >
              <Download className="w-4 h-4 text-white/60" />
            </a>
          </div>
          <p className="text-[10px] text-gray-600 mt-1 text-right">{time}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[75%] ${isMine ? 'bg-white/[0.1]' : 'bg-white/[0.04]'} rounded-2xl px-4 py-2.5`}>
        {!isMine && <p className="text-xs text-blue-400/70 mb-0.5 font-medium">{senderName}</p>}
        <p className="text-sm text-white/90 whitespace-pre-wrap break-words">{content}</p>
        <p className="text-[10px] text-gray-600 mt-1 text-right">{time}</p>
      </div>
    </div>
  );
}
