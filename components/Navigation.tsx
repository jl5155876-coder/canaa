
import React, { useState } from 'react';
import { Sprout, Database, FlaskConical, Package, MessageSquare, Settings } from 'lucide-react';
import { NavTab } from '../types';

interface NavigationProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange }) => {
  const navItems = [
    { id: NavTab.DASHBOARD, label: 'Cultivo', icon: Sprout },
    { id: NavTab.STRAINS, label: 'Cepas', icon: Database },
    { id: NavTab.CHAT, label: 'AI Chat', icon: MessageSquare },
    { id: NavTab.RECIPES, label: 'Recetas', icon: FlaskConical },
    { id: NavTab.INVENTORY, label: 'Stock', icon: Package },
    { id: NavTab.SETTINGS, label: 'Ajustes', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-safe-bottom pointer-events-none">
      <div className="w-full px-4 pb-4 pt-2 max-w-md mx-auto pointer-events-auto">
        <nav className="bg-gray-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl shadow-black/60 px-2 py-3">
          <ul className="flex justify-between items-center w-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <li key={item.id} className="flex-1">
                  <button
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex flex-col items-center justify-center gap-1 transition-all duration-300 group ${
                      isActive ? 'scale-105' : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className={`relative p-2 rounded-xl transition-all duration-300 ${
                        isActive 
                          ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                          : 'text-gray-300 group-hover:bg-white/5'
                    }`}>
                      <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                    </div>
                    {isActive && (
                        <span className="absolute -bottom-2 text-[9px] font-semibold tracking-wide text-emerald-400 animate-fade-in">
                        {item.label}
                        </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Navigation;
