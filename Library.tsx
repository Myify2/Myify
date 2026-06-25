
import React, { useState, useRef } from 'react';
import { Upload, Heart, Trash2, Loader2 } from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import { useAuth } from '../context/AuthContext';
import { Track } from '../types';
import { useNavigate } from 'react-router-dom';
import { fileToBase64 } from '../services/firebaseService';

const Library = () => {
  const { playTrack, addUploadedTrack, deleteTrack, allTracks, isLiked } = useAudio();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const artistRef = useRef<HTMLInputElement>(null);

  const myUploads = allTracks.filter(t => t.uploaderEmail === user?.email);
  const likedSongs = allTracks.filter(t => isLiked(t.title));

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        alert("Please login to upload songs.");
        navigate('/login');
        return;
    }

    const file = fileInputRef.current?.files?.[0];
    const cover = coverInputRef.current?.files?.[0];
    const name = nameRef.current?.value;
    const artist = artistRef.current?.value;

    if (file && name && artist) {
      // VALIDATION: Check file size (Limit to ~3MB)
      // Firebase Realtime DB has limits, and browser performance suffers with large Base64 strings.
      if (file.size > 3 * 1024 * 1024) {
          alert("File too large! Please upload songs under 3MB to ensure smooth playback for everyone.");
          return;
      }

      setIsUploading(true);
      try {
        // Convert to Base64 to store in Firebase DB
        const audioBase64 = await fileToBase64(file);
        const coverBase64 = cover ? await fileToBase64(cover) : 'images/playlist_cover_default.jpg';
        
        const newTrack: Track = {
          id: Date.now().toString(), 
          title: name,
          artist: artist,
          src: audioBase64,
          cover: coverBase64,
          likes: 0,
          uploaderName: user.username,
          uploaderEmail: user.email,
          uploaderAvatar: user.avatar,
          uploadDate: new Date().toLocaleDateString(),
          description: `Uploaded by ${user.username}`
        };

        await addUploadedTrack(newTrack);
        setShowUploadModal(false);
        
        if(nameRef.current) nameRef.current.value = "";
        if(artistRef.current) artistRef.current.value = "";
        if(fileInputRef.current) fileInputRef.current.value = "";
        if(coverInputRef.current) coverInputRef.current.value = "";
        
      } catch (err) {
        console.error("Upload failed", err);
        alert("Upload failed. File might be too large or network error.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleDelete = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${track.title}"? This action cannot be undone.`)) {
        deleteTrack(track);
    }
  };

  return (
    <div className="pb-32 pt-20 px-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Your Library</h2>
        <button 
          onClick={() => {
            if(user) setShowUploadModal(true);
            else navigate('/login');
          }}
          className="bg-[#1DB954] text-white px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 hover:bg-[#1ed760] transition"
        >
          <Upload size={16} /> Upload Song
        </button>
      </div>

      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
          <Heart size={20} fill="#ff3b3b" color="#ff3b3b" /> Liked Songs
        </h3>
        {likedSongs.length === 0 ? (
          <div className="text-gray-500 text-sm">No liked songs yet.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {likedSongs.map((track, i) => (
              <div 
                key={i} 
                onClick={() => playTrack(track)}
                className="bg-white/5 border border-white/5 rounded-xl p-2 flex flex-col items-center gap-2 cursor-pointer hover:bg-white/10 transition"
              >
                  <img src={track.cover} className="w-full aspect-square rounded-lg object-cover" alt="liked"/>
                  <div className="text-center w-full min-w-0">
                      <div className="font-semibold text-xs truncate w-full">{track.title}</div>
                      <div className="text-[10px] text-gray-400 truncate w-full">{track.artist}</div>
                  </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <hr className="border-white/10 my-6" />

      <section className="mb-6">
         <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
          <Upload size={20} className="text-blue-400"/> My Uploads
        </h3>
        <div className="flex flex-col gap-2">
          {myUploads.length === 0 ? (
            <div className="text-gray-500 text-sm p-4 text-center">No uploaded songs yet.</div>
          ) : (
            myUploads.map((track, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 group" onClick={() => playTrack(track)}>
                <img src={track.cover} alt="cover" className="w-[50px] h-[50px] rounded-lg object-cover" />
                <div className="flex-1 min-w-0 cursor-pointer">
                   <div className="font-semibold text-sm truncate">{track.title}</div>
                   <div className="text-xs text-gray-400 truncate">{track.artist}</div>
                </div>
                <button onClick={(e) => handleDelete(e, track)} className="p-2 text-gray-500 hover:text-red-500 transition opacity-0 group-hover:opacity-100">
                    <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
      
      {showUploadModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#1e1e1e] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-slide-up">
            <h3 className="text-xl font-bold mb-4">Upload Song</h3>
            <p className="text-xs text-gray-400 mb-4">Uploaded songs will be visible to all users.</p>
            <form onSubmit={handleUpload} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Audio File (Max 3MB)</label>
                <input ref={fileInputRef} type="file" accept="audio/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20" required />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Song Name</label>
                <input ref={nameRef} type="text" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none focus:border-[#1DB954]" placeholder="Enter song name" required />
              </div>
              <div>
                 <label className="block text-xs text-gray-400 mb-1">Artist Name</label>
                <input ref={artistRef} type="text" className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none focus:border-[#1DB954]" placeholder="Enter artist name" required />
              </div>
               <div>
                <label className="block text-xs text-gray-400 mb-1">Cover Image (Optional)</label>
                <input ref={coverInputRef} type="file" accept="image/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20" />
              </div>
              
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setShowUploadModal(false)} className="flex-1 py-2 rounded-full border border-white/20 hover:bg-white/5">Cancel</button>
                <button type="submit" disabled={isUploading} className="flex-1 py-2 rounded-full bg-[#1DB954] font-bold hover:bg-[#1ed760] disabled:opacity-50 flex justify-center">
                    {isUploading ? <Loader2 className="animate-spin" size={20} /> : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;
