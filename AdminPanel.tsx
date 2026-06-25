import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, PlayCircle, Users, Music } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAudio } from '../../context/AudioContext';

const AdminPanel = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { allTracks, deleteTrack, playTrack } = useAudio();
  const [activeTab, setActiveTab] = useState<'songs' | 'users'>('songs');

  if (!isAdmin) {
      return <div className="p-10 text-center">Access Denied. Admins Only.</div>;
  }

  // Helper to get users for display (simulated)
  const users = JSON.parse(localStorage.getItem('myify_users_db') || '[]');

  const handleDelete = (track: any) => {
    if (window.confirm(`ADMIN DELETE: Are you sure you want to delete "${track.title}" uploaded by ${track.uploaderEmail}?`)) {
        deleteTrack(track);
    }
  };

  return (
    <div className="pt-4 pb-20 px-4 min-h-screen bg-[#0f0f11]">
        <div className="flex items-center gap-4 mb-6">
            <button onClick={() => navigate('/settings')} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold text-red-400">Admin Panel</h1>
        </div>

        <div className="flex bg-white/5 rounded-xl p-1 mb-6">
            <button 
                onClick={() => setActiveTab('songs')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition ${activeTab === 'songs' ? 'bg-white/10 text-white' : 'text-gray-400'}`}
            >
                <Music size={16} /> All Songs
            </button>
            <button 
                onClick={() => setActiveTab('users')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition ${activeTab === 'users' ? 'bg-white/10 text-white' : 'text-gray-400'}`}
            >
                <Users size={16} /> All Users
            </button>
        </div>

        {activeTab === 'songs' ? (
            <div className="flex flex-col gap-3">
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Total Songs: {allTracks.length}</h3>
                {allTracks.map((track, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                        <img src={track.cover} className="w-10 h-10 rounded-lg object-cover" alt="cover" />
                        <div className="flex-1 min-w-0">
                            <div className="font-bold text-sm truncate">{track.title}</div>
                            <div className="text-xs text-gray-400 truncate">By {track.uploaderEmail || 'System'}</div>
                        </div>
                        <button onClick={() => playTrack(track)} className="p-2 text-white hover:text-[#1DB954]">
                            <PlayCircle size={18} />
                        </button>
                        <button onClick={() => handleDelete(track)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-full">
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
            </div>
        ) : (
            <div className="flex flex-col gap-3">
                 <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Total Users: {users.length}</h3>
                 {users.map((u: any, i: number) => (
                     <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                         <img src={u.avatar} className="w-10 h-10 rounded-full object-cover" alt="avatar" />
                         <div className="flex-1 min-w-0">
                             <div className="font-bold text-sm truncate">{u.username}</div>
                             <div className="text-xs text-gray-400 truncate">{u.email}</div>
                         </div>
                         {u.email === 'st559504@gmail.com' && <span className="text-[10px] bg-red-500 px-2 py-0.5 rounded text-white">ADMIN</span>}
                     </div>
                 ))}
            </div>
        )}
    </div>
  );
};

export default AdminPanel;
