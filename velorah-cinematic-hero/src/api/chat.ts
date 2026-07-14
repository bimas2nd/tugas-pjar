import api from './client';

export interface ChatUser {
  id: string;
  email: string;
  fullName: string;
  isOnline: boolean;
}

export interface Conversation {
  id: string;
  type: 'DIRECT' | 'GROUP';
  name: string | null;
  displayName?: string;
  displayEmail?: string;
  createdAt: string;
  participants: ChatUser[];
  lastMessage?: {
    content: string;
    messageType: string;
    createdAt: string;
    senderId: string;
    senderName: string;
  };
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  messageType: 'TEXT' | 'FILE' | 'SYSTEM';
  fileId?: string;
  fileName?: string;
  createdAt: string;
  isMine: boolean;
}

export async function searchUsers(query: string): Promise<ChatUser[]> {
  const res = await api.get('/chat/users', { params: { q: query } });
  return res.data.users || [];
}

export async function getConversations(): Promise<Conversation[]> {
  const res = await api.get('/chat/conversations');
  return res.data.conversations || [];
}

export async function createConversation(targetEmail: string): Promise<string> {
  const res = await api.post('/chat/conversations', { targetEmail });
  return res.data.conversationId;
}

export async function getMessages(conversationId: string, page = 0, size = 50): Promise<{ messages: Message[]; totalPages: number }> {
  const res = await api.get(`/chat/conversations/${conversationId}/messages`, { params: { page, size } });
  return { messages: res.data.messages || [], totalPages: res.data.totalPages || 0 };
}

export async function shareFile(fileId: string, targetEmail: string): Promise<string> {
  const res = await api.post(`/chat/files/${fileId}/share`, { targetEmail });
  return res.data.conversationId;
}

export async function getSharedFiles(): Promise<any[]> {
  const res = await api.get('/chat/shared');
  return res.data.sharedFiles || [];
}

export async function getOnlineUsers(): Promise<ChatUser[]> {
  const res = await api.get('/users/online');
  return res.data.onlineUsers || [];
}
