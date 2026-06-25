
import { firebaseApi, objectToArray } from './firebaseService';

export interface ChatMessage {
  id: string;
  senderEmail: string;
  timestamp: number;
  text: string;
  type: 'text' | 'image';
}

export interface ChatMetadata {
  id: string;
  participants: string[]; // List of emails
  lastMessageTime: number;
  lastMessagePreview: string; 
}

const sanitizeEmail = (email: string) => email.replace(/\./g, ',');

export const chatService = {
  // Create or Get existing chat ID between two users
  getChatId: async (user1Email: string, user2Email: string): Promise<string> => {
    const key1 = sanitizeEmail(user1Email);
    const key2 = sanitizeEmail(user2Email);
    
    // Check if chat exists in user1's list
    const userChats = await firebaseApi.get(`/user_chats/${key1}`);
    if (userChats) {
      for (const [chatId, participants] of Object.entries(userChats)) {
        if ((participants as string[]).includes(user2Email)) {
          return chatId;
        }
      }
    }

    // Create new chat
    const chatId = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const initialData = {
      participants: [user1Email, user2Email],
      lastMessageTime: Date.now(),
      created: Date.now()
    };

    // Index for both users
    await firebaseApi.put(`/user_chats/${key1}/${chatId}`, [user1Email, user2Email]);
    await firebaseApi.put(`/user_chats/${key2}/${chatId}`, [user1Email, user2Email]);
    
    // Metadata
    await firebaseApi.put(`/chats/${chatId}/metadata`, initialData);

    return chatId;
  },

  sendMessage: async (chatId: string, message: Omit<ChatMessage, 'id'>) => {
    await firebaseApi.post(`/chats/${chatId}/messages`, message);
    await firebaseApi.patch(`/chats/${chatId}/metadata`, {
      lastMessageTime: message.timestamp,
      lastMessagePreview: message.type === 'image' ? 'Sent an image' : message.text
    });
  },

  getMessages: async (chatId: string) => {
    const data = await firebaseApi.get(`/chats/${chatId}/messages`);
    return objectToArray<ChatMessage>(data).sort((a, b) => a.timestamp - b.timestamp);
  },

  getUserChats: async (email: string) => {
    const key = sanitizeEmail(email);
    const data = await firebaseApi.get(`/user_chats/${key}`);
    return data ? Object.keys(data) : [];
  },

  getChatMetadata: async (chatId: string) => {
    return await firebaseApi.get(`/chats/${chatId}/metadata`);
  }
};
