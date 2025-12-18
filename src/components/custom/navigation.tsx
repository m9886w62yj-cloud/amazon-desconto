'use client';

import { Screen } from '@/lib/types';
import { Home, Search, Heart, Bell, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavigationProps {
  currentScreen: Screen;
  onScreenChange: (screen: Screen) => void;
  favoriteCount: number;
}

export function Navigation({ currentScreen, onScreenChange, favoriteCount }: NavigationProps) {
  const navItems = [
    { id: 'dashboard' as Screen, icon: Home, label: 'Início' },
    { id: 'search' as Screen, icon: Search, label: 'Buscar' },
    { id: 'favorites' as Screen, icon: Heart, label: 'Favoritos', badge: favoriteCount },
    { id: 'notifications' as Screen, icon: Bell, label: 'Alertas' },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center gap-2 bg-[#1A1A1A] rounded-full p-2 border border-[#2A2A2A]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onScreenChange(item.id)}
              className={cn(
                "relative flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 font-medium",
                isActive
                  ? "bg-[#FFA500] text-black shadow-lg shadow-[#FFA500]/30"
                  : "text-gray-400 hover:text-white hover:bg-[#2A2A2A]"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1A1A1A] border-t border-[#2A2A2A] z-50">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onScreenChange(item.id)}
                className={cn(
                  "relative flex flex-col items-center gap-1 px-4 py-3 rounded-xl transition-all duration-300",
                  isActive
                    ? "text-[#FFA500]"
                    : "text-gray-400"
                )}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-medium">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-2 bg-red-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
