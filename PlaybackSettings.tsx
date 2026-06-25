import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PlaybackSettings = () => {
  const navigate = useNavigate();
  const [crossfade, setCrossfade] = useState(false);
  const [gapless, setGapless] = useState(true);
  const [normalize, setNormalize] = useState(true);

  const Toggle = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: () => void }) => (
    <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl mb-3">
        <span className="text-sm font-semibold">{label}</span>
        <div 
            onClick={onChange}
            className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${checked ? 'bg-[#1DB954]' : 'bg-gray-600'}`}
        >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${checked ? 'left-7' : 'left-1'}`}></div>
        </div>
    </div>
  );

  return (
    <div className="pt-4 pb-10 px-4 min-h-screen bg-[#0f0f11]">
        <div className="flex items-center gap-4 mb-8">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold">Playback</h1>
        </div>
        
        <Toggle label="Crossfade Songs" checked={crossfade} onChange={() => setCrossfade(!crossfade)} />
        <Toggle label="Gapless Playback" checked={gapless} onChange={() => setGapless(!gapless)} />
        <Toggle label="Normalize Volume" checked={normalize} onChange={() => setNormalize(!normalize)} />
        
        <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/5">
            <h3 className="text-sm font-bold mb-2">Equalizer</h3>
            <p className="text-xs text-gray-400 mb-4">Adjust frequency levels.</p>
            <button className="w-full py-2 bg-white/10 rounded-lg text-sm font-semibold hover:bg-white/20">Open Equalizer</button>
        </div>
    </div>
  );
};

export default PlaybackSettings;
