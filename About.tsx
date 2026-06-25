import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Instagram, Globe, Code } from 'lucide-react';
import { INSTAGRAM_LINK, DEV_INSTAGRAM_HANDLE } from '../constants';

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="pt-4 px-4 min-h-screen bg-gradient-to-b from-[#0f0f11] to-[#1a1a1e] overflow-y-auto pb-20">
       <div className="flex items-center gap-4 mb-6">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold">About Myify</h1>
        </div>
        
        <div className="flex flex-col items-center text-center mb-10">
            <img src="images/Myify_logo.png" alt="Myify Music App" className="w-24 h-24 rounded-2xl shadow-2xl mb-4" />
            <h1 className="text-3xl font-bold mb-1 tracking-tight">Myify Music</h1>
            <span className="bg-white/10 px-3 py-1 rounded-full text-xs font-mono text-gray-300 mb-4">Version 1.2.0</span>
            <p className="text-gray-400 text-sm max-w-xs">The number 1 music app for free song streaming and downloads.</p>
        </div>

        <div className="bg-white/5 p-6 rounded-2xl border border-white/5 w-full shadow-xl backdrop-blur-sm mb-6">
            <h2 className="text-lg font-bold mb-4 border-b border-white/10 pb-2 flex items-center gap-2">
                <Code size={18} className="text-[#1DB954]" /> Developer Info
            </h2>
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Developed By</span>
                    <span className="font-semibold text-white">Sumit Thakur</span>
                </div>
                 <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Contact</span>
                    <a href={INSTAGRAM_LINK} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[#E1306C] font-bold hover:underline">
                        <Instagram size={14} /> @{DEV_INSTAGRAM_HANDLE}
                    </a>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Website</span>
                    <span className="font-semibold text-[#1DB954]">myify-music.com</span>
                </div>
            </div>
        </div>

        <div className="space-y-6 text-gray-300 text-sm leading-relaxed px-2">
            <div>
                <h3 className="text-white font-bold mb-2 text-lg">About Myify</h3>
                <p>
                    Myify is the <strong>best music app</strong> designed for seamless audio streaming. 
                    As a premier <strong>music downloader</strong> and <strong>free song player</strong>, 
                    Myify allows users to upload, share, and manage their music library with ease.
                </p>
            </div>
            
            <div>
                <h3 className="text-white font-bold mb-2 text-lg">Why Choose Myify?</h3>
                <p className="mb-2">
                    Experience the <strong>Myify music app</strong> difference with our glassmorphic UI, 
                    background playback, and community-driven content. Whether you are looking for a 
                    <strong>song download app</strong> or a reliable player, Myify is your number 1 choice.
                </p>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <h3 className="text-white font-bold mb-2">Updates</h3>
                <ul className="list-disc list-inside text-xs text-gray-400 space-y-1">
                    <li>Fixed profile picture upload issues.</li>
                    <li>Added Admin privileges for content management.</li>
                    <li>Enhanced glassmorphism UI for better aesthetics.</li>
                    <li>Improved song upload and delete functionality.</li>
                </ul>
            </div>
        </div>

        <div className="mt-12 mb-6 text-center text-[10px] text-gray-600">
            &copy; 2024 Myify Inc. All rights reserved.<br/>
            Created by Sumit Thakur
        </div>
    </div>
  );
};

export default About;
