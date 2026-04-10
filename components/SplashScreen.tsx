
import React, { useEffect, useState } from 'react';
import { Sprout, Zap } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Start exit animation after 2.5 seconds
    const timer1 = setTimeout(() => {
      setIsExiting(true);
    }, 2500);

    // Unmount component after animation finishes (total 3s)
    const timer2 = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onFinish]);

  return (
    <div 
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gray-950 transition-opacity duration-700 ease-in-out ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background Gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center transform scale-100 transition-transform duration-700 ease-out">
        
        {/* Logo Composition */}
        <div className="relative mb-8 group">
          {/* Outer Glow */}
          <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full"></div>
          
          {/* Icon Container */}
          <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 w-32 h-32 flex items-center justify-center rounded-[2.5rem] border border-white/5 shadow-2xl shadow-black/60 overflow-hidden ring-1 ring-white/10">
             {/* Subtle internal shine */}
             <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-50"></div>
             
             {/* Main Icon */}
             <Sprout size={72} className="text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.4)] relative z-10" strokeWidth={1.5} />
             
             {/* Accent Icon */}
             <div className="absolute top-5 right-5 z-20">
                <div className="relative">
                    <div className="absolute inset-0 bg-yellow-400 blur-md opacity-40"></div>
                    <Zap size={18} className="text-yellow-200 fill-yellow-200 relative z-10" />
                </div>
             </div>
          </div>
        </div>

        {/* Brand Name */}
        <div className="text-center space-y-4">
            <div>
              <h1 className="text-5xl font-black tracking-tighter text-white mb-2 drop-shadow-xl font-sans">
                  Canna
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Cultivo</span>
              </h1>
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent mx-auto"></div>
            </div>
            
            <p className="text-emerald-500/60 text-[10px] font-bold tracking-[0.4em] uppercase animate-fade-in" style={{ animationDelay: '0.3s' }}>
                Cyber Organic System
            </p>
        </div>

        {/* Custom Spinner Loader */}
        <div className="mt-16 relative flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-2 border-gray-800 border-t-emerald-500 animate-spin"></div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
