"use client";

import React from 'react';
import { Train, MapPin, Trophy, Navigation, WifiOff, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
  activeTab: 'map' | 'plan' | 'rewards' | 'offline' | 'admin';
  setActiveTab: (tab: 'map' | 'plan' | 'rewards' | 'offline' | 'admin') => void;
  points: number;
}

export function AppShell({ children, activeTab, setActiveTab, points }: AppShellProps) {
  const isAdmin = activeTab === 'admin';

  return (
    <div className={cn(
      "flex flex-col min-h-screen mx-auto bg-slate-50 shadow-2xl relative overflow-hidden transition-all duration-700",
      isAdmin ? "max-w-6xl" : "max-w-md"
    )}>
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-10%] w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 group cursor-pointer" onClick={() => setActiveTab('plan')}>
          <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <Train className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-headline font-bold text-xl text-slate-900 tracking-tighter leading-none">MetroPulse</h1>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest opacity-70">AI Navigator</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 text-white px-3.5 py-1.5 rounded-full shadow-lg shadow-slate-200 border border-slate-800">
          <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
          <span className="text-xs font-bold tracking-tight">{points} XP</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-28 overflow-y-auto px-6 py-6 relative z-10">
        {children}
      </main>

      {/* Futuristic Bottom Navigation */}
      <div className="fixed bottom-6 left-0 right-0 z-50 px-6 pointer-events-none">
        <nav className={cn(
          "mx-auto bg-slate-900/90 backdrop-blur-xl border border-white/10 p-2 flex items-center justify-around rounded-[2rem] shadow-2xl pointer-events-auto transition-all duration-700",
          isAdmin ? "max-w-xl" : "max-w-[calc(448px-3rem)]"
        )}>
          <NavButton 
            icon={<MapPin />} 
            label="Canlı" 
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
            label="Mükafat" 
            active={activeTab === 'rewards'} 
            onClick={() => setActiveTab('rewards')} 
          />
          <NavButton 
            icon={<WifiOff />} 
            label="Oflayn" 
            active={activeTab === 'offline'} 
            onClick={() => setActiveTab('offline')} 
          />
        </nav>
      </div>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 group relative py-2 px-4 transition-all duration-500",
        active ? "text-white" : "text-slate-500 hover:text-slate-300"
      )}
    >
      <div className={cn(
        "transition-all duration-300 transform",
        active ? "scale-110 translate-y-[-2px]" : "scale-100"
      )}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-5 h-5" })}
      </div>
      <span className={cn(
        "text-[9px] font-bold uppercase tracking-[0.15em] transition-opacity duration-300",
        active ? "opacity-100" : "opacity-0"
      )}>
        {label}
      </span>
      {active && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-accent rounded-full shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
      )}
    </button>
  );
}