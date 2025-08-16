export interface User {
  phoneNumber: string;
  name?: string;
  avatar?: string;
  lastSeen?: string;
  isOnline?: boolean;
}

export interface Message {
  id?: string;
  _id?: string;
  senderId: string | { _id?: string; phoneNumber: string; name?: string };
  receiverId: string | { _id?: string; phoneNumber: string; name?: string };
  content: string;
  type: 'text' | 'image';
  timestamp: string;
  delivered?: boolean;
  read?: boolean;
}

export interface Chat {
  phoneNumber: string;
  name?: string;
  avatar?: string;
  lastMessage?: Message;
  unreadCount?: number;
}

export interface AuthUser {
  phoneNumber: string;
  name?: string;
  token?: string;
}