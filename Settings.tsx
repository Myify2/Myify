
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Volume2, Database, Info, Shield, ChevronRight, Lock, LogOut, User, Repeat } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const navigate = useNavigate();
  const { isAdmin, logout, user } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const Option = ({ icon: Icon, title, sub, path, isDestructive = false, onClick }: { icon: any, title: string, sub?: string, path?: string, isDestructive?: boolean, onClick?: () => void }) => (
    <div 
      onClick={() => onClick ? onClick() : (path && navigate(path))}
      className={`flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl mb-3 cursor-pointer hover:bg-white/10 active:scale-95 transition-all ${isDestructive ? 'border-red-500/20 bg-red-500/5' : ''}`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-lg ${isDestructive ? 'text-red-400 bg-red-500/10' : 'text-gray-300 bg-white/10'}`}>
            <Icon size={20} />
        </div>
        <div>
            <div className={`font-semibold text-sm ${isDestructive ? 'text-red-400' : 'text-white'}`}>{title}</div>
            {sub && <div className="text-xs text-gray-400">{sub}</div>}
        </div>
      </div>
      <ChevronRight size={16} className={`text-gray-500 ${isDestructive ? 'text-red-400' : ''}`} />
    </div>
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSwitchAccount = () => {
      logout();
      navigate('/login');
  };

  return (
    <div className="pt-4 pb-32 px-4">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/profile')} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
            <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      <section className="mb-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1">Account</h3>
        {user ? (
            <>
                <div className="flex items-center gap-3 p-4 bg-white/5 border border-white/5 rounded-xl mb-3">
                     <img src={user.avatar} className="w-12 h-12 rounded-full object-cover" alt="avatar"/>
                     <div>
                         <div className="font-bold">{user.username}</div>
                         <div className="text-xs text-gray-400">{user.email}</div>
                     </div>
                </div>
                <Option 
                    icon={Repeat} 
                    title="Switch Account" 
                    sub="Log in with another account" 
                    onClick={handleSwitchAccount} 
                />
                <Option 
                    icon={LogOut} 
                    title="Log Out" 
                    isDestructive 
                    onClick={() => setShowLogoutConfirm(true)} 
                />
            </>
        ) : (
            <Option icon={User} title="Log In" sub="Access your account" path="/login" />
        )}
      </section>

      <section className="mb-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1">General</h3>
        <Option icon={Volume2} title="Playback" sub="Crossfade, gapless, equalizer" path="/settings/playback" />
        <Option icon={Bell} title="Notifications" sub="Push notifications, emails" path="/settings/notifications" />
        <Option icon={Database} title="Data Saver" sub="Audio quality low" path="/settings/datasaver" />
      </section>

      {isAdmin && (
        <section className="mb-6 animate-fade-in">
          <h3 className="text-xs font-bold text-[#1DB954] uppercase mb-3 ml-1">Admin Zone</h3>
          <Option icon={Lock} title="Admin Panel" sub="Manage users & songs" path="/settings/admin" />
        </section>
      )}

      <section>
        <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1">About</h3>
        <Option icon={Info} title="About Myify" sub="Version 2.0.0" path="/about" />
        <Option icon={Shield} title="Privacy Policy" path="/settings/privacy" />
      </section>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#1e1e1e] border border-white/10 p-6 rounded-2xl w-full max-w-xs shadow-2xl animate-slide-up text-center">
            <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Log Out?</h3>
            <p className="text-sm text-gray-400 mb-6">Are you sure you want to log out of your account?</p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setShowLogoutConfirm(false)} 
                className="flex-1 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white font-semibold transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleLogout} 
                className="flex-1 py-2.5 rounded-full bg-red-500 hover:bg-red-600 text-white font-semibold shadow-lg transition"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
