import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PLAYLISTS } from '../constants';
import { useAudio } from '../context/AudioContext';
import { Play, Shuffle, Heart, ArrowLeft } from 'lucide-react';

const Playlist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack } = useAudio();
  
  const playlist = PLAYLISTS.find(p => p.id === id);

  if (!playlist) return <div className="pt-20 text-center">Playlist not found</div>;

  const handlePlayAll = () => {
    if (playlist.tracks.length > 0) {
      playTrack(playlist.tracks[0], playlist.tracks);
    }
  };

  const handleShuffle = () => {
    const shuffled = [...playlist.tracks].sort(() => 0.5 - Math.random());
    if (shuffled.length > 0) {
      playTrack(shuffled[0], shuffled);
    }
  };

  return (
    <div className="pb-32 pt-4 px-0">
      <div className="px-4 mb-4">
        <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition backdrop-blur-md">
            <ArrowLeft size={20} />
        </button>
      </div>

      <div className="flex flex-col items-center text-center p-4">
        <img src={playlist.cover} alt={playlist.name} className="w-[200px] h-[200px] rounded-2xl shadow-2xl mb-4 object-cover" />
        <h2 className="text-2xl font-bold mb-1">{playlist.name}</h2>
        <p className="text-gray-400 text-sm mb-6">{playlist.desc} • By Myify</p>

        <div className="flex gap-4 mb-6">
          <button onClick={handlePlayAll} className="bg-gradient-to-r from-[#ff003c] to-[#ff7a00] text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-lg flex items-center gap-2 hover:scale-105 transition-transform">
            <Play size={16} fill="white" /> Play All
          </button>
          <button onClick={handleShuffle} className="bg-white/10 text-[#ffb347] px-6 py-2.5 rounded-full font-bold text-sm backdrop-blur-md border border-white/10 flex items-center gap-2 hover:bg-white/20 transition">
             <Shuffle size={16} /> Shuffle
          </button>
          <button className="bg-white/10 text-[#ff5f87] p-2.5 rounded-full backdrop-blur-md border border-white/10 hover:bg-white/20 transition">
            <Heart size={20} />
          </button>
        </div>
      </div>

      <div className="px-4">
        <h3 className="text-md font-bold mb-3">Tracks</h3>
        <div className="flex flex-col gap-2">
          {playlist.tracks.map((track, i) => (
            <div 
              key={i} 
              onClick={() => playTrack(track, playlist.tracks)}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer border border-white/5"
            >
              <img src={track.cover} alt={track.title} className="w-[50px] h-[50px] rounded-lg object-cover" />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="font-semibold text-sm truncate">{track.title}</span>
                <span className="text-xs text-gray-400 truncate">{track.artist}</span>
              </div>
               <span className="text-gray-500 text-xs">3:24</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Playlist;
