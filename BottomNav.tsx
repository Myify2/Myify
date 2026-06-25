
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Disc, User, MessageSquare } from 'lucide-react';

const BottomNav = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navClass = (active: boolean) => 
    `flex flex-col items-center justify-center flex-1 h-full transition-all duration-300 ${active ? 'text-white scale-110 drop-shadow-[0_0_5px_rgba(255,255,255,0.7)]' : 'text-gray-400'}`;

  return (
    <nav className="fixed bottom-4 left-5 right-5 h-[65px] rounded-2xl glass-high flex justify-around items-center z-50 shadow-2xl">
      <Link to="/" className={navClass(isActive('/'))}>
        <Home size={22} className="mb-1" />
        <span className="text-[10px] font-semibold">Home</span>
      </Link>
      <Link to="/search" className={navClass(isActive('/search'))}>
        <Search size={22} className="mb-1" />
        <span className="text-[10px] font-semibold">Search</span>
      </Link>
      <Link to="/chats" className={navClass(isActive('/chats'))}>
        <MessageSquare size={22} className="mb-1" />
        <span className="text-[10px] font-semibold">Chat</span>
      </Link>
      <Link to="/library" className={navClass(isActive('/library'))}>
        <Disc size={22} className="mb-1" />
        <span className="text-[10px] font-semibold">Library</span>
      </Link>
      <Link to="/profile" className={navClass(isActive('/profile'))}>
        <User size={22} className="mb-1" />
        <span className="text-[10px] font-semibold">Profile</span>
      </Link>
    </nav>
  );
};

export default BottomNav;
