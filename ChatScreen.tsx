
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Image as ImageIcon, Loader2, Video, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatService, ChatMessage, ChatMetadata } from '../services/chatService';
import { db } from '../services/firebaseService'; // Import real-time db instance
import { ref, onValue, off } from 'firebase/database'; // Import listener functions

const ChatScreen = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user, getUserByEmail } = useAuth();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [otherUser, setOtherUser] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!user || !chatId) {
        navigate('/login');
        return;
    }

    // 1. Get Metadata once (to know who we are talking to)
    chatService.getChatMetadata(chatId).then((meta: ChatMetadata | null) => {
         if (meta) {
            const other = meta.participants.find((e: string) => e !== user.email);
            setOtherUser(other || "");
        }
    });

    // 2. Real-time Listener for Messages
    const messagesRef = ref(db, `chats/${chatId}/messages`);
    
    const unsubscribe = onValue(messagesRef, (snapshot) => {
        const data = snapshot.val();
        if (!data) {
            setMessages([]);
            setIsLoading(false);
            return;
        }

        // Convert object to array
        const loadedMessages = Object.keys(data).map(key => ({
            ...data[key],
            id: key
        })).sort((a: any, b: any) => a.timestamp - b.timestamp);

        // Process Messages (handle legacy encrypted vs new plain text)
        const processedMsgs = loadedMessages.map((msg: any) => ({
             ...msg,
             text: msg.text || (msg.encryptedContent ? "🔒 Legacy Encrypted Message" : "")
        }));

        setMessages(processedMsgs);
        setIsLoading(false);
        // Small delay to ensure render is complete before scrolling
        setTimeout(scrollToBottom, 100); 
    });

    // Cleanup listener on unmount
    return () => {
        off(messagesRef);
    };
  }, [chatId, user]);

  const handleSend = async () => {
      if (!inputText.trim() || !user || !otherUser || !chatId) return;
      setIsSending(true);

      try {
          const msg: Omit<ChatMessage, 'id'> = {
              senderEmail: user.email,
              timestamp: Date.now(),
              text: inputText,
              type: 'text'
          };

          await chatService.sendMessage(chatId, msg);
          // Real-time listener will update the UI
          setInputText("");
      } catch (e) {
          console.error(e);
          alert("Failed to send message.");
      } finally {
          setIsSending(false);
      }
  };

  const handleCall = (type: 'audio' | 'video') => {
      navigate(`/call/${type}/${otherUser}`);
  };

  const otherUserProfile = getUserByEmail(otherUser);

  return (
    <div className="flex flex-col h-screen bg-[#0f0f11]">
        {/* Header */}
        <div className="pt-4 px-4 pb-4 bg-white/5 backdrop-blur-md border-b border-white/5 flex items-center justify-between z-20">
             <div className="flex items-center gap-3">
                <button onClick={() => navigate('/chats')} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                    <ArrowLeft size={20} />
                </button>
                <div className="flex items-center gap-3">
                    <img src={otherUserProfile?.avatar || "images/user_logo.png"} className="w-10 h-10 rounded-full object-cover" alt="avatar"/>
                    <div>
                        <div className="font-bold text-sm">{otherUserProfile?.username || "User"}</div>
                        {/* Display User ID (Email) here */}
                        <div className="text-[11px] text-gray-400">{otherUser}</div>
                    </div>
                </div>
             </div>
             <div className="flex items-center gap-3">
                 <button onClick={() => handleCall('audio')} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition">
                     <Phone size={20} />
                 </button>
                 <button onClick={() => handleCall('video')} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition">
                     <Video size={20} />
                 </button>
             </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 pb-24">
            {isLoading ? (
                <div className="flex justify-center mt-10"><Loader2 className="animate-spin text-[#1DB954]" /></div>
            ) : (
                messages.map((msg, i) => {
                    const isMe = msg.senderEmail === user?.email;
                    return (
                        <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] p-3 rounded-2xl ${isMe ? 'bg-[#1DB954] text-black rounded-tr-none' : 'bg-white/10 text-white rounded-tl-none'}`}>
                                <p className="text-sm break-words">{msg.text}</p>
                                <span className={`text-[9px] block text-right mt-1 ${isMe ? 'text-black/60' : 'text-gray-400'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                        </div>
                    );
                })
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#0f0f11] border-t border-white/5 pb-6">
            <div className="flex items-center gap-2 bg-white/10 rounded-full p-1 pr-2">
                <button className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/10">
                    <ImageIcon size={20} />
                </button>
                <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent border-none outline-none text-sm text-white px-2"
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <button 
                    onClick={handleSend}
                    disabled={isSending || !inputText.trim()}
                    className="p-2 bg-[#1DB954] text-black rounded-full hover:scale-105 transition disabled:opacity-50"
                >
                    {isSending ? <Loader2 size={18} className="animate-spin"/> : <Send size={18} className="ml-0.5"/>}
                </button>
            </div>
        </div>
    </div>
  );
};

export default ChatScreen;
