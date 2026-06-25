
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, PhoneOff, User, MoreVertical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CallScreen = () => {
  const { type, userId } = useParams<{ type: string, userId: string }>();
  const navigate = useNavigate();
  const { getUserByEmail } = useAuth();
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(type === 'audio');
  const [callStatus, setCallStatus] = useState("Calling...");
  const [duration, setDuration] = useState(0);

  const targetUser = userId ? getUserByEmail(userId) : null;

  useEffect(() => {
    // Simulate connection
    const timer = setTimeout(() => {
        setCallStatus("Connected");
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
      let interval: any;
      if (callStatus === "Connected") {
          interval = setInterval(() => {
              setDuration(prev => prev + 1);
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [callStatus]);

  const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleEndCall = () => {
      setCallStatus("Ending...");
      setTimeout(() => {
          navigate(-1);
      }, 500);
  };

  return (
    <div className="h-screen w-screen bg-[#1a1a1e] flex flex-col items-center justify-between relative overflow-hidden">
        {/* Background Blur */}
        <div className="absolute inset-0 z-0">
             <img src={targetUser?.avatar || "/images/user_logo.png"} className="w-full h-full object-cover opacity-30 blur-3xl" alt="bg"/>
        </div>

        {/* Video Placeholder (Self) */}
        {!isVideoOff && (
            <div className="absolute top-4 right-4 w-28 h-40 bg-black/50 rounded-xl border border-white/10 z-20 overflow-hidden shadow-2xl">
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <User size={24} className="text-gray-500"/>
                </div>
            </div>
        )}

        {/* Main Content */}
        <div className="relative z-10 flex flex-col items-center mt-20">
             <div className="w-32 h-32 rounded-full border-4 border-white/10 shadow-2xl overflow-hidden mb-6 relative">
                 <img src={targetUser?.avatar || "/images/user_logo.png"} className="w-full h-full object-cover" alt="avatar"/>
                 <div className="absolute inset-0 bg-black/10"></div>
             </div>
             <h2 className="text-2xl font-bold text-white mb-2">{targetUser?.username || userId}</h2>
             <div className="text-gray-300 text-sm font-semibold tracking-wide flex items-center gap-2">
                {callStatus === "Connected" && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>}
                {callStatus === "Connected" ? formatTime(duration) : callStatus}
             </div>
        </div>

        {/* Controls */}
        <div className="relative z-10 w-full p-8 pb-12">
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-4 flex justify-around items-center max-w-sm mx-auto shadow-2xl border border-white/5">
                
                <button 
                    onClick={() => setIsMuted(!isMuted)}
                    className={`p-4 rounded-full transition ${isMuted ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                    {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                </button>

                <button 
                    onClick={() => setIsVideoOff(!isVideoOff)}
                    className={`p-4 rounded-full transition ${isVideoOff ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                    {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
                </button>

                <button 
                    onClick={handleEndCall}
                    className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 transition shadow-lg hover:scale-110"
                >
                    <PhoneOff size={28} />
                </button>
            </div>
        </div>
    </div>
  );
};

export default CallScreen;
