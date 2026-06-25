
import React, { useState } from 'react';
import { useAudio } from '../context/AudioContext';
import { useAuth } from '../context/AuthContext';
import { Search as SearchIcon, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Search = () => {
  const [query, setQuery] = useState('');
  const { allTracks, playTrack } = useAudio();
  const { allUsers } = useAuth();
  const navigate = useNavigate();

  const filteredTracks = allTracks.filter(track => 
    track.title.toLowerCase().includes(query.toLowerCase()) || 
    track.artist.toLowerCase().includes(query.toLowerCase())
  );

  const filteredUsers = allUsers.filter(u => 
    u.username.toLowerCase().includes(query.toLowerCase()) ||
    u.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="pt-20 pb-32 px-4">
      <h1 className="text-2xl font-bold mb-4">Search</h1>
      
      <div className="sticky top-20 z-10 bg-[#0f0f11]/90 backdrop-blur-md pb-4">
        <div className="relative">
            <SearchIcon className="absolute left-3 top-3 text-gray-400" size={20} />
            <input 
                type="text"
                placeholder="Search songs or users..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white/10 border border-transparent focus:border-[#1DB954] rounded-xl py-3 pl-10 pr-4 text-white outline-none placeholder:text-gray-500 transition-all"
            />
        </div>
      </div>

      <div className="flex flex-col gap-6 mt-2">
        {query && filteredTracks.length === 0 && filteredUsers.length === 0 && (
            <div className="text-center text-gray-500 mt-10">No results found for "{query}"</div>
        )}
        
        {!query && (
            <div className="text-center text-gray-600 mt-20">
                <SearchIcon size={48} className="mx-auto mb-4 opacity-20" />
                <p>Play what you love</p>
                <p className="text-xs">Find friends and music on Myify.</p>
            </div>
        )}

        {/* User Results */}
        {query && filteredUsers.length > 0 && (
            <div>
                 <h2 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-wider">Profiles</h2>
                 <div className="flex flex-col gap-3">
                    {filteredUsers.map((u, i) => (
                        <div 
                          key={i} 
                          onClick={() => navigate(`/profile/${u.email}`)}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer"
                        >
                            <img src={u.avatar || "images/user_logo.png"} className="w-10 h-10 rounded-full object-cover border border-white/10" alt="avatar" />
                            <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-sm truncate">{u.username}</span>
                                <span className="text-xs text-gray-400 truncate">{u.email}</span>
                            </div>
                        </div>
                    ))}
                 </div>
            </div>
        )}

        {/* Track Results */}
        {query && filteredTracks.length > 0 && (
            <div>
                <h2 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-wider">Songs</h2>
                <div className="flex flex-col gap-2">
                    {filteredTracks.map((track, i) => (
                        <div 
                        key={i} 
                        onClick={() => playTrack(track)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer"
                        >
                        <img src={track.cover} alt={track.title} className="w-[50px] h-[50px] rounded-lg object-cover shadow-sm" />
                        <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-semibold text-sm truncate">{track.title}</span>
                            <span className="text-xs text-gray-400 truncate">{track.artist}</span>
                        </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default Search;
