
"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { Users } from 'lucide-react';

interface WagonMapProps {
  crowdingData: string; // "wagon 1: crowded, wagon 2: empty, wagon 3: moderately crowded"
  suggestedWagon?: string;
}

export function WagonMap({ crowdingData, suggestedWagon }: WagonMapProps) {
  const wagons = crowdingData.split(',').map(s => {
    const [name, status] = s.split(':').map(part => part.trim());
    const id = name.toLowerCase().replace('wagon ', '');
    return { id, name, status };
  });

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('empty') || s.includes('low')) return 'bg-emerald-400';
    if (s.includes('moderate')) return 'bg-yellow-400';
    if (s.includes('crowded') || s.includes('full')) return 'bg-orange-500';
    return 'bg-slate-300';
  };

  const getCapacityPercent = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('empty')) return 15;
    if (s.includes('moderate')) return 55;
    if (s.includes('crowded')) return 85;
    if (s.includes('full')) return 98;
    return 30;
  };

  return (
    <div className="space-y-4 py-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Wagon Occupancy</span>
        <div className="flex gap-3">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[9px] font-bold text-slate-400">Low</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-orange-500" />
            <span className="text-[9px] font-bold text-slate-400">High</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 items-end h-24">
        {wagons.map((wagon, idx) => {
          const isSuggested = suggestedWagon?.toLowerCase().includes(wagon.id);
          const percent = getCapacityPercent(wagon.status);
          
          return (
            <div key={idx} className="flex-1 flex flex-col gap-2 items-center group relative">
              {isSuggested && (
                <div className="absolute -top-6 animate-bounce">
                  <div className="bg-primary text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full shadow-lg">
                    BEST
                  </div>
                </div>
              )}
              
              <div className={cn(
                "w-full rounded-t-lg transition-all duration-500 relative overflow-hidden bg-slate-100",
                isSuggested ? "ring-2 ring-primary ring-offset-2" : ""
              )} style={{ height: '100%' }}>
                <div 
                  className={cn("absolute bottom-0 left-0 right-0 transition-all duration-700", getStatusColor(wagon.status))}
                  style={{ height: `${percent}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                   <Users className="w-4 h-4 text-slate-900" />
                </div>
              </div>
              
              <span className={cn(
                "text-[9px] font-bold uppercase tracking-tighter transition-colors",
                isSuggested ? "text-primary" : "text-slate-400"
              )}>
                W{wagon.id}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
