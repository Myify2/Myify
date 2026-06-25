import React, { useState } from 'react';
import { useAudio } from '../context/AudioContext';
import { useAuth } from '../context/AuthContext';
import { Play, Pause, SkipForward, Heart, UserPlus, UserMinus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_EMAIL } from '../constants';

const MiniPlayer = () => {
  const { 
    currentTrack, isPlaying, togglePlayPause, playNext, 
    likeTrack, isLiked, isBigPlayerOpen, openBigPlayer, closePlayer
  } = useAudio();
  const { user, followUser, unfollowUser, getUserByEmail } = useAuth();
  const navigate = useNavigate();

  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  if (!currentTrack || isBigPlayerOpen) return null;

  const handleControls = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    action();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const endY = e.changedTouches[0].clientY;
    const diffY = endY - touchStartY;

    if (diffY > 50) {
      closePlayer(); 
    }
    setTouchStartY(null);
  };

  // Logic for Admin Display
  let uploaderName = currentTrack.uploaderName;
  const uploaderEmail = currentTrack.uploaderEmail;
  
  if (uploaderEmail === ADMIN_EMAIL) {
    const adminProfile = getUserByEmail(ADMIN_EMAIL);
    if (adminProfile) {
        uploaderName = adminProfile.username;
    } else {
        uploaderName = "Myify Admin";
    }
  }

  const isFollowing = uploaderEmail && user?.following?.includes(uploaderEmail);
  const isSelf = uploaderEmail === user?.email;

  const handleFollowToggle = () => {
    if (!user) {
        alert("Please login to follow users.");
        return navigate('/login');
    }
    if (uploaderEmail) {
      if (isFollowing) {
        unfollowUser(uploaderEmail);
      } else {
        followUser(uploaderEmail);
      }
    }
  };

  return (
    <div 
      onClick={openBigPlayer}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed bottom-[90px] left-3 right-3 h-[60px] rounded-xl glass-high flex items-center justify-between px-3 z-40 shadow-2xl animate-slide-up cursor-pointer border border-white/10 active:scale-[0.99] transition-transform"
    >
      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-white/20 rounded-full opacity-0 hover:opacity-100 transition-opacity"></div>

      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className={`relative w-[42px] h-[42px] rounded-lg overflow-hidden shadow-lg border border-white/10 ${isPlaying ? 'animate-spin-slow' : ''}`}>
           <img 
            src={currentTrack.cover} 
            alt="cover" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-1.5 h-1.5 bg-[#1a1a1a] rounded-full ring-1 ring-white/20"></div>
          </div>
        </div>
        
        <div className="flex flex-col justify-center min-w-0">
          <span className="font-bold text-xs text-white truncate">{currentTrack.title}</span>
          <span className="text-[10px] text-gray-400 truncate">{uploaderName || currentTrack.artist}</span>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0 pr-1">
        
        {!isSelf && uploaderEmail && (
            <button onClick={(e) => handleControls(e, handleFollowToggle)} className={`active:scale-90 transition ${isFollowing ? 'text-[#1DB954]' : 'text-gray-400 hover:text-white'}`}>
                {isFollowing ? <UserMinus size={18} /> : <UserPlus size={18} />}
            </button>
        )}

        <button onClick={(e) => handleControls(e, () => likeTrack(currentTrack.title))} className="active:scale-90 transition">
          <Heart size={18} fill={isLiked(currentTrack.title) ? "#ef4444" : "none"} color={isLiked(currentTrack.title) ? "#ef4444" : "white"} />
        </button>

        <button onClick={(e) => handleControls(e, togglePlayPause)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 transition shadow-lg">
          {isPlaying ? <Pause size={16} fill="black" /> : <Play size={16} fill="black" className="ml-0.5" />}
        </button>

        <button onClick={(e) => handleControls(e, playNext)} className="text-gray-300 hover:text-white active:scale-90 transition">
           <SkipForward size={20} fill="currentColor" />
        </button>
      </div>
    </div>
  );
};

export default MiniPlayer;
