
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatService, ChatMetadata } from '../services/chatService';

const ChatList = () => {
  const navigate = useNavigate();
  const { user, getUserByEmail } = useAuth();
  const [chats, setChats] = useState<{ id: string, metadata: ChatMetadata, otherUserEmail: string }[]>([]);
  const pollingRef = useRef<any>(null);

  useEffect(() => {
    if (!user) {
        navigate('/login');
        return;
    }
    
    const fetchChats = async () => {
      const chatIds = await chatService.getUserChats(user.email);
      const chatDetails = await Promise.all(chatIds.map(async (id) => {
          const meta: ChatMetadata = await chatService.getChatMetadata(id);
          if (!meta) return null;
          const otherEmail = meta.participants.find(e => e !== user.email) || "";
          return { id, metadata: meta, otherUserEmail: otherEmail };
      }));
      
      const validChats = chatDetails.filter(c => c !== null) as any[];
      validChats.sort((a, b) => b.metadata.lastMessageTime - a.metadata.lastMessageTime);
      setChats(validChats);
    };

    fetchChats();
    pollingRef.current = setInterval(fetchChats, 3000); // Poll for new chats

    return () => clearInterval(pollingRef.current);
  }, [user, navigate]);

  const renderAvatar = (email: string) => {
      const u = getUserByEmail(email);
      const avatar = u?.avatar || "images/user_logo.png";
      return <img src={avatar} className="w-12 h-12 rounded-full object-cover border border-white/10" alt="avatar" />;
  };

  const getUsername = (email: string) => {
      const u = getUserByEmail(email);
      return u?.username || email.split('@')[0];
  };

  return (
    <div className="pt-20 pb-32 px-4 min-h-screen bg-[#0f0f11]">
       <div className="flex items-center gap-4 mb-6">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold flex items-center gap-2">
                Messages
            </h1>
        </div>

        {chats.length === 0 ? (
             <div className="text-center text-gray-500 mt-20">
                <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
                <p>No messages yet.</p>
                <p className="text-xs mt-2">Visit a profile to start a chat.</p>
             </div>
        ) : (
            <div className="flex flex-col gap-3">
                {chats.map((chat) => (
                    <div 
                        key={chat.id} 
                        onClick={() => navigate(`/chat/${chat.id}`)}
                        className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition cursor-pointer"
                    >
                        {renderAvatar(chat.otherUserEmail)}
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-sm truncate">{getUsername(chat.otherUserEmail)}</span>
                                <span className="text-[10px] text-gray-500">
                                    {new Date(chat.metadata.lastMessageTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                            <div className="text-xs text-gray-400 truncate flex items-center gap-1">
                                {chat.metadata.lastMessagePreview || "Start chatting"}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default ChatList;
