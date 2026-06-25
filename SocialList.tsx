import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from '../types';

const SocialList = () => {
  const navigate = useNavigate();
  const { type, email } = useParams<{ type: string, email: string }>(); // 'followers' or 'following'
  const { getFollowers, getFollowing } = useAuth();
  const [list, setList] = useState<UserProfile[]>([]);

  useEffect(() => {
    if (!email) return;
    if (type === 'followers') {
        setList(getFollowers(email));
    } else {
        setList(getFollowing(email));
    }
  }, [type, email]);

  const handleUserClick = (userEmail: string) => {
    navigate(`/profile/${userEmail}`);
  };

  const renderAvatar = (u: UserProfile) => {
    const isDefault = !u.avatar || u.avatar === 'images/user_logo.png';
    return isDefault ? (
      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/5">
         <User size={24} className="text-gray-400"/>
      </div>
    ) : (
      <img src={u.avatar} className="w-12 h-12 rounded-full object-cover border border-white/10" alt="avatar" />
    );
  };

  return (
    <div className="pt-4 pb-20 px-4 min-h-screen bg-[#0f0f11]">
        <div className="flex items-center gap-4 mb-6">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold capitalize">{type}</h1>
        </div>

        {list.length === 0 ? (
            <div className="text-center text-gray-500 mt-20">
                <User size={48} className="mx-auto mb-4 opacity-20" />
                <p>No {type} yet</p>
            </div>
        ) : (
            <div className="flex flex-col gap-3">
                {list.map((u, i) => (
                    <div 
                      key={i} 
                      onClick={() => handleUserClick(u.email)}
                      className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition cursor-pointer"
                    >
                        {renderAvatar(u)}
                        <div className="flex-1 min-w-0">
                            <div className="font-bold text-sm truncate">{u.username}</div>
                            <div className="text-xs text-gray-400 truncate">{u.email}</div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default SocialList;
