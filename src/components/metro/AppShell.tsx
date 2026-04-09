"use client";

import React from 'react';
import { Train, MapPin, Trophy, Navigation, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
  activeTab: 'map' | 'plan' | 'rewards' | 'offline';
  setActiveTab: (tab: 'map' | 'plan' | 'rewards' | 'offline') => void;
  points: number;
}

export function AppShell({ children, activeTab, setActiveTab, points }: AppShellProps) {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-background shadow-2xl relative">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <Train className="w-5 h-5 text-white" />
          </div>
          <span className="font-headline font-bold text-xl text-primary tracking-tight">MetroPulse</span>
        </div>
        <div className="flex items-center gap-2 bg-accent/20 px-3 py-1.5 rounded-full border border-accent/30 animate-bounce-subtle">
          <Trophy className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold text-primary">{points} pts</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 overflow-y-auto px-4 py-6">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t px-6 py-3 flex items-center justify-between z-50 rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
        <NavButton 
          icon={<MapPin />} 
          label="Live" 
          active={activeTab === 'map'} 
          onClick={() => setActiveTab('map')} 
        />
        <NavButton 
          icon={<Navigation />} 
          label="Plan" 
          active={activeTab === 'plan'} 
          onClick={() => setActiveTab('plan')} 
        />
        <NavButton 
          icon={<Trophy />} 
          label="Perks" 
          active={activeTab === 'rewards'} 
          onClick={() => setActiveTab('rewards')} 
        />
        <NavButton 
          icon={<WifiOff />} 
          label="Offline" 
          active={activeTab === 'offline'} 
          onClick={() => setActiveTab('offline')} 
        />
      </nav>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-300",
        active ? "text-primary scale-110" : "text-muted-foreground hover:text-primary/70"
      )}
    >
      <div className={cn(
        "p-2 rounded-xl transition-colors",
        active ? "bg-primary/10" : "bg-transparent"
      )}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
