import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, PlayCircle, UserPlus, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { AppNotification } from '../types';

const Notifications = () => {
  const navigate = useNavigate();
  const { user, markNotificationsRead } = useAuth();
  const { allTracks, playTrack } = useAudio();

  useEffect(() => {
    markNotificationsRead();
  }, []);

  const handlePlay = (trackId: string) => {
    const track = allTracks.find(t => t.id === trackId);
    if (track) {
        playTrack(track);
    } else {
        alert("Song may have been deleted.");
    }
  };

  const handleFollowClick = (notif: AppNotification) => {
      if (notif.followerEmail) {
          navigate(`/profile/${notif.followerEmail}`);
      }
  };

  const renderAvatar = (notif: AppNotification) => {
    const isDefault = !notif.followerAvatar || notif.followerAvatar === 'images/user_logo.png';
    return isDefault ? (
      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
         <User size={16} className="text-gray-300"/>
      </div>
    ) : (
      <img src={notif.followerAvatar} className="w-8 h-8 rounded-full object-cover border border-white/20" alt="follower" />
    );
  };

  return (
    <div className="pt-4 pb-20 px-4 min-h-screen bg-[#0f0f11]">
        <div className="flex items-center gap-4 mb-6">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold">Notifications</h1>
        </div>

        {!user?.notifications || user.notifications.length === 0 ? (
             <div className="text-center text-gray-500 mt-20">
                <Bell size={48} className="mx-auto mb-4 opacity-20" />
                <p>No notifications yet</p>
             </div>
        ) : (
            <div className="flex flex-col gap-3">
                {user.notifications.map((notif, i) => (
                    <div 
                        key={i} 
                        onClick={() => notif.type === 'follow' ? handleFollowClick(notif) : null}
                        className={`bg-white/5 border border-white/5 rounded-xl p-4 flex gap-3 items-start hover:bg-white/10 transition ${notif.type === 'follow' ? 'cursor-pointer' : ''}`}
                    >
                        {/* Icon based on Type */}
                        <div className={`p-2 rounded-full mt-1 ${notif.type === 'follow' ? 'bg-blue-500' : 'bg-[#1DB954]'}`}>
                            {notif.type === 'follow' ? <UserPlus size={16} className="text-white"/> : <Bell size={16} className="text-black" />}
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                            {notif.type === 'follow' ? (
                                <p className="text-sm text-gray-200">
                                    <span className="font-bold text-white">{notif.followerName}</span> started following you.
                                </p>
                            ) : (
                                <p className="text-sm text-gray-200">
                                    <span className="font-bold text-white">{notif.uploaderName}</span> uploaded a new song: <span className="font-bold text-[#1DB954]">{notif.songName}</span>
                                </p>
                            )}
                            <span className="text-xs text-gray-500 block mt-1">{notif.time}</span>
                        </div>

                        {/* Action */}
                        {notif.type === 'upload' && notif.trackId && (
                            <button onClick={(e) => { e.stopPropagation(); handlePlay(notif.trackId!); }} className="text-white hover:scale-110 transition">
                                <PlayCircle size={28} />
                            </button>
                        )}
                        {notif.type === 'follow' && (
                             renderAvatar(notif)
                        )}
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default Notifications;
