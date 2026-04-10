
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import StrainSearch from './components/StrainSearch';
import RecipeBook from './components/RecipeBook';
import GrowTracker from './components/GrowTracker';
import Inventory from './components/Inventory';
import Techniques from './components/Techniques';
import Settings from './components/Settings';
import SplashScreen from './components/SplashScreen';
import AIChat from './components/AIChat';
import { NavTab } from './types';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [currentTab, setCurrentTab] = useState<NavTab>(NavTab.DASHBOARD);

  // Handle Android Hardware Back Button
  useEffect(() => {
    let backButtonListener: any;

    const setupBackButton = async () => {
      try {
        const { App: CapApp } = await import('@capacitor/app');
        backButtonListener = await CapApp.addListener('backButton', () => {
          if (currentTab !== NavTab.DASHBOARD) {
            setCurrentTab(NavTab.DASHBOARD);
          } else {
            CapApp.minimizeApp();
          }
        });
      } catch (error) {
        console.warn('Capacitor App plugin not found or web environment.', error);
      }
    };

    setupBackButton();

    return () => {
      if (backButtonListener) {
        backButtonListener.remove();
      }
    };
  }, [currentTab]);

  const renderContent = () => {
    switch (currentTab) {
      case NavTab.DASHBOARD:
        return <GrowTracker />;
      case NavTab.STRAINS:
        return <StrainSearch />;
      case NavTab.TECHNIQUES:
        return <Techniques />;
      case NavTab.RECIPES:
        return <RecipeBook />;
      case NavTab.INVENTORY:
        return <Inventory />;
      case NavTab.CHAT:
        return <AIChat />;
      case NavTab.SETTINGS:
        return <Settings />;
      default:
        return <GrowTracker />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 font-sans text-gray-100 relative overflow-hidden transition-colors duration-500">
      {/* Splash Screen */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* Global Ambient Background Effects - Enhanced Brightness for Visibility */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          {/* Main Organic Glow - Top Left - Brightened */}
          <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full bg-emerald-900/30 blur-[130px] mix-blend-screen animate-pulse duration-[10000ms]"></div>
          
          {/* Secondary Tech Glow - Bottom Right - Brightened */}
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-cyan-900/20 blur-[120px] mix-blend-screen"></div>
          
          {/* Accent Glow - Floating */}
          <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-gray-800/40 blur-[90px] opacity-50"></div>
      </div>

      <main className={`min-h-screen relative z-10 transition-opacity duration-1000 ${showSplash ? 'opacity-0' : 'opacity-100'} pl-safe-left pr-safe-right`}>
        {renderContent()}
      </main>
      
      {!showSplash && (
         <Navigation currentTab={currentTab} onTabChange={setCurrentTab} />
      )}
    </div>
  );
};

export default App;
