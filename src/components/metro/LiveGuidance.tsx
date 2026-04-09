"use client";

import React from 'react';
import type { RealtimeCrowdGuidanceOutput } from '@/ai/flows/realtime-crowd-guidance-flow';
import { Card, CardContent } from '@/components/ui/card';
import { Train, Info, AlertTriangle, CheckCircle2, Users, ArrowRightCircle, Sparkles, Navigation2, Zap } from 'lucide-react';
import { WagonMap } from './WagonMap';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface LiveGuidanceProps {
  guidance: RealtimeCrowdGuidanceOutput;
  onFollow: () => void;
}

export function LiveGuidance({ guidance, onFollow }: LiveGuidanceProps) {
  const isWait = guidance.recommendation === 'Wait for the next train';
  const wagonData = "Wagon 1: Full, Wagon 2: Moderate, Wagon 3: Near Empty, Wagon 4: Moderate, Wagon 5: Empty";

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      <Card className={cn(
        "border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden relative rounded-[2.5rem]",
        isWait ? "bg-slate-950 text-white" : "bg-white"
      )}>
        {/* Dynamic header for recommendation */}
        <div className={cn(
          "px-8 py-10 text-center space-y-4 transition-colors duration-500",
          isWait ? "bg-orange-600/90" : "bg-primary"
        )}>
          <div className="flex justify-center">
            <div className="bg-white/20 backdrop-blur-md p-4 rounded-[2rem] border border-white/30 animate-float">
              {isWait ? <AlertTriangle className="w-10 h-10 text-white" /> : <Zap className="w-10 h-10 text-white" />}
            </div>
          </div>
          <h3 className="text-3xl font-headline font-black text-white tracking-tighter uppercase italic">
            {guidance.recommendation}
          </h3>
          <p className="text-white/80 text-sm font-medium leading-relaxed px-4">
            {guidance.reasoning}
          </p>
        </div>
        
        <CardContent className="p-8 space-y-8">
          {!isWait && (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="space-y-4">
                 <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Live.Wagon_Analysis</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
                      <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Active Edge Analyser</span>
                    </div>
                 </div>
                 <WagonMap 
                  crowdingData={wagonData} 
                  suggestedWagon={guidance.wagonSuggestion} 
                />
              </div>
              
              <Card className="bg-slate-50 border-none rounded-3xl p-5 flex gap-5 items-center">
                <div className="bg-primary/10 text-primary p-4 rounded-2xl flex-shrink-0 shadow-inner">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">AI.Recommendation</span>
                  <p className="text-sm font-bold text-slate-800 leading-tight">{guidance.wagonSuggestion}</p>
                </div>
              </Card>
            </div>
          )}

          {isWait && (
            <div className="space-y-6">
               <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex gap-5 items-center">
                <div className="bg-white/10 text-white p-4 rounded-2xl flex-shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] block mb-1">Predictive.Next_Train</span>
                  <p className="text-sm font-bold text-white leading-tight">{guidance.predictedCrowdingNextTrain}</p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-center">
                <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest leading-relaxed">
                  Gözləmək sizin SCI (Comfort Index) balınızı <span className="text-white">+24%</span> artıracaq.
                </p>
              </div>
            </div>
          )}

          <Button 
            onClick={onFollow}
            className={cn(
              "w-full h-16 rounded-[2rem] text-lg font-black transition-all transform hover:scale-[1.02] active:scale-[0.95] shadow-2xl group",
              isWait ? "bg-white text-slate-900 hover:bg-slate-100" : "bg-slate-900 text-white hover:bg-slate-800"
            )}
          >
            <span className="uppercase tracking-widest text-sm">Təsdiq Et & +50 XP</span>
            <ArrowRightCircle className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4 bg-accent/5 p-6 rounded-[2rem] border border-accent/10 shadow-sm">
        <div className="bg-accent/20 p-2 rounded-xl">
          <Sparkles className="w-5 h-5 text-accent" />
        </div>
        <p className="text-xs text-slate-700 font-bold leading-relaxed">
          <span className="text-accent font-black">AI Insights:</span> Az sıxlıqlı zonaları seçməklə siz bütün şəhərin metro ritmini optimallaşdırırsınız.
        </p>
      </div>
    </div>
  );
}
