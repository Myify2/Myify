import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotificationSettings = () => {
  const navigate = useNavigate();
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(false);
  const [promos, setPromos] = useState(true);

  const Toggle = ({ label, sub, checked, onChange }: { label: string, sub?: string, checked: boolean, onChange: () => void }) => (
    <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl mb-3">
        <div>
            <div className="text-sm font-semibold">{label}</div>
            {sub && <div className="text-xs text-gray-400">{sub}</div>}
        </div>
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
            <h1 className="text-xl font-bold">Notifications</h1>
        </div>
        
        <Toggle label="Push Notifications" sub="New releases, updates" checked={push} onChange={() => setPush(!push)} />
        <Toggle label="Email Updates" sub="Weekly digest" checked={email} onChange={() => setEmail(!email)} />
        <Toggle label="Promotional Offers" sub="Myify premium deals" checked={promos} onChange={() => setPromos(!promos)} />
    </div>
  );
};

export default NotificationSettings;
