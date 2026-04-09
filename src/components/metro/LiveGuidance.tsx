
"use client";

import React from 'react';
import type { RealtimeCrowdGuidanceOutput } from '@/ai/flows/realtime-crowd-guidance-flow';
import { Card, CardContent } from '@/components/ui/card';
import { Train, Info, AlertTriangle, CheckCircle2, Users, ArrowRightCircle, Sparkles } from 'lucide-react';
import { WagonMap } from './WagonMap';
import { cn } from '@/lib/utils';

interface LiveGuidanceProps {
  guidance: RealtimeCrowdGuidanceOutput;
  onFollow: () => void;
}

export function LiveGuidance({ guidance, onFollow }: LiveGuidanceProps) {
  const isWait = guidance.recommendation === 'Wait for the next train';

  // Extract crowding string for the map component
  // Example expected: "wagon 1: crowded, wagon 2: empty, wagon 3: moderately crowded"
  // Default mock if logic is more complex
  const wagonData = "Wagon 1: Full, Wagon 2: Moderate, Wagon 3: Near Empty, Wagon 4: Moderate, Wagon 5: Empty";

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className={cn(
        "border-none shadow-xl overflow-hidden relative",
        isWait ? "bg-gradient-to-br from-orange-50 to-white" : "bg-gradient-to-br from-emerald-50 to-white"
      )}>
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className={cn("w-16 h-16", isWait ? "text-orange-600" : "text-emerald-600")} />
        </div>
        
        <CardContent className="p-6 space-y-6 relative z-10">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "p-2 rounded-xl shadow-sm",
                  isWait ? "bg-orange-600 text-white" : "bg-emerald-600 text-white"
                )}>
                  {isWait ? (
                    <AlertTriangle className="w-6 h-6" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6" />
                  )}
                </div>
                <h3 className="text-2xl font-headline font-bold text-slate-800">
                  {guidance.recommendation}
                </h3>
              </div>
              <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-[90%]">
                {guidance.reasoning}
              </p>
            </div>
          </div>

          {!isWait && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-700 delay-150">
              <WagonMap 
                crowdingData={wagonData} 
                suggestedWagon={guidance.wagonSuggestion} 
              />
              
              <div className="bg-white/90 backdrop-blur rounded-2xl p-4 border border-emerald-100 shadow-sm flex gap-4 items-center">
                <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl flex-shrink-0">
                  <Train className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block mb-0.5">Personalized Tip</span>
                  <p className="text-sm font-semibold text-emerald-900 leading-tight">{guidance.wagonSuggestion}</p>
                </div>
              </div>
            </div>
          )}

          {isWait && guidance.predictedCrowdingNextTrain && (
            <div className="bg-white/90 backdrop-blur rounded-2xl p-4 border border-orange-100 shadow-sm flex gap-4 items-center animate-in fade-in slide-in-from-top-2 duration-700 delay-150">
              <div className="bg-orange-100 text-orange-600 p-3 rounded-xl flex-shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-orange-700 uppercase tracking-widest block mb-0.5">Next Train (in 3m)</span>
                <p className="text-sm font-semibold text-orange-900 leading-tight">{guidance.predictedCrowdingNextTrain}</p>
              </div>
            </div>
          )}

          <button 
            onClick={onFollow}
            className={cn(
              "w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all transform active:scale-95 shadow-lg",
              isWait ? "bg-orange-600 text-white hover:bg-orange-700 shadow-orange-200" : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200"
            )}
          >
            <span>Confirm & Earn +50 pts</span>
            <ArrowRightCircle className="w-5 h-5" />
          </button>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3 bg-primary/5 p-4 rounded-2xl border border-primary/10">
        <Sparkles className="w-5 h-5 text-primary flex-shrink-0" />
        <p className="text-xs text-primary font-bold">
          Smart Choice! Choosing less crowded zones reduces overall wait times for everyone.
        </p>
      </div>
    </div>
  );
}
