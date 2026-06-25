
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLAYLISTS, ALL_TRACKS, INSTAGRAM_LINK, DEV_INSTAGRAM_HANDLE } from '../constants';
import { useAudio } from '../context/AudioContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Bell } from 'lucide-react';
import { Track } from '../types';

const Home = () => {
  const navigate = useNavigate();
  const { playTrack, recentTracks, allTracks, deleteTrack } = useAudio();
  const { isAdmin, user } = useAuth();
  const [greeting, setGreeting] = useState("Good Morning");
  
  const unreadCount = user?.notifications?.filter(n => !n.read).length || 0;

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setGreeting("Good Morning");
    else if (hour >= 12 && hour < 17) setGreeting("Good Afternoon");
    else if (hour >= 17 && hour < 21) setGreeting("Good Evening");
    else setGreeting("Good Night");
  }, []);

  const displayTracks = allTracks.length > 0 ? allTracks : ALL_TRACKS;

  const handleDelete = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    if (window.confirm(`ADMIN: Delete "${track.title}" globally?`)) {
        deleteTrack(track, user?.email);
    }
  };

  return (
    <div className="pb-32 pt-20 px-4">
      {/* Header Row */}
      <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">{greeting}</h2>
          <button 
            onClick={() => navigate('/notifications')} 
            className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition relative"
          >
              <Bell size={20} />
              {unreadCount > 0 && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#0f0f11]"></span>}
          </button>
      </div>

      {/* Playlists */}
      <section className="mb-6">
        <div className="grid grid-cols-2 gap-3">
          {PLAYLISTS.map((playlist) => (
            <div 
              key={playlist.id}
              onClick={() => navigate(`/playlist/${playlist.id}`)}
              className="bg-white/5 border border-white/5 rounded-xl p-2 flex items-center gap-3 cursor-pointer hover:bg-white/10 transition-all active:scale-95 shadow-lg overflow-hidden relative"
            >
               <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-black/20 to-transparent pointer-events-none"></div>
              <img src={playlist.cover} alt={playlist.name} className="w-[58px] h-[58px] rounded-lg shadow-md object-cover" />
              <div className="flex flex-col min-w-0 z-10">
                <strong className="text-sm truncate">{playlist.name}</strong>
                <span className="text-[10px] text-gray-400 truncate">{playlist.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Played */}
      {recentTracks.length > 0 && (
        <section className="mb-6 animate-fade-in">
          <div className="flex justify-between items-center mb-3">
             <h3 className="text-md font-bold text-white">Recently Played</h3>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar">
            {recentTracks.map((r, i) => (
              <div 
                key={i} 
                onClick={() => playTrack(r)}
                className="min-w-[120px] max-w-[120px] cursor-pointer hover:opacity-80 transition"
              >
                <img src={r.cover} alt={r.title} className="w-full h-[120px] rounded-lg object-cover shadow-lg mb-2" />
                <strong className="text-xs truncate block">{r.title}</strong>
                <small className="text-[10px] text-gray-400 truncate block">{r.artist}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top Tracks */}
      <section>
        <h3 className="text-md font-bold text-white mb-3">Top tracks & Uploads</h3>
        <div className="flex flex-col gap-2">
          {displayTracks.slice(0, 10).map((track, i) => (
            <div 
              key={i} 
              onClick={() => playTrack(track, displayTracks)}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer border border-transparent hover:border-white/5 group"
            >
              <img src={track.cover} alt={track.title} className="w-[52px] h-[52px] rounded-lg object-cover shadow-sm" />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="font-semibold text-sm truncate">{track.title}</span>
                <span className="text-xs text-gray-400 truncate">{track.uploaderName ? track.uploaderName : track.artist}</span>
              </div>
              <button className="text-gray-400 hover:text-white p-2">
                 <i className="fas fa-play text-xs"></i>
              </button>
              {isAdmin && (
                  <button onClick={(e) => handleDelete(e, track)} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition z-10">
                      <Trash2 size={16} />
                  </button>
              )}
            </div>
          ))}
        </div>
      </section>
      
      <div className="mt-8 text-center pb-8">
         <a href={INSTAGRAM_LINK} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[#E1306C] text-sm font-semibold bg-white/5 px-4 py-2 rounded-full hover:bg-white/10 transition">
            <i className="fab fa-instagram text-lg"></i>
            {DEV_INSTAGRAM_HANDLE}
         </a>
      </div>
    </div>
  );
};

export default Home;
