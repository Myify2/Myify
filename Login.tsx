
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { INSTAGRAM_LINK, DEV_INSTAGRAM_HANDLE } from '../constants';
import { Mail, Lock, User, Loader2, ArrowRight, CheckCircle, Chrome } from 'lucide-react';

const Login = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [showForgot, setShowForgot] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [resetMsg, setResetMsg] = useState('');

  const { login, loginWithGoogle, register, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (isLoginView) {
        const result = await login(email, password);
        if (result.success) {
            navigate('/profile');
        } else {
            setError(result.message || 'Login failed');
            setIsLoading(false);
        }
    } else {
        if(!username) { 
            setError('Username is required'); 
            setIsLoading(false);
            return; 
        }
        const result = await register(email, password, username);
        if (result.success) {
            navigate('/profile');
        } else {
            setError(result.message);
            setIsLoading(false);
        }
    }
  };

  const handleGoogleLogin = async () => {
      setError('');
      setIsLoading(true);
      const result = await loginWithGoogle();
      if (result.success) {
          navigate('/profile');
      } else {
          setError(result.message || 'Google sign-in failed');
          setIsLoading(false);
      }
  };

  const handleReset = async (e: React.FormEvent) => {
      e.preventDefault();
      setResetStatus('idle');
      setResetMsg('');
      
      if(!resetEmail) {
          setResetMsg("Please enter your email.");
          setResetStatus('error');
          return;
      }

      setIsLoading(true);
      const result = await resetPassword(resetEmail);
      setIsLoading(false);

      if(result.success) {
          setResetStatus('success');
          setResetMsg("We have sent a verification link to your email. Click it to reset your password, then login.");
          setTimeout(() => { 
              setShowForgot(false); 
              setResetStatus('idle');
              setResetMsg('');
          }, 6000);
      } else {
          setResetStatus('error');
          setResetMsg(result.message);
      }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#0d0d0d] via-[#1f1f1f] to-[#292929]">
      <div className="w-full max-w-sm bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl animate-fade-in relative overflow-hidden">
        
        <div className="text-center mb-6">
            <img src="images/Myify_logo.png" alt="Logo" className="w-16 h-16 mx-auto mb-4 rounded-xl shadow-lg" />
            <h1 className="text-2xl font-bold tracking-wide text-white">Myify Music</h1>
            <p className="text-gray-400 text-xs mt-1">
                {isLoginView ? 'Welcome back! Login to continue.' : 'Join us and start listening today.'}
            </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-white/5 rounded-full p-1 mb-6">
            <button 
                onClick={() => { setIsLoginView(true); setError(''); }}
                className={`flex-1 py-2 rounded-full text-sm font-bold transition duration-300 ${isLoginView ? 'bg-white text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
            >
                Login
            </button>
            <button 
                onClick={() => { setIsLoginView(false); setError(''); }}
                className={`flex-1 py-2 rounded-full text-sm font-bold transition duration-300 ${!isLoginView ? 'bg-white text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
            >
                Register
            </button>
        </div>

        {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs mb-4 bg-red-500/10 p-3 rounded-xl border border-red-500/20 animate-fade-in">
                <span className="font-bold">Error:</span> {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {!isLoginView && (
                <div className="relative">
                    <User className="absolute left-3 top-3.5 text-gray-500" size={18} />
                    <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 focus:border-[#1DB954] focus:bg-white/10 rounded-xl py-3 pl-10 pr-4 text-white outline-none transition-all placeholder:text-gray-500 text-sm"
                        placeholder="Choose a username"
                    />
                </div>
            )}
            <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-gray-500" size={18} />
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 focus:border-[#1DB954] focus:bg-white/10 rounded-xl py-3 pl-10 pr-4 text-white outline-none transition-all placeholder:text-gray-500 text-sm"
                    placeholder="Email address"
                    required
                />
            </div>
            <div className="relative">
                 <Lock className="absolute left-3 top-3.5 text-gray-500" size={18} />
                <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 focus:border-[#1DB954] focus:bg-white/10 rounded-xl py-3 pl-10 pr-4 text-white outline-none transition-all placeholder:text-gray-500 text-sm"
                    placeholder="Password"
                    required
                />
            </div>

            <button 
                type="submit" 
                disabled={isLoading}
                className="mt-2 w-full bg-gradient-to-r from-[#1DB954] to-[#19e68d] py-3 rounded-xl font-bold text-black shadow-lg hover:scale-[1.02] transition-transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isLoading ? (
                    <Loader2 size={20} className="animate-spin" />
                ) : (
                    <>
                        {isLoginView ? 'Sign In' : 'Create Account'}
                        <ArrowRight size={18} />
                    </>
                )}
            </button>
        </form>

        <div className="my-4 flex items-center gap-2 opacity-50">
            <div className="h-[1px] bg-white/20 flex-1"></div>
            <span className="text-xs text-white">OR</span>
            <div className="h-[1px] bg-white/20 flex-1"></div>
        </div>

        <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full bg-white text-black py-3 rounded-xl font-bold shadow-lg hover:bg-gray-100 transition flex items-center justify-center gap-2 mb-4"
        >
             <Chrome size={18} /> Continue with Google
        </button>

        {isLoginView && (
            <div className="text-center">
                <button onClick={() => setShowForgot(true)} className="text-xs text-[#1DB954] hover:underline hover:text-white transition-colors">
                    Forgot your password?
                </button>
            </div>
        )}
        
        <div className="mt-6 text-center border-t border-white/5 pt-4">
             <a href={INSTAGRAM_LINK} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[#E1306C] text-xs font-semibold hover:text-white transition">
                <i className="fab fa-instagram"></i>
                Developer: {DEV_INSTAGRAM_HANDLE}
             </a>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
              <div className="bg-[#1e1e1e] border border-white/10 p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-slide-up relative">
                  <h3 className="text-lg font-bold mb-2">Reset Password</h3>
                  <p className="text-xs text-gray-400 mb-4">
                      Enter your email address to receive a secure verification link.
                  </p>
                  
                  {resetStatus !== 'idle' && resetMsg && (
                      <div className={`text-xs text-center mb-4 p-3 rounded-lg flex items-center justify-center gap-2 ${resetStatus === 'success' ? 'text-green-400 bg-green-500/10 border border-green-500/20' : 'text-red-400 bg-red-500/10 border border-red-500/20'}`}>
                          {resetStatus === 'success' && <CheckCircle size={14} />}
                          {resetMsg}
                      </div>
                  )}

                  <form onSubmit={handleReset} className="flex flex-col gap-4">
                      <div className="relative">
                        <Mail className="absolute left-3 top-3.5 text-gray-500" size={18} />
                        <input 
                            type="email" 
                            placeholder="Enter your email" 
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 focus:border-[#1DB954] rounded-xl p-3 pl-10 text-white outline-none text-sm transition-all"
                            required
                        />
                      </div>
                      <div className="flex gap-3 mt-2">
                          <button 
                            type="button" 
                            onClick={() => setShowForgot(false)} 
                            className="flex-1 py-2.5 rounded-xl bg-white/5 text-sm hover:bg-white/10 transition font-semibold"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            disabled={isLoading}
                            className="flex-1 py-2.5 rounded-xl bg-[#1DB954] text-black font-bold text-sm hover:opacity-90 transition flex justify-center items-center"
                          >
                             {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Send Link"}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Login;
