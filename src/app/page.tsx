
"use client";

import React, { useState, useEffect } from 'react';
import { AppShell } from '@/components/metro/AppShell';
import { RoutePlanner } from '@/components/metro/RoutePlanner';
import { LiveGuidance } from '@/components/metro/LiveGuidance';
import { OfflineCard } from '@/components/metro/OfflineCard';
import { GamificationHub } from '@/components/metro/GamificationHub';
import { realtimeCrowdGuidance, type RealtimeCrowdGuidanceOutput } from '@/ai/flows/realtime-crowd-guidance-flow';
import { offlineCongestionPrediction, type OfflineCongestionPredictionOutput } from '@/ai/flows/offline-congestion-prediction-flow';
import { optimizedAlternativeRouteSuggestion, type OptimizedAlternativeRouteSuggestionOutput } from '@/ai/flows/optimized-alternative-route-suggestion-flow';
import type { PriorityLevel } from '@/app/lib/metro-data';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, ArrowRight, Share2, Info, Sparkles, Navigation } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MetroPulseHome() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'map' | 'plan' | 'rewards' | 'offline'>('plan');
  const [points, setPoints] = useState(240);
  const [streak, setStreak] = useState(5);
  const [loading, setLoading] = useState(false);

  // State for guidance data
  const [guidance, setGuidance] = useState<RealtimeCrowdGuidanceOutput | null>(null);
  const [alternatives, setAlternatives] = useState<OptimizedAlternativeRouteSuggestionOutput | null>(null);
  const [offlinePred, setOfflinePred] = useState<OfflineCongestionPredictionOutput | null>(null);

  // User input state
  const [route, setRoute] = useState<{from: string, to: string, priority: PriorityLevel} | null>(null);

  const handlePlanRoute = async (from: string, to: string, priority: PriorityLevel) => {
    setLoading(true);
    setRoute({ from, to, priority });

    try {
      // 1. Get Live Guidance
      const guidanceResult = await realtimeCrowdGuidance({
        currentStation: from,
        destinationStation: to,
        currentTrainCrowding: "Moderately crowded, 70% capacity",
        currentWagonCrowding: "Wagon 1: Full, Wagon 2: Moderate, Wagon 3: Near Empty, Wagon 4: Moderate, Wagon 5: Empty",
        priorityLevel: priority,
        timeOfDay: new Date().getHours() < 10 || new Date().getHours() > 16 ? "Peak Hour" : "Mid-morning"
      });
      setGuidance(guidanceResult);

      // 2. Get Alternatives if needed
      const alternativeResult = await optimizedAlternativeRouteSuggestion({
        startStation: from,
        destinationStation: to,
        currentRouteCongestion: "High traffic detected on primary red line",
        priorityLevel: priority
      });
      setAlternatives(alternativeResult);

      // 3. Get offline prediction to cache for tunnel/underground use
      const offlineResult = await offlineCongestionPrediction({
        startStation: from,
        destinationStation: to,
        currentTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        currentDay: "Monday"
      });
      setOfflinePred(offlineResult);

      setActiveTab('map');
    } catch (error) {
      toast({
        title: "Limited Connectivity",
        description: "Checking cached local patterns instead.",
        variant: "destructive"
      });
      if (offlinePred) setActiveTab('offline');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowRecommendation = () => {
    setPoints(prev => prev + 50);
    toast({
      title: "Impact Recorded!",
      description: "You've helped reduce boarding congestion by +50 points.",
    });
  };

  return (
    <AppShell activeTab={activeTab} setActiveTab={setActiveTab} points={points}>
      <div className="pb-10">
        {activeTab === 'plan' && (
          <RoutePlanner onPlan={handlePlanRoute} isLoading={loading} />
        )}

        {activeTab === 'map' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {route && (
              <div className="flex items-center gap-3 bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Navigation className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
                    <span className="font-headline font-bold text-slate-800 text-sm">{route.from}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <span className="font-headline font-bold text-slate-800 text-sm truncate">{route.to}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{route.priority} Priority</span>
                    <div className="w-1 h-1 rounded-full bg-slate-200" />
                    <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Live Guidance Active</span>
                  </div>
                </div>
                <button className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <Share2 className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            )}

            {guidance ? (
              <LiveGuidance guidance={guidance} onFollow={handleFollowRecommendation} />
            ) : (
              <Card className="border-dashed bg-slate-50/50 border-2 border-slate-200">
                <CardContent className="p-12 flex flex-col items-center text-center gap-5">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                    <Info className="w-8 h-8 text-slate-300" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-headline font-bold text-slate-600 text-lg">No Journey Found</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">Planning a route helps MetroPulse distribute passenger load across the network.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('plan')}
                    className="bg-primary text-white px-6 py-2 rounded-xl text-xs font-bold shadow-lg shadow-primary/20 transition-transform active:scale-95"
                  >
                    Set Route
                  </button>
                </CardContent>
              </Card>
            )}

            {alternatives && alternatives.suggestions.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 px-1">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h3 className="font-headline font-bold text-slate-700">Alternative Options</h3>
                </div>
                <div className="space-y-3">
                  {alternatives.suggestions.map((s, idx) => (
                    <Card key={idx} className="border-none shadow-md hover:shadow-lg transition-all bg-white group cursor-pointer overflow-hidden">
                      <CardContent className="p-4 flex gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl h-fit group-hover:bg-primary/5 transition-colors">
                          {s.type === 'route' ? <MapPin className="w-5 h-5 text-slate-600" /> : <Navigation className="w-5 h-5 text-slate-600" />}
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-primary uppercase tracking-[0.2em]">
                              {s.type === 'route' ? 'Smart Route' : 'Better Time'}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-600 px-2 py-0.5 bg-emerald-50 rounded-full border border-emerald-100">
                              {s.timeImpact}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-800 leading-snug">
                            {s.type === 'route' ? (s as any).description : `Optimal Departure: ${(s as any).suggestedTime}`}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                            {s.congestionImpact}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rewards' && (
          <GamificationHub points={points} streak={streak} />
        )}

        {activeTab === 'offline' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {offlinePred ? (
              <OfflineCard prediction={offlinePred} />
            ) : (
              <div className="text-center py-24 space-y-6">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                  <Info className="w-12 h-12 text-slate-300" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-headline font-bold text-slate-600">No Pattern Cached</h3>
                  <p className="text-slate-400 text-sm max-w-[240px] mx-auto leading-relaxed">Plan at least one journey while online to cache local station patterns.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
