import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  return (
    <div className="pt-4 pb-10 px-4 min-h-screen bg-[#0f0f11]">
        <div className="flex items-center gap-4 mb-8">
            <button onClick={() => navigate(-1)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold">Privacy Policy</h1>
        </div>
        
        <div className="prose prose-invert prose-sm max-w-none text-gray-300">
            <p>Last updated: October 2024</p>
            <h3>1. Introduction</h3>
            <p>Welcome to Myify. We value your privacy and are committed to protecting your personal data.</p>
            
            <h3>2. Data We Collect</h3>
            <p>We collect information you provide directly to us, such as when you create an account, upload content, or contact us.</p>
            <ul>
                <li>Profile information (Username, Email, Avatar)</li>
                <li>Uploaded content (Songs, Images)</li>
                <li>Usage data (Listening history, Likes)</li>
            </ul>

            <h3>3. How We Use Your Data</h3>
            <p>We use your data to provide and improve the Service, manage your account, and personalize your experience.</p>

            <h3>4. Contact Us</h3>
            <p>If you have any questions about this Privacy Policy, please contact us at support@myify.com.</p>
        </div>
    </div>
  );
};

export default PrivacyPolicy;
