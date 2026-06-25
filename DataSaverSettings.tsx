import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const DataSaverSettings = () => {
  const navigate = useNavigate();
  const [saver, setSaver] = useState(false);
  const [streamQuality, setStreamQuality] = useState('High');

  return (
    <div className="pt-4 pb-10 px-4 min-h-screen bg-[#0f0f11]">
        <div className="flex items-center gap-4 mb-8">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold">Data Saver</h1>
        </div>
        
        <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl mb-6">
            <div>
                <div className="text-sm font-semibold">Data Saver Mode</div>
                <div className="text-xs text-gray-400">Sets audio quality to low</div>
            </div>
            <div 
                onClick={() => setSaver(!saver)}
                className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${saver ? 'bg-[#1DB954]' : 'bg-gray-600'}`}
            >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${saver ? 'left-7' : 'left-1'}`}></div>
            </div>
        </div>

        <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 ml-1">Streaming Quality</h3>
        <div className="flex flex-col gap-2">
            {['Low', 'Normal', 'High', 'Very High'].map(q => (
                <div 
                    key={q}
                    onClick={() => setStreamQuality(q)}
                    className={`p-3 rounded-xl border border-white/5 cursor-pointer flex justify-between ${streamQuality === q ? 'bg-[#1DB954]/20 border-[#1DB954]' : 'bg-white/5'}`}
                >
                    <span className="text-sm font-semibold">{q}</span>
                    {streamQuality === q && <div className="w-2 h-2 rounded-full bg-[#1DB954] self-center"></div>}
                </div>
            ))}
        </div>
    </div>
  );
};

export default DataSaverSettings;
