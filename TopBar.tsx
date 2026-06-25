import React from 'react';
import { Search } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { INSTAGRAM_LINK, DEV_INSTAGRAM_HANDLE } from '../constants';

const TopBar = () => {
  const location = useLocation();
  const isSearchPage = location.pathname === '/search';
  const isProfilePage = location.pathname === '/profile';
  const isLoginPage = location.pathname === '/login';

  // Customize header based on route, or hide it
  if (isLoginPage) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-[60px] glass-high z-40 flex items-center justify-between px-4">
      <div className="flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2">
             <img src="images/Myify_logo.png" alt="Myify" className="w-8 h-8 rounded-lg shadow-lg" />
             <h1 className="text-lg font-bold text-[#1DB954] tracking-wide drop-shadow-sm">Myify</h1>
        </Link>
      </div>

      {!isSearchPage && !isProfilePage && (
        <div className="flex items-center gap-3">
             <Link to="/search" className="bg-white/5 border border-white/5 rounded-full p-2 text-gray-300">
                <Search size={18} />
             </Link>
             <a 
               href={INSTAGRAM_LINK} 
               target="_blank" 
               rel="noreferrer"
               className="text-[10px] font-bold text-[#E1306C] bg-white/5 px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-white/10 transition"
             >
                <i className="fab fa-instagram"></i> {DEV_INSTAGRAM_HANDLE}
             </a>
        </div>
      )}
    </div>
  );
};

export default TopBar;
