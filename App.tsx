
import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AudioProvider, useAudio } from './context/AudioContext';
import { AuthProvider } from './context/AuthContext';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import MiniPlayer from './components/MiniPlayer';
import BigPlayer from './components/BigPlayer';

// Pages
import Home from './pages/Home';
import Playlist from './pages/Playlist';
import Library from './pages/Library';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Settings from './pages/Settings';
import About from './pages/About';
import Search from './pages/Search';
import Notifications from './pages/Notifications';
import SocialList from './pages/SocialList';
import ChatList from './pages/ChatList';
import ChatScreen from './pages/ChatScreen';
import CallScreen from './pages/CallScreen'; // Import Call Screen

// Settings Sub-Pages
import PlaybackSettings from './pages/settings/PlaybackSettings';
import NotificationSettings from './pages/settings/NotificationSettings';
import DataSaverSettings from './pages/settings/DataSaverSettings';
import PrivacyPolicy from './pages/settings/PrivacyPolicy';
import AdminPanel from './pages/settings/AdminPanel';

const Layout = ({ children }: React.PropsWithChildren) => {
  const location = useLocation();
  const { isBigPlayerOpen } = useAudio();
  
  const isAuthPage = ['/login'].includes(location.pathname);
  const isChatScreen = location.pathname.startsWith('/chat/');
  const isCallScreen = location.pathname.startsWith('/call/');
  
  const shouldHideNav = isAuthPage || isBigPlayerOpen || isChatScreen || isCallScreen;
  const shouldHideTopBar = isCallScreen || isChatScreen;

  return (
    <div className="min-h-screen bg-[#0f0f11] text-white font-sans selection:bg-[#1DB954] selection:text-black overflow-hidden">
      {!shouldHideTopBar && <TopBar />}
      <main className="h-full overflow-y-auto">
        {children}
      </main>
      
      {!isCallScreen && <BigPlayer />}
      
      {!isAuthPage && !isBigPlayerOpen && !isChatScreen && !isCallScreen && <MiniPlayer />}
      
      {!shouldHideNav && (
        <BottomNav />
      )}
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AudioProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/playlist/:id" element={<Playlist />} />
              <Route path="/library" element={<Library />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:email" element={<Profile />} />
              <Route path="/login" element={<Login />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/about" element={<About />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/social/:type/:email" element={<SocialList />} />
              
              <Route path="/chats" element={<ChatList />} />
              <Route path="/chat/:chatId" element={<ChatScreen />} />
              <Route path="/call/:type/:userId" element={<CallScreen />} />
              
              <Route path="/settings/playback" element={<PlaybackSettings />} />
              <Route path="/settings/notifications" element={<NotificationSettings />} />
              <Route path="/settings/datasaver" element={<DataSaverSettings />} />
              <Route path="/settings/privacy" element={<PrivacyPolicy />} />
              <Route path="/settings/admin" element={<AdminPanel />} />
            </Routes>
          </Layout>
        </Router>
      </AudioProvider>
    </AuthProvider>
  );
};

export default App;
