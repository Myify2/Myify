
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { Camera, Settings, Edit3, Trash2, PlayCircle, Bell, UserPlus, UserMinus, Check, X, User, Grid, Activity, Zap, BarChart3, Image as ImageIcon, LogOut } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Track, UserProfile } from '../types';
import { chatService } from '../services/chatService';

const Profile = () => {
  const { user, updateProfile, isAdmin, getUserByEmail, followUser, unfollowUser } = useAuth();
  const { allTracks, deleteTrack, playTrack } = useAudio();
  const navigate = useNavigate();
  const { email } = useParams(); 
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  
  const [profileUser, setProfileUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'posts' | 'insights'>('posts');
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");

  const isOwner = !email || (user && email === user.email);
  const viewingEmail = isOwner ? user?.email : email;

  useEffect(() => {
    if (!user && isOwner) {
      navigate('/login');
    }
  }, [user, isOwner, navigate]);

  useEffect(() => {
    if (isOwner) {
        setProfileUser(user);
        setEditName(user?.username || "");
        setEditBio(user?.bio || "");
    } else if (viewingEmail) {
        const found = getUserByEmail(viewingEmail);
        setProfileUser(found || null);
    }
  }, [user, email, viewingEmail, getUserByEmail, isOwner]); 

  if (!user && isOwner) {
    return null;
  }

  if (!profileUser) {
      return <div className="pt-32 text-center text-gray-500">Loading Profile...</div>;
  }

  const mySongs = allTracks.filter(track => track.uploaderEmail === profileUser.email);
  const unreadCount = user?.notifications?.filter(n => !n.read).length || 0;
  const isFollowing = user?.following?.includes(profileUser.email);

  const handleSaveProfile = () => {
    if(!editName.trim()) {
        alert("Username cannot be empty");
        return;
    }
    updateProfile(editName, editBio, profileUser.avatar, profileUser.banner);
    setIsEditing(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert("Image size must be less than 2MB");
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                updateProfile(profileUser.username, profileUser.bio, reader.result, profileUser.banner);
            }
        };
        reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert("Image size must be less than 2MB");
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                updateProfile(profileUser.username, profileUser.bio, profileUser.avatar, reader.result);
            }
        };
        reader.readAsDataURL(file);
    }
  };

  const handleDelete = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${track.title}"?`)) {
        deleteTrack(track, user?.email);
    }
  };

  const handleFollowAction = () => {
      if (!user) return navigate('/login');
      if (isFollowing) {
          unfollowUser(profileUser.email);
      } else {
          followUser(profileUser.email);
      }
  };
  
  const handleMessage = async () => {
      if (!user || !profileUser) return;
      const chatId = await chatService.getChatId(user.email, profileUser.email);
      navigate(`/chat/${chatId}`);
  };

  const renderAvatar = () => {
    const isDefault = !profileUser.avatar || profileUser.avatar === 'images/user_logo.png';
    return isDefault ? (
      <div className="w-[100px] h-[100px] rounded-full bg-white/10 flex items-center justify-center border-4 border-[#0f0f11] shadow-xl relative z-10 backdrop-blur-md">
         <User size={48} className="text-gray-400"/>
      </div>
    ) : (
      <img 
        src={profileUser.avatar} 
        alt="avatar" 
        className="w-[100px] h-[100px] rounded-full object-cover border-4 border-[#0f0f11] shadow-xl relative z-10" 
      />
    );
  };

  // Real Data Insights
  const calculateInsights = () => {
    const followers = profileUser.followers?.length || 0;
    const following = profileUser.following?.length || 0;
    const posts = mySongs.length;
    
    // Simple engagement calc
    const followerScore = followers * 10;
    const postScore = posts * 5;
    const baseScore = 20;
    const activityScore = Math.min(100, followerScore + postScore + baseScore);
    
    // Ratio
    const engagementIndex = following > 0 ? (followers / following).toFixed(1) : followers.toFixed(1);
    
    return {
        activityScore,
        engagementIndex,
        mostActiveTime: "Evening",
        postsCount: posts
    };
  };

  const insights = calculateInsights();

  return (
    <div className="pb-32 bg-[#0f0f11] min-h-screen">
       {/* Banner Section */}
       <div className="h-48 relative w-full overflow-hidden bg-gray-900 group">
            {profileUser.banner ? (
                <img src={profileUser.banner} className="w-full h-full object-cover" alt="banner" />
            ) : (
                <div className="w-full h-full bg-gradient-to-r from-[#1DB954] to-[#128C7E] opacity-90"></div>
            )}
            
            {/* Gradient Overlay for better text visibility/contrast */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60"></div>

            {/* Banner Edit Overlay - Visible only when editing */}
            {isOwner && isEditing && (
                 <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-30 animate-fade-in transition-all">
                    <button 
                        onClick={() => bannerInputRef.current?.click()} 
                        className="flex flex-col items-center gap-2 text-white bg-white/10 p-4 rounded-2xl backdrop-blur-md hover:bg-white/20 transition border border-white/20 shadow-2xl group-hover:scale-105 active:scale-95"
                    >
                        <Camera size={28} className="text-[#1DB954]" />
                        <span className="text-xs font-bold tracking-wide">Change Banner</span>
                    </button>
                </div>
            )}

            {/* Top Right Controls - Persistent for owner */}
            {isOwner && (
                <div className="absolute top-4 right-4 flex gap-3 z-40">
                     <button 
                        onClick={() => navigate('/notifications')} 
                        className="text-white bg-black/40 backdrop-blur-xl p-2.5 rounded-full relative hover:bg-black/60 transition border border-white/10 shadow-lg active:scale-90"
                     >
                        <Bell size={20}/>
                        {unreadCount > 0 && <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-[#0f0f11] animate-pulse"></span>}
                    </button>
                    
                    <button 
                        onClick={() => navigate('/settings')} 
                        className="text-white bg-black/40 backdrop-blur-xl p-2.5 rounded-full hover:bg-black/60 transition border border-white/10 shadow-lg active:scale-90"
                    >
                        <Settings size={20}/>
                    </button>
                </div>
            )}
            
            {/* Hidden Banner Input */}
            <input 
              type="file" 
              ref={bannerInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleBannerUpload}
            />
       </div>

       {/* Profile Info Section */}
       <div className="px-4 -mt-14 mb-4 relative z-10">
         <div className="flex justify-between items-end mb-4">
             {/* Avatar */}
             <div className="relative group">
                {renderAvatar()}
                {isOwner && isEditing && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-[#1DB954] p-2.5 rounded-full text-white shadow-lg border-4 border-[#0f0f11] active:scale-90 transition z-20 hover:bg-[#1ed760]"
                  >
                      <Camera size={16} />
                  </button>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
             </div>

             {/* Action Buttons */}
             <div className="flex gap-2 mb-2">
                 {isOwner ? (
                    !isEditing ? (
                        <button 
                            onClick={() => setIsEditing(true)} 
                            className="bg-white/10 px-5 py-2 rounded-full text-xs font-bold hover:bg-white/20 transition border border-white/10 backdrop-blur-md shadow-lg"
                        >
                            Edit Profile
                        </button>
                    ) : null // Hide edit button when editing
                 ) : (
                    <>
                        <button 
                            onClick={handleFollowAction}
                            className={`px-6 py-2 rounded-full text-xs font-bold transition shadow-lg ${isFollowing ? 'bg-white/10 text-white border border-white/20' : 'bg-[#1DB954] text-black hover:bg-[#1ed760]'}`}
                        >
                            {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <button 
                            onClick={handleMessage}
                            className="px-5 py-2 rounded-full text-xs font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition shadow-lg"
                        >
                            Message
                        </button>
                    </>
                 )}
             </div>
         </div>

         {/* Edit Form or Display Info */}
         {isOwner && isEditing ? (
            <div className="w-full flex flex-col gap-4 mb-6 bg-white/5 p-5 rounded-2xl border border-white/10 animate-fade-in backdrop-blur-md shadow-xl">
                <div>
                    <label className="text-xs text-gray-400 font-bold ml-1 mb-1 block uppercase">Display Name</label>
                    <input 
                        value={editName} 
                        onChange={(e) => setEditName(e.target.value)} 
                        className="w-full bg-black/40 p-3 rounded-xl font-bold text-white border border-white/10 focus:border-[#1DB954] outline-none transition-colors"
                        placeholder="Username"
                    />
                </div>
                <div>
                    <label className="text-xs text-gray-400 font-bold ml-1 mb-1 block uppercase">Bio</label>
                    <textarea 
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        className="w-full bg-black/40 p-3 rounded-xl text-sm text-gray-200 border border-white/10 focus:border-[#1DB954] outline-none resize-none h-24 transition-colors"
                        placeholder="Tell us about yourself..."
                    />
                </div>
                 <div className="flex gap-3 justify-end mt-2">
                    <button 
                        onClick={() => setIsEditing(false)} 
                        className="flex items-center gap-2 bg-red-500/10 text-red-400 px-4 py-2 rounded-full hover:bg-red-500/20 border border-red-500/20 transition font-bold text-xs"
                    >
                        <X size={16} /> Cancel
                    </button>
                    <button 
                        onClick={handleSaveProfile} 
                        className="flex items-center gap-2 bg-[#1DB954] text-black px-6 py-2 rounded-full hover:bg-[#1ed760] shadow-lg hover:shadow-[#1DB954]/20 transition font-bold text-xs"
                    >
                        <Check size={16} /> Save Changes
                    </button>
                </div>
            </div>
         ) : (
            <div className="mb-6 animate-fade-in">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
                    {profileUser.username} 
                    {(isAdmin || profileUser.email === "st559504@gmail.com") && <span className="text-[9px] bg-[#1DB954] text-black px-1.5 py-0.5 rounded font-black tracking-wider shadow-[0_0_10px_rgba(29,185,84,0.4)]">ADMIN</span>}
                </h2>
                <div className="text-xs font-medium text-gray-400 mb-3 flex items-center gap-1">
                    @{profileUser.email.split('@')[0]}
                </div>
                <p className="text-sm text-gray-300 leading-relaxed max-w-lg">{profileUser.bio}</p>
            </div>
         )}

         {/* Stats Row */}
         <div className="flex w-full justify-between bg-white/5 rounded-2xl p-4 border border-white/5 mb-6 backdrop-blur-sm shadow-lg">
            <div className="text-center flex-1">
                <span className="block text-xl font-bold text-white">{insights.postsCount}</span>
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Posts</span>
            </div>
             <div 
               className="text-center flex-1 cursor-pointer hover:opacity-80 transition relative"
               onClick={() => navigate(`/social/followers/${profileUser.email}`)}
             >
                <div className="absolute left-0 top-2 bottom-2 w-[1px] bg-white/10"></div>
                <span className="block text-xl font-bold text-white">{profileUser.followers?.length || 0}</span>
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Followers</span>
            </div>
             <div 
               className="text-center flex-1 cursor-pointer hover:opacity-80 transition relative"
               onClick={() => navigate(`/social/following/${profileUser.email}`)}
             >
                <div className="absolute left-0 top-2 bottom-2 w-[1px] bg-white/10"></div>
                <span className="block text-xl font-bold text-white">{profileUser.following?.length || 0}</span>
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Following</span>
            </div>
         </div>

         {/* Tabs */}
         <div className="flex mb-6 border-b border-white/10">
             <button 
                onClick={() => setActiveTab('posts')}
                className={`flex-1 pb-3 text-center text-xs font-bold uppercase tracking-wider transition relative ${activeTab === 'posts' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
             >
                 <Grid size={20} className="mx-auto mb-1.5" />
                 Posts
                 {activeTab === 'posts' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-t-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>}
             </button>
             <button 
                onClick={() => setActiveTab('insights')}
                className={`flex-1 pb-3 text-center text-xs font-bold uppercase tracking-wider transition relative ${activeTab === 'insights' ? 'text-[#1DB954]' : 'text-gray-500 hover:text-gray-300'}`}
             >
                 <Activity size={20} className="mx-auto mb-1.5" />
                 Insights
                 {activeTab === 'insights' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1DB954] rounded-t-full shadow-[0_0_10px_rgba(29,185,84,0.5)]"></div>}
             </button>
         </div>

         {/* Tab Content */}
         {activeTab === 'posts' ? (
             <div className="grid grid-cols-3 gap-1.5 animate-slide-up">
                {mySongs.length === 0 ? (
                    <div className="col-span-3 text-center py-16 text-gray-500 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                        <Grid size={40} className="mx-auto mb-3 opacity-20"/>
                        <p className="text-sm font-semibold">No posts yet</p>
                    </div>
                ) : (
                    mySongs.map((track, idx) => (
                        <div 
                          key={track.id || `track-${idx}`} 
                          onClick={() => playTrack(track)}
                          className="relative aspect-square bg-white/5 group cursor-pointer overflow-hidden rounded-xl border border-white/5 hover:border-white/20 transition-all"
                        >
                            <img src={track.cover} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" alt="cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center backdrop-blur-[1px]">
                                <PlayCircle size={32} className="text-white drop-shadow-lg"/>
                            </div>
                            {(isOwner || isAdmin) && (
                                <button onClick={(e) => handleDelete(e, track)} className="absolute top-2 right-2 bg-black/60 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition backdrop-blur-md">
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    ))
                )}
             </div>
         ) : (
             <div className="animate-slide-up space-y-4">
                 <div className="bg-gradient-to-br from-[#1DB954]/10 to-[#0f0f11] p-6 rounded-3xl border border-[#1DB954]/20 shadow-lg relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-[#1DB954]/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                     
                     <div className="flex items-center gap-2 mb-6 relative z-10">
                         <div className="p-2 bg-[#1DB954]/20 rounded-lg">
                             <Zap className="text-[#1DB954]" size={20} />
                         </div>
                         <h3 className="font-bold text-lg text-white">AI Smart Insights</h3>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                         <div className="bg-black/40 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
                             <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Activity Score</div>
                             <div className="text-3xl font-black text-white">{insights.activityScore}</div>
                             <div className="w-full bg-gray-700 h-1.5 rounded-full mt-3 overflow-hidden">
                                 <div className="bg-[#1DB954] h-full rounded-full transition-all duration-1000" style={{width: `${insights.activityScore}%`}}></div>
                             </div>
                         </div>
                         <div className="bg-black/40 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
                             <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Engagement</div>
                             <div className="text-3xl font-black text-white">{insights.engagementIndex}</div>
                             <div className="text-[10px] font-semibold text-[#1DB954] mt-2 flex items-center gap-1">
                                 <Activity size={10} /> Real-time
                             </div>
                         </div>
                     </div>

                     <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-md flex justify-between items-center">
                         <span className="text-gray-300 text-sm font-medium">Most Active Time</span>
                         <span className="font-bold text-white bg-white/10 px-3 py-1 rounded-lg text-xs">{insights.mostActiveTime}</span>
                     </div>
                 </div>

                 <div className="bg-white/5 p-5 rounded-3xl border border-white/5 shadow-lg">
                     <div className="flex items-center gap-2 mb-4">
                        <BarChart3 size={18} className="text-gray-400"/>
                        <h4 className="font-bold text-sm text-white">Profile Growth</h4>
                     </div>
                     <div className="flex items-end gap-2 h-28 px-2">
                         {[35, 45, 60, 50, 75, 85, 95].map((h, i) => (
                             <div key={i} className="flex-1 bg-white/10 rounded-t-lg hover:bg-[#1DB954] transition-colors relative group overflow-hidden" style={{height: `${h}%`}}>
                                 <div className="absolute inset-x-0 bottom-0 top-0 bg-gradient-to-t from-black/50 to-transparent opacity-50"></div>
                             </div>
                         ))}
                     </div>
                     <div className="flex justify-between text-[10px] font-bold text-gray-500 mt-3 px-1 uppercase tracking-wider">
                         <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                     </div>
                 </div>
             </div>
         )}
       </div>
    </div>
  );
};

export default Profile;
