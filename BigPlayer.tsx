
import React, { useState } from 'react';
import { useAudio } from '../context/AudioContext';
import { useAuth } from '../context/AuthContext';
import { 
  Play, Pause, SkipForward, SkipBack, Heart, ChevronDown, 
  Shuffle, Repeat, MoreHorizontal, UserPlus, UserMinus, Info, X, User 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ADMIN_EMAIL } from '../constants';

const BigPlayer = () => {
  const { 
    currentTrack, isPlaying, togglePlayPause, playNext, playPrev, 
    seek, currentTime, duration, isBigPlayerOpen, minimizeBigPlayer,
    likeTrack, isLiked, shuffle, toggleShuffle, repeatMode, toggleRepeat
  } = useAudio();
  
  const { user, followUser, unfollowUser, getUserByEmail } = useAuth();
  const navigate = useNavigate();

  const [touchStart, setTouchStart] = useState<{x: number, y: number} | null>(null);
  const [dragY, setDragY] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [showInfo, setShowInfo] = useState(false);

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const currentY = e.touches[0].clientY;
    const currentX = e.touches[0].clientX;
    
    const diffY = currentY - touchStart.y;
    const diffX = currentX - touchStart.x;
    
    // Prioritize Vertical Drag for minimize
    if (diffY > 0 && Math.abs(diffX) < Math.abs(diffY)) {
       setDragY(diffY);
       setDragX(0);
    } 
    // Horizontal for skip
    else if (Math.abs(diffX) > Math.abs(diffY)) {
        setDragX(diffX);
        setDragY(0);
    }
  };

  const handleTouchEnd = () => {
    if (!touchStart) return;

    // Thresholds
    if (dragY > 150) {
      minimizeBigPlayer();
    }
    else if (dragX > 100) {
      playPrev();
    }
    else if (dragX < -100) {
      playNext();
    }

    setDragY(0);
    setDragX(0);
    setTouchStart(null);
  };

  let uploaderName = currentTrack?.uploaderName;
  let uploaderAvatar = currentTrack?.uploaderAvatar;
  let uploaderEmail = currentTrack?.uploaderEmail;

  if (uploaderEmail === ADMIN_EMAIL) {
    const adminProfile = getUserByEmail(ADMIN_EMAIL);
    if (adminProfile) {
        uploaderName = adminProfile.username;
        uploaderAvatar = adminProfile.avatar;
    } else {
        uploaderName = "Myify Admin";
        uploaderAvatar = "images/user_logo.png";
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

  const handleProfileClick = () => {
    if (uploaderEmail) {
        setShowInfo(false);
        minimizeBigPlayer();
        navigate(`/profile/${uploaderEmail}`);
    }
  };

  const renderAvatar = () => {
    const isDefault = !uploaderAvatar || uploaderAvatar === 'images/user_logo.png';
    return isDefault ? (
      <div className="w-14 h-14 rounded-full border-2 border-[#1DB954] flex items-center justify-center bg-white/10">
         <User size={24} className="text-gray-300"/>
      </div>
    ) : (
      <img 
        src={uploaderAvatar} 
        alt="uploader" 
        className="w-14 h-14 rounded-full border-2 border-[#1DB954] object-cover"
      />
    );
  };

  if (!currentTrack || !isBigPlayerOpen) return null;

  return (
    <>
    <div 
      className="fixed inset-0 z-50 flex flex-col bg-black/60 backdrop-blur-3xl"
      style={{ 
        transform: `translate(${dragX}px, ${dragY}px)`, 
        opacity: Math.max(0.5, 1 - (dragY / 800)),
        transition: (dragY === 0 && dragX === 0) ? 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none' 
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img src={currentTrack.cover} alt="" className="w-full h-full object-cover opacity-50 blur-3xl scale-110" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/80 to-[#0f0f11]"></div>
      </div>

      <div className="relative z-10 flex items-center justify-between px-6 py-6 mt-6">
        <button onClick={minimizeBigPlayer} className="text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10 transition">
          <ChevronDown size={30} />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold drop-shadow-sm">Now Playing</span>
          <span className="text-xs font-bold truncate max-w-[200px] text-white/90">
             {uploaderName || "Myify Music"}
          </span>
        </div>
        <button onClick={() => setShowInfo(true)} className="text-white/80 hover:text-white p-2 hover:bg-white/10 rounded-full transition">
          <MoreHorizontal size={24} />
        </button>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center px-8 py-4">
        <img 
          src={currentTrack.cover} 
          alt={currentTrack.title} 
          className="w-full aspect-square max-w-[340px] rounded-3xl shadow-[0_30px_60px_-10px_rgba(0,0,0,0.5)] border border-white/10 object-cover"
        />
      </div>

      <div className="relative z-10 px-8 pb-12 pt-2 flex flex-col gap-6">
        
        <div className="flex justify-between items-center">
          <div className="flex flex-col min-w-0 pr-4">
            <h2 className="text-2xl font-bold text-white truncate leading-tight drop-shadow-md">{currentTrack.title}</h2>
            <p className="text-lg text-gray-400 truncate drop-shadow-sm">{currentTrack.artist}</p>
          </div>
          <div className="flex gap-4 items-center">
             {!isSelf && uploaderEmail && (
                <button 
                  onClick={handleFollowToggle} 
                  className={`transition p-2 flex items-center justify-center ${isFollowing ? 'text-[#1DB954]' : 'text-gray-300 hover:text-white'}`} 
                  title={isFollowing ? "Unfollow" : "Follow"}
                >
                   {isFollowing ? <UserMinus size={28} /> : <UserPlus size={28} />}
                </button>
             )}
            <button onClick={() => likeTrack(currentTrack.title)} className="transition-transform active:scale-90">
              <Heart 
                size={26} 
                fill={isLiked(currentTrack.title) ? "#ef4444" : "none"} 
                color={isLiked(currentTrack.title) ? "#ef4444" : "white"} 
              />
            </button>
          </div>
        </div>

        <div className="w-full group">
          <input 
            type="range" 
            min="0" 
            max={duration || 0} 
            value={currentTime} 
            onChange={(e) => seek(Number(e.target.value))}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer hover:h-1.5 transition-all accent-[#1DB954]"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2 font-mono font-medium">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button 
            onClick={toggleShuffle} 
            className={`transition p-2 rounded-full ${shuffle ? 'text-[#1DB954] bg-white/10' : 'text-gray-300 hover:text-white'}`}
          >
            <Shuffle size={20} />
          </button>
          
          <div className="flex items-center gap-6">
            <button onClick={playPrev} className="text-white hover:scale-110 transition active:scale-90">
              <SkipBack size={36} fill="white" />
            </button>
            <button 
              onClick={togglePlayPause} 
              className="w-18 h-18 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition shadow-xl active:scale-95"
            >
              {isPlaying ? <Pause size={36} fill="black" /> : <Play size={36} fill="black" className="ml-1" />}
            </button>
            <button onClick={playNext} className="text-white hover:scale-110 transition active:scale-90">
              <SkipForward size={36} fill="white" />
            </button>
          </div>

          <button 
            onClick={toggleRepeat} 
            className={`transition p-2 rounded-full ${repeatMode !== 'off' ? 'text-[#1DB954] bg-white/10' : 'text-gray-300 hover:text-white'} relative`}
          >
            <Repeat size={20} />
            {repeatMode === 'one' && (
              <span className="absolute top-1 right-1 text-[8px] font-bold text-[#1DB954]">1</span>
            )}
          </button>
        </div>
      </div>
    </div>

    {showInfo && (
      <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowInfo(false)}>
        <div 
          className="bg-[#1e1e1e] w-full max-w-md rounded-t-3xl p-6 border-t border-white/10 animate-slide-up shadow-2xl" 
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Info size={20} className="text-[#1DB954]"/> About Song
            </h3>
            <button onClick={() => setShowInfo(false)} className="bg-white/10 p-2 rounded-full text-gray-400 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div 
            onClick={handleProfileClick}
            className="flex gap-4 items-center mb-6 p-4 bg-white/5 rounded-xl border border-white/5 cursor-pointer hover:bg-white/10 transition"
          >
             {renderAvatar()}
             <div>
                <span className="text-xs text-gray-400 uppercase">Uploaded By</span>
                <div className="font-bold text-lg">{uploaderName || "Unknown"}</div>
                <div className="text-xs text-[#1DB954]">View Profile</div>
             </div>
          </div>

          <div className="space-y-4 text-sm text-gray-300">
             <div className="flex justify-between border-b border-white/5 pb-2">
                <span>Title</span>
                <span className="text-white font-semibold">{currentTrack.title}</span>
             </div>
             <div className="flex justify-between border-b border-white/5 pb-2">
                <span>Artist</span>
                <span className="text-white font-semibold">{currentTrack.artist}</span>
             </div>
          </div>

        </div>
      </div>
    )}
    </>
  );
};

export default BigPlayer;
