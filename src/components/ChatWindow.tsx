import React, { useState, useEffect, useRef } from 'react';
import { Send, Image, ArrowLeft, MoreVertical } from 'lucide-react';
import { Message, User } from '../types';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface ChatWindowProps {
  selectedContact: User;
  onBack: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ selectedContact, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (selectedContact && user) {
      fetchMessages();
    }
  }, [selectedContact, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const messagesData = await apiService.getChats(user.phoneNumber, selectedContact.phoneNumber);
      // Support both array and object with 'messages' property
      if (Array.isArray(messagesData)) {
        setMessages(messagesData);
      } else if (messagesData && Array.isArray(messagesData.messages)) {
        setMessages(messagesData.messages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (content: string, type: 'text' | 'image' = 'text') => {
    if (!user || !content.trim()) return;

    const tempMessage: Message = {
      id: Date.now().toString(),
      senderId: user.phoneNumber,
      receiverId: selectedContact.phoneNumber,
      content,
      type,
      timestamp: new Date().toISOString(),
      delivered: false,
    };

    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');

    try {
      await apiService.sendMessage(user.phoneNumber, selectedContact.phoneNumber, content, type);
      // Update message as delivered
      setMessages(prev => prev.map(msg => 
        msg.id === tempMessage.id ? { ...msg, delivered: true } : msg
      ));
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove failed message
      setMessages(prev => prev.filter(msg => msg.id !== tempMessage.id));
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(newMessage);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          sendMessage(reader.result as string, 'image');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center space-x-3">
        <button
          onClick={onBack}
          className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative">
          {selectedContact.avatar ? (
            <img
              src={selectedContact.avatar}
              alt={selectedContact.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {getInitials(selectedContact.name)}
              </span>
            </div>
          )}
          {selectedContact.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
          )}
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">
            {selectedContact.name || selectedContact.phoneNumber}
          </h3>
          <p className="text-sm text-gray-500">
            {selectedContact.isOnline ? 'Online' : selectedContact.lastSeen || 'Last seen recently'}
          </p>
        </div>

        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs rounded-lg p-3 animate-pulse ${
                  i % 2 === 0 ? 'bg-gray-200' : 'bg-gray-200'
                }`}>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">💬</span>
            </div>
            <p className="text-gray-500">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id || message._id}
                className={`flex ${
                  (typeof message.senderId === 'object' ? message.senderId.phoneNumber : message.senderId) === user?.phoneNumber
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md rounded-lg p-3 ${
                    (typeof message.senderId === 'object' ? message.senderId.phoneNumber : message.senderId) === user?.phoneNumber
                      ? 'bg-green-500 text-white rounded-br-none'
                      : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  {message.type === 'image' ? (
                    <img
                      src={message.content}
                      alt="Shared image"
                      className="rounded-lg max-w-full h-auto"
                    />
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                  <div className={`flex items-center justify-end mt-1 space-x-1 ${
                    (typeof message.senderId === 'object' ? message.senderId.phoneNumber : message.senderId) === user?.phoneNumber
                      ? 'text-green-100'
                      : 'text-gray-500'
                  }`}>
                    <span className="text-xs">{formatTime(message.timestamp)}</span>
                    {(typeof message.senderId === 'object' ? message.senderId.phoneNumber : message.senderId) === user?.phoneNumber && (
                      <span className="text-xs">
                        {message.read ? '✓✓' : message.delivered ? '✓' : '⏳'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Image className="w-5 h-5" />
          </button>

          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="w-full pl-4 pr-12 py-2 bg-gray-100 rounded-full focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;